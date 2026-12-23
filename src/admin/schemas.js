/* What the admin panel can edit, section by section. Each field's `k` is its name in shared/defaults.js.
   Field types: text, textarea, number, toggle, select, icon, image, tags, list, group. */

const icon = { k: 'icon', label: 'Icon', type: 'icon' };
const title = (label = 'Title', max = 80) => ({ k: 'title', label, type: 'text', max });
const body = (label = 'Text', k = 'text') => ({ k, label, type: 'textarea' });
const heading = [title('Section heading'), body('Text under the heading')];
const kpis = { k: 'kpis', label: 'Figures on the dashboard', type: 'list', item: 'figure', fixed: true, fields: [{ k: 'label', label: 'Label', type: 'text' }, { k: 'value', label: 'Starting number', type: 'number' }, { k: 'money', label: 'Show as rupees', type: 'toggle' }] };
const device = (k, label) => ({ k, label, type: 'group', fields: [{ k: 'label', label: 'Name', type: 'text' }, body('Description'), { k: 'modules', label: 'Features', type: 'list', item: 'feature', max: 8, fields: [icon, { k: 'label', label: 'Feature', type: 'text' }] }, { k: 'tech', label: 'Technologies', type: 'tags' }] });
const domain = (k, label) => ({ k, label, type: 'group', fields: [{ k: 'label', label: 'Name', type: 'text' }, { k: 'chart', label: 'Chart caption', type: 'text' }, kpis, { k: 'feed', label: 'Live activity messages', type: 'tags', help: 'Shown one after another in the demo.' }] });

export const WEBSITE = [
  { id: 'hero', key: 'hero', title: 'Hero', desc: 'The first screen of the home page.', anchor: '#top', fields: [
    { k: 'line1', label: 'Headline, line 1', type: 'text', max: 40 }, { k: 'line2', label: 'Headline, line 2', type: 'text', max: 40 }, { k: 'line3', label: 'Headline, line 3', type: 'text', max: 40 },
    body('Text under the headline'),
    { k: 'primary', label: 'Main button', type: 'text', max: 30 }, { k: 'secondary', label: 'Second button', type: 'text', max: 30 },
    { k: 'cards', label: 'Product cards', type: 'list', item: 'card', max: 2, fields: [icon, title(), body(), { k: 'domain', label: 'Opens the demo for', type: 'select', options: [['edu', 'Education'], ['fin', 'Finance Chits']] }] },
  ] },
  { id: 'services', key: 'services', title: 'Services', desc: 'What we build: the list with animated pictures.', anchor: '#services', fields: [
    ...heading,
    { k: 'items', label: 'Services', type: 'list', item: 'service', max: 10, fields: [icon, title('Name'), body('Description'), { k: 'tags', label: 'Tags', type: 'tags' }, { k: 'id', label: 'Animation', type: 'select', options: [['web', 'Web screens'], ['mobile', 'Phone'], ['education', 'Education'], ['finance', 'Finance'], ['business', 'Business'], ['dashboards', 'Dashboards']] }] },
  ] },
  { id: 'products', key: 'products', title: 'Products demo', desc: 'The live dashboard demo: devices and industries.', anchor: '#products', fields: [
    ...heading, device('web', 'Web application'), device('mobile', 'Mobile application'), domain('edu', 'Education demo'), domain('fin', 'Finance Chits demo'),
  ] },
  { id: 'stack', key: 'stack', title: 'Technologies', desc: 'The two moving rows of technologies.', anchor: '#why', fields: [
    title('Section heading'),
    { k: 'row1', label: 'First row', type: 'list', item: 'technology', max: 12, fields: [icon, { k: 'label', label: 'Name', type: 'text' }] },
    { k: 'row2', label: 'Second row', type: 'list', item: 'technology', max: 12, fields: [icon, { k: 'label', label: 'Name', type: 'text' }] },
  ] },
  { id: 'why', key: 'why', title: 'Why us', desc: 'Reasons to choose TechQIVIK.', anchor: '#why', fields: [...heading, { k: 'items', label: 'Reasons', type: 'list', item: 'reason', max: 8, fields: [icon, title(), body()] }] },
  { id: 'process', key: 'process', title: 'Process', desc: 'How we deliver, stage by stage.', anchor: '#process', fields: [...heading, { k: 'steps', label: 'Stages', type: 'list', item: 'stage', min: 2, max: 8, fields: [icon, title(), body(), { k: 'gets', label: 'What you get', type: 'tags' }] }] },
  { id: 'quotes', key: 'quotes', title: 'Quotes', desc: 'The rotating lines on the wave background.', anchor: '#team', fields: [title('Section heading'), { k: 'items', label: 'Quotes', type: 'list', item: 'quote', min: 1, max: 8, fields: [{ k: 'text', label: 'Quote', type: 'textarea' }, { k: 'by', label: 'Credit', type: 'text' }] }] },
  { id: 'team', key: 'team', title: 'Founders', desc: 'Names, roles and photos, in display order.', anchor: '#team', fields: [...heading, { k: 'members', label: 'People', type: 'list', item: 'person', max: 8, fields: [{ k: 'photo', label: 'Photo', type: 'image', help: 'Portrait, about 600 × 720 pixels. Leave empty to show the first letter.' }, { k: 'name', label: 'Name', type: 'text' }, { k: 'role', label: 'Role', type: 'text' }] }] },
  { id: 'contact', key: 'contact', title: 'Contact form', desc: 'Heading and the “I am interested in” choices.', anchor: '#contact', fields: [...heading, { k: 'interests', label: 'Interest choices', type: 'tags' }] },
  { id: 'chat', key: 'chat', title: 'Chat greeting', desc: 'The first message in the website chat window.', fields: [{ k: 'greeting', label: 'Greeting', type: 'textarea' }] },
];

