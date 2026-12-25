/* Scribble Wizards — dark-creatures.js
   5.1.2: the drawings of the Mage noir's new creatures and of what they throw. */
/* ---------- dark creatures ---------- */
// The drawings of the dark mage's creatures added in 5.1.2, and of what they throw (dark-army.js plays them).
// Local space, like the other creatures: the feet at y = 0 (the fliers: their middle at 0,0), facing +x.
// m.t = its age, m.swing = 1 just after an attack, then down to 0; the shots are drawn by DKART.shot (zone 'dks').
const DKART = (function () {
  const OL = '#1d1530';
  const fi = (col, lw = 2.2) => {
    ctx.fillStyle = col;
    ctx.fill();
    if (lw) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = OL;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
  };
  const el = (x, y, rx, ry, r) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry == null ? rx : ry, r || 0, 0, TAU);
  };
  const po = (...p) => {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.closePath();
  };
  const ln = (col, lw, ...p) => {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = lw + 3.2;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = lw;
    ctx.strokeStyle = col;
    ctx.stroke();
  };
  const shadow = r => {
    el(0, 2, r, r * 0.22);
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.fill();
  };
  const eye = (x, y, r, lx = 0.3, col = '#fffbe8') => {
    el(x, y, r);
    fi(col, 1.5);
    el(x + lx * r, y + r * 0.1, r * 0.5);
    ctx.fillStyle = OL;
    ctx.fill();
    el(x + lx * r - r * 0.2, y - r * 0.15, r * 0.18);
    ctx.fillStyle = '#fff';
    ctx.fill();
  };
  const glow = (x, y, r, rgb, a) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    el(x, y, r);
    ctx.fill();
    ctx.restore();
  };

  // ---- a family of four little spiders (one unit) ----
  const PACK = [
    [-36, 0.78, 0.4],
    [-11, 0.88, 1.9],
    [13, 0.76, 3.1],
    [37, 0.84, 4.6],
  ];
  function spiders(m, one) {
    PACK.forEach(([x, s, ph], i) => {
      const up = m.shotI === i ? m.swing : 0; // (the one that has just shot rears up)
      ctx.save();
      ctx.translate(x + Math.sin(m.t * 3 + ph) * 3, i % 2 ? 1 : -3);
      ctx.scale(s, s);
      ctx.rotate(-0.35 * up);
      one({ kind: 'spider', t: m.t + ph, swing: up, life: 9 });
      ctx.restore();
    });
  }
  // ---- the imp: throws fireballs ----
  function imp(m) {
    const t = m.t,
      h = Math.abs(Math.sin(t * 7)) * 4,
      sw = m.swing;
    shadow(14);
    ctx.translate(0, -h);
    // tail with its arrow tip
    ctx.beginPath();
    ctx.moveTo(-8, -14);
    ctx.quadraticCurveTo(-24, -10, -24, -26 + Math.sin(t * 5) * 3);
    ctx.lineWidth = 5.4;
    ctx.strokeStyle = OL;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = '#a03cff';
    ctx.stroke();
    {
      const y = -28 + Math.sin(t * 5) * 3;
      po(-24, y - 7, -18, y + 2, -30, y + 2);
      fi('#d18bff', 1.6);
    }
    // little wings
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(-5, -27);
      ctx.scale(s < 0 ? 1 : 0.8, 1);
      ctx.rotate(-0.4 + Math.sin(t * 14) * 0.35 - (s > 0 ? 0.3 : 0));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-10, -14, -22, -12);
      ctx.quadraticCurveTo(-17, -6, -18, 0);
      ctx.quadraticCurveTo(-11, -3, -8, 3);
      ctx.closePath();
      fi('#5a1f8f', 1.8);
      ctx.restore();
    }
    for (const s of [-1, 1]) {
      ln('#8d32d8', 4, s * 5, -12, s * 5 + Math.sin(t * 7) * s * 3, -2 + h * 0.6);
    }
    el(0, -20, 10, 11);
    fi('#a03cff');
    el(2, -17, 6, 7);
    fi('#d9a6ff', 0);
    ln('#8d32d8', 4, -7, -24, -13, -16);
    // head: big ears, horns, a cheeky smile
    ctx.save();
    ctx.translate(2, -39);
    for (const s of [-1, 1]) {
      po(s * 9, -2, s * 23, -8, s * 10, 6);
      fi('#a03cff', 1.8);
    }
    el(0, 0, 13, 11.5);
    fi('#b355ff');
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 4, -9);
      ctx.quadraticCurveTo(s * 7, -20, s * 13, -19);
      ctx.quadraticCurveTo(s * 10, -13, s * 10, -7);
      ctx.closePath();
      fi('#ffd9a0', 1.6);
    }
    eye(1, -1, 4.2);
    eye(9, -1, 3.4);
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.quadraticCurveTo(6, 10, 12, 4);
    ctx.closePath();
    fi('#4a0a3a', 1.4);
    po(3, 5.6, 6, 5.8, 4.6, 8.4);
    fi('#fff', 0.8);
    ctx.restore();
    // the arm and its fireball, ready again when the swing is over
    const ax = 13 + sw * 9,
      ay = -27 - (1 - sw) * 5;
    ln('#b355ff', 4, 7, -24, ax, ay);
    if (sw < 0.3) {
      glow(ax + 2, ay - 8, 15, '200,90,255', 0.6);
      flame(ax + 2, ay - 4, 6, t);
    }
  }
  function flame(x, y, r, t) {
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x - r * 1.1, y - r * 1.3, x + Math.sin(t * 18) * 2, y - r * 2.6);
    ctx.quadraticCurveTo(x + r * 1.2, y - r * 1.2, x + r, y);
    ctx.quadraticCurveTo(x, y + r * 1.1, x - r, y);
    ctx.closePath();
    fi('#c34dff', 1.6);
    el(x, y - r * 0.3, r * 0.5, r * 0.8);
    fi('#ffd6ff', 0);
  }
  // ---- the frost wolf: leaps ----
  function wolf(m) {
    const t = m.t,
      air = m.st === 1,
      run = air ? 0 : Math.sin(t * 14),
      P = ['#8fe8cf', '#5fc7ad', '#d9fff3'];
    if (!air) shadow(24);
    ctx.rotate(air ? clamp(m.vy / 900, -0.5, 0.5) : 0);
    // bushy tail
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.quadraticCurveTo(-34, -30, -38, -44 + run * 2);
    ctx.quadraticCurveTo(-24, -44, -14, -30);
    ctx.closePath();
    fi(P[0]);
    ctx.beginPath();
    ctx.moveTo(-32, -34);
    ctx.quadraticCurveTo(-36, -38, -38, -44 + run * 2);
    ctx.quadraticCurveTo(-31, -44, -27, -40);
    ctx.closePath();
    fi(P[2], 0);
    for (const [x, s, far] of [
      [-15, 1, 1],
      [11, -1, 1],
      [-11, -1, 0],
      [15, 1, 0],
    ]) {
      const d = air ? (x < 0 ? -12 : 12) : run * s * 7;
      ln(far ? P[1] : P[0], 5.5, x, -16, x + d * 0.5, -8, x + d, air ? -5 : -2);
    }
    // body, with a crest of ice along the back
    for (let i = 0; i < 5; i++) {
      const x = -14 + i * 7;
      po(x - 4, -28, x - 3, -40 - (i % 2) * 4, x + 5, -29);
      fi(i % 2 ? '#e8fff8' : '#b9f5e4', 1.5);
    }
    ctx.beginPath();
    ctx.moveTo(-21, -22);
    ctx.quadraticCurveTo(-18, -34, 0, -31);
    ctx.quadraticCurveTo(18, -36, 21, -24);
    ctx.quadraticCurveTo(18, -11, 4, -14);
    ctx.quadraticCurveTo(-14, -9, -21, -22);
    ctx.closePath();
    fi(P[0]);
    ctx.beginPath();
    ctx.moveTo(6, -14);
    ctx.quadraticCurveTo(18, -12, 21, -23);
    ctx.quadraticCurveTo(12, -17, 6, -14);
    fi(P[2], 0);
    // head
    ctx.save();
    ctx.translate(23, -35);
    ctx.rotate(air ? 0.1 : Math.sin(t * 7) * 0.05);
    for (const x of [-7, 2]) {
      po(x - 4, -7, x - 2, -21, x + 6, -8);
      fi(P[0], 1.8);
      po(x - 1, -9, x - 0.6, -16, x + 3, -9);
      fi('#3fa58c', 0);
    }
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.quadraticCurveTo(-12, -11, 0, -11);
    ctx.quadraticCurveTo(9, -10, 12, -3);
    ctx.lineTo(21, -1);
    ctx.quadraticCurveTo(22, 4, 17, 5);
    ctx.lineTo(6, 8);
    ctx.quadraticCurveTo(-6, 11, -11, 2);
    ctx.closePath();
    fi(P[0]);
    ctx.beginPath();
    ctx.moveTo(19, 0);
    ctx.lineTo(8, 3);
    ctx.quadraticCurveTo(0, 9, 6, 8);
    ctx.lineTo(17, 5);
    ctx.closePath();
    fi(P[2], 0);
    el(20, -1, 2.6, 2.1);
    fi(OL, 0);
    eye(5, -4, 3.6, 0.35, '#fff');
    if (air || m.swing > 0.2) {
      po(7, 6, 18, 4, 14, 11);
      fi('#7a1d4a', 1.6);
      po(13, 5, 16, 4.6, 14.6, 8.4);
      fi('#fff', 0.6);
    } else {
      ctx.beginPath();
      ctx.moveTo(8, 5);
      ctx.lineTo(17, 3.6);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = OL;
      ctx.stroke();
    }
    ctx.restore();
  }
  // ---- a school of three flying piranhas ----
  function piranhas(m) {
    const B = m.fr > 0 ? '#ff4a5a' : '#d8406a';
    for (let i = 0; i < 3; i++) {
      const a = m.t * (m.tgt ? 5 : 2.4) + (i * TAU) / 3,
        x = Math.cos(a) * (m.tgt ? 24 : 18),
        y = Math.sin(a) * 13,
        back = m.tgt && Math.sin(a) < 0,
        jaw = 0.25 + 0.3 * Math.abs(Math.sin(m.t * 16 + i * 2));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale((back ? -1 : 1) * 0.95, 0.95);
      const w = Math.sin(m.t * 20 + i) * 4;
      po(-9, 0, -19, -8 + w, -16, 0, -19, 8 + w);
      fi('#8a1d4a', 1.8);
      po(-4, -8, 1, -16, 6, -7);
      fi('#8a1d4a', 1.6);
      el(0, 0, 12.5, 9.5);
      fi(B);
      ctx.beginPath();
      ctx.ellipse(0, 3, 10.5, 5.6, 0, 0, Math.PI);
      fi('#ffb3a0', 0);
      // the jaws, full of teeth
      ctx.save();
      ctx.translate(4, 3);
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(10, -4 - jaw * 6);
      ctx.lineTo(10, 2 + jaw * 8);
      ctx.closePath();
      fi('#3a0a20', 1.5);
      ctx.fillStyle = '#fff';
      for (let k = 0; k < 3; k++) {
        const q = 2 + k * 3;
        ctx.beginPath();
        ctx.moveTo(q - 1.4, -1 - q * 0.36 - jaw * q * 0.55);
        ctx.lineTo(q + 1.4, -1 - (q + 1) * 0.36 - jaw * q * 0.6);
        ctx.lineTo(q + 0.2, 1.6 - jaw * q * 0.4);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(q - 1.4, 0.4 + q * 0.2 + jaw * q * 0.7);
        ctx.lineTo(q + 1.4, 0.8 + q * 0.2 + jaw * q * 0.8);
        ctx.lineTo(q, -1.6 + jaw * q * 0.5);
        ctx.fill();
      }
      ctx.restore();
      eye(3, -4, 3.3, 0.3, m.fr > 0 ? '#fff07a' : '#fff');
      ctx.beginPath();
      ctx.moveTo(-0.5, -8.6);
      ctx.lineTo(6.5, -6);
      ctx.lineWidth = 2;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.restore();
    }
  }
  // ---- the dark eye: a ray through everything ----
  function darkEye(m) {
    const t = m.t,
      ch = m.ch > 0 ? 1 - m.ch / 0.55 : 0,
      on = m.beam > 0,
      fl = Math.sin(t * 9) * 0.35,
      a = m.dir < 0 ? Math.PI - (m.ba || 0) : m.ba || 0,
      look = m.tgt ? Math.atan2(Math.sin(a), Math.cos(a)) : 0;
    if (on) {
      const L = 640,
        k = Math.min(1, m.beam / 0.12);
      ctx.save();
      ctx.rotate(look);
      ctx.globalCompositeOperation = 'lighter';
      for (const [w, c] of [
        [24, 'rgba(120,40,255,.35)'],
        [13, 'rgba(195,120,255,.7)'],
        [5, '#fff'],
      ]) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.quadraticCurveTo(26, (-w * k) / 2, 50, (-w * k) / 2);
        ctx.lineTo(L, (-w * k) / 2 + Math.sin(t * 50) * 1.5);
        ctx.lineTo(L, (w * k) / 2);
        ctx.lineTo(50, (w * k) / 2);
        ctx.quadraticCurveTo(26, (w * k) / 2, 12, 0);
        ctx.fill();
      }
      ctx.restore();
    }
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 13, -4);
      ctx.scale(s, 1);
      ctx.rotate(-0.25 + fl);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(12, -20, 30, -16);
      ctx.quadraticCurveTo(25, -9, 27, -2);
      ctx.quadraticCurveTo(19, -5, 16, 4);
      ctx.quadraticCurveTo(10, 0, 0, 6);
      ctx.closePath();
      fi('#4a2a7a', 2);
      ctx.restore();
    }
    // little tentacles under it
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 7, 14);
      ctx.quadraticCurveTo(
        i * 9 + Math.sin(t * 5 + i) * 4,
        22,
        i * 7 + Math.sin(t * 5 + i + 1) * 5,
        29
      );
      ctx.lineWidth = 6;
      ctx.strokeStyle = OL;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#7a4ab8';
      ctx.stroke();
    }
    el(0, 0, 17);
    fi('#6a3fa8', 2.4);
    el(0, 1, 13.5);
    fi('#fffbf0', 1.6);
    const px = Math.cos(look) * 5,
      py = Math.sin(look) * 5;
    el(px, 1 + py, 7.4);
    fi(on || ch ? '#e06bff' : '#a03cff', 1.4);
    el(px + 0.6, 1 + py, 3 - ch, 5.6);
    ctx.fillStyle = OL;
    ctx.fill();
    el(px - 2.4, -2 + py, 1.7);
    ctx.fillStyle = '#fff';
    ctx.fill();
    // its lid, half shut (wide open to fire)
    ctx.beginPath();
    ctx.ellipse(
      0,
      1,
      14.5,
      14.5,
      0,
      Math.PI * (on || ch ? 1.22 : 1.06),
      Math.PI * (on || ch ? 1.78 : 1.94)
    );
    ctx.closePath();
    fi('#7d4fc0', 1.8);
    if (ch) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(224,150,255,${ch})`;
      ctx.lineWidth = 2.5;
      el(px, 1 + py, 26 - ch * 17);
      ctx.stroke();
      ctx.restore();
      glow(px, py, 10 + ch * 16, '200,110,255', 0.7 * ch);
    }
  }
  // ---- the toxic Gloubi: hops and splashes ----
  function slime(m) {
    const h = m.hy || 0,
      q = m.sq || 0,
      sx = 1 + q * 0.35 - Math.min(0.18, h / 300),
      sy = 1 - q * 0.35 + Math.min(0.2, h / 260);
    shadow(20 - Math.min(9, h / 9));
    ctx.translate(0, -h);
    ctx.scale(sx, sy);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.quadraticCurveTo(-24, -18, -14, -28);
    ctx.quadraticCurveTo(-2, -39, 12, -29);
    ctx.quadraticCurveTo(24, -18, 20, 0);
    ctx.quadraticCurveTo(0, 4, -20, 0);
    ctx.closePath();
    fi('#7ddc4a', 2.4);
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.quadraticCurveTo(0, 2, 18, -2);
    ctx.quadraticCurveTo(20, -10, 17, -15);
    ctx.quadraticCurveTo(8, -4, -18, -2);
    ctx.closePath();
    fi('rgba(40,130,40,.35)', 0);
    el(-8, -24, 5, 2.6, -0.6);
    fi('rgba(255,255,255,.65)', 0);
    // bubbles inside, a little skull on the front
    for (let i = 0; i < 3; i++) {
      const k = (m.t * 0.5 + i * 0.33) % 1;
      el(-9 + i * 8, -5 - k * 20, 2 + i * 0.4);
      ctx.strokeStyle = `rgba(235,255,190,${0.8 * (1 - k)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    eye(3, -19, 4.8);
    eye(13, -19, 4);
    ctx.beginPath();
    ctx.moveTo(2, -9);
    ctx.quadraticCurveTo(8, -3 - q * 3, 15, -9.5);
    ctx.closePath();
    fi('#2a5a1a', 1.5);
    el(9, -6.6, 2.6, 1.6);
    fi('#ff7aa0', 0);
    for (const x of [-13, 17]) {
      const k = (m.t * 0.8 + (x > 0 ? 0.5 : 0)) % 1;
      el(x, -1 + k * 3, 2.6, 3.4);
      fi('#7ddc4a', 1.4);
    }
  }
  // ---- the mimic chest: a long tongue that swallows the little ones ----
  function mimic(m) {
    const t = m.t,
      op = m.tl > 0 ? 1 : 0.22 + 0.1 * Math.sin(t * 5) + m.swing * 0.4,
      h = m.hy || 0;
    shadow(24);
    ctx.translate(0, -h);
    for (const x of [-15, 15]) {
      el(x, -1, 7, 4);
      fi('#5a2f6a', 1.8);
    }
    // inside, tongue, then the box in front
    ctx.save();
    ctx.translate(-21, -21);
    ctx.rotate(-op * 0.75);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8);
    ctx.quadraticCurveTo(21, -21, 43, -8);
    ctx.lineTo(43, 0);
    ctx.closePath();
    fi('#8a4a9a', 2.4);
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.quadraticCurveTo(21, -18, 41, -8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#b87ac8';
    ctx.stroke();
    for (const x of [8, 32]) {
      ctx.beginPath();
      ctx.rect(x, -14, 5, 14);
      fi('#d9b04a', 1.6);
    }
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(3 + i * 8, 0);
      ctx.lineTo(10 + i * 8, 0);
      ctx.lineTo(6.5 + i * 8, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    eye(17, -9, 5, 0.35, '#fff7c0');
    eye(29, -9, 4.2, 0.35, '#fff7c0');
    ctx.restore();
    po(-20, -22, 22, -22, 21, -14, -20, -14);
    fi('#3a0a30', 0);
    if (m.tl > 0) {
      const k = Math.sin((1 - m.tl / 0.42) * Math.PI),
        x = 14 + (m.tx - 14) * k,
        y = -20 + (m.ty + 20) * k;
      ctx.beginPath();
      ctx.moveTo(4, -18);
      ctx.quadraticCurveTo((x + 4) / 2, Math.min(-18, y) - 16 * k, x, y);
      ctx.lineCap = 'round';
      ctx.lineWidth = 13;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.lineWidth = 9;
      ctx.strokeStyle = '#ff5a9a';
      ctx.stroke();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#c42a6a';
      ctx.stroke();
      el(x, y, 7, 6);
      fi('#ff7ab0', 2);
    } else {
      ctx.beginPath();
      ctx.moveTo(6, -20);
      ctx.quadraticCurveTo(20, -20, 21, -8 + Math.sin(t * 6) * 2);
      ctx.lineCap = 'round';
      ctx.lineWidth = 9;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#ff5a9a';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-21, -19);
    ctx.lineTo(22, -19);
    ctx.lineTo(20, 0);
    ctx.lineTo(-19, 0);
    ctx.closePath();
    ctx.globalCompositeOperation = 'source-over';
    fi('#74398a', 2.4);
    ctx.fillStyle = '#5a2a6e';
    ctx.fillRect(-18, -8, 37, 2.4);
    for (const x of [-13, 11]) {
      ctx.beginPath();
      ctx.rect(x, -19, 5, 19);
      fi('#d9b04a', 1.6);
    }
    ctx.beginPath();
    ctx.rect(-4, -15, 10, 10);
    fi('#ffd76e', 1.6);
    el(1, -11, 1.8);
    ctx.fillStyle = OL;
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = OL;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-17 + i * 9.4, -19);
      ctx.lineTo(-10 + i * 9.4, -19);
      ctx.lineTo(-13.5 + i * 9.4, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  // ---- the carnivorous plant: stays where it grew, spits seeds, bites what comes near ----
  function plant(m) {
    const t = m.t,
      sw = m.swing,
      sway = Math.sin(t * 2.2) * 5,
      bx = 8 + sway + (m.bite ? 26 * sw : -9 * sw),
      by = -58 + (m.bite ? 24 * sw : 6 * sw);
    shadow(22);
    for (const s of [-1, 1])
      for (const q of [0, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        ctx.rotate(-0.15 - q * 0.55 + Math.sin(t * 2 + q) * 0.04);
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.quadraticCurveTo(14, -15, 31, -4);
        ctx.quadraticCurveTo(15, 2, 0, -1);
        ctx.closePath();
        fi(q ? '#3f8a55' : '#58b36a', 2);
        ctx.restore();
      }
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.bezierCurveTo(-16, -20, 14 + sway, -34, bx - 8, by + 6);
    ctx.lineCap = 'round';
    ctx.lineWidth = 11;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#4a9c5e';
    ctx.stroke();
    for (const [x, y, s] of [
      [-6, -16, -1],
      [2, -30, 1],
    ]) {
      po(x, y - 3, x + s * 9, y - 5, x, y + 3);
      fi('#d9f0a0', 1.4);
    }
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.25 + (m.bite ? 0.5 * sw : -0.35 * sw));
    const op = 0.32 + Math.abs(Math.sin(t * 2.6)) * 0.12 + sw * 0.3;
    for (const s of [1, -1]) {
      ctx.save();
      ctx.scale(1, s);
      ctx.rotate(-op);
      ctx.beginPath();
      ctx.moveTo(-14, 1);
      ctx.quadraticCurveTo(-14, -20, 8, -20);
      ctx.quadraticCurveTo(27, -18, 30, 0);
      ctx.closePath();
      fi(s > 0 ? '#9a3fc0' : '#7d2fa2', 2.4);
      if (s > 0) {
        ctx.fillStyle = '#e8b0ff';
        for (const [x, y, r] of [
          [-2, -11, 3],
          [9, -14, 2.4],
          [17, -9, 2.8],
        ]) {
          el(x, y, r, r * 0.8);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(10, -6, 29, 0);
      ctx.closePath();
      fi('#ff7ab0', 1);
      ctx.fillStyle = '#fffbe8';
      ctx.strokeStyle = OL;
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(4 + i * 7, -1.4);
        ctx.lineTo(9.5 + i * 6.6, -1);
        ctx.lineTo(7 + i * 7, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  // ---- the haunted armour: guards the wizard ----
  function knight(m) {
    const t = m.t,
      bob = Math.sin(t * 3) * 1.5,
      spin = m.spin > 0 ? 1 - m.spin / 0.35 : 0;
    shadow(20);
    glow(0, -4, 26, '140,80,255', 0.35);
    // violet flames instead of legs
    for (let i = -1; i <= 1; i++) flame(i * 7, -4, 5.5 + (i ? 0 : 1.5), t + i);
    ctx.translate(0, bob - 8);
    if (spin) {
      // the great spin: a ring of steel around it
      ctx.save();
      ctx.globalAlpha *= Math.sin(spin * Math.PI);
      ctx.strokeStyle = '#e8d6ff';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, -26, 84, 20, 0, spin * TAU * 1.4, spin * TAU * 1.4 + 3.8);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(150,80,255,.6)';
      ctx.lineWidth = 14;
      ctx.stroke();
      ctx.restore();
      ctx.scale(Math.cos(spin * TAU * 1.5) < 0 ? -1 : 1, 1);
    }
    // sword arm
    ctx.save();
    ctx.translate(13, -36);
    ctx.rotate(-0.5 + (spin ? 1.3 : Math.sin(t * 2) * 0.06));
    ln('#6d6a86', 6, 0, 0, 12, 2);
    ctx.translate(14, 2);
    ctx.rotate(0.85);
    po(-3, 0, -4.5, -44, 0, -53, 4.5, -44, 3, 0);
    fi('#dfe4f5', 2);
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, -44);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#9aa0bd';
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-10, -2, 20, 5);
    fi('#d9b04a', 1.8);
    el(0, 9, 3.4);
    fi('#b04dff', 1.5);
    ctx.restore();
    // breastplate
    ctx.beginPath();
    ctx.moveTo(-14, -44);
    ctx.quadraticCurveTo(0, -50, 14, -44);
    ctx.lineTo(12, -18);
    ctx.quadraticCurveTo(0, -8, -12, -18);
    ctx.closePath();
    fi('#7f7c9c', 2.4);
    ctx.beginPath();
    ctx.moveTo(3, -46);
    ctx.lineTo(13, -43);
    ctx.lineTo(11, -18);
    ctx.quadraticCurveTo(6, -13, 3, -12);
    ctx.closePath();
    fi('#5f5c7c', 0);
    el(0, -31, 5);
    fi('#b04dff', 1.6);
    el(-1.4, -32.6, 1.6);
    fi('#fff', 0);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 15, -42, 8, 7, s * 0.4, 0, TAU);
      fi('#9b98b8', 2);
      po(s * 15 - 2.5, -48, s * 17, -56, s * 15 + 3.5, -47);
      fi('#dfe4f5', 1.4);
    }
    // the big shield, in front (it flashes when it stops a shot)
    ctx.save();
    ctx.translate(-13, -27);
    ctx.beginPath();
    ctx.moveTo(-12, -13);
    ctx.quadraticCurveTo(0, -18, 12, -13);
    ctx.lineTo(11, 3);
    ctx.quadraticCurveTo(7, 14, 0, 19);
    ctx.quadraticCurveTo(-7, 14, -11, 3);
    ctx.closePath();
    fi(m.blk > 0 ? '#f3e6ff' : '#4a2a86', 2.4);
    po(0, -11, 4, -2, 0, 11, -4, -2);
    fi('#d9b04a', 1.4);
    ctx.restore();
    // helmet, two lights in the dark, a plume
    ctx.beginPath();
    ctx.moveTo(-3, -68);
    ctx.quadraticCurveTo(-22, -84 + Math.sin(t * 4) * 2, -29, -66 + Math.sin(t * 4) * 3);
    ctx.quadraticCurveTo(-18, -68, -8, -62);
    ctx.closePath();
    fi('#b04dff', 1.8);
    ctx.beginPath();
    ctx.moveTo(-12, -48);
    ctx.lineTo(-12, -60);
    ctx.quadraticCurveTo(-10, -72, 2, -72);
    ctx.quadraticCurveTo(14, -71, 14, -58);
    ctx.lineTo(13, -48);
    ctx.closePath();
    fi('#9b98b8', 2.4);
    po(-3, -62, 15, -62, 14, -53, -2, -53);
    fi('#140a22', 1.6);
    glow(3, -57.5, 6, '190,120,255', 0.9);
    glow(10, -57.5, 6, '190,120,255', 0.9);
    el(3, -57.5, 2, 2.4);
    fi('#f0d9ff', 0);
    el(10, -57.5, 1.8, 2.2);
    fi('#f0d9ff', 0);
  }

  // ---- what they throw (zone 'dks', drawn at its place) ----
  function web(r) {
    // a ball of web: a hub, eight threads and two turns
    ctx.strokeStyle = 'rgba(29,21,48,.75)';
    ctx.lineWidth = 3.4;
    const p = () => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      for (const k of [0.5, 0.85])
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * TAU;
          ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * k, Math.sin(a) * r * k);
        }
      ctx.stroke();
    };
    p();
    ctx.strokeStyle = '#fbf6ff';
    ctx.lineWidth = 1.5;
    p();
  }
  function shot(z) {
    const t = G.time,
      a = Math.atan2(z.vy, z.vx);
    ctx.globalAlpha = 1;
    if (z.k === 'web') {
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.quadraticCurveTo(-18, Math.sin(t * 30) * 4, -30, 0);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(251,246,255,.75)';
      ctx.stroke();
      ctx.restore();
      ctx.rotate(t * 9);
      web(9);
    } else if (z.k === 'bone') {
      ctx.rotate(t * 16);
      ln('#f4eedd', 5, -9, 0, 9, 0);
      for (const x of [-10, 10])
        for (const y of [-3, 3]) {
          el(x, y, 3.6);
          fi('#f4eedd', 1.6);
        }
      ln('#f4eedd', 3.2, -8, 0, 8, 0);
    } else if (z.k === 'fire') {
      glow(0, 0, 24, '190,80,255', 0.6);
      ctx.rotate(a - Math.PI / 2);
      flame(0, 2, 7, t);
    } else if (z.k === 'seed') {
      ctx.rotate(t * 8);
      el(0, 0, 7, 5.5);
      fi('#8dc63a', 2);
      for (let i = 0; i < 5; i++) {
        const q = (i / 5) * TAU;
        po(
          Math.cos(q) * 6,
          Math.sin(q) * 5,
          Math.cos(q + 0.25) * 11,
          Math.sin(q + 0.25) * 10,
          Math.cos(q + 0.5) * 6,
          Math.sin(q + 0.5) * 5
        );
        fi('#e4f0a0', 1);
      }
    } else if (z.k === 'splat') {
      const f = Math.min(1, z.l * 1.6);
      ctx.globalAlpha = f;
      ctx.scale(1, 0.32);
      web(z.r);
    }
  }
  return {
    spider: spiders,
    imp,
    wolf,
    piranha: piranhas,
    eye: darkEye,
    slime,
    mimic,
    plant,
    knight,
    shot,
  };
})();
