import * as THREE from 'three';
import { LOGO_PARTS } from '../data/logoShape.js';
import artwork from '../assets/logo-texture.webp';

/* The real TQ logo as a 3D object: each piece is extruded from the traced
   artwork and its front face shows the artwork itself, so the colours stay true.
   Used by the hero and by the opening animation. */
const S = 1 / 248;
const CX = 795;
const CY = 585;
const W = 1535;
const H = 1118;
export const pt = ([x, y]) => new THREE.Vector2((x - CX) * S, (CY - y) * S);

/* keep(x) registers x for disposal. onLoad runs when the artwork has loaded. */
export function buildLogo(keep, onLoad) {
  const draw = onLoad;
    const map = keep(new THREE.TextureLoader().load(artwork, () => draw?.()));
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

  return { mark, parts, sheen, edge, face };
}

/* Random points spread evenly over the logo's flat shape, for particles to land on. */
export function logoPoints(count) {
  const tris = [];
  let total = 0;
  LOGO_PARTS.forEach(({ outline, holes }) => {
    const shape = new THREE.Shape(outline.map(pt));
    shape.holes = holes.map((h) => new THREE.Path(h.map(pt)));
    const g = new THREE.ShapeGeometry(shape);
    const pos = g.attributes.position;
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(pos, idx[i]);
      const b = new THREE.Vector3().fromBufferAttribute(pos, idx[i + 1]);
      const c = new THREE.Vector3().fromBufferAttribute(pos, idx[i + 2]);
      const area = new THREE.Vector3().crossVectors(b.clone().sub(a), c.clone().sub(a)).length() / 2;
      total += area;
      tris.push([a, b, c, total]);
    }
    g.dispose();
  });
  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n += 1) {
    const r = Math.random() * total;
    const [a, b, c] = tris.find((t) => t[3] >= r);
    let u = Math.random();
    let v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const p = a.clone().add(b.clone().sub(a).multiplyScalar(u)).add(c.clone().sub(a).multiplyScalar(v));
    out.set([p.x, p.y, (Math.random() - 0.5) * 0.3], n * 3);
  }
  return out;
}
