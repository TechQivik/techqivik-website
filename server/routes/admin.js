import bcrypt from 'bcryptjs';
import multer from 'multer';
import { Router } from 'express';
import { DEFAULTS } from '../../shared/defaults.js';
import { config } from '../config.js';
import { CONTENT_KEYS, SETTINGS_DEFAULTS, cleanSection, invalidate, loadAll, saveSection } from '../content.js';
import { Chat, Content, Enquiry, Log, Media, User, log } from '../models.js';
import { mailReady, sendMail } from '../mail.js';
import { aiReady, aiReply } from '../ai.js';
import { allow, publicUser, requireUser, sameOrigin, signIn, signOut } from '../auth.js';
import { HttpError, imageInfo, isEmail, oneLine, rateLimit, text } from '../util.js';
import { addMessage, lastMessage, markTeamSeen, now, setTeamAway, teamAway, withChat } from '../chat.js';

export const adminApi = Router();
adminApi.use(sameOrigin);

/* ---------- sign in ---------- */

adminApi.get('/setup', async (req, res) => {
  res.json({ hasUsers: (await User.estimatedDocumentCount()) > 0 });
});

adminApi.post('/login', async (req, res) => {
  rateLimit(req, 'login', 10, 900);
  const email = oneLine(req.body?.email, 150).toLowerCase();
  const user = await User.findOne({ email });
  const ok = user && user.active && (await bcrypt.compare(String(req.body?.password || ''), user.hash));
  if (!ok) { await log('login', `Failed sign-in for ${email || '(blank)'} from ${req.ip}`, { ok: false }); throw new HttpError(401, 'That email or password is not right.'); }
  user.lastLoginAt = new Date();
  await user.save();
  signIn(res, req, user);
  await log('login', `${user.email} signed in`, { user: user.email });
  res.json({ user: publicUser(user) });
});

adminApi.post('/logout', (req, res) => { signOut(res); res.json({ ok: true }); });

adminApi.use(requireUser);
const who = (req) => req.user.email;

adminApi.get('/me', (req, res) => res.json({ user: publicUser(req.user) }));

adminApi.post('/me/password', async (req, res) => {
  const { current, next } = req.body || {};
  if (!(await bcrypt.compare(String(current || ''), req.user.hash))) throw new HttpError(400, 'Your current password is not right.');
  if (String(next || '').length < 10) throw new HttpError(400, 'Use at least 10 characters for the new password.');
  req.user.hash = await bcrypt.hash(String(next), 12);
  req.user.tokenVersion += 1;
  await req.user.save();
  signIn(res, req, req.user);
  await log('admin', 'Changed own password', { user: who(req) });
  res.json({ ok: true });
});

/* ---------- dashboard ---------- */

adminApi.get('/dashboard', allow('dashboard'), async (req, res) => {
  const t = now();
  const chats = await Chat.find({ updated: { $gt: t - 30 * 86400 } }).select('messages updated visitor seenAt').sort({ updated: -1 }).limit(300).lean();
  const waiting = chats.filter((c) => lastMessage(c)?.from === 'visitor').length;
  const { meta } = await loadAll();
  const lastEdit = Object.entries(meta).filter(([k]) => k !== 'settings').sort((a, b) => new Date(b[1].updatedAt) - new Date(a[1].updatedAt))[0];
  res.json({
    newEnquiries: await Enquiry.countDocuments({ status: 'new' }),
    enquiriesWeek: await Enquiry.countDocuments({ createdAt: { $gt: new Date(Date.now() - 7 * 86400000) } }),
    chatsWeek: chats.filter((c) => c.updated > t - 7 * 86400).length,
    waiting,
    recentEnquiries: (await Enquiry.find().sort({ createdAt: -1 }).limit(5).lean()).map((e) => ({ id: String(e._id), name: e.name, interest: e.interest, status: e.status, at: e.createdAt })),
    recentChats: chats.slice(0, 5).map((c) => ({ id: c._id, who: c.visitor?.email || c.visitor?.phone || `Visitor ${c._id.slice(0, 4)}`, last: lastMessage(c)?.text?.slice(0, 90) || '', from: lastMessage(c)?.from, at: c.updated })),
    lastEdit: lastEdit ? { key: lastEdit[0], ...lastEdit[1] } : null,
    setup: { email: mailReady(), ai: aiReady(), favicon: Boolean((await loadAll()).content.brand.favicon), whatsapp: Boolean((await loadAll()).content.site.whatsapp) },
  });
});

