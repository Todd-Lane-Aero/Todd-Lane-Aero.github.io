// The electronics bay at true size, in millimetres. Sled frame: x along the rocket (+ toward the tail), y up off the front face, z across. x = 0 is the middle.
// Sources: LOC EB-3.90 sheet (8 in coupler, 1 in band, two rods, sled with two cross pieces), Adafruit 5980 / 4692 / 6411 / 1578 / 3064, Altus Metrum EasyMini.
// Board positions, rod spacing and lid hardware spots are a proposal.
import * as THREE from "./three.module.min.js";
import { IN, TAU, rad, lathe, tubeGeo, rodGeo, plate, disc, hole, box, merge, capGeo, rect, slab, up, sweep, curve } from "./kit.js";
export const root = new THREE.Group(), G = {}, parts = [], items = {};
const group = (n, parent) => { const g = (G[n] = new THREE.Group()); (parent ? G[parent] : root).add(g); return g; };
for (const n of ["bench", "jigA", "jigB", "sled", "tube", "lidA", "lidF", "wing", "drill", "wave"]) group(n);
group("jawA", "jigA"); group("jawB", "jigB");
export const C = { kraft: 0xe0a467, stiff: 0xc98f55, birch: 0xf0c98f, band: 0xdfe5e8, dark: 0x555a61, black: 0x33363c, steel: 0xc4c8cc, brass: 0xe2be5a, gold: 0xe6c052, glue: 0x15a79a, base: 0xe9e8e3, base2: 0xd4d3cd, felt: 0x77808a, white: 0xf4f2ec, cream: 0xf3efe2, pcb: 0x2d3a44, green: 0x2a8a55, term: 0x3fae74, red: 0xd9372b, wire: 0x2f3238, blue: 0x3577c4, yellow: 0xefc02f, lipo: 0xc9ccd2, nine: 0x3f4650, mat: 0x5f7f86, jst: 0x5d6066 };
let nextId = 1; export const FROM = 200, SWEEP = 132;
function add(g, name, geometry, color, { kind = 0, cut, polys, pick = true, map, axis = [1, 0, 0], holes, slotR, twoSided = false, len } = {}) {
  const p = { name, group: g, id: nextId++, color: new THREE.Color(color), kind, pick, map, axis, holes, slotR, twoSided, len, cut: cut && { key: cut, from: FROM, sweep: SWEEP }, meshes: [] };
  const m = new THREE.Mesh(geometry); m.userData.part = p; m.frustumCulled = false; G[g].add(m); p.meshes.push(m); p.mesh = m;
  if (polys) { const c = new THREE.Mesh(capGeo(polys)); c.userData = { part: p, cap: true }; c.frustumCulled = false; G[g].add(c); p.meshes.push(c); }
  parts.push(p); return p;
}
const metal = { kind: 3 }, quiet = { kind: 7, pick: false };
// an item lies on the bench until its turn, then flies to its home on the sled. c = the point that rests on the bench; tray = [x, z, turn]
export const H = 3.175, TOP = -78;
const item = (n, c, tray, when, o = {}) => { group(n); items[n] = { c: new THREE.Vector3(...c), tray, when, back: !!o.back, lift: o.lift ?? 34, out: o.out ?? [0.12, 0.8], drop: o.drop ?? 0 }; return n; };
// drawing helper for one face of the sled. x along, h above the wood, w across; on the back face everything is turned over
const face = (g, back) => {
  const fix = (q) => (back ? q.rotateX(Math.PI) : q), api = {
    g, geo: (n, q, c, o) => add(g, n, fix(q), c, o),
    box: (n, x, h, w, L, T, D, c, o) => api.geo(n, box(x, H + h + T / 2, w, L, T, D), c, o),
    many: (n, list, c, o) => api.geo(n, merge(list.map(([x, h, w, L, T, D]) => box(x, H + h + T / 2, w, L, T, D))), c, o),
    pegs: (n, list, c, o, seg = 22) => api.geo(n, merge(list.map(([x, w, a, b, r]) => up(x, w, H + a, H + b, r, seg, 0))), c, o),
    text: (n, x, h, w, L, D, map) => api.geo(n, new THREE.PlaneGeometry(L, D).toFlat().rotateX(-Math.PI / 2).translate(x, H + h, w), 0xffffff, { kind: 9, map }),
    pcb: (n, x, w, L, D, c, r, holes, h) => api.geo(n, slab(x - L / 2, w - D / 2, x + L / 2, w + D / 2, r, H + h, H + h + 1.6, 0, holes.map(([a, b, q]) => [a, b, q])), c),
    ring: (n, list, c) => api.geo(n, merge(list.map(([x, w, r0, r1, h]) => lathe([[0, r0], [0.14, r0], [0.14, r1], [0, r1]], 28).applyMatrix4(new THREE.Matrix4().set(0, 1, 0, x, 1, 0, 0, H + h, 0, 0, -1, w, 0, 0, 0, 1)))), c, metal),
    pts: (L, k = 60) => curve(L.map(([x, h, w]) => (back ? [x, -(H + h), -w] : [x, H + h, w])), k),
  }; return api;
};
const lab = (rows, w, h, bg, fg) => { const cv = document.createElement("canvas"), k = 22; cv.width = Math.round(w * k); cv.height = Math.round(h * k); const c = cv.getContext("2d"); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = fg; c.textBaseline = "middle"; for (const [t, x, y, px, al = "center", wt = 600] of rows) { c.textAlign = al; c.font = `${wt} ${px * k}px ui-sans-serif,system-ui,Arial,sans-serif`; c.fillText(t, x * k, y * k); } const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; };
// wires: single, or a twisted pair along one path. They draw on from start to end (len in mm)
const lenOf = (p) => p.reduce((a, q, i) => (i ? a + q.distanceTo(p[i - 1]) : 0), 0);
function wire(g, name, pts, c, r = 0.8) { return add(g, name, sweep(pts, r, 8), c, { kind: 10, len: lenOf(pts) }); }
function pair(g, name, pts, c1, c2, r = 0.78, e0 = 7, e1 = 7) { // ends untwist to e0 / e1 mm before the terminals
  const L = lenOf(pts), T = new THREE.Vector3(), N = new THREE.Vector3(0.2, 0.95, 0.2), B = new THREE.Vector3(), a = [], b = []; let s = 0; const dense = new THREE.CatmullRomCurve3(pts).getSpacedPoints(Math.ceil(L / 1.1));
  dense.forEach((p, i) => { T.subVectors(dense[Math.min(dense.length - 1, i + 1)], dense[Math.max(0, i - 1)]).normalize(); N.addScaledVector(T, -N.dot(T)).normalize(); B.crossVectors(T, N); if (i) s += p.distanceTo(dense[i - 1]); const th = Math.max(0, Math.min(s, L) ) / 11 * TAU, R = r * 1.06, u = N.clone().multiplyScalar(Math.cos(th) * R).addScaledVector(B, Math.sin(th) * R); a.push(p.clone().add(u)); b.push(p.clone().sub(u)); });
  return [wire(g, name, a, c1, r), wire(g, name, b, c2, r)];
}
const lead = (g, name, F, L, c, r = 0.78, k = 26) => wire(g, name, F.pts(L, k), c, r);

