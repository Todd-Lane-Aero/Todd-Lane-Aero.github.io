// work/rocket/engine.js
import * as THREE5 from "./three.module.min.js";

// work/rocket/model.js
import * as THREE4 from "./three.module.min.js";
import { TAU as TAU3, rad as rad3, lathe as lathe3, tubeGeo as tubeGeo3, rodGeo as rodGeo3, plate as plate3, disc as disc3, hole as hole3, box as box3, merge as merge3, rect as rect2, slab as slab3, up as up3, sweep as sweep3, curve as curve3, geo as geo2 } from "./kit.js";

// work/rocket/core.js
import * as THREE from "./three.module.min.js";
import { capGeo } from "./kit.js";
var root = new THREE.Group();
var G = { root };
var parts = [];
var group = (n, parent) => {
  const g = G[n] = new THREE.Group();
  (parent ? G[parent] : root).add(g);
  return g;
};
var nextId = 1;
function add(g, name, geometry, color, { kind = 0, cut: cut2, polys, pick: pick2 = true, map, axis = [1, 0, 0], slot, holes, rect: rect3, twoSided = false, len, gap } = {}) {
  const p = { name, group: g, id: 1 + nextId++ * 37 % 254, color: new THREE.Color(color), kind, pick: pick2, map, axis, slot, holes, rect: rect3, twoSided, len, gap, cut: cut2, meshes: [] };
  const m = new THREE.Mesh(geometry);
  m.userData.part = p;
  m.frustumCulled = false;
  G[g].add(m);
  p.meshes.push(m);
  p.mesh = m;
  if (polys) {
    const c = new THREE.Mesh(capGeo(polys));
    c.userData = { part: p, cap: true };
    c.frustumCulled = false;
    G[g].add(c);
    p.meshes.push(c);
  }
  parts.push(p);
  return p;
}
var metal = { kind: 3 };
var quiet = { kind: 7, pick: false };
var print = { kind: 12 };
var host = document.querySelector('[data-model="tvc-rocket"]');
var el = (n) => host.querySelector(`[data-m3="${n}"]`);

