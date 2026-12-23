import { motion } from 'motion/react';
import { C, NAV, TEAM, media } from '../data/content.js';
import { SMART_PATH } from './Nav.jsx';
import { EMAIL, INSTAGRAM, LOCATION, PHONE, SITE_URL } from '../data/site.js';
import fullLogo from '../assets/full-dark.webp';
import Icon from './Icon.jsx';

const openChat = () => window.dispatchEvent(new Event('tq-open-chat'));

export default function Footer({ home = true }) {
  const link = (id) => (id === 'smart' ? SMART_PATH : home ? `#${id}` : `/#${id}`);
  return (
    <footer className="on-navy">
      <div className="foot-top">
        <div className="foot-brand">
          {/* The wrapper is what gets watched: a fully clipped image never counts as visible. */}
          <motion.div initial="hide" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
            <motion.img
              src={media(C.brand.footerLogo) || fullLogo} width="1500" height="391" alt={`${C.site.name}, ${C.site.tagline}`}
              variants={{ hide: { clipPath: 'inset(0% 100% 0% 0%)' }, show: { clipPath: 'inset(0% 0% 0% 0%)' } }}
              transition={{ duration: 1.4, ease: [0.6, 0, 0.2, 1] }}
            />
          </motion.div>
          <p>{C.site.footerText}</p>
        </div>
        <nav aria-label="Footer">
          <h2>Explore</h2>
          <ul>{NAV.slice(1).map(([id, t]) => <li key={id}><a href={link(id)}>{t}</a></li>)}<li><a href={link('contact')}>Contact</a></li></ul>
        </nav>
        <div>
          <h2>Founders</h2>
          <ul className="foot-founders">{TEAM.map((m, i) => <li key={`${m.name}-${i}`}><b>{m.name}</b><span>{m.role}</span></li>)}</ul>
        </div>
        <div>
          <h2>Contact</h2>
          <ul className="foot-contact">
            <li><Icon name="mail" size={20} /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li><Icon name="globe" size={20} /><a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a></li>
            {PHONE && <li><Icon name="phone" size={20} /><a href={`tel:${PHONE.replace(/\s/g, '')}`}>{PHONE}</a></li>}
            <li><Icon name="pin" size={20} />{LOCATION}</li>
            <li><Icon name="chat" size={20} /><button type="button" onClick={openChat}>Chat with us</button></li>
          </ul>
        </div>
      </div>
      <div className="foot-row">
        <p>© {new Date().getFullYear()} {C.site.name}. All rights reserved.</p>
        <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
      </div>
    </footer>
  );
}
