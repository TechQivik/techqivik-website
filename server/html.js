import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';

const files = {};
function template(name) {
  const file = path.join(config.distDir, name);
  if (!files[name] || !config.prod) {
    if (!fs.existsSync(file)) return null;
    files[name] = fs.readFileSync(file, 'utf8');
  }
  return files[name];
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
const setMeta = (html, attr, name, value) => html.replace(new RegExp(`(<meta ${attr}="${name}" content=")[^"]*(")`), `$1${esc(value)}$2`);

/* Favicon links get ?v=<image id> so browsers notice a new favicon straight away. */
function favicons(html, brand) {
  if (!brand.favicon) return html;
  return html.replace(/href="\/(favicon\.ico|favicon-32\.png|apple-touch-icon\.png)"/g, `href="/$1?v=${brand.favicon}"`);
}

export function sitePage(content, { smart, nonce }) {
  let html = template('index.html');
  if (!html) return null;
  const { seo, site, brand } = content;
  const title = smart ? seo.smartTitle : seo.homeTitle;
  const desc = smart ? seo.smartDescription : seo.homeDescription;
  const url = `${site.siteUrl}${smart ? '/smart-school' : '/'}`;
  const image = brand.ogImage ? `${site.siteUrl}/media/${brand.ogImage}` : `${site.siteUrl}/og-image.png`;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  html = setMeta(html, 'name', 'description', desc);
  html = setMeta(html, 'property', 'og:url', url);
  html = setMeta(html, 'property', 'og:title', title);
  html = setMeta(html, 'property', 'og:description', desc);
  html = setMeta(html, 'property', 'og:image', image);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${esc(url)}$2`);
  html = favicons(html, brand);
  const org = { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: `${site.siteUrl}/`, logo: image, email: site.email, slogan: site.tagline };
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${json(org)}</script>`);
  return html.replace('</head>', `<script nonce="${nonce}">window.__TQ__=${json(content)}</script></head>`);
}

export function adminPage(content) {
  const html = template('admin/index.html');
  if (!html) return null;
  return favicons(html.replace(/<title>[^<]*<\/title>/, `<title>Admin | ${esc(content.site.name)}</title>`), content.brand);
}
