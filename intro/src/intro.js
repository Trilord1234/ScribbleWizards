// =========================================================================================
// Scribble Wizards — the opening of the game (5.0.0)
// An alchemist's workbench seen from above, at night: a candle and a ray of moonlight, a brass
// magic circle inlaid in the wood, bubbling flasks, crystals, an astrolabe. In the middle, the
// grimoire: its circle lights up, the book opens, its pages flutter, and a voice begins the story
// while the right-hand page draws Titi and his two little cousins.
// Built with three.js, bundled into one classic script (js/intro.js) so that it also runs when the
// game is opened straight from the disk. The game calls window.SWIntro.play({...}).
// =========================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { leftPage, rightPage, ROW_LINES, fontsReady } from './pages.js';
import { SPREADS, leftStory, rightStory } from './story.js';
import { bossPage, BOSS_PAGES } from './bosspages.js';
import { buildRoom } from './room.js';
import { scene } from './scenes.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
function tex(c, rep, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]) }
  return t;
}
// a relief (grey levels) turned into a normal map
function heightToNormal(src, k) {
  const w = src.width, h = src.height, [c, g] = cnv(w, h), d = src.getContext('2d').getImageData(0, 0, w, h).data, o = g.createImageData(w, h);
  const at = (x, y) => d[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    o.data[i] = (-dx / l * 0.5 + 0.5) * 255; o.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; o.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; o.data[i + 3] = 255;
  }
  g.putImageData(o, 0, 0); return c;
}

// ---------- textures ----------
// dark walnut boards, long, with brass-pinned joints (an alchemist's bench, not a tavern table)
function benchMaps() {
  const W = 2048, H = 1024, [c, g] = cnv(W, H), [h, hg] = cnv(W, H), r = rng(7), n = 7, bh = H / n;
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, W, H);
  for (let b = 0; b < n; b++) {
    const y0 = b * bh, base = 46 + r() * 16;
    g.fillStyle = `rgb(${base + 26},${base + 6},${base - 14})`; g.fillRect(0, y0, W, bh);
    for (let i = 0; i < 70; i++) { // veins along the board
      const y = y0 + r() * bh, amp = 1.5 + r() * 4, ph = r() * 9, dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(14,6,2,${0.12 + r() * 0.25})` : `rgba(150,96,52,${0.06 + r() * 0.12})`;
      hg.strokeStyle = dark ? 'rgba(40,40,40,.35)' : 'rgba(190,190,190,.2)';
      g.lineWidth = hg.lineWidth = 0.6 + r() * 2;
      for (const x of [g, hg]) { x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= W; px += 32) x.lineTo(px, y + Math.sin(px * 0.006 + ph) * amp + Math.sin(px * 0.031 + ph) * 0.7); x.stroke() }
    }
    if (r() < 0.7) { // a knot
      const kx = 150 + r() * (W - 300), ky = y0 + bh * (0.3 + r() * 0.4);
      for (const [x, k] of [[g, 0], [hg, 1]]) { const gr = x.createRadialGradient(kx, ky, 2, kx, ky, 40); gr.addColorStop(0, k ? 'rgba(30,30,30,.9)' : 'rgba(16,6,0,.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(kx, ky, 70, 22, 0, 0, TAU); x.fill() }
    }
    // the joint, and a few old stains and burns of an alchemist's work
    g.fillStyle = 'rgba(6,2,0,.95)'; g.fillRect(0, y0, W, 3); hg.fillStyle = '#202020'; hg.fillRect(0, y0, W, 3);
    for (let k = 0; k < 6; k++) { const x = (k + 0.5) * W / 6 + (r() - 0.5) * 60; g.fillStyle = '#b08a3c'; g.beginPath(); g.arc(x, y0 + 10, 3.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,180,.5)'; g.beginPath(); g.arc(x - 1, y0 + 9, 1.2, 0, TAU); g.fill() }
  }
  for (let i = 0; i < 9; i++) { // rings left by flasks, a scorch, a spill of something violet
    const x = r() * W, y = r() * H, R = 20 + r() * 40;
    g.strokeStyle = `rgba(${r() < 0.3 ? '90,40,120' : '20,8,2'},${0.18 + r() * 0.2})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
  }
  { const gr = g.createRadialGradient(W * 0.78, H * 0.3, 0, W * 0.78, H * 0.3, 90); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H) }
  return { map: tex(c), normalMap: tex(heightToNormal(h, 2.4), null, false) };
}
// leather of the grimoire: deep indigo, fine grain
function leatherMaps(col, seed) {
  const [h, hg] = cnv(256, 256), r = rng(seed);
  hg.fillStyle = '#808080'; hg.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const x = r() * 256, y = r() * 256, rad = 1 + r() * 2.4, gr = hg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(40,40,40,.5)'); gr.addColorStop(1, 'rgba(40,40,40,0)'); hg.fillStyle = gr; hg.fillRect(x - rad, y - rad, rad * 2, rad * 2) }
  const [c, g] = cnv(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.globalAlpha = 0.45; g.drawImage(h, 0, 0); g.globalAlpha = 1;
  return { c, n: heightToNormal(h, 2) };
}
// the magic circle of the game: rings, runes, a star; drawn in gold (cover) or in brass/chalk (bench)
function circleArt(g, cx, cy, R, ink, lw, t = 0) {
  g.save(); g.translate(cx, cy); g.strokeStyle = ink; g.fillStyle = ink; g.lineCap = 'round';
  g.lineWidth = lw * 1.4; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  g.lineWidth = lw * 0.7; g.beginPath(); g.arc(0, 0, R * 0.9, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, R * 0.56, 0, TAU); g.stroke();
  const RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  g.font = `${Math.round(R * 0.085)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t; g.save(); g.rotate(a); g.fillText(RUNES[i], 0, -R * 0.95 + R * 0.0); g.restore() }
  g.lineWidth = lw; g.beginPath(); // the seven-pointed star of the game's circles
  for (let i = 0; i <= 7; i++) { const a = -Math.PI / 2 + ((i * 3) % 7) / 7 * TAU, x = Math.cos(a) * R * 0.88, y = Math.sin(a) * R * 0.88; i ? g.lineTo(x, y) : g.moveTo(x, y) }
  g.stroke();
  for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i / 7) * TAU; g.beginPath(); g.arc(Math.cos(a) * R * 0.88, Math.sin(a) * R * 0.88, R * 0.05, 0, TAU); g.stroke() }
  g.lineWidth = lw * 0.6; g.beginPath(); g.arc(0, 0, R * 0.2, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(0, -R * 0.14); g.lineTo(R * 0.04, 0); g.lineTo(0, R * 0.14); g.lineTo(-R * 0.04, 0); g.closePath(); g.fill();
  g.restore();
}
function coverTexture() {
  const W = 768, H = 1024, lea = leatherMaps('#2a2160', 21), [c, g] = cnv(W, H);
  const pat = g.createPattern(lea.c, 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 700); v.addColorStop(0, 'rgba(120,90,200,.18)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const gold = g.createLinearGradient(0, 0, W, H); gold.addColorStop(0, '#fff0b0'); gold.addColorStop(0.35, '#d8a83a'); gold.addColorStop(0.6, '#8a6418'); gold.addColorStop(1, '#f0cf6a');
  g.strokeStyle = gold; g.lineWidth = 7; g.strokeRect(40, 40, W - 80, H - 80); g.lineWidth = 2.5; g.strokeRect(58, 58, W - 116, H - 116);
  for (const [x, y, sx, sy] of [[58, 58, 1, 1], [W - 58, 58, -1, 1], [58, H - 58, 1, -1], [W - 58, H - 58, -1, -1]]) { // corner filigree
    g.save(); g.translate(x, y); g.scale(sx, sy); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 70); g.quadraticCurveTo(10, 10, 70, 0); g.stroke(); g.beginPath(); g.arc(28, 28, 9, 0, TAU); g.stroke(); g.restore();
  }
  circleArt(g, W / 2, H * 0.47, 250, gold, 6);
  g.fillStyle = gold; g.textAlign = 'center'; g.font = 'italic 700 64px Georgia, "Times New Roman", serif'; g.fillText('Scribble Wizards', W / 2, H * 0.86);
  const nmap = heightToNormal(c, 0); // (flat; the grain comes from the leather below)
  const [n2, ng] = cnv(W, H); ng.fillStyle = ng.createPattern(lea.n, 'repeat'); ng.fillRect(0, 0, W, H);
  return { map: tex(c), normalMap: tex(n2, null, false), _unused: nmap };
}
const PARCH = {};
function parchment(W, H, seed) { // (made once per size and seed, then copied: the pages are repainted often)
  const k = W + 'x' + H + ':' + seed;
  if (!PARCH[k]) PARCH[k] = parchment0(W, H, seed);
  const [c, g] = cnv(W, H); g.drawImage(PARCH[k], 0, 0); return [c, g];
}
function parchment0(W, H, seed) {
  const [c, g] = cnv(W, H), r = rng(seed);
  g.fillStyle = '#efe0bd'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,90,40' : '255,250,230'},${r() * 0.07})`; g.fillRect(r() * W, r() * H, 2 + r() * 5, 1 + r() * 3) }
  const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(110,70,20,.38)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}
