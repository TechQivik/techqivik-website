import { useState } from 'react';
import { Fields, MediaLibrary, mediaUrl } from '../Form.jsx';
import { SEO, SITE } from '../schemas.js';
import { Button, Card, I, ago, useConfirm, useToast } from '../ui.jsx';
import emblem from '../../assets/emblem.webp';
import fullDark from '../../assets/full-dark.webp';
import wordLight from '../../assets/word-light.webp';
import wordDark from '../../assets/word-dark.webp';

const LABEL = { hero: 'Hero', services: 'Services', products: 'Products demo', stack: 'Technologies', why: 'Why us', process: 'Process', quotes: 'Quotes', team: 'Founders', contact: 'Contact form', chat: 'Chat greeting', smart: 'Smart School AI', site: 'Company details', brand: 'Logo and favicon', seo: 'Search and sharing' };

/* Sticky bar that appears when a section has unsaved changes. */
function SaveBar({ store, k }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const confirm = useConfirm();
  const dirty = store.isDirty(k);
  const save = async () => {
    setBusy(true);
    try { await store.save(k); toast(`${LABEL[k]} saved. The website shows it now.`); } catch (e) { toast(e.message, 'error'); } finally { setBusy(false); }
  };
  const restore = async () => {
    if (!(await confirm({ title: `Restore the original ${LABEL[k]}?`, text: 'Your edits to this section are replaced with the text the website launched with.', confirm: 'Restore original', danger: true }))) return;
    try { await store.restore(k); toast('Original restored'); } catch (e) { toast(e.message, 'error'); }
  };
  const meta = store.meta?.[k];
  return (
    <div className={`savebar ${dirty ? 'dirty' : ''}`}>
      <p>{dirty ? <><i className="dot" />Unsaved changes in {LABEL[k]}</> : meta ? `Saved ${ago(meta.updatedAt)}${meta.updatedBy ? ` by ${meta.updatedBy}` : ''}` : 'Showing the original text'}</p>
      <div className="row">
        {meta && !dirty && <Button kind="ghost" icon="undo" onClick={restore}>Restore original</Button>}
        {dirty && <Button onClick={() => store.discard(k)}>Discard</Button>}
        <Button kind="primary" busy={busy} disabled={!dirty} onClick={save}>Save changes</Button>
      </div>
    </div>
  );
}

function Loading({ store }) { return store.ready ? null : <p className="muted">Loading content</p>; }

export function SectionEditor({ store, sections, current, base }) {
  const sec = sections.find((s) => s.id === current) || sections[0];
  if (!store.ready) return <Loading store={store} />;
  const value = store.data[sec.key];
  const fields = sec.fields;
  const link = sec.path || `/${sec.anchor || ''}`;
  return (
    <div className="editor">
      <nav className="sec-nav" aria-label="Sections">
        {sections.map((s) => (
          <a key={s.id} href={`#${base}/${s.id}`} className={s.id === sec.id ? 'on' : ''} aria-current={s.id === sec.id ? 'page' : undefined}>
            {s.title}{store.isDirty(s.key) && (s.key !== 'smart' || s.id === sec.id) && <i className="dot" />}
          </a>
        ))}
      </nav>
      <div className="sec-main">
        <Card title={sec.title} desc={sec.desc} actions={<a className="b b-ghost" href={link} target="_blank" rel="noopener"><I name="eye" size={18} />See it on the website</a>}>
          <Fields key={sec.id} fields={fields} value={value} onChange={(v) => store.set(sec.key, v)} prefix={sec.id} />
        </Card>
        <SaveBar store={store} k={sec.key} />
      </div>
    </div>
  );
}

export function SitePage({ store }) {
  if (!store.ready) return <Loading store={store} />;
  return (
    <div className="narrow">
      <Card title={SITE.title} desc={SITE.desc}><Fields fields={SITE.fields} value={store.data.site} onChange={(v) => store.set('site', v)} prefix="site" /></Card>
      <SaveBar store={store} k="site" />
    </div>
  );
}

function Slot({ title, desc, id, value, onChange, children }) {
  const [open, setOpen] = useState(false);
  return (
    <Card title={title} desc={desc} className="slot">
      {children}
      <div className="row">
        <Button icon="image" onClick={() => setOpen(true)}>{value ? 'Change' : 'Upload or choose'}</Button>
        {value && <Button kind="ghost" onClick={() => onChange('')}>Use the built-in one</Button>}
      </div>
      {open && (
        <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal wide" role="dialog" aria-modal="true" aria-label={`Choose ${title}`}>
            <header><h2>Choose {title.toLowerCase()}</h2><button type="button" className="x" aria-label="Close" onClick={() => setOpen(false)}><I name="x" /></button></header>
            <div className="modal-body"><MediaLibrary picked={value} onPick={(m) => { onChange(m.id); setOpen(false); }} /></div>
          </div>
        </div>
      )}
      <span hidden id={id} />
    </Card>
  );
}

