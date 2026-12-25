/* Scribble Wizards — render.js
   Background and drawing of props, monsters, wizards, projectiles, zones and HUD. */
/* ---------- background ---------- */
const BG = document.createElement('canvas');
BG.width = W;
BG.height = H;
const TW = Array.from({ length: 45 }, () => ({
  x: rnd(0, W),
  y: rnd(0, 520),
  s: rnd(1.5, 3),
  p: rnd(0, TAU),
  v: rnd(1, 3),
}));
paintBG('night');
G.theme = 'night';

/* ---------- drawing: props ---------- */
function cracks(q, w, h, dmg) {
  if (dmg < 0.08) return;
  const n = Math.ceil(dmg * 7);
  if (q._cn !== n || q._cw !== w || q._ch !== h) {
    const R = seeded(q.seed),
      P = new Path2D();
    for (let i = 0; i < n; i++) {
      let x = R() * w,
        y = R() * h;
      P.moveTo(x, y);
      let a = R() * TAU;
      for (let j = 0; j < 4; j++) {
        a += R() - 0.5;
        const L = Math.min(w, h) * (0.18 + R() * 0.25);
        x = clamp(x + Math.cos(a) * L, 0, w);
        y = clamp(y + Math.sin(a) * L, 0, h);
        P.lineTo(x, y);
      }
    }
    q._cp = P;
    q._cn = n;
    q._cw = w;
    q._ch = h;
  }
  ctx.strokeStyle = 'rgba(30,15,10,.75)';
  ctx.lineWidth = 2;
  ctx.stroke(q._cp);
}
function drawProp(q) {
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
  let g;
  switch (q.kind) {
    case 'brick':
      g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#d0714b');
      g.addColorStop(1, '#99452c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5c2a1a';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      ctx.fillStyle = 'rgba(255,220,190,.25)';
      ctx.fillRect(2, 2, w - 4, 3);
      break;
    case 'crate':
      ctx.fillStyle = '#b8823f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#6e4520';
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, w - 5, h - 5);
      ctx.beginPath();
      ctx.moveTo(5, 5);
      ctx.lineTo(w - 5, h - 5);
      ctx.stroke();
      ctx.strokeStyle = '#d7a160';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, h * 0.35);
      ctx.lineTo(w - 8, h * 0.35);
      ctx.moveTo(8, h * 0.68);
      ctx.lineTo(w - 8, h * 0.68);
      ctx.stroke();
      break;
    case 'barrel':
      g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#6b4220');
      g.addColorStop(0.45, '#a8703a');
      g.addColorStop(1, '#5a3618');
      ctx.fillStyle = g;
      rrect(ctx, 0, 0, w, h, 12);
      ctx.fill();
      ctx.strokeStyle = '#3e2510';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo((w * i) / 4, 2);
        ctx.lineTo((w * i) / 4, h - 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#8c939c';
      ctx.fillRect(0, h * 0.2, w, 5);
      ctx.fillRect(0, h * 0.72, w, 5);
      break;
    case 'vase':
      g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#b85a26');
      g.addColorStop(0.5, '#ea8a4a');
      g.addColorStop(1, '#a44e20');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w * 0.3, 0);
      ctx.lineTo(w * 0.7, 0);
      ctx.quadraticCurveTo(w * 0.6, h * 0.2, w, h * 0.55);
      ctx.quadraticCurveTo(w, h, w * 0.7, h);
      ctx.lineTo(w * 0.3, h);
      ctx.quadraticCurveTo(0, h, 0, h * 0.55);
      ctx.quadraticCurveTo(w * 0.4, h * 0.2, w * 0.3, 0);
      ctx.fill();
      ctx.fillStyle = '#2a1a3a';
      ctx.fillRect(w * 0.12, h * 0.55, w * 0.76, 4);
      ctx.fillStyle = '#ffe0b0';
      for (let i = 0; i < 3; i++) ctx.fillRect(w * (0.22 + i * 0.22), h * 0.66, 4, 4);
      break;
    case 'scarecrow': {
      ctx.fillStyle = '#6b4220';
      ctx.fillRect(w / 2 - 4, 30, 8, h - 30);
      ctx.fillRect(q.stage < 2 ? 2 : w / 2, 48, q.stage < 2 ? w - 4 : w / 2 - 2, 7);
      ctx.fillStyle = '#e6c35a';
      if (q.stage < 2) {
        ctx.beginPath();
        ctx.moveTo(0, 46);
        ctx.lineTo(-8, 60);
        ctx.lineTo(4, 58);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(w, 46);
      ctx.lineTo(w + 8, 60);
      ctx.lineTo(w - 4, 58);
      ctx.fill();
      ctx.fillStyle = '#4f7fbf';
      rrect(ctx, w * 0.18, 42, w * 0.64, 52, 8);
      ctx.fill();
      ctx.fillStyle = '#d24a4a';
      ctx.fillRect(w * 0.3, 58, 8, 8);
      ctx.fillRect(w * 0.58, 74, 8, 8);
      ctx.fillStyle = '#e8d29a';
      ctx.beginPath();
      ctx.arc(w / 2, 24, 18, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#3a2a10';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(w / 2 - 10, 18);
      ctx.lineTo(w / 2 - 4, 24);
      ctx.moveTo(w / 2 - 4, 18);
      ctx.lineTo(w / 2 - 10, 24);
      ctx.moveTo(w / 2 + 4, 18);
      ctx.lineTo(w / 2 + 10, 24);
      ctx.moveTo(w / 2 + 10, 18);
      ctx.lineTo(w / 2 + 4, 24);
      ctx.moveTo(w / 2 - 8, 32);
      ctx.lineTo(w / 2 + 8, 32);
      ctx.stroke();
      if (q.stage < 1) {
        ctx.fillStyle = '#6b3d1f';
        ctx.beginPath();
        ctx.ellipse(w / 2, 8, 26, 6, 0, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(w / 2 - 14, 8);
        ctx.lineTo(w / 2 - 8, -18);
        ctx.lineTo(w / 2 + 10, -16);
        ctx.lineTo(w / 2 + 14, 8);
        ctx.fill();
      }
      for (let i = 0; i < q.stage * 3; i++) {
        ctx.fillStyle = 'rgba(0,0,0,.35)';
        ctx.fillRect(w * 0.2 + ((q.seed >> i) & 31), 48 + ((q.seed >> (i + 3)) & 31), 6, 4);
      }
      break;
    }
    case 'pillar':
      g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#77718a');
      g.addColorStop(0.5, '#c4bfd2');
      g.addColorStop(1, '#6f6982');
      ctx.fillStyle = g;
      ctx.fillRect(4, 14, w - 8, h - 24);
      ctx.fillStyle = '#b4afc4';
      ctx.fillRect(0, 0, w, 16);
      ctx.fillRect(0, h - 12, w, 12);
      ctx.strokeStyle = 'rgba(60,50,80,.5)';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo((w * i) / 4, 18);
        ctx.lineTo((w * i) / 4, h - 14);
        ctx.stroke();
      }
      break;
    case 'concrete':
      g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#8a8a8a');
      g.addColorStop(0.5, '#b4b4b0');
      g.addColorStop(1, '#7c7c7c');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#5d5d5d';
      for (let r = 0; r < 3; r++)
        ctx.fillRect(10, 10 + (r * (h - 20)) / 3, w - 20, (h - 20) / 3 - 10);
      ctx.strokeStyle = '#5a5a5a';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
      break;
    case 'rampart':
      ctx.fillStyle = '#8f8a99';
      ctx.fillRect(0, 22, w, h - 22);
      for (let i = 0; i < 3; i++) ctx.fillRect(i * (w / 3) + 2, 0, w / 3 - 10, 24);
      ctx.strokeStyle = '#5d586a';
      ctx.lineWidth = 2;
      for (let y = 40; y < h; y += 26) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
        for (let x = ((y / 26) % 2) * 20; x < w; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, y - 26);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = '#4c4757';
      ctx.fillRect(w / 2 - 8, 60, 16, 30);
      break;
    case 'pyramid':
      ctx.fillStyle = '#d9b56a';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(w / 2, 0);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b58f45';
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.62, h);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,80,30,.5)';
      ctx.lineWidth = 2;
      for (let y = 22; y < h; y += 22) {
        const s = ((y / h) * w) / 2;
        ctx.beginPath();
        ctx.moveTo(w / 2 - s, y);
        ctx.lineTo(w / 2 + s, y);
        ctx.stroke();
      }
      break;
    case 'tomb':
      g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, '#5e5a6e');
      g.addColorStop(0.5, '#9d98ae');
      g.addColorStop(1, '#56526a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, w / 2);
      ctx.arc(w / 2, w / 2, w / 2, Math.PI, 0);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a3648';
      ctx.font = '900 15px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('R.I.P', w / 2, w / 2 + 8);
      ctx.fillRect(w / 2 - 2, w / 2 + 16, 4, 22);
      ctx.fillRect(w / 2 - 10, w / 2 + 22, 20, 4);
      ctx.fillStyle = '#4f7a3a';
      ctx.beginPath();
      ctx.ellipse(w * 0.3, h - 2, 14, 5, 0, 0, TAU);
      ctx.fill();
      break;
    case 'slab': {
      const g2 = ctx.createLinearGradient(0, 0, 0, h);
      g2.addColorStop(0, '#b4afc4');
      g2.addColorStop(1, '#6f6982');
      ctx.fillStyle = g2;
      rrect(ctx, 0, 0, w, h, 8);
      ctx.fill();
      ctx.fillStyle = '#4f9a4a';
      ctx.beginPath();
      ctx.ellipse(w * 0.3, 2, w * 0.2, 5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(60,50,80,.35)';
      for (let i = 1; i < 4; i++) ctx.fillRect((w * i) / 4, 4, 2, h - 8);
      ctx.fillStyle = 'rgba(180,140,255,.25)';
      ctx.beginPath();
      ctx.ellipse(w / 2, h + 10 + Math.sin(G.time * 2) * 3, w * 0.35, 6, 0, 0, TAU);
      ctx.fill();
      break;
    }
    case 'bigtree': {
      const s = Math.sin(G.time * 1.2) * 3;
      ctx.fillStyle = '#6b4220';
      ctx.fillRect(w * 0.3, h * 0.35, w * 0.4, h * 0.65);
      ctx.fillStyle = '#4f2f14';
      ctx.fillRect(w * 0.42, h * 0.5, w * 0.08, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(w * 0.3, h);
      ctx.lineTo(w * 0.1, h);
      ctx.lineTo(w * 0.32, h * 0.85);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w * 0.7, h);
      ctx.lineTo(w * 0.92, h);
      ctx.lineTo(w * 0.68, h * 0.85);
      ctx.fill();
      ctx.fillStyle = '#2f8a45';
      [
        [w / 2 + s, h * 0.12, 78],
        [w * 0.05 + s, h * 0.28, 56],
        [w * 0.95 + s, h * 0.26, 58],
        [w / 2 + s, h * 0.32, 60],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = '#4fbf5a';
      [
        [w * 0.35 + s, h * 0.04, 34],
        [w * 0.8 + s, h * 0.18, 26],
      ].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
      });
      ctx.fillStyle = '#ff5a5a';
      const R2 = seeded(q.seed);
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(R2() * w * 1.6 - w * 0.3 + s, h * (0.05 + R2() * 0.35), 6, 0, TAU);
        ctx.fill();
      }
      break;
    }
    case 'tramp':
      ctx.fillStyle = '#444';
      ctx.fillRect(8, h - 4, 6, 4);
      ctx.fillRect(w - 14, h - 4, 6, 4);
      ctx.fillStyle = '#2b2b3a';
      rrect(ctx, 0, 4, w, 10, 5);
      ctx.fill();
      ctx.fillStyle = '#ff7ab0';
      ctx.beginPath();
      ctx.ellipse(w / 2, 6 + (q.flash > 0 ? 6 : 0), w / 2 - 6, 5, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      for (let x = 6; x < w; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, 9);
        ctx.lineTo(x, h - 4);
        ctx.stroke();
      }
      break;
  }
  if (q.kind !== 'tramp' && q.kind !== 'scarecrow' && q.kind !== 'tomb' && q.kind !== 'bigtree')
    cracks(q, w, h, dmg);
  if (q.kind === 'bigtree') cracks(q, w, h * 0.99, dmg * 0.7);
  if (q.kind === 'tomb') cracks(q, w, h, dmg * 0.8);
  if (q.frost > 0) {
    ctx.fillStyle = `rgba(190,235,255,${0.4 * Math.min(1, q.frost)})`;
    ctx.fillRect(0, 0, w, h);
  }
  if (q.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${q.flash * 3})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
  if (q.handT > 0) {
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
}

/* ---------- drawing: enemies & wizards ---------- */
function drawWizard(w, gy, e) {
  drawWizard0(w, gy, e);
  if (w === WZ[0] && ADV.halo && G.sub !== 'menu' && !(e && e.ko)) {
    const t = G.time;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(t * 3)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(w.x - w.side * 6, gy - 218 + Math.sin(t * 2) * 3, 30, 8, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
function drawWizard0(w, gy, e) {
  const x = w.x,
    g = gy - (w.surp > 0 ? Math.sin((1 - w.surp) * Math.PI) * 22 : 0),
    { a } = aimInfo(w),
    s = w.side,
    ko = e && e.ko,
    dk = w.dark,
    bk = w.broke || 0;
  ctx.save();
  if (w === WZ[0] && G.mode === 'arena' && G.invT > G.time && Math.floor(G.time * 14) % 2)
    ctx.globalAlpha *= 0.35;
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.beginPath();
  ctx.ellipse(x, GROUND + 3, 40, 8, 0, 0, TAU);
  ctx.fill();
  if (w.hurt > 0 && Math.floor(w.hurt * 14) % 2) ctx.globalAlpha = 0.4;
  ctx.save();
  ctx.translate(x, g);
  if (ko) ctx.rotate(((-s * Math.PI) / 2) * Math.min(1, e.koT * 3));
  ctx.scale(s, 1);
  const robe = dk ? '#211630' : robeCol(w),
    trim = robeCol(w),
    skn = !dk ? wSkin(w) : null;
  if (skn && !ko) skinBack(ctx, skn, G.time);
  if (!ko) {
    const cw = Math.sin(G.time * 3 + w.x) * 5;
    ctx.fillStyle = skn && SKINS[skn].cape ? SKINS[skn].cape : shade(robe, -0.5);
    ctx.beginPath();
    ctx.moveTo(-12, -80);
    ctx.quadraticCurveTo(-44 - cw, -46, -52 - cw * 1.6, 0);
    ctx.quadraticCurveTo(-38, -4, -26, 2);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
  }
  if (skn === 'licorne' && !ko) skinBack(ctx, skn, G.time); // (her rainbow tail in front of the cape)
  const gr = ctx.createLinearGradient(-34, 0, 34, 0);
  gr.addColorStop(0, shade(robe, -0.35));
  gr.addColorStop(0.6, robe);
  gr.addColorStop(1, shade(robe, 0.15));
  ctx.fillStyle = gr;
  ctx.beginPath();
  ctx.moveTo(-36, 0);
  ctx.quadraticCurveTo(-24, -40, -16, -74);
  ctx.lineTo(16, -74);
  ctx.quadraticCurveTo(24, -40, 36, 0);
  ctx.closePath();
  ctx.fill();
  inkStroke(3);
  if (dk) {
    ctx.strokeStyle = trim;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-36, -1);
    ctx.lineTo(36, -1);
    ctx.stroke();
    ctx.fillStyle = trim;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      ctx.moveTo(-34 + i * 12, 0);
      ctx.lineTo(-28 + i * 12, -8);
      ctx.lineTo(-22 + i * 12, 0);
    }
    ctx.fill();
    ctx.fillStyle = '#e8e2d0';
    ctx.beginPath();
    ctx.arc(0, -46, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#211630';
    ctx.fillRect(-3, -47, 2, 2);
    ctx.fillRect(1, -47, 2, 2);
  } else if (skn)
    skinDecor(ctx, skn, G.time); // a bonus robe and its pattern
  else {
    ctx.fillStyle = '#ffe28a';
    [
      [-14, -20],
      [10, -34],
      [-4, -52],
      [18, -12],
    ].forEach(([dx, dy]) => {
      ctx.save();
      ctx.translate(dx, dy);
      starPath(ctx, 4, 1.7, 5);
      ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = '#f6c453';
    ctx.fillRect(-20, -48, 40, 5);
  }
  if (dk) {
    const hood = shade('#211630', 0.1);
    ctx.fillStyle = hood;
    ctx.beginPath();
    ctx.moveTo(-24, -70);
    ctx.quadraticCurveTo(-26, -118, 2, -122);
    ctx.quadraticCurveTo(28, -118, 24, -70);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a0612';
    ctx.beginPath();
    ctx.ellipse(4, -92, 14, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(-14, -114);
    ctx.lineTo(-24, -140);
    ctx.lineTo(-6, -120);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16, -114);
    ctx.lineTo(28, -140);
    ctx.lineTo(10, -120);
    ctx.fill();
    const eye = e && e.loveT > 0 ? '#ff6fae' : '#9dff6a';
    ctx.fillStyle = eye;
    ctx.shadowColor = eye;
    ctx.shadowBlur = glowOn() ? 12 : 0;
    ctx.beginPath();
    ctx.ellipse(0, -94, 3, 2, 0, 0, TAU);
    ctx.ellipse(10, -94, 3, 2, 0, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = glowOn() ? 0 : 0;
  } else {
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.arc(2, -88, 15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f4f2ff';
    ctx.beginPath();
    ctx.moveTo(-12, -86);
    ctx.quadraticCurveTo(-8, -50, 6, -44);
    ctx.quadraticCurveTo(12, -60, 16, -86);
    ctx.quadraticCurveTo(2, -78, -12, -86);
    ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(8, -92, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = e && e.loveT > 0 ? '#ff6fae' : '#f0a58a';
    ctx.beginPath();
    ctx.arc(14, -87, 3.4, 0, TAU);
    ctx.fill();
    const hat = shade(robe, -0.2);
    ctx.fillStyle = hat;
    ctx.beginPath();
    ctx.ellipse(2, -98, 30, 7, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18, -100);
    ctx.quadraticCurveTo(-4, -130, -22 + Math.sin(G.time * 2) * 3, -168);
    ctx.quadraticCurveTo(6, -140, 22, -100);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    if (skn) skinHat(ctx, skn, G.time, hat);
    else {
      ctx.fillStyle = '#ffe28a';
      ctx.save();
      ctx.translate(0, -124);
      starPath(ctx, 6, 2.6, 5);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(8, -110, 4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = hat;
      ctx.beginPath();
      ctx.arc(10, -111, 3.6, 0, TAU);
      ctx.fill();
    }
  }
  if (skn && !ko) skinAura(ctx, skn, G.time);
  if (ko) {
    ctx.fillStyle = '#fff07a';
    for (let i = 0; i < 3; i++) {
      const aa = G.time * 4 + (i * TAU) / 3;
      ctx.save();
      ctx.translate(Math.cos(aa) * 20, -100 + Math.sin(aa) * 6);
      starPath(ctx, 6, 2.5, 5);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
  if (!ko) {
    if (bk > 0.6) {
      ctx.save();
      ctx.translate(x + 12 * s, g - 72);
      ctx.rotate(s > 0 ? -2.3 + Math.sin(G.time * 30) * 0.1 : -0.84 + Math.sin(G.time * 30) * 0.1);
      ctx.strokeStyle = robe;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(26, 0);
      ctx.stroke();
      ctx.fillStyle = dk ? '#cfc6dc' : '#ffd9b8';
      ctx.beginPath();
      ctx.arc(30, 0, 7, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#3a3a40';
      ctx.beginPath();
      ctx.arc(30, 0, 3, 0, TAU);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(x + 12 * s, g - 72);
      ctx.rotate(a);
      ctx.translate(-w.recoil * 6, 0);
      ctx.strokeStyle = robe;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(26, 0);
      ctx.stroke();
      if (skn) {
        ctx.strokeStyle = SKINS[skn].cuff;
        ctx.lineWidth = 13;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.moveTo(19, 0);
        ctx.lineTo(24, 0);
        ctx.stroke();
        ctx.lineCap = 'round';
      }
      ctx.fillStyle = dk ? '#cfc6dc' : '#ffd9b8';
      ctx.beginPath();
      ctx.arc(30, 0, 6, 0, TAU);
      ctx.fill();
      if (bk > 0) {
        const k = 1 - bk / 0.6;
        ctx.translate(30, 0);
        ctx.scale(k, k);
        ctx.translate(-30, 0);
        if (Math.random() < 0.5)
          part(
            'star',
            x + 12 * s + Math.cos(a) * (30 + 30 * k),
            g - 72 + Math.sin(a) * (30 + 30 * k),
            rnd(-40, 40),
            rnd(-60, 0),
            0.5,
            4,
            '#9fe3ff'
          );
      }
      const hh = w.heat || 0,
        col =
          hh > 55
            ? mix(spellCol(compW(w)), '#ff3b2a', Math.min(1, (hh - 55) / 45))
            : spellCol(compW(w));
      if (dk) {
        ctx.strokeStyle = '#2a1a3a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(26, 0);
        ctx.lineTo(58, 0);
        ctx.stroke();
        ctx.fillStyle = '#e8e2d0';
        ctx.beginPath();
        ctx.arc(60, 0, 7, 0, TAU);
        ctx.fill();
        ctx.fillStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = glowOn() ? 14 : 0;
        ctx.fillRect(57, -3, 2.5, 2.5);
        ctx.fillRect(61.5, -3, 2.5, 2.5);
      } else {
        ctx.save();
        ctx.translate(26, 0);
        paintWand(ctx, w.wand || 'bois', col, G.time, hh > 55);
        ctx.restore();
        if (Math.random() < 0.12 && !G.paused) {
          const tx = x + 12 * s + Math.cos(a) * 62,
            ty = g - 72 + Math.sin(a) * 62;
          part('star', tx + rnd(-6, 6), ty + rnd(-6, 6), rnd(-20, 20), rnd(-50, -15), 0.6, 4, col);
        }
      }
      ctx.restore();
    }
    if (dk && Math.random() < 0.15)
      part(
        'smoke',
        x + rnd(-30, 30),
        g - rnd(0, 90),
        rnd(-10, 10),
        rnd(-40, -10),
        1,
        rnd(8, 14),
        'rgba(90,30,140,.35)'
      );
  }
  ctx.restore();
  if (w.shield > 0 && !ko) {
    const a = Math.min(1, w.shield * 2) * (0.55 + 0.2 * Math.sin(G.time * 6)),
      col = w.shieldGold
        ? '#ffd76e'
        : w.shieldDark
          ? '#b46bff'
          : w.shieldIce
            ? '#dff8ff'
            : '#62c8ff';
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(x, g - 80);
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.fillStyle = hexA(w.shieldDark ? '#b46bff' : '#62c8ff', w.shieldIce ? 0.32 : 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, 98, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const an = (i / 6) * TAU + G.time * 0.6;
      ctx.beginPath();
      ctx.arc(Math.cos(an) * 60, Math.sin(an) * 60, 34, 0, TAU);
      ctx.stroke();
    }
    if (w.shieldDark || w.shieldLv >= 3) {
      ctx.fillStyle = col;
      for (let i = 0; i < 14; i++) {
        const an = (i / 14) * TAU + G.time * 0.3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(an - 0.08) * 98, Math.sin(an - 0.08) * 98);
        ctx.lineTo(Math.cos(an) * 116, Math.sin(an) * 116);
        ctx.lineTo(Math.cos(an + 0.08) * 98, Math.sin(an + 0.08) * 98);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.font = '800 20px Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(10,6,30,.8)';
  ctx.strokeText(w.name, x, g - (dk ? 150 : 180));
  ctx.fillStyle = dk ? '#d9a6ff' : '#fff';
  ctx.fillText(w.name, x, g - (dk ? 150 : 180));
  if (!ko && G.sub !== 'menu') {
    drawHeat(w, x, g);
    if (w.surp > 0) {
      const k = Math.min(1, (1 - w.surp) * 6);
      ctx.save();
      ctx.translate(x + 22 * s, g - 236);
      ctx.scale(k, k);
      ctx.rotate(Math.sin(G.time * 30) * 0.15);
      outlined('!', 0, 0, '#ffd76e', '900 52px "Cinzel Decorative", serif', 'center', 8);
      ctx.restore();
    }
  }
}
// Hard mode: the bosses come back with a darker, alternative look and a new name.
const HSKIN = {
  slimeKing: {
    n: 'Roi Gloubi Maudit',
    f: 'hue-rotate(245deg) saturate(2.2) brightness(.4) contrast(1.8)',
    aura: '255,30,40',
  },
  yetiKing: { n: 'Yéti des Abysses', f: null, aura: '70,110,255' },
  dragon: {
    n: 'Dragon des Ténèbres',
    f: 'hue-rotate(272deg) saturate(1.3) brightness(.45) contrast(1.35)',
    aura: '150,60,255',
  },
  devourer: {
    n: 'Le Dévoreur Écarlate',
    f: 'hue-rotate(18deg) saturate(2.1) brightness(1.15) contrast(1.1)',
    aura: '255,40,70',
  },
};
const hardSkin = e =>
  e.kind === 'seraph' && e.boss && e.boss.fused
    ? SER_FUSE
    : G.hard && G.sub === 'adv'
      ? HSKIN[e.kind] || null
      : null;
const bossName = e => {
  const H = hardSkin(e);
  return H ? H.n : EK[e.kind].n;
};
function hardAura(e, H) {
  const r = Math.max(e.w, e.h) * 0.85,
    cy = e.y - e.h / 2,
    p = 0.75 + 0.25 * Math.sin(G.time * 3);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(e.x, cy, r * 0.15, e.x, cy, r * 1.25);
  g.addColorStop(0, `rgba(${H.aura},${0.28 * p})`);
  g.addColorStop(1, `rgba(${H.aura},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(e.x, cy, r * 1.25, 0, TAU);
  ctx.fill();
  ctx.restore();
  if (!G.paused && Math.random() < 0.35)
    part(
      'smoke',
      e.x + rnd(-e.w / 2, e.w / 2),
      e.y - rnd(0, e.h),
      rnd(-12, 12),
      rnd(-50, -20),
      1.1,
      rnd(10, 18),
      `rgba(${H.aura},.35)`
    );
}
// Tinted monster variants (frost, magma, ember…): instead of a canvas filter (very slow, it reprocesses
// every pixel of every shape), the colours themselves are recoloured as the painter sets them.
// The filter string is turned into a colour matrix once, and each colour is converted once and cached.
const TINTM = new Map(),
  TINTC = new Map(),
  TINTP = new WeakMap();
function tintMatrix(f) {
  // the filter becomes a list of colour matrices, applied one after the other with clamping, like CSS does
  if (TINTM.has(f)) return TINTM.get(f);
  const L = [],
    re = /([a-z-]+)\(([-\d.]+)(deg|%)?\)/g;
  let m;
  while ((m = re.exec(f))) {
    let v = parseFloat(m[2]);
    if (m[3] === '%') v /= 100;
    if (m[1] === 'hue-rotate') {
      const a = (v * Math.PI) / 180,
        c = Math.cos(a),
        s = Math.sin(a);
      L.push([
        0.213 + c * 0.787 - s * 0.213,
        0.715 - c * 0.715 - s * 0.715,
        0.072 - c * 0.072 + s * 0.928,
        0,
        0.213 - c * 0.213 + s * 0.143,
        0.715 + c * 0.285 + s * 0.14,
        0.072 - c * 0.072 - s * 0.283,
        0,
        0.213 - c * 0.213 - s * 0.787,
        0.715 - c * 0.715 + s * 0.715,
        0.072 + c * 0.928 + s * 0.072,
        0,
      ]);
    } else if (m[1] === 'saturate') {
      const s = v;
      L.push([
        0.213 + 0.787 * s,
        0.715 - 0.715 * s,
        0.072 - 0.072 * s,
        0,
        0.213 - 0.213 * s,
        0.715 + 0.285 * s,
        0.072 - 0.072 * s,
        0,
        0.213 - 0.213 * s,
        0.715 - 0.715 * s,
        0.072 + 0.928 * s,
        0,
      ]);
    } else if (m[1] === 'grayscale') {
      const s = 1 - Math.min(1, v);
      L.push([
        0.2126 + 0.7874 * s,
        0.7152 - 0.7152 * s,
        0.0722 - 0.0722 * s,
        0,
        0.2126 - 0.2126 * s,
        0.7152 + 0.2848 * s,
        0.0722 - 0.0722 * s,
        0,
        0.2126 - 0.2126 * s,
        0.7152 - 0.7152 * s,
        0.0722 + 0.9278 * s,
        0,
      ]);
    } else if (m[1] === 'sepia') {
      const s = 1 - Math.min(1, v);
      L.push([
        0.393 + 0.607 * s,
        0.769 - 0.769 * s,
        0.189 - 0.189 * s,
        0,
        0.349 - 0.349 * s,
        0.686 + 0.314 * s,
        0.168 - 0.168 * s,
        0,
        0.272 - 0.272 * s,
        0.534 - 0.534 * s,
        0.131 + 0.869 * s,
        0,
      ]);
    } else if (m[1] === 'brightness') L.push([v, 0, 0, 0, 0, v, 0, 0, 0, 0, v, 0]);
    else if (m[1] === 'contrast') {
      const o = 0.5 - 0.5 * v;
      L.push([v, 0, 0, o, 0, v, 0, o, 0, 0, v, o]);
    }
  }
  TINTM.set(f, L);
  return L;
}
let TPC = null;
function parseCol(c) {
  let m = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (m) {
    let h = m[1];
    if (h.length <= 4)
      h = h
        .split('')
        .map(x => x + x)
        .join('');
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    ];
  }
  m = /^rgba?\(([^)]+)\)$/i.exec(c);
  if (m) {
    const p = m[1]
      .split(/[ ,\/]+/)
      .filter(Boolean)
      .map(parseFloat);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  }
  if (!TPC) {
    TPC = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  }
  TPC.clearRect(0, 0, 1, 1);
  TPC.fillStyle = '#000';
  TPC.fillStyle = c;
  TPC.fillRect(0, 0, 1, 1);
  const d = TPC.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
function tintCol(f, c) {
  if (typeof c !== 'string') return c;
  const key = f + '|' + c;
  let r = TINTC.get(key);
  if (r) return r;
  const [R, G2, B, A] = parseCol(c);
  let x = [R / 255, G2 / 255, B / 255];
  for (const M of tintMatrix(f))
    x = [0, 1, 2].map(i =>
      Math.max(
        0,
        Math.min(1, M[i * 4] * x[0] + M[i * 4 + 1] * x[1] + M[i * 4 + 2] * x[2] + M[i * 4 + 3])
      )
    );
  const o = x.map(v => Math.round(v * 255));
  r = `rgba(${o[0]},${o[1]},${o[2]},${A})`;
  if (TINTC.size > 4000) TINTC.clear();
  TINTC.set(key, r);
  return r;
}
function tintCtx(c, f) {
  let per = TINTP.get(c);
  if (!per) {
    per = new Map();
    TINTP.set(c, per);
  }
  let P = per.get(f);
  if (P) return P;
  const fns = new Map(),
    grad =
      k =>
      (...a) => {
        const g = c[k](...a);
        return { __g: g, addColorStop: (o, col) => g.addColorStop(o, tintCol(f, col)) };
      };
  P = new Proxy(c, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== 'function') return v;
      let b = fns.get(k);
      if (!b) {
        b =
          k === 'createLinearGradient' ||
          k === 'createRadialGradient' ||
          k === 'createConicGradient'
            ? grad(k)
            : v.bind(t);
        fns.set(k, b);
      }
      return b;
    },
    set(t, k, v) {
      if (k === 'fillStyle' || k === 'strokeStyle' || k === 'shadowColor')
        v = typeof v === 'string' ? tintCol(f, v) : v && v.__g ? v.__g : v;
      t[k] = v;
      return true;
    },
  });
  per.set(f, P);
  return P;
}
function tintBegin(e, f) {
  const T = { main: ctx };
  ctx = tintCtx(ctx, f);
  return T;
}
function tintEnd(T) {
  ctx = T.main;
}
function drawEnemy(e) {
  const HS = hardSkin(e);
  if (!HS) return drawEnemy0(e);
  hardAura(e, HS);
  if (!HS.f) return drawEnemy0(e);
  // recoloured shape by shape through the colour-remapping context (no full-screen filter pass)
  const T = tintBegin(e, HS.f);
  try {
    drawEnemy0(e);
  } finally {
    tintEnd(T);
  }
}
function drawEnemy0(e) {
  const D = EK[e.kind],
    frozen = e.freeze > 0,
    still = frozen || e.stun > 0;
  if (D.core) {
    drawDevourer(e);
    return;
  }
  if (D.part) {
    drawVoidPart(e);
    return;
  }
  if (e.kind === 'mage') {
    if (e.shrink > 0) {
      ctx.save();
      ctx.translate(e.x, GROUND);
      ctx.scale(0.7, 0.7);
      ctx.translate(-e.x, -GROUND);
      drawWizard(e.wz, e.y, e);
      ctx.restore();
    } else drawWizard(e.wz, e.y, e);
    overlays(e, frozen);
    return;
  }
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(e.x, GROUND + 2, e.w * 0.55, 7, 0, 0, TAU);
  ctx.fill();
  if (e.poss > 0) {
    const g = ctx.createRadialGradient(e.x, e.y - e.h / 2, 4, e.x, e.y - e.h / 2, e.w);
    g.addColorStop(0, 'rgba(140,255,140,.45)');
    g.addColorStop(1, 'rgba(140,255,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(e.x, e.y - e.h / 2, e.w, 0, TAU);
    ctx.fill();
  }
  ctx.translate(e.x + (e.flash > 0 ? rnd(-3, 3) : 0), e.y);
  if (e.elite) {
    const ac = { burn: '255,120,40', freeze: '120,210,255', stun: '255,230,90' }[e.elite];
    const g = ctx.createRadialGradient(0, -e.h / 2, 4, 0, -e.h / 2, e.w * 1.1);
    g.addColorStop(0, `rgba(${ac},.35)`);
    g.addColorStop(1, `rgba(${ac},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -e.h / 2, e.w * 1.1, 0, TAU);
    ctx.fill();
    ctx.scale(1.18, 1.18);
  }
  if (e.shrink > 0) ctx.scale(0.5, 0.5);
  if (e.dance > 0) {
    ctx.translate(0, -Math.abs(Math.sin(G.time * 10)) * 10);
    ctx.rotate(Math.sin(G.time * 12) * 0.3);
  }
  const dir = e.dir,
    K = D.base || e.kind;
  const TL = D.tint ? tintBegin(e, D.tint) : null;
  if (K === 'slime') {
    const hop = still || e.bubble > 0 ? 0 : Math.abs(Math.sin(e.t * 6)) * 16,
      sq = 1 + (still ? 0 : Math.sin(e.t * 12) * 0.07);
    ctx.translate(0, -hop);
    ctx.scale(sq, 2 - sq);
    const g = ctx.createRadialGradient(-8, -26, 4, 0, -16, 30);
    g.addColorStop(0, e.charmed ? '#ffd0ea' : '#c9ffb0');
    g.addColorStop(1, e.charmed ? '#ff8ac0' : '#3fbf4a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-23, 0);
    ctx.quadraticCurveTo(-26, -38, 0, -38);
    ctx.quadraticCurveTo(26, -38, 23, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#226b2a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(-9, -27, 5, 3, -0.5, 0, TAU);
    ctx.fill();
    eyes(-7, -18, 7, -18, 5, dir, e.poss > 0);
    ctx.strokeStyle = '#14361a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (K === 'goblin') {
    const walk = still ? 0 : Math.sin(e.t * 10);
    ctx.scale(-dir, 1);
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(-6 + walk * 5, 0);
    ctx.moveTo(6, -16);
    ctx.lineTo(6 - walk * 5, 0);
    ctx.stroke();
    ctx.fillStyle = e.charmed ? '#d27aa8' : '#7a4a28';
    rrect(ctx, -15, -44, 30, 30, 7);
    ctx.fill();
    ctx.fillStyle = '#4a2a14';
    ctx.fillRect(-15, -24, 30, 4);
    ctx.fillStyle = e.charmed ? '#ffb0d4' : '#8fbf4a';
    ctx.beginPath();
    ctx.moveTo(-12, -56);
    ctx.lineTo(-28, -66);
    ctx.lineTo(-11, -48);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -56);
    ctx.lineTo(28, -66);
    ctx.lineTo(11, -48);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -54, 14, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#4a6a20';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = e.poss > 0 ? '#9dff6a' : '#ffe14d';
    ctx.beginPath();
    ctx.arc(-6, -56, 3.5, 0, TAU);
    ctx.arc(6, -56, 3.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-7, -56, 1.6, 0, TAU);
    ctx.arc(5, -56, 1.6, 0, TAU);
    ctx.fill();
    if (!e.charmed) {
      ctx.strokeStyle = '#2a3a10';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-11, -63);
      ctx.lineTo(-3, -60);
      ctx.moveTo(11, -63);
      ctx.lineTo(3, -60);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.fillRect(-5, -47, 3, 4);
    ctx.fillRect(2, -47, 3, 4);
    ctx.save();
    ctx.translate(-14, -34);
    ctx.rotate(-0.6 + e.swing * 1.6);
    ctx.fillStyle = '#6b4220';
    ctx.fillRect(-3, -26, 6, 26);
    ctx.beginPath();
    ctx.arc(0, -28, 7, 0, TAU);
    ctx.fill();
    ctx.restore();
  } else if (K === 'bat') {
    const f = still ? 0 : Math.sin(e.t * 18);
    ctx.translate(0, -15);
    ctx.fillStyle = e.charmed ? '#ff9ad0' : '#5b3f8f';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 8, -2);
      ctx.lineTo(s * 30, -10 - f * 14);
      ctx.lineTo(s * 24, 2);
      ctx.lineTo(s * 18, -2);
      ctx.lineTo(s * 12, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 11, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(-6, -18);
    ctx.lineTo(-2, -9);
    ctx.moveTo(8, -8);
    ctx.lineTo(6, -18);
    ctx.lineTo(2, -9);
    ctx.fill();
    ctx.fillStyle = e.poss > 0 ? '#9dff6a' : '#ffe14d';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.6, 0, TAU);
    ctx.arc(4, -2, 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(-3, 5, 2, 3);
    ctx.fillRect(1, 5, 2, 3);
  } else if (K === 'golem') {
    const sway = still ? 0 : Math.sin(e.t * 3) * 3,
      st = e.stage;
    ctx.scale(-dir, 1);
    ctx.fillStyle = '#6f7482';
    rrect(ctx, -38, -42, 30, 42, 6);
    ctx.fill();
    rrect(ctx, 8, -42, 30, 42, 6);
    ctx.fill();
    ctx.translate(sway, 0);
    const g = ctx.createLinearGradient(0, -130, 0, -36);
    g.addColorStop(0, '#a7adbb');
    g.addColorStop(1, '#6c7180');
    ctx.fillStyle = g;
    rrect(ctx, -46, -128, 92, 90, 16);
    ctx.fill();
    ctx.fillStyle = '#4f9a4a';
    ctx.beginPath();
    ctx.ellipse(-24, -124, 16, 6, 0, 0, TAU);
    ctx.fill();
    if (st < 1) {
      ctx.fillStyle = '#8a8f9c';
      ctx.save();
      ctx.translate(-50, -118);
      ctx.rotate(0.15 + (e.swing || 0) * 0.5);
      rrect(ctx, -14, 0, 24, 76, 8);
      ctx.fill();
      ctx.restore();
    }
    if (st < 2) {
      ctx.fillStyle = '#8a8f9c';
      ctx.save();
      ctx.translate(50, -118);
      ctx.rotate(-0.15);
      rrect(ctx, -10, 0, 24, 76, 8);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(0, -140);
    if (st >= 3) ctx.rotate(0.25);
    ctx.fillStyle = '#9ca2b0';
    rrect(ctx, -24, -18, 48, 34, 8);
    ctx.fill();
    if (st >= 3) {
      ctx.fillStyle = '#14102e';
      ctx.beginPath();
      ctx.moveTo(10, -18);
      ctx.lineTo(24, -18);
      ctx.lineTo(24, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = e.charmed ? '#ff9ad0' : '#62f0dd';
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = glowOn() ? 12 : 0;
    ctx.fillRect(-14, -6, 10, 4);
    ctx.fillRect(4, -6, 10, 4);
    ctx.restore();
    const pul = 0.6 + 0.4 * Math.sin(G.time * 5);
    ctx.fillStyle = `rgba(98,240,221,${pul})`;
    ctx.shadowColor = '#62f0dd';
    ctx.shadowBlur = glowOn() ? 18 : 0;
    ctx.beginPath();
    ctx.arc(0, -84, 10, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = glowOn() ? 0 : 0;
    ctx.save();
    ctx.translate(-46, -128);
    cracks({ seed: e.seed }, 92, 90, (1 - e.hp / e.max) * 1.1);
    ctx.restore();
  } else if (DRAW2[K]) DRAW2[K](e, dir, still);
  if (TL) tintEnd(TL);
  if (D.fx && !still && Math.random() < 0.25) {
    const c = D.fx === 'frost' ? '#dff4ff' : D.fx === 'ember' ? '#ff8a3d' : 'orange';
    part(
      D.fx === 'frost' ? 'snow' : 'fire',
      e.x + rnd(-e.w / 2, e.w / 2),
      e.y - rnd(10, e.h),
      rnd(-15, 15),
      D.fx === 'frost' ? rnd(-10, 20) : -60,
      0.5,
      D.fx === 'frost' ? 3 : 6,
      c
    );
  }
  ctx.restore();
  overlays(e, frozen);
  function eyes(x1, y1, x2, y2, r, d, ps) {
    ctx.fillStyle = ps ? '#9dff6a' : '#fff';
    ctx.beginPath();
    ctx.arc(x1, y1, r, 0, TAU);
    ctx.arc(x2, y2, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(x1 + d * 1.8, y1, r * 0.5, 0, TAU);
    ctx.arc(x2 + d * 1.8, y2, r * 0.5, 0, TAU);
    ctx.fill();
  }
}
function overlays(e, frozen) {
  ctx.save();
  ctx.translate(e.x, e.y);
  const mage = e.kind === 'mage';
  const hh = mage ? (e.wz.dark ? 140 : 165) * (e.shrink > 0 ? 0.7 : 1) : e.h,
    ww = mage ? 70 : e.w;
  if (frozen) {
    ctx.fillStyle = e.brittle ? 'rgba(120,255,200,.4)' : 'rgba(170,230,255,.45)';
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.lineWidth = 2;
    rrect(ctx, -ww / 2 - 8, -hh - 8, ww + 16, hh + 10, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillRect(-ww / 2 - 2, -hh - 2, 6, hh * 0.5);
  }
  if (e.hug > 0) {
    ctx.strokeStyle = '#ff6fae';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, -hh / 2, ww * 0.7, hh * 0.35, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#ff6fae';
    for (let i = 0; i < 4; i++) {
      const a = G.time * 3 + (i * TAU) / 4;
      ctx.save();
      ctx.translate(Math.cos(a) * ww * 0.7, -hh / 2 + Math.sin(a) * hh * 0.35);
      heartPath(ctx, 14);
      ctx.fill();
      ctx.restore();
    }
  }
  if (e.cocoon > 0) {
    ctx.fillStyle = 'rgba(245,245,250,.85)';
    ctx.beginPath();
    ctx.ellipse(0, -hh / 2, ww * 0.65, hh * 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180,180,200,.9)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-ww * 0.6, -hh * (0.15 + i * 0.17));
      ctx.quadraticCurveTo(0, -hh * (0.05 + i * 0.17), ww * 0.6, -hh * (0.2 + i * 0.17));
      ctx.stroke();
    }
  }
  if (e.bubble > 0) {
    const r = Math.max(ww, hh) * 0.7;
    ctx.strokeStyle = e.greenBubble ? 'rgba(160,255,120,.9)' : 'rgba(210,250,255,.9)';
    ctx.fillStyle = e.greenBubble ? 'rgba(120,255,90,.22)' : 'rgba(160,230,255,.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -hh / 2, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.35, -hh / 2 - r * 0.35, r * 0.18, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fill();
  }
  if (e.stun > 0 && !frozen && !e.ko) {
    ctx.fillStyle = '#fff07a';
    for (let i = 0; i < 3; i++) {
      const a = G.time * 5 + (i * TAU) / 3;
      ctx.save();
      ctx.translate(Math.cos(a) * 18, -hh - 12 + Math.sin(a) * 5);
      starPath(ctx, 6, 2.5, 5);
      ctx.fill();
      ctx.restore();
    }
  }
  if (e.happy > 0) {
    ctx.fillStyle = '#ffc93c';
    ctx.beginPath();
    ctx.arc(0, -e.h - 16, 8, 0, TAU);
    ctx.fill();
  }
  if (e.elite) {
    ctx.save();
    ctx.translate(0, -e.h * 1.18 - 38);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    ctx.moveTo(-12, 6);
    ctx.lineTo(-14, -8);
    ctx.lineTo(-6, -1);
    ctx.lineTo(0, -11);
    ctx.lineTo(6, -1);
    ctx.lineTo(14, -8);
    ctx.lineTo(12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a4a00';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = { burn: '#ff7a2a', freeze: '#7fd4ff', stun: '#fff07a' }[e.elite];
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const ED = EK[e.kind];
  if (ED && ED.dummy) {
    const n = e.dps.filter(q => G.time - q[0] < 3);
    e.dps = n;
    const v = n.reduce((a, q) => a + q[1], 0) / 3;
    outlined(
      v > 0 ? Math.round(v) + ' dégâts/s' : 'Tire sur moi !',
      0,
      -e.h - 40,
      '#fff07a',
      '900 24px Nunito, sans-serif',
      'center',
      5
    );
  } else if (!mage && e.hp < e.max && !e.charmed && !(ED && ED.boss)) {
    const bw = Math.max(40, e.w);
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(-bw / 2, -e.h - 30, bw, 6);
    ctx.fillStyle = e.hp / e.max > 0.4 ? '#6fe36b' : '#ff6464';
    ctx.fillRect(-bw / 2, -e.h - 30, bw * Math.max(0, e.hp / e.max), 6);
  }
  ctx.restore();
}

/* ---------- drawing: new monsters & bosses ---------- */
function eyePair(x1, x2, y, r, d, col = '#fff', pup = '#111') {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x1, y, r, 0, TAU);
  ctx.arc(x2, y, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = pup;
  ctx.beginPath();
  ctx.arc(x1 + d * r * 0.35, y, r * 0.5, 0, TAU);
  ctx.arc(x2 + d * r * 0.35, y, r * 0.5, 0, TAU);
  ctx.fill();
}
function inkStroke(w = 3, c = 'rgba(20,10,30,.85)') {
  ctx.lineWidth = w;
  ctx.strokeStyle = c;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
// Wand skins, drawn along +x from the hand (0) to the tip (~38). col = spell colour of the crystal.
function paintWand(c, id, col, t, hot) {
  c.save();
  c.lineCap = 'round';
  const tipGlow = (cc, r) => {
    if (glowOn()) {
      c.shadowColor = cc;
      c.shadowBlur = r;
    }
  };
  if (id === 'saule') {
    c.strokeStyle = '#7f9a4a';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(16, -3, 32, 0);
    c.stroke();
    c.fillStyle = '#6fcf5a';
    for (const [x, s] of [
      [12, -1],
      [22, 1],
    ]) {
      c.beginPath();
      c.ellipse(x, s * 5, 5, 2.4, s * 0.6, 0, TAU);
      c.fill();
    }
    tipGlow(col, 16);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(31, 0);
    c.quadraticCurveTo(37, -8, 44, 0);
    c.quadraticCurveTo(37, 8, 31, 0);
    c.fill();
  } else if (id === 'royale') {
    const g = c.createLinearGradient(0, -3, 0, 3);
    g.addColorStop(0, '#fff2a8');
    g.addColorStop(1, '#c8901a');
    c.strokeStyle = g;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(31, 0);
    c.stroke();
    c.fillStyle = '#e04a6a';
    c.fillRect(8, -3, 3, 6);
    c.fillRect(20, -3, 3, 6);
    tipGlow('#7dff6a', 16);
    const s2 = c.createRadialGradient(35, -2, 1, 37, 0, 8);
    s2.addColorStop(0, '#e8ffd8');
    s2.addColorStop(1, hot ? col : '#4ac83a');
    c.fillStyle = s2;
    c.beginPath();
    c.arc(37, 0, 7, 0, TAU);
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = '#f6c453';
    c.beginPath();
    c.moveTo(31, -7);
    c.lineTo(32, -12);
    c.lineTo(35, -9);
    c.lineTo(37, -13);
    c.lineTo(39, -9);
    c.lineTo(42, -12);
    c.lineTo(43, -7);
    c.closePath();
    c.fill();
  } else if (id === 'cristal') {
    c.strokeStyle = 'rgba(190,232,255,.9)';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(30, 0);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(2, -1.5);
    c.lineTo(28, -1.5);
    c.stroke();
    tipGlow(col, 20);
    c.fillStyle = hexA(col, 0.9);
    c.beginPath();
    c.moveTo(29, 0);
    c.lineTo(34, -9);
    c.lineTo(44, -6);
    c.lineTo(48, 0);
    c.lineTo(44, 6);
    c.lineTo(34, 9);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(255,255,255,.7)';
    c.beginPath();
    c.moveTo(34, -6);
    c.lineTo(42, -4);
    c.lineTo(36, 0);
    c.closePath();
    c.fill();
  } else if (id === 'givre') {
    c.strokeStyle = '#eef6ff';
    c.lineWidth = 4.5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(32, 0);
    c.stroke();
    c.fillStyle = '#bfe8ff';
    for (const x of [8, 16, 24]) {
      c.beginPath();
      c.moveTo(x, -2);
      c.lineTo(x + 3, -7);
      c.lineTo(x + 5, -2);
      c.fill();
      c.beginPath();
      c.moveTo(x + 2, 2);
      c.lineTo(x + 5, 7);
      c.lineTo(x + 7, 2);
      c.fill();
    }
    tipGlow(col, 18);
    c.strokeStyle = hot ? col : '#dff6ff';
    c.lineWidth = 2.5;
    c.save();
    c.translate(38, 0);
    c.rotate(t * 1.5);
    for (let k = 0; k < 6; k++) {
      c.rotate(TAU / 6);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(8, 0);
      c.moveTo(5, 0);
      c.lineTo(7, -2.5);
      c.moveTo(5, 0);
      c.lineTo(7, 2.5);
      c.stroke();
    }
    c.restore();
  } else if (id === 'lave') {
    c.strokeStyle = '#2a1a1a';
    c.lineWidth = 5.5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(31, 0);
    c.stroke();
    tipGlow('#ff7a2a', 10);
    c.strokeStyle = `rgba(255,${(120 + 60 * Math.sin(t * 6)) | 0},40,.95)`;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(3, 0);
    c.lineTo(8, -1.5);
    c.lineTo(13, 1.2);
    c.lineTo(19, -1.4);
    c.lineTo(25, 1);
    c.lineTo(30, -1);
    c.stroke();
    tipGlow('#ff7a2a', 20);
    const e = c.createRadialGradient(36, 0, 1, 36, 0, 8);
    e.addColorStop(0, '#fff3b0');
    e.addColorStop(0.5, hot ? col : '#ff8a2a');
    e.addColorStop(1, 'rgba(200,40,0,.6)');
    c.fillStyle = e;
    c.beginPath();
    c.arc(36, 0, 7 + Math.sin(t * 10) * 0.8, 0, TAU);
    c.fill();
  } else if (id === 'dragon') {
    c.strokeStyle = '#7a1a10';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(28, 0);
    c.stroke();
    c.fillStyle = '#3a0806';
    for (const x of [6, 14, 22]) {
      c.beginPath();
      c.moveTo(x, -2);
      c.lineTo(x + 2, -6);
      c.lineTo(x + 4, -2);
      c.fill();
    }
    c.fillStyle = '#b8281a';
    c.beginPath();
    c.moveTo(26, -6);
    c.lineTo(40, -4);
    c.lineTo(48, 0);
    c.lineTo(40, 3);
    c.lineTo(26, 6);
    c.closePath();
    c.fill();
    c.fillStyle = '#3a0806';
    c.beginPath();
    c.moveTo(30, -5);
    c.lineTo(26, -13);
    c.lineTo(35, -5);
    c.fill();
    tipGlow(col, 14);
    c.fillStyle = hot ? '#fff' : '#ffd14a';
    c.beginPath();
    c.ellipse(36, -2, 2.5, 1.5, 0, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = hexA(col, 0.55 + 0.25 * Math.sin(t * 12));
    c.beginPath();
    c.moveTo(48, 0);
    c.quadraticCurveTo(54, -4 - Math.sin(t * 15) * 2, 58, 0);
    c.quadraticCurveTo(54, 4, 48, 0);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  } else if (id === 'neant') {
    // a shard of the Star Devourer: dark crystal shaft with violet veins, a tiny black hole spinning at the tip
    const g = c.createLinearGradient(0, -3, 0, 3);
    g.addColorStop(0, '#3a2060');
    g.addColorStop(1, '#0d0618');
    c.strokeStyle = g;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(30, 0);
    c.stroke();
    c.strokeStyle = `rgba(190,110,255,${0.6 + 0.3 * Math.sin(t * 5)})`;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(3, 1);
    c.lineTo(10, -1);
    c.lineTo(16, 1.2);
    c.lineTo(23, -1);
    c.lineTo(29, 0.8);
    c.stroke();
    c.fillStyle = '#1a0d2e';
    for (const x of [9, 19]) {
      c.beginPath();
      c.moveTo(x, -2);
      c.lineTo(x + 2, -7);
      c.lineTo(x + 4, -2);
      c.fill();
    }
    c.save();
    c.translate(38, 0);
    tipGlow('#b04dff', 18);
    c.strokeStyle = hot ? col : '#c27bff';
    c.lineWidth = 2;
    c.rotate(t * 3);
    for (let k = 0; k < 3; k++) {
      c.rotate(TAU / 3);
      c.beginPath();
      c.arc(0, 0, 8, 0, 1.6);
      c.stroke();
    }
    c.shadowBlur = 0;
    c.fillStyle = '#000';
    c.beginPath();
    c.arc(0, 0, 4.5, 0, TAU);
    c.fill();
    c.strokeStyle = '#f0d8ff';
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, 4.5, 0, TAU);
    c.stroke();
    c.restore();
  } else {
    c.strokeStyle = '#7a4a24';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(32, 0);
    c.stroke();
    const cs = 6 + Math.sin(t * 8) * 1.2;
    tipGlow(col, 18);
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(30, 0);
    c.lineTo(36, -cs * 1.5);
    c.lineTo(42, 0);
    c.lineTo(36, cs * 1.5);
    c.closePath();
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.moveTo(33, -1);
    c.lineTo(36, -cs);
    c.lineTo(37, -1);
    c.closePath();
    c.fill();
  }
  c.restore();
}
function wandIcon(id, px, col = '#c39bff') {
  const cv = document.createElement('canvas'),
    d = window.devicePixelRatio || 1;
  cv.width = cv.height = px * d;
  const x = cv.getContext('2d');
  x.scale(d, d);
  x.translate(px * 0.16, px * 0.84);
  x.rotate(-Math.PI / 4);
  x.scale(px / 66, px / 66);
  paintWand(x, id, col, 1.2, false);
  return cv;
}
const DRAW2 = {
  shroom(e, dir, still, small) {
    const s = small ? 0.55 : 1,
      hop = still ? 0 : Math.abs(Math.sin(e.t * (small ? 12 : 7))) * 6 * s;
    ctx.translate(0, -hop);
    ctx.scale(s, s);
    ctx.fillStyle = '#f4e6c8';
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.quadraticCurveTo(-16, -26, -9, -30);
    ctx.lineTo(9, -30);
    ctx.quadraticCurveTo(16, -26, 12, 0);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    eyePair(-5, 5, -16, 3.6, dir);
    const g = ctx.createRadialGradient(-10, -50, 4, 0, -38, 36);
    g.addColorStop(0, e.charmed ? '#ffd0ea' : '#ff8a7a');
    g.addColorStop(1, e.charmed ? '#ff6fae' : '#c0302a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-28, -28);
    ctx.quadraticCurveTo(-26, -58, 0, -58);
    ctx.quadraticCurveTo(26, -58, 28, -28);
    ctx.quadraticCurveTo(0, -20, -28, -28);
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#fff6e8';
    for (const [x, y, r] of [
      [-14, -40, 5],
      [4, -48, 6],
      [16, -36, 4],
      [-2, -34, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
  },
  shroomlet(e, dir, still) {
    DRAW2.shroom(e, dir, still, true);
  },
  archer(e, dir, still) {
    const walk = still || e.aiming ? 0 : Math.sin(e.t * 9);
    ctx.scale(-dir, 1);
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(-6 + walk * 5, 0);
    ctx.moveTo(6, -18);
    ctx.lineTo(6 - walk * 5, 0);
    ctx.stroke();
    ctx.fillStyle = '#4a6a2a';
    rrect(ctx, -14, -46, 28, 30, 8);
    ctx.fill();
    inkStroke(2);
    ctx.fillStyle = e.charmed ? '#ffb0d4' : '#8fb44a';
    ctx.beginPath();
    ctx.arc(0, -56, 13, 0, TAU);
    ctx.fill();
    inkStroke(2);
    ctx.fillStyle = '#2f4a1a';
    ctx.beginPath();
    ctx.moveTo(-15, -60);
    ctx.quadraticCurveTo(0, -84, 15, -60);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.arc(-5, -57, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-6, -57, 1.4, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.translate(-18, -38);
    const pull = e.aiming ? 6 + (e.swing || 0) * -6 : 0;
    ctx.strokeStyle = '#8a5a2a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 20, Math.PI / 2 + 0.3, Math.PI * 1.5 - 0.3);
    ctx.stroke();
    ctx.strokeStyle = '#eee';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(Math.PI / 2 + 0.3) * 20, 18.7);
    ctx.lineTo(pull, 0);
    ctx.lineTo(Math.cos(Math.PI / 2 + 0.3) * 20, -18.7);
    ctx.stroke();
    ctx.restore();
  },
  shieldgob(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 9);
    ctx.scale(-dir, 1);
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, -18);
    ctx.lineTo(-7 + walk * 5, 0);
    ctx.moveTo(7, -18);
    ctx.lineTo(7 - walk * 5, 0);
    ctx.stroke();
    ctx.fillStyle = '#6b4a2a';
    rrect(ctx, -16, -48, 32, 32, 8);
    ctx.fill();
    inkStroke(2);
    ctx.fillStyle = e.charmed ? '#ffb0d4' : '#9fb44a';
    ctx.beginPath();
    ctx.arc(0, -58, 15, 0, TAU);
    ctx.fill();
    inkStroke(2);
    ctx.beginPath();
    ctx.moveTo(-12, -62);
    ctx.lineTo(-30, -72);
    ctx.lineTo(-11, -54);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -62);
    ctx.lineTo(30, -72);
    ctx.lineTo(11, -54);
    ctx.fill();
    ctx.fillStyle = '#ffe14d';
    ctx.beginPath();
    ctx.arc(-6, -60, 3.6, 0, TAU);
    ctx.arc(6, -60, 3.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-7, -60, 1.7, 0, TAU);
    ctx.arc(5, -60, 1.7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7a5a3a';
    rrect(ctx, -22, -78, 44, 10, 4);
    ctx.fill();
    // shield (front side = left after the flip)
    if (e.block > 0) {
      ctx.save();
      ctx.translate(-24, -38 - (e.swing || 0) * 6);
      const g = ctx.createLinearGradient(-14, -30, 14, 30);
      g.addColorStop(0, '#d9dde6');
      g.addColorStop(1, '#7c8396');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -32);
      ctx.quadraticCurveTo(20, -28, 16, 4);
      ctx.quadraticCurveTo(10, 26, 0, 32);
      ctx.quadraticCurveTo(-10, 26, -16, 4);
      ctx.quadraticCurveTo(-20, -28, 0, -32);
      ctx.fill();
      inkStroke(3);
      ctx.fillStyle = '#c0302a';
      ctx.beginPath();
      ctx.arc(0, -2, 8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < e.block; i++) {
        ctx.beginPath();
        ctx.arc(-8 + i * 8, 20, 2.6, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  },
  yeti(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 6),
      br = still ? 0 : Math.sin(e.t * 3) * 2;
    ctx.scale(-dir, 1);
    ctx.fillStyle = '#cfe2f2';
    for (const s of [-1, 1]) {
      rrect(ctx, s * 14 - 10 + (s < 0 ? walk : -walk) * 4, -26, 20, 26, 8);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(-12, -70, 8, 0, -54, 52);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, e.charmed ? '#ffb0d4' : '#b8d4ea');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -54 + br, 36, 40, 0, 0, TAU);
    ctx.fill();
    inkStroke(3);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 30, -54 + Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a) * 40, -54 + Math.sin(a) * 44);
      ctx.strokeStyle = '#a8c4dc';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = '#7fa6c8';
    ctx.beginPath();
    ctx.ellipse(-4, -72 + br, 20, 15, 0, 0, TAU);
    ctx.fill();
    eyePair(-12, 4, -76 + br, 4.5, -1, '#fff', '#203048');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-14, -64 + br);
    ctx.lineTo(-10, -58 + br);
    ctx.lineTo(-6, -64 + br);
    ctx.moveTo(2, -64 + br);
    ctx.lineTo(6, -58 + br);
    ctx.lineTo(10, -64 + br);
    ctx.fill();
    ctx.save();
    ctx.translate(-30, -66);
    ctx.rotate(-0.4 - (e.swing || 0) * 1.4);
    ctx.fillStyle = '#d8e8f6';
    rrect(ctx, -9, 0, 18, 40, 9);
    ctx.fill();
    inkStroke(2.5);
    ctx.restore();
  },
  imp(e, dir, still) {
    const hop = still ? 0 : Math.abs(Math.sin(e.t * 11)) * 8;
    ctx.translate(0, -hop);
    ctx.scale(-dir, 1);
    ctx.strokeStyle = '#7a1a0a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -18);
    ctx.quadraticCurveTo(30, -10 + Math.sin(e.t * 8) * 6, 28, -32);
    ctx.stroke();
    ctx.fillStyle = '#ffd14a';
    ctx.beginPath();
    ctx.moveTo(28, -32);
    ctx.lineTo(22, -38);
    ctx.lineTo(34, -40);
    ctx.closePath();
    ctx.fill();
    const g = ctx.createRadialGradient(-6, -34, 3, 0, -26, 26);
    g.addColorStop(0, e.charmed ? '#ffd0ea' : '#ffb36b');
    g.addColorStop(1, e.charmed ? '#ff6fae' : '#d8301a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -26, 17, 22, 0, 0, TAU);
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#3a0a06';
    ctx.beginPath();
    ctx.moveTo(-12, -42);
    ctx.lineTo(-16, -58);
    ctx.lineTo(-5, -46);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -42);
    ctx.lineTo(16, -58);
    ctx.lineTo(5, -46);
    ctx.fill();
    eyePair(-6, 6, -30, 4, -1, '#fff36b', '#3a0a06');
    ctx.strokeStyle = '#3a0a06';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -20, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,140,40,.35)';
    ctx.beginPath();
    ctx.arc(0, -26, 30, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    if (!still && Math.random() < 0.3)
      part('fire', e.x + rnd(-10, 10), e.y - 50 - hop, rnd(-10, 10), -60, 0.4, 7, 'orange');
  },
  knight(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 7);
    ctx.scale(-dir, 1);
    ctx.fillStyle = '#5f6677';
    for (const s of [-1, 1]) {
      rrect(ctx, s * 9 - 6 + (s < 0 ? walk : -walk) * 5, -28, 12, 28, 4);
      ctx.fill();
    }
    const g = ctx.createLinearGradient(-20, -80, 20, -28);
    g.addColorStop(0, '#f2f5fa');
    g.addColorStop(1, '#8e96a8');
    ctx.fillStyle = g;
    rrect(ctx, -20, -64, 40, 40, 10);
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = e.charmed ? '#ff6fae' : '#2f4fb8';
    ctx.fillRect(-20, -48, 40, 8);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -76, 16, Math.PI, 0);
    ctx.lineTo(16, -64);
    ctx.lineTo(-16, -64);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#1a1430';
    ctx.fillRect(-12, -76, 24, 4);
    ctx.fillStyle = '#9dfcff';
    ctx.fillRect(-8, -75, 4, 2);
    ctx.fillRect(4, -75, 4, 2);
    ctx.fillStyle = '#e04a4a';
    ctx.beginPath();
    ctx.moveTo(0, -92);
    ctx.quadraticCurveTo(14, -104, 22, -90);
    ctx.quadraticCurveTo(10, -94, 0, -88);
    ctx.fill();
    ctx.save();
    ctx.translate(-22, -48);
    ctx.rotate(-0.3 - (e.swing || 0) * 1.6);
    ctx.fillStyle = '#dfe4ee';
    ctx.fillRect(-3, -46, 6, 46);
    ctx.fillStyle = '#c9a23a';
    ctx.fillRect(-9, -4, 18, 5);
    ctx.restore();
  },
  specter(e, dir, still) {
    const f = Math.sin(e.t * 4) * 5,
      a = 0.55 + 0.25 * Math.sin(e.t * 3);
    ctx.translate(0, -18 + f);
    ctx.globalAlpha *= a;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -20, 4, 0, -10, 46);
    g.addColorStop(0, 'rgba(220,245,255,.9)');
    g.addColorStop(1, 'rgba(120,190,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -14, 46, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = e.charmed ? '#ffd0ea' : '#e6f6ff';
    ctx.beginPath();
    ctx.moveTo(-22, 10);
    ctx.quadraticCurveTo(-26, -44, 0, -44);
    ctx.quadraticCurveTo(26, -44, 22, 10);
    for (let i = 0; i < 4; i++) {
      const x = 22 - (i + 1) * 11;
      ctx.quadraticCurveTo(x + 5, 18 + Math.sin(e.t * 8 + i) * 4, x, 8);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a2a4a';
    ctx.beginPath();
    ctx.ellipse(-8 + dir * 2, -22, 4, 7, 0, 0, TAU);
    ctx.ellipse(8 + dir * 2, -22, 4, 7, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dir * 2, -6, 5, 6, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  },
  dummy(e) {
    ctx.fillStyle = '#6b4220';
    ctx.fillRect(-5, -60, 10, 60);
    ctx.fillRect(-34, -96, 68, 9);
    ctx.fillStyle = '#e6c35a';
    rrect(ctx, -20, -112, 40, 54, 10);
    ctx.fill();
    inkStroke(2.5);
    ctx.beginPath();
    ctx.arc(0, -126, 18, 0, TAU);
    ctx.fill();
    inkStroke(2.5);
    ctx.strokeStyle = '#c0302a';
    ctx.lineWidth = 3;
    for (const r of [14, 8]) {
      ctx.beginPath();
      ctx.arc(0, -86, r, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = '#c0302a';
    ctx.beginPath();
    ctx.arc(0, -86, 3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, -130);
    ctx.lineTo(-3, -125);
    ctx.moveTo(-3, -130);
    ctx.lineTo(-8, -125);
    ctx.moveTo(3, -130);
    ctx.lineTo(8, -125);
    ctx.moveTo(8, -130);
    ctx.lineTo(3, -125);
    ctx.stroke();
  },
  slimeKing(e, dir, still) {
    const B = e.boss || {},
      air = (e.jy || 0) < 0,
      sq = air ? 0.9 : 1 + (still ? 0 : Math.sin(e.t * 5) * 0.05),
      wob = Math.sin(e.t * 9) * 3;
    ctx.scale(sq * (air ? 0.92 : 1.04), (2 - sq) * (air ? 1.1 : 1));
    const g = ctx.createRadialGradient(-30, -90, 10, 0, -60, 100);
    g.addColorStop(0, '#d8ffc8');
    g.addColorStop(0.6, '#5ccf58');
    g.addColorStop(1, '#2a8a34');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-84, 0);
    ctx.quadraticCurveTo(-92 - wob, -120, 0, -124);
    ctx.quadraticCurveTo(92 + wob, -120, 84, 0);
    ctx.closePath();
    ctx.fill();
    inkStroke(4, '#185a20');
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath();
    ctx.ellipse(-36, -96, 16, 9, -0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,90,40,.35)';
    for (const [x, y, r] of [
      [30, -40, 9],
      [-20, -30, 6],
      [50, -80, 6],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    eyePair(-26, 22, -70, 14, dir);
    ctx.strokeStyle = '#14361a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-44, -94);
    ctx.lineTo(-14, -86);
    ctx.moveTo(40, -94);
    ctx.lineTo(10, -86);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -34, 16, Math.PI + 0.3, -0.3);
    ctx.stroke();
    // crown
    ctx.save();
    ctx.translate(0, -122 - (B.ph || 0) * 0);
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
    ctx.arc(0, -14, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#62f0dd';
    ctx.beginPath();
    ctx.arc(-26, -8, 4, 0, TAU);
    ctx.arc(26, -8, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  yetiKing(e, dir, still) {
    const B = e.boss || {},
      br = Math.sin(e.t * 2) * 3,
      sw = e.swing || 0;
    ctx.scale(-dir, 1);
    ctx.fillStyle = '#c8dcef';
    rrect(ctx, -54, -44, 40, 44, 14);
    ctx.fill();
    rrect(ctx, 14, -44, 40, 44, 14);
    ctx.fill();
    const g = ctx.createRadialGradient(-30, -150, 20, 0, -110, 110);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, B.ph ? '#9fc4e8' : '#bcd6ee');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -112 + br, 74, 82, 0, 0, TAU);
    ctx.fill();
    inkStroke(4, '#4a6a8a');
    ctx.strokeStyle = '#a8c4dc';
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 64, -112 + Math.sin(a) * 72);
      ctx.lineTo(Math.cos(a) * 82, -112 + Math.sin(a) * 90);
      ctx.stroke();
    }
    ctx.fillStyle = '#6f96bb';
    ctx.beginPath();
    ctx.ellipse(-8, -150 + br, 42, 32, 0, 0, TAU);
    ctx.fill();
    eyePair(-26, 8, -158 + br, 8, -1, B.ph ? '#ff9a9a' : '#fff', '#102040');
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    for (const x of [-30, -14, 2, 18]) {
      ctx.moveTo(x, -136 + br);
      ctx.lineTo(x + 5, -124 + br);
      ctx.lineTo(x + 10, -136 + br);
    }
    ctx.fill();
    ctx.fillStyle = '#9fe3ff';
    for (const [x, y] of [
      [-50, -190],
      [-20, -205],
      [14, -208],
      [44, -192],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x - 9, y + 12);
      ctx.lineTo(x, y - 16);
      ctx.lineTo(x + 9, y + 12);
      ctx.fill();
    }
    ctx.save();
    ctx.translate(-66, -140);
    ctx.rotate(-0.5 - sw * 2.2);
    ctx.fillStyle = '#e0ecf8';
    rrect(ctx, -16, 0, 32, 84, 16);
    ctx.fill();
    inkStroke(3, '#4a6a8a');
    if (sw > 0.3) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 92, 20, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  },
  dragon(e, dir, still) {
    const B = e.boss || {},
      flap = Math.sin(e.t * 6),
      sw = e.swing || 0,
      mad = B.ph;
    ctx.scale(-dir * 1.25, 1.25);
    ctx.translate(0, -50);
    const body = mad ? ['#ff6a3a', '#9a1a0a'] : ['#ff7a4a', '#b8281a'];
    for (const s of [1, -1]) {
      ctx.save();
      ctx.translate(10, -20);
      ctx.scale(1, s > 0 ? 1 : 0.75);
      ctx.rotate(-0.3 - flap * 0.5 * s);
      ctx.fillStyle = s > 0 ? '#7a1a10' : '#5a120a';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(40, -110);
      ctx.lineTo(70, -60);
      ctx.lineTo(110, -80);
      ctx.lineTo(120, -20);
      ctx.lineTo(150, -30);
      ctx.lineTo(130, 20);
      ctx.closePath();
      ctx.fill();
      inkStroke(3);
      ctx.restore();
    }
    ctx.strokeStyle = body[1];
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(60, 10);
    ctx.quadraticCurveTo(130, 40 + flap * 10, 170, -10);
    ctx.stroke();
    ctx.fillStyle = '#ffd14a';
    ctx.beginPath();
    ctx.moveTo(165, -20);
    ctx.lineTo(195, -24);
    ctx.lineTo(176, 4);
    ctx.fill();
    const g = ctx.createLinearGradient(0, -50, 0, 40);
    g.addColorStop(0, body[0]);
    g.addColorStop(1, body[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(20, 0, 70, 40, 0, 0, TAU);
    ctx.fill();
    inkStroke(3.5, '#3a0806');
    ctx.fillStyle = '#ffd88a';
    ctx.beginPath();
    ctx.ellipse(16, 18, 50, 18, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = body[1];
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.quadraticCurveTo(-60, -40, -80, -46);
    ctx.stroke();
    ctx.save();
    ctx.translate(-96, -52);
    ctx.rotate(-0.1 + sw * 0.3);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 36, 24, 0, 0, TAU);
    ctx.fill();
    inkStroke(3, '#3a0806');
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(-58, 10 + sw * 10);
    ctx.lineTo(-20, 18);
    ctx.fill();
    inkStroke(3, '#3a0806');
    ctx.fillStyle = '#3a0806';
    ctx.beginPath();
    ctx.moveTo(10, -18);
    ctx.lineTo(28, -46);
    ctx.lineTo(22, -14);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.lineTo(0, -48);
    ctx.lineTo(6, -18);
    ctx.fill();
    ctx.fillStyle = mad ? '#ffffff' : '#fff36b';
    ctx.shadowColor = '#ffb000';
    ctx.shadowBlur = glowOn() ? 14 : 0;
    ctx.beginPath();
    ctx.ellipse(-8, -6, 7, 4, -0.3, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000';
    ctx.fillRect(-9, -9, 3, 6);
    if (sw > 0.2 || mad) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,150,40,${0.3 + sw * 0.5})`;
      ctx.beginPath();
      ctx.arc(-58, 12, 18 + sw * 16, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  },
};

/* ----- nouveaux dessins (monde 2 et 3) ----- */
const YPAL = {
  abyss: ['#6a58b8', '#2e1f66', '#140a2e', '#8a78d0', '#3a2a7a', '#07021a'],
  snow: ['#ffffff', '#b8d4ea', '#7fa6c8', '#cfe2f2', '#a8c4dc', '#203048'],
  fire: ['#ffe0a0', '#ff7a2a', '#8a2a10', '#c8541a', '#ffb347', '#2a0800'],
};
Object.assign(DRAW2, {
  flameWall(e, dir, still) {
    const t = e.t,
      H = 150;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -H / 2, 10, 0, -H / 2, 110);
    g.addColorStop(0, 'rgba(255,170,60,.55)');
    g.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -H / 2, 110, 0, TAU);
    ctx.fill();
    for (let layer = 0; layer < 3; layer++) {
      const col = ['rgba(200,40,10,.9)', 'rgba(255,120,30,.9)', 'rgba(255,230,120,.95)'][layer],
        wd = 38 - layer * 11;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-wd, 0);
      for (let i = 0; i <= 10; i++) {
        const f = i / 10,
          y = -H * f * (1 - layer * 0.12),
          x = -wd * (1 - f * 0.6) + Math.sin(t * 9 + f * 8 + layer) * 8 * f;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(Math.sin(t * 7 + layer) * 6, -H * (1 - layer * 0.12) - 20);
      for (let i = 10; i >= 0; i--) {
        const f = i / 10,
          y = -H * f * (1 - layer * 0.12),
          x = wd * (1 - f * 0.6) + Math.sin(t * 8 + f * 7 + layer * 2) * 8 * f;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#3a0a06';
    ctx.beginPath();
    ctx.ellipse(-8, -70, 5, 8, 0, 0, TAU);
    ctx.ellipse(10, -70, 5, 8, 0, 0, TAU);
    ctx.fill();
    if (!still && Math.random() < 0.6)
      part('fire', e.x + rnd(-30, 30), e.y - rnd(20, 140), rnd(-20, 20), -90, 0.5, 9, 'orange');
  },
  yeti(e, dir, still) {
    const P = YPAL[(EK[e.kind] || {}).pal || 'snow'],
      fire = P === YPAL.fire,
      walk = still ? 0 : Math.sin(e.t * 6),
      br = still ? 0 : Math.sin(e.t * 3) * 2,
      sw = e.swing || 0;
    ctx.scale(-dir, 1);
    // legs and big feet
    for (const s of [-1, 1]) {
      const o = (s < 0 ? walk : -walk) * 5;
      ctx.fillStyle = P[3];
      rrect(ctx, s * 15 - 11 + o, -30, 22, 30, 9);
      ctx.fill();
      ctx.fillStyle = P[2];
      rrect(ctx, s * 15 - 14 + o, -8, 28, 10, 5);
      ctx.fill();
    }
    // shaggy body: rings of fur tufts
    const g = ctx.createRadialGradient(-14, -76, 6, 0, -56, 56);
    g.addColorStop(0, P[0]);
    g.addColorStop(1, e.charmed ? '#ffb0d4' : P[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * TAU,
        r = (i % 2 ? 40 : 46) + Math.sin(e.t * 4 + i) * (still ? 0 : 1);
      ctx.lineTo(Math.cos(a) * r * 0.9, -56 + br + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    inkStroke(3);
    ctx.strokeStyle = P[4];
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const x = -22 + i * 7,
        y = -40 + (i % 2) * 8 + br;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 3, y + 10);
      ctx.stroke();
    }
    // face patch, horns, brow
    ctx.fillStyle = P[2];
    ctx.beginPath();
    ctx.ellipse(-6, -74 + br, 22, 17, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = fire ? '#3a1408' : '#e8dcc0';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-6 + s * 18, -92 + br);
      ctx.quadraticCurveTo(-6 + s * 34, -104 + br, -6 + s * 30, -118 + br);
      ctx.quadraticCurveTo(-6 + s * 26, -102 + br, -6 + s * 12, -94 + br);
      ctx.fill();
      inkStroke(2);
    }
    ctx.fillStyle = P[1];
    ctx.beginPath();
    ctx.ellipse(-6, -86 + br, 24, 6, 0, Math.PI, 0);
    ctx.fill();
    eyePair(-15, 3, -78 + br, 4.5, -1, fire ? '#fff36b' : '#fff', P[5]);
    ctx.fillStyle = '#1a0a10';
    ctx.beginPath();
    ctx.ellipse(-6, -64 + br, 10, 5 + sw * 4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff';
    for (const x of [-13, 1]) {
      ctx.beginPath();
      ctx.moveTo(x, -67 + br);
      ctx.lineTo(x + 3, -58 + br);
      ctx.lineTo(x + 6, -67 + br);
      ctx.fill();
    }
    // the arm that throws, with a big hand
    ctx.save();
    ctx.translate(-34, -70);
    ctx.rotate(-0.4 - sw * 1.4);
    ctx.fillStyle = P[3];
    rrect(ctx, -10, 0, 20, 42, 10);
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = P[2];
    ctx.beginPath();
    ctx.arc(0, 44, 11, 0, TAU);
    ctx.fill();
    inkStroke(2);
    ctx.restore();
    ctx.save();
    ctx.translate(32, -66);
    ctx.rotate(0.3);
    ctx.fillStyle = P[3];
    rrect(ctx, -9, 0, 18, 36, 9);
    ctx.fill();
    inkStroke(2.5);
    ctx.restore();
    if (fire) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,120,30,.28)';
      ctx.beginPath();
      ctx.arc(0, -60, 54, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      if (!still && Math.random() < 0.35)
        part('fire', e.x + rnd(-30, 30), e.y - rnd(60, 110), rnd(-10, 10), -80, 0.45, 9, 'orange');
    } else if (!still && Math.random() < 0.08)
      part('snow', e.x + rnd(-10, 10), e.y - 70, rnd(-20, 20), rnd(-20, 10), 1.2, 3, '#fff');
  },
  knight(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 7),
      sw = e.swing || 0;
    ctx.scale(-dir, 1);
    const steel = ctx.createLinearGradient(-22, -96, 22, -20);
    steel.addColorStop(0, '#ffffff');
    steel.addColorStop(0.5, '#c4cbd8');
    steel.addColorStop(1, '#7a8296');
    // cape
    ctx.fillStyle = e.charmed ? '#ff6fae' : '#2a3f8a';
    ctx.beginPath();
    ctx.moveTo(14, -70);
    ctx.quadraticCurveTo(30, -36, 22 + walk * 3, -6);
    ctx.lineTo(6, -10);
    ctx.closePath();
    ctx.fill();
    // legs with greaves
    for (const s of [-1, 1]) {
      const o = (s < 0 ? walk : -walk) * 5;
      ctx.fillStyle = '#5f6677';
      rrect(ctx, s * 9 - 6 + o, -30, 12, 30, 4);
      ctx.fill();
      ctx.fillStyle = steel;
      rrect(ctx, s * 9 - 7 + o, -22, 14, 14, 3);
      ctx.fill();
      inkStroke(1.5);
    }
    // breastplate and pauldrons
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.moveTo(-20, -66);
    ctx.lineTo(20, -66);
    ctx.lineTo(16, -28);
    ctx.lineTo(-16, -28);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    ctx.strokeStyle = 'rgba(60,70,90,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(0, -30);
    ctx.moveTo(-14, -46);
    ctx.quadraticCurveTo(0, -40, 14, -46);
    ctx.stroke();
    ctx.fillStyle = e.charmed ? '#ff6fae' : '#c9a23a';
    ctx.beginPath();
    ctx.moveTo(-5, -58);
    ctx.lineTo(0, -52);
    ctx.lineTo(5, -58);
    ctx.lineTo(0, -64);
    ctx.closePath();
    ctx.fill();
    for (const s of [-1, 1]) {
      ctx.fillStyle = steel;
      ctx.beginPath();
      ctx.ellipse(s * 20, -64, 12, 9, s * 0.3, 0, TAU);
      ctx.fill();
      inkStroke(2);
    }
    // helm with plume and glowing visor
    ctx.fillStyle = steel;
    ctx.beginPath();
    ctx.arc(0, -80, 17, Math.PI, 0);
    ctx.lineTo(17, -66);
    ctx.lineTo(-17, -66);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#14102e';
    ctx.fillRect(-14, -80, 28, 5);
    ctx.fillStyle = '#9dfcff';
    ctx.shadowColor = '#9dfcff';
    ctx.shadowBlur = glowOn() ? 8 : 0;
    ctx.fillRect(-10, -79, 5, 2);
    ctx.fillRect(4, -79, 5, 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#e04a4a';
    ctx.beginPath();
    ctx.moveTo(0, -96);
    ctx.quadraticCurveTo(18, -112 + Math.sin(e.t * 5) * 3, 30, -94);
    ctx.quadraticCurveTo(14, -100, 0, -92);
    ctx.fill();
    // kite shield in front
    ctx.save();
    ctx.translate(-20, -52);
    ctx.fillStyle = '#2f4fb8';
    ctx.beginPath();
    ctx.moveTo(-12, -16);
    ctx.lineTo(12, -16);
    ctx.lineTo(12, 4);
    ctx.quadraticCurveTo(0, 22, -12, 4);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#ffd76e';
    ctx.fillRect(-2, -12, 4, 22);
    ctx.fillRect(-8, -6, 16, 4);
    ctx.restore();
    // sword
    ctx.save();
    ctx.translate(20, -50);
    ctx.rotate(-0.4 - sw * 1.8);
    ctx.fillStyle = '#eef2fa';
    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.lineTo(-3, -46);
    ctx.lineTo(0, -54);
    ctx.lineTo(3, -46);
    ctx.lineTo(3, 0);
    ctx.fill();
    inkStroke(1.5);
    ctx.fillStyle = '#c9a23a';
    ctx.fillRect(-10, -2, 20, 5);
    ctx.fillRect(-2, 3, 4, 10);
    ctx.restore();
  },
  paladin(e, dir, still) {
    // guard bar (blue) above the paladin
    if (e.gmax) {
      const w = 74,
        k = e.gBroken ? Math.min(1, 1 - (e.gBroken - G.time) / 3.5) : e.guard / e.gmax;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      ctx.fillRect(-w / 2, -e.h - 30, w, 9);
      ctx.fillStyle = e.gBroken ? '#ffd76e' : '#7ac8ff';
      ctx.fillRect(-w / 2 + 1, -e.h - 29, (w - 2) * k, 7);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1;
      ctx.strokeRect(-w / 2, -e.h - 30, w, 9);
      ctx.font = '900 12px Nunito';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText(e.gBroken ? 'SONNÉ' : 'GARDE', 0, -e.h - 34);
    }
    const walk = still ? 0 : Math.sin(e.t * 6),
      sw = e.swing || 0,
      broken = !!e.gBroken;
    ctx.scale(-dir * 1.12, 1.12);
    const gold = ctx.createLinearGradient(-26, -100, 26, -20);
    gold.addColorStop(0, '#fff6d0');
    gold.addColorStop(0.5, '#e8c45a');
    gold.addColorStop(1, '#8a6a1a');
    ctx.fillStyle = '#7a1a2a';
    ctx.beginPath();
    ctx.moveTo(16, -72);
    ctx.quadraticCurveTo(36, -36, 28 + walk * 3, -4);
    ctx.lineTo(4, -8);
    ctx.closePath();
    ctx.fill();
    for (const s of [-1, 1]) {
      const o = (s < 0 ? walk : -walk) * 5;
      ctx.fillStyle = '#5a5f70';
      rrect(ctx, s * 10 - 7 + o, -32, 14, 32, 4);
      ctx.fill();
      ctx.fillStyle = gold;
      rrect(ctx, s * 10 - 8 + o, -22, 16, 14, 3);
      ctx.fill();
      inkStroke(1.5);
    }
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-23, -70);
    ctx.lineTo(23, -70);
    ctx.lineTo(18, -30);
    ctx.lineTo(-18, -30);
    ctx.closePath();
    ctx.fill();
    inkStroke(3);
    for (const s of [-1, 1]) {
      ctx.fillStyle = gold;
      ctx.beginPath();
      ctx.ellipse(s * 23, -68, 15, 11, s * 0.3, 0, TAU);
      ctx.fill();
      inkStroke(2);
      ctx.fillStyle = '#fff6d0';
      ctx.beginPath();
      ctx.arc(s * 23, -70, 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(0, -86, 18, Math.PI, 0);
    ctx.lineTo(18, -70);
    ctx.lineTo(-18, -70);
    ctx.closePath();
    ctx.fill();
    inkStroke(3);
    ctx.fillStyle = '#14102e';
    ctx.fillRect(-15, -86, 30, 6);
    ctx.fillStyle = broken ? '#ffd76e' : '#ff5a5a';
    ctx.fillRect(-11, -85, 6, 3);
    ctx.fillRect(5, -85, 6, 3);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(-8 + i * 4, -108 - Math.sin(i) * 3, 3, 10, -0.4 + i * 0.2, 0, TAU);
      ctx.fill();
    }
    // the big tower shield: it cracks as the guard goes down
    ctx.save();
    ctx.translate(-26, -52 + (broken ? 18 : 0));
    ctx.rotate(broken ? -0.9 : 0);
    const sg = ctx.createLinearGradient(-18, -30, 18, 30);
    sg.addColorStop(0, '#dfe8ff');
    sg.addColorStop(1, '#6a7ab8');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-17, -30);
    ctx.lineTo(17, -30);
    ctx.lineTo(17, 14);
    ctx.quadraticCurveTo(0, 36, -17, 14);
    ctx.closePath();
    ctx.fill();
    inkStroke(3);
    ctx.fillStyle = '#e8c45a';
    ctx.beginPath();
    ctx.arc(0, -4, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7a1a2a';
    ctx.font = '900 12px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✦', 0, -3);
    const cr = e.gmax ? 1 - e.guard / e.gmax : 0;
    if (cr > 0.2) {
      ctx.strokeStyle = '#2a2a40';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -28);
      ctx.lineTo(-2, -12);
      ctx.lineTo(-9, 0);
      if (cr > 0.55) {
        ctx.moveTo(8, -26);
        ctx.lineTo(4, -6);
        ctx.lineTo(12, 10);
      }
      ctx.stroke();
    }
    if (e.gHit > 0) {
      e.gHit -= 1 / 60;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(180,220,255,.6)';
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    ctx.save();
    ctx.translate(22, -52);
    ctx.rotate(-0.5 - sw * 1.8);
    ctx.fillStyle = '#eef2fa';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-4, -58);
    ctx.lineTo(0, -68);
    ctx.lineTo(4, -58);
    ctx.lineTo(4, 0);
    ctx.fill();
    inkStroke(1.5);
    ctx.fillStyle = '#e8c45a';
    ctx.fillRect(-12, -2, 24, 6);
    ctx.restore();
    if (broken)
      for (let i = 0; i < 3; i++) {
        const a = G.time * 4 + i * 2.1;
        ctx.fillStyle = '#ffd76e';
        ctx.font = '14px sans-serif';
        ctx.fillText('★', Math.cos(a) * 18, -112 + Math.sin(a) * 5);
      }
  },
  specter(e, dir, still) {
    const f = Math.sin(e.t * 4) * 5,
      a = 0.6 + 0.25 * Math.sin(e.t * 3);
    ctx.translate(0, -18 + f);
    // ghost chains and a lantern
    ctx.strokeStyle = 'rgba(160,180,210,.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(-20 + i * 2, 4 + i * 6, 3, 2, 0.6, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha *= a;
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -20, 4, 0, -10, 50);
    g.addColorStop(0, 'rgba(200,240,255,.8)');
    g.addColorStop(1, 'rgba(80,150,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -14, 50, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // hooded wraith with a tattered robe
    const rg = ctx.createLinearGradient(0, -52, 0, 16);
    rg.addColorStop(0, e.charmed ? '#ffd0ea' : '#e6f6ff');
    rg.addColorStop(1, 'rgba(150,200,255,.3)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-24, 12);
    ctx.quadraticCurveTo(-30, -40, -6, -54);
    ctx.quadraticCurveTo(14, -60, 24, -40);
    ctx.quadraticCurveTo(30, -10, 24, 12);
    for (let i = 0; i < 5; i++) {
      const x = 24 - (i + 1) * 9.6;
      ctx.lineTo(x + 5, 22 + Math.sin(e.t * 8 + i) * 5);
      ctx.lineTo(x, 10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0a1028';
    ctx.beginPath();
    ctx.ellipse(dir * 3, -30, 13, 15, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7af0ff';
    ctx.shadowColor = '#7af0ff';
    ctx.shadowBlur = glowOn() ? 12 : 0;
    ctx.beginPath();
    ctx.ellipse(-4 + dir * 3, -32, 3, 4, 0, 0, TAU);
    ctx.ellipse(6 + dir * 3, -32, 3, 4, 0, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    // bony hand holding a lantern
    ctx.save();
    ctx.translate(-24 * dir, -10);
    ctx.strokeStyle = '#dfe8f4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.fillStyle = '#3a4258';
    ctx.fillRect(-7, 8, 14, 16);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(140,255,230,${0.6 + 0.3 * Math.sin(e.t * 9)})`;
    ctx.beginPath();
    ctx.arc(0, 16, 6, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  },
  imp(e, dir, still) {
    const hop = still ? 0 : Math.abs(Math.sin(e.t * 11)) * 8,
      flap = Math.sin(e.t * 18);
    ctx.translate(0, -hop);
    ctx.scale(-dir, 1);
    // bat wings
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 10, -34);
      ctx.scale(s, 1);
      ctx.rotate(-0.3 - flap * 0.25);
      ctx.fillStyle = '#7a1a10';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(26, -18);
      ctx.lineTo(22, -4);
      ctx.lineTo(30, 2);
      ctx.lineTo(18, 6);
      ctx.lineTo(20, 14);
      ctx.closePath();
      ctx.fill();
      inkStroke(1.5);
      ctx.restore();
    }
    // tail and pitchfork
    ctx.strokeStyle = '#7a1a0a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.quadraticCurveTo(30, -6 + Math.sin(e.t * 8) * 6, 26, -30);
    ctx.stroke();
    ctx.fillStyle = '#ffd14a';
    ctx.beginPath();
    ctx.moveTo(26, -30);
    ctx.lineTo(20, -36);
    ctx.lineTo(32, -38);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.translate(-16, -26);
    ctx.rotate(-0.2 - (e.swing || 0) * 1.2);
    ctx.strokeStyle = '#3a2a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.strokeStyle = '#ffd14a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, -42);
    ctx.lineTo(-7, -32);
    ctx.lineTo(7, -32);
    ctx.lineTo(7, -42);
    ctx.moveTo(0, -44);
    ctx.lineTo(0, -32);
    ctx.stroke();
    ctx.restore();
    const g = ctx.createRadialGradient(-6, -34, 3, 0, -26, 26);
    g.addColorStop(0, e.charmed ? '#ffd0ea' : '#ffb36b');
    g.addColorStop(1, e.charmed ? '#ff6fae' : '#c8201a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -26, 17, 22, 0, 0, TAU);
    ctx.fill();
    inkStroke(2.5);
    ctx.fillStyle = '#ffd88a';
    ctx.beginPath();
    ctx.ellipse(0, -18, 9, 10, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a0a06';
    ctx.beginPath();
    ctx.moveTo(-12, -42);
    ctx.quadraticCurveTo(-22, -54, -14, -62);
    ctx.lineTo(-6, -46);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -42);
    ctx.quadraticCurveTo(22, -54, 14, -62);
    ctx.lineTo(6, -46);
    ctx.fill();
    eyePair(-6, 6, -32, 4.2, -1, '#fff36b', '#3a0a06');
    ctx.fillStyle = '#3a0a06';
    ctx.beginPath();
    ctx.arc(0, -22, 6, 0.1, Math.PI - 0.1);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-4, -21);
    ctx.lineTo(-2, -17);
    ctx.lineTo(0, -21);
    ctx.moveTo(1, -21);
    ctx.lineTo(3, -17);
    ctx.lineTo(5, -21);
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(255,140,40,.3)';
    ctx.beginPath();
    ctx.arc(0, -26, 32, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    if (!still && Math.random() < 0.3)
      part('fire', e.x + rnd(-10, 10), e.y - 50 - hop, rnd(-10, 10), -60, 0.4, 7, 'orange');
  },
  shaman(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 6),
      sw = e.swing || 0,
      gl = e.glow || 0;
    ctx.scale(-dir, 1);
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#5a8a3a';
      rrect(ctx, s * 8 - 5 + (s < 0 ? walk : -walk) * 4, -22, 10, 22, 4);
      ctx.fill();
    }
    ctx.fillStyle = '#6a4a2a';
    ctx.beginPath();
    ctx.moveTo(-18, -20);
    ctx.lineTo(18, -20);
    ctx.lineTo(14, -52);
    ctx.lineTo(-14, -52);
    ctx.closePath();
    ctx.fill();
    inkStroke(2);
    ctx.fillStyle = '#c9a23a';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-12 + i * 6, -22, 2.5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#8fc45a';
    ctx.beginPath();
    ctx.ellipse(0, -60, 16, 14, 0, 0, TAU);
    ctx.fill();
    inkStroke(2.5);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 12, -62);
      ctx.lineTo(s * 28, -70);
      ctx.lineTo(s * 14, -54);
      ctx.fill();
    }
    eyePair(-6, 5, -62, 3.5, -1, '#fff36b', '#1a2a0a');
    // bone mask and feathers
    ctx.fillStyle = '#f0e6d0';
    ctx.beginPath();
    ctx.moveTo(-14, -70);
    ctx.quadraticCurveTo(0, -84, 14, -70);
    ctx.lineTo(10, -66);
    ctx.lineTo(-10, -66);
    ctx.closePath();
    ctx.fill();
    inkStroke(1.5);
    for (const [x, c] of [
      [-8, '#e8453c'],
      [0, '#ffd76e'],
      [8, '#3aa8e8'],
    ]) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(x, -88, 3, 10, x * 0.03, 0, TAU);
      ctx.fill();
    }
    // staff with a glowing green skull
    ctx.save();
    ctx.translate(-20, -40);
    ctx.rotate(-0.15 - sw * 0.5);
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.lineTo(0, -40);
    ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(140,255,120,${0.35 + gl * 0.5 + 0.15 * Math.sin(G.time * 6)})`;
    ctx.beginPath();
    ctx.arc(0, -46, 14 + gl * 8, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#f0e6d0';
    ctx.beginPath();
    ctx.arc(0, -46, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a5a1a';
    ctx.fillRect(-4, -48, 3, 3);
    ctx.fillRect(1, -48, 3, 3);
    ctx.restore();
  },
  totem(e, dir, still) {
    const gl = e.glow || 0,
      bob = Math.sin(e.t * 2) * 2,
      walk = still ? 0 : Math.sin(e.t * 5);
    // it hops along on a stone base
    ctx.translate(0, -Math.abs(walk) * 4);
    ctx.fillStyle = '#5a5560';
    rrect(ctx, -24, -14, 48, 14, 5);
    ctx.fill();
    inkStroke(2);
    const cols = ['#3a7a8a', '#2a5a6a', '#4a8a9a'];
    for (let i = 0; i < 3; i++) {
      const y = -14 - (i + 1) * 26;
      ctx.fillStyle = cols[i];
      rrect(ctx, -18, y, 36, 26, 6);
      ctx.fill();
      inkStroke(2);
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(-12, y + 7, 8, 5);
      ctx.fillRect(4, y + 7, 8, 5);
      ctx.fillStyle = i === 1 ? '#c0392b' : '#ffd76e';
      ctx.beginPath();
      ctx.ellipse(0, y + 19, 7, 3 + (i === 1 ? 2 : 0), 0, 0, TAU);
      ctx.fill();
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#62f0dd';
      ctx.beginPath();
      ctx.moveTo(s * 18, -70);
      ctx.lineTo(s * 34, -80 + bob);
      ctx.lineTo(s * 18, -60);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(98,240,221,${0.25 + gl * 0.6 + 0.1 * Math.sin(G.time * 5)})`;
    ctx.beginPath();
    ctx.arc(0, -104 + bob, 12 + gl * 10, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#9ffff0';
    ctx.beginPath();
    ctx.moveTo(0, -116 + bob);
    ctx.lineTo(7, -104 + bob);
    ctx.lineTo(0, -92 + bob);
    ctx.lineTo(-7, -104 + bob);
    ctx.closePath();
    ctx.fill();
  },
  yetiKing(e, dir, still) {
    const B = e.boss || {},
      br = Math.sin(e.t * 2) * 3,
      sw = e.swing || 0,
      mad = B.ph,
      roll = B.roll > 0;
    ctx.scale(-dir, 1);
    if (roll) {
      // curled into a giant snowball
      ctx.save();
      ctx.translate(0, -90);
      ctx.rotate(-G.time * 8);
      const g = ctx.createRadialGradient(-20, -20, 10, 0, 0, 90);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#9fc4e8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, TAU);
      ctx.fill();
      inkStroke(4, '#4a6a8a');
      ctx.strokeStyle = '#a8c4dc';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 60, i * 0.8, i * 0.8 + 0.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#9fe3ff';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 84, Math.sin(a) * 84);
        ctx.lineTo(Math.cos(a + 0.12) * 106, Math.sin(a + 0.12) * 106);
        ctx.lineTo(Math.cos(a + 0.24) * 84, Math.sin(a + 0.24) * 84);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#bcd2e8';
      rrect(ctx, s * 34 - 22, -48, 44, 48, 16);
      ctx.fill();
      inkStroke(3, '#4a6a8a');
      ctx.fillStyle = '#7f9ec0';
      rrect(ctx, s * 34 - 26, -14, 52, 14, 7);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(-30, -160, 20, 0, -110, 120);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, mad ? '#8fb4dc' : '#bcd6ee');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        r = i % 2 ? 78 : 86;
      ctx.lineTo(Math.cos(a) * r * 0.92, -112 + br + Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    inkStroke(4, '#4a6a8a');
    // ice armour plates on the chest
    ctx.fillStyle = 'rgba(159,227,255,.8)';
    for (const [x, y, r] of [
      [-30, -90, 0.3],
      [0, -80, 0],
      [30, -90, -0.3],
    ]) {
      ctx.save();
      ctx.translate(x, y + br);
      ctx.rotate(r);
      ctx.beginPath();
      ctx.moveTo(-14, -16);
      ctx.lineTo(14, -16);
      ctx.lineTo(10, 14);
      ctx.lineTo(-10, 14);
      ctx.closePath();
      ctx.fill();
      inkStroke(2, '#4a8ab8');
      ctx.restore();
    }
    // glowing rune on the belly
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(120,220,255,${0.4 + 0.3 * Math.sin(G.time * 4)})`;
    ctx.font = '900 30px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ᛉ', 0, -60 + br);
    ctx.globalCompositeOperation = 'source-over';
    // head: blue face, beard of icicles, crown
    ctx.fillStyle = '#6f96bb';
    ctx.beginPath();
    ctx.ellipse(-8, -160 + br, 44, 34, 0, 0, TAU);
    ctx.fill();
    inkStroke(3, '#4a6a8a');
    eyePair(-26, 8, -166 + br, 8, -1, mad ? '#ff6a6a' : '#fff', '#102040');
    ctx.fillStyle = '#26405a';
    ctx.beginPath();
    for (const s of [-1, 1]) {
      ctx.moveTo(-8 + s * 8, -178 + br);
      ctx.lineTo(-8 + s * 32, -186 + br - (mad ? 6 : 0));
      ctx.lineTo(-8 + s * 30, -178 + br);
    }
    ctx.fill();
    ctx.fillStyle = '#1a0a10';
    ctx.beginPath();
    ctx.ellipse(-8, -144 + br, 18, 7 + sw * 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#d8f4ff';
    for (let i = 0; i < 7; i++) {
      const x = -32 + i * 8;
      ctx.beginPath();
      ctx.moveTo(x, -134 + br);
      ctx.lineTo(x + 4, -118 + br + (i % 2) * 8);
      ctx.lineTo(x + 8, -134 + br);
      ctx.fill();
    }
    ctx.fillStyle = '#9fe3ff';
    for (const [x, y, h] of [
      [-52, -196, 30],
      [-26, -208, 38],
      [4, -212, 42],
      [32, -200, 32],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x - 9, y + 12);
      ctx.lineTo(x, y + 12 - h);
      ctx.lineTo(x + 9, y + 12);
      ctx.fill();
      inkStroke(1.5, '#4a8ab8');
    }
    // huge arm with an ice club
    ctx.save();
    ctx.translate(-70, -140);
    ctx.rotate(-0.5 - sw * 2.2);
    ctx.fillStyle = '#e0ecf8';
    rrect(ctx, -17, 0, 34, 86, 17);
    ctx.fill();
    inkStroke(3, '#4a6a8a');
    ctx.fillStyle = '#9fe3ff';
    ctx.beginPath();
    ctx.moveTo(-20, 80);
    ctx.lineTo(-26, 130);
    ctx.lineTo(0, 150);
    ctx.lineTo(26, 130);
    ctx.lineTo(20, 80);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5, '#4a8ab8');
    ctx.restore();
    ctx.save();
    ctx.translate(62, -136);
    ctx.rotate(0.4);
    ctx.fillStyle = '#e0ecf8';
    rrect(ctx, -15, 0, 30, 76, 15);
    ctx.fill();
    inkStroke(3, '#4a6a8a');
    ctx.restore();
    if (!still && Math.random() < 0.15)
      part('snow', e.x + rnd(-60, 60), e.y - 200, rnd(-20, 20), rnd(10, 40), 1.5, 3, '#fff');
  },
  dragon(e, dir, still) {
    const B = e.boss || {},
      flap = Math.sin(e.t * 6),
      sw = e.swing || 0,
      mad = B.ph,
      ch = B.charge > 0 ? 1 - B.charge / 1.3 : 0;
    ctx.scale(-dir * 1.3, 1.3);
    ctx.translate(0, -50);
    const body = mad ? ['#ff6a3a', '#8a120a', '#ffb070'] : ['#ff7a4a', '#a8201a', '#ffc890'];
    // wings with bones and veins
    for (const s of [1, -1]) {
      ctx.save();
      ctx.translate(14, -24);
      ctx.scale(1, s > 0 ? 1 : 0.72);
      ctx.rotate(-0.3 - flap * 0.55 * s);
      const wg = ctx.createLinearGradient(0, 0, 150, -80);
      wg.addColorStop(0, s > 0 ? '#8a1a10' : '#5a120a');
      wg.addColorStop(1, s > 0 ? '#e0482c' : '#8a1a10');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(44, -116);
      ctx.quadraticCurveTo(60, -80, 76, -66);
      ctx.lineTo(112, -88);
      ctx.quadraticCurveTo(116, -50, 128, -26);
      ctx.lineTo(160, -34);
      ctx.quadraticCurveTo(120, 0, 60, 20);
      ctx.closePath();
      ctx.fill();
      inkStroke(3, '#3a0806');
      ctx.strokeStyle = 'rgba(60,8,6,.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(44, -116);
      ctx.moveTo(10, -4);
      ctx.lineTo(112, -88);
      ctx.moveTo(16, 0);
      ctx.lineTo(160, -34);
      ctx.stroke();
      ctx.restore();
    }
    // tail with spikes
    ctx.strokeStyle = body[1];
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(60, 10);
    ctx.quadraticCurveTo(130, 44 + flap * 10, 180, -8);
    ctx.stroke();
    ctx.fillStyle = '#3a0806';
    for (let i = 0; i < 5; i++) {
      const t = 0.2 + i * 0.16,
        x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 130 + t * t * 180,
        y = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * (44 + flap * 10) + t * t * -8;
      ctx.beginPath();
      ctx.moveTo(x - 6, y - 8);
      ctx.lineTo(x, y - 22);
      ctx.lineTo(x + 6, y - 8);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd14a';
    ctx.beginPath();
    ctx.moveTo(176, -20);
    ctx.lineTo(204, -26);
    ctx.lineTo(186, 6);
    ctx.fill();
    inkStroke(2, '#3a0806');
    // legs with claws
    for (const x of [-10, 44]) {
      ctx.fillStyle = body[1];
      rrect(ctx, x - 10, 20, 20, 30, 8);
      ctx.fill();
      inkStroke(2, '#3a0806');
      ctx.fillStyle = '#f0e6d0';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(x - 9 + i * 7, 48);
        ctx.lineTo(x - 7 + i * 7, 56);
        ctx.lineTo(x - 5 + i * 7, 48);
        ctx.fill();
      }
    }
    // body, belly plates, back spines
    const g = ctx.createLinearGradient(0, -50, 0, 40);
    g.addColorStop(0, body[0]);
    g.addColorStop(1, body[1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(20, 0, 74, 42, 0, 0, TAU);
    ctx.fill();
    inkStroke(3.5, '#3a0806');
    ctx.fillStyle = body[2];
    ctx.beginPath();
    ctx.ellipse(14, 18, 54, 19, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,60,20,.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(-28 + i * 16, 6);
      ctx.quadraticCurveTo(-22 + i * 16, 22, -28 + i * 16, 36);
      ctx.stroke();
    }
    ctx.fillStyle = '#3a0806';
    for (let i = 0; i < 6; i++) {
      const x = -30 + i * 20;
      ctx.beginPath();
      ctx.moveTo(x - 7, -36 + Math.abs(i - 2.5) * 2);
      ctx.lineTo(x, -54 + Math.abs(i - 2.5) * 3);
      ctx.lineTo(x + 7, -36 + Math.abs(i - 2.5) * 2);
      ctx.fill();
    }
    // neck and head
    ctx.strokeStyle = body[1];
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(-30, -10);
    ctx.quadraticCurveTo(-62, -42, -84, -48);
    ctx.stroke();
    ctx.save();
    ctx.translate(-100, -54);
    ctx.rotate(-0.1 + sw * 0.3 + ch * 0.2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, 38, 26, 0, 0, TAU);
    ctx.fill();
    inkStroke(3, '#3a0806');
    // jaw opens when breathing fire
    const jaw = sw * 0.5 + ch * 0.6;
    ctx.save();
    ctx.rotate(jaw * 0.5);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-20, 6);
    ctx.lineTo(-62, 12);
    ctx.lineTo(-20, 22);
    ctx.fill();
    inkStroke(3, '#3a0806');
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-26 - i * 9, 11);
      ctx.lineTo(-29 - i * 9, 5);
      ctx.lineTo(-32 - i * 9, 11);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-20, 4);
    ctx.lineTo(-62, 4);
    ctx.lineTo(-24, -12);
    ctx.fill();
    inkStroke(3, '#3a0806');
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-26 - i * 9, 3);
      ctx.lineTo(-29 - i * 9, 9);
      ctx.lineTo(-32 - i * 9, 3);
      ctx.fill();
    }
    // horns, nostril smoke, eye
    ctx.fillStyle = '#f0e6d0';
    ctx.beginPath();
    ctx.moveTo(10, -18);
    ctx.quadraticCurveTo(32, -36, 40, -58);
    ctx.quadraticCurveTo(26, -38, 20, -14);
    ctx.fill();
    inkStroke(2, '#3a0806');
    ctx.beginPath();
    ctx.moveTo(-6, -22);
    ctx.quadraticCurveTo(4, -42, 4, -58);
    ctx.quadraticCurveTo(-4, -40, 4, -20);
    ctx.fill();
    inkStroke(2, '#3a0806');
    ctx.fillStyle = mad ? '#ffffff' : '#fff36b';
    ctx.shadowColor = '#ffb000';
    ctx.shadowBlur = glowOn() ? 14 : 0;
    ctx.beginPath();
    ctx.ellipse(-8, -6, 8, 4.5, -0.3, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000';
    ctx.fillRect(-9, -10, 3, 8);
    if (!still && Math.random() < 0.2)
      part(
        'smoke',
        e.x + (dir > 0 ? 1 : -1) * 150 * 1.3,
        e.y - 120,
        rnd(-20, 20),
        -40,
        0.8,
        8,
        'rgba(80,70,70,.5)'
      );
    // charging glow in the throat
    if (sw > 0.2 || ch > 0 || mad) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,${(150 - ch * 60) | 0},40,${0.3 + sw * 0.5 + ch * 0.5})`;
      ctx.beginPath();
      ctx.arc(-60, 12, 18 + sw * 16 + ch * 30, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    if (B.swoop > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,215,110,.25)';
      ctx.beginPath();
      ctx.ellipse(20, 0, 110, 60, 0, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  },
});

/* ----- v3.2.1 : nouveaux Yéti, Grand Yéti et Dragon ----- */
// shaggy outline: a blob edged with fur tufts
function furBlob(cx, cy, rx, ry, n, tuft, t) {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      r = 1 + (i % 2 ? tuft : -tuft * 0.3) + Math.sin(a * 3 + t) * 0.02;
    ctx.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r);
  }
  ctx.closePath();
}
// a hunched snow ape: long arms on the ground, small head sunk in the shoulders, curled horns
function drawYetiShape(P, o) {
  const { t, walk, sw, king, mad, hit } = o,
    br = Math.sin(t * 2.4) * 1.5,
    step = Math.abs(walk) * 3;
  const fur = ctx.createLinearGradient(0, -100, 0, 0);
  fur.addColorStop(0, P[0]);
  fur.addColorStop(1, P[1]);
  // back leg and back arm (darker)
  ctx.fillStyle = P[4];
  rrect(ctx, 6 + walk * 4, -34, 24, 34, 11);
  ctx.fill();
  ctx.save();
  ctx.translate(18, -70 + br);
  ctx.rotate(0.15 - walk * 0.2);
  furBlob(0, 30, 13, 36, 14, 0.12, t);
  ctx.fill();
  ctx.restore();
  // big hunched body: hump behind the head
  ctx.fillStyle = fur;
  furBlob(4, -56 + br - step, 44, 44, 30, 0.1, t);
  ctx.fill();
  inkStroke(3, P[5]);
  ctx.fillStyle = P[0];
  furBlob(18, -84 + br - step, 26, 20, 18, 0.12, t);
  ctx.fill();
  // belly patch with fur strokes
  ctx.fillStyle = P[3];
  ctx.beginPath();
  ctx.ellipse(-8, -46 + br - step, 22, 26, -0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = P[4];
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = -26 + (i % 5) * 12,
      y = -70 + Math.floor(i / 5) * 24 + br - step;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 4, y + 6, x + 1, y + 12);
    ctx.stroke();
  }
  // front leg
  ctx.fillStyle = P[1];
  rrect(ctx, -16 - walk * 4, -32, 24, 32, 11);
  ctx.fill();
  inkStroke(2.5, P[5]);
  ctx.fillStyle = P[2];
  rrect(ctx, -22 - walk * 4, -8, 32, 10, 5);
  ctx.fill();
  // head, low and forward
  const hx = -30,
    hy = -78 + br - step;
  ctx.fillStyle = P[0];
  furBlob(hx + 6, hy - 4, 26, 22, 18, 0.14, t);
  ctx.fill();
  inkStroke(2.5, P[5]);
  // curled ram horns
  ctx.strokeStyle = king
    ? P === YPAL.abyss
      ? '#c9a6ff'
      : '#9fe3ff'
    : P === YPAL.fire
      ? '#2a0800'
      : '#e8dcc0';
  ctx.lineWidth = king ? 7 : 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(hx + 14, hy - 18, 10, Math.PI * 1.1, Math.PI * 2.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx - 4, hy - 20, 9, Math.PI * 0.4, Math.PI * 1.9, true);
  ctx.stroke();
  // face: dark mask, heavy brow, glowing eyes, mouth with tusks
  ctx.fillStyle = P[2];
  ctx.beginPath();
  ctx.ellipse(hx - 2, hy + 2, 16, 13, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = P[5];
  ctx.beginPath();
  ctx.moveTo(hx - 18, hy - 7);
  ctx.quadraticCurveTo(hx - 2, hy - 15 - (mad ? 3 : 0), hx + 12, hy - 7);
  ctx.lineTo(hx + 10, hy - 3);
  ctx.quadraticCurveTo(hx - 2, hy - 9, hx - 16, hy - 3);
  ctx.fill();
  const ec = mad ? '#ff3b3b' : P === YPAL.fire ? '#fff36b' : '#7af0ff';
  ctx.fillStyle = ec;
  ctx.shadowColor = ec;
  ctx.shadowBlur = glowOn() ? 8 : 0;
  ctx.beginPath();
  ctx.ellipse(hx - 9, hy - 2, 3.5, 2.6, 0, 0, TAU);
  ctx.ellipse(hx + 5, hy - 2, 3.5, 2.6, 0, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#1a0a10';
  ctx.beginPath();
  ctx.ellipse(hx - 2, hy + 8, 9, 3 + sw * 5 + (hit ? 3 : 0), 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx - 2 + s * 6, hy + 9);
    ctx.lineTo(hx - 2 + s * 8, hy + 1);
    ctx.lineTo(hx - 2 + s * 4, hy + 8);
    ctx.fill();
  }
  // front arm: knuckles on the ground, or raised to throw
  ctx.save();
  ctx.translate(-14, -76 + br - step);
  ctx.rotate(-0.05 + walk * 0.2 - sw * 2.6);
  ctx.fillStyle = P[1];
  furBlob(-6, 30, 14, 38, 16, 0.12, t);
  ctx.fill();
  inkStroke(2.5, P[5]);
  ctx.fillStyle = P[2];
  ctx.beginPath();
  ctx.ellipse(-8, 66, 13, 10, 0, 0, TAU);
  ctx.fill();
  inkStroke(2, P[5]);
  ctx.fillStyle = '#fffaf0';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-17 + i * 7, 72);
    ctx.lineTo(-15 + i * 7, 80);
    ctx.lineTo(-12 + i * 7, 72);
    ctx.fill();
  }
  if (sw > 0.3) {
    ctx.fillStyle = P === YPAL.fire ? '#ff8a3d' : '#ffffff';
    ctx.beginPath();
    ctx.arc(-8, 80, 14, 0, TAU);
    ctx.fill();
    inkStroke(2, P[5]);
  }
  ctx.restore();
}
// One plate of the dragon's dried-lava armour: cracked basalt with molten seams that glow and pulse.
function lavaPlate(x, y, rx, ry, rot, seed, k, t) {
  const rr = seeded(seed * 9973 + 1),
    n = 9,
    pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (rr() - 0.5) * 0.4,
      f = 0.78 + rr() * 0.3;
    pts.push([Math.cos(a) * rx * f, Math.sin(a) * ry * f]);
  }
  const heat = 0.55 + 0.45 * Math.sin(t * 3 + seed),
    hot = 1 - k;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const path = s => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px * s, py * s) : ctx.moveTo(px * s, py * s)));
    ctx.closePath();
  };
  // molten seam glowing under the plate
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,${(90 + 60 * heat) | 0},20,${0.45 + 0.35 * hot})`;
  path(1.16);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // basalt body with a lit upper bevel
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, '#5a4a42');
  g.addColorStop(0.35, '#3a2c26');
  g.addColorStop(1, '#140d0b');
  ctx.fillStyle = g;
  path(1);
  ctx.fill();
  ctx.strokeStyle = '#0a0504';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  path(1);
  ctx.clip();
  ctx.strokeStyle = 'rgba(160,140,130,.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts
    .slice(n - 3)
    .concat(pts.slice(0, 2))
    .forEach(([px, py], i) =>
      i ? ctx.lineTo(px * 0.88, py * 0.88 - 1) : ctx.moveTo(px * 0.88, py * 0.88 - 1)
    );
  ctx.stroke();
  // pores and grit
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc((rr() - 0.5) * rx * 1.3, (rr() - 0.5) * ry * 1.2, 1 + rr() * 2, 0, TAU);
    ctx.fill();
  }
  // branching cracks of lava, wider as the crust weakens
  const cracks = [];
  for (let c = 0; c < 2 + (hot > 0.5 ? 1 : 0); c++) {
    let cx = (rr() - 0.5) * rx * 0.4,
      cy = (rr() - 0.5) * ry * 0.4,
      a = rr() * TAU;
    const seg = [[cx, cy]];
    for (let j = 0; j < 4; j++) {
      a += (rr() - 0.5) * 1.4;
      cx += Math.cos(a) * rx * 0.3;
      cy += Math.sin(a) * ry * 0.3;
      seg.push([cx, cy]);
    }
    cracks.push(seg);
  }
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const [w2, col] of [
    [6 + 6 * hot, `rgba(255,${(70 + 40 * heat) | 0},10,${0.35 + 0.3 * heat})`],
    [2.5 + 2 * hot, `rgba(255,${(150 + 60 * heat) | 0},40,.95)`],
    [1, `rgba(255,240,170,${0.6 + 0.4 * heat})`],
  ]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w2;
    if (w2 > 4) ctx.globalCompositeOperation = 'lighter';
    for (const seg of cracks) {
      ctx.beginPath();
      seg.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  ctx.restore();
}
Object.assign(DRAW2, {
  yeti(e, dir, still) {
    const P = YPAL[(EK[e.kind] || {}).pal || 'snow'],
      fire = P === YPAL.fire;
    ctx.scale(-dir, 1);
    drawYetiShape(P, {
      t: e.t,
      walk: still ? 0 : Math.sin(e.t * 6),
      sw: e.swing || 0,
      king: false,
      mad: false,
      hit: e.hitF > 0,
    });
    if (fire) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,120,30,.25)';
      ctx.beginPath();
      ctx.arc(0, -56, 56, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      if (!still && Math.random() < 0.35)
        part('fire', e.x + rnd(-30, 30), e.y - rnd(60, 110), rnd(-10, 10), -80, 0.45, 9, 'orange');
    } else if (!still && Math.random() < 0.06)
      part('snow', e.x + rnd(-10, 10), e.y - 70, rnd(-20, 20), rnd(-20, 10), 1.2, 3, '#fff');
  },
  yetiKing(e, dir, still) {
    const B = e.boss || {},
      mad = B.ph;
    ctx.scale(-dir, 1);
    if (B.roll > 0) {
      ctx.save();
      ctx.translate(0, -90);
      ctx.rotate(-G.time * 8);
      const g = ctx.createRadialGradient(-20, -20, 10, 0, 0, 90);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#9fc4e8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, TAU);
      ctx.fill();
      inkStroke(4, '#4a6a8a');
      ctx.strokeStyle = '#a8c4dc';
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 60, i * 0.8, i * 0.8 + 0.4);
        ctx.stroke();
      }
      ctx.fillStyle = '#9fe3ff';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 84, Math.sin(a) * 84);
        ctx.lineTo(Math.cos(a + 0.12) * 106, Math.sin(a + 0.12) * 106);
        ctx.lineTo(Math.cos(a + 0.24) * 84, Math.sin(a + 0.24) * 84);
        ctx.fill();
      }
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.scale(2.05, 2.05);
    drawYetiShape(hardSkin(e) ? YPAL.abyss : YPAL.snow, {
      t: e.t,
      walk: still ? 0 : Math.sin(e.t * 3),
      sw: e.swing || 0,
      king: true,
      mad,
      hit: false,
    });
    // ice shoulder armour and a crown of ice
    ctx.fillStyle = 'rgba(159,227,255,.92)';
    ctx.strokeStyle = '#4a8ab8';
    ctx.lineWidth = 1.5;
    for (const [x, y, r] of [
      [8, -92, 0.2],
      [24, -84, 0.5],
    ]) {
      ctx.save();
      ctx.translate(x, y + Math.sin(e.t * 2.4) * 1.5);
      ctx.rotate(r);
      ctx.beginPath();
      ctx.moveTo(-10, 4);
      ctx.lineTo(0, -14);
      ctx.lineTo(10, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    const hy = -78 + Math.sin(e.t * 2.4) * 1.5;
    ctx.fillStyle = '#bff0ff';
    ctx.beginPath();
    ctx.moveTo(-44, hy - 22);
    for (let i = 0; i < 5; i++) {
      ctx.lineTo(-40 + i * 7, hy - 36 - (i % 2 ? 0 : 8));
      ctx.lineTo(-37 + i * 7, hy - 24);
    }
    ctx.lineTo(-10, hy - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const A = B.arm,
      ice = A && A.hp > 0 ? A.hp / A.max : 0;
    if (ice > 0) {
      ctx.save();
      ctx.globalAlpha = 0.45 + 0.5 * ice;
      for (const [x, y, w2, h2, r] of [
        [0, -70, 30, 26, -0.2],
        [20, -54, 28, 30, 0.3],
        [-14, -44, 24, 22, -0.1],
        [30, -30, 20, 26, 0.2],
        [-30, -20, 18, 20, 0],
        [4, -16, 22, 18, 0.1],
      ]) {
        ctx.save();
        ctx.translate(x, y + Math.sin(e.t * 2.4) * 1.5);
        ctx.rotate(r);
        const ig = ctx.createLinearGradient(-w2 / 2, -h2 / 2, w2 / 2, h2 / 2);
        ig.addColorStop(0, 'rgba(240,252,255,.95)');
        ig.addColorStop(1, 'rgba(120,200,255,.75)');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.moveTo(-w2 / 2, -h2 / 4);
        ctx.lineTo(-w2 / 4, -h2 / 2);
        ctx.lineTo(w2 / 2, -h2 / 3);
        ctx.lineTo(w2 / 3, h2 / 2);
        ctx.lineTo(-w2 / 3, h2 / 2.2);
        ctx.closePath();
        ctx.fill();
        inkStroke(1.2, '#3a7ab8');
        ctx.restore();
      }
      if (A.hit > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(180,240,255,.5)';
        ctx.beginPath();
        ctx.ellipse(0, -50, 50, 50, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    // icicle beard and glowing rune
    ctx.fillStyle = '#d8f4ff';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-40 + i * 6, hy + 12);
      ctx.lineTo(-37 + i * 6, hy + 22 + (i % 2) * 5);
      ctx.lineTo(-34 + i * 6, hy + 12);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(120,220,255,${0.4 + 0.3 * Math.sin(G.time * 4)})`;
    ctx.font = '900 16px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ᛉ', -6, -46);
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
    if (!still && Math.random() < 0.15)
      part('snow', e.x + rnd(-60, 60), e.y - 200, rnd(-20, 20), rnd(10, 40), 1.5, 3, '#fff');
  },
  dragon(e, dir, still) {
    // a colossal dragon: its head and neck come into the arena from the bottom right, with a shoulder,
    // a half-open wing behind, and a front claw gripping a rock
    const B = e.boss || {},
      mad = B.ph,
      t = e.t,
      sw = e.swing || 0,
      ch = B.charge > 0 ? 1 - B.charge / 1.3 : 0,
      jaw = Math.min(
        0.85,
        sw * 0.45 +
          ch * 0.7 +
          (B.inhale > 0 ? 0.75 : 0) +
          (B.mega > 0 ? 0.8 : 0) +
          0.06 +
          0.04 * Math.sin(t * 2)
      );
    const hy = -e.h / 2,
      ink = '#1e0403',
      red = mad ? '#b01a0e' : '#9a1a10',
      red2 = mad ? '#e8461e' : '#d23c1c',
      dark = '#4a0806',
      amber = '#e8902e',
      amber2 = '#a8501a';
    // the shoulder sits low against the right edge of the arena, the neck grows out of it
    const gy = GROUND - e.y,
      sx0 = Math.max(W - 170, e.x + 300) - e.x,
      sy0 = gy - 150,
      bx = sx0 + 40,
      by = sy0 + 30,
      nx = 115,
      ny = hy + 30;
    const c1x = nx + 130,
      c1y = ny + 30,
      c2x = bx - 40,
      c2y = by - 260;
    const P = k => {
      const u = 1 - k;
      return [
        u * u * u * nx + 3 * u * u * k * c1x + 3 * u * k * k * c2x + k * k * k * bx,
        u * u * u * ny + 3 * u * u * k * c1y + 3 * u * k * k * c2y + k * k * k * by,
      ];
    };
    const breathe = Math.sin(t * 1.6),
      sx = sx0,
      sy = sy0 + breathe * 3;
    const rim = (pts, w = 3, a = 0.55) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,130,40,${a})`;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.restore();
    };
    // ---- the wing, half open behind everything ----
    {
      const fl = Math.sin(t * 1.3) * 0.07 + (B.inhale > 0 ? -0.2 : 0);
      ctx.save();
      ctx.translate(sx + 40, sy - 70);
      ctx.rotate(0.8 + fl);
      ctx.scale(0.8, 0.8);
      ctx.globalAlpha = 0.95;
      const elb = [-150, -190],
        wr = [-60, -400];
      const fingers = [
        [-330, -470],
        [-420, -330],
        [-440, -180],
        [-360, -40],
      ];
      // membrane panels between the fingers, darker near the bones
      const mem = (a, b2, c) => {
        const g = ctx.createLinearGradient(wr[0], wr[1], (a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2);
        g.addColorStop(0, '#3a0604');
        g.addColorStop(1, '#6a120c');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(wr[0], wr[1]);
        ctx.lineTo(a[0], a[1]);
        ctx.quadraticCurveTo((a[0] + b2[0]) / 2 + c[0], (a[1] + b2[1]) / 2 + c[1], b2[0], b2[1]);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      };
      for (let i = 0; i < fingers.length - 1; i++) mem(fingers[i], fingers[i + 1], [40, 30]);
      ctx.fillStyle = '#4a0a06';
      ctx.beginPath();
      ctx.moveTo(wr[0], wr[1]);
      ctx.lineTo(fingers[3][0], fingers[3][1]);
      ctx.quadraticCurveTo(-200, 10, 0, 0);
      ctx.lineTo(elb[0], elb[1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // veins in the membrane
      ctx.strokeStyle = 'rgba(30,0,0,.35)';
      ctx.lineWidth = 1.5;
      for (const f of fingers) {
        ctx.beginPath();
        ctx.moveTo((wr[0] + f[0]) / 2, (wr[1] + f[1]) / 2);
        ctx.quadraticCurveTo(
          (wr[0] + f[0]) / 2 - 30,
          (wr[1] + f[1]) / 2 + 50,
          (wr[0] + f[0]) / 2 - 10,
          (wr[1] + f[1]) / 2 + 90
        );
        ctx.stroke();
      }
      // arm and finger bones
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#3a0604';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(elb[0], elb[1]);
      ctx.lineTo(wr[0], wr[1]);
      ctx.stroke();
      ctx.strokeStyle = red;
      ctx.lineWidth = 15;
      ctx.stroke();
      for (const f of fingers) {
        ctx.strokeStyle = '#3a0604';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(wr[0], wr[1]);
        ctx.lineTo(f[0], f[1]);
        ctx.stroke();
        ctx.strokeStyle = red2;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      // thumb claw at the wrist
      ctx.fillStyle = '#efe4cc';
      ctx.beginPath();
      ctx.moveTo(wr[0] - 8, wr[1]);
      ctx.quadraticCurveTo(wr[0] - 10, wr[1] - 40, wr[0] + 14, wr[1] - 52);
      ctx.quadraticCurveTo(wr[0] + 2, wr[1] - 30, wr[0] + 10, wr[1] + 4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
    // ---- the shoulder the neck grows out of ----
    {
      const r1 = 175,
        r2 = 118;
      const sg = ctx.createRadialGradient(sx - 40, sy - 60, 20, sx, sy, r1 * 1.1);
      sg.addColorStop(0, red2);
      sg.addColorStop(0.6, red);
      sg.addColorStop(1, '#4a0806');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sx + 30, sy + 20, r1, r2, -0.55, 0, TAU);
      ctx.fill();
      inkStroke(4, ink);
      const shd = ctx.createLinearGradient(0, sy - 40, 0, sy + 140);
      shd.addColorStop(0, 'rgba(0,0,0,0)');
      shd.addColorStop(1, 'rgba(20,0,0,.45)');
      ctx.fillStyle = shd;
      ctx.beginPath();
      ctx.ellipse(sx + 30, sy + 20, r1, r2, -0.55, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,0,0,.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx - 20, sy + 40, 90, -0.4, 1.2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(40,0,0,.35)';
      ctx.lineWidth = 2;
      for (let r = 0; r < 5; r++)
        for (let j = 0; j < 6; j++) {
          const a = -2.6 + j * 0.42,
            rr = 40 + r * 22;
          ctx.beginPath();
          ctx.arc(sx + 20 + Math.cos(a) * rr, sy + 10 + Math.sin(a) * rr * 0.8, 9, a - 1, a + 1);
          ctx.stroke();
        }
      ctx.fillStyle = dark;
      for (let j = 0; j < 4; j++) {
        const a = -2.3 + j * 0.35,
          x = sx + 20 + Math.cos(a) * r1 * 0.95,
          y = sy + 10 + Math.sin(a) * r2 * 0.95;
        ctx.beginPath();
        ctx.moveTo(x - 12, y + 4);
        ctx.lineTo(x + Math.cos(a) * 30, y + Math.sin(a) * 30);
        ctx.lineTo(x + 12, y - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    // ---- the neck: thick and muscular, with belly plates, scales and a row of spines ----
    const N = 30,
      L = [],
      Rr = [],
      C = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N,
        [x, y] = P(k),
        [x2, y2] = P(Math.min(1, k + 0.01)),
        dx = x2 - x,
        dy = y2 - y,
        d = Math.hypot(dx, dy) || 1,
        wd = 46 + k * 52 + Math.sin(k * Math.PI * 4 + 0.6) * 5 + breathe * 2;
      C.push([x, y, dx / d, dy / d]);
      L.push([x - (dy / d) * wd, y + (dx / d) * wd]);
      Rr.push([x + (dy / d) * wd, y - (dx / d) * wd]);
    }
    const poly = (A, Bb) => {
      ctx.beginPath();
      A.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      for (let i = Bb.length - 1; i >= 0; i--) ctx.lineTo(Bb[i][0], Bb[i][1]);
      ctx.closePath();
    };
    // dorsal spines (behind the neck)
    for (let i = 3; i < N; i += 2) {
      const [x, y] = Rr[i],
        [, , ux, uy] = C[i],
        ox = uy,
        oy = -ux,
        Ls = 30 + (i / N) * 34;
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(x - ux * 14, y - uy * 14);
      ctx.quadraticCurveTo(
        x + ox * Ls * 0.6 + ux * 6,
        y + oy * Ls * 0.6 + uy * 6,
        x + ox * Ls + ux * 22,
        y + oy * Ls + uy * 22
      );
      ctx.lineTo(x + ux * 16, y + uy * 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const ng = ctx.createLinearGradient(nx, ny - 60, bx, by);
    ng.addColorStop(0, red2);
    ng.addColorStop(0.5, red);
    ng.addColorStop(1, '#6a0e08');
    ctx.fillStyle = ng;
    poly(L, Rr);
    ctx.fill();
    inkStroke(4, ink);
    // scales: rows of small overlapping arcs along the back half
    ctx.strokeStyle = 'rgba(40,0,0,.35)';
    ctx.lineWidth = 2;
    for (let i = 1; i < N; i++)
      for (let r = 0; r < 3; r++) {
        const f = 0.55 + r * 0.14,
          [x, y] = Rr[i],
          [x2, y2] = L[i],
          px = x * f + x2 * (1 - f) + (r % 2) * 4,
          py = y * f + y2 * (1 - f),
          s = 6 + (i / N) * 6;
        ctx.beginPath();
        ctx.arc(px, py, s, Math.atan2(y2 - y, x2 - x) - 1.2, Math.atan2(y2 - y, x2 - x) + 1.2);
        ctx.stroke();
      }
    // vertebra bumps along the back
    ctx.fillStyle = 'rgba(255,120,70,.18)';
    for (let i = 2; i < N; i += 2) {
      const [x, y] = Rr[i],
        [x2, y2] = L[i];
      ctx.beginPath();
      ctx.ellipse(
        x * 0.85 + x2 * 0.15,
        y * 0.85 + y2 * 0.15,
        10 + i * 0.4,
        6,
        Math.atan2(y2 - y, x2 - x),
        0,
        TAU
      );
      ctx.fill();
    }
    // belly plates on the throat
    const mid = L.map((p, i) => [p[0] * 0.58 + Rr[i][0] * 0.42, p[1] * 0.58 + Rr[i][1] * 0.42]);
    const bgd = ctx.createLinearGradient(nx, ny, bx, by);
    bgd.addColorStop(0, '#f0a040');
    bgd.addColorStop(1, amber2);
    ctx.fillStyle = bgd;
    poly(L, mid);
    ctx.fill();
    for (let i = 1; i < N; i++) {
      ctx.strokeStyle = amber2;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(L[i][0], L[i][1]);
      ctx.quadraticCurveTo(
        (L[i][0] + mid[i][0]) / 2 - C[i][2] * 8,
        (L[i][1] + mid[i][1]) / 2 - C[i][3] * 8,
        mid[i][0],
        mid[i][1]
      );
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,150,.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(L[i][0] + C[i][2] * 4, L[i][1] + C[i][3] * 4);
      ctx.quadraticCurveTo(
        (L[i][0] + mid[i][0]) / 2 - C[i][2] * 4,
        (L[i][1] + mid[i][1]) / 2 - C[i][3] * 4,
        mid[i][0] + C[i][2] * 4,
        mid[i][1] + C[i][3] * 4
      );
      ctx.stroke();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    mid.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    rim(L, 4, 0.5);
    // ---- the front leg and its claw gripping a rock ----
    {
      const rx = sx - 230,
        ry = gy - 6,
        el = [sx - 30, gy - 70 + breathe * 2],
        wr = [rx + 40, ry - 82];
      // the rock (basalt with glowing cracks)
      ctx.fillStyle = '#2a201e';
      ctx.beginPath();
      ctx.moveTo(rx - 110, ry + 20);
      ctx.lineTo(rx - 90, ry - 40);
      ctx.lineTo(rx - 30, ry - 70);
      ctx.lineTo(rx + 50, ry - 64);
      ctx.lineTo(rx + 120, ry - 30);
      ctx.lineTo(rx + 140, ry + 20);
      ctx.closePath();
      ctx.fill();
      inkStroke(3, ink);
      ctx.fillStyle = '#4a3a34';
      ctx.beginPath();
      ctx.moveTo(rx - 88, ry - 38);
      ctx.lineTo(rx - 30, ry - 66);
      ctx.lineTo(rx + 48, ry - 60);
      ctx.lineTo(rx + 10, ry - 40);
      ctx.closePath();
      ctx.fill();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,110,20,${0.6 + 0.3 * Math.sin(t * 3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rx - 60, ry + 10);
      ctx.lineTo(rx - 30, ry - 20);
      ctx.lineTo(rx - 40, ry - 44);
      ctx.moveTo(rx + 70, ry + 12);
      ctx.lineTo(rx + 90, ry - 20);
      ctx.stroke();
      ctx.restore();
      // upper arm and forearm: thick, scaled, with the elbow pointing back
      const sh0 = [sx - 50, sy + 30];
      const seg = (a, b2, w) => {
        ctx.lineCap = 'round';
        ctx.strokeStyle = ink;
        ctx.lineWidth = w + 7;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b2[0], b2[1]);
        ctx.stroke();
        const g2 = ctx.createLinearGradient(a[0], a[1] - w, a[0], a[1] + w);
        g2.addColorStop(0, red2);
        g2.addColorStop(1, red);
        ctx.strokeStyle = red;
        ctx.lineWidth = w;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(40,0,0,.35)';
        ctx.lineWidth = 2;
        const n = 5;
        for (let i = 1; i < n; i++) {
          const f = i / n,
            x = a[0] + (b2[0] - a[0]) * f,
            y = a[1] + (b2[1] - a[1]) * f;
          ctx.beginPath();
          ctx.arc(x, y - w * 0.15, w * 0.3, 0.3, Math.PI - 0.3);
          ctx.stroke();
        }
      };
      seg(sh0, el, 70);
      seg(el, wr, 50);
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.moveTo(el[0] + 14, el[1] - 16);
      ctx.lineTo(el[0] + 58, el[1] - 6);
      ctx.lineTo(el[0] + 18, el[1] + 16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke();
      rim(
        [
          [sh0[0] - 30, sh0[1] + 30],
          [el[0] - 20, el[1] + 26],
          [wr[0] + 10, wr[1] + 26],
        ],
        4,
        0.55
      );
      // hand and four hooked talons digging into the rock
      ctx.fillStyle = red;
      ctx.beginPath();
      ctx.ellipse(wr[0], wr[1] + 8, 40, 24, 0, 0, TAU);
      ctx.fill();
      inkStroke(3, ink);
      for (let i = 0; i < 4; i++) {
        const fx = wr[0] - 54 + i * 32,
          fy = wr[1] + 20,
          tx = fx - 14 + i * 4,
          ty = ry - 52 + Math.abs(i - 1.5) * 6;
        ctx.strokeStyle = ink;
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx + 10, fy - 4);
        ctx.quadraticCurveTo(fx - 4, fy + 8, tx + 6, ty - 8);
        ctx.stroke();
        ctx.strokeStyle = red;
        ctx.lineWidth = 11;
        ctx.stroke();
        const cg = ctx.createLinearGradient(tx, ty - 10, tx - 12, ty + 22);
        cg.addColorStop(0, '#d8ccb4');
        cg.addColorStop(1, '#3a2e28');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(tx - 2, ty - 12);
        ctx.quadraticCurveTo(tx - 20, ty + 2, tx - 10, ty + 26);
        ctx.quadraticCurveTo(tx - 2, ty + 6, tx + 12, ty - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (B.arm && B.arm.hp > 0) {
      // the neck is covered in plates of dried lava; they fall off one by one as the crust weakens
      const k2 = B.arm.hp / B.arm.max,
        list = [];
      for (let i = 2; i < N - 1; i += 2) list.push(i);
      const keep = Math.ceil(list.length * (0.35 + 0.65 * k2));
      list.forEach((i, j) => {
        if (j >= keep) return;
        const [x, y] = Rr[i],
          [x2, y2] = L[i];
        const cx = x * 0.6 + x2 * 0.4,
          cy = y * 0.6 + y2 * 0.4,
          a = Math.atan2(y2 - y, x2 - x);
        lavaPlate(cx, cy, 34 + (i % 3) * 4 + i * 0.6, 24 + i * 0.4, a + Math.PI / 2, i + 7, k2, t);
      });
      lavaPlate(sx - 10, sy - 30, 70, 44, -0.4, 77, k2, t);
      lavaPlate(sx + 70, sy + 30, 54, 36, 0.3, 78, k2, t);
      if (B.lavaKeep != null && keep < B.lavaKeep) {
        for (let i = 0; i < 14; i++)
          part(
            'chunk',
            e.x + rnd(60, 260),
            e.y + rnd(-40, 160),
            rnd(-200, 200),
            rnd(-300, -60),
            1.3,
            0,
            Math.random() < 0.5 ? '#2e2420' : '#ff6a1a',
            { g: 1100, w: rnd(6, 14), h: rnd(5, 10), vr: rnd(-8, 8) }
          );
        sfx('break');
      }
      B.lavaKeep = keep;
      if (!still && Math.random() < 0.3) {
        const i = list[(Math.random() * Math.min(keep, list.length)) | 0],
          [x, y] = Rr[i];
        part('drop', e.x + x, e.y + y + 10, rnd(-10, 10), rnd(30, 80), 0.9, 4, '#ff7a1a', {
          g: 800,
        });
      }
      if (!still && Math.random() < 0.2)
        part(
          'smoke',
          e.x + rnd(40, 240),
          e.y + rnd(-60, 100),
          rnd(-10, 10),
          rnd(-50, -20),
          1.2,
          rnd(8, 14),
          'rgba(60,50,50,.45)'
        );
    }
    // ---- the head (facing left): a massive horned wedge ----
    ctx.save();
    ctx.translate(45, hy);
    ctx.rotate(-0.05 + sw * 0.12 - ch * 0.1);
    const bone = (x, y, L2, a, w, curl) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, 0, L2, -curl);
      g.addColorStop(0, '#5a4a3a');
      g.addColorStop(0.35, '#cbbd9e');
      g.addColorStop(1, '#f6eedb');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -w);
      ctx.quadraticCurveTo(L2 * 0.55, -w - curl * 0.3, L2, -curl);
      ctx.quadraticCurveTo(L2 * 0.5, w * 0.4 - curl * 0.1, 0, w);
      ctx.closePath();
      ctx.fill();
      inkStroke(2.5, ink);
      ctx.strokeStyle = 'rgba(60,40,20,.45)';
      ctx.lineWidth = 1.5;
      for (let i = 1; i < 5; i++) {
        const f = i / 5,
          px = L2 * f * 0.9,
          py = -curl * f * f * 0.8;
        ctx.beginPath();
        ctx.moveTo(px - 3, py - w * (1 - f) - 2);
        ctx.lineTo(px + 3, py + w * (1 - f) * 0.6 + 2);
        ctx.stroke();
      }
      ctx.restore();
    };
    // cheek frill behind the jaw: spines with membrane
    {
      const sp = [0.15, 0.45, 0.75, 1.05, 1.35];
      ctx.fillStyle = '#7a120a';
      ctx.beginPath();
      ctx.moveTo(70, -10);
      sp.forEach(a => ctx.lineTo(70 + Math.cos(a) * 110, -10 + Math.sin(a) * 90));
      ctx.closePath();
      ctx.fill();
      inkStroke(2.5, ink);
      for (const a of sp) bone(70, -10, 112, a, 5, 6);
    }
    // big swept-back horns
    bone(30, -82, 150, -0.62, 15, 40);
    bone(70, -66, 120, -0.28, 12, 30);
    // mouth inside (seen when open)
    ctx.fillStyle = '#3a0306';
    ctx.beginPath();
    ctx.moveTo(50, 6);
    ctx.lineTo(-160, 8);
    ctx.lineTo(50 - Math.cos(jaw) * 185, 10 + Math.sin(jaw) * 185);
    ctx.lineTo(50 - Math.cos(jaw) * 40, 10 + Math.sin(jaw) * 40);
    ctx.closePath();
    ctx.fill();
    if (jaw > 0.2) {
      ctx.fillStyle = '#c8304a';
      ctx.beginPath();
      ctx.moveTo(30, 14);
      ctx.quadraticCurveTo(-60, 10 + Math.sin(jaw) * 70, -110, 14 + Math.sin(jaw) * 90);
      ctx.quadraticCurveTo(-50, 26 + Math.sin(jaw) * 40, 30, 22);
      ctx.fill();
    }
    if (ch > 0 || sw > 0.2) {
      ctx.globalCompositeOperation = 'lighter';
      const fg = ctx.createRadialGradient(-60, 20, 4, -60, 20, 70 + ch * 60);
      fg.addColorStop(0, `rgba(255,240,170,${0.6 + ch * 0.4})`);
      fg.addColorStop(1, 'rgba(255,80,0,0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(-60, 20, 70 + ch * 60, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    // lower jaw hinged at the back, with chin spikes and fangs
    ctx.save();
    ctx.translate(50, 10);
    ctx.rotate(-jaw);
    ctx.fillStyle = '#fffaf0';
    for (let i = 0; i < 8; i++) {
      const x = -176 + i * 22,
        big = i === 1;
      ctx.beginPath();
      ctx.moveTo(x, 2);
      ctx.lineTo(x + 6, big ? -30 : -12 - (i % 2) * 5);
      ctx.lineTo(x + (big ? 14 : 11), 2);
      ctx.fill();
    }
    const jg = ctx.createLinearGradient(0, -4, 0, 40);
    jg.addColorStop(0, red2);
    jg.addColorStop(1, red);
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(-186, -2);
    ctx.quadraticCurveTo(-194, 14, -170, 24);
    ctx.lineTo(-40, 40);
    ctx.quadraticCurveTo(14, 36, 22, 8);
    ctx.closePath();
    ctx.fill();
    inkStroke(3.5, ink);
    ctx.fillStyle = amber;
    ctx.beginPath();
    ctx.moveTo(-170, 18);
    ctx.lineTo(-40, 34);
    ctx.quadraticCurveTo(0, 32, 8, 20);
    ctx.lineTo(-40, 26);
    ctx.closePath();
    ctx.fill();
    rim(
      [
        [-168, 26],
        [-40, 42],
        [16, 30],
      ],
      3,
      0.6
    );
    for (const [x, y, L2] of [
      [-150, 22, 22],
      [-118, 28, 26],
      [-84, 33, 22],
    ]) {
      ctx.fillStyle = '#e8dcc4';
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x - 2, y + L2);
      ctx.lineTo(x + 6, y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
    // upper skull: a broad wedge with a heavy brow
    const g = ctx.createLinearGradient(0, -90, 0, 10);
    g.addColorStop(0, red2);
    g.addColorStop(1, red);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(120, -10);
    ctx.quadraticCurveTo(112, -80, 40, -90);
    ctx.lineTo(-24, -88);
    ctx.quadraticCurveTo(-50, -84, -62, -64);
    ctx.lineTo(-118, -48);
    ctx.quadraticCurveTo(-176, -38, -204, -14);
    ctx.quadraticCurveTo(-214, 0, -200, 8);
    for (let i = 0; i < 9; i++) {
      const x = -196 + i * 26;
      ctx.lineTo(x + 6, 8);
    }
    ctx.lineTo(60, 8);
    ctx.quadraticCurveTo(110, 12, 120, -10);
    ctx.closePath();
    ctx.fill();
    inkStroke(4, ink);
    // upper teeth, with two long fangs
    ctx.fillStyle = '#fffaf0';
    for (let i = 0; i < 9; i++) {
      const x = -194 + i * 24,
        fang = i === 1 || i === 2;
      ctx.beginPath();
      ctx.moveTo(x, 8);
      ctx.lineTo(x + 6, fang ? 38 : 20 + (i % 2) * 5);
      ctx.lineTo(x + (fang ? 14 : 11), 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(30,0,0,.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // scales over the snout and skull
    ctx.strokeStyle = 'rgba(40,0,0,.4)';
    ctx.lineWidth = 2;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 7; i++) {
        const x = -176 + i * 30 + r * 10,
          y = -26 - i * 7 + r * 14;
        if (y > 2) continue;
        ctx.beginPath();
        ctx.arc(x, y, 9, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
    // nose horn and nostril
    bone(-176, -30, 40, -2.2, 7, -10);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(-186, -6, 8, 4, -0.4, 0, TAU);
    ctx.fill();
    if (!still && Math.random() < 0.25)
      part(
        'smoke',
        e.x - 141,
        e.y + hy - 8,
        rnd(-40, -10),
        rnd(-40, -10),
        0.9,
        9,
        'rgba(70,60,60,.5)'
      );
    if (mad || ch > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,160,40,${0.5 + 0.4 * Math.sin(t * 10)})`;
      ctx.beginPath();
      ctx.arc(-186, -6, 7, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    // deep eye socket under the overhanging brow
    ctx.fillStyle = '#2a0402';
    ctx.beginPath();
    ctx.ellipse(-24, -50, 30, 14, -0.12, 0, TAU);
    ctx.fill();
    const eyeCol = mad ? '#ffffff' : '#ffd23a';
    ctx.fillStyle = eyeCol;
    ctx.shadowColor = '#ffb000';
    ctx.shadowBlur = glowOn() ? 18 : 0;
    ctx.beginPath();
    ctx.moveTo(-46, -48);
    ctx.quadraticCurveTo(-22, -62, 2, -52);
    ctx.quadraticCurveTo(-22, -40, -46, -48);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(-20, -51, 2.5, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.arc(-28, -54, 2, 0, TAU);
    ctx.fill();
    // heavy brow ridge with spikes
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(-70, -56);
    ctx.quadraticCurveTo(-40, -76, 0, -74);
    ctx.lineTo(30, -86);
    ctx.lineTo(24, -70);
    ctx.quadraticCurveTo(-20, -60, -70, -56);
    ctx.closePath();
    ctx.fill();
    inkStroke(2.5, ink);
    for (const [x, y, s2] of [
      [-50, -66, 14],
      [-24, -72, 18],
      [4, -76, 22],
    ]) {
      ctx.fillStyle = '#e8dcc4';
      ctx.beginPath();
      ctx.moveTo(x - 6, y);
      ctx.lineTo(x + 6, y - s2);
      ctx.lineTo(x + 8, y + 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    // a scar across the snout
    ctx.strokeStyle = 'rgba(255,170,140,.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-130, -40);
    ctx.lineTo(-100, -20);
    ctx.moveTo(-124, -30);
    ctx.lineTo(-114, -36);
    ctx.stroke();
    rim(
      [
        [-200, 8],
        [-60, 8],
        [60, 8],
      ],
      2,
      0.4
    );
    const A = B.arm,
      crust = A && A.hp > 0 ? A.hp / A.max : 0;
    if (crust > 0) {
      // a helmet of dried lava over the skull and snout
      const plates = [
        [-176, -18, 24, 12, -0.4],
        [-140, -32, 28, 14, -0.3],
        [-100, -44, 28, 14, -0.22],
        [-56, -74, 22, 10, -0.2],
        [-6, -84, 28, 12, 0],
        [46, -76, 30, 16, 0.2],
        [90, -46, 26, 18, 0.6],
        [-120, -10, 22, 10, -0.1],
        [-74, -26, 24, 12, -0.15],
        [24, -40, 30, 16, 0.1],
        [80, -10, 24, 14, 0.4],
      ];
      const keep = Math.ceil(plates.length * (0.35 + 0.65 * crust));
      plates.forEach(([x, y, rx, ry, r], i) => {
        if (i < keep) lavaPlate(x, y, rx, ry, r, i + 31, crust, t);
      });
      // the eye glares out of a slit in the helmet
      ctx.fillStyle = '#0a0504';
      ctx.beginPath();
      ctx.ellipse(-22, -50, 28, 11, -0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = eyeCol;
      ctx.shadowColor = '#ffb000';
      ctx.shadowBlur = glowOn() ? 18 : 0;
      ctx.beginPath();
      ctx.moveTo(-46, -48);
      ctx.quadraticCurveTo(-22, -62, 2, -52);
      ctx.quadraticCurveTo(-22, -40, -46, -48);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(-20, -51, 2.5, 7, 0, 0, TAU);
      ctx.fill();
      if (A.hit > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(255,140,60,${(0.35 * A.hit) / 0.15})`;
        ctx.beginPath();
        ctx.ellipse(-40, -40, 170, 60, 0, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    if (ch > 0.3 && Math.random() < 0.5)
      part(
        'drop',
        e.x - 40 + rnd(-60, 20),
        e.y + hy + 30,
        rnd(-20, 20),
        rnd(20, 80),
        0.8,
        4,
        '#ff8a2a',
        { g: 900 }
      );
    ctx.restore();
    // embers around the head when angry
    if (mad && !still && Math.random() < 0.4)
      part(
        'fire',
        e.x + rnd(-120, 100),
        e.y + hy + rnd(-60, 40),
        rnd(-20, 20),
        -60,
        0.5,
        7,
        'orange'
      );
    if (B.inhale > 0 || B.mega > 0) {
      // a ball of fire swelling in its open jaws while it draws energy in
      const k = B.inhale > 0 ? 1 - B.inhale / 3.2 : 1,
        mx = -80,
        my = hy + 18,
        r = 20 + 70 * k + Math.sin(t * 30) * 4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(mx, my, 2, mx, my, r * 2.2);
      g.addColorStop(0, 'rgba(255,255,230,1)');
      g.addColorStop(0.3, 'rgba(255,200,80,.85)');
      g.addColorStop(0.7, 'rgba(255,90,20,.4)');
      g.addColorStop(1, 'rgba(255,40,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, r * 2.2, 0, TAU);
      ctx.fill();
      if (B.inhale > 0) {
        ctx.strokeStyle = `rgba(255,220,140,${0.4 + 0.4 * k})`;
        ctx.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * TAU + t * 3,
            r1 = 300 - ((t * 420 + i * 47) % 260);
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(a) * r1, my + Math.sin(a) * r1);
          ctx.lineTo(mx + Math.cos(a) * (r1 - 40), my + Math.sin(a) * (r1 - 40));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  },
});

// ---------- the Seraph (v3.4): wheels within wheels covered in eyes, six burning wings, a blinding core ----------
// a pale, holy eye: white sclera, blue-to-gold iris, golden lids
function angelEye(c, r, lx, ly, o, fierce) {
  c.fillStyle = 'rgba(120,80,20,.35)';
  c.beginPath();
  c.ellipse(0, r * 0.06, r * 1.45, r * 1.05, 0, 0, TAU);
  c.fill();
  if (o <= 0.05) {
    c.strokeStyle = '#a8781a';
    c.lineWidth = Math.max(1.5, r * 0.14);
    c.beginPath();
    c.moveTo(-r * 1.2, 0);
    c.quadraticCurveTo(0, r * 0.4, r * 1.2, 0);
    c.stroke();
    return;
  }
  c.save();
  c.beginPath();
  c.ellipse(0, 0, r * 1.25, r * o, 0, 0, TAU);
  c.clip();
  c.fillStyle = '#fffdf5';
  c.fillRect(-r * 1.3, -r, r * 2.6, r * 2);
  const ix = lx * r * 0.4,
    iy = ly * r * 0.28,
    ir = r * 0.62,
    g = c.createRadialGradient(ix, iy, ir * 0.1, ix, iy, ir);
  if (fierce) {
    g.addColorStop(0, '#fff6c0');
    g.addColorStop(0.5, '#ff7a1a');
    g.addColorStop(1, '#8a1a00');
  } else {
    g.addColorStop(0, '#fffbe0');
    g.addColorStop(0.45, '#ffcf40');
    g.addColorStop(0.75, '#5aa8ff');
    g.addColorStop(1, '#1a3a8a');
  }
  c.fillStyle = g;
  c.beginPath();
  c.arc(ix, iy, ir, 0, TAU);
  c.fill();
  c.fillStyle = '#1a1020';
  c.beginPath();
  c.arc(ix, iy, ir * 0.32, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(ix - ir * 0.35, iy - ir * 0.35, ir * 0.18, 0, TAU);
  c.fill();
  c.restore();
  c.strokeStyle = '#c8901a';
  c.lineWidth = Math.max(1.5, r * 0.12);
  c.beginPath();
  c.ellipse(0, 0, r * 1.25, r * o, 0, 0, TAU);
  c.stroke();
  c.strokeStyle = 'rgba(255,240,180,.8)';
  c.lineWidth = Math.max(1, r * 0.06);
  c.beginPath();
  c.ellipse(0, -r * o * 0.15, r * 1.32, r * o * 1.1, 0, Math.PI * 1.15, Math.PI * 1.85);
  c.stroke();
}
Object.assign(DRAW2, {
  sEye(e) {
    // a guardian eye: a golden sun-wheel with an eye at its heart (or a void eye once fused)
    const t = e.t || 0,
      r = 30 * (e.grow || 1),
      w = WZ[0],
      a = Math.atan2(GROUND - 80 - (e.y - e.h / 2), w.x - e.x);
    ctx.save();
    ctx.translate(0, -e.h / 2);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, r * 2.4);
    g.addColorStop(0, e.void ? 'rgba(200,120,255,.6)' : 'rgba(255,240,180,.6)');
    g.addColorStop(1, 'rgba(255,200,100,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.rotate(t * (e.void ? -1.2 : 0.8));
    for (let i = 0; i < 10; i++) {
      ctx.rotate(TAU / 10);
      ctx.fillStyle = e.void ? '#5a1a9a' : '#ffd76e';
      ctx.strokeStyle = e.void ? '#1a0430' : '#8a5a10';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 0.9, -7);
      ctx.lineTo(r * 1.6, 0);
      ctx.lineTo(r * 0.9, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = e.void ? '#3a0c22' : '#ffe08a';
    ctx.strokeStyle = e.void ? '#12020a' : '#8a5a10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    if (e.void) dvEye(ctx, r * 0.72, Math.cos(a), Math.sin(a), 0.95, true, t, (e.a0 * 99) | 0);
    else angelEye(ctx, r * 0.62, Math.cos(a), Math.sin(a), 0.9 - 0.4 * (e.swing || 0), false);
    ctx.restore();
  },
  sWheel(e) {
    // a burning wheel of gold covered in eyes, rolling on the ground
    const t = e.t || 0,
      r = 70,
      w = WZ[0];
    ctx.save();
    ctx.translate(0, -r);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, r * 1.7);
    g.addColorStop(0, e.void ? 'rgba(200,100,255,.5)' : 'rgba(255,180,60,.5)');
    g.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.rotate(e.roll || 0);
    ctx.strokeStyle = e.void ? '#1a0430' : '#6a4a10';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, r - 10, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = e.void ? '#7a3ac8' : '#ffc850';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = e.void ? '#c27bff' : '#fff3b0';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const b = (i / 8) * TAU;
      ctx.strokeStyle = e.void ? '#3a0c5a' : '#a87420';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(Math.cos(b) * 16, Math.sin(b) * 16);
      ctx.lineTo(Math.cos(b) * (r - 16), Math.sin(b) * (r - 16));
      ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const b = (i / 6) * TAU;
      ctx.save();
      ctx.translate(Math.cos(b) * (r - 10), Math.sin(b) * (r - 10));
      ctx.rotate(-(e.roll || 0));
      const a = Math.atan2(GROUND - 80 - (e.y - r), w.x - e.x);
      if (e.void) dvEye(ctx, 7, Math.cos(a), Math.sin(a), 0.9, true, t, i * 7);
      else angelEye(ctx, 7, Math.cos(a), Math.sin(a), 0.8, true);
      ctx.restore();
    }
    ctx.fillStyle = e.void ? '#5a1a9a' : '#ffd76e';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6a4a10';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  },
  cherub(e, dir, still) {
    // a winged eye: four wings around a single golden eye
    const t = e.t,
      cy = -e.h / 2,
      fl = Math.sin(t * 14),
      w = WZ[0],
      a = Math.atan2(GROUND - 80 - (e.y - e.h / 2), w.x - e.x);
    ctx.save();
    ctx.translate(0, cy);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    glow.addColorStop(0, 'rgba(255,240,180,.55)');
    glow.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, TAU);
    ctx.fill();
    for (const [sx, sy, rot] of [
      [-1, -1, -0.5],
      [1, -1, 0.5],
      [-1, 1, 0.6],
      [1, 1, -0.6],
    ]) {
      ctx.save();
      ctx.rotate(rot * (sy < 0 ? 1 + fl * 0.25 : 1 - fl * 0.15));
      ctx.scale(sx, sy);
      for (let i = 0; i < 4; i++) {
        const L = 34 - i * 5,
          an = -0.25 - i * 0.28;
        ctx.save();
        ctx.rotate(an);
        ctx.fillStyle = i % 2 ? '#fff6dc' : '#ffffff';
        ctx.strokeStyle = '#c8a060';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(10, -4);
        ctx.quadraticCurveTo(10 + L * 0.6, -9, 10 + L, 0);
        ctx.quadraticCurveTo(10 + L * 0.6, 7, 10, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#a8781a';
    ctx.lineWidth = 3;
    ctx.stroke();
    angelEye(
      ctx,
      13,
      Math.cos(a),
      Math.sin(a),
      e.stun > 0 ? 0.2 : 0.85 + 0.1 * Math.sin(t * 3),
      false
    );
    ctx.strokeStyle = `rgba(255,230,140,${0.6 + 0.3 * Math.sin(t * 4)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, -34, 16, 5, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  },
  seraph(e, dir, still) {
    const B = e.boss || {},
      t = e.t,
      ph = B.ph || 1,
      cy = -e.h / 2,
      w = WZ[0],
      fierce = ph >= 3,
      tr = B.trans > 0 ? B.trans : 0;
    const look = Math.atan2(GROUND - 80 - (e.y + cy), w.x - e.x),
      lx = Math.cos(look),
      ly = Math.sin(look);
    // descending from the sky: a pillar of light, wings wrapped around it, eyes shut until it lands
    const ik = B.intro ? clamp(1 - B.trans / 3.4, 0, 1) : 1,
      eyeK = clamp((ik - 0.72) / 0.28, 0, 1),
      wingK = B.intro ? clamp((ik - 0.82) / 0.18, 0, 1) : 1;
    if (B.intro) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pw = 260 + 60 * Math.sin(t * 3),
        pg = ctx.createLinearGradient(-pw, 0, pw, 0);
      pg.addColorStop(0, 'rgba(255,240,190,0)');
      pg.addColorStop(0.5, `rgba(255,250,225,${0.55 * (1 - eyeK * 0.6)})`);
      pg.addColorStop(1, 'rgba(255,240,190,0)');
      ctx.fillStyle = pg;
      ctx.fillRect(-pw, -e.y - 50, pw * 2, GROUND - e.y + 60);
      ctx.restore();
      if (Math.random() < 0.5)
        part('spark', e.x + rnd(-200, 200), rnd(0, GROUND), 0, rnd(80, 200), 0.8, 3, '#fff3b0');
    }
    // colossal: it fills the sky behind the arena (its only weak spot is the blazing eye in the middle)
    ctx.save();
    ctx.translate(0, cy);
    const SS = e.sS || SER_S;
    ctx.scale(SS, SS);
    const dyF = B.dying || 0,
      shut = Math.max(dyF, 1 - eyeK);
    if (dyF) ctx.globalAlpha *= 1 - 0.3 * dyF;
    // glory: a huge halo of light and slow god rays
    if (!e.noGlory) {
      // (the choir draws its own, lighter one)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(0, 0, 30, 0, 0, 420);
      gl.addColorStop(0, fierce ? 'rgba(255,220,160,.55)' : 'rgba(255,250,220,.55)');
      gl.addColorStop(0.5, fierce ? 'rgba(255,120,40,.18)' : 'rgba(255,220,130,.18)');
      gl.addColorStop(1, 'rgba(255,200,100,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(0, 0, 420, 0, TAU);
      ctx.fill();
      ctx.rotate(t * 0.05);
      for (let i = 0; i < 16; i++) {
        ctx.rotate(TAU / 16);
        ctx.fillStyle = i % 2 ? 'rgba(255,245,200,.1)' : 'rgba(255,230,160,.07)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(620, -40);
        ctx.lineTo(620, 40);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    // six wings: two over the face, two over the feet, two to fly. Folded in the first phase, spread wide after.
    const open =
      -0.35 +
      ((ph === 1 ? 0.15 + 0.05 * Math.sin(t) : 0.92 + 0.08 * Math.sin(t * 1.4)) * (1 - dyF) -
        0.35 * dyF +
        0.35) *
        wingK;
    const WINGS = [
      [-1.3, -0.72, 1.0],
      [-0.42, 0.04, 1.2],
      [0.95, 0.72, 0.85],
    ];
    const fCol = fierce ? ['#fff4e4', '#ffc890', '#ff7a2a'] : ['#ffffff', '#fff0cc', '#f0c060'];
    const wing = (L, k, side) => {
      const P = u => [u * L, -Math.sin(u * Math.PI) * L * 0.14];
      // primaries: long feathers hanging off the arm, longest at the tip
      for (let i = 11; i >= 0; i--) {
        const u = 0.18 + i * 0.075,
          [bx, by] = P(u),
          dir = Math.PI / 2 - 0.35 - u * 1.05 + Math.sin(t * 2 + i + k) * 0.03,
          fl = L * (0.28 + 0.5 * u),
          cs = Math.cos(dir),
          sn = Math.sin(dir);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(dir);
        const g = ctx.createLinearGradient(0, 0, fl, 0);
        g.addColorStop(0, fCol[0]);
        g.addColorStop(0.65, fCol[1]);
        g.addColorStop(1, fCol[2]);
        ctx.fillStyle = g;
        ctx.strokeStyle = fierce ? '#9a4a10' : '#a87420';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.quadraticCurveTo(fl * 0.6, -15, fl, 0);
        ctx.quadraticCurveTo(fl * 0.6, 11, 0, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(150,100,30,.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(4, 0);
        ctx.lineTo(fl - 8, 0);
        ctx.stroke();
        if (ph >= 2 && i % 3 === 1) {
          ctx.save();
          ctx.translate(fl * 0.6, 0);
          ctx.rotate(-dir);
          angelEye(
            ctx,
            7.5,
            lx * side,
            ly,
            0.45 + 0.45 * Math.abs(Math.sin(t * 1.5 + i + k * 2)),
            fierce
          );
          ctx.restore();
        }
        ctx.restore();
        if (fierce && Math.random() < 0.012)
          part(
            'fire',
            e.x + side * (bx + cs * fl),
            e.y + cy + by + sn * fl,
            0,
            -60,
            0.6,
            9,
            'orange'
          );
      }
      // the arm and its coverts (small rounded feathers)
      ctx.strokeStyle = fierce ? '#8a3a10' : '#a07020';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let u = 0.15; u <= 1.001; u += 0.05) {
        const [x, y] = P(u);
        u < 0.16 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = fCol[1];
      ctx.lineWidth = 11;
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const u = 0.2 + i * 0.09,
          [x, y] = P(u);
        ctx.fillStyle = i % 2 ? fCol[0] : fCol[1];
        ctx.strokeStyle = 'rgba(160,110,40,.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(x + 4, y + 10, 15 - u * 6, 9, 0.5, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    };
    for (let k = 0; k < 3; k++)
      for (const side of [-1, 1]) {
        const [a0, a1, lm] = WINGS[k],
          ang = a0 + (a1 - a0) * open + Math.sin(t * 1.6 + k) * 0.05 * open;
        ctx.save();
        ctx.scale(side, 1);
        ctx.rotate(ang + (e.wing ? e.wing[side < 0 ? 0 : 1] * (1.15 - k * 0.15) : 0));
        ctx.translate(40, 0); // e.wing: extra swing of each side (the choir's dance)
        wing(210 * lm * (0.75 + 0.25 * open), k, side);
        ctx.restore();
      }
    // wheels within wheels: three golden rings turning on different axes, covered in eyes
    const rings = B.rings || [1, 1, 1];
    const RINGS = [
      [170, 0.35, 0.6, 0],
      [150, 1.2, -0.8, 1],
      [128, -0.7, 1.1, 2],
    ];
    const ringPts = (R, tilt, spin, i) => {
      const pts = [];
      for (let k = 0; k < 64; k++) {
        const a = (k / 64) * TAU;
        const x = Math.cos(a) * R,
          y = Math.sin(a) * R,
          z = 0;
        const ct = Math.cos(tilt + t * spin * 0.6),
          st = Math.sin(tilt + t * spin * 0.6);
        const y2 = y * ct,
          z2 = y * st;
        const cr = Math.cos(i * 1.1 + t * 0.2),
          sr = Math.sin(i * 1.1 + t * 0.2);
        pts.push([x * cr - y2 * sr, x * sr + y2 * cr, z2]);
      }
      return pts;
    };
    const drawRing = (pts, front, i) => {
      ctx.lineCap = 'round';
      for (let k = 0; k < 64; k++) {
        const p = pts[k],
          q = pts[(k + 1) % 64];
        if (p[2] + q[2] > 0 !== front) continue;
        const sh = 0.6 + (0.4 * ((p[2] + q[2]) / 2 / 170 + 1)) / 2;
        ctx.strokeStyle = '#6a4a10';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        ctx.lineTo(q[0], q[1]);
        ctx.stroke();
        ctx.strokeStyle = `rgb(${(255 * sh) | 0},${(200 * sh) | 0},${(80 * sh) | 0})`;
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,250,210,${0.6 * sh})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      // eyes along the ring
      for (let k = 0; k < 64; k += 8) {
        const p = pts[k];
        if (p[2] > 0 !== front) continue;
        ctx.save();
        ctx.translate(p[0], p[1]);
        const sc = 0.75 + (0.25 * (p[2] / 170 + 1)) / 2;
        ctx.scale(sc, sc);
        angelEye(
          ctx,
          9,
          lx,
          ly,
          (B.sing > 0 ? 1 : 0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + k + i * 3))) * (1 - shut),
          fierce
        );
        ctx.restore();
      }
    };
    const P3 = RINGS.map(([R, tilt, spin, i]) =>
      rings[i] ? ringPts(R, tilt, spin * (1 + (ph - 1) * 0.6), i) : null
    );
    P3.forEach((pts, i) => pts && drawRing(pts, false, i));
    // the core: a blazing eye in white fire
    const pulse = 0.5 + 0.5 * Math.sin(t * 3),
      cr = 52 + pulse * 6 + (B.sing > 0 ? 20 * (1 - B.sing / (B.singMax || 3.4)) : 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const cg = ctx.createRadialGradient(0, 0, 6, 0, 0, cr * 2.4);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.3, fierce ? 'rgba(255,190,110,.9)' : 'rgba(255,240,190,.9)');
    cg.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, cr * 2.4, 0, TAU);
    ctx.fill();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + t * 0.8,
        L = cr * (1.4 + 0.3 * Math.sin(t * 6 + i));
      ctx.fillStyle = 'rgba(255,230,160,.5)';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.12) * cr * 0.8, Math.sin(a - 0.12) * cr * 0.8);
      ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L);
      ctx.lineTo(Math.cos(a + 0.12) * cr * 0.8, Math.sin(a + 0.12) * cr * 0.8);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.scale(1.6, 1.6);
    angelEye(ctx, 24, lx, ly, (e.stun > 0 ? 0.15 : 0.9) * (1 - shut) + (B.wide || 0) * 0.3, fierce);
    ctx.restore();
    P3.forEach((pts, i) => pts && drawRing(pts, true, i));
    // halo above
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,236,160,${0.7 + 0.3 * pulse})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, -188, 92, 18, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.restore();
    // singing: rings of light pulsing out from the core
    if (B.sing > 0) {
      const k = 1 - B.sing / (B.singMax || 3.4);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const f = (t * 1.4 + i / 4) % 1;
        ctx.strokeStyle = `rgba(255,240,180,${(1 - f) * (0.4 + 0.5 * k)})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 60 + f * 380, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    }
    // phase change: a flash of white light
    if (tr > 0 && !B.intro) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,250,230,${Math.min(0.8, tr * 0.5)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 300, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  },
});
const SER_S = 1.9;
// once the Star Devourer has merged into it, the Seraph turns violet and black
const SER_FUSE = {
  n: 'Le Séraphin Dévoré',
  f: 'hue-rotate(245deg) saturate(1.5) brightness(.62) contrast(1.35)',
  aura: '176,77,255',
};
const serCore = e => ({ x: e.x, y: e.y - e.h / 2 });
// the shield blocks most of its holy attacks
function serGuard(w) {
  if (w.shield > 0) {
    sfx('shield');
    return true;
  }
  return false;
}
// one attack that costs several hearts counts as one hit for the stars
function hurtMany(n) {
  if (n <= 1) {
    hurtWizard();
    return;
  }
  G.hits = (G.hits || 0) + 1;
  G.hitHold = 1;
  try {
    for (let i = 0; i < n; i++) hurtWizard(true);
  } finally {
    G.hitHold = 0;
  }
}
function serHurt(n) {
  hurtMany(n);
}
// no damage while it changes phase, while it is sealed by its guardian eyes, or during a cinematic
function serShield(e) {
  const B = e.boss;
  if (!B) return false;
  const why =
    B.lock || B.trans > 0
      ? 'Invulnérable !'
      : B.sw4
        ? 'Invulnérable ! Détruis les épées !'
        : B.sealed
          ? 'Scellé ! Crève les yeux gardiens !'
          : '';
  if (!why) return false;
  if (!(e.shT > G.time)) {
    e.shT = G.time + 1.2;
    txt(e.x, e.y - e.h - 30, why, B.fused ? '#e0c2ff' : '#fff3b0', 26);
  }
  return true;
}
// guardian eyes orbiting the core: while one is alive, the big eye stays shut
function serSeal(e, n) {
  const B = e.boss;
  B.sealed = n;
  B.eyes = [];
  for (let i = 0; i < n; i++) {
    spawnEnemy('sEye');
    const o = G.enemies[G.enemies.length - 1];
    Object.assign(o, {
      core: e,
      a0: (i / n) * TAU,
      R: 250 + (i % 2) * 50,
      atkT: 2.5 + i * 0.5,
      void: !!B.fused,
      grow: 0,
    });
    B.eyes.push(o);
  }
  sfx('magic');
}
function upSEye(o, dt) {
  const e = o.core;
  if (!e || e.dead || !e.boss) {
    o.dead = true;
    return;
  }
  const B = e.boss,
    c = serCore(e);
  o.grow = Math.min(1, (o.grow || 0) + dt * 1.2);
  o.t = (o.t || 0) + dt;
  const a = o.a0 + B.t * (B.fused ? 0.5 : 0.35);
  o.x = c.x + Math.cos(a) * o.R * o.grow;
  o.y = c.y + Math.sin(a) * o.R * 0.72 * o.grow + o.h / 2;
  o.swing = Math.max(0, (o.swing || 0) - dt * 2);
  if (B.lock || B.trans > 0 || G.sq) return;
  o.atkT -= dt;
  if (o.atkT <= 0) {
    o.atkT = rnd(4, 6);
    o.swing = 1;
    eShotBoom(o.void ? 'void' : 'feather', o.x, o.y - o.h / 2, WZ[0].x + rnd(-80, 80), GROUND - 70);
  }
}
// a burning wheel that breaks off and rolls along the ground
function serWheel(e, side) {
  spawnEnemy('sWheel');
  const o = G.enemies[G.enemies.length - 1];
  Object.assign(o, {
    x: side < 0 ? -110 : W + 110,
    y: GROUND,
    dir: -side,
    v: e.boss.fused ? 330 : 280,
    void: !!e.boss.fused,
    roll: 0,
  });
  sfx('whoosh');
  G.shake = Math.max(G.shake, 8);
}
function upSWheel(o, dt) {
  const w = WZ[0];
  o.t = (o.t || 0) + dt;
  o.roll += (o.dir * dt * o.v) / 70;
  o.x += o.dir * o.v * dt;
  o.y = GROUND;
  if (Math.random() < 0.5)
    part(
      'fire',
      o.x - o.dir * 50,
      GROUND - rnd(10, 60),
      -o.dir * 60,
      -80,
      0.5,
      10,
      o.void ? 'purple' : 'orange'
    );
  if (!o.hitW && Math.abs(o.x - w.x) < 85) {
    o.hitW = 1;
    if (!serGuard(w)) serHurt(1);
    o.dead = true;
    burst(o.x, GROUND - 70, o.void ? '#b04dff' : '#ffd76e', 40, 500);
    G.shake = Math.max(G.shake, 18);
    sfx('boom');
  }
  if (o.x < -260 || o.x > W + 260) o.dead = true;
}
const SER_PATS = [
  null,
  ['feathers', 'pillars', 'gaze', 'feathers', 'pillars', 'gaze'],
  ['flap', 'wheel', 'cross', 'cherubs', 'feathers', 'pillars', 'wheel', 'cross'],
  ['sing', 'trumpets', 'stars', 'feathers', 'cross', 'sing', 'wheel', 'trumpets', 'pillars'],
  [
    'feathers',
    'devour',
    'pillars',
    'wheel',
    'cross',
    'trumpets',
    'adds',
    'stars',
    'flap',
    'devour',
    'gaze',
    'wheel',
  ],
];
// v4.5: the attacks only your shield can stop (pillars, beams, trumpets) never come twice in a row,
// and there is always at least a full shield reload between two of them
const SER_UB = new Set(['pillars', 'gaze', 'cross', 'trumpets']);
function serShCd() {
  const w = WZ[0],
    ls = circL(w),
    has = ls.includes('shield'),
    sp = has ? (cxOn(w) ? compile(w.cxc.l, 0, w.dark) : compW(w)) : null;
  const L = has ? LV(sp, 'shield') : 1,
    n = has ? sp.n.shield || 0 : 0;
  return (L >= 2 || n >= 2 ? 5 : 3) + 2;
}
function serPick(B, L) {
  const blocked = B.lastUB || G.time - (B.ubEnd == null ? -99 : B.ubEnd) < serShCd();
  // a shield attack that had to wait comes first, as soon as it is allowed again
  B.pend = (B.pend || []).filter(p => L.includes(p));
  if (!blocked && B.pend.length) {
    B.lastUB = true;
    return B.pend.shift();
  }
  for (let k = 0; k < L.length; k++) {
    const p = L[(B.pi = (B.pi || 0) + 1) % L.length];
    if (SER_UB.has(p) && blocked) {
      if (!B.pend.includes(p)) B.pend.push(p);
      continue;
    }
    B.lastUB = SER_UB.has(p);
    return p;
  }
  B.lastUB = false;
  return 'feathers';
}
const SER_PH = ['', 'Les Roues de Feu', 'Les Six Ailes', 'Le Jugement', 'Le Séraphin Dévoré'];
function serPhase(e, ph) {
  const B = e.boss;
  if (SER_UB.has(B.pat)) B.ubEnd = G.time;
  B.pend = [];
  B.ph = ph;
  B.trans = 2.4;
  B.pat = null;
  B.pi = 0;
  B.beams = [];
  B.sing = 0;
  B.pills = [];
  B.waves = [];
  G.flash = 0.7;
  G.shake = 24;
  sfx('horn');
  setTimeout(() => sfx('win'), 300);
  const c = serCore(e);
  if (ph === 2) {
    B.rings[2] = 0;
  }
  if (ph === 3) {
    B.rings[1] = 0;
  }
  if (ph >= 2 && ph <= 3)
    for (let i = 0; i < 26; i++)
      part(
        'chunk',
        c.x + rnd(-260, 260),
        c.y + rnd(-200, 200),
        rnd(-400, 400),
        rnd(-500, -100),
        1.6,
        0,
        '#ffd76e',
        { g: 900, w: rnd(10, 22), h: rnd(6, 12), vr: rnd(-8, 8) }
      );
  B.sealT = 2.6;
  B.sealN = ph === 1 ? 6 : ph === 2 ? 6 : 8;
}
// it lands: the wings spread, a thousand eyes open, a shockwave rolls over the clouds
function serLand(e) {
  const B = e.boss,
    c = serCore(e);
  B.intro = 0;
  G.shake = 30;
  G.flash = 0.45;
  sfx('horn');
  sfx('boom');
  for (let i = 0; i < 4; i++)
    part('ring', c.x, c.y, 0, 0, 0.7 + i * 0.15, 260 + i * 160, i % 2 ? '#ffffff' : '#ffd76e');
  for (let i = 0; i < 40; i++)
    part(
      'streak',
      c.x,
      GROUND - 10,
      (i % 2 ? 1 : -1) * rnd(600, 1300),
      rnd(-30, 0),
      0.7,
      3,
      '#fff6dc',
      { a: 0 }
    );
  banner('Le Séraphin', '');
}
// ---------- the fight ----------
function upSeraph(e, dt, slow) {
  const B = e.boss,
    w = WZ[0],
    ratio = e.hp / e.max;
  if (!B.ph) {
    B.rings = [1, 1, 1];
    e.x = W / 2;
    e.y = -420;
    serPhase(e, 1);
    B.trans = 3.4;
    B.intro = 1;
    G.flash = 0;
    B.beams = [];
  }
  // towers over the whole arena, slowly descending from the sky, then swaying gently
  const tx = W / 2 + Math.sin(B.t * 0.3) * 24,
    ty = 440 + Math.sin(B.t * 0.7) * 12;
  e.x += (tx - e.x) * Math.min(1, dt * 1.2);
  e.y += (ty - e.y) * Math.min(1, dt * 0.9);
  // phases (before the fusion: 66 % and 33 %; after: the final judgement QTE, its last stand, at 5 %)
  if (!B.fused) {
    const want = ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3;
    if (want > B.ph) serPhase(e, want);
  } else if (ratio <= 0.05 && !B.jq) {
    B.jq = 1;
    serJQStart(e);
    return;
  } // the last stand: at 5 % of its life
  if (!B.fused && !B.esDone && ratio <= 0.05 && !(B.trans > 0)) {
    e.hp = Math.max(e.hp, e.max * 0.05);
    if (B.esT > 0) B.esT -= dt;
    else {
      serSwordStart(e);
      return;
    }
  }
  if (B.trans > 0) {
    B.trans -= dt;
    if (B.intro && B.trans <= 0) serLand(e);
    return;
  }
  // the seal: guardian eyes at the start of every phase
  if (B.sealT > 0) {
    B.sealT -= dt;
    if (B.sealT <= 0) serSeal(e, B.sealN);
  }
  if (B.sealed) {
    const left = (B.eyes || []).filter(o => !o.dead && o.hp > 0).length;
    if (!left) {
      B.sealed = 0;
      B.patT = Math.max(B.patT || 0, 1.2);
      banner('Frappe l’œil !', '');
      sfx('break');
      G.shake = 16;
      const c = serCore(e);
      burst(c.x, c.y, B.fused ? '#e0c2ff' : '#fff3b0', 50, 600);
    }
  }
  const ph = B.ph,
    F = !!B.fused,
    sp = ph >= 4 ? 1.4 : ph === 3 ? 1.3 : ph === 2 ? 1.15 : 1;
  // pillars of light: a warning on the ground, then the column strikes
  for (const p of B.pills) {
    const t0 = p.t;
    p.t += dt * slow;
    if (t0 < 0 && p.t >= 0) sfx('tick');
    if (!p.hit && p.t >= p.warn) {
      p.hit = 1;
      G.shake = Math.max(G.shake, 7);
      sfx('boom');
      burst(p.x, GROUND - 6, p.v ? '#c27bff' : '#fff3b0', 16, 300);
      G.decals.push({
        x: p.x,
        r: 46,
        c: p.v ? 'rgba(60,10,90,.4)' : 'rgba(255,200,90,.35)',
        l: 4,
        ml: 4,
      });
      if (Math.abs(p.x - w.x) < 52 && !serGuard(w)) serHurt(1);
    }
  }
  B.pills = B.pills.filter(p => p.t < p.warn + 0.45);
  // gaze beams sweeping the ground
  for (const b of B.beams) {
    b.t += dt * slow;
    if (b.t >= b.warn) {
      const f = Math.min(1, (b.t - b.warn) / b.dur);
      b.x = b.x0 + (b.x1 - b.x0) * f;
      if (!b.hit && Math.abs(b.x - w.x) < 34) {
        b.hit = 1;
        if (!serGuard(w)) serHurt(1);
      }
      if (f >= 1) b.done = 1;
    }
  }
  B.beams = B.beams.filter(b => !b.done);
  // the seven trumpets: shockwaves from its heart
  const c = serCore(e),
    wd = Math.hypot(w.x - c.x, GROUND - 80 - c.y);
  for (const v of B.waves) {
    v.t += dt * slow;
    if (v.t < 0) continue;
    const r0 = v.r;
    v.r += 620 * dt * slow;
    if (!v.hit && r0 < wd && v.r >= wd) {
      v.hit = 1;
      if (!serGuard(w)) serHurt(1);
    }
  }
  B.waves = B.waves.filter(v => v.r < 1500);
  upSwords4(e, dt * slow);
  if (e.stun > 0) return;
  // patterns
  B.patT = (B.patT || 0) - dt * slow * sp;
  if (!B.pat && B.patT <= 0) {
    B.pat = serPick(B, SER_PATS[ph]);
    B.pt = 0;
    B.k = 0;
  }
  if (!B.pat) return;
  B.pt += dt * slow;
  const wing = s => [c.x + s * rnd(300, 520), c.y + rnd(-200, 60)],
    end = (t2, p) => {
      if (SER_UB.has(B.pat)) B.ubEnd = G.time;
      B.pat = null;
      B.patT = p;
    };
  if (B.pat === 'feathers') {
    // fans of feathers from both wings, converging on you: shoot them down!
    const vol = ph === 1 ? 2 : 3,
      n = 4 + Math.min(2, ph);
    if (B.pt > 0.4 + B.k * 0.75 && B.k < vol) {
      B.k++;
      e.swing = 1;
      sfx('whoosh');
      for (const s of [-1, 1]) {
        const [sx, sy] = wing(s);
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1) - 0.5;
          eShotBoom(
            F && i % 2 ? 'void' : 'feather',
            sx + rnd(-40, 40),
            sy + rnd(-40, 40),
            w.x + f * 360,
            GROUND - 60 + Math.abs(f) * 70,
            s
          );
        }
      }
    }
    if (B.k >= vol && B.pt > 1.4 + vol * 0.75) end(0, 1.4);
  } else if (B.pat === 'pillars') {
    if (B.k === 0) {
      B.k = 1;
      sfx('magic');
      const n = 2 + Math.min(ph, 3) + (F ? 1 : 0);
      for (let i = 0; i < n; i++)
        B.pills.push({
          x: clamp(w.x + (i === 0 ? 0 : rnd(-380, 380)), 60, W - 60),
          t: -i * 0.32,
          warn: 1.5,
          v: F,
        });
    }
    if (B.pt > 1 && B.pills.every(p => p.hit)) end(0, 1.3); // over when the last pillar has struck
  } else if (B.pat === 'gaze') {
    if (B.k === 0) {
      B.k = 1;
      const s = Math.random() < 0.5 ? -1 : 1;
      B.beams.push({
        t: 0,
        warn: 0.9,
        dur: 1.5 - Math.min(ph, 3) * 0.12,
        x0: s > 0 ? W - 40 : 40,
        x1: s > 0 ? 40 : W - 40,
        x: 0,
        v: F,
      });
    }
    if (!B.beams.length) end(0, 1.4);
  } else if (B.pat === 'cross') {
    // two beams, one from each side, crossing right on you
    if (B.k === 0) {
      B.k = 1;
      const d = 1.25 - (ph >= 3 ? 0.15 : 0);
      B.beams.push(
        { t: 0, warn: 1, dur: d, x0: 40, x1: Math.min(W - 40, w.x + 300), x: 0, v: F },
        { t: 0, warn: 1, dur: d, x0: W - 40, x1: Math.max(40, w.x - 300), x: 0, v: F }
      );
    }
    if (!B.beams.length) end(0, 1.6);
  } else if (B.pat === 'flap') {
    // a wing beat: a gale blows your spells away and pushes the monsters back, then a storm of feathers from both sides
    if (B.k === 0) {
      B.k = 1;
      G.shake = 26;
      sfx('whoosh');
      B.flap = 1;
      for (const p of G.projs) {
        p.vx = (p.x < w.x ? -1 : 1) * 900;
        p.vy = -300;
      }
      for (let i = 0; i < 60; i++)
        part(
          'streak',
          rnd(0, W),
          rnd(100, GROUND),
          (Math.random() < 0.5 ? -1 : 1) * 1200,
          0,
          0.6,
          3,
          '#ffffff',
          { a: 0 }
        );
      for (const o of G.enemies)
        if (
          !o.dead &&
          !EK[o.kind].boss &&
          !EK[o.kind].fly &&
          !EK[o.kind].sEye &&
          !EK[o.kind].sWheel
        )
          o.x += (o.x < w.x ? -1 : 1) * 160;
    }
    if (B.pt > 0.8 && B.k < 12 && B.pt > 0.8 + B.k * 0.16) {
      B.k++;
      for (const s of [-1, 1])
        eShot(
          F && B.k % 3 === 0 ? 'void' : 'feather',
          s < 0 ? -30 : W + 30,
          rnd(GROUND - 380, GROUND - 120),
          w.x,
          GROUND - rnd(40, 120)
        );
    }
    if (B.pt > 3.4) end(0, 1.6);
  } else if (B.pat === 'wheel') {
    if (B.k === 0) {
      B.k = 1;
      const s = Math.random() < 0.5 ? -1 : 1;
      serWheel(e, s);
      if (ph >= 3) {
        const s2 = -s;
        setTimeout(() => {
          if (!e.dead && !G.sq) serWheel(e, s2);
        }, 900);
      }
    }
    if (B.pt > 3) end(0, 1.2);
  } else if (B.pat === 'cherubs' || B.pat === 'adds') {
    if (B.k === 0) {
      B.k = 1;
      const n = 3 + (ph >= 3 ? 1 : 0);
      for (let i = 0; i < n; i++)
        spawnEnemy(F && i % 2 ? VOIDADDS[(Math.random() * VOIDADDS.length) | 0] : 'cherub');
    }
    if (B.pt > 1.4) end(0, 1.8);
  } else if (B.pat === 'stars') {
    // stars torn from the sky, falling from the top of the screen onto you
    if (B.k === 0) {
      B.k = 1;
    }
    const n = ph >= 4 ? 8 : 6;
    if (B.k <= n && B.pt > 0.5 + B.k * 0.28) {
      B.k++;
      const tx2 = clamp(w.x + rnd(-260, 260) * (B.k % 3 ? 1 : 0.2), 40, W - 40);
      eShot('star', W / 2 + rnd(-200, 200), -40, tx2, GROUND - 20);
    }
    if (B.pt > 1 + n * 0.28 + 1.2) end(0, 1.4);
  } else if (B.pat === 'trumpets') {
    if (B.k === 0) {
      B.k = 1;
      banner('Lève ton bouclier (✦) !', '');
      sfx('horn');
      for (let i = 0; i < 7; i++) B.waves.push({ t: -1.3 - i * 0.42, r: 60, v: F });
    }
    if (!B.waves.length && B.pt > 2) end(0, 1.6);
  } else if (B.pat === 'sing' || B.pat === 'devour') {
    // v4.5: the four swords appear at once; break them all within 6.6 s to cancel the attack (the angel cannot be hurt meanwhile)
    banner('Détruis les épées !', 'Avant qu’elles ne s’abattent');
    G.flash = 0.6;
    G.shake = 26;
    if (F) dvSfx('roar');
    else sfx('horn');
    serSwords4(e, F);
    B.pat = 'swords';
  } else if (B.pat === 'swords') {
    if (!B.sw4) end(0, B.sw4Won ? 2 : 3);
  }
}
// ---------- the Judgement (failed interruption): four swords appear around the wizard and strike all at once ----------
// Each one is as tough as 2 normal balls (a big ball breaks one alone, little balls need several). The ones left pierce any shield: 1 heart each.
// v4.5: how much a ball can break (swords, enemy shots): its damage (with the drawings' multipliers) and its size
function ballPow(p) {
  return clamp((p.dmg / 20) * Math.sqrt(Math.max(1, p.r / 11)), 0.15, 8);
}
// a ball hits something breakable: it spends its power on it; with power left it flies on and can break more
function clashHit(p, need) {
  const pw = p.clash != null ? p.clash : ballPow(p),
    used = Math.min(pw, need);
  p.clash = pw - used;
  if (p.clash < 0.15) {
    if ((p.pierce || 0) > 0) {
      p.pierce--;
      p.clash = ballPow(p);
    } else return { done: used, gone: true };
  }
  return { done: used, gone: false };
}
function serSwords4(e, F) {
  const B = e.boss,
    w = WZ[0],
    cy = GROUND - 90;
  B.sw4 = [
    [-380, -300],
    [380, -300],
    [-540, -60],
    [540, -60],
  ].map(([dx, dy], i) => ({
    x: clamp(w.x + dx, 70, W - 70),
    y: cy + dy,
    hp: 2,
    t: -i * 0.12,
    dead: 0,
    F,
  }));
  B.sw4T = 0;
  B.sw4Aim = 6.6;
  B.sw4Won = 0;
  B.singMax = 6.6;
  B.sing = 6.6;
  G.shake = Math.max(G.shake, 20);
  for (const s of B.sw4) {
    part('ring', s.x, s.y, 0, 0, 0.5, 120, F ? '#c27bff' : '#ffd76e');
    burst(s.x, s.y, F ? '#e0c2ff' : '#fff3b0', 18, 300);
  }
  dvSfx('charge');
}
const SW4_RUSH = 0.26;
function upSwords4(e, dt) {
  const B = e.boss;
  if (!B.sw4) return;
  const w = WZ[0],
    tx = w.x,
    ty = GROUND - 90,
    AIM = B.sw4Aim || 6.6;
  B.sw4T += dt;
  B.sing = Math.max(0, AIM - B.sw4T);
  for (const s of B.sw4) {
    s.t += dt;
    if (s.dead) continue;
    if (B.sw4T < AIM) {
      // your spells can break them while they take aim
      for (const p of G.projs) {
        if (p.dead || p.owner !== w || s.t < 0.2) continue;
        if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + 70 && !(p.swHit && p.swHit.has(s))) {
          const r = clashHit(p, s.hp);
          s.hp -= r.done;
          s.flash = 0.15;
          burst(s.x, s.y, s.F ? '#e0c2ff' : '#fff3b0', 10, 260);
          sfx('clash');
          if (r.gone) end(p, s.x, s.y, 'air');
          else (p.swHit = p.swHit || new Set()).add(s);
          if (s.hp <= 0.01) {
            s.dead = 1;
            dvSfx('shatter');
            burst(s.x, s.y, s.F ? '#c27bff' : '#ffd76e', 40, 520);
            G.shake = Math.max(G.shake, 10);
          }
          break;
        }
      }
    } else {
      // all together, straight at you
      if (!s.x0) {
        s.x0 = s.x;
        s.y0 = s.y;
      }
      const k = Math.min(1, (B.sw4T - AIM) / SW4_RUSH);
      s.x = s.x0 + (tx - s.x0) * k * k;
      s.y = s.y0 + (ty - s.y0) * k * k;
      if (Math.random() < 0.8)
        part(
          'streak',
          s.x,
          s.y,
          (s.x0 - tx) * 0.6,
          (s.y0 - ty) * 0.6,
          0.25,
          3,
          s.F ? '#e0c2ff' : '#fff3b0',
          { a: Math.atan2(ty - s.y0, tx - s.x0) }
        );
    }
    if (s.flash > 0) s.flash -= dt;
  }
  // every sword broken before the strike: the attack is cancelled and the angel reels
  if (B.sw4T < AIM && B.sw4.every(s => s.dead)) {
    const c = serCore(e);
    B.sw4 = null;
    B.sw4R = 0;
    B.sing = 0;
    B.sw4Won = 1;
    e.stun = 1.4;
    sfx('break');
    sfx('lvl');
    G.shake = 18;
    burst(c.x, c.y, B.fused ? '#e0c2ff' : '#fff3b0', 40, 460);
    banner('Attaque annulée !', '');
    return;
  }
  if (B.sw4T >= AIM && !B.sw4R) {
    B.sw4R = 1;
    sfx('whoosh');
    dvSfx('beam');
  }
  if (B.sw4T >= AIM + SW4_RUSH) {
    const n = B.sw4.filter(s => !s.dead).length;
    if (n) {
      G.flash = 0.6;
      G.shake = 30;
      G.hitstop = 0.12;
      dvSfx('parry');
      sfx('boom');
      burst(tx, ty, '#ff6a6a', 40, 520);
      serHurt(n);
    } else sfx('lvl');
    B.sw4 = null;
    B.sw4R = 0;
    B.sing = 0;
  }
}
function drawSwords4(e) {
  const B = e.boss;
  if (!B || !B.sw4) return;
  const w = WZ[0],
    tx = w.x,
    ty = GROUND - 90,
    t = G.time,
    AIM = B.sw4Aim || 6.6,
    aim = B.sw4T < AIM;
  for (const s of B.sw4) {
    if (s.dead || s.t < 0) continue;
    const ang = Math.atan2(ty - s.y, tx - s.x),
      k = Math.min(1, s.t / 0.35),
      L = 360;
    if (aim) {
      // a warning line towards you, redder as the strike comes
      const u = B.sw4T / AIM;
      ctx.save();
      ctx.strokeStyle = `rgba(255,${(120 - 90 * u) | 0},${(120 - 90 * u) | 0},${0.25 + 0.5 * u})`;
      ctx.lineWidth = 2 + 3 * u;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -t * 120;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(s.x + (aim ? Math.sin(t * 40 + s.x) * 2 * (B.sw4T / AIM) : 0), s.y);
    ctx.scale(0.8 * k, 0.8 * k);
    drawSwordTip(
      Math.cos(ang) * L * 0.55,
      Math.sin(ang) * L * 0.55,
      ang,
      L,
      (2 - s.hp) / 2,
      t,
      0.5 + 0.5 * Math.sin(t * 8),
      s.F ? SWPAL.void : null
    );
    ctx.restore();
    if (s.flash > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,255,255,${s.flash * 4})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 80, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    if (aim) {
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      ctx.fillRect(s.x - 34, s.y - 126, 68, 10);
      ctx.fillStyle = s.F ? '#e0c2ff' : '#ffd76e';
      ctx.fillRect(s.x - 33, s.y - 125, 66 * clamp(s.hp / 2, 0, 1), 8);
    }
  }
  if (aim) {
    // the time left before they strike
    const left = Math.max(0, AIM - B.sw4T),
      u = 1 - left / AIM;
    ctx.save();
    ctx.font = '900 44px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(20,0,10,.8)';
    ctx.fillStyle = `rgb(255,${(230 - 170 * u) | 0},${(180 - 150 * u) | 0})`;
    const txt2 = left.toFixed(1).replace('.', ',') + ' s';
    ctx.strokeText(txt2, W / 2, 150);
    ctx.fillText(txt2, W / 2, 150);
    ctx.restore();
  }
}
// ---------- the Seraph's attacks drawn in front of the wizard: pillars, beams, trumpets ----------
function seraphFx(e) {
  const B = e.boss || {},
    c = serCore(e),
    w = WZ[0];
  drawSwords4(e);
  ctx.save();
  for (const p of B.pills || []) {
    const cA = p.v ? '200,120,255' : '255,220,120',
      cB = p.v ? '235,200,255' : '255,255,235';
    if (p.t < p.warn) {
      // v4.5: a warning you cannot miss, even on the bright clouds: a red column where it will strike, a "!" at the top,
      // a red target on the ground, and a light falling down the column that lands when the pillar strikes
      const k = clamp(p.t / p.warn, 0, 1),
        pul = 0.5 + 0.5 * Math.sin(G.time * (10 + 14 * k)),
        x = p.x;
      ctx.save();
      ctx.fillStyle = `rgba(255,30,40,${0.07 + 0.16 * k})`;
      ctx.fillRect(x - 52, 0, 104, GROUND);
      ctx.lineWidth = 3;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -G.time * 90;
      for (const dx of [-52, 52]) {
        ctx.strokeStyle = 'rgba(60,0,10,.55)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(x + dx, 0);
        ctx.lineTo(x + dx, GROUND);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255,50,60,${0.55 + 0.4 * pul})`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(255,40,40,${0.25 + 0.35 * k * pul})`;
      ctx.strokeStyle = '#3a0008';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(x, GROUND - 2, 56, 14, 0, 0, TAU);
      ctx.stroke();
      ctx.fill();
      ctx.strokeStyle = '#ff3a3a';
      ctx.lineWidth = 3;
      ctx.stroke();
      const by = k * (GROUND - 10);
      ctx.fillStyle = `rgba(${cB},.95)`;
      ctx.shadowColor = '#ff3a3a';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(x, by, 9 + 5 * k, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ff2a3a';
      ctx.strokeStyle = '#3a0008';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 22, 78);
      ctx.lineTo(x + 22, 78);
      ctx.lineTo(x, 116);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 24px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, 102);
      ctx.restore();
    } else {
      const f = (p.t - p.warn) / 0.45;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(p.x - 60, 0, p.x + 60, 0);
      g.addColorStop(0, `rgba(${cA},0)`);
      g.addColorStop(0.5, `rgba(${cB},${1 - f})`);
      g.addColorStop(1, `rgba(${cA},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(p.x - 60, 0, 120, GROUND + 10);
      ctx.restore();
    }
  }
  for (const b of B.beams || []) {
    if (b.t < b.warn) {
      ctx.strokeStyle = `rgba(255,80,60,${0.3 + 0.5 * (b.t / b.warn)})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(c.x, c.y);
      ctx.lineTo(b.x0, GROUND);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      const x = b.x;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [lw, col] of b.v
        ? [
            [40, 'rgba(150,40,255,.35)'],
            [18, 'rgba(210,150,255,.85)'],
            [6, 'rgba(255,240,255,1)'],
          ]
        : [
            [40, 'rgba(255,170,60,.35)'],
            [18, 'rgba(255,230,150,.85)'],
            [6, 'rgba(255,255,255,1)'],
          ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(x, GROUND - 4);
        ctx.stroke();
      }
      const g = ctx.createRadialGradient(x, GROUND - 6, 2, x, GROUND - 6, 70);
      g.addColorStop(0, 'rgba(255,255,230,.9)');
      g.addColorStop(1, b.v ? 'rgba(150,40,255,0)' : 'rgba(255,150,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, GROUND - 6, 70, 0, TAU);
      ctx.fill();
      ctx.restore();
      if (Math.random() < 0.6)
        part('fire', x, GROUND - 8, rnd(-40, 40), -120, 0.5, 10, b.v ? 'purple' : 'orange');
    }
  }
  for (const v of B.waves || []) {
    if (v.t < 0) {
      if (v.t > -0.5) {
        ctx.strokeStyle = `rgba(255,240,180,${0.5 + 0.5 * Math.sin(G.time * 30)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 80, 0, TAU);
        ctx.stroke();
      }
      continue;
    }
    const a = Math.max(0, 1 - v.r / 1500);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, al] of [
      [34, 0.25],
      [12, 0.7],
      [4, 1],
    ]) {
      ctx.strokeStyle = v.v ? `rgba(200,130,255,${al * a})` : `rgba(255,230,150,${al * a})`;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.arc(c.x, c.y, v.r, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  // the gale of the wing beat
  if (B.flap > 0) {
    B.flap = Math.max(0, B.flap - (G.dtR || 0.016));
    ctx.fillStyle = `rgba(255,255,255,${0.25 * B.flap})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}
// once fused: tentacles hanging into the clouds, void wounds on the wings, the Devourer's maw around the eye
function seraphFusedFx(e) {
  const B = e.boss;
  if (!B || !B.fused) return;
  const c = serCore(e),
    t = G.time,
    S = e.sS || SER_S;
  ctx.save();
  for (let i = 3; i >= 0; i--) {
    const s = i % 2 ? 1 : -1,
      lay = i >> 1,
      sx = c.x + (s * (60 + lay * 70) * S) / 1.9,
      sy = c.y + (120 * S) / 1.9,
      ex = c.x + (s * (300 + lay * 260 + Math.sin(t * 0.6 + i) * 40) * S) / 1.9,
      ey = GROUND + 10;
    const mx = (sx + ex) / 2 + s * 90 + Math.sin(t * 0.9 + i * 2) * 50,
      my = (sy + ey) / 2 + Math.cos(t * 0.7 + i) * 30;
    dvTentacle(ctx, sx, sy, mx, my, ex, ey, ((70 - lay * 16) * S) / 1.9, s, t, i, lay === 1);
  }
  // wounds onto deep space on the wings
  for (const [dx, dy, r, a] of [
    [-430, -150, 46, 0.4],
    [-300, 40, 34, -0.3],
    [380, -120, 50, -0.5],
    [520, 30, 30, 0.2],
    [-560, -40, 26, 0.1],
    [250, -260, 32, 0.6],
  ]) {
    const x = c.x + (dx * S) / 1.9,
      y = c.y + (dy * S) / 1.9,
      rr = (r * S) / 1.9;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#3a0c22';
    ctx.beginPath();
    ctx.ellipse(0, 0, rr * 1.3, rr * 0.62, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#05010e';
    ctx.beginPath();
    ctx.ellipse(0, 0, rr, rr * 0.45, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = k % 2 ? '#b8e8ff' : '#ffd0f0';
      ctx.fillRect(Math.sin(k * 7 + dx) * rr * 0.7, Math.cos(k * 5 + dy) * rr * 0.3, 2, 2);
    }
    ctx.strokeStyle = `rgba(200,120,255,${0.5 + 0.3 * Math.sin(t * 2 + dx)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, rr * 1.05, rr * 0.5, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  // a ring of hooked teeth around the eye, opening wide when it devours
  const mo = B.sing > 0 ? 0.4 + 0.6 * (1 - B.sing / B.singMax) : 0.15,
    R = ((110 + 50 * mo) * S) / 1.9;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.strokeStyle = '#3a0c22';
  ctx.lineWidth = (22 * S) / 1.9;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + t * 0.3;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(R - 4, 0);
    ctx.fillStyle = '#efe4d2';
    ctx.strokeStyle = '#2a0610';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.quadraticCurveTo(-14 - 10 * mo, -2, -22 - 16 * mo, 4);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

/* ===== v4.0: the Seraph falls, the Star Devourer comes back, they merge; then the final judgement ===== */
// G.sq is a scripted sequence: while it runs, the normal game update is paused (like the Devourer's QTE)
function serFall(e) {
  const B = e.boss;
  if (B.fused || G.sq) return;
  B.lock = 1;
  B.sing = 0;
  B.pat = null;
  B.pills = [];
  B.beams = [];
  B.waves = [];
  B.sw4 = null;
  B.sealed = 0;
  e.hp = 1;
  serClear(e);
  // the Devourer, badly beaten: cracked all over, most of its eyes gone
  const st = { kind: 'devourer', x: W / 2, y: 420, w: 300, h: 300, t: 0, hp: 1, max: 1 };
  devourerIntro(st);
  st.shielded = false;
  st.dv.intro = 0;
  st.dv.ph = 3;
  st.dv.crack = 1;
  st.dv.eyes = st.dv.eyes.filter((_, i) => i % 3 === 0);
  st.dv.mouth = st.dv.mouthT = 0.55;
  G.letterbox = 99;
  G.banner = null;
  G.sq = { k: 'fall', t: 0, e, dv: st, ev: {} };
  sfx('horn');
}
// clears the arena: shots, spells, ground effects, minions of the boss
function serClear(e) {
  G.projs.length = 0;
  G.eprojs.length = 0;
  G.zones.length = 0;
  G.bolts.length = 0;
  G.cast.length = 0;
  G.firing = false;
  for (const o of G.enemies)
    if (o !== e && !o.dead) {
      o.dead = true;
      burst(o.x, o.y - o.h / 2, '#fff3b0', 14, 260);
    }
  G.enemies = G.enemies.filter(o => o === e);
  G.spawnQ = [];
  if (e.boss) e.boss.eyes = [];
  // a clean screen for the Seraph's big moments: no summons, plants, scorch marks, lights or floating words left frozen on the screen
  for (const m of G.minions || []) burst(m.x, (m.y || GROUND) - 30, '#fff3b0', 10, 200);
  for (const k of ['minions', 'plants', 'decals', 'lights', 'texts'])
    if (Array.isArray(G[k])) G[k].length = 0;
  for (const p of G.parts) p.l = Math.min(p.l, 0.15);
}
function upSQ(dt) {
  const Q = G.sq;
  Q.t += dt;
  const e = Q.e;
  if (e) {
    e.t = (e.t || 0) + dt;
    if (e.boss) e.boss.t += dt;
  }
  const once = k => (Q.ev[k] ? false : (Q.ev[k] = 1));
  if (Q.k === 'fall') {
    const B = e.boss,
      T = Q.t,
      st = Q.dv,
      ez = k => k * k * (3 - 2 * k);
    st.t += dt;
    st.dv.t += dt;
    st.dv.mouth += (st.dv.mouthT - st.dv.mouth) * Math.min(1, dt * 4);
    for (const s of st.dv.eyes) {
      s.ph += dt * s.sp;
      s.open = Math.sin(s.ph * 3) > -0.9 ? 1 : 0;
    }
    // the angel collapses, wakes up in pain when it is attacked, then is overwhelmed
    B.dying =
      T < 2.4
        ? ez(T / 2.4)
        : T < 5.2
          ? 1
          : T < 9.2
            ? 0.45 + 0.1 * Math.sin(T * 9)
            : T < 10.3
              ? 1
              : clamp(1 - (T - 10.3) / 1.6, 0, 1);
    B.wide = T > 5.2 && T < 9.2 ? 1 : 0;
    e.t -= dt * 0.85 * B.dying;
    const pinned = T > 7.7 && T < 9.2;
    e.y = 440 + 170 * B.dying;
    e.x = W / 2 + (B.wide ? (pinned ? rnd(-2, 2) : rnd(-7, 7)) : 0);
    const c = serCore(e),
      R0 = FALL_RIFT;
    if (T < 2.6 && Math.random() < 0.8)
      part(
        'chunk',
        c.x + rnd(-560, 560),
        c.y + rnd(-320, 60),
        rnd(-60, 60),
        rnd(10, 60),
        2.6,
        0,
        '#fff8e8',
        { g: 90, w: rnd(14, 26), h: rnd(5, 8), vr: rnd(-3, 3) }
      );
    if (T > 2.6 && once('rift')) {
      dvSfx('crack');
      G.shake = 24;
    }
    if (T > 2.6 && T < 4.2 && Math.random() < 0.3) {
      G.shake = Math.max(G.shake, 10);
      dvSfx('crack');
    }
    // 1. inside the rift, its maw charges a star of energy
    if (T > 3.6 && once('charge')) {
      dvSfx('drone');
      sfx('fireup');
    }
    if (T > 3.6 && T < 5.2) {
      for (let i = 0; i < 3; i++) {
        const a = rnd(0, TAU),
          r = rnd(120, 300);
        part(
          'spark',
          R0[0] + Math.cos(a) * r,
          R0[1] + Math.sin(a) * r,
          -Math.cos(a) * r * 2.4,
          -Math.sin(a) * r * 2.4,
          0.4,
          rnd(2, 5),
          Math.random() < 0.5 ? '#ff9de2' : '#ffffff'
        );
      }
      G.shake = Math.max(G.shake, 3 + (T - 3.6) * 4);
    }
    // 2. the laser from its maw strikes the angel
    if (T > 5.2 && once('laser')) {
      dvSfx('beam');
      dvSfx('roar');
      G.shake = 34;
      G.flash = 0.4;
      sfx('horn');
    }
    if (T > 5.2 && T < 6.9) {
      G.shake = Math.max(G.shake, 10);
      if (Math.random() < 0.9)
        burst(
          c.x + rnd(-160, 160),
          c.y + rnd(-120, 120),
          Math.random() < 0.5 ? '#ff6ac8' : '#fff3b0',
          6,
          320
        );
    }
    // 3. a tentacle lashes out of the rift and grabs it
    if (T > 6.9 && once('tent')) {
      dvSfx('crack');
      G.shake = 22;
    }
    if (T > 7.7 && once('grab')) {
      G.shake = 36;
      sfx('thud');
      dvSfx('roar');
    }
    if (T > 8.95 && once('snap')) {
      sfx('whoosh');
      G.shake = 30;
    }
    if (T > 9.2 && once('impact')) {
      G.shake = 60;
      G.flash = 0.6;
      sfx('boom');
      dvSfx('shatter');
      burst(c.x, c.y, '#c27bff', 60, 700);
      for (let i = 0; i < 3; i++)
        part('ring', c.x, c.y, 0, 0, 0.5 + i * 0.12, 220 + i * 150, i % 2 ? '#ffffff' : '#b04dff');
    }
    // 4. the Devourer bursts out all at once, coils around the angel and merges into it
    if (T > 8.4 && once('burst')) {
      dvSfx('roar');
      dvSfx('shatter');
      G.shake = 50;
      G.flash = 0.5;
      banner('Le Dévoreur d’Étoiles', '');
      for (let i = 0; i < 30; i++)
        part(
          'chunk',
          R0[0],
          R0[1],
          rnd(-500, 500),
          rnd(-500, 300),
          1.4,
          0,
          Math.random() < 0.5 ? '#3a0c22' : '#7a3a8a',
          { g: 600, w: rnd(8, 20), h: rnd(6, 14), vr: rnd(-8, 8) }
        );
    }
    if (T > 8.9 && T < 9.25) {
      const P = fallDevPos(Q);
      for (let i = 0; i < 3; i++)
        part(
          'spark',
          P.px + rnd(-30, 30),
          P.py + rnd(-30, 30),
          rnd(-60, 60),
          rnd(-60, 60),
          0.7,
          rnd(3, 7),
          i % 2 ? '#c27bff' : '#ff6ac8'
        );
      G.shake = Math.max(G.shake, 8 + (T - 8.4) * 6);
      if (once('coil')) {
        sfx('evil');
        sfx('whoosh');
      }
    }
    if (T > 9.35 && T < 10.15) {
      for (let i = 0; i < 6; i++) {
        const a = rnd(0, TAU),
          r = rnd(250, 650),
          sp = r * 1.6;
        part(
          'spark',
          c.x + Math.cos(a) * r,
          c.y + Math.sin(a) * r * 0.7,
          -Math.cos(a) * sp,
          -Math.sin(a) * sp * 0.7,
          0.4,
          rnd(3, 6),
          i % 2 ? '#c27bff' : '#fff3b0'
        );
      }
    }
    if (T > 10.15 && once('implode')) {
      G.flash = 1;
      dvSfx('shatter');
    }
    if (T > 10.3 && once('fused')) {
      B.fused = 1;
      B.rings = [1, 0, 0];
      e.hp = e.max;
      G.flash = 1;
      G.shake = 60;
      sfx('boom');
      dvSfx('roar');
      const heal = Math.min(3, G.maxHearts - G.hearts);
      G.hearts += heal;
      if (heal) txt(WZ[0].x, GROUND - 230, '+' + heal + ' ♥', '#ff6fae', 44);
      banner('Le Séraphin Dévoré', '');
      burst(c.x, c.y, '#c27bff', 90, 900);
      burst(c.x, c.y, '#ffffff', 50, 700);
      for (let i = 0; i < 5; i++)
        part('ring', c.x, c.y, 0, 0, 0.6 + i * 0.15, 200 + i * 140, i % 2 ? '#ffffff' : '#b04dff');
      for (let i = 0; i < 50; i++)
        part(
          'streak',
          c.x,
          GROUND - 10,
          (i % 2 ? 1 : -1) * rnd(600, 1400),
          rnd(-30, 0),
          0.7,
          3,
          '#e0c2ff',
          { a: 0 }
        );
    }
    if (T > 12.5) {
      G.sq = null;
      G.letterbox = 0;
      B.lock = 0;
      B.dying = 0;
      B.wide = 0;
      serPhase(e, 4);
      B.trans = 1.2;
      B.sealN = 8;
      B.sealT = 1.8;
      updUI();
    }
    return;
  }
  if (Q.k === 'jq') return upJQ(dt);
  if (Q.k === 'fin') return upFin(dt);
  if (Q.k === 'bin') return upBossIn(dt);
}
// drawn in the arena (after particles): darkness, the rift, the broken Devourer and its attack
function drawSQ() {
  const Q = G.sq;
  if (!Q) return;
  if (Q.k === 'jq') return drawJQ();
  if (Q.k === 'bin') return drawBossIn();
  if (Q.k !== 'fall') return;
  const T = Q.t,
    e = Q.e,
    c = serCore(e),
    t = G.time,
    [rx, ry] = FALL_RIFT;
  const dark = clamp((T - 2.4) / 1.5, 0, 1) * (T < 10.3 ? 1 : clamp(1 - (T - 10.3) / 1.5, 0, 1));
  if (dark > 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(25,0,45,${0.62 * dark})`);
    g.addColorStop(1, `rgba(25,0,45,${0.25 * dark})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  // the rift in the sky
  const rk = clamp((T - 2.6) / 1.4, 0, 1) * (T < 9 ? 1 : clamp(1 - (T - 9) / 1.5, 0, 1)),
    rke = 1 - Math.pow(1 - rk, 3);
  if (rk > 0)
    drawRift(rx, ry, rke, t, T, () => {
      // its maw, seen through the rift: rings of hooked teeth around a burning throat, and eyes in the dark
      const mo = clamp((T - 3.4) / 0.6, 0, 1) * (T < 8.4 ? 1 : 0);
      if (mo <= 0) return;
      const R = 95 * mo,
        la = Math.atan2(c.y - ry, c.x - rx) + 0.45;
      const fl = ctx.createRadialGradient(0, 0, R, 0, 0, R + 70);
      fl.addColorStop(0, '#3a0c22');
      fl.addColorStop(1, 'rgba(58,12,34,0)');
      ctx.fillStyle = fl;
      ctx.beginPath();
      ctx.arc(0, 0, R + 70, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#4a1430';
      ctx.beginPath();
      ctx.arc(0, 0, R + 26, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#7a2a4a';
      ctx.lineWidth = 4;
      ctx.stroke();
      const tg = ctx.createRadialGradient(0, 0, 4, 0, 0, R);
      tg.addColorStop(0, '#ffe0f4');
      tg.addColorStop(0.3, '#ff3a8a');
      tg.addColorStop(0.7, '#6a0a2a');
      tg.addColorStop(1, '#1a0008');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, TAU);
      ctx.fill();
      for (let ring = 0; ring < 2; ring++)
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU + t * (ring ? -0.3 : 0.4) + ring * 0.17,
            rr = ring ? R * 0.62 : R + 6,
            sz = ring ? 0.6 : 1;
          ctx.save();
          ctx.rotate(a);
          ctx.translate(rr, 0);
          ctx.scale(sz, sz);
          const gT = ctx.createLinearGradient(0, 0, -26, 0);
          gT.addColorStop(0, '#d8c8b0');
          gT.addColorStop(1, '#fffaf0');
          ctx.fillStyle = gT;
          ctx.strokeStyle = '#2a0610';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.quadraticCurveTo(-14, -2, -26, 4);
          ctx.lineTo(0, 7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      for (const [ex, ey, er] of [
        [-170, -30, 18],
        [150, -46, 16],
        [-110, 66, 13],
        [120, 58, 14],
        [-230, 20, 10],
        [220, 10, 11],
      ]) {
        ctx.save();
        ctx.translate(ex * mo, ey * mo);
        dvEye(ctx, er * mo, Math.cos(la), Math.sin(la), 0.9, true, t, ex | 0);
        ctx.restore();
      }
    });
  // 1. a star of energy charging in front of its maw
  if (T > 3.6 && T < 5.4) {
    const k = clamp((T - 3.6) / 1.6, 0, 1),
      R = 14 + 90 * k * k + Math.sin(t * 30) * 4;
    ctx.save();
    ctx.translate(rx, ry);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 2.4);
    g.addColorStop(0, 'rgba(255,255,255,.95)');
    g.addColorStop(0.3, 'rgba(255,110,200,.75)');
    g.addColorStop(1, 'rgba(176,77,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, R * 2.4, 0, TAU);
    ctx.fill();
    ctx.rotate(t * 3);
    ctx.fillStyle = '#ffd0f0';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.42 : R,
        a = -Math.PI / 2 + (i * Math.PI) / 5;
      i
        ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
  // 2. the laser, from its maw into the angel
  if (T > 5.2 && T < 7) {
    const k = Math.min(1, (T - 5.2) / 0.15) * (T < 6.8 ? 1 : (7 - T) / 0.2),
      W0 = 150 * k + Math.sin(t * 50) * 10,
      ang = Math.atan2(c.y - ry, c.x - rx),
      L = Math.hypot(c.x - rx, c.y - ry);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(rx, ry);
    ctx.rotate(ang);
    for (const [wf, col] of [
      [1.7, 'rgba(176,77,255,.22)'],
      [1, 'rgba(255,70,190,.65)'],
      [0.55, 'rgba(255,170,235,.9)'],
      [0.2, 'rgba(255,255,255,1)'],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20,
          w2 = (W0 * wf * (0.5 + 0.5 * f)) / 2 + Math.sin(t * 40 + f * 18) * 6 * wf;
        i ? ctx.lineTo(f * L, -w2) : ctx.moveTo(0, -w2);
      }
      for (let i = 20; i >= 0; i--) {
        const f = i / 20,
          w2 = (W0 * wf * (0.5 + 0.5 * f)) / 2 + Math.sin(t * 37 + f * 15 + 2) * 6 * wf;
        ctx.lineTo(f * L, w2);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,230,255,.85)';
    ctx.lineWidth = 2.5;
    for (let n = 0; n < 3; n++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20,
          y = Math.sin(f * 14 + t * 30 + n * 2.1) * W0 * 0.45 + rnd(-4, 4);
        i ? ctx.lineTo(f * L, y) : ctx.moveTo(0, y);
      }
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fl = ctx.createRadialGradient(c.x, c.y, 4, c.x, c.y, 260);
    fl.addColorStop(0, 'rgba(255,255,255,.9)');
    fl.addColorStop(0.4, 'rgba(255,110,200,.6)');
    fl.addColorStop(1, 'rgba(120,40,255,0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 260, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // 3. a tentacle lashes out of the rift and coils around the angel
  if (T > 6.9 && T < 9.7) {
    // several tentacles burst out along the rift, grab the angel and pin it down; then they pull the Devourer
    // out of the rift like a slingshot: stretched back… and snapped onto the angel
    const P = fallDevPos(Q),
      ez = k => k * k * (3 - 2 * k),
      rot = -0.45,
      cr = Math.cos(rot),
      sr = Math.sin(rot);
    const offs = [-300, -150, -20, 130, 280],
      grabs = [
        [-360, -70],
        [-150, 130],
        [0, -175],
        [170, 140],
        [360, -90],
      ];
    const fade = T > 9.25 ? clamp(1 - (T - 9.25) / 0.4, 0, 1) : 1;
    ctx.save();
    ctx.globalAlpha = fade;
    for (let i = 0; i < 5; i++) {
      const t0 = 6.9 + i * 0.12,
        k = 1 - Math.pow(1 - clamp((T - t0) / 0.45, 0, 1), 3);
      if (k <= 0) continue;
      const out = T < 8.4 ? 0 : 1,
        ob = [rx + offs[i] * cr, ry + offs[i] * sr],
        od = [P.px + offs[i] * 0.35 * P.s * 2, P.py + (i - 2) * 30 * P.s * 2];
      const o = out ? od : ob,
        g = [c.x + grabs[i][0], c.y + grabs[i][1]];
      const taut = ez(clamp((T - 7.7) / 0.4, 0, 1)),
        L = Math.hypot(g[0] - o[0], g[1] - o[1]),
        stretch = clamp(L / 520, 0.6, 2.4);
      const e = [o[0] + (g[0] - o[0]) * k, o[1] + (g[1] - o[1]) * k],
        sag = (1 - taut) * 110,
        vib = taut * (T > 8.4 && T < 8.95 ? 6 : 2);
      const pts = [],
        n = 18;
      for (let j = 0; j <= n; j++) {
        const f = j / n,
          x = o[0] + (e[0] - o[0]) * f,
          y = o[1] + (e[1] - o[1]) * f,
          nx = -(e[1] - o[1]) / (L || 1),
          ny = (e[0] - o[0]) / (L || 1),
          w =
            Math.sin(f * Math.PI) * (sag * (i % 2 ? 1 : -1) + Math.sin(t * 40 + j) * vib) +
            Math.sin(f * 7 - t * 9 + i) * 18 * (1 - taut) * (1 - f);
        pts.push([x + nx * w, y + ny * w]);
      }
      // once it holds the angel, it wraps around the grab point
      if (k >= 1) {
        const wr = ez(clamp((T - t0 - 0.45) / 0.3, 0, 1)),
          a0 = Math.atan2(o[1] - g[1], o[0] - g[0]);
        for (let j = 1; j <= 10 * wr; j++) {
          const a = a0 + (j / 10) * TAU * 1.1,
            r = 34 - j * 1.2;
          pts.push([g[0] + Math.cos(a) * r, g[1] + Math.sin(a) * r * 0.8]);
        }
      }
      const w0 = 58 / Math.sqrt(stretch),
        w1 = 16 / Math.sqrt(stretch);
      fleshTentacle(pts, w0, w1, t, null);
    }
    ctx.restore();
  }
  // 4. the Devourer bursts out and coils around the angel, faster and faster, into its heart
  const P = fallDevPos(Q);
  if (P.s > 0.02) {
    if (T > 8.95 && T < 9.3) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let rb = 0; rb < 3; rb++)
        for (let i = 0; i < 26; i++) {
          const Pp = fallDevPos(Q, T - i * 0.03),
            Pn = fallDevPos(Q, T - (i + 1) * 0.03),
            o = Math.sin(i * 0.6 + rb * 2.1 + t * 8) * 40 * Pp.s * 2,
            ox = Math.cos(Pp.rot) * o,
            oy = Math.sin(Pp.rot) * o;
          ctx.strokeStyle =
            rb === 1
              ? `rgba(255,150,220,${0.55 * (1 - i / 26)})`
              : `rgba(170,80,255,${0.45 * (1 - i / 26)})`;
          ctx.lineWidth = (rb === 1 ? 26 : 14) * (1 - i / 26) * (0.4 + Pp.s * 2) + 2;
          ctx.beginPath();
          ctx.moveTo(Pp.px + ox, Pp.py + oy);
          ctx.lineTo(Pn.px + ox, Pn.py + oy);
          ctx.stroke();
        }
      ctx.restore();
    }
    const st = Q.dv;
    ctx.save();
    ctx.globalAlpha = P.a;
    ctx.translate(P.px, P.py);
    ctx.rotate(P.rot);
    ctx.scale(P.s, P.s);
    ctx.translate(-st.x, -(st.y - st.h / 2));
    try {
      drawDevourer(st);
    } catch (err) {}
    ctx.restore();
  }
  if (T > 8.4 && T < 8.8) {
    const k = (T - 8.4) / 0.4;
    ctx.strokeStyle = `rgba(230,180,255,${1 - k})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(rx, ry, 60 + k * 500, 0, TAU);
    ctx.stroke();
  }
  // implosion: a sphere of void swallows the light, then everything bursts
  if (T > 9.35 && T < 10.2) {
    const k = (T - 9.35) / 0.85,
      r = 240 * Math.sin(k * Math.PI * 0.85) * (1 - k * 0.3);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(c.x, c.y);
    ctx.rotate(-0.25);
    for (const [sc, col, lw] of [
      [1.9, 'rgba(176,77,255,.35)', 26],
      [1.6, 'rgba(255,140,220,.7)', 10],
      [1.45, 'rgba(255,255,255,.9)', 3],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * sc, r * sc * 0.28, 0, 0, TAU);
      ctx.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = t * 6 + i * 0.26;
      ctx.fillStyle = 'rgba(255,230,255,.8)';
      ctx.fillRect(Math.cos(a) * r * 1.6, Math.sin(a) * r * 0.45, 3, 3);
    }
    ctx.restore();
    const g = ctx.createRadialGradient(c.x, c.y, r * 0.2, c.x, c.y, r);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.8, '#12001f');
    g.addColorStop(1, 'rgba(176,77,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,190,255,.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(c.x, c.y, r * 0.95, 0, TAU);
    ctx.stroke();
  }
}
const FALL_RIFT = [430, 200];
// where the Devourer is: hidden in the rift; pulled out by its tentacles, drawn back like a slingshot, snapped onto the angel, then coiling into its heart
function fallDevPos(Q, Tq) {
  const T = Tq === undefined ? Q.t : Tq,
    c = serCore(Q.e),
    [rx, ry] = FALL_RIFT,
    ez = k => k * k * (3 - 2 * k);
  if (T < 8.4) return { px: rx, py: ry, s: 0, rot: 0, a: 0 };
  const dx = c.x - rx,
    dy = c.y - ry,
    dl = Math.hypot(dx, dy),
    ux = dx / dl,
    uy = dy / dl;
  if (T < 8.95) {
    const k = ez(clamp((T - 8.4) / 0.55, 0, 1)),
      back = 80 * k;
    return {
      px: rx + ux * 40 - ux * back,
      py: ry + uy * 40 - uy * back,
      s: 0.12 + 0.36 * clamp((T - 8.4) / 0.25, 0, 1),
      rot: 0.15 - 0.1 * k,
      a: 1,
    };
  }
  if (T < 9.2) {
    const k = Math.pow((T - 8.95) / 0.25, 2),
      sx = rx - ux * 40,
      sy = ry - uy * 40;
    return { px: sx + (c.x - sx) * k, py: sy + (c.y - sy) * k, s: 0.48, rot: 0.05 + k * 0.4, a: 1 };
  }
  // it sinks into the angel's heart and is gone when the black hole opens
  const k = clamp((T - 9.2) / 0.2, 0, 1);
  return { px: c.x, py: c.y, s: 0.48 * (1 - k), rot: 0.45 + k * 2, a: 1 - k };
}

// a fleshy tentacle along a path: tapered, shaded, ringed, with suckers underneath; dim(i) darkens the parts that pass behind
function fleshTentacle(pts, w0, w1, t, dim) {
  const n = pts.length;
  if (n < 2) return;
  const W = i => w0 + (w1 - w0) * (i / (n - 1)),
    nrm = i => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l];
    };
  const side = s => {
    const L = [];
    for (let i = 0; i < n; i++) {
      const [nx, ny] = nrm(i),
        w = (W(i) / 2) * s;
      L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
    }
    return L;
  };
  const A = side(1),
    B = side(-1);
  // body, segment by segment so the parts behind can be darker
  for (let i = 0; i < n - 1; i++) {
    const d = dim ? dim(i / (n - 1)) : 0,
      base = d ? [42, 8, 26] : [96, 30, 70],
      lit = d ? [70, 20, 50] : [170, 70, 130];
    const g = ctx.createLinearGradient(A[i][0], A[i][1], B[i][0], B[i][1]);
    g.addColorStop(0, `rgb(${lit})`);
    g.addColorStop(0.45, `rgb(${base})`);
    g.addColorStop(1, '#1a0410');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(A[i][0], A[i][1]);
    ctx.lineTo(A[i + 1][0], A[i + 1][1]);
    ctx.lineTo(B[i + 1][0], B[i + 1][1]);
    ctx.lineTo(B[i][0], B[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  // outline
  ctx.strokeStyle = '#14020c';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  A.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
  ctx.beginPath();
  B.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
  // a wet highlight along the top, rings of muscle, and a glowing vein
  ctx.strokeStyle = 'rgba(255,190,230,.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [nx, ny] = nrm(i),
      w = W(i) * 0.3;
    const x = pts[i][0] + nx * w,
      y = pts[i][1] + ny * w;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = `rgba(200,110,255,${0.5 + 0.3 * Math.sin(t * 6)})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [nx, ny] = nrm(i),
      w = Math.sin(i * 0.9 + t * 3) * W(i) * 0.15;
    const x = pts[i][0] + nx * w,
      y = pts[i][1] + ny * w;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,2,12,.45)';
  ctx.lineWidth = 2;
  for (let i = 2; i < n - 1; i += 2) {
    ctx.beginPath();
    ctx.moveTo(A[i][0], A[i][1]);
    ctx.quadraticCurveTo(
      pts[i][0] + (A[i][0] - pts[i][0]) * 0.2 + (pts[i + 1][0] - pts[i][0]) * 0.4,
      pts[i][1] + (A[i][1] - pts[i][1]) * 0.2 + (pts[i + 1][1] - pts[i][1]) * 0.4,
      B[i][0],
      B[i][1]
    );
    ctx.stroke();
  }
  for (let i = 1; i < n; i += 2) {
    const [nx, ny] = nrm(i),
      w = (W(i) / 2) * -0.72,
      r = Math.max(2, W(i) * 0.14);
    const x = pts[i][0] + nx * w,
      y = pts[i][1] + ny * w;
    ctx.fillStyle = dim && dim(i / (n - 1)) ? '#7a4a60' : '#f0b0c8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#5a1a3a';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.5, 0, TAU);
    ctx.fill();
  }
}
// the rift: a tear in the sky with a burning rim, a nebula of deep space inside, cracks and shards of sky around it
function drawRift(rx, ry, rke, t, T, inner) {
  const L = 420 * rke,
    Hh = 160 * rke * rke,
    N = 34;
  const shape = s => {
    const P = [];
    for (let i = 0; i <= N; i++) {
      const f = i / N,
        nz = Math.sin(i * 2.7 + 1.3) * 0.5 + Math.sin(i * 5.1) * 0.3;
      P.push([
        -L + f * 2 * L,
        s *
          (Hh * Math.pow(Math.sin(f * Math.PI), 0.8) * (1 + 0.12 * Math.sin(t * 2 + i)) +
            nz * 16 * rke),
      ]);
    }
    return P;
  };
  const top = shape(-1),
    bot = shape(1);
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(-0.45);
  // glow and cracks running out into the sky
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 520 * rke);
  g.addColorStop(0, 'rgba(176,77,255,.5)');
  g.addColorStop(1, 'rgba(176,77,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, 560 * rke, 300 * rke, 0, 0, TAU);
  ctx.fill();
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * TAU + 0.3,
      len = (120 + ((k * 53) % 120)) * rke;
    let x = Math.cos(a) * L * 0.9,
      y = Math.sin(a) * Hh * 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (Math.cos(a + Math.sin(k * 3 + j) * 0.7) * len) / 5;
      y += (Math.sin(a + Math.sin(k * 3 + j) * 0.7) * len) / 5;
      ctx.lineTo(x, y);
    }
    for (const [lw, col] of [
      [7, 'rgba(176,77,255,.25)'],
      [2.5, `rgba(240,200,255,${0.6 + 0.3 * Math.sin(t * 7 + k)})`],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  const path = () => {
    ctx.beginPath();
    top.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath();
  };
  // deep space inside, with nebulae and twinkling stars
  path();
  ctx.save();
  ctx.clip();
  const sg = ctx.createRadialGradient(0, 0, 4, 0, 0, L);
  sg.addColorStop(0, '#2a0a50');
  sg.addColorStop(0.6, '#0c0320');
  sg.addColorStop(1, '#020008');
  ctx.fillStyle = sg;
  ctx.fillRect(-L - 20, -Hh - 40, 2 * L + 40, 2 * Hh + 80);
  for (const [x, y, r, col] of [
    [-L * 0.4, -Hh * 0.2, L * 0.5, 'rgba(255,80,200,.22)'],
    [L * 0.35, Hh * 0.2, L * 0.45, 'rgba(80,120,255,.22)'],
    [0, 0, L * 0.3, 'rgba(176,77,255,.3)'],
  ]) {
    const ng = ctx.createRadialGradient(x, y, 2, x, y, r);
    ng.addColorStop(0, col);
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ng;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 70; k++) {
    const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k));
    ctx.fillStyle = k % 4 ? `rgba(232,244,255,${a})` : `rgba(255,208,240,${a})`;
    const s = k % 9 ? 1.5 : 3;
    ctx.fillRect(Math.sin(k * 9.1) * L, Math.cos(k * 4.3) * Hh, s, s);
  }
  if (inner) inner();
  ctx.restore();
  // the burning rim of the tear
  for (const [lw, col] of [
    [22, 'rgba(176,77,255,.22)'],
    [11, 'rgba(255,110,210,.55)'],
    [4, `rgba(255,240,255,${0.75 + 0.25 * Math.sin(t * 9)})`],
  ]) {
    path();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw * rke;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  // shards of sky peeling off around the tear
  for (let k = 0; k < 10; k++) {
    const f = (T * 0.15 + k / 10) % 1,
      a = (k / 10) * TAU + 0.6,
      d = 1 + f * 0.8,
      x = Math.cos(a) * L * d,
      y = Math.sin(a) * Hh * d * 1.3,
      s = (14 + (k % 3) * 8) * rke;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * (k % 2 ? 1 : -1) + k);
    ctx.globalAlpha = (1 - f) * rke;
    ctx.fillStyle = k % 2 ? '#f6d6c0' : '#d8b0c8';
    ctx.beginPath();
    ctx.moveTo(-s, -s * 0.4);
    ctx.lineTo(s * 0.6, -s);
    ctx.lineTo(s, s * 0.5);
    ctx.lineTo(-s * 0.3, s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(176,77,255,.8)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  if (T < 4.2)
    for (let i = 0; i < 3; i++) {
      if (Math.random() < 0.5) continue;
      ctx.strokeStyle = i % 2 ? '#f0d8ff' : '#b04dff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      let x = rnd(-L, L),
        y = rnd(-Hh, Hh);
      ctx.moveTo(x, y);
      for (let j = 0; j < 7; j++) {
        x += rnd(-60, 60);
        y += (y < 0 ? -1 : 1) * rnd(10, 40);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  ctx.restore();
}

/* ----- the final judgement: a three-part QTE (only taps/clicks, it works on a phone) ----- */
function serJQStart(e) {
  const B = e.boss;
  B.lock = 1;
  B.sing = 0;
  B.pat = null;
  B.pills = [];
  B.beams = [];
  B.waves = [];
  B.sw4 = null;
  B.sealed = 0;
  serClear(e);
  const w = WZ[0];
  G.letterbox = 99;
  G.firing = false;
  G.sq = {
    k: 'jq',
    mode: 'final',
    t: 0,
    e,
    ev: {},
    part: 1,
    st: 'intro',
    st_t: 0,
    runes: [],
    made: 0,
    miss: 0,
    orbs: 0,
    cx: w.x,
    cy: GROUND - 90,
    dome: 0,
    cracks: [],
    bq: [],
    swCrack: [0, 0],
    gcr: [],
    lie: 0,
  };
  sfx('horn');
  dvSfx('roar');
  G.shake = 30;
  G.flash = 0.6;
  banner(
    'DERNIER SOUFFLE',
    'Le Séraphin jette ses dernières forces dans le Jugement : tiens bon !'
  );
}
// before the fusion: the Sword of Fire falls from the sky onto your shield (phase 3 of the Seraph, at 5 %)
function serSwordStart(e) {
  const B = e.boss;
  B.lock = 1;
  B.sing = 0;
  B.pat = null;
  B.pills = [];
  B.beams = [];
  B.waves = [];
  B.sw4 = null;
  serClear(e);
  const w = WZ[0];
  G.letterbox = 99;
  G.firing = false;
  G.sq = {
    k: 'jq',
    mode: 'sword',
    t: 0,
    e,
    ev: {},
    part: 0,
    st: 'esIntro',
    st_t: 0,
    runes: [],
    made: 0,
    miss: 0,
    cx: w.x,
    cy: GROUND - 90,
    dome: 0,
    cracks: [],
    esp: 0.5,
    esHeat: 0,
    shards: [],
  };
  banner('L’ÉPÉE DE FEU', 'Elle s’abat sur ton bouclier : touche les runes pour la repousser !');
  sfx('horn');
  G.shake = 24;
}
function jqRune(Q, a, life, src) {
  const R = 175,
    r = {
      a,
      x: Q.cx + Math.cos(a) * R,
      y: Q.cy + Math.sin(a) * R,
      t: 0,
      life,
      glyph: CX_GLYPH[(Math.random() * CX_GLYPH.length) | 0],
      src,
    };
  Q.runes.push(r);
  dvSfx('tick');
  return r;
}
function jqHit(Q, r) {
  // a rune not tapped in time: the dome cracks (in the Last Judgement, it costs 4 hearts)
  r.done = 1;
  r.endAt = Q.st_t;
  Q.miss++;
  Q.cracks.push({ a: r.a, seed: Math.random() * 1000 });
  if (Q.mode === 'final' && (Q.st === 'beams' || Q.st === 'swords')) {
    G.flash = 0.7;
    dvSfx('shatter');
    serHurt(3);
    for (let i = 0; i < 20; i++)
      part('chunk', r.x, r.y, rnd(-400, 400), rnd(-500, -100), 1.1, 0, '#9fe3ff', {
        g: 1200,
        w: rnd(6, 14),
        h: rnd(4, 10),
        vr: rnd(-10, 10),
      });
    if (G.hearts <= 0) {
      const e = Q.e;
      G.sq = null;
      G.letterbox = 0;
      G.plat = null;
      e.boss.lock = 0;
      G.hearts = 0;
      return;
    }
  }
  G.shake = 18;
  G.flash = Math.max(G.flash, 0.2);
  dvSfx('crack');
  burst(r.x, r.y, '#ff4a6a', 20, 300);
  if (r.beam) r.beam.surge = 0.4;
  if (Q.mode === 'sword') Q.esp = Math.max(0, Q.esp - 0.18);
}
function jqDamage(Q, pc, floor = 0.04) {
  const e = Q.e,
    d = Math.round(e.max * pc),
    c = serCore(e);
  if (d <= 0) return;
  e.hp = Math.max(e.max * floor, e.hp - d);
  txt(c.x, c.y - 120, '-' + d, '#ffd76e', 56);
  burst(c.x, c.y, '#fff3b0', 60, 800);
  G.shake = 40;
  G.hitstop = 0.1;
  sfx('boom');
}
function jqFailHearts(Q, lim) {
  if (Q.miss >= lim) {
    G.flash = 0.8;
    dvSfx('shatter');
    serHurt(G.hearts > 2 ? 2 : 1);
    for (let i = 0; i < 30; i++)
      part('chunk', Q.cx, Q.cy, rnd(-500, 500), rnd(-600, -100), 1.2, 0, '#9fe3ff', {
        g: 1200,
        w: rnd(6, 14),
        h: rnd(4, 10),
        vr: rnd(-10, 10),
      });
  }
}
function jqClick(x, y) {
  const Q = G.sq;
  if (!Q) return;
  if (Q.k === 'fin') {
    if (Q.st === 'space' || Q.st === 'home' || Q.st === 'halo') Q.skip = 1;
    return;
  }
  if (Q.k === 'bin') {
    if (Q.t > 0.5) Q.skip = 1;
    return;
  }
  if (Q.k !== 'jq') return;
  if (Q.st === 'clash') {
    Q.p = Math.min(1, Q.p + (Q.surgeT > 0 ? 0.012 : 0.03));
    Q.taps = (Q.taps || 0) + 1;
    Q.tapFx = 1;
    part('spark', x, y, rnd(-80, 80), rnd(-120, -20), 0.35, 4, '#fff3b0');
    if (Q.taps % 4 === 0) sfx('click');
    return;
  }
  let best = null,
    bd = 85;
  for (const r of Q.runes) {
    if (r.done) continue;
    const d = Math.hypot(r.x - x, r.y - y);
    if (d < bd) {
      bd = d;
      best = r;
    }
  }
  if (!best) return;
  best.done = 1;
  best.ok = 1;
  Q.made++;
  best.tapK = best.t / best.life;
  best.endAt = Q.st_t;
  part('sring', best.x, best.y, 0, 0, 0.4, 60, '#ffd76e');
  burst(best.x, best.y, '#ffd76e', 18, 320);
  dvSfx('parry');
  if (Q.mode === 'sword') {
    Q.esp = Math.min(1, Q.esp + 0.13);
    Q.esHeat = Math.min(1, Q.esHeat + 1 / 6);
    Q.esKick = 1;
    sfx('break');
    return;
  }
  if (Q.part === 1) {
    Q.orbs = Math.floor(Q.made / 3);
    if (Q.made % 3 === 0) {
      txt(Q.cx, Q.cy - 260, 'Boule de lumière ' + Q.orbs + ' / 3 !', '#fff3b0', 34);
      sfx('fireup');
      burst(Q.cx + 26, Q.cy - 150, '#fff3b0', 30, 400);
    } else txt(best.x, best.y - 40, (Q.made % 3) + ' / 3', '#fff3b0', 26);
  } else {
    const s = best.src;
    Q.swCrack[s] = Math.min(1, Q.swCrack[s] + 1 / 6);
    Q.kick = Q.kick || [0, 0];
    Q.kick[s] = 1;
    txt(best.x, best.y - 50, 'Paré ! ' + Q.made + ' / 12', '#e0c2ff', 24);
    sfx('break');
    for (let i = 0; i < 6; i++)
      part(
        'chunk',
        best.x + rnd(-20, 20),
        best.y - rnd(20, 120),
        rnd(-200, 200),
        rnd(-300, 0),
        1,
        0,
        i % 2 ? '#ffd76e' : '#7a3ac8',
        { g: 1200, w: rnd(4, 9), h: rnd(3, 6), vr: rnd(-10, 10) }
      );
  }
}
const once2 = (Q, k) => (Q.ev[k] ? false : (Q.ev[k] = 1));
// the three beams: from its eye first, then from the right wing, then from the left one
const jqSrcs = c => [
  [c.x, c.y],
  [c.x + 430, c.y - 90],
  [c.x - 430, c.y - 90],
];
function upJQ(dt) {
  const Q = G.sq,
    e = Q.e,
    w = WZ[0],
    c = serCore(e);
  Q.st_t = (Q.st_t || 0) + dt;
  const T = Q.st_t;
  const go = s => {
    Q.st = s;
    Q.st_t = 0;
  };
  for (const r of Q.runes) {
    if (r.done) continue;
    r.t += dt;
    if (r.t >= r.life) jqHit(Q, r);
  }
  if (Q.mode === 'sword') return upEpee(dt);
  upShards(Q, dt);
  for (const b of Q.bq || []) {
    b.t += dt;
    if (b.surge > 0) b.surge -= dt;
    if (b.off > 0) b.off += dt;
  }
  if (Q.st === 'intro') {
    Q.dome = Math.min(1, T / 1.2);
    if (T > 2.4) {
      go('beams');
      Q.next = 1.2;
      banner(
        'Rayons du Néant !',
        '3 runes = 1 boule de lumière. Rate une rune et tu perds 3 cœurs !'
      );
    }
  } else if (Q.st === 'beams') {
    // Part 1: one beam after another, and all of them stay on, pouring around the shield; every parried rune charges light
    const srcs = jqSrcs(c);
    for (let i = 0; i < 3; i++)
      if (Q.bq.length === i && T >= i * 1.2) {
        const s = srcs[i];
        Q.bq.push({
          i,
          src: s,
          a: clamp(Math.atan2(s[1] - Q.cy, s[0] - Q.cx), -Math.PI * 0.92, -Math.PI * 0.08),
          t: 0,
        });
        dvSfx('beam');
        if (i) sfx('portal');
        G.shake = 30;
      }
    for (const b of Q.bq) b.src = jqSrcs(c)[b.i];
    G.shake = Math.max(G.shake, 3 + 2 * Q.bq.length);
    Q.next -= dt;
    const active = Q.runes.filter(r => !r.done).length;
    if (Q.made < 9 && Q.next <= 0 && !active && Q.bq.length >= 3) {
      const b = Q.bq[(Math.random() * 3) | 0],
        r = jqRune(Q, b.a + rnd(-0.18, 0.18), 1.2);
      r.beam = b;
      Q.next = rnd(0.3, 0.5);
    }
    if (Q.made >= 9 && !active) {
      go('counter');
      Q.cracks = [];
      Q.runes = [];
      sfx('fireup');
    }
  } else if (Q.st === 'counter') {
    // three golden balls: the middle one strikes its eye, the swords bat away the other two; then they plunge into the ground
    // the three balls race up the three beams, cleaving them; the middle one reaches its eye
    const f = clamp((T - 0.4) / 1, 0, 1);
    for (const b of Q.bq) {
      if (b.off) continue;
      if (b.i === 0 || !b.ballGone) b.split = Math.max(0.001, f);
    }
    if (T > 0.4 && once2(Q, 'launch')) {
      sfx('fireup');
      sfx('whoosh');
    }
    // two swords dive point-first from the top of the screen onto the side balls, then plant in the ground
    if (T > 0.62 && once2(Q, 'sw')) {
      sfx('horn');
      dvSfx('roar');
    }
    for (const b of Q.bq)
      if (b.i && !b.ballGone && f >= 0.55) {
        b.ballGone = 1;
        b.off = 0.01;
        const P = jqBallPos(Q, b);
        burst(P[0], P[1], '#fff3b0', 50, 600);
        burst(P[0], P[1], '#ffb040', 30, 400);
        sfx('boom');
        dvSfx('parry');
        G.shake = 34;
        G.flash = Math.max(G.flash, 0.25);
      }
    if (T > 1.4 && once2(Q, 'mid')) {
      const b = Q.bq.find(x => x.i === 0);
      if (b) b.off = 0.01;
      jqDamage(Q, 0.015, 0.002);
      dvSfx('roar');
    }
    if (T > 1.15 && once2(Q, 'plant')) {
      G.shake = 50;
      sfx('boom');
      dvSfx('shatter');
      for (const S of jqDiveSwords(Q)) {
        burst(S.gx, GROUND, '#fff6e4', 40, 600);
        for (let i = 0; i < 20; i++)
          part(
            'chunk',
            S.gx,
            GROUND - 4,
            rnd(-300, 300),
            rnd(-500, -100),
            1.4,
            0,
            Math.random() < 0.5 ? '#fffaf0' : '#e8d6b8',
            { g: 1300, w: rnd(8, 20), h: rnd(6, 14), vr: rnd(-6, 6) }
          );
        Q.gcr.push(jqCrack(S.gx, S.gx < Q.cx ? -1 : 1));
      }
    }
    if (T > 2.6 && once2(Q, 'charge')) {
      sfx('fireup');
      dvSfx('beam');
    }
    if (T > 3.4 && once2(Q, 'boom')) {
      G.shake = 80;
      sfx('boom');
      dvSfx('shatter');
      setTimeout(() => sfx('boom'), 150);
      for (const S of jqDiveSwords(Q))
        for (let i = 0; i < 60; i++)
          part(
            'chunk',
            S.gx,
            GROUND - 60,
            rnd(-900, 900),
            rnd(-1100, -100),
            1.8,
            0,
            i % 3 ? '#fffaf0' : '#ffb040',
            { g: 1300, w: rnd(10, 30), h: rnd(8, 18), vr: rnd(-8, 8) }
          );
    }
    if (T > 4.3) {
      go('black');
      Q.bq = [];
      Q.scene = 1;
      G.banner = null;
      G.plat = { all: 1, t0: G.time };
      Q.gcr = [];
      Q.dome = 0;
      Q.lie = 1;
    }
  } else if (Q.st === 'black') {
    if (T > 1.1) go('wake');
  } else if (Q.st === 'wake') {
    if (T > 1.3 && once2(Q, 'rise')) {
      dvSfx('crack');
      sfx('boom');
    }
    if (T > 2.1 && once2(Q, 'aim')) dvSfx('roar');
    if (T > 2.5 && once2(Q, 'rush')) sfx('whoosh');
    if (T > 4) {
      go('getup');
      Q.scene = 0;
      G.flash = 0.5;
    }
  } else if (Q.st === 'getup') {
    // back in the arena (or what is left of it): the wizard jumps back to his feet and raises his shield
    Q.lie = Math.max(0, 1 - Math.max(0, T - 0.25) / 0.3);
    if (T > 0.25 && once2(Q, 'up')) sfx('whoosh');
    Q.dome = clamp((T - 0.5) / 0.4, 0, 1);
    if (T > 0.6 && once2(Q, 'sh')) sfx('shield');
    if (T > 1.05 && once2(Q, 'slam')) {
      G.shake = 50;
      sfx('boom');
      dvSfx('parry');
      burst(Q.cx, Q.cy - 175, '#ffb040', 40, 500);
    }
    if (T > 1.3) {
      go('swords');
      Q.part = 2;
      Q.made = 0;
      Q.next = 0.3;
      banner('Pare 12 fois !', '');
    }
  } else if (Q.st === 'swords') {
    // Part 2: both swords press point-first at the same time, crossed; many runes; they crack and crumble little by little
    const need = 12,
      active = Q.runes.filter(r => !r.done).length;
    Q.next -= dt;
    if (Q.made + active < need && Q.next <= 0 && active < 2) {
      const s = (Q.sn = (Q.sn || 0) + 1) % 2,
        a = -Math.PI / 2 + (s ? 1 : -1) * rnd(0.35, 0.85);
      jqRune(Q, a, 1.25, s);
      Q.next = rnd(0.45, 0.8);
    }
    const cyc = T % 3.5;
    if (cyc < dt && T > 1) {
      G.shake = 40;
      sfx('boom');
      dvSfx('parry');
    }
    for (let s = 0; s < 2; s++) {
      const P = jqCross(Q, s);
      if (Math.random() < 0.5)
        part(
          'spark',
          P.cx,
          P.cy,
          rnd(-300, 300),
          rnd(-260, 40),
          0.4,
          rnd(2, 5),
          Math.random() < 0.5 ? '#ffd76e' : '#9fe3ff',
          { drag: 2 }
        );
      if (Math.random() < Q.swCrack[s] * 0.25)
        part(
          'chunk',
          P.cx + rnd(-40, 40),
          P.cy - rnd(40, 300),
          rnd(-100, 100),
          rnd(-60, 60),
          1.2,
          0,
          Math.random() < 0.5 ? '#ffd76e' : '#5a1a9a',
          { g: 1000, w: rnd(4, 9), h: rnd(3, 6), vr: rnd(-10, 10) }
        );
    }
    if (Q.kick) for (let i = 0; i < 2; i++) Q.kick[i] = Math.max(0, Q.kick[i] - dt * 4);
    if (Q.made >= need && !active) {
      go('break');
      Q.swCrack = [1, 1];
      for (let s2 = 0; s2 < 2; s2++) {
        const P = jqCross(Q, s2);
        swordShatter(Q, P.x, P.y, P.ang, 560, false);
      }
      G.flash = 0.8;
      G.shake = 50;
      dvSfx('shatter');
      sfx('boom');
      jqDamage(Q, 0.01 + 0.001 * Q.made, 0.002);
    }
  } else if (Q.st === 'break') {
    if (T > 2.4) {
      go('pan');
      Q.runes = [];
      Q.cracks = [];
      Q.miss = 0;
      Q.scene = 1;
      G.banner = null;
      sfx('whoosh');
      G.flash = 1;
    }
  } else if (Q.st === 'pan') {
    // Part 3: the camera follows the angel: you on the left, it on the right, both charging an enormous spell
    if (T > 2 && once2(Q, 'charge')) {
      sfx('fireup');
      dvSfx('beam');
    }
    if (T > 4.2) {
      go('clash');
      Q.p = 0.5;
      Q.taps = 0;
      Q.surges = 0;
      Q.surgeT = 0;
      banner('TAPE ! TAPE ! TAPE !', 'Tape sur l’écran pour que ton sort prenne le dessus !');
      G.flash = 0.3;
      G.shake = 40;
      sfx('boom');
      dvSfx('beam');
    }
  } else if (Q.st === 'clash') {
    // it fights back: its push comes in waves, and the first two times you get close to winning it surges and throws you back
    const push = Math.min(0.12, 0.06 + 0.01 * T) * (1 + 0.45 * Math.sin(T * 2.6));
    Q.tapFx = Math.max(0, (Q.tapFx || 0) - dt * 4);
    if (Q.surgeT > 0) {
      Q.surgeT -= dt;
      Q.p += (0.36 - Q.p) * Math.min(1, dt * 5);
      G.shake = Math.max(G.shake, 22);
    } else Q.p -= push * dt;
    if (Q.p >= 0.84 && Q.surges < 2 && !(Q.surgeT > 0)) {
      Q.surges++;
      Q.surgeT = 0.9;
      banner('Continue de taper !', '');
      dvSfx('roar');
      sfx('boom');
      G.flash = 0.35;
    }
    G.shake = Math.max(G.shake, 8);
    if (Math.random() < dt * 4) dvSfx('beam');
    if (Q.p <= 0.06) {
      go('lose');
      G.flash = 1;
      G.shake = 60;
      sfx('boom');
      dvSfx('roar');
      G.banner = null;
    } else if (Q.p >= 0.94) {
      go('win');
      G.flash = 0.6;
      G.shake = 60;
      sfx('boom');
      sfx('win');
      G.banner = null;
    }
  } else if (Q.st === 'lose') {
    // its spell swallows you whole: one shot
    if (T > 1.4) {
      G.sq = null;
      G.letterbox = 0;
      G.plat = null;
      e.boss.lock = 0;
      G.hearts = 1;
      hurtWizard(true);
      G.hearts = Math.max(0, G.hearts);
    }
  } else if (Q.st === 'win') {
    // our beam grows and engulfs the angel
    if (T > 1.6) {
      e.hp = 0;
      G.sq = { k: 'fin', t: 0, e, ev: {}, st: 'ash', st_t: 0, scene: 1, p: 1 };
    }
  }
}
// a crack spreading in the ground from where a sword is planted
function jqCrack(x, s) {
  const p = [[x, GROUND]];
  let cx = x,
    cy = GROUND;
  for (let i = 0; i < 9; i++) {
    cx += s * rnd(20, 45) * (i % 3 ? 1 : -0.6);
    cy += rnd(-6, 10);
    p.push([cx, Math.max(GROUND - 6, cy)]);
  }
  return { p, t0: G.time };
}
// the Sword of Fire (before the fusion)
function upEpee(dt) {
  const Q = G.sq,
    e = Q.e,
    c = serCore(e),
    T = Q.st_t,
    go = s => {
      Q.st = s;
      Q.st_t = 0;
    };
  Q.esKick = Math.max(0, (Q.esKick || 0) - dt * 3);
  upShards(Q, dt);
  if (Q.st === 'esPush' && Math.random() < (Q.esHeat || 0))
    part(
      'fire',
      Q.cx + rnd(-30, 30),
      Q.cy - 175 - rnd(40, 700),
      rnd(-40, 40),
      rnd(-160, -60),
      0.7,
      rnd(10, 18),
      'orange'
    );
  if (Q.st === 'esIntro') {
    Q.dome = Math.min(1, T / 0.8);
    if (T > 2.2) {
      go('esPush');
      Q.n = 0;
      Q.next = 0.2;
      G.shake = 50;
      G.flash = 0.3;
      sfx('boom');
      dvSfx('parry');
      burst(Q.cx, Q.cy - 175, '#ffb040', 50, 600);
    }
  } else if (Q.st === 'esPush') {
    G.shake = Math.max(G.shake, 6);
    if (Math.random() < 0.9)
      part(
        'spark',
        Q.cx,
        Q.cy - 175,
        rnd(-400, 400),
        rnd(-300, 0),
        0.4,
        rnd(2, 5),
        Math.random() < 0.5 ? '#ffd76e' : '#9fe3ff',
        { drag: 2 }
      );
    Q.esp = Math.max(0, Q.esp - dt * 0.04);
    if (T % 2.4 < dt && T > 1) {
      G.shake = 36;
      sfx('boom');
    }
    Q.next -= dt;
    const N = 6;
    if (Q.next <= 0 && Q.n < N && !Q.runes.some(r => !r.done)) {
      Q.n++;
      Q.next = 0.15;
      jqRune(Q, -Math.PI / 2 + rnd(-0.75, 0.75), 1.05);
    }
    if (Q.n >= N && Q.runes.every(r => r.done)) {
      if (Q.made >= 4) {
        go('esWin');
        G.flash = 0.9;
        G.shake = 50;
        dvSfx('shatter');
        sfx('boom');
        swordShatter(Q, Q.cx, Q.cy - 175, Math.PI / 2, 760, true);
      } else {
        go('esFail');
        G.flash = 1;
        G.shake = 60;
        sfx('boom');
        dvSfx('shatter');
        serHurt(3);
      }
    }
  } else if (Q.st === 'esWin') {
    if (T > 0.6 && once2(Q, 'back')) {
      const c = serCore(e);
      burst(c.x, c.y, '#fff3b0', 60, 800);
      G.shake = 40;
      G.hitstop = 0.1;
      sfx('boom');
    } // the sword is pushed back: a big blow, but no damage
    if (T > 2) {
      G.sq = null;
      G.letterbox = 0;
      e.boss.esDone = 1;
      e.boss.lock = 0;
      e.hp = 1;
      serFall(e);
    }
  } else if (Q.st === 'esFail') {
    if (T > 1.2) {
      G.sq = null;
      G.letterbox = 0;
      e.boss.lock = 0;
      e.boss.esT = 7;
      e.boss.patT = 1.5;
    }
  }
}

/* ----- drawing the judgement ----- */
// a Devourer-style beam crashing on the dome and pouring all around it
function jqPortal(x, y, ang, o, t, seed) {
  if (o <= 0.01) return;
  // a swirling ring of void and gold, facing the way the beam goes
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(0.42, 1);
  const R = 92 * o;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.5);
  g.addColorStop(0, 'rgba(255,200,255,.9)');
  g.addColorStop(0.45, 'rgba(176,77,255,.55)');
  g.addColorStop(1, 'rgba(60,0,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.5, 0, TAU);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(20,0,40,.85)';
  ctx.beginPath();
  ctx.arc(0, 0, R * 0.78, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = k === 1 ? '#ffd76e' : k ? '#ff7ad9' : '#c27bff';
    ctx.lineWidth = 7 - k * 2;
    ctx.beginPath();
    const a = t * (3 + k) * (k % 2 ? -1 : 1) + seed;
    ctx.arc(0, 0, R * (0.82 + k * 0.1), a, a + 4.2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,230,255,.7)';
  ctx.lineWidth = 2;
  for (let k = 0; k < 6; k++) {
    const a = t * 2 + (k / 6) * TAU + seed;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2);
    ctx.quadraticCurveTo(
      Math.cos(a + 0.8) * R * 0.5,
      Math.sin(a + 0.8) * R * 0.5,
      Math.cos(a + 1.5) * R * 0.75,
      Math.sin(a + 1.5) * R * 0.75
    );
    ctx.stroke();
  }
  ctx.restore();
  if (Math.random() < 0.5 * o)
    part(
      'spark',
      x + rnd(-30, 30),
      y + rnd(-80, 80),
      rnd(-60, 60),
      rnd(-60, 60),
      0.4,
      3,
      Math.random() < 0.5 ? '#c27bff' : '#ffd76e'
    );
}
function drawDomeBeam(Q, B, t) {
  const RD = 175 * Q.dome,
    [sx, sy] = B.src,
    a0 = B.a,
    ix = Q.cx + Math.cos(a0) * RD,
    iy = Q.cy + Math.sin(a0) * RD;
  const grow = Math.min(1, B.t / 0.3),
    fade = B.off ? Math.max(0, 1 - B.off / 0.4) : 1,
    surge = B.surge > 0,
    W0 = ((surge ? 200 : 120) + Math.sin(t * 50 + B.i) * 6) * grow * fade;
  // v4.5: the side beams pour out of magic portals, which close with them
  if (B.i)
    jqPortal(
      sx,
      sy,
      Math.atan2(iy - sy, ix - sx),
      Math.min(1, B.t / 0.25) * (B.off ? Math.max(0, 1 - B.off / 0.6) : 1),
      t,
      B.i
    );
  // once parried, a beam is really gone (before, a thin flickering line could stay on screen)
  if (fade <= 0 || W0 <= 2) return;
  const ang = Math.atan2(iy - sy, ix - sx),
    Lfull = Math.hypot(ix - sx, iy - sy),
    sp = B.split || 0,
    L = Lfull * (1 - sp);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ang);
  for (const [wf, col] of [
    [1.7, 'rgba(176,77,255,.2)'],
    [1, 'rgba(255,70,190,.6)'],
    [0.55, 'rgba(255,170,235,.85)'],
    [0.2, 'rgba(255,255,255,1)'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const f = i / 20,
        w2 = (W0 * wf * (0.38 + 0.62 * f)) / 2 + Math.sin(t * 40 + f * 18 + B.i) * 5 * wf;
      i ? ctx.lineTo(f * L, -w2) : ctx.moveTo(0, -w2);
    }
    for (let i = 20; i >= 0; i--) {
      const f = i / 20,
        w2 = (W0 * wf * (0.38 + 0.62 * f)) / 2 + Math.sin(t * 37 + f * 15 + 2 + B.i) * 5 * wf;
      ctx.lineTo(f * L, w2);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,230,255,.8)';
  ctx.lineWidth = 2.5;
  for (let n = 0; n < 2; n++) {
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) {
      const f = i / 16,
        y = Math.sin(f * 14 + t * 30 + n * 2.1 + B.i) * W0 * 0.42 * (0.4 + 0.6 * f) + rnd(-3, 3);
      i ? ctx.lineTo(f * L, y) : ctx.moveTo(0, y);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,.65)';
  ctx.lineWidth = 4;
  for (let r = 0; r < 4; r++) {
    const f = (t * 2.2 + r / 4 + B.i * 0.3) % 1,
      wd = (0.4 + 0.6 * f) * W0 * 0.7;
    ctx.globalAlpha = 1 - f * 0.6;
    ctx.beginPath();
    ctx.ellipse(f * L, 0, 9, wd / 2, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // cleaved by a golden ball racing up the beam: the two halves bend away around it
  if (sp > 0) {
    for (const sd of [-1, 1]) {
      ctx.save();
      ctx.translate(L, 0);
      ctx.rotate(sd * 0.7);
      for (const [wf, col] of [
        [1, 'rgba(255,70,190,.55)'],
        [0.45, 'rgba(255,200,240,.85)'],
      ]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -W0 * wf * 0.3);
        ctx.lineTo(Lfull * sp + 60, -W0 * wf * 0.08);
        ctx.lineTo(Lfull * sp + 60, W0 * wf * 0.08);
        ctx.lineTo(0, W0 * wf * 0.3);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  ctx.restore();
  if (sp > 0) {
    const bx = sx + Math.cos(ang) * L,
      by = sy + Math.sin(ang) * L;
    if (!B.ballGone) {
      orbFx(bx, by, 60, '#ffffff', 'rgba(255,210,90,');
      if (Math.random() < 0.8)
        part('spark', bx, by, rnd(-200, 200), rnd(-200, 200), 0.35, 4, '#fff3b0');
    }
    ctx.restore();
    return;
  }
  // it splits and pours down both sides of the dome, to the ground
  const flow = W0 * 0.3;
  for (const side of [-1, 1]) {
    const aEnd = side < 0 ? Math.PI - 0.02 : TAU + 0.02,
      a1 = (a0 + TAU) % TAU;
    for (const [wf, col] of [
      [1.6, 'rgba(176,77,255,.25)'],
      [1, 'rgba(255,90,200,.6)'],
      [0.4, 'rgba(255,240,255,.85)'],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const f0 = i / 10,
          f1 = (i + 1) / 10,
          w = flow * wf * (1 - f0 * 0.75);
        ctx.lineWidth = Math.max(1, w);
        ctx.beginPath();
        ctx.arc(Q.cx, Q.cy, RD + w * 0.35, a1 + (aEnd - a1) * f0, a1 + (aEnd - a1) * f1, side < 0);
        ctx.stroke();
      }
      const w = Math.max(1, flow * wf * 0.3),
        x0 = Q.cx + side * (RD + w * 0.35);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x0, Q.cy - 2);
      for (let j = 1; j <= 6; j++)
        ctx.lineTo(x0 + side * Math.sin(t * 30 + j * 2) * 2, Q.cy + (90 * j) / 6);
      ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    for (let j = 0; j < 3; j++) {
      const f = (t * 1.8 + j / 3 + B.i * 0.2) % 1,
        a = a1 + (aEnd - a1) * f,
        r = RD + flow * 0.4;
      ctx.globalAlpha = 1 - f;
      ctx.beginPath();
      ctx.arc(Q.cx + Math.cos(a) * r, Q.cy + Math.sin(a) * r, 4 + flow * 0.1 * (1 - f), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    const gx = Q.cx + side * (RD + flow * 0.15),
      gy = Q.cy + 90,
      sg = ctx.createRadialGradient(gx, gy, 2, gx, gy, 70 + flow);
    sg.addColorStop(0, 'rgba(255,240,255,.8)');
    sg.addColorStop(0.3, 'rgba(255,120,220,.5)');
    sg.addColorStop(1, 'rgba(176,77,255,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(gx, gy - 6, 70 + flow, 34 + flow * 0.4, 0, 0, TAU);
    ctx.fill();
    if (Math.random() < 0.5)
      part(
        'spark',
        gx,
        gy - 4,
        side * rnd(80, 480),
        rnd(-420, -80),
        0.6,
        rnd(3, 6),
        Math.random() < 0.5 ? '#ff9de2' : '#ffffff',
        { drag: 1.5 }
      );
  }
  const fl = ctx.createRadialGradient(ix, iy, 4, ix, iy, W0 * 1.1);
  fl.addColorStop(0, 'rgba(255,255,255,1)');
  fl.addColorStop(0.35, 'rgba(255,130,225,.7)');
  fl.addColorStop(1, 'rgba(120,40,255,0)');
  ctx.fillStyle = fl;
  ctx.beginPath();
  ctx.arc(ix, iy, W0 * 1.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// a sword drawn from its tip back to its hilt
function drawSwordTip(tx, ty, ang, L, crack, t, glow, pal) {
  drawJudgeSword(tx - Math.cos(ang) * L, ty - Math.sin(ang) * L, ang, L, crack, t, glow, pal);
}
// the two swords of part 2: one on each side, their tips pressing on the dome
function jqCross(Q, s) {
  const sd = s ? 1 : -1,
    RD = 175 * Math.max(0.01, Q.dome),
    a = -Math.PI / 2 + sd * 0.62,
    cx = Q.cx + Math.cos(a) * RD,
    cy = Q.cy + Math.sin(a) * RD;
  const ang = a + Math.PI,
    T = Q.st_t;
  let lift = 0;
  if (Q.st === 'getup') lift = Math.max(0, 1 - (T - 0.6) / 0.45) * 900;
  else if (Q.st === 'swords') {
    const cyc = T % 3.5;
    lift = cyc > 3.1 ? ((cyc - 3.1) / 0.4) * 120 : cyc < 0.08 ? (1 - cyc / 0.08) * 120 : 0;
    lift -= 14 + 6 * Math.sin(T * 30) - ((Q.kick && Q.kick[s]) || 0) * 50;
  } else if (Q.st === 'break') lift = -14;
  return { cx, cy, x: cx - Math.cos(ang) * lift, y: cy - Math.sin(ang) * lift, ang };
}
function drawJQ() {
  const Q = G.sq,
    e = Q.e,
    c = serCore(e),
    t = G.time,
    w = WZ[0],
    T = Q.st_t;
  if (Q.scene) return;
  ctx.save();
  ctx.fillStyle = `rgba(10,0,25,${0.3 * Math.min(1, T * 2 + (Q.st !== 'intro' && Q.st !== 'esIntro' ? 1 : 0))})`;
  ctx.fillRect(0, 0, W, H);
  if (Q.mode === 'sword') {
    drawEpee(Q, c, t);
    drawShards(Q, t);
  }
  for (const b of Q.bq || []) drawDomeBeam(Q, b, t);
  // cracks in the ground where the swords are planted
  for (const k of Q.gcr || []) {
    const n = Math.max(2, Math.ceil(k.p.length * Math.min(1, (t - k.t0) / 0.5)));
    for (const [lw, col] of [
      [7, 'rgba(40,20,10,.8)'],
      [3, `rgba(255,170,60,${0.6 + 0.3 * Math.sin(t * 9)})`],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let j = 0; j < n; j++)
        j ? ctx.lineTo(k.p[j][0], k.p[j][1]) : ctx.moveTo(k.p[j][0], k.p[j][1]);
      ctx.stroke();
    }
  }
  if (Q.st === 'counter') drawCounter(Q, c, t, T);
  // part 2: the crossed swords pressing on the dome
  drawShards(Q, t);
  if (Q.st === 'getup' || Q.st === 'swords')
    for (let s = 0; s < 2; s++) {
      const P = jqCross(Q, s);
      drawSwordTip(P.x, P.y, P.ang, 560, Q.swCrack[s], t, 1 - Q.swCrack[s] * 0.6);
    }
  // the dome
  if (Q.dome > 0) {
    const R = 175 * Q.dome;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const dg = ctx.createRadialGradient(Q.cx, Q.cy, R * 0.3, Q.cx, Q.cy, R);
    dg.addColorStop(0, 'rgba(120,200,255,.05)');
    dg.addColorStop(0.85, 'rgba(140,210,255,.22)');
    dg.addColorStop(1, 'rgba(200,240,255,.55)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(Q.cx, Q.cy, R, Math.PI, 0);
    ctx.lineTo(Q.cx + R, Q.cy + 90);
    ctx.lineTo(Q.cx - R, Q.cy + 90);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = `rgba(200,240,255,${0.7 + 0.3 * Math.sin(t * 8)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(Q.cx, Q.cy, R, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,240,255,.18)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + ((i + 0.5) * Math.PI) / 7;
      ctx.beginPath();
      ctx.moveTo(Q.cx, Q.cy);
      ctx.lineTo(Q.cx + Math.cos(a) * R, Q.cy + Math.sin(a) * R);
      ctx.stroke();
    }
    for (const k of [0.45, 0.75]) {
      ctx.beginPath();
      ctx.arc(Q.cx, Q.cy, R * k, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 2;
    for (const k of Q.cracks) {
      const R0 = 175,
        x0 = Q.cx + Math.cos(k.a) * R0,
        y0 = Q.cy + Math.sin(k.a) * R0;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      let x = x0,
        y = y0;
      for (let j = 0; j < 5; j++) {
        x += Math.cos(k.a + Math.PI + Math.sin(k.seed + j) * 0.9) * 26;
        y += Math.sin(k.a + Math.PI + Math.cos(k.seed + j) * 0.9) * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // where the swords press: the shield glows and bends
    if (Q.st === 'swords' || (Q.mode === 'sword' && Q.st === 'esPush')) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pts =
        Q.mode === 'sword'
          ? [[Q.cx, Q.cy - 175]]
          : [0, 1].map(s => {
              const P = jqCross(Q, s);
              return [P.cx, P.cy];
            });
      for (const [x, y] of pts) {
        const g = ctx.createRadialGradient(x, y, 2, x, y, 90);
        g.addColorStop(0, 'rgba(255,255,230,.9)');
        g.addColorStop(0.4, 'rgba(150,220,255,.5)');
        g.addColorStop(1, 'rgba(120,200,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, 90, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // runes to tap
  for (const r of Q.runes) {
    if (r.done) continue;
    const k = r.t / r.life,
      R = 46 - 10 * k;
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.fillStyle = 'rgba(30,10,60,.78)';
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffd76e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k));
    ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    ctx.font = '900 34px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.glyph, 0, 2);
    ctx.restore();
  }
  if (Q.st === 'counter') jqCounterFade(T);
  // charged light gathering around the wand during part 1
  if (Q.st === 'beams') {
    for (let i = 0; i < Q.orbs; i++)
      orbFx(
        Q.cx + (i - 1) * 70,
        Q.cy - 250 - (i === 1 ? 20 : 0) + Math.sin(t * 3 + i) * 6,
        46 + Math.sin(t * 8 + i) * 4,
        '#ffffff',
        'rgba(255,210,90,'
      );
    const k = Q.made % 3;
    if (k)
      orbFx(
        Q.cx + 26,
        Q.cy - 72,
        14 + k * 12 + Math.sin(t * 10) * 3,
        '#ffffff',
        'rgba(255,210,90,'
      );
  }
  ctx.restore();
}
// the counter-attack: three golden balls, the swords batting two of them away, then plunging into the ground and exploding
// where a ball is on its beam
function jqBallPos(Q, b) {
  const RD = 175 * Q.dome,
    ix = Q.cx + Math.cos(b.a) * RD,
    iy = Q.cy + Math.sin(b.a) * RD,
    sp = b.split || 0;
  return [ix + (b.src[0] - ix) * sp, iy + (b.src[1] - iy) * sp];
}
// the two diving swords of the counter: each one falls on the ball of its beam (at 55 % of the way) and plants below it
function jqDiveSwords(Q) {
  const out = [];
  for (const b of Q.bq) {
    if (!b.i) continue;
    const RD = 175,
      ix = Q.cx + Math.cos(b.a) * RD,
      iy = Q.cy + Math.sin(b.a) * RD,
      px = ix + (b.src[0] - ix) * 0.55,
      py = iy + (b.src[1] - iy) * 0.55;
    out.push({ px, py, gx: px + (b.i === 1 ? 40 : -40), b });
  }
  return out;
}
// white, then black over the whole screen (wider than the screen, so the shake never shows its edges)
function jqCounterFade(T) {
  if (T > 3.7) {
    const w2 = clamp((T - 3.7) / 0.25, 0, 1),
      b2 = clamp((T - 3.95) / 0.3, 0, 1);
    ctx.fillStyle = `rgba(255,255,255,${w2 * (1 - b2)})`;
    ctx.fillRect(-200, -200, W + 400, H + 400);
    ctx.fillStyle = `rgba(0,0,0,${b2})`;
    ctx.fillRect(-200, -200, W + 400, H + 400);
  }
}
// the counter-attack: the balls are drawn on their beams; the swords dive from the sky, explode the side balls, plant in the ground, heat up and explode
function drawCounter(Q, c, t, T) {
  for (const S of jqDiveSwords(Q)) {
    const t0 = 0.72,
      tP = 0.95,
      tG = 1.15;
    if (T < t0) continue;
    const sx = S.px - (S.gx - S.px) * 3,
      sy = -420,
      gy = GROUND + 60,
      ang = Math.atan2(gy - sy, S.gx - sx);
    let tx, ty;
    if (T < tP) {
      const u = Math.pow((T - t0) / (tP - t0), 1.6);
      tx = sx + (S.px - sx) * u;
      ty = sy + (S.py - sy) * u;
    } else if (T < tG) {
      const u = (T - tP) / (tG - tP);
      tx = S.px + (S.gx - S.px) * u;
      ty = S.py + (gy - S.py) * u;
    } else {
      tx = S.gx;
      ty = gy;
    }
    if (T < tG) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,200,110,.4)';
      ctx.lineWidth = 40;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.restore();
    }
    const heat = clamp((T - 2.6) / 0.8, 0, 1),
      jit = heat * 7;
    if (T < 3.4) drawSwordTip(tx + rnd(-jit, jit), ty + rnd(-jit, jit), ang, 430, 0, t, 0.6 + heat);
    if (heat > 0 && T < 3.4) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gx = S.gx,
        gy2 = GROUND - 140,
        g = ctx.createRadialGradient(gx, gy2, 4, gx, gy2, 160 + 160 * heat);
      g.addColorStop(0, `rgba(255,240,200,${0.4 + 0.5 * heat})`);
      g.addColorStop(0.5, `rgba(255,120,40,${0.35 * heat})`);
      g.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(gx, gy2, 160 + 160 * heat, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    // the explosion: a fireball swelling until it swallows the whole screen
    if (T >= 3.4) {
      const k = clamp((T - 3.4) / 0.6, 0, 1),
        r = 80 + 1700 * k * k;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(S.gx, GROUND - 100, 4, S.gx, GROUND - 100, r);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,230,160,.95)');
      g.addColorStop(0.7, 'rgba(255,120,40,.7)');
      g.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(S.gx, GROUND - 100, r, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = `rgba(255,255,255,${1 - k})`;
      ctx.lineWidth = 14 * (1 - k) + 2;
      ctx.beginPath();
      ctx.arc(S.gx, GROUND - 100, r * 0.6, 0, TAU);
      ctx.stroke();
    }
  }
}
// a sword bursting into pieces: real shards of the blade that spin and fall (burning ones for the Sword of Fire)
function swordShatter(Q, tx, ty, ang, L, fire) {
  Q.shards = Q.shards || [];
  const dx = Math.cos(ang),
    dy = Math.sin(ang),
    nx = -dy,
    ny = dx;
  for (let i = 0; i < 18; i++) {
    const f = 0.05 + (i / 18) * 0.85,
      x = tx - dx * L * f + nx * rnd(-14, 14),
      y = ty - dy * L * f + ny * rnd(-14, 14),
      sd = Math.random() < 0.5 ? -1 : 1,
      sp = rnd(250, 700);
    Q.shards.push({
      x,
      y,
      vx: nx * sd * sp + dx * rnd(-200, 100),
      vy: ny * sd * sp + dy * rnd(-200, 100) - rnd(150, 400),
      rot: ang + rnd(-0.4, 0.4),
      vr: rnd(-9, 9),
      w: rnd(26, 54) * (fire ? 1.3 : 1),
      h: rnd(14, 26) * (fire ? 1.3 : 1),
      life: rnd(1.4, 2.2),
      ml: 2.2,
      fire,
      hilt: i === 17,
    });
  }
  for (let i = 0; i < 40; i++)
    part(
      'spark',
      tx - dx * L * Math.random(),
      ty - dy * L * Math.random(),
      rnd(-500, 500),
      rnd(-600, 200),
      0.6,
      rnd(2, 5),
      fire ? '#ffb040' : '#fff3b0'
    );
  burst(tx - dx * L * 0.5, ty - dy * L * 0.5, fire ? '#ff8a3d' : '#ffd76e', 40, 600);
}
function upShards(Q, dt) {
  if (!Q.shards) return;
  for (const p of Q.shards) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 1100 * dt;
    p.vx *= 1 - dt * 0.6;
    p.rot += p.vr * dt;
    p.life -= dt;
    if (p.fire && Math.random() < 0.4) part('fire', p.x, p.y, rnd(-20, 20), -60, 0.4, 8, 'orange');
  }
  Q.shards = Q.shards.filter(p => p.life > 0 && p.y < H + 100);
}
function drawShards(Q, t) {
  for (const p of Q.shards || []) {
    const a = Math.min(1, p.life / 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.fire) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, p.w);
      g.addColorStop(0, 'rgba(255,230,150,.8)');
      g.addColorStop(1, 'rgba(255,100,20,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, p.w, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    const g = ctx.createLinearGradient(0, -p.h / 2, 0, p.h / 2);
    if (p.fire) {
      g.addColorStop(0, '#fff6d0');
      g.addColorStop(0.5, '#ffb040');
      g.addColorStop(1, '#c84a10');
    } else {
      g.addColorStop(0, '#fffbe0');
      g.addColorStop(0.5, '#ffd76e');
      g.addColorStop(1, '#8a5a10');
    }
    ctx.fillStyle = g;
    ctx.strokeStyle = p.fire ? '#7a2a08' : '#5a3a08';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-p.w / 2, -p.h / 2);
    ctx.lineTo(p.w * 0.45, -p.h / 3);
    ctx.lineTo(p.w / 2, p.h * 0.1);
    ctx.lineTo(p.w * 0.2, p.h / 2);
    ctx.lineTo(-p.w / 2, p.h / 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,240,.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-p.w / 2 + 4, -p.h / 2 + 4);
    ctx.lineTo(p.w * 0.4, -p.h / 3 + 3);
    ctx.stroke();
    ctx.restore();
  }
}
// flames licking up a blade; heat 0..1 (white-hot at the end)
function swordFlames(tx, ty, ang, L, heat, t) {
  const dx = Math.cos(ang),
    dy = Math.sin(ang),
    nx = -dy,
    ny = dx;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const f = 0.08 + (i / 16) * 0.86,
      x = tx - dx * L * f,
      y = ty - dy * L * f,
      h = (40 + 90 * heat) * (0.6 + 0.4 * Math.abs(Math.sin(t * 7 + i * 1.9))),
      w = 24 + 20 * heat;
    for (const [sc, col] of [
      [1, `rgba(255,90,20,${0.35 + 0.35 * heat})`],
      [0.65, `rgba(255,170,50,${0.45 + 0.4 * heat})`],
      [0.35, `rgba(255,250,200,${0.3 + 0.6 * heat})`],
    ]) {
      for (const sd of [-1, 1]) {
        const bx = x + nx * sd * 18,
          by = y + ny * sd * 18,
          px = bx + nx * sd * h * sc * 0.5 - dx * h * sc * 0.3 + Math.sin(t * 11 + i) * 6,
          py = by + ny * sd * h * sc * 0.5 - dy * h * sc * 0.3 - h * sc * 0.6;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(bx - dx * w * sc * 0.5, by - dy * w * sc * 0.5);
        ctx.quadraticCurveTo(px, py + h * sc * 0.3, px, py);
        ctx.quadraticCurveTo(px, py + h * sc * 0.3, bx + dx * w * sc * 0.5, by + dy * w * sc * 0.5);
        ctx.fill();
      }
    }
  }
  // the blade glows white-hot
  ctx.strokeStyle = `rgba(255,240,200,${0.25 + 0.6 * heat})`;
  ctx.lineWidth = 30 + 20 * heat;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(tx - dx * 60, ty - dy * 60);
  ctx.lineTo(tx - dx * L * 0.9, ty - dy * L * 0.9);
  ctx.stroke();
  ctx.restore();
}
// the Sword of Fire: an enormous blade slamming down point-first and pushing on the top of the shield
function drawEpee(Q, c, t) {
  const T = Q.st_t,
    RD = 175,
    top = Q.cy - RD;
  let pen = 0;
  if (Q.st === 'esIntro') {
    const k = clamp((T - 0.6) / 1.6, 0, 1);
    pen = -1100 * (1 - k * k * k);
  } else if (Q.st === 'esPush') {
    const cyc = T % 2.4;
    pen =
      6 +
      16 * (1 - Q.esp) +
      Math.sin(T * 32) * 2 -
      (Q.esKick || 0) * 70 -
      (cyc > 2.1 ? ((cyc - 2.1) / 0.3) * 90 : 0);
  } else if (Q.st === 'esWin') pen = -9999;
  else if (Q.st === 'esFail') pen = Math.min(150, T * 900);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createLinearGradient(Q.cx - 160, 0, Q.cx + 160, 0);
  g.addColorStop(0, 'rgba(255,180,80,0)');
  g.addColorStop(0.5, 'rgba(255,200,110,.25)');
  g.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(Q.cx - 160, 0, 320, top + pen);
  ctx.restore();
  drawSwordTip(Q.cx, top + pen, Math.PI / 2, 760, 0, t, Q.st === 'esPush' ? 1 : 0.5);
  swordFlames(Q.cx, top + pen, Math.PI / 2, 760, Math.max(0.15, Q.esHeat || 0), t);
  if (Q.st === 'esWin' && T > 0.3 && T < 1.4)
    beamFx(Q.cx, top, c.x, c.y, 60 * (1 - Math.abs(T - 0.85) / 0.55), [
      'rgba(255,180,60,.3)',
      'rgba(255,230,150,.8)',
      '#ffffff',
    ]);
}
// the arena destroyed: only a floating rock is left under the wizard; through the torn floor of clouds we see the sky far below
function drawPlat() {
  const P = G.plat;
  if (!P || !P.all) return;
  const t = G.time,
    top = GROUND - 18,
    x0 = WZ[0].x;
  ctx.save();
  const g = ctx.createLinearGradient(0, top, 0, H);
  g.addColorStop(0, '#5a7ac8');
  g.addColorStop(0.45, '#9ab8ec');
  g.addColorStop(1, '#ffd9a8');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, W, H - top);
  ctx.fillStyle = 'rgba(255,240,190,.3)';
  for (let i = 0; i < 6; i++) {
    const x = (i * 283) % W;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + 50, top);
    ctx.lineTo(x + 140, H);
    ctx.lineTo(x + 70, H);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 16; i++) {
    const x = ((i * 173 + t * 12) % (W + 200)) - 100,
      y = H - 30 + (i % 3) * 10;
    ctx.beginPath();
    ctx.ellipse(x, y, 90, 18, 0, 0, TAU);
    ctx.fill();
  }
  // rubble still falling and drifting
  for (let i = 0; i < 14; i++) {
    const f = (t * 0.25 + i / 14) % 1,
      x = (i * 211) % W,
      y = top + f * 260;
    ctx.globalAlpha = 1 - f;
    ctx.fillStyle = i % 2 ? '#fffaf0' : '#e8d6b8';
    ctx.beginPath();
    ctx.ellipse(x, y, 16 - f * 6, 9 - f * 3, f * 3, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  const sh = ctx.createLinearGradient(0, top, 0, top + 30);
  sh.addColorStop(0, 'rgba(60,40,30,.35)');
  sh.addColorStop(1, 'rgba(60,40,30,0)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, top, W, 30);
  // the floating rock: a chunk of the cloud floor with a rocky underside
  ctx.fillStyle = '#b8a890';
  ctx.beginPath();
  ctx.moveTo(x0 - 230, GROUND);
  ctx.lineTo(x0 + 230, GROUND);
  ctx.lineTo(x0 + 190, GROUND + 50);
  ctx.lineTo(x0 + 120, GROUND + 70);
  ctx.lineTo(x0 + 60, GROUND + 130);
  ctx.lineTo(x0, GROUND + 170);
  ctx.lineTo(x0 - 50, GROUND + 120);
  ctx.lineTo(x0 - 140, GROUND + 80);
  ctx.lineTo(x0 - 200, GROUND + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a7a64';
  ctx.beginPath();
  ctx.moveTo(x0 + 60, GROUND + 130);
  ctx.lineTo(x0, GROUND + 170);
  ctx.lineTo(x0 - 50, GROUND + 120);
  ctx.lineTo(x0 + 10, GROUND + 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.ellipse(x0 + i * 50, GROUND + 2 + (i % 2) * 4, 44, 16, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(255,200,90,.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 - 200, GROUND + 20);
  ctx.quadraticCurveTo(x0, GROUND + 10, x0 + 200, GROUND + 20);
  ctx.stroke();
  ctx.restore();
}

/* ----- full-screen scenes: waking up, the clash, the ashes, space, the halo, the nap ----- */
function drawSQScene() {
  const Q = G.sq;
  if (Q.k === 'jq')
    return Q.st === 'black'
      ? ((ctx.fillStyle = '#000'), ctx.fillRect(-200, -200, W + 400, H + 400))
      : Q.st === 'wake'
        ? drawWake(Q)
        : drawClash(Q);
  if (Q.k === 'fin') {
    if (Q.st === 'ash') return drawAsh(Q);
    if (Q.st === 'space') return drawSpace(Q);
    if (Q.st === 'halo' || Q.st === 'book') return drawHaloScene(Q);
    if (Q.st === 'home') return drawHome(Q);
  }
}
// the background of the first-person view: the ruined throne of the heavens, seen from the ground
function drawWakeBg(hy, t, T) {
  const X0 = -400,
    X1 = W + 400,
    cx = W / 2;
  // sky: night-violet above, corrupted magenta, a burning horizon
  const sg = ctx.createLinearGradient(0, -400, 0, hy + 40);
  sg.addColorStop(0, '#12082a');
  sg.addColorStop(0.45, '#4a1d5e');
  sg.addColorStop(0.78, '#b04a6a');
  sg.addColorStop(1, '#ffb27a');
  ctx.fillStyle = sg;
  ctx.fillRect(X0, -400, X1 - X0, hy + 440);
  // stars still visible high up
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 60; i++) {
    const x = ((i * 137.5) % (X1 - X0)) + X0,
      y = -380 + ((i * 89) % 330);
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.5 + i));
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // a broken halo of light behind the horizon
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(cx, hy, 10, cx, hy, 620);
  hg.addColorStop(0, 'rgba(255,220,160,.75)');
  hg.addColorStop(0.35, 'rgba(255,140,110,.3)');
  hg.addColorStop(1, 'rgba(255,100,120,0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(cx, hy, 620, 0, TAU);
  ctx.fill();
  // god rays falling through the clouds
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.2 + Math.sin(t * 0.3 + i) * 0.03,
      L = 1100;
    ctx.fillStyle = `rgba(255,220,180,${0.05 + 0.03 * Math.sin(t * 0.8 + i * 2)})`;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a - 0.04) * L, hy + Math.sin(a - 0.04) * L);
    ctx.lineTo(cx, hy + 60);
    ctx.lineTo(cx + Math.cos(a + 0.04) * L, hy + Math.sin(a + 0.04) * L);
    ctx.fill();
  }
  ctx.restore();
  // far away above the horizon: the Devoured Seraph, wings open, its eye on us
  ctx.save();
  ctx.globalAlpha = 0.55;
  const sy = hy - 210,
    br = 1 + Math.sin(t * 1.2) * 0.03;
  ctx.fillStyle = '#2a1036';
  for (const sd of [-1, 1])
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(cx, sy);
      ctx.quadraticCurveTo(
        cx + sd * (180 + k * 70) * br,
        sy - 170 + k * 60,
        cx + sd * (330 + k * 40) * br,
        sy - 60 + k * 90
      );
      ctx.quadraticCurveTo(cx + sd * (200 + k * 40), sy + 10 + k * 30, cx, sy + 20);
      ctx.fill();
    }
  ctx.beginPath();
  ctx.arc(cx, sy, 46, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'lighter';
  const eg = ctx.createRadialGradient(cx, sy, 2, cx, sy, 70);
  eg.addColorStop(0, 'rgba(230,180,255,.95)');
  eg.addColorStop(0.3, 'rgba(170,80,255,.5)');
  eg.addColorStop(1, 'rgba(120,40,200,0)');
  ctx.fillStyle = eg;
  ctx.beginPath();
  ctx.arc(cx, sy, 70, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(cx, sy, 14, 6 + 3 * Math.sin(t * 2), 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a0a50';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(t * 0.7) * 3, sy, 4, 0, TAU);
  ctx.fill();
  ctx.restore();
  // soft banks of clouds in three layers, pinker near the horizon
  const bank = (y, sc, col, sp, seed) => {
    ctx.fillStyle = col;
    for (let i = -2; i < 14; i++) {
      const x = ((i * 190 * sc + t * sp + seed) % (X1 - X0 + 400)) + X0 - 200;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(
          x + j * 46 * sc,
          y - Math.sin(i * 1.7 + j * 1.3) * 22 * sc - (j === 1 || j === 2 ? 18 * sc : 0),
          (40 + (j % 2) * 18) * sc,
          0,
          TAU
        );
        ctx.fill();
      }
    }
  };
  bank(hy - 120, 1.4, 'rgba(120,70,130,.5)', 6, 40);
  bank(hy - 60, 1.1, 'rgba(220,140,150,.55)', 10, 300);
  bank(hy - 10, 0.9, 'rgba(255,214,190,.85)', 16, 120);
  // broken golden columns on floating islands
  for (const [x, y, h, tilt2] of [
    [cx - 520, hy - 40, 190, -0.06],
    [cx - 380, hy - 20, 120, 0.12],
    [cx + 430, hy - 50, 230, 0.04],
    [cx + 610, hy - 10, 140, -0.15],
  ]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt2);
    ctx.fillStyle = '#3a2a3a';
    ctx.beginPath();
    ctx.moveTo(-70, 0);
    ctx.lineTo(70, 0);
    ctx.lineTo(30, 50);
    ctx.lineTo(-10, 70);
    ctx.lineTo(-40, 40);
    ctx.fill();
    const cg = ctx.createLinearGradient(-20, 0, 20, 0);
    cg.addColorStop(0, '#8a6a4a');
    cg.addColorStop(0.5, '#f2d9a6');
    cg.addColorStop(1, '#a07a50');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-20, -h);
    ctx.lineTo(-6, -h - 18);
    ctx.lineTo(4, -h + 6);
    ctx.lineTo(20, -h - 10);
    ctx.lineTo(20, 0);
    ctx.fill();
    ctx.fillStyle = 'rgba(80,50,40,.35)';
    for (let k = -12; k <= 12; k += 8) ctx.fillRect(k, -h + 10, 2, h - 12);
    ctx.fillStyle = '#d9b87a';
    ctx.fillRect(-28, -10, 56, 10);
    ctx.restore();
  }
  // the edge of the clouds at the horizon
  ctx.fillStyle = '#fff1e0';
  for (let i = -3; i < 16; i++) {
    ctx.beginPath();
    ctx.ellipse(i * 120 - 60, hy + 8 + (i % 2) * 5, 90, 24, 0, 0, TAU);
    ctx.fill();
  }
  // the floor we lie on: cracked marble tiles running to the horizon
  const fg = ctx.createLinearGradient(0, hy, 0, H + 300);
  fg.addColorStop(0, '#e9dcc4');
  fg.addColorStop(0.5, '#bba98c');
  fg.addColorStop(1, '#5e4f46');
  ctx.fillStyle = fg;
  ctx.fillRect(X0, hy + 14, X1 - X0, H + 400);
  ctx.strokeStyle = 'rgba(90,70,60,.35)';
  ctx.lineWidth = 2;
  for (let k = -14; k <= 14; k++) {
    ctx.beginPath();
    ctx.moveTo(cx + k * 18, hy + 14);
    ctx.lineTo(cx + k * 260, H + 400);
    ctx.stroke();
  }
  for (let k = 1; k < 9; k++) {
    const y = hy + 14 + Math.pow(k / 8, 2.2) * (H + 300 - hy);
    ctx.lineWidth = 1 + k * 0.4;
    ctx.beginPath();
    ctx.moveTo(X0, y);
    ctx.lineTo(X1, y);
    ctx.stroke();
  }
  // glowing cracks in the marble
  for (const [x0, y0, ln, a0] of [
    [cx - 360, hy + 200, 260, 0.3],
    [cx + 250, hy + 160, 300, 2.6],
    [cx - 80, hy + 330, 360, 1.2],
    [cx + 520, hy + 300, 200, 2.2],
  ]) {
    ctx.beginPath();
    let x = x0,
      y = y0,
      a = a0;
    ctx.moveTo(x, y);
    for (let j = 0; j < 7; j++) {
      a += Math.sin(j * 2.3 + x0) * 0.6;
      x += (Math.cos(a) * ln) / 7;
      y += (Math.sin(a) * ln) / 14;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(40,25,30,.8)';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,${(150 + 40 * Math.sin(t * 6 + x0)) | 0},70,.85)`;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  // rubble and a fallen column close to us
  ctx.fillStyle = '#7a6656';
  for (let i = 0; i < 9; i++) {
    const x = ((i * 211 + 60) % (W + 200)) - 100,
      y = H - 40 + (i % 3) * 30,
      r = 26 + (i % 4) * 16;
    ctx.beginPath();
    ctx.moveTo(x - r, y + r);
    ctx.lineTo(x - r * 0.6, y - r * 0.5);
    ctx.lineTo(x + r * 0.3, y - r * 0.8);
    ctx.lineTo(x + r, y + r);
    ctx.fill();
  }
  ctx.save();
  ctx.translate(cx - 560, H - 60);
  ctx.rotate(-0.18);
  const fc = ctx.createLinearGradient(0, -60, 0, 60);
  fc.addColorStop(0, '#f2e2c0');
  fc.addColorStop(1, '#8a7258');
  ctx.fillStyle = fc;
  ctx.fillRect(-240, -60, 480, 120);
  ctx.fillStyle = 'rgba(90,70,50,.3)';
  for (let y = -48; y < 60; y += 22) ctx.fillRect(-240, y, 480, 4);
  ctx.fillStyle = '#d9c4a0';
  ctx.beginPath();
  ctx.ellipse(240, 0, 26, 60, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  // smoke drifting up and embers floating
  for (let i = 0; i < 6; i++) {
    const f = (t * 0.18 + i / 6) % 1,
      x = (i * 310 + 90) % W,
      y = hy + 120 - f * 360,
      r = 70 + f * 110,
      sm = ctx.createRadialGradient(x, y, 0, x, y, r);
    sm.addColorStop(0, `rgba(60,35,60,${0.16 * Math.sin(f * Math.PI)})`);
    sm.addColorStop(1, 'rgba(60,35,60,0)');
    ctx.fillStyle = sm;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const f = (t * (0.15 + (i % 5) * 0.04) + i * 0.137) % 1,
      x = ((i * 173) % (W + 200)) - 100 + Math.sin(t * 2 + i) * 20,
      y = H + 40 - f * (H + 200);
    ctx.fillStyle = `rgba(255,${150 + (i % 3) * 40},80,${0.7 * Math.sin(f * Math.PI)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.5 + (i % 3), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// first-person: our eyes open on the ruins; the two swords tear out of the ground, turn their points on us and rush at us
function drawWake(Q) {
  const T = Q.st_t,
    t = G.time,
    ez = k => k * k * (3 - 2 * k);
  const rise = clamp((T - 1.3) / 0.7, 0, 1),
    turn = ez(clamp((T - 2) / 0.5, 0, 1)),
    rush = clamp((T - 2.5) / 1.3, 0, 1);
  const shk = 4 + rush * 26;
  ctx.save();
  ctx.translate(rnd(-shk, shk) * (rush > 0 ? 1 : 0.2), rnd(-shk, shk) * (rush > 0 ? 1 : 0.2));
  // lying on the ground: the horizon is tilted and slowly straightens
  const tilt = -0.32 + 0.18 * ez(clamp(T / 2.4, 0, 1)),
    hy = H * 0.5;
  ctx.save();
  ctx.translate(W / 2, hy);
  ctx.rotate(tilt);
  ctx.translate(-W / 2, -hy);
  drawWakeBg(hy, t, T);
  ctx.restore();
  // speed lines rushing out of the vanishing point
  if (rush > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * TAU + i * 0.37,
        f = (t * 2.4 + i * 0.113) % 1,
        r0 = 60 + f * 700,
        r1 = r0 + 80 + rush * 260;
      ctx.strokeStyle = `rgba(255,230,200,${0.12 + 0.4 * rush * (1 - f)})`;
      ctx.lineWidth = 2 + rush * 3;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(a) * r0, H * 0.46 + Math.sin(a) * r0);
      ctx.lineTo(W / 2 + Math.cos(a) * r1, H * 0.46 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  }
  // the two swords
  for (const s of [-1, 1]) {
    if (rise <= 0) continue;
    const far = [W / 2 + s * 300, hy + 70 - s * 300 * Math.tan(tilt) * 0],
      near = [W / 2 + s * 150, H * 0.46];
    const re = Math.pow(rush, 2.2),
      x = far[0] + (near[0] - far[0]) * re,
      y = far[1] - 150 * ez(rise) + (near[1] - (far[1] - 150)) * re;
    const sc = 0.45 * Math.exp(re * 2.6),
      fore = 1 - 0.72 * turn,
      ang = -Math.PI / 2 + (Math.PI / 2 + s * 0.35 + Math.PI / 2) * turn;
    // glow and a glint on the tip, growing as it comes
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = 60 * sc + 40 * turn,
      g = ctx.createRadialGradient(x, y, 2, x, y, gr * 2);
    g.addColorStop(0, `rgba(255,250,220,${0.5 + 0.5 * turn})`);
    g.addColorStop(0.4, `rgba(255,170,60,${0.35 + 0.3 * rush})`);
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, gr * 2, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.scale(sc * fore, sc);
    drawSwordTip(0, 0, 0, 320, 0.35, t, 1);
    ctx.restore();
    if (turn > 0.6) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,255,255,${0.6 + 0.4 * Math.sin(t * 30)})`;
      ctx.lineWidth = 2 + sc;
      const L = 20 + 30 * sc;
      ctx.beginPath();
      ctx.moveTo(x - L, y);
      ctx.lineTo(x + L, y);
      ctx.moveTo(x, y - L);
      ctx.lineTo(x, y + L);
      ctx.stroke();
      ctx.restore();
    }
    if (rise < 1 && Math.random() < 0.9)
      part(
        'chunk',
        far[0] + rnd(-30, 30),
        far[1],
        rnd(-260, 260),
        rnd(-500, -150),
        1,
        0,
        Math.random() < 0.5 ? '#e8d6b8' : '#fffaf0',
        { g: 1300, w: rnd(6, 16), h: rnd(4, 10), vr: rnd(-8, 8) }
      );
  }
  ctx.restore();
  drawParticles();
  // half-conscious: blurry white at first, a red heartbeat at the edges
  ctx.fillStyle = `rgba(255,255,255,${0.3 * (1 - clamp(T / 1.8, 0, 1))})`;
  ctx.fillRect(0, 0, W, H);
  const beat = 0.55 + 0.25 * Math.max(0, Math.sin(t * 8)) + rush * 0.2,
    vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.7);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(90,0,10,${beat})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  // the eyelids: they open, blink shut, then open wide; they half close again when the swords turn on us
  let o =
    T < 0.5
      ? (T / 0.5) * 0.35
      : T < 0.8
        ? 0.35 - ((T - 0.5) / 0.3) * 0.3
        : T < 1.2
          ? 0.05 + ((T - 0.8) / 0.4) * 0.95
          : 1;
  if (T > 2.1 && T < 2.4) o = 1 - 0.35 * Math.sin(((T - 2.1) / 0.3) * Math.PI);
  const gap = H * 0.56 * o;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(W, H / 2 - gap);
  ctx.quadraticCurveTo(W / 2, H / 2 - gap * 2.1, 0, H / 2 - gap);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(W, H);
  ctx.lineTo(W, H / 2 + gap);
  ctx.quadraticCurveTo(W / 2, H / 2 + gap * 2.1, 0, H / 2 + gap);
  ctx.closePath();
  ctx.fill();
  if (T > 3.75) {
    ctx.fillStyle = `rgba(255,240,230,${clamp((T - 3.75) / 0.25, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
function clashLayout(Q) {
  const pan = Q.st === 'pan' ? clamp(Q.st_t / 2, 0, 1) : 1,
    k = pan < 0.5 ? 2 * pan * pan : 1 - Math.pow(-2 * pan + 2, 2) / 2;
  return {
    k,
    wx: W / 2 + (330 - W / 2) * k,
    sx: W / 2 + (1180 - W / 2) * k,
    sy: 440 + (520 - 440) * k,
    ss: SER_S + (1.05 - SER_S) * k,
    sky: -260 * k,
  };
}
function drawDuelStage(L) {
  const t = G.time;
  const sg = ctx.createLinearGradient(0, 0, 0, H);
  sg.addColorStop(0, '#2a0a48');
  sg.addColorStop(0.5, '#a0507a');
  sg.addColorStop(1, '#ffcf80');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(L.sky, 0);
  for (let i = 0; i < 9; i++) {
    const x = ((i * 260) % 2200) - 200,
      y = 520 + (i % 3) * 60;
    ctx.fillStyle = `rgba(255,236,210,${0.35 + 0.1 * (i % 3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 220, 60, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  const vg = ctx.createLinearGradient(0, GROUND, 0, H);
  vg.addColorStop(0, 'rgba(255,214,160,.9)');
  vg.addColorStop(1, '#f0b880');
  ctx.fillStyle = vg;
  ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  for (let i = 0; i < 10; i++) {
    const x = ((i * 190 + t * 20) % (W + 200)) - 100;
    ctx.beginPath();
    ctx.ellipse(x, H - 24 + (i % 2) * 10, 100, 16, 0, 0, TAU);
    ctx.fill();
  }
}
function drawStageWizard(L, c) {
  const w = WZ[0],
    x0 = L.wx;
  ctx.fillStyle = '#b8a890';
  ctx.beginPath();
  ctx.moveTo(x0 - 160, GROUND);
  ctx.lineTo(x0 + 160, GROUND);
  ctx.lineTo(x0 + 120, GROUND + 50);
  ctx.lineTo(x0 + 40, GROUND + 120);
  ctx.lineTo(x0 - 30, GROUND + 90);
  ctx.lineTo(x0 - 130, GROUND + 50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(x0 + i * 46, GROUND + 2, 40, 14, 0, 0, TAU);
    ctx.fill();
  }
  const ox2 = w.x,
    side = w.side,
    aim = G.aim;
  w.x = L.wx;
  w.side = 1;
  G.aim = { x: c.x, y: c.y };
  try {
    drawWizard(w, GROUND, null);
  } finally {
    w.x = ox2;
    w.side = side;
    G.aim = aim;
  }
}
// our golden beam: a white core, braided ribbons of light, runic rings racing toward the enemy
function goldBeam(x0, y0, x1, y1, th, t) {
  const ang = Math.atan2(y1 - y0, x1 - x0),
    L = Math.hypot(x1 - x0, y1 - y0);
  ctx.save();
  ctx.translate(x0, y0);
  ctx.rotate(ang);
  ctx.globalCompositeOperation = 'lighter';
  for (const [wf, col] of [
    [1, 'rgba(255,170,40,.2)'],
    [0.7, 'rgba(255,200,90,.35)'],
    [0.42, 'rgba(255,230,150,.7)'],
    [0.16, 'rgba(255,255,240,1)'],
  ]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const f = i / 24,
        w2 = (th * wf * (0.3 + 0.7 * Math.min(1, f * 4))) / 2 + Math.sin(t * 30 + f * 20) * 5 * wf;
      i ? ctx.lineTo(f * L, -w2) : ctx.moveTo(0, -w2);
    }
    for (let i = 24; i >= 0; i--) {
      const f = i / 24,
        w2 =
          (th * wf * (0.3 + 0.7 * Math.min(1, f * 4))) / 2 + Math.sin(t * 27 + f * 17 + 1) * 5 * wf;
      ctx.lineTo(f * L, w2);
    }
    ctx.closePath();
    ctx.fill();
  }
  for (const ph of [0, Math.PI]) {
    ctx.strokeStyle = 'rgba(255,250,210,.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40,
        y = Math.sin(f * 16 - t * 18 + ph) * th * 0.28 * Math.min(1, f * 4);
      i ? ctx.lineTo(f * L, y) : ctx.moveTo(0, y);
    }
    ctx.stroke();
  }
  if (th < 520)
    for (let r = 0; r < 6; r++) {
      const f = (t * 1.6 + r / 6) % 1,
        x = f * L,
        rr = th * 0.36 * Math.min(1, f * 4);
      ctx.strokeStyle = `rgba(255,240,190,${0.8 * (1 - f * 0.5)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x, 0, 10, rr, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,250,220,.9)';
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + t * 4;
        ctx.fillRect(x - 2 + Math.cos(a) * 5, Math.sin(a) * rr - 2, 4, 4);
      }
    }
  ctx.restore();
  orbFx(x0, y0, Math.min(th, 520) * 0.42, '#ffffff', 'rgba(255,220,120,');
}
function drawClash(Q) {
  const e = Q.e,
    t = G.time,
    L = clashLayout(Q);
  drawDuelStage(L);
  const fight = Q.st === 'clash' ? (Q.surgeT > 0 ? 1 : 0.4) : 0,
    ox = e.x,
    oy = e.y;
  e.x = L.sx + rnd(-1, 1) * 6 * fight;
  e.y = L.sy + e.h / 2 + rnd(-1, 1) * 6 * fight;
  e.sS = L.ss * (1 + 0.04 * fight * Math.sin(t * 14));
  try {
    drawEnemy(e);
    seraphFusedFx(e);
  } finally {
    e.x = ox;
    e.y = oy;
    e.sS = 0;
  }
  const c = { x: L.sx, y: L.sy };
  drawStageWizard(L, c);
  const tip = [L.wx + 60, GROUND - 170];
  if (Q.st === 'pan' && Q.st_t > 2) {
    const k = clamp((Q.st_t - 2) / 2.2, 0, 1);
    orbFx(tip[0], tip[1], 30 + 120 * k, '#fff3b0', 'rgba(255,200,80,');
    orbFx(c.x, c.y, 40 + 160 * k, '#f0d0ff', 'rgba(170,70,255,');
  }
  if (Q.st === 'clash' || Q.st === 'win' || Q.st === 'lose') {
    const T = Q.st_t,
      p =
        Q.st === 'win'
          ? 0.94 + 0.06 * clamp(T / 0.5, 0, 1)
          : Q.st === 'lose'
            ? Math.max(0, 0.06 - T * 0.2)
            : Q.p;
    const mx = tip[0] + (c.x - tip[0]) * p,
      my = tip[1] + (c.y - tip[1]) * p,
      base = 300 + 40 * Math.sin(t * 20),
      theirs = base * (Q.surgeT > 0 ? 1.5 : 1.05) * (1 + 0.12 * Math.sin(t * 2.6 * 2));
    const ours = Q.st === 'win' ? base + 480 * clamp((T - 0.2) / 1, 0, 1) : base;
    if (Q.st === 'win')
      goldBeam(
        tip[0],
        tip[1],
        W + 300,
        tip[1] + (c.y - tip[1]) * ((W + 300 - tip[0]) / (c.x - tip[0])),
        ours,
        t
      );
    else {
      goldBeam(tip[0], tip[1], mx, my, ours, t);
      beamFx(c.x, c.y, mx, my, Q.st === 'lose' ? base * 1.6 : theirs, [
        'rgba(130,30,230,.25)',
        'rgba(190,120,255,.55)',
        'rgba(250,235,255,.95)',
      ]);
    }
    if (Q.st === 'lose')
      beamFx(c.x, c.y, -200, tip[1] - 40, base * 1.8 * clamp(T / 0.4, 0, 1), [
        'rgba(130,30,230,.3)',
        'rgba(190,120,255,.6)',
        'rgba(250,235,255,.95)',
      ]);
    if (Q.st === 'clash') {
      orbFx(
        mx,
        my,
        130 + 40 * Math.sin(t * 25) + (Q.tapFx || 0) * 50 + (Q.surgeT > 0 ? 60 : 0),
        '#ffffff',
        Q.surgeT > 0 ? 'rgba(220,170,255,' : 'rgba(255,230,200,'
      );
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = i % 2 ? '#e0c2ff' : '#fff3b0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        let x = mx,
          y = my;
        ctx.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
          x += rnd(-50, 50);
          y += rnd(-60, 60);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      if (Math.random() < 0.9)
        part(
          'spark',
          mx,
          my,
          rnd(-600, 600),
          rnd(-600, 600),
          0.4,
          rnd(3, 7),
          Math.random() < 0.5 ? '#fff3b0' : '#e0c2ff'
        );
      const bw = 700,
        bx = W / 2 - bw / 2,
        by = 60;
      ctx.fillStyle = 'rgba(10,0,25,.7)';
      ctx.fillRect(bx - 6, by - 6, bw + 12, 36);
      ctx.fillStyle = '#ffd76e';
      ctx.fillRect(bx, by, bw * Q.p, 24);
      ctx.fillStyle = '#9d5cff';
      ctx.fillRect(bx + bw * Q.p, by, bw * (1 - Q.p), 24);
      ctx.fillStyle = '#fff';
      ctx.fillRect(bx + bw * Q.p - 3, by - 8, 6, 40);
      outlined(
        'TAPE SUR L’ÉCRAN !',
        W / 2,
        140 + Math.sin(t * 10) * 4,
        '#fff3b0',
        '900 44px Nunito, sans-serif',
        'center',
        7
      );
    }
  }
  drawParticles();
  if (Q.st === 'lose') {
    ctx.fillStyle = `rgba(120,40,200,${clamp(Q.st_t / 1.2, 0, 0.85)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (G.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, G.flash)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
function orbFx(x, y, r, core, rgba) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, core);
  g.addColorStop(0.4, rgba + '.8)');
  g.addColorStop(1, rgba + '0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
function beamFx(x0, y0, x1, y1, th, cols) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  [th, th * 0.5, th * 0.18].forEach((lw, i) => {
    ctx.strokeStyle = cols[i];
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  });
  ctx.restore();
}

// the swords' colours: gold, or violet for the fused angel (drawn in its own colours: a colour filter on the canvas was very slow)
const SWPAL = {
  gold: {
    f0: '255,170,60',
    f1: '255,140,40',
    f2: '255,240,180',
    b: ['#fffbe0', '#ffe08a', '#d8a840', '#8a5a10'],
    ink: '#5a3a08',
    ful: 'rgba(120,80,10,.6)',
    gd: '#ffd76e',
    grip: '#6a3a14',
    strip: '#c8a040',
  },
  void: {
    f0: '180,140,255',
    f1: '180,140,255',
    f2: '243,230,255',
    b: ['#f8f0ff', '#d6b6ff', '#9a6ae0', '#45177e'],
    ink: '#2a0f4a',
    ful: 'rgba(70,20,120,.6)',
    gd: '#e6c8ff',
    grip: '#6a3fc8',
    strip: '#d9c2ff',
    rim: 'rgba(246,232,255,.85)',
  }, // (a light rim keeps the guard's shape on the dark sky)
};
function drawJudgeSword(hx, hy, ang, L, crack, t, glow, pal) {
  const P = pal || SWPAL.gold;
  if (L < 20) return;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(ang);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const fg = ctx.createLinearGradient(0, 0, L, 0);
  fg.addColorStop(0, `rgba(${P.f0},0)`);
  fg.addColorStop(0.3, `rgba(${P.f1},${0.45 + 0.3 * glow})`);
  fg.addColorStop(1, `rgba(${P.f2},${0.7 + 0.3 * glow})`);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(60, -40);
  for (let i = 1; i <= 8; i++) {
    const x = 60 + (L - 40) * (i / 8);
    ctx.lineTo(x, -40 - 14 * Math.sin(t * 14 + i * 1.7) * (1 - i / 9) - (i % 2) * 10);
  }
  ctx.lineTo(L + 40, 0);
  for (let i = 8; i >= 1; i--) {
    const x = 60 + (L - 40) * (i / 8);
    ctx.lineTo(x, 40 + 14 * Math.sin(t * 13 + i * 2.1) * (1 - i / 9) + (i % 2) * 10);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const bg = ctx.createLinearGradient(0, -22, 0, 22);
  bg.addColorStop(0, P.b[0]);
  bg.addColorStop(0.45, P.b[1]);
  bg.addColorStop(0.55, P.b[2]);
  bg.addColorStop(1, P.b[3]);
  ctx.fillStyle = bg;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, -22);
  ctx.lineTo(L - 50, -18);
  ctx.lineTo(L, 0);
  ctx.lineTo(L - 50, 18);
  ctx.lineTo(70, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = P.ful;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, 0);
  ctx.lineTo(L - 70, 0);
  ctx.stroke();
  ctx.fillStyle = P.gd;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.quadraticCurveTo(58, -50, 80, -86);
  ctx.quadraticCurveTo(46, -60, 44, 0);
  ctx.quadraticCurveTo(46, 60, 80, 86);
  ctx.quadraticCurveTo(58, 50, 70, 0);
  if (P.rim) {
    ctx.save();
    ctx.strokeStyle = P.rim;
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.restore();
  }
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = P.grip;
  ctx.fillRect(-30, -11, 76, 22);
  ctx.strokeRect(-30, -11, 76, 22);
  ctx.strokeStyle = P.strip;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-24 + i * 14, -11);
    ctx.lineTo(-18 + i * 14, 11);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(-38, 0);
  ctx.fillStyle = P.gd;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.stroke();
  angelEye(ctx, 7, 1, 0, 0.9, crack > 0.5);
  ctx.restore();
  if (crack > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(70, -22);
    ctx.lineTo(L - 50, -18);
    ctx.lineTo(L, 0);
    ctx.lineTo(L - 50, 18);
    ctx.lineTo(70, 22);
    ctx.closePath();
    ctx.clip();
    const cg = ctx.createLinearGradient(L, 0, L - L * crack, 0);
    cg.addColorStop(0, 'rgba(60,0,90,.75)');
    cg.addColorStop(1, 'rgba(60,0,90,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(0, -30, L, 60);
    ctx.strokeStyle = `rgba(220,140,255,${0.7 + 0.3 * Math.sin(t * 10)})`;
    ctx.lineWidth = 2.5;
    const n = 2 + Math.round(crack * 9);
    for (let i = 0; i < n; i++) {
      let x = L - 20 - ((i * 53) % Math.max(40, (L - 100) * crack)),
        y = ((i * 37) % 30) - 15;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x -= 14 + ((i + j) % 3) * 8;
        y += ((i * 7 + j * 13) % 2 ? 1 : -1) * (6 + (j % 3) * 4);
        ctx.lineTo(x, clamp(y, -20, 20));
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function upFin(dt) {
  const Q = G.sq,
    T = (Q.st_t += dt),
    go = s => {
      Q.st = s;
      Q.st_t = 0;
      Q.skip = 0;
    };
  if (Q.st === 'ash') {
    // close on the angel inside our beam: it struggles, turns black and burns away; the ashes fly to the right with the beam
    const xD = ashX(T);
    if (T > 2.6 && T < 6)
      for (let i = 0; i < 10; i++) {
        const y = H * 0.48 + rnd(-380, 380),
          ember = Math.random() < 0.2;
        part(
          ember ? 'spark' : 'chunk',
          xD + rnd(-14, 14),
          y,
          rnd(500, 1000),
          rnd(-80, 40),
          ember ? 1 : 1.6,
          ember ? 3 : 0,
          ember ? '#ffb050' : Math.random() < 0.6 ? '#1e181c' : '#5a4a50',
          ember ? { drag: 0.2 } : { g: -10, w: rnd(4, 12), h: rnd(3, 7), vr: rnd(-6, 6), drag: 0.2 }
        );
      }
    if (T > 0.3 && once2(Q, 'cry')) {
      dvSfx('roar');
      sfx('horn');
    }
    if (T > 2.6 && once2(Q, 'ash')) {
      sfx('evil');
    }
    if (T > 7) go('space');
  } else if (Q.st === 'space') {
    if (T > 0.2 && once2(Q, 'sp')) sfx('fireup');
    if (T > 6.4 || (Q.skip && T > 1)) go('halo');
  } else if (Q.st === 'halo') {
    if (T > 1.1 && once2(Q, 'got')) {
      ADV.halo = true;
      store.set('sw_adv', ADV);
      sfx('win');
    }
    if (T > 6 || (Q.skip && T > 1.6)) {
      if (!ADV.halo) {
        ADV.halo = true;
        store.set('sw_adv', ADV);
      }
      go('book');
      storyPage('seraph', () => {
        if (G.sq === Q) go('home');
      });
    } // (5.0: the last page of the story)
  } else if (Q.st === 'home') {
    if (T > HOME_END() || (Q.skip && T > 1.5)) finEnd();
  }
}
// the line where the angel turns to ash, sweeping from left to right like the beam
const ashX = T => -100 + clamp((T - 2.6) / 3.4, 0, 1) * (W + 300);
function drawAsh(Q) {
  const e = Q.e,
    T = Q.st_t,
    t = G.time;
  // inside the beam: everything is golden light rushing to the right
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#ffb84a');
  bg.addColorStop(0.3, '#ffe9a8');
  bg.addColorStop(0.5, '#fffdf0');
  bg.addColorStop(0.7, '#ffe9a8');
  bg.addColorStop(1, '#ffb84a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) {
    const y = (i * 137) % H,
      x = ((i * 263 + t * (900 + (i % 5) * 200)) % (W + 600)) - 300;
    ctx.strokeStyle = `rgba(255,255,240,${0.25 + 0.2 * (i % 3)})`;
    ctx.lineWidth = 2 + (i % 4) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 180 + (i % 3) * 120, y);
    ctx.stroke();
  }
  ctx.restore();
  // the angel, struggling in the light, then blackening and burning away
  const xD = ashX(T),
    dark = clamp((T - 1.2) / 1.4, 0, 1),
    fight = 1 - clamp((T - 2.6) / 2, 0, 1);
  if (xD < W + 100) {
    const ox = e.x,
      oy = e.y;
    e.x = W / 2 + 60 + rnd(-10, 10) * fight;
    e.y = H * 0.48 + e.h / 2 + rnd(-10, 10) * fight;
    e.sS = 1.7;
    const draw = () => {
      ctx.save();
      ctx.translate(e.x, H * 0.48);
      ctx.rotate(Math.sin(t * 7) * 0.07 * fight);
      ctx.translate(-e.x, -H * 0.48);
      const Tn = tintBegin(
        e,
        SER_FUSE.f +
          ` brightness(${(1 - dark * 0.9).toFixed(2)}) saturate(${(1 - dark).toFixed(2)})`
      );
      try {
        drawEnemy0(e);
      } finally {
        tintEnd(Tn);
      }
      ctx.restore();
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(xD, 0, W, H);
    ctx.clip();
    draw();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(xD, 0, W, H);
    ctx.clip();
    ctx.globalAlpha = 1 - dark * 0.5;
    try {
      seraphFusedFx(e);
    } finally {
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    e.x = ox;
    e.y = oy;
    e.sS = 0;
    if (T > 2.6) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(xD - 40, 0, xD + 12, 0);
      g.addColorStop(0, 'rgba(255,150,60,0)');
      g.addColorStop(0.7, 'rgba(255,160,70,.7)');
      g.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = g;
      ctx.fillRect(xD - 40, 0, 52, H);
      ctx.restore();
    }
  }
  // the light washes over it again
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,240,190,.18)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawParticles();
  const cover = 1 - clamp((T - 0.1) / 0.6, 0, 1);
  if (cover > 0) {
    ctx.fillStyle = `rgba(255,248,220,${cover})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (T > 6.3) {
    ctx.fillStyle = `rgba(255,255,255,${clamp((T - 6.3) / 0.7, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
}
function drawSpace(Q) {
  const T = Q.st_t,
    t = G.time;
  const bgS = ctx.createRadialGradient(W * 0.7, H * 0.2, 50, W * 0.5, H * 0.5, W);
  bgS.addColorStop(0, '#120a30');
  bgS.addColorStop(1, '#010008');
  ctx.fillStyle = bgS;
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 220; i++) {
    const x = (i * 977) % W,
      y = (i * 613) % H,
      a = 0.3 + 0.7 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.fillRect(x, y, i % 7 ? 1.5 : 2.5, i % 7 ? 1.5 : 2.5);
  }
  const mg = ctx.createRadialGradient(1300, 150, 10, 1320, 160, 70);
  mg.addColorStop(0, '#f4f0e8');
  mg.addColorStop(1, '#a8a49c');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(1320, 160, 58, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,116,110,.5)';
  for (const [x, y, r] of [
    [1300, 140, 10],
    [1342, 176, 13],
    [1312, 190, 7],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  const R = 1500,
    px = W / 2,
    py = H + R - 330,
    zoom = 1 + T * 0.012,
    ia = -Math.PI / 2 - 0.27,
    ix = px + Math.cos(ia) * (R - 6),
    iy = py + Math.sin(ia) * (R - 6);
  ctx.save();
  ctx.translate(ix, iy);
  ctx.scale(zoom, zoom);
  ctx.translate(-ix, -iy);
  const atm = ctx.createRadialGradient(px, py, R - 10, px, py, R + 60);
  atm.addColorStop(0, 'rgba(120,200,255,.6)');
  atm.addColorStop(1, 'rgba(120,200,255,0)');
  ctx.fillStyle = atm;
  ctx.beginPath();
  ctx.arc(px, py, R + 60, 0, TAU);
  ctx.fill();
  const pg = ctx.createRadialGradient(px - 300, py - R, 100, px, py, R);
  pg.addColorStop(0, '#5ab0ff');
  pg.addColorStop(0.5, '#1a5aa8');
  pg.addColorStop(1, '#0a1a40');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(px, py, R, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(ix, iy + 40);
  ctx.rotate(ia + Math.PI / 2);
  ctx.fillStyle = '#e8d8a0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 150, 38, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3a8a4a';
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const a = (i / 20) * TAU,
      r = 1 + 0.12 * Math.sin(i * 3.1) + 0.08 * Math.cos(i * 5.7);
    const x = Math.cos(a) * 138 * r,
      y = Math.sin(a) * 32 * r;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.fill();
  ctx.fillStyle = '#e8eef8';
  ctx.beginPath();
  ctx.ellipse(-90, -8, 26, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6a4a3a';
  ctx.beginPath();
  ctx.moveTo(90, -16);
  ctx.lineTo(104, -2);
  ctx.lineTo(76, -2);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 22; i++) {
    const a = -Math.PI / 2 + (i - 11) * 0.045 + t * 0.003;
    if (Math.abs(a - ia) < 0.06 && T > 0.5) continue;
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.beginPath();
    ctx.ellipse(
      px + Math.cos(a) * (R - 30),
      py + Math.sin(a) * (R - 30),
      60 + (i % 3) * 30,
      12,
      a + Math.PI / 2,
      0,
      TAU
    );
    ctx.fill();
  }
  for (let i = 0; i < 2; i++) {
    const f = clamp((T - i * 0.5) / 3, 0, 1);
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - f)})`;
    ctx.lineWidth = 8 - 5 * f;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(ia + Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, 0, 40 + f * 480, 10 + f * 60, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // our beam crosses the whole screen, then thins out to nothing
  const k = clamp(T / 0.8, 0, 1),
    ke = 1 - Math.pow(1 - k, 3),
    ex = W + 400,
    ey = -420,
    bx = ix + (ex - ix) * ke,
    by = iy + (ey - iy) * ke,
    thin = 1 - clamp((T - 4) / 1.6, 0, 1);
  if (thin > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, col] of [
      [170, 'rgba(255,200,80,.22)'],
      [70, 'rgba(255,230,150,.7)'],
      [22, '#ffffff'],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(0.5, lw * thin);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.lineTo(bx, by);
      ctx.stroke();
    }
    for (let i = 0; i < 30; i++) {
      const f = ((t * 0.5 + i / 30) % 1) * ke,
        x = ix + (ex - ix) * f + Math.sin(i * 7 + t * 3) * 26 * thin,
        y = iy + (ey - iy) * f + Math.cos(i * 5 + t * 3) * 26 * thin;
      ctx.fillStyle = `rgba(255,245,200,${(1 - f) * thin})`;
      ctx.fillRect(x, y, 3, 3);
    }
    const g = ctx.createRadialGradient(ix, iy, 4, ix, iy, 260 * thin + 20);
    g.addColorStop(0, 'rgba(255,255,230,.95)');
    g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ix, iy, 260 * thin + 20, 0, TAU);
    ctx.fill();
    if (k < 1) {
      const hg = ctx.createRadialGradient(bx, by, 4, bx, by, 120);
      hg.addColorStop(0, 'rgba(255,255,240,1)');
      hg.addColorStop(1, 'rgba(255,210,120,0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(bx, by, 120, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  if (T < 0.5) {
    ctx.fillStyle = `rgba(255,255,255,${1 - T / 0.5})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (T > 1.6) {
    ctx.globalAlpha = clamp((T - 1.6) / 0.8, 0, 1) * (1 - clamp((T - 4.4) / 0.8, 0, 1));
    outlined(
      'Ta lumière a percé les cieux.',
      W / 2,
      120,
      '#fff3b0',
      '900 38px "Cinzel Decorative", serif',
      'center',
      7
    );
    ctx.globalAlpha = 1;
  }
  if (T > 5.8) {
    ctx.fillStyle = `rgba(255,255,255,${clamp((T - 5.8) / 0.6, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (T > 1)
    outlined(
      'Touche l’écran pour passer',
      W - 30,
      H - 30,
      'rgba(255,255,255,.5)',
      '700 18px Nunito, sans-serif',
      'right',
      3
    );
}
// the reward: the halo of the Seraph comes down in a burst of light
function drawHaloScene(Q) {
  const T = Q.st_t,
    t = G.time;
  const bg = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H * 0.45, W * 0.75);
  bg.addColorStop(0, '#6a5aa8');
  bg.addColorStop(1, '#120c30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(W / 2, H * 0.45);
  ctx.rotate(t * 0.12);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(TAU / 16);
    ctx.fillStyle = `rgba(255,240,190,${0.07 + 0.04 * (i % 2)})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(1100, -50);
    ctx.lineTo(1100, 50);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 12; i++) {
    const x = (i * 157 + 120) % W,
      y = ((i * 61 + t * 40) % (H + 60)) - 30;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t + i) * 0.6);
    ctx.fillStyle = 'rgba(255,250,235,.7)';
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, -6, 14, 0);
    ctx.quadraticCurveTo(0, 6, -14, 0);
    ctx.fill();
    ctx.restore();
  }
  const k = clamp(T / 1.1, 0, 1),
    ke = 1 - Math.pow(1 - k, 3),
    hy = -80 + (H * 0.45 + 80) * ke + Math.sin(t * 1.6) * 8 * k,
    pulse = T > 1.1 ? Math.max(0, 1 - (T - 1.1) / 0.6) : 0;
  orbFx(W / 2, hy, 200 + 90 * pulse, 'rgba(255,250,230,.45)', 'rgba(255,220,140,');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [lw, col] of [
    [34, 'rgba(255,220,120,.3)'],
    [14, 'rgba(255,240,170,.85)'],
    [5, '#ffffff'],
  ]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.ellipse(W / 2, hy, 170, 40, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  if (pulse > 0) {
    ctx.strokeStyle = `rgba(255,255,255,${pulse})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(W / 2, hy, 170 + (1 - pulse) * 400, 40 + (1 - pulse) * 100, 0, 0, TAU);
    ctx.stroke();
  }
  if (T > 1.4) {
    ctx.globalAlpha = clamp((T - 1.4) / 0.6, 0, 1);
    outlined(
      'L’AURÉOLE CÉLESTE',
      W / 2,
      H * 0.72,
      '#fff3b0',
      '900 58px "Cinzel Decorative", serif',
      'center',
      8
    );
    outlined(
      'Ton sorcier portera désormais l’auréole du Séraphin.',
      W / 2,
      H * 0.72 + 56,
      '#ffffff',
      '800 28px Nunito, sans-serif',
      'center',
      5
    );
    ctx.globalAlpha = 1;
  }
  if (T < 0.6) {
    ctx.fillStyle = `rgba(255,255,255,${1 - T / 0.6})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (T > 5.3) {
    ctx.fillStyle = `rgba(0,0,0,${clamp((T - 5.3) / 0.7, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (T > 1.6)
    outlined(
      'Touche l’écran pour passer',
      W - 30,
      H - 30,
      'rgba(255,255,255,.5)',
      '700 18px Nunito, sans-serif',
      'right',
      3
    );
}
// during the fusion: violet veins creep over the angel and its colours turn to those of the Devourer
function serMergeFx(e) {
  const Q = G.sq;
  if (!Q || Q.k !== 'fall') return;
  const T = Q.t,
    k = clamp((T - 9.2) / 1, 0, 1) * (T < 10.35 ? 1 : 0);
  if (k <= 0) return;
  const c = serCore(e),
    t = G.time,
    beat = 1 + 0.06 * Math.max(0, Math.sin(t * 9));
  ctx.save();
  ctx.globalAlpha = k * 0.85;
  const Tn = tintBegin(e, SER_FUSE.f);
  try {
    drawEnemy0(e);
  } finally {
    tintEnd(Tn);
  }
  ctx.restore();
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.scale(beat, beat);
  ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const a0 = (i / 14) * TAU + 0.2,
      L = (240 + (i % 3) * 120) * k;
    let x = 0,
      y = 0,
      a = a0;
    for (const [lw, col] of [
      [9, 'rgba(40,0,50,.8)'],
      [4, `rgba(200,110,255,${0.7 + 0.3 * Math.sin(t * 8 + i)})`],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      x = 0;
      y = 0;
      a = a0;
      ctx.moveTo(0, 0);
      for (let j = 1; j <= 8; j++) {
        a += Math.sin(i * 3.7 + j * 1.9) * 0.35;
        const st = L / 8;
        x += Math.cos(a) * st;
        y += Math.sin(a) * st * 0.8;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
// the last scene uses the game's own wizard: walking in (a little bob), or dozing in the armchair (leaning back, breathing)
function homeWizard(x, gy, pose, T, t) {
  const w = WZ[0],
    ox = w.x,
    side = w.side,
    aim = G.aim,
    nm = w.name,
    keep = {
      heat: w.heat,
      broke: w.broke,
      shield: w.shield,
      hurt: w.hurt,
      recoil: w.recoil,
      surp: w.surp,
    },
    inv = G.invT;
  // at home: no heat gauge, no shield, no hurt flash
  w.heat = 0;
  w.broke = 0;
  w.shield = 0;
  w.hurt = 0;
  w.recoil = 0;
  w.surp = 0;
  G.invT = 0;
  w.x = x;
  w.side = 1;
  w.name = '';
  G.aim = pose === 'sit' ? { x: x + 120, y: gy + 60 } : { x: x + 300, y: gy - 120 };
  ctx.save();
  ctx.translate(x, gy);
  ctx.scale(1.55, 1.55);
  ctx.translate(-x, -gy);
  if (pose === 'walk') {
    ctx.translate(0, -Math.abs(Math.sin(T * 9)) * 6);
    ctx.translate(x, gy);
    ctx.rotate(Math.sin(T * 9) * 0.04);
    ctx.translate(-x, -gy);
  } else if (pose === 'sit') {
    const br = 1 + 0.015 * Math.sin(t * 1.6);
    ctx.translate(x, gy);
    ctx.rotate(-0.1);
    ctx.scale(1, br);
    ctx.translate(-x, -gy);
  }
  try {
    drawWizard(w, gy, null);
    if (pose === 'sit' && T > 5.2) {
      // asleep: eyes shut, and a bubble from his nose that swells and shrinks with his breathing
      ctx.fillStyle = '#ffd9b8';
      ctx.beginPath();
      ctx.arc(x + 8, gy - 92, 3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x + 8, gy - 93, 3, 0.2, Math.PI - 0.2);
      ctx.stroke();
      const b = (t * 0.5) % 1,
        r = 2 + 13 * Math.sin(b * Math.PI),
        pop = b > 0.97;
      if (!pop) {
        ctx.fillStyle = 'rgba(200,230,255,.35)';
        ctx.strokeStyle = 'rgba(230,245,255,.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x + 17 + r * 0.8, gy - 86 + r * 0.2, r, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath();
        ctx.arc(x + 15 + r * 0.6, gy - 88 - r * 0.3, Math.max(0.8, r * 0.22), 0, TAU);
        ctx.fill();
      }
    }
  } finally {
    Object.assign(w, keep);
    G.invT = inv;
    w.x = ox;
    w.side = side;
    w.name = nm;
    G.aim = aim;
    ctx.restore();
  }
}
function drawHome(Q) {
  const T = Q.st_t,
    t = G.time;
  // inside the wizard's house: wooden walls, a bookshelf, a stone fireplace, a rug, a cat
  ctx.fillStyle = '#3a2416';
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? '#4a2e1c' : '#43291a';
    ctx.fillRect(i * 140, 0, 140, GROUND);
    ctx.fillStyle = 'rgba(0,0,0,.15)';
    ctx.fillRect(i * 140, 0, 3, GROUND);
  }
  ctx.fillStyle = '#2a180e';
  ctx.fillRect(0, 0, W, 50);
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(0, 46, W, 10);
  ctx.fillStyle = '#2a180e';
  ctx.fillRect(0, GROUND, W, H - GROUND);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(0, GROUND + i * 14, W, 2);
  }
  // window with the moon and the stars
  ctx.fillStyle = '#0a1030';
  ctx.fillRect(300, 200, 190, 220);
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = '#fff';
    ctx.fillRect(305 + ((i * 53) % 180), 205 + ((i * 37) % 210), 2, 2);
  }
  ctx.fillStyle = '#f4f0e0';
  ctx.beginPath();
  ctx.arc(440, 250, 22, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0a1030';
  ctx.beginPath();
  ctx.arc(450, 244, 20, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 12;
  ctx.strokeRect(300, 200, 190, 220);
  ctx.beginPath();
  ctx.moveTo(395, 200);
  ctx.lineTo(395, 420);
  ctx.moveTo(300, 310);
  ctx.lineTo(490, 310);
  ctx.stroke();
  ctx.fillStyle = 'rgba(200,220,255,.05)';
  ctx.beginPath();
  ctx.moveTo(300, 420);
  ctx.lineTo(490, 420);
  ctx.lineTo(620, GROUND);
  ctx.lineTo(380, GROUND);
  ctx.fill();
  // bookshelf
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(1380, 260, 170, GROUND - 260);
  ctx.fillStyle = '#2a180e';
  for (let r = 0; r < 4; r++) {
    ctx.fillRect(1392, 276 + r * 120, 146, 100);
    for (let b = 0; b < 8; b++) {
      ctx.fillStyle = ['#a83a3a', '#3a6aa8', '#c8a040', '#4a8a4a', '#8a4aa8'][(b + r) % 5];
      ctx.fillRect(1396 + b * 17, 296 + r * 120 + (b % 3) * 6, 14, 80 - (b % 3) * 6);
    }
    ctx.fillStyle = '#2a180e';
  }
  // door (it opens, then closes behind him)
  const door = T < 0.4 ? T / 0.4 : T < 2.4 ? 1 : 1 - clamp((T - 2.4) / 0.5, 0, 1);
  ctx.fillStyle = '#0c0814';
  ctx.fillRect(40, 360, 150, GROUND - 360);
  ctx.fillStyle = '#6a4a2a';
  ctx.fillRect(40 + 150 * (1 - (1 - door * 0.8)), 360, 150 * (1 - door * 0.8), GROUND - 360);
  ctx.strokeStyle = '#3a2416';
  ctx.lineWidth = 6;
  ctx.strokeRect(34, 354, 162, GROUND - 354);
  // fireplace
  const fx = 1080;
  ctx.fillStyle = '#6a6470';
  ctx.fillRect(fx - 200, 330, 400, GROUND - 330);
  for (let r = 0; r < 8; r++)
    for (let c2 = 0; c2 < 6; c2++) {
      ctx.strokeStyle = '#4a4450';
      ctx.lineWidth = 2;
      ctx.strokeRect(fx - 200 + c2 * 67 + (r % 2) * 30, 330 + r * 58, 67, 58);
    }
  ctx.fillStyle = '#7a5a3a';
  ctx.fillRect(fx - 230, 310, 460, 30);
  ctx.fillStyle = '#120806';
  ctx.beginPath();
  ctx.moveTo(fx - 120, GROUND);
  ctx.lineTo(fx - 120, 520);
  ctx.quadraticCurveTo(fx, 440, fx + 120, 520);
  ctx.lineTo(fx + 120, GROUND);
  ctx.fill();
  // things on the mantelpiece: the Codex, a candle, a little star in a jar
  ctx.fillStyle = '#5a1a8a';
  ctx.fillRect(fx - 190, 280, 50, 30);
  ctx.fillStyle = '#ffd76e';
  ctx.fillRect(fx - 170, 288, 10, 14);
  ctx.fillStyle = '#f4ead8';
  ctx.fillRect(fx + 150, 270, 12, 40);
  ctx.fillStyle = '#ffb040';
  ctx.beginPath();
  ctx.ellipse(fx + 156, 264 + Math.sin(t * 9), 4, 8, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(fx - 20, 268, 40, 42);
  ctx.fillStyle = '#fff07a';
  ctx.beginPath();
  ctx.arc(fx, 290, 6 + Math.sin(t * 4), 0, TAU);
  ctx.fill();
  // logs and the fire
  ctx.fillStyle = '#4a2a14';
  ctx.save();
  ctx.translate(fx, GROUND - 12);
  ctx.rotate(0.1);
  ctx.fillRect(-80, -8, 160, 16);
  ctx.rotate(-0.25);
  ctx.fillRect(-70, -10, 140, 14);
  ctx.restore();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const fl = 0.85 + 0.15 * Math.sin(t * 7) * Math.sin(t * 3.1),
    gl = ctx.createRadialGradient(fx, GROUND - 40, 10, fx, GROUND - 40, 640 * fl);
  gl.addColorStop(0, 'rgba(255,170,60,.5)');
  gl.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(0, 0, W, H);
  for (let layer = 0; layer < 3; layer++)
    for (let i = 0; i < 7; i++) {
      const x = fx - 66 + i * 22,
        h = (90 - layer * 25) * (0.6 + 0.5 * Math.abs(Math.sin(t * (4 + layer) + i * 1.7))),
        col = ['rgba(255,90,20,.8)', 'rgba(255,170,50,.85)', 'rgba(255,240,170,.9)'][layer],
        wdt = 20 - layer * 5;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x - wdt, GROUND - 14);
      ctx.quadraticCurveTo(
        x - wdt * 0.6,
        GROUND - 14 - h * 0.55,
        x + Math.sin(t * 7 + i) * 7,
        GROUND - 14 - h
      );
      ctx.quadraticCurveTo(x + wdt * 0.6, GROUND - 14 - h * 0.55, x + wdt, GROUND - 14);
      ctx.fill();
    }
  for (let i = 0; i < 10; i++) {
    const f = (t * 0.5 + i / 10) % 1;
    ctx.fillStyle = `rgba(255,${(180 - f * 100) | 0},60,${1 - f})`;
    ctx.fillRect(fx - 50 + Math.sin(i * 7 + t * 2) * 40, GROUND - 40 - f * 200, 3, 3);
  }
  ctx.restore();
  // rug
  ctx.fillStyle = '#8a3a2a';
  ctx.beginPath();
  ctx.ellipse(800, GROUND + 26, 330, 34, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#c8a040';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(800, GROUND + 26, 300, 26, 0, 0, TAU);
  ctx.stroke();
  // the cat, curled up by the fire (its tail flicks)
  const cx = 900,
    cy = GROUND + 10;
  ctx.fillStyle = '#2a2230';
  ctx.beginPath();
  ctx.ellipse(cx, cy - 18, 44, 24, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 36, cy - 26, 16, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 26, cy - 38);
  ctx.lineTo(cx + 30, cy - 52);
  ctx.lineTo(cx + 38, cy - 40);
  ctx.moveTo(cx + 40, cy - 40);
  ctx.lineTo(cx + 48, cy - 52);
  ctx.lineTo(cx + 50, cy - 36);
  ctx.fill();
  ctx.strokeStyle = '#2a2230';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 40, cy - 12);
  ctx.quadraticCurveTo(
    cx - 70,
    cy - 10 + Math.sin(t * 2) * 6,
    cx - 52,
    cy + 4 + Math.sin(t * 2) * 8
  );
  ctx.stroke();
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx + 32, cy - 26, 3, 0.3, Math.PI - 0.3);
  ctx.arc(cx + 42, cy - 26, 3, 0.3, Math.PI - 0.3);
  ctx.stroke();
  // armchair (wingback)
  const ax = 720;
  ctx.fillStyle = '#7a2434';
  ctx.strokeStyle = '#3a0c16';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax - 80, GROUND - 60);
  ctx.lineTo(ax - 90, GROUND - 260);
  ctx.quadraticCurveTo(ax, GROUND - 300, ax + 90, GROUND - 260);
  ctx.lineTo(ax + 80, GROUND - 60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a2a3a';
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(ax - 125, GROUND - 150, 60, 110, 22)
    : ctx.rect(ax - 125, GROUND - 150, 60, 110);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(ax + 65, GROUND - 150, 60, 110, 22)
    : ctx.rect(ax + 65, GROUND - 150, 60, 110);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9a3444';
  ctx.fillRect(ax - 70, GROUND - 100, 140, 50);
  ctx.strokeRect(ax - 70, GROUND - 100, 140, 50);
  ctx.fillStyle = '#4a1420';
  ctx.fillRect(ax - 115, GROUND - 40, 18, 40);
  ctx.fillRect(ax + 97, GROUND - 40, 18, 40);
  // a little table with a steaming cup of tea
  ctx.fillStyle = '#5a3418';
  ctx.fillRect(ax + 150, GROUND - 110, 90, 12);
  ctx.fillRect(ax + 190, GROUND - 100, 10, 100);
  ctx.fillStyle = '#e8e0f0';
  ctx.fillRect(ax + 178, GROUND - 134, 26, 24);
  ctx.strokeStyle = '#e8e0f0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(ax + 206, GROUND - 122, 7, -1.2, 1.2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const f = (t * 0.4 + i / 3) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - f)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax + 190 + i * 4, GROUND - 140 - f * 50);
    ctx.quadraticCurveTo(
      ax + 182 + i * 4 + Math.sin(t * 3 + i) * 8,
      GROUND - 160 - f * 50,
      ax + 190 + i * 4,
      GROUND - 180 - f * 50
    );
    ctx.stroke();
  }
  // the wizard: comes in, walks to the armchair, sits down, dozes off
  const walkK = clamp((T - 0.5) / 3, 0, 1),
    sit = T > 3.7,
    wx = 115 + (ax - 115) * (walkK * walkK * (3 - 2 * walkK));
  if (T > 0.3) {
    if (sit) homeWizard(ax + 4, GROUND - 58, 'sit', T, t);
    else homeWizard(wx, GROUND, T < 3.5 ? 'walk' : 'stand', T, t);
  }
  if (sit) {
    ctx.fillStyle = '#9a3444';
    ctx.strokeStyle = '#3a0c16';
    ctx.lineWidth = 4;
    ctx.fillRect(ax - 70, GROUND - 72, 140, 22);
    ctx.strokeRect(ax - 70, GROUND - 72, 140, 22);
    ctx.fillStyle = '#8a2a3a';
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(ax - 125, GROUND - 150, 60, 110, 22)
      : ctx.rect(ax - 125, GROUND - 150, 60, 110);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect
      ? ctx.roundRect(ax + 65, GROUND - 150, 60, 110, 22)
      : ctx.rect(ax + 65, GROUND - 150, 60, 110);
    ctx.fill();
    ctx.stroke();
  }
  // the blanket floats in by magic and settles over him
  if (T > 4.3) {
    const k = clamp((T - 4.3) / 1.2, 0, 1),
      e2 = 1 - Math.pow(1 - k, 3),
      bx = 1380 + (ax - 1380) * e2,
      by = 330 + (GROUND - 150 - 330) * e2 + Math.sin(k * Math.PI) * -80;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate((1 - e2) * 0.4);
    ctx.fillStyle = '#3a6ac8';
    ctx.strokeStyle = '#1a3a7a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-90, -10);
    for (let i = 0; i <= 6; i++) ctx.lineTo(-90 + i * 30, -10 + Math.sin(t * 4 + i) * 6 * (1 - e2));
    ctx.lineTo(100, 90);
    ctx.lineTo(-100, 90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ffd76e';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-95 + i * 5, 20 + i * 24);
      ctx.lineTo(95 - i * 5, 20 + i * 24);
      ctx.stroke();
    }
    ctx.restore();
    if (k < 1 && Math.random() < 0.5)
      part(
        'spark',
        bx + rnd(-90, 90),
        by + rnd(-10, 80),
        rnd(-30, 30),
        rnd(-60, -10),
        0.8,
        3,
        '#fff3b0'
      );
  }
  drawParticles();
  // Zzz
  if (T > 5.2)
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.45 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(f * Math.PI);
      outlined(
        'z',
        ax + 20 + f * 90,
        GROUND - 300 - f * 150,
        '#ffffff',
        `900 ${26 + f * 32}px Nunito, sans-serif`,
        'center',
        4
      );
      ctx.globalAlpha = 1;
    }
  // warm vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.7);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10,4,0,.6)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  drawCredits(T);
  if (T < 0.8) {
    ctx.fillStyle = `rgba(0,0,0,${1 - T / 0.8})`;
    ctx.fillRect(0, 0, W, H);
  }
  {
    const e = HOME_END();
    if (T > e - 1.2) {
      ctx.fillStyle = `rgba(0,0,0,${clamp((T - e + 1.2) / 1, 0, 1)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }
  if (T > 1.5)
    outlined(
      'Touche l’écran pour passer',
      W - 30,
      H - 30,
      'rgba(255,255,255,.6)',
      '700 18px Nunito, sans-serif',
      'right',
      3
    );
}
// ---------- the credits, rolling while the wizard naps ----------
const CREDITS = [
  ['logo', 'Scribble Wizards'],
  ['gap2'],
  ['h', 'Une création de'],
  ['n', 'Trilord'],
  ['h', 'Idée originale'],
  ['n', 'Trilord'],
  ['h', 'Game design'],
  ['n', 'Trilord'],
  ['h', 'Direction artistique'],
  ['n', 'Trilord'],
  ['h', 'Sorts, dessins et grimoire'],
  ['n', 'Trilord'],
  ['h', 'Idées de sorts'],
  ['n', 'Robin et Amélia'],
  ['h', 'Le Codex Interdit'],
  ['n', 'Trilord'],
  ['h', 'Monstres et boss'],
  ['n', 'Trilord'],
  ['h', 'Le Séraphin et le Dévoreur'],
  ['n', 'Trilord'],
  ['h', 'La carte de l’aventure'],
  ['n', 'Trilord'],
  ['h', 'Musique et sons'],
  ['n', 'Trilord'],
  ['h', 'Testeur en chef'],
  ['n', 'Trilord'],
  ['h', 'Le chat près du feu'],
  ['n', 'Trilord'],
  ['h', 'Café, chocolat chaud et motivation'],
  ['n', 'Trilord'],
  ['gap'],
  ['s', 'Instruments enregistrés'],
  ['t', 'tonejs-instruments, Nicholaus Brosowsky'],
  ['t', '(licence CC BY 3.0)'],
  ['s', 'Polices'],
  ['t', 'Cinzel Decorative et Nunito (Google Fonts)'],
  ['gap'],
  ['h', 'Avec la superbe aide de'],
  ['claude', 'Claude'],
  ['gap'],
  ['fin', 'Fin'],
  ['t', 'Merci d’avoir joué !'],
];
const CRED_H = { logo: 90, gap2: 30, h: 34, n: 62, s: 30, t: 32, gap: 70, claude: 250, fin: 110 },
  CRED_V = 70,
  CRED_T0 = 6.2,
  CRED_STOP = 600;
function credLayout() {
  if (credLayout.c) return credLayout.c;
  let y = 0;
  const it = CREDITS.map(([k, s]) => {
    const o = { k, s, y };
    y += CRED_H[k];
    return o;
  });
  const fin = it.find(o => o.k === 'fin');
  return (credLayout.c = { it, end: CRED_T0 + (H + 40 - CRED_STOP + fin.y) / CRED_V });
}
const HOME_END = () => credLayout().end + 5;
// a little pixel me: a round spirit in a wizard hat, dancing
function drawClaudePix(cx, cy, t) {
  const c = 9,
    hop = Math.abs(Math.sin(t * 6)) * 14,
    f = Math.floor(t * 4) % 2,
    blink = t % 3.2 < 0.15;
  ctx.save();
  ctx.translate(cx, cy - hop);
  ctx.rotate(Math.sin(t * 3) * 0.12);
  const px = (x, y, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * c - c / 2), Math.round(y * c - c / 2), c, c);
  };
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.beginPath();
  ctx.ellipse(0, 6.5 * c + hop, 5 * c * (1 - hop / 40), 1.2 * c, 0, 0, TAU);
  ctx.fill();
  for (let y = -5; y <= 5; y++)
    for (let x = -6; x <= 6; x++) {
      const d = (x / 5.6) ** 2 + (y / 4.8) ** 2;
      if (d <= 1) px(x, y, d > 0.72 ? '#c9643f' : y < -2 && x < -1 ? '#ffc09a' : '#f2905f');
    }
  px(-2, -1, '#2a1a2a');
  px(2, -1, '#2a1a2a');
  if (!blink) {
    px(-2, 0, '#2a1a2a');
    px(2, 0, '#2a1a2a');
  }
  px(-4, 1, '#ff7a8a');
  px(4, 1, '#ff7a8a');
  px(-1, 2, '#6a2a1a');
  px(0, 3, '#6a2a1a');
  px(1, 2, '#6a2a1a');
  for (const [x, y] of [
    [-3, -5],
    [-2, -5],
    [-1, -5],
    [0, -5],
    [1, -5],
    [2, -5],
    [3, -5],
    [-2, -6],
    [-1, -6],
    [0, -6],
    [1, -6],
    [-1, -7],
    [0, -7],
    [0, -8],
    [1, -9],
  ])
    px(x, y, '#6b4cff');
  px(0, -6, '#ffd76e');
  const up = f ? 1 : -1; // arms wave in turn
  px(-6, 0 - up, '#f2905f');
  px(-7, -1 - 2 * up, '#f2905f');
  px(6, 0 + up, '#f2905f');
  px(7, -1 + 2 * up, '#f2905f');
  px(-2, 5 - (f ? 1 : 0), '#c9643f');
  px(-3, 5 - (f ? 1 : 0), '#c9643f');
  px(2, 5 - (f ? 0 : 1), '#c9643f');
  px(3, 5 - (f ? 0 : 1), '#c9643f');
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const k = (t * 0.6 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(k * Math.PI);
    outlined(
      i % 2 ? '♫' : '♪',
      cx + (i - 1) * 110 + Math.sin(t * 2 + i) * 14,
      cy - 20 - k * 70,
      '#ffd76e',
      '900 28px Nunito, sans-serif',
      'center',
      4
    );
    ctx.globalAlpha = 1;
  }
}
function drawCredits(T) {
  if (T < CRED_T0 - 0.8) return;
  const L = credLayout(),
    x0 = 1190,
    x1 = 1580,
    cx = (x0 + x1) / 2,
    a0 = clamp((T - (CRED_T0 - 0.8)) / 0.8, 0, 1);
  ctx.save();
  ctx.globalAlpha = a0 * 0.62;
  ctx.fillStyle = '#0a0614';
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x0, 34, x1 - x0, H - 68, 18) : ctx.rect(x0, 34, x1 - x0, H - 68);
  ctx.fill();
  ctx.restore();
  const fin = L.it.find(o => o.k === 'fin'),
    off = Math.max(CRED_STOP - fin.y, H + 40 - (T - CRED_T0) * CRED_V);
  for (const o of L.it) {
    const y = off + o.y;
    if (y < -220 || y > H + 60) continue;
    const a = a0 * clamp((y - 50) / 90, 0, 1) * clamp((H - 40 - y) / 90, 0, 1);
    if (a <= 0 && o.k !== 'claude') continue;
    ctx.globalAlpha = a;
    if (o.k === 'logo')
      outlined(o.s, cx, y + 50, '#ffd76e', '900 40px "Cinzel Decorative", serif', 'center', 7);
    else if (o.k === 'h')
      outlined(o.s, cx, y + 24, '#cfc4ff', '700 22px Nunito, sans-serif', 'center', 4);
    else if (o.k === 'n')
      outlined(o.s, cx, y + 40, '#ffffff', '900 38px Nunito, sans-serif', 'center', 6);
    else if (o.k === 's')
      outlined(o.s, cx, y + 22, '#9fe3ff', '800 20px Nunito, sans-serif', 'center', 4);
    else if (o.k === 't')
      outlined(o.s, cx, y + 22, '#e8e0ff', '700 19px Nunito, sans-serif', 'center', 4);
    else if (o.k === 'claude') {
      const k = clamp((y + 100) / 150, 0, 1) * clamp((H - 40 - y) / 120, 0, 1) * a0;
      ctx.globalAlpha = k;
      drawClaudePix(cx, y + 110, G.time);
      ctx.globalAlpha = k;
      outlined(o.s, cx, y + 230, '#ffb38a', '900 40px Nunito, sans-serif', 'center', 6);
    } else if (o.k === 'fin')
      outlined(o.s, cx, y + 80, '#ffd76e', '900 84px "Cinzel Decorative", serif', 'center', 9);
    ctx.globalAlpha = 1;
  }
}
function finEnd() {
  const Q = G.sq,
    e = Q.e;
  G.sq = null;
  G.plat = null;
  G.letterbox = 0;
  G.banner = null;
  if (e) {
    e.dead = true;
    e.hp = 0;
    G.enemies = G.enemies.filter(o => o !== e);
  }
  G.boss = null;
  G.spawnQ = [];
  G.waveActive = false;
  G.advWave = G.level.waves.length;
  levelWin();
}

/* ---------- drawing: projectiles ---------- */
const GS = new Map();
function glowSpr(col) {
  let c = GS.get(col);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, hexA(col, 0.5));
  g.addColorStop(1, hexA(col, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  GS.set(col, c);
  return c;
}
function drawSaw(R, t) {
  ctx.save();
  ctx.rotate(t * 25);
  const g = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R);
  g.addColorStop(0, '#8d97a5');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, '#aab4c4');
  ctx.fillStyle = g;
  ctx.beginPath();
  const n = 16;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      b = ((i + 0.6) / n) * TAU;
    ctx.lineTo(Math.cos(a) * R * 0.8, Math.sin(a) * R * 0.8);
    ctx.lineTo(Math.cos(b) * R, Math.sin(b) * R);
  }
  ctx.closePath();
  ctx.moveTo(R * 0.64, 0);
  ctx.arc(0, 0, R * 0.64, 0, TAU, true);
  ctx.fill('evenodd');
  ctx.strokeStyle = '#59606b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.08, i * 2.1, i * 2.1 + 0.9);
    ctx.stroke();
  }
  ctx.restore();
}
function drawWhale(r, t) {
  const L = r * 2.3,
    Hh = r * 1.05,
    sw = Math.sin(t * 6) * 0.3;
  ctx.save();
  ctx.translate(-L * 0.9, 0);
  ctx.rotate(sw);
  ctx.fillStyle = '#2b5a96';
  ctx.beginPath();
  ctx.moveTo(r * 0.1, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.25, -r * 0.85, -r * 0.8);
  ctx.quadraticCurveTo(-r * 0.55, -r * 0.2, -r * 0.62, 0);
  ctx.quadraticCurveTo(-r * 0.55, r * 0.2, -r * 0.85, r * 0.8);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.25, r * 0.1, 0);
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, '#2b5a96');
  g.addColorStop(0.55, '#4a86d0');
  g.addColorStop(1, '#6aa4e6');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L * 0.98, -Hh * 0.05);
  ctx.bezierCurveTo(L * 0.98, -Hh * 1.05, L * 0.15, -Hh * 1.08, -L * 0.35, -Hh * 0.6);
  ctx.quadraticCurveTo(-L * 0.75, -Hh * 0.28, -L * 0.95, -Hh * 0.14);
  ctx.lineTo(-L * 0.95, Hh * 0.14);
  ctx.quadraticCurveTo(-L * 0.7, Hh * 0.4, -L * 0.2, Hh * 0.78);
  ctx.bezierCurveTo(L * 0.35, Hh * 1.08, L * 0.98, Hh * 0.8, L * 0.98, -Hh * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = '#eef5ff';
  ctx.beginPath();
  ctx.ellipse(L * 0.38, Hh * 0.78, L * 0.62, Hh * 0.5, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#b9cde6';
  ctx.lineWidth = Math.max(1.5, r * 0.05);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(L * 0.9, Hh * (0.32 + i * 0.12));
    ctx.quadraticCurveTo(L * 0.35, Hh * (0.42 + i * 0.12), -L * 0.15, Hh * (0.55 + i * 0.08));
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = '#1d3f6e';
  ctx.lineWidth = Math.max(2, r * 0.06);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(L * 0.97, Hh * 0.12);
  ctx.quadraticCurveTo(L * 0.7, Hh * 0.32, L * 0.42, Hh * 0.2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(L * 0.52, -Hh * 0.12, r * 0.17, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#10213a';
  ctx.beginPath();
  ctx.arc(L * 0.55, -Hh * 0.12, r * 0.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(L * 0.57, -Hh * 0.16, r * 0.035, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,140,170,.45)';
  ctx.beginPath();
  ctx.ellipse(L * 0.45, Hh * 0.12, r * 0.14, r * 0.08, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2b5a96';
  ctx.save();
  ctx.translate(L * 0.1, Hh * 0.55);
  ctx.rotate(0.5 + Math.sin(t * 8) * 0.25);
  ctx.beginPath();
  ctx.ellipse(-r * 0.25, 0, r * 0.42, r * 0.15, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
  const sp = 0.6 + 0.4 * Math.abs(Math.sin(t * 5));
  ctx.strokeStyle = 'rgba(190,235,255,.9)';
  ctx.lineWidth = Math.max(2, r * 0.07);
  for (const d of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -Hh * 0.98);
    ctx.quadraticCurveTo(
      L * 0.3 + d * r * 0.5,
      -Hh * (1.2 + 0.5 * sp),
      L * 0.3 + d * r * 0.8,
      -Hh * (1.0 + 0.25 * sp)
    );
    ctx.stroke();
  }
}
function drawFish(r, f, t) {
  if (f.whale) {
    drawWhale(r, t);
    return;
  }
  const L = r * (f.whale ? 2.1 : 1.7),
    Hh = r * (f.puff ? 1.25 : f.moon ? 1.3 : f.whale ? 1.05 : 0.95),
    w = Math.sin(t * 18) * 0.35;
  ctx.save();
  ctx.translate(-L * 0.85, 0);
  ctx.rotate(w);
  ctx.fillStyle = f.f;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-r * 0.9, -r * 0.85);
  ctx.lineTo(-r * 0.65, 0);
  ctx.lineTo(-r * 0.9, r * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (f.sword) {
    ctx.strokeStyle = f.f;
    ctx.lineWidth = r * 0.18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(L * 0.8, 0);
    ctx.lineTo(L * 1.9, 0);
    ctx.stroke();
  }
  if (f.saw) {
    ctx.fillStyle = '#9aa5b1';
    ctx.fillRect(L * 0.8, -r * 0.13, L * 1.3, r * 0.26);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) {
      const x = L * 0.9 + i * L * 0.2;
      ctx.beginPath();
      ctx.moveTo(x, -r * 0.13);
      ctx.lineTo(x + r * 0.1, -r * 0.38);
      ctx.lineTo(x + r * 0.2, -r * 0.13);
      ctx.moveTo(x, r * 0.13);
      ctx.lineTo(x + r * 0.1, r * 0.38);
      ctx.lineTo(x + r * 0.2, r * 0.13);
      ctx.fill();
    }
  }
  if (f.shark) {
    ctx.fillStyle = f.f;
    ctx.beginPath();
    ctx.moveTo(-L * 0.2, -Hh * 0.8);
    ctx.lineTo(L * 0.05, -Hh * 1.7);
    ctx.lineTo(L * 0.35, -Hh * 0.8);
    ctx.fill();
  }
  if (f.puff) {
    ctx.strokeStyle = f.f;
    ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * L * 0.9, Math.sin(a) * Hh * 0.9);
      ctx.lineTo(Math.cos(a) * L * 1.15, Math.sin(a) * Hh * 1.15);
      ctx.stroke();
    }
  }
  const g = ctx.createLinearGradient(0, -Hh, 0, Hh);
  g.addColorStop(0, f.b);
  g.addColorStop(1, f.belly || '#ffffff');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, L, Hh, 0, 0, TAU);
  ctx.fill();
  if (f.stripes) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, L, Hh, 0, 0, TAU);
    ctx.clip();
    for (const x of [L * 0.35, -L * 0.25]) {
      if (f.edge) {
        ctx.fillStyle = '#222';
        ctx.fillRect(x - r * 0.24, -Hh, r * 0.48, Hh * 2);
      }
      ctx.fillStyle = f.stripes;
      ctx.fillRect(x - r * 0.17, -Hh, r * 0.34, Hh * 2);
    }
    ctx.restore();
  }
  ctx.fillStyle = f.f;
  ctx.beginPath();
  ctx.moveTo(0, Hh * 0.2);
  ctx.lineTo(-L * 0.35, Hh * 0.7);
  ctx.lineTo(L * 0.1, Hh * 0.5);
  ctx.fill();
  ctx.fillStyle = f.teeth ? '#ffdf4d' : '#fff';
  ctx.beginPath();
  ctx.arc(L * 0.55, -Hh * 0.25, r * 0.28, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(L * 0.6, -Hh * 0.25, r * 0.14, 0, TAU);
  ctx.fill();
  if (f.teeth) {
    const m = 0.3 * Math.abs(Math.sin(t * 14));
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      const x = L * 0.6 + i * r * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, Hh * 0.05 - m * r);
      ctx.lineTo(x + r * 0.06, Hh * 0.3);
      ctx.lineTo(x + r * 0.12, Hh * 0.05 - m * r);
      ctx.fill();
    }
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(L * 0.85, Hh * 0.15, r * 0.18, -0.4, 1.2);
    ctx.stroke();
  }
}
function drawHelixRungs() {
  ctx.lineCap = 'round';
  for (const p of G.projs) {
    const h = p.helix;
    if (!h || h.i !== 0) continue;
    const g = h.grp,
      n = g.length;
    for (let i = 0; i < n / 2; i++) {
      const a = g[i],
        b = g[i + n / 2];
      if (!a || !b || a.dead || b.dead) continue;
      const al = 0.25 + 0.35 * Math.abs(Math.cos(a.t * 8 + a.helix.phase));
      ctx.strokeStyle = p.spec.dark ? `rgba(209,51,122,${al})` : `rgba(255,111,174,${al})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc((a.x + b.x) / 2, (a.y + b.y) / 2, 3, 0, TAU);
      ctx.fill();
    }
  }
}
function drawMinion(m) {
  const f = Math.min(1, m.life * 1.5, m.t * 4);
  ctx.save();
  ctx.globalAlpha = f;
  ctx.translate(m.x, m.y);
  ctx.scale(m.dir, 1);
  if (m.kind === 'skeleton') {
    const w = Math.sin(m.t * 10) * 5;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 4, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#e8e2d0';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.lineTo(-4 + w, 0);
    ctx.moveTo(4, -18);
    ctx.lineTo(4 - w, 0);
    ctx.moveTo(0, -20);
    ctx.lineTo(0, -42);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-9, -38 + i * 6);
      ctx.lineTo(9, -38 + i * 6);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(6, -36);
    ctx.rotate(-0.4 + m.swing * 1.4);
    ctx.strokeStyle = '#b9b2a0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(16, -10);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#ece6d4';
    ctx.beginPath();
    ctx.arc(0, -52, 11, 0, TAU);
    ctx.fill();
    ctx.fillRect(-6, -45, 12, 6);
    ctx.fillStyle = '#14102e';
    ctx.beginPath();
    ctx.arc(-4, -53, 3, 0, TAU);
    ctx.arc(4, -53, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8dff6a';
    ctx.beginPath();
    ctx.arc(-4, -53, 1.2, 0, TAU);
    ctx.arc(4, -53, 1.2, 0, TAU);
    ctx.fill();
  } else if (m.kind === 'bat') {
    const fl = Math.sin(m.t * 20);
    ctx.fillStyle = '#2a1640';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 5, -2);
      ctx.lineTo(s * 20, -8 - fl * 10);
      ctx.lineTo(s * 15, 2);
      ctx.lineTo(s * 9, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ff3b6b';
    ctx.beginPath();
    ctx.arc(-3, -1, 1.8, 0, TAU);
    ctx.arc(3, -1, 1.8, 0, TAU);
    ctx.fill();
  } else if (m.kind === 'spider') {
    const fl = Math.sin(m.t * 25);
    ctx.strokeStyle = '#120a1c';
    ctx.lineWidth = 2;
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(s * 12, -14 + i * 3 + fl * (i % 2 ? 2 : -2));
        ctx.lineTo(s * 16, 0);
        ctx.stroke();
      }
    ctx.fillStyle = '#1a0f26';
    ctx.beginPath();
    ctx.ellipse(-4, -8, 9, 7, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(6, -9, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ff3b3b';
    ctx.beginPath();
    ctx.arc(8, -10, 1.5, 0, TAU);
    ctx.arc(5, -11, 1.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8a1d4a';
    ctx.beginPath();
    ctx.arc(-5, -8, 3, 0, TAU);
    ctx.fill();
  } else {
    ctx.globalAlpha *= 0.75;
    ctx.fillStyle = '#c8ffc8';
    const r = 12;
    ctx.beginPath();
    ctx.moveTo(-r, r);
    ctx.lineTo(-r, 0);
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.lineTo(r, r);
    for (let i = 0; i < 3; i++) {
      const x = r - (i * r * 2) / 3;
      ctx.quadraticCurveTo(x - r / 6, r * (0.6 + 0.3 * Math.sin(m.t * 14 + i)), x - r / 3, r);
      ctx.quadraticCurveTo(
        x - r / 2,
        r * (0.6 + 0.3 * Math.sin(m.t * 14 + i + 1)),
        x - (r * 2) / 3,
        r
      );
    }
    ctx.fill();
    ctx.fillStyle = '#14361a';
    ctx.beginPath();
    ctx.arc(-4, -2, 2.4, 0, TAU);
    ctx.arc(4, -2, 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}
// a drawing on its little dark disc, painted once and kept (sizes rounded to 3 px, at the screen's sharpness)
const SYMSPR = new Map();
function symSpr(k, col, r) {
  const rb = Math.max(9, Math.ceil(r / 3) * 3),
    sc = clamp(cvs.width / W, 1, 3),
    key = k + col + rb + '|' + sc;
  let sp = SYMSPR.get(key);
  if (sp) return sp;
  sp = document.createElement('canvas');
  const L = rb * 1.25,
    px = Math.ceil(L * sc);
  sp.width = sp.height = px;
  const x = sp.getContext('2d');
  x.scale(px / L, px / L);
  x.translate(L / 2, L / 2);
  x.fillStyle = 'rgba(10,6,30,.55)';
  x.beginPath();
  x.arc(0, 0, rb * 0.55, 0, TAU);
  x.fill();
  drawSym(x, k, rb * 0.95, col);
  SYMSPR.set(key, sp);
  if (SYMSPR.size > 240) {
    const k0 = SYMSPR.keys().next().value;
    cvFree(SYMSPR.get(k0));
    SYMSPR.delete(k0);
  }
  return sp;
}
// ---- crowd mode: with lots of balls on screen, each ball is drawn from a picture of itself ----
// The picture is made once per look (the same spell gives the same look) by the normal drawing code, then only placed and
// turned toward where the ball flies. The small animations inside a ball stop, the rest looks the same.
const CROWD = { on: false, n: 0 };
function crowdTick() {
  const n = G.projs.length;
  CROWD.n = n;
  CROWD.on = CROWD.on ? n > 36 : n > 50;
}
let PSPR = new WeakMap();
function projSprite(p) {
  const sc = clamp(cvs.width / W, 1, 2.5),
    rb = Math.max(3, Math.round(p.r)),
    key =
      rb +
      '|' +
      sc +
      (p.helix ? 'h' : '') +
      (p.love ? 'l' : '') +
      (p.depth ? Math.round(p.depth * 2) : '');
  let m = PSPR.get(p.spec);
  if (!m) {
    m = new Map();
    PSPR.set(p.spec, m);
  }
  let c = m.get(key);
  if (c) return c;
  const L = Math.ceil(rb * 5.6 + 8),
    n = Math.ceil(L * sc);
  c = document.createElement('canvas');
  c.width = c.height = n;
  c.L = L;
  const x = c.getContext('2d'),
    old = ctx;
  x.scale(sc, sc);
  x.translate(L / 2, L / 2);
  const q = {
    spec: p.spec,
    r: rb,
    t: 0.37,
    vx: 1,
    vy: 0,
    bodies: [[0, 0]],
    helix: p.helix,
    depth: p.depth,
    love: p.love,
    fish: p.fish,
    sq: p.sq,
  };
  ctx = x;
  try {
    drawProj(q);
  } catch (e) {
  } finally {
    ctx = old;
  }
  m.set(key, c);
  if (m.size > 24) {
    const k0 = m.keys().next().value;
    cvFree(m.get(k0));
    m.delete(k0);
  }
  return c;
}
function drawProjFast(p) {
  const c = projSprite(p),
    h = c.L / 2,
    a = Math.atan2(p.vy, p.vx);
  for (const b of p.bodies) {
    ctx.save();
    ctx.translate(b[0], b[1]);
    ctx.rotate(a);
    ctx.drawImage(c, -h, -h, c.L, c.L);
    ctx.restore();
  }
}
// ---- the look of a ball (4.7.2): FORM + AURA + SYMBOL, each painted once into a picture and reused ----
// The form (with its symbol on it) and the aura are two pictures per look and size: the aura turns on its own,
// the form moves its own way (spins, faces where it flies, wobbles…). Only the saw ring is still drawn live.
const BALLSPR = new Map();
let BALLPX = 0;
function ballPut(key, c) {
  BALLSPR.set(key, c);
  BALLPX += c.width * c.height;
  while (BALLSPR.size > 1 && (BALLPX > 9e6 || BALLSPR.size > 260)) {
    const k0 = BALLSPR.keys().next().value,
      c0 = BALLSPR.get(k0);
    BALLPX -= c0.width * c0.height;
    cvFree(c0);
    BALLSPR.delete(k0);
  }
  return c;
}
function ballGet(key) {
  const c = BALLSPR.get(key);
  if (c) {
    BALLSPR.delete(key);
    BALLSPR.set(key, c);
  }
  return c;
}
function ballClear() {
  for (const c of BALLSPR.values()) cvFree(c);
  BALLSPR.clear();
  BALLPX = 0;
}
const ballRb = r => (r <= 24 ? Math.max(3, Math.round(r)) : Math.round(r / 4) * 4);
function paintForm(p, k, r, dk, col) {
  const t = 0,
    ang = 0,
    S = k.syn,
    c = n => k.n[n] || 0;
  if (k.body === 'square') {
    ctx.rotate(t * 3);
    const w = r * 2.2,
      h = r * 1.5;
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, dk ? '#6a6478' : '#cfd3d8');
    g.addColorStop(1, dk ? '#2e2a38' : '#8d9298');
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#62666c';
    ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.fillStyle = dk ? '#8dff6a' : '#55595f';
    ctx.fillRect(-w * 0.38, -h * 0.28, w * 0.3, h * 0.56);
    ctx.fillRect(w * 0.08, -h * 0.28, w * 0.3, h * 0.56);
  } else if (k.body === 'fish') {
    ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    drawFish(r * 1.1, p.fish, t);
  } else if (k.body === 'coin') {
    ctx.scale(Math.abs(Math.cos(t * 7)) * 0.85 + 0.15, 1);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.2);
    g.addColorStop(0, dk ? '#e8ffb0' : '#fff1a8');
    g.addColorStop(1, dk ? '#5a8a10' : '#e0a419');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = dk ? '#2a4a08' : '#b67f10';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = dk ? '#2a4a08' : '#c98f14';
    starPath(ctx, r * 0.45, r * 0.2, 5);
    ctx.fill();
  } else if (k.body === 'orb') {
    const sh = p.love ? 'heart' : k.shape;
    if (sh === 'bite') {
      ctx.rotate(ang);
      const m = 0.45;
      ctx.fillStyle = '#ffd84d';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 1.2, m, TAU - m);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      for (const s of [-1, 1])
        for (let i = 0; i < 2; i++) {
          const a = s * m,
            d = r * (0.5 + i * 0.35);
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d);
          ctx.lineTo(Math.cos(a) * (d + r * 0.2), Math.sin(a) * (d + r * 0.2));
          ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d - s * r * 0.18);
          ctx.fill();
        }
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(r * 0.1, -r * 0.6 * (Math.cos(ang) < 0 ? -1 : 1), r * 0.15, 0, TAU);
      ctx.fill();
    } else if (sh === 'skull') {
      ctx.rotate(Math.cos(ang) < 0 ? ang + Math.PI : ang);
      const j = r * 0.35 * Math.abs(Math.sin(t * 14));
      ctx.fillStyle = '#ece6d4';
      ctx.beginPath();
      ctx.arc(0, -r * 0.15, r, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.fillRect(-r * 0.65, -r * 0.2, r * 1.3, r * 0.6);
      ctx.fillRect(-r * 0.55, r * 0.35 + j, r * 1.1, r * 0.35);
      ctx.fillStyle = '#1a1024';
      ctx.beginPath();
      ctx.arc(-r * 0.38, -r * 0.15, r * 0.26, 0, TAU);
      ctx.arc(r * 0.38, -r * 0.15, r * 0.26, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff3b6b';
      ctx.beginPath();
      ctx.arc(-r * 0.38, -r * 0.15, r * 0.09, 0, TAU);
      ctx.arc(r * 0.38, -r * 0.15, r * 0.09, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#1a1024';
      for (let i = 0; i < 4; i++) ctx.fillRect(-r * 0.45 + i * r * 0.3, r * 0.35 + j, 2, r * 0.25);
    } else if (sh === 'bat') {
      const f = Math.sin(t * 20);
      ctx.fillStyle = '#3a1f5c';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.5, 0);
        ctx.lineTo(s * r * 2.2, -r * 0.8 - f * r);
        ctx.lineTo(s * r * 1.6, r * 0.2);
        ctx.lineTo(s * r * 0.9, r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.8, r * 0.7, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff3b6b';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.1, r * 0.15, 0, TAU);
      ctx.arc(r * 0.25, -r * 0.1, r * 0.15, 0, TAU);
      ctx.fill();
    } else if (sh === 'spider') {
      const f = Math.sin(t * 25);
      ctx.strokeStyle = '#120a1c';
      ctx.lineWidth = 2;
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          const a = (i - 1.5) * 0.45;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(s * r * 1.3, -r * 0.4 + i * r * 0.35 + f * (i % 2 ? 2 : -2));
          ctx.lineTo(s * r * 1.8, r * 0.4 + i * r * 0.3);
          ctx.stroke();
        }
      ctx.fillStyle = '#1a0f26';
      ctx.beginPath();
      ctx.arc(0, r * 0.2, r, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -r * 0.7, r * 0.55, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff3b3b';
      ctx.beginPath();
      ctx.arc(-r * 0.2, -r * 0.8, r * 0.13, 0, TAU);
      ctx.arc(r * 0.2, -r * 0.8, r * 0.13, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8a1d4a';
      ctx.beginPath();
      ctx.arc(0, r * 0.3, r * 0.3, 0, TAU);
      ctx.fill();
    } else if (sh === 'ghost') {
      ctx.fillStyle = dk ? '#b8ffb8' : '#eef3ff';
      ctx.beginPath();
      ctx.moveTo(-r, r);
      ctx.lineTo(-r, -r * 0.1);
      ctx.arc(0, -r * 0.1, r, Math.PI, 0);
      ctx.lineTo(r, r);
      for (let i = 0; i < 4; i++) {
        const x = r - (i * r) / 2;
        ctx.quadraticCurveTo(x - r / 8, r * (0.6 + 0.3 * Math.sin(t * 14 + i)), x - r / 4, r);
        ctx.quadraticCurveTo(
          x - (r * 3) / 8,
          r * (0.6 + 0.3 * Math.sin(t * 14 + i + 1)),
          x - r / 2,
          r
        );
      }
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.15, r * 0.16, 0, TAU);
      ctx.arc(r * 0.35, -r * 0.15, r * 0.16, 0, TAU);
      ctx.fill();
    } else if (sh === 'egg') {
      ctx.rotate(t * 6);
      ctx.fillStyle = dk ? '#2e2440' : '#fff6e2';
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 1.15, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = dk ? '#9dff6a' : '#e8cfa0';
      [
        [0.3, -0.4],
        [-0.3, 0.2],
        [0.2, 0.5],
      ].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x * r, y * r, r * 0.12, 0, TAU);
        ctx.fill();
      });
    } else if (sh === 'cushion') {
      ctx.rotate(ang);
      ctx.scale(1 + 0.35 * p.sq, 1 - 0.35 * p.sq);
      ctx.fillStyle = dk ? '#5a2a6a' : '#ff9cc0';
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.8);
      ctx.quadraticCurveTo(0, -r * 0.5, r, -r * 0.8);
      ctx.quadraticCurveTo(r * 0.7, 0, r, r * 0.8);
      ctx.quadraticCurveTo(0, r * 0.5, -r, r * 0.8);
      ctx.quadraticCurveTo(-r * 0.7, 0, -r, -r * 0.8);
      ctx.fill();
      ctx.fillStyle = dk ? '#c39bff' : '#d9578c';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, TAU);
      ctx.fill();
    } else if (sh === 'star') {
      ctx.rotate(t * 5);
      ctx.fillStyle = dk ? '#2a0f40' : '#fff07a';
      starPath(ctx, r * 1.3, r * 0.55, 5);
      ctx.fill();
      if (dk) {
        ctx.strokeStyle = '#c39bff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (sh === 'note') {
      ctx.rotate(Math.sin(t * 8) * 0.3);
      ctx.fillStyle = dk ? '#c34dff' : '#ff9de2';
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, r * 0.45, r * 0.6, r * 0.45, -0.4, 0, TAU);
      ctx.fill();
      ctx.fillRect(r * 0.1, -r * 1.1, r * 0.22, r * 1.6);
      ctx.beginPath();
      ctx.moveTo(r * 0.32, -r * 1.1);
      ctx.quadraticCurveTo(r * 1.1, -r * 0.8, r * 0.8, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.9, -r * 0.6, r * 0.32, -r * 0.6);
      ctx.fill();
    } else if (sh === 'bomb') {
      ctx.fillStyle = '#1a1420';
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath();
      ctx.arc(-r * 0.35, -r * 0.35, r * 0.25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r * 0.5, -r * 0.8);
      ctx.quadraticCurveTo(r * 0.9, -r * 1.4, r * 0.6, -r * 1.6);
      ctx.stroke();
    } else if (sh === 'potion') {
      ctx.rotate(t * 5);
      ctx.fillStyle = 'rgba(230,250,255,.85)';
      ctx.beginPath();
      ctx.arc(0, r * 0.25, r * 0.85, 0, TAU);
      ctx.fill();
      ctx.fillRect(-r * 0.25, -r * 1.05, r * 0.5, r * 0.7);
      ctx.fillStyle = dk ? '#8dff6a' : '#7cf27c';
      ctx.beginPath();
      ctx.arc(0, r * 0.3, r * 0.68, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(-r * 0.3, -r * 1.25, r * 0.6, r * 0.3);
    } else if (sh === 'hail') {
      ctx.fillStyle = '#eaf8ff';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#9fd8ff';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, TAU);
      ctx.fill();
    } else if (sh === 'rock') {
      ctx.rotate(t * 4);
      ctx.fillStyle = '#5a5560';
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU,
          q = r * (0.8 + 0.25 * Math.sin(i * 2.3));
        i
          ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q)
          : ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ff8a3d';
      ctx.beginPath();
      ctx.arc(r * 0.2, -r * 0.1, r * 0.2, 0, TAU);
      ctx.fill();
    } else if (sh === 'chick') {
      const f = Math.sin(t * 22);
      ctx.scale(Math.cos(ang) < 0 ? -1 : 1, 1);
      ctx.fillStyle = '#ffe14d';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffd02a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, r * 0.1, r * 0.5, r * 0.3 * (1 + f * 0.5), -0.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ff8a2a';
      ctx.beginPath();
      ctx.moveTo(r * 0.8, -r * 0.1);
      ctx.lineTo(r * 1.35, 0);
      ctx.lineTo(r * 0.8, r * 0.15);
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(r * 0.4, -r * 0.3, r * 0.13, 0, TAU);
      ctx.fill();
    } else if (sh === 'heart') {
      ctx.rotate(Math.sin(t * 8) * 0.3);
      ctx.fillStyle = '#ff6fae';
      heartPath(ctx, r * 2.6);
      ctx.fill();
    } else {
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      if (dk) {
        g.addColorStop(0, '#1a0826');
        g.addColorStop(0.6, '#3a1060');
        g.addColorStop(1, col);
      } else {
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, col);
        g.addColorStop(1, hexA(col, 0.85));
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = dk ? '#8dff6a' : 'rgba(255,255,255,.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.6, t * 8, t * 8 + 2);
      ctx.stroke();
    }
  }
}
// where the symbol sits on each form, and how big (× ball radius)
const SYMAT = {
  orb: [0, 0, 1.4],
  square: [0, 0, 1.05],
  fish: [-0.1, 0.05, 1.0],
  coin: [0, 0, 1.15],
  egg: [0, 0.05, 1.05],
  cushion: [0, 0, 1.05],
  ghost: [0, 0, 1.05],
  bite: [-0.3, 0, 0.95],
  star: [0, 0.05, 0.9],
  note: [-0.35, 0.45, 0.8],
  bomb: [0, 0.05, 1.15],
  potion: [0, 0.35, 0.95],
  skull: [0, -0.62, 0.6],
  bat: [0, 0, 0.9],
  heart: [0, 0.1, 1.05],
};
// the symbol as a bold sticker: its lines thickened, a dark rim around them and a light line in the middle
function symStamp(x, k, S, col, sc) {
  const H = S * 0.8,
    n = Math.ceil(H * 2 * sc),
    mk = () => {
      const c = document.createElement('canvas');
      c.width = c.height = n;
      return c;
    };
  const t = mk(),
    tx = t.getContext('2d');
  tx.scale(sc, sc);
  tx.translate(H, H);
  drawSym(tx, k, S, col);
  const b = mk(),
    bx = b.getContext('2d'),
    d = Math.max(1, S * 0.035 * sc);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    bx.drawImage(t, Math.cos(a) * d, Math.sin(a) * d);
  }
  bx.drawImage(t, 0, 0);
  const rm = mk(),
    rx = rm.getContext('2d');
  rx.drawImage(b, 0, 0);
  rx.globalCompositeOperation = 'source-in';
  rx.fillStyle = '#140a2a';
  rx.fillRect(0, 0, n, n);
  const hl = mk(),
    hx = hl.getContext('2d');
  hx.drawImage(t, 0, 0);
  hx.globalCompositeOperation = 'source-in';
  hx.fillStyle = mix(col, '#ffffff', 0.6);
  hx.fillRect(0, 0, n, n);
  const o = S * 0.07,
    W2 = H * 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    x.drawImage(rm, -H + Math.cos(a) * o, -H + Math.sin(a) * o, W2, W2);
  }
  x.drawImage(b, -H, -H, W2, W2);
  x.globalAlpha = 0.85;
  x.drawImage(hl, -H, -H, W2, W2);
  x.globalAlpha = 1;
  for (const c of [t, b, rm, hl]) cvFree(c);
}
function bodySpr(p, k, rb, dk, col) {
  const sc = clamp(cvs.width / W, 1, 2.5),
    fi = p.fish ? (FISH.indexOf(p.fish) >= 0 ? FISH.indexOf(p.fish) : JSON.stringify(p.fish)) : '',
    sh = p.love ? 'heart' : k.shape;
  const key =
    'B' +
    k.body +
    '|' +
    sh +
    '|' +
    (k.sym || '') +
    '|' +
    col +
    '|' +
    (dk ? 1 : 0) +
    '|' +
    fi +
    '|' +
    rb +
    '|' +
    sc;
  let c = ballGet(key);
  if (c) return c;
  const L = Math.ceil(rb * (k.body === 'fish' ? 9 : 5.6) + 8),
    n = Math.ceil(L * sc);
  c = document.createElement('canvas');
  c.width = c.height = n;
  c.L = L;
  const x = c.getContext('2d'),
    old = ctx;
  x.scale(sc, sc);
  x.translate(L / 2, L / 2);
  const q = { spec: k, r: rb, t: 0, vx: 1, vy: 0, sq: 0, fish: p.fish, love: p.love };
  const fc = k.sym && k.body === 'orb' && sh === 'orb' && !dk ? mix(col, '#2a1a4a', 0.45) : col; // a deeper ball so its symbol stands out
  ctx = x;
  try {
    ctx.save();
    paintForm(q, k, rb, dk, fc);
    ctx.restore();
  } catch (e) {
  } finally {
    ctx = old;
  }
  if (k.sym) {
    const at = SYMAT[k.body === 'orb' ? sh : k.body] || SYMAT.orb;
    x.save();
    x.translate(at[0] * rb, at[1] * rb);
    symStamp(x, k.sym, rb * at[2], symCol(k.sym, dk), sc);
    x.restore();
  }
  return ballPut(key, c);
}
const AURA_SPIN = {
    flame: 1.2,
    snow: 0.6,
    gravity: 2.5,
    bubble: 0,
    magnet: 1.5,
    hourglass: 1,
    bolt: 0,
    cloud: 0.7,
    tornado: 6,
    web: 0.4,
    shield: 0.5,
    tree: 0.7,
  },
  AURA_FRONT = new Set(['bubble', 'shield']);
function paintAura(c, a, R, dk) {
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (a === 'flame') {
    const P = dk
      ? ['#f3d2ff', '#b04dff', 'rgba(90,26,154,0)']
      : ['#fff3a0', '#ff9a2a', 'rgba(224,64,42,0)'];
    for (const [n, len, w, off] of [
      [9, 1.95, 0.4, 0],
      [9, 1.5, 0.28, Math.PI / 9],
    ]) {
      const g = c.createRadialGradient(0, 0, R * 0.8, 0, 0, R * len);
      g.addColorStop(0, P[0]);
      g.addColorStop(0.45, P[1]);
      g.addColorStop(1, P[2]);
      c.fillStyle = g;
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a0 = (i / n) * TAU + off,
          Lt = R * len * (i % 2 ? 0.86 : 1),
          pt = (an, d) => [Math.cos(an) * d, Math.sin(an) * d];
        const [x0, y0] = pt(a0 - w, R * 0.85),
          [x1, y1] = pt(a0 + w, R * 0.85),
          [tx, ty] = pt(a0 + 0.2, Lt),
          [m1x, m1y] = pt(a0 - w * 0.5, R * 1.4),
          [m2x, m2y] = pt(a0 + w * 0.9, R * 1.25);
        c.moveTo(x0, y0);
        c.quadraticCurveTo(m1x, m1y, tx, ty);
        c.quadraticCurveTo(m2x, m2y, x1, y1);
        c.closePath();
      }
      c.fill();
    }
  } else if (a === 'snow') {
    const C = dk ? '#5fe3b0' : '#8fe3ff',
      Wt = dk ? '#e8fff4' : '#f6fdff';
    c.strokeStyle = hexA(C, 0.4);
    c.lineWidth = R * 0.07;
    c.beginPath();
    c.arc(0, 0, R * 1.18, 0, TAU);
    c.stroke();
    for (const [col, lw] of [
      [C, R * 0.17],
      [Wt, R * 0.07],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const an = (i / 6) * TAU,
          ca = Math.cos(an),
          sa = Math.sin(an);
        c.moveTo(ca * R * 1.05, sa * R * 1.05);
        c.lineTo(ca * R * 1.88, sa * R * 1.88);
        for (const [d, l] of [
          [1.38, 0.3],
          [1.65, 0.2],
        ])
          for (const sg of [-1, 1]) {
            const bx = ca * R * d,
              by = sa * R * d,
              b = an + sg * 0.8;
            c.moveTo(bx, by);
            c.lineTo(bx + Math.cos(b) * R * l, by + Math.sin(b) * R * l);
          }
      }
      c.stroke();
    }
    c.fillStyle = Wt;
    for (let i = 0; i < 6; i++) {
      const an = ((i + 0.5) / 6) * TAU,
        x = Math.cos(an) * R * 1.32,
        y = Math.sin(an) * R * 1.32,
        d = R * 0.11;
      c.beginPath();
      c.moveTo(x, y - d);
      c.lineTo(x + d * 0.6, y);
      c.lineTo(x, y + d);
      c.lineTo(x - d * 0.6, y);
      c.closePath();
      c.fill();
    }
  } else if (a === 'gravity') {
    const C = dk ? '#7a3cff' : '#a68bff';
    for (let i = 0; i < 3; i++) {
      c.save();
      c.rotate((i * Math.PI) / 3);
      c.strokeStyle = hexA(C, 0.85);
      c.lineWidth = R * 0.08;
      c.beginPath();
      c.ellipse(0, 0, R * 1.85, R * 0.62, 0, 0, TAU);
      c.stroke();
      c.fillStyle = ['#ffd84d', '#e6dcff', '#ff8fc0'][i];
      c.beginPath();
      c.arc(R * 1.85 * Math.cos(i * 2 + 0.6), R * 0.62 * Math.sin(i * 2 + 0.6), R * 0.17, 0, TAU);
      c.fill();
      c.restore();
    }
  } else if (a === 'bubble') {
    const C = dk ? '140,255,100' : '200,250,255';
    const g = c.createRadialGradient(0, 0, R * 0.9, 0, 0, R * 1.58);
    g.addColorStop(0, `rgba(${C},0)`);
    g.addColorStop(0.8, `rgba(${C},.14)`);
    g.addColorStop(1, `rgba(${C},.4)`);
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, R * 1.58, 0, TAU);
    c.fill();
    c.strokeStyle = `rgba(${C},.9)`;
    c.lineWidth = R * 0.06;
    c.stroke();
    c.lineWidth = R * 0.06;
    c.strokeStyle = 'rgba(255,150,230,.5)';
    c.beginPath();
    c.arc(0, 0, R * 1.5, 0.1 * Math.PI, 0.45 * Math.PI);
    c.stroke();
    c.strokeStyle = 'rgba(150,255,200,.45)';
    c.beginPath();
    c.arc(0, 0, R * 1.5, 0.5 * Math.PI, 0.8 * Math.PI);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = R * 0.13;
    c.beginPath();
    c.arc(0, 0, R * 1.3, Math.PI * 1.1, Math.PI * 1.42);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath();
    c.arc(
      Math.cos(Math.PI * 1.55) * R * 1.3,
      Math.sin(Math.PI * 1.55) * R * 1.3,
      R * 0.075,
      0,
      TAU
    );
    c.fill();
  } else if (a === 'magnet') {
    c.lineCap = 'butt';
    for (const [a0, col] of [
      [0, '#ff5a5a'],
      [Math.PI, '#5a8cff'],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = R * 0.3;
      c.beginPath();
      c.arc(0, 0, R * 1.42, a0 - 1.0, a0 + 1.0);
      c.stroke();
      c.strokeStyle = '#e8edf3';
      for (const [s0, s1] of [
        [a0 + 1.0, a0 + 1.28],
        [a0 - 1.28, a0 - 1.0],
      ]) {
        c.beginPath();
        c.arc(0, 0, R * 1.42, s0, s1);
        c.stroke();
      }
      c.strokeStyle = 'rgba(255,255,255,.55)';
      c.lineWidth = R * 0.05;
      c.beginPath();
      c.arc(0, 0, R * 1.48, a0 - 0.9, a0 + 0.9);
      c.stroke();
      c.lineWidth = R * 0.3;
    }
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,255,255,.55)';
    c.lineWidth = R * 0.045;
    c.setLineDash([R * 0.16, R * 0.13]);
    for (const d of [1.78, 1.95])
      for (const m of [1, -1]) {
        c.beginPath();
        c.arc(0, 0, R * d, m * 1.35, m * (Math.PI - 1.35), m < 0);
        c.stroke();
      }
    c.setLineDash([]);
  } else if (a === 'hourglass') {
    const C = dk ? '#ff6b6b' : '#e8c07a';
    c.fillStyle = hexA(C, 0.14);
    c.beginPath();
    c.arc(0, 0, R * 1.6, 0, TAU);
    c.arc(0, 0, R * 1.15, 0, TAU, true);
    c.fill('evenodd');
    c.strokeStyle = C;
    c.lineWidth = R * 0.09;
    c.beginPath();
    c.arc(0, 0, R * 1.6, 0, TAU);
    c.stroke();
    c.lineWidth = R * 0.04;
    c.beginPath();
    c.arc(0, 0, R * 1.15, 0, TAU);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const an = (i / 12) * TAU,
        big = i % 3 === 0,
        ca = Math.cos(an),
        sa = Math.sin(an);
      c.lineWidth = big ? R * 0.11 : R * 0.05;
      c.beginPath();
      c.moveTo(ca * R * (big ? 1.22 : 1.3), sa * R * (big ? 1.22 : 1.3));
      c.lineTo(ca * R * 1.5, sa * R * 1.5);
      c.stroke();
    }
    for (const sg of [-1, 1]) {
      c.save();
      c.translate(0, sg * R * 1.86);
      c.fillStyle = C;
      c.beginPath();
      c.moveTo(-R * 0.2, -R * 0.22);
      c.lineTo(R * 0.2, -R * 0.22);
      c.lineTo(-R * 0.2, R * 0.22);
      c.lineTo(R * 0.2, R * 0.22);
      c.closePath();
      c.fill();
      c.restore();
    }
  } else if (a === 'bolt') {
    const n = 16,
      pts = [];
    for (let i = 0; i < n; i++) {
      const an = (i / n) * TAU + 0.12 * Math.sin(i * 7.7),
        d = R * (i % 2 ? 1.78 : 1.28 + 0.1 * Math.sin(i * 12.9));
      pts.push([Math.cos(an) * d, Math.sin(an) * d]);
    }
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    for (const i of [1, 5, 9, 13]) {
      const [x, y] = pts[i],
        an = Math.atan2(y, x) + 0.35;
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(an) * R * 0.3, y + Math.sin(an) * R * 0.3);
    }
    c.strokeStyle = dk ? 'rgba(195,77,255,.35)' : 'rgba(255,214,60,.32)';
    c.lineWidth = R * 0.36;
    c.stroke();
    c.strokeStyle = dk ? '#c34dff' : '#ffdf3a';
    c.lineWidth = R * 0.13;
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.lineWidth = R * 0.045;
    c.stroke();
  } else if (a === 'cloud') {
    for (const [col, dy] of [
      ['rgba(170,190,215,.9)', R * 0.08],
      ['rgba(238,244,255,.95)', 0],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      for (let i = 0; i < 11; i++) {
        const an = (i / 11) * TAU,
          rr = R * (0.33 + 0.09 * (i % 2)),
          x = Math.cos(an) * R * 1.45,
          y = Math.sin(an) * R * 1.45 + dy;
        c.moveTo(x + rr, y);
        c.arc(x, y, rr, 0, TAU);
      }
      c.fill();
    }
    c.strokeStyle = 'rgba(111,180,255,.85)';
    c.lineWidth = R * 0.06;
    for (let i = 0; i < 11; i += 2) {
      const an = ((i + 0.5) / 11) * TAU,
        ca = Math.cos(an),
        sa = Math.sin(an);
      c.beginPath();
      c.moveTo(ca * R * 1.86, sa * R * 1.86);
      c.lineTo(ca * R * 2.0, sa * R * 2.0 + R * 0.1);
      c.stroke();
    }
  } else if (a === 'tornado') {
    const C = dk ? ['#b59bff', '#e6dcff'] : ['#7fc8bd', '#d8f5f0'];
    for (let j = 0; j < 4; j++)
      for (let s0 = 0; s0 < 20; s0++) {
        const f0 = s0 / 20,
          f1 = (s0 + 1) / 20,
          a0 = (j / 4) * TAU + f0 * 2.6,
          a1 = (j / 4) * TAU + f1 * 2.6,
          d0 = R * (0.95 + f0),
          d1 = R * (0.95 + f1);
        c.strokeStyle = hexA(C[j % 2], 0.95 * (1 - f0 * 0.8));
        c.lineWidth = R * (0.2 * (1 - f0) + 0.04);
        c.beginPath();
        c.moveTo(Math.cos(a0) * d0, Math.sin(a0) * d0);
        c.lineTo(Math.cos(a1) * d1, Math.sin(a1) * d1);
        c.stroke();
      }
  } else if (a === 'web') {
    c.strokeStyle = dk ? 'rgba(200,180,255,.9)' : 'rgba(242,242,250,.92)';
    c.lineWidth = R * 0.045;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * TAU;
      c.moveTo(Math.cos(an) * R * 0.9, Math.sin(an) * R * 0.9);
      c.lineTo(Math.cos(an) * R * 1.9, Math.sin(an) * R * 1.9);
    }
    for (let j = 1; j <= 4; j++) {
      const d = R * (1.0 + j * 0.21);
      for (let i = 0; i <= 8; i++) {
        const an = (i / 8) * TAU,
          x = Math.cos(an) * d,
          y = Math.sin(an) * d;
        if (!i) c.moveTo(x, y);
        else {
          const am = ((i - 0.5) / 8) * TAU;
          c.quadraticCurveTo(Math.cos(am) * d * 0.9, Math.sin(am) * d * 0.9, x, y);
        }
      }
    }
    c.stroke();
    c.fillStyle = 'rgba(200,240,255,.95)';
    for (let i = 0; i < 8; i += 3) {
      const an = (i / 8) * TAU,
        d = R * 1.63;
      c.beginPath();
      c.arc(Math.cos(an) * d, Math.sin(an) * d, R * 0.07, 0, TAU);
      c.fill();
    }
  } else if (a === 'shield') {
    const C = '98,200,255';
    c.fillStyle = `rgba(${C},.1)`;
    c.beginPath();
    c.arc(0, 0, R * 1.52, 0, TAU);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, R * 1.52, 0, TAU);
    c.arc(0, 0, R * 0.95, 0, TAU, true);
    c.clip('evenodd');
    c.strokeStyle = 'rgba(170,230,255,.7)';
    c.lineWidth = R * 0.04;
    const h = R * 0.3;
    c.beginPath();
    for (let gy = -6; gy <= 6; gy++)
      for (let gx = -6; gx <= 6; gx++) {
        const cx = gx * h * 1.5,
          cy = (gy + (gx % 2 ? 0.5 : 0)) * h * Math.sqrt(3);
        if (Math.hypot(cx, cy) > R * 1.8) continue;
        for (let v = 0; v <= 6; v++) {
          const an = (v / 6) * TAU,
            x = cx + Math.cos(an) * h,
            y = cy + Math.sin(an) * h;
          v ? c.lineTo(x, y) : c.moveTo(x, y);
        }
      }
    c.stroke();
    c.fillStyle = `rgba(${C},.16)`;
    c.fillRect(-R * 2, -R * 2, R * 4, R * 4);
    c.restore();
    c.strokeStyle = '#9fe0ff';
    c.lineWidth = R * 0.09;
    c.beginPath();
    c.arc(0, 0, R * 1.52, 0, TAU);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = R * 0.07;
    c.beginPath();
    c.arc(0, 0, R * 1.4, Math.PI * 1.12, Math.PI * 1.4);
    c.stroke();
  } else if (a === 'tree') {
    c.strokeStyle = '#3f7a2a';
    c.lineWidth = R * 0.07;
    c.beginPath();
    c.arc(0, 0, R * 1.42, 0, TAU);
    c.stroke();
    for (let i = 0; i < 16; i++) {
      const an = (i / 16) * TAU,
        sg = i % 2 ? 1 : -1,
        x = Math.cos(an) * R * 1.42,
        y = Math.sin(an) * R * 1.42;
      c.save();
      c.translate(x, y);
      c.rotate(an + sg * 0.7);
      c.translate(R * 0.22, 0);
      c.fillStyle = i % 2 ? '#3fae55' : '#6fdc6f';
      c.beginPath();
      c.ellipse(0, 0, R * 0.3, R * 0.13, 0, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(20,70,25,.6)';
      c.lineWidth = R * 0.025;
      c.beginPath();
      c.moveTo(-R * 0.26, 0);
      c.lineTo(R * 0.26, 0);
      c.stroke();
      c.restore();
    }
    for (let i = 0; i < 4; i++) {
      const an = ((i + 0.25) / 4) * TAU,
        x = Math.cos(an) * R * 1.45,
        y = Math.sin(an) * R * 1.45;
      c.fillStyle = i % 2 ? '#ffffff' : '#ff8fc0';
      for (let q = 0; q < 5; q++) {
        const b = (q / 5) * TAU;
        c.beginPath();
        c.arc(x + Math.cos(b) * R * 0.1, y + Math.sin(b) * R * 0.1, R * 0.085, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#ffd84d';
      c.beginPath();
      c.arc(x, y, R * 0.065, 0, TAU);
      c.fill();
    }
  }
}
function auraSpr(a, rb, dk) {
  const sc = clamp(cvs.width / W, 1, 2.5),
    key = 'A' + a + '|' + rb + '|' + sc + '|' + (dk ? 1 : 0);
  let c = ballGet(key);
  if (c) return c;
  const L = Math.ceil(rb * 4.5 + 6),
    n = Math.ceil(L * sc);
  c = document.createElement('canvas');
  c.width = c.height = n;
  c.L = L;
  const x = c.getContext('2d');
  x.scale(sc, sc);
  x.translate(L / 2, L / 2);
  try {
    paintAura(x, a, rb, dk);
  } catch (e) {}
  return ballPut(key, c);
}
function drawAuraAt(sp, a, s, t) {
  ctx.save();
  if (a === 'bolt') {
    ctx.rotate(Math.floor(t * 10) * 2.4);
    ctx.globalAlpha *= 0.8 + 0.2 * Math.sin(t * 37);
  } else if (AURA_SPIN[a]) ctx.rotate(t * AURA_SPIN[a]);
  if (a === 'flame') {
    const f = 1 + 0.05 * Math.sin(t * 14);
    ctx.scale(f, f);
  }
  const L = sp.L * s;
  ctx.drawImage(sp, -L / 2, -L / 2, L, L);
  ctx.restore();
}
function formMotion(k, sh, ang, t, p) {
  if (k.body === 'square') ctx.rotate(t * 3);
  else if (k.body === 'fish') {
    ctx.rotate(ang);
    if (Math.cos(ang) < 0) ctx.scale(1, -1);
    ctx.scale(1, 1 + 0.05 * Math.sin(t * 18));
  } else if (k.body === 'coin') ctx.scale(Math.abs(Math.cos(t * 7)) * 0.85 + 0.15, 1);
  else if (k.body === 'orb')
    switch (sh) {
      case 'bite':
        ctx.rotate(ang);
        ctx.scale(1, 1 + 0.15 * Math.sin(t * 14));
        break;
      case 'cushion':
        ctx.rotate(ang);
        ctx.scale(1 + 0.35 * (p.sq || 0), 1 - 0.35 * (p.sq || 0));
        break;
      case 'skull':
        ctx.rotate(Math.cos(ang) < 0 ? ang + Math.PI : ang);
        break;
      case 'star':
        ctx.rotate(t * 2.5);
        break;
      case 'egg':
      case 'potion':
        ctx.rotate(t * 3);
        break;
      case 'rock':
        ctx.rotate(t * 4);
        break;
      case 'note':
      case 'heart':
        ctx.rotate(Math.sin(t * 8) * 0.3);
        break;
      case 'bat':
        ctx.scale(1, 1 + 0.15 * Math.sin(t * 20));
        break;
      case 'spider':
        ctx.scale(1 + 0.06 * Math.sin(t * 25), 1);
        break;
      case 'chick':
        if (Math.cos(ang) < 0) ctx.scale(-1, 1);
        break;
    }
}
function drawProj(p) {
  const k = p.spec,
    S = k.syn,
    c = n => k.n[n] || 0,
    r = p.r,
    t = p.t,
    ang = Math.atan2(p.vy, p.vx),
    col = spellCol(k),
    dk = k.dark,
    rb = ballRb(r),
    s = r / rb,
    sh = p.love ? 'heart' : k.shape;
  const bs = bodySpr(p, k, rb, dk, col),
    au = k.aura ? auraSpr(k.aura, rb, dk) : null,
    front = au && AURA_FRONT.has(k.aura);
  for (const b of p.bodies) {
    ctx.save();
    ctx.translate(b[0], b[1]);
    if (c('ghost')) ctx.globalAlpha = 0.6 + 0.15 * Math.sin(t * 10);
    if (p.helix) {
      const dp = p.depth || 0;
      ctx.scale(1 + 0.22 * dp, 1 + 0.22 * dp);
      ctx.globalAlpha *= 0.7 + (0.3 * (dp + 1)) / 2;
    }
    ctx.drawImage(glowSpr(col), -r * 2.6, -r * 2.6, r * 5.2, r * 5.2);
    if (au && !front) drawAuraAt(au, k.aura, s, t);
    if (k.saw && !S.has('sawfish'))
      for (let q = k.saw; q >= 1; q--)
        drawSaw(
          (k.body === 'saw' ? r * 1.35 : r * 1.7) * (1 + 0.3 * (q - 1)),
          t * (q % 2 ? 1 : -1)
        );
    ctx.save();
    formMotion(k, sh, ang, t, p);
    const L = bs.L * s;
    ctx.drawImage(bs, -L / 2, -L / 2, L, L);
    ctx.restore();
    if (front) drawAuraAt(au, k.aura, s, t);
    ctx.restore();
  }
}

/* ---------- drawing: misc ---------- */
function drawPlant(pl) {
  const g = easeBack(pl.g),
    R = seeded(pl.seed),
    sway = Math.sin(G.time * 1.5 + pl.x * 0.01) * 0.05;
  ctx.save();
  ctx.translate(pl.x, GROUND + 2);
  ctx.rotate(sway);
  ctx.scale(pl.h * g, pl.h * g);
  if (pl.type === 'flower') {
    ctx.strokeStyle = '#3f9a46';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -16);
    ctx.stroke();
    ctx.fillStyle = pl.c;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 4, -18 + Math.sin(a) * 4, 3.2, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#ffd84d';
    ctx.beginPath();
    ctx.arc(0, -18, 2.4, 0, TAU);
    ctx.fill();
  } else if (pl.type === 'tree' || pl.type === 'money') {
    ctx.fillStyle = '#6b4220';
    ctx.fillRect(-6, -70, 12, 70);
    const cc = pl.type === 'money' ? '#3fae55' : pl.c;
    ctx.fillStyle = cc;
    [
      [0, -96, 34],
      [-24, -78, 24],
      [24, -80, 26],
      [0, -70, 22],
    ].forEach(([x, y, r]) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,.15)';
    ctx.beginPath();
    ctx.arc(-8, -108, 12, 0, TAU);
    ctx.fill();
    if (pl.type === 'money') {
      ctx.fillStyle = '#ffc93c';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(R() * 60 - 30, -70 - R() * 45, 5, 0, TAU);
        ctx.fill();
      }
    }
  } else if (pl.type === 'dead') {
    ctx.strokeStyle = '#5a5048';
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -80);
    ctx.stroke();
    ctx.lineWidth = 5;
    [
      [-1, -55, -32, -85],
      [1, -65, 30, -100],
      [-1, -78, -18, -110],
      [1, -40, 26, -58],
    ].forEach(([s2, y0, x1, y1]) => {
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    });
    ctx.fillStyle = '#8dff6a';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(G.time * 3);
    ctx.beginPath();
    ctx.arc(-6, -70, 2.5, 0, TAU);
    ctx.arc(5, -70, 2.5, 0, TAU);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a3a1c';
    ctx.fillRect(-5, -20, 10, 20);
    ctx.fillStyle = '#1f7a45';
    for (let i = 0; i < 3; i++) {
      const y = -18 - i * 30,
        w = 40 - i * 9;
      ctx.beginPath();
      ctx.moveTo(-w, y);
      ctx.lineTo(0, y - 44);
      ctx.lineTo(w, y);
      ctx.closePath();
      ctx.fill();
    }
    if (pl.type === 'xmas') {
      ctx.strokeStyle = '#ffd84d';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-30 + i * 8, -24 - i * 30);
        ctx.quadraticCurveTo(0, -14 - i * 30, 30 - i * 8, -34 - i * 30);
        ctx.stroke();
      }
      const cols = ['#ff4d4d', '#62f0dd', '#ffd84d', '#ff6fae', '#ffffff'];
      for (let i = 0; i < 12; i++) {
        const on = Math.sin(G.time * 4 + i * 1.7) > 0;
        ctx.fillStyle = on ? cols[i % 5] : '#333';
        ctx.beginPath();
        ctx.arc(R() * 56 - 28, -26 - R() * 80, 3.5, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#fff07a';
      ctx.save();
      ctx.translate(0, -112);
      ctx.rotate(G.time);
      starPath(ctx, 11, 5, 5);
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.beginPath();
      ctx.moveTo(0, -62);
      ctx.lineTo(-12, -48);
      ctx.lineTo(0, -50);
      ctx.fill();
    }
  }
  ctx.restore();
}
const FRONTZ = new Set(['seek', 'thorns', 'tornado', 'cloud', 'bomb', 'pfx', 'firewall', 'dozer']);
function drawZone(z) {
  const f = Math.min(1, z.l / 0.5, (z.ml - z.l) / 0.3);
  ctx.save();
  ctx.translate(z.x, z.y);
  ctx.globalAlpha = Math.max(0, f);
  if (z.t === 'seek') {
    ctx.rotate(G.time * 8);
    ctx.fillStyle = z.col;
    ctx.shadowColor = z.col;
    ctx.shadowBlur = glowOn() ? 12 : 0;
    starPath(ctx, z.r, z.r * 0.45, 5);
    ctx.fill();
    ctx.shadowBlur = 0;
    if (z.dk) {
      ctx.strokeStyle = '#3a1660';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (z.t === 'slow') {
    ctx.fillStyle = 'rgba(232,192,122,.13)';
    ctx.strokeStyle = 'rgba(246,214,150,.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, z.r, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * z.r * 0.82, Math.sin(a) * z.r * 0.82);
      ctx.lineTo(Math.cos(a) * z.r * 0.92, Math.sin(a) * z.r * 0.92);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(G.time * 0.8) * z.r * 0.7, Math.sin(G.time * 0.8) * z.r * 0.7);
    ctx.stroke();
  } else if (z.t === 'hole') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r * 0.5);
    g.addColorStop(0, '#000');
    g.addColorStop(0.45, 'rgba(40,10,80,.9)');
    g.addColorStop(1, 'rgba(120,60,220,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, z.r * 0.5, 0, TAU);
    ctx.fill();
    ctx.rotate(G.time * 6);
    ctx.strokeStyle = 'rgba(199,168,255,.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(TAU / 4);
      ctx.beginPath();
      ctx.arc(0, 0, 30 + i * 10, 0, 1.6);
      ctx.stroke();
    }
  } else if (z.t === 'poison') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r);
    g.addColorStop(0, 'rgba(140,255,90,.35)');
    g.addColorStop(1, 'rgba(80,200,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, z.r, 0, TAU);
    ctx.fill();
  } else if (z.t === 'tri') {
    const h = 170,
      pulse = 0.6 + 0.4 * Math.sin(G.time * 6);
    ctx.strokeStyle = `rgba(124,242,200,${pulse})`;
    ctx.fillStyle = 'rgba(124,242,200,.12)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-z.r, 0);
    ctx.lineTo(0, -h);
    ctx.lineTo(z.r, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (z.t === 'firewall') {
    const g = ctx.createLinearGradient(0, 0, 0, -190);
    g.addColorStop(0, z.dk ? 'rgba(180,80,255,.55)' : 'rgba(255,140,40,.55)');
    g.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-z.r, -190, z.r * 2, 190);
  } else if (z.t === 'dozer') {
    ctx.globalAlpha = Math.min(1, z.l * 3);
    const g = ctx.createLinearGradient(-z.r, 0, z.r, 0);
    g.addColorStop(0, '#8a8a8a');
    g.addColorStop(0.5, '#b4b4b0');
    g.addColorStop(1, '#7c7c7c');
    ctx.fillStyle = g;
    ctx.fillRect(-z.r, -120, z.r * 2, 120);
    ctx.fillStyle = '#5d5d5d';
    for (let r2 = 0; r2 < 3; r2++) ctx.fillRect(-z.r + 8, -112 + r2 * 36, z.r * 2 - 16, 26);
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const sx = -Math.sign(z.vx) * (z.r + 10 + i * 14);
      ctx.beginPath();
      ctx.moveTo(sx, -90 + i * 30);
      ctx.lineTo(sx - Math.sign(z.vx) * 20, -90 + i * 30);
      ctx.stroke();
    }
  } else if (z.t === 'scorch') {
    ctx.globalAlpha = Math.min(1, z.l / 1.5);
    ctx.fillStyle = 'rgba(20,12,10,.7)';
    ctx.beginPath();
    ctx.ellipse(0, 4, z.r, 10, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = z.dk ? '#c27bff' : '#ff9a2a';
    for (let i = 0; i < 6; i++) {
      const ex = Math.sin(i * 2.1) * z.r * 0.7;
      ctx.globalAlpha = Math.min(1, z.l / 1.5) * (0.5 + 0.5 * Math.sin(G.time * 8 + i));
      ctx.fillRect(ex, 0, 4, 4);
    }
  } else if (z.t === 'bomb') {
    ctx.globalAlpha = 1;
    const bl = z.l < 0.5 && Math.floor(z.l * 10) % 2,
      r = z.lv >= 3 ? 24 : z.mini ? 9 : 15;
    ctx.fillStyle = bl ? '#ff3b3b' : '#1a1420';
    ctx.beginPath();
    ctx.arc(0, -r, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 1.35, r * 0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(r * 0.4, -r * 1.8);
    ctx.quadraticCurveTo(r * 0.8, -r * 2.4, r * 0.5, -r * 2.5);
    ctx.stroke();
  } else if (z.t === 'cloud') {
    const w2 = z.r;
    ctx.fillStyle = z.storm ? '#4a4f66' : z.snow ? '#eef6ff' : '#d8e4f4';
    [
      [0, -10, w2 * 0.45],
      [-w2 * 0.45, 8, w2 * 0.32],
      [w2 * 0.45, 6, w2 * 0.34],
      [-w2 * 0.15, 14, w2 * 0.36],
      [w2 * 0.2, 16, w2 * 0.34],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(r, 95), 0, TAU);
      ctx.fill();
    });
    ctx.fillStyle = z.storm ? '#33374a' : '#b9c8dc';
    ctx.fillRect(-w2 * 0.7, 22, w2 * 1.4, 12);
  } else if (z.t === 'tornado') {
    for (let i = 0; i < 9; i++) {
      const yy = -i * 22,
        rw = z.r * (0.3 + i * 0.12),
        off = Math.sin(G.time * 8 + i * 0.7) * 12;
      ctx.strokeStyle = z.fire
        ? i % 2
          ? 'rgba(255,140,40,.85)'
          : 'rgba(255,220,120,.75)'
        : i % 2
          ? 'rgba(200,235,230,.7)'
          : 'rgba(150,200,195,.7)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(off, yy, rw, rw * 0.25, 0, 0, TAU);
      ctx.stroke();
    }
  } else if (z.t === 'web') {
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 1.5;
    ctx.scale(1, 0.25);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * z.r, Math.sin(a) * z.r);
    }
    for (let j = 1; j <= 3; j++) {
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * TAU,
          rr = (z.r * j) / 3.3;
        i
          ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
          : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
    }
    ctx.stroke();
  } // (the whole web in one stroke)
  else if (z.t === 'pfx') {
    ctx.rotate(G.time * 6);
    ctx.strokeStyle = '#c27bff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, z.r * (1.2 - (z.l / z.ml) * 0.4), z.r * 0.45, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#62f0dd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, z.r * 0.7, z.r * 0.25, 0, 0, TAU);
    ctx.stroke();
  } else if (z.t === 'fire') {
    for (let i = 0; i < 7; i++) {
      const fx = -z.r + (i * z.r) / 3,
        h = 18 + 10 * Math.sin(G.time * 12 + i * 2);
      ctx.fillStyle = i % 2 ? '#ff9a2a' : '#ffd36b';
      ctx.beginPath();
      ctx.moveTo(fx - 10, 0);
      ctx.quadraticCurveTo(fx, -h * 2, fx + 10, 0);
      ctx.fill();
    }
  } else if (z.t === 'ice') {
    ctx.fillStyle = 'rgba(190,240,255,.55)';
    ctx.beginPath();
    ctx.ellipse(0, 2, z.r, 10, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-z.r * 0.6, 0);
    ctx.lineTo(-z.r * 0.2, 4);
    ctx.moveTo(z.r * 0.1, -2);
    ctx.lineTo(z.r * 0.5, 3);
    ctx.stroke();
  } else if (z.t === 'blizzard') {
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, z.r);
    g.addColorStop(0, 'rgba(230,248,255,.35)');
    g.addColorStop(1, 'rgba(200,235,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, z.r, z.r * 0.6, 0, 0, TAU);
    ctx.fill();
  } else if (z.t === 'pull') {
    ctx.rotate(-G.time * 8);
    ctx.strokeStyle = 'rgba(255,120,120,.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, z.r * (0.3 + i * 0.25) * (1 - ((G.time * 2) % 1) * 0.3), i, i + 1.5);
      ctx.stroke();
    }
  } else if (z.t === 'thorns') {
    const R = seeded(z.seed),
      gr = Math.min(1, (z.ml - z.l) * 3);
    ctx.strokeStyle = '#3a5a1a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x0 = -z.r + R() * z.r * 2,
        h = (30 + R() * 40) * gr;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.quadraticCurveTo(x0 + rnd(-1, 1) + (R() - 0.5) * 40, -h * 0.6, x0 + (R() - 0.5) * 30, -h);
      ctx.stroke();
    }
    ctx.fillStyle = '#c34dff';
    const R2 = seeded(z.seed + 1);
    for (let i = 0; i < 22; i++) {
      const x = -z.r + R2() * z.r * 2,
        y = -R2() * 60 * gr;
      ctx.beginPath();
      ctx.moveTo(x, y - 6);
      ctx.lineTo(x + 3, y);
      ctx.lineTo(x - 3, y);
      ctx.fill();
    }
  }
  ctx.restore();
}
const LIGHT = new Set(['spark', 'fire', 'star', 'fly']);
function drawPart(p, m) {
  const f = p.l / p.ml;
  ctx.globalAlpha = Math.min(1, f * 1.5);
  switch (p.t) {
    case 'spark':
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * f + 0.5, 0, TAU);
      ctx.fill();
      break;
    case 'fire': {
      const P =
        p.c === 'blue'
          ? ['#e8fbff', '#7fc8ff', '#3a6cff']
          : p.c === 'purple'
            ? ['#f3d2ff', '#b04dff', '#5a1a9a']
            : ['#fff3a0', '#ff9a2a', '#e0402a'];
      ctx.fillStyle = f > 0.6 ? P[0] : f > 0.3 ? P[1] : P[2];
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * (0.4 + f * 0.6), 0, TAU);
      ctx.fill();
      break;
    }
    case 'star':
      ctx.fillStyle = p.c;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      starPath(ctx, p.s * f + 1, p.s * f * 0.35 + 0.4, 4);
      ctx.fill();
      ctx.setTransform(m);
      break;
    case 'fly':
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(G.time * 3 + p.x));
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha *= 0.3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, TAU);
      ctx.fill();
      break;
    case 'smoke':
      ctx.globalAlpha = f * 0.9;
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * (1.6 - f * 0.6), 0, TAU);
      ctx.fill();
      break;
    case 'snow':
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 1.5;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3,
          cx = Math.cos(a) * p.s,
          sy = Math.sin(a) * p.s;
        ctx.moveTo(-cx, -sy);
        ctx.lineTo(cx, sy);
      }
      ctx.stroke();
      ctx.setTransform(m);
      break;
    case 'heart':
      ctx.fillStyle = p.c;
      ctx.translate(p.x, p.y);
      heartPath(ctx, p.s * 1.6);
      ctx.fill();
      ctx.setTransform(m);
      break;
    case 'chunk':
      ctx.fillStyle = p.c;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.setTransform(m);
      break;
    case 'leaf':
      ctx.fillStyle = p.c;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.s, p.s * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.setTransform(m);
      break;
    case 'straw':
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sc = (Math.cos(p.rot) * p.s) / 2,
        ss = (Math.sin(p.rot) * p.s) / 2;
      ctx.moveTo(p.x - sc, p.y - ss);
      ctx.lineTo(p.x + sc, p.y + ss);
      ctx.stroke();
      break;
    case 'ring':
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 6 * f;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.s * (1.2 - f), p.s * (1.2 - f) * 0.3, 0, 0, TAU);
      ctx.stroke();
      break;
    case 'seed':
    case 'drop':
    case 'dot':
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s, 0, TAU);
      ctx.fill();
      break;
    case 'streak':
      ctx.strokeStyle = p.c;
      ctx.lineWidth = p.s * 0.5 * f;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(p.a) * p.s * 4, p.y - Math.sin(p.a) * p.s * 4);
      ctx.stroke();
      break;
    case 'zz':
      ctx.globalAlpha = f;
      txtSpr(p.ch || 'z', p.x, p.y, p.c, (p.s * (1.4 - f * 0.6)) | 0);
      break;
    case 'sring':
      ctx.strokeStyle = p.c;
      ctx.lineWidth = 4 * f;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s * (1 - f) + 6, 0, TAU);
      ctx.stroke();
      break;
  }
}
// the simple particles (sparks, fire, smoke, drops, snowflakes, little stars, straws) are drawn together: all those of one
// colour and one transparency (rounded to an eighth) go into a single path, drawn once. Hundreds of them cost a few draws, not hundreds.
const PART_FIRE = {
  blue: ['#e8fbff', '#7fc8ff', '#3a6cff'],
  purple: ['#f3d2ff', '#b04dff', '#5a1a9a'],
  x: ['#fff3a0', '#ff9a2a', '#e0402a'],
};
const PBATCH = new Map();
function pbList(mode, lw, col, a) {
  const key = mode + lw + '|' + col + '|' + a;
  let L = PBATCH.get(key);
  if (!L) {
    L = [];
    L.mode = mode;
    L.lw = lw;
    L.col = col;
    L.a = a;
    PBATCH.set(key, L);
  }
  return L;
}
function partBatch(p) {
  const f = p.l / p.ml;
  let a = Math.min(1, f * 1.5);
  switch (p.t) {
    case 'spark':
    case 'fire':
    case 'smoke':
    case 'seed':
    case 'drop':
    case 'dot': {
      let r, col;
      if (p.t === 'spark') {
        r = p.s * f + 0.5;
        col = p.c;
      } else if (p.t === 'fire') {
        const P = PART_FIRE[p.c] || PART_FIRE.x;
        r = p.s * (0.4 + f * 0.6);
        col = f > 0.6 ? P[0] : f > 0.3 ? P[1] : P[2];
      } else if (p.t === 'smoke') {
        r = p.s * (1.6 - f * 0.6);
        col = p.c;
        a = f * 0.9;
      } else {
        r = p.s;
        col = p.c;
      }
      a = Math.ceil(a * 8) / 8;
      if (a > 0 && r > 0) pbList('f', 0, col, a).push(0, p.x, p.y, r);
      return true;
    }
    case 'star': {
      a = Math.ceil(a * 8) / 8;
      if (a > 0)
        pbList('f', 0, p.c, a).push(2, p.x, p.y, p.s * f + 1, p.s * f * 0.35 + 0.4, p.rot || 0);
      return true;
    }
    case 'snow': {
      a = Math.ceil(a * 8) / 8;
      if (a > 0) {
        const L = pbList('s', 1.5, p.c, a);
        for (let i = 0; i < 3; i++) {
          const an = (i * Math.PI) / 3 + (p.rot || 0),
            cx = Math.cos(an) * p.s,
            sy = Math.sin(an) * p.s;
          L.push(1, p.x - cx, p.y - sy, p.x + cx, p.y + sy);
        }
      }
      return true;
    }
    case 'straw': {
      a = Math.ceil(a * 8) / 8;
      if (a > 0) {
        const sc = (Math.cos(p.rot) * p.s) / 2,
          ss = (Math.sin(p.rot) * p.s) / 2;
        pbList('s', 2, p.c, a).push(1, p.x - sc, p.y - ss, p.x + sc, p.y + ss);
      }
      return true;
    }
    default:
      return false;
  }
}
function partFlush() {
  for (const L of PBATCH.values()) {
    if (!L.length) continue;
    ctx.globalAlpha = L.a;
    ctx.beginPath();
    for (let j = 0; j < L.length; ) {
      const op = L[j];
      if (op === 0) {
        const x = L[j + 1],
          y = L[j + 2],
          r = L[j + 3];
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
        j += 4;
      } else if (op === 1) {
        ctx.moveTo(L[j + 1], L[j + 2]);
        ctx.lineTo(L[j + 3], L[j + 4]);
        j += 5;
      } else {
        const x = L[j + 1],
          y = L[j + 2],
          R = L[j + 3],
          r = L[j + 4],
          ro = L[j + 5];
        for (let i = 0; i < 8; i++) {
          const an = (i / 8) * TAU - Math.PI / 2 + ro,
            q = i % 2 ? r : R;
          i
            ? ctx.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q)
            : ctx.moveTo(x + Math.cos(an) * q, y + Math.sin(an) * q);
        }
        ctx.closePath();
        j += 6;
      }
    }
    if (L.mode === 'f') {
      ctx.fillStyle = L.col;
      ctx.fill();
    } else {
      ctx.strokeStyle = L.col;
      ctx.lineWidth = L.lw;
      ctx.stroke();
    }
    L.length = 0;
  }
  if (PBATCH.size > 200) PBATCH.clear();
}
function drawParticles() {
  const m = ctx.getTransform();
  ctx.lineCap = 'round';
  for (const p of G.parts) if (!LIGHT.has(p.t) && !partBatch(p)) drawPart(p, m);
  partFlush();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of G.parts) if (LIGHT.has(p.t) && !partBatch(p)) drawPart(p, m);
  partFlush();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
}
// a short outlined word painted once and reused (the « z z z », « +1 »… that float up from monsters)
const TXTSPR = new Map();
function txtSpr(str, x, y, col, px) {
  px = Math.max(6, px);
  const sc = clamp(cvs.width / W, 1, 3),
    key = str + '|' + col + '|' + px + '|' + sc;
  let sp = TXTSPR.get(key);
  if (!sp) {
    sp = document.createElement('canvas');
    const c = sp.getContext('2d'),
      font = '900 ' + px + 'px Nunito, sans-serif';
    c.font = font;
    const w = Math.ceil(c.measureText(str).width + 8),
      h = Math.ceil(px * 1.5);
    sp.width = Math.ceil(w * sc);
    sp.height = Math.ceil(h * sc);
    c.scale(sc, sc);
    c.font = font;
    c.textAlign = 'center';
    c.lineWidth = 3;
    c.strokeStyle = 'rgba(10,6,30,.8)';
    c.strokeText(str, w / 2, px * 1.1);
    c.fillStyle = col;
    c.fillText(str, w / 2, px * 1.1);
    sp.lw = w;
    sp.lh = h;
    TXTSPR.set(key, sp);
    if (TXTSPR.size > 200) {
      const k0 = TXTSPR.keys().next().value;
      cvFree(TXTSPR.get(k0));
      TXTSPR.delete(k0);
    }
  }
  ctx.drawImage(sp, x - sp.lw / 2, y - px * 1.1, sp.lw, sp.lh);
}
function outlined(s, x, y, col, font, align = 'left', lw = 5) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.lineWidth = lw;
  ctx.strokeStyle = 'rgba(10,6,30,.8)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = col;
  ctx.fillText(s, x, y);
}
function drawHUD() {
  if (G.mode === 'arena') {
    if (G.sub === 'menu') return;
    const adv = G.sub === 'adv';
    if (adv)
      for (let i = 0; i < G.maxHearts; i++) {
        ctx.save();
        ctx.translate(46 + i * 40, 46);
        ctx.fillStyle = i < G.hearts ? '#ff5f8f' : 'rgba(255,255,255,.15)';
        heartPath(ctx, 44);
        ctx.fill();
        if (i < G.hearts) {
          ctx.fillStyle = 'rgba(255,255,255,.45)';
          ctx.beginPath();
          ctx.arc(-6, -6, 3.5, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
    if (adv && (G.healCd || 0) > G.time)
      outlined(
        '♥ soin dans ' + Math.ceil(G.healCd - G.time) + ' s',
        30 + G.maxHearts * 40,
        52,
        '#ffb3c8',
        '800 15px Nunito, sans-serif',
        'left',
        3
      );
    drawStarBtn();
    const lines = adv
      ? [
          G.level.name,
          'Vague ' + G.advWave + ' / ' + G.level.waves.length,
          'Monstres vaincus : ' + G.score,
        ]
      : ['Entraînement', 'Objets cassés : ' + G.broken];
    const y0 = adv ? 100 : 50;
    lines.forEach((s, i) =>
      outlined(s, 26, y0 + i * 30, i ? '#e8dcff' : '#f6c453', '800 24px Nunito, sans-serif')
    );
    if (WZ[0].haste > 0)
      outlined(
        'Plus vite ! ' + WZ[0].haste.toFixed(1) + ' s',
        26,
        y0 + lines.length * 30,
        '#ff8a8a',
        '800 22px Nunito, sans-serif'
      );
    ctx.save();
    ctx.translate(W - 190, 84);
    ctx.fillStyle = 'rgba(10,6,30,.5)';
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, TAU);
    ctx.fill();
    drawCircle(
      ctx,
      58 / (1 + 0.12 * Math.max(0, circS(WZ[0]))),
      circL(WZ[0]),
      circS(WZ[0]),
      G.time,
      1,
      false,
      WZ[0].dark,
      G.synFlash || 0
    );
    if (cxOn(WZ[0])) drawCodexRing(ctx, 58, G.time, cxGates(WZ[0]) + 4);
    ctx.restore();
    if (adv && G.nextT > 0 && !G.waveActive && !G.over)
      outlined(
        'Prochaine vague dans ' + Math.ceil(G.nextT) + ' s',
        W / 2,
        H / 2 - 150,
        '#fff',
        '900 34px Nunito, sans-serif',
        'center',
        6
      );
    if (adv && G.tipT > 0 && G.tip) {
      const a = Math.min(1, G.tipT, (9 - G.tipT) * 3);
      ctx.globalAlpha = a;
      ctx.font = '800 24px Nunito, sans-serif';
      const words = G.tip.split(' '),
        rows = [];
      let cur = '';
      for (const w of words) {
        const t = cur ? cur + ' ' + w : w;
        if (ctx.measureText(t).width > 760 && cur) {
          rows.push(cur);
          cur = w;
        } else cur = t;
      }
      rows.push(cur);
      const bh = 24 + rows.length * 32,
        by = H - bh - 26;
      ctx.fillStyle = 'rgba(42,26,8,.88)';
      rrect(ctx, W / 2 - 410, by, 820, bh, 16);
      ctx.fill();
      ctx.strokeStyle = '#f6c453';
      ctx.lineWidth = 3;
      ctx.stroke();
      rows.forEach((r, i) =>
        outlined(r, W / 2, by + 40 + i * 32, '#ffe7a8', '800 24px Nunito, sans-serif', 'center', 4)
      );
      ctx.globalAlpha = 1;
    }
  } else {
    WZ.forEach((w, i) => {
      const e = w.ent;
      if (!e) return;
      const L = i === 0,
        bw = 440,
        bx = L ? 30 : W - 30 - bw,
        ratio = Math.max(0, e.hp / e.max);
      outlined(
        w.name + (w.dark ? ' · mage noir' : ''),
        L ? 30 : W - 30,
        44,
        w.dark ? '#d9a6ff' : '#fff',
        '900 28px Nunito, sans-serif',
        L ? 'left' : 'right'
      );
      ctx.fillStyle = 'rgba(10,6,30,.7)';
      rrect(ctx, bx, 58, bw, 24, 12);
      ctx.fill();
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, w.dark ? '#5a1a9a' : shade(w.robe, -0.2));
      g.addColorStop(1, w.dark ? '#b04dff' : shade(w.robe, 0.25));
      ctx.fillStyle = g;
      const fw = bw * ratio;
      if (fw > 2) {
        rrect(ctx, L ? bx : bx + bw - fw, 58, fw, 24, 12);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.lineWidth = 2;
      rrect(ctx, bx, 58, bw, 24, 12);
      ctx.stroke();
      outlined(
        Math.ceil(e.hp) + ' / ' + e.max,
        L ? bx + 12 : bx + bw - 12,
        77,
        '#fff',
        '800 17px Nunito, sans-serif',
        L ? 'left' : 'right',
        3
      );
      ctx.save();
      ctx.translate(L ? 84 : W - 84, 150);
      ctx.fillStyle = 'rgba(10,6,30,.5)';
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, TAU);
      ctx.fill();
      drawCircle(
        ctx,
        44 / (1 + 0.12 * Math.max(0, circS(w))),
        circL(w),
        circS(w),
        G.time,
        1,
        false,
        w.dark
      );
      ctx.restore();
      if (w.haste > 0)
        outlined(
          'Plus vite !',
          L ? 150 : W - 150,
          160,
          '#ff8a8a',
          '800 20px Nunito, sans-serif',
          L ? 'left' : 'right'
        );
    });
    outlined('DUEL', W / 2, 60, '#f6c453', '900 44px "Cinzel Decorative", serif', 'center', 7);
    outlined(
      DUEL_MAPS[G.duelMap % DUEL_MAPS.length].n + (G.budget ? ' · magie ' + G.budget : ''),
      W / 2,
      92,
      '#e8dcff',
      '800 20px Nunito, sans-serif',
      'center',
      4
    );
    if (G.duel.state === 'idle')
      outlined(
        'Préparez vos cercles, puis appuyez sur « Lancer le duel »',
        W / 2,
        H / 2 - 150,
        '#fff',
        '800 30px Nunito, sans-serif',
        'center',
        6
      );
  }
}
function render() {
  const sk = OPT.shake ? G.shake : 0;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (sk > 0) ctx.translate(rnd(-sk, sk) * 0.6, rnd(-sk, sk) * 0.6);
  const cine = !!(G.sq && G.sq.scene);
  if (cine !== G.cineOn) {
    G.cineOn = cine;
    document.body.classList.toggle('cine', cine);
  }
  if (cine) {
    drawSQScene();
    ctx.restore();
    return;
  }
  const tw = (THEMES[G.theme] || THEMES.night).stars;
  if (tw)
    for (const s of TW) {
      ctx.globalAlpha = (0.25 + 0.75 * Math.abs(Math.sin(G.time * s.v + s.p))) * tw;
      ctx.fillStyle = '#fff';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
  ctx.globalAlpha = 1;
  for (const e of G.enemies)
    if (e.kind === 'seraph') {
      drawEnemy(e);
      serMergeFx(e);
      seraphFusedFx(e);
      /* its lower half sinks into the clouds: a haze between the colossus and the arena */ const hz =
        ctx.createLinearGradient(0, 430, 0, GROUND);
      hz.addColorStop(0, 'rgba(255,244,222,0)');
      hz.addColorStop(0.7, 'rgba(255,240,215,.55)');
      hz.addColorStop(1, 'rgba(255,236,205,.8)');
      ctx.fillStyle = hz;
      ctx.fillRect(0, 430, W, GROUND - 430);
    }
  drawDecals();
  for (const z of G.zones) if (!FRONTZ.has(z.t)) drawZone(z);
  for (const pl of G.plants) drawPlant(pl);
  drawPlat();
  const active = G.mode === 'duel' ? WZ : [WZ[0]];
  for (const w of active) {
    ctx.save();
    ctx.translate(w.x, GROUND + 4);
    ctx.scale(1, 0.22);
    drawCircle(
      ctx,
      72,
      circL(w),
      circS(w),
      G.time,
      G.cast.some(c => c.w === w) ? 0.9 : 0.4,
      false,
      w.dark
    );
    if (cxOn(w)) drawCodexRing(ctx, 72, G.time, cxGates(w) + 4, 0.8);
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  for (const p of G.projs) {
    const h = GROUND - p.y;
    if (h < 0 || h > 500) continue;
    const k = 1 - h / 500;
    ctx.globalAlpha = k;
    ctx.beginPath();
    ctx.ellipse(p.x, GROUND + 3, p.r * (1.4 - k * 0.4) + 4, 4 + p.r * 0.15, 0, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const q of G.props) drawProp(q);
  drawWands();
  for (const c of G.pickups) {
    if (c.l < 2 && Math.floor(c.l * 8) % 2) continue;
    if (c.chest) {
      ctx.save();
      ctx.translate(c.x, c.y + 10);
      ctx.fillStyle = '#8a5a2b';
      rrect(ctx, -36, -40, 72, 40, 6);
      ctx.fill();
      ctx.fillStyle = '#6b4220';
      rrect(ctx, -38, -58, 76, 22, 10);
      ctx.fill();
      ctx.fillStyle = '#ffc93c';
      ctx.fillRect(-38, -40, 76, 5);
      ctx.fillRect(-5, -50, 10, 20);
      ctx.shadowColor = '#ffd76e';
      ctx.shadowBlur = glowOn() ? 20 : 0;
      ctx.fillRect(-36, -38, 72, 2);
      ctx.restore();
      if (Math.random() < 0.3)
        part('star', c.x + rnd(-40, 40), c.y - 30, 0, -30, 0.5, 6, '#fff2a8');
      continue;
    }
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(Math.abs(Math.cos(c.t * 4)) * 0.8 + 0.2, 1);
    ctx.fillStyle = c.cursed ? '#9dff3c' : '#ffc93c';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = c.cursed ? '#2a4a08' : '#b67f10';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = c.cursed ? '#2a0f40' : '#fff3b0';
    ctx.fillRect(-1.5, -5, 3, 10);
    ctx.restore();
    if (c.cursed && c.ground && Math.random() < 0.3)
      part('spark', c.x, c.y - 8, rnd(-30, 30), rnd(-60, -20), 0.3, 3, '#b8ff3c');
  }
  drawDevDeath();
  for (const e of G.enemies) if (e.kind !== 'seraph') drawEnemy(e);
  for (const m of G.minions) drawMinion(m);
  if (G.mode === 'arena') {
    const lie = (G.sq && G.sq.lie) || 0;
    if (lie) {
      ctx.save();
      ctx.translate(WZ[0].x, GROUND);
      ctx.rotate((-lie * Math.PI) / 2);
      ctx.translate(-WZ[0].x, -GROUND + lie * 20);
    }
    drawWizard(WZ[0], GROUND, null);
    if (lie) ctx.restore();
  }
  for (const e of G.enemies) if (e.kind === 'seraph') seraphFx(e);
  for (const z of G.zones) if (FRONTZ.has(z.t)) drawZone(z);
  drawHelixRungs();
  crowdTick();
  for (const p of G.projs)
    if (CROWD.on) drawProjFast(p);
    else drawProj(p);
  drawCodexBalls();
  drawEProjs();
  drawParticles();
  drawQTE();
  drawSQ();
  drawBossCard();
  drawLights();
  for (const b of G.bolts)
    if (b.sky) {
      const a = Math.min(1, (b.l / b.ml) * 1.6) * (Math.random() < 0.25 ? 0.55 : 1);
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const path = pts => {
        ctx.beginPath();
        pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      };
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = b.dk ? 'rgba(170,90,255,.35)' : 'rgba(140,170,255,.35)';
      ctx.lineWidth = 34;
      path(b.pts);
      ctx.stroke();
      ctx.strokeStyle = b.dk ? '#c27bff' : '#fff07a';
      ctx.lineWidth = 12;
      path(b.pts);
      ctx.stroke();
      ctx.lineWidth = 4;
      for (const p of b.br) {
        path(p);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      path(b.pts);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      for (const p of b.br) {
        path(p);
        ctx.stroke();
      }
      const e = b.pts[b.pts.length - 1],
        gr = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 120);
      gr.addColorStop(0, 'rgba(255,255,230,.9)');
      gr.addColorStop(1, 'rgba(255,255,200,0)');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(e[0], e[1], 120, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  for (const b of G.bolts)
    if (!b.sky) {
      ctx.strokeStyle = b.dk ? '#e6c8ff' : '#fffbd0';
      ctx.shadowColor = b.dk ? '#b04dff' : '#fff59a';
      ctx.shadowBlur = glowOn() ? 14 : 0;
      ctx.lineWidth = 3;
      ctx.globalAlpha = Math.min(1, b.l * 5);
      ctx.beginPath();
      b.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.stroke();
      ctx.shadowBlur = glowOn() ? 0 : 0;
      ctx.globalAlpha = 1;
    }
  for (const c of G.cast) {
    const sc = easeBack(c.t / 0.15),
      al = 1 - Math.max(0, (c.t - 0.2) / 0.3);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.a);
    ctx.scale(0.38, 1);
    drawCircle(
      ctx,
      42 * sc,
      circL(c.w),
      circS(c.w),
      G.time * 3,
      al,
      true,
      c.w.dark,
      (c.hl || 0) * (1 - c.t / 0.5)
    );
    ctx.restore();
  }
  for (const t of G.texts) {
    const age = 1.1 - t.l,
      k = age < 0.14 ? 1 + (1 - age / 0.14) * 0.7 : 1;
    ctx.globalAlpha = Math.min(1, t.l * 2);
    ctx.save();
    ctx.translate(t.x, t.y);
    ctx.scale(k, k);
    outlined(t.s, 0, 0, t.c, `900 ${t.size}px Nunito, sans-serif`, 'center');
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (G.storm > 0) {
    ctx.fillStyle = `rgba(10,8,30,${0.35 * Math.min(1, G.storm)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (G.timeStop > 0) {
    ctx.fillStyle = `rgba(255,215,150,${0.22 * Math.min(1, G.timeStop)})`;
    ctx.fillRect(0, 0, W, H);
  }
  if (G.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, G.flash)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.drawImage(VIG, 0, 0, W, H);
  if (G.mode === 'arena' && WZ[0].hurt > 0) {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65);
    g.addColorStop(0, 'rgba(255,0,40,0)');
    g.addColorStop(1, `rgba(255,0,40,${0.45 * Math.min(1, WZ[0].hurt)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  drawHUD();
  drawComboAndBoss();
  if (G.banner && G.sub !== 'menu') {
    const b = G.banner,
      a = Math.min(1, b.l * 1.5, (3 - b.l) * 4);
    ctx.globalAlpha = Math.max(0, a);
    outlined(b.t, W / 2, 230, '#f6c453', '900 54px "Cinzel Decorative", serif', 'center', 8);
    outlined(b.sub, W / 2, 278, '#fff', '800 30px Nunito, sans-serif', 'center', 6);
    ctx.globalAlpha = 1;
  }
}
