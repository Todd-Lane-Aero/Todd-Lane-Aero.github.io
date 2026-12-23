// Small solid-modelling kit: turned parts, plates, slabs, sweeps and the flat faces a cutaway leaves. Millimetres, x along the rocket.
import * as THREE from "./three.module.min.js";
THREE.ColorManagement.enabled = false;
THREE.BufferGeometry.prototype.toFlat = function () { return this.index ? this.toNonIndexed() : this; };
export const IN = 25.4, TAU = Math.PI * 2, rad = (d) => (d * Math.PI) / 180;
// ---- geometry helpers ----
const tri = () => ({ p: [], n: [] });
// keep every triangle facing the way its normal points
const face = (b) => { const { p, n } = b; for (let i = 0; i < p.length; i += 9) { const u = [p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]], v = [p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]]; const d = (u[1] * v[2] - u[2] * v[1]) * n[i] + (u[2] * v[0] - u[0] * v[2]) * n[i + 1] + (u[0] * v[1] - u[1] * v[0]) * n[i + 2]; if (d < 0) for (let k = 0; k < 3; k++) { [p[i + 3 + k], p[i + 6 + k]] = [p[i + 6 + k], p[i + 3 + k]]; [n[i + 3 + k], n[i + 6 + k]] = [n[i + 6 + k], n[i + 3 + k]]; } } return b; };
export const geo = (b) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(b.n, 3)); return g; };
// closed (or axis-to-axis) profile of [x, r] turned round the x axis; the outline runs so the solid is on its left
export function lathe(profile, steps = 96, closed = true) {
  const b = tri(), n = profile.length, last = closed ? n : n - 1;
  let area = 0; for (let i = 0; i < n; i++) { const p = profile[i], q = profile[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const sg = area > 0 ? 1 : -1;
  const nm = Array.from({ length: n }, (_, i) => { const [x0, r0] = profile[i], [x1, r1] = profile[(i + 1) % n], L = Math.hypot(x1 - x0, r1 - r0) || 1; return [(sg * (r1 - r0)) / L, (-sg * (x1 - x0)) / L]; });
  const soft = (i, j) => { const u = nm[i], v = nm[(j + n) % n], ok = closed || (j >= 0 && j < last); if (!ok || u[0] * v[0] + u[1] * v[1] < 0.93) return u; const a = u[0] + v[0], c = u[1] + v[1], L = Math.hypot(a, c); return [a / L, c / L]; };
  for (let i = 0; i < last; i++) {
    const [x0, r0] = profile[i], [x1, r1] = profile[(i + 1) % n]; if (r0 < 1e-6 && r1 < 1e-6) continue;
    const A = soft(i, i - 1), B = soft(i, i + 1);
    for (let k = 0; k < steps; k++) {
      const a = (k / steps) * TAU, c = ((k + 1) / steps) * TAU;
      for (const [x, r, t, m] of [[x0, r0, a, A], [x1, r1, a, B], [x1, r1, c, B], [x0, r0, a, A], [x1, r1, c, B], [x0, r0, c, A]]) { b.p.push(x, r * Math.cos(t), r * Math.sin(t)); b.n.push(m[0], m[1] * Math.cos(t), m[1] * Math.sin(t)); }
    }
  }
  return geo(face(b));
}
export const tubeGeo = (x0, x1, ri, ro, steps) => lathe([[x0, ri], [x1, ri], [x1, ro], [x0, ro]], steps);
export const rodGeo = (x0, x1, r, steps = 40, bv = 0) => lathe(bv ? [[x0, 0], [x0, r - bv], [x0 + bv, r], [x1 - bv, r], [x1, r - bv], [x1, 0]] : [[x0, 0], [x0, r], [x1, r], [x1, 0]], steps);
// flat shape in the (radial y, z) plane pushed along x
export function plate(shape, x0, x1, curve = 64, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: curve });
  g.translate(0, 0, bevel); // shape (u, v, along) to world (along, u, v)
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
  return g.toFlat();
}
export const disc = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); return s; };
export const hole = (s, y, z, r) => { const h = new THREE.Path(); h.absarc(y, z, r, 0, TAU, true); s.holes.push(h); return s; };
export const at = (deg, r = 38.1) => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
export function ringPlate(x0, x1, ri, ro, bolts = [], R = 38.1) { const s = hole(disc(ro), 0, 0, ri); for (const [d, r] of bolts) hole(s, ...at(d, R), r); return plate(s, x0, x1, 72); }
export const box = (x, y, z, w, h, d) => new THREE.BoxGeometry(w, h, d).toFlat().translate(x, y, z);
export function merge(list) {
  const p = [], n = []; for (const g of list) { const a = g.attributes.position.array, c = g.attributes.normal.array; for (let i = 0; i < a.length; i++) { p.push(a[i]); n.push(c[i]); } }
  return geo({ p, n });
}
// the two flat faces a wedge cut leaves: polygons in (x, r); the vertex shader swings them to the cut angles
export function capGeo(polys) {
  const p = [], n = [];
  for (const side of [0, 1]) for (const poly of polys) {
    const f = THREE.ShapeUtils.triangulateShape(poly.map(([x, r]) => new THREE.Vector2(x, r)), []);
    for (const t of f) for (const i of t) { p.push(poly[i][0], poly[i][1], side); n.push(0, 0, 1); }
  }
  return geo({ p, n });
}
export const rect = (x0, x1, ri, ro) => [[x0, ri], [x1, ri], [x1, ro], [x0, ro]];

