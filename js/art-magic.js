/* Scribble Wizards — art-magic.js
   5.0.0 art: spell zones (ZONE_ART) and ball bodies and stamps (paintForm and symStamp wrappers). */
/* ---------- art: magic ---------- */
/* Zones, ball bodies and ball stamps redrawn for 5.0.0.
   ZONE_ART[z.t](z, t): drawZone (render.js) calls it inside its own frame (translate to the zone, fade);
   hole and pfx keep the game's drawing. Shared tokens: ink #1d1530, flat fill + one shade + highlight. */
const ZONE_ART = (function () {
  'use strict';
  const INK = '#1d1530';
  const T2 = Math.PI * 2;

  // a flame tongue standing on y=0, centred on cx, half width w, height h, tip sway sw
  function tongue(c, cx, w, h, sw) {
    c.moveTo(cx - w, 0);
    c.bezierCurveTo(cx - w * 1.35, -h * 0.4, cx + sw - w * 0.55, -h * 0.62, cx + sw, -h);
    c.bezierCurveTo(cx + sw + w * 0.45, -h * 0.6, cx + w * 1.35, -h * 0.4, cx + w, 0);
    c.closePath();
  }
  function spark4(c, x, y, r) {
    c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y);
    c.quadraticCurveTo(x, y, x, y - r);
  }
  const FIREPAL = {
    o: {
      base: '#3a1a10',
      rim: '#ff7a1a',
      glow: '#ff9a2a',
      out: '#ff8a1e',
      edge: '#c8401a',
      mid: '#ffb43a',
      core: '#ffe9a0',
      spark: '#ffd36b',
    },
    d: {
      base: '#1c0b2e',
      rim: '#9b4dff',
      glow: '#7a2cff',
      out: '#8a3cff',
      edge: '#4a1690',
      mid: '#c27bff',
      core: '#f0d0ff',
      spark: '#7cff6a',
    },
  };

  const Z = {};
  const GRAD = new Map(); // gradients built once (drawn around the local origin)

  Z.fire = (z, t) => {
    const P = z.dk ? FIREPAL.d : FIREPAL.o,
      r = z.r;
    // burning puddle
    ctx.fillStyle = P.base;
    ctx.beginPath();
    ctx.ellipse(0, 2, r, 11, 0, 0, T2);
    ctx.fill();
    ctx.strokeStyle = P.rim;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha *= 0.55;
    ctx.fillStyle = P.glow;
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.7, 6, 0, 0, T2);
    ctx.fill();
    ctx.globalAlpha /= 0.55;
    // flames: outer layer with a darker edge, then the bright inside
    const N = 6;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const fx = -r * 0.8 + (i * r * 1.6) / (N - 1),
        h = 34 + 14 * Math.sin(t * 11 + i * 2.1) - Math.abs(fx) * 0.18;
      tongue(ctx, fx, 13, h, 4 * Math.sin(t * 7 + i));
    }
    ctx.fillStyle = P.out;
    ctx.fill();
    ctx.strokeStyle = P.edge;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const fx = -r * 0.8 + (i * r * 1.6) / (N - 1),
        h = (34 + 14 * Math.sin(t * 11 + i * 2.1) - Math.abs(fx) * 0.18) * 0.6;
      tongue(ctx, fx, 7, h, 3 * Math.sin(t * 7 + i));
    }
    ctx.fillStyle = P.core;
    ctx.fill();
    // a few sparks
    ctx.fillStyle = P.spark;
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.9 + i * 0.27) % 1,
        sx = Math.sin(i * 2.7) * r * 0.6 + Math.sin(t * 3 + i) * 6;
      ctx.globalAlpha = Math.max(0, ctx.globalAlpha);
      ctx.beginPath();
      ctx.arc(sx, -20 - k * 50, 2.6 * (1 - k) + 0.6, 0, T2);
      ctx.fill();
    }
  };

  Z.firewall = (z, t) => {
    const P = z.dk ? FIREPAL.d : FIREPAL.o,
      r = z.r,
      H = 190;
    const a0 = ctx.globalAlpha;
    // glowing base line
    ctx.fillStyle = P.glow;
    ctx.globalAlpha = a0 * 0.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r + 16, 9, 0, 0, T2);
    ctx.fill();
    ctx.globalAlpha = a0 * 0.62; // see-through: it stands in front of the monsters
    // tall tongues
    const N = 5;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const fx = -r + (i * 2 * r) / (N - 1),
        h = H * (0.7 + 0.12 * Math.sin(t * 9 + i * 1.9)) * (i === 2 ? 1.15 : i % 2 ? 0.95 : 0.78);
      tongue(ctx, fx, 15, Math.min(H, h), 6 * Math.sin(t * 6 + i * 1.3));
    }
    ctx.fillStyle = P.out;
    ctx.fill();
    ctx.strokeStyle = P.edge;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const fx = -r * 0.75 + (i * 1.5 * r) / 3,
        h = H * (0.48 + 0.12 * Math.sin(t * 10 + i * 2.3));
      tongue(ctx, fx, 11, h, 5 * Math.sin(t * 7 + i));
    }
    ctx.fillStyle = P.mid;
    ctx.fill();
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const fx = -r * 0.5 + i * r * 0.5,
        h = H * (0.24 + 0.08 * Math.sin(t * 12 + i * 2));
      tongue(ctx, fx, 8, h, 3 * Math.sin(t * 8 + i));
    }
    ctx.fillStyle = P.core;
    ctx.fill();
    // rising embers
    ctx.fillStyle = P.spark;
    for (let i = 0; i < 7; i++) {
      const k = (t * 0.8 + i * 0.143) % 1;
      ctx.globalAlpha = a0 * (1 - k);
      ctx.beginPath();
      ctx.arc(Math.sin(i * 2.3 + t * 2) * (r + 6), -30 - k * (H - 10), 2.8 * (1 - k) + 0.8, 0, T2);
      ctx.fill();
    }
    ctx.globalAlpha = a0;
  };

  Z.blizzard = (z, t) => {
    const r = z.r,
      ry = r * 0.6,
      a0 = ctx.globalAlpha;
    // a pale storm body with a visible edge (it sits behind the monsters)
    let g = GRAD.get('bz' + r);
    if (!g) {
      g = ctx.createRadialGradient(0, 0, 10, 0, 0, r);
      g.addColorStop(0, 'rgba(225,245,255,.32)');
      g.addColorStop(0.75, 'rgba(205,235,255,.18)');
      g.addColorStop(1, 'rgba(200,235,255,.05)');
      GRAD.set('bz' + r, g);
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, ry, 0, 0, T2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(235,250,255,.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 14]);
    ctx.lineDashOffset = -t * 40;
    ctx.stroke();
    ctx.setLineDash([]);
    // curved wind bands turning
    ctx.save();
    ctx.scale(1, 0.6);
    ctx.rotate(t * 1.6);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const rr = r * (0.38 + i * 0.22);
      ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(215,242,255,.8)';
      ctx.lineWidth = 11 - i * 2;
      ctx.beginPath();
      ctx.arc(0, 0, rr, i * 2.1, i * 2.1 + 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, rr, i * 2.1 + Math.PI, i * 2.1 + Math.PI + 1.1);
      ctx.stroke();
    }
    ctx.restore();
    // snowflakes blowing sideways
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const dots = [];
    for (let i = 0; i < 18; i++) {
      const u = (((i * 0.6180339) % 1) + t * (0.18 + (i % 3) * 0.05)) % 1,
        x = -r + u * 2 * r,
        v = Math.sin(i * 12.9898) * 0.5 + Math.sin(t * 2 + i) * 0.08,
        lim = Math.sqrt(Math.max(0, 1 - (x / r) * (x / r))) * ry * 0.85,
        y = v * 2 * lim,
        s = 4.5 + (i % 3) * 2;
      if (i % 3 === 0) {
        dots.push(x, y);
        continue;
      }
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3 + t * 2 + i;
        ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
        ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
      }
    }
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < dots.length; i += 2) {
      ctx.moveTo(dots[i] + 4, dots[i + 1]);
      ctx.arc(dots[i], dots[i + 1], 4, 0, T2);
    }
    ctx.fill();
    ctx.globalAlpha = a0;
  };

  Z.dozer = (z, t) => {
    ctx.globalAlpha = Math.min(1, z.l * 3);
    const r = z.r,
      d = Math.sign(z.vx) || 1,
      W = r * 2,
      H = 120;
    // dust puffs and speed lines behind
    ctx.fillStyle = 'rgba(216,208,192,.8)';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const k = (t * 3 + i * 0.25) % 1,
        px = -d * (r + 6 + k * 34),
        pr = 7 + k * 9;
      ctx.moveTo(px + pr, -pr * 0.8);
      ctx.arc(px, -pr * 0.8, pr, 0, T2);
    }
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const sx = -d * (r + 12 + i * 12),
        sy = -96 + i * 26;
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - d * (18 + ((i * 7) % 10)), sy);
    }
    ctx.stroke();
    ctx.save();
    // the block rocks a little as it rolls
    ctx.rotate(Math.sin(t * 18) * 0.025 * d);
    const g = ctx.createLinearGradient(0, -H, 0, 0);
    g.addColorStop(0, '#d6d8da');
    g.addColorStop(1, '#8d9298');
    ctx.fillStyle = g;
    rrect(ctx, -r, -H, W, H, 10);
    ctx.fill();
    // mortar
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(80,84,92,.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let j = 1; j < 4; j++) {
      ctx.moveTo(-r, -H + j * 30);
      ctx.lineTo(r, -H + j * 30);
    }
    for (let j = 0; j < 4; j++) {
      const ox = j % 2 ? 0 : -r * 0.5;
      for (let x = ox; x < r; x += r) {
        if (x <= -r) continue;
        ctx.moveTo(x, -H + j * 30);
        ctx.lineTo(x, -H + (j + 1) * 30);
      }
    }
    ctx.stroke();
    // top light, bottom shade
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.fillRect(-r, -H, W, 6);
    ctx.fillStyle = 'rgba(40,30,60,.18)';
    ctx.fillRect(-d * r, -H, d * 10, H);
    ctx.restore();
    rrect(ctx, -r, -H, W, H, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    // determined face, on the side it rolls to
    const fx = d * 6,
      fy = -72;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(fx - 9, fy, 6, 7, 0, 0, T2);
    ctx.ellipse(fx + 9, fy, 6, 7, 0, 0, T2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(fx - 9 + d * 2, fy + 1, 3.2, 0, T2);
    ctx.arc(fx + 9 + d * 2, fy + 1, 3.2, 0, T2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - 16, fy - 13);
    ctx.lineTo(fx - 3, fy - 8);
    ctx.moveTo(fx + 16, fy - 13);
    ctx.lineTo(fx + 3, fy - 8);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(fx - 8, fy + 18);
    ctx.quadraticCurveTo(fx, fy + 14, fx + 8, fy + 18);
    ctx.stroke();
    ctx.restore();
  };

  Z.poison = (z, t) => {
    const r = z.r,
      a0 = ctx.globalAlpha;
    const P = [
      [0, -r * 0.12, r * 0.5],
      [-r * 0.5, r * 0.08, r * 0.38],
      [r * 0.5, r * 0.05, r * 0.4],
      [-r * 0.22, r * 0.3, r * 0.4],
      [r * 0.26, r * 0.32, r * 0.38],
      [-r * 0.28, -r * 0.3, r * 0.32],
      [r * 0.26, -r * 0.3, r * 0.3],
    ];
    const bob = i => Math.sin(t * 2 + i * 1.7) * 3;
    ctx.fillStyle = 'rgba(120,235,80,.30)';
    ctx.beginPath();
    P.forEach(([x, y, q], i) => {
      ctx.moveTo(x + q, y + bob(i));
      ctx.arc(x, y + bob(i), q, 0, T2);
    });
    ctx.fill();
    // bright edge only on the outside of each puff
    ctx.strokeStyle = 'rgba(140,255,90,.75)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    P.forEach(([x, y, q], i) => {
      if (!i) {
        ctx.moveTo(x + Math.cos(-2.3) * q, y + bob(i) + Math.sin(-2.3) * q);
        ctx.arc(x, y + bob(i), q, -2.3, -0.84);
        return;
      }
      const a = Math.atan2(y, x);
      ctx.moveTo(x + Math.cos(a - 1) * q, y + bob(i) + Math.sin(a - 1) * q);
      ctx.arc(x, y + bob(i), q, a - 1, a + 1);
    });
    ctx.stroke();
    // rising bubbles that pop
    ctx.strokeStyle = 'rgba(190,255,150,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.5 + i / 6) % 1,
        bx = Math.sin(i * 2.4) * r * 0.6 + Math.sin(t * 3 + i) * 4,
        by = r * 0.4 - k * r * 1.1,
        br = 3 + (i % 3) * 2 + (k > 0.9 ? (k - 0.9) * 40 : 0);
      if (k > 0.97) continue;
      ctx.moveTo(bx + br, by);
      ctx.arc(bx, by, br, 0, T2);
    }
    ctx.stroke();
    // two little sick bubbles with "x x" eyes
    for (const [bx, by, s] of [
      [-r * 0.42, r * 0.02, 1],
      [r * 0.36, -r * 0.08, 0.85],
    ]) {
      const yy = by + Math.sin(t * 3 + bx) * 4;
      ctx.fillStyle = 'rgba(170,255,120,.85)';
      ctx.strokeStyle = '#2e7a1e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, yy, 13 * s, 0, T2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (const ex of [-4.5 * s, 4.5 * s]) {
        ctx.moveTo(bx + ex - 2.5 * s, yy - 4.5 * s);
        ctx.lineTo(bx + ex + 2.5 * s, yy + 0.5 * s);
        ctx.moveTo(bx + ex + 2.5 * s, yy - 4.5 * s);
        ctx.lineTo(bx + ex - 2.5 * s, yy + 0.5 * s);
      }
      ctx.moveTo(bx - 3 * s, yy + 6 * s);
      ctx.quadraticCurveTo(bx, yy + 3.5 * s, bx + 3 * s, yy + 6 * s);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath();
      ctx.arc(bx - 5 * s, yy - 7 * s, 2.5 * s, 0, T2);
      ctx.fill();
    }
    ctx.globalAlpha = a0;
  };

  Z.pull = (z, t) => {
    const r = z.r,
      sh = 1 - ((t * 2) % 1) * 0.3;
    // glowing centre
    ctx.drawImage(glowSprite('#ff7a7a'), -40, -40, 80, 80);
    ctx.rotate(-t * 8);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const R = r * (0.28 + i * 0.22) * sh,
        a0 = i * 1.6,
        a1 = a0 + 1.5,
        col = i % 2 ? '#4aa8ff' : '#ff5a5a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.globalAlpha *= 0.35;
      ctx.beginPath();
      ctx.arc(0, 0, R, a0, a1);
      ctx.stroke();
      ctx.globalAlpha /= 0.35;
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, R, a0, a1);
      ctx.stroke();
      // arrowhead at the leading end, pointing inwards
      const ex = Math.cos(a0) * R,
        ey = Math.sin(a0) * R,
        tx = Math.sin(a0),
        ty = -Math.cos(a0),
        ix = -Math.cos(a0),
        iy = -Math.sin(a0),
        dx = tx * 0.6 + ix * 0.8,
        dy = ty * 0.6 + iy * 0.8;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(ex + dx * 21, ey + dy * 21);
      ctx.lineTo(ex - dy * 12, ey + dx * 12);
      ctx.lineTo(ex + dy * 12, ey - dx * 12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff5a5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, T2);
    ctx.fill();
    ctx.stroke();
  };

  Z.ice = (z, t) => {
    const r = z.r;
    ctx.fillStyle = 'rgba(191,238,255,.8)';
    ctx.beginPath();
    ctx.ellipse(0, 2, r, 11, 0, 0, T2);
    ctx.fill();
    ctx.strokeStyle = '#6cc6ff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 2, r - 6, 7, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    // shine streaks
    ctx.strokeStyle = 'rgba(255,255,255,.95)';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const [x, w] of [
      [-0.55, 0.22],
      [-0.12, 0.14],
      [0.3, 0.24],
    ]) {
      ctx.moveTo(x * r, 0);
      ctx.lineTo((x + w) * r, 4);
    }
    ctx.stroke();
    // little cracks
    ctx.strokeStyle = 'rgba(80,150,210,.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.55, -2);
    ctx.lineTo(r * 0.62, 3);
    ctx.lineTo(r * 0.7, 1);
    ctx.moveTo(r * 0.62, 3);
    ctx.lineTo(r * 0.6, 8);
    ctx.moveTo(-r * 0.78, 1);
    ctx.lineTo(-r * 0.7, 5);
    ctx.lineTo(-r * 0.64, 3);
    ctx.stroke();
    // twinkles
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 2; i++) {
      const k = Math.max(0, Math.sin(t * 3 + i * 2.4));
      spark4(ctx, (i ? 0.42 : -0.3) * r, -6 - i * 3, 2 + 6 * k);
    }
    ctx.fill();
  };

  Z.seek = (z, t) => {
    const col = z.col || '#fff07a',
      r = z.r,
      a = Math.atan2(z.vy || 0, z.vx || 1);
    // fading trail of little sparkles behind
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = col;
    for (let i = 1; i <= 3; i++) {
      ctx.globalAlpha *= 0.72;
      ctx.beginPath();
      spark4(ctx, -r * 0.9 - i * 11, Math.sin(t * 14 + i * 1.7) * 3, 5.5 - i * 1.1);
      ctx.fill();
    }
    ctx.restore();
    ctx.drawImage(glowSprite(col), -r * 2.4, -r * 2.4, r * 4.8, r * 4.8);
    ctx.rotate(t * 8);
    starPath(ctx, r, r * 0.48, 5);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = z.dk ? '#3a1660' : INK;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.arc(-r * 0.18, -r * 0.3, r * 0.17, 0, T2);
    ctx.fill();
  };

  Z.bomb = (z, t) => {
    ctx.globalAlpha = 1;
    const bl = z.l < 0.5 && Math.floor(z.l * 10) % 2,
      r = z.lv >= 3 ? 24 : z.mini ? 9 : 15,
      lw = r > 12 ? 2.5 : 1.8;
    // fuse
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = Math.max(2, r * 0.18);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.3, -r * 1.85);
    ctx.bezierCurveTo(r * 0.55, -r * 2.35, r * 0.95, -r * 2.05, r * 0.75, -r * 2.5);
    ctx.stroke();
    // body
    ctx.fillStyle = bl ? '#ff3b3b' : '#1a1420';
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, T2);
    ctx.fill();
    ctx.strokeStyle = '#0e0816';
    ctx.lineWidth = lw;
    ctx.stroke();
    // metal cap
    ctx.save();
    ctx.translate(r * 0.22, -r * 1.86);
    ctx.rotate(0.45);
    ctx.fillStyle = '#9aa3b0';
    rrect(ctx, -r * 0.28, -r * 0.16, r * 0.56, r * 0.34, r * 0.08);
    ctx.fill();
    ctx.strokeStyle = '#0e0816';
    ctx.lineWidth = lw * 0.8;
    ctx.stroke();
    ctx.restore();
    // highlight
    ctx.strokeStyle = bl ? 'rgba(255,220,220,.8)' : 'rgba(255,255,255,.45)';
    ctx.lineWidth = Math.max(1.5, r * 0.16);
    ctx.beginPath();
    ctx.arc(0, -r, r * 0.62, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.arc(-r * 0.5, -r * 1.42, r * 0.11, 0, T2);
    ctx.fill();
    // sparkling tip of the fuse
    const k = 0.75 + 0.35 * Math.sin(t * 40);
    ctx.drawImage(glowSprite('#ffb02a'), r * 0.75 - r * 0.7, -r * 2.5 - r * 0.7, r * 1.4, r * 1.4);
    ctx.fillStyle = '#ffd84a';
    ctx.beginPath();
    spark4(ctx, r * 0.75, -r * 2.5, Math.max(4, r * 0.42) * k);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.75, -r * 2.5, Math.max(1.2, r * 0.09), 0, T2);
    ctx.fill();
  };

  Z.cloud = (z, t) => {
    const w2 = z.r,
      storm = z.storm,
      snow = z.snow && !storm;
    const body = storm ? '#4a4f66' : snow ? '#f2f8ff' : '#d8e4f4',
      under = storm ? '#33374a' : snow ? '#cddcf0' : '#9fb4d0',
      edge = storm ? '#1f2233' : '#7a8aa6';
    const B = [
      [0, -10, w2 * 0.45],
      [-w2 * 0.45, 8, w2 * 0.32],
      [w2 * 0.45, 6, w2 * 0.34],
      [-w2 * 0.15, 14, w2 * 0.36],
      [w2 * 0.2, 16, w2 * 0.34],
    ];
    const puffs = () => {
      ctx.beginPath();
      for (const [cx, cy, r] of B) {
        const q = Math.min(r, 95);
        ctx.moveTo(cx + q, cy);
        ctx.arc(cx, cy, q, 0, T2);
      }
    };
    // lightning under the storm cloud (flashes now and then)
    if (storm && (t * 1.3) % 1 < 0.16) {
      ctx.fillStyle = '#ffe066';
      ctx.strokeStyle = '#8a5a00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const bx = Math.sin(Math.floor(t * 1.3) * 3.7) * w2 * 0.4,
        by = 40;
      ctx.moveTo(bx + 6, by);
      ctx.lineTo(bx - 8, by + 30);
      ctx.lineTo(bx + 2, by + 30);
      ctx.lineTo(bx - 6, by + 56);
      ctx.lineTo(bx + 14, by + 22);
      ctx.lineTo(bx + 4, by + 22);
      ctx.lineTo(bx + 14, by);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    sprPart(
      'zcl' + w2 + (storm ? 's' : '') + (snow ? 'n' : ''),
      -w2 * 0.8 - 6,
      -16 - Math.min(w2 * 0.45, 95),
      w2 * 0.8 + 6,
      22 + Math.min(w2 * 0.36, 95),
      () => {
        puffs();
        ctx.strokeStyle = edge;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = body;
        ctx.fill();
        // shaded underside (inside the cloud only)
        ctx.save();
        puffs();
        ctx.clip();
        ctx.fillStyle = under;
        ctx.beginPath();
        ctx.ellipse(0, 46 + Math.min(w2, 140) * 0.12, w2 * 1.1, Math.min(w2 * 0.3, 46), 0, 0, T2);
        ctx.fill();
        ctx.fillStyle = storm ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.55)';
        ctx.beginPath();
        ctx.ellipse(
          -w2 * 0.12,
          -10 - Math.min(w2 * 0.45, 95) * 0.55,
          Math.min(w2 * 0.45, 95) * 0.5,
          Math.min(w2 * 0.45, 95) * 0.22,
          -0.2,
          0,
          T2
        );
        ctx.fill();
        ctx.restore();
        // face
      }
    );
    const fs = Math.min(1.6, Math.max(0.8, w2 / 115)),
      fy = 10 + Math.sin(t * 2) * 1.5;
    ctx.strokeStyle = storm ? '#141624' : '#3a3550';
    ctx.lineWidth = 3 * fs;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (storm) {
      // grumpy: slanted brows, open eyes, a frown
      ctx.moveTo(-24 * fs, fy - 14 * fs);
      ctx.lineTo(-10 * fs, fy - 9 * fs);
      ctx.moveTo(24 * fs, fy - 14 * fs);
      ctx.lineTo(10 * fs, fy - 9 * fs);
      ctx.moveTo(-8 * fs, fy + 12 * fs);
      ctx.quadraticCurveTo(0, fy + 6 * fs, 8 * fs, fy + 12 * fs);
      ctx.stroke();
      ctx.fillStyle = '#141624';
      ctx.beginPath();
      ctx.arc(-15 * fs, fy, 4 * fs, 0, T2);
      ctx.arc(15 * fs, fy, 4 * fs, 0, T2);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(-14 * fs, fy - 1.2 * fs, 1.4 * fs, 0, T2);
      ctx.arc(16 * fs, fy - 1.2 * fs, 1.4 * fs, 0, T2);
      ctx.fill();
    } else {
      // sleepy: closed eyes and a small smile, pink cheeks
      ctx.moveTo(-21 * fs, fy);
      ctx.quadraticCurveTo(-15 * fs, fy + 5 * fs, -9 * fs, fy);
      ctx.moveTo(9 * fs, fy);
      ctx.quadraticCurveTo(15 * fs, fy + 5 * fs, 21 * fs, fy);
      ctx.moveTo(-5 * fs, fy + 10 * fs);
      ctx.quadraticCurveTo(0, fy + 14 * fs, 5 * fs, fy + 10 * fs);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,150,180,.55)';
      ctx.beginPath();
      ctx.ellipse(-25 * fs, fy + 8 * fs, 5 * fs, 3 * fs, 0, 0, T2);
      ctx.ellipse(25 * fs, fy + 8 * fs, 5 * fs, 3 * fs, 0, 0, T2);
      ctx.fill();
    }
  };

  Z.tornado = (z, t) => {
    const fire = z.fire,
      shark = z.shark && !fire,
      r = z.r,
      a0 = ctx.globalAlpha;
    const ring = i => [Math.sin(t * 8 + i * 0.7) * 12, -i * 22, r * (0.3 + i * 0.12)];
    // dust ring at the base
    ctx.fillStyle = fire
      ? 'rgba(255,150,60,.3)'
      : shark
        ? 'rgba(120,190,240,.35)'
        : 'rgba(200,190,170,.4)';
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.75, 8, 0, 0, T2);
    ctx.fill();
    // translucent funnel body between the rings
    ctx.fillStyle = fire
      ? 'rgba(255,140,40,.25)'
      : shark
        ? 'rgba(90,170,230,.28)'
        : 'rgba(200,235,230,.25)';
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const [ox, yy, rw] = ring(i);
      i ? ctx.lineTo(ox - rw, yy) : ctx.moveTo(ox - rw, yy);
    }
    for (let i = 8; i >= 0; i--) {
      const [ox, yy, rw] = ring(i);
      ctx.lineTo(ox + rw, yy);
    }
    ctx.closePath();
    ctx.fill();
    // the rings (as before)
    ctx.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const [ox, yy, rw] = ring(i);
      ctx.strokeStyle = fire
        ? i % 2
          ? 'rgba(255,140,40,.85)'
          : 'rgba(255,220,120,.75)'
        : shark
          ? i % 2
            ? 'rgba(120,200,245,.8)'
            : 'rgba(200,240,255,.75)'
          : i % 2
            ? 'rgba(200,235,230,.7)'
            : 'rgba(150,200,195,.7)';
      ctx.beginPath();
      ctx.ellipse(ox, yy, rw, rw * 0.25, 0, 0, T2);
      ctx.stroke();
    }
    // debris spinning around
    for (let i = 0; i < 4; i++) {
      const ri = 2 + i * 2,
        [ox, yy, rw] = ring(ri),
        a = t * 7 + i * 1.9,
        x = ox + Math.cos(a) * rw,
        y = yy + Math.sin(a) * rw * 0.25;
      if (fire) {
        ctx.fillStyle = i % 2 ? '#ffd36b' : '#ff7a1a';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, T2);
        ctx.fill();
      } else if (!shark) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a * 1.7);
        ctx.fillStyle = i % 2 ? '#6fd36a' : '#c9a04a';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 6, 3, 0, 0, T2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    // shark fins circling along the rings (tilted with the ring, leaning back)
    if (shark)
      for (let i = 0; i < 2; i++) {
        const ri = i ? 6 : 3,
          [ox, yy, rw] = ring(ri),
          a = t * 4 + i * Math.PI,
          x = ox + Math.cos(a) * rw,
          y = yy + Math.sin(a) * rw * 0.25,
          vx = -Math.sin(a) * rw,
          vy = Math.cos(a) * rw * 0.25,
          fl = vx < 0 ? -1 : 1,
          ang = Math.atan2(vy * fl, vx * fl);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang);
        ctx.scale(fl, 1);
        ctx.globalAlpha = a0 * (Math.sin(a) > 0 ? 1 : 0.55);
        ctx.fillStyle = '#8a9aac';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-16, 2);
        ctx.quadraticCurveTo(-10, -12, -6, -26);
        ctx.quadraticCurveTo(4, -12, 14, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath();
        ctx.moveTo(-12, -2);
        ctx.quadraticCurveTo(-9, -12, -7, -20);
        ctx.lineTo(-5, -4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
  };

  Z.thorns = (z, t) => {
    const gr = Math.min(1, (z.ml - z.l) * 3);
    if (gr < 1) return thorns(z, gr);
    sprPart('zth' + z.seed + '|' + z.r, -z.r - 44, -104, z.r + 44, 12, () => thorns(z, gr));
  };
  function thorns(z, gr) {
    const R = seeded(z.seed);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const stems = [];
    for (let i = 0; i < 9; i++) {
      const x0 = -z.r + R() * z.r * 2,
        h = (30 + R() * 40) * gr,
        cx = x0 + (R() - 0.5) * 40,
        ex = x0 + (R() - 0.5) * 30;
      stems.push([x0, h, cx, ex, R() < 0.5 ? -1 : 1]);
    }
    const P = (s, u) => {
      // point on the quadratic stem at u (0..1)
      const [x0, h, cx, ex] = s,
        v = 1 - u;
      return [v * v * x0 + 2 * v * u * cx + u * u * ex, 2 * v * u * (-h * 0.6) + u * u * -h];
    };
    const path = () => {
      ctx.beginPath();
      for (const s of stems) {
        const [x0, h, cx, ex, cu] = s;
        ctx.moveTo(x0, 0);
        ctx.quadraticCurveTo(cx, -h * 0.6, ex, -h);
        // a curling tip
        ctx.quadraticCurveTo(ex + cu * 9, -h - 8, ex + cu * 9, -h + 2);
      }
    };
    path();
    ctx.strokeStyle = '#1d2a0c';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = '#3a5a1a';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(106,154,58,.9)';
    ctx.lineWidth = 1.5;
    ctx.save();
    ctx.translate(-1, -1);
    path();
    ctx.stroke();
    ctx.restore();
    // purple thorns attached on the stems, a few leaves
    ctx.fillStyle = '#c34dff';
    ctx.strokeStyle = '#3a0f50';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    stems.forEach((s, j) => {
      for (const [u, sd] of [
        [0.35, 1],
        [0.7, -1],
      ]) {
        if (s[1] < 12) continue;
        const [x, y] = P(s, u),
          [x2, y2] = P(s, u + 0.05),
          dx = x2 - x,
          dy = y2 - y,
          L = Math.hypot(dx, dy) || 1,
          nx = (-dy / L) * sd * (j % 2 ? 1 : -1),
          ny = (dx / L) * sd * (j % 2 ? 1 : -1);
        ctx.moveTo(x - (dx / L) * 3.5, y - (dy / L) * 3.5);
        ctx.lineTo(x + nx * 7, y + ny * 7);
        ctx.lineTo(x + (dx / L) * 3.5, y + (dy / L) * 3.5);
        ctx.closePath();
      }
    });
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6a9a3a';
    ctx.strokeStyle = '#1d2a0c';
    for (let j = 0; j < 9; j += 3) {
      const s = stems[j];
      if (s[1] < 12) continue;
      const [x, y] = P(s, 0.45);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(j % 2 ? 0.6 : -2.4);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(6, -6, 13, 0);
      ctx.quadraticCurveTo(6, 6, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  Z.scorch = (z, t) => {
    const fa = Math.min(1, z.l / 1.5);
    ctx.globalAlpha = fa;
    const r = z.r;
    ctx.fillStyle = 'rgba(20,12,10,.7)';
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * T2,
        q = 1 + 0.14 * Math.sin(i * 2.7) + 0.08 * Math.sin(i * 5.3);
      const x = Math.cos(a) * r * q,
        y = 4 + Math.sin(a) * 10 * q;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    const ec = z.dk ? '#c27bff' : '#ff9a2a';
    for (let i = 0; i < 6; i++) {
      const ex = Math.sin(i * 2.1) * r * 0.7,
        ey = 3 + Math.cos(i * 3.3) * 3,
        k = 0.5 + 0.5 * Math.sin(t * 8 + i);
      ctx.globalAlpha = fa * (0.35 + 0.65 * k);
      ctx.drawImage(glowSprite(ec), ex - 8, ey - 8, 16, 16);
      ctx.fillStyle = k > 0.6 ? '#ffe9a0' : ec;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.4, 0, T2);
      ctx.fill();
    }
    // a little smoke wisp
    const k = (t * 0.6) % 1;
    ctx.globalAlpha = fa * 0.35 * (1 - k);
    ctx.strokeStyle = '#8a8090';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, -2 - k * 30);
    ctx.bezierCurveTo(
      -r * 0.2 + 8,
      -12 - k * 30,
      -r * 0.2 - 8,
      -20 - k * 30,
      -r * 0.2,
      -30 - k * 30
    );
    ctx.stroke();
  };

  Z.slow = (z, t) => {
    const r = z.r;
    ctx.fillStyle = 'rgba(232,192,122,.15)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, T2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(246,214,150,.85)';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(246,214,150,.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r - 9, 0, T2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(246,214,150,.9)';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * T2,
        q = i % 3 ? 3 : 5.5;
      ctx.moveTo(Math.cos(a) * r * 0.85 + q, Math.sin(a) * r * 0.85);
      ctx.arc(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, q, 0, T2);
    }
    ctx.fill();
    // two hands, slowly
    ctx.strokeStyle = 'rgba(246,214,150,.95)';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(t * 0.15 - 1) * r * 0.42, Math.sin(t * 0.15 - 1) * r * 0.42);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(t * 0.8) * r * 0.68, Math.sin(t * 0.8) * r * 0.68);
    ctx.stroke();
    ctx.fillStyle = '#f6d696';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, T2);
    ctx.fill();
    // falling sand grains
    ctx.fillStyle = '#e8c07a';
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.25 + i / 4) % 1;
      ctx.globalAlpha =
        Math.max(0, Math.min(1, z.l / 0.5, (z.ml - z.l) / 0.3)) * Math.sin(k * Math.PI);
      ctx.beginPath();
      ctx.arc(Math.sin(i * 2.6) * r * 0.5, -r * 0.6 + k * r * 1.2, 3, 0, T2);
      ctx.fill();
    }
  };

  Z.tri = (z, t) => {
    const h = 170,
      r = z.r,
      pulse = 0.6 + 0.4 * Math.sin(t * 6);
    ctx.strokeStyle = `rgba(124,242,200,${pulse})`;
    ctx.fillStyle = 'rgba(124,242,200,.12)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(r, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // inner double line
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(200,255,235,${pulse * 0.8})`;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -8);
    ctx.lineTo(0, -h + 22);
    ctx.lineTo(r * 0.78, -8);
    ctx.closePath();
    ctx.stroke();
    // rising sparks inside
    ctx.fillStyle = '#c8ffea';
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.7 + i / 5) % 1,
        y = -k * h * 0.8,
        w = r * (1 - k * 0.8) * 0.7;
      ctx.beginPath();
      spark4(ctx, Math.sin(i * 2.3) * w, y - 6, 3.5 * (1 - k) + 1);
      ctx.fill();
    }
    // rune dots on the corners
    for (const [x, y] of [
      [-r, 0],
      [0, -h],
      [r, 0],
    ]) {
      ctx.fillStyle = '#7cf2c8';
      ctx.strokeStyle = '#1a5a48';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 7 + pulse * 2, 0, T2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, T2);
      ctx.fill();
    }
  };

  Z.web = (z, t) => {
    ctx.save();
    ctx.scale(1, 0.25);
    const r = z.r,
      N = 8;
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * T2;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    for (let j = 1; j <= 3; j++) {
      const rr = (r * j) / 3.3;
      for (let i = 0; i < N; i++) {
        const a = (i / N) * T2,
          b = ((i + 1) / N) * T2,
          m = (a + b) / 2;
        const x0 = Math.cos(a) * rr,
          y0 = Math.sin(a) * rr;
        if (!i) ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(
          Math.cos(m) * rr * 0.82,
          Math.sin(m) * rr * 0.82,
          Math.cos(b) * rr,
          Math.sin(b) * rr
        );
      }
    }
    ctx.stroke();
    ctx.restore();
    // dew drops
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3,
        q = z.r * (0.35 + (i % 3) * 0.22);
      ctx.moveTo(Math.cos(a) * q + 2, Math.sin(a) * q * 0.25);
      ctx.arc(Math.cos(a) * q, Math.sin(a) * q * 0.25, 2 + 0.6 * Math.sin(t * 4 + i), 0, T2);
    }
    ctx.fill();
    // a tiny spider at the edge
    const sx = z.r * 0.82,
      sy = -3 + Math.sin(t * 3) * 1.5;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + s * 6, sy - 3 + i * 3);
        ctx.lineTo(sx + s * 8, sy + 1 + i * 3);
      }
    ctx.stroke();
    ctx.fillStyle = '#2a1a3a';
    ctx.beginPath();
    ctx.arc(sx, sy, 4, 0, T2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx - 1.4, sy - 1, 1.1, 0, T2);
    ctx.arc(sx + 1.4, sy - 1, 1.1, 0, T2);
    ctx.fill();
  };

  return Z;
})();

/* Ball bodies: paintForm and symStamp are wrapped. FORM family: outline + one shade + glint + face;
   SYMBOL family: bigger stamps, wall/dots/zigzag get their own little objects. */
(function () {
  'use strict';
  const INK = '#1d1530';
  const T2 = Math.PI * 2;
  const paintForm0 = paintForm,
    symStamp0 = symStamp;
  let SKIP = null; // a symbol already drawn as an object by paintForm (bodySpr calls symStamp right after)

  const lw = r => Math.max(1.6, r * 0.14);
  function eyes(c, x, y, r, col, gl) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x - r * 0.32, y, r * 0.13, 0, T2);
    c.arc(x + r * 0.32, y, r * 0.13, 0, T2);
    c.fill();
    if (gl) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(x - r * 0.35, y - r * 0.04, r * 0.05, 0, T2);
      c.arc(x + r * 0.29, y - r * 0.04, r * 0.05, 0, T2);
      c.fill();
    }
  }
  function smile(c, x, y, r, col, w) {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y, r, 0.25 * Math.PI, 0.75 * Math.PI);
    c.stroke();
  }
  function glint(c, x, y, r) {
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.6, -0.6, 0, T2);
    c.fill();
  }

  const F = {};
  F.square = (r, dk) => {
    const c = ctx,
      w = r * 2.2,
      h = r * 1.5;
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, dk ? '#6a6478' : '#d6d9dd');
    g.addColorStop(1, dk ? '#2e2a38' : '#8d9298');
    c.fillStyle = g;
    rrect(c, -w / 2, -h / 2, w, h, r * 0.15);
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = dk ? 'rgba(10,6,20,.8)' : 'rgba(70,74,82,.8)';
    c.lineWidth = Math.max(1.2, r * 0.11);
    c.beginPath();
    c.moveTo(-w / 2, h * 0.3);
    c.lineTo(w / 2, h * 0.3);
    c.moveTo(-w / 2, -h * 0.05);
    c.lineTo(-w * 0.32, -h * 0.05);
    c.moveTo(w * 0.32, -h * 0.05);
    c.lineTo(w / 2, -h * 0.05);
    c.moveTo(-w * 0.12, h * 0.3);
    c.lineTo(-w * 0.12, h / 2);
    c.moveTo(w * 0.28, h * 0.3);
    c.lineTo(w * 0.28, h / 2);
    c.moveTo(-w * 0.4, -h / 2);
    c.lineTo(-w * 0.4, -h * 0.05);
    c.moveTo(w * 0.4, -h / 2);
    c.lineTo(w * 0.4, -h * 0.05);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.fillRect(-w / 2, -h / 2, w, h * 0.14);
    c.restore();
    rrect(c, -w / 2, -h / 2, w, h, r * 0.15);
    c.strokeStyle = INK;
    c.lineWidth = lw(r);
    c.stroke();
    // a determined little face: round eyes with a glint, frowning brows, a tight mouth
    c.save();
    c.scale(1.4, 1.4);
    const ex = r * 0.34,
      ey = r * 0.0,
      ec = dk ? '#8dff6a' : INK;
    c.fillStyle = ec;
    c.beginPath();
    c.ellipse(-ex, ey, r * 0.13, r * 0.17, 0, 0, T2);
    c.ellipse(ex, ey, r * 0.13, r * 0.17, 0, 0, T2);
    c.fill();
    c.fillStyle = dk ? '#e8ffd8' : '#ffffff';
    c.beginPath();
    c.arc(-ex + r * 0.05, ey - r * 0.07, r * 0.06, 0, T2);
    c.arc(ex + r * 0.05, ey - r * 0.07, r * 0.06, 0, T2);
    c.fill();
    c.strokeStyle = ec;
    c.lineWidth = Math.max(1.4, r * 0.13);
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, ey + r * 0.12, r * 0.15, 0.2 * Math.PI, 0.8 * Math.PI);
    c.stroke();
    // frowning brows
    c.strokeStyle = dk ? '#8dff6a' : INK;
    c.lineWidth = Math.max(1, r * 0.085);
    c.beginPath();
    c.moveTo(-ex - r * 0.17, ey - r * 0.42);
    c.lineTo(-ex + r * 0.13, ey - r * 0.31);
    c.moveTo(ex + r * 0.17, ey - r * 0.42);
    c.lineTo(ex - r * 0.13, ey - r * 0.31);
    c.stroke();
    c.restore();
    // little chip marks on the corners
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath();
    c.moveTo(-w / 2 + r * 0.25, h / 2 - r * 0.35);
    c.lineTo(-w / 2 + r * 0.42, h / 2 - r * 0.22);
    c.moveTo(w / 2 - r * 0.3, -h / 2 + r * 0.32);
    c.lineTo(w / 2 - r * 0.45, -h / 2 + r * 0.45);
    c.stroke();
  };
  F.ghost = (r, dk) => {
    const c = ctx;
    c.beginPath();
    c.moveTo(-r, r);
    c.lineTo(-r, -r * 0.1);
    c.arc(0, -r * 0.1, r, Math.PI, 0);
    c.lineTo(r, r);
    for (let i = 0; i < 4; i++) {
      const x = r - (i * r) / 2;
      c.quadraticCurveTo(x - r / 8, r * 0.68, x - r / 4, r * 0.86);
      c.quadraticCurveTo(x - (r * 3) / 8, r * 1.05, x - r / 2, r);
    }
    c.closePath();
    const g = c.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, dk ? '#c4f7d6' : '#ffffff');
    g.addColorStop(1, dk ? '#7fd8a0' : '#d6dcf4');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = dk ? '#3a6a52' : INK;
    c.lineWidth = lw(r);
    c.lineJoin = 'round';
    c.stroke();
    if (dk) {
      c.fillStyle = '#7cff6a';
      c.beginPath();
      c.ellipse(-r * 0.36, -r * 0.15, r * 0.17, r * 0.22, 0, 0, T2);
      c.ellipse(r * 0.36, -r * 0.15, r * 0.17, r * 0.22, 0, 0, T2);
      c.fill();
      c.fillStyle = '#1a3a2a';
      c.beginPath();
      c.arc(-r * 0.36, -r * 0.12, r * 0.08, 0, T2);
      c.arc(r * 0.36, -r * 0.12, r * 0.08, 0, T2);
      c.fill();
    } else {
      eyes(c, 0, -r * 0.18, r * 1.1, INK, true);
      c.fillStyle = 'rgba(255,150,190,.75)';
      c.beginPath();
      c.ellipse(-r * 0.58, r * 0.12, r * 0.15, r * 0.09, 0, 0, T2);
      c.ellipse(r * 0.58, r * 0.12, r * 0.15, r * 0.09, 0, 0, T2);
      c.fill();
    }
    c.fillStyle = dk ? '#1a3a2a' : INK;
    c.beginPath();
    c.ellipse(0, r * 0.2, r * 0.12, r * 0.15, 0, 0, T2);
    c.fill();
  };
  const eggPath = (c, r) => {
    c.beginPath();
    c.moveTo(0, -r * 1.2);
    c.bezierCurveTo(r * 0.62, -r * 1.2, r * 1.0, -r * 0.1, r * 0.95, r * 0.35);
    c.bezierCurveTo(r * 0.9, r * 0.95, r * 0.45, r * 1.1, 0, r * 1.1);
    c.bezierCurveTo(-r * 0.45, r * 1.1, -r * 0.9, r * 0.95, -r * 0.95, r * 0.35);
    c.bezierCurveTo(-r * 1.0, -r * 0.1, -r * 0.62, -r * 1.2, 0, -r * 1.2);
    c.closePath();
  };
  F.egg = (r, dk) => {
    const c = ctx;
    eggPath(c, r);
    const g = c.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, dk ? '#3e2852' : '#fffaf0');
    g.addColorStop(1, dk ? '#1c0f28' : '#f2dcb4');
    c.fillStyle = g;
    c.fill();
    c.save();
    c.clip();
    if (dk) {
      // a few web threads on the lower half (clear of the crack)
      c.strokeStyle = 'rgba(201,166,255,.55)';
      c.lineWidth = Math.max(0.8, r * 0.05);
      c.beginPath();
      for (const q of [0.25, 0.65]) {
        c.moveTo(-r, q * r);
        c.quadraticCurveTo(0, q * r + r * 0.25, r, q * r);
      }
      c.moveTo(-r * 0.5, -r * 0.05);
      c.lineTo(-r * 0.3, r * 1.1);
      c.moveTo(r * 0.5, -r * 0.05);
      c.lineTo(r * 0.3, r * 1.1);
      c.stroke();
      c.fillStyle = '#7cff6a';
      for (const [x, y] of [
        [-0.35, 0.45],
        [0.4, 0.3],
        [0.05, 0.75],
      ]) {
        c.beginPath();
        c.arc(x * r, y * r, r * 0.12, 0, T2);
        c.fill();
      }
    } else {
      c.fillStyle = '#ffc8a0';
      for (const [x, y, q] of [
        [-0.55, 0.62, 0.15],
        [0.5, 0.66, 0.13],
        [0.66, -0.05, 0.1],
      ]) {
        c.beginPath();
        c.arc(x * r, y * r, q * r, 0, T2);
        c.fill();
      }
    }
    c.restore();
    eggPath(c, r);
    c.strokeStyle = dk ? '#0e0816' : INK;
    c.lineWidth = lw(r);
    c.stroke();
    // a zigzag crack across the top, and a little face below it
    const crack = () => {
      c.beginPath();
      c.moveTo(-r * 0.7, -r * 0.45);
      c.lineTo(-r * 0.4, -r * 0.65);
      c.lineTo(-r * 0.15, -r * 0.42);
      c.lineTo(r * 0.12, -r * 0.66);
      c.lineTo(r * 0.38, -r * 0.44);
      c.lineTo(r * 0.68, -r * 0.62);
    };
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (dk) {
      crack();
      c.strokeStyle = '#0e0816';
      c.lineWidth = Math.max(2, r * 0.2);
      c.stroke();
    }
    crack();
    c.strokeStyle = dk ? '#7cff6a' : INK;
    c.lineWidth = Math.max(1.2, r * 0.1);
    c.stroke();
    if (!dk) {
      eyes(c, 0, r * 0.05, r * 1.1, INK, true);
      smile(c, 0, r * 0.16, r * 0.2, INK, Math.max(1.1, r * 0.09));
    }
    if (!dk) glint(c, -r * 0.5, r * 0.05, r * 0.13);
  };
  F.cushion = (r, dk) => {
    const c = ctx;
    const path = () => {
      c.beginPath();
      c.moveTo(-r, -r * 0.8);
      c.quadraticCurveTo(0, -r * 0.55, r, -r * 0.8);
      c.quadraticCurveTo(r * 0.75, 0, r, r * 0.8);
      c.quadraticCurveTo(0, r * 0.55, -r, r * 0.8);
      c.quadraticCurveTo(-r * 0.75, 0, -r, -r * 0.8);
      c.closePath();
    };
    // tassels
    c.fillStyle = dk ? '#c39bff' : '#ffd84a';
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, r * 0.07);
    for (const [x, y] of [
      [-1, -0.8],
      [1, -0.8],
      [1, 0.8],
      [-1, 0.8],
    ]) {
      c.beginPath();
      c.arc(x * r * 1.08, y * r * 1.08, r * 0.15, 0, T2);
      c.fill();
      c.stroke();
    }
    path();
    const g = c.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.2);
    g.addColorStop(0, dk ? '#7a3a8e' : '#ffc0da');
    g.addColorStop(0.6, dk ? '#5a2a6a' : '#ff9ec4');
    g.addColorStop(1, dk ? '#3a1648' : '#e0709c');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = lw(r);
    c.lineJoin = 'round';
    c.stroke();
    // button with a dimple
    c.fillStyle = dk ? '#c39bff' : '#d9578c';
    c.beginPath();
    c.arc(0, r * 0.28, r * 0.13, 0, T2);
    c.fill();
    // sleepy face
    c.strokeStyle = dk ? '#8dff6a' : INK;
    c.lineWidth = Math.max(1.1, r * 0.09);
    c.lineCap = 'round';
    c.beginPath();
    c.arc(-r * 0.32, -r * 0.18, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
    c.moveTo(r * 0.47, -r * 0.18);
    c.arc(r * 0.32, -r * 0.18, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    if (!dk) {
      c.fillStyle = 'rgba(255,90,150,.5)';
      c.beginPath();
      c.ellipse(-r * 0.58, r * 0.05, r * 0.13, r * 0.08, 0, 0, T2);
      c.ellipse(r * 0.58, r * 0.05, r * 0.13, r * 0.08, 0, 0, T2);
      c.fill();
    }
  };
  F.star = (r, dk) => {
    const c = ctx;
    if (dk) c.drawImage(glowSprite('#a070ff'), -r * 2, -r * 2, r * 4, r * 4);
    starPath(c, r * 1.3, r * 0.6, 5);
    const g = c.createLinearGradient(0, -r * 1.3, 0, r * 1.1);
    g.addColorStop(0, dk ? '#3a2258' : '#fff07a');
    g.addColorStop(0.55, dk ? '#2a1840' : '#ffe066');
    g.addColorStop(1, dk ? '#1a0e2a' : '#f0a020');
    c.fillStyle = g;
    c.fill();
    c.lineJoin = 'round';
    if (dk) {
      c.strokeStyle = '#a070ff';
      c.lineWidth = lw(r) * 1.3;
      c.stroke();
    }
    c.strokeStyle = dk ? '#3a1660' : INK;
    c.lineWidth = dk ? lw(r) * 0.6 : lw(r);
    c.stroke();
    eyes(c, 0, -r * 0.05, r * 0.95, dk ? '#7cff6a' : INK, !dk);
    smile(c, 0, r * 0.08, r * 0.2, dk ? '#7cff6a' : INK, Math.max(1.1, r * 0.09));
    if (!dk) glint(c, -r * 0.3, -r * 0.55, r * 0.12);
  };
  F.note = (r, dk) => {
    const c = ctx,
      col = dk ? '#a060ff' : '#ff9ee0';
    const path = () => {
      c.beginPath();
      c.ellipse(-r * 0.35, r * 0.45, r * 0.62, r * 0.47, -0.4, 0, T2);
      c.moveTo(r * 0.06, r * 0.4);
      c.lineTo(r * 0.06, -r * 1.12);
      c.quadraticCurveTo(r * 1.15, -r * 0.85, r * 0.82, -r * 0.05);
      c.quadraticCurveTo(r * 0.85, -r * 0.55, r * 0.3, -r * 0.58);
      c.lineTo(r * 0.3, r * 0.4);
    };
    path();
    c.strokeStyle = INK;
    c.lineWidth = lw(r) * 2;
    c.lineJoin = 'round';
    c.stroke();
    path();
    c.fillStyle = col;
    c.fill();
    c.fillStyle = col;
    c.fillRect(r * 0.06, -r * 0.6, r * 0.24, r * 1.0);
    // face on the note head
    eyes(c, -r * 0.38, r * 0.4, r * 0.85, dk ? '#7cff6a' : INK, !dk);
    smile(c, -r * 0.38, r * 0.5, r * 0.15, dk ? '#7cff6a' : INK, Math.max(1, r * 0.08));
    if (!dk) glint(c, -r * 0.7, r * 0.18, r * 0.12);
  };
  // symbol "objects" that replace the medallion when the ball has no other form
  F.wall = (r, dk) => {
    const c = ctx;
    if (dk) {
      // a little rounded tombstone with a moon carved on it and green moss
      const w = r * 1.5,
        h = r * 2.0;
      c.beginPath();
      c.moveTo(-w / 2, h / 2);
      c.lineTo(-w / 2, -h / 2 + w / 2);
      c.arc(0, -h / 2 + w / 2, w / 2, Math.PI, 0);
      c.lineTo(w / 2, h / 2);
      c.closePath();
      const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
      g.addColorStop(0, '#8a86a0');
      g.addColorStop(1, '#5a566a');
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = lw(r);
      c.lineJoin = 'round';
      c.stroke();
      c.fillStyle = '#3a3648';
      c.beginPath();
      c.arc(0, -r * 0.25, r * 0.36, 0, T2);
      c.fill();
      c.fillStyle = '#7a7690';
      c.beginPath();
      c.arc(r * 0.15, -r * 0.33, r * 0.3, 0, T2);
      c.fill();
      c.fillStyle = '#7cff6a';
      c.strokeStyle = '#1e5a1a';
      c.lineWidth = Math.max(1, r * 0.07);
      c.beginPath();
      c.moveTo(-w / 2 - r * 0.1, h / 2);
      for (let i = 0; i <= 6; i++)
        c.quadraticCurveTo(
          -w / 2 + (i - 0.5) * (w / 6),
          h / 2 - r * (i % 2 ? 0.45 : 0.2),
          -w / 2 + i * (w / 6),
          h / 2 - r * 0.1
        );
      c.lineTo(w / 2 + r * 0.1, h / 2);
      c.closePath();
      c.fill();
      c.stroke();
      return;
    }
    const w = r * 2.1,
      h = r * 1.6,
      bh = h / 3;
    c.fillStyle = '#8a7f6c';
    rrect(c, -w / 2, -h / 2, w, h, r * 0.18);
    c.fill();
    c.fillStyle = '#d8cfbf';
    const gap = Math.max(1, r * 0.09);
    for (let j = 0; j < 3; j++) {
      const off = j % 2 ? -w / 4 : 0,
        y = -h / 2 + j * bh;
      for (let x = -w / 2 + off; x < w / 2; x += w / 2) {
        const x0 = Math.max(-w / 2, x),
          x1 = Math.min(w / 2, x + w / 2);
        if (x1 - x0 < 2) continue;
        rrect(c, x0 + gap / 2, y + gap / 2, x1 - x0 - gap, bh - gap, r * 0.08);
        c.fill();
      }
    }
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(-w / 2 + gap, -h / 2 + gap, w - gap * 2, r * 0.12);
    rrect(c, -w / 2, -h / 2, w, h, r * 0.18);
    c.strokeStyle = INK;
    c.lineWidth = lw(r);
    c.stroke();
  };
  F.dots = (r, dk, col) => {
    const c = ctx,
      dc = dk ? '#7cff6a' : '#ffc86b';
    c.drawImage(glowSprite(dk ? '#7cff6a' : '#ffb040'), -r * 1.6, -r * 1.6, r * 3.2, r * 3.2);
    c.fillStyle = dc;
    c.strokeStyle = dk ? '#1e3a10' : '#8a4a10';
    c.lineWidth = Math.max(1, r * 0.08);
    c.beginPath();
    c.arc(0, 0, r * 0.32, 0, T2);
    c.fill();
    c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2;
      c.beginPath();
      c.arc(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, r * 0.24, 0, T2);
      c.fill();
      c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2;
      c.moveTo(Math.cos(a) * r * 0.82 - r * 0.02, Math.sin(a) * r * 0.82 - r * 0.08);
      c.arc(Math.cos(a) * r * 0.82 - r * 0.07, Math.sin(a) * r * 0.82 - r * 0.08, r * 0.07, 0, T2);
    }
    c.fill();
  };

  F.zigzag = r => {
    const c = ctx,
      P = [
        [-1.3, 0.05],
        [-1.0, -0.28],
        [-0.68, 0.22],
        [-0.36, -0.28],
        [-0.04, 0.22],
        [0.3, -0.05],
      ].map(([x, y]) => [x * r, y * r]);
    const path = () => {
      c.beginPath();
      P.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    };
    c.lineCap = 'round';
    c.lineJoin = 'round';
    path();
    c.strokeStyle = INK;
    c.lineWidth = r * 0.46;
    c.stroke();
    path();
    c.strokeStyle = '#ff8ad8';
    c.lineWidth = r * 0.27;
    c.stroke();
    path();
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = r * 0.07;
    c.stroke();
    // round head with two eyes
    const hx = r * 0.66,
      hy = -r * 0.12;
    c.fillStyle = '#ff8ad8';
    c.beginPath();
    c.arc(hx, hy, r * 0.5, 0, T2);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = lw(r);
    c.stroke();
    eyes(c, hx + r * 0.05, hy - r * 0.05, r * 0.9, INK, true);
    smile(c, hx + r * 0.05, hy + r * 0.06, r * 0.14, INK, Math.max(1, r * 0.08));
  };

  paintForm = function (p, k, r, dk, col) {
    SKIP = null;
    if (k.body === 'fish' && p.fish && p.fish.eel) return SYNX.drawEel(ctx, r * 1.5, dk); // Anguille électrique
    if (k.body === 'square') return F.square(r, dk);
    if (k.body === 'orb') {
      const sh = p.love ? 'heart' : k.shape;
      if (F[sh] && sh !== 'wall' && sh !== 'dots' && sh !== 'zigzag') return F[sh](r, dk);
      if (sh === 'orb' && (k.sym === 'wall' || k.sym === 'dots' || (k.sym === 'zigzag' && !dk))) {
        SKIP = k.sym;
        return F[k.sym](r, dk, col);
      }
      if (sh === 'orb' && k.sym === 'portal') {
        paintForm0(p, k, r, dk, col);
        ctx.strokeStyle = '#62f0dd';
        ctx.lineWidth = Math.max(1.2, r * 0.13);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.97, 0, Math.PI * 2);
        ctx.stroke();
        return;
      }
    }
    return paintForm0(p, k, r, dk, col);
  };
  // stamps that were too small to read at game size
  const BOOST = { mountain: 1.22, zigzag: 1.35, arrow: 1.4, portal: 1.2 };
  symStamp = function (x, k, S, col, sc) {
    if (SKIP && SKIP === k) {
      SKIP = null;
      return;
    }
    return symStamp0(x, k, S * (BOOST[k] || 1), col, sc);
  };
})();
