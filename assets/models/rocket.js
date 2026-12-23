import * as THREE from "./three.module.min.js";
import { root, parts, G, R as RAD, X, C, CP, CAN, TOP, cords, fits, REST } from "./rocket-parts.js";
import { sweep, at } from "./kit.js";
const host = document.querySelector('[data-model="rocket"]'), $ = (s) => host.querySelector(s.replace(/^#/, ".m3-")) ?? document.createElement("button"), rad = (d) => (d * Math.PI) / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const still = matchMedia("(prefers-reduced-motion: reduce)");
const stage = $("#stage"), canvas = $("#view"), pins = $("#pins"), leads = $("#leads");

// ---- the story: one stop per step. Every value below is keyed to the same clock t, so scrubbing, playing and stepping agree. ----
const STEPS = [{"tab":"The rocket","title":"The whole rocket","body":"78.8 inches long and 4 inches wide, on a LOC Yank IRIS kit.","pins":[{"on":"nose","x":-1780,"r":36,"a":20,"text":"Nose cone","to":[-0.01,-0.17]},{"on":"pay","x":-1230,"r":50,"a":15,"text":"Payload tube","to":[0,-0.17]},{"on":"coup","x":-876,"r":51,"a":15,"text":"Electronics bay","to":[0.01,-0.25],"tall":[0.03,-0.3]},{"on":"boost","x":-560,"r":50,"a":15,"text":"Booster tube","to":[0.02,-0.14],"tall":[0.08,-0.2]}]},{"tab":"Look inside","title":"Inside","body":"Main parachute up front, electronics in the middle, drogue parachute behind them, motor at the back.","pins":[{"on":"mPack","x":120,"r":38,"a":20,"text":"Main parachute","to":[-0.02,-0.24]},{"on":"sled","x":-880,"r":8,"a":0,"text":"Electronics","to":[0,-0.26],"tall":[0.02,-0.3]},{"on":"dPack","x":70,"r":38,"a":20,"text":"Drogue parachute","to":[0.03,-0.2],"tall":[0.1,-0.24]},{"on":"motor","x":-70,"r":19,"a":40,"text":"H motor","to":[0,-0.24],"tall":[0.02,-0.2]}]},{"tab":"In pieces","title":"How it comes apart","body":"Shear pins hold the nose, rivets hold the payload tube, and the booster slides on snug.","lit":["M2 shear pin, snaps when the main fires","Nylon rivet, joins payload and bay"],"pins":[{"on":"shear","x":-1553,"r":52,"a":60,"text":"Shear pins","to":[-0.02,-0.26],"tall":[-0.02,-0.24]},{"on":"rivet","x":-927,"r":52,"a":60,"text":"Rivets","to":[-0.01,-0.24],"tall":[0,-0.24]},{"on":"boost","x":-850,"r":50,"a":20,"text":"Slides on snug","to":[0.03,-0.22],"tall":[0.06,-0.2]}]},{"tab":"Fins and mount","title":"Fins and motor mount","body":"Each fin goes through a slot in the body and glues straight to the motor tube.","lit":["Epoxy fillet"],"pins":[{"on":"finA0","x":-120,"r":140,"a":0,"text":"Fin goes through the wall","to":[-0.16,-0.03],"tall":[-0.2,-0.12]},{"on":"mount","x":-170,"r":28.7,"a":60,"text":"Motor tube","to":[-0.3,0.05],"tall":[-0.06,0.27]},{"on":"mount","x":-425,"r":40,"a":180,"text":"Shock cord eye bolt","to":[0,0.24],"tall":[-0.12,0.17]},{"on":"mount","x":-6,"r":44,"a":165,"text":"Back ring","to":[0.12,0.12],"tall":[0.02,0.2]}]},{"tab":"Bay apart","title":"Electronics bay","body":"Everything rides on a wood sled that slides on two metal rods.","lit":["Wing nut, lets the lid come off"],"pins":[{"on":"fwdBH","x":-984,"r":44,"a":-10,"text":"Front lid","to":[0,-0.2],"tall":[0.03,0.16]},{"on":"coup","x":-920,"r":49,"a":10,"text":"Bay tube and switch band","to":[0,-0.24],"tall":[0,-0.26]},{"on":"sled","x":-876,"r":6,"a":0,"text":"Sled","to":[0,-0.27],"tall":[0.02,-0.24]},{"on":"rack","x":-770,"r":44,"a":-10,"text":"Back lid","to":[0.04,-0.17],"tall":[0,-0.18]}]},{"tab":"Data logger","title":"Flight data logger","body":"A Feather RP2040 saves pressure and motion data to an SD card.","pins":[{"on":"sled","x":-948,"r":5,"a":0,"text":"LSM6DSO32: motion","to":[0.02,-0.24],"tall":[0.06,-0.28]},{"on":"sled","x":-910,"r":5,"a":0,"text":"BMP580: height","to":[-0.02,0.3],"tall":[-0.02,0.3]},{"on":"sled","x":-856,"r":5,"a":0,"text":"Feather: brain and SD card","to":[0.02,-0.27],"tall":[0.04,-0.2]},{"on":"sled","x":-805,"r":9,"a":0,"text":"Battery","to":[0.02,0.28],"tall":[-0.02,0.24]}]},{"tab":"EasyMini","title":"EasyMini","body":"A separate flight computer, with its own battery, that fires the parachute charges.","pins":[{"on":"back","x":-893,"r":8,"a":0,"text":"EasyMini","to":[-0.04,-0.27],"tall":[-0.04,-0.27]},{"on":"back","x":-816,"r":21,"a":0,"text":"9 V battery","to":[0.04,-0.22],"tall":[0.02,-0.19]},{"on":"back","x":-940,"r":19,"a":85,"text":"Main wires go forward","to":[-0.03,0.2],"tall":[0.04,0.2]},{"on":"back","x":-880,"r":38,"a":-87,"text":"On and off switch","to":[-0.02,-0.12],"tall":[0.12,-0.2]}]},{"tab":"Close the bay","title":"Bay closed","body":"A hole for the switch, and small vents so the height sensors can feel outside air.","pins":[{"on":"coup","x":-880,"r":50.8,"a":129,"text":"Switch hole","to":[-0.1,0.24],"tall":[-0.12,0.24]},{"on":"coup","x":-876,"r":50.8,"a":9,"text":"Vent hole","to":[-0.12,-0.28],"tall":[-0.1,-0.3]},{"on":"rack","x":-752,"r":35,"a":204,"text":"Apogee charge, faces the booster","to":[0.06,0.24],"tall":[-0.12,0.17]}]},{"tab":"Pack chutes","title":"Parachutes packed","body":"Each one is wrapped in a fire blanket to protect it from the charge.","pins":[{"on":"mPack","x":60,"r":38,"a":20,"text":"Main, 50 in","to":[-0.02,-0.26]},{"on":"mPack","x":200,"r":41,"a":60,"text":"Fire blanket","to":[-0.03,0.3],"tall":[-0.06,0.28]},{"on":"dPack","x":50,"r":38,"a":20,"text":"Drogue, 24 in","to":[0.02,-0.24],"tall":[0.05,-0.26]}]},{"tab":"Balance","title":"Balance check","body":"Red is where the air pushes. The balance point has to be at green or closer to the nose.","pins":[{"on":"marks","x":0,"r":54,"a":0,"cp":1,"text":"","to":[0.05,-0.25],"tall":[0.1,-0.2]},{"on":"marks","x":0,"r":54,"a":0,"cp":2,"text":"","to":[-0.1,-0.2],"tall":[-0.1,-0.3]}]},{"tab":"Launch","title":"Launch","body":"Rail guides hold it straight until the fins have enough speed to work.","pins":[{"on":"boost","x":-440,"r":58,"a":225,"text":"Rail guide","to":[-0.1,-0.1],"tall":[-0.2,-0.1]}]},{"tab":"Drogue out","title":"At the top","body":"The first charge splits the rocket and the small parachute comes out.","pins":[{"on":"dOpen","x":0,"r":560,"a":0,"text":"Drogue, 24 in","to":[0.12,-0.02],"tall":[0.2,0]},{"on":"aft","x":-300,"r":50,"a":0,"text":"Booster","to":[0.12,0.03],"tall":[0.14,0.1]},{"on":"mid","x":-1230,"r":50,"a":0,"text":"Payload and nose","to":[0.12,0],"tall":[0,0.14]}]},{"tab":"Main out","title":"Lower down","body":"The second charge pushes the nose off and the main parachute opens.","pins":[{"on":"mOpen","x":0,"r":940,"a":0,"text":"Main, 50 in","to":[0.16,0.02],"tall":[-0.3,0.06]},{"on":"nose","x":-1700,"r":44,"a":0,"text":"Nose cone","to":[0.1,0.05],"tall":[0,0.14]},{"on":"aft","x":-300,"r":50,"a":0,"text":"Booster","to":[0.14,0],"tall":[0.2,0.04]}]}];
const LAST = STEPS.length - 1;
const keys = (list) => (t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return v + (w - v) * ease((t - a) / (b - a)); } return list[list.length - 1][1]; };
// t runs from stop to stop; each value below says when a part moves
const TRACK = {
  lift: keys([[1.05, 0], [1.5, 150], [7.55, 150], [8, 0]]),
  nose: keys([[1.05, 0], [1.9, -330], [3.05, -330], [3.5, -900], [7.55, -900], [7.88, 0]]), pay: keys([[1.05, 0], [1.9, -165], [3.05, -165], [3.5, -640], [7.02, -640], [7.3, 0]]), aft: keys([[1.05, 0], [1.9, 200], [3.05, 200], [3.5, 660], [7.6, 660], [7.93, 0]]),
  motor: keys([[1.2, 0], [1.95, 230], [2.02, 230], [2.2, 1100], [8.3, 640], [8.75, 0]]),
  fins: keys([[2.0, 0], [2.16, 130], [2.5, 130], [2.7, 0]]), mount: keys([[2.13, 0], [2.31, 520], [2.35, 520], [2.53, 0]]),
  wing: keys([[3.15, 0], [3.4, -70], [3.7, -350], [4.05, -350], [4.4, -760], [6.55, -760], [6.96, 0]]), fwd: keys([[3.3, 0], [3.7, -300], [4.05, -300], [4.4, -700], [6.45, -700], [6.86, 0]]), coup: keys([[3.45, 0], [3.9, -130], [4.05, -130], [4.4, -520], [6.2, -520], [6.7, 0]]), rack: keys([[3.5, 0], [3.95, 150], [6.2, 150], [6.7, 0]]),
  roll: keys([[3.1, REST], [3.9, 40], [4.1, 40], [4.7, 55], [5.1, 55], [5.8, 235], [6.05, 235], [6.4, 360 + REST]]),
  mIn: keys([[3, 0], [3.1, -430], [7.28, -430], [7.6, 0]]), dIn: keys([[3, 0], [3.1, -260], [7.32, -260], [7.62, 0]]), rivet: keys([[1.05, 1], [1.4, 1.8], [7.28, 1.8], [7.42, 1]]), shear: keys([[1.05, 1], [1.4, 1.8], [7.85, 1.8], [7.97, 1]]),
  air: keys([[0, 0], [0.7, 1], [1.02, 1], [1.4, 0], [2.74, 0], [2.98, 1], [3.05, 1], [3.4, 0], [7.05, 0], [7.35, 1], [8.05, 1], [8.45, 0]]), bay: keys([[0.15, 0], [0.8, 1], [1.02, 1], [1.4, 0], [7.2, 0], [7.5, 1], [8.05, 1], [8.45, 0]]),
  marks: keys([[8.68, 1.7], [8.95, 1], [9.05, 1], [9.25, 1.7]]), base: keys([[9.1, 0], [9.4, -2800]]), pad: keys([[9.3, -2800], [9.65, 0], [10.08, 0], [10.36, -5200]]),
  spin: keys([[9.1, 0], [9.62, -90], [10.1, -90], [10.5, -36]]), rise: keys([[9.78, 0], [10, 430], [10.5, 0]]),
  fire: keys([[9.76, 0], [9.9, 1], [10.06, 1], [10.2, 0]]), night: keys([[9.45, 0], [9.75, 0.8], [10.1, 0.8], [10.42, 0]]), sky: keys([[10.1, 0], [10.42, 1]]),
  f1: keys([[10.46, 0], [11, 1]]), d1: keys([[10.52, 0], [10.96, 1]]), f2: keys([[11.3, 0], [12, 1]]), d2: keys([[11.36, 0], [11.92, 1]]), flow: keys([[4.6, 0], [4.9, 1], [6.05, 1], [6.3, 0]]),
};
let view = "wide";
// centre, width and height to show, turn, tilt
const CAMS = {
  wide: [[-985, -80, 0, 2200, 560, 26, 19], [-985, -40, 0, 2150, 420, 21, 27], [-1010, 90, 0, 2760, 560, 20, 22], [-55, 118, 0, 640, 450, 38, 27], [-905, 150, 0, 850, 210, 27, 27], [-722, 160, 0, 236, 112, 7, 31], [-722, 160, 0, 236, 112, 7, 31], [-876, 150, 0, 330, 160, 30, 20], [-1010, -20, 0, 1420, 260, 20, 28], [-985, -80, 0, 2160, 560, 12, 17], [-1000, -640, 0, 900, 1230, 28, 5], [-940, -60, 0, 2300, 2080, 6, 5], [-960, 210, 0, 2300, 2560, 6, 4]],
  tall: [[-1000, -80, 0, 1560, 900, 50, 29], [-1000, -60, 0, 1500, 900, 48, 32], [-1010, 60, 0, 1980, 900, 50, 30], [-60, 118, 0, 500, 540, 44, 27], [-905, 150, 0, 640, 300, 44, 29], [-722, 160, 0, 208, 150, 7, 31], [-722, 160, 0, 208, 150, 7, 31], [-876, 150, 0, 255, 200, 34, 21], [-1010, -20, 0, 980, 500, 45, 32], [-1000, -80, 0, 1600, 900, 44, 27], [-1000, -560, 0, 700, 1400, 28, 5], [-940, -60, 0, 2060, 2080, 6, 5], [-960, 210, 0, 2060, 2560, 6, 4]],
};
const camAt = (t) => { const L = CAMS[view], i = clamp(Math.floor(t), 0, LAST - 1), k0 = t - i, u = ease(i === 2 ? k0 * 1.5 : k0), bump = i === 2 ? Math.sin(Math.PI * ease(k0)) : 0; return L[i].map((v, k) => (k === 0 ? 560 : 0) * bump + (k === 3 || k === 4 ? Math.exp(Math.log(v) + (Math.log(L[i + 1][k]) - Math.log(v)) * u) : v + (L[i + 1][k] - v) * u)); };

// ---- renderer ----
let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); } catch { $("#nogl").hidden = false; throw new Error("no WebGL"); }
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; THREE.ColorManagement.enabled = false;
for (const p of parts) { const h = p.color.getHex(THREE.LinearSRGBColorSpace); p.rgb = [p.color.r, p.color.g, p.color.b]; }
const scene = new THREE.Scene(); scene.add(root);
const FAR = 6400, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, FAR), sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000), lightDir = new THREE.Vector3(-260, 800, 430).normalize();
function aimSun(x, y, z, r) { sun.position.set(x, y, z).addScaledVector(lightDir, 3000); sun.lookAt(x, y, z); sun.left = sun.bottom = -r; sun.right = sun.top = r; sun.updateProjectionMatrix(); sun.updateMatrixWorld(); shared.uSun.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse); shared.uBias.value = clamp(r * 0.005, 0.7, 13) / 6000; }
const shared = { uSun: { value: new THREE.Matrix4() }, uBias: { value: 0.001 }, uFireP: { value: new THREE.Vector3() }, uFlow: { value: 0 }, uShadow: { value: null }, uL: { value: lightDir }, uFire: { value: 0 }, uFlick: { value: 1 }, uNight: { value: 0 }, uTime: { value: 0 } };
const CUTV = `uniform float uFrom,uSweep;uniform bool uCap;uniform vec3 uSlide;out vec3 vL,vN,vW,vM;
void main(){vec3 p=position,n=normal;if(uCap){float a=uFrom+position.z*uSweep;p=vec3(position.x,position.y*cos(a),position.y*sin(a));float s=position.z<.5?1.:-1.;n=s*vec3(0.,-sin(a),cos(a));}
vL=p;vM=n;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;`;
const DISC = `uniform float uFrom,uSweep;uniform bool uCap;in vec3 vL,vN,vW,vM;uniform vec4 uSlot;uniform vec3 uHole[5];uniform int uHoles;void cutaway(){float aa=atan(vL.z,vL.y),rr=length(vL.yz);if(!uCap){if(uSweep>.002&&mod(aa-uFrom,6.2831853)<uSweep)discard;}if(uSlot.z>0.&&vL.x>uSlot.x&&vL.x<uSlot.y&&rr>uSlot.w){float q=mod(aa+.7853982,1.5707963)-.7853982;if(abs(sin(q))*rr<uSlot.z)discard;}for(int i=0;i<uHoles;i++){vec3 h=uHole[i];float d=mod(aa-h.y+3.1415927,6.2831853)-3.1415927;if(length(vec2(vL.x-h.x,d*50.))<h.z)discard;}}`;
const VERT = `out vec4 vS;out vec2 vU;uniform mat4 uSun;${CUTV}vS=uSun*w;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec4 vS;in vec2 vU;uniform vec3 uCol,uL,uAx,uFireP;uniform float uId,uLit,uFire,uFlick,uNight,uTime,uBias,uFlow;uniform int uKind;uniform sampler2D uShadow,uMap;${DISC}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float d=fwidth(x);return 1.-smoothstep(w,w+d*1.4,abs(fract(x-.5)-.5));}
float sh(){vec3 p=vS.xyz/vS.w*.5+.5;if(any(lessThan(p,vec3(0)))||any(greaterThan(p,vec3(1))))return 1.;float s=0.;vec2 t=1./vec2(textureSize(uShadow,0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(p.z-uBias,texture(uShadow,p.xy+vec2(i,j)*t*1.3).r);return s/9.;}
void main(){cutaway();vec3 n=normalize(vN);if(!gl_FrontFacing&&!uCap)n=-n;vec3 c=uCol;float r=length(vL.yz),a=atan(vL.z,vL.y);
bool rim=abs(vN.x)<.5;
if(uKind==1){float along=dot(vL,uAx);bool edge=uCap||abs(dot(normalize(vM),uAx))<.5;if(edge){float ly=floor(along/6.35*5.+.01),aw=fwidth(along)*.8;c*=mix(mix(1.,.80,mod(ly,2.)),.9,smoothstep(.5,1.3,aw));}else{vec2 g=uAx.x>.5?vL.yz:(uAx.y>.5?vL.zx:vL.yx);g=vec2(g.x*.55,g.y*.045);float w=ns(g*2.+ns(g)*2.);c*=.955+.07*w;c*=1.-.07*ln(g.x*.3+w*.8,.03);}}
if(uKind==2){if(uCap){c*=1.-.16*step(.5,fract(r*1.6));}else{float s=ln(vL.x/62.+a/6.2831853,.004);c*=1.-.2*s;c*=.975+.05*ns(vec2(vL.x*.5,a*30.));}}
if(uKind==4){if(uCap){c=mix(c,vec3(.80,.66,.48),step(r,50.35));}else{float u=vL.x*.36,v=a*18.;float w=step(.5,fract((floor(u)+floor(v))*.5)),fd=1.-smoothstep(.35,.9,fwidth(u));c*=mix(.985,.972+.034*w,fd);c*=1.-.05*fd*max(ln(u,.06),ln(v,.06));}}
if(uKind==11){vec2 g=vL.xy*.5+vL.z*.31;c*=.97+.05*ns(g*1.7);}
if(uKind==9){c*=texture(uMap,vU).rgb;}
float nl=dot(n,uL),s=nl>0.?sh():0.;float k=max(nl,0.)*mix(.22,1.,s);float sky=.5+.5*n.y;
float t=.40+.16*sky+.60*k;float q=floor(t*7.)/7.+smoothstep(.35,.65,fract(t*7.))/7.;t=mix(t,q,.55);
if(uKind==3){float m=dot(n,normalize(vec3(.25,.75,.6)));t=t*.72+.30*smoothstep(.55,.95,m)+.12*smoothstep(.1,.0,abs(m-.15));}
vec3 lit=c*t*vec3(1.,.995,.98);
vec3 dark=c*(.055+.085*sky+.05*max(nl,0.))*vec3(.62,.78,1.15);
vec3 F=uFireP-vW;float fd=length(F);float fl=uFire*uFlick*max(dot(n,F/fd)*.8+.2,0.)*3.6/(1.+fd*fd/62000.);dark+=c*fl*vec3(1.,.66,.34);
vec3 col=mix(lit,dark,uNight);
if(uKind==10&&uFlow>0.){float w=fract(vU.x/26.-uTime*1.5);col=mix(col,vec3(1.,.97,.80),uFlow*exp(-pow((w-.5)*11.,2.))*.8);}
if(uKind==14)col=uCol*(1.05+.25*sin(uTime*5.));
col=mix(col,col*1.05+vec3(.05,.045,.03),uLit*.6*(1.-uNight*.5));
oC=vec4(col,uLit);oG=vec4(n*.5+.5,uId/255.);}`;
const DEPTHV = `${CUTV}gl_Position=projectionMatrix*viewMatrix*w;}`, DEPTHF = `precision highp float;${DISC}out vec4 o;void main(){cutaway();o=vec4(1.);}`;
const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); white.needsUpdate = true;
const mats = [];
for (const p of parts) for (const m of p.meshes) {
  const cap = !!m.userData.cap, own = { uFrom: { value: p.cut ? rad(p.cut.from) : 0 }, uSweep: { value: 0 }, uCap: { value: cap }, uSlot: { value: new THREE.Vector4(...(p.slot ?? [0, 0, 0, 0])) }, uHole: { value: Array.from({ length: 5 }, (_, i) => new THREE.Vector3(...(p.holes?.[i] ? [p.holes[i][0], rad(p.holes[i][1]), p.holes[i][2]] : [0, 0, 0]))) }, uHoles: { value: p.holes?.length ?? 0 } };
  p.u ??= { uCol: { value: new THREE.Vector3(...p.rgb) }, uId: { value: p.id }, uLit: { value: 0 }, uKind: { value: p.kind }, uAx: { value: new THREE.Vector3(...p.axis) }, uMap: { value: p.map ?? white } };
  const opt = { glslVersion: THREE.GLSL3, side: cap || p.twoSided ? THREE.DoubleSide : THREE.FrontSide };
  m.material = new THREE.ShaderMaterial({ ...opt, vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, ...p.u, ...own } });
  m.userData.main = m.material; m.userData.depth = new THREE.ShaderMaterial({ ...opt, side: THREE.DoubleSide, vertexShader: DEPTHV, fragmentShader: DEPTHF, uniforms: own }); m.userData.own = own; mats.push(m);
}
const shadow = new THREE.WebGLRenderTarget(2560, 2560, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); shadow.depthTexture = new THREE.DepthTexture(2560, 2560, THREE.UnsignedIntType); shared.uShadow.value = shadow.depthTexture;
let gb, ink;
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
const QV = `out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const inkMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tG: { value: null }, tD: { value: null }, uPx: { value: 1 }, uUnit: { value: 1 }, uMm: { value: 1 }, uNight: shared.uNight, uBg: { value: new THREE.Vector3() }, uBg2: { value: new THREE.Vector3() }, uHot: { value: 0 }, uAsp: { value: 1 }, uGlow: { value: new THREE.Vector2(0.5, 0.5) }, uFire: shared.uFire, uFlick: shared.uFlick }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D tC,tG,tD;uniform float uPx,uUnit,uMm,uNight,uHot,uAsp,uFire,uFlick;uniform vec3 uBg,uBg2;uniform vec2 uGlow;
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
const outMat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: QV, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uS: { value: 1 } }, fragmentShader: `precision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float uS;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 p=.5/vec2(textureSize(t,0))*uS;vec3 c=(texture(t,v+p*vec2(.5,.5)).rgb+texture(t,v+p*vec2(-.5,.5)).rgb+texture(t,v+p*vec2(.5,-.5)).rgb+texture(t,v+p*vec2(-.5,-.5)).rgb)*.25;o=vec4(c+(h(gl_FragCoord.xy)-.5)/255.,1.);}` });
// flame: one sheet on the motor's axis, turned to face the camera, tested against the real depth
const flame = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { tD: { value: null }, uV: { value: new THREE.Vector3() }, uO: { value: new THREE.Vector3() }, uX: { value: new THREE.Vector3(1, 0, 0) }, uTime: shared.uTime, uFire: shared.uFire, uFlick: shared.uFlick },
  vertexShader: `uniform vec3 uV,uO,uX;out vec2 q;out float vz;void main(){q=vec2(uv.x*330.,(uv.y-.5)*130.);vec3 s=normalize(cross(uV,uX));vec3 p=uO+(uX*q.x+s*q.y)*2.3;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vz=gl_Position.z*.5+.5;}`,
  fragmentShader: `precision highp float;in vec2 q;in float vz;out vec4 o;uniform sampler2D tD;uniform float uTime,uFire,uFlick;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.)*.3+n2(p*4.3+7.)*.15;}
