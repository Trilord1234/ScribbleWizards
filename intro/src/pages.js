// =========================================================================================
// The pages of the grimoire, painted on canvases that become the textures of the open book.
// Everything appears as if it were being made right now: the borders are drawn with a pen,
// the big letter is gilded, the words are written behind a glowing quill, the picture is
// sketched in ink, then washed with watercolour.
// =========================================================================================
import fellItalic from '@fontsource/im-fell-english/files/im-fell-english-latin-400-italic.woff2';
import fellRoman from '@fontsource/im-fell-english/files/im-fell-english-latin-400-normal.woff2';
import cinzel from '@fontsource/cinzel-decorative/files/cinzel-decorative-latin-700-normal.woff2';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }
// scratch canvases, reused from one repaint to the next (the pages are repainted ~20 times a second)
const POOL = {};
function scratch(key, w, h) { let e = POOL[key]; if (!e || e[0].width !== w || e[0].height !== h) e = POOL[key] = cnv(w, h); const g = e[1]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, w, h); return e }

// ---- the fonts, carried inside this file (the game may be opened from the disk, with no internet) ----
const BODY = '"SW Fell", Georgia, serif', DECO = '"SW Cinzel", Georgia, serif';
export const fontsReady = (async () => {
  try {
    const faces = [new FontFace('SW Fell', `url(${fellItalic})`, { style: 'italic' }), new FontFace('SW Fell', `url(${fellRoman})`, { style: 'normal' }), new FontFace('SW Cinzel', `url(${cinzel})`, { weight: '700' })];
    await Promise.all(faces.map(f => f.load().then(ff => document.fonts.add(ff))));
  } catch (e) { /* the pages use Georgia */ }
})();

export const W = 768, H = 1024;
const INK = '#2b1a0c', SEPIA = 'rgba(92,58,22,.75)', GOLD0 = '#fff1b8', GOLD1 = '#e2b440', GOLD2 = '#8a6414';