// ================= sled: LOC's plywood board with two cross pieces that ride the rods =================
export const SL = 93, SW = 41, RY = 12, RZ = 34, WALL = 62;
{
  const s = new THREE.Shape(), n = 27, d = 15; [[-SL, -SW], [SL, -SW], [SL, -n], [SL - d, -n], [SL - d, n], [SL, n], [SL, SW], [-SL, SW], [-SL, n], [-SL + d, n], [-SL + d, -n], [-SL, -n]].forEach(([a, b], i) => s[i ? "lineTo" : "moveTo"](a, b)); s.closePath();
  for (const [a, b, r] of DRILL()) hole(s, a, -b, r);
  add("sled", "Sled (LOC's 1/4 in plywood)", new THREE.ExtrudeGeometry(s, { depth: 2 * H, bevelEnabled: false, curveSegments: 12 }).toFlat().applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, -H, 0, -1, 0, 0, 0, 0, 0, 1)), C.birch, { kind: 1, axis: [0, 1, 0] });
}
function DRILL() { return [[-73, -30, 2.4], [-73, 30, 2.4], [73, 30, 2.4], [73, -30, 2.4]]; }
for (const [i, s] of [[0, -1], [1, 1]]) {
  const n = item("wall" + i, [s * WALL, H, 0], [-38, 168 + s * 9, 90], [1.35 + i * 0.12, 1.75 + i * 0.12]), sh = new THREE.Shape(); // (y, z)
  sh.moveTo(0, -SW + 1); sh.lineTo(10, -SW + 1); sh.quadraticCurveTo(16.5, -SW + 2, 16.5, -SW + 9); sh.lineTo(16.5, -20); sh.quadraticCurveTo(16, -12, 11, -11); sh.lineTo(11, 11); sh.quadraticCurveTo(16, 12, 16.5, 20); sh.lineTo(16.5, SW - 9); sh.quadraticCurveTo(16.5, SW - 2, 10, SW - 1); sh.lineTo(0, SW - 1); sh.closePath();
  for (const z of [-RZ, RZ]) hole(sh, RY - H, z, 3.4); add(n, "Cross piece, rides on the rods", plate(sh, s * WALL - H, s * WALL + H, 20).translate(0, H, 0), C.birch, { kind: 1 });
}
{ const L = []; for (const s of [-1, 1]) for (const e of [-1, 1]) for (const z of [-20, 20]) L.push(box(s * WALL + e * (H + 1), H + 0.9, z, 2, 1.8, 34)); add("sled", "Wood glue or epoxy", merge(L), C.glue, { kind: 5 }).glue = true; }

