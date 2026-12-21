import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { api } from '../lib/api.js';
import { loadSession } from '../lib/chatSession.js';
import ChatWindow from './ChatWindow.jsx';
import Icon from './Icon.jsx';
import WhatsAppButton from './WhatsApp.jsx';

const READ = 'tq-chat-read';

/* Chat and WhatsApp buttons in the corner of every page. While the chat is closed,
   it checks now and then for team replies and shows how many are unread. */
export default function ContactDock() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const toggle = useRef(null);
  const close = () => { setOpen(false); toggle.current?.focus({ preventScroll: true }); };
  const onRead = useCallback((id) => { try { localStorage.setItem(READ, String(id)); } catch { /* blocked */ } setUnread(0); }, []);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('tq-open-chat', show);
    return () => window.removeEventListener('tq-open-chat', show);
  }, []);

  useEffect(() => {
    if (open) return undefined;
    const check = async () => {
      const s = loadSession();
      if (!s || document.hidden) return;
      const read = Number(localStorage.getItem(READ) || 0);
      try {
        const r = await api('chat', 'poll', { id: s.id, token: s.token, after: read });
        setUnread(r.messages.filter((m) => m.from !== 'visitor').length);
      } catch { /* try again later */ }
    };
    check();
    const t = setInterval(check, 20000);
    return () => clearInterval(t);
  }, [open]);

  return (
    <>
      <AnimatePresence>{open && <ChatWindow onClose={close} onRead={onRead} />}</AnimatePresence>
      <motion.div className={`dock ${open ? 'dock-open' : ''}`} initial={{ y: 120 }} animate={{ y: 0 }} transition={{ delay: 2.6, type: 'spring', stiffness: 160, damping: 18 }}>
        <WhatsAppButton className="dock-btn dock-wa" label="Chat on WhatsApp"><span>WhatsApp</span></WhatsAppButton>
        <button ref={toggle} className="dock-btn dock-chat" aria-expanded={open} aria-label={open ? 'Close chat' : unread ? `Open chat, ${unread} new` : 'Open chat'} onClick={() => (open ? close() : setOpen(true))}>
          <Icon name="chat" size={26} /><span>Chat with us</span>
          {unread > 0 && !open && <b className="dock-badge" aria-hidden="true">{unread}</b>}
        </button>
      </motion.div>
    </>
  );
}
