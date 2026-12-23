import nodemailer from 'nodemailer';
import { config } from './config.js';
import { log } from './models.js';

let transport = null;
function getTransport() {
  if (!transport) {
    const m = config.mail;
    transport = nodemailer.createTransport({
      host: m.host,
      port: m.port,
      secure: m.secure === 'ssl',
      requireTLS: m.secure === 'tls',
      auth: { user: m.user, pass: m.pass },
      connectionTimeout: 15000,
      socketTimeout: 20000,
    });
  }
  return transport;
}

export const mailReady = () => Boolean(config.mail.pass);

/* Sends a plain-text email. Returns true when the mail server accepted it. */
export async function sendMail({ to, subject, text, replyTo }) {
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!ok.test(to || '')) return false;
  if (!mailReady()) { await log('mail', `NOT SENT to ${to}: add SMTP_PASS in the environment variables`, { ok: false }); return false; }
  try {
    await getTransport().sendMail({
      from: { name: config.mail.fromName, address: config.mail.from },
      to,
      subject: String(subject).replace(/[\r\n]+/g, ' ').slice(0, 180),
      text,
      replyTo: replyTo && ok.test(replyTo) ? replyTo : undefined,
    });
    await log('mail', `sent to ${to}: ${subject}`);
    return true;
  } catch (e) {
    await log('mail', `FAILED to ${to}: ${e.message}`, { ok: false });
    return false;
  }
}
