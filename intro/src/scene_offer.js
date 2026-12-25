// =========================================================================================
// Scribble Wizards 5.0 — the finale's first 3D cinematic: THE OFFERING (scene 'offer').
// We ARE Titi (first person). Night on the island, by the marble pedestal and the big empty star.
// The stars we won leave our chest one by one, fly in arcs into the big star, which fills with
// liquid light; full, it ignites (glow, rays, a shockwave) and golden stairs assemble up into the
// sky. We look down: the grimoire of the opening opens one last time on the cousins' drawings;
// it closes, the hand grips the wand, we turn to the stairs and start climbing → the game's own
// 2D climb (mapAscendFx) takes over.
// window.SWIntro.scene('offer', { n, low, mute, event(name, data), drawWiz, drawWand, colors, wandCol, debug })
//   → Promise: 'end' | 'skip' | 'nogl' (no WebGL, or it failed: the game plays its 2D way)
// =========================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, clamp, ease, seg, lerp, rng, cnv, tex, leatherMaps, coverTexture, glowTexture } from './intro.js';
import { paper, pageFrame, rightPage, fontsReady } from './pages.js';
import { SCRIB, crayon } from './story.js';

const PW = 768, PH = 1024, INK = 0x1a0a2a;
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const back = t => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }; // (overshoots a little, then settles)
function shadeHex(h, f) { const c = new THREE.Color(h), t = f < 0 ? 0 : 1, p = Math.abs(f); c.r += (t - c.r) * p; c.g += (t - c.g) * p; c.b += (t - c.b) * p; return '#' + c.getHexString() }
function starPath(g, x, y, R) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath(); g.fill() }
const hexRgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b] };

let BUSY = false;
export function offer(opts = {}) {
  if (BUSY) return Promise.resolve('busy'); // (one at a time)
  BUSY = true;
  return new Promise(res => {
    const resolve = r => { BUSY = false; res(r) };
    try { run(opts, resolve) } catch (e) { console.error('[offer]', e); const el = document.getElementById('swoffer'); if (el) el.remove(); resolve('nogl') }
  });
}

// ---------- little helpers ----------
function toonRamp() { const d = new Uint8Array([70, 150, 215, 255]); const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t }
function outlineMat(w, col = INK) {
  return new THREE.ShaderMaterial({
    uniforms: { uW: { value: w }, uC: { value: new THREE.Color(col) } }, side: THREE.BackSide,
    vertexShader: 'uniform float uW; void main(){ vec3 p = position + normalize(normal) * uW; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform vec3 uC; void main(){ gl_FragColor = vec4(uC, 1.0); }',
  });
}
function starShape(R, r, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) { const a = Math.PI / 2 + i / (n * 2) * TAU, rr = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) }
  s.closePath(); return s;
}
function starCanvas(size, core = '#fff8dc', rim = '#ffcf4a', glowRGB = '255,200,90') { // a small glowing star (sprite)
  const [c, g] = cnv(size, size), m = size / 2;
  const gr = g.createRadialGradient(m, m, 0, m, m, m); gr.addColorStop(0, `rgba(${glowRGB},.9)`); gr.addColorStop(0.25, `rgba(${glowRGB},.35)`); gr.addColorStop(1, `rgba(${glowRGB},0)`); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  g.save(); g.translate(m, m); const R = size * 0.2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } g.closePath();
  g.fillStyle = rim; g.fill(); g.lineWidth = size * 0.012; g.strokeStyle = 'rgba(120,60,0,.6)'; g.stroke(); g.scale(0.55, 0.55); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) } g.closePath(); g.fillStyle = core; g.fill(); g.restore();
  return c;
}
function flareCanvas(size) { // a four-ray lens flare, for the ignition
  const [c, g] = cnv(size, size), m = size / 2;
  const gr = g.createRadialGradient(m, m, 0, m, m, m * 0.5); gr.addColorStop(0, 'rgba(255,255,245,1)'); gr.addColorStop(0.2, 'rgba(255,230,160,.6)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  g.globalCompositeOperation = 'lighter';
  for (const [w, a, l] of [[0.035, 0, 1], [0.035, Math.PI / 2, 1], [0.018, Math.PI / 4, 0.6], [0.018, -Math.PI / 4, 0.6]]) {
    g.save(); g.translate(m, m); g.rotate(a); const lg = g.createLinearGradient(-m * l, 0, m * l, 0); lg.addColorStop(0, 'rgba(255,220,140,0)'); lg.addColorStop(0.5, 'rgba(255,250,230,.95)'); lg.addColorStop(1, 'rgba(255,220,140,0)');
    g.fillStyle = lg; g.beginPath(); g.ellipse(0, 0, m * l, size * w, 0, 0, TAU); g.fill(); g.restore();
  }
  return c;
}
function rayCanvas() { const [c, g] = cnv(64, 512); const lg = g.createLinearGradient(0, 512, 0, 0); lg.addColorStop(0, 'rgba(255,240,190,1)'); lg.addColorStop(0.5, 'rgba(255,210,120,.35)'); lg.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(32, 512); g.lineTo(0, 0); g.lineTo(64, 0); g.closePath(); g.fill(); const sg = g.createLinearGradient(0, 0, 64, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, 64, 512); return c }
function ringCanvas() { const [c, g] = cnv(256, 256); const gr = g.createRadialGradient(128, 128, 70, 128, 128, 128); gr.addColorStop(0, 'rgba(255,230,160,0)'); gr.addColorStop(0.72, 'rgba(255,240,200,.9)'); gr.addColorStop(0.82, 'rgba(255,200,110,.5)'); gr.addColorStop(1, 'rgba(255,180,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c }
function cloudCanvas(seed) {
  const [c, g] = cnv(256, 128), r = rng(seed);
  for (let i = 0; i < 16; i++) { const x = 40 + r() * 176, y = 66 + (r() - 0.5) * 24 - Math.sin((x - 40) / 176 * Math.PI) * 16, R = 18 + r() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2) }
  return c;
}
function moonCanvas() {
  const [c, g] = cnv(256, 256);
  const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, 'rgba(255,240,190,.5)'); gr.addColorStop(0.45, 'rgba(255,240,190,.12)'); gr.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(128, 128, 44, 0, TAU); g.fill();
  g.fillStyle = 'rgba(230,214,160,.6)'; for (const [x, y, R] of [[140, 116, 9], [116, 140, 7], [132, 148, 4], [112, 112, 5]]) { g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill() }
  g.strokeStyle = 'rgba(60,40,90,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 44, 0, TAU); g.stroke();
  return c;
}
function grassCanvas() { // the island's meadow, in the map's colours (at night the lights darken it)
  const [c, g] = cnv(512, 512), r = rng(31);
  g.fillStyle = '#4f9a48'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 90; i++) { const x = r() * 512, y = r() * 512, R = 30 + r() * 60, gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, r() < 0.5 ? 'rgba(40,110,50,.35)' : 'rgba(110,170,80,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2) }
  g.lineCap = 'round';
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512; g.strokeStyle = r() < 0.5 ? 'rgba(40,96,46,.7)' : 'rgba(130,190,96,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2 + r() * 4, y - 6 - r() * 6); g.stroke() }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = ['#ffd76e', '#ff9ac4', '#b8d8ff', '#ffffff'][i % 4]; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (k - 1) * 5, y + (k % 2) * 4, 2.6, 0, TAU); g.fill() } }
  return c;
}

// ---- the pages of the grimoire, painted once ----
function leftSpread(drawWiz) { // the opening's picture: « Titi et ses deux petits cousins »
  const [c, g] = cnv(PW, PH); g.drawImage(paper(-1), 0, 0); pageFrame(g, 1, '★');
  let pic = null;
  try { pic = rightPage({ frame: 1, box: 1, sky: 1, tit: 1, kidsLine: 1, kidsColor: 1, caption: 1 }, drawWiz || null, 1.2) } catch (e) { pic = null }
  if (pic) g.drawImage(pic, 80, 96, PW - 160, 800, 80, 96, PW - 160, 800);
  return c;
}
function rightSpread() { // the cousins' crayon drawings
  const [c, g] = cnv(PW, PH); g.drawImage(paper(1), 0, 0); pageFrame(g, 1, '★');
  g.save(); g.translate(76, 118); g.scale(1.92, 1.92);
  SCRIB.forEach(d => d.s.forEach(([pts, col, w]) => crayon(g, pts, col, w, 1)));
  g.restore();
  // more of their crayon: a big heart with « Titi », and stars
  const heartPts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); heartPts.push([PW / 2 + x * 11 + Math.sin(i * 2.1) * 2, 700 + y * 11 + Math.cos(i * 1.7) * 2]) }
  crayon(g, heartPts, '#e2306a', 7, 1);
  g.save(); g.translate(PW / 2, 712); g.rotate(-0.06); g.font = '700 70px "Comic Sans MS", "Chalkboard SE", "Comic Neue", "Segoe Print", cursive'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#7a4ad8'; g.strokeText('Titi', 0, 0); g.fillStyle = 'rgba(122,74,216,.35)'; g.fillText('Titi', 0, 0);
  g.lineWidth = 2; g.setLineDash([3, 5]); g.strokeStyle = 'rgba(255,255,255,.5)'; g.strokeText('Titi', 0, 0); g.restore();
  const st = (x, y, R, col) => { const p = []; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; p.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]) } crayon(g, p, col, 5, 1) };
  st(170, 650, 34, '#ffb020'); st(600, 640, 28, '#4a7ad0'); st(206, 780, 20, '#3aa84a'); st(566, 790, 24, '#ff6aa8');
  return c;
}

// ---- default wand, if the game does not give its own painter ----
function defaultWand(g) {
  g.lineCap = 'round'; g.strokeStyle = '#1d1530'; g.lineWidth = 5.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(36, 0); g.stroke();
  g.strokeStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(36, 0); g.stroke();
  g.fillStyle = '#ffe28a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? 2.6 : 6; g.lineTo(40 + Math.cos(a) * rr, Math.sin(a) * rr) } g.closePath(); g.fill(); g.lineWidth = 1.2; g.strokeStyle = '#1d1530'; g.stroke();
}

