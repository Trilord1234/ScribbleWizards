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
  g.font = '700 30px "SW Fell", Georgia, serif'; const w = g.measureText(txt).width + 36;
  rrect(g, -w / 2, -28, w, 56, 26); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke();
  g.beginPath(); g.moveTo(tail * 10, 26); g.lineTo(tail * 24, 50); g.lineTo(tail * 26, 24); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.fillRect(tail * 8 - 2, 20, tail * 18 + 4 * Math.sign(-tail), 8);
  g.fillStyle = O; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2); g.restore();
}
function titi(g, wiz, x, y, s, t) { if (wiz) try { wiz(g, x, y, s, t, 'cosmos') } catch (e) {} }
const pop = (P, k, d = 0.35) => { const v = since(P, k); if (v < 0) return 0; const u = clamp(v / d, 0, 1); return u < 1 ? u * (1 + 0.25 * Math.sin(u * Math.PI)) : 1 };

// ---- the five lights ----
const crown = (g, t, k) => { // the crown of the Gloubi King: green gold, dripping
  g.save(); g.translate(LAMP[0], LAMP[1] + 18); g.scale(1.5, 1.5); g.translate(0, -8);
  g.beginPath(); g.moveTo(-30, 10); g.lineTo(-34, -22); g.lineTo(-18, -6); g.lineTo(0, -30); g.lineTo(18, -6); g.lineTo(34, -22); g.lineTo(30, 10); g.closePath(); shape(g, '#ffd23a');
  for (const [x, c] of [[-18, '#6fe36b'], [0, '#ff5a7a'], [18, '#6fe36b']]) { g.beginPath(); g.arc(x, 0, 4.5, 0, TAU); shape(g, c, 1.6) }
  g.fillStyle = '#6fe36b'; for (const [x, l] of [[-22, 14], [6, 22], [24, 10]]) { const d = l * (0.6 + 0.4 * Math.sin(t * 2 + x)); g.beginPath(); g.moveTo(x - 4, 8); g.quadraticCurveTo(x, 8 + d, x + 4, 8); g.fill(); g.beginPath(); g.arc(x, 10 + d, 3.6, 0, TAU); g.fill() }
  g.restore();
};
const crystal = (g, t) => {
  g.save(); g.translate(LAMP[0], LAMP[1] + 22); g.rotate(Math.sin(t) * 0.04); g.scale(1.35, 1.35); g.translate(0, -10);
  for (const [x, h, w] of [[-14, 40, 12], [12, 34, 11], [0, 58, 16]]) { g.beginPath(); g.moveTo(x - w, 8); g.lineTo(x - w * 0.8, -h + 10); g.lineTo(x, -h); g.lineTo(x + w * 0.8, -h + 10); g.lineTo(x + w, 8); g.closePath(); shape(g, '#9fe3ff', 2.5); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(x - w * 0.5, 4); g.lineTo(x - w * 0.4, -h + 14); g.lineTo(x - 2, -h + 6); g.closePath(); g.fill() }
  g.restore();
};
const flameJar = (g, t) => {
  g.save(); g.translate(LAMP[0], LAMP[1] + 24); g.scale(1.3, 1.3); g.translate(0, -12);
  const fl = (s, col) => { g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-22 * s, -4 * s, -10 * s, -30 * s, Math.sin(t * 9) * 4 * s, -56 * s); g.bezierCurveTo(12 * s, -30 * s, 22 * s, -4 * s, 0, 6); g.fillStyle = col; g.fill() };
  fl(1.15, '#ff6a1a'); fl(0.8, '#ffb23a'); fl(0.45, '#fff2a0');
  rrect(g, -26, -50, 52, 60, 12); g.fillStyle = 'rgba(200,230,255,.18)'; g.fill(); g.lineWidth = 3; g.strokeStyle = O; g.stroke();
  g.fillStyle = '#8a5a34'; g.fillRect(-20, -58, 40, 9); g.strokeRect(-20, -58, 40, 9);
  g.restore();
};
const bigStar = (g, t) => { g.save(); g.translate(LAMP[0], LAMP[1] - 4); g.rotate(t * 0.6); g.fillStyle = '#fff3a0'; star(g, 0, 0, 40, 17); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#c8a020'; g.stroke(); g.restore() };

// ---- the pages ----
export const BOSS_PAGES = {
  slimeKing: { title: 'La couronne qui colle', caption: 'Beurk, ça colle !', num: 12, lines: [
    { t: 'Titi rapporta d’abord la couronne du Roi Gloubi. Elle brillait joliment dans le noir…', ev: 'l1', cues: [['couronne', 'bring'], ['brillait', 'glow']] },
    { t: 'Mais elle collait partout et sentait la gelée ! Ce n’était pas une bonne veilleuse.', ev: 'l2', cues: [['collait', 'react']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 0.8), gl = on(P, 'glow', 1), r = since(P, 'react');
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.62, hide: 0, under: g2 => { if (b > 0) { glow(g2, LAMP[0], LAMP[1], 260, '140,255,120', 0.6 * gl); g2.save(); g2.globalAlpha = b; crown(g2, t); g2.restore() } } }, wiz);
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (r >= 0) { // a smell rises, a fly turns around, « Beurk ! »
        g.save(); g.strokeStyle = `rgba(150,220,90,${Math.min(1, r)})`; g.lineWidth = 4; g.lineCap = 'round';
        for (let k = 0; k < 3; k++) { g.beginPath(); for (let i = 0; i <= 12; i++) { const y = LAMP[1] - 40 - i * 9 - ((t * 30) % 9), x = LAMP[0] - 20 + k * 20 + Math.sin(i * 0.9 + t * 3 + k) * 8; i ? g.lineTo(x, y) : g.moveTo(x, y) } g.stroke() } g.restore();
        const fx = LAMP[0] + Math.cos(t * 4) * 40, fy = LAMP[1] - 90 + Math.sin(t * 7) * 20; g.fillStyle = O; g.beginPath(); g.arc(fx, fy, 4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(fx - 3, fy - 5, 4, 2.4, -0.5, 0, TAU); g.ellipse(fx + 3, fy - 5, 4, 2.4, 0.5, 0, TAU); g.fill();
        bubble(g, 150, 250, 'Beurk !', pop(P, 'react'), 1); bubble(g, 400, 290, 'Ça colle !', clamp((r - 0.5) / 0.35, 0, 1), -1);
      }
    } },
  yetiKing: { title: 'Le cristal trop froid', caption: 'Brrr, trop froid !', num: 14, lines: [
    { t: 'Ensuite, il rapporta un cristal de glace de la grotte du Grand Yéti. Quelle jolie lumière bleue…', ev: 'l1', cues: [['cristal', 'bring'], ['lumière', 'glow']] },
    { t: 'Mais il était si froid que les petits cousins avaient les doigts de pied gelés !', ev: 'l2', cues: [['froid', 'react']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 0.8), gl = on(P, 'glow', 1), r = since(P, 'react'), fr = r < 0 ? 0 : clamp(r / 1.5, 0, 1);
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.5, hide: fr * 0.6, under: g2 => { if (b > 0) { glow(g2, LAMP[0], LAMP[1], 280, '140,210,255', 0.65 * gl); g2.save(); g2.globalAlpha = b; crystal(g2, t); g2.restore() } } }, wiz);
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (fr > 0) { // frost over everything, snow in the room, icicles on the beds
        const fg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.8); fg.addColorStop(0, 'rgba(220,240,255,0)'); fg.addColorStop(1, `rgba(220,240,255,${0.55 * fr})`); g.fillStyle = fg; g.fillRect(0, 0, w, h);
        g.fillStyle = `rgba(255,255,255,${0.9 * fr})`; for (let i = 0; i < 40; i++) { const x = (i * 97 + t * 20 * (1 + i % 3)) % w, y = (i * 53 + t * 60 * (1 + i % 2)) % h; g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, TAU); g.fill() }
        g.fillStyle = `rgba(230,248,255,${fr})`; g.strokeStyle = O; g.lineWidth = 2;
        for (const [x0, x1, y] of [[24, 230, 276], [306, 432, 332]]) for (let x = x0 + 14; x < x1 - 10; x += 22) { const l = 14 + ((x * 7) % 12); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y + l * fr); g.lineTo(x + 6, y); g.closePath(); g.fill(); g.stroke() }
        bubble(g, 150, 250, 'Brrr !', pop(P, 'react'), 1); bubble(g, 410, 300, 'Mes pieds !', clamp((r - 0.6) / 0.35, 0, 1), -1);
      }
    } },
  dragon: { title: 'La flamme trop chaude', caption: 'Au feu !', num: 16, lines: [
    { t: 'Puis il rapporta une flamme du Dragon du volcan, bien chaude et bien brillante…', ev: 'l1', cues: [['flamme', 'bring'], ['brillante', 'glow']] },
    { t: 'Mais elle a failli brûler les rideaux ! Vite, de l’eau !', ev: 'l2', cues: [['brûler', 'react'], ['eau', 'water']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 0.8), gl = on(P, 'glow', 1), r = since(P, 'react'), wa = since(P, 'water');
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.5, hide: r >= 0 ? 0.5 : 0, under: g2 => { if (b > 0) { glow(g2, LAMP[0], LAMP[1], 260, '255,150,60', 0.55 * gl); g2.save(); g2.globalAlpha = b; flameJar(g2, t); g2.restore() } } }, wiz);
      if (r >= 0) { // the right-hand curtain catches fire; smoke; then a splash of water puts it out
        const out = wa < 0 ? 0 : clamp((wa - 1.4) / 1.0, 0, 1), f = clamp(r / 0.6, 0, 1) * (1 - out);
        g.fillStyle = `rgba(40,20,10,${0.7 * clamp(r / 1.5, 0, 1)})`; g.beginPath(); g.moveTo(330, 250); g.quadraticCurveTo(340, 170, 352, 120); g.quadraticCurveTo(366, 180, 362, 250); g.closePath(); g.fill(); // (the curtain, scorched)
        if (f > 0) { glow(g, 346, 150, 140, '255,140,40', 0.6 * f); for (let k = 0; k < 4; k++) { const x = 338 + k * 7, s = (0.6 + 0.4 * Math.sin(t * 10 + k)) * f; g.beginPath(); g.moveTo(x - 10 * s, 250); g.quadraticCurveTo(x - 12 * s, 200, x + Math.sin(t * 8 + k) * 5, 160 - 50 * s); g.quadraticCurveTo(x + 12 * s, 200, x + 10 * s, 250); g.fillStyle = k % 2 ? '#ffb23a' : '#ff6a1a'; g.fill() } }
        for (let i = 0; i < 4; i++) { const u = ((t * 0.5 + i / 4) % 1); g.fillStyle = `rgba(90,90,100,${0.5 * (1 - u) * Math.max(f, out * (1 - clamp(wa - 1, 0, 1)))})`; g.beginPath(); g.arc(350 + Math.sin(u * 6 + i) * 14, 150 - u * 140, 12 + u * 24, 0, TAU); g.fill() }
        if (wa >= 0 && wa < 3.2) { const k = clamp(wa / 0.8, 0, 1); g.fillStyle = `rgba(110,180,255,${0.85 * (1 - Math.max(0, wa - 2.2) / 1)})`; for (let i = 0; i < 26; i++) { const u = (i / 26) * k, x = 430 - u * 90 + Math.sin(i * 3.7) * 10, y = h - 280 - Math.sin(u * Math.PI) * 90 - u * 40 + Math.cos(i * 2.3) * 8; g.beginPath(); g.arc(x, y, 6 + (i % 3) * 2, 0, TAU); g.fill() } } // (a splash, in an arc to the curtain)
        bubble(g, 150, 250, 'Au feu !', pop(P, 'react'), 1);
      }
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (wa >= 0) { g.save(); g.translate(452, h - 270); g.rotate(-0.9); g.scale(1.5, 1.5); g.beginPath(); g.moveTo(-22, -20); g.lineTo(22, -20); g.lineTo(16, 22); g.lineTo(-16, 22); g.closePath(); shape(g, '#c0c8d8', 2.5); g.fillStyle = '#4f8fe0'; g.beginPath(); g.ellipse(0, -20, 22, 6, 0, 0, TAU); g.fill(); g.stroke(); g.lineWidth = 2.5; g.beginPath(); g.arc(0, -20, 26, Math.PI, 0); g.stroke(); g.restore() } // (his bucket of water)
    } },
  devourer: { title: 'L’étoile trop forte', caption: 'Mais là-haut…', num: 18, lines: [
    { t: 'Enfin, il rapporta une étoile que le Dévoreur avait avalée. Elle brillait de mille feux…', ev: 'l1', cues: [['étoile', 'bring'], ['brillait', 'glow']] },
    { t: 'Beaucoup trop ! Impossible de fermer les yeux…', ev: 'l2', cues: [['Beaucoup', 'react']] },
    { t: 'Alors Titi leva les yeux : tout là-haut, quelque chose brillait doucement.', ev: 'l3', cues: [['leva', 'sky']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 0.8), gl = on(P, 'glow', 1), r = since(P, 'react'), sk = on(P, 'sky', 1.6), dim = sk > 0 ? 1 - sk * 0.85 : 1;
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.55, hide: 0, under: g2 => { if (b > 0) { g2.save(); g2.globalAlpha = b; bigStar(g2, t); g2.restore() } } }, wiz);
      if (b > 0) { glow(g, LAMP[0], LAMP[1], 520, '255,250,220', 0.9 * gl * dim); glow(g, LAMP[0], LAMP[1], 160, '255,255,255', 0.6 * gl * dim); g.save(); g.globalAlpha = b; g.translate(0, -20); g.scale(1, 1); bigStar(g, t); g.restore() } // (the star itself, over its glare)
      if (r >= 0 && dim > 0.3) { // sunglasses!
        const k = pop(P, 'react');
        for (const who of ['A', 'R']) { const [[x1, y], [x2]] = EYES[who], s = FACE[who][2] / 2; g.save(); g.globalAlpha = Math.min(1, k); g.fillStyle = '#111'; g.strokeStyle = '#111'; g.lineWidth = 2.5; for (const x of [x1, x2]) { rrect(g, x - 7 * s, y - 5 * s, 14 * s, 10 * s, 4 * s); g.fill() } g.beginPath(); g.moveTo(x1 + 7 * s, y); g.lineTo(x2 - 7 * s, y); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [x1, x2]) g.fillRect(x - 5 * s, y - 3 * s, 4 * s, 2 * s); g.restore() }
        bubble(g, 160, 250, 'Trop fort !', k * dim, 1);
      }
      titi(g, wiz, 510, h - 82, 1.4, t);
      if (sk > 0) { // a soft golden light, far away in the window
        const hx = 228, hy = 118; glow(g, hx, hy, 70, '255,210,90', 0.95 * sk);
        g.strokeStyle = `rgba(255,215,100,${sk})`; g.lineWidth = 3.5; g.beginPath(); g.ellipse(hx, hy, 17, 5, 0, 0, TAU); g.stroke(); // (a tiny golden ring, far away)
        g.lineWidth = 1.6; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.5, r0 = 22, r1 = 30 + Math.sin(t * 4 + i) * 3; g.beginPath(); g.moveTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0 * 0.7); g.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1 * 0.7); g.stroke() }
        g.fillStyle = `rgba(255,240,200,${sk})`; g.font = '700 54px "SW Cinzel", serif'; g.textAlign = 'center'; g.fillText('?', 548, h - 410 + Math.sin(t * 3) * 4);
      }
    } },
  seraph: { title: 'La veilleuse parfaite', caption: 'Bonne nuit !', num: 20, lines: [
    { t: 'Et voilà le halo du Séraphin : doux, chaud et calme. La veilleuse parfaite !', ev: 'l1', cues: [['halo', 'bring'], ['doux', 'glow']] },
    { t: 'Titi l’accrocha au-dessus des lits… et les petits cousins firent enfin un gros dodo. Fin.', ev: 'l2', cues: [['accrocha', 'hang'], ['dodo', 'sleep']] }],
    pic: (g, w, h, P, t, wiz) => {
      const b = on(P, 'bring', 0.8), gl = on(P, 'glow', 1.2), hg = on(P, 'hang', 1.6), sl = on(P, 'sleep', 1.2);
      const hx = LAMP[0] + (262 - LAMP[0]) * hg, hy = LAMP[1] - 40 + (300 - LAMP[1] + 40) * hg + Math.sin(t * 1.4) * 5;
      bedroom(g, w, h, t, { lamp: 0, noLamp: 1, dark: 0.78 - 0.3 * gl, hide: 0, sleep: sl > 0.3 }, wiz);
      if (b > 0) { // the halo: a ring of soft gold, with its warm light
        glow(g, hx, hy, 380, '255,205,110', 0.55 * gl * b); glow(g, 262, 470, 280, '255,200,110', 0.3 * hg * b); g.save(); g.globalAlpha = b; // (and a warm pool of light on the blankets)
        g.lineWidth = 12; g.strokeStyle = '#ffd76e'; g.beginPath(); g.ellipse(hx, hy, 62, 17, 0, 0, TAU); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff6c8'; g.stroke();
        g.restore(); if (hg >= 1) { g.strokeStyle = 'rgba(255,230,160,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, hy - 17); g.lineTo(hx, 0); g.stroke() } // (a thread to the ceiling)
      }
      if (sl > 0.3) { // eyes closed, and « Z z z »
        for (const who of ['A', 'R']) { const s = FACE[who][2] / 2, skin = '#ffd9b8'; for (const [x, y] of EYES[who]) { g.fillStyle = skin; g.beginPath(); g.ellipse(x, y, 5 * s, 6 * s, 0, 0, TAU); g.fill(); g.strokeStyle = '#3a2a3a'; g.lineWidth = 2.2; g.beginPath(); g.arc(x, y - 1, 4.2 * s, 0.2, Math.PI - 0.2); g.stroke() } }
        g.fillStyle = `rgba(255,255,255,${sl})`; g.font = '700 30px "SW Fell", serif'; for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; g.globalAlpha = sl * Math.sin(u * Math.PI); g.fillText('z', 170 + u * 40 + i * 6, 330 - u * 90); g.fillText('z', 405 + u * 34, 380 - u * 80) } g.globalAlpha = 1;
      }
      if (sl < 1) { g.save(); g.globalAlpha = 1 - sl; titi(g, wiz, 510, h - 82, 1.4, t); g.restore() } // (Titi tiptoes out)
    } },
};

