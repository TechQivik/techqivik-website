import { motion } from 'motion/react';
import Icon from './Icon.jsx';

/* One small animated illustration per service. */
const pop = (delay) => ({
  initial: { scale: 0, opacity: 0 }, animate: { scale: 1, opacity: 1 },
  transition: { type: 'spring', stiffness: 260, damping: 18, delay },
});
const rise = (delay) => ({
  initial: { y: 40, opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { delay, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] },
});

function Web() {
  return (
    <div className="sc sc-web">
      <motion.div className="sc-browser" {...rise(0.25)}>
        <div className="sc-dots"><i /><i /><i /></div>
        <div className="sc-cols">
          <div className="sc-side">{[0, 1, 2, 3].map((i) => <motion.i key={i} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5 + i * 0.08 }} />)}</div>
          <div className="sc-tiles">{[0, 1, 2, 3].map((i) => <motion.i key={i} {...pop(0.6 + i * 0.1)} />)}</div>
        </div>
      </motion.div>
      {['Admin', 'Teacher', 'Parent'].map((r, i) => (
        <motion.span key={r} className={`sc-role r${i}`} {...pop(1 + i * 0.16)}><Icon name="lock" size={15} />{r}</motion.span>
      ))}
    </div>
  );
}

function Mobile() {
  return (
    <div className="sc sc-mobile">
      <motion.div className="sc-phone" {...rise(0.2)}>
        <i className="sc-notch" />
        {[['bell', 'Fee due tomorrow'], ['check', 'Attendance marked'], ['chat', 'Message from school']].map(([ic, t], i) => (
          <motion.div key={t} className="sc-push" initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.7 + i * 0.35, type: 'spring', stiffness: 220, damping: 22 }}>
            <Icon name={ic} size={18} />{t}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

const ABSENT = [9, 22];
function Education() {
  return (
    <div className="sc sc-edu">
      <motion.b {...rise(0.2)}>Class 8-A, today</motion.b>
      <div className="sc-seats">
        {Array.from({ length: 30 }, (_, i) => (
          <motion.i key={i} className={ABSENT.includes(i) ? 'out' : ''} {...pop(0.35 + i * 0.03)}>{!ABSENT.includes(i) && <Icon name="check" size={16} />}</motion.i>
        ))}
      </div>
      <motion.span {...rise(1.3)}>28 present, 2 absent</motion.span>
    </div>
  );
}

function Finance() {
  const N = 12;
  return (
    <div className="sc sc-fin">
      <motion.div className="sc-wheel" initial={{ rotate: -120 }} animate={{ rotate: 0 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}>
        {Array.from({ length: N }, (_, i) => (
          <span key={i} style={{ transform: `rotate(${(i * 360) / N}deg) translateY(calc(var(--r) * -1))` }}>
            <motion.i className={i === 0 ? 'win' : ''} {...pop(0.3 + i * 0.07)} />
          </span>
        ))}
      </motion.div>
      <motion.div className="sc-pot" {...pop(1.2)}><small>Group A pot</small><b>₹1,20,000</b><small>12 subscribers</small></motion.div>
    </div>
  );
}

function Business() {
  const cols = [['To do', ['Stock count', 'Rota']], ['Doing', ['Invoices']], ['Done', ['Payroll', 'Orders']]];
  return (
    <div className="sc sc-biz">
      {cols.map(([t, items], c) => (
        <motion.div key={t} {...rise(0.2 + c * 0.1)}>
          <b>{t}</b>
          {items.map((x, i) => <motion.span key={x} {...pop(0.5 + c * 0.12 + i * 0.12)}>{x}</motion.span>)}
        </motion.div>
      ))}
      <motion.span className="sc-move" initial={{ left: '5%', rotate: 0, opacity: 0 }} animate={{ left: ['5%', '37%', '37%', '69%'], rotate: [0, 4, 0, 0], opacity: 1 }} transition={{ delay: 1.1, duration: 2.6, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' }}>New supplier</motion.span>
    </div>
  );
}

function Dashboards() {
  return (
    <div className="sc sc-dash">
      <div className="sc-bars">
        {[38, 56, 44, 72, 60, 88, 76].map((h, i) => (
          <motion.i key={i} initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ delay: 0.25 + i * 0.07, type: 'spring', stiffness: 120, damping: 14 }} />
        ))}
      </div>
      <svg viewBox="0 0 300 160" preserveAspectRatio="none">
        <motion.path d="M6 120 L54 84 L102 104 L150 58 L198 74 L246 28 L294 40" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.8, duration: 1.3, ease: 'easeInOut' }} />
      </svg>
    </div>
  );
}

const SCENES = { web: Web, mobile: Mobile, education: Education, finance: Finance, business: Business, dashboards: Dashboards };
export default function ServiceScene({ id }) {
  const Scene = SCENES[id] || Web;
  return <Scene />;
}