function run(opts, resolve) {
  const low = !!opts.low, RM = opts.reduce != null ? !!opts.reduce : (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } })(), ev = (n, d) => { try { opts.event && opts.event(n, d) } catch (e) {} };
  const NST = Math.max(1, Math.round(opts.n || 96)); // the stars we give
  const M = Math.min(NST, low ? 22 : 34); // the ones we see fly (each one carries a few)
  const NS = 40; // the steps of the stairs

  // ---------- the overlay ----------
  const css = document.createElement('style');
  css.textContent = `
  #swoffer{position:fixed;inset:0;z-index:10000;background:#05030a;overflow:hidden;opacity:0;transition:opacity .6s;touch-action:none;user-select:none;-webkit-user-select:none;cursor:var(--c-ptr,pointer)}
  #swoffer canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swoffer .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 52%,rgba(4,2,14,.62) 100%)}
  #swoffer .flash{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 38%,rgba(255,250,225,1) 0%,rgba(255,226,150,.85) 40%,rgba(255,200,90,.4) 100%);opacity:0;mix-blend-mode:screen}
  #swoffer .fade{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,#fffdf4 30%,#fff2c8 100%);opacity:0}
  #swoffer .cnt{position:absolute;left:50%;top:max(14px,3.2vh);transform:translateX(-50%);font:900 clamp(22px,3.6vw,42px)/1 Nunito,system-ui,sans-serif;color:#ffd76e;-webkit-text-stroke:0;text-shadow:0 2px 0 #3a2208,0 0 3px #3a2208,0 0 18px rgba(255,200,90,.55);opacity:0;transition:opacity .5s,transform .25s;pointer-events:none;white-space:nowrap;letter-spacing:.02em}
  #swoffer .cnt.pop{transform:translateX(-50%) scale(1.12)}
  #swoffer .ttl{position:absolute;left:0;right:0;top:10%;text-align:center;font:900 clamp(26px,5vw,64px)/1.1 Nunito,system-ui,sans-serif;color:#fff3b0;text-shadow:0 3px 0 rgba(80,50,10,.85),0 0 4px rgba(80,50,10,.9),0 0 30px rgba(255,220,140,.6);opacity:0;transition:opacity .8s;pointer-events:none}
  #swoffer .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#e8dcff;background:rgba(20,10,40,.6);border:1px solid rgba(200,170,255,.45);border-radius:999px;padding:10px 18px;cursor:var(--c-ptr,pointer);z-index:2}
  #swoffer .skip:hover,#swoffer .skip:focus-visible{background:rgba(60,30,110,.8);outline:2px solid #d9a6ff}`;
  const ov = document.createElement('div'); ov.id = 'swoffer'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'L’offrande des étoiles');
  const canvas = document.createElement('canvas'), vig = document.createElement('div'), flashEl = document.createElement('div'), fadeEl = document.createElement('div'), cnt = document.createElement('div'), ttl = document.createElement('div'), skip = document.createElement('button');
  vig.className = 'vig'; flashEl.className = 'flash'; fadeEl.className = 'fade'; cnt.className = 'cnt'; ttl.className = 'ttl'; ttl.textContent = 'Le Chemin des Cieux'; skip.className = 'skip'; skip.type = 'button'; skip.textContent = 'Passer ⏭';
  cnt.setAttribute('aria-live', 'polite');
  ov.append(canvas, vig, flashEl, ttl, cnt, fadeEl, skip); document.body.append(css, ov);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no gl');
  } catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07061a);
  scene.fog = new THREE.Fog(0x1a1440, 30, 120);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 400); camera.rotation.order = 'YXZ';
  const rig = new THREE.Group(); rig.position.set(0, 0, 1.2); rig.add(camera); scene.add(rig);
  const disposables = []; const keep = o => { disposables.push(o); return o };
  const ramp = keep(toonRamp());
  const toon = (col, extra = {}) => new THREE.MeshToonMaterial(Object.assign({ color: col, gradientMap: ramp }, extra));

  // ---------- light ----------
  const hemi = new THREE.HemisphereLight(0x8090e0, 0x1a2a1a, 1.15); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0xb0c0ff, 1.2); moon.position.set(-30, 40, -20); scene.add(moon);
  const starL = new THREE.PointLight(0xffc060, 0.6, 30, 1.3); starL.position.set(0, 2.8, -4); scene.add(starL);
  const bookL = new THREE.PointLight(0xffd690, 0, 2.2, 1.5); camera.add(bookL); bookL.position.set(0.1, 0.25, 0.1);
  const handL = new THREE.PointLight(0xffd090, 0.0, 1.6, 1.5); camera.add(handL); handL.position.set(0, -0.12, -0.25);

  // ---------- the sky ----------
  const skyU = { uTime: { value: 0 }, uWarm: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.3, -1).normalize() } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform float uTime; uniform float uWarm; uniform vec3 uSun; varying vec3 vD;
      float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y), mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 zen = vec3(0.035,0.03,0.13), mid = vec3(0.10,0.075,0.29), hor = vec3(0.30,0.20,0.47), low = vec3(0.47,0.30,0.52);
        vec3 c = mix(low, hor, smoothstep(-0.02, 0.06, h)); c = mix(c, mid, smoothstep(0.06, 0.32, h)); c = mix(c, zen, smoothstep(0.32, 0.95, h));
        // a band of the milky way, soft watercolour blooms
        float band = exp(-pow(dot(d, normalize(vec3(0.5, 0.55, 0.65))) * 3.2, 2.0));
        float neb = n3(d * 6.0) * 0.6 + n3(d * 14.0) * 0.4;
        c += band * neb * vec3(0.16, 0.12, 0.30) * smoothstep(0.0, 0.3, h);
        c += (n3(d * 3.0 + 7.0) - 0.5) * vec3(0.05, 0.03, 0.08);
        // stars, twinkling
        vec3 q = d * 160.0; vec3 id = floor(q); float r = h3(id);
        if (r > 0.972) { vec3 f = fract(q) - 0.5; float s = smoothstep(0.22, 0.0, length(f)) * (0.55 + 0.45 * sin(uTime * (1.0 + r * 4.0) + r * 60.0)); c += s * mix(vec3(1.0, 0.92, 0.75), vec3(0.75, 0.85, 1.0), fract(r * 37.0)) * smoothstep(0.03, 0.2, h) * 1.3; }
        vec3 q2 = d * 60.0; vec3 id2 = floor(q2); float r2 = h3(id2 + 3.0);
        if (r2 > 0.992) { vec3 f = fract(q2) - 0.5; c += smoothstep(0.12, 0.0, length(f)) * vec3(1.0, 0.97, 0.88) * (0.8 + 0.2 * sin(uTime * 2.0 + r2 * 9.0)) * smoothstep(0.05, 0.25, h); }
        // the warm light of the star, once it is lit
        float sd = max(0.0, dot(d, normalize(uSun)));
        c += uWarm * (pow(sd, 6.0) * vec3(0.55, 0.38, 0.16) + pow(sd, 40.0) * vec3(0.6, 0.5, 0.3));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  sky.renderOrder = -10; scene.add(sky);
  // the moon
  const moonSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(moonCanvas())), transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  moonSp.position.set(-70, 62, -120); moonSp.scale.set(44, 44, 1); scene.add(moonSp);
  // clouds on the horizon, and the gate of the Heavens at the top of the stairs
  const clouds = [];
  for (let i = 0; i < (low ? 7 : 12); i++) {
    const r = rng(100 + i), a = -1.9 + i / 11 * 3.8 + (r() - 0.5) * 0.3, D = 110 + r() * 40;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(cloudCanvas(100 + i))), color: new THREE.Color(0.55, 0.45, 0.8), transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    sp.position.set(Math.sin(a) * D, 6 + r() * 12, -Math.cos(a) * D); sp.scale.set(70 + r() * 50, 22 + r() * 12, 1); scene.add(sp); clouds.push(sp);
  }

  // ---------- the island: meadow, sand, sea, far mountains ----------
  const grassT = keep(tex(grassCanvas(), [14, 14]));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(22, 64), new THREE.MeshLambertMaterial({ map: grassT }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(-5, 0, -6); scene.add(ground);
  const sand = new THREE.Mesh(new THREE.CircleGeometry(23.6, 64), new THREE.MeshLambertMaterial({ color: 0xe8d39a })); sand.rotation.x = -Math.PI / 2; sand.position.set(-5, -0.03, -6); scene.add(sand);
  const seaU = { uTime: { value: 0 } };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.ShaderMaterial({
    uniforms: Object.assign(seaU, { uMoon: { value: new THREE.Vector3(-70, 62, -120) }, uStar: { value: new THREE.Vector3(0, 2.8, -4) }, uWarm: skyU.uWarm }), fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uTime; uniform vec3 uMoon; uniform vec3 uStar; uniform float uWarm; varying vec3 vW;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec3 v = normalize(vW - cameraPosition); float dist = length(vW.xz - cameraPosition.xz);
        vec3 deep = vec3(0.07, 0.13, 0.30), near = vec3(0.11, 0.22, 0.42);
        vec3 c = mix(near, deep, smoothstep(20.0, 120.0, dist));
        // the moon's path on the water, made of glints
        vec3 rv = reflect(v, vec3(0.0, 1.0, 0.0)); float m = max(0.0, dot(rv, normalize(uMoon - vW)));
        vec2 g = floor(vW.xz * vec2(1.2, 3.0) + vec2(uTime * 0.6, 0.0)); float gl = step(0.82, h2(g)) * (0.5 + 0.5 * sin(uTime * 3.0 + h2(g + 1.0) * 30.0));
        c += pow(m, 30.0) * (0.25 + gl * 1.4) * vec3(1.0, 0.94, 0.75);
        c += (pow(m, 6.0) * 0.06) * vec3(0.6, 0.6, 0.9);
        // white dashes of waves (the map's)
        float w = sin(vW.x * 0.35 + vW.z * 0.2 + uTime * 0.8) * sin(vW.z * 0.5 - uTime * 0.5);
        c += smoothstep(0.93, 0.99, w) * smoothstep(80.0, 20.0, dist) * vec3(0.35, 0.4, 0.5);
        float s = max(0.0, dot(rv, normalize(uStar - vW))); c += uWarm * pow(s, 18.0) * vec3(1.0, 0.75, 0.35) * 0.8;
        c = mix(c, vec3(0.30, 0.20, 0.47), smoothstep(90.0, 280.0, dist));
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.12; scene.add(sea);
  // far away, across the sea: the frozen mountains, the dragon's volcano (with its glow), the dark forest
  const far = new THREE.Group(); scene.add(far);
  const mMount = toon(0x2a3660), mSnow = toon(0xdfe8ff, { emissive: 0x30406a }), mVol = toon(0x3a2430), mTree = toon(0x173a2a);
  for (const [x, z, h, r] of [[-48, -120, 13, 11], [-30, -130, 17, 13], [-14, -126, 11, 9], [-64, -104, 9, 8]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mMount); m.position.set(x, h / 2 - 0.5, z); far.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.36, h * 0.36, 7), mSnow); cap.position.set(x, h - 0.5 - h * 0.18 + 0.02, z); far.add(cap);
  }
  { const v = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 13, 13, 9), mVol); v.position.set(56, 4, -118); v.scale.set(0.8, 0.62, 0.8); far.add(v);
    const vg = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(glowTexture('255,110,40')), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7, fog: false })); vg.position.set(56, 9.5, -118); vg.scale.set(20, 14, 1); far.add(vg); }
  { const n = low ? 14 : 26, r = rng(5); const tg = new THREE.ConeGeometry(0.9, 3, 6), tm = new THREE.InstancedMesh(tg, mTree, n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const a = -2.4 + r() * 0.9, D = 16 + r() * 7, s = 0.7 + r() * 0.8; m4.compose(new THREE.Vector3(-5 + Math.sin(a) * D, 1.5 * s, -6 - Math.cos(a) * D * 0.9), new THREE.Quaternion(), new THREE.Vector3(s, s, s)); tm.setMatrixAt(i, m4) } far.add(tm); }
  // tufts of grass and little flowers around the pedestal (instanced)
  { const r = rng(9), n = low ? 160 : 420, tg = new THREE.ConeGeometry(0.035, 0.22, 4); tg.translate(0, 0.11, 0);
    const tm = new THREE.InstancedMesh(tg, toon(0x3f8a40), n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = 0.8 + Math.pow(r(), 0.7) * 9; e.set((r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5); q.setFromEuler(e); const s = 0.6 + r() * 0.9; m4.compose(new THREE.Vector3(Math.cos(a) * d, 0, -3.5 + Math.sin(a) * d), q, new THREE.Vector3(s, s, s)); tm.setMatrixAt(i, m4) }
    scene.add(tm);
    const fg = new THREE.SphereGeometry(0.045, 6, 4), cols = [0xffd76e, 0xff9ac4, 0xb8d8ff, 0xffffff, 0xc9a6ff], nf = low ? 60 : 150, fm = new THREE.InstancedMesh(fg, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x302838 }), nf), c = new THREE.Color();
    for (let i = 0; i < nf; i++) { const a = r() * TAU, d = 1 + Math.pow(r(), 0.8) * 8; m4.compose(new THREE.Vector3(Math.cos(a) * d, 0.12 + r() * 0.08, -3.5 + Math.sin(a) * d), q.identity(), new THREE.Vector3(1, 1, 1)); fm.setMatrixAt(i, m4); fm.setColorAt(i, c.set(cols[i % cols.length])) }
    scene.add(fm); }

  // ---------- the marble pedestal (the map's) ----------
  const SX = 0, SZ = -4, SY = 2.75; // where the big star floats
  const ped = new THREE.Group(); ped.position.set(SX, 0, SZ); scene.add(ped);
  { const mMarble = toon(0xf4efe6), mGoldT = toon(0xd8a840, { emissive: 0x3a2400 }), add = (geo, mat, y, w = 0.03) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.add(new THREE.Mesh(geo, outlineMat(w))); ped.add(m); return m };
    add(new RoundedBoxGeometry(1.9, 0.28, 1.9, 2, 0.06), mMarble, 0.14); add(new RoundedBoxGeometry(1.55, 0.2, 1.55, 2, 0.05), mMarble, 0.38);
    add(new RoundedBoxGeometry(0.9, 0.95, 0.9, 2, 0.06), mMarble, 0.95); add(new RoundedBoxGeometry(0.94, 0.07, 0.94, 2, 0.02), mGoldT, 1.08, 0.015);
    add(new RoundedBoxGeometry(1.25, 0.2, 1.25, 2, 0.05), mMarble, 1.52); }
  const pedShadow = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false }));
  pedShadow.rotation.x = -Math.PI / 2; pedShadow.position.set(SX, 0.01, SZ); scene.add(pedShadow);

  // ---------- the big star ----------
  const STR = 0.95, bigStar = new THREE.Group(); bigStar.position.set(SX, SY, SZ); scene.add(bigStar);
  const starGeo = new THREE.ExtrudeGeometry(starShape(1, 0.45), { depth: 0.22, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 3, curveSegments: 2 }); starGeo.translate(0, 0, -0.11); starGeo.computeVertexNormals();
  const starU = { uFill: { value: 0 }, uIgnite: { value: 0 }, uTime: { value: 0 }, uPulse: { value: 0 } };
  const starMesh = new THREE.Mesh(starGeo, new THREE.ShaderMaterial({
    uniforms: starU, transparent: true,
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uFill; uniform float uIgnite; uniform float uTime; uniform float uPulse; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ float fr = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float lvl = mix(-0.95, 1.08, uFill) + (0.035 * sin(vP.x * 7.0 + uTime * 3.2) + 0.02 * sin(vP.x * 13.0 - uTime * 4.1)) * (1.0 - uIgnite) * step(0.001, uFill);
        float below = smoothstep(lvl + 0.015, lvl - 0.015, vP.y);
        vec3 glass = vec3(0.16, 0.12, 0.34) + fr * vec3(0.5, 0.45, 0.85) + vec3(0.06, 0.05, 0.14) * (vP.y + 1.0) + vec3(0.25, 0.2, 0.45) * pow(max(0.0, 1.0 - length(vP.xy) * 1.4), 2.0);
        float k = clamp((vP.y - (lvl - 0.9)) / 0.9, 0.0, 1.0);
        vec3 liq = mix(vec3(1.0, 0.55, 0.12), vec3(1.0, 0.90, 0.55), k) * (1.15 + 0.25 * sin(uTime * 2.0 + vP.x * 3.0)) + fr * vec3(0.4, 0.25, 0.05);
        vec2 cell = floor(vec2(vP.x * 22.0, vP.y * 22.0 - uTime * 3.0)); float sp = step(0.93, h2(cell)) * (0.5 + 0.5 * sin(uTime * 6.0 + h2(cell + 3.0) * 20.0));
        liq += sp * vec3(1.0, 0.95, 0.8) * 0.6;
        float surf = exp(-abs(vP.y - lvl) * 38.0) * step(0.001, uFill) * (1.0 - uIgnite);
        vec3 c = mix(glass, liq, below) + surf * vec3(1.0, 0.96, 0.8) * 1.4 + uPulse * vec3(0.5, 0.4, 0.2);
        c = mix(c, mix(vec3(1.0, 0.66, 0.22), vec3(1.0, 0.93, 0.7), clamp(vP.y * 0.5 + 0.6, 0.0, 1.0)) * (1.05 + 0.5 * fr) + sp * vec3(0.6, 0.5, 0.3), uIgnite);
        float a = mix(0.72 + fr * 0.25, 1.0, max(below, uIgnite));
        gl_FragColor = vec4(c, a); }`,
  }));
  starMesh.scale.setScalar(STR); bigStar.add(starMesh);
  { // gold piping along its edges, front and back
    const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? 0.45 : 1; pts.push(new THREE.Vector3(Math.cos(a) * rr * 1.04, Math.sin(a) * rr * 1.04, 0)) }
    const path = new THREE.CurvePath(); for (let i = 0; i < 10; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const tg = new THREE.TubeGeometry(path, 80, 0.032, 6, true), tm = new THREE.MeshStandardMaterial({ color: 0xe8c060, metalness: 0.9, roughness: 0.3, emissive: 0x6a4808, emissiveIntensity: 0.6 });
    for (const z of [0.18, -0.18]) { const t = new THREE.Mesh(tg, tm); t.position.z = z; t.scale.setScalar(STR); bigStar.add(t) }
  }
  const glowT = keep(glowTexture('255,255,255'));
  const addSprite = (map, col, sc, parent = bigStar, op = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false, fog: false })); s.scale.set(sc, sc, 1); parent.add(s); return s };
  const halo0 = addSprite(glowT, 0x8a70ff, 4.2, bigStar, 0.25); // (empty: a faint violet halo)
  const haloW = addSprite(glowT, 0xffb850, 4.5); const haloB = addSprite(glowT, 0xffe0a0, 12); const haloC = addSprite(glowT, 0xffffff, 2.2);
  const flare = addSprite(keep(tex(flareCanvas(512))), 0xffffff, 9);
  const shock = addSprite(keep(tex(ringCanvas())), 0xffe8b0, 1);
  const rays = new THREE.Group(); bigStar.add(rays); const rayT = keep(tex(rayCanvas()));
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 9), new THREE.MeshBasicMaterial({ map: rayT, color: i % 2 ? 0xffe2a0 : 0xffc870, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false })); m.geometry.translate(0, 4.5, 0); m.rotation.z = i / 14 * TAU + (i % 3) * 0.1; m.userData.len = 0.6 + (i * 0.37 % 0.5); rays.add(m) }
  const groundRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  groundRing.rotation.x = -Math.PI / 2; groundRing.position.set(SX, 0.03, SZ); scene.add(groundRing);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshBasicMaterial({ map: keep(glowTexture('255,190,90')), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(SX, 0.02, SZ); scene.add(pool);

  // ---------- particles: one additive cloud of glowing points (sparkles, trails, steps' glow) ----------
  const CAP = low ? 1400 : 3200;
  const pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(CAP * 3), pCol = new Float32Array(CAP * 3), pSize = new Float32Array(CAP), pA = new Float32Array(CAP);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aCol', new THREE.BufferAttribute(pCol, 3)); pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1)); pGeo.setAttribute('aA', new THREE.BufferAttribute(pA, 1));
  const pU = { uTex: { value: glowT }, uScale: { value: 400 } };
  const pts = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aA; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(256.0, aSize * uScale / max(0.05, -mv.z)); vC = aCol; vA = aA; }',
    fragmentShader: 'uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }',
  }));
  pts.frustumCulled = false; scene.add(pts);
  const P = []; for (let i = 0; i < CAP; i++) P.push({ l: 0 });
  let pk = 0;
  function spark(x, y, z, o = {}) {
    const p = P[pk++ % CAP];
    p.x = x; p.y = y; p.z = z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.l = p.m = o.l || 0.8; p.s0 = o.s != null ? o.s : 0.06; p.s1 = o.s1 != null ? o.s1 : 0; p.g = o.g || 0; p.dr = o.dr || 0;
    const c = o.c || [1, 0.85, 0.5]; p.r = c[0]; p.gg = c[1]; p.b = c[2]; p.a = o.a != null ? o.a : 1; p.tw = o.tw || 0; p.fix = o.fix || null;
    return p;
  }
  function burst(x, y, z, n, sp, o = {}) { for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, rr = Math.sqrt(1 - u * u), v = sp * (0.35 + Math.random() * 0.65); spark(x, y, z, Object.assign({ vx: rr * Math.cos(a) * v, vy: u * v, vz: rr * Math.sin(a) * v, l: 0.6 + Math.random() * 0.7, s: 0.05 + Math.random() * 0.06, dr: 1.8 }, o)) } }
  function stepParticles(dt, t) {
    for (let i = 0; i < CAP; i++) {
      const p = P[i];
      if (p.l > 0) {
        p.l -= dt;
        if (p.fix) { const f = p.fix(t); p.x = f[0]; p.y = f[1]; p.z = f[2]; p.l = 1e6 }
        else { const d = Math.max(0, 1 - p.dr * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt }
        const k = clamp(p.l / p.m, 0, 1), tw = p.tw ? 0.6 + 0.4 * Math.sin(t * p.tw + i) : 1;
        pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z; pCol[i * 3] = p.r; pCol[i * 3 + 1] = p.gg; pCol[i * 3 + 2] = p.b;
        pSize[i] = p.fix ? p.s0 : lerp(p.s1, p.s0, k); pA[i] = (p.fix ? 1 : Math.min(1, k * 2.5)) * p.a * tw;
      } else pA[i] = 0;
    }
    pGeo.attributes.position.needsUpdate = pGeo.attributes.aCol.needsUpdate = pGeo.attributes.aSize.needsUpdate = pGeo.attributes.aA.needsUpdate = true;
  }
  // ambient: fireflies over the meadow
  const NFF = low ? 26 : 60, ffs = [];
  for (let i = 0; i < NFF; i++) { const r = rng(400 + i), b = { x: (r() - 0.5) * 16, y: 0.3 + r() * 2.2, z: -4 + (r() - 0.5) * 12, ph: r() * 9 }; ffs.push(b); spark(b.x, b.y, b.z, { l: 1, s: 0.05 + r() * 0.04, c: r() < 0.5 ? [0.85, 1, 0.55] : [1, 0.9, 0.55], tw: 2 + r() * 3, a: 0.8, fix: t => [b.x + Math.sin(t * 0.3 + b.ph) * 0.6, b.y + Math.sin(t * 0.7 + b.ph * 2) * 0.25, b.z + Math.cos(t * 0.25 + b.ph) * 0.6] }) }

  // ---------- the stairs: a spiral of golden steps around the star, up to the gate of the Heavens ----------
  // (they start before us, to the right of the pedestal, pass beside the star, then spiral up behind it)
  const DY = 0.3, path = new THREE.CatmullRomCurve3([[1.6, -0.5], [2.5, -2.1], [3.3, -3.9], [3.5, -5.9], [2.4, -7.9], [0, -9], [-2.5, -8.1], [-3.4, -5.9], [-2.5, -4.0], [-0.2, -3.3], [2.1, -4.2], [2.9, -6.2], [1.8, -8.2], [-0.4, -8.9], [-2.4, -7.8], [-3.0, -5.8], [-2.1, -4.3]].map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const PL = path.getLength(), SP = 0.74, UMAX = PL / SP;
  const stepAt = (u, out = new THREE.Vector3()) => { const p = path.getPointAt(clamp(u / UMAX, 0, 1)); return out.set(p.x, 0.15 + u * DY, p.z) };
  const stepYaw = u => { const t = path.getTangentAt(clamp(u / UMAX, 0, 1)); return Math.atan2(t.z, -t.x) };
  const stepGeo = new RoundedBoxGeometry(0.62, 0.08, 0.95, 2, 0.03); // (its length along the radius)
  const stepMat = new THREE.MeshStandardMaterial({ color: 0xf5c048, emissive: 0xff9a20, emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.35 });
  const steps = new THREE.InstancedMesh(stepGeo, stepMat, NS); steps.frustumCulled = false; scene.add(steps);
  const stepEdge = new THREE.InstancedMesh(new THREE.BoxGeometry(0.64, 0.02, 0.97), new THREE.MeshBasicMaterial({ color: 0xfffbe0, toneMapped: false }), NS); stepEdge.frustumCulled = false; scene.add(stepEdge);
  const stepState = Array.from({ length: NS }, () => ({ born: false, done: false }));
  const gate = new THREE.Group(); const gateP = stepAt(NS + 1.5); gate.position.set(gateP.x * 0.4, gateP.y + 1.4, gateP.z * 0.4 - 6 * 0.6); scene.add(gate);
  const gateGlow = addSprite(glowT, 0xffe6b0, 16, gate, 0); const gateCore = addSprite(glowT, 0xffffff, 5, gate, 0);
  const gateClouds = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(cloudCanvas(200 + i))), color: 0xffe8c8, transparent: true, opacity: 0, depthWrite: false, fog: false })); sp.position.set(Math.cos(a) * 4.5, Math.sin(a) * 0.8 - 0.4, Math.sin(a) * 4.5); sp.scale.set(9, 4.2, 1); gate.add(sp); gateClouds.push(sp) }

  // ---------- us: sleeves, hands, the wand (drawn like the game's wizard: flat colours, soft shade, ink outline) ----------
  const col = Object.assign({ robe: '#6b4cff', cuff: '#f6c453', hand: '#ffd9b8', stars: true }, opts.colors || {});
  if (!opts.colors && opts.drawWiz) { try { const [c, g] = cnv(200, 240); opts.drawWiz(g, 100, 220, 1, 0); const d = g.getImageData(100, 190, 1, 1).data; if (d[3] > 200) col.robe = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('') } catch (e) {} }
  const AW = 512, AH = 1024, HX = 256, HYc = 210, HRr = 92;
  function armCanvas(kind) { // the right arm, seen from behind: the sleeve rises from the bottom, the hand at the top
    const [c, g] = cnv(AW, AH), ink = '#1a0a2a';
    g.lineJoin = g.lineCap = 'round';
    const sl = new Path2D(); sl.moveTo(150, 318); sl.bezierCurveTo(136, 520, 92, 790, 52, 1040); sl.lineTo(486, 1040); sl.bezierCurveTo(452, 790, 388, 520, 362, 318); sl.closePath();
    const gr = g.createLinearGradient(52, 0, 486, 0); gr.addColorStop(0, shadeHex(col.robe, -0.35)); gr.addColorStop(0.6, col.robe); gr.addColorStop(1, shadeHex(col.robe, 0.15));
    g.fillStyle = gr; g.fill(sl);
    g.save(); g.clip(sl);
    if (col.stars) { g.fillStyle = '#ffe28a'; for (const [x, y, R] of [[200, 470, 17], [330, 620, 14], [170, 760, 20], [380, 880, 16], [250, 980, 18], [300, 420, 10]]) starPath(g, x, y, R) }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 10; g.beginPath(); g.moveTo(300, 360); g.bezierCurveTo(320, 600, 360, 800, 400, 1040); g.stroke(); // (a fold)
    const sh = g.createLinearGradient(0, 300, 0, 420); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 300, AW, 120); // (the shadow under the cuff)
    g.restore();
    g.strokeStyle = ink; g.lineWidth = 14; g.stroke(sl);
    // the hand, coming out of the cuff (the game's hand is a round mitten)
    const hg = g.createRadialGradient(HX - 30, HYc - 36, 10, HX, HYc, HRr * 1.1); hg.addColorStop(0, shadeHex(col.hand, 0.25)); hg.addColorStop(0.65, col.hand); hg.addColorStop(1, shadeHex(col.hand, -0.18));
    const thumb = () => { g.beginPath(); if (kind === 'fist') g.ellipse(HX - 52, HYc + 30, 54, 30, -0.35, 0, TAU); else g.ellipse(HX - 100, HYc + 14, 30, 50, -0.75, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = ink; g.lineWidth = 12; g.stroke() };
    if (kind !== 'fist') thumb();
    g.beginPath(); g.arc(HX, HYc, HRr, 0, TAU); g.fillStyle = hg; g.fill(); g.strokeStyle = ink; g.lineWidth = 13; g.stroke();
    if (kind === 'fist') { thumb(); g.strokeStyle = 'rgba(26,10,42,.55)'; g.lineWidth = 7; for (const y of [-40, -8, 24]) { g.beginPath(); g.arc(HX + 64, HYc + y, 24, -1.2, 1.2); g.stroke() } }
    else { g.strokeStyle = 'rgba(26,10,42,.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX + 6, HYc + 26, 46, 0.4, 2.2); g.stroke() }
    // the cuff, a band around the wrist (the robe's trim or the bonus robe's cuff)
    const cb = new Path2D(); cb.ellipse(HX, 318, 122, 40, 0, 0, TAU);
    const cg = g.createLinearGradient(130, 0, 380, 0); cg.addColorStop(0, shadeHex(col.cuff, -0.3)); cg.addColorStop(0.55, col.cuff); cg.addColorStop(1, shadeHex(col.cuff, 0.3));
    g.fillStyle = cg; g.fill(cb); g.strokeStyle = ink; g.lineWidth = 12; g.stroke(cb);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(HX - 20, 306, 70, 9, -0.05, 0, TAU); g.fill();
    return c;
  }
  // our chest, at the bottom of the view: the top of the robe (the stars leave from here)
  const chestTex = (() => { const [c, g] = cnv(1024, 256), ink = '#1a0a2a';
    const pth = new Path2D(); pth.moveTo(0, 256); pth.lineTo(0, 120); pth.bezierCurveTo(260, 40, 764, 40, 1024, 120); pth.lineTo(1024, 256); pth.closePath();
    const gr = g.createLinearGradient(0, 40, 0, 256); gr.addColorStop(0, shadeHex(col.robe, 0.12)); gr.addColorStop(0.5, col.robe); gr.addColorStop(1, shadeHex(col.robe, -0.4)); g.fillStyle = gr; g.fill(pth);
    g.save(); g.clip(pth); if (col.stars) { g.fillStyle = '#ffe28a'; for (const [x, y, R] of [[300, 140, 16], [520, 110, 13], [720, 150, 17], [430, 210, 12], [640, 220, 14]]) starPath(g, x, y, R) }
    const bg = g.createLinearGradient(0, 0, 1024, 0); bg.addColorStop(0, 'rgba(0,0,0,.45)'); bg.addColorStop(0.3, 'rgba(0,0,0,0)'); bg.addColorStop(0.7, 'rgba(0,0,0,0)'); bg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 256); g.restore();
    g.lineWidth = 12; g.strokeStyle = ink; g.beginPath(); g.moveTo(0, 120); g.bezierCurveTo(260, 40, 764, 40, 1024, 120); g.stroke();
    return keep(tex(c)) })();
  const chestCard = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.25), new THREE.MeshBasicMaterial({ map: chestTex, transparent: true, alphaTest: 0.04, toneMapped: false }));
  chestCard.renderOrder = 2; camera.add(chestCard);
  const armTex = { open: keep(tex(armCanvas('open'))), fist: keep(tex(armCanvas('fist'))) };
  const ACW = 0.15, ACH = ACW * AH / AW;
  function arm(side) {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); camera.add(g);
    const geo = new THREE.PlaneGeometry(ACW, ACH); if (side < 0) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)) } // (the left arm: the right one, mirrored)
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: armTex.open, transparent: true, alphaTest: 0.04, toneMapped: false, depthWrite: true }));
    m.position.y = -(0.5 - HYc / AH) * ACH; m.position.x = side * 0; m.renderOrder = 3; tilt.add(m);
    g.userData = { tilt, m, side }; return g;
  }
  const armR = arm(1), armL = arm(-1);
  // the wand: the game's own drawing (paintWand), on a card held in the right hand
  const WC = 640, WH = 256, WK = 12.5, wandLen = 0.2;
  const [wc, wg] = cnv(WC, WH);
  const paintWandCard = t => { wg.clearRect(0, 0, WC, WH); wg.save(); wg.translate(30, WH / 2); wg.scale(WK, WK); try { if (opts.drawWand) opts.drawWand(wg, t); else defaultWand(wg) } catch (e) { defaultWand(wg) } wg.restore() };
  paintWandCard(0);
  const wandT = keep(tex(wc)); const wandW = wandLen * WC / (44 * WK), wandH = wandW * WH / WC;
  const wand = new THREE.Group(); camera.add(wand);
  const wandM = new THREE.Mesh(new THREE.PlaneGeometry(wandW, wandH), new THREE.MeshBasicMaterial({ map: wandT, transparent: true, alphaTest: 0.02, depthWrite: true, toneMapped: false, side: THREE.DoubleSide }));
  wandM.position.x = wandW / 2 - 30 / WC * wandW; wandM.renderOrder = 2; wand.add(wandM);
  const wandColC = new THREE.Color(opts.wandCol || '#ffd76e');
  const tipGlow = addSprite(glowT, wandColC, 0.08, wand, 0.6); tipGlow.position.set(wandLen * 0.98, 0, 0.004);
  const chestGlow = addSprite(glowT, 0xffc860, 0.5, camera, 0); chestGlow.position.set(0, -0.3, -0.5);

  // ---------- the grimoire (the opening's book), held in our hands ----------
  const BW = 3.0, BD = 4.0, HALF = 0.24, COV = 0.07, BS = 0.105;
  const BG = new THREE.Group(); camera.add(BG); BG.visible = false; BG.scale.setScalar(BS);
  const book = new THREE.Group(); BG.add(book);
  const cov = coverTexture(); keep(cov.map); keep(cov.normalMap);
  const leatherBack = leatherMaps('#241c54', 22);
  const mCover = new THREE.MeshStandardMaterial({ map: cov.map, normalMap: cov.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.62, metalness: 0.05, emissive: 0x1a1040, emissiveIntensity: 0.4 });
  const mLeather = new THREE.MeshStandardMaterial({ map: keep(tex(leatherBack.c, [3, 3])), normalMap: keep(tex(leatherBack.n, [3, 3], false)), roughness: 0.66, emissive: 0x120a30, emissiveIntensity: 0.4 });
  const [edgeC, edgeG] = cnv(64, 256); edgeG.fillStyle = '#e8d7b0'; edgeG.fillRect(0, 0, 64, 256); for (let i = 0; i < 256; i += 3) { edgeG.fillStyle = `rgba(120,90,40,${0.15 + (i % 7) * 0.03})`; edgeG.fillRect(0, i, 64, 1) }
  const mEdge = new THREE.MeshStandardMaterial({ map: keep(tex(edgeC)), color: 0xf4d88a, metalness: 0.45, roughness: 0.42, emissive: 0x3a2a10, emissiveIntensity: 0.5 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xd8a83a, metalness: 1, roughness: 0.28, emissive: 0x3a2808, emissiveIntensity: 0.5 });
  const right = new THREE.Group(); book.add(right);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m };
  right.add(at(new THREE.Mesh(new RoundedBoxGeometry(BW + 0.12, COV, BD + 0.16, 3, 0.03), mLeather), BW / 2, COV / 2, 0));
  right.add(at(new THREE.Mesh(new THREE.BoxGeometry(BW - 0.06, HALF, BD - 0.08), mEdge), BW / 2 - 0.01, COV + HALF / 2, 0));
  const HY = COV + HALF, left = new THREE.Group(); left.position.y = HY; book.add(left);
  left.add(at(new THREE.Mesh(new RoundedBoxGeometry(BW + 0.12, COV, BD + 0.16, 3, 0.03), [mLeather, mLeather, mCover, mLeather, mLeather, mLeather]), BW / 2, HALF + COV / 2, 0));
  left.add(at(new THREE.Mesh(new THREE.BoxGeometry(BW - 0.06, HALF, BD - 0.08), mEdge), BW / 2 - 0.01, HALF / 2, 0));
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(HALF + COV, HALF + COV, BD + 0.16, 20, 1, false, Math.PI, Math.PI), mLeather); spine.rotation.x = Math.PI / 2; spine.position.set(0, COV + HALF, 0); book.add(spine);
  const corners = []; for (const sz of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, COV + 0.012, 0.3), mGold); k.position.set(BW + 0.06 - 0.15, HALF + COV / 2 + 0.002, sz * (BD / 2 + 0.08 - 0.15)); left.add(k); corners.push(k) }
  const pageGeo = (w, flip) => { const g = new THREE.PlaneGeometry(w, BD - 0.14, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x + w / 2) / w, d = flip ? u : 1 - u; p.setZ(i, 0.09 * Math.pow(d, 3)) } g.computeVertexNormals(); return g };
  const lpC = leftSpread(opts.drawWiz), rpC = rightSpread(), lpT = keep(tex(lpC)), rpT = keep(tex(rpC)); lpT.center.set(0.5, 0.5); lpT.rotation = Math.PI;
  fontsReady && fontsReady.then && fontsReady.then(() => { try { lpC.getContext('2d').drawImage(leftSpread(opts.drawWiz), 0, 0); lpT.needsUpdate = true; rpC.getContext('2d').drawImage(rightSpread(), 0, 0); rpT.needsUpdate = true } catch (e) {} });
  const pageMat = m => new THREE.MeshLambertMaterial({ map: m, color: 0xf6ead6, emissive: 0xfff2dc, emissiveMap: m, emissiveIntensity: 0.5 });
  const pmL = pageMat(lpT), pmR = pageMat(rpT);
  const faceR = new THREE.Mesh(pageGeo(BW - 0.08, false), pmR); faceR.rotation.x = -Math.PI / 2; faceR.position.set(BW / 2 - 0.02, COV + HALF + 0.002, 0); right.add(faceR);
  const faceL = new THREE.Mesh(pageGeo(BW - 0.08, true), pmL); faceL.rotation.set(Math.PI / 2, 0, 0); faceL.position.set(BW / 2 - 0.02, -0.002, 0); left.add(faceL);
  const ribbonM = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 1.6), new THREE.MeshStandardMaterial({ color: 0x6a2ad0, roughness: 0.32, side: THREE.DoubleSide, emissive: 0x200840, emissiveIntensity: 0.4 })); ribbonM.rotation.x = -Math.PI / 2; ribbonM.position.set(0.14, COV + HALF + 0.012, BD / 2 + 0.3); right.add(ribbonM);
  let bookOpen = 0;
  function setBook(op) {
    bookOpen = op; left.rotation.z = op * Math.PI; left.position.y = HY + Math.sin(op * Math.PI) * 0.25;
    for (const k of corners) k.visible = op < 0.5;
    spine.position.y = lerp(HY, -0.02, op); spine.scale.set(lerp(1, 0.4, op), 1, lerp(1, 0.25, op));
    book.position.x = lerp(-BW / 2, 0, op); ribbonM.visible = op > 0.6;
  }
  setBook(0);

  // ---------- size and framing (wide screens, phones held upright) ----------
  const view = { tanV: 0.47, tanH: 0.8, port: false, W: 1, H: 1 };
  function resize() {
    const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; view.W = w; view.H = h;
    view.port = camera.aspect < 0.9;
    // (upright, the view widens a little and the hands come in: the star and the book must fit across)
    const vf = camera.aspect >= 1.2 ? 50 : camera.aspect >= 0.9 ? 56 : Math.min(76, 2 * Math.atan(Math.tan(26 * Math.PI / 180) / camera.aspect) * 180 / Math.PI);
    camera.fov = vf; camera.updateProjectionMatrix();
    view.tanV = Math.tan(vf * Math.PI / 360); view.tanH = view.tanV * camera.aspect;
    pU.uScale.value = renderer.domElement.height / (2 * view.tanV);
  }
  resize(); addEventListener('resize', resize);

  // ---------- the timeline ----------
  // offering: the launches speed up; the more stars, the faster
  const L0 = 0.3, span = clamp(0.24 * M, 1.2, 2.7), launches = [];
  { let acc = 0; const w = []; for (let i = 0; i < M; i++) { const k = i / Math.max(1, M - 1); w.push(lerp(0.75, 0.25, Math.pow(k, 0.7))) } const sum = w.reduce((a, b) => a + b, 0) - w[w.length - 1]; for (let i = 0; i < M; i++) { launches.push(L0 + acc / Math.max(1e-6, sum) * span); acc += w[i] } }
  const flyDur = i => lerp(0.85, 0.6, i / Math.max(1, M - 1));
  const TF = launches[M - 1] + flyDur(M - 1) + 0.3; // the star is full: it ignites
  const TS = TF + 0.65, STAG = 0.036, SFLY = 0.45, TSE = TS + (NS - 1) * STAG + SFLY; // the stairs
  const TB = TSE - 0.1; // the book: up (0.7, it opens as it comes), look (2.0), it closes as we look up again
  const B1 = TB + 0.45, B2 = B1 + 0.5, B3 = B2 + 2.2, B4 = B3 + 0.45, B5 = B4 + 0.5;
  const TG = B3 + 0.35, TC = TG + 0.75, TEND = TC + (RM ? 1.0 : 2.0); // the grip of the wand; the climb (reduced motion: a cross-fade)
  const flyers = [];
  for (let i = 0; i < M; i++) { const r = rng(900 + i * 7), side = i % 2 ? 1 : -1; flyers.push({ t0: launches[i], d: flyDur(i), lat: side * (0.7 + r() * 1.6), up: 1.1 + r() * 1.6, fw: r(), off: [(r() - 0.5) * 0.5, (r() - 0.5) * 0.5], sp: null, launched: false, arrived: false, last: null }) }
  const fsT = keep(tex(starCanvas(128)));
  const fsMat = new THREE.SpriteMaterial({ map: fsT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  let chestK = 0, arrived = 0, fillShown = 0, pulse = 0, shownN = -1, lastChime = -1;

  // ---------- skip ----------
  let T = 0, last = performance.now(), finished = false, raf = 0, manual = false, tm = 0, began = performance.now();
  function finish(how) {
    if (finished) return; finished = true;
    ev(how === 'skip' ? 'skip' : 'end');
    resolve(how); // (the game takes over at once, under the overlay, which fades away)
    ov.style.transition = 'opacity .9s'; ov.style.opacity = '0'; ov.style.pointerEvents = 'none';
    setTimeout(cleanup, 950);
  }
  function cleanup() {
    cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { for (const k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose() }) });
    disposables.forEach(d => d.dispose && d.dispose()); renderer.dispose(); try { renderer.forceContextLoss() } catch (e) {}
    ov.remove(); css.remove();
  }
  const trySkip = e => { if (e) { e.preventDefault(); e.stopPropagation() } if (performance.now() - began > 450) finish('skip') };
  skip.addEventListener('click', trySkip); ov.addEventListener('pointerdown', e => { if (e.target !== skip) trySkip(e) });
  const onKey = e => { if (['Escape', 'Enter', ' ', 'Spacebar'].includes(e.key)) { trySkip(e) } else e.stopPropagation() };
  addEventListener('keydown', onKey, true);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!finished) { finished = true; try { cleanup() } catch (e2) { ov.remove(); css.remove() } resolve('nogl') } });

  // ---------- one frame ----------
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), E3 = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), SC = new THREE.Vector3();
  const starW = new THREE.Vector3(SX, SY, SZ);
  const chestLocal = new THREE.Vector3(), chestW = new THREE.Vector3();
  // where things sit on the screen: x, y in -1..1 of the view at depth d (camera space)
  const scr = (nx, ny, d, out = new THREE.Vector3()) => out.set(nx * view.tanH * d, ny * view.tanV * d, -d);
  // an arm: its hand at w (camera space); ang: the sleeve's lean on the screen; kind: open hand or fist on the wand
  const TINT = new THREE.Color(), TC2 = new THREE.Color();
  function placeArm(a, w, ang, kind, sq = 1) {
    a.position.copy(w); a.rotation.set(0, 0, ang); a.userData.tilt.rotation.x = -0.55;
    const m = a.userData.m; if (m.material.map !== armTex[kind]) { m.material.map = armTex[kind]; m.material.needsUpdate = true }
    a.userData.tilt.scale.set(sq, 2 - sq, 1); m.material.color.copy(TINT);
  }
  const pose = { R: new THREE.Vector3(), L: new THREE.Vector3() };

  function step(dt, t) {
    T += dt;
    skyU.uTime.value = t; seaU.uTime.value = t; starU.uTime.value = t;
    // ---- fade in ----
    if (T > 0 && ov.style.opacity !== '1' && !finished) { ov.style.opacity = '1'; ev('start') }
    // ---- the counter ----
    const cntOn = T > 0.15 && T < TS + 0.3;
    cnt.style.opacity = cntOn ? '1' : '0';
    const nNow = Math.round(arrived / M * NST);
    if (nNow !== shownN) { shownN = nNow; cnt.textContent = '★ ' + nNow + ' / ' + NST; if (nNow > 0) { cnt.classList.add('pop'); setTimeout(() => cnt.classList.remove('pop'), 120) } }
    // ---- the flyers ----
    camera.updateMatrixWorld(true);
    chestLocal.copy(scr(0, -0.84, 0.36));
    { const d = 0.36, w = view.tanH * d * 1.25; chestCard.scale.set(w, w, 1); chestCard.position.set(0, -0.8 * view.tanV * d - 0.324 * w * 0.25, -d); chestCard.rotation.x = -0.2; chestCard.visible = !BG.visible; chestCard.material.color.copy(TINT) } chestW.copy(chestLocal).applyMatrix4(camera.matrixWorld);
    let launchingNow = 0;
    for (let i = 0; i < M; i++) {
      const f = flyers[i]; if (T < f.t0 || f.arrived) continue;
      if (!f.launched) {
        f.launched = true; f.p2 = starW.clone().add(V.set(f.off[0], f.off[1], 0.15)); f.p0 = RM ? f.p2.clone().add(V.set(f.lat * 0.5, -0.4 - f.fw * 0.5, 0.6)) : chestW.clone();
        camera.getWorldDirection(V); const rightV = V2.crossVectors(V, UP).normalize();
        f.p1 = RM ? f.p0.clone().lerp(f.p2, 0.5) : f.p0.clone().lerp(f.p2, 0.22 + f.fw * 0.15).addScaledVector(rightV, f.lat * 1.5).add(V3.set(0, f.up + 0.3, 0));
        f.sp = new THREE.Sprite(fsMat); f.sp.scale.set(0.26, 0.26, 1); scene.add(f.sp); f.last = f.p0.clone();
        pulse = Math.max(pulse, 0.6); chestK = 1; ev('chest', { i, of: M });
        burst(f.p0.x, f.p0.y, f.p0.z, low ? 3 : 6, 0.25, { c: [1, 0.85, 0.5], l: 0.4, s: 0.008 });
      }
      const k = clamp((T - f.t0) / f.d, 0, 1), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const u = 1 - e; V.set(0, 0, 0).addScaledVector(f.p0, u * u).addScaledVector(f.p1, 2 * u * e).addScaledVector(f.p2, e * e);
      f.sp.position.copy(V); const s = 0.26 * (0.8 + 0.25 * Math.sin(t * 12 + i)) * (1 - 0.45 * e) * (RM ? 1 : 0.35 + 0.65 * clamp(e * 4, 0, 1)) * (RM ? Math.sin(k * Math.PI) * 1.2 + 0.05 : 1); f.sp.scale.set(s, s, 1); f.sp.material.rotation = t * 3;
      // its trail: sparkles along the way it went
      const n = RM ? 0 : low ? 2 : 4; camera.getWorldPosition(V3); const nearK = clamp(V.distanceTo(V3) / 3.5, 0.12, 1); for (let j = 0; j < n; j++) { const q = (j + 1) / n; spark(lerp(f.last.x, V.x, q) + (Math.random() - 0.5) * 0.03, lerp(f.last.y, V.y, q) + (Math.random() - 0.5) * 0.03, lerp(f.last.z, V.z, q), { l: 0.4 + Math.random() * 0.35, s: 0.045 * nearK, s1: 0.005 * nearK, a: 0.75, c: Math.random() < 0.3 ? [1, 0.95, 0.8] : [1, 0.62, 0.22], dr: 2, vy: 0.1 }) }
      f.last.copy(V); if (k < 0.25) launchingNow = 1;
      if (k >= 1) {
        f.arrived = true; scene.remove(f.sp); arrived++; pulse = 1;
        burst(f.p2.x, f.p2.y, f.p2.z, low ? 6 : 12, 1.3, { c: [1, 0.85, 0.5], s: 0.045, a: 0.8 });
        if (T - lastChime > 0.07 || arrived === M) { lastChime = T; ev('chime', { i: arrived - 1, of: M, k: arrived / M }) }
      }
    }
    pulse = Math.max(0, pulse - dt * 3);
    chestGlow.material.opacity = (T > L0 - 0.3 && T < TF ? 0.45 + chestK * 0.5 + 0.08 * Math.sin(t * 9) : 0) * (1 - seg(T, TF - 0.5, TF));
    chestGlow.scale.set(0.2 + chestK * 0.12, 0.07 + chestK * 0.05, 1); chestGlow.position.copy(chestLocal); chestGlow.position.y -= 0.012; chestGlow.position.z += 0.02; chestGlow.renderOrder = 4; chestK = Math.max(0, chestK - dt * 4);
    handL.intensity = (T > L0 && T < TF ? 0.9 + launchingNow * 1.2 : 0) + (T > TG && T < TC ? 1.6 * Math.sin(seg(T, TG, TC) * Math.PI) : 0);
    // ---- the big star: fills, then ignites ----
    fillShown += (arrived / M - fillShown) * Math.min(1, dt * 5);
    const ig = seg(T, TF, TF + 0.5), igOn = T >= TF;
    starU.uFill.value = fillShown; starU.uIgnite.value = ig; starU.uPulse.value = pulse * 0.6;
    if (igOn && !step.ignited) { step.ignited = 1; ev('full'); burst(SX, SY, SZ, RM ? 30 : low ? 90 : 220, RM ? 1.2 : 5.5, { c: [1, 0.88, 0.5], l: 1.6, s: 0.09, dr: 1.3, g: 0.4 }); if (!RM) { flashEl.style.transition = 'none'; flashEl.style.opacity = '0.6' } requestAnimationFrame(() => { flashEl.style.transition = 'opacity 1.1s ease-out'; flashEl.style.opacity = '0' }) }
    const bob = Math.sin(t * 1.6) * 0.05;
    bigStar.position.y = SY + bob + pulse * 0.03; const ss = 1 + pulse * 0.06 + ig * 0.08 + Math.sin(seg(T, TF, TF + 0.6) * Math.PI) * 0.18; bigStar.scale.setScalar(ss);
    starMesh.rotation.y = RM ? 0 : Math.sin(t * 0.7) * 0.16;
    halo0.material.opacity = 0.22 * (1 - fillShown) + 0.04 * Math.sin(t * 2);
    haloW.material.opacity = fillShown * 0.45 + ig * 0.25 + pulse * 0.2; haloW.scale.setScalar(3.4 + fillShown * 1.4 + ig * 2);
    haloB.material.opacity = ig * (0.2 + 0.05 * Math.sin(t * 2.4)); haloB.scale.setScalar(7 + ig * 4);
    haloC.material.opacity = Math.max(pulse * 0.6, ig * 0.55); haloC.scale.setScalar(1.6 + ig * 1.2);
    const fl = igOn ? Math.exp(-(T - TF) * 1.8) * (RM ? 0.3 : 1) : 0;
    flare.material.opacity = fl * 0.9 + ig * 0.22; flare.scale.setScalar(5 + fl * 12 + Math.sin(t * 3) * 0.3); flare.material.rotation = igOn ? (T - TF) * 0.08 : 0;
    const sh = igOn && !RM ? clamp((T - TF) / 1.3, 0, 1) : 0; shock.material.opacity = sh > 0 && sh < 1 ? (1 - sh) * 0.9 : 0; shock.scale.setScalar(1 + easeOut(sh) * 26);
    groundRing.material.opacity = sh > 0 && sh < 1 ? (1 - sh) * 0.8 : 0; groundRing.scale.setScalar(0.5 + easeOut(sh) * 22);
    rays.children.forEach((m, i) => { const k = seg(T, TF + 0.05, TF + 0.9); m.material.opacity = k * (0.13 + 0.09 * Math.sin(t * 1.7 + i * 1.3)) * (1 - 0.5 * seg(T, TF + 2, TF + 4)); m.scale.set(1, k * m.userData.len * (1 + 0.1 * Math.sin(t * 2 + i)), 1) });
    rays.rotation.z = t * 0.06; rays.quaternion.copy(camera.getWorldQuaternion(Q)).multiply(new THREE.Quaternion().setFromAxisAngle(V.set(0, 0, 1), t * 0.06)); rays.quaternion.premultiply(bigStar.getWorldQuaternion(new THREE.Quaternion()).invert());
    starL.intensity = 0.5 + fillShown * 1.1 + pulse * 0.4 + ig * 3.5 + fl * 8; starL.distance = 16 + ig * 20;
    pool.material.opacity = fillShown * 0.12 + ig * 0.22; pool.scale.setScalar(1 + ig * 0.6);
    skyU.uWarm.value = ig * 0.6 + fillShown * 0.08;
    hemi.intensity = 1.15 + ig * 0.35;
    // ---- the stairs ----
    for (let i = 0; i < NS; i++) {
      const s0 = TS + i * STAG, k = clamp((T - s0) / SFLY, 0, 1), st = stepState[i];
      if (k <= 0) { M4.makeScale(0, 0, 0); steps.setMatrixAt(i, M4); stepEdge.setMatrixAt(i, M4); continue }
      const tgt = stepAt(i, V2), a = stepYaw(i), e = easeOut(k);
      V3.copy(tgt).sub(starW).normalize(); V.copy(starW).addScaledVector(V3, 1.45); if (RM) V.copy(tgt); V.lerp(tgt, e); V.y += RM ? 0 : Math.sin(e * Math.PI) * 0.6;
      E3.set(0, a + (RM ? 0 : (1 - e) * 2.5), RM ? 0 : (1 - e) * 1.2); Q.setFromEuler(E3); let sc = RM ? easeOut(k) : back(k); camera.getWorldPosition(V3); const dc = V.distanceTo(V3); sc *= clamp((dc - 0.7) / 0.6, 0, 1); SC.set(sc, sc, sc);
      M4.compose(V, Q, SC); steps.setMatrixAt(i, M4); V3.copy(V); V3.y += 0.04 * sc; M4.compose(V3, Q, SC); stepEdge.setMatrixAt(i, M4);
      if (!st.born) { st.born = true; if (i % 3 === 0) ev('step', { i, of: NS }) }
      if (k < 1) spark(V.x + (Math.random() - 0.5) * 0.3, V.y, V.z + (Math.random() - 0.5) * 0.3, { l: 0.5, s: 0.07, s1: 0, c: [1, 0.85, 0.45], vy: 0.3 });
      if (k >= 1 && !st.done) { st.done = true; burst(tgt.x, tgt.y + 0.05, tgt.z, low ? 4 : 9, 1.0, { c: [1, 0.92, 0.6], s: 0.05, l: 0.5 }); const tg2 = tgt.clone(); spark(tg2.x, tg2.y, tg2.z, { l: 1, s: 0.7, c: [0.6, 0.4, 0.15], a: 0.45, fix: () => [tg2.x, tg2.y - 0.02, tg2.z] }) }
    }
    steps.instanceMatrix.needsUpdate = true; stepEdge.instanceMatrix.needsUpdate = true;
    const gk = seg(T, TS + NS * STAG * 0.7, TSE + 0.6);
    gateGlow.material.opacity = gk * (0.55 + 0.1 * Math.sin(t * 2)); gateCore.material.opacity = gk * 0.8; gateClouds.forEach((c, i) => { c.material.opacity = gk * 0.7; c.position.x = Math.cos(i / 8 * TAU + t * 0.05) * 4.5; c.position.z = Math.sin(i / 8 * TAU + t * 0.05) * 4.5 });
    ttl.style.opacity = '0'; // (the 2D climb shows « Le Chemin des Cieux »: once is enough)
    if (T > TS + 0.7 && !step.ttl) { step.ttl = 1; ev('stairs') }

    // ---- the camera: breathing, looking up the stairs, down to the book, then the turn and the climb ----
    const br = RM ? 0 : Math.sin(t * 1.55), br2 = RM ? 0 : Math.sin(t * 0.6);
    let pitch = 0.16, yaw = 0, rx = 0, rz = 1.2, ry = 0;
    pitch += (RM ? 0 : 1) * seg(T, TS + 0.3, TS + 2.0) * 0.42 * (1 - seg(T, TSE - 0.2, TB + 0.4)); // (up the spiral to the gate)
    yaw += (RM ? 0 : 1) * seg(T, TS + 0.3, TS + 2.0) * 0.12 * (1 - seg(T, TSE - 0.2, TB + 0.4));
    const lookDown = seg(T, TB, TB + 0.7) * (1 - seg(T, B3 + 0.1, B5));
    pitch = lerp(pitch, RM ? pitch : -0.62, lookDown);
    // the turn to the stairs and the climb along them
    const s0p = stepAt(0);
    const walk = RM ? 0 : seg(T, TC, TC + 0.8), climbU = RM ? 0 : clamp((T - TC - 0.8) / 1.2, 0, 1) * 3.4;
    if (T > TC - 0.4 && !RM) {
      // we look a few steps ahead, up the spiral
      const uu = climbU > 0 ? climbU : -1 + walk, la = stepAt(uu + 4.2, V3); la.y += 1.25;
      const ex = lerp(0, s0p.x, easeOut(walk)), ez = lerp(1.2, s0p.z, easeOut(walk)), ey = (climbU > 0 ? stepAt(climbU).y - 0.12 : 0) + 1.58;
      const dx = la.x - (climbU > 0 ? stepAt(climbU).x : ex), dz = la.z - (climbU > 0 ? stepAt(climbU).z : ez), dy = la.y - ey;
      const aim = seg(T, TC - 0.4, TC + 0.6); yaw = lerp(yaw, Math.atan2(-dx, -dz), aim); pitch = lerp(pitch, clamp(Math.atan2(dy, Math.hypot(dx, dz)), -0.2, 0.55), aim);
      const w2 = easeOut(walk); rx = lerp(0, s0p.x, w2); rz = lerp(1.2, s0p.z, w2); ry = lerp(0, s0p.y - 0.12, seg(walk, 0.7, 1));
      if (climbU > 0) { const p = stepAt(climbU); rx = p.x; rz = p.z; ry = p.y - 0.12 }
    }
    const walking = (walk > 0 && walk < 1) || climbU > 0, stepPh = walking ? (walk * 2.4 + climbU) * Math.PI : 0;
    const bobY = walking ? Math.abs(Math.sin(stepPh)) * 0.055 : 0, bobR = walking ? Math.sin(stepPh) * 0.012 : 0;
    rig.position.set(rx, ry, rz);
    camera.position.set(0, 1.58 + br * 0.008 + bobY, 0);
    camera.rotation.set(pitch + br * 0.006 + br2 * 0.004, yaw + (RM ? 0 : Math.sin(t * 0.43) * 0.006), br2 * 0.004 + bobR);
    // ---- the book ----
    const bUp = seg(T, TB, TB + 0.7) * (1 - seg(T, B3 + 0.2, B5)), bOp = seg(T, B1, B2) * (1 - seg(T, B3, B4));
    BG.visible = bUp > 0.001;
    if (BG.visible) {
      if (bOp > 0 && !step.bopen) { step.bopen = 1; ev('open'); }
      if (T > B3 && !step.bclose) { step.bclose = 1; ev('close') }
      if (T > TB && !step.bbook) { step.bbook = 1; ev('book') }
      setBook(bOp);
      // fits across the view: the open spread is 2·BW·BS wide
      const spreadW = (BW * 2 + 0.3) * BS, d = Math.max(0.5, spreadW / 2 / (view.tanH * 0.9));
      const sway = Math.sin(t * 1.2) * 0.004;
      BG.position.copy(scr(0, lerp(-1.9, -0.02, easeOut(bUp)), d)); BG.position.y += sway; BG.position.z -= (1 - bUp) * 0.1;
      BG.rotation.set(Math.PI / 2 - 0.2 + (1 - bUp) * 0.6, 0, Math.sin(t * 0.9) * 0.01);
      bookL.intensity = bUp * (1.8 + 0.3 * Math.sin(t * 2.2)); bookL.distance = d * 3;
      pmL.emissiveIntensity = pmR.emissiveIntensity = 0.5 + bOp * (0.12 + 0.05 * Math.sin(t * 1.4));
      // sparkles over the open pages (a little magic of the drawings)
      if (bOp > 0.6 && Math.random() < (low ? 0.25 : 0.6)) { BG.updateMatrixWorld(true); const lx = (Math.random() - 0.5) * BW * 1.8, lz = (Math.random() - 0.5) * BD * 0.8; V.set(lx, HY + 0.1, lz); book.localToWorld(V); spark(V.x, V.y, V.z, { l: 0.9, s: 0.012, s1: 0, c: [[1, 0.8, 0.4], [1, 0.6, 0.8], [0.6, 0.8, 1]][Math.floor(Math.random() * 3)], vy: 0.06, dr: 0.5 }) }
      if (bOp > 0.02 && bOp < 0.98 && !step.bsp) { step.bsp = 1; BG.updateMatrixWorld(true); for (let i = 0; i < (low ? 10 : 24); i++) { V.set((Math.random() - 0.5) * BW * 1.6, HY + 0.2, (Math.random() - 0.5) * BD * 0.8); book.localToWorld(V); spark(V.x, V.y, V.z, { l: 1.1, s: 0.014, s1: 0, c: [1, 0.85, 0.5], vy: 0.08 + Math.random() * 0.08, vx: (Math.random() - 0.5) * 0.06, dr: 0.8 }) } }
    } else bookL.intensity = 0;
    // ---- the hands ----
    const dH = 0.5, port = view.port, pk = port ? 1.12 : 1;
    // offering: the left hand open, a little forward; the right one holds the wand, its tip up
    const offerK = seg(T, 0.2, 1.0) * (1 - seg(T, TF + 0.6, TF + 1.6));
    const kick = launchingNow ? 0.015 : 0;
    scr(0.5 * pk, -0.8, dH, pose.R).lerp(scr(0.42 * pk, -0.64 + kick, dH, V), offerK);
    scr(-0.52 * pk, -0.84, dH, pose.L).lerp(scr(-0.34 * pk, -0.6 + kick, dH, V), offerK);
    let angR = lerp(0.5, 0.36, offerK), angL = lerp(-0.5, -0.3, offerK), wandA = lerp(1.0, 1.22, offerK), sq = 1;
    // the ignition: the left hand shields the eyes a moment, then comes down
    const shield = Math.sin(seg(T, TF - 0.1, TF + 1.5) * Math.PI); pose.L.lerp(scr(-0.2, -0.32, dH, V), shield * 0.55); angL = lerp(angL, -0.12, shield * 0.6);
    // the book: held at its lower corners
    if (BG.visible) {
      BG.updateMatrixWorld(true);
      // (in the book's frame: both hands on the lower page edges, the thumbs on the paper)
      const ex = (BW / 2) * (1 + bOp) - 0.6 - 0.05 * bOp, ty = HY + COV + 0.05, hz = BD / 2 - 0.55 - 0.25 * bOp;
      V.set(-ex, ty, hz); BG.localToWorld(V); camera.worldToLocal(V);
      V2.set(ex, ty, hz); BG.localToWorld(V2); camera.worldToLocal(V2);
      const dh = Math.min(dH, BG.position.length() - 0.07); V.multiplyScalar(dh / -V.z); V2.multiplyScalar(dh / -V2.z); // (on the book's corner, a little before it)
      const hk = seg(T, TB, TB + 0.5) * (1 - seg(T, B3 + 0.2, B5));
      pose.L.lerp(V, hk); pose.R.lerp(V2, hk); angL = lerp(angL, -0.42, hk); angR = lerp(angR, 0.42, hk); wandA = lerp(wandA, 0.8, hk);
    }
    // the grip: the wand comes up before us, the hand closes on it
    const gk2 = seg(T, TG, TG + 0.7) * (1 - 0.4 * seg(T, TC + 0.2, TC + 1.1));
    pose.R.lerp(scr(0.24 * pk, -0.36, dH, V), gk2); wandA = lerp(wandA, 1.46, gk2); angR = lerp(angR, 0.16, gk2);
    if (T > TG + 0.42 && T < TG + 0.72) sq = 1 - Math.sin((T - TG - 0.42) / 0.3 * Math.PI) * 0.08;
    if (T > TG + 0.5 && !step.grip) { step.grip = 1; ev('grip'); wand.updateMatrixWorld(true); V.set(wandLen, 0, 0); wand.localToWorld(V); burst(V.x, V.y, V.z, low ? 14 : 30, 0.5, { c: hexRgb(wandColC), s: 0.012, l: 0.9, dr: 2.5 }) }
    // walking: the arms swing
    if (walking) { const sw = Math.sin(stepPh); pose.R.y += sw * 0.01; pose.L.y -= sw * 0.01; pose.L.lerp(scr(-0.56 * pk, -0.84, dH, V), 0.5) }
    if (T > TC + 0.6 && Math.floor((walk * 2.4 + climbU)) !== step.lastStep) { step.lastStep = Math.floor((walk * 2.4 + climbU)); ev(climbU > 0 ? 'climb' : 'walk') }
    // their light: the night's, then the star's warmth
    TINT.setRGB(0.8, 0.82, 0.95).lerp(TC2.setRGB(1, 0.95, 0.86), clamp(fillShown * 0.5 + ig + chestK * 0.6 * (T < TF ? 1 : 0), 0, 1)); if (BG.visible) TINT.lerp(TC2.setRGB(1, 0.96, 0.9), bUp);
    placeArm(armR, pose.R, angR, 'fist', sq); placeArm(armL, pose.L, angL, 'open');
    wand.position.copy(pose.R); wand.position.z -= 0.004; wand.rotation.set(0, 0, wandA); wandM.material.color.copy(TINT);
    tipGlow.material.opacity = 0.45 + 0.2 * Math.sin(t * 5) + (T > TG && T < TG + 1.2 ? Math.sin(seg(T, TG + 0.4, TG + 1.2) * Math.PI) * 0.8 : 0); tipGlow.scale.setScalar(0.07 + gk2 * 0.04);
    if (Math.random() < 0.18) { wand.updateMatrixWorld(true); V.set(wandLen, 0, 0); wand.localToWorld(V); spark(V.x, V.y, V.z, { l: 0.6, s: 0.006, s1: 0, c: hexRgb(wandColC), vy: 0.04, vx: (Math.random() - 0.5) * 0.03, dr: 1 }) }
    if (opts.drawWand && Math.floor(t * 12) !== step.wandF) { step.wandF = Math.floor(t * 12); paintWandCard(t); wandT.needsUpdate = true }
    // ---- the end: the light of the Heavens fills everything ----
    const fe = seg(T, RM ? TC : TC + 1.1, TEND - 0.05); fadeEl.style.opacity = String(fe);
    if (T >= TEND) finish('end');
    stepParticles(dt, t);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual) return;
    try { step(dt, now / 1000); renderer.render(scene, camera) } catch (e) { console.error('[offer]', e); if (!finished) { finished = true; cancelAnimationFrame(raf); try { cleanup() } catch (e2) {} resolve('nogl') } }
  }
  raf = requestAnimationFrame(frame);
  if (opts.debug) Object.assign(opts.debug, {
    manual: () => { manual = true; tm = performance.now() / 1000 },
    advance: (sec, st = 1 / 30, noDraw) => { for (let a = 0; a < sec - 1e-6; a += st) { tm += st; step(st, tm) } if (!noDraw) renderer.render(scene, camera) },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height, T }),
    times: () => ({ TF, TS, TSE, TB, B1, B2, B3, B4, B5, TG, TC, TEND }),
    cam: () => { const d = new THREE.Vector3(); camera.getWorldDirection(d); const p = new THREE.Vector3(); camera.getWorldPosition(p); return { p: p.toArray().map(v => +v.toFixed(2)), d: d.toArray().map(v => +v.toFixed(2)), s1: stepAt(1).toArray().map(v => +v.toFixed(2)), s3: stepAt(3).toArray().map(v => +v.toFixed(2)) } },
    // (tests: the frame with its overlays, drawn in 2D — the GL canvas is read right after its render)
    shot: (q = 0.88) => {
      renderer.render(scene, camera);
      const w = canvas.width, h = canvas.height, [c, g] = cnv(w, h), k = w / view.W; g.drawImage(canvas, 0, 0);
      const vg = g.createRadialGradient(w / 2, h * 0.46, Math.hypot(w, h) * 0.26, w / 2, h * 0.46, Math.hypot(w, h) * 0.5); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,2,14,.62)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      const op = el => +(el.style.opacity || 0);
      if (op(flashEl) > 0) { g.globalAlpha = op(flashEl); g.globalCompositeOperation = 'screen'; const fg = g.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.38, Math.hypot(w, h) * 0.6); fg.addColorStop(0, 'rgba(255,250,225,1)'); fg.addColorStop(0.4, 'rgba(255,226,150,.85)'); fg.addColorStop(1, 'rgba(255,200,90,.4)'); g.fillStyle = fg; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
      const txt = (el, size, y, colr) => { const o = op(el); if (o <= 0) return; g.globalAlpha = o; g.font = `900 ${size}px Nunito, system-ui, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = 'rgba(58,34,8,.9)'; g.strokeText(el.textContent, w / 2, y); g.fillStyle = colr; g.fillText(el.textContent, w / 2, y); g.globalAlpha = 1 };
      txt(cnt, Math.max(22, Math.min(42, view.W * 0.036)) * k, Math.max(14, view.H * 0.032) * k + 34 * k, '#ffd76e');
      txt(ttl, Math.max(26, Math.min(64, view.W * 0.05)) * k, view.H * 0.1 * k + 50 * k, '#fff3b0');
      if (op(fadeEl) > 0) { g.globalAlpha = op(fadeEl); g.fillStyle = '#fff6dc'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 }
      g.font = `italic ${19 * k}px Georgia, serif`; g.fillStyle = 'rgba(20,10,40,.6)'; const bw = 110 * k, bh = 40 * k; g.beginPath(); g.roundRect(w - bw - 14 * k, h - bh - 14 * k, bw, bh, bh / 2); g.fill(); g.fillStyle = '#e8dcff'; g.textAlign = 'center'; g.fillText('Passer ⏭', w - bw / 2 - 14 * k, h - 14 * k - bh / 2 + 6 * k);
      return c.toDataURL('image/jpeg', q);
    },
    finish,
  });
}
