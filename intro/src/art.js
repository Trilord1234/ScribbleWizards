// =========================================================================================
// Art for the grimoire: the illuminated L (medieval), and the two cousins in three styles,
// to be chosen: 'water' (storybook watercolour), 'game' (like the game's wizards), 'ink' (old engraving).
// Each cousin is built in its own frame: feet at (0,0), up is negative y.
// =========================================================================================
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 } }

// ---- geometry: smooth closed outlines through control points (Catmull-Rom) ----
function cr(ctrl, closed = true, n = 10) {
  const P = ctrl, L = P.length, out = [];
  const get = i => closed ? P[(i + L) % L] : P[clamp(i, 0, L - 1)];
  const segs = closed ? L : L - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  if (!closed) out.push(P[L - 1]);
  return out;
}
const ell = (cx, cy, rx, ry, n = 40, a0 = 0, a1 = TAU) => { const o = []; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]) } return o };
const mirror = pts => pts.map(([x, y]) => [-x, y]);
const heart = (cx, cy, s) => cr([[0, 9], [-9, 1], [-10, -6], [-5, -10], [0, -6], [5, -10], [10, -6], [9, 1]].map(([x, y]) => [cx + x * s, cy + y * s]));
function poly(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath() }
function plen(pts, closed = true) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (closed) L += Math.hypot(pts[0][0] - pts.at(-1)[0], pts[0][1] - pts.at(-1)[1]); return L }

