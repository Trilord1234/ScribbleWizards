/* Scribble Wizards — themes.js
   Painted backgrounds (themes), ambient particles, sky and vignette. */
/* ---------- themes (backgrounds) ---------- */
// Five painted backgrounds. Each one is drawn once into the BG canvas; ambient particles animate it.
const THEMES = {
  night: { n: 'Nuit étoilée', moon: '#fff3cf', stars: 1 },
  forest: { n: 'Forêt enchantée', moon: '#e8fff0', stars: 0.7 },
  snow: { n: 'Montagnes gelées', moon: '#f2f8ff', stars: 1 },
  volcano: { n: 'Volcan', moon: '#ffb08a', stars: 0.3 },
  sunset: { n: 'Coucher de soleil', sun: 1, stars: 0 },
  void: { n: 'Le Néant', moon: '#c9a6ff', stars: 1 },
  heaven: { n: 'Les Cieux', sun: 1, stars: 0 },
};
let OPT = Object.assign(
  {
    sfx: 80,
    music: 60,
    bg: 'auto',
    shake: true,
    nums: true,
    mute: false,
    smp: true,
    spell: 80,
    perf: false,
  },
  store.get('sw_opt', {})
);
const saveOpt = () => store.set('sw_opt', OPT);
function curTheme() {
  if (OPT.bg !== 'auto' && THEMES[OPT.bg]) return OPT.bg;
  if (G.sub === 'adv' && G.level) return G.level.theme;
  return 'night';
}
function applyTheme() {
  const t = curTheme();
  if (t === G.theme) return;
  G.theme = t;
  paintBG(t);
  if (typeof bgW !== 'undefined') bgW = 0;
  G.needDraw = true;
}
function skyGrad(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, GROUND);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
function ridgeP(c, R, base, amp, col, step, sharp) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, GROUND);
  let x = 0;
  while (x <= W + step) {
    c.lineTo(x, base - R() * amp);
    if (sharp) {
      x += step * 0.5;
      c.lineTo(x, base - amp * 0.2 - R() * amp * 0.3);
    }
    x += step * (0.6 + R() * 0.8);
  }
  c.lineTo(W, GROUND);
  c.closePath();
  c.fill();
}
function pines(c, R, y0, y1, hMin, hMax, col, gap, snowCap) {
  for (let x = -20; x < W + 40; x += gap * (0.6 + R() * 0.8)) {
    const h = hMin + R() * (hMax - hMin),
      b = y0 + R() * (y1 - y0),
      w = h * 0.36;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x - w, b);
    c.lineTo(x, b - h);
    c.lineTo(x + w, b);
    c.fill();
    if (snowCap) {
      c.fillStyle = snowCap;
      c.beginPath();
      c.moveTo(x - w * 0.35, b - h * 0.62);
      c.lineTo(x, b - h);
      c.lineTo(x + w * 0.35, b - h * 0.62);
      c.quadraticCurveTo(x, b - h * 0.55, x - w * 0.35, b - h * 0.62);
      c.fill();
    }
  }
}
function starsP(c, R, n, ymax, a = 1) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = `rgba(255,255,255,${(0.2 + R() * 0.6) * a})`;
    const s = R() * 1.8 + 0.4;
    c.fillRect(R() * W, R() * ymax, s, s);
  }
}
function glowBlob(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
const PAINT = {
  night(c, R) {
    skyGrad(c, ['#0a0724', '#24195a', '#5a3a8c']);
    starsP(c, R, 260, 600);
    c.globalAlpha = 0.16;
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = i === 1 ? '#ff6fae' : '#62f0dd';
      c.lineWidth = 40 + i * 14;
      c.beginPath();
      c.moveTo(-50, 180 + i * 40);
      c.bezierCurveTo(400, 60 + i * 30, 900, 300 - i * 20, 1650, 120 + i * 40);
      c.stroke();
    }
    c.globalAlpha = 1;
    ridgeP(c, R, 600, 180, '#2c2168', 120);
    c.fillStyle = '#1f1750';
    const cx = 1080,
      cy = 560;
    c.fillRect(cx, cy - 80, 120, 80);
    [
      [cx - 10, cy - 140, 34],
      [cx + 48, cy - 170, 26],
      [cx + 100, cy - 130, 30],
    ].forEach(([x, y, w]) => {
      c.fillRect(x, y, w, cy - y);
      c.beginPath();
      c.moveTo(x - 6, y);
      c.lineTo(x + w / 2, y - 46);
      c.lineTo(x + w + 6, y);
      c.fill();
    });
    c.fillStyle = '#ffd76e';
    [
      [cx + 4, cy - 110],
      [cx + 58, cy - 140],
      [cx + 110, cy - 100],
      [cx + 40, cy - 50],
      [cx + 80, cy - 50],
    ].forEach(([x, y]) => c.fillRect(x, y, 7, 11));
    ridgeP(c, R, 680, 120, '#221a52', 90);
    pines(c, R, GROUND - 30, GROUND - 10, 50, 120, '#17123d', 30);
    groundP(c, R, ['#3f8a4a', '#2c5f36', '#173320'], '#5fb45f', '#6fc46a');
    for (let i = 0; i < 14; i++) {
      const x = R() * W,
        y = GROUND + 4 + R() * 6;
      c.fillStyle = '#e8f6ff';
      c.fillRect(x - 1.5, y - 10, 3, 10);
      c.fillStyle = '#62f0dd';
      c.beginPath();
      c.ellipse(x, y - 10, 7, 5, 0, Math.PI, 0);
      c.fill();
    }
  },
  forest(c, R) {
    skyGrad(c, ['#04141c', '#0e3442', '#2a6a5c']);
    starsP(c, R, 140, 420, 0.8);
    glowBlob(c, 1320, 150, 260, 'rgba(200,255,220,.22)');
    pines(c, R, 560, 640, 160, 300, '#0f3a40', 55);
    c.fillStyle = 'rgba(160,230,210,.10)';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.ellipse(R() * W, 600 + i * 30, 500, 26, 0, 0, TAU);
      c.fill();
    }
    pines(c, R, 640, 700, 140, 260, '#0a2a2e', 45);
    // giant glowing mushrooms in the back
    for (const [x, s] of [
      [260, 1],
      [980, 1.3],
      [1450, 0.9],
    ]) {
      c.fillStyle = '#183c3a';
      c.fillRect(x - 8 * s, 700 - 110 * s, 16 * s, 110 * s);
      glowBlob(c, x, 700 - 120 * s, 120 * s, 'rgba(98,240,221,.25)');
      c.fillStyle = '#2b8f86';
      c.beginPath();
      c.ellipse(x, 700 - 112 * s, 60 * s, 30 * s, 0, Math.PI, 0);
      c.fill();
      c.fillStyle = '#8ffcef';
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.arc(x + (R() - 0.5) * 80 * s, 700 - 120 * s - R() * 18 * s, 4 * s, 0, TAU);
        c.fill();
      }
    }
    pines(c, R, GROUND - 20, GROUND, 90, 170, '#06201f', 34);
    groundP(c, R, ['#3a8a52', '#255c3a', '#10301f'], '#5ec46f', '#7ad67a');
    for (let i = 0; i < 26; i++) {
      const x = R() * W,
        y = GROUND + 6 + R() * 30,
        col = ['#ff9ad0', '#fff07a', '#9fe3ff'][i % 3];
      c.fillStyle = '#2a6a3a';
      c.fillRect(x - 1, y - 9, 2, 9);
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y - 10, 3.4, 0, TAU);
      c.fill();
    }
  },
  snow(c, R) {
    skyGrad(c, ['#081430', '#1c3a72', '#6f94c4']);
    starsP(c, R, 220, 500);
    c.globalAlpha = 0.22;
    for (let i = 0; i < 4; i++) {
      c.strokeStyle = i % 2 ? '#7dffc8' : '#62d0ff';
      c.lineWidth = 30 + i * 10;
      c.beginPath();
      c.moveTo(-50, 120 + i * 28);
      c.bezierCurveTo(500, 40 + i * 30, 1000, 220 - i * 10, 1650, 90 + i * 30);
      c.stroke();
    }
    c.globalAlpha = 1;
    // snowy mountains
    for (const [base, amp, col, cap, step] of [
      [560, 300, '#4a6a9a', '#e8f2ff', 260],
      [650, 200, '#3a5482', '#f6fbff', 180],
    ]) {
      const pts = [];
      let x = -100;
      while (x < W + 200) {
        pts.push([x, base - R() * amp]);
        x += step * (0.7 + R() * 0.6);
      }
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-100, GROUND);
      pts.forEach((p, i) => {
        const prev = pts[i - 1];
        if (prev) c.lineTo((prev[0] + p[0]) / 2, Math.max(prev[1], p[1]) + amp * 0.35);
        c.lineTo(p[0], p[1]);
      });
      c.lineTo(W + 200, GROUND);
      c.fill();
      c.fillStyle = cap;
      for (const p of pts) {
        c.beginPath();
        c.moveTo(p[0] - 46, p[1] + 50);
        c.lineTo(p[0], p[1]);
        c.lineTo(p[0] + 46, p[1] + 50);
        c.lineTo(p[0] + 20, p[1] + 38);
        c.lineTo(p[0], p[1] + 52);
        c.lineTo(p[0] - 20, p[1] + 38);
        c.fill();
      }
    }
    pines(c, R, GROUND - 40, GROUND - 10, 60, 140, '#1d3358', 32, '#eef6ff');
    const g = c.createLinearGradient(0, GROUND, 0, H);
    g.addColorStop(0, '#f4f9ff');
    g.addColorStop(0.3, '#cfe0f2');
    g.addColorStop(1, '#9ab4d4');
    c.fillStyle = g;
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = '#ffffff';
    c.fillRect(0, GROUND, W, 4);
    c.fillStyle = 'rgba(120,150,190,.25)';
    for (let i = 0; i < 30; i++) {
      c.beginPath();
      c.ellipse(R() * W, GROUND + 20 + R() * 90, 10 + R() * 30, 3 + R() * 6, 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 60; i++) c.fillRect(R() * W, GROUND + 4 + R() * 100, 2, 2);
  },
  volcano(c, R) {
    skyGrad(c, ['#12030a', '#3a0a0c', '#8a2414']);
    starsP(c, R, 60, 300, 0.5);
    for (let i = 0; i < 7; i++) {
      c.fillStyle = `rgba(30,10,10,${0.25 + R() * 0.2})`;
      c.beginPath();
      c.ellipse(R() * W, 80 + R() * 220, 200 + R() * 220, 40 + R() * 40, 0, 0, TAU);
      c.fill();
    }
    // volcano
    glowBlob(c, 820, 300, 340, 'rgba(255,110,30,.35)');
    c.fillStyle = '#2a0c0a';
    c.beginPath();
    c.moveTo(380, GROUND);
    c.lineTo(720, 310);
    c.lineTo(920, 310);
    c.lineTo(1300, GROUND);
    c.fill();
    c.fillStyle = '#ff7a1a';
    c.beginPath();
    c.ellipse(820, 312, 100, 12, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#ff5a10';
    c.lineCap = 'round';
    for (const [x0, w] of [
      [760, 7],
      [850, 9],
      [900, 5],
    ]) {
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x0, 314);
      let x = x0,
        y = 314;
      while (y < 620) {
        x += (R() - 0.4) * 40;
        y += 40;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    ridgeP(c, R, 640, 140, '#1e0808', 110, true);
    ridgeP(c, R, 720, 90, '#140505', 80, true);
    const g = c.createLinearGradient(0, GROUND, 0, H);
    g.addColorStop(0, '#3a2420');
    g.addColorStop(0.3, '#24140f');
    g.addColorStop(1, '#100805');
    c.fillStyle = g;
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = '#5a3a30';
    c.fillRect(0, GROUND, W, 4);
    c.strokeStyle = '#ff6a10';
    c.shadowColor = '#ff8a20';
    c.shadowBlur = 12;
    c.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      let x = R() * W,
        y = GROUND + 10 + R() * 80;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += 20 + R() * 30;
        y += (R() - 0.5) * 20;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.shadowBlur = 0;
  },
  void(c, R) {
    skyGrad(c, ['#05010d', '#1a0630', '#2a0a48']);
    starsP(c, R, 320, 760, 1);
    for (let i = 0; i < 6; i++) {
      const col = ['rgba(176,77,255,.22)', 'rgba(255,59,107,.16)', 'rgba(98,240,221,.12)'][i % 3];
      glowBlob(c, R() * W, R() * 600, 200 + R() * 260, col);
    }
    c.strokeStyle = 'rgba(200,150,255,.25)';
    c.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(W / 2, 330, 260 + i * 60, Math.PI * (0.9 + R() * 0.2), Math.PI * (2.1 - R() * 0.2));
      c.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const x = R() * W,
        y = 120 + R() * 520,
        r = 8 + R() * 30;
      c.fillStyle = '#1a0a2a';
      c.beginPath();
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU,
          rr = r * (0.7 + R() * 0.5);
        c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.fill();
      c.strokeStyle = 'rgba(176,77,255,.5)';
      c.lineWidth = 1.5;
      c.stroke();
    }
    const g = c.createLinearGradient(0, GROUND, 0, H);
    g.addColorStop(0, '#2a1a3a');
    g.addColorStop(0.3, '#160a24');
    g.addColorStop(1, '#05010d');
    c.fillStyle = g;
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = '#5a3a7a';
    c.fillRect(0, GROUND, W, 4);
    c.strokeStyle = '#b04dff';
    c.shadowColor = '#b04dff';
    c.shadowBlur = 10;
    c.lineWidth = 2.5;
    for (let i = 0; i < 9; i++) {
      let x = R() * W,
        y = GROUND + 12 + R() * 80;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 4; k++) {
        x += 20 + R() * 30;
        y += (R() - 0.5) * 20;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(246,196,83,.55)';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(W / 2, GROUND + 8, 160, 22, 0, 0, TAU);
    c.stroke();
  },
  heaven(c, R) {
    // above the clouds: a golden sky, a blinding light far away, marble ruins floating among the clouds
    skyGrad(c, ['#3a5aa8', '#8aa8e8', '#ffd9a8', '#fff2d0']);
    glowBlob(c, W * 0.62, 240, 520, 'rgba(255,240,190,.55)');
    glowBlob(c, W * 0.62, 240, 220, 'rgba(255,255,240,.7)');
    c.save();
    c.translate(W * 0.62, 240);
    for (let i = 0; i < 18; i++) {
      c.rotate(TAU / 18);
      c.fillStyle = i % 2 ? 'rgba(255,245,200,.16)' : 'rgba(255,230,160,.1)';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(1400, -60);
      c.lineTo(1400, 60);
      c.closePath();
      c.fill();
    }
    c.restore();
    const cloud = (x, y, w, h, col) => {
      c.fillStyle = col;
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.ellipse(
          x + (i - 3) * w * 0.16 + (R() - 0.5) * w * 0.1,
          y - Math.sin((i / 6) * Math.PI) * h * 0.5,
          w * 0.2,
          h * 0.5,
          0,
          0,
          TAU
        );
        c.fill();
      }
    };
    for (let i = 0; i < 7; i++)
      cloud(R() * W, 120 + R() * 220, 300 + R() * 260, 70 + R() * 40, 'rgba(255,255,255,.45)');
    // floating marble pillars and broken arches
    for (let i = 0; i < 5; i++) {
      const x = 120 + i * 300 + R() * 80,
        y = 360 + R() * 160,
        h = 140 + R() * 120;
      c.fillStyle = 'rgba(250,244,230,.8)';
      c.fillRect(x, y - h, 34, h);
      c.fillStyle = 'rgba(220,210,190,.8)';
      c.fillRect(x - 8, y - h - 14, 50, 14);
      c.fillRect(x - 8, y, 50, 12);
      c.strokeStyle = 'rgba(200,190,170,.6)';
      c.lineWidth = 2;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(x + k * 8.5, y - h);
        c.lineTo(x + k * 8.5, y);
        c.stroke();
      }
      cloud(x + 17, y + 30, 160, 40, 'rgba(255,255,255,.7)');
    }
    for (let i = 0; i < 6; i++)
      cloud(R() * W, 520 + R() * 120, 360 + R() * 300, 90 + R() * 40, 'rgba(255,250,240,.75)');
    // the floor: a sea of clouds with a golden path
    const g = c.createLinearGradient(0, GROUND - 30, 0, H);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(0.4, '#f2e6d0');
    g.addColorStop(1, '#d8c6a8');
    c.fillStyle = g;
    c.fillRect(0, GROUND, W, H - GROUND);
    for (let x = -40; x < W + 60; x += 70 + R() * 40) {
      c.fillStyle = 'rgba(255,255,255,.95)';
      c.beginPath();
      c.ellipse(x, GROUND + 6, 60 + R() * 30, 22 + R() * 10, 0, 0, TAU);
      c.fill();
    }
    c.strokeStyle = 'rgba(255,200,90,.7)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, GROUND + 40);
    c.quadraticCurveTo(W / 2, GROUND + 20, W, GROUND + 40);
    c.stroke();
    c.strokeStyle = 'rgba(255,215,110,.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.ellipse(W / 2, GROUND + 60, 120 + i * 90, 14 + i * 4, 0, 0, Math.PI);
      c.stroke();
    }
  },
  sunset(c, R) {
    skyGrad(c, ['#2a1a5a', '#8a3a7a', '#ff7a5a', '#ffc77a']);
    glowBlob(c, 1180, 470, 420, 'rgba(255,220,140,.45)');
    c.fillStyle = '#ffe6a0';
    c.beginPath();
    c.arc(1180, 480, 90, 0, TAU);
    c.fill();
    for (let i = 0; i < 6; i++) {
      const x = R() * W,
        y = 120 + R() * 260,
        w = 160 + R() * 200;
      c.fillStyle = `rgba(255,${(150 + R() * 60) | 0},${(160 + R() * 60) | 0},.55)`;
      c.beginPath();
      c.ellipse(x, y, w, 18 + R() * 14, 0, 0, TAU);
      c.ellipse(x + w * 0.3, y - 12, w * 0.5, 16, 0, 0, TAU);
      c.fill();
    }
    ridgeP(c, R, 620, 120, '#7a3a6a', 160);
    c.fillStyle = '#5a2a5a';
    const cx = 360,
      cy = 600;
    c.fillRect(cx, cy - 90, 140, 90);
    [
      [cx - 12, cy - 150, 36],
      [cx + 54, cy - 190, 30],
      [cx + 112, cy - 140, 34],
    ].forEach(([x, y, w]) => {
      c.fillRect(x, y, w, cy - y);
      c.beginPath();
      c.moveTo(x - 6, y);
      c.lineTo(x + w / 2, y - 50);
      c.lineTo(x + w + 6, y);
      c.fill();
    });
    ridgeP(c, R, 700, 80, '#4a2048', 120);
    pines(c, R, GROUND - 20, GROUND, 40, 90, '#3a1838', 40);
    groundP(c, R, ['#7aa84a', '#4f7a34', '#28401c'], '#a8d06a', '#b8e07a');
  },
};
function groundP(c, R, cols, top, blade) {
  const g = c.createLinearGradient(0, GROUND, 0, H);
  g.addColorStop(0, cols[0]);
  g.addColorStop(0.25, cols[1]);
  g.addColorStop(1, cols[2]);
  c.fillStyle = g;
  c.fillRect(0, GROUND, W, H - GROUND);
  c.fillStyle = top;
  c.fillRect(0, GROUND, W, 5);
  c.strokeStyle = blade;
  c.lineWidth = 2;
  for (let x = 0; x < W; x += 9 + R() * 10) {
    c.beginPath();
    c.moveTo(x, GROUND + 2);
    c.lineTo(x + R() * 6 - 3, GROUND - 6 - R() * 8);
    c.stroke();
  }
  c.fillStyle = 'rgba(0,0,0,.18)';
  for (let i = 0; i < 40; i++) {
    c.beginPath();
    c.ellipse(R() * W, GROUND + 20 + R() * 90, 6 + R() * 14, 3 + R() * 6, 0, 0, TAU);
    c.fill();
  }
}
function paintBG(t) {
  const c = BG.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  PAINT[t](c, seeded(7));
  paintVignette(t);
}
// Theme ambient particles (called every frame by update).
function themeAmbient(dt) {
  const t = G.theme,
    dk = G.blood > 0.5;
  if (t === 'snow') {
    if (Math.random() < dt * 22)
      part('snow', rnd(-100, W), -10, rnd(-40, 10), rnd(50, 110), 9, rnd(2, 4.5), '#ffffff', {
        vr: rnd(-2, 2),
      });
  } else if (t === 'volcano') {
    if (Math.random() < dt * 14)
      part(
        'fire',
        rnd(0, W),
        GROUND + 4,
        rnd(-20, 20),
        rnd(-160, -60),
        rnd(1, 2.2),
        rnd(2, 4),
        'orange'
      );
    if (Math.random() < dt * 4)
      part(
        'smoke',
        rnd(0, W),
        GROUND,
        rnd(-10, 10),
        rnd(-40, -20),
        4,
        rnd(20, 40),
        'rgba(40,20,20,.25)'
      );
  } else if (t === 'sunset') {
    if (Math.random() < dt * 2)
      part(
        'leaf',
        W + 20,
        rnd(200, 700),
        rnd(-160, -80),
        rnd(-20, 30),
        12,
        rnd(4, 7),
        ['#ffb36b', '#ff8ac0', '#ffd76e'][(Math.random() * 3) | 0],
        { vr: rnd(-3, 3) }
      );
  } else if (t === 'void') {
    if (Math.random() < dt * 6)
      part(
        'spark',
        rnd(0, W),
        rnd(100, 760),
        rnd(-20, 20),
        rnd(-30, -10),
        rnd(1.5, 3),
        rnd(2, 4),
        ['#c9a6ff', '#ff6fae', '#62f0dd'][(Math.random() * 3) | 0]
      );
  } else if (Math.random() < dt * (t === 'forest' ? 5 : 2.5))
    part(
      'fly',
      rnd(200, W),
      rnd(480, 760),
      rnd(-15, 15),
      rnd(-10, 10),
      rnd(3, 6),
      3,
      dk ? '#ff6b8a' : t === 'forest' ? '#8ffcef' : '#e4ff8a'
    );
}
// Moon or sun, drawn on the background canvas (tinted red for the dark mage).
function drawSky(c) {
  const T = THEMES[G.theme] || THEMES.night,
    b = G.blood;
  if (T.sun) {
    if (b > 0.01) {
      c.fillStyle = `rgba(120,0,30,${0.25 * b})`;
      c.fillRect(0, 0, W, GROUND);
    }
    return;
  }
  const col = b > 0.01 ? mix(T.moon, '#ff3b4a', b) : T.moon;
  const g = c.createRadialGradient(1320, 150, 10, 1320, 150, 230);
  g.addColorStop(0, hexA(mix(T.moon, '#ff2040', b), 0.5));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.fillRect(1080, 0, 500, 400);
  c.fillStyle = col;
  c.beginPath();
  c.arc(1320, 150, 66, 0, TAU);
  c.fill();
  c.fillStyle = hexA(mix('#c8b48c', '#7a1020', b), 0.35);
  [
    [1300, 130, 14],
    [1345, 170, 10],
    [1330, 120, 7],
    [1295, 178, 8],
  ].forEach(([x, y, r]) => {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  });
  if (b > 0.01) {
    c.fillStyle = `rgba(120,0,30,${0.18 * b})`;
    c.fillRect(0, 0, W, GROUND);
  }
}
// Vignette + colour grade, drawn over the game.
const VIG = document.createElement('canvas');
VIG.width = W / 4;
VIG.height = H / 4;
function paintVignette(t) {
  const c = VIG.getContext('2d'),
    w = VIG.width,
    h = VIG.height;
  c.clearRect(0, 0, w, h);
  const tint =
    {
      night: '20,8,60',
      forest: '0,30,30',
      snow: '10,30,70',
      volcano: '60,6,0',
      sunset: '70,20,40',
      void: '40,0,60',
      heaven: '120,80,20',
    }[t] || '20,8,60';
  const g = c.createRadialGradient(w / 2, h * 0.55, h * 0.35, w / 2, h * 0.55, w * 0.62);
  g.addColorStop(0, `rgba(${tint},0)`);
  g.addColorStop(1, `rgba(${tint},.55)`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
