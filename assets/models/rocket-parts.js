// The whole rocket at true size, in millimetres. x runs along it, + toward the tail; x = 0 is the back end of the body tube. y up, z toward you.
// Tube, nose and fin sizes are LOC's own (IRIS4 instructions and the kit's RockSim file). Bay: LOC EB-3.90, 8 in coupler, 1 in switch band.
// Boards: Adafruit 5980, 4692, 6411, 1578 and Altus Metrum EasyMini outlines. Where each one sits on the sled is a proposal.
import * as THREE from "./three.module.min.js";
import { IN, TAU, rad, lathe, tubeGeo, rodGeo, plate, disc, hole, at, ringPlate, box, merge, capGeo, rect, slab, up, sweep, curve, geo } from "./kit.js";
export const root = new THREE.Group(), G = {}, parts = [];
const group = (n, parent) => { const g = (G[n] = new THREE.Group()); (parent ? G[parent] : root).add(g); return g; };
for (const n of ["base", "pad", "nose", "mid", "aft", "soft", "marks"]) group(n);
group("pay", "mid"); group("bay", "mid"); group("coup", "bay"); group("core", "bay"); group("rack", "core"); group("fwdBH", "core"); group("wing", "core"); group("sled", "rack"); group("back", "sled"); G.back.rotation.x = Math.PI;
group("boost", "aft"); group("mount", "aft"); group("motor", "mount"); for (let i = 0; i < 4; i++) { group("finA" + i, "aft").rotation.x = rad(90 * i); group("fin" + i, "finA" + i); }
group("shear", "nose"); group("rivet", "pay"); for (const n of ["dPack", "mPack", "dOpen", "mOpen"]) group(n, "soft");

export const C = { glass: 0xdfe5e8, nose: 0xb9c8d6, tube: 0xb4c3cc, ring: 0x9fb2be, kraft: 0xe0a467, stiff: 0xc98f55, birch: 0xf0c98f, fin: 0xe9c48c, motor: 0xc23b2a, dark: 0x555a61, black: 0x33363c, steel: 0xc4c8cc, brass: 0xe2be5a, glue: 0x15a79a, base: 0xe9e8e3, base2: 0xd4d3cd, felt: 0x77808a, drogue: 0xf08a2c, main: 0xd23b4e, white: 0xf4f2ec, cord: 0xf2d24b, cloth: 0xa9b36a, pcb: 0x2d3a44, green: 0x2f8f5b, cream: 0xf3efe2, red: 0xd9372b, wire: 0x34373d, blue: 0x3577c4, yellow: 0xefc02f, lipo: 0xc9ccd2, nine: 0x3f4650 };
const FROM = 8, SWEEP = 144; // the cutaway wedge, degrees from straight up toward you
let nextId = 1;
function add(g, name, geometry, color, { kind = 0, cut, polys, pick = true, map, axis = [1, 0, 0], slot, holes, twoSided = false, turn = 0 } = {}) {
  const p = { name, group: g, id: nextId++, color: new THREE.Color(color), kind, pick, map, axis, slot, holes, twoSided, cut: cut && { key: cut, from: FROM - turn, sweep: SWEEP }, meshes: [] };
  const m = new THREE.Mesh(geometry); m.userData.part = p; m.frustumCulled = false; G[g].add(m); p.meshes.push(m); p.mesh = m;
  if (polys) { const c = new THREE.Mesh(capGeo(polys)); c.userData = { part: p, cap: true }; c.frustumCulled = false; G[g].add(c); p.meshes.push(c); }
  parts.push(p); return p;
}
const metal = { kind: 3 }, quiet = { kind: 7, pick: false };

// ---- stations along the rocket ----
export const R = { out: 50.8, in: 49.53, coup: 49.35, coupIn: 47.9, stiff: 46.35, mmt: 28.702, mmtIn: 27.178 };
const FIN = { root: 304.8, tip: 158.75, span: 147.32, sweep: 146.05, tab0: -228.6, tab1: -25.4 };
const BO = -34 * IN, BAND = BO - IN, PO = BAND - 27 * IN, NOSE = 426.72, TIP = PO - NOSE, SH = 57.15, MID = BO - IN / 2, C0 = MID - 4 * IN, C1 = MID + 4 * IN, PL = 6.35;
const M1 = 3.175, M0 = M1 - 17 * IN, F0 = M0 + 3.175, MR1 = M1 - 5.5 * IN;
export const X = { TIP, PO, BAND, BO, MID, C0, C1, M0, M1, F0, MR1, eyeF: C0 - PL - 21, eyeA: C1 + PL + 21, ringEye: F0 - 14, noseEye: PO + SH + 15, main: [-1420, -1160], drogue: [-722, -574] };
const rp = (x0, x1, ri, ro) => [rect(x0, x1, ri, ro)];

// ---- nose cone: 4:1 tangent ogive, hollow, with its shoulder ----
{
  const rho = (R.out * R.out + NOSE * NOSE) / (2 * R.out), og = (d, off = 0) => Math.max(0, Math.sqrt(rho * rho - (NOSE - d) ** 2) + R.out - rho - off), out = [], inn = [];
  for (let i = 0; i <= 44; i++) { const d = NOSE * (i / 44) ** 1.6; out.push([TIP + d, og(d)]); } out[0] = [TIP, 0]; out.splice(1, 1, [TIP + 0.9, 2.1]);
  for (let i = 30; i >= 0; i--) { const d = 60 + (NOSE - 60) * (i / 30); inn.push([TIP + d, og(d, 3.2)]); }
  const sh = [[PO, 49.3], [PO + SH - 2, 49.3], [PO + SH, 47.3], [PO + SH, 0.01]], shIn = [[PO + SH - 3.2, 0.01], [PO + SH - 3.2, 46.1], [PO, 46.1]];
  const prof = [...out, ...sh, ...shIn, ...inn, [TIP + 58, 0.01]]; add("nose", "Nose cone (4:1 plastic)", lathe(prof, 112), C.nose, { cut: "air", polys: [prof] });
  add("nose", "Loop on the nose cone", new THREE.TorusGeometry(9, 2.6, 12, 32).toFlat().translate(PO + SH + 8, 0, 0), C.nose);
}
// ---- payload tube, booster tube, both fiberglassed ----
add("pay", "Payload tube (27 in, fiberglassed)", tubeGeo(PO, BAND, R.in, R.out, 144), C.glass, { kind: 4, cut: "air", polys: rp(PO, BAND, R.in, R.out) });
const slots = [FIN.tab0 - 0.5, FIN.tab1 + 0.5, 3.4, 0];
add("boost", "Booster tube (34 in, fiberglassed)", tubeGeo(BO, 0, R.in, R.out, 144), C.glass, { kind: 4, cut: "air", polys: rp(BO, 0, R.in, R.out), slot: slots });
const peg = (deg, x, r0, r1, r, hr, hh) => merge([rodGeo(r0, r1, r, 20), lathe([[r1, 0], [r1, hr], [r1 + hh * 0.6, hr], [r1 + hh, hr * 0.7], [r1 + hh, 0]], 24)]).applyMatrix4(new THREE.Matrix4().set(0, 1, 0, x, 1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1)).applyMatrix4(new THREE.Matrix4().makeRotationX(rad(deg)));
for (const d of [60, 160, 250, 340]) add("rivet", "Nylon rivet, joins payload and bay", peg(d, BAND - 38, 44, R.out, 2, 4.4, 1.7), C.black, { cut: "air" });
for (const d of [60, 180, 300]) add("shear", "M2 shear pin, snaps when the main fires", peg(d, PO + 22, 46, R.out, 1, 2.1, 1.3), C.white, { cut: "air" });
// rail guides sit between two fins, behind the front ring and ahead of the back ring
for (const x of [-6.35 - 12.7 - 8, F0 + 6.35 + 12.7 + 8]) add("boost", "Rail guide (1010 rail)", merge([rodGeo(R.out - 1, R.out + 2.2, 6.6, 32), rodGeo(R.out + 2.2, R.out + 6, 3.3, 28), rodGeo(R.out + 6, R.out + 9, 6.6, 32)]).applyMatrix4(new THREE.Matrix4().set(0, 1, 0, x, 1, 0, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1)).applyMatrix4(new THREE.Matrix4().makeRotationX(rad(225))), C.black);

