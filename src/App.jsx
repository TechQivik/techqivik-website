import { useCallback, useLayoutEffect, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { useSmoothScroll } from './hooks/useSmoothScroll.js';
import { THEME, navyCss } from './data/themes.js';
import Intro from './components/Intro.jsx';
import Intro3D from './components/Intro3D.jsx';
import Nav, { SMART_PATH } from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Products from './components/Products.jsx';
import Stack from './components/Stack.jsx';
import Quotes from './components/Quotes.jsx';
import Why from './components/Why.jsx';
import Process from './components/Process.jsx';
import Team from './components/Team.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import ContactDock from './components/ContactDock.jsx';
import SmartTeaser from './components/smart/SmartTeaser.jsx';
import SmartPage from './components/smart/SmartPage.jsx';

const SEEN = 'tq-intro';
const isSmart = () => window.location.pathname.replace(/\/+$/, '') === SMART_PATH;
function wantsIntro() {
  if (isSmart() || window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.location.hash) return false;
  try { return !sessionStorage.getItem(SEEN); } catch { return true; }
}

export default function App() {
  const [smart] = useState(isSmart);
  const [intro, setIntro] = useState(wantsIntro);
  const [flatIntro, setFlatIntro] = useState(false);
  const noGl = useCallback(() => setFlatIntro(true), []);
  const [domain, setDomain] = useState('edu');
  const open = useCallback(() => {
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* storage blocked */ }
    setIntro(false);
  }, []);
  useSmoothScroll(intro);
  useLayoutEffect(() => {
    const root = document.documentElement;
    Object.entries(THEME.light).forEach(([k, v]) => root.style.setProperty(`--${k}`, v));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <style>{navyCss}</style>
      <a className="skip" href={smart ? '#roles' : '#services'}>Skip to content</a>
      <AnimatePresence>{intro && (flatIntro ? <Intro onOpen={open} /> : <Intro3D onOpen={open} onFail={noGl} />)}</AnimatePresence>
      <Nav page={smart ? 'smart' : 'home'} />
      {smart ? <SmartPage Contact={Contact} /> : (
        <main>
          <Hero ready={!intro} theme={THEME} onPickDomain={setDomain} />
          <Services />
          <SmartTeaser />
          <Products domain={domain} setDomain={setDomain} />
          <Stack />
          <Why />
          <Process />
          <Quotes />
          <Team />
          <Contact />
        </main>
      )}
      <Footer home={!smart} />
      <ContactDock />
    </MotionConfig>
  );
}
