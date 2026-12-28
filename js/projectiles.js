/* Scribble Wizards — projectiles.js
   Spell projectiles: movement, collisions, hits, impacts, stacking levels, synergies and zones. */
/* ---------- projectiles ---------- */
function projSpeed(spec, o = {}) {
  let s = (o.speed || 580) * Math.pow(1.5, spec.n.arrow || 0) * (o.spd || 1);
  if (spec.syn.has('ram')) s *= 1.3;
  return o.speed == null ? Math.min(s, 2300) : s;
}
// The wand heats up when you cast too fast. At 100 % it goes « POUF ! »: a cartoon smoke cloud at its tip (drawn by
// the kids gameplay section), soot on the wizard, the old wand tossed away, a cool-down dial until the new one is ready.
// In normal mode the heat is kinder (a shot queued at 100 % may be under it by now) and Petit sorcier has none.
function overheat(w) {
  if (w === WZ[0] && G.mode === 'arena' && (GP.petitOn() || (GP.kindHeat() && (w.heat || 0) < 100)))
    return;
  if (w.broke > 0) {
    if (w === WZ[0]) GP.resume = true;
    return;
  }
  if (w === WZ[0]) G.booms = (G.booms || 0) + 1; // the « Sang-froid » badge is lost
  const { sx, sy, a } = aimInfo(w),
    tx = sx + Math.cos(a) * 62,
    ty = sy + Math.sin(a) * 62;
  w.broke = 2;
  w.surp = 1;
  w.heat = 100;
  w.firing = false;
  if (w === WZ[0]) G.firing = false;
  G.shake = Math.max(G.shake, 7);
  G.hitstop = Math.max(G.hitstop || 0, 0.05);
  G.flash = Math.max(G.flash, 0.08);
  GP.poufSfx();
  burst(tx, ty, '#ffd76e', 12, 260, 'spark', 5);
  // soot on the wizard (singed beard / hat)
  for (let i = 0; i < 8; i++)
    part(
      'smoke',
      w.x + rnd(-26, 26),
      GROUND - rnd(110, 160),
      rnd(-30, 30),
      rnd(-70, -30),
      rnd(0.6, 1.1),
      rnd(10, 18),
      'rgba(45,35,45,.55)'
    );
  // the old wand is tossed (the game's own flying-wand drawing), a fresh one in hand when the dial is full
  G.wands.push({
    x: tx,
    y: ty,
    vx: -w.side * rnd(200, 280),
    vy: -rnd(480, 560),
    rot: a,
    vr: -w.side * rnd(11, 15),
    l: 2.6,
    ground: 0,
    dk: w.dark,
    id: w.wand || 'bois',
  });
  GP.POUFS.push({ x: tx, y: ty, t0: G.time, w, seed: Math.random() * 10 });
  if (GP.POUFS.length > 4) GP.POUFS.shift();
  if (w === WZ[0] && !G.heatTip) {
    G.heatTip = 1;
    later(0.9, () =>
      banner(
        'Pouf ! Baguette trop chaude',
        'Attends qu’elle refroidisse ❄ — quand elle rougit, tire moins vite !'
      )
    );
  }
  if (w === WZ[0]) GP.resume = true; // (firing resumes by itself once the wand is repaired, if the finger is still down)
}
function upWands(dt) {
  for (const w of WZ) {
    if (G.time - (w.heatT || 0) > 0.25) w.heat = Math.max(0, (w.heat || 0) - 30 * dt);
    w.surp = Math.max(0, (w.surp || 0) - dt);
    if (w.broke > 0) {
      const was = w.broke;
      w.broke -= dt;
      if (was > 0.6 && w.broke <= 0.6) {
        sfx('lvl');
      }
      if (w.broke <= 0) {
        w.broke = 0;
        w.heat = 0;
      }
    } else if (
      w.heat > 65 &&
      Math.random() < (dt * w.heat) / 10 &&
      (G.mode === 'duel' ? w.ent && !w.ent.ko : w === WZ[0])
    ) {
      const { sx, sy, a } = aimInfo(w);
      part(
        'smoke',
        sx + Math.cos(a) * 62,
        sy + Math.sin(a) * 62,
        rnd(-15, 15),
        rnd(-70, -40),
        0.8,
        rnd(8, 14),
        'rgba(230,230,240,.45)'
      );
    }
  }
  for (const b of G.wands) {
    b.l -= dt;
    if (!b.ground) {
      b.vy += 1500 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      if (b.y > GROUND - 4) {
        b.y = GROUND - 4;
        if (Math.abs(b.vy) > 220) {
          b.vy *= -0.32;
          b.vx *= 0.5;
          b.vr *= 0.5;
          sfx('thud');
        } else {
          b.ground = 1;
          b.rot = Math.round(b.rot / Math.PI) * Math.PI;
        }
      }
    }
    if (b.l > 3 && Math.random() < dt * 10)
      part(
        'smoke',
        b.x + Math.cos(b.rot) * 30,
        b.y + Math.sin(b.rot) * 30,
        rnd(-10, 10),
        -50,
        0.7,
        8,
        'rgba(60,50,50,.5)'
      );
  }
  G.wands = G.wands.filter(b => b.l > 0);
}
function drawWands() {
  for (const b of G.wands) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, b.l);
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.translate(-24, 0);
    ctx.filter = 'brightness(.45) saturate(.6)';
    paintWand(ctx, b.id || 'bois', '#3a3a40', 0, false);
    ctx.filter = 'none';
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = `rgba(255,120,40,${0.4 + 0.4 * Math.sin(G.time * 20)})`;
    ctx.beginPath();
    ctx.arc(38, 0, 5, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}
