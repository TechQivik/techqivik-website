import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import emblem from '../assets/emblem.webp';

const WHO = { visitor: 'Visitor', team: 'You (team)', ai: 'AI assistant' };
const when = (t) => {
  const d = new Date(t * 1000);
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
};

/* A short sound when a visitor writes, so the team notices even in another tab. */
function ping() {
  try {
    const a = new AudioContext();
    const o = a.createOscillator(); const g = a.createGain();
    o.connect(g); g.connect(a.destination); o.frequency.value = 880;
    g.gain.setValueAtTime(0.15, a.currentTime); g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.4);
    o.start(); o.stop(a.currentTime + 0.4);
  } catch { /* sound not allowed yet */ }
}

function Login({ onDone }) {
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await api('admin', 'login', { password: pass }); onDone(); } catch (err) { setError(err.offline ? 'The server is not reachable. The team inbox works only on the live website.' : err.message); } finally { setBusy(false); }
  };
  return (
    <main className="login">
      <form onSubmit={submit}>
        <img src={emblem} alt="" width="120" />
        <h1>Team inbox</h1>
        <p>Sign in to read and answer website chats.</p>
        <label htmlFor="pw">Password</label>
        <input id="pw" type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'pw-error' : undefined} />
        {error && <p className="err" id="pw-error" role="alert">{error}</p>}
        <button className="primary" disabled={busy || !pass}>{busy ? 'Signing in' : 'Sign in'}</button>
      </form>
    </main>
  );
}

