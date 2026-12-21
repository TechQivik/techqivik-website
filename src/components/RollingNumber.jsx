import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion, useSpring } from 'motion/react';

/* Counts up from zero when first seen, then glides to each new value. */
export default function RollingNumber({ value, format }) {
  const ref = useRef(null);
  const still = useReducedMotion();
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const n = useSpring(0, { stiffness: 60, damping: 18 });
  useEffect(() => n.on('change', (v) => { if (ref.current) ref.current.textContent = format(v); }), [n, format]);
  useEffect(() => {
    if (!seen) return;
    if (still) { n.jump(value); ref.current.textContent = format(value); } else n.set(value);
  }, [seen, value, still, n, format]);
  return <b ref={ref}>{format(0)}</b>;
}
