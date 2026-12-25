// =========================================================================================
// The book again, after each boss: the light Titi brought back, and why it would not do.
// After the Seraph: the halo, the perfect night light, and the cousins asleep at last.
// Played in 2D over the game (no 3D): an open book, its words written as they are said.
// =========================================================================================
import { TAU, clamp, seg, fontsReady } from './pages.js';
import { leftStory, rightStory, bedroom, glow, star, heart, shape, rrect, since, on } from './story.js';

const O = '#1a0a2a';
// where things are in the bedroom picture (584 x 684)
const LAMP = [269, 430], FACE = { A: [127, 385, 2.1], R: [369, 428, 1.85] }, EYES = { A: [[116.5, 389], [137.5, 389]], R: [[360.7, 432], [377.3, 432]] };
function bubble(g, x, y, txt, k, tail = -1) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k);
  g.font = '700 36px "SW Fell", Georgia, serif'; const w = g.measureText(txt).width + 40;
  rrect(g, -w / 2, -32, w, 64, 30); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke();
  g.beginPath(); g.moveTo(tail * 10, 26); g.lineTo(tail * 24, 50); g.lineTo(tail * 26, 24); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(tail * 8 - 2, 20, tail * 18 + 4 * Math.sign(-tail), 8);
  g.fillStyle = O; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2); g.restore();
}
function titi(g, wiz, x, y, s, t) { if (wiz) try { wiz(g, x, y, s, t, 'cosmos') } catch (e) {} }
const pop = (P, k, d = 0.35) => { const v = since(P, k); if (v < 0) return 0; const u = clamp(v / d, 0, 1); return u < 1 ? u * (1 + 0.25 * Math.sin(u * Math.PI)) : 1 };

// ---- the cousins' faces, redrawn for their reactions ----
// who: 'A' (the girl) or 'R' (the boy); kind: 'yuck', 'cold', 'panic', 'dazzle', 'sleep', 'yawn'; k: 0..1 how much
const FX = { A: { c: [127, 393], rx: 21, ry: 15, eye: [[116.5, 389], [137.5, 389]], mouth: [127, 399], s: 1.1 }, R: { c: [369, 436], rx: 16, ry: 12, eye: [[360.7, 432], [377.3, 432]], mouth: [369, 441], s: 0.85 } };
function faceAs(g, who, kind, t, k = 1) {
  if (k <= 0) return; const F = FX[who], s = F.s, [mx, my] = F.mouth;
  g.save(); g.globalAlpha = Math.min(1, k * 2);
  g.fillStyle = '#ffd9b8'; g.beginPath(); g.ellipse(F.c[0], F.c[1], F.rx, F.ry, 0, 0, TAU); g.fill(); // (the face as it was is painted over)
  const tint = { yuck: 'rgba(120,200,70,.35)', cold: 'rgba(110,170,255,.4)', panic: 'rgba(255,120,120,.18)' }[kind];
  if (tint) { g.fillStyle = tint; g.beginPath(); g.ellipse(F.c[0], F.c[1] - 4, F.rx + 4, F.ry + 6, 0, 0, TAU); g.fill() }
  g.strokeStyle = O; g.fillStyle = O; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 2.4 * s;
  const [[x1, y1], [x2]] = F.eye;
  if (kind === 'yuck') { // eyes squeezed shut (> <), a wavy mouth, the tongue out
    for (const [x, d] of [[x1, 1], [x2, -1]]) { g.beginPath(); g.moveTo(x - 4 * s * d, y1 - 4 * s); g.lineTo(x + 4 * s * d, y1); g.lineTo(x - 4 * s * d, y1 + 4 * s); g.stroke() }
    g.beginPath(); for (let i = 0; i <= 8; i++) { const x = mx - 9 * s + i * 2.25 * s; g.lineTo(x, my + Math.sin(i * 1.6 + t * 6) * 2 * s) } g.stroke();
    g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(mx + 3 * s, my + 5 * s, 4 * s, 5 * s, 0.2, 0, TAU); g.fill(); g.stroke();
  } else if (kind === 'cold') { // wide eyes, teeth chattering, a red nose
    for (const x of [x1, x2]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y1, 4.2 * s, 0, TAU); g.fill(); g.stroke(); g.fillStyle = O; g.beginPath(); g.arc(x, y1 + 0.5, 1.8 * s, 0, TAU); g.fill() }
    const ch = Math.sin(t * 40) * 1.5 * s; g.fillStyle = '#fff'; rrect(g, mx - 9 * s, my - 3 * s + ch * 0.5, 18 * s, 7 * s, 2 * s); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(mx - 9 * s, my + 0.5 + ch * 0.5); for (let i = 1; i <= 6; i++) g.lineTo(mx - 9 * s + i * 3 * s, my + (i % 2 ? -2 : 2) * s + 0.5 + ch * 0.5); g.lineWidth = 1.4 * s; g.stroke();
    g.fillStyle = '#ff5a6a'; g.beginPath(); g.arc(mx, my - 6 * s, 2.6 * s, 0, TAU); g.fill();
  } else if (kind === 'panic') { // huge eyes, a big « O », a drop of sweat
    for (const x of [x1, x2]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y1 - 1, 5 * s, 0, TAU); g.fill(); g.stroke(); g.fillStyle = O; g.beginPath(); g.arc(x + Math.sin(t * 9) * 1.4, y1 - 1, 1.6 * s, 0, TAU); g.fill() }
    g.fillStyle = '#7a1a2a'; g.beginPath(); g.ellipse(mx, my + 2 * s, 5 * s, 6.5 * s + Math.sin(t * 12) * 0.8, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#8cd0ff'; g.beginPath(); const sx = F.c[0] + F.rx + 2, sy = y1 - 8 + ((t * 30) % 14); g.moveTo(sx, sy - 6); g.quadraticCurveTo(sx + 5, sy + 2, sx, sy + 4); g.quadraticCurveTo(sx - 5, sy + 2, sx, sy - 6); g.fill(); g.lineWidth = 1.2; g.stroke();
  } else if (kind === 'dazzle') { // sunglasses, and a grimace
    g.fillStyle = '#111'; for (const x of [x1, x2]) { rrect(g, x - 7 * s, y1 - 5 * s, 14 * s, 10 * s, 4 * s); g.fill() } g.lineWidth = 2.5; g.beginPath(); g.moveTo(x1 + 7 * s, y1); g.lineTo(x2 - 7 * s, y1); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const x of [x1, x2]) g.fillRect(x - 5 * s, y1 - 3 * s, 4 * s, 2 * s);
    g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(mx - 7 * s, my + 1); g.lineTo(mx + 7 * s, my + 1); g.stroke(); g.fillStyle = '#fff'; g.fillRect(mx - 6 * s, my - 1.5, 12 * s, 3);
  } else if (kind === 'yawn' || kind === 'sleep') { // eyes closed; a yawn, or a little sleeping mouth
    for (const x of [x1, x2]) { g.beginPath(); g.arc(x, y1 - 1, 4 * s, 0.25, Math.PI - 0.25); g.stroke() }
    if (kind === 'yawn') { g.fillStyle = '#7a1a2a'; g.beginPath(); g.ellipse(mx, my + 2 * s, 4.5 * s, 6 * s, 0, 0, TAU); g.fill(); g.stroke() }
    else { g.beginPath(); g.arc(mx, my, 2.5 * s, 0, Math.PI); g.stroke() }
    g.fillStyle = 'rgba(255,120,140,.35)'; for (const x of [x1, x2]) { g.beginPath(); g.ellipse(x + (x < F.c[0] ? -4 : 4) * s, y1 + 6 * s, 4 * s, 2.6 * s, 0, 0, TAU); g.fill() }
  }
  g.restore();
}
const faces = (g, kind, t, k) => { faceAs(g, 'A', kind, t, k); faceAs(g, 'R', kind, t + 0.4, k) };
// a cloud of smoke, steam or stink
function puff(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.moveTo(x + Math.cos(a) * r * 0.55 + r * 0.6, y + Math.sin(a) * r * 0.4); g.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.4, r * 0.6, 0, TAU) } g.fill() }
const easeOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), bounce = k => { k = clamp(k, 0, 1); return k < 1 ? 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.25 : 1 };