function drawHeat(w, x, g) {
  const h = w.heat || 0;
  if (h < 4 && !(w.broke > 0)) return;
  const bw = 78,
    y = g - 200;
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,30,.6)';
  rrect(ctx, x - bw / 2 - 4, y - 6, bw + 8, 12, 6);
  ctx.fill();
  if (w.broke > 0) {
    const k = 1 - w.broke / 2;
    ctx.fillStyle = '#9fe3ff';
    rrect(ctx, x - bw / 2, y - 3, bw * k, 6, 3);
    ctx.fill();
  } else {
    const gr = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    gr.addColorStop(0, '#62c8ff');
    gr.addColorStop(0.55, '#ffd76e');
    gr.addColorStop(1, '#ff3b2a');
    ctx.fillStyle = gr;
    rrect(ctx, x - bw / 2, y - 3, bw * Math.min(1, h / 100), 6, 3);
    ctx.fill();
    if (h > 75 && Math.floor(G.time * 8) % 2) {
      ctx.strokeStyle = '#ff3b2a';
      ctx.lineWidth = 2;
      rrect(ctx, x - bw / 2 - 4, y - 6, bw + 8, 12, 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = w.broke > 0 ? '#9fe3ff' : h > 75 ? '#ff6a4a' : '#ffd76e';
  ctx.beginPath();
  ctx.moveTo(x - bw / 2 - 14, y + 5);
  ctx.quadraticCurveTo(x - bw / 2 - 20, y - 2, x - bw / 2 - 14, y - 9);
  ctx.quadraticCurveTo(x - bw / 2 - 12, y - 3, x - bw / 2 - 8, y - 6);
  ctx.quadraticCurveTo(x - bw / 2 - 6, y + 2, x - bw / 2 - 14, y + 5);
  ctx.fill();
  ctx.restore();
}
function projGrav(spec) {
  const n = spec.n;
  let g = n.bubble || n.magnet || n.cloud ? 0 : 90;
  if (n.square) g += 650;
  else if (n.coin) g += 520;
  else if (n.fish) g += 300;
  return g + 550 * (spec.n.gravity || 0);
}
function makeProj(spec, x, y, a, o = {}) {
  const c = k => spec.n[k] || 0,
    S = spec.syn,
    dk = spec.dark;
  const spd = projSpeed(spec, o);
  let r = (o.r || 11) * Math.pow(1.65, c('mountain'));
  if (c('square')) r *= Math.pow(1.15, c('square') - 1);
  if (c('fish')) r *= Math.pow(1.25, c('fish') - 1);
  if (o.pellet) r *= 0.62;
  r = Math.min(r, 95);
  const g = o.g != null ? o.g : projGrav(spec);
  let dmg =
    ((o.pellet ? 11 : 20) * (c('square') ? 1 + c('square') : 1) +
      (c('fish') ? 6 * (c('fish') - 1) : 0) +
      (c('coin') ? 4 * (c('coin') - 1) : 0)) *
    Math.pow(1.35, c('mountain')) *
    (o.dm || 1) *
    dmgMul(spec);
  if (dk) dmg *= 0.75;
  let pierce =
    8 * (spec.saw | 0) + (S.has('ram') ? 4 : 0) + (c('ghost') > 1 ? 3 * (c('ghost') - 1) : 0);
  if (dk && c('fish')) pierce += 1;
  let fish = FISH[(Math.random() * FISH.length) | 0];
  if (S.has('sawfish')) fish = SAWFISH;
  else if (dk) fish = PIRANHA;
  else if (c('fish') >= 3) fish = WHALE;
  if (S.has('puffer')) fish = FISH[3];
  if (LV(spec, 'arrow') >= 2) pierce += 2;
  if (fish === WHALE) r = Math.min(r * 1.6, 110);
  if (fish === PIRANHA && c('fish') >= 3) r = Math.min(r * 1.4, 100);
  if (LV(spec, 'arrow') >= 3) pierce = 99;
  // Anguille électrique (synergies): more pierce, and the eel body for a fish ball
  if (S.has('eel')) {
    pierce += SYNX.pierce;
    if (spec.body === 'fish') fish = SYNX.EEL;
  }
  const p = {
    spec,
    owner: o.owner || null,
    x,
    y,
    bx: x,
    by: y,
    vx: Math.cos(a) * spd,
    vy: Math.sin(a) * spd,
    a0: a,
    r,
    g,
    dmg,
    t: 0,
    life: o.life || 7,
    bounces: (o.bounces != null ? o.bounces : 3 * c('cushion')) + ((spec.saw | 0) >= 2 ? 2 : 0),
    pierce,
    boom: (spec.saw | 0) >= 3,
    roll: LV(spec, 'mountain') >= 2,
    hit: new Map(),
    wa: 0,
    fish,
    drop: 0,
    dead: false,
    pellet: !!o.pellet,
    frag: !!o.frag,
    love: S.has('love') && !!o.pellet,
    bodies: [[x, y]],
    sq: 0,
    zoned: false,
    emit: 0,
  };
  if (S.has('eel') && !p.pellet && !p.frag) p.eelT = 0.12; // the eel zaps (not its pellets or pieces)
  return p;
}
const TRI = [
  [0, -1],
  [0.866, 0.5],
  [-0.866, 0.5],
];
function triPt(u) {
  const f0 = u * 3,
    s = Math.floor(f0) % 3,
    f = f0 - Math.floor(f0),
    a = TRI[s],
    b = TRI[(s + 1) % 3];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
function rot(p, da) {
  const c = Math.cos(da),
    s = Math.sin(da),
    vx = p.vx;
  p.vx = vx * c - p.vy * s;
  p.vy = vx * s + p.vy * c;
}
function reflectN(p, nx, ny) {
  const d = p.vx * nx + p.vy * ny;
  if (d < 0) {
    p.vx -= 2 * d * nx;
    p.vy -= 2 * d * ny;
  }
  p.vx *= 0.9;
  p.vy *= 0.9;
}
function circRect(x, y, r, q) {
  const t = propTop(q),
    cx = clamp(x, q.x, q.x + q.w),
    cy = clamp(y, t, q.y + q.h);
  return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
}
const isFoe = (e, own) => !e.dead && !e.ko && !e.charmed && !e.poss && !(own && e.wz === own);
// the nearest enemy shot in front of a homing spell (in a duel: the other wizard's balls); skip = those it has already hit
function nearestShot(x, y, R, own, vx, vy, skip, no) {
  const duel = G.mode === 'duel';
  if (!duel && own !== WZ[0]) return null;
  let b = null,
    bd = R * R;
  for (const s of duel ? G.projs : G.eprojs) {
    if (s.dead || (duel && (!s.owner || s.owner === own || s.frag)) || (skip && skip.has(s)))
      continue;
    const dx = s.x - x,
      dy = s.y - y,
      d = dx * dx + dy * dy;
    if (d < bd && dx * vx + dy * vy >= 0 && !(no && no(s))) {
      bd = d;
      b = s;
    }
  }
  return b;
}
function nearestEnemy(x, y, R, own) {
  let b = null,
    bd = R * R;
  for (const e of G.enemies) {
    if (!isFoe(e, own) || (e.shielded && EK[e.kind] && EK[e.kind].core)) continue;
    const d = (e.x - x) ** 2 + (e.y - e.h / 2 - y) ** 2;
    if (d < bd) {
      bd = d;
      b = e;
    }
  }
  return b;
}

function aimInfo(w) {
  const sx = w.x + 12 * w.side,
    sy = (G.mode === 'duel' && w.ent ? w.ent.y : GROUND) - 72;
  let a;
  if (G.sub === 'menu' && w === WZ[0]) a = w.demoA == null ? -0.2 : w.demoA;
  else if (G.mode === 'arena' && w === WZ[0] && G.level && G.level.center) {
    w.side = G.aim.x < w.x ? -1 : 1;
    a = Math.atan2(G.aim.y - sy, G.aim.x - sx);
  } else if (G.mode === 'arena' && w === WZ[0]) {
    a = Math.atan2(G.aim.y - sy, G.aim.x - sx);
  } else a = w.aim;
  return { sx, sy, a };
}
// the balls of a shot; in a duel, each one gets the duel's balance and the height bonus once (PVP.tune)
function shoot(spec, x, y, a, o) {
  const ps = shoot0(spec, x, y, a, o);
  PVP.tune(ps, o && o.owner, spec);
  return ps;
}
function shoot0(spec, x, y, a, o) {
  const nh = spec.n.heart || 0;
  if (!nh) return [makeProj(spec, x, y, a, o)];
  const n = Math.min(o.pellet ? 2 : 8, 2 ** nh),
    grp = [];
  for (let i = 0; i < n; i++) {
    const p = makeProj(spec, x, y, a, Object.assign({}, o));
    p.r *= 0.8;
    p.dmg *= 0.7;
    p.helix = { phase: (i / n) * TAU, R: p.r * 1.7 + 10, grp, i, n };
    if (i > 0) p.frag = true;
    grp.push(p);
  }
  return grp;
}
// (PVP.tuneFrom: the few balls of a normal circle that shoot() does not make, the small fish)
function fire(w, ang) {
  if (!w.ent || !PVP.on()) return fire0(w, ang);
  const n = G.projs.length,
    r = fire0(w, ang);
  PVP.tuneFrom(n, w);
  return r;
}
function fire0(w, ang) {
  if (w.broke > 0 || G.qte) return;
  if (cxOn(w)) return fireCodex(w, ang); // the Codex circle shoots on its own

  const spec = compW(w),
    { sx, sy, a: a0 } = aimInfo(w),
    a = ang != null ? ang : a0,
    tx = sx + Math.cos(a) * 58,
    ty = sy + Math.sin(a) * 58;
  const synHl = [...spec.syn].filter(id => discovered.has(id) && SYNM[id]);
  G.cast.push({ x: tx, y: ty, t: 0, a, w, hl: synHl.length ? 1 : 0 });
  if (synHl.length && G.sub !== 'menu') {
    if (w === WZ[0]) G.synFlash = 1;
    if (!(w.synTxtT > G.time)) {
      w.synTxtT = G.time + 1.6;
    }
  }
  if (G.lights) light(tx, ty, 90, spec.dark ? '#b04dff' : spellCol(spec), 0.25);
  if (G.sub !== 'menu')
    for (const s of spec.syn)
      if (!discovered.has(s)) {
        discovered.add(s);
        store.set('sw_disc', [...discovered]);
        banner('Synergie découverte !', SYNM[s].n);
        SYNX.found(s);
        sfx('win');
        G.flash = Math.max(G.flash, 0.25);
        for (let i = 0; i < 50; i++)
          part(
            'star',
            rnd(0, W),
            rnd(-40, 0),
            rnd(-60, 60),
            rnd(150, 420),
            2,
            rnd(6, 11),
            ['#fff07a', '#ff6fae', '#62f0dd', '#c39bff'][i % 4],
            { g: 200 }
          );
        renderBook();
        renderReading();
      }
  const nd = spec.n.dots || 0,
    o = { owner: w };
  if (nd) {
    const cnt = Math.min(5 + 3 * (nd - 1), 14),
      spread = 0.45 + 0.1 * nd;
    for (let i = 0; i < cnt; i++)
      G.projs.push(
        ...shoot(
          spec,
          tx,
          ty,
          a + (i / (cnt - 1) - 0.5) * spread + rnd(-0.04, 0.04),
          Object.assign(
            {
              pellet: true,
              spd: rnd(0.85, 1.1),
              bounces: LV(spec, 'dots') >= 2 ? 1 + 3 * (spec.n.cushion || 0) : undefined,
            },
            o
          )
        )
      );
    if (spec.n.fish && LV(spec, 'fish') === 2)
      for (let i = 0; i < cnt; i++)
        for (const d of [-0.06, 0.06])
          G.projs.push(
            makeProj(
              spec,
              tx,
              ty,
              a + (i / (cnt - 1) - 0.5) * spread + d,
              Object.assign({ r: 4, spd: 0.95, frag: true }, o)
            )
          );
  } else {
    const ps = shoot(spec, tx, ty, a, o),
      p = ps[0];
    G.projs.push(...ps);
    if (LV(spec, 'triangle') >= 3)
      for (const d of [-0.22, 0.22]) G.projs.push(...shoot(spec, tx, ty, a + d, o));
    if (spec.n.fish && LV(spec, 'fish') === 2)
      for (const d of [-0.09, 0.09])
        G.projs.push(
          makeProj(spec, tx, ty, a + d, Object.assign({ r: 6, spd: 0.95, frag: true }, o))
        );
  }
  if (nd && LV(spec, 'dots') >= 3)
    later(0.2, () => {
      const cnt = Math.min(5 + 3 * (nd - 1), 14),
        spread = 0.45 + 0.1 * nd,
        { a: aa } = aimInfo(w),
        an = ang != null ? w.aim : aa;
      for (let i = 0; i < cnt; i++)
        G.projs.push(
          ...shoot(
            spec,
            tx,
            ty,
            an + (i / (cnt - 1) - 0.5) * spread + rnd(-0.05, 0.05),
            Object.assign({ pellet: true, spd: rnd(0.85, 1.1) }, o)
          )
        );
      sfx('cast');
    });
  if (spec.n.arrow) sfx('whoosh');
  if (spec.n.shield && w !== WZ[0] && (w.shieldCd || 0) <= 0) {
    const n = spec.n.shield,
      L = LV(spec, 'shield');
    w.shield = L >= 2 || n >= 2 ? 5 : 3;
    w.shieldCd = w.shield + (G.mode === 'duel' ? 4 : 2);
    w.shieldLv = L;
    w.shieldDark = spec.dark;
    w.shieldBounce = spec.syn.has('bouncyshield');
    w.shieldIce = spec.syn.has('igloo');
    sfx('shield');
  }
  w.cd = w.haste > 0 ? 0.15 : 0.3;
  w.recoil = 1;
  if (G.sub !== 'menu') {
    w.heat = (w.heat || 0) + (9 + spellCost(w) * 0.9) * heatMul(w);
    w.heatT = G.time;
    if (w.heat >= 100) later(0, () => overheat(w));
  }
  sfx(spec.dark ? 'dcast' : 'cast');
  burst(tx, ty, spellCol(spec), 14, 220);
}

function trail(p, dt) {
  const k = p.spec,
    c = n => k.n[n] || 0,
    S = k.syn,
    x = p.x,
    y = p.y,
    r = p.r,
    dk = k.dark;
  p.emit += dt;
  if (p.emit < 0.016) return;
  p.emit = 0;
  const col = spellCol(k);
  part(
    'spark',
    x + rnd(-r, r) * 0.5,
    y + rnd(-r, r) * 0.5,
    rnd(-30, 30),
    rnd(-30, 30),
    0.35,
    r * 0.35,
    col,
    { drag: 2 }
  );
  if (dk && Math.random() < 0.5)
    part('smoke', x, y, rnd(-20, 20), rnd(-20, 20), 0.6, r * 0.8, 'rgba(40,10,60,.45)');
  if (c('flame')) {
    for (let i = 0; i < 2; i++)
      part(
        'fire',
        x + rnd(-r, r) * 0.6,
        y + rnd(-r, r) * 0.6,
        -p.vx * 0.05 + rnd(-40, 40),
        -p.vy * 0.05 - rnd(30, 90),
        rnd(0.3, 0.6),
        r * rnd(0.6, 1),
        dk ? 'purple' : S.has('icefire') ? 'blue' : 'orange'
      );
  }
  if (c('snow'))
    part(
      'snow',
      x + rnd(-r, r),
      y + rnd(-r, r),
      rnd(-40, 40),
      rnd(10, 60),
      rnd(0.6, 1.1),
      rnd(3, 6),
      dk ? '#9dffd6' : '#e6fbff',
      { vr: rnd(-4, 4) }
    );
  if (c('arrow')) part('streak', x, y, 0, 0, 0.18, r, col, { a: Math.atan2(p.vy, p.vx) });
  if (c('ghost') && Math.random() < 0.5)
    part(
      'smoke',
      x,
      y,
      rnd(-20, 20),
      rnd(-30, -10),
      0.6,
      r * 0.7,
      dk ? 'rgba(150,255,150,.25)' : 'rgba(220,230,255,.25)'
    );
  if (c('fish') && Math.random() < 0.4)
    part('drop', x, y, rnd(-80, 80), rnd(-120, 0), 1, 3, dk ? '#ff6b6b' : '#7fd6ff', { g: 900 });
  if (c('coin') || c('star'))
    part(
      'star',
      x + rnd(-r, r),
      y + rnd(-r, r),
      0,
      0,
      0.5,
      rnd(4, 8),
      dk
        ? '#b8ff3c'
        : c('star')
          ? ['#fff07a', '#ff6fae', '#62f0dd'][(Math.random() * 3) | 0]
          : '#fff2a8'
    );
  if (S.has('rocket'))
    part('smoke', x, y, rnd(-30, 30), rnd(-30, 30), 0.9, r * 0.8, 'rgba(170,170,190,.35)');
  if (c('bolt') && Math.random() < 0.3)
    part(
      'spark',
      x + rnd(-r, r) * 1.5,
      y + rnd(-r, r) * 1.5,
      0,
      0,
      0.12,
      3,
      dk ? '#c27bff' : '#fff59a'
    );
  if (c('note') && Math.random() < 0.15)
    part('zz', x, y, rnd(-30, 30), rnd(-60, -20), 0.9, 18, '#ff9de2', { ch: '♪' });
  if (c('portal') && Math.random() < 0.5)
    part('spark', x + rnd(-r, r), y + rnd(-r, r), 0, 0, 0.4, 3, '#c27bff');
  if (c('shield') && Math.random() < 0.3)
    part('spark', x, y, rnd(-40, 40), rnd(-40, 40), 0.4, 3, '#9fe3ff');
  if (c('bomb') && Math.random() < 0.6)
    part('spark', x, y - r, rnd(-40, 40), rnd(-80, -20), 0.3, 3, '#ffd36b');
  if (c('cloud') && Math.random() < 0.3)
    part('drop', x, y, rnd(-20, 20), rnd(80, 160), 0.6, 2, '#9fd8ff', { g: 600 });
  if (c('tornado') && Math.random() < 0.3)
    part('smoke', x, y, rnd(-60, 60), rnd(-60, 60), 0.5, r * 0.6, 'rgba(200,235,230,.3)');
  if (c('web') && Math.random() < 0.3)
    part('straw', x, y, 0, 0, 0.5, r * 1.4, 'rgba(255,255,255,.7)', { vr: rnd(-3, 3) });
  if (c('potion') && Math.random() < 0.3)
    part(
      'dot',
      x,
      y,
      rnd(-30, 30),
      rnd(-60, -20),
      0.6,
      3,
      ['#7cf27c', '#ff9de2', '#8fe3ff'][(Math.random() * 3) | 0]
    );
  if (p.helix && p.helix.i === 0 && Math.random() < 0.15)
    part('heart', x, y, rnd(-30, 30), rnd(-60, -20), 0.8, 9, dk ? '#8a1d4a' : '#ff6fae');
  if (c('tree') && !dk) {
    p.drop += 0.016;
    if (p.drop > 0.14) {
      p.drop = 0;
      part('seed', x, y, rnd(-40, 40), rnd(-40, 40), 3, 3, '#8b5a2b', { g: 900 });
    }
  }
}

// a ball's step: it moves, then an Anguille électrique zaps (synergies)
function upProj(p, dt) {
  moveProj(p, dt);
  if (p.eelT != null) SYNX.eelZap(p, dt);
}
function moveProj(p, dt) {
  const k = p.spec,
    c = n => k.n[n] || 0,
    S = k.syn;
  p.t += dt;
  p.sq = Math.max(0, p.sq - dt * 4);
  if (p.latch) {
    chew(p, dt);
    return;
  }
  if (p.vm && cxFrame(p, dt)) {
    if (!p.dead) {
      p.bodies.length = 0;
      p.bodies.push([p.x, p.y]);
      trail(p, dt);
    }
    return;
  }
  if (p.g) p.vy += p.g * dt;
  if (c('zigzag')) {
    p.wa += rnd(-1, 1) * 40 * dt * c('zigzag');
    p.wa *= 0.96;
    p.wa = clamp(p.wa, -5, 5);
    rot(p, p.wa * dt);
  }
  if (c('magnet')) {
    const e = nearestEnemy(p.x, p.y, 900, p.owner),
      s = nearestShot(p.x, p.y, G.mode === 'duel' ? 260 : 520, p.owner, p.vx, p.vy, p.eHit);
    // (the shot when it is closer than the monster, aimed where it is going)
    let tx, ty;
    if (
      s &&
      (!e || Math.hypot(s.x - p.x, s.y - p.y) < Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y))
    ) {
      const l =
        Math.hypot(s.x - p.x, s.y - p.y) / (Math.hypot(p.vx, p.vy) + Math.hypot(s.vx, s.vy) + 1);
      tx = s.x + s.vx * l;
      ty = s.y + s.vy * l;
    } else if (e) {
      tx = e.x;
      ty = e.y - e.h / 2;
    }
    if (tx != null) {
      const want = Math.atan2(ty - p.y, tx - p.x),
        cur = Math.atan2(p.vy, p.vx);
      let d = want - cur;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      rot(p, clamp(d, -1, 1) * 3.5 * c('magnet') * dt);
    }
  }
  if (S.has('egglay')) {
    p.drop += dt;
    if (p.drop > 0.3) {
      p.drop = 0;
      G.projs.push(
        makeProj(
          {
            n: { egg: 1 },
            syn: new Set(['caviar']),
            layers: ['egg'],
            body: 'orb',
            shape: 'egg',
            saw: false,
            dark: k.dark,
          },
          p.x,
          p.y + p.r,
          Math.PI / 2,
          { r: 8, speed: 80, g: 900, life: 4, owner: p.owner }
        )
      );
    }
  }
  if (LV(k, 'zigzag') >= 2 && !p.split && !p.frag && p.t > 0.4) {
    p.split = true;
    const n = LV(k, 'zigzag') >= 3 ? 2 : 1;
    for (let i = 0; i < n; i++)
      G.projs.push(
        makeProj(k, p.x, p.y, Math.atan2(p.vy, p.vx) + rnd(-0.9, 0.9), {
          owner: p.owner,
          frag: true,
          r: p.r * 0.85,
        })
      );
    burst(p.x, p.y, '#ff9de2', 10, 200);
    sfx('pop');
  }
  if (p.boom && p.t > 0.75 && p.owner) {
    if (!p.back) {
      p.back = true;
      p.hit.clear();
      p.pierce = 99;
      p.g = 0;
    }
    const ow = p.owner,
      dx = ow.x - p.x,
      dy = GROUND - 90 - p.y,
      d = Math.hypot(dx, dy) || 1,
      sp = Math.max(500, Math.hypot(p.vx, p.vy));
    p.vx += ((dx / d) * sp - p.vx) * Math.min(1, 4 * dt);
    p.vy += ((dy / d) * sp - p.vy) * Math.min(1, 4 * dt);
    if (d < 60) {
      p.dead = true;
      sfx('click');
      return;
    }
  }
  if (p.rolling) {
    p.vy = 0;
    p.by = GROUND - p.r;
    p.sq = 0;
    if (Math.random() < 0.4)
      part(
        'smoke',
        p.x,
        GROUND - 4,
        rnd(-40, 40),
        rnd(-40, -10),
        0.6,
        rnd(8, 14),
        'rgba(200,190,170,.5)'
      );
  }
  if (LV(k, 'arrow') >= 3) {
    p.drop += dt;
    if (p.drop > 0.1) {
      p.drop = 0;
      part('sring', p.x, p.y, 0, 0, 0.4, p.r * 3, '#bfe9ff');
    }
  }
  if (p.rolling && LV(k, 'mountain') >= 3) {
    p.peb = (p.peb || 0) + dt;
    if (p.peb > 0.25) {
      p.peb = 0;
      G.projs.push(
        makeProj(
          ROCKSPEC,
          p.x,
          GROUND - p.r * 1.5,
          -Math.PI / 2 - Math.sign(p.vx) * rnd(0.3, 0.9),
          { speed: rnd(300, 450), g: 1300, r: 8, owner: p.owner, frag: true, life: 2.5, dm: 0.6 }
        )
      );
    }
  }
  if (c('portal') && !p.ported && p.t > 0.3) {
    p.ported = true;
    const L = LV(k, 'portal') || 1,
      tg = nearestFoes(p.x, p.y, L >= 3 ? 4 : L >= 2 ? 2 : 1, p.owner);
    if (tg.length) {
      const ks = Object.assign({}, k, { n: Object.assign({}, k.n, { portal: 0 }) });
      G.zones.push({ t: 'pfx', x: p.x, y: p.y, r: 40, l: 0.6, ml: 0.6 });
      tg.forEach(e => {
        const tx = clamp(e.x + rnd(-20, 20), 40, W - 40);
        G.zones.push({ t: 'pfx', x: tx, y: 140, r: 50, l: 0.7, ml: 0.7 });
        const np = makeProj(ks, tx, 150, Math.PI / 2, { owner: p.owner });
        np.r = p.r;
        np.dmg = p.dmg;
        G.projs.push(np);
      });
      p.dead = true;
      sfx('portal');
      return;
    }
  }
  if (c('triangle') && !p.rolling && !p.latch) {
    const T = p.tri || (p.tri = { st: 0, u: 0, ox: 0, oy: 0, run: 0.22 });
    if (T.st === 0) {
      T.run -= dt;
      if (T.run <= 0) {
        T.st = 1;
        T.u = 0;
        const sp = Math.hypot(p.vx, p.vy) || 1;
        T.A = Math.min(70 + 35 * (c('triangle') - 1), 150) * (p.r > 30 ? 1.4 : 1);
        T.dur = (3 * T.A) / Math.max(sp, 500);
        T.vx = p.vx;
        T.vy = p.vy;
        const fx = p.vx / sp,
          fy = p.vy / sp,
          sg = fx < 0 ? -1 : 1;
        T.f = [fx, fy];
        T.n = [fy * sg, -fx * sg];
        part('sring', p.x, p.y, 0, 0, 0.3, 18, '#7cf2c8');
      }
    } else {
      T.u += dt / T.dur;
      p.vx = T.vx;
      p.vy = T.vy;
      const u = Math.min(T.u, 1) * 3,
        sgi = Math.min(2, u | 0),
        f = u - sgi,
        A = T.A,
        V = [
          [0, 0],
          [A, 0],
          [A * 0.5, A * 0.87],
          [0, 0],
        ],
        a = V[sgi],
        b = V[sgi + 1],
        lx = a[0] + (b[0] - a[0]) * f,
        ly = a[1] + (b[1] - a[1]) * f;
      T.ox = T.f[0] * lx + T.n[0] * ly;
      T.oy = T.f[1] * lx + T.n[1] * ly;
      if (T.u >= 1) {
        T.st = 0;
        T.run = 0.3;
        T.ox = T.oy = 0;
      }
      if (Math.random() < 0.5) part('spark', p.x, p.y, 0, 0, 0.5, 3, '#7cf2c8');
    }
  }
  if (!(p.tri && p.tri.st === 1)) {
    p.bx += p.vx * dt;
    p.by += p.vy * dt;
  }
  let ox = 0,
    oy = 0;
  if (p.tri) {
    const T = p.tri;
    ox = T.ox;
    oy = T.oy;
  }
  if (p.helix) {
    const sp = Math.hypot(p.vx, p.vy) || 1,
      fx = p.vx / sp,
      fy = p.vy / sp,
      h = p.helix;
    if (h.n > 2) {
      const ph = p.t * 7 * (p.vx < 0 ? -1 : 1) + h.phase,
        R = h.R * 1.35;
      ox += (Math.cos(ph) * fx - Math.sin(ph) * fy) * R;
      oy += (Math.cos(ph) * fy + Math.sin(ph) * fx) * R;
      p.depth = 0;
    } else {
      const ph = p.t * 8 + h.phase,
        sn = Math.sin(ph);
      ox += -fy * sn * h.R;
      oy += fx * sn * h.R;
      p.depth = Math.cos(ph);
    }
  }
  p.x = p.bx + ox;
  p.y = p.by + oy;
  p.bodies.length = 0;
  p.bodies.push([p.x, p.y]);
  trail(p, dt);
  for (const b of p.bodies) {
    if (collide(p, b)) break;
    if (p.dead) return;
  }
  if (p.dead) return;
  if (p.t > p.life) end(p, p.x, p.y, 'air');
  if (p.x > W + 60 || p.x < -60 || p.y > H + 200 || p.y < -900) {
    if (!p.dead)
      end(p, clamp(p.x, 10, W - 10), clamp(p.y, 40, GROUND), p.y >= GROUND - 5 ? 'ground' : 'air');
    p.dead = true;
  }
}

function collide(p, b) {
  const x = b[0],
    y = b[1],
    r = p.r,
    k = p.spec,
    S = k.syn,
    ghost = (k.n.ghost || 0) > 0;
  if (!p.rolling && y + r >= GROUND && p.vy > -60) {
    p.by -= y + r - GROUND;
    if (p.vm) {
      const f = cxReflex(p, 'ground', null);
      if (f && cxGround(p, f, x)) return true;
    }
    if (p.roll) {
      p.rolling = true;
      p.vy = 0;
      p.g = 0;
      p.vx = Math.sign(p.vx || 1) * Math.max(Math.abs(p.vx), 380);
      p.life = p.t + 2.4;
      p.pierce += 99;
      sfx('rumble');
      return true;
    }
    if (p.bounces > 0 && !(S.has('tramp') && !p.frag)) {
      p.bounces--;
      p.vy = -Math.abs(p.vy) * 0.82 - 140;
      p.vx *= 0.95;
      bounceFx(p, x, GROUND);
      return true;
    }
    end(p, x, GROUND, 'ground');
    return true;
  }
  for (const q of G.props) {
    if (q.dead || !circRect(x, y, r, q)) continue;
    if (q.kind === 'tramp') {
      if (p.vy > 0) {
        p.vy = -clamp(Math.abs(p.vy) * 0.6 + 380, 480, 760);
        p.by = Math.min(p.by, q.y - r - 1);
        if (Math.abs(p.vx) < 120) p.vx = Math.sign(p.vx || (p.owner && p.owner.side) || 1) * 220;
        sfx('boing');
      }
      continue;
    }
    if (q.own && q.own === p.owner) continue;
    if (p.vm && !p.hit.has(q)) {
      const f = cxReflex(p, 'prop', null);
      if (f) {
        p.hit.set(q, 1);
        if (f !== 'pass') hitProp(q, p.dmg, p, x, y);
        if (f === 'pierce' || f === 'pass') continue;
        if (f === 'bounce') {
          const t = propTop(q),
            cx = clamp(x, q.x, q.x + q.w),
            cy = clamp(y, t, q.y + q.h);
          let nx = x - cx,
            ny = y - cy,
            d = Math.hypot(nx, ny);
          if (d < 0.01) {
            nx = -Math.sign(p.vx || 1);
            ny = 0;
            d = 1;
          }
          nx /= d;
          ny /= d;
          reflectN(p, nx, ny);
          p.bx += nx * (r - d + 2);
          p.by += ny * (r - d + 2);
          bounceFx(p, x, y);
          return true;
        }
        if (f === 'stick') {
          p.vm.stuck = { x: p.x, y: p.y };
          return true;
        }
        end(p, x, y, 'prop');
        return true;
      }
    }
    if (ghost || p.pierce >= 99) {
      if (!p.hit.has(q)) {
        p.hit.set(q, 1);
        if (S.has('ghosteater')) {
          hitProp(q, 40, p, x, y);
          sfx('croc');
        } else if (!ghost) hitProp(q, p.dmg, p, x, y);
      }
      continue;
    }
    if (p.hit.has(q)) continue;
    p.hit.set(q, 1);
    hitProp(q, p.dmg * (1 + 0.4 * (k.saw | 0)), p, x, y);
    if (p.pierce > 0) {
      p.pierce--;
      continue;
    }
    if (p.bounces > 0) {
      p.bounces--;
      const t = propTop(q),
        cx = clamp(x, q.x, q.x + q.w),
        cy = clamp(y, t, q.y + q.h);
      let nx = x - cx,
        ny = y - cy,
        d = Math.hypot(nx, ny);
      if (d < 0.01) {
        nx = -Math.sign(p.vx || 1);
        ny = 0;
        d = 1;
      }
      nx /= d;
      ny /= d;
      reflectN(p, nx, ny);
      p.bx += nx * (r - d + 2);
      p.by += ny * (r - d + 2);
      p.hit.delete(q);
      bounceFx(p, x, y);
      return true;
    }
    end(p, x, y, 'prop');
    return true;
  }
  for (const e of G.enemies) {
    if (!isFoe(e, p.owner)) continue;
    const dx = x - e.x,
      dy = y - (e.y - e.h / 2),
      rr = r + e.rad;
    if (dx * dx + dy * dy > rr * rr || p.hit.has(e)) continue;
    if (e.shielded && EK[e.kind].core && !(e.dv && e.dv.mouth > 0.6 && e.dv.inhale > 0)) {
      if (!(e.shT > G.time)) {
        e.shT = G.time + 1.2;
      }
      continue;
    }
    if (
      EK[e.kind] &&
      EK[e.kind].eth &&
      !e._tang &&
      !(
        k.n.ghost ||
        k.n.bolt ||
        k.n.star ||
        k.n.note ||
        k.n.bomb ||
        (k.dark && (k.n.flame || k.n.shield))
      )
    ) {
      // (e._tang: a spectre's short solid moment, kids gameplay)
      p.hit.set(e, 1);
      if (!(e.ethT > G.time)) {
        e.ethT = G.time + 2;
      }
      continue;
    }
    const fx = p.vm ? cxReflex(p, 'enemy', e) : null;
    if (fx === 'pass') {
      p.hit.set(e, 1);
      continue;
    }
    p.hit.set(e, 1);
    hitEnemy(e, p, x, y);
    if (p.vm && e.dead) p.vm.q.push({ ev: 'kill', lui: e });
    if (fx) {
      if (cxFate(p, fx, x, y, e, dx, dy)) return true;
      continue;
    }
    if (k.n.bite && !p.latch && !e.dead && !e.ko) {
      startLatch(p, e, 'e');
      return true;
    }
    if (p.pierce > 0) {
      p.pierce--;
      continue;
    }
    if (p.bounces > 0) {
      p.bounces--;
      const d = Math.hypot(dx, dy) || 1;
      reflectN(p, dx / d, dy / d);
      bounceFx(p, x, y);
      return true;
    }
    end(p, x, y, 'enemy');
    return true;
  }
  return false;
}

function startLatch(p, t, type) {
  p.latch = t;
  p.latchType = type;
  p.lt = 0;
  p.bites = LV(p.spec, 'bite') >= 2 ? 6 : 4;
  const tx = type === 'e' ? t.x : t.x + t.w / 2,
    ty = type === 'e' ? t.y - t.h / 2 : t.y + t.h / 2;
  p.lox = clamp(p.x - tx, -20, 20);
  p.loy = clamp(p.y - ty, -20, 20);
  sfx('croc');
}
function chew(p, dt) {
  DKM.chew(p); // (a dark bite keeps its « bite » tag fresh: the beaten monster stands up)
  const t = p.latch,
    k = p.spec,
    isE = p.latchType === 'e',
    gone = isE ? t.dead || t.ko : t.dead;
  if (gone) return releaseLatch(p);
  const tx = isE ? t.x : t.x + t.w / 2,
    ty = isE ? t.y - t.h / 2 : t.y + t.h / 2;
  p.x = p.bx = tx + p.lox;
  p.y = p.by = ty + p.loy;
  p.bodies.length = 0;
  p.bodies.push([p.x, p.y]);
  p.lt += dt;
  if (p.lt < 0.22) return;
  p.lt = 0;
  p.bites--;
  p.sq = 1;
  const d =
    8 * Math.pow(1.35, k.n.mountain || 0) * (k.dark ? 0.75 : 1) * (LV(k, 'bite') >= 2 ? 1.2 : 1);
  if (isE) {
    dmgEnemy(t, d, t.x);
    if (k.dark) steal(p, d * 0.3, p.x, p.y);
  } else hitProp(t, d * 1.5, null, p.x, p.y);
  sfx('croc');
  for (let i = 0; i < 4; i++)
    part(
      'chunk',
      p.x,
      p.y,
      rnd(-120, 120),
      rnd(-200, -60),
      0.6,
      0,
      isE ? (k.dark ? '#c34dff' : '#ffe08a') : PROPCOL[t.kind],
      { g: 1200, w: 4, h: 4 }
    );
  if (p.bites <= 0) releaseLatch(p);
}
function releaseLatch(p) {
  p.latch = null;
  if (LV(p.spec, 'bite') >= 2 && !p.jumped) {
    p.jumped = true;
    let best = null,
      bd = 380;
    for (const e of G.enemies) {
      if (!isFoe(e, p.owner) || p.hit.has(e)) continue;
      const d = Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y);
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    if (best) {
      const a = Math.atan2(best.y - best.h / 2 - p.y, best.x - p.x);
      p.vx = Math.cos(a) * 650;
      p.vy = Math.sin(a) * 650;
      p.g = 0;
      p.bx = p.x;
      p.by = p.y;
      p.a0 = a;
      return;
    }
  }
  end(p, p.x, p.y, 'enemy');
}
const IMPACT = ['star', 'web', 'potion', 'bomb', 'cloud', 'tornado', 'egg', 'wall', 'gravity'];
function firstImpact(p, x, y) {
  const k = p.spec;
  if (p.impacted || !IMPACT.some(q => k.n[q])) return;
  p.impacted = true;
  end(p, x, y, 'bounce');
  p.dead = false;
  const n2 = Object.assign({}, k.n);
  for (const q of IMPACT) delete n2[q];
  p.spec = Object.assign({}, k, { n: n2, syn: new Set() });
}
function bounceFx(p, x, y) {
  firstImpact(p, x, y);
  const S = p.spec.syn;
  p.sq = 1;
  sfx('boing');
  burst(x, y, '#ffa7c4', 6, 160);
  if (S.has('jackpot')) {
    for (let i = 0; i < 3; i++)
      addCoin(x, y - 10, rnd(-200, 200), rnd(-500, -250), p.spec.dark, p.owner);
    sfx('coin');
  }
  if (S.has('snowball')) {
    p.r = Math.min(p.r * 1.25, 95);
    p.dmg *= 1.2;
    burst(x, y, '#fff', 14, 200, 'snow', 5);
  }
  if (p.spec.n.tree && !p.spec.dark && y >= GROUND - 2) addPlant(x, 'flower');
}
// Healing spells give a heart back as before, but at most one heart every 30 seconds (adventure only).
const HEAL_CD = 30;
function healHeart(x, col) {
  if (G.hearts >= G.maxHearts) return false;
  if ((G.healCd || 0) > G.time) {
    return false;
  }
  G.hearts++;
  G.healCd = G.time + HEAL_CD;
  txt(x, GROUND - 200, '+1 ♥', '#ff6b9a', 30);
  return true;
}
function steal(p, amt, x, y) {
  const w = p.owner;
  if (!w) return;
  for (let i = 0; i < 6; i++)
    part(
      'spark',
      x,
      y,
      (w.x - x) * rnd(1, 1.6),
      (GROUND - 90 - y) * rnd(1, 1.6),
      0.6,
      4,
      '#ff3b6b'
    );
  if (G.mode === 'duel' && w.ent) {
    const h = Math.min(w.ent.max - w.ent.hp, amt * 0.4);
    if (h > 0) {
      w.ent.hp += h;
      txt(w.x, GROUND - 200, '+' + Math.round(h), '#ff6b9a', 24);
    }
  } else {
    G.steal += amt;
    if (G.steal >= 90) {
      G.steal = 0;
      healHeart(w.x);
    }
  }
}

// a ball hits a monster: the hooks of the dark army (tag), of the synergy effects and of the three newer synergies
function hitEnemy(e, p, x, y) {
  DKM.tag(e, p);
  hitEnemy0(e, p, x, y);
  SYNFX2.hit(e, p, x, y);
  SYN3.hit(e, p);
}
function hitEnemy0(e, p, x, y) {
  const k = p.spec,
    S = k.syn,
    c = n => k.n[n] || 0,
    dk = k.dark,
    mage = e.kind === 'mage';
  if (mage && e.wz.shield > 0) {
    const w = e.wz;
    sfx('shield');
    burst(x, y, '#9fe3ff', 14, 260);
    const atk = p.owner && p.owner.ent;
    if (atk && !atk.ko) {
      if (w.shieldLv >= 3) dmgEnemy(atk, p.dmg * 0.5, atk.x);
      else if (w.shieldDark) dmgEnemy(atk, p.dmg * 0.2, atk.x);
      if (w.shieldIce) atk.freeze = Math.max(atk.freeze || 0, 0.8);
    }
    return;
  }
  const ED = EK[e.kind];
  if (e.block > 0 && !mage && Math.sign(p.vx) === -(e.dir || -1) && !k.n.ghost) {
    e.block--;
    e.swing = 1;
    sfx('shield');
    burst(e.x - e.w / 2, e.y - e.h / 2, '#dfe4ee', 14, 260);
    if (!e.block) chips(e.x - 20, e.y - 40, '#9aa0b0', 14, true);
    return;
  }
  if (p.love) {
    if (mage) charm(e);
    else if (e.hp - p.dmg <= e.max * 0.6) {
      charm(e);
      return;
    }
  }
  let d = p.dmg;
  if (ED && ED.armor && !(k.n.square || k.n.arrow || k.n.bolt || k.n.mountain || k.n.bite)) {
    d *= 0.35;
    if (Math.random() < 0.5) {
      burst(x, y, '#ffffff', 6, 200);
    }
  }
  if (k.saw) {
    d *= 1.3;
    burst(x, y, '#ffe9a8', 10, 320);
  }
  dmgEnemy(e, d, x);
  // egg fragments: half damage, and their effects only land half of the time
  if (p.eggFrag && Math.random() < 0.5) return;
  if (S.has('net')) SYNX.netHit(e, p); // Lance-filet (synergies)
  if (dk && c('heart')) steal(p, d * 0.25, x, y);
  if (k.shape === 'hail') e.stun = Math.max(e.stun || 0, 0.3);
  if (dk && c('ghost') && !p.summoned) {
    p.summoned = true;
    summon('ghost', x, y, p.owner);
  }
  if (!mage && !heavy(e) && !EK[e.kind].fly) {
    e.vx +=
      Math.sign(p.vx || 1) *
      120 *
      (c('square') ? 1.5 + c('square') : 1) *
      (S.has('ram') ? 3 : 1) *
      Math.pow(1.3, c('mountain'));
  }
  if (c('flame')) {
    addBurn(e, c('flame'), dk, S.has('icefire'));
  }
  if (c('snow')) {
    const cap = mage ? 4 : 8,
      was = e.freeze > 0 ? e.freeze : 0;
    e.freeze = Math.min(cap, was + 1.4 + c('snow') * 0.6);
    if (was > 0)
      txt(e.x, e.y - e.h - 36, 'Gel +' + (e.freeze - was).toFixed(1) + ' s', '#bff0ff', 20);
    e.brittle = dk;
    sfx('freeze');
    burst(x, y, dk ? '#9dffd6' : '#dff8ff', 10, 200, 'snow', 5);
  }
  if (c('bubble') && !heavy(e)) {
    e.bubble = Math.min(mage ? 4 : 9, (e.bubble > 0 ? e.bubble : 0) + 2 + c('bubble'));
    e.air = false;
    sfx('pop');
    if (dk) {
      e.pois = Math.max(e.pois || 0, e.bubble);
      e.greenBubble = true;
    } else e.greenBubble = false;
  }
  if (c('hourglass') && !p.zoned) {
    p.zoned = true;
    G.zones.push({
      t: 'slow',
      x,
      y,
      r: 150 * (1 + 0.35 * (c('hourglass') - 1)),
      l: 5,
      ml: 5,
      own: p.owner,
      pow: c('hourglass'),
      dark: dk,
    });
  }
  if (c('bolt')) chain(e, c('bolt') + (dk ? 1 : 0), p.owner, dk, 14 + 6 * (c('bolt') - 1));
  const lv = n => LV(k, n);
  if (c('note') && !e.dead && !e.ko) {
    {
      dance(e, mage ? 1.2 : 2);
      sfx('note');
      if (dk) {
        e.pois = Math.max(e.pois || 0, mage ? 1.2 : 2);
      }
      if (S.has('serenade') && !mage) {
        e.moonwalk = 3;
        e.stun = 0;
      }
      if (lv('note') === 2 || S.has('rock'))
        for (const o of G.enemies)
          if (o !== e && isFoe(o, p.owner) && Math.hypot(o.x - e.x, o.y - e.y) < 190) {
            dance(o, o.kind === 'mage' ? 1 : 2);
            if (S.has('rock') && boltReady(o)) {
              boltMark(o);
              G.bolts.push({ pts: jag(e.x, e.y - e.h / 2, o.x, o.y - o.h / 2), l: 0.3 });
              dmgEnemy(o, 12, o.x);
            }
          }
      if (lv('note') >= 3 && !p.concert) {
        p.concert = true;
        for (const o of G.enemies) if (isFoe(o, p.owner)) dance(o, o.kind === 'mage' ? 1.2 : 2.5);
        sfx('fanfare');
      }
      if (S.has('rock')) {
        sfx('zap');
        dmgEnemy(e, 10, e.x);
      }
    }
  }
  if (lv('web') >= 3 && !e.dead && !e.ko && !heavy(e)) {
    e.cocoon = mage ? 1.5 : 4;
    e.stun = Math.max(e.stun || 0, e.cocoon);
    sfx('web');
  }
  if (lv('heart') === 2 && !e.dead) {
    e.stun = Math.max(e.stun || 0, 0.5);
    for (let i = 0; i < 4; i++)
      part('heart', x, y, rnd(-80, 80), rnd(-120, -30), 0.8, 9, dk ? '#8a1d4a' : '#ff6fae');
  }
  if (lv('heart') >= 3 && !e.dead && !e.ko && !(e.hug > 0)) {
    e.hug = mage ? 1 : 2;
    e.stun = Math.max(e.stun || 0, e.hug);
  }
  if (lv('bite') >= 3 && !e.dead && !e.ko) {
    if (!mage && !heavy(e)) {
      sfx('gulp');
      dmgEnemy(e, e.hp + 1, e.x, true);
    } else dmgEnemy(e, 40, e.x);
  }
  if (lv('ghost') >= 3 && !e.dead && !e.ko && !p.possDone) {
    p.possDone = true;
    if (mage) e.stun = Math.max(e.stun || 0, 1);
    else if (!heavy(e)) {
      e.poss = 3.5;
      e.burn = 0;
      sfx('evil');
    }
  }
  if (lv('cushion') === 2 && !e.dead) {
    e.stun = Math.max(e.stun || 0, 0.5);
    for (let i = 0; i < 8; i++)
      part('leaf', x, y, rnd(-150, 150), rnd(-200, -50), 1.5, 6, '#ffffff', {
        g: 120,
        vr: rnd(-6, 6),
      });
  }
  if (lv('cushion') >= 3 && !e.dead && !e.ko) {
    e.stun = Math.max(e.stun || 0, mage ? 1.5 : 3);
    e.sleep = e.stun;
    sfx('snore');
  }
  if (lv('bubble') >= 3 && !p.aqua) {
    p.aqua = true;
    for (const o of G.enemies)
      if (isFoe(o, p.owner) && !heavy(o) && Math.hypot(o.x - x, o.y - y) < 170) {
        o.bubble = Math.max(o.bubble || 0, o.kind === 'mage' ? 2.5 : 3);
        o.air = false;
      }
    sfx('pop');
  }
  if (lv('hourglass') >= 3 && !p.stopped) {
    p.stopped = true;
    timeStop(p.owner);
  }
  if (c('fish')) {
    sfx('splash');
    for (let i = 0; i < 10; i++)
      part('drop', x, y, rnd(-200, 200), rnd(-350, -80), 1, rnd(3, 6), dk ? '#ff6b6b' : '#7fd6ff', {
        g: 1000,
      });
  }
  burst(x, y, spellCol(k), 8, 240);
  sfx('hit');
}
function timeStop(own) {
  G.timeStop = 2.5;
  for (const o of G.enemies)
    if (isFoe(o, own)) o.stun = Math.max(o.stun || 0, o.kind === 'mage' ? 1.6 : 2.5);
  sfx('timestop');
}
function haste(w, n = 1) {
  if (!w) return;
  w.haste = Math.min(20, Math.max(w.haste, 0) + 5 * n);
  sfx('evil');
}
function addBurn(e, n, dk, blue, quiet) {
  const was = e.burn > 0 ? e.burnS || 1 : 0;
  if (!was && !quiet) sfx('fireup');
  e.burnS = Math.min(10, was + n);
  e.burn = Math.max(e.burn || 0, 3.2);
  if (dk && !was) e.spread = false;
  e.blue = blue;
  e.curse = dk;
  if (e.burnS > 1 && !quiet)
    txt(e.x, (e.y || GROUND) - (e.h || 60) - 36, 'Feu x' + e.burnS, dk ? '#e0a6ff' : '#ffb36b', 22);
}
function poison(x, y, own, n = 1) {
  G.zones.push({
    t: 'poison',
    x,
    y: Math.min(y, GROUND - 40),
    r: 110 * (1 + 0.35 * (n - 1)),
    l: 4,
    ml: 4,
    own,
    pow: n,
  });
  for (let i = 0; i < 20; i++)
    part(
      'smoke',
      x + rnd(-50, 50),
      y + rnd(-30, 30),
      rnd(-60, 60),
      rnd(-60, 20),
      1.2,
      rnd(16, 28),
      'rgba(120,255,90,.35)',
      { drag: 1.5 }
    );
  sfx('pop');
}
// damage: a monster beaten by dark magic may stand up again for the dark mage (DKM.died)
function dmgEnemy(e, d, x, silent) {
  const alive = !e.dead && !e.ko && e.hp > 0,
    n = G.texts.length;
  dmgEnemy0(e, d, x, silent);
  if (alive && e.hp <= 0) DKM.died(e);
  if (e.kind === 'mage' && !silent && PVP.on()) PVP.numbers(e, n);
} // (PVP: a wizard's damage number beside its body, not on its name)
function dmgEnemy0(e, d, x, silent) {
  if (e.kind === 'mage' && G.duel && G.duel.state === 'end') return;
  if (e.dead || e.ko) return;
  if (e.kind === 'mage' && e.wz.shield > 0) d *= 0.15;
  if (e.shrink > 0) d *= 1.5;
  if (e.kind !== 'mage') d *= weakMul(e);
  if (e.boss && e.boss.arm && e.boss.arm.hp > 0) d = bossArmor(e, d);
  if (e.dv && e.dv.intro > 0) return;
  if (EK[e.kind] && EK[e.kind].guard) {
    d = guardHit(e, EK[e.kind], d);
    if (d <= 0) return;
  }
  const maw = e.dv && e.dv.mouth > 0.6 && e.dv.inhale > 0;
  if (maw) {
    d *= 1.5;
    if (!(e.mawT > G.time)) {
      e.mawT = G.time + 0.6;
    }
  }
  if (e.shielded && !maw) {
    if (!(e.shT > G.time)) {
      e.shT = G.time + 0.8;
    }
    return;
  }
  if (e.kind === 'seraph' && serShield(e)) return;
  if (e.boss && (e.boss.inhale > 0 || e.boss.sing > 0)) d *= 1.5;
  if (e.boss && (e.boss.roll > 0 || e.boss.inhale > 0 || e.boss.sing > 0))
    e.boss.chk = (e.boss.chk || 0) + d;
  if (e.wind > 0) e.windDmg = (e.windDmg || 0) + d;
  if (e.laser > 0) e.lzDmg = (e.lzDmg || 0) + d;
  if (e.freeze > 0 && e.brittle) {
    d *= 1.3;
  }
  e.hp -= d;
  if (e.dv && d > 0) dvHitFx(e, d);
  if (!silent) {
    e.flash = 0.12;
    if (OPT.nums) {
      const bg = d >= 40;
      txt(
        e.x + rnd(-10, 10),
        e.y - e.h - 14,
        String(Math.round(d)),
        bg ? '#ffd76e' : '#fff',
        bg ? 30 : 20
      );
    }
  }
  if (EK[e.kind] && EK[e.kind].dummy) {
    e.lastHit = G.time;
    e.dps.push([G.time, d]);
    if (e.hp <= 1) e.hp = e.max;
    return;
  }
  if (e.kind === 'mage') e.wz.hurt = Math.max(e.wz.hurt, 0.35);
  if (e.kind === 'golem') {
    const st = Math.min(3, Math.floor((1 - Math.max(0, e.hp) / e.max) * 4));
    if (st > e.stage) {
      e.stage = st;
      chips(e.x + (st === 1 ? -50 : st === 2 ? 50 : 0), e.y - 110, '#8a8f9c', 14, true);
      G.shake = 10;
      sfx('break');
    }
  }
  if (e.hp <= 0) {
    if (e.kind === 'seraph') {
      e.hp = 1;
      if (!e.boss.fused) {
        if (e.boss.esDone) serFall(e);
        else e.hp = e.max * 0.05;
      } else {
        e.hp = e.max * 0.05;
        if (!e.boss.jq) {
          e.boss.jq = 1;
          serJQStart(e);
        }
      }
    } else kill(e);
  }
}
function kill(e) {
  if (e.kind === 'mage') {
    e.hp = 0;
    e.ko = true;
    e.koT = 0;
    e.burn = 0;
    e.freeze = 0;
    e.bubble = 0;
    e.stun = 0;
    duelEnd(e);
    return;
  }
  e.dead = true;
  G.score++;
  const D = EK[e.kind];
  onKillFx(e);
  if (D.boss) bossDeath(e);
  // (5.0.0: a Devourer eye no longer gives a heart back; the +3 ♥ of « Le Séraphin Dévoré » is a phase change, kept)
  if (D.split)
    for (let i = 0; i < 2; i++) {
      spawnEnemy(D.split);
      const c = G.enemies[G.enemies.length - 1];
      c.x = e.x + (i ? 24 : -24);
      c.y = GROUND - 30;
      c.air = true;
      c.vy = -420;
      c.vx = i ? 160 : -60;
    }
  burst(e.x, e.y - e.h / 2, D.col, 22, 340, 'spark', 6);
  for (let i = 0; i < 8; i++)
    part(
      'smoke',
      e.x + rnd(-20, 20),
      e.y - e.h / 2 + rnd(-20, 20),
      rnd(-60, 60),
      rnd(-80, -10),
      0.8,
      rnd(14, 24),
      'rgba(230,225,255,.5)'
    );
  for (let i = 0; i < 5; i++)
    part('star', e.x, e.y - e.h, rnd(-160, 160), rnd(-260, -80), 0.9, 9, '#fff07a', { g: 600 });
  if (e.kind === 'golem') chips(e.x, e.y - 70, '#8a8f9c', 30, true);
  if (e.kind === 'goblin' && Math.random() < 0.35) addCoin(e.x, e.y - 40, rnd(-80, 80), -300);
  sfx('pop');
}
function charm(e) {
  if (e.kind === 'mage') {
    e.loveT = 2.5;
    for (let i = 0; i < 8; i++)
      part('heart', e.x, e.y - e.h / 2, rnd(-120, 120), rnd(-200, -60), 1, 12, '#ff6fae');
    sfx('pop');
    return;
  }
  if (e.charmed || (e.kind === 'golem' && e.hp > e.max * 0.5)) {
    if (e.kind === 'golem') dmgEnemy(e, 15, e.x);
    return;
  }
  e.charmed = true;
  e.poss = 0;
  e.burn = 0;
  e.freeze = 0;
  e.bubble = 0;
  txt(e.x, e.y - e.h - 10, '♥', '#ff6fae', 40);
  for (let i = 0; i < 8; i++)
    part('heart', e.x, e.y - e.h / 2, rnd(-120, 120), rnd(-200, -60), 1, 12, '#ff6fae');
  sfx('pop');
}
// v4.4 (1 s since 4.7.1): a monster can be struck by lightning once every second (a boss 3 times), however many balls are flying:
// there are never more bolts than monsters, and the damage of each bolt stays the same
function boltReady(e) {
  const D = EK[e.kind] || {},
    n = D.boss || D.part ? 3 : 1,
    a = e.boltT || (e.boltT = []);
  while (a.length && a[0] <= G.time - 1) a.shift();
  return a.length < n;
} // a monster takes at most 1 lightning bolt per second (3 for a boss)
function boltMark(e) {
  (e.boltT || (e.boltT = [])).push(G.time);
}
function chain(e0, n, own, dk, bd0 = 14) {
  let cur = e0,
    hit = 0;
  const done = new Set([e0]);
  for (let i = 0; i < 2 + n; i++) {
    let best = null,
      bd = 280 * 280;
    for (const e of G.enemies) {
      if (done.has(e) || !isFoe(e, own) || !boltReady(e)) continue;
      const d = (e.x - cur.x) ** 2 + (e.y - cur.y) ** 2;
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    if (!best) break;
    const x1 = cur.x,
      y1 = cur.y - cur.h / 2;
    G.bolts.push({ pts: jag(x1, y1, best.x, best.y - best.h / 2), l: 0.3, dk });
    done.add(best);
    boltMark(best);
    dmgEnemy(best, bd0, best.x);
    best.stun = Math.max(best.stun || 0, 0.6);
    cur = best;
    hit++;
  }
  if (hit) sfx('zap');
}
function jag(x1, y1, x2, y2) {
  const pts = [[x1, y1]],
    n = 8;
  for (let i = 1; i < n; i++) {
    const f = i / n;
    pts.push([x1 + (x2 - x1) * f + rnd(-14, 14), y1 + (y2 - y1) * f + rnd(-14, 14)]);
  }
  pts.push([x2, y2]);
  return pts;
}
function aoe(x, y, R, d, kb, own, props = true) {
  y = PVP.liftY(y); // (unchanged outside a duel)
  for (const e of G.enemies) {
    if (!isFoe(e, own)) continue;
    const dx = e.x - x,
      dy = e.y - e.h / 2 - y;
    if (Math.hypot(dx, dy) < R + e.rad) {
      dmgEnemy(e, d, e.x);
      if (kb && !heavy(e) && e.kind !== 'mage' && !EK[e.kind].fly) {
        e.air = true;
        e.vy = -kb * 0.8;
        e.vx = (G.mode === 'arena' ? awayFrom(e.x) : Math.sign(dx || 1)) * kb * 0.6;
      }
    }
  }
  if (props)
    for (const q of G.props) {
      if (q.dead || q.kind === 'tramp' || (own && q.own === own)) continue;
      const cx = clamp(x, q.x, q.x + q.w),
        cy = clamp(y, q.y, q.y + q.h);
      if (Math.hypot(cx - x, cy - y) < R) hitProp(q, d * 0.8, null, cx, cy);
    }
}

// a ball ends: endBall, then the hooks of the synergy effects and of the dark army (its creatures, its buffs)
// (in a duel, what a ball leaves near the ground goes to the floor it landed on: PVP.end)
function end(p, x, y, why) {
  return PVP.on() ? PVP.end(p, x, y, why) : endAll(p, x, y, why);
}
function endAll(p, x, y, why) {
  const dk = DKM.goes(p);
  const r = endBall(p, x, y, why);
  SYNFX2.end(p, x, y);
  if (dk) DKM.impact(p, x, y);
  return r;
}
function endBall(p, x, y, why) {
  if (!p.eggFrag) return end0(p, x, y, why);
  // what an egg fragment leaves on the ground is halved too
  const z0 = G.zones.length,
    m0 = G.minions.length;
  end0(p, x, y, why);
  for (let i = z0; i < G.zones.length; i++) {
    const z = G.zones[i];
    z.l *= 0.5;
    if (z.ml) z.ml *= 0.5;
    if (z.pow) z.pow *= 0.5;
    if (z.dmg) z.dmg *= 0.5;
    if (z.r) z.r *= 0.8;
  }
  for (let i = m0; i < G.minions.length; i++) {
    const m = G.minions[i];
    if (m.life) m.life *= 0.5;
  }
}
function end0(p, x, y, why) {
  if (p.dead) return;
  const z0 = G.zones.length;
  if (p.vm && why !== 'bounce') cxBye(p, why);
  p.dead = true;
  const k = p.spec,
    S = k.syn,
    c = n => k.n[n] || 0,
    col = spellCol(k),
    dk = k.dark,
    own = p.owner;
  burst(x, y, col, 10, 220);
  impactFx(p, x, y, why);
  if (c('egg')) {
    const fs = Object.assign({}, k, {
      n: Object.assign({}, k.n, { egg: 0, dots: 0, wall: 0, heart: 0, triangle: 0 }),
      syn: new Set(
        [...S].filter(
          s => !['blackhole', 'egglay', 'caviar', 'pyramid', 'rampart', 'tramp'].includes(s)
        )
      ),
      body: S.has('caviar') ? 'fish' : k.body,
      layers: k.layers.filter(l => l !== 'egg'),
    });
    fs.shape =
      fs.layers.filter(l => ['cushion', 'ghost', 'bite', 'star'].includes(l)).pop() || 'orb';
    const chick = !dk && LV(k, 'egg') >= 2 && !S.has('caviar');
    if (chick) fs.shape = 'chick';
    const n = Math.min(6 + 2 * (c('egg') - 1), 12);
    if (dk)
      for (let i = 0; i < Math.min(c('egg'), 2); i++)
        summon('spider', x + rnd(-50, 50), GROUND, own); // (each one is a family of four)
    for (let i = 0; i < (dk ? Math.ceil(n / 2) : n); i++) {
      let f2 = fs;
      if (LV(k, 'egg') >= 3) {
        const ex = ['flame', 'snow', 'bubble'][(Math.random() * 3) | 0];
        f2 = Object.assign({}, fs, { n: Object.assign({}, fs.n, { [ex]: (fs.n[ex] || 0) + 1 }) });
      }
      const fp = makeProj(f2, x, y - p.r - 8, -Math.PI / 2 + rnd(-1.3, 1.3), {
        r: S.has('caviar') ? 9 : chick ? 8 : 6,
        speed: rnd(320, 560),
        g: 900,
        frag: true,
        life: chick ? 4 : 2.5,
        dm: 0.3,
        owner: own,
        bounces: chick ? 3 : undefined,
      });
      fp.eggFrag = true;
      G.projs.push(fp);
    }
    for (let i = 0; i < 10; i++)
      part(
        'chunk',
        x,
        y,
        rnd(-200, 200),
        rnd(-350, -100),
        1,
        0,
        dk ? (i % 3 ? '#3a2a4a' : '#9dff6a') : i % 3 ? '#fff4dc' : '#ffcf3a',
        { g: 1300, w: rnd(5, 10), h: rnd(4, 8), vr: rnd(-10, 10) }
      );
    sfx('break');
  }
  if (S.has('blackhole'))
    G.zones.push({
      t: 'hole',
      x: pullX(x, Math.min(y, GROUND - 60), 220, own),
      y: Math.min(y, GROUND - 60),
      r: 220,
      l: 3.5,
      ml: 3.5,
      own,
    });
  if (c('star') && !p.frag) {
    const L = LV(k, 'star'),
      n = L >= 2 ? 8 : 5,
      foes = nearestFoes(x, y, n, own),
      col = dk ? '#c39bff' : S.has('starlove') ? '#ff9ad0' : '#fff07a';
    // at most 60 shooting stars on screen: past that, a new star's damage goes to a star already flying (same damage, far less to draw)
    let ns = 0;
    for (const z of G.zones) if (z.t === 'seek') ns++;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.45,
        sd = (9 + 3 * c('star')) * (dk ? 0.75 : 1);
      if (ns >= 60) {
        const o = G.zones.find(z => z.t === 'seek' && z.own === own && z.l > 0.8);
        if (o) {
          o.dmg += sd;
          continue;
        }
      }
      ns++;
      G.zones.push({
        t: 'seek',
        x,
        y,
        vx: Math.cos(a) * 420,
        vy: Math.sin(a) * 420,
        tgt: foes.length ? foes[i % foes.length] : null,
        l: 2.4,
        ml: 2.4,
        r: 12,
        own,
        dk,
        love: S.has('starlove'),
        dmg: (9 + 3 * c('star')) * (dk ? 0.75 : 1),
        col,
        wait: 0.25,
      });
    }
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * TAU,
        v = rnd(120, 300);
      part('spark', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.4, 0.8), rnd(3, 5), col, {
        g: 200,
        drag: 1.5,
      });
    }
    sfx('sring');
  }
  if (c('gravity') && !p.frag) {
    const R = 90 + 40 * c('gravity');
    part('ring', x, GROUND, 0, 0, 0.5, R, dk ? '#7a3cff' : '#a68bff');
    aoe(x, GROUND - 20, R, 22, 500, own);
    G.shake = Math.max(G.shake, 10 + 4 * c('gravity'));
    sfx('boom');
    chips(x, GROUND, '#5a7b3a', 12);
    if (dk && !S.has('blackhole'))
      G.zones.push({
        t: 'pull',
        x: pullX(x, GROUND - 60, 180, own),
        y: GROUND - 60,
        r: 180,
        l: 0.9,
        ml: 0.9,
        own,
      });
  }
  if (S.has('steam')) {
    for (let i = 0; i < 30; i++)
      part(
        'smoke',
        x + rnd(-60, 60),
        y + rnd(-40, 40),
        rnd(-120, 120),
        rnd(-120, 10),
        rnd(1, 1.8),
        rnd(20, 40),
        'rgba(240,245,255,.55)',
        { drag: 1 }
      );
    for (const e of G.enemies)
      if (isFoe(e, own) && Math.hypot(e.x - x, e.y - y) < 190) {
        e.stun = 2.5;
        dmgEnemy(e, 10, e.x);
      }
    sfx('boom');
  }
  if (S.has('rocket')) {
    aoe(x, y, 120, 30, 350, own);
    for (let i = 0; i < 24; i++)
      part(
        'fire',
        x,
        y,
        rnd(-300, 300),
        rnd(-300, 200),
        rnd(0.4, 0.8),
        rnd(10, 22),
        dk ? 'purple' : 'orange',
        { drag: 2 }
      );
    G.shake = Math.max(G.shake, 12);
    sfx('boom');
  }
  if (c('wall') && !p.frag) {
    const n = c('wall'),
      S2 = new Set(S);
    if (LV(k, 'wall') >= 3) S2.add('rampart');
    const off = S.has('pyramid') ? (x > W - 400 ? -190 : 190) : 0;
    for (let i = 0; i < n; i++)
      spawnWall(x + off + (i - (n - 1) / 2) * (LV(k, 'wall') >= 3 ? 95 : 75), S2, dk, own);
    if (S2.has('tramp') && S2.has('rampart')) {
      const S3 = new Set(S2);
      S3.delete('tramp');
      spawnWall(x + off + (x + off > W - 400 ? -140 : 140), S3, dk, own);
    }
  }
  if (S.has('pyramid') && !p.frag) spawnPyramid(x);
  if (c('tree')) {
    const n = c('tree');
    if (dk) thorns(x, own, n);
    const tys = [S.has('xmas') && 'xmas', S.has('money') && 'money', dk && 'dead'].filter(Boolean),
      ty = i => (tys.length ? tys[i % tys.length] : null);
    if (n >= 3 && !p.frag) {
      spawnBigTree(x);
      for (let i = 0; i < tys.length; i++) addPlant(x + (i % 2 ? 1 : -1) * (110 + 40 * i), tys[i]);
    } else if (n >= 3) addPlant(x, ty(0) || 'tree', 1.9);
    else {
      const m = Math.max(n, tys.length);
      for (let i = 0; i < m; i++)
        addPlant(x + (i - (m - 1) / 2) * 70, ty(i) || (Math.random() < 0.35 ? 'pine' : 'tree'));
    }
  }
  if (c('coin') && !p.love)
    for (let i = 0; i < c('coin'); i++)
      addCoin(
        x,
        Math.min(y, GROUND - 12),
        rnd(-60, 60) + (i ? rnd(-120, 120) : 0),
        -260 - (i ? rnd(0, 200) : 0),
        dk,
        own
      );
  if (dk && c('zigzag') && !p.frag)
    for (let i = 0; i < Math.min(2 * c('zigzag'), 4); i++)
      summon('bat', x + rnd(-30, 30), y - 20, own);
  if (c('flame'))
    for (let i = 0; i < 10; i++)
      part(
        'fire',
        x,
        y,
        rnd(-150, 150),
        rnd(-220, -40),
        rnd(0.3, 0.7),
        rnd(8, 16),
        dk ? 'purple' : S.has('icefire') ? 'blue' : 'orange'
      );
  applyStackLevels(p, x, y, why);
  extraEnd(p, x, y, why);
  if (c('snow')) burst(x, y, dk ? '#9dffd6' : '#e6fbff', 12, 200, 'snow', 5);
  if (why !== 'air' && !c('egg')) sfx('hit');
  if (S.size) {
    SYNX.end(p, x, y, z0);
    SYN3.end(p, x, y);
  } // plant, firework, vacuum, popcorn (synergies), quicksand, frog
}
function applyStackLevels(p, x, y, why) {
  const k = p.spec,
    S = k.syn,
    lv = n => LV(k, n),
    own = p.owner,
    big = !p.frag;
  if (lv('square') >= 2 && big) {
    const bs = {
      n: { square: 1 },
      syn: new Set(),
      layers: ['square'],
      body: 'square',
      shape: 'orb',
      extras: [],
      saw: 0,
      dark: k.dark,
    };
    for (const d of [-0.6, 0.6])
      G.projs.push(
        makeProj(bs, x, Math.min(y, GROUND - 20), -Math.PI / 2 + d, {
          owner: own,
          frag: true,
          r: 8,
          speed: 420,
          life: 3,
          bounces: 2,
          dm: 0.6,
        })
      );
    sfx('break');
  }
  if (lv('square') >= 3 && big) {
    G.zones.push({
      t: 'dozer',
      x: clamp(x, 60, W - 60),
      y: GROUND,
      r: 30,
      vx: Math.sign(p.vx || (own ? own.side : 1)) * 210,
      l: 3,
      ml: 3,
      own,
      hitSet: new Set(),
      pt: 0,
    });
    sfx('rumble');
  }
  if (lv('triangle') >= 2 && big) G.zones.push({ t: 'tri', x, y: GROUND, r: 95, l: 5, ml: 5, own });
  if (lv('gravity') >= 2 && big) {
    const rock = {
      n: { flame: 1 },
      syn: new Set(),
      layers: ['flame'],
      body: 'orb',
      shape: 'rock',
      extras: [],
      saw: 0,
      dark: false,
    };
    for (let i = 0; i < 3 + lv('gravity'); i++)
      later(i * 0.18, () =>
        G.projs.push(
          makeProj(rock, x + rnd(-260, 260), -40, Math.PI / 2 + rnd(-0.2, 0.2), {
            speed: 250,
            g: 1400,
            r: 12,
            owner: own,
            frag: true,
            life: 3,
          })
        )
      );
  }
  if (lv('gravity') >= 3 && !p.frag) {
    for (const e of G.enemies)
      if (
        isFoe(e, own) &&
        !e.air &&
        e.y >= GROUND - 2 &&
        Math.abs(e.x - x) < 540 &&
        !(e.kind !== 'mage' && EK[e.kind].fly)
      ) {
        e.stun = Math.max(e.stun || 0, 1.5);
        dmgEnemy(e, 15, e.x);
      }
    for (let i = 0; i < 30; i++)
      part('chunk', x + rnd(-500, 500), GROUND, rnd(-60, 60), rnd(-400, -150), 1, 0, '#5a7b3a', {
        g: 1300,
        w: rnd(5, 12),
        h: rnd(4, 8),
        vr: rnd(-8, 8),
      });
    G.shake = Math.max(G.shake, 24);
    sfx('rumble');
  }
  if (lv('flame') >= 2)
    G.zones.push({ t: 'fire', x, y: GROUND, r: 70, l: 3.5, ml: 3.5, own, dk: k.dark });
  if (lv('flame') >= 3 && big) {
    G.zones.push({
      t: 'firewall',
      x: clamp(x, 60, W - 60),
      y: GROUND,
      r: 28,
      l: 4.5,
      ml: 4.5,
      own,
      dk: k.dark,
    });
    sfx('fireup');
    sfx('whoosh');
  }
  if (lv('snow') === 2) G.zones.push({ t: 'ice', x, y: GROUND, r: 120, l: 5, ml: 5, own });
  if (lv('snow') >= 3) {
    G.zones.push({ t: 'blizzard', x, y: GROUND - 130, r: 270, l: 5, ml: 5, own });
    for (const e of G.enemies)
      if (isFoe(e, own) && Math.abs(e.x - x) < 270)
        e.freeze = Math.max(e.freeze || 0, e.kind === 'mage' ? 1.2 : 1.8);
    sfx('freeze');
    sfx('whoosh');
  }
  if (lv('fish') >= 3 && big) {
    aoe(x, GROUND - 30, 200, 15, 520, own);
    for (let i = 0; i < 40; i++)
      part(
        'drop',
        x + rnd(-80, 80),
        GROUND - 10,
        rnd(-350, 350),
        rnd(-600, -200),
        1.4,
        rnd(4, 8),
        '#7fd6ff',
        { g: 1100 }
      );
    sfx('splash');
  }
  if (lv('coin') >= 2 && big) {
    for (let i = 0; i < 5; i++) later(i * 0.12, () => addCoin(x + rnd(-250, 250), -20, 0, 0));
    if (lv('coin') >= 3) addChest(x);
  }
  if (lv('star') >= 3) {
    G.flash = 0.7;
    for (const e of G.enemies) if (isFoe(e, own)) dmgEnemy(e, 15, e.x);
    sfx('boom');
  }
  if (lv('bolt') >= 3) {
    const tg = G.enemies
      .filter(e => isFoe(e, own) && boltReady(e))
      .sort(() => Math.random() - 0.5)
      .slice(0, 5);
    if (tg.length) G.storm = 1.6;
    tg.forEach((e, i) => {
      boltMark(e);
      later(0.2 + i * 0.24, () => {
        if (e.dead || e.ko) return;
        skyBolt(e.x + rnd(-8, 8), e.y - e.h / 2, k.dark);
        dmgEnemy(e, 32, e.x);
        e.stun = Math.max(e.stun || 0, 1);
      });
    });
  }
  if (lv('magnet') >= 2)
    G.zones.push({
      t: 'pull',
      x: pullX(x, Math.min(y, GROUND - 40), lv('magnet') >= 3 ? 340 : 200, own),
      y: Math.min(y, GROUND - 40),
      r: lv('magnet') >= 3 ? 340 : 200,
      l: lv('magnet') >= 3 ? 1.6 : 1,
      ml: lv('magnet') >= 3 ? 1.6 : 1,
      own,
    });
  if (lv('bubble') >= 3 && !p.aqua) {
    p.aqua = true;
    for (const o of G.enemies)
      if (isFoe(o, own) && !heavy(o) && Math.hypot(o.x - x, o.y - y) < 170) {
        o.bubble = Math.max(o.bubble || 0, 3);
        o.air = false;
      }
  }
  if (lv('hourglass') >= 3 && !p.stopped) {
    p.stopped = true;
    timeStop(own);
  }
}
const ROCKSPEC = {
  n: {},
  syn: new Set(),
  layers: [],
  body: 'orb',
  shape: 'rock',
  extras: [],
  saw: 0,
  dark: false,
};
const HAILSPEC = {
  n: {},
  syn: new Set(),
  layers: [],
  body: 'orb',
  shape: 'hail',
  extras: [],
  saw: 0,
  dark: false,
};
const SHARKSPEC = {
  n: { fish: 1 },
  syn: new Set(),
  layers: ['fish'],
  body: 'fish',
  shape: 'orb',
  saw: 0,
  dark: false,
};
const SPIDERSPEC = {
  n: { magnet: 1 },
  syn: new Set(),
  layers: [],
  body: 'orb',
  shape: 'spider',
  saw: 0,
  dark: false,
};
function nearestFoes(x, y, n, own) {
  return G.enemies
    .filter(e => isFoe(e, own))
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))
    .slice(0, n);
}
function dance(e, t) {
  e.dance = Math.max(e.dance || 0, t);
  e.stun = Math.max(e.stun || 0, t);
  for (let i = 0; i < 3; i++)
    part(
      'zz',
      e.x + rnd(-20, 20),
      e.y - e.h - 10,
      rnd(-40, 40),
      rnd(-80, -30),
      1.2,
      20,
      ['#ff9de2', '#fff07a', '#62f0dd'][i],
      { ch: '♪' }
    );
}
function extraEnd(p, x, y, why) {
  const k = p.spec,
    S = k.syn,
    c = n => k.n[n] || 0,
    lv = n => LV(k, n),
    own = p.owner,
    dk = k.dark;
  if (c('bomb'))
    G.zones.push({
      t: 'bomb',
      x: clamp(x, 20, W - 20),
      y: Math.min(y, GROUND),
      vy: 0,
      l: S.has('puffer') ? 0.05 : S.has('surprise') ? 0.35 : 1.4,
      ml: 1.4,
      own,
      lv: c('bomb'),
      love: S.has('lovebomb'),
      tick: 0,
    });
  if (c('cloud') && !p.frag) {
    const L = lv('cloud') || 1;
    G.zones.push({
      t: 'cloud',
      x,
      y: 250,
      r: L >= 3 ? 250 : L >= 2 ? 170 : 115,
      l: L >= 2 ? 8 : 5,
      ml: L >= 2 ? 8 : 5,
      own,
      snow: S.has('snowstorm'),
      storm: S.has('thundercloud'),
      garden: S.has('garden'),
      hail: (lv('cloud') || 1) >= 3,
      ht: 0,
      st: 1,
      gt: 0,
    });
    sfx('rain');
  }
  if (c('tornado') && !p.frag) {
    const L = lv('tornado') || 1,
      mk = dir => {
        const f = nearestEnemy(x, y, 3000, own);
        G.zones.push({
          t: 'tornado',
          x: clamp(x, 40, W - 40),
          y: GROUND,
          r: L >= 2 ? 85 : 60,
          l: 5,
          ml: 5,
          own,
          vx: dir || (f ? Math.sign(f.x - x) || 1 : 1) * 90,
          fire: S.has('firenado'),
          shark: S.has('sharknado'),
          pt: 0,
          sk: 0.6,
        });
      };
    if (L >= 3) {
      mk(-90);
      mk(90);
    } else mk(0);
    sfx('wind');
  }
  if (c('web')) {
    const L = lv('web') || 1;
    G.zones.push({
      t: 'web',
      x: clamp(x, 40, W - 40),
      y: GROUND,
      r: L >= 2 ? 140 : 90,
      l: 6,
      ml: 6,
      own,
      nid: S.has('spidernest'),
      spT: 0.4,
    });
    sfx('web');
  }
  if (c('potion')) {
    const L = lv('potion'),
      R = L >= 3 ? 9999 : L >= 2 ? 210 : 115,
      dur = 4 + c('potion');
    let hit = 0;
    for (const e of G.enemies) {
      if (!isFoe(e, own) || Math.hypot(e.x - x, e.y - e.h / 2 - y) > R) continue;
      shrinkE(e, e.kind === 'mage' ? 2 : dur);
      if (dk) e.pois = Math.max(e.pois || 0, 3);
      hit++;
    }
    for (let i = 0; i < 24; i++)
      part(
        'drop',
        x,
        Math.min(y, GROUND - 5),
        rnd(-240, 240),
        rnd(-380, -80),
        1,
        rnd(3, 6),
        dk ? '#8dff6a' : ['#7cf27c', '#ff9de2', '#8fe3ff'][i % 3],
        { g: 1000 }
      );
    if (L >= 3) {
      G.flash = Math.max(G.flash, 0.3);
    }
    sfx('potion');
    if (!dk) healOwner(own, 8 * c('potion'), c('potion') >= 2 ? 1 : 0.34);
  }
}
function healOwner(own, hp, heartFrac) {
  if (!own) return;
  if (G.mode === 'duel' && own.ent) {
    if (own.ent.ko) return;
    const h = Math.min(own.ent.max - own.ent.hp, hp);
    if (h > 0) {
      own.ent.hp += h;
      txt(own.x, own.ent.y - 200, '+' + Math.round(h), '#9dff9d', 24);
    }
  } else {
    G.potion = (G.potion || 0) + heartFrac;
    if (G.potion >= 1) {
      G.potion = 0;
      healHeart(own.x);
    }
  }
}
function shrinkE(e, t) {
  const f = e.kind === 'mage' ? 0.7 : 0.5;
  if (!(e.shrink > 0)) {
    e.bw = e.w;
    e.bh = e.h;
    e.brad = e.rad;
    e.w *= f;
    e.h *= f;
    e.rad *= f;
  }
  e.shrink = Math.max(e.shrink || 0, t);
  for (let i = 0; i < 8; i++)
    part('spark', e.x, e.y - e.h / 2, rnd(-120, 120), rnd(-120, 120), 0.5, 4, '#9dff9d');
}
function unshrink(e) {
  e.shrink = 0;
  if (e.bw) {
    e.w = e.bw;
    e.h = e.bh;
    e.rad = e.brad;
  }
}
// the creatures of the dark mage (5.0.0: a summoner; dark-army.js). zombie: Arbre zombie, giant: Géant d'os (Montagne)
// the creatures of the Mage noir: speed, damage, seconds between two attacks, life, flies, and max = how many of this kind at
// once for one wizard (the weaker the creature, the more of them; a spider is a family of four that counts as one);
// eth = made of the same mist as the spectres: it can hurt them at any time, and goes for them first
const MK = {
  spider: { spd: 125, dmg: 3, rate: 0.62, life: 9, fly: 0, max: 6, far: 1 },
  bat: { spd: 210, dmg: 9, rate: 0.75, life: 8, fly: 1, max: 4 },
  skeleton: { spd: 78, dmg: 7, rate: 1.05, life: 10, fly: 0, max: 3, far: 1 },
  ghost: { spd: 120, dmg: 9, rate: 1.7, life: 9, fly: 1, max: 3, eth: 1 },
  imp: { spd: 90, dmg: 11, rate: 1.35, life: 9, fly: 0, max: 3, far: 1, eth: 1 },
  wolf: { spd: 200, dmg: 15, rate: 1.1, life: 9, fly: 0, max: 3 },
  piranha: { spd: 220, dmg: 3.2, rate: 0.32, life: 8, fly: 1, max: 3 },
  slime: { spd: 0, dmg: 9, rate: 0.55, life: 9, fly: 0, max: 3 },
  plant: { spd: 0, dmg: 9, rate: 1.25, life: 11, fly: 0, max: 3, far: 1 },
  zombie: { spd: 48, dmg: 16, rate: 1, life: 11, fly: 0, max: 2 },
  mimic: { spd: 70, dmg: 17, rate: 1.3, life: 10, fly: 0, max: 2 },
  eye: { spd: 130, dmg: 6, rate: 1.7, life: 9, fly: 1, max: 2, eth: 1 },
  knight: { spd: 100, dmg: 17, rate: 1.15, life: 12, fly: 0, max: 1, eth: 1 },
  giant: { spd: 55, dmg: 26, rate: 1.25, life: 9, fly: 0, max: 1 },
};
// summoning and the AI of the creatures: the dark army (dark-army.js)
function summon(kind, x, y, own, opt) {
  return DKM.summon(kind, x, y, own, opt);
}
function upMinion(m, dt) {
  DKM.upMinion(m, dt);
}
function explodeBomb(z) {
  const big = z.lv >= 3,
    R = z.mini ? 70 : big ? 230 : 130,
    d = z.mini ? 15 : big ? 80 : 45,
    y = z.y - 15;
  if (z.love) {
    aoe(z.x, y, R, d * 0.6, 0, z.own);
    for (const e of G.enemies)
      if (
        isFoe(e, z.own) &&
        Math.hypot(e.x - z.x, e.y - e.h / 2 - y) < R + 40 &&
        (e.kind === 'mage' || e.hp <= e.max * 0.6)
      )
        charm(e);
    for (let i = 0; i < (z.mini ? 8 : 30); i++)
      part('heart', z.x, y, rnd(-300, 300), rnd(-400, -50), 1.2, 12, '#ff6fae', { g: 400 });
  } else {
    aoe(z.x, y, R, d, big ? 600 : 420, z.own);
    for (let i = 0; i < (z.mini ? 10 : 30); i++)
      part(
        'fire',
        z.x,
        y,
        rnd(-1, 1) * R * 2.2,
        rnd(-1.6, 0.4) * R * 2,
        rnd(0.4, 0.8),
        rnd(10, big ? 34 : 22),
        'orange',
        { drag: 2.5 }
      );
    for (let i = 0; i < (z.mini ? 4 : 12); i++)
      part(
        'smoke',
        z.x + rnd(-R, R) * 0.4,
        y,
        rnd(-80, 80),
        rnd(-120, -20),
        1.2,
        rnd(16, 34),
        'rgba(90,80,90,.5)'
      );
    chips(z.x, GROUND, '#5a4a3a', z.mini ? 6 : 14, true);
  }
  part('sring', z.x, y, 0, 0, 0.45, R, '#ffd36b');
  G.shake = Math.max(G.shake, z.mini ? 4 : big ? 22 : 14);
  sfx('boom');
  if (z.lv === 2 && !z.mini)
    for (let i = 0; i < 5; i++)
      G.zones.push({
        t: 'bomb',
        x: clamp(z.x + rnd(-220, 220), 20, W - 20),
        y: z.y - 40,
        vy: rnd(-600, -250),
        l: rnd(0.6, 1),
        ml: 1,
        own: z.own,
        lv: 0,
        mini: true,
        love: z.love,
        tick: 0,
      });
  // Feu d'artifice (synergies): the rockets
  if (z.fw) SYNX.rockets(z);
}
// v4.4: two shooting stars that touch merge into a bigger one that hits as hard as both (far fewer stars to draw)
function mergeStars() {
  const st = [];
  for (const z of G.zones) if (z.t === 'seek' && z.l > 0 && z.wait <= 0) st.push(z);
  if (st.length < 2) return;
  for (let i = 0; i < st.length; i++) {
    const a = st[i];
    if (a.l <= 0) continue;
    for (let j = i + 1; j < st.length; j++) {
      const b = st[j];
      if (b.l <= 0 || b.own !== a.own || b.dk !== a.dk) continue;
      const rr = a.r + b.r;
      if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 > rr * rr * 0.64) continue;
      const big = a.r >= b.r ? a : b,
        sm = big === a ? b : a,
        m1 = big.r * big.r,
        m2 = sm.r * sm.r;
      big.x = (big.x * m1 + sm.x * m2) / (m1 + m2);
      big.y = (big.y * m1 + sm.y * m2) / (m1 + m2);
      big.vx = (big.vx * m1 + sm.vx * m2) / (m1 + m2);
      big.vy = (big.vy * m1 + sm.vy * m2) / (m1 + m2);
      big.r = Math.min(42, Math.sqrt(m1 + m2));
      big.dmg += sm.dmg;
      big.l = Math.max(big.l, sm.l);
      big.love = big.love || sm.love;
      sm.l = 0;
      sm.gone = 1;
      part('sring', big.x, big.y, 0, 0, 0.25, big.r * 1.8, big.col);
      if (a.l <= 0) break;
    }
  }
}
function upZone(z, dt) {
  const zu = SYNX.zup[z.t];
  if (zu) return zu(z, dt); // chomp, fwr, vac (synergies)
  if (z.t === 'seek') {
    if (z.gone) return;
    z.wait -= dt;
    if (z.wait <= 0 && starShot(z, dt)) return;
    let e = z.tgt;
    if (e && (e.dead || e.ko || !isFoe(e, z.own))) {
      e = z.tgt = nearestEnemy(z.x, z.y, 1600, z.own);
    }
    if (z.wait <= 0 && e) {
      const tx = e.x,
        ty = e.y - e.h / 2,
        dx = tx - z.x,
        dy = ty - z.y,
        d = Math.hypot(dx, dy) || 1,
        sp = Math.min(900, Math.hypot(z.vx, z.vy) + 900 * dt),
        tv = Math.min(1, 6 * dt);
      z.vx += ((dx / d) * sp - z.vx) * tv;
      z.vy += ((dy / d) * sp - z.vy) * tv;
      if (d < e.rad + z.r + 2) {
        dmgEnemy(e, z.dmg, e.x);
        e.stun = Math.max(e.stun || 0, e.kind === 'mage' ? 0.3 : 0.7);
        if (z.dk) e.pois = Math.max(e.pois || 0, 2);
        if (z.love) healOwner(z.own, 4, 0.2);
        burst(z.x, z.y, z.col, 10, 220, 'star', 5);
        sfx('pop');
        z.l = 0;
        return;
      }
    } else {
      z.vy += 300 * dt;
      z.vx *= Math.pow(0.3, dt);
      z.vy *= Math.pow(0.3, dt);
    }
    z.x += z.vx * dt;
    z.y += z.vy * dt;
    if (Math.random() < 0.6)
      part('spark', z.x, z.y, rnd(-30, 30), rnd(-30, 30), 0.35, rnd(2, 4), z.col);
    return;
  }
  if (z.t === 'bomb') {
    z.vy += 1500 * dt;
    z.y = Math.min(GROUND, z.y + z.vy * dt);
    if (z.y >= GROUND) z.vy = 0;
    z.tick -= dt;
    if (z.tick <= 0) {
      z.tick = z.l < 0.5 ? 0.1 : 0.3;
      if (!z.mini) sfx('tick');
    }
    if (Math.random() < 0.5)
      part(
        'spark',
        z.x + 8,
        z.y - (z.lv >= 3 ? 50 : z.mini ? 20 : 34),
        rnd(-40, 40),
        rnd(-90, -20),
        0.3,
        3,
        '#ffd36b'
      );
  } else if (z.t === 'cloud') {
    const f = nearestEnemy(z.x, GROUND - 50, 1600, z.own);
    if (f) z.x += clamp(f.x - z.x, -70 * dt, 70 * dt);
    for (let i = 0; i < (qLvl === 'rapide' ? 1 : 3); i++)
      part(
        z.snow ? 'snow' : 'drop',
        z.x + rnd(-z.r, z.r) * 0.9,
        z.y + 30,
        z.snow ? rnd(-20, 20) : 0,
        z.snow ? rnd(60, 120) : rnd(500, 700),
        z.snow ? 2 : 0.9,
        z.snow ? 4 : 2.5,
        z.snow ? '#ffffff' : '#9fd8ff',
        z.snow ? { vr: rnd(-4, 4) } : null
      );
    if (z.storm) {
      z.st -= dt;
      if (z.st <= 0) {
        z.st = 1;
        const cs = G.enemies.filter(
          e => isFoe(e, z.own) && Math.abs(e.x - z.x) < z.r && boltReady(e)
        );
        if (cs.length) {
          const e = cs[(Math.random() * cs.length) | 0];
          boltMark(e);
          G.bolts.push({ pts: jag(e.x + rnd(-20, 20), z.y + 30, e.x, e.y - e.h / 2), l: 0.3 });
          dmgEnemy(e, 20, e.x);
          e.stun = Math.max(e.stun || 0, 0.5);
          sfx('thunder');
        }
      }
    }
    if (z.hail) {
      z.ht -= dt;
      if (z.ht <= 0) {
        z.ht = 0.18;
        G.projs.push(
          makeProj(HAILSPEC, z.x + rnd(-z.r, z.r) * 0.9, z.y + 30, Math.PI / 2 + rnd(-0.1, 0.1), {
            speed: 450,
            g: 900,
            r: 6,
            owner: z.own,
            frag: true,
            life: 2,
            dm: 0.4,
          })
        );
      }
    }
    if (z.garden) {
      z.gt -= dt;
      if (z.gt <= 0) {
        z.gt = 0.5;
        addPlant(z.x + rnd(-z.r, z.r), Math.random() < 0.15 ? 'tree' : 'flower');
      }
    }
  } else if (z.t === 'tornado') {
    const f = nearestEnemy(z.x, GROUND - 50, 2000, z.own);
    if (f) z.vx += (Math.sign(f.x - z.x) * 90 - z.vx) * dt;
    z.x = clamp(z.x + z.vx * dt, 30, W - 30);
    if (Math.random() < 0.6)
      part(
        z.fire ? 'fire' : 'smoke',
        z.x + rnd(-z.r, z.r) * 0.5,
        GROUND - rnd(0, 180),
        rnd(-80, 80),
        rnd(-120, -40),
        0.6,
        rnd(8, 16),
        z.fire ? 'orange' : 'rgba(200,230,225,.35)'
      );
    z.pt -= dt;
    if (z.pt <= 0) {
      z.pt = 0.5;
      for (const q of G.props)
        if (!q.dead && q.kind !== 'tramp' && Math.abs(q.x + q.w / 2 - z.x) < z.r + q.w / 2)
          hitProp(q, 12, null, q.x + q.w / 2, q.y + q.h / 2);
    }
    if (z.shark) {
      z.sk -= dt;
      if (z.sk <= 0) {
        z.sk = 0.6;
        const f2 = nearestEnemy(z.x, GROUND - 150, 1600, z.own),
          a = f2 ? Math.atan2(f2.y - f2.h / 2 - (GROUND - 170), f2.x - z.x) : -Math.PI / 2,
          sp = makeProj(SHARKSPEC, z.x, GROUND - 170, a, {
            owner: z.own,
            speed: 520,
            g: 200,
            life: 3,
          });
        sp.fish = FISH[2];
        G.projs.push(sp);
        sfx('splash');
      }
    }
  } else if (z.t === 'dozer') {
    z.x += z.vx * dt;
    if (z.x < 20 || z.x > W - 20) z.l = 0;
    z.pt -= dt;
    if (z.pt <= 0) {
      z.pt = 0.3;
      for (const q of G.props)
        if (!q.dead && q.kind !== 'tramp' && Math.abs(q.x + q.w / 2 - z.x) < z.r + q.w / 2)
          hitProp(q, 15, null, q.x + q.w / 2, q.y + q.h / 2);
    }
    if (Math.random() < 0.5)
      part(
        'smoke',
        z.x - Math.sign(z.vx) * 30,
        GROUND - 5,
        -z.vx * 0.3,
        rnd(-60, -10),
        0.6,
        rnd(10, 16),
        'rgba(200,190,170,.5)'
      );
  } else if (z.t === 'firewall') {
    if (Math.random() < 0.9)
      part(
        'fire',
        z.x + rnd(-z.r, z.r),
        GROUND - rnd(0, 40),
        rnd(-15, 15),
        rnd(-260, -140),
        0.6,
        rnd(10, 18),
        z.dk ? 'purple' : 'orange'
      );
  } else if (z.t === 'web' && z.nid) {
    z.spT -= dt;
    if (z.spT <= 0) {
      z.spT = 1.4;
      for (let i = 0; i < 2; i++)
        G.projs.push(
          makeProj(SPIDERSPEC, z.x + rnd(-40, 40), GROUND - 20, -Math.PI / 2 + rnd(-0.8, 0.8), {
            speed: 380,
            g: 900,
            r: 8,
            bounces: 3,
            life: 4,
            owner: z.own,
            frag: true,
          })
        );
    }
  }
}
function skyBolt(x, y, dk) {
  const n = 16,
    pts = [[x + rnd(-120, 120), -40]];
  let cx = pts[0][0];
  for (let i = 1; i <= n; i++) {
    const cy = -40 + ((y + 40) * i) / n;
    cx += (x - cx) / (n - i + 1) + rnd(-42, 42) * (i < n ? 1 : 0);
    if (i === n) cx = x;
    pts.push([cx, cy]);
  }
  const br = [];
  for (let b = 0; b < 5; b++) {
    const st = pts[2 + ((Math.random() * (n - 5)) | 0)];
    let bx = st[0],
      by = st[1];
    const bp = [[bx, by]];
    const dir = Math.random() < 0.5 ? -1 : 1;
    for (let j = 0; j < 5; j++) {
      bx += dir * rnd(15, 55);
      by += rnd(25, 55);
      bp.push([bx, by]);
    }
    br.push(bp);
  }
  G.bolts.push({ pts, br, l: 0.55, ml: 0.55, sky: true, dk });
  /* (no white flash of the whole screen since 4.7.1) */ G.shake = Math.max(G.shake, 18);
  sfx('thunder');
  sfx('boom');
  const gy = Math.min(y + 30, GROUND);
  for (let i = 0; i < 28; i++)
    part(
      'spark',
      x,
      gy,
      rnd(-420, 420),
      rnd(-480, -60),
      rnd(0.3, 0.8),
      rnd(3, 7),
      dk ? '#e0b8ff' : '#fffbd0',
      { g: 900 }
    );
  part('sring', x, gy, 0, 0, 0.5, 150, dk ? '#c27bff' : '#fff59a');
  chips(x, GROUND, '#3a2a1a', 12, true);
  for (let i = 0; i < 8; i++)
    part(
      'smoke',
      x + rnd(-30, 30),
      GROUND - 10,
      rnd(-60, 60),
      rnd(-120, -30),
      1.2,
      rnd(14, 26),
      'rgba(60,55,70,.55)'
    );
  G.zones.push({ t: 'scorch', x, y: GROUND, r: 60, l: 4, ml: 4, dk });
}
function addChest(x) {
  G.pickups.push({
    x: clamp(x, 250, W - 60),
    y: -60,
    vx: 0,
    vy: 0,
    t: 0,
    l: 9,
    ground: false,
    dead: false,
    chest: true,
  });
  sfx('chest');
}
function thorns(x, own, n = 1) {
  G.zones.push({
    t: 'thorns',
    x: clamp(x, 80, W - 80),
    y: GROUND,
    r: 70 * (1 + 0.4 * (n - 1)),
    l: 5,
    ml: 5,
    own,
    seed: (Math.random() * 1e9) | 0,
  });
  chips(x, GROUND, '#3a5a1a', 10);
  sfx('croc');
}