// ---- fins: swept front edge, square back edge, tab through the wall to the motor tube ----
{
  const y0 = R.mmt + 0.05, notch = 39.5, mr = MR1 - 6.35, sh = new THREE.Shape([[-FIN.root, R.out], [-FIN.root + FIN.sweep, R.out + FIN.span], [0, R.out + FIN.span], [0, R.out], [FIN.tab1, R.out], [FIN.tab1, y0], [MR1 + 0.15, y0], [MR1 + 0.15, notch], [mr - 0.15, notch], [mr - 0.15, y0], [FIN.tab0, y0], [FIN.tab0, R.out]].map(([a, b]) => new THREE.Vector2(a, b)));
  for (let i = 0; i < 4; i++) {
    const g = new THREE.ExtrudeGeometry(sh, { depth: 5.15, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.6, bevelOffset: -0.6, bevelSegments: 1 }).toFlat().translate(0, 0, -2.575);
    add("fin" + i, "Fin (1/4 in plywood, 1 of 4)", g, C.fin, { kind: 1, axis: [0, 0, 1], cut: i === 1 ? "air" : undefined, turn: 90 });
    const f = []; for (const s of [-1, 1]) { const n = 26, p = [], q = 7; // rounded outside fillet, where the fin meets the tube
      for (let k = 0; k < n; k++) { const a = (k / n), b = (k + 1) / n, X0 = -FIN.root + 4 + a * (FIN.root - 8), X1 = -FIN.root + 4 + b * (FIN.root - 8), base = Math.sqrt(R.out ** 2 - (3.2 + q) ** 2);
        const A = [X0, R.out + q, s * 3.18], B = [X1, R.out + q, s * 3.18], D = [X0, base, s * (3.2 + q)], E = [X1, base, s * (3.2 + q)]; p.push(A, B, E, A, E, D); }
      const nn = [0, 0.72, s * 0.69]; f.push(geo({ p: p.flat(), n: p.flatMap(() => nn) })); }
    add("fin" + i, "Epoxy fillet", merge(f), C.glue, { kind: 5, twoSided: true, cut: i === 1 ? "air" : undefined, turn: 90 }).glue = true;
  }
}
// ---- motor mount: 54 mm tube, three rings, eye bolt; then the 38 mm adapter and an H motor ----
const BOLT = 75, bolts = [[BOLT, 3.18], [BOLT + 180, 3.18]];
add("mount", "54 mm motor tube (17 in)", tubeGeo(M0, M1, R.mmtIn, R.mmt, 112), C.tube, { kind: 2, cut: "air", polys: rp(M0, M1, R.mmtIn, R.mmt) });
add("mount", "Back ring, holds the T-nuts", ringPlate(-PL, 0, R.mmt, 49.45, bolts), C.ring, { kind: 1, cut: "air", polys: rp(-PL, 0, R.mmt, 49.45) });
add("mount", "Middle ring, locks the fins", ringPlate(MR1 - PL, MR1, R.mmt, 49.45), C.ring, { kind: 1, cut: "air", polys: rp(MR1 - PL, MR1, R.mmt, 49.45), slot: [MR1 - 7, MR1 + 1, 3.4, 39.2] });
add("mount", "Front ring, holds the shock cord", ringPlate(F0, F0 + PL, R.mmt, 49.45, [[200, 3.3]]), C.ring, { kind: 1, cut: "air", polys: rp(F0, F0 + PL, R.mmt, 49.45) });
const hex = (x0, x1, r, y = 0, z = 0) => plate(new THREE.Shape(Array.from({ length: 6 }, (_, i) => new THREE.Vector2(r * Math.cos((i * TAU) / 6), r * Math.sin((i * TAU) / 6)))), x0, x1).translate(0, y, z);
const thread = (x0, x1, r, st = 22) => { const p = [[x0, 0]]; for (let x = x0; x < x1 - 0.6; x += 1.3) p.push([x, r], [x + 0.65, r - 0.42]); p.push([x1, r - 0.3], [x1, 0]); return lathe(p, st); };
{
  const [y, z] = at(200); add("mount", "Eye bolt for the shock cord", merge([new THREE.TorusGeometry(6.6, 1.8, 12, 36).toFlat().translate(F0 - 12, y, z), rodGeo(F0 - 6, F0 + PL + 10, 3.1, 24).translate(0, y, z), hex(F0 - 4.8, F0, 6, y, z), hex(F0 + PL, F0 + PL + 4.8, 6, y, z)]), C.steel, metal);
  const fil = (x, r, sx, sr, s = 3) => [[x, r], [x + sx * s, r], [x, r + sr * s]], L = [fil(-PL, R.mmt, -1, 1), fil(-PL, R.in, -1, -1), fil(MR1 - PL, R.mmt, -1, 1), fil(MR1, R.mmt, 1, 1), fil(F0 + PL, R.mmt, 1, 1), fil(F0, R.mmt, -1, 1), fil(F0, R.in, -1, -1)];
  add("mount", "Epoxy fillet", merge(L.map((p) => lathe(p, 80))), C.glue, { kind: 5, cut: "air", polys: L }).glue = true;
}
const tnut = (deg, x) => { const [y, z] = at(deg); return lathe([[x - 1.2, 2.15], [x + 5.9, 2.15], [x + 5.9, 3.1], [x, 3.1], [x, 7.2], [x - 0.9, 7.2], [x - 1.2, 6.9]], 32).translate(0, y, z); };
const head = (deg, x, len) => { const [y, z] = at(deg); return merge([thread(x - len, x, 2.05, 18), lathe([[x, 0], [x, 4.1], [x + 1.7, 3.9], [x + 2.6, 2.6], [x + 2.6, 0]], 28)]).translate(0, y, z); };
const A0 = M1, A1 = A0 + PL, T1 = A1 + 3.175, T0 = T1 - 11 * IN;
for (const d of [0, 180]) { add("mount", "T-nut", tnut(BOLT + d, -PL), C.brass, { ...metal, cut: "air" }); add("motor", "Long screw, holds the adapter", head(BOLT + d, A1, 19), C.steel, { ...metal, cut: "air" }); }
add("motor", "38 mm motor adapter", tubeGeo(T0, T1, 19.35, 20.7, 96), C.kraft, { kind: 2, cut: "air", polys: rp(T0, T1, 19.35, 20.7) });
add("motor", "Adapter's big ring", ringPlate(A0, A1, 20.7, 49.45, [...bolts, [BOLT + 90, 3.18], [BOLT + 270, 3.18]]), C.birch, { kind: 1, cut: "air", polys: rp(A0, A1, 20.7, 49.45) });
for (const x of [A0 - PL, T0 + IN]) add("motor", "Adapter's small ring", ringPlate(x, x + PL, 20.7, 27), C.birch, { kind: 1, cut: "air", polys: rp(x, x + PL, 20.7, 27) });
for (const d of [90, 270]) {
  add("motor", "T-nut", tnut(BOLT + d, A0), C.brass, { ...metal, cut: "air" });
  const x = T1 + 6.3 - A1, t = 1.2, sh = new THREE.Shape([[-6, 0], [5, 0], [5, x], [23, x], [23, x + t], [5 - t, x + t], [5 - t, t], [-6, t]].map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(sh, { depth: 9, bevelEnabled: false }).toFlat().translate(0, 0, -4.5), [y, z] = at(BOLT + d);
  g.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, A1, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)).applyMatrix4(new THREE.Matrix4().makeRotationX(rad(BOLT + d))).translate(0, y, z);
  add("motor", "Z-clip, holds the motor in", merge([g, head(BOLT + d, A1 + t, 9.5)]), C.steel, metal);
}
{
  const end = T1 + 11.3, m0 = end - 152; X.end = end;
  add("motor", "H motor (38 mm)", lathe([[m0 + 9, 17], [m0 + 9, 19], [T1 - 0.1, 19], [T1 - 0.1, 17]], 96), C.motor);
  add("motor", "Motor front closure", merge([lathe([[m0 + 1.6, 0], [m0 + 1.6, 17.2], [m0 + 2.8, 18.6], [m0 + 9, 18.6], [m0 + 9, 0]], 80), rodGeo(m0, m0 + 1.8, 8, 40)]), C.dark, metal);
  const kn = new THREE.Shape(Array.from({ length: 120 }, (_, i) => { const r = i % 2 ? 20.85 : 20.25, a = (i / 120) * TAU; return new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)); })); hole(kn, 0, 0, 12);
  add("motor", "Thrust ring, the lip that pushes", plate(kn, T1, T1 + 6.1, 48), C.dark, metal); add("motor", "Nozzle", lathe([[T1 + 1, 12], [end - 1, 12], [end, 11.2], [end, 9], [T1 + 2.5, 3.4], [T1 + 1, 3.4]], 72), 0x6d6f75); add("motor", "Nozzle", rodGeo(T1 + 0.6, T1 + 1.2, 3.6, 28), 0x0c0c0e);
}

