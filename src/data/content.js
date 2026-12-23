/* The website reads its text from here. The values come from the admin panel
   (the server puts them into the page); anything never edited uses shared/defaults.js.
   These are live bindings: applyContent() runs once in main.jsx before the first render. */
import { DEFAULTS, mergeContent } from '../../shared/defaults.js';
import { setSite } from './site.js';

export let C = DEFAULTS;
export let NAV, HERO_CARDS, SERVICES, DOMAINS, DEVICES, STACK, QUOTES, REASONS, PROCESS, TEAM, INTERESTS;

/* An uploaded image is stored on the server and served from /media/<id>. */
export const media = (id) => (id ? `/media/${id}` : '');

export function applyContent(saved) {
  C = mergeContent(saved);
  NAV = [['top', 'Home'], ['services', 'Services'], ['smart', C.smart.navLabel || 'Smart School'], ['products', 'Products'], ['why', 'Why us'], ['team', 'Founders']];
  HERO_CARDS = C.hero.cards;
  SERVICES = C.services.items;
  const p = C.products;
  const dom = (d) => ({ label: d.label, chart: d.chart, kpis: d.kpis.map((k) => [k.label, Number(k.value) || 0, k.money ? '₹' : '']), feed: d.feed.length ? d.feed : ['Updated'] });
  DOMAINS = { edu: dom(p.edu), fin: dom(p.fin) };
  const dev = (d, icon) => ({ label: d.label, icon, text: d.text, modules: d.modules.map((m) => [m.icon, m.label]), tech: d.tech });
  DEVICES = { web: dev(p.web, 'globe'), mobile: dev(p.mobile, 'phone') };
  STACK = [C.stack.row1, C.stack.row2].map((row) => row.map((x) => [x.icon, x.label]));
  QUOTES = C.quotes.items.map((q) => [q.text, q.by]);
  REASONS = C.why.items.map((r) => [r.icon, r.title, r.text]);
  PROCESS = C.process.steps.map((s) => [s.icon, s.title, s.text, s.gets]);
  TEAM = C.team.members.map((m) => ({ ...m, photo: media(m.photo) }));
  INTERESTS = C.contact.interests.length ? C.contact.interests : ['General enquiry'];
  setSite(C.site);
}

applyContent({});
