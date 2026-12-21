import { useEffect } from 'react';
import Lenis from 'lenis';

let lenis = null;

/* Scroll to an element or a y position. The space for the fixed menu comes from
   scroll-padding-top in base.css; the pinned process section needs none. */
export function scrollToTarget(target) {
  const el = typeof target === 'number' ? null : target;
  if (lenis) lenis.scrollTo(el || target, { offset: el?.id === 'process' ? 84 : 0, duration: 1.3 });
  else if (el) el.scrollIntoView();
  else window.scrollTo({ top: target });
}

/* Eased wheel scrolling plus in-page links. Off for visitors who ask for less motion. */
export function useSmoothScroll(locked) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    lenis = new Lenis({ autoRaf: true, lerp: 0.1 });
    const click = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.classList.contains('skip')) return;
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (!el) return;
      e.preventDefault();
      scrollToTarget(el.id === 'top' ? 0 : el);
    };
    document.addEventListener('click', click);
    return () => { document.removeEventListener('click', click); lenis.destroy(); lenis = null; };
  }, []);
  useEffect(() => { if (locked) lenis?.stop(); else lenis?.start(); }, [locked]);
}
