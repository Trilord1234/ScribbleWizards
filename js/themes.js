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
  if (G.mode === 'duel') return PVP.cur().theme;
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
// the painter of each world (forest, night, sunset, volcano, void and heaven: art-backgrounds.js)
const PAINT = {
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