// ================= front: the data logger =================
const FE = "Feather RP2040 Adalogger", BM = "BMP580, senses air pressure", LS = "LSM6DSO32, senses motion", T0 = 6 + 1.6; // boards sit on 6 mm posts
const fw = -18, FX = (d) => 4 - d; // Feather: d = distance back from its USB end
const fh = [[FX(2.6), fw - 8.9], [FX(2.6), fw + 8.9], [FX(49.5), fw - 8.9], [FX(49.5), fw + 8.9]], bx = -8.5, lx = -43, sw = 16, sh2 = (x) => [[x - 10.2, sw - 6.3], [x + 10.2, sw - 6.3]];
{
  const n = item("postsF", [0, H, 0], [-138, 180, 0], [2.08, 2.35]), f = face(n), all = [...fh, ...sh2(bx), ...sh2(lx)]; f.pegs("Nylon standoff (6 mm)", all.map(([a, b]) => [a, b, 0, 6, 2.4]), C.white, {}, 6);
  const m = item("screwsF", [0, H + T0, 0], [128, 184, 0], [2.72, 2.96], { drop: 1 }); face(m).pegs("Board screw (M2.5)", all.flatMap(([a, b]) => [[a, b, T0, T0 + 1.7, 2.1], [a, b, T0 - 12, T0, 1.1]]), C.steel, metal);
}
{
  const n = item("feather", [FX(26), H + 6, fw], [-150, 88, 0], [2.3, 2.6]), f = face(n), t = T0; f.pcb(FE, FX(26.05), fw, 52.1, 23, C.pcb, 2.6, fh.map(([a, b]) => [a, b, 1.3]), 6); f.ring(FE, fh.map(([a, b]) => [a, b, 1.35, 2.3, t]), C.gold);
  f.box(FE + ": USB-C port", FX(2.7), t, fw, 7.6, 3.2, 9, C.steel, metal); f.box(FE + ": chip", FX(22.7), t, fw - 1.4, 7, 0.9, 7, C.black); f.box(FE, FX(28.6), t, fw + 5.6, 4.6, 0.8, 4, C.black);
  f.box("Battery plug on the Feather", FX(10.6), t, fw + 7.6, 7.9, 5.6, 7.6, C.jst); f.many("Battery plug on the Feather", [[FX(8.9), t + 1.6, fw + 11.45, 1, 1.4, 0.1], [FX(12.3), t + 1.6, fw + 11.45, 1, 1.4, 0.1]], C.black);
  f.many(FE + ": Reset and Boot buttons", [[FX(10), t, fw - 6.2, 4, 1.2, 3], [FX(16.4), t, fw - 6.2, 4, 1.2, 3]], C.steel, metal); f.pegs(FE + ": Reset and Boot buttons", [[FX(10), fw - 6.2, t + 1.2, t + 1.9, 1.1], [FX(16.4), fw - 6.2, t + 1.2, t + 1.9, 1.1]], C.black);
  f.box("Micro SD slot", FX(43.4), t, fw, 14.6, 1.7, 14.4, C.steel, metal); f.box("Sensor plug on the Feather", FX(32.2), t, fw + 5, 3, 4.2, 6, C.cream);
  const pin = []; for (let i = 0; i < 16; i++) pin.push([FX(7.6 + i * 2.54), fw - 10.2, 0.45, 1, t]); for (let i = 0; i < 12; i++) pin.push([FX(17.8 + i * 2.54), fw + 10.2, 0.45, 1, t]); f.ring(FE, pin, C.gold);
  f.box("Light: battery charging", FX(2.6), t, fw - 5.6, 1, 0.6, 1.6, 0xf2c230, { kind: 14 }); f.many(FE, [[FX(14), t, fw + 1.6, 2, 0.9, 1.3], [FX(27.6), t, fw - 5, 1.3, 0.8, 2], [FX(29.6), t, fw + 0.4, 1.6, 0.9, 1]], 0xb98a5a);
  f.text(FE, FX(30), t + 0.06, fw - 5.4, 9.4, 3.4, lab([["Feather", 4.7, 1.1, 1.5], ["RP2040", 4.7, 2.6, 1.3]], 9.4, 3.4, "#2d3a44", "#eef3f5"));
}
{ const n = item("sd", [FX(46), H + T0 + 0.5, fw], [-98, 130, 0], [3.08, 3.3], { lift: 20 }), f = face(n); f.box("Micro SD card (512 MB)", FX(46.4), T0 + 0.5, fw, 15, 0.75, 11, C.black); f.text("Micro SD card (512 MB)", FX(52.2), T0 + 1.27, fw, 2.6, 8, lab([["", 1, 1, 1]], 2.6, 8, "#d9dde0", "#222")); }
for (const [n, x, name, txt, z] of [["bmp", bx, BM, "BMP580", 90], ["lsm", lx, LS, "LSM6DSO32", 90]]) {
  item(n, [x, H + 6, sw], [n === "bmp" ? -84 : -44, z, 0], n === "bmp" ? [2.42, 2.7] : [2.5, 2.78]); const f = face(n), t = T0; f.pcb(name, x, sw, 25.6, 17.8, C.pcb, 2.6, sh2(x).map(([a, b]) => [a, b, 1.35]), 6); f.ring(name, sh2(x).map(([a, b]) => [a, b, 1.4, 2.4, t]), C.gold);
  f.many(name + ": sensor plugs", [[x - 10.7, t, sw + 0.6, 4.2, 3, 6], [x + 10.7, t, sw + 0.6, 4.2, 3, 6]], C.cream); f.many(name + ": sensor plugs", [[x - 12.82, t + 0.6, sw + 0.6, 0.1, 1.5, 4.6], [x + 12.82, t + 0.6, sw + 0.6, 0.1, 1.5, 4.6]], C.black);
  n === "bmp" ? (f.box(name, x, t, sw + 0.4, 2.4, 0.9, 2.4, C.steel, metal), f.pegs(name, [[x + 0.6, sw - 0.2, t + 0.9, t + 0.95, 0.25]], C.black)) : f.box(name, x, t, sw + 0.6, 3, 0.9, 2.6, C.black);
  f.many(name, [[x - 5, t, sw - 0.4, 2.4, 0.9, 1.6], [x + 5, t, sw + 2, 1.6, 0.7, 1.6]], C.black); f.many(name, [[x - 5.4, t, sw + 3.2, 1.6, 0.9, 1], [x + 3, t, sw - 2.4, 1.2, 0.7, 1.8]], 0xb98a5a);
  const k = n === "bmp" ? 8 : 9; f.ring(name, Array.from({ length: k }, (_, i) => [x - ((k - 1) / 2) * 2.4 + i * 2.4, sw + 7.2, 0.45, 0.95, t]), C.gold); f.text(name, x, t + 0.06, sw - 5.2, 13.4, 2.8, lab([[txt, 6.7, 1.5, 2.2]], 13.4, 2.8, "#2d3a44", "#eef3f5"));
}
{ // two 50 mm sensor cables
  const q = [C.wire, C.red, C.blue, C.yellow], f1 = face(item("qt1", [-14, H + T0 + 2, 0], [16, 92, 25], [3.25, 3.6], { lift: 26 })), f2 = face(item("qt2", [-26, H + T0 + 2, sw], [-56, 128, -20], [3.5, 3.85], { lift: 26 })), t = T0;
  f1.box("Sensor cable 1 (STEMMA QT)", FX(32.2), t + 3.2, fw + 5, 2.6, 4.4, 5.6, C.cream); f1.box("Sensor cable 1 (STEMMA QT)", bx + 14.2, t + 0.4, sw + 0.6, 4, 2.4, 5.4, C.cream);
  f2.box("Sensor cable 2 (STEMMA QT)", bx - 14.2, t + 0.4, sw + 0.6, 4, 2.4, 5.4, C.cream); f2.box("Sensor cable 2 (STEMMA QT)", lx + 14.2, t + 0.4, sw + 0.6, 4, 2.4, 5.4, C.cream);
  q.forEach((c, i) => { const o = -1.5 + i; wire("qt1", "Sensor cable 1 (STEMMA QT)", f1.pts([[FX(32.2), t + 7.5, fw + 5 + o], [FX(31.8), t + 11.5, fw + 5.6 + o], [FX(26), t + 14.5, fw + 11 + o * 0.9], [-4, t + 13.5, -1 + o * 0.9], [9, t + 8, 9 + o * 0.9], [11.2 + 0.3 * o, t + 3, 14.4 + o], [bx + 16, t + 1.6, sw + 0.6 + o]], 60), c, 0.5); wire("qt2", "Sensor cable 2 (STEMMA QT)", f2.pts([[bx - 16, t + 1.6, sw + 0.6 + o], [bx - 17.4, t + 5, sw + 1 + o], [-22, t + 11.5, sw + 3 + o], [-26, t + 13.4, sw + 3.4 + o], [-30, t + 11, sw + 3 + o], [-31.4, t + 4.4, sw + 1 + o], [lx + 16, t + 1.6, sw + 0.6 + o]], 50), c, 0.5); });
}
const LI = "Logger battery (3.7 V, 500 mAh)";
{
  const f = face(item("lipo", [36, H, -17], [76, 94, 0], [4.08, 4.36])); f.box("Foam tape", 36, 0, -17, 32, 1, 25, C.felt); f.geo(LI, slab(18, -31.5, 54, -2.5, 2.4, H + 1, H + 5.75, 0.9), C.lipo, metal); f.text(LI, 38, 5.82, -17, 25, 13, lab([["3.7 V", 12.5, 3.9, 3.8], ["500 mAh", 12.5, 9, 3.2]], 25, 13, "#e9ebee", "#2b2e33"));
  const z = face(item("tieL", [24, H, -17], [194, 186, 0], [4.36, 4.55], { drop: 1 })); z.many("Zip tie", [[23, 5.8, -17, 3, 0.7, 30.4], [23, -0.2, -1.9, 3, 6.6, 0.8], [23, -0.2, -32.1, 3, 6.6, 0.8]], C.black); z.box("Zip tie", 23, 5.6, -5, 4.6, 2.4, 4, C.black);
}
const CK = "Switch cable (click on, click off)";
{
  const f = face(item("click", [35, H, 16], [152, 98, 0], [4.42, 4.72])); f.geo(CK, slab(15, 9, 55, 23, 5, H + 0.6, H + 11.6, 2.2), C.black); f.pegs(CK, [[35, 16, 11.6, 12.2, 4.2]], C.dark, {}, 32); f.pegs(CK + ": button", [[35, 16, 12, 13.6, 3]], C.jst, {}, 32); f.box("Foam tape", 35, 0, 16, 34, 0.8, 11, C.felt);
  // the extra cable, folded flat under the rod
  for (let k = 0; k < 3; k++) for (const [d, c] of [[0, C.red], [1.7, C.wire]]) { const w = 29.6 + k * 3.5 + d, e = 50 - k * 2; f.geo("Extra cable, folded and tied", sweep(curve([[-e, H + 1 + (k % 2), w], [-20, H + 1.1, w], [20, H + 1.1, w], [e, H + 1 + (k % 2), w]], 24), 0.82), c, { kind: 0 }); }
  for (const s of [-1, 1]) f.geo("Extra cable, folded and tied", merge([0, 1].map((k) => new THREE.TorusGeometry(2.6 + k * 1.75, 0.82, 8, 16, Math.PI).toFlat().rotateX(-Math.PI / 2).rotateY(s < 0 ? Math.PI / 2 : -Math.PI / 2).translate(s * 49, H + 1.1, 33.9))), s < 0 ? C.red : C.wire);
  f.many("Zip tie", [-30, 30].flatMap((x) => [[x, 2.1, 34, 2.4, 0.7, 11.6], [x, -0.1, 28.4, 2.4, 2.6, 0.7], [x, -0.1, 39.7, 2.4, 2.6, 0.7]]), C.black);
}
export const REV = {}; const rev = (k, list) => (REV[k] = (REV[k] ?? []).concat(list)); group("wiresF"); group("wiresB");
{
  const f = face("wiresF"), t = T0; rev("lipoA", pair("wiresF", "Logger battery wires (red + , black −)", f.pts([[18.5, 3, -9], [14, 3.4, -7.5], [11, 4, -3], [10.4, 4.4, 1.5], [12, 5, 6.5], [15, 6, 12]], 40), C.red, C.wire, 0.72));
  rev("lipoB", pair("wiresF", "Switch cable to the Feather", f.pts([[55, 6, 16], [58, 5, 19], [57.6, 3, 25.5], [50, 1.6, 30]], 24), C.red, C.wire, 0.72)); rev("lipoC", pair("wiresF", "Switch cable to the Feather", f.pts([[-49, 1.4, 31.5], [-55, 1.6, 27], [-57, 2.4, 14], [-56.4, 3, 0], [-50, 2.2, -3.6], [-24, 1.6, -2.6], [-8.6, 3.4, 1.6], [-6.8, 8, 2.2], [-6.6, T0 + 2.4, -0.8], [-6.6, T0 + 2.3, -3]], 70), C.red, C.wire, 0.72));
  const p = add("wiresF", "Battery plug", box(-6.6, H + T0 + 2.4, -3.2, 5.8, 4.4, 6.4), C.white); p.after = 4.93;
}

