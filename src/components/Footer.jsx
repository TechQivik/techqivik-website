import { motion } from 'motion/react';
import { NAV, TEAM } from '../data/content.js';
import { EMAIL, INSTAGRAM, LOCATION, SITE_URL } from '../data/site.js';
import fullLogo from '../assets/full-dark.webp';
import Icon from './Icon.jsx';

const openChat = () => window.dispatchEvent(new Event('tq-open-chat'));

export default function Footer() {
  return (
    <footer className="on-navy">
      <div className="foot-top">
        <div className="foot-brand">
          {/* The wrapper is what gets watched: a fully clipped image never counts as visible. */}
          <motion.div initial="hide" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            <motion.img
              src={fullLogo} width="1500" height="391" alt="TechQIVIK, Powering the Digital Future"
              variants={{ hide: { clipPath: 'inset(0% 100% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } }}
              transition={{ duration: 1.4, ease: [0.6, 0, 0.2, 1] }}
            />
          </motion.div>
          <p>Web and mobile applications for education, finance and business management.</p>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>{NAV.slice(1).map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}<li><a href="#contact">Contact</a></li></ul>
        </nav>
        <div>
          <h2>Founders</h2>
          <ul className="foot-founders">{TEAM.map((m) => <li key={m.name}><b>{m.name}</b><span>{m.role}</span></li>)}</ul>
        </div>
        <div>
          <h2>Contact</h2>
          <ul className="foot-contact">
            <li><Icon name="mail" size={20} /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><Icon name="globe" size={20} /><a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a></li>
            <li><Icon name="pin" size={20} />{LOCATION}</li>
            <li><Icon name="chat" size={20} /><button type="button" onClick={openChat}>Chat with us</button></li>
          </ul>
        </div>
      </div>
      <div className="foot-row">
        <p>© {new Date().getFullYear()} TechQIVIK. All rights reserved.</p>
        <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
      </div>
    </footer>
  );
}