/* ---------- chats ---------- */

adminApi.get('/chats', allow('inbox'), async (req, res) => {
  markTeamSeen();
  const t = now();
  const rows = await Chat.find().select('-tokenHash').sort({ updated: -1 }).limit(300).lean();
  res.json({
    away: await teamAway(),
    chats: rows.filter((c) => c.messages.length).map((c) => {
      const last = lastMessage(c);
      return {
        id: c._id, updated: c.updated, email: c.visitor?.email || '', phone: c.visitor?.phone || '',
        last: last.text.slice(0, 140), last_from: last.from, ai: c.ai, online: c.polledAt > t - 30,
        unread: c.messages.filter((m) => m.from === 'visitor' && m.at > c.seenAt).length,
      };
    }),
  });
});

adminApi.get('/chats/:id', allow('inbox'), async (req, res) => {
  markTeamSeen();
  const mark = req.query.mark === '1';
  const chat = mark ? await withChat(req.params.id, (c) => { c.seenAt = now(); return c.toObject(); }) : await Chat.findById(req.params.id).lean();
  if (!chat) throw new HttpError(404, 'Unknown conversation.');
  delete chat.tokenHash;
  res.json({ chat: { ...chat, id: chat._id, online: chat.polledAt > now() - 30 } });
});

adminApi.post('/chats/:id/reply', allow('inbox'), async (req, res) => {
  const msg = text(req.body?.text, 3000);
  if (!msg) throw new HttpError(400, 'Type a reply first.');
  markTeamSeen();
  const chat = await withChat(req.params.id, (c) => {
    const left = c.polledAt < now() - 60 && Boolean(c.visitor?.email);
    addMessage(c, 'team', msg, { by: req.user.name, ...(left ? { emailed: true } : {}) });
    c.teamAt = now();
    c.seenAt = now();
    return c.toObject();
  });
  const last = lastMessage(chat);
  if (last.emailed) {
    const { content, settings } = await loadAll();
    const ok = await sendMail({
      to: chat.visitor.email, subject: `Reply from ${content.site.name}`, replyTo: settings.notifyEmail,
      text: `Hello,\n\nThank you for chatting with us. Here is our reply:\n\n${msg}\n\nYou can reply to this email or continue the chat at ${content.site.siteUrl}\n\n${content.site.name}\n${content.site.email}`,
    });
    if (!ok) await withChat(req.params.id, (c) => { const m = c.messages.find((x) => x.id === last.id); if (m) { m.emailed = false; m.email_failed = true; } });
  }
  res.json({ ok: true });
});

adminApi.post('/chats/:id/ai', allow('inbox'), async (req, res) => {
  await withChat(req.params.id, (c) => { c.ai = Boolean(req.body?.on); });
  res.json({ ok: true });
});

adminApi.delete('/chats/:id', allow('inbox'), async (req, res) => {
  await Chat.deleteOne({ _id: String(req.params.id) });
  await log('admin', `Deleted chat ${req.params.id}`, { user: who(req) });
  res.json({ ok: true });
});

adminApi.post('/away', allow('inbox'), async (req, res) => {
  await setTeamAway(Boolean(req.body?.away));
  markTeamSeen();
  res.json({ ok: true });
});

/* ---------- enquiries ---------- */

adminApi.get('/enquiries', allow('inbox'), async (req, res) => {
  const status = ['new', 'replied', 'closed'].includes(req.query.status) ? { status: req.query.status } : {};
  const rows = await Enquiry.find(status).sort({ createdAt: -1 }).limit(500).lean();
  const counts = Object.fromEntries(await Promise.all(['new', 'replied', 'closed'].map(async (s) => [s, await Enquiry.countDocuments({ status: s })])));
  res.json({ counts, enquiries: rows.map(({ _id, __v, ...e }) => ({ id: String(_id), ...e })) });
});

