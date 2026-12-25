// =========================================================================================
// The end of the story: the cousins' bedroom, in 3D. The book is set down on their night table;
// they sleep, under the Seraph's halo, their new night light. (It was them we were telling the story to.)
// Built far from the alchemist's bench (at x = RX), lit by its own lights.
// =========================================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawCousin } from './art.js';

export const RX = 60; // (where the room is)
const TAU = Math.PI * 2;
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
export function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]) } return t }
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function star(g, x, y, R, r = R * 0.45) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath() }
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + 8 * s); g.bezierCurveTo(x - 12 * s, y - 1 * s, x - 8 * s, y - 11 * s, x, y - 5 * s); g.bezierCurveTo(x + 8 * s, y - 11 * s, x + 12 * s, y - 1 * s, x, y + 8 * s); g.closePath() }

// ---- textures ----
function wallpaper() { // night blue, little stars and moons
  const [c, g] = cnv(512, 512), r = rng(21); g.fillStyle = '#3a3f7a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = ((y / 64) % 2) * 32; x < 512; x += 64) { g.fillStyle = 'rgba(255,236,170,.55)'; star(g, x + 16, y + 16, 7); g.fill() }
  for (let i = 0; i < 6; i++) { const x = r() * 512, y = r() * 512; g.fillStyle = 'rgba(255,236,170,.4)'; g.beginPath(); g.arc(x, y, 9, 0, TAU); g.fill(); g.fillStyle = '#3a3f7a'; g.beginPath(); g.arc(x + 4, y - 3, 8, 0, TAU); g.fill() }
  g.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 900; i++) g.fillRect(r() * 512, r() * 512, 2, 2);
  return tex(c, [3, 1.5]);
}
function planks() {
  const [c, g] = cnv(512, 512), r = rng(5); for (let i = 0; i < 8; i++) { const b = 96 + r() * 26; g.fillStyle = `rgb(${b + 40},${b},${b - 40})`; g.fillRect(0, i * 64, 512, 64); g.fillStyle = 'rgba(40,20,5,.55)'; g.fillRect(0, i * 64, 512, 3); for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(60,30,10,${0.1 + r() * 0.15})`; g.beginPath(); const y = i * 64 + r() * 64; g.moveTo(0, y); g.bezierCurveTo(170, y + 4, 340, y - 4, 512, y + 2); g.stroke() } g.fillRect(r() * 512, i * 64, 3, 64) }
  return tex(c, [3, 3]);
}
function blanket(col, pat, kind) {
  const [c, g] = cnv(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.fillStyle = pat;
  for (let y = 16; y < 256; y += 40) for (let x = 16 + ((y / 40) % 2) * 20; x < 256; x += 40) { if (kind === 'heart') heart(g, x, y, 1); else star(g, x, y, 9); g.fill() }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 256, 22); return tex(c);
}
function nightSky() {
  const [c, g] = cnv(256, 256), r = rng(9), sk = g.createLinearGradient(0, 0, 0, 256); sk.addColorStop(0, '#0c0a2a'); sk.addColorStop(1, '#2e2668'); g.fillStyle = sk; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,248,220,${0.4 + r() * 0.6})`; const s = r() < 0.15 ? 3 : 1.5; g.fillRect(r() * 256, r() * 256, s, s) }
  g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(184, 70, 28, 0, TAU); g.fill(); g.fillStyle = '#0c0a2a'; g.beginPath(); g.arc(198, 62, 24, 0, TAU); g.fill();
  return tex(c);
}
// a sleeping cousin's head, in the game's style, as it shows above the blanket
export function sleepyHead(who, t) {
  const [c, g] = cnv(256, 256), s = who === 'A' ? 2.1 : 2.3, feet = who === 'A' ? 128 + 80 * s : 128 + 64 * s;
  g.save(); g.beginPath(); g.rect(0, 0, 256, who === 'A' ? feet - 52 * s : feet - 40 * s); g.clip();
  drawCousin(g, 'game', who, 128, feet, s, 1, 1, t);
  g.restore();
  // eyes closed, a little smile, pink cheeks
  const fy = feet + (who === 'A' ? -68 : -54) * s, ex = (who === 'A' ? 5 : 4.5) * s;
  for (const sx of [-1, 1]) { g.fillStyle = '#ffd9b8'; g.beginPath(); g.ellipse(128 + sx * ex, fy, 3 * s, 3.4 * s, 0, 0, TAU); g.fill(); g.strokeStyle = '#3a2a3a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(128 + sx * ex, fy - 1, 2.6 * s, 0.25, Math.PI - 0.25); g.stroke(); g.fillStyle = 'rgba(255,120,140,.4)'; g.beginPath(); g.ellipse(128 + sx * (ex + 3 * s), fy + 4 * s, 3 * s, 2 * s, 0, 0, TAU); g.fill() }
  return tex(c);
}
function zTex() { const [c, g] = cnv(64, 64); g.font = '700 48px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 6; g.strokeStyle = '#2a1a4a'; g.strokeText('z', 32, 32); g.fillStyle = '#fff6d8'; g.fillText('z', 32, 32); return tex(c) }
function glowTex(rgb) { const [c, g] = cnv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.3, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return tex(c) }

// ---- the room ----
// returns { group, nightTop (where the book lands), halo, update(t, k) }
export function buildRoom(keep, low) {
  const G = new THREE.Group(); G.position.x = RX;
  const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8 }, o));
  const add = (geo, mat, x, y, z, rx = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); G.add(m); return m };
  // floor, walls
  add(new THREE.PlaneGeometry(14, 12), M({ map: keep(planks()) }), 0, 0, -0.5, -Math.PI / 2);
  const wall = M({ map: keep(wallpaper()), roughness: 0.95 });
  add(new THREE.PlaneGeometry(14, 7), wall, 0, 3.5, -5.5);
  add(new THREE.PlaneGeometry(12, 7), wall, -7, 3.5, 0.5, 0, Math.PI / 2); add(new THREE.PlaneGeometry(12, 7), wall, 7, 3.5, 0.5, 0, -Math.PI / 2);
  add(new THREE.BoxGeometry(14, 0.25, 0.12), M({ color: 0x6a4a3a }), 0, 0.12, -5.44); // (the skirting board)
  // the window, the moon outside, the curtains
  add(new THREE.PlaneGeometry(2.6, 2.1), new THREE.MeshBasicMaterial({ map: keep(nightSky()) }), 0, 4.3, -5.48);
  const fr = M({ color: 0x8a5a3a });
  for (const [w, h, x, y] of [[2.9, 0.14, 0, 5.4], [2.9, 0.14, 0, 3.2], [0.14, 2.3, -1.38, 4.3], [0.14, 2.3, 1.38, 4.3], [0.09, 2.1, 0, 4.3], [2.6, 0.09, 0, 4.3]]) add(new THREE.BoxGeometry(w, h, 0.12), fr, x, y, -5.42);
  const cur = M({ color: 0xf59ac4, side: THREE.DoubleSide, roughness: 0.9 });
  for (const sx of [-1, 1]) { const geo = new THREE.PlaneGeometry(0.9, 2.9, 8, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 0.45) * 7) * 0.08); geo.computeVertexNormals(); add(geo, cur, sx * 1.75, 4.1, -5.3) }
  add(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 8), M({ color: 0x8a5a3a, metalness: 0.4 }), 0, 5.6, -5.3, 0, 0).rotation.z = Math.PI / 2;
  // a bed: its frame, headboard, mattress, pillow, blanket; the child's head on the pillow
  const heads = [];
  function bed(x, sc, col, blk, who) {
    const B = new THREE.Group(); B.position.set(x, 0, -2.6); B.scale.setScalar(sc); G.add(B);
    const wood = M({ color: col });
    const fb = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.55, 4.2, 3, 0.08), wood); fb.position.set(0, 0.45, 0); B.add(fb);
    const hb = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.7, 0.18, 3, 0.08), wood); hb.position.set(0, 1.15, -2.1); B.add(hb);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.18, 40), wood); top.rotation.x = Math.PI / 2; top.position.set(0, 2.05, -2.1); top.scale.set(1, 1, 0.45); B.add(top); // (the rounded top of the headboard: a flat disc behind, half hidden)
    const ftb = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.0, 0.16, 3, 0.06), wood); ftb.position.set(0, 0.8, 2.1); B.add(ftb);
    const mat = new THREE.Mesh(new RoundedBoxGeometry(2.1, 0.35, 4.0, 3, 0.1), M({ color: 0xf4efe6 })); mat.position.set(0, 0.85, 0); B.add(mat);
    const pil = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.32, 0.8, 4, 0.14), M({ color: 0xffffff })); pil.position.set(0, 1.15, -1.5); pil.rotation.x = -0.25; B.add(pil);
    const bl = new THREE.Mesh(new RoundedBoxGeometry(2.25, 0.32, 3.0, 4, 0.12), M({ map: keep(blk), roughness: 0.95 })); bl.position.set(0, 1.12, 0.55); B.add(bl); const bump = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), bl.material); bump.scale.set(0.62, 0.2, 1.05); bump.position.set(0, 1.27, 0.35); B.add(bump); // (a little body, curled up under the blanket)
    const fold = new THREE.Mesh(new RoundedBoxGeometry(2.27, 0.18, 0.4, 3, 0.08), M({ color: 0xffffff })); fold.position.set(0, 1.3, -0.85); B.add(fold); // (the sheet folded over)
    const hm = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(sleepyHead(who, 0)), alphaTest: 0.05, color: 0xb0a8c8 })); hm.scale.set(1.6, 1.6, 1);
    hm.position.set(0, 1.74, -1.3); B.add(hm); // (a sprite: it always faces us, like a drawing tucked in the bed) heads.push({ m: hm, B, who });
    return B;
  }
  bed(-2.4, 1, 0xf2a7c8, blanket('#c7a6f0', 'rgba(255,255,255,.7)', 'heart'), 'A');
  bed(2.3, 0.86, 0x8cc8f2, blanket('#4f8fe0', 'rgba(255,240,170,.8)', 'star'), 'R');
  // the night table between them (the book lands on it)
  const nt = M({ color: 0xb07a4c });
  add(new RoundedBoxGeometry(1.1, 1.3, 1.0, 3, 0.05), nt, 0, 0.65, -3.6); add(new RoundedBoxGeometry(1.25, 0.1, 1.15, 3, 0.04), nt, 0, 1.33, -3.6);
  add(new THREE.SphereGeometry(0.06, 12, 8), M({ color: 0xffd76e, metalness: 0.8, roughness: 0.3 }), 0, 0.85, -3.08);
  const nightTop = new THREE.Vector3(RX, 1.39, -3.55);
  // the halo: a ring of soft gold, hung above the beds by a golden thread, with its warm light
  const halo = new THREE.Group(); halo.position.set(0, 3.9, -2.2); G.add(halo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.07, 14, 60), new THREE.MeshStandardMaterial({ color: 0xffd76e, emissive: 0xffc04a, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 })); ring.rotation.x = Math.PI / 2 - 0.25; halo.add(ring);
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 3.2, 4), new THREE.MeshBasicMaterial({ color: 0xffe8a0 })); thread.position.y = 1.65; halo.add(thread);
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: keep(glowTex('255,205,120')), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 })); gl.scale.set(3, 3, 1); halo.add(gl);
  const L = new THREE.PointLight(0xffb868, 5, 7, 1.6); L.position.y = -0.2; halo.add(L);
  // the moonlight through the window, cool on the floor
  const moonL = new THREE.SpotLight(0x9db4ff, 18, 18, 0.5, 0.6, 1.2); moonL.position.set(0, 4.8, -6.2); moonL.target.position.set(0.5, 0, 0.5); G.add(moonL, moonL.target);
  const amb = new THREE.PointLight(0x5a60b0, 2.4, 20, 1); amb.position.set(0, 6, 5); G.add(amb);
  // little « z » rising from the sleepers, and golden motes around the halo
  const zt = keep(zTex()), zs = [];
  for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zt, transparent: true, depthWrite: false })); s.scale.set(0.4, 0.4, 1); G.add(s); zs.push({ s, who: i % 2, ph: i / 6 }) }
  const motes = []; const mt = keep(glowTex('255,230,150'));
  for (let i = 0; i < (low ? 10 : 24); i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(0.12, 0.12, 1); G.add(s); motes.push({ s, a: Math.random() * TAU, r: 0.6 + Math.random() * 1.6, y: Math.random() * 3, sp: 0.2 + Math.random() * 0.4 }) }
  G.visible = false;
  function update(t, k, cam) { // k: 0..1 how much the room has come alive
    ring.rotation.z = t * 0.3; halo.position.y = 3.9 + Math.sin(t * 1.2) * 0.05; gl.material.opacity = 0.3 + 0.06 * Math.sin(t * 1.5); L.intensity = 5 + 0.6 * Math.sin(t * 1.5); // (a night light, not a lamp: a soft warm pool, the room stays dark)
    zs.forEach((z, i) => { const u = (t * 0.25 + z.ph) % 1, base = z.who ? [2.3, 2.05, -3.55] : [-2.4, 2.2, -3.6]; z.s.position.set(base[0] + 0.3 + u * 0.7 + Math.sin(u * 6 + i) * 0.1, base[1] + u * 1.6, base[2] + 0.2); z.s.material.opacity = Math.sin(u * Math.PI) * k; z.s.scale.setScalar(0.25 + u * 0.3) });
    motes.forEach(m => { m.a += m.sp * 0.016; m.y = (m.y + 0.004) % 3; m.s.position.set(Math.cos(m.a) * m.r, 1.6 + m.y, -2.2 + Math.sin(m.a) * m.r * 0.6); m.s.material.opacity = Math.sin(m.y / 3 * Math.PI) * 0.8 * k });
    heads.forEach((h, i) => { h.m.position.y = 1.95 + Math.sin(t * 1.6 + i * 2) * 0.012; h.m.position.y = 1.74 + Math.sin(t * 1.6 + i * 2) * 0.012 }); // (they breathe)
  }
  return { group: G, nightTop, halo, update };
}
