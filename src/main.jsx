import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans/wght.css';
import '@fontsource-variable/bodoni-moda/wght.css';
import '@fontsource-variable/bodoni-moda/wght-italic.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/logo.css';
import './styles/contact.css';
import './styles/smart.css';
import { applyContent } from './data/content.js';

/* The server writes the admin panel's content into the page as window.__TQ__.
   Without it (npm run dev), ask the API, and fall back to the built-in text. */
async function content() {
  if (window.__TQ__) return window.__TQ__;
  try {
    const ctl = new AbortController();
    setTimeout(() => ctl.abort(), 2500);
    const r = await fetch('/api/content', { signal: ctl.signal });
    if (r.ok) return (await r.json()).content;
  } catch { /* use the built-in text */ }
  return {};
}

content().then(async (c) => {
  applyContent(c);
  const { default: App } = await import('./App.jsx');
  createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
});