function Setup({ onClose }) {
  const [s, setS] = useState(null);
  const [note, setNote] = useState('');
  const load = useCallback(() => api('admin', 'status').then(setS).catch((e) => setNote(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const test = async (what) => {
    setNote(what === 'email' ? 'Sending a test email' : 'Asking the AI');
    try {
      const r = await api('admin', what === 'email' ? 'test_email' : 'test_ai');
      setNote(what === 'email' ? `Test email sent to ${s.mail_to}. Check the inbox and Spam.` : `The AI answered: "${r.reply}"`);
    } catch (e) { setNote(e.message); }
    load();
  };
  const row = (ok, text, fix) => <li className={ok ? 'ok' : 'bad'}><b>{ok ? 'Ready' : 'Needs setup'}</b>{text}{!ok && fix && <span>{fix}</span>}</li>;
  return (
    <section className="setup" aria-label="Setup">
      <header><h2>Setup check</h2><button onClick={onClose}>Close</button></header>
      {!s ? <p>{note || 'Checking'}</p> : (
        <>
          <ul>
            {row(s.config, 'Settings file found', 'Create techqivik-config.php one folder above public_html.')}
            {row(s.smtp, `Email sending for ${s.mail_to}`, 'Add the mailbox password as smtp_pass.')}
            {row(s.ai, `AI replies (${s.model})`, 'Add anthropic_api_key. Until then, visitors get a holding reply.')}
          </ul>
          <p>When this inbox is open, the AI waits {s.wait} seconds for you before it answers. Set yourself as away and it answers at once.</p>
          <div className="row"><button onClick={() => test('email')}>Send test email</button><button onClick={() => test('ai')}>Test AI reply</button></div>
          {note && <p className="note" role="status">{note}</p>}
          {s.mail_log.length > 0 && <><h3>Recent email log</h3><pre>{s.mail_log.join('\n')}</pre></>}
          {s.ai_log.length > 0 && <><h3>Recent AI errors</h3><pre>{s.ai_log.join('\n')}</pre></>}
        </>
      )}
    </section>
  );
}

function Inbox({ onSignOut }) {
  const [chats, setChats] = useState([]);
  const [away, setAway] = useState(false);
  const [openId, setOpenId] = useState(() => window.location.hash.slice(1) || null);
  const [chat, setChat] = useState(null);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [setup, setSetup] = useState(false);
  const waiting = useRef(0);
  const log = useRef(null);

  const loadList = useCallback(async () => {
    try {
      const r = await api('admin', 'list');
      setChats(r.chats); setAway(r.away);
      const n = r.chats.filter((c) => c.last_from === 'visitor').length;
      if (n > waiting.current) ping();
      waiting.current = n;
      const unread = r.chats.reduce((a, c) => a + c.unread, 0);
      document.title = unread ? `(${unread}) Team inbox | TechQIVIK` : 'Team inbox | TechQIVIK';
    } catch (e) { if (e.status === 401) onSignOut(); }
  }, [onSignOut]);

  const loadChat = useCallback(async () => {
    if (!openId) return;
    try {
      // Only count the chat as seen while this tab is in front of you.
      const r = await api('admin', 'open', { id: openId, mark: !document.hidden });
      setChat(r.chat);
    } catch (e) { if (e.status === 404) { setOpenId(null); setChat(null); } }
  }, [openId]);

  useEffect(() => { loadList(); const t = setInterval(loadList, 5000); return () => clearInterval(t); }, [loadList]);
  useEffect(() => { setChat(null); loadChat(); const t = setInterval(loadChat, 3000); return () => clearInterval(t); }, [loadChat]);
  useEffect(() => { if (openId) window.history.replaceState(null, '', `#${openId}`); }, [openId]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [chat?.messages?.length]);

  const reply = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setError('');
    try { await api('admin', 'reply', { id: openId, text }); setDraft(''); loadChat(); loadList(); } catch (err) { setError(err.message); }
  };
  const setAi = async (on) => { await api('admin', 'ai', { id: openId, on }); loadChat(); };
  const setAwayMode = async (v) => { setAway(v); await api('admin', 'away', { away: v }); };
  const remove = async () => {
    if (!window.confirm('Delete this conversation for good? This cannot be undone.')) return;
    await api('admin', 'delete', { id: openId }); setOpenId(null); setChat(null); window.history.replaceState(null, '', '#'); loadList();
  };
  const signOut = async () => { await api('admin', 'logout').catch(() => {}); onSignOut(); };
  const v = chat?.visitor || {};

  return (
    <div className={`inbox ${openId ? 'has-chat' : ''}`}>
      <aside>
        <header>
          <img src={emblem} alt="" width="54" />
          <div><h1>Team inbox</h1><label className="switch"><input type="checkbox" checked={!away} onChange={(e) => setAwayMode(!e.target.checked)} />{away ? 'Away: AI answers at once' : 'Online: AI waits for you'}</label></div>
        </header>
        <div className="tools"><button onClick={() => setSetup(true)}>Setup check</button><button onClick={signOut}>Sign out</button></div>
        {!chats.length && <p className="empty">No chats yet. New website chats appear here, and you also get an email for each one.</p>}
        <ul>
          {chats.map((c) => (
            <li key={c.id}>
              <button className={c.id === openId ? 'on' : ''} onClick={() => setOpenId(c.id)}>
                <span className="who">{c.email || c.phone || `Visitor ${c.id.slice(0, 4)}`}{c.online && <i title="On the website now" />}</span>
                <span className="when">{when(c.updated)}</span>
                <span className="last">{c.last_from !== 'visitor' && `${WHO[c.last_from]}: `}{c.last}</span>
                {c.unread > 0 && <b className="badge">{c.unread}</b>}
                {c.last_from === 'visitor' && <span className="tag">Waiting for reply</span>}
              </button>
            </li>
          ))}
        </ul>
      </aside>
      <main>
        {setup ? <Setup onClose={() => setSetup(false)} /> : !openId ? <p className="empty big">Choose a conversation.</p> : !chat ? <p className="empty big">Loading</p> : (
          <>
            <header className="chat-head">
              <button className="back" onClick={() => { setOpenId(null); setChat(null); }}>All chats</button>
              <div>
                <h2>{v.email || v.phone || `Visitor ${chat.id.slice(0, 4)}`}</h2>
                <p>{chat.online ? 'On the website now' : 'Left the website'}{v.email && !chat.online ? '. Your reply will also be emailed to them.' : ''}</p>
              </div>
              <label className="switch"><input type="checkbox" checked={chat.ai} onChange={(e) => setAi(e.target.checked)} />AI may reply</label>
              <button className="danger" onClick={remove}>Delete</button>
            </header>
            <div className="msgs" ref={log}>
              {chat.messages.map((m) => (
                <div key={m.id} className={`msg ${m.from}`}>
                  <small>{WHO[m.from]} · {when(m.at)}{m.emailed ? ' · emailed' : ''}{m.email_failed ? ' · email failed' : ''}</small>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
            <form onSubmit={reply}>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write your reply" aria-label="Your reply" rows={3}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) reply(e); }} />
              <button className="primary" disabled={!draft.trim()}>Send reply</button>
            </form>
            {error && <p className="err" role="alert">{error}</p>}
          </>
        )}
      </main>
    </div>
  );
}

export default function AdminApp() {
  const [signedIn, setSignedIn] = useState(null);
  useEffect(() => { api('admin', 'status').then(() => setSignedIn(true)).catch(() => setSignedIn(false)); }, []);
  if (signedIn === null) return null;
  return signedIn ? <Inbox onSignOut={() => setSignedIn(false)} /> : <Login onDone={() => setSignedIn(true)} />;
}
