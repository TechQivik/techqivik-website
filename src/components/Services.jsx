import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICES } from '../data/content.js';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';
import ServiceScene from './ServiceScene.jsx';

const ease = [0.2, 0.8, 0.2, 1];

export default function Services() {
  const [open, setOpen] = useState(0);
  return (
    <section className="block" id="services">
      <Heading circuit title="What we build">Custom software, designed around your workflow and delivered for every screen.</Heading>
      <div className="services">
        <ul className="svc-list">
          {SERVICES.map((s, i) => {
            const on = i === open;
            return (
              <li key={s.id} className={on ? 'on' : ''}>
                <h3>
                  <button aria-expanded={on} aria-controls={`svc-${s.id}`} onClick={() => setOpen(i)}>
                    <motion.span animate={{ x: on ? 10 : 0 }} transition={{ duration: 0.4, ease }}>{s.title}</motion.span>
                    <span className="svc-ico"><Icon name={s.icon} size={24} /></span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`svc-${s.id}`} className="svc-body" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease }}>
                      <p>{s.text}</p>
                      <ul className="tags">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                      <div className="svc-inline"><ServiceScene id={s.id} /></div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
        <div className="svc-stage" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={SERVICES[open].id} className="svc-pane"
              initial={{ clipPath: 'inset(100% 0% 0% 0% round 28px)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.7, ease }}
            >
              <ServiceScene id={SERVICES[open].id} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