// ================= back: the EasyMini and its 9 V battery =================
const EM = "EasyMini v3", NV = "9 V battery", ex = -44, ew = -9, ey = 6, E = (px) => ex + px, EW = (py) => ew - 10.15 + py, tx = (i) => E(6.1 + i * 2.95); // px from the battery-plug end, py from the Main / Battery edge
const eh = [[E(3), EW(3.1)], [E(35.1), EW(3.1)], [E(3), EW(17.2)], [E(35.1), EW(17.2)]];
{
  const n = item("postsB", [0, -H, 0], [-70, 192, 0], [5.42, 5.62], { back: 1 }); face(n, 1).pegs("Nylon standoff (6 mm)", eh.map(([a, b]) => [a, b, 0, 6, 2.6]), C.white, {}, 6); const m = item("screwsB", [0, -H - T0, 0], [66, 194, 0], [5.8, 5.94], { back: 1, drop: 1 }); face(m, 1).pegs("Board screw", eh.flatMap(([a, b]) => [[a, b, T0, T0 + 1.9, 2.4], [a, b, T0 - 12, T0, 1.35]]), C.steel, metal);
  const f = face(item("easy", [E(19), -H - 6, -ew], [-150, 132, 0], [5.55, 5.8], { back: 1 }), 1), t = T0; f.pcb(EM, E(19.05), ew, 38.1, 20.3, C.green, 1.2, eh.map(([a, b]) => [a, b, 1.6]), 6); f.ring(EM, eh.map(([a, b]) => [a, b, 1.65, 2.8, t]), C.gold);
  f.geo("EasyMini: beeper", up(E(29), EW(9.7), H + t, H + t + 8.6, 6.4, 48, 0.6), C.black); f.pegs("EasyMini: beeper", [[E(29), EW(9.7), t + 8.6, t + 8.75, 1.6]], 0x9b8a55, {}, 24);
  f.box("EasyMini: small battery plug (not used)", E(1.6), t, EW(9.8), 7, 5.6, 7.6, C.white); f.box("EasyMini: USB port", E(26), t, EW(1.4), 7, 2.4, 4, C.steel, metal);
  // two rows of screw terminals. The back row stands taller so its wires pass over the front row
  const X0 = tx(1.5); f.box("Top row: Main and Battery", X0, t, EW(5), 12.2, 12.4, 6, C.term); f.box("Bottom row: Apogee and Switch", X0, t, EW(12.6), 12.2, 6.6, 6.6, C.term);
  f.many("Top row: Main and Battery", [0, 1, 2, 3].map((i) => [tx(i), t + 8, EW(8.02), 2, 2.4, 0.1]), C.black); f.many("Bottom row: Apogee and Switch", [0, 1, 2, 3].map((i) => [tx(i), t + 2, EW(15.92), 2, 2.4, 0.1]), C.black);
  for (const [r, y, z] of [["Top row: Main and Battery", 12.4, 5], ["Bottom row: Apogee and Switch", 6.6, 12.4]]) { f.pegs(r, [0, 1, 2, 3].map((i) => [tx(i), EW(z), t + y, t + y + 0.35, 1.15]), C.steel, metal); f.many(r, [0, 1, 2, 3].map((i) => [tx(i), t + y + 0.3, EW(z), 1.9, 0.14, 0.35]), C.black); }
  f.text(EM, X0, t + 0.06, EW(1), 13, 1.7, lab([["Main", 3.3, 0.9, 1.6], ["Battery", 9.4, 0.9, 1.6]], 13, 1.7, "#2a8a55", "#fff")); f.text(EM, X0 + 1.4, t + 0.06, EW(18.6), 11.6, 1.8, lab([["Apogee", 2.9, 0.9, 1.5], ["Switch", 8.8, 0.9, 1.5]], 11.6, 1.8, "#2a8a55", "#fff")); f.text(EM, E(28.4), t + 0.06, EW(18.7), 9.6, 2, lab([["EasyMini", 4.8, 1, 1.7]], 9.6, 2, "#2a8a55", "#fff"));
}
{
  const f = face(item("nine", [54, -H, 11], [72, 140, 0], [5.6, 5.86], { back: 1 }), 1); f.geo(NV, slab(30, -24.2, 78, 2.2, 2.2, H + 0.4, H + 17.6, 1.2), C.nine); f.text(NV, 56, 17.67, -11, 22, 13, lab([["9 V", 11, 6.8, 9]], 22, 13, "#3f4650", "#ffd34d")); f.geo(NV, merge([-17.2, -4.8].map((w) => rodGeo(26.6, 30, 3, 20).translate(0, H + 9, w))), C.steel, metal);
  const s = face(item("snap", [27, -H - 9, 11], [30, 140, 0], [6.0, 6.0], { back: 1 }), 1); s.box("Battery snap", 26.4, 2, -11, 3.4, 13.6, 25, C.black);
  const z = face(item("tieB", [54, -H, 11], [166, 184, 0], [5.84, 5.97], { back: 1, drop: 1 }), 1); z.many("Zip tie", [42, 70].flatMap((x) => [[x, 17.6, -11, 3.4, 0.8, 28], [x, -0.2, 2.6, 3.4, 18.4, 0.8], [x, -0.2, -24.6, 3.4, 18.4, 0.8]]), C.black);
}
items.snap.when = [5.86, 5.98];
{ // every wire ends inside its own terminal
  const f = face("wiresB", 1), hi = T0 + 9.2, lo = T0 + 3.2, a = (i) => [tx(i), hi, EW(7)], b = (i) => [tx(i), lo, EW(15)];
  rev("batP", [lead("wiresB", "9 V red wire: to Battery +", f, [[26, 10, -5], [21, 10, -3.5], [12, 12, 0], [-6, 15, 3.6], [-22, 15, 5], [tx(2) + 0.5, hi + 2.4, EW(12)], a(2)], C.red, 0.8, 60)]);
  rev("batN", [lead("wiresB", "9 V black wire: to Battery −", f, [[26, 10, -16], [20, 11, -10], [12, 11, -4], [-4, 13, 1.6], [-20, 13.6, 3.2], [tx(3) + 0.5, hi + 1.8, EW(12)], a(3)], C.wire, 0.8, 60)]);
  rev("swIn", [lead("wiresB", "Switch wire: to Switch In", f, [b(3), [tx(3) + 0.4, lo - 0.4, 9.6], [-23, 6, 14], [-14, 8, 18.4], [-8, 12, 19.4], [-5, 15, 19]], C.red, 0.8, 40)]); rev("swOut", [lead("wiresB", "Switch wire: to Switch Out", f, [b(2), [tx(2) + 0.2, lo - 0.6, 10.6], [-25, 5.4, 16], [-15, 7, 20.6], [-9, 12, 21.4], [-5, 15, 21]], 0xf08a7a, 0.8, 40)]);
  const ap = f.pts([[tx(0.5) + 1, 4.6, 14], [-34, 2, 22], [-22, 1.6, 27], [10, 1.6, 28.6], [58, 1.6, 28.6], [78, 3, 29.6], [92, 12, 29], [103, 16.8, 26]], 90); rev("apA", [lead("wiresB", "Apogee wires: to the back lid", f, [b(0), [tx(0), lo - 0.6, 9.4], [tx(0.3), 5, 12.4], [tx(0.5) + 1.8, 4.7, 14.4]], C.yellow, 0.78, 16), lead("wiresB", "Apogee wires: to the back lid", f, [b(1), [tx(1), lo - 0.6, 9.2], [tx(0.8), 5, 12], [tx(0.5) + 0.4, 4.7, 13.6]], C.wire, 0.78, 16)]); rev("apB", pair("wiresB", "Apogee wires: to the back lid", ap, C.yellow, C.wire));
  const mp = f.pts([[tx(0.5) - 1, 12, 7], [-46, 7, 12], [-56, 3, 17], [-68, 2, 23], [-80, 3, 28], [-86, 9, 27.6], [-89, 15, 26]], 60); rev("mnA", [lead("wiresB", "Main wires: to the front lid", f, [a(0), [tx(0) - 0.2, hi + 0.8, EW(11)], [tx(0.2), 14, 5], [tx(0.5) - 1.8, 12.2, 7]], C.blue, 0.78, 16), lead("wiresB", "Main wires: to the front lid", f, [a(1), [tx(1) - 0.2, hi + 0.8, EW(11)], [tx(0.8), 14.4, 4.6], [tx(0.5) - 0.3, 12.4, 6.4]], C.wire, 0.78, 16)]); rev("mnB", pair("wiresB", "Main wires: to the front lid", mp, C.blue, C.wire));
  let p = f.box("Plug for the main wires", -91, 13.2, 26, 5, 3.8, 5.6, C.cream); p.after = 8.9; p = f.box("Plug for the switch wires", -4, 13.4, 20, 5, 3.8, 5.6, C.cream); p.after = 7.9;
}

