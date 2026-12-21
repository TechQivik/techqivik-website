import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

/* Button that leans towards the pointer. */
export function Magnetic({ as = 'a', children, ...rest }) {
  const still = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 16 });
  const y = useSpring(0, { stiffness: 220, damping: 16 });
  const Tag = motion[as];
  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.28);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  return <Tag {...rest} style={{ x, y }} whileTap={{ scale: 0.96 }} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0); }}>{children}</Tag>;
}

/* Card that turns towards the pointer, with a soft light that follows it. */
export function TiltCard({ children, max = 12, className = '', ...rest }) {
  const still = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), { stiffness: 200, damping: 18 });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), { stiffness: 200, damping: 18 });
  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const a = (e.clientX - r.left) / r.width;
    const b = (e.clientY - r.top) / r.height;
    px.set(a - 0.5); py.set(b - 0.5);
    e.currentTarget.style.setProperty('--lx', `${a * 100}%`);
    e.currentTarget.style.setProperty('--ly', `${b * 100}%`);
  };
  return (
    <motion.a {...rest} className={`tilt ${className}`} style={{ rotateX, rotateY, transformPerspective: 900 }} onPointerMove={move} onPointerLeave={() => { px.set(0); py.set(0); }}>
      {children}
    </motion.a>
  );
}
