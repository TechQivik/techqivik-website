import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ICONS } from '../data/icons.js';

/* Admin icons: the website's icon set plus a few controls. */
const EXTRA = {
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  out: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9.5a1.5 1.5 0 1 0 0-.01',
  upload: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  undo: 'M4 10h11a5 5 0 0 1 0 10h-3M8 6l-4 4 4 4',
  inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.500-.700 1.500-1.500 0-.900-.700-1.200-.700-2 0-.800.700-1.500 1.500-1.500H17a4 4 0 0 0 4-4c0-5-4-9-9-9M7.500 11.500h.01M10.500 7.500h.01M15.500 8.500h.01',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',
};
export function I({ name, size = 20, className = '' }) {
  return <svg className={`ic ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true"><path d={EXTRA[name] || ICONS[name] || ''} /></svg>;
}

export function Button({ kind = 'plain', icon, children, busy, className = '', ...rest }) {
  return (
    <button type="button" className={`b b-${kind} ${className}`} aria-busy={busy || undefined} {...rest} disabled={rest.disabled || busy}>
      {busy ? <span className="spin" aria-hidden="true" /> : icon && <I name={icon} size={18} />}
      {children}
    </button>
  );
}

export function Card({ title, desc, actions, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || actions) && (
        <header className="card-h">
          <div>{title && <h2>{title}</h2>}{desc && <p>{desc}</p>}</div>
          {actions && <div className="card-acts">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Empty({ icon = 'inbox', title, children }) {
  return <div className="empty"><I name={icon} size={34} /><h3>{title}</h3>{children && <p>{children}</p>}</div>;
}

export function Status({ ok, children }) {
  return <span className={`status ${ok ? 'ok' : 'warn'}`}><i />{children}</span>;
}

export function Switch({ checked, onChange, label, id }) {
  return (
    <label className="switch" htmlFor={id}>
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span aria-hidden="true" /><b>{label}</b>
    </label>
  );
}

/* Modal dialog: closes on Escape and on the backdrop; focus moves inside on open. */
export function Modal({ title, onClose, children, footer, wide }) {
  const box = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    box.current?.querySelector('input, textarea, select, button:not(.x)')?.focus();
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); prev?.focus?.(); };
  }, [onClose]);
  return createPortal(
    <div className="modal-bg" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} ref={box}>
        <header><h2>{title}</h2><button type="button" className="x" onClick={onClose} aria-label="Close"><I name="x" /></button></header>
        <div className="modal-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function Toasts({ children }) {
  const [list, setList] = useState([]);
  const show = useCallback((text, kind = 'ok') => {
    const id = Math.random();
    setList((l) => [...l, { id, text, kind }]);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), kind === 'error' ? 7000 : 3200);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="toasts" role="status" aria-live="polite">{list.map((t) => <p key={t.id} className={`toast t-${t.kind}`}><I name={t.kind === 'error' ? 'x' : 'check'} size={18} />{t.text}</p>)}</div>
    </ToastCtx.Provider>
  );
}

/* ---------- confirm ---------- */
const ConfirmCtx = createContext(async () => false);
export const useConfirm = () => useContext(ConfirmCtx);
export function Confirms({ children }) {
  const [q, setQ] = useState(null);
  const ask = useCallback((opts) => new Promise((resolve) => setQ({ ...opts, resolve })), []);
  const done = (v) => { q.resolve(v); setQ(null); };
  return (
    <ConfirmCtx.Provider value={ask}>
      {children}
      {q && (
        <Modal title={q.title} onClose={() => done(false)} footer={<><Button onClick={() => done(false)}>Cancel</Button><Button kind={q.danger ? 'danger' : 'primary'} onClick={() => done(true)}>{q.confirm || 'Continue'}</Button></>}>
          <p>{q.text}</p>
        </Modal>
      )}
    </ConfirmCtx.Provider>
  );
}

export const ago = (d) => {
  const t = typeof d === 'number' ? d * 1000 : new Date(d).getTime();
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
};
export const dateTime = (d) => new Date(typeof d === 'number' ? d * 1000 : d).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const go = (path) => { window.location.hash = path; };