// ---- the two cousins, as parts (back to front) ----
// part: { pts, fill, deep (shadow colour), stripes?, open? (a line, not a shape), noInk?, tag? }
function girlParts() {
  const P = [], add = (pts, fill, deep, o) => P.push(Object.assign({ pts, fill, deep }, o || {}));
  const RAIN = ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'];
  add(cr([[26, -120], [50, -116], [72, -98], [84, -66], [76, -44], [68, -70], [54, -92], [30, -104]]), '#f59ac4', '#c86a9a', { stripes: RAIN, tag: 'tail' });
  add(cr([[-8, -290], [-34, -280], [-54, -252], [-64, -214], [-62, -176], [-52, -186], [-48, -214], [-38, -244], [-20, -266]]), '#b9a0f0', '#8a70c8', { stripes: RAIN, tag: 'mane' });
  for (const s of [-1, 1]) { const a = cr([[-36, -196], [-50, -178], [-58, -142], [-58, -114], [-46, -112], [-44, -140], [-37, -170]]); add(s < 0 ? a : mirror(a), '#fbf6ff', '#c9b8e6') } // arms
  add(cr([[-17, -208], [-38, -199], [-45, -172], [-43, -130], [-41, -84], [-37, -34], [-35, -14], [-8, -14], [-5, -58], [0, -92], [5, -58], [8, -14], [35, -14], [37, -34], [41, -84], [43, -130], [45, -172], [38, -199], [17, -208]]), '#fbf6ff', '#c9b8e6', { tag: 'body' });
  add(ell(-21, -9, 16, 10), '#c3a6ec', '#8f72c4'); add(ell(21, -9, 16, 10), '#c3a6ec', '#8f72c4'); // hooves
  add(ell(-52, -107, 9, 8), '#c3a6ec', '#8f72c4'); add(ell(52, -107, 9, 8), '#c3a6ec', '#8f72c4'); // hoof hands
  add(ell(0, -146, 20, 34), '#fde3f0', '#f0b8d4', { noInk: 1 }); // belly
  add(heart(0, -176, 1.6), '#e2468e', '#a8285e', { tag: 'badgeA' });
  for (const s of [-1, 1]) { const e = cr([[-22, -280], [-40, -318], [-36, -276]]); add(s < 0 ? e : mirror(e), '#fbf6ff', '#c9b8e6'); const i = cr([[-27, -281], [-37, -306], [-34, -280]]); add(s < 0 ? i : mirror(i), '#f7b6d2', '#e08ab0', { noInk: 1 }) } // ears
  add(ell(0, -246, 44, 46, 60), '#fbf6ff', '#c9b8e6', { tag: 'hood' });
  add(cr([[-4, -291], [-22, -290], [-38, -278], [-44, -262], [-36, -264], [-24, -276], [-8, -280]]), '#f59ac4', '#c86a9a', { stripes: RAIN, tag: 'lock' });
  add(cr([[-10, -288], [0, -346], [10, -288]]), '#f3c94a', '#b8861c', { tag: 'horn' });
  add(ell(0, -240, 29, 31, 50), '#f9d6bd', '#e2a888', { tag: 'face' });
  add(cr([[-29, -244], [-27, -262], [-12, -272], [10, -272], [26, -263], [29, -244], [22, -253], [9, -259], [-3, -253], [-15, -259], [-23, -253]]), '#8a5430', '#5a3418', { tag: 'hair' });
  for (const sx of [-1, 1]) { const l = cr([[-28, -252], [-30, -232], [-27, -212], [-22, -218], [-23, -238]]); add(sx < 0 ? l : mirror(l), '#8a5430', '#5a3418', { tag: 'hair' }) } // (long locks framing her face)
  return P;
}
function boyParts() {
  const P = [], add = (pts, fill, deep, o) => P.push(Object.assign({ pts, fill, deep }, o || {}));
  const B = '#5aa6ef', BD = '#2f6cb8';
  add(cr([[24, -92], [48, -90], [66, -76], [72, -52], [62, -50], [54, -68], [30, -78]]), B, BD, { tag: 'tail' });
  for (const [x, y] of [[40, -92], [54, -84], [64, -70]]) add(cr([[x - 5, y + 2], [x + 1, y - 11], [x + 6, y + 1]]), '#7a5ad0', '#4a2f90');
  for (const s of [-1, 1]) { const a = cr([[-31, -150], [-45, -134], [-50, -102], [-50, -84], [-40, -84], [-38, -104], [-32, -128]]); add(s < 0 ? a : mirror(a), B, BD) }
  add(cr([[-15, -160], [-34, -151], [-39, -124], [-37, -92], [-35, -42], [-33, -13], [-8, -13], [-5, -44], [0, -70], [5, -44], [8, -13], [33, -13], [35, -42], [37, -92], [39, -124], [34, -151], [15, -160]]), B, BD, { tag: 'body' });
  add(ell(-19, -8, 16, 9), BD, '#1f4a8a', { tag: 'pawL' }); add(ell(19, -8, 16, 9), BD, '#1f4a8a', { tag: 'pawR' });
  add(ell(-45, -80, 9, 8), BD, '#1f4a8a', { tag: 'handL' }); add(ell(45, -80, 9, 8), BD, '#1f4a8a', { tag: 'handR' });
  add(ell(0, -104, 17, 26), '#bfe0ff', '#8cbce8', { noInk: 1 });
  add(ell(0, -130, 12, 12), '#f8d264', '#c79a2a', { tag: 'badgeR' });
  for (const [a, k] of [[-2.5, 0], [-2.85, 1], [-0.64, 0], [-0.29, 1]]) { const x = Math.cos(a) * 40, y = -194 + Math.sin(a) * 41, nx = Math.cos(a), ny = Math.sin(a); add(cr([[x - ny * 6, y + nx * 6], [x + nx * 12, y + ny * 12], [x + ny * 6, y - nx * 6]]), '#7a5ad0', '#4a2f90') } // little spines
  add(ell(0, -194, 40, 41, 60), B, BD, { tag: 'hood' });
  for (const s of [-1, 1]) { const h = cr([[-18, -226], [-30, -244], [-40, -264], [-34, -240], [-26, -224]]); add(s < 0 ? h : mirror(h), '#f6ead0', '#c8b48a') }
  add(ell(0, -232, 15, 12), '#ffffff', '#c8d4e8', { tag: 'eye' });
  add(ell(0, -188, 25, 27, 50), '#f9d6bd', '#e2a888', { tag: 'face' });
  add(cr([[-25, -192], [-22, -208], [-10, -214], [4, -213], [17, -210], [25, -194], [18, -200], [12, -196], [6, -204], [-2, -198], [-8, -205], [-16, -198]]), '#7a4a26', '#4f2e14', { tag: 'hair' });
  return P;
}
// the faces, drawn after the parts
function face(g, who, ink, t, style) {
  const blink = (t % 4.1) < 0.12 ? 0.2 : 1;
  const cy = who === 'A' ? -236 : -184, ex = who === 'A' ? 11 : 10, sc = who === 'A' ? 1 : 0.92;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  // cheeks
  g.fillStyle = style === 'ink' ? 'rgba(220,110,110,.25)' : 'rgba(240,120,130,.35)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 18 * sc, cy + 12, 6, 4, 0, 0, TAU); g.fill() }
  for (const s of [-1, 1]) {
    g.fillStyle = ink; g.beginPath(); g.ellipse(s * ex, cy, 3.2 * sc, 4.2 * sc * blink, 0, 0, TAU); g.fill();
    if (blink > 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(s * ex - 1, cy - 1.6, 1.2, 0, TAU); g.fill() }
    g.strokeStyle = who === 'A' ? '#6a4024' : ink; g.lineWidth = who === 'A' ? 1.1 : 1.4; g.beginPath(); g.arc(s * ex, cy + (who === 'A' ? 0 : 2), 8 * sc, Math.PI * 1.3, Math.PI * 1.7); g.stroke(); // brows, soft and raised
    if (who === 'A') { g.strokeStyle = ink; g.lineWidth = 1.1; for (const k of [0, 1]) { g.beginPath(); g.moveTo(s * (ex + 2 + k), cy - 3 + k); g.lineTo(s * (ex + 4.5 + k * 1.5), cy - 6 + k * 1.5); g.stroke() } } // (lashes)
  }
  g.strokeStyle = ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-1, cy + 6); g.quadraticCurveTo(2, cy + 9, -1, cy + 10); g.stroke(); // nose
  if (who === 'A') { g.lineWidth = 1.6; g.beginPath(); g.arc(0, cy + 13, 5.5, 0.3, Math.PI - 0.3); g.stroke() }
  else { g.fillStyle = '#8a2c3a'; g.beginPath(); g.moveTo(-6, cy + 13); g.quadraticCurveTo(0, cy + 22, 6, cy + 13); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(-4, cy + 13, 8, 2); g.strokeStyle = ink; g.lineWidth = 1.2; g.stroke() }
  g.restore();
}
// the details that need the parts already painted: letters, claws, the hood's eye, its teeth, the horn's spiral
function details(g, who, ink, t, style) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (who === 'A') {
    g.strokeStyle = style === 'ink' ? ink : '#9a6a10'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const y = -298 - k * 11, w = 9 - k * 2; g.beginPath(); g.moveTo(-w, y + 3); g.lineTo(w, y - 3); g.stroke() }
    g.font = 'italic 700 26px "SW Fell", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = style === 'ink' ? '#5a1a30' : '#7a1840'; g.strokeText('A', 0, -177); g.fillStyle = '#fff'; g.fillText('A', 0, -177);
    // little stars embroidered on the onesie
    g.fillStyle = style === 'ink' ? 'rgba(200,120,160,.7)' : 'rgba(240,150,200,.8)'; for (const [x, y] of [[-26, -150], [28, -120], [-22, -90], [24, -60], [-30, -40]]) star(g, x, y, 4);
  } else {
    g.font = 'italic 700 20px "SW Fell", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = '#fff6d0'; g.strokeText('R', 0, -129); g.fillStyle = '#173f8f'; g.fillText('R', 0, -129);
    const ix = Math.sin(t * 0.9) * 4, iy = Math.cos(t * 1.3) * 1.5;
    g.fillStyle = style === 'ink' ? '#6aa0d8' : '#3a86e0'; g.beginPath(); g.arc(ix, -232 + iy, 7, 0, TAU); g.fill(); g.fillStyle = '#10122a'; g.beginPath(); g.arc(ix, -232 + iy, 3.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 2, -234 + iy, 1.6, 0, TAU); g.fill();
    g.strokeStyle = ink; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -232, 15, 12, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); // (the eyelid)
    // the teeth along the brim of the hood
    g.fillStyle = '#ffffff'; g.strokeStyle = ink; g.lineWidth = 1.1;
    for (let k = 0; k < 9; k++) { const a = Math.PI * (1.08 + k * 0.105), x = Math.cos(a) * 26, y = -188 + Math.sin(a) * 28, nx = -Math.cos(a), ny = -Math.sin(a); g.beginPath(); g.moveTo(x - ny * 3.4, y + nx * 3.4); g.lineTo(x + nx * 7, y + ny * 7); g.lineTo(x + ny * 3.4, y - nx * 3.4); g.closePath(); g.fill(); g.stroke() }
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; for (const [cx, cy] of [[-19, -1], [19, -1], [-45, -73], [45, -73]]) for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx + k * 5, cy - 2); g.lineTo(cx + k * 5.5, cy + 3); g.stroke() }
  }
  g.restore();
}
function star(g, x, y, R) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? R * 0.42 : R; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) } g.closePath(); g.fill() }

