// =========================================================================================
// Scribble Wizards — 3D scene 'qtefail' (5.0): the Last Judgement's clash of beams is LOST.
// In 2.5D (a real camera, lights and beams; the game's own drawings on cards):
//   the angel's violet beam overpowers ours: the clash point slides back along our golden beam toward Titi
//   (sparks, little lightnings, the view trembling), reaches his wand, a flash — and the cartoon X-ray gag:
//   in the violet light Titi flashes into his SKELETON (round skull, hat still on, beard outline, a wobbly grin),
//   then he goes dark and evaporates exactly like the angel did at the end (render.js drawAsh: darkened and
//   desaturated, then an orange burning edge sweeps across in the beam's direction, dark ash chunks and orange
//   embers fly away with the beam). A soft white/violet fade; the game's own "Perdu…" comes up under it.
// window.SWIntro.scene('qtefail', opts) -> Promise('end' | 'skip' | 'nogl')
//   opts.low        low-power settings (phone / "éco": no antialias, pixel ratio 1, no bloom, fewer particles)
//   opts.reduced    prefers-reduced-motion: still framings, no shake, no strobe: gentle cross-fades
//   opts.short      the short version (~2 s) for later defeats in the session
//   opts.shake      0..1 (the game's "secousses" option)
//   opts.drawBody   (g, t, w, h, skel): the wizard without his arm (game region 360 x 270 px), skel: his X-ray
//   opts.drawArm    (g, t, w, h, skel): the arm and wand, the shoulder at (12, 34) of a 112 x 68 px region
//   opts.drawSeraph (g, t, w, h): the angel (game region 1400 x 890 px, its eye at (700, 580))
//   opts.event      (name, i): sounds — start, push(k), contact, xray(k), dark, ash, white, end, skip
//   opts.onWhite    (): called once while the screen is fully white (the game puts its "Perdu…" under it)
// =========================================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// ---- small helpers (copied from scene_ko.js, not imported: that file is being changed on its own) ----
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t }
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
function cloudTex(seed, col, sh) { // a puffy cloud in the game's style: round lobes, light on top, warm shade below
  const [c, g] = cnv(512, 256), r = rng(seed), lobes = [];
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x = 70 + u * 372 + (r() - 0.5) * 30, hump = Math.sin(u * Math.PI); lobes.push([x, 170 - hump * (40 + r() * 40), 34 + hump * (34 + r() * 26)]) }
  const fill = (dy, st) => { g.fillStyle = st; g.beginPath(); for (const [x, y, rr] of lobes) { g.moveTo(x + rr, y + dy); g.arc(x, y + dy, rr, 0, TAU) } g.fill(); g.fillRect(70, 150 + dy, 372, 52) };
  g.filter = 'blur(2px)'; fill(10, sh); g.filter = 'none';
  const gr = g.createLinearGradient(0, 70, 0, 210); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, col); gr.addColorStop(1, sh);
  fill(0, gr);
  g.globalCompositeOperation = 'destination-in';
  const fb = g.createLinearGradient(0, 0, 0, 256); fb.addColorStop(0, '#000'); fb.addColorStop(0.78, '#000'); fb.addColorStop(0.92, 'rgba(0,0,0,0)'); g.fillStyle = fb; g.fillRect(0, 0, 512, 256);
  return tex(c);
}

let busy = false;
export function qtefail(opts = {}) {
  if (busy) return Promise.resolve('nogl');
  busy = true;
  return new Promise(resolve => run(opts, r => { busy = false; resolve(r) }));
}

// the game's own colours: the duel stage (drawDuelStage), our beam (goldBeam), the angel's beam (beamFx, violet)
const SKY = { top: '#2a0a48', mid: '#a0507a', low: '#ffcf80', haze: '#ffd6b0' };
const ROCK = '#b8a890', PUFF = '#fffaf0';
// (alpha-blended layers, not added: on the bright sky an added beam turns white and the two beams look alike)
const GOLD = { c: [[1.0, 0.62, 0.12, 0.5], [1.0, 0.75, 0.25, 0.78], [1.0, 0.9, 0.55, 0.95], [1, 0.99, 0.9, 1]], rib: [1.0, 0.95, 0.7] };
const VIOL = { c: [[0.45, 0.1, 0.85, 0.55], [0.6, 0.28, 1.0, 0.8], [0.8, 0.6, 1.0, 0.95], [0.97, 0.92, 1, 1]], rib: [0.85, 0.7, 1.0] };

