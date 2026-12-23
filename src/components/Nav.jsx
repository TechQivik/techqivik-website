import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { NAV } from '../data/content.js';

export const SMART_PATH = '/smart-school';
/* On the home page a link scrolls to its section; elsewhere it opens the home page there. */
const hrefFor = (id, home) => (id === 'smart' ? SMART_PATH : home ? `#${id}` : `/#${id}`);
import { scrollToTarget } from '../hooks/useSmoothScroll.js';
import Logo from './Logo.jsx';

function useActive(home) {
  const [active, setActive] = useState(home ? 'top' : 'smart');
  useEffect(() => {
    if (!home) return undefined;
    const spy = () => {
      let cur = 'top';
      NAV.forEach(([id]) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) cur = id;
      });
      const contact = document.getElementById('contact');
      if (contact && contact.getBoundingClientRect().top < window.innerHeight * 0.4) cur = 'contact';
      setActive(cur);
    };
    spy();
    window.addEventListener('scroll', spy, { passive: true });
    return () => window.removeEventListener('scroll', spy);
  }, [home]);
  return active;
}

export default function Nav({ page = 'home', navy = true }) {
  const home = page === 'home';
  const [open, setOpen] = useState(false);
  const active = useActive(home);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (home) return undefined;
    const f = () => setScrolled(window.scrollY > window.innerHeight * 0.7);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, [home]);
  const dark = navy && (home ? active === 'top' : true);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  // Close first, then scroll: removing the tapped link mid-scroll can cancel the jump.
  const go = (e, id) => {
    if (!home || id === 'smart') { setOpen(false); return; }
    e.preventDefault();
    setOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) scrollToTarget(id === 'top' ? 0 : el);
      window.history.replaceState(null, '', `#${id}`);
    }, 380);
  };

  return (
    <header className={`nav ${dark && !open && !scrolled ? 'on-navy' : 'nav-solid'}`}>
      <div className="nav-row">
        <a className="brand" href={home ? '#top' : '/'} aria-label="TechQIVIK home"><Logo dark={dark && !open && !scrolled} /></a>
        <nav aria-label="Main">
          <ul className="nav-links">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={hrefFor(id, home)} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>
                  {active === id && <motion.span className="nav-pill" layoutId="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn-small" href={home ? '#contact' : '#demo'}>{home ? 'Start a project' : 'Book a demo'}</a>
        <button className={`burger ${open ? 'open' : ''}`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <motion.div className="nav-progress" style={{ scaleX: progress }} />
      <AnimatePresence>
        {open && (
          <motion.ul className="nav-sheet" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            {[...NAV, ['contact', 'Contact']].map(([id, label]) => (
              <li key={id}><a href={hrefFor(id, home)} onClick={(e) => go(e, id)}>{label}</a></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
