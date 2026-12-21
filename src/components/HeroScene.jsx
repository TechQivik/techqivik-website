import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { LOGO_PARTS } from '../data/logoShape.js';
import artwork from '../assets/logo-texture.webp';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* The real TQ logo as a 3D object: each piece is extruded from the traced
   artwork and its face shows the artwork itself, so the colours stay true. */
const S = 1 / 248;
const CX = 795;
const CY = 585;
const W = 1535;
const H = 1118;
const pt = ([x, y]) => new THREE.Vector2((x - CX) * S, (CY - y) * S);

const silkVertex = /* glsl */ `
  uniform float uTime; uniform float uKind; uniform float uStretch;
  varying vec3 vN; varying vec3 vV; varying float vFold; varying vec2 vUv;
  vec3 sheet(vec2 p){
    float u = p.x, v = p.y - .5, t = uTime;
    float x = mix(-9.5, 9.5, u) * uStretch;
    float y, z, w;
    if (uKind < .5) {            // front sheet, rises to the right
      y = -6.3 + 4.1 * smoothstep(.34, .95, u) + .34 * sin(u * 6.5 + t * .35);
      w = 2.2 + 1.5 * u;
      z = 1.6;
    } else {                     // back sheet, sweeps up behind the monogram
      y = -7.6 + 8.4 * smoothstep(.36, .9, u) + .35 * sin(u * 5. - t * .3 + 1.);
      w = 2.6 + 1.2 * sin(u * 3.1);
      z = -2.6;
    }
    float a = .55 + .5 * sin(u * 4.2 + t * .25 + uKind * 2.);
    y += v * w * cos(a * .8);
    z += v * w * sin(a) * .8;
    float f = sin(v * 11. + u * 9. + t * .55 + sin(u * 5. + t * .2) * 1.6);
    z += .24 * f + .12 * sin(v * 23. - u * 13. + t * .4);
    y += .07 * f;
    return vec3(x, y, z);
  }
  void main(){
    vec2 p = uv; float e = .004;
    vec3 a = sheet(p), b = sheet(p + vec2(e, 0.)), c = sheet(p + vec2(0., e));
    vN = normalize(normalMatrix * cross(b - a, c - a));
    vec4 mv = modelViewMatrix * vec4(a, 1.);
    vV = normalize(-mv.xyz); vFold = a.z; vUv = uv;
    gl_Position = projectionMatrix * mv;
  }`;