adminApi.patch('/enquiries/:id', allow('inbox'), async (req, res) => {
  const e = await Enquiry.findById(req.params.id);
  if (!e) throw new HttpError(404, 'That enquiry was not found.');
  if (['new', 'replied', 'closed'].includes(req.body?.status)) e.status = req.body.status;
  if (typeof req.body?.note === 'string') e.note = text(req.body.note, 2000);
  await e.save();
  res.json({ ok: true });
});

adminApi.delete('/enquiries/:id', allow('inbox'), async (req, res) => {
  await Enquiry.deleteOne({ _id: req.params.id });
  await log('admin', 'Deleted an enquiry', { user: who(req) });
  res.json({ ok: true });
});

/* ---------- website content ---------- */

adminApi.get('/content', allow('content'), async (req, res) => {
  const { content, meta } = await loadAll();
  res.json({ content, defaults: DEFAULTS, meta });
});

adminApi.put('/content/:key', allow('content'), async (req, res) => {
  const { key } = req.params;
  if (!CONTENT_KEYS.includes(key)) throw new HttpError(404, 'Unknown section.');
  if (JSON.stringify(req.body?.data || {}).length > 300000) throw new HttpError(413, 'This section is too large to save.');
  const data = cleanSection(key, req.body?.data);
  await saveSection(key, data, req.user.name);
  await log('admin', `Saved ${key}`, { user: who(req) });
  res.json({ data, meta: { updatedAt: new Date(), updatedBy: req.user.name } });
});

adminApi.delete('/content/:key', allow('content'), async (req, res) => {
  if (!CONTENT_KEYS.includes(req.params.key)) throw new HttpError(404, 'Unknown section.');
  await Content.deleteOne({ key: req.params.key });
  invalidate();
  await log('admin', `Restored the original ${req.params.key}`, { user: who(req) });
  res.json({ data: DEFAULTS[req.params.key] });
});

/* ---------- media ---------- */

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 4 * 1024 * 1024, files: 1 } });

adminApi.get('/media', allow('media'), async (req, res) => {
  const rows = await Media.find().select('-data').sort({ createdAt: -1 }).lean();
  res.json({ media: rows.map(({ _id, __v, ...m }) => ({ id: String(_id), url: `/media/${_id}`, ...m })) });
});

adminApi.post('/media', allow('media'), upload.single('file'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose an image to upload.');
  const info = imageInfo(req.file.buffer);
  if (!info) throw new HttpError(415, 'Upload a PNG, JPG, WebP, GIF or ICO image.');
  const m = await Media.create({ name: oneLine(req.file.originalname, 120), type: info.type, size: req.file.size, width: info.width, height: info.height, data: req.file.buffer, uploadedBy: req.user.name });
  await log('admin', `Uploaded ${m.name}`, { user: who(req) });
  const { data, ...rest } = m.toObject();
  res.json({ media: { id: String(m._id), url: `/media/${m._id}`, ...rest, _id: undefined } });
});

adminApi.delete('/media/:id', allow('media'), async (req, res) => {
  const id = String(req.params.id);
  const used = (await Content.find().lean()).filter((r) => JSON.stringify(r.data).includes(id)).map((r) => r.key);
  if (used.length) throw new HttpError(409, `This image is in use (${used.join(', ')}). Replace it there first.`);
  await Media.deleteOne({ _id: id });
  await log('admin', 'Deleted an image', { user: who(req) });
  res.json({ ok: true });
});

/* ---------- chat, AI and email settings ---------- */

adminApi.get('/settings', allow('settings'), async (req, res) => {
  const { settings } = await loadAll();
  const tail = async (type) => (await Log.find({ type }).sort({ at: -1 }).limit(8).lean()).map((l) => ({ at: l.at, text: l.text, ok: l.ok }));
  res.json({
    settings, defaults: SETTINGS_DEFAULTS,
    status: { email: mailReady(), mailUser: config.mail.user, smtpHost: config.mail.host, ai: aiReady(), model: config.ai.model, database: true },
    mailLog: await tail('mail'), aiLog: await tail('ai'),
  });
});

