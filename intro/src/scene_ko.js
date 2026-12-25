// =========================================================================================
// Scribble Wizards — 3D scene 'ko' (5.0): the Last Judgement's first explosion, in 3D.
// The SAME moment as the game's 2D "wake" (render.js, the final judgement QTE 'jq': states 'black' -> 'wake' -> 'getup'):
// the two swords planted in the floor explode and blow the floor away; everything goes black; we open our eyes
// (they blink, then open wide), lying on the last broken slab of marble above the void, the horizon tilted and slowly
// straightening, debris falling into the clouds far below, the Devoured Seraph (the game's own drawing) behind,
// its great eye following us. The TWO swords appear far away in the air in a flash, turn their points on us (our eyes
// half close) and rush at us, fast (~0.85 s), our sleeves and wand raised to shield. A blaze of white, and the game
// goes on with 'getup' (the wizard jumps back up under his shield and the two swords slam on it).
// window.SWIntro.scene('ko', opts) -> Promise('end' | 'skip' | 'nogl')
//   opts.low      low-power settings      opts.reduced  prefers-reduced-motion: the swords rise and aim, never fly at us
//   opts.shake    0..1                    opts.short    the short version (from the 2nd time): ~3 s, a short slow motion
//   opts.drawSeraph (g, t, w, h): draws the angel (the game's DRAW2.seraph, devoured), centred, into a 2D context of w x h
//   opts.palette  the swords' colours: 'gold' (as in the 2D) | 'fierce' | 'void'
//   opts.colors   { robe, cuff, hand, stars }   opts.drawWand (g, t)   opts.wandCol   (our sleeves and wand)
//   opts.event    (name): start, open, rise, aim, rush, slow, impact, white, end, skip
//   opts.onWhite  (): called once while the screen is fully white (the game moves on to 'getup' under it)
// =========================================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const eBack = t => { t = clamp(t, 0, 1); const k = 1.9; return 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2) };
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }
// a cubic Hermite step: from p0 to p1 with the speeds v0, v1 (per second) over the duration d
const herm = (p0, p1, v0, v1, d, u) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * v0 * d + (-2 * u3 + 3 * u2) * p1 + (u3 - u2) * v1 * d };