// ================= bay tube, switch band, slide switch =================
const C0 = -4 * IN, C1 = 4 * IN, PL = 6.35, R = { in: 49.53, out: 50.8, coup: 49.35, coupIn: 47.9, stiff: 46.35 }; export const LID = { C0, C1 };
const HO = [[0, 240, 1.59], [0, 0, 1.59], [0, 120, 1.59]], SR = [0, 180, 3.3, 6.6]; // three 1/8 in vents; one 1/4 x 1/2 in slot for the switch
for (const [n, a, b, x0, x1, c, k] of [["Bay tube (8 in coupler)", R.coupIn, R.coup, C0, C1, C.kraft, 2], ["Stiffener tube", R.stiff, R.coupIn - 0.05, C0 + PL, C1 - PL, C.stiff, 2], ["Switch band (1 in)", R.coup + 0.05, R.out, -IN / 2, IN / 2, C.band, 0]]) add("tube", n, tubeGeo(x0, x1, a, b, 144), c, { kind: k, cut: "bay", polys: [rect(x0, x1, a, b)], holes: HO, slotR: SR });
{ // slide switch: metal plate against the inside wall, slider in the slot, three legs pointing in
  const n = item("slide", [0, -40, 0], [120, 146, 0], [9.62, 9.9], { back: 1, lift: 60 }); items.slide.host = "tube"; const SS = "Slide switch (turns the EasyMini on)";
  const pl = new THREE.Shape(); pl.moveTo(-5.5, -17); pl.lineTo(5.5, -17); pl.lineTo(5.5, 17); pl.lineTo(-5.5, 17); pl.closePath(); for (const z of [-14.4, 14.4]) hole(pl, 0, z, 1.7); hole(pl, 0, 0, 3.1); const toY = (g, y) => g.applyMatrix4(new THREE.Matrix4().set(1, 0, 0, 0, 0, 0, 1, y, 0, 1, 0, 0, 0, 0, 0, 1));
  add(n, SS, toY(new THREE.ExtrudeGeometry(pl, { depth: 0.8, bevelEnabled: false }).toFlat(), -43.6), C.steel, metal); add(n, SS, merge([box(0, -42.4, 0, 11, 0.9, 20), box(0, -38, 0, 11.4, 5, 7), box(5.6, -38.6, 0, 0.5, 6.6, 20), box(-5.6, -38.6, 0, 0.5, 6.6, 20)]), C.steel, metal); add(n, SS, box(0, -37.9, 0, 10.6, 8, 19), C.red); add(n, SS + ": slider", merge([box(0, -47, 2, 5, 6.6, 5.6)]), C.black); add(n, SS + ": legs", merge([-5.6, 0, 5.6].map((z) => box(0, -31.4, z, 2.4, 5.2, 0.6))), C.brass, metal);
  add(n, "Switch screw", merge([-14.4, 14.4].map((z) => up(0, z, -42.7, -41.2, 3.1, 24, 0.5))), C.steel, metal); const sp = (L) => curve(L, 30);
  wire(n, "Switch wire: to Switch In", sp([[0, -29.4, 0], [-0.6, -27, -1.4], [-1, -25, -8], [-1.6, -22, -15], [-1.7, -19, -19]]), C.red); wire(n, "Switch wire: to Switch Out", sp([[0, -29.4, -5.6], [1, -27.4, -8], [0.4, -24, -14], [-0.6, -21, -19], [-1.2, -19, -21]]), 0xf08a7a); add(n, "Plug for the switch wires", box(-1.2, -18.4 - 0.1, -20, 5, 3.8, 5.6), C.cream);
  add(n, "Solder joint", merge([[0, 0], [0, -5.6]].map(([x, z]) => new THREE.SphereGeometry(1.25, 12, 8).toFlat().translate(x, -29.6, z))), C.steel, metal);
}
{ add("drill", "Drill bit, 1/8 in", merge([lathe([[0, 0], [1.6, 1.59], [34, 1.59], [34, 0]], 20), lathe([[34, 0], [34, 4], [40, 8], [56, 8], [58, 6], [70, 6], [70, 0]], 40)]), C.steel, metal); const k = []; for (let i = 0; i < 26; i++) for (const s of [0, Math.PI]) k.push(new THREE.SphereGeometry(0.5, 6, 4).toFlat().translate(3 + i, 1.5 * Math.cos(i * 0.7 + s), 1.5 * Math.sin(i * 0.7 + s))); add("drill", "Drill bit, 1/8 in", merge(k), C.dark, metal); }

