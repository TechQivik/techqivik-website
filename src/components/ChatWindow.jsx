import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { TOPICS, findTopic } from '../data/chat.js';
import { EMAIL } from '../data/site.js';
import { api } from '../lib/api.js';
import { clearSession, loadSession, saveSession } from '../lib/chatSession.js';
import emblem from '../assets/emblem.webp';
import Icon from './Icon.jsx';
import WhatsAppButton from './WhatsApp.jsx';

const GREETING = 'Hi! Ask us anything about our software. Our team replies here when they are online. If no one is free, our AI assistant answers straight away.';
const OFFLINE = `Live chat is not available right now, so these are automatic answers. To reach our team, use the contact form or email ${EMAIL}.`;
const LABEL = { team: 'TechQIVIK team', ai: 'AI assistant' };
const time = (t) => new Date(t * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

/* Live chat with the TechQIVIK team, answered by AI when no one is free. */
export default function ChatWindow({ onClose, onRead }) {
  const [session, setSession] = useState(loadSession);
  const [log, setLog] = useState([]);
  const [status, setStatus] = useState({ team_online: false, seen: false, typing: false });
  const [offline, setOffline] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const list = useRef(null);
  const input = useRef(null);
  const lastId = useRef(0);

  const merge = useCallback((msgs) => {
    if (!msgs.length) return;
    lastId.current = Math.max(lastId.current, ...msgs.map((m) => m.id));
    setLog((l) => {
      const known = new Set(l.filter((m) => !m.temp).map((m) => m.id));
      return [...l.filter((m) => !m.temp), ...msgs.filter((m) => !known.has(m.id))].sort((a, b) => a.id - b.id);
    });
  }, []);

  const poll = useCallback(async (s = session) => {
    if (!s) return;
    try {
      const r = await api('chat', 'poll', { id: s.id, token: s.token, after: lastId.current });
      merge(r.messages);
      setStatus({ team_online: r.team_online, seen: r.seen, typing: r.typing });
      onRead?.(lastId.current);
    } catch (e) {
      if (e.status === 403 || e.status === 404) { clearSession(); setSession(null); setLog([]); lastId.current = 0; }
      if (e.offline) setOffline(true);
    }
  }, [session, merge, onRead]);

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    poll();
    const t = setInterval(() => { if (!document.hidden) poll(); }, 2500);
    return () => clearInterval(t);
  }, [poll]);
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' }); }, [log, status.typing]);

  const answerLocally = (text) => {
    const t = findTopic(text);
    const at = Date.now() / 1000;
    setLog((l) => [...l, { id: l.length + 1, from: 'visitor', text, at }, { id: l.length + 2, from: 'ai', text: t ? t.answer : OFFLINE, at, local: true }]);
  };

  const send = async (raw) => {
    const text = raw.trim();
    if (!text || busy) return;
    setError('');
    if (offline) { answerLocally(text); return; }
    setBusy(true);
    setLog((l) => [...l, { id: lastId.current + 0.5, temp: true, from: 'visitor', text, at: Date.now() / 1000 }]);
    try {
      const r = await api('chat', 'send', { id: session?.id, token: session?.token, text, page: window.location.pathname });
      let s = session;
      if (r.token) { s = { id: r.id, token: r.token }; saveSession(s); setSession(s); }
      merge([r.message]);
      setTimeout(() => poll(s), 600);
    } catch (e) {
      setLog((l) => l.filter((m) => !m.temp));
      if (e.offline) { setOffline(true); answerLocally(text); } else { setError(e.message); setDraft(text); }
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => { e.preventDefault(); const t = draft; setDraft(''); send(t); };
  const restart = () => { clearSession(); setSession(null); setLog([]); lastId.current = 0; setStatus({ team_online: false, seen: false, typing: false }); };
  const last = log[log.length - 1];

  return (
    <motion.section
      className="chat" role="dialog" aria-label="Chat with TechQIVIK" data-lenis-prevent
      onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
      initial={{ opacity: 0, y: 40, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.92 }} transition={{ type: 'spring', stiffness: 260, damping: 24 }}
    >
      <header>
        <span className="chat-avatar"><img src={emblem} alt="" /></span>
        <div><b>TechQIVIK</b><span className="chat-state"><i className={status.team_online && !offline ? 'on' : ''} />{offline ? 'Automatic answers' : status.team_online ? 'Team online now' : 'AI assistant replies instantly'}</span></div>
        <button onClick={onClose} aria-label="Close chat"><svg className="icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      </header>
      <div className="chat-log" ref={list} role="log" aria-live="polite" tabIndex={0} aria-label="Messages">
        <div className="bot"><small>TechQIVIK</small><p>{GREETING}</p></div>
        {offline && <div className="bot"><p className="chat-note">{OFFLINE}</p></div>}
        {log.map((m) => (
          <motion.div key={m.id} className={m.from === 'visitor' ? 'me' : `bot from-${m.from}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: m.temp ? 0.6 : 1, y: 0 }} transition={{ duration: 0.3 }}>
            {m.from !== 'visitor' && <small>{LABEL[m.from] || 'TechQIVIK'}</small>}
            <p>{m.text}</p>
            <time>{time(m.at)}</time>
          </motion.div>
        ))}
        {status.seen && last?.from === 'visitor' && !status.typing && <p className="chat-seen">Seen by our team</p>}
        {status.typing && <div className="bot"><small>AI assistant</small><p className="dots3" aria-label="Typing"><i /><i /><i /></p></div>}
      </div>
      {!log.length && (
        <div className="chips">{TOPICS.filter((t) => t.chip).map((t) => <button key={t.id} onClick={() => send(t.chip)}>{t.chip}</button>)}</div>
      )}
      {error && <p className="chat-error" role="alert">{error}</p>}
      <form onSubmit={submit}>
        <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Your message" placeholder="Type your message" maxLength={2000} />
        <button type="submit" aria-label="Send" disabled={!draft.trim() || busy}><Icon name="send" size={20} /></button>
      </form>
      <div className="chat-foot">
        {session && <button onClick={restart}>Start a new chat</button>}
        <WhatsAppButton>WhatsApp</WhatsAppButton>
      </div>
    </motion.section>
  );
}
