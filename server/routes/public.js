import crypto from 'node:crypto';
import { Router } from 'express';
import { config } from '../config.js';
import { loadAll } from '../content.js';
import { Chat, Enquiry, Media } from '../models.js';
import { sendMail } from '../mail.js';
import { aiReply, FALLBACK_REPLY } from '../ai.js';
import { HttpError, isEmail, oneLine, rateLimit, text } from '../util.js';
import { addMessage, aiDue, hashToken, lastMessage, lastVisitorAt, now, publicMessages, rememberContact, teamOnline, withChat } from '../chat.js';

export const publicApi = Router();

publicApi.get('/health', (req, res) => res.json({ ok: true }));

/* Everything the website shows. The server also writes this into each page as window.__TQ__. */
publicApi.get('/content', async (req, res) => {
  const { content } = await loadAll();
  res.set('Cache-Control', 'no-cache').json({ content });
});

publicApi.post('/contact', async (req, res) => {
  const b = req.body || {};
  if (b.trap) return res.json({ ok: true }); // filled in by bots only
  const e = {
    name: oneLine(b.name, 100), email: oneLine(b.email, 150), phone: oneLine(b.phone, 40),
    interest: oneLine(b.interest, 80), message: text(b.message, 5000), page: oneLine(b.page, 200),
  };
  if (!e.name || !e.message || !isEmail(e.email)) throw new HttpError(400, 'Fill in your name, a valid email address and a message.');
  rateLimit(req, 'contact', 5, 3600);
  const saved = await Enquiry.create(e);
  const { settings } = await loadAll();
  const body = `New enquiry from the website contact form\n\nName: ${e.name}\nEmail: ${e.email}\n${e.phone ? `Phone: ${e.phone}\n` : ''}${e.interest ? `Interested in: ${e.interest}\n` : ''}\n${e.message}\n\nReply to this email to answer ${e.name} directly, or open the admin panel: ${config.siteUrl}/admin/#enquiries\n`;
  saved.emailed = await sendMail({ to: settings.notifyEmail, subject: `Website enquiry from ${e.name}`, text: body, replyTo: e.email });
  await saved.save();
  res.json({ ok: true }); // the enquiry is stored even if the email fails, so it is never lost
});

publicApi.post('/chat/send', async (req, res) => {
  const b = req.body || {};
  const msg = text(b.text, 2000);
  if (!msg) throw new HttpError(400, 'Type a message first.');
  rateLimit(req, 'msg', 30, 600);
  let id = String(b.id || '');
  let token = String(b.token || '');
  const isNew = !id;
  if (isNew) {
    rateLimit(req, 'newchat', 6, 3600);
    id = crypto.randomBytes(8).toString('hex');
    token = crypto.randomBytes(16).toString('hex');
    await Chat.create({ _id: id, tokenHash: hashToken(token), visitor: { page: oneLine(b.page, 200), agent: oneLine(req.get('user-agent'), 200) } });
  }
  const [m, notify, chat] = await withChat(id, (c) => {
    if (!crypto.timingSafeEqual(Buffer.from(c.tokenHash), Buffer.from(hashToken(token)))) throw new HttpError(403, 'This chat has ended. Please start a new one.');
    const added = addMessage(c, 'visitor', msg);
    rememberContact(c, msg);
    c.polledAt = now();
    // Email the team for a new chat, or when a chat comes back after a quiet spell.
    const quiet = c.notifiedAt < now() - 900 && c.seenAt <= c.notifiedAt;
    const tell = c.notifiedAt === 0 || quiet;
    if (tell) c.notifiedAt = now();
    return [added, tell, c];
  });
  if (notify) {
    const { settings } = await loadAll();
    const who = [chat.visitor.email, chat.visitor.phone].filter(Boolean).join(' ') || 'A visitor';
    const online = await teamOnline();
    sendMail({
      to: settings.notifyEmail,
      subject: `New website chat: ${msg.slice(0, 60)}`,
      text: `${who} wrote in the website chat:\n\n${msg}\n\n${online ? `Reply within ${settings.teamWait} seconds, or the AI assistant will answer.` : 'No one is signed in to the admin panel, so the AI assistant is answering.'}\n\nOpen the conversation: ${config.siteUrl}/admin/#chats/${id}\n`,
    });
  }
  res.json({ id, token: isNew ? token : null, message: { id: m.id, from: 'visitor', text: m.text, at: m.at } });
});

publicApi.post('/chat/poll', async (req, res) => {
  const b = req.body || {};
  const id = String(b.id || '');
  const token = String(b.token || '');
  const after = Math.max(0, Number(b.after) || 0);
  rateLimit(req, 'poll', 120, 60);
  const check = (c) => { if (!crypto.timingSafeEqual(Buffer.from(c.tokenHash), Buffer.from(hashToken(token)))) throw new HttpError(403, 'This chat has ended. Please start a new one.'); };

  // Decide whether the AI should answer now, and claim the turn so only one request writes it.
  const [due, snapshot] = await withChat(id, async (c) => {
    check(c);
    c.polledAt = now();
    const d = await aiDue(c);
    if (d) c.aiBusy = now();
    return [d, d ? c.toObject() : null];
  });
  if (due) {
    const reply = await aiReply(snapshot);
    await withChat(id, (c) => {
      c.aiBusy = 0;
      const last = lastMessage(c);
      if (!last || last.from !== 'visitor') return; // someone answered meanwhile
      if (reply === null) {
        if (c.fallbackAt > now() - 600) { c.aiSkip = last.id; return; }
        c.fallbackAt = now();
        addMessage(c, 'ai', FALLBACK_REPLY, { fallback: true });
      } else {
        addMessage(c, 'ai', reply);
      }
    });
  }
  const chat = await Chat.findById(id).lean();
  const last = lastMessage(chat);
  res.json({
    messages: publicMessages(chat, after),
    team_online: await teamOnline(),
    seen: Boolean(last && last.from === 'visitor' && chat.seenAt >= lastVisitorAt(chat)),
    typing: Boolean(chat.aiBusy && chat.aiBusy > now() - 40),
    ai: chat.ai,
  });
});

/* Uploaded images. The id never changes for a file, so browsers may keep it for a year. */
export async function serveMedia(req, res, next) {
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return next();
  const m = await Media.findById(req.params.id);
  if (!m) return next();
  res.set({ 'Content-Type': m.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" });
  res.send(m.data);
}