// ================= lids =================
const hex = (x0, x1, r, y = 0, z = 0) => plate(new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(r * Math.cos((i * TAU) / 6), r * Math.sin((i * TAU) / 6)))), x0, x1).translate(0, y, z);
const thread = (x0, x1, r, st = 22) => { const p = [[x0, 0]]; for (let x = x0; x < x1 - 0.6; x += 1.3) p.push([x, r], [x + 0.65, r - 0.42]); p.push([x1, r - 0.3], [x1, 0]); return lathe(p, st); };
group("exA", "lidA"); group("exF", "lidF"); group("emA", "lidA"); group("emF", "lidF");
function lid(g, s, name, cap, c1, c2) { const g2 = s < 0 ? "exF" : "exA", g3 = s < 0 ? "emF" : "emA";
  const e = s < 0 ? C0 : C1, q = (a, b) => [Math.min(e + s * a, e + s * b), Math.max(e + s * a, e + s * b)], U = 16, hl = (sh) => { for (const z of [-RZ, RZ]) hole(sh, RY, z, 3.3); for (const z of [-U, U]) hole(sh, 0, z, 3.3); return hole(sh, -20, -26, 2.8); };
  add(g, name, plate(hl(disc(R.stiff - 0.15)), ...q(-PL, 0), 64), C.birch, { kind: 1 }); add(g, name, plate(hl(disc(R.coup)), ...q(0, PL), 72), C.birch, { kind: 1 });
  add(g, "U-bolt, holds the shock cord", merge([rodGeo(...q(-PL - 9, PL + 14), 3.1, 22).translate(0, 0, -U), rodGeo(...q(-PL - 9, PL + 14), 3.1, 22).translate(0, 0, U), new THREE.TorusGeometry(U, 3.1, 14, 40, Math.PI).toFlat().rotateY(Math.PI / 2).rotateZ(-s * Math.PI / 2).translate(e + s * (PL + 14), 0, 0)]), C.steel, metal);
  add(g, "U-bolt plate and nuts", merge([box(e + s * (PL + 1), 0, 0, 2, 11, 46), box(e - s * (PL + 1), 0, 0, 2, 11, 46), ...[-U, U].flatMap((z) => [hex(...q(PL + 2, PL + 7), 6, 0, z), hex(...q(-PL - 7, -PL - 2), 6, 0, z)])]), C.steel, metal);
  // outside face: a small terminal block and a charge cup. The wire hole gets sealed
  const o = PL, B = (a, b, y, z, D, L) => box(e + s * (o + (a + b) / 2), y, z, b - a, D, L), P = (L, k = 26) => curve(L.map(([a, y, z]) => [e + s * a, y, z]), k), bz = -14, cz = 13;
  // two-row barrier strip: wire from the bay on one row, e-match on the other
  add(g2, "Terminal block (barrier strip, 2 position)", merge([B(0, 3.4, -31, bz, 17, 17), ...[-7.6, 0, 7.6].map((d) => B(3.4, 9, -31, bz + d, 17, 1.6)), B(3.4, 6.4, -31, bz, 2, 17)]), C.black);
  add(g2, "Terminal block (barrier strip, 2 position)", merge([-3.8, 3.8].flatMap((d) => [-35.4, -26.6].flatMap((y) => [B(3.4, 4.2, y, bz + d, 6, 5.4), lathe([[0, 0], [0, 2.3], [1.5, 2.3], [2, 1.7], [2, 0]].map(([a, r]) => [a * s, r]), 20).translate(e + s * (o + 4.2), y, bz + d)]))), C.steel, metal);
  add(g2, "Sealed wire hole", rodGeo(...q(o, o + 1.6), 4.4, 24, 0.7).translate(0, -20, -26), C.glue, { kind: 5 }); add(g2, "Sealed wire hole", rodGeo(...q(-PL - 1.4, -PL), 4.2, 24, 0.6).translate(0, -20, -26), C.glue, { kind: 5 });
  add(g2, cap + " charge cup", lathe(s < 0 ? [[e - o, 0.01], [e - o, 7.6], [e - o - 22, 7.6], [e - o - 22, 6.3], [e - o - 3, 6.3], [e - o - 3, 0.01]] : [[e + o, 0.01], [e + o, 7.6], [e + o + 22, 7.6], [e + o + 22, 6.3], [e + o + 3, 6.3], [e + o + 3, 0.01]], 40).translate(0, -29, cz), C.white);
  [[-0.9, c1, -2.6], [0.9, c2, 2.6]].forEach(([d, c, k]) => { wire(g2, cap + " wires, outside the lid", P([[-PL - (s < 0 ? 4 : 0), -20, -26 + d], [o + 2, -20, -26 + d], [o + 5, -23, -25 + d], [o + 6.5, -25, -21.6 + d], [o + 6.4, -26.4, bz + k * 1.46 - 0.4]]), c, 0.78); wire(g3, "E-match, goes in on launch day", P([[o + 6.4, -35.6, bz + k * 1.46], [o + 7, -41, bz + k + 1], [o + 14, -41, bz + 12 + k], [o + 25, -36, cz - 5 + d], [o + 26, -30, cz + d], [o + 12, -29, cz + d * 0.6]], 40), cap === "Main" ? 0x86b4e6 : 0xf6dc86, 0.6); });
  if (s < 0) { add(g2, "Plug for the main wires", box(-96.4 + 0.2, -18.2 + 0.05, -26, 5, 3.8, 5.6), C.cream); }
}
lid("lidA", 1, "Back lid", "Apogee", C.yellow, C.wire); lid("lidF", -1, "Front lid", "Main", C.blue, C.wire);
for (const z of [-RZ, RZ]) {
  add("lidA", "Threaded rod (1/4 in)", thread(C0 - PL - 17, C1 + PL + 8, 3.1).translate(0, RY, z), C.steel, metal); add("lidA", "Lock nut", merge([hex(C1 + PL, C1 + PL + 6, 6.2, RY, z), hex(C1 - PL - 5, C1 - PL, 6.2, RY, z)]), C.steel, metal);
  const x = C0 - PL, w = (s) => { const sh = new THREE.Shape(); sh.moveTo(2.5, -1.6); sh.quadraticCurveTo(9, -3, 12.5, 2); sh.quadraticCurveTo(14, 7, 10.5, 7.5); sh.quadraticCurveTo(7, 5, 2.5, 2.6); return new THREE.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: false, curveSegments: 10 }).toFlat().translate(0, 0, -0.9).applyMatrix4(new THREE.Matrix4().set(0, -1, 0, x - 3.4, s, 0, 0, RY, 0, 0, 1, z, 0, 0, 0, 1)); };
  add("wing", "Wing nut", merge([lathe([[x, 3.2], [x, 6.4], [x - 5.5, 4.8], [x - 5.5, 3.2]], 28).translate(0, RY, z), w(1), w(-1)]), C.brass, { ...metal, twoSided: true });
}
// beeps from the EasyMini, drawn as rings
for (const [i, r] of [[0, 9], [1, 14], [2, 19]]) { const n = "ring" + i; group(n, "wave"); add(n, "Beep", new THREE.TorusGeometry(r, 0.55, 8, 56).toFlat().rotateX(Math.PI / 2), C.glue, { kind: 14, pick: false }); } export const BUZZ = [E(29), -(H + T0 + 12), -EW(9.7)];

