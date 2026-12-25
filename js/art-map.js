/* Scribble Wizards — art-map.js
   5.0.0 art: the world map village and wizard, the volcano repaint, the sea around the map and cloud shadows. */
/* ---------- art: map ---------- */
// World map, redrawn for 5.0.0: the starting village, the map wizard (a tiny Titi), the volcano repainted on the
// cached map, the sea around the map image and soft cloud shadows. mapHome and mapWizard are defined here;
// mapBuildBG and mapAnim are wrapped (their additions are painted once per map build / a few fills per frame).
let mapHome, mapWizard;
(function () {
  'use strict';
  const OL = '#1a1030';

  /* ================= WORLD MAP: the starting village (cottage, tower, windmill) ================= */
  function homeArt(c) {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const O = (w = 1.6) => {
      c.strokeStyle = OL;
      c.lineWidth = w;
      c.stroke();
    };
    const hx = 250,
      hy = 800;
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.ellipse(hx + 4, hy + 6, 74, 15, 0, 0, TAU);
    c.fill();
    // --- the wizard's tower (behind the cottage)
    const tx0 = hx + 13,
      tx1 = hx + 45;
    c.fillStyle = '#b8a8d8';
    c.beginPath();
    c.moveTo(tx0, hy + 2);
    c.lineTo(tx0 + 1, hy - 86);
    c.lineTo(tx1 - 1, hy - 86);
    c.lineTo(tx1, hy + 2);
    c.closePath();
    c.fill();
    c.fillStyle = '#9888bc';
    c.fillRect(tx1 - 9, hy - 86, 8, 88);
    c.strokeStyle = 'rgba(70,50,110,.45)';
    c.lineWidth = 0.9;
    for (let r = 0; r < 9; r++) {
      const y = hy - 78 + r * 9.5;
      c.beginPath();
      c.moveTo(tx0 + 1, y);
      c.lineTo(tx1 - 1, y);
      c.stroke();
      const off = r % 2 ? 8 : 16;
      c.beginPath();
      c.moveTo(tx0 + off, y);
      c.lineTo(tx0 + off, y + 9.5);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(tx0, hy + 2);
    c.lineTo(tx0 + 1, hy - 86);
    c.lineTo(tx1 - 1, hy - 86);
    c.lineTo(tx1, hy + 2);
    O();
    // round lit window
    c.fillStyle = '#4a3a6a';
    c.beginPath();
    c.arc(hx + 29, hy - 58, 6.5, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(hx + 29, hy - 58, 5, 0, TAU);
    c.fill();
    O(1.3);
    c.strokeStyle = '#7a5a3a';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(hx + 24, hy - 58);
    c.lineTo(hx + 34, hy - 58);
    c.moveTo(hx + 29, hy - 63);
    c.lineTo(hx + 29, hy - 53);
    c.stroke();
    // cone roof with a star
    c.fillStyle = '#6b4cff';
    c.beginPath();
    c.moveTo(tx0 - 7, hy - 84);
    c.quadraticCurveTo(hx + 22, hy - 108, hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 29, hy - 79, tx0 - 7, hy - 84);
    c.fill();
    c.fillStyle = '#4f34c8';
    c.beginPath();
    c.moveTo(hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 38, hy - 82, hx + 33, hy - 82);
    c.quadraticCurveTo(hx + 34, hy - 110, hx + 33, hy - 136);
    c.fill();
    c.beginPath();
    c.moveTo(tx0 - 7, hy - 84);
    c.quadraticCurveTo(hx + 22, hy - 108, hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 29, hy - 79, tx0 - 7, hy - 84);
    O();
    c.fillStyle = '#ffd76e';
    c.save();
    c.translate(hx + 27, hy - 100);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 2.2 : 5;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.restore();
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(hx + 33, hy - 137, 2.4, 0, TAU);
    c.fill();
    // --- the cottage (timber frame)
    const L = hx - 52,
      Rr = hx + 12,
      T = hy - 40;
    c.fillStyle = '#f0e0c0';
    c.fillRect(L, T, Rr - L, hy + 2 - T);
    c.fillStyle = 'rgba(160,110,60,.18)';
    c.fillRect(Rr - 10, T, 10, hy + 2 - T);
    c.strokeStyle = '#7a4a28';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(L + 1, T + 15);
    c.lineTo(Rr - 1, T + 15);
    c.moveTo(L + 18, T);
    c.lineTo(L + 18, hy + 2);
    c.moveTo(L + 1, T + 15);
    c.lineTo(L + 18, T + 1);
    c.moveTo(Rr - 18, T);
    c.lineTo(Rr - 18, T + 15);
    c.moveTo(Rr - 1, T + 1);
    c.lineTo(Rr - 18, T + 15);
    c.stroke();
    c.beginPath();
    c.rect(L, T, Rr - L, hy + 2 - T);
    O();
    // door
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.moveTo(L + 24, hy + 2);
    c.lineTo(L + 24, hy - 14);
    c.arc(L + 31, hy - 14, 7, Math.PI, 0);
    c.lineTo(L + 38, hy + 2);
    c.closePath();
    c.fill();
    O(1.3);
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(L + 35, hy - 6, 1.1, 0, TAU);
    c.fill();
    // round window
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(Rr - 10, hy - 14, 5.5, 0, TAU);
    c.fill();
    O(1.3);
    c.strokeStyle = '#7a4a28';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(Rr - 15.5, hy - 14);
    c.lineTo(Rr - 4.5, hy - 14);
    c.moveTo(Rr - 10, hy - 19.5);
    c.lineTo(Rr - 10, hy - 8.5);
    c.stroke();
    // chimney (the game's smoke rises at 240,715)
    c.fillStyle = '#a88a8a';
    c.fillRect(hx - 15, hy - 86, 11, 24);
    c.beginPath();
    c.rect(hx - 15, hy - 86, 11, 24);
    O(1.3);
    c.fillStyle = '#8a6a6a';
    c.fillRect(hx - 17, hy - 89, 15, 4);
    c.beginPath();
    c.rect(hx - 17, hy - 89, 15, 4);
    O(1.3);
    // tiled roof with a scalloped edge
    const roof = () => {
      c.beginPath();
      c.moveTo(L - 8, T + 3);
      c.lineTo(hx - 20, hy - 76);
      c.lineTo(Rr + 8, T + 3);
      c.closePath();
    };
    roof();
    c.fillStyle = '#c8503a';
    c.fill();
    c.save();
    roof();
    c.clip();
    c.fillStyle = '#a83e2c';
    c.beginPath();
    c.moveTo(hx - 20, hy - 76);
    c.lineTo(Rr + 8, T + 3);
    c.lineTo(hx - 20, T + 3);
    c.fill();
    c.strokeStyle = 'rgba(110,30,20,.55)';
    c.lineWidth = 1;
    for (let r = 0; r < 4; r++) {
      const y = T - 4 - r * 8;
      for (let x = L - 8 + (r % 2) * 4; x < Rr + 8; x += 8) {
        c.beginPath();
        c.arc(x + 4, y, 4, 0, Math.PI);
        c.stroke();
      }
    }
    c.restore();
    roof();
    O();
    c.fillStyle = '#c8503a';
    for (let x = L - 6; x < Rr + 6; x += 7.6) {
      c.beginPath();
      c.arc(x + 3.8, T + 3, 3.8, 0, Math.PI);
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 1.2;
      c.stroke();
    }
    // --- the windmill (in front)
    mapShadow(c, 304, 793, 22, 5);
    c.fillStyle = '#f0e2c4';
    c.beginPath();
    c.moveTo(287, 794);
    c.lineTo(295, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(150,110,60,.22)';
    c.beginPath();
    c.moveTo(308, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.lineTo(313, 794);
    c.fill();
    c.beginPath();
    c.moveTo(287, 794);
    c.lineTo(295, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.closePath();
    O();
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.roundRect(299, 778, 10, 16, [5, 5, 0, 0]);
    c.fill();
    O(1.2);
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(304, 764, 3.2, 0, TAU);
    c.fill();
    O(1.1);
    c.fillStyle = '#c8503a';
    c.beginPath();
    c.moveTo(290, 754);
    c.quadraticCurveTo(298, 738, 304, 735);
    c.quadraticCurveTo(310, 738, 318, 754);
    c.closePath();
    c.fill();
    O();
  }
  mapHome = function (c, t) {
    const hard = !!(ADV.hard && hardUnlocked()),
      key = hard ? 'h2' : 'n2';
    if (!MAP.homeSpr || MAP.homeSpr.key !== key) {
      const S = 4,
        cv = document.createElement('canvas');
      cv.width = 170 * S;
      cv.height = 170 * S;
      const h = cv.getContext('2d');
      h.scale(S, S);
      h.translate(-170, -660);
      homeArt(h);
      if (hard) {
        h.globalCompositeOperation = 'source-atop';
        h.fillStyle = 'rgba(120,0,0,.28)';
        h.fillRect(0, 0, 2000, 2000);
      }
      MAP.homeSpr = { cv, key };
    }
    c.drawImage(MAP.homeSpr.cv, 170, 660, 170, 170);
    // windmill sails: lattice blades, outlined
    c.save();
    c.translate(304, 748);
    c.rotate(t * 1.2);
    c.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = hard ? '#c9a49a' : '#f6ecd6';
      c.strokeStyle = OL;
      c.lineWidth = 1.3;
      c.beginPath();
      c.rect(4, -1, 21, 6.5);
      c.fill();
      c.stroke();
      c.strokeStyle = '#a07a50';
      c.lineWidth = 0.8;
      c.beginPath();
      for (const x of [9, 14, 19]) {
        c.moveTo(x, -1);
        c.lineTo(x, 5.5);
      }
      c.moveTo(4, 2.2);
      c.lineTo(25, 2.2);
      c.stroke();
      c.strokeStyle = '#7a4a28';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(26, -1);
      c.stroke();
    }
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.arc(0, 0, 3, 0, TAU);
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 1.2;
    c.stroke();
    c.restore();
  };

  /* ================= WORLD MAP: the wizard, a tiny Titi ================= */
  mapWizard = function (c, t) {
    const Wz = MAP.wiz;
    if (!Wz || Wz.hide) return;
    const walking = Wz.moving,
      bob = walking ? Math.abs(Math.sin(Wz.walk)) * 5 : Math.sin(t * 2) * 1.2,
      rob = MAP.rainbow ? `hsl(${(t * 120) % 360},90%,60%)` : robeCol(WZ[0]),
      dark = MAP.rainbow ? 'rgba(0,0,0,.25)' : shade(rob, -0.35),
      ws = Math.min(0.72, 1.6 / (1 + (MAP.zk - 1) * 0.45)); // capped in the overview: no bigger than the "Toi" ring
    c.save();
    c.translate(Wz.x, Wz.y - 8);
    c.scale(Wz.dir * ws, ws);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(0, 6, 17, 5, 0, 0, TAU);
    c.fill();
    tinyTiti(c, t, rob, dark, walking, Wz.walk, bob, MAP.rainbow ? '#fff' : '#c39bff');
    c.restore();
    if (MAP.rainbow && Math.random() < 0.5)
      MAP.parts.push({
        x: Wz.x + rnd(-12, 12),
        y: Wz.y - rnd(10, 60),
        vx: 0,
        vy: -30,
        l: 0.8,
        c: `hsl(${(t * 300) % 360},90%,65%)`,
        s: 3,
        g: 0,
      });
    if (ADV.halo) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(t * 3)})`;
      c.lineWidth = 3 * ws;
      c.beginPath();
      c.ellipse(Wz.x, Wz.y - 8 - 82 * ws, 12 * ws, 3.5 * ws, 0, 0, TAU);
      c.stroke();
      c.restore();
    }
  };

  /* ================= WORLD MAP: the volcano (repainted on the cached map after the game builds it) ================= */
  const _buildBG = mapBuildBG;
  mapBuildBG = function () {
    const before = MAP.bg && MAP.bgKey;
    _buildBG();
    if (MAP.bg && (MAP.bgKey !== before || !MAP._vol2 || MAP._vol2 !== MAP.bgKey)) {
      MAP._vol2 = MAP.bgKey;
      const c = MAP.bg.getContext('2d'),
        ms = MAP.bg.width / MAP.W;
      c.save();
      c.setTransform(ms, 0, 0, ms, 0, 0);
      mapVolcano(c);
      if (ADV.hard && hardUnlocked()) {
        c.globalCompositeOperation = 'source-atop';
        volCone(c);
        c.fillStyle = 'rgba(120,0,0,.28)';
        c.fill();
      }
      c.restore();
    }
  };
  function volCone(c) {
    c.beginPath();
    c.moveTo(1196, 478);
    c.quadraticCurveTo(1280, 440, 1302, 338);
    c.quadraticCurveTo(1330, 330, 1358, 338);
    c.quadraticCurveTo(1380, 440, 1464, 478);
    c.quadraticCurveTo(1330, 492, 1196, 478);
    c.closePath();
  }
  function mapVolcano(c) {
    c.lineJoin = 'round';
    // ash ground under the cone (softens the muddy smear)
    c.fillStyle = 'rgba(58,42,42,.55)';
    c.beginPath();
    c.ellipse(1330, 480, 170, 34, 0, 0, TAU);
    c.fill();
    volCone(c);
    c.fillStyle = '#4a2a2a';
    c.fill();
    c.save();
    volCone(c);
    c.clip();
    c.fillStyle = '#3a1e1e';
    c.beginPath();
    c.moveTo(1340, 330);
    c.quadraticCurveTo(1372, 440, 1470, 480);
    c.lineTo(1470, 330);
    c.fill();
    c.fillStyle = 'rgba(255,190,150,.12)';
    c.beginPath();
    c.moveTo(1300, 336);
    c.quadraticCurveTo(1282, 430, 1210, 476);
    c.lineTo(1236, 478);
    c.quadraticCurveTo(1296, 430, 1312, 336);
    c.fill();
    // bright lava rivers (follow the game's animated lava strokes)
    for (const [pts, w] of [
      [
        [
          [1320, 342],
          [1300, 390],
          [1288, 430],
          [1300, 490],
        ],
        9,
      ],
      [
        [
          [1342, 342],
          [1368, 380],
          [1395, 410],
          [1420, 470],
        ],
        7,
      ],
    ]) {
      c.strokeStyle = '#c83a10';
      c.lineWidth = w + 4;
      c.lineCap = 'round';
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      c.strokeStyle = '#ff8a2a';
      c.lineWidth = w;
      c.stroke();
      c.strokeStyle = '#ffd060';
      c.lineWidth = w * 0.35;
      c.stroke();
    }
    c.restore();
    volCone(c);
    c.strokeStyle = OL;
    c.lineWidth = 3;
    c.stroke();
    // crater
    c.fillStyle = '#2a1414';
    c.beginPath();
    c.ellipse(1330, 337, 29, 8.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = '#ff8a2a';
    c.beginPath();
    c.ellipse(1330, 338, 19, 4.8, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd060';
    c.beginPath();
    c.ellipse(1330, 338, 10, 2.4, 0, 0, TAU);
    c.fill();
  }

  /* ================= QA fixes on the full map render ================= */
  const hardOn = () => !!(ADV.hard && hardUnlocked());

  /* ----- 1. sea + island beyond the 1600x1000 map image -----
     The island blob reaches x=1626 (+ beach and foam), but the cached map is only 1600 wide: in the
     overview the east coast ended on a straight vertical cut. Around the map image the sea was the
     screen gradient with no waves and no hard-mode tint (visible seams on wide screens / hard mode).
     Fix: a small strip (x 1600..1700) painted once with the same island recipe, and the sea outside
     the image painted in map space (gradient + wave pattern + hard tint). */
  const SX0 = 1600,
    SXW = 100;
  let strip = null,
    stripKey = '',
    wavePat = null,
    wavePatCtx = null;
  function seaGrad(c) {
    const g = c.createLinearGradient(0, 0, 0, MAP.H);
    g.addColorStop(0, '#0f3f6e');
    g.addColorStop(1, '#0a2a50');
    return g;
  }
  function buildStrip() {
    const key = MAP.bgKey + '|' + (MAP.bg && MAP.bg.width);
    if (strip && stripKey === key) return;
    stripKey = key;
    const ms = MAP.bg.width / MAP.W;
    strip = strip || document.createElement('canvas');
    strip.width = Math.ceil(SXW * ms);
    strip.height = Math.ceil(MAP.H * ms);
    const c = strip.getContext('2d');
    c.setTransform(ms, 0, 0, ms, -SX0 * ms, 0);
    c.fillStyle = seaGrad(c);
    c.fillRect(SX0, 0, SXW, MAP.H);
    // the same waves as the game (same seeded sequence), so the ones crossing x=1600 continue
    const R = mapRng(7);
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
    const isl = MAP.isl;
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
    path();
    c.lineWidth = 46;
    c.strokeStyle = 'rgba(120,200,230,.35)';
    c.stroke();
    c.lineWidth = 22;
    c.strokeStyle = '#e8d29a';
    c.stroke();
    // inside: stretch the last column of the real map image (keeps the region colours)
    c.save();
    path();
    c.clip();
    c.drawImage(edgeColumn(ms), 0, 0, 1, MAP.bg.height, SX0 - 1, 0, SXW + 1, MAP.H);
    c.restore();
    if (hardOn()) {
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fillRect(SX0, 0, SXW, MAP.H);
    }
  }
  function edgeColumn(ms) {
    // per row, the median colour of the last 40 map units (a flower or a rock on the very last
    // column would otherwise be stretched into a streak)
    const bw = MAP.bg.width,
      bh = MAP.bg.height,
      n = Math.max(8, Math.round(40 * ms)),
      src = MAP.bg.getContext('2d').getImageData(bw - n, 0, n, bh).data,
      col = document.createElement('canvas');
    col.width = 1;
    col.height = bh;
    const cc = col.getContext('2d'),
      out = cc.createImageData(1, bh),
      ch = [[], [], [], []];
    for (let y = 0; y < bh; y++) {
      for (let k = 0; k < 4; k++) ch[k].length = 0;
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        for (let k = 0; k < 4; k++) ch[k].push(src[i + k]);
      }
      for (let k = 0; k < 4; k++) {
        ch[k].sort((a, b) => a - b);
        out.data[y * 4 + k] = ch[k][n >> 1];
      }
    }
    cc.putImageData(out, 0, 0);
    return col;
  }
  function waves(c) {
    if (wavePat && wavePatCtx === c) return wavePat;
    const t = document.createElement('canvas');
    t.width = t.height = 400;
    const g = t.getContext('2d'),
      R = mapRng(11);
    g.strokeStyle = 'rgba(160,220,255,.12)';
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const x = R() * 360,
        y = 10 + R() * 380;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 10, y - 6, x + 20, y);
      g.quadraticCurveTo(x + 30, y + 6, x + 40, y);
      g.stroke();
    }
    wavePatCtx = c;
    return (wavePat = c.createPattern(t, 'repeat'));
  }
  function outerSea(c) {
    if (!MAP.bg || !MAP.isl) return;
    buildStrip();
    const B = 4000;
    const ring = () => {
      c.beginPath();
      c.rect(-B, -B, MAP.W + 2 * B, MAP.H + 2 * B);
      c.rect(0, 0, MAP.W, MAP.H);
    };
    c.save();
    ring();
    c.fillStyle = seaGrad(c);
    c.fill('evenodd');
    ring();
    c.fillStyle = waves(c);
    c.fill('evenodd');
    if (hardOn()) {
      ring();
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fill('evenodd');
    }
    c.drawImage(strip, SX0, 0, SXW, MAP.H);
    c.restore();
  }

  /* ----- 2. soft cloud shadows -----
     mapWeather drops "cloud" particles; they are drawn here with a soft edge (they used to be hard-edged
     dark ellipses, very visible as grey discs on the snow). */
  function softClouds(c) {
    for (const p of MAP.parts) {
      if (!p.cloud) continue;
      const a = Math.min(1, p.l, 5 - p.l) * 0.13,
        r = p.cloud;
      if (a <= 0) continue;
      c.save();
      c.translate(p.x, p.y);
      c.scale(1, 0.5);
      const g = c.createRadialGradient(0, 0, r * 0.25, 0, 0, r);
      g.addColorStop(0, `rgba(0,0,16,${a})`);
      g.addColorStop(1, 'rgba(0,0,16,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.fill();
      c.restore();
    }
  }

  // mapAnim runs right after the cached map is drawn, in map space: hook the two fixes above there
  const _anim = mapAnim;
  mapAnim = function (c, t) {
    outerSea(c);
    _anim(c, t);
    softClouds(c);
  };

  /* ----- 3. volcano repaint v2 (on top of the repaint above) -----
     The repaint above draws the cone, but (a) its lava rivers do not follow the game's animated lava, so in
     the close view there are two offset rivers; (b) the cone covers the dragon's nest of level 15;
     (c) the base of the cone has a hard dark outline that reads as a stray line in the close view.
     Same cone, rivers on the exact animated paths, outline on the flanks only, nest redrawn on top. */
  function volCone(c) {
    c.beginPath();
    c.moveTo(1196, 478);
    c.quadraticCurveTo(1280, 440, 1302, 338);
    c.quadraticCurveTo(1330, 330, 1358, 338);
    c.quadraticCurveTo(1380, 440, 1464, 478);
    c.quadraticCurveTo(1330, 492, 1196, 478);
    c.closePath();
  }
  const RIVERS = [
    [
      [1320, 342],
      [1285, 420],
      [1310, 490],
    ],
    [
      [1342, 342],
      [1395, 405],
      [1440, 470],
    ],
  ];
  function volcano2(c) {
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // soft ash skirt (no hard edge)
    const sk = c.createRadialGradient(1330, 482, 20, 1330, 482, 190);
    sk.addColorStop(0, 'rgba(58,40,40,.75)');
    sk.addColorStop(0.75, 'rgba(58,40,40,.35)');
    sk.addColorStop(1, 'rgba(58,40,40,0)');
    c.save();
    c.translate(0, 482);
    c.scale(1, 0.24);
    c.fillStyle = sk;
    c.beginPath();
    c.arc(1330, 0, 190, 0, TAU);
    c.fill();
    c.restore();
    volCone(c);
    c.fillStyle = '#4a2a2a';
    c.fill();
    c.save();
    volCone(c);
    c.clip();
    c.fillStyle = '#3a1e1e';
    c.beginPath();
    c.moveTo(1340, 330);
    c.quadraticCurveTo(1372, 440, 1470, 480);
    c.lineTo(1470, 330);
    c.fill();
    c.fillStyle = 'rgba(255,190,150,.12)';
    c.beginPath();
    c.moveTo(1300, 336);
    c.quadraticCurveTo(1282, 430, 1210, 476);
    c.lineTo(1236, 478);
    c.quadraticCurveTo(1296, 430, 1312, 336);
    c.fill();
    // base shading instead of a base outline
    const bs = c.createLinearGradient(0, 455, 0, 492);
    bs.addColorStop(0, 'rgba(30,14,14,0)');
    bs.addColorStop(1, 'rgba(30,14,14,.55)');
    c.fillStyle = bs;
    c.fillRect(1190, 455, 280, 40);
    // lava rivers on the exact paths of the animated lava (mapDraw), so both line up
    for (const pts of RIVERS) {
      const line = () => {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      };
      line();
      c.strokeStyle = '#7a1e08';
      c.lineWidth = 15;
      c.stroke();
      c.strokeStyle = '#c83a10';
      c.lineWidth = 11;
      c.stroke();
      c.strokeStyle = '#ff8a2a';
      c.lineWidth = 6;
      c.stroke();
    }
    c.restore();
    // outline on the two flanks only
    c.strokeStyle = OL;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(1196, 478);
    c.quadraticCurveTo(1280, 440, 1302, 338);
    c.quadraticCurveTo(1330, 330, 1358, 338);
    c.quadraticCurveTo(1380, 440, 1464, 478);
    c.stroke();
    // crater
    c.fillStyle = '#2a1414';
    c.beginPath();
    c.ellipse(1330, 337, 29, 8.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = '#ff8a2a';
    c.beginPath();
    c.ellipse(1330, 338, 19, 4.8, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd060';
    c.beginPath();
    c.ellipse(1330, 338, 10, 2.4, 0, 0, TAU);
    c.fill();
    c.restore();
  }
  function nest(c) {
    // level 15, the dragon's nest: the game's own drawing, with outlines to match the new cone
    const x = 1425,
      y = 465;
    c.save();
    c.lineCap = 'round';
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(x, y + 6, 46, 14, 0, 0, TAU);
    c.fill();
    for (const [col, w] of [
      [OL, 7],
      ['#6a4420', 4.5],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = w;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        c.beginPath();
        c.moveTo(x + Math.cos(a) * 30, y + Math.sin(a) * 13);
        c.lineTo(x + Math.cos(a + 0.6) * 46, y + Math.sin(a + 0.6) * 20);
        c.stroke();
      }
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
      c.strokeStyle = OL;
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.45)';
      c.beginPath();
      c.ellipse(x + ex - 2.5, y - 10, 2, 3, -0.3, 0, TAU);
      c.fill();
    }
    for (const [bx, by, a] of [
      [1380, 500, 0.4],
      [1470, 490, -0.6],
    ]) {
      c.save();
      c.translate(bx, by);
      c.rotate(a);
      const bone = () => {
        c.beginPath();
        c.moveTo(-10, 0);
        c.lineTo(10, 0);
      };
      bone();
      c.strokeStyle = OL;
      c.lineWidth = 6.5;
      c.stroke();
      c.fillStyle = OL;
      for (const [dx, dy] of [
        [-11, -2],
        [-11, 2],
        [11, -2],
        [11, 2],
      ]) {
        c.beginPath();
        c.arc(dx, dy, 4.2, 0, TAU);
        c.fill();
      }
      bone();
      c.strokeStyle = '#f0e6d0';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = '#f0e6d0';
      for (const [dx, dy] of [
        [-11, -2],
        [-11, 2],
        [11, -2],
        [11, 2],
      ]) {
        c.beginPath();
        c.arc(dx, dy, 3, 0, TAU);
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  // the route of levels 14 -> 15 passes over the nest region: redraw that trail piece on top too
  function trail(c, a, b) {
    const S = mapSeg(a, b);
    c.save();
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(60,35,15,.55)';
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(S.A[0], S.A[1]);
    c.quadraticCurveTo(S.C[0], S.C[1], S.B[0], S.B[1]);
    c.stroke();
    c.strokeStyle = '#e8d29a';
    c.lineWidth = 5;
    c.setLineDash([2, 12]);
    c.stroke();
    c.restore();
  }
  const _build = mapBuildBG;
  mapBuildBG = function () {
    const before = MAP.bg && MAP.bgKey;
    _build();
    if (MAP.bg && (MAP.bgKey !== before || MAP._vol3 !== MAP.bgKey)) {
      MAP._vol3 = MAP.bgKey;
      const c = MAP.bg.getContext('2d'),
        ms = MAP.bg.width / MAP.W;
      c.save();
      c.setTransform(ms, 0, 0, ms, 0, 0);
      // only when the volcano was repainted above (otherwise the game's own volcano is kept)
      if (MAP._vol2 !== undefined) {
        // painted on a small layer first, so the hard-mode tint can be put back on exactly what we drew
        const X0 = 1130,
          Y0 = 300,
          LW = 400,
          LH = 260,
          L = document.createElement('canvas');
        L.width = Math.ceil(LW * ms);
        L.height = Math.ceil(LH * ms);
        const l = L.getContext('2d');
        l.setTransform(ms, 0, 0, ms, -X0 * ms, -Y0 * ms);
        volcano2(l);
        nest(l);
        trail(l, 'l14', 'l15');
        if (hardOn()) {
          l.globalCompositeOperation = 'source-atop';
          l.fillStyle = 'rgba(120,0,0,.28)';
          l.fillRect(X0, Y0, LW, LH);
        }
        c.drawImage(L, X0, Y0, L.width / ms, L.height / ms);
      }
      c.restore();
      strip = null;
    }
  };
})();
