// =========================================================================================
// The rest of the story, after the first spread: why Titi sets off.
// Each spread has a left page (a chapter title, an illuminated initial, the words written
// as they are said) and a right page (a picture that plays as the story goes).
// =========================================================================================
import { TAU, clamp, seg, rng, scratch, BODY, DECO, INK, SEPIA, paper, penStroke, quillTip, washMask, masked, pageFrame, nightScene } from './pages.js';
import { drawCousin, illumL } from './art.js';

const W = 768, H = 1024, O = '#1a0a2a';
// the words, spread by spread (cues: a word that starts something in the picture when it is said)
export const SPREADS = [
  null, // (the first spread is painted by pages.js)
  { title: 'La veilleuse', caption: 'La veilleuse a grillé !', lines: [
    { t: 'Un soir, au moment de faire dodo… pop ! La veilleuse des petits cousins a grillé.', ev: 'night', cues: [['pop', 'pop']] },
    { t: 'Dans le noir, tout fait peur : l’armoire grince, les ombres bougent… Impossible de dormir !', ev: 'dark', cues: [['grince', 'creak'], ['ombres', 'shadows'], ['Impossible', 'hide']] }] },
  { title: 'La promesse', caption: 'Titi part chercher une veilleuse', lines: [
    { t: 'Alors Titi leur fit une promesse : il leur trouverait une nouvelle veilleuse, la plus douce du monde.', ev: 'promise', cues: [['promesse', 'vow']] },
    { t: 'Il attrapa son grimoire et partit en courant…', ev: 'leave', cues: [['grimoire', 'book'], ['courant', 'run']] }] },
  { title: 'Le mauvais grimoire', caption: 'Oups ! Le grimoire des petits cousins', lines: [
    { t: 'Mais en chemin, il l’ouvrit… et découvrit qu’il s’était trompé de grimoire !', ev: 'open', cues: [['ouvrit', 'bookOpen'], ['trompé', 'oops']] },
    { t: 'C’était celui où ses petits cousins n’arrêtaient pas de dessiner pour s’amuser.', ev: 'scribble' }] },
  { title: 'En route !', caption: 'Les dessins deviennent des sorts', lines: [
    { t: 'Plus un seul vrai sort… il ne restait que leurs dessins. Alors Titi décida que ces dessins seraient ses sorts !', ev: 'spells', cues: [['décida', 'lift']] },
    { t: 'Allez, en route !', ev: 'go' }] },
];

// ---- the left page: its words laid out once (they wrap around the initial) ----
const LAY = {};
const FONT = `italic 56px ${BODY}`, ROW = 72, CAP = { x: 86, y: 200, w: 132, h: 160 };
function layout(S, g) {
  const sp = S.title; if (LAY[sp] && LAY[sp].ok === document.fonts.check(FONT)) return LAY[sp];
  let res = null;
  for (const size of [56, 50, 45, 41]) { // (the biggest size that fits on the page)
    const font = `italic ${size}px ${BODY}`, row = Math.round(size * 1.29), rows = []; let y = 196 + size;
    g.save(); g.font = font;
    S.lines.forEach((ln, li) => {
      const txt = li === 0 ? ln.t.slice(1) : ln.t; const off = li === 0 ? 1 : 0; // (the first letter is the initial)
      const words = txt.split(' '); let cur = '', start = 0, pos = 0;
      const box = () => y < CAP.y + CAP.h + 14 ? [CAP.x + CAP.w + 14, W - 86 - (CAP.x + CAP.w + 14)] : [86, W - 172];
      words.forEach(w => {
        const tryS = cur ? cur + ' ' + w : w, [x, mw] = box();
        if (cur && g.measureText(tryS).width > mw) { rows.push({ li, s: start + off, e: start + off + cur.length, x, y, txt: cur }); y += row; start = pos; cur = w } else cur = tryS;
        pos += w.length + 1;
      });
      const [x] = box(); rows.push({ li, s: start + off, e: start + off + cur.length, x, y, txt: cur }); y += row + Math.round(size * 0.4);
    });
    g.restore();
    res = { rows, font, ok: document.fonts.check(FONT) };
    if (rows.at(-1).y < 870) break;
  }
  return (LAY[sp] = res);
}
// st: { frame, cap, chars: [characters shown, line by line], quill }
export function leftStory(S, st, t, num) {
  const [c, g] = scratch('left', W, H); g.drawImage(paper(-1), 0, 0);
  pageFrame(g, st.frame, num);
  g.save(); g.globalAlpha = seg(st.frame, 0.3, 0.8); g.fillStyle = '#6a3a14'; g.font = `700 36px ${DECO}`; g.textAlign = 'center'; g.fillText(S.title, W / 2, 140); g.restore();
  const rule = new Path2D(); rule.moveTo(W / 2 - 170, 166); rule.lineTo(W / 2 + 170, 166);
  penStroke(g, rule, seg(st.frame, 0.45, 0.9), 340, SEPIA, 1.4);
  illumL(g, CAP.x, CAP.y, CAP.w, CAP.h, st.cap, t, S.lines[0].t[0].toUpperCase());
  const L = layout(S, g); let tip = null;
  g.font = L.font; g.fillStyle = INK; g.textBaseline = 'alphabetic';
  for (const r of L.rows) {
    const n = clamp((st.chars[r.li] || 0) - r.s, 0, r.e - r.s); if (n <= 0) continue;
    const s = r.txt.slice(0, n); g.fillText(s, r.x, r.y);
    if (n < r.e - r.s || (st.chars[r.li] < S.lines[r.li].t.length && n === r.e - r.s && r === L.rows.filter(q => q.li === r.li).at(-1))) tip = [r.x + g.measureText(s).width, r.y - 16];
  }
  if (tip) quillTip(g, tip[0], tip[1], t, st.quill);
  return c;
}