adminApi.put('/settings', allow('settings'), async (req, res) => {
  const data = cleanSection('settings', req.body?.data);
  await saveSection('settings', data, req.user.name);
  await log('admin', 'Saved chat and email settings', { user: who(req) });
  res.json({ data });
});

adminApi.post('/test-email', allow('settings'), async (req, res) => {
  const { settings } = await loadAll();
  const ok = await sendMail({ to: settings.notifyEmail, subject: 'Test email from your website', text: 'This is a test from the TechQIVIK admin panel.\nIf you can read this, website emails are working.' });
  if (!ok) throw new HttpError(502, 'The email was not sent. See the email log below.');
  res.json({ ok: true, to: settings.notifyEmail });
});

adminApi.post('/test-ai', allow('settings'), async (req, res) => {
  const r = await aiReply({ messages: [{ from: 'visitor', text: 'In one sentence, what does TechQIVIK do?' }], visitor: {} });
  if (r === null) throw new HttpError(502, aiReady() ? 'The AI did not answer. See the AI log below.' : 'Add ANTHROPIC_API_KEY in the environment variables first.');
  res.json({ reply: r });
});

/* ---------- admin users ---------- */

adminApi.get('/users', allow('users'), async (req, res) => {
  res.json({ users: (await User.find().sort({ createdAt: 1 })).map(publicUser) });
});

adminApi.post('/users', allow('users'), async (req, res) => {
  const b = req.body || {};
  const email = oneLine(b.email, 150).toLowerCase();
  if (!oneLine(b.name, 80) || !isEmail(email)) throw new HttpError(400, 'Enter a name and a valid email address.');
  if (String(b.password || '').length < 10) throw new HttpError(400, 'Use at least 10 characters for the password.');
  if (await User.findOne({ email })) throw new HttpError(409, 'Someone already uses this email.');
  const u = await User.create({ name: oneLine(b.name, 80), email, role: ['owner', 'editor', 'support'].includes(b.role) ? b.role : 'editor', hash: await bcrypt.hash(String(b.password), 12) });
  await log('admin', `Added ${email} as ${u.role}`, { user: who(req) });
  res.json({ user: publicUser(u) });
});

adminApi.patch('/users/:id', allow('users'), async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) throw new HttpError(404, 'That user was not found.');
  const b = req.body || {};
  const owners = await User.countDocuments({ role: 'owner', active: true });
  const losingOwner = u.role === 'owner' && u.active && ((b.role && b.role !== 'owner') || b.active === false);
  if (losingOwner && owners <= 1) throw new HttpError(400, 'Keep at least one active owner.');
  if (b.name) u.name = oneLine(b.name, 80);
  if (['owner', 'editor', 'support'].includes(b.role)) u.role = b.role;
  if (typeof b.active === 'boolean') { u.active = b.active; if (!b.active) u.tokenVersion += 1; }
  if (b.password) {
    if (String(b.password).length < 10) throw new HttpError(400, 'Use at least 10 characters for the password.');
    u.hash = await bcrypt.hash(String(b.password), 12);
    u.tokenVersion += 1;
  }
  await u.save();
  await log('admin', `Updated ${u.email}`, { user: who(req) });
  res.json({ user: publicUser(u) });
});

adminApi.delete('/users/:id', allow('users'), async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) throw new HttpError(404, 'That user was not found.');
  if (String(u._id) === String(req.user._id)) throw new HttpError(400, 'You cannot remove yourself.');
  if (u.role === 'owner' && (await User.countDocuments({ role: 'owner', active: true })) <= 1) throw new HttpError(400, 'Keep at least one active owner.');
  await User.deleteOne({ _id: u._id });
  await log('admin', `Removed ${u.email}`, { user: who(req) });
  res.json({ ok: true });
});

/* ---------- activity ---------- */

adminApi.get('/activity', allow('activity'), async (req, res) => {
  const type = ['mail', 'ai', 'admin', 'login'].includes(req.query.type) ? { type: req.query.type } : {};
  const rows = await Log.find(type).sort({ at: -1 }).limit(200).lean();
  res.json({ activity: rows.map((l) => ({ id: String(l._id), type: l.type, text: l.text, user: l.user, ok: l.ok, at: l.at })) });
});
