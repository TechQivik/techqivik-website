import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildLogo, logoPoints } from '../three/logo.js';
import word from '../assets/word-dark.webp';

/* Opening sequence, once per visit, about four seconds:
   1. Points of light stream in from deep space, like data arriving.
   2. They gather into the shape of the logo while the 3D pieces fly in and lock together.
   3. A ring of light pulses out, the name and tagline appear.
   4. The logo flies to its place in the menu and the page is revealed.
   Click, tap or press Esc to skip. */
const N = 1800;
const ease = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;
const inOut = (t) => { const x = Math.min(1, Math.max(0, t)); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export default function Intro3D({ onOpen, onFail }) {
  const host = useRef(null);
  const [phase, setPhase] = useState(0); // 0 build, 1 name shown, 2 leaving
  const skip = useRef(null);

  useEffect(() => {
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onFail();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.NeutralToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    camera.position.set(0, 0, 14);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    const light = new THREE.DirectionalLight('#ffffff', 2.4);
    light.position.set(-4, 6, 7);
    scene.add(light);
    const trash = [env, pmrem];
    const keep = (x) => { trash.push(x); return x; };

    const { mark, parts, sheen, edge } = buildLogo(keep);
    edge.color.set('#c7d4e2');
    const rig = new THREE.Group();
    rig.add(mark);
    scene.add(rig);
    const homes = parts.map((m) => m.userData.home.clone());

    // Particles: start scattered deep in space, end on the logo's surface.
    const target = logoPoints(N);
    const start = new Float32Array(N * 3);
    const now = new Float32Array(N * 3);
    const delay = new Float32Array(N);
    for (let i = 0; i < N; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 9;
      start.set([Math.cos(a) * r, Math.sin(a) * r * 0.62, -8 - Math.random() * 26], i * 3);
      delay[i] = Math.random() * 0.45;
    }
    const pgeo = keep(new THREE.BufferGeometry());
    pgeo.setAttribute('position', new THREE.BufferAttribute(now, 3));
    const colors = new Float32Array(N * 3);
    const tint = new THREE.Color();
    for (let i = 0; i < N; i += 1) { tint.set(['#0dc5fa', '#76e0fc', '#2f8cff', '#ffffff'][i % 4]); colors.set([tint.r, tint.g, tint.b], i * 3); }
    pgeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const dotTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return keep(new THREE.CanvasTexture(c));
    })();
    const pmat = keep(new THREE.PointsMaterial({ size: 0.17, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    const points = new THREE.Points(pgeo, pmat);
    points.frustumCulled = false;
    rig.add(points);

    // The pulse of light when the logo locks together.
    const ring = new THREE.Mesh(keep(new THREE.RingGeometry(0.96, 1, 128)), keep(new THREE.MeshBasicMaterial({ color: '#76e0fc', transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false })));
    ring.position.z = -0.4;
    rig.add(ring);

    let W = 1;
    let H = 1;
    let base = 1;
    const size = () => {
      W = el.clientWidth; H = el.clientHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      base = W / H < 1 ? Math.min(0.62, (W / H) * 1.05) : Math.min(1, (W / H) * 0.62);
    };
    size();
    window.addEventListener('resize', size);
    const pointer = { x: 0, y: 0 };
    const move = (e) => { pointer.x = (e.clientX / W - 0.5) * 2; pointer.y = (e.clientY / H - 0.5) * 2; };
    window.addEventListener('pointermove', move, { passive: true });

    // Where the logo should end up: the small emblem in the menu.
    const navSpot = () => {
      const img = document.querySelector('.nav .logo img');
      if (!img) return null;
      const r = img.getBoundingClientRect();
      const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      const halfW = halfH * camera.aspect;
      return { x: ((r.left + r.width / 2) / W * 2 - 1) * halfW, y: -((r.top + r.height / 2) / H * 2 - 1) * halfH, s: (r.width / W) * halfW * 2 / 5.6 };
    };

    const BUILD = 2.6;
    const HOLD = 3.7;
    const END = 4.6;
    let t = 0;
    let last = performance.now();
    let raf = 0;
    let shown = 0;
    let leaving = null;
    skip.current = () => { if (t < HOLD) t = HOLD; };

    const frame = (nowMs) => {
      t += Math.min(0.05, (nowMs - last) / 1000);
      last = nowMs;

      // Particles stream in, then fade as the solid logo takes over.
      for (let i = 0; i < N; i += 1) {
        const k = ease(span(t, delay[i], delay[i] + 1.5));
        const j = i * 3;
        const swirl = (1 - k) * 2.2;
        const cx = start[j] + (target[j] - start[j]) * k;
        const cy = start[j + 1] + (target[j + 1] - start[j + 1]) * k;
        now[j] = cx * Math.cos(swirl) - cy * Math.sin(swirl);
        now[j + 1] = cx * Math.sin(swirl) + cy * Math.cos(swirl);
        now[j + 2] = start[j + 2] + (target[j + 2] - start[j + 2]) * k;
      }
      pgeo.attributes.position.needsUpdate = true;
      pmat.opacity = 1 - span(t, 1.9, 2.7) * 0.92;
      pmat.size = 0.17 - span(t, 1.6, 2.4) * 0.09;

      // 3D pieces fly in from behind and lock together.
      const lock = inOut(span(t, 0.9, 2.1));
      parts.forEach((m, i) => {
        const from = i === 1 ? new THREE.Vector3(-6, 4, -18) : new THREE.Vector3(0, -1, -26);
        m.position.copy(from).lerp(homes[i], lock);
        m.rotation.set(i ? 0 : (1 - lock) * 0.8, (1 - lock) * (i ? 6 : -2.6), i ? (1 - lock) * 3 : 0);
        m.visible = t > 0.85;
      });
      parts[1].scale.setScalar(1 + Math.max(0, Math.sin((t - 2.1) * 6)) * 0.25 * (1 - span(t, 2.1, 2.9)));

      // Light ring and a sweep of light across the face.
      const pulse = span(t, 2.0, 3.1);
      ring.scale.setScalar(2.4 + pulse * 7);
      ring.material.opacity = pulse > 0 && pulse < 1 ? (1 - pulse) * 0.8 : 0;
      sheen.value = -4 + span(t, 2.0, 3.0) * 9;

      // Gentle camera drift that follows the pointer.
      camera.position.x += ((pointer.x * 0.9) - camera.position.x) * 0.04;
      camera.position.y += ((-pointer.y * 0.6) - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      if (t > BUILD && shown === 0) { shown = 1; setPhase(1); }
      const fly = inOut(span(t, HOLD, END));
      if (t > HOLD && !leaving) { leaving = navSpot() || { x: 0, y: 0, s: 0.01 }; setPhase(2); }
      const scale = base * (1 - fly) + (leaving ? leaving.s : base) * fly;
      rig.scale.setScalar(scale);
      rig.position.set(leaving ? leaving.x * fly : 0, (leaving ? leaving.y * fly : 0) + (1 - fly) * 0.35, 0);
      rig.rotation.y = (1 - lock) * -0.35 + Math.sin(t * 0.8) * 0.08 * (1 - fly);

      renderer.render(scene, camera);
      el.dataset.t = t.toFixed(2);
      if (t >= END) { onOpen(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', size);
      window.removeEventListener('pointermove', move);
      trash.forEach((x) => x.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [onOpen, onFail]);

  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip.current?.(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <div className={`intro3d p${phase}`} onClick={() => skip.current?.()} role="presentation">
      <div className="intro3d-bg" />
      <div className="intro3d-scene" ref={host} aria-hidden="true" />
      <div className="intro3d-name" aria-hidden="true">
        <img src={word} alt="" width="420" />
        <p>{'Powering the Digital Future'.split('').map((c, i) => <span key={i} style={{ transitionDelay: `${0.25 + i * 0.025}s` }}>{c === ' ' ? '\u00a0' : c}</span>)}</p>
      </div>
      <button className="intro3d-skip" onClick={(e) => { e.stopPropagation(); skip.current?.(); }}>Skip intro</button>
    </div>
  );
}
