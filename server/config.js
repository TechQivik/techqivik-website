/* Settings come from environment variables: in Hostinger, Node.js app > Environment variables.
   For running on your own computer, put the same names in a file called .env (never commit it). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

const env = (k, d = '') => (process.env[k] ?? d).toString().trim();

export const config = {
  port: Number(env('PORT', '3000')),
  prod: env('NODE_ENV') === 'production',
  mongoUri: env('MONGODB_URI'),
  jwtSecret: env('JWT_SECRET'),
  siteUrl: env('SITE_URL', 'https://www.techqivik.com').replace(/\/+$/, ''),
  canonicalHost: env('CANONICAL_HOST'), // e.g. www.techqivik.com: other hosts are redirected there
  distDir: path.resolve(ROOT, env('DIST_DIR', 'dist')),
  mail: {
    host: env('SMTP_HOST', 'smtp.hostinger.com'),
    port: Number(env('SMTP_PORT', '465')),
    secure: env('SMTP_SECURE', 'ssl'), // ssl (465), tls (587) or none
    user: env('SMTP_USER', 'info@techqivik.com'),
    pass: env('SMTP_PASS'),
    from: env('MAIL_FROM', env('SMTP_USER', 'info@techqivik.com')),
    fromName: env('MAIL_FROM_NAME', 'TechQIVIK Website'),
  },
  ai: {
    key: env('ANTHROPIC_API_KEY'),
    model: env('AI_MODEL', 'claude-haiku-5-5'),
    url: env('AI_URL', 'https://api.anthropic.com/v1/messages'),
  },
  firstAdmin: { email: env('ADMIN_EMAIL').toLowerCase(), password: env('ADMIN_PASSWORD'), name: env('ADMIN_NAME', 'Owner') },
};