// work/rocket/parts.js
import * as THREE2 from "./three.module.min.js";
import { TAU, rad, lathe, tubeGeo, rodGeo, plate, disc, hole, box, merge, rect, slab, up, sweep, curve, geo } from "./kit.js";
var C = { kraft: 14462582, case: 14203276, powder: 3947325, clay: 12166538, inner: 15300922, outer: 4163273, fixed: 8555929, servo: 3356735, horn: 15921126, birch: 15780239, pine: 14925189, dark: 5659748, black: 3356220, steel: 12896460, brass: 14859866, gold: 15122514, glue: 1419162, base: 15329507, base2: 13947853, felt: 7831690, white: 16052972, cream: 15986658, pcb: 2964036, green: 3116891, red: 14235435, wire: 3093048, blue: 3504068, yellow: 15712303, orange: 15764012, brown: 8079916, lipo: 5013432, mat: 6258566, jst: 6119526, cord: 15913547, cloth: 11121514, body: 15133421, nose: 15300922 };
var lab = (rows, w, h, bg, fg, k = 22) => {
  const cv = document.createElement("canvas");
  cv.width = Math.round(w * k);
  cv.height = Math.round(h * k);
  const c = cv.getContext("2d");
  c.fillStyle = bg;
  c.fillRect(0, 0, cv.width, cv.height);
  c.textBaseline = "middle";
  for (const [t3, x, y, px, al = "center", col = fg, wt = 600] of rows) {
    c.fillStyle = col;
    if (t3 === "#") {
      c.fillRect(x * k, y * k, px * k, al * k);
      continue;
    }
    c.textAlign = al;
    c.font = `${wt} ${px * k}px ui-sans-serif,system-ui,Arial,sans-serif`;
    c.fillText(t3, x * k, y * k);
  }
  const t2 = new THREE2.CanvasTexture(cv);
  t2.anisotropy = 8;
  return t2;
};
var hex = (x0, x1, r, y = 0, z = 0) => plate(new THREE2.Shape(Array.from({ length: 6 }, (_, i) => new THREE2.Vector2(r * Math.cos(i * TAU / 6), r * Math.sin(i * TAU / 6)))), x0, x1).translate(0, y, z);
var thread = (x0, x1, r, st = 22) => {
  const p = [[x0, 0]];
  for (let x = x0; x < x1 - 0.6; x += 1.3) p.push([x, r], [x + 0.65, r - 0.42]);
  p.push([x1, r - 0.3], [x1, 0]);
  return lathe(p, st);
};
var lenOf = (p) => p.reduce((a, q, i) => i ? a + q.distanceTo(p[i - 1]) : 0, 0);
var wire = (g, name, pts2, c, r = 0.8, o = {}) => add(g, name, sweep(pts2, r, 8), c, { kind: 10, len: lenOf(pts2), ...o });
var ribbon = (g, name, L, cols, off, r = 0.55, o = {}, k = 60) => cols.map((c, i) => {
  const d = (i - (cols.length - 1) / 2) * r * 2.1;
  return wire(g, name, curve(L.map((p) => p.map((v, j) => v + off[j] * d)), k), c, r, o);
});
var grow = (list, u) => {
  for (const p of list) {
    p.off = u <= 1e-3;
    p.rev = u >= 1 ? 1e6 : u * p.len;
  }
};
var MOT = { L: 114, r: 14.5 };
function motor(g, x0, key, { up: nu = false, turn = 0 } = {}) {
  const x1 = x0 + MOT.L, cut2 = key && { key, from: 8, sweep: 144 }, P = (q) => ({ cut: cut2, polys: [q] }), nz = [[x1 - 15, 0.01], [x1 - 15, 12.2], [x1 - 1.2, 12.2], [x1 - 1.2, 6.4], [x1 - 8, 2.3], [x1 - 13, 2.3], [x1 - 13, 0.01]];
  add(g, "F15-0 motor: paper case", tubeGeo(x0, x1, 12.2, 14.42, 96), C.case, { kind: 2, ...P(rect(x0, x1, 12.2, 14.42)) });
  add(g, "F15-0 motor: black powder", lathe([[x0 + 23, 0.01], [x0 + 23, 12.15], [x1 - 15, 12.15], [x1 - 15, 0.01]], 72), C.powder, { kind: 11, ...P([[x0 + 23, 0.01], [x0 + 23, 12.15], [x1 - 15, 12.15], [x1 - 15, 0.01]]) });
  add(g, "F15-0 motor: clay nozzle", lathe(nz, 72), C.clay, { kind: 11, ...P(nz) });
  const cy = new THREE2.CylinderGeometry(14.5, 14.5, 78, 96, 1, true).toFlat().rotateY(rad(turn)).applyMatrix4(nu ? new THREE2.Matrix4().set(0, 1, 0, x0 + 66, 1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1) : new THREE2.Matrix4().set(0, -1, 0, x0 + 66, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), w = TAU * 14.5, t2 = [0, 1].map((q, i) => ["#", 0, i ? 71 : 0, w, 7, "#3a3f47"]);
  for (const x of [w * 0.02, w * 0.52]) t2.push(["F15-0", x + 20, 28, 13, "center", "#23262b", 800], ["29 x 114 mm", x + 20, 42, 5.4, "center", "#23262b"], ["49.6 N·s   3.45 s", x + 20, 50.5, 4.8, "center", "#23262b"]);
  add(g, "F15-0 motor (Estes, 29 x 114 mm)", cy, 15986920, { kind: 9, cut: cut2, map: lab(t2, w, 78, "#ffffff", "#23262b", 12) });
}
var F15 = [[0, 0], [0.148, 7.64], [0.228, 12.25], [0.294, 16.39], [0.353, 20.21], [0.382, 22.76], [0.419, 25.26], [0.477, 23.07], [0.52, 20.85], [0.593, 19.09], [0.688, 17.5], [0.855, 16.23], [1.037, 15.43], [1.205, 14.95], [1.423, 14.63], [1.452, 15.74], [1.503, 14.79], [1.736, 14.62], [1.955, 14.3], [2.21, 14.14], [2.494, 13.82], [2.763, 13.34], [3.12, 13.33], [3.382, 13.01], [3.404, 9.35], [3.418, 4.9], [3.45, 0]];
var thrust = (s) => {
  if (s <= 0 || s >= 3.45) return 0;
  const i = F15.findIndex(([a2]) => a2 >= s), [a, v] = F15[i - 1], [b, w] = F15[i];
  return v + (w - v) * (s - a) / (b - a);
};
var SV = { back: 22.8 - 6, front: 6, w: 6.1, h: 26.5 };
function servo(g, tag) {
  const N2 = `MG90D servo ${tag}`, b = (x0, x1, y0, y1, z0, z1, r = 0) => box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  add(g, N2, merge([b(-16.8, 6, -6.1, 6.1, -26.5, -22.4), b(-16.8, 6, -6.1, 6.1, -9.8, -4)]), C.servo);
  add(g, N2, b(-16.75, 5.95, -6.05, 6.05, -22.4, -9.8), 4014923);
  const ear = new THREE2.Shape();
  ear.moveTo(-21.5, -6.05);
  ear.lineTo(10.7, -6.05);
  ear.lineTo(10.7, 6.05);
  ear.lineTo(-21.5, 6.05);
  ear.closePath();
  for (const x of [8.4, -19.2]) hole(ear, x, 0, 1.1);
  add(g, N2, new THREE2.ExtrudeGeometry(ear, { depth: 2.4, bevelEnabled: false, curveSegments: 12 }).toFlat().translate(0, 0, -7), C.servo);
  const cz = (r, z0, z1, x = 0, st = 36, bv = 0.3) => rodGeo(z0, z1, r, st, bv).rotateY(-Math.PI / 2).translate(x, 0, 0);
  add(g, N2, merge([cz(5.9, -4, 0), cz(2.9, -4, -0.6, -7.2, 24)]), C.servo);
  add(g, N2 + ": metal output gear", cz(2.4, 0, 2.9, 0, 24, 0.2), C.brass, metal);
  add(g, N2, new THREE2.PlaneGeometry(19, 9.4).toFlat().rotateX(Math.PI / 2).rotateY(0).translate(-5.4, -6.16, -16), 16777215, { kind: 9, map: lab([["MG90D", 9.5, 3.6, 4.2, "center", "#fff", 800], ["metal gear", 9.5, 7.2, 2.2, "center", "#d8dde2"]], 19, 9.4, "#2c6fb3", "#fff") });
  add(g, N2, new THREE2.PlaneGeometry(19, 9.4).toFlat().rotateX(-Math.PI / 2).rotateZ(0).translate(-5.4, 6.16, -16), 16777215, { kind: 9, map: lab([["MG90D", 9.5, 3.6, 4.2, "center", "#fff", 800], ["metal gear", 9.5, 7.2, 2.2, "center", "#d8dde2"]], 19, 9.4, "#2c6fb3", "#fff") });
  add(g, N2, b(-18.4, -16.8, -2.6, 2.6, -25.6, -23.4), C.black);
}
function horn(g, tag) {
  const s = new THREE2.Shape();
  s.absarc(0, 0, 3.7, Math.PI, TAU, false);
  s.absarc(0, 11, 2.3, 0, Math.PI, false);
  s.closePath();
  for (const y of [6.4, 8.2, 10]) hole(s, 0, y, 0.72);
  add(g, "Servo horn " + tag, new THREE2.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false, curveSegments: 18 }).toFlat().translate(0, 0, 0.7), C.horn);
  add(g, "Horn screw", merge([rodGeo(2.4, 3.8, 2, 22, 0.4).rotateY(-Math.PI / 2)]), C.steel, metal);
  add(g, "Horn screw", box(0, 0, 3.82, 2.6, 0.5, 0.1), C.dark);
}
var GM = { in: [14.7, 18.7, 15], out: [20.7, 24.7, 6], fix: [26.7, 30.7, 6], arm: 25, horn: 10, rod: 22, T1: [-17, 25, 4.4], T2: [-14, -4.4, 25], S1: [-39, 15, 3], S2: [-36, -3, 15], front: -13, exit: 101 - 1.2 };
var ringP = (r0, r1, h, b = 0.5) => [[-h, r0 + b], [-h + b, r0], [h - b, r0], [h, r0 + b], [h, r1 - b], [h - b, r1], [-h + b, r1], [-h, r1 - b]];
function gimbal(parent, { cutKey = "gcut", mcut, withMotor = true, label: label2 } = {}) {
  group("gim", parent);
  for (const n of ["fix", "outer", "pinB", "sv1", "sv2", "rodk1", "rodk2"]) group(n, "gim");
  group("inner", "outer");
  group("pinA", "outer");
  group("mot", "inner");
  group("horn1", "sv1");
  group("horn2", "sv2");
  const cut2 = { key: cutKey, from: 100, sweep: 150 };
  const I = [[-15, 11.5], [-13, 11.5], [-13, 14.7], [15, 14.7], [15, 18.2], [14.5, 18.7], [-14.5, 18.7], [-15, 18.2]];
  add("inner", "Inner ring, holds the motor", lathe(I, 120), C.inner, { ...print, cut: cut2, polys: [I], holes: [[0, 90, 1.6], [0, 270, 1.6]] });
  const t1 = new THREE2.Shape();
  t1.moveTo(-9.4, 17.6);
  t1.lineTo(-9.4, 18.6);
  t1.lineTo(-13.5, 24.4);
  t1.absarc(-17, 25, 3.5, 0, Math.PI, false);
  t1.lineTo(-19.4, 21.5);
  t1.lineTo(-15, 17.6);
  t1.closePath();
  hole(t1, -17, 25, 0.75);
  const ex = (s, z0, z1) => new THREE2.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 16 }).toFlat().translate(0, 0, z0);
  add("inner", "Tab on the inner ring", ex(t1, 3.4, 5.4), C.inner, print);
  add("outer", "Outer ring", lathe(ringP(...GM.out), 132), C.outer, { ...print, cut: cut2, polys: [ringP(...GM.out)], holes: [[0, 90, 1.45], [0, 270, 1.45], [0, 0, 1.6], [0, 180, 1.6]] });
  const t2 = new THREE2.Shape();
  t2.moveTo(-5.4, 20.6);
  t2.lineTo(-5.4, 24);
  t2.lineTo(-10.4, 26);
  t2.absarc(-14, 25, 3.5, 0.2, Math.PI, false);
  t2.lineTo(-16.6, 22.4);
  t2.lineTo(-12.4, 20.6);
  t2.closePath();
  hole(t2, -14, 25, 0.75);
  add("outer", "Tab on the outer ring", ex(t2, 3.4, 5.4).applyMatrix4(new THREE2.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1)), C.outer, print);
  add("fix", "Fixed ring", lathe(ringP(...GM.fix), 144), C.fixed, { ...print, cut: cut2, polys: [ringP(...GM.fix)], holes: [[0, 0, 1.45], [0, 180, 1.45]] });
  const br = (sx) => {
    const s = new THREE2.Shape(), w0 = 6.4, w1 = 29;
    s.moveTo(-3, 25.4);
    s.lineTo(-3, w1);
    s.lineTo(sx - 23.4, w1);
    s.lineTo(sx - 23.4, w0);
    s.lineTo(sx + 12.6, w0);
    s.lineTo(sx + 12.6, 21.8);
    s.quadraticCurveTo(sx + 13, 25.4, sx + 17, 25.4);
    s.closePath();
    const h = new THREE2.Path();
    h.moveTo(sx - 17.1, 8.7);
    h.lineTo(sx - 17.1, 21.3);
    h.lineTo(sx + 6.3, 21.3);
    h.lineTo(sx + 6.3, 8.7);
    h.closePath();
    s.holes.push(h);
    return s;
  };
  add("fix", "Servo bracket, printed with the fixed ring", ex(br(-39), -7, -4), C.fixed, print);
  add("fix", "Servo bracket, printed with the fixed ring", ex(br(-36), -10, -7).applyMatrix4(new THREE2.Matrix4().set(1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1)), C.fixed, print);
  const pin = (g, name, r0, ax) => {
    const L = [];
    for (const s of [1, -1]) L.push(rodGeo(r0, r0 + 10, 1.5, 28, 0.35).applyMatrix4(ax === "z" ? new THREE2.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, s, 0, 0, 0, 0, 0, 0, 1) : new THREE2.Matrix4().set(0, 1, 0, 0, s, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)));
    return L.map((q, i) => {
      const n = g + (i ? "b" : "a");
      group(n, g);
      add(n, name, q, C.steel, { ...metal, twoSided: true });
      return n;
    });
  };
  pin("pinA", "Steel pin (3 x 10 mm)", 14.7, "z");
  pin("pinB", "Steel pin (3 x 10 mm)", 20.7, "y");
  G.sv1.position.set(...GM.S1);
  G.sv2.position.set(...GM.S2);
  G.sv2.rotation.x = Math.PI / 2;
  servo("sv1", "1");
  servo("sv2", "2");
  horn("horn1", "1");
  horn("horn2", "2");
  const scr = (g) => add(g, "Servo screws (M2)", merge([8.4, -19.2].map((x) => rodGeo(-4.6, -3.1, 1.9, 20, 0.4).rotateY(-Math.PI / 2).translate(x, 0, 0))), C.steel, metal);
  group("scr1", "sv1");
  group("scr2", "sv2");
  scr("scr1");
  scr("scr2");
  const zb = (s) => curve([[0, 0, -1.9 * s], [0, 0, 0.6 * s], [-0.5, 0, 1.9 * s], [-2, 0, 2.4 * s], [-20, 0, 2.4 * s], [-21.5, 0, 1.9 * s], [-22, 0, 0.6 * s], [-22, 0, -1.9 * s]], 60);
  add("rodk1", "Pushrod 1 (music wire, 0.047 in)", sweep(zb(1), 0.62, 10), C.steel, metal);
  add("rodk2", "Pushrod 2 (music wire, 0.047 in)", sweep(zb(1).map((p) => new THREE2.Vector3(p.x, -p.z, p.y)), 0.62, 10), C.steel, metal);
  if (withMotor) motor("mot", GM.front, mcut, label2);
}
var v1 = new THREE2.Vector3();
var v2 = new THREE2.Vector3();
var qa = new THREE2.Quaternion();
var LX = new THREE2.Vector3(-1, 0, 0);
var Y = new THREE2.Vector3(0, 1, 0);
var Z = new THREE2.Vector3(0, 0, 1);
var spin = (p, ax, d) => p.applyAxisAngle(ax, rad(d));
var solve = (tab, s, w) => {
  let lo = -1.3, hi = 1.3;
  const f = (th) => Math.hypot(s[0] - 10 * Math.sin(th) - tab[0], w + 10 * Math.cos(th) - tab[1], tab[2]) - GM.rod;
  const inc = f(1) > f(-1);
  for (let i = 0; i < 44; i++) {
    const m = (lo + hi) / 2;
    if (f(m) > 0 === inc) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
};
function link(a, b) {
  const p1 = spin(spin(v1.set(...GM.T1), Z, a), Y, b), h1 = solve([p1.x, p1.y, p1.z - 4.4], GM.S1, GM.S1[1]), p2 = spin(v2.set(...GM.T2), Y, b), h2 = solve([p2.x, p2.z, p2.y + 4.4], GM.S2, GM.S2[2]);
  return { h1, h2, p1: p1.clone(), p2: p2.clone(), e1: new THREE2.Vector3(GM.S1[0] - 10 * Math.sin(h1), GM.S1[1] + 10 * Math.cos(h1), 4.4), e2: new THREE2.Vector3(GM.S2[0] - 10 * Math.sin(h2), -4.4, GM.S2[2] + 10 * Math.cos(h2)) };
}
function steer(a, b) {
  const L = link(a, b);
  G.outer.rotation.y = rad(b);
  G.inner.rotation.z = rad(a);
  G.horn1.rotation.z = L.h1;
  G.horn2.rotation.z = L.h2;
  for (const [g, p, e] of [["rodk1", L.p1, L.e1], ["rodk2", L.p2, L.e2]]) {
    G[g].position.copy(p);
    G[g].quaternion.copy(qa.setFromUnitVectors(LX, e.clone().sub(p).normalize()));
  }
  return L;
}
var deg = (r) => r * 180 / Math.PI;
var face = (g, h0 = 0) => {
  const api = {
    g,
    h0,
    geo: (n, q, c, o) => add(g, n, q, c, o),
    box: (n, x, h, w, L, T, D, c, o) => add(g, n, box(x, h0 + h + T / 2, w, L, T, D), c, o),
    many: (n, list, c, o) => add(g, n, merge(list.map(([x, h, w, L, T, D]) => box(x, h0 + h + T / 2, w, L, T, D))), c, o),
    pegs: (n, list, c, o, seg = 22) => add(g, n, merge(list.map(([x, w, a, b, r]) => up(x, w, h0 + a, h0 + b, r, seg, 0))), c, o),
    text: (n, x, h, w, L, D, map) => add(g, n, new THREE2.PlaneGeometry(L, D).toFlat().rotateX(-Math.PI / 2).translate(x, h0 + h, w), 16777215, { kind: 9, map }),
    pcb: (n, x, w, L, D, c, r, holes, h, bv = 0) => add(g, n, slab(x - L / 2, w - D / 2, x + L / 2, w + D / 2, r, h0 + h, h0 + h + 1.6, bv, holes), c),
    ring: (n, list, c) => add(g, n, merge(list.map(([x, w, r0, r1, h]) => lathe([[0, r0], [0.14, r0], [0.14, r1], [0, r1]], 28).applyMatrix4(new THREE2.Matrix4().set(0, 1, 0, x, 1, 0, 0, h0 + h, 0, 0, -1, w, 0, 0, 0, 1)))), c, metal),
    pts: (L, k = 60) => curve(L.map(([x, h, w]) => [x, h0 + h, w]), k)
  };
  return api;
};
var FE = "Feather RP2040 Adalogger";
var BM = "BMP580, air pressure for height";
var LS = "LSM6DSO32, gyro and accelerometer";
var T0 = 6.6;
var feaHoles = (x, w) => [[x - 23.45, w - 8.9], [x - 23.45, w + 8.9], [x + 23.45, w - 8.9], [x + 23.45, w + 8.9]];
function feather(f, x, w, T = T0) {
  const X = (d) => x - 26.05 + d, t2 = T, H4 = feaHoles(x, w);
  f.pcb(FE, x, w, 52.1, 23, C.pcb, 2.6, H4.map(([a, b]) => [a, b, 1.3]), T - 1.6);
  f.ring(FE, H4.map(([a, b]) => [a, b, 1.35, 2.3, t2]), C.gold);
  f.box(FE + ": USB-C port", X(2.7), t2, w, 7.6, 3.2, 9, C.steel, metal);
  f.box(FE + ": chip", X(22.7), t2, w - 1.4, 7, 0.9, 7, C.black);
  f.box(FE, X(28.6), t2, w + 5.6, 4.6, 0.8, 4, C.black);
  f.box(FE + ": battery plug", X(10.6), t2, w + 7.6, 7.9, 5.6, 7.6, C.jst);
  f.many(FE + ": Reset and Boot buttons", [[X(10), t2, w - 6.2, 4, 1.2, 3], [X(16.4), t2, w - 6.2, 4, 1.2, 3]], C.steel, metal);
  f.pegs(FE + ": Reset and Boot buttons", [[X(10), w - 6.2, t2 + 1.2, t2 + 1.9, 1.1], [X(16.4), w - 6.2, t2 + 1.2, t2 + 1.9, 1.1]], C.black);
  f.box("Micro SD card slot", X(43.4), t2, w, 14.6, 1.7, 14.4, C.steel, metal);
  f.box("Micro SD card", X(50.6), t2 + 0.5, w, 6, 0.75, 11, C.black);
  f.box(FE + ": sensor plug", X(32.2), t2, w + 5, 3, 4.2, 6, C.cream);
  const pin = [];
  for (let i = 0; i < 16; i++) pin.push([X(7.6 + i * 2.54), w - 10.2, 0.45, 1, t2]);
  for (let i = 0; i < 12; i++) pin.push([X(17.8 + i * 2.54), w + 10.2, 0.45, 1, t2]);
  f.ring(FE, pin, C.gold);
  f.many(FE, [[X(14), t2, w + 1.6, 2, 0.9, 1.3], [X(27.6), t2, w - 5, 1.3, 0.8, 2], [X(29.6), t2, w + 0.4, 1.6, 0.9, 1]], 12159578);
  f.text(FE, X(30), t2 + 0.06, w - 5.4, 9.4, 3.4, lab([["Feather", 4.7, 1.1, 1.5], ["RP2040", 4.7, 2.6, 1.3]], 9.4, 3.4, "#2d3a44", "#eef3f5"));
  const led = f.box("Light: code is running", X(33.6), t2, w - 1.6, 1.5, 0.7, 1.5, 4841597, { kind: 14 });
  return { X, led, qt: [X(32.2), t2 + 4.4, w + 5], pinT: (i) => [X(7.6 + i * 2.54), t2, w - 10.2], pinB: (i) => [X(17.8 + i * 2.54), t2, w + 10.2] };
}
var senHoles = (x, w) => [[x - 10.2, w - 6.3], [x + 10.2, w - 6.3]];
function sensor(f, kind, x, w, T = T0) {
  const [name, txt, k] = kind === "bmp" ? [BM, "BMP580", 8] : [LS, "LSM6DSO32", 9], t2 = T, h = senHoles(x, w);
  f.pcb(name, x, w, 25.6, 17.8, C.pcb, 2.6, h.map(([a, b]) => [a, b, 1.35]), T - 1.6);
  f.ring(name, h.map(([a, b]) => [a, b, 1.4, 2.4, t2]), C.gold);
  f.many(name + ": sensor plugs", [[x - 10.7, t2, w + 0.6, 4.2, 3, 6], [x + 10.7, t2, w + 0.6, 4.2, 3, 6]], C.cream);
  kind === "bmp" ? (f.box(name, x, t2, w + 0.4, 2.4, 0.9, 2.4, C.steel, metal), f.pegs(name, [[x + 0.6, w - 0.2, t2 + 0.9, t2 + 0.95, 0.25]], C.black)) : f.box(name, x, t2, w + 0.6, 3, 0.9, 2.6, C.black);
  f.many(name, [[x - 5, t2, w - 0.4, 2.4, 0.9, 1.6], [x + 5, t2, w + 2, 1.6, 0.7, 1.6]], C.black);
  f.many(name, [[x - 5.4, t2, w + 3.2, 1.6, 0.9, 1], [x + 3, t2, w - 2.4, 1.2, 0.7, 1.8]], 12159578);
  f.ring(name, Array.from({ length: k }, (_, i) => [x - (k - 1) / 2 * 2.4 + i * 2.4, w + 7.2, 0.45, 0.95, t2]), C.gold);
  f.text(name, x, t2 + 0.06, w - 5.2, 13.4, 2.8, lab([[txt, 6.7, 1.5, 2.2]], 13.4, 2.8, "#2d3a44", "#eef3f5"));
  return { l: [x - 14.6, t2 + 1.6, w + 0.6], r: [x + 14.6, t2 + 1.6, w + 0.6] };
}
var QT = [C.wire, C.red, C.blue, C.yellow];
var posts = (f, list, h = 5, r = 2.4) => f.pegs("Plastic post (5 mm)", list.map(([a, b]) => [a, b, 0, h, r]), C.white, {}, 6);
var boardScrews = (f, list, t2 = T0) => f.pegs("Board screw (M2.5)", list.flatMap(([a, b]) => [[a, b, t2, t2 + 1.7, 2.1]]), C.steel, metal);
function gimbalFits() {
  const out = [], ck = (n, v, ok = v > 0) => out.push({ n, ok, v: +v.toFixed(2) });
  let io = 9, of = 9, tab = 9, maxH = 0, tabS = 9;
  const p = new THREE2.Vector3();
  for (let a = -5; a <= 5; a += 1) for (let b = -5; b <= 5; b += 1) {
    for (let k = 0; k < 72; k++) {
      const th = k / 72 * TAU;
      for (const x of [-6, -3, 0, 3, 6]) {
        p.set(x / Math.cos(rad(a * Math.cos(th))), 18.7 * Math.cos(th), 18.7 * Math.sin(th));
        spin(p, Z, a);
        if (Math.abs(p.x) <= 6.4) io = Math.min(io, 20.7 - Math.hypot(p.y, p.z));
        p.set(x, 24.7 * Math.cos(th), 24.7 * Math.sin(th));
        spin(p, Y, b);
        of = Math.min(of, 26.7 - Math.hypot(p.y, p.z));
      }
    }
    p.set(-9.4, 22, 4.4);
    spin(p, Z, a);
    tab = Math.min(tab, -6 - p.x);
    p.set(-20.5, 25, 4.4);
    spin(spin(p, Z, a), Y, b);
    tabS = Math.min(tabS, p.x + 28.3);
    const L = link(a, b);
    maxH = Math.max(maxH, Math.abs(deg(L.h1)), Math.abs(deg(L.h2)));
  }
  ck("inner ring clears outer ring at 5 deg", io);
  ck("outer ring clears fixed ring at 5 deg", of);
  ck("inner tab clears outer ring", tab);
  ck("inner tab clears servo 1", tabS);
  ck("horns stay under 45 deg", 45 - maxH);
  ck("servos fit a 71.4 mm bore", 35.7 - Math.hypot(23.5, 21.1));
  ck("brackets fit a 71.4 mm bore", 35.7 - Math.hypot(29, 10));
  ck("servo 1 clears servo 2", 8.9 - 3);
  const L5 = link(5, 0);
  out.push({ n: "horn turn for 5 deg of tilt", ok: true, v: +deg(L5.h1).toFixed(1) });
  return out;
}

// work/rocket/flight.js
var FL = (() => {
  const dt = 0.01, A = Math.PI * 0.037 ** 2, Cd = 0.6, P = [];
  let y = 0, v = 0, t2 = 0, imp = 0, apo = null, land = null;
  for (; t2 < 90; t2 += dt) {
    const T = thrust(t2);
    imp += T * dt;
    const m = 0.48 - 0.06 * Math.min(1, imp / 49.6);
    let a = (T - 0.5 * 1.2 * Cd * A * v * Math.abs(v)) / m - 9.81;
    if (y <= 0 && a < 0 && v <= 0) a = 0;
    if (apo !== null) {
      const vt = -5;
      v += (vt - v) * Math.min(1, dt * 2.2);
    } else v += a * dt;
    y = Math.max(0, y + v * dt);
    P.push([t2, y, v, a]);
    if (apo === null && t2 > 3 && v <= 0) apo = t2;
    if (apo !== null && y <= 0) {
      land = t2;
      break;
    }
  }
  const top = Math.max(...P.map((p) => p[1])), vmax = Math.max(...P.map((p) => p[2]));
  return { P, apo, land, top, vmax, at: (s) => P[Math.max(0, Math.min(P.length - 1, Math.round(s / dt)))] };
})();

// work/rocket/sled.js
import * as THREE3 from "./three.module.min.js";
import { TAU as TAU2, rad as rad2, lathe as lathe2, tubeGeo as tubeGeo2, rodGeo as rodGeo2, plate as plate2, disc as disc2, hole as hole2, box as box2, merge as merge2, slab as slab2, up as up2, sweep as sweep2, curve as curve2 } from "./kit.js";
var RZ = 30;
var RY = -2;
function buildSled(item, grp, ends = true) {
  const SX = 70;
  grp("sled");
  {
    const holes = [...feaHoles(-41, 11), ...senHoles(1.5, 11), ...senHoles(31, 11), ...[[17.5, -20.8], [17.5, -3.2], [60.5, -20.8], [60.5, -3.2]]].map(([a, b]) => [a, b, 1.05]);
    add("sled", "Printed sled", slab2(-SX, -26, SX, 26, 2, -3, 0, 0.4, holes), 12174283, { ...print, axis: [0, 0, 1] });
    for (const z of [-RZ, RZ]) add("sled", "Sleeve, slides on the rod", tubeGeo2(-SX, SX, 2.7, 4.9, 48).translate(0, RY, z), 12174283, print);
    add("sled", "Printed sled", merge2([-1, 1].map((s) => box2(0, -1.7, s * 26.2, 2 * SX - 6, 2.4, 2))), 12174283, { ...print, axis: [0, 0, 1] });
  }
  grp("rods");
  for (const z of [-RZ, RZ]) {
    add("rods", "Threaded rod (M5)", thread(-92, 92, 2.45).translate(0, RY, z), C.steel, metal);
    for (const s of [-1, 1]) add("rods", "Nut and washer", merge2([hex(s > 0 ? 71.6 : -76, s > 0 ? 76 : -71.6, 4.7, RY, z), rodGeo2(s > 0 ? 70.2 : -71.5, s > 0 ? 71.5 : -70.2, 5.6, 30).translate(0, RY, z)]), C.steel, metal);
  }
  const allHoles = [...feaHoles(-41, 11), ...senHoles(1.5, 11), ...senHoles(31, 11), ...[[17.5, -20.8], [17.5, -3.2], [60.5, -20.8], [60.5, -3.2]]];
  posts(face(item("posts", [0, 0, 0], [-20, 168, 0], [1.62, 1.95])), allHoles);
  const scr = item("screws", [0, T0, 0], [10, 178, 0], [2.78, 2.96], { lift: 60 });
  boardScrews(face(scr), allHoles.slice(0, 8));
  const scr2 = item("screws2", [0, T0, 0], [60, 176, 0], [5.55, 5.75], { lift: 60 });
  boardScrews(face(scr2), allHoles.slice(8));
  const FEA = feather(face(item("fea", [-41, 5, 11], [-128, 84, 0], [2.15, 2.5])), -41, 11), IMU = sensor(face(item("imu", [1.5, 5, 11], [-82, 84, 0], [2.35, 2.68])), "lsm", 1.5, 11), BAR = sensor(face(item("bar", [31, 5, 11], [-48, 84, 0], [2.48, 2.8])), "bmp", 31, 11);
  {
    const t3 = T0, a = face(item("qt1", [-24, t3 + 2, 14], [-10, 84, 0], [3.1, 3.5])), q = FEA.qt[0];
    a.box("Sensor cable 1 (STEMMA QT)", q, t3 + 3.2, 16, 2.6, 4.4, 5.6, C.cream);
    a.box("Sensor cable 1 (STEMMA QT)", IMU.l[0] + 1.4, t3 + 0.4, 11.6, 3.6, 2.4, 5.4, C.cream);
    ribbon("qt1", "Sensor cable 1 (STEMMA QT)", [[q, t3 + 7.4, 16], [q + 1, t3 + 11.5, 17], [-26, t3 + 13, 19], [-18, t3 + 9, 16.5], [-15.4, t3 + 3, 12.6], [IMU.l[0], t3 + 1.6, 11.6]], QT, [0, 0, 1], 0.48);
    const b = face(item("qt2", [16, t3 + 2, 14], [24, 84, 0], [3.4, 3.8]));
    b.box("Sensor cable 2 (STEMMA QT)", IMU.r[0] - 1.4, t3 + 0.4, 11.6, 3.6, 2.4, 5.4, C.cream);
    b.box("Sensor cable 2 (STEMMA QT)", BAR.l[0] + 1.4, t3 + 0.4, 11.6, 3.6, 2.4, 5.4, C.cream);
    ribbon("qt2", "Sensor cable 2 (STEMMA QT)", [[IMU.r[0], t3 + 1.6, 11.6], [16.4, t3 + 4, 13], [17, t3 + 9, 17], [16.2, t3 + 11, 20], [15.6, t3 + 8.6, 17], [16, t3 + 3.6, 13], [BAR.l[0], t3 + 1.6, 11.6]], QT, [0, 0, 1], 0.48);
  }
  const LI = "2S LiPo battery (7.4 V)", BE = "5 V regulator", lz = -13.5;
  {
    const f = face(item("lipo", [-41, 0, lz], [-122, 128, 0], [4.05, 4.4]));
    f.geo(LI, slab2(-68, lz - 9, -14, lz + 9, 2.4, 0.8, 12.6, 1.2), C.lipo, metal);
    f.text(LI, -36, 12.68, lz, 38, 13, lab([["7.4 V", 11, 6.6, 7.4, "center", "#fff", 800], ["2S LiPo", 28.5, 4.4, 3.6, "center", "#eaf1f8"], ["keep away from fire", 28.5, 9, 1.7, "center", "#eaf1f8"]], 38, 13, "#4c7fb8", "#fff"));
    f.many("Strap", [[-60, 12.6, lz, 6, 0.8, 19.6], [-60, 0, lz - 9.6, 6, 13, 0.8], [-60, 0, lz + 9.6, 6, 13, 0.8]], C.black);
    f.box("Foam tape", -41, 0, lz, 48, 0.8, 15, C.felt);
  }
  {
    const f = face(item("reg", [2, 0, -8.6], [-68, 128, 0], [4.3, 4.6]));
    f.box("Foam tape", 2, 0, -8.6, 15, 1.4, 9, C.felt);
    f.pcb(BE, 2, -8.6, 19, 12, 3108784, 1, [], 1.4);
    f.box(BE, 0.4, 3, -9, 6.4, 3.4, 6.4, C.dark);
    f.box(BE, 6, 3, -6.6, 3, 1.4, 3, C.black);
    f.box(BE, -5, 3, -10.6, 3.2, 2.4, 2.4, 12159578);
    f.pegs(BE, [[-6.2, -4.6], [-6.2, -12.6], [10.2, -4.6], [10.2, -12.6]].map(([a, b]) => [a, b, 3, 3.5, 1]), C.gold, metal, 14);
    f.text(BE, 1, 3.06, -3.8, 10, 2, lab([["5 V OUT", 5, 1, 1.7]], 10, 2, "#2f6fb0", "#fff"));
  }
  const SWN = "Arming switch", sw = [2, -20.4];
  {
    const f = face(item("sw", [sw[0], 0, sw[1]], [-30, 128, 0], [4.5, 4.75]));
    f.box(SWN, sw[0], 0, sw[1], 13, 5.6, 6.6, C.steel, metal);
    f.box(SWN, sw[0], 5.6, sw[1], 9, 0.1, 3, C.black);
  }
  group("nub", "sw");
  add("nub", SWN + ": slider", box2(sw[0], 7.4, sw[1], 3.2, 3.8, 2.6), C.white);
  const PB = "Steer and fire board (perfboard)", px = 39, pz = -12, t2 = T0, MX = 34, MZ = -12.5;
  {
    const f = face(item("perf", [px, 5, pz], [64, 128, 0], [5.05, 5.45]));
    const cv = document.createElement("canvas"), k = 20;
    cv.width = 48 * k;
    cv.height = 22 * k;
    const c = cv.getContext("2d");
    c.fillStyle = "#c9a261";
    c.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 8; j++) {
      c.fillStyle = "#b98238";
      c.beginPath();
      c.arc((2.4 + i * 2.54) * k, (2.1 + j * 2.54) * k, 17, 0, TAU2);
      c.fill();
      c.fillStyle = "#5b4426";
      c.beginPath();
      c.arc((2.4 + i * 2.54) * k, (2.1 + j * 2.54) * k, 9, 0, TAU2);
      c.fill();
    }
    const m = new THREE3.CanvasTexture(cv);
    m.anisotropy = 8;
    f.pcb(PB, px, pz, 48, 22, 13214305, 0.8, allHoles.slice(8).map(([a, b]) => [a, b, 1.3]), t2 - 1.6);
    f.text(PB, px, t2 + 0.05, pz, 47.4, 21.4, m);
    f.box("MOSFET (IRLZ44N): the electric trigger", MX, t2 + 3.4, MZ, 10, 9, 4.4, C.black);
    {
      const s = new THREE3.Shape();
      s.moveTo(-5, 0);
      s.lineTo(5, 0);
      s.lineTo(5, 15.6);
      s.lineTo(-5, 15.6);
      s.closePath();
      hole2(s, 0, 12.4, 1.85);
      add("perf", "MOSFET (IRLZ44N): the electric trigger", new THREE3.ExtrudeGeometry(s, { depth: 1.3, bevelEnabled: false, curveSegments: 18 }).toFlat().translate(MX, t2 + 3.4, MZ - 3.5), C.steel, metal);
    }
    f.many("MOSFET (IRLZ44N): the electric trigger", [-2.54, 0, 2.54].map((d) => [MX + d, 0 + t2 - 1, MZ, 0.9, 4.6, 0.6]), C.steel, metal);
    add("perf", "MOSFET (IRLZ44N): the electric trigger", new THREE3.PlaneGeometry(8.6, 4).toFlat().translate(MX, t2 + 8.6, MZ + 2.26), 16777215, { kind: 9, map: lab([["IRLZ44N", 4.3, 2, 1.9, "center", "#d5dade"]], 8.6, 4, "#33363c", "#d5dade") });
    const res = (n, x, z, bands) => {
      f.geo(n, lathe2([[-4, 0.01], [-4, 1.1], [-3.2, 1.35], [-2, 1.1], [2, 1.1], [3.2, 1.35], [4, 1.1], [4, 0.01]], 26).translate(x, t2 + 1.7, z), 14268810);
      bands.forEach((c2, i) => f.geo(n, tubeGeo2(-2.6 + i * 1.6, -1.8 + i * 1.6, 1, 1.32, 26).translate(x, t2 + 1.7, z), c2));
      f.geo(n, sweep2(curve2([[x - 6.4, t2, z], [x - 6.3, t2 + 1.5, z], [x - 5.6, t2 + 1.7, z], [x - 4, t2 + 1.7, z]], 12), 0.3, 6), C.steel, metal);
      f.geo(n, sweep2(curve2([[x + 6.4, t2, z], [x + 6.3, t2 + 1.5, z], [x + 5.6, t2 + 1.7, z], [x + 4, t2 + 1.7, z]], 12), 0.3, 6), C.steel, metal);
    };
    res("100 Ω resistor, on the trigger wire", 22.4, -9.5, [8079916, 1907999, 8079916, 14264634]);
    res("10 kΩ resistor, keeps it off until told", 22.4, -14.6, [8079916, 1907999, 15764012, 14264634]);
    for (const [n, z] of [["Servo 1 plug spot", -4.4], ["Servo 2 plug spot", -9.4]]) {
      f.box(n, 52, t2, z, 7.8, 2.4, 2.5, C.black);
      f.many(n, [-2.54, 0, 2.54].map((d) => [52 + d, t2 + 2.4, z, 0.64, 6, 0.64]), C.gold, metal);
    }
    const TE = "Screw terminal for the e-match";
    f.box(TE, 54, t2, -18.4, 10.2, 8.6, 7.6, 3899332);
    f.many(TE, [-2.54, 2.54].map((d) => [54 + d, t2 + 1.4, -14.55, 2.8, 3, 0.1]), C.black);
    f.pegs(TE, [-2.54, 2.54].map((d) => [54 + d, -18.8, t2 + 8.6, t2 + 9, 1.7]), C.steel, metal);
    f.many(TE, [-2.54, 2.54].map((d) => [54 + d, t2 + 8.95, -18.8, 2.7, 0.12, 0.45]), C.black);
  }
  let EMW = [], TIP = null;
  const SWR = [C.brown, C.red, C.orange];
  if (ends) {
    for (const [n, z, tr, w] of [["plug1", -4.4, [118, 86, 0], [7.1, 7.45]], ["plug2", -9.4, [118, 100, 0], [7.3, 7.65]]]) {
      const nm = n === "plug1" ? "Servo 1 plug" : "Servo 2 plug", f = face(item(n, [52, t2 + 5, z], tr, w));
      f.box(nm, 52, t2 + 2.6, z, 7.8, 13, 2.6, C.black);
      ribbon(n, nm, [[52, t2 + 15.4, z], [52.4, t2 + 20, z], [58, t2 + 23, z + 1], [70, t2 + 18, z + 2], [84, t2 + 9, z + 3], [104, t2 + 6, z + 3]], SWR, [1, 0.6, 0], 0.62);
    }
    const EM2 = "E-match, lights the ejection charge";
    {
      const f = face(item("ematch", [100, 4, -20], [96, 160, 0], [7.6, 7.95]));
      f.geo(EM2, lathe2([[100, 0.01], [100, 1.3], [104, 1.6], [109, 1.6], [111, 1], [111.4, 0.01]], 26).translate(0, 5, -22), 9059120);
    }
    EMW = [-2.54, 2.54].map((d, i) => wire("ematch", EM2, curve2([[54 + d, t2 + 2.6, -14], [54 + d * 1.2, t2 + 3, -11.4 - i], [63, t2 + 6, -13 - i * 1.4], [72, t2 + 5, -18 - i], [86, 6, -21.4 - i * 0.6], [100, 5, -22 - i * 0.6 + 0.3]], 50), i ? 16178310 : 15319626, 0.62));
    TIP = add("ematch", EM2, new THREE3.SphereGeometry(2.2, 20, 14).toFlat().translate(110.6, 5, -22), 9059120, { kind: 15 });
  }
  grp("wires");
  const W2 = (n, L, c, r = 0.72, k = 50) => wire("wires", n, curve2(L, k), c, r);
  const pw = { bat: [W2("Battery + to the regulator", [[-14, 8, -9.5], [-11, 8.6, -9.4], [-8.4, 6, -11], [-6.2, 3.4, -12.6]], C.red), W2("Battery − to the regulator", [[-14, 7, -6.6], [-11, 7.4, -5.8], [-8.4, 5.4, -4.8], [-6.2, 3.4, -4.6]], C.wire)], arm: [W2("Battery + to the arming switch", [[-14, 7, -17.6], [-11, 7, -18.4], [-7.6, 4, -20], [-4.4, 2.8, -20.4]], C.red)], armed: [W2("Armed power to the fire board", [[8.4, 2.8, -20.4], [11, 3, -20.6], [13.2, 7, -20], [15.4, t2 + 2, -18.4], [19, t2 + 0.4, -17.8]], C.red)], rail: [W2("5 V to the servos", [[10.2, 3.4, -4.6], [12.4, 5, -4.6], [14, t2 + 2, -4.8], [16.5, t2 + 1.6, -5.6], [19, t2 + 0.4, -6.4]], 15759962), W2("Ground, shared by everything", [[10.2, 3.4, -12.6], [12.4, 5, -12.8], [14.4, t2 + 1, -13.2], [16.5, t2 + 1.6, -13.4], [19, t2 + 0.4, -12.4]], C.wire)], usb: [W2("5 V to the Feather", [[10.2, 3.6, -4.6], [9, 9, -4], [2, 11, -2.4], [-12, 12, -1.6], [-19, 11, -1], [-24, t2 + 2, 0.6], FEA.pinT(13)], 15759962, 0.62, 60), W2("Ground, shared by everything", [[10.2, 3.6, -12.6], [10.6, 10, -11], [4, 12.4, -4], [-12, 13.4, -2.4], [-21, 12.4, -1.6], [-29, t2 + 2, 0.4], FEA.pinT(11)], C.wire, 0.62, 60)] };
  const sg = (i, z, c, n, h) => W2(n, [FEA.pinT(i), [FEA.pinT(i)[0] + 0.6, t2 + 5, -0.4], [-10, 8 + h, -1.2], [4, 7.6 + h, 0.4 - h * 0.4], [12, t2 + 3 + h, z + 2], [17, t2 + 2, z], [20.6, t2 + 0.4, z]], c, 0.6, 60);
  const SIG = { s1: sg(15, -4.2, C.orange, "Servo 1 signal", 0), s2: sg(14, -6.6, C.yellow, "Servo 2 signal", 1.2), gate: sg(12, -9.5, C.blue, "Fire signal", 2.4) };
  for (const k of ["s1", "s2"]) W2("Servo signal, on the board", [[20.6, t2 + 0.5, k === "s1" ? -4.2 : -6.6], [30, t2 + 0.7, k === "s1" ? -3.6 : -6.6], [48, t2 + 0.7, k === "s1" ? -3 : -7.6]], k === "s1" ? C.orange : C.yellow, 0.4, 20).on = "sig";
  for (const p of parts) if (p.name === "Servo signal, on the board") p.board = 1;
  return { FEA, pw, SIG, EMW, TIP, SWR };
}

