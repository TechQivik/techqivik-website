import emblem from '../assets/emblem.webp';
import wordLight from '../assets/word-light.webp';
import wordDark from '../assets/word-dark.webp';
import { C, media } from '../data/content.js';

/* Emblem and name side by side. `plain` prints the name in one colour, for
   backgrounds that are too close to the blue letters. */
export default function Logo({ dark, plain = false }) {
  if (C.brand.navLogo) return <span className="logo logo-custom"><img src={media(C.brand.navLogo)} alt="" height="44" /></span>;
  const mask = `url(${wordLight}) center / contain no-repeat`;
  return (
    <span className="logo">
      <img src={emblem} width="66" height="47" alt="" />
      {plain ? <i style={{ WebkitMask: mask, mask }} /> : <img className="logo-word" src={dark ? wordDark : wordLight} width="126" height="20" alt="" />}
    </span>
  );
}
