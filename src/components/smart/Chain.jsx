import { motion, useReducedMotion } from 'motion/react';
import Icon from '../Icon.jsx';

/* The control chain: one platform, many schools, and inside each school the people it serves.
   Lines draw from the top down, then small pulses keep travelling down them, because control
   and data flow from the super admin to each school and on to teachers, parents and students. */

const W = 520;
const H = 600;
const NODES = [
  { id: 0, x: 260, y: 64, icon: 'shield', label: 'Super admin', role: 0 },
  { id: 1, x: 86, y: 214, icon: 'brief', label: 'School', small: true },
  { id: 2, x: 260, y: 214, icon: 'brief', label: 'School admin', role: 1 },
  { id: 3, x: 434, y: 214, icon: 'brief', label: 'School', small: true },
  { id: 4, x: 112, y: 372, icon: 'users', label: 'Teacher', role: 2 },
  { id: 5, x: 260, y: 392, icon: 'home', label: 'Parent', role: 3 },
  { id: 6, x: 408, y: 372, icon: 'book', label: 'Student', role: 4 },
  { id: 7, x: 260, y: 508, icon: 'cpu', label: 'Ask Qivi AI', ai: true },
];
const curve = (a, b) => `M${a.x} ${a.y} C${a.x} ${(a.y + b.y) / 2} ${b.x} ${(a.y + b.y) / 2} ${b.x} ${b.y}`;
const LINKS = [
  [0, 1, 0], [0, 2, 0], [0, 3, 0],
  [2, 4, 1], [2, 5, 1], [2, 6, 1],
  [7, 4, 2], [7, 5, 2], [7, 6, 2],
].map(([a, b, tier]) => ({ a, b, tier, d: curve(NODES[a], NODES[b]) }));

/* Which nodes sit on the path from the top to the chosen role. */
const PATH = { 0: [0], 1: [0, 2], 2: [0, 2, 4], 3: [0, 2, 5], 4: [0, 2, 6] };

export default function Chain({ selected = -1, onSelect, compact = false, start = true }) {
  const still = useReducedMotion();
  const lit = new Set(PATH[selected] || []);
  const on = (l) => lit.has(l.a) && lit.has(l.b);
  const delay = (tier) => 0.35 + tier * 0.45;

  return (
    <div className={`chain ${compact ? 'chain-compact' : ''}`} style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {LINKS.map((l, i) => (
          <motion.path
            key={i} d={l.d} className={`chain-line ${l.tier === 2 ? 'ai' : ''} ${on(l) ? 'on' : ''}`}
            initial={{ pathLength: still ? 1 : 0 }} animate={start ? { pathLength: 1 } : {}}
            transition={{ duration: 0.8, delay: still ? 0 : delay(l.tier), ease: [0.6, 0, 0.2, 1] }}
          />
        ))}
        {!still && start && LINKS.map((l, i) => (
          <circle key={`p${i}`} r={l.tier === 2 ? 3 : 4} className={`chain-pulse ${l.tier === 2 ? 'ai' : ''}`}>
            <animateMotion dur={`${2.6 + (i % 3) * 0.5}s`} begin={`${delay(l.tier) + 0.9 + i * 0.23}s`} repeatCount="indefinite" path={l.d} keyPoints={l.tier === 2 ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
          </circle>
        ))}
      </svg>
      {NODES.map((n, i) => {
        const tier = n.y < 100 ? 0 : n.y < 300 ? 1 : n.ai ? 3 : 2;
        const Tag = n.role !== undefined && onSelect ? 'button' : 'span';
        return (
          <motion.span
            key={n.id} className="chain-node-wrap" style={{ left: `${(n.x / W) * 100}%`, top: `${(n.y / H) * 100}%`, x: '-50%', y: '-50%' }}
            initial={still ? false : { scale: 0.4, opacity: 0 }} animate={start ? { scale: 1, opacity: 1 } : {}}
            transition={{ delay: still ? 0 : 0.15 + tier * 0.45 + (i % 3) * 0.06, type: 'spring', stiffness: 260, damping: 18 }}
          >
            <Tag
              className={`chain-node ${n.small ? 'small' : ''} ${n.ai ? 'ai' : ''} ${lit.has(n.id) ? 'on' : ''}`}
              {...(Tag === 'button' ? { type: 'button', onClick: () => onSelect(n.role), 'aria-pressed': selected === n.role } : {})}
            >
              <i><Icon name={n.icon} size={n.small ? 18 : 22} /></i>
              <b>{n.label}</b>
            </Tag>
          </motion.span>
        );
      })}
    </div>
  );
}