export const SMART = [
  { id: 'intro', key: 'smart', title: 'Page intro', desc: 'The top of the Smart School AI page.', path: '/smart-school', fields: [
    { k: 'navLabel', label: 'Menu label', type: 'text', max: 20 }, title('Product name', 40), { k: 'lead', label: 'Main line', type: 'textarea' }, body('Text'),
    { k: 'primary', label: 'Main button', type: 'text', max: 30 }, { k: 'secondary', label: 'Second button', type: 'text', max: 30 },
    { k: 'stats', label: 'Highlights', type: 'list', item: 'highlight', max: 3, fields: [{ k: 'value', label: 'Value', type: 'text', max: 14 }, { k: 'label', label: 'Label', type: 'text' }] },
    { k: 'appUrl', label: 'Smart School app address', type: 'text', help: 'Where schools sign in, for example https://education.techqivik.com' },
  ] },
  { id: 'home', key: 'smart', title: 'Home page section', desc: 'The Smart School AI section on the home page.', path: '/#smart', fields: [{ k: 'homeTitle', label: 'Heading', type: 'text' }, { k: 'homeText', label: 'Text', type: 'textarea' }, { k: 'homeButton', label: 'Button', type: 'text', max: 40 }] },
  { id: 'roles', key: 'smart', title: 'Roles and control', desc: 'Super admin, school admin, teacher, parent and student.', path: '/smart-school#roles', fields: [
    { k: 'rolesTitle', label: 'Section heading', type: 'text' }, { k: 'rolesText', label: 'Text under the heading', type: 'textarea' },
    { k: 'roles', label: 'Roles, from the top down', type: 'list', item: 'role', fixed: true, help: 'The five roles match the diagram, so they can be reworded but not added or removed.', fields: [icon, title('Role'), { k: 'scope', label: 'Scope', type: 'text' }, body('What this role does'), { k: 'can', label: 'Can do', type: 'tags' }] },
  ] },
  { id: 'ai', key: 'smart', title: 'AI features', desc: 'Ask Qivi and the example conversation.', path: '/smart-school#ai', fields: [
    { k: 'aiTitle', label: 'Section heading', type: 'text' }, { k: 'aiText', label: 'Text under the heading', type: 'textarea' },
    { k: 'aiItems', label: 'AI features', type: 'list', item: 'feature', max: 6, fields: [icon, title(), body()] },
    { k: 'aiDemo', label: 'Example conversation on the phone', type: 'list', item: 'message', max: 6, fields: [{ k: 'from', label: 'Who', type: 'select', options: [['parent', 'Parent'], ['qivi', 'Ask Qivi']] }, { k: 'text', label: 'Message', type: 'textarea' }] },
  ] },
  { id: 'modules', key: 'smart', title: 'Modules', desc: 'Every module, and which plan includes it.', path: '/smart-school#modules', fields: [
    { k: 'modulesTitle', label: 'Section heading', type: 'text' }, { k: 'modulesText', label: 'Text under the heading', type: 'textarea' },
    { k: 'modules', label: 'Modules', type: 'list', item: 'module', max: 40, fields: [{ k: 'name', label: 'Name', type: 'text' }, { k: 'group', label: 'Group', type: 'text' }, icon, body('What it does'), { k: 'tier', label: 'First plan that includes it', type: 'select', options: [['basic', 'Basic'], ['standard', 'Standard'], ['premium', 'Premium'], ['addon', 'Add-on only']] }, { k: 'starter', label: 'Included in Starter', type: 'toggle' }] },
  ] },
  { id: 'plans', key: 'smart', title: 'Plans and prices', desc: 'The four plans shown with their yearly price.', path: '/smart-school#plans', fields: [
    { k: 'plansTitle', label: 'Section heading', type: 'text' }, { k: 'plansText', label: 'Text under the heading', type: 'textarea' },
    { k: 'plans', label: 'Plans', type: 'list', item: 'plan', fixed: true, help: 'Write the price in Indian format without ₹, for example 1,20,000.', fields: [{ k: 'name', label: 'Name', type: 'text', max: 20 }, { k: 'price', label: 'Price per year (₹)', type: 'text', max: 14 }, { k: 'for', label: 'Who it is for', type: 'text' }, { k: 'points', label: 'Points', type: 'tags' }, { k: 'featured', label: 'Highlight this plan', type: 'toggle' }] },
    { k: 'plansNote', label: 'Note under the plans', type: 'textarea' }, { k: 'addonsText', label: 'Add-ons note', type: 'textarea' },
  ] },
  { id: 'apps', key: 'smart', title: 'Web and mobile', desc: 'The web portal, mobile app and notifications.', path: '/smart-school', fields: [{ k: 'appsTitle', label: 'Section heading', type: 'text' }, { k: 'apps', label: 'Items', type: 'list', item: 'item', max: 4, fields: [icon, title(), body()] }] },
  { id: 'trust', key: 'smart', title: 'Trust and getting started', desc: 'Promises to schools and the steps to go live.', path: '/smart-school', fields: [
    { k: 'trustTitle', label: 'Trust heading', type: 'text' }, { k: 'trust', label: 'Promises', type: 'list', item: 'promise', max: 6, fields: [icon, title(), body()] },
    { k: 'stepsTitle', label: 'Steps heading', type: 'text' }, { k: 'steps', label: 'Steps', type: 'list', item: 'step', max: 6, fields: [title(), body()] },
  ] },
  { id: 'cta', key: 'smart', title: 'Demo form', desc: 'The heading above the demo request form.', path: '/smart-school#demo', fields: [{ k: 'ctaTitle', label: 'Heading', type: 'text' }, { k: 'ctaText', label: 'Text', type: 'textarea' }] },
];