// ---- style: storybook watercolour ----
function jitter(pts, amp, r) { return pts.map(([x, y]) => [x + (r() - 0.5) * amp, y + (r() - 0.5) * amp]) }
function inkLine(g, pts, w, col, seed, closed = true, prog = 1, broken = 0) {
  const r = rng(seed), n = pts.length, m = Math.floor((closed ? n : n - 1) * prog);
  g.save(); g.strokeStyle = col; g.lineCap = 'round';
  let ph = r() * 10;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n]; ph += 0.35; if (broken && Math.sin(ph * 0.7 + seed) > 1 - broken) continue; g.lineWidth = w * (0.65 + 0.45 * (0.5 + 0.5 * Math.sin(ph)) + (r() - 0.5) * 0.15); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke() }
  g.restore();
}
function wash(g, part, seed, a) {
  const r = rng(seed), pts = part.pts;
  g.save(); g.globalAlpha = a;
  g.filter = 'blur(2.2px)'; for (let k = 0; k < 2; k++) { poly(g, jitter(pts, 5, r)); g.fillStyle = part.fill; g.globalAlpha = a * 0.5; g.fill() } g.filter = 'none'; // (the colour bleeding into the wet paper)
  for (let k = 0; k < 2; k++) { poly(g, jitter(pts, 2.4, r)); g.fillStyle = part.fill; g.globalAlpha = a * (k ? 0.4 : 0.7); g.fill() }
  g.globalAlpha = a; poly(g, pts); g.clip();
  if (part.stripes) { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), n = part.stripes.length; if (y1 - y0 > (x1 - x0) * 1.5) part.stripes.forEach((c, i) => { g.fillStyle = c; g.globalAlpha = a * 0.85; g.fillRect(x0 + (x1 - x0) * i / n, y0, (x1 - x0) / n + 0.5, y1 - y0) }); else part.stripes.forEach((c, i) => { g.fillStyle = c; g.globalAlpha = a * 0.85; g.beginPath(); const w = (x1 - x0 + y1 - y0) / n; g.moveTo(x0 + i * w - (y1 - y0), y1); g.lineTo(x0 + i * w, y0); g.lineTo(x0 + (i + 1) * w, y0); g.lineTo(x0 + (i + 1) * w - (y1 - y0), y1); g.fill() }) }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  // shadow on the right-hand side, a soft light on the left
  const sh = g.createLinearGradient(cx - R / 2, 0, cx + R / 2, 0); sh.addColorStop(0, 'rgba(255,255,255,.28)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(0.62, part.deep + '00'); sh.addColorStop(1, part.deep + 'b0');
  g.globalAlpha = a; g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
  // pigment that gathered at the edges as it dried, and its grain
  g.globalAlpha = a * 0.45; g.strokeStyle = part.deep; g.lineWidth = 4; poly(g, pts); g.stroke();
  g.globalAlpha = a * 0.2; g.fillStyle = part.deep; for (let i = 0; i < R * 2.2; i++) g.fillRect(cx + (r() - 0.5) * R, cy + (r() - 0.5) * R, 1.3, 1.3); // (granulation)
  g.globalAlpha = a * 0.22; for (let i = 0; i < 4; i++) { const bx = cx + (r() - 0.5) * R * 0.8, by = cy + (r() - 0.5) * R * 0.8, br = R * (0.12 + r() * 0.15); const bl = g.createRadialGradient(bx, by, br * 0.6, bx, by, br); bl.addColorStop(0, 'rgba(255,255,255,0)'); bl.addColorStop(0.85, part.deep + '55'); bl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bl; g.fillRect(bx - br, by - br, br * 2, br * 2) } // (blooms where a drop dried)
  g.restore();
}
function drawWater(g, who, line, color, t) {
  const parts = who === 'A' ? girlParts() : boyParts(), INK = '#3b2838', n = parts.length;
  g.fillStyle = 'rgba(10,20,15,.28)'; g.beginPath(); g.ellipse(0, 0, 54, 9, 0, 0, TAU); g.fill();
  parts.forEach((pt, i) => {
    if (color > 0) wash(g, pt, i * 7 + (who === 'A' ? 1 : 2), color);
    if (!pt.noInk) { const pr = clamp(line * n - i * 0.7, 0, 1); if (pr > 0) inkLine(g, pt.pts.map(([x, y]) => [x + 0.8, y - 0.6]), 1.3, color > 0.5 ? pt.deep : INK, i * 13 + 5, true, pr, 0.35) } // (a light pen line, in the colour's own darker tone, broken here and there)
  });
  if (line >= 1) { face(g, who, INK, t, 'water'); g.save(); g.globalAlpha = Math.max(0.3, color); details(g, who, INK, t, 'water'); g.restore() }
}

