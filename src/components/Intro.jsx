import { useEffect } from 'react';
import { motion } from 'motion/react';
import { LOGO_PARTS } from '../data/logoShape.js';
import logo from '../assets/emblem.webp';

const path = (pts) => `M${pts.map((p) => p.join(' ')).join('L')}Z`;
const ease = [0.7, 0, 0.2, 1];

/* Opening sequence, once per visit: the logo draws itself, fills with colour,
   then two panels part to show the page. */
export default function Intro({ onOpen }) {
  useEffect(() => {
    const t = setTimeout(onOpen, 1750);
    return () => clearTimeout(t);
  }, [onOpen]);
  return (
    <motion.div className="intro" aria-hidden="true" exit={{ opacity: 1 }} transition={{ duration: 1 }}>
      <motion.i className="intro-a" exit={{ x: '-101%' }} transition={{ duration: 0.95, ease }} />
      <motion.i className="intro-b" exit={{ x: '101%' }} transition={{ duration: 0.95, ease }} />
      <motion.div className="intro-logo" exit={{ scale: 1.25, opacity: 0 }} transition={{ duration: 0.45 }}>
        <svg viewBox="80 40 1435 1020">
          {LOGO_PARTS.map((p, i) => (
            <motion.path key={i} d={path(p.outline)} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.05, delay: i * 0.03, ease: 'easeInOut' }} />
          ))}
        </svg>
        <motion.img src={logo} alt="" initial={{ clipPath: 'inset(0% 100% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} transition={{ delay: 0.75, duration: 0.75, ease }} />
      </motion.div>
    </motion.div>
  );
}
