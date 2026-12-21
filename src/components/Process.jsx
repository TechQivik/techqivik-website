import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { PROCESS } from '../data/content.js';
import { scrollToTarget } from '../hooks/useSmoothScroll.js';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';

const N = PROCESS.length;

/* Wide screens: the panel stays put and scrolling moves through the six stages.
   Small screens: CSS shows the plain list instead. */
export default function Process() {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.max(0, Math.min(N - 1, Math.floor(v * N)))));

  const go = (i) => {
    const r = ref.current.getBoundingClientRect();
    const room = r.height - window.innerHeight;
    scrollToTarget(window.scrollY + r.top + (room * (i + 0.5)) / N);
  };
  const [icon, title, text, gets] = PROCESS[step];

  return (
    <section className="process" id="process" ref={ref}>
      <div className="process-pin">
        <Heading title="How we deliver">Six stages from first conversation to long-term support.</Heading>
        <div className="rail">
          <motion.div className="rail-fill" style={{ scaleX: fill }} />
          {PROCESS.map(([ic, t], i) => (
            <button key={t} className={i < step ? 'done' : i === step ? 'on' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
              <span><Icon name={ic} size={22} /></span>{t}
            </button>
          ))}
        </div>
        <div className="stage-card">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={title} className="stage-in" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.28 }}>
              <div><h3>{title}</h3><p>{text}</p></div>
              <div><h4>What you get</h4><ul>{gets.map((g) => <li key={g}><Icon name="check" size={20} />{g}</li>)}</ul></div>
              <Icon name={icon} size={150} className="stage-ghost" draw />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="process-list">
        <Heading title="How we deliver">Six stages from first conversation to long-term support.</Heading>
        <ol>
          {PROCESS.map(([ic, t, d, g]) => (
            <li key={t}><span><Icon name={ic} size={20} /></span><h3>{t}</h3><p>{d}</p><p className="gets">{g.join(', ')}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}