// ---- the right page: the picture ----
const X0 = 92, Y0 = 108, X1 = W - 92, Y1 = 792, BW_ = X1 - X0, BH_ = Y1 - Y0;
// st: { frame, box, reveal, P (times since the cues, or -1), caption }
export function rightStory(S, st, drawWiz, t, num) {
  const [c, g] = scratch('right', W, H); g.drawImage(paper(1), 0, 0);
  pageFrame(g, st.frame, num);
  const box = new Path2D(); box.roundRect ? box.roundRect(X0, Y0, BW_, BH_, 16) : box.rect(X0, Y0, BW_, BH_);
  if (st.reveal > 0) {
    const [pc, pg] = scratch('pic', BW_, BH_); pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, BW_, BH_);
    try { S.pic(pg, BW_, BH_, st.P, t, drawWiz) } catch (e) { console.warn(e) }
    g.save(); g.clip(box); g.drawImage(masked(pc, washMask(BW_, BH_, st.reveal, 3 + (num | 0), 60, 110), 'k3'), X0, Y0); g.restore();
  }
  penStroke(g, box, st.box, 2 * (BW_ + BH_), '#3a2410', 4.5);
  penStroke(g, box, seg(st.box, 0.4, 1), 2 * (BW_ + BH_), '#e2b440', 1.6);
  if (st.caption > 0) {
    g.save(); g.font = `italic 40px ${BODY}`; const txt = S.caption, tw = g.measureText(txt).width, x = W / 2 - tw / 2;
    g.beginPath(); g.rect(x - 4, 818, tw * st.caption + 6, 60); g.clip(); g.fillStyle = INK; g.fillText(txt, x, 858); g.restore();
    if (st.caption < 1) quillTip(g, x + tw * st.caption, 844, t, 1);
  }
  return c;
}

// ---- little helpers for the pictures (the game's style: flat colours, a dark outline) ----
const since = (P, k) => (P[k] == null || P[k] < 0 ? -1 : P[k]);
const on = (P, k, d = 1) => { const v = since(P, k); return v < 0 ? 0 : clamp(v / d, 0, 1) };
function shape(g, fill, lw = 3) { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = O; g.stroke() }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath() }
function star(g, x, y, R, r = R * 0.45, n = 5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU - Math.PI / 2, rr = i % 2 ? r : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath() }
function glow(g, x, y, R, col, a) { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore() }
function heart(g, x, y, s) { g.beginPath(); g.moveTo(x, y + 8 * s); g.bezierCurveTo(x - 12 * s, y - 1 * s, x - 8 * s, y - 11 * s, x, y - 5 * s); g.bezierCurveTo(x + 8 * s, y - 11 * s, x + 12 * s, y - 1 * s, x, y + 8 * s); g.closePath() }
// the cousins' grimoire: pink, with stickers (a star, a heart)
function kidsBook(g, x, y, s, a = 0, glowA = 0) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  glow(g, 0, 0, 60, '255,220,140', glowA);
  rrect(g, -22, -28, 44, 56, 5); shape(g, '#f08cbc', 2.5);
  g.fillStyle = '#c85a92'; g.fillRect(-22, -28, 7, 56);
  g.fillStyle = '#ffd76e'; star(g, 6, -10, 9); g.fill(); g.lineWidth = 1.4; g.strokeStyle = O; g.stroke();
  g.fillStyle = '#7ac8ff'; heart(g, 5, 14, 0.8); g.fill(); g.stroke();
  g.restore();
}

