// work/gimbal/engine.js
import * as THREE4 from "./three.module.min.js";

// work/gimbal/model.js
import * as THREE3 from "./three.module.min.js";
import { TAU as TAU2, rad as rad2, lathe as lathe2, tubeGeo as tubeGeo2, rodGeo as rodGeo2, plate as plate2, disc as disc2, hole as hole2, box as box2, merge as merge2, slab as slab2, up as up2, sweep as sweep2, curve as curve2 } from "./kit.js";

// work/gimbal/core.js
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
function add(g, name, geometry, color, { kind = 0, cut, polys, pick: pick2 = true, map, axis = [1, 0, 0], slot, holes, rect: rect2, twoSided = false, len, gap } = {}) {
  const p = { name, group: g, id: 1 + nextId++ * 37 % 254, color: new THREE.Color(color), kind, pick: pick2, map, axis, slot, holes, rect: rect2, twoSided, len, gap, cut, meshes: [] };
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
var print = { kind: 12 };
var host = document.querySelector('[data-model="tvc-gimbal"]');
var el = (n) => host.querySelector(`[data-m3="${n}"]`);

// work/gimbal/parts.js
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
var lenOf = (p) => p.reduce((a, q, i) => i ? a + q.distanceTo(p[i - 1]) : 0, 0);
var wire = (g, name, pts2, c, r = 0.8, o = {}) => add(g, name, sweep(pts2, r, 8), c, { kind: 10, len: lenOf(pts2), ...o });
var ribbon = (g, name, L, cols, off, r = 0.55, o = {}, k = 60) => cols.map((c, i) => {
  const d = (i - (cols.length - 1) / 2) * r * 2.1;
  return wire(g, name, curve(L.map((p) => p.map((v, j) => v + off[j] * d)), k), c, r, o);
});
var MOT = { L: 114, r: 14.5 };
function motor(g, x0, key, { up: nu = false, turn = 0 } = {}) {
  const x1 = x0 + MOT.L, cut = key && { key, from: 8, sweep: 144 }, P = (q) => ({ cut, polys: [q] }), nz = [[x1 - 15, 0.01], [x1 - 15, 12.2], [x1 - 1.2, 12.2], [x1 - 1.2, 6.4], [x1 - 8, 2.3], [x1 - 13, 2.3], [x1 - 13, 0.01]];
  add(g, "F15-0 motor: paper case", tubeGeo(x0, x1, 12.2, 14.42, 96), C.case, { kind: 2, ...P(rect(x0, x1, 12.2, 14.42)) });
  add(g, "F15-0 motor: black powder", lathe([[x0 + 23, 0.01], [x0 + 23, 12.15], [x1 - 15, 12.15], [x1 - 15, 0.01]], 72), C.powder, { kind: 11, ...P([[x0 + 23, 0.01], [x0 + 23, 12.15], [x1 - 15, 12.15], [x1 - 15, 0.01]]) });
  add(g, "F15-0 motor: clay nozzle", lathe(nz, 72), C.clay, { kind: 11, ...P(nz) });
  const cy = new THREE2.CylinderGeometry(14.5, 14.5, 78, 96, 1, true).toFlat().rotateY(rad(turn)).applyMatrix4(nu ? new THREE2.Matrix4().set(0, 1, 0, x0 + 66, 1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1) : new THREE2.Matrix4().set(0, -1, 0, x0 + 66, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), w = TAU * 14.5, t2 = [0, 1].map((q, i) => ["#", 0, i ? 71 : 0, w, 7, "#3a3f47"]);
  for (const x of [w * 0.02, w * 0.52]) t2.push(["F15-0", x + 20, 28, 13, "center", "#23262b", 800], ["29 x 114 mm", x + 20, 42, 5.4, "center", "#23262b"], ["49.6 N·s   3.45 s", x + 20, 50.5, 4.8, "center", "#23262b"]);
  add(g, "F15-0 motor (Estes, 29 x 114 mm)", cy, 15986920, { kind: 9, cut, map: lab(t2, w, 78, "#ffffff", "#23262b", 12) });
}
var SV = { back: 22.8 - 6, front: 6, w: 6.1, h: 26.5 };
function servo(g, tag) {
  const N = `MG90D servo ${tag}`, b = (x0, x1, y0, y1, z0, z1, r = 0) => box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  add(g, N, merge([b(-16.8, 6, -6.1, 6.1, -26.5, -22.4), b(-16.8, 6, -6.1, 6.1, -9.8, -4)]), C.servo);
  add(g, N, b(-16.75, 5.95, -6.05, 6.05, -22.4, -9.8), 4014923);
  const ear = new THREE2.Shape();
  ear.moveTo(-21.5, -6.05);
  ear.lineTo(10.7, -6.05);
  ear.lineTo(10.7, 6.05);
  ear.lineTo(-21.5, 6.05);
  ear.closePath();
  for (const x of [8.4, -19.2]) hole(ear, x, 0, 1.1);
  add(g, N, new THREE2.ExtrudeGeometry(ear, { depth: 2.4, bevelEnabled: false, curveSegments: 12 }).toFlat().translate(0, 0, -7), C.servo);
  const cz = (r, z0, z1, x = 0, st = 36, bv = 0.3) => rodGeo(z0, z1, r, st, bv).rotateY(-Math.PI / 2).translate(x, 0, 0);
  add(g, N, merge([cz(5.9, -4, 0), cz(2.9, -4, -0.6, -7.2, 24)]), C.servo);
  add(g, N + ": metal output gear", cz(2.4, 0, 2.9, 0, 24, 0.2), C.brass, metal);
  add(g, N, new THREE2.PlaneGeometry(19, 9.4).toFlat().rotateX(Math.PI / 2).rotateY(0).translate(-5.4, -6.16, -16), 16777215, { kind: 9, map: lab([["MG90D", 9.5, 3.6, 4.2, "center", "#fff", 800], ["metal gear", 9.5, 7.2, 2.2, "center", "#d8dde2"]], 19, 9.4, "#2c6fb3", "#fff") });
  add(g, N, new THREE2.PlaneGeometry(19, 9.4).toFlat().rotateX(-Math.PI / 2).rotateZ(0).translate(-5.4, 6.16, -16), 16777215, { kind: 9, map: lab([["MG90D", 9.5, 3.6, 4.2, "center", "#fff", 800], ["metal gear", 9.5, 7.2, 2.2, "center", "#d8dde2"]], 19, 9.4, "#2c6fb3", "#fff") });
  add(g, N, b(-18.4, -16.8, -2.6, 2.6, -25.6, -23.4), C.black);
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
  const cut = { key: cutKey, from: 100, sweep: 150 };
  const I = [[-15, 11.5], [-13, 11.5], [-13, 14.7], [15, 14.7], [15, 18.2], [14.5, 18.7], [-14.5, 18.7], [-15, 18.2]];
  add("inner", "Inner ring, holds the motor", lathe(I, 120), C.inner, { ...print, cut, polys: [I], holes: [[0, 90, 1.6], [0, 270, 1.6]] });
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
  add("outer", "Outer ring", lathe(ringP(...GM.out), 132), C.outer, { ...print, cut, polys: [ringP(...GM.out)], holes: [[0, 90, 1.45], [0, 270, 1.45], [0, 0, 1.6], [0, 180, 1.6]] });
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
  add("fix", "Fixed ring", lathe(ringP(...GM.fix), 144), C.fixed, { ...print, cut, polys: [ringP(...GM.fix)], holes: [[0, 0, 1.45], [0, 180, 1.45]] });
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
var QT = [C.wire, C.red, C.blue, C.yellow];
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

// work/gimbal/model.js
var PIV = 190;
var FLAME = { size: 0.62, reach: 0.5, diamonds: 0 };
var PUFFS = 0;
group("hang");
G.hang.position.y = PIV;
G.hang.rotation.z = -Math.PI / 2;
gimbal("hang", { cutKey: "gcut", mcut: "gcut", label: { turn: -40 } });
group("stand");
group("clampS", "stand");
add("stand", "Plywood base", slab2(-122, -78, 84, 78, 4, -12, 0, 0.8), C.birch, { kind: 1, axis: [0, 1, 0] });
add("stand", "Rubber feet", merge2([[-108, -64], [-108, 64], [70, -64], [70, 64]].map(([x, z]) => up2(x, z, -18, -12, 9, 30, 1))), C.black);
add("stand", "Upright (2x4 scrap)", box2(-90, 112, 0, 38, 224, 89), C.pine, { kind: 13, axis: [0, 1, 0] });
add("stand", "Wood screws", merge2([[-90, -34], [-90, 34]].flatMap(([x, z]) => [0].map(() => up2(x + 30, z, 0, 1.6, 4, 26, 0.5)))), C.steel, metal);
for (const z of [-34, 34]) add("stand", "Corner bracket", merge2([box2(-59, 1.2, z, 24, 2.4, 18), box2(-69.8, 14, z, 2.4, 28, 18)]), C.steel, metal);
add("stand", "Wood screws", merge2([-34, 34].flatMap((z) => [up2(-54, z, 2.4, 4, 3.6, 24, 0.5), rodGeo2(-68.6, -67, 3.6, 24, 0.5).translate(0, 20, z)])), C.steel, metal);
{
  const h = group("clamp", "clampS");
  h.position.y = PIV;
  h.rotation.z = -Math.PI / 2;
  const s = new THREE3.Shape();
  s.absarc(0, 0, 36.5, rad2(-158), rad2(158), false);
  s.lineTo(-71, 18);
  s.lineTo(-71, -18);
  s.closePath();
  hole2(s, 0, 0, 30.85);
  add("clamp", "Printed clamp, grips the fixed ring", plate2(s, -6, 6, 72, 0.6), 5857643, { ...print, holes: [[0, 60, 1.7], [0, -60, 1.7]] });
  add("clamp", "Printed clamp, grips the fixed ring", merge2([box2(0, -69.4, 0, 44, 3.2, 52)]), 5857643, print);
  add("clamp", "M3 screws, hold the ring in the clamp", merge2([60, -60].map((d) => rodGeo2(30.6, 40.5, 1.5, 20).applyMatrix4(new THREE3.Matrix4().set(0, 1, 0, 0, Math.cos(rad2(d)), 0, -Math.sin(rad2(d)), 0, Math.sin(rad2(d)), 0, Math.cos(rad2(d)), 0, 0, 0, 0, 1))).concat([60, -60].map((d) => rodGeo2(36.6, 39.6, 2.9, 24, 0.5).applyMatrix4(new THREE3.Matrix4().set(0, 1, 0, 0, Math.cos(rad2(d)), 0, -Math.sin(rad2(d)), 0, Math.sin(rad2(d)), 0, Math.cos(rad2(d)), 0, 0, 0, 0, 1))))), C.steel, metal);
  add("clamp", "Wood screws", merge2([[-16, -20], [-16, 20], [16, -20], [16, 20]].map(([x, z]) => rodGeo2(0, 1.8, 3.2, 24, 0.5).applyMatrix4(new THREE3.Matrix4().set(0, 0, 1, x, 1, 0, 0, -67.8, 0, 1, 0, z, 0, 0, 0, 1)))), C.steel, metal);
}
{
  const S = 74, k = PIV, cv = document.createElement("canvas");
  cv.width = cv.height = 1024;
  const c = cv.getContext("2d"), u = 1024 / S;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, 1024, 1024);
  c.strokeStyle = "#33363b";
  c.fillStyle = "#33363b";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = "600 30px ui-sans-serif,system-ui,sans-serif";
  for (let d = 1; d <= 5; d++) {
    c.lineWidth = d === 5 ? 7 : 3;
    c.beginPath();
    c.arc(512, 512, k * Math.tan(rad2(d)) * u, 0, TAU2);
    c.stroke();
  }
  c.lineWidth = 2;
  for (const [a, b, e, f] of [[512, 230, 512, 794], [230, 512, 794, 512]]) {
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(e, f);
    c.stroke();
  }
  c.fillText("5° ring", 512, 205);
  c.fillText("each ring is 1 degree of tilt", 512, 900);
  add("stand", "Paper target, one ring per degree", slab2(-S / 2, -S / 2, S / 2, S / 2, 1, 0, 0.3), 16777215);
  const m = new THREE3.CanvasTexture(cv);
  m.anisotropy = 8;
  add("stand", "Paper target, one ring per degree", new THREE3.PlaneGeometry(S, S).toFlat().rotateX(-Math.PI / 2).translate(0, 0.36, 0), 16777215, { kind: 9, map: m });
}
group("aim", "mot");
var aimP = add("aim", "Where the thrust points", rodGeo2(0, 1, 0.55, 12), C.red, { kind: 15 });
group("spot", "stand");
var spotP = add("spot", "Where the thrust points", up2(0, 0, 0.4, 0.9, 2, 24), C.red, { kind: 15 });
var SW = [C.brown, C.red, C.orange];
group("leads");
var leadW = [ribbon("leads", "Servo 1 cable (signal, 5 V, ground)", [[15, PIV + 57.6, -21.5], [15, PIV + 70, -24], [-2, PIV + 78, -34], [-40, PIV + 62, -40], [-68, PIV + 30, -48.4], [-80, PIV - 20, -46], [-82, PIV - 70, -45.6]], SW, [0.3, 0.2, 1]), ribbon("leads", "Servo 2 cable (signal, 5 V, ground)", [[21.5, PIV + 54.6, 15], [21, PIV + 66, 17], [4, PIV + 76, 30], [-40, PIV + 60, 46], [-68, PIV + 34, 48.6], [-80, PIV - 14, 46], [-82, PIV - 70, 45.6]], SW, [0.3, 0.2, 1])].flat();
group("push");
add("push", "Sideways push", merge2([rodGeo2(0, 1, 1.6, 18)]), C.glue, { kind: 15 });
group("tip");
add("tip", "Sideways push", lathe2([[0, 0.01], [0, 5], [11, 0.01]], 28), C.glue, { kind: 15 });
var fits = () => gimbalFits();
var TRACKS = {
  ex: [[0.15, 0], [0.9, 1], [1.1, 1], [1.5, 0]],
  st: [[0.05, 0], [0.5, 1], [3.95, 1], [4.6, 0], [9.2, 0], [9.6, 1]],
  oA: [[1.2, 0], [1.55, 1], [2.25, 1], [2.75, 0]],
  pA: [[0.15, 0], [0.9, 1], [2.78, 1], [2.96, 0]],
  fA: [[1.15, 0], [1.55, 1], [3.15, 1], [3.68, 0]],
  pB: [[0.15, 0], [0.9, 1], [3.72, 1], [3.94, 0]],
  sS: [[0.15, 0], [0.9, 1], [4.3, 1], [4.78, 0]],
  sc: [[0.15, 0], [0.9, 1], [4.78, 1], [4.96, 0]],
  rk: [[0.15, 0], [0.9, 1], [5.35, 1], [5.85, 0]],
  mS: [[1.12, 0], [1.4, 1], [1.6, 1], [1.94, 0]],
  gcut: [[1.45, 0], [1.75, 1], [2.12, 1], [2.45, 0]],
  ld: [[0.02, 1], [0.1, 0], [5.86, 0], [6, 1], [9.05, 1], [9.25, 0]],
  lay: [[0.2, 0], [0.9, 1], [2.15, 1], [2.75, 0]],
  w0: [[0.02, 1], [0.14, 0], [8.25, 0], [8.9, 1], [9.08, 1], [9.4, 0]],
  w1: [[6.2, 0], [6.8, 1], [7.1, 1], [7.4, 0]],
  w2: [[7.45, 0], [7.9, 1], [8.1, 1], [8.3, 0]],
  w3: [[9.4, 0], [9.75, 1]],
  aim: [[0.02, 1], [0.1, 0], [6.3, 0], [6.7, 1], [9.1, 1], [9.3, 0]],
  night: [[9.3, 0], [9.7, 0.7]],
  fire: [[9.6, 0], [9.9, 1]]
};
var SLOW = [1.7, 1.7, 1.8, 1.8, 1.6, 1.5, 1.4, 1.2, 1.4, 1.8];
var HOLD = { 0: 5, 7: 5.5, 8: 5.5, 9: 8, 10: 6 };
var CAMS = {
  wide: [[-14, 118, 0, 380, 292, 34, 18], [42, 194, 0, 370, 170, 24, 22], [36, 190, 0, 190, 80, 18, 22], [2, 176, 0, 190, 122, 34, 30], [4, 206, 4, 250, 156, 34, 26], [4, 214, 4, 200, 136, 40, 22], [6, 214, 6, 170, 108, 44, 20], [-6, 132, 0, 330, 262, 8, 12], [0, 132, 0, 330, 262, 78, 12], [-10, 122, 0, 380, 292, 40, 24], [0, 112, 0, 420, 300, 12, 8]],
  tall: [[-14, 116, 0, 270, 300, 34, 18], [6, 152, 8, 260, 350, 36, 16], [2, 160, 0, 130, 170, 28, 12], [2, 176, 0, 120, 124, 34, 30], [0, 206, 4, 170, 170, 34, 26], [4, 214, 4, 130, 140, 40, 22], [6, 214, 6, 112, 116, 44, 20], [-14, 132, 0, 232, 272, 8, 12], [0, 132, 0, 200, 272, 78, 12], [-10, 120, 0, 260, 300, 40, 24], [0, 110, 0, 240, 330, 12, 8]]
};
var manual = { on: 0, a: 0, b: 0 };
var cur = { a: 0, b: 0, L: null };
var live = ({ now: now2 }) => now2.w0 + now2.w1 + now2.w2 + now2.w3 > 1e-3 || now2.fire > 1e-3;
var F = group("fpt", "mot");
F.position.x = GM.exit;
var F2 = group("fpt2", "mot");
F2.position.x = GM.exit + 10;
function pose(x) {
  const { now: n, t: t2, still: still2 } = x, T = still2 ? 1.1 : x.time, q = (g, on2) => {
    for (const p of parts) if (p.group === g) p.off = !on2;
  };
  const s1 = Math.sin(T * 1.7), s2 = Math.sin(T * 1.15 + 1.2);
  let a = n.w0 * 4.4 * s1 + n.w1 * 5 * Math.sin(T * 1.9 + 0.4) + n.w3 * 5 * Math.sin(T * 1.1 + 0.6), b = n.w0 * 4.4 * s2 * Math.cos(T * 0.5) + n.w2 * 5 * Math.sin(T * 1.9 + 0.4);
  if (manual.on && Math.abs(t2 - 9) < 0.3) {
    a = manual.a * n.w0;
    b = manual.b * n.w0;
  }
  cur.a = a;
  cur.b = b;
  cur.L = steer(a, b);
  const ly = x.view === "wide" ? n.lay : 0;
  G.hang.rotation.z = -Math.PI / 2 * (1 - ly);
  G.hang.position.y = PIV;
  G.stand.position.y = -430 * n.st;
  G.stand.visible = n.st < 0.99;
  const X = (g, x2, y = 0, z = 0) => G[g].position.set(x2, y, z);
  X("fix", -52 * n.ex - 230 * n.fA);
  q("fix", n.fA < 0.98);
  X("outer", 12 * n.ex - 220 * n.oA);
  q("outer", n.oA < 0.98);
  X("inner", 40 * n.ex + 220 * n.oA);
  X("mot", 62 * n.ex + 122 * n.mS);
  for (const [g, s, k] of [["pinAa", 1, "pA"], ["pinAb", -1, "pA"]]) {
    X(g, 0, 0, s * 24 * n[k]);
    G[g].visible = n.oA < 0.6 || t2 < 1.3;
  }
  for (const [g, s] of [["pinBa", 1], ["pinBb", -1]]) {
    X(g, -52 * n.ex, s * 26 * n.pB);
    G[g].visible = n.fA < 0.6;
  }
  const on = t2 < 1.5 || t2 > 4.28;
  G.sv1.visible = G.sv2.visible = on;
  X("sv1", GM.S1[0] - 52 * n.ex, GM.S1[1] + 10 * n.sS, GM.S1[2] + 58 * n.sS);
  X("sv2", GM.S2[0] - 52 * n.ex, GM.S2[1] - 58 * n.sS, GM.S2[2] + 10 * n.sS);
  X("scr1", 0, 0, 16 * n.sc);
  X("scr2", 0, 0, 16 * n.sc);
  G.scr1.visible = G.scr2.visible = t2 < 1.5 || t2 > 4.6;
  const r = t2 < 1.5 || t2 > 5.3;
  for (const g of ["rodk1", "rodk2"]) G[g].visible = r;
  if (n.rk > 0) {
    G.rodk1.position.y += 34 * n.rk;
    G.rodk1.position.z += 26 * n.rk;
    G.rodk1.position.x += -10 * n.ex;
    G.rodk2.position.z += 34 * n.rk;
    G.rodk2.position.y -= 26 * n.rk;
    G.rodk2.position.x += -10 * n.ex;
  }
  G.leads.visible = n.ld > 0.02;
  for (const p of leadW) {
    p.rev = n.ld >= 0.999 ? 1e6 : n.ld * p.len;
  }
  root.updateMatrixWorld(true);
  const o = F.getWorldPosition(new THREE3.Vector3()), d = F2.getWorldPosition(new THREE3.Vector3()).sub(o).normalize(), L = (o.y - 0.4) / Math.max(0.2, -d.y), aim2 = n.aim > 0.02 && n.st < 0.01;
  G.aim.visible = aim2;
  G.spot.visible = aim2;
  G.aim.position.x = GM.exit - 8;
  G.aim.scale.set((L + 8) * n.aim, 1, 1);
  if (aim2) G.spot.position.set(o.x + d.x * L, 0, o.z + d.z * L);
  x.fire = n.fire * (0.92 + 0.08 * Math.sin(T * 40));
  x.flame.p.copy(o);
  x.flame.d.copy(d);
  const px = -d.x, pz = -d.z, m = Math.hypot(px, pz), ln = Math.max(0.01, m * 90 * 5 * n.fire), sh = n.fire > 0.02 && m > 4e-3;
  G.push.visible = G.tip.visible = sh;
  if (sh) {
    const an = Math.atan2(-pz, px), y = PIV;
    G.push.position.set(0, y, 0).add(new THREE3.Vector3(px, 0, pz).normalize().multiplyScalar(40));
    G.push.rotation.y = G.tip.rotation.y = an;
    G.push.scale.set(ln, 1, 1);
    G.tip.position.copy(G.push.position).add(new THREE3.Vector3(px, 0, pz).normalize().multiplyScalar(ln));
  }
}
var f1 = (v) => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + "°";
function setup(x) {
  const A = el("tA"), B = el("tB"), oA = el("oA"), oB = el("oB"), re = el("auto");
  const on = () => {
    manual.on = 1;
    manual.a = +A.value;
    manual.b = +B.value;
    oA.textContent = f1(manual.a);
    oB.textContent = f1(manual.b);
    re.hidden = false;
    if (x.step !== 9 || Math.abs(x.t - 9) > 0.02) x.go(9);
    x.wake();
  };
  A.oninput = B.oninput = on;
  re.onclick = () => {
    manual.on = 0;
    re.hidden = true;
    A.value = B.value = 0;
    oA.textContent = oB.textContent = "0.0°";
    x.wake();
  };
  el("hud").innerHTML = `<div style="display:flex;gap:12px;align-items:center"><svg width="84" height="84" viewBox="-42 -42 84 84"><circle class="g" r="38"/><circle class="g" r="30.4"/><circle class="g" r="22.8"/><circle class="g" r="15.2"/><circle class="g" r="7.6"/><path class="g" d="M-38 0H38M0-38V38"/><path class="c" data-m3="trail"/><circle data-m3="dot" r="4" fill="#d9372b"/></svg><div><b>Tilt</b><br><span data-m3="h1"></span><br><span data-m3="h2"></span></div><div data-m3="h3w"><b>Servo arms</b><br><span data-m3="h3"></span><br><span data-m3="h4"></span></div></div>`;
}
var trail = [];
var tStep = 0;
function hud(x) {
  const e = el("hud"), s = x.step;
  if (s !== tStep) {
    tStep = s;
    trail.length = 0;
  }
  const f = s === 10, on = Math.abs(x.t - s) < 0.02 && s >= 7;
  e.dataset.on = on ? "yes" : "no";
  if (!on) {
    trail.length = 0;
    return;
  }
  const px = cur.b * 7.6, py = -cur.a * 7.6;
  trail.push([px, py]);
  if (trail.length > 90) trail.shift();
  el("trail").setAttribute("d", "M" + trail.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L"));
  const d = el("dot");
  d.setAttribute("cx", px);
  d.setAttribute("cy", py);
  el("h1").textContent = f ? `${Math.hypot(cur.a, cur.b).toFixed(1)}° lean` : `Ring 1: ${f1(cur.a)}`;
  el("h2").textContent = f ? `${(14.4 * Math.sin(rad2(Math.hypot(cur.a, cur.b)))).toFixed(1)} N sideways` : `Ring 2: ${f1(cur.b)}`;
  el("h3w").hidden = f;
  el("h3").textContent = `1: ${f1(deg(cur.L.h1))}`;
  el("h4").textContent = `2: ${f1(deg(cur.L.h2))}`;
}

// work/gimbal/steps.js
var STEPS = [
  { "title": "The gimbal", "body": "The motor hangs inside two rings. Two small servos tip the rings, so the motor can point a little in any direction.", "pins": [{ "on": "fix", "p": [0, -29, 12], "text": "Gimbal" }, { "on": "sv1", "p": [-10, 0, -18], "text": "Servo 1" }, { "on": "sv2", "p": [-10, 0, -18], "text": "Servo 2" }, { "on": "mot", "p": [70, 0, 14.5], "text": "F15-0 motor" }, { "on": "stand", "p": [22, 0.4, 14], "text": "Paper target" }] },
  { "title": "Every part", "body": "Three printed rings, four steel pins, two servos, two pushrods and the motor.", "pins": [{ "on": "fix", "p": [0, -29, 10], "text": "Fixed ring" }, { "on": "outer", "p": [0, -22, 10], "text": "Outer ring" }, { "on": "inner", "p": [8, -14, 12], "text": "Inner ring" }, { "on": "mot", "p": [80, 0, 14.5], "text": "Motor" }, { "on": "pinBa", "p": [0, 29, 0], "text": "Steel pin" }, { "on": "sv1", "p": [-10, 0, -10], "text": "MG90D servo" }, { "on": "rodk1", "p": [-11, 0, 2.4], "text": "Pushrod" }, { "on": "scr1", "p": [8.4, 0, -3], "text": "Servo screw" }] },
  { "title": "Motor and inner ring", "body": "The motor slides in until it hits a lip. That lip carries the thrust into the rocket.", "lit": ["Inner ring, holds the motor"], "pins": [{ "on": "inner", "p": [-14, 0, 13], "text": "Lip stops the motor" }, { "on": "inner", "p": [6, -8, 17], "text": "Inner ring" }, { "on": "mot", "p": [44, -5, 8], "text": "Black powder" }, { "on": "mot", "p": [97, -5, 8], "text": "Clay nozzle" }] },
  { "title": "First axis", "body": "Two steel pins join the inner ring to the outer ring, so the motor can rock one way.", "lit": ["Steel pin (3 x 10 mm)"], "pins": [{ "on": "pinAa", "p": [0, 0, 23], "text": "Steel pin" }, { "on": "outer", "p": [0, 20.2, 14.2], "text": "Outer ring" }, { "on": "inner", "p": [-15, -10, 13], "text": "Inner ring" }, { "on": "outer", "p": [-14, -4.4, 25], "text": "Tab for a pushrod" }] },
  { "title": "Second axis", "body": "Two more pins, a quarter turn around, join the outer ring to the fixed ring.", "pins": [{ "on": "pinBa", "p": [0, 29, 0], "text": "Pin 3" }, { "on": "fix", "p": [0, -20, 21], "text": "Fixed ring" }, { "on": "fix", "p": [-50, 14, -5.5], "text": "Servo bracket" }, { "on": "mot", "p": [30, 0, 14.5], "text": "Motor" }] },
  { "title": "Servos", "body": "Each servo sits in its own bracket. Servo 1 runs the inner ring and servo 2 runs the outer ring.", "lit": ["Servo screws (M2)"], "pins": [{ "on": "sv1", "p": [-10, 0, -16], "text": "Servo 1" }, { "on": "sv2", "p": [-10, 0, -16], "text": "Servo 2" }, { "on": "horn1", "p": [0, 6, 2.4], "text": "Servo arm" }, { "on": "scr1", "p": [-19.2, 0, -3], "text": "M2 screw" }] },
  { "title": "Pushrods", "body": "Stiff steel wire links each servo arm to a tab on its ring.", "lit": ["Pushrod 1 (music wire, 0.047 in)", "Pushrod 2 (music wire, 0.047 in)"], "pins": [{ "on": "rodk1", "p": [-11, 0, 2.4], "text": "Pushrod 1" }, { "on": "rodk2", "p": [-11, -2.4, 0], "text": "Pushrod 2" }, { "on": "inner", "p": [-17, 25, 5.4], "text": "Inner ring tab" }, { "on": "horn1", "p": [0, 10, 2.4], "text": "Servo arm" }] },
  { "title": "Tilting the inner ring", "body": "The servo arm turns about 12.5° to tilt the motor 5°. The red dot shows where the thrust points.", "pins": [{ "on": "inner", "p": [8, 0, 18.7], "text": "Inner ring rocks" }, { "on": "rodk1", "p": [-11, 0, 2.4], "text": "Pushrod 1 slides" }, { "on": "stand", "p": [24, 0.4, 12], "text": "Red dot moves" }] },
  { "title": "Tilting the outer ring", "body": "Same idea, a quarter turn around. The inner ring and the motor ride along.", "pins": [{ "on": "outer", "p": [0, 0, -24.7], "text": "Outer ring rocks" }, { "on": "rodk2", "p": [-11, -2.4, 0], "text": "Pushrod 2 slides" }, { "on": "stand", "p": [10, 0.4, -24], "text": "Red dot moves" }] },
  { "title": "Any direction", "body": "Both servos together can point the motor anywhere inside a 5° circle. The two sliders move the rings by hand.", "pins": [{ "on": "mot", "p": [80, 0, 14.5], "text": "Motor" }, { "on": "stand", "p": [24, 0.4, 10], "text": "Stay inside the 5° ring" }] },
  { "title": "Why it steers", "body": "At about 14 newtons of thrust, a 5° lean pushes the tail sideways with about 1.2 newtons.", "pins": [{ "on": "tip", "p": [4, 0, 0], "text": "Sideways push" }, { "on": "mot", "p": [100, 0, 6], "text": "Flame leans one way" }] }
];

// work/gimbal/engine.js
var $ = (s) => host.querySelector(s.replace(/^#/, ".m3-")) ?? document.createElement("button");
var rad3 = (d) => d * Math.PI / 180;
var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
var ease = (u) => {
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
    return v + (w - v) * ease((t2 - a) / (b - a));
  }
  return list[list.length - 1][1];
};
var TRACK = Object.fromEntries(Object.entries(TRACKS).map(([k, v]) => [k, keys(v)]));
var CAMS2 = CAMS;
var view = "wide";
var camAt = (t2) => {
  const L = CAMS2[view], i = clamp(Math.floor(t2), 0, LAST - 1), u = ease(t2 - i);
  return L[i].map((v, k) => k === 3 || k === 4 ? Math.exp(Math.log(v) + (Math.log(L[i + 1][k]) - Math.log(v)) * u) : v + (L[i + 1][k] - v) * u);
};
var R;
try {
  R = new THREE4.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
} catch {
  $("#nogl").hidden = false;
  throw new Error("no WebGL");
}
R.outputColorSpace = THREE4.LinearSRGBColorSpace;
R.autoClear = false;
THREE4.ColorManagement.enabled = false;
for (const p of parts) {
  const h = p.color.getHex(THREE4.LinearSRGBColorSpace);
  p.rgb = [p.color.r, p.color.g, p.color.b];
}
var scene = new THREE4.Scene();
scene.add(root);
var FAR = 6400;
var cam = new THREE4.OrthographicCamera(-1, 1, 1, -1, 1, FAR);
var sun = new THREE4.OrthographicCamera(-1, 1, 1, -1, 1, 6e3);
var lightDir = new THREE4.Vector3(-260, 800, 430).normalize();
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
var shared = { uSun: { value: new THREE4.Matrix4() }, uBias: { value: 1e-3 }, uFireP: { value: new THREE4.Vector3() }, uFR: { value: 1 }, uShadow: { value: null }, uL: { value: lightDir }, uFire: { value: 0 }, uFlick: { value: 1 }, uNight: { value: 0 }, uTime: { value: 0 } };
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
var white = new THREE4.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
white.needsUpdate = true;
var mats = [];
for (const p of parts) for (const m of p.meshes) {
  const cap = !!m.userData.cap, own = { uFrom: { value: p.cut ? rad3(p.cut.from) : 0 }, uSweep: { value: 0 }, uCap: { value: cap }, uSlot: { value: new THREE4.Vector4(...p.slot ?? [0, 0, 0, 0]) }, uHole: { value: Array.from({ length: 5 }, (_, i) => new THREE4.Vector3(...p.holes?.[i] ? [p.holes[i][0], rad3(p.holes[i][1]), p.holes[i][2]] : [0, 0, 0])) }, uHoles: { value: p.holes?.length ?? 0 }, uRect: { value: new THREE4.Vector4(...p.rect ? [p.rect[0], rad3(p.rect[1]), p.rect[2], p.rect[3]] : [0, 0, 0, 0]) } };
  p.u ??= { uCol: { value: new THREE4.Vector3(...p.rgb) }, uId: { value: p.id }, uLit: { value: 0 }, uKind: { value: p.kind }, uAx: { value: new THREE4.Vector3(...p.axis) }, uMap: { value: p.map ?? white }, uRev: { value: 1e6 }, uFlow: { value: 0 }, uGap: { value: p.gap ?? 26 } };
  const opt = { glslVersion: THREE4.GLSL3, side: cap || p.twoSided ? THREE4.DoubleSide : THREE4.FrontSide };
  m.material = new THREE4.ShaderMaterial({ ...opt, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, ...p.u, ...own } });
  m.userData.main = m.material;
  m.userData.depth = new THREE4.ShaderMaterial({ ...opt, side: THREE4.DoubleSide, vertexShader: DEPTHV, fragmentShader: DEPTHF, uniforms: own });
  m.userData.own = own;
  mats.push(m);
}
var shadow = new THREE4.WebGLRenderTarget(2560, 2560, { minFilter: THREE4.NearestFilter, magFilter: THREE4.NearestFilter });
shadow.depthTexture = new THREE4.DepthTexture(2560, 2560, THREE4.UnsignedIntType);
shared.uShadow.value = shadow.depthTexture;
var gb;
var ink;
var quad = new THREE4.Mesh(new THREE4.PlaneGeometry(2, 2));
var qs = new THREE4.Scene();
var qc = new THREE4.OrthographicCamera(-1, 1, 1, -1, 0, 1);
quad.frustumCulled = false;
qs.add(quad);
var QV = `out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
var inkMat = new THREE4.ShaderMaterial({ glslVersion: THREE4.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tG: { value: null }, tD: { value: null }, uPx: { value: 1 }, uUnit: { value: 1 }, uMm: { value: 1 }, uNight: shared.uNight, uBg: { value: new THREE4.Vector3() }, uBg2: { value: new THREE4.Vector3() }, uHot: { value: 0 }, uAsp: { value: 1 }, uGlow: { value: new THREE4.Vector2(0.5, 0.5) }, uFire: shared.uFire, uFlick: shared.uFlick }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tC,tG,tD;uniform float uPx,uUnit,uMm,uNight,uHot,uAsp,uFire,uFlick;uniform vec3 uBg,uBg2;uniform vec2 uGlow;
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
var outMat = new THREE4.ShaderMaterial({ glslVersion: THREE4.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uS: { value: 1 } }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float uS;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 p=.5/vec2(textureSize(t,0))*uS;vec3 c=(texture(t,v+p*vec2(.5,.5)).rgb+texture(t,v+p*vec2(-.5,.5)).rgb+texture(t,v+p*vec2(.5,-.5)).rgb+texture(t,v+p*vec2(-.5,-.5)).rgb)*.25;o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}` });
var MW = 72;
var MH = 48;
var maskT = new THREE4.WebGLRenderTarget(MW, MH, { depthBuffer: false, minFilter: THREE4.NearestFilter, magFilter: THREE4.NearestFilter });
var maskPx = new Uint8Array(MW * MH * 4);
var maskMat = new THREE4.ShaderMaterial({ glslVersion: THREE4.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tG: { value: null } }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tG;void main(){float s=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=step(.001,texture(tG,v+(vec2(i,j)-1.)*vec2(.0045,.0065)).a);o=vec4(s/9.);}` });
function mask() {
  quad.material = maskMat;
  maskMat.uniforms.tG.value = gb.textures[1];
  R.setRenderTarget(maskT);
  R.render(qs, qc);
  R.readRenderTargetPixels(maskT, 0, 0, MW, MH, maskPx);
  R.setRenderTarget(null);
}
var covered = (B) => {
  let s = 0, n = 0;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
    const x = Math.floor((B[0] + (B[2] - B[0]) * i / 4) / W * MW), y = Math.floor((1 - (B[1] + (B[3] - B[1]) * j / 2) / H) * MH);
    if (x < 0 || y < 0 || x >= MW || y >= MH) continue;
    s += maskPx[(y * MW + x) * 4] / 255;
    n++;
  }
  return n ? s / n : 0;
};
var flame = new THREE4.Mesh(new THREE4.PlaneGeometry(1, 1), new THREE4.ShaderMaterial({
  glslVersion: THREE4.GLSL3,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  blending: THREE4.AdditiveBlending,
  side: THREE4.DoubleSide,
  uniforms: { tD: { value: null }, uS: { value: 1 }, uDia: { value: 1 }, uV: { value: new THREE4.Vector3() }, uO: { value: new THREE4.Vector3() }, uX: { value: new THREE4.Vector3(1, 0, 0) }, uTime: shared.uTime, uFire: shared.uFire, uFlick: shared.uFlick },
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
var fs = new THREE4.Scene();
fs.add(flame);
var puffs = Array.from({ length: PUFFS ?? 0 }, (_, i) => i).map(() => {
  const m = new THREE4.Mesh(new THREE4.PlaneGeometry(2, 2), new THREE4.ShaderMaterial({ glslVersion: THREE4.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { uP: { value: new THREE4.Vector3() }, uR: { value: 1 }, uA: { value: 0 }, uK: { value: 0 }, uT: { value: new THREE4.Vector3(1, 1, 1) }, uAsp: { value: new THREE4.Vector2(1, 1) } }, vertexShader: `uniform vec3 uP;uniform float uR;uniform vec2 uAsp;out vec2 q;void main(){q=position.xy;vec4 c=projectionMatrix*viewMatrix*vec4(uP,1.);gl_Position=c+vec4(q*uR*uAsp,0.,0.);}`, fragmentShader: `precision highp float;in vec2 q;out vec4 o;uniform float uA,uK;uniform vec3 uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(q),w=n(q*2.4+uK*1.7)*.6+n(q*5.1-uK)*.4;float a=smoothstep(1.,.25,r+w*.55-.18)*smoothstep(1.,.8,r)*uA;vec3 c=mix(vec3(1.,.72,.32),mix(vec3(.62,.63,.66),vec3(.93),w),smoothstep(0.,.35,uK));o=vec4(c*uT,a*.85);}` }));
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
  gb = new THREE4.WebGLRenderTarget(w, h, { count: 2, minFilter: THREE4.NearestFilter, magFilter: THREE4.NearestFilter });
  gb.depthTexture = new THREE4.DepthTexture(w, h, THREE4.UnsignedIntType);
  ink = new THREE4.WebGLRenderTarget(w, h, { depthBuffer: false });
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
var tmp = new THREE4.Vector3();
var V3 = new THREE4.Vector3();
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
}, smoke: [], fire: 0, flame: { p: new THREE4.Vector3(), d: new THREE4.Vector3(1, 0, 0) }, wake: () => wake(), stop: () => {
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
      const sw = rad3(p.cut.sweep) * (now[p.cut.key] ?? 0) * open;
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
  const N = now.night ?? 0, S = now.sky ?? 0, dk = bright(), a = mix3(dk ? BG.dusk : BG.day, dk ? BG.air : BG.sky, S), b = mix3(dk ? BG.dusk2 : BG.day2, dk ? BG.air2 : BG.sky2, S);
  shared.uNight.value = N;
  shared.uFire.value = ctx.fire;
  shared.uFR.value = (FLAME?.reach ?? 1) ** 2;
  inkMat.uniforms.uBg.value.set(...mix3(a, BG.night, clamp(N * 1.25)));
  inkMat.uniforms.uBg2.value.set(...mix3(b, BG.night2, clamp(N * 1.25)));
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
  const [x, y, z, w, h, yaw, tilt] = void 0 ? (void 0)(ctx, camAt(t)) : camAt(t), a = rad3(clamp(yaw + dy, -400, 400)), p = rad3(clamp(tilt + dp, -12, 84));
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
  const v = p.p ? new THREE4.Vector3(...p.p) : new THREE4.Vector3(p.x, p.r * Math.cos(rad3(p.a)), p.r * Math.sin(rad3(p.a)));
  return g.localToWorld(v).project(cam);
}
function place(list) {
  const pt = list.map(({ p }) => {
    const v = where(p);
    return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H];
  }), size2 = list.map(({ b }) => [b.offsetWidth, b.offsetHeight]), S = stage.getBoundingClientRect();
  const keep = [...[...stage.querySelectorAll("[data-keep]")].filter((e) => e.offsetWidth).map((e) => {
    const r = e.getBoundingClientRect();
    return [r.left - S.left - 6, r.top - S.top - 6, r.right - S.left + 6, r.bottom - S.top + 6];
  })];
  const mx = pt.reduce((s, q) => s + q[0], 0) / pt.length, my = pt.reduce((s, q) => s + q[1], 0) / pt.length, hit = (A, B, g = 0) => Math.max(0, Math.min(A[2], B[2]) - Math.max(A[0], B[0]) + g) * Math.max(0, Math.min(A[3], B[3]) - Math.max(A[1], B[1]) + g), inside = (q, B, g) => q[0] > B[0] - g && q[0] < B[2] + g && q[1] > B[1] - g && q[1] < B[3] + g, sm = Math.min(W, H);
  mask();
  const box3 = [];
  const pick2 = (i) => {
    const [w, h] = size2[i], [x, y] = pt[i];
    let best = null, bs = 1e9;
    const want = list[i].p.go;
    for (const f of [0.11, 0.17, 0.24, 0.32, 0.42]) for (let k = 0; k < 24; k++) {
      const an = k / 24 * Math.PI * 2, dx = Math.cos(an), dy2 = Math.sin(an), cx = clamp(x + dx * (f * sm + w * 0.42), 8 + w / 2, W - 8 - w / 2), cy = clamp(y + dy2 * (f * sm + h * 0.5), 8 + h / 2, H - 8 - h / 2), B = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2];
      let s = Math.hypot(cx - x, cy - y) * 0.5 - 34 * (dx * (x - mx) + dy2 * (y - my)) / (Math.hypot(x - mx, y - my) + 30) + 22 * Math.abs(dx) - (dy2 < 0 ? 8 : 0);
      if (want) s += 90 * (1 - (dx * want[0] + dy2 * want[1]) / Math.hypot(...want));
      s += covered(B) * 130;
      for (const K of keep) s += hit(B, K) * 3;
      box3.forEach((Q, j) => {
        if (Q && j !== i) {
          s += hit(B, Q, 8) * 2;
          const ex = (Q[0] + Q[2]) / 2, ey = (Q[1] + Q[3]) / 2;
          for (const u of [0.25, 0.45, 0.65, 0.85]) {
            if (inside([x + (cx - x) * u, y + (cy - y) * u], Q, 3)) s += 160;
            if (inside([pt[j][0] + (ex - pt[j][0]) * u, pt[j][1] + (ey - pt[j][1]) * u], B, 3)) s += 160;
          }
        }
      });
      pt.forEach((q) => {
        if (inside(q, B, 7)) s += 260;
      });
      if (s < bs) {
        bs = s;
        best = [cx - x, cy - y, B];
      }
    }
    box3[i] = best[2];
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
    const v = where(p), x = (v.x * 0.5 + 0.5) * W, y = (0.5 - v.y * 0.5) * H, w = b.offsetWidth, h = b.offsetHeight, cx = clamp(x + off[0], 8 + w / 2, W - 8 - w / 2), cy = clamp(y + off[1], 8 + h / 2, H - 8 - h / 2);
    b.style.transform = `translate(${(cx - w / 2).toFixed(1)}px,${(cy - h / 2).toFixed(1)}px)`;
    const side = y > cy - h / 2 && y < cy + h / 2, ex = side ? x > cx ? cx + w / 2 : cx - w / 2 : clamp(x, cx - w / 2 + 8, cx + w / 2 - 8), ey = side ? cy : cy + (y > cy ? h / 2 : -h / 2);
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
  const name = picked ?? hover, r = name ?? (void 0)?.(ctx) ?? STEPS[i].read ?? "Drag to turn. Tap a part.";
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
var ray = new THREE4.Raycaster();
var pts = /* @__PURE__ */ new Map();
var drag = null;
var pinch = 0;
function pick(e) {
  const b = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE4.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam);
  const ms = mats.filter((m) => !m.userData.cap && m.visible && shownUp(m.parent));
  for (const m of ms) m.material = m.userData.depth;
  const hits = ray.intersectObjects(ms, false);
  for (const m of ms) m.material = m.userData.main;
  for (const h of hits) {
    const HP = h.object.userData.part, L0 = h.object.worldToLocal(h.point.clone());
    if (HP.holes?.some(([x, a, r]) => Math.hypot(L0.x - x, ((Math.atan2(L0.z, L0.y) - rad3(a) + 9.42477) % 6.283185 - 3.14159) * Math.hypot(L0.y, L0.z)) < r)) continue;
    const p = h.object.userData.part;
    if (p.kind === 10 && p.rev < 1e5 && h.uv && h.uv.x > p.rev) continue;
    const s = h.object.userData.own.uSweep.value;
    if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(ray.ray.direction) > 0) {
      if (!(s > 0)) continue;
    }
    if (s > 2e-3) {
      const l = h.object.worldToLocal(h.point.clone());
      let a = (Math.atan2(l.z, l.y) - rad3(p.cut.from)) % (Math.PI * 2);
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