// ---- the five lights ----
function crown(g, t, k) { // the crown of the Gloubi King, green gold, dripping
  g.save(); g.translate(LAMP[0], LAMP[1] + 10); g.scale(1.5 * k, 1.5 * k);
  g.beginPath(); g.moveTo(-30, 10); g.lineTo(-34, -22); g.lineTo(-18, -6); g.lineTo(0, -30); g.lineTo(18, -6); g.lineTo(34, -22); g.lineTo(30, 10); g.closePath(); shape(g, '#ffd23a');
  for (const [x, c] of [[-18, '#6fe36b'], [0, '#ff5a7a'], [18, '#6fe36b']]) { g.beginPath(); g.arc(x, 0, 4.5, 0, TAU); shape(g, c, 1.6) }
  g.fillStyle = 'rgba(111,227,107,.85)'; g.beginPath(); g.moveTo(-32, -6); g.quadraticCurveTo(-10, 2, 8, -8); g.quadraticCurveTo(22, -2, 34, -10); g.lineTo(30, 10); g.lineTo(-30, 10); g.closePath(); g.fill(); // (it is covered in jelly)
  g.restore();
}
function crystal(g, t, k, pulse) {
  g.save(); g.translate(LAMP[0], LAMP[1] + 16); g.rotate(Math.sin(t) * 0.04); g.scale(1.4 * k, 1.4 * k);
  glow(g, 0, -24, 90, '160,220,255', 0.6 * pulse);
  for (const [x, h, w] of [[-14, 40, 12], [12, 34, 11], [0, 58, 16]]) { g.beginPath(); g.moveTo(x - w, 8); g.lineTo(x - w * 0.8, -h + 10); g.lineTo(x, -h); g.lineTo(x + w * 0.8, -h + 10); g.lineTo(x + w, 8); g.closePath(); shape(g, '#9fe3ff', 2.5); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(x - w * 0.5, 4); g.lineTo(x - w * 0.4, -h + 14); g.lineTo(x - 2, -h + 6); g.closePath(); g.fill() }
  g.restore();
}
function jar(g, t, k, f, lidOff) { // the flame in its jar (f: how big the flame is)
  g.save(); g.translate(LAMP[0], LAMP[1] + 18); g.scale(1.3 * k, 1.3 * k);
  const fl = (s, col) => { g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-22 * s, -4 * s, -12 * s, -30 * s, Math.sin(t * 9) * 4 * s, -56 * s); g.bezierCurveTo(12 * s, -30 * s, 22 * s, -4 * s, 0, 6); g.fillStyle = col; g.fill() };
  fl(1.1 * f, '#ff6a1a'); fl(0.75 * f, '#ffb23a'); fl(0.42 * f, '#fff2a0');
  rrect(g, -26, -50, 52, 60, 12); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke();
  if (!lidOff) { g.fillStyle = '#8a5a34'; g.fillRect(-20, -58, 40, 9); g.strokeRect(-20, -58, 40, 9) }
  g.restore();
}
function bigStar(g, t, k, R = 40) { g.save(); g.translate(LAMP[0], LAMP[1] - 10); g.rotate(t * 0.6); g.scale(k, k); g.fillStyle = '#fff3a0'; star(g, 0, 0, R, R * 0.43); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#c8a020'; g.stroke(); g.fillStyle = O; g.beginPath(); g.arc(-8, -4, 3, 0, TAU); g.arc(8, -4, 3, 0, TAU); g.fill(); g.lineWidth = 2; g.beginPath(); g.arc(0, 3, 6, 0.3, Math.PI - 0.3); g.stroke(); g.restore() } // (a happy star, with a face)

// ---- the pages ----
export const BOSS_PAGES = {
  slimeKing: { title: 'La couronne qui colle', caption: 'Beurk, ça colle !', num: 12, lines: [
    { t: 'Titi rapporta d’abord la couronne du Roi Gloubi. Elle brillait joliment dans le noir…', ev: 'l1', cues: [['couronne', 'bring'], ['brillait', 'glow']] },
    { t: 'Mais elle collait partout et sentait la gelée ! Ce n’était pas une bonne veilleuse.', ev: 'l2', cues: [['collait', 'react'], ['sentait', 'stink']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = since(P, 'bring'), gl = on(P, 'glow', 1), r = since(P, 'react'), st = since(P, 'stink');
      // the jelly spreads: a puddle on the night table, strings to the beds, a glob flies onto the girl's pillow
      const goo = r < 0 ? 0 : easeOut(r / 2.5);
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.66, hide: 0, under: g2 => {
        if (b < 0) return; glow(g2, LAMP[0], LAMP[1], 300, '140,255,120', (0.45 + 0.25 * Math.sin(t * 3)) * Math.max(gl, 0.5));
        if (goo > 0) { g2.fillStyle = '#6fe36b'; g2.strokeStyle = O; g2.lineWidth = 2.5; g2.beginPath(); g2.ellipse(LAMP[0], 472, 18 + 10 * goo, 6, 0, 0, TAU); g2.fill(); g2.stroke(); for (const x of [-16, -2, 14]) { const d = (10 + 50 * goo) * (0.7 + 0.3 * Math.sin(t * 2 + x)); g2.beginPath(); g2.moveTo(LAMP[0] + x - 5, 474); g2.quadraticCurveTo(LAMP[0] + x, 474 + d * 2, LAMP[0] + x + 5, 474); g2.fill(); g2.beginPath(); g2.arc(LAMP[0] + x, 476 + d, 5, 0, TAU); g2.fill(); g2.stroke() } g2.beginPath(); g2.ellipse(LAMP[0], 540, 20 + 70 * goo, 6 + 5 * goo, 0, 0, TAU); g2.fill(); g2.stroke() } // (it drips down the night table into a puddle on the floor)
        g2.save(); g2.translate(0, b < 0.5 ? -(1 - b / 0.5) * 120 : 0); crown(g2, t, bounce(b / 0.5)); g2.restore();
      } }, wiz);
      if (goo > 0) { // sticky strings between the crown, the beds and the girl's pillow
        g.strokeStyle = 'rgba(111,227,107,.9)'; g.lineWidth = 3; for (const [x, y] of [[200, 452], [330, 470]]) { const k = clamp(goo * 1.6, 0, 1); g.beginPath(); g.moveTo(LAMP[0], 440); g.quadraticCurveTo((LAMP[0] + x) / 2, 470 + Math.sin(t * 2) * 6, LAMP[0] + (x - LAMP[0]) * k, 440 + (y - 440) * k); g.stroke() }
        const gl2 = clamp((r - 0.3) / 0.6, 0, 1), gx = LAMP[0] + (150 - LAMP[0]) * gl2, gy = 420 - Math.sin(gl2 * Math.PI) * 120 + (348 - 420) * gl2;
        if (gl2 < 1) { g.fillStyle = '#6fe36b'; g.beginPath(); g.arc(gx, gy, 12, 0, TAU); g.fill(); g.lineWidth = 2; g.strokeStyle = O; g.stroke() }
        else { g.fillStyle = '#6fe36b'; g.beginPath(); g.ellipse(146, 352, 22, 9, -0.2, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(132, 354); g.quadraticCurveTo(134, 372 + Math.sin(t * 2) * 4, 138, 356); g.fill() } // (splat! on her hood)
      }
      const yuck = r < 0 ? 0 : clamp((r - 0.9) / 0.3, 0, 1); faces(g, 'yuck', t, yuck);
      if (st >= 0 || r > 1.5) { // a green stink rises in waves
        const k = clamp(Math.max(st, r - 1.5) / 1.2, 0, 1);
        for (let i = 0; i < 6; i++) { const u = (t * 0.35 + i / 6) % 1; g.save(); g.globalAlpha = k * Math.sin(u * Math.PI) * 0.75; puff(g, LAMP[0] - 60 + (i % 3) * 60 + Math.sin(u * 6 + i) * 18, 400 - u * 260, 16 + u * 22, '#9bd86a'); g.restore() }
        g.strokeStyle = `rgba(110,170,60,${k})`; g.lineWidth = 3.5; g.lineCap = 'round'; for (let j = 0; j < 3; j++) { g.beginPath(); for (let i = 0; i <= 12; i++) { const y = 400 - i * 12 - ((t * 40) % 12), x = LAMP[0] - 30 + j * 30 + Math.sin(i * 0.9 + t * 4 + j) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() }
        for (let i = 0; i < 3; i++) { const fx = LAMP[0] + Math.cos(t * (3 + i) + i * 2) * (50 + i * 20), fy = 330 + Math.sin(t * (5 + i) + i) * 30; g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.9)'; g.strokeStyle = O; g.lineWidth = 1.2; g.beginPath(); g.ellipse(fx - 5, fy - 8, 7, 4, -0.5 + Math.sin(t * 40) * 0.4, 0, TAU); g.ellipse(fx + 5, fy - 8, 7, 4, 0.5 - Math.sin(t * 40) * 0.4, 0, TAU); g.fill(); g.stroke(); g.fillStyle = O; g.beginPath(); g.ellipse(fx, fy, 7, 5.5, 0, 0, TAU); g.fill(); g.fillStyle = '#e2304a'; g.beginPath(); g.arc(fx + 4, fy - 2, 2, 0, TAU); g.fill(); g.globalAlpha = 1 } // (big flies)
      }
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (r >= 0) { bubble(g, 150, 250, 'Beurk !', clamp((r - 0.9) / 0.3, 0, 1), 1); bubble(g, 420, 300, 'Ça colle !', clamp((r - 0.9) / 0.35, 0, 1), -1) }
    } },
  yetiKing: { title: 'Le cristal trop froid', caption: 'Brrr, trop froid !', num: 14, lines: [
    { t: 'Ensuite, il rapporta un cristal de glace de la grotte du Grand Yéti. Quelle jolie lumière bleue…', ev: 'l1', cues: [['cristal', 'bring'], ['lumière', 'glow']] },
    { t: 'Mais il était si froid que les petits cousins avaient les doigts de pied gelés !', ev: 'l2', cues: [['froid', 'react'], ['pied', 'toes']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = since(P, 'bring'), gl = on(P, 'glow', 1), r = since(P, 'react'), to = since(P, 'toes'), fr = r < 0 ? 0 : easeOut(r / 2.6);
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.6 - 0.2 * fr, hide: 0, under: g2 => { if (b >= 0) crystal(g2, t, bounce(b / 0.5), gl * (0.7 + 0.3 * Math.sin(t * 3)) + fr) } }, wiz);
      if (fr > 0) {
        // the frost spreads from the crystal across the whole room
        const R = 60 + fr * 700; g.save(); g.beginPath(); g.arc(LAMP[0], LAMP[1], R, 0, TAU); g.clip();
        const fg = g.createRadialGradient(LAMP[0], LAMP[1], 0, LAMP[0], LAMP[1], R); fg.addColorStop(0, 'rgba(150,210,255,.18)'); fg.addColorStop(0.85, 'rgba(160,215,255,.3)'); fg.addColorStop(1, 'rgba(225,245,255,.7)'); g.fillStyle = fg; g.fillRect(0, 0, w, h);
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; // (big snowflakes of frost on the walls)
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, d0 = 110 + (i % 3) * 70, R = 10 + (i % 3) * 4; g.save(); g.translate(LAMP[0] + Math.cos(a) * d0, LAMP[1] - 60 + Math.sin(a) * d0 * 0.7); for (let j = 0; j < 6; j++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(R, 0); g.moveTo(R * 0.6, 0); g.lineTo(R * 0.85, -R * 0.25); g.moveTo(R * 0.6, 0); g.lineTo(R * 0.85, R * 0.25); g.stroke() } g.restore() }
        g.restore();
        // the window freezes, icicles grow on the beds, it snows in the room
        g.fillStyle = `rgba(235,248,255,${0.7 * fr})`; rrect(g, 196, 70, 140, 170, 10); g.fill();
        g.fillStyle = `rgba(230,248,255,${fr})`; g.strokeStyle = O; g.lineWidth = 2;
        for (const [x0, x1, y] of [[24, 230, 276], [306, 432, 332], [446, 574, 150]]) for (let x = x0 + 14; x < x1 - 10; x += 20) { const l = (14 + ((x * 7) % 16)) * clamp(fr * 1.4 - 0.2, 0, 1); if (l <= 1) continue; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y + l); g.lineTo(x + 6, y); g.closePath(); g.fill(); g.stroke() }
        g.fillStyle = `rgba(255,255,255,${fr})`; for (let i = 0; i < 60; i++) { const x = (i * 97 + t * 25 * (1 + i % 3) + Math.sin(t + i) * 10) % w, y = (i * 53 + t * 70 * (1 + i % 2)) % h; g.beginPath(); g.arc(x, y, 1.6 + (i % 3), 0, TAU); g.fill() }
      }
      if (b >= 0) { // a thermometer on the wall: its red line drops to the bottom, into the blue
        g.save(); g.translate(400, 120); rrect(g, -9, -2, 18, 104, 9); shape(g, '#fff', 2.5); g.beginPath(); g.arc(0, 106, 13, 0, TAU); g.fillStyle = fr > 0.6 ? '#4f8fe0' : '#e2304a'; g.fill(); g.stroke();
        const lv = 90 * (1 - fr); g.fillStyle = fr > 0.6 ? '#4f8fe0' : '#e2304a'; g.fillRect(-4, 98 - lv, 8, lv + 6); g.strokeStyle = O; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(9, 10 + i * 16); g.lineTo(15, 10 + i * 16); g.stroke() } g.restore();
      }
      if (fr > 0) {
        // their breath turns to little clouds
        for (const [x, y, ph] of [[127, 400, 0], [369, 442, 1.3]]) { const u = ((t * 0.7 + ph) % 1); g.save(); g.globalAlpha = fr * Math.sin(u * Math.PI) * 0.9; puff(g, x + 20 + u * 30, y - u * 40, 7 + u * 10, '#ffffff'); g.restore() }
      }
      faces(g, 'cold', t, clamp((r - 0.6) / 0.4, 0, 1));
      // the toes sticking out at the foot of the beds, caught in blocks of ice
      if (to >= 0) { const k = bounce(to / 0.5); for (const [x, y, s] of [[196, 548, 2.2], [412, 550, 1.9]]) { g.save(); g.translate(x, y); g.scale(s * k, s * k); g.fillStyle = '#ffd9b8'; g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 16, 10, 0, 0, TAU); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-10 + i * 6.5, -8, 3.2, 0, TAU); g.fill(); g.stroke() } rrect(g, -24, -22, 48, 36, 6); g.fillStyle = 'rgba(170,225,255,.55)'; g.fill(); g.strokeStyle = '#4f8fe0'; g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-18, -18, 6, 18); g.restore() } }
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (r >= 0) { bubble(g, 150, 250, 'Brrr !', pop(P, 'react'), 1); if (to >= 0) bubble(g, 420, 300, 'Mes pieds !', pop(P, 'toes'), -1) }
    } },
  dragon: { title: 'La flamme trop chaude', caption: 'Au feu !', num: 16, lines: [
    { t: 'Puis il rapporta une flamme du Dragon du volcan, bien chaude et bien brillante…', ev: 'l1', cues: [['flamme', 'bring'], ['brillante', 'glow']] },
    { t: 'Mais elle a failli brûler les rideaux ! Vite, de l’eau !', ev: 'l2', cues: [['Mais', 'grow'], ['brûler', 'react'], ['eau', 'water']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = since(P, 'bring'), gl = on(P, 'glow', 1), gr = since(P, 'grow'), r = since(P, 'react'), wa0 = since(P, 'water'), wa = wa0 < 0 ? -1 : wa0 - 1.3; // (the fire climbs a little before the water comes)
      const big = gr < 0 ? 1 : 1 + easeOut(gr / 1.2) * 1.2, out = wa < 0 ? 0 : clamp((wa - 0.5) / 0.9, 0, 1);
      // the fire on the curtain: it climbs from the bottom (react), until the water puts it out
      const climb = r < 0 ? 0 : easeOut(r / 1.6), fire = climb * (1 - out);
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.55 - 0.15 * fire, hide: 0, under: g2 => { if (b >= 0) { glow(g2, LAMP[0], LAMP[1], 240 + 80 * (big - 1), '255,150,60', (0.45 + 0.1 * Math.sin(t * 13)) * gl); jar(g2, t, bounce(b / 0.5), big * (1 - out * 0.7), gr >= 0) } } }, wiz);
      if (gr >= 0 && gr < 1) { // the lid flies off
        const u = gr; g.save(); g.translate(LAMP[0] + u * 90, LAMP[1] - 60 - Math.sin(u * Math.PI) * 140 + u * u * 60); g.rotate(u * 8); g.beginPath(); g.ellipse(0, 0, 28, 10, 0, 0, TAU); shape(g, '#8a5a34', 2.5); g.beginPath(); g.ellipse(0, -6, 8, 5, 0, 0, TAU); shape(g, '#a8784a', 2); g.restore() } // (the round lid)
      if (r >= 0 && r < 0.6) { // a tongue of fire leaps from the jar to the curtain
        const u = r / 0.6; for (let i = 0; i < 8; i++) { const v = u - i * 0.05; if (v < 0) continue; const x = LAMP[0] + (346 - LAMP[0]) * v, y = 380 - Math.sin(v * Math.PI) * 150 + (240 - 380) * v; g.fillStyle = i % 2 ? '#ffb23a' : '#ff6a1a'; g.beginPath(); g.arc(x, y, 12 - i, 0, TAU); g.fill() } }
      if (climb > 0) {
        // smoke gathers under the ceiling
        const sm = clamp(r / 3, 0, 1) * (1 - clamp((wa - 1.5) / 2, 0, 1)); g.fillStyle = `rgba(60,55,65,${0.55 * sm})`; g.fillRect(0, 0, w, 40 + 60 * sm); for (let i = 0; i < 8; i++) puff(g, (i * 80 + t * 20) % (w + 80) - 40, 50 + 60 * sm + Math.sin(i + t) * 8, 30, `rgba(60,55,65,${0.55 * sm})`);
        // the curtain chars where the fire has passed
        g.fillStyle = `rgba(30,15,10,${0.75 * climb})`; g.beginPath(); g.moveTo(330, 250); g.quadraticCurveTo(338, 250 - 130 * climb, 350, 250 - 190 * climb); g.quadraticCurveTo(366, 250 - 120 * climb, 362, 250); g.closePath(); g.fill();
        if (fire > 0.02) { // the flames, licking up the curtain, and their light all over the room
          glow(g, 346, 250 - 100 * climb, 260, '255,140,40', 0.7 * fire); g.fillStyle = `rgba(255,120,30,${0.12 * fire * (0.7 + 0.3 * Math.sin(t * 17))})`; g.fillRect(0, 0, w, h);
          for (let k = 0; k < 7; k++) { const x = 324 + k * 7, hh = (60 + 140 * climb) * (0.6 + 0.4 * Math.sin(t * 11 + k * 1.7)) * fire, s = 12 + (k % 3) * 4; g.beginPath(); g.moveTo(x - s, 256); g.quadraticCurveTo(x - s * 1.2, 256 - hh * 0.5, x + Math.sin(t * 9 + k) * 6, 256 - hh); g.quadraticCurveTo(x + s * 1.2, 256 - hh * 0.5, x + s, 256); g.closePath(); g.fillStyle = ['#ff4a1a', '#ff8a2a', '#ffc23a', '#fff2a0'][k % 4]; g.fill() }
          g.fillStyle = '#ffe27a'; for (let i = 0; i < 10; i++) { const u = (t * 1.2 + i / 10) % 1; g.globalAlpha = fire * (1 - u); g.fillRect(340 + Math.sin(i * 7 + t * 3) * 30, 230 - u * 200 * climb, 3, 3) } g.globalAlpha = 1;
        }
        faces(g, 'panic', t, clamp((r - 0.4) / 0.3, 0, 1) * (1 - clamp((wa - 1.6) / 0.6, 0, 1)));
      }
      if (wa >= 0) { // a big wave of water from Titi's bucket, then a cloud of steam
        const k = clamp(wa / 0.6, 0, 1), fade = 1 - clamp((wa - 1.2) / 0.8, 0, 1);
        if (fade > 0) { g.save(); g.globalAlpha = fade; g.fillStyle = '#6ab4ff'; g.strokeStyle = O; g.lineWidth = 2.5; g.beginPath(); const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * k, x = 480 + (346 - 480) * u, y = 350 - Math.sin(u * Math.PI) * 120 - 110 * u; pts.push([x, y]) } g.moveTo(pts[0][0], pts[0][1] + 14); pts.forEach(([x, y], i) => g.lineTo(x, y - 14 * Math.sin(i / 16 * Math.PI) - 6)); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + 12 * Math.sin(i / 16 * Math.PI) + 6); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8f0ff'; for (let i = 0; i < 10; i++) { const [x, y] = pts[(i * 3) % pts.length]; g.beginPath(); g.arc(x + Math.sin(i * 5) * 12, y + Math.cos(i * 3) * 12, 4, 0, TAU); g.fill() } g.restore() }
        const stm = clamp((wa - 0.5) / 0.5, 0, 1) * (1 - clamp((wa - 2.5) / 1.5, 0, 1)); for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1; g.save(); g.globalAlpha = stm * Math.sin(u * Math.PI) * 0.85; puff(g, 340 + Math.sin(i * 3) * 30, 230 - u * 170, 20 + u * 30, '#f4f6fa'); g.restore() }
        g.save(); g.translate(500, h - 300); g.rotate(-0.9 - k * 0.6); g.scale(1.5, 1.5); g.beginPath(); g.moveTo(-22, -20); g.lineTo(22, -20); g.lineTo(16, 22); g.lineTo(-16, 22); g.closePath(); shape(g, '#c0c8d8', 2.5); g.fillStyle = '#4f8fe0'; g.beginPath(); g.ellipse(0, -20, 22, 6, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, -20, 26, Math.PI, 0); g.stroke(); g.restore();
      }
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (r >= 0) bubble(g, 150, 250, 'Au feu !', pop(P, 'react') * (1 - clamp((wa - 2) / 0.4, 0, 1)), 1);
      if (wa >= 1.6) bubble(g, 150, 250, 'Ouf…', clamp((wa - 2) / 0.35, 0, 1), 1);
    } },
  devourer: { title: 'L’étoile trop forte', caption: 'Suivre les étoiles…', num: 18, lines: [
    { t: 'Enfin, il rapporta une étoile que le Dévoreur avait avalée. Elle brillait de mille feux…', ev: 'l1', cues: [['étoile', 'bring'], ['brillait', 'glow']] },
    { t: 'Beaucoup trop ! Impossible de fermer les yeux…', ev: 'l2', cues: [['Beaucoup', 'react'], ['Impossible', 'blind']] },
    { t: 'Alors Titi la cacha dans une chaussette, et regarda les étoiles par la fenêtre… Et si, en les suivant toutes, il trouvait enfin la bonne lumière ?', ev: 'l3', cues: [['chaussette', 'sock'], ['étoiles', 'sky']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = since(P, 'bring'), gl = on(P, 'glow', 1.5), r = since(P, 'react'), bl = since(P, 'blind'), so = since(P, 'sock'), sk = on(P, 'sky', 1.6);
      const hide = so < 0 ? 0 : clamp(so / 0.5, 0, 1); // (hidden in a sock: the light is gone)
      // how bright: soft, then far too much (and more and more), then hidden
      const boom = r < 0 ? 0 : easeOut(r / 1.2) + (bl < 0 ? 0 : clamp(bl / 1.2, 0, 1) * 0.5), L = (0.5 * gl + boom) * (1 - hide);
      const shake = boom > 0.2 && hide < 1 ? (Math.random() - 0.5) * 8 * boom : 0;
      g.save(); g.translate(shake, shake * 0.6);
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.6 + 0.15 * hide, hide: 0, under: g2 => { if (b >= 0 && hide < 1) bigStar(g2, t, bounce(b / 0.5), 34 + 14 * boom) } }, wiz);
      faces(g, 'dazzle', t, clamp((r - 0.3) / 0.3, 0, 1) * (1 - hide));
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (L > 0) { // its light: rays that turn, a glare, and the whole picture whitening
        g.save(); g.globalCompositeOperation = 'lighter'; g.translate(LAMP[0], LAMP[1] - 10); g.rotate(t * 0.4);
        for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); g.fillStyle = `rgba(255,250,210,${0.12 * L})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(900, -60 - 30 * boom); g.lineTo(900, 60 + 30 * boom); g.closePath(); g.fill() } g.restore();
        glow(g, LAMP[0], LAMP[1] - 10, 260 + 420 * boom, '255,252,230', Math.min(0.6, 0.42 * L)); glow(g, LAMP[0], LAMP[1] - 10, 120 + 80 * boom, '255,255,255', Math.min(1, 0.8 * L));
        g.fillStyle = `rgba(255,255,248,${Math.min(0.42, 0.32 * boom * (0.85 + 0.15 * Math.sin(t * 9))) * (1 - hide)})`; g.fillRect(-20, -20, w + 40, h + 40);
        if (b >= 0 && hide < 1) bigStar(g, t, 1, 34 + 14 * boom); // (the star itself, in the heart of its glare)
        if (boom > 0.3) for (const [x, y] of [[127, 389], [369, 432]]) { g.fillStyle = '#111'; for (const dx of [-10.5, 10.5].map(v => v * (x < 200 ? 1 : 0.8))) { rrect(g, x + dx - 8, y - 6, 16, 11, 4); g.fill() } } // (their sunglasses, still dark in all that light)
      }
      g.restore();
      if (so >= 0) { // the sock comes down over the star
        const k = bounce(so / 0.5); g.save(); g.translate(LAMP[0], LAMP[1] - 10 - (1 - k) * 200); g.scale(1.1, 1.1);
        const sock = new Path2D(); sock.moveTo(-22, -46); sock.lineTo(18, -46); sock.lineTo(18, 8); sock.quadraticCurveTo(20, 18, 34, 20); sock.quadraticCurveTo(52, 24, 50, 36); sock.quadraticCurveTo(48, 46, 30, 44); sock.lineTo(-8, 42); sock.quadraticCurveTo(-24, 40, -22, 22); sock.closePath();
        g.fillStyle = '#e2465a'; g.fill(sock); g.save(); g.clip(sock); g.fillStyle = '#fff'; for (const y of [-34, -16, 2]) g.fillRect(-30, y, 90, 7); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(-12, 34, 12, 0, TAU); g.arc(44, 34, 10, 0, TAU); g.fill(); g.restore(); g.lineWidth = 2.5; g.strokeStyle = O; g.stroke(sock); g.fillStyle = '#fff'; g.fillRect(-22, -46, 40, 8); g.strokeRect(-22, -46, 40, 8); // (a striped sock, with a heel and a toe)
        g.fillStyle = 'rgba(255,240,180,.7)'; for (let i = 0; i < 3; i++) g.fillRect(-14 + i * 12, 30 + Math.sin(t * 5 + i) * 2, 3, 3); g.restore(); // (a little light still leaks out)
      }
      if (r >= 0) { bubble(g, 150, 250, 'Trop fort !', pop(P, 'react') * (1 - hide), 1); if (bl >= 0) bubble(g, 410, 300, 'J’y vois plus rien !', pop(P, 'blind') * (1 - hide), -1) }
      if (sk > 0) { // the stars in the window light up one by one, and a dotted golden trail links them, up and away (collect them all…)
        const P5 = [[214, 214], [236, 176], [262, 196], [290, 150], [314, 112], [326, 70]];
        g.save(); rrect(g, 198, 72, 136, 166, 9); g.clip();
        g.strokeStyle = `rgba(255,220,120,${0.9 * sk})`; g.lineWidth = 2.4; g.setLineDash([5, 6]); g.lineDashOffset = -t * 12; g.beginPath();
        const n = Math.min(P5.length, 1 + Math.floor(sk * (P5.length - 1) * 1.2)); P5.slice(0, n).forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.setLineDash([]);
        P5.slice(0, n).forEach(([x, y], i) => { const tw = 0.75 + 0.25 * Math.sin(t * 5 + i * 1.7); glow(g, x, y, 22, '255,225,140', 0.8 * sk * tw); g.fillStyle = `rgba(255,244,200,${sk})`; star(g, x, y, 7 * tw, 3); g.fill() });
        g.restore();
      }
    } },
  seraph: { title: 'La veilleuse parfaite', caption: 'Bonne nuit !', num: 20, lines: [
    { t: 'Et voilà le halo du Séraphin : doux, chaud et calme. La veilleuse parfaite !', ev: 'l1', cues: [['halo', 'bring'], ['doux', 'glow']] },
    { t: 'Titi l’accrocha au-dessus des lits… et les petits cousins firent enfin un gros dodo. Fin.', ev: 'l2', cues: [['accrocha', 'hang'], ['cousins', 'yawn'], ['dodo', 'sleep']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 1), gl = on(P, 'glow', 1.4), hg = on(P, 'hang', 1.8), yw = since(P, 'yawn'), sl = on(P, 'sleep', 1.2);
      const hx = LAMP[0] + (262 - LAMP[0]) * easeOut(hg), hy = LAMP[1] - 40 + (300 - LAMP[1] + 40) * easeOut(hg) + Math.sin(t * 1.4) * 5;
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.8 - 0.25 * gl, hide: 0, sleep: yw >= 0 }, wiz);
      if (b > 0) {
        glow(g, hx, hy, 380, '255,205,110', (0.38 + 0.06 * Math.sin(t * 1.5)) * gl * b); glow(g, 262, 470, 300, '255,200,110', 0.3 * hg * b);
        g.save(); g.globalAlpha = b; g.lineWidth = 12; g.strokeStyle = '#ffd76e'; g.beginPath(); g.ellipse(hx, hy, 62, 17, 0, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff6c8'; g.stroke(); g.restore();
        if (hg >= 1) { g.strokeStyle = 'rgba(255,230,160,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, hy - 17); g.lineTo(hx, 0); g.stroke() }
        g.fillStyle = '#fff3c0'; for (let i = 0; i < 14; i++) { const u = (t * 0.12 + i / 14) % 1; g.globalAlpha = gl * Math.sin(u * Math.PI) * 0.9; star(g, hx - 120 + ((i * 53) % 240), hy + u * 260, 3.5); g.fill() } g.globalAlpha = 1; // (little golden stars drifting down)
      }
      if (yw >= 0) faces(g, sl > 0.2 ? 'sleep' : 'yawn', t, clamp(yw / 0.4, 0, 1));
      if (sl > 0.3) { g.fillStyle = '#4a2a7a'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.font = '700 36px "SW Fell", serif'; for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; g.globalAlpha = sl * Math.sin(u * Math.PI); g.strokeText('z', 160 + u * 40 + i * 6, 340 - u * 100); g.fillText('z', 160 + u * 40 + i * 6, 340 - u * 100); g.strokeText('z', 400 + u * 34, 395 - u * 90); g.fillText('z', 400 + u * 34, 395 - u * 90) } g.globalAlpha = 1 }
      if (sl < 1) { g.save(); const k = sl; g.globalAlpha = 1 - k; titi(g, wiz, 510 + k * 60, h - 82 - Math.abs(Math.sin(t * 6)) * 6 * k, 1.4, t); g.restore() } // (Titi tiptoes out)
    } },
};

// ---- the closed grimoire: violet leather, gold borders, a gold circle (drawn in a 768 x 1024 box) ----
function drawCover(g, t, light) {
  rrect(g, 0, 0, 768, 1024, 18); const lg = g.createLinearGradient(0, 0, 768, 1024); lg.addColorStop(0, '#4a2a7a'); lg.addColorStop(1, '#22103e'); g.fillStyle = lg; g.fill(); g.lineWidth = 4; g.strokeStyle = O; g.stroke();
  g.strokeStyle = '#d8a83a'; g.lineWidth = 8; g.strokeRect(40, 40, 688, 944); g.lineWidth = 2.5; g.strokeRect(62, 62, 644, 900);
  for (const [x, y] of [[40, 40], [728, 40], [40, 984], [728, 984]]) { g.fillStyle = '#f0c850'; g.beginPath(); g.arc(x, y, 16, 0, TAU); g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke() }
  g.save(); g.translate(384, 470); g.rotate(t * 0.15); g.strokeStyle = '#f0c850'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 200, 0, TAU); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 176, 0, TAU); g.stroke();
  g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * TAU - Math.PI / 2; g.lineTo(Math.cos(a) * 176, Math.sin(a) * 176) } g.stroke(); g.restore();
  glow(g, 384, 470, 260, '255,220,140', 0.25 * light);
  g.font = '700 64px "SW Cinzel", serif'; g.textAlign = 'center'; g.fillStyle = '#f6d670'; g.strokeStyle = O; g.lineWidth = 5; g.strokeText('Grimoire', 384, 790); g.fillText('Grimoire', 384, 790);
  const gx = -300 + ((t * 0.5) % 1.6) * 900; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createLinearGradient(gx, 0, gx + 200, 300); gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(0.5, 'rgba(255,240,200,.18)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, 768, 1024); g.restore();
}
function drawCoverInside(g) { rrect(g, 0, 0, 768, 1024, 18); g.fillStyle = '#3a2050'; g.fill(); g.lineWidth = 4; g.strokeStyle = O; g.stroke(); g.fillStyle = '#e8d2a8'; g.fillRect(30, 30, 708, 964); g.strokeStyle = '#b08a40'; g.lineWidth = 2; g.strokeRect(46, 46, 676, 932) }
function sparkleRing(g, x, y, R, t, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + t * 0.8, r = R * (0.8 + 0.2 * Math.sin(t * 3 + i)); g.fillStyle = `rgba(255,230,150,${a * (0.5 + 0.5 * Math.sin(t * 6 + i))})`; star(g, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.75, 7, 2.6); g.fill() } g.restore() }

// ---- playing one page over the game ----
export function bossPage(kind, opts = {}) {
  const S = BOSS_PAGES[kind]; if (!S) return Promise.resolve();
  return new Promise(async resolve => {
    await fontsReady; try { await document.fonts.ready } catch (e) {}
    const ov = document.createElement('div'), cv = document.createElement('canvas'), sub = document.createElement('div'), go = document.createElement('button');
    const css = document.createElement('style'); css.textContent = `#swpage{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;padding-bottom:12vh;box-sizing:border-box;transition:opacity .25s!important;background:radial-gradient(ellipse at 50% 45%,#281438,#06030c);opacity:0;transition:opacity .5s}
#swpage canvas{width:min(92vw,calc(74vh * 1.53));height:auto;filter:drop-shadow(0 18px 40px rgba(0,0,0,.6))}
#swpage .sub{position:absolute;left:50%;bottom:2%;transform:translateX(-50%);width:min(92vw,900px);text-align:center;font:italic 400 clamp(16px,2.2vw,28px)/1.25 "SW Fell",Georgia,serif;color:#f6ecd0;text-shadow:0 2px 8px #000;pointer-events:none}
#swpage .sub span{opacity:0;transition:opacity .3s}#swpage .sub span.on{opacity:1}
#swpage button{position:absolute;right:max(14px,2vw);bottom:max(14px,2vw);font:italic 400 20px "SW Fell",Georgia,serif;color:#fff3c8;background:rgba(40,20,70,.75);border:1px solid rgba(240,200,120,.6);border-radius:999px;padding:10px 20px;cursor:pointer}`;
    ov.id = 'swpage'; sub.className = 'sub'; go.type = 'button'; go.textContent = 'Passer ⏭';
    cv.width = 1536 + 40; cv.height = 1024 + 40; ov.append(cv, sub, go); document.head.append(css); document.body.append(ov);
    requestAnimationFrame(() => (ov.style.opacity = '1'));
    const g = cv.getContext('2d');
    let T = 0, last = performance.now(), done = false, raf = 0, line = -1;
    const ev = {}, chars = [], lineEnd = {};
    const close = () => { if (done) return; done = true; if (window.speechSynthesis) try { speechSynthesis.cancel() } catch (e) {} ov.style.opacity = '0'; setTimeout(() => { cancelAnimationFrame(raf); ov.remove(); css.remove(); resolve() }, 550) };
    go.addEventListener('click', close); const onKey = e => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); removeEventListener('keydown', onKey, true) } }; addEventListener('keydown', onKey, true);
    // the voice (as in the opening): the words appear as they are said, and some of them start things in the picture
    let voice = null; const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [], fr = vs.filter(v => /^fr/i.test(v.lang)); voice = fr.find(v => /fr-FR/i.test(v.lang)) || fr[0] || null;
    const later = []; const at = (d, f) => later.push({ at: T + d, f });
    function say(i) {
      if (i >= S.lines.length) { at(0.6, () => { go.textContent = 'Continuer ▶'; go.focus() }); return }
      line = i; const L = S.lines[i], plain = L.t.split(' '); ev[L.ev] = T; sub.textContent = '';
      const words = plain.map(w => { const s = document.createElement('span'); s.textContent = w + ' '; sub.append(s); return s }), cues = (L.cues || []).map(c => c.slice());
      let shown = 0; const reveal = n => { for (; shown < Math.min(n, words.length); shown++) words[shown].classList.add('on'); chars[i] = shown >= words.length ? L.t.length : plain.slice(0, shown).join(' ').length; for (const c of cues) if (!c.done && plain.slice(0, shown).some(w => w.includes(c[0]))) { c.done = 1; ev[c[1]] = T; opts.event && opts.event(c[1]) } };
      const next = () => { lineEnd[i] = T; at(0.7, () => say(i + 1)) };
      if (!(window.speechSynthesis && voice && !opts.mute)) { words.forEach((w, k) => at(0.3 * k, () => reveal(k + 1))); at(0.3 * words.length + 0.4, next); return }
      const u = new SpeechSynthesisUtterance(L.t.replace(/…/g, '.')); u.voice = voice; u.lang = voice.lang; u.rate = 0.88; u.pitch = 0.86;
      let gotB = false, ended = false; u.onboundary = e => { if (e.name && e.name !== 'word') return; gotB = true; reveal(L.t.slice(0, e.charIndex + 1).split(' ').length) };
      u.onend = () => { if (ended) return; ended = true; reveal(words.length); next() }; u.onerror = () => { if (ended) return; ended = true; reveal(words.length); next() };
      setTimeout(() => { if (!gotB) words.forEach((w, k) => setTimeout(() => { if (!gotB) reveal(k + 1) }, 260 * k)) }, 400);
      setTimeout(() => { if (!ended && !done) { ended = true; reveal(words.length); next() } }, 12000);
      speechSynthesis.speak(u);
    }
    at(2.4, () => say(0)); setTimeout(() => opts.event && opts.event('open'), 700);
    const frame = now => {
      raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt; const t = now / 1000;
      for (let k = later.length - 1; k >= 0; k--) if (T >= later[k].at) { const f = later[k].f; later.splice(k, 1); f() }
      const P = { start: T }; for (const k in ev) P[k] = T - ev[k];
      const writing = line >= 0 && (chars[line] || 0) < S.lines[line].t.length, lastEnd = lineEnd[S.lines.length - 1];
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      // the book arrives closed, spinning in, then its cover opens (1.8 s); the story is written after
      const fly = easeOut(T / 0.75), op = clamp((T - 0.8) / 0.95, 0, 1), opE = op * op * (3 - 2 * op), Tp = T - 1.6;
      if (op <= 0) {
        g.save(); g.translate(788 + 384, 532); g.rotate((1 - fly) * -0.6); g.scale(0.3 + 0.7 * fly, 0.3 + 0.7 * fly); g.globalAlpha = Math.min(1, fly * 1.5); g.translate(-384, -532 + 20); drawCover(g, t, 1); g.restore();
        sparkleRing(g, 788 + 384, 532, 420 * fly, t, fly);
        return;
      }
      const half = op < 1 && opE < 0.5, leftA = op >= 1 ? 1 : clamp((opE - 0.5) * 2, 0, 1);
      if (half) { rrect(g, 770, 6, cv.width - 774, cv.height - 10, 26) } else rrect(g, 4, 6, cv.width - 8, cv.height - 10, 26);
      g.fillStyle = '#2a1838'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c9a24a'; g.stroke(); // (the leather cover around the pages)
      g.save(); g.globalAlpha = leftA; if (leftA > 0) g.drawImage(leftStory(S, { frame: seg(Tp, 0, 1.2), cap: seg(Tp, 0.2, 2.2), chars, quill: writing ? 1 : 0 }, t, S.num - 1), 20, 20); g.restore();
      g.drawImage(rightStory(S, { frame: seg(Tp, 0.1, 1.3), box: seg(Tp, 0.3, 1.5), reveal: seg(Tp, 0.5, 2.2), P, caption: lastEnd == null ? 0 : clamp((T - lastEnd - 0.2) / 1.4, 0, 1) }, opts.drawWiz, t, S.num), 788, 20);
      const sh = g.createLinearGradient(758, 0, 818, 0); sh.addColorStop(0, 'rgba(60,30,10,0)'); sh.addColorStop(0.5, 'rgba(60,30,10,.35)'); sh.addColorStop(1, 'rgba(60,30,10,0)'); g.fillStyle = sh; g.fillRect(758, 20, 60, 1024); // (the gutter)
      if (op < 1) { // the cover turns over, around the spine, from the right to the left
        const k = opE; g.save();
        if (k < 0.5) { g.translate(788, 20); g.scale(Math.max(0.001, 1 - 2 * k), 1); drawCover(g, t, 1 - k) } // (the cover turns over; the left page then fades in where it lands)
        g.restore(); sparkleRing(g, 788, 532, 300 + 500 * k, t, 1 - k);
      }
    };
    raf = requestAnimationFrame(frame);
    if (opts.debug) Object.assign(opts.debug, { close, ev, step: s => { T += s }, T: () => T });
  });
}
