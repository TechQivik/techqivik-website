import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { C, QUOTES } from '../data/content.js';

/* Each line repeats every 720 units, so sliding it by 720 loops cleanly. */
const WAVES = Array.from({ length: 7 }, (_, n) => {
  const y = 300 + n * 22;
  const a = 40 + n * 9;
  return `M-720 ${y} ${Array.from({ length: 6 }, (_, k) => `q180 ${k % 2 ? a : -a} 360 0`).join(' ')} q180 ${-a} 360 0 q180 ${a} 360 0`;
});

export default function Quotes() {
  const ref = useRef(null);
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const still = useReducedMotion();
  const seen = useInView(ref, { amount: 0.4 });

  useEffect(() => {
    if (!seen || hold || still) return undefined;
    const t = setTimeout(() => setI((x) => (x + 1) % QUOTES.length), 6000);
    return () => clearTimeout(t);
  }, [i, seen, hold, still]);

  const [text, by] = QUOTES[i];
  return (
    <section className="quotes panel-deep" ref={ref} aria-label={C.quotes.title} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <svg className="waves" viewBox="0 0 1440 500" preserveAspectRatio="none" aria-hidden="true">
        {WAVES.map((d, n) => <path key={n} d={d} style={{ animationDuration: `${16 + n * 3}s`, opacity: 0.16 + n * 0.07 }} />)}
      </svg>
      <h2>{C.quotes.title}</h2>
      <div className="quote-box">
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial="hide" animate="show" exit={{ opacity: 0 }} transition={{ staggerChildren: 0.06 }}>
            <blockquote aria-label={text}>
              {text.split(' ').map((w, n) => (
                <motion.span key={n} aria-hidden="true" variants={{ hide: { opacity: 0.12, filter: 'blur(6px)' }, show: { opacity: 1, filter: 'blur(0px)' } }} transition={{ duration: 0.6 }}>{w} </motion.span>
              ))}
            </blockquote>
            <figcaption>{by}</figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>
      <div className="dots">{QUOTES.map((q, n) => <button key={n} aria-label={`Show quote ${n + 1}`} aria-current={n === i} onClick={() => setI(n)}><i /></button>)}</div>
    </section>
  );
}
