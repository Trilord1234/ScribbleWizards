/* Scribble Wizards — art-props.js
   5.0.0 art: breakable props (drawProp) and pickups (drawPickup). */
/* ---------- art: props ---------- */
/* Props (walls, crates, trees...) and pickups (coin, cursed coin, chest), redrawn for 5.0.0. drawProp and drawPickup
   are defined here (render() calls drawPickup for each pickup). Same footprints and hitboxes.
   Style: dark outline #1a1030, flat fill, one soft shade, one highlight (like Titi). */
let drawProp, drawPickup;
(function () {
  const O = '#1a1030';
  const SH = 'rgba(26,16,48,.2)'; // the one soft shade (multiply-like)
  const HI = 'rgba(255,255,255,.28)';
  const P2 = Path2D;

  /* ---------------- helpers ---------------- */
  function ol(c, lw) {
    c.lineWidth = lw || 3;
    c.strokeStyle = O;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }
  function rp(x, y, w, h, r) {
    const p = new P2();
    p.moveTo(x + r, y);
    p.arcTo(x + w, y, x + w, y + h, r);
    p.arcTo(x + w, y + h, x, y + h, r);
    p.arcTo(x, y + h, x, y, r);
    p.arcTo(x, y, x + w, y, r);
    p.closePath();
    return p;
  }
  function fillP(c, p, col) {
    c.fillStyle = col;
    c.fill(p);
  }
  function strokeP(c, p, lw, col) {
    c.lineWidth = lw;
    c.strokeStyle = col || O;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke(p);
  }
  // cache of per-prop static paths keyed by kind/size/damage level
  const PC = new Map();
  function cached(key, make) {
    let v = PC.get(key);
    if (!v) {
      v = make();
      PC.set(key, v);
      if (PC.size > 400) PC.delete(PC.keys().next().value);
    }
    return v;
  }
  // short jagged cracks that start on the edge of box (x,y,w,h) and run inward; caller clips to the shape
  function crackPath(seed, n, x, y, w, h) {
    const R = seeded(seed),
      p = new P2(),
      hl = new P2();
    for (let i = 0; i < n; i++) {
      const side = (R() * 4) | 0;
      let px, py, a;
      if (side === 0) (px = x + R() * w), (py = y), (a = Math.PI / 2);
      else if (side === 1) (px = x + w), (py = y + R() * h), (a = Math.PI);
      else if (side === 2) (px = x + R() * w), (py = y + h), (a = -Math.PI / 2);
      else (px = x), (py = y + R() * h), (a = 0);
      a += (R() - 0.5) * 0.9;
      const L = Math.min(w, h) * (0.3 + R() * 0.25),
        segs = 3 + ((R() * 2) | 0);
      p.moveTo(px, py);
      hl.moveTo(px + 1.2, py + 1.2);
      for (let j = 1; j <= segs; j++) {
        a += (R() - 0.5) * 1.1;
        px += (Math.cos(a) * L) / segs;
        py += (Math.sin(a) * L) / segs;
        p.lineTo(px, py);
        hl.lineTo(px + 1.2, py + 1.2);
        if (j === 2 && R() < 0.6) {
          // a little fork
          const b = a + (R() < 0.5 ? 0.9 : -0.9);
          p.moveTo(px, py);
          p.lineTo(px + Math.cos(b) * L * 0.25, py + Math.sin(b) * L * 0.25);
          p.moveTo(px, py);
        }
      }
    }
    return { p, hl };
  }
  function drawCracks(c, cp, col, lw) {
    strokeP(c, cp.hl, lw * 0.6, 'rgba(255,255,255,.22)');
    strokeP(c, cp.p, lw, col);
  }
  const dmgLevel = d => (d < 0.08 ? 0 : d < 0.4 ? 1 : d < 0.65 ? 2 : 3);

  /* ---------------- props ---------------- */
  const PD = {};

  PD.brick = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('brick' + w + h, () => rp(1.5, 1.5, w - 3, h - 3, 5));
    fillP(c, S, '#c8583a');
    c.save();
    c.clip(S);
    c.fillStyle = SH;
    c.fillRect(0, h * 0.62, w, h);
    c.fillStyle = '#e88a60';
    c.fillRect(0, 0, w, 6);
    // mortar, 2 rows staggered
    c.strokeStyle = '#8a3a28';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, h / 2);
    c.lineTo(w, h / 2);
    c.moveTo(w * 0.52, 6);
    c.lineTo(w * 0.52, h / 2);
    c.moveTo(w * 0.24, h / 2);
    c.lineTo(w * 0.24, h);
    c.moveTo(w * 0.78, h / 2);
    c.lineTo(w * 0.78, h);
    c.stroke();
    // chips at the corners
    c.fillStyle = '#8a3a28';
    c.beginPath();
    c.moveTo(w - 2, 2);
    c.lineTo(w - 9, 2);
    c.lineTo(w - 2, 8);
    c.moveTo(2, h - 2);
    c.lineTo(8, h - 2);
    c.lineTo(2, h - 7);
    c.fill();
    if (L)
      drawCracks(
        c,
        cached('brc' + q.seed + L, () => crackPath(q.seed, L + 1, 0, 0, w, h)),
        '#4a1a10',
        2
      );
    c.restore();
    strokeP(c, S, 2.5);
    return S;
  };

  PD.crate = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('cr' + w + h + (L >= 2), () => {
      if (L < 2) return rp(1.5, 1.5, w - 3, h - 3, 4);
      // broken top-right corner
      const p = new P2();
      p.moveTo(5, 1.5);
      p.lineTo(w - 16, 1.5);
      p.lineTo(w - 12, 6);
      p.lineTo(w - 8, 3);
      p.lineTo(w - 6, 10);
      p.lineTo(w - 1.5, 14);
      p.lineTo(w - 1.5, h - 5);
      p.quadraticCurveTo(w - 1.5, h - 1.5, w - 5, h - 1.5);
      p.lineTo(5, h - 1.5);
      p.quadraticCurveTo(1.5, h - 1.5, 1.5, h - 5);
      p.lineTo(1.5, 5);
      p.quadraticCurveTo(1.5, 1.5, 5, 1.5);
      p.closePath();
      return p;
    });
    fillP(c, S, '#8a5a2a');
    c.save();
    c.clip(S);
    const m = 8;
    // inner boards
    c.fillStyle = '#c8904a';
    c.fillRect(m, m, w - 2 * m, h - 2 * m);
    const bh = (h - 2 * m) / 3;
    if (L >= 2) {
      // bottom plank shifted 4px with a dark gap
      c.fillStyle = '#3a2010';
      c.fillRect(m, m + bh * 2 - 1.5, w - 2 * m, 3);
      c.fillRect(m, m + bh * 2, 4, bh);
      c.fillStyle = '#c08648';
      c.fillRect(m + 4, m + bh * 2 + 1.5, w - 2 * m - 4, bh - 1.5);
    }
    c.strokeStyle = '#a06a30';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 1; i < 3; i++) {
      c.moveTo(m, m + bh * i);
      c.lineTo(w - m, m + bh * i);
    }
    // grain
    c.moveTo(m + 5, m + bh * 0.5);
    c.lineTo(m + 16, m + bh * 0.5);
    c.moveTo(w - m - 18, m + bh * 1.55);
    c.lineTo(w - m - 6, m + bh * 1.55);
    c.moveTo(m + 8, m + bh * 2.5);
    c.lineTo(m + 20, m + bh * 2.5);
    c.stroke();
    c.strokeStyle = '#5a3418';
    c.lineWidth = 1.5;
    c.strokeRect(m, m, w - 2 * m, h - 2 * m);
    // diagonal brace (frame colour, outlined)
    c.save();
    c.translate(m, h - m);
    c.rotate(Math.atan2(-(h - 2 * m), w - 2 * m));
    const dl = Math.hypot(w - 2 * m, h - 2 * m);
    c.fillStyle = '#8a5a2a';
    c.fillRect(-2, -4, dl + 4, 8);
    c.strokeStyle = '#5a3418';
    c.lineWidth = 1.5;
    c.strokeRect(-2, -4, dl + 4, 8);
    c.fillStyle = 'rgba(255,220,160,.25)';
    c.fillRect(-2, -4, dl + 4, 2);
    c.restore();
    // frame highlight + bottom shade
    c.fillStyle = 'rgba(255,220,160,.3)';
    c.fillRect(0, 0, w, 3);
    c.fillStyle = SH;
    c.fillRect(0, h * 0.78, w, h);
    // nails
    c.fillStyle = '#3a2a20';
    for (const [x, y] of [
      [4.5, 4.5],
      [w - 4.5, 4.5],
      [4.5, h - 4.5],
      [w - 4.5, h - 4.5],
    ]) {
      if (L >= 2 && x > w / 2 && y < h / 2) continue;
      c.beginPath();
      c.arc(x, y, 1.8, 0, TAU);
      c.fill();
    }
    if (L >= 2) {
      // splinters at the broken corner
      c.fillStyle = '#e8b878';
      c.beginPath();
      c.moveTo(w - 16, 2);
      c.lineTo(w - 12, 7);
      c.lineTo(w - 14, 9);
      c.moveTo(w - 6, 10);
      c.lineTo(w - 2, 14);
      c.lineTo(w - 5, 15);
      c.fill();
    }
    if (L) {
      // short light cracks in the corners away from the brace (top-left, bottom-right)
      const cp = cached('crc2' + q.seed + L + w, () => {
        const R = seeded(q.seed),
          p = new P2(),
          bw = w - 2 * m;
        const spots = [
          [m, m + bh * 0.5, 0],
          [w - m, h - m - bh * 0.5, Math.PI],
          [m + bw * 0.2, m, Math.PI / 2],
        ].slice(0, L);
        for (const [x0, y0, a0] of spots) {
          let x = x0,
            y = y0,
            a = a0 + (R() - 0.5) * 0.6;
          const seg = (bw * 0.28) / 3;
          p.moveTo(x, y);
          for (let j = 0; j < 3; j++) {
            a += (R() - 0.5) * 0.9;
            x += Math.cos(a) * seg;
            y += Math.sin(a) * seg;
            p.lineTo(x, y);
            if (j === 1) {
              const b = a + 0.9;
              p.lineTo(x + Math.cos(b) * seg * 0.7, y + Math.sin(b) * seg * 0.7);
              p.moveTo(x, y);
            }
          }
        }
        return p;
      });
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = '#2a1a10';
      c.lineWidth = 1.8;
      c.stroke(cp);
    }
    c.restore();
    strokeP(c, S, 3);
    return S;
  };

  PD.barrel = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('ba' + w + h, () => {
      const p = new P2();
      p.moveTo(w * 0.14, 2);
      p.lineTo(w * 0.86, 2);
      p.quadraticCurveTo(w + 3, h / 2, w * 0.86, h - 2);
      p.lineTo(w * 0.14, h - 2);
      p.quadraticCurveTo(-3, h / 2, w * 0.14, 2);
      p.closePath();
      return p;
    });
    fillP(c, S, '#b0703a');
    c.save();
    c.clip(S);
    c.fillStyle = SH;
    c.fillRect(w * 0.68, 0, w, h);
    c.fillRect(0, 0, w * 0.12, h);
    c.fillStyle = 'rgba(255,210,150,.3)';
    c.fillRect(w * 0.22, 0, w * 0.12, h);
    // staves following the bulge
    c.strokeStyle = '#6a3a18';
    c.lineWidth = 1.5;
    c.beginPath();
    for (const f of [0.3, 0.5, 0.7]) {
      const bx = (f - 0.5) * 0.25 * w;
      c.moveTo(w * f, 2);
      c.quadraticCurveTo(w * f + bx * 2, h / 2, w * f, h - 2);
    }
    c.stroke();
    // hoops
    for (const y of [h * 0.2, h * 0.74]) {
      c.fillStyle = '#6a6a7a';
      c.fillRect(0, y, w, 6);
      c.fillStyle = '#b0b0c0';
      c.fillRect(0, y, w, 1.8);
      c.strokeStyle = O;
      c.lineWidth = 1.5;
      c.strokeRect(-2, y, w + 4, 6);
      c.fillStyle = '#3a3a48';
      for (const x of [w * 0.25, w * 0.5, w * 0.75]) {
        c.beginPath();
        c.arc(x, y + 3.5, 1.3, 0, TAU);
        c.fill();
      }
    }
    if (L)
      drawCracks(
        c,
        cached('bac' + q.seed + L, () => crackPath(q.seed, L + 1, 0, 0, w, h)),
        '#2a1408',
        2
      );
    c.restore();
    // dark oval top with a rim
    c.beginPath();
    c.ellipse(w / 2, 4.5, w * 0.36, 3.5, 0, 0, TAU);
    c.fillStyle = '#4a2a18';
    c.fill();
    c.strokeStyle = '#d0904a';
    c.lineWidth = 1.5;
    c.stroke();
    strokeP(c, S, 3);
    return S;
  };

  PD.vase = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('va' + w + h, () => {
      const p = new P2();
      p.moveTo(w * 0.24, 1.5);
      p.lineTo(w * 0.76, 1.5);
      p.lineTo(w * 0.72, 6);
      p.lineTo(w * 0.66, 9);
      p.quadraticCurveTo(w * 1.02, h * 0.3, w * 0.97, h * 0.58);
      p.quadraticCurveTo(w * 0.92, h * 0.86, w * 0.7, h - 4);
      p.lineTo(w * 0.74, h - 1.5);
      p.lineTo(w * 0.26, h - 1.5);
      p.lineTo(w * 0.3, h - 4);
      p.quadraticCurveTo(w * 0.08, h * 0.86, w * 0.03, h * 0.58);
      p.quadraticCurveTo(-w * 0.02, h * 0.3, w * 0.34, 9);
      p.lineTo(w * 0.28, 6);
      p.closePath();
      return p;
    });
    // handles (behind)
    c.beginPath();
    c.moveTo(w * 0.3, 10);
    c.quadraticCurveTo(-w * 0.12, h * 0.1, w * 0.08, h * 0.38);
    c.moveTo(w * 0.7, 10);
    c.quadraticCurveTo(w * 1.12, h * 0.1, w * 0.92, h * 0.38);
    c.lineWidth = 6;
    c.strokeStyle = O;
    c.lineCap = 'round';
    c.stroke();
    c.lineWidth = 2.5;
    c.strokeStyle = '#b0552a';
    c.stroke();
    fillP(c, S, '#e07a3a');
    c.save();
    c.clip(S);
    c.fillStyle = '#b0552a';
    c.beginPath();
    c.ellipse(w * 0.9, h * 0.6, w * 0.32, h * 0.6, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ffb080';
    c.beginPath();
    c.ellipse(w * 0.27, h * 0.5, w * 0.06, h * 0.2, 0.15, 0, TAU);
    c.fill();
    // decorative band with diamonds
    const by = h * 0.52;
    c.fillStyle = '#7a3a1a';
    c.fillRect(0, by, w, 7);
    c.fillStyle = '#ffc890';
    for (let x = w * 0.15; x < w * 0.9; x += w * 0.18) {
      c.beginPath();
      c.moveTo(x, by + 1);
      c.lineTo(x + 2.6, by + 3.5);
      c.lineTo(x, by + 6);
      c.lineTo(x - 2.6, by + 3.5);
      c.fill();
    }
    // lip
    c.fillStyle = 'rgba(255,200,150,.5)';
    c.fillRect(0, 0, w, 3);
    c.fillStyle = 'rgba(40,10,0,.35)';
    c.fillRect(w * 0.3, 6, w * 0.4, 2);
    if (L)
      drawCracks(
        c,
        cached('vac' + q.seed + L, () => crackPath(q.seed, L + 1, 0, 0, w, h)),
        '#4a1a08',
        1.8
      );
    c.restore();
    strokeP(c, S, 2.5);
    return S;
  };

  PD.scarecrow = (c, q, w, h) => {
    const st = q.stage || 0,
      cx = w / 2,
      t = G.time,
      sw = Math.sin(t * 1.7 + (q.seed % 7)) * 1.5;
    const fillS = (col, lw) => {
      c.fillStyle = col;
      c.fill();
      ol(c, lw || 2.5);
    };
    // pole
    c.beginPath();
    c.rect(cx - 4, 34, 8, h - 34);
    fillS('#7a4a20');
    c.fillStyle = 'rgba(255,220,160,.25)';
    c.fillRect(cx - 3, 96, 2, h - 98);
    // crossbar
    c.beginPath();
    if (st < 2) c.rect(1, 46, w - 2, 7);
    else c.rect(cx, 46, cx - 1, 7);
    fillS('#7a4a20');
    // straw tufts at the sleeve ends
    const tuft = (x, y, dir) => {
      c.beginPath();
      c.moveTo(x, y - 7);
      for (let i = 0; i < 4; i++) {
        c.lineTo(x + dir * (9 + (i % 2) * 4), y - 6 + i * 4 + sw * 0.4);
        c.lineTo(x + dir * 2, y - 4 + i * 4);
      }
      c.lineTo(x, y + 8);
      c.closePath();
      fillS('#f0c850', 2);
    };
    if (st < 2) tuft(4, 50, -1);
    tuft(w - 4, 50, 1);
    // shirt with sleeves
    c.beginPath();
    if (st < 2) {
      c.moveTo(5, 42);
    } else {
      c.moveTo(w * 0.2, 42);
    }
    c.lineTo(w - 5, 42);
    c.lineTo(w - 5, 59);
    c.lineTo(w * 0.8, 59);
    c.lineTo(w * 0.84, 96);
    c.lineTo(w * 0.16, 96);
    c.lineTo(w * 0.2, 59);
    if (st < 2) c.lineTo(5, 59);
    else c.lineTo(w * 0.2, 42);
    c.closePath();
    c.fillStyle = '#4a7ad0';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#3a5fb0';
    c.fillRect(w * 0.6, 40, w, 60);
    c.fillStyle = 'rgba(255,255,255,.18)';
    c.fillRect(0, 42, w, 3);
    // patches
    const patch = (x, y, s, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, s, s);
      c.strokeStyle = O;
      c.lineWidth = 1.5;
      c.strokeRect(x, y, s, s);
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.fillRect(x + 2, y + 2, s - 4, 1.5);
    };
    patch(w * 0.26, 64, 10, '#e05a5a');
    patch(w * 0.56, 78, 9, '#ffd060');
    // holes when damaged
    const R = seeded(q.seed);
    for (let i = 0; i < st * 2; i++) {
      const hx = w * 0.22 + R() * w * 0.55,
        hy = 62 + R() * 30;
      c.fillStyle = '#2a1a30';
      c.beginPath();
      c.moveTo(hx - 4, hy);
      c.lineTo(hx - 1, hy - 4);
      c.lineTo(hx + 4, hy - 2);
      c.lineTo(hx + 3, hy + 3);
      c.lineTo(hx - 2, hy + 4);
      c.fill();
      c.fillStyle = '#f0c850';
      c.fillRect(hx - 1, hy - 1, 4, 1.6);
    }
    c.restore();
    ol(c, 2.5);
    // rope belt + straw hem
    c.beginPath();
    c.moveTo(w * 0.18, 86);
    c.lineTo(w * 0.82, 86);
    c.lineWidth = 3;
    c.strokeStyle = '#a07a40';
    c.stroke();
    c.beginPath();
    c.moveTo(w * 0.17, 95);
    for (let i = 0; i <= 6; i++) {
      const x = w * 0.17 + ((w * 0.66) / 6) * i;
      c.lineTo(x - 2, 104 + (i % 2) * 4 + sw * 0.3);
      c.lineTo(x + (w * 0.66) / 12, 96);
    }
    c.closePath();
    fillS('#f0c850', 2);
    // collar straw
    c.beginPath();
    c.moveTo(cx - 12, 44);
    c.lineTo(cx - 9, 36);
    c.lineTo(cx - 4, 43);
    c.lineTo(cx, 35);
    c.lineTo(cx + 4, 43);
    c.lineTo(cx + 9, 36);
    c.lineTo(cx + 12, 44);
    c.closePath();
    fillS('#f0c850', 2);
    // sack head
    c.beginPath();
    c.ellipse(cx, 23, 18, 19, 0, 0, TAU);
    c.fillStyle = '#e8d090';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#c8ac68';
    c.beginPath();
    c.ellipse(cx + 14, 30, 14, 22, 0, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)';
    c.beginPath();
    c.ellipse(cx - 8, 13, 5, 3, -0.5, 0, TAU);
    c.fill();
    c.restore();
    c.beginPath();
    c.ellipse(cx, 23, 18, 19, 0, 0, TAU);
    ol(c, 2.5);
    // rope at the neck
    c.beginPath();
    c.moveTo(cx - 10, 40);
    c.quadraticCurveTo(cx, 44, cx + 10, 40);
    c.lineWidth = 3;
    c.strokeStyle = '#a07a40';
    c.stroke();
    // button eyes
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(cx + s * 7, 21, 3.6, 0, TAU);
      c.fillStyle = '#2a1a30';
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(cx + s * 7 - 1, 19.8, 1.1, 0, TAU);
      c.fill();
    }
    // cheeks
    c.fillStyle = 'rgba(240,120,110,.45)';
    c.beginPath();
    c.arc(cx - 11, 28, 3, 0, TAU);
    c.arc(cx + 11, 28, 3, 0, TAU);
    c.fill();
    // stitched smile
    c.beginPath();
    c.moveTo(cx - 9, 29);
    c.quadraticCurveTo(cx, 36, cx + 9, 29);
    c.strokeStyle = '#2a1a30';
    c.lineWidth = 2;
    c.stroke();
    c.lineWidth = 1.3;
    c.beginPath();
    for (const f of [-6, -2, 2, 6]) {
      const yy = 29 + 7 * (1 - (f / 9) * (f / 9)) * 0.5 + 1;
      c.moveTo(cx + f, yy - 2.5);
      c.lineTo(cx + f, yy + 2.5);
    }
    c.stroke();
    // floppy straw hat
    if (st < 1) {
      c.save();
      c.translate(cx, 8);
      c.rotate(-0.08);
      // straw under the brim
      c.fillStyle = '#f0c850';
      c.beginPath();
      c.moveTo(-17, 2);
      c.lineTo(-20, 9);
      c.lineTo(-13, 4);
      c.lineTo(-12, 10);
      c.lineTo(-8, 3);
      c.moveTo(17, 2);
      c.lineTo(20, 9);
      c.lineTo(13, 4);
      c.lineTo(12, 10);
      c.lineTo(8, 3);
      c.fill();
      c.beginPath();
      c.moveTo(-14, 1);
      c.quadraticCurveTo(-13, -22, 2, -24);
      c.quadraticCurveTo(15, -22, 14, 1);
      c.closePath();
      c.fillStyle = '#8a5a2a';
      c.fill();
      ol(c, 2.5);
      c.beginPath();
      c.rect(-14, -6, 28, 6);
      c.fillStyle = '#c84a3a';
      c.fill();
      ol(c, 1.8);
      c.beginPath();
      c.ellipse(0, 1, 28, 6, 0, 0, TAU);
      c.fillStyle = '#9a6a32';
      c.fill();
      ol(c, 2.5);
      c.fillStyle = 'rgba(255,230,170,.3)';
      c.beginPath();
      c.ellipse(-8, -1, 12, 2, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    return null; // overlays use the bounding box (as before)
  };

  PD.pillar = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const broken = L >= 2;
    // base and capital (two steps each)
    const cap = cached('pcap' + w + broken, () => {
      if (!broken) return rp(1.5, 1.5, w - 3, 13, 3);
      const p = new P2();
      p.moveTo(14, 1.5);
      p.lineTo(w - 4, 1.5);
      p.quadraticCurveTo(w - 1.5, 1.5, w - 1.5, 4);
      p.lineTo(w - 1.5, 14.5);
      p.lineTo(1.5, 14.5);
      p.lineTo(1.5, 9);
      p.lineTo(6, 7);
      p.lineTo(8, 3);
      p.closePath();
      return p;
    });
    const cap2 = cached('pcap2' + w, () => rp(4, 13, w - 8, 8, 2));
    const base = cached('pbase' + w + h, () => rp(1.5, h - 13, w - 3, 11.5, 3));
    const base2 = cached('pbase2' + w + h, () => rp(4, h - 20, w - 8, 8, 2));
    const shaft = cached('psh' + w + h, () => rp(7, 20, w - 14, h - 39, 1));
    fillP(c, shaft, '#c8c0d8');
    c.save();
    c.clip(shaft);
    c.fillStyle = SH;
    c.fillRect(w * 0.64, 0, w, h);
    c.fillStyle = 'rgba(238,232,248,.8)';
    c.fillRect(w * 0.24, 0, 5, h);
    c.strokeStyle = '#9a90b0';
    c.lineWidth = 2;
    c.beginPath();
    for (const f of [0.36, 0.5, 0.64]) {
      c.moveTo(w * f, 22);
      c.lineTo(w * f, h - 20);
    }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)';
    c.lineWidth = 1;
    c.beginPath();
    for (const f of [0.36, 0.5, 0.64]) {
      c.moveTo(w * f - 2, 22);
      c.lineTo(w * f - 2, h - 20);
    }
    c.stroke();
    if (L)
      drawCracks(
        c,
        cached('pic' + q.seed + L + h, () => crackPath(q.seed, L + 1, 7, 20, w - 14, h - 39)),
        '#3a3050',
        2.2
      );
    c.restore();
    strokeP(c, shaft, 2.5);
    for (const [p, col] of [
      [base2, '#b8b0cc'],
      [base, '#c8c0d8'],
      [cap2, '#b8b0cc'],
      [cap, '#c8c0d8'],
    ]) {
      fillP(c, p, col);
      c.save();
      c.clip(p);
      c.fillStyle = 'rgba(238,232,248,.9)';
      c.fillRect(0, 0, w, 3.5);
      c.fillRect(0, h - 13, w, 3);
      c.fillStyle = SH;
      c.fillRect(w * 0.72, 0, w, h);
      c.restore();
      strokeP(c, p, 2.5);
    }
    // small chip on the capital
    c.fillStyle = '#9a90b0';
    c.beginPath();
    c.moveTo(w - 12, 1.5);
    c.lineTo(w - 6, 1.5);
    c.lineTo(w - 9, 5);
    c.fill();
    if (broken) {
      // rubble pebbles at the base
      for (const [x, r] of [
        [-3, 4],
        [w + 4, 3.2],
      ]) {
        c.beginPath();
        c.ellipse(x, h - r, r + 1, r, 0, 0, TAU);
        c.fillStyle = '#b8b0cc';
        c.fill();
        ol(c, 2);
      }
    }
    return cached('psil' + w + h, () => rp(0, 0, w, h, 3));
  };

  PD.slab = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg),
      tf = 9; // fake top face height
    // faint floating glow under it
    c.fillStyle = 'rgba(180,140,255,.09)';
    c.beginPath();
    c.ellipse(w / 2, h + 9 + Math.sin(G.time * 2) * 3, w * 0.32, 5, 0, 0, TAU);
    c.fill();
    // chipped, irregular outline
    const S = cached('sl2' + w + h, () => {
      const p = new P2();
      p.moveTo(6, 1.5);
      p.lineTo(w * 0.22, 1.5);
      p.lineTo(w * 0.24, 4);
      p.lineTo(w * 0.27, 1.5);
      p.lineTo(w * 0.58, 1.5);
      p.lineTo(w * 0.6, 3.5);
      p.lineTo(w * 0.63, 3);
      p.lineTo(w * 0.65, 1.5);
      p.lineTo(w - 9, 1.5);
      p.lineTo(w - 4, 5);
      p.lineTo(w - 1.5, 6);
      p.lineTo(w - 1.5, h - 6);
      p.quadraticCurveTo(w - 1.5, h - 1.5, w - 6, h - 1.5);
      p.lineTo(w * 0.4, h - 1.5);
      p.lineTo(w * 0.38, h - 4);
      p.lineTo(w * 0.35, h - 1.5);
      p.lineTo(6, h - 1.5);
      p.quadraticCurveTo(1.5, h - 1.5, 1.5, h - 6);
      p.lineTo(1.5, 8);
      p.lineTo(3, 4);
      p.closePath();
      return p;
    });
    fillP(c, S, '#a8a0c0');
    c.save();
    c.clip(S);
    c.fillStyle = '#c8c0dc';
    c.fillRect(0, 0, w, tf);
    c.fillStyle = '#8a82a2';
    c.fillRect(0, h - 7, w, 7);
    c.fillStyle = '#6a6280';
    c.fillRect(0, tf, w, 2);
    c.fillStyle = 'rgba(255,255,255,.4)';
    c.fillRect(0, 1.5, w, 1.5);
    // joints on the front face
    c.strokeStyle = '#6a6280';
    c.lineWidth = 2;
    c.beginPath();
    for (const f of [0.34, 0.67]) {
      c.moveTo(w * f, tf + 2);
      c.lineTo(w * f - 2, h);
      c.moveTo(w * f + 3, 0);
      c.lineTo(w * f + 1, tf);
    }
    c.stroke();
    const R = seeded(77 + w);
    c.fillStyle = '#8a82a2';
    for (let i = 0; i < 12; i++) c.fillRect(R() * w, tf + 3 + R() * (h - tf - 8), 2, 2);
    if (L)
      drawCracks(
        c,
        cached('slc' + q.seed + L, () => crackPath(q.seed, L * 2, 0, tf, w, h - tf)),
        '#3a3050',
        2
      );
    c.restore();
    strokeP(c, S, 3);
    // moss: 2 irregular clumps spilling over the front edge
    const moss = cached('slm2' + w + h, () => {
      const p = new P2();
      for (const [x0, x1, drips] of [
        [
          0.1,
          0.33,
          [
            [0.15, 14],
            [0.42, 6],
            [0.6, 11],
            [0.85, 4],
          ],
        ],
        [
          0.7,
          0.81,
          [
            [0.3, 9],
            [0.7, 5],
          ],
        ],
      ]) {
        const a = w * x0,
          b = w * x1,
          ww = b - a;
        p.moveTo(a, 5);
        p.quadraticCurveTo(a + ww * 0.1, -2, a + ww * 0.3, 0);
        p.quadraticCurveTo(a + ww * 0.55, -3, a + ww * 0.75, 0.5);
        p.quadraticCurveTo(a + ww * 0.95, -1, b, 4);
        p.lineTo(b - 2, tf + 2);
        for (let i = drips.length - 1; i >= 0; i--) {
          const [f, d] = drips[i],
            x = a + ww * f;
          p.lineTo(x + 3, tf + 2);
          p.quadraticCurveTo(x + 3, tf + 2 + d, x, tf + 2 + d);
          p.quadraticCurveTo(x - 3, tf + 2 + d, x - 3, tf + 2);
        }
        p.lineTo(a + 2, tf + 1);
        p.closePath();
      }
      return p;
    });
    fillP(c, moss, '#5aa040');
    c.save();
    c.clip(moss);
    c.fillStyle = '#3a7a2a';
    c.fillRect(0, tf + 3, w, h);
    c.restore();
    strokeP(c, moss, 2);
    // tiny tufts sticking up
    c.strokeStyle = '#8ad060';
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    for (const [f, hh] of [
      [0.14, 6],
      [0.2, 4],
      [0.29, 5],
      [0.76, 5],
    ]) {
      c.moveTo(w * f, 0);
      c.lineTo(w * f + 1.5, -hh);
    }
    c.stroke();
    return S;
  };

  PD.concrete = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg),
      broken = L >= 2;
    const rows = 6,
      rh = h / rows;
    const S = cached('co' + w + h + broken, () => {
      if (!broken) return rp(1.5, 1.5, w - 3, h - 3, 5);
      const p = new P2();
      p.moveTo(5, 1.5);
      p.lineTo(w * 0.55, 1.5);
      p.lineTo(w * 0.55 + 2, rh * 0.4);
      p.lineTo(w * 0.62, rh);
      p.lineTo(w - 1.5, rh);
      p.lineTo(w - 1.5, h - 5);
      p.quadraticCurveTo(w - 1.5, h - 1.5, w - 5, h - 1.5);
      p.lineTo(5, h - 1.5);
      p.quadraticCurveTo(1.5, h - 1.5, 1.5, h - 5);
      p.lineTo(1.5, 5);
      p.quadraticCurveTo(1.5, 1.5, 5, 1.5);
      p.closePath();
      return p;
    });
    fillP(c, S, '#6a6a7a');
    c.save();
    c.clip(S);
    // stone blocks, staggered rows
    const R = seeded(31);
    const blocks = [];
    for (let r = 0; r < rows; r++) {
      const off = r % 2 ? -w * 0.5 : 0;
      for (let x = off; x < w; x += w) {
        for (const [bx, bw] of [
          [x, w * 0.55],
          [x + w * 0.55, w * 0.45],
        ]) {
          blocks.push([bx, r * rh, bw, rh, R() < 0.5]);
        }
      }
    }
    for (const [bx, by, bw, bh, alt] of blocks) {
      c.fillStyle = alt ? '#9a9aa8' : '#b8b8c8';
      c.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.fillRect(bx + 1.5, by + 1.5, bw - 3, 2);
      c.fillStyle = SH;
      c.fillRect(bx + 1.5, by + bh - 5, bw - 3, 3.5);
    }
    // missing block (dark recess)
    if (broken) {
      c.fillStyle = '#2a2438';
      c.fillRect(1.5, rh * 3 + 1.5, w * 0.5 - 3, rh - 3);
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.fillRect(1.5, rh * 3 + 1.5, w * 0.5 - 3, 4);
    }
    // two glowing runes (summoned wall)
    const fl = broken
      ? Math.sin(G.time * 13) > 0.3
        ? 0.35
        : 0.12
      : 0.75 + 0.25 * Math.sin(G.time * 3);
    const rune = (x, y, k) => {
      c.beginPath();
      if (k) {
        c.moveTo(x, y - 6);
        c.lineTo(x + 5, y);
        c.lineTo(x, y + 6);
        c.lineTo(x - 5, y);
        c.closePath();
        c.moveTo(x, y - 9);
        c.lineTo(x, y + 9);
      } else {
        c.moveTo(x, y + 7);
        c.lineTo(x, y - 7);
        c.moveTo(x - 6, y - 6);
        c.lineTo(x, y);
        c.lineTo(x + 6, y - 6);
      }
      c.lineCap = 'round';
      c.strokeStyle = `rgba(138,200,255,${0.3 * fl})`;
      c.lineWidth = 6;
      c.stroke();
      c.strokeStyle = `rgba(160,215,255,${fl})`;
      c.lineWidth = 2;
      c.stroke();
    };
    rune(w * 0.27, rh * 1.5, 1);
    rune(w * 0.5, rh * 4.5, 0);
    if (L)
      drawCracks(
        c,
        cached('coc' + q.seed + L, () => crackPath(q.seed, L + 1, 0, 0, w, h)),
        '#3a3a48',
        2
      );
    c.restore();
    strokeP(c, S, 3);
    return S;
  };

  PD.rampart = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('ra' + w + h, () => {
      const p = new P2(),
        cw = w / 3 - 10;
      p.moveTo(1.5, h - 1.5);
      p.lineTo(1.5, 3);
      for (let i = 0; i < 3; i++) {
        const x0 = i * (w / 3) + 2;
        p.lineTo(x0, 1.5);
        p.lineTo(x0 + cw, 1.5);
        p.lineTo(x0 + cw, 22);
        if (i < 2) p.lineTo((i + 1) * (w / 3) + 2, 22);
      }
      p.lineTo(w - 1.5, 22);
      p.lineTo(w - 1.5, h - 1.5);
      p.closePath();
      return p;
    });
    // pennant on the middle crenel
    const px = w / 2;
    c.beginPath();
    c.moveTo(px, 2);
    c.lineTo(px, -34);
    c.lineWidth = 3;
    c.strokeStyle = O;
    c.stroke();
    const wv = Math.sin(G.time * 5 + (q.seed % 5)) * 3;
    c.beginPath();
    c.moveTo(px + 1, -34);
    c.quadraticCurveTo(px + 12, -30 + wv, px + 24, -27 + wv);
    c.quadraticCurveTo(px + 12, -24 - wv * 0.5, px + 1, -20);
    c.closePath();
    c.fillStyle = '#e05a5a';
    c.fill();
    ol(c, 2);
    fillP(c, S, '#9890a8');
    c.save();
    c.clip(S);
    c.fillStyle = SH;
    c.fillRect(w * 0.7, 0, w, h);
    c.fillStyle = '#bab4c8';
    c.fillRect(0, 0, w, 4);
    c.fillRect(0, 22, w, 3);
    c.strokeStyle = '#7a7290';
    c.lineWidth = 2;
    c.beginPath();
    for (let y = 40, r = 0; y < h; y += 24, r++) {
      c.moveTo(0, y);
      c.lineTo(w, y);
      for (let x = (r % 2) * 20 + 10; x < w; x += 40) {
        c.moveTo(x, y);
        c.lineTo(x, y + 24);
      }
    }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.lineWidth = 1;
    c.beginPath();
    for (let y = 42; y < h; y += 24) {
      c.moveTo(0, y);
      c.lineTo(w, y);
    }
    c.stroke();
    if (L)
      drawCracks(
        c,
        cached('rac' + q.seed + L, () => crackPath(q.seed, L + 2, 0, 22, w, h - 22)),
        '#3a3050',
        2.2
      );
    c.restore();
    strokeP(c, S, 3);
    // arched window with a warm glow
    const wx = w / 2,
      wy = 56;
    const wg = c.createRadialGradient(wx, wy + 20, 4, wx, wy + 20, 30);
    wg.addColorStop(0, 'rgba(255,210,122,.35)');
    wg.addColorStop(1, 'rgba(255,210,122,0)');
    c.fillStyle = wg;
    c.beginPath();
    c.arc(wx, wy + 20, 30, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(wx - 9, wy + 36);
    c.lineTo(wx - 9, wy + 10);
    c.arc(wx, wy + 10, 9, Math.PI, 0);
    c.lineTo(wx + 9, wy + 36);
    c.closePath();
    c.fillStyle = '#ffd27a';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#e8a048';
    c.fillRect(wx, wy, 12, 40);
    c.restore();
    c.strokeStyle = '#2a2040';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(wx, wy + 2);
    c.lineTo(wx, wy + 36);
    c.moveTo(wx - 9, wy + 20);
    c.lineTo(wx + 9, wy + 20);
    c.stroke();
    c.beginPath();
    c.moveTo(wx - 9, wy + 36);
    c.lineTo(wx - 9, wy + 10);
    c.arc(wx, wy + 10, 9, Math.PI, 0);
    c.lineTo(wx + 9, wy + 36);
    c.closePath();
    ol(c, 3);
    return S;
  };

  PD.pyramid = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg);
    const S = cached('py' + w + h, () => {
      const p = new P2();
      p.moveTo(1.5, h - 1.5);
      p.lineTo(w / 2, 1.5);
      p.lineTo(w - 1.5, h - 1.5);
      p.closePath();
      return p;
    });
    fillP(c, S, '#e0b860');
    c.save();
    c.clip(S);
    c.fillStyle = '#b88a40';
    c.beginPath();
    c.moveTo(w / 2, 0);
    c.lineTo(w, h);
    c.lineTo(w * 0.62, h);
    c.closePath();
    c.fill();
    // block rows + staggered joints
    c.strokeStyle = '#a87a38';
    c.lineWidth = 2;
    c.beginPath();
    let r = 0;
    for (let y = 18; y < h; y += 18, r++) {
      c.moveTo(0, y);
      c.lineTo(w, y);
      for (let x = w / 2 + (r % 2 ? 12 : 0) - 240; x < w; x += 24) {
        c.moveTo(x, y);
        c.lineTo(x, y + 18);
      }
    }
    c.stroke();
    c.strokeStyle = 'rgba(255,240,190,.45)';
    c.lineWidth = 1.2;
    c.beginPath();
    for (let y = 20; y < h; y += 18) {
      c.moveTo(0, y);
      c.lineTo(w * 0.6, y);
    }
    c.stroke();
    // golden capstone
    c.fillStyle = '#ffe070';
    c.beginPath();
    c.moveTo(w / 2, 0);
    c.lineTo(w / 2 + 14, 18);
    c.lineTo(w / 2 - 14, 18);
    c.closePath();
    c.fill();
    c.fillStyle = '#e0a830';
    c.beginPath();
    c.moveTo(w / 2, 0);
    c.lineTo(w / 2 + 14, 18);
    c.lineTo(w / 2 + 4, 18);
    c.closePath();
    c.fill();
    if (L)
      drawCracks(
        c,
        cached('pyc' + q.seed + L, () => crackPath(q.seed, L + 2, 0, 20, w, h - 20)),
        '#6a4a18',
        2
      );
    c.restore();
    c.beginPath();
    c.moveTo(w / 2 - 14, 18);
    c.lineTo(w / 2 + 14, 18);
    c.strokeStyle = O;
    c.lineWidth = 2;
    c.stroke();
    strokeP(c, S, 3);
    // glint
    const gl = 0.5 + 0.5 * Math.sin(G.time * 3);
    c.save();
    c.translate(w / 2 - 4, 9);
    c.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * gl})`;
    starPath(c, 4 + gl * 2, 1.2, 4);
    c.fill();
    c.restore();
    return S;
  };

  PD.tomb = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg),
      broken = L >= 2;
    const S = cached('to' + w + h + broken, () => {
      const p = new P2(),
        r = w / 2 - 1.5;
      p.moveTo(1.5, h - 1.5);
      p.lineTo(1.5, w / 2);
      if (!broken) p.arc(w / 2, w / 2, r, Math.PI, 0);
      else {
        p.arc(w / 2, w / 2, r, Math.PI, -0.75);
        p.lineTo(w * 0.78, w * 0.3);
        p.lineTo(w * 0.86, w * 0.36);
        p.lineTo(w * 0.84, w * 0.44);
        p.lineTo(w - 1.5, w * 0.5);
      }
      p.lineTo(w - 1.5, h - 1.5);
      p.closePath();
      return p;
    });
    fillP(c, S, '#9a94b0');
    c.save();
    c.clip(S);
    c.fillStyle = '#7a7490';
    c.fillRect(w * 0.74, 0, w, h);
    c.fillStyle = '#c0bad4';
    c.fillRect(w * 0.12, 0, 4, h);
    c.fillStyle = 'rgba(255,255,255,.25)';
    c.beginPath();
    c.arc(w / 2, w / 2, w / 2 - 5, Math.PI * 1.05, Math.PI * 1.6);
    c.lineWidth = 2.5;
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.stroke();
    // engraving with a light bevel
    c.font = '900 15px Nunito, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#c8c2da';
    c.fillText('R.I.P', w / 2 + 1, w / 2 + 9);
    c.fillStyle = '#4a4460';
    c.fillText('R.I.P', w / 2, w / 2 + 8);
    const cx = w / 2,
      cy = w / 2 + 16;
    c.fillStyle = '#c8c2da';
    c.fillRect(cx - 1, cy + 1, 5, 23);
    c.fillRect(cx - 9, cy + 7, 21, 5);
    c.fillStyle = '#4a4460';
    c.fillRect(cx - 2, cy, 5, 23);
    c.fillRect(cx - 10, cy + 6, 21, 5);
    if (L)
      drawCracks(
        c,
        cached('toc' + q.seed + L, () => crackPath(q.seed, L + 1, 0, 0, w, h)),
        '#2a2438',
        2.2
      );
    c.restore();
    strokeP(c, S, 3);
    // moss tufts hugging the base + grass blades
    const moss = cached('tom' + w + h, () => {
      const p = new P2();
      p.moveTo(-4, h);
      p.quadraticCurveTo(-3, h - 9, 5, h - 8);
      p.quadraticCurveTo(8, h - 15, 15, h - 10);
      p.quadraticCurveTo(21, h - 14, 25, h - 7);
      p.quadraticCurveTo(29, h - 4, 30, h);
      p.closePath();
      p.moveTo(w - 16, h);
      p.quadraticCurveTo(w - 13, h - 8, w - 7, h - 6);
      p.quadraticCurveTo(w - 1, h - 10, w + 4, h);
      p.closePath();
      return p;
    });
    fillP(c, moss, '#5aa040');
    c.save();
    c.clip(moss);
    c.fillStyle = '#3a7a2a';
    c.fillRect(-10, h - 4, w + 20, 6);
    c.restore();
    strokeP(c, moss, 2);
    c.beginPath();
    for (const [x, hh, d] of [
      [-6, 9, -2],
      [2, 12, 1],
      [w - 6, 10, 2],
      [w + 3, 7, 3],
      [28, 8, 2],
    ]) {
      c.moveTo(x, h);
      c.quadraticCurveTo(x + d * 0.4, h - hh * 0.6, x + d, h - hh);
    }
    c.strokeStyle = '#3a7a2a';
    c.lineWidth = 2;
    c.stroke();
    return S;
  };

  PD.bigtree = (c, q, w, h, dmg) => {
    const L = dmgLevel(dmg),
      t = G.time,
      s = Math.sin(t * 1.2) * 3;
    // trunk with flared roots
    const T = cached('btt' + w + h, () => {
      const p = new P2();
      p.moveTo(w * 0.33, h * 0.3);
      p.lineTo(w * 0.3, h * 0.78);
      p.quadraticCurveTo(w * 0.24, h * 0.95, w * 0.04, h - 1.5);
      p.lineTo(w * 0.3, h - 1.5);
      p.quadraticCurveTo(w * 0.4, h * 0.97, w * 0.5, h - 1.5);
      p.quadraticCurveTo(w * 0.6, h * 0.97, w * 0.7, h - 1.5);
      p.lineTo(w * 0.96, h - 1.5);
      p.quadraticCurveTo(w * 0.76, h * 0.95, w * 0.7, h * 0.78);
      p.lineTo(w * 0.67, h * 0.3);
      p.closePath();
      return p;
    });
    // broken branch stub (damaged)
    if (L >= 2) {
      c.beginPath();
      c.moveTo(w * 0.68, h * 0.6);
      c.lineTo(w * 1.02, h * 0.52);
      c.lineTo(w * 1.05, h * 0.555);
      c.lineTo(w * 0.99, h * 0.57);
      c.lineTo(w * 1.03, h * 0.59);
      c.lineTo(w * 0.69, h * 0.66);
      c.closePath();
      c.fillStyle = '#7a4a28';
      c.fill();
      ol(c, 2.5);
      c.fillStyle = '#e8c890';
      c.beginPath();
      c.moveTo(w * 1.02, h * 0.525);
      c.lineTo(w * 1.045, h * 0.555);
      c.lineTo(w * 1.0, h * 0.57);
      c.fill();
    }
    fillP(c, T, '#7a4a28');
    c.save();
    c.clip(T);
    c.fillStyle = SH;
    c.fillRect(w * 0.55, 0, w, h);
    c.fillStyle = 'rgba(255,220,170,.22)';
    c.fillRect(w * 0.36, 0, 4, h);
    c.strokeStyle = '#5a3418';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(w * 0.42, h * 0.4);
    c.quadraticCurveTo(w * 0.39, h * 0.5, w * 0.43, h * 0.6);
    c.moveTo(w * 0.6, h * 0.36);
    c.quadraticCurveTo(w * 0.63, h * 0.5, w * 0.59, h * 0.56);
    c.moveTo(w * 0.4, h * 0.8);
    c.quadraticCurveTo(w * 0.36, h * 0.9, w * 0.3, h * 0.97);
    c.moveTo(w * 0.6, h * 0.82);
    c.quadraticCurveTo(w * 0.64, h * 0.9, w * 0.72, h * 0.97);
    c.stroke();
    if (L)
      drawCracks(
        c,
        cached('btc' + q.seed + L, () => crackPath(q.seed, L, w * 0.3, h * 0.35, w * 0.4, h * 0.6)),
        '#2a1408',
        2.2
      );
    c.restore();
    strokeP(c, T, 3);
    // a little hollow with eyes (personality)
    const hx = w * 0.5,
      hy = h * 0.66;
    c.beginPath();
    c.ellipse(hx, hy, 9, 12, 0, 0, TAU);
    c.fillStyle = '#2a1408';
    c.fill();
    ol(c, 2.5);
    const blink = Math.sin(t * 0.7 + (q.seed % 9)) > 0.97 ? 0.15 : 1;
    c.fillStyle = '#ffe070';
    c.beginPath();
    c.ellipse(hx - 3.5, hy - 2, 2, 2.6 * blink, 0, 0, TAU);
    c.ellipse(hx + 3.5, hy - 2, 2, 2.6 * blink, 0, 0, TAU);
    c.fill();
    // canopy: merged lobes with one outline
    const lobes = [
      [w * 0.5, h * 0.1, 50],
      [w * 0.12, h * 0.2, 42],
      [w * 0.88, h * 0.19, 44],
      [w * -0.1, h * 0.34, 36],
      [w * 1.1, h * 0.33, 38],
      [w * 0.5, h * 0.32, 50],
      [w * 0.24, h * 0.03, 34],
      [w * 0.78, h * 0.02, 32],
    ];
    const CP = cached('btl' + w + h, () => {
      const p = new P2();
      for (const [x, y, r] of lobes) {
        p.moveTo(x + r, y);
        p.arc(x, y, r, 0, TAU);
      }
      return p;
    });
    c.save();
    c.translate(s, 0);
    strokeP(c, CP, 6);
    const base = L >= 1 ? (L >= 2 ? '#4a8a4a' : '#3a944a') : '#3a9a4a';
    fillP(c, CP, base);
    c.save();
    c.clip(CP);
    c.fillStyle = L >= 2 ? '#3a6e3e' : '#2a7a3a';
    c.beginPath();
    c.ellipse(w * 0.5, h * 0.48, w * 1.0, h * 0.14, 0, 0, TAU);
    c.fill();
    c.fillStyle = L >= 2 ? '#78a868' : '#6ac860';
    for (const [x, y, r] of [lobes[0], lobes[1], lobes[2], lobes[6], lobes[7]]) {
      c.beginPath();
      c.arc(x - r * 0.25, y - r * 0.3, r * 0.45, 0, TAU);
      c.fill();
    }
    // inner lobe lines
    c.restore();
    // apples
    const R2 = seeded(q.seed);
    const na = L >= 2 ? 4 : 8;
    for (let i = 0; i < na; i++) {
      const lb = lobes[(R2() * lobes.length) | 0],
        a = R2() * TAU,
        d = R2() * lb[2] * 0.65;
      const ax = lb[0] + Math.cos(a) * d,
        ay = lb[1] + Math.sin(a) * d;
      c.beginPath();
      c.arc(ax, ay, 5.5, 0, TAU);
      c.fillStyle = '#e84a4a';
      c.fill();
      ol(c, 1.8);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(ax - 1.8, ay - 1.8, 1.4, 0, TAU);
      c.fill();
    }
    c.restore();
    // falling leaves when damaged
    if (L >= 1) {
      const R3 = seeded(q.seed + 5);
      for (let i = 0; i < L * 2; i++) {
        const ph = R3(),
          lx = -30 + R3() * (w + 60),
          k = (t * 0.35 + ph) % 1,
          ly = h * 0.3 + k * h * 0.65;
        c.save();
        c.translate(lx + Math.sin(t * 2 + i) * 8, ly);
        c.rotate(Math.sin(t * 3 + i) * 0.8);
        c.globalAlpha = Math.min(1, (1 - k) * 3);
        c.beginPath();
        c.ellipse(0, 0, 5, 2.6, 0, 0, TAU);
        c.fillStyle = '#5aa040';
        c.fill();
        ol(c, 1.5);
        c.restore();
      }
    }
    return null;
  };

  PD.tramp = (c, q, w, h) => {
    const dip = q.flash > 0 ? 3 : 0,
      cy = 10,
      rx = w / 2 - 2,
      ry = 9.5, // 3/4 tilt: taller ellipse, same footprint
      mrx = w / 2 - 16,
      mry = 5.6;
    // 3 sturdy legs
    for (const x of [12, w / 2, w - 12]) {
      c.beginPath();
      c.rect(x - 3, 13, 6, h - 14);
      c.fillStyle = '#3a3450';
      c.fill();
      ol(c, 2);
      c.beginPath();
      c.rect(x - 5, h - 3.5, 10, 3);
      c.fillStyle = '#2a2040';
      c.fill();
      ol(c, 1.5);
    }
    // rim
    c.beginPath();
    c.ellipse(w / 2, cy, rx, ry, 0, 0, TAU);
    c.fillStyle = '#2a2040';
    c.fill();
    ol(c, 2.5);
    // springs: zig-zags joining rim to mat, front half
    for (let i = 0; i <= 8; i++) {
      const a = 0.15 + (i / 8) * (Math.PI - 0.3),
        ca = Math.cos(a),
        sa = Math.sin(a),
        x0 = w / 2 + ca * (rx - 2),
        y0 = cy + sa * (ry - 2),
        x1 = w / 2 + ca * mrx,
        y1 = cy + sa * mry + dip;
      c.beginPath();
      c.moveTo(x0, y0);
      for (let j = 1; j < 5; j++) {
        const f = j / 5,
          z = j % 2 ? 1.6 : -1.6;
        c.lineTo(x0 + (x1 - x0) * f + z, y0 + (y1 - y0) * f);
      }
      c.lineTo(x1, y1);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = O;
      c.lineWidth = 2.6;
      c.stroke();
      c.strokeStyle = '#c0c0d0';
      c.lineWidth = 1.2;
      c.stroke();
    }
    // bouncy mat, lighter centre
    c.save();
    c.translate(w / 2, cy + dip);
    c.scale(1, mry / mrx);
    const mg = c.createRadialGradient(-6, -4, 2, 0, 0, mrx);
    mg.addColorStop(0, '#ffa0d0');
    mg.addColorStop(1, '#ff6fb0');
    c.beginPath();
    c.arc(0, 0, mrx, 0, TAU);
    c.fillStyle = mg;
    c.fill();
    c.restore();
    c.beginPath();
    c.ellipse(w / 2, cy + dip, mrx, mry, 0, 0, TAU);
    ol(c, 1.6);
    c.beginPath();
    c.ellipse(w / 2, cy + dip, mrx - 4, mry - 1.8, 0, Math.PI * 1.15, Math.PI * 1.6);
    c.strokeStyle = 'rgba(255,255,255,.75)';
    c.lineWidth = 1.3;
    c.stroke();
    // star decals on the rim front
    c.fillStyle = '#ffe070';
    for (const x of [w * 0.2, w * 0.8]) {
      c.save();
      c.translate(x, cy + ry - 3);
      starPath(c, 2.6, 1.1, 5);
      c.fill();
      c.restore();
    }
    return null;
  };

  const PSTATIC = { brick: 1, crate: 1, barrel: 1, vase: 1, pillar: 1, tomb: 1 };
  drawProp = function (q) {
    const fn = PD[q.kind];
    if (!fn) return PVP.drawProp(q); // (the floors and the cover of the duel's arenas: duel-arenas.js)
    const w = q.w,
      h = q.h,
      dmg = 1 - Math.max(0, q.hp) / q.max;
    ctx.save();
    if (q.rise < 1) {
      ctx.beginPath();
      ctx.rect(q.x - 30, 0, w + 60, GROUND);
      ctx.clip();
    }
    const top = propTop(q);
    ctx.translate(q.x + (q.flash > 0 ? rnd(-2, 2) : 0), top);
    ctx.lineJoin = 'round';
    // 5.0.1 perf: the props that do not move are sprites (key: size, seed, damage level); live while frosted or hit
    const d = q.kind === 'tramp' ? 0 : dmg;
    let sil;
    if (PSTATIC[q.kind] && !(q.frost > 0) && !(q.flash > 0))
      sprPart(
        'pr' + q.kind + w + 'x' + h + '|' + q.seed + '|' + dmgLevel(d),
        -24,
        -24,
        w + 24,
        h + 24,
        () => {
          sil = fn(ctx, q, w, h, d);
        }
      );
    else sil = fn(ctx, q, w, h, d);
    const ov = col => {
      ctx.fillStyle = col;
      if (sil) ctx.fill(sil);
      else ctx.fillRect(0, 0, w, h);
    };
    if (q.frost > 0) ov(`rgba(190,235,255,${0.4 * Math.min(1, q.frost)})`);
    if (q.flash > 0) ov(`rgba(255,255,255,${q.flash * 3})`);
    ctx.restore();
    if (q.handT > 0) {
      // the zombie hand rising next to a tomb (the game's drawing)
      const hx = q.handX || q.x + q.w + 16,
        rise = Math.min(1, (0.9 - q.handT) * 6) * Math.min(1, q.handT * 4);
      ctx.save();
      ctx.translate(hx, GROUND);
      ctx.fillStyle = '#7fb85a';
      ctx.fillRect(-7, -40 * rise, 14, 40 * rise);
      ctx.beginPath();
      ctx.arc(0, -40 * rise, 11, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 4; i++) ctx.fillRect(-10 + i * 6, -62 * rise, 4, 18 * rise);
      ctx.restore();
    }
  };

  /* ---------------- pickups (coin, cursed coin, chest) ---------------- */
  function chestArt(c, open) {
    // shared chest design (pickup + relic): body -36..36 x -38..0, domed lid up to -60. open: 0 closed
    c.lineJoin = 'round';
    // body
    c.beginPath();
    c.roundRect(-36, -38, 72, 38, 5);
    c.fillStyle = '#8a4a20';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = SH;
    c.fillRect(-40, -12, 80, 14);
    c.strokeStyle = '#6a3414';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-36, -25);
    c.lineTo(36, -25);
    c.moveTo(-36, -12);
    c.lineTo(36, -12);
    c.stroke();
    c.restore();
    c.beginPath();
    c.roundRect(-36, -38, 72, 38, 5);
    ol(c, 3);
    // lid (dome)
    c.beginPath();
    c.moveTo(-38, -36);
    c.lineTo(-38, -46);
    c.quadraticCurveTo(-38, -62, 0, -62);
    c.quadraticCurveTo(38, -62, 38, -46);
    c.lineTo(38, -36);
    c.closePath();
    c.fillStyle = '#a85a2a';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(255,210,150,.35)';
    c.beginPath();
    c.ellipse(-8, -56, 22, 4, 0, 0, TAU);
    c.fill();
    c.fillStyle = SH;
    c.fillRect(-40, -42, 80, 8);
    c.restore();
    c.beginPath();
    c.moveTo(-38, -36);
    c.lineTo(-38, -46);
    c.quadraticCurveTo(-38, -62, 0, -62);
    c.quadraticCurveTo(38, -62, 38, -46);
    c.lineTo(38, -36);
    c.closePath();
    ol(c, 3);
    // gold bands with rivets
    const band = (x, y0, y1) => {
      c.beginPath();
      c.rect(x - 3.5, y0, 7, y1 - y0);
      c.fillStyle = '#f0c040';
      c.fill();
      ol(c, 1.8);
      c.fillStyle = '#9a6a10';
      for (let y = y0 + 4; y < y1 - 2; y += 9) {
        c.beginPath();
        c.arc(x, y, 1.2, 0, TAU);
        c.fill();
      }
    };
    band(-24, -59.5, -1.5);
    band(24, -59.5, -1.5);
    c.beginPath();
    c.rect(-38, -39, 76, 5);
    c.fillStyle = '#f0c040';
    c.fill();
    ol(c, 1.8);
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fillRect(-36, -38.5, 72, 1.3);
    // keyhole plate
    c.beginPath();
    c.roundRect(-7, -44, 14, 17, 3);
    c.fillStyle = '#ffd860';
    c.fill();
    ol(c, 2);
    c.fillStyle = '#2a1408';
    c.beginPath();
    c.arc(0, -38.5, 2.4, 0, TAU);
    c.fill();
    c.fillRect(-1.2, -38, 2.4, 6);
  }
  function twinkle(c, x, y, r, a) {
    if (a <= 0) return;
    c.save();
    c.translate(x, y);
    c.globalAlpha *= a;
    c.fillStyle = '#fff6c0';
    starPath(c, r, r * 0.28, 4);
    c.fill();
    c.restore();
  }
  drawPickup = function (pk) {
    const c = ctx,
      t = G.time;
    if (pk.chest) {
      c.save();
      c.translate(pk.x, pk.y + 10);
      c.fillStyle = 'rgba(0,0,0,.25)';
      c.beginPath();
      c.ellipse(0, 1, 40, 5, 0, 0, TAU);
      c.fill();
      chestArt(c, 0);
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.8 + i / 3) % 1;
        twinkle(
          c,
          [-30, 26, 4][i],
          [-60, -50, -70][i] - k * 10,
          3 + 4 * Math.sin(k * Math.PI),
          Math.sin(k * Math.PI)
        );
      }
      c.restore();
      return;
    }
    const cu = !!pk.cursed;
    c.save();
    c.translate(pk.x, pk.y);
    const sx = Math.abs(Math.cos(pk.t * 4)) * 0.8 + 0.2;
    if (cu) {
      // sickly wisps rising (not squashed by the spin)
      c.lineCap = 'round';
      c.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.9 + i / 3) % 1,
          x0 = (i - 1) * 5;
        c.strokeStyle =
          i % 2 ? `rgba(90,160,64,${0.5 * (1 - k)})` : `rgba(122,74,160,${0.5 * (1 - k)})`;
        c.beginPath();
        c.moveTo(x0, -8 - k * 6);
        c.quadraticCurveTo(
          x0 + Math.sin(t * 4 + i) * 5,
          -14 - k * 10,
          x0 + Math.sin(t * 3 + i * 2) * 3,
          -20 - k * 12
        );
        c.stroke();
      }
    }
    c.scale(sx, 1);
    c.beginPath();
    c.arc(0, 0, 10, 0, TAU);
    c.fillStyle = cu ? '#3a6a10' : '#e0a020';
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = cu ? '#1a2a08' : '#5a3a10';
    c.stroke();
    c.beginPath();
    c.arc(0, 0, 7.4, 0, TAU);
    c.fillStyle = cu ? '#8ad030' : '#ffd040';
    c.fill();
    if (cu) {
      // tiny embossed skull
      c.fillStyle = '#2a3a10';
      c.beginPath();
      c.arc(0, -1, 3.8, 0, TAU);
      c.fill();
      c.fillRect(-2.2, 1.5, 4.4, 3);
      c.fillStyle = '#8ad030';
      c.fillRect(-2.2, -1.6, 1.6, 1.8);
      c.fillRect(0.6, -1.6, 1.6, 1.8);
      c.fillRect(-0.4, 2.8, 0.8, 1.7);
    } else {
      c.fillStyle = '#e0a020';
      c.save();
      c.translate(0.7, 0.7);
      starPath(c, 4.6, 2, 5);
      c.fill();
      c.restore();
      c.fillStyle = '#ffe890';
      starPath(c, 4.6, 2, 5);
      c.fill();
    }
    // diagonal glint
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 1.6;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, 8.6, Math.PI * 1.1, Math.PI * 1.4);
    c.stroke();
    c.restore();
  };
})();
