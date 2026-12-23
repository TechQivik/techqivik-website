import { DEFAULTS, mergeContent } from '../shared/defaults.js';
import { Content } from './models.js';

/* Settings that never reach the website. */
export const SETTINGS_DEFAULTS = {
  notifyEmail: 'info@techqivik.com',
  teamWait: 45,      // team online: the AI waits this many seconds for a person to answer
  seenWait: 180,     // a team member opened the chat: the AI waits this long for their reply
  takeover: 20,      // after a team reply, the AI stays quiet in that chat for this many minutes
  aiEnabled: true,
  aiNotes: '',       // extra facts for the AI assistant
};

export const CONTENT_KEYS = Object.keys(DEFAULTS);

let cache = null;
let cacheAt = 0;

/* All saved sections, read at most every 15 seconds (and straight after any change). */
export async function loadAll() {
  if (cache && Date.now() - cacheAt < 15000) return cache;
  const rows = await Content.find().lean();
  const saved = {};
  const meta = {};
  for (const r of rows) { saved[r.key] = r.data; meta[r.key] = { updatedAt: r.updatedAt, updatedBy: r.updatedBy }; }
  cache = { content: mergeContent(saved), settings: { ...SETTINGS_DEFAULTS, ...(saved.settings || {}) }, meta };
  cacheAt = Date.now();
  return cache;
}

export function invalidate() { cache = null; }

export async function saveSection(key, data, user) {
  await Content.findOneAndUpdate({ key }, { $set: { data, updatedBy: user } }, { upsert: true, new: true });
  invalidate();
}

/* ---------- checking what the admin panel sends ---------- */

const URL_FIELDS = new Set(['instagram', 'siteUrl', 'appUrl']);
const MEDIA_FIELDS = new Set(['navLogo', 'footerLogo', 'favicon', 'ogImage', 'photo']);
const isMediaId = (v) => v === '' || /^[a-f0-9]{24}$/.test(v);

/* Keeps the shape of the original section: unknown fields are dropped, text is trimmed and
   limited, links must be http(s) and images must be uploaded media. */
export function clean(def, value, field = '') {
  if (Array.isArray(def)) {
    if (!Array.isArray(value)) return def;
    const sample = def[0];
    return value.slice(0, 80).map((v) => (sample === undefined ? String(v ?? '').slice(0, 300) : clean(sample, v, field)));
  }
  if (def && typeof def === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return def;
    const out = {};
    for (const [k, d] of Object.entries(def)) out[k] = k in value ? clean(d, value[k], k) : d;
    return out;
  }
  if (typeof def === 'boolean') return Boolean(value);
  if (typeof def === 'number') { const n = Number(value); return Number.isFinite(n) ? n : def; }
  let s = String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 2000);
  if (URL_FIELDS.has(field) && s && !/^https?:\/\//i.test(s)) s = `https://${s.replace(/^\w+:\/*/, '')}`;
  if (MEDIA_FIELDS.has(field) && !isMediaId(s)) s = '';
  return s;
}

export function cleanSection(key, data) {
  if (key === 'settings') {
    const s = clean(SETTINGS_DEFAULTS, data);
    s.teamWait = Math.min(600, Math.max(5, s.teamWait));
    s.seenWait = Math.min(1800, Math.max(10, s.seenWait));
    s.takeover = Math.min(240, Math.max(1, s.takeover));
    if (!/^\S+@\S+\.\S+$/.test(s.notifyEmail)) s.notifyEmail = SETTINGS_DEFAULTS.notifyEmail;
    return s;
  }
  const s = clean(DEFAULTS[key], data);
  if (key === 'smart') s.modules = s.modules.map((m) => ({ ...m, tier: ['basic', 'standard', 'premium', 'addon'].includes(m.tier) ? m.tier : 'premium' }));
  if (key === 'site') s.whatsapp = s.whatsapp.replace(/[^\d+]/g, '');
  return s;
}

/* Plain-text summary of the website for the AI assistant, rebuilt from the live content. */
export function knowledge(c, settings) {
  const s = c.smart;
  const lines = [
    `Company: ${c.site.name}, "${c.site.tagline}". Software company in ${c.site.location}. Website: ${c.site.siteUrl}. Email: ${c.site.email}.${c.site.phone ? ` Phone: ${c.site.phone}.` : ''}`,
    `Founders: ${c.team.members.map((m) => `${m.name} (${m.role})`).join(', ')}.`,
    `Services: ${c.services.items.map((x) => `${x.title}: ${x.text}`).join(' ')}`,
    `How projects run: ${c.process.steps.map((x) => `${x.title}: ${x.text}`).join(' ')}`,
    `Why choose us: ${c.why.items.map((x) => x.title).join(', ')}.`,
    `Smart School AI (page: ${c.site.siteUrl}/smart-school): ${s.lead} ${s.text}`,
    `Roles: ${s.roles.map((r) => `${r.title} (${r.scope}): ${r.text}`).join(' ')}`,
    `AI features: ${s.aiItems.map((x) => `${x.title}: ${x.text}`).join(' ')}`,
    `Modules: ${s.modules.map((m) => `${m.name} (${m.tier === 'addon' ? 'add-on' : `from ${m.tier}`})`).join(', ')}.`,
    `Smart School AI plans (published prices, per school per year, before 18% GST): ${s.plans.map((p) => `${p.name} ₹${p.price}, ${p.for}`).join('; ')}. ${s.plansNote} ${s.addonsText}`,
    `Getting started: ${s.steps.map((x) => x.title).join(', ')}. ${s.trust.map((x) => `${x.title}: ${x.text}`).join(' ')}`,
  ];
  if (settings.aiNotes) lines.push(`More from the team: ${settings.aiNotes}`);
  return lines.join('\n');
}