// small stuff on the table, so it can be spotted before it goes on
{ const pr = (x, z) => { const n = "prop" + x; group(n); return n; };
  for (const [x, z] of [[-20, 142], [8, 142]]) { const n = pr(x, z); add(n, "Two-wire plug (JST SM)", merge([box(x - 4, TOP + 3, z, 7, 5, 6.4), box(x + 5, TOP + 3, z, 7, 5.6, 7)]), C.white); for (const [d, c] of [[-1.4, C.red], [1.4, C.wire]]) { wire(n, "Two-wire plug (JST SM)", curve([[x - 7, TOP + 3, z + d], [x - 11, TOP + 1.4, z + d * 1.4], [x - 13, TOP + 0.9, z + 6 + d]], 14), c, 0.7); wire(n, "Two-wire plug (JST SM)", curve([[x + 8, TOP + 3, z + d], [x + 11, TOP + 1.4, z + d * 1.4], [x + 13, TOP + 0.9, z - 6 + d]], 14), c, 0.7); } }
  for (const [x, z] of [[-14, 116], [9, 116]]) { const n = pr(x, z); add(n, "Terminal block (barrier strip, 2 position)", merge([box(x, TOP + 1.7, z, 17, 3.4, 17), ...[-7.6, 0, 7.6].map((d) => box(x + d, TOP + 6.2, z, 1.6, 5.6, 17)), box(x, TOP + 4.9, z, 17, 3, 2)]), C.black); add(n, "Terminal block (barrier strip, 2 position)", merge([-3.8, 3.8].flatMap((d) => [-4.4, 4.4].map((q) => up(x + d, z + q, TOP + 3.4, TOP + 5.6, 2.4, 20, 0.4)))), C.steel, metal); }
  const n = pr(178, 146); add(n, "Foam tape", up(178, 142, TOP, TOP + 16, 14, 56, 0.8), C.white); add(n, "Foam tape", up(178, 142, TOP + 16, TOP + 16.2, 7.5, 40), C.felt); }
