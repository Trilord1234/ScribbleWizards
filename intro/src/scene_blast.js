// =========================================================================================
// Scribble Wizards — 3D scene 'blast' (5.0): the final blow against the Seraph.
// (5.1, from the variations B + C picked by Trilord) one continuous camera move under a sky that reacts:
//   1. a wide side shot: our gold beam and the angel's violet one meet mid-air in a ball of light; a violet storm, a
//      vortex of clouds, lightning and rain; push in over his shoulder; his blow throws their beam back, a gold
//      shockwave across the sea of clouds; he stops to wind up;
//   2. the angel's beam crashes back on him in a tenth of a second (the camera dodges it: heat haze, lens flare), all
//      goes violet-black but his orb; a real bullet-time (~1.5 s): the beam crawls toward him, the rain, the sparks and
//      the chips of rock hang in the air, the colours drain but the orb's gold, a heartbeat, the camera arcs round to
//      his front; then full speed: the throw, the sky bursts into a golden dawn, we ride beside our beam into the angel;
//   3. the angel inside our torrent: it blackens, its ring cracks into spinning shards, its feathers ignite, its eye
//      shatters into light, it dissolves into black and grey flakes, orange embers and gold (drawAsh's palette) carried
//      on by the beam; a last surge and shockwave, white, and the game's view from space.
// The short version (later wins) and reduced motion keep the earlier cut-based staging and hand over to 'win'.
// window.SWIntro.scene('blast', opts) -> Promise('end' | 'skip' | 'nogl')
//   opts.low        low-power settings (phone / "éco": no antialias, pixel ratio 0.85, no bloom, fewer particles)
//   opts.reduced    prefers-reduced-motion: still framings and cross-fades (no orbit, no whip, no shake, no ash)
//   opts.short      the short version (~3 s) for later wins
//   opts.shake      0..1 (the game's "secousses" option)
//   opts.drawBody   (g, t, w, h, mood): the wizard without his arm, into a w x h canvas (game region 360 x 270 px);
//                   mood {effort 0..1, shout 0..1}
//   opts.drawSleeve (g, t, w, h): his sleeve, shoulder (10,16) to wrist (35,16) of a 44 x 32 px region
//   opts.drawHand   (g, t, w, h): his hand round the wand, the wrist at (8,16) of a 60 x 32 px region, pointing right
//   opts.drawSeraph (g, t, w, h, part): the angel (game region 1400 x 890 px, its eye at (700, 580)); part 'body'
//                   (drawEnemy), 'ash' (as drawAsh draws it: its fused colours, no aura) or 'fx' (seraphFusedFx:
//                   tentacles, wounds, maw)
//   opts.event      (name, i): sounds — block, blow, windup, start(charge s), rush, impact, heartbeat (also played
//                   straight on the game's synth), throw, beam(travel s), cry, ash, white, end, skip
//   opts.onWhite    (where): called once while the screen is fully white; where = 'space' (the angel has burnt away
//                   in the scene: go on to the view from space) or 'win' (the game's own 'win' step)
// =========================================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// (the helpers below are copies of scene_ko.js's: no import between scenes, each can change on its own)
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smoothstep01 = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
const ease = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eBack = t => { t = clamp(t, 0, 1); const k = 1.9; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2) };
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }

// ---- small textures ----
function glowTex(rgb, hard = 0.3) {
  const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(hard, `rgba(${rgb},.42)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c);
}
function starTex(rgb) { // a four-point glint
  const [c, g] = cnv(256, 256), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.12, `rgba(${rgb},.6)`); gr.addColorStop(0.4, `rgba(${rgb},.08)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  for (const [a, l, w] of [[0, 128, 7], [Math.PI / 2, 128, 7], [Math.PI / 4, 70, 3], [-Math.PI / 4, 70, 3]]) {
    g.save(); g.translate(128, 128); g.rotate(a);
    const lg = g.createLinearGradient(-l, 0, l, 0); lg.addColorStop(0, `rgba(${rgb},0)`); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = lg; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -w, l, 0); g.quadraticCurveTo(0, w, -l, 0); g.fill(); g.restore();
  }
  return tex(c);
}
function runeTex(col) { // the circle a sword is called out of
  const [c, g] = cnv(256, 256); g.translate(128, 128); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
  g.shadowColor = col; g.shadowBlur = 6;
  g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 118, 0, TAU); g.stroke();
  g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 100, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.stroke();
  for (let i = 0; i < 12; i++) { // little runes between the rings
    g.save(); g.rotate(i * TAU / 12); g.translate(0, -109); g.lineWidth = 2.5; g.beginPath();
    const k = i % 4; if (k === 0) { g.moveTo(-5, -5); g.lineTo(5, 5); g.moveTo(5, -5); g.lineTo(-5, 5) } else if (k === 1) { g.moveTo(0, -6); g.lineTo(0, 6); g.moveTo(-5, 0); g.lineTo(5, 0) } else if (k === 2) { g.arc(0, 0, 4.5, 0, TAU) } else { g.moveTo(-5, 5); g.lineTo(0, -6); g.lineTo(5, 5) }
    g.stroke(); g.restore();
  }
  g.lineWidth = 3; g.beginPath(); // a six-pointed star inside
  for (let k = 0; k < 2; k++) for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + k * Math.PI / 3 + i * TAU / 3; i ? g.lineTo(Math.cos(a) * 58, Math.sin(a) * 58) : g.moveTo(Math.cos(a) * 58, Math.sin(a) * 58) }
  g.stroke();
  return tex(c);
}
function cloudTex(seed, col, sh) { // a puffy cloud in the game's style: round lobes, light on top, warm shade below
  const [c, g] = cnv(512, 256), r = rng(seed), lobes = [];
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = 70 + u * 372 + (r() - 0.5) * 30, hump = Math.sin(u * Math.PI); lobes.push([x, 170 - hump * (40 + r() * 40), 34 + hump * (34 + r() * 26)]) }
  const fill = (dy, st) => { g.fillStyle = st; g.beginPath(); for (const [x, y, rr] of lobes) { g.moveTo(x + rr, y + dy); g.arc(x, y + dy, rr, 0, TAU) } g.fill(); g.fillRect(70, 150 + dy, 372, 52) };
  g.filter = 'blur(2px)'; fill(10, sh); g.filter = 'none';
  const gr = g.createLinearGradient(0, 70, 0, 210); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, col); gr.addColorStop(1, sh);
  fill(0, gr);
  g.globalCompositeOperation = 'destination-in'; // soft bottom edge
  const fb = g.createLinearGradient(0, 0, 0, 256); fb.addColorStop(0, '#000'); fb.addColorStop(0.78, '#000'); fb.addColorStop(0.92, 'rgba(0,0,0,0)'); g.fillStyle = fb; g.fillRect(0, 0, 512, 256);
  return tex(c);
}

let busy = false;
export function blast(opts = {}) {
  if (busy) return Promise.resolve('nogl');
  busy = true;
  return new Promise(resolve => run(opts, r => { busy = false; resolve(r) }));
}

// the game's own colours: the duel stage (drawDuelStage), our gold beam (goldBeam), the inside of the beam (drawAsh)
const SKY = { top: '#2a0a48', mid: '#a0507a', low: '#ffcf80', haze: '#ffd6b0' };
const ROCK = '#b8a890', PUFF = '#fffaf0';