// ---- the children's bedroom (spreads 1 and 2) ----
// o: { lamp (1 on, 0 burnt), pop (seconds since the pop, or -1), dark 0..1, creak (seconds, or -1), shadows 0..1, hide 0..1, happy, titi {x, s, glow, run}, book }
function bedroom(g, w, h, t, o, drawWiz) {
  const floorY = h - 150;
  // the wall, with little stars on the wallpaper
  const wg = g.createLinearGradient(0, 0, 0, floorY); wg.addColorStop(0, '#f6dcae'); wg.addColorStop(1, '#e8b87c'); g.fillStyle = wg; g.fillRect(0, 0, w, floorY);
  g.fillStyle = 'rgba(255,246,220,.55)'; for (let y = 30; y < floorY; y += 54) for (let x = ((y / 54) % 2) * 27 + 14; x < w; x += 54) { star(g, x, y, 6, 2.6); g.fill() }
  // the floor
  g.fillStyle = '#9a6a44'; g.fillRect(0, floorY, w, h - floorY); g.strokeStyle = '#7a4e30'; g.lineWidth = 2; for (let y = floorY + 30; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  g.fillStyle = '#7a4e30'; g.fillRect(0, floorY - 6, w, 8);
  // the window, the moon, the curtains
  g.save(); rrect(g, 196, 70, 140, 170, 10); g.clip(); const sk = g.createLinearGradient(0, 70, 0, 240); sk.addColorStop(0, '#141038'); sk.addColorStop(1, '#3a2a78'); g.fillStyle = sk; g.fillRect(196, 70, 140, 170);
  g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(300, 112, 20, 0, TAU); g.fill(); g.fillStyle = '#141038'; g.beginPath(); g.arc(310, 106, 17, 0, TAU); g.fill();
  g.fillStyle = '#fff'; for (const [x, y] of [[214, 96], [240, 150], [268, 88], [226, 200], [312, 190], [290, 160]]) g.fillRect(x, y, 2, 2); g.restore();
  rrect(g, 196, 70, 140, 170, 10); g.lineWidth = 8; g.strokeStyle = '#7a4e30'; g.stroke(); g.lineWidth = 2.5; g.strokeStyle = O; g.stroke();
  g.fillStyle = '#7a4e30'; g.fillRect(264, 70, 6, 170); g.fillRect(196, 152, 140, 6);
  for (const s of [-1, 1]) { const cx = s < 0 ? 196 : 336; g.beginPath(); g.moveTo(cx - s * 4, 58); g.quadraticCurveTo(cx - s * 30, 150, cx - s * 10, 250); g.lineTo(cx + s * 22, 250); g.quadraticCurveTo(cx + s * 8, 150, cx + s * 24, 58); g.closePath(); shape(g, '#f59ac4', 2.5) }
  g.fillStyle = '#7a4e30'; g.fillRect(176, 52, 180, 8);
  // the wardrobe; when it creaks, its door opens a little on two yellow eyes
  const cr = since(o, 'creak'), shake = cr >= 0 && cr < 1.2 ? Math.sin(cr * 40) * 2 * (1 - cr / 1.2) : 0, ajar = cr < 0 ? 0 : clamp(cr / 0.8, 0, 1);
  g.save(); g.translate(shake, 0);
  rrect(g, 446, 150, 128, floorY - 150, 8); shape(g, '#b07a4c'); g.fillStyle = '#8a5a34'; g.fillRect(446, 150, 128, 16);
  g.fillStyle = '#120a20'; g.fillRect(510, 172, 8 + ajar * 16, floorY - 184);
  if (ajar > 0.5 && o.dark > 0.5) { const bl = (t % 2.7) < 0.12 ? 0.2 : 1; g.fillStyle = '#ffd23a'; for (const dy of [0]) { g.beginPath(); g.ellipse(519 + ajar * 4, 250 + dy, 3.4, 3 * bl, 0, 0, TAU); g.ellipse(519 + ajar * 4, 266 + dy, 3.4, 3 * bl, 0, 0, TAU); g.fill() } }
  g.lineWidth = 2.5; g.strokeStyle = O; g.strokeRect(456, 172, 54, floorY - 184); g.save(); g.translate(518 + ajar * 16, 0); g.scale(1 - ajar * 0.25, 1); g.strokeRect(0, 172, 46, floorY - 184); g.fillStyle = '#ffd76e'; g.beginPath(); g.arc(8, 320, 4, 0, TAU); g.fill(); g.stroke(); g.restore();
  g.fillStyle = '#ffd76e'; g.beginPath(); g.arc(502, 320, 4, 0, TAU); g.fill(); g.stroke();
  g.restore();
  // the shadows that move: a monster on the wall, branches like fingers from the window
  const sh = o.shadows || 0;
  if (sh > 0) {
    g.save(); g.fillStyle = `rgba(4,2,14,${0.85 * sh})`; const wob = Math.sin(t * 1.6) * 6, up = (1 - sh) * 120;
    g.beginPath(); g.moveTo(330, floorY - 120 + up); g.quadraticCurveTo(330 + wob, 210 + up, 372, 200 + up); g.lineTo(384, 160 + up); g.lineTo(392, 196 + up); g.quadraticCurveTo(410, 190 + up, 422, 196 + up); g.lineTo(436, 156 + up); g.lineTo(440, 204 + up); g.quadraticCurveTo(470 - wob, 240 + up, 450, floorY - 120 + up); g.closePath(); g.fill();
    g.fillStyle = `rgba(255,60,60,${0.8 * sh})`; g.beginPath(); g.arc(394, 232 + up, 4, 0, TAU); g.arc(420, 232 + up, 4, 0, TAU); g.fill(); // (its eyes)
    g.fillStyle = `rgba(4,2,14,${0.6 * sh})`; for (let k = 0; k < 3; k++) { const a = 0.2 + k * 0.32 + Math.sin(t * 1.2 + k) * 0.05; g.save(); g.translate(186, 120 + k * 30); g.rotate(a); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(-70, -12, -150, 2); g.lineTo(-150, 6); g.quadraticCurveTo(-70, 4, 0, 5); g.closePath(); g.fill(); for (const u of [0.35, 0.65]) { g.beginPath(); g.moveTo(-150 * u, -2); g.quadraticCurveTo(-150 * u - 14, -22, -150 * u - 30, -30); g.lineTo(-150 * u - 26, -26); g.quadraticCurveTo(-150 * u - 10, -16, -150 * u + 6, -1); g.closePath(); g.fill() } g.restore() } // (branches like long fingers, from the window)
    g.restore();
  }
  // the beds: the girl's (bigger, pink), the boy's (smaller, blue), the night table and its lamp between them
  const hide = o.hide || 0, tremble = hide > 0 ? Math.sin(t * 34) * 1.2 * hide : 0;
  const bed = (x0, x1, top, head, blanket, pat, kid, kx, ks, kfeet, edge) => {
    g.beginPath(); g.moveTo(x0 + 8, floorY); g.lineTo(x0 + 8, top + 30); g.quadraticCurveTo((x0 + x1) / 2, top - 30, x1 - 8, top + 30); g.lineTo(x1 - 8, floorY); g.closePath(); shape(g, head);
    rrect(g, x0 + 30, edge - 46, x1 - x0 - 60, 34, 14); shape(g, '#ffffff', 2.5); // (the pillow)
    drawCousin(g, 'game', kid, kx, kfeet, ks, 1, 1, t + (kid === 'R' ? 1 : 0));
    const ey = edge - hide * (kid === 'A' ? 34 : 30) + tremble;
    g.beginPath(); g.moveTo(x0, ey + 6); g.quadraticCurveTo((x0 + x1) / 2, ey - 6, x1, ey + 6); g.lineTo(x1 + 4, floorY + 4); g.lineTo(x0 - 4, floorY + 4); g.closePath(); shape(g, blanket);
    g.save(); g.clip(); g.fillStyle = pat; for (let y = ey + 22; y < floorY; y += 30) for (let x = x0 + 16 + ((y / 30) % 2) * 15; x < x1; x += 30) { if (kid === 'A') { heart(g, x, y, 0.7); g.fill() } else { star(g, x, y, 6); g.fill() } } g.restore();
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x0, floorY - 10, x1 - x0, 10);
  };
  bed(14, 240, 272, '#f2a7c8', '#c7a6f0', 'rgba(255,255,255,.6)', 'A', 127, 2.1, 532, 414);
  bed(298, 440, 328, '#8cc8f2', '#4f8fe0', 'rgba(255,240,170,.75)', 'R', 369, 1.85, 532, 438);
  rrect(g, 244, 470, 50, floorY - 470, 4); shape(g, '#b07a4c'); g.fillStyle = '#8a5a34'; g.fillRect(250, 500, 38, 4);
  // the night light: a little mushroom lamp
  const lampOn = o.lamp, pop = since(o, 'pop');
  if (!o.noLamp) {
  g.beginPath(); g.moveTo(262, 470); g.lineTo(264, 446); g.lineTo(274, 446); g.lineTo(276, 470); g.closePath(); shape(g, '#f6ead0', 2.5);
  g.beginPath(); g.moveTo(246, 448); g.quadraticCurveTo(250, 412, 269, 410); g.quadraticCurveTo(288, 412, 292, 448); g.closePath(); shape(g, lampOn ? '#ffe27a' : '#9a9488', 2.5);
  g.fillStyle = lampOn ? '#ff9ac0' : '#7a746a'; for (const [x, y] of [[258, 432], [276, 424], [282, 440]]) { g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill() }
  if (!lampOn) { g.strokeStyle = O; g.lineWidth = 1.6; g.beginPath(); g.moveTo(262, 414); g.lineTo(268, 426); g.lineTo(262, 432); g.lineTo(270, 442); g.stroke() } // (a crack: it is burnt)
  if (lampOn) glow(g, 269, 432, 240, '255,200,110', 0.42);
  }
  if (o.under) o.under(g); // (what stands on the night table instead)
  // the night falls in the room; the moon still comes in through the window
  if (o.dark > 0) {
    g.fillStyle = `rgba(14,10,42,${0.78 * o.dark})`; g.fillRect(0, 0, w, h);
    glow(g, 266, 200, 220, '150,170,255', 0.16 * o.dark);
  }
  // Titi's own little light, when he is there
  if (o.titi) glow(g, o.titi.x, 470, 260, '255,215,140', 0.3 * o.titi.glow);
  // in the dark, the children's eyes shine (wide open, looking around)
  if (o.dark > 0.4 && !o.sleep) {
    const look = Math.sin(t * 1.3) * 1.6, bl = (t % 3.3) < 0.1 ? 0.2 : 1;
    for (const [x, y, s] of [[127 - 5 * 2.1, 532 - 2.1 * 68, 2.1], [127 + 5 * 2.1, 532 - 2.1 * 68, 2.1], [369 - 4.5 * 1.85, 532 - 1.85 * 54, 1.85], [369 + 4.5 * 1.85, 532 - 1.85 * 54, 1.85]]) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y + (hide ? tremble : 0), 4.6, 5.2 * bl, 0, 0, TAU); g.fill();
      g.fillStyle = '#10102a'; g.beginPath(); g.arc(x + look, y + (hide ? tremble : 0), 2.2 * bl, 0, TAU); g.fill();
    }
  }
  // Titi
  if (o.titi && drawWiz) {
    const T = o.titi; g.save(); g.translate(T.x, 0);
    if (T.run > 0) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const y = 420 + k * 40; g.beginPath(); g.moveTo(-70 - k * 10, y); g.lineTo(-30 - k * 6, y); g.stroke() } for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(230,220,210,.7)'; g.beginPath(); g.arc(-50 - k * 26, floorY + 50 - k * 6, 14 - k * 3, 0, TAU); g.fill() } }
    try { drawWiz(g, 0, floorY + 70, T.s, t, 'cosmos') } catch (e) {}
    if (T.book > 0) kidsBook(g, 34, floorY - 40 - (1 - T.book) * 160, 1.05, -0.2 + (1 - T.book) * 3, T.book < 1 ? 0.6 : 0);
    if (T.vow > 0) { // the promise: a little star rises over him, with a heart
      const v = T.vow, y = 250 - v * 40; glow(g, 0, y, 110, '255,230,150', 0.7 * Math.min(1, v * 2));
      g.fillStyle = '#ffe27a'; star(g, 0, y, 30 * Math.min(1, v * 3)); g.fill(); g.lineWidth = 2; g.strokeStyle = O; g.stroke();
      g.fillStyle = '#ff7aa8'; heart(g, 44, y + 22, Math.min(1, v * 2.5) * 1.6); g.fill(); g.stroke();
    }
    g.restore();
  }
  // the pop: a flash, a « POP ! », sparks, and a puff of smoke
  if (pop >= 0) {
    if (pop < 0.3) glow(g, 269, 430, 300, '255,255,230', 1 - pop / 0.3);
    if (pop < 1.8) {
      const k = Math.min(1, pop / 0.18), a = pop < 1.3 ? 1 : 1 - (pop - 1.3) / 0.5;
      g.save(); g.globalAlpha = a; g.translate(262, 318); g.rotate(-0.12); g.scale(k * 1.4, k * 1.4);
      star(g, 0, 0, 46, 30, 10); shape(g, '#ffe14a', 3);
      g.font = `700 26px ${DECO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = O; g.strokeText('POP !', 0, 2); g.fillStyle = '#e0305a'; g.fillText('POP !', 0, 2);
      g.restore();
      g.strokeStyle = `rgba(255,230,120,${a})`; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU, r0 = 30 + pop * 80, r1 = r0 + 16; g.beginPath(); g.moveTo(269 + Math.cos(an) * r0, 430 + Math.sin(an) * r0); g.lineTo(269 + Math.cos(an) * r1, 430 + Math.sin(an) * r1); g.stroke() }
    }
    if (pop < 3.2) for (let i = 0; i < 4; i++) { const u = clamp((pop - i * 0.15) / 2.6, 0, 1); if (u <= 0) continue; g.fillStyle = `rgba(160,150,150,${0.75 * (1 - u)})`; g.beginPath(); g.arc(269 + Math.sin(u * 5 + i) * 14, 404 - u * 150, 10 + u * 26, 0, TAU); g.fill() }
  }
}

// ---- the open grimoire of the cousins, and what they drew in it (crayon) ----
function crayon(g, pts, col, w, p) {
  const n = Math.floor((pts.length - 1) * clamp(p, 0, 1)); if (n < 1) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w;
  g.beginPath(); for (let i = 0; i <= n; i++) i ? g.lineTo(...pts[i]) : g.moveTo(...pts[i]); g.stroke();
  g.globalAlpha = 0.45; g.lineWidth = w * 0.5; g.strokeStyle = 'rgba(255,255,255,.6)'; g.setLineDash([3, 5]); g.stroke(); // (the wax leaves gaps)
  g.restore();
}
const circ = (cx, cy, r, n = 24, a0 = -Math.PI / 2, turns = 1.05) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + i / n * TAU * turns, rr = r * (1 + Math.sin(i * 1.7) * 0.04); o.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]) } return o };
// each scribble: strokes [points, colour, width]; drawn in the book's frame (the book: 320 x 220, its spine at x = 160)
const SCRIB = [
  { c: [62, 46], s: [[circ(62, 46, 20), '#ffb020', 5], ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [[[62 + Math.cos(a) * 26, 46 + Math.sin(a) * 26], [62 + Math.cos(a) * 36, 46 + Math.sin(a) * 36]], '#ffb020', 4] }), [[[55, 44], [56, 45]], '#3a2a10', 4], [[[69, 44], [70, 45]], '#3a2a10', 4], [circ(62, 50, 8, 10, 0.3, 0.32), '#3a2a10', 3]] }, // a sun with a face
  { c: [70, 160], s: [[[[44, 186], [44, 150], [96, 150], [96, 186], [44, 186]], '#e2503a', 5], [[[38, 152], [70, 122], [102, 152]], '#8a4a2a', 5], [[[64, 186], [64, 166], [76, 166], [76, 186]], '#4a7ad0', 4]] }, // a house
  { c: [130, 160], s: [[[[130, 196], [132, 168], [130, 150]], '#3aa84a', 4], ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU; return [circ(130 + Math.cos(a) * 9, 142 + Math.sin(a) * 9, 7, 10), '#ff6aa8', 4] }), [circ(130, 142, 5, 8), '#ffd23a', 4]] }, // a flower
  { c: [240, 60], s: [['#e2503a', 46], ['#ffb020', 38], ['#3aa84a', 30], ['#4a7ad0', 22]].map(([col, r]) => [circ(240, 76, r, 18, Math.PI, 0.5), col, 5]) }, // a rainbow
  { c: [210, 150], s: [[circ(210, 152, 22, 22, 0, 1.05).map(([x, y]) => [x, y < 160 ? y : 160 + (y - 160) * 0.3]), '#5ac84a', 5], [circ(202, 146, 4, 8), '#1a1a1a', 4], [circ(218, 146, 4, 8), '#1a1a1a', 4]] }, // a Gloubi
  { c: [280, 160], s: [[circ(280, 132, 8, 12), '#2a2a2a', 3], [[[280, 140], [280, 168]], '#2a2a2a', 3], [[[268, 150], [292, 150]], '#2a2a2a', 3], [[[280, 168], [270, 188]], '#2a2a2a', 3], [[[280, 168], [290, 188]], '#2a2a2a', 3], [[[268, 126], [280, 98], [292, 126], [268, 126]], '#7a4ad8', 4]] }, // Titi, by them (with his hat)
  { c: [148, 40], s: [[[[148, 52], [136, 38], [142, 28], [148, 34], [154, 28], [160, 38], [148, 52]], '#e2306a', 4]] }, // a heart
  { c: [290, 40], s: [[[[282, 56], [282, 24], [296, 26], [298, 36], [284, 40], [298, 56]], '#2a5ad0', 4]] }, // R
  { c: [296, 96], s: [[[[286, 110], [296, 80], [306, 110]], '#e2307a', 4], [[[290, 100], [302, 100]], '#e2307a', 4]] }, // A
];
// the open book (x, y its centre, s its scale); p: how much of the drawings is made; lift 0..1: they fly off it
function openBook(g, x, y, s, open, scrib, glowA, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  glow(g, 0, 0, 260, '255,220,140', glowA);
  const k = open; // (0 closed, 1 open)
  rrect(g, -170 * k - 6, -118, 340 * k + 12, 236, 8); shape(g, '#f08cbc', 3);
  if (k > 0.2) {
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -108); g.quadraticCurveTo(sd * 80 * k, -118, sd * 162 * k, -108); g.lineTo(sd * 162 * k, 110); g.quadraticCurveTo(sd * 80 * k, 100, 0, 110); g.closePath(); shape(g, '#fff8e8', 2.5) }
    g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 8; g.beginPath(); g.moveTo(0, -106); g.lineTo(0, 108); g.stroke();
    g.save(); g.translate(-160 * k, -110); g.scale(k, 1);
    SCRIB.forEach((d, i) => { const p = clamp(scrib * SCRIB.length - i, 0, 1); if (p <= 0 || d.gone) return; d.s.forEach(([pts, col, w], j) => crayon(g, pts, col, w, clamp(p * d.s.length - j, 0, 1))) });
    g.restore();
  }
  g.restore();
}

// ---- the pictures ----
const PICS = [
  null,
  // 1: the night light pops, the room goes dark, the shadows move, the children hide
  (g, w, h, P, t, wiz) => {
    const pop = since(P, 'pop');
    bedroom(g, w, h, t, { lamp: pop < 0 ? 1 : 0, pop, dark: pop < 0 ? 0 : seg(pop, 0.2, 1.4), creak: since(P, 'creak'), shadows: on(P, 'shadows', 1.6), hide: on(P, 'hide', 0.7) }, wiz);
  },
  // 2: Titi promises a new night light, takes his grimoire and runs off
  (g, w, h, P, t, wiz) => {
    const run = since(P, 'run'), x = run < 0 ? 290 : 290 + Math.max(0, run - 0.08) * 420 + Math.pow(Math.max(0, run - 0.08), 2) * 500;
    bedroom(g, w, h, t, { lamp: 0, pop: -1, dark: 0.85, creak: -1, shadows: 0, hide: 0.25 * (1 - on(P, 'vow', 1)),
      titi: x < w + 140 ? { x, s: 1.55, glow: Math.min(1, (since(P, 'start') < 0 ? 1 : since(P, 'start'))), vow: on(P, 'vow', 1.2) * (run < 0 ? 1 : Math.max(0, 1 - run * 2)), book: on(P, 'book', 0.6), run: run >= 0 ? 1 : 0 } : null }, wiz);
  },
  // 3: on the road, Titi opens the grimoire: it is the cousins' one, full of their drawings
  (g, w, h, P, t, wiz) => {
    g.drawImage(nightScene(w, h), 0, 0);
    const op = on(P, 'bookOpen', 0.6), oops = since(P, 'oops'), sc = on(P, 'scribble', 5.5);
    try { wiz(g, 118, h - 66, 1.7, t, 'cosmos') } catch (e) {}
    openBook(g, 352, 330, 0.86, op, sc, 0, t);
    if (oops >= 0) { // « !? » above Titi
      const k = Math.min(1, oops / 0.25), bob = Math.sin(t * 6) * 3;
      g.save(); g.translate(96, h - 66 - 1.7 * 186 + bob); g.scale(k, k); g.rotate(-0.15);
      g.font = `700 54px ${DECO}`; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = O; g.strokeText('!?', 0, 0); g.fillStyle = '#ffd23a'; g.fillText('!?', 0, 0); g.restore();
      if (oops < 1.2) { g.strokeStyle = `rgba(255,255,255,${1 - oops / 1.2})`; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35, r0 = 50 + oops * 30; g.beginPath(); g.moveTo(96 + Math.cos(a) * r0, h - 380 + Math.sin(a) * r0); g.lineTo(96 + Math.cos(a) * (r0 + 14), h - 380 + Math.sin(a) * (r0 + 14)); g.stroke() } }
    }
  },
  // 4: the drawings rise from the pages, shining: they will be his spells. And off he goes.
  (g, w, h, P, t, wiz) => {
    g.drawImage(nightScene(w, h), 0, 0);
    const lift = on(P, 'lift', 2.4), go = since(P, 'go'), walk = go < 0 ? 0 : go;
    // far away: the forest, the frozen mountains, the volcano; a path leads there
    g.fillStyle = '#2c3e5a'; g.beginPath(); g.moveTo(170, h - 190); g.lineTo(250, h - 300); g.lineTo(300, h - 240); g.lineTo(360, h - 330); g.lineTo(440, h - 200); g.closePath(); g.fill();
    g.fillStyle = '#e8f4ff'; g.beginPath(); g.moveTo(232, h - 274); g.lineTo(250, h - 300); g.lineTo(266, h - 280); g.closePath(); g.fill(); g.beginPath(); g.moveTo(340, h - 302); g.lineTo(360, h - 330); g.lineTo(380, h - 300); g.closePath(); g.fill();
    g.fillStyle = '#4a2a2a'; g.beginPath(); g.moveTo(420, h - 190); g.lineTo(480, h - 280); g.lineTo(510, h - 280); g.lineTo(w, h - 180); g.closePath(); g.fill(); glow(g, 495, h - 290, 60, '255,120,40', 0.5 + 0.2 * Math.sin(t * 3));
    g.fillStyle = '#1e3a26'; for (let i = 0; i < 7; i++) { const x = 20 + i * 24; g.beginPath(); g.moveTo(x, h - 180); g.lineTo(x + 12, h - 230 - (i % 2) * 14); g.lineTo(x + 24, h - 180); g.closePath(); g.fill() }
    const pathP = go < 0 ? 0 : clamp(go / 1.6, 0, 1);
    if (pathP > 0) { g.save(); g.strokeStyle = '#e8d8a8'; g.lineWidth = 6; g.setLineDash([14, 12]); g.lineDashOffset = -t * 30; const pth = new Path2D(); pth.moveTo(w / 2, h - 30); pth.bezierCurveTo(w / 2 + 120, h - 120, 200, h - 150, 340, h - 196); const L = 520; g.beginPath(); g.setLineDash([14, 12]); g.save(); g.beginPath(); g.rect(0, h - 30 - (h - 30 - (h - 196)) * pathP - 10, w, h); g.clip(); g.stroke(pth); g.restore(); g.restore() }
    // Titi, the open grimoire in his hands, the drawings flying around him
    const tx = w / 2 + walk * 30, ty = h - 52 - walk * 18, ts = 1.65 - Math.min(0.35, walk * 0.12);
    try { wiz(g, tx, ty, ts, t, 'cosmos') } catch (e) {}
    const bx = tx + 40 * ts / 1.65, by = ty - 70 * ts / 1.65;
    // the book, small, open, glowing
    g.save(); g.translate(bx, by); g.scale(0.3 * ts / 1.65, 0.3 * ts / 1.65); g.translate(-0, -0); g.restore();
    openBook(g, bx, by, 0.24 * ts / 1.65, 1, 1 - lift, 0.5 * lift, t);
    // the drawings, lifted off the pages, become spells: they shine and turn around Titi
    SCRIB.forEach((d, i) => {
      const a = -Math.PI + (i + 0.5) / SCRIB.length * Math.PI + Math.sin(t * 0.6 + i) * 0.08, R = 200 + Math.sin(t + i) * 10, ox = tx + Math.cos(a) * R * 1.15, oy = ty - 150 * ts / 1.65 + Math.sin(a) * R; // (an arch of drawings over his head)
      const sx = bx + (d.c[0] - 160) * 0.24, sy = by + (d.c[1] - 110) * 0.24, k = clamp(lift * 1.4 - i * 0.05, 0, 1), x = sx + (ox - sx) * k, y = sy + (oy - sy) * k, s = 0.24 + 0.5 * k;
      if (k <= 0) return;
      glow(g, x, y, 46 * s / 0.74, '255,225,150', 0.7 * k);
      g.save(); g.translate(x, y); g.scale(s, s); g.translate(-d.c[0], -d.c[1]); d.s.forEach(([pts, col, w2]) => crayon(g, pts, col, w2, 1)); g.restore();
      g.fillStyle = `rgba(255,245,200,${0.8 * k})`; for (let j = 0; j < 3; j++) { const aa = t * 4 + j * 2 + i; g.fillRect(x + Math.cos(aa) * 26, y + Math.sin(aa) * 18, 2.4, 2.4) }
    });
  },
];
SPREADS.forEach((S, i) => { if (S) S.pic = PICS[i] });
export { bedroom, glow, star, heart, shape, rrect, since, on, SCRIB, crayon };
