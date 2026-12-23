import { useRef } from 'react';
import { motion, useInView } from 'motion/react';
import { C } from '../../data/content.js';
import { SMART_PATH } from '../Nav.jsx';
import Heading from '../Heading.jsx';
import Icon from '../Icon.jsx';
import Chain from './Chain.jsx';

/* Home page section that introduces Smart School AI and links to its page. */
export default function SmartTeaser() {
  const s = C.smart;
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.35 });
  return (
    <section className="block teaser" id="smart" ref={ref}>
      <div className="teaser-in">
        <div>
          <Heading title={s.homeTitle}>{s.homeText}</Heading>
          <ul className="teaser-points">
            {s.aiItems.slice(0, 3).map((x, i) => (
              <motion.li key={`${x.title}-${i}`} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1 }}>
                <Icon name={x.icon} size={20} />{x.title}
              </motion.li>
            ))}
          </ul>
          <a className="btn btn-shine" href={SMART_PATH}>{s.homeButton}</a>
        </div>
        <div className="teaser-chain"><Chain compact start={seen} /></div>
      </div>
    </section>
  );
}