// ---- the palettes: the game's own sword colours (SWPAL in render.js) and a sky for each phase ----
const PAL = {
  gold: {
    sw: { f0: [255, 170, 60], f1: [255, 140, 40], f2: [255, 240, 180], b: ['#fffbe0', '#ffe08a', '#d8a840', '#8a5a10'], ink: '#5a3a08', ful: '#7a5010', gd: '#ffd76e', grip: '#6a3a14', strip: '#c8a040' },
    sky: { zen: '#1d1452', mid: '#9a4c8e', hor: '#ffc282', sun: '#fff0c8', haze: '#ffd9aa' }, cloud: '#fff4e2', cloudSh: '#e8b89a', glow: '255,236,180', ray: '255,240,200', mote: '#fff1b8', key: 0xffe3a8, fog: 0xffe2bf,
  },
  fierce: {
    sw: { f0: [255, 150, 50], f1: [255, 110, 30], f2: [255, 230, 170], b: ['#fff4e0', '#ffd08a', '#e0903a', '#8a3a10'], ink: '#5a2608', ful: '#7a3a10', gd: '#ffc070', grip: '#6a2a14', strip: '#d89040' },
    sky: { zen: '#22083e', mid: '#a0406a', hor: '#ffb070', sun: '#fff0c8', haze: '#ffc890' }, cloud: '#ffe6cc', cloudSh: '#c86a6a', glow: '255,200,140', ray: '255,215,160', mote: '#ffd49a', key: 0xffc890, fog: 0xffc898,
  },
  void: {
    sw: { f0: [180, 140, 255], f1: [180, 140, 255], f2: [243, 230, 255], b: ['#f8f0ff', '#d6b6ff', '#9a6ae0', '#45177e'], ink: '#2a0f4a', ful: '#5a2a90', gd: '#e6c8ff', grip: '#6a3fc8', strip: '#d9c2ff' },
    sky: { zen: '#0e0424', mid: '#4a1e7a', hor: '#b884e8', sun: '#f6e8ff', haze: '#d8b4ff' }, cloud: '#e9dcff', cloudSh: '#7a4ab0', glow: '220,190,255', ray: '225,200,255', mote: '#e6d2ff', key: 0xd8b8ff, fog: 0xc8a0f0,
  },
};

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
function shadeHex(h, f) { const c = new THREE.Color(h), t = f < 0 ? 0 : 1, p = Math.abs(f); c.r += (t - c.r) * p; c.g += (t - c.g) * p; c.b += (t - c.b) * p; return '#' + c.getHexString() }
function starPath(g, x, y, R) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath(); g.fill() }
// our arm, seen from behind (as in scene 'offer', drawn like the game's wizard): the sleeve rises from the bottom, the round hand on top
const AW = 512, AH = 1024, HX = 256, HYc = 210, HRr = 92;
function armCanvas(col, kind) {
  const [c, g] = cnv(AW, AH), ink = '#1a0a2a';
  g.lineJoin = g.lineCap = 'round';
  const sl = new Path2D(); sl.moveTo(150, 318); sl.bezierCurveTo(136, 520, 92, 790, 52, 1040); sl.lineTo(486, 1040); sl.bezierCurveTo(452, 790, 388, 520, 362, 318); sl.closePath();
  const gr = g.createLinearGradient(52, 0, 486, 0); gr.addColorStop(0, shadeHex(col.robe, -0.35)); gr.addColorStop(0.6, col.robe); gr.addColorStop(1, shadeHex(col.robe, 0.15));
  g.fillStyle = gr; g.fill(sl);
  g.save(); g.clip(sl);
  if (col.stars) { g.fillStyle = '#ffe28a'; for (const [x, y, R] of [[200, 470, 17], [330, 620, 14], [170, 760, 20], [380, 880, 16], [250, 980, 18], [300, 420, 10]]) starPath(g, x, y, R) }
  g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 10; g.beginPath(); g.moveTo(300, 360); g.bezierCurveTo(320, 600, 360, 800, 400, 1040); g.stroke();
  const sh = g.createLinearGradient(0, 300, 0, 420); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 300, AW, 120);
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 14; g.stroke(sl);
  const hg = g.createRadialGradient(HX - 30, HYc - 36, 10, HX, HYc, HRr * 1.1); hg.addColorStop(0, shadeHex(col.hand, 0.25)); hg.addColorStop(0.65, col.hand); hg.addColorStop(1, shadeHex(col.hand, -0.18));
  const thumb = () => { g.beginPath(); if (kind === 'fist') g.ellipse(HX - 52, HYc + 30, 54, 30, -0.35, 0, TAU); else g.ellipse(HX - 100, HYc + 14, 30, 50, -0.75, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = ink; g.lineWidth = 12; g.stroke() };
  if (kind !== 'fist') thumb();
  g.beginPath(); g.arc(HX, HYc, HRr, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = ink; g.lineWidth = 13; g.stroke();
  if (kind === 'fist') { thumb(); g.strokeStyle = 'rgba(26,10,42,.55)'; g.lineWidth = 7; for (const y of [-40, -8, 24]) { g.beginPath(); g.arc(HX + 64, HYc + y, 24, -1.2, 1.2); g.stroke() } }
  else { g.strokeStyle = 'rgba(26,10,42,.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX + 6, HYc + 26, 46, 0.4, 2.2); g.stroke() }
  const cb = new Path2D(); cb.ellipse(HX, 318, 122, 40, 0, 0, TAU);
  const cg = g.createLinearGradient(130, 0, 380, 0); cg.addColorStop(0, shadeHex(col.cuff, -0.3)); cg.addColorStop(0.55, col.cuff); cg.addColorStop(1, shadeHex(col.cuff, 0.3));
  g.fillStyle = cg; g.fill(cb); g.strokeStyle = ink; g.lineWidth = 12; g.stroke(cb);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(HX - 20, 306, 70, 9, -0.05, 0, TAU); g.fill();
  return c;
}
function defaultWand(g) {
  g.lineCap = 'round'; g.strokeStyle = '#1d1530'; g.lineWidth = 5.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(36, 0); g.stroke();
  g.strokeStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(36, 0); g.stroke();
  g.fillStyle = '#ffe28a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? 2.6 : 6; g.lineTo(40 + Math.cos(a) * rr, Math.sin(a) * rr) } g.closePath(); g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#1d1530'; g.stroke();
}
function stripeTex(base, strip) { // the leather strips wound round the grip
  const [c, g] = cnv(64, 64); g.fillStyle = base; g.fillRect(0, 0, 64, 64); g.strokeStyle = strip; g.lineWidth = 5;
  for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(0, i * 32 + 4); g.lineTo(64, i * 32 + 22); g.stroke() }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t;
}
function eyeTex(gd, ink) { // the little eye on the pommel (as on the game's swords)
  const [c, g] = cnv(128, 128); g.fillStyle = gd; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill();
  g.fillStyle = '#fffdf4'; g.beginPath(); g.ellipse(64, 64, 46, 28, 0, 0, TAU); g.fill(); g.strokeStyle = ink; g.lineWidth = 5; g.stroke();
  const ir = g.createRadialGradient(64, 64, 2, 64, 64, 24); ir.addColorStop(0, '#f0d0ff'); ir.addColorStop(0.6, '#8a3ad8'); ir.addColorStop(1, '#4a1580'); // (the angel's violet eye)
  g.fillStyle = ir; g.beginPath(); g.arc(64, 64, 23, 0, TAU); g.fill(); g.fillStyle = '#120a20'; g.beginPath(); g.arc(64, 64, 10, 0, TAU); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(57, 57, 5, 0, TAU); g.fill(); return tex(c);
}

// ---- a luminous sword, modelled on drawJudgeSword: blade, crescent guard, striped grip, pommel with an eye ----
// built along +X in the drawing's units (L = 420: the grip at -30..46, the guard at 44..86, the blade 70..L), then scaled
const SL = 420, SWS = 0.0055, HALF = SL * 0.5 * SWS; // (1.9 units long: the game's sword, life-size next to us)
function bladeGeo(P) {
  const st = [[70, 22], [SL - 50, 18], [SL, 0.01]], pos = [], col = [];
  // (luminous: the ridge white-hot, the upper bevel light gold, the lower one mid gold: never dark, unlike a lit metal)
  const b = P.b.map(h => new THREE.Color(h)), f2 = new THREE.Color(`rgb(${P.f2})`);
  const CT = b[1].clone().lerp(b[2], 0.6), CR = b[1].clone().lerp(new THREE.Color(1, 1, 1), 0.2), CR2 = b[2].clone(), CB = b[2].clone().lerp(b[3], 0.3); // (the 2D's gradient: light gold above the ridge, deeper gold below)
  for (let i = 0; i < st.length - 1; i++) {
    const [x0, w0] = st[i], [x1, w1] = st[i + 1], h0 = w0 * 0.24 + 0.5, h1 = w1 * 0.24 + 0.5;
    // four bevels: upper / lower, front / back (light above the ridge, darker below, like the drawing's gradient)
    for (const z of [1, -1]) {
      const q = (A, B, C, D) => { // quad: [point, colour] x 4
        for (const [v, cl] of [A, B, C, A, C, D]) { pos.push(...v); col.push(cl.r, cl.g, cl.b) }
      };
      const tE0 = [x0, w0, 0], tE1 = [x1, w1, 0], r0 = [x0, 0, z * h0], r1 = [x1, 0, z * h1], bE0 = [x0, -w0, 0], bE1 = [x1, -w1, 0];
      const T0 = [tE0, CT], T1 = [tE1, CT], U0 = [r0, CR], U1 = [r1, CR], L0 = [r0, CR2], L1 = [r1, CR2], B0 = [bE0, CB], B1 = [bE1, CB];
      if (z > 0) { q(T0, T1, U1, U0); q(L0, L1, B1, B0) } else { q(T0, U0, U1, T1); q(L0, B0, B1, L1) }
    }
  }
  // the base of the blade, hidden in the guard
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
function guardGeo() {
  const s = new THREE.Shape(); s.moveTo(70, 0); s.quadraticCurveTo(58, -50, 80, -86); s.quadraticCurveTo(46, -60, 44, 0); s.quadraticCurveTo(46, 60, 80, 86); s.quadraticCurveTo(58, 50, 70, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 12, bevelEnabled: true, bevelThickness: 3, bevelSize: 2.5, bevelSegments: 2, curveSegments: 14 }); g.translate(0, 0, -6); return g;
}
const outlineMat = (ink, w) => new THREE.ShaderMaterial({
  uniforms: { uCol: { value: new THREE.Color(ink) }, uW: { value: w }, uA: { value: 1 } }, side: THREE.BackSide, transparent: true,
  vertexShader: 'uniform float uW; void main(){ vec3 n = normalize(normal); vec4 wp = modelMatrix * vec4(position + n * uW, 1.0); gl_Position = projectionMatrix * viewMatrix * wp; }',
  fragmentShader: 'uniform vec3 uCol; uniform float uA; void main(){ gl_FragColor = vec4(uCol, uA); }',
});
// a flat ribbon along a world axis that always turns its face to the camera (the sword's flames, the streaks)
const AURA_VS = `
  uniform float uTime; varying vec2 vUv; varying float vFace;
  void main(){
    vUv = uv;
    vec3 a = (modelMatrix * vec4(position.x, 0.0, 0.0, 1.0)).xyz;
    vec3 ax = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    vec3 toC = normalize(cameraPosition - a);
    vec3 sd = cross(ax, toC); float l = length(sd); vFace = clamp(l * 1.6, 0.0, 1.0) * smoothstep(0.3, 2.0, distance(cameraPosition, a));
    sd = l > 1e-4 ? sd / l : vec3(0.0, 1.0, 0.0);
    float sc = length((modelMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
    gl_Position = projectionMatrix * viewMatrix * vec4(a + sd * position.y * sc, 1.0);
  }`;
function auraMat(P) {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uA: { value: 1 }, uC0: { value: new THREE.Color(`rgb(${P.f0})`) }, uC1: { value: new THREE.Color(`rgb(${P.f1})`) }, uC2: { value: new THREE.Color(`rgb(${P.f2})`) } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: AURA_VS,
    fragmentShader: `
      uniform float uTime, uA; uniform vec3 uC0, uC1, uC2; varying vec2 vUv; varying float vFace;
      void main(){
        float x = vUv.x, y = abs(vUv.y * 2.0 - 1.0);
        // jagged flickering flames, as in the drawing: wider near the guard, licking along the blade
        float edge = 0.62 + 0.2 * sin(x * 31.0 - uTime * 14.0) * (1.0 - x) + 0.12 * sin(x * 57.0 + uTime * 19.0) + 0.25 * (1.0 - x);
        float m = smoothstep(edge, edge - 0.35, y) * smoothstep(0.0, 0.12, x) * smoothstep(1.0, 0.86, x);
        vec3 c = x < 0.35 ? mix(uC0, uC1, x / 0.35) : mix(uC1, uC2, (x - 0.35) / 0.65);
        float a = m * (0.25 + 0.75 * x) * uA * vFace;
        gl_FragColor = vec4(c * a * 1.25, a);
      }`,
  });
}
// a cel shading baked into the vertex colours, lit from the top of the drawing (as the game's gradients are)
function bake(geo, hex, lo = 0.82, hi = 1.15) {
  const c = new THREE.Color(hex), n = geo.attributes.normal, col = new Float32Array(n.count * 3), L = new THREE.Vector3(0.3, 0.8, 0.52).normalize(), v = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i); const k = lo + (hi - lo) * (v.dot(L) * 0.5 + 0.5); col[i * 3] = Math.min(1, c.r * k); col[i * 3 + 1] = Math.min(1, c.g * k); col[i * 3 + 2] = Math.min(1, c.b * k) }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}
function makeSword(P, keep, low) {
  const S = SL, sc = SWS, root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  body.position.x = -S * 0.5 * sc; body.scale.setScalar(sc); // (the root sits at the middle of the sword)
  // drawn like the game's swords: flat colours, the blade light above its ridge and darker below, an ink outline
  const flat = keep(new THREE.ShaderMaterial({
    uniforms: { uBoost: { value: 0.8 }, uRim: { value: new THREE.Color(`rgb(${P.f2})`) }, uRimK: { value: 0.8 } }, vertexColors: true, side: THREE.DoubleSide, // (seen from any side: a solid blade, never a hollow outline)
    vertexShader: 'varying vec3 vC, vN, vV; void main(){ vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uBoost, uRimK; uniform vec3 uRim; varying vec3 vC, vN, vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); vec3 c = vC * uBoost; c = max(mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, 1.7), 0.0); gl_FragColor = vec4(c + uRim * pow(f, 2.5) * uRimK, 1.0); }',
  }));
  const blade = new THREE.Mesh(keep(bladeGeo(P)), flat);
  const guard = new THREE.Mesh(keep(bake(guardGeo(), P.gd)), flat);
  const gripT = keep(stripeTex(P.grip, P.strip));
  const grip = new THREE.Mesh(keep(new THREE.CylinderGeometry(11, 11, 76, 12, 1, false)), keep(new THREE.MeshBasicMaterial({ map: gripT, toneMapped: false, color: new THREE.Color(1.25, 1.2, 1.15) })));
  grip.rotation.z = Math.PI / 2; grip.position.x = 8;
  const pom = new THREE.Mesh(keep(bake(new THREE.SphereGeometry(15, 16, 12), P.gd)), flat); pom.position.x = -38; pom.scale.z = 0.75;
  const eyeM = keep(new THREE.MeshBasicMaterial({ map: keep(eyeTex(P.gd, P.ink)), transparent: true, toneMapped: false }));
  for (const z of [1, -1]) { const e = new THREE.Mesh(keep(new THREE.CircleGeometry(13, 20)), eyeM); e.position.set(-38, 0, z * 11.4); if (z < 0) e.rotation.y = Math.PI; body.add(e) }
  const ful = new THREE.Mesh(keep(new THREE.BoxGeometry(SL - 150, 4, 12.5)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(P.ful).lerp(new THREE.Color(P.b[1]), 0.45), toneMapped: false }))); ful.position.x = 80 + (SL - 150) / 2; // (a soft groove, never a dark line)
  body.add(blade, guard, grip, pom, ful);
  // the violet gem set in the guard (the angel's colour), glowing
  const gem = new THREE.Mesh(keep(new THREE.OctahedronGeometry(13, 1)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.55, 1.6), toneMapped: false }))); gem.position.x = 74; gem.scale.set(0.6, 0.95, 1.35); // (at the foot of the blade, bulging out of both faces: seen when the point comes at us) body.add(gem);
  const gemO = new THREE.Mesh(gem.geometry, keep(outlineMat(P.ink, 2.4))); gemO.position.copy(gem.position); gemO.scale.copy(gem.scale); body.add(gemO);
  // the ink outline (the game's 3 px stroke): the same shapes, a little bigger, seen from behind
  const oM = keep(outlineMat(P.ink, 3.2));
  for (const m of [blade, guard, pom, grip]) { const o = new THREE.Mesh(m.geometry, oM); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); body.add(o) }
  // the flames along the blade
  const aM = keep(auraMat(P)), aura = new THREE.Mesh(keep(new THREE.PlaneGeometry(SL - 20, 2 * 48, low ? 8 : 24, 1)), aM);
  aura.geometry.translate(60 + (SL - 20) / 2, 0, 0); body.add(aura);
  return { root, body, aura: aM, outline: oM };
}