// ---- paper ----
const PAPER = {};
function paper(side) { // side: -1 left page (its gutter on the right), 1 right page (gutter on the left)
  if (PAPER[side]) return PAPER[side];
  const [c, g] = cnv(W, H), r = rng(side > 0 ? 5 : 3);
  g.fillStyle = '#f1e3c2'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,90,40' : '255,250,232'},${r() * 0.06})`; g.fillRect(r() * W, r() * H, 2 + r() * 5, 1 + r() * 3) }
  for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(120,90,40,${0.03 + r() * 0.04})`; g.lineWidth = 1; g.beginPath(); const y = r() * H; g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + 6, W * 0.6, y - 6, W, y + 3); g.stroke() } // (fibres)
  const v = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 780); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(120,76,24,.32)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  // the shadow of the gutter, where the page curves into the binding
  const gx = side < 0 ? W : 0, gu = g.createLinearGradient(gx, 0, gx - side * -1 * 0 + (side < 0 ? -150 : 150), 0);
  gu.addColorStop(0, 'rgba(70,40,10,.42)'); gu.addColorStop(0.35, 'rgba(70,40,10,.12)'); gu.addColorStop(1, 'rgba(70,40,10,0)'); g.fillStyle = gu; g.fillRect(side < 0 ? W - 150 : 0, 0, 150, H);
  // the outer edge, a little worn
  const ex = side < 0 ? 0 : W, eg = g.createLinearGradient(ex, 0, side < 0 ? 40 : W - 40, 0); eg.addColorStop(0, 'rgba(120,80,30,.3)'); eg.addColorStop(1, 'rgba(120,80,30,0)'); g.fillStyle = eg; g.fillRect(side < 0 ? 0 : W - 40, 0, 40, H);
  return (PAPER[side] = c);
}

// ---- pen helpers ----
// a stroke that draws itself: p from 0 to 1 along its (estimated) length
function penStroke(g, path, p, len, col, lw) {
  if (p <= 0) return;
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  if (p < 1) { g.setLineDash([len, len]); g.lineDashOffset = len * (1 - p) }
  g.stroke(path); g.restore();
}
// the tip of the quill: a warm glow and a few sparks where the ink is flowing
function quillTip(g, x, y, t, k = 1) {
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.translate(x, y); g.rotate(-0.75 + Math.sin(t * 9) * 0.05); // the quill, its nib on the ink
  g.fillStyle = 'rgba(60,30,10,.18)'; g.beginPath(); g.ellipse(26, 30, 60, 8, 0.75, 0, TAU); g.fill(); // (its shadow)
  const fe = new Path2D(); fe.moveTo(0, 0); fe.quadraticCurveTo(30, -26, 150, -30); fe.quadraticCurveTo(70, -6, 0, 0); fe.moveTo(150, -30); fe.quadraticCurveTo(80, 4, 6, 2);
  g.fillStyle = '#fbf6ee'; g.strokeStyle = '#7a5a40'; g.lineWidth = 1.4; g.fill(fe); g.stroke(fe);
  g.strokeStyle = '#a08060'; g.lineWidth = 1; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(16 + i * 18, -6 - i * 2.4); g.lineTo(26 + i * 18, -16 - i * 1.6); g.stroke() }
  g.strokeStyle = '#3a2410'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-2, 1); g.lineTo(22, -6); g.stroke(); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, 34); gr.addColorStop(0, `rgba(255,220,130,${0.55 * k})`); gr.addColorStop(0.4, `rgba(200,140,255,${0.22 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - 34, y - 34, 68, 68);
  for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.3, rr = 10 + ((t * 40 + i * 13) % 22); g.fillStyle = `rgba(255,236,170,${k * (1 - rr / 32)})`; g.fillRect(x + Math.cos(a) * rr, y - Math.abs(Math.sin(a)) * rr, 2.4, 2.4) }
  g.restore();
}
// a painterly reveal: soft round dabs of colour, bottom to top, the first n of them
function washMask(w, h, p, seed, n = 70, R = 95, key = 'm' + seed) { // (painted at a quarter of the size: it is soft anyway)
  if (p >= 1) return null;
  const Q = 4, [m, mg] = scratch(key, Math.ceil(w / Q), Math.ceil(h / Q)), r = rng(seed), dabs = []; mg.setTransform(1 / Q, 0, 0, 1 / Q, 0, 0);
  for (let i = 0; i < n; i++) dabs.push({ x: r() * w, y: r() * h, r: R * (0.6 + r() * 0.7) });
  dabs.sort((a, b) => b.y - a.y + (a.x - b.x) * 0.15);
  const k = p * n;
  for (let i = 0; i < n && i < k + 1; i++) {
    const d = dabs[i], a = clamp(k - i, 0, 1), rr = d.r * (0.4 + 0.6 * a);
    const gr = mg.createRadialGradient(d.x, d.y, rr * 0.35, d.x, d.y, rr); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); mg.fillStyle = gr; mg.fillRect(d.x - rr, d.y - rr, rr * 2, rr * 2);
  }
  if (p >= 1) { mg.fillStyle = '#000'; mg.fillRect(0, 0, w, h) }
  return m;
}
function masked(src, mask, key = 'k') { if (mask === null) return src; const [c, g] = scratch(key, src.width, src.height); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(mask, 0, 0, src.width, src.height); return c }

// ---- the frame of a page: a double rule, corner flourishes, a fleuron at the foot, the page number ----
function pageFrame(g, p, num) {
  const x0 = 50, y0 = 50, x1 = W - 50, y1 = H - 50;
  const r1 = new Path2D(); r1.rect(x0, y0, x1 - x0, y1 - y0);
  const r2 = new Path2D(); r2.rect(x0 + 13, y0 + 13, x1 - x0 - 26, y1 - y0 - 26);
  penStroke(g, r1, seg(p, 0, 0.6), 3400, SEPIA, 2.6); penStroke(g, r2, seg(p, 0.1, 0.7), 3300, SEPIA, 1.1);
  for (const [cx, cy, sx, sy] of [[x0 + 13, y0 + 13, 1, 1], [x1 - 13, y0 + 13, -1, 1], [x0 + 13, y1 - 13, 1, -1], [x1 - 13, y1 - 13, -1, -1]]) {
    const f = new Path2D(); // a little scroll in each corner
    f.moveTo(cx, cy + sy * 46); f.bezierCurveTo(cx + sx * 4, cy + sy * 16, cx + sx * 16, cy + sy * 4, cx + sx * 46, cy);
    f.moveTo(cx + sx * 12, cy + sy * 12); f.arc(cx + sx * 18, cy + sy * 18, 6, 0, TAU);
    f.moveTo(cx + sx * 24, cy + sy * 6); f.quadraticCurveTo(cx + sx * 30, cy + sy * 20, cx + sx * 20, cy + sy * 28);
    penStroke(g, f, seg(p, 0.5, 0.95), 190, SEPIA, 1.6);
  }
  // the fleuron at the foot of the page, and its number
  const fy = H - 118, fl = new Path2D();
  fl.moveTo(W / 2 - 120, fy); fl.lineTo(W / 2 - 22, fy); fl.moveTo(W / 2 + 22, fy); fl.lineTo(W / 2 + 120, fy);
  fl.moveTo(W / 2, fy - 12); fl.lineTo(W / 2 + 12, fy); fl.lineTo(W / 2, fy + 12); fl.lineTo(W / 2 - 12, fy); fl.closePath();
  fl.moveTo(W / 2 - 120, fy); fl.quadraticCurveTo(W / 2 - 140, fy - 14, W / 2 - 150, fy - 2); fl.moveTo(W / 2 + 120, fy); fl.quadraticCurveTo(W / 2 + 140, fy - 14, W / 2 + 150, fy - 2);
  penStroke(g, fl, seg(p, 0.55, 1), 420, SEPIA, 1.6);
  g.save(); g.globalAlpha = seg(p, 0.8, 1); g.fillStyle = SEPIA; g.font = `italic 26px ${BODY}`; g.textAlign = 'center'; g.fillText('— ' + num + ' —', W / 2, H - 76); g.restore();
}