// ---- style: old engraving, sepia ink with hatching, a few touches of colour ----
function drawInk(g, who, line, color, t) {
  const parts = who === 'A' ? girlParts() : boyParts(), INK = '#3a2412', n = parts.length;
  const ACC = { tail: who === 'A', mane: 1, lock: 1, horn: 1, badgeA: 1, badgeR: 1, eye: 1, face: 1 };
  parts.forEach((pt, i) => {
    g.save(); poly(g, pt.pts);
    g.fillStyle = '#f3e6c8'; g.fill(); // (paper inside, so the lines behind do not show)
    if (color > 0 && (ACC[pt.tag] || pt.fill === '#7a5ad0')) { g.globalAlpha = color * 0.55; if (pt.stripes) { g.save(); g.clip(); pt.stripes.forEach((c, k) => { g.fillStyle = c; g.fillRect(-120 + k * 30, -400, 30, 500) }); g.restore() } else { g.fillStyle = pt.fill; g.fill() } g.globalAlpha = 1 }
    // hatching on the shadow side
    g.clip(); const xs = pt.pts.map(p => p[0]), ys = pt.pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = (x0 + x1) / 2;
    const hp = clamp(line * n - i * 0.7 - 0.5, 0, 1);
    if (!{ face: 1, hair: 1, eye: 1, badgeA: 1, badgeR: 1, horn: 1 }[pt.tag] && hp > 0) {
      g.strokeStyle = 'rgba(58,36,18,.5)'; g.lineWidth = 0.75;
      for (let x = x0 - 12; x < x1 + 12; x += 3) { const k = (x - x0) / (x1 - x0 + 1); g.globalAlpha = (0.22 + 0.78 * clamp((k - 0.45) * 2, 0, 1)) * hp; g.beginPath(); g.moveTo(x, y0); g.lineTo(x - 12, y1); g.stroke() } // (a light even shade, deeper on the side away from the light)
      if (who === 'R' && pt.fill === '#5aa6ef') { g.globalAlpha = 0.35 * hp; g.strokeStyle = 'rgba(58,36,18,.5)'; for (let y = y0; y < y1; y += 6) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + 3); g.stroke() } } // (the monster's fur: cross-hatched, darker than the girl's white)
    }
    g.restore();
    const pr = clamp(line * n - i * 0.7, 0, 1); if (pr > 0 && !pt.noInk) inkLine(g, pt.pts, 1.7, INK, i * 13 + 3, true, pr);
  });
  if (line >= 1) { face(g, who, INK, t, 'ink'); details(g, who, INK, t, 'ink') }
}