// ---- electronics bay ----
export const REST = 30; // how far the sled is turned inside the bay
const RW = 34, RN = 3.175 + 4.6;                 // rods: across the sled, and above its face
const ang = (y, z) => (Math.atan2(z, y) * 180) / Math.PI;
const swA = ang(-6.6, 40) + REST, swB = ang(-6.6, -40) + REST; // where each switch points once the sled is turned
export const HOLES = [[MID - 4, swA, 3.4], [MID, 9, 1.6], [MID, 249, 1.6], [MID, 309, 1.6]];
const inH = HOLES.map(([x, a, r]) => [x, a, r]);
add("coup", "Bay tube (8 in coupler)", tubeGeo(C0, C1, R.coupIn, R.coup, 128), C.kraft, { kind: 2, cut: "bay", polys: rp(C0, C1, R.coupIn, R.coup), holes: inH });
add("coup", "Stiffener tube, inside the bay tube", tubeGeo(C0 + PL, C1 - PL, R.stiff, R.coupIn - 0.05, 112), C.stiff, { kind: 2, cut: "bay", polys: rp(C0 + PL, C1 - PL, R.stiff, R.coupIn - 0.05), holes: inH });
add("coup", "Switch band (1 in), with the switch hole and vents", tubeGeo(BAND, BO, R.coup + 0.05, R.out, 144), C.glass, { kind: 4, cut: "bay", polys: rp(BAND, BO, R.coup + 0.05, R.out), holes: inH });
function bulkhead(g, s, name) { // s = -1 nose end, +1 tail end. Two plates: one inside the bay tube, one that caps it
  const e = s < 0 ? C0 : C1, q = (a, b) => [Math.min(e + s * a, e + s * b), Math.max(e + s * a, e + s * b)], rodHoles = (sh) => { for (const w of [-RW, RW]) hole(sh, RN, w, 3.3); hole(sh, -22, s < 0 ? -18 : 20, 2.6); hole(sh, 16, 0, 3.3); return hole(sh, -16, 0, 3.3); };
  const [a0, a1] = q(-PL, 0), [b0, b1] = q(0, PL), [w0, w1] = q(PL, PL + 1.5), [n0, n1] = q(PL + 1.5, PL + 6.5), [i0, i1] = q(-PL - 1.5, -PL), [j0, j1] = q(-PL - 6.5, -PL - 1.5);
  add(g, name, plate(rodHoles(disc(R.stiff - 0.15)), a0, a1, 64), C.birch, { kind: 1 }); add(g, name, plate(rodHoles(disc(R.coup)), b0, b1, 72), C.birch, { kind: 1 });
  add(g, "U-bolt, holds the shock cord", merge([...[-16, 16].map((y) => rodGeo(...q(-PL - 9, PL + 8), 3.1, 22).translate(0, y, 0)), new THREE.TorusGeometry(16, 3.1, 14, 40, Math.PI).toFlat().rotateZ(-s * Math.PI / 2).translate(e + s * (PL + 8), 0, 0)]), C.steel, metal);
  add(g, "U-bolt plate and nuts", merge([box(e + s * (PL + 1), 0, 0, 2, 42, 11), box(e - s * (PL + 1), 0, 0, 2, 42, 11), ...[-16, 16].flatMap((y) => [hex(...q(PL + 2, PL + 7), 6, y, 0), hex(...q(-PL - 7, -PL - 2), 6, y, 0)])]), C.steel, metal);
  const cy = 27, cz = s < 0 ? 12 : -12, cup = lathe(s < 0 ? [[e - PL, 0.01], [e - PL, 8], [e - PL - 24, 8], [e - PL - 24, 6.6], [e - PL - 3, 6.6], [e - PL - 3, 0.01]] : [[e + PL, 0.01], [e + PL, 8], [e + PL + 24, 8], [e + PL + 24, 6.6], [e + PL + 3, 6.6], [e + PL + 3, 0.01]], 40).translate(0, -cy, cz), which = s < 0 ? "Main" : "Apogee";
  add(g, which + " charge cup", cup, C.white); add(g, which + " charge", rodGeo(...q(PL + 3, PL + 19), 6.5, 32).translate(0, -cy, cz), C.wire);
  const wz = s < 0 ? -18 : 20, o = e + s * (PL + 0.5); for (const [k, c] of [[-1, s < 0 ? C.blue : C.yellow], [1, C.wire]]) add(g, which + " charge wires", sweep(curve([[e - s * (PL + (s < 0 ? 6 : 1)), -22, wz + k * 0.9], [o, -22, wz + k * 0.9], [o + s * 12, -22 - 2, wz * 0.7 + k], [o + s * 30, -26, cz + k * 1.2 + (wz - cz) * 0.2], [o + s * 27, -cy, cz + k * 1.2], [o + s * 18, -cy, cz + k]], 36), 0.85), c, { kind: 10 });
}
bulkhead("fwdBH", -1, "Front lid of the bay"); bulkhead("rack", 1, "Back lid of the bay");
for (const w of [-RW, RW]) {
  add("rack", "Threaded rod, 1/4 in", thread(C0 - PL - 17, C1 + PL + 9, 3.1).translate(0, RN, w), C.steel, metal); add("rack", "Lock nut", merge([hex(C1 + PL, C1 + PL + 5.4, 6.3, RN, w), hex(C1 - PL - 5, C1 - PL, 6.3, RN, w)]), C.steel, metal);
  const x = C0 - PL, wing = (s) => { const sh = new THREE.Shape(); sh.moveTo(2.5, -1.6); sh.quadraticCurveTo(9, -3, 12.5, 2); sh.quadraticCurveTo(14, 7, 10.5, 7.5); sh.quadraticCurveTo(7, 5, 2.5, 2.6); return new THREE.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: false, curveSegments: 10 }).toFlat().translate(0, 0, -0.9).applyMatrix4(new THREE.Matrix4().set(0, -1, 0, x - 3.4, s, 0, 0, RN, 0, 0, 1, w, 0, 0, 0, 1)); };
  add("wing", "Wing nut, lets the lid come off", merge([lathe([[x, 3.2], [x, 6.4], [x - 5.5, 4.8], [x - 5.5, 3.2]], 28).translate(0, RN, w), wing(1), wing(-1)]), C.brass, { ...metal, twoSided: true });
}
// sled: LOC's 1/4 in plywood, with wooden guides that ride the rods
const S0 = MID, H = 3.175, SL = 93, SW = 43;
{
  const s = new THREE.Shape(); s.moveTo(-SL + 5, -SW); s.lineTo(SL - 5, -SW); s.quadraticCurveTo(SL, -SW, SL, -SW + 5); s.lineTo(SL, SW - 5); s.quadraticCurveTo(SL, SW, SL - 5, SW); s.lineTo(-SL + 5, SW); s.quadraticCurveTo(-SL, SW, -SL, SW - 5); s.lineTo(-SL, -SW + 5); s.quadraticCurveTo(-SL, -SW, -SL + 5, -SW);
  hole(s, 48, 19, 3.6); for (const [a, b] of [[-90, 20], [-90, -20], [88, 20]]) hole(s, a, b, 2.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 2 * H, bevelEnabled: false, curveSegments: 14 }).toFlat().applyMatrix4(new THREE.Matrix4().set(1, 0, 0, S0, 0, 0, 1, -H, 0, -1, 0, 0, 0, 0, 0, 1)); add("sled", "Sled (1/4 in plywood)", g, C.birch, { kind: 1, axis: [0, 1, 0] });
  for (const w of [-RW, RW]) for (const x of [-62, 62]) add("sled", "Wooden rod guide", merge([ringPlateAt(S0 + x - 5, S0 + x + 5, w)]), C.stiff, { kind: 1 });
}
function ringPlateAt(x0, x1, w) { const s = new THREE.Shape(); s.moveTo(-4.6, -7); s.lineTo(-4.6, 7); s.lineTo(1, 7); s.quadraticCurveTo(6.6, 7, 6.6, 0); s.quadraticCurveTo(6.6, -7, 1, -7); s.closePath(); hole(s, 0, 0, 3.35); return plate(s, x0, x1, 20).translate(0, RN, w); }
// ---- boards. Local frame on either face: x along the rocket (0 = sled middle), h above the wood, w across ----
const lab = (text, w, h, px, bg, fg, sub) => { const cv = document.createElement("canvas"), k = 14; cv.width = w * k; cv.height = h * k; const c = cv.getContext("2d"); c.fillStyle = bg; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 ${px * k}px ui-sans-serif,system-ui,Arial,sans-serif`; c.fillText(text, cv.width / 2, cv.height * (sub ? 0.34 : 0.53)); if (sub) { c.font = `500 ${px * k * 0.72}px ui-sans-serif,system-ui,Arial,sans-serif`; c.fillText(sub, cv.width / 2, cv.height * 0.72); } const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; return t; };
const B = (g) => { const v = (x) => S0 + x, api = {
  box: (n, x, h, w, L, T, D, c, o) => add(g, n, box(v(x), H + h + T / 2, w, L, T, D), c, o),
  many: (n, list, c, o) => add(g, n, merge(list.map(([x, h, w, L, T, D]) => box(v(x), H + h + T / 2, w, L, T, D))), c, o),
  pegs: (n, list, c, o) => add(g, n, merge(list.map(([x, w, h0, h1, r]) => up(v(x), w, H + h0, H + h1, r, 20, 0))), c, o),
  text: (n, x, h, w, L, D, map) => { const q = new THREE.PlaneGeometry(L, D).toFlat().rotateX(-Math.PI / 2).translate(v(x), H + h, w); add(g, n, q, 0xffffff, { kind: 9, map }); },
  board: (n, x, w, L, D, c, r, hs, h = 3) => { const s = [[x - L / 2 + hs, w - D / 2 + hs], [x + L / 2 - hs, w - D / 2 + hs], [x - L / 2 + hs, w + D / 2 - hs], [x + L / 2 - hs, w + D / 2 - hs]]; add(g, n, slab(v(x) - L / 2, w - D / 2, v(x) + L / 2, w + D / 2, r, H + h, H + h + 1.6, 0, s.map(([a, b]) => [v(a), b, 1.3])), c); api.pegs("Nylon standoff", s.map(([a, b]) => [a, b, 0, h, 2.3]), C.cream); api.pegs("Board screw", s.map(([a, b]) => [a, b, h + 1.6, h + 3, 2]), C.steel, metal); },
  wire: (n, pts, c, r = 0.8) => add(g, n, sweep(curve(pts.map(([x, h, w]) => [v(x), H + h, w]), 44), r), c, { kind: 10 }),
}; return api; };
{ // front: the homemade data logger
  const f = B("sled"), t = 4.6, FE = "Feather RP2040 Adalogger, the brain and SD card", LS = "LSM6DSO32, feels speed and spin", BM = "BMP580, measures air pressure for height", LI = "Logger battery (3.7 V, 500 mAh)";
  f.board(FE, 17, 0, 52.1, 23, C.pcb, 2.5, 2.4); f.board(LS, -72, 0, 25.4, 17.8, C.pcb, 2, 2.5); f.board(BM, -34, 0, 25.4, 17.8, C.pcb, 2, 2.5);
  f.box(FE, 20, t, 0, 7, 0.9, 7, C.black); f.box(FE, 40.5, t, 0, 7.4, 3.2, 9, C.steel, metal); f.box(FE, -1, t, 0, 14, 1.5, 14.6, C.steel, metal); f.box("Micro SD card, 512 MB", -9.6, t + 0.35, 0, 5, 0.8, 11, C.black); f.box(FE, 30, t, 7.6, 7, 5.4, 6, C.cream); f.box(FE, 28.5, t, 1.5, 4, 0.8, 4, C.black);
  f.pegs(FE, Array.from({ length: 28 }, (_, i) => [i < 16 ? -5.5 + i * 2.54 : -5.5 + (i - 16 + 4) * 2.54 - 10, i < 16 ? -10.2 : 10.2, 4.5, 4.75, 0.9]), C.brass, metal); f.box("Light: logger is on", 32, t, -5, 1.6, 0.8, 1, 0xff5040, { kind: 14 });
  for (const [x, n, c] of [[-72, LS, "LSM6DSO32"], [-34, BM, "BMP580"]]) { f.box(n, x, t, -0.6, 3.2, 1, 3, C.steel, metal); f.many(n, [[x - 10.4, t, 0, 4.4, 2.9, 6], [x + 10.4, t, 0, 4.4, 2.9, 6]], C.cream); f.many(n, [[x + 4.6, t, -2, 2, 0.8, 1.2], [x + 4.6, t, 2, 2, 0.8, 1.2], [x - 4.8, t, 2.4, 1.6, 0.7, 1]], C.black); f.pegs(n, Array.from({ length: 8 }, (_, i) => [x - 7.6 + i * 2.17, -7.1, 4.5, 4.75, 0.75]), C.brass, metal); f.text(n, x, 4.66, 5.4, 13, 2.6, lab(c, 13, 2.6, 2, "#2d3a44", "#f2f5f7")); }
  f.box(FE, 10.6, t, 0, 4.4, 2.9, 6, C.cream); f.text(FE, 21, 4.66, 6.2, 11, 2, lab("Feather RP2040", 11, 2, 1.4, "#2d3a44", "#f2f5f7"));
  const q = [C.wire, C.red, C.blue, C.yellow]; q.forEach((c, i) => { const w = -1.5 + i; f.wire("Sensor cable (STEMMA QT)", [[-59.4, 6, w], [-56, 7, w], [-53, 9.5, w], [-50, 7, w], [-46.6, 6, w]], c, 0.5); f.wire("Sensor cable (STEMMA QT)", [[-21.4, 6, w], [-17, 9, w], [-10, 13, w * 1.1], [0, 12, w * 1.1], [6, 8, w], [8.4, 6, w]], c, 0.5); });
  add("sled", LI, slab(S0 + 53, -14.5, S0 + 89, 14.5, 2.5, H + 0.6, H + 5.4, 0.9), C.lipo, metal); f.text(LI, 73.8, 5.45, 0, 26, 12, lab("3.7 V  500 mAh", 26, 12, 3, "#e9ebee", "#2b2e33", "logger battery")); f.box("Foam tape", 71, 0, 0, 32, 0.6, 25, C.felt); f.many("Zip tie", [[57.5, 5.35, 0, 3, 0.7, 30], [57.5, -0.2, 14.9, 3, 5.9, 0.8], [57.5, -0.2, -14.9, 3, 5.9, 0.8]], C.black);
  for (const [k, c] of [[-1, C.red], [1, C.wire]]) { f.wire("Logger battery wires", [[53, 3.5, 6 + k], [50.5, 6, 9 + k], [49.3 + k * 0.8, 5, 17], [48.8 + k * 0.9, 1, 18.6], [48.8 + k * 0.9, -7, 18.6]], c); f.wire("Logger battery wires", [[47 + k * 0.8, -7, 20], [47 + k * 0.8, 1, 20], [44 + k * 0.6, 7, 18.5], [38, 7.5, 11 + k], [33.5, 7, 7.6 + k]], c); }
}
{ // back: EasyMini, the one that fires the parachutes
  const b = B("back"), t = 4.6, EM = "EasyMini, fires both parachutes", NV = "9 V battery for the EasyMini", TX = (i) => -5 + i * 3.5;
  b.board(EM, -15, 0, 38.1, 20.3, C.green, 1.5, 2.2); b.box(EM, -21, t, 0, 7, 1, 7, C.black); b.box(EM, -21, t, 7, 3.6, 1.1, 3, C.steel, metal); b.box(EM, -31.5, t, -3.2, 5, 5.6, 8, C.cream); b.box(EM, -32, t, 5, 5.4, 2.4, 6.4, C.steel, metal); b.box("Beeper", -11.6, t, 0, 7.6, 3, 7.6, C.black);
  for (const s of [1, -1]) { b.box(EM + ": screw terminals", TX(1.5), t, s * 7.4, 14, 6, 5.4, C.blue); b.pegs("Terminal screw", [0, 1, 2, 3].map((i) => [TX(i), s * 7.4, t + 6, t + 6.5, 1.25]), C.steel, metal); }
  b.box("Light: EasyMini is on", -28, t, -8.2, 1.6, 0.8, 1, 0x50ff80, { kind: 14 }); b.text(EM, -20, 4.66, -6.2, 11, 2.6, lab("EasyMini", 11, 2.6, 2.3, "#2f8f5b", "#ffffff"));
  add("back", NV, slab(S0 + 34, -13.2, S0 + 82, 13.2, 2, H + 0.4, H + 17.6, 1.2), C.nine); b.text(NV, 59, 17.66, 0, 24, 14, lab("9 V", 24, 14, 10, "#3f4650", "#ffd34d")); b.many("Zip tie", [44, 74].flatMap((x) => [[x, 17.5, 0, 3.4, 0.8, 28], [x, -0.2, 13.7, 3.4, 18.4, 0.8], [x, -0.2, -13.7, 3.4, 18.4, 0.8]]), C.black);
  b.box("Battery snap", 32.6, 2, 0, 2.6, 13, 24, C.black); 
  const sw = (n, x, w, c) => { const s = Math.sign(w); b.box(n, x, 0, w - s * 3, 13, 6.6, 6, c, c === C.steel ? metal : {}); b.box(n, x + 1.6, 1.9, w + s * 2.2, 3, 3, 4.6, C.white); b.many(n, [[x - 9, 0, w - s * 3, 5, 1, 6], [x + 9, 0, w - s * 3, 5, 1, 6]], c, metal); };
  sw("EasyMini switch (slide switch)", -4, -38, C.steel); sw("Logger switch (on the battery cable)", 12, 38, C.black);
  const E = 9.5, term = (i, s) => [TX(i), E - 2.6, s * 10.2];
  b.wire("9 V wires", [term(2, 1), [3.5, 7, 14], [14, 7, 15], [24, 9, 11], [31, 9, 5.5]], C.red); b.wire("9 V wires", [term(3, 1), [8, 7, 12.6], [16, 7, 11.5], [24, 8, 6], [31, 9, -5]], C.wire);
  b.wire("EasyMini switch wires", [term(2, -1), [1.5, 6, -15], [-2, 5, -22], [-6, 3.6, -29], [-6.5, 3.4, -32]], C.red); b.wire("EasyMini switch wires", [term(3, -1), [6, 6, -15], [4, 5, -23], [0, 3.6, -29], [-1.5, 3.4, -32]], C.red);
  b.wire("Main charge wires", [term(0, 1), [-7, 6, 15], [-14, 3, 18], [-40, 1.4, 18.6], [-80, 1.4, 18.6], [-86, 8, 18.6], [-91, 18.6, 18.9]], C.blue); b.wire("Main charge wires", [term(1, 1), [-3, 6, 16.4], [-12, 3, 20], [-40, 1.4, 20.5], [-80, 1.4, 20.5], [-86, 8, 20], [-91, 18.6, 17.1]], C.wire);
  b.wire("Apogee charge wires", [term(0, -1), [-3, 6, -15], [6, 3, -20], [30, 1.4, -21.5], [70, 1.4, -21.5], [84, 8, -21], [92, 18.6, -20.9], [97, 18.8, -20.9]], C.yellow); b.wire("Apogee charge wires", [term(1, -1), [1, 6, -14], [9, 3, -18], [30, 1.4, -19.4], [70, 1.4, -19.4], [84, 8, -19.4], [92, 18.6, -19.1], [97, 18.8, -19.1]], C.wire);
  b.box("Main charge plug", -92.6, 17, 18, 5, 3.6, 5.4, C.cream);
  for (const [k, c] of [[-1, C.red], [1, C.wire]]) { b.wire("Logger battery wires", [[48.8 + k * 0.9, 0.5, -18.6], [48.8 + k, 1.2, -16], [48, 1.2, 0], [47, 1.4, 17], [38, 1.4, 27], [24, 2.6, 33 + k], [18.6, 3.2, 34.6 + k]], c, 0.7); b.wire("Logger battery wires", [[47 + k * 0.8, 0.5, -20], [27.5 + k, 1.2, -17], [26 + k, 1.2, 0], [26 + k, 1.2, 20], [16, 2, 28], [12 + k * 1.4, 3, 32]], c, 0.7); }
}

// ---- soft goods: packed chutes in their fire blankets, open canopies, cords ----
const pack = (g, x0, x1, c, n1, n2) => {
  const L = x1 - x0, sh = new THREE.Shape(Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * TAU, r = 36.4 + 2.2 * Math.sin(a * 9) + 1.1 * Math.sin(a * 4 + 1); return new THREE.Vector2(r * Math.cos(a), r * Math.sin(a)); }));
  add(g, n1, plate(sh, 0, L, 24, 3), c); const w = new THREE.Shape(); for (let i = 0; i <= 100; i++) { const a = (i / 100) * TAU * 1.12, r = 40.2 + 0.9 * Math.sin(a * 5) + (i / 100) * 1.6; w[i ? "lineTo" : "moveTo"](r * Math.cos(a), r * Math.sin(a)); } for (let i = 100; i >= 0; i--) { const a = (i / 100) * TAU * 1.12, r = 39.2 + 0.9 * Math.sin(a * 5) + (i / 100) * 1.6; w.lineTo(r * Math.cos(a), r * Math.sin(a)); }
  const back = g === "dPack"; add(g, n2, plate(w, back ? -6 : 0, back ? L * 0.72 : L * 0.72 + 6, 24), C.cloth, { kind: 11 }).mesh.position.x = g === "mPack" ? L * 0.28 : L * 0.28 + 6;
  add(g, "Lines, wrapped", merge([0.3, 0.45, 0.6].map((f) => new THREE.TorusGeometry(38.6, 1, 8, 60).toFlat().rotateY(Math.PI / 2).translate(g === "mPack" ? L * f * 0.5 : L * (f * 0.36), 0, 0))), C.white);
};
pack("mPack", ...X.main, C.main, "Main parachute (50 in), packed", "Fire blanket, stops burns"); pack("dPack", ...X.drogue, C.drogue, "Drogue parachute (24 in), packed", "Fire blanket, stops burns");
export const CAN = {};
function canopy(g, flat, gores, len, c, name) {
  const Ri = flat * 0.35, h = Ri * 0.8, P = (u, v) => { const q = ((v * gores) % 1 + 1) % 1, b = Math.sin(Math.PI * q), ps = rad(6 + u * 96), r = Ri * Math.sin(ps) * (0.95 + 0.075 * b * Math.min(1, u * 1.6)), y = len + h * Math.cos(ps) + 0.045 * Ri * b * u * u; return [r * Math.cos(v * TAU), y, r * Math.sin(v * TAU)]; };
  const nor = (u, v) => { const e = 1e-3, a = P(u + e, v), b = P(u - e, v), f = P(u, v + e / gores), d = P(u, v - e / gores), U = a.map((q, i) => q - b[i]), V = f.map((q, i) => q - d[i]), n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], L = Math.hypot(...n) || 1; return n.map((q) => -q / L); };
  for (const side of [0, 1]) { const p = [], n = [], NU = 16, NV = 10; for (let k = side; k < gores; k += 2) for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const u0 = i / NU, u1 = (i + 1) / NU, v0 = (k + j / NV) / gores, v1 = (k + (j + 1) / NV) / gores, w = (v) => Math.min(Math.max(v, (k + 1e-4) / gores), (k + 1 - 1e-4) / gores); for (const [u, v] of [[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]]) { p.push(...P(u, w(v))); n.push(...nor(Math.max(0.01, Math.min(0.99, u)), Math.min(Math.max(v, (k + 0.02) / gores), (k + 0.98) / gores))); } }
    const gg = geo({ p, n }), a = gg.attributes.position.array, m = gg.attributes.normal.array; for (let i = 0; i < a.length; i += 9) { const U = [a[i + 3] - a[i], a[i + 4] - a[i + 1], a[i + 5] - a[i + 2]], V = [a[i + 6] - a[i], a[i + 7] - a[i + 1], a[i + 8] - a[i + 2]], d = (U[1] * V[2] - U[2] * V[1]) * m[i] + (U[2] * V[0] - U[0] * V[2]) * m[i + 1] + (U[0] * V[1] - U[1] * V[0]) * m[i + 2]; if (d < 0) for (let k = 0; k < 3; k++) [a[i + 3 + k], a[i + 6 + k]] = [a[i + 6 + k], a[i + 3 + k]]; }
    add(g, name, gg, side ? C.white : c, { kind: 11, twoSided: true }); }
  const L = []; for (let k = 0; k < gores; k++) { const e = P(1, k / gores); L.push(sweep([new THREE.Vector3(0, 0, 0), new THREE.Vector3(e[0] * 0.5, e[1] * 0.5 - 3, e[2] * 0.5), new THREE.Vector3(...e)], flat > 1000 ? 3.4 : 2.4, 6)); }
  add(g, name + ": lines", merge(L), C.white); CAN[g] = { Ri, len, h };
}
canopy("dOpen", 24 * IN, 8, 430, C.drogue, "Drogue parachute (24 in)"); canopy("mOpen", 50 * IN, 8, 720, C.main, "Main parachute (50 in)");
const N = 150, line = () => Array.from({ length: N }, () => new THREE.Vector3());
export const cords = { a: { pts: line(), geo: sweep(line().map((v, i) => v.set(i, 0, 0)), 3.2) }, b: { pts: line(), geo: sweep(line().map((v, i) => v.set(i, 0, 0)), 3.2) } };
add("soft", "Shock cord (20 ft, from the kit)", cords.a.geo, C.cord, { kind: 11 }); add("soft", "Shock cord (15 ft)", cords.b.geo, 0xf6b93b, { kind: 11 });
const link = () => { const s = new THREE.Shape(); s.absarc(0, 6, 5.4, 0, Math.PI, false); s.absarc(0, -6, 5.4, Math.PI, TAU, false); s.closePath(); const h = new THREE.Path(); h.absarc(0, 6, 3.2, 0, Math.PI, false); h.absarc(0, -6, 3.2, Math.PI, TAU, false); s.holes.push(h); return merge([new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false, curveSegments: 14 }).toFlat().translate(0, 0, -1.2), box(5, 0, 0, 5, 8, 5)]); };
for (const n of ["linkD", "linkM"]) { group(n, "soft"); add(n, "Quick link", link(), C.steel, metal); }
for (const n of ["clothD", "clothM"]) { group(n, "soft"); const p = [], n2 = [], K = 14, z = (u, v) => 16 * Math.sin(u * 5 + v * 2) + 9 * Math.cos(v * 6), P = (i, j) => { const u = i / K, v = j / K; return [(u - 0.5) * 300, -v * 300, z(u, v)]; }; for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); for (const q of [a, b, c, a, c, d]) p.push(...q); const nx = -(b[2] - a[2]) / (300 / K), ny = (d[2] - a[2]) / (300 / K), L = Math.hypot(nx, ny, 1); for (let k = 0; k < 6; k++) n2.push(nx / L, ny / L, 1 / L); } add(n, "Fire blanket (12 in)", geo({ p, n: n2 }), C.cloth, { kind: 11, twoSided: true }); }

// ---- center of pressure, worked out from the real shape (Barrowman equations) ----
export const CP = (() => {
  const d = 2 * R.out, L = -TIP, { root: cr, tip: ct, span: s, sweep: xr } = FIN, mid = Math.hypot(s, xr + ct / 2 - cr / 2), cf = (1 + R.out / (s + R.out)) * (16 * (s / d) ** 2) / (1 + Math.sqrt(1 + ((2 * mid) / (cr + ct)) ** 2)), xf = L - cr + (xr * (cr + 2 * ct)) / (3 * (cr + ct)) + (cr + ct - (cr * ct) / (cr + ct)) / 6;
  const x = (2 * 0.466 * NOSE + cf * xf) / (2 + cf); return { mm: x, in: x / IN, limit: (x - d) / IN, total: L / IN };
})();
const hoop = (x, r = 54, w = 5) => lathe([[x - w, R.out + 0.2], [x + w, R.out + 0.2], [x + w, r], [x - w, r]], 96);
add("marks", "Center of pressure", hoop(TIP + CP.mm), C.red); add("marks", "Balance limit, one body width ahead", hoop(TIP + CP.limit * IN), 0x2ba36b);

// ---- bench, stands and a real inch ruler that starts at the nose tip ----
export const TOP = -222; const B0 = -2520, B1 = 700, BZ = 150;
add("base", "Bench", slab(B0, -BZ, B1, BZ, 16, TOP - 18, TOP, 2), C.base, quiet);
add("base", "Feet", merge([-2440, -1650, -900, -150, 620].flatMap((x) => [-118, 118].flatMap((z) => [up(x, z, TOP - 32, TOP - 18, 15), up(x, z, TOP - 35, TOP - 32, 19)]))), C.felt, quiet);
for (const x of [-1405, -1060, -735, -400]) {
  const r = R.out + 1.7, s = new THREE.Shape(), k = -20, w = Math.sqrt(r * r - k * k), q = Math.acos(-k / r); s.moveTo(TOP + 10, -40); s.lineTo(-96, -30); s.lineTo(-62, -58); s.lineTo(k, -60); s.lineTo(k, -w); s.absarc(0, 0, r, Math.PI + q, Math.PI - q, true); s.lineTo(k, 60); s.lineTo(-62, 58); s.lineTo(-96, 30); s.lineTo(TOP + 10, 40); s.closePath();
  add("base", "Stand", merge([plate(s, x - 10, x + 10, 44, 0.9), slab(x - 26, -74, x + 26, 74, 6, TOP, TOP + 10, 1)]), C.base2, quiet); const f = new THREE.Shape(); f.absarc(0, 0, r, Math.PI + q, Math.PI - q, true); f.absarc(0, 0, R.out + 0.1, Math.PI - q, Math.PI + q, false); add("base", "Felt", plate(f, x - 8.5, x + 8.5, 44), C.felt, quiet);
  add("base", "Stand screws", merge([-62, 62].flatMap((z) => [-17, 17].map((d) => up(x + d, z, TOP + 10, TOP + 12, 4, 24, 0.6)))), C.steel, { ...quiet, kind: 3 });
}
{
  const z0 = 100, z1 = 138; add("base", "Ruler", slab(TIP - 20, z0, 40, z1, 3, TOP, TOP + 1.8, 0.5), 0xf6f5f1, quiet); const t = [];
  for (let i = 0; i <= 79 * 2; i++) { const L = i % 20 === 0 ? 17 : i % 2 ? 6 : i % 10 ? 9 : 13; t.push(box(TIP + (i * IN) / 2, TOP + 1.86, z0 + 1.5 + L / 2, i % 20 ? 0.8 : 1.6, 0.2, L)); } add("base", "Ticks", merge(t), C.dark, { ...quiet, kind: 8 });
  const cv = document.createElement("canvas"); cv.width = 4096; cv.height = 40; const c = cv.getContext("2d"), a = TIP - 20, b = 40; c.fillStyle = "#fff"; c.fillRect(0, 0, 4096, 40); c.fillStyle = "#33363b"; c.font = "600 34px ui-sans-serif,system-ui,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i <= 78; i += 5) c.fillText(i ? i : "0", ((TIP + i * IN - a) / (b - a)) * 4096 + (i ? 0 : 6), 21);
  const g = new THREE.PlaneGeometry(b - a, 19).toFlat().rotateX(-Math.PI / 2).translate((a + b) / 2, TOP + 1.9, z1 - 10.4), map = new THREE.CanvasTexture(cv); map.anisotropy = 8; add("base", "Numbers", g, 0xf6f5f1, { ...quiet, kind: 9, map });
}
// ---- launch pad: rail, base, blast plate. Built standing up around x = -1000 ----
{
  const D = { pick: true }, px = -1000 - 53.5, pz = -53.5, gy = -1262, rail = new THREE.Shape(), a = 12.7, s = 3.2, d = 5.6; const pt = []; for (let k = 0; k < 4; k++) for (const [u, v] of [[-a, a], [-s, a], [-s, a - 2], [-6.6, a - 2], [-6.6, a - d + 1], [-3, a - d], [3, a - d], [6.6, a - d + 1], [6.6, a - 2], [s, a - 2], [s, a]]) { let U = u, V = v; for (let j = 0; j < k; j++) [U, V] = [V, -U]; pt.push(new THREE.Vector2(U, V)); }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pt), { depth: 2250, bevelEnabled: false }).toFlat().rotateX(-Math.PI / 2).rotateY(Math.PI / 4).translate(px, gy + 6, pz); add("pad", "Launch rail (1010)", g, C.steel, { ...D, kind: 3 });
  const uy = (x, z, y0, y1, r, st = 40, bv = 0) => up(x, z, y0, y1, r, st, bv); add("pad", "Blast plate", uy(-1000, -20, gy + 6, gy + 11, 250, 96, 1.5), C.base2, { kind: 3 }); add("pad", "Launch pad", merge([uy(-1000, -20, gy - 6, gy + 6, 90, 60, 2), ...[20, 140, 260].map((q) => new THREE.BoxGeometry(620, 26, 34).toFlat().translate(330, 0, 0).applyMatrix4(new THREE.Matrix4().makeRotationZ(-0.1)).applyMatrix4(new THREE.Matrix4().makeRotationY(rad(q))).translate(-1000, gy - 12, -20))]), C.dark, { kind: 3 });
  add("pad", "Ground", uy(-1000, 0, gy - 130, gy - 88, 1500, 120, 4), 0xb9b7a4, quiet);
}
// ---- checks: what slides must clear, what sits must touch ----
export function fits() {
  const out = [], ck = (n, v, ok = v > 0) => out.push({ n, ok, v: +v.toFixed(2) });
  ck("bay tube slides in body", R.in - R.coup); ck("stiffener fits bay tube", R.coupIn - R.stiff); ck("lid fits stiffener", 0.15); ck("sled clears stiffener", R.stiff - Math.hypot(SW, H)); ck("rod guide clears stiffener", R.stiff - Math.hypot(RW + 7, RN - 4.6)); ck("guide top corner clears", R.stiff - Math.hypot(RW + 3.5, RN + 5.6));
  ck("9 V clears stiffener", R.stiff - Math.hypot(H + 18.4, 14.1)); ck("switch body clears stiffener", R.stiff - Math.hypot(41, H + 0)); ck("sled fits between lids", 2 * (4 * IN - PL) - 2 * SL); ck("EasyMini boards clear 9 V snap", 31.3 - 4.05); ck("bay fits: U-bolt clears drogue pack", X.drogue[0] - X.eyeA - 11.7); 
  ck("drogue pack clears motor mount", F0 - 20 - X.drogue[1]); ck("main pack clears nose", X.main[0] - (PO + SH + 20)); ck("main pack clears bay", C0 - PL - 34 - X.main[1]); ck("fin tab reaches motor tube", 0.05); ck("motor clears front ring eye", T0 - F0 - PL); ck("adapter small ring in 54 tube", R.mmtIn - 27); ck("fin tip clears bench when down", -TOP - R.out - FIN.span); return out;
}