const silkFragment = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
  varying vec3 vN; varying vec3 vV; varying float vFold; varying vec2 vUv;
  void main(){
    vec3 n = normalize(vN); if (dot(n, vV) < 0.) n = -n;
    vec3 l = normalize(vec3(-.45, .8, .55));
    float d = dot(n, l) * .5 + .5;
    float rim = pow(1. - max(dot(n, vV), 0.), 2.2);
    float s = pow(max(dot(n, normalize(l + vV)), 0.), 26.);
    vec3 hi = mix(uB, uC, smoothstep(.62, .95, vUv.x));
    vec3 lo = mix(uA * .55, uB * .6, smoothstep(.6, 1., vUv.x));
    vec3 col = mix(lo, hi, pow(d, 2.4) * .85);
    col += hi * rim * .35 + vec3(1.) * s * .22;
    gl_FragColor = vec4(col, 1.);
    #include <colorspace_fragment>
  }`;

export default function HeroScene({ colors, ready, onFail }) {
  const host = useRef(null);
  const api = useRef(null);
  const go = useRef(ready);
  go.current = ready;

  useEffect(() => {
    const el = host.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onFail?.();
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
    camera.position.z = 14;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    const key = new THREE.DirectionalLight('#ffffff', 2.4);
    key.position.set(-4, 6, 7);
    scene.add(key);

    const trash = [env, pmrem];
    const keep = (x) => { trash.push(x); return x; };
    const map = keep(new THREE.TextureLoader().load(artwork, () => draw()));
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    // Extruded faces carry world x/y as their UVs: map those back to image pixels.
    map.repeat.set(1 / (W * S), 1 / (H * S));
    map.offset.set(CX / W, 1 - CY / H);

    const sheen = { value: -9 };
    // Unlit on purpose: the artwork already has its own shading, so colours stay exact.
    const face = keep(new THREE.MeshBasicMaterial({ map, toneMapped: false }));
    // A band of light crosses the logo every few seconds.
    face.onBeforeCompile = (sh) => {
      sh.uniforms.uSheen = sheen;
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vP;\nvoid main() {\nvP = position;');
      sh.fragmentShader = sh.fragmentShader
        .replace('void main() {', 'uniform float uSheen;\nvarying vec3 vP;\nvoid main() {')
        .replace('#include <map_fragment>', '#include <map_fragment>\nfloat band = (vP.x + vP.y * .6 - uSheen) * 2.6;\ndiffuseColor.rgb += vec3(.4, .75, 1.) * exp(-band * band) * .35;');
    };
    const edge = keep(new THREE.MeshPhysicalMaterial({ roughness: 0.2, metalness: 0.5, clearcoat: 1, envMapIntensity: 0.8 }));

    const mark = new THREE.Group();
    const parts = LOGO_PARTS.map(({ outline, holes }, i) => {
      const shape = new THREE.Shape(outline.map(pt));
      shape.holes = holes.map((h) => new THREE.Path(h.map(pt)));
      const geo = keep(new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.012, bevelOffset: -0.006, bevelSegments: 3 }));
      geo.translate(0, 0, -0.17);
      geo.computeBoundingBox();
      const c = geo.boundingBox.getCenter(new THREE.Vector3());
      const mesh = new THREE.Mesh(geo, [face, edge]);
      // Where the piece flies in from, and drifts back to as the page scrolls away.
      // The star turns around its own centre, so move its geometry there first.
      if (i === 1) geo.translate(-c.x, -c.y, 0);
      mesh.userData.home = i === 1 ? new THREE.Vector3(c.x, c.y, 0.1) : new THREE.Vector3();
      mesh.userData.from = i === 1 ? new THREE.Vector3(-5.2, -3.2, 2.5) : new THREE.Vector3(1.6, -0.4, -3);
      mark.add(mesh);
      return mesh;
    });

    // A comet of light that circles the logo along the line of its swoosh.
    const TAIL = 170;
    const dot = keep(new THREE.SphereGeometry(1, 18, 12));
    const comet = new THREE.InstancedMesh(dot, keep(new THREE.MeshBasicMaterial({ toneMapped: false })), TAIL);
    comet.frustumCulled = false;
    const m4 = new THREE.Matrix4();
    const tint = new THREE.Color();
    const orbitCentre = pt([850, 640]);
    const flyComet = () => {
      for (let i = 0; i < TAIL; i += 1) {
        const a = time * 1.15 - i * 0.0085;
        const x = Math.cos(a) * 3.2;
        const y = Math.sin(a) * 1.5;
        const r = 0.058 * (1 - i / TAIL) ** 1.15 * Math.min(1, Math.max(0, born * 3 - 2)) + 0.0001;
        m4.makeScale(r, r, r);
        m4.setPosition(orbitCentre.x + x * 0.848 - y * 0.53, orbitCentre.y + x * 0.53 + y * 0.848, -Math.sin(a) * 1.15);
        comet.setMatrixAt(i, m4);
        comet.setColorAt(i, tint.copy(spark).lerp(goal.silkB, i / TAIL));
      }
      comet.instanceMatrix.needsUpdate = true;
      comet.instanceColor.needsUpdate = true;
    };

    // Small stars and balls, borrowed from the star in the logo.
    const spark = new THREE.Color();
    const bits = new THREE.Group();
    const starShape = new THREE.Shape();
    starShape.moveTo(0, 1);
    [[1, 0], [0, -1], [-1, 0], [0, 1]].forEach(([x, y]) => starShape.quadraticCurveTo(0.1 * Math.sign(x || starShape.currentPoint.x), 0.1 * Math.sign(y || starShape.currentPoint.y), x, y));
    const tile = keep(new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.03, bevelSegments: 2 }));
    const bitMats = ['#0065d1', '#0dc5fa', '#e3e9ef'].map((color) => keep(new THREE.MeshPhysicalMaterial({ color, roughness: 0.18, metalness: 0.25, clearcoat: 1, toneMapped: false })));
    [[0.2, 2.6, -2, 0.2, 0], [5.4, 2.7, -1, 0.26, 1], [4.6, 0.1, 1.2, 0.15, 2], [0.5, -1.5, 1, 0.13, 1], [5.9, 1.2, 0.6, 0.12, 0], [2.6, -1.9, 1.4, 0.17, 2], [-2.2, 2.9, -2.5, 0.17, 2], [3.4, 3.1, -2, 0.13, 0], [0.9, -2.5, 0.4, 0.11, 0], [-4.2, 3, -3, 0.15, 1]].forEach(([x, y, z, r, c], i) => {
      const b = new THREE.Mesh(i % 2 ? dot : tile, bitMats[c]);
      b.scale.setScalar(i % 2 ? r * 0.62 : r);
      b.userData = { x, y, z, i };
      bits.add(b);
    });
    scene.add(bits);

    const rig = new THREE.Group();
    rig.add(mark, comet);
    scene.add(rig);

    const plane = keep(new THREE.PlaneGeometry(1, 1, 260, 90));
    const silks = [0, 1].map((kind) => {
      const m = keep(new THREE.ShaderMaterial({
        vertexShader: silkVertex, fragmentShader: silkFragment, side: THREE.DoubleSide,
        uniforms: { uTime: { value: 0 }, uKind: { value: kind }, uStretch: { value: 1 }, uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uC: { value: new THREE.Color() } },
      }));
      const mesh = new THREE.Mesh(plane, m);
      mesh.frustumCulled = false;
      scene.add(mesh);
      return m;
    });

    const goal = {};
    const paint = (cols, instant) => {
      Object.entries(cols).forEach(([k, hex]) => { goal[k] = new THREE.Color(hex); });
      if (instant) { mix(1); spark.copy(goal.spark); }
    };
    function mix(a) {
      edge.color.lerp(goal.edge, a);
      spark.lerp(goal.spark, a);
      silks.forEach((s) => { s.uniforms.uA.value.lerp(goal.silkA, a); s.uniforms.uB.value.lerp(goal.silkB, a); s.uniforms.uC.value.lerp(goal.silkC, a); });
    }

    const pointer = { x: 0, y: 0 };
    let base = 1;
    let spread = 1;
    let time = 8;
    let born = still ? 1 : 0;
    const draw = () => {
      const scroll = Math.min(1, window.scrollY / window.innerHeight);
      const e = 1 - (1 - born) ** 4;
      rig.scale.setScalar(base * (0.6 + 0.4 * e));
      rig.rotation.y += ((-0.2 + pointer.x * 0.45 + Math.sin(time * 0.55) * 0.12 + scroll * 0.7 + (1 - e) * -1.6) - rig.rotation.y) * (still ? 1 : 0.07);
      rig.rotation.x += ((0.1 + pointer.y * 0.22) - rig.rotation.x) * (still ? 1 : 0.07);
      mark.position.y = Math.sin(time * 0.9) * 0.07;
      const apart = (1 - e) + (still ? 0 : scroll * scroll * 0.7);
      parts.forEach((m) => m.position.copy(m.userData.from).multiplyScalar(apart).add(m.userData.home));
      parts[1].rotation.y = apart * 9 + Math.sin(time * 1.1) * 0.5;
      parts[1].scale.setScalar(1 + Math.max(0, Math.sin(time * 2.2)) * 0.14);
      sheen.value = -4 + ((time * 1.5) % 14);
      silks.forEach((s) => { s.uniforms.uTime.value = time; });
      flyComet();
      bits.children.forEach((b) => {
        const { x, y, z, i } = b.userData;
        const depth = 0.22 + (z + 3) * 0.1;
        b.position.set((x + pointer.x * -depth) * spread, y * e + Math.sin(time * 0.8 + i * 1.7) * 0.16 + pointer.y * depth + scroll * (1.5 + i * 0.35), z);
        b.rotation.set(0.2, Math.sin(time * 0.6 + i) * 0.9, i * 0.4);
      });
      renderer.render(scene, camera);
    };

    const size = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const tall = w / h < 1.05;
      spread = tall ? 0.36 : 1;
      bits.children.forEach((b) => { b.visible = !tall || b.userData.y > 1.5; });
      // On short, wide screens keep the logo smaller and higher, clear of the cards.
      const short = Math.min(1, Math.max(0, (820 - h) / 260));
      base = tall ? Math.min(0.72, 0.1 + (w / h) * 0.9) : Math.min(0.88, 0.34 + (w / h) * 0.3) * (1 - short * 0.24);
      rig.position.set(tall ? 0 : 1.75, tall ? 1.95 : 1.2 + short * 0.36, 0);
      silks.forEach((s) => { s.uniforms.uStretch.value = tall ? 0.5 : Math.max(1, w / h / 1.8); });
      draw();
    };

    paint(colors, true);
    const ro = new ResizeObserver(size);
    ro.observe(el);

    let raf = 0;
    let last = 0;
    let visible = true;
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      time += dt;
      if (go.current) born = Math.min(1, born + dt / 1.9);
      mix(1 - Math.exp(-dt * 4));
      draw();
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (!still && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); }
    };
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; run(); });
    io.observe(el);
    const move = (ev) => { pointer.x = (ev.clientX / window.innerWidth - 0.5) * 2; pointer.y = (ev.clientY / window.innerHeight - 0.5) * 2; };
    if (!still) window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', run);

    api.current = (cols) => { paint(cols, still); if (still) draw(); };

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', run);
      trash.forEach((x) => x.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // The scene is built once; colour changes go through api.current below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { api.current?.(colors); }, [colors]);

  return <div className="hero-scene" ref={host} aria-hidden="true" />;
}