// work/rocket/model.js
var PUFFS = 16;
var FLAME = { size: 0.95, reach: 0.9, diamonds: 0 };
var B = { L: 400, nose: 185, ri: 35.7, ro: 37, piv: 96, sl: 242, plate: [161, 165], bh: [320, 326], cg: 235 };
var cut = { key: "air", from: -24, sweep: 162 };
var AIR = (q, o = {}) => ({ cut, polys: q, ...o });
group("rkt");
group("roll", "rkt");
for (const n of ["tube", "adp", "gimb", "avi", "bhd", "pack", "nose", "lead"]) group(n, "roll");
var armA = Math.atan2(-20.4, 7) * 180 / Math.PI;
var LUG = 200;
var pinA = [152, 332];
add("tube", "Body tube (74 mm)", tubeGeo3(0, B.L, B.ri, B.ro, 132), 15659507, AIR([rect2(0, B.L, B.ri, B.ro)], { kind: 2, holes: [[B.sl + 2, armA, 4], ...pinA.map((d) => [382, d, 1.2]), [300, 150, 2]] }));
for (const [a, b] of [[6, 14], [150, 156]]) add("tube", "Paint stripe", tubeGeo3(a, b, B.ro, B.ro + 0.25, 132), C.nose, { cut });
var LR = B.ro + 4.5;
for (const x of [92, 342]) add("tube", "Launch lug", merge3([tubeGeo3(x, x + 32, 3.6, 4.4, 30)]).translate(0, LR * Math.cos(rad3(LUG)), LR * Math.sin(rad3(LUG))), C.kraft);
{
  const q = [[-6, 30.85], [6, 30.85], [6, 35.1], [5.5, 35.6], [-5.5, 35.6], [-6, 35.1]].map(([x, r]) => [x + B.piv, r]);
  add("adp", "Adapter ring, glued in the body", lathe3(q, 132), 5857643, { ...print, cut, polys: [q], holes: [[B.piv, 0, 1.7], [B.piv, 180, 1.7]] });
}
G.gimb.rotation.y = Math.PI;
gimbal("gimb", { label: { turn: 150 } });
group("noz", "mot");
G.noz.position.x = GM.exit;
group("noz2", "mot");
G.noz2.position.x = GM.exit + 10;
group("sledF", "avi");
G.sledF.position.x = B.sl;
var S = buildSled((n) => (group(n, "sledF"), n), (n) => group(n, "sledF"), false);
{
  const s = disc3(35.5);
  for (const z of [-RZ, RZ]) hole3(s, RY, z, 2.7);
  hole3(s, 20, 2, 6.5);
  add("avi", "Back plate, blocks hot gas", plate3(s, ...B.plate, 72, 0.4), C.birch, { kind: 1 });
  for (const z of [-RZ, RZ]) add("avi", "Nut and washer", hex(B.plate[0] - 4.6, B.plate[0], 4.7, RY, z), C.steel, metal);
}
{
  const s = disc3(35.5);
  for (const z of [-RZ, RZ]) hole3(s, RY, z, 2.7);
  hole3(s, 0, 0, 3.1);
  hole3(s, 17, -12, 1.6);
  add("bhd", "Front bulkhead (plywood)", plate3(s, ...B.bh, 72, 0.4), C.birch, { kind: 1 });
  for (const z of [-RZ, RZ]) add("bhd", "Nut and washer", hex(B.bh[1], B.bh[1] + 4.4, 4.7, RY, z), C.steel, metal);
  const x = B.bh[1];
  add("bhd", "Eyebolt", merge3([thread(B.bh[0] - 7, x + 3, 2.9), hex(B.bh[0] - 5, B.bh[0], 5.2), hex(x, x + 3, 5.2), new THREE4.TorusGeometry(6.4, 1.9, 14, 48).toFlat().translate(x + 10.6, 0, 0)]), C.steel, metal);
  add("bhd", "Charge cup", tubeGeo3(x, x + 15, 6.2, 7.4, 48).translate(0, 17, -12), C.orange, { twoSided: true });
  add("bhd", "Black powder, about half a gram", rodGeo3(x + 0.4, x + 7, 6.1, 36).translate(0, 17, -12), C.powder, { kind: 11 });
}
var cx = B.sl + 54;
var EM = "E-match, lights the ejection charge";
var emw = [-2.54, 2.54].map((d, i) => wire("avi", EM, curve3([[cx + d, 9.2, -14], [cx + d * 1.2, 9.6, -11.6 - i], [cx + 9, 13, -11 - i], [314, 16.6, -11.4 - i * 1.2], [327, 17, -11.4 - i * 1.2]], 44), i ? 16178310 : 15319626, 0.6));
add("avi", EM, new THREE4.SphereGeometry(2, 18, 12).toFlat().translate(328.4, 17, -12), 9059120);
{
  const t2 = 6.6, f = face("lead");
  G.lead.position.set(0, 0, 0);
  for (const [z, n] of [[-4.4, 1], [-9.4, 2]]) add("lead", `Servo ${n} plug`, box3(B.sl + 52, t2 + 9.1, z, 7.8, 13, 2.6), C.black);
}
var ld = [ribbon("lead", "Servo 1 cable", [[153.6, 15, 21.5], [156.6, 16.6, 18], [158.6, 19, 9], [163, 20, 4], [170, 21, 1], [200, 22, -1], [250, 22.4, -2], [282, 25, -4], [291, 26.6, -4.4], [294, 25, -4.4], [294, 21.6, -4.4]], S.SWR, [0, 0.5, 0.8], 0.55, {}, 90), ribbon("lead", "Servo 2 cable", [[150.6, 21.5, -15], [155.6, 22, -13], [158.6, 21.4, -5], [163, 20.6, -0.5], [170, 20.4, -4], [200, 20.6, -5.4], [250, 21, -7], [282, 24, -9], [291, 26, -9.4], [294, 25, -9.4], [294, 21.6, -9.4]], S.SWR, [0, 0.5, 0.8], 0.55, {}, 90)].flat();
var PK = [350, 438];
{
  const L = PK[1] - PK[0], blob = (r, a1, a2, k) => new THREE4.Shape(Array.from({ length: 90 }, (_, i) => {
    const a = i / 90 * TAU3, q = r + a1 * Math.sin(a * k) + a2 * Math.sin(a * 4 + 1);
    return new THREE4.Vector2(q * Math.cos(a), q * Math.sin(a));
  }));
  add("pack", "Parachute (24 in), folded", plate3(blob(27.4, 1.7, 0.9, 9), PK[0] + 14, PK[1], 24, 3), C.nose, { kind: 11 });
  add("pack", "Flame blanket, keeps the chute from burning", plate3(blob(30.8, 0.9, 0.5, 5), PK[0], PK[0] + 50, 24, 2), C.cloth, { kind: 11 });
  add("pack", "Chute lines, wrapped", merge3([62, 67, 72].map((d) => new THREE4.TorusGeometry(28.8, 0.9, 8, 60).toFlat().rotateY(Math.PI / 2).translate(PK[0] + d, 0, 0))), C.white);
  const z = [[336, 0, 5]];
  for (let i = 0; i < 7; i++) z.push([341 + (i % 2 ? 4 : 0), -8 - i * 2.2, 10 + (i % 2 ? 12 : -12)]);
  z.push([352, -28, 16]);
  for (let i = 0; i < 9; i++) z.push([358 + i * 9, -30.6 + i % 2 * 1.4, i % 2 ? 9 : 14]);
  z.push([440, -20, 8], [446, -6, 2]);
  add("pack", "Kevlar cord, folded", sweep3(curve3(z, 220), 1.5, 8), C.cord, { kind: 11 });
}
{
  const rh = (B.ro ** 2 + B.nose ** 2) / (2 * B.ro), og = (d, L, R2) => {
    const q2 = (R2 * R2 + L * L) / (2 * R2);
    return Math.sqrt(Math.max(0, q2 * q2 - d * d)) + R2 - q2;
  }, out = [], inn = [];
  for (let i = 0; i <= 36; i++) {
    const d = i / 36 * (B.nose - 3);
    out.push([B.L + d, og(d, B.nose, B.ro)]);
  }
  out.push([B.L + B.nose - 1.2, 0.95], [B.L + B.nose - 0.6, 0.01]);
  for (let i = 28; i >= 0; i--) {
    const d = i / 28 * 158;
    inn.push([B.L + d, Math.max(0.01, og(d, 160, 34.6))]);
  }
  inn[0][1] = 0.01;
  const q = [[B.L, 35.5], ...out, ...inn, [B.L - 1, 33.4], [B.L - 40, 33.4], [B.L - 40, 35.1], [B.L - 39.5, 35.5]];
  add("nose", "Nose cone (printed, hollow)", lathe3(q, 132), C.nose, { ...print, cut, polys: [q], holes: pinA.map((d) => [382, d, 1.1]) });
  add("nose", "Cord loop in the nose", merge3([box3(446, 0, 0, 5, 5, 66)]), C.nose, print);
}
group("shear", "tube");
var shr = pinA.map((d, i) => {
  const g = group("sh" + i, "shear");
  g.rotation.x = rad3(d);
  add("sh" + i, "Shear pin (nylon screw)", merge3([up3(382, 0, 32.6, 37.4, 1, 16), up3(382, 0, 37.2, 38.8, 2.2, 24, 0.5)]), C.white);
  return g;
});
var TOP = -74;
var OX = -292;
group("bench");
add("bench", "Bench", slab3(-420, -110, 430, 130, 14, TOP - 16, TOP, 2), C.base, quiet);
add("bench", "Feet", merge3([-380, 390].flatMap((x) => [-80, 100].map((z) => up3(x, z, TOP - 26, TOP - 16, 14)))), C.felt, quiet);
for (const x of [44, 296]) {
  const r = B.ro + 0.4, s = new THREE4.Shape(), k = -10, w = Math.sqrt(r * r - k * k), q = Math.acos(-k / r);
  s.moveTo(TOP + 8, -30);
  s.lineTo(-44, -24);
  s.lineTo(-26, -46);
  s.lineTo(k, -47);
  s.lineTo(k, -w);
  s.absarc(0, 0, r, Math.PI + q, Math.PI - q, true);
  s.lineTo(k, 47);
  s.lineTo(-26, 46);
  s.lineTo(-44, 24);
  s.lineTo(TOP + 8, 30);
  s.closePath();
  add("bench", "Stand", merge3([plate3(s, x + OX - 8, x + OX + 8, 40, 0.8), slab3(x + OX - 20, -56, x + OX + 20, 56, 5, TOP, TOP + 8, 0.8)]), C.base2, quiet);
}
{
  const t2 = [];
  add("bench", "Ruler, inches", slab3(OX - 6, 84, OX + 24 * 25.4 + 8, 112, 2, TOP, TOP + 1.6, 0.4), 16184817, quiet);
  for (let i = 0; i <= 48; i++) {
    const L = i % 2 ? 6 : i % 12 ? 10 : 16;
    t2.push(box3(OX + i * 12.7, TOP + 1.66, 85.5 + L / 2, i % 24 ? 0.7 : 1.4, 0.2, L));
  }
  add("bench", "Ticks", merge3(t2), C.dark, { ...quiet, kind: 8 });
}
var CY = 0;
var GY = CY - B.cg - 74;
group("pad");
{
  const rA = rad3(LUG + 0), px = -(LR * Math.cos(rad3(LUG))), pz = LR * Math.sin(rad3(LUG));
  void rA;
  add("pad", "Launch rod (1/4 in)", up3(px, pz, GY, GY + 1010, 3.17, 24, 0.6), C.steel, metal);
  add("pad", "Blast plate", up3(0, 0, GY, GY + 4, 130, 90, 1), C.base2, { kind: 3 });
  add("pad", "Standoff, holds the rocket up", merge3([up3(px, pz, GY + 4, GY + 74 + 88, 5.6, 24, 0.5)]), C.dark);
  add("pad", "Launch pad", merge3([up3(0, 0, GY - 26, GY, 52, 60, 2), ...[25, 145, 265].map((q) => box3(170, 0, 0, 320, 18, 26).applyMatrix4(new THREE4.Matrix4().makeRotationZ(-0.12)).applyMatrix4(new THREE4.Matrix4().makeRotationY(rad3(q))).translate(0, GY - 16, 0))]), C.dark, { kind: 3 });
  add("pad", "Ground", up3(0, 0, GY - 110, GY - 62, 900, 120, 3), 12171172, quiet);
  wire("pad", "Igniter wires", curve3([[1.2, CY - B.cg - 2, 1], [6, CY - B.cg - 26, 6], [26, GY + 14, 34], [70, GY + 6, 80], [150, GY - 20, 150], [330, GY - 60, 250]], 70), C.red, 1.1);
  wire("pad", "Igniter wires", curve3([[-1.2, CY - B.cg - 2, 1], [4, CY - B.cg - 28, 8], [22, GY + 14, 39], [66, GY + 6, 86], [146, GY - 20, 157], [326, GY - 60, 258]], 70), C.wire, 1.1);
}
group("soft");
var CAN = { Ri: 24 * 25.4 * 0.35, len: 330 };
group("can", "soft");
{
  const g8 = 8, len = CAN.len, Ri = CAN.Ri, h = Ri * 0.8, P = (u, v) => {
    const q = (v * g8 % 1 + 1) % 1, b = Math.sin(Math.PI * q), ps = rad3(6 + u * 96), r = Ri * Math.sin(ps) * (0.95 + 0.075 * b * Math.min(1, u * 1.6));
    return [r * Math.cos(v * TAU3), len + h * Math.cos(ps) + 0.045 * Ri * b * u * u, r * Math.sin(v * TAU3)];
  };
  const nor = (u, v) => {
    const e = 1e-3, a = P(u + e, v), b = P(u - e, v), f = P(u, v + e / g8), d = P(u, v - e / g8), U = a.map((q, i) => q - b[i]), V2 = f.map((q, i) => q - d[i]), n = [U[1] * V2[2] - U[2] * V2[1], U[2] * V2[0] - U[0] * V2[2], U[0] * V2[1] - U[1] * V2[0]], L2 = Math.hypot(...n) || 1;
    return n.map((q) => -q / L2);
  };
  for (const side of [0, 1]) {
    const p = [], n = [], NU = 16, NV = 10;
    for (let k = side; k < g8; k += 2) for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
      const u0 = i / NU, u1 = (i + 1) / NU, v0 = (k + j / NV) / g8, v12 = (k + (j + 1) / NV) / g8, w = (v) => Math.min(Math.max(v, (k + 1e-4) / g8), (k + 1 - 1e-4) / g8);
      for (const [u, v] of [[u0, v0], [u1, v0], [u1, v12], [u0, v0], [u1, v12], [u0, v12]]) {
        p.push(...P(u, w(v)));
        n.push(...nor(Math.max(0.01, Math.min(0.99, u)), Math.min(Math.max(v, (k + 0.02) / g8), (k + 0.98) / g8)));
      }
    }
    const gg = geo2({ p, n }), a = gg.attributes.position.array, m = gg.attributes.normal.array;
    for (let i = 0; i < a.length; i += 9) {
      const U = [a[i + 3] - a[i], a[i + 4] - a[i + 1], a[i + 5] - a[i + 2]], V2 = [a[i + 6] - a[i], a[i + 7] - a[i + 1], a[i + 8] - a[i + 2]], d = (U[1] * V2[2] - U[2] * V2[1]) * m[i] + (U[2] * V2[0] - U[0] * V2[2]) * m[i + 1] + (U[0] * V2[1] - U[1] * V2[0]) * m[i + 2];
      if (d < 0) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]];
    }
    add("can", "Parachute (24 in)", gg, side ? C.white : C.nose, { kind: 11, twoSided: true });
  }
  const L = [];
  for (let k = 0; k < g8; k++) {
    const e = P(1, k / g8);
    L.push(sweep3([new THREE4.Vector3(0, 0, 0), new THREE4.Vector3(e[0] * 0.5, e[1] * 0.5 - 3, e[2] * 0.5), new THREE4.Vector3(...e)], 1.7, 6));
  }
  add("can", "Parachute lines", merge3(L), C.white);
}
var N = 90;
var cp = Array.from({ length: N }, (_, i) => new THREE4.Vector3(i, 0, 0));
var cordG = sweep3(cp, 2);
add("soft", "Kevlar cord", cordG, C.cord, { kind: 11 });
group("cloth", "soft");
{
  const p = [], n2 = [], K = 12, z = (u, v) => 9 * Math.sin(u * 5 + v * 2) + 5 * Math.cos(v * 6), P = (i, j) => {
    const u = i / K, v = j / K;
    return [(u - 0.5) * 150, -v * 150, z(u, v)];
  };
  for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) {
    const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
    for (const q of [a, b, c, a, c, d]) p.push(...q);
    const nx = -(b[2] - a[2]) / (150 / K), ny = (d[2] - a[2]) / (150 / K), L = Math.hypot(nx, ny, 1);
    for (let k = 0; k < 6; k++) n2.push(nx / L, ny / L, 1 / L);
  }
  add("cloth", "Flame blanket", geo2({ p, n: n2 }), C.cloth, { kind: 11, twoSided: true });
}
var SIM = (() => {
  const T = 13.6, Lm = (B.cg - B.piv) / 1e3, I = 0.45 * 0.585 ** 2 / 12, K = T * Lm / I, dt = 1 / 600, KP = 1, KD = 0.13, mx = rad3(5), P = [];
  let a = 0, b = 0, va = 0, vb = 0, ga = 0, gb2 = 0;
  const kick = [[0.25, 2.3, 0.7], [1.25, -1.5, 1.9], [2.2, 1, -2.2]];
  for (let i = 0; i <= 3.3 / dt; i++) {
    const s = i * dt;
    for (const [w, p, q] of kick) if (s >= w && s < w + 0.05) {
      va += p / 0.05 * dt;
      vb += q / 0.05 * dt;
    }
    const cl2 = (v) => Math.max(-mx, Math.min(mx, v)), ta = cl2(KP * a + KD * va), tb = cl2(KP * b + KD * vb);
    ga += (ta - ga) * dt * 28;
    gb2 += (tb - gb2) * dt * 28;
    va -= K * Math.sin(ga) * dt;
    vb -= K * Math.sin(gb2) * dt;
    a += va * dt;
    b += vb * dt;
    if (i % 6 === 0) P.push([a, b, ga, gb2].map((v) => v * 180 / Math.PI));
  }
  return { P, kick, max: Math.max(...P.map((p) => Math.hypot(p[0], p[1]))), at: (s) => {
    const u = Math.max(0, Math.min(P.length - 1.001, s * 100)), i = Math.floor(u), f = u - i;
    return P[i].map((v, k) => v + (P[i + 1][k] - v) * f);
  } };
})();
function fits() {
  const o = gimbalFits(), ck = (n, v) => o.push({ n, ok: v > 0, v: +v.toFixed(2) });
  ck("adapter fits the body", B.ri - 35.6);
  ck("fixed ring fits the adapter", 30.85 - 30.7);
  ck("servos clear the back plate", B.plate[0] - 4.6 - (B.piv + 60.5) + 0.2);
  ck("sled nuts clear the back plate", B.sl - 76 - B.plate[1]);
  ck("sled nuts clear the bulkhead", B.bh[0] - (B.sl + 76));
  ck("rod reaches through the bulkhead", B.sl + 92 - B.bh[1] - 4.4);
  ck("pack clears the charge cup", PK[0] - 341);
  ck("pack fits inside the nose shoulder", 33.4 - 32.3);
  ck("nose shoulder fits the body", B.ri - 35.5);
  ck("motor sticks out the tail a little", -(B.piv - GM.exit));
  ck("cloud of gusts: worst lean stays under 15 deg", 15 - SIM.max);
  ck("rocket is upright again at the end", 1 - Math.hypot(...SIM.P.at(-1).slice(0, 2)));
  steer(-3, 0);
  root.updateMatrixWorld(true);
  const a = G.noz.getWorldPosition(new THREE4.Vector3()), b = G.noz2.getWorldPosition(new THREE4.Vector3()).sub(a), r = G.roll.getWorldQuaternion(new THREE4.Quaternion()).invert();
  b.applyQuaternion(r);
  ck("leaning toward +z axis turn swings the nozzle toward -y", -b.y);
  steer(0, -3);
  root.updateMatrixWorld(true);
  const c = G.noz.getWorldPosition(new THREE4.Vector3()), d = G.noz2.getWorldPosition(new THREE4.Vector3()).sub(c).applyQuaternion(r);
  ck("leaning toward +x axis turn swings the nozzle toward -z", -d.z);
  return o;
}
var TRACKS = {
  air: [[0.15, 0], [0.9, 1], [7.05, 1], [7.45, 0], [8.35, 0], [8.8, 1], [11.35, 1], [11.6, 0]],
  tb: [[1.1, 0], [1.75, 1], [2.3, 1], [2.62, 0]],
  gx: [[1.15, 0], [1.9, 0.32], [2.1, 0.32], [2.4, 1], [2.55, 1], [2.96, 0]],
  ad: [[1.15, 0], [1.9, 1], [2.1, 1], [2.25, 1], [2.3, 0]],
  ex: [[1.15, 0], [1.9, 1], [12, 1]],
  av: [[1.15, 0], [1.9, 0.1], [2.1, 0.1], [2.5, 1], [3.1, 1], [3.78, 0]],
  bh: [[1.15, 0], [1.9, 0.19], [2.1, 0.19], [2.5, 1.1], [4.12, 1.1], [4.75, 0]],
  pk: [[1.15, 0], [1.9, 0.27], [2.1, 0.27], [2.5, 1.2], [5.1, 1.2], [5.8, 0]],
  ns: [[1.15, 0], [1.9, 0.5], [2.1, 0.5], [2.5, 1.4], [6.08, 1.4], [6.7, 0]],
  sh: [[1.12, 0], [1.35, 1], [6.68, 1], [6.92, 0]],
  ld: [[1.1, 1], [1.4, 0], [3.76, 0], [4, 1]],
  bn: [[1.05, 0], [1.6, 1], [2.2, 1], [2.7, 0], [7.05, 0], [7.5, 1]],
  up: [[7.1, 0], [7.85, 1]],
  rl: [[7.1, 0], [7.85, 1], [8.45, 1], [9, 0]],
  pd: [[7.55, 1], [7.97, 0], [8.12, 0], [8.62, 1]],
  night: [[8.02, 0], [8.4, 0.62], [9.15, 0.62], [9.7, 0]],
  sky: [[7.3, 0], [7.9, 0.5], [8.8, 1]],
  fire: [[8.06, 0], [8.12, 1], [9.2, 1], [9.4, 0]],
  sw: [[2.94, 0], [3, 1], [3.05, 1], [3.15, 0]],
  st: [[8.6, 0], [8.95, 1], [9.1, 1], [9.35, 0]],
  co: [[9.3, 0], [9.9, 1], [10.1, 1], [10.6, 0]],
  tip: [[9.4, 0], [10, 0.22], [10.2, 0.22], [10.9, 1], [11.05, 1], [11.6, 0]],
  sep: [[10.98, 0], [11.42, 1]],
  can: [[11.2, 0], [11.75, 1]],
  hang: [[11.1, 0], [11.7, 1]],
  dots: [[0.95, 0], [1, 1], [1.05, 0], [3.95, 0], [4, 1], [4.05, 0]]
};
var SLOW = [1.8, 2.2, 3, 2.4, 2.2, 1.8, 1.8, 2.4, 2.4, 1.6, 1.8, 2.4];
var HOLD = { 0: 4.5, 3: 5, 9: 11, 10: 5, 11: 7.5, 12: 7 };
var cX = (x) => x + OX;
var CAMS = {
  wide: [[0, -14, 0, 700, 250, 24, 22], [-16, -4, 0, 640, 240, 14, 30], [104, 46, 0, 960, 380, 14, 24], [cX(74), 0, 0, 250, 132, -26, 26], [cX(232), 2, 0, 290, 140, 12, 42], [cX(326), 2, 0, 190, 110, 40, 28], [cX(394), -2, 0, 300, 150, 26, 28], [cX(430), 0, 0, 420, 190, 26, 26], [0, 60, 0, 900, 800, -14, 10], [0, -56, 0, 800, 700, -36, 10], [0, 10, 0, 800, 660, -36, 10], [40, 20, 0, 820, 420, 8, 16], [0, 116, 0, 1300, 1180, -14, 8]],
  tall: [[0, -10, 0, 560, 420, 44, 24], [-16, -4, 0, 520, 400, 34, 32], [104, 46, 0, 860, 560, 26, 26], [cX(74), 0, 0, 200, 150, -26, 28], [cX(232), 2, 0, 210, 160, 16, 48], [cX(326), 2, 0, 150, 120, 44, 28], [cX(394), -2, 0, 230, 170, 36, 30], [cX(430), 0, 0, 320, 230, 40, 28], [0, 60, 0, 500, 820, -14, 10], [0, -56, 0, 420, 720, -36, 10], [0, 10, 0, 440, 760, -36, 10], [40, 20, 0, 740, 560, 14, 16], [0, 90, 0, 760, 1200, -14, 8]]
};
var ease = (u) => {
  u = Math.min(1, Math.max(0, u));
  return u * u * u * (u * (u * 6 - 15) + 10);
};
var cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
var cur = { a: 0, b: 0, ga: 0, gb: 0, s: 0 };
var POP = 5.2;
var live = ({ now: n, step, t: t2 }) => n.sw > 1e-3 || n.fire > 1e-3 || n.dots > 1e-3 || step >= 9 && Math.abs(t2 - step) < 0.6 || n.co > 1e-3;
var Q = new THREE4.Quaternion();
var Q2 = new THREE4.Quaternion();
var V = (x = 0, y = 0, z = 0) => new THREE4.Vector3(x, y, z);
var ZA = V(0, 0, 1);
var XA = V(1, 0, 0);
var mL = (g, x, y = 0, z = 0) => G[g].localToWorld(V(x, y, z));
var setRkt = (q, c, ref) => {
  G.rkt.quaternion.copy(q);
  G.rkt.position.copy(c).sub(V(ref).applyQuaternion(q));
};
function pose(x) {
  const { now: n, t: t2, still: still2 } = x, T = still2 ? 1.1 : x.time, st = x.step;
  const bs = still2 ? 0.52 : x.since % 10.8 / 3;
  let S4 = t2 > 8.5 && t2 < 9.5 ? SIM.at(bs) : [0, 0, 0, 0];
  S4 = S4.map((v) => v * n.st);
  [cur.a, cur.b, cur.ga, cur.gb] = S4;
  cur.s = bs;
  const sway = still2 ? 0 : Math.sin(T * 1.2), hs = n.hang * 3 * sway, tilt = 90 * n.up - 68 * n.tip * (1 - n.hang) + S4[0] + hs + n.co * 1.2 * Math.sin(T * 0.9), q = Q.setFromAxisAngle(ZA, rad3(tilt));
  q.premultiply(Q2.setFromAxisAngle(XA, rad3(S4[1] + n.co * 1.4 * Math.sin(T * 0.7))));
  const c = V(cX(B.cg) * (1 - n.up), 0, 0);
  c.y += n.hang * -250 + n.tip * 0;
  c.x += n.hang * 40;
  setRkt(q, c, B.cg);
  G.roll.rotation.x = 0;
  const pr = n.rl;
  G.roll.rotation.x = rad3(130 * pr);
  const X = (g, v) => {
    G[g].position.x = v;
  };
  G.tube.position.y = 128 * n.tb;
  X("gimb", B.piv - 190 * n.gx);
  X("adp", t2 > 2.24 ? -230 * cl(1 - (t2 - 2.3) / 0.36) ** 2 : 44 * n.ad);
  G.adp.visible = t2 < 2.2 || t2 > 2.28;
  X("avi", 480 * n.av);
  X("bhd", 480 * n.bh);
  X("pack", 480 * n.pk);
  G.avi.visible = n.av < 0.99;
  G.bhd.visible = n.bh < 1.09;
  for (const g of shr) g.children[0].position.y = 60 * n.sh;
  for (const p of parts) if (p.name.startsWith("Shear pin")) p.off = n.sh > 0.98 || t2 > 10.98 && sepOf(x) > 0.02;
  const w = n.sw * 4.6;
  steer(-S4[2] + w * Math.sin(T * 1.9), -S4[3] + w * Math.cos(T * 1.5));
  G.lead.visible = n.ld > 0.01;
  grow(ld, n.ld);
  for (const p of parts) if (p.group === "lead" && p.name.endsWith("plug")) p.off = n.ld < 0.9;
  for (const p of parts) if (p.kind === 10) p.flow = 0;
  const F = (L, v) => {
    for (const p of L) p.flow = v;
  };
  if (n.dots > 0) {
    F(ld, -n.dots);
    F([...S.pw.usb], n.dots);
  }
  if (n.st > 0.5) F(ld, -1);
  S.FEA.led.glow = n.st > 0.5 ? [1, 0.62, 0.16] : st === 11 ? [1, 0.3, 0.24] : n.co > 0.5 ? [0.3, 0.62, 1] : [0.25, 0.75, 0.42];
  G.nub.position.x = n.up > 0.5 ? 2.6 : -2.6;
  if (st === 11) F(emw, popT(x) > 0.35 && popT(x) < 1.1 ? 1 : 0);
  const u = sepOf(x), P1 = u * 190, P2 = Math.max(0, u * 1.25 - 0.25) * 96;
  X("nose", 480 * n.ns + P1);
  if (t2 > 10) X("pack", P2);
  const open2 = n.can;
  G.pack.visible = t2 < 5.02 ? n.pk < 1.19 : open2 < 0.05;
  G.nose.visible = n.ns < 1.39 || t2 > 6.1;
  G.nose.quaternion.identity();
  G.nose.position.y = 0;
  G.bench.position.y = -900 * n.bn;
  G.bench.visible = n.bn < 0.99;
  G.pad.visible = n.pd < 0.99 && t2 > 7.5;
  G.pad.position.y = t2 < 7.9 ? -700 * n.pd : -2600 * n.pd;
  G.pad.rotation.y = rad3(130);
  root.updateMatrixWorld(true);
  G.soft.visible = u > 0.02 || open2 > 0.02;
  if (G.soft.visible) {
    const E = mL("rkt", B.bh[1] + 15), K = E.clone().lerp(mL("nose", 398), 0.62).lerp(V(10 + 14 * sway, 250, 0), n.hang);
    if (n.hang > 0) {
      const nq = new THREE4.Quaternion().setFromAxisAngle(ZA, rad3(-64 + 5 * sway)), at2 = V(212 - 6 * sway, 40, 30), wq = G.rkt.getWorldQuaternion(new THREE4.Quaternion()), hold = V(446), p0 = G.roll.localToWorld(V(P1)), p1 = at2.clone().sub(hold.applyQuaternion(nq));
      const qf = wq.clone().slerp(nq, n.hang), pf = p0.lerp(p1, n.hang);
      const inv = G.roll.matrixWorld.clone().invert();
      G.nose.position.copy(pf.applyMatrix4(inv));
      G.nose.quaternion.copy(wq.clone().invert().multiply(qf));
      G.nose.updateMatrixWorld(true);
    }
    const Nn = mL("nose", 446), h = Math.floor(N * 0.6), sl = (1 - n.hang) * 0.5 + 0.12;
    for (let i = 0; i < N; i++) {
      const a = i <= h, s = a ? i / h : (i - h) / (N - 1 - h), p = cp[i];
      p.lerpVectors(a ? E : K, a ? K : Nn, s);
      const L = (a ? E : K).distanceTo(a ? K : Nn), e = Math.min(1, s * 6, (1 - s) * 6), am = 15 * (1 - n.hang) * e;
      p.y += am * Math.sin(s * 34) - (a ? 0.3 : 1) * sl * L * s * (1 - s) * n.hang;
      p.z += am * Math.cos(s * 29) + 8 * n.hang * e * Math.sin(s * 9);
    }
    sweep3(cp, 1.7 + 0.9 * n.hang, 8, cordG);
    G.can.visible = open2 > 0.03;
    const o2 = ease(cl(open2 * 1.25 - 0.25));
    G.can.position.copy(K);
    G.can.rotation.z = rad3(-2.4 * sway - (1 - open2) * 40);
    G.can.scale.set(0.12 + 0.88 * o2, 0.25 + 0.75 * cl(open2 * 1.5), 0.12 + 0.88 * o2);
    G.cloth.visible = open2 > 0.3;
    G.cloth.position.copy(cp[Math.floor(h * 0.62)]);
    G.cloth.rotation.set(0.1 * sway, 0.5, rad3(10 + 5 * sway));
    G.cloth.scale.setScalar(cl((open2 - 0.3) * 2));
  }
  const o = mL("noz", 0), d = mL("noz2", 0).sub(o).normalize();
  x.flame.p.copy(o);
  x.flame.d.copy(d);
  x.fire = n.fire * (0.94 + 0.06 * Math.sin(T * 40));
  const boost = cl(n.fire * (t2 > 8.05 ? 1 : 0)), fl = Math.max(boost, n.co * 0.5);
  if (fl > 0.02) for (let i = 0; i < 9; i++) {
    const k = (T * 1.1 + i / 9) % 1, far = 150 + 620 * k;
    x.smoke.push({ p: [o.x + d.x * far + 10 * Math.sin(i * 2.4), o.y + d.y * far, o.z + d.z * far], r: 14 + 74 * k, a: (boost ? 0.5 * boost : 0.16 * n.co) * Math.min(1, k * 5) * (1 - k), k: 0.5 + k * 0.4 + i, tint: [1.25, 1.25, 1.28] });
  }
  if (n.sky > 0.6 && t2 > 8.6) for (let i = 0; i < 5; i++) {
    const sp = 0.05 + 0.3 * n.st + 0.16 * n.co, k = (T * sp + i * 0.37) % 1, dn = t2 > 11.3 ? k * 0 + (i * 0.37 + T * 0.03) % 1 : k;
    const yy = t2 > 11.3 ? -760 + 1500 * dn : 760 - 1500 * dn;
    x.smoke.push({ p: [(i % 2 ? 1 : -1) * (300 + 60 * i), yy, -200], r: 90 + 26 * i, a: 0.42 * (n.sky - 0.6) * 2.5 * Math.min(1, Math.min(dn, 1 - dn) * 6), k: 3 + i * 2.7, tint: [1.55, 1.58, 1.62] });
  }
  if (st === 11 && t2 < 11.45) {
    const p = popT(x), z = cl((p - 0.95) / 1.7), m = mL("rkt", B.L + 14);
    if (z > 0 && z < 1) for (let i = 0; i < 2; i++) x.smoke.push({ p: [m.x + 30 * z * (i ? 1 : -0.6), m.y + 46 * z * (i ? 0.8 : 1), m.z + 30], r: 28 + 100 * Math.sqrt(z) - i * 14, a: 0.62 * Math.min(1, z * 9) * (1 - z) ** 1.3, k: z + i * 0.14, tint: [1, 1, 1] });
  }
}
var popT = (x) => x.still ? 1.6 : x.since % POP;
function sepOf(x) {
  const { now: n, t: t2 } = x;
  if (t2 < 10.5) return 0;
  const p = popT(x), l = x.step === 11 ? ease((p - 1) / 1.1) * (1 - ease((p - 4.5) / 0.65)) : 1;
  return l + (1 - l) * n.sep;
}
var read = (x) => x.step === 9 && Math.abs(x.t - 9) < 0.02 ? "shown 3 times slower" : x.step === 11 && Math.abs(x.t - 11) < 0.02 ? popT(x) < 0.35 ? "falling over the top" : popT(x) < 1 ? "e-match lights" : "gas pushes the nose off" : null;
function setup() {
  el("hud").innerHTML = `<div style="display:flex;gap:12px;align-items:center"><svg width="84" height="84" viewBox="-42 -42 84 84"><circle class="g" r="38"/><circle class="g" r="25.3"/><circle class="g" r="12.7"/><path class="g" d="M-38 0H38M0-38V38"/><path class="c" data-m3="trail"/><path data-m3="arm" stroke="#15a79a" stroke-width="3" fill="none"/><circle data-m3="dot" r="4.5" fill="#e2531f"/></svg><div><b data-m3="ht">Steering</b><br><span data-m3="h1"></span><br><span data-m3="h2"></span></div></div>`;
}
var trail = [];
function hud(x) {
  const e = el("hud"), on = x.step === 9 && Math.abs(x.t - 9) < 0.02;
  e.dataset.on = on ? "yes" : "no";
  if (!on) {
    trail.length = 0;
    return;
  }
  const k = 38 / 15, px = -cur.a * k, py = -cur.b * k * -1;
  if (cur.s < 0.05) trail.length = 0;
  trail.push([px, py]);
  if (trail.length > 70) trail.shift();
  el("trail").setAttribute("d", "M" + trail.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"));
  const d = el("dot");
  d.setAttribute("cx", px);
  d.setAttribute("cy", py);
  el("arm").setAttribute("d", `M0 0L${(cur.ga * 5).toFixed(1)} ${(-cur.gb * 5).toFixed(1)}`);
  el("h1").textContent = `Rocket leans ${Math.hypot(cur.a, cur.b).toFixed(1)}°`;
  el("h2").textContent = `Motor tilts ${Math.hypot(cur.ga, cur.gb).toFixed(1)}°`;
}

// work/rocket/steps.js
var STEPS = [
  { "title": "The whole rocket", "body": "About 23 inches long and 74 mm across, with no fins. It steers by tilting its motor.", "pins": [{ "on": "nose", "p": [500, 26, 14], "text": "Nose cone" }, { "on": "tube", "p": [230, 20, 31], "text": "Body tube, 74 mm" }, { "on": "mot", "p": [100, 0, 6], "text": "Motor nozzle" }, { "on": "tube", "p": [92, -38, -14], "text": "Launch lug", "go": [-0.3, 1] }] },
  { "title": "Three sections", "body": "Motor and gimbal in the tail, flight computer in the middle, parachute up front.", "pins": [{ "on": "mot", "p": [40, 14.5, 0], "text": "Motor" }, { "on": "adp", "p": [96, 34, 10], "text": "Gimbal" }, { "on": "imu", "p": [1.5, 9, 11], "text": "Flight computer" }, { "on": "pack", "p": [398, 27, 8], "text": "Parachute" }, { "on": "nose", "p": [500, 26, 14], "text": "Nose cone" }] },
  { "title": "In pieces", "body": "Seven main pieces. Only the adapter ring gets glued in, so everything else comes back out.", "pins": [{ "on": "tube", "p": [200, 37, 0], "text": "Body tube" }, { "on": "mot", "p": [60, 14, 0], "text": "Gimbal and motor" }, { "on": "adp", "p": [96, 35, 0], "text": "Adapter ring" }, { "on": "fea", "p": [-41, 9, 11], "text": "Flight computer" }, { "on": "bhd", "p": [324, 34, 0], "text": "Bulkhead" }, { "on": "pack", "p": [400, 27, 0], "text": "Parachute" }, { "on": "nose", "p": [480, 30, 8], "text": "Nose cone" }] },
  { "title": "Gimbal", "body": "The adapter ring holds the gimbal in the tail, with room for the motor to swing 5° every way.", "lit": ["Adapter ring, glued in the body"], "pins": [{ "on": "adp", "p": [102, 35, 8], "text": "Adapter ring" }, { "on": "mot", "p": [50, 14.5, 0], "text": "F15-0 motor" }, { "on": "sv2", "p": [-6, -6, -16], "text": "Servo" }, { "on": "tube", "p": [4, 30, 22], "text": "Tail end" }] },
  { "title": "Flight computer", "body": "The sled rides on two threaded rods. A plywood plate keeps hot gas from the motor off the wiring.", "lit": ["Back plate, blocks hot gas"], "read": "dots = signals to the servos", "pins": [{ "on": "avi", "p": [163, 34, 4], "text": "Back plate" }, { "on": "lead", "p": [205, 23, -1], "text": "Servo cables" }, { "on": "fea", "p": [-41, 9, 11], "text": "Feather: the brain" }, { "on": "lipo", "p": [-41, 13, -13], "text": "Battery" }, { "on": "perf", "p": [34, 22, -14], "text": "Fire board" }] },
  { "title": "Bulkhead and charge", "body": "This plate closes off the electronics and holds the parachute charge and the cord's eyebolt.", "lit": ["Charge cup"], "pins": [{ "on": "bhd", "p": [341, 22, -8], "text": "Charge cup" }, { "on": "bhd", "p": [336.6, 6, 1], "text": "Eyebolt" }, { "on": "bhd", "p": [326, 0, 31], "text": "Nut on the rod" }, { "on": "bhd", "p": [324, -14, 31], "text": "Bulkhead" }] },
  { "title": "Parachute", "body": "A flame blanket goes in first, then the cord and a 24 inch parachute.", "pins": [{ "on": "pack", "p": [376, 30, 6], "text": "Flame blanket" }, { "on": "pack", "p": [424, 27, 4], "text": "24 in parachute" }, { "on": "bhd", "p": [341, 22, -8], "text": "Charge is behind it" }] },
  { "title": "Nose cone", "body": "Two small nylon screws hold the nose on until the charge snaps them.", "lit": ["Shear pin (nylon screw)"], "pins": [{ "on": "sh0", "p": [382, 38.8, 0], "text": "Shear pin" }, { "on": "nose", "p": [446, 2.5, 12], "text": "Cord loop" }, { "on": "nose", "p": [520, 22, 10], "text": "Hollow nose" }, { "on": "pack", "p": [412, 27, 6], "text": "Chute sits inside" }] },
  { "title": "On the pad", "body": "It stands on a launch rod, pointed straight up. The arming switch is behind a small hole in the body.", "pins": [{ "on": "pad", "p": [39, 330, -14], "text": "Launch rod", "go": [-1, 0] }, { "on": "tube", "p": [244, 12, -35], "text": "Arming hole" }, { "on": "pad", "p": [70, -303, 80], "text": "Igniter wires" }, { "on": "nose", "p": [540, 14, -10], "text": "Points straight up" }] },
  { "title": "Steering", "body": "When a gust tips it, the computer tilts the motor and the thrust swings the rocket back upright.", "pins": [{ "on": "mot", "p": [70, 14, 0], "text": "Motor tilts", "go": [1, 0.2] }, { "on": "fea", "p": [-41, 9, 11], "text": "Computer feels the lean", "go": [1, 0] }] },
  { "title": "Coasting", "body": "After burnout there is no thrust left to steer with. The computer watches the height and waits for the top.", "pins": [{ "on": "mot", "p": [100, 0, 6], "text": "Motor is out", "go": [1, 0.2] }, { "on": "bar", "p": [0, 9, 11], "text": "Watching the height", "go": [1, 0] }] },
  { "title": "At the top", "body": "The computer fires the charge. The gas snaps the nylon screws and pushes the nose and parachute out.", "pins": [] },
  { "title": "Coming down", "body": "The body and nose hang from one cord under the 24 inch parachute.", "pins": [{ "on": "can", "p": [0, 490, 60], "text": "24 in parachute" }, { "on": "nose", "p": [480, 26, 10], "text": "Nose cone" }, { "on": "tube", "p": [200, 20, 31], "text": "Body" }, { "on": "cloth", "p": [0, -75, 0], "text": "Flame blanket" }] }
];

// work/rocket/engine.js
var $ = (s) => host.querySelector(s.replace(/^#/, ".m3-")) ?? document.createElement("button");
var rad4 = (d) => d * Math.PI / 180;
var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
var ease2 = (u) => {
  u = clamp(u);
  return u * u * u * (u * (u * 6 - 15) + 10);
};
var still = matchMedia("(prefers-reduced-motion: reduce)");
var stage = $("#stage");
var canvas = $("#view");
var pins = $("#pins");
var leads = $("#leads");
var LAST = STEPS.length - 1;
var keys = (list) => (t2) => {
  if (t2 <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (t2 <= list[i][0]) {
    const [a, v] = list[i - 1], [b, w] = list[i];
    return v + (w - v) * ease2((t2 - a) / (b - a));
  }
  return list[list.length - 1][1];
};
var TRACK = Object.fromEntries(Object.entries(TRACKS).map(([k, v]) => [k, keys(v)]));
var CAMS2 = CAMS;
var view = "wide";
var camAt = (t2) => {
  const L = CAMS2[view], i = clamp(Math.floor(t2), 0, LAST - 1), u = ease2(t2 - i);
  return L[i].map((v, k) => k === 3 || k === 4 ? Math.exp(Math.log(v) + (Math.log(L[i + 1][k]) - Math.log(v)) * u) : v + (L[i + 1][k] - v) * u);
};
var R;
try {
  R = new THREE5.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
} catch {
  $("#nogl").hidden = false;
  throw new Error("no WebGL");
}
R.outputColorSpace = THREE5.LinearSRGBColorSpace;
R.autoClear = false;
THREE5.ColorManagement.enabled = false;
for (const p of parts) {
  const h = p.color.getHex(THREE5.LinearSRGBColorSpace);
  p.rgb = [p.color.r, p.color.g, p.color.b];
}
var scene = new THREE5.Scene();
scene.add(root);
var FAR = 6400;
var cam = new THREE5.OrthographicCamera(-1, 1, 1, -1, 1, FAR);
var sun = new THREE5.OrthographicCamera(-1, 1, 1, -1, 1, 6e3);
var lightDir = new THREE5.Vector3(-260, 800, 430).normalize();
function aimSun(x, y, z, r) {
  sun.position.set(x, y, z).addScaledVector(lightDir, 3e3);
  sun.lookAt(x, y, z);
  sun.left = sun.bottom = -r;
  sun.right = sun.top = r;
  sun.updateProjectionMatrix();
  sun.updateMatrixWorld();
  shared.uSun.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
  shared.uBias.value = clamp(r * 4e-3, 0.45, 13) / 6e3;
}
var shared = { uSun: { value: new THREE5.Matrix4() }, uBias: { value: 1e-3 }, uFireP: { value: new THREE5.Vector3() }, uFR: { value: 1 }, uShadow: { value: null }, uL: { value: lightDir }, uFire: { value: 0 }, uFlick: { value: 1 }, uNight: { value: 0 }, uTime: { value: 0 } };
var CUTV = `uniform float uFrom,uSweep;uniform bool uCap;uniform vec3 uSlide;out vec3 vL,vN,vW,vM;
void main(){vec3 p=position,n=normal;if(uCap){float a=uFrom+position.z*uSweep;p=vec3(position.x,position.y*cos(a),position.y*sin(a));float s=position.z<.5?1.:-1.;n=s*vec3(0.,-sin(a),cos(a));}
vL=p;vM=n;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;`;
var DISC = `uniform float uFrom,uSweep;uniform bool uCap;in vec3 vL,vN,vW,vM;uniform vec4 uSlot;uniform vec3 uHole[5];uniform int uHoles;uniform vec4 uRect;void cutaway(){float aa=atan(vL.z,vL.y),rr=length(vL.yz);if(!uCap){if(uSweep>.002&&mod(aa-uFrom,6.2831853)<uSweep)discard;}if(uSlot.z>0.&&vL.x>uSlot.x&&vL.x<uSlot.y&&rr>uSlot.w){float q=mod(aa+.7853982,1.5707963)-.7853982;if(abs(sin(q))*rr<uSlot.z)discard;}if(uRect.w>0.){float d=mod(aa-uRect.y+3.1415927,6.2831853)-3.1415927;if(abs(vL.x-uRect.x)<uRect.z&&abs(d*rr)<uRect.w)discard;}for(int i=0;i<uHoles;i++){vec3 h=uHole[i];float d=mod(aa-h.y+3.1415927,6.2831853)-3.1415927;if(length(vec2(vL.x-h.x,d*rr))<h.z)discard;}}`;
var VERT = `out vec4 vS;out vec2 vU;uniform mat4 uSun;${CUTV}vS=uSun*w;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
var FRAG = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec4 vS;in vec2 vU;uniform vec3 uCol,uL,uAx,uFireP;uniform float uId,uLit,uFire,uFlick,uNight,uTime,uBias,uFlow,uRev,uFR,uGap;uniform int uKind;uniform sampler2D uShadow,uMap;${DISC}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float d=fwidth(x);return 1.-smoothstep(w,w+d*1.4,abs(fract(x-.5)-.5));}
float sh(){vec3 p=vS.xyz/vS.w*.5+.5;if(any(lessThan(p,vec3(0)))||any(greaterThan(p,vec3(1))))return 1.;float s=0.;vec2 t=1./vec2(textureSize(uShadow,0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(p.z-uBias,texture(uShadow,p.xy+vec2(i,j)*t*1.3).r);return s/9.;}
void main(){cutaway();if(uKind==10&&vU.x>uRev)discard;vec3 n=normalize(vN);if(!gl_FrontFacing&&!uCap)n=-n;vec3 c=uCol;float r=length(vL.yz),a=atan(vL.z,vL.y);
bool rim=abs(vN.x)<.5;
if(uKind==1){float along=dot(vL,uAx);bool edge=uCap||abs(dot(normalize(vM),uAx))<.5;if(edge){float ly=floor(along/6.35*5.+.01),aw=fwidth(along)*.8;c*=mix(mix(1.,.80,mod(ly,2.)),.9,smoothstep(.5,1.3,aw));}else{vec2 g=uAx.x>.5?vL.yz:(uAx.y>.5?vL.zx:vL.yx);g=vec2(g.x*.55,g.y*.045);float w=ns(g*2.+ns(g)*2.);c*=.955+.07*w;c*=1.-.07*ln(g.x*.3+w*.8,.03);}}
if(uKind==2){if(uCap){c*=1.-.16*step(.5,fract(r*1.6));}else{float s=ln(vL.x/62.+a/6.2831853,.004);c*=1.-.2*s;c*=.975+.05*ns(vec2(vL.x*.5,a*30.));}}
if(uKind==4){if(uCap){c=mix(c,vec3(.80,.66,.48),step(r,50.35));}else{float u=vL.x*.36,v=a*18.;float w=step(.5,fract((floor(u)+floor(v))*.5)),fd=1.-smoothstep(.35,.9,fwidth(u));c*=mix(.985,.972+.034*w,fd);c*=1.-.05*fd*max(ln(u,.06),ln(v,.06));}}
if(uKind==11){vec2 g=vL.xy*.5+vL.z*.31;c*=.97+.05*ns(g*1.7);}
if(uKind==12){float u=dot(vL,uAx)/.9,fd=1.-smoothstep(.25,.8,fwidth(u));c*=1.-.13*fd*smoothstep(.55,.75,fract(u))*(1.-smoothstep(.85,1.,fract(u)));c*=.985+.03*ns(vL.xy*.8+vL.z);}
if(uKind==13){vec2 g=vec2(dot(vL,vec3(1.)-uAx)*.42,dot(vL,uAx)*.035);float w=ns(g*2.+ns(g)*2.5);c*=.93+.11*w;c*=1.-.10*ln(g.x*.34+w*.9,.04);if(abs(dot(normalize(vM),uAx))>.6){float q=length(vL.xz-vec2(-70.,-60.));c*=1.-.14*step(.5,fract(q*.22));}}
if(uKind==9){c*=texture(uMap,vU).rgb;}
float nl=dot(n,uL),s=nl>0.?sh():0.;float k=max(nl,0.)*mix(.22,1.,s);float sky=.5+.5*n.y;
float t=.40+.16*sky+.60*k;float q=floor(t*7.)/7.+smoothstep(.35,.65,fract(t*7.))/7.;t=mix(t,q,.55);
if(uKind==3){float m=dot(n,normalize(vec3(.25,.75,.6)));t=t*.72+.30*smoothstep(.55,.95,m)+.12*smoothstep(.1,.0,abs(m-.15));}
vec3 lit=c*t*vec3(1.,.995,.98);
vec3 dark=c*(.055+.085*sky+.05*max(nl,0.))*vec3(.62,.78,1.15);
vec3 F=uFireP-vW;float fd=length(F);float fl=uFire*uFlick*max(dot(n,F/fd)*.8+.2,0.)*3.6/(1.+fd*fd/(62000.*uFR));dark+=c*fl*vec3(1.,.66,.34);
vec3 col=mix(lit,dark,uNight);
if(uKind==10&&abs(uFlow)>0.){float w=fract(vU.x/uGap-uTime*1.5*sign(uFlow));col=mix(col,vec3(1.,.97,.80),abs(uFlow)*exp(-pow((w-.5)*11.,2.))*.8);}
if(uKind==14)col=uCol*(1.05+.25*sin(uTime*5.));if(uKind==15)col=uCol*1.1;
col=mix(col,col*1.05+vec3(.05,.045,.03),uLit*.6*(1.-uNight*.5));
oC=vec4(col,uLit);oG=vec4(n*.5+.5,uId/255.);}`;
var DEPTHV = `${CUTV}gl_Position=projectionMatrix*viewMatrix*w;}`;
var DEPTHF = `precision highp float;${DISC}out vec4 o;void main(){cutaway();o=vec4(1.);}`;
var white = new THREE5.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;
var mats = [];
for (const p of parts) for (const m of p.meshes) {
  const cap = !!m.userData.cap, own = { uFrom: { value: p.cut ? rad4(p.cut.from) : 0 }, uSweep: { value: 0 }, uCap: { value: cap }, uSlot: { value: new THREE5.Vector4(...p.slot ?? [0, 0, 0, 0]) }, uHole: { value: Array.from({ length: 5 }, (_, i) => new THREE5.Vector3(...p.holes?.[i] ? [p.holes[i][0], rad4(p.holes[i][1]), p.holes[i][2]] : [0, 0, 0])) }, uHoles: { value: p.holes?.length ?? 0 }, uRect: { value: new THREE5.Vector4(...p.rect ? [p.rect[0], rad4(p.rect[1]), p.rect[2], p.rect[3]] : [0, 0, 0, 0]) } };
  p.u ??= { uCol: { value: new THREE5.Vector3(...p.rgb) }, uId: { value: p.id }, uLit: { value: 0 }, uKind: { value: p.kind }, uAx: { value: new THREE5.Vector3(...p.axis) }, uMap: { value: p.map ?? white }, uRev: { value: 1e6 }, uFlow: { value: 0 }, uGap: { value: p.gap ?? 26 } };
  const opt = { glslVersion: THREE5.GLSL3, side: cap || p.twoSided ? THREE5.DoubleSide : THREE5.FrontSide };
  m.material = new THREE5.ShaderMaterial({ ...opt, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, ...p.u, ...own } });
  m.userData.main = m.material;
  m.userData.depth = new THREE5.ShaderMaterial({ ...opt, side: THREE5.DoubleSide, vertexShader: DEPTHV, fragmentShader: DEPTHF, uniforms: own });
  m.userData.own = own;
  mats.push(m);
}
var shadow = new THREE5.WebGLRenderTarget(2560, 2560, { minFilter: THREE5.NearestFilter, magFilter: THREE5.NearestFilter });
shadow.depthTexture = new THREE5.DepthTexture(2560, 2560, THREE5.UnsignedIntType);
shared.uShadow.value = shadow.depthTexture;
var gb;
var ink;
var quad = new THREE5.Mesh(new THREE5.PlaneGeometry(2, 2));
var qs = new THREE5.Scene();
var qc = new THREE5.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quad.frustumCulled = false;
qs.add(quad);
var QV = `out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
var inkMat = new THREE5.ShaderMaterial({ glslVersion: THREE5.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tG: { value: null }, tD: { value: null }, uPx: { value: 1 }, uUnit: { value: 1 }, uMm: { value: 1 }, uNight: shared.uNight, uBg: { value: new THREE5.Vector3() }, uBg2: { value: new THREE5.Vector3() }, uHot: { value: 0 }, uAsp: { value: 1 }, uGlow: { value: new THREE5.Vector2(0.5, 0.5) }, uFire: shared.uFire, uFlick: shared.uFlick }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tC,tG,tD;uniform float uPx,uUnit,uMm,uNight,uHot,uAsp,uFire,uFlick;uniform vec3 uBg,uBg2;uniform vec2 uGlow;
float D(vec2 p){return texture(tD,p).r*${FAR - 1}.;}
void main(){vec2 px=1./vec2(textureSize(tC,0)),e=px*uPx;vec4 g=texture(tG,v),c=texture(tC,v);float d=D(v);bool bg=g.a<.001;
float q=length((v-vec2(.5,.52))*vec2(uAsp,1.));vec3 sky=mix(uBg,uBg2,smoothstep(.15,1.1,q));vec3 col=bg?sky:c.rgb;
float id=g.a*255.,E=0.,K=0.;float hot=c.a;vec3 n=g.xyz*2.-1.;
vec2 o4[4]=vec2[4](vec2(1,0),vec2(-1,0),vec2(0,1),vec2(0,-1));
for(int i=0;i<4;i++){vec4 m=texture(tG,v+o4[i]*e);if(abs(m.a*255.-id)>.5){E=1.;hot=max(hot,texture(tC,v+o4[i]*e).a*step(.001,m.a));}else if(!bg){K=max(K,smoothstep(.12,.5,1.-dot(n,m.xyz*2.-1.)));}}
if(!bg){float a=abs(D(v+vec2(e.x,0))+D(v-vec2(e.x,0))-2.*d),b=abs(D(v+vec2(0,e.y))+D(v-vec2(0,e.y))-2.*d);E=max(E,smoothstep(1.6*uMm,3.2*uMm,max(a,b)));
float ao=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;float t=j+float(i)*2.39996;vec2 s=vec2(cos(t),sin(t))*sqrt(f)*uUnit*13.*uMm*vec2(1./uAsp,1.);float z=d-D(v+s);ao+=smoothstep(.6*uMm,5.*uMm,z)*(1.-smoothstep(16.*uMm,46.*uMm,z));}ao/=14.;col*=1.-ao*mix(.62,.5,uNight);}
vec3 inkc=mix(mix(vec3(.13,.14,.16),bg?vec3(.13,.14,.16):c.rgb*.30,.5),mix(vec3(.20,.24,.30),c.rgb*1.25+vec3(.10,.12,.15),.6),uNight);
inkc=mix(inkc,mix(vec3(.02),vec3(1.),uNight),hot*.8);
col=mix(col,inkc,max(E*mix(.92,.75,uNight),K*.42));
if(uFire>0.){float r=length((v-uGlow)*vec2(uAsp,1.));col+=uFire*uFlick*vec3(1.,.55,.22)*.20*exp(-r*r*11.);}
o=vec4(col,1.);}` });
var outMat = new THREE5.ShaderMaterial({ glslVersion: THREE5.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uS: { value: 1 } }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float uS;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 p=.5/vec2(textureSize(t,0))*uS;vec3 c=(texture(t,v+p*vec2(.5,.5)).rgb+texture(t,v+p*vec2(-.5,.5)).rgb+texture(t,v+p*vec2(.5,-.5)).rgb+texture(t,v+p*vec2(-.5,-.5)).rgb)*.25;o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}` });
var MW = 72;
var MH = 48;
var maskT = new THREE5.WebGLRenderTarget(MW, MH, { depthBuffer: false, minFilter: THREE5.NearestFilter, magFilter: THREE5.NearestFilter });
var maskPx = new Uint8Array(MW * MH * 4);
var maskMat = new THREE5.ShaderMaterial({ glslVersion: THREE5.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tG: { value: null } }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tG;void main(){float s=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=step(.001,texture(tG,v+(vec2(i,j)-1.)*vec2(.0045,.0065)).a);o=vec4(s/9.);}` });
function mask() {
  quad.material = maskMat;
  maskMat.uniforms.tG.value = gb.textures[1];
  R.setRenderTarget(maskT);
  R.render(qs, qc);
  R.readRenderTargetPixels(maskT, 0, 0, MW, MH, maskPx);
  R.setRenderTarget(null);
}
var covered = (B2) => {
  let s = 0, n = 0;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
    const x = Math.floor((B2[0] + (B2[2] - B2[0]) * i / 4) / W * MW), y = Math.floor((1 - (B2[1] + (B2[3] - B2[1]) * j / 2) / H) * MH);
    if (x < 0 || y < 0 || x >= MW || y >= MH) continue;
    s += maskPx[(y * MW + x) * 4] / 255;
    n++;
  }
  return n ? s / n : 0;
};
var flame = new THREE5.Mesh(new THREE5.PlaneGeometry(1, 1), new THREE5.ShaderMaterial({
  glslVersion: THREE5.GLSL3,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE5.AdditiveBlending,
  side: THREE5.DoubleSide,
  uniforms: { tD: { value: null }, uS: { value: 1 }, uDia: { value: 1 }, uV: { value: new THREE5.Vector3() }, uO: { value: new THREE5.Vector3() }, uX: { value: new THREE5.Vector3(1, 0, 0) }, uTime: shared.uTime, uFire: shared.uFire, uFlick: shared.uFlick },
  vertexShader: `uniform vec3 uV,uO,uX;uniform float uS;out vec2 q;out float vz;void main(){q=vec2(uv.x*330.,(uv.y-.5)*130.);vec3 s=normalize(cross(uV,uX));vec3 p=uO+(uX*q.x+s*q.y)*uS;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vz=gl_Position.z*.5+.5;}`,
  fragmentShader: `precision highp float;in vec2 q;in float vz;out vec4 o;uniform sampler2D tD;uniform float uTime,uFire,uFlick,uDia;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+7.)*.15;}
void main(){float z=texelFetch(tD,ivec2(gl_FragCoord.xy),0).r;if(z<vz-.0004)discard;float L=235.*uFire*(.94+.06*uFlick),x=q.x/L,y=q.y;float t=uTime;
float wob=(fb(vec2(q.x*.022-t*5.2,y*.05+t*.4))-.5);float w=mix(6.4,19.,smoothstep(0.,.55,x))*(1.-.35*smoothstep(.5,1.,x));y+=wob*22.*smoothstep(.04,.8,x);float r=abs(y)/max(w,.5);
float end=1.-smoothstep(.45,1.,x+wob*.5);float core=exp(-pow(r*2.3,2.))*(1.-smoothstep(.18,.62,x));float body=exp(-pow(r*1.15,2.))*end*(.7+.6*fb(vec2(q.x*.04-t*7.,y*.09)));
float dia=0.;for(int i=0;i<4;i++){float c=13.+float(i)*21.;float a=1.-abs(q.x-c)/8.5;dia+=max(a,0.)*exp(-pow(q.y/(4.6*max(a,.15)),2.))*(1.-float(i)*.2);}
float halo=exp(-pow(abs(q.y)/34.,2.))*(1.-smoothstep(.2,1.25,x))*.22;
vec3 c=vec3(1.,.96,.84)*core*1.35+vec3(1.,.72,.34)*body*1.05+vec3(1.,.98,.92)*dia*.75*uDia+vec3(1.,.42,.14)*halo;
float edge=smoothstep(65.,50.,abs(q.y))*smoothstep(330.,300.,q.x)*smoothstep(0.,3.,q.x);o=vec4(c*uFire*uFlick*edge,1.);}`
}));
flame.frustumCulled = false;
var fs = new THREE5.Scene();
fs.add(flame);
var puffs = Array.from({ length: PUFFS ?? 0 }, (_, i) => i).map(() => {
  const m = new THREE5.Mesh(new THREE5.PlaneGeometry(2, 2), new THREE5.ShaderMaterial({ glslVersion: THREE5.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { uP: { value: new THREE5.Vector3() }, uR: { value: 1 }, uA: { value: 0 }, uK: { value: 0 }, uT: { value: new THREE5.Vector3(1, 1, 1) }, uAsp: { value: new THREE5.Vector2(1, 1) } }, vertexShader: `uniform vec3 uP;uniform float uR;uniform vec2 uAsp;out vec2 q;void main(){q=position.xy;vec4 c=projectionMatrix*viewMatrix*vec4(uP,1.);gl_Position=c+vec4(q*uR*uAsp,0.,0.);}`, fragmentShader: `precision highp float;in vec2 q;out vec4 o;uniform float uA,uK;uniform vec3 uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(q),w=n(q*2.4+uK*1.7)*.6+n(q*5.1-uK)*.4;float a=smoothstep(1.,.25,r+w*.55-.18)*smoothstep(1.,.8,r)*uA;vec3 c=mix(vec3(1.,.72,.32),mix(vec3(.62,.63,.66),vec3(.93),w),smoothstep(0.,.35,uK));o=vec4(c*uT,a*.85);}` }));
  m.frustumCulled = false;
  fs.add(m);
  return m;
});
var W = 1;
var H = 1;
var dpr = 1;
var ss = 1.5;
var low = 1.5;
var dirty = true;
function size() {
  const b = stage.getBoundingClientRect();
  W = Math.max(1, b.width);
  H = Math.max(1, b.height);
  view = W / H > 1.25 ? "wide" : "tall";
  dpr = Math.min(devicePixelRatio || 1, 2);
  R.setPixelRatio(dpr);
  R.setSize(W, H, false);
  const w = Math.round(W * dpr * ss), h = Math.round(H * dpr * ss);
  gb?.dispose();
  ink?.dispose();
  gb = new THREE5.WebGLRenderTarget(w, h, { count: 2, minFilter: THREE5.NearestFilter, magFilter: THREE5.NearestFilter });
  gb.depthTexture = new THREE5.DepthTexture(w, h, THREE5.UnsignedIntType);
  ink = new THREE5.WebGLRenderTarget(w, h, { depthBuffer: false });
  leads.setAttribute("viewBox", `0 0 ${W} ${H}`);
  dirty = true;
}
var t = 0;
var target = 0;
var playing = false;
var dy = 0;
var dp = 0;
var zoom = 1;
var open = 1;
var openTo = 1;
var time = 0;
var hover = null;
var picked = null;
var from = 0;
var dwell = 0;
var since = 0;
var at = 0;
var bright = () => 0;
var now = {};
var tmp = new THREE5.Vector3();
var V3 = new THREE5.Vector3();
var BG = { day: [0.985, 0.985, 0.99], day2: [0.885, 0.892, 0.905], dusk: [0.125, 0.135, 0.15], dusk2: [0.07, 0.075, 0.088], night: [0.05, 0.057, 0.074], night2: [0.02, 0.023, 0.034], sky: [0.9, 0.945, 0.97], sky2: [0.7, 0.81, 0.89], air: [0.13, 0.18, 0.235], air2: [0.06, 0.09, 0.13] };
var mix3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
var ctx = { now, G, get t() {
  return t;
}, get time() {
  return time;
}, get since() {
  return since;
}, get step() {
  return at;
}, get unit() {
  return unit;
}, get still() {
  return still.matches;
}, get view() {
  return view;
}, smoke: [], fire: 0, flame: { p: new THREE5.Vector3(), d: new THREE5.Vector3(1, 0, 0) }, wake: () => wake(), stop: () => {
  if (playing) {
    setPlay(false);
    target = t;
  }
}, go: (i) => go(i) };
function pose2() {
  for (const k in TRACK) now[k] = TRACK[k](t);
  ctx.smoke.length = 0;
  ctx.fire = 0;
  pose(ctx);
  for (const p of parts) for (const m of p.meshes) {
    let on = !p.off;
    if (p.cut) {
      const sw = rad4(p.cut.sweep) * (now[p.cut.key] ?? 0) * open;
      m.userData.own.uSweep.value = sw;
      if (m.userData.cap) on = on && sw > 4e-3;
    }
    m.visible = on;
  }
  const lit = new Set(STEPS[clamp(Math.round(t), 0, LAST)].lit ?? []), pick2 = picked ?? hover;
  for (const p of parts) {
    p.u.uLit.value = pick2 ? p.name === pick2 ? 1 : 0 : lit.has(p.name) ? 1 : 0;
    p.u.uFlow.value = p.flow ?? 0;
    p.u.uRev.value = p.rev ?? 1e6;
    if (p.glow) p.u.uCol.value.set(...p.glow);
  }
  const N2 = now.night ?? 0, S2 = now.sky ?? 0, dk = bright(), a = mix3(dk ? BG.dusk : BG.day, dk ? BG.air : BG.sky, S2), b = mix3(dk ? BG.dusk2 : BG.day2, dk ? BG.air2 : BG.sky2, S2);
  shared.uNight.value = N2;
  shared.uFire.value = ctx.fire;
  shared.uFR.value = (FLAME?.reach ?? 1) ** 2;
  inkMat.uniforms.uBg.value.set(...mix3(a, BG.night, clamp(N2 * 1.25)));
  inkMat.uniforms.uBg2.value.set(...mix3(b, BG.night2, clamp(N2 * 1.25)));
  root.updateMatrixWorld(true);
  const f = flame.material.uniforms;
  f.uO.value.copy(ctx.flame.p);
  f.uX.value.copy(ctx.flame.d);
  f.uS.value = FLAME?.size ?? 1;
  f.uDia.value = FLAME?.diamonds ?? 0;
  shared.uFireP.value.copy(ctx.flame.p).addScaledVector(ctx.flame.d, 56 * f.uS.value);
  puffs.forEach((p, i) => {
    const s = ctx.smoke[i], u = p.material.uniforms;
    p.visible = !!s && s.a > 4e-3;
    if (!p.visible) return;
    u.uP.value.set(...s.p);
    u.uR.value = s.r;
    u.uA.value = s.a;
    u.uK.value = s.k ?? 1;
    u.uT.value.set(...s.tint ?? [1, 1, 1]);
  });
}
var unit = 1;
function aim() {
  const [x, y, z, w, h, yaw, tilt] = void 0 ? (void 0)(ctx, camAt(t)) : camAt(t), a = rad4(clamp(yaw + dy, -400, 400)), p = rad4(clamp(tilt + dp, -12, 84));
  unit = Math.max(w / W, h / (H * 0.8)) / zoom;
  V3.set(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p));
  cam.position.set(x, y, z).addScaledVector(V3, 3e3);
  cam.up.set(0, 1, 0);
  cam.lookAt(x, y, z);
  cam.left = -W / 2 * unit;
  cam.right = W / 2 * unit;
  cam.top = H / 2 * unit;
  cam.bottom = -H / 2 * unit;
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  aimSun(x, y, z, clamp(Math.hypot(W, H) * unit * 0.6 + 60, 160, 2600));
}
function draw() {
  pose2();
  aim();
  shared.uTime.value = time;
  shared.uFlick.value = 0.93 + 0.07 * Math.sin(time * 31) * Math.sin(time * 17.3 + 1);
  for (const m of mats) m.material = m.userData.depth;
  R.setRenderTarget(shadow);
  R.clear();
  R.render(scene, sun);
  for (const m of mats) m.material = m.userData.main;
  R.setRenderTarget(gb);
  R.setClearColor(0, 0);
  R.clear();
  R.render(scene, cam);
  const u = inkMat.uniforms;
  u.tC.value = gb.textures[0];
  u.tG.value = gb.textures[1];
  u.tD.value = gb.depthTexture;
  u.uPx.value = Math.max(1, Math.round(dpr * ss * 0.55));
  u.uUnit.value = 1 / (H * unit);
  u.uMm.value = clamp(unit * 1.5, 0.35, 8);
  u.uAsp.value = W / H;
  tmp.copy(shared.uFireP.value).project(cam);
  u.uGlow.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
  quad.material = inkMat;
  R.setRenderTarget(ink);
  R.render(qs, qc);
  if (ctx.fire > 0.01) {
    flame.material.uniforms.tD.value = gb.depthTexture;
    flame.material.uniforms.uV.value.copy(V3);
  }
  if (ctx.fire > 0.01 || puffs.some((p) => p.visible)) {
    flame.visible = ctx.fire > 0.01;
    for (const p of puffs) p.material.uniforms.uAsp.value.set(2 / (W * unit), 2 / (H * unit));
    R.render(fs, cam);
  }
  quad.material = outMat;
  outMat.uniforms.t.value = ink.texture;
  outMat.uniforms.uS.value = ss;
  R.setRenderTarget(null);
  R.render(qs, qc);
  label();
}
var pinKey = "";
var pinEls = [];
function where(p) {
  const g = G[p.on];
  const v = p.p ? new THREE5.Vector3(...p.p) : new THREE5.Vector3(p.x, p.r * Math.cos(rad4(p.a)), p.r * Math.sin(rad4(p.a)));
  return g.localToWorld(v).project(cam);
}
function place(list) {
  const pt = list.map(({ p }) => {
    const v = where(p);
    return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H];
  }), size2 = list.map(({ b }) => [b.offsetWidth, b.offsetHeight]), S2 = stage.getBoundingClientRect();
  const keep = [...[...stage.querySelectorAll("[data-keep]")].filter((e) => e.offsetWidth).map((e) => {
    const r = e.getBoundingClientRect();
    return [r.left - S2.left - 6, r.top - S2.top - 6, r.right - S2.left + 6, r.bottom - S2.top + 6];
  })];
  const mx = pt.reduce((s, q) => s + q[0], 0) / pt.length, my = pt.reduce((s, q) => s + q[1], 0) / pt.length, hit = (A, B2, g = 0) => Math.max(0, Math.min(A[2], B2[2]) - Math.max(A[0], B2[0]) + g) * Math.max(0, Math.min(A[3], B2[3]) - Math.max(A[1], B2[1]) + g), inside = (q, B2, g) => q[0] > B2[0] - g && q[0] < B2[2] + g && q[1] > B2[1] - g && q[1] < B2[3] + g, sm = Math.min(W, H);
  mask();
  const box4 = [];
  const pick2 = (i) => {
    const [w, h] = size2[i], [x, y] = pt[i];
    let best = null, bs = 1e9;
    const want = list[i].p.go;
    for (const f of [0.11, 0.17, 0.24, 0.32, 0.42]) for (let k = 0; k < 24; k++) {
      const an = k / 24 * Math.PI * 2, dx = Math.cos(an), dy2 = Math.sin(an), cx2 = clamp(x + dx * (f * sm + w * 0.42), 8 + w / 2, W - 8 - w / 2), cy = clamp(y + dy2 * (f * sm + h * 0.5), 8 + h / 2, H - 8 - h / 2), B2 = [cx2 - w / 2, cy - h / 2, cx2 + w / 2, cy + h / 2];
      let s = Math.hypot(cx2 - x, cy - y) * 0.5 - 34 * (dx * (x - mx) + dy2 * (y - my)) / (Math.hypot(x - mx, y - my) + 30) + 22 * Math.abs(dx) - (dy2 < 0 ? 8 : 0);
      if (want) s += 90 * (1 - (dx * want[0] + dy2 * want[1]) / Math.hypot(...want));
      s += covered(B2) * 130;
      for (const K of keep) s += hit(B2, K) * 3;
      box4.forEach((Q3, j) => {
        if (Q3 && j !== i) {
          s += hit(B2, Q3, 8) * 2;
          const ex = (Q3[0] + Q3[2]) / 2, ey = (Q3[1] + Q3[3]) / 2;
          for (const u of [0.25, 0.45, 0.65, 0.85]) {
            if (inside([x + (cx2 - x) * u, y + (cy - y) * u], Q3, 3)) s += 160;
            if (inside([pt[j][0] + (ex - pt[j][0]) * u, pt[j][1] + (ey - pt[j][1]) * u], B2, 3)) s += 160;
          }
        }
      });
      pt.forEach((q) => {
        if (inside(q, B2, 7)) s += 260;
      });
      if (s < bs) {
        bs = s;
        best = [cx2 - x, cy - y, B2];
      }
    }
    box4[i] = best[2];
    list[i].off = best;
  };
  for (let r = 0; r < 3; r++) for (let i = 0; i < list.length; i++) pick2(i);
}
function label() {
  const i = Math.round(t), show = Math.abs(t - i) < 0.015 && Math.abs(dy) < 55 && Math.abs(dp) < 40 && (open > 0.5 || i === 0), key = `${i}|${W}|${H}|${bright()}`;
  if (show && key !== pinKey) {
    pinKey = key;
    pins.replaceChildren();
    leads.replaceChildren();
    pinEls = (STEPS[i].pins ?? []).map((p) => {
      const b = document.createElement("span");
      b.textContent = p.text;
      pins.append(b);
      const l = document.createElementNS("http://www.w3.org/2000/svg", "path"), d = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      d.setAttribute("r", 3.2);
      leads.append(l, d);
      return { p, b, l, d };
    });
    words();
    hud?.(ctx);
    place(pinEls);
  }
  stage.dataset.pins = show ? "on" : "off";
  stage.dataset.night = now.night > 0.5 || bright() ? "yes" : "no";
  if (!show) return;
  for (const { p, b, l, d, off } of pinEls) {
    const v = where(p), x = (v.x * 0.5 + 0.5) * W, y = (0.5 - v.y * 0.5) * H, w = b.offsetWidth, h = b.offsetHeight, cx2 = clamp(x + off[0], 8 + w / 2, W - 8 - w / 2), cy = clamp(y + off[1], 8 + h / 2, H - 8 - h / 2);
    b.style.transform = `translate(${(cx2 - w / 2).toFixed(1)}px,${(cy - h / 2).toFixed(1)}px)`;
    const side = y > cy - h / 2 && y < cy + h / 2, ex = side ? x > cx2 ? cx2 + w / 2 : cx2 - w / 2 : clamp(x, cx2 - w / 2 + 8, cx2 + w / 2 - 8), ey = side ? cy : cy + (y > cy ? h / 2 : -h / 2);
    l.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);
    d.setAttribute("cx", x.toFixed(1));
    d.setAttribute("cy", y.toFixed(1));
  }
}
var title = $("#sTitle");
var body = $("#sBody");
var readout = $("[data-readout]");
var play = $("#play");
var scrub = $("#scrub");
var shown = -1;
function words() {
  const i = clamp(Math.round(playing || target !== t ? target : t), 0, LAST);
  if (i !== shown) {
    shown = i;
    const s = STEPS[i];
    title.textContent = s.title;
    body.textContent = s.body;
  }
  scrub.value = t;
  const name = picked ?? hover, r = name ?? read?.(ctx) ?? STEPS[i].read ?? "Drag to turn. Tap a part.";
  if (readout.textContent !== r) readout.textContent = r;
}
var raf = 0;
var last = 0;
var seen = true;
var slow = 0;
var SPEED = 0.42;
function tick(ms) {
  raf = 0;
  const gap = ms - last, dt = clamp(gap / 1e3 || 0.016, 0, 0.05);
  last = ms;
  let more = false;
  if (t !== target) {
    const d = target - t, far = Math.abs(target - from), v = dt * SPEED * Math.max(1, far * 0.8) / (far > 1.01 ? 1 : SLOW[clamp(Math.floor(d > 0 ? t : t - 1e-6), 0, LAST - 1)] ?? 1.6);
    t = Math.abs(d) <= v ? target : t + Math.sign(d) * v;
    more = true;
    dwell = 0;
    if (!drag) {
      const k = Math.exp(-dt * 3.2);
      dy *= k;
      dp *= k;
      zoom += (1 - zoom) * (1 - k);
    }
  } else if (playing) {
    dwell += dt;
    more = true;
    if (dwell > (HOLD?.[target] ?? 3.2)) {
      if (target < LAST) {
        from = t;
        target = Math.round(target) + 1;
      } else again();
    }
  }
  const near = Math.round(t);
  if (near !== at) {
    at = near;
    since = 0;
  } else if (Math.abs(t - near) < 0.02) since += dt;
  if (Math.abs(openTo - open) > 1e-3) {
    open += (openTo - open) * (1 - Math.exp(-dt * 6));
    more = true;
  } else open = openTo;
  if (!still.matches && live(ctx)) {
    time += dt;
    more = true;
  }
  const want = more || drag ? low : 1.5;
  if (ss !== want) {
    ss = want;
    size();
  }
  if (more || dirty) {
    dirty = false;
    draw();
    words();
    hud?.(ctx);
    if (more && gap < 400) {
      slow = gap > 45 ? slow + 1 : 0;
      if (slow > 14 && low > 0.8) {
        low = Math.max(0.75, low - 0.35);
        slow = 0;
      }
    }
  }
  if (more && seen) raf = requestAnimationFrame(tick);
}
var wake = () => {
  dirty = true;
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
};
function setPlay(on) {
  playing = on;
  play.textContent = on ? "Pause" : still.matches ? "Next" : "Play";
  play.setAttribute("aria-pressed", on);
}
var fading = 0;
function again() {
  if (fading) return;
  stage.classList.add("m3-fade");
  fading = setTimeout(() => {
    fading = 0;
    stage.classList.remove("m3-fade");
    if (!playing) return;
    from = t = 0;
    target = 0;
    dwell = 1;
    wake();
  }, 350);
}
function go(i) {
  setPlay(false);
  picked = null;
  from = t;
  target = clamp(i, 0, LAST);
  if (still.matches) t = target;
  words();
  setPlay(false);
  wake();
}
play.onclick = () => {
  if (playing) {
    setPlay(false);
    target = t;
  } else {
    if (t >= LAST) {
      t = 0;
    }
    from = t;
    target = Math.min(LAST, Math.floor(t + 1.0001));
    setPlay(true);
    if (still.matches) {
      t = target;
      setPlay(false);
    }
  }
  picked = null;
  wake();
};
scrub.max = LAST;
scrub.oninput = () => {
  setPlay(false);
  t = target = +scrub.value;
  wake();
};
var shownUp = (g) => !g || g.visible && shownUp(g.parent);
var ray = new THREE5.Raycaster();
var pts = /* @__PURE__ */ new Map();
var drag = null;
var pinch = 0;
function pick(e) {
  const b = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE5.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam);
  const ms = mats.filter((m) => !m.userData.cap && m.visible && shownUp(m.parent));
  for (const m of ms) m.material = m.userData.depth;
  const hits = ray.intersectObjects(ms, false);
  for (const m of ms) m.material = m.userData.main;
  for (const h of hits) {
    const HP = h.object.userData.part, L0 = h.object.worldToLocal(h.point.clone());
    if (HP.holes?.some(([x, a, r]) => Math.hypot(L0.x - x, ((Math.atan2(L0.z, L0.y) - rad4(a) + 9.42477) % 6.283185 - 3.14159) * Math.hypot(L0.y, L0.z)) < r)) continue;
    const p = h.object.userData.part;
    if (p.kind === 10 && p.rev < 1e5 && h.uv && h.uv.x > p.rev) continue;
    const s = h.object.userData.own.uSweep.value;
    if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(ray.ray.direction) > 0) {
      if (!(s > 0)) continue;
    }
    if (s > 2e-3) {
      const l = h.object.worldToLocal(h.point.clone());
      let a = (Math.atan2(l.z, l.y) - rad4(p.cut.from)) % (Math.PI * 2);
      if (a < 0) a += Math.PI * 2;
      if (a < s) continue;
    }
    return p.pick ? p.name : null;
  }
  return null;
}
canvas.addEventListener("pointerdown", (e) => {
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  canvas.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, dy, dp, moved: 0 };
  if (pts.size === 2) {
    const [a, b] = [...pts.values()];
    pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) / zoom;
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (pts.has(e.pointerId)) {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      zoom = clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch, 0.5, 6);
      drag.moved = 99;
      wake();
      return;
    }
    const x = e.clientX - drag.x, y = e.clientY - drag.y;
    drag.moved = Math.max(drag.moved, Math.hypot(x, y));
    if (drag.moved > 4 && (e.pointerType === "mouse" || drag.on || Math.abs(x) > Math.abs(y))) {
      drag.on = 1;
      if (playing) {
        setPlay(false);
        target = t;
      }
      dy = drag.dy - x * 0.32;
      dp = drag.dp + y * 0.28;
      wake();
    }
    return;
  }
  if (e.pointerType === "mouse") {
    const h = t === target ? pick(e) : null;
    if (h !== hover) {
      hover = h;
      canvas.style.cursor = h ? "pointer" : "grab";
      wake();
    }
  }
});
var lift = (e) => {
  if (pts.delete(e.pointerId) && drag && drag.moved <= 4 && e.type === "pointerup") {
    const h = pick(e);
    picked = h && h !== picked ? h : null;
    hover = null;
    wake();
  }
  if (!pts.size) {
    drag = null;
    wake();
  }
};
canvas.addEventListener("pointerup", lift);
canvas.addEventListener("pointercancel", lift);
canvas.addEventListener("pointerleave", () => {
  if (hover) {
    hover = null;
    wake();
  }
});
canvas.addEventListener("wheel", (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault();
  zoom = clamp(zoom * Math.exp(-e.deltaY * 4e-3), 0.5, 6);
  wake();
}, { passive: false });
canvas.addEventListener("keydown", (e) => {
  const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key];
  if (k) {
    dy += k[0];
    dp += k[1];
    e.preventDefault();
    wake();
  }
});
new ResizeObserver(() => {
  size();
  wake();
}).observe(stage);
new IntersectionObserver(([e]) => {
  if (seen === e.isIntersecting) return;
  seen = e.isIntersecting;
  if (seen) {
    size();
    wake();
  } else {
    gb.dispose();
    ink.dispose();
    shadow.dispose();
  }
}).observe(stage);
var begun = false;
new IntersectionObserver(([e]) => {
  if (e.isIntersecting && !begun && !still.matches) {
    begun = true;
    setTimeout(() => {
      if (t === 0 && !drag) {
        dwell = 0;
        setPlay(true);
        wake();
      }
    }, 700);
  }
}, { threshold: 0.35 }).observe(stage);
setup?.(ctx);
size();
setPlay(false);
wake();
host.dataset.live = "yes";
host.__m = { fits, set: (v, o = {}) => {
  setPlay(false);
  t = target = v;
  at = Math.round(v);
  since = o.since ?? 2;
  dy = o.dy ?? 0;
  dp = o.dp ?? 0;
  zoom = o.zoom ?? 1;
  if (o.open !== void 0) open = openTo = o.open;
  time = o.time ?? time;
  dirty = true;
  draw();
  words();
  hud?.(ctx);
}, parts, state: () => ({ t, ss, W, H, since, playing }), off: () => pinEls.map((e) => e.p.text) };
