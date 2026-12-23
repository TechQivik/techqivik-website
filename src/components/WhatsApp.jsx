import { useState } from 'react';
import { SETUP_MODE, hasWhatsApp, whatsappLink } from '../lib/links.js';

export const ChatBubbleIcon = ({ size = 26 }) => (
  <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
    <path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.6-1.2A9 9 0 1 0 12 3Z" />
    <path d="M8.6 8.2c-.6 3.6 3.6 7.8 7.2 7.2l.2-1.9-2.1-.9-.9 1c-1.2-.5-2.1-1.4-2.6-2.6l1-.9-.9-2.1Z" />
  </svg>
);

/* Opens a WhatsApp conversation with the number in site.js. */
export default function WhatsAppButton({ className = '', text, children, label }) {
  const [note, setNote] = useState(false);
  if (hasWhatsApp()) {
    return <a className={`wa ${className}`} href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" aria-label={label}><ChatBubbleIcon />{children}</a>;
  }
  if (!SETUP_MODE) return null;
  return (
    <span className="wa-setup">
      <button type="button" className={`wa ${className}`} aria-label={label} onClick={() => setNote(!note)}><ChatBubbleIcon />{children}</button>
      {note && <span className="wa-note" role="status">Add your WhatsApp number in the admin panel, under Site details. This button stays hidden on the live site until then.</span>}
    </span>
  );
}
