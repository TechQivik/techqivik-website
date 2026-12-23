import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { C } from '../../data/content.js';
import { scrollToTarget } from '../../hooks/useSmoothScroll.js';
import Heading from '../Heading.jsx';
import Icon from '../Icon.jsx';
import { Magnetic } from '../Interactive.jsx';
import Chain from './Chain.jsx';

const ease = [0.2, 0.8, 0.2, 1];
const RANK = { starter: 0, basic: 1, standard: 2, premium: 3, addon: 9 };
const goTo = (id) => { const el = document.getElementById(id); if (el) scrollToTarget(el); };

function Hero({ onRole }) {
  const s = C.smart;
  return (
    <section className="hero smart-hero on-navy" id="top">
      <div className="hero-grid" aria-hidden="true" />
      <div className="smart-hero-in">
        <div className="smart-copy">
          <motion.p className="smart-by" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>by TechQIVIK</motion.p>
          <h1>
            <span className="mask"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.15, ease }}>{s.title}</motion.span></span>
          </h1>
          <motion.p className="smart-lead" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.8 }}>{s.lead}</motion.p>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.8 }}>{s.text}</motion.p>
          <motion.div className="hero-cta" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75, duration: 0.8 }}>
            <Magnetic className="btn btn-shine" href="#demo">{s.primary}</Magnetic>
            <Magnetic className="btn btn-line" href="#plans">{s.secondary}</Magnetic>
          </motion.div>
          <motion.dl className="smart-stats" initial="hide" animate="show" transition={{ staggerChildren: 0.12, delayChildren: 0.95 }}>
            {s.stats.map((x) => (
              <motion.div key={x.label} variants={{ hide: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}><dt>{x.value}</dt><dd>{x.label}</dd></motion.div>
            ))}
          </motion.dl>
        </div>
        <div className="smart-chain">
          <Chain onSelect={(r) => { onRole(r); goTo('roles'); }} />
          <p className="chain-hint">Select a role to see what it controls.</p>
        </div>
      </div>
    </section>
  );
}

function Roles({ role, setRole }) {
  const s = C.smart;
  const r = s.roles[role] || s.roles[0];
  const n = s.roles.length;
  return (
    <section className="block roles" id="roles">
      <Heading circuit title={s.rolesTitle}>{s.rolesText}</Heading>
      <div className="role-rail" role="group" aria-label="Roles, from the top of the platform down">
        <motion.i className="role-fill" animate={{ scaleX: n > 1 ? role / (n - 1) : 1 }} transition={{ type: 'spring', stiffness: 120, damping: 22 }} />
        {s.roles.map((x, i) => (
          <button key={`${x.title}-${i}`} className={i < role ? 'done' : i === role ? 'on' : ''} aria-pressed={i === role} onClick={() => setRole(i)}>
            <span><Icon name={x.icon} size={22} /></span>{x.title}
          </button>
        ))}
      </div>
      <div className="role-card">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={role} className="role-in" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.3 }}>
            <div>
              <p className="role-scope">{r.scope}</p>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
              {role < n - 1 && <p className="role-next">Creates and manages: <b>{role === 0 ? s.roles[1]?.title : s.roles.slice(2).map((x) => x.title).join(', ')}</b></p>}
            </div>
            <ul>{r.can.map((c) => <li key={c}><Icon name="check" size={20} />{c}</li>)}</ul>
            <Icon name={r.icon} size={150} className="stage-ghost" draw />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* Ask Qivi demo: the conversation types itself out while it is on screen, then starts again. */
function QiviPhone() {
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReducedMotion();
  const demo = C.smart.aiDemo;
  const [shown, setShown] = useState(still ? demo.length : 0);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (still || !seen) return undefined;
    if (shown >= demo.length) { const t = setTimeout(() => setShown(0), 5200); return () => clearTimeout(t); }
    const next = demo[shown];
    const wait = next.from === 'qivi' ? 1300 : 900;
    setTyping(next.from === 'qivi');
    const t = setTimeout(() => { setTyping(false); setShown((v) => v + 1); }, wait);
    return () => clearTimeout(t);
  }, [shown, seen, still, demo]);

  return (
    <div className="qivi-phone" ref={ref} aria-label="Example Ask Qivi conversation">
      <div className="qivi-top"><span className="qivi-dot"><Icon name="cpu" size={16} /></span><b>Ask Qivi</b><small>Answers from your school’s records</small></div>
      <div className="qivi-log">
        <AnimatePresence initial={false}>
          {demo.slice(0, shown).map((m, i) => (
            <motion.p key={`${i}-${shown >= demo.length ? 'a' : 'b'}`} className={m.from === 'qivi' ? 'q' : 'u'} initial={{ opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>{m.text}</motion.p>
          ))}
          {typing && <motion.p key="typing" className="q dots3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-label="Typing"><i /><i /><i /></motion.p>}
        </AnimatePresence>
      </div>
      <div className="qivi-tabs" aria-hidden="true">{['home', 'coin', 'cpu', 'chat', 'users'].map((x, i) => <span key={x} className={i === 2 ? 'on' : ''}><Icon name={x} size={18} /></span>)}</div>
    </div>
  );
}

function Ai() {
  const s = C.smart;
  return (
    <section className="block panel-deep smart-ai" id="ai">
      <div className="smart-ai-in">
        <div>
          <Heading title={s.aiTitle}>{s.aiText}</Heading>
          <ul className="ai-items">
            {s.aiItems.map((x, i) => (
              <motion.li key={`${x.title}-${i}`} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.08, duration: 0.5 }}>
                <span><Icon name={x.icon} size={22} /></span><div><h3>{x.title}</h3><p>{x.text}</p></div>
              </motion.li>
            ))}
          </ul>
        </div>
        <QiviPhone />
      </div>
    </section>
  );
}

