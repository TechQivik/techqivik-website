import { useEffect, useState } from 'react';
import * as A from '../api.js';
import { Card, Empty, I, Status, ago } from '../ui.jsx';

const SECTION_NAMES = { hero: 'Hero', services: 'Services', products: 'Products demo', stack: 'Technologies', why: 'Why us', process: 'Process', quotes: 'Quotes', team: 'Founders', contact: 'Contact form', chat: 'Chat greeting', smart: 'Smart School AI', site: 'Company details', brand: 'Logo and favicon', seo: 'Search and sharing' };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard({ user }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { A.get('/dashboard').then(setD).catch((e) => setError(e.message)); }, []);
  const can = (a) => user.areas.includes(a);

  if (error) return <Card><p className="err">{error}</p></Card>;
  if (!d) return <p className="muted">Loading</p>;
  const tiles = [
    { label: 'New enquiries', value: d.newEnquiries, to: '#enquiries', icon: 'mail', hot: d.newEnquiries > 0 },
    { label: 'Chats waiting for a reply', value: d.waiting, to: '#chats', icon: 'chat', hot: d.waiting > 0 },
    { label: 'Chats in the last 7 days', value: d.chatsWeek, to: '#chats', icon: 'activity' },
    { label: 'Enquiries in the last 7 days', value: d.enquiriesWeek, to: '#enquiries', icon: 'chart' },
  ];
  const setup = [
    { ok: d.setup.email, text: 'Email sending', fix: 'Add SMTP_PASS in the Hostinger environment variables.', to: '#settings' },
    { ok: d.setup.ai, text: 'AI replies in the chat', fix: 'Add ANTHROPIC_API_KEY. Until then visitors get a holding reply.', to: '#settings' },
    { ok: d.setup.favicon, text: 'Favicon uploaded', fix: 'Upload a square icon under Logo and favicon.', to: '#brand' },
    { ok: d.setup.whatsapp, text: 'WhatsApp number', fix: 'Add it under Company details to show the WhatsApp buttons.', to: '#site' },
  ];

  return (
    <div className="dash">
      <div className="dash-hello">
        <h2>{greeting()}, {user.name.split(' ')[0]}</h2>
        <p className="muted">{d.waiting ? `${d.waiting} visitor${d.waiting > 1 ? 's are' : ' is'} waiting for a reply.` : 'No one is waiting for a reply.'} {d.lastEdit ? `Last website change: ${SECTION_NAMES[d.lastEdit.key] || d.lastEdit.key}, ${ago(d.lastEdit.updatedAt)}${d.lastEdit.updatedBy ? ` by ${d.lastEdit.updatedBy}` : ''}.` : ''}</p>
      </div>
      <ul className="tiles">
        {tiles.map((t) => (
          <li key={t.label}><a href={t.to} className={t.hot ? 'hot' : ''}><I name={t.icon} size={22} /><b>{t.value}</b><span>{t.label}</span></a></li>
        ))}
      </ul>
      <div className="dash-grid">
        <Card title="Latest enquiries" actions={<a className="link" href="#enquiries">All enquiries</a>}>
          {!d.recentEnquiries.length ? <Empty icon="mail" title="No enquiries yet">Messages from the contact form appear here, and are also emailed to you.</Empty> : (
            <ul className="rows">
              {d.recentEnquiries.map((e) => (
                <li key={e.id}><a href={`#enquiries/${e.id}`}><span className="avatar sm">{e.name[0]}</span><span className="grow"><b>{e.name}</b><small>{e.interest || 'General enquiry'}</small></span><span className={`pill p-${e.status}`}>{e.status}</span><small className="when">{ago(e.at)}</small></a></li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Latest chats" actions={<a className="link" href="#chats">Open live chats</a>}>
          {!d.recentChats.length ? <Empty icon="chat" title="No chats yet">Website chats appear here. The AI answers when no one is online.</Empty> : (
            <ul className="rows">
              {d.recentChats.map((c) => (
                <li key={c.id}><a href={`#chats/${c.id}`}><span className="avatar sm">{c.who[0].toUpperCase()}</span><span className="grow"><b>{c.who}</b><small>{c.last}</small></span>{c.from === 'visitor' && <span className="pill p-new">waiting</span>}<small className="when">{ago(c.at)}</small></a></li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Setup" desc="What the website needs to work fully.">
          <ul className="checks">
            {setup.map((s) => (
              <li key={s.text}><Status ok={s.ok}>{s.text}</Status>{!s.ok && <small>{s.fix} {can(s.to === '#settings' ? 'settings' : 'content') && <a className="link" href={s.to}>Open</a>}</small>}</li>
            ))}
          </ul>
        </Card>
        {can('content') && (
          <Card title="Quick edits">
            <ul className="quick">
              <li><a href="#smart/plans"><I name="coin" />Smart School plans and prices</a></li>
              <li><a href="#website/team"><I name="users" />Founders and photos</a></li>
              <li><a href="#website/hero"><I name="globe" />Home page headline</a></li>
              <li><a href="#brand"><I name="palette" />Logo and favicon</a></li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
