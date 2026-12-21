import { motion } from 'motion/react';
import Circuit from './Circuit.jsx';

/* Section heading whose words rise out of a mask, one after another. */
export default function Heading({ title, children, circuit = false, className = '' }) {
  const words = title.split(' ');
  const body = (
    <div className={`heading ${className}`}>
      <motion.h2 initial="hide" whileInView="show" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.07 }} aria-label={title}>
        {words.map((w, i) => (
          <span className="mask" aria-hidden="true" key={i}>
            <motion.span variants={{ hide: { y: '110%' }, show: { y: 0 } }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>{w}</motion.span>
          </span>
        ))}
      </motion.h2>
      {children && (
        <motion.p initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7, delay: 0.25 }}>{children}</motion.p>
      )}
    </div>
  );
  return circuit ? <div className="heading-row">{body}<Circuit /></div> : body;
}