function Modules({ plan, setPlan }) {
  const s = C.smart;
  const includes = (m) => (m.tier === 'addon' ? false : plan === 'starter' ? m.starter : RANK[m.tier] <= RANK[plan]);
  const current = s.plans.find((p) => p.key === plan);
  return (
    <section className="block modules-block" id="modules">
      <Heading circuit title={s.modulesTitle}>{s.modulesText}</Heading>
      <div className="tabs plan-tabs" role="group" aria-label="Show modules for a plan">
        {s.plans.map((p) => (
          <button key={p.key} aria-pressed={plan === p.key} onClick={() => setPlan(p.key)}>
            {plan === p.key && <motion.i layoutId="plan-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
            <span>{p.name}</span>
          </button>
        ))}
      </div>
      <p className="plan-caption" aria-live="polite">Lit modules are included in <b>{current?.name}</b>. The rest can be added on.</p>
      <ul className="mod-grid">
        {s.modules.map((m, i) => {
          const inc = includes(m);
          return (
            <motion.li
              key={`${m.name}-${i}`} className={inc ? 'in' : 'out'}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: (i % 6) * 0.05, duration: 0.45 }}
            >
              <motion.div className="mod" animate={{ scale: inc ? 1 : 0.97 }} transition={{ duration: 0.35 }}>
                <span className="mod-ico"><Icon name={m.icon} size={20} /></span>
                <div><small>{m.group}</small><h3>{m.name}</h3><p>{m.text}</p></div>
                <span className="mod-state">{inc ? <><Icon name="check" size={16} />Included</> : 'Add-on'}</span>
              </motion.div>
            </motion.li>
          );
        })}
      </ul>
    </section>
  );
}

function Apps() {
  const s = C.smart;
  return (
    <section className="block smart-apps">
      <Heading title={s.appsTitle} />
      <ul>
        {s.apps.map((a, i) => (
          <li key={`${a.title}-${i}`}>
            <motion.i className="rule" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: i * 0.12, ease: [0.6, 0, 0.2, 1] }} />
            <Icon name={a.icon} size={38} draw /><h3>{a.title}</h3><p>{a.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Plans({ onPick }) {
  const s = C.smart;
  return (
    <section className="block panel-deep plans" id="plans">
      <Heading circuit title={s.plansTitle}>{s.plansText}</Heading>
      <ul className="plan-cards">
        {s.plans.map((p, i) => (
          <motion.li
            key={p.key} className={p.featured ? 'featured' : ''}
            initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 90, damping: 16 }}
          >
            {p.featured && <span className="plan-flag">Most chosen</span>}
            <h3>{p.name}</h3>
            <p className="plan-for">{p.for}</p>
            <p className="plan-price"><span>₹</span>{p.price}<small>/ year</small></p>
            <ul>{p.points.map((x) => <li key={x}><Icon name="check" size={18} />{x}</li>)}</ul>
            <button type="button" className={`btn ${p.featured ? 'btn-shine' : 'btn-line'}`} onClick={() => onPick(p.name)}>Choose {p.name}</button>
          </motion.li>
        ))}
      </ul>
      <p className="plans-note">{s.plansNote}</p>
      <p className="plans-note">{s.addonsText}</p>
    </section>
  );
}

function Trust() {
  const s = C.smart;
  return (
    <section className="block trust">
      <div className="trust-in">
        <div>
          <Heading title={s.trustTitle} />
          <ul className="trust-list">
            {s.trust.map((t, i) => (
              <motion.li key={`${t.title}-${i}`} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.08 }}>
                <Icon name={t.icon} size={26} /><div><h3>{t.title}</h3><p>{t.text}</p></div>
              </motion.li>
            ))}
          </ul>
        </div>
        <div>
          <Heading title={s.stepsTitle} />
          <ol className="steps">
            {s.steps.map((t, i) => (
              <motion.li key={`${t.title}-${i}`} initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: i * 0.12 }}>
                <span>{i + 1}</span><div><h3>{t.title}</h3><p>{t.text}</p></div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function SmartPage({ Contact }) {
  const [role, setRole] = useState(1);
  const [plan, setPlan] = useState('standard');
  const pick = (name) => { window.dispatchEvent(new CustomEvent('tq-plan', { detail: name })); goTo('demo'); };
  return (
    <main>
      <Hero onRole={setRole} />
      <Roles role={role} setRole={setRole} />
      <Ai />
      <Modules plan={plan} setPlan={setPlan} />
      <Apps />
      <Plans onPick={pick} />
      <Trust />
      <Contact id="demo" title={C.smart.ctaTitle} text={C.smart.ctaText} interest="Smart School AI" />
    </main>
  );
}