// a card: the game's drawing (and its X-ray), lit by the beams, darkened and burnt away like the angel's ashes
const CARD_VS = `
  uniform float uTime, uSway; varying vec2 vUv; varying vec3 vW;
  void main(){
    vUv = uv; vec3 p = position;
    float hem = 1.0 - smoothstep(0.08, 0.62, uv.y);
    p.x += (sin(uTime * 7.3 + uv.y * 11.0) * 0.6 + sin(uTime * 12.1 + uv.y * 23.0) * 0.4) * uSway * hem;
    vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const CARD_FS = `
  uniform sampler2D uMap, uSkelMap; uniform vec3 uGlowP, uGlowC, uTint; uniform float uGlowK, uFall, uAmb, uWhite, uA, uSkel, uDark, uBurn, uBurnOn, uTime;
  varying vec2 vUv; varying vec3 vW;
  void main(){
    vec4 a = texture2D(uMap, vUv), b = texture2D(uSkelMap, vUv);
    vec4 c = mix(a, b, uSkel); if (c.a < 0.03) discard;
    // the burning edge (as drawAsh: what the line has passed is gone, an orange glow just behind it)
    float bd = vW.x - uBurn + 0.035 * sin(vW.y * 23.0 + uTime * 9.0) + 0.02 * sin(vW.y * 61.0 - uTime * 13.0); if (uBurnOn > 0.5 && bd > 0.0) discard;
    float d = distance(vW, uGlowP), L = min(0.7, uGlowK / (1.0 + d * d * uFall));
    vec3 col = c.rgb * (uAmb * uTint + uGlowC * L * 0.75) + uGlowC * L * 0.05;
    col = min(col, vec3(0.92));
    // darkened and drained of colour, like the angel (brightness(1 - .9 dark) saturate(1 - dark))
    float gy = dot(col, vec3(0.299, 0.587, 0.114)); col = mix(col, vec3(gy), uDark) * (1.0 - 0.82 * uDark);
    if (uBurnOn > 0.5) { float k = smoothstep(-0.07, 0.0, bd); col = mix(col, vec3(1.0, 0.6, 0.25), k * 0.9) + vec3(0.35, 0.12, 0.0) * smoothstep(-0.025, 0.0, bd); }
    col = mix(col, vec3(1.0, 0.98, 0.96), uWhite);
    gl_FragColor = vec4(col, c.a * uA);
  }`;
// a beam, after goldBeam()/beamFx(): four layers, wobbling edges, two braided ribbons of light, rings racing along;
// a ribbon along the beam's axis that always turns its face to the camera
const BEAM_VS = `
  uniform float uLen, uW0, uW1; varying vec2 vUv; varying float vL;
  void main(){
    vUv = uv; float f = uv.x;
    vec3 a = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, ax = normalize((modelMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
    vec3 p = a + ax * f * uLen;
    vec3 sd = cross(ax, normalize(cameraPosition - p)); float l = length(sd); sd = l > 1e-4 ? sd / l : vec3(0.0, 1.0, 0.0);
    float w = mix(uW0, uW1, f) * (0.3 + 0.7 * min(1.0, f * uLen / 1.2));
    vL = f * uLen;
    gl_Position = projectionMatrix * viewMatrix * vec4(p + sd * (uv.y * 2.0 - 1.0) * w * 0.5 * 1.25, 1.0);
  }`;
const BEAM_FS = `
  uniform float uTime, uLen, uA, uHot, uDir; uniform vec4 uC1, uC2, uC3, uC4; uniform vec3 uRib;
  varying vec2 vUv; varying float vL;
  float layer(float y, float wf, float ph){ float e = wf + sin(uTime * 30.0 + vL * 2.2 + ph) * 0.035 * wf; return smoothstep(e, e - 0.06, y); }
  void main(){
    float y = abs(vUv.y * 2.0 - 1.0) * 1.25;
    float l1 = layer(y, 1.0, 0.0), l2 = layer(y, 0.7, 1.0), l3 = layer(y, 0.42, 2.0), l4 = layer(y, 0.14 + 0.05 * uHot, 3.0);
    vec3 c = mix(mix(mix(uC1.rgb, uC2.rgb, l2), uC3.rgb, l3), uC4.rgb, l4);
    float al = max(max(l1 * uC1.a, l2 * uC2.a), max(l3 * uC3.a, l4 * uC4.a));
    float yy = (vUv.y * 2.0 - 1.0) * 1.25;
    for (int k = 0; k < 2; k++) { float ph = float(k) * 3.14159; float s = sin(vL * 1.9 - uTime * 18.0 * uDir + ph) * 0.56; c = mix(c, uRib, 0.7 * smoothstep(0.07, 0.0, abs(yy - s)) * step(y, 1.0) * length(uRib) / 1.6); }
    float rb = fract(vL * 0.22 - uTime * 1.6 * uDir); c = mix(c, uRib, 0.35 * smoothstep(0.05, 0.0, abs(rb - 0.5)) * l2);
    float tail = smoothstep(0.0, 0.02, vUv.x) * smoothstep(1.0, 0.97, vUv.x);
    gl_FragColor = vec4(c * (1.0 + 0.25 * uHot), al * uA * tail);
  }`;
const SKY_VS = 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }';
const SKY_FS = `
  uniform vec3 uTop, uMid, uLow, uHaze, uDir, uGlory, uViol; uniform float uTime, uVk, uDim;
  varying vec3 vD;
  void main(){
    vec3 d = normalize(vD); float y = d.y;
    vec3 c = mix(uLow, uMid, smoothstep(-0.06, 0.2, y)); c = mix(c, uTop, smoothstep(0.2, 0.62, y));
    c = mix(c, uHaze, 0.55 * smoothstep(0.08, -0.12, y));
    float s = max(0.0, dot(d, uDir));
    vec3 t1 = normalize(cross(uDir, vec3(0.0, 1.0, 0.0))), t2 = cross(t1, uDir);
    float an = atan(dot(d, t2), dot(d, t1));
    float rays = smoothstep(0.35, 1.0, sin(an * 9.0 + uTime * 0.15)) * 0.6 + smoothstep(0.6, 1.0, sin(an * 5.0 - uTime * 0.1 + 1.3)) * 0.4;
    c += uGlory * (0.16 * pow(s, 24.0) + 0.3 * pow(s, 260.0) + 0.13 * pow(s, 4.0) * rays * smoothstep(0.9995, 0.97, s));
    c = mix(c, uViol, uVk * (0.35 + 0.35 * smoothstep(0.5, -0.2, y)));
    gl_FragColor = vec4(c * uDim, 1.0);
  }`;

function run(opts, resolve) {
  const low = !!opts.low, RM = !!opts.reduced, SH = !!opts.short, SHK = RM ? 0 : (opts.shake == null ? 1 : +opts.shake);
  let skipped = false;
  const ev = (n, i) => { if (skipped && n !== 'white' && n !== 'skip' && n !== 'end') return; try { opts.event && opts.event(n, i) } catch (e) {} };
  // ---- the timeline ----
  // p0: where the clash point starts (0 = our wand, 1 = the angel); CT: it reaches the wand; XR..XE: the X-ray;
  // DK: the dark begins; B0..B1: the burning edge sweeps across him; WH: all white
  const TL = RM ? { p0: 0.25, CT: 1.7, XR: 1.75, XE: 2.9, DK: 2.7, B0: 3.1, B1: 4.2, WH: 4.55 }
    : SH ? { p0: 0.14, CT: 0.6, XR: 0.62, XE: 1.1, DK: 1.05, B0: 1.2, B1: 1.75, WH: 2.0 }
      : { p0: 0.28, CT: 2.05, XR: 2.1, XE: 3.15, DK: 3.0, B0: 3.35, B1: 4.35, WH: 4.6 };

  // ---- the overlay ----
  const css = document.createElement('style');
  css.textContent = `
  #swqf{position:fixed;inset:0;z-index:10000;background:#fff;overflow:hidden;opacity:1;transition:opacity .5s;touch-action:none;user-select:none;-webkit-user-select:none;cursor:var(--c-ptr,pointer)}
  #swqf canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swqf .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 55%,rgba(40,6,60,.5) 100%)}
  #swqf .dip{position:absolute;inset:0;pointer-events:none;background:#f3e6ff;opacity:0}
  #swqf .wh{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,#fffdfb 0%,#fbf4ff 45%,#e9d8ff 100%);opacity:1}
  #swqf .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#fff6e0;background:rgba(40,20,50,.45);border:1px solid rgba(255,230,180,.55);border-radius:999px;padding:10px 18px;cursor:var(--c-ptr,pointer);opacity:.85}
  #swqf .skip:hover,#swqf .skip:focus-visible{background:rgba(70,40,90,.75);outline:2px solid #ffe08a}`;
  const ov = document.createElement('div'); ov.id = 'swqf'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Le rayon du Séraphin');
  const canvas = document.createElement('canvas'), vig = document.createElement('div'), dip = document.createElement('div'), wh = document.createElement('div'), skip = document.createElement('button');
  vig.className = 'vig'; dip.className = 'dip'; wh.className = 'wh'; skip.className = 'skip'; skip.type = 'button'; skip.textContent = 'Passer ⏭';
  ov.append(canvas, vig, dip, wh, skip); document.body.append(css, ov);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' }); if (!renderer.getContext()) throw 0 }
  catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5));
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0xffffff, 1);
  let lost = false, finished = false;
  const disposables = [], keep = o => { disposables.push(o); return o };
  const scene = new THREE.Scene();
  function cleanup() {
    cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); canvas.removeEventListener('webglcontextlost', onLost);
    try {
      scene.traverse(o => { if (o.geometry) o.geometry.dispose() });
      disposables.forEach(d => d.dispose && d.dispose()); composer && composer.dispose && composer.dispose(); renderer.dispose(); if (!lost) renderer.forceContextLoss();
    } catch (e) {}
    ov.remove(); css.remove();
  }
  const onLost = e => { e.preventDefault(); lost = true; if (!finished) { finished = true; try { if (!once.white) { once.white = 1; opts.onWhite && opts.onWhite() } } catch (er) {} cleanup(); resolve('nogl') } };
  canvas.addEventListener('webglcontextlost', onLost);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.05, 600);
  scene.fog = new THREE.Fog(new THREE.Color(SKY.haze), 70, 220);

  // ---- the world: Titi on his rock at the origin, facing +x; the angel far away, up to the right ----
  const SER = new THREE.Vector3(30, 10, -36), sDir = SER.clone().normalize();
  const EYE = SER.clone().addScaledVector(sDir, -1.5); // (the beam leaves from in front of its eye)
  const skyU = { uTop: { value: new THREE.Color(SKY.top) }, uMid: { value: new THREE.Color(SKY.mid) }, uLow: { value: new THREE.Color(SKY.low) }, uHaze: { value: new THREE.Color(SKY.haze) }, uDir: { value: sDir }, uGlory: { value: new THREE.Color('#ffd8f0') }, uViol: { value: new THREE.Color('#9a50e8') }, uTime: { value: 0 }, uVk: { value: 0 }, uDim: { value: 1 } };
  const sky = new THREE.Mesh(keep(new THREE.SphereGeometry(400, 32, 16)), keep(new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false, fog: false })));
  sky.renderOrder = -10; scene.add(sky);
  const hemi = new THREE.HemisphereLight(new THREE.Color('#d6a0d8'), new THREE.Color('#ffcf80'), 1.6); scene.add(hemi);
  const key = new THREE.DirectionalLight(new THREE.Color('#ffe0f0'), 1.4); key.position.copy(SER).normalize().multiplyScalar(20); scene.add(key);
  const clashL = new THREE.PointLight(new THREE.Color('#e8c8ff'), 0, 9, 1.6); scene.add(clashL);
  // the floating rock and its cloud puffs (the 2D duel stage)
  {
    const g = keep(new THREE.CylinderGeometry(2.0, 0.3, 1.7, 11, 4)), p = g.attributes.position, r = rng(7);
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0.84) { p.setX(i, p.getX(i) * (0.85 + r() * 0.3)); p.setZ(i, p.getZ(i) * (0.85 + r() * 0.3)); p.setY(i, y + (r() - 0.5) * 0.18) } }
    g.translate(0, -0.87, 0); g.computeVertexNormals();
    scene.add(new THREE.Mesh(g, keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(ROCK), roughness: 1, flatShading: true }))));
    const top = new THREE.Mesh(keep(new THREE.CircleGeometry(1.95, 24)), keep(new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8c8a8'), roughness: 1 })));
    top.rotation.x = -Math.PI / 2; top.position.y = -0.005; scene.add(top);
    const pg = keep(new THREE.IcosahedronGeometry(1, 2)), pm = keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(PUFF), roughness: 0.9, emissive: new THREE.Color('#ffe8d0'), emissiveIntensity: 0.25 })), rp = rng(11);
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + 0.8 + i / 13 * (TAU - 2.0) + (rp() - 0.5) * 0.15;
      const m = new THREE.Mesh(pg, pm), R = 1.75 + rp() * 0.35, s = 0.28 + rp() * 0.22;
      m.position.set(Math.sin(a) * R, -0.05 + rp() * 0.06, -Math.cos(a) * R * 0.95 - 0.1); m.scale.set(s * 1.4, s * 0.62, s * 1.1); scene.add(m);
    }
  }
  // the sea of clouds below and banks on the horizon
  const NCL = low ? 18 : 34, rc = rng(3);
  for (let k = 0; k < 4; k++) {
    const t = keep(cloudTex(20 + k, '#fff0e0', '#e8a0a8'));
    for (let i = k; i < NCL; i += 4) {
      const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.8, color: new THREE.Color(1, 0.86, 0.8) })));
      const near = i < NCL * 0.45;
      const x = near ? (rc() - 0.5) * 60 : (rc() - 0.35) * 160, z = near ? -6 - rc() * 30 : -40 - rc() * 90, y = near ? -4.5 - rc() * 3 : -8 + rc() * 8, s = near ? 8 + rc() * 8 : 22 + rc() * 22;
      m.position.set(x, y, z); m.scale.set(s, s * 0.5, 1); scene.add(m);
    }
  }

  // ---- the cards ----
  const glowP = new THREE.Vector3(), glowC = new THREE.Color('#e6c4ff');
  const cardMat = (map, skelMap, sway) => keep(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: map }, uSkelMap: { value: skelMap || map }, uTime: { value: 0 }, uSway: { value: sway }, uGlowP: { value: glowP }, uGlowC: { value: glowC }, uGlowK: { value: 0 }, uFall: { value: 1.2 }, uAmb: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uWhite: { value: 0 }, uA: { value: 1 }, uSkel: { value: 0 }, uDark: { value: 0 }, uBurn: { value: 9 }, uBurnOn: { value: 0 } },
    vertexShader: CARD_VS, fragmentShader: CARD_FS, transparent: true, side: THREE.DoubleSide, depthWrite: true,
  }));
  const PX = 0.01; // (1 world unit = 100 px of the game)
  if (!opts.drawBody) { // (tests without the game: a plain silhouette)
    opts.drawBody = (g, t, w, h, sk) => { const k = w / 360; g.scale(k, k); g.fillStyle = sk ? '#2a1850' : '#5a3a9a'; g.beginPath(); g.moveTo(144, 250); g.lineTo(164, 176); g.lineTo(196, 176); g.lineTo(216, 250); g.fill(); g.fillStyle = sk ? '#fff' : '#ffd9b8'; g.beginPath(); g.arc(182, 162, 15, 0, TAU); g.fill() };
    opts.drawArm = (g, t, w, h, sk) => { const k = w / 112; g.scale(k, k); g.translate(12, 34); g.strokeStyle = sk ? '#fff' : '#5a3a9a'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(26, 0); g.stroke(); g.strokeStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, 0); g.lineTo(62, 0); g.stroke() };
    opts.drawSeraph = (g, t, w, h) => { const k = w / 1400; g.scale(k, k); g.fillStyle = '#c060ff'; g.beginPath(); g.arc(700, 580, 200, 0, TAU); g.fill() };
  }
  const titi = new THREE.Group(); scene.add(titi); // (drawn after the beams: his X-ray stays readable in the light)
  const BK = low ? 1.6 : 2.4, [bC, bG] = cnv(Math.round(360 * BK), Math.round(270 * BK)), bT = keep(tex(bC));
  const [bsC, bsG] = cnv(bC.width, bC.height), bsT = keep(tex(bsC));
  const bodyM = cardMat(bT, bsT, 0.018), body = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.6, 2.7)), bodyM);
  body.position.set(0, (250 - 20) / 2 * PX, 0); body.renderOrder = 5; titi.add(body);
  const AK = low ? 3 : 4.5, [aC, aG] = cnv(Math.round(112 * AK), Math.round(68 * AK)), aT = keep(tex(aC));
  const [asC, asG] = cnv(aC.width, aC.height), asT = keep(tex(asC));
  const armM = cardMat(aT, asT, 0), armG = keep(new THREE.PlaneGeometry(1.12, 0.68)); armG.translate((100 - 12) / 2 * PX, 0, 0);
  const arm = new THREE.Group(), armMesh = new THREE.Mesh(armG, armM); armMesh.renderOrder = 5; arm.add(armMesh); arm.position.set(0.12, 0.72, 0.015); titi.add(arm);
  const TIP = 0.64, shoulder = new THREE.Vector3(0.12, 0.72, 0.03);
  // the angel (the clash's DRAW2 drawing), a card that turns to face us
  const SK = low ? 0.5 : 0.78, [sC, sG] = cnv(Math.round(1400 * SK), Math.round(890 * SK)), sT = keep(tex(sC));
  const serM = cardMat(sT, null, 0); serM.uniforms.uFall.value = 0.002; serM.fog = false;
  const SS = 2.4, serCard = new THREE.Mesh(keep(new THREE.PlaneGeometry(14 * SS, 8.9 * SS)), serM); serCard.geometry.translate(0, (580 - 445) * PX * SS, 0);
  const serPiv = new THREE.Group(); serPiv.position.copy(SER); serPiv.add(serCard); scene.add(serPiv);
  const violet = keep(glowTex('190,110,255', 0.25)), lilac = keep(glowTex('235,210,255', 0.2)), goldG = keep(glowTex('255,214,120', 0.22)), whiteG = keep(glowTex('255,250,245', 0.18)), starT = keep(starTex('240,220,255')), starG = keep(starTex('255,236,170'));
  const spr = (map, op, s) => { const m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: op, fog: false }))); m.scale.setScalar(s); scene.add(m); return m };
  const serHalo = spr(violet, 0.55, 52); serHalo.position.copy(SER).add(new THREE.Vector3(0, 0, -1)); serHalo.renderOrder = -1;
  const eyeGlow = spr(lilac, 0.8, 9); eyeGlow.position.copy(EYE);

  const paint = (f, g, c, t, sk) => { if (!f) return; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.save(); try { f(g, t, c.width, c.height, sk) } catch (e) { console.error(e) } g.restore() };
  const cardFps = low ? 8 : 14, serFps = low ? 5 : 9; let lastCard = -1, lastSer = -1, skelDone = false;
  function drawCards(T, force) {
    if (force || (bodyM.uniforms.uDark.value < 0.5 && Math.floor(T * cardFps) !== lastCard)) { lastCard = Math.floor(T * cardFps); paint(opts.drawBody, bG, bC, T, 0); bT.needsUpdate = true; paint(opts.drawArm, aG, aC, T, 0); aT.needsUpdate = true }
    if (!skelDone) { skelDone = true; paint(opts.drawBody, bsG, bsC, T, 1); bsT.needsUpdate = true; paint(opts.drawArm, asG, asC, T, 1); asT.needsUpdate = true }
    if (force || Math.floor(T * serFps) !== lastSer) { lastSer = Math.floor(T * serFps); paint(opts.drawSeraph, sG, sC, T); sT.needsUpdate = true }
  }

  // ---- the beams ----
  function mkBeam(P, dir) {
    const u = { uTime: { value: 0 }, uLen: { value: 1 }, uW0: { value: 0.5 }, uW1: { value: 1 }, uA: { value: 1 }, uHot: { value: 0 }, uDir: { value: dir }, uC1: { value: new THREE.Vector4(...P.c[0]) }, uC2: { value: new THREE.Vector4(...P.c[1]) }, uC3: { value: new THREE.Vector4(...P.c[2]) }, uC4: { value: new THREE.Vector4(...P.c[3]) }, uRib: { value: new THREE.Vector3(...P.rib) } };
    const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1, low ? 32 : 64, 1)), keep(new THREE.ShaderMaterial({ uniforms: u, vertexShader: BEAM_VS, fragmentShader: BEAM_FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })));
    m.geometry.translate(0.5, 0, 0); m.frustumCulled = false; scene.add(m);
    return { m, u, set(a, b) { const L = Math.max(0.01, a.distanceTo(b)); u.uLen.value = L; m.position.copy(a); tmpB.copy(b).sub(a).normalize(); m.quaternion.setFromUnitVectors(X1, tmpB) } };
  }
  const tmpB = new THREE.Vector3(), X1 = new THREE.Vector3(1, 0, 0);
  const ours = mkBeam(GOLD, 1), theirs = mkBeam(VIOL, 1);
  // the clash point: a ball of white light, lilac and gold halos, a glint; little lightnings round it
  const cGlow = spr(violet, 0.8, 2), cGold = spr(goldG, 0.6, 1.5), cCore = spr(whiteG, 1, 1), cStar = spr(starT, 1, 2.4);
  const NBOLT = 4, boltA = new Float32Array(NBOLT * 6 * 2 * 3), boltG = new THREE.BufferGeometry(); boltG.setAttribute('position', new THREE.BufferAttribute(boltA, 3));
  const boltCol = new Float32Array(NBOLT * 6 * 2 * 3); for (let i = 0; i < NBOLT * 12; i++) { const c = (Math.floor(i / 12) % 2) ? [0.88, 0.76, 1] : [1, 0.95, 0.69]; boltCol.set(c, i * 3) }
  boltG.setAttribute('color', new THREE.BufferAttribute(boltCol, 3));
  const bolts = new THREE.LineSegments(boltG, keep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })));
  bolts.frustumCulled = false; scene.add(bolts);
  // the X-ray glow round him, the contact flash and its ring
  const xGlow = spr(violet, 0, 5), flash = spr(whiteG, 0, 6);
  const shockM = keep(new THREE.MeshBasicMaterial({ map: keep(glowTex('240,220,255', 0.85)), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const shock = new THREE.Mesh(keep(new THREE.RingGeometry(0.82, 1, 64)), shockM); scene.add(shock);
  // sparks (the clash)
  const NS = low ? 90 : 200, sgm = new THREE.BufferGeometry(), sa = new Float32Array(NS * 3).fill(-999), sc = new Float32Array(NS * 3), sv = [];
  sgm.setAttribute('position', new THREE.BufferAttribute(sa, 3)); sgm.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const sparks = new THREE.Points(sgm, keep(new THREE.PointsMaterial({ map: keep(glowTex('255,255,255', 0.15)), size: 0.22, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  sparks.frustumCulled = false; scene.add(sparks);
  let sp = 0;
  function spark(p, n, v, back) {
    for (let k = 0; k < n; k++) {
      const i = sp++ % NS, d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      if (back) d.addScaledVector(back, 0.9).normalize();
      sv[i] = { p: p.clone(), v: d.multiplyScalar(v * (0.4 + Math.random() * 0.8)), life: 0.25 + Math.random() * 0.4, t: 0 };
      sc.set(Math.random() < 0.5 ? [1, 0.95, 0.69] : [0.88, 0.76, 1], i * 3);
    }
    sgm.attributes.color.needsUpdate = true;
  }
  // the ashes (dark chunks, #1e181c / #5a4a50) and the embers (#ffb050), as in drawAsh, flying away with the beam
  const NA = low ? 160 : 420, ag = new THREE.BufferGeometry(), aa = new Float32Array(NA * 3).fill(-999), ac = new Float32Array(NA * 3), av = [];
  ag.setAttribute('position', new THREE.BufferAttribute(aa, 3)); ag.setAttribute('color', new THREE.BufferAttribute(ac, 3));
  const ashes = new THREE.Points(ag, keep(new THREE.PointsMaterial({ size: low ? 0.07 : 0.06, vertexColors: true, transparent: true, depthWrite: false, fog: false })));
  ashes.frustumCulled = false; scene.add(ashes);
  const NE = low ? 60 : 140, eg = new THREE.BufferGeometry(), ea = new Float32Array(NE * 3).fill(-999), evv = [];
  eg.setAttribute('position', new THREE.BufferAttribute(ea, 3));
  const embers = new THREE.Points(eg, keep(new THREE.PointsMaterial({ map: keep(glowTex('255,176,80', 0.25)), size: 0.12, color: new THREE.Color('#ffb050'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  embers.frustumCulled = false; scene.add(embers);
  let ai = 0, ei = 0;
  const flyDir = new THREE.Vector3().copy(sDir).multiplyScalar(-1).setY(0).normalize(); // (the angel's beam goes on past him)
  const c1 = new THREE.Color('#1e181c'), c2 = new THREE.Color('#5a4a50'), c3 = new THREE.Color('#3a2a48');
  // his silhouette, to throw ashes only from where he is (read from the body card once the dark begins)
  let mask = null; const MW = 90, MH = 68;
  function readMask() {
    try { const [c, g] = cnv(MW, MH); g.drawImage(bsC, 0, 0, MW, MH); const d = g.getImageData(0, 0, MW, MH).data; mask = new Uint8Array(MW * MH); for (let i = 0; i < MW * MH; i++) mask[i] = d[i * 4 + 3] > 40 ? 1 : 0 } catch (e) { mask = null }
  }
  function inBody(x, y) { // world x, y (titi at the origin)
    if (!mask) return y > 0 && y < 1.7 && Math.abs(x) < 0.4;
    const u = Math.floor((x + 1.8) / 3.6 * MW), v = Math.floor((2.5 - y) / 2.7 * MH);
    return u >= 0 && v >= 0 && u < MW && v < MH && mask[v * MW + u] === 1;
  }
  function emitAt(X, n, armA) {
    for (let k = 0; k < n; k++) {
      let y = Math.random() * 1.8, ok = inBody(X, y), tries = 0;
      while (!ok && tries++ < 6) { y = Math.random() * 1.8; ok = inBody(X, y) }
      let x = X;
      if (!ok) { // the arm: the point of the arm at this x
        const c = Math.cos(armA), s = -Math.sin(armA), u = (X - shoulder.x) / (c || 1e-3);
        if (u < 0 || u > TIP) continue; y = shoulder.y + s * u;
      }
      const sp0 = RM ? 1.2 : 2.5 + Math.random() * 4, vx = flyDir.x * sp0, vz = flyDir.z * sp0;
      if (Math.random() < 0.3) { const i = ei++ % NE; evv[i] = { p: new THREE.Vector3(x, y, (Math.random() - 0.5) * 0.1), v: new THREE.Vector3(vx, (Math.random() - 0.4) * 0.8, vz), life: 1, t: 0 } }
      else { const i = ai++ % NA; av[i] = { p: new THREE.Vector3(x, y, (Math.random() - 0.5) * 0.1), v: new THREE.Vector3(vx * 0.8, (Math.random() - 0.3) * 0.8 + 0.1, vz * 0.8), life: 2.2, t: 0 }; ac.set((Math.random() < 0.55 ? c1 : Math.random() < 0.6 ? c2 : c3).toArray(), i * 3) }
    }
    ag.attributes.color.needsUpdate = true;
  }

  // ---- post: bloom on the light (not on low-power devices) ----
  let composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  let bloom = null;
  if (!low) { bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.45, 0.45, 0.93); composer.addPass(bloom) }
  composer.addPass(new OutputPass());
  const view = { W: 1, H: 1, aspect: 1 };
  function resize() {
    const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h);
    if (bloom) bloom.resolution.set(w / 2, h / 2);
    view.W = w; view.H = h; view.aspect = w / h; camera.aspect = view.aspect; camera.updateProjectionMatrix();
  }
  resize(); addEventListener('resize', resize);

  // ---- the arm: aimed at the angel, pushed up and back by its beam, then thrown up in the X-ray ----
  const aimA = -Math.atan2(SER.y - 0.72, Math.hypot(SER.x, SER.z) * 0.95);
  function armAngle(T, push) {
    if (T < TL.CT) return aimA - 0.32 * push * push + Math.sin(T * 31) * 0.035 * (0.3 + push) * (RM ? 0 : 1);
    const u = seg(T, TL.CT, TL.CT + (RM ? 0.6 : 0.18));
    return lerp(aimA - 0.32, 0.22, u) + (RM ? 0 : Math.sin(T * 43) * 0.05 * u * (1 - seg(T, TL.DK, TL.B0)));
  }
  const tipW = new THREE.Vector3();
  const tipAt = (a, out) => out.set(shoulder.x + Math.cos(a) * TIP, shoulder.y - Math.sin(a) * TIP, 0.04);

  // ---- the camera: a few framings joined by smooth moves (still framings with reduced motion) ----
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // A: over Titi's shoulder, the angel huge at the end of the beams; B: closer, the clash point coming at us;
  // C: side-on, Titi in the angel's light (the X-ray); D: slowly in while he burns away
  const SHOTS = {
    A: { p: V(-1.1, 1.0, 5.0), l: V(6, 2.8, -8), f: 48 },
    B: { p: V(0.6, 1.05, 3.4), l: V(2.0, 1.5, -3), f: 46 },
    C: { p: V(0.75, 1.02, 3.5), l: V(0.05, 0.98, 0), f: 38 },
    D: { p: V(0.5, 1.0, 2.9), l: V(-0.15, 0.95, 0), f: 38 },
  };
  if (opts.debug && opts.debug.shots) for (const k in opts.debug.shots) { const q = opts.debug.shots[k]; SHOTS[k] = { p: V(...q.p), l: V(...q.l), f: q.f } }
  const KEYS = RM ? [[0, 'A'], [TL.CT + 0.2, 'A'], [TL.CT + 0.21, 'C'], [9, 'C']]
    : SH ? [[0, 'B'], [TL.CT - 0.02, 'B'], [TL.CT + 0.0, 'C'], [TL.B0, 'C'], [TL.WH, 'D']]
      : [[0, 'A'], [TL.CT - 0.35, 'B'], [TL.CT - 0.02, 'B'], [TL.CT, 'C'], [TL.B0, 'C'], [TL.WH, 'D']];
  const camPos = V(0, 0, 0), camLook = V(0, 0, 0), tmp = V(0, 0, 0), tmp2 = V(0, 0, 0);
  const kicks = []; const kick = (a, d = 0.5, f = 24) => { if (SHK > 0) kicks.push({ t: 0, a: a * SHK, d, f, ph: Math.random() * 9 }) };
  let fov = 40, trem = 0;
  function placeCamera(T, dt) {
    let i = 0; while (i < KEYS.length - 2 && T >= KEYS[i + 1][0]) i++;
    const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1], A = SHOTS[a], B = SHOTS[b], u = a === b ? 0 : ease(clamp((T - t0) / (t1 - t0), 0, 1));
    camPos.copy(A.p).lerp(B.p, u); camLook.copy(A.l).lerp(B.l, u); fov = lerp(A.f, B.f, u);
    if (!RM) { // a slow drift so that no framing is ever frozen
      camPos.x += Math.sin(T * 0.7) * 0.06; camPos.y += Math.sin(T * 0.9 + 1) * 0.04;
      if (a === 'A' || b === 'B') camPos.addScaledVector(tmp.copy(camLook).sub(camPos).normalize(), 0.25 * T);
    }
    let sx = 0, sy = 0, sr = 0;
    for (let k = kicks.length - 1; k >= 0; k--) { const q = kicks[k]; q.t += dt; const e = q.a * Math.exp(-q.t / q.d * 3); if (q.t > q.d * 2) { kicks.splice(k, 1); continue } sx += e * Math.sin(q.t * q.f + q.ph); sy += e * Math.cos(q.t * q.f * 1.13 + q.ph * 2); sr += e * 0.25 * Math.sin(q.t * q.f * 0.7 + q.ph) }
    sx += trem * SHK * Math.sin(T * 53); sy += trem * SHK * Math.cos(T * 47);
    camera.position.copy(camPos); camera.lookAt(camLook); camera.translateX(sx * 0.08); camera.translateY(sy * 0.08); camera.rotateZ(sr * 0.04);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
    camera.updateMatrixWorld();
  }

  // ---- the clock, skip and the end ----
  let T = 0, last = performance.now(), raf = 0, manual = !!(opts.debug && opts.debug.startManual), whiteAt = null;
  const once = {}, fireOnce = (k, fn) => { if (!once[k]) { once[k] = 1; fn() } };
  const fade = { fast: false };
  let lastDown = -9;
  function onSkip(e) {
    // the player was still tapping away at the clash: a tap only skips after a pause in the tapping
    if (e && e.type === 'pointerdown') { const now = performance.now() / 1000, gap = now - lastDown; lastDown = now; if (T < 0.6 || gap < 0.45) return }
    if (e) { e.preventDefault && e.preventDefault(); e.stopPropagation && e.stopPropagation() }
    if (finished || whiteAt != null) return; skipped = true; ev('skip'); whiteAt = T; fade.fast = true;
  }
  const onDown = e => { if (e.target === skip) return; onSkip(e) };
  ov.addEventListener('pointerdown', onDown); skip.addEventListener('click', onSkip);
  const onKey = e => { if (finished) return; e.preventDefault(); e.stopPropagation(); if (e.repeat) return; onSkip({ type: 'pointerdown', preventDefault() {}, stopPropagation() {} }) }; // (Space/Enter are the QTE's taps: same gap check)
  addEventListener('keydown', onKey, true);
  function finish() {
    if (finished) return; finished = true;
    ev('end');
    ov.style.opacity = '0';
    setTimeout(() => { cleanup(); resolve(skipped ? 'skip' : 'end') }, 520);
  }

  drawCards(0, true);
  ev('start');
  const tq = [], M = V(0, 0, 0), backDir = V(0, 0, 0), farP = V(0, 0, 0);
  let pushK = 0, lastPush = -1, burnLast = null;
  function step(dt) {
    T += dt;
    // the clash point: from p0 back to our wand, faster and faster, in shoves (each shove: sparks, a kick, a creak)
    const pu = clamp(T / TL.CT, 0, 1), shove = RM ? pu : pu + 0.05 * Math.sin(pu * 22) * (1 - pu) * pu;
    const p = TL.p0 * (1 - (RM ? ease(pu) : Math.pow(clamp(shove, 0, 1), 1.25)));
    pushK = 1 - p / TL.p0;
    const sk0 = bodyM.uniforms.uSkel.value; shoulder.set(lerp(0.12, 0.08, sk0), lerp(0.72, 0.65, sk0), 0.03); arm.position.set(shoulder.x, shoulder.y, 0.015);
    const a = armAngle(T, pushK); arm.rotation.z = -a; tipAt(a, tipW);
    const contact = T >= TL.CT;
    M.copy(tipW).lerp(EYE, p);
    backDir.copy(tipW).sub(EYE).normalize();
    const k = Math.floor(pu * (SH ? 3 : 7)); if (!contact && k !== lastPush && !RM) { lastPush = k; ev('push', k); kick(0.35 + 0.25 * pushK, 0.3) }
    trem = contact ? 0.0 : (RM ? 0 : 0.25 + 0.9 * pushK);
    // our beam: from the wand to the clash point, flickering and thinning as it loses; gone at the contact
    ours.set(tipW, M); ours.u.uTime.value = T; ours.u.uW0.value = 0.3; ours.u.uW1.value = 1.4 - 0.45 * pushK + 0.08 * Math.sin(T * 31);
    ours.u.uA.value = contact ? 1 - seg(T, TL.CT, TL.CT + 0.12) : 0.7 + 0.12 * Math.sin(T * 47);
    ours.m.visible = ours.u.uA.value > 0.01;
    // theirs: from its eye to the clash point; after the contact, on past him, wide, then fading as he burns
    if (!contact) { theirs.set(EYE, M); theirs.u.uW0.value = 4.2; theirs.u.uW1.value = 1.6 + 0.4 * pushK }
    else { farP.copy(tipW).addScaledVector(backDir, 1.3); theirs.set(EYE, farP); const w = seg(T, TL.CT, TL.CT + 0.25); theirs.u.uW0.value = 4.2 + 1.5 * w; theirs.u.uW1.value = lerp(1.6, 2.6, w) }
    theirs.u.uRib.value.set(...VIOL.rib).multiplyScalar(contact ? 0.4 : 1);
    theirs.u.uTime.value = T; theirs.u.uHot.value = contact ? 0.6 * (1 - seg(T, TL.CT, TL.CT + 0.4)) : 0.3 * pushK;
    theirs.u.uA.value = contact ? (0.9 - 0.5 * seg(T, TL.DK, TL.B1)) * (1 + 0.3 * (1 - seg(T, TL.CT, TL.CT + 0.3))) : 1;
    if (bloom) bloom.strength = contact ? lerp(0.35, 0.18, seg(T, TL.CT, TL.CT + 0.3)) : 0.3;
    // the clash ball
    const cb = contact ? 1 - seg(T, TL.CT, TL.CT + 0.15) : 1, pul = 1 + 0.15 * Math.sin(T * 38) + 0.08 * Math.sin(T * 61);
    for (const [s, z] of [[cGlow, 1.0 + 0.7 * pushK], [cGold, 0.8], [cCore, 0.35 + 0.15 * pushK], [cStar, 1.3 + 0.5 * pushK]]) { s.position.copy(M); s.scale.setScalar(z * pul * (1 + (contact ? 2 * seg(T, TL.CT, TL.CT + 0.15) : 0))); s.material.opacity = cb * (s === cGold ? 0.5 * (1 - pushK * 0.6) : s === cGlow ? 0.7 : 0.85) }
    cStar.material.rotation = T * 3;
    clashL.position.copy(M); clashL.intensity = cb * (3 + 4 * pushK);
    glowP.copy(contact ? tipW : M);
    if (!contact && !RM && Math.random() < dt * 40) spark(M, 2, 3 + 3 * pushK, backDir);
    // little lightnings round the clash point
    bolts.visible = !contact && !RM ? true : !contact && Math.floor(T * 6) % 3 === 0;
    if (bolts.visible) {
      let o = 0;
      for (let b = 0; b < NBOLT; b++) {
        let x = M.x, y = M.y, z = M.z;
        for (let j = 0; j < 6; j++) { const nx = x + (Math.random() - 0.5) * 0.5, ny = y + (Math.random() - 0.5) * 0.6, nz = z + (Math.random() - 0.5) * 0.4; boltA.set([x, y, z, nx, ny, nz], o); o += 6; x = nx; y = ny; z = nz }
      }
      boltG.attributes.position.needsUpdate = true;
    }
    // the cards: lit by the clash, then bathed in the angel's light
    const xk = contact ? 1 : 0;
    // the X-ray: a cartoon strobe (normal / skeleton, faster and faster) then the skeleton holds; reduced motion: a cross-fade
    let skel = 0;
    if (T >= TL.XR) {
      const u = T - TL.XR, D = TL.XE - TL.XR;
      if (RM) skel = seg(T, TL.XR, TL.XR + 0.7);
      else { const strobeEnd = D * (SH ? 0.45 : 0.55), f = lerp(5, 11, clamp(u / strobeEnd, 0, 1)); skel = u < strobeEnd ? (Math.sin(u * f * TAU) > -0.2 ? 1 : 0) : 1 }
      const kk = Math.floor((T - TL.XR) * 9); if (!RM && skel && kk !== once.xk && T < TL.XE) { once.xk = kk; ev('xray', kk) }
    }
    if (T >= TL.XR) fireOnce('xr', () => { if (RM) ev('xray', 0) });
    const dark = RM ? 0.75 * seg(T, TL.DK, TL.B0) : 0.78 * seg(T, TL.DK, TL.B0);
    const burnOn = T >= TL.B0;
    // the burning line: from his front (toward the angel, +x) to his back, like the beam goes
    const X = lerp(0.85, -0.75, clamp((T - TL.B0) / (TL.B1 - TL.B0), 0, 1));
    for (const m of [bodyM, armM]) {
      const U = m.uniforms;
      U.uTime.value = T; U.uSkel.value = skel; U.uDark.value = dark; U.uBurn.value = X; U.uBurnOn.value = burnOn ? 1 : 0;
      U.uGlowK.value = contact ? 0.7 * (1 - seg(T, TL.DK, TL.B0)) : 0.6 + 0.8 * pushK;
      U.uTint.value.setRGB(1 - 0.12 * xk, 1 - 0.22 * xk, 1);
      U.uWhite.value = contact ? (RM ? 0 : 0.85 * (1 - seg(T, TL.CT, TL.CT + 0.12))) : 0;
    }
    bodyM.uniforms.uSway.value = RM ? 0.006 : 0.01 + 0.03 * pushK + (contact ? 0.03 : 0);
    if (burnOn && burnLast != null && !finished) emitAt(X, Math.round((low ? 0.5 : 1) * Math.min(40, (burnLast - X) * (low ? 260 : 520)) + 1), a);
    burnLast = burnOn ? X : null;
    // the shake of the cards in the beam: Titi struggles (before the dark)
    const fight = contact && !RM ? 1 - seg(T, TL.DK, TL.B0) : 0;
    titi.position.set((Math.random() - 0.5) * 0.03 * fight - 0.04 * seg(T, TL.CT, TL.CT + 0.3) * (RM ? 0 : 1), 0, 0);
    // the X-ray glow round him (its light shows his bones), the contact flash and ring
    xGlow.position.set(0.05, 0.95, 0.2); xGlow.scale.setScalar(3.2 + 0.4 * Math.sin(T * 20)); xGlow.material.opacity = contact ? 0.55 * skel * (1 - seg(T, TL.DK, TL.B0)) + 0.2 * (1 - seg(T, TL.B0, TL.B1)) : 0;
    if (contact) fireOnce('ct', () => { ev('contact'); kick(1.6, 0.6, 28); spark(tipW, low ? 30 : 60, 7) });
    const e = T - TL.CT;
    flash.position.copy(tipW); flash.scale.setScalar(contact ? 1 + 2.5 * eOut(clamp(e / 0.3, 0, 1)) : 0); flash.material.opacity = contact ? (RM ? 0.25 : 0.9) * (1 - seg(e, 0.05, 0.35)) : 0;
    shock.position.copy(tipW); shock.quaternion.copy(camera.quaternion); shock.scale.setScalar(contact ? 0.5 + 6 * eOut(clamp(e / 0.5, 0, 1)) : 0); shockM.opacity = contact && !RM ? 0.9 * (1 - seg(e, 0.1, 0.5)) : 0;
    if (T >= TL.DK) fireOnce('dk', () => { readMask(); ev('dark') });
    if (burnOn) fireOnce('ash', () => ev('ash'));
    // the sky turns violet in its light
    skyU.uTime.value = T; const xd = contact ? seg(T, TL.CT, TL.CT + 0.2) * (1 - 0.6 * seg(T, TL.B0, TL.WH)) : 0; // (a darker violet sky for the X-ray)
    skyU.uVk.value = 0.35 * pushK + 0.4 * xd; skyU.uDim.value = 1 - 0.1 * pushK - 0.4 * xd; hemi.intensity = 1.6 - 0.8 * xd;
    serM.uniforms.uTime.value = T; serHalo.material.opacity = 0.5 + 0.1 * Math.sin(T * 3) + 0.2 * pushK;
    eyeGlow.scale.setScalar(8 + 3 * pushK + Math.sin(T * 25));
    tmp.copy(camera.position).sub(serPiv.position); serPiv.rotation.set(0, Math.atan2(tmp.x, tmp.z), 0);
    // particles
    for (let i = 0; i < NS; i++) { const q = sv[i]; if (!q) continue; q.t += dt; if (q.t > q.life) { sa[i * 3] = sa[i * 3 + 1] = sa[i * 3 + 2] = -999; sv[i] = null; continue } q.v.multiplyScalar(Math.exp(-dt * 2.5)); q.p.addScaledVector(q.v, dt); sa.set([q.p.x, q.p.y, q.p.z], i * 3) }
    sgm.attributes.position.needsUpdate = true;
    for (let i = 0; i < NA; i++) { const q = av[i]; if (!q) continue; q.t += dt; if (q.t > q.life) { aa[i * 3] = aa[i * 3 + 1] = aa[i * 3 + 2] = -999; av[i] = null; continue } q.v.multiplyScalar(Math.exp(-dt * 0.2)); q.v.y += dt * 0.1; q.p.addScaledVector(q.v, dt); aa.set([q.p.x + Math.sin(q.t * 9 + i) * 0.01, q.p.y, q.p.z], i * 3) }
    ag.attributes.position.needsUpdate = true;
    for (let i = 0; i < NE; i++) { const q = evv[i]; if (!q) continue; q.t += dt; if (q.t > q.life) { ea[i * 3] = ea[i * 3 + 1] = ea[i * 3 + 2] = -999; evv[i] = null; continue } q.v.multiplyScalar(Math.exp(-dt * 0.2)); q.p.addScaledVector(q.v, dt); ea.set([q.p.x, q.p.y, q.p.z], i * 3) }
    eg.attributes.position.needsUpdate = true;
    placeCamera(T, dt);
    drawCards(T);
    // the overlays: the white we come from (the game's flash), the dip at the contact, the soft white/violet we go to
    let wv = 1 - seg(T, 0.02, RM ? 0.5 : 0.32);
    dip.style.opacity = (RM ? 0.3 * Math.sin(Math.PI * clamp((T - TL.CT + 0.1) / 0.6, 0, 1)) : contact ? 0.6 * (1 - seg(e, 0.0, 0.22)) : 0).toFixed(3);
    wv = Math.max(wv, seg(T, TL.WH - (SH ? 0.45 : 0.65), TL.WH));
    if (whiteAt != null) { const kq = clamp((T - whiteAt) / (fade.fast ? 0.3 : 0.05), 0, 1); wv = Math.max(wv, kq) }
    else if (T >= TL.WH) whiteAt = T;
    if (wv >= 0.999 && whiteAt != null) fireOnce('white', () => { ev('white'); try { opts.onWhite && opts.onWhite() } catch (er) { console.error(er) } tq.push({ at: T + 0.12, fn: finish }) });
    wh.style.opacity = wv.toFixed(3);
    for (let q = tq.length - 1; q >= 0; q--) if (T >= tq[q].at) { const f = tq[q].fn; tq.splice(q, 1); f() }
  }
  function render() { if (!lost) composer.render() }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual || finished) return;
    try { step(dt); render() } catch (e) { console.error(e); if (!finished) { finished = true; try { if (!once.white) { once.white = 1; opts.onWhite && opts.onWhite() } } catch (er) {} cleanup(); resolve('nogl') } }
  }
  raf = requestAnimationFrame(frame);
  // a safety net (wall clock: a hidden tab, a stalled device): never more than 9 s
  const safety = setTimeout(() => { if (!finished && !manual) { try { if (!once.white) { once.white = 1; opts.onWhite && opts.onWhite() } } catch (e) {} finish() } }, 9000);
  if (opts.debug) Object.assign(opts.debug, {
    manual: () => { manual = true }, advance: (sec, st = 1 / 30, draw = 1) => { const n = Math.max(1, Math.round(sec / st)); for (let k = 0; k < n; k++) step(sec / n); if (draw) render() },
    info: () => { renderer.info.autoReset = false; renderer.info.reset(); composer.render(); const r = { T, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height }; renderer.info.autoReset = true; return r },
    sync: () => { const gl = renderer.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) },
    times: () => Object.assign({}, TL, { TEND: TL.WH + 0.15 }),
    shot: (q = 0.88) => {
      composer.render();
      const w = canvas.width, h = canvas.height, [c, g] = cnv(w, h), k = w / view.W; g.drawImage(canvas, 0, 0);
      const vg = g.createRadialGradient(w / 2, h / 2, Math.hypot(w, h) * 0.28, w / 2, h / 2, Math.hypot(w, h) * 0.5); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,6,60,.5)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      const op = el => +(el.style.opacity || 0);
      if (op(dip) > 0) { g.globalAlpha = op(dip); g.fillStyle = '#f3e6ff'; g.fillRect(0, 0, w, h) }
      if (op(wh) > 0) { g.globalAlpha = op(wh); const wg = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.hypot(w, h) * 0.55); wg.addColorStop(0, '#fffdfb'); wg.addColorStop(0.45, '#fbf4ff'); wg.addColorStop(1, '#e9d8ff'); g.fillStyle = wg; g.fillRect(0, 0, w, h) }
      g.globalAlpha = 0.85; g.font = `italic ${19 * k}px Georgia, serif`; g.fillStyle = 'rgba(40,20,50,.45)'; const bw = 112 * k, bh = 42 * k; g.beginPath(); g.roundRect(w - bw - 14 * k, h - bh - 14 * k, bw, bh, bh / 2); g.fill(); g.fillStyle = '#fff6e0'; g.textAlign = 'center'; g.fillText('Passer ⏭', w - bw / 2 - 14 * k, h - 14 * k - bh / 2 + 6 * k); g.globalAlpha = 1;
      return c.toDataURL('image/jpeg', q);
    },
    skip: onSkip, finish,
  });
}
