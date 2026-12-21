import { REASONS } from '../data/content.js';
import { motion } from 'motion/react';
import Heading from './Heading.jsx';
import Icon from './Icon.jsx';

export default function Why() {
  return (
    <section className="block why" id="why">
      <Heading title="Why teams choose TechQIVIK">Every application we ship is built to be dependable, secure and easy to grow.</Heading>
      <ul className="reasons">
        {REASONS.map(([ic, t, d], i) => (
          <li key={t}>
            <motion.i className="rule" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: (i % 2) * 0.15, ease: [0.6, 0, 0.2, 1] }} />
            <Icon name={ic} size={38} draw /><h3>{t}</h3><p>{d}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
