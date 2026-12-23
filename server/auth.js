import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { State, User } from './models.js';
import { HttpError } from './util.js';

const COOKIE = 'tq_admin';
let secret = '';

/* Uses JWT_SECRET if set; otherwise makes one key and keeps it in the database. */
export async function initSecret() {
  if (config.jwtSecret && config.jwtSecret.length >= 32) { secret = config.jwtSecret; return; }
  const s = await State.findById('jwt').lean();
  if (s?.data?.key) { secret = s.data.key; return; }
  secret = crypto.randomBytes(48).toString('hex');
  await State.findOneAndUpdate({ _id: 'jwt' }, { $setOnInsert: { data: { key: secret } } }, { upsert: true });
  secret = (await State.findById('jwt').lean()).data.key;
}

/* What each role may open in the admin panel. */
export const AREAS = {
  owner: ['dashboard', 'inbox', 'content', 'media', 'settings', 'users', 'activity'],
  editor: ['dashboard', 'inbox', 'content', 'media'],
  support: ['dashboard', 'inbox'],
};

export function signIn(res, req, user) {
  const token = jwt.sign({ sub: String(user._id), v: user.tokenVersion }, secret, { expiresIn: '12h' });
  res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/', maxAge: 12 * 3600 * 1000 });
}
export const signOut = (res) => res.clearCookie(COOKIE, { path: '/' });

export async function requireUser(req, res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new HttpError(401, 'Sign in first.');
  let p;
  try { p = jwt.verify(token, secret); } catch { throw new HttpError(401, 'Your session has ended. Sign in again.'); }
  const user = await User.findById(p.sub);
  if (!user || !user.active || user.tokenVersion !== p.v) throw new HttpError(401, 'Your session has ended. Sign in again.');
  req.user = user;
  next();
}

export const allow = (area) => (req, res, next) => {
  if (!AREAS[req.user.role]?.includes(area)) throw new HttpError(403, 'Your role cannot do this. Ask the owner.');
  next();
};

/* Changes must come from this site's own pages. */
export function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin) {
    let host = '';
    try { host = new URL(origin).host; } catch { /* bad header */ }
    if (host !== req.get('host')) throw new HttpError(403, 'Request blocked.');
  }
  next();
}

export const publicUser = (u) => ({ id: String(u._id), name: u.name, email: u.email, role: u.role, active: u.active, lastLoginAt: u.lastLoginAt, createdAt: u.createdAt, areas: AREAS[u.role] });