// ---- the floor we lie on: cracked marble tiles, glowing cracks where the swords were planted ----
function crackCanvas(low) {
  // the area x -12..12, z -22..2 (1 px = 24/N units): R = dark crack, G = its glow
  const N = low ? 512 : 1024, [c, g] = cnv(N, N), r = rng(77), k = N / 24;
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineJoin = g.lineCap = 'round';
  const W2 = (x, z) => [(x + 12) * k, (z + 22) * k];
  const crack = (x, z, a, len, w, depth) => {
    const pts = [W2(x, z)]; let px = x, pz = z;
    for (let j = 0; j < 8; j++) { a += (r() - 0.5) * 1.1; px += Math.cos(a) * len / 8; pz += Math.sin(a) * len / 8; pts.push(W2(px, pz)) }
    for (const [col, lw] of [['rgb(255,0,0)', w * 1.9], ['rgb(255,255,0)', w * 0.55]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.stroke() }
    if (depth < 2) for (let b = 0; b < 2; b++) { const q = 2 + ((r() * 5) | 0), [u, v] = pts[q]; crack(u / k - 12, v / k - 22, a + (r() - 0.5) * 2.4, len * 0.45, w * 0.6, depth + 1) }
  };
  // the cracks of the 2D scene, and new ones running out of the two holes the swords leave
  for (const [x, z, a, l] of [[-5, -6, 0.3, 6], [4, -5, 2.6, 7], [-1, -3.5, 1.2, 5], [7, -9, 2.2, 5], [-8, -12, -0.4, 6], [2, -15, 0.8, 6]]) crack(x, z, a, l, 2.6, 1);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) crack(s * 2.6, -8, i / 7 * TAU + r(), 2 + r() * 3, 3.4, 0);
  // the holes
  for (const s of [-1, 1]) { const [u, v] = W2(s * 2.6, -8), gr = g.createRadialGradient(u, v, 0, u, v, k * 0.5); gr.addColorStop(0, 'rgb(255,255,0)'); gr.addColorStop(0.5, 'rgba(255,120,0,.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(u, v, k * 0.5, 0, TAU); g.fill() }
  return tex(c, false);
}

function seraphCanvas() { // (fallback when no drawing is given) the Devoured Seraph as in drawWakeBg: dark wings open, its violet eye on us
  const [c, g] = cnv(1024, 512);
  const draw = t => {
    g.clearRect(0, 0, 1024, 512); g.save(); g.translate(512, 300); g.scale(1.15, 1.15);
    const br = 1 + Math.sin(t * 1.2) * 0.03;
    g.globalAlpha = 0.62; g.fillStyle = '#2a1036';
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      g.beginPath(); g.moveTo(0, 0);
      g.quadraticCurveTo(sd * (180 + k * 70) * br, -170 + k * 60, sd * (330 + k * 40) * br, -60 + k * 90);
      g.quadraticCurveTo(sd * (200 + k * 40), 10 + k * 30, 0, 20); g.fill();
    }
    g.beginPath(); g.arc(0, 0, 46, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    const eg = g.createRadialGradient(0, 0, 2, 0, 0, 70); eg.addColorStop(0, 'rgba(230,180,255,.95)'); eg.addColorStop(0.3, 'rgba(170,80,255,.5)'); eg.addColorStop(1, 'rgba(120,40,200,0)');
    g.fillStyle = eg; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fill();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 14, 6 + 3 * Math.sin(t * 2), 0, 0, TAU); g.fill();
    g.fillStyle = '#3a0a50'; g.beginPath(); g.arc(Math.sin(t * 0.7) * 3, 0, 4, 0, TAU); g.fill();
    g.restore();
  };
  return [c, draw];
}

let busy = false; // (one at a time: a second call while one plays gets the 2D)
export function ko(opts = {}) {
  if (busy) return Promise.resolve('nogl');
  busy = true;
  return new Promise(resolve => run(opts, r => { busy = false; resolve(r) }));
}

function run(opts, resolve) {
  // the 2D 'black' + 'wake' of the Last Judgement, in 3D. Times in seconds, from the black.
  // SH (short, from the 2nd time): almost no black, the eyes already opening, a short slow motion.
  // RM (reduced motion): the swords rise and turn their points on us, but never fly at us; a soft white.
  const low = !!opts.low, RM = !!opts.reduced, SH = !!opts.short && !RM, SHK = RM ? 0 : (opts.shake == null ? 1 : +opts.shake), PL = PAL[opts.palette] || PAL.gold, P = PL.sw;
  const BLACK = SH ? 0.12 : 0.45, W_OFF = SH ? 0.8 : 0; // (the wake clock starts after the black; the short one starts with the eyes half open)
  const T_RISE = 1.05, T_TURN = 1.5, T_RUSH = 1.9, RA = SH ? 0.7 : 0.85, T_HIT = RM ? 2.9 : T_RUSH + RA; // (T_RISE: they appear in the air, far away)
  let skipped = false;
  const ev = (n, i) => { if (skipped && n !== 'white' && n !== 'skip-end') return; try { opts.event && opts.event(n, i) } catch (e) {} };
  // ---- the overlay ----
  const css = document.createElement('style');
  css.textContent = `
  #swko{position:fixed;inset:0;z-index:10000;background:#000;overflow:hidden;opacity:1;transition:opacity .7s;touch-action:none;user-select:none;-webkit-user-select:none;cursor:var(--c-ptr,pointer)}
  #swko canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swko .wh{position:absolute;inset:0;pointer-events:none;background:#fff;opacity:0}
  #swko .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#fff6e0;background:rgba(40,20,50,.45);border:1px solid rgba(255,230,180,.55);border-radius:999px;padding:10px 18px;cursor:var(--c-ptr,pointer);opacity:.85;z-index:2}
  #swko .skip:hover,#swko .skip:focus-visible{background:rgba(70,40,90,.75);outline:2px solid #ffe08a}`;
  const ov = document.createElement('div'); ov.id = 'swko'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Le Jugement');
  const canvas = document.createElement('canvas'), lid = document.createElement('canvas'), wh = document.createElement('div'), skip = document.createElement('button');
  wh.className = 'wh'; skip.className = 'skip'; skip.type = 'button'; skip.textContent = 'Passer ⏭';
  ov.append(canvas, lid, wh, skip); document.body.append(css, ov);
  const lg = lid.getContext('2d');

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' }); if (!renderer.getContext()) throw 0 }
  catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 1);

  const disposables = [], keep = o => { disposables.push(o); return o };
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 500);
  const HAZE = new THREE.Color('#ffd2b0');

  // ---- the sky of the ruined throne: night-violet above, corrupted magenta, a burning horizon; stars, a broken halo, rays ----
  const skyU = { uTime: { value: 0 } };
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(400, 32, 20)), keep(new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform float uTime; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      vec3 L(vec3 c){ return pow(c, vec3(2.2)); }
      void main(){
        vec3 d = normalize(vD); float e = d.y;
        vec3 c = e < 0.0 ? mix(L(vec3(.95, .66, .62)), L(vec3(.36, .16, .36)), smoothstep(-0.005, -0.12, e)) : e < 0.1 ? mix(L(vec3(1.0, .70, .48)), L(vec3(.69, .29, .42)), e / 0.1) : e < 0.3 ? mix(L(vec3(.69, .29, .42)), L(vec3(.29, .11, .37)), (e - 0.1) / 0.2) : mix(L(vec3(.29, .11, .37)), L(vec3(.07, .03, .16)), smoothstep(0.3, 0.75, e));
        // stars still visible high up
        vec2 sp = vec2(atan(d.x, -d.z) * 60.0, e * 60.0), ci = floor(sp); float st = h(ci);
        if (st > 0.93 && e > 0.18) { float tw = 0.4 + 0.6 * abs(sin(uTime * 1.5 + st * 40.0)); c += vec3(1.0) * tw * smoothstep(0.32, 0.0, length(fract(sp) - 0.5)) * smoothstep(0.18, 0.4, e); }
        // the broken halo of light behind the horizon, and god rays falling through the clouds
        vec3 hd = normalize(vec3(0.0, 0.0, -1.0)); float s = max(dot(d, hd), 0.0);
        c += L(vec3(1.0, .86, .63)) * 0.5 * pow(s, 24.0) + L(vec3(1.0, .55, .43)) * 0.3 * pow(s, 5.0);
        float a = atan(d.x, e + 0.02);
        float rays = 0.0; for (int i = 0; i < 7; i++) { float ai = (float(i) - 3.0) * 0.2 + sin(uTime * 0.3 + float(i)) * 0.03; rays += smoothstep(0.045, 0.0, abs(a - ai)) * (0.06 + 0.03 * sin(uTime * 0.8 + float(i) * 2.0)); }
        c += L(vec3(1.0, .86, .7)) * rays * smoothstep(0.0, 0.05, e) * smoothstep(0.9, 0.2, e) * 1.6;
        gl_FragColor = vec4(c, 1.0);
      }`,
  })));
  sky.renderOrder = -10; scene.add(sky);

  // ---- the Devoured Seraph, far above the horizon ----
  // the Devoured Seraph behind: the game's own drawing (DRAW2.seraph, in its devoured colours) on a glowing card, redrawn a few times a second
  const CW = low ? 900 : 1400, CH = Math.round(CW * 0.72), [cc, cg] = cnv(CW, CH), cardT = keep(tex(cc));
  const [fbC, drawFb] = seraphCanvas();
  const drawCard = t => {
    cg.clearRect(0, 0, CW, CH);
    if (opts.drawSeraph) { try { cg.save(); opts.drawSeraph(cg, t, CW, CH); cg.restore(); return } catch (e) { cg.restore() } }
    drawFb(t); cg.drawImage(fbC, 0, (CH - CW / 2) / 2, CW, CW / 2); // (no drawing given: the silhouette of the 2D wake)
  };
  drawCard(0); cardT.needsUpdate = true;
  const serG = new THREE.Group(); serG.position.set(0, 50, -165); scene.add(serG);
  const serGlow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(glowTex('210,160,255')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 })));
  serGlow.scale.setScalar(95); serGlow.position.z = -2; serG.add(serGlow);
  const card = new THREE.Mesh(keep(new THREE.PlaneGeometry(120, 120 * CH / CW)), keep(new THREE.MeshBasicMaterial({ map: cardT, transparent: true, depthWrite: false, toneMapped: false, color: new THREE.Color(0.92, 0.9, 0.95) })));
  serG.add(card); serG.lookAt(0, 0.5, 0); serG.renderOrder = -9;
  let cardTick = -1;

  // ---- banks of clouds in three layers, pinker near the horizon, and the edge of the clouds where the floor ends ----
  const clouds = [], rc = rng(31);
  const layers = [['#8a5a9a', '#4a2058', 0.45, 130, 12, 7], ['#e090a0', '#a05070', 0.5, 105, 4.5, 8], ['#ffd8c0', '#e09a88', 0.7, 85, 1.5, 9], ['#f0c8d0', '#b07090', 0.75, 70, -9, 13]];
  layers.forEach(([col, sh, op, d, y, n], li) => {
    const t2 = keep(cloudTex(li * 977 + 5, col, sh));
    for (let i = 0; i < (low ? Math.ceil(n * 0.7) : n); i++) {
      const m = keep(new THREE.SpriteMaterial({ map: t2, transparent: true, depthWrite: false, opacity: op, color: 0xffffff }));
      const sp = new THREE.Sprite(m), a = (i / (n - 1) - 0.5) * 2.3 + (rc() - 0.5) * 0.15, dd = d + rc() * 12, s2 = (li === 3 ? 20 : 24) + rc() * 12;
      sp.position.set(Math.sin(a) * dd, y + rc() * 2 + s2 * 0.08, -Math.cos(a) * dd); sp.scale.set(s2, s2 * 0.32, 1); sp.renderOrder = -7 + li;
      sp.userData = { v: (0.3 + li * 0.25) * (rc() < 0.5 ? 1 : -1) }; scene.add(sp); clouds.push(sp);
    }
  });

  // ---- broken golden columns on floating islands ----
  const rockM = keep(new THREE.MeshLambertMaterial({ color: 0x7a5a6a, emissive: new THREE.Color('#3a1a3a'), emissiveIntensity: 0.6, flatShading: true }));
  const colM = keep(new THREE.MeshLambertMaterial({ color: 0xf2d9a6, emissive: new THREE.Color('#9a7030'), emissiveIntensity: 0.45 }));
  const islands = [];
  for (const [x, y, z, h, tl] of [[-30, 4.5, -48, 10, -0.06], [-19, 3.2, -42, 6, 0.12], [25, 5.5, -52, 12, 0.04], [37, 3, -45, 7, -0.15]]) {
    const g = new THREE.Group(), rock = new THREE.Mesh(keep(new THREE.ConeGeometry(3.6, 4.5, 7, 1)), rockM); rock.rotation.x = Math.PI; rock.position.y = -2.25; g.add(rock);
    const cg = keep(new THREE.CylinderGeometry(1.1, 1.1, h, 12, 3)); const pa = cg.attributes.position, rr = rng(h * 9 | 0);
    for (let i = 0; i < pa.count; i++) if (pa.getY(i) > h / 2 - 0.01) pa.setY(i, h / 2 - rr() * 1.8); // (a jagged broken top)
    cg.computeVertexNormals(); const col = new THREE.Mesh(cg, colM); col.position.y = h / 2; g.add(col);
    const base = new THREE.Mesh(keep(new THREE.BoxGeometry(3, 0.6, 3)), colM); base.position.y = 0.4; g.add(base);
    g.position.set(x, y, z); g.rotation.z = tl; scene.add(g); islands.push(g);
  }

  // ---- the floor ----
  const crkT = keep(crackCanvas(low));
  const floorU = { uTime: { value: 0 }, uCrk: { value: crkT }, uHaze: { value: HAZE }, uHot: { value: 0 } };
  // the only floor left: a broken slab of marble under us, everything else blown into the void
  const fragShape = new THREE.Shape(), rf = rng(4), FN = 15;
  for (let i = 0; i < FN; i++) { const a = i / FN * TAU, rx = 1.3 + rf() * 0.45, rz = (Math.sin(a) > 0 ? 1.7 : 1.0) + rf() * 0.45; const x = Math.cos(a) * rx, y = Math.sin(a) * rz; i ? fragShape.lineTo(x, y) : fragShape.moveTo(x, y) }
  const fragG = keep(new THREE.ShapeGeometry(fragShape)); fragG.translate(0, 0.35, 0); // (shape +y = in front of us)
  const sideG = keep(new THREE.ExtrudeGeometry(fragShape, { depth: 0.9, bevelEnabled: false })); sideG.translate(0, 0.35, 0);
  const side = new THREE.Mesh(sideG, keep(new THREE.MeshLambertMaterial({ color: 0x8a7266, emissive: new THREE.Color('#2a1020'), emissiveIntensity: 0.5, flatShading: true })));
  side.rotation.x = -Math.PI / 2; side.position.y = -0.902; scene.add(side);
  const floor = new THREE.Mesh(fragG, keep(new THREE.ShaderMaterial({
    uniforms: floorU, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      uniform float uTime, uHot; uniform sampler2D uCrk; uniform vec3 uHaze; varying vec3 vW;
      vec3 L(vec3 c){ return pow(c, vec3(2.2)); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec2 p = vW.xz; float dist = length(p - cameraPosition.xz);
        vec3 c = mix(L(vec3(.42, .36, .34)), L(vec3(.66, .58, .54)), smoothstep(0.4, 2.6, dist));
        // the tiles: a little different from one another, the joints darker
        vec2 q = p / 0.9, cell = floor(q); c *= 0.93 + 0.1 * h(cell);
        vec2 fq = fract(q), dd = min(fq, 1.0 - fq) / max(fwidth(q), vec2(1e-4)); float j = 1.0 - clamp(min(dd.x, dd.y) - 0.5, 0.0, 1.0);
        c *= 1.0 - 0.3 * j * smoothstep(35.0, 10.0, dist);
        // the cracks: dark, with a heart of embers
        vec2 cu = vec2((p.x + 12.0) / 24.0, (p.y + 22.0) / 24.0);
        if (cu.x > 0.0 && cu.x < 1.0 && cu.y > 0.0 && cu.y < 1.0) {
          vec4 k = texture2D(uCrk, cu);
          c = mix(c, L(vec3(.16, .1, .12)), k.r * 0.85);
          float fl = 0.7 + 0.3 * sin(uTime * 6.0 + p.x * 1.7 + p.y);
          c += L(vec3(1.0, .62, .27)) * k.g * fl * (1.1 + uHot * 1.5);
        }
        c = mix(c, uHaze, smoothstep(30.0, 62.0, dist));
        gl_FragColor = vec4(c, 1.0);
      }`,
  })));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  // rubble and a fallen column close to us
  const rubM = keep(new THREE.MeshLambertMaterial({ color: 0x9a8270, flatShading: true }));
  const rr = rng(9);
  for (const [x, z, s] of [[-0.9, -1.6, 0.14], [1.0, -1.9, 0.11], [0.4, -1.2, 0.06], [-0.3, -2.0, 0.08]]) {
    const m = new THREE.Mesh(keep(new THREE.DodecahedronGeometry(s, 0)), rubM); m.position.set(x, s * 0.35, z); m.rotation.set(rr() * 3, rr() * 3, rr() * 3); m.scale.y = 0.7; scene.add(m);
  }
  const fcol = new THREE.Group(), fc = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.2, 0.2, 1.3, 12)), colM); fcol.add(fc);
  fc.rotation.z = Math.PI / 2; fcol.position.set(-0.95, 0.12, -1.4); fcol.rotation.y = 0.9; fcol.scale.setScalar(0.6); // (no fallen column: it read as a big beige block)
  // a sea of clouds far below, in the void
  const lowT = keep(cloudTex(4321, '#f2b8b8', '#9a5078'));
  for (let i = 0; i < (low ? 10 : 18); i++) { const a = (i / 17 - 0.5) * 2.6 + (rc() - 0.5) * 0.2, d = 30 + rc() * 70, sp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: lowT, transparent: true, depthWrite: false, opacity: 0.8 }))); sp.position.set(Math.sin(a) * d, -14 - rc() * 10, -Math.cos(a) * d); const s2 = 30 + rc() * 25; sp.scale.set(s2, s2 * 0.35, 1); sp.renderOrder = -8; scene.add(sp); clouds.push(sp); sp.userData = { v: 0.4 } }

  // ---- light ----
  scene.add(new THREE.HemisphereLight(0xb070c0, 0x5a3a3a, 1.1));
  const key = new THREE.DirectionalLight(0xffc890, 2.4); key.position.set(0, 6, -60); scene.add(key); // (the burning horizon behind the things)
  const fill = new THREE.DirectionalLight(0xffe8d8, 0.7); fill.position.set(2, 3, 6); scene.add(fill);
  const hot = new THREE.PointLight(0xff8a3a, 0, 9, 2); hot.position.set(0, 0.6, -8); // (unused: there is no floor left for the swords to come out of)

  // ---- smoke drifting up, embers floating ----
  const smT = keep(glowTex('60,35,60', 0.4)), smokes = [];
  for (let i = 0; i < (low ? 4 : 7); i++) { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, opacity: 0 }))); m.userData = { x: (i / 6 - 0.5) * 30, z: -14 - (i % 3) * 8, ph: i / 7 }; scene.add(m); smokes.push(m) }
  const NM = low ? 90 : 220, mg = new THREE.BufferGeometry(), ma = new Float32Array(NM * 3), msd = [], rm = rng(5);
  for (let i = 0; i < NM; i++) msd.push([(rm() - 0.5) * 30, rm(), -1.5 - rm() * 22, rm() * TAU, 0.12 + rm() * 0.2]);
  mg.setAttribute('position', new THREE.BufferAttribute(ma, 3));
  const embers = new THREE.Points(mg, keep(new THREE.PointsMaterial({ map: keep(glowTex('255,190,110', 0.2)), size: 0.16, color: 0xffb070, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  embers.frustumCulled = false; scene.add(embers);

  // ---- debris of the blown-up floor, falling slowly into the void ----
  const NCH = low ? 50 : 110, chG = keep(new THREE.BoxGeometry(1, 0.6, 0.8)), chM = keep(new THREE.MeshLambertMaterial({ color: 0xf0e2c8, flatShading: true }));
  const chunks = new THREE.InstancedMesh(chG, chM, NCH); chunks.instanceMatrix.setUsage(THREE.DynamicDrawUsage); chunks.frustumCulled = false; scene.add(chunks);
  const chD = []; const cq = new THREE.Quaternion(), ce = new THREE.Euler(), cs = new THREE.Vector3(), cpv = new THREE.Vector3(), cm4 = new THREE.Matrix4();
  for (let i = 0; i < NCH; i++) { chD.push({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3(), s: 0 }); chunks.setColorAt(i, new THREE.Color(i % 3 ? '#fffaf0' : '#d8c4a4')) }
  let chk = 0;
  const rch = rng(12);
  for (let i = 0; i < NCH; i++) { const c = chD[i]; c.l = 99; c.p.set((rch() - 0.5) * 44, -14 + rch() * 26, -3 - rch() * 40); if (Math.abs(c.p.x) < 2.6 && c.p.z > -3.5) c.p.x = Math.sign(c.p.x || 1) * (2.6 + rch() * 2); c.v.set((rch() - 0.5) * 0.4, -0.6 - rch() * 1.6, 0); c.r.set(rch() * 3, rch() * 3, 0); c.w.set((rch() - 0.5) * 2, (rch() - 0.5) * 2, 0); c.s = 0.12 + rch() * 0.55 * (1 + Math.max(0, -c.p.z - 15) / 25) }
  const throwChunks = (x, z, n) => { for (let k = 0; k < n; k++) { const c = chD[chk++ % NCH], a = Math.random() * TAU, sp = 1 + Math.random() * 3.2; c.l = 1.6 + Math.random() * 0.6; c.p.set(x + Math.cos(a) * 0.3, 0.05, z + Math.sin(a) * 0.3); c.v.set(Math.cos(a) * sp, 3 + Math.random() * 5, Math.sin(a) * sp * 0.7); c.r.set(Math.random() * 3, Math.random() * 3, 0); c.w.set((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, 0); c.s = 0.06 + Math.random() * 0.16 } };
  const dustT = keep(glowTex('255,236,214', 0.35)), dusts = [];
  for (let i = 0; i < 2; i++) { const d = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: dustT, transparent: true, depthWrite: false, opacity: 0 }))); scene.add(d); dusts.push(d) }

  // ---- the two swords (the ones planted in the floor before the explosion), with their glow, glints and trails ----
  const flareT = keep(starTex('255,248,225')), softT = keep(glowTex(`${P.f1}`, 0.2)), trailN = low ? 16 : 26;
  const swords = [-1, 1].map((sd, i) => {
    const s = makeSword(P, keep, low);
    const tip = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: flareT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })));
    const glow = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: softT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })));
    const tg = new THREE.BufferGeometry(), tp = new Float32Array(trailN * 2 * 3), ta = new Float32Array(trailN * 2), sa2 = new Float32Array(trailN * 2), idx = [];
    for (let k = 0; k < trailN - 1; k++) { const o = k * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2) }
    for (let k = 0; k < trailN; k++) { ta[k * 2] = ta[k * 2 + 1] = k / (trailN - 1); sa2[k * 2] = -1; sa2[k * 2 + 1] = 1 }
    tg.setIndex(idx); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('aK', new THREE.BufferAttribute(ta, 1)); tg.setAttribute('aS', new THREE.BufferAttribute(sa2, 1));
    const tm = keep(new THREE.ShaderMaterial({
      uniforms: { uC1: { value: new THREE.Color(`rgb(${P.f1})`) }, uC2: { value: new THREE.Color(`rgb(${P.f2})`) }, uA: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: 'attribute float aK, aS; varying float vK, vS; void main(){ vK = aK; vS = aS; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 uC1, uC2; uniform float uA; varying float vK, vS; void main(){ float a = pow(clamp(1.0 - vK, 0.0, 1.0), 1.6) * clamp(1.0 - vS * vS, 0.0, 1.0) * uA; vec3 c = mix(uC2, uC1, vK); gl_FragColor = vec4(c * a * 1.4, a); }',
    }));
    const trail = new THREE.Mesh(tg, tm); trail.frustumCulled = false; keep(tg);
    scene.add(s.root, tip, glow, trail); s.root.visible = false;
    return Object.assign(s, { sd, i, tip, glow, trail, tp, tm, hist: [], ground: new THREE.Vector3(sd * 3.4, 2.4, -14), tipP: new THREE.Vector3(), dir: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(0, 0, 1), from: null, rose: false });
  });

  // ---- us: our sleeves and hands at the bottom of the picture, the wand in the right hand (raised to shield at the end) ----
  scene.add(camera);
  const col = Object.assign({ robe: '#6b4cff', cuff: '#f6c453', hand: '#ffd9b8', stars: true }, opts.colors || {});
  const armT = { open: keep(tex(armCanvas(col, 'open'))), fist: keep(tex(armCanvas(col, 'fist'))) };
  const ACW = 0.15, ACH = ACW * AH / AW;
  function arm(side, kind) {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); camera.add(g);
    const geo = keep(new THREE.PlaneGeometry(ACW, ACH)); if (side < 0) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)) }
    const m = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: armT[kind], transparent: true, alphaTest: 0.04, toneMapped: false, fog: false, color: new THREE.Color(0.74, 0.66, 0.74) })));
    m.position.y = -(0.5 - HYc / AH) * ACH; m.renderOrder = 3; tilt.add(m); tilt.rotation.x = -0.45;
    return g;
  }
  const armR = arm(1, 'fist'), armL = arm(-1, 'open');
  const WC = 640, WHc = 256, WK = 12.5, wandLen = 0.11, [wc, wg] = cnv(WC, WHc);
  wg.save(); wg.translate(30, WHc / 2); wg.scale(WK, WK); try { if (opts.drawWand) opts.drawWand(wg, 0); else defaultWand(wg) } catch (e) { defaultWand(wg) } wg.restore();
  const wandW = wandLen * WC / (44 * WK), wandH = wandW * WHc / WC;
  const wand = new THREE.Group(); armR.add(wand);
  const wandM = new THREE.Mesh(keep(new THREE.PlaneGeometry(wandW, wandH)), keep(new THREE.MeshBasicMaterial({ map: keep(tex(wc)), transparent: true, alphaTest: 0.02, toneMapped: false, fog: false, side: THREE.DoubleSide })));
  wandM.position.x = wandW / 2 - 30 / WC * wandW; wandM.renderOrder = 2; wand.add(wandM);
  const wandTip = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: flareT, color: new THREE.Color(opts.wandCol || '#ffd76e'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false })));
  wandTip.position.set(wandLen * 0.97, 0, 0.003); wandTip.scale.setScalar(0.03); wandTip.renderOrder = 4; wand.add(wandTip);
  const scrP = (nx, ny, d, out) => { const tv = Math.tan(camera.fov * Math.PI / 360); return out.set(nx * tv * camera.aspect * d, ny * tv * d, -d) };
  function placeArms(T, raise, flare) {
    const tr = SHK * (0.003 + 0.006 * raise) * Math.sin(T * 31), tr2 = SHK * 0.004 * Math.cos(T * 27);
    const k = ease(raise), br = Math.sin(T * 1.6) * 0.01, low2 = 1 - seg(T, 0.3, 1.6); // (the arms come up into view as we wake)
    scrP(lerp(0.6, 0.3, k), lerp(-0.9, -0.5, k) + br - low2 * 0.35, 0.5, armR.position).x += tr; armR.rotation.z = lerp(0.42, 0.2, k);
    scrP(lerp(-0.64, -0.36, k), lerp(-0.98, -0.6, k) + br * 0.8 - low2 * 0.4, 0.5, armL.position).y += tr2; armL.rotation.z = lerp(-0.5, -0.3, k);
    wand.rotation.z = lerp(2.0, 1.75, k); wand.position.set(0, 0, 0.004);
    wandTip.material.opacity = Math.min(1, 0.45 + 0.55 * k * (0.7 + 0.3 * Math.sin(T * 23)) + flare); wandTip.scale.setScalar(0.03 + 0.05 * k + flare * 0.5);
  }

  // ---- streaks of light rushing out of the vanishing point while they come ----
  const NST = low ? 60 : 130, stG = new THREE.InstancedBufferGeometry(); stG.copy(keep(new THREE.PlaneGeometry(1, 1))); keep(stG);
  stG.translate(0.5, 0, 0);
  const sO = new Float32Array(NST * 4), rs = rng(7);
  for (let i = 0; i < NST; i++) { const a = rs() * TAU, r = 1.2 + rs() * 9; sO[i * 4] = Math.cos(a) * r; sO[i * 4 + 1] = Math.sin(a) * r; sO[i * 4 + 2] = rs(); sO[i * 4 + 3] = 0.6 + rs() * 0.8 }
  stG.setAttribute('aO', new THREE.InstancedBufferAttribute(sO, 4)); stG.instanceCount = NST;
  const stU = { uTime: { value: 0 }, uA: { value: 0 }, uCol: { value: new THREE.Color('rgb(255,230,200)') }, uAxis: { value: new THREE.Vector3() }, uRX: { value: new THREE.Vector3() }, uRY: { value: new THREE.Vector3() }, uLen: { value: 6 } };
  const streaks = new THREE.Mesh(stG, keep(new THREE.ShaderMaterial({
    uniforms: stU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec4 aO; uniform float uTime, uLen; uniform vec3 uAxis, uRX, uRY; varying float vU, vV, vF;
      void main(){
        float f = fract(aO.z - uTime * 0.55 * aO.w); vF = f;
        float z = 3.0 + f * 30.0;
        vec3 base = cameraPosition + uAxis * (z - 4.0) + uRX * aO.x * (0.4 + z * 0.05) + uRY * aO.y * (0.4 + z * 0.05);
        vec3 toC = normalize(cameraPosition - base); vec3 sd = normalize(cross(uAxis, toC));
        vec3 p = base + uAxis * position.x * uLen * aO.w + sd * position.y * 0.04 * (0.6 + z * 0.02);
        vU = position.x; vV = position.y * 2.0;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: 'uniform float uA; uniform vec3 uCol; varying float vU, vV, vF; void main(){ float a = (1.0 - abs(vV)) * sin(vU * 3.14159) * smoothstep(1.0, 0.7, vF) * smoothstep(0.0, 0.1, vF) * uA; gl_FragColor = vec4(uCol * a, a); }',
  })));
  streaks.frustumCulled = false; streaks.renderOrder = 1; scene.add(streaks);

  // ---- post: a soft bloom on the brightest things (not on low-power devices) ----
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (!low) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.4, 0.92); composer.addPass(bloom) }
  composer.addPass(new OutputPass());

  // ---- size ----
  let LW = 1, LH = 1;
  function resize() {
    const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
    if (bloom) bloom.resolution.set(w / 2, h / 2);
    const asp = w / h;
    camera.aspect = asp; camera.fov = asp >= 1 ? 50 : clamp(2 * Math.atan(Math.tan(50 * Math.PI / 360) / asp * 0.8) * 180 / Math.PI, 50, 92); camera.updateProjectionMatrix();
    const k = Math.min(1, (window.devicePixelRatio || 1)) * (low ? 0.5 : 0.75); LW = lid.width = Math.max(2, Math.round(w * k)); LH = lid.height = Math.max(2, Math.round(h * k));
  }
  resize(); addEventListener('resize', resize);

  // ---- the camera: lying on the floor, the horizon tilted and slowly straightening; shakes ----
  const base = { pos: new THREE.Vector3(), r: new THREE.Vector3(1, 0, 0), u: new THREE.Vector3(0, 1, 0), f: new THREE.Vector3(0, 0, -1) };
  const look = new THREE.Vector3(), camFwd = new THREE.Vector3(), camR = new THREE.Vector3(), camU = new THREE.Vector3();
  const kicks = []; const kick = (a, d = 0.5, f = 22) => { if (SHK > 0) kicks.push({ t: 0, a: a * SHK, d, f, ph: Math.random() * 9 }) };
  function placeCamera(Wt, dt, rush) {
    const breath = Math.sin(Wt * 1.3) * 0.02;
    camera.position.set(Math.sin(Wt * 0.5) * 0.03, 0.5 + breath, 0);
    look.set(0, 1.0 + 0.35 * seg(Wt, T_RISE, T_TURN + 0.2) - 0.2 * seg(Wt, T_RUSH, T_HIT), -20);
    let sx = 0, sy = 0, sr = 0;
    for (let k = kicks.length - 1; k >= 0; k--) { const q = kicks[k]; q.t += dt; const e = q.a * Math.exp(-q.t / q.d * 3); if (q.t > q.d * 2) { kicks.splice(k, 1); continue } sx += e * Math.sin(q.t * q.f + q.ph); sy += e * Math.cos(q.t * q.f * 1.13 + q.ph * 2); sr += e * 0.25 * Math.sin(q.t * q.f * 0.7 + q.ph) }
    sx += SHK * rush * 0.05 * Math.sin(Wt * 41); sy += SHK * rush * 0.05 * Math.cos(Wt * 37); // (a tremble growing as they come)
    camera.up.set(0, 1, 0); camera.lookAt(look); camera.updateMatrixWorld();
    base.pos.copy(camera.position); base.r.setFromMatrixColumn(camera.matrixWorld, 0); base.u.setFromMatrixColumn(camera.matrixWorld, 1); camera.getWorldDirection(base.f);
    camera.translateX(sx * 0.06); camera.translateY(sy * 0.06);
    // lying on the ground: the horizon is tilted and slowly straightens (as in the 2D: -0.32 -> -0.14 rad)
    const tilt = RM ? -0.12 : -0.32 + 0.18 * ease(clamp(Wt / 2.4, 0, 1));
    camera.rotateZ(tilt + sr * 0.05);
    camera.updateMatrixWorld();
    camera.getWorldDirection(camFwd); camR.setFromMatrixColumn(camera.matrixWorld, 0); camU.setFromMatrixColumn(camera.matrixWorld, 1);
    sky.position.copy(camera.position);
  }

  // ---- orient a sword: its point along dir, its flat face turned toward us as much as possible ----
  const mtx = new THREE.Matrix4(), vZ = new THREE.Vector3(), vY = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();
  function orient(s, dir) {
    tmp.copy(camera.position).sub(s.root.position).normalize();
    vZ.copy(tmp).addScaledVector(dir, -tmp.dot(dir));
    if (vZ.lengthSq() < 1e-6) vZ.copy(s.up); vZ.normalize(); s.up.copy(vZ);
    vY.crossVectors(vZ, dir); if (vY.lengthSq() < 1e-8) { vZ.set(0, 1, 0).addScaledVector(dir, -dir.y); if (vZ.lengthSq() < 1e-6) vZ.set(1, 0, 0); vZ.normalize(); vY.crossVectors(vZ, dir) } vY.normalize(); vZ.crossVectors(dir, vY);
    mtx.makeBasis(dir, vY, vZ); s.root.quaternion.setFromRotationMatrix(mtx);
  }
  // the rush: how far along (0..1) from where it hovers to just in front of our eyes; fast, then a long glide in slow motion, then the last lunge
  function rushK(tau) { // a quick, punchy rush: they leap off and keep accelerating until they are on us (no slow motion)
    const u = clamp(tau / RA, 0, 1); return { g: 1 - Math.pow(1 - u, 1.5), slow: 0 }; // (a leap: they cover most of the way at once, then bear down on us)
  }

  // ---- the clock, skip and the end ----
  let T = 0, last = performance.now(), raf = 0, finished = false, manual = !!(opts.debug && opts.debug.startManual), whiteAt = null, white = 0, flash = 0, Wd = 0, hitDone = false;
  const once = {};
  const fireOnce = (k, fn) => { if (!once[k]) { once[k] = 1; fn() } };
  const fade = { fast: false };
  function onSkip(e) {
    if (T < 0.9 && e && e.type !== 'click') return; // (the player was tapping the runes when the swords exploded: not a skip)
    if (e) { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation() } if (finished || whiteAt != null) return; ev('skip'); skipped = true; whiteAt = T; fade.fast = true;
  }
  ov.addEventListener('pointerdown', onSkip); skip.addEventListener('click', onSkip);
  const onKey = e => { if (finished) return; e.preventDefault(); e.stopPropagation(); if (T > 0.9 && !e.repeat) onSkip() };
  addEventListener('keydown', onKey, true);
  // the GPU lost the context (a phone under pressure): leave at once, the game plays its own 2D wake
  let lost = false;
  const onLost = e => { e.preventDefault(); lost = true; if (finished) return; finished = true; cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); try { disposables.forEach(d => d.dispose && d.dispose()); renderer.dispose() } catch (er) {} ov.remove(); css.remove(); resolve('nogl') };
  canvas.addEventListener('webglcontextlost', onLost);
  function finish() {
    if (finished) return; finished = true;
    ev(skipped ? 'skip-end' : 'end');
    ov.style.opacity = '0';
    setTimeout(() => {
      cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); canvas.removeEventListener('webglcontextlost', onLost);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose() });
      disposables.forEach(d => d.dispose && d.dispose()); composer.dispose && composer.dispose(); renderer.dispose(); try { if (!lost) renderer.forceContextLoss() } catch (e) {}
      ov.remove(); css.remove(); resolve(skipped ? 'skip' : 'end');
    }, 720);
  }
  ev('start');

  // ---- the eyelids, the haze of a half-conscious look and the red heartbeat (2D, over the 3D, as in drawWake) ----
  function drawLids(Wt, rush) {
    const w = LW, h = LH; lg.clearRect(0, 0, w, h);
    if (T < BLACK) { lg.fillStyle = '#000'; lg.fillRect(0, 0, w, h); return }
    lg.fillStyle = `rgba(255,255,255,${(0.3 * (1 - clamp(Wt / 1.8, 0, 1))).toFixed(3)})`; lg.fillRect(0, 0, w, h);
    const beat = (RM ? 0.45 : 0.5 + 0.22 * Math.max(0, Math.sin(Wt * 8))) + rush * 0.2, vg = lg.createRadialGradient(w / 2, h / 2, h * 0.25, w / 2, h / 2, w * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(90,0,10,${beat.toFixed(3)})`); lg.fillStyle = vg; lg.fillRect(0, 0, w, h);
    let o = Wt < 0.5 ? (Wt / 0.5) * 0.35 : Wt < 0.8 ? 0.35 - ((Wt - 0.5) / 0.3) * 0.3 : Wt < 1.2 ? 0.05 + ((Wt - 0.8) / 0.4) * 0.95 : 1;
    if (Wt > T_TURN && Wt < T_TURN + 0.3) o = 1 - 0.35 * Math.sin(((Wt - T_TURN) / 0.3) * Math.PI); // (as in the 2D: they half close when the swords turn on us)
    if (o >= 1) return;
    const gap = h * 0.56 * o; lg.fillStyle = '#000';
    lg.beginPath(); lg.moveTo(0, 0); lg.lineTo(w, 0); lg.lineTo(w, h / 2 - gap); lg.quadraticCurveTo(w / 2, h / 2 - gap * 2.1, 0, h / 2 - gap); lg.closePath(); lg.fill();
    lg.beginPath(); lg.moveTo(0, h); lg.lineTo(w, h); lg.lineTo(w, h / 2 + gap); lg.quadraticCurveTo(w / 2, h / 2 + gap * 2.1, 0, h / 2 + gap); lg.closePath(); lg.fill();
  }

  let rushPrev = 0, serTick = -1;
  function step(dt) {
    T += dt;
    const Wt = T < BLACK ? W_OFF : T - BLACK + W_OFF; // (the wake clock)
    let slowMax = 0, rush = 0, near = 0;
    placeCamera(Wt, dt, rushPrev);
    if (Wt > 0 && !once.open) { once.open = 1; ev('open') }
    // ---- the swords ----
    for (const s of swords) {
      const r = Wt - T_RISE;
      if (r > 0 && !s.rose) { s.rose = true; kick(0.5, 0.5, 18); if (s.i === 0) ev('rise') }
      if (Wt < T_RUSH || RM) {
        // they appear far away in the air, near the angel, in a flash, points up; then they turn their points on us
        const up = eBack(clamp(r / 0.35, 0, 1)), turn = ease(clamp((Wt - T_TURN) / 0.4, 0, 1));
        const bob = Math.sin(Wt * 2.2 + s.i * 1.7) * 0.08 * clamp(r, 0, 1);
        s.tipP.set(s.ground.x, s.ground.y + HALF * 2 * up + bob - 0.5 * turn, s.ground.z + 1.5 * turn);
        const aim = tmp.copy(camera.position).sub(s.tipP).normalize().addScaledVector(base.u, -0.75).addScaledVector(base.r, s.sd * 0.35).normalize();
        s.dir.set(s.sd * 0.08, 1, 0).normalize().lerp(aim, turn).normalize();
        s.root.visible = r > 0; s.root.scale.setScalar(Math.max(0.001, up)); s.root.position.copy(s.tipP).addScaledVector(s.dir, -HALF); orient(s, s.dir);
        s.glow.material.opacity = 0.35 * clamp(r / 0.3, 0, 1) + 0.25 * turn;
        const fl0 = r > 0 ? Math.max(0, 1 - r / 0.45) : 0; // (the flash they appear in)
        s.tip.material.opacity = Math.max(fl0, turn > 0.5 ? (0.6 + 0.4 * Math.sin(T * 30)) * (turn - 0.5) / 0.5 : 0); s.tip.scale.setScalar(Math.max(0.9 + 0.8 * turn, 7 * fl0));
        if (s.root.visible) { s.hist.unshift(s.tipP.clone()); if (s.hist.length > 6) s.hist.length = 6 }
        if (!s.from) s.from = new THREE.Vector3();
        s.from.copy(s.tipP);
      } else {
        // the rush: from where they hover, in a slight swoop, to just in front of our eyes, either side of the middle
        const tau = Wt - T_RUSH, k = rushK(tau), g = k.g;
        if (!once['l' + s.i]) { once['l' + s.i] = 1; if (s.i === 0) { ev('rush'); kick(0.7, 0.4) } }
        const E = tmp2.copy(base.pos).addScaledVector(base.f, 1.5).addScaledVector(base.r, s.sd * 0.34).addScaledVector(base.u, -0.12); // (close, either side of the middle, never through the lens)
        s.tipP.copy(s.from).lerp(E, g).addScaledVector(base.r, s.sd * 1.2 * Math.sin(Math.PI * g) * (1 - g)).addScaledVector(base.u, -0.6 * Math.sin(Math.PI * g) * (1 - g));
        const aim = tmp.copy(camera.position).sub(s.tipP).normalize().addScaledVector(base.u, -0.75).addScaledVector(base.r, s.sd * 0.35).normalize(); // (points at us, blades rising behind them: we see the whole gold blade and guard)
        s.dir.lerp(aim, 0.3).normalize();
        s.root.scale.setScalar(1); s.root.position.copy(s.tipP).addScaledVector(s.dir, -HALF); orient(s, s.dir);
        s.hist.unshift(s.tipP.clone()); if (s.hist.length > trailN) s.hist.length = trailN;
        slowMax = Math.max(slowMax, k.slow); rush = Math.max(rush, g); near = seg(g, 0.6, 1);
        const dc = s.tipP.distanceTo(camera.position);
        s.glow.material.opacity = 0.3 * (1 - seg(g, 0.6, 0.95)); s.aura.uniforms.uA.value = 1 - 0.85 * seg(g, 0.2, 0.7); // (the flames fade as it nears: the solid gold blade stays readable) s.tip.material.opacity = 0.75 + 0.25 * Math.sin(T * 30);
        s.tip.scale.setScalar(Math.min(0.9 + 1.6 * g, dc * 0.6));
      }
      s.tip.position.copy(s.tipP); s.glow.position.copy(s.root.position); s.glow.scale.setScalar(Math.min(3.2, s.root.position.distanceTo(camera.position) * 0.8));
      // the trail
      const H = s.hist, n = H.length, tp = s.tp;
      s.tm.uniforms.uA.value = n > 1 && Wt >= T_RUSH && !RM ? 0.85 : 0;
      for (let k = 0; k < trailN; k++) {
        const p = H[Math.min(k, n - 1)] || s.tipP, q = H[Math.min(k + 1, n - 1)] || p;
        tmp.copy(p).sub(q); if (tmp.lengthSq() < 1e-8) tmp.copy(s.dir);
        tmp3.copy(camera.position).sub(p); const sdv = tmp.cross(tmp3).normalize().multiplyScalar(0.16 * (1 - k / trailN) + 0.02);
        tp[k * 6] = p.x - sdv.x; tp[k * 6 + 1] = p.y - sdv.y; tp[k * 6 + 2] = p.z - sdv.z; tp[k * 6 + 3] = p.x + sdv.x; tp[k * 6 + 4] = p.y + sdv.y; tp[k * 6 + 5] = p.z + sdv.z;
      }
      s.trail.geometry.attributes.position.needsUpdate = true;
      s.aura.uniforms.uTime.value = T;
    }
    if (Wt > T_TURN + 0.1 && !once.aim) { once.aim = 1; ev('aim'); kick(0.3, 1.0, 9) }
        // bullet time for everything else while the swords glide at us
    const r = 1 - 0.85 * slowMax; Wd += dt * r;
    skyU.uTime.value = Wd; floorU.uTime.value = Wd; floorU.uHot.value = 0;
    if (bloom) bloom.strength = 0.3 - 0.14 * seg(Wt, T_TURN, T_RUSH); // (less haze while the gold swords come: they stand out on the violet)
    const cf = low ? 8 : 15; if (Math.floor(Wd * cf) !== cardTick) { cardTick = Math.floor(Wd * cf); drawCard(Wd); cardT.needsUpdate = true }
    card.position.y = Math.sin(Wd * 0.9) * 1.2; serGlow.material.opacity = 0.42 + 0.08 * Math.sin(Wd * 2.3);
    for (const c of clouds) c.position.x += c.userData.v * dt * r * 0.3;
    smokes.forEach(m => { const u = m.userData, f = (Wd * 0.12 + u.ph) % 1; m.position.set(u.x, 1 + f * 12, u.z); m.scale.setScalar(5 + f * 8); m.material.opacity = 0.5 * Math.sin(f * Math.PI) });
    for (let i = 0; i < NM; i++) { const m = msd[i], f = (Wd * m[4] + m[1]) % 1; ma[i * 3] = m[0] + Math.sin(Wd * 2 + m[3]) * 0.3; ma[i * 3 + 1] = f * 7; ma[i * 3 + 2] = m[2] } mg.attributes.position.needsUpdate = true;
    for (let i = 0; i < NCH; i++) {
      const c = chD[i];
      c.p.addScaledVector(c.v, dt * r); if (c.p.y < -16) c.p.y += 28; c.r.addScaledVector(c.w, dt * r); // (falling slowly into the void, for ever)
      ce.set(c.r.x, c.r.y, c.r.z); cq.setFromEuler(ce); cs.setScalar(c.l > 0 ? c.s * Math.min(1, c.l * 3) : 0.0001); cm4.compose(c.p, cq, cs); chunks.setMatrixAt(i, cm4);
    }
    chunks.instanceMatrix.needsUpdate = true;
    // streaks while they come
    stU.uTime.value = Wd * 2.4; stU.uA.value = RM ? 0 : seg(Wt, T_RUSH, T_RUSH + 0.2) * 0.75;
    stU.uAxis.value.copy(camFwd).negate(); stU.uRX.value.copy(camR); stU.uRY.value.copy(camU); stU.uLen.value = 5;
    // our arms: raised to shield as they come; the wand's light blazes at the very end
    const fl = hitDone ? 1 : seg(Wt, T_HIT - 0.25, T_HIT) * (RM ? 0.3 : 1);
    placeArms(Wt, RM ? 0.3 * seg(Wt, T_TURN, T_TURN + 1) : seg(Wt, T_TURN + 0.2, T_HIT - 0.15), fl);
    rushPrev = rush * (1 - seg(Wt, T_HIT - 0.15, T_HIT));
    // the strike: a blaze of white (the shield the wizard raises in the game, right after)
    if (!hitDone && Wt >= T_HIT && whiteAt == null) { hitDone = true; flash = RM ? 0.5 : 1; ev('impact'); kick(1.2, 0.5, 30) }
    flash = Math.max(0, flash - dt * 2.2);
    white = hitDone ? seg(Wt, T_HIT, T_HIT + (RM ? 0.6 : 0.25)) : 0;
    drawLids(Wt, rush);
    if (!low) canvas.style.filter = Wt < 1.6 && T >= BLACK ? `blur(${(3.5 * (1 - Wt / 1.6)).toFixed(2)}px)` : '';
  }
  function render() { composer.render() }
  function whiteStep() { // the white layer, and the hand-over to the game under it
    let wv = Math.max(white, flash);
    if (hitDone && white >= 1 && whiteAt == null) whiteAt = T;
    if (whiteAt != null) { const k = clamp((T - whiteAt) / (fade.fast ? 0.35 : 0.05), 0, 1); wv = Math.max(wv, k); if (k >= 1) fireOnce('white', () => { ev('white'); try { opts.onWhite && opts.onWhite() } catch (e) {} later(0.15, finish) }) }
    wh.style.opacity = wv.toFixed(3);
  }
  const tq = []; const later = (d, fn) => tq.push({ at: T + d, fn });
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now; // (real time down to 10 fps: no slow motion on a slow phone)
    if (manual) return;
    tick(dt, true);
  }
  function tick(dt, draw) {
    if (finished) return;
    step(dt); whiteStep();
    for (let k = tq.length - 1; k >= 0; k--) if (T >= tq[k].at) { const f = tq[k].fn; tq.splice(k, 1); f() }
    if (draw) render();
  }
  raf = requestAnimationFrame(frame);
  // a safety net: whatever happens, never more than 20 s (wall clock: a hidden tab or a stalled device)
  const safety = setTimeout(() => { if (!finished && !manual) { if (whiteAt == null) whiteAt = T; setTimeout(() => { try { !once.white && opts.onWhite && opts.onWhite() } catch (e) {} once.white = 1; finish() }, 500) } }, 20000);
  if (opts.debug) Object.assign(opts.debug, {
    manual: () => { manual = true }, advance: (sec, st = 1 / 30) => { const n = Math.max(1, Math.round(sec / st)); for (let k = 0; k < n; k++) tick(sec / n, k === n - 1) },
    nan: () => { const bad = []; scene.traverse(o => { if (o.matrixWorld.elements.some(v => !isFinite(v))) bad.push('m:' + o.type) }); return bad.join(',') },
    state: () => ({ T, cam: camera.position.toArray(), sw: swords.map(s => ({ tip: s.tipP.toArray().map(v => +v.toFixed(2)), vis: s.root.visible })) }),
    info: () => ({ T, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height, hit: T_HIT + BLACK - W_OFF }),
    times: { black: BLACK, rise: T_RISE, turn: T_TURN, rush: T_RUSH, hit: T_HIT }, skip: onSkip, finish,
  });
}
export { glowTex, starTex, runeTex, cloudTex, shadeHex, rng, cnv, tex, clamp, ease, seg, lerp, eOut, eBack, TAU }; // (shared with scene_blast.js)
