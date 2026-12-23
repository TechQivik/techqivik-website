import { useCallback, useEffect, useMemo, useState } from 'react';
import * as A from './api.js';
import { Button, Confirms, I, Modal, Toasts, useToast } from './ui.jsx';
import { SMART, WEBSITE } from './schemas.js';
import Dashboard from './pages/Dashboard.jsx';
import Inbox from './pages/Inbox.jsx';
import Enquiries from './pages/Enquiries.jsx';
import { BrandPage, MediaPage, SectionEditor, SeoPage, SitePage } from './pages/Editor.jsx';
import { ActivityPage, SettingsPage, UsersPage } from './pages/System.jsx';
import emblem from '../assets/emblem.webp';
import wordDark from '../assets/word-dark.webp';

/* ---------- routing: #area/sub ---------- */
function useRoute() {
  const read = () => {
    const h = window.location.hash.replace(/^#\/?/, '');
    if (/^[a-f0-9]{16}$/.test(h)) return ['chats', h]; // links in older emails
    const [area = 'dashboard', sub = ''] = h.split('/');
    return [area || 'dashboard', sub];
  };
  const [route, setRoute] = useState(read);
  useEffect(() => { const f = () => setRoute(read()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return route;
}
export { go } from './ui.jsx';

/* ---------- content drafts kept while moving between sections ---------- */
function useContentStore(enabled) {
  const [state, setState] = useState(null);
  const toast = useToast();
  const load = useCallback(() => A.get('/content').then((r) => setState({ data: structuredClone(r.content), base: r.content, meta: r.meta, defaults: r.defaults })).catch((e) => toast(e.message, 'error')), [toast]);
  useEffect(() => { if (enabled) load(); }, [enabled, load]);
  const isDirty = useCallback((key) => Boolean(state) && JSON.stringify(state.data[key]) !== JSON.stringify(state.base[key]), [state]);
  const dirtyKeys = state ? Object.keys(state.data).filter(isDirty) : [];
  useEffect(() => {
    if (!dirtyKeys.length) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirtyKeys.length]);
  return {
    ready: Boolean(state), ...state, isDirty, dirtyKeys, reload: load,
    set: (key, value) => setState((s) => ({ ...s, data: { ...s.data, [key]: value } })),
    discard: (key) => setState((s) => ({ ...s, data: { ...s.data, [key]: structuredClone(s.base[key]) } })),
    save: async (key) => {
      const r = await A.put(`/content/${key}`, { data: state.data[key] });
      setState((s) => ({ ...s, data: { ...s.data, [key]: structuredClone(r.data) }, base: { ...s.base, [key]: r.data }, meta: { ...s.meta, [key]: r.meta } }));
    },
    restore: async (key) => {
      const r = await A.del(`/content/${key}`);
      setState((s) => ({ ...s, data: { ...s.data, [key]: structuredClone(r.data) }, base: { ...s.base, [key]: r.data }, meta: { ...s.meta, [key]: undefined } }));
    },
  };
}

/* ---------- sign in ---------- */
function Login({ onDone }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [noUsers, setNoUsers] = useState(false);
  useEffect(() => { A.get('/setup').then((r) => setNoUsers(!r.hasUsers)).catch(() => {}); }, []);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { const r = await A.post('/login', { email, password }); onDone(r.user); } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return (
    <main className="login">
      <section className="login-art" aria-hidden="true">
        <div className="login-grid" />
        <img src={emblem} alt="" width="220" />
        <img className="login-word" src={wordDark} alt="" width="230" />
        <p>Website control room</p>
      </section>
      <form onSubmit={submit} noValidate>
        <h1>Sign in</h1>
        <p className="muted">Manage your website, enquiries, chats and Smart School AI page.</p>
        {noUsers && <p className="note">No admin account exists yet. In Hostinger, add <b>ADMIN_EMAIL</b> and <b>ADMIN_PASSWORD</b> to the app’s environment variables and restart the app.</p>}
        <div className="f"><label htmlFor="em">Email</label><input id="em" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div className="f">
          <label htmlFor="pw">Password</label>
          <div className="pw">
            <input id="pw" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'login-err' : undefined} />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}><I name="eye" size={18} /></button>
          </div>
        </div>
        {error && <p className="err" id="login-err" role="alert">{error}</p>}
        <Button kind="primary" type="submit" busy={busy} disabled={!email || !password} className="wide">Sign in</Button>
      </form>
    </main>
  );
}

/* ---------- navigation ---------- */
const NAV = [
  { group: 'Overview', items: [{ to: 'dashboard', icon: 'home', label: 'Dashboard', area: 'dashboard' }] },
  { group: 'Messages', items: [{ to: 'chats', icon: 'chat', label: 'Live chats', area: 'inbox', badge: 'waiting' }, { to: 'enquiries', icon: 'mail', label: 'Enquiries', area: 'inbox', badge: 'newEnquiries' }] },
  { group: 'Website', items: [
    { to: 'website/hero', icon: 'globe', label: 'Home page', area: 'content', keys: [...new Set(WEBSITE.map((s) => s.key))], match: 'website' },
    { to: 'smart/intro', icon: 'school', label: 'Smart School AI', area: 'content', keys: ['smart'], match: 'smart' },
    { to: 'site', icon: 'brief', label: 'Company details', area: 'content', keys: ['site'] },
    { to: 'brand', icon: 'palette', label: 'Logo and favicon', area: 'content', keys: ['brand'] },
    { to: 'seo', icon: 'search', label: 'Search and sharing', area: 'content', keys: ['seo'] },
    { to: 'media', icon: 'image', label: 'Image library', area: 'media' },
  ] },
  { group: 'System', items: [
    { to: 'settings', icon: 'gear', label: 'Chat, AI and email', area: 'settings' },
    { to: 'users', icon: 'users', label: 'Admin users', area: 'users' },
    { to: 'activity', icon: 'activity', label: 'Activity', area: 'activity' },
  ] },
];
const TITLES = { dashboard: 'Dashboard', chats: 'Live chats', enquiries: 'Enquiries', website: 'Home page', smart: 'Smart School AI', site: 'Company details', brand: 'Logo and favicon', seo: 'Search and sharing', media: 'Image library', settings: 'Chat, AI and email', users: 'Admin users', activity: 'Activity' };

function PasswordModal({ onClose }) {
  const [f, setF] = useState({ current: '', next: '', again: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const save = async () => {
    if (f.next !== f.again) { setError('The new passwords do not match.'); return; }
    setBusy(true); setError('');
    try { await A.post('/me/password', { current: f.current, next: f.next }); toast('Password changed. Other devices are signed out.'); onClose(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const field = (k, label, ac) => <div className="f"><label htmlFor={`pw-${k}`}>{label}</label><input id={`pw-${k}`} type="password" autoComplete={ac} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>;
  return (
    <Modal title="Change your password" onClose={onClose} footer={<><Button onClick={onClose}>Cancel</Button><Button kind="primary" busy={busy} onClick={save} disabled={!f.current || f.next.length < 10}>Change password</Button></>}>
      {field('current', 'Current password', 'current-password')}
      {field('next', 'New password (at least 10 characters)', 'new-password')}
      {field('again', 'New password again', 'new-password')}
      {error && <p className="err" role="alert">{error}</p>}
    </Modal>
  );
}

function Shell({ user, onSignOut }) {
  const [area, sub] = useRoute();
  const [menu, setMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [counts, setCounts] = useState({});
  const can = (a) => user.areas.includes(a);
  const store = useContentStore(can('content'));

  useEffect(() => {
    const load = () => A.get('/dashboard').then((r) => {
      setCounts({ waiting: r.waiting, newEnquiries: r.newEnquiries });
      document.title = `${r.waiting ? `(${r.waiting}) ` : ''}Admin | TechQIVIK`;
    }).catch(() => {});
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { setMenu(false); setUserMenu(false); window.scrollTo(0, 0); }, [area, sub]);

  const allowed = NAV.flatMap((g) => g.items).find((x) => (x.match || x.to.split('/')[0]) === area);
  const page = !allowed || !can(allowed.area) ? <Dashboard user={user} /> : {
    dashboard: <Dashboard user={user} />,
    chats: <Inbox openId={sub} />,
    enquiries: <Enquiries openId={sub} />,
    website: <SectionEditor store={store} sections={WEBSITE} current={sub} base="website" />,
    smart: <SectionEditor store={store} sections={SMART} current={sub} base="smart" />,
    site: <SitePage store={store} />,
    brand: <BrandPage store={store} />,
    seo: <SeoPage store={store} />,
    media: <MediaPage />,
    settings: <SettingsPage />,
    users: <UsersPage me={user} />,
    activity: <ActivityPage />,
  }[area];

  const signOut = async () => {
    if (store.dirtyKeys.length && !window.confirm('You have unsaved changes. Sign out anyway?')) return;
    await A.post('/logout').catch(() => {});
    onSignOut();
  };

  return (
    <div className={`shell ${menu ? 'menu-open' : ''}`}>
      <aside className="side" aria-label="Admin menu">
        <a className="side-brand" href="#dashboard"><img src={emblem} alt="" width="46" /><span><img src={wordDark} alt="TechQIVIK" width="112" /><small>Admin</small></span></a>
        <nav>
          {NAV.map((g) => {
            const items = g.items.filter((x) => can(x.area));
            if (!items.length) return null;
            return (
              <div key={g.group} className="side-group">
                <p>{g.group}</p>
                <ul>
                  {items.map((x) => {
                    const on = (x.match || x.to.split('/')[0]) === area;
                    const dirty = x.keys?.some((k) => store.dirtyKeys.includes(k));
                    const badge = x.badge && counts[x.badge];
                    return (
                      <li key={x.to}>
                        <a href={`#${x.to}`} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>
                          <I name={x.icon} /><span>{x.label}</span>
                          {dirty && <i className="dot" title="Unsaved changes" />}
                          {badge > 0 && <b className="badge">{badge}</b>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
        <a className="side-site" href="/" target="_blank" rel="noopener"><I name="open" size={18} />View website</a>
      </aside>
      <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMenu(false)} tabIndex={menu ? 0 : -1} />
      <div className="main">
        <header className="top">
          <button type="button" className="top-menu" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><I name="menu" /></button>
          <h1>{TITLES[area] || 'Dashboard'}</h1>
          <div className="top-right">
            <a className="b b-plain top-view" href={area === 'smart' ? '/smart-school' : '/'} target="_blank" rel="noopener"><I name="open" size={18} />View website</a>
            <div className="user">
              <button type="button" className="user-btn" aria-expanded={userMenu} onClick={() => setUserMenu(!userMenu)}>
                <span className="avatar">{user.name[0]}</span><span className="user-name"><b>{user.name}</b><small>{user.role}</small></span>
              </button>
              {userMenu && (
                <div className="user-menu" role="menu">
                  <p>{user.email}</p>
                  <button type="button" role="menuitem" onClick={() => { setUserMenu(false); setPwOpen(true); }}><I name="lock" size={18} />Change password</button>
                  <button type="button" role="menuitem" onClick={signOut}><I name="out" size={18} />Sign out</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <div className="page">{page}</div>
      </div>
      {pwOpen && <PasswordModal onClose={() => setPwOpen(false)} />}
    </div>
  );
}

export default function AdminApp() {
  const [user, setUser] = useState(undefined);
  useEffect(() => { A.get('/me').then((r) => setUser(r.user)).catch(() => setUser(null)); }, []);
  useEffect(() => { const out = () => setUser(null); window.addEventListener('tq-signed-out', out); return () => window.removeEventListener('tq-signed-out', out); }, []);
  const body = useMemo(() => {
    if (user === undefined) return <div className="boot"><img src={emblem} alt="" width="90" /></div>;
    return user ? <Shell user={user} onSignOut={() => setUser(null)} /> : <Login onDone={setUser} />;
  }, [user]);
  return <Toasts><Confirms>{body}</Confirms></Toasts>;
}
