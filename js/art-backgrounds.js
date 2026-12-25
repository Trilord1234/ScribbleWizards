/* Scribble Wizards — art-backgrounds.js
   5.0.0 art: the painted backgrounds of the forest, night, sunset, volcano, void and heaven worlds. */
/* ---------- art: backgrounds ---------- */
// The world backgrounds, redrawn for 5.0.0 (forest, night, sunset, volcano, void, heaven; snow is unchanged).
// PAINT[theme](c, R) is painted once into the BG canvas by paintBG(), so nothing here runs every frame.
// Loaded before the first paintBG() call (render.js paints the menu background when it loads).
(function () {
  'use strict';
  const OL = '#1a1030';
  const rr = (R, a, b) => a + R() * (b - a);
  const lerp = (a, b, k) => a + (b - a) * k;

  /* ---------------- shared painting helpers (paint-once only) ---------------- */
  function vgrad(c, y0, y1, stops) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) =>
      g.addColorStop(Array.isArray(s) ? s[0] : i / (stops.length - 1), Array.isArray(s) ? s[1] : s)
    );
    return g;
  }
  function radial(c, x, y, r, col, a0 = 0) {
    const g = c.createRadialGradient(x, y, r * a0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // a soft rolling hill line (smooth, no spikes)
  function hills(c, R, base, amp, col, step, x0 = -60) {
    const pts = [];
    for (let x = x0; x <= W + step; x += step * (0.7 + R() * 0.6)) pts.push([x, base - R() * amp]);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x0, GROUND + 2);
    c.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [px, py] = pts[i - 1],
        [x, y] = pts[i];
      c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
    }
    c.lineTo(W + step, pts[pts.length - 1][1]);
    c.lineTo(W + step, GROUND + 2);
    c.closePath();
    c.fill();
    return pts;
  }
  // a fir with 3 rounded tiers
  function fir(c, x, b, h, col, hi) {
    const w = h * 0.34;
    c.fillStyle = col;
    c.fillRect(x - h * 0.03, b - h * 0.12, h * 0.06, h * 0.14);
    for (let k = 0; k < 3; k++) {
      const top = b - h + k * h * 0.22,
        bot = b - h * 0.1 - (2 - k) * h * 0.2,
        ww = w * (0.55 + k * 0.25);
      c.beginPath();
      c.moveTo(x, top);
      c.quadraticCurveTo(x + ww * 0.35, top + (bot - top) * 0.45, x + ww, bot - 2);
      c.quadraticCurveTo(x, bot + h * 0.06, x - ww, bot - 2);
      c.quadraticCurveTo(x - ww * 0.35, top + (bot - top) * 0.45, x, top);
      c.fill();
    }
    if (hi) {
      c.fillStyle = hi;
      for (let k = 0; k < 3; k++) {
        const top = b - h + k * h * 0.22,
          bot = b - h * 0.1 - (2 - k) * h * 0.2,
          ww = w * (0.55 + k * 0.25);
        c.beginPath();
        c.moveTo(x, top + 3);
        c.quadraticCurveTo(x - ww * 0.3, top + (bot - top) * 0.45, x - ww * 0.8, bot - 3);
        c.quadraticCurveTo(x - ww * 0.35, bot - 2, x - ww * 0.15, bot - (bot - top) * 0.35);
        c.closePath();
        c.fill();
      }
    }
  }
  // a round leafy tree (3 lobes)
  function leafy(c, x, b, r, col, hi, trunk) {
    c.fillStyle = trunk || col;
    c.beginPath();
    c.moveTo(x - r * 0.14, b);
    c.lineTo(x - r * 0.08, b - r * 1.1);
    c.lineTo(x + r * 0.08, b - r * 1.1);
    c.lineTo(x + r * 0.14, b);
    c.fill();
    c.fillStyle = col;
    c.beginPath();
    c.arc(x - r * 0.45, b - r * 1.25, r * 0.6, 0, TAU);
    c.arc(x + r * 0.45, b - r * 1.2, r * 0.62, 0, TAU);
    c.arc(x, b - r * 1.7, r * 0.72, 0, TAU);
    c.fill();
    if (hi) {
      c.fillStyle = hi;
      c.beginPath();
      c.arc(x - r * 0.2, b - r * 1.95, r * 0.32, 0, TAU);
      c.arc(x - r * 0.6, b - r * 1.4, r * 0.22, 0, TAU);
      c.fill();
    }
  }
  // puffy opaque cumulus: one union path of bumps on a flat-ish base, lit top / tinted underside
  function cumulus(c, R, x, y, w, h, top, under, rim) {
    const n = 4 + ((w / 90) | 0),
      bumps = [];
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        bx = x - w / 2 + w * (0.1 + k * 0.8),
        br = h * (0.45 + Math.sin(k * Math.PI) * 0.55) * rr(R, 0.8, 1.05);
      bumps.push([bx, y - br * 0.55, br]);
    }
    const path = (dx, dy) => {
      c.beginPath();
      for (const [bx, by, br] of bumps) {
        c.moveTo(bx + br + dx, by + dy);
        c.arc(bx + dx, by + dy, br, 0, TAU);
      }
      c.moveTo(x - w / 2 + dx, y + dy);
      c.roundRect(x - w / 2 + dx, y - h * 0.5 + dy, w, h * 0.5 + 2, h * 0.25);
    };
    c.save();
    path(0, 0);
    c.fillStyle = under;
    c.fill();
    c.clip();
    path(0, -h * 0.22);
    c.fillStyle = top;
    c.fill();
    if (rim) {
      path(-h * 0.06, -h * 0.42);
      c.fillStyle = rim;
      c.fill();
    }
    c.restore();
  }
  // a fairy-tale castle silhouette: keep + 3 towers with leaning cone roofs, flag, arched lit windows
  function castle(c, cx, by, s, body, roof, light, glow) {
    c.save();
    c.translate(cx, by);
    c.scale(s, s);
    const towers = [
      [-62, 150, 30, -0.06],
      [6, 205, 36, 0.05],
      [70, 132, 28, 0.08],
    ];
    // windows glow first (behind)
    for (const [x, h] of towers) radial(c, x, -h + 40, 46, glow);
    radial(c, 0, -50, 90, glow);
    c.fillStyle = body;
    // keep with crenellations
    c.beginPath();
    c.moveTo(-82, 0);
    c.lineTo(-82, -78);
    for (let i = 0; i < 9; i++) {
      const x = -82 + i * 20.5;
      c.lineTo(x, -86);
      c.lineTo(x + 10, -86);
      c.lineTo(x + 10, -78);
      c.lineTo(x + 20.5, -78);
    }
    c.lineTo(102, 0);
    c.closePath();
    c.fill();
    for (const [x, h, w, lean] of towers) {
      c.fillStyle = body;
      c.beginPath();
      c.moveTo(x - w / 2, 0);
      c.lineTo(x - w / 2, -h);
      c.lineTo(x + w / 2, -h);
      c.lineTo(x + w / 2, 0);
      c.fill();
      // little ledge under the roof
      c.fillRect(x - w / 2 - 4, -h - 2, w + 8, 7);
      // cone roof, slightly leaning
      const tipX = x + lean * 160,
        tipY = -h - w * 1.7;
      c.fillStyle = roof;
      c.beginPath();
      c.moveTo(x - w / 2 - 7, -h + 1);
      c.quadraticCurveTo(x - w * 0.2, -h - w * 0.6, tipX, tipY);
      c.quadraticCurveTo(x + w * 0.25, -h - w * 0.6, x + w / 2 + 7, -h + 1);
      c.quadraticCurveTo(x, -h + 6, x - w / 2 - 7, -h + 1);
      c.fill();
      // flag on the tallest
      if (h > 180) {
        c.strokeStyle = roof;
        c.lineWidth = 2.5;
        c.beginPath();
        c.moveTo(tipX, tipY + 2);
        c.lineTo(tipX, tipY - 26);
        c.stroke();
        c.fillStyle = light;
        c.globalAlpha = 0.85;
        c.beginPath();
        c.moveTo(tipX, tipY - 26);
        c.quadraticCurveTo(tipX + 12, tipY - 28, tipX + 22, tipY - 20);
        c.quadraticCurveTo(tipX + 12, tipY - 18, tipX, tipY - 14);
        c.fill();
        c.globalAlpha = 1;
      }
      // arched windows
      c.fillStyle = light;
      const win = (wx, wy, ww, wh) => {
        c.beginPath();
        c.moveTo(wx - ww / 2, wy + wh);
        c.lineTo(wx - ww / 2, wy + ww / 2);
        c.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0);
        c.lineTo(wx + ww / 2, wy + wh);
        c.closePath();
        c.fill();
      };
      win(x, -h + 22, 10, 18);
      if (h > 140) win(x, -h + 70, 9, 15);
    }
    // gate
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.moveTo(-14, 0);
    c.lineTo(-14, -26);
    c.arc(0, -26, 14, Math.PI, 0);
    c.lineTo(14, 0);
    c.fill();
    c.fillStyle = light;
    for (const wx of [-44, 46]) {
      c.beginPath();
      c.moveTo(wx - 5, -40);
      c.lineTo(wx - 5, -52);
      c.arc(wx, -52, 5, Math.PI, 0);
      c.lineTo(wx + 5, -40);
      c.fill();
    }
    c.restore();
  }
  // soft lighter ground strip with a highlight line on top (outline-free)
  function groundStrip(c, R, top, body, deep, line, blades, bladeCol) {
    c.fillStyle = vgrad(c, GROUND, H, [
      [0, top],
      [0.22, body],
      [1, deep],
    ]);
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = line;
    c.fillRect(0, GROUND, W, 4);
    if (blades) {
      c.strokeStyle = bladeCol;
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (let x = 0; x < W; x += 9 + R() * 10) {
        c.beginPath();
        c.moveTo(x, GROUND + 2);
        c.quadraticCurveTo(x + 1, GROUND - 4, x + R() * 6 - 3, GROUND - 5 - R() * 7);
        c.stroke();
      }
      c.lineCap = 'butt';
    }
  }
  function speckles(c, R, n, col, y0, y1, rx0, rx1) {
    c.fillStyle = col;
    for (let i = 0; i < n; i++) {
      c.beginPath();
      c.ellipse(R() * W, rr(R, y0, y1), rr(R, rx0, rx1), rr(R, rx0, rx1) * 0.4, 0, 0, TAU);
      c.fill();
    }
  }

  /* ================= FOREST (level 1) ================= */
  PAINT.forest = function (c, R) {
    const R2 = seeded(31);
    c.fillStyle = vgrad(c, 0, GROUND, [
      [0, '#0d2436'],
      [0.45, '#17404e'],
      [0.8, '#255c5e'],
      [1, '#2f6c64'],
    ]);
    c.fillRect(0, 0, W, H);
    starsP(c, R2, 120, 360, 0.7);
    radial(c, 1320, 150, 300, 'rgba(210,255,230,.20)');
    // soft moon rays: wide wedges fading out with distance
    for (const [ang, w] of [
      [2.2, 0.07],
      [2.55, 0.06],
    ]) {
      const g = c.createRadialGradient(1320, 150, 60, 1320, 150, 1200);
      g.addColorStop(0, 'rgba(216,255,240,.05)');
      g.addColorStop(1, 'rgba(216,255,240,0)');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(1320, 150);
      c.lineTo(1320 + Math.cos(ang - w) * 1500, 150 + Math.sin(ang - w) * 1500);
      c.lineTo(1320 + Math.cos(ang + w) * 1500, 150 + Math.sin(ang + w) * 1500);
      c.fill();
    }
    // far hills + far trees (misty)
    hills(c, R2, 560, 70, '#2a5e60', 220);
    for (let x = -30; x < W + 40; x += rr(R2, 30, 60)) {
      const h = rr(R2, 120, 220),
        b = rr(R2, 600, 640);
      if (R2() < 0.3) leafy(c, x, b, h * 0.32, '#2a5c5e', null);
      else fir(c, x, b, h, '#2a5c5e');
    }
    c.fillStyle = vgrad(c, 520, 680, [
      'rgba(120,200,190,0)',
      'rgba(120,200,190,.18)',
      'rgba(120,200,190,0)',
    ]);
    c.fillRect(0, 520, W, 160);
    // mid trees
    for (let x = -20; x < W + 40; x += rr(R2, 42, 80)) {
      const h = rr(R2, 150, 250),
        b = rr(R2, 680, 710);
      if (R2() < 0.35) leafy(c, x, b, h * 0.3, '#1f4a4c', '#26575a', '#1a3e40');
      else fir(c, x, b, h, '#1f4a4c', '#26575a');
    }
    // giant glowing mushrooms (calm: back layer, softened)
    for (const [x, s, cap, capHi, lean, gl] of [
      [260, 1, '#3fb8ae', '#7fe0d4', -0.08, 'rgba(120,255,230,.14)'],
      [980, 1.3, '#cf7aa2', '#f0a8c8', 0.06, 'rgba(255,150,200,.14)'],
      [1450, 0.9, '#a088e0', '#cbb8ff', -0.05, 'rgba(190,160,255,.14)'],
    ]) {
      const gy = 735,
        top = gy - 112 * s;
      radial(c, x, gy + 4, 120 * s, 'rgba(160,255,230,.16)');
      radial(c, x + lean * 110 * s, top - 20 * s, 120 * s, gl);
      // curved stem
      c.fillStyle = '#c9c2ae';
      c.beginPath();
      c.moveTo(x - 10 * s, gy);
      c.quadraticCurveTo(x - 4 * s, gy - 60 * s, x + lean * 110 * s - 7 * s, top + 6);
      c.lineTo(x + lean * 110 * s + 7 * s, top + 6);
      c.quadraticCurveTo(x + 10 * s, gy - 60 * s, x + 12 * s, gy);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(0,40,40,.18)';
      c.beginPath();
      c.moveTo(x + 2 * s, gy);
      c.quadraticCurveTo(x + 6 * s, gy - 60 * s, x + lean * 110 * s + 1 * s, top + 6);
      c.lineTo(x + lean * 110 * s + 7 * s, top + 6);
      c.quadraticCurveTo(x + 10 * s, gy - 60 * s, x + 12 * s, gy);
      c.fill();
      // domed cap with rim
      const cx = x + lean * 110 * s,
        rw = 66 * s,
        rh = 46 * s;
      c.fillStyle = cap;
      c.beginPath();
      c.moveTo(cx - rw, top + 4);
      c.bezierCurveTo(cx - rw, top - rh * 1.15, cx + rw, top - rh * 1.15, cx + rw, top + 4);
      c.quadraticCurveTo(cx, top + 16 * s, cx - rw, top + 4);
      c.fill();
      c.fillStyle = 'rgba(0,30,40,.22)';
      c.beginPath();
      c.moveTo(cx - rw, top + 4);
      c.quadraticCurveTo(cx, top + 16 * s, cx + rw, top + 4);
      c.quadraticCurveTo(cx, top - 2 * s, cx - rw, top + 4);
      c.fill();
      c.fillStyle = capHi;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.ellipse(cx - rw * 0.35, top - rh * 0.55, rw * 0.28, rh * 0.18, -0.5, 0, TAU);
      c.fill();
      c.globalAlpha = 0.9;
      c.fillStyle = '#f4fff8';
      for (const [dx, dy, r] of [
        [-0.45, -0.25, 7],
        [0.05, -0.62, 8],
        [0.5, -0.3, 6],
        [0.15, -0.15, 4.5],
        [-0.15, -0.5, 4],
      ]) {
        c.beginPath();
        c.ellipse(cx + dx * rw, top + dy * rh, r * s, r * s * 0.8, 0, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    // near trees: lower band, rounded, darker
    for (let x = -10; x < W + 30; x += rr(R2, 50, 95)) {
      const h = rr(R2, 90, 150);
      if (R2() < 0.4) leafy(c, x, GROUND + 4, h * 0.3, '#163638', '#1d4446', '#13302f');
      else fir(c, x, GROUND + 4, h, '#163638', '#1d4446');
    }
    // bushes hugging the ground line
    c.fillStyle = '#1e4a36';
    for (let x = -20; x < W + 40; x += rr(R2, 60, 120)) {
      const r = rr(R2, 14, 26);
      c.beginPath();
      c.arc(x, GROUND + 2, r, Math.PI, 0);
      c.arc(x + r * 0.9, GROUND + 2, r * 0.7, Math.PI, 0);
      c.fill();
    }
    // ground: warm moss
    groundStrip(c, R, '#4f7430', '#3a5a26', '#1e3014', '#8fc450', true, '#86bc48');
    speckles(c, R2, 30, 'rgba(20,40,10,.22)', GROUND + 22, H - 10, 6, 18);
    speckles(c, R2, 24, 'rgba(160,220,110,.10)', GROUND + 14, H - 20, 8, 22);
    // fallen log at the right edge (out of the middle lane)
    (() => {
      const lx = 1500,
        ly = GROUND + 2;
      c.fillStyle = '#5a3a22';
      c.beginPath();
      c.roundRect(lx - 70, ly - 24, 150, 24, 12);
      c.fill();
      c.fillStyle = '#6e4a2c';
      c.fillRect(lx - 64, ly - 22, 140, 6);
      c.fillStyle = '#c8a070';
      c.beginPath();
      c.ellipse(lx - 70, ly - 12, 8, 12, 0, 0, TAU);
      c.fill();
      c.strokeStyle = '#8a6040';
      c.lineWidth = 1.5;
      c.beginPath();
      c.ellipse(lx - 70, ly - 12, 4, 6.5, 0, 0, TAU);
      c.stroke();
      c.fillStyle = '#5a9a3a';
      c.beginPath();
      c.ellipse(lx - 10, ly - 24, 26, 6, 0, Math.PI, 0);
      c.ellipse(lx + 40, ly - 24, 16, 5, 0, Math.PI, 0);
      c.fill();
    })();
    // flowers (edges only)
    for (let i = 0; i < 22; i++) {
      const x = i < 11 ? rr(R2, 10, 360) : rr(R2, 1240, 1590),
        y = GROUND + rr(R2, 8, 40),
        col = ['#ff9ad0', '#fff07a', '#9fe3ff', '#ffffff'][i % 4];
      c.strokeStyle = '#3f7a2e';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y - 10);
      c.stroke();
      c.fillStyle = col;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        c.beginPath();
        c.arc(x + Math.cos(a) * 3.2, y - 11 + Math.sin(a) * 3.2, 2.4, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#ffd040';
      c.beginPath();
      c.arc(x, y - 11, 1.8, 0, TAU);
      c.fill();
    }
    // a few static fireflies
    for (let i = 0; i < 16; i++) {
      const x = R2() * W,
        y = rr(R2, 430, 740);
      radial(c, x, y, 10, 'rgba(255,246,160,.35)');
      c.fillStyle = '#fff6a0';
      c.beginPath();
      c.arc(x, y, 1.8, 0, TAU);
      c.fill();
    }
  };

  /* ================= NIGHT: same sky/moon/pines/ground, new castle + aurora curtains ================= */
  function aurora(c, R2, x0, x1, base, amp, f, ph, col, hMin, hMax, aMax) {
    for (let x = x0; x < x1; x += 3) {
      const k = (x - x0) / (x1 - x0),
        y = base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 1.3) * amp * 0.3,
        h = hMin + (hMax - hMin) * (0.5 + 0.5 * Math.sin(x * 0.013 + ph * 2)),
        fade = Math.sin(k * Math.PI),
        streak = 0.45 + 0.55 * Math.abs(Math.sin(x * 0.11 + ph) * Math.sin(x * 0.037 + 1));
      const g = c.createLinearGradient(0, y - h, 0, y + 10);
      g.addColorStop(0, col + '0)');
      g.addColorStop(0.75, col + (aMax * fade * streak).toFixed(3) + ')');
      g.addColorStop(1, col + '0)');
      c.fillStyle = g;
      c.fillRect(x, y - h, 3.2, h + 10);
    }
  }
  PAINT.night = function (c, R) {
    skyGrad(c, ['#0a0724', '#24195a', '#5a3a8c']);
    starsP(c, R, 260, 600);
    const R2 = seeded(41);
    aurora(c, R2, -40, 1250, 230, 34, 0.0042, 0.4, 'rgba(95,211,198,', 70, 150, 0.24);
    aurora(c, R2, 150, 1650, 190, 28, 0.0036, 2.1, 'rgba(120,230,200,', 60, 120, 0.18);
    aurora(c, R2, 300, 1100, 265, 22, 0.005, 4.0, 'rgba(255,111,174,', 40, 80, 0.1);
    ridgeP(c, R, 600, 180, '#2c2168', 120);
    c.fillStyle = '#2c2168';
    c.beginPath();
    c.ellipse(1145, 604, 120, 26, 0, Math.PI, 0);
    c.fill();
    castle(c, 1140, 598, 0.82, '#241a52', '#1e1548', '#ffd27a', 'rgba(255,210,122,.16)');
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
  };

  /* ================= SUNSET: same sun/gradient/hills/ground, puffy clouds, fairy castle, sun halo ================= */
  PAINT.sunset = function (c, R) {
    skyGrad(c, ['#2a1a5a', '#8a3a7a', '#ff7a5a', '#ffc77a']);
    // soft rays from the sun over the hills
    c.save();
    c.globalAlpha = 0.07;
    c.fillStyle = '#fff0c0';
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.12 + i * 0.15),
        w = 0.03;
      c.beginPath();
      c.moveTo(1180, 480);
      c.lineTo(1180 + Math.cos(a - w) * 1600, 480 + Math.sin(a - w) * 1600);
      c.lineTo(1180 + Math.cos(a + w) * 1600, 480 + Math.sin(a + w) * 1600);
      c.fill();
    }
    c.restore();
    glowBlob(c, 1180, 470, 420, 'rgba(255,220,140,.45)');
    radial(c, 1180, 480, 162, 'rgba(255,224,160,.35)');
    c.fillStyle = '#ffe6a0';
    c.beginPath();
    c.arc(1180, 480, 90, 0, TAU);
    c.fill();
    radial(c, 1166, 464, 34, 'rgba(255,255,235,.45)');
    // the old flat clouds used 6 random numbers each: burn them so the hills keep their shape
    for (let i = 0; i < 36; i++) R();
    const R2 = seeded(52);
    for (const [x, y, w, h] of [
      [180, 170, 300, 70],
      [620, 120, 240, 56],
      [960, 230, 360, 80],
      [1420, 150, 260, 60],
      [420, 330, 220, 50],
    ])
      cumulus(c, R2, x, y, w, h, '#ffc8a8', '#b0608a', 'rgba(255,224,200,.35)');
    ridgeP(c, R, 620, 120, '#7a3a6a', 160);
    castle(c, 430, 660, 0.85, '#4a2050', '#3c1844', '#ffd27a', 'rgba(255,210,122,.14)');
    ridgeP(c, R, 700, 80, '#4a2048', 120);
    pines(c, R, GROUND - 20, GROUND, 40, 90, '#3a1838', 40);
    groundP(c, R, ['#7aa84a', '#4f7a34', '#28401c'], '#a8d06a', '#b8e07a');
  };

  /* ================= VOLCANO ================= */
  function river(c, pts, w0, w1, col) {
    // a thick tapering ribbon along a polyline (smoothed)
    const L = [],
      Rt = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i],
        q = pts[Math.min(pts.length - 1, i + 1)],
        o = pts[Math.max(0, i - 1)],
        dx = q[0] - o[0],
        dy = q[1] - o[1],
        d = Math.hypot(dx, dy) || 1,
        w = lerp(w0, w1, i / (pts.length - 1)) / 2;
      L.push([p[0] - (dy / d) * w, p[1] + (dx / d) * w]);
      Rt.push([p[0] + (dy / d) * w, p[1] - (dx / d) * w]);
    }
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++)
      c.quadraticCurveTo(
        L[i - 1][0],
        L[i - 1][1],
        (L[i - 1][0] + L[i][0]) / 2,
        (L[i - 1][1] + L[i][1]) / 2
      );
    const e = pts[pts.length - 1];
    c.lineTo(e[0], e[1] + w1 * 0.3);
    for (let i = Rt.length - 1; i > 0; i--)
      c.quadraticCurveTo(
        Rt[i][0],
        Rt[i][1],
        (Rt[i - 1][0] + Rt[i][0]) / 2,
        (Rt[i - 1][1] + Rt[i][1]) / 2
      );
    c.lineTo(Rt[0][0], Rt[0][1]);
    c.closePath();
    c.fill();
  }
  PAINT.volcano = function (c, R) {
    const R2 = seeded(63);
    c.fillStyle = vgrad(c, 0, GROUND, [
      [0, '#2a0f1e'],
      [0.5, '#4a1620'],
      [1, '#7a2416'],
    ]);
    c.fillRect(0, 0, W, H);
    starsP(c, R2, 50, 260, 0.4);
    radial(c, 820, 300, 380, 'rgba(255,110,40,.28)');
    // ash plume drifting to the upper left (away from the moon)
    for (let i = 0; i < 22; i++) {
      const k = i / 21,
        x = 820 - k * 520 + Math.sin(k * 5) * 30,
        y = 280 - k * 230,
        r = 30 + k * 90;
      c.fillStyle = `rgba(${(74 - k * 20) | 0},${(48 - k * 14) | 0},${(64 - k * 10) | 0},${0.55 - k * 0.3})`;
      c.beginPath();
      c.arc(x + rr(R2, -20, 20), y + rr(R2, -12, 12), r, 0, TAU);
      c.fill();
    }
    // the cone: slightly concave sides
    const cone = () => {
      c.beginPath();
      c.moveTo(340, GROUND);
      c.quadraticCurveTo(640, 560, 712, 304);
      c.quadraticCurveTo(820, 290, 928, 304);
      c.quadraticCurveTo(1000, 560, 1320, GROUND);
      c.closePath();
    };
    cone();
    c.fillStyle = vgrad(c, 300, GROUND, ['#4a2226', '#3a1a1e', '#2a1216']);
    c.fill();
    c.save();
    cone();
    c.clip();
    c.fillStyle = 'rgba(10,0,4,.28)';
    c.beginPath();
    c.moveTo(860, 300);
    c.quadraticCurveTo(930, 560, 1100, GROUND);
    c.lineTo(1400, GROUND);
    c.lineTo(1000, 280);
    c.fill();
    c.fillStyle = '#5a2a2a';
    c.fillRect(600, 296, 400, 22);
    radial(c, 820, 312, 150, 'rgba(255,140,40,.35)');
    // lava rivers: glow, body, bright core
    const r1 = [
        [778, 312],
        [760, 380],
        [730, 450],
        [722, 520],
        [690, 600],
        [660, 680],
      ],
      r2 = [
        [870, 312],
        [892, 380],
        [900, 450],
        [940, 520],
        [968, 600],
      ];
    for (const [pts, w0, w1] of [
      [r1, 30, 14],
      [r2, 24, 10],
    ]) {
      for (const p of pts) radial(c, p[0], p[1], 46, 'rgba(255,90,20,.18)');
      river(c, pts, w0, w1, '#e8461a');
      river(c, pts, w0 * 0.55, w1 * 0.45, '#ff9a2a');
      river(c, pts, w0 * 0.22, w1 * 0.18, '#ffd060');
    }
    c.restore();
    // crater
    c.fillStyle = '#2a1014';
    c.beginPath();
    c.ellipse(820, 304, 108, 16, 0, 0, TAU);
    c.fill();
    const cg = c.createRadialGradient(820, 306, 4, 820, 306, 96);
    cg.addColorStop(0, '#ffe080');
    cg.addColorStop(0.45, '#ffb03a');
    cg.addColorStop(1, '#ff5a1a');
    c.fillStyle = cg;
    c.beginPath();
    c.ellipse(820, 306, 96, 11, 0, 0, TAU);
    c.fill();
    // two ridge layers
    hills(c, R2, 660, 120, '#2a1218', 150);
    hills(c, R2, 735, 70, '#1c0c10', 110);
    // ground: dark basalt with a clear edge, a few glowing cracks and lava pools
    c.fillStyle = vgrad(c, GROUND, H, [
      [0, '#3a2420'],
      [0.2, '#2b1c1c'],
      [1, '#140a0a'],
    ]);
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = '#7a4430';
    c.fillRect(0, GROUND, W, 3);
    c.fillStyle = '#6a3a2a';
    c.fillRect(0, GROUND + 3, W, 2);
    c.fillStyle = 'rgba(255,170,120,.18)';
    c.fillRect(0, GROUND, W, 1.5);
    speckles(c, R2, 30, 'rgba(0,0,0,.22)', GROUND + 18, H - 8, 8, 22);
    // rocks on the edge
    c.fillStyle = '#2a1a1a';
    for (let i = 0; i < 18; i++) {
      const x = R2() * W,
        r = rr(R2, 6, 14);
      c.beginPath();
      c.ellipse(x, GROUND + 1, r, r * 0.6, 0, Math.PI, 0);
      c.fill();
    }
    for (const [x, y, rx] of [
      [330, 846, 44],
      [620, 872, 32],
      [1080, 850, 52],
      [1430, 872, 38],
    ]) {
      radial(c, x, y, rx * 2, 'rgba(255,90,20,.14)');
      c.fillStyle = '#1a0c0a';
      c.beginPath();
      c.ellipse(x, y, rx + 6, rx * 0.32 + 4, 0, 0, TAU);
      c.fill();
      const pg = c.createRadialGradient(x, y, 2, x, y, rx);
      pg.addColorStop(0, '#f0b050');
      pg.addColorStop(0.5, '#e07a24');
      pg.addColorStop(1, '#a8340e');
      c.fillStyle = pg;
      c.beginPath();
      c.ellipse(x, y, rx, rx * 0.32, 0, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(255,240,180,.4)';
      c.beginPath();
      c.ellipse(x - rx * 0.3, y - rx * 0.08, rx * 0.22, rx * 0.06, 0, 0, TAU);
      c.fill();
    }
    // floating embers
    for (let i = 0; i < 26; i++) {
      const x = R2() * W,
        y = rr(R2, 200, 760);
      radial(c, x, y, 7, 'rgba(255,150,60,.35)');
      c.fillStyle = '#ffc060';
      c.beginPath();
      c.arc(x, y, 1.6, 0, TAU);
      c.fill();
    }
  };

  /* ================= VOID ================= */
  function rock(c, R2, x, y, r, body, hi, dark, alpha) {
    const n = 11,
      pts = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + R2() * 0.25,
        q = r * rr(R2, 0.72, 1.12);
      pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.82]);
    }
    const path = () => {
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = pts[i % n],
          q = pts[(i + 1) % n],
          m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
        i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]);
      }
      c.closePath();
    };
    c.save();
    c.globalAlpha = alpha;
    path();
    c.fillStyle = body;
    c.fill();
    c.clip();
    // light rim on the upper-left, shade on the lower-right
    c.fillStyle = hi;
    c.beginPath();
    c.arc(x - r * 0.3, y - r * 0.3, r * 0.95, 0, TAU);
    c.fill();
    c.fillStyle = body;
    c.beginPath();
    c.arc(x - r * 0.05, y - r * 0.05, r * 0.92, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(10,4,24,.22)';
    c.beginPath();
    c.arc(x + r * 0.45, y + r * 0.45, r * 0.8, 0, TAU);
    c.fill();
    // craters: a main one off-centre (lower right) plus 1-2 small ones; tiny far rocks get none
    if (r >= 9) {
      const cr = [
        [0.3, 0.24, 0.3],
        [0.5, -0.3, 0.12],
      ].slice(0, r > 16 ? 2 : 1);
      for (const [dx, dy, k] of cr) {
        const cx = x + (dx + rr(R2, -0.06, 0.06)) * r,
          cy = y + (dy + rr(R2, -0.06, 0.06)) * r,
          q = r * k;
        c.fillStyle = dark;
        c.beginPath();
        c.ellipse(cx, cy, q, q * 0.72, 0, 0, TAU);
        c.fill();
        c.strokeStyle = '#5a4a80';
        c.lineWidth = Math.max(1, r * 0.05);
        c.beginPath();
        c.ellipse(cx, cy, q, q * 0.72, 0, 0.3, 2.5);
        c.stroke();
      }
    }
    c.restore();
  }
  PAINT.void = function (c, R) {
    const R2 = seeded(74);
    c.fillStyle = vgrad(c, 0, GROUND, ['#0a0618', '#140828', '#1e0b33']);
    c.fillRect(0, 0, W, H);
    starsP(c, R2, 300, 780, 1);
    // nebula clouds
    for (const [cx, cy, col, n, sp] of [
      [360, 260, 'rgba(106,42,154,.35)', 7, 220],
      [1150, 470, 'rgba(42,58,138,.35)', 7, 240],
      [800, 140, 'rgba(150,50,130,.22)', 5, 200],
    ])
      for (let i = 0; i < n; i++)
        radial(c, cx + rr(R2, -sp, sp), cy + rr(R2, -sp * 0.4, sp * 0.4), rr(R2, 140, 260), col);
    // a faint spiral galaxy behind the arena
    c.save();
    c.translate(800, 380);
    c.rotate(-0.25);
    c.scale(1, 0.42);
    radial(c, 0, 0, 220, 'rgba(200,160,255,.22)');
    radial(c, 0, 0, 60, 'rgba(255,230,255,.45)');
    for (let arm = 0; arm < 2; arm++)
      for (let i = 0; i < 520; i++) {
        const k = i / 520,
          a = arm * Math.PI + k * 3.4 * Math.PI,
          r = 30 + k * 340,
          j = (R2() - 0.5) * (12 + k * 40);
        c.fillStyle = `rgba(${(200 + R2() * 55) | 0},${(170 + R2() * 60) | 0},255,${(0.35 - k * 0.28).toFixed(3)})`;
        c.beginPath();
        c.arc(Math.cos(a) * r + j, Math.sin(a) * r + j, 1.2 + R2() * 2.2 * (1 - k), 0, TAU);
        c.fill();
      }
    c.restore();
    // asteroids, 3 depths (none on the moon)
    for (const [n, r0, r1, a, body, hi] of [
      [10, 6, 12, 0.5, '#2a2040', '#3a3058'],
      [7, 14, 24, 0.75, '#33264c', '#4a3c6c'],
      [5, 26, 40, 1, '#3a2a55', '#5a4a80'],
    ])
      for (let i = 0; i < n; i++) {
        let x = R2() * W,
          y = rr(R2, 90, 640);
        if (Math.hypot(x - 1320, y - 150) < 140) x = (x + 500) % W;
        if (Math.abs(x - 800) < 160 && y > 300) y -= 220;
        rock(c, R2, x, y, rr(R2, r0, r1), body, hi, 'rgba(10,4,24,.35)', a);
      }
    // the floor: a floating platform of dark crystal
    c.fillStyle = vgrad(c, GROUND - 60, GROUND, ['rgba(176,122,255,0)', 'rgba(176,122,255,.10)']);
    c.fillRect(0, GROUND - 60, W, 60);
    c.beginPath();
    c.moveTo(0, GROUND);
    c.lineTo(W, GROUND);
    let x = W;
    c.lineTo(W, 868);
    while (x > 0) {
      const nx = x - rr(R2, 50, 120);
      c.lineTo((x + nx) / 2, rr(R2, 872, 900));
      c.lineTo(nx, rr(R2, 852, 868));
      x = nx;
    }
    c.lineTo(0, 860);
    c.closePath();
    c.fillStyle = vgrad(c, GROUND, H, [
      [0, '#53357e'],
      [0.2, '#3c2662'],
      [1, '#22123c'],
    ]);
    c.fill();
    // crystal facets on the platform
    c.strokeStyle = 'rgba(200,160,255,.16)';
    c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const x0 = R2() * W;
      c.beginPath();
      c.moveTo(x0, GROUND + 6);
      c.lineTo(x0 + rr(R2, -40, 40), rr(R2, 830, 860));
      c.stroke();
    }
    c.fillStyle = '#b07aff';
    c.fillRect(0, GROUND, W, 3);
    c.fillStyle = 'rgba(230,200,255,.55)';
    c.fillRect(0, GROUND, W, 1);
    // crystal shards (edges only)
    for (const [sx, h, lean] of [
      [40, 46, -0.15],
      [78, 30, 0.2],
      [1490, 52, 0.1],
      [1530, 34, -0.2],
      [1566, 24, 0.25],
      [400, 18, 0.1],
      [1180, 20, -0.15],
    ]) {
      radial(c, sx, GROUND - h * 0.4, h * 1.2, 'rgba(176,122,255,.18)');
      c.fillStyle = '#4a2a7a';
      c.beginPath();
      c.moveTo(sx - h * 0.22, GROUND + 2);
      c.lineTo(sx - h * 0.2 + lean * h, GROUND - h * 0.75);
      c.lineTo(sx + lean * h * 1.3, GROUND - h);
      c.lineTo(sx + h * 0.2 + lean * h, GROUND - h * 0.7);
      c.lineTo(sx + h * 0.22, GROUND + 2);
      c.fill();
      c.fillStyle = '#8a5ac0';
      c.beginPath();
      c.moveTo(sx - h * 0.22, GROUND + 2);
      c.lineTo(sx - h * 0.2 + lean * h, GROUND - h * 0.75);
      c.lineTo(sx + lean * h * 1.3, GROUND - h);
      c.lineTo(sx, GROUND + 2);
      c.fill();
    }
  };

  /* ================= HEAVEN ================= */
  function temple(c, cx, by, s) {
    c.save();
    c.translate(cx, by);
    c.scale(s, s);
    const lit = '#f0d8a0',
      sh = '#c8a060',
      dk = '#a88450';
    // steps
    c.fillStyle = sh;
    c.fillRect(-130, -14, 260, 14);
    c.fillStyle = lit;
    c.fillRect(-120, -26, 240, 12);
    c.fillRect(-110, -36, 220, 10);
    // columns
    for (let i = 0; i < 6; i++) {
      const x = -95 + i * 38;
      c.fillStyle = lit;
      c.fillRect(x - 9, -136, 18, 100);
      c.fillStyle = sh;
      c.fillRect(x + 3, -136, 6, 100);
      c.fillStyle = lit;
      c.fillRect(x - 12, -142, 24, 7);
    }
    // architrave + pediment
    c.fillStyle = sh;
    c.fillRect(-118, -154, 236, 14);
    c.fillStyle = lit;
    c.fillRect(-118, -158, 236, 6);
    c.beginPath();
    c.moveTo(-126, -158);
    c.lineTo(0, -206);
    c.lineTo(126, -158);
    c.closePath();
    c.fill();
    c.fillStyle = sh;
    c.beginPath();
    c.moveTo(-100, -162);
    c.lineTo(0, -198);
    c.lineTo(100, -162);
    c.closePath();
    c.fill();
    c.fillStyle = '#ffe9a0';
    c.beginPath();
    c.arc(0, -176, 9, 0, TAU);
    c.fill();
    c.restore();
  }
  function column(c, x, by, h, broken) {
    const lit = '#f6eedc',
      sh = '#cbbca0',
      w = 26;
    c.fillStyle = sh;
    c.fillRect(x - w / 2 - 8, by - 12, w + 16, 12);
    c.fillStyle = lit;
    c.fillRect(x - w / 2 - 5, by - 18, w + 10, 7);
    c.fillStyle = lit;
    c.beginPath();
    c.moveTo(x - w / 2, by - 18);
    if (broken) {
      c.lineTo(x - w / 2, by - h + 6);
      c.lineTo(x - 4, by - h - 4);
      c.lineTo(x + 3, by - h + 8);
      c.lineTo(x + w / 2, by - h - 2);
    } else {
      c.lineTo(x - w / 2, by - h);
      c.lineTo(x + w / 2, by - h);
    }
    c.lineTo(x + w / 2, by - 18);
    c.closePath();
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = sh;
    c.fillRect(x + w / 2 - 8, by - h - 10, 8, h);
    c.fillStyle = 'rgba(160,140,110,.35)';
    for (const fx of [-6, 1]) c.fillRect(x + fx, by - h - 10, 2, h);
    c.restore();
    if (!broken) {
      c.fillStyle = lit;
      c.fillRect(x - w / 2 - 7, by - h - 12, w + 14, 12);
      c.fillStyle = sh;
      c.fillRect(x - w / 2 - 7, by - h - 3, w + 14, 3);
      c.fillStyle = lit;
      c.beginPath();
      c.arc(x - w / 2 - 6, by - h - 6, 5, 0, TAU);
      c.arc(x + w / 2 + 6, by - h - 6, 5, 0, TAU);
      c.fill();
    }
  }
  PAINT.heaven = function (c, R) {
    const R2 = seeded(85),
      sx = W * 0.62,
      sy = 230;
    c.fillStyle = vgrad(c, 0, GROUND, [
      [0, '#3a4a9a'],
      [0.38, '#7a7ab8'],
      [0.72, '#e8b0a0'],
      [1, '#f6d890'],
    ]);
    c.fillRect(0, 0, W, H);
    radial(c, sx, sy, 520, 'rgba(255,236,190,.42)');
    // god rays (≤ .12)
    c.save();
    c.translate(sx, sy);
    for (let i = 0; i < 14; i++) {
      c.rotate(TAU / 14);
      c.fillStyle = i % 2 ? 'rgba(255,245,210,.10)' : 'rgba(255,230,170,.06)';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(1400, -50);
      c.lineTo(1400, 50);
      c.closePath();
      c.fill();
    }
    c.restore();
    radial(c, sx, sy, 150, 'rgba(255,250,230,.7)');
    c.fillStyle = '#fff8e4';
    c.beginPath();
    c.arc(sx, sy, 44, 0, TAU);
    c.fill();
    // high wisps
    for (const [x, y, w, h] of [
      [200, 150, 260, 40],
      [520, 90, 200, 32],
      [1350, 110, 240, 36],
    ])
      cumulus(c, R2, x, y, w, h, 'rgba(255,246,236,.85)', 'rgba(220,200,220,.85)');
    // far cloud bank with the golden temple
    for (let x = -80; x < W + 160; x += rr(R2, 160, 240))
      cumulus(
        c,
        R2,
        x,
        rr(R2, 560, 590),
        rr(R2, 260, 380),
        rr(R2, 70, 110),
        '#f2dcd2',
        '#c6a2b0',
        'rgba(255,240,230,.35)'
      );
    temple(c, 1010, 520, 0.9);
    cumulus(c, R2, 1010, 540, 380, 60, '#f6e2d4', '#cfaab4');
    // cloud islands with columns (mid depth)
    for (const [x, y, hs, broken] of [
      [200, 640, [170, 120], [0, 1]],
      [600, 610, [140], [1]],
      [1400, 650, [190, 150], [0, 1]],
    ]) {
      hs.forEach((h, k) => column(c, x - 40 + k * 70, y - 18, h, broken[k]));
      cumulus(c, R2, x, y + 8, 260, 60, '#fff2e4', '#d8b8b0', 'rgba(255,255,250,.5)');
    }
    // near clouds just behind the floor
    for (let x = -60; x < W + 120; x += rr(R2, 130, 200))
      cumulus(
        c,
        R2,
        x,
        GROUND + 6,
        rr(R2, 200, 300),
        rr(R2, 46, 70),
        '#efe2cc',
        '#d4bca8',
        'rgba(255,250,240,.45)'
      );
    // floor: a cloud floor with a clear top edge and a golden line
    c.fillStyle = vgrad(c, GROUND, H, [
      [0, '#e8d0a8'],
      [0.3, '#d8b890'],
      [1, '#b8946c'],
    ]);
    c.fillRect(0, GROUND, W, H - GROUND);
    c.fillStyle = '#fff8ee';
    c.fillRect(0, GROUND, W, 4);
    c.fillStyle = '#e0b050';
    c.fillRect(0, GROUND + 5, W, 2);
    c.fillStyle = 'rgba(255,248,238,.32)';
    for (let i = 0; i < 12; i++) {
      c.beginPath();
      c.ellipse(R2() * W, rr(R2, GROUND + 24, H - 10), rr(R2, 30, 70), rr(R2, 6, 12), 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = 'rgba(150,110,70,.14)';
    for (let i = 0; i < 10; i++) {
      c.beginPath();
      c.ellipse(R2() * W, rr(R2, GROUND + 30, H - 6), rr(R2, 20, 50), rr(R2, 4, 8), 0, 0, TAU);
      c.fill();
    }
  };
})();
