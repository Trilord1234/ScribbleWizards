/* Scribble Wizards — magic-circle.js
   Drawing of every symbol and of the magic circle (with sprite cache for performance). */
/* ---------- symbol drawings ---------- */
function drawSym(c, k, s, col) {
  c.save();
  c.strokeStyle = col;
  c.fillStyle = col;
  c.lineWidth = Math.max(1.3, s * 0.085);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const L = (pts, close) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0] * s, p[1] * s) : c.moveTo(p[0] * s, p[1] * s)));
    if (close) c.closePath();
    c.stroke();
  };
  const C = (x, y, r, f) => {
    c.beginPath();
    c.arc(x * s, y * s, r * s, 0, TAU);
    f ? c.fill() : c.stroke();
  };
  switch (k) {
    case 'heart':
      heartPath(c, s);
      c.stroke();
      break;
    case 'square':
      c.strokeRect(-0.32 * s, -0.32 * s, 0.64 * s, 0.64 * s);
      break;
    case 'triangle':
      L(
        [
          [0, -0.38],
          [0.38, 0.3],
          [-0.38, 0.3],
        ],
        1
      );
      break;
    case 'saw':
      C(0, 0, 0.18);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU,
          b = a + TAU / 8;
        L([
          [Math.cos(a) * 0.26, Math.sin(a) * 0.26],
          [Math.cos(a + 0.2) * 0.45, Math.sin(a + 0.2) * 0.45],
          [Math.cos(b) * 0.26, Math.sin(b) * 0.26],
        ]);
      }
      break;
    case 'mountain': {
      // 5.0.0 art
      L(
        [
          [-0.44, 0.3],
          [-0.2, -0.08],
          [-0.06, 0.08],
          [0.16, -0.36],
          [0.44, 0.3],
        ],
        1
      );
      // a small wavy snowcap inside the big peak
      L([
        [0.01, -0.06],
        [0.08, 0.01],
        [0.15, -0.08],
        [0.22, 0.01],
        [0.287, -0.06],
      ]);
      break;
    }
    case 'gravity': {
      // 5.0.0 art
      const w0 = c.lineWidth;
      c.lineWidth = w0 * 1.5;
      L([
        [-0.38, -0.32],
        [-0.38, 0.32],
      ]);
      L([
        [0.38, -0.32],
        [0.38, 0.32],
      ]);
      c.lineWidth = w0;
      L([
        [-0.25, -0.12],
        [-0.14, 0],
        [-0.25, 0.12],
      ]);
      L([
        [0.25, -0.12],
        [0.14, 0],
        [0.25, 0.12],
      ]);
      C(0, 0, 0.07, 1);
      break;
    }
    case 'flame':
      c.beginPath();
      c.moveTo(0, -0.42 * s);
      c.bezierCurveTo(0.32 * s, -0.12 * s, 0.36 * s, 0.12 * s, 0.24 * s, 0.26 * s);
      c.quadraticCurveTo(0, 0.46 * s, -0.24 * s, 0.26 * s);
      c.bezierCurveTo(-0.36 * s, 0.08 * s, -0.2 * s, -0.06 * s, -0.1 * s, -0.16 * s);
      c.quadraticCurveTo(-0.04 * s, -0.02 * s, 0, -0.42 * s);
      c.stroke();
      c.beginPath();
      c.moveTo(0, 0.02 * s);
      c.quadraticCurveTo(0.15 * s, 0.15 * s, 0.04 * s, 0.3 * s);
      c.quadraticCurveTo(-0.13 * s, 0.2 * s, 0, 0.02 * s);
      c.stroke();
      break;
    case 'snow':
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        L([
          [0, -0.4],
          [0, 0.4],
        ]);
        L([
          [-0.1, -0.3],
          [0, -0.2],
          [0.1, -0.3],
        ]);
        L([
          [-0.1, 0.3],
          [0, 0.2],
          [0.1, 0.3],
        ]);
        c.restore();
      }
      break;
    case 'bite':
      c.beginPath();
      c.arc(0, 0, 0.36 * s, 0.65, TAU - 0.65);
      c.lineTo(0.02 * s, 0);
      c.closePath();
      c.stroke();
      L([
        [0.13, -0.1],
        [0.17, -0.02],
        [0.22, -0.16],
      ]);
      L([
        [0.13, 0.1],
        [0.17, 0.02],
        [0.22, 0.16],
      ]);
      C(-0.02, -0.17, 0.045, 1);
      break;
    case 'ghost':
      c.beginPath();
      c.moveTo(-0.3 * s, 0.34 * s);
      c.lineTo(-0.3 * s, -0.04 * s);
      c.arc(0, -0.04 * s, 0.3 * s, Math.PI, 0);
      c.lineTo(0.3 * s, 0.34 * s);
      for (let i = 0; i < 3; i++) {
        const x = 0.3 - i * 0.2;
        c.quadraticCurveTo((x - 0.05) * s, 0.2 * s, (x - 0.1) * s, 0.34 * s);
        c.quadraticCurveTo((x - 0.15) * s, 0.2 * s, (x - 0.2) * s, 0.34 * s);
      }
      c.stroke();
      C(-0.1, -0.06, 0.05, 1);
      C(0.1, -0.06, 0.05, 1);
      break;
    case 'zigzag':
      L([
        [-0.44, 0.12],
        [-0.26, -0.2],
        [-0.08, 0.2],
        [0.1, -0.2],
        [0.24, 0.06],
      ]);
      C(0.32, 0.0, 0.1);
      break;
    case 'dots':
      [
        [0, 0],
        [-0.22, -0.14],
        [0.22, -0.14],
        [-0.18, 0.2],
        [0.18, 0.2],
        [0, -0.32],
        [0, 0.32],
      ].forEach(p => C(p[0], p[1], 0.07, 1));
      break;
    case 'arrow':
      L([
        [-0.4, 0],
        [0.36, 0],
      ]);
      L([
        [0.14, -0.2],
        [0.38, 0],
        [0.14, 0.2],
      ]);
      L([
        [-0.4, 0],
        [-0.5, -0.14],
      ]);
      L([
        [-0.4, 0],
        [-0.5, 0.14],
      ]);
      break;
    case 'fish':
      c.beginPath();
      c.ellipse(-0.06 * s, 0, 0.28 * s, 0.18 * s, 0, 0, TAU);
      c.stroke();
      L(
        [
          [0.2, 0],
          [0.42, -0.18],
          [0.42, 0.18],
        ],
        1
      );
      C(-0.2, -0.04, 0.035, 1);
      break;
    case 'egg': {
      // 5.0.0 art
      c.beginPath();
      c.moveTo(0, -0.4 * s);
      c.bezierCurveTo(0.2 * s, -0.4 * s, 0.33 * s, 0.0, 0.31 * s, 0.14 * s);
      c.bezierCurveTo(0.29 * s, 0.32 * s, 0.16 * s, 0.38 * s, 0, 0.38 * s);
      c.bezierCurveTo(-0.16 * s, 0.38 * s, -0.29 * s, 0.32 * s, -0.31 * s, 0.14 * s);
      c.bezierCurveTo(-0.33 * s, 0.0, -0.2 * s, -0.4 * s, 0, -0.4 * s);
      c.closePath();
      c.stroke();
      L([
        [-0.2, -0.14],
        [-0.1, -0.22],
        [0, -0.12],
        [0.1, -0.22],
        [0.2, -0.14],
      ]);
      break;
    }
    case 'cushion':
      c.beginPath();
      c.moveTo(-0.36 * s, -0.3 * s);
      c.quadraticCurveTo(0, -0.18 * s, 0.36 * s, -0.3 * s);
      c.quadraticCurveTo(0.24 * s, 0, 0.36 * s, 0.3 * s);
      c.quadraticCurveTo(0, 0.18 * s, -0.36 * s, 0.3 * s);
      c.quadraticCurveTo(-0.24 * s, 0, -0.36 * s, -0.3 * s);
      c.stroke();
      C(0, 0, 0.05, 1);
      break;
    case 'tree': {
      // 5.0.0 art
      // a cloud-shaped crown: 4 bumps over the top, a soft round bottom
      const cy = -0.12,
        rx = 0.27,
        ry = 0.2,
        N = 4;
      c.beginPath();
      c.moveTo(-rx * s, cy * s);
      for (let i = 1; i <= N; i++) {
        const a = Math.PI + (i / N) * Math.PI,
          m = a - Math.PI / N / 2;
        c.quadraticCurveTo(
          Math.cos(m) * rx * 1.55 * s,
          (cy + Math.sin(m) * ry * 1.6) * s,
          Math.cos(a) * rx * s,
          (cy + Math.sin(a) * ry) * s
        );
      }
      c.quadraticCurveTo(rx * 1.05 * s, (cy + 0.2) * s, 0.1 * s, (cy + 0.18) * s);
      c.quadraticCurveTo(0, (cy + 0.2) * s, -0.1 * s, (cy + 0.18) * s);
      c.quadraticCurveTo(-rx * 1.05 * s, (cy + 0.2) * s, -rx * s, cy * s);
      c.closePath();
      c.stroke();
      // trunk, a branch, two roots
      L([
        [0, 0.07],
        [0, 0.38],
      ]);
      L([
        [0, 0.2],
        [0.1, 0.12],
      ]);
      L([
        [-0.13, 0.42],
        [0, 0.35],
        [0.13, 0.42],
      ]);
      break;
    }
    case 'coin':
      C(0, 0, 0.36);
      C(0, 0, 0.25);
      L([
        [0, -0.13],
        [0, 0.13],
      ]);
      break;
    case 'wall':
      c.strokeRect(-0.38 * s, -0.3 * s, 0.76 * s, 0.6 * s);
      L([
        [-0.38, -0.1],
        [0.38, -0.1],
      ]);
      L([
        [-0.38, 0.1],
        [0.38, 0.1],
      ]);
      L([
        [0, -0.3],
        [0, -0.1],
      ]);
      L([
        [-0.2, -0.1],
        [-0.2, 0.1],
      ]);
      L([
        [0.2, -0.1],
        [0.2, 0.1],
      ]);
      L([
        [0, 0.1],
        [0, 0.3],
      ]);
      break;
    case 'star':
      c.save();
      c.scale(s, s);
      c.lineWidth /= s;
      starPath(c, 0.42, 0.18, 5);
      c.stroke();
      c.restore();
      break;
    case 'bolt':
      L(
        [
          [0.1, -0.42],
          [-0.2, 0.04],
          [0.02, 0.04],
          [-0.1, 0.42],
          [0.24, -0.08],
          [0.02, -0.08],
        ],
        1
      );
      break;
    case 'magnet':
      c.beginPath();
      c.moveTo(-0.26 * s, -0.34 * s);
      c.lineTo(-0.26 * s, 0);
      c.arc(0, 0, 0.26 * s, Math.PI, 0, true);
      c.lineTo(0.26 * s, -0.34 * s);
      c.stroke();
      L([
        [-0.38, -0.2],
        [-0.14, -0.2],
      ]);
      L([
        [0.14, -0.2],
        [0.38, -0.2],
      ]);
      break;
    case 'bubble':
      C(0, 0, 0.34);
      c.beginPath();
      c.arc(0, 0, 0.22 * s, 3.5, 4.6);
      c.stroke();
      break;
    case 'hourglass':
      L(
        [
          [-0.26, -0.36],
          [0.26, -0.36],
          [-0.26, 0.36],
          [0.26, 0.36],
        ],
        1
      );
      C(0, 0.24, 0.06, 1);
      break;
    case 'bomb': {
      // 5.0.0 art
      C(0, 0.12, 0.27);
      // highlight arc inside the ball
      c.beginPath();
      c.arc(0, 0.12 * s, 0.16 * s, Math.PI * 1.08, Math.PI * 1.42);
      c.stroke();
      // small square cap at 12 o'clock
      c.fillRect(-0.075 * s, -0.22 * s, 0.15 * s, 0.09 * s);
      // the fuse rises from the cap and makes one curl to the right
      c.beginPath();
      c.moveTo(0, -0.22 * s);
      c.bezierCurveTo(0, -0.34 * s, 0.16 * s, -0.36 * s, 0.15 * s, -0.27 * s);
      c.bezierCurveTo(0.14 * s, -0.2 * s, 0.24 * s, -0.2 * s, 0.25 * s, -0.29 * s);
      c.stroke();
      // a separate 4-ray spark, with a gap
      const sx = 0.31 * s,
        sy = -0.37 * s,
        q0 = 0.05 * s,
        q1 = 0.1 * s,
        w0 = c.lineWidth;
      c.lineWidth = w0 * 0.6;
      c.beginPath();
      c.moveTo(sx - q1, sy);
      c.lineTo(sx - q0, sy);
      c.moveTo(sx + q0, sy);
      c.lineTo(sx + q1, sy);
      c.moveTo(sx, sy - q1);
      c.lineTo(sx, sy - q0);
      c.moveTo(sx, sy + q0);
      c.lineTo(sx, sy + q1);
      c.stroke();
      c.lineWidth = w0;
      break;
    }
    case 'portal':
      c.beginPath();
      c.ellipse(0, 0, 0.38 * s, 0.3 * s, 0, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(0, 0, 0.18 * s, 0, 4.2);
      c.stroke();
      c.beginPath();
      c.arc(0.02 * s, 0, 0.07 * s, 0, TAU);
      c.fill();
      break;
    case 'shield':
      c.beginPath();
      c.moveTo(0, -0.38 * s);
      c.quadraticCurveTo(0.22 * s, -0.3 * s, 0.33 * s, -0.3 * s);
      c.lineTo(0.31 * s, 0.02 * s);
      c.quadraticCurveTo(0.26 * s, 0.28 * s, 0, 0.4 * s);
      c.quadraticCurveTo(-0.26 * s, 0.28 * s, -0.31 * s, 0.02 * s);
      c.lineTo(-0.33 * s, -0.3 * s);
      c.quadraticCurveTo(-0.22 * s, -0.3 * s, 0, -0.38 * s);
      c.closePath();
      c.stroke();
      L([
        [0, -0.26],
        [0, 0.28],
      ]);
      break;
    case 'note':
      c.beginPath();
      c.ellipse(-0.12 * s, 0.24 * s, 0.13 * s, 0.1 * s, -0.4, 0, TAU);
      c.fill();
      L([
        [0, 0.22],
        [0, -0.36],
      ]);
      L([
        [0, -0.36],
        [0.24, -0.24],
        [0.26, -0.06],
      ]);
      break;
    case 'cloud':
      c.beginPath();
      c.moveTo(-0.36 * s, 0.1 * s);
      c.arc(-0.2 * s, 0.02 * s, 0.16 * s, Math.PI * 0.8, Math.PI * 1.6);
      c.arc(0.04 * s, -0.1 * s, 0.2 * s, Math.PI * 1.1, Math.PI * 1.9);
      c.arc(0.24 * s, 0.02 * s, 0.15 * s, Math.PI * 1.4, Math.PI * 0.3);
      c.closePath();
      c.stroke();
      L([
        [-0.18, 0.24],
        [-0.22, 0.36],
      ]);
      L([
        [0, 0.24],
        [-0.04, 0.36],
      ]);
      L([
        [0.18, 0.24],
        [0.14, 0.36],
      ]);
      break;
    case 'tornado': {
      // 5.0.0 art
      c.beginPath();
      const N = 70;
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          y = -0.32 + u * 0.66,
          rx = 0.36 * (1 - u) + 0.03,
          cx = 0.07 * Math.sin(u * 3.2),
          a = u * 3.6 * TAU,
          x = cx + rx * Math.cos(a),
          yy = y + rx * 0.22 * Math.sin(a);
        i ? c.lineTo(x * s, yy * s) : c.moveTo(x * s, yy * s);
      }
      c.stroke();
      const w0 = c.lineWidth;
      c.lineWidth = w0 * 0.7;
      L([
        [-0.44, -0.04],
        [-0.33, -0.04],
      ]);
      L([
        [-0.4, 0.08],
        [-0.3, 0.08],
      ]);
      c.lineWidth = w0;
      break;
    }
    case 'web': {
      // 5.0.0 art
      const w0 = c.lineWidth;
      c.lineWidth = w0 * 0.6;
      const N = 6;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU + Math.PI / 6;
        L([
          [0, 0],
          [Math.cos(a) * 0.38, Math.sin(a) * 0.38],
        ]);
      }
      for (const rr of [0.15, 0.29]) {
        c.beginPath();
        for (let i = 0; i <= N; i++) {
          const a = (i / N) * TAU + Math.PI / 6,
            x = Math.cos(a) * rr * s,
            y = Math.sin(a) * rr * s;
          if (!i) c.moveTo(x, y);
          else {
            const m = a - TAU / N / 2;
            c.quadraticCurveTo(Math.cos(m) * rr * 0.72 * s, Math.sin(m) * rr * 0.72 * s, x, y);
          }
        }
        c.stroke();
      }
      // a tiny spider hanging from a thread
      c.lineWidth = w0 * 0.45;
      L([
        [0.3, 0.17],
        [0.3, 0.32],
      ]);
      C(0.3, 0.36, 0.06, 1);
      L([
        [0.2, 0.3],
        [0.24, 0.35],
        [0.36, 0.35],
        [0.4, 0.3],
      ]);
      L([
        [0.21, 0.42],
        [0.25, 0.38],
        [0.35, 0.38],
        [0.39, 0.42],
      ]);
      c.lineWidth = w0;
      break;
    }
    case 'potion':
      C(0, 0.14, 0.24);
      L([
        [-0.08, -0.08],
        [-0.08, -0.3],
      ]);
      L([
        [0.08, -0.08],
        [0.08, -0.3],
      ]);
      L([
        [-0.13, -0.34],
        [0.13, -0.34],
      ]);
      c.beginPath();
      c.arc(0, 0.14 * s, 0.16 * s, 0, Math.PI);
      c.fill();
      break;
  }
  c.restore();
}

