// A full set of dice: 4, 6, 8, 10, 12 and 20 sides, built from their corners, with every number painted on its own face.
import * as THREE from '../../vendor/three.min.js';
import { canvas } from './tex.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), G = (1 + Math.sqrt(5)) / 2;

// The corners of each shape. The flat faces are found by looking: a face is every corner that lies furthest out in one direction.
function shape(s) {
  if (s === 4) return { v: [V(1, 1, 1), V(1, -1, -1), V(-1, 1, -1), V(-1, -1, 1)], n: [V(-1, -1, -1), V(-1, 1, 1), V(1, -1, 1), V(1, 1, -1)] };
  if (s === 6) return { v: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => V(x, y, z)))), n: [V(0, 0, 1), V(1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(-1, 0, 0), V(0, 0, -1)] };
  if (s === 8) return { v: [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)], n: [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => V(x, y, z)))) };
  const ico = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [V(0, a, b * G), V(a, b * G, 0), V(b * G, 0, a)]));
  if (s === 10) {
    const h = 0.12, H = h * (1 + Math.cos(Math.PI / 5)) / (1 - Math.cos(Math.PI / 5)), v = [V(0, H, 0), V(0, -H, 0)], n = [];
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; v.push(V(Math.cos(a), i % 2 ? -h : h, Math.sin(a))); }
    for (let i = 0; i < 10; i++) { const top = i % 2, a = v[top ? 0 : 1], b = v[2 + (i + 9) % 10], c = v[2 + (i + 1) % 10], q = b.clone().sub(a).cross(c.clone().sub(a)); n.push(q.dot(a.clone().add(b).add(c)) < 0 ? q.negate() : q); }
    return { v, n };
  }
  const faces = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if ([[i, j], [j, k], [i, k]].every(([a, b]) => ico[a].distanceTo(ico[b]) < 2.01)) faces.push(ico[i].clone().add(ico[j]).add(ico[k]));
  return s === 20 ? { v: ico, n: faces } : { v: faces, n: ico };
}
const LOOKS = { hero: ['#8d2430', '#ffe9b8', '#5e1520'], bone: ['#f0e3c4', '#7c201d', '#c9b388'], gold: ['#d8a233', '#3a2206', '#9a6d17'], foe: ['#2f3a30', '#d6e0b8', '#1a221b'] };
const cache = new Map();
function build(s, look) {
  const key = s + look; if (cache.has(key)) return cache.get(key);
  const { v, n } = shape(s), far = Math.max(...v.map((p) => p.length())), pts = v.map((p) => p.clone().divideScalar(far)), pos = [], uv = [], nor = [], frames = [], [bg, ink, edge] = LOOKS[look], C = 128, cols = 5, rows = Math.ceil(s / cols), at = canvas(C * cols, C * rows), g = at.getContext('2d');
  n.forEach((q, f) => {
    const dir = q.clone().normalize(), out = Math.max(...pts.map((p) => p.dot(dir))), ring = pts.filter((p) => p.dot(dir) > out - 0.02), mid = ring.reduce((a, p) => a.add(p), V(0, 0, 0)).divideScalar(ring.length);
    // the top of the number points at a corner (or, on a square, at an edge)
    let up = (s === 10 ? ring.reduce((a, p) => (Math.abs(p.y) > Math.abs(a.y) ? p : a)) : ring[0]).clone().sub(mid); if (s === 6) up = Math.abs(dir.y) > 0.5 ? V(0, 0, 1) : V(0, 1, 0); if (s === 10) up.negate(); up.addScaledVector(dir, -up.dot(dir)).normalize();
    const right = up.clone().cross(dir), ang = (p) => { const w = p.clone().sub(mid); return Math.atan2(w.dot(up), w.dot(right)); }; ring.sort((a, b) => ang(a) - ang(b));
    const R = Math.max(...ring.map((p) => p.distanceTo(mid))), cx = f % cols, cy = Math.floor(f / cols), to = (p) => { const w = p.clone().sub(mid); return [(cx + 0.5 + w.dot(right) / R * 0.48) / cols, 1 - (cy + 0.5 - w.dot(up) / R * 0.48) / rows]; };
    for (let i = 1; i < ring.length - 1; i++) for (const p of [ring[0], ring[i], ring[i + 1]]) { pos.push(p.x, p.y, p.z); nor.push(dir.x, dir.y, dir.z); uv.push(...to(p)); }
    const x = cx * C, y = cy * C, num = String(f + 1); g.fillStyle = bg; g.fillRect(x, y, C, C);
    g.save(); g.beginPath(); ring.forEach((p, i) => { const [a, b] = to(p); g[i ? 'lineTo' : 'moveTo'](a * C * cols, (1 - b) * C * rows); }); g.closePath(); g.strokeStyle = edge; g.lineWidth = 7; g.stroke(); g.restore();
    const size = { 4: 46, 6: 74, 8: 54, 10: 46, 12: 60, 20: 50 }[s]; g.fillStyle = ink; g.font = `800 ${size}px "Alegreya Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(num + (num === '6' || num === '9' ? '.' : ''), x + C / 2, y + C / 2 + (s === 10 ? -2 : 4));
    frames.push(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, dir)).invert());
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const tex = new THREE.CanvasTexture(at); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const out = { geo, tex, frames }; cache.set(key, out); return out;
}
export const SIZE = { 4: 0.66, 6: 0.72, 8: 0.66, 10: 0.68, 12: 0.7, 20: 0.88 };
export function makeDie(s, look = 'bone') {
  const { geo, tex, frames } = build(s, look), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: '#fff', emissiveIntensity: 0.42, roughness: 0.4, metalness: 0.04 })); m.castShadow = true; m.scale.setScalar(SIZE[s]);
  return { m, s, look, frames, face: (n, camera) => { const cd = camera.clone().normalize(), cr = V(0, 1, 0).cross(cd).normalize(), cu = cd.clone().cross(cr); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(cr, cu, cd)).multiply(frames[n - 1]); } };
}