// ---- style: like the game's wizards (flat shapes, a dark outline, a robe-like body, a round head) ----
function drawGame(g, who, line, color, t) {
  const O = '#1a0a2a';
  const grad = (c1, c2) => { const gr = g.createLinearGradient(-30, 0, 30, 0); gr.addColorStop(0, c2); gr.addColorStop(0.6, c1); gr.addColorStop(1, c1); return gr };
  const sh = (fill, stroke = true) => { g.fillStyle = fill; g.fill(); if (stroke) g.stroke() };
  g.save(); g.lineWidth = 3; g.strokeStyle = O; g.lineJoin = 'round'; g.globalAlpha = Math.max(color, line * 0.6);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 3, 34, 7, 0, 0, TAU); g.fill();
  if (who === 'A') {
    g.beginPath(); g.moveTo(22, -26); g.quadraticCurveTo(44, -30, 46, -6); g.quadraticCurveTo(34, -18, 24, -14); g.closePath(); sh('#f59ac4'); // tail
    g.lineCap = 'round'; ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'].forEach((col, i) => { g.strokeStyle = O; g.lineWidth = 7; g.beginPath(); g.moveTo(-10 - i * 3, -86 + i * 3); g.quadraticCurveTo(-28 - i * 3, -76 + i * 2, -28 - i * 2, -44 + i * 2); g.stroke() }); ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'].forEach((col, i) => { g.strokeStyle = col; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-10 - i * 3, -86 + i * 3); g.quadraticCurveTo(-28 - i * 3, -76 + i * 2, -28 - i * 2, -44 + i * 2); g.stroke() }); g.strokeStyle = O; g.lineWidth = 3; // the rainbow mane, behind, band by band
    g.beginPath(); g.moveTo(-28, 0); g.quadraticCurveTo(-20, -32, -14, -58); g.lineTo(14, -58); g.quadraticCurveTo(20, -32, 28, 0); g.closePath(); sh(grad('#fbf6ff', '#c9b8e6'));
    g.save(); g.translate(0, -34); g.fillStyle = '#e2468e'; g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-12, -1, -8, -10, 0, -5); g.bezierCurveTo(8, -10, 12, -1, 0, 8); g.fill(); g.lineWidth = 2; g.stroke(); g.restore();
    g.font = 'italic 700 13px "SW Fell", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('A', 0, -34);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 10, -86); g.lineTo(s * 20, -104); g.lineTo(s * 20, -82); g.closePath(); sh('#fbf6ff') }
    g.beginPath(); g.arc(0, -72, 20, 0, TAU); sh('#fbf6ff');
    g.beginPath(); g.moveTo(-6, -90); g.lineTo(0, -118); g.lineTo(6, -90); g.closePath(); sh('#f3c94a');
    g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(0, -70, 13, 0, TAU); g.fill();
    g.fillStyle = '#8a5430'; g.beginPath(); g.moveTo(-13, -72); g.quadraticCurveTo(-10, -86, 0, -85); g.quadraticCurveTo(10, -86, 13, -72); g.quadraticCurveTo(4, -78, 0, -74); g.quadraticCurveTo(-4, -78, -13, -72); g.fill();
        g.fillStyle = '#8a5430'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 11, -64, 3, 7, 0, 0, TAU); g.fill() } // (locks of hair)
    g.fillStyle = 'rgba(240,120,130,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 7, -64, 2.6, 1.8, 0, 0, TAU); g.fill() }
    g.fillStyle = '#222'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 5, -68, 1.8, 0, TAU); g.fill() }
    g.strokeStyle = '#7a2a2a'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.arc(0, -64, 3, 0.35, Math.PI - 0.35); g.stroke();
  } else {
    g.beginPath(); g.moveTo(20, -20); g.quadraticCurveTo(38, -22, 40, -4); g.quadraticCurveTo(30, -12, 22, -10); g.closePath(); sh('#5aa6ef');
    g.beginPath(); g.moveTo(-24, 0); g.quadraticCurveTo(-17, -26, -12, -46); g.lineTo(12, -46); g.quadraticCurveTo(17, -26, 24, 0); g.closePath(); sh(grad('#5aa6ef', '#2f6cb8'));
    g.beginPath(); g.arc(0, -26, 8, 0, TAU); sh('#f8d264'); g.lineWidth = 3;
    g.font = 'italic 700 11px "SW Fell", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#173f8f'; g.fillText('R', 0, -26);
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 12, -1, 9, 5, 0, 0, TAU); sh('#2f6cb8'); g.strokeStyle = '#fff'; g.lineWidth = 1.4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(s * 12 + k * 3.5, 1); g.lineTo(s * 12 + k * 3.5, 4); g.stroke() } g.strokeStyle = O; g.lineWidth = 3 } // (paws with claws)
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -70); g.quadraticCurveTo(s * 22, -80, s * 22, -90); g.quadraticCurveTo(s * 14, -80, s * 5, -76); g.closePath(); sh('#f6ead0') }
    g.beginPath(); g.arc(0, -58, 17, 0, TAU); sh('#5aa6ef');
    g.beginPath(); g.ellipse(0, -76, 8, 6.5, 0, 0, TAU); sh('#fff'); g.fillStyle = '#3a86e0'; g.beginPath(); g.arc(Math.sin(t) * 2, -76, 3.6, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(Math.sin(t) * 2, -76, 1.8, 0, TAU); g.fill();
    g.fillStyle = '#ffd9b8'; g.beginPath(); g.arc(0, -56, 11, 0, TAU); g.fill();
    g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const a = Math.PI * (1.2 + k * 0.15), c = Math.cos(a), sn = Math.sin(a); g.beginPath(); g.moveTo(c * 11 - sn * 1.8, -56 + sn * 11 + c * 1.8); g.lineTo(c * 7.5, -56 + sn * 7.5); g.lineTo(c * 11 + sn * 1.8, -56 + sn * 11 - c * 1.8); g.fill() }
    g.fillStyle = 'rgba(240,120,130,.5)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 6.5, -50, 2.4, 1.7, 0, 0, TAU); g.fill() }
    g.fillStyle = '#222'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 4.5, -54, 1.7, 0, TAU); g.fill() }
    g.strokeStyle = '#7a2a2a'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.arc(0, -50, 3, 0.35, Math.PI - 0.35); g.stroke();
  }
  g.restore();
}