/* ---------- magic circle ---------- */
const CC = new Map();
// graphics memory. Phones (Safari above all) have a small budget for all the canvases of a page together: past it,
// new canvases stay empty (transparent drawings, a missing ground). So the caches give their pixels back at once
// (a canvas set to 0×0 frees them; otherwise they wait for the garbage collector) and the circle sprites keep to a budget.
const cvFree = cv => {
  if (cv && cv.width) {
    cv.width = 0;
    cv.height = 0;
  }
};
const CC_BUDGET = 14e6; // pixels for all the cached circles together (about 56 MB)
function ccTrim() {
  let px = 0;
  for (const e of CC.values()) px += e.px * e.px * e.parts.length;
  while (CC.size > 1 && px > CC_BUDGET) {
    const k = CC.keys().next().value,
      e = CC.get(k);
    px -= e.px * e.px * e.parts.length;
    for (const p of e.parts) cvFree(p.cv);
    CC.delete(k);
  }
}
function ccClear() {
  for (const e of CC.values()) for (const p of e.parts) cvFree(p.cv);
  CC.clear();
  for (const m of [SYMSPR, CXTXT, TXTSPR]) {
    for (const c of m.values()) cvFree(c);
    m.clear();
  }
  if (typeof PSPR !== 'undefined') PSPR = new WeakMap();
  if (typeof ballClear !== 'undefined') ballClear();
  if (typeof sprClear !== 'undefined') sprClear();
}
function circleSprites(ls, sw, dk, glow, px) {
  const key = ls.join(',') + '|' + (sw | 0) + '|' + (dk ? 1 : 0) + '|' + (glow ? 1 : 0) + '|' + px;
  let e = CC.get(key);
  if (e) {
    CC.delete(key);
    CC.set(key, e);
    return e;
  }
  const ext = sw ? 1.14 + 0.11 * Math.max(0, (sw | 0) - 1) : 1.06,
    R = px / 2 / ext,
    parts = [];
  const mk = (spd, fn) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = px;
    const c = cv.getContext('2d');
    c.translate(px / 2, px / 2);
    c.lineCap = 'round';
    fn(c);
    parts.push({ cv, spd });
  };
  const gold = dk ? '#c27bff' : '#f6c453',
    ring = (c, r) => {
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.stroke();
    };
  mk(0, c => {
    if (glow) {
      c.shadowColor = gold;
      c.shadowBlur = R * 0.06;
    }
    c.strokeStyle = gold;
    c.lineWidth = Math.max(1.4, R * 0.016);
    ring(c, R);
    ring(c, R * 0.93);
  });
  mk(dk ? -0.12 : 0.12, c => {
    c.fillStyle = dk ? '#8dff6a' : gold;
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU;
      c.save();
      c.rotate(a);
      c.translate(0, -R * 0.965);
      if (i % 5 === 0) {
        c.beginPath();
        c.arc(0, 0, R * 0.012 + 0.6, 0, TAU);
        c.fill();
      } else {
        c.fillRect(-0.6, -R * 0.012, 1.2, R * 0.024);
      }
      c.restore();
    }
  });
  for (let q = 0; q < (sw | 0); q++)
    mk((q % 2 ? 1 : -1) * 0.45, c => {
      const r0 = R * (1.03 + q * 0.11),
        r1 = r0 + R * 0.075,
        n = 44 + q * 8;
      const g = c.createRadialGradient(0, 0, r0, 0, 0, r1);
      g.addColorStop(0, dk ? '#6a5a8a' : '#8a96a8');
      g.addColorStop(0.5, dk ? '#d9c8ff' : '#f2f6fb');
      g.addColorStop(1, dk ? '#8a6ab8' : '#aab4c4');
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 0.62) / n) * TAU,
          e2 = ((i + 1) / n) * TAU;
        c.lineTo(Math.cos(a) * (r0 + R * 0.035), Math.sin(a) * (r0 + R * 0.035));
        c.lineTo(Math.cos(b) * r1, Math.sin(b) * r1);
        c.lineTo(Math.cos(e2) * (r0 + R * 0.035), Math.sin(e2) * (r0 + R * 0.035));
      }
      c.closePath();
      c.moveTo(r0, 0);
      c.arc(0, 0, r0, 0, TAU, true);
      c.fillStyle = g;
      c.fill('evenodd');
      c.strokeStyle = dk ? '#3a2060' : '#4a5262';
      c.lineWidth = Math.max(1, R * 0.006);
      c.stroke();
      c.fillStyle = dk ? '#3a2060' : '#4a5262';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        c.beginPath();
        c.arc(
          Math.cos(a) * (r0 + R * 0.02),
          Math.sin(a) * (r0 + R * 0.02),
          R * 0.009 + 0.5,
          0,
          TAU
        );
        c.fill();
      }
    });
  const R0 = R * 0.89,
    n = ls.length,
    band = n ? Math.min(R0 * 0.24, (R0 * 0.8) / n) : 0;
  ls.forEach((k, i) => {
    mk((i % 2 ? -0.22 : 0.22) * (1 + i * 0.08), c => {
      const ro = R0 - i * band,
        ri = ro - band,
        rm = (ro + ri) / 2,
        s = band * 0.82,
        col = symCol(k, dk);
      c.save();
      c.fillStyle = hexA(col, i % 2 ? 0.07 : 0.12);
      c.beginPath();
      c.arc(0, 0, ro, 0, TAU);
      c.arc(0, 0, ri, 0, TAU, true);
      c.fill('evenodd');
      c.restore();
      c.strokeStyle = col;
      if (glow) {
        c.shadowColor = col;
        c.shadowBlur = R * 0.03;
      }
      c.lineWidth = Math.max(1, R * 0.008);
      ring(c, ri);
      const m = clamp(Math.floor((TAU * rm) / (s * 1.45)), 3, 12);
      for (let j = 0; j < m; j++) {
        c.save();
        c.rotate((j / m) * TAU);
        c.translate(0, -rm);
        drawSym(c, k, s, col);
        c.restore();
      }
    });
  });
  const rc = n ? R0 - n * band : R0 * 0.6;
  mk(-0.5, c => {
    c.strokeStyle = gold;
    c.lineWidth = Math.max(1.2, R * 0.012);
    if (glow) {
      c.shadowColor = gold;
      c.shadowBlur = R * 0.03;
    }
    if (dk) {
      c.beginPath();
      for (let j = 0; j < 5; j++) {
        const a = ((j * 2) / 5) * TAU - Math.PI / 2;
        j
          ? c.lineTo(Math.cos(a) * rc * 0.8, Math.sin(a) * rc * 0.8)
          : c.moveTo(Math.cos(a) * rc * 0.8, Math.sin(a) * rc * 0.8);
      }
      c.closePath();
      c.stroke();
    } else
      for (let i = 0; i < 2; i++) {
        c.beginPath();
        for (let j = 0; j < 3; j++) {
          const a = (j / 3) * TAU + (i * Math.PI) / 3 - Math.PI / 2;
          j
            ? c.lineTo(Math.cos(a) * rc * 0.8, Math.sin(a) * rc * 0.8)
            : c.moveTo(Math.cos(a) * rc * 0.8, Math.sin(a) * rc * 0.8);
        }
        c.closePath();
        c.stroke();
      }
  });
  mk(0, c => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rc * 0.6);
    g.addColorStop(0, dk ? 'rgba(200,255,170,.9)' : 'rgba(255,245,200,.9)');
    g.addColorStop(1, dk ? 'rgba(140,60,255,0)' : 'rgba(246,196,83,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, rc * 0.6, 0, TAU);
    c.fill();
  });
  e = { parts, R, px };
  CC.set(key, e);
  ccTrim();
  return e;
}
// Gold bridges between two drawings that make a (discovered) synergy; hl (0..1) makes them flash.
function synPairs(ls, sw) {
  const out = [],
    seq = sw ? ['saw', ...ls] : ls;
  for (let i = 0; i < seq.length - 1; i++)
    for (const s of SYN)
      if (!s.any && s.a === seq[i] && s.b === seq[i + 1] && discovered.has(s.id))
        out.push({ i: sw ? i - 1 : i, id: s.id });
  return out;
}
const SYNCOL = ['#ffd76e', '#ff8ac0', '#7ff0e0', '#c9a6ff'];
let SYNSTYLE = 'comet';
function drawSynBridges(c, R, ls, sw, t, hl) {
  const pr = synPairs(ls, sw);
  if (!pr.length) return;
  const n = ls.length,
    R0 = R * 0.89,
    band = n ? Math.min(R0 * 0.24, (R0 * 0.8) / n) : R0 * 0.2,
    gl = glowOn();
  c.save();
  pr.forEach((q, qi) => {
    const ka = q.i < 0 ? 'saw' : ls[q.i],
      kb = ls[q.i + 1],
      ca = symCol(ka, false),
      cb = symCol(kb, false),
      gold = SYNCOL[qi % SYNCOL.length];
    const outer = q.i < 0 ? R * 1.0 : R0 - q.i * band,
      inner = R0 - (q.i + 2) * band,
      rb = q.i < 0 ? (R + R0) / 2 : R0 - (q.i + 1) * band,
      amp = Math.min(band * 0.32, (outer - inner) * 0.2);
    if (SYNSTYLE === 'braid') {
      // two threads in the colours of both drawings, woven around the border between their rings
      const k = q.i < 0 ? 18 : 12,
        step = TAU / 240,
        rot = t * 0.3 * (qi % 2 ? -1 : 1);
      for (const [col, ph] of [
        [ca, 0],
        [cb, Math.PI],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = Math.max(1.8, band * 0.11) * (1 + hl * 0.4);
        if (gl) {
          c.shadowColor = col;
          c.shadowBlur = band * (0.3 + 0.5 * hl);
        }
        c.beginPath();
        for (let a = 0; a <= TAU + step; a += step) {
          const r = rb + Math.sin(a * k + ph + rot * k) * amp,
            x = Math.cos(a) * r,
            y = Math.sin(a) * r;
          a ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.stroke();
      }
      c.shadowBlur = 0;
      c.fillStyle = hexA('#fff8dc', 0.7 + 0.3 * hl);
      for (let m = 0; m < k * 2; m++) {
        const a = ((m + 0.5) / (k * 2)) * TAU - rot,
          r = rb;
        c.beginPath();
        c.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(1.2, band * 0.05) * (1 + hl), 0, TAU);
        c.fill();
      }
    } else if (SYNSTYLE === 'comet') {
      // two comets in the colours of both drawings chase each other, weaving between the two rings
      const dir = qi % 2 ? -1 : 1,
        len = 0.9 + hl * 0.7,
        seg = 34,
        w0 = Math.max(2, band * 0.16) * (1 + hl * 0.6),
        wob = amp * 0.55;
      c.strokeStyle = hexA(gold, 0.18 + 0.3 * hl);
      c.lineWidth = Math.max(1, band * 0.025);
      c.setLineDash([2, band * 0.25]);
      c.beginPath();
      c.arc(0, 0, Math.max(0, rb), 0, TAU);
      c.stroke();
      c.setLineDash([]);
      c.globalCompositeOperation = 'lighter';
      c.lineCap = 'round';
      for (const [col, ph] of [
        [ca, 0],
        [cb, Math.PI],
      ]) {
        const a0 = (t * 1.5 + hl * hl * 2.2) * dir + ph,
          pos = k => {
            const a = a0 - ((dir * k) / seg) * len;
            const r = rb + Math.sin(a * 3 + ph) * wob;
            return [Math.cos(a) * r, Math.sin(a) * r];
          };
        let prev = pos(0);
        for (let k = 1; k <= seg; k++) {
          const p2 = pos(k),
            f = 1 - k / seg;
          c.strokeStyle = hexA(col, f * f * 0.95);
          c.lineWidth = w0 * (0.25 + 0.75 * f);
          c.beginPath();
          c.moveTo(prev[0], prev[1]);
          c.lineTo(p2[0], p2[1]);
          c.stroke();
          prev = p2;
        }
        const [hx, hy] = pos(0),
          hr = w0 * 1.3;
        const g = c.createRadialGradient(hx, hy, 0, hx, hy, hr * 3);
        g.addColorStop(0, 'rgba(255,255,255,.95)');
        g.addColorStop(0.3, hexA(col, 0.8));
        g.addColorStop(1, hexA(col, 0));
        c.fillStyle = g;
        c.beginPath();
        c.arc(hx, hy, hr * 3, 0, TAU);
        c.fill();
        const tw = 0.6 + 0.4 * Math.sin(t * 9 + ph * 3);
        c.fillStyle = '#fff';
        c.save();
        c.translate(hx, hy);
        c.rotate(t * 2);
        starPath(c, hr * 1.6 * tw, hr * 0.35, 4);
        c.fill();
        c.restore();
        for (let k = 0; k < 3; k++) {
          const q2 = pos(6 + k * 7 + (((t * 20) | 0) % 5));
          c.fillStyle = hexA('#ffffff', 0.5 - k * 0.12);
          c.beginPath();
          c.arc(
            q2[0] + Math.sin(t * 13 + k) * band * 0.12,
            q2[1] + Math.cos(t * 11 + k) * band * 0.12,
            Math.max(0.8, w0 * 0.22),
            0,
            TAU
          );
          c.fill();
        }
      }
      c.globalCompositeOperation = 'source-over';
    } else if (SYNSTYLE === 'medal') {
      // small medallions on the border showing the two drawings joined by "+"
      const m = q.i < 0 ? 4 : 3,
        d = Math.max(9, band * 0.62);
      for (let j = 0; j < m; j++) {
        const a = (j / m) * TAU + t * 0.15 * (qi % 2 ? -1 : 1) + 0.4;
        c.save();
        c.translate(Math.cos(a) * rb, Math.sin(a) * rb);
        c.fillStyle = 'rgba(20,12,40,.92)';
        c.strokeStyle = gold;
        c.lineWidth = Math.max(1.2, d * 0.08);
        if (gl) {
          c.shadowColor = gold;
          c.shadowBlur = d * (0.4 + 0.8 * hl);
        }
        c.beginPath();
        c.ellipse(0, 0, d * 1.25, d * 0.62, a + Math.PI / 2, 0, TAU);
        c.fill();
        c.stroke();
        c.shadowBlur = 0;
        c.rotate(a + Math.PI / 2);
        c.save();
        c.translate(-d * 0.62, 0);
        drawSym(c, ka, d * 0.75, ca);
        c.restore();
        c.save();
        c.translate(d * 0.62, 0);
        drawSym(c, kb, d * 0.75, cb);
        c.restore();
        c.fillStyle = gold;
        c.fillRect(-d * 0.12, -d * 0.03, d * 0.24, d * 0.06);
        c.fillRect(-d * 0.03, -d * 0.12, d * 0.06, d * 0.24);
        c.restore();
      }
    } else if (SYNSTYLE === 'stars') {
      // a constellation: little stars on both rings joined by fine gold lines
      const m = q.i < 0 ? 10 : 8,
        ro = rb + amp * 1.1,
        ri = rb - amp * 1.1;
      c.strokeStyle = hexA(gold, 0.55 + 0.45 * hl);
      c.lineWidth = Math.max(1, band * 0.035);
      if (gl) {
        c.shadowColor = gold;
        c.shadowBlur = band * (0.2 + 0.4 * hl);
      }
      c.beginPath();
      for (let j = 0; j <= m * 2; j++) {
        const a = (j / (m * 2)) * TAU + t * 0.12,
          r = j % 2 ? ro : ri,
          x = Math.cos(a) * r,
          y = Math.sin(a) * r;
        j ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
      for (let j = 0; j < m * 2; j++) {
        const a = (j / (m * 2)) * TAU + t * 0.12,
          r = j % 2 ? ro : ri,
          tw = 0.6 + 0.4 * Math.sin(t * 4 + j * 1.7);
        c.save();
        c.translate(Math.cos(a) * r, Math.sin(a) * r);
        c.fillStyle = j % 2 ? ca : cb;
        starPath(c, Math.max(2.5, band * 0.13) * tw * (1 + hl * 0.5), Math.max(1, band * 0.05), 5);
        c.fill();
        c.restore();
      }
    } else {
      // one golden frame around both rings
      c.strokeStyle = gold;
      c.lineWidth = Math.max(1.6, band * 0.07);
      if (gl) {
        c.shadowColor = gold;
        c.shadowBlur = band * (0.3 + 0.6 * hl);
      }
      for (const r of [outer, Math.max(0, inner)]) {
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        c.stroke();
      }
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(0, 0, Math.max(0, inner), 0, 0, outer);
      g.addColorStop(0, hexA(gold, 0.04));
      g.addColorStop(0.5, hexA(gold, 0.14 + 0.2 * hl));
      g.addColorStop(1, hexA(gold, 0.04));
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, outer, 0, TAU);
      c.arc(0, 0, Math.max(0, inner), 0, TAU, true);
      c.fill('evenodd');
      c.globalCompositeOperation = 'source-over';
    }
    if (hl > 0.05) {
      c.globalCompositeOperation = 'lighter';
      const g2 = c.createRadialGradient(0, 0, Math.max(0, inner), 0, 0, outer);
      g2.addColorStop(0.5, hexA('#ffffff', 0.25 * hl));
      g2.addColorStop(0, hexA('#ffffff', 0));
      g2.addColorStop(1, hexA('#ffffff', 0));
      c.fillStyle = g2;
      c.beginPath();
      c.arc(0, 0, outer, 0, TAU);
      c.arc(0, 0, Math.max(0, inner), 0, TAU, true);
      c.fill('evenodd');
      c.globalCompositeOperation = 'source-over';
    }
  });
  c.restore();
}
function drawCircle(c, R, ls, sw, t, alpha = 1, glow = true, dk = false, hl = 0) {
  const m = c.getTransform(),
    sf = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) || 1,
    need = 2 * R * 1.35 * sf;
  let px = need <= 100 ? 96 : need <= 200 ? 192 : need <= 400 ? 384 : need <= 800 ? 768 : 1024;
  if (qLvl === 'rapide') px = Math.min(px, 384);
  const e = circleSprites(ls, sw, dk, glow && glowOn(), px),
    k = R / e.R,
    h = (e.px / 2) * k,
    sz = e.px * k;
  c.save();
  c.globalAlpha *= alpha;
  for (const p of e.parts) {
    if (p.spd) {
      c.save();
      c.rotate(t * p.spd);
      c.drawImage(p.cv, -h, -h, sz, sz);
      c.restore();
    } else c.drawImage(p.cv, -h, -h, sz, sz);
  }
  drawSynBridges(c, R, ls, sw, t, hl);
  c.restore();
}