// ================= bench: mat, and a small holder that turns the sled over =================
add("bench", "Bench", slab(-430, -270, 430, 230, 16, TOP - 16, TOP - 2.2, 2), C.base, quiet); add("bench", "Feet", merge([-380, 380].flatMap((x) => [-220, 180].flatMap((z) => [up(x, z, TOP - 28, TOP - 16, 14), up(x, z, TOP - 31, TOP - 28, 18)]))), C.felt, quiet);
add("bench", "Work mat", slab(-205, 66, 205, 206, 8, TOP - 2.2, TOP, 0.6), C.mat, quiet); { const t = []; for (let i = -15; i <= 15; i++) t.push(box((i * IN) / 2, TOP + 0.04, 200, 0.5, 0.1, i % 2 ? 3 : 6)); add("bench", "Ticks", merge(t), C.white, { ...quiet, kind: 8 }); }
for (const [g, j, s] of [["jigA", "jawA", 1], ["jigB", "jawB", -1]]) {
  const sh = new THREE.Shape(); sh.moveTo(TOP + 6, -26); sh.lineTo(-20, -13); sh.absarc(0, 0, 17, Math.PI + 0.85, Math.PI - 0.85, false); sh.lineTo(-20, 13); sh.lineTo(TOP + 6, 26); sh.closePath(); hole(sh, 0, 0, 7.2); hole(sh, -44, 0, 6); const x = s * 124;
  add(g, "Holder", merge([plate(sh, x - 6, x + 6, 40, 0.8), slab(x - 26, -44, x + 26, 44, 6, TOP - 2.2, TOP + 6, 1)]), C.base2, quiet); add(g, "Holder screws", merge([-32, 32].flatMap((z) => [-17, 17].map((d) => up(x + d, z, TOP + 6, TOP + 8, 3.6, 24, 0.6)))), C.steel, { ...quiet, kind: 3 });
  const kn = new THREE.Shape(Array.from({ length: 80 }, (_, i) => { const r = i % 2 ? 15 : 14.2, a = (i / 80) * TAU; return new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)); })), X = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
  add(j, "Holder knob", merge([plate(kn, ...X(134, 146), 8, 0.8), rodGeo(...X(104, 134), 7, 32), rodGeo(...X(146, 149), 9, 32, 1)]), C.dark, { ...quiet, kind: 3 }); add(j, "Holder jaws", merge([box(s * 106, 0, 0, 5, 16, 80), ...[-34.5, 34.5].flatMap((z) => [box(s * 97.5, 6.2, z, 17, 6, 12), box(s * 97.5, -6.2, z, 17, 6, 12)])]), C.base2, quiet); add(j, "Holder thumb screws", merge([-34.5, 34.5].map((z) => up(s * 98, z, 9.2, 15, 3.8, 20, 0.6))), C.brass, { ...quiet, kind: 3 });
}
export function fits() {
  const o = [], ck = (n, v) => o.push({ n, ok: v > 0, v: +v.toFixed(2) }), hyp = Math.hypot; ck("sled edge clears tube", R.stiff - hyp(SW, H)); ck("cross piece corner clears tube", R.stiff - Math.max(hyp(SW - 1, 10 + H), hyp(SW - 5, 15.4 + H), hyp(SW - 9, 16.5 + H))); ck("9 V clears tube", R.stiff - hyp(H + 18.4, 25)); ck("EasyMini top row clears switch legs", 28.8 - (H + T0 + 12.8)); ck("sensor cable clears tube", R.stiff - hyp(H + T0 + 15, 20)); ck("9 V clears U-bolt nuts", C1 - PL - 7 - 78); ck("sled fits between lids", C1 - PL - SL);
  ck("U-bolt nuts sit in the notch", SL - 15 < C1 - PL - 7 ? C1 - PL - 7 - (SL - 15) : -1); ck("Feather clears rod", RZ - 3.2 - (-(fw - 11.5))); ck("sensors clear Feather", sw - 8.9 - (fw + 11.5)); ck("SD card has room to come out", WALL - H - 48.2 - 7.6 + 3); ck("folded cable fits under rod", RY - 3.2 - (H + 3)); ck("USB plug clears logger battery", T0 + 1.6 - 3.4 - 5.8 + 0.01); ck("12 mm screw stays inside the wood", 2 * H - (12 - T0)); ck("9 V clears EasyMini", 26.4 - 1.7 - E(38.1)); return o;
}
