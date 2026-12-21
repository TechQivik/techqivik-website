import { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'motion/react';
import { DEVICES, DOMAINS } from '../data/content.js';
import { useLiveData } from '../hooks/useLiveData.js';
import Dashboard from './Dashboard.jsx';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';

const ease = [0.2, 0.8, 0.2, 1];

function Tabs({ label, options, value, onChange, id }) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map(([key, text, icon]) => (
        <button key={key} aria-pressed={value === key} onClick={() => onChange(key)}>
          {value === key && <motion.i layoutId={id} transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
          <span>{icon && <Icon name={icon} size={18} />}{text}</span>
        </button>
      ))}
    </div>
  );
}

export default function Products({ domain, setDomain }) {
  const [device, setDevice] = useState('web');
  const ref = useRef(null);
  const visible = useInView(ref, { amount: 0.1 });
  const live = useLiveData(domain, visible);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.1'] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const tilt = useTransform(scrollYProgress, [0.2, 1], [26, 0]);
  const d = DEVICES[device];

  return (
    <motion.section className="block panel-deep" id="products" ref={ref} style={{ scale }}>
      <Heading circuit title="Explore our products">Technology built to make a difference. Switch the device and the industry to see each one running.</Heading>
      <div className="controls">
        <Tabs id="tab-dev" label="Device" value={device} onChange={setDevice} options={Object.entries(DEVICES).map(([k, x]) => [k, x.label, x.icon])} />
        <Tabs id="tab-dom" label="Industry" value={domain} onChange={setDomain} options={Object.entries(DOMAINS).map(([k, x]) => [k, x.label])} />
      </div>
      <div className="product">
        <div className="device-stage">
          <motion.div className="device-tilt" style={{ rotateX: tilt }}>
            <motion.div layout className={`device device-${device}`} transition={{ layout: { duration: 0.75, ease } }} style={{ borderRadius: device === 'web' ? 18 : 44 }}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={device} className="device-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {device === 'web' ? <div className="chrome"><i /><i /><i /><span>yourapp.com/dashboard</span></div> : <div className="status"><span>9:41</span><b /><span>5G</span></div>}
                  <Dashboard domain={domain} live={live} device={device} />
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </motion.div>
          <div className="toast-slot" aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={`${domain}-${live.feed[0].id}`} className="toast" initial={{ x: 70, opacity: 0, scale: 0.8 }} animate={{ x: 0, opacity: 1, scale: 1 }} exit={{ y: -50, opacity: 0, scale: 0.85 }} transition={{ type: 'spring', stiffness: 240, damping: 22 }}>
                <span><Icon name="check" size={18} /></span>{live.feed[0].text}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={device} className="product-info" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.35 }}>
            <h3>{d.label}</h3>
            <p>{d.text}</p>
            <ul className="modules">{d.modules.map(([ic, t], i) => <motion.li key={t} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.45 }}><Icon name={ic} size={20} />{t}</motion.li>)}</ul>
            <ul className="tags">{d.tech.map((t) => <li key={t}>{t}</li>)}</ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
