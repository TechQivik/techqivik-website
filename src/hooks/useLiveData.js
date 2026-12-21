import { useEffect, useState } from 'react';
import { DOMAINS } from '../data/content.js';

const start = (d) => ({
  values: d.kpis.map((k) => k[1]),
  growth: [2.1, 3.4, 1.2, 4.6],
  chart: Array.from({ length: 28 }, (_, i) => 48 + Math.sin(i / 3) * 16 + Math.random() * 10),
  feed: d.feed.slice(0, 4).map((text, i) => ({ id: i, text })),
  next: 4,
});

/* Simulated feed for the product demo. Runs only while the demo is visible. */
export function useLiveData(domain, running) {
  const [state, setState] = useState(() => start(DOMAINS[domain]));

  useEffect(() => setState(start(DOMAINS[domain])), [domain]);

  useEffect(() => {
    if (!running) return undefined;
    const d = DOMAINS[domain];
    const tick = setInterval(() => setState((s) => ({
      ...s,
      values: s.values.map((v, i) => v + (Math.random() < 0.7 ? Math.random() * (d.kpis[i][2] ? 900 : 3) : 0)),
      growth: s.growth.map((g) => Math.max(0.4, Math.min(9.9, g + (Math.random() - 0.45) * 0.6))),
      chart: [...s.chart.slice(1), Math.max(18, Math.min(92, s.chart.at(-1) + (Math.random() - 0.48) * 16))],
    })), 1300);
    const push = setInterval(() => setState((s) => ({
      ...s,
      feed: [{ id: s.next, text: d.feed[s.next % d.feed.length] }, ...s.feed.slice(0, 3)],
      next: s.next + 1,
    })), 3200);
    return () => { clearInterval(tick); clearInterval(push); };
  }, [domain, running]);

  return state;
}
