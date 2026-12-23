import * as THREE from "./three.module.min.js";
import { root, parts, G, C, items, REV, TOP, BUZZ, fits } from "./bay-parts.js";
const host = document.querySelector('[data-model="bay"]'), $ = (s) => host.querySelector(s.replace(/^#/, ".m3-")) ?? document.createElement("button"), rad = (d) => (d * Math.PI) / 180, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
const still = matchMedia("(prefers-reduced-motion: reduce)");
const stage = $("#stage"), canvas = $("#view"), pins = $("#pins"), leads = $("#leads");

// ---- the story: one stop per step. Every value below is keyed to the same clock t, so scrubbing, playing and stepping agree. ----
const STEPS = [{"tab":"The goal","title":"The electronics bay","body":"One sled, two separate systems. The front records the flight and the back fires the parachutes.","pins":[{"on":"sled","p":[-10,12,0],"text":"Sled with the electronics","to":[-0.05,-0.24],"tall":[-0.18,0.27]},{"on":"tube","p":[-40,49,8],"text":"Bay tube","to":[-0.02,-0.17],"tall":[-0.06,-0.17]},{"on":"lidA","p":[106,40,10],"text":"Back lid","to":[0.05,-0.15],"tall":[-0.02,-0.17]}]},{"tab":"Lay it out","title":"Every part","body":"Two sensors, a Feather, an EasyMini, two batteries, two switches and the wiring.","pins":[{"on":"feather","p":[-22,14,-18],"text":"Feather","to":[-0.03,-0.18],"tall":[-0.02,-0.16]},{"on":"easy","p":[-25,-24,9],"text":"EasyMini","to":[-0.08,0.14],"tall":[-0.04,0.15]},{"on":"bmp","p":[-8,12,16],"text":"2 sensors","to":[0.02,-0.2],"tall":[0.03,-0.2]},{"on":"lipo","p":[36,9,-17],"text":"Logger battery","to":[0.03,-0.17],"tall":[0.04,-0.13]},{"on":"nine","p":[56,-20,11],"text":"9 V battery","to":[0.09,0.1],"tall":[0.04,0.15]},{"on":"slide","p":[0,-45,2],"text":"Slide switch","to":[0.02,-0.14],"tall":[-0.06,0.2]}]},{"tab":"The sled","title":"The sled","body":"Two cross pieces with holes, so the sled slides on the metal rods.","lit":["Wood glue"],"pins":[{"on":"wall1","p":[62,19,-20],"text":"Cross piece","to":[0.04,-0.2],"tall":[-0.08,-0.22]},{"on":"wall0","p":[-62,15,34],"text":"Rod hole","to":[-0.08,0.2],"tall":[0.04,0.24]}]},{"tab":"Front boards","title":"Data logger boards","body":"The Feather, a motion sensor and a pressure sensor, each on plastic posts.","pins":[{"on":"feather","p":[-22,9,-18],"text":"Feather: the brain","to":[-0.1,-0.27],"tall":[-0.04,-0.26]},{"on":"lsm","p":[-43,10,16],"text":"LSM6DSO32: motion","to":[-0.1,0.27],"tall":[0,0.27]},{"on":"bmp","p":[-8.5,10,16],"text":"BMP580: height","to":[0.05,0.27],"tall":[0.14,0.21]},{"on":"feather","p":[2,13,-18],"text":"USB port","to":[0.09,-0.2],"tall":[0.16,-0.2]}]},{"tab":"Sensor cables","title":"Sensor cables","body":"Two short cables chain the sensors to the Feather.","lit":["Sensor cable"],"pins":[{"on":"qt1","p":[7,20,7.6],"text":"Cable 1: Feather to BMP580","to":[0.08,-0.27],"tall":[0.12,-0.28]},{"on":"qt2","p":[-26,24,19],"text":"Cable 2: BMP580 to LSM6DSO32","to":[-0.02,0.27],"tall":[0,0.29]},{"on":"sd","p":[-49,11,-18],"text":"SD card","to":[-0.08,-0.18],"tall":[0.02,-0.24]}]},{"tab":"Logger power","title":"Logger power","body":"A small battery through a click switch, separate from the EasyMini.","pins":[{"on":"lipo","p":[40,9,-17],"text":"Battery","to":[0.06,-0.25],"tall":[-0.01,-0.17]},{"on":"click","p":[35,17,16],"text":"Click switch","to":[0.11,0.12],"tall":[0.1,0.24]},{"on":"click","p":[-10,7,33],"text":"Extra cable, tied up","to":[-0.06,0.2],"tall":[-0.08,0.22]},{"on":"wiresF","p":[-6.6,16,-3],"text":"Plugs in here","to":[-0.12,-0.28],"tall":[-0.14,-0.3]}]},{"tab":"Flip it over","title":"The other side","body":"The EasyMini and its 9 V battery, strapped down so they stay put at liftoff.","pins":[{"on":"easy","p":[-15,-21,9.5],"text":"EasyMini","to":[-0.06,-0.24],"tall":[-0.04,-0.26]},{"on":"nine","p":[56,-21,11],"text":"9 V battery","to":[0.08,-0.25],"tall":[-0.02,-0.17]},{"on":"snap","p":[26,-15,11],"text":"Snap","to":[0,0.26],"tall":[0.02,0.26]}]},{"tab":"The 8 screws","title":"Eight screws","body":"Main, battery, apogee and switch. Every wire goes under one of them.","pins":[{"on":"easy","p":[-36.4,-23.6,14.2],"text":"Main −  +","to":[-0.13,-0.3],"tall":[-0.18,-0.3]},{"on":"easy","p":[-30.6,-23.6,14.2],"text":"Battery +  −","to":[0.1,-0.3],"tall":[0.18,-0.3]},{"on":"easy","p":[-36.4,-17.8,6.7],"text":"Apogee −  +","to":[-0.14,0.3],"tall":[-0.18,0.3]},{"on":"easy","p":[-30.6,-17.8,6.7],"text":"Switch out, in","to":[0.1,0.3],"tall":[0.18,0.3]}]},{"tab":"Battery + switch","title":"Battery and switch","body":"The 9 V goes in on one side and the switch turns the board on from outside.","lit":["9 V red","9 V black","Switch wire"],"pins":[{"on":"wiresB","p":[-6,-18.2,-3.6],"text":"9 V red and black","to":[0.06,-0.3],"tall":[0.06,-0.3]},{"on":"wiresB","p":[-4,-18.5,-20],"text":"Plug for the switch","to":[0.1,0.2],"tall":[0.14,0.24]},{"on":"easy","p":[-30.6,-23.6,14.2],"text":"Battery + and −","to":[-0.16,-0.2],"tall":[-0.2,-0.26]}]},{"tab":"Charge wires","title":"Charge wires","body":"Yellow goes to the back lid for the drogue. Blue goes to the front lid for the main.","lit":["Apogee wires","Main wires"],"pins":[{"on":"wiresB","p":[60,-5,-28.6],"text":"Apogee, to the back lid","to":[0.02,0.22],"tall":[-0.04,0.25]},{"on":"wiresB","p":[-68,-5.2,-23],"text":"Main, to the front lid","to":[0.04,0.24],"tall":[0.06,0.31]}]},{"tab":"Tube and switch","title":"Tube and switch","body":"Three vent holes and one slot in the band for the switch.","lit":["Slide switch"],"pins":[{"on":"slide","p":[0,-37,-6],"text":"Slide switch","to":[-0.18,0.1],"tall":[-0.24,0.12]},{"on":"slide","p":[0,-29.4,-2],"text":"Middle leg and one side leg","to":[0.17,0.14],"tall":[0.18,0.2]},{"on":"tube","p":[0,-50.8,0],"text":"Slot for the slider","to":[0.12,-0.14],"tall":[0.12,-0.16]},{"on":"tube","p":[0,-25.4,-44],"hide":1,"text":"","to":[0,0]}]},{"tab":"The lids","title":"The lids","body":"The wire holes are sealed so hot gas can't reach the sensors.","lit":["Sealed wire hole"],"pins":[{"on":"lidA","p":[118,-31,-14],"text":"Terminal block","to":[0.14,-0.22],"tall":[-0.04,-0.25]},{"on":"lidA","p":[130,-29,13],"text":"Charge cup","to":[-0.12,-0.24],"tall":[0.1,0.16]},{"on":"lidA","p":[109,-20,-26],"text":"Sealed hole","to":[0.16,0.04],"tall":[-0.24,0.12]},{"on":"lidA","p":[137,0,0],"text":"U-bolt","to":[-0.12,0.2],"tall":[-0.14,0.24]}]},{"tab":"Close it up","title":"Closing it up","body":"The sled slides onto the rods, the tube goes over it, and wing nuts hold it shut.","pins":[{"on":"slide","p":[0,-50,0],"text":"Flip the switch here","to":[0.08,-0.2],"tall":[0.1,-0.24]},{"on":"tube","p":[0,-25.4,-44],"text":"Vent hole","to":[0.08,0.3],"tall":[0.1,0.3]},{"on":"wing","p":[-114,12,-34],"text":"Wing nut","to":[-0.1,0.16],"tall":[-0.1,0.24]}]},{"tab":"Test the beeps","title":"Beep check","body":"Three beeps mean both charges are connected.","pins":[{"on":"easy","p":[-15,-20,9.5],"text":"Beeper","to":[-0.1,-0.2],"tall":[-0.1,-0.26]},{"on":"lidA","p":[133,-29,13],"text":"Apogee e-match","to":[0.02,-0.2],"tall":[-0.02,0.26]},{"on":"lidF","p":[-133,-29,13],"text":"Main e-match","to":[-0.03,0.32],"tall":[0.06,0.26]}]}];
const LAST = STEPS.length - 1;
const keys = (list) => (t) => { if (t <= list[0][0]) return list[0][1]; for (let i = 1; i < list.length; i++) if (t <= list[i][0]) { const [a, v] = list[i - 1], [b, w] = list[i]; return v + (w - v) * ease((t - a) / (b - a)); } return list[list.length - 1][1]; };
// t runs from stop to stop; each value below says when something moves
const TRACK = {
  roll: keys([[0, 0], [4.98, 0], [5.4, 180], [11.08, 180], [11.3, 205]]), bay: keys([[9.1, 0], [9.42, 180], [11.08, 180], [11.3, 205]]),
  back: keys([[9.05, 0], [9.35, 1], [11.1, 1], [11.32, 0]]), jig: keys([[8.98, 0], [9.2, 1]]),
  tz: keys([[9.12, 1], [9.42, 0], [10.04, 0], [10.3, 1], [11.34, 1], [11.6, 0]]), tx: keys([[11.34, 0], [11.6, -330], [11.64, -330], [11.84, 0]]),
  az: keys([[10.1, 1], [10.4, 0]]), ax: keys([[10.1, 170], [10.4, 20], [11.1, 20], [11.3, 280], [11.36, 280], [11.6, 0]]),
  fz: keys([[11.55, 1], [11.78, 0]]), fx: keys([[11.55, -170], [11.78, -300], [11.82, -300], [11.94, 0]]), wx: keys([[11.55, -60], [11.84, -60], [11.98, 0]]),
  ex: keys([[0, 0], [0.4, 0], [0.7, 90], [10.42, 90], [10.72, 0]]), em: keys([[0.3, 1], [0.5, 0], [10.78, 0], [10.96, 1]]),
  drill: keys([[9.42, 150], [9.5, 60], [9.56, 44], [9.62, 150]]), cut: keys([[9.66, 0], [9.84, 1], [10.04, 1], [10.25, 0], [12.25, 0], [12.6, 1]]),
  glue: keys([[0.6, 1], [0.7, 0], [1.86, 0], [1.98, 1]]), flow: keys([[0, 0], [4.94, 0], [4.99, 1], [5.02, 1], [5.08, 0], [7.9, 0], [7.98, 1], [9.02, 1], [9.1, 0], [12.7, 0], [12.9, 1]]),
};
// wires grow from one end to the other
const GROW = { lipoA: [4.7, 4.79], lipoB: [4.79, 4.84], lipoC: [4.84, 4.95], batP: [7.06, 7.34], batN: [7.3, 7.55], swIn: [7.52, 7.72], swOut: [7.7, 7.9], apA: [8.05, 8.14], apB: [8.14, 8.45], mnA: [8.45, 8.55], mnB: [8.55, 8.86] };
let view = "wide";
// centre, width and height to show, turn, tilt
const CAMS = {
  wide: [[24, -14, -40, 800, 300, 24, 30], [0, -62, 112, 420, 178, 8, 50], [0, 34, 0, 290, 130, 18, 42], [-2, 38, 0, 214, 112, 10, 52], [-2, 40, 0, 186, 104, 10, 54], [0, 38, 2, 200, 110, 10, 54], [0, 40, 0, 216, 112, 8, 52], [-33, 48, -4, 56, 36, 0, 60], [-6, 44, 4, 138, 82, 10, 54], [2, 38, 8, 250, 120, 12, 48], [0, 40, 0, 236, 128, 24, 9], [124, 24, 4, 190, 128, 56, 22], [0, 30, 0, 350, 170, -34, 24], [-4, 34, 0, 280, 140, 14, 46]],
  tall: [[20, -6, -30, 640, 360, 36, 34], [0, -62, 116, 400, 230, 6, 56], [0, 34, 0, 262, 160, 22, 44], [-2, 38, 0, 176, 130, 12, 56], [-2, 40, 0, 166, 130, 12, 58], [0, 38, 2, 176, 130, 12, 58], [0, 40, 0, 184, 130, 10, 56], [-33, 48, -4, 50, 44, 0, 62], [-6, 44, 4, 120, 100, 12, 58], [2, 38, 8, 214, 150, 16, 52], [0, 36, 0, 226, 170, 26, 12], [124, 24, 4, 150, 140, 56, 22], [0, 30, 0, 290, 200, -38, 26], [-4, 34, 0, 236, 170, 16, 48]],
};
const camAt = (t) => { const L = CAMS[view], i = clamp(Math.floor(t), 0, LAST - 1), u = ease(t - i); return L[i].map((v, k) => (k === 3 || k === 4 ? Math.exp(Math.log(v) + (Math.log(L[i + 1][k]) - Math.log(v)) * u) : v + (L[i + 1][k] - v) * u)); };

// ---- renderer ----
let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); } catch { $("#nogl").hidden = false; throw new Error("no WebGL"); }
R.outputColorSpace = THREE.LinearSRGBColorSpace; R.autoClear = false; THREE.ColorManagement.enabled = false;
for (const p of parts) { const h = p.color.getHex(THREE.LinearSRGBColorSpace); p.rgb = [p.color.r, p.color.g, p.color.b]; }
const scene = new THREE.Scene(); scene.add(root);
const FAR = 6400, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, FAR), sun = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000), lightDir = new THREE.Vector3(-260, 800, 430).normalize();
function aimSun(x, y, z, r) { sun.position.set(x, y, z).addScaledVector(lightDir, 3000); sun.lookAt(x, y, z); sun.left = sun.bottom = -r; sun.right = sun.top = r; sun.updateProjectionMatrix(); sun.updateMatrixWorld(); shared.uSun.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse); shared.uBias.value = clamp(r * 0.004, 0.45, 13) / 6000; }
const shared = { uSun: { value: new THREE.Matrix4() }, uBias: { value: 0.001 }, uFireP: { value: new THREE.Vector3() }, uFlow: { value: 0 }, uShadow: { value: null }, uL: { value: lightDir }, uFire: { value: 0 }, uFlick: { value: 1 }, uNight: { value: 0 }, uTime: { value: 0 } };
const CUTV = `uniform float uFrom,uSweep;uniform bool uCap;uniform vec3 uSlide;out vec3 vL,vN,vW,vM;
void main(){vec3 p=position,n=normal;if(uCap){float a=uFrom+position.z*uSweep;p=vec3(position.x,position.y*cos(a),position.y*sin(a));float s=position.z<.5?1.:-1.;n=s*vec3(0.,-sin(a),cos(a));}
vL=p;vM=n;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=mat3(modelMatrix)*n;`;
const DISC = `uniform float uFrom,uSweep;uniform bool uCap;in vec3 vL,vN,vW,vM;uniform vec4 uSlot;uniform vec3 uHole[5];uniform int uHoles;uniform vec4 uRect;void cutaway(){float aa=atan(vL.z,vL.y),rr=length(vL.yz);if(!uCap){if(uSweep>.002&&mod(aa-uFrom,6.2831853)<uSweep)discard;}if(uSlot.z>0.&&vL.x>uSlot.x&&vL.x<uSlot.y&&rr>uSlot.w){float q=mod(aa+.7853982,1.5707963)-.7853982;if(abs(sin(q))*rr<uSlot.z)discard;}if(uRect.w>0.){float d=mod(aa-uRect.y+3.1415927,6.2831853)-3.1415927;if(abs(vL.x-uRect.x)<uRect.z&&abs(d*50.)<uRect.w)discard;}for(int i=0;i<uHoles;i++){vec3 h=uHole[i];float d=mod(aa-h.y+3.1415927,6.2831853)-3.1415927;if(length(vec2(vL.x-h.x,d*50.))<h.z)discard;}}`;
const VERT = `out vec4 vS;out vec2 vU;uniform mat4 uSun;${CUTV}vS=uSun*w;vU=uv;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;layout(location=0) out vec4 oC;layout(location=1) out vec4 oG;
in vec4 vS;in vec2 vU;uniform vec3 uCol,uL,uAx,uFireP;uniform float uId,uLit,uFire,uFlick,uNight,uTime,uBias,uFlow,uRev;uniform int uKind;uniform sampler2D uShadow,uMap;${DISC}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float d=fwidth(x);return 1.-smoothstep(w,w+d*1.4,abs(fract(x-.5)-.5));}
float sh(){vec3 p=vS.xyz/vS.w*.5+.5;if(any(lessThan(p,vec3(0)))||any(greaterThan(p,vec3(1))))return 1.;float s=0.;vec2 t=1./vec2(textureSize(uShadow,0));for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=step(p.z-uBias,texture(uShadow,p.xy+vec2(i,j)*t*1.3).r);return s/9.;}
void main(){cutaway();if(uKind==10&&vU.x>uRev)discard;vec3 n=normalize(vN);if(!gl_FrontFacing&&!uCap)n=-n;vec3 c=uCol;float r=length(vL.yz),a=atan(vL.z,vL.y);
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
  const cap = !!m.userData.cap, own = { uFrom: { value: p.cut ? rad(p.cut.from) : 0 }, uSweep: { value: 0 }, uCap: { value: cap }, uSlot: { value: new THREE.Vector4(...(p.slot ?? [0, 0, 0, 0])) }, uHole: { value: Array.from({ length: 5 }, (_, i) => new THREE.Vector3(...(p.holes?.[i] ? [p.holes[i][0], rad(p.holes[i][1]), p.holes[i][2]] : [0, 0, 0]))) }, uHoles: { value: p.holes?.length ?? 0 }, uRect: { value: new THREE.Vector4(0, 0, 0, 0) } };
  p.u ??= { uCol: { value: new THREE.Vector3(...p.rgb) }, uId: { value: p.id }, uLit: { value: 0 }, uKind: { value: p.kind }, uAx: { value: new THREE.Vector3(...p.axis) }, uMap: { value: p.map ?? white }, uRev: { value: 1e6 } };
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
const fs = new THREE.Scene(), puffs = []; fs.add(flame);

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
let beepN = 3;
const V3 = new THREE.Vector3(), tmp = new THREE.Vector3();
const BG = { day: [0.985, 0.985, 0.99], day2: [0.885, 0.892, 0.905], dusk: [0.125, 0.135, 0.15], dusk2: [0.07, 0.075, 0.088], night: [0.05, 0.057, 0.074], night2: [0.02, 0.023, 0.034], sky: [0.90, 0.945, 0.97], sky2: [0.70, 0.81, 0.89], air: [0.13, 0.18, 0.235], air2: [0.06, 0.09, 0.13] };
const mix3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), QX = (d) => new THREE.Quaternion().setFromAxisAngle(V(1), rad(d)), SY = 32, BACK = V(0, TOP + 49.4 - SY, -212), HOSTS = new Map(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), c0 = V(), c1 = V(), c2 = V();
const byGroup = {}; for (const p of parts) (byGroup[p.group] ??= []).push(p);
const TUBE = byGroup.tube, REVL = Object.entries(REV).map(([k, list]) => [k, list.flat()]), LATE = parts.filter((p) => p.after);
let beepT = 0; const PATTERN = { 3: [0, 0.22, 0.44], 1: [0], 2: [0, 0.22] };
function pose() {
  for (const k in TRACK) now[k] = TRACK[k](t); now.fire = now.night = now.sky = 0;
  // sled, tube and lids
  const S = G.sled; S.rotation.x = rad(now.roll); S.position.set(-60 * now.back, SY + (TOP + 34 - SY) * now.back + 70 * Math.sin(Math.PI * now.back), BACK.z * now.back); S.updateMatrixWorld(true);
  const put = (g, x, z, arc = 0) => { G[g].position.set(x, SY + BACK.y * z + arc * Math.sin(Math.PI * z), BACK.z * z); G[g].rotation.x = rad(now.bay); G[g].updateMatrixWorld(true); };
  put("tube", now.tx, now.tz, -10); put("lidA", now.ax, now.az, 30); put("lidF", now.fx, now.fz, 30); put("wing", now.fx + now.wx, now.fz, 30);
  for (const [g, s] of [["A", 1], ["F", -1]]) { G["ex" + g].position.x = s * now.ex; G["ex" + g].visible = now.ex < 89; G["em" + g].visible = now.em > 0.5; }
  const J = 210 * now.jig; G.jigA.position.set(J, SY, 0); G.jigB.position.set(-J, SY, 0); G.jawA.rotation.x = G.jawB.rotation.x = rad(now.roll); G.jigA.visible = G.jigB.visible = now.jig < 0.99;
  // each loose part: bench until its turn, then home
  for (const n in items) {
    const it = items[n], host = G[it.host ?? "sled"], g = G[n], [a, b] = it.when, [oa, ob] = it.out, u = t < 1 ? 1 - ease((t - oa) / (ob - oa)) : ease((t - a) / (b - a));
    host.getWorldQuaternion(q1); host.localToWorld(c1.copy(it.c)); c0.set(it.tray[0], TOP + (n === "slide" ? 8 : n === "snap" ? 13 : 0), it.tray[1]); q0.setFromAxisAngle(V(0, 1), rad(it.tray[2])); if (it.back) q0.multiply(QX(180));
    if (n === "slide") { const m = ease((u - 0.5) * 2), k = ease(u * 2); host.localToWorld(c2.copy(it.c).setX(190).setY(-22)); c1.lerpVectors(c2, c1, m); g.position.lerpVectors(c0, c1, k); g.quaternion.slerpQuaternions(q0, q1, k); if (u < 0.5) g.position.y += 50 * Math.sin(Math.PI * k); }
    else { g.position.lerpVectors(c0, c1, u); g.position.y += (it.drop ? 26 * Math.sin(Math.PI * u) + 0 : it.lift * Math.sin(Math.PI * Math.min(1, u))) ; g.quaternion.slerpQuaternions(q0, q1, u); }
    c2.copy(it.c).applyQuaternion(g.quaternion); g.position.sub(c2); if (u > 0.9999) { g.quaternion.copy(q1); g.position.copy(host.localToWorld(V())); }
  }
  for (const n of ["wiresF", "wiresB"]) { G[n].position.copy(S.position); G[n].quaternion.copy(S.quaternion); }
  for (const [k, list] of REVL) { const [a, b] = GROW[k], u = t < 1 ? 1 - ease((t - 0.04) / 0.22) : ease((t - a) / (b - a)); for (const p of list) { p.u.uRev.value = u >= 1 ? 1e6 : u * p.len; p.mesh.userData.off = u <= 0.001; } }
  for (const p of LATE) p.mesh.userData.off = t > 0.2 && t < p.after;
  for (const p of parts) if (p.glue) p.mesh.userData.off = now.glue < 0.5;
  // drilling the band: the first vent, then the rest and the slot
  const holes = t < 9.55 ? (t < 1 ? 3 : 0) : t < 9.63 ? 1 : 3, slot = t < 1 ? 1 : ease((t - 9.58) / 0.07); for (const p of TUBE) for (const m of p.meshes) { m.userData.own.uHoles.value = holes; m.userData.own.uRect.value.set(0, Math.PI, 3.3 * slot, slot > 0.01 ? 6.6 * slot : 0); }
  const al = rad(240 + now.bay), dir = V(0, Math.cos(al), Math.sin(al)); G.drill.visible = now.drill < 149 && t < 9.63; G.drill.quaternion.setFromUnitVectors(V(1), dir); G.drill.position.copy(G.tube.position).addScaledVector(dir, now.drill); G.drill.rotateX(t * 400);
  // the EasyMini's beeps, as rings
  const on = t > 12.9 && !still.matches ? 1 : 0, cyc = (time - beepT) % 2.6, pat = PATTERN[beepN] ?? []; G.wave.visible = t > 12.9; G.wave.position.copy(S.localToWorld(V(...BUZZ))); G.wave.quaternion.copy(S.quaternion);
  for (const i of [0, 1, 2]) { const g = G["ring" + i], d = pat.reduce((m, s) => Math.max(m, cyc > s && cyc < s + 0.17 ? 1 : 0), 0), show = on ? (beepN === 0 ? cyc < 0.5 : d > 0) : still.matches && i < beepN; g.visible = !!show && (on ? true : true); g.scale.setScalar(on ? 1 + 0.06 * Math.sin(time * 40 + i) : 1); }
  for (const p of parts) for (const m of p.meshes) { let v = !m.userData.off; if (p.cut) { const full = t > 12.2, sw = (full ? 6.29 : rad(p.cut.sweep)) * now.cut * open; m.userData.own.uSweep.value = sw; if (m.userData.cap) v = v && sw > 0.004 && sw < 6.2; } m.visible = v; }
  for (const [n, a, b] of [["prop178", 4.02, 4.1], ["prop-20", 7.5, 7.7], ["prop8", 8.5, 8.7], ["prop-14", 10.35, 10.5], ["prop9", 10.35, 10.5]]) { const k = clamp((t - 0.6) / 0.25) * (1 - clamp((t - a) / (b - a))); G[n].visible = k > 0.02; }
  // Find it: the part turns pink; for the tape, the battery floats up so you can see under it
  const peel = focus?.peel ? 26 * fk : 0; for (const p of byGroup.lipo) if (p.name !== "Foam tape") p.mesh.position.y = peel; for (const p of [...byGroup.tieL, ...REV.lipoA.flat()]) if (peel > 0.5) p.mesh.visible = false;
  for (const n of ["feather", "bmp", "lsm", "screwsF"]) for (const p of byGroup[n]) p.mesh.position.y = (focus?.lift?.[n] ?? 0) * ease(fk);
  for (const p of parts) { const on = focus && !focus.plain && fk > 0.25 && (focus.groups ? focus.groups.includes(p.group) : true) && focus.names.some((q) => p.name.startsWith(q)) && p.color.getHex() !== C.steel; p.u.uCol.value.set(...(on ? [1, 0.16, 0.52] : p.rgb)); }
  const lit = STEPS[clamp(Math.round(t), 0, LAST)].lit ?? [], pick = picked ?? hover; for (const p of parts) p.u.uLit.value = pick ? (p.name === pick ? 1 : 0) : lit.some((q) => p.name.startsWith(q)) ? 1 : 0;
  shared.uFire.value = 0; shared.uFlow.value = still.matches ? 0 : now.flow; shared.uNight.value = 0; const dk = bright(); inkMat.uniforms.uBg.value.set(...(dk ? BG.dusk : BG.day)); inkMat.uniforms.uBg2.value.set(...(dk ? BG.dusk2 : BG.day2)); root.updateMatrixWorld(true);
}
// "Find it": jump to the step where a small part is used, zoom in, and turn it pink
let focus = null, fk = 0; const findBox = $("#find");
const FIND = [
  { id: "stack", tab: "How boards go on", step: 3, title: "How the boards go on", body: "Stack it like a burger. The post sits on the wood, the board sits on the post, and the screw goes down through all of it and bites into the wood. No nut on the back.", tip: "Use 12 mm screws. They stop inside the wood. Drill a small starter hole first: 5/64 inch for M2.5, 3/32 inch for M3.", plain: 1, lift: { feather: 13, bmp: 13, lsm: 13, screwsF: 29 }, names: [], cam: [-12, 53, -4, 124, 84, 52, 18], tall: [-12, 53, -4, 104, 96, 52, 20], pins: [{ on: "screwsF", p: [1.4, 41, -9.1], text: "1. Screw, 12 mm", to: [0.2, -0.05], tall: [0.02, -0.16] }, { on: "feather", p: [3, 23.5, -14], text: "2. Board", to: [0.2, 0.0], tall: [0.2, 0.0] }, { on: "postsF", p: [1.4, 6, -9.1], text: "3. Plastic post", to: [0.16, 0.12], tall: [0.12, 0.14] }, { on: "sled", p: [20, 3.2, -4], text: "4. Wood sled", to: [0.12, 0.16], tall: [-0.1, 0.2] }] },
  { id: "posts", tab: "Plastic posts", step: 3, title: "Plastic posts", body: "The pink legs. One goes under each screw, between the board and the wood. They hold the board up so nothing on the bottom touches.", tip: "You need 12: 4 for the Feather, 2 for each sensor and 4 for the EasyMini.", names: ["Nylon standoff"], cam: [-14, 40, -2, 104, 56, 56, 24], tall: [-14, 40, -2, 92, 70, 56, 26], pins: [{ on: "postsF", p: [1.4, 6, -9.1], text: "Plastic post", to: [0.14, 0.2], tall: [0.14, 0.2] }] },
  { id: "foam", tab: "Foam tape", step: 5, title: "Foam tape", body: "The pink pad. I lifted the battery so you can see it. The battery sticks to the tape, and the tape sticks to the wood. There's another strip under the black switch.", tip: "Put the zip tie on after. The tape stops the rattle and the zip tie does the holding.", names: ["Foam tape"], peel: 1, cam: [34, 48, -8, 112, 62, 16, 34], tall: [34, 48, -8, 96, 80, 16, 36], pins: [{ on: "lipo", p: [36, 4.4, -8], text: "Foam tape", to: [-0.2, 0.16], tall: [-0.24, 0.2] }, { on: "lipo", p: [40, 36, -17], text: "Battery, lifted up", to: [0.12, -0.16], tall: [-0.02, -0.18] }] },
  { id: "plug1", tab: "Switch plug", step: 8, title: "Two-wire plug for the switch", body: "The pink block at the end of the two red wires. The other half is on the switch, inside the tube. Push them together when you close the bay. Pull them apart to slide the sled out.", tip: "Buy \"JST SM 2 pin\". Each pair already has wires on both halves.", names: ["Plug for the switch wires"], cam: [-14, 47, 8, 76, 42, 10, 50], tall: [-14, 47, 8, 64, 54, 10, 52], pins: [{ on: "wiresB", p: [-4, -18.5, -20], text: "Plug", to: [0.1, 0.16], tall: [0.12, 0.18] }] },
  { id: "plug2", tab: "Front lid plug", step: 9, title: "Two-wire plug for the front lid", body: "The pink block at the end of the blue and black wires. The front lid comes off every time you open the bay, so its wires need to unplug.", tip: "The back lid stays on the rods, so its wires go straight through with no plug.", names: ["Plug for the main wires"], cam: [-68, 46, 14, 92, 52, 14, 46], tall: [-68, 46, 14, 78, 64, 14, 48], pins: [{ on: "wiresB", p: [-91, -18.3, -26], text: "Plug", to: [0.08, -0.26], tall: [0.14, -0.24] }] },
  { id: "block", tab: "Terminal block", step: 11, title: "Terminal block on the lid", body: "The pink block on the outside of the lid. The yellow and black wires from the EasyMini go under two screws. The e-match goes under the other two.", tip: "Each lid gets one. After a flight, loosen two screws and put in a new e-match.", names: ["Terminal block"], groups: ["exA", "exF"], cam: [136, 54, 4, 78, 46, 58, 24], tall: [136, 54, 4, 66, 58, 58, 24], pins: [{ on: "lidA", p: [118, -35.4, -10], text: "Terminal block", to: [0.14, -0.2], tall: [0.02, -0.24] }] },
];
let unit = 1;
function aim() {
  const base = camAt(t), fc = focus && (view === "tall" ? focus.tall : focus.cam), [x, y, z, w, h, yaw, tilt] = fc ? base.map((v, k) => v + (fc[k] - v) * ease(fk)) : base, a = rad(clamp(yaw + dy, -400, 400)), p = rad(clamp(tilt + dp, -12, 84)); unit = Math.max(w / W, h / (H * 0.8)) / zoom;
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
function where(p) { const g = G[p.on]; if (p.p) return g.localToWorld(new THREE.Vector3(...p.p)).project(cam); const v = new THREE.Vector3(p.x, p.r * Math.cos(rad(p.a)), p.r * Math.sin(rad(p.a))); return g.localToWorld(v).project(cam); }
function label() {
  const i = Math.round(t), show = Math.abs(t - i) < 0.015 && Math.abs(dy) < 55 && Math.abs(dp) < 40 && (open > 0.5 || i === 0) && (!focus || fk > 0.98), key = focus ? focus.id : i;
  if (show && key !== pinStep) { pinStep = key; pins.replaceChildren(); leads.replaceChildren(); pinEls = (focus ? focus.pins : STEPS[i].pins ?? []).filter((p) => !p.hide).map((p) => { const b = document.createElement("span"); b.textContent = p.text; pins.append(b); const l = document.createElementNS("http://www.w3.org/2000/svg", "path"), d = document.createElementNS("http://www.w3.org/2000/svg", "circle"); d.setAttribute("r", 3.2); leads.append(l, d); return { p, b, l, d }; }); }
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
  const wk = focus ? focus.id : i; if (wk !== shown) { shown = wk; const s = focus ?? STEPS[i]; findBox.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === focus?.id)); title.textContent = s.title; body.textContent = s.body; tip.textContent = s.tip ?? ""; tip.hidden = !s.tip; $("#beeps").hidden = !s.beeps; list.querySelectorAll("button").forEach((b, k) => { b.setAttribute("aria-current", k === i ? "step" : "false"); b.dataset.done = k < i; }); const c = list.children[i]; list.scrollTo({ left: c.offsetLeft - list.clientWidth / 2 + c.offsetWidth / 2, behavior: still.matches ? "auto" : "smooth" }); $("#prev").disabled = i === 0; $("#next").disabled = i === LAST; }
  list.querySelectorAll("i").forEach((e, k) => e.style.setProperty("--f", clamp(t - k + 1)));
  scrub.value = t; const name = picked ?? hover;
  readout.textContent = name ?? STEPS[i].read ?? "Drag to turn. Tap a part.";
}
// ---- clock ----
let raf = 0, last = 0, seen = true, slow = 0, quick = 0;
const SPEED = 0.62, SLOW = [1.5, 1.3, 2.2, 1.7, 1.6, 2, 1, 2.4, 2.2, 3, 2.2, 3, 1.2]; // how much longer than a quick move each step takes
function tick(ms) {
  raf = 0; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); const gap = ms - last; last = ms; let more = false;
  if (t !== target) { const rush = focus ? 6 : 1, d = target - t, far = Math.abs(target - from), v = rush * (dt * SPEED * Math.max(1, far * 0.8)) / (far > 1.01 ? 1 : SLOW[clamp(Math.floor(d > 0 ? t : t - 1e-6), 0, LAST - 1)]); t = Math.abs(d) <= v ? target : t + Math.sign(d) * v; more = true; dwell = 0; if (!drag) { const k = Math.exp(-dt * 3.2); dy *= k; dp *= k; zoom += (1 - zoom) * (1 - k); } }
  else if (playing) { dwell += dt; more = true; if (dwell > (target < LAST ? 2.4 : 3.6)) { if (target < LAST) { from = t; target = Math.round(target) + 1; } else again(); } }
  if (focus && t === target && fk < 1) { fk = still.matches ? 1 : Math.min(1, fk + dt * 1.3); more = true; }
  if (Math.abs(openTo - open) > 0.001) { open += (openTo - open) * (1 - Math.exp(-dt * 6)); more = true; } else open = openTo;
  if (now.flow > 0.01 || t > 12.88) { if (!still.matches) { time += dt; more = true; } }
  const want = more || drag ? low : 1.5; if (ss !== want) { ss = want; size(); } // soft while moving on a slow machine, sharp again at rest
  if (more || dirty) { dirty = false; draw(); words(); if (more && gap < 400) { slow = gap > 45 ? slow + 1 : 0; if (slow > 14 && low > 0.8) { low = Math.max(0.75, low - 0.35); slow = 0; } } }
  if (more && seen) raf = requestAnimationFrame(tick);
}
const wake = () => { dirty = true; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
let fading = 0;
function again() { if (fading) return; stage.classList.add("m3-fade"); fading = setTimeout(() => { fading = 0; stage.classList.remove("m3-fade"); if (!playing) return; from = t = 0; target = 0; dwell = 1; wake(); }, 350); }
function setPlay(on) { playing = on; play.textContent = on ? "Pause" : still.matches ? "Next" : "Play"; play.setAttribute("aria-pressed", on); }
function go(i, f = null) { focus = f; if (!f) fk = 0; setPlay(false); picked = null; from = t; target = clamp(i, 0, LAST); if (still.matches) t = target; words(); setPlay(false); wake(); }
play.onclick = () => { focus = null; fk = 0; if (playing) { setPlay(false); target = t; } else { if (t >= LAST) { t = 0; } from = t; target = Math.min(LAST, Math.floor(t + 1.0001)); setPlay(true); if (still.matches) { t = target; setPlay(false); } } picked = null; wake(); };
$("#next").onclick = () => go(Math.min(LAST, Math.floor(target + 1.0001))); $("#prev").onclick = () => go(Math.max(0, Math.ceil(target - 1.0001)));
scrub.max = LAST; scrub.oninput = () => { focus = null; fk = 0; setPlay(false); t = target = +scrub.value; wake(); };
const cutB = $("#cut"); cutB.onclick = () => { openTo = openTo ? 0 : 1; cutB.setAttribute("aria-pressed", openTo === 1); if (still.matches) open = openTo; wake(); };
$("#reset").onclick = () => { focus = null; fk = 0; dy = dp = 0; zoom = 1; picked = null; wake(); };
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
document.querySelectorAll("[data-go]").forEach((e) => (e.onclick = () => { go(+e.dataset.go); stage.scrollIntoView({ block: "center", behavior: still.matches ? "auto" : "smooth" }); }));
let audio; const beepBox = $("#beeps"); beepBox.querySelectorAll("button").forEach((e) => (e.onclick = () => { beepN = +e.dataset.n; beepT = time; beepBox.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === e)); try { audio ??= new AudioContext(); audio.resume(); const at = audio.currentTime + 0.05, note = (s, d, f) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0, at + s); g.gain.linearRampToValueAtTime(0.05, at + s + 0.006); g.gain.setValueAtTime(0.05, at + s + d - 0.01); g.gain.linearRampToValueAtTime(0, at + s + d); o.connect(g).connect(audio.destination); o.start(at + s); o.stop(at + s + d + 0.02); }; beepN ? PATTERN[beepN].forEach((s) => note(s, 0.13, 4000)) : note(0, 0.5, 1500); } catch {} wake(); }));
for (const f of FIND) { const b = document.createElement("button"); b.type = "button"; b.textContent = f.tab; b.dataset.id = f.id; b.onclick = () => { const same = focus === f; fk = 0; dy = dp = 0; zoom = 1; go(f.step, same ? null : f); stage.scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" }); }; findBox.append(b); }
size(); setPlay(false); wake(); host.dataset.live = "yes"; stage.dataset.ready = "yes";
host.__m = { find: (i, o = {}) => { focus = FIND[i]; fk = 1; t = target = focus.step; dy = dp = 0; zoom = 1; if (o.time) time = o.time; draw(); words(); }, fits, set: (v, o = {}) => { setPlay(false); t = target = v; dy = o.dy ?? 0; dp = o.dp ?? 0; zoom = o.zoom ?? 1; if (o.open !== undefined) open = openTo = o.open; if (o.time) time = o.time; dirty = true; draw(); words(); }, parts, state: () => ({ t, ss, W, H }) };