// a card: the game's drawing, lit by the spell (warm light falling off from the orb), a little flutter at the hem;
// for the angel: blackened (drawAsh: brightness, saturate), burnt away from the left (its clip), washed with light
const CARD_VS = `
  uniform float uTime, uSway; varying vec2 vUv; varying vec3 vW;
  void main(){
    vUv = uv; vec3 p = position;
    float hem = 1.0 - smoothstep(0.08, 0.62, uv.y);
    p.x += (sin(uTime * 7.3 + uv.y * 11.0) * 0.6 + sin(uTime * 12.1 + uv.y * 23.0) * 0.4) * uSway * hem;
    vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const CARD_FS = `
  uniform sampler2D uMap; uniform vec3 uGlowP, uGlowC, uTint; uniform float uGlowK, uFall, uAmb, uWhite, uA, uMaxL, uClampK, uDark, uBurn, uWash, uTime, uDis, uRingCut;
  varying vec2 vUv; varying vec3 vW;
  float h1(float x){ return fract(sin(x * 127.1) * 43758.5453); }
  float n1(float y){ float i = floor(y), f = fract(y); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
  void main(){
    vec4 c = texture2D(uMap, vUv); if (c.a < 0.03) discard;
    float edge = 1.0, dEdge = 9.0;
    // (BC) the ending: the angel's ring is cut out of the drawing (its 3D shards take over), then it dissolves from the eye out
    vec2 px = vec2(vUv.x * 1400.0 - 700.0, (1.0 - vUv.y) * 890.0 - 580.0);
    if (uRingCut > 0.5) { float rr = length(vec2(dot(px, vec2(0.916, 0.4)) / 54.0, dot(px, vec2(0.4, -0.916)) / 184.0)); if (abs(rr - 1.0) < 0.12) discard; }
    if (uDis > -0.5) { float an = atan(px.y, px.x); dEdge = length(px) / 560.0 + (n1(an * 6.0 + 7.0) - 0.5) * 0.16 + (n1(length(px) * 0.04 + an * 3.0) - 0.5) * 0.1 - uDis; if (dEdge < 0.0) discard; }
    if (uBurn > -0.5) { float bx = uBurn + (n1(vUv.y * 16.0 + uTime * 2.0) - 0.5) * 0.02 + (n1(vUv.y * 61.0 - uTime * 5.0) - 0.5) * 0.01; edge = vUv.x - bx; if (edge < 0.0) discard; }
    float d = distance(vW, uGlowP), L = min(uMaxL, uGlowK / (1.0 + d * d * uFall));
    vec3 col = c.rgb * (uAmb * uTint + uGlowC * L * 0.75) + uGlowC * L * 0.05;
    // (drawAsh's filters and its wash of light work on the screen's colours: they are done in sRGB here)
    vec3 sc = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
    float lu = dot(sc, vec3(0.299, 0.587, 0.114)); sc = mix(sc, vec3(lu), uDark) * (1.0 - 0.9 * uDark);
    sc = min(sc, vec3(uClampK));
    sc += vec3(1.0, 0.94, 0.75) * 0.18 * uWash;
    sc = mix(sc, vec3(1.0, 0.98, 0.92), uWhite);
    if (uDis > -0.5) { sc = mix(sc, vec3(1.0, 0.62, 0.2), smoothstep(0.07, 0.0, dEdge)); sc += vec3(1.0, 0.85, 0.45) * smoothstep(0.025, 0.0, dEdge); }
    if (uBurn > -0.5) { sc = mix(sc, vec3(1.0, 0.6, 0.24), 0.8 * smoothstep(0.03, 0.0, edge)); sc += vec3(1.0, 0.55, 0.2) * smoothstep(0.006, 0.0, edge); }
    col = pow(min(sc, vec3(1.0)), vec3(2.2));
    // (blackened, the soft glows of the drawing would turn into dark smudges: on the screen they only added light)
    gl_FragColor = vec4(col, c.a * uA * mix(1.0, smoothstep(0.3, 0.85, c.a), uDark));
  }`;
// our beam, after goldBeam(): four layers (white core, pale gold, gold, orange haze), wobbling edges, two braided
// ribbons of light; a ribbon along the beam's axis that always turns its face to the camera
const BEAM_VS = `
  uniform float uLen, uW0, uW1, uNose; varying vec2 vUv; varying float vL, vZ;
  void main(){
    vUv = uv; float f = uv.x;
    vec3 a = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, ax = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    vec3 p = a + ax * f * uLen;
    vec3 sd = cross(ax, normalize(cameraPosition - p)); float l = length(sd); sd = l > 1e-4 ? sd / l : vec3(0.0, 1.0, 0.0);
    float w = mix(uW0, uW1, f) * (0.3 + 0.7 * min(1.0, f * uLen / 2.2));
    float nose = clamp((1.0 - f) * uLen / max(0.5, uNose * mix(uW0, uW1, f)), 0.0, 1.0); w *= sqrt(nose) * 0.85 + 0.15;
    vL = f * uLen; vZ = -(viewMatrix * vec4(p, 1.0)).z;
    gl_Position = projectionMatrix * viewMatrix * vec4(p + sd * (uv.y * 2.0 - 1.0) * w * 0.5 * 1.7, 1.0); // (1.7: room for the outer glow)
  }`;
const BEAM_FS = `
  uniform float uTime, uLen, uA, uHot, uRib, uRing, uEdge, uSw, uArc, uHz, uNear; uniform vec4 uWF; uniform vec3 uK1, uK2, uK3, uK4, uKR, uKH, uKS, uKA;
  varying vec2 vUv; varying float vL, vZ;
  float layer(float y, float wf, float ph){ float e = wf + sin(uTime * 30.0 + vL * 2.2 + ph) * 0.035 * wf; return smoothstep(e, e - 0.06, y); }
  float h1(float x){ return fract(sin(x * 91.7) * 43758.5453); }
  void main(){
    float yy = (vUv.y * 2.0 - 1.0) * 1.7, y = abs(yy);
    float l1 = layer(y, uWF.x, 0.0), l2 = layer(y, uWF.y, 1.0), l3 = layer(y, uWF.z, 2.0), l4 = layer(y, uWF.w + 0.04 * uHot, 3.0);
    float nz = mix(1.0, smoothstep(1.0, 9.0, vZ), uNear);
    vec3 c = uK1 * l1 + uK2 * l2 + (uK3 * l3 + uK4 * l4) * nz;
    // the outer glow, layered round the body, shimmering like heat haze
    float hz = 1.0 - smoothstep(0.0, 1.7, y); c += uKH * uHz * hz * hz * (0.85 + 0.15 * sin(vL * 3.1 - uTime * 14.0 + yy * 5.0));
    // swirling energy inside
    float sw = sin(vL * 2.6 - uTime * 21.0 + yy * 7.0) * sin(vL * 1.1 + uTime * 8.0 - yy * 3.5);
    c += uKS * uSw * smoothstep(0.35, 1.0, sw) * l2;
    // braided ribbons
    for (int k = 0; k < 2; k++) { float ph = float(k) * 3.14159; float s = sin(vL * 1.9 - uTime * 18.0 + ph) * 0.56; c += uKR * uRib * smoothstep(0.07, 0.0, abs(yy - s)) * step(y, 1.0); }
    // crackling arcs: jagged lines flickering along it
    for (int k = 0; k < 3; k++) {
      float sd = floor(uTime * 16.0) * 1.37 + float(k) * 13.1, sg = floor(vL * 1.6), f = fract(vL * 1.6);
      float yv = (mix(h1(sg + sd), h1(sg + 1.0 + sd), f) * 2.0 - 1.0) * 1.05;
      c += uKA * uArc * step(0.5, h1(sg * 1.7 + sd * 0.3)) * smoothstep(0.045, 0.0, abs(yy - yv));
    }
    c += vec3(1.0, 0.85, 0.4) * uEdge * smoothstep(0.07, 0.0, abs(y - uWF.y)) * l1; // (a bright rim round its body)
    float rb = fract(vL * 0.22 - uTime * 1.6); c += uKR * 0.55 * uRing * smoothstep(0.05, 0.0, abs(rb - 0.5)) * l2;
    float tail = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.97, vUv.x);
    c *= uA * tail * (1.0 + 0.5 * uHot * nz) * mix(1.0, 0.55 + 0.45 * nz, uNear);
    gl_FragColor = vec4(c, 1.0);
  }`;
const SKY_VS = 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }';
const SKY_FS = `
  uniform vec3 uTop, uMid, uLow, uHaze, uDir, uGlory, uGold, uCamUp, uVC; uniform float uTime, uGold_k, uDim, uIn, uInH, uStorm, uVoid, uLit, uDawn, uSpin;
  varying vec3 vD;
  float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < OCT; i++) { s += a * vn(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
  vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
  void main(){
    vec3 d = normalize(vD); float y = d.y;
    vec3 c = mix(uLow, uMid, smoothstep(-0.06, 0.2, y)); c = mix(c, uTop, smoothstep(0.2, 0.62, y));
    c = mix(c, uHaze, 0.55 * smoothstep(0.08, -0.12, y));
    float s = max(0.0, dot(d, uDir));
    vec3 t1 = normalize(cross(uDir, vec3(0.0, 1.0, 0.0))), t2 = cross(t1, uDir);
    float an = atan(dot(d, t2), dot(d, t1));
    float rays = smoothstep(0.35, 1.0, sin(an * 9.0 + uTime * 0.15)) * 0.6 + smoothstep(0.6, 1.0, sin(an * 5.0 - uTime * 0.1 + 1.3)) * 0.4;
    vec3 gl = mix(uGlory, uGold, uGold_k);
    c += gl * (0.16 * pow(s, 24.0) + 0.3 * pow(s, 260.0) + 0.13 * pow(s, 4.0) * rays * smoothstep(0.9995, 0.97, s));
    // the storm: dark violet clouds wound into a vortex round the clash, lit from inside by the angel's beam and the lightning
    if (uStorm > 0.0) {
      vec3 v1 = normalize(cross(uVC, vec3(0.0, 1.0, 0.0))), v2 = cross(v1, uVC);
      float r = acos(clamp(dot(d, uVC), -1.0, 1.0)), a = atan(dot(d, v2), dot(d, v1));
      float a2 = a + uSpin / (0.35 + r * 2.2) + log(r + 0.03) * 1.6;
      vec2 p = vec2(cos(a2), sin(a2)) * (1.2 + r * 3.5);
      float cl = fbm(p * 1.7 + vec2(0.0, uTime * 0.05)), arms = 0.5 + 0.5 * sin(a2 * 3.0);
      float k = clamp(cl * 1.25 - 0.18 + arms * 0.25, 0.0, 1.0);
      vec3 st = mix(lin(vec3(0.04, 0.01, 0.09)), lin(vec3(0.27, 0.1, 0.44)), k * k);
      st += lin(vec3(0.75, 0.45, 1.0)) * pow(max(0.0, 1.0 - r / 0.55), 2.0) * 0.55; // (the eye of the vortex, round the angel's glare)
      st *= 0.8 + 0.4 * smoothstep(-0.3, 0.4, y);
      st += lin(vec3(0.86, 0.78, 1.0)) * uLit * (0.12 + 0.8 * k * k);
      c = mix(c, st, uStorm);
    }
    c = mix(c, c * 0.16 + lin(vec3(0.05, 0.0, 0.09)), uVoid);
    // the dawn bursting out from the angel's side of the sky
    if (uDawn > 0.0) {
      float ang = acos(clamp(dot(d, uDir), -1.0, 1.0)), fr = uDawn * 3.6 - ang;
      vec3 dw = mix(lin(vec3(1.0, 0.93, 0.7)), lin(vec3(1.0, 0.72, 0.36)), smoothstep(-0.05, 0.35, y)); dw = mix(dw, lin(vec3(0.85, 0.42, 0.3)), smoothstep(0.35, 0.8, y));
      dw += lin(vec3(1.0, 0.9, 0.6)) * (0.25 * pow(s, 6.0) + 0.5 * pow(s, 60.0)) + lin(vec3(1.0, 0.85, 0.5)) * 0.25 * pow(s, 3.0) * rays;
      c = mix(c, dw, clamp(fr / 0.45, 0.0, 1.0));
      c += lin(vec3(1.0, 0.85, 0.45)) * 1.4 * exp(-fr * fr * 30.0) * (1.0 - uDawn * uDawn);
    }
    c *= uDim;
    if (uIn > 0.0) {
      float v = clamp(abs(dot(d, uCamUp)) / uInH, 0.0, 1.0);
      vec3 g = mix(vec3(1.0, 0.992, 0.941), vec3(1.0, 0.914, 0.659), smoothstep(0.0, 0.4, v));
      g = mix(g, vec3(1.0, 0.722, 0.29), smoothstep(0.4, 1.0, v));
      g = min(vec3(1.0), g + vec3(1.0, 0.94, 0.75) * 0.18);
      c = mix(c, pow(g, vec3(2.2)), uIn);
    }
    gl_FragColor = vec4(c, 1.0);
  }`;
// a fork of lightning: camera-facing quads along a jagged path; vK runs across (-1..1)
const BOLT_VS = 'attribute float aK; varying float vK; void main(){ vK = aK; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
const BOLT_FS = 'uniform float uA; uniform vec3 uC; varying float vK; void main(){ float x = abs(vK); vec3 c = uC * (1.0 - x) * 0.8 + vec3(1.0, 0.97, 1.0) * smoothstep(0.32, 0.0, x) * 1.6; gl_FragColor = vec4(c * uA, 1.0); }';

function run(opts, resolve) {
  const low = !!opts.low, RM = !!opts.reduced, SH = !!opts.short && !RM, SHK = RM ? 0 : (opts.shake == null ? 1 : +opts.shake);
  const FULL = !RM && !SH;
  let skipped = false;
  const ev = (n, i) => { if (skipped && n !== 'white' && n !== 'skip' && n !== 'end') return; try { opts.event && opts.event(n, i) } catch (e) {} };
  // ---- the timeline ----
  // B: the cut to the close-up; WU: the arm swings back; TH: the throw; BM: the beam leaves the wand; HIT: it strikes;
  // IN: (full version) inside our beam; DK: the angel blackens; B0..B1: it burns away
  // BL: his blow that throws the angel's beam back; WU: he stops blocking and winds up (its beam rushes back at him)
  // SL: the angel's beam crashes back on him (a falling meteor column); SM0..TH: slow motion (full version only)
  const TL = RM ? { B: 0, BL: 0.9, WU: 1.5, SL: 1.9, SM0: 2.1, TH: 2.6, BM: 2.66, X: 3.1, HIT: 3.4 }
    : SH ? { B: 0, BL: 0.4, WU: 0.75, SL: 1.0, SM0: 1.1, TH: 1.28, BM: 1.34, HIT: 1.9 }
      : { B: 0, BL: 2.1, WU: 2.55, SL: 3.4, SM0: 3.5, TH: 3.68, BM: 3.74, HIT: 4.44 };
  // (BC) IN: the angel is being torn apart (the game then goes on to space); END: the white
  if (FULL) { TL.IN = TL.HIT + 0.3; TL.END = TL.HIT + 2.8 }
  const T_WHITE = FULL ? TL.END : TL.HIT + (RM ? 0.8 : 0.32);
  // the slow motion: the clock runs at SLOW of real time from SM0 to TH (half a real second), then snaps back
  const SLOW = FULL ? 0.12 : 0.25, rate = T => (FULL && T < TL.TH ? lerp(1, SLOW, seg(T, TL.SM0 - 0.03, TL.SM0)) : 1);
  const Rof = tx => { let r = 0; const n = 800, h = tx / n; for (let i = 0; i < n; i++) r += h / rate((i + 0.5) * h); return r }; // (the real time at action time tx)
  const REAL_EXTRA = Rof(T_WHITE) - T_WHITE;
  const WHITE_IN = FULL ? 0.3 : RM ? 0.6 : 0.16; // (how long the white takes to come up at the end)

  // ---- the overlay ----
  const css = document.createElement('style');
  css.textContent = `
  #swbl{position:fixed;inset:0;z-index:10000;background:#fff;overflow:hidden;opacity:1;transition:opacity .3s;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
  #swbl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swbl .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(30,6,40,.45) 100%)}
  #swbl .wh{position:absolute;inset:0;pointer-events:none;background:#fffaf0;opacity:1}
  #swbl .dip{position:absolute;inset:0;pointer-events:none;background:#ffe9b8;opacity:0}
  #swbl .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#fff6e0;background:rgba(40,20,50,.45);border:1px solid rgba(255,230,180,.55);border-radius:999px;padding:10px 18px;cursor:pointer;opacity:.85}
  #swbl .skip:hover,#swbl .skip:focus-visible{background:rgba(70,40,90,.75);outline:2px solid #ffe08a}`;
  const ov = document.createElement('div'); ov.id = 'swbl'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Le coup final');
  const canvas = document.createElement('canvas'), vig = document.createElement('div'), dip = document.createElement('div'), wh = document.createElement('div'), skip = document.createElement('button');
  vig.className = 'vig'; dip.className = 'dip'; wh.className = 'wh'; skip.className = 'skip'; skip.type = 'button'; skip.textContent = 'Passer ⏭';
  dip.style.opacity = '0'; ov.append(canvas, vig, dip, wh, skip); document.body.append(css, ov);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' }); if (!renderer.getContext()) throw 0 }
  catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  renderer.setPixelRatio(low ? 0.85 : Math.min(window.devicePixelRatio || 1, 1.5)); // (BC: éco renders a little under the screen's size: the storm and the torrent fill it)
  renderer.toneMapping = THREE.NoToneMapping; // (the game's colours, as they are)
  renderer.setClearColor(0xffffff, 1);
  let lost = false, finished = false;
  const onLost = e => { e.preventDefault(); lost = true; if (!finished) { finished = true; cleanup(); resolve('nogl') } };
  canvas.addEventListener('webglcontextlost', onLost);

  const disposables = [], keep = o => { disposables.push(o); return o };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 600);
  scene.fog = new THREE.Fog(new THREE.Color(SKY.haze), 70, 220);
  const world = new THREE.Group(); scene.add(world); // (all that is outside our beam: hidden once we are inside it)

  // ---- the world: Titi on his rock at the origin, facing +x; the angel far away, up to the right ----
  const SER = new THREE.Vector3(36, 8, -14), sDir = SER.clone().normalize();
  const skyU = { uTop: { value: new THREE.Color(SKY.top) }, uMid: { value: new THREE.Color(SKY.mid) }, uLow: { value: new THREE.Color(SKY.low) }, uHaze: { value: new THREE.Color(SKY.haze) }, uDir: { value: sDir }, uGlory: { value: new THREE.Color('#ffd8f0') }, uGold: { value: new THREE.Color('#fff0b0') }, uGold_k: { value: 0 }, uTime: { value: 0 }, uDim: { value: 1 }, uIn: { value: 0 }, uInH: { value: 0.36 }, uCamUp: { value: new THREE.Vector3(0, 1, 0) }, uVC: { value: new THREE.Vector3(36, 13, -14).normalize() }, uStorm: { value: 0 }, uVoid: { value: 0 }, uLit: { value: 0 }, uDawn: { value: 0 }, uSpin: { value: 0 } };
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(400, 32, 16)), keep(new THREE.ShaderMaterial({ defines: { OCT: low ? 2 : 4 }, uniforms: skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false })));
  sky.renderOrder = -10; scene.add(sky);

  const hemi = new THREE.HemisphereLight(new THREE.Color('#d6a0d8'), new THREE.Color('#ffcf80'), 1.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(new THREE.Color('#ffe0f0'), 1.4); key.position.copy(SER).normalize().multiplyScalar(20); scene.add(key);
  const orbL = new THREE.PointLight(new THREE.Color('#ffd27a'), 0, 7, 1.6); scene.add(orbL);

  // the floating rock and its cloud puffs (the duel stage of the 2D game)
  let pm;
  {
    const g = keep(new THREE.CylinderGeometry(2.0, 0.3, 1.7, 11, 4)), p = g.attributes.position, r = rng(7);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.84) { p.setX(i, p.getX(i) * (0.85 + r() * 0.3)); p.setZ(i, p.getZ(i) * (0.85 + r() * 0.3)); p.setY(i, y + (r() - 0.5) * 0.18) } }
    g.translate(0, -0.87, 0); g.computeVertexNormals();
    world.add(new THREE.Mesh(g, keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(ROCK), roughness: 1, flatShading: true }))));
    const top = new THREE.Mesh(keep(new THREE.CircleGeometry(1.95, 24)), keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8c8a8'), roughness: 1 })));
    top.rotation.x = -Math.PI / 2; top.position.y = -0.005; world.add(top);
    const pg = keep(new THREE.IcosahedronGeometry(1, 2)); pm = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(PUFF), roughness: 0.9, emissive: new THREE.Color('#ffe8d0'), emissiveIntensity: 0.25 }));
    const rp = rng(11);
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + 0.8 + i / 13 * (TAU - 2.0) + (rp() - 0.5) * 0.15; // (round the back and the sides: never between the camera and his feet)
      const m = new THREE.Mesh(pg, pm), R = 1.75 + rp() * 0.35, s = 0.28 + rp() * 0.22;
      m.position.set(Math.sin(a) * R, -0.05 + rp() * 0.06, -Math.cos(a) * R * 0.95 - 0.1); m.scale.set(s * 1.4, s * 0.62, s * 1.1); world.add(m);
    }
  }
  const runeM = keep(new THREE.MeshBasicMaterial({ map: keep(runeTex('#ffe9a0')), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.4, 1.1, 0.6) }));
  const rune = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.6, 2.6)), runeM); rune.rotation.x = -Math.PI / 2; rune.position.y = 0.012; world.add(rune);

  const NCL = low ? 18 : 34, rc = rng(3), clouds = [], CV = new THREE.Vector3(12, -5, -9); // (CV: the eye of the vortex, under the clash)
  for (let k = 0; k < 4; k++) {
    const t = keep(cloudTex(20 + k, '#fff0e0', '#e8a0a8'));
    for (let i = k; i < NCL; i += 4) {
      const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8, color: new THREE.Color(1, 0.86, 0.8) })));
      const near = i < NCL * 0.45;
      const x = near ? (rc() - 0.4) * 60 : (rc() - 0.3) * 160, z = near ? -6 - rc() * 30 : -40 - rc() * 90, y = near ? -4.5 - rc() * 3 : -8 + rc() * 8, s = near ? 8 + rc() * 8 : 22 + rc() * 22;
      m.position.set(x, y, z); m.scale.set(s, s * 0.5, 1); world.add(m); clouds.push({ m, x, y, z, s, r: Math.hypot(x - CV.x, z - CV.z), th: Math.atan2(z - CV.z, x - CV.x), near });
    }
  }

  // ---- the storm: forks of lightning (preallocated ribbons), the gold shockwave of his blow, the violet blast of the slam ----
  const NBOLT = low ? 3 : 5, BP = 18, BB = 9, BQ = (BP - 1) + (BB - 1), bolts = [];
  const boltIdx = []; for (let q = 0; q < BQ; q++) { const o = q * 4; boltIdx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) }
  for (let k = 0; k < NBOLT; k++) {
    const g = keep(new THREE.BufferGeometry()), pos = new Float32Array(BQ * 4 * 3), ak = new Float32Array(BQ * 4);
    for (let q = 0; q < BQ; q++) { ak[q * 4] = -1; ak[q * 4 + 1] = 1; ak[q * 4 + 2] = -1; ak[q * 4 + 3] = 1 }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aK', new THREE.BufferAttribute(ak, 1)); g.setIndex(boltIdx);
    const U = { uA: { value: 0 }, uC: { value: new THREE.Color(0.62, 0.38, 1.0) } };
    const m = new THREE.Mesh(g, keep(new THREE.ShaderMaterial({ uniforms: U, vertexShader: BOLT_VS, fragmentShader: BOLT_FS, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 8; world.add(m);
    const pts = []; for (let i = 0; i < BP + BB; i++) pts.push(new THREE.Vector3());
    bolts.push({ m, U, pos, pts, t: 9, life: 0.25, w: 0.5, on: false });
  }
  let lcg = 12345; const rnd = () => (lcg = (lcg * 16807) % 2147483647) / 2147483647;
  const bA = new THREE.Vector3(), bB = new THREE.Vector3(), bS = new THREE.Vector3(), bP = new THREE.Vector3(), bQ = new THREE.Vector3(), camF = new THREE.Vector3();
  let bi = 0, lit = 0;
  function strike(from, to, w = 0.5, life = 0.26) { // a fork from 'from' to 'to', jagged, with one branch
    const b = bolts[bi++ % NBOLT]; b.on = true; b.t = 0; b.life = life; b.w = w; b.m.visible = true;
    bS.copy(to).sub(from); const L = bS.length(); bA.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(bS).normalize(); bB.crossVectors(bS, bA).normalize();
    let ja = 0, jb = 0;
    for (let i = 0; i < BP; i++) { const f = i / (BP - 1), env = Math.sin(f * Math.PI); ja += (rnd() - 0.5) * L * 0.09; jb += (rnd() - 0.5) * L * 0.09; b.pts[i].copy(from).addScaledVector(bS, f).addScaledVector(bA, ja * env).addScaledVector(bB, jb * env) }
    const s0 = b.pts[5 + Math.floor(rnd() * 5)]; bP.copy(bS).normalize().multiplyScalar(L * 0.4).addScaledVector(bA, L * (0.15 + rnd() * 0.2) * (rnd() < 0.5 ? -1 : 1)).addScaledVector(bB, (rnd() - 0.5) * L * 0.2);
    ja = 0; jb = 0;
    for (let i = 0; i < BB; i++) { const f = i / (BB - 1); ja += (rnd() - 0.5) * L * 0.05; jb += (rnd() - 0.5) * L * 0.05; b.pts[BP + i].copy(s0).addScaledVector(bP, f).addScaledVector(bA, ja).addScaledVector(bB, jb) }
    lit = Math.min(1.6, lit + 1);
  }
  function drawBolts(dt) {
    camF.copy(camera.position);
    for (const b of bolts) {
      if (!b.on) continue; b.t += dt; if (b.t > b.life) { b.on = false; b.m.visible = false; continue }
      const u = b.t / b.life, fl = (u < 0.18 ? 1 : (Math.floor(b.t * 40) % 3 === 0 ? 0.35 : 0.95)) * (1 - u * u);
      b.U.uA.value = RM ? 0 : fl;
      let q = 0;
      for (let i = 0; i < BP + BB - 1; i++) {
        if (i === BP - 1) continue;
        const p0 = b.pts[i], p1 = b.pts[i + 1], w = b.w * (i >= BP ? 0.55 : 1) * (1 - 0.5 * (i % BP) / BP);
        bS.copy(p1).sub(p0); bQ.copy(p0).sub(camF); bA.crossVectors(bS, bQ).normalize().multiplyScalar(w);
        const o = q * 12, P = b.pos;
        P[o] = p0.x - bA.x; P[o + 1] = p0.y - bA.y; P[o + 2] = p0.z - bA.z; P[o + 3] = p0.x + bA.x; P[o + 4] = p0.y + bA.y; P[o + 5] = p0.z + bA.z;
        P[o + 6] = p1.x - bA.x; P[o + 7] = p1.y - bA.y; P[o + 8] = p1.z - bA.z; P[o + 9] = p1.x + bA.x; P[o + 10] = p1.y + bA.y; P[o + 11] = p1.z + bA.z;
        q++;
      }
      b.m.geometry.attributes.position.needsUpdate = true;
    }
  }
  const flatRing = (rgb, inner) => { const m = new THREE.Mesh(keep(new THREE.RingGeometry(inner, 1, 96)), keep(new THREE.MeshBasicMaterial({ map: keep(glowTex(rgb, 0.8)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); m.rotation.x = -Math.PI / 2; m.visible = false; world.add(m); return m };
  const blowRing = flatRing('255,214,110', 0.6), blowRing2 = flatRing('255,240,190', 0.93), slamRing = flatRing('190,110,255', 0.75);

  // ---- the cards ----
  const glowP = new THREE.Vector3(), glowC = new THREE.Color('#ffcf6a');
  const cardMat = (map, sway, o = {}) => keep(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uTime: { value: 0 }, uSway: { value: sway }, uGlowP: { value: glowP }, uGlowC: { value: glowC }, uGlowK: { value: 0 }, uFall: { value: 1.2 }, uAmb: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uWhite: { value: 0 }, uA: { value: 1 }, uMaxL: { value: o.maxL == null ? 0.32 : o.maxL }, uClampK: { value: o.clampK == null ? 0.92 : o.clampK }, uDark: { value: 0 }, uBurn: { value: -1 }, uWash: { value: 0 }, uDis: { value: -1 }, uRingCut: { value: 0 } },
    vertexShader: CARD_VS, fragmentShader: CARD_FS, transparent: true, side: THREE.DoubleSide, depthWrite: true,
  }));
  const PX = 0.01; // (1 world unit = 100 px of the game)
  // Titi: a rig that leans from his feet; his body card; the arm = a sleeve card at the shoulder, a hand card at the wrist
  const rig = new THREE.Group(); world.add(rig);
  const BK = low ? 1.8 : 2.8, [bC, bG] = cnv(Math.round(360 * BK), Math.round(270 * BK)), bT = keep(tex(bC));
  const bodyM = cardMat(bT, 0.018), body = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.6, 2.7)), bodyM);
  body.position.set(0, (250 - 20) / 2 * PX, 0); body.renderOrder = 1; rig.add(body);
  const AK = low ? 4 : 6;
  const [slC, slG] = cnv(44 * AK, 32 * AK), slT = keep(tex(slC)), [hdC, hdG] = cnv(60 * AK, 32 * AK), hdT = keep(tex(hdC));
  const shoulder = new THREE.Group(); shoulder.position.set(0.12, 0.72, 0); rig.add(shoulder);
  const slGeo = keep(new THREE.PlaneGeometry(0.44, 0.32)); slGeo.translate(0.12, 0, 0);
  const sleeveM = cardMat(slT, 0), sleeve = new THREE.Mesh(slGeo, sleeveM); sleeve.position.z = 0.03; sleeve.renderOrder = 3; shoulder.add(sleeve);
  const wrist = new THREE.Group(); wrist.position.set(0.25, 0, 0); shoulder.add(wrist);
  const hdGeo = keep(new THREE.PlaneGeometry(0.6, 0.32)); hdGeo.translate(0.22, 0, 0);
  const handM = cardMat(hdT, 0), hand = new THREE.Mesh(hdGeo, handM); hand.position.z = 0.018; hand.renderOrder = 2; wrist.add(hand);
  const tipObj = new THREE.Object3D(); tipObj.position.set(0.405, 0, 0.03); wrist.add(tipObj);
  // the angel: the game region 1400 x 890, its eye at (700, 580); two cards (its body, then its fused fx in front)
  const SK = low ? 0.6 : 1.05, [sC, sG] = cnv(Math.round(1400 * SK), Math.round(890 * SK)), sT = keep(tex(sC)), [fC, fG] = cnv(Math.round(1400 * SK), Math.round(890 * SK)), fT = keep(tex(fC));
  const SS = 2.4, CW = 14 * SS, CH = 8.9 * SS;
  const serGeo = keep(new THREE.PlaneGeometry(CW, CH)); serGeo.translate(0, (580 - 445) * PX * SS, 0); // (the eye at the pivot)
  const serM = cardMat(sT, 0, { maxL: 0, clampK: 1 }), fxM = cardMat(fT, 0, { maxL: 0, clampK: 1 });
  serM.uniforms.uFall.value = 0.002;
  const serPiv = new THREE.Group(); serPiv.position.copy(SER); scene.add(serPiv);
  const serCard = new THREE.Mesh(serGeo, serM), fxCard = new THREE.Mesh(serGeo, fxM); fxCard.position.z = 0.05; serCard.renderOrder = 4; fxCard.renderOrder = 5;
  const serTilt = new THREE.Group(); serPiv.add(serTilt); serTilt.add(serCard, fxCard);
  const violet = keep(glowTex('190,110,255', 0.25)), goldG = keep(glowTex('255,214,120', 0.22)), whiteG = keep(glowTex('255,250,235', 0.18)), starT = keep(starTex('255,236,170'));
  const spr = (map, op, s, parent = scene) => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false }))); m.scale.setScalar(s); parent.add(m); return m };
  const serHalo = spr(violet, 0.5, 52, world); serHalo.position.copy(SER).add(new THREE.Vector3(0, 0, -1)); serHalo.renderOrder = -1;
  // the burning edge (drawAsh: an orange band just behind the line that eats the angel)
  const [bnC, bnG] = cnv(64, 4); { const gr = bnG.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,150,60,0)'); gr.addColorStop(0.7, 'rgba(255,160,70,.75)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); bnG.fillStyle = gr; bnG.fillRect(0, 0, 64, 4) }
  const burnBand = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.1, 26)), keep(new THREE.MeshBasicMaterial({ map: keep(tex(bnC)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })));
  burnBand.position.z = 0.2; burnBand.renderOrder = 6; serTilt.add(burnBand);

  const paint = (f, g, c, t, x) => { if (!f) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.save(); try { f(g, t, c.width, c.height, x) } catch (e) { console.error(e) } g.restore() };
  if (!opts.drawBody) { // (tests without the game: plain silhouettes)
    opts.drawBody = (g, t, w, h) => { const k = w / 360; g.scale(k, k); g.fillStyle = '#5a3a9a'; g.beginPath(); g.moveTo(144, 250); g.lineTo(164, 176); g.lineTo(196, 176); g.lineTo(216, 250); g.fill(); g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(182, 162, 15, 0, TAU); g.fill() };
    opts.drawSleeve = (g, t, w, h) => { const k = w / 44; g.scale(k, k); g.fillStyle = '#5a3a9a'; g.fillRect(6, 9, 28, 14) };
    opts.drawHand = (g, t, w, h) => { const k = w / 60; g.scale(k, k); g.strokeStyle = '#8a5a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 16); g.lineTo(47, 16); g.stroke(); g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(13, 16, 6, 0, TAU); g.fill() };
    opts.drawSeraph = (g, t, w, h, part) => { if (part === 'fx') return; const k = w / 1400; g.scale(k, k); g.fillStyle = '#c060ff'; g.beginPath(); g.arc(700, 580, 200, 0, TAU); g.fill() };
  }
  const mood = { effort: 0, shout: 0 };
  let lastCard = -1, lastSer = -1, lastMood = '';
  function drawCards(T, force) {
    const cardFps = low ? 8 : 14, serFps = inBeam || serAsh ? (low ? 6 : 14) : (low ? 5 : 9);
    const mk = mood.effort.toFixed(2) + mood.shout.toFixed(2);
    if (world.visible && !(FULL && T > TL.HIT + 0.6 && !force) && (force || Math.floor(T * cardFps) !== lastCard || mk !== lastMood)) {
      lastCard = Math.floor(T * cardFps); lastMood = mk;
      paint(opts.drawBody, bG, bC, T, mood); bT.needsUpdate = true;
      paint(opts.drawSleeve, slG, slC, T); slT.needsUpdate = true;
      paint(opts.drawHand, hdG, hdC, T); hdT.needsUpdate = true;
    }
    if (serAsh && T > TL.HIT + (low ? 0.6 : 1.4) && !force) return; // (BC: torn apart, the drawing need not move any more)
    if (force || Math.floor(T * serFps) !== lastSer) {
      lastSer = Math.floor(T * serFps);
      paint(opts.drawSeraph, sG, sC, T, inBeam || serAsh ? 'ash' : 'body'); sT.needsUpdate = true;
      paint(opts.drawSeraph, fG, fC, T, 'fx'); fT.needsUpdate = true;
    }
  }

  // ---- the spell: the orb at the wand tip, sparks spiralling in, motes rising from the circle ----
  const orbGlow = spr(goldG, 0, 1, world), orbCore = spr(starT, 0, 1, world), orbWhite = spr(whiteG, 0, 1, world);
  const NP = low ? 80 : 170, pg = new THREE.BufferGeometry(), pa = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), pd = [], rp = rng(21);
  for (let i = 0; i < NP; i++) {
    const u = new THREE.Vector3(rp() * 2 - 1, rp() * 2 - 1, rp() * 2 - 1).normalize(), t2 = new THREE.Vector3().crossVectors(u, new THREE.Vector3(rp() - 0.5, 1, rp() - 0.5)).normalize();
    pd.push({ u, t2, r0: 0.6 + rp() * 1.5, ph: rp(), sp: 0.8 + rp() * 0.7, sw: 3 + rp() * 4 });
    const c = new THREE.Color().setHSL(0.1 + rp() * 0.06, 1, 0.6 + rp() * 0.25); pc.set([c.r, c.g, c.b], i * 3);
  }
  pg.setAttribute('position', new THREE.BufferAttribute(pa, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const pMat = keep(new THREE.PointsMaterial({ map: keep(glowTex('255,255,255', 0.25)), size: 0.1, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
  const parts = new THREE.Points(pg, pMat); parts.frustumCulled = false; world.add(parts);
  const NMo = low ? 40 : 80, mg = new THREE.BufferGeometry(), ma = new Float32Array(NMo * 3), md = [], rm = rng(31);
  for (let i = 0; i < NMo; i++) { const a = rm() * TAU, R = 0.3 + rm() * 1.1; md.push({ x: Math.cos(a) * R, z: Math.sin(a) * R, ph: rm(), sp: 0.4 + rm() * 0.5 }) }
  mg.setAttribute('position', new THREE.BufferAttribute(ma, 3));
  const mMat = keep(new THREE.PointsMaterial({ map: keep(glowTex('255,236,170', 0.2)), size: 0.1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: new THREE.Color('#ffe8a0') }));
  const motes = new THREE.Points(mg, mMat); motes.frustumCulled = false; world.add(motes);

  // ---- the beam ----
  const C3 = (r, g, b, k) => new THREE.Vector3(r * k, g * k, b * k);
  const makeBeam = o => {
    const U = { uTime: { value: 0 }, uLen: { value: 1 }, uW0: { value: 0.6 }, uW1: { value: 2.3 }, uA: { value: 0 }, uHot: { value: 0 }, uRib: { value: o.rib }, uRing: { value: o.ring }, uWF: { value: o.wf }, uK1: { value: o.k[0] }, uK2: { value: o.k[1] }, uK3: { value: o.k[2] }, uK4: { value: o.k[3] }, uKR: { value: o.kr }, uEdge: { value: o.edge || 0 }, uKH: { value: o.kh }, uKS: { value: o.ks }, uKA: { value: o.ka }, uSw: { value: o.sw }, uArc: { value: o.arc }, uHz: { value: 1 }, uNose: { value: o.nose || 0.5 }, uNear: { value: FULL ? (o.near || 0) : 0 } };
    const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1, low ? 32 : 64, 1)), keep(new THREE.ShaderMaterial({ uniforms: U, vertexShader: BEAM_VS, fragmentShader: BEAM_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })));
    // (drawn over the angel's card and its wide aura, as drawClash draws the beams over both fighters)
    m.geometry.translate(0.5, 0, 0); m.frustumCulled = false; m.visible = false; m.material.depthTest = false; m.renderOrder = 6; world.add(m); return [m, U];
  };
  // ours: goldBeam's four layers and braided ribbons; the angel's: beamFx's three violet strokes
  const [beam, beamU] = makeBeam({ wf: new THREE.Vector4(1, 0.72, 0.4, 0.12), k: [C3(1, 0.55, 0.08, 0.38), C3(1, 0.7, 0.18, 0.42), C3(1, 0.82, 0.38, 0.5), C3(1, 0.98, 0.85, 0.85)], kr: C3(1, 0.88, 0.45, 0.8), rib: 0.8, ring: 0.8, edge: 0.75, kh: C3(1, 0.6, 0.15, 0.32), ks: C3(1, 0.85, 0.45, 0.6), ka: C3(1, 0.95, 0.7, 0.9), sw: 1, arc: 0.6, near: 1 });
  const [vbeam, vbU] = makeBeam({ wf: new THREE.Vector4(1, 0.5, 0.2, 0.08), k: [C3(0.42, 0.08, 0.9, 0.5), C3(0.5, 0.2, 1, 0.5), C3(0.68, 0.42, 1, 0.3), C3(0.95, 0.85, 1, 0.3)], kr: C3(0.75, 0.55, 1, 1), rib: 0.3, ring: 0, kh: C3(0.5, 0.15, 1, 0.3), ks: C3(0.7, 0.45, 1, 0.45), ka: C3(0.95, 0.88, 1, 0.9), sw: 1, arc: 1, nose: 1.8, near: 1 });
  // the slam's glare: a wide soft sheath round the angel's beam, and a long streak of light across the screen at its head
  const [vglare, vgU] = makeBeam({ wf: new THREE.Vector4(1, 0.7, 0.45, 0.2), k: [C3(0.45, 0.15, 1, 0.08), C3(0.6, 0.35, 1, 0.08), C3(0.85, 0.7, 1, 0.08), C3(1, 1, 1, 0.1)], kr: C3(0, 0, 0, 0), rib: 0, ring: 0, kh: C3(0.55, 0.25, 1, 0.45), ks: C3(0, 0, 0, 0), ka: C3(1, 0.95, 1, 0.8), sw: 0, arc: 1, near: 1 });
  const flareT = keep(glowTex('215,170,255', 0.12)), flare = spr(flareT, 0, 1, world), flare2 = spr(flareT, 0, 1, world);
  for (const m of [flare, flare2]) { m.material.depthTest = false; m.renderOrder = 9 }
  // the clash point (where the two beams meet), the head of the angel's beam, our blow's burst of light
  const violetS = keep(glowTex('200,130,255', 0.3));
  const clashV = spr(violetS, 0, 1, world), clashW = spr(whiteG, 0, 1, world), clashS = spr(starT, 0, 1, world);
  for (const m of [clashV, clashW, clashS]) { m.material.depthTest = false; m.renderOrder = 7 }
  const punch = spr(goldG, 0, 1, world), punchRing = new THREE.Mesh(keep(new THREE.RingGeometry(0.8, 1, 48)), keep(new THREE.MeshBasicMaterial({ map: keep(glowTex('255,240,200', 0.85)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }))); world.add(punchRing);
  const NRG = low ? 6 : 12, ringM = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.92, 0.66), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })), ringG = keep(new THREE.TorusGeometry(1, 0.05, 6, 48)), rings = [];
  if (FULL) { ringM.color.setRGB(1.0, 0.62, 0.22); ringM.opacity = 0.45 } // (BC: golden rings, not white ones)
  for (let i = 0; i < NRG; i++) { const m = new THREE.Mesh(ringG, ringM); m.visible = false; world.add(m); rings.push(m) }
  const head = spr(whiteG, 0, 3, world), headStar = spr(starT, 0, 4, world);
  const headGold = spr(goldG, 0, 1, world);
  for (const m of [head, headStar, headGold]) { m.material.depthTest = false; m.renderOrder = 7 }
  const flash = spr(whiteG, 0, 10, world), shockM = keep(new THREE.MeshBasicMaterial({ map: keep(glowTex('255,240,200', 0.85)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const shock = new THREE.Mesh(keep(new THREE.RingGeometry(0.82, 1, 64)), shockM); world.add(shock);
  const NS = low ? 80 : 180, sgm = new THREE.BufferGeometry(), sa = new Float32Array(NS * 3).fill(-999), sv = [];
  sgm.setAttribute('position', new THREE.BufferAttribute(sa, 3));
  const scl = new Float32Array(NS * 3).fill(1); sgm.setAttribute('color', new THREE.BufferAttribute(scl, 3));
  const sparkM = keep(new THREE.PointsMaterial({ map: keep(glowTex('255,255,255', 0.15)), size: 0.5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const sparks = new THREE.Points(sgm, sparkM);
  sparks.frustumCulled = false; world.add(sparks);
  let sp = 0;
  const SPC = [new THREE.Color('#ffe6a0'), new THREE.Color('#fff3b0'), new THREE.Color('#e0c2ff'), new THREE.Color('#ffffff')];
  // (mix: 0 = gold only, 1 = half gold, half the angel's violet, as drawClash's sparks)
  const orbV = new THREE.Vector3();
  for (let i = 0; i < NS; i++) sv.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 1, t: 0 }); // (preallocated: no garbage per frame)
  function burst(p, n, v, mix = 0, life = 1) { for (let k = 0; k < n; k++) { const i = sp++ % NS, q = sv[i]; q.on = true; q.p.copy(p); q.v.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(v * (0.4 + Math.random() * 0.8)); q.life = (0.5 + Math.random() * 0.6) * life; q.t = 0; const c = SPC[Math.random() < mix * 0.5 ? 2 : Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? 1 : 3)]; scl[i * 3] = c.r; scl[i * 3 + 1] = c.g; scl[i * 3 + 2] = c.b } sgm.attributes.color.needsUpdate = true }
  const bDir = new THREE.Vector3();
  function burstTo(p, to, n, v, spread, mix) { // (C) a spray of sparks toward a point (the lens)
    bDir.copy(to).sub(p).normalize();
    for (let k = 0; k < n; k++) { const i = sp++ % NS, q = sv[i]; q.on = true; q.p.copy(p); q.v.set(bDir.x + (Math.random() - 0.5) * spread * 2, bDir.y + (Math.random() - 0.5) * spread * 2, bDir.z + (Math.random() - 0.5) * spread * 2).normalize().multiplyScalar(v * (0.6 + Math.random() * 0.7)); q.life = 0.5 + Math.random() * 0.5; q.t = 0; const c = SPC[Math.random() < mix * 0.5 ? 2 : Math.random() < 0.5 ? 0 : 3]; scl[i * 3] = c.r; scl[i * 3 + 1] = c.g; scl[i * 3 + 2] = c.b }
    sgm.attributes.color.needsUpdate = true;
  }
  const NST = low ? 24 : 48, stG = new THREE.BufferGeometry(), stA = new Float32Array(NST * 6), sd = [], rs = rng(41);
  for (let i = 0; i < NST; i++) sd.push({ a: rs() * TAU, r: 0.35 + rs() * 0.6, l: 0.15 + rs() * 0.3 });
  stG.setAttribute('position', new THREE.BufferAttribute(stA, 3));
  const stM = keep(new THREE.LineBasicMaterial({ color: new THREE.Color('#fff2c8'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
  const streaks = new THREE.LineSegments(stG, stM); streaks.frustumCulled = false; streaks.renderOrder = 5; scene.add(streaks);

  // energy streaming along the beams (the angel's toward us, then ours toward it), preallocated
  const NSTR = low ? 50 : 140, strG = new THREE.BufferGeometry(), strA = new Float32Array(NSTR * 3).fill(-999), strD = [], rsr = rng(61);
  for (let i = 0; i < NSTR; i++) strD.push({ f: rsr(), a: rsr() * TAU, r: 0.15 + rsr() * 0.75, v: 0.35 + rsr() * 0.5 });
  strG.setAttribute('position', new THREE.BufferAttribute(strA, 3));
  const strM = keep(new THREE.PointsMaterial({ map: keep(glowTex('255,255,255', 0.25)), size: 0.32, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, color: new THREE.Color('#d8b0ff'), fog: false }));
  const stream = new THREE.Points(strG, strM); stream.frustumCulled = false; stream.renderOrder = 7; world.add(stream);
  const stDir = new THREE.Vector3(), sP1 = new THREE.Vector3(), sP2 = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), cVio = new THREE.Color('#d8b0ff'), cGold = new THREE.Color('#ffd27a');
  function streamAlong(a, b, w0, w1, sp, dt) {
    stDir.copy(b).sub(a); const L = stDir.length(); if (L < 0.01) return; stDir.multiplyScalar(1 / L);
    sP1.crossVectors(stDir, UPV).normalize(); sP2.crossVectors(sP1, stDir);
    for (let i = 0; i < NSTR; i++) {
      const q = strD[i]; q.f = (q.f + dt * q.v * sp / Math.max(4, L) * 10) % 1; const w = lerp(w0, w1, q.f) * 0.5 * q.r, an = q.a + q.f * 9;
      strA[i * 3] = a.x + stDir.x * q.f * L + (sP1.x * Math.cos(an) + sP2.x * Math.sin(an)) * w;
      strA[i * 3 + 1] = a.y + stDir.y * q.f * L + (sP1.y * Math.cos(an) + sP2.y * Math.sin(an)) * w;
      strA[i * 3 + 2] = a.z + stDir.z * q.f * L + (sP1.z * Math.cos(an) + sP2.z * Math.sin(an)) * w;
    }
    strG.attributes.position.needsUpdate = true;
  }
  // the release: a shockwave over the sea of clouds (it parts them) and chips of rock blown off his ledge
  const relRing = new THREE.Mesh(keep(new THREE.RingGeometry(0.7, 1, 64)), keep(new THREE.MeshBasicMaterial({ map: keep(glowTex('255,225,150', 0.8)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })));
  relRing.rotation.x = -Math.PI / 2; relRing.position.y = -0.6; world.add(relRing);
  const NDB = low ? 14 : 36, dbM = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1, 1, 1)), keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#c8b898'), roughness: 1, flatShading: true })), NDB), dbs = [];
  for (let i = 0; i < NDB; i++) dbs.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 0.05, on: false, t: 0 });
  dbM.frustumCulled = false; world.add(dbM);
  function debris(p0) {
    for (const q of dbs) { const a = Math.random() * TAU; q.on = true; q.t = 0; q.p.set(p0.x + Math.cos(a) * 1.6, 0.02, p0.z + Math.sin(a) * 1.4); q.v.set(-3 - Math.random() * 5 + Math.cos(a) * 2, 2 + Math.random() * 4, Math.sin(a) * 3); q.r.set(Math.random() * 6, Math.random() * 6, 0); q.w.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12); q.s = 0.05 + Math.random() * 0.1 }
  }

  // ---- inside our beam (full version): light rushing to the right in depth, the angel's ashes flying with it ----
  const inside = new THREE.Group(); inside.visible = false; scene.add(inside);
  const NIS = low ? 26 : 56, isM = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 0.94), transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const isMesh = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1, 1)), isM, NIS), isD = [], ri = rng(51);
  for (let i = 0; i < NIS; i++) isD.push({ x: ri() * 80 - 40, y: (ri() - 0.5) * 26, z: -24 + ri() * 23, l: 3 + ri() * 7, h: 0.05 + ri() * 0.12, v: 30 + ri() * 28 });
  isMesh.frustumCulled = false; isMesh.renderOrder = 7; inside.add(isMesh);
  const cBlackF = new THREE.Color(0.3, 0.15, 0.45);
  const NF = low ? 170 : 420, flM = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, fog: false }));
  const flakes = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1, 1)), flM, NF), fl = [];
  const cBlack = new THREE.Color('#1e181c'), cGrey = new THREE.Color('#5a4a50');
  for (let i = 0; i < NF; i++) { fl.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), sx: 0.1, sy: 0.06, t: 0, life: 1.6 }); flakes.setColorAt(i, Math.random() < 0.6 ? cBlack : cGrey) }
  flakes.frustumCulled = false; flakes.renderOrder = 8; inside.add(flakes);
  const NE = low ? 70 : 160, eg = new THREE.BufferGeometry(), ea = new Float32Array(NE * 3).fill(-999), em = [];
  eg.setAttribute('position', new THREE.BufferAttribute(ea, 3));
  const embers = new THREE.Points(eg, keep(new THREE.PointsMaterial({ map: keep(glowTex('255,190,110', 0.3)), size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color('#ffb050'), fog: false })));
  embers.frustumCulled = false; embers.renderOrder = 9; inside.add(embers);
  for (let i = 0; i < NE; i++) em.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), t: 0, life: 1 });
  let fi = 0, ei = 0;
  const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), S3 = new THREE.Vector3();
  let inBeam = false, serAsh = false, dbOn = false;
  const upE = new THREE.Vector3(), MB = new THREE.Matrix4(), QB = new THREE.Quaternion();

  // ---- (BC) the ending: the angel torn apart in our gold torrent ----
  // its ring breaks into shards (flat violet strips along the drawing's tilted ellipse, a gold crack-light on each), its
  // wings shed feathers that ignite (violet -> gold -> ember -> ash), its eye glows and shatters, then it dissolves into
  // black and grey flakes, orange embers and gold motes streaming on along the beam (drawAsh's palette, with our gold)
  const P2L = 0.024, RA = [0.4, -0.916], RB = [0.916, 0.4]; // (game px -> card units; the ring's major and minor axes)
  const NSH = low ? 8 : 12, shards = [], shM = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color('#7a3cb0'), side: THREE.DoubleSide, fog: false, transparent: true }));
  const shGM = keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.5, 0.12), side: THREE.DoubleSide, fog: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const ell = (t, r1, r2, o) => { const a = Math.cos(t) * r1, b = Math.sin(t) * r2; o.set((RA[0] * a + RB[0] * b) * P2L, -(RA[1] * a + RB[1] * b) * P2L, 0); return o };
  {
    const v0 = new THREE.Vector3(), v1 = new THREE.Vector3(), cen = new THREE.Vector3(), rs = rng(77);
    for (let k = 0; k < NSH; k++) {
      const t0 = (k + 0.04 + rs() * 0.06) * TAU / NSH, t1 = (k + 0.96 - rs() * 0.06) * TAU / NSH, NSG = 6, pos = [], gpos = [], idx = [];
      ell((t0 + t1) / 2, 184, 54, cen);
      for (let i = 0; i <= NSG; i++) {
        const t = lerp(t0, t1, i / NSG); ell(t, 175, 45, v0).sub(cen); ell(t, 193, 63, v1).sub(cen); pos.push(v0.x, v0.y, 0, v1.x, v1.y, 0);
        ell(t, 168, 38, v0).sub(cen); ell(t, 200, 70, v1).sub(cen); gpos.push(v0.x, v0.y, 0.01, v1.x, v1.y, 0.01);
        if (i < NSG) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3) }
      }
      const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const gg = keep(new THREE.BufferGeometry()); gg.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3)); gg.setIndex(idx);
      const grp = new THREE.Group(), m = new THREE.Mesh(g, shM), gl = new THREE.Mesh(gg, shGM); m.renderOrder = 7; gl.renderOrder = 8; grp.add(m, gl); grp.visible = false;
      const out = cen.clone().normalize();
      grp.position.copy(cen); serTilt.add(grp);
      shards.push({ grp, c: cen.clone(), out, sp: (rs() - 0.5) * 7, tw: (rs() - 0.5) * 3, v: 2.5 + rs() * 4, vx: 3 + rs() * 7, vz: (rs() - 0.3) * 3 });
    }
  }
  // feathers: a little leaf of a feather, instanced, coloured per instance as they burn
  const [ftC, ftG] = cnv(64, 16); ftG.fillStyle = '#fff'; ftG.beginPath(); ftG.moveTo(2, 8); ftG.quadraticCurveTo(26, -1, 62, 8); ftG.quadraticCurveTo(26, 17, 2, 8); ftG.fill(); ftG.fillStyle = 'rgba(0,0,0,.35)'; ftG.fillRect(4, 7.4, 56, 1.2);
  const NFE = low ? 60 : 150, feM = keep(new THREE.MeshBasicMaterial({ map: keep(tex(ftC)), alphaTest: 0.4, side: THREE.DoubleSide, fog: false }));
  const feathers = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1, 0.25)), feM, NFE), fe = [];
  for (let i = 0; i < NFE; i++) { fe.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 1, t: 0, life: 1.5 }); feathers.setColorAt(i, cBlackF) }
  feathers.frustumCulled = false; feathers.renderOrder = 9; feathers.visible = false; scene.add(feathers);
  const WT = [[190, 600], [1210, 600], [360, 300], [1040, 300], [430, 840], [960, 840]]; // (the six wing tips, in game px)
  const fV = new THREE.Vector3(), feC = new THREE.Color(), cFV = new THREE.Color(0.32, 0.14, 0.5), cFG = new THREE.Color(1.7, 1.15, 0.45), cFE = new THREE.Color(1.1, 0.38, 0.08), cFA = new THREE.Color(0.1, 0.08, 0.09);
  let fei = 0;
  function wingPoint(o, k, f, jit) { const t = WT[k]; o.set(((t[0] - 700) * f + (Math.random() - 0.5) * jit) * P2L, -((t[1] - 580) * f + (Math.random() - 0.5) * jit) * P2L, 0.2); return o.applyMatrix4(serTilt.matrixWorld) }
  // the eye: it glows, then shatters into light
  const eyeGlow = spr(goldG, 0, 1, serTilt), eyeStar = spr(starT, 0, 1, serTilt), eyeWhite = spr(whiteG, 0, 1, serTilt);
  for (const m of [eyeGlow, eyeStar, eyeWhite]) { m.position.set(0, 0, 0.4); m.material.depthTest = false; m.renderOrder = 10 }
  // gold motes streaming with the ashes
  const NGM = low ? 60 : 150, gmG = new THREE.BufferGeometry(), gmA = new Float32Array(NGM * 3).fill(-999), gm = [];
  gmG.setAttribute('position', new THREE.BufferAttribute(gmA, 3));
  const gMotes = new THREE.Points(gmG, keep(new THREE.PointsMaterial({ map: keep(glowTex('255,225,140', 0.25)), size: 0.45, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(1.3, 1.0, 0.5), fog: false })));
  gMotes.frustumCulled = false; gMotes.renderOrder = 9; scene.add(gMotes);
  for (let i = 0; i < NGM; i++) gm.push({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), t: 0, life: 1 });
  let gmi = 0;

  // ---- post: bloom on the light (not on low-power devices) ----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (!low) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.4, 0.9); composer.addPass(bloom) }
  // (C) heat haze and a touch of chromatic aberration round the angel's beam as it screams past the lens
  const heatPass = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, uAmt: { value: 0 }, uSat: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Vector2(0.5, 0.5) }, uAsp: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uAmt, uT, uAsp, uSat; uniform vec2 uC; varying vec2 vUv;
      void main(){ vec2 d = vUv - uC; d.x *= uAsp; float f = uAmt * exp(-dot(d, d) * 2.2);
        vec2 o = vec2(sin(vUv.y * 90.0 + uT * 37.0) + 0.6 * sin(vUv.y * 41.0 - uT * 23.0), cos(vUv.x * 70.0 + uT * 29.0)) * 0.004 * f;
        vec2 ca = (vUv - 0.5) * 0.012 * f;
        vec3 c = vec3(texture2D(tDiffuse, vUv + o + ca).r, texture2D(tDiffuse, vUv + o).g, texture2D(tDiffuse, vUv + o - ca).b);
        float l = dot(c, vec3(0.299, 0.587, 0.114)), gold = smoothstep(0.03, 0.2, c.r - c.b) * smoothstep(0.25, 0.7, l);
        c = mix(c, mix(vec3(l) * vec3(0.92, 0.94, 1.06), c, 0.22 + 0.78 * gold), uSat);
        gl_FragColor = vec4(c, 1.0); }`,
  });
  if (heatPass) { heatPass.enabled = false; composer.addPass(heatPass) }
  composer.addPass(new OutputPass());

  const view = { W: 1, H: 1, aspect: 1 };
  function resize() {
    const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
    if (bloom) bloom.resolution.set(w / 2, h / 2);
    view.W = w; view.H = h; view.aspect = w / h; camera.aspect = view.aspect; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  // ---- Titi's pose: the arm (0 = right, negative = up), the wrist bend, the lean of his body ----
  const aimA = -Math.atan2(SER.y - 0.72, Math.hypot(SER.x, SER.z) * 0.95);
  const A_BACK = RM ? -2.6 : -2.95, B_BACK = 0.15;
  const pose = { a: 0, b: 0, lean: 0 };
  function posing(T, ch) {
    const tr = (Math.sin(T * 31) * 0.02 + Math.sin(T * 19.7) * 0.012);
    const c0 = TL.BL - 0.13, j1 = TL.BL + 0.08;
    pose.tw = 0;
    if (T < c0) {
      // he blocks the angel's beam with his wand, arm out, braced against its push
      pose.a = aimA + tr * 0.9 + 0.03 * Math.sin(T * 2.6); pose.b = 0.04 + tr * 0.5; pose.lean = -0.07 + 0.012 * Math.sin(T * 5.2);
    } else if (T < TL.BL) {
      // the blow: he draws back...
      const u = eOut((T - c0) / (TL.BL - c0)); pose.a = lerp(aimA, aimA - 0.32, u); pose.b = lerp(0.04, -0.5, u); pose.lean = lerp(-0.07, 0.02, u);
    } else if (T < j1) {
      // ...and strikes
      const u = eOut((T - TL.BL) / (j1 - TL.BL)); pose.a = lerp(aimA - 0.32, aimA + 0.08, u); pose.b = lerp(-0.5, 0.4, u); pose.lean = lerp(0.02, -0.16, u);
    } else if (T < TL.WU) {
      const k = Math.exp(-(T - j1) * 7); pose.a = aimA + 0.08 * k; pose.b = 0.4 * k; pose.lean = -0.08 - 0.08 * k;
    } else if (T < TL.TH) {
      // the wind-up: the arm goes far back like a javelin thrower's, the wand (and the growing orb) out in the air behind
      // him, clear of his hat; he leans back and twists away, trembling with the charge
      const u = clamp((T - TL.WU) / ((TL.TH - TL.WU) * 0.55), 0, 1), e = 1 - Math.pow(1 - u, 2.4);
      pose.a = lerp(aimA, A_BACK, e) + tr * 1.2 * ch; pose.b = lerp(0, B_BACK, e); pose.lean = lerp(-0.08, RM ? 0.06 : 0.16, e) + 0.01 * Math.sin(T * 40) * ch; pose.tw = -0.32 * e;
    } else {
      // the throw: a fast sweep with an overshoot, the wrist snaps, he lunges forward; then the follow-through settles
      const d = RM ? 0.3 : 0.13, v = clamp((T - TL.TH) / d, 0, 1), after = Math.max(0, T - TL.TH - d);
      pose.a = lerp(A_BACK, aimA, eBack(v)) - (T > TL.BM ? 0.07 * Math.exp(-(T - TL.BM) * 7) : 0) + (v >= 1 ? Math.sin(after * 9) * 0.008 : 0);
      pose.b = v < 1 ? lerp(B_BACK, 0.55, eOut(v)) : 0.55 * Math.exp(-after * 5) * Math.cos(after * 9);
      pose.lean = v < 1 ? lerp(RM ? 0.06 : 0.16, -0.15, eOut(v)) : -0.15 + 0.1 * (1 - Math.exp(-after * 4));
      pose.tw = v < 1 ? lerp(-0.32, 0.12, eOut(v)) : 0.12 * Math.exp(-after * 4);
    }
    // (the arm passes behind his head when it swings back over it: his shoulder is in front of his face)
    const behind = pose.a < -1.75; shoulder.position.z = behind ? -0.08 : 0; sleeve.renderOrder = behind ? 0 : 3; hand.renderOrder = behind ? -1 : 2;
    const cy = FULL ? clamp(Math.atan2(camera.position.x, camera.position.z), -0.9, 0.9) * 0.45 : 0; // (C: never edge-on to the circling camera)
    shoulder.rotation.z = -pose.a; wrist.rotation.z = -pose.b; rig.rotation.z = pose.lean; rig.rotation.y = pose.tw + cy;
  }

  // ---- the camera ----
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), headP = new THREE.Vector3(), beam0 = new THREE.Vector3(), tipW = new THREE.Vector3();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kicks = []; const kick = (a, d = 0.5, f = 24) => { if (SHK > 0) kicks.push({ t: 0, a: a * SHK, d, f, ph: Math.random() * 9 }) };
  // the shots
  const SA = { p0: V(-4.6, 0.3, 9.6), p1: V(-3.2, 0.45, 7.6), l0: V(7, 2.2, -5), l1: V(6.5, 2.0, -4.6) };
  const SE = { p0: V(-7.5, 5.2, 9.5), p1: V(-6.6, 4.6, 8.4), l0: V(9, -2.6, -9), l1: V(9, -2.2, -9) };
  const SB = { p0: V(0.35, 0.72, 2.1), p1: V(0.33, 0.76, 1.8), l0: V(1.05, 0.95, -0.6), l1: V(0.97, 0.95, -0.6) };
  const SC = { p0: V(-0.6, 0.2, 3.6), p1: V(-0.5, 0.22, 3.2), l: V(2.6, 1.35, -2.6), pz: V(-0.55, 0.75, 2.2), lz: V(0.6, 1.4, -1.2) };
  const SD = { p0: V(-0.4, 0.6, 4.4), p1: V(-0.2, 0.6, 4.0), l: V(5, 2.0, -4) };
  const PB = V(5.5, 0.6, 7.5), PC = SER.clone().add(V(7, -3.5, 19));
  const A0 = { p: new THREE.Vector3(), l: new THREE.Vector3(), fov: 46, set: false };
  let fov = 40, roll = 0;
  function shotB(T, out, look) {
    const u = RM ? 0.35 : ease(clamp((T - TL.B) / (TL.WU - TL.B), 0, 1));
    out.copy(SB.p0).lerp(SB.p1, u); look.copy(SB.l0).lerp(SB.l1, u); roll = 0.02 * u; return lerp(40, 35, u);
  }
  function shotD(T, out, look) {
    const u = RM ? 0.5 : ease(clamp((T - TL.BL) / (TL.WU - TL.BL), 0, 1));
    out.copy(SD.p0).lerp(SD.p1, u); look.copy(SD.l); roll = 0; return 42;
  }
  function shotC(T, out, look) {
    const u = ease(clamp((T - TL.WU) / (TL.TH - TL.WU + 0.1), 0, 1)), z = FULL ? seg(T, TL.SM0 - 0.02, TL.TH) : 0;
    out.copy(SC.p0).lerp(SC.p1, u).lerp(SC.pz, z * 0.55); look.copy(SC.l).lerp(SC.lz, z * 0.6); roll = -0.05 * u - 0.03 * z; return 50 - 2 * u - 9 * z;
  }
  function shotE(T, out, look) {
    const u = ease(clamp((T - TL.BL) / (TL.WU + 0.15 - TL.BL), 0, 1));
    out.copy(SE.p0).lerp(SE.p1, u); look.copy(SE.l0).lerp(SE.l1, u); roll = 0.03; return 54;
  }
  function placeCamera(T, dt) {
    roll = 0;
    if (FULL) {
      oneTake(Rr, T);
    } else if (inBeam) {
      // inside our beam, facing the angel (drawAsh's framing: the angel big and centred, the light rushing right)
      const u = clamp((T - TL.IN) / (T_WHITE - TL.IN), 0, 1);
      camPos.copy(SER).add(tmp.set(0, 0.2, 18.6 - 1.4 * u)); camLook.copy(SER).add(tmp.set(-1.0, 0.1, 0)); fov = 40;
    } else if (RM) {
      if (T < TL.WU) fov = shotD(T, camPos, camLook); else if (T < TL.X) fov = shotC(TL.WU + 0.6, camPos, camLook);
      else { camPos.copy(SER).add(tmp.set(10, -4.5, 27)); camLook.copy(SER).add(tmp.set(-6, -1.5, 0)); fov = 46 }
    } else if (FULL && T < TL.B) {
      const u = clamp(T / TL.B, 0, 1); camPos.copy(SA.p0).lerp(SA.p1, u); camLook.copy(SA.l0).lerp(SA.l1, u); fov = 44 - 3 * u;
    } else if (FULL && T < TL.BL + 0.06) {
      const u = ease(clamp((T - TL.B) / (TL.BL - TL.B), 0, 1)); camPos.set(-0.95 + 0.25 * u, 0.8, 3.4 - 0.5 * u); camLook.set(3.2, 1.5, -3); fov = 40 - 3 * u; roll = 0.02;
    } else if (T < TL.BL + 0.06) {
      fov = shotB(T, camPos, camLook);
    } else if (T < TL.WU + (FULL ? 0.12 : 0)) {
      fov = FULL ? shotE(T, camPos, camLook) : shotD(T, camPos, camLook);
    } else if (FULL && T >= TL.SL && T < TL.SM0) {
      // the slam, wide: the column of violet light falls across the whole sky on the tiny wizard
      const u = (T - TL.SL) / (TL.SM0 - TL.SL); camPos.set(-7.5 + 0.8 * u, 1.2, 11.5 - 1.0 * u); camLook.set(11, 3.2, -6); fov = 52; roll = -0.04;
    } else if (T < TL.TH + 0.04) {
      fov = shotC(T, camPos, camLook);
    } else if (FULL && T < TL.HIT - 0.12) {
      // (variation B) wide: the colossal gold pillar rips across the whole sky, the dawn bursting behind it
      const u = clamp((T - TL.TH) / (TL.HIT - 0.12 - TL.TH), 0, 1); camPos.set(-6 + 3 * u, 2.4 + 0.6 * u, 17 - 3 * u); camLook.set(15 + 3 * u, 3.6 + 0.8 * u, -6 - 1.5 * u); fov = 56 - 4 * u; roll = 0.03;
      if (T > TL.BM) fov -= 7 * Math.exp(-(T - TL.BM) * 6) * seg(T, TL.BM, TL.BM + 0.04);
    } else if (FULL) {
      // the impact, close: the camera rushes to the angel along the pillar
      const u = eOut(clamp((T - TL.HIT + 0.12) / 0.3, 0, 1)); camPos.set(12, 4.2, 6).lerp(PC, u); camLook.set(24, 6.5, -10).lerp(SER, u); fov = lerp(48, 46, u); roll = 0.02 * (1 - u);
    } else {
      // the whip: a fast turn toward the beam (≈0.4 s), then we ride along with it to the angel
      if (!A0.set) { A0.set = true; A0.fov = shotC(TL.TH + 0.04, A0.p, A0.l) }
      const w = clamp((T - TL.TH - 0.04) / 0.42, 0, 1), we = w * w * (3 - 2 * w);
      const f = clamp((T - TL.BM - 0.25) / (TL.HIT - TL.BM - 0.25), 0, 1), fe = 1 - Math.pow(1 - f, 2.2);
      const P1 = tmp.copy(PB).lerp(PC, fe);
      camPos.copy(A0.p).lerp(P1, we);
      const L1 = tmp2.copy(beam0).lerp(headP, 0.55 + 0.2 * fe).lerp(SER, 0.3 + 0.7 * seg(T, TL.HIT - 0.7, TL.HIT - 0.15));
      camLook.copy(A0.l).lerp(L1, Math.pow(we, 0.7));
      fov = lerp(A0.fov, 50, Math.sin(we * Math.PI) * 0.6 + we * 0.4) - 6 * seg(T, TL.HIT - 0.4, TL.HIT) - (T > TL.BM ? 11 * Math.exp(-(T - TL.BM) * 5) * seg(T, TL.BM, TL.BM + 0.05) : 0); // (a zoom punch at the release) roll = -0.09 * (1 - we) + 0.05 * Math.sin(we * Math.PI);
    }
    let sx = 0, sy = 0, sr = 0;
    for (let k = kicks.length - 1; k >= 0; k--) { const q = kicks[k]; q.t += dt; const e = q.a * Math.exp(-q.t / q.d * 3); if (q.t > q.d * 2) { kicks.splice(k, 1); continue } sx += e * Math.sin(q.t * q.f + q.ph); sy += e * Math.cos(q.t * q.f * 1.13 + q.ph * 2); sr += e * 0.25 * Math.sin(q.t * q.f * 0.7 + q.ph) }
    if (!RM && T < TL.TH && T > TL.WU) { const tr = SHK * 0.009 * seg(T, TL.WU, TL.TH); sx += tr * Math.sin(T * 47); sy += tr * Math.cos(T * 41) }
    camera.position.copy(camPos); camera.lookAt(camLook); camera.translateX(sx * 0.08); camera.translateY(sy * 0.08); camera.rotateZ(roll + sr * 0.04);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
    camera.updateMatrixWorld();
  }

  // ---- (C) the one-take: keys on the real clock R (Hermite through them), the ride along our beam procedural ----
  const OO = V(-0.2, 1.35, 0), dV = SER.clone().sub(OO).normalize(), nV = new THREE.Vector3().crossVectors(dV, UPV).normalize();
  const along = (s, n, u) => OO.clone().addScaledVector(dV, s).addScaledVector(nV, n).addScaledVector(UPV, u);
  const R_SM0 = Rof(TL.SM0 || 0), R_SL = Rof(TL.SL || 0), R_TH = Rof(TL.TH || 0), R_BM = Rof(TL.BM || 0);
  const CK = !FULL ? [] : [
    { r: 0.0, p: V(26, 2.2, 23), l: V(18.3, 4.7, -7.3), f: 54, ro: 0.02, h: 0 },          // wide, side-on: both beams, the clash between them          // wide: our beam and theirs meeting mid-air
    { r: 1.15, p: V(14, 1.8, 17), l: V(13.5, 3.8, -6), f: 50, ro: 0.02, h: 0 },          // over his shoulder, holding the beam
    { r: TL.BL - 0.12, p: V(-1.2, 1.2, 3.0), l: V(4.6, 2.0, -2.2), f: 42, ro: 0, h: 0 },          // over his shoulder
    { r: TL.BL + 0.24, p: V(0.5, 0.95, 2.15), l: V(0.95, 1.0, -0.35), f: 41, ro: -0.05, h: 0 }, // round him on the blow
    { r: TL.BL + 0.6, p: V(1.62, 1.0, 2.05), l: V(0.35, 1.02, -0.1), f: 40, ro: 0, h: 0 },     // his face, front right
    { r: TL.WU + 0.62, p: V(-0.6, 0.85, 5.2), l: V(4.2, 2.1, -3.2), f: 52, ro: 0.02, h: 0 },   // pulled back: the wind-up, the storm
    { r: R_SL - 0.03, p: along(3.6, 2.0, 0.35), l: SER.clone(), f: 46, ro: 0.04, h: 0.5 },     // darts beside the beam's path
    { r: R_SL + 0.13, p: along(2.6, 3.0, -0.15), l: OO.clone(), f: 56, ro: 0.3, h: 1 },        // dodges: it screams past the lens
    { r: R_SL + 0.55, p: V(4.4, 1.75, 4.8), l: V(0.9, 1.45, -0.7), f: 44, ro: 0.07, h: 0.25 },  // bullet-time: a slow arc round to his front
    { r: R_SL + 1.15, p: V(3.4, 1.35, 3.9), l: V(0.4, 1.25, -0.4), f: 41, ro: 0.03, h: 0.1 },
    { r: R_TH - 0.03, p: V(2.2, 1.2, 3.25), l: V(0.35, 1.12, -0.2), f: 42, ro: 0, h: 0 },
    { r: R_BM + 0.04, p: V(2.1, 1.3, 3.6), l: V(1.2, 1.25, -0.6), f: 45, ro: -0.03, h: 0 },
  ];
  const ckS = { f: 40, ro: 0, h: 0 };
  function herm(R, outP, outL) {
    let i = 0; while (i < CK.length - 2 && R > CK[i + 1].r) i++;
    const k1 = CK[i], k2 = CK[i + 1], k0 = CK[Math.max(0, i - 1)], k3 = CK[Math.min(CK.length - 1, i + 2)];
    const d = k2.r - k1.r, u = clamp((R - k1.r) / d, 0, 1), u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const a = d / Math.max(1e-3, k2.r - k0.r), b = d / Math.max(1e-3, k3.r - k1.r);
    const hs = (x0, x1, x2, x3) => h00 * x1 + h10 * (x2 - x0) * a + h01 * x2 + h11 * (x3 - x1) * b;
    outP.set(hs(k0.p.x, k1.p.x, k2.p.x, k3.p.x), hs(k0.p.y, k1.p.y, k2.p.y, k3.p.y), hs(k0.p.z, k1.p.z, k2.p.z, k3.p.z));
    outL.set(hs(k0.l.x, k1.l.x, k2.l.x, k3.l.x), hs(k0.l.y, k1.l.y, k2.l.y, k3.l.y), hs(k0.l.z, k1.l.z, k2.l.z, k3.l.z));
    ckS.f = hs(k0.f, k1.f, k2.f, k3.f); ckS.ro = hs(k0.ro, k1.ro, k2.ro, k3.ro); ckS.h = clamp(lerp(k1.h, k2.h, ease(u)), 0, 1);
  }
  const rideP = new THREE.Vector3(), rideL = new THREE.Vector3(), dG = new THREE.Vector3(), nG = new THREE.Vector3(), dE = new THREE.Vector3(), nE = new THREE.Vector3(), endP = new THREE.Vector3(), endL = new THREE.Vector3();
  function oneTake(R, T) {
    herm(R, camPos, camLook); camLook.lerp(vHead, ckS.h); fov = ckS.f; roll = ckS.ro;
    if (T >= TL.BM) {
      // riding beside our beam, just behind its head, inside its rings: the tunnel of gold
      const Lb = Math.max(0.5, Math.min(headP.distanceTo(beam0), SER.distanceTo(beam0))); dG.copy(SER).sub(beam0).normalize(); nG.crossVectors(dG, UPV).normalize();
      const ue = Lb / Math.max(1, SER.distanceTo(beam0)), after = Math.max(0, T - TL.HIT);
      const sC = Math.max(0, Lb - lerp(3.5, 15, ue) + after * 4), wC = lerp(beamU.uW0.value, beamU.uW1.value, clamp(sC / Math.max(1, Lb), 0, 1) * 0.45);
      rideP.copy(beam0).addScaledVector(dG, sC).addScaledVector(nG, 0.62 * wC + 1.6).addScaledVector(UPV, 0.2 * wC + 0.7);
      rideL.copy(beam0).addScaledVector(dG, Lb + 5).lerp(SER, seg(T, TL.HIT - 0.45, TL.HIT - 0.1));
      const w = seg(R, R_BM + 0.02, R_BM + 0.42);
      camPos.lerp(rideP, w); camLook.lerp(rideL, Math.pow(w, 0.7));
      fov = lerp(fov, 60, w) - 7 * seg(T, TL.HIT - 0.35, TL.HIT) - 12 * Math.exp(-(T - TL.BM) * 5) * seg(T, TL.BM, TL.BM + 0.04);
      roll = lerp(roll, -0.06 + 0.04 * Math.sin(R * 6), w);
    }
    if (T >= TL.HIT) {
      // (BC) the ending: the camera brakes beside the angel, the torrent streaming left to right through it, and pushes in
      const e = T - TL.HIT, w = eOut(clamp(e / 0.6, 0, 1)), D = lerp(25, 19.5, ease(clamp((e - 0.3) / 2.5, 0, 1)));
      dE.copy(SER).sub(beam0).normalize(); nE.crossVectors(dE, UPV).normalize();
      endP.copy(SER).addScaledVector(nE, D).addScaledVector(dE, -2.6 + 0.8 * e).addScaledVector(UPV, 0.9 - 0.2 * e); endL.copy(SER).addScaledVector(dE, 1.3).addScaledVector(UPV, -0.2);
      camPos.lerp(endP, w); camLook.lerp(endL, w); fov = lerp(fov, 46, w); roll = lerp(roll, 0.025 * Math.sin(e * 1.3), w);
    }
  }

  // ---- the clock, skip and the end ----
  let T = 0, last = performance.now(), raf = 0, manual = !!(opts.debug && opts.debug.startManual), whiteAt = null, lastDown = -9;
  const once = {}, fireOnce = (k, fn) => { if (!once[k]) { once[k] = 1; fn() } };
  const fade = { fast: false };
  function onSkip(e) {
    // the player was still tapping away to win the clash: a tap only skips after a pause in the tapping
    if (e && e.type === 'pointerdown') { const now = performance.now() / 1000, gap = now - lastDown; lastDown = now; if (T < 0.8 || gap < 0.45) return }
    if (e && e.type === 'click' && T < 0.4) return;
    if (e) { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation() }
    if (finished || whiteAt != null) return; skipped = true; ev('skip'); whiteAt = T; fade.fast = true;
  }
  const onDown = e => { if (e.target === skip) return; onSkip(e) };
  ov.addEventListener('pointerdown', onDown); skip.addEventListener('click', onSkip);
  const onKey = e => { if (finished) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; onSkip({ type: 'pointerdown', preventDefault() {}, stopPropagation() {} }) };
  addEventListener('keydown', onKey, true);
  let safety = 0;
  function cleanup() {
    cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); canvas.removeEventListener('webglcontextlost', onLost);
    try {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose() });
      disposables.forEach(d => d.dispose && d.dispose()); composer.dispose && composer.dispose(); renderer.dispose(); if (!lost) renderer.forceContextLoss();
    } catch (e) {}
    ov.remove(); css.remove();
  }
  function finish() {
    if (finished) return; finished = true;
    ev('end');
    ov.style.opacity = '0';
    setTimeout(() => { cleanup(); resolve(skipped ? 'skip' : 'end') }, 330);
  }
  // where the game goes on: once inside the beam (the angel is burning), on to space; before that, its 'win' step
  const where = () => (FULL && T >= TL.IN ? 'space' : 'win');

  drawCards(0, true);
  ev('block');

  const hit = { done: false }, tq = [];
  const vHead = new THREE.Vector3(), clashP = new THREE.Vector3(), toSer = new THREE.Vector3();
  // the head of the angel's beam, as a fraction of the way from the angel (0) to the wand tip (1)
  function qAt(T, L) {
    // (variation B: thrown far back, it coils there... then crashes back on him in a tenth of a second, and creeps)
    // (BC) the clash is mid-air (our beam meets theirs 45% of the way); the slam stops ~4.5 units from him, then crawls
    const q0 = FULL ? 0.52 + 0.015 * Math.sin(T * 3.1) + 0.008 * Math.sin(T * 11) : 1 - 0.05 / L, qB = FULL ? 0.3 : 0.5, qN = 1 - (FULL ? 4.5 : 1.1) / L, qE = 1 - 0.42 / L, SLD = 0.1;
    if (T < TL.BL) return q0;
    if (T < TL.BL + 0.4) return lerp(q0, qB, eOut((T - TL.BL) / 0.4));
    if (T < TL.SL) return qB - 0.05 * seg(T, TL.WU, TL.SL) + 0.012 * Math.sin((T - TL.BL) * 11);
    if (T < TL.SL + SLD) { const u = (T - TL.SL) / SLD; return lerp(qB - 0.05, qN, u * u) }
    if (T < TL.TH) { const u = clamp((T - TL.SL - SLD) / (TL.TH - TL.SL - SLD), 0, 1); return lerp(qN, qE, FULL ? Math.pow(u, 1.15) : eOut(u)) }
    return lerp(qE, 1 - 0.28 / L, clamp((T - TL.TH) / (TL.BM - TL.TH), 0, 1));
  }
  const r20 = v => Math.round(v * 20) / 20;
  // the storm's state, smoothed: storm (the violet sky), vd (violet-black after the slam), dawn (after our throw)
  const sCol = new THREE.Color(), cCloudDawn = new THREE.Color(1.3, 0.95, 0.62), cStormFog = new THREE.Color('#1c0a30'), cHaze = new THREE.Color(SKY.haze), cDawnFog = new THREE.Color('#ffd9a0');
  const hemiSky = new THREE.Color('#d6a0d8'), hemiStorm = new THREE.Color('#7050c0'), hemiDawn = new THREE.Color('#ffe0a0');
  const STRIKES = FULL ? [0.3, 0.75, 1.2, 1.5, 1.95, 2.3, 2.75] : SH ? [0.15, 0.55] : [];
  let nextStrike = 0, spin = 0, relPush = 0;
  const vortexK = T => clamp(0.35 + 0.65 * seg(T, 0, TL.BL), 0, 1);
  // ---- (C) lens flares, heat haze, the angel gathering its beam ----
  const FLs = [1, 0.55, 0.2, -0.3, -0.75], FLz = [0.9, 0.3, 0.14, 0.22, 0.42], flr = [];
  for (let i = 0; i < 5; i++) { const m = spr(i === 0 ? starT : i % 2 ? violetS : whiteG, 0, 1); m.material.depthTest = false; m.renderOrder = 20; m.visible = false; flr.push(m) }
  const ana = spr(violetS, 0, 1); ana.material.depthTest = false; ana.renderOrder = 20; ana.visible = false;
  const vCharge = spr(violetS, 0, 1, world), vChargeS = spr(starT, 0, 1, world);
  for (const m of [vCharge, vChargeS]) { m.material.depthTest = false; m.renderOrder = 6 }
  function fxC() {
    if (!FULL) return;
    const vk = seg(Rr, R_SL - 0.02, R_SL + 0.08) * (1 - seg(Rr, R_SL + 0.2, R_SL + 0.6));
    const gk = T >= TL.BM && T < TL.HIT + 0.2 ? (0.5 * Math.exp(-(T - TL.BM) * 5) + 0.3) * (1 - seg(T, TL.HIT, TL.HIT + 0.2)) : 0;
    let fk = 0, src = vHead, col = cVio;
    if (vk > 0 && vk >= gk) { fk = vk } else if (gk > 0) { fk = gk; col = cGold; src = T < TL.BM + 0.25 ? beam0 : headP }
    tmp.copy(src).project(camera);
    const on = fk > 0.01 && tmp.z < 1 && Math.abs(tmp.x) < 1.5 && Math.abs(tmp.y) < 1.5;
    const hh = Math.tan(camera.fov * Math.PI / 360), ww = hh * camera.aspect, D = 2;
    for (let i = 0; i < 5; i++) {
      const m = flr[i]; m.visible = on; if (!on) continue;
      m.position.set(tmp.x * FLs[i] * ww * D, tmp.y * FLs[i] * hh * D, -D).applyMatrix4(camera.matrixWorld);
      m.scale.setScalar(FLz[i] * D * hh * 2 * (0.6 + 0.4 * fk)); m.material.opacity = (i ? 0.2 : 0.6) * fk; m.material.color.copy(col); m.material.rotation = Rr * 0.7;
    }
    ana.visible = on;
    if (on) { ana.position.copy(flr[0].position); ana.scale.set(ww * D * 2.6 * fk, hh * D * 0.09, 1); ana.material.opacity = 0.5 * fk; ana.material.color.copy(col) }
    if (heatPass) {
      const hk = low ? 0 : Math.max(vk * 1.1, T >= TL.SL && T < TL.BM ? 0.4 : 0, gk * 0.45);
      heatPass.uniforms.uSat.value = 0.85 * btK();
      heatPass.enabled = hk > 0.01 || heatPass.uniforms.uSat.value > 0.01; heatPass.uniforms.uAmt.value = hk; heatPass.uniforms.uT.value = Rr; heatPass.uniforms.uAsp.value = camera.aspect;
      if (on) heatPass.uniforms.uC.value.set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5);
    }
    // the angel gathers its beam at the eye (violet, swelling, trembling), then fires
    const g = seg(T, TL.BL + 0.5, TL.SL) * (T < TL.SL ? 1 : 0), fl = T >= TL.SL ? 1 - seg(T, TL.SL, TL.SL + 0.3) : 0, off = T < TL.HIT ? 1 : 0;
    vCharge.position.copy(SER); vCharge.scale.setScalar((4 + 10 * g + 16 * fl) * (1 + 0.08 * Math.sin(Rr * 37))); vCharge.material.opacity = off * (0.45 * g + 0.6 * fl);
    vChargeS.position.copy(SER); vChargeS.scale.setScalar((6 + 14 * g + 22 * fl)); vChargeS.material.opacity = off * (0.5 * g + 0.9 * fl); vChargeS.material.rotation = Rr * 2;
  }
  let Rr = 0; // (C) the real clock
  // ---- (BC) the bullet-time: 0..1 while the clock crawls; the storm's rain (streaks at full speed, droplets hanging in the air
  // in the bullet-time); a heartbeat (the game's own synths) ----
  const btK = () => FULL && T < TL.TH ? seg(T, TL.SM0 - 0.03, TL.SM0) : 0;
  const NRN = RM ? 0 : low ? 150 : 400, rnLA = new Float32Array(NRN * 6), rnPA = new Float32Array(NRN * 3), rnD = [], rr = rng(91), RB0 = V(-6.5, -2.5, -5.5), RBS = V(16, 9, 12);
  for (let i = 0; i < NRN; i++) rnD.push({ p: V(RB0.x + rr() * RBS.x, RB0.y + rr() * RBS.y, RB0.z + rr() * RBS.z), v: V(-2 - rr() * 1.5, -13 - rr() * 5, 0.8 + rr()) });
  const rnLG = new THREE.BufferGeometry(); rnLG.setAttribute('position', new THREE.BufferAttribute(rnLA, 3));
  const rnPG = new THREE.BufferGeometry(); rnPG.setAttribute('position', new THREE.BufferAttribute(rnPA, 3));
  const rnLM = keep(new THREE.LineBasicMaterial({ color: new THREE.Color(0.75, 0.68, 1.0), transparent: true, opacity: 0, depthWrite: false, fog: false }));
  const rnPM = keep(new THREE.PointsMaterial({ map: keep(glowTex('235,225,255', 0.35)), size: low ? 0.07 : 0.055, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, color: new THREE.Color(0.9, 0.85, 1.0), fog: false }));
  const rain = new THREE.LineSegments(rnLG, rnLM), drops = new THREE.Points(rnPG, rnPM); rain.frustumCulled = drops.frustumCulled = false; rain.renderOrder = drops.renderOrder = 9; world.add(rain, drops);
  function rainStep(dt, storm, dawn, bt) {
    if (!NRN) return;
    const k = storm * (1 - dawn); rain.visible = drops.visible = k > 0.02; if (!rain.visible) return;
    rnLM.opacity = 0.3 * k * (1 - 0.5 * bt); rnPM.opacity = 0.95 * k * bt; const st = Math.max(dt, 0.003) * 1.4;
    for (let i = 0; i < NRN; i++) {
      const q = rnD[i], p = q.p; p.addScaledVector(q.v, dt);
      if (p.y < RB0.y) p.y += RBS.y; if (p.x < RB0.x) p.x += RBS.x; if (p.z > RB0.z + RBS.z) p.z -= RBS.z;
      rnPA[i * 3] = p.x; rnPA[i * 3 + 1] = p.y; rnPA[i * 3 + 2] = p.z;
      rnLA[i * 6] = p.x; rnLA[i * 6 + 1] = p.y; rnLA[i * 6 + 2] = p.z; rnLA[i * 6 + 3] = p.x - q.v.x * st; rnLA[i * 6 + 4] = p.y - q.v.y * st; rnLA[i * 6 + 5] = p.z - q.v.z * st;
    }
    rnLG.attributes.position.needsUpdate = true; rnPG.attributes.position.needsUpdate = true;
  }
  function heartbeat() { // (the game's synths, when the game is there; the override may also take 'heartbeat')
    ev('heartbeat');
    try { if (skipped || typeof AC === 'undefined' || !AC || (typeof OPT !== 'undefined' && OPT.mute) || typeof auSyn !== 'function') return; const t = AC.currentTime, o = { out: AU.sw }; auSyn('sub', 33, t, 0.2, 0.34, o); auSyn('sub', 30, t + 0.19, 0.28, 0.28, o) } catch (e) {}
  }
  function step(dtR) {
    Rr += dtR; const dt = dtR * rate(T); T += dt;
    // the charge 0..1: he gathers it while he winds up, the angel's beam racing back at him
    const ch = seg(T, TL.WU, TL.TH - 0.1), thrown = T >= TL.TH;
    posing(T, ch);
    mood.effort = r20((T < TL.WU ? 0.8 : 0.65 + 0.35 * ch) * (1 - 0.55 * seg(T, TL.BM + 0.3, TL.BM + 0.9)));
    mood.shout = r20(Math.max(seg(T, TL.BL - 0.12, TL.BL) * (1 - seg(T, TL.BL + 0.2, TL.BL + 0.45)), seg(T, TL.TH - 0.45, TL.TH - 0.02) * (1 - seg(T, TL.BM + 0.45, TL.BM + 0.9))));
    rig.updateMatrixWorld(true); tipObj.getWorldPosition(tipW);
    const dirA = pose.a + pose.b, orbP = orbV.copy(tipW).add(tmp2.set(Math.cos(dirA), -Math.sin(dirA), 0).multiplyScalar(0.05));
    // the orb: a small shield of light while he blocks; it grows with the charge, pulses in the wind-up, and is gone into the beam
    const gone = seg(T, TL.BM, TL.BM + 0.25), pulse = 1 + 0.08 * Math.sin(T * 23) + 0.16 * ch * Math.sin(T * 37);
    const orbK = (0.25 + 0.75 * ch) * (1 - gone);
    orbGlow.position.copy(orbP); orbGlow.scale.setScalar((0.35 + 1.45 * ch) * pulse * (1 + gone * 1.5)); orbGlow.material.opacity = 0.6 * (1 - gone) + 0.35 * gone * (1 - seg(T, TL.BM + 0.2, TL.BM + 0.6));
    orbCore.position.copy(orbP); orbCore.scale.setScalar((0.25 + 1.15 * ch) * pulse); orbCore.material.opacity = orbK; orbCore.material.rotation = T * 0.8;
    orbWhite.position.copy(orbP); orbWhite.scale.setScalar((0.1 + 0.4 * ch) * pulse); orbWhite.material.opacity = orbK;
    glowP.copy(orbP);
    const light = thrown ? 1.1 * (1 - seg(T, TL.BM + 0.1, TL.BM + 0.9)) + 0.35 : 0.45 + 0.9 * ch * ch;
    for (const m of [bodyM, sleeveM, handM]) { m.uniforms.uGlowK.value = light; m.uniforms.uTime.value = T; m.uniforms.uAmb.value = 1 - 0.1 * ch * (1 - gone) }
    bodyM.uniforms.uSway.value = RM ? 0.006 : 0.012 + 0.018 * ch * (1 - gone * 0.6);
    orbL.position.copy(orbP); orbL.intensity = thrown ? 2.5 * (1 - gone) : 1.5 + 4.5 * ch * ch;
    runeM.opacity = 0.85 * seg(ch, 0.05, 0.6) * (1 - 0.7 * seg(T, TL.BM, TL.BM + 1)); rune.rotation.z = T * 0.35; rune.scale.setScalar(1 + 0.04 * Math.sin(T * 4));
    skyU.uTime.value = T; skyU.uDim.value = (1 - 0.22 * ch * (1 - seg(T, TL.BM, TL.BM + 0.6))) * (FULL ? 1 - 0.15 * seg(T, TL.BM, TL.BM + 0.4) : 1);
    // sparks spiralling into the tip (the charge)
    const pk = (thrown ? 1 - seg(T, TL.TH, TL.TH + 0.2) : seg(ch, 0.02, 0.25)), spd = 1.6 + 1.6 * ch;
    pMat.opacity = pk * 0.9; pMat.size = low ? 0.13 : 0.1;
    for (let i = 0; i < NP; i++) {
      const q = pd[i], u = (q.ph + T * q.sp * spd * 0.55) % 1, r = q.r0 * Math.pow(1 - u, 1.5) * (0.6 + 0.4 * ch) + 0.03, an = u * q.sw + q.ph * TAU;
      const c = Math.cos(an) * r, s = Math.sin(an) * r;
      pa[i * 3] = orbP.x + q.u.x * c + q.t2.x * s; pa[i * 3 + 1] = orbP.y + q.u.y * c + q.t2.y * s; pa[i * 3 + 2] = orbP.z + q.u.z * c + q.t2.z * s;
    }
    pg.attributes.position.needsUpdate = true;
    mMat.opacity = 0.9 * seg(ch, 0.15, 0.6) * (1 - seg(T, TL.BM, TL.BM + 0.8));
    for (let i = 0; i < NMo; i++) { const q = md[i], u = (q.ph + T * q.sp) % 1; ma[i * 3] = q.x * (1 - u * 0.4); ma[i * 3 + 1] = u * 2.2; ma[i * 3 + 2] = q.z * (1 - u * 0.4) }
    mg.attributes.position.needsUpdate = true;
    // events
    if (T >= TL.BL) fireOnce('bl', () => { ev('blow'); kick(0.9, 0.4); burst(orbP, low ? 30 : 60, 5, 1) });
    if (T >= TL.WU) fireOnce('wu', () => { ev('windup'); ev('start', Rof(TL.TH) - Rof(TL.WU)) });
    if (T >= TL.TH) fireOnce('th', () => { ev('throw'); kick(0.6, 0.35) });
    if (T >= TL.BM) fireOnce('bm', () => { ev('beam', TL.HIT - TL.BM); beam0.copy(orbP); burst(orbP, low ? 50 : 140, 10, 0.4, 1.4); kick(RM ? 0 : 2.6, 0.7, 26); if (!RM) debris(orbP) });
    // our beam: (the blow) a jolt of gold that throws the angel's beam back; (the throw) a huge beam to the angel
    const Ltot = Math.max(1, SER.distanceTo(orbP));
    const ue = T < TL.BM ? 0 : RM ? 1 : 1 - Math.pow(1 - clamp((T - TL.BM) / (TL.HIT - TL.BM), 0, 1), 1.6);
    let q = qAt(Math.min(T, TL.BM), Ltot);
    if (T >= TL.BM && !(RM && T < TL.X)) q = Math.min(q, 1 - ue);
    vHead.copy(SER).lerp(orbP, q);
    const met = T >= TL.BM && 1 - ue <= q + 1e-4;
    const jolt = T >= TL.BL && T < TL.BL + 0.6 ? 1 - seg(T, TL.BL + 0.12, TL.BL + 0.55) : 0;
    const gb = FULL ? 1 - seg(T, TL.WU, TL.WU + 0.12) : 0; // (BC) our beam holding theirs, until he stops to wind up
    if (T >= TL.BM || jolt > 0 || gb > 0.01) {
      beam.visible = true;
      beam0.copy(orbP);
      if (T >= TL.BM) { headP.copy(beam0).lerp(SER, ue); if (FULL && T > TL.HIT) headP.addScaledVector(tmp.copy(SER).sub(beam0).normalize(), 50 * eOut(clamp((T - TL.HIT) / 0.45, 0, 1))) } else headP.copy(vHead);
      beam.material.depthTest = false;
      const L = Math.max(0.01, headP.distanceTo(beam0)); beamU.uLen.value = L; beamU.uTime.value = T;
      beam.position.copy(beam0); tmp.copy(headP).sub(beam0).normalize(); beam.quaternion.setFromUnitVectors(tmp2.set(1, 0, 0), tmp);
      const after = Math.max(0, T - TL.HIT);
      if (T >= TL.BM) {
        beamU.uA.value = RM ? seg(T, TL.X, TL.X + 0.5) : seg(T, TL.BM, TL.BM + 0.05);
        beamU.uW0.value = 1.6 + 2.2 * seg(T, TL.BM, TL.BM + 0.2) + 2 * seg(after, 0, 0.4); beamU.uW1.value = 14 + 12 * seg(after, 0, 0.35); beamU.uHot.value = Math.max(0.35, seg(after, 0, 0.3));
        if (FULL && after > 0) { const su = 1 + 0.7 * seg(after, 2.2, 2.45); beamU.uW0.value = 3.2 * su; beamU.uW1.value = lerp(26, 36, seg(after, 0, 0.45)) * su; beamU.uA.value = lerp(0.45, 0.2, seg(after, 0.05, 0.4)) + 0.3 * seg(after, 2.2, 2.4); beamU.uHot.value = lerp(0.5, 0, seg(after, 0.05, 0.4)) + 0.6 * seg(after, 2.2, 2.4); beamU.uHz.value = 0.55 }
        else if (FULL) { beamU.uA.value *= 0.55; beamU.uHot.value = 0.15 }
      } else if (FULL) { beamU.uA.value = Math.min(1, 0.5 * gb + 0.5 * jolt); beamU.uW0.value = 0.5 + 0.3 * jolt; beamU.uW1.value = 3.0 * (1 + 0.4 * jolt) * (1 + 0.06 * Math.sin(T * 17)); beamU.uHot.value = 0.6 * jolt }
      else { beamU.uA.value = jolt * 0.75; beamU.uW0.value = 0.25; beamU.uW1.value = 0.8; beamU.uHot.value = 0.3 }
      head.position.copy(headP); head.scale.setScalar(RM ? 0 : (1.1 + 0.2 * Math.sin(T * 40)) * (1 + ue * 1.2)); head.material.opacity = T < TL.BM || RM ? 0 : (FULL ? 0.25 : 0.4) * (1 - seg(T, TL.HIT, TL.HIT + 0.1));
      headGold.position.copy(headP); headGold.scale.setScalar(beamU.uW1.value * (FULL ? 0.8 : 1.5) * Math.min(1, ue * 6 + 0.2)); headGold.material.opacity = head.material.opacity * (FULL ? 0.9 : 1.6);
      if (FULL && T < TL.BM && gb > 0.01) { headGold.scale.setScalar(7.5 * (1 + 0.1 * Math.sin(T * 23))); headGold.material.opacity = 0.6 * gb } // (BC: the glow where our beam meets theirs)
      headStar.position.copy(headP); headStar.scale.setScalar(RM ? 0 : 3 + ue * 5); headStar.material.opacity = head.material.opacity; headStar.material.rotation = T * 2;
      for (let i = 0; i < NRG; i++) {
        const m = rings[i], f = ((T - TL.BM) * 0.9 + i / NRG) % 1, ff = f * ue;
        m.visible = T >= TL.BM && ff * L > 1 && beamU.uA.value > 0.3; if (!m.visible) continue;
        m.position.copy(beam0).lerp(headP, f); m.quaternion.setFromUnitVectors(tmp2.set(0, 0, 1), tmp);
        m.scale.setScalar(lerp(beamU.uW0.value, beamU.uW1.value, ff) * 0.31);
      }
    } else beam.visible = false;
    // the angel's beam (beamFx): from its eye to its head, which presses on his wand, is thrown back, races at him,
    // then is swallowed by ours
    const vL = vHead.distanceTo(SER);
    vbeam.visible = vL > 0.05 && T < TL.HIT + 0.05;
    // (the slam: the column of violet light crashes on him, swollen, white-hot, its glare across the screen)
    const sg = T >= TL.SL ? seg(T, TL.SL, TL.SL + 0.04) * (1 - 0.45 * seg(T, TL.SL + 0.1, TL.SL + 0.35)) * (1 - seg(T, TL.BM, TL.BM + 0.2)) : 0;
    if (vbeam.visible) {
      vbeam.position.copy(SER); toSer.copy(vHead).sub(SER).normalize(); vbeam.quaternion.setFromUnitVectors(tmp2.set(1, 0, 0), toSer);
      vbU.uLen.value = vL; vbU.uTime.value = T; vbU.uA.value = (1 + 0.35 * sg - (FULL && T < TL.BL + 0.3 ? 0.2 : 0)) * (FULL && T >= TL.SM0 - 0.04 && T < TL.TH ? 0.72 : 1); vbU.uW0.value = 7.5 + 4 * sg; vbU.uW1.value = lerp(7.5 + 4 * sg, T >= TL.SL ? 0.6 : 1.25, clamp(vL / Ltot, 0, 1)) * (1 + 0.12 * Math.sin(T * 2.6 * 2)); vbU.uHot.value = (FULL && T < TL.BL + 0.3 ? 0 : 0.2 + 0.2 * Math.sin(T * 20)) + 0.6 * sg;
      // (in the close shots of his wind-up, the column passes behind him: he stands black against it)
      vbeam.material.depthTest = vglare.material.depthTest = T >= TL.WU && T < TL.TH;
    }
    // ---- variation B: the sky reacts ----
    const storm = RM ? 0.7 * seg(T, 0, TL.BL) : clamp(0.5 + 0.5 * seg(T, 0, TL.BL * 0.6), 0, 1);
    const vd = seg(T, TL.SL, TL.SL + 0.1) * (1 - seg(T, TL.TH, TL.BM + 0.2)), dawn = T >= TL.TH ? seg(T, TL.TH, TL.BM + 0.45) : 0;
    lit *= Math.exp(-dt * 11);
    while (nextStrike < STRIKES.length && T >= STRIKES[nextStrike]) {
      nextStrike++;
      if (RM) continue;
      bP.set(CV.x + (rnd() - 0.4) * 60, 20 + rnd() * 14, CV.z - 6 - rnd() * 26);
      if (nextStrike % 2) bQ.copy(SER).lerp(vHead, 0.2 + rnd() * 0.6); else bQ.set(CV.x + (rnd() - 0.5) * 40, -5, CV.z + (rnd() - 0.5) * 24);
      strike(bP, bQ, 0.35 + rnd() * 0.3);
    }
    if (T >= TL.SL) fireOnce('sl', () => {
      ev('rush'); ev('impact'); kick(RM ? 0 : 3.4, 0.9, 32); burst(vHead, low ? 40 : 110, 9, 2, 1.2);
      if (!RM) for (let k = 0; k < 3; k++) { bP.set(vHead.x + 6 + rnd() * 14, vHead.y + 12 + rnd() * 10, vHead.z - 4 - rnd() * 12); bQ.copy(vHead).add(bA.set((rnd() - 0.5) * 1.5, (rnd() - 0.5) * 1.5, (rnd() - 0.5))); strike(bP, bQ, 0.22, 0.4) }
    });
    const bt = btK(); rainStep(dt, storm, dawn, bt);
    if (FULL && T >= TL.SL) fireOnce('dbs', () => { dbOn = true; debris(orbP) });
    if (FULL && T >= TL.SM0) fireOnce('hang', () => { for (let k = 0; k < 3; k++) burst(tmp.copy(vHead).lerp(SER, k * 0.08), low ? 25 : 60, 6, 2, 3) });
    if (FULL && T >= TL.SM0 - 0.02 && T < TL.TH) { const R0 = R_SM0; if (Rr >= R0 + 0.12) fireOnce('hb1', heartbeat); if (Rr >= R0 + 0.82) fireOnce('hb2', heartbeat) }
    const litK = RM ? 0 : Math.min(1, lit) * (1 - 0.6 * vd);
    spin += dt * (RM ? 0.12 : 0.5) * storm * (1 - dawn * 0.8);
    skyU.uStorm.value = storm * (1 - seg(T, TL.BM + 0.55, TL.BM + 0.65)); skyU.uVoid.value = vd; skyU.uLit.value = litK; skyU.uDawn.value = dawn; skyU.uSpin.value = spin * 1.6;
    if (scene.fog) scene.fog.color.copy(cHaze).lerp(cStormFog, storm).multiplyScalar(1 - 0.85 * vd).lerp(cDawnFog, dawn);
    hemi.color.copy(hemiSky).lerp(hemiStorm, storm).lerp(hemiDawn, dawn);
    pm.emissiveIntensity = 0.25 * (1 - 0.9 * vd) * (1 - 0.5 * storm) + 0.3 * dawn;
    hemi.intensity = lerp(1.6, 1.0, storm) * (1 - 0.88 * vd) + 2.2 * litK + 0.5 * dawn; key.intensity = lerp(1.4, 0.7, storm) * (1 - 0.9 * vd) + 0.6 * dawn;
    {
      const amb = lerp(1, 0.74, storm) * (1 - 0.72 * vd) + 0.45 * litK;
      for (const m of [bodyM, sleeveM, handM]) { m.uniforms.uAmb.value *= amb; m.uniforms.uTint.value.setRGB(lerp(1, lerp(0.86, 0.62, vd), storm * (1 - dawn)) + 0.06 * dawn, lerp(1, lerp(0.78, 0.42, vd), storm * (1 - dawn)), lerp(1, lerp(1, 0.92, vd), storm * (1 - dawn)) - 0.1 * dawn) }
      serM.uniforms.uAmb.value = lerp(1, 0.82, storm) * (1 - 0.4 * vd) + 0.35 * litK; serM.uniforms.uTint.value.setRGB(lerp(1, 0.9, storm), lerp(1, 0.82, storm), 1);
    }
    // the clouds: wound into the vortex; the blow's gold ring pushes them away, the slam blasts the sea of clouds below
    const blowR = T >= TL.BL ? 3 + 110 * eOut(clamp((T - TL.BL) / 1.4, 0, 1)) : -1, sk2 = T >= TL.SL ? eOut(clamp((T - TL.SL) / 0.5, 0, 1)) : 0;
    if (!inBeam) {
      sCol.setRGB(lerp(1, 0.09, storm), lerp(0.86, 0.045, storm), lerp(0.8, 0.17, storm)).multiplyScalar(1 - 0.85 * vd);
      sCol.r += 0.3 * litK; sCol.g += 0.24 * litK; sCol.b += 0.45 * litK;
      sCol.lerp(cCloudDawn, dawn);
      for (const c of clouds) {
        const th = c.th + spin * (c.near ? 1.0 : 0.45) / (1 + c.r / 14), r = c.r * (1 - 0.1 * storm);
        let x = CV.x + Math.cos(th) * r, z = CV.z + Math.sin(th) * r, y = c.y;
        const d = Math.hypot(x, z) || 1;
        let k = blowR > 0 ? 5 * clamp((blowR - d) / 10, 0, 1) * Math.exp(-d / 50) : 0;
        k += 16 * sk2 * Math.exp(-d / 30) * (1 - dawn * 0.5) + relPush * Math.exp(-d / 28);
        x += x / d * k; z += z / d * k; y -= sk2 * 4 * Math.exp(-d / 30) + relPush * 0.02 * k;
        c.m.position.set(x, y, z); c.m.scale.set(c.s * (1 + 0.6 * bt), c.s * 0.5 * (1 - 0.25 * bt), 1); c.m.material.color.copy(sCol); c.m.material.opacity = 0.8 * (1 - 0.65 * sk2 * Math.exp(-d / 40) * (1 - dawn));
      }
    }
    blowRing.visible = blowRing2.visible = T >= TL.BL && T < TL.BL + 1.6 && !RM;
    if (blowRing.visible) {
      const u = 1 - seg(T, TL.BL + 0.25, TL.BL + 1.5);
      blowRing.position.set(0, -4.4, 0); blowRing.scale.setScalar(blowR); blowRing.material.opacity = 0.95 * u;
      blowRing2.position.set(0, -4.35, 0); blowRing2.scale.setScalar(Math.max(1, blowR * 0.82)); blowRing2.material.opacity = 0.7 * u;
    }
    slamRing.visible = T >= TL.SL && T < TL.SL + 1 && !RM;
    if (slamRing.visible) { slamRing.position.set(orbP.x, -4.7, orbP.z); slamRing.scale.setScalar(2 + 80 * sk2); slamRing.material.opacity = 0.95 * (1 - seg(T, TL.SL + 0.15, TL.SL + 0.9)) }
    // the glare of the slam: a sheath round the column, a streak of light across the whole screen at its head
    vglare.visible = vbeam.visible && sg > 0.01;
    if (vglare.visible) {
      vglare.position.copy(vbeam.position); vglare.quaternion.copy(vbeam.quaternion);
      vgU.uLen.value = vL; vgU.uTime.value = T; vgU.uA.value = (RM ? 0.25 : 0.4) * sg; vgU.uW0.value = 12; vgU.uW1.value = lerp(12, 1.5, clamp(vL / Ltot, 0, 1)); vgU.uHot.value = 0.4;
    }
    const fg = RM ? 0 : sg * (0.8 + 0.2 * Math.sin(T * 50)) * smoothstep01(vHead.distanceTo(camera.position), 4, 14);
    flare.position.copy(vHead); flare.scale.set(70 * fg + 0.001, 0.9 * fg + 0.001, 1); flare.material.opacity = 0.9 * fg;
    flare2.position.copy(vHead); flare2.scale.set(26 * fg + 0.001, 2.6 * fg + 0.001, 1); flare2.material.opacity = 0.6 * fg;
    // the clash point: on his wand while he blocks; the head of the angel's beam on its own; where ours meets it
    const blocking = T < TL.BL, alone = !blocking && !met && vbeam.visible;
    clashP.copy(met ? headP : vHead);
    const cs = (met ? 1.8 + 1.2 * ue : blocking ? (FULL ? 5.5 : 0.42) : 0.5 + 0.5 * seg(q, 0.42, 1)) * (1 + 0.15 * Math.sin(T * 25)) * (vbeam.visible ? 1 : 0) * (FULL && T >= TL.SL && T < TL.TH ? 0.6 : 1);
    clashW.position.copy(clashP); clashW.scale.setScalar(cs * (met ? 0.45 : 0.8)); clashW.material.opacity = met ? 0.6 : 0.8;
    clashV.position.copy(clashP); clashV.scale.setScalar(cs * (alone ? 2.2 : 1.6)); clashV.material.opacity = alone ? 0.85 : 0.55;
    clashS.position.copy(clashP); clashS.scale.setScalar(cs * (met ? 2.2 : 1.6)); clashS.material.opacity = blocking || met ? 0.9 : 0.4; clashS.material.rotation = T * 3;
    if (FULL && blocking && Math.random() < dt * (low ? 8 : 40)) burstTo(clashP, camera.position, 2, 16, 0.35, 1);
    if (vbeam.visible && !RM && Math.random() < dt * (met ? 50 : blocking ? 40 : 18)) burst(clashP, met ? 4 : FULL && blocking ? 5 : 2, met ? 9 : FULL && blocking ? 9 : 3.5, alone ? 2 : 1, met ? 1 : FULL && blocking ? 0.9 : 0.6);
    // the blow: a burst of gold at the tip
    const pb = T - TL.BL;
    punch.position.copy(orbP); punch.scale.setScalar(pb > 0 ? 0.3 + 1.3 * eOut(clamp(pb / 0.3, 0, 1)) : 0); punch.material.opacity = pb > 0 ? 0.7 * (1 - seg(pb, 0.04, 0.3)) : 0;
    punchRing.position.copy(orbP); punchRing.quaternion.copy(camera.quaternion); punchRing.scale.setScalar(pb > 0 ? 0.1 + (FULL ? 0.7 : 1.3) * eOut(clamp(pb / 0.4, 0, 1)) : 0.001); punchRing.material.opacity = pb > 0 && !RM ? (FULL ? 0.5 : 0.85) * (1 - seg(pb, 0.08, 0.4)) : 0;
    // energy streaming along the beam that holds the field: the angel's, then ours
    if (!RM && (T < TL.HIT + 0.1 || FULL)) {
      if (T >= TL.BM && beam.visible) { strM.color.copy(cGold); strM.size = 0.55; streamAlong(beam0, headP, beamU.uW0.value * 1.2, beamU.uW1.value * 1.2, 4, dt) }
      else if (vbeam.visible) { strM.color.copy(cVio); strM.size = 0.32; streamAlong(SER, vHead, vbU.uW0.value, vbU.uW1.value, 2.2, dt) }
      stream.visible = true;
    } else stream.visible = false;
    // sparks thrown off our beam as it flies
    if (!RM && T >= TL.BM && T < TL.HIT && Math.random() < dt * (low ? 25 : 60)) burst(tmp.copy(beam0).lerp(headP, Math.random()), 2, 8, 0, 0.8);
    // the release: a ring of light over the clouds, the clouds pushed away, rock chips blown off
    const rl = T - TL.BM; relPush = 0;
    relRing.position.x = beam0.x; relRing.position.z = beam0.z; relRing.scale.setScalar(rl > 0 ? 1 + 38 * eOut(clamp(rl / 0.9, 0, 1)) : 0.001); relRing.material.opacity = rl > 0 && !RM ? 0.8 * (1 - seg(rl, 0.1, 0.9)) : 0;
    if ((rl > 0 || dbOn) && !RM && !inBeam) {
      const push = rl > 0 ? 9 * eOut(clamp(rl / 0.9, 0, 1)) : 0;
      relPush = push;
      for (let i = 0; i < NDB; i++) { const q = dbs[i]; if (q.on) { q.t += dt; q.v.y -= 9 * dt; q.p.addScaledVector(q.v, dt); q.r.x += q.w.x * dt; q.r.y += q.w.y * dt; q.r.z += q.w.z * dt; if (q.t > 1.6) q.on = false } Q4.setFromEuler(q.r); S3.setScalar(q.on ? q.s : 0); M4.compose(q.p, Q4, S3); dbM.setMatrixAt(i, M4) }
      dbM.instanceMatrix.needsUpdate = true;
    } else if (!dbM.userData.hid) { dbM.userData.hid = 1; S3.setScalar(0); for (let i = 0; i < NDB; i++) { M4.makeScale(0, 0, 0); dbM.setMatrixAt(i, M4) } dbM.instanceMatrix.needsUpdate = true }
    // the impact
    if (!hit.done && T >= TL.HIT) { hit.done = true; ev('impact'); kick(RM ? 0 : 2.2, 0.7, 30); burst(SER, low ? 50 : 120, 16) }
    const e = T - TL.HIT;
    serTilt.rotation.z = 0; serTilt.position.set(0, 0, 0);
    if (hit.done) {
      flash.position.copy(SER); flash.scale.setScalar(10 + 60 * eOut(clamp(e / 0.5, 0, 1))); flash.material.opacity = (RM ? 0.5 : 1) * (1 - seg(e, 0.1, 0.6)) + 0.6 * seg(e, 0, 0.05);
      shock.position.copy(SER); shock.quaternion.copy(camera.quaternion); shock.scale.setScalar(2 + 34 * eOut(clamp(e / 0.55, 0, 1))); shockM.opacity = RM ? 0 : 0.9 * (1 - seg(e, 0.1, 0.55));
      serM.uniforms.uWhite.value = inBeam ? 0 : seg(e, 0, 0.08) * (RM ? 0.6 : 0.85); skyU.uGold_k.value = seg(e, 0, 0.3);
      if (!inBeam) serPiv.position.copy(SER).add(tmp.set(Math.sin(T * 60) * 0.15, Math.cos(T * 53) * 0.12, 0).multiplyScalar(RM ? 0 : 1 - seg(e, 0.2, 0.6)));
    } else if (T >= TL.BM) {
      const c = seg(T, TL.HIT - 0.8, TL.HIT); serM.uniforms.uWhite.value = 0.2 * c; serM.uniforms.uTint.value.setRGB(1 + 0.12 * c, 1 + 0.08 * c, 1);
    }
    serHalo.material.opacity = 0.5 + 0.1 * Math.sin(T * 3) - 0.3 * seg(e, 0, 0.3);
    // ---- (BC) the ending: the angel torn apart in our gold torrent ----
    if (FULL && T >= TL.HIT) {
      const e = T - TL.HIT;
      if (!serAsh && e > 0.25) { serAsh = true; lastSer = -1; inside.visible = true; feathers.visible = true }
      // light rushing along the torrent, in front of the angel as well as behind it (drawAsh's streaks, in depth)
      nE.crossVectors(tmp.copy(SER).sub(beam0).normalize(), UPV).normalize(); upE.crossVectors(nE, tmp); MB.makeBasis(tmp, upE, nE); QB.setFromRotationMatrix(MB);
      isMesh.visible = e > 0.05;
      for (let i = 0; i < NIS; i++) {
        const q = isD[i], x = ((q.x + T * q.v) % 80 + 80) % 80 - 40;
        tmp2.copy(SER).addScaledVector(tmp, x).addScaledVector(upE, q.y * 0.55).addScaledVector(nE, (q.z + 12) * 0.55);
        M4.compose(tmp2, QB, S3.set(q.l, q.h * 1.6, 1)); isMesh.setMatrixAt(i, M4);
      }
      isMesh.instanceMatrix.needsUpdate = true;
      dE.copy(SER).sub(beam0).normalize();
      if (e > 0.3) fireOnce('cry', () => ev('cry'));
      // caught in the torrent: it struggles, blackens (drawAsh), washed with our light; brought a little toward us (in front of the beam)
      const fight = seg(e, 0.1, 0.4) * (1 - seg(e, 1.35, 1.6));
      serTilt.rotation.z = Math.sin(T * 7) * 0.06 * fight; serTilt.position.set((Math.random() - 0.5) * 0.3 * fight, (Math.random() - 0.5) * 0.3 * fight, 0);
      serM.uniforms.uWhite.value = 0.3 * seg(e, 0, 0.06) * (1 - seg(e, 0.1, 0.3));
      ringM.opacity = lerp(0.45, 0.2, seg(e, 0, 0.5)); isM.opacity = 0.32; skyU.uDim.value = lerp(0.85, 0.8, seg(e, 0, 0.4));
      serM.uniforms.uDark.value = 0.65 * seg(e, 0.2, 1.1) + 0.3 * seg(e, 1.1, 1.5); fxM.uniforms.uA.value = 1 - 0.5 * seg(e, 0.2, 1.4);
      serM.uniforms.uWash.value = fxM.uniforms.uWash.value = seg(e, 0.1, 0.5);
      flash.material.opacity = 0.3 * (1 - seg(e, 0.05, 0.3)) * seg(e, 0, 0.03);
      // the ring cracks with light, then its shards spin apart downstream
      const rc = e >= 0.55, sa = Math.max(0, e - 0.78), sd = seg(e, 0.9, 2.0);
      serM.uniforms.uRingCut.value = rc ? 1 : 0;
      if (rc) fireOnce('crack', () => { kick(1.4, 0.4, 32); burst(SER, low ? 30 : 70, 9, 0.5); ev('blow') });
      shGM.opacity = rc ? 0.55 * (1 - seg(e, 1.2, 2.2)) * (0.75 + 0.25 * Math.sin(T * 40)) * (e < 0.78 ? 1.3 : 1) : 0;
      shM.color.setRGB(lerp(0.19, 0.03, sd), lerp(0.045, 0.02, sd), lerp(0.43, 0.03, sd));
      for (const q of shards) {
        q.grp.visible = rc && e < 2.6; if (!q.grp.visible) continue;
        const j = e < 0.78 ? 0.05 : 0;
        q.grp.position.set(q.c.x + q.out.x * q.v * sa + q.vx * sa * sa * 0.9 + (Math.random() - 0.5) * j, q.c.y + q.out.y * q.v * sa + (Math.random() - 0.5) * j, 0.15 + q.vz * sa);
        q.grp.rotation.set(q.tw * sa * 0.5, q.tw * sa, q.sp * sa); q.grp.scale.setScalar(Math.max(0.001, 1 - seg(e, 1.9, 2.55)));
      }
      // its wings shed feathers that ignite and burn to ash as the torrent carries them away
      if (e > 0.35 && e < 1.95) {
        const n = Math.floor((low ? 50 : 120) * dt + Math.random());
        for (let k = 0; k < n; k++) {
          const q = fe[fei++ % NFE], w = Math.floor(Math.random() * 6); q.on = true; q.t = 0; q.life = 1.1 + Math.random() * 0.7; q.s = 0.8 + Math.random() * 0.7;
          wingPoint(q.p, w, 0.3 + Math.random() * 0.7, 50); fV.copy(q.p).sub(SER).normalize();
          q.v.copy(fV).multiplyScalar(1 + Math.random() * 2.5).addScaledVector(dE, 4 + Math.random() * 6); q.v.y += (Math.random() - 0.3) * 1.5;
          q.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.w.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 9);
        }
      }
      for (let i = 0; i < NFE; i++) {
        const q = fe[i];
        if (q.on) { q.t += dt; if (q.t > q.life) q.on = false }
        if (!q.on) { M4.makeScale(0, 0, 0); feathers.setMatrixAt(i, M4); continue }
        const u = q.t / q.life;
        if (u < 0.15) feC.copy(cFV).lerp(cFG, u / 0.15); else if (u < 0.45) feC.copy(cFG).lerp(cFE, (u - 0.15) / 0.3); else feC.copy(cFE).lerp(cFA, Math.min(1, (u - 0.45) / 0.4));
        feathers.setColorAt(i, feC);
        q.v.multiplyScalar(Math.exp(-dt * 0.6)); q.v.addScaledVector(dE, 7 * dt); q.p.addScaledVector(q.v, dt); q.r.x += q.w.x * dt; q.r.y += q.w.y * dt; q.r.z += q.w.z * dt;
        Q4.setFromEuler(q.r); S3.setScalar(q.s * (1 - seg(u, 0.6, 1))); M4.compose(q.p, Q4, S3); feathers.setMatrixAt(i, M4);
      }
      feathers.instanceMatrix.needsUpdate = true; if (feathers.instanceColor) feathers.instanceColor.needsUpdate = true;
      // its eye glows... and shatters into light
      const eyK = seg(e, 0.95, 1.4), ex = e >= 1.4 ? 1 - seg(e, 1.4, 1.8) : 0, fl2 = 0.8 + 0.2 * Math.sin(T * 47);
      if (e >= 1.4) fireOnce('eye', () => { ev('impact'); kick(2.6, 0.7, 30); burst(SER, low ? 70 : 170, 24, 0.2, 1.4) });
      eyeGlow.scale.setScalar(e < 1.4 ? 1.5 + 6 * eyK : 7.5 + 34 * (1 - ex)); eyeGlow.material.opacity = e < 1.4 ? 0.85 * eyK * fl2 : 0.9 * ex;
      eyeWhite.scale.setScalar(e < 1.4 ? 0.6 + 2.6 * eyK * fl2 : 3 + 18 * (1 - ex)); eyeWhite.material.opacity = e < 1.4 ? eyK : ex;
      eyeStar.scale.setScalar(e < 1.4 ? 2 + 9 * eyK : 11 + 50 * (1 - ex)); eyeStar.material.opacity = e < 1.4 ? eyK : ex; eyeStar.material.rotation = T * 1.5;
      // ...then it dissolves from the eye out into flakes, embers and gold, streaming on along the beam
      const dis = e >= 1.42 ? 1.22 * eOut(clamp((e - 1.42) / 1.05, 0, 1)) : -1;
      serM.uniforms.uDis.value = dis; fxM.uniforms.uDis.value = dis; serM.uniforms.uTime.value = T; fxM.uniforms.uTime.value = T;
      if (dis >= 0) fireOnce('ash', () => ev('ash'));
      if (dis >= 0 && dis < 1.15) {
        const n = Math.floor((low ? 150 : 340) * dt + Math.random());
        for (let k = 0; k < n; k++) {
          const w = Math.floor(Math.random() * 6), t = WT[w], f = dis * 560 / Math.hypot(t[0] - 700, t[1] - 580);
          if (f > 1.05) continue;
          wingPoint(fV, w, Math.max(0.05, f), 120); const r = Math.random();
          if (r < 0.5) { const q = fl[fi++ % NF]; q.on = true; q.t = 0; q.life = 1.6; q.p.copy(fV); q.v.copy(dE).multiplyScalar(6 + Math.random() * 9); q.v.x += (Math.random() - 0.5) * 2; q.v.y += (Math.random() - 0.35) * 2; q.v.z += (Math.random() - 0.5) * 2; q.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); q.w.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 12); q.sx = 0.1 + Math.random() * 0.18; q.sy = 0.07 + Math.random() * 0.08 }
          else if (r < 0.75) { const q = em[ei++ % NE]; q.on = true; q.t = 0; q.life = 1.2; q.p.copy(fV); q.v.copy(dE).multiplyScalar(7 + Math.random() * 8); q.v.y += (Math.random() - 0.3) * 1.5 }
          else { const q = gm[gmi++ % NGM]; q.on = true; q.t = 0; q.life = 0.9 + Math.random() * 0.5; q.p.copy(fV); q.v.copy(dE).multiplyScalar(9 + Math.random() * 10); q.v.y += (Math.random() - 0.5) * 2 }
        }
      }
      for (let i = 0; i < NF; i++) {
        const q = fl[i];
        if (q.on) { q.t += dt; if (q.t > q.life) q.on = false }
        if (!q.on) { M4.makeScale(0, 0, 0); flakes.setMatrixAt(i, M4); continue }
        q.v.multiplyScalar(Math.exp(-dt * 0.2)); q.v.y += 0.15 * dt; q.p.addScaledVector(q.v, dt); q.r.x += q.w.x * dt; q.r.y += q.w.y * dt; q.r.z += q.w.z * dt;
        Q4.setFromEuler(q.r); S3.set(q.sx, q.sy, 1); M4.compose(q.p, Q4, S3); flakes.setMatrixAt(i, M4);
      }
      flakes.instanceMatrix.needsUpdate = true;
      for (let i = 0; i < NE; i++) { const q = em[i]; if (!q.on) continue; q.t += dt; if (q.t > q.life) { q.on = false; ea.fill(-999, i * 3, i * 3 + 3); continue } q.v.multiplyScalar(Math.exp(-dt * 0.2)); q.p.addScaledVector(q.v, dt); ea[i * 3] = q.p.x; ea[i * 3 + 1] = q.p.y; ea[i * 3 + 2] = q.p.z }
      eg.attributes.position.needsUpdate = true;
      for (let i = 0; i < NGM; i++) { const q = gm[i]; if (!q.on) continue; q.t += dt; if (q.t > q.life) { q.on = false; gmA.fill(-999, i * 3, i * 3 + 3); continue } q.p.addScaledVector(q.v, dt); gmA[i * 3] = q.p.x; gmA[i * 3 + 1] = q.p.y; gmA[i * 3 + 2] = q.p.z }
      gmG.attributes.position.needsUpdate = true;
      // the beam surges, a last shockwave, then white
      if (e >= 2.25) {
        fireOnce('surge', () => { kick(2.2, 0.6, 26); ev('blow') });
        const u = e - 2.25; shock.position.copy(SER); shock.quaternion.copy(camera.quaternion); shock.scale.setScalar(3 + 70 * eOut(clamp(u / 0.5, 0, 1))); shockM.opacity = 0.95 * (1 - seg(u, 0.12, 0.5));
        flash.material.opacity = 0.7 * seg(u, 0, 0.08); flash.scale.setScalar(20 + 60 * seg(u, 0, 0.5));
      }
    }
    // sparks
    for (let i = 0; i < NS; i++) { const q = sv[i]; if (!q.on) continue; q.t += dt; if (q.t > q.life) { sa[i * 3] = -999; sa[i * 3 + 1] = -999; sa[i * 3 + 2] = -999; q.on = false; continue } q.v.multiplyScalar(Math.exp(-dt * 2.2)); q.p.addScaledVector(q.v, dt); sa[i * 3] = q.p.x; sa[i * 3 + 1] = q.p.y; sa[i * 3 + 2] = q.p.z }
    sgm.attributes.position.needsUpdate = true;
    // the camera, then the angel's card turned to face it (round: it reads from any side), and the whip's streaks
    if (bloom && !inBeam) bloom.strength = 0.3 + 0.08 * vd + 0.2 * litK - 0.18 * seg(T, TL.BM - 0.05, TL.BM + 0.1) * (1 - seg(T, TL.HIT + 0.05, TL.HIT + 0.3));
    if (bloom && FULL && T >= TL.SL - 0.1 && T < TL.BM) bloom.strength = 0.16 + 0.06 * vd;
    if (bloom && FULL && T >= TL.BM) bloom.strength = T < TL.HIT ? 0.12 : 0.12 + 0.1 * seg(T, TL.END - 0.5, TL.END - 0.3);
    placeCamera(T, dtR); drawBolts(dt); fxC();
    tmp.copy(camera.position).sub(serPiv.position); serPiv.rotation.set(0, Math.atan2(tmp.x, tmp.z), 0);
    serM.uniforms.uTime.value = T; fxM.uniforms.uTime.value = T;
    skyU.uCamUp.value.set(0, 1, 0).applyQuaternion(camera.quaternion); skyU.uInH.value = Math.tan(camera.fov * Math.PI / 360) / Math.hypot(1, Math.tan(camera.fov * Math.PI / 360));
    const sk = FULL ? 0.7 * seg(Rr, R_SL - 0.2, R_SL - 0.05) * (1 - seg(Rr, R_SL + 0.25, R_SL + 0.6)) + 0.75 * seg(Rr, R_BM, R_BM + 0.1) * (1 - seg(T, TL.HIT + 0.05, TL.HIT + 0.25)) : RM || inBeam ? 0 : seg(T, TL.TH, TL.TH + 0.1) * (1 - seg(T, TL.TH + 0.35, TL.HIT - 0.2)) * 0.6 + 0.35 * seg(T, TL.HIT - 0.3, TL.HIT) * (1 - seg(T, TL.HIT, TL.HIT + 0.3));
    stM.opacity = sk; streaks.visible = sk > 0;
    if (sk > 0) {
      const z = -2, hh = Math.tan(camera.fov * Math.PI / 360) * 2, ww = hh * camera.aspect;
      for (let i = 0; i < NST; i++) {
        const q = sd[i], ph = (T * 3.5 + q.r * 7) % 1, r0 = q.r * (0.6 + ph * 0.8), r1 = r0 + q.l * (0.5 + ph);
        const cx = Math.cos(q.a), cy = Math.sin(q.a);
        tmp.set(cx * r0 * ww, cy * r0 * hh, z).applyMatrix4(camera.matrixWorld); stA.set([tmp.x, tmp.y, tmp.z], i * 6);
        tmp.set(cx * r1 * ww, cy * r1 * hh, z).applyMatrix4(camera.matrixWorld); stA.set([tmp.x, tmp.y, tmp.z], i * 6 + 3);
      }
      stG.attributes.position.needsUpdate = true;
    }
    drawCards(T);
    // the overlays: the white we come from; (full) the cream we pass into our beam through, as drawAsh opens;
    // (reduced motion) the dip into light; the white we go to
    let wv = 1 - seg(T, 0.02, 0.38), wcol = '#fffaf0';
    if (RM) dip.style.opacity = (Math.sin(Math.PI * clamp((T - (TL.X - 0.4)) / 0.8, 0, 1)) * 0.92).toFixed(3);
    else {
      // (variation B: the flashes — gold at his blow, violet at the slam, gold at the throw)
      const fb = T >= TL.BL ? 0.3 * (1 - seg(T, TL.BL, TL.BL + 0.22)) : 0, fv = T >= TL.SL ? 0.55 * (1 - seg(T, TL.SL, TL.SL + 0.1)) : 0, fo = T >= TL.TH ? (FULL ? 0.4 : 0.85) * (1 - seg(T, TL.TH + 0.02, TL.BM + (FULL ? 0.08 : 0.16))) : 0;
      const col = fo > 0.001 ? '#fff0c0' : fv > 0.001 ? '#c9a2ff' : '#ffe9b8', o = Math.max(fb, fv, fo);
      if (dip.style.background !== col) { dip.style.background = col; dip.style.mixBlendMode = 'screen' } dip.style.opacity = o.toFixed(3);
    }
    if (hit.done) {
      if (FULL) wv = Math.max(wv, 0.15 * seg(e, 0, 0.03) * (1 - seg(e, 0.05, 0.2)));
      else if (!RM) wv = Math.max(wv, 0.35 * seg(e, 0, 0.04) * (1 - seg(e, 0.05, 0.12)));
    }
    if (whiteAt == null && T >= T_WHITE - WHITE_IN) whiteAt = T;
    if (whiteAt != null) { const k = clamp((T - whiteAt) / (fade.fast ? 0.25 : WHITE_IN), 0, 1); wv = Math.max(wv, k); if (k > 0.02 && where() === 'space') wcol = '#ffffff' }
    if (wv >= 0.999 && whiteAt != null) fireOnce('white', () => { ev('white'); try { opts.onWhite && opts.onWhite(where()) } catch (er) { console.error(er) } tq.push({ at: T + 0.04, fn: finish }) });
    wh.style.opacity = wv.toFixed(3); if (wh.style.background !== wcol) wh.style.background = wcol;
    for (let k = tq.length - 1; k >= 0; k--) if (T >= tq[k].at) { const f = tq[k].fn; tq.splice(k, 1); f() }
  }
  function render() { if (!lost) composer.render() }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual || finished) return;
    try { step(dt); render() } catch (e) { console.error(e); if (!finished) { finished = true; try { opts.onWhite && !once.white && opts.onWhite(where()) } catch (er) {} cleanup(); resolve('nogl') } }
  }
  raf = requestAnimationFrame(frame);
  // a safety net (wall clock: a hidden tab, a stalled device): never more than 20 s
  safety = setTimeout(() => { if (!finished && !manual) { try { if (!once.white) { once.white = 1; opts.onWhite && opts.onWhite(where()) } } catch (e) {} finish() } }, 20000);
  if (opts.debug) Object.assign(opts.debug, {
    manual: () => { manual = true }, advance: (sec, st = 1 / 30, draw = 1) => { const n = Math.max(1, Math.round(sec / st)); for (let k = 0; k < n; k++) step(sec / n); if (draw) render() },
    info: () => { renderer.info.autoReset = false; renderer.info.reset(); composer.render(); const r = { T, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height }; renderer.info.autoReset = true; return r },
    sync: () => { const gl = renderer.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) },
    times: () => Object.assign({}, TL, { WHITE: T_WHITE, TEND: Rof(T_WHITE) + 0.15 }),
    shot: (q = 0.88) => {
      composer.render();
      const w = canvas.width, h = canvas.height, [c, g] = cnv(w, h), k = w / view.W; g.drawImage(canvas, 0, 0);
      const op = el => +(el.style.opacity === '' ? 1 : el.style.opacity);
      if (op(vig) > 0) { const vg = g.createRadialGradient(w / 2, h / 2, Math.hypot(w, h) * 0.28, w / 2, h / 2, Math.hypot(w, h) * 0.5); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,6,40,.45)'); g.fillStyle = vg; g.fillRect(0, 0, w, h) }
      if (op(dip) > 0) { g.globalAlpha = op(dip); g.globalCompositeOperation = dip.style.mixBlendMode === 'screen' ? 'screen' : 'source-over'; g.fillStyle = dip.style.background || '#ffe9b8'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over' }
      if (op(wh) > 0) { g.globalAlpha = op(wh); g.fillStyle = wh.style.background || '#fffaf0'; g.fillRect(0, 0, w, h) }
      g.globalAlpha = 0.85; g.font = `italic ${19 * k}px Georgia, serif`; g.fillStyle = 'rgba(40,20,50,.45)'; const bw = 112 * k, bh = 42 * k; g.beginPath(); g.roundRect(w - bw - 14 * k, h - bh - 14 * k, bw, bh, bh / 2); g.fill(); g.fillStyle = '#fff6e0'; g.textAlign = 'center'; g.fillText('Passer ⏭', w - bw / 2 - 14 * k, h - 14 * k - bh / 2 + 6 * k); g.globalAlpha = 1;
      return c.toDataURL('image/jpeg', q);
    },
    skip: onSkip, finish,
  });
}
