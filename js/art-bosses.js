/* Scribble Wizards — art-bosses.js
   5.0.0 art: the Slime King and the dragon (rage phase, nightmare colours, shadow). */
/* ---------- art: bosses ---------- */
/* Bosses redrawn for 5.0.0: the Slime King (ph1 enraged, nightmare with its own colours; its HSKIN filter is gone)
   and the dragon (ph1 rage overlay, nightmare palette through tintCol, shadow under the body). The Great Yeti is
   in art-yetis.js; the Seraph and the Devourer are not touched. */
(function () {
  'use strict';
  const OUT = '#241c33';
  const T2 = Math.PI * 2;
  const isHard = e => {
    try {
      return !!hardSkin(e);
    } catch (er) {
      return false;
    }
  };
  const glowDot = (x, y, r, rgb, a) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, T2);
    ctx.fill();
  };

  /* ================================================================== */
  /*  ROI GLOUBI — ph0 unchanged; ph1 = enraged; nightmare = own colours  */
  /* ================================================================== */

  DRAW2.slimeKing = function (e, dir, still) {
    const B = e.boss || {},
      mad = !!B.ph,
      nm = isHard(e),
      t = e.t || 0,
      air = (e.jy || 0) < 0,
      sq = air ? 0.9 : 1 + (still ? 0 : Math.sin(t * (mad ? 7 : 5)) * 0.05),
      wob = Math.sin(t * 9) * 3,
      shake = mad && !still ? Math.sin(t * 40) * 1.2 : 0;
    const C = nm
      ? {
          hi: '#ff6a88',
          mid: '#a01234',
          lo: '#3a0414',
          ink: '#2a0a14',
          spot: 'rgba(60,0,20,.45)',
          brow: '#1a0008',
        }
      : {
          hi: '#d8ffc8',
          mid: '#5ccf58',
          lo: '#2a8a34',
          ink: '#185a20',
          spot: 'rgba(30,90,40,.35)',
          brow: '#14361a',
        };
    ctx.translate(shake, 0);
    ctx.scale(sq * (air ? 0.92 : 1.04), (2 - sq) * (air ? 1.1 : 1));
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-84, 0);
      ctx.quadraticCurveTo(-92 - wob, -120, 0, -124);
      ctx.quadraticCurveTo(92 + wob, -120, 84, 0);
      ctx.closePath();
    };
    if (nm) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glowDot(mad ? 10 : 0, -150, 70, '255,58,208', 0.35);
      ctx.restore();
    }
    const g = ctx.createRadialGradient(-30, -90, 10, 0, -60, 100);
    g.addColorStop(0, C.hi);
    g.addColorStop(0.6, C.mid);
    g.addColorStop(1, C.lo);
    ctx.fillStyle = g;
    body();
    ctx.fill();
    ctx.save();
    body();
    ctx.clip();
    if (nm) {
      // dark magical drips running down from the crown, and a bright rim light on the left edge
      // opaque dark-crimson goo drips with round drop tips, coming from under the crown (clear of the highlight)
      ctx.fillStyle = '#4a0618';
      for (const [x, L, w] of [
        [-14, 24, 5],
        [8, 40, 6],
        [30, 18, 4.5],
        [50, 30, 5],
      ]) {
        const l = L + Math.sin(t * 1.5 + x) * 3,
          top = -132;
        ctx.beginPath();
        ctx.moveTo(x - w, top);
        ctx.lineTo(x - w * 0.7, -118 + l - w);
        ctx.arc(x, -118 + l - w, w * 1.15, Math.PI, 0, true);
        ctx.lineTo(x + w, top);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,140,170,.5)';
      ctx.beginPath();
      ctx.arc(7, -118 + 40 - 6 - 2, 2, 0, T2);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,74,106,.4)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-80, -6);
      ctx.quadraticCurveTo(-88 - wob, -116, 0, -120);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    body();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // highlight + spots
    ctx.fillStyle = nm ? 'rgba(255,200,215,.45)' : 'rgba(255,255,255,.5)';
    ctx.beginPath();
    ctx.ellipse(-36, -96, 16, 9, -0.5, 0, T2);
    ctx.fill();
    ctx.fillStyle = C.spot;
    for (const [x, y, r] of mad
      ? [
          [-30, -24, 7],
          [44, -26, 6],
        ]
      : [
          [30, -40, 9],
          [-20, -30, 6],
          [50, -80, 6],
        ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, T2);
      ctx.fill();
    }
    if (mad) {
      // blushing angry cheeks
      ctx.fillStyle = nm ? 'rgba(255,110,170,.6)' : 'rgba(255,58,58,.8)';
      ctx.beginPath();
      ctx.ellipse(-50, -50, 14, 8, 0, 0, T2);
      ctx.ellipse(48, -50, 14, 8, 0, 0, T2);
      ctx.fill();
    }
    // eyes
    const ey = -70,
      er = 14;
    if (nm) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glowDot(-26, ey, 30, '255,40,80', 0.55);
      glowDot(22, ey, 30, '255,40,80', 0.55);
      ctx.restore();
      eyePair(-26, 22, ey, er, dir, '#fff2f4', '#e0102e');
      ctx.fillStyle = '#ffd0da';
      ctx.beginPath();
      ctx.arc(-26 + dir * er * 0.35, ey, er * 0.2, 0, T2);
      ctx.arc(22 + dir * er * 0.35, ey, er * 0.2, 0, T2);
      ctx.fill();
    } else eyePair(-26, 22, ey, er, dir);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath();
    ctx.arc(-26 + dir * 3 - 3, ey - 4, 3, 0, T2);
    ctx.arc(22 + dir * 3 - 3, ey - 4, 3, 0, T2);
    ctx.fill();
    // brows
    ctx.strokeStyle = C.brow;
    ctx.lineCap = 'round';
    ctx.lineWidth = mad ? 7 : 5;
    ctx.beginPath();
    if (mad) {
      ctx.moveTo(-48, -98);
      ctx.lineTo(-12, -82);
      ctx.moveTo(44, -98);
      ctx.lineTo(8, -82);
    } else {
      ctx.moveTo(-44, -94);
      ctx.lineTo(-14, -86);
      ctx.moveTo(40, -94);
      ctx.lineTo(10, -86);
    }
    ctx.stroke();
    // mouth
    if (mad) {
      // gritted teeth
      ctx.fillStyle = nm ? '#2a0010' : '#1a3a1e';
      rrect(ctx, -24, -44, 48, 20, 8);
      ctx.fill();
      ctx.fillStyle = '#fffbea';
      rrect(ctx, -21, -41, 42, 14, 5);
      ctx.fill();
      ctx.strokeStyle = nm ? '#2a0010' : '#1a3a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-21, -34);
      ctx.lineTo(21, -34);
      for (const x of [-11, 0, 11]) {
        ctx.moveTo(x, -41);
        ctx.lineTo(x, -27);
      }
      ctx.stroke();
      rrect(ctx, -24, -44, 48, 20, 8);
      ctx.lineWidth = 3;
      ctx.stroke();
      // the cartoon "anger" mark on the forehead
      ctx.save();
      ctx.translate(58, -86);
      ctx.strokeStyle = nm ? '#ff5ad8' : '#e8282e';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        ctx.moveTo(a * 3, b * 10);
        ctx.quadraticCurveTo(a * 3, b * 3, a * 10, b * 3);
      }
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -34, 16, Math.PI + 0.3, -0.3);
      ctx.stroke();
      if (nm) {
        ctx.fillStyle = '#fff2f4';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(s * 11 - 3, -44);
          ctx.lineTo(s * 11, -36);
          ctx.lineTo(s * 11 + 3, -45);
          ctx.fill();
        }
      }
    }
    // steam puffs (enraged)
    if (mad) {
      for (let i = 0; i < 4; i++) {
        const s = i % 2 ? 1 : -1,
          k = (((t * 0.9 + i * 0.27) % 1) + 1) % 1,
          x = s * (62 + k * 26),
          y = -112 - k * 46,
          r = 7 + k * 12;
        ctx.globalAlpha = Math.min(1, 1.4 * (1 - k));
        ctx.fillStyle = nm ? '#ffb0d8' : '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, T2);
        ctx.arc(x + s * r * 0.6, y + r * 0.3, r * 0.7, 0, T2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // crown
    ctx.save();
    ctx.translate(mad ? 10 : 0, mad ? -118 : -122);
    if (mad) ctx.rotate(0.22 + Math.sin(t * 8) * 0.04);
    if (nm) {
      ctx.fillStyle = '#1c0a1e';
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      const pts = [
        [-48, -40],
        [-30, -18],
        [-18, -48],
        [-6, -20],
        [0, -56],
        [6, -20],
        [18, -48],
        [30, -18],
        [48, -40],
      ];
      for (const [x, y] of pts) ctx.lineTo(x, y);
      ctx.lineTo(42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#c03aa0';
      ctx.lineJoin = 'miter';
      ctx.stroke();
      ctx.fillStyle = '#4a1a4e';
      ctx.fillRect(-40, -8, 80, 4);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, r] of [
        [0, -16, 7],
        [-26, -9, 4.5],
        [26, -9, 4.5],
      ])
        glowDot(x, y, r * 3, '255,58,208', 0.7);
      ctx.restore();
      ctx.fillStyle = '#ff3ad0';
      for (const [x, y, r] of [
        [0, -16, 7],
        [-26, -9, 4.5],
        [26, -9, 4.5],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * 0.8, y);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r * 0.8, y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#ffd0f4';
      ctx.beginPath();
      ctx.arc(-2, -19, 2, 0, T2);
      ctx.fill();
    } else {
      const cg = ctx.createLinearGradient(0, -40, 0, 0);
      cg.addColorStop(0, '#fff2a8');
      cg.addColorStop(1, '#e8a92a');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.moveTo(-40, 0);
      ctx.lineTo(-44, -36);
      ctx.lineTo(-22, -16);
      ctx.lineTo(0, -44);
      ctx.lineTo(22, -16);
      ctx.lineTo(44, -36);
      ctx.lineTo(40, 0);
      ctx.closePath();
      ctx.fill();
      inkStroke(3, '#8a5a10');
      ctx.fillStyle = '#ff4a6a';
      ctx.beginPath();
      ctx.arc(0, -14, 6, 0, T2);
      ctx.fill();
      ctx.fillStyle = '#62f0dd';
      ctx.beginPath();
      ctx.arc(-26, -8, 4, 0, T2);
      ctx.arc(26, -8, 4, 0, T2);
      ctx.fill();
    }
    ctx.restore();
  };

  /* ================================================================== */
  /*  DRAGON — ph0 unchanged; ph1 = rage overlay; nightmare = own palette; shadow under the body */
  /* ================================================================== */
  // nightmare colours: a hand-made colour map instead of the hue-rotate filter (which made it navy/black)
  const NMD = 'nm:dragon';
  if (typeof HSKIN !== 'undefined' && HSKIN.dragon) HSKIN.dragon.f = NMD;
  const NMC = new Map();
  const hsl2rgb = (h, s2, l) => {
    const k = n => (n + h / 30) % 12,
      a = s2 * Math.min(l, 1 - l),
      f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
  };
  function nmDragon(R, Gc, Bc) {
    const r = R / 255,
      g = Gc / 255,
      b = Bc / 255,
      mx = Math.max(r, g, b),
      mn = Math.min(r, g, b),
      l = (mx + mn) / 2,
      d = mx - mn,
      s2 = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    let h = 0;
    if (d)
      h =
        mx === r
          ? 60 * (((g - b) / d) % 6)
          : mx === g
            ? 60 * ((b - r) / d + 2)
            : 60 * ((r - g) / d + 4);
    if (h < 0) h += 360;
    if (s2 < 0.16 || d < 0.04) {
      // bones, teeth, rock, ink: cool lavender greys
      return hsl2rgb(268, Math.min(0.3, s2 + 0.18), l < 0.12 ? l * 1.1 : l);
    }
    if (h >= 340 || h < 18) {
      // scales and wing (reds): deep violet, lifted so it reads on dark arenas
      return hsl2rgb(270, Math.min(1, s2 * 0.8), Math.min(0.55, l * 1.0 + 0.02));
    }
    if (h < 52) {
      // belly plates, lava, rim lights (oranges/ambers): bright magenta
      return hsl2rgb(320 - (h - 18) * 0.3, Math.min(1, s2), Math.min(0.85, l * 1.05));
    }
    if (h < 75) {
      // yellows (eye, hottest glows): glowing pink-magenta
      return hsl2rgb(312, Math.min(1, s2 + 0.1), Math.min(0.9, l));
    }
    return [R, Gc, Bc];
  }
  const origTintCol = tintCol;
  tintCol = function (f, c) {
    if (f !== NMD) return origTintCol(f, c);
    if (typeof c !== 'string') return c;
    let o = NMC.get(c);
    if (o) return o;
    let [R, Gc, Bc, A] = parseCol(c);
    // the fire-charge bloom in the mouth is a pale yellow; in magenta it washes the snout out, so it is toned down
    if (R > 250 && Gc > 230 && Bc > 150 && Bc < 190) A *= 0.55;
    const x = nmDragon(R, Gc, Bc);
    o = `rgba(${x[0]},${x[1]},${x[2]},${A})`;
    if (NMC.size > 3000) NMC.clear();
    NMC.set(c, o);
    return o;
  };
  // the dragon's neck geometry (same maths as DRAW2.dragon), for the overlays
  function dragonGeo(e) {
    const t = e.t || 0,
      hy = -e.h / 2,
      gy = GROUND - e.y,
      sx0 = Math.max(W - 170, e.x + 300) - e.x,
      sy0 = gy - 150,
      bx = sx0 + 40,
      by = sy0 + 30,
      nx = 115,
      ny = hy + 30,
      c1x = nx + 130,
      c1y = ny + 30,
      c2x = bx - 40,
      c2y = by - 260,
      breathe = Math.sin(t * 1.6);
    const P = k => {
      const u = 1 - k;
      return [
        u * u * u * nx + 3 * u * u * k * c1x + 3 * u * k * k * c2x + k * k * k * bx,
        u * u * u * ny + 3 * u * u * k * c1y + 3 * u * k * k * c2y + k * k * k * by,
      ];
    };
    const pt = (k, f) => {
      // f = -1 (belly side) .. +1 (back side)
      const [x, y] = P(k),
        [x2, y2] = P(Math.min(1, k + 0.01)),
        dx = x2 - x,
        dy = y2 - y,
        d = Math.hypot(dx, dy) || 1,
        wd = 46 + k * 52 + Math.sin(k * Math.PI * 4 + 0.6) * 5 + breathe * 2;
      return [x + (dy / d) * wd * f, y - (dx / d) * wd * f];
    };
    return { hy, gy, sx: sx0, sy: sy0 + breathe * 3, pt };
  }
  const zig = (pts, layers) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [w, col] of layers) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  };
  const origDragon = DRAW2.dragon;
  DRAW2.dragon = function (e, dir, still) {
    origDragon.call(this, e, dir, still);
    const B = e.boss || {},
      mad = !!B.ph,
      nm = isHard(e),
      t = e.t || 0,
      sw = e.swing || 0,
      ch = B.charge > 0 ? 1 - B.charge / 1.3 : 0;
    if (!mad && !nm) return;
    const Gd = dragonGeo(e);
    ctx.save();
    if (nm) {
      // violet rim light along the back of the neck and the shoulder so the silhouette reads on dark
      ctx.globalCompositeOperation = 'lighter';
      const back = [];
      for (let k = 0.1; k <= 0.8; k += 0.035) back.push(Gd.pt(k, 0.98));
      zig(back, [
        [9, 'rgba(176,106,255,.28)'],
        [3.5, 'rgba(200,150,255,.7)'],
      ]);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (mad) {
      // glowing lava cracks between the scales of the neck (pulsing)
      const heat = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.globalCompositeOperation = 'lighter';
      // irregular cracks: uneven spacing, varied lengths and directions, 0-2 side branches each
      const R = seeded(4242),
        lay = [
          [10, `rgba(255,90,10,${0.3 * heat})`],
          [4, `rgba(255,150,40,${0.85 * heat})`],
          [1.5, `rgba(255,240,170,${0.9 * heat})`],
        ];
      for (const [k0, f0, n, dk] of [
        [0.16, 0.7, 4, 0.012],
        [0.27, 0.15, 3, -0.02],
        [0.36, 0.85, 6, 0.006],
        [0.5, 0.45, 3, 0.025],
        [0.57, 0.9, 5, -0.01],
        [0.72, 0.6, 4, 0.018],
      ]) {
        const main = [];
        let k = k0,
          f = f0;
        for (let j = 0; j < n; j++) {
          main.push(Gd.pt(k, f));
          k += dk + (R() - 0.5) * 0.035;
          f -= 0.1 + R() * 0.16;
        }
        zig(main, lay);
        const nb = (R() * 3) | 0;
        for (let q = 0; q < nb && main.length > 2; q++) {
          const j = 1 + ((R() * (main.length - 2)) | 0),
            [bx0, by0] = main[j],
            a = (R() - 0.5) * 2.6 + (R() < 0.5 ? 0 : Math.PI),
            L = 12 + R() * 18;
          zig(
            [
              [bx0, by0],
              [bx0 + Math.cos(a) * L * 0.6, by0 + Math.sin(a) * L * 0.6 + 3],
              [bx0 + Math.cos(a) * L, by0 + Math.sin(a) * L],
            ],
            lay
          );
        }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    // ---- head overlays (same transform as the head) ----
    ctx.translate(45, Gd.hy);
    ctx.rotate(-0.05 + sw * 0.12 - ch * 0.1);
    if (mad) {
      const heat = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.globalCompositeOperation = 'lighter';
      // ember glow in the mouth, between the teeth (left out when the fire charge already lights the mouth)
      if (!(ch > 0 || sw > 0.2 || B.mega > 0 || B.inhale > 0)) {
        glowDot(-80, 12, 60, '255,110,20', 0.4 + 0.2 * heat);
        glowDot(-80, 12, 24, '255,220,120', 0.3 + 0.2 * heat);
      }
      // blazing eye
      glowDot(-22, -52, 34, '255,170,30', 0.55 + 0.25 * heat);
      // cracks on the skull
      zig(
        [
          [-96, -40],
          [-78, -30],
          [-70, -44],
          [-50, -38],
        ],
        [
          [8, `rgba(255,90,10,${0.3 * heat})`],
          [3, `rgba(255,150,40,${0.85 * heat})`],
          [1.2, `rgba(255,240,170,.9)`],
        ]
      );
      zig(
        [
          [30, -70],
          [44, -54],
          [62, -60],
          [76, -40],
        ],
        [
          [8, `rgba(255,90,10,${0.3 * heat})`],
          [3, `rgba(255,150,40,${0.85 * heat})`],
          [1.2, `rgba(255,240,170,.9)`],
        ]
      );
      ctx.globalCompositeOperation = 'source-over';
      // smoke curling out of the nostril
      for (let i = 0; i < 4; i++) {
        const k = (((t * 0.7 + i * 0.25) % 1) + 1) % 1,
          x = -190 - k * 40 + Math.sin(k * 7 + i) * 6,
          y = -14 - k * 70,
          r = 6 + k * 14;
        ctx.globalAlpha = 0.85 * (1 - k);
        ctx.globalCompositeOperation = 'lighter';
        glowDot(x, y + r * 0.4, r * 1.4, '255,120,40', 0.25);
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#9a8a86';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, T2);
        ctx.fill();
        ctx.fillStyle = '#c8bab4';
        ctx.beginPath();
        ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.6, 0, T2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (nm) {
      // magenta glow around the eye
      ctx.globalCompositeOperation = 'lighter';
      glowDot(-22, -52, 30, '255,58,208', 0.5);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  };
  // the dragon's shadow: under its shoulder and the rock it grips, not under the head (which is in the air)
  const origDE0 = drawEnemy0;
  drawEnemy0 = function (e) {
    if (e.kind !== 'dragon') return origDE0(e);
    const D = EK[e.kind],
      frozen = e.freeze > 0,
      still = frozen || e.stun > 0;
    ctx.save();
    const sx = Math.max(W - 170, e.x + 300);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath();
    ctx.ellipse(sx - 110, GROUND + 4, 250, 12, 0, 0, T2);
    ctx.fill();
    if (e.poss > 0) {
      const g = ctx.createRadialGradient(e.x, e.y - e.h / 2, 4, e.x, e.y - e.h / 2, e.w);
      g.addColorStop(0, 'rgba(140,255,140,.45)');
      g.addColorStop(1, 'rgba(140,255,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y - e.h / 2, e.w, 0, T2);
      ctx.fill();
    }
    ctx.translate(e.x + (e.flash > 0 ? rnd(-3, 3) : 0), e.y);
    if (e.elite) ctx.scale(1.18, 1.18);
    if (e.shrink > 0) ctx.scale(0.5, 0.5);
    if (e.dance > 0) {
      ctx.translate(0, -Math.abs(Math.sin(G.time * 10)) * 10);
      ctx.rotate(Math.sin(G.time * 12) * 0.3);
    }
    const TL = D.tint ? tintBegin(e, D.tint) : null;
    DRAW2.dragon(e, e.dir, still);
    if (TL) tintEnd(TL);
    ctx.restore();
    overlays(e, frozen);
  };
})();
