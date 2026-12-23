import { useEffect, useRef, useState } from 'react';
import { ICON_NAMES } from '../../shared/defaults.js';
import * as A from './api.js';
import { Button, Empty, I, Modal, useToast } from './ui.jsx';

const blank = (fields) => Object.fromEntries(fields.map((f) => [f.k, {
  text: '', textarea: '', number: 0, toggle: false, icon: 'star', image: '', tags: [], list: [],
  select: f.options?.[0]?.[0] ?? '', group: blank(f.fields || []),
}[f.type]]));
const summary = (item, fields) => {
  const f = fields.find((x) => ['text', 'textarea'].includes(x.type) && item?.[x.k]);
  return f ? String(item[f.k]).slice(0, 70) : 'New item';
};

export const mediaUrl = (id) => (id ? `/media/${id}` : '');

/* ---------- image library ---------- */
export function MediaLibrary({ onPick, picked }) {
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const input = useRef(null);
  const load = () => A.get('/media').then((r) => setList(r.media)).catch((e) => toast(e.message, 'error'));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const add = async (files) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const file of files) {
        const r = await A.upload(file);
        toast(`Uploaded ${r.media.name}`);
        if (onPick && files.length === 1) onPick(r.media);
      }
      load();
    } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); if (input.current) input.current.value = ''; }
  };
  return (
    <div className="lib" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); add([...e.dataTransfer.files]); }}>
      <div className="lib-drop">
        <I name="upload" size={26} />
        <p><b>Drop images here</b> or</p>
        <Button kind="primary" busy={busy} onClick={() => input.current.click()}>Upload image</Button>
        <small>PNG, JPG, WebP, GIF or ICO, up to 4 MB.</small>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,.ico" multiple={!onPick} hidden onChange={(e) => add([...e.target.files])} />
      </div>
      {list === null ? <p className="muted">Loading images</p> : !list.length ? <Empty icon="image" title="No images yet">Upload a logo, favicon or founder photo to use it on the website.</Empty> : (
        <ul className="lib-grid">
          {list.map((m) => (
            <li key={m.id} className={picked === m.id ? 'on' : ''}>
              {onPick ? (
                <button type="button" onClick={() => onPick(m)} aria-label={`Use ${m.name}`}><span className="checker"><img src={m.url} alt="" loading="lazy" /></span></button>
              ) : <span className="checker"><img src={m.url} alt="" loading="lazy" /></span>}
              <p title={m.name}>{m.name}</p>
              <small>{m.width && m.height ? `${m.width} × ${m.height}` : m.type.replace('image/', '').toUpperCase()} · {Math.max(1, Math.round(m.size / 1024))} KB</small>
              {!onPick && <LibActions m={m} reload={load} />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LibActions({ m, reload }) {
  const toast = useToast();
  const copy = async () => { try { await navigator.clipboard.writeText(`${window.location.origin}${m.url}`); toast('Link copied'); } catch { toast('Copy is blocked in this browser', 'error'); } };
  const remove = async () => {
    if (!window.confirm(`Delete ${m.name}? This cannot be undone.`)) return;
    try { await A.del(`/media/${m.id}`); toast('Image deleted'); reload(); } catch (e) { toast(e.message, 'error'); }
  };
  return <div className="lib-acts"><Button icon="copy" onClick={copy}>Copy link</Button><Button kind="ghost-danger" icon="trash" onClick={remove} aria-label={`Delete ${m.name}`} /></div>;
}

function ImageField({ id, value, set, help }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="imgf">
      <span className="checker imgf-prev">{value ? <img src={mediaUrl(value)} alt="" /> : <I name="image" size={26} />}</span>
      <div>
        <div className="row">
          <Button id={id} icon="image" onClick={() => setOpen(true)}>{value ? 'Change image' : 'Choose image'}</Button>
          {value && <Button kind="ghost" onClick={() => set('')}>Remove</Button>}
        </div>
        {help && <small className="help">{help}</small>}
      </div>
      {open && <Modal wide title="Choose an image" onClose={() => setOpen(false)}><MediaLibrary picked={value} onPick={(m) => { set(m.id); setOpen(false); }} /></Modal>}
    </div>
  );
}

function IconField({ id, value, set }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => { if (!box.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', out); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', out); document.removeEventListener('keydown', esc); };
  }, [open]);
  return (
    <div className="iconf" ref={box}>
      <button id={id} type="button" className="iconf-btn" aria-expanded={open} onClick={() => setOpen(!open)}><I name={value} size={22} /><span>{value}</span></button>
      {open && (
        <div className="iconf-pop" role="listbox" aria-label="Icons">
          {ICON_NAMES.map((n) => <button key={n} type="button" role="option" aria-selected={n === value} title={n} onClick={() => { set(n); setOpen(false); }}><I name={n} size={22} /></button>)}
        </div>
      )}
    </div>
  );
}

function TagsField({ id, value = [], set }) {
  const [draft, setDraft] = useState('');
  const add = () => { const t = draft.trim(); if (t && !value.includes(t)) set([...value, t]); setDraft(''); };
  return (
    <div className="tagsf">
      {value.map((t, i) => (
        <span key={`${t}-${i}`} className="tagf">{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => set(value.filter((_, j) => j !== i))}><I name="x" size={14} /></button></span>
      ))}
      <input id={id} value={draft} placeholder="Type and press Enter" onChange={(e) => setDraft(e.target.value)} onBlur={add}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(); }
          if (e.key === 'Backspace' && !draft && value.length) set(value.slice(0, -1));
        }} />
    </div>
  );
}

