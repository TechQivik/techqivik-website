import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { TEAM } from '../data/content.js';
import Heading from './Heading.jsx';

function Member({ name, role, photo, i }) {
  const still = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [9, -9]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-9, 9]), { stiffness: 180, damping: 18 });
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  return (
    <motion.li initial={{ opacity: 0, y: 90, rotate: (i - 1) * 4 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 80, damping: 16 }} className={`member m${i}`} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>
      <motion.div className="portrait" style={{ rotateX: rx, rotateY: ry }}>
        {photo ? <img src={photo} alt={name} /> : <span aria-hidden="true">{name[0]}</span>}
        <svg viewBox="0 0 300 360" aria-hidden="true">
          <motion.ellipse cx="150" cy="190" rx="168" ry="62" transform="rotate(-28 150 190)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.82 }} viewport={{ once: true, amount: 0.5 }} transition={{ duration: 1.6, delay: i * 0.2, ease: 'easeInOut' }} />
          {!still && (
            <g transform="rotate(-28 150 190)">
              <circle r="9"><animateMotion dur={`${6 + i}s`} repeatCount="indefinite" path="M-18 190a168 62 0 1 0 336 0a168 62 0 1 0 -336 0" /></circle>
            </g>
          )}
        </svg>
      </motion.div>
      <h3>{name}</h3>
      <p>{role}</p>
    </motion.li>
  );
}

export default function Team() {
  return (
    <section className="block" id="team">
      <Heading circuit title="Our founders">Aakash, Prabhu and Ramanarayanan lead TechQIVIK together.</Heading>
      <ul className="team">{TEAM.map((m, i) => <Member key={m.name} {...m} i={i} />)}</ul>
    </section>
  );
}
