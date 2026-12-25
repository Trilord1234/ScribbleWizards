// =========================================================================================
// Scribble Wizards 5.0 — THE FORBIDDEN CODEX (scene 'codex'), after the end credits.
// « De retour à la maison, Titi retrouve enfin son vrai grimoire. » We ARE Titi (first person), in the
// cousins' bedroom at night (room.js: the beds, the sleeping cousins, the night-light halo, the moon).
// « Chut… » — we tiptoe to the old wooden wardrobe (the story's: « l'armoire grince »), open it: it
// creaks, a cousin stirs (we freeze)… sleeps again. On the shelf, glowing violet, the Codex Interdit,
// chained and sealed. We take it out. QTE: tap fast (or hold) to break the seal — three runes light up
// one by one, each one bursts a chain; the padlock breaks, the book opens in a burst of light, its pages
// flutter, its magic circle rises: « Le Codex Interdit est à toi ! » → back to the game.
// window.SWIntro.scene('codex', { low, mute, reduce, colors, event(name, data), debug })
//   → Promise: 'end' | 'skip' | 'nogl' (no WebGL, or it failed: the game plays its 2D way) | 'busy'
// Skip: the « Passer » button or Escape only (taps are the QTE's). When not skipped, it waits for the QTE.
// =========================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TAU, clamp, seg, lerp, rng, cnv, tex, leatherMaps, parchment, glowTexture, circleArt } from './intro.js';
import { buildRoom } from './room.js';
// the easter eggs (Trilord's own drawings, transparent PNGs, small webp copies (192 px), bundled with --loader:.webp=dataurl; the PNGs are the originals)
import EGG_TETO from './eggs/tetopear.webp';
import EGG_LEAF from './eggs/leaf.webp';
import EGG_DORO from './eggs/doro.webp';

const GLY = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const back = t => { t = clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) };
function shadeHex(h, f) { const c = new THREE.Color(h), t = f < 0 ? 0 : 1, p = Math.abs(f); c.r += (t - c.r) * p; c.g += (t - c.g) * p; c.b += (t - c.b) * p; return '#' + c.getHexString() }
function starPath(g, x, y, R) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * TAU, rr = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath(); g.fill() }

let BUSY = false;
export function codex(opts = {}) {
  if (BUSY) return Promise.resolve('busy');
  BUSY = true;
  return new Promise(res => {
    const resolve = r => { BUSY = false; res(r) };
    try { run(opts, resolve) } catch (e) { console.error('[codex]', e); for (const id of ['swcodex', 'swcodexcss']) { const el = document.getElementById(id); if (el) el.remove() } resolve('nogl') }
  });
}

// ---------- textures ----------
function woodCanvas(base = '#b07a4c', seed = 3) { // vertical planks, soft grain (the story's wardrobe colours)
  const [c, g] = cnv(256, 512), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${r() < 0.5 ? '90,50,20' : '220,170,110'},${0.08 + r() * 0.12})`; g.lineWidth = 1 + r() * 2; const x = r() * 256; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 8 - r() * 16, 170, x - 8 + r() * 16, 340, x + 4 - r() * 8, 512); g.stroke() }
  for (let i = 0; i < 4; i++) { const x = 20 + r() * 216, y = 40 + r() * 430; g.strokeStyle = 'rgba(80,45,18,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 5 + r() * 4, 12 + r() * 10, 0, 0, TAU); g.stroke() }
  return c;
}
function coverCanvas() { // the Codex: dark violet leather, gold frame and corners, a magic circle, runes (drawRelicCodex's look)
  const W = 512, H = 672, lea = leatherMaps('#3a1260', 7), [c, g] = cnv(W, H);
  g.fillStyle = g.createPattern(lea.c, 'repeat'); g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(58,18,96,.55)'; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H * 0.45, 60, W / 2, H / 2, 420); v.addColorStop(0, 'rgba(140,70,220,.22)'); v.addColorStop(1, 'rgba(8,0,20,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#c99a3a'; g.lineWidth = 7; g.strokeRect(38, 38, W - 76, H - 76); g.lineWidth = 2.5; g.strokeRect(54, 54, W - 108, H - 108);
  g.fillStyle = '#c99a3a'; for (const [x, y] of [[0, 0], [W - 70, 0], [0, H - 70], [W - 70, H - 70]]) { g.beginPath(); g.roundRect(x + 6, y + 6, 58, 58, 10); g.fill(); g.fillStyle = '#8a6420'; g.beginPath(); g.arc(x + 35, y + 35, 9, 0, TAU); g.fill(); g.fillStyle = '#c99a3a' }
  circleArt(g, W / 2, H * 0.44, 168, '#c99a3a', 4);
  g.fillStyle = '#e0c2ff'; g.font = '900 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 7; i++) g.fillText(GLY[(i * 5) % GLY.length], W / 2 - 150 + i * 50, H - 104);
  return c;
}
function coverGlowCanvas() { // what glows on the cover (its emissive map): the circle and the runes
  const W = 512, H = 672, [c, g] = cnv(W, H); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  circleArt(g, W / 2, H * 0.44, 168, '#b04dff', 4);
  g.fillStyle = '#d9a6ff'; g.font = '900 30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 7; i++) g.fillText(GLY[(i * 5) % GLY.length], W / 2 - 150 + i * 50, H - 104);
  return c;
}
function eyeDraw(g, open, look, blink) { // the eye on the cover (it opens as the seal breaks)
  g.clearRect(0, 0, 256, 160); g.save(); g.translate(128, 80); const s = Math.max(0.04, open * blink);
  g.save(); g.scale(1, s); g.fillStyle = '#f2e6d0'; g.beginPath(); g.ellipse(0, 0, 100, 56, 0, 0, TAU); g.fill();
  g.clip(); g.fillStyle = '#ff3b6b'; g.beginPath(); g.arc(look * 18, 0, 34, 0, TAU); g.fill(); g.fillStyle = '#05000a'; g.beginPath(); g.ellipse(look * 18, 0, 7, 28, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(look * 18 - 12, -12, 7, 0, TAU); g.fill(); g.restore();
  g.lineWidth = 7; g.strokeStyle = '#12031f'; g.beginPath(); g.ellipse(0, 0, 100, 56 * s, 0, 0, TAU); g.stroke();
  g.restore();
}
function pageCanvas(side) { // inside the Codex: rune circles, and the rules (the Codex's gameplay: QUAND, TANT QUE, ET, OU, NON)
  const [c, g] = parchment(512, 672, side > 0 ? 41 : 43);
  g.strokeStyle = 'rgba(90,26,138,.55)'; g.lineWidth = 3; g.strokeRect(26, 26, 460, 620);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (side < 0) {
    circleArt(g, 256, 250, 150, 'rgba(90,26,138,.85)', 3.2);
    g.fillStyle = '#5a1a8a'; g.font = '900 40px serif'; for (let i = 0; i < 6; i++) g.fillText(GLY[(i * 7 + 2) % GLY.length], 106 + i * 60, 470);
    g.font = '700 30px Georgia, serif'; g.fillStyle = '#3a1260'; g.fillText('Codex Interdit', 256, 548);
    g.font = 'italic 22px Georgia, serif'; g.fillStyle = 'rgba(58,18,96,.75)'; g.fillText('— grimoire de Titi —', 256, 590);
  } else {
    const rows = [['QUAND', '#b04dff'], ['TANT QUE', '#e0457b'], ['ET', '#2a8a5a'], ['OU', '#c07a10'], ['NON', '#3a6ad0']];
    rows.forEach(([w, col], i) => { const y = 92 + i * 104; g.fillStyle = col; g.font = '900 38px Nunito, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(w, 60, y); g.strokeStyle = 'rgba(90,26,138,.4)'; g.lineWidth = 2; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(60, y + 30 + k * 22); g.lineTo(450 - k * 70, y + 32 + k * 22); g.stroke() } g.fillStyle = '#5a1a8a'; g.font = '900 30px serif'; g.textAlign = 'center'; g.fillText(GLY[(i * 5 + 3) % GLY.length], 430, y) });
  }
  return c;
}
function glyphCanvas(ch, rgb) {
  const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${rgb},.75)`); gr.addColorStop(0.45, `rgba(${rgb},.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.font = '900 64px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = 'rgba(30,0,50,.7)'; g.strokeText(ch, 64, 68); g.fillStyle = '#fff6ff'; g.fillText(ch, 64, 68); return c;
}
function magicCircleCanvas() { // the Codex's circle, rising from the open pages (violet and gold, on black: additive)
  const [c, g] = cnv(512, 512); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512);
  g.shadowColor = '#b04dff'; g.shadowBlur = 18; circleArt(g, 256, 256, 220, '#d9a6ff', 5); g.shadowBlur = 0;
  g.fillStyle = '#ffd76e'; g.font = '900 34px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.save(); g.translate(256 + Math.cos(a) * 184, 256 + Math.sin(a) * 184); g.rotate(a + Math.PI / 2); g.fillText(GLY[(i * 7) % GLY.length], 0, 0); g.restore() }
  return c;
}
function bubbleCanvas(text, w = 512, h = 192) { // a soft speech cloud (« mmh… »)
  const [c, g] = cnv(w, h); g.fillStyle = 'rgba(255,250,240,.92)'; g.strokeStyle = '#3a2a5a'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.44, h * 0.34, 0, 0, TAU); g.fill(); g.stroke();
  for (const [x, y, r] of [[w * 0.3, h * 0.86, 12], [w * 0.22, h * 0.97, 7]]) { g.beginPath(); g.arc(x, y - 6, r, 0, TAU); g.fill(); g.stroke() }
  g.fillStyle = '#3a2a5a'; g.font = `italic 700 ${h * 0.3}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h * 0.43); return c;
}

