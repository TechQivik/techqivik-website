import { Suspense, lazy, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { HERO_CARDS } from '../data/content.js';
import fullLogo from '../assets/emblem.webp';
import Icon from './Icon.jsx';
import { Magnetic, TiltCard } from './Interactive.jsx';

const HeroScene = lazy(() => import('./HeroScene.jsx'));
const ease = [0.2, 0.8, 0.2, 1];

function Line({ children, delay, ready, className = '' }) {
  return (
    <span className={`mask hero-line ${className}`}>
      <motion.span initial={{ y: '115%', rotate: 5 }} animate={ready ? { y: 0, rotate: 0 } : {}} transition={{ duration: 1.1, delay, ease }}>{children}</motion.span>
    </span>
  );
}

export default function Hero({ ready, theme, onPickDomain }) {
  const ref = useRef(null);
  const [flat, setFlat] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const left = useTransform(scrollYProgress, [0, 1], ['0%', '-14%']);
  const right = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  return (
    <section className="hero on-navy" id="top" ref={ref}>
      <div className="hero-mark" aria-hidden="true">
        <motion.span style={{ x: left }}><motion.b initial={{ x: '45%', opacity: 0 }} animate={ready ? { x: 0, opacity: 1 } : {}} transition={{ duration: 1.6, ease }}>TECH</motion.b></motion.span>
        <motion.span style={{ x: right }}><motion.b initial={{ x: '-45%', opacity: 0 }} animate={ready ? { x: 0, opacity: 1 } : {}} transition={{ duration: 1.6, ease }}>QIVIK</motion.b></motion.span>
      </div>

      {flat
        ? <img className="hero-flat" src={fullLogo} alt="" />
        : <Suspense fallback={null}><HeroScene ready={ready} colors={theme.scene} onFail={() => setFlat(true)} /></Suspense>}

      <div className="hero-body">
        <div className="hero-copy">
          <h1>
            <Line ready={ready} delay={0.2}>We transform ideas</Line>
            <Line ready={ready} delay={0.3} className="indent">into powerful</Line>
            <Line ready={ready} delay={0.4} className="indent">digital solutions</Line>
          </h1>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.8, duration: 0.8 }}>
            <p>TechQIVIK builds digital products that simplify businesses, empower institutions and transform everyday operations.</p>
            <div className="hero-cta">
              <Magnetic className="btn btn-shine" href="#products">Explore our products</Magnetic>
              <Magnetic className="btn btn-line" href="#contact">Talk to us</Magnetic>
            </div>
          </motion.div>
        </div>

        <div className="hero-side">
          <div className="hero-cards">
            {HERO_CARDS.map((c, i) => (
              <motion.div
                key={c.title} className="glass-in"
                initial={{ y: 120, opacity: 0, rotate: i ? 6 : -6 }} animate={ready ? { y: 0, opacity: 1, rotate: 0 } : {}} transition={{ delay: 0.75 + i * 0.16, type: 'spring', stiffness: 90, damping: 15 }}
              >
              <TiltCard href="#products" className={`glass glass-${i}`} onClick={() => onPickDomain(c.domain)}>
                <span className="glass-icon"><Icon name={c.icon} size={34} /></span>
                <strong>{c.title}</strong>
                <span>{c.text}</span>
              </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