// ---- the illuminated L ----
function dropCap(g, x, y, w, h, p, t) {
  if (p <= 0) return;
  // the box: its outline is drawn, then the violet is laid in, then the gold
  const box = new Path2D(); box.rect(x, y, w, h);
  penStroke(g, box, seg(p, 0, 0.25), 2 * (w + h), GOLD2, 3);
  const fill = seg(p, 0.15, 0.45);
  if (fill > 0) {
    g.save(); g.globalAlpha = fill;
    const bg = g.createLinearGradient(x, y, x + w, y + h); bg.addColorStop(0, '#4a2486'); bg.addColorStop(1, '#22104a'); g.fillStyle = bg; g.fillRect(x + 4, y + 4, w - 8, h - 8);
    // a gold vine winding behind the letter, with leaves and dots
    g.strokeStyle = 'rgba(226,180,64,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 14, y + h - 16);
    g.bezierCurveTo(x + w * 0.2, y + h * 0.4, x + w * 0.9, y + h * 0.75, x + w * 0.82, y + 18); g.stroke();
    for (let i = 0; i < 7; i++) { const u = i / 6, lx = x + 14 + (w * 0.7) * u, ly = y + h - 16 - (h - 34) * u + Math.sin(u * 5) * 18; g.fillStyle = 'rgba(226,180,64,.55)'; g.beginPath(); g.ellipse(lx + 8, ly, 7, 3, -0.7, 0, TAU); g.fill() }
    const r = rng(4); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,236,170,${0.25 + r() * 0.5})`; g.fillRect(x + 8 + r() * (w - 16), y + 8 + r() * (h - 16), 2, 2) }
    g.restore();
  }
  // the double gold border
  const gb = seg(p, 0.35, 0.6);
  if (gb > 0) { g.save(); g.globalAlpha = gb; const gg = g.createLinearGradient(x, y, x + w, y + h); gg.addColorStop(0, GOLD0); gg.addColorStop(0.45, GOLD1); gg.addColorStop(1, GOLD2); g.strokeStyle = gg; g.lineWidth = 5; g.strokeRect(x + 3, y + 3, w - 6, h - 6); g.lineWidth = 1.5; g.strokeRect(x + 11, y + 11, w - 22, h - 22); g.restore() }
  // the letter, gilded: it rises in gold, then a gleam runs across it
  const lp = seg(p, 0.45, 0.85);
  if (lp > 0) {
    const [lc, lg] = scratch('capL', w, h);
    lg.font = `700 ${Math.round(h * 0.86)}px ${DECO}`; lg.textAlign = 'center'; lg.textBaseline = 'alphabetic';
    const gold = lg.createLinearGradient(0, 0, w, h); gold.addColorStop(0, GOLD0); gold.addColorStop(0.4, GOLD1); gold.addColorStop(0.75, GOLD2); gold.addColorStop(1, '#f3d36c');
    lg.lineWidth = 6; lg.strokeStyle = '#1a0a30'; lg.strokeText('L', w / 2 + 4, h * 0.8);
    lg.fillStyle = gold; lg.fillText('L', w / 2 + 4, h * 0.8);
    lg.globalCompositeOperation = 'source-atop'; // the gleam
    const sx = -w + (w * 3) * ((t * 0.25) % 1), sh = lg.createLinearGradient(sx, 0, sx + w * 0.5, h); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.55)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
    lg.fillStyle = sh; lg.fillRect(0, 0, w, h);
    const m = washMask(w, h, lp, 31, 24, 60);
    g.drawImage(masked(lc, m, 'cap'), x, y);
  }
}

// ---- the left page: the beginning of the tale ----
// rows of text (after the big L), with their own colours for the names
const ROWS = [
  { x: 262, y: 292, segs: [['aissez-moi vous', INK]] },
  { x: 262, y: 356, segs: [['raconter une', INK]] },
  { x: 262, y: 420, segs: [['histoire…', INK]] },
  { x: 86, y: 540, segs: [['Celle d’un sorcier', INK]] },
  { x: 86, y: 606, segs: [['du nom de ', INK], ['Tit', '#5a2a9a']], tit: 1 },
  { x: 86, y: 718, segs: [['et de ses deux', INK]] },
  { x: 86, y: 784, segs: [['petits cousins.', INK]] },
];
export const ROW_LINES = { start: [0, 3, 5], count: [3, 2, 2], total: 7 };
export function leftPage(st, t) { // st: { frame, cap, rows, quill }
  const [c, g] = scratch('left', W, H); g.drawImage(paper(-1), 0, 0);
  pageFrame(g, st.frame, 1);
  // the chapter's title, and its rule
  g.save(); g.globalAlpha = seg(st.frame, 0.3, 0.8); g.fillStyle = '#6a3a14'; g.font = `700 38px ${DECO}`; g.textAlign = 'center'; g.fillText('Chapitre premier', W / 2, 140); g.restore();
  const rule = new Path2D(); rule.moveTo(W / 2 - 170, 168); rule.lineTo(W / 2 + 170, 168); rule.moveTo(W / 2 - 6, 168); rule.arc(W / 2, 168, 6, Math.PI, TAU * 1.5);
  penStroke(g, rule, seg(st.frame, 0.45, 0.9), 320, SEPIA, 1.4);
  dropCap(g, 86, 232, 160, 196, st.cap, t);
  // the words, written as they are said; a quill glows where the ink flows
  g.font = `italic 58px ${BODY}`; g.textBaseline = 'alphabetic';
  let tip = null;
  ROWS.forEach((row, i) => {
    const f = clamp(st.rows - i, 0, 1); if (f <= 0) return;
    const full = row.segs.map(s => s[0]).join(''), wFull = g.measureText(full).width;
    g.save(); g.beginPath(); g.rect(row.x - 4, row.y - 60, wFull * f + 6, 86); g.clip();
    let x = row.x; for (const [txt, col] of row.segs) { g.fillStyle = col; if (col !== INK) { g.font = `italic 62px ${BODY}`; g.save(); g.shadowColor = 'rgba(150,90,255,.35)'; g.shadowBlur = 8; g.fillText(txt, x, row.y); g.restore() } else g.fillText(txt, x, row.y); x += g.measureText(txt).width; g.font = `italic 58px ${BODY}` }
    g.restore();
    if (f < 1) tip = [row.x + wFull * f, row.y - 14];
  });
  if (tip) quillTip(g, tip[0], tip[1], t, st.quill);
  // a small vignette under the text: a crescent between two stars
  { const k = seg(st.rows, 6.6, 7); if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = SEPIA; g.beginPath(); g.arc(W / 2, 858, 17, 0, TAU); g.arc(W / 2 + 7, 852, 15, 0, TAU, true); g.fill('evenodd');
    for (const [x, y, R] of [[W / 2 - 50, 860, 8], [W / 2 + 50, 860, 8], [W / 2 - 84, 862, 4], [W / 2 + 84, 862, 4]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? R * 0.4 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.fill() } g.restore() } }
  // little ink stars in the margins
  g.save(); g.globalAlpha = seg(st.frame, 0.6, 1) * 0.7; g.fillStyle = SEPIA; for (const [x, y, R] of [[640, 230, 10], [668, 270, 6], [612, 820, 8], [150, 850, 6]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr = i % 2 ? R * 0.4 : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.fill() } g.restore();
  return c;
}

// ---- the cousins: two children in their pyjamas, drawn with the pen then washed with colour ----
// each part: a path (in the child's own frame: feet at 0,0, up is negative), its colour, and how long its outline is
function kidParts(kind) {
  const P = [];
  const add = (d, fill, len, extra) => P.push(Object.assign({ d, fill, len }, extra || {}));
  const ell = (x, y, rx, ry, rot = 0) => { const d = new Path2D(); d.ellipse(x, y, rx, ry, rot, 0, TAU); return d };
  if (kind === 'R') { // the little one: a blue monster pyjama with one big eye on the hood, an R on the chest
    const B = '#5cb0ff', B2 = '#3a86d8';
    { const d = new Path2D(); d.moveTo(-20, -40); d.quadraticCurveTo(-58, -46, -60, -72); d.quadraticCurveTo(-46, -58, -22, -58); add(d, B2, 120) } // tail
    for (const sx of [-1, 1]) { const d = new Path2D(); d.ellipse(sx * 17, -6, 17, 10, 0, 0, TAU); add(d, B2, 90, { claws: sx }) } // paws
    { const d = new Path2D(); d.moveTo(-31, -8); d.quadraticCurveTo(-36, -60, -26, -92); d.lineTo(26, -92); d.quadraticCurveTo(36, -60, 31, -8); d.closePath(); add(d, B, 260) } // the onesie
    add(ell(0, -48, 19, 26), '#9cccff', 150) // the belly
    for (const sx of [-1, 1]) { const d = new Path2D(); d.moveTo(sx * 24, -86); d.quadraticCurveTo(sx * 46, -70, sx * 44, -46); d.quadraticCurveTo(sx * 40, -40, sx * 34, -46); d.quadraticCurveTo(sx * 34, -64, sx * 22, -72); d.closePath(); add(d, B, 130) } // arms
    add(ell(0, -58, 20, 20), '#ffd76e', 126, { letter: 'R' }) // the badge
    { const d = new Path2D(); d.arc(0, -124, 44, 0, TAU); add(d, B, 276) } // the hood
    for (const sx of [-1, 1]) { const d = new Path2D(); d.moveTo(sx * 26, -158); d.quadraticCurveTo(sx * 40, -184, sx * 34, -194); d.quadraticCurveTo(sx * 28, -176, sx * 16, -164); d.closePath(); add(d, '#f3e6c8', 90) } // horns
    add(ell(0, -170, 18, 15), '#ffffff', 106, { eye: 1 }) // the big eye on top
    add(ell(0, -118, 27, 26), '#ffd9b8', 168, { face: 'R' }) // the face
  } else { // the bigger one: a unicorn pyjama, a golden horn, a rainbow mane, an A on the chest
    const Wt = '#fbf4ff', L = '#e4d2ff', PK = '#ff8fc7';
    for (const [i, col] of [['#ff8fc7', 0], ['#b48cff', 1], ['#7ac8ff', 2]].map(([c2, k]) => [k, c2])) { const d = new Path2D(); const o = i * 7; d.moveTo(22, -46 - o); d.quadraticCurveTo(64, -40 - o, 60, -10 - o * 0.6); d.quadraticCurveTo(52, -28 - o, 24, -32 - o); d.closePath(); add(d, col, 120) } // tail
    for (const sx of [-1, 1]) { const d = new Path2D(); d.moveTo(sx * 6, -2); d.quadraticCurveTo(sx * 6, -18, sx * 18, -18); d.quadraticCurveTo(sx * 30, -18, sx * 30, -2); d.closePath(); add(d, '#c9a6e8', 70) } // hooves, rounded
    { const d = new Path2D(); d.moveTo(-30, -14); d.bezierCurveTo(-50, -40, -44, -98, -26, -116); d.lineTo(26, -116); d.bezierCurveTo(44, -98, 50, -40, 30, -14); d.closePath(); add(d, Wt, 300, { stars: 1 }) } // the onesie
    add(ell(0, -62, 20, 32), '#ffe4f2', 170) // the belly
    for (const sx of [-1, 1]) { const d = new Path2D(); d.moveTo(sx * 28, -110); d.quadraticCurveTo(sx * 50, -100, sx * 54, -66); d.quadraticCurveTo(sx * 50, -56, sx * 40, -62); d.quadraticCurveTo(sx * 38, -86, sx * 26, -94); d.closePath(); add(d, Wt, 150) } // arms, rounded and hanging
    for (const sx of [-1, 1]) { add(ell(sx * 48, -61, 7, 5), '#c9a6e8', 40) } // hoof hands
    { const d = new Path2D(); d.moveTo(0, -52); d.bezierCurveTo(-32, -74, -26, -102, 0, -88); d.bezierCurveTo(26, -102, 32, -74, 0, -52); add(d, '#e0408a', 140, { letter: 'A' }) } // the heart badge
    for (const [k, col] of [[0, '#ff8fc7'], [1, '#ffd36e'], [2, '#b48cff'], [3, '#7ac8ff']]) { const d = new Path2D(); const a0 = -2.5 + k * 0.32; d.moveTo(Math.cos(a0) * 46, -154 + Math.sin(a0) * 46); d.quadraticCurveTo(-58 - k * 4, -150 + k * 12, -48 - k * 2, -110 + k * 10); d.quadraticCurveTo(-40, -136 + k * 10, Math.cos(a0 + 0.3) * 40, -154 + Math.sin(a0 + 0.3) * 40); d.closePath(); add(d, col, 150) } // the rainbow mane
    for (const sx of [-1, 1]) { const d = new Path2D(); d.moveTo(sx * 20, -186); d.lineTo(sx * 34, -214); d.lineTo(sx * 38, -178); d.closePath(); add(d, Wt, 100, { inner: sx }) } // ears
    { const d = new Path2D(); d.arc(0, -154, 46, 0, TAU); add(d, Wt, 290) } // the hood
    for (const [k, col] of [[0, '#ff8fc7'], [1, '#ffd36e'], [2, '#b48cff'], [3, '#7ac8ff']]) { // the mane on the hood: rainbow locks, between the ears and over the side, outside the face
      const a0 = -2.05 - k * 0.3, a1 = a0 - 0.34, R0 = 33, R1 = 49, d = new Path2D();
      d.moveTo(Math.cos(a0) * R0, -154 + Math.sin(a0) * R0); d.quadraticCurveTo(Math.cos(a0 - 0.1) * (R1 + 6), -154 + Math.sin(a0 - 0.1) * (R1 + 6), Math.cos(a1) * (R1 + 2), -154 + Math.sin(a1) * (R1 + 2));
      d.quadraticCurveTo(Math.cos(a1 + 0.1) * (R0 + 4), -154 + Math.sin(a1 + 0.1) * (R0 + 4), Math.cos(a0) * R0, -154 + Math.sin(a0) * R0); d.closePath(); add(d, col, 70) }
    { const d = new Path2D(); d.moveTo(-10, -194); d.lineTo(0, -246); d.lineTo(10, -194); d.closePath(); add(d, '#f3c94a', 110, { horn: 1 }) } // the golden horn
    add(ell(0, -148, 28, 27), '#ffd9b8', 174, { face: 'A' }) // the face
  }
  return P;
}
function drawKid(g, kind, x, y, s, line, color, t) {
  const parts = kidParts(kind), n = parts.length;
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 2, 42, 7, 0, 0, TAU); g.fill();
  parts.forEach((pt, i) => {
    const a = color; // the colour washes over the whole child at once, once the ink is dry
    if (a > 0) {
      g.save(); g.globalAlpha = a; g.fillStyle = pt.fill; g.fill(pt.d);
      if (pt.stars) { g.fillStyle = '#ffcbe7'; for (const [sx, sy] of [[-18, -40], [16, -100], [-14, -96], [20, -30]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const an = k / 10 * TAU - Math.PI / 2, rr = k % 2 ? 2 : 5; g.lineTo(sx + Math.cos(an) * rr, sy + Math.sin(an) * rr) } g.fill() } }
      if (pt.inner) { g.fillStyle = '#ffb3d9'; g.beginPath(); g.moveTo(pt.inner * 24, -188); g.lineTo(pt.inner * 33, -206); g.lineTo(pt.inner * 34, -184); g.fill() }
      if (pt.horn) { g.strokeStyle = '#b8861c'; g.lineWidth = 1.6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-8 + k * 1.5, -202 - k * 11); g.lineTo(8 - k * 1.5, -198 - k * 11 - 4); g.stroke() } g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-3, -236, 2, 34) }
      g.restore();
    }
    const lp = clamp(line * n - i * 0.75, 0, 1); // the pen draws the outline first
    penStroke(g, pt.d, lp, pt.len, '#2a1a3a', 2.6);
    if (pt.claws && color > 0.5) { g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(pt.claws * 17 + k * 7, -2); g.lineTo(pt.claws * 17 + k * 7, 4); g.stroke() } g.restore() }
    if (pt.letter && lp >= 1) { g.save(); g.globalAlpha = color; g.font = `700 ${pt.letter === 'R' ? 24 : 26}px ${BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const ly = pt.letter === 'R' ? -57 : -77; g.lineWidth = 4; g.strokeStyle = pt.letter === 'R' ? '#fff3c8' : '#6a0f3a'; g.strokeText(pt.letter, 0, ly); g.fillStyle = pt.letter === 'R' ? '#173f8f' : '#ffffff'; g.fillText(pt.letter, 0, ly); g.restore() }
    if (pt.eye && lp >= 1) { // the hood's big eye looks around
      const ex = Math.sin(t * 0.8) * 5, ey = -170 + Math.cos(t * 1.1) * 2;
      g.save(); g.globalAlpha = Math.max(0.35, color); g.fillStyle = '#3a7ae0'; g.beginPath(); g.arc(ex, ey, 9, 0, TAU); g.fill(); g.fillStyle = '#10122a'; g.beginPath(); g.arc(ex, ey, 4.5, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - 3, ey - 3, 2.5, 0, TAU); g.fill();
      g.strokeStyle = '#2a1a3a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -170, 18, 15, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore();
    }
    if (pt.face && lp >= 1) drawFace(g, pt.face, color, t);
  });
  // the R monster's teeth, around the face, like the mouth of the hood
  if (kind === 'R' && line >= 1) { g.save(); g.globalAlpha = Math.max(0.4, color); g.strokeStyle = '#7a1f3a'; g.lineWidth = 4; g.beginPath(); g.arc(0, -118, 28.5, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.fillStyle = '#ffffff'; g.strokeStyle = '#2a1a3a'; g.lineWidth = 1.6; for (let k = 0; k < 7; k++) { const a = Math.PI * (1.12 + k * 0.127), x0 = Math.cos(a) * 28, y0 = -118 + Math.sin(a) * 27; g.beginPath(); g.moveTo(x0 - 4, y0); g.lineTo(x0 + Math.cos(a + Math.PI) * 9, y0 + 9); g.lineTo(x0 + 4, y0); g.closePath(); g.fill(); g.stroke() } g.restore() }
  g.restore();
}
function drawFace(g, who, a, t) {
  const cy = who === 'R' ? -118 : -148, blink = (t % 3.7) < 0.12 ? 0.15 : 1;
  g.save(); g.globalAlpha = Math.max(a, 0.3);
  // hair
  g.fillStyle = '#7a4a24'; g.beginPath();
  if (who === 'R') { g.moveTo(-24, cy - 10); g.quadraticCurveTo(-10, cy - 30, 2, cy - 20); g.quadraticCurveTo(12, cy - 32, 24, cy - 10); g.quadraticCurveTo(8, cy - 18, 0, cy - 12); g.quadraticCurveTo(-10, cy - 18, -24, cy - 10); }
  else { g.moveTo(-26, cy + 18); g.quadraticCurveTo(-32, cy - 24, 0, cy - 26); g.quadraticCurveTo(32, cy - 24, 26, cy + 18); g.quadraticCurveTo(24, cy - 2, 20, cy - 8); g.bezierCurveTo(10, cy - 16, -10, cy - 16, -20, cy - 8); g.quadraticCurveTo(-24, cy - 2, -26, cy + 18); } // (soft round bangs)
  g.fill();
  // eyes, cheeks, smile
  for (const sx of [-1, 1]) {
    g.fillStyle = '#1c1028'; g.beginPath(); g.ellipse(sx * 9, cy + 2, 3.6, 4.6 * blink, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.fillRect(sx * 9 - 1.6, cy - 1.2, 1.6, 1.6);
    if (who === 'A') { g.strokeStyle = '#5a3418'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.arc(sx * 9, cy - 1, 6, Math.PI * 1.2, Math.PI * 1.8); g.stroke() } // (soft arched brows)
    g.fillStyle = 'rgba(255,120,140,.45)'; g.beginPath(); g.ellipse(sx * 16, cy + 10, 5, 3, 0, 0, TAU); g.fill();
  }
  g.strokeStyle = '#7a2a2a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(0, cy + 9, 6, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
}

// ---- the right page: the picture ----
const SCENE = {};
function nightScene(w, h) { // the background of the picture (made once)
  if (SCENE.c) return SCENE.c;
  const [c, g] = cnv(w, h), r = rng(12);
  const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#141038'); sky.addColorStop(0.62, '#3a2a78'); sky.addColorStop(1, '#5a3a8a'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h * 0.6, R = 60 + r() * 90; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${r() < 0.5 ? '120,90,200' : '70,60,150'},.25)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2) } // (watercolour blooms)
  for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(255,248,220,${0.3 + r() * 0.7})`; const s = r() < 0.12 ? 3 : 1.6; g.fillRect(r() * w, r() * h * 0.62, s, s) }
  { const mx = w * 0.76, my = 132, mg = g.createRadialGradient(mx, my, 40, mx, my, 130); mg.addColorStop(0, 'rgba(255,240,190,.38)'); mg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = mg; g.fillRect(mx - 130, my - 130, 260, 260) } g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(w * 0.76, 132, 50, 0, TAU); g.fill();
  g.fillStyle = 'rgba(230,214,160,.55)'; g.beginPath(); g.arc(w * 0.76 + 14, 122, 9, 0, TAU); g.moveTo(w * 0.76 - 6, 144); g.arc(w * 0.76 - 12, 144, 6, 0, TAU); g.fill();
  g.fillStyle = '#1c2a3a'; g.beginPath(); g.moveTo(0, h - 140); g.quadraticCurveTo(w * 0.28, h - 230, w * 0.56, h - 150); g.quadraticCurveTo(w * 0.8, h - 200, w, h - 150); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#243f2c'; g.beginPath(); g.moveTo(0, h - 62); g.quadraticCurveTo(w / 2, h - 140, w, h - 62); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  // the paper's grain over the paint, and its darker edges where the watercolour dried
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.04})`; g.fillRect(r() * w, r() * h, 2, 2) }
  return (SCENE.c = c);
}
export function rightPage(st, drawWiz, t) { // st: { frame, box, sky, tit, kidsLine, kidsColor, caption }
  const [c, g] = scratch('right', W, H); g.drawImage(paper(1), 0, 0);
  pageFrame(g, st.frame, 2);
  const X0 = 92, Y0 = 108, X1 = W - 92, Y1 = 792, bw = X1 - X0, bh = Y1 - Y0;
  const box = new Path2D(); box.roundRect ? box.roundRect(X0, Y0, bw, bh, 16) : box.rect(X0, Y0, bw, bh);
  // the night scene, laid in with the brush
  if (st.sky > 0) {
    const [pc, pg] = scratch('pic', bw, bh); pg.drawImage(nightScene(bw, bh), 0, 0);
    // the wizard Tit, first sketched in pencil, then painted
    if (st.tit > 0 && drawWiz) {
      const [wc, wg] = scratch('wiz', bw, bh);
      try { drawWiz(wg, bw / 2 + 6, bh - 70, 2.15, t, 'cosmos') } catch (e) {}
      const sk = seg(st.tit, 0, 0.45), co = seg(st.tit, 0.3, 1);
      if (sk > 0) { const [gc, gg] = scratch('wizg', bw, bh); gg.filter = 'grayscale(1) brightness(1.8) contrast(.6)'; gg.drawImage(wc, 0, 0); gg.filter = 'none'; pg.save(); pg.globalAlpha = 0.55; pg.drawImage(masked(gc, washMask(bw, bh, sk, 7, 40, 80), 'k1'), 0, 0); pg.restore() }
      if (co > 0) pg.drawImage(masked(wc, washMask(bw, bh, co, 9, 50, 70), 'k2'), 0, 0);
    }
    // the two cousins: the girl in her unicorn pyjama (the bigger one), the boy in his blue monster pyjama (the little one)
    if (st.kidsLine > 0) { drawKid(pg, 'A', bw * 0.19, bh - 40, 1.38, st.kidsLine, st.kidsColor, t); drawKid(pg, 'R', bw * 0.83, bh - 38, 1.12, seg(st.kidsLine, 0.15, 1), seg(st.kidsColor, 0.1, 1), t + 1) }
    g.save(); g.clip(box); g.drawImage(masked(pc, washMask(bw, bh, st.sky, 3, 60, 110), 'k3'), X0, Y0); g.restore();
  }
  // the frame of the picture: an ink line, then a thin gold one
  penStroke(g, box, st.box, 2 * (bw + bh), '#3a2410', 4.5);
  penStroke(g, box, seg(st.box, 0.4, 1), 2 * (bw + bh), GOLD1, 1.6);
  // its caption, written
  if (st.caption > 0) {
    g.save(); g.font = `italic 40px ${BODY}`; g.textAlign = 'left'; const txt = 'Tit et ses deux petits cousins', tw = g.measureText(txt).width, x = W / 2 - tw / 2;
    g.beginPath(); g.rect(x - 4, 818, tw * st.caption + 6, 60); g.clip(); g.fillStyle = INK; g.fillText(txt, x, 858); g.restore();
    if (st.caption < 1) quillTip(g, x + tw * st.caption, 844, t, 1);
  }
  return c;
}
