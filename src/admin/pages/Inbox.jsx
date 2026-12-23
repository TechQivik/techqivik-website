import { useCallback, useEffect, useRef, useState } from 'react';
import * as A from '../api.js';
import { Button, Empty, I, Switch, ago, dateTime, useConfirm, useToast, go } from '../ui.jsx';

const WHO = { visitor: 'Visitor', team: 'Team', ai: 'AI assistant' };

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

/* While this page is open you count as online, so the AI waits for you before answering. */
export default function Inbox({ openId }) {
  const [chats, setChats] = useState(null);
  const [away, setAway] = useState(false);
  const [chat, setChat] = useState(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const waiting = useRef(0);
  const log = useRef(null);
  const toast = useToast();
  const confirm = useConfirm();

  const loadList = useCallback(async () => {
    try {
      const r = await A.get('/chats');
      setChats(r.chats); setAway(r.away);
      const n = r.chats.filter((c) => c.last_from === 'visitor').length;
      if (n > waiting.current) ping();
      waiting.current = n;
    } catch { /* shown by the next try */ }
  }, []);
  const loadChat = useCallback(async () => {
    if (!openId) return;
    try { const r = await A.get(`/chats/${openId}?mark=${document.hidden ? 0 : 1}`); setChat(r.chat); } catch (e) { if (e.status === 404) { setChat(null); go('chats'); } }
  }, [openId]);

  useEffect(() => { loadList(); const t = setInterval(loadList, 5000); return () => clearInterval(t); }, [loadList]);
  useEffect(() => { setChat(null); loadChat(); const t = setInterval(loadChat, 3000); return () => clearInterval(t); }, [loadChat]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [chat?.messages?.length]);

  const reply = async (e) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setBusy(true);
    try { await A.post(`/chats/${openId}/reply`, { text }); setDraft(''); loadChat(); loadList(); } catch (err) { toast(err.message, 'error'); } finally { setBusy(false); }
  };
  const setAi = async (on) => { try { await A.post(`/chats/${openId}/ai`, { on }); loadChat(); } catch (e) { toast(e.message, 'error'); } };
  const setAwayMode = async (online) => { setAway(!online); try { await A.post('/away', { away: !online }); } catch (e) { toast(e.message, 'error'); } };
  const remove = async () => {
    if (!(await confirm({ title: 'Delete this conversation?', text: 'The messages are removed for good. This cannot be undone.', confirm: 'Delete', danger: true }))) return;
    await A.del(`/chats/${openId}`); toast('Conversation deleted'); go('chats'); loadList();
  };
  const v = chat?.visitor || {};
  const name = (c) => c.email || c.phone || `Visitor ${c.id.slice(0, 4)}`;

  return (
    <div className={`inbox ${openId ? 'has-chat' : ''}`}>
      <section className="inbox-list" aria-label="Conversations">
        <header>
          <Switch id="online" checked={!away} onChange={setAwayMode} label={away ? 'Away: AI answers at once' : 'Online: AI waits for you'} />
        </header>
        {chats === null ? <p className="muted pad">Loading</p> : !chats.length ? <Empty icon="chat" title="No chats yet">New website chats appear here, and you also get an email for each one.</Empty> : (
          <ul>
            {chats.map((c) => (
              <li key={c.id}>
                <a href={`#chats/${c.id}`} className={c.id === openId ? 'on' : ''}>
                  <span className="avatar sm">{name(c)[0].toUpperCase()}{c.online && <i title="On the website now" />}</span>
                  <span className="grow">
                    <span className="ic-top"><b>{name(c)}</b><small>{ago(c.updated)}</small></span>
                    <span className="ic-last">{c.last_from !== 'visitor' && `${WHO[c.last_from]}: `}{c.last}</span>
                    {c.last_from === 'visitor' && <span className="pill p-new">Waiting for reply</span>}
                  </span>
                  {c.unread > 0 && <b className="badge">{c.unread}</b>}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="inbox-chat" aria-label="Conversation">
        {!openId ? <Empty icon="chat" title="Choose a conversation">Reply here and the visitor sees it in the chat window. If they have left and gave an email, your reply is emailed too.</Empty> : !chat ? <p className="muted pad">Loading</p> : (
          <>
            <header className="chat-h">
              <a className="b b-ghost back" href="#chats"><I name="up" size={16} />All chats</a>
              <div className="grow">
                <h2>{v.email || v.phone || `Visitor ${chat.id.slice(0, 4)}`}</h2>
                <p className="muted">{chat.online ? 'On the website now' : 'Left the website'}{v.page ? ` · started on ${v.page}` : ''}{v.email && !chat.online ? '. Your reply will also be emailed.' : ''}</p>
              </div>
              <Switch id="ai-on" checked={chat.ai} onChange={setAi} label="AI may reply" />
              <Button kind="ghost-danger" icon="trash" onClick={remove}>Delete</Button>
            </header>
            <div className="msgs" ref={log}>
              {chat.messages.map((m) => (
                <div key={m.id} className={`msg m-${m.from}`}>
                  <small>{m.from === 'team' && m.by ? m.by : WHO[m.from]} · {dateTime(m.at)}{m.emailed ? ' · emailed' : ''}{m.email_failed ? ' · email failed' : ''}</small>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
            <form className="reply" onSubmit={reply}>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write your reply. Enter sends, Shift + Enter adds a line." aria-label="Your reply" rows={2}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) reply(e); }} />
              <Button kind="primary" type="submit" icon="send" busy={busy} disabled={!draft.trim()}>Send</Button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