function ListField({ f, value = [], set, id }) {
  const [open, setOpen] = useState(() => new Set(value.length <= 2 ? value.map((_, i) => i) : []));
  const toggle = (i) => setOpen((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const move = (i, d) => { const n = [...value]; [n[i], n[i + d]] = [n[i + d], n[i]]; set(n); setOpen(new Set()); };
  const canAdd = !f.fixed && value.length < (f.max || 50);
  return (
    <div className="listf">
      {value.map((item, i) => {
        const isOpen = open.has(i);
        const iconField = f.fields.find((x) => x.type === 'icon');
        return (
          <div key={i} className={`li ${isOpen ? 'open' : ''}`}>
            <div className="li-h">
              <button type="button" className="li-toggle" aria-expanded={isOpen} onClick={() => toggle(i)}>
                <span className="li-n">{i + 1}</span>
                {iconField && <I name={item[iconField.k]} size={18} />}
                <span className="li-sum">{summary(item, f.fields)}</span>
                <I name="down" size={16} className="li-chev" />
              </button>
              {!f.fixed && (
                <div className="li-acts">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up"><I name="up" size={16} /></button>
                  <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down"><I name="down" size={16} /></button>
                  <button type="button" className="danger" disabled={value.length <= (f.min || 0)} onClick={() => set(value.filter((_, j) => j !== i))} aria-label={`Remove ${f.item} ${i + 1}`}><I name="trash" size={16} /></button>
                </div>
              )}
            </div>
            {isOpen && <div className="li-body"><Fields fields={f.fields} value={item} onChange={(v) => set(value.map((x, j) => (j === i ? v : x)))} prefix={`${id}-${i}`} /></div>}
          </div>
        );
      })}
      {canAdd && <Button icon="plus" className="li-add" onClick={() => { set([...value, blank(f.fields)]); setOpen((s) => new Set([...s, value.length])); }}>Add {f.item}</Button>}
    </div>
  );
}

function Field({ f, value, set, id }) {
  const label = <label htmlFor={id}>{f.label}</label>;
  const count = f.count ? <span className={`count ${String(value || '').length > f.count ? 'over' : ''}`}>{String(value || '').length} / {f.count}</span> : null;
  const help = f.help && !['image'].includes(f.type) ? <small className="help">{f.help}</small> : null;
  switch (f.type) {
    case 'textarea':
      return <div className="f">{label}{count}<textarea id={id} rows={Math.min(8, Math.max(2, Math.ceil(String(value || '').length / 80)))} value={value ?? ''} onChange={(e) => set(e.target.value)} />{help}</div>;
    case 'number':
      return <div className="f f-short">{label}<input id={id} type="number" value={value ?? 0} onChange={(e) => set(e.target.value === '' ? 0 : Number(e.target.value))} />{help}</div>;
    case 'toggle':
      return <div className="f f-toggle"><label className="switch" htmlFor={id}><input id={id} type="checkbox" role="switch" checked={Boolean(value)} onChange={(e) => set(e.target.checked)} /><span aria-hidden="true" /><b>{f.label}</b></label>{help}</div>;
    case 'select':
      return <div className="f f-short">{label}<select id={id} value={value} onChange={(e) => set(e.target.value)}>{f.options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{help}</div>;
    case 'icon':
      return <div className="f f-short">{label}<IconField id={id} value={value} set={set} /></div>;
    case 'image':
      return <div className="f">{label}<ImageField id={id} value={value} set={set} help={f.help} /></div>;
    case 'tags':
      return <div className="f">{label}<TagsField id={id} value={value} set={set} />{help}</div>;
    case 'list':
      return <div className="f f-list"><div className="f-lh"><span className="lbl">{f.label}</span><small>{(value || []).length}{f.max && !f.fixed ? ` of up to ${f.max}` : ''}</small></div>{help}<ListField f={f} value={value} set={set} id={id} /></div>;
    case 'group':
      return <fieldset className="f-group"><legend>{f.label}</legend><Fields fields={f.fields} value={value || {}} onChange={set} prefix={id} /></fieldset>;
    default:
      return <div className="f">{label}{count}<input id={id} value={value ?? ''} maxLength={f.max ? f.max * 3 : undefined} onChange={(e) => set(e.target.value)} />{help}</div>;
  }
}

export function Fields({ fields, value, onChange, prefix = 'f' }) {
  const compact = (f) => ['icon', 'select', 'number', 'toggle'].includes(f.type);
  return (
    <div className="fields">
      {fields.map((f) => (
        <div key={f.k} className={compact(f) ? 'fw-half' : 'fw-full'}>
          <Field f={f} id={`${prefix}-${f.k}`} value={value?.[f.k]} set={(v) => onChange({ ...value, [f.k]: v })} />
        </div>
      ))}
    </div>
  );
}
