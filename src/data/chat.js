import { PROCESS, SERVICES } from './content.js';
import { EMAIL } from './site.js';

/* Automatic answers used only when the live chat server is not reachable
   (the preview file, or `npm run dev` without PHP). `words` are matched against what the
   visitor types; `chip` is the quick button. Add or edit topics freely. */
export const topics = () => [
  { id: 'services', chip: 'What do you build?', words: ['service', 'build', 'develop', 'website', 'web', 'app', 'mobile', 'android', 'ios', 'software', 'dashboard'],
    answer: `We build ${SERVICES.map((s) => s.title.toLowerCase()).join(', ')}.`, link: ['#services', 'See our services'] },
  { id: 'education', chip: 'Education Management', words: ['school', 'college', 'education', 'student', 'attendance', 'exam', 'fee', 'admission'],
    answer: 'Smart School AI, our school management platform, covers admissions, attendance, fees, exams and parent communication, with a parent mobile app and an AI assistant in Tamil and English.', link: ['/smart-school', 'See Smart School AI'] },
  { id: 'finance', chip: 'Finance Chits', words: ['chit', 'finance', 'auction', 'ledger', 'subscriber', 'payout', 'collection'],
    answer: 'Finance Chits handles groups, auctions, collections and payouts, with clear subscriber ledgers.', link: ['#products', 'See it running'] },
  { id: 'process', chip: 'How does a project work?', words: ['process', 'project', 'step', 'start', 'time', 'long', 'deliver', 'stage'],
    answer: `There are six stages: ${PROCESS.map((p) => p[1]).join(', ')}. You approve the design before any code is written.`, link: ['#process', 'See each stage'] },
  { id: 'price', first: true, chip: 'How much does it cost?', words: ['much', 'price', 'cost', 'quote', 'budget', 'charge', 'rate', 'pay'],
    answer: 'Smart School AI plans start at ₹15,000 a year (before GST); all plans are on the Smart School page. For custom software the cost depends on what you need, so send us the details with the contact form and our team will reply.', link: ['/smart-school#plans', 'See Smart School plans'], handoff: true },
  { id: 'support', words: ['support', 'maintenance', 'help', 'bug', 'issue', 'update'],
    answer: 'We stay with you after launch for fixes, updates and new features.', handoff: true },
  { id: 'contact', words: ['contact', 'email', 'mail', 'phone', 'call', 'whatsapp', 'human', 'person', 'talk', 'address', 'location', 'where'],
    answer: `You can write to ${EMAIL}, or use the contact form on this page.`, handoff: true },
  { id: 'hello', words: ['hi', 'hello', 'hey', 'vanakkam', 'namaste'], answer: 'Hello! What would you like to know?' },
];


/* Picks the topic with the most matching words; a topic marked `first` wins
   whenever it matches at all. Short words must match exactly. */
export function findTopic(text) {
  const typed = text.toLowerCase().match(/[a-z]+/g) || [];
  const score = (t) => typed.filter((w) => t.words.some((k) => w === k || (k.length > 3 && w.startsWith(k)))).length;
  const best = topics().map((t) => [score(t) * (t.first ? 100 : 1), t]).sort((a, b) => b[0] - a[0])[0];
  return best[0] ? best[1] : null;
}