// ---- playing one page over the game ----
export function bossPage(kind, opts = {}) {
  const S = BOSS_PAGES[kind]; if (!S) return Promise.resolve();
  return new Promise(async resolve => {
    await fontsReady; try { await document.fonts.ready } catch (e) {}
    const ov = document.createElement('div'), cv = document.createElement('canvas'), sub = document.createElement('div'), go = document.createElement('button');
    const css = document.createElement('style'); css.textContent = `#swpage{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;padding-bottom:12vh;box-sizing:border-box;background:radial-gradient(ellipse at 50% 45%,#281438,#06030c);opacity:0;transition:opacity .5s}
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
    at(1.4, () => say(0));
    const frame = now => {
      raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt; const t = now / 1000;
      for (let k = later.length - 1; k >= 0; k--) if (T >= later[k].at) { const f = later[k].f; later.splice(k, 1); f() }
      const P = { start: T }; for (const k in ev) P[k] = T - ev[k];
      const writing = line >= 0 && (chars[line] || 0) < S.lines[line].t.length, lastEnd = lineEnd[S.lines.length - 1];
      g.clearRect(0, 0, cv.width, cv.height);
      rrect(g, 4, 6, cv.width - 8, cv.height - 10, 26); g.fillStyle = '#2a1838'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#c9a24a'; g.stroke(); // (the leather cover around the pages)
      g.drawImage(leftStory(S, { frame: seg(T, 0, 1.2), cap: seg(T, 0.2, 2.2), chars, quill: writing ? 1 : 0 }, t, S.num - 1), 20, 20);
      g.drawImage(rightStory(S, { frame: seg(T, 0.1, 1.3), box: seg(T, 0.3, 1.5), reveal: seg(T, 0.5, 2.2), P, caption: lastEnd == null ? 0 : clamp((T - lastEnd - 0.2) / 1.4, 0, 1) }, opts.drawWiz, t, S.num), 788, 20);
      const sh = g.createLinearGradient(758, 0, 818, 0); sh.addColorStop(0, 'rgba(60,30,10,0)'); sh.addColorStop(0.5, 'rgba(60,30,10,.35)'); sh.addColorStop(1, 'rgba(60,30,10,0)'); g.fillStyle = sh; g.fillRect(758, 20, 60, 1024); // (the gutter)
    };
    raf = requestAnimationFrame(frame);
    if (opts.debug) Object.assign(opts.debug, { close, ev, step: s => { T += s } });
  });
}