export function BrandPage({ store }) {
  if (!store.ready) return <Loading store={store} />;
  const b = store.data.brand;
  const set = (k) => (v) => store.set('brand', { ...b, [k]: v });
  const site = store.data.site;
  const seo = store.data.seo;
  const nav = b.navLogo ? <img src={mediaUrl(b.navLogo)} alt="" className="pv-navlogo" /> : null;
  return (
    <div className="brand">
      <div className="brand-grid">
        <Slot title="Favicon" desc="The small icon in the browser tab, bookmarks and phone home screens. Use a square PNG, 512 × 512 pixels." value={b.favicon} onChange={set('favicon')}>
          <div className="tabs-pv" aria-label="Preview">
            {['light', 'dark'].map((t) => (
              <div key={t} className={`tab-strip ${t}`}>
                <span className="tab"><img src={b.favicon ? mediaUrl(b.favicon) : '/favicon-32.png'} alt="" width="16" height="16" /><span>{seo.homeTitle}</span><I name="x" size={12} /></span>
                <span className="tab dim"><i />New tab</span>
              </div>
            ))}
            <div className="home-icon"><span><img src={b.favicon ? mediaUrl(b.favicon) : '/apple-touch-icon.png'} alt="" /></span><small>{site.name}</small></div>
          </div>
        </Slot>
        <Slot title="Header logo" desc="Shown in the menu at the top. Leave it built-in to keep the animated 3D logo intro matching. A wide transparent PNG works best." value={b.navLogo} onChange={set('navLogo')}>
          <div className="pv-bars">
            <div className="pv-bar navy">{nav || <><img src={emblem} alt="" height="34" /><img src={wordDark} alt="" height="14" /></>}<span className="pv-links"><i /><i /><i /></span></div>
            <div className="pv-bar light">{nav || <><img src={emblem} alt="" height="34" /><img src={wordLight} alt="" height="14" /></>}<span className="pv-links"><i /><i /><i /></span></div>
          </div>
        </Slot>
        <Slot title="Footer logo" desc="The full logo on the navy footer. Use a transparent PNG with light text." value={b.footerLogo} onChange={set('footerLogo')}>
          <div className="pv-foot"><img src={b.footerLogo ? mediaUrl(b.footerLogo) : fullDark} alt="" /><p>{site.footerText}</p></div>
        </Slot>
        <Slot title="Share image" desc="Shown when someone shares your link on WhatsApp, LinkedIn or Facebook. Use 1200 × 630 pixels." value={b.ogImage} onChange={set('ogImage')}>
          <div className="pv-share">
            <span className="checker"><img src={b.ogImage ? mediaUrl(b.ogImage) : '/og-image.png'} alt="" /></span>
            <div><small>{site.siteUrl.replace(/^https?:\/\//, '')}</small><b>{seo.homeTitle}</b><p>{seo.homeDescription}</p></div>
          </div>
        </Slot>
      </div>
      <SaveBar store={store} k="brand" />
    </div>
  );
}

function Snippet({ title, desc, url }) {
  return (
    <div className="snippet" aria-label="Google result preview">
      <div className="sn-site"><span className="sn-ico"><img src="/favicon-32.png" alt="" /></span><span><b>TechQIVIK</b><small>{url}</small></span></div>
      <h3>{title.length > 62 ? `${title.slice(0, 60)}…` : title}</h3>
      <p>{desc.length > 160 ? `${desc.slice(0, 158)}…` : desc}</p>
    </div>
  );
}

export function SeoPage({ store }) {
  if (!store.ready) return <Loading store={store} />;
  const s = store.data.seo;
  const site = store.data.site.siteUrl.replace(/^https?:\/\//, '');
  return (
    <div className="seo">
      <Card title={SEO.title} desc="Titles up to about 60 characters and descriptions up to about 160 show in full on Google.">
        <Fields fields={SEO.fields} value={s} onChange={(v) => store.set('seo', v)} prefix="seo" />
      </Card>
      <Card title="Preview on Google" desc="Google decides the final look; this is close.">
        <Snippet title={s.homeTitle} desc={s.homeDescription} url={site} />
        <Snippet title={s.smartTitle} desc={s.smartDescription} url={`${site} › smart-school`} />
      </Card>
      <SaveBar store={store} k="seo" />
    </div>
  );
}

export function MediaPage() {
  return <Card title="Image library" desc="Every uploaded image. Images are stored in the database, so they stay after each update of the website."><MediaLibrary /></Card>;
}