// draw one cousin: who 'A' (the girl, bigger) or 'R' (the boy, smaller); line, color in 0..1
export function drawCousin(g, style, who, x, y, s, line, color, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (style === 'game') drawGame(g, who, line, color, t); else if (style === 'ink') drawInk(g, who, line, color, t); else drawWater(g, who, line, color, t);
  g.restore();
}

// =========================================================================================
// The illuminated L, in the manner of a medieval manuscript: a burnished gold letter on a
// blue ground filled with white pen-work, a gold frame with bezants, and an ivy tendril.
// p: 0..1, it is made as if by hand (outline, ground, gold, pen-work, the ivy, then the gleam)
// =========================================================================================
const seg = (t, a, b) => { const v = clamp((t - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
function panel(w, h) { // the rose panel in the bend of the L, arched at the top
  const sx = w / 160, sy = h / 196, P = new Path2D();
  P.moveTo(78 * sx, 140 * sy); P.lineTo(78 * sx, 58 * sy); P.quadraticCurveTo(78 * sx, 34 * sy, 112 * sx, 30 * sy); P.quadraticCurveTo(146 * sx, 34 * sy, 146 * sx, 58 * sy); P.lineTo(146 * sx, 112 * sy); P.quadraticCurveTo(136 * sx, 140 * sy, 112 * sx, 140 * sy); P.closePath();
  return P;
}
function lPath(w, h) { // the letter, in a 160 x 196 box
  const sx = w / 160, sy = h / 196, P = new Path2D(), m = (x, y) => [x * sx, y * sy];
  const M = (x, y) => P.moveTo(...m(x, y)), Lt = (x, y) => P.lineTo(...m(x, y)), Q = (a, b, x, y) => P.quadraticCurveTo(...m(a, b), ...m(x, y));
  M(24, 26); Q(52, 34, 86, 22); Lt(86, 34); Q(70, 36, 70, 52); Q(73, 96, 70, 136); Q(70, 146, 84, 146); Lt(108, 146);
  Q(124, 146, 134, 126); Q(142, 152, 126, 166); Q(116, 174, 98, 172); Lt(22, 174); Q(34, 168, 38, 158); Q(35, 104, 38, 52); Q(36, 36, 24, 32); P.closePath();
  return P;
}
// any other letter is cut from the font (Cinzel Decorative) and gilded the same way, without the rose panel
const GLY = {};
function glyphGold(g, letter, w, h, alpha, gleam, t) {
  const key = letter + w + 'x' + h; let e = GLY[key]; if (!e) { const c = document.createElement('canvas'); c.width = w; c.height = h; e = GLY[key] = [c, c.getContext('2d')] }
  const [c, k] = e; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, w, h);
  k.font = `700 ${Math.round(h * 0.74)}px "SW Cinzel", Georgia, serif`; k.textAlign = 'center'; k.textBaseline = 'alphabetic'; const X = w / 2, Y = h * 0.78;
  const gg = k.createLinearGradient(0, h * 0.1, w, h * 0.9); gg.addColorStop(0, '#fff3c0'); gg.addColorStop(0.25, '#f0c850'); gg.addColorStop(0.55, '#b8841c'); gg.addColorStop(0.8, '#f6d670'); gg.addColorStop(1, '#8a5e10');
  k.fillStyle = gg; k.fillText(letter, X, Y);
  k.globalCompositeOperation = 'source-atop'; // (the bevel of raised gold, and its gleam)
  k.lineWidth = 6; k.strokeStyle = 'rgba(90,50,0,.7)'; k.strokeText(letter, X + 2.2, Y + 2.2);
  k.lineWidth = 3; k.strokeStyle = 'rgba(255,250,215,.95)'; k.strokeText(letter, X - 1.4, Y - 1.4);
  if (gleam > 0) { const ph = (t * 0.22) % 1, gx = -w * 0.5 + ph * w * 2.4, sh = k.createLinearGradient(gx, 0, gx + w * 0.35, h); sh.addColorStop(0, 'rgba(255,250,220,0)'); sh.addColorStop(0.5, `rgba(255,250,220,${0.55 * gleam})`); sh.addColorStop(1, 'rgba(255,250,220,0)'); k.fillStyle = sh; k.fillRect(0, 0, w, h) }
  k.globalCompositeOperation = 'source-over'; k.lineWidth = 1.6; k.strokeStyle = '#3a2208'; k.strokeText(letter, X, Y);
  g.save(); g.globalAlpha *= alpha; g.fillStyle = 'rgba(10,5,30,.6)'; g.font = k.font; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(letter, X + 2.5, Y + 3.5); g.drawImage(c, 0, 0); g.restore();
}
export function illumL(g, x, y, w, h, p, t, letter = 'L') {
  if (p <= 0) return;
  g.save(); g.translate(x, y);
  const isL = letter === 'L', r = rng(77), L = lPath(w, h);
  // the ground: deep blue, with a darker rim, laid in
  const a1 = seg(p, 0.08, 0.32);
  if (a1 > 0) {
    g.save(); g.globalAlpha = a1;
    const bg = g.createRadialGradient(w * 0.45, h * 0.4, 10, w / 2, h / 2, w * 0.8); bg.addColorStop(0, '#2c4fb0'); bg.addColorStop(1, '#152a6e'); g.fillStyle = bg; g.fillRect(6, 6, w - 12, h - 12);
    // inside the bend of the L, a rose panel with a diaper of little gold dots (as in the old books)
    const pan = panel(w, h); if (isL) { g.save(); g.clip(pan);
    const rg = g.createLinearGradient(0, h * 0.15, 0, h * 0.75); rg.addColorStop(0, '#b0304e'); rg.addColorStop(1, '#6e1830'); g.fillStyle = rg; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(240,200,100,.55)'; g.lineWidth = 0.9; for (let k = -12; k < 24; k++) { g.beginPath(); g.moveTo(k * 11, 0); g.lineTo(k * 11 + h, h); g.stroke(); g.beginPath(); g.moveTo(k * 11, 0); g.lineTo(k * 11 - h, h); g.stroke() } // (a gold lattice)
    g.fillStyle = 'rgba(255,236,170,.85)'; for (let yy = 0; yy < h; yy += 11) for (let xx = ((yy / 11) % 2) * 5.5; xx < w; xx += 11) { g.beginPath(); g.arc(xx + 5.5, yy, 1.3, 0, TAU); g.fill() }
    g.restore(); g.strokeStyle = '#f3d68a'; g.lineWidth = 1.4; g.stroke(pan) }
    g.restore();
  }
  // white pen-work on the blue: little spirals and dots, drawn one after another
  const a3 = seg(p, 0.5, 0.78);
  if (a3 > 0) {
    g.save(); const pz = new Path2D(); pz.rect(10, 10, w - 20, h - 20); if (isL) { pz.addPath(panel(w, h)); pz.addPath(lPath(w, h)) } g.clip(pz, 'evenodd');
    g.strokeStyle = 'rgba(235,240,255,.75)'; g.fillStyle = 'rgba(235,240,255,.8)'; g.lineWidth = 1;
    const st = Math.max(14, w / 10); let k = 0; const tot = Math.ceil(w / st) * Math.ceil(h / st);
    for (let yy = st / 2; yy < h; yy += st) for (let xx = st / 2 + ((yy / st | 0) % 2) * st / 2; xx < w; xx += st) { if (k++ > tot * a3) break;
      g.beginPath(); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; g.moveTo(xx + Math.cos(a) * 4.5 + 2, yy + Math.sin(a) * 4.5); g.arc(xx + Math.cos(a) * 4.5, yy + Math.sin(a) * 4.5, 2, 0, TAU) } g.stroke(); // (a little quatrefoil)
      g.beginPath(); g.arc(xx, yy, 1.2, 0, TAU); g.fill(); g.beginPath(); g.arc(xx + st / 2, yy, 0.9, 0, TAU); g.fill() }
    g.restore();
  }
  // the frame: two thin lines in ink, then raised gold
  const fr = seg(p, 0, 0.2);
  if (fr > 0) { g.save(); const per = 2 * (w + h); g.setLineDash([per, per]); g.lineDashOffset = per * (1 - fr); g.strokeStyle = '#3a2410'; g.lineWidth = 1.6; g.strokeRect(1, 1, w - 2, h - 2); g.restore() }
  const ag = seg(p, 0.3, 0.6);
  const gold = (x0, y0, x1, y1) => { const gg = g.createLinearGradient(x0, y0, x1, y1); gg.addColorStop(0, '#fff3c0'); gg.addColorStop(0.25, '#f0c850'); gg.addColorStop(0.55, '#b8841c'); gg.addColorStop(0.8, '#f6d670'); gg.addColorStop(1, '#8a5e10'); return gg };
  if (ag > 0) {
    g.save(); g.globalAlpha = ag;
    g.lineWidth = 7; g.strokeStyle = 'rgba(40,20,0,.55)'; g.strokeRect(5.5, 6.5, w - 11, h - 11); // (its shadow: the gold stands on gesso)
    g.strokeStyle = gold(0, 0, w, h); g.strokeRect(4.5, 4.5, w - 9, h - 9);
    g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,250,220,.9)'; g.beginPath(); g.moveTo(2, h - 2); g.lineTo(2, 2); g.lineTo(w - 2, 2); g.stroke();
    for (const [bx, by] of [[4.5, 4.5], [w - 4.5, 4.5], [4.5, h - 4.5], [w - 4.5, h - 4.5], [w / 2, 4.5], [w / 2, h - 4.5], [4.5, h / 2], [w - 4.5, h / 2]]) { g.fillStyle = 'rgba(40,20,0,.5)'; g.beginPath(); g.arc(bx + 1, by + 1.5, 6.5, 0, TAU); g.fill(); g.fillStyle = gold(bx - 6, by - 6, bx + 6, by + 6); g.beginPath(); g.arc(bx, by, 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,240,.85)'; g.beginPath(); g.arc(bx - 2, by - 2, 1.8, 0, TAU); g.fill() } // bezants
    if (!isL) { glyphGold(g, letter, w, h, 1, seg(p, 0.85, 1), t); g.restore(); g.restore(); return }
    // the letter: a shadow, the gold, a burnished edge, a fine red line inside, and blue lozenges down the stem
    g.save(); g.translate(2.5, 3.5); g.fillStyle = 'rgba(10,5,30,.6)'; g.fill(L); g.restore();
    g.fillStyle = gold(0, h * 0.1, w, h * 0.9); g.fill(L);
    g.save(); g.clip(L); g.strokeStyle = 'rgba(90,50,0,.7)'; g.lineWidth = 6; g.translate(2.2, 2.2); g.stroke(L); g.restore();
    g.save(); g.clip(L); g.strokeStyle = 'rgba(255,250,215,.95)'; g.lineWidth = 3; g.translate(-1.4, -1.4); g.stroke(L); g.restore();
    g.strokeStyle = '#3a2208'; g.lineWidth = 1.6; g.stroke(L);
    const sx = w / 160, sy = h / 196;
    g.strokeStyle = 'rgba(160,30,40,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(54 * sx, 46 * sy); g.lineTo(54 * sx, 150 * sy); g.quadraticCurveTo(56 * sx, 160 * sy, 70 * sx, 160 * sy); g.lineTo(112 * sx, 160 * sy); g.stroke();
    g.fillStyle = '#2a4aa8'; for (let k = 0; k < 4; k++) { const cy = (62 + k * 22) * sy; g.beginPath(); g.moveTo(54 * sx, cy - 6 * sy); g.lineTo(58 * sx, cy); g.lineTo(54 * sx, cy + 6 * sy); g.lineTo(50 * sx, cy); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(54 * sx - 0.6, cy - 0.6, 1.2, 1.2); g.fillStyle = '#2a4aa8' }
    const curl = (cx, cy, R, d, a0) => { g.beginPath(); for (let k = 0; k <= 40; k++) { const a = a0 + d * k / 40 * TAU * 1.15, rr = R * (1 - k / 52); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) } g.lineWidth = 3.2 * sx; g.strokeStyle = '#3a2208'; g.stroke(); g.lineWidth = 1.8 * sx; g.strokeStyle = '#f0c850'; g.stroke() };
    // a three-leaf sprig at the top of the stem
    g.fillStyle = gold(40 * sx, 4 * sy, 70 * sx, 26 * sy); for (const [a, l] of [[-2.2, 14], [-1.57, 17], [-0.9, 14]]) { g.save(); g.translate(54 * sx, 25 * sy); g.rotate(a + Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5, -l * 0.6, 0, -l); g.quadraticCurveTo(-5, -l * 0.6, 0, 0); g.fill(); g.strokeStyle = '#3a2208'; g.lineWidth = 1; g.stroke(); g.restore() }
    g.restore();
  }
  // the gleam on the gold, now and then
  const a5 = seg(p, 0.85, 1);
  if (a5 > 0) {
    const ph = (t * 0.22) % 1, gx = -w * 0.5 + ph * w * 2.4;
    g.save(); g.clip(L); g.globalCompositeOperation = 'lighter'; const sh = g.createLinearGradient(gx, 0, gx + w * 0.35, h); sh.addColorStop(0, 'rgba(255,240,200,0)'); sh.addColorStop(0.5, `rgba(255,240,200,${0.5 * a5})`); sh.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); g.restore();
  }
  g.restore();
}
// the ivy tendril that leaves the letter and runs down the margin: (x, y) its start, len its length down
export function ivy(g, x, y, len, p, rot = 0, sc = 1) { // (rot: -PI/2 makes it run to the right)
  const a = seg(p, 0.6, 1); if (a <= 0) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); len /= sc;
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([Math.sin(u * 9) * 11 - u * 4 + (u > 0.85 ? Math.sin((u - 0.85) * 40) * 10 * (u - 0.85) * 6 : 0), u * len]) }
  const m = Math.floor(60 * a);
  g.strokeStyle = '#3a2410'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= m; i++) i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]); g.stroke();
  for (let i = 5; i <= m; i += 11) { const [px, py] = pts[i], s = (i / 9) % 2 ? 1 : -1; g.save(); g.translate(px, py); g.rotate(s * 0.9);
    const lf = new Path2D(); const S = 1.5; lf.moveTo(0, 0); lf.bezierCurveTo(s * 2 * S, -6 * S, s * 7 * S, -9 * S, s * 9 * S, -4 * S); lf.bezierCurveTo(s * 12 * S, -6 * S, s * 16 * S, -2 * S, s * 13 * S, 2 * S); lf.bezierCurveTo(s * 17 * S, 5 * S, s * 13 * S, 11 * S, s * 8 * S, 8 * S); lf.bezierCurveTo(s * 6 * S, 12 * S, s * 1 * S, 8 * S, 0, 0);
    g.strokeStyle = '#3a2410'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-s * 6, -8, -s * 10, -6); g.stroke(); g.fillStyle = '#d8a830'; g.beginPath(); g.arc(-s * 10.5, -6, 2, 0, TAU); g.fill(); // (a hairline spray with a gold ball)
    const gg = g.createLinearGradient(0, -6, s * 14, 10); gg.addColorStop(0, '#9ad06a'); gg.addColorStop(0.55, '#4a8a3a'); gg.addColorStop(1, '#2a5a24'); g.fillStyle = gg; g.fill(lf); g.strokeStyle = '#3a2410'; g.lineWidth = 1; g.stroke(lf); g.strokeStyle = 'rgba(240,210,110,.9)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 9, 2); g.stroke(); g.restore() } // (green ivy, a gold vein)
  g.restore();
}