const rr = (x0, z0, x1, z1, r) => { const s = new THREE.Shape(); s.moveTo(x0 + r, z0); s.lineTo(x1 - r, z0); s.absarc(x1 - r, z0 + r, r, -Math.PI / 2, 0); s.lineTo(x1, z1 - r); s.absarc(x1 - r, z1 - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, z1); s.absarc(x0 + r, z1 - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, z0 + r); s.absarc(x0 + r, z0 + r, r, Math.PI, 1.5 * Math.PI); return s; };
export const slab = (x0, z0, x1, z1, r, y0, y1, bevel = 0, holes = []) => {
  const s = rr(x0, z0, x1, z1, r); for (const [a, b, q] of holes) { const h = new THREE.Path(); h.absarc(a, b, q, 0, TAU, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 10 }).toFlat();
  g.translate(0, 0, bevel).applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, -1, y1, 0, 1, 0, 0, 0, 0, 0, 1)); return g; };
export const up = (x, z, y0, y1, r, st = 32, bv = 0) => rodGeo(y0, y1, r, st, bv).applyMatrix4(new THREE.Matrix4().set(0, 1, 0, x, 1, 0, 0, 0, 0, 0, -1, z, 0, 0, 0, 1));

// round cord along points; reused in place when it moves. uv.x carries the length in mm so current can run along a wire
export function sweep(pts, r, sides = 8, g = null) {
  const n = pts.length, tris = (n - 1) * sides * 6; let pos, nor, uv;
  if (!g) { g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(tris * 3), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(tris * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(tris * 2), 2)); }
  pos = g.attributes.position.array; nor = g.attributes.normal.array; uv = g.attributes.uv.array;
  const T = new THREE.Vector3(), N = new THREE.Vector3(0.3, 0.9, 0.31), B = new THREE.Vector3(), rings = []; let len = 0;
  for (let i = 0; i < n; i++) { T.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-6) N.set(T.y, -T.x, 0.01); N.normalize(); B.crossVectors(T, N); if (i) len += pts[i].distanceTo(pts[i - 1]);
    const q = []; for (let k = 0; k <= sides; k++) { const a = (k / sides) * TAU, c = Math.cos(a), s = Math.sin(a); q.push([N.x * c + B.x * s, N.y * c + B.y * s, N.z * c + B.z * s]); } rings.push([pts[i], q, len]); }
  let i = 0, j = 0; for (let a = 0; a < n - 1; a++) for (let k = 0; k < sides; k++) for (const [e, f] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const [P, q, L] = rings[a + e], m = q[k + f]; pos[i] = P.x + m[0] * r; nor[i++] = m[0]; pos[i] = P.y + m[1] * r; nor[i++] = m[1]; pos[i] = P.z + m[2] * r; nor[i++] = m[2]; uv[j++] = L; uv[j++] = 0; }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.uv.needsUpdate = true; g.boundingSphere = null; return g;
}
export const curve = (list, n = 40) => new THREE.CatmullRomCurve3(list.map((p) => new THREE.Vector3(...p)), false, "centripetal").getPoints(n);
