import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, useVelocity } from 'motion/react';
import { STACK } from '../data/content.js';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';

/* The two rows slide in opposite directions as the page scrolls. */
export default function Stack() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const xs = [useTransform(p, [0, 1], ['2%', '-34%']), useTransform(p, [0, 1], ['-34%', '2%'])];
  const lean = useSpring(useTransform(useVelocity(scrollYProgress), [-1.2, 1.2], [14, -14], { clamp: true }), { stiffness: 160, damping: 26 });
  return (
    <section className="stack" ref={ref}>
      <Heading title="Technologies we work with" />
      {STACK.map((row, r) => (
        <motion.ul key={r} style={{ x: xs[r], skewX: lean }}>
          {[...row, ...row].map(([ic, t], i) => <li key={i} aria-hidden={i >= row.length || undefined}><Icon name={ic} size={30} />{t}</li>)}
        </motion.ul>
      ))}
    </section>
  );
}