function glowTexture(rgb) {
  const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.3, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c);
}
function inlayTexture(t) { // the brass circle inlaid in the bench (a separate layer lights it up)
  const [c, g] = cnv(1024, 1024); circleArt(g, 512, 512, 470, '#ffffff', 9, t); return tex(c);
}

// ---------- the scene ----------
function lathe(pts, segs = 40) { return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs) }
function flameMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `uniform float uTime; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ vH=clamp(position.y/0.4,0.,1.); vec3 p=position; p.x+=sin(uTime*13.+position.y*22.)*0.016*vH; p.z+=cos(uTime*11.+position.y*19.)*0.016*vH;
      vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ float e=pow(abs(dot(normalize(vN),normalize(vV))),1.3); vec3 col=mix(vec3(1.,.86,.42),vec3(1.,.42,.04),smoothstep(0.,.85,vH));
      col=mix(vec3(.35,.55,1.),col,smoothstep(0.,.14,vH)); float a=e*(1.-smoothstep(.55,1.,vH))*1.15; gl_FragColor=vec4(col*(.75+e*1.1),a); }`,
  });
}

export function play(opts = {}) {
  return new Promise(resolve => run(opts, resolve));
}

function run(opts, resolve) {
  const low = !!opts.low, host = document.body;
  // a page of the story after a boss (opts.page): the same bench and book, the book opens on that page
  const PAGE = opts.page ? BOSS_PAGES[opts.page] : null, SP = PAGE ? [null, PAGE] : SPREADS;
  const pnum = (sp, side) => PAGE ? PAGE.num + (side < 0 ? -1 : 0) : sp * 2 + (side < 0 ? 1 : 2);
  // ---- the overlay: canvas, captions, skip, the start gate ----
  const css = document.createElement('style');
  css.textContent = `
  #swintro{position:fixed;inset:0;z-index:10000;background:#05030a;overflow:hidden;opacity:1;transition:opacity .9s}
  #swintro canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swintro .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 48%,rgba(0,0,0,0) 45%,rgba(0,0,0,.65) 100%)}
  #swintro .band{position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;background:linear-gradient(rgba(5,3,10,0),rgba(5,3,10,.78));opacity:0;transition:opacity .8s}
  #swintro .fade{position:absolute;inset:0;pointer-events:none;background:#05030a;opacity:1;transition:opacity 1.6s}
  #swintro .sub{transition:opacity .4s;position:absolute;left:50%;bottom:4.5%;transform:translateX(-50%);width:min(92vw,900px);text-align:center;font:italic 400 clamp(22px,3.4vw,42px)/1.35 "SW Fell",Georgia,serif;color:#f6ecd0;text-shadow:0 2px 8px #000,0 0 22px rgba(120,80,200,.5);pointer-events:none}
  #swintro .sub span{opacity:.0;transition:opacity .35s}
  #swintro .sub span.on{opacity:1}
  #swintro .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#e8dcff;background:rgba(20,10,40,.6);border:1px solid rgba(200,170,255,.45);border-radius:999px;padding:10px 18px;cursor:pointer}
  #swintro .skip.go{font-size:24px;padding:12px 26px;color:#1a0d30;background:linear-gradient(#ffe9a6,#e0b54a);border-color:#fff3c8}
  #swintro .skip:hover,#swintro .skip:focus-visible{background:rgba(60,30,110,.8);outline:2px solid #d9a6ff}
  #swintro .skip.go:hover,#swintro .skip.go:focus-visible{background:linear-gradient(#fff3c0,#f0c850);color:#1a0d30;outline:3px solid #fff}
  #swintro .gate{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;background:radial-gradient(ellipse at 50% 55%,rgba(40,20,70,.35),rgba(5,3,10,.86));transition:opacity .8s}
  #swintro .gate h1{margin:0;font:italic 700 clamp(38px,7vw,86px) Georgia,serif;color:#f3d36c;text-shadow:0 3px 0 #5a3a0a,0 0 30px rgba(243,211,108,.45)}
  #swintro .gate button{font:800 clamp(18px,2.4vw,26px) Nunito,sans-serif;color:#1a0d30;background:linear-gradient(#ffe9a6,#e0b54a);border:0;border-radius:999px;padding:16px 34px;cursor:pointer;box-shadow:0 6px 0 #8a6418,0 10px 30px rgba(0,0,0,.5)}
  #swintro .gate button:focus-visible{outline:3px solid #fff}
  #swintro .gate small{color:#bfb2df;font:600 15px Nunito,sans-serif}`;
  const ov = document.createElement('div'); ov.id = 'swintro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Introduction');
  const band = document.createElement('div'); band.className = 'band';
  const canvas = document.createElement('canvas'), vig = document.createElement('div'), fade = document.createElement('div'), sub = document.createElement('div'), skip = document.createElement('button');
  vig.className = 'vig'; fade.className = 'fade'; sub.className = 'sub'; sub.setAttribute('aria-live', 'polite'); skip.className = 'skip'; skip.type = 'button'; skip.textContent = 'Passer ⏭';
  ov.append(canvas, vig, band, fade, sub, skip); host.append(css, ov);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' }) }
  catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  const dprMax = low ? 1 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprMax));
  renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05030a);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const disposables = [];
  const keep = o => { disposables.push(o); return o };

  // lights: a cold ray of moonlight from a window, a warm candle, and the book's own magic later
  const hemi = new THREE.HemisphereLight(0x8a90c8, 0x1a0e08, 0.28); scene.add(hemi);
  const moon = new THREE.DirectionalLight(0x9db4ff, 0.95); moon.position.set(6, 12, -5); moon.castShadow = !low;
  moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 2, far: 30 }); moon.shadow.bias = -0.0008; scene.add(moon);

  // the bench
  const wood = benchMaps(); keep(wood.map); keep(wood.normalMap);
  const bench = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 30), new THREE.MeshStandardMaterial({ map: wood.map, normalMap: wood.normalMap, roughness: 0.78, metalness: 0, color: 0xa8988f }));
  bench.position.y = -0.3; bench.receiveShadow = true; scene.add(bench);

  // the brass circle inlaid in the wood, under the book, and its light
  const inlayT = keep(inlayTexture(0));
  const inlay = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7.6), new THREE.MeshStandardMaterial({ map: inlayT, color: 0xc9963a, metalness: 0.9, roughness: 0.35, transparent: true, alphaTest: 0.25 }));
  inlay.material.map = null; inlay.material.alphaMap = inlayT; // (the drawing only decides where the brass is)
  inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.004; inlay.receiveShadow = true; scene.add(inlay);
  const glowIn = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7.6), new THREE.MeshBasicMaterial({ alphaMap: inlayT, color: 0xa47bff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); // (drawn over the brass, not added to it: it stays violet)
  glowIn.rotation.x = -Math.PI / 2; glowIn.position.y = 0.012; scene.add(glowIn);
  const glowHalo = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: keep(glowTexture('120,70,255')), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glowHalo.rotation.x = -Math.PI / 2; glowHalo.position.y = 0.02; scene.add(glowHalo);

  // ---- the grimoire ----
  const BW = 3.0, BD = 4.0, HALF = 0.24, COV = 0.07;
  const cov = coverTexture(); keep(cov.map); keep(cov.normalMap);
  const leatherBack = leatherMaps('#241c54', 22);
  const mCover = new THREE.MeshStandardMaterial({ map: cov.map, normalMap: cov.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.62, metalness: 0.05 });
  const mLeather = new THREE.MeshStandardMaterial({ map: keep(tex(leatherBack.c, [3, 3])), normalMap: keep(tex(leatherBack.n, [3, 3], false)), roughness: 0.66 });
  const [edgeC, edgeG] = cnv(64, 256); edgeG.fillStyle = '#e8d7b0'; edgeG.fillRect(0, 0, 64, 256); for (let i = 0; i < 256; i += 3) { edgeG.fillStyle = `rgba(120,90,40,${0.15 + (i % 7) * 0.03})`; edgeG.fillRect(0, i, 64, 1) }
  const mEdge = new THREE.MeshStandardMaterial({ map: keep(tex(edgeC)), color: 0xf4d88a, metalness: 0.45, roughness: 0.42 }); // (gilded edges)
  const mGold = new THREE.MeshStandardMaterial({ color: 0xd8a83a, metalness: 1, roughness: 0.28 });
  const book = new THREE.Group(); book.position.set(-BW / 2, 0, 0.2); scene.add(book);
  // right half: back cover + its half of the pages (stays)
  const right = new THREE.Group(); book.add(right);
  const backCov = new THREE.Mesh(new RoundedBoxGeometry(BW + 0.12, COV, BD + 0.16, 3, 0.03), mLeather); backCov.position.set(BW / 2, COV / 2, 0); right.add(backCov);
  const blockR = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.06, HALF, BD - 0.08), [mEdge, mEdge, mEdge, mEdge, mEdge, mEdge]); blockR.position.set(BW / 2 - 0.01, COV + HALF / 2, 0); right.add(blockR);
  // left half: front cover + the other half of the pages, hinged at the spine (x = 0)
  const HY = COV + HALF; // (the hinge: along the spine, at mid-height of the book)
  const left = new THREE.Group(); left.position.y = HY; book.add(left);
  const frontCov = new THREE.Mesh(new RoundedBoxGeometry(BW + 0.12, COV, BD + 0.16, 3, 0.03), [mLeather, mLeather, mCover, mLeather, mLeather, mLeather]);
  frontCov.position.set(BW / 2, HALF + COV / 2, 0); left.add(frontCov);
  const blockL = new THREE.Mesh(new THREE.BoxGeometry(BW - 0.06, HALF, BD - 0.08), mEdge); blockL.position.set(BW / 2 - 0.01, HALF / 2, 0); left.add(blockL);
  // the spine, rounded
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(HALF + COV, HALF + COV, BD + 0.16, 20, 1, false, Math.PI, Math.PI), mLeather);
  spine.rotation.x = Math.PI / 2; spine.position.set(0, COV + HALF, 0); book.add(spine);
  // gold corners on the cover
  const corners = []; for (const sz of [-1, 1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, COV + 0.012, 0.3), mGold); k.position.set(BW + 0.06 - 0.15, frontCov.position.y + 0.002, sz * (BD / 2 + 0.08 - 0.15)); left.add(k); corners.push(k) } // (the corners of the fore-edge, flush with it)
  // the open pages' faces (curved near the spine), painted as the story goes
  const pageGeo = (w, flip) => { const g = new THREE.PlaneGeometry(w, BD - 0.14, 24, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x + w / 2) / w, d = flip ? u : 1 - u; p.setZ(i, 0.09 * Math.pow(d, 3)) } g.computeVertexNormals(); return g };
  const PG0 = { frame: 0, cap: 0, rows: 0, quill: 0, box: 0, sky: 0, tit: 0, kidsLine: 0, kidsColor: 0, caption: 0 };
  const copyC = src => { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); return c }; /* (the painters reuse their canvases) */
  const [lpC] = [copyC(leftPage(PG0, 0))], lpT = keep(tex(lpC)); lpT.center.set(0.5, 0.5); lpT.rotation = Math.PI; /* (this page is seen once its half has turned over) */ const [rpC] = [copyC(rightPage(PG0, null, 0))], rpT = keep(tex(rpC));
  // (the paper keeps a little of its own warm light: under violet and moonlight it would turn grey and muddy)
  const pageMatL = new THREE.MeshLambertMaterial({ map: lpT, color: 0xf6ead6, emissive: 0xfff2dc, emissiveMap: lpT, emissiveIntensity: 0.42 }), pageMatR = new THREE.MeshLambertMaterial({ map: rpT, color: 0xf6ead6, emissive: 0xfff2dc, emissiveMap: rpT, emissiveIntensity: 0.42 });
  const faceR = new THREE.Mesh(pageGeo(BW - 0.08, false), pageMatR); faceR.rotation.x = -Math.PI / 2; faceR.position.set(BW / 2 - 0.02, COV + HALF + 0.002, 0); faceR.receiveShadow = true; right.add(faceR);
  const faceL = new THREE.Mesh(pageGeo(BW - 0.08, true), pageMatL); faceL.rotation.set(Math.PI / 2, 0, 0); faceL.position.set(BW / 2 - 0.02, -0.002, 0); left.add(faceL); // (seen once the left half has turned over)
  // loose pages that flutter over
  const flutters = [];
  const [pc0] = parchment(384, 512, 9), pMat = new THREE.MeshBasicMaterial({ map: keep(tex(pc0)), color: 0xcdbd9e, side: THREE.DoubleSide }); // (a page in the air: not lit, or the candle turns it orange)
  for (let i = 0; i < 6; i++) {
    const g = new THREE.PlaneGeometry(BW - 0.1, BD - 0.16, 20, 1), m = new THREE.Mesh(g, pMat), piv = new THREE.Group();
    m.rotation.x = -Math.PI / 2; m.position.x = (BW - 0.1) / 2; piv.add(m); piv.position.set(0, COV + HALF + 0.01 + i * 0.002, 0); piv.visible = false; book.add(piv);
    flutters.push({ piv, g, base: g.attributes.position.array.slice() });
  }
  // a ribbon of violet silk: it lies in the gutter, falls over the foot of the book and ends on the bench in a fork
  {
    const top = COV + HALF + 0.012, curve = new THREE.CatmullRomCurve3([[0.14, top, -BD / 2 + 0.3], [0.14, top, BD / 2 - 0.1], [0.16, top - 0.06, BD / 2 + 0.06], [0.2, 0.1, BD / 2 + 0.2], [0.28, 0.012, BD / 2 + 0.42], [0.46, 0.012, BD / 2 + 1.05]].map(a => new THREE.Vector3(...a)));
    const N = 48, w = 0.17, pos = [], idx = [], pts = curve.getSpacedPoints(N);
    pts.forEach((q, i) => { const notch = i === N ? 0.1 : 0; pos.push(q.x - w / 2, q.y, q.z, q.x, q.y, q.z - notch, q.x + w / 2, q.y, q.z) });
    for (let i = 0; i < N; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5) }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const rib = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x6a2ad0, roughness: 0.32, metalness: 0.15, side: THREE.DoubleSide })); rib.castShadow = !low; right.add(rib);
  }
  // the page that turns between two spreads: its front shows the old right page, its back the new left page
  const tfC = copyC(rpC), tbC = copyC(lpC), tfT = keep(tex(tfC)), tbT = keep(tex(tbC));
  tbT.wrapS = THREE.RepeatWrapping; tbT.repeat.x = -1; tbT.offset.x = 1; // (seen from the back once over: mirrored)
  const turnGeo = new THREE.PlaneGeometry(BW - 0.08, BD - 0.14, 24, 1), turnBase = turnGeo.attributes.position.array.slice();
  const turnF = new THREE.Mesh(turnGeo, new THREE.MeshLambertMaterial({ map: tfT, color: 0xf6ead6, emissive: 0xfff2dc, emissiveMap: tfT, emissiveIntensity: 0.42, side: THREE.FrontSide }));
  const turnB = new THREE.Mesh(turnGeo, new THREE.MeshLambertMaterial({ map: tbT, color: 0xf6ead6, emissive: 0xfff2dc, emissiveMap: tbT, emissiveIntensity: 0.42, side: THREE.BackSide }));
  const turner = new THREE.Group(); for (const m of [turnF, turnB]) { m.rotation.x = -Math.PI / 2; m.position.x = (BW - 0.08) / 2; turner.add(m) }
  turner.position.set(0.0, COV + HALF + 0.012, 0); turner.visible = false; book.add(turner);
  book.traverse(o => { if (o.isMesh) { o.castShadow = !low; o.receiveShadow = true } });
  const bookLight = new THREE.PointLight(0xc9a0ff, 0, 7, 2); bookLight.position.set(0, 1.6, 0.2); scene.add(bookLight);
  // the end of the whole story (after the Seraph): the cousins' bedroom, where the book is set down
  const room = PAGE && opts.page === 'seraph' ? buildRoom(keep, low) : null; if (room) scene.add(room.group);
  const end = { t0: null, room: 0, said: 0, fin: null };

  // ---- props of the alchemist ----
  const mGlass = new THREE.MeshStandardMaterial({ color: 0xd8ecff, transparent: true, opacity: 0.22, roughness: 0.04, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const mBrass = new THREE.MeshStandardMaterial({ color: 0xc08a32, metalness: 1, roughness: 0.32 });
  const mCork = new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.95 });
  const mWax = new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.55, emissive: 0x2a1a08, emissiveIntensity: 0.4 });
  const mStone = new THREE.MeshStandardMaterial({ color: 0x77736e, roughness: 0.92 });
  const flames = [], candleLights = [], glows = [], bubbles = [];
  const fMat = flameMaterial(); const warmGlow = keep(glowTexture('255,170,70'));
  function candle(x, z, h, sc = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g);
    g.add(new THREE.Mesh(lathe([[0, 0], [0.5, 0], [0.54, 0.05], [0.46, 0.1], [0.14, 0.16], [0.1, 0.26], [0.2, 0.3], [0.2, 0.34], [0, 0.34]]), mBrass));
    const wax = new THREE.Mesh(lathe([[0, 0.34], [0.17, 0.34], [0.18, 0.34 + h * 0.6], [0.17, 0.34 + h], [0.12, 0.38 + h], [0, 0.36 + h]]), mWax); g.add(wax);
    const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, h * 0.35, 4, 8), mWax); drip.position.set(0.16, 0.34 + h * 0.7, 0.04); g.add(drip);
    const fl = new THREE.Mesh(lathe([[0, 0], [0.05, 0.05], [0.065, 0.14], [0.045, 0.26], [0.018, 0.34], [0, 0.4]], 16), fMat); fl.position.y = 0.4 + h; g.add(fl); flames.push(fl);
    const L = new THREE.PointLight(0xff9a3c, low ? 16 : 20, 11, 1.7); L.position.y = 0.6 + h; g.add(L); candleLights.push({ L, base: L.intensity, ph: Math.random() * 9 });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: warmGlow, color: 0xffb060, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.8 })); sp.position.y = 0.6 + h; sp.scale.set(1.3, 1.3, 1); g.add(sp); glows.push(sp);
    g.traverse(o => { if (o.isMesh && o !== fl) { o.castShadow = !low; o.receiveShadow = true } });
    return g;
  }
  function flask(x, z, col, kind, sc = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); scene.add(g);
    const pts = kind === 'round' ? [[0, 0.02], [0.3, 0.05], [0.5, 0.3], [0.52, 0.5], [0.42, 0.78], [0.16, 0.95], [0.13, 1.4], [0.16, 1.45], [0.15, 1.5]]
      : [[0, 0.02], [0.55, 0.03], [0.56, 0.08], [0.2, 0.95], [0.15, 1.25], [0.18, 1.3], [0.17, 1.34]]; // round-bottom flask, or erlenmeyer
    const glass = new THREE.Mesh(lathe(pts, 32), mGlass); glass.renderOrder = 3; g.add(glass);
    const lv = kind === 'round' ? [[0, 0.04], [0.28, 0.07], [0.46, 0.3], [0.48, 0.48], [0, 0.48]] : [[0, 0.04], [0.5, 0.05], [0.36, 0.42], [0, 0.42]];
    const liq = new THREE.Mesh(lathe(lv, 32), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.88 })); liq.renderOrder = 2; g.add(liq);
    const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.18, 16), mCork); cork.position.y = (kind === 'round' ? 1.5 : 1.34) + 0.05; g.add(cork);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(glowTexture(new THREE.Color(col).multiplyScalar(255).toArray().map(Math.round).join(','))), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
    sp.position.y = 0.35; sp.scale.set(2.2, 2.2, 1); g.add(sp); glows.push(sp);
    // bubbles rising in it
    const n = 14, geo = new THREE.BufferGeometry(), arr = new Float32Array(n * 3), sd = [];
    for (let i = 0; i < n; i++) { sd.push({ r: Math.random() * 0.3, a: Math.random() * TAU, y: Math.random() * 0.4, v: 0.15 + Math.random() * 0.25 }) }
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const pts2 = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.85, depthWrite: false })); g.add(pts2);
    bubbles.push({ geo, arr, sd, top: kind === 'round' ? 0.46 : 0.4 });
    glass.castShadow = false; liq.castShadow = !low; cork.castShadow = !low;
    return g;
  }
  function crystals(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const r = rng(9);
    for (let i = 0; i < 6; i++) {
      const h = 0.4 + r() * 0.7, m = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x8fe8ff : 0xd59bff, emissive: i % 2 ? 0x2a8ab0 : 0x6a2aa0, emissiveIntensity: 0.6, roughness: 0.15, metalness: 0.2, flatShading: true }));
      m.scale.set(1, h / 0.16 * 0.5, 1); m.position.set((r() - 0.5) * 0.5, h * 0.4, (r() - 0.5) * 0.5); m.rotation.set((r() - 0.5) * 0.7, r() * TAU, (r() - 0.5) * 0.7); m.castShadow = !low; g.add(m);
    }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(glowTexture('150,220,255')), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 })); sp.position.y = 0.4; sp.scale.set(1.8, 1.8, 1); g.add(sp); glows.push(sp);
    return g;
  }
  function astrolabe(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0.0, z); scene.add(g);
    const base = new THREE.Mesh(lathe([[0, 0], [0.55, 0], [0.5, 0.08], [0.12, 0.12], [0.08, 0.5], [0, 0.5]]), mBrass); g.add(base);
    const rings = [];
    for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62 - i * 0.14, 0.025, 8, 48), mBrass); ring.position.y = 1.15; g.add(ring); rings.push(ring) }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 16), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb040, emissiveIntensity: 1.2 })); orb.position.y = 1.15; g.add(orb);
    g.traverse(o => { if (o.isMesh) o.castShadow = !low });
    g.userData.rings = rings; return g;
  }
  function mortar(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(new THREE.Mesh(lathe([[0, 0], [0.5, 0], [0.62, 0.3], [0.6, 0.55], [0.5, 0.55], [0.42, 0.3], [0, 0.2]]), mStone));
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.8, 4, 10), mStone); p.position.set(0.25, 0.6, 0.1); p.rotation.z = -0.8; g.add(p);
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(0.4, 16), new THREE.MeshStandardMaterial({ color: 0x5a8a3a, roughness: 0.8 })); leaf.rotation.x = -Math.PI / 2; leaf.position.set(0.1, 0.36, 0); leaf.scale.set(0.9, 0.5, 1); g.add(leaf);
    g.traverse(o => { if (o.isMesh) { o.castShadow = !low; o.receiveShadow = true } });
    return g;
  }
  function scroll(x, z, ry) {
    const [c, g] = parchment(512, 256, 8); g.strokeStyle = 'rgba(58,36,16,.7)'; g.lineWidth = 2; circleArt(g, 130, 128, 90, 'rgba(58,36,16,.75)', 2.5);
    g.fillStyle = 'rgba(58,36,16,.6)'; for (let i = 0; i < 6; i++) g.fillRect(250, 50 + i * 30, 180 + (i % 3) * 40, 4);
    const grp = new THREE.Group(); grp.position.set(x, 0.02, z); grp.rotation.y = ry; scene.add(grp);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshStandardMaterial({ map: keep(tex(c)), roughness: 0.9 })); sheet.rotation.x = -Math.PI / 2; sheet.receiveShadow = true; grp.add(sheet);
    for (const sx of [-1.3, 1.3]) { const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.34, 16), new THREE.MeshStandardMaterial({ color: 0xdcc596, roughness: 0.85 })); roll.rotation.x = Math.PI / 2; roll.position.set(sx, 0.1, 0); roll.castShadow = !low; grp.add(roll) }
    return grp;
  }
  function quill(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    g.add(new THREE.Mesh(lathe([[0, 0], [0.3, 0], [0.34, 0.2], [0.22, 0.38], [0.12, 0.42], [0, 0.42]]), new THREE.MeshStandardMaterial({ color: 0x14101e, roughness: 0.15, metalness: 0.3 })));
    const [c, fg] = cnv(64, 256); const gr = fg.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(250,245,255,0)'); gr.addColorStop(0.2, '#f4eefc'); gr.addColorStop(0.5, '#e7dcf5'); gr.addColorStop(0.8, '#f4eefc'); gr.addColorStop(1, 'rgba(250,245,255,0)'); fg.fillStyle = gr;
    fg.beginPath(); fg.moveTo(32, 0); fg.quadraticCurveTo(70, 120, 34, 256); fg.lineTo(30, 256); fg.quadraticCurveTo(-6, 120, 32, 0); fg.fill(); fg.strokeStyle = '#8a74b0'; fg.lineWidth = 2; fg.beginPath(); fg.moveTo(32, 10); fg.lineTo(32, 256); fg.stroke();
    const feather = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 1.8), new THREE.MeshStandardMaterial({ map: keep(tex(c)), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide, roughness: 0.8 }));
    feather.position.set(0.5, 0.8, -0.2); feather.rotation.set(-0.9, 0.3, -0.6); feather.castShadow = !low; g.add(feather);
    return g;
  }
  // each prop has a place around the book on a wide screen, and another one above or below it on a phone held upright
  const PLACES = [];
  const put = (o, land, port) => { PLACES.push({ o: o || scene.children[scene.children.length - 1], land, port }) };
  put(candle(0, 0, 1.1), [-5.0, -2.2], [-2.5, -4.7]); put(candle(0, 0, 0.7, 0.8), [-5.6, -1.4], [-1.8, -5.7]);
  put(flask(0, 0, 0x5dff8a, 'round'), [4.5, -2.4], [1.8, -4.6]); put(flask(0, 0, 0xb06bff, 'erl', 0.8), [5.6, -1.1], [2.7, -5.7]); put(flask(0, 0, 0xff9a3a, 'round', 0.75), [-5.2, 2.4], [0.0, 4.6]);
  put(crystals(0, 0), [5.0, 2.6], [2.6, 4.5]); const astro = astrolabe(0, 0); put(astro, [-3.4, -3.2], [0.1, -5.0]); put(mortar(0, 0), [3.6, 3.3], [1.5, 5.6]);
  put(scroll(0, 0, 0.25), [-3.9, 3.0], [-1.9, 5.0]); put(quill(0, 0), [5.9, 0.7], [-2.9, 3.9]);
  const placeProps = port => { for (const p of PLACES) { const [x, z] = port ? p.port : p.land; p.o.position.x = x; p.o.position.z = z } };
  // dust in the light
  const NDUST = low ? 120 : 320, dg = new THREE.BufferGeometry(), da = new Float32Array(NDUST * 3), dsd = [];
  for (let i = 0; i < NDUST; i++) { da[i * 3] = (Math.random() - 0.5) * 16; da[i * 3 + 1] = Math.random() * 5; da[i * 3 + 2] = (Math.random() - 0.5) * 10; dsd.push(Math.random() * 9) }
  dg.setAttribute('position', new THREE.BufferAttribute(da, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ map: keep(glowTexture('255,230,200')), size: 0.09, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(dust);
  // sparks out of the book when it opens
  const NSP = 160, sg = new THREE.BufferGeometry(), sa = new Float32Array(NSP * 3), sv = [];
  for (let i = 0; i < NSP; i++) { sa[i * 3 + 1] = -10; sv.push({ x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, l: 0 }) }
  sg.setAttribute('position', new THREE.BufferAttribute(sa, 3));
  const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ map: keep(glowTexture('230,200,255')), size: 0.13, opacity: 0.8, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: 0xe9d2ff })); scene.add(sparks);
  let spk = 0; const burst = (n, pow) => { for (let k = 0; k < n; k++) { const p = sv[spk++ % NSP], a = Math.random() * TAU, r = Math.random() * 2.6; Object.assign(p, { x: Math.cos(a) * r, y: 0.6, z: 0.2 + Math.sin(a) * r * 1.2, vx: Math.cos(a) * 0.6, vy: (1.2 + Math.random() * 2.4) * pow, vz: Math.sin(a) * 0.6, l: 1.6 + Math.random() * 1.6 }) } };

  // ---- the camera: high above the bench, coming down to the book ----
  const view = { y0: 15, y1: 9.4, port: false };
  function resize() {
    const w = ov.clientWidth, h = ov.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    // (a narrow screen sees less of the bench: it comes closer to keep the book large)
    // (high enough for the open book, 6.8 units wide with its margins, to fit across: a phone held upright goes higher)
    camera.fov = 34; camera.updateProjectionMatrix();
    const need = 3.95 / (Math.tan(17 * Math.PI / 180) * camera.aspect); view.port = camera.aspect < 0.85;
    view.y1 = PAGE ? Math.max(8.7, need * 0.97 * 3.35 / 3.95) : Math.max(9.4, need * 0.97); /* (after a boss, the camera comes closer: the page fills the screen) */ view.y0 = view.y1 + 5.6; placeProps(camera.aspect < 0.85);
  }
  resize(); addEventListener('resize', resize);

  // ---- the story: what is said, and when ----
  const LINES = [
    { t: 'Laissez-moi vous raconter une histoire…', ev: 'line1', sp: 0, li: 0 },
    { t: 'celle d’un sorcier du nom de Titi,', ev: 'tit', sp: 0, li: 1 },
    { t: 'et de ses deux petits cousins.', ev: 'cousins', sp: 0, li: 2 },
  ];
  if (PAGE) LINES.length = 0;
  SP.forEach((S, sp) => S && S.lines.forEach((ln, li) => LINES.push(Object.assign({ sp, li }, ln))));
  let voice = null;
  const pickVoice = () => {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [], fr = vs.filter(v => /^fr/i.test(v.lang));
    const pref = ['Thomas', 'Paul', 'Henri', 'Google français', 'Daniel', 'Nicolas', 'Microsoft Paul', 'Amélie', 'Denise', 'Julie'];
    voice = fr.find(v => pref.some(p => v.name.includes(p)) && /fr-FR/i.test(v.lang)) || fr.find(v => /fr-FR/i.test(v.lang)) || fr[0] || null;
  };
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickVoice) }
  const story = { line: -1, done: false, endAt: null, frac: 0, rows: 0, t1: null, tTit: null, tCou: null, sp: PAGE ? 1 : 0, spAt: PAGE ? 4.4 : 0, ev: {}, chars: {}, turn: null, lineEnd: {} };
  function showLine(i) {
    sub.textContent = ''; band.style.opacity = '1';
    const words = LINES[i].t.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w + ' '; sub.append(s); return s });
    return words;
  }
  function sayLine(i, after) {
    const words = showLine(i); story.line = i; opts.event && opts.event(LINES[i].ev); story.ev[LINES[i].ev] = T;
    if (i === 0) story.t1 = T; if (LINES[i].ev === 'tit') story.tTit = T; if (LINES[i].ev === 'cousins') story.tCou = T;
    const cues = (LINES[i].cues || []).map(c => c.slice()), plain = LINES[i].t.split(' ');
    let shown = 0; story.frac = 0; const reveal = n => {
      for (; shown < Math.min(n, words.length); shown++) words[shown].classList.add('on'); story.frac = shown / words.length;
      story.chars[i] = shown >= words.length ? LINES[i].t.length : plain.slice(0, shown).join(' ').length;
      for (const c of cues) if (!c.done && plain.slice(0, shown).some(w => w.includes(c[0]))) { c.done = 1; story.ev[c[1]] = T; opts.event && opts.event(c[1]) } // (a word that sets the picture going)
    };
    const fallback = () => { // without a voice: the words appear at a storyteller's pace
      words.forEach((w, k) => later(0.3 * k, () => { if (!finished) reveal(k + 1) })); later(0.3 * words.length, () => { story.lineEnd[i] = T }); later(0.3 * words.length + 1.1, () => { if (!finished) after() });
    };
    if (!(window.speechSynthesis && voice && !opts.mute)) { fallback(); return }
    const u = new SpeechSynthesisUtterance(LINES[i].t.replace('…', '.')); u.voice = voice; u.lang = voice.lang; u.rate = 0.88; u.pitch = 0.86; u.volume = 1;
    let gotB = false, ended = false;
    u.onboundary = e => { if (e.name && e.name !== 'word') return; gotB = true; const n = LINES[i].t.slice(0, e.charIndex + 1).split(' ').length; reveal(n) };
    u.onend = () => { if (ended) return; ended = true; reveal(words.length); story.lineEnd[i] = T; setTimeout(() => { if (!finished) after() }, 650) };
    u.onerror = () => { if (ended) return; ended = true; fallback() };
    setTimeout(() => { if (!gotB) words.forEach((w, k) => setTimeout(() => { if (!gotB) reveal(k + 1) }, 260 * k)) }, 400); // (some voices give no word timings)
    setTimeout(() => { if (!ended && !finished) { ended = true; reveal(words.length); after() } }, 9000); // (a voice that never ends)
    speechSynthesis.speak(u);
  }
  function nextLine() {
    const i = story.line + 1;
    if (i >= LINES.length) { story.done = true; if (room) { later(1.6, () => { end.t0 = T; opts.event && opts.event('close') }); return } if (PAGE) { later(0.8, () => { skip.textContent = 'Continuer ▶'; skip.classList.add('go'); skip.focus() }); return } story.endAt = T + 3.2; return } // (the path is drawn, then the camera dives in; after a boss, the player goes on when ready)
    if (LINES[i].sp !== story.sp) { // a new spread: the picture is finished first, then the page turns
      const hold = story.sp === 0 ? Math.max(T + 1.2, (story.tCou || T) + 6.4) : T + 2.6;
      story.turn = { at: hold, to: LINES[i].sp, next: i, t0: null }; return;
    }
    sayLine(i, nextLine);
  }
  // what the pages of a spread look like now
  const since = x => x == null ? -1 : T - x;
  function spreadState(sp) {
    const a = T - story.spAt, S = SP[sp], first = LINES.findIndex(l => l.sp === sp), n = S.lines.length;
    const chars = S.lines.map((l, li) => story.chars[first + li] || 0);
    const lastEnd = story.lineEnd[first + n - 1], P = { start: a };
    for (const l of S.lines) { P[l.ev] = since(story.ev[l.ev]); for (const c of l.cues || []) P[c[1]] = since(story.ev[c[1]]) }
    const writing = story.line >= first && story.line < first + n && chars[story.line - first] < S.lines[story.line - first].t.length;
    return { L: { frame: PAGE ? seg(a, 0, 1.6) : 1, cap: seg(a, PAGE ? 0.4 : 0, 2.4), chars, quill: writing ? 1 : 0 },
      R: { frame: PAGE ? seg(a, 0.1, 1.7) : 1, box: seg(a, PAGE ? 0.3 : 0, 1.6), reveal: seg(a, 0.4, 2.6), P, caption: lastEnd == null ? 0 : clamp((T - lastEnd - 0.4) / 1.6, 0, 1) } };
  }

  // ---- the timeline ----
  const pageClk = { l: 0, r: 0 };
  let T = 0, last = performance.now(), started = false, finished = false, raf = 0, pageClock = -1, beats = { glow: 0, open: 0, page: 0 };
  const gate = document.createElement('div'); gate.className = 'gate';
  const h1 = document.createElement('h1'); h1.textContent = 'Scribble Wizards';
  const go = document.createElement('button'); go.type = 'button'; go.textContent = '▶ Écouter l’histoire';
  const sm = document.createElement('small'); sm.textContent = 'Monte le son 🔊';
  gate.append(h1, go, sm);
  function begin() {
    if (started) return; started = true; opts.start && opts.start();
    gate.style.opacity = '0'; setTimeout(() => gate.remove(), 800); fade.style.opacity = '0'; T = 0;
    if (window.speechSynthesis) { try { speechSynthesis.cancel() } catch (e) {} }
  }
  if (opts.gate) { ov.append(gate); go.addEventListener('click', begin); setTimeout(() => go.focus(), 50); fade.style.opacity = '0.35' } else setTimeout(begin, 30);

  function finish(how) {
    if (finished) return; finished = true;
    if (window.speechSynthesis) { try { speechSynthesis.cancel() } catch (e) {} }
    opts.event && opts.event(how === 'skip' ? 'skip' : 'end');
    ov.style.opacity = '0';
    setTimeout(() => {
      cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true);
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { for (const k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose() }) });
      disposables.forEach(d => d.dispose && d.dispose()); pm.dispose(); renderer.dispose(); try { renderer.forceContextLoss() } catch (e) {}
      ov.remove(); css.remove(); resolve(how);
    }, 950);
  }
  skip.addEventListener('click', () => { if (end.fin) { fade.style.transition = 'opacity .9s'; fade.style.background = '#05030a'; fade.style.opacity = '1'; setTimeout(() => finish('end'), 950); return } if (PAGE && story.done && !room) { if (story.endAt == null) story.endAt = T; return } finish('skip') });
  const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish('skip') } else if (!started && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); begin() } };
  addEventListener('keydown', onKey, true);

  const tmpV = new THREE.Vector3();
  // ---- the end: the book closes, rises, and is set down on the cousins' night table; they sleep under the halo ----
  const finEl = document.createElement('div');
  finEl.style.cssText = 'position:absolute;left:0;right:0;top:2%;text-align:center;pointer-events:none;opacity:0;transition:opacity 2s;color:#f6d670;text-shadow:0 3px 0 #3a2208,0 0 30px rgba(246,214,112,.5)';
  finEl.innerHTML = '<div style="font:700 clamp(54px,9vw,120px)/1 \'SW Cinzel\',Georgia,serif">Fin</div>';
  function sayExtra(text) { // a last line, said in the bedroom (not written in the book)
    sub.textContent = ''; band.style.opacity = '1'; sub.style.opacity = '1'; const words = text.split(' ').map(w => { const sp = document.createElement('span'); sp.textContent = w + ' '; sub.append(sp); return sp });
    const show = n => words.slice(0, n).forEach(w => w.classList.add('on'));
    if (!(window.speechSynthesis && voice && !opts.mute)) { words.forEach((w, k) => later(0.3 * k, () => show(k + 1))); return }
    const u = new SpeechSynthesisUtterance(text.replace(/…/g, '.')); u.voice = voice; u.lang = voice.lang; u.rate = 0.82; u.pitch = 0.86;
    u.onboundary = e => { if (!e.name || e.name === 'word') show(text.slice(0, e.charIndex + 1).split(' ').length) }; u.onend = () => show(words.length); setTimeout(() => show(words.length), 9000); speechSynthesis.speak(u);
  }
  const endCam = new THREE.Vector3(), endLook = new THREE.Vector3();
  function endStep(t) {
    const e = T - end.t0, R = room;
    if (e < 2.7) { // closed, the book rises towards us; a warm light fills everything
      const k = seg(e, 1.4, 2.7); book.position.y = k * k * 6; book.rotation.x = -k * 0.35;
      if (e > 1.4 && !end.lift) { end.lift = 1; opts.event && opts.event('lift') }
      sub.style.opacity = band.style.opacity = String(1 - seg(e, 1.2, 1.8));
      fade.style.transition = 'none'; fade.style.background = 'radial-gradient(ellipse at 50% 50%,#fff8e6 30%,#f0d8a0 100%)'; fade.style.opacity = String(seg(e, 2.0, 2.7));
      return;
    }
    if (!end.room) { // the bedroom: the book above the night table
      end.room = 1; R.group.visible = true; book.scale.setScalar(0.28); book.rotation.set(0, 0.25, 0); flutters.forEach(f => f.piv.visible = false); turner.visible = false;
      for (const c of candleLights) c.L.visible = false; bookLight.visible = false; hemi.intensity = 0.12; moon.intensity = 0.3; scene.environmentIntensity = 0.07; /* (the bedroom at night: dark, lit only by the moon and the night light) */ glowIn.visible = glowHalo.visible = false;
    }
    const BWs = BW * 0.28, drop = seg(e, 2.9, 3.9), bounce = drop < 1 ? (1 - drop) * (1 - drop) * 2.2 : 0;
    book.position.set(R.nightTop.x - BWs / 2, R.nightTop.y + bounce + Math.abs(Math.sin(drop * Math.PI * 2)) * 0.12 * (1 - drop), R.nightTop.z);
    if (drop >= 1 && !end.landed) { end.landed = 1; opts.event && opts.event('land') }
    fade.style.opacity = String(1 - seg(e, 2.7, 3.5));
    // the camera: close over the night table, then it draws back to show the whole room, the beds, the halo
    const k = seg(e, 4.0, 10.5);
    endCam.set(lerp(R.nightTop.x + 0.6, R.nightTop.x + 0.3, k), lerp(3.4, 4.5, k), lerp(-1.6, 6.4, k));
    endLook.set(R.nightTop.x, lerp(1.4, 2.3, k), lerp(-3.5, -2.6, k));
    camera.position.copy(endCam); camera.lookAt(endLook);
    R.update(t, seg(e, 4, 7), camera);
    if (e > 6.2 && !end.said) { end.said = 1; sayExtra('Et c’est ainsi que se termine l’histoire… Bonne nuit, les petits cousins.') }
    if (e > 10.5 && !end.fin) { end.fin = 1; ov.append(finEl); requestAnimationFrame(() => finEl.style.opacity = '1'); opts.event && opts.event('fin'); later(2.2, () => { skip.textContent = 'Continuer ▶'; skip.classList.add('go'); skip.focus() }) }
  }
  // things that happen later on the story's clock (it can be paused, and tested frame by frame)
  const tq = []; const later = (d, fn) => tq.push({ at: T + d, fn });
  let manual = false, tm = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!manual) step(dt, now / 1000, true);
  }
  function step(dt, t, draw) {
    if (started) T += dt;
    for (let k = tq.length - 1; k >= 0; k--) if (T >= tq[k].at) { const f = tq[k].fn; tq.splice(k, 1); f() }
    // the candles breathe
    fMat.uniforms.uTime.value = t;
    for (const c of candleLights) c.L.intensity = c.base * (0.86 + 0.1 * Math.sin(t * 9 + c.ph) + 0.06 * Math.sin(t * 23 + c.ph * 2));
    for (const f of flames) f.scale.y = 1 + 0.08 * Math.sin(t * 14 + f.id);
    // bubbles
    for (const b of bubbles) { b.sd.forEach((s, i) => { s.y += s.v * dt; if (s.y > b.top) { s.y = 0.05; s.a = Math.random() * TAU; s.r = Math.random() * 0.28 } b.arr[i * 3] = Math.cos(s.a) * s.r; b.arr[i * 3 + 1] = s.y; b.arr[i * 3 + 2] = Math.sin(s.a) * s.r }); b.geo.attributes.position.needsUpdate = true }
    // dust drifting
    for (let i = 0; i < NDUST; i++) { da[i * 3 + 1] += Math.sin(t * 0.4 + dsd[i]) * 0.002 + 0.0015; da[i * 3] += Math.cos(t * 0.3 + dsd[i]) * 0.002; if (da[i * 3 + 1] > 5) da[i * 3 + 1] = 0 } dg.attributes.position.needsUpdate = true;
    astro.userData.rings.forEach((r, i) => { r.rotation.x = t * (0.3 + i * 0.17); r.rotation.y = t * (0.21 + i * 0.11) })

    // the circle wakes up (2 → 3.5 s), the book opens (3 → 4.8 s), the pages flutter (3.6 → 6 s)
    const gl = seg(T, 2, 3.5) * (story.endAt ? 1 : 1), op = seg(T, 3.0, 4.8) * (end.t0 == null ? 1 : 1 - seg(T, end.t0, end.t0 + 1.4)); // (at the very end, the book closes)
    glowIn.material.opacity = gl * (0.72 + 0.18 * Math.sin(t * 2.2)); glowHalo.material.opacity = gl * 0.22; inlay.rotation.z = glowIn.rotation.z = T * 0.03;
    if (gl > 0 && !beats.glow) { beats.glow = 1; opts.event && opts.event('glow') }
    left.rotation.z = op * Math.PI; // (around the spine, over to the left)
    left.position.y = HY + Math.sin(op * Math.PI) * 0.25;
    for (const k of corners) k.visible = op < 0.5; // (once turned over they would poke out under the left page)
    spine.position.y = lerp(HY, -0.02, op); spine.scale.set(lerp(1, 0.4, op), 1, lerp(1, 0.25, op)); // (open, the spine goes flat under the gutter)
    if (op > 0 && !beats.open) { beats.open = 1; opts.event && opts.event('open'); burst(90, 1) }
    bookLight.intensity = op * 1.4 * (0.85 + 0.15 * Math.sin(t * 3)); book.position.x = lerp(-BW / 2, 0, op); // (closed, it lies in the middle of the circle; open, its spine does)
    flutters.forEach((f, i) => {
      const a = seg(T, 3.6 + i * 0.32, 4.4 + i * 0.32); f.piv.visible = a > 0 && a < 1; f.piv.rotation.z = a * Math.PI;
      const p = f.g.attributes.position, bend = Math.sin(a * Math.PI) * 0.5;
      for (let k = 0; k < p.count; k++) { const x0 = f.base[k * 3], u = (x0 + (BW - 0.1) / 2) / (BW - 0.1); p.setZ(k, -bend * Math.sin(u * Math.PI * 0.9) * u) }
      p.needsUpdate = true;
      if (a > 0.05 && pageClock < i) { pageClock = i; opts.event && opts.event('page') }
    });
    // the words on the left page write themselves; the drawing appears on the right page
    { // the pages, painted as the story goes (repainted about 20 times a second while something moves on them)
      const R0 = ROW_LINES.start, RN = ROW_LINES.count, target = story.line < 0 ? 0 : story.done || story.line > 2 ? ROW_LINES.total : R0[story.line] + RN[story.line] * story.frac;
      story.rows += (target - story.rows) * Math.min(1, dt * 5);
      const since = x => x == null ? 0 : T - x;
      const L = { frame: seg(T, 4.3, 6.4), cap: seg(T, 5.0, 7.4), rows: story.rows, quill: story.done && Math.abs(story.rows - ROW_LINES.total) < 0.05 ? 0 : 1 };
      const kd = since(story.tCou);
      const R = { frame: seg(T, 4.5, 6.6), box: seg(T, 4.9, 6.6), sky: clamp(since(story.t1) / 2.6, 0, 1), tit: clamp(since(story.tTit) / 2.8, 0, 1), kidsLine: clamp(kd / 2.2, 0, 1), kidsColor: clamp((kd - 1.6) / 2.4, 0, 1), caption: clamp((kd - 3.6) / 1.8, 0, 1) };
      const busyL = L.frame < 1 || L.cap < 1 || Math.abs(story.rows - target) > 0.01 || (L.rows > 0 && L.rows < ROW_LINES.total);
      const busyR = R.frame < 1 || (R.sky > 0 && R.sky < 1) || (R.tit > 0 && R.tit < 1) || (R.kidsLine > 0 && R.kidsLine < 1) || (R.kidsColor > 0 && R.kidsColor < 1) || (R.caption > 0 && R.caption < 1);
      if (T > 4.2 && story.sp === 0 && !(story.turn && story.turn.t0 != null)) {
        pageClk.l += dt; pageClk.r += dt;
        if (pageClk.l > (busyL ? 0.05 : 0.12)) { pageClk.l = 0; lpC.getContext('2d').drawImage(leftPage(L, t), 0, 0); lpT.needsUpdate = true } // (the gold letter keeps gleaming)
        if (pageClk.r > (busyR ? 0.05 : 0.2)) { pageClk.r = 0; rpC.getContext('2d').drawImage(rightPage(R, opts.drawWiz, t), 0, 0); rpT.needsUpdate = true } // (the monster's eye keeps looking around)
      }
    }
    // the later spreads
    if (story.sp > 0 && T > 4.2 && !(story.turn && story.turn.t0 != null)) {
      const S = spreadState(story.sp); pageClk.l += dt; pageClk.r += dt;
      if (pageClk.l > 0.06) { pageClk.l = 0; lpC.getContext('2d').drawImage(leftStory(SP[story.sp], S.L, t, pnum(story.sp, -1)), 0, 0); lpT.needsUpdate = true }
      if (pageClk.r > 0.05) { pageClk.r = 0; rpC.getContext('2d').drawImage(rightStory(SP[story.sp], S.R, opts.drawWiz, t, pnum(story.sp, 1)), 0, 0); rpT.needsUpdate = true }
    }
    // the page turns: 1.5 s, over to the left
    if (story.turn && T >= story.turn.at) {
      const tr = story.turn;
      if (tr.t0 == null) {
        tr.t0 = T; opts.event && opts.event('page');
        tfC.getContext('2d').drawImage(rpC, 0, 0); tfT.needsUpdate = true;
        const blankL = leftStory(SP[tr.to], { frame: 1, cap: 0, chars: [], quill: 0 }, t, pnum(tr.to, -1)); tbC.getContext('2d').drawImage(blankL, 0, 0); tbT.needsUpdate = true;
        rpC.getContext('2d').drawImage(rightStory(SP[tr.to], { frame: 1, box: 0, reveal: 0, P: {}, caption: 0 }, null, t, pnum(tr.to, 1)), 0, 0); rpT.needsUpdate = true;
        turner.visible = true;
      }
      const k = seg(T, tr.t0, tr.t0 + 1.5); turner.rotation.z = k * Math.PI;
      const p = turnGeo.attributes.position, bend = Math.sin(k * Math.PI) * 0.55;
      for (let i = 0; i < p.count; i++) { const x0 = turnBase[i * 3], u = (x0 + (BW - 0.08) / 2) / (BW - 0.08); p.setZ(i, 0.1 * Math.pow(1 - u, 3) * (1 - Math.min(1, k * 4)) - bend * Math.sin(u * Math.PI * 0.9) * u) } // (it starts on the curve of the page near the spine)
      p.needsUpdate = true; turnGeo.computeVertexNormals();
      if (k >= 1) {
        lpC.getContext('2d').drawImage(tbC, 0, 0); lpT.needsUpdate = true; turner.visible = false;
        story.sp = tr.to; story.spAt = T; story.turn = null; pageClk.l = pageClk.r = 1;
        story.say = { i: tr.next, at: T + 1.1 }; // (the initial is gilded first)
      }
    }
    if (story.say && T >= story.say.at) { const i = story.say.i; story.say = null; sayLine(i, nextLine) }
    if (T > 5.2 && story.line < 0) nextLine();
    // sparks
    for (let i = 0; i < NSP; i++) { const p = sv[i]; if (p.l > 0) { p.l -= dt; p.vy -= 0.6 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt } else p.y = -10; sa[i * 3] = p.x; sa[i * 3 + 1] = p.y; sa[i * 3 + 2] = p.z }
    sg.attributes.position.needsUpdate = true; if (op > 0.2 && op < 1 && Math.random() < 0.5) burst(2, 0.7); if (T > 5 && Math.random() < 0.08) burst(1, 0.5);
    // the camera: down from above, closer to the book; at the end, into the drawing
    const d = seg(T, 0, 7.5), endK = story.endAt ? seg(T, story.endAt, story.endAt + 1.8) : 0;
    const cy = lerp(view.y0, view.y1, d), cz = cy * 0.36; // (about 20° off straight down: flasks, candles and rings show in profile)
    camera.position.set(lerp(Math.sin(t * 0.15) * 0.15, 1.45, endK), lerp(cy, 1.6, endK * endK), lerp(cz, 0.3, endK));
    camera.lookAt(tmpV.set(lerp(0, 1.45, endK), 0, lerp(view.port ? 1.1 : PAGE ? 0.75 : 0.35, 0.2, endK))); /* (after a boss the book sits higher, above the subtitles) */ // (on a phone, the book sits a little higher)
    if (endK > 0.05) { sub.style.opacity = String(Math.max(0, 1 - endK * 3)); band.style.opacity = sub.style.opacity }
    if (endK > 0.75) fade.style.opacity = String((endK - 0.75) * 4), fade.style.background = 'radial-gradient(ellipse at 50% 50%,#f8eed6 35%,#e9cf98 100%)', fade.style.transition = 'none';
    if (story.endAt && T > story.endAt + 1.9) finish('end');
    if (end.t0 != null) endStep(t);
    if (draw) renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);
  if (opts.debug) Object.assign(opts.debug, { seek: s => { if (!started) begin(); T = s }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height }), finish, manual: () => { manual = true; tm = performance.now() / 1000 }, advance: (sec, st = 0.05) => { for (let a = 0; a < sec - 1e-6; a += st) { tm += st; step(st, tm, a + st >= sec - 1e-6) } }, jump: i => { story.turn = null; story.sp = LINES[i].sp; story.spAt = T; story.line = i - 1; turner.visible = false; story.say = { i, at: T + 0.2 } }, state: () => ({ T, sp: story.sp, line: story.line, turn: !!story.turn, ev: Object.assign({}, story.ev, end.t0 != null ? { E: end.t0 } : {}) }), page: (side, st, tt) => (side < 0 ? leftPage(st, tt || 0) : rightPage(st, opts.drawWiz, tt || 0)).toDataURL('image/jpeg', .9) })
}

window.SWIntro = { play, bossPage, scene };
// (shared with the finale's 3D scenes, scene_*.js)
export { TAU, clamp, ease, seg, lerp, rng, cnv, tex, leatherMaps, coverTexture, parchment, glowTexture, circleArt };
