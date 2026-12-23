import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const now = () => Math.floor(Date.now() / 1000);

/* One document per editable section (hero, services, smart, site, brand, seo, settings ...). */
export const Content = model('Content', new Schema({
  key: { type: String, required: true, unique: true },
  data: { type: Schema.Types.Mixed, default: {} },
  updatedBy: String,
}, { timestamps: true, minimize: false }));

/* Uploaded images (logos, favicon, founder photos) are kept in the database,
   so they survive every redeploy of the app. */
export const Media = model('Media', new Schema({
  name: String,
  type: String,
  size: Number,
  width: Number,
  height: Number,
  data: Buffer,
  uploadedBy: String,
}, { timestamps: true }));

export const User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  hash: { type: String, required: true },
  role: { type: String, enum: ['owner', 'editor', 'support'], default: 'editor' },
  active: { type: Boolean, default: true },
  lastLoginAt: Date,
  tokenVersion: { type: Number, default: 0 },
}, { timestamps: true }));

export const Enquiry = model('Enquiry', new Schema({
  name: String,
  email: String,
  phone: String,
  interest: String,
  message: String,
  page: String,
  status: { type: String, enum: ['new', 'replied', 'closed'], default: 'new' },
  note: String,
  emailed: Boolean,
}, { timestamps: true }));

const Message = new Schema({
  id: Number,
  from: { type: String, enum: ['visitor', 'team', 'ai'] },
  text: String,
  at: Number,
  by: String,
  emailed: Boolean,
  email_failed: Boolean,
  fallback: Boolean,
}, { _id: false });

/* A website chat. Times are Unix seconds. Saving checks the version, so two people
   (or a person and the AI) changing the same chat at once never overwrite each other. */
export const Chat = model('Chat', new Schema({
  _id: String,
  tokenHash: String,
  visitor: { page: String, agent: String, email: String, phone: String },
  messages: [Message],
  n: { type: Number, default: 0 },
  ai: { type: Boolean, default: true },
  seenAt: { type: Number, default: 0 },
  teamAt: { type: Number, default: 0 },
  polledAt: { type: Number, default: now },
  notifiedAt: { type: Number, default: 0 },
  aiBusy: { type: Number, default: 0 },
  aiSkip: { type: Number, default: 0 },
  fallbackAt: { type: Number, default: 0 },
  created: { type: Number, default: now },
  updated: { type: Number, default: now },
}, { optimisticConcurrency: true, minimize: false }));

/* Email, AI and admin activity. Entries older than 90 days are removed by MongoDB. */
export const Log = model('Log', new Schema({
  type: { type: String, enum: ['mail', 'ai', 'admin', 'login'] },
  text: String,
  user: String,
  ok: { type: Boolean, default: true },
  at: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 90 },
}));

/* Small internal values: the session signing key and the team's away switch. */
export const State = model('State', new Schema({ _id: String, data: Schema.Types.Mixed }, { minimize: false }));

export async function log(type, text, { user = '', ok = true } = {}) {
  try { await Log.create({ type, text: String(text).slice(0, 600), user, ok }); } catch { /* logging must never break a request */ }
}
