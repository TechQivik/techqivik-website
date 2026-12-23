import crypto from 'node:crypto';
import { Chat, State } from './models.js';
import { loadAll } from './content.js';
import { HttpError } from './util.js';

export const now = () => Math.floor(Date.now() / 1000);
export const hashToken = (t) => crypto.createHash('sha256').update(String(t)).digest('hex');

/* Opens a chat, lets fn change it, and saves; retried if someone else saved it in between. */
export async function withChat(id, fn) {
  if (!/^[a-f0-9]{16}$/.test(String(id))) throw new HttpError(404, 'Unknown conversation.');
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const chat = await Chat.findById(id);
    if (!chat) throw new HttpError(404, 'Unknown conversation.');
    const result = await fn(chat);
    try { await chat.save(); return result; } catch (e) { if (e.name !== 'VersionError') throw e; }
  }
  throw new HttpError(409, 'The chat is busy. Please try again.');
}

export function addMessage(chat, from, text, extra = {}) {
  chat.n += 1;
  const m = { id: chat.n, from, text, at: now(), ...extra };
  chat.messages.push(m);
  if (chat.messages.length > 400) chat.messages.splice(0, chat.messages.length - 400);
  chat.updated = now();
  return m;
}

export const lastMessage = (chat) => chat.messages[chat.messages.length - 1] || null;
export const publicMessages = (chat, after) => chat.messages.filter((m) => m.id > after).map((m) => ({ id: m.id, from: m.from, text: m.text, at: m.at }));
export const lastVisitorAt = (chat) => chat.messages.reduce((t, m) => (m.from === 'visitor' ? m.at : t), 0);

/* Picks up an email address or phone number typed into the chat. */
export function rememberContact(chat, text) {
  const email = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  if (email) chat.visitor.email = email[0].toLowerCase();
  const phone = text.match(/\+?\d[\d\s-]{8,}\d/);
  if (phone && phone[0].replace(/\D/g, '').length >= 10) chat.visitor.phone = phone[0].trim();
}

/* ---------- team presence: the inbox reports in every few seconds ---------- */
let teamSeen = 0;
export const markTeamSeen = () => { teamSeen = now(); };
export async function teamAway() {
  const s = await State.findById('team').lean();
  return Boolean(s?.data?.away);
}
export async function setTeamAway(away) {
  await State.findOneAndUpdate({ _id: 'team' }, { $set: { data: { away: Boolean(away) } } }, { upsert: true });
}
export async function teamOnline() {
  return teamSeen > now() - 90 && !(await teamAway());
}

/* The AI answers when the newest message is the visitor's and no person has picked it up in time. */
export async function aiDue(chat) {
  const last = lastMessage(chat);
  if (!chat.ai || !last || last.from !== 'visitor') return false;
  if (chat.aiSkip === last.id) return false;
  if (chat.aiBusy && chat.aiBusy > now() - 45) return false;
  const { settings } = await loadAll();
  const t = now();
  if (chat.teamAt > t - 60 * settings.takeover) return false;           // a person is handling this chat
  if (!(await teamOnline())) return t - last.at >= 3;                     // nobody signed in: answer straight away
  if (chat.seenAt >= last.at) return t - chat.seenAt >= settings.seenWait;
  return t - last.at >= settings.teamWait;
}