export const SITE = { id: 'site', key: 'site', title: 'Company details', desc: 'Shown in the footer, contact section and chat.', fields: [
  { k: 'name', label: 'Company name', type: 'text' }, { k: 'tagline', label: 'Tagline', type: 'text' },
  { k: 'email', label: 'Email shown on the website', type: 'text' }, { k: 'phone', label: 'Phone (optional)', type: 'text' },
  { k: 'whatsapp', label: 'WhatsApp number', type: 'text', help: 'With country code, for example 919876543210. The WhatsApp buttons appear once this is filled in.' },
  { k: 'whatsappMessage', label: 'First WhatsApp message', type: 'textarea' },
  { k: 'instagram', label: 'Instagram page link', type: 'text' }, { k: 'instagramHandle', label: 'Instagram name', type: 'text' },
  { k: 'location', label: 'Location', type: 'text' }, { k: 'siteUrl', label: 'Website address', type: 'text' },
  { k: 'footerText', label: 'Footer text', type: 'textarea' }, { k: 'replyTime', label: 'Reply time under the contact form', type: 'text' },
] };

export const SEO = { id: 'seo', key: 'seo', title: 'Search and sharing', desc: 'How the pages appear on Google and when shared.', fields: [
  { k: 'homeTitle', label: 'Home page title', type: 'text', max: 70, count: 60 }, { k: 'homeDescription', label: 'Home page description', type: 'textarea', count: 160 },
  { k: 'smartTitle', label: 'Smart School page title', type: 'text', max: 70, count: 60 }, { k: 'smartDescription', label: 'Smart School page description', type: 'textarea', count: 160 },
] };
