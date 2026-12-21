import { motion } from 'motion/react';
import { ICONS } from '../data/icons.js';

/* draw = the line draws itself when scrolled into view */
export default function Icon({ name, size = 22, draw = false, className = '' }) {
  return (
    <svg className={`icon ${className}`} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      {draw ? (
        <motion.path
          d={ICONS[name]}
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 1 }}
          transition={{ duration: 1.4, ease: 'easeInOut' }}
        />
      ) : <path d={ICONS[name]} />}
    </svg>
  );
}
