import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { NAV } from '../data/content.js';
import { scrollToTarget } from '../hooks/useSmoothScroll.js';
import Logo from './Logo.jsx';

function useActive() {
  const [active, setActive] = useState('top');
  useEffect(() => {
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
  }, []);
  return active;
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const active = useActive();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });

  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);

  // Close first, then scroll: removing the tapped link mid-scroll can cancel the jump.
  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) scrollToTarget(id === 'top' ? 0 : el);
      window.history.replaceState(null, '', `#${id}`);
    }, 380);
  };

  return (
    <header className={`nav ${active === 'top' && !open ? 'on-navy' : 'nav-solid'}`}>
      <div className="nav-row">
        <a className="brand" href="#top" aria-label="TechQIVIK home"><Logo dark={active === 'top' && !open} /></a>
        <nav aria-label="Main">
          <ul className="nav-links">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={active === id ? 'on' : ''} aria-current={active === id ? 'true' : undefined}>
                  {active === id && <motion.span className="nav-pill" layoutId="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <span>{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a className="btn btn-small" href="#contact">Start a project</a>
        <button className={`burger ${open ? 'open' : ''}`} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}><i /><i /></button>
      </div>
      <motion.div className="nav-progress" style={{ scaleX: progress }} />
      <AnimatePresence>
        {open && (
          <motion.ul className="nav-sheet" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}>
            {[...NAV, ['contact', 'Contact']].map(([id, label]) => (
              <li key={id}><a href={`#${id}`} onClick={(e) => go(e, id)}>{label}</a></li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
