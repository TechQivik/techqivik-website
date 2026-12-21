/* All site text lives here. Email, WhatsApp, design and colours are in site.js. */

export const NAV = [
  ['top', 'Home'], ['services', 'Services'], ['products', 'Products'], ['why', 'Why us'],
  ['process', 'Process'], ['team', 'Leadership'],
];

export const HERO_CARDS = [
  { icon: 'book', title: 'Education Management', text: 'Admissions, attendance, fees and exams in one product.', domain: 'edu' },
  { icon: 'coin', title: 'Finance Chits', text: 'Groups, auctions, collections and payouts with clear ledgers.', domain: 'fin' },
];

export const SERVICES = [
  { id: 'web', icon: 'globe', title: 'Web Applications', text: 'Fast, responsive web applications and admin portals with role based access.', tags: ['Dashboards', 'Portals', 'APIs'] },
  { id: 'mobile', icon: 'phone', title: 'Mobile Applications', text: 'Android and iOS apps with real-time data and push notifications.', tags: ['Android', 'iOS', 'Alerts'] },
  { id: 'education', icon: 'book', title: 'Education Management', text: 'Admissions, attendance, fees, exams and parent communication in one product.', tags: ['Schools', 'Colleges'] },
  { id: 'finance', icon: 'coin', title: 'Finance Chits', text: 'Groups, auctions, collections and payouts with clear subscriber ledgers.', tags: ['Chit funds', 'Ledgers'] },
  { id: 'business', icon: 'brief', title: 'Business Management', text: 'Intelligent tools that simplify operations, teams and everyday business workflows.', tags: ['Operations', 'Teams'] },
  { id: 'dashboards', icon: 'chart', title: 'Real-time Dashboards', text: 'Live data and reports that give decision makers instant clarity.', tags: ['Analytics', 'Reports'] },
];

/* Product demo. The figures are sample data, not real customers. */
export const DOMAINS = {
  edu: {
    label: 'Education Management', chart: 'Attendance, last 28 minutes',
    kpis: [['Present today', 1240, ''], ['Fees today', 48200, '₹'], ['Live classes', 32, ''], ['Messages', 87, '']],
    feed: ['Attendance marked: Class 8-A', 'Fee receipt sent to parent', 'Exam result published', 'Parent message delivered', 'New admission added', 'Timetable updated'],
  },
  fin: {
    label: 'Finance Chits', chart: 'Collections, last 28 minutes',
    kpis: [['Active groups', 64, ''], ['Collected today', 126500, '₹'], ['Auctions open', 12, ''], ['Subscribers', 1530, '']],
    feed: ['Subscriber payment received', 'Auction closed: Group A', 'Payout statement generated', 'Due reminder sent', 'New subscriber added', 'Ledger reconciled'],
  },
};

export const DEVICES = {
  web: {
    label: 'Web Application', icon: 'globe',
    text: 'Browser based applications with admin dashboards, role based access and live data, built to run smoothly on any screen.',
    modules: [['layers', 'Admin dashboards'], ['lock', 'Role based access'], ['chart', 'Live reports'], ['cloud', 'API integrations'], ['card', 'Online payments'], ['bell', 'Alerts and emails']],
    tech: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'REST APIs'],
  },
  mobile: {
    label: 'Mobile Application', icon: 'phone',
    text: 'Android and iOS apps that put the same live dashboard in your pocket, with push notifications and secure login.',
    modules: [['phone', 'Android and iOS'], ['bell', 'Push notifications'], ['lock', 'Secure login'], ['chart', 'Live dashboard'], ['cam', 'QR and camera'], ['map', 'Location features']],
    tech: ['Android', 'iOS', 'Flutter', 'React Native', 'Firebase'],
  },
};

export const STACK = [
  [['code', 'HTML5'], ['layers', 'CSS3'], ['bolt', 'JavaScript'], ['grid', 'React'], ['cpu', 'Node.js'], ['db', 'MySQL'], ['db', 'PostgreSQL'], ['cloud', 'REST APIs']],
  [['phone', 'Android'], ['phone', 'iOS'], ['phone', 'Flutter'], ['gear', 'React Native'], ['shield', 'Secure Auth'], ['cloud', 'Cloud Hosting'], ['chart', 'Analytics'], ['bell', 'Push Alerts']],
];

export const QUOTES = [
  ['Powering the Digital Future.', 'TechQIVIK'],
  ['Every student accounted for. Every rupee recorded.', 'Our standard for every application'],
  ['Software should feel simple on day one and indispensable by day one hundred.', 'The TechQIVIK promise'],
  ['Trust is built in ledgers, and ledgers belong in secure software.', 'Why we build for Finance Chits'],
];

export const REASONS = [
  ['gear', 'Built around you', 'Custom software designed for your workflow, not a one-size-fits-all template.'],
  ['lock', 'Secure by design', 'Role based access and safe handling of student and financial data.'],
  ['bolt', 'Real-time by default', 'Live dashboards and instant updates on web and mobile.'],
  ['phone', 'Every screen covered', 'One product experience across desktop, tablet and phone.'],
  ['layers', 'Ready to scale', 'Clean architecture that grows as your institution grows.'],
  ['head', 'Support after launch', 'We stay with you for fixes, updates and new features.'],
];

export const PROCESS = [
  ['search', 'Discover', 'We study your workflow, users and goals, then define scope and priorities together.', ['Requirement document', 'User flows', 'Project roadmap']],
  ['pen', 'Design', 'UI and UX design with clickable prototypes that you approve before any code is written.', ['Wireframes', 'UI design system', 'Interactive prototype']],
  ['code', 'Develop', 'Clean, modular code built in iterations, with regular demos so you see progress early.', ['Web and mobile build', 'API and database', 'Regular demos']],
  ['flask', 'Test', 'Functional, security and device testing so every release is stable and safe.', ['Test cases', 'Bug tracking', 'Performance checks']],
  ['rocket', 'Launch', 'Deployment, data migration and training so your team goes live with confidence.', ['Production release', 'Data import', 'Team training']],
  ['head', 'Support', 'Monitoring, fixes and new features as your needs grow.', ['Maintenance', 'Updates and features', 'Priority support']],
];

/* To show a photo: import it at the top of this file and set photo: yourImport */
export const TEAM = [
  { name: 'Ramanarayanan', role: 'Founder and Director', photo: null },
  { name: 'Prabhu', role: 'Founder and Director', photo: null },
  { name: 'Aakash', role: 'Founder and Director', photo: null },
];

export const INTERESTS = ['Web Application', 'Mobile Application', 'Web and Mobile Application', 'Education Management', 'Finance Chits'];
