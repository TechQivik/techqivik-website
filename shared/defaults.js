/* Every piece of editable website content, with its original text.
   The admin panel saves changes to MongoDB; anything never edited falls back to these values.
   Used by the website, the admin panel and the server, so it must stay plain data. */

export const DEFAULTS = {
  site: {
    name: 'TechQIVIK',
    tagline: 'Powering the Digital Future',
    email: 'info@techqivik.com',
    phone: '',
    whatsapp: '',
    whatsappMessage: 'Hi TechQIVIK, I would like to know more about your services.',
    instagram: 'https://www.instagram.com/techqivik',
    instagramHandle: '@techqivik',
    location: 'Tamil Nadu, India',
    siteUrl: 'https://www.techqivik.com',
    footerText: 'Web and mobile applications for education, finance and business management.',
    replyTime: 'We usually reply within one working day.',
  },

  brand: { navLogo: '', footerLogo: '', favicon: '', ogImage: '' },

  seo: {
    homeTitle: 'TechQIVIK | Web and Mobile Application Development',
    homeDescription: 'TechQIVIK builds web and mobile applications, including Education Management and Finance Chits software. Powering the Digital Future.',
    smartTitle: 'Smart School AI | School software with AI | TechQIVIK',
    smartDescription: 'Smart School AI by TechQIVIK: school management with a parent mobile app and an AI assistant in Tamil and English. Plans from ₹15,000 a year.',
  },

  hero: {
    line1: 'We transform ideas',
    line2: 'into powerful',
    line3: 'digital solutions',
    text: 'TechQIVIK builds digital products that simplify businesses, empower institutions and transform everyday operations.',
    primary: 'Explore our products',
    secondary: 'Talk to us',
    cards: [
      { icon: 'book', title: 'Education Management', text: 'Admissions, attendance, fees and exams in one product.', domain: 'edu' },
      { icon: 'coin', title: 'Finance Chits', text: 'Groups, auctions, collections and payouts with clear ledgers.', domain: 'fin' },
    ],
  },

  services: {
    title: 'What we build',
    text: 'Custom software, designed around your workflow and delivered for every screen.',
    items: [
      { id: 'web', icon: 'globe', title: 'Web Applications', text: 'Fast, responsive web applications and admin portals with role based access.', tags: ['Dashboards', 'Portals', 'APIs'] },
      { id: 'mobile', icon: 'phone', title: 'Mobile Applications', text: 'Android and iOS apps with real-time data and push notifications.', tags: ['Android', 'iOS', 'Alerts'] },
      { id: 'education', icon: 'book', title: 'Education Management', text: 'Admissions, attendance, fees, exams and parent communication in one product.', tags: ['Schools', 'Colleges'] },
      { id: 'finance', icon: 'coin', title: 'Finance Chits', text: 'Groups, auctions, collections and payouts with clear subscriber ledgers.', tags: ['Chit funds', 'Ledgers'] },
      { id: 'business', icon: 'brief', title: 'Business Management', text: 'Intelligent tools that simplify operations, teams and everyday business workflows.', tags: ['Operations', 'Teams'] },
      { id: 'dashboards', icon: 'chart', title: 'Real-time Dashboards', text: 'Live data and reports that give decision makers instant clarity.', tags: ['Analytics', 'Reports'] },
    ],
  },

  products: {
    title: 'Explore our products',
    text: 'Technology built to make a difference. Switch the device and the industry to see each one running.',
    web: {
      label: 'Web Application', text: 'Browser based applications with admin dashboards, role based access and live data, built to run smoothly on any screen.',
      modules: [{ icon: 'layers', label: 'Admin dashboards' }, { icon: 'lock', label: 'Role based access' }, { icon: 'chart', label: 'Live reports' }, { icon: 'cloud', label: 'API integrations' }, { icon: 'card', label: 'Online payments' }, { icon: 'bell', label: 'Alerts and emails' }],
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'REST APIs'],
    },
    mobile: {
      label: 'Mobile Application', text: 'Android and iOS apps that put the same live dashboard in your pocket, with push notifications and secure login.',
      modules: [{ icon: 'phone', label: 'Android and iOS' }, { icon: 'bell', label: 'Push notifications' }, { icon: 'lock', label: 'Secure login' }, { icon: 'chart', label: 'Live dashboard' }, { icon: 'cam', label: 'QR and camera' }, { icon: 'map', label: 'Location features' }],
      tech: ['Android', 'iOS', 'Flutter', 'React Native', 'Firebase'],
    },
    edu: {
      label: 'Education Management', chart: 'Attendance, last 28 minutes',
      kpis: [{ label: 'Present today', value: 1240, money: false }, { label: 'Fees today', value: 48200, money: true }, { label: 'Live classes', value: 32, money: false }, { label: 'Messages', value: 87, money: false }],
      feed: ['Attendance marked: Class 8-A', 'Fee receipt sent to parent', 'Exam result published', 'Parent message delivered', 'New admission added', 'Timetable updated'],
    },
    fin: {
      label: 'Finance Chits', chart: 'Collections, last 28 minutes',
      kpis: [{ label: 'Active groups', value: 64, money: false }, { label: 'Collected today', value: 126500, money: true }, { label: 'Auctions open', value: 12, money: false }, { label: 'Subscribers', value: 1530, money: false }],
      feed: ['Subscriber payment received', 'Auction closed: Group A', 'Payout statement generated', 'Due reminder sent', 'New subscriber added', 'Ledger reconciled'],
    },
  },

  stack: {
    title: 'Technologies we work with',
    row1: [{ icon: 'code', label: 'HTML5' }, { icon: 'layers', label: 'CSS3' }, { icon: 'bolt', label: 'JavaScript' }, { icon: 'grid', label: 'React' }, { icon: 'cpu', label: 'Node.js' }, { icon: 'db', label: 'MongoDB' }, { icon: 'db', label: 'MySQL' }, { icon: 'cloud', label: 'REST APIs' }],
    row2: [{ icon: 'phone', label: 'Android' }, { icon: 'phone', label: 'iOS' }, { icon: 'phone', label: 'Flutter' }, { icon: 'gear', label: 'React Native' }, { icon: 'shield', label: 'Secure Auth' }, { icon: 'cloud', label: 'Cloud Hosting' }, { icon: 'chart', label: 'Analytics' }, { icon: 'bell', label: 'Push Alerts' }],
  },

  why: {
    title: 'Why teams choose TechQIVIK',
    text: 'Every application we ship is built to be dependable, secure and easy to grow.',
    items: [
      { icon: 'gear', title: 'Built around you', text: 'Custom software designed for your workflow, not a one-size-fits-all template.' },
      { icon: 'lock', title: 'Secure by design', text: 'Role based access and safe handling of student and financial data.' },
      { icon: 'bolt', title: 'Real-time by default', text: 'Live dashboards and instant updates on web and mobile.' },
      { icon: 'phone', title: 'Every screen covered', text: 'One product experience across desktop, tablet and phone.' },
      { icon: 'layers', title: 'Ready to scale', text: 'Clean architecture that grows as your institution grows.' },
      { icon: 'head', title: 'Support after launch', text: 'We stay with you for fixes, updates and new features.' },
    ],
  },

  process: {
    title: 'How we deliver',
    text: 'Six stages from first conversation to long-term support.',
    steps: [
      { icon: 'search', title: 'Discover', text: 'We study your workflow, users and goals, then define scope and priorities together.', gets: ['Requirement document', 'User flows', 'Project roadmap'] },
      { icon: 'pen', title: 'Design', text: 'UI and UX design with clickable prototypes that you approve before any code is written.', gets: ['Wireframes', 'UI design system', 'Interactive prototype'] },
      { icon: 'code', title: 'Develop', text: 'Clean, modular code built in iterations, with regular demos so you see progress early.', gets: ['Web and mobile build', 'API and database', 'Regular demos'] },
      { icon: 'flask', title: 'Test', text: 'Functional, security and device testing so every release is stable and safe.', gets: ['Test cases', 'Bug tracking', 'Performance checks'] },
      { icon: 'rocket', title: 'Launch', text: 'Deployment, data migration and training so your team goes live with confidence.', gets: ['Production release', 'Data import', 'Team training'] },
      { icon: 'head', title: 'Support', text: 'Monitoring, fixes and new features as your needs grow.', gets: ['Maintenance', 'Updates and features', 'Priority support'] },
    ],
  },

  quotes: {
    title: 'What drives us',
    items: [
      { text: 'Powering the Digital Future.', by: 'TechQIVIK' },
      { text: 'Every student accounted for. Every rupee recorded.', by: 'Our standard for every application' },
      { text: 'Software should feel simple on day one and indispensable by day one hundred.', by: 'The TechQIVIK promise' },
      { text: 'Trust is built in ledgers, and ledgers belong in secure software.', by: 'Why we build for Finance Chits' },
    ],
  },

  team: {
    title: 'Our founders',
    text: 'Aakash, Prabhu and Ramanarayanan lead TechQIVIK together.',
    members: [
      { name: 'Aakash', role: 'Founder & CEO', photo: '' },
      { name: 'Prabhu', role: 'Founder & CEO', photo: '' },
      { name: 'Ramanarayanan', role: 'Founder & CEO', photo: '' },
    ],
  },

  contact: {
    title: 'Let’s build your digital future',
    text: 'Tell us about your project. Send us a message, email us, or chat with us now.',
    interests: ['Smart School AI', 'Web Application', 'Mobile Application', 'Web and Mobile Application', 'Education Management', 'Finance Chits'],
  },

  chat: {
    greeting: 'Hi! Ask us anything about our software. Our team replies here when they are online. If no one is free, our AI assistant answers straight away.',
  },

  smart: {
    navLabel: 'Smart School',
    homeTitle: 'Smart School AI',
    homeText: 'Our school management platform: the super admin controls every school, each school admin runs their own school, and teachers, parents and students each get exactly what they need, with an AI assistant built in.',
    homeButton: 'Explore Smart School AI',
    title: 'Smart School AI',
    lead: 'Run every school from one platform, with AI for every role.',
    text: 'Admissions, attendance, fees, exams and parent communication in one place, with a web portal for the office and a mobile app for parents, teachers and admins. Each school takes only the modules it needs.',
    primary: 'Book a free demo',
    secondary: 'See plans',
    appUrl: 'https://education.techqivik.com',
    stats: [
      { value: '34', label: 'modules to choose from' },
      { value: '5', label: 'roles, each with its own rights' },
      { value: 'Tamil', label: 'and English AI assistant' },
    ],
    rolesTitle: 'Complete control, from platform to parent',
    rolesText: 'Each level creates and manages the level below it, and sees only what it is allowed to see.',
    roles: [
      { icon: 'shield', title: 'Super admin', scope: 'Whole platform', text: 'Creates schools, assigns plans and modules, manages subscriptions and admin users, and can switch the platform to maintenance mode.', can: ['Create, activate and suspend schools', 'Assign plans and modules', 'Platform reports and finance'] },
      { icon: 'brief', title: 'School admin', scope: 'One school, every branch', text: 'Runs everything inside the modules the school has bought, and decides what each role and each user may view, create, edit and delete.', can: ['Create teachers, parents and students', 'Fees, exams and reports', 'Rights for every role and user'] },
      { icon: 'users', title: 'Teacher', scope: 'Own branch', text: 'Marks attendance, sets homework, enters marks and talks with parents.', can: ['Attendance and homework', 'Marks entry', 'Chat with parents'] },
      { icon: 'home', title: 'Parent', scope: 'Own children', text: 'Follows attendance, fees, exams and homework in the mobile app, applies for leave and chats with teachers.', can: ['Month attendance calendar', 'Fees by month', 'Apply for leave'] },
      { icon: 'book', title: 'Student', scope: 'Self', text: 'Sees their own timetable, homework and results, and learns with AI lessons.', can: ['Own timetable and results', 'AI lessons', 'Class notes'] },
    ],
    aiTitle: 'AI built into the school day',
    aiText: 'Ask Qivi answers from your own school records, in Tamil, English and other Indian languages.',
    aiItems: [
      { icon: 'chat', title: 'Ask Qivi', text: 'Parents and staff ask about attendance, fees, timetable or homework and get answers from their own school data, and nothing else.' },
      { icon: 'book', title: 'AI lessons', text: 'Students learn topic by topic with AI lessons and see their own progress.' },
      { icon: 'pen', title: 'Class notes', text: 'Teachers turn a lesson into clear class notes in moments.' },
      { icon: 'globe', title: 'Tamil and English', text: 'The assistant replies in the language people write in.' },
    ],
    aiDemo: [
      { from: 'parent', text: 'Was Kavin present today?' },
      { from: 'qivi', text: 'Yes. Kavin was present in the forenoon and afternoon today. He has 96% attendance this month.' },
      { from: 'parent', text: 'இந்த மாத கட்டணம் எவ்வளவு?' },
      { from: 'qivi', text: 'இந்த மாத கட்டணம் ₹4,500. கடைசி தேதி 10 ஜனவரி.' },
    ],
    modulesTitle: 'Everything a school runs on',
    modulesText: 'Choose a plan to see what it includes. Any module can also be added on its own.',
    modules: [
      { group: 'Core', icon: 'users', name: 'Students and classes', text: 'Records, sections, bulk upload from Excel, promotion', tier: 'basic', starter: true },
      { group: 'Core', icon: 'users', name: 'Teachers and parents', text: 'Profiles and logins, parents linked to their children', tier: 'basic', starter: true },
      { group: 'Core', icon: 'bell', name: 'Notifications', text: 'Notices to all, a class or a role, sent to phones free', tier: 'basic', starter: true },
      { group: 'Daily work', icon: 'check', name: 'Student attendance', text: 'Forenoon and afternoon marking, absent alerts', tier: 'basic', starter: true },
      { group: 'Daily work', icon: 'check', name: 'Staff attendance', text: 'Daily staff attendance and reports', tier: 'basic', starter: false },
      { group: 'Daily work', icon: 'book', name: 'Homework', text: 'By class and subject, with parent sign-off', tier: 'basic', starter: false },
      { group: 'Daily work', icon: 'pen', name: 'Daily activities', text: 'The class diary of what was done today', tier: 'basic', starter: true },
      { group: 'Daily work', icon: 'cal', name: 'Timetable', text: 'Periods by day, reminder before each period', tier: 'basic', starter: false },
      { group: 'Daily work', icon: 'file', name: 'Leave', text: 'Leave, OD and permission with approval', tier: 'basic', starter: true },
      { group: 'Daily work', icon: 'star', name: 'Events and holidays', text: 'On every parent’s calendar', tier: 'basic', starter: true },
      { group: 'Exams', icon: 'file', name: 'Exams and report cards', text: 'Schedules, marks, rank, class average, question papers', tier: 'standard', starter: false },
      { group: 'Fees', icon: 'coin', name: 'Fees', text: 'Structures, invoices, receipts, dues and reminders', tier: 'standard', starter: true },
      { group: 'Communication', icon: 'chat', name: 'Parent–teacher chat', text: 'With photos, files, replies and reactions', tier: 'standard', starter: true },
      { group: 'Communication', icon: 'cam', name: 'Meetings and feedback', text: 'Online meeting links and parent feedback', tier: 'standard', starter: false },
      { group: 'Office', icon: 'brief', name: 'Admissions and certificates', text: 'Admission register, TC and bonafide certificates', tier: 'standard', starter: false },
      { group: 'Office', icon: 'chart', name: 'Reports', text: 'Attendance, fees and exam reports for the school', tier: 'standard', starter: false },
      { group: 'Operations', icon: 'map', name: 'Transport', text: 'Routes, vehicles, stops and transport fees', tier: 'premium', starter: false },
      { group: 'Operations', icon: 'card', name: 'Payroll and inventory', text: 'Salary slips, stock and asset register', tier: 'premium', starter: false },
      { group: 'Front office', icon: 'lock', name: 'Visitors and gate passes', text: 'Gate register, early-leave passes, repair requests', tier: 'premium', starter: false },
      { group: 'Student growth', icon: 'star', name: 'Portfolio', text: 'Each child’s achievements and observations', tier: 'premium', starter: true },
      { group: 'Student growth', icon: 'rocket', name: 'Extra sessions and activities', text: 'Remedial classes, sports, arts and clubs', tier: 'premium', starter: false },
      { group: 'Online', icon: 'globe', name: 'Online admission and website', text: 'Admission form on the web and a school website page', tier: 'premium', starter: false },
      { group: 'AI', icon: 'cpu', name: 'AI assistant', text: 'Ask Qivi, AI lessons and class notes, Tamil and English', tier: 'premium', starter: false },
      { group: 'Add-on', icon: 'card', name: 'Online fee payment', text: 'Parents pay by Razorpay into the school’s own account', tier: 'addon', starter: false },
      { group: 'Add-on', icon: 'layers', name: 'Extra branch', text: 'A second or further campus under one school', tier: 'addon', starter: false },
    ],
    appsTitle: 'One web portal, one mobile app',
    apps: [
      { icon: 'globe', title: 'Web portal', text: 'For the super admin, school admins and office staff, with menus that show only the modules the school has.' },
      { icon: 'phone', title: 'Mobile app', text: 'For admins, teachers, parents and students. Parents get Home, Fees, Ask Qivi, Chats and Me on one tab bar.' },
      { icon: 'bell', title: 'Free phone notifications', text: 'Notices, absent alerts, fee reminders and timetable reminders reach phones with no SMS cost.' },
    ],
    plansTitle: 'Plans for every size of school',
    plansText: 'Each plan costs less than buying its modules one by one.',
    plansNote: 'Prices are per school per year, before 18% GST. Basic, Standard and Premium cover up to 500 students; each extra student is ₹60 a year. Setup and training are charged once.',
    plans: [
      { key: 'starter', name: 'Starter', price: '15,000', for: 'Montessori, play schools and small schools up to 100 students', points: ['12 modules chosen for young children', 'Attendance and daily diary', 'Fees and parent chat', 'Portfolio in place of exam marks'], featured: false },
      { key: 'basic', name: 'Basic', price: '45,000', for: 'Daily school work', points: ['12 modules', 'Student and staff attendance', 'Homework, timetable and leave', 'Notices to parents’ phones'], featured: false },
      { key: 'standard', name: 'Standard', price: '75,000', for: 'Most schools', points: ['20 modules', 'Everything in Basic', 'Exams, report cards and fees', 'Chat, meetings and admissions'], featured: true },
      { key: 'premium', name: 'Premium', price: '1,20,000', for: 'Large schools and school groups', points: ['32 modules and 2 branches', 'Everything in Standard', 'Transport, payroll and front office', 'AI assistant in Tamil and English'], featured: false },
    ],
    addonsText: 'Online fee payment and extra branches can be added to any plan. Ask us for a quote.',
    trustTitle: 'Built for trust',
    trust: [
      { icon: 'lock', title: 'Each school’s data kept apart', text: 'Every record belongs to one school and every request is checked against it, so no school can see another’s data.' },
      { icon: 'shield', title: 'Rights checked on the server', text: 'Roles and paid modules are enforced by the server, not just hidden in menus.' },
      { icon: 'coin', title: 'Price lock', text: 'Renewal at the same rates. Any increase is at most 7% a year and told 60 days ahead.' },
      { icon: 'cloud', title: 'Your data stays yours', text: 'If you stop, your data is kept for 90 days and can be exported free.' },
    ],
    stepsTitle: 'From demo to go-live',
    steps: [
      { title: 'Free demo', text: 'We show Smart School AI with your kind of school and agree the plan and modules.' },
      { title: 'Setup and data import', text: 'We import students, parents, staff and fee structures from your Excel sheets.' },
      { title: 'Training', text: 'Two sessions for admins and teachers, so everyone knows their screens.' },
      { title: 'Go live', text: 'Parents install the app and receive notices from the first day.' },
    ],
    ctaTitle: 'See Smart School AI with your own classes',
    ctaText: 'Book a free demo. We set it up with your school’s classes so you see exactly how it will work.',
  },
};

/* Saved content wins; any field missing from a saved section falls back to the original. */
export function mergeContent(saved = {}) {
  const out = {};
  for (const [key, def] of Object.entries(DEFAULTS)) {
    const s = saved?.[key];
    out[key] = s && typeof s === 'object' && !Array.isArray(s) ? { ...def, ...s } : def;
  }
  return out;
}

export const ICON_NAMES = ['users', 'check', 'cal', 'card', 'book', 'chat', 'brief', 'chart', 'layers', 'gavel', 'coin', 'bell', 'file', 'shield', 'cloud', 'bolt', 'lock', 'mail', 'pin', 'phone', 'globe', 'code', 'pen', 'flask', 'rocket', 'head', 'search', 'send', 'cpu', 'db', 'home', 'cam', 'map', 'music', 'gear', 'star', 'grid'];
export const TIERS = ['basic', 'standard', 'premium', 'addon'];
