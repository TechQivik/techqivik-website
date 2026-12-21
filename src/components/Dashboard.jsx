import { AnimatePresence, motion } from 'motion/react';
import { DOMAINS } from '../data/content.js';
import Icon from './Icon.jsx';
import RollingNumber from './RollingNumber.jsx';
import fullLogo from '../assets/full-light.webp';

const rupees = (v) => money(v, '₹');
const plain = (v) => money(v, '');
function money(v, p) { return p + Math.round(v).toLocaleString('en-IN'); }

export default function Dashboard({ domain, live, device }) {
  const d = DOMAINS[domain];
  const line = live.chart.map((v, i) => `${i ? 'L' : 'M'}${((i * 300) / 27).toFixed(1)} ${(86 - v * 0.8).toFixed(1)}`).join(' ');
  const web = device === 'web';
  return (
    <div className={`dash dash-${device}`}>
      {web && (
        <div className="dash-side">
          <span className="dash-brand"><img src={fullLogo} width="112" alt="" /></span>
          {[['home', 'Overview'], ['chart', 'Reports'], ['users', 'Users'], ['bell', 'Alerts'], ['gear', 'Settings']].map(([ic, t], i) => (
            <span key={t} className={i ? '' : 'on'}><Icon name={ic} size={16} />{t}</span>
          ))}
        </div>
      )}
      <div className="dash-main">
        <div className="dash-head"><b>{d.label}</b><span>Sample data</span></div>
        <div className="kpis">
          {d.kpis.map(([label, , p], i) => (
            <div key={label}><small>{label}</small><RollingNumber key={label} value={live.values[i]} format={p ? rupees : plain} /><em>+{live.growth[i].toFixed(1)}%</em></div>
          ))}
        </div>
        <div className="chart">
          <small>{d.chart}</small>
          <svg viewBox="0 0 300 90" preserveAspectRatio="none">
            <path className="area" d={`${line} L300 90 L0 90 Z`} /><path className="line" d={line} />
          </svg>
        </div>
        <ul className="feed">
          <AnimatePresence initial={false} mode="popLayout">
            {live.feed.map((f) => (
              <motion.li key={`${domain}-${f.id}`} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}><i />{f.text}</motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
      {!web && <div className="tabbar">{['home', 'chart', 'bell', 'users'].map((n, i) => <span key={n} className={i ? '' : 'on'}><Icon name={n} size={18} /></span>)}</div>}
    </div>
  );
}
