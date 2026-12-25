/* Scribble Wizards — menu.js
   Title menu, solo modes, level map, options, pause and results screens. */
/* ---------- menus ---------- */
const menuEl = $('#menu');
let scrCur = 'title',
  optFrom = 'title';
function showScr(id) {
  if (id === 'options') optFrom = scrCur === 'options' ? optFrom : scrCur;
  scrCur = id;
  menuEl.hidden = false;
  menuEl.classList.toggle('mapmode', id === 'levels');
  document.querySelectorAll('.scr').forEach(s => (s.hidden = s.id !== 'scr-' + id));
  if (id === 'solo') $('#advstars').textContent = '★ ' + totalStars() + ' / ' + MAINLV().length * 3;
  if (id === 'levels') renderLevels();
  if (id === 'options') renderOptions();
  if (G.sub !== 'menu') G.paused = true;
  G.firing = false;
  const f = $('#scr-' + id).querySelector('button:not(:disabled):not(.locked)');
  if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function hideMenu() {
  menuEl.hidden = true;
  G.paused = false;
  last = performance.now();
  scrCur = '';
}
function toTitle() {
  setMode('arena', 'menu');
  showScr('title');
}
// Attract mode: the wizard shows off random spells behind the title screen.
const DEMO = [
  ['mountain', 'flame'],
  ['dots', 'snow'],
  ['fish', 'bite'],
  ['star', 'heart'],
  ['bomb', 'mountain'],
  ['bolt', 'cloud'],
  ['heart', 'heart', 'flame'],
  ['triangle', 'arrow'],
  ['egg', 'fish'],
  ['tornado', 'flame'],
];
function attract(dt) {
  const w = WZ[0];
  G.demoT = (G.demoT || 1) - dt;
  if (G.demoT > 0) return;
  G.demoT = rnd(1.1, 1.8);
  if (G.props.length < 8) {
    G.props = buildArena();
    G.pickups = [];
    G.plants.length = 0;
  }
  const keep = [w.layers, w.saw, w.dark],
    tg = G.props[(Math.random() * G.props.length) | 0];
  w.layers = DEMO[(Math.random() * DEMO.length) | 0];
  w.saw = 0;
  w.dark = Math.random() < 0.2;
  const sy = GROUND - 72,
    a = tg ? Math.atan2(tg.y + tg.h / 2 - sy, tg.x + tg.w / 2 - w.x) - 0.12 : -0.1;
  w.demoA = clamp(a, -1.2, 0.6);
  fire(w, w.demoA);
  [w.layers, w.saw, w.dark] = keep;
}
const UI_SFX = new Set([
  'click',
  'page',
  'whoosh',
  'remove',
  'win',
  'lvl',
  'shield',
  'coin',
  'break',
  'evil',
  'pop',
]);

/* ----- carte : décors des niveaux, ambiance des mondes et aperçus des combats ----- */
const MAPRIVER = [
  [630, 430],
  [560, 510],
  [470, 575],
  [400, 605],
  [300, 600],
  [200, 625],
  [110, 660],
  [40, 690],
];
function mapRiverPath(c) {
  c.beginPath();
  c.moveTo(MAPRIVER[0][0], MAPRIVER[0][1]);
  for (let i = 1; i < MAPRIVER.length - 1; i++) {
    const a = MAPRIVER[i],
      b = MAPRIVER[i + 1];
    c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
  }
  const L = MAPRIVER[MAPRIVER.length - 1];
  c.lineTo(L[0], L[1]);
}
function mapShadow(c, x, y, rx, ry) {
  c.fillStyle = 'rgba(0,0,0,.28)';
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, TAU);
  c.fill();
}
function mapLandmarks(c, R) {
  // meadows: flowers, bushes, rocks and a few sheep wherever the grass is empty
  const inIsl = (x, y) => {
    const P = MAP.isl;
    let ins = false;
    for (let i = 0, k = P.length - 1; i < P.length; k = i++) {
      const [xi, yi] = P[i],
        [xk, yk] = P[k];
      if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const busy = (x, y) =>
    Object.values(MAPN).some(n => Math.hypot(n[0] - x, n[1] - y) < 50) ||
    Object.values(MAPEGG).some(E => Math.hypot(E.x - x, E.y - y) < E.r + 30) ||
    Math.hypot(x - 270, y - 270) < 40 ||
    Math.hypot(x - 770, y - 715) < 40 ||
    Math.hypot(x - 770, y - 300) < 260 ||
    Math.hypot(x - 1250, y - 470) < 290;
  for (let i = 0; i < 900; i++) {
    const x = R() * 1600,
      y = R() * 1000;
    if (!inIsl(x, y) || busy(x, y) || !inIsl(x, y + 30)) continue;
    const k = R();
    if (k < 0.55) {
      c.strokeStyle = R() < 0.5 ? '#4a8a3a' : '#7ab85a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(x - 3, y);
      c.lineTo(x - 4, y - 6);
      c.moveTo(x, y);
      c.lineTo(x, y - 8);
      c.moveTo(x + 3, y);
      c.lineTo(x + 4, y - 6);
      c.stroke();
    } else if (k < 0.8) {
      c.fillStyle = ['#ff6fae', '#fff07a', '#ffffff', '#9fd8ff', '#c39bff'][(R() * 5) | 0];
      for (let j = 0; j < 5; j++) {
        c.beginPath();
        c.arc(x + (R() - 0.5) * 14, y + (R() - 0.5) * 8, 2, 0, TAU);
        c.fill();
      }
    } else if (k < 0.92) {
      c.fillStyle = 'rgba(0,0,0,.2)';
      c.beginPath();
      c.ellipse(x + 2, y + 3, 10, 4, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#4a9a3a';
      c.beginPath();
      c.arc(x - 5, y - 3, 6, 0, TAU);
      c.arc(x + 4, y - 4, 7, 0, TAU);
      c.arc(x, y - 8, 6, 0, TAU);
      c.fill();
    } else if (k < 0.97) {
      c.fillStyle = '#8a8a96';
      c.beginPath();
      c.ellipse(x, y, 7, 5, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#b0b0bc';
      c.beginPath();
      c.ellipse(x - 2, y - 2, 3, 2, 0, 0, TAU);
      c.fill();
    } else {
      c.fillStyle = 'rgba(0,0,0,.2)';
      c.beginPath();
      c.ellipse(x, y + 5, 10, 3, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#f4f4f0';
      c.beginPath();
      c.arc(x - 3, y, 6, 0, TAU);
      c.arc(x + 3, y - 1, 6, 0, TAU);
      c.fill();
      c.fillStyle = '#2a2a2a';
      c.beginPath();
      c.arc(x + 8, y - 2, 3.5, 0, TAU);
      c.fill();
      c.fillRect(x - 5, y + 4, 2, 4);
      c.fillRect(x + 3, y + 4, 2, 4);
    }
  }
  {
    // top-left: lighthouse, standing stones (secret) and an X on the ground (secret)
    let [x, y] = [270, 290];
    mapShadow(c, x, y + 4, 22, 6);
    c.fillStyle = '#f4f0e8';
    c.beginPath();
    c.moveTo(x - 12, y);
    c.lineTo(x - 7, y - 58);
    c.lineTo(x + 7, y - 58);
    c.lineTo(x + 12, y);
    c.fill();
    c.fillStyle = '#c0392b';
    for (const yy of [-14, -38])
      c.fillRect(x - 11 + (yy === -38 ? 2 : 0), y + yy, 22 - (yy === -38 ? 4 : 0), 9);
    c.fillStyle = '#3a2a2a';
    c.fillRect(x - 9, y - 66, 18, 8);
    c.fillStyle = '#ffd76e';
    c.fillRect(x - 6, y - 64, 12, 5);
    c.fillStyle = '#c0392b';
    c.beginPath();
    c.moveTo(x - 10, y - 66);
    c.lineTo(x, y - 76);
    c.lineTo(x + 10, y - 66);
    c.fill();
    const S = MAPEGG.stones;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU,
        sx = S.x + Math.cos(a) * 34,
        sy = S.y + Math.sin(a) * 18;
      mapShadow(c, sx + 2, sy + 2, 7, 3);
      c.fillStyle = '#8a8a96';
      c.strokeStyle = '#4a4a56';
      c.lineWidth = 1.5;
      c.beginPath();
      c.roundRect(sx - 5, sy - 18, 10, 20, 3);
      c.fill();
      c.stroke();
    }
    c.strokeStyle = 'rgba(120,120,140,.5)';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(S.x, S.y - 2, 18, 9, 0, 0, TAU);
    c.stroke();
    const X = MAPEGG.treasure;
    c.strokeStyle = '#a02a1a';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(X.x - 9, X.y - 6);
    c.lineTo(X.x + 9, X.y + 6);
    c.moveTo(X.x + 9, X.y - 6);
    c.lineTo(X.x - 9, X.y + 6);
    c.stroke();
    c.fillStyle = '#7a5a3a';
    for (const [dx, dy] of [
      [-18, 10],
      [16, 12],
      [-4, 16],
    ]) {
      c.beginPath();
      c.arc(X.x + dx, X.y + dy, 3, 0, TAU);
      c.fill();
    }
    // under the mountains: a lake with a fishing hut (Nessie lives there), and a picnic
    const N = MAPEGG.nessie;
    c.fillStyle = '#d8c48a';
    c.beginPath();
    c.ellipse(N.x, N.y, 86, 44, 0.1, 0, TAU);
    c.fill();
    c.fillStyle = '#3a7ab0';
    c.beginPath();
    c.ellipse(N.x, N.y, 78, 38, 0.1, 0, TAU);
    c.fill();
    c.fillStyle = '#5a9ad0';
    c.beginPath();
    c.ellipse(N.x - 10, N.y - 6, 50, 20, 0.1, 0, TAU);
    c.fill();
    c.fillStyle = '#7a4a1a';
    c.fillRect(N.x + 50, N.y - 46, 30, 22);
    c.fillStyle = '#8a3a2a';
    c.beginPath();
    c.moveTo(N.x + 46, N.y - 44);
    c.lineTo(N.x + 65, N.y - 60);
    c.lineTo(N.x + 84, N.y - 44);
    c.fill();
    c.fillStyle = '#5a3a1a';
    c.fillRect(N.x + 40, N.y - 26, 26, 5);
    c.strokeStyle = '#3a2410';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(N.x + 42, N.y - 26);
    c.lineTo(N.x + 22, N.y - 44);
    c.lineTo(N.x + 20, N.y - 14);
    c.stroke();
    [x, y] = [770, 720];
    c.fillStyle = '#d8453c';
    c.save();
    c.translate(x, y);
    c.rotate(-0.15);
    c.fillRect(-24, -14, 48, 28);
    c.fillStyle = '#fff';
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(-24 + i * 12, -14 + j * 9.4, 12, 9.4);
    c.restore();
    c.fillStyle = '#a8763a';
    c.beginPath();
    c.roundRect(x - 8, y - 10, 16, 12, 3);
    c.fill();
    c.strokeStyle = '#7a4a1a';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y - 10, 7, Math.PI, 0);
    c.stroke();
    c.fillStyle = '#e8453c';
    c.beginPath();
    c.arc(x + 16, y + 4, 4, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(x - 15, y + 5, 4, 0, TAU);
    c.fill();
  }
  // a windmill and a small field next to the house
  c.fillStyle = '#c9a54a';
  for (let i = 0; i < 5; i++) {
    c.fillRect(314, 742 + i * 9, 46, 5);
  }
  // the river of the forest, with its bat bridge
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = '#2a5a7a';
  c.lineWidth = 26;
  mapRiverPath(c);
  c.stroke();
  c.strokeStyle = '#4a9ad0';
  c.lineWidth = 18;
  mapRiverPath(c);
  c.stroke();
  c.strokeStyle = 'rgba(200,240,255,.35)';
  c.lineWidth = 4;
  c.setLineDash([10, 16]);
  mapRiverPath(c);
  c.stroke();
  c.setLineDash([]);
  // l1 L'orée du bois: a wooden arch
  let [x, y] = [388, 800];
  mapShadow(c, x, y + 8, 34, 7);
  c.strokeStyle = '#5a3a1a';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(x - 26, y + 6);
  c.lineTo(x - 26, y - 34);
  c.quadraticCurveTo(x, y - 54, x + 26, y - 34);
  c.lineTo(x + 26, y + 6);
  c.stroke();
  c.fillStyle = '#3d8f3a';
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (i / 8) * Math.PI;
    c.beginPath();
    c.arc(x + Math.cos(a) * 28, y - 34 + Math.sin(a) * 14, 6, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#ff6fae';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(x - 20 + i * 13, y - 44 + (i % 2) * 6, 2.5, 0, TAU);
    c.fill();
  }
  // l2 mushroom path: giant mushrooms
  for (const [mx, my, s, col] of [
    [470, 715, 1.2, '#e8453c'],
    [395, 710, 0.9, '#b04dff'],
    [455, 790, 0.8, '#ff8a3d'],
  ]) {
    mapShadow(c, mx, my + 2, 18 * s, 5 * s);
    c.fillStyle = '#f0e6d0';
    c.fillRect(mx - 4 * s, my - 22 * s, 8 * s, 22 * s);
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(mx, my - 22 * s, 18 * s, 12 * s, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#fff';
    for (const [dx, dy] of [
      [-8, -28],
      [3, -31],
      [9, -25],
    ]) {
      c.beginPath();
      c.arc(mx + dx * s, my + dy * s, 2.5 * s, 0, TAU);
      c.fill();
    }
  }
  // l3 bridge over the river
  [x, y] = [415, 600];
  c.save();
  c.translate(x, y);
  c.rotate(-0.55);
  c.fillStyle = '#7a4a1a';
  c.fillRect(-14, -26, 28, 52);
  c.strokeStyle = '#4a2a0a';
  c.lineWidth = 2;
  for (let i = -24; i <= 24; i += 8) {
    c.beginPath();
    c.moveTo(-14, i);
    c.lineTo(14, i);
    c.stroke();
  }
  c.strokeStyle = '#3a2410';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-16, -28);
  c.lineTo(-16, 28);
  c.moveTo(16, -28);
  c.lineTo(16, 28);
  c.stroke();
  c.restore();
  // l4 goblin camp: tents and a fire pit
  for (const [tx, ty, col] of [
    [535, 535, '#8a6a3a'],
    [440, 520, '#6a7a3a'],
    [520, 600, '#7a5a3a'],
  ]) {
    mapShadow(c, tx, ty + 2, 20, 5);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(tx - 20, ty);
    c.lineTo(tx, ty - 26);
    c.lineTo(tx + 20, ty);
    c.fill();
    c.fillStyle = '#2a1a0a';
    c.beginPath();
    c.moveTo(tx - 5, ty);
    c.lineTo(tx, ty - 12);
    c.lineTo(tx + 5, ty);
    c.fill();
    c.strokeStyle = '#3a2410';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(tx, ty - 26);
    c.lineTo(tx, ty - 34);
    c.stroke();
    c.fillStyle = '#c0392b';
    c.fillRect(tx, ty - 34, 8, 5);
  }
  c.fillStyle = '#5a5560';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    c.beginPath();
    c.arc(505 + Math.cos(a) * 9, 560 + Math.sin(a) * 5, 3, 0, TAU);
    c.fill();
  }
  // l5 the Slime King's throne: a big slime dome with a crown
  [x, y] = [640, 605];
  mapShadow(c, x, y + 14, 50, 10);
  const sg = c.createRadialGradient(x - 14, y - 20, 4, x, y, 56);
  sg.addColorStop(0, '#b8ff9a');
  sg.addColorStop(1, '#2a8a3a');
  c.fillStyle = sg;
  c.beginPath();
  c.ellipse(x, y, 48, 34, 0, Math.PI, 0);
  c.quadraticCurveTo(x + 48, y + 12, x, y + 12);
  c.quadraticCurveTo(x - 48, y + 12, x - 48, y);
  c.fill();
  c.fillStyle = '#ffd76e';
  c.beginPath();
  c.moveTo(x - 16, y - 30);
  c.lineTo(x - 14, y - 46);
  c.lineTo(x - 6, y - 36);
  c.lineTo(x, y - 50);
  c.lineTo(x + 6, y - 36);
  c.lineTo(x + 14, y - 46);
  c.lineTo(x + 16, y - 30);
  c.fill();
  c.fillStyle = '#1a3a1a';
  c.beginPath();
  c.arc(x - 12, y - 14, 4, 0, TAU);
  c.arc(x + 12, y - 14, 4, 0, TAU);
  c.fill();
  // l6 icy pass: two ice pillars
  for (const s of [-1, 1]) {
    const px = 690 + s * 36,
      py = 455;
    c.fillStyle = '#bfe6f8';
    c.strokeStyle = '#6fb8e8';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(px - 9, py);
    c.lineTo(px - 5, py - 40);
    c.lineTo(px + 2, py - 52);
    c.lineTo(px + 9, py);
    c.closePath();
    c.fill();
    c.stroke();
  }
  // l7 the ice fortress
  [x, y] = [585, 320];
  mapShadow(c, x, y + 8, 60, 10);
  c.fillStyle = '#d8f0ff';
  c.strokeStyle = '#6fa0c8';
  c.lineWidth = 2.5;
  c.fillRect(x - 44, y - 30, 88, 38);
  c.strokeRect(x - 44, y - 30, 88, 38);
  for (const tx of [-44, -10, 24]) {
    c.fillRect(x + tx, y - 56, 20, 28);
    c.strokeRect(x + tx, y - 56, 20, 28);
    c.fillStyle = '#6fa0c8';
    c.beginPath();
    c.moveTo(x + tx - 3, y - 56);
    c.lineTo(x + tx + 10, y - 72);
    c.lineTo(x + tx + 23, y - 56);
    c.fill();
    c.fillStyle = '#d8f0ff';
  }
  c.fillStyle = '#3a5a7a';
  c.beginPath();
  c.arc(x, y + 8, 10, Math.PI, 0);
  c.fill();
  // l8 snowy graveyard
  for (let i = 0; i < 7; i++) {
    const gx = 655 + (i % 4) * 28 + (i > 3 ? 14 : 0),
      gy = 220 + (i > 3 ? 18 : 0);
    c.fillStyle = '#9aa3b5';
    c.strokeStyle = '#4a5265';
    c.lineWidth = 1.5;
    if (i % 2) {
      c.fillRect(gx - 2, gy - 16, 4, 16);
      c.fillRect(gx - 7, gy - 11, 14, 4);
    } else {
      c.beginPath();
      c.moveTo(gx - 6, gy);
      c.lineTo(gx - 6, gy - 10);
      c.arc(gx, gy - 10, 6, Math.PI, 0);
      c.lineTo(gx + 6, gy);
      c.fill();
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.fillRect(gx - 7, gy - 1, 14, 3);
  }
  // l9 avalanche: a big snowball and rocks
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#9ab';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(890, 290, 18, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = '#7a8090';
  for (const [rx, ry] of [
    [815, 290],
    [830, 300],
    [870, 345],
  ]) {
    c.beginPath();
    c.arc(rx, ry, 6, 0, TAU);
    c.fill();
  }
  // l10 the Great Yeti's cave (the icicles hang inside the entrance)
  [x, y] = [955, 196];
  c.fillStyle = '#6a80a0';
  c.beginPath();
  c.moveTo(x - 74, y + 26);
  c.lineTo(x - 20, y - 62);
  c.lineTo(x + 30, y - 44);
  c.lineTo(x + 78, y + 26);
  c.fill();
  c.fillStyle = '#56708e';
  c.beginPath();
  c.moveTo(x + 30, y - 44);
  c.lineTo(x + 78, y + 26);
  c.lineTo(x + 20, y + 26);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.moveTo(x - 34, y - 42);
  c.lineTo(x - 20, y - 62);
  c.lineTo(x + 30, y - 44);
  c.lineTo(x + 10, y - 36);
  c.fill();
  c.save();
  c.beginPath();
  c.ellipse(x, y + 26, 28, 30, 0, Math.PI, 0);
  c.closePath();
  c.fillStyle = '#0a1020';
  c.fill();
  c.clip();
  c.fillStyle = '#d8f4ff';
  for (let i = -3; i <= 3; i++) {
    const L = 8 + ((i + 3) % 3) * 4;
    c.beginPath();
    c.moveTo(x + i * 8 - 3, y - 6);
    c.lineTo(x + i * 8, y - 6 + L);
    c.lineTo(x + i * 8 + 3, y - 6);
    c.fill();
  }
  c.fillStyle = 'rgba(255,60,60,.8)';
  c.beginPath();
  c.arc(x - 7, y + 14, 2, 0, TAU);
  c.arc(x + 7, y + 14, 2, 0, TAU);
  c.fill();
  c.restore();
  c.strokeStyle = '#3a4a66';
  c.lineWidth = 2.5;
  c.beginPath();
  c.ellipse(x, y + 26, 28, 30, 0, Math.PI, 0);
  c.stroke();
  // l12 basalt bridge over lava
  [x, y] = [1150, 375];
  c.strokeStyle = '#ff6a10';
  c.lineWidth = 14;
  c.beginPath();
  c.moveTo(x - 50, y - 50);
  c.quadraticCurveTo(x, y, x + 30, y + 70);
  c.stroke();
  c.fillStyle = '#2a1a1a';
  c.save();
  c.translate(x - 4, y + 4);
  c.rotate(0.7);
  for (let i = -2; i <= 2; i++) {
    c.fillRect(i * 9 - 4, -14, 8, 28);
  }
  c.restore();
  // l13 the knights' forge
  [x, y] = [1090, 515];
  mapShadow(c, x, y + 6, 44, 8);
  c.fillStyle = '#4a3a3a';
  c.fillRect(x - 36, y - 26, 72, 32);
  c.fillStyle = '#6a2a1a';
  c.beginPath();
  c.moveTo(x - 42, y - 24);
  c.lineTo(x, y - 48);
  c.lineTo(x + 42, y - 24);
  c.fill();
  c.fillStyle = '#3a2a2a';
  c.fillRect(x + 16, y - 62, 12, 30);
  c.fillStyle = '#ff8a3d';
  c.fillRect(x - 12, y - 14, 24, 18);
  c.fillStyle = '#5a5a6a';
  c.fillRect(x - 58, y - 4, 16, 6);
  c.fillRect(x - 54, y + 2, 8, 6);
  // l14 the crater
  [x, y] = [1265, 605];
  c.fillStyle = '#2a1414';
  c.beginPath();
  c.ellipse(x, y, 56, 24, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#ff5a10';
  c.beginPath();
  c.ellipse(x, y + 2, 36, 13, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#ffd36b';
  c.beginPath();
  c.ellipse(x, y + 2, 18, 6, 0, 0, TAU);
  c.fill();
  // l15 the dragon's nest: sticks, bones and eggs
  [x, y] = [1425, 465];
  c.strokeStyle = '#5a3a1a';
  c.lineWidth = 5;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 13);
    c.lineTo(x + Math.cos(a + 0.6) * 46, y + Math.sin(a + 0.6) * 20);
    c.stroke();
  }
  for (const [ex, ec] of [
    [-12, '#ff8a3d'],
    [0, '#c0392b'],
    [12, '#ffd76e'],
  ]) {
    c.fillStyle = ec;
    c.beginPath();
    c.ellipse(x + ex, y - 6, 7, 10, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#3a1a0a';
    c.lineWidth = 1.5;
    c.stroke();
  }
  c.strokeStyle = '#f0e6d0';
  c.lineWidth = 4;
  for (const [bx, by, a] of [
    [1380, 500, 0.4],
    [1470, 490, -0.6],
  ]) {
    c.save();
    c.translate(bx, by);
    c.rotate(a);
    c.beginPath();
    c.moveTo(-10, 0);
    c.lineTo(10, 0);
    c.stroke();
    c.beginPath();
    c.arc(-11, -2, 3, 0, TAU);
    c.arc(-11, 2, 3, 0, TAU);
    c.arc(11, -2, 3, 0, TAU);
    c.arc(11, 2, 3, 0, TAU);
    c.fillStyle = '#f0e6d0';
    c.fill();
    c.restore();
  }
  // a little harbour by the house
  c.fillStyle = '#7a4a1a';
  c.fillRect(168, 846, 50, 8);
  c.fillRect(172, 846, 5, 16);
  c.fillRect(210, 846, 5, 16);
}
// living bits drawn every frame: fire, smoke, bats, lava, river shimmer and region weather
function mapAnim(c, t) {
  const f = 0.5 + 0.5 * Math.sin(t * 9);
  // lighthouse beam
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.translate(270, 228);
  c.rotate(t * 0.8);
  const lb = c.createLinearGradient(0, 0, 220, 0);
  lb.addColorStop(0, 'rgba(255,240,170,.45)');
  lb.addColorStop(1, 'rgba(255,240,170,0)');
  c.fillStyle = lb;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(220, -26);
  c.lineTo(220, 26);
  c.closePath();
  c.fill();
  c.restore();
  // a sailing boat going around the island
  if (MAP.isl) {
    const P = MAP.isl,
      n = P.length,
      u = ((t * 0.006) % 1) * n,
      i0 = Math.floor(u),
      f = u - i0,
      A = P[i0 % n],
      B = P[(i0 + 1) % n],
      px = A[0] + (B[0] - A[0]) * f,
      py = A[1] + (B[1] - A[1]) * f,
      ox = px - 800,
      oy = (py - 520) * 1.6,
      ol = Math.hypot(ox, oy) || 1;
    const bx = clamp(px + (ox / ol) * 55, 20, 1580),
      by = clamp(py + (oy / ol) * 55, 20, 985),
      d = B[0] - A[0] >= 0 ? 1 : -1;
    c.save();
    c.translate(bx, by + Math.sin(t * 2) * 1.5);
    c.fillStyle = '#7a4a1a';
    c.beginPath();
    c.moveTo(-14, 0);
    c.lineTo(14, 0);
    c.lineTo(9, 7);
    c.lineTo(-9, 7);
    c.fill();
    c.fillStyle = '#f4f0e8';
    c.beginPath();
    c.moveTo(0, -2);
    c.lineTo(0, -24);
    c.lineTo(12 * d, -4);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.4)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-16 * d, 6);
    c.lineTo(-30 * d, 9);
    c.stroke();
    c.restore();
  }
  // stones glow, open treasure, Nessie
  {
    const S = MAPEGG.stones;
    if (S.glow > 0) {
      S.glow -= MAP.dt || 0.016;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(255,215,110,${Math.min(1, S.glow)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(S.x, S.y - 2, 26 + Math.sin(t * 6) * 3, 13, 0, 0, TAU);
      c.stroke();
      c.restore();
    }
  }
  {
    const X = MAPEGG.treasure;
    if (X.open) {
      const cx = X.x,
        cy = X.y;
      // a chocolate cake dug out of the ground: plate, two sponge layers, ganache drips, cream and a cherry
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.beginPath();
      c.ellipse(cx, cy + 2, 22, 7, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#f4f0ea';
      c.strokeStyle = '#b8b0a4';
      c.lineWidth = 1.2;
      c.beginPath();
      c.ellipse(cx, cy, 20, 6, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#5a2e14';
      c.fillRect(cx - 14, cy - 20, 28, 18);
      c.fillStyle = '#4a2410';
      c.beginPath();
      c.ellipse(cx, cy - 2, 14, 4, 0, 0, Math.PI);
      c.fill();
      c.fillStyle = '#f2d2a8';
      c.fillRect(cx - 14, cy - 12, 28, 2.5);
      c.fillStyle = '#3a1a08';
      c.beginPath();
      c.ellipse(cx, cy - 20, 14, 4.5, 0, 0, TAU);
      c.fill();
      for (const [dx, L] of [
        [-11, 5],
        [-5, 8],
        [2, 4],
        [8, 7],
        [12, 3],
      ]) {
        c.beginPath();
        c.moveTo(cx + dx - 1.8, cy - 19);
        c.lineTo(cx + dx - 1.8, cy - 19 + L);
        c.arc(cx + dx, cy - 19 + L, 1.8, Math.PI, 0, true);
        c.lineTo(cx + dx + 1.8, cy - 19);
        c.fill();
      }
      c.fillStyle = '#fff6ea';
      for (const dx of [-8, 0, 8]) {
        c.beginPath();
        c.arc(cx + dx, cy - 22, 2.6, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#d81a3a';
      c.beginPath();
      c.arc(cx, cy - 26, 3.2, 0, TAU);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(cx - 1, cy - 27, 1, 0, TAU);
      c.fill();
      c.strokeStyle = '#3a6a1a';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(cx, cy - 29);
      c.quadraticCurveTo(cx + 2, cy - 33, cx + 4, cy - 34);
      c.stroke();
    }
  }
  mapShrine(c, t);
  {
    const N = MAPEGG.nessie,
      dt2 = MAP.dt || 0.016;
    // she also comes up by herself from time to time
    if (!N.tm && Math.sin(t * 0.21) > 0.995) N.tm = 0.001;
    if (N.tm) {
      N.tm += dt2;
      if (N.tm > 3.4) N.tm = 0;
    }
    const T = N.tm || 0,
      hx = N.x - 20,
      hy = N.y;
    if (T > 0) {
      // ripples and bubbles first
      c.strokeStyle = 'rgba(255,255,255,.6)';
      c.lineWidth = 1.5;
      for (let r = 0; r < 3; r++) {
        const k = (T * 1.2 + r / 3) % 1;
        c.globalAlpha = 1 - k;
        c.beginPath();
        c.ellipse(hx + 10, hy + 3, 10 + k * 30, 3 + k * 9, 0, 0, TAU);
        c.stroke();
      }
      c.globalAlpha = 1;
      if (T < 0.6 && Math.random() < 0.5)
        MAP.parts.push({
          x: hx + rnd(-12, 30),
          y: hy + 2,
          vx: 0,
          vy: -20,
          l: 0.4,
          c: 'rgba(220,240,255,.9)',
          s: 2,
          g: 0,
        });
      const rise =
        T < 0.5
          ? 0
          : T < 1
            ? 1 - Math.pow(1 - (T - 0.5) / 0.5, 3)
            : T < 2.8
              ? 1
              : Math.max(0, 1 - (T - 2.8) / 0.5);
      if (T > 0.5 && !N.spl) {
        N.spl = 1;
        for (let i = 0; i < 12; i++)
          MAP.parts.push({
            x: hx + rnd(-6, 6),
            y: hy,
            vx: rnd(-70, 70),
            vy: rnd(-140, -60),
            l: 0.6,
            c: '#cfeaff',
            s: 2.5,
            g: 500,
          });
      }
      if (T > 2.8 && N.spl === 1) {
        N.spl = 2;
        for (let i = 0; i < 8; i++)
          MAP.parts.push({
            x: hx + rnd(-6, 6),
            y: hy,
            vx: rnd(-50, 50),
            vy: rnd(-100, -40),
            l: 0.5,
            c: '#cfeaff',
            s: 2,
            g: 500,
          });
      }
      if (T < 0.1) N.spl = 0;
      if (rise > 0.02) {
        const look = T > 1.1 && T < 2.6 ? Math.sin((T - 1.1) * 4) : 0,
          up = rise,
          blink = Math.sin(T * 9) > 0.95;
        c.save();
        c.beginPath();
        c.rect(hx - 60, hy - 120, 140, 120 + 2);
        c.clip();
        c.fillStyle = '#2f7a5e';
        for (const [dx, hh] of [
          [34, 9],
          [18, 12],
        ]) {
          c.beginPath();
          c.ellipse(hx + dx, hy + 2, 10, hh * up, 0, Math.PI, 0);
          c.fill();
        }
        const tx = hx + 6 + look * 8,
          ty = hy - 52 * up;
        c.strokeStyle = '#2f7a5e';
        c.lineWidth = 11;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(hx, hy + 4);
        c.quadraticCurveTo(hx - 12, hy - 30 * up, tx, ty);
        c.stroke();
        c.strokeStyle = '#5fb08a';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(hx + 3, hy);
        c.quadraticCurveTo(hx - 8, hy - 30 * up, tx + 2, ty + 2);
        c.stroke();
        c.fillStyle = '#2f7a5e';
        c.beginPath();
        c.ellipse(tx + 4 + look * 3, ty - 2, 11, 7, 0.15 + look * 0.2, 0, TAU);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(tx + 6 + look * 5, ty - 5, 3, 0, TAU);
        c.fill();
        if (!blink) {
          c.fillStyle = '#111';
          c.beginPath();
          c.arc(tx + 7 + look * 6, ty - 5, 1.5, 0, TAU);
          c.fill();
        }
        c.fillStyle = '#ff9ab8';
        c.beginPath();
        c.arc(tx + 12 + look * 4, ty, 1.6, 0, TAU);
        c.fill();
        c.restore();
      }
    }
  }
  // goblin fire
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(505, 556, 1, 505, 556, 22);
  g.addColorStop(0, `rgba(255,200,80,${0.8 + 0.2 * f})`);
  g.addColorStop(1, 'rgba(255,80,0,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(505, 556, 22, 0, TAU);
  c.fill();
  c.restore();
  c.fillStyle = '#ffb33a';
  c.beginPath();
  c.moveTo(499, 560);
  c.quadraticCurveTo(505, 540 - f * 6, 511, 560);
  c.fill();
  // forge glow
  c.fillStyle = `rgba(255,${(140 + 80 * f) | 0},40,.9)`;
  c.fillRect(1078, 501, 24, 18);
  // crater bubbling
  c.fillStyle = `rgba(255,220,120,${0.4 + 0.4 * f})`;
  c.beginPath();
  c.ellipse(1265, 607, 18 + f * 4, 6, 0, 0, TAU);
  c.fill();
  // bats around the bridge
  if (true)
    for (let i = 0; i < 3; i++) {
      const a = t * 1.5 + i * 2.1,
        bx = 415 + Math.cos(a) * 40,
        by = 570 + Math.sin(a * 1.3) * 16,
        w = Math.sin(t * 18 + i) * 6;
      c.fillStyle = '#2a1a3a';
      c.beginPath();
      c.moveTo(bx - 9, by - w);
      c.lineTo(bx - 3, by);
      c.lineTo(bx, by - 2);
      c.lineTo(bx + 3, by);
      c.lineTo(bx + 9, by - w);
      c.lineTo(bx, by + 3);
      c.closePath();
      c.fill();
    }
  // the Slime King's dome wobbles
  c.fillStyle = 'rgba(200,255,180,.35)';
  c.beginPath();
  c.ellipse(628, 588, 10, 5 + f * 2, -0.4, 0, TAU);
  c.fill();
  // sea foam along the coast
  if (MAP.isl) {
    c.strokeStyle = `rgba(255,255,255,${0.25 + 0.15 * Math.sin(t * 1.5)})`;
    c.lineWidth = 3;
    c.setLineDash([14, 22]);
    c.lineDashOffset = -t * 12;
    c.beginPath();
    MAP.isl.forEach(([x, y], i) => {
      const k = 1.03 + 0.01 * Math.sin(t + i),
        X = 800 + (x - 800) * k,
        Y = 520 + (y - 520) * k;
      i ? c.lineTo(X, Y) : c.moveTo(X, Y);
    });
    c.closePath();
    c.stroke();
    c.setLineDash([]);
  }
}
function mapWeather(dt) {
  // fireflies in the forest, snowfall on the mountains, embers over the volcano, void sparks at the rift
  const P = MAP.parts;
  if (P.length > 260) return;
  if (Math.random() < dt * 10) {
    const a = rnd(0, TAU),
      r = Math.sqrt(Math.random()) * 300;
    P.push({
      x: 420 + Math.cos(a) * r,
      y: 700 + Math.sin(a) * r * 0.7,
      vx: rnd(-8, 8),
      vy: rnd(-8, 8),
      l: rnd(1.5, 3),
      c: '#e8ff7a',
      s: 2,
      g: 0,
      glow: 1,
    });
  }
  if (worldOpen(1) && Math.random() < dt * 22)
    P.push({
      x: rnd(540, 1040),
      y: rnd(80, 380),
      vx: rnd(-10, 10),
      vy: rnd(18, 34),
      l: rnd(2, 4),
      c: '#ffffff',
      s: rnd(1.2, 2.4),
      g: 0,
    });
  if (worldOpen(2) && Math.random() < dt * 14)
    P.push({
      x: rnd(1060, 1480),
      y: rnd(250, 700),
      vx: rnd(-6, 6),
      vy: rnd(-40, -20),
      l: rnd(1.5, 3),
      c: Math.random() < 0.5 ? '#ff8a3d' : '#ffd36b',
      s: rnd(1.5, 2.6),
      g: 0,
      glow: 1,
    });
  if (Math.random() < dt * 5)
    P.push({
      x: rnd(80, 1520),
      y: rnd(80, 950),
      vx: rnd(10, 22),
      vy: 0,
      l: 5,
      c: 'rgba(0,0,0,0)',
      s: 0,
      g: 0,
      cloud: rnd(60, 130),
    });
}
// a preview of the combat background of a level, for the level card
const MAPTHUMB = {};
function mapThumb(theme) {
  if (MAPTHUMB[theme]) return MAPTHUMB[theme];
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  try {
    PAINT[theme](cv.getContext('2d'), seeded(7));
  } catch (e) {}
  const sm = document.createElement('canvas');
  sm.width = 400;
  sm.height = 225;
  sm.getContext('2d').drawImage(cv, 0, 0, 400, 225);
  cvFree(cv);
  return (MAPTHUMB[theme] = sm);
}
// world names on ribbons, in the overview
function mapRibbon(c, x, y, s, col) {
  c.font = '900 30px "Cinzel Decorative", serif';
  const w = c.measureText(s).width + 60;
  c.save();
  c.translate(x, y);
  c.fillStyle = '#8a5a1a';
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo((k * w) / 2, -14);
    c.lineTo(k * (w / 2 + 26), -10);
    c.lineTo(k * (w / 2 + 16), 6);
    c.lineTo(k * (w / 2 + 26), 22);
    c.lineTo((k * w) / 2, 18);
    c.fill();
  }
  const g = c.createLinearGradient(0, -22, 0, 22);
  g.addColorStop(0, '#fff2cf');
  g.addColorStop(1, '#e2c07a');
  c.fillStyle = g;
  c.strokeStyle = '#5a3410';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-w / 2, -22);
  c.quadraticCurveTo(0, -30, w / 2, -22);
  c.lineTo(w / 2, 22);
  c.quadraticCurveTo(0, 14, -w / 2, 22);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = col;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = 4;
  c.strokeStyle = '#3a2410';
  c.strokeText(s, 0, -2);
  c.fillText(s, 0, -2);
  c.restore();
}

/* ----- carte du monde : le magicien se promène d'un niveau à l'autre ----- */
const MAP = {
  W: 1600,
  H: 1000,
  cv: null,
  c: null,
  raf: 0,
  last: 0,
  bg: null,
  bgKey: '',
  at: null,
  wiz: null,
  fog: [],
  rift: 0,
  riftAnim: 0,
  parts: [],
  hover: null,
  konami: 0,
  frog: null,
  bubble: null,
  t: 0,
  shake: 0,
  lift: null,
};
const MAPN = {
  home: [250, 800],
  l16: [185, 625],
  l1: [335, 830],
  l2: [430, 750],
  l3: [345, 640],
  l4: [480, 565],
  l5: [620, 650],
  l6: [690, 480],
  l7: [580, 365],
  l8: [700, 255],
  l9: [850, 320],
  l10: [955, 262],
  l11: [1080, 300],
  l12: [1190, 415],
  l13: [1090, 560],
  l14: [1260, 650],
  l15: [1410, 520],
};
const MAPORD = [
  'l16',
  'home',
  'l1',
  'l2',
  'l3',
  'l4',
  'l5',
  'l6',
  'l7',
  'l8',
  'l9',
  'l10',
  'l11',
  'l12',
  'l13',
  'l14',
  'l15',
];
const MAPREG = [
  { x: 420, y: 720, r: 330 },
  { x: 770, y: 300, r: 300 },
  { x: 1240, y: 470, r: 330 },
];
const MAPEGG = {
  frog: { x: 320, y: 505, r: 36, w: 0 },
  snowman: { x: 655, y: 172, r: 40, w: 1 },
  duck: { x: 1330, y: 690, r: 30, w: 2 },
  stones: { x: 380, y: 340, r: 44, w: 0 },
  treasure: { x: 790, y: 885, r: 26, w: 0 },
  star: { x: 985, y: 880, r: 38, w: 0 },
  nessie: { x: 870, y: 620, r: 70, w: 0 },
};
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
const mapLv = id => LEVELS.find(L => L.id === id);
const mapOpen = id => id === 'home' || (id === 'l16' ? lvUnlocked(15) : lvUnlocked(mapLv(id).i));
const worldOpen = wi => lvUnlocked(wi * 5);
function mapRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mapSeg(a, b) {
  // a curvy trail between two nodes; the control point bends alternately left and right
  const A = MAPN[a],
    B = MAPN[b],
    mx = (A[0] + B[0]) / 2,
    my = (A[1] + B[1]) / 2,
    dx = B[0] - A[0],
    dy = B[1] - A[1],
    L = Math.hypot(dx, dy) || 1,
    s = MAPORD.indexOf(a) % 2 ? 1 : -1;
  return { A, B, C: [mx - (dy / L) * L * 0.2 * s, my + (dx / L) * L * 0.2 * s], L: L * 1.08 };
}
const bez = (S, t) => [
  (1 - t) * (1 - t) * S.A[0] + 2 * (1 - t) * t * S.C[0] + t * t * S.B[0],
  (1 - t) * (1 - t) * S.A[1] + 2 * (1 - t) * t * S.C[1] + t * t * S.B[1],
];
/* ----- fond (dessiné une fois, puis redessiné quand quelque chose change) ----- */
function mapBuildBG() {
  const key = [worldOpen(1), worldOpen(2), ADV.hard && hardUnlocked()].join();
  if (MAP.bg && MAP.bgKey === key) return;
  MAP.bgKey = key;
  const ms = clamp(
    Math.round(
      ((Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1)) / MAP.W) * 10
    ) / 10,
    1.2,
    2.5
  ); // as sharp as the screen needs, no more
  const cv = MAP.bg || (MAP.bg = document.createElement('canvas'));
  cv.width = MAP.W * ms;
  cv.height = MAP.H * ms;
  const c = cv.getContext('2d'),
    R = mapRng(7);
  c.scale(ms, ms);
  // sea
  const sg = c.createLinearGradient(0, 0, 0, MAP.H);
  sg.addColorStop(0, '#0f3f6e');
  sg.addColorStop(1, '#0a2a50');
  c.fillStyle = sg;
  c.fillRect(0, 0, MAP.W, MAP.H);
  c.strokeStyle = 'rgba(160,220,255,.12)';
  c.lineWidth = 2;
  for (let i = 0; i < 90; i++) {
    const x = R() * MAP.W,
      y = R() * MAP.H;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 10, y - 6, x + 20, y);
    c.quadraticCurveTo(x + 30, y + 6, x + 40, y);
    c.stroke();
  }
  // island outline (a wobbly blob)
  const isl = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * TAU,
      rr = 1 + Math.sin(a * 5 + 1) * 0.06 + Math.sin(a * 11) * 0.03 + Math.sin(a * 3 + 2) * 0.05;
    isl.push([800 + Math.cos(a) * 740 * rr, 520 + Math.sin(a) * 440 * rr]);
  }
  MAP.isl = isl;
  const path = () => {
    c.beginPath();
    isl.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
  };
  c.save();
  c.translate(0, 18);
  path();
  c.fillStyle = '#2a3a2a';
  c.fill();
  c.restore();
  c.save();
  path();
  c.lineWidth = 46;
  c.strokeStyle = 'rgba(120,200,230,.35)';
  c.stroke();
  c.lineWidth = 22;
  c.strokeStyle = '#e8d29a';
  c.stroke();
  c.fillStyle = '#5e9a48';
  c.fill();
  c.restore();
  c.save();
  path();
  c.clip();
  // regions
  const blob = (x, y, r, col) => {
    const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  };
  blob(420, 720, 420, 'rgba(40,110,50,1)');
  blob(760, 280, 380, 'rgba(220,238,250,1)');
  blob(760, 250, 260, 'rgba(250,252,255,1)');
  blob(1260, 470, 400, 'rgba(70,40,40,1)');
  blob(1330, 360, 240, 'rgba(50,25,25,1)');
  // forest trees
  MAP.trees = [];
  for (let i = 0; i < 160; i++) {
    const a = R() * TAU,
      r = Math.sqrt(R()) * 330,
      x = 420 + Math.cos(a) * r * 1.1,
      y = 720 + Math.sin(a) * r * 0.8;
    if (
      Object.values(MAPN).some(n => Math.hypot(n[0] - x, n[1] - y) < 55) ||
      Math.hypot(x - 250, y - 790) < 85 ||
      Math.hypot(x - 300, y - 740) < 55 ||
      Math.hypot(x - 320, y - 505) < 50
    )
      continue;
    const tr = [x, y, 12 + R() * 14, R() < 0.5 ? '#2f7a34' : '#3d8f3a'];
    MAP.trees.push(tr);
    mapTree(c, tr);
  }
  for (let i = 0; i < 16; i++) {
    const x = 300 + R() * 300,
      y = 600 + R() * 250;
    c.fillStyle = '#e8e0d0';
    c.fillRect(x - 1.5, y - 6, 3, 6);
    c.fillStyle = R() < 0.5 ? '#e8453c' : '#b04dff';
    c.beginPath();
    c.arc(x, y - 6, 5, Math.PI, 0);
    c.fill();
  }
  // snowy mountains and pines (peaks stay on the island, drawn from back to front)
  const onIsl = (x, y) => {
    let ins = false;
    for (let i = 0, k = isl.length - 1; i < isl.length; k = i++) {
      const [xi, yi] = isl[i],
        [xk, yk] = isl[k];
      if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) ins = !ins;
    }
    return ins;
  };
  const mts = [];
  for (let i = 0; i < 30; i++) {
    const x = 560 + R() * 470,
      y = 150 + R() * 290;
    let h = 60 + R() * 90;
    while (h > 46 && !onIsl(x, y - h - 18)) h -= 8;
    const w = h * 0.9;
    if (!onIsl(x, y - h - 18) || !onIsl(x - w / 2, y) || !onIsl(x + w / 2, y)) continue;
    if (
      Object.values(MAPN).some(n => Math.hypot(n[0] - x, n[1] - (y - h * 0.4)) < 60) ||
      Math.hypot(x - 955, y - 190) < 85
    )
      continue;
    mts.push([x, y, h, w]);
  }
  mts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h, w] of mts) {
    c.fillStyle = '#8aa0bc';
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.lineTo(x, y - h);
    c.lineTo(x + w / 2, y);
    c.fill();
    c.fillStyle = '#6a80a0';
    c.beginPath();
    c.moveTo(x, y - h);
    c.lineTo(x + w / 2, y);
    c.lineTo(x + w * 0.1, y);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(x - w * 0.18, y - h * 0.64);
    c.lineTo(x, y - h);
    c.lineTo(x + w * 0.18, y - h * 0.64);
    c.lineTo(x + w * 0.06, y - h * 0.7);
    c.lineTo(x - w * 0.05, y - h * 0.6);
    c.fill();
  }
  for (let i = 0; i < 50; i++) {
    const x = 560 + R() * 470,
      y = 160 + R() * 330;
    if (Object.values(MAPN).some(n => Math.hypot(n[0] - x, n[1] - y) < 45)) continue;
    c.fillStyle = '#2a5a4a';
    c.beginPath();
    c.moveTo(x - 8, y);
    c.lineTo(x, y - 22);
    c.lineTo(x + 8, y);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(x - 4, y - 11);
    c.lineTo(x, y - 22);
    c.lineTo(x + 4, y - 11);
    c.fill();
  }
  // frozen lake
  c.fillStyle = '#bfe6f8';
  c.beginPath();
  c.ellipse(620, 420, 60, 26, -0.2, 0, TAU);
  c.fill();
  c.strokeStyle = '#fff';
  c.lineWidth = 2;
  c.stroke();
  // volcano: basalt, lava rivers, the cone
  for (let i = 0; i < 40; i++) {
    const x = 1040 + R() * 460,
      y = 260 + R() * 460;
    c.fillStyle = R() < 0.5 ? '#3a2424' : '#2a1a1a';
    c.beginPath();
    c.moveTo(x - 14, y);
    c.lineTo(x - 6, y - 16);
    c.lineTo(x + 10, y - 12);
    c.lineTo(x + 14, y);
    c.fill();
  }
  c.fillStyle = '#4a2a22';
  c.beginPath();
  c.moveTo(1205, 475);
  c.lineTo(1305, 335);
  c.lineTo(1355, 335);
  c.lineTo(1455, 475);
  c.fill();
  c.fillStyle = '#5a3426';
  c.beginPath();
  c.moveTo(1330, 335);
  c.lineTo(1355, 335);
  c.lineTo(1455, 475);
  c.lineTo(1385, 475);
  c.fill();
  c.fillStyle = '#2a1414';
  c.beginPath();
  c.ellipse(1330, 337, 27, 8, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#ff6a1a';
  c.beginPath();
  c.ellipse(1330, 338, 18, 4.5, 0, 0, TAU);
  c.fill();
  // home: the wizard's cottage and tower
  // the well (egg) in the forest
  const W0 = MAPEGG.frog;
  c.fillStyle = '#8a8a96';
  c.beginPath();
  c.ellipse(W0.x, W0.y, 26, 12, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#1a2a3a';
  c.beginPath();
  c.ellipse(W0.x, W0.y - 2, 18, 7, 0, 0, TAU);
  c.fill();
  c.strokeStyle = '#5a3a1a';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(W0.x - 22, W0.y);
  c.lineTo(W0.x - 22, W0.y - 36);
  c.lineTo(W0.x + 22, W0.y - 36);
  c.lineTo(W0.x + 22, W0.y);
  c.stroke();
  c.fillStyle = '#8a3a2a';
  c.beginPath();
  c.moveTo(W0.x - 30, W0.y - 34);
  c.lineTo(W0.x, W0.y - 52);
  c.lineTo(W0.x + 30, W0.y - 34);
  c.fill();
  mapLandmarks(c, R);
  c.restore();
  // trails between the nodes
  for (let i = 1; i < MAPORD.length; i++) {
    const a = MAPORD[i - 1],
      b = MAPORD[i];
    if (a === 'l16') continue;
    const S = mapSeg(a, b);
    c.strokeStyle = 'rgba(60,35,15,.55)';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(S.A[0], S.A[1]);
    c.quadraticCurveTo(S.C[0], S.C[1], S.B[0], S.B[1]);
    c.stroke();
    c.strokeStyle = '#e8d29a';
    c.lineWidth = 5;
    c.setLineDash([2, 12]);
    c.stroke();
    c.setLineDash([]);
  }
  // hard mode: everything turns blood red
  if (ADV.hard && hardUnlocked()) {
    c.fillStyle = 'rgba(120,0,0,.28)';
    c.fillRect(0, 0, MAP.W, MAP.H);
  }
  // compass rose
  c.save();
  c.translate(1480, 880);
  c.fillStyle = 'rgba(255,240,200,.85)';
  c.strokeStyle = 'rgba(60,35,15,.8)';
  c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.beginPath();
    c.moveTo(0, -50);
    c.lineTo(9, 0);
    c.lineTo(-9, 0);
    c.closePath();
    c.fill();
    c.stroke();
  }
  c.fillStyle = '#3a2410';
  c.font = '900 18px serif';
  c.textAlign = 'center';
  c.fillText('N', 0, -56);
  c.restore();
}

/* ----- brouillard ----- */
function mapFogPuffs(wi) {
  const R = mapRng(100 + wi),
    g = MAPREG[wi],
    out = [];
  for (let i = 0; i < 46; i++) {
    const a = R() * TAU,
      r = Math.sqrt(R()) * g.r;
    out.push({
      x: g.x + Math.cos(a) * r,
      y: g.y + Math.sin(a) * r * 0.85,
      r: 70 + R() * 80,
      ph: R() * 10,
      a,
    });
  }
  return out;
}
function mapInitFog() {
  ADV.fog = ADV.fog || [0];
  MAP.fog = [1, 2].map(wi => ({
    wi,
    puffs: mapFogPuffs(wi),
    lift: ADV.fog.includes(wi) ? 1 : 0,
    lifting: false,
  }));
}

/* ----- ouverture ----- */
function mapEnsure() {
  if (MAP.cv) return;
  const box = $('#worlds');
  const wrap = document.createElement('div');
  wrap.className = 'mapwrap';
  const cv = document.createElement('canvas');
  cv.className = 'mapcv';
  cv.setAttribute(
    'aria-label',
    'Carte du monde : clique sur un niveau pour y aller, ou utilise les flèches et Entrée'
  );
  cv.tabIndex = 0;
  const card = document.createElement('div');
  card.className = 'mapcard';
  card.id = 'mapcard';
  card.hidden = true;
  const eggs = document.createElement('div');
  eggs.className = 'mapeggs';
  eggs.id = 'mapeggs';
  const vb = document.createElement('button');
  vb.type = 'button';
  vb.className = 'mapview';
  vb.id = 'mapview';
  vb.addEventListener('click', () => mapToggle());
  const hint = document.createElement('div');
  hint.className = 'maphint';
  hint.innerHTML =
    '<kbd>←↑↓→</kbd> / <kbd>ZQSD</kbd> marcher · clic : aller · <kbd>M</kbd> carte · <kbd>Entrée</kbd> jouer';
  wrap.append(cv, card, eggs, $('#hardbtn'), vb, hint);
  box.replaceWith(wrap);
  wrap.id = 'worlds';
  MAP.cv = cv;
  MAP.c = cv.getContext('2d');
  cv.addEventListener('pointerdown', e => {
    if (MAP.suck) return;
    const p = mapPt(e);
    mapClick(p[0], p[1]);
  });
  cv.addEventListener('pointermove', e => {
    const p = mapPt(e);
    MAP.hover = mapHit(p[0], p[1]);
    cv.style.cursor = MAP.hover ? 'pointer' : 'default';
  });
  window.addEventListener('keydown', mapKey);
  window.addEventListener('keyup', e => {
    if (MAP.keys) delete MAP.keys[e.key.toLowerCase()];
  });
  window.addEventListener('blur', () => {
    MAP.keys = {};
  });
  cv.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      if (e.deltaY > 0 === (MAP.view === 'near')) mapToggle();
    },
    { passive: false }
  );
  new ResizeObserver(mapSize).observe(cv);
}
function mapPt(e) {
  // screen → map coordinates through the camera
  const r = MAP.cv.getBoundingClientRect(),
    k = MAP.cv.width / r.width,
    C = MAP.cam || { cx: MAP.W / 2, cy: MAP.H / 2, s: MAP.cv.width / MAP.W };
  return [
    ((e.clientX - r.left) * k - MAP.cv.width / 2) / C.s + C.cx,
    ((e.clientY - r.top) * k - MAP.cv.height / 2) / C.s + C.cy,
  ];
}
function mapToggle(v) {
  MAP.view = v || (MAP.view === 'near' ? 'far' : 'near');
  const mc = $('#mapcard');
  if (mc) mc.classList.toggle('far', MAP.view !== 'near');
  $('#mapview').textContent = MAP.view === 'near' ? '🗺️ Vue d’ensemble' : '🔍 Vue rapprochée';
  if (!v) mapSfx('arrive');
}
function mapSize() {
  const r = MAP.cv.getBoundingClientRect(),
    d = Math.min(2, window.devicePixelRatio || 1);
  MAP.cv.width = Math.max(10, r.width * d);
  MAP.cv.height = Math.max(10, r.height * d);
}
function renderLevels() {
  mapEnsure();
  $('#lvstars').textContent = '★ ' + totalStars() + ' / ' + MAINLV().length * 3;
  const hb = $('#hardbtn');
  hb.hidden = !hardUnlocked();
  hb.classList.toggle('on', !!ADV.hard);
  hb.textContent = ADV.hard ? '💀 Mode Difficile' : '🛡️ Mode Normal'; // only shown once hard mode is unlocked $('#scr-levels').classList.toggle('hardmode', !!ADV.hard && hardUnlocked());
  ADV.eggs = ADV.eggs || {};
  mapInitFog();
  MAP.rift = lvUnlocked(15) ? (ADV.fog.includes('rift') ? 1 : 0) : 0;
  MAP.riftAnim = 0;
  if (!MAP.at || !MAPN[MAP.at]) MAP.at = ADV.mapAt && MAPN[ADV.mapAt] ? ADV.mapAt : 'home';
  if (!mapOpen(MAP.at)) MAP.at = 'home';
  mapBuildBG();
  const fromLv = MAP.fromLevel;
  let p = MAPN[MAP.at];
  if (!MAP.fromLevel && ADV.mapPos && mapWalkable(ADV.mapPos[0], ADV.mapPos[1])) p = ADV.mapPos;
  MAP.fromLevel = false;
  MAP.wiz = { x: p[0], y: p[1], way: [], tx: null, dir: 1, walk: 0, moving: false };
  MAP.keys = {};
  MAP.near = null;
  mapToggle(MAP.view || 'near');
  if (ADV.eggs.frog) MAP.frog = { x: p[0] - 30, y: p[1] + 10, hop: 0 };
  // reveals first, then walk on to a fresh level
  MAP.lift = [];
  for (const f of MAP.fog) if (!f.lift && worldOpen(f.wi)) MAP.lift.push(f.wi);
  if (lvUnlocked(15) && !ADV.fog.includes('rift')) MAP.lift.push('rift');
  MAP.liftT = 0.6;
  MAP.autoWalk = MAP.autoNext ? 'next' : !ADV.mapPos;
  MAP.autoNext = false;
  mapSize();
  mapCard();
  mapEggs();
  if (!MAP.raf) {
    MAP.last = performance.now();
    MAP.raf = requestAnimationFrame(mapLoop);
  }
  setTimeout(() => MAP.cv.focus({ preventScroll: true }), 60);
}
function mapEggs() {
  const n = Object.keys(ADV.eggs || {}).filter(k => k !== 'konami' && k !== 'star').length,
    el = $('#mapeggs');
  el.hidden = !n;
  el.textContent = '🥚 Secrets trouvés : ' + n + ' / 6';
}

/* ----- déplacement ----- */
function mapWalkable(x, y) {
  // inside the island, and not inside a world still hidden by fog
  const P = MAP.isl;
  if (P) {
    let ins = false;
    for (let i = 0, k = P.length - 1; i < P.length; k = i++) {
      const [xi, yi] = P[i],
        [xk, yk] = P[k];
      if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) ins = !ins;
    }
    if (!ins) return false;
  }
  const N = MAPEGG.nessie;
  if (((x - N.x) / 74) ** 2 + ((y - N.y) / 34) ** 2 < 1) return false;
  if (MAP.rift >= 1 && Math.hypot(x - MAPN.l16[0], y - MAPN.l16[1]) > 60) {
    const RP = mapRiftPath().pts;
    for (const q of RP) if (Math.hypot(q[0] - x, q[1] - y) < 16) return false;
  }
  for (const wi of [1, 2])
    if (!worldOpen(wi)) {
      const g = MAPREG[wi];
      if (Math.hypot(x - g.x, (y - g.y) / 0.85) < g.r * 0.8) return false;
    }
  return true;
}
function mapNearest(x, y) {
  let b = null,
    bd = 1e9;
  for (const id of MAPORD) {
    if (!mapOpen(id) || (id === 'l16' && MAP.rift < 0.6)) continue;
    const p = MAPN[id],
      d = Math.hypot(p[0] - x, p[1] - y);
    if (d < bd) {
      bd = d;
      b = id;
    }
  }
  return [b, bd];
}
function mapWalkTo(id) {
  // walk along the trails: first to the closest open node, then from node to node
  const W = MAP.wiz;
  if (!mapOpen(id)) {
    mapSfx('locked');
    MAP.shake = 0.3;
    mapSay(MAPN[id], 'Pas encore…');
    return;
  }
  const [start] = mapNearest(W.x, W.y),
    way = [MAPN[start].slice()];
  const a = MAPORD.indexOf(start),
    b = MAPORD.indexOf(id),
    st = a < b ? 1 : -1;
  for (let i = a; i !== b; i += st) {
    const A = MAPORD[i],
      B = MAPORD[i + st],
      S = st > 0 ? mapSeg(A, B) : mapSeg(B, A);
    for (let k = 1; k <= 12; k++) way.push(bez(S, st > 0 ? k / 12 : 1 - k / 12));
  }
  W.way = way;
  W.tx = null;
}
function mapUp(dt) {
  const W = MAP.wiz;
  if (!W || MAP.suck) return;
  const K = MAP.keys || {},
    sp = 115;
  let vx = (K.arrowright || K.d ? 1 : 0) - (K.arrowleft || K.q || K.a ? 1 : 0),
    vy = (K.arrowdown || K.s ? 1 : 0) - (K.arrowup || K.z || K.w ? 1 : 0);
  if (vx || vy) {
    W.way = [];
    W.tx = null;
    const l = Math.hypot(vx, vy);
    vx = (vx / l) * sp;
    vy = (vy / l) * sp;
  } else {
    const tg = W.way.length ? W.way[0] : W.tx;
    if (tg) {
      const dx = tg[0] - W.x,
        dy = tg[1] - W.y,
        d = Math.hypot(dx, dy),
        v = W.way.length ? sp * 1.1 : sp;
      if (d < Math.max(4, v * dt)) {
        W.x = tg[0];
        W.y = tg[1];
        if (W.way.length) W.way.shift();
        else W.tx = null;
      } else {
        vx = (dx / d) * v;
        vy = (dy / d) * v;
      }
    }
  }
  W.moving = !!(vx || vy);
  if (W.moving) {
    const nx = W.x + vx * dt,
      ny = W.y + vy * dt,
      onTrail = W.way.length > 0;
    if (onTrail || mapWalkable(nx, ny)) {
      W.x = nx;
      W.y = ny;
    } else if (mapWalkable(nx, W.y)) W.x = nx;
    else if (mapWalkable(W.x, ny)) W.y = ny;
    else {
      W.tx = null;
      if (!(MAP.blockT > MAP.t)) {
        MAP.blockT = MAP.t + 2;
        const fogged = [1, 2].some(
          wi => !worldOpen(wi) && Math.hypot(nx - MAPREG[wi].x, ny - MAPREG[wi].y) < MAPREG[wi].r
        );
        mapSay(
          [W.x, W.y - 30],
          fogged
            ? 'Le brouillard est trop épais…'
            : MAP.rift >= 1 && mapRiftPath().pts.some(q => Math.hypot(q[0] - nx, q[1] - ny) < 22)
              ? 'Je ne vais pas sauter là-dedans !'
              : 'Je ne sais pas nager !'
        );
      }
    }
    if (Math.abs(vx) > 1) W.dir = vx > 0 ? 1 : -1;
    W.walk += dt * 11;
    if (Math.floor(W.walk / Math.PI) !== Math.floor((W.walk - dt * 11) / Math.PI)) mapSfx('step');
    if (MAP.t - (MAP.saveT || 0) > 1) {
      MAP.saveT = MAP.t;
      ADV.mapPos = [Math.round(W.x), Math.round(W.y)];
      store.set('sw_adv', ADV);
    }
  }
  // standing on a level: show its card
  const [id, d] = mapNearest(W.x, W.y),
    nb = BONUS.find(B => bonusOpen(B) && Math.hypot(B.pos[0] - W.x, B.pos[1] - W.y) < 40),
    near = !nb && d < 40 && mapLv(id) ? id : null,
    nbi = nb ? nb.id : null;
  if (near !== MAP.near || nbi !== MAP.nearB) {
    MAP.near = near;
    MAP.nearB = nbi;
    if (near) {
      MAP.at = near;
      ADV.mapAt = near;
    }
    if (near || nbi) mapSfx('arrive');
    mapCard();
  }
  if (MAP.frog) {
    const F = MAP.frog,
      tx = W.x - 34 * W.dir,
      ty = W.y + 12;
    F.hop += dt * 6;
    const dd = Math.hypot(tx - F.x, ty - F.y);
    if (dd > 4) {
      F.x += (tx - F.x) * Math.min(1, dt * 3);
      F.y += (ty - F.y) * Math.min(1, dt * 3);
    }
  }
}
function mapCard() {
  const el = $('#mapcard'),
    id = MAP.near,
    L = id && mapLv(id);
  if (MAP.nearB) return mapBonusCard(el);
  if (!L) {
    el.hidden = true;
    return;
  }
  const st = curStars()[L.id] || 0,
    Wd = WORLDS[L.world];
  const wr = WANDS.find(x => x.at === L.id);
  const rw = st
    ? ''
    : L.id === 'l16'
      ? ADV.hard
        ? '🌑 Le pouvoir du mage noir'
        : '📕 Le Codex Interdit + 💀 le mode Difficile'
      : wr
        ? '🎁 ' + wr.n
        : (UNLOCKS[L.id] || []).length
          ? '📜 ' + UNLOCKS[L.id].length + ' nouveaux dessins'
          : '';
  el.innerHTML = '';
  const h = document.createElement('div');
  h.className = 'mc-w';
  h.style.color = Wd.c;
  h.textContent =
    (Wd.bonus ? '✦ ' : '') + Wd.n.replace(' (stage bonus)', '') + (L.boss ? ' · Boss' : '');
  const n = document.createElement('b');
  n.textContent = L.name;
  const th = document.createElement('canvas');
  th.className = 'mc-th';
  th.width = 400;
  th.height = 170;
  const tc = th.getContext('2d');
  tc.drawImage(mapThumb(L.theme), 0, 40, 400, 170, 0, 0, 400, 170);
  const tg = tc.createLinearGradient(0, 80, 0, 170);
  tg.addColorStop(0, 'rgba(0,0,0,0)');
  tg.addColorStop(1, 'rgba(0,0,0,.55)');
  tc.fillStyle = tg;
  tc.fillRect(0, 0, 400, 170);
  tc.font = '900 22px Nunito, sans-serif';
  tc.fillStyle = '#fff';
  tc.textAlign = 'left';
  tc.fillText(
    (L.boss ? '☠ Boss · ' : '') +
      L.waves.length +
      ' vagues' +
      (ADV.hard && hardUnlocked() ? ' · 💀 Difficile' : ''),
    14,
    156
  );
  const s = document.createElement('div');
  s.className = 'mc-s';
  s.textContent = '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st);
  // the « Intouchable » badge: this level was finished without being hit once (in this mode)
  const NB = (ADV.hard && hardUnlocked() && !L.secret ? ADV.hnohit : ADV.nohit) || {};
  if (NB[L.id]) {
    const bd = document.createElement('span');
    bd.className = 'mc-nh';
    bd.textContent = '🛡️ Intouchable';
    bd.title = 'Fini sans être touché une seule fois';
    s.append(' ', bd);
  }
  // the « Sang-froid » badge: finished without the wand exploding
  const CB = (ADV.hard && hardUnlocked() && !L.secret ? ADV.hcool : ADV.cool) || {};
  if (CB[L.id]) {
    const bd = document.createElement('span');
    bd.className = 'mc-nh cool';
    bd.textContent = '❄️ Sang-froid';
    bd.title = 'Fini sans que la baguette explose une seule fois';
    s.append(' ', bd);
  }
  const r = document.createElement('small');
  r.textContent = rw ? 'Récompense : ' + rw : st ? 'Déjà gagné ! Rejoue pour faire mieux.' : '';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mbtn';
  b.textContent = (ADV.hard && hardUnlocked() ? '💀 ' : '') + 'Jouer ▶';
  b.addEventListener('click', () => mapPlay());
  el.append(th, h, n, s, r, b);
  el.hidden = false;
}
/* ----- l'étoile vide (v3.4) : elle se remplit avec les étoiles des niveaux, en mode normal et Difficile ----- */
function mapShrine(c, t) {
  const E = MAPEGG.star,
    x = E.x,
    y = E.y,
    have = shrineStars(),
    max = SHRINE_MAX(),
    k = Math.min(1, have / max),
    full = have >= max,
    a = E.anim || 0;
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.beginPath();
  c.ellipse(x, y + 4, 30, 9, 0, 0, TAU);
  c.fill();
  // marble pedestal
  const pg = c.createLinearGradient(x - 22, 0, x + 22, 0);
  pg.addColorStop(0, '#cfc8bd');
  pg.addColorStop(0.5, '#fbf8f2');
  pg.addColorStop(1, '#a8a094');
  c.fillStyle = pg;
  c.strokeStyle = '#6a6258';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(x - 24, y);
  c.lineTo(x + 24, y);
  c.lineTo(x + 20, y - 8);
  c.lineTo(x - 20, y - 8);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillRect(x - 12, y - 26, 24, 18);
  c.strokeRect(x - 12, y - 26, 24, 18);
  c.beginPath();
  c.moveTo(x - 18, y - 26);
  c.lineTo(x + 18, y - 26);
  c.lineTo(x + 15, y - 32);
  c.lineTo(x - 15, y - 32);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#c8a040';
  c.fillRect(x - 12, y - 19, 24, 2);
  // the star itself, floating above
  const sy = y - 62 + Math.sin(t * 1.6) * 3 - (a > 0 ? Math.sin((a / 1.2) * Math.PI) * 8 : 0),
    R = 24,
    star = new Path2D();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? R * 0.45 : R,
      an = -Math.PI / 2 + (i * Math.PI) / 5;
    i
      ? star.lineTo(x + Math.cos(an) * r, sy + Math.sin(an) * r)
      : star.moveTo(x + Math.cos(an) * r, sy + Math.sin(an) * r);
  }
  star.closePath();
  if (full) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, sy, 4, x, sy, 70 + 8 * Math.sin(t * 3));
    g.addColorStop(0, 'rgba(255,240,170,.9)');
    g.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, sy, 78, 0, TAU);
    c.fill();
    c.translate(x, sy);
    c.rotate(t * 0.3);
    for (let i = 0; i < 8; i++) {
      c.rotate(TAU / 8);
      c.fillStyle = 'rgba(255,240,190,.18)';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(90, -7);
      c.lineTo(90, 7);
      c.closePath();
      c.fill();
    }
    c.restore();
    if (Math.random() < 0.25)
      MAP.parts.push({
        x: x + rnd(-20, 20),
        y: sy + rnd(-10, 10),
        vx: rnd(-15, 15),
        vy: rnd(-50, -20),
        l: 1.2,
        c: '#fff3b0',
        s: 2.5,
        g: 0,
        glow: 1,
      });
  }
  c.fillStyle = 'rgba(20,24,50,.55)';
  c.fill(star);
  if (k > 0) {
    c.save();
    c.clip(star);
    const top = sy + R - 2 * R * k,
      fg = c.createLinearGradient(0, sy + R, 0, sy - R);
    fg.addColorStop(0, '#ffb020');
    fg.addColorStop(1, '#fff3a0');
    c.fillStyle = fg;
    c.fillRect(x - R, top, 2 * R, sy + R - top + 1);
    // a little wave on the surface of the starlight
    if (!full) {
      c.fillStyle = 'rgba(255,255,230,.7)';
      c.beginPath();
      for (let i = 0; i <= 12; i++) {
        const xx = x - R + (i * R) / 6,
          yy = top + Math.sin(t * 4 + i) * 1.5;
        i ? c.lineTo(xx, yy) : c.moveTo(xx, yy);
      }
      c.lineTo(x + R, top + 3);
      c.lineTo(x - R, top + 3);
      c.fill();
    }
    c.restore();
  }
  c.lineWidth = 2.5;
  c.strokeStyle = full ? '#fff6c0' : '#d8c890';
  c.stroke(star);
  // little counter under the star when the wizard is near
  const W = MAP.wiz;
  if (W && Math.hypot(W.x - x, W.y - y) < 160 && !full) {
    c.font = '900 13px Nunito, sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = 'rgba(20,10,40,.8)';
    const s = '★ ' + have + ' / ' + max;
    c.strokeText(s, x, y + 18);
    c.fillStyle = '#ffd76e';
    c.fillText(s, x, y + 18);
    c.textAlign = 'left';
  }
}
function mapShrineClick() {
  const E = MAPEGG.star,
    have = shrineStars(),
    max = SHRINE_MAX();
  E.anim = 1.2;
  E.n = (E.n || 0) + 1;
  if (have < max) {
    mapSfx('locked');
    const hard = hardUnlocked();
    mapSay(
      [E.x, E.y - 70],
      '★ ' +
        have +
        ' / ' +
        max +
        (E.n % 2
          ? hard
            ? ' · 3★ partout, normal ET Difficile'
            : ' · elle attend la lumière…'
          : ' · remplis-moi d’étoiles !')
    );
    for (let i = 0; i < 8; i++)
      MAP.parts.push({
        x: E.x + rnd(-14, 14),
        y: E.y - 62 + rnd(-14, 14),
        vx: rnd(-40, 40),
        vy: rnd(-80, -20),
        l: 0.8,
        c: '#ffd76e',
        s: 2.5,
        g: 0,
        glow: 1,
      });
    return;
  }
  // full: the path to the heavens opens
  MAP.keys = {};
  MAP.wiz.way = [];
  MAP.wiz.tx = null;
  MAP.view = 'near';
  MAP.ascend = { t: 0, sx: MAP.wiz.x, sy: MAP.wiz.y };
  mapSfx('magic');
  setTimeout(() => sfx('horn'), 600);
  mapSay([E.x, E.y - 80], 'L’étoile est pleine… un chemin s’ouvre vers les Cieux !');
}
// cinematic: a beam of light falls on the star, golden steps rise into the sky, the wizard climbs, everything turns white
function mapAscendFx(c, cv, dt) {
  const A = MAP.ascend,
    E = MAPEGG.star,
    C = MAP.cam,
    s = C.s;
  A.t += dt;
  const t = A.t,
    sc = (x, y) => [cv.width / 2 + (x - C.cx) * s, cv.height / 2 + (y - C.cy) * s];
  const base = sc(E.x, E.y - 60),
    steps = 14,
    stepUp = Math.min(steps, Math.max(0, (t - 1.2) * 6));
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'lighter';
  // the beam from the sky
  const bw = ((Math.min(1, t / 1) * 70 * s) / 3.4) * 3;
  const bg = c.createLinearGradient(base[0] - bw, 0, base[0] + bw, 0);
  bg.addColorStop(0, 'rgba(255,240,180,0)');
  bg.addColorStop(0.5, `rgba(255,250,220,${Math.min(0.8, t * 0.6)})`);
  bg.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = bg;
  c.fillRect(base[0] - bw, 0, bw * 2, base[1] + (40 * s) / 3);
  c.globalCompositeOperation = 'source-over';
  // steps of light spiralling up towards the top of the screen
  const stepPos = i => {
    const f = i / steps;
    return [base[0] + Math.sin(f * 5) * 60 * (1 - f) + f * 40, base[1] - 30 - f * (base[1] + 60)];
  };
  for (let i = 0; i < Math.floor(stepUp); i++) {
    const [x, y] = stepPos(i),
      w = 56 * (1 - (i / steps) * 0.6),
      h = 12 * (1 - (i / steps) * 0.5);
    c.fillStyle = 'rgba(160,110,30,.9)';
    c.fillRect(x - w / 2, y, w, h);
    const g = c.createLinearGradient(0, y - 4, 0, y + 4);
    g.addColorStop(0, '#fffbe0');
    g.addColorStop(1, '#ffd76e');
    c.fillStyle = g;
    c.fillRect(x - w / 2, y - 4, w, 6);
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = 'rgba(255,240,180,.25)';
    c.beginPath();
    c.ellipse(x, y, w * 0.8, h * 1.6, 0, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  // the wizard walks to the star, then climbs
  const W = MAP.wiz;
  if (t < 1.4) {
    W.x += (E.x - 30 - W.x) * Math.min(1, dt * 3);
    W.y += (E.y + 6 - W.y) * Math.min(1, dt * 3);
    W.moving = true;
    W.walk += dt * 10;
  } else if (t > 3.6) {
    const f = Math.min(steps - 1, (t - 3.6) * 4.5),
      i = Math.floor(f),
      [x, y] = stepPos(i);
    W.hide = true;
    W.moving = false;
    c.save();
    c.translate(x, y - 4);
    const z = 1 - (i / steps) * 0.6;
    c.scale(z * 1.6, z * 1.6);
    c.fillStyle = robeCol(WZ[0]);
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-10, 0);
    c.lineTo(-5, -22);
    c.lineTo(5, -22);
    c.lineTo(10, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ffdcb8';
    c.beginPath();
    c.arc(0, -27, 6, 0, TAU);
    c.fill();
    c.fillStyle = WZ[0].robe;
    c.beginPath();
    c.moveTo(-10, -31);
    c.lineTo(10, -31);
    c.lineTo(2, -55);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  // sparkles everywhere
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const f = (i * 0.137 + t * 0.25) % 1,
      x = base[0] + Math.sin(i * 7.1) * 140,
      y = base[1] - f * base[1];
    c.fillStyle = `rgba(255,245,200,${0.6 * Math.sin(f * Math.PI) * Math.min(1, t)})`;
    c.beginPath();
    c.arc(x, y, 2 + (i % 3), 0, TAU);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  // white fade and title
  const fade = clamp((t - 6) / 1.2, 0, 1);
  if (fade > 0) {
    c.fillStyle = `rgba(255,252,240,${fade})`;
    c.fillRect(0, 0, cv.width, cv.height);
  }
  if (t > 1.6 && t < 7.2) {
    const a = Math.min(1, (t - 1.6) * 1.5) * (t > 6.4 ? 1 - (t - 6.4) / 0.8 : 1);
    c.globalAlpha = Math.max(0, a);
    c.font = `900 ${Math.round(cv.width / 28)}px Nunito, sans-serif`;
    c.textAlign = 'center';
    c.lineWidth = 6;
    c.strokeStyle = 'rgba(80,50,10,.7)';
    c.strokeText('Le Chemin des Cieux', cv.width / 2, cv.height * 0.16);
    c.fillStyle = '#fff3b0';
    c.fillText('Le Chemin des Cieux', cv.width / 2, cv.height * 0.16);
    c.textAlign = 'left';
    c.globalAlpha = 1;
  }
  c.restore();
  if (t > 7.4 && !A.go) {
    A.go = 1;
    const i = LEVELS.findIndex(L => L.secret);
    MAP.ascend = null;
    MAP.wiz.hide = false;
    MAP.stop = true;
    MAP.keys = {};
    hideMenu();
    startLevel(i);
  }
}
function mapPlay() {
  const L = MAP.near && mapLv(MAP.near);
  if (!L) return;
  sfx('click');
  MAP.stop = true;
  MAP.keys = {};
  hideMenu();
  startLevel(L.i);
}
function mapHit(x, y) {
  {
    const B = mapBonusHit(x, y);
    if (B) return { bonus: B.id };
  }
  for (const k in MAPEGG) {
    const E = MAPEGG[k];
    if (E.w && !worldOpen(E.w)) continue;
    if (Math.hypot(E.x - x, E.y - y) < E.r) return { egg: k };
  }
  for (const id of MAPORD) {
    if (id === 'l16' && MAP.rift < 0.6) continue;
    const p = MAPN[id],
      wi = id === 'home' || id === 'l16' ? 0 : mapLv(id).world;
    if (!worldOpen(wi)) continue;
    if (Math.hypot(p[0] - x, p[1] - y) < (id === 'home' ? 60 : 34)) return { node: id };
  }
  return null;
}
function mapClick(x, y) {
  if ((MAP.lift && MAP.lift.length) || MAP.ascend) return;
  const h = mapHit(x, y);
  if (h && h.egg) return mapEgg(h.egg);
  if (h && h.bonus) {
    if (MAP.nearB === h.bonus && !MAP.wiz.way.length) return bonusStart(h.bonus);
    if (MAP.view === 'far') mapToggle('near');
    sfx('click');
    mapBonusWalk(BONUS.find(b => b.id === h.bonus));
    return;
  }
  if (h && h.node) {
    if (h.node === MAP.near && !MAP.wiz.way.length) return mapPlay();
    if (MAP.view === 'far') mapToggle('near');
    sfx('click');
    mapWalkTo(h.node);
    return;
  }
  // anywhere else: walk straight there (from the overview, it also zooms in)
  if (!mapWalkable(x, y)) {
    mapSfx('locked');
    return;
  }
  if (MAP.view === 'far') mapToggle('near');
  MAP.wiz.way = [];
  MAP.wiz.tx = [x, y];
  MAP.parts.push({ x, y, vx: 0, vy: 0, l: 0.5, c: 'rgba(255,215,110,.9)', s: 6, g: 0 });
}
function mapKey(e) {
  if ($('#scr-levels').hidden || menuEl.hidden || MAP.suck || MAP.ascend || BG_.on) return;
  // Konami code: a rainbow wizard
  const want = KONAMI[MAP.konami];
  if (e.key === want || e.key.toLowerCase() === want) {
    MAP.konami++;
    if (MAP.konami === KONAMI.length) {
      MAP.konami = 0;
      ADV.eggs.konami = 1;
      MAP.rainbow = !MAP.rainbow;
      store.set('sw_adv', ADV);
      mapSfx('magic');
      mapSay([MAP.wiz.x, MAP.wiz.y - 40], MAP.rainbow ? 'Arc-en-ciel !' : 'Normal…');
    }
  } else MAP.konami = e.key === KONAMI[0] ? 1 : 0;
  if (e.target instanceof HTMLButtonElement && (e.key === 'Enter' || e.key === ' ')) return;
  const k = e.key.toLowerCase();
  if (
    ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'z', 'q', 's', 'd', 'w', 'a'].includes(k)
  ) {
    e.preventDefault();
    MAP.keys[k] = 1;
    if (MAP.view === 'far') mapToggle('near');
  } else if (k === 'm') {
    e.preventDefault();
    mapToggle();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    if (MAP.nearB) bonusStart(MAP.nearB);
    else mapPlay();
  }
}
function mapSay(p, s) {
  MAP.bubble = { x: p[0], y: p[1] - 50, s, t: 2 };
}

/* ----- easter eggs ----- */
function mapEgg(k) {
  const E = MAPEGG[k];
  if (k === 'star') return mapShrineClick();
  E.n = (E.n || 0) + 1;
  E.anim = 1.2;
  if (k === 'frog') {
    if (MAP.frog) {
      mapSfx('croak');
      mapSay([MAP.frog.x, MAP.frog.y], ['Croâ !', 'Croâ croâ !', 'Bisou ?'][E.n % 3]);
      return;
    }
    mapSfx('splash');
    for (let i = 0; i < 6; i++)
      MAP.parts.push({
        x: E.x,
        y: E.y - 4,
        vx: rnd(-60, 60),
        vy: rnd(-160, -60),
        l: 0.6,
        c: '#9fd8ff',
        s: 3,
        g: 500,
      });
    if (E.n < 5) {
      mapSay(
        [E.x, E.y - 20],
        ['Plouf !', 'Il y a quelque chose au fond…', 'Ça bouge !', 'Encore une fois !'][E.n - 1]
      );
      return;
    }
    MAP.frog = { x: E.x, y: E.y - 10, hop: 0 };
    mapSfx('croak');
    mapSay([E.x, E.y - 30], 'Croâ ! Embrasse-moi, je suis un prince !');
  } else if (k === 'snowman') {
    mapSfx('boing');
    mapSay(
      [E.x, E.y - 70],
      ['Mon nez ! Où est mon nez ?!', 'Ma tête tourne…', 'Il fait froid, hein ?'][E.n % 3]
    );
    for (let i = 0; i < 12; i++)
      MAP.parts.push({
        x: E.x,
        y: E.y - 40,
        vx: rnd(-120, 120),
        vy: rnd(-200, -60),
        l: 0.9,
        c: '#ffffff',
        s: 3,
        g: 300,
      });
  } else if (k === 'stones') {
    mapSfx('magic');
    E.glow = 3;
    mapSay(
      [E.x, E.y - 50],
      ['Les pierres s’allument…', 'Un vieux cercle magique !', 'Les cousins étaient là ✦'][E.n % 3]
    );
    for (let i = 0; i < 30; i++)
      MAP.parts.push({
        x: E.x + rnd(-30, 30),
        y: E.y + rnd(-10, 10),
        vx: rnd(-20, 20),
        vy: rnd(-90, -30),
        l: 1.4,
        c: ['#ffd76e', '#c39bff', '#62f0dd'][i % 3],
        s: 2.5,
        g: 0,
        glow: 1,
      });
  } else if (k === 'treasure') {
    mapSfx('step');
    for (let i = 0; i < 8; i++)
      MAP.parts.push({
        x: E.x,
        y: E.y,
        vx: rnd(-90, 90),
        vy: rnd(-160, -60),
        l: 0.7,
        c: '#7a5a3a',
        s: 3,
        g: 500,
      });
    if (E.n < 3) {
      mapSay([E.x, E.y - 20], ['On creuse…', 'Encore un peu !'][E.n - 1]);
      return;
    }
    E.open = 1;
    mapSfx('magic');
    for (let i = 0; i < 24; i++)
      MAP.parts.push({
        x: E.x,
        y: E.y - 6,
        vx: rnd(-120, 120),
        vy: rnd(-260, -120),
        l: 1.1,
        c: '#ffd76e',
        s: 3.5,
        g: 600,
        glow: 1,
      });
    mapSay([E.x, E.y - 30], 'Un trésor… un gâteau au chocolat !');
  } else if (k === 'nessie') {
    if (!E.tm) E.tm = 0.001;
    mapSfx('splash');
    setTimeout(() => mapSfx('croak'), 300);
    mapSay([E.x, E.y - 70], ['Bloub ?', 'Chut, je n’existe pas.', 'Tu n’as rien vu !'][E.n % 3]);
  } else if (k === 'duck') {
    mapSfx('quack');
    mapSay([E.x, E.y - 30], ['Coin coin !', 'COIN !', 'Je suis le roi de la lave.'][E.n % 3]);
  }
  if (!ADV.eggs[k]) {
    ADV.eggs[k] = 1;
    store.set('sw_adv', ADV);
    setTimeout(() => {
      mapSfx('magic');
      mapEggs();
    }, 600);
  }
}

/* ----- boucle ----- */
function mapLoop(now) {
  let dt = Math.min(0.05, (now - MAP.last) / 1000);
  if (!(dt >= 0)) dt = 0.016;
  MAP.last = now;
  MAP.dt = dt;
  if (!isFinite(MAP.t)) MAP.t = 0;
  if (MAP.stop || $('#scr-levels').hidden || menuEl.hidden) {
    MAP.raf = 0;
    MAP.stop = false;
    return;
  }
  MAP.t += dt;
  MAP.shake = Math.max(0, MAP.shake - dt);
  // reveal queue: fog lifting, then the rift opening
  if (MAP.lift.length) {
    MAP.liftT -= dt;
    const k = MAP.lift[0];
    if (k === 'rift') {
      if (MAP.liftT <= 0 && !MAP.riftAnim) {
        MAP.riftAnim = 0.001;
        mapSfx('rift');
        mapSay(MAPN.l16, 'La terre se déchire…');
      }
      if (MAP.riftAnim) {
        MAP.riftAnim += dt / 3.2;
        MAP.rift = Math.min(1, MAP.riftAnim);
        MAP.shake = Math.max(MAP.shake, 0.4 * (1 - MAP.rift) + 0.1);
        if (MAP.riftAnim >= 1) {
          MAP.lift.shift();
          ADV.fog.push('rift');
          store.set('sw_adv', ADV);
          MAP.riftAnim = 0;
          MAP.liftT = 0.5;
        }
      }
    } else {
      const f = MAP.fog.find(o => o.wi === k);
      if (MAP.liftT <= 0) {
        if (!f.lifting) {
          f.lifting = true;
          mapSfx('fog');
          mapSay([MAPREG[k].x, MAPREG[k].y], 'Le brouillard se lève !');
        }
        f.lift = Math.min(1, f.lift + dt / 2.6);
        if (f.lift >= 1) {
          MAP.lift.shift();
          ADV.fog.push(k);
          store.set('sw_adv', ADV);
          MAP.liftT = 0.5;
        }
      }
    }
  } else if (MAP.autoWalk) {
    MAP.autoWalk = false;
    // after a win, walk on to the next level by itself
    const L = mapLv(MAP.at),
      nx = L && (L.id === 'l15' ? 'l16' : MAPORD[MAPORD.indexOf(MAP.at) + 1]);
    if (L && nx && mapOpen(nx) && (curStars()[L.id] || 0) > 0) setTimeout(() => mapWalkTo(nx), 350);
    else if (MAP.at === 'home' && !(curStars().l1 || 0)) setTimeout(() => mapWalkTo('l1'), 500);
  }
  mapUp(dt);
  mapWeather(dt);
  for (const p of MAP.parts) {
    p.l -= dt;
    p.vy += (p.g || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  MAP.parts = MAP.parts.filter(p => p.l > 0);
  if (MAP.bubble) {
    MAP.bubble.t -= dt;
    if (MAP.bubble.t <= 0) MAP.bubble = null;
  }
  for (const k in MAPEGG) MAPEGG[k].anim = Math.max(0, (MAPEGG[k].anim || 0) - dt);
  mapDraw();
  MAP.raf = requestAnimationFrame(mapLoop);
}
function mapDraw() {
  mapBuildBG();
  const c = MAP.c,
    cv = MAP.cv,
    t = MAP.t,
    W0 = MAP.wiz;
  // camera: close view follows the wizard, overview shows the whole island
  const fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
    dt = Math.min(0.05, MAP.dt || 0.016);
  MAP.zk = MAP.zk || 1;
  const view = MAP.lift && MAP.lift.length ? 'far' : MAP.view;
  MAP.zk += ((view === 'near' ? 3.4 : 1) - MAP.zk) * Math.min(1, dt * 6);
  const s = fit * MAP.zk,
    hw = cv.width / 2 / s,
    hh = cv.height / 2 / s;
  let tx = view === 'near' && W0 ? W0.x : MAP.W / 2,
    ty = view === 'near' && W0 ? W0.y - 30 : MAP.H / 2;
  if (!MAP.cam) MAP.cam = { cx: tx, cy: ty, s };
  const C = MAP.cam;
  C.cx += (tx - C.cx) * Math.min(1, dt * 7);
  C.cy += (ty - C.cy) * Math.min(1, dt * 7);
  C.s = s;
  C.cx = hw * 2 >= MAP.W ? MAP.W / 2 : clamp(C.cx, hw, MAP.W - hw);
  C.cy = hh * 2 >= MAP.H ? MAP.H / 2 : clamp(C.cy, hh, MAP.H - hh);
  c.setTransform(1, 0, 0, 1, 0, 0);
  const sea = c.createLinearGradient(0, 0, 0, cv.height);
  sea.addColorStop(0, '#0f3f6e');
  sea.addColorStop(1, '#0a2a50');
  c.fillStyle = sea;
  c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(s, 0, 0, s, cv.width / 2 - C.cx * s, cv.height / 2 - C.cy * s);
  if (MAP.shake > 0) c.translate(rnd(-1, 1) * 14 * MAP.shake, rnd(-1, 1) * 14 * MAP.shake);
  c.drawImage(MAP.bg, 0, 0, MAP.W, MAP.H);
  mapAnim(c, t);
  for (const p of MAP.parts)
    if (p.cloud) {
      c.globalAlpha = Math.min(1, p.l, 5 - p.l) * 0.16;
      c.fillStyle = '#001';
      c.beginPath();
      c.ellipse(p.x, p.y, p.cloud, p.cloud * 0.5, 0, 0, TAU);
      c.fill();
    }
  c.globalAlpha = 1;
  // living details: lava glow, smoke, the volcano's fire
  const lg = 0.5 + 0.5 * Math.sin(t * 2);
  c.save();
  c.globalCompositeOperation = 'lighter';
  const vg = c.createRadialGradient(1330, 335, 4, 1330, 335, 80 + 20 * lg);
  vg.addColorStop(0, 'rgba(255,160,60,.9)');
  vg.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = vg;
  c.beginPath();
  c.arc(1330, 335, 100, 0, TAU);
  c.fill();
  c.strokeStyle = `rgba(255,${(110 + 60 * lg) | 0},30,.85)`;
  c.lineWidth = 8;
  c.lineCap = 'round';
  for (const pts of [
    [
      [1320, 342],
      [1285, 420],
      [1310, 490],
      [1290, 560],
      [1330, 690],
    ],
    [
      [1342, 342],
      [1395, 405],
      [1440, 470],
    ],
  ]) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }
  c.restore();
  if (Math.random() < 0.3)
    MAP.parts.push({
      x: 1330 + rnd(-10, 10),
      y: 330,
      vx: rnd(-20, 20),
      vy: rnd(-60, -30),
      l: 2,
      c: 'rgba(90,80,90,.5)',
      s: rnd(6, 12),
      g: -5,
    });
  if (Math.random() < 0.15)
    MAP.parts.push({
      x: 240,
      y: 715,
      vx: rnd(5, 15),
      vy: -25,
      l: 2.4,
      c: 'rgba(230,230,240,.5)',
      s: rnd(4, 8),
      g: -3,
    });
  // the snowman and the rubber duck (easter eggs)
  if (worldOpen(1)) {
    const E = MAPEGG.snowman,
      a = E.anim || 0,
      hop = a > 0 ? Math.sin(((1.2 - a) / 1.2) * Math.PI) * 50 : 0;
    c.fillStyle = '#fff';
    c.strokeStyle = '#9ab';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(E.x, E.y, 20, 0, TAU);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(E.x, E.y - 26, 14, 0, TAU);
    c.fill();
    c.stroke();
    c.save();
    c.translate(E.x, E.y - 48 - hop);
    c.rotate(a * 12);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(0, 0, 11, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = '#222';
    c.beginPath();
    c.arc(-4, -2, 1.8, 0, TAU);
    c.arc(4, -2, 1.8, 0, TAU);
    c.fill();
    if (!a) {
      c.fillStyle = '#ff8a3d';
      c.beginPath();
      c.moveTo(0, 1);
      c.lineTo(12, 3);
      c.lineTo(0, 5);
      c.fill();
    }
    c.fillStyle = '#2a2a3a';
    c.fillRect(-9, -16, 18, 5);
    c.fillRect(-6, -26, 12, 11);
    c.restore();
    {
      const mx = E.x - 34,
        my = E.y + 26;
      c.fillStyle = '#8aa0bc';
      c.beginPath();
      c.moveTo(mx - 70, my);
      c.lineTo(mx, my - 120);
      c.lineTo(mx + 58, my);
      c.fill();
      c.fillStyle = '#6a80a0';
      c.beginPath();
      c.moveTo(mx, my - 120);
      c.lineTo(mx + 58, my);
      c.lineTo(mx + 8, my);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.moveTo(mx - 24, my - 80);
      c.lineTo(mx, my - 120);
      c.lineTo(mx + 20, my - 84);
      c.lineTo(mx + 6, my - 90);
      c.lineTo(mx - 8, my - 78);
      c.fill();
    }
  }
  if (worldOpen(2)) {
    const E = MAPEGG.duck,
      a = E.anim || 0,
      bx = E.x + Math.sin(t * 0.7) * 10 + (a > 0 ? Math.sin((1.2 - a) * 5) * 20 : 0),
      by = E.y + Math.sin(t * 2.4) * 2;
    c.fillStyle = `rgba(255,${(120 + 40 * lg) | 0},30,.9)`;
    c.beginPath();
    c.ellipse(E.x, E.y + 8, 40, 10, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd400';
    c.beginPath();
    c.ellipse(bx, by, 14, 9, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(bx + 9, by - 9, 7, 0, TAU);
    c.fill();
    c.fillStyle = '#ff8a00';
    c.beginPath();
    c.moveTo(bx + 15, by - 10);
    c.lineTo(bx + 22, by - 8);
    c.lineTo(bx + 15, by - 6);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.arc(bx + 11, by - 11, 1.5, 0, TAU);
    c.fill();
    if (ADV.eggs && ADV.eggs.duck) {
      c.fillStyle = '#ffd76e';
      c.beginPath();
      c.moveTo(bx + 3, by - 15);
      c.lineTo(bx + 5, by - 22);
      c.lineTo(bx + 8, by - 17);
      c.lineTo(bx + 11, by - 23);
      c.lineTo(bx + 14, by - 17);
      c.lineTo(bx + 15, by - 15);
      c.fill();
    }
  }
  // the rift at home (final level)
  if (MAP.rift > 0.6) {
    const S = mapSeg('l16', 'home');
    c.strokeStyle = 'rgba(176,77,255,.6)';
    c.lineWidth = 6;
    c.setLineDash([2, 12]);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(S.A[0], S.A[1]);
    c.quadraticCurveTo(S.C[0], S.C[1], S.B[0], S.B[1]);
    c.stroke();
    c.setLineDash([]);
  }
  if (MAP.rift > 0) mapRift(c, t);
  mapHome(c, t);
  // fog over the worlds that are still locked
  for (const f of MAP.fog) {
    if (f.lift >= 1) continue;
    const lk = f.lift,
      open = worldOpen(f.wi),
      g = MAPREG[f.wi];
    for (const p of f.puffs) {
      const ox = Math.cos(p.a) * lk * lk * 500,
        oy = Math.sin(p.a) * lk * lk * 300,
        dr = Math.sin(t * 0.3 + p.ph) * 14;
      const x = p.x + ox + dr,
        y = p.y + oy,
        r = p.r * (1 + lk * 0.5);
      const gg = c.createRadialGradient(x, y, r * 0.1, x, y, r);
      gg.addColorStop(0, `rgba(225,230,245,${0.92 * (1 - lk)})`);
      gg.addColorStop(1, 'rgba(225,230,245,0)');
      c.fillStyle = gg;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    if (!open && lk === 0) {
      c.fillStyle = 'rgba(70,70,100,.75)';
      c.font = '900 44px "Cinzel Decorative", serif';
      c.textAlign = 'center';
      c.fillText('? ? ?', g.x, g.y);
      c.font = '800 20px Nunito, sans-serif';
      c.fillText(f.wi === 1 ? 'Bats le Roi Gloubi' : 'Bats le Grand Yéti', g.x, g.y + 34);
    }
  }
  if (MAP.zk < 1.7) {
    c.globalAlpha = clamp((1.7 - MAP.zk) / 0.5, 0, 1);
    for (const [wi, rx, ry] of [
      [0, 250, 470],
      [1, 780, 62],
      [2, 1290, 140],
    ])
      if (!wi || (MAP.fog.find(o => o.wi === wi) || {}).lift >= 1)
        mapRibbon(c, rx, ry, WORLDS[wi].n, WORLDS[wi].c);
    c.globalAlpha = 1;
  }
  // nodes
  for (const id of MAPORD) {
    if (id === 'home') continue;
    if (id === 'l16' && MAP.rift < 0.6) continue;
    const L = mapLv(id),
      p = MAPN[id],
      wi = L.world;
    if (wi > 0 && wi < 3) {
      const f = MAP.fog.find(o => o.wi === wi);
      if (f && f.lift < 0.6) continue;
    }
    const open = mapOpen(id),
      st = curStars()[id] || 0,
      r = L.boss ? 32 : 24,
      here = MAP.near === id,
      hov = MAP.hover && MAP.hover.node === id;
    const bob = open && !st ? Math.sin(t * 4 + p[0]) * 3 : 0;
    c.save();
    c.translate(p[0], p[1] + bob);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(3, r * 0.7, r, r * 0.35, 0, 0, TAU);
    c.fill();
    const col = id === 'l16' ? '#b04dff' : WORLDS[wi].c;
    if (here || hov) {
      c.strokeStyle = `rgba(255,215,110,${0.6 + 0.4 * Math.sin(t * 6)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, r + 9, 0, TAU);
      c.stroke();
    }
    const ng = c.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
    ng.addColorStop(0, open ? '#fff8e0' : '#9a9aa8');
    ng.addColorStop(1, open ? col : '#55556a');
    c.fillStyle = ng;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    c.lineWidth = 4;
    c.strokeStyle = '#2a1a10';
    c.stroke();
    c.fillStyle = '#2a1a10';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (!open) {
      c.font = '900 20px sans-serif';
      c.fillText('🔒', 0, 1);
    } else if (L.boss) {
      c.font = '900 26px sans-serif';
      c.fillText(id === 'l16' ? '👁' : '☠', 0, 2);
    } else {
      c.font = '900 22px "Cinzel Decorative", serif';
      c.fillText(String((L.i % 5) + 1), 0, 2);
    }
    if (open && st)
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i < st ? '#ffd76e' : 'rgba(0,0,0,.45)';
        c.font = '900 16px sans-serif';
        c.fillText('★', (i - 1) * 15, r + 14);
      }
    if (open && !st) {
      c.fillStyle = '#ffd76e';
      c.font = '900 22px sans-serif';
      c.fillText('!', 0, -r - 14 + Math.sin(t * 6) * 3);
    }
    if (st) {
      const fx = r * 0.7,
        fy = -r * 0.7;
      c.strokeStyle = '#3a2410';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx, fy - 30);
      c.stroke();
      const wv = Math.sin(t * 5 + p[0]) * 3;
      c.fillStyle = st === 3 ? '#ffd76e' : '#e8e0d0';
      c.beginPath();
      c.moveTo(fx, fy - 30);
      c.quadraticCurveTo(fx + 10, fy - 30 + wv, fx + 20, fy - 26);
      c.lineTo(fx, fy - 18);
      c.closePath();
      c.fill();
      c.strokeStyle = '#3a2410';
      c.lineWidth = 1.5;
      c.stroke();
    }
    c.restore();
    if (hov && open) {
      c.font = '800 20px Nunito, sans-serif';
      c.textAlign = 'center';
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(0,0,0,.7)';
      c.strokeText(L.name, p[0], p[1] - r - 34);
      c.fillStyle = '#fff';
      c.fillText(L.name, p[0], p[1] - r - 34);
    }
  }
  // particles, frog, wizard
  for (const p of MAP.parts) {
    if (p.cloud) continue;
    c.globalAlpha = Math.max(0, Math.min(1, p.l));
    if (p.glow) {
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = p.c;
      c.globalAlpha *= 0.35;
      c.beginPath();
      c.arc(p.x, p.y, p.s * 3.5, 0, TAU);
      c.fill();
      c.globalAlpha = Math.max(0, Math.min(1, p.l));
      c.globalCompositeOperation = 'source-over';
    }
    c.fillStyle = p.c;
    c.beginPath();
    c.arc(p.x, p.y, p.s, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  if (MAP.frog) {
    const F = MAP.frog,
      h = Math.abs(Math.sin(F.hop)) * 8;
    c.fillStyle = '#3aa83a';
    c.beginPath();
    c.ellipse(F.x, F.y - h, 11, 8, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(F.x - 5, F.y - h - 7, 3.5, 0, TAU);
    c.arc(F.x + 5, F.y - h - 7, 3.5, 0, TAU);
    c.fill();
    c.fillStyle = '#111';
    c.beginPath();
    c.arc(F.x - 5, F.y - h - 7, 1.6, 0, TAU);
    c.arc(F.x + 5, F.y - h - 7, 1.6, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.moveTo(F.x - 6, F.y - h - 11);
    c.lineTo(F.x - 4, F.y - h - 17);
    c.lineTo(F.x, F.y - h - 13);
    c.lineTo(F.x + 4, F.y - h - 17);
    c.lineTo(F.x + 6, F.y - h - 11);
    c.fill();
  }
  mapBonusDraw(c, t);
  mapWizard(c, t);
  if (MAP.bubble) {
    const B = MAP.bubble;
    c.font = '800 20px Nunito, sans-serif';
    const w = c.measureText(B.s).width + 24,
      x = clamp(B.x - w / 2, 10, MAP.W - w - 10),
      y = B.y - 40;
    c.globalAlpha = Math.min(1, B.t * 3);
    c.fillStyle = '#fff8e8';
    c.strokeStyle = '#3a1a08';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(x, y, w, 34, 12);
    c.fill();
    c.stroke();
    c.fillStyle = '#3a1a08';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(B.s, x + w / 2, y + 17);
    c.globalAlpha = 1;
  }
  // where am I? a ring in the overview
  if (W0 && MAP.zk < 1.6) {
    const a = 0.5 + 0.5 * Math.sin(t * 5);
    c.strokeStyle = `rgba(255,215,110,${0.5 + 0.5 * a})`;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(W0.x, W0.y - 20, 34 + a * 8, 0, TAU);
    c.stroke();
    c.font = '900 20px Nunito, sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 5;
    c.strokeStyle = 'rgba(0,0,0,.7)';
    c.strokeText('Toi', W0.x, W0.y - 72);
    c.fillStyle = '#ffd76e';
    c.fillText('Toi', W0.x, W0.y - 72);
  }
  if (MAP.suck) mapSuck(c, cv, dt);
  if (MAP.ascend) mapAscendFx(c, cv, dt);
}
// Hard mode cinematic: a red vortex swallows every drawing and wand you won.
function mapSuckStart() {
  const syms = Object.keys(UNLOCKS)
    .filter(id => (ADV.stars[id] || 0) > 0)
    .flatMap(id => UNLOCKS[id])
    .filter(k => SYMS.some(q => q.k === k));
  const wands = WANDS.filter(w => w.at && (ADV.stars[w.at] || 0) > 0).map(w => w.id);
  const items = syms.map(k => ({ k })).concat(wands.map(id => ({ w: id })));
  items.forEach((o, i) => {
    const a = Math.random() * TAU;
    o.a = a;
    o.r = 0.3 + Math.random() * 0.3;
    o.d = 0.9 + (i / Math.max(1, items.length)) * 2.6 + Math.random() * 0.2;
    o.spin = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3);
  });
  MAP.suck = { t: 0, items, n: items.length };
  MAP.view = 'near';
  mapSfx('rift');
  setTimeout(() => sfx('evil'), 400);
}
function mapSuck(c, cv, dt) {
  const S = MAP.suck;
  if (!S) return;
  S.t += dt;
  const T = S.t,
    W1 = cv.width,
    H1 = cv.height,
    cx = W1 / 2,
    cy = H1 * 0.48,
    R = Math.min(W1, H1);
  const open = clamp(T / 0.8, 0, 1) * (1 - clamp((T - 4.6) / 0.6, 0, 1));
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = `rgba(20,0,6,${0.62 * open})`;
  c.fillRect(0, 0, W1, H1);
  // the vortex
  c.save();
  c.translate(cx, cy);
  for (let i = 0; i < 7; i++) {
    c.rotate(T * (1.4 + i * 0.2));
    c.strokeStyle = i % 2 ? `rgba(255,60,90,${0.55 * open})` : `rgba(120,0,40,${0.7 * open})`;
    c.lineWidth = R * 0.012 * (7 - i);
    c.beginPath();
    for (let a = 0; a < TAU * 1.6; a += 0.15) {
      const rr = R * 0.02 + a * R * 0.032 * open;
      a
        ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
        : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.stroke();
  }
  c.restore();
  const g = c.createRadialGradient(cx, cy, 2, cx, cy, R * 0.12 * open + 1);
  g.addColorStop(0, '#000');
  g.addColorStop(0.7, '#1a0008');
  g.addColorStop(1, 'rgba(255,40,80,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(cx, cy, R * 0.12 * open + 1, 0, TAU);
  c.fill();
  // drawings and wands spiral in
  let gone = 0;
  for (const o of S.items) {
    const k = clamp((T - o.d + 0.9) / 0.9, 0, 1);
    if (k >= 1) {
      if (!o.done) {
        o.done = true;
        sfx('pop');
        MAP.shake = Math.max(MAP.shake, 0.08);
      }
      gone++;
      continue;
    }
    const show = clamp((T - 0.3) / 0.6, 0, 1),
      e = k * k,
      a = o.a + e * o.spin,
      rr = R * o.r * (1 - e);
    const x = cx + Math.cos(a) * rr * 1.3,
      y = cy + Math.sin(a) * rr * 0.8,
      sc = (1 - e * 0.85) * R * 0.1;
    c.save();
    c.globalAlpha = show;
    c.translate(x, y);
    c.rotate(e * o.spin * 2);
    c.fillStyle = 'rgba(255,240,210,.92)';
    c.strokeStyle = '#7a0a2a';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, sc * 0.75, 0, TAU);
    c.fill();
    c.stroke();
    if (o.k) drawSym(c, o.k, sc, '#3a1a08');
    else {
      c.scale(sc / 32, sc / 32);
      c.rotate(-0.6);
      c.translate(-20, 0);
      paintWand(c, o.w, '#3a1a08', T, false);
    }
    c.restore();
  }
  // text
  const ta = clamp((T - 0.5) / 0.5, 0, 1) * (1 - clamp((T - 5) / 0.4, 0, 1));
  c.globalAlpha = ta;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineJoin = 'round';
  c.font = `900 ${(R * 0.06) | 0}px "Cinzel Decorative", serif`;
  c.lineWidth = R * 0.012;
  c.strokeStyle = '#2a0008';
  c.strokeText('Mode Difficile', cx, H1 * 0.14);
  c.fillStyle = '#ff5a6a';
  c.fillText('Mode Difficile', cx, H1 * 0.14);
  const sub =
    T < 3.9
      ? 'Le vortex aspire tes dessins et tes baguettes… (' + (S.n - gone) + ')'
      : 'Tout est à reconquérir !';
  c.font = `800 ${(R * 0.032) | 0}px Nunito, sans-serif`;
  c.lineWidth = R * 0.008;
  c.strokeText(sub, cx, H1 * 0.86);
  c.fillStyle = '#ffe0e0';
  c.fillText(sub, cx, H1 * 0.86);
  c.globalAlpha = 1;
  if (T > 4.4 && T - dt <= 4.4) {
    MAP.shake = 0.6;
    sfx('break');
  }
  if (T > 5.5) {
    MAP.suck = null;
    mapSay([MAP.wiz.x, MAP.wiz.y - 30], 'Tout est à reconquérir !');
  }
}
function mapHome(c, t) {
  // the wizard's cottage and tower, with the windmill in front: drawn every frame over the rift so they stay on the ground
  const hard = !!(ADV.hard && hardUnlocked()),
    key = hard ? 'h' : 'n';
  if (!MAP.homeSpr || MAP.homeSpr.key !== key) {
    const S = 4,
      cv = document.createElement('canvas');
    cv.width = 170 * S;
    cv.height = 170 * S;
    const h = cv.getContext('2d');
    h.scale(S, S);
    h.translate(-170, -660);
    (c => {
      // the wizard's cottage and tower, with the windmill in front (redrawn over the rift so it stays on the ground)
      const hx = 250,
        hy = 800;
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.beginPath();
      c.ellipse(hx, hy + 6, 70, 16, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#d8c8a8';
      c.fillRect(hx - 50, hy - 40, 60, 42);
      c.fillStyle = '#8a3a2a';
      c.beginPath();
      c.moveTo(hx - 58, hy - 38);
      c.lineTo(hx - 20, hy - 74);
      c.lineTo(hx + 18, hy - 38);
      c.fill();
      c.fillStyle = '#5a3a1a';
      c.fillRect(hx - 28, hy - 22, 14, 24);
      c.fillStyle = '#ffd76e';
      c.fillRect(hx - 6, hy - 30, 10, 10);
      c.fillStyle = '#b8b0c8';
      c.fillRect(hx + 14, hy - 86, 30, 88);
      c.fillStyle = '#5a3a9a';
      c.beginPath();
      c.moveTo(hx + 8, hy - 84);
      c.lineTo(hx + 29, hy - 132);
      c.lineTo(hx + 50, hy - 84);
      c.fill();
      c.fillStyle = '#ffd76e';
      c.beginPath();
      c.arc(hx + 29, hy - 60, 6, 0, TAU);
      c.fill();
      // the windmill stands in front of the tower
      mapShadow(c, 304, 793, 22, 5);
      c.fillStyle = '#e4d6b8';
      c.strokeStyle = '#7a5a3a';
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(288, 793);
      c.lineTo(296, 752);
      c.lineTo(312, 752);
      c.lineTo(320, 793);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#5a3a1a';
      c.beginPath();
      c.roundRect(299, 777, 10, 16, [5, 5, 0, 0]);
      c.fill();
      c.fillStyle = '#ffd76e';
      c.fillRect(301, 761, 6, 6);
      c.fillStyle = '#8a3a2a';
      c.beginPath();
      c.moveTo(291, 754);
      c.lineTo(304, 737);
      c.lineTo(317, 754);
      c.fill();
    })(h);
    if (hard) {
      h.globalCompositeOperation = 'source-atop';
      h.fillStyle = 'rgba(120,0,0,.28)';
      h.fillRect(0, 0, 2000, 2000);
    }
    MAP.homeSpr = { cv, key };
  }
  c.drawImage(MAP.homeSpr.cv, 170, 660, 170, 170);
  // windmill sails
  c.save();
  c.translate(304, 748);
  c.rotate(t * 1.2);
  c.fillStyle = hard ? '#c9a49a' : '#f0e6d0';
  c.strokeStyle = '#5a3a1a';
  c.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI / 2);
    c.fillRect(2, -3, 22, 6);
    c.strokeRect(2, -3, 22, 6);
  }
  c.restore();
}
function mapTree(c, [x, y, s, col]) {
  c.fillStyle = 'rgba(0,0,0,.25)';
  c.beginPath();
  c.ellipse(x + 4, y + 4, s * 0.8, s * 0.35, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#5a3a1a';
  c.fillRect(x - 2, y - 6, 4, 8);
  c.fillStyle = col;
  c.beginPath();
  c.arc(x, y - s * 0.7, s * 0.7, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.12)';
  c.beginPath();
  c.arc(x - s * 0.25, y - s * 0.9, s * 0.3, 0, TAU);
  c.fill();
}
function mapRiftPath() {
  // the rift follows the shape of the island: a crack running along the west coast, widest at the final level
  if (MAP.riftPts) return MAP.riftPts;
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = ((149 + (i / 40) * 56) * Math.PI) / 180,
      rr = 1 + Math.sin(a * 5 + 1) * 0.06 + Math.sin(a * 11) * 0.03 + Math.sin(a * 3 + 2) * 0.05;
    pts.push([
      800 + Math.cos(a) * 740 * rr * 0.86 + Math.sin(i * 1.7) * 6,
      520 + Math.sin(a) * 440 * rr * 0.86 + Math.cos(i * 2.3) * 5,
    ]);
  }
  // the widest point is where the level is
  let bi = 0,
    bd = 1e9;
  pts.forEach(([x, y], i) => {
    const d = Math.hypot(x - MAPN.l16[0], y - MAPN.l16[1]);
    if (d < bd) {
      bd = d;
      bi = i;
    }
  });
  MAP.riftPts = { pts, mid: bi };
  return MAP.riftPts;
}
function mapRift(c, t) {
  const { pts, mid } = mapRiftPath(),
    k = MAP.rift,
    done = (curStars().l16 || 0) > 0,
    n = pts.length - 1;
  // the crack opens from the level outward along the coast
  const reach = k * n,
    wid = i => {
      const d = Math.abs(i - mid),
        f = Math.max(0, 1 - d / Math.max(1, reach));
      return (
        (8 + 34 * Math.pow(f, 0.7)) *
        Math.min(1, k * 1.5) *
        (0.8 + 0.2 * Math.sin(i * 2.1)) *
        (d <= reach ? 1 : 0)
      );
    };
  const L = [],
    Rr = [];
  for (let i = 0; i <= n; i++) {
    const w = wid(i);
    if (w <= 0) continue;
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n, i + 1)],
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      dl = Math.hypot(dx, dy) || 1,
      nx = -dy / dl,
      ny = dx / dl,
      j = 1 + 0.35 * Math.sin(i * 3.7);
    L.push([pts[i][0] + nx * w * j, pts[i][1] + ny * w * j]);
    Rr.push([pts[i][0] - nx * w * (2 - j), pts[i][1] - ny * w * (2 - j)]);
  }
  if (L.length < 2) return;
  const poly = () => {
    c.beginPath();
    L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]);
    c.closePath();
  };
  const P = MAPN.l16;
  // glow around the crack
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(P[0], P[1], 4, P[0], P[1], 260 * k);
  g.addColorStop(
    0,
    done ? 'rgba(255,240,170,.45)' : `rgba(176,77,255,${0.5 + 0.15 * Math.sin(t * 3)})`
  );
  g.addColorStop(1, 'rgba(80,0,160,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(P[0], P[1], 260 * k, 0, TAU);
  c.fill();
  c.restore();
  // broken ground lip, then the abyss, then the inner light
  c.save();
  c.translate(0, 6);
  poly();
  c.fillStyle = 'rgba(40,20,10,.55)';
  c.fill();
  c.restore();
  poly();
  c.fillStyle = '#4a3020';
  c.fill();
  c.save();
  c.translate(0, 4);
  c.scale(1, 1);
  poly();
  c.restore();
  c.save();
  poly();
  c.clip();
  c.fillStyle = '#05000a';
  c.fillRect(0, 0, MAP.W, MAP.H);
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = done
    ? 'rgba(255,230,160,.7)'
    : `rgba(176,77,255,${0.55 + 0.25 * Math.sin(t * 2.5)})`;
  c.lineWidth = 10;
  c.lineJoin = 'round';
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y + 6) : c.moveTo(x, y + 6)));
  c.stroke();
  c.lineWidth = 3;
  c.strokeStyle = done ? '#fff6d0' : '#ff6fd8';
  c.stroke();
  if (done)
    for (let i = 0; i <= n; i += 2) {
      c.fillStyle = '#fff3b0';
      c.beginPath();
      c.arc(pts[i][0] + Math.sin(t + i) * 4, pts[i][1] + 4, 2, 0, TAU);
      c.fill();
    }
  else
    for (let i = 3; i <= n - 3; i += 5) {
      const o = Math.max(0, Math.sin(t * 0.9 + i));
      if (wid(i) < 12) continue;
      c.fillStyle = '#f2e6d0';
      c.beginPath();
      c.ellipse(pts[i][0], pts[i][1] + 2, 8, 6 * o, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#ff3b6b';
      c.beginPath();
      c.arc(pts[i][0], pts[i][1] + 2, 3 * o, 0, TAU);
      c.fill();
    }
  c.restore();
  poly();
  c.strokeStyle = '#2a1408';
  c.lineWidth = 3;
  c.stroke();
  // rocks falling off the edges
  c.fillStyle = '#6a5040';
  for (let i = 0; i < L.length; i += 3) {
    c.beginPath();
    c.arc(L[i][0], L[i][1], 3 + (i % 3), 0, TAU);
    c.fill();
  }
  // tentacles crawling out all along the crack
  if (!done)
    for (let s = 0; s < 7; s++) {
      const i = Math.round(mid + (s - 3) * 5);
      if (i < 1 || i > n - 1 || wid(i) < 10) continue;
      const bx = pts[i][0],
        by = pts[i][1],
        Ln = (70 + (s % 3) * 35) * clamp(k * 1.6 - 0.4, 0, 1) * (s === 3 ? 1.5 : 1);
      if (Ln < 4) continue;
      const dirx = s < 3 ? 0.5 : s > 3 ? -0.2 : 0.2;
      c.strokeStyle = '#1a0630';
      c.lineWidth = s === 3 ? 22 : 14;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(bx, by);
      for (let j = 1; j <= 10; j++) {
        const f = j / 10;
        c.lineTo(bx + (Math.sin(t * 2 + s * 1.3 + f * 4) * 24 + dirx * 60) * f, by - Ln * f);
      }
      c.stroke();
      c.strokeStyle = '#6a2aaa';
      c.lineWidth = s === 3 ? 9 : 6;
      c.stroke();
      c.fillStyle = '#e0c2ff';
      for (let j = 2; j < 9; j += 2) {
        const f = j / 10;
        c.beginPath();
        c.arc(
          bx + (Math.sin(t * 2 + s * 1.3 + f * 4) * 24 + dirx * 60) * f + 4,
          by - Ln * f,
          2.5 * (1 - f) + 1,
          0,
          TAU
        );
        c.fill();
      }
    }
  // trees standing on the edges are drawn over the crack, so it reads as a hole in the ground
  const crack = [...L, ...Rr.slice().reverse()],
    inCrack = (x, y) => {
      let ins = false;
      for (let i = 0, q = crack.length - 1; i < crack.length; q = i++) {
        const [xi, yi] = crack[i],
          [xq, yq] = crack[q];
        if (yi > y !== yq > y && x < ((xq - xi) * (y - yi)) / (yq - yi) + xi) ins = !ins;
      }
      return ins;
    };
  if (MAP.trees)
    for (const tr of MAP.trees) {
      const [x, y, sz] = tr;
      if (x > 760 || inCrack(x, y) || inCrack(x, y + 3)) continue;
      let near = false;
      for (let i = 0; i < crack.length && !near; i++)
        near = Math.hypot(crack[i][0] - x, crack[i][1] - (y - sz * 0.7)) < sz * 1.5 + 14;
      if (near) {
        mapTree(c, tr);
        if (ADV.hard && hardUnlocked()) {
          c.fillStyle = 'rgba(120,0,0,.28)';
          c.fillRect(x - 2, y - 6, 4, 8);
          c.beginPath();
          c.arc(x, y - sz * 0.7, sz * 0.7, 0, TAU);
          c.fill();
        }
      }
    }
  if (Math.random() < 0.5 * k) {
    const i = (Math.random() * n) | 0;
    if (wid(i) > 0)
      MAP.parts.push({
        x: pts[i][0] + rnd(-10, 10),
        y: pts[i][1],
        vx: rnd(-10, 10),
        vy: rnd(-50, -20),
        l: 1.6,
        c: done ? '#fff3b0' : '#c39bff',
        s: rnd(2, 4),
        g: 0,
        glow: 1,
      });
  }
}
function mapWizard(c, t) {
  const W = MAP.wiz;
  if (!W || W.hide) return;
  const walking = W.moving,
    bob = walking ? Math.abs(Math.sin(W.walk)) * 6 : Math.sin(t * 2) * 1.5,
    rob = MAP.rainbow ? `hsl(${(t * 120) % 360},90%,60%)` : robeCol(WZ[0]);
  const ws = 1.6 / (1 + (MAP.zk - 1) * 0.45);
  c.save();
  c.translate(W.x, W.y - 8);
  c.scale(W.dir * ws, ws);
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.beginPath();
  c.ellipse(0, 6, 16, 5, 0, 0, TAU);
  c.fill();
  c.translate(0, -bob);
  if (walking) {
    c.strokeStyle = '#2a1a10';
    c.lineWidth = 4;
    c.lineCap = 'round';
    const s = Math.sin(W.walk) * 5;
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(-4 + s, 6);
    c.moveTo(4, 0);
    c.lineTo(4 - s, 6);
    c.stroke();
  }
  c.fillStyle = rob;
  c.strokeStyle = '#1a0a2a';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-14, 2);
  c.lineTo(-7, -28);
  c.lineTo(7, -28);
  c.lineTo(14, 2);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffd76e';
  c.beginPath();
  c.arc(-3, -12, 2, 0, TAU);
  c.arc(5, -6, 1.6, 0, TAU);
  c.fill();
  c.fillStyle = '#ffdcb8';
  c.beginPath();
  c.arc(0, -33, 8, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = '#f4f4f8';
  c.beginPath();
  c.moveTo(-6, -31);
  c.quadraticCurveTo(0, -14, 6, -31);
  c.fill();
  c.fillStyle = '#222';
  c.beginPath();
  c.arc(3, -35, 1.4, 0, TAU);
  c.fill();
  const sway = Math.sin(t * 3) * 0.15 + (walking ? Math.sin(W.walk) * 0.1 : 0);
  c.save();
  c.translate(0, -39);
  c.rotate(-sway);
  c.fillStyle = rob;
  c.beginPath();
  c.moveTo(-13, 2);
  c.lineTo(13, 2);
  c.lineTo(3, -30);
  c.lineTo(-2, -24);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffd76e';
  c.font = '10px sans-serif';
  c.textAlign = 'center';
  c.fillText('★', 0, -6);
  c.restore();
  c.strokeStyle = '#7a4a1a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(10, -18);
  c.lineTo(22, -30);
  c.stroke();
  c.fillStyle = MAP.rainbow ? '#fff' : '#c39bff';
  c.beginPath();
  c.arc(22, -30, 3 + Math.sin(t * 5), 0, TAU);
  c.fill();
  c.restore();
  if (MAP.rainbow && Math.random() < 0.5)
    MAP.parts.push({
      x: W.x + rnd(-12, 12),
      y: W.y - rnd(10, 60),
      vx: 0,
      vy: -30,
      l: 0.8,
      c: `hsl(${(t * 300) % 360},90%,65%)`,
      s: 3,
      g: 0,
    });
  if (ADV.halo) {
    const ws = 1.6 / (1 + (MAP.zk - 1) * 0.45);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(t * 3)})`;
    c.lineWidth = 3 * ws;
    c.beginPath();
    c.ellipse(W.x, W.y - 8 - 82 * ws, 12 * ws, 3.5 * ws, 0, 0, TAU);
    c.stroke();
    c.restore();
  }
}

/* ----- reliques : baguettes, Codex Interdit et mode Difficile (chacun sa cérémonie) ----- */
const RL = { q: [], cur: null, cv: null, c: null, raf: 0, parts: [], last: 0, done: null };
function relicPlay(list, done) {
  // list: tokens 'wand:id', 'codex:', 'hard:'; done() runs when every relic has been taken
  RL.q = list.slice();
  RL.done = done;
  if (!RL.cv) {
    const d = document.createElement('div');
    d.id = 'relic';
    d.hidden = true;
    const cv = document.createElement('canvas');
    d.append(cv);
    document.body.append(d);
    RL.el = d;
    RL.cv = cv;
    RL.c = cv.getContext('2d');
    const click = e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect(),
        s = RL.S || 1;
      relicClick((e.clientX - r.left) / s, (e.clientY - r.top) / s);
    };
    cv.addEventListener('pointerdown', click);
    window.addEventListener('keydown', e => {
      if (!RL.el.hidden && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        const R = RL.cur;
        if (!R) return;
        const tg = relicTargets(R)[0];
        if (tg) relicClick(tg.x, tg.y);
      }
    });
    window.addEventListener('resize', relicSize);
  }
  relicNext();
}
function relicSize() {
  if (!RL.cv) return;
  const d = window.devicePixelRatio || 1,
    w = window.innerWidth,
    h = window.innerHeight;
  RL.cv.width = w * d;
  RL.cv.height = h * d;
  RL.cv.style.width = w + 'px';
  RL.cv.style.height = h + 'px';
  // the scene is drawn in a 1000 x 700 box, scaled to fit
  RL.S = Math.min(w / 1000, h / 700);
  RL.ox = (w / RL.S - 1000) / 2;
  RL.oy = (h / RL.S - 700) / 2;
  RL.d = d;
}
function relicNext() {
  const k = RL.q.shift();
  if (!k) {
    RL.el.hidden = true;
    cancelAnimationFrame(RL.raf);
    RL.raf = 0;
    RL.cur = null;
    if (RL.done) RL.done();
    return;
  }
  const kind = k.startsWith('wand:')
    ? 'wand'
    : k.startsWith('syms:')
      ? 'syms'
      : k === 'codex:'
        ? 'codex'
        : k === 'dark:'
          ? 'dark'
          : k === 'halo:'
            ? 'halo'
            : 'hard';
  const R = {
    kind,
    t: 0,
    st: 0,
    hits: 0,
    wd: kind === 'wand' ? WANDM[k.slice(5)] : null,
    flash: 0,
    shake: 0,
    k: 0,
  };
  if (kind === 'syms') {
    R.syms = k.slice(5).split(',');
    R.ic = R.syms.map(s => icon(s, 128, false));
  }
  if (kind === 'codex')
    R.locks = [
      [-150, -120],
      [150, -120],
      [-150, 120],
      [150, 120],
    ].map(([x, y], i) => ({ x: 500 + x, y: 330 + y, ph: i, broken: 0 }));
  if (kind === 'hard') {
    R.cracks = [];
    let tries = 0;
    while (R.cracks.length < 3 && tries++ < 50) {
      const a = rnd(0, TAU),
        r = rnd(40, 115),
        x = 500 + Math.cos(a) * r,
        y = 380 + Math.sin(a) * r;
      if (R.cracks.every(c => Math.hypot(c.x - x, c.y - y) > 80))
        R.cracks.push({ x, y, a, done: 0, seed: Math.random() * 99 });
    }
  }
  RL.cur = R;
  RL.parts = [];
  RL.el.hidden = false;
  relicSize();
  if (!RL.raf) {
    RL.last = performance.now();
    RL.raf = requestAnimationFrame(relicLoop);
  }
  sfx(kind === 'hard' || kind === 'dark' ? 'evil' : 'page');
  if (kind === 'hard' || kind === 'dark') dvSfx('drone');
}
function relicTargets(R) {
  // clickable spots for the current stage (used by Enter for keyboard players)
  if (R.kind === 'wand') return [{ x: 500, y: R.st < 2 ? 470 : 230, r: R.st < 2 ? 120 : 160 }];
  if (R.kind === 'syms') return [{ x: 500, y: 330, r: R.st < 2 ? 70 : 300 }];
  if (R.kind === 'dark' || R.kind === 'halo')
    return [{ x: 500, y: R.st < 2 ? 330 : 360, r: R.st < 2 ? 130 : 300 }];
  if (R.kind === 'codex') {
    const l = R.locks.filter(o => !o.broken);
    return l.length ? l.map(o => ({ x: o.x, y: o.y, r: 44 })) : [{ x: 500, y: 360, r: 260 }];
  }
  const c = R.cracks.filter(o => !o.done);
  return c.length ? c.map(o => ({ x: o.x, y: o.y, r: 40 })) : [{ x: 500, y: 380, r: 260 }];
}
function rlBurst(x, y, col, n, sp, o) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      v = rnd(0.3, 1) * sp;
    RL.parts.push(
      Object.assign(
        {
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          l: rnd(0.5, 1.2),
          ml: 1.2,
          s: rnd(2, 5),
          c: col,
          g: 300,
        },
        o || {}
      )
    );
  }
}
function relicClick(px, py) {
  const R = RL.cur;
  if (!R || R.t < 0.6) return;
  const x = px - RL.ox,
    y = py - RL.oy,
    hit = relicTargets(R).find(t => Math.hypot(t.x - x, t.y - y) < t.r);
  if (R.kind === 'syms') {
    if (R.st === 0 && hit) {
      R.hits = (R.hits || 0) + 1;
      R.shake = 0.3;
      sfx('break');
      rlBurst(500, 330, '#c0242a', 22, 300, { g: 900 });
      if (R.hits >= 2) {
        R.st = 1;
        R.t2 = 0;
        R.flash = 0.7;
        sfx('page');
        setTimeout(() => sfx('lvl'), 400);
        rlBurst(500, 330, '#ffd76e', 40, 420);
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else if (R.kind === 'wand') {
    if (R.st === 0 && hit) {
      R.hits++;
      R.shake = 0.35;
      sfx('coin');
      rlBurst(500, 450, '#ffd76e', 14, 260);
      if (R.hits >= 3) {
        R.st = 1;
        R.t2 = 0;
        sfx('break');
        dvSfx('reflect');
        R.flash = 1;
        rlBurst(500, 440, '#fff3b0', 60, 520);
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else if (R.kind === 'halo') {
    if (R.st === 0 && hit) {
      R.st = 1;
      R.t2 = 0;
      R.flash = 1;
      sfx('win');
      rlBurst(500, 330, '#fff3b0', 90, 640);
      rlBurst(500, 330, '#ffd76e', 40, 400);
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else if (R.kind === 'dark') {
    if (R.st === 0 && hit) {
      R.hits++;
      R.shake = 0.4;
      dvSfx('crack');
      rlBurst(500, 330, '#b04dff', 26, 320);
      rlBurst(500, 330, '#1a0630', 14, 260, { g: 600 });
      if (R.hits >= 3) {
        R.st = 1;
        R.t2 = 0;
        R.flash = 1;
        dvSfx('shatter');
        setTimeout(() => {
          dvSfx('roar');
          sfx('evil');
        }, 250);
        rlBurst(500, 330, '#e0c2ff', 90, 640);
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else if (R.kind === 'codex') {
    if (R.st === 0) {
      const l = R.locks.find(o => !o.broken && Math.hypot(o.x - x, o.y - y) < 50);
      if (l) {
        l.broken = 1;
        R.shake = 0.4;
        dvSfx('crack');
        rlBurst(l.x, l.y, '#cfd6e6', 26, 340, { g: 900 });
        rlBurst(l.x, l.y, '#b04dff', 12, 200);
        if (R.locks.every(o => o.broken)) {
          R.st = 1;
          R.t2 = 0;
          R.flash = 1;
          dvSfx('roar');
          rlBurst(500, 360, '#e0c2ff', 80, 600);
        }
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else {
    if (R.st === 0) {
      const c = R.cracks.find(o => !o.done && Math.hypot(o.x - x, o.y - y) < 48);
      if (c) {
        c.done = 1;
        R.shake = 0.5;
        dvSfx('crack');
        rlBurst(c.x, c.y, '#ff3b3b', 24, 300);
        if (R.cracks.every(o => o.done)) {
          R.st = 1;
          R.t2 = 0;
          R.flash = 1;
          dvSfx('shatter');
          setTimeout(() => dvSfx('roar'), 250);
        }
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  }
}
function relicLoop(now) {
  const dt = Math.min(0.05, (now - RL.last) / 1000);
  RL.last = now;
  RL.dt = dt;
  const R = RL.cur;
  if (!R) {
    RL.raf = 0;
    return;
  }
  R.t += dt;
  R.t2 = (R.t2 || 0) + dt;
  R.flash = Math.max(0, R.flash - dt * 1.5);
  R.shake = Math.max(0, R.shake - dt);
  if (R.st === 1 && R.t2 > 1.4) {
    R.st = 2;
    R.t2 = 0;
  }
  if (R.st === 3 && R.t2 > 0.9) {
    relicNext();
    if (RL.cur !== R) {
      if (RL.raf) RL.raf = requestAnimationFrame(relicLoop);
      return;
    }
  }
  for (const p of RL.parts) {
    p.l -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.99;
  }
  RL.parts = RL.parts.filter(p => p.l > 0);
  relicDraw(R);
  RL.raf = requestAnimationFrame(relicLoop);
}
function rlText(c, s, x, y, size, col, font) {
  c.font = font || '900 ' + size + 'px "Cinzel Decorative", serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = Math.max(4, size / 5);
  c.strokeStyle = 'rgba(0,0,0,.75)';
  c.strokeText(s, x, y);
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function rlWrap(c, s, x, y, maxW, lh, size, col) {
  c.font = '700 ' + size + 'px Nunito, sans-serif';
  const words = s.split(' ');
  let line = '',
    yy = y;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (c.measureText(t).width > maxW && line) {
      rlText(c, line, x, yy, size, col, c.font);
      line = w;
      yy += lh;
    } else line = t;
  }
  if (line) rlText(c, line, x, yy, size, col, '700 ' + size + 'px Nunito, sans-serif');
}
function relicDraw(R) {
  const c = RL.c,
    d = RL.d,
    S = RL.S,
    t = R.t;
  c.setTransform(d, 0, 0, d, 0, 0);
  const w = RL.cv.width / d,
    h = RL.cv.height / d;
  const bgc =
    R.kind === 'syms'
      ? ['#3a2a14', '#0a0604']
      : R.kind === 'hard'
        ? ['#2a0006', '#050002']
        : R.kind === 'dark'
          ? ['#1a0630', '#030008']
          : R.kind === 'halo'
            ? ['#6a5aa8', '#1a1440']
            : R.kind === 'codex'
              ? ['#2a0a48', '#050010']
              : ['#3a2a10', '#08060a'];
  const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, bgc[0]);
  g.addColorStop(1, bgc[1]);
  c.globalAlpha = Math.min(1, t * 3);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  c.setTransform(d * S, 0, 0, d * S, d * S * RL.ox, d * S * RL.oy);
  if (R.shake > 0) c.translate(rnd(-1, 1) * 10 * R.shake, rnd(-1, 1) * 10 * R.shake);
  // god rays behind the relic once it is free
  if (R.st >= 1) {
    const k = Math.min(1, R.t2 * (R.st === 1 ? 1 : 9));
    c.save();
    c.translate(500, R.kind === 'wand' ? 330 : 360);
    c.rotate(t * 0.15);
    c.globalCompositeOperation = 'lighter';
    const rc =
      R.kind === 'hard'
        ? 'rgba(255,40,40,'
        : R.kind === 'codex' || R.kind === 'dark'
          ? 'rgba(176,77,255,'
          : 'rgba(255,220,120,';
    for (let i = 0; i < 14; i++) {
      c.rotate(TAU / 14);
      c.fillStyle = rc + 0.12 * k + ')';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(600, -40);
      c.lineTo(600, 40);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  if (R.kind === 'syms') drawRelicScroll(c, R);
  else if (R.kind === 'wand') drawRelicWand(c, R);
  else if (R.kind === 'codex') drawRelicCodex(c, R);
  else if (R.kind === 'halo') drawRelicHalo(c, R);
  else if (R.kind === 'dark') drawRelicDark(c, R);
  else drawRelicHard(c, R);
  for (const p of RL.parts) {
    c.globalAlpha = Math.max(0, p.l / p.ml);
    c.fillStyle = p.c;
    c.beginPath();
    c.arc(p.x, p.y, p.s, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // pulsing hint rings on what to click
  if (R.st === 0 && t > 0.8)
    for (const tg of relicTargets(R)) {
      if (R.kind === 'wand' || R.kind === 'syms' || R.kind === 'dark' || R.kind === 'halo') break;
      c.strokeStyle = `rgba(255,215,110,${0.5 + 0.4 * Math.sin(t * 6)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(tg.x, tg.y, tg.r * (0.9 + 0.1 * Math.sin(t * 6)), 0, TAU);
      c.stroke();
    }
  const hint =
    R.st === 0
      ? R.kind === 'syms'
        ? 'Brise le sceau de cire !'
        : R.kind === 'wand'
          ? 'Clique 3 fois sur le coffre !'
          : R.kind === 'codex'
            ? 'Brise les 4 cadenas !'
            : R.kind === 'halo'
              ? 'Attrape l’auréole !'
              : R.kind === 'dark'
                ? 'Clique 3 fois sur l’orbe des ténèbres !'
                : 'Clique sur les fissures du sceau !'
      : R.st === 2
        ? R.kind === 'wand'
          ? 'Clique pour prendre la baguette'
          : 'Clique pour continuer'
        : '';
  if (hint && t > 0.8)
    rlText(
      c,
      hint,
      500,
      668,
      24,
      `rgba(255,240,200,${0.7 + 0.3 * Math.sin(t * 4)})`,
      '800 24px Nunito, sans-serif'
    );
  if (R.flash > 0) {
    c.setTransform(d, 0, 0, d, 0, 0);
    c.fillStyle = `rgba(255,255,255,${R.flash * 0.8})`;
    c.fillRect(0, 0, w, h);
  }
}
function drawRelicScroll(c, R) {
  // a sealed magic scroll: break the wax seal, it unrolls and the new drawings appear in glowing ink
  const t = R.t,
    open = R.st === 0 ? 0 : Math.min(1, R.t2 / 1.1 + (R.st > 1 ? 1 : 0)),
    e = 1 - Math.pow(1 - open, 3),
    n = R.syms.length;
  rlText(
    c,
    R.st >= 1 ? (n > 1 ? 'Nouveaux dessins !' : 'Nouveau dessin !') : 'Un parchemin magique…',
    500,
    70,
    40,
    '#ffe9b0'
  );
  const fl = Math.sin(t * 1.6) * 6,
    cy = 330 + fl,
    halfW = 40 + 330 * e,
    H = 260;
  c.save();
  // magic glow
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(500, cy, 10, 500, cy, 320);
  g.addColorStop(0, `rgba(255,220,140,${0.25 + 0.15 * Math.sin(t * 3)})`);
  g.addColorStop(1, 'rgba(255,180,60,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(500, cy, 320, 0, TAU);
  c.fill();
  c.globalCompositeOperation = 'source-over';
  // paper
  const pg = c.createLinearGradient(0, cy - H / 2, 0, cy + H / 2);
  pg.addColorStop(0, '#fff4d6');
  pg.addColorStop(1, '#e9cf92');
  c.fillStyle = pg;
  c.strokeStyle = '#8a5a1a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(500 - halfW, cy - H / 2);
  for (let i = 0; i <= 10; i++)
    c.lineTo(500 - halfW + (2 * halfW * i) / 10, cy - H / 2 + Math.sin(i * 1.7) * 3);
  c.lineTo(500 + halfW, cy + H / 2);
  for (let i = 10; i >= 0; i--)
    c.lineTo(500 - halfW + (2 * halfW * i) / 10, cy + H / 2 + Math.sin(i * 2.3) * 3);
  c.closePath();
  c.fill();
  c.stroke();
  // the drawings, revealed in glowing ink from the middle out
  if (e > 0.15) {
    c.save();
    c.beginPath();
    c.rect(500 - halfW + 20, cy - H / 2, 2 * halfW - 40, H);
    c.clip();
    const sp = Math.min(200, 600 / n);
    R.syms.forEach((k, i) => {
      const x = 500 + (i - (n - 1) / 2) * sp,
        ap = clamp((e - 0.3 - i * 0.12) / 0.4, 0, 1);
      if (ap <= 0) return;
      const ic = R.ic[i];
      c.save();
      c.globalAlpha = ap;
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = `rgba(255,200,90,${0.35 * ap})`;
      c.beginPath();
      c.arc(x, cy - 30, 70, 0, TAU);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      const s = 0.6 + 0.4 * ap;
      c.drawImage(ic, x - 60 * s, cy - 30 - 60 * s, 120 * s, 120 * s);
      c.font = '900 22px "Cinzel Decorative", serif';
      c.textAlign = 'center';
      c.fillStyle = '#5a3410';
      c.fillText(symName(k, false), x, cy + 68);
      c.restore();
      if (ap < 1 && Math.random() < 0.5)
        RL.parts.push({
          x: x + rnd(-50, 50),
          y: cy - 30 + rnd(-50, 50),
          vx: rnd(-30, 30),
          vy: rnd(-60, -20),
          l: 0.7,
          ml: 0.7,
          s: rnd(2, 4),
          c: '#ffd76e',
          g: 0,
        });
    });
    c.restore();
  }
  // the two rods
  for (const s of [-1, 1]) {
    const x = 500 + s * halfW;
    c.fillStyle = '#7a4a1a';
    c.strokeStyle = '#3a2410';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(x - 14, cy - H / 2 - 22, 28, H + 44, 12);
    c.fill();
    c.stroke();
    c.fillStyle = '#c99a3a';
    for (const yy of [cy - H / 2 - 30, cy + H / 2 + 18]) {
      c.beginPath();
      c.roundRect(x - 18, yy, 36, 14, 6);
      c.fill();
      c.stroke();
    }
  }
  // ribbon and wax seal (before it breaks)
  if (R.st === 0) {
    c.fillStyle = '#b0242a';
    c.fillRect(470, cy - H / 2 - 10, 60, H + 20);
    const sx = 500,
      sy = cy,
      wob = Math.sin(t * 5) * 0.06;
    c.save();
    c.translate(sx, sy);
    c.rotate(wob);
    c.fillStyle = '#c0242a';
    c.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU,
        r = i % 2 ? 44 : 50;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.fillStyle = '#8a141a';
    c.beginPath();
    c.arc(0, 0, 34, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd76e';
    c.font = '900 34px serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('✦', 0, 2);
    if (R.hits) {
      c.strokeStyle = '#2a0606';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-30, -8);
      c.lineTo(-6, 4);
      c.lineTo(10, -14);
      c.lineTo(32, 6);
      c.stroke();
    }
    c.restore();
  }
  c.restore();
  if (R.st >= 2)
    rlText(
      c,
      n > 1
        ? 'Ils sont dans ton grimoire, onglet Dessins.'
        : 'Il est dans ton grimoire, onglet Dessins.',
      500,
      600,
      22,
      '#fff1d6',
      '800 22px Nunito, sans-serif'
    );
}
function drawRelicWand(c, R) {
  const t = R.t,
    fall = Math.min(1, t / 0.7),
    by = R.st === 0 ? -200 + 670 * (1 - Math.pow(1 - fall, 2)) + (fall >= 1 ? 0 : 0) : 470;
  const bounce = t > 0.7 && t < 1 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * -18 : 0;
  rlText(c, R.st >= 1 ? R.wd.n : 'Un coffre au trésor !', 500, 70, R.st >= 1 ? 40 : 34, '#ffd76e');
  // chest
  c.save();
  c.translate(500, by + bounce);
  if (R.st === 0 && t > 0.8) {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(255,210,120,${0.15 + 0.1 * Math.sin(t * 5)})`;
    c.beginPath();
    c.ellipse(0, -40, 160, 110, 0, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.fillStyle = '#6b3a12';
  c.strokeStyle = '#2a1206';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(-110, -70, 220, 110, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#c99a3a';
  for (const x of [-80, 72]) c.fillRect(x, -70, 10, 110);
  c.fillRect(-110, -10, 220, 9);
  const lid = R.st >= 1 ? Math.min(1, R.t2 * 3 + (R.st > 1 ? 1 : 0)) : 0;
  if (R.st >= 1) R.lidT = (R.lidT || 0) + (RL.dt || 0.016);
  const lt = R.lidT || 0;
  c.save();
  c.translate(0, -70);
  if (lt > 0) {
    c.translate(150 * lt, -420 * lt + 900 * lt * lt);
    c.rotate(-lt * 7);
    c.globalAlpha = clamp(1.8 - lt, 0, 1);
  }
  if (lt < 1.8) {
    c.translate(-110, 0);
    c.fillStyle = '#7a4416';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(220, 0);
    c.quadraticCurveTo(220, -70, 110, -70);
    c.quadraticCurveTo(0, -70, 0, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#c99a3a';
    c.fillRect(30, -62, 10, 62);
    c.fillRect(182, -62, 10, 62);
  }
  c.restore();
  if (lid < 0.3) {
    c.fillStyle = '#ffd76e';
    c.strokeStyle = '#2a1206';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(-16, -82, 32, 36, 6);
    c.fill();
    c.stroke();
    c.fillStyle = '#2a1206';
    c.fillRect(-3, -72, 6, 14);
  }
  if (lid > 0) {
    c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(0, -70, 5, 0, -70, 200);
    lg.addColorStop(0, 'rgba(255,240,170,.55)');
    lg.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = lg;
    c.beginPath();
    c.arc(0, -70, 200, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  // the wand rises out of the chest, spins, then flies to your wizard
  if (R.st >= 1) {
    const k = R.st === 1 ? Math.min(1, R.t2 / 1.2) : 1,
      e = 1 - Math.pow(1 - k, 3);
    let x = 500,
      y = 400 - 210 * e,
      rot = R.st === 1 ? (1 - e) * 8 : Math.sin(t * 2) * 0.15 - Math.PI / 4,
      sc = 2.6 + 0.8 * e;
    if (R.st === 3) {
      const f = Math.min(1, R.t2 / 0.8);
      x += -420 * f * f;
      y += -260 * f;
      sc *= 1 - 0.7 * f;
      rot += f * 6;
    }
    c.save();
    c.translate(x, y + Math.sin(t * 2.5) * 6);
    c.rotate(rot);
    c.scale(sc, sc);
    c.translate(-30, 0);
    paintWand(c, R.wd.id, '#c39bff', t, false);
    c.restore();
    if (Math.random() < 0.5)
      RL.parts.push({
        x: x + rnd(-60, 60),
        y: y + rnd(-60, 60),
        vx: 0,
        vy: -40,
        l: 0.8,
        ml: 0.8,
        s: rnd(2, 4),
        c: '#fff3b0',
        g: 0,
      });
    if (R.st >= 2) {
      rlWrap(c, R.wd.d, 500, 560, 760, 30, 22, '#fff1d6');
      rlText(
        c,
        '+' + R.wd.mana + ' de magie pour ton cercle',
        500,
        620,
        26,
        '#9fe3ff',
        '900 26px Nunito, sans-serif'
      );
    }
  }
}
function drawRelicCodex(c, R) {
  const t = R.t,
    open = R.st >= 1 ? Math.min(1, R.t2 / 1 + (R.st > 1 ? 1 : 0)) : 0,
    fl = Math.sin(t * 1.6) * 8;
  rlText(
    c,
    R.st >= 1 ? 'Le Codex Interdit' : 'Un livre enchaîné…',
    500,
    70,
    40,
    R.st >= 1 ? '#e0c2ff' : '#cdb2f0'
  );
  c.save();
  c.translate(500, 330 + fl);
  // purple flames around the book
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + t * 0.6,
      r = 180 + Math.sin(t * 3 + i) * 14;
    const fg = c.createRadialGradient(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.8,
      2,
      Math.cos(a) * r,
      Math.sin(a) * r * 0.8,
      50
    );
    fg.addColorStop(0, `rgba(176,77,255,${0.25 + open * 0.3})`);
    fg.addColorStop(1, 'rgba(80,0,160,0)');
    c.fillStyle = fg;
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r * 0.8, 50, 0, TAU);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  if (open < 0.5) {
    // closed book
    c.fillStyle = '#3a1260';
    c.strokeStyle = '#12031f';
    c.lineWidth = 6;
    c.beginPath();
    c.roundRect(-140, -180, 280, 360, 14);
    c.fill();
    c.stroke();
    c.fillStyle = '#c99a3a';
    for (const [x, y] of [
      [-140, -180],
      [110, -180],
      [-140, 150],
      [110, 150],
    ]) {
      c.beginPath();
      c.roundRect(x, y, 30, 30, 6);
      c.fill();
    }
    c.strokeStyle = '#c99a3a';
    c.lineWidth = 3;
    c.strokeRect(-115, -155, 230, 310);
    // the eye on the cover opens as locks break
    const n = R.locks.filter(o => o.broken).length,
      eo = 0.15 + 0.85 * (n / 4) * (0.7 + 0.3 * Math.abs(Math.sin(t * 1.3)));
    c.save();
    c.scale(1, eo);
    c.fillStyle = '#f2e6d0';
    c.beginPath();
    c.ellipse(0, 0, 70, 40, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ff3b6b';
    c.beginPath();
    c.arc(Math.sin(t) * 12, 0, 24, 0, TAU);
    c.fill();
    c.fillStyle = '#05000a';
    c.beginPath();
    c.ellipse(Math.sin(t) * 12, 0, 5, 20, 0, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = '#e0c2ff';
    c.font = '900 22px serif';
    c.textAlign = 'center';
    for (let i = 0; i < 6; i++) c.fillText(CX_GLYPH[(i * 5) % CX_GLYPH.length], -90 + i * 36, 125);
    // chains in an X with padlocks
    c.restore();
    c.save();
    c.translate(0, fl);
    for (const [a, b] of [
      [0, 3],
      [1, 2],
    ]) {
      const A = R.locks[a],
        B = R.locks[b];
      for (let i = 0; i <= 14; i++) {
        const f = i / 14,
          x = A.x + (B.x - A.x) * f,
          y = A.y + (B.y - A.y) * f;
        const cut = (A.broken && f < 0.5) || (B.broken && f >= 0.5);
        if (cut) continue;
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(B.y - A.y, B.x - A.x) + (i % 2 ? Math.PI / 2 : 0));
        c.strokeStyle = '#9aa3b5';
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(0, 0, 13, 7, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
    }
    for (const l of R.locks) {
      if (l.broken) continue;
      c.save();
      c.translate(l.x, l.y + Math.sin(t * 3 + l.ph) * 3);
      c.strokeStyle = '#6a7385';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, -16, 14, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#cfd6e6';
      c.strokeStyle = '#3a4255';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(-20, -16, 40, 34, 6);
      c.fill();
      c.stroke();
      c.fillStyle = '#3a4255';
      c.beginPath();
      c.arc(0, -2, 5, 0, TAU);
      c.fill();
      c.fillRect(-2, 0, 4, 10);
      c.restore();
    }
    c.restore();
    return;
  }
  // open book: two pages with runes flying out
  const sp = Math.min(1, (open - 0.5) * 2);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.fillStyle = '#f2e6d0';
    c.strokeStyle = '#3a1260';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -170);
    c.quadraticCurveTo(130 * sp, -200, 250 * sp, -170);
    c.lineTo(250 * sp, 170);
    c.quadraticCurveTo(130 * sp, 140, 0, 170);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(90,26,138,.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(30 * sp, -120 + i * 28);
      c.lineTo(220 * sp, -120 + i * 28 + 6);
      c.stroke();
    }
    c.restore();
  }
  c.fillStyle = '#5a1a8a';
  c.font = '900 30px serif';
  c.textAlign = 'center';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.8,
      r = 120 + 200 * sp + Math.sin(t * 2 + i) * 10;
    c.fillStyle = i % 3 ? '#e0c2ff' : '#ffd76e';
    c.fillText(CX_GLYPH[(i * 7) % CX_GLYPH.length], Math.cos(a) * r, Math.sin(a) * r * 0.7);
  }
  c.restore();
  if (R.st >= 2) {
    rlWrap(
      c,
      'Écris des règles (QUAND, TANT QUE, ET, OU, NON…) pour contrôler chacune de tes boules.',
      500,
      575,
      800,
      30,
      22,
      '#f0e6ff'
    );
    rlText(
      c,
      'Ouvre ton grimoire : onglet 📕 Codex',
      500,
      638,
      24,
      '#ffd76e',
      '900 24px Nunito, sans-serif'
    );
  }
}
function drawRelicDark(c, R) {
  // an orb of darkness: crack it three times, it bursts and the black mage rises from the purple flames
  const t = R.t,
    brk = R.st >= 1 ? Math.min(1, R.t2 / 0.9 + (R.st > 1 ? 1 : 0)) : 0,
    e = 1 - Math.pow(1 - brk, 3);
  rlText(
    c,
    R.st >= 1 ? 'POUVOIR DU MAGE NOIR' : 'Une orbe de ténèbres…',
    500,
    70,
    R.st >= 1 ? 44 : 34,
    R.st >= 1 ? '#d9a6ff' : '#b89ad8'
  );
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(500, 330, 20, 500, 330, 330);
  g.addColorStop(0, `rgba(176,77,255,${0.35 + 0.15 * Math.sin(t * 3) + e * 0.3})`);
  g.addColorStop(1, 'rgba(60,0,120,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(500, 330, 330, 0, TAU);
  c.fill();
  c.restore();
  // swirling purple flames around
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + t * 0.6,
      r = 170 + Math.sin(t * 2 + i) * 14,
      x = 500 + Math.cos(a) * r,
      y = 330 + Math.sin(a) * r * 0.75,
      h = 26 + 14 * Math.sin(t * 7 + i * 1.7);
    c.fillStyle = i % 2 ? 'rgba(176,77,255,.75)' : 'rgba(90,20,160,.8)';
    c.beginPath();
    c.moveTo(x - 10, y);
    c.quadraticCurveTo(x - 6, y - h * 0.6, x, y - h);
    c.quadraticCurveTo(x + 6, y - h * 0.6, x + 10, y);
    c.fill();
  }
  // the black mage rising
  if (e > 0) {
    c.save();
    c.translate(500, 440 - e * 20);
    const s = 0.5 + e * 0.6;
    c.scale(s, s);
    c.globalAlpha = Math.min(1, e * 1.4);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(0, 6, 60, 12, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#1a0a2a';
    c.strokeStyle = '#b04dff';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(-58, 0);
    c.lineTo(-26, -120);
    c.lineTo(26, -120);
    c.lineTo(58, 0);
    c.closePath();
    c.fill();
    c.stroke();
    for (const [x, y] of [
      [-20, -60],
      [16, -34],
      [-6, -92],
    ]) {
      c.fillStyle = '#b04dff';
      c.save();
      c.translate(x, y);
      starPath(c, 7, 3, 4);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#2a1040';
    c.beginPath();
    c.arc(0, -134, 24, 0, TAU);
    c.fill();
    c.fillStyle = '#120520';
    c.strokeStyle = '#b04dff';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-34, -152);
    c.quadraticCurveTo(-10, -210, 6, -262);
    c.quadraticCurveTo(24, -280, 44, -270);
    c.quadraticCurveTo(22, -262, 18, -240);
    c.quadraticCurveTo(26, -196, 34, -152);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.ellipse(0, -152, 58, 11, 0, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = '#b04dff';
    c.save();
    c.translate(8, -200);
    starPath(c, 8, 3, 4);
    c.fill();
    c.restore();
    const eg = 0.6 + 0.4 * Math.sin(t * 6);
    c.fillStyle = `rgba(230,160,255,${eg})`;
    c.shadowColor = '#d9a6ff';
    c.shadowBlur = glowOn() ? 18 : 0;
    for (const sx of [-9, 9]) {
      c.beginPath();
      c.ellipse(sx, -130, 5, 3, 0, 0, TAU);
      c.fill();
    }
    c.shadowBlur = 0;
    c.save();
    c.translate(48, -62);
    c.rotate(0.55);
    c.strokeStyle = '#3a2a40';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -90);
    c.stroke();
    const og = c.createRadialGradient(0, -98, 2, 0, -98, 26);
    og.addColorStop(0, '#fff');
    og.addColorStop(0.4, '#d9a6ff');
    og.addColorStop(1, 'rgba(176,77,255,0)');
    c.fillStyle = og;
    c.beginPath();
    c.arc(0, -98, 26 + 4 * Math.sin(t * 8), 0, TAU);
    c.fill();
    c.restore();
    c.restore();
    c.globalAlpha = 1;
  }
  // the orb, cracking then bursting into shards
  if (brk < 1) {
    const fl = Math.sin(t * 1.8) * 8,
      r = 110 * (1 + brk * 0.4);
    c.save();
    c.globalAlpha = 1 - brk;
    c.translate(500, 330 + fl);
    const og = c.createRadialGradient(-30, -36, 6, 0, 0, r);
    og.addColorStop(0, '#6a3aa8');
    og.addColorStop(0.5, '#24093e');
    og.addColorStop(1, '#07010f');
    c.fillStyle = og;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(217,166,255,.55)';
    c.lineWidth = 3;
    c.stroke();
    c.save();
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.clip();
    c.rotate(t * 0.8);
    for (let i = 0; i < 3; i++) {
      c.rotate(TAU / 3);
      c.strokeStyle = 'rgba(176,77,255,.45)';
      c.lineWidth = 10;
      c.beginPath();
      c.arc(30, 0, 50, 0, Math.PI);
      c.stroke();
    }
    c.restore();
    // an eye in the orb that follows the cursor-ish
    const blink = Math.sin(t * 0.9) > 0.96 ? 0.1 : 1;
    c.fillStyle = '#e0c2ff';
    c.beginPath();
    c.ellipse(0, 0, 30, 18 * blink, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#7a0a9a';
    c.beginPath();
    c.arc(Math.sin(t) * 8, 0, 10 * blink, 0, TAU);
    c.fill();
    c.fillStyle = '#000';
    c.beginPath();
    c.ellipse(Math.sin(t) * 8, 0, 3, 9 * blink, 0, 0, TAU);
    c.fill();
    // cracks
    c.strokeStyle = '#f0d8ff';
    c.lineWidth = 3;
    c.lineCap = 'round';
    for (let h = 0; h < R.hits; h++) {
      const a = h * 2.2 + 0.5;
      c.beginPath();
      let x = Math.cos(a) * r,
        y = Math.sin(a) * r;
      c.moveTo(x, y);
      for (let j = 0; j < 5; j++) {
        x -= Math.cos(a + Math.sin(j * 3 + h) * 0.8) * r * 0.16;
        y -= Math.sin(a + Math.sin(j * 3 + h) * 0.8) * r * 0.16;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();
    c.globalAlpha = 1;
    if (brk > 0)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          d = e * 360;
        c.save();
        c.translate(500 + Math.cos(a) * d, 330 + Math.sin(a) * d + e * e * 160);
        c.rotate(e * 6 + i);
        c.globalAlpha = 1 - e;
        c.fillStyle = '#24093e';
        c.strokeStyle = '#b04dff';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(-14, -8);
        c.lineTo(12, -12);
        c.lineTo(8, 12);
        c.closePath();
        c.fill();
        c.stroke();
        c.restore();
      }
    c.globalAlpha = 1;
  }
  if (R.st >= 1 && Math.random() < 0.35)
    RL.parts.push({
      x: rnd(300, 700),
      y: 520,
      vx: rnd(-20, 20),
      vy: rnd(-260, -120),
      l: 1.2,
      ml: 1.2,
      s: rnd(2, 5),
      c: Math.random() < 0.5 ? '#b04dff' : '#e0c2ff',
      g: 0,
    });
  if (R.st >= 2) {
    rlWrap(
      c,
      'Tes sorts deviennent maudits et invoquent squelettes, chauves-souris, araignées et fantômes. 18 dessins ont leur version sombre.',
      500,
      575,
      800,
      30,
      22,
      '#ecd8ff'
    );
    rlText(
      c,
      'Dans le grimoire : « Devenir mage noir » 🌑',
      500,
      638,
      24,
      '#d9a6ff',
      '900 24px Nunito, sans-serif'
    );
  }
}
function drawRelicHalo(c, R) {
  // the halo of the Seraph floats down; catch it and it settles on your wizard's head
  const t = R.t,
    k = R.st >= 1 ? Math.min(1, R.t2 / 1.2 + (R.st > 1 ? 1 : 0)) : 0;
  rlText(
    c,
    R.st >= 1 ? 'L’AURÉOLE CÉLESTE' : 'Une lumière descend des Cieux…',
    500,
    70,
    R.st >= 1 ? 44 : 32,
    '#fff3b0'
  );
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(500, 330, 10, 500, 330, 360);
  g.addColorStop(0, `rgba(255,245,200,${0.45 + 0.2 * Math.sin(t * 2) + k * 0.3})`);
  g.addColorStop(1, 'rgba(255,220,140,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(500, 330, 360, 0, TAU);
  c.fill();
  c.translate(500, 330);
  c.rotate(t * 0.1);
  for (let i = 0; i < 14; i++) {
    c.rotate(TAU / 14);
    c.fillStyle = 'rgba(255,240,190,.08)';
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(520, -30);
    c.lineTo(520, 30);
    c.closePath();
    c.fill();
  }
  c.restore();
  // feathers drifting down
  for (let i = 0; i < 10; i++) {
    const x = 160 + ((i * 97 + t * 30) % 680),
      y = ((i * 61 + t * 40) % 600) + 40;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t + i) * 0.6);
    c.fillStyle = 'rgba(255,250,235,.8)';
    c.beginPath();
    c.moveTo(-14, 0);
    c.quadraticCurveTo(0, -6, 14, 0);
    c.quadraticCurveTo(0, 6, -14, 0);
    c.fill();
    c.restore();
  }
  // the halo (it moves onto the head of a little wizard once caught)
  const hx = 500,
    hy = 330 + Math.sin(t * 1.5) * 10,
    sc = R.st >= 1 ? 1 - k * 0.55 : 1;
  if (R.st >= 1) {
    c.save();
    c.translate(500, 560);
    c.scale(1.4, 1.4);
    c.fillStyle = robeCol(WZ[0]);
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-40, 0);
    c.lineTo(-20, -90);
    c.lineTo(20, -90);
    c.lineTo(40, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ffdcb8';
    c.beginPath();
    c.arc(0, -104, 20, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = '#f4f4f8';
    c.beginPath();
    c.moveTo(-15, -98);
    c.quadraticCurveTo(0, -50, 15, -98);
    c.fill();
    c.fillStyle = WZ[0].robe;
    c.beginPath();
    c.moveTo(-34, -118);
    c.lineTo(34, -118);
    c.lineTo(8, -200);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  c.save();
  c.translate(hx, R.st >= 1 ? 330 - k * 90 : hy);
  c.scale(sc, sc);
  c.globalCompositeOperation = 'lighter';
  for (const [lw, col] of [
    [26, 'rgba(255,220,120,.25)'],
    [12, 'rgba(255,240,170,.8)'],
    [4, '#ffffff'],
  ]) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    c.ellipse(0, 0, 110, 26, 0, 0, TAU);
    c.stroke();
  }
  c.restore();
  if (R.st >= 1 && Math.random() < 0.4)
    RL.parts.push({
      x: rnd(300, 700),
      y: rnd(150, 520),
      vx: rnd(-20, 20),
      vy: rnd(-80, -20),
      l: 1.2,
      ml: 1.2,
      s: rnd(2, 4),
      c: Math.random() < 0.5 ? '#fff3b0' : '#ffffff',
      g: 0,
    });
  if (R.st >= 2)
    rlWrap(
      c,
      'Le Séraphin est vaincu. Ton sorcier porte désormais son auréole, sur la carte comme au combat.',
      500,
      630,
      820,
      30,
      22,
      '#fff6dc'
    );
}
function drawRelicHard(c, R) {
  const t = R.t;
  rlText(
    c,
    R.st >= 1 ? 'MODE DIFFICILE' : 'Un sceau scellé de sang…',
    500,
    70,
    R.st >= 1 ? 46 : 34,
    R.st >= 1 ? '#ff4a4a' : '#ff9a9a'
  );
  // blood moon
  c.save();
  c.globalCompositeOperation = 'lighter';
  const mg = c.createRadialGradient(500, 300, 40, 500, 300, 300);
  mg.addColorStop(0, 'rgba(255,60,40,.5)');
  mg.addColorStop(1, 'rgba(120,0,0,0)');
  c.fillStyle = mg;
  c.beginPath();
  c.arc(500, 300, 300, 0, TAU);
  c.fill();
  c.restore();
  c.fillStyle = '#a01818';
  c.beginPath();
  c.arc(500, 300, 190, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(60,0,0,.4)';
  for (const [x, y, r] of [
    [430, 240, 30],
    [560, 330, 40],
    [470, 370, 22],
  ]) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  const brk = R.st >= 1 ? Math.min(1, R.t2 / 0.8 + (R.st > 1 ? 1 : 0)) : 0;
  // the stone seal with a skull, in pieces once broken
  const pieces = 8;
  for (let i = 0; i < pieces; i++) {
    const a0 = (i / pieces) * TAU,
      a1 = ((i + 1) / pieces) * TAU,
      am = (a0 + a1) / 2,
      off = brk * (160 + i * 20);
    c.save();
    c.translate(500 + Math.cos(am) * off, 380 + Math.sin(am) * off + brk * brk * 200);
    c.rotate(brk * (i % 2 ? 1 : -1) * 1.5);
    c.globalAlpha = 1 - brk * 0.9;
    c.fillStyle = '#5a5560';
    c.strokeStyle = '#1a1520';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 140, a0, a1);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
  // skull
  c.save();
  c.translate(500, 380 - brk * 30);
  c.scale(1 + brk * 0.3, 1 + brk * 0.3);
  c.fillStyle = brk > 0 ? '#f2e6d0' : '#cfc8d8';
  c.strokeStyle = '#1a1520';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, -10, 62, Math.PI * 0.9, Math.PI * 2.1);
  c.lineTo(36, 50);
  c.lineTo(-36, 50);
  c.closePath();
  c.fill();
  c.stroke();
  const glow = R.st >= 1 ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
  c.fillStyle = glow ? `rgba(255,${(40 + 60 * glow) | 0},40,1)` : '#1a1520';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(s * 24, -6, 16, 20, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#1a1520';
  c.beginPath();
  c.moveTo(0, 14);
  c.lineTo(-8, 30);
  c.lineTo(8, 30);
  c.closePath();
  c.fill();
  for (let i = -2; i <= 2; i++) c.fillRect(i * 12 - 4, 38, 8, 14);
  c.restore();
  // glowing cracks to click, and the cracks already made
  for (const cr of R.cracks) {
    if (brk > 0) break;
    c.strokeStyle = cr.done
      ? '#ff3b3b'
      : `rgba(255,120,80,${0.5 + 0.5 * Math.sin(t * 7 + cr.seed)})`;
    c.lineWidth = cr.done ? 5 : 3;
    c.beginPath();
    let x = cr.x,
      y = cr.y;
    c.moveTo(x, y);
    const L = cr.done ? 8 : 3;
    for (let i = 0; i < L; i++) {
      x += Math.cos(cr.a + Math.sin(cr.seed + i) * 1.2) * 18;
      y += Math.sin(cr.a + Math.sin(cr.seed + i * 2) * 1.2) * 18;
      c.lineTo(x, y);
    }
    c.stroke();
    if (!cr.done) {
      c.fillStyle = '#ffb36b';
      c.beginPath();
      c.arc(cr.x, cr.y, 7 + Math.sin(t * 7) * 2, 0, TAU);
      c.fill();
    }
  }
  if (R.st >= 1 && Math.random() < 0.3) {
    const x = rnd(100, 900);
    RL.parts.push({ x, y: -10, vx: 0, vy: 600, l: 1.2, ml: 1.2, s: 3, c: '#ff4a4a', g: 0 });
  }
  if (R.st >= 2) {
    rlWrap(
      c,
      'Rejoue l’aventure avec des monstres 3 à 5 fois plus résistants. Les étoiles du mode Difficile sont comptées à part.',
      500,
      575,
      800,
      30,
      22,
      '#ffe0e0'
    );
    rlText(
      c,
      'Active-le sur la carte de l’aventure 💀',
      500,
      638,
      24,
      '#ff8a8a',
      '900 24px Nunito, sans-serif'
    );
  }
}

function resDone(k) {
  const w = G.resWait || {};
  w[k] = false;
  if (!w.s && !w.r) {
    $('#scr-result').classList.remove('relicwait');
    unlockResult();
  }
}
function lockResult(on) {
  for (const id of ['#res-next', '#res-again', '#res-map']) {
    const b = $(id);
    b.disabled = on;
    b.classList.toggle('waiting', on);
  }
  $('#scr-result').classList.toggle('locked', on);
}
function unlockResult() {
  lockResult(false);
  sfx('win');
  const f = $('#res-next').hidden ? $('#res-again') : $('#res-next');
  f.focus({ preventScroll: true });
}
function showResult(win, stars, better) {
  const L = G.level;
  $('#res-title').textContent = win ? (L.boss ? 'Boss vaincu !' : 'Victoire !') : 'Perdu…';
  const sb = $('#res-stars');
  sb.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.textContent = '★';
    if (i < stars) s.className = 'on';
    s.style.animationDelay = i * 0.25 + 's';
    sb.appendChild(s);
  }
  sb.hidden = !win;
  const next = LEVELS[L.i + 1] && !LEVELS[L.i + 1].secret && !L.secret ? LEVELS[L.i + 1] : null;
  $('#res-sub').textContent = win
    ? (G.noHit
        ? 'Parfait, sans être touché une seule fois ! Badge « Intouchable » gagné' +
          (G.newBadge ? ' !' : ' (déjà obtenu).')
        : stars === 3
          ? 'Bravo, touché une seule fois ! Finis-le sans être touché pour le badge « Intouchable ».'
          : stars === 2
            ? 'Bravo ! Fais-toi toucher une fois au plus pour avoir 3 étoiles.'
            : 'Gagné ! Évite les coups pour avoir plus d’étoiles.') +
      (G.cool
        ? G.newCool
          ? ' Badge « Sang-froid » gagné : ta baguette n’a jamais explosé !'
          : ' Sang-froid : ta baguette n’a jamais explosé.'
        : '') +
      (better ? ' Nouveau record !' : '') +
      (L.secret
        ? ' Le Séraphin s’incline devant toi. Les Cieux te saluent !'
        : L.center
          ? G.hard
            ? ' Le Dévoreur est vaincu… même en mode Difficile !'
            : ' Le Dévoreur est vaincu ! Le Codex Interdit et le mode Difficile sont à toi.'
          : next && next.world !== L.world && WORLDS[next.world].bonus && L.boss
            ? " Tu as fini l'aventure ! Un passage vers le Néant s'est ouvert…"
            : !next && L.boss
              ? " Tu as fini l'aventure, grand sorcier !"
              : '')
    : 'Les monstres ont été plus forts cette fois. Change ton cercle et réessaie !';
  const nb = $('#res-new'),
    ns0 = win ? (G.newSyms || []).slice() : [],
    nw = win ? G.newWand : null;
  if (nw) ns0.unshift('wand:' + nw.id);
  const symK = ns0.filter(
      k =>
        !(
          k.startsWith('wand:') ||
          k === 'codex:' ||
          k === 'hard:' ||
          k === 'dark:' ||
          k === 'halo:'
        )
    ),
    relics = ns0.filter(k => !symK.includes(k)),
    ns = [];
  if (symK.length) relics.unshift('syms:' + symK.join(','));
  G.resWait = { s: ns.length > 0, r: relics.length > 0 };
  nb.hidden = !ns.length;
  nb.textContent = '';
  if (ns.length) {
    const t = document.createElement('p');
    t.className = 'ns-t';
    t.textContent =
      ns.length > 1
        ? 'Tu as gagné des parchemins ! Clique pour les dérouler.'
        : 'Tu as gagné un parchemin ! Clique pour le dérouler.';
    nb.append(t);
    const row = document.createElement('div');
    row.className = 'scrolls';
    nb.append(row);
    ns.forEach((k, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scroll';
      b.style.animationDelay = 0.8 + i * 0.2 + 's';
      b.setAttribute('aria-label', 'Dérouler le parchemin');
      b.innerHTML =
        '<span class="rod"></span><span class="paper"><span class="in"></span></span><span class="rod"></span><span class="seal">✦</span>';
      const inn = b.querySelector('.in'),
        isW = k.startsWith('wand:'),
        wd = isW ? WANDM[k.slice(5)] : null,
        sp = k === 'codex:' ? 'codex' : k === 'hard:' ? 'hard' : null;
      if (isW) {
        b.classList.add('wandscroll');
        b.querySelector('.seal').textContent = '★';
      }
      if (sp) {
        b.classList.add('codexscroll');
        b.querySelector('.seal').textContent = sp === 'codex' ? '👁' : '💀';
      }
      if (sp) {
        const ic = document.createElement('div');
        ic.className = 'spicon';
        ic.textContent = sp === 'codex' ? '📕' : '💀';
        inn.append(ic);
      } else inn.append(isW ? wandIcon(wd.id, 64) : icon(k, 64, false));
      const nm = document.createElement('b');
      nm.textContent =
        sp === 'codex'
          ? 'Le Codex Interdit'
          : sp === 'hard'
            ? 'Mode Difficile'
            : isW
              ? wd.n
              : symName(k, false);
      const ds = document.createElement('small');
      ds.textContent =
        sp === 'codex'
          ? 'Le grimoire savant : écris des règles pour contrôler tes boules comme tu veux. Ouvre ton grimoire !'
          : sp === 'hard'
            ? "Rejoue l'aventure avec des monstres 3 à 5 fois plus résistants. Choisis-le sur la carte."
            : isW
              ? wd.d + ' +' + wd.mana + ' de magie (total : ' + playerMana() + ').'
              : symDesc(k, false);
      inn.append(nm, ds);
      b.addEventListener('click', () => {
        if (b.classList.contains('open')) return;
        b.classList.add('open');
        sfx('page');
        setTimeout(() => sfx('lvl'), 500);
        if (![...row.children].some(x => !x.classList.contains('open')))
          setTimeout(() => resDone('s'), 900);
      });
      row.append(b);
    });
  }
  $('#res-next').hidden = !win || !next;
  lockResult(ns.length > 0 || relics.length > 0);
  $('#scr-result').classList.toggle('relicwait', relics.length > 0 && !ns.length);
  $('#res-again').textContent = win ? 'Rejouer' : 'Réessayer';
  showScr('result');
  if (win) [0, 1, 2].forEach(i => i < stars && setTimeout(() => sfx('lvl'), 300 + i * 250));
  if (relics.length) setTimeout(() => relicPlay(relics, () => resDone('r')), 1300);
}
/* ----- le tuto du premier lancement (v4.5) ----- */
const TUTO = [
  [
    '🧙',
    'Bienvenue, sorcier !',
    '<p>Dans <b>Scribble Wizards</b>, tu inventes tes sorts en <b>dessinant dans un cercle magique</b>, puis tu les lances sur des monstres.</p><p>Voici les bases en quelques pages. Tu pourras revoir ce tuto dans les <b>Options</b>.</p>',
  ],
  [
    '📖',
    'Le grimoire',
    '<p>Ouvre le <b>Grimoire</b> (le livre en bas à droite, ou <kbd>G</kbd>). Touche un dessin pour le poser dans ton cercle : chaque dessin ajoute un effet à ta balle (feu, glace, rebonds…).</p><p>Certains dessins posés l’un après l’autre font une <b>synergie secrète</b>. Ta <b>baguette</b> limite la magie : tu ne peux pas tout mettre !</p>',
  ],
  [
    '🎯',
    'Viser et tirer',
    '<p>Vise avec la <b>souris</b> ou ton <b>doigt</b>, et clique ou touche l’écran pour lancer ton sort. Garde appuyé (ou <kbd>Espace</kbd>) pour tirer en continu.</p><p>Attention : ta baguette <b>chauffe</b>. Si la jauge est pleine, elle explose et tu ne peux plus tirer pendant un moment.</p>',
  ],
  [
    '▶️',
    'Les vagues',
    '<p>La petite languette <b>▶</b> sur le bord droit montre les monstres qui arrivent. Touche-la pour lancer la vague.</p><p>Pendant une vague, le grimoire est fermé : prépare ton sort avant !</p>',
  ],
  [
    '❤️',
    'Te protéger',
    '<p>Tu as <b>5 cœurs</b>. Les monstres te tirent dessus : <b>tire sur leurs projectiles</b> pour les détruire. Une grosse balle en casse plusieurs, les petites balles doivent s’y mettre à plusieurs.</p><p>Avec le dessin <b>Bouclier</b>, appuie sur <b>✦</b> (bouton étoile, <kbd>E</kbd> ou clic droit) pour lever un bouclier.</p>',
  ],
  [
    '🗺️',
    'L’aventure',
    '<p>Promène-toi sur la carte, gagne des <b>étoiles</b> et débloque de nouveaux <b>dessins</b> et de nouvelles <b>baguettes</b>. Finis un niveau sans te faire toucher pour le badge 🛡️ <b>Intouchable</b>, et sans faire exploser ta baguette pour ❄️ <b>Sang-froid</b>.</p>',
  ],
  [
    '✨',
    'C’est parti !',
    '<p><kbd>Échap</kbd> ou <b>☰</b> met le jeu en pause. Dans les <b>Options</b> : les sons, la qualité (<b>Économie</b> si ta machine rame) et la sauvegarde de ta partie.</p><p>Bonne magie !</p>',
  ],
];
let tuI = 0;
function tuShow(i) {
  tuI = clamp(i, 0, TUTO.length - 1);
  const [ic, t, h] = TUTO[tuI],
    last = tuI === TUTO.length - 1;
  $('#tuic').textContent = ic;
  $('#tutitle').textContent = t;
  $('#tutext').innerHTML = h;
  $('#tudots').innerHTML = TUTO.map(
    (_, k) => '<i' + (k === tuI ? ' class="on"' : '') + '></i>'
  ).join('');
  $('#tuprev').hidden = !tuI;
  $('#tuskip').hidden = last;
  $('#tunext').textContent = last ? 'Jouer !' : 'Suivant ▸';
  const c = document.querySelector('.tucard');
  c.style.animation = 'none';
  void c.offsetWidth;
  c.style.animation = '';
  setTimeout(() => $('#tunext').focus(), 30);
}
function tuOpen() {
  $('#tuov').hidden = false;
  tuShow(0);
}
function tuClose() {
  $('#tuov').hidden = true;
  store.set('sw_tuto', 1);
  const f = document.querySelector('#scr-' + (scrCur || 'title') + ' button');
  if (f) f.focus();
}
$('#tunext').addEventListener('click', () => {
  sfx('page');
  if (tuI >= TUTO.length - 1) tuClose();
  else tuShow(tuI + 1);
});
$('#tuprev').addEventListener('click', () => {
  sfx('page');
  tuShow(tuI - 1);
});
$('#tuskip').addEventListener('click', () => {
  sfx('click');
  tuClose();
});
$('#o-tuto').addEventListener('click', () => {
  sfx('click');
  tuOpen();
});
addEventListener(
  'keydown',
  e => {
    if ($('#tuov').hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      tuClose();
    } else if (e.key === 'ArrowRight') tuShow(tuI + 1);
    else if (e.key === 'ArrowLeft') tuShow(tuI - 1);
  },
  true
);
// the very first time the game opens
function devAsk(then) {
  if (store.get('sw_device', null) || !((navigator.maxTouchPoints || 0) > 0)) {
    if (!store.get('sw_device', null)) store.set('sw_device', 'pc');
    return then();
  }
  const o = $('#devov'),
    pick = d => {
      store.set('sw_device', d);
      sfx('click');
      o.hidden = true;
      renderDev();
      then();
    };
  $('#dev-phone').onclick = () => pick('phone');
  $('#dev-pc').onclick = () => pick('pc');
  o.hidden = false;
  setTimeout(() => $('#dev-phone').focus(), 30);
}
function renderDev() {
  $('#o-dev').textContent = bgDevice() === 'phone' ? '📱 Téléphone' : '💻 Ordinateur';
  $('#o-cal').textContent = '🎧 Régler (' + chOffTxt(chOff()) + ')';
  const box = $('#o-keys'),
    K = chKeys();
  box.textContent = '';
  K.forEach((k, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn keyb';
    b.textContent = CH_DIR[i] + ' ' + k.toUpperCase();
    b.title = 'Change la touche de la flèche ' + CH_DIR[i];
    b.addEventListener('click', () => {
      // the next key pressed becomes this arrow's key
      b.classList.add('wait');
      b.textContent = CH_DIR[i] + ' …';
      sfx('click');
      const grab = e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        removeEventListener('keydown', grab, true);
        const key = e.key.toLowerCase();
        if (key !== 'escape' && key.length === 1 && key !== ' ') {
          const NK = chKeys().slice();
          const old = NK.indexOf(key);
          if (old >= 0) NK[old] = NK[i];
          NK[i] = key;
          store.set('sw_ckeys', NK);
          sfx('pop');
        }
        renderDev();
      };
      addEventListener('keydown', grab, true);
    });
    box.append(b);
  });
  const r = document.createElement('button');
  r.type = 'button';
  r.className = 'btn';
  r.textContent = 'D F J K';
  r.title = 'Remettre les touches par défaut';
  r.addEventListener('click', () => {
    store.set('sw_ckeys', ['d', 'f', 'j', 'k']);
    sfx('click');
    renderDev();
  });
  box.append(r);
}
$('#o-cal').addEventListener('click', () => {
  sfx('click');
  calibOpen();
});
$('#o-dev').addEventListener('click', () => {
  store.set('sw_device', bgDevice() === 'phone' ? 'pc' : 'phone');
  sfx('click');
  renderDev();
});
renderDev();
// ---- The opening of the game (5.0.0): a grimoire opens on an alchemist's bench and the story begins ----
// The 3D scene lives in js/intro.js (three.js, bundled as one classic script so that it also works with the game opened
// straight from the disk); it is loaded only when it plays. New players see it once, before anything else; everyone can
// see it again from the options.
const INTRO = { on: false, tick: 0 };
function introLoad(cb) {
  if (window.SWIntro) return cb(true);
  const s = document.createElement('script');
  s.src = 'js/intro.js';
  s.onload = () => cb(!!window.SWIntro);
  s.onerror = () => cb(false);
  document.head.appendChild(s);
}
// its little tune: a music box over a harp, in A minor, slow, quiet under the voice
function introMusic() {
  if (!AC) return;
  let k = 0;
  const bpm = 66,
    b = 60 / bpm,
    t0 = AC.currentTime + 0.2,
    out = { out: AU.mw };
  const CH = [
    [57, 60, 64, 72],
    [53, 57, 60, 69],
    [48, 55, 60, 67],
    [52, 56, 59, 68],
    [57, 60, 64, 76],
  ];
  INTRO.tick = setInterval(() => {
    if (!INTRO.on || !AC) return;
    for (; t0 + (k * b) / 2 < AC.currentTime + 0.6; k++) {
      // (5.0: it loops, the story is longer now)
      const bar = ((k / 8) | 0) % 5,
        c = CH[bar],
        t = t0 + (k * b) / 2,
        s = k % 8;
      auNote('xylo', c[[0, 1, 2, 3, 2, 1, 2, 1][s]] + 12, t, 0.6, s % 4 === 0 ? 0.2 : 0.13, out);
      if (s === 0) {
        auNote('harp', c[0] - 12, t, b * 4, 0.3, out);
        auNote('harp', c[2] - 12, t + b, b * 3, 0.18, out);
      }
    }
  }, 120);
}
function introSfx(ev) {
  if (!AC) return;
  const t = AC.currentTime;
  if (ev === 'glow') {
    auDrum('swell', t, 0.5, { d: 1.6 });
    auSyn('bell', 81, t + 1.2, 2.5, 0.25, { out: AU.mw });
  } else if (ev === 'open') {
    auNz(t, 0.7, 'bandpass', 400, 1800, 0.12, { a: 0.2 });
    sfx('magic');
  } else if (ev === 'page') auNz(t, 0.22, 'highpass', 2500, 5000, 0.05, { a: 0.04 });
  else if (ev === 'tit' || ev === 'cousins')
    auSyn('bell', ev === 'tit' ? 76 : 79, t, 1.8, 0.18, { out: AU.mw });
  // (5.0: the rest of the story)
  else if (ev === 'pop') {
    auDrum('rim', t, 0.8);
    auNz(t, 0.12, 'highpass', 3000, 6000, 0.12, { a: 0.002 });
    auSyn('pluck', 84, t, 0.15, 0.3, { out: AU.mw });
    auSyn('pluck', 60, t + 0.12, 0.5, 0.25, { out: AU.mw });
  } else if (ev === 'creak') {
    auNz(t, 0.9, 'bandpass', 320, 170, 0.09, { a: 0.1 });
    auSyn('str', 40, t, 1, 0.12, { out: AU.mw });
  } else if (ev === 'shadows') {
    auSyn('pad', 45, t, 2.6, 0.2, { out: AU.mw });
    auSyn('sub', 33, t, 2.4, 0.25, { out: AU.mw });
  } else if (ev === 'hide') {
    auNz(t, 0.35, 'bandpass', 900, 500, 0.06, { a: 0.05 });
  } else if (ev === 'vow') {
    [76, 79, 84, 88].forEach((m, i) => auSyn('bell', m, t + i * 0.12, 1.6, 0.16, { out: AU.mw }));
  } else if (ev === 'book' || ev === 'bookOpen')
    auNz(t, 0.25, 'highpass', 2200, 4500, 0.06, { a: 0.03 });
  else if (ev === 'run') {
    auNz(t, 0.6, 'bandpass', 300, 2600, 0.1, { a: 0.15 });
    for (let i = 0; i < 4; i++) auDrum('tom', t + 0.1 + i * 0.11, 0.25);
  } else if (ev === 'oops') {
    [72, 67, 60].forEach((m, i) => auSyn('pluck', m, t + i * 0.13, 0.3, 0.3, { out: AU.mw }));
  } else if (ev === 'scribble') {
    for (let i = 0; i < 14; i++)
      auNz(t + 0.2 + i * 0.32 + Math.random() * 0.1, 0.12, 'highpass', 2500, 4000, 0.035, {
        a: 0.01,
      });
  } // (crayons on paper)
  else if (ev === 'lift') {
    [72, 76, 79, 84, 88, 91].forEach((m, i) =>
      auSyn('bell', m, t + i * 0.1, 1.8, 0.15, { out: AU.mw })
    );
    auDrum('swell', t, 0.4, { d: 1.2 });
  } else if (ev === 'go') {
    auDrum('swell', t, 0.5, { d: 1.4 });
    auSyn('bell', 79, t + 1, 2.2, 0.2, { out: AU.mw });
  }
  // (the pages after the bosses)
  else if (ev === 'bring') {
    auSyn('bell', 84, t, 1.4, 0.16, { out: AU.mw });
    auSyn('bell', 91, t + 0.12, 1.4, 0.12, { out: AU.mw });
  } else if (ev === 'glow') {
    auDrum('swell', t, 0.3, { d: 1.2 });
  } else if (ev === 'react') {
    [67, 63, 58].forEach((m, i) => auSyn('pluck', m, t + i * 0.14, 0.3, 0.28, { out: AU.mw }));
  } else if (ev === 'water') {
    auNz(t, 0.7, 'lowpass', 1800, 400, 0.12, { a: 0.02 });
  } else if (ev === 'sky') {
    [76, 81, 84, 88].forEach((m, i) => auSyn('bell', m, t + i * 0.25, 2.2, 0.14, { out: AU.mw }));
  } else if (ev === 'hang') {
    auSyn('bell', 88, t, 2.4, 0.14, { out: AU.mw });
  } else if (ev === 'stink') {
    [52, 50, 48].forEach((m, i) => auSyn('brass', m, t + i * 0.22, 0.35, 0.18, { out: AU.mw }));
  } // (a rude trombone)
  else if (ev === 'toes') {
    [96, 93, 96].forEach((m, i) => auSyn('bell', m, t + i * 0.09, 0.5, 0.12, { out: AU.mw }));
  } else if (ev === 'grow') {
    auNz(t, 1.2, 'bandpass', 200, 1400, 0.12, { a: 0.4 });
    auDrum('swell', t, 0.4, { d: 1 });
  } // (the fire roars up)
  else if (ev === 'blind') {
    auDrum('crash', t, 0.4);
    [84, 88, 91, 96].forEach((m, i) => auSyn('bell', m, t + i * 0.05, 1, 0.12, { out: AU.mw }));
  } else if (ev === 'sock') {
    auSyn('pluck', 55, t, 0.25, 0.35, { out: AU.mw });
    auNz(t + 0.05, 0.2, 'lowpass', 900, 300, 0.1, { a: 0.01 });
  } else if (ev === 'yawn') {
    auSyn('pad', 62, t, 1.4, 0.12, { out: AU.mw });
  } else if (ev === 'close') {
    auNz(t, 0.35, 'lowpass', 900, 200, 0.14, { a: 0.01 });
    auDrum('tom', t + 0.05, 0.3);
  } // (the book closes)
  else if (ev === 'lift') {
    auDrum('swell', t, 0.5, { d: 1.2 });
    [72, 79, 84].forEach((m, i) => auSyn('bell', m, t + 0.6 + i * 0.12, 2, 0.12, { out: AU.mw }));
  } else if (ev === 'land') {
    auDrum('tom', t, 0.25);
    auNz(t, 0.15, 'lowpass', 600, 200, 0.08, { a: 0.005 });
  } else if (ev === 'fin') {
    [69, 72, 76, 81, 76, 72, 69].forEach((m, i) =>
      auSyn('bell', m, t + i * 0.35, 2.6, 0.13, { out: AU.mw })
    );
  } // (a little lullaby, to end)
  else if (ev === 'sleep') {
    [79, 76, 72, 69, 72].forEach((m, i) => auSyn('bell', m, t + i * 0.4, 2, 0.12, { out: AU.mw }));
  }
}
function introPlay(fromMenu, then) {
  if (INTRO.on) return;
  introLoad(ok => {
    if (!ok) {
      then && then();
      return;
    } // (no 3D, or the file is missing: the game simply starts)
    INTRO.on = true;
    ensureAudio();
    if (typeof musicTick === 'function') musicTick();
    const drawWiz = (g, ...a) => {
      const o = ctx;
      ctx = g;
      try {
        bgWiz(g, ...a);
      } finally {
        ctx = o;
      }
    };
    window.SWIntro.play({
      gate: !fromMenu,
      drawWiz,
      low: qLvl === 'eco' || qLvl === 'rapide',
      mute: !!OPT.mute,
      start: () => {
        ensureAudio();
        if (AC && AC.state !== 'running') AC.resume();
        introMusic();
      },
      event: introSfx,
    }).then(() => {
      INTRO.on = false;
      clearInterval(INTRO.tick);
      store.set('sw_intro', 1);
      then && then();
    });
  });
}
$('#o-intro').addEventListener('click', () => {
  sfx('click');
  introPlay(true);
});
// a new player (no tutorial seen, no star won): the opening first, then the usual questions
const introFirst =
  !store.get('sw_intro', 0) && !store.get('sw_tuto', 0) && !Object.keys(ADV.stars || {}).length;
const afterIntro = () =>
  devAsk(() => {
    if (!store.get('sw_tuto', 0)) setTimeout(tuOpen, 600);
  });
if (introFirst) introPlay(false, afterIntro);
else afterIntro();
/* ----- mises à jour et sauvegarde ----- */
// The players open the game from a downloaded zip: the browser keeps their data (progress, spells, settings) by itself,
// so the game only has to tell them a new release exists. The save can also be exported to a file and imported back.
const GAME_VERSION = '5.0.0',
  GAME_REPO = 'Trilord1234/ScribbleWizards';
const verNum = v =>
  String(v || '')
    .replace(/^v/i, '')
    .split('.')
    .map(n => parseInt(n, 10) || 0);
const verNewer = (a, b) => {
  const x = verNum(a),
    y = verNum(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};
let updInfo = null;
function updShow(info) {
  updInfo = info && verNewer(info.tag, GAME_VERSION) ? info : null;
  const b = $('#updban');
  b.hidden = !updInfo;
  if (!updInfo) return;
  const v = updInfo.tag.replace(/^v/i, '');
  $('#updbantxt').textContent = 'Nouvelle version ' + v + ' disponible !';
  $('#upd-head').textContent = 'La version ' + v + ' est sortie (tu as la ' + GAME_VERSION + ').';
  $('#upd-dl').href =
    'https://github.com/' +
    GAME_REPO +
    '/archive/refs/tags/' +
    encodeURIComponent(updInfo.tag) +
    '.zip';
  $('#upd-dl').textContent = '⬇ Télécharger la ' + v;
  $('#upd-page').href = updInfo.url || 'https://github.com/' + GAME_REPO + '/releases/latest';
}
async function updCheck(manual) {
  const msg = t => {
    if (manual) $('#o-msg').textContent = t;
  };
  msg('Recherche…');
  try {
    const r = await fetch('https://api.github.com/repos/' + GAME_REPO + '/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(),
      info = { tag: String(j.tag_name || ''), url: String(j.html_url || ''), t: Date.now() };
    if (!info.tag) throw new Error('no tag');
    store.set('sw_upd', info);
    updShow(info);
    msg(
      updInfo
        ? 'Une nouvelle version est disponible : ' + info.tag.replace(/^v/i, '') + ' !'
        : 'Tu as déjà la dernière version 👍'
    );
    if (manual && updInfo) showScr('update');
  } catch (e) {
    msg('Impossible de vérifier (pas d’internet ?). Réessaie plus tard.');
  }
}
function saveExport() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('sw_')) data[k] = localStorage.getItem(k);
  }
  const blob = new Blob(
    [
      JSON.stringify(
        { game: 'Scribble Wizards', version: GAME_VERSION, date: new Date().toISOString(), data },
        null,
        1
      ),
    ],
    { type: 'application/json' }
  );
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'scribble-wizards-sauvegarde.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  $('#o-msg').textContent =
    'Sauvegarde exportée : garde bien le fichier « scribble-wizards-sauvegarde.json ».';
}
function saveImport(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const j = JSON.parse(rd.result),
        d = j && j.data;
      if (!d || typeof d !== 'object' || j.game !== 'Scribble Wizards') throw new Error('bad file');
      const keys = Object.keys(d).filter(k => k.startsWith('sw_') && typeof d[k] === 'string');
      if (!keys.length) throw new Error('empty');
      for (const k of keys) JSON.parse(d[k]); // every value must be valid before anything is replaced
      for (const k of keys) localStorage.setItem(k, d[k]);
      $('#o-msg').textContent = 'Sauvegarde importée ! Le jeu redémarre…';
      setTimeout(() => location.reload(), 900);
    } catch (e) {
      $('#o-msg').textContent = 'Ce fichier n’est pas une sauvegarde de Scribble Wizards.';
    }
  };
  rd.readAsText(file);
}
$('#o-ver').textContent = GAME_VERSION;
$('#o-upd').addEventListener('click', () => {
  sfx('click');
  updCheck(true);
});
$('#o-export').addEventListener('click', () => {
  sfx('click');
  saveExport();
});
$('#upd-export').addEventListener('click', () => {
  sfx('click');
  saveExport();
  $('#upd-export').textContent = '✔ Sauvegarde exportée';
});
$('#o-import').addEventListener('click', () => {
  sfx('click');
  $('#o-file').click();
});
$('#o-file').addEventListener('change', e => {
  const f = e.target.files && e.target.files[0];
  if (f) saveImport(f);
  e.target.value = '';
});
$('#updban').addEventListener('click', () => {
  sfx('click');
  showScr('update');
});
// shows what was found last time right away, then looks again at most every 6 hours
{
  const last = store.get('sw_upd', null);
  updShow(last);
  if (navigator.onLine !== false && (!last || Date.now() - (last.t || 0) > 6 * 3600e3))
    setTimeout(() => updCheck(false), 2500);
}
function renderOptions() {
  $('#o-sfx').value = OPT.sfx;
  $('#o-music').value = OPT.music;
  $('#o-spell').value = OPT.spell;
  const bg = $('#o-bg');
  bg.innerHTML = '';
  const sw = {
    auto: 'linear-gradient(90deg,#2a6a5c,#6f94c4,#8a2414)',
    night: 'linear-gradient(#0a0724,#5a3a8c)',
    forest: 'linear-gradient(#04141c,#2a6a5c)',
    snow: 'linear-gradient(#081430,#6f94c4 70%,#f4f9ff)',
    volcano: 'linear-gradient(#12030a,#8a2414 70%,#ff6a10)',
    sunset: 'linear-gradient(#2a1a5a,#ff7a5a,#ffc77a)',
  };
  for (const k of ['auto', ...Object.keys(THEMES)]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bgb' + (OPT.bg === k ? ' on' : '');
    b.innerHTML = `<i style="background:${sw[k]}"></i>${k === 'auto' ? 'Automatique' : THEMES[k].n}`;
    b.addEventListener('click', () => {
      OPT.bg = k;
      saveOpt();
      applyTheme();
      sfx('click');
      renderOptions();
    });
    bg.appendChild(b);
  }
  for (const [id, key] of [
    ['#o-shake', 'shake'],
    ['#o-nums', 'nums'],
    ['#o-mute', 'mute'],
    ['#o-smp', 'smp'],
    ['#o-perf', 'perf'],
  ]) {
    const b = $(id);
    b.classList.toggle('on', !!OPT[key]);
    b.textContent = OPT[key] ? 'Oui' : 'Non';
  }
  $('#o-reset').textContent = 'Effacer la progression';
  $('#o-reset').dataset.sure = '';
}
$('#o-sfx').addEventListener('input', e => {
  OPT.sfx = +e.target.value;
  saveOpt();
  startMusic();
  auVol();
  sfx('click');
});
$('#o-spell').addEventListener('input', e => {
  OPT.spell = +e.target.value;
  saveOpt();
  startMusic();
  auVol();
  if (AC && !OPT.mute && OPT.sfx > 0) {
    AU.o = AU.sp;
    try {
      SFX.cast(AC.currentTime + 0.01);
    } finally {
      AU.o = null;
    }
  }
});
$('#o-music').addEventListener('input', e => {
  OPT.music = +e.target.value;
  saveOpt();
  startMusic();
});
$('#o-shake').addEventListener('click', () => {
  OPT.shake = !OPT.shake;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-nums').addEventListener('click', () => {
  OPT.nums = !OPT.nums;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-perf').addEventListener('click', () => {
  OPT.perf = !OPT.perf;
  saveOpt();
  sfx('click');
  renderOptions();
  perfShow();
});
$('#o-perfcp').addEventListener('click', e => {
  const b = e.currentTarget;
  perfCopy(ok => {
    b.textContent = ok ? '✅ Copié !' : '❌ Impossible';
    setTimeout(() => (b.textContent = '📋 Copier le rapport'), 1800);
  });
  sfx('click');
});
// sound: mute everything, or play the synthesized instruments only (no download)
$('#o-mute').addEventListener('click', () => {
  OPT.mute = !OPT.mute;
  saveOpt();
  startMusic();
  auVol();
  sfx('click');
  renderOptions();
});
$('#o-smp').addEventListener('click', () => {
  OPT.smp = !OPT.smp;
  saveOpt();
  startMusic();
  if (OPT.smp && MUS.cur) MUS.cur.S.inst.forEach(auLoad);
  sfx('click');
  renderOptions();
});
$('#o-reset').addEventListener('click', e => {
  const b = e.currentTarget;
  if (!b.dataset.sure) {
    b.dataset.sure = '1';
    b.textContent = 'Sûr ? Clique encore';
    sfx('remove');
    return;
  }
  ADV = { stars: {} };
  store.set('sw_adv', ADV);
  b.dataset.sure = '';
  b.textContent = 'Progression effacée';
  sfx('break');
});
$('#optback').addEventListener('click', () => {
  sfx('click');
  showScr(optFrom || 'title');
});
document.querySelectorAll('[data-go]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    showScr(b.dataset.go);
  })
);
document.querySelectorAll('[data-act]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    const a = b.dataset.act;
    if (a === 'adv') {
      showScr('levels');
      return;
    }
    hideMenu();
    setMode(a === 'duel' ? 'duel' : 'arena', a === 'duel' ? 'duel' : 'train');
    if (a === 'train') banner('Entraînement', 'Casse tout et teste tes sorts !');
    else banner('Duel des sorciers', 'Prépare les deux cercles, puis lance le duel');
  })
);
$('#multi').addEventListener('click', e => {
  const b = e.currentTarget;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
  sfx('shield');
});
$('#resume').addEventListener('click', () => {
  sfx('click');
  hideMenu();
});
$('#restart').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  if (G.sub === 'adv' && G.level) startLevel(G.level.i);
  else setMode(G.mode, G.sub);
});
$('#quit').addEventListener('click', () => {
  sfx('click');
  toTitle();
});
$('#res-next').addEventListener('click', () => {
  sfx('click');
  MAP.autoNext = true;
  setMode('arena', 'menu');
  showScr('levels');
});
$('#res-again').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  startLevel(G.level.i);
});
$('#hardbtn').addEventListener('click', () => {
  if (MAP.suck) return;
  // each mode keeps its own spells and wand: save this one, then load the other
  saveW(WZ[0]);
  ADV.hard = !ADV.hard;
  store.set('sw_adv', ADV);
  reloadW0();
  dropLocked(WZ[0]);
  if (!wandOwned(WZ[0].wand)) WZ[0].wand = 'bois';
  saveW(WZ[0]);
  sfx(ADV.hard ? 'evil' : 'click');
  buildPalette();
  renderWizard();
  renderLevels();
  if (ADV.hard && !ADV.hardSeen) {
    ADV.hardSeen = true;
    store.set('sw_adv', ADV);
    mapSuckStart();
  }
});
$('#res-map').addEventListener('click', () => {
  sfx('click');
  setMode('arena', 'menu');
  showScr('levels');
});
$('#menubtn').addEventListener('click', () => {
  sfx('click');
  showScr('pause');
});
$('#dummy').addEventListener('click', () => {
  const d = G.enemies.find(e => EK[e.kind].dummy);
  if (d) {
    d.dead = true;
    burst(d.x, d.y - 60, '#e6c35a', 20, 300);
  } else spawnEnemy('dummy');
  sfx('wall');
  updUI();
});
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || bookOpen || e.defaultPrevented) return;
  e.preventDefault();
  if (G.sub === 'menu') {
    if (scrCur && scrCur !== 'title')
      showScr(scrCur === 'levels' ? 'solo' : scrCur === 'options' ? optFrom : 'title');
    return;
  }
  if (menuEl.hidden) showScr('pause');
  else if (scrCur === 'pause') hideMenu();
  else if (scrCur === 'options') showScr(optFrom);
});
toTitle();