function run(opts, resolve) {
  const low = !!opts.low, RM = opts.reduce != null ? !!opts.reduce : (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) { return false } })();
  const ev = (n, d) => { try { opts.event && opts.event(n, d) } catch (e) {} };

  // ---------- the overlay ----------
  const css = document.createElement('style'); css.id = 'swcodexcss';
  css.textContent = `
  #swcodex{position:fixed;inset:0;z-index:10000;background:#05030a;overflow:hidden;opacity:0;transition:opacity .7s;touch-action:none;user-select:none;-webkit-user-select:none}
  #swcodex canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #swcodex .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 50%,rgba(4,2,14,.7) 100%)}
  #swcodex .flash{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,rgba(255,248,255,1) 0%,rgba(220,170,255,.8) 40%,rgba(140,70,220,.3) 100%);opacity:0;mix-blend-mode:screen}
  #swcodex .fade{position:absolute;inset:0;pointer-events:none;background:#05030a;opacity:0}
  #swcodex .say{position:absolute;left:50%;top:max(14px,10vh);transform:translateX(-50%);max-width:86vw;white-space:normal!important;text-align:center;background:radial-gradient(ellipse,rgba(8,4,24,.55) 40%,rgba(8,4,24,0) 75%);padding:10px 34px;font:italic 700 clamp(18px,3.2vw,34px)/1.2 Georgia,serif;color:#fff3d8;text-shadow:0 2px 0 #1a0a2a,0 0 12px rgba(20,10,40,.9);opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}
  #swcodex .qp{position:absolute;left:0;right:0;top:max(12px,5vh);text-align:center;font:900 clamp(20px,3.6vw,40px)/1.15 Nunito,system-ui,sans-serif;color:#ffe7a8;text-shadow:0 3px 0 #2a0a40,0 0 4px #2a0a40,0 0 22px rgba(176,77,255,.7);opacity:0;transition:opacity .35s,transform .15s;pointer-events:none}
  #swcodex .qp.pop{transform:scale(1.06)}
  #swcodex .ring{position:absolute;left:0;top:0;width:10px;height:10px;pointer-events:none;opacity:0;transition:opacity .3s}
  #swcodex .ring svg{width:100%;height:100%;overflow:visible}
  #swcodex .tap{position:absolute;left:50%;bottom:-6%;transform:translateX(-50%);font:900 clamp(14px,2.2vw,22px)/1 Nunito,system-ui,sans-serif;color:#fff;background:rgba(120,40,200,.75);border:3px solid #ffd76e;border-radius:999px;padding:6px 14px;white-space:nowrap;animation:swcxp .5s ease-in-out infinite alternate}
  @keyframes swcxp{from{transform:translateX(-50%) scale(1)}to{transform:translateX(-50%) scale(1.1)}}
  #swcodex .ttl{position:absolute;left:0;right:0;top:6%;text-align:center;font:900 clamp(26px,5vw,62px)/1.1 Nunito,system-ui,sans-serif;color:#ffe7a8;text-shadow:0 3px 0 #2a0a40,0 0 5px #2a0a40,0 0 30px rgba(176,77,255,.8);opacity:0;transition:opacity .8s;pointer-events:none}
  #swcodex .sub{position:absolute;left:4%;right:4%;bottom:calc(max(14px,2vw) + 54px);text-align:center;font:800 clamp(12px,2vw,22px)/1.3 Nunito,system-ui,sans-serif;color:#f0e6ff;text-shadow:0 2px 0 #1a0a2a,0 0 10px rgba(20,10,40,.95);opacity:0;transition:opacity .8s;pointer-events:none}
  #swcodex .sub b{color:#ffd76e}
  #swcodex .skip{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 19px "SW Fell",Georgia,serif;color:#e8dcff;background:rgba(20,10,40,.6);border:1px solid rgba(200,170,255,.45);border-radius:999px;padding:10px 18px;cursor:var(--c-ptr,pointer);z-index:2}
  #swcodex .skip.off{opacity:0;pointer-events:none;visibility:hidden}
  #swcodex .skip.go{font:900 20px Nunito,system-ui,sans-serif;font-style:normal;color:#2a0a40;background:#ffd76e;border-color:#fff3b0;animation:swcxp2 .7s ease-in-out infinite alternate}
  @keyframes swcxp2{from{transform:scale(1)}to{transform:scale(1.07)}}
  #swcodex .hand{position:absolute;left:0;top:0;width:clamp(56px,11vh,88px);height:clamp(56px,11vh,88px);pointer-events:none;opacity:0;transition:opacity .3s}
  #swcodex .hand.on{opacity:1}
  #swcodex .hand svg{width:100%;height:100%;animation:swcxt .45s ease-in-out infinite alternate}
  @keyframes swcxt{from{transform:translate(0,0) scale(1)}to{transform:translate(-6px,-10px) scale(.92)}}
  #swcodex .skip:hover,#swcodex .skip:focus-visible{background:rgba(60,30,110,.8);outline:2px solid #d9a6ff}
  @media (prefers-reduced-motion: reduce){#swcodex .tap{animation:none}}`;
  const ov = document.createElement('div'); ov.id = 'swcodex'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Le Codex Interdit');
  const mk = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e };
  const canvas = document.createElement('canvas'), vig = mk('vig'), flashEl = mk('flash'), fadeEl = mk('fade'), say = mk('say'), qp = mk('qp'), ring = mk('ring'), ttl = mk('ttl'), sub = mk('sub'), skip = mk('skip', 'button');
  skip.type = 'button'; skip.textContent = 'Passer ⏭'; ttl.textContent = 'Le Codex Interdit est à toi !';
  sub.innerHTML = 'Écris des règles (<b>QUAND</b>, <b>TANT QUE</b>, <b>ET</b>, <b>OU</b>, <b>NON</b>…) pour contrôler tes boules.<br>Ouvre ton grimoire : onglet <b>📕 Codex</b>';
  qp.setAttribute('aria-live', 'polite'); say.setAttribute('aria-live', 'polite');
  const RR = 46, RC = TAU * RR;
  ring.innerHTML = `<svg viewBox="-60 -60 120 120"><circle r="${RR}" fill="rgba(20,0,40,.25)" stroke="rgba(40,10,70,.75)" stroke-width="13"/><circle class="arc" r="${RR}" fill="none" stroke="#ffd76e" stroke-width="9" stroke-linecap="round" transform="rotate(-90)" stroke-dasharray="${RC}" stroke-dashoffset="${RC}" style="filter:drop-shadow(0 0 4px #b04dff)"/>${[0, 1, 2].map(i => { const a = -Math.PI / 2 + (i + 1) / 3 * TAU; return `<circle class="nk" r="5" cx="${(Math.cos(a) * RR).toFixed(1)}" cy="${(Math.sin(a) * RR).toFixed(1)}" fill="#3a1260" stroke="#e0c2ff" stroke-width="2"/>` }).join('')}</svg><div class="tap"></div>`;
  const hand = mk('hand'); hand.innerHTML = '<svg viewBox="0 0 64 64"><rect x="14" y="2" width="14" height="34" rx="7" fill="#ffd9b8" stroke="#1a0a2a" stroke-width="3"/><circle cx="30" cy="42" r="18" fill="#ffd9b8" stroke="#1a0a2a" stroke-width="3"/><rect x="14" y="8" width="14" height="10" fill="#ffd9b8"/><path d="M18 4 a5 5 0 0 1 6 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></svg>';
  const arcEl = ring.querySelector('.arc'), nks = [...ring.querySelectorAll('.nk')], tapEl = ring.querySelector('.tap');
  ov.append(canvas, vig, flashEl, say, ring, hand, qp, ttl, sub, fadeEl, skip); document.body.append(css, ov);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
    if (!renderer.getContext()) throw new Error('no gl');
  } catch (e) { ov.remove(); css.remove(); resolve('nogl'); return }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x07061a);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.03, 80); camera.rotation.order = 'YXZ'; scene.add(camera);
  const disposables = []; const keep = o => { disposables.push(o); return o };
  const M = o => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o));

  // ---------- the bedroom (room.js), here at the origin ----------
  const room = buildRoom(keep, low); room.group.position.x = 0; room.group.visible = true; scene.add(room.group);
  const heads = []; room.group.traverse(o => { if (o.isSprite && Math.abs(o.scale.x - 1.6) < 1e-3) heads.push({ m: o, x0: o.position.x }) });
  const hemi = new THREE.HemisphereLight(0x7880c8, 0x281830, 0.55); scene.add(hemi);
  const fill = new THREE.PointLight(0x9098e0, 3.2, 11, 1.2); fill.position.set(3.2, 4.6, 3.6); scene.add(fill);
  const wLight = new THREE.PointLight(0xa8b0ff, 3.4, 6.5, 1.4); wLight.position.set(4.3, 4.4, 1.6); scene.add(wLight); // (the moon on the wardrobe) // (a little moonlight on our side of the room)

  // ---------- the old wooden wardrobe (on the right wall) ----------
  const WD = new THREE.Group(); WD.position.set(6.35, 0, 2.5); WD.rotation.y = -Math.PI / 2; scene.add(WD);
  const AWW = 2.6, AWH = 4.3, AWD = 1.2; // width (along the wall), height, depth
  const wood = M({ map: keep(tex(woodCanvas('#b07a4c', 3))), roughness: 0.75 }), woodD = M({ map: keep(tex(woodCanvas('#8a5a34', 5))), roughness: 0.8 });
  const inner = M({ color: 0x1c1428, roughness: 0.95 }), gold = M({ color: 0xffd76e, metalness: 0.8, roughness: 0.3, emissive: 0x3a2800, emissiveIntensity: 0.5 });
  const wadd = (geo, mat, x, y, z, parent = WD) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m };
  wadd(new THREE.BoxGeometry(AWW, AWH - 0.4, 0.06), inner, 0, 0.3 + (AWH - 0.4) / 2, -AWD / 2 + 0.03); // back
  for (const s of [-1, 1]) wadd(new RoundedBoxGeometry(0.1, AWH - 0.3, AWD, 2, 0.03), wood, s * (AWW / 2 - 0.05), 0.25 + (AWH - 0.3) / 2, 0);
  wadd(new RoundedBoxGeometry(AWW + 0.24, 0.26, AWD + 0.2, 2, 0.06), woodD, 0, AWH + 0.08, 0.02); // the crown (the story's dark top band)
  wadd(new RoundedBoxGeometry(AWW + 0.1, 0.12, AWD + 0.1, 2, 0.04), wood, 0, AWH - 0.1, 0.02);
  wadd(new RoundedBoxGeometry(AWW, 0.3, AWD, 2, 0.05), woodD, 0, 0.4, 0); // plinth
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) wadd(new THREE.CylinderGeometry(0.09, 0.06, 0.25, 10), woodD, x * (AWW / 2 - 0.15), 0.125, z * (AWD / 2 - 0.15));
  const SHY = [1.35, 2.25, 3.25]; for (const y of SHY) wadd(new THREE.BoxGeometry(AWW - 0.2, 0.06, AWD - 0.1), wood, 0, y, -0.02);
  // what else is in it: folded pyjamas, a shoe box, a teddy's ear peeking out
  { const cl = [0xf59ac4, 0x8cc8f2, 0xc7a6f0, 0xffe28a]; cl.forEach((c, i) => wadd(new RoundedBoxGeometry(0.7, 0.13, 0.6, 2, 0.05), M({ color: c, roughness: 0.95 }), -0.6, SHY[0] + 0.1 + i * 0.13, 0.0));
    wadd(new RoundedBoxGeometry(0.8, 0.4, 0.55, 2, 0.04), M({ color: 0xe07a5a }), 0.55, SHY[0] + 0.23, -0.05);
    const ted = M({ color: 0xb8865a, roughness: 1 }); wadd(new THREE.SphereGeometry(0.28, 16, 12), ted, 0.7, SHY[2] + 0.3, -0.1); for (const s of [-1, 1]) wadd(new THREE.SphereGeometry(0.1, 10, 8), ted, 0.7 + s * 0.2, SHY[2] + 0.56, -0.1);
    wadd(new RoundedBoxGeometry(0.9, 0.12, 0.6, 2, 0.04), M({ color: 0x6a8a5a }), -0.5, SHY[2] + 0.09, -0.05);
    wadd(new THREE.CylinderGeometry(0.02, 0.02, AWW - 0.25, 6), gold, 0, 4.0, 0.0).rotation.z = Math.PI / 2; } // (the hanging rail)
  // the doors: hinged at the outer edges, an inset panel, a gold knob near the middle
  const DW = AWW / 2 - 0.04, DH = AWH - 0.62, doors = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * (AWW / 2 - 0.02), 0.55 + DH / 2, AWD / 2 + 0.04); WD.add(piv);
    const d = wadd(new RoundedBoxGeometry(DW, DH, 0.08, 2, 0.03), wood, -s * DW / 2, 0, 0, piv);
    wadd(new RoundedBoxGeometry(DW - 0.32, DH * 0.42, 0.04, 2, 0.02), woodD, -s * DW / 2, DH * 0.22, 0.045, piv);
    wadd(new RoundedBoxGeometry(DW - 0.32, DH * 0.3, 0.04, 2, 0.02), woodD, -s * DW / 2, -DH * 0.25, 0.045, piv);
    wadd(new THREE.SphereGeometry(0.07, 14, 10), gold, -s * (DW - 0.16), -0.05, 0.1, piv);
    doors.push({ piv, s, d });
  }
  const insideL = new THREE.PointLight(0x9a66ff, 0, 4, 1.8); insideL.position.set(0, SHY[1] + 0.6, 0.1); WD.add(insideL);

  // ---------- easter eggs (small, discreet): TetoPear on the shelf, Leaf bonked by the door, Doro waddling by ----------
  const eggTex = (url, sp) => { // (alpha eroded a little and premultiplied on upload: no light fringe; the sprite shows once loaded)
    const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; const im = new Image();
    im.onload = () => { try { const [c, g] = cnv(im.width, im.height); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), a = d.data; for (let k = 3; k < a.length; k += 4) { const v = (a[k] - 110) / 145; a[k] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255; if (a[k] < 250) { a[k - 3] *= 0.7; a[k - 2] *= 0.7; a[k - 1] *= 0.7 } } g.putImageData(d, 0, 0); t.image = c } catch (e) { t.image = im } t.needsUpdate = true; sp.userData.ready = true };
    im.src = url; return keep(t);
  };
  const eggSpr = (url, w, h, tint, parent) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ color: tint, transparent: true, premultipliedAlpha: true, alphaTest: 0.1, toneMapped: false })); sp.material.map = eggTex(url, sp); sp.scale.set(w, h, 1); sp.userData.w = w; sp.userData.h = h; sp.visible = false; parent.add(sp); return sp };
  const teto = eggSpr(EGG_TETO, 0.34, 0.52, 0xb4a6d6, WD); teto.position.set(-0.8, SHY[1] + 0.03 + 0.26, 0.05); // (among the things on the middle shelf)
  const leaf = eggSpr(EGG_LEAF, 0.46, 0.43, 0xa8a8d0, WD); leaf.visible = false; // (she listens at the doors' crack…)
  const doro = eggSpr(EGG_DORO, 0.62, 0.54, 0x9896c6, scene); doro.visible = false; // (…and Doro waddles between the beds)
  const starC = (() => { const [c, g] = cnv(64, 64); g.fillStyle = '#ffe28a'; starPath(g, 32, 32, 28); g.lineWidth = 3; g.strokeStyle = '#3a2208'; g.stroke(); return c })();
  const bonkStars = [0, 1, 2].map(() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(starC)), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 })); sp.scale.setScalar(0.09); WD.add(sp); return sp });
  const bonkTxt = (() => { const [c, g] = cnv(256, 128); g.font = '900 72px "Comic Sans MS", "Comic Neue", Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#2a0a40'; g.strokeText('bonk !', 128, 64); g.fillStyle = '#ffd76e'; g.fillText('bonk !', 128, 64); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(c)), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 })); sp.scale.set(0.5, 0.25, 1); sp.renderOrder = 8; WD.add(sp); return sp })();
  const LEAF0 = new THREE.Vector3(-0.42, 2.62, 0.88), EGG = { bonk: 0, pv: new THREE.Vector3(), v: new THREE.Vector3() };
  function eggsStep(dt, t) {
    // TetoPear: seen from the side at first; as the doors open, it turns to face us (pouic) with a little hop
    const tk = seg(T, OP1 + 0.5, OP1 + 0.95); teto.visible = !!teto.userData.ready;
    teto.scale.set(teto.userData.w * (0.64 + 0.36 * tk), teto.userData.h * (1 + Math.sin(tk * Math.PI) * 0.12), 1);
    teto.position.y = SHY[1] + 0.03 + 0.26 + Math.sin(tk * Math.PI) * 0.05; teto.material.rotation = RM ? 0 : Math.sin(t * 1.3) * 0.04 * tk;
    if (tk > 0.5 && !EGG.pouic) { EGG.pouic = 1; ev('pouic') }
    // Leaf: flutters in front of the doors and puts her ear to the crack… the left door swings open: BONK
    const doorA = -doors[0].piv.rotation.y; // (0 → 1.9)
    if (!EGG.bonk) {
      const k = seg(T, ST1 - 0.45, ST1 - 0.05); leaf.visible = k > 0 && !!leaf.userData.ready;
      leaf.position.set(lerp(-1.7, LEAF0.x, k), LEAF0.y + (RM ? 0 : Math.sin(t * 5) * 0.03), LEAF0.z); leaf.material.rotation = -0.18 * k; leaf.material.opacity = k;
      if (leaf.visible && doorA >= Math.atan2(LEAF0.z - doors[0].piv.position.z, LEAF0.x - doors[0].piv.position.x)) {
        EGG.bonk = T; ev('bonk'); EGG.v.set(-1.1, 0.8, 1.7); EGG.pv.copy(leaf.position);
        leaf.getWorldPosition(V); burst(V, low ? 8 : 16, 1.0, { c: [1, 0.9, 0.5], l: 0.5, s: 0.015 });
      }
    } else {
      const e = T - EGG.bonk;
      EGG.v.y -= 4.5 * dt; leaf.position.addScaledVector(EGG.v, dt);
      const sq = Math.exp(-e * 6); leaf.scale.set(leaf.userData.w * (1 + 0.45 * sq), leaf.userData.h * (1 - 0.45 * sq), 1); // (squashed flat by the door)
      leaf.material.rotation += (RM ? 3 : 9) * dt; leaf.material.opacity = 1 - seg(e, 0.55, 0.85); leaf.visible = e < 0.9 && !!leaf.userData.ready;
      bonkStars.forEach((st, i) => { const a = e * 9 + i / 3 * TAU; st.position.copy(leaf.position); st.position.x += Math.cos(a) * 0.16; st.position.y += 0.2 + Math.sin(a) * 0.05; st.position.z += 0.05; st.material.opacity = Math.sin(clamp(e / 0.8, 0, 1) * Math.PI) });
      bonkTxt.position.set(EGG.pv.x + 0.25, EGG.pv.y + 0.3 + e * 0.12, EGG.pv.z + 0.1); bonkTxt.material.opacity = Math.sin(clamp(e / 0.7, 0, 1) * Math.PI); bonkTxt.scale.set(0.5 * (0.7 + 0.3 * back(e / 0.2)), 0.25 * (0.7 + 0.3 * back(e / 0.2)), 1);
    }
    // Doro: waddles once between the beds while we freeze (« Oups… »)
    const dk = clamp((T - ST0 - 0.25) / 1.35, 0, 1); doro.visible = dk > 0 && dk < 1 && !!doro.userData.ready;
    if (doro.visible) { const ph = dk * 9 * Math.PI; doro.position.set(lerp(1.25, -0.95, dk), 0.27 + Math.abs(Math.sin(ph)) * 0.06, -0.35); doro.material.rotation = RM ? 0 : Math.sin(ph) * 0.14; if (!EGG.doro) { EGG.doro = 1; ev('doro') } }
  }

  // ---------- the Codex (closed: chains in an X, a padlock, three runes; it opens after the QTE) ----------
  const BW = 0.42, BH = 0.56, BZ = 0.11, CT = 0.018;
  const BK = new THREE.Group(); scene.add(BK); // its pose in the world
  const bookIn = new THREE.Group(); BK.add(bookIn); // (shifts when it opens, to centre the spread)
  const coverC = coverCanvas(), coverT = keep(tex(coverC)), coverG = keep(tex(coverGlowCanvas()));
  const lea = leatherMaps('#2a0a48', 9), leaT = keep(tex(lea.c, [2, 2]));
  const mLea = M({ map: leaT, color: 0x6a3a9a, roughness: 0.65, emissive: 0x14042a, emissiveIntensity: 0.6 });
  const mCov = M({ map: coverT, roughness: 0.6, emissive: 0xffffff, emissiveMap: coverG, emissiveIntensity: 0.25 });
  const pageL = keep(tex(pageCanvas(-1))), pageR = keep(tex(pageCanvas(1)));
  const mPageL = new THREE.MeshLambertMaterial({ map: pageL, emissive: 0xfff2dc, emissiveMap: pageL, emissiveIntensity: 0.22, color: 0xd8ccb8 });
  const mPageR = new THREE.MeshLambertMaterial({ map: pageR, emissive: 0xfff2dc, emissiveMap: pageR, emissiveIntensity: 0.22, color: 0xd8ccb8 });
  const [edC, edG] = cnv(64, 64); edG.fillStyle = '#e8d7b0'; edG.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 3) { edG.fillStyle = 'rgba(120,90,40,.25)'; edG.fillRect(0, i, 64, 1) }
  const mEdge = M({ map: keep(tex(edC)), color: 0xf4d88a, metalness: 0.4, roughness: 0.45, emissive: 0x3a2a10, emissiveIntensity: 0.4 });
  const mGoldB = M({ color: 0xd8a83a, metalness: 1, roughness: 0.28, emissive: 0x3a2808, emissiveIntensity: 0.6 });
  const bAt = (geo, mat, x, y, z, p = bookIn) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m };
  bAt(new RoundedBoxGeometry(BW, BH, CT, 2, 0.006), mLea, 0, 0, -BZ / 2 + CT / 2); // back cover
  bAt(new RoundedBoxGeometry(CT * 1.6, BH, BZ, 2, 0.01), mLea, -BW / 2 + CT * 0.4, 0, 0); // spine
  const block = bAt(new THREE.BoxGeometry(BW - 0.03, BH - 0.03, BZ - CT * 2), [mEdge, mEdge, mEdge, mEdge, mPageR, mEdge], 0.004, 0, 0);
  const covPiv = new THREE.Group(); covPiv.position.set(-BW / 2, 0, BZ / 2 - CT / 2); bookIn.add(covPiv);
  const covMesh = bAt(new THREE.BoxGeometry(BW, BH, CT), [mLea, mLea, mLea, mLea, mCov, mPageL], BW / 2, 0, 0, covPiv);
  const cCorners = []; if (0) for (const [x, y] of [[1, 1], [1, -1]]) cCorners.push(bAt(new THREE.BoxGeometry(0.06, 0.06, CT + 0.008), mGoldB, BW / 2 + x * (BW / 2 - 0.03), y * (BH / 2 - 0.03), 0, covPiv));
  // the eye on the cover
  const [eyC, eyG] = cnv(256, 160); eyeDraw(eyG, 0.15, 0, 1); const eyeT = keep(tex(eyC));
  const eye = bAt(new THREE.PlaneGeometry(0.15, 0.094), new THREE.MeshBasicMaterial({ map: eyeT, transparent: true, toneMapped: false }), BW / 2, BH * 0.14, CT / 2 + 0.002, covPiv);
  // the chains: two diagonals of links
  const linkGeo = new THREE.TorusGeometry(0.016, 0.0052, 6, 14), mChain = M({ color: 0x9aa3b5, metalness: 0.85, roughness: 0.35, emissive: 0x404a66, emissiveIntensity: 0.6 });
  const chains = [[], []], CZ = BZ / 2 + 0.012;
  [[[-BW / 2 - 0.015, BH / 2 + 0.015], [BW / 2 + 0.015, -BH / 2 - 0.015]], [[BW / 2 + 0.015, BH / 2 + 0.015], [-BW / 2 - 0.015, -BH / 2 - 0.015]]].forEach(([A, B], ci) => {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.round(L / 0.024), a = Math.atan2(B[1] - A[1], B[0] - A[0]);
    for (let i = 0; i <= n; i++) {
      const f = i / n, m = new THREE.Mesh(linkGeo, mChain); m.scale.set(1.45, 1, 1);
      m.position.set(lerp(A[0], B[0], f), lerp(A[1], B[1], f), CZ + (i % 2 ? 0.004 : 0) + ci * 0.008);
      m.quaternion.setFromEuler(new THREE.Euler(i % 2 ? Math.PI / 2 : 0, 0, a, 'ZYX'));
      bookIn.add(m); chains[ci].push({ m, p0: m.position.clone(), q0: m.quaternion.clone(), v: new THREE.Vector3(), w: new THREE.Vector3(), free: false, f });
    }
  });
  // the padlock at the crossing
  const lock = new THREE.Group(); lock.position.set(0, -0.11, CZ + 0.02); bookIn.add(lock);
  const mLock = M({ color: 0xcfd6e6, metalness: 0.7, roughness: 0.35, emissive: 0x202838, emissiveIntensity: 0.4 });
  bAt(new RoundedBoxGeometry(0.085, 0.072, 0.03, 2, 0.01), mLock, 0, 0, 0, lock);
  const shackle = bAt(new THREE.TorusGeometry(0.026, 0.007, 8, 16, Math.PI), M({ color: 0x6a7385, metalness: 0.9, roughness: 0.3 }), 0, 0.034, 0, lock);
  bAt(new THREE.CircleGeometry(0.009, 12), new THREE.MeshBasicMaterial({ color: 0x3a4255 }), 0, 0.006, 0.0155, lock);
  bAt(new THREE.PlaneGeometry(0.006, 0.02), new THREE.MeshBasicMaterial({ color: 0x3a4255 }), 0, -0.008, 0.0155, lock);
  // the three runes of the seal, around the padlock
  const glowT = keep(glowTexture('255,255,255'));
  const addSprite = (map, col, sc, parent, op = 0) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, toneMapped: false })); s.scale.set(sc, sc, 1); parent.add(s); return s };
  const runes = ['ᚠ', 'ᛉ', 'ᛟ'].map((ch, i) => { const a = Math.PI / 2 + i / 3 * TAU, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(glyphCanvas(ch, '190,110,255'))), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.0 })); sp.position.set(Math.cos(a) * 0.11, -0.11 + Math.sin(a) * 0.1, CZ + 0.035); sp.scale.setScalar(0.075); bookIn.add(sp); const gl = addSprite(glowT, 0xb04dff, 0.16, bookIn, 0); gl.position.copy(sp.position); return { sp, gl, lit: 0, k: 0 } });
  const lockGlow = addSprite(glowT, 0xb04dff, 0.3, bookIn, 0); lockGlow.position.set(0, -0.11, CZ + 0.03);
  const bookGlow = addSprite(glowT, 0x9a50ff, 1.1, BK, 0); bookGlow.position.z = -0.02; bookGlow.renderOrder = -1;
  const bookL = new THREE.PointLight(0xc080ff, 0, 3.2, 1.5); BK.add(bookL); bookL.position.set(0, 0, 0.3);
  // fluttering pages (after the seal breaks)
  const NP = low ? 5 : 8, flips = [];
  for (let i = 0; i < NP; i++) {
    const piv = new THREE.Group(); piv.position.set(-BW / 2 + 0.01, 0, BZ / 2 - CT - 0.001 - i * 0.0008); bookIn.add(piv);
    const g = new THREE.PlaneGeometry(BW - 0.04, BH - 0.04, 8, 1); g.translate((BW - 0.04) / 2, 0, 0); const pp = g.attributes.position; for (let k = 0; k < pp.count; k++) { const x = pp.getX(k) / (BW - 0.04); pp.setZ(k, Math.sin(x * Math.PI) * 0.012) } g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: i % 2 ? pageR : pageL, emissive: 0xfff2dc, emissiveMap: i % 2 ? pageR : pageL, emissiveIntensity: 0.4, side: THREE.DoubleSide })); piv.add(m); piv.visible = false;
    flips.push({ piv, t0: 0.55 + i * (RM ? 0.2 : 0.13) });
  }
  // the magic circle rising from the pages, and runes floating up
  const circ = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: keep(tex(magicCircleCanvas())), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 }));
  BK.add(circ); circ.position.z = -0.08; circ.renderOrder = -1;
  const floatG = []; for (let i = 0; i < (low ? 8 : 14); i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(glyphCanvas(GLY[(i * 7) % GLY.length], i % 3 ? '190,110,255' : '255,215,110'))), transparent: true, depthWrite: false, toneMapped: false, opacity: 0, blending: THREE.AdditiveBlending })); sp.scale.setScalar(0.06); BK.add(sp); floatG.push({ sp, a: i / 14 * TAU, r: 0.18 + (i % 4) * 0.08, sp0: 0.4 + (i % 5) * 0.12 }) }

  // ---------- particles (one additive cloud of glowing points) ----------
  const CAP = low ? 900 : 2000;
  const pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(CAP * 3), pCol = new Float32Array(CAP * 3), pSize = new Float32Array(CAP), pA = new Float32Array(CAP);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('aCol', new THREE.BufferAttribute(pCol, 3)); pGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1)); pGeo.setAttribute('aA', new THREE.BufferAttribute(pA, 1));
  const pU = { uTex: { value: glowT }, uScale: { value: 400 } };
  const pts = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 aCol; attribute float aSize; attribute float aA; uniform float uScale; varying vec3 vC; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = min(256.0, aSize * uScale / max(0.05, -mv.z)); vC = aCol; vA = aA; }',
    fragmentShader: 'uniform sampler2D uTex; varying vec3 vC; varying float vA; void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(vC * t.rgb, t.a * vA); }',
  }));
  pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);
  const P = []; for (let i = 0; i < CAP; i++) P.push({ l: 0 });
  let pk = 0;
  function spark(x, y, z, o = {}) { const p = P[pk++ % CAP]; p.x = x; p.y = y; p.z = z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.l = p.m = o.l || 0.8; p.s0 = o.s != null ? o.s : 0.03; p.s1 = o.s1 != null ? o.s1 : 0; p.g = o.g || 0; p.dr = o.dr || 0; const c = o.c || [0.8, 0.5, 1]; p.r = c[0]; p.gg = c[1]; p.b = c[2]; p.a = o.a != null ? o.a : 1 }
  function burst(v, n, sp, o = {}) { for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, rr = Math.sqrt(1 - u * u), s = sp * (0.35 + Math.random() * 0.65); spark(v.x, v.y, v.z, Object.assign({ vx: rr * Math.cos(a) * s, vy: u * s, vz: rr * Math.sin(a) * s, l: 0.5 + Math.random() * 0.7, s: 0.012 + Math.random() * 0.016, dr: 2 }, o)) } }
  function stepParticles(dt) {
    for (let i = 0; i < CAP; i++) { const p = P[i]; if (p.l > 0) { p.l -= dt; const d = Math.max(0, 1 - p.dr * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const k = clamp(p.l / p.m, 0, 1); pPos[i * 3] = p.x; pPos[i * 3 + 1] = p.y; pPos[i * 3 + 2] = p.z; pCol[i * 3] = p.r; pCol[i * 3 + 1] = p.gg; pCol[i * 3 + 2] = p.b; pSize[i] = lerp(p.s1, p.s0, k); pA[i] = Math.min(1, k * 2.5) * p.a } else pA[i] = 0 }
    pGeo.attributes.position.needsUpdate = pGeo.attributes.aCol.needsUpdate = pGeo.attributes.aSize.needsUpdate = pGeo.attributes.aA.needsUpdate = true;
  }
  // dust motes in the wardrobe's light
  const dust = []; for (let i = 0; i < (low ? 14 : 30); i++) dust.push({ x: (Math.random() - 0.5) * 2.2, y: 1.4 + Math.random() * 2.6, z: Math.random() * 0.9, ph: Math.random() * 9 });

  // ---------- us: sleeves and hands (the game's wizard: flat colours, soft shade, ink outline) ----------
  const col = Object.assign({ robe: '#6b4cff', cuff: '#f6c453', hand: '#ffd9b8', stars: true }, opts.colors || {});
  const AW = 512, AH = 1024, HX = 256, HYc = 210, HRr = 92;
  function armCanvas(kind) {
    const [c, g] = cnv(AW, AH), ink = '#1a0a2a'; g.lineJoin = g.lineCap = 'round';
    const sl = new Path2D(); sl.moveTo(150, 318); sl.bezierCurveTo(136, 520, 92, 790, 52, 1040); sl.lineTo(486, 1040); sl.bezierCurveTo(452, 790, 388, 520, 362, 318); sl.closePath();
    const gr = g.createLinearGradient(52, 0, 486, 0); gr.addColorStop(0, shadeHex(col.robe, -0.35)); gr.addColorStop(0.6, col.robe); gr.addColorStop(1, shadeHex(col.robe, 0.15)); g.fillStyle = gr; g.fill(sl);
    g.save(); g.clip(sl);
    if (col.stars) { g.fillStyle = '#ffe28a'; for (const [x, y, R] of [[200, 470, 17], [330, 620, 14], [170, 760, 20], [380, 880, 16], [250, 980, 18], [300, 420, 10]]) starPath(g, x, y, R) }
    g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 10; g.beginPath(); g.moveTo(300, 360); g.bezierCurveTo(320, 600, 360, 800, 400, 1040); g.stroke();
    const sh = g.createLinearGradient(0, 300, 0, 420); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 300, AW, 120);
    g.restore(); g.strokeStyle = ink; g.lineWidth = 14; g.stroke(sl);
    const hg = g.createRadialGradient(HX - 30, HYc - 36, 10, HX, HYc, HRr * 1.1); hg.addColorStop(0, shadeHex(col.hand, 0.25)); hg.addColorStop(0.65, col.hand); hg.addColorStop(1, shadeHex(col.hand, -0.18));
    const blob = f => { g.beginPath(); f(); g.fillStyle = hg; g.fill(); g.strokeStyle = ink; g.lineWidth = 12; g.stroke() };
    if (kind === 'shh') { blob(() => g.roundRect(HX - 26, HYc - 200, 52, 190, 26)); } // (the index finger, up: « chut »)
    else blob(() => g.ellipse(HX - 100, HYc + 14, 30, 50, -0.75, 0, TAU)); // (the thumb)
    blob(() => g.arc(HX, HYc, HRr, 0, TAU));
    if (kind === 'shh') { g.strokeStyle = 'rgba(26,10,42,.5)'; g.lineWidth = 7; for (const y of [-20, 14, 46]) { g.beginPath(); g.arc(HX + 58, HYc + y, 22, -1.2, 1.2); g.stroke() } g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(HX - 6, HYc - 180, 12, 7, 0, 0, TAU); g.fill() }
    else { g.strokeStyle = 'rgba(26,10,42,.4)'; g.lineWidth = 6; g.beginPath(); g.arc(HX + 6, HYc + 26, 46, 0.4, 2.2); g.stroke() }
    const cb = new Path2D(); cb.ellipse(HX, 318, 122, 40, 0, 0, TAU);
    const cg = g.createLinearGradient(130, 0, 380, 0); cg.addColorStop(0, shadeHex(col.cuff, -0.3)); cg.addColorStop(0.55, col.cuff); cg.addColorStop(1, shadeHex(col.cuff, 0.3));
    g.fillStyle = cg; g.fill(cb); g.strokeStyle = ink; g.lineWidth = 12; g.stroke(cb);
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(HX - 20, 306, 70, 9, -0.05, 0, TAU); g.fill();
    return c;
  }
  const armTex = { open: keep(tex(armCanvas('open'))), shh: keep(tex(armCanvas('shh'))) };
  const ACW = 0.15, ACH = ACW * AH / AW;
  function arm(side) {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); camera.add(g);
    const geo = new THREE.PlaneGeometry(ACW, ACH); if (side < 0) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)) }
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: armTex.open, transparent: true, alphaTest: 0.04, toneMapped: false, depthTest: false }));
    m.position.y = -(0.5 - HYc / AH) * ACH; m.renderOrder = 10; tilt.add(m);
    g.userData = { tilt, m }; return g;
  }
  const armR = arm(1), armL = arm(-1);
  const TINT = new THREE.Color(), TC2 = new THREE.Color();
  function placeArm(a, w, ang, kind, vis = true) {
    a.visible = vis; a.position.copy(w); a.rotation.set(0, 0, ang); a.userData.tilt.rotation.x = -0.55;
    const m = a.userData.m; if (m.material.map !== armTex[kind]) { m.material.map = armTex[kind]; m.material.needsUpdate = true }
    m.material.color.copy(TINT);
  }

  // the cousin's « mmh… » (a sprite above her bed)
  const mmh = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(tex(bubbleCanvas('mmh…'))), transparent: true, depthWrite: false, opacity: 0, toneMapped: false })); mmh.scale.set(3.0, 1.12, 1); mmh.position.set(-1.6, 2.9, -3.5); scene.add(mmh);

  // ---------- size and framing ----------
  const view = { tanV: 0.5, tanH: 0.9, W: 1, H: 1, port: false };
  function resize() {
    const w = ov.clientWidth || innerWidth, h = ov.clientHeight || innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; view.W = w; view.H = h; view.port = camera.aspect < 0.9;
    const vf = camera.aspect >= 1.2 ? 55 : camera.aspect >= 0.9 ? 60 : Math.min(80, 2 * Math.atan(Math.tan(29 * Math.PI / 180) / camera.aspect) * 180 / Math.PI);
    camera.fov = vf; camera.updateProjectionMatrix(); view.tanV = Math.tan(vf * Math.PI / 360); view.tanH = view.tanV * camera.aspect;
    pU.uScale.value = renderer.domElement.height / (2 * view.tanV);
  }
  resize(); addEventListener('resize', resize);
  const scr = (nx, ny, d, out = new THREE.Vector3()) => out.set(nx * view.tanH * d, ny * view.tanV * d, -d);

  // ---------- the timeline (s) ----------
  const EYE = 2.55;
  const HOME1 = 1.75; // « De retour à la maison… » (the line of the credits' end), 0.15 → HOME1
  const SH0 = 1.6, SH1 = 3.0; // « chut »
  const W0 = 2.9, W1 = 4.9; // tiptoe to the wardrobe
  const RCH = 4.8, CR0 = 5.25, CR1 = 5.85; // reach, the creak (the door opens a crack)
  const ST0 = 5.75, ST1 = 7.35; // we freeze and look at the beds: a cousin stirs… and sleeps again
  const OP0 = 7.35, OP1 = 8.35; // the doors open, slowly, quietly
  const CL0 = 7.9, CL1 = 8.55; // a step closer
  const TK0 = 8.5, TK1 = 9.3; // we take it out
  const TQ = 9.45; // the QTE
  let TS = 1e9; // (the seal breaks: set when the QTE is won)
  const AFT = { open: 0.35, flip: 0.55, circle: 0.6, title: 1.2, sub: 1.8, go: 3.0, auto: 10 }; // (then it waits for a tap: « Continuer ▶ », or goes on by itself at +10 s)
  let FADE = 1e9; // (when the end's fade starts)
  const P0 = new THREE.Vector3(0.5, EYE, 5.4), P1 = new THREE.Vector3(3.2, EYE, 2.5), P2 = new THREE.Vector3(3.75, EYE, 2.5);
  const bedYaw = 0.05, wardYaw = -Math.PI / 2, glanceYaw = 0.35;

  // ---------- the QTE ----------
  const Qs = { on: false, p: 0, broken: 0, lastIn: -9, held: false, holdT: 0, started: false, won: false, idle: 0, hint: 0, taps: 0, shake: 0 };
  const TAPK = 0.07, DRAIN = 0.11, HOLDR = RM ? 0.42 : 0.34;
  function setPrompt(txt) { if (qp.textContent !== txt) qp.textContent = txt }
  function qteStart() {
    Qs.on = true; ev('qte'); skip.classList.add('off'); skip.disabled = true; /* (no « Passer » under mashing fingers: Échap still skips) */ qp.style.opacity = '1'; ring.style.opacity = '1';
    setPrompt(RM ? 'Garde le doigt appuyé pour briser le sceau !' : 'Tape vite pour briser le sceau !'); tapEl.textContent = RM ? 'Appuie longtemps' : 'Tape ! Tape !';
  }
  function qteTap() {
    if (!Qs.on || Qs.won) return;
    Qs.started = true; Qs.lastIn = T; Qs.taps++; Qs.p = Math.min(1, Qs.p + TAPK); Qs.shake = 1; Qs.idle = 0;
    ev('tap', { k: Qs.p, i: Qs.taps }); qp.classList.add('pop'); setTimeout(() => qp.classList.remove('pop'), 90);
    BK.updateMatrixWorld(true); const v = lock.getWorldPosition(new THREE.Vector3()); burst(v, low ? 3 : 6, 0.5, { c: [0.75, 0.45, 1], l: 0.4 });
  }
  function qteStep(dt) {
    if (!Qs.on || Qs.won) return;
    if (Qs.held) { Qs.holdT += dt; if (Qs.holdT > 0.18) { Qs.p = Math.min(1, Qs.p + HOLDR * dt); Qs.started = true; Qs.lastIn = T; if (Math.floor(Qs.holdT * 5) !== Qs.hb) { Qs.hb = Math.floor(Qs.holdT * 5); ev('tap', { k: Qs.p, i: ++Qs.taps, hold: 1 }) } } }
    const floor = Qs.broken / 3;
    if (T - Qs.lastIn > 0.55 && Qs.p > floor) Qs.p = Math.max(floor, Qs.p - DRAIN * dt); // (it drains back… only to the last rune broken: no penalty)
    while (Qs.broken < 3 && Qs.p >= (Qs.broken + 1) / 3 - 1e-6) {
      const i = Qs.broken++; ev('rune', { i }); runes[i].lit = T;
      BK.updateMatrixWorld(true); const v = runes[i].sp.getWorldPosition(new THREE.Vector3()); burst(v, low ? 14 : 30, 1.2, { c: [1, 0.85, 0.45], l: 0.7 });
      if (i < 2) breakChain(i); else { qteWin(); return }
    }
    Qs.idle += dt;
    const nudge = (!Qs.started && T - TQ > 3) || (Qs.started && Qs.idle > 2.2);
    if (nudge !== hand.classList.contains('on')) { hand.classList.toggle('on', nudge); if (nudge) { qp.classList.add('pop'); setTimeout(() => qp.classList.remove('pop'), 220); if (!Qs.started) ev('retry') } }
    if (Qs.started && Qs.idle > 2.2 && Qs.hint !== 1) { Qs.hint = 1; setPrompt(RM ? 'Encore ! Garde le doigt appuyé !' : 'Encore ! Tape vite, tape !'); ev('retry') }
    else if (Qs.idle < 0.1 && Qs.hint === 1) { Qs.hint = 0; setPrompt(RM ? 'Garde le doigt appuyé pour briser le sceau !' : 'Tape vite pour briser le sceau !') }
  }
  function breakChain(ci) {
    ev('chain', { i: ci });
    for (const L of chains[ci]) { L.free = true; const dir = (L.f - 0.5); L.v.set(dir * 2.2 + (Math.random() - 0.5) * 0.5, 0.4 + Math.random() * 0.7, 0.25 + Math.random() * 0.35); L.w.set(Math.random() * 12, Math.random() * 12, Math.random() * 12) }
  }
  function qteWin() {
    Qs.won = true; TS = T; ev('seal'); hand.classList.remove('on'); qp.style.opacity = '0'; ring.style.opacity = '0';
    lock.userData.v = new THREE.Vector3(0.35, 0.8, -0.5); lock.userData.w = new THREE.Vector3(4, 2, 7);
    BK.updateMatrixWorld(true); const v = lock.getWorldPosition(new THREE.Vector3());
    burst(v, RM ? 40 : low ? 120 : 260, RM ? 1.2 : 3.2, { c: [0.85, 0.55, 1], l: 1.2, s: 0.02, dr: 1.4 });
    burst(v, RM ? 20 : low ? 60 : 120, RM ? 0.8 : 2.2, { c: [1, 0.85, 0.45], l: 1.0, s: 0.016, dr: 1.6 });
    if (!RM) { flashEl.style.transition = 'none'; flashEl.style.opacity = '0.55'; requestAnimationFrame(() => { flashEl.style.transition = 'opacity 1s ease-out'; flashEl.style.opacity = '0' }) }
  }

  // ---------- input ----------
  let T = 0, last = performance.now(), finished = false, raf = 0, manual = false, tm = 0; const began = performance.now();
  function finish(how) {
    if (finished) return; finished = true;
    ev(how === 'skip' ? 'skip' : 'end'); resolve(how);
    ov.style.transition = 'opacity .8s'; ov.style.opacity = '0'; ov.style.pointerEvents = 'none';
    setTimeout(cleanup, 850);
  }
  function cleanup() {
    cancelAnimationFrame(raf); removeEventListener('resize', resize); removeEventListener('keydown', onKey, true); removeEventListener('keyup', onKeyUp, true); removeEventListener('pointerup', onUp, true); removeEventListener('pointercancel', onUp, true);
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { for (const k in x) if (x[k] && x[k].isTexture) x[k].dispose(); x.dispose() }) });
    disposables.forEach(d => d.dispose && d.dispose()); renderer.dispose(); try { renderer.forceContextLoss() } catch (e) {}
    ov.remove(); css.remove();
  }
  const goOn = () => { if (Qs.won && T > TS + AFT.go && FADE > 1e8) { FADE = T; ev('go') } };
  const trySkip = e => { if (e) { e.preventDefault(); e.stopPropagation() } if (Qs.won) return goOn(); if (Qs.on && skip.classList.contains('off') && !(e && e.key === 'Escape')) return; if (performance.now() - began > 450) finish('skip') };
  skip.addEventListener('click', trySkip);
  skip.addEventListener('pointerdown', e => e.stopPropagation());
  ov.addEventListener('pointerdown', e => { if (e.target === skip) return; e.preventDefault(); if (Qs.on && !Qs.won) { qteTap(); Qs.held = true; Qs.holdT = 0 } else goOn() });
  const onUp = () => { Qs.held = false; Qs.holdT = 0 };
  addEventListener('pointerup', onUp, true); addEventListener('pointercancel', onUp, true);
  const onKey = e => {
    if (e.key === 'Escape') return trySkip(e);
    if ([' ', 'Spacebar', 'Enter'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (e.target === skip && e.key === 'Enter') return trySkip(e); if (Qs.on && !Qs.won) { if (!e.repeat) qteTap(); Qs.held = true } else if (!e.repeat) goOn(); return }
    e.stopPropagation();
  };
  const onKeyUp = e => { if ([' ', 'Spacebar', 'Enter'].includes(e.key)) { Qs.held = false; Qs.holdT = 0 } };
  addEventListener('keydown', onKey, true); addEventListener('keyup', onKeyUp, true);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!finished) { finished = true; try { cleanup() } catch (e2) { ov.remove(); css.remove() } resolve('nogl') } });

  // ---------- one frame ----------
  const V = new THREE.Vector3(), V2 = new THREE.Vector3(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler();
  const shelfPos = new THREE.Vector3(), shelfQ = new THREE.Quaternion();
  { const o = new THREE.Object3D(); WD.add(o); o.position.set(0.2, SHY[1] + 0.03 + BH / 2, 0.15); o.rotation.set(-0.06, 0, 0); WD.updateMatrixWorld(true); o.getWorldPosition(shelfPos); o.getWorldQuaternion(shelfQ); WD.remove(o) }
  const pose = { R: new THREE.Vector3(), L: new THREE.Vector3() };
  let stepN = -1, eyeQ = -1;
  function step(dt, t) {
    T += dt;
    if (T > 0 && ov.style.opacity !== '1' && !finished) { ov.style.opacity = '1'; ev('start') }
    // ---- the camera: « chut », tiptoe, reach, freeze & glance, closer ----
    const walk = seg(T, W0, W1), we = walk;
    const pos = V.copy(P0).lerp(P1, we); pos.lerp(P2, seg(T, CL0, CL1));
    let yaw = lerp(bedYaw, wardYaw, seg(T, W0 + 0.2, W1 - 0.3)), pitch = lerp(-0.2, -0.05, seg(T, W0, W1));
    const gl = seg(T, ST0, ST0 + 0.45) * (1 - seg(T, ST1 - 0.5, ST1));
    yaw = lerp(yaw, glanceYaw, gl * (RM ? 0.7 : 1)); pitch = lerp(pitch, -0.17, gl);
    pitch = lerp(pitch, -0.06, seg(T, CL0, CL1)); // (at the shelf: eye level)
    const tkk = seg(T, TK0 + 0.3, TK1); pitch = lerp(pitch, -0.12, tkk);
    const tip = walk > 0 && walk < 1 && !RM, ph = (T - W0) / (W1 - W0) * 6 * Math.PI; // (6 small steps, on tiptoe)
    const bob = tip ? Math.abs(Math.sin(ph)) * 0.05 : 0, roll = tip ? Math.sin(ph) * 0.012 : 0;
    if (tip && Math.floor(ph / Math.PI) !== stepN) { stepN = Math.floor(ph / Math.PI); ev('step', { i: stepN }) }
    if (T > CL0 && T < CL1 && !RM && stepN < 99) { stepN = 99; ev('step', { i: 6 }) }
    const br = RM ? 0 : Math.sin(t * 1.5) * 0.006;
    let shk = 0; if (Qs.shake > 0 && !RM) { shk = Qs.shake * 0.006; Qs.shake = Math.max(0, Qs.shake - dt * 8) }
    camera.position.set(pos.x, pos.y + bob + br, pos.z);
    camera.rotation.set(pitch + br * 0.5 + (Math.random() - 0.5) * shk, yaw + (RM ? 0 : Math.sin(t * 0.4) * 0.006), roll + (Math.random() - 0.5) * shk);
    camera.updateMatrixWorld(true);
    // ---- the room ----
    const stir = seg(T, ST0 + 0.35, ST0 + 0.6) * (1 - seg(T, ST1 - 0.8, ST1 - 0.3));
    room.update(t, 1 - 0.85 * stir, camera);
    if (heads[0]) { const w = stir * Math.sin(T * 9) * 0.06 * (RM ? 0.3 : 1); heads[0].m.position.x = heads[0].x0 + w; heads[0].m.material.rotation = w * 1.5 }
    mmh.material.opacity = seg(T, ST0 + 0.5, ST0 + 0.7) * (1 - seg(T, ST1 - 0.9, ST1 - 0.6)); mmh.position.y = 2.9 + Math.sin(T * 3) * 0.03;
    if (T > ST0 + 0.45 && !step.stir) { step.stir = 1; ev('stir') }
    if (T > ST1 - 0.75 && !step.phew) { step.phew = 1; ev('phew') }
    // ---- captions ----
    const sayTxt = T < HOME1 ? 'De retour à la maison, Titi va enfin retrouver son vrai grimoire…' : T < W0 + 0.5 ? 'Chuuut… les cousins dorment.' : T > ST0 && T < ST1 ? (T < ST1 - 0.75 ? 'Oups…' : 'Ouf… ils dorment encore.') : '';
    if (sayTxt && say.textContent !== sayTxt) say.textContent = sayTxt;
    say.style.opacity = (T > 0.15 && T < HOME1 - 0.15) || (T > SH0 + 0.2 && T < W0 + 0.4) || (T > ST0 + 0.3 && T < ST1 - 0.1) ? '1' : '0';
    if (T > SH0 && !step.shh) { step.shh = 1; ev('shh') }
    // ---- the doors ----
    const crack = seg(T, CR0, CR1) * 0.22, wide = seg(T, OP0, OP1);
    const dR = RM ? Math.max(crack, wide) : crack + (1 - 0.22) * wide;
    doors[1].piv.rotation.y = dR * 1.9; doors[0].piv.rotation.y = -seg(T, OP0 + 0.15, OP1 + 0.1) * 1.9; // (outwards, towards us)
    if (!RM && T > CR0 && T < CR1) doors[1].piv.rotation.y += Math.sin(T * 60) * 0.004; // (it judders on its old hinges)
    if (T > CR0 && !step.creak) { step.creak = 1; ev('creak') }
    if (T > OP0 && !step.door) { step.door = 1; ev('door') }
    const lit = Math.max(crack * 2.5, wide);
    insideL.intensity = lit * (1.5 + 0.25 * Math.sin(t * 3)) * (Qs.won ? 0.4 : 1);
    if (T > CR0 && !step.glow) { step.glow = 1; ev('glow') }
    // ---- the Codex: on the shelf, taken out, held before us ----
    const take = seg(T, TK0 + 0.25, TK1);
    if (T > TK0 + 0.25 && !step.take) { step.take = 1; ev('take') }
    if (T > TK1 - 0.2 && !step.chains) { step.chains = 1; ev('chains') }
    const op = clamp((T - TS - AFT.open) / 0.8, 0, 1), ope = RM ? seg(op, 0, 1) : back(op);
    const heldD = lerp(0.78, 1.1, seg(T, TS, TS + 1.2)), heldY = lerp(-0.1, 0.0, seg(T, TS, TS + 1.2));
    const held = scr(0, heldY, heldD, V2); camera.localToWorld(held);
    E.set(-0.18 + (T > TQ ? Math.sin(t * 1.3) * 0.015 : 0) + seg(T, TS, TS + 1) * 0.12, Math.sin(t * 0.9) * 0.02, 0); Q2.setFromEuler(E); Q1.copy(camera.quaternion).multiply(Q2);
    BK.position.copy(shelfPos).lerp(held, take); if (!RM) BK.position.y += Math.sin(take * Math.PI) * 0.12;
    BK.quaternion.copy(shelfQ).slerp(Q1, take);
    if (Qs.shake > 0 && !RM) BK.position.y += Qs.shake * 0.006;
    bookIn.position.x = BW / 2 * ope;
    covPiv.rotation.y = -Math.PI * 0.98 * ope;
    if (op > 0 && !step.open) { step.open = 1; ev('open') }
    // ---- the seal: runes, chains, padlock ----
    const qk = seg(T, TQ - 0.3, TQ + 0.3);
    runes.forEach((r, i) => {
      const isLit = Qs.broken > i, next = Qs.broken === i && Qs.on, since = isLit ? T - r.lit : 0;
      const pulse = next ? 0.6 + 0.4 * Math.sin(t * 7) : 0;
      r.sp.material.opacity = Qs.won ? Math.max(0, 1 - (T - TS) * 2) : (0.35 + 0.65 * (isLit ? 1 : pulse * qk)) * Math.max(0.25, lit);
      r.sp.material.color.setRGB(isLit ? 1 : 0.8, isLit ? 0.85 : 0.6, isLit ? 0.45 : 1);
      r.sp.scale.setScalar(0.075 * (1 + (isLit ? 0.35 + Math.exp(-since * 5) * 0.8 : pulse * 0.25 + (next ? (Qs.p * 3 - i) * 0.25 : 0))));
      r.gl.material.opacity = Qs.won ? 0 : (isLit ? 0.6 : next ? 0.25 + 0.3 * pulse : 0.1) * Math.max(0.2, lit); r.gl.material.color.set(isLit ? 0xffc860 : 0xb04dff);
    });
    lockGlow.material.opacity = Qs.won ? 0 : (0.15 + Qs.p * 0.6 + 0.1 * Math.sin(t * 5)) * qk;
    mCov.emissiveIntensity = 0.2 + lit * 0.15 + Qs.p * 0.5 + (Qs.won ? 0.6 * (1 - seg(T, TS + 0.4, TS + 1.4)) : 0);
    for (const ch of chains) for (const L of ch) {
      if (L.free) { L.v.y -= 2.8 * dt; L.m.position.addScaledVector(L.v, dt); L.m.rotation.x += L.w.x * dt; L.m.rotation.y += L.w.y * dt; L.m.scale.multiplyScalar(Math.max(0, 1 - dt * 0.6)); if (L.m.position.y < -3) L.m.visible = false }
      else if (Qs.on && !RM) { const j = Math.sin(t * 30 + L.f * 20) * 0.0015 * (0.3 + Qs.shake); L.m.position.set(L.p0.x, L.p0.y + j, L.p0.z) }
    }
    if (Qs.won && lock.userData.v) { const u = lock.userData; u.v.y -= 2.8 * dt; lock.position.addScaledVector(u.v, dt); lock.scale.setScalar(Math.max(0.001, 1 - (T - TS) / 0.35)); if (T - TS > 0.3 && !u.pop) { u.pop = 1; lock.getWorldPosition(V); burst(V, low ? 18 : 36, 0.9, { c: [0.85, 0.88, 0.95], s: 0.012, l: 0.6, g: 0.8 }) } lock.rotation.x += u.w.x * dt; lock.rotation.z += u.w.z * dt; shackle.position.y = 0.034 + Math.min(0.03, (T - TS) * 0.2); if (lock.position.y < -3) lock.visible = false }
    else shackle.position.y = 0.034 + Qs.p * 0.006;
    // the eye opens with the seal (game: « the eye on the cover opens as locks break »)
    const eo = Qs.won ? 1 : 0.12 + 0.75 * Qs.p, blink = (t % 3.1) < 0.12 ? 0.15 : 1, eq = Math.round(eo * 24) + (blink < 1 ? 100 : 0) + Math.round(Math.sin(t * 0.9) * 4) * 1000;
    if (eq !== eyeQ && T > TK0) { eyeQ = eq; eyeDraw(eyG, eo, Math.round(Math.sin(t * 0.9) * 4) / 4, blink); eyeT.needsUpdate = true }
    eye.visible = op < 0.5; cCorners.forEach(c => c.visible = op < 0.5);
    // the book's light
    bookGlow.material.opacity = (lit * 0.2 + qk * (0.15 + Qs.p * 0.3)) * (1 - take * 0.4) + (Qs.won ? 0.6 * (1 - 0.5 * seg(T, TS + 1, TS + 3)) : 0);
    bookGlow.scale.setScalar(0.9 + Qs.p * 0.3 + (Qs.won ? seg(T, TS, TS + 0.6) * 1.2 : 0));
    bookL.intensity = qk * (0.6 + Qs.p * 1.4) + (Qs.won ? 1.8 * (1 - 0.5 * seg(T, TS + 1, TS + 3)) : 0);
    // ---- after the seal: the pages, the circle, the runes rising ----
    if (Qs.won) {
      flips.forEach((f, i) => { const k = clamp((T - TS - f.t0) / (RM ? 0.7 : 0.45), 0, 1); f.piv.visible = op > 0.6 && k < 1; f.piv.rotation.y = -Math.PI * 0.97 * (RM ? seg(k, 0, 1) : k); f.piv.children[0].rotation.y = 0; if (k > 0 && !f.ev) { f.ev = 1; ev('flutter', { i, of: NP }) } });
      const ck = seg(T, TS + AFT.circle, TS + AFT.circle + 1.2);
      circ.material.opacity = ck * (0.75 + 0.15 * Math.sin(t * 2.5)); circ.scale.setScalar((0.4 + 1.0 * easeOut(ck)) * (RM ? 1 : 1 + 0.03 * Math.sin(t * 2))); circ.rotation.z = RM ? 0 : t * 0.35; circ.position.z = -0.08;
      if (ck > 0 && !step.circ) { step.circ = 1; ev('circle') }
      floatG.forEach((g, i) => { const u = ((T - TS - 0.8) * g.sp0 * (RM ? 0.5 : 1) + i / floatG.length) % 1; const on = T > TS + 0.8; g.sp.material.opacity = on ? Math.sin(u * Math.PI) * 0.9 * (1 - seg(T, FADE, FADE + 0.6)) : 0; const a = g.a + T * 0.6; g.sp.position.set(Math.cos(a) * g.r * (1 + u), -0.15 + u * 0.55, 0.08 + Math.sin(a) * 0.08) });
      if (!RM && Math.random() < (low ? 0.4 : 0.8)) { BK.updateMatrixWorld(true); V.set((Math.random() - 0.5) * BW * 1.8, (Math.random() - 0.5) * BH * 0.8, 0.08); BK.localToWorld(V); spark(V.x, V.y, V.z, { l: 1.0, s: 0.008 + Math.random() * 0.008, c: Math.random() < 0.5 ? [0.8, 0.5, 1] : [1, 0.85, 0.45], vy: 0.15, dr: 0.6 }) }
      ttl.style.opacity = T > TS + AFT.title && T < FADE ? '1' : '0'; sub.style.opacity = T > TS + AFT.sub && T < FADE ? '1' : '0';
      if (T > TS + AFT.go && !step.goBtn) { step.goBtn = 1; skip.textContent = 'Continuer ▶'; skip.classList.remove('off'); skip.classList.add('go'); skip.disabled = false }
      if (T > TS + AFT.auto && FADE > 1e8) FADE = T;
      if (T > TS + AFT.title && !step.ttl) { step.ttl = 1; ev('title') }
      fadeEl.style.opacity = String(seg(T, FADE, FADE + 0.7));
      if (T >= FADE + 0.75) finish('end');
    }
    // dust in the light of the wardrobe
    if (lit > 0.1 && !Qs.won && Math.random() < (low ? 0.15 : 0.3)) { const d = dust[(Math.random() * dust.length) | 0]; V.set(d.x, d.y, d.z + 0.6); WD.localToWorld(V); spark(V.x, V.y, V.z, { l: 2, s: 0.02, c: [0.7, 0.5, 1], a: 0.5 * lit, vy: 0.03, vx: (Math.random() - 0.5) * 0.04 }) }
    // ---- the QTE ----
    if (T >= TQ && !Qs.on && !Qs.won) qteStart();
    qteStep(dt);
    if (Qs.on && !Qs.won) {
      BK.updateMatrixWorld(true); lock.getWorldPosition(V).project(camera);
      const sx = (V.x * 0.5 + 0.5) * view.W, sy = (-V.y * 0.5 + 0.5) * view.H, R = Math.min(view.H * 0.32, 220);
      hand.style.transform = `translate(${(sx + R * 0.42).toFixed(1)}px,${(sy - R * 0.12).toFixed(1)}px)`;
      ring.style.width = ring.style.height = R + 'px'; ring.style.transform = `translate(${(sx - R / 2).toFixed(1)}px,${(sy - R / 2).toFixed(1)}px)`;
      arcEl.setAttribute('stroke-dashoffset', (RC * (1 - Qs.p)).toFixed(1));
      nks.forEach((n, i) => n.setAttribute('fill', Qs.broken > i ? '#ffd76e' : '#3a1260'));
    }
    // ---- the hands ----
    const dH = 0.5, pk2 = view.port ? 1.12 : 1;
    // rest: low at the sides; « chut »: the left hand up, finger raised
    scr(0.55 * pk2, -1.6, dH, pose.R); scr(-0.55 * pk2, -1.6, dH, pose.L);
    let angR = 0.5, angL = -0.5, kindL = 'open';
    const shh = seg(T, SH0, SH0 + 0.4) * (1 - seg(T, SH1, SH1 + 0.4));
    if (shh > 0) { pose.L.lerp(scr(-0.12, -0.42, dH, V), shh); angL = lerp(angL, -0.08, shh); kindL = 'shh' }
    const shh2 = seg(T, ST0 + 0.4, ST0 + 0.7) * (1 - seg(T, ST1 - 0.6, ST1 - 0.2)); // (and again when she stirs)
    if (shh2 > 0) { pose.L.lerp(scr(-0.16, -0.46, dH, V), shh2); angL = lerp(angL, -0.1, shh2); kindL = 'shh' }
    if (tip) { const sw = Math.sin(ph); pose.R.y += sw * 0.008; pose.L.y -= sw * 0.008 }
    // the right hand reaches for the knob (then the left one for the other door)
    const rch = seg(T, RCH, CR0 + 0.1) * (1 - seg(T, CR1, ST0 + 0.4));
    if (rch > 0) { doors[1].d.getWorldPosition(V); V.set(0, 0, 0); doors[1].piv.localToWorld(V.set(-(DW - 0.16), -0.05, 0.1)); camera.worldToLocal(V); V.multiplyScalar(dH / Math.max(0.05, -V.z)); pose.R.lerp(V, rch); angR = lerp(angR, 0.25, rch) }
    const rch2 = seg(T, OP0 - 0.3, OP0 + 0.1) * (1 - seg(T, OP0 + 0.5, OP1));
    if (rch2 > 0) { pose.R.lerp(scr(0.5 * pk2, -0.5, dH, V), rch2); pose.L.lerp(scr(-0.5 * pk2, -0.5, dH, V), rch2); angR = lerp(angR, 0.75, rch2); angL = lerp(angL, -0.75, rch2) }
    // taking it out and holding it, by its sides
    const hk = seg(T, TK0, TK0 + 0.4);
    if (hk > 0) {
      BK.updateMatrixWorld(true);
      const sideX = BW / 2 + 0.01 + (bookIn.position.x > 0 ? 0 : 0), w = BW / 2 * ope;
      V.set(-sideX - w * 2 + w, -BH * 0.2, BZ / 2); BK.localToWorld(V); camera.worldToLocal(V); V.multiplyScalar(dH / Math.max(0.05, -V.z));
      V2.set(sideX + w, -BH * 0.2, BZ / 2); BK.localToWorld(V2); camera.worldToLocal(V2); V2.multiplyScalar(dH / Math.max(0.05, -V2.z));
      pose.L.lerp(V, hk); pose.R.lerp(V2, hk); angL = lerp(angL, -0.62, hk); angR = lerp(angR, 0.62, hk); kindL = hk > 0.5 ? 'open' : kindL;
    }
    TINT.setRGB(0.62, 0.64, 0.82).lerp(TC2.setRGB(0.95, 0.78, 1), clamp(lit * 0.5 + Qs.p * 0.4 + (Qs.won ? 0.6 : 0), 0, 1));
    placeArm(armR, pose.R, angR, 'open'); placeArm(armL, pose.L, angL, kindL);
    eggsStep(dt, t);
    stepParticles(dt);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (manual) return;
    try { step(dt, now / 1000); renderer.render(scene, camera) } catch (e) { console.error('[codex]', e); if (!finished) { finished = true; cancelAnimationFrame(raf); try { cleanup() } catch (e2) {} resolve('nogl') } }
  }
  raf = requestAnimationFrame(frame);
  if (opts.debug) Object.assign(opts.debug, {
    manual: () => { manual = true; tm = performance.now() / 1000 },
    advance: (sec, st = 1 / 30, noDraw) => { for (let a = 0; a < sec - 1e-6; a += st) { tm += st; step(st, tm) } if (!noDraw) renderer.render(scene, camera) },
    tap: () => qteTap(), go: () => goOn(), hold: on => { Qs.held = !!on; Qs.holdT = on ? Qs.holdT : 0 },
    state: () => ({ T: +T.toFixed(2), qte: Qs.on, p: +Qs.p.toFixed(3), broken: Qs.broken, won: Qs.won, TS: TS < 1e8 ? +TS.toFixed(2) : null }),
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, px: renderer.domElement.width + 'x' + renderer.domElement.height, T }),
    times: () => ({ SH0, W0, W1, CR0, ST0, ST1, OP0, TK0, TK1, TQ, TS: TS < 1e8 ? TS : null, FADE: FADE < 1e8 ? FADE : null }),
    shot: (q = 0.88) => { // (tests: the frame with its DOM overlays, drawn in 2D)
      renderer.render(scene, camera);
      const w = canvas.width, h = canvas.height, [c, g] = cnv(w, h), k = w / view.W; g.drawImage(canvas, 0, 0);
      const vg = g.createRadialGradient(w / 2, h * 0.46, Math.hypot(w, h) * 0.25, w / 2, h * 0.46, Math.hypot(w, h) * 0.5); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,2,14,.7)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
      const opa = el => +(el.style.opacity || 0);
      if (opa(flashEl) > 0) { g.globalAlpha = opa(flashEl); g.globalCompositeOperation = 'screen'; g.fillStyle = '#e8d0ff'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
      const txt = (s, size, y, colr, font = 'Nunito, system-ui, sans-serif', wt = '900') => { g.font = `${wt} ${size}px ${font}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = size * 0.18; g.strokeStyle = 'rgba(30,8,50,.95)'; g.strokeText(s, w / 2, y); g.fillStyle = colr; g.fillText(s, w / 2, y) };
      if (opa(say) > 0) { g.globalAlpha = opa(say); txt(say.textContent, Math.max(18, Math.min(34, view.W * 0.032)) * k, Math.max(16, view.H * 0.07) * k + 26 * k, '#fff3d8', 'Georgia, serif', 'italic 700'); g.globalAlpha = 1 }
      if (opa(ring) > 0) {
        const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(ring.style.transform || ''), R = parseFloat(ring.style.width) || 100;
        if (m) { const cx = (+m[1] + R / 2) * k, cy = (+m[2] + R / 2) * k, rr = R / 120 * RR * k; g.lineWidth = 13 * R / 120 * k; g.strokeStyle = 'rgba(40,10,70,.75)'; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke(); g.lineWidth = 9 * R / 120 * k; g.strokeStyle = '#ffd76e'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, rr, -Math.PI / 2, -Math.PI / 2 + TAU * Qs.p); g.stroke();
          g.font = `900 ${Math.max(14, Math.min(22, view.W * 0.022)) * k}px Nunito, sans-serif`; const tw = g.measureText(tapEl.textContent).width + 30 * k, th = 34 * k, ty = cy + R * 0.56 * k; g.fillStyle = 'rgba(120,40,200,.85)'; g.beginPath(); g.roundRect(cx - tw / 2, ty - th / 2, tw, th, th / 2); g.fill(); g.lineWidth = 3 * k; g.strokeStyle = '#ffd76e'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(tapEl.textContent, cx, ty); g.textBaseline = 'alphabetic' }
      }
      if (opa(qp) > 0) txt(qp.textContent, Math.max(20, Math.min(40, view.W * 0.036)) * k, Math.max(12, view.H * 0.05) * k + 34 * k, '#ffe7a8');
      if (opa(ttl) > 0) txt(ttl.textContent, Math.max(26, Math.min(62, view.W * 0.05)) * k, view.H * 0.06 * k + 54 * k, '#ffe7a8');
      if (opa(sub) > 0) { const s = Math.max(14, Math.min(24, view.W * 0.023)) * k; txt('Écris des règles (QUAND, TANT QUE, ET, OU, NON…) pour contrôler tes boules.', s, h - view.H * 0.06 * k - s * 1.5, '#f0e6ff', 'Nunito, sans-serif', '800'); txt('Ouvre ton grimoire : onglet 📕 Codex', s, h - view.H * 0.06 * k, '#ffd76e', 'Nunito, sans-serif', '800') }
      if (opa(fadeEl) > 0) { g.globalAlpha = opa(fadeEl); g.fillStyle = '#05030a'; g.fillRect(0, 0, w, h); g.globalAlpha = 1 }
      g.font = `italic ${19 * k}px Georgia, serif`; g.fillStyle = 'rgba(20,10,40,.6)'; const bw = 110 * k, bh = 40 * k; g.beginPath(); g.roundRect(w - bw - 14 * k, h - bh - 14 * k, bw, bh, bh / 2); g.fill(); g.fillStyle = '#e8dcff'; g.textAlign = 'center'; g.fillText('Passer ⏭', w - bw / 2 - 14 * k, h - 14 * k - bh / 2 + 6 * k);
      return c.toDataURL('image/jpeg', q);
    },
    finish,
  });
}
