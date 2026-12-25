/* Scribble Wizards — fx.js
   Lights, ground marks, hit-stop, combos and boss health bar. */
/* ---------- fx (lights, decals, combos) ---------- */
const GLOW = new Map();
function glowSprite(col) {
  let c = GLOW.get(col);
  if (c) return c;
  c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d'),
    g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, hexA(col, 0.9));
  g.addColorStop(0.25, hexA(col, 0.45));
  g.addColorStop(1, hexA(col, 0));
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  GLOW.set(col, c);
  return c;
}
function light(x, y, r, col, l = 0.35) {
  if (G.lights.length < 60) G.lights.push({ x, y, r, c: col, l, ml: l });
}
function impactFx(p, x, y, why) {
  const k = p.spec,
    col = spellCol(k),
    big = !p.frag,
    R = p.r * (big ? 4.5 : 2.5);
  light(x, y, R * 2.2, col, big ? 0.4 : 0.22);
  if (big) {
    part('sring', x, y, 0, 0, 0.35, R * 1.4, col);
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * TAU,
        v = rnd(300, 700);
      part('streak', x, y, Math.cos(a) * v, Math.sin(a) * v, 0.25, rnd(4, 7), '#ffffff', {
        a,
        drag: 4,
      });
    }
    if (why === 'ground' && (k.n.flame || k.n.bomb || k.n.gravity || k.n.mountain || k.n.square))
      G.decals.push({
        x,
        r: R * 0.9,
        c: k.n.flame ? 'rgba(20,8,0,.5)' : 'rgba(30,20,10,.38)',
        l: 7,
        ml: 7,
      });
    if ((k.n.mountain || k.n.square || k.n.gravity) && why !== 'air')
      G.hitstop = Math.max(G.hitstop, 0.05);
  }
}
function drawDecals() {
  for (const d of G.decals) {
    ctx.globalAlpha = Math.min(1, (d.l / d.ml) * 2);
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.ellipse(d.x, GROUND + (d.lift || 0) + 6, d.r, d.r * 0.22, 0, 0, TAU);
    ctx.fill();
  } // (lift: a floor of a duel arena)
  ctx.globalAlpha = 1;
}
function drawLights() {
  if (!glowOn()) return;
  ctx.globalCompositeOperation = 'lighter';
  for (const p of G.projs) {
    if (p.dead) continue;
    const s = p.r * 5 + 30;
    ctx.globalAlpha = 0.55;
    ctx.drawImage(glowSprite(p.col || spellCol(p.spec)), p.x - s / 2, p.y - s / 2, s, s);
  }
  for (const L of G.lights) {
    const f = L.l / L.ml,
      s = L.r * (1.3 - f * 0.3);
    ctx.globalAlpha = f;
    ctx.drawImage(glowSprite(L.c), L.x - s, L.y - s, s * 2, s * 2);
  }
  for (const z of G.zones)
    if (z.t === 'fire' || z.t === 'firewall') {
      ctx.globalAlpha = 0.35;
      const s = (z.r || 60) * 2.6;
      ctx.drawImage(
        glowSprite(z.dk ? '#9b4dff' : '#ff8a2a'),
        z.x - s / 2,
        GROUND + (z.lift || 0) - s * 0.6,
        s,
        s
      );
    }
  for (const e of G.enemies)
    if (e.burn > 0) {
      ctx.globalAlpha = 0.3;
      const s = e.w * 2.4;
      ctx.drawImage(
        glowSprite(e.curse ? '#b04dff' : '#ff8a2a'),
        e.x - s / 2,
        e.y - e.h / 2 - s / 2,
        s,
        s
      );
    }
  // staff glow of the wizard(s)
  for (const w of G.mode === 'duel' ? WZ : [WZ[0]]) {
    if (G.mode === 'duel' && (!w.ent || w.ent.ko)) continue;
    const { sx, sy } = aimInfo(w),
      col = w.dark ? '#b04dff' : spellCol(compW(w)),
      s = 70 + 30 * Math.sin(G.time * 4) + (w.recoil || 0) * 90;
    ctx.globalAlpha = 0.7;
    ctx.drawImage(glowSprite(col), sx - s / 2, sy - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
function upFx(dt) {
  for (const L of G.lights) L.l -= dt;
  G.lights = G.lights.filter(L => L.l > 0);
  for (const d of G.decals) d.l -= dt;
  G.decals = G.decals.filter(d => d.l > 0);
  if (G.decals.length > 40) G.decals.splice(0, G.decals.length - 40);
  G.comboT = Math.max(0, (G.comboT || 0) - dt);
  if (G.comboT <= 0) G.combo = 0;
  if (G.comboShow) G.comboShow.l -= dt;
  G.synFlash = Math.max(0, (G.synFlash || 0) - dt * 1.5);
  G.letterbox = Math.max(0, (G.letterbox || 0) - dt);
  if (G.tipT > 0) G.tipT -= dt;
  if (G.sub === 'adv' && G.nextT > 0 && !G.waveActive && !G.over && !G.paused) {
    G.nextT -= dt;
    if (G.nextT <= 0) startAdvWave();
    else if (Math.ceil(G.nextT) !== Math.ceil(G.nextT + dt)) updUI();
  }
}
function onKillFx(e) {
  const D = EK[e.kind];
  G.decals.push({ x: e.x, r: Math.max(26, e.w * 0.6), c: hexA(D.col, 0.35), l: 5, ml: 5 });
  light(e.x, e.y - e.h / 2, e.w * 2, D.col, 0.35);
  for (let i = 0; i < 6; i++)
    part(
      'fly',
      e.x + rnd(-15, 15),
      e.y - e.h / 2,
      rnd(-30, 30),
      rnd(-120, -60),
      rnd(0.8, 1.4),
      3,
      '#ffffff'
    );
  G.hitstop = Math.max(G.hitstop, D.boss ? 0.15 : 0.035);
  if (G.mode !== 'arena' || D.dummy) return;
  G.combo = (G.comboT > 0 ? G.combo : 0) + 1;
  G.comboT = 1.6;
  if (G.combo >= 3) {
    G.comboShow = { n: G.combo, l: 1.2 };
    if (G.combo % 5 === 0) {
      sfx('lvl');
      G.flash = Math.max(G.flash, 0.15);
    }
  }
}
function drawComboAndBoss() {
  if (G.comboShow && G.comboShow.l > 0) {
    const c = G.comboShow,
      k = 1 + 0.4 * Math.max(0, (c.l - 1) / 0.2);
    ctx.save();
    ctx.translate(W / 2, 150);
    ctx.scale(k, k);
    ctx.globalAlpha = Math.min(1, c.l * 2);
    outlined(
      'COMBO ×' + c.n + ' !',
      0,
      0,
      c.n >= 10 ? '#ff6fae' : c.n >= 5 ? '#ffb36b' : '#fff07a',
      '900 46px "Cinzel Decorative", serif',
      'center',
      8
    );
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  const b = G.boss;
  if (b && !b.dead) {
    const D = EK[b.kind],
      bw = 760,
      bx = W / 2 - bw / 2,
      y = 40,
      r = Math.max(0, b.hp / b.max);
    const A = b.boss && b.boss.arm;
    if (A && A.hp > 0) {
      const aw = 420,
        ax = W / 2 - aw / 2;
      ctx.fillStyle = 'rgba(10,6,30,.75)';
      rrect(ctx, ax - 3, y + 38, aw + 6, 16, 8);
      ctx.fill();
      ctx.fillStyle = A.weak === 'fire' ? '#9fe3ff' : '#8a6a5a';
      rrect(ctx, ax, y + 41, (aw * A.hp) / A.max, 10, 5);
      ctx.fill();
      outlined(
        A.weak === 'fire' ? 'Armure de glace' : 'Croûte de lave',
        W / 2,
        y + 70,
        A.weak === 'fire' ? '#bff0ff' : '#ffb36b',
        '800 16px Nunito, sans-serif',
        'center',
        4
      );
    }
    outlined(
      bossName(b) + (b.shielded ? '  (protégé)' : ''),
      W / 2,
      y - 6,
      b.shielded ? '#c9a6ff' : hardSkin(b) ? '#ff8a9a' : '#fff',
      '900 30px "Cinzel Decorative", serif',
      'center',
      6
    );
    ctx.fillStyle = 'rgba(10,6,30,.75)';
    rrect(ctx, bx - 4, y + 4, bw + 8, 30, 15);
    ctx.fill();
    b.hpShow = b.hpShow == null ? r : b.hpShow + (r - b.hpShow) * 0.05;
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    if (b.hpShow > r) {
      rrect(ctx, bx, y + 8, bw * b.hpShow, 22, 11);
      ctx.fill();
    }
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#ff3b4a');
    g.addColorStop(1, D.col);
    ctx.fillStyle = g;
    if (r > 0.01) {
      rrect(ctx, bx, y + 8, bw * r, 22, 11);
      ctx.fill();
    }
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    rrect(ctx, bx - 4, y + 4, bw + 8, 30, 15);
    ctx.stroke();
  }
  if (G.letterbox > 0) {
    const h = 70 * Math.min(1, G.letterbox * 2, (2.6 - G.letterbox) * 4 + 0.001);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, h);
    ctx.fillRect(0, H - h, W, h);
  }
}
