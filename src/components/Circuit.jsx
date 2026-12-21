import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

/* Circuit traces from the full TechQIVIK logo. They grow in as the section
   scrolls up, then small pulses of light run along them. */
const TRACES = [
  ['M640 40H500L460 74H320L290 48H190', 180, 48],
  ['M640 84H530L486 122H250L214 92H90', 80, 92],
  ['M640 128H550L510 164H150', 140, 164],
  ['M640 172H570L530 206H330L300 232H240', 230, 232],
  ['M640 216H590L552 250H400', 390, 250],
];

function Trace({ d, x, y, p, i }) {
  const len = useTransform(p, [i * 0.07, 0.65 + i * 0.07], [0, 1]);
  const node = useTransform(p, [0.6 + i * 0.07, 0.72 + i * 0.07], [0, 1]);
  return (
    <g>
      <motion.path d={d} style={{ pathLength: len }} stroke="url(#tq-trace)" />
      <path d={d} pathLength="1" className="pulse" style={{ animationDelay: `${-i * 1.1}s` }} />
      <motion.circle cx={x} cy={y} r="10" style={{ scale: node }} />
    </g>
  );
}

export default function Circuit() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.3'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <svg className="circuit" ref={ref} viewBox="60 20 580 250" aria-hidden="true">
      <defs><linearGradient id="tq-trace" gradientUnits="userSpaceOnUse" x1="640" x2="80" y1="0" y2="0"><stop offset="0" stopColor="#0065d1" /><stop offset=".5" stopColor="#0a9af0" /><stop offset="1" style={{ stopColor: 'var(--glow)' }} /></linearGradient></defs>
      {TRACES.map(([d, x, y], i) => <Trace key={d} d={d} x={x} y={y} p={p} i={i} />)}
    </svg>
  );
}