void main(){float z=texelFetch(tD,ivec2(gl_FragCoord.xy),0).r;if(z<vz-.0004)discard;float L=235.*uFire*(.94+.06*uFlick),x=q.x/L,y=q.y;float t=uTime;
float wob=(fb(vec2(q.x*.022-t*5.2,y*.05+t*.4))-.5);float w=mix(6.4,19.,smoothstep(0.,.55,x))*(1.-.35*smoothstep(.5,1.,x));y+=wob*22.*smoothstep(.04,.8,x);float r=abs(y)/max(w,.5);
float end=1.-smoothstep(.45,1.,x+wob*.5);float core=exp(-pow(r*2.3,2.))*(1.-smoothstep(.18,.62,x));float body=exp(-pow(r*1.15,2.))*end*(.7+.6*fb(vec2(q.x*.04-t*7.,y*.09)));
float dia=0.;for(int i=0;i<4;i++){float c=13.+float(i)*21.;float a=1.-abs(q.x-c)/8.5;dia+=max(a,0.)*exp(-pow(q.y/(4.6*max(a,.15)),2.))*(1.-float(i)*.2);}
float halo=exp(-pow(abs(q.y)/34.,2.))*(1.-smoothstep(.2,1.25,x))*.22;
vec3 c=vec3(1.,.96,.84)*core*1.35+vec3(1.,.72,.34)*body*1.05+vec3(1.,.98,.92)*dia*.75+vec3(1.,.42,.14)*halo;
float edge=smoothstep(65.,50.,abs(q.y))*smoothstep(330.,300.,q.x)*smoothstep(0.,3.,q.x);o=vec4(c*uFire*uFlick*edge,1.);}` })); flame.frustumCulled = false;
const fs = new THREE.Scene(); fs.add(flame);
// a puff of smoke where a charge goes off
const puffs = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { uP: { value: new THREE.Vector3() }, uR: { value: 1 }, uA: { value: 0 }, uK: { value: 0 }, uT: { value: new THREE.Vector3(1, 1, 1) }, uAsp: { value: new THREE.Vector2(1, 1) } }, vertexShader: `uniform vec3 uP;uniform float uR;uniform vec2 uAsp;out vec2 q;void main(){q=position.xy;vec4 c=projectionMatrix*viewMatrix*vec4(uP,1.);gl_Position=c+vec4(q*uR*uAsp,0.,0.);}`, fragmentShader: `precision highp float;in vec2 q;out vec4 o;uniform float uA,uK;uniform vec3 uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float r=length(q),w=n(q*2.4+uK*1.7)*.6+n(q*5.1-uK)*.4;float a=smoothstep(1.,.25,r+w*.55-.18)*smoothstep(1.,.8,r)*uA;vec3 c=mix(vec3(1.,.72,.32),mix(vec3(.62,.63,.66),vec3(.93),w),smoothstep(0.,.35,uK));o=vec4(c*uT,a*.85);}` })); m.frustumCulled = false; fs.add(m); return m; });


// ---- layout ----
let W = 1, H = 1, dpr = 1, ss = 1.5, low = 1.5, dirty = true, shadowDirty = true;
function size() {
  const b = stage.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); view = W / H > 1.25 ? "wide" : "tall"; dpr = Math.min(devicePixelRatio || 1, 2);
  R.setPixelRatio(dpr); R.setSize(W, H, false); const w = Math.round(W * dpr * ss), h = Math.round(H * dpr * ss);
  gb?.dispose(); ink?.dispose(); gb = new THREE.WebGLRenderTarget(w, h, { count: 2, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); gb.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  ink = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); leads.setAttribute("viewBox", `0 0 ${W} ${H}`); dirty = true;
}
// ---- state ----
let t = 0, target = 0, playing = false, dy = 0, dp = 0, zoom = 1, open = 1, openTo = 1, time = 0, hover = null, picked = null, from = 0, rate = 1, dwell = 0;
const bright = () => 0;
const now = {};
for (const s of STEPS) for (const p of s.pins ?? []) if (p.cp) { p.x = X.TIP + (p.cp === 1 ? CP.mm : CP.limit * 25.4); p.text = p.cp === 1 ? `Red: air pushes here, ${CP.in.toFixed(1)} in` : `Green: balance at ${CP.limit.toFixed(1)} in or less`; }
const V3 = new THREE.Vector3(), tmp = new THREE.Vector3();
const BG = { day: [0.985, 0.985, 0.99], day2: [0.885, 0.892, 0.905], dusk: [0.125, 0.135, 0.15], dusk2: [0.07, 0.075, 0.088], night: [0.05, 0.057, 0.074], night2: [0.02, 0.023, 0.034], sky: [0.90, 0.945, 0.97], sky2: [0.70, 0.81, 0.89], air: [0.13, 0.18, 0.235], air2: [0.06, 0.09, 0.13] };
const mix3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const P2 = (x, y = 0, z = 0) => new THREE.Vector3(x, y, z), rot = (x, y, d) => [x * Math.cos(rad(d)) - y * Math.sin(rad(d)), x * Math.sin(rad(d)) + y * Math.cos(rad(d))], mixv = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const put = (g, ref, [x, y, a]) => { const [u, v] = rot(ref, 0, a); g.rotation.z = rad(a); g.position.set(x - u, y - v, 0); };
const AREF = X.BO, MREF = X.C1, NREF = X.PO, K1 = P2(0), K2 = P2(0), E = [P2(0), P2(0), P2(0), P2(0)], up3 = P2(0), Z3 = P2(0, 0, 1), A3 = P2(0);
// where each piece hangs once the chutes are out: [x, y, turn]
const HANG1 = { aft: [-1290, -90, -128], mid: [-700, -60, -232] }, HANG2 = { aft: [-1500, -470, -138], mid: [-1190, -330, -112], nose: [-420, 230, -262] };
// folded up when its ends are close, a hanging curve when they are far apart
function cord(c, a, k, b, axis, packed, loose) {
  const n = c.pts.length, h = Math.floor(n * 0.62), d = a.distanceTo(k), f = clamp(1 - d / 640), amp = 27 * f; A3.crossVectors(Z3, axis);
  for (let i = 0; i < n; i++) { const p = c.pts[i]; if (i <= h) { const s = i / h, e = Math.min(1, s * 7, (1 - s) * 7); p.lerpVectors(a, k, s); p.addScaledVector(A3, amp * e * Math.sin(s * 44)); p.z += amp * 0.7 * e * Math.cos(s * 31); p.y -= loose * d * 0.4 * s * (1 - s); p.addScaledVector(A3, loose * 16 * e * Math.sin(s * 19 + 1)); } else { const s = (i - h) / (n - 1 - h), e = Math.min(1, s * 6, (1 - s) * 6), g = packed * 44.5 * e; p.lerpVectors(k, b, s); p.addScaledVector(A3, -g * 0.94); p.z -= g * 0.34; p.y -= loose * k.distanceTo(b) * 0.4 * s * (1 - s); } }
  sweep(c.pts, 3.2 * clamp(unit * 0.55, 1, 1.9), 8, c.geo);
}
function pose() {
  for (const k in TRACK) now[k] = TRACK[k](t);
  const sway = still.matches ? 0 : Math.sin(time * 1.1), th = now.spin, lift = now.lift + now.rise;
  const rigid = (ref) => { const [x, y] = rot(ref + 1000, 0, th); return [x - 1000, y + lift, th]; }, swing = (p, a) => [p[0], p[1], p[2] + a];
  G.pay.position.x = now.pay;
  let aft = mixv(rigid(AREF + now.aft), swing(HANG1.aft, 2.2 * sway), now.f1), mid = mixv(rigid(MREF), swing(HANG1.mid, -2.6 * sway), now.f1);
  aft = mixv(aft, swing(HANG2.aft, 2 * sway), now.f2); mid = mixv(mid, swing(HANG2.mid, 1.4 * sway), now.f2); put(G.aft, AREF, aft); put(G.mid, MREF, mid);
  const [nx, ny] = rot(NREF - MREF + now.nose, 0, mid[2]), nose = mixv([mid[0] + nx, mid[1] + ny, mid[2]], swing(HANG2.nose, 3 * sway), now.f2); put(G.nose, NREF, nose);
  G.motor.position.x = now.motor; G.motor.visible = t < 2.19 || t > 8.3; G.mount.position.x = now.mount; for (let i = 0; i < 4; i++) G["fin" + i].position.y = now.fins;
  const glued = t < 2.02 || t > 2.72; for (const p of parts) if (p.glue) for (const m of p.meshes) m.userData.off = !glued;
  G.core.rotation.x = rad(now.roll); G.wing.position.x = now.wing; G.fwdBH.position.x = now.fwd; G.coup.position.x = now.coup; G.rack.position.x = now.rack;
  G.rivet.scale.set(1, now.rivet, now.rivet); G.shear.scale.set(1, now.shear, now.shear); G.shear.visible = t < 11.38; G.marks.visible = now.marks < 1.69; G.marks.scale.set(1, now.marks, now.marks); G.marks.position.y = now.lift;
  G.base.position.y = now.base; G.base.visible = now.base > -2700; G.pad.position.y = now.pad; G.pad.visible = now.pad > -2700; root.updateMatrixWorld(true);
  // chutes and cords live in the world, tied to whatever they are clipped to
  const show = t < 2.12 || t > 7.3; G.soft.visible = show;
  if (show) {
    K1.copy(G.aft.localToWorld(P2(X.drogue[1] + 12 + now.dIn))); K2.copy(G.mid.localToWorld(P2(X.main[1] + 12 + now.pay + now.mIn)));
    put(G.dPack, 0, [...G.aft.localToWorld(P2(X.drogue[0] + now.dIn)).toArray().slice(0, 2), aft[2]]); put(G.mPack, 0, [...G.mid.localToWorld(P2(X.main[0] + now.pay + now.mIn)).toArray().slice(0, 2), mid[2]]);
    const q1 = mixv([-1010 + 18 * sway, 230, 0], [-1560 + 20 * sway, -250, 0], now.f2); K1.lerp(up3.set(...q1), now.f1); K2.lerp(up3.set(-880 + 14 * sway, 480, 0), now.f2);
    for (const [g, d, k, a] of [["dOpen", now.d1, K1, now.f2 * 46 - 3 * sway + (1 - now.d1) * 50], ["mOpen", now.d2, K2, -2.4 * sway - (1 - now.d2) * 40]]) { G[g].visible = d > 0.03; G[g].position.copy(k); G[g].rotation.z = rad(a); const o = ease(clamp(d * 1.25 - 0.25)); G[g].scale.set(0.12 + 0.88 * o, 0.25 + 0.75 * clamp(d * 1.5), 0.12 + 0.88 * o); }
    G.dPack.visible = now.d1 < 0.12; G.mPack.visible = now.d2 < 0.12;
    G.mount.localToWorld(E[0].set(X.ringEye - 5, ...at(200))); G.rack.localToWorld(E[1].set(X.eyeA - 3, 0, 0)); G.fwdBH.localToWorld(E[2].set(X.eyeF + 3, 0, 0)); G.nose.localToWorld(E[3].set(X.PO + 57.15 + 17, 0, 0));
    const ax = (g) => P2(...rot(1, 0, g)); cord(cords.a, E[0], K1, E[1], ax(aft[2]), G.dPack.visible ? 1 : 0, now.f1); cord(cords.b, E[2], K2, E[3], ax(mid[2]), G.mPack.visible ? 1 : 0, now.f2);
    for (const [g, k, a] of [["linkD", K1, aft[2] - 90], ["linkM", K2, mid[2] - 90]]) { G[g].position.copy(k); G[g].rotation.z = rad(a); G[g].scale.setScalar(clamp(unit * 0.5, 1, 2)); }
    for (const [g, d, c, i, a] of [["clothD", now.d1, cords.a, 122, 12], ["clothM", now.d2, cords.b, 118, -14]]) { G[g].visible = d > 0.3; G[g].position.copy(c.pts[i]); G[g].rotation.set(0.1 * sway, 0.5, rad(a + 5 * sway)); G[g].scale.setScalar(clamp((d - 0.3) * 2)); }
  }
  for (const p of parts) for (const m of p.meshes) { let on = !m.userData.off; if (p.cut) { const sw = rad(p.cut.sweep) * (p.cut.key === "air" ? now.air : now.bay) * open; m.userData.own.uSweep.value = sw; if (m.userData.cap) on = on && sw > 0.004; } m.visible = on; }
  const lit = new Set(STEPS[clamp(Math.round(t), 0, LAST)].lit ?? []), pick = picked ?? hover; for (const p of parts) p.u.uLit.value = pick ? (p.name === pick ? 1 : 0) : lit.has(p.name) ? 1 : 0;
  shared.uFire.value = now.fire; shared.uFlow.value = now.flow; const N = now.night; shared.uNight.value = N;
  const dk = bright(), a = mix3(dk ? BG.dusk : BG.day, dk ? BG.air : BG.sky, now.sky), b = mix3(dk ? BG.dusk2 : BG.day2, dk ? BG.air2 : BG.sky2, now.sky); inkMat.uniforms.uBg.value.set(...mix3(a, BG.night, clamp(N * 1.25))); inkMat.uniforms.uBg2.value.set(...mix3(b, BG.night2, clamp(N * 1.25)));
  root.updateMatrixWorld(true); G.motor.localToWorld(tmp.set(X.end - 6, 0, 0)); const f = flame.material.uniforms; f.uO.value.copy(tmp); G.motor.localToWorld(f.uX.value.set(X.end + 1, 0, 0)).sub(G.motor.localToWorld(P2(X.end))).normalize(); shared.uFireP.value.copy(tmp).addScaledVector(f.uX.value, 130);
  for (const [i, t0, g, x] of [[0, 10.5, G.aft, X.BO + 10], [1, 11.34, G.mid, X.PO - 10]]) { const k = (t - t0) / 0.42, u = puffs[i].material.uniforms; puffs[i].visible = k > 0 && k < 1; if (puffs[i].visible) { g.localToWorld(u.uP.value.set(x, 0, 0)); u.uR.value = 90 + 300 * Math.sqrt(k); u.uA.value = Math.min(1, k * 8) * (1 - k) ** 1.4; u.uK.value = k; } }
  [[-1290, 330, 0.9], [-730, 360, 0.95], [-1010, 260, 1]].forEach(([x, r, k], i) => { const p = puffs[2 + i], u = p.material.uniforms, a = clamp((t - 9.8) / 0.16) * clamp((10.3 - t) / 0.16); p.visible = a > 0.01; u.uP.value.set(x, -1225 + r * 0.32 + G.pad.position.y, 90); u.uR.value = r * (0.6 + 0.4 * a) * (1 + 0.03 * Math.sin(time * 1.3 + i)); u.uA.value = a * 0.85; u.uK.value = 1 + i * 3 + time * 0.35; u.uT.value.set(i === 2 ? 0.95 : 0.62, i === 2 ? 0.66 : 0.46, i === 2 ? 0.42 : 0.38); });
}
let unit = 1;
function aim() {
  const [x, y, z, w, h, yaw, tilt] = camAt(t), a = rad(clamp(yaw + dy, -400, 400)), p = rad(clamp(tilt + dp, -12, 84)); unit = Math.max(w / W, h / (H * 0.8)) / zoom;
  V3.set(Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)); cam.position.set(x, y, z).addScaledVector(V3, 3000); cam.up.set(0, 1, 0); cam.lookAt(x, y, z);
  cam.left = (-W / 2) * unit; cam.right = (W / 2) * unit; cam.top = (H / 2) * unit; cam.bottom = (-H / 2) * unit; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); aimSun(x, y, z, clamp(Math.hypot(W, H) * unit * 0.6 + 60, 160, 2600));
}
function draw() {
  aim(); pose(); shared.uTime.value = time; shared.uFlick.value = 0.93 + 0.07 * Math.sin(time * 31) * Math.sin(time * 17.3 + 1);
  for (const m of mats) m.material = m.userData.depth; R.setRenderTarget(shadow); R.clear(); R.render(scene, sun);
  for (const m of mats) m.material = m.userData.main; R.setRenderTarget(gb); R.setClearColor(0, 0); R.clear(); R.render(scene, cam);
  const u = inkMat.uniforms; u.tC.value = gb.textures[0]; u.tG.value = gb.textures[1]; u.tD.value = gb.depthTexture; u.uPx.value = Math.max(1, Math.round(dpr * ss * 0.55)); u.uUnit.value = 1 / (H * unit); u.uMm.value = clamp(unit * 1.5, 0.35, 8); u.uAsp.value = W / H; tmp.copy(shared.uFireP.value).project(cam); u.uGlow.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
  quad.material = inkMat; R.setRenderTarget(ink); R.render(qs, qc);
  if (now.fire > 0.01) { flame.material.uniforms.tD.value = gb.depthTexture; flame.material.uniforms.uV.value.copy(V3); }
  if (now.fire > 0.01 || puffs.some((p) => p.visible)) { flame.visible = now.fire > 0.01; for (const p of puffs) p.material.uniforms.uAsp.value.set(2 / (W * unit), 2 / (H * unit)); R.render(fs, cam); }
  quad.material = outMat; outMat.uniforms.t.value = ink.texture; outMat.uniforms.uS.value = ss; R.setRenderTarget(null); R.render(qs, qc); label();
}
// ---- pins: a dot on the part, a line, and its name ----
let pinStep = -1, pinEls = [];
function where(p) { const g = G[p.on]; const v = new THREE.Vector3(p.x, p.r * Math.cos(rad(p.a)), p.r * Math.sin(rad(p.a))); return g.localToWorld(v).project(cam); }
function label() {
  const i = Math.round(t), show = Math.abs(t - i) < 0.015 && Math.abs(dy) < 55 && Math.abs(dp) < 40 && (open > 0.5 || i === 0);
  if (show && i !== pinStep) { pinStep = i; pins.replaceChildren(); leads.replaceChildren(); pinEls = (STEPS[i].pins ?? []).map((p) => { const b = document.createElement("span"); b.textContent = p.text; pins.append(b); const l = document.createElementNS("http://www.w3.org/2000/svg", "path"), d = document.createElementNS("http://www.w3.org/2000/svg", "circle"); d.setAttribute("r", 3.2); leads.append(l, d); return { p, b, l, d }; }); }
  stage.dataset.pins = show ? "on" : "off"; stage.dataset.night = now.night > 0.5 || bright() ? "yes" : "no"; if (!show) return;
  for (const { p, b, l, d } of pinEls) {
    const v = where(p), x = (v.x * 0.5 + 0.5) * W, y = (0.5 - v.y * 0.5) * H, off = view === "tall" && p.tall ? p.tall : p.to, w = b.offsetWidth, h = b.offsetHeight;
    const cx = clamp(x + off[0] * W, 10 + w / 2, W - 10 - w / 2), cy = clamp(y + off[1] * H, 40 + h / 2, H - 34 - h / 2);
    b.style.transform = `translate(${(cx - w / 2).toFixed(1)}px,${(cy - h / 2).toFixed(1)}px)`; const ey = cy + (y > cy ? h / 2 : -h / 2);
    l.setAttribute("d", `M${x.toFixed(1)} ${y.toFixed(1)}L${clamp(x, cx - w / 2 + 8, cx + w / 2 - 8).toFixed(1)} ${ey.toFixed(1)}`); d.setAttribute("cx", x.toFixed(1)); d.setAttribute("cy", y.toFixed(1));
  }
}
// ---- words ----
const list = $("#steps"), title = $("#sTitle"), body = $("#sBody"), tip = $("#sTip"), readout = $("[data-readout]"), play = $("#play"), scrub = $("#scrub"); let shown = -1;
STEPS.forEach((s, i) => { const b = document.createElement("button"); b.type = "button"; b.id = "step-" + i; b.innerHTML = `<i></i><span></span>`; b.querySelector("span").textContent = s.tab; b.onclick = () => go(i); list.append(b); });
const inch = (mm) => `${(mm / 25.4).toFixed(1)} in`;
function words() {
  const i = clamp(Math.round(playing || target !== t ? target : t), 0, LAST);
  if (i !== shown) { shown = i; const s = STEPS[i]; title.textContent = s.title; body.textContent = s.body; tip.textContent = s.tip ?? ""; tip.hidden = !s.tip; list.querySelectorAll("button").forEach((b, k) => { b.setAttribute("aria-current", k === i ? "step" : "false"); b.dataset.done = k < i; }); const c = list.children[i]; list.scrollTo({ left: c.offsetLeft - list.clientWidth / 2 + c.offsetWidth / 2, behavior: still.matches ? "auto" : "smooth" }); $("#prev").disabled = i === 0; $("#next").disabled = i === LAST; }
  list.querySelectorAll("i").forEach((e, k) => e.style.setProperty("--f", clamp(t - k + 1)));
  scrub.value = t; const name = picked ?? hover;
  readout.textContent = name ?? STEPS[i].read ?? "Drag to turn. Tap a part.";
}
// ---- clock ----
let raf = 0, last = 0, seen = true, slow = 0, quick = 0;
const SPEED = 0.62, SLOW = [1.1, 1.3, 3, 2, 1.2, 1.4, 2, 3, 1.7, 3, 2.2, 2.2]; // how much longer than a quick move each step takes
function tick(ms) {
  raf = 0; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); const gap = ms - last; last = ms; let more = false;
  if (t !== target) { const d = target - t, far = Math.abs(target - from), v = (dt * SPEED * Math.max(1, far * 0.8)) / (far > 1.01 ? 1 : SLOW[clamp(Math.floor(d > 0 ? t : t - 1e-6), 0, LAST - 1)]); t = Math.abs(d) <= v ? target : t + Math.sign(d) * v; more = true; dwell = 0; if (!drag) { const k = Math.exp(-dt * 3.2); dy *= k; dp *= k; zoom += (1 - zoom) * (1 - k); } }
  else if (playing) { dwell += dt; more = true; if (dwell > (target < LAST ? 2.4 : 3.6)) { if (target < LAST) { from = t; target = Math.round(target) + 1; } else again(); } }
  if (Math.abs(openTo - open) > 0.001) { open += (openTo - open) * (1 - Math.exp(-dt * 6)); more = true; } else open = openTo;
  if (now.fire > 0.01 || now.flow > 0.01 || t > 10.2) { if (!still.matches) { time += dt; more = true; } }
  const want = more || drag ? low : 1.5; if (ss !== want) { ss = want; size(); } // soft while moving on a slow machine, sharp again at rest
  if (more || dirty) { dirty = false; draw(); words(); if (more && gap < 400) { slow = gap > 45 ? slow + 1 : 0; if (slow > 14 && low > 0.8) { low = Math.max(0.75, low - 0.35); slow = 0; } } }
  if (more && seen) raf = requestAnimationFrame(tick);
}
const wake = () => { dirty = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
let fading = 0;
function again() { if (fading) return; stage.classList.add("m3-fade"); fading = setTimeout(() => { fading = 0; stage.classList.remove("m3-fade"); if (!playing) return; from = t = 0; target = 0; dwell = 1; wake(); }, 350); }
function setPlay(on) { playing = on; play.textContent = on ? "Pause" : still.matches ? "Next" : "Play"; play.setAttribute("aria-pressed", on); }
function go(i) { setPlay(false); picked = null; from = t; target = clamp(i, 0, LAST); if (still.matches) t = target; words(); setPlay(false); wake(); }
play.onclick = () => { if (playing) { setPlay(false); target = t; } else { if (t >= LAST) { t = 0; } from = t; target = Math.min(LAST, Math.floor(t + 1.0001)); setPlay(true); if (still.matches) { t = target; setPlay(false); } } picked = null; wake(); };
$("#next").onclick = () => go(Math.min(LAST, Math.floor(target + 1.0001))); $("#prev").onclick = () => go(Math.max(0, Math.ceil(target - 1.0001)));
scrub.max = LAST; scrub.oninput = () => { setPlay(false); t = target = +scrub.value; wake(); };
const cutB = $("#cut"); cutB.onclick = () => { openTo = openTo ? 0 : 1; cutB.setAttribute("aria-pressed", openTo === 1); if (still.matches) open = openTo; wake(); };
$("#reset").onclick = () => { dy = dp = 0; zoom = 1; picked = null; wake(); };
$("#in").onclick = () => { zoom = Math.min(6, zoom * 1.3); wake(); }; $("#out").onclick = () => { zoom = Math.max(0.5, zoom / 1.3); wake(); };
// ---- hands: drag turns it, pinch or ctrl+wheel zooms, tap names a part ----
const shownUp = (g) => !g || (g.visible && shownUp(g.parent)), ray = new THREE.Raycaster(), pts = new Map(); let drag = null, pinch = 0;
function pick(e) {
  const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / W) * 2 - 1, 1 - ((e.clientY - b.top) / H) * 2), cam);
  const ms = mats.filter((m) => !m.userData.cap && m.visible && shownUp(m.parent)); for (const m of ms) m.material = m.userData.depth; const hits = ray.intersectObjects(ms, false); for (const m of ms) m.material = m.userData.main;
  for (const h of hits) { const HP = h.object.userData.part, L0 = h.object.worldToLocal(h.point.clone()); if (HP.holes?.some(([x, a, r]) => Math.hypot(L0.x - x, (((Math.atan2(L0.z, L0.y) - rad(a) + 9.42477) % 6.283185) - 3.14159) * 50) < r)) continue; const p = h.object.userData.part, s = h.object.userData.own.uSweep.value; if (h.face && h.face.normal.clone().transformDirection(h.object.matrixWorld).dot(ray.ray.direction) > 0) { if (!(s > 0)) continue; } if (s > 0.002) { const l = h.object.worldToLocal(h.point.clone()); let a = (Math.atan2(l.z, l.y) - rad(p.cut.from)) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; if (a < s) continue; } return p.pick ? p.name : null; }
  return null;
}
canvas.addEventListener("pointerdown", (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, dy, dp, moved: 0 }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) / zoom; } });
canvas.addEventListener("pointermove", (e) => {
  if (pts.has(e.pointerId)) { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; zoom = clamp(Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch, 0.5, 6); drag.moved = 99; wake(); return; }
    const x = e.clientX - drag.x, y = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(x, y)); if (drag.moved > 4 && (e.pointerType === "mouse" || drag.on || Math.abs(x) > Math.abs(y))) { drag.on = 1; if (playing) { setPlay(false); target = t; } dy = drag.dy - x * 0.32; dp = drag.dp + y * 0.28; wake(); } return; }
  if (e.pointerType === "mouse") { const h = t === target ? pick(e) : null; if (h !== hover) { hover = h; canvas.style.cursor = h ? "pointer" : "grab"; wake(); } }
});
const lift = (e) => { if (pts.delete(e.pointerId) && drag && drag.moved <= 4 && e.type === "pointerup") { const h = pick(e); picked = h && h !== picked ? h : null; hover = null; wake(); } if (!pts.size) { drag = null; wake(); } };
canvas.addEventListener("pointerup", lift); canvas.addEventListener("pointercancel", lift); canvas.addEventListener("pointerleave", () => { if (hover) { hover = null; wake(); } });
canvas.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom = clamp(zoom * Math.exp(-e.deltaY * 0.004), 0.5, 6); wake(); }, { passive: false });
canvas.addEventListener("keydown", (e) => { const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { dy += k[0]; dp += k[1]; e.preventDefault(); wake(); } });
new ResizeObserver(() => { size(); wake(); }).observe(stage); new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(stage);
let begun = false; new IntersectionObserver(([e]) => { if (e.isIntersecting && !begun && !still.matches) { begun = true; setTimeout(() => { if (t === 0 && !drag) { dwell = 0; setPlay(true); wake(); } }, 700); } }, { threshold: 0.35 }).observe(stage);
size(); setPlay(false); wake(); host.dataset.live = "yes"; stage.dataset.ready = "yes";
host.__m = { fits, CP, set: (v, o = {}) => { setPlay(false); t = target = v; dy = o.dy ?? 0; dp = o.dp ?? 0; zoom = o.zoom ?? 1; if (o.open !== undefined) open = openTo = o.open; if (o.time) time = o.time; dirty = true; draw(); words(); }, parts, state: () => ({ t, ss, W, H }) };
