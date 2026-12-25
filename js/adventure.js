/* Scribble Wizards — adventure.js
   Adventure mode: new monsters with resistances, bosses, levels and saved progress. */
/* ---------- adventure ---------- */
// New monsters (resistances, immunities, splitting), bosses, levels and saved progress.
const BOSSIMM = [
  'bubble',
  'poss',
  'charm',
  'fear',
  'happy',
  'moonwalk',
  'air',
  'hug',
  'shrink',
  'dance',
  'stun',
  'cocoon',
];
Object.assign(EK, {
  shroom: {
    n: 'Champignon',
    hp: 45,
    spd: 46,
    w: 46,
    h: 56,
    rad: 24,
    pow: 8,
    col: '#e8504a',
    split: 'shroomlet',
    tip: 'Quand il éclate, il se coupe en deux petits champignons.',
  },
  shroomlet: { n: 'Petit champi', hp: 14, spd: 74, w: 26, h: 30, rad: 14, pow: 3, col: '#ff8a7a' },
  shieldgob: {
    n: 'Gobelin à bouclier',
    hp: 60,
    spd: 50,
    w: 48,
    h: 68,
    rad: 26,
    pow: 10,
    col: '#9fb44a',
    block: 3,
    tip: 'Son bouclier bloque les 3 premiers tirs de face. Les bombes, la foudre et les fantômes passent !',
  },
  yeti: {
    n: 'Yéti',
    hp: 130,
    spd: 40,
    w: 74,
    h: 98,
    rad: 38,
    pow: 16,
    col: '#eaf6ff',
    imm: ['freeze'],
    weak: 'fire',
    tip: 'Le yéti ne gèle jamais, mais le feu lui fait très mal.',
  },
  imp: {
    n: 'Diablotin',
    hp: 40,
    spd: 88,
    w: 40,
    h: 54,
    rad: 22,
    pow: 7,
    col: '#ff5a2a',
    imm: ['burn'],
    weak: 'ice',
    tip: 'Le feu ne fait rien aux diablotins. Gèle-les !',
  },
  knight: {
    n: 'Chevalier',
    hp: 110,
    spd: 38,
    w: 52,
    h: 90,
    rad: 30,
    pow: 14,
    col: '#c9ced8',
    armor: 1,
    tip: 'Son armure arrête les petites boules. Il faut du lourd : parpaing, montagne, flèche, foudre ou morsure !',
  },
  specter: {
    n: 'Spectre',
    hp: 50,
    spd: 62,
    w: 50,
    h: 64,
    rad: 26,
    pow: 8,
    fly: 1,
    col: '#bfe8ff',
    eth: 1,
    tip: 'Les boules traversent les spectres ! Seuls les fantômes, la foudre, les étoiles, la musique et les explosions les touchent.',
  },
  archer: {
    n: 'Archer gobelin',
    hp: 45,
    spd: 56,
    w: 44,
    h: 64,
    rad: 24,
    pow: 8,
    col: '#8fb44a',
    ranged: 1,
    tip: "Les archers s'arrêtent loin et tirent des flèches : casse-les en tirant dessus !",
  },
  dummy: {
    n: 'Mannequin',
    hp: 1000,
    spd: 0,
    w: 56,
    h: 130,
    rad: 30,
    pow: 0,
    col: '#e6c35a',
    dummy: 1,
  },
  slimeKing: {
    n: 'Roi Gloubi',
    hp: 3200,
    spd: 30,
    w: 170,
    h: 132,
    rad: 76,
    pow: 2,
    col: '#6fe36b',
    boss: 1,
    imm: BOSSIMM,
  },
  yetiKing: {
    n: 'Grand Yéti',
    hp: 6400,
    spd: 24,
    w: 150,
    h: 200,
    rad: 80,
    pow: 2,
    col: '#eaf6ff',
    boss: 1,
    imm: BOSSIMM.concat('freeze'),
    weak: 'fire',
  },
  dragon: {
    n: 'Dragon du volcan',
    hp: 12000,
    spd: 0,
    w: 260,
    h: 130,
    rad: 110,
    pow: 2,
    fly: 1,
    col: '#e0482c',
    boss: 1,
    imm: BOSSIMM.concat('burn', 'freeze'),
    weak: 'ice',
  },
});
Object.assign(EK, {
  devourer: {
    n: "Le Dévoreur d'Étoiles",
    noDebuff: 1,
    hp: 9000,
    spd: 0,
    w: 300,
    h: 300,
    rad: 120,
    pow: 2,
    fly: 1,
    col: '#b04dff',
    boss: 1,
    imm: BOSSIMM.concat('freeze', 'burn', 'pois'),
    core: 1,
  },
  vEye: {
    noDebuff: 1,
    n: 'Œil du Néant',
    hp: 520,
    spd: 0,
    w: 70,
    h: 70,
    rad: 38,
    pow: 2,
    fly: 1,
    col: '#ff4a6a',
    part: 1,
    imm: BOSSIMM.concat('freeze'),
  },
  vTent: {
    noDebuff: 1,
    n: 'Tentacule',
    hp: 900,
    spd: 0,
    w: 70,
    h: 260,
    rad: 40,
    pow: 2,
    col: '#7a3cff',
    part: 1,
    imm: BOSSIMM.concat('freeze'),
  },
});
const heavy = e =>
  e.kind === 'golem' ||
  !!(EK[e.kind] && (EK[e.kind].boss || EK[e.kind].dummy || EK[e.kind].part || EK[e.kind].nokb));

// Status immunities: cleared every frame, with a small "Immunisé !" popup.
function immuneFx(e, D) {
  let hit = false;
  for (const s of D.imm) {
    if (s === 'charm') {
      if (e.charmed) {
        e.charmed = false;
        hit = true;
      }
    } else if (s === 'air') {
      if (e.air && !D.fly) {
        e.air = false;
        e.y = GROUND;
        e.vx = 0;
        e.vy = 0;
      }
    } else if (s === 'shrink') {
      if (e.shrink > 0) {
        unshrink(e);
        e.shrink = 0;
        hit = true;
      }
    } else if (e[s] > 0) {
      e[s] = 0;
      hit = true;
    }
  }
  if (e.vx && D.boss) e.vx *= 0.2;
  if (D.boss || D.part) {
    if (e.burn > 1.2) e.burn = 1.2;
    if (e.pois > 1.5) e.pois = 1.5;
    if (e.freeze > 0.6) e.freeze = 0.6;
    if (e.slowT > 1) e.slowT = 1;
    if (e.stun > 0.3) e.stun = 0.3;
  }
  e.immT = Math.max(0, (e.immT || 0) - 1 / 60);
  if (hit && !(e.immT > 0)) {
    e.immT = 1.2;
  }
}
// Boss armour (ice for the Great Yeti, dried lava for the dragon): it takes 70 % of the damage.
// The right element breaks it three times faster; once broken it grows back after 12 s.
function bossArmor(e, d) {
  const A = e.boss.arm,
    brk = A.weak === 'fire' ? e.burn > 0 : e.slowT > 0 || e.freeze > 0 || e.brittle;
  A.hp -= d * 0.7 * (brk ? 3 : 1);
  A.hit = 0.15;
  if (A.hp <= 0) {
    A.hp = 0;
    A.reT = G.time + 12;
    G.shake = Math.max(G.shake, 14);
    sfx('break');

    for (let i = 0; i < 28; i++)
      part(
        'chunk',
        e.x + rnd(-e.w / 2, e.w / 2),
        e.y - e.h * rnd(0.2, 0.9),
        rnd(-320, 320),
        rnd(-420, -80),
        1.2,
        0,
        A.weak === 'fire' ? '#bfe8ff' : '#3a2a26',
        { g: 1000, w: rnd(6, 14), h: rnd(5, 10), vr: rnd(-10, 10) }
      );
  } else if (!(A.tT > G.time)) {
    A.tT = G.time + 0.8;
  }
  return d * 0.3;
}
function upBossArmor(e, B, ratio, weak) {
  if (ratio < 0.5 && !B.arm) {
    B.arm = { hp: e.max * 0.12, max: e.max * 0.12, weak, hit: 0 };
    banner(
      weak === 'fire' ? 'Armure de glace !' : 'Croûte de lave !',
      weak === 'fire'
        ? 'Le feu la fait fondre trois fois plus vite'
        : 'La glace la fait craquer trois fois plus vite'
    );
    sfx('shield');
    G.shake = 16;
  }
  if (B.arm && B.arm.hp <= 0 && G.time > B.arm.reT) {
    B.arm.hp = B.arm.max;
    sfx('shield');
  }
  if (B.arm) B.arm.hit = Math.max(0, B.arm.hit - 1 / 60);
}
// Weakness bonus, used by dmgEnemy.
function weakMul(e) {
  const D = EK[e.kind];
  if (!D || !D.weak) return 1;
  const on = D.weak === 'fire' ? e.burn > 0 : e.freeze > 0 || e.slowT > 0 || e.brittle;
  if (!on) return 1;
  if (!(e.weakT > G.time)) {
    e.weakT = G.time + 1;
  }
  return 1.6;
}

/* enemy projectiles (boss attacks) */
function eShot(kind, x, y, tx, ty, T) {
  if (kind === 'snow' || kind === 'slime') {
    const g = 900,
      vx = (tx - x) / T,
      vy = (ty - y - 0.5 * g * T * T) / T;
    G.eprojs.push({
      kind,
      x,
      y,
      vx,
      vy,
      g,
      r: kind === 'slime' ? 18 : 22,
      rot: 0,
      sky: y < 80 || vy < -200,
    });
  } else if (kind === 'meteor') {
    // a burning rock falling fast from the sky, straight onto its target
    const d = Math.hypot(tx - x, ty - y) || 1,
      sp = 640;
    G.eprojs.push({
      kind,
      x,
      y,
      vx: ((tx - x) / d) * sp,
      vy: ((ty - y) / d) * sp,
      g: 0,
      r: 30,
      rot: 0,
      vr: rnd(-4, 4),
      sky: true,
      seed: Math.random() * 99,
    });
  } else {
    const d = Math.hypot(tx - x, ty - y) || 1,
      sp =
        kind === 'arrow'
          ? 560
          : kind === 'void'
            ? 250
            : kind === 'feather'
              ? 380
              : kind === 'star'
                ? 560
                : kind === 'laser'
                  ? 520
                  : 430;
    G.eprojs.push({
      kind,
      x,
      y,
      vx: ((tx - x) / d) * sp,
      vy: ((ty - y) / d) * sp,
      g: 0,
      r:
        kind === 'arrow'
          ? 12
          : kind === 'void'
            ? 30
            : kind === 'feather'
              ? 15
              : kind === 'star'
                ? 22
                : kind === 'laser'
                  ? 11
                  : 24,
      rot: 0,
      sky: y < 80,
    });
  }
}
// v4.5: the shots of the bosses above you (the Seraph, the Star Devourer) no longer dive straight at you:
// they fly out to the side of the screen, then come back at you like a boomerang
// how tough an enemy shot is (1 = an ordinary ball breaks it): small shots are fragile, big ones need several balls
function eTough(s) {
  if (s.hp > 1) return s.hp; // the dragon's mega breath
  const T = {
    laser: 0.5,
    arrow: 0.6,
    feather: 0.7,
    slime: 0.9,
    ice: 0.9,
    snow: 1.1,
    star: 1.1,
    fire: 1,
    void: 1.5,
    meteor: 2,
  };
  return (T[s.kind] || clamp(s.r / 22, 0.6, 2)) * (s.star ? 1.2 : 1);
}
function eShotBoom(kind, x, y, tx, ty, side) {
  eShot(kind, x, y, tx, ty);
  const s = G.eprojs[G.eprojs.length - 1];
  side = side || (x < W / 2 ? -1 : x > W / 2 ? 1 : Math.random() < 0.5 ? -1 : 1);
  const sp = Math.hypot(s.vx, s.vy) * 1.15,
    ex = side < 0 ? rnd(70, 150) : W - rnd(70, 150),
    ey = clamp(y + rnd(40, 200), 140, GROUND - 260);
  const d = Math.hypot(ex - x, ey - y) || 1;
  // it leaves a little upwards and outwards, so the way out is a curve
  s.vx = ((ex - x) / d) * sp * 0.8 + side * sp * 0.25;
  s.vy = ((ey - y) / d) * sp * 0.8 - sp * 0.35;
  Object.assign(s, { boom: 1, bt: 0, bsp: sp, bex: ex, bey: ey, boff: tx - WZ[0].x, bty: ty });
}
function upBoom(s, dt) {
  s.bt += dt;
  let gx, gy, k;
  if (s.boom === 1) {
    gx = s.bex;
    gy = s.bey;
    k = 3.2;
    if (Math.hypot(gx - s.x, gy - s.y) < 90 || s.bt > 1.7) {
      s.boom = 2;
      s.bt = 0;
    }
  } else if (s.boom === 2) {
    // the turn back: it steers towards you for a moment, then flies straight so you can dodge or shoot it
    gx = clamp(WZ[0].x + (s.boff || 0), 30, W - 30);
    gy = s.bty;
    k = 6;
    if (s.bt > 0.55) {
      s.boom = 3;
      return;
    }
  } else return;
  const d = Math.hypot(gx - s.x, gy - s.y) || 1,
    sp = s.boom === 2 ? s.bsp * 1.1 : s.bsp,
    f = Math.min(1, k * dt);
  s.vx += (((gx - s.x) / d) * sp - s.vx) * f;
  s.vy += (((gy - s.y) / d) * sp - s.vy) * f;
}
// an enemy shot breaks
function breakShot(s) {
  s.dead = true;
  const col =
    s.kind === 'fire'
      ? '#ffb36b'
      : s.kind === 'void'
        ? '#c9a6ff'
        : s.kind === 'slime'
          ? '#7dff6a'
          : '#e8f6ff';
  burst(s.x, s.y, col, 30, 420);
  burst(s.x, s.y, '#ffffff', 10, 200);
  part('ring', s.x, s.y, 0, 0, 0.35, 70, col);
  light(s.x, s.y, 160, col, 0.3);
  G.shake = Math.max(G.shake, 4);
  sfx('boom');
}
// a shooting star (Étoile) close to an enemy shot goes for it, just enough stars per shot to break it; true while it does
function starShot(z, dt) {
  if (G.mode === 'duel' || !G.eprojs.length) return false;
  let s = z.shot;
  if (!s || s.dead) {
    s = z.shot = nearestShot(z.x, z.y, 520, z.own, 0, 0, null, o => {
      let n = 0;
      for (const q of G.zones) if (q.shot === o && q.l > 0) n += q.dmg / 20;
      return n >= (o.tl == null ? eTough(o) : o.tl);
    });
    if (!s) return false;
  }
  const d = Math.hypot(s.x - z.x, s.y - z.y),
    sp = Math.min(1000, Math.hypot(z.vx, z.vy) + 1200 * dt),
    tv = Math.min(1, 9 * dt),
    l = d / (sp + Math.hypot(s.vx, s.vy)),
    dx = s.x + s.vx * l - z.x,
    dy = s.y + s.vy * l - z.y,
    n = Math.hypot(dx, dy) || 1; // (where the shot is going)
  z.vx += ((dx / n) * sp - z.vx) * tv;
  z.vy += ((dy / n) * sp - z.vy) * tv;
  z.x += z.vx * dt;
  z.y += z.vy * dt;
  if (Math.random() < 0.6)
    part('spark', z.x, z.y, rnd(-30, 30), rnd(-30, 30), 0.35, rnd(2, 4), z.col);
  if (d < s.r + z.r + 6) {
    if (s.tl == null) s.tl = eTough(s);
    s.tl -= z.dmg / 20;
    burst(z.x, z.y, z.col, 10, 220, 'star', 5);
    z.l = 0;
    if (s.tl > 0.01) {
      s.flash = 0.12;
      sfx('clash');
    } else breakShot(s);
  }
  return true;
}
function upEProjs(dt) {
  const w = WZ[0],
    wx = w.x,
    wy = GROUND - 80;
  for (const s of G.eprojs) {
    if (s.boom) upBoom(s, dt);
    s.vy += s.g * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.rot += dt * 6;
    if (s.kind === 'void' && Math.random() < 0.6)
      part('spark', s.x, s.y, rnd(-30, 30), rnd(-30, 30), 0.5, 4, '#c9a6ff');
    if (s.kind === 'meteor') {
      s.rot += (s.vr || 0) * dt;
      part(
        'fire',
        s.x + rnd(-14, 14),
        s.y + rnd(-14, 14),
        -s.vx * 0.25,
        -s.vy * 0.25,
        0.5,
        rnd(14, 24),
        'orange'
      );
      if (Math.random() < 0.5)
        part('smoke', s.x, s.y, -s.vx * 0.1, -s.vy * 0.1, 1, rnd(10, 16), 'rgba(50,40,40,.5)');
    }
    if (s.kind === 'fire' && Math.random() < 0.8)
      part(
        'fire',
        s.x + rnd(-8, 8),
        s.y + rnd(-8, 8),
        -s.vx * 0.2,
        -s.vy * 0.2 - 30,
        0.45,
        rnd(10, 18),
        'orange'
      );
    if (s.kind === 'slime' && Math.random() < 0.4)
      part('drop', s.x, s.y, rnd(-30, 30), rnd(-30, 30), 0.5, 4, '#7dff6a', { g: 400 });
    if ((s.kind === 'snow' || s.kind === 'ice') && Math.random() < 0.4)
      part('snow', s.x, s.y, rnd(-30, 30), rnd(-30, 30), 0.6, 4, '#ffffff');
    for (const p of G.projs) {
      if (p.dead || p.owner !== w) continue;
      if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r + 6) {
        // shooting an enemy projectile blows it up, and your spell explodes there too (piercing spells fly on)
        // v4.5: each shot has a toughness, each ball a power (its damage and size): little balls need several hits, a big ball breaks several shots
        if (p.eHit && p.eHit.has(s)) continue;
        if (s.tl == null) s.tl = eTough(s);
        const r = clashHit(p, s.tl);
        s.tl -= r.done;
        if (s.tl > 0.01) {
          s.flash = 0.12;
          burst(s.x, s.y, '#ffffff', 6, 160);
          sfx('clash');
          if (r.gone) end(p, s.x, s.y, 'air');
          else (p.eHit = p.eHit || new Set()).add(s);
          break;
        }
        breakShot(s);
        if (r.gone) {
          end(p, s.x, s.y, 'air');
          break;
        }
        (p.eHit = p.eHit || new Set()).add(s); // power left: the ball flies on and can break the next one
        break;
      }
    }
    if (s.dead) continue;
    if (Math.hypot(s.x - wx, s.y - wy) < s.r + 44) {
      s.dead = true;
      if (w.shield > 0) {
        sfx('shield');
        burst(s.x, s.y, '#9fe3ff', 16, 260);
      } else {
        burst(s.x, s.y, s.kind === 'fire' ? '#ff8a3d' : '#ffffff', 24, 320);
        hurtWizard();
      }
      continue;
    }
    if (s.y > GROUND - 6 || ((s.x < -60 || s.x > W + 60) && s.boom !== 1)) {
      s.dead = true;
      if (s.y > GROUND - 6) {
        if (s.kind === 'meteor') {
          burst(s.x, GROUND - 6, '#ff8a3d', 30, 420);
          burst(s.x, GROUND - 6, '#ffe08a', 12, 260);
          part('ring', s.x, GROUND - 6, 0, 0, 0.4, 90, '#ff8a3d');
          for (let i = 0; i < 8; i++)
            part(
              'chunk',
              s.x,
              GROUND - 10,
              rnd(-320, 320),
              rnd(-520, -160),
              1,
              0,
              Math.random() < 0.5 ? '#3a2a24' : '#ff6a1a',
              { g: 1300, w: rnd(6, 12), h: rnd(5, 9), vr: rnd(-10, 10) }
            );
          G.decals.push({ x: s.x, r: 70, c: 'rgba(30,10,0,.55)', l: 8, ml: 8 });
          G.shake = Math.max(G.shake, 10);
          sfx('boom');
        } else {
          burst(s.x, GROUND - 6, s.kind === 'fire' ? '#ff8a3d' : '#ffffff', 14, 220);
          if (s.kind === 'fire')
            G.decals.push({ x: s.x, r: 40, c: 'rgba(30,10,0,.45)', l: 6, ml: 6 });
        }
      }
    }
  }
  G.eprojs = G.eprojs.filter(s => !s.dead);
}
// the slime spit's jelly gradient, one per radius
const EPROJ_GRAD = new Map();
function drawEProjs() {
  // warnings for attacks falling from the sky: a red mark where they will land, and a "!" at the top of the screen
  if (G.boss && G.boss.boss && G.boss.boss.mega && G.boss.jy < 0) {
    const lx = G.boss.boss.land,
      pul = 0.5 + 0.5 * Math.sin(G.time * 14);
    ctx.save();
    ctx.fillStyle = 'rgba(255,40,40,.25)';
    ctx.strokeStyle = `rgba(255,60,60,${0.5 + 0.4 * pul})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(lx, GROUND + 2, 110, 18, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  for (const s of G.eprojs) {
    if (!s.sky || s.dead || (s.vy <= 0 && !s.g) || s.y > GROUND - 140) continue;
    const g = s.g || 0,
      dy = GROUND - 30 - s.y,
      tl = g ? (-s.vy + Math.sqrt(s.vy * s.vy + 2 * g * dy)) / g : dy / s.vy,
      lx = s.x + s.vx * tl,
      k = clamp(1 - tl / 2, 0.15, 1),
      pul = 0.5 + 0.5 * Math.sin(G.time * 14);
    ctx.save();
    ctx.fillStyle = `rgba(255,40,40,${0.16 + 0.2 * k})`;
    ctx.strokeStyle = `rgba(255,60,60,${0.5 + 0.4 * pul})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(lx, GROUND + 2, 26 + 24 * k, 8 + 6 * k, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    if (s.y < 30) {
      ctx.fillStyle = '#ff4a4a';
      ctx.beginPath();
      ctx.moveTo(s.x - 14, 8);
      ctx.lineTo(s.x + 14, 8);
      ctx.lineTo(s.x, 30);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 16px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', s.x, 22);
    }
    ctx.restore();
  }
  for (const s of G.eprojs) {
    const rr = s.r + 14 + Math.sin(G.time * 10) * 3;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(G.time * 2.5);
    ctx.strokeStyle = 'rgba(255,50,50,.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([rr * 0.9, rr * 0.67]);
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 4; k++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(rr - 6, 0);
      ctx.lineTo(rr + 7, 0);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,60,60,.18)';
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (const s of G.eprojs) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    if (s.kind === 'arrow') {
      ctx.rotate(-s.rot + Math.atan2(s.vy, s.vx));
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // fletching (red and white feathers)
      for (const [sd, col] of [
        [-1, '#e04040'],
        [1, '#ffffff'],
      ]) {
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-19, sd * 7);
        ctx.lineTo(-26, sd * 7);
        ctx.lineTo(-22, 0);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#1d1530';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      // shaft
      ctx.strokeStyle = '#1d1530';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-23, 0);
      ctx.lineTo(13, 0);
      ctx.stroke();
      ctx.strokeStyle = '#8a5a2a';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#b07a44';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-20, -0.8);
      ctx.lineTo(11, -0.8);
      ctx.stroke();
      // steel head
      ctx.beginPath();
      ctx.moveTo(23, 0);
      ctx.lineTo(10, -7);
      ctx.lineTo(13, 0);
      ctx.lineTo(10, 7);
      ctx.closePath();
      ctx.fillStyle = '#cfd8e0';
      ctx.fill();
      ctx.strokeStyle = '#1d1530';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#8a98a8';
      ctx.beginPath();
      ctx.moveTo(23, 0);
      ctx.lineTo(13, 0);
      ctx.lineTo(10, 7);
      ctx.closePath();
      ctx.fill();
    } else if (s.kind === 'void' && s.star) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(200,140,255,.35)';
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 1.7, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#5a4a6a';
      ctx.strokeStyle = '#d9c8ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU,
          r2 = i % 2 ? s.r * 0.45 : s.r * 1.05;
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9de2';
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 0.25, 0, TAU);
      ctx.fill();
    } else if (s.kind === 'void') {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s.r * 1.6);
      g.addColorStop(0, '#ffd0ff');
      g.addColorStop(0.4, '#b04dff');
      g.addColorStop(1, 'rgba(60,0,120,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 1.6, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#12031f';
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 0.45, 0, TAU);
      ctx.fill();
    } else if (s.kind === 'star') {
      // a falling star with a long tail
      ctx.rotate(-s.rot);
      const a = Math.atan2(s.vy, s.vx);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.rotate(a);
      const tg = ctx.createLinearGradient(-160, 0, 0, 0);
      tg.addColorStop(0, 'rgba(255,220,140,0)');
      tg.addColorStop(1, 'rgba(255,250,220,.8)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-160, 0);
      ctx.lineTo(0, -12);
      ctx.lineTo(0, 12);
      ctx.fill();
      ctx.restore();
      ctx.rotate(G.time * 6);
      ctx.fillStyle = '#fff6c0';
      ctx.strokeStyle = '#ffb020';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 9 : 22,
          b = -Math.PI / 2 + (i * Math.PI) / 5;
        i
          ? ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r)
          : ctx.moveTo(Math.cos(b) * r, Math.sin(b) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (s.kind === 'feather') {
      // a golden feather of light, pointing where it flies
      ctx.rotate(-s.rot + Math.atan2(s.vy, s.vx));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 30);
      gl.addColorStop(0, 'rgba(255,240,180,.6)');
      gl.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, TAU);
      ctx.fill();
      ctx.restore();
      const fg = ctx.createLinearGradient(-26, 0, 26, 0);
      fg.addColorStop(0, '#ffd76e');
      fg.addColorStop(1, '#fffbea');
      ctx.fillStyle = fg;
      ctx.strokeStyle = '#a8781a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.quadraticCurveTo(-4, -11, 26, 0);
      ctx.quadraticCurveTo(-4, 11, -26, 0);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#a8781a';
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(22, 0);
      ctx.stroke();
    } else if (s.kind === 'meteor') {
      // fiery tail behind, then the rock with glowing cracks
      ctx.rotate(-s.rot);
      const a = Math.atan2(s.vy, s.vx);
      ctx.save();
      ctx.rotate(a);
      ctx.globalCompositeOperation = 'lighter';
      const tg = ctx.createLinearGradient(-160, 0, 0, 0);
      tg.addColorStop(0, 'rgba(255,80,0,0)');
      tg.addColorStop(0.6, 'rgba(255,140,30,.55)');
      tg.addColorStop(1, 'rgba(255,240,170,.9)');
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(-170, 0);
      ctx.quadraticCurveTo(-60, -s.r * 1.2, 4, -s.r * 0.9);
      ctx.lineTo(4, s.r * 0.9);
      ctx.quadraticCurveTo(-60, s.r * 1.2, -170, 0);
      ctx.fill();
      const gl = ctx.createRadialGradient(0, 0, 4, 0, 0, s.r * 2);
      gl.addColorStop(0, 'rgba(255,200,90,.7)');
      gl.addColorStop(1, 'rgba(255,80,0,0)');
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 2, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.rotate(s.rot);
      const rr = seeded((s.seed * 1000) | 0);
      ctx.fillStyle = '#3a2a24';
      ctx.strokeStyle = '#120806';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const b = (i / 9) * TAU,
          q = s.r * (0.8 + rr() * 0.3);
        ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a4438';
      ctx.beginPath();
      ctx.arc(-s.r * 0.25, -s.r * 0.25, s.r * 0.35, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,${(150 + 80 * Math.sin(G.time * 12)) | 0},40,.95)`;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-s.r * 0.6, s.r * 0.1);
      ctx.lineTo(-s.r * 0.1, s.r * 0.25);
      ctx.lineTo(s.r * 0.3, -s.r * 0.1);
      ctx.moveTo(-s.r * 0.1, s.r * 0.25);
      ctx.lineTo(0, s.r * 0.6);
      ctx.stroke();
    } else if (s.kind === 'ice') {
      ctx.rotate(-s.rot + Math.atan2(s.vy, s.vx) - Math.PI / 2);
      // tiny frost trail
      ctx.fillStyle = 'rgba(223,246,255,.8)';
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha *= 0.75;
        ctx.beginPath();
        ctx.arc(Math.sin(G.time * 9 + i * 2) * 3, -28 - i * 9, 3 - i * 0.7, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // two facets
      ctx.fillStyle = '#dff6ff';
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(-9, -14);
      ctx.lineTo(0, -22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8fd0f5';
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(9, -14);
      ctx.lineTo(0, -22);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(-9, -14);
      ctx.lineTo(0, -22);
      ctx.lineTo(9, -14);
      ctx.closePath();
      ctx.strokeStyle = '#4a8ac0';
      ctx.lineWidth = 2.2;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74,138,192,.6)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.lineTo(0, -20);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-5, -11);
      ctx.lineTo(-2, 12);
      ctx.stroke();
    } else if (s.kind === 'laser') {
      // a short red bolt of light
      ctx.rotate(-s.rot + Math.atan2(s.vy, s.vx));
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,40,90,.45)';
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.strokeStyle = '#ff6a9a';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      ctx.strokeStyle = '#fff0f4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
    } else if (s.kind === 'slime') {
      const r = s.r;
      ctx.rotate(-s.rot + Math.atan2(s.vy, s.vx));
      const wob = 1 + 0.06 * Math.sin(G.time * 16);
      ctx.scale(wob, 2 - wob);
      ctx.strokeStyle = '#1f5a24';
      // the jelly drop: round front, tapered back
      ctx.beginPath();
      ctx.moveTo(-r * 1.4, 0);
      ctx.bezierCurveTo(-r * 1.0, -r * 0.6, -r * 0.6, -r * 0.95, 0, -r * 0.95);
      ctx.arc(0, 0, r * 0.95, -Math.PI / 2, Math.PI / 2);
      ctx.bezierCurveTo(-r * 0.6, r * 0.95, -r * 1.0, r * 0.6, -r * 1.4, 0);
      ctx.closePath();
      let g = EPROJ_GRAD.get(r);
      if (!g) {
        g = ctx.createRadialGradient(r * 0.1, -r * 0.35, 2, 0, 0, r * 1.4);
        g.addColorStop(0, '#c8ffb8');
        g.addColorStop(0.45, '#7cff6a');
        g.addColorStop(1, '#3fbf4a');
        EPROJ_GRAD.set(r, g);
      }
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // glint
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.beginPath();
      ctx.ellipse(r * 0.2, -r * 0.55, r * 0.22, r * 0.12, 0.2, 0, TAU);
      ctx.fill();
      // two tiny eyes looking ahead (kept upright-ish)
      const up = Math.cos(Math.atan2(s.vy, s.vx)) < 0 ? -1 : 1;
      ctx.fillStyle = '#123a14';
      ctx.beginPath();
      ctx.arc(r * 0.45, -r * 0.05 * up, r * 0.13, 0, TAU);
      ctx.arc(r * 0.45, r * 0.38 * up, r * 0.13, 0, TAU);
      ctx.fill();
    } else if (s.kind === 'snow') {
      const g = ctx.createRadialGradient(-7, -7, 3, 0, 0, s.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#a9c8e8');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#6f8fb8';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s.r * 1.8);
      g.addColorStop(0, '#fff6c0');
      g.addColorStop(0.35, '#ff9a2a');
      g.addColorStop(1, 'rgba(224,64,42,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 1.8, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }
}

/* bosses */
function bossIntro(e) {
  e.boss = { t: 0, atk: 2.5, ph: 0, hop: 1.2, hitCd: 0, hvx: 0, ty: 380 };
  e.jy = 0;
  e.jvy = 0;
  if (EK[e.kind].fly) {
    e.y = 380;
    e.cruise = 380;
  }
  G.boss = e;
  G.letterbox = 2.6;
  // 5.0: the three bosses of the world arrive in a short cinematic, with a title card; the two of the sky keep theirs
  if (BIN[e.kind]) {
    G.sq = { k: 'bin', e, t: 0, ev: {}, x0: e.x };
    G.letterbox = 0;
    G.banner = null;
    bossCard(e, 1.5);
  } else {
    banner(bossName(e), '');
    sfx('horn');
    G.shake = 18;
  } // (the Devourer and the Seraph keep their own entrance, which names them)
}
// ---- the entrance of a boss (5.0) ----
const BIN_LEN = 4.6;
const BOSS_TITLE = {
  slimeKing: 'Souverain de la Gelée',
  yetiKing: 'Maître des Montagnes gelées',
  dragon: 'Gardien du Feu éternel',
  devourer: 'Celui qui mange les étoiles',
  seraph: 'L’Ange des Cieux',
};
// where each one ends up: x on the ground (or in the air), and its cinematic
const BIN = {
  slimeKing: { x: W - 430 },
  yetiKing: { x: W - 400 },
  dragon: { x: W - 430, y: 380 },
};
function bossCard(e, delay) {
  G.bossCard = {
    n: bossName(e),
    sub: hardSkin(e) ? 'Version cauchemar' : BOSS_TITLE[e.kind] || '',
    at: G.time + delay,
    col: EK[e.kind].col,
  };
}
function upBossIn(dt) {
  const Q = G.sq,
    e = Q.e,
    B = BIN[e.kind];
  let T = Q.t;
  const once = k => (Q.ev[k] ? false : (Q.ev[k] = 1)),
    ez = k => k * k * (3 - 2 * k);
  G.letterbox = T < 0.25 ? 2.6 - T : Math.min(2.3, BIN_LEN - T); // (the black bars of the cinema)
  if (Q.skip && T < BIN_LEN - 0.4) {
    Q.t = T = BIN_LEN - 0.4;
    G.bossCard && (G.bossCard.at = Math.min(G.bossCard.at, G.time - 2.6));
  }
  if (e.kind === 'slimeKing') {
    // he falls from the sky, lands with a splash, bounces, and his crown flashes
    e.x = B.x;
    if (T < 0.25) e.jy = -1400;
    else if (T < 0.95) {
      const k = (T - 0.25) / 0.7;
      e.jy = -1400 * (1 - k * k);
    } else {
      e.jy =
        T < 2.2
          ? -70 * Math.abs(Math.sin((T - 0.95) * 7.5)) * Math.max(0, 1 - (T - 0.95) / 1.2)
          : 0;
    }
    e.y = GROUND + e.jy;
    if (T > 0.25 && once('whistle')) sfx('whoosh');
    if (T >= 0.95 && once('land')) {
      G.shake = 30;
      G.flash = 0.25;
      sfx('thud');
      sfx('splash');
      sfx('boom');
      part('sring', e.x, GROUND, 0, 0, 0.6, 420, '#9dff9d');
      part('ring', e.x, GROUND, 0, 0, 0.5, 220, '#d8ffd0');
      for (let i = 0; i < 26; i++)
        part(
          'chunk',
          e.x + rnd(-60, 60),
          GROUND - 40,
          rnd(-620, 620),
          rnd(-820, -260),
          1.6,
          0,
          ['#6fe36b', '#9dff9d', '#3fb83a'][i % 3],
          { g: 1400, w: rnd(10, 22), h: rnd(10, 18), vr: rnd(-6, 6) }
        );
      for (let i = 0; i < 16; i++)
        part(
          'smoke',
          e.x + rnd(-180, 180),
          GROUND - 8,
          rnd(-260, 260),
          rnd(-80, -10),
          0.9,
          rnd(18, 34),
          'rgba(140,230,140,.45)'
        );
    }
    if (T > 1.9 && once('crown')) {
      sfx('fanfare');
      const cy = GROUND - e.h - 30;
      burst(e.x, cy, '#ffe28a', 30, 420);
      part('sring', e.x, cy, 0, 0, 0.5, 120, '#ffe28a');
      for (let i = 0; i < 8; i++)
        part(
          'star',
          e.x + rnd(-60, 60),
          cy + rnd(-30, 20),
          rnd(-80, 80),
          rnd(-160, -40),
          1,
          6,
          '#fff3b0'
        );
    }
  } else if (e.kind === 'yetiKing') {
    // out of a blizzard, he stomps in; his roar blows frost over the arena and brings down icicles
    const k = clamp(T / 1.9, 0, 1);
    e.x = Q.x0 + (B.x - Q.x0) * ez(k);
    if (T < 2.4 && Math.random() < 0.9)
      for (let i = 0; i < 3; i++)
        part(
          'spark',
          W + 20,
          rnd(60, GROUND),
          rnd(-1500, -900),
          rnd(-60, 120),
          1.4,
          rnd(3, 6),
          '#ffffff'
        );
    if (T < 1.9) {
      const st = Math.floor(T / 0.42);
      if (once('st' + st)) {
        G.shake = Math.max(G.shake, 12);
        sfx('thud');
        for (let i = 0; i < 6; i++)
          part(
            'smoke',
            e.x + rnd(-50, 50),
            GROUND - 6,
            rnd(-120, 120),
            rnd(-60, -10),
            0.8,
            rnd(14, 24),
            'rgba(235,245,255,.6)'
          );
      }
    }
    if (T > 2.0 && once('roar')) {
      G.shake = 34;
      G.flash = 0.2;
      sfx('horn');
      sfx('wind');
      sfx('rumble');
    }
    if (T > 2.0 && T < 3.0) {
      for (let i = 0; i < 4; i++) {
        const a = Math.PI + rnd(-0.35, 0.35),
          v = rnd(700, 1200);
        part(
          'smoke',
          e.x - 50,
          GROUND - e.h + 50,
          Math.cos(a) * v,
          Math.sin(a) * v,
          0.9,
          rnd(16, 30),
          'rgba(150,215,255,.55)',
          { drag: 1.5 }
        );
        part(
          'spark',
          e.x - 50,
          GROUND - e.h + 50,
          Math.cos(a) * v * 1.2,
          Math.sin(a) * v * 1.2,
          0.8,
          rnd(3, 6),
          '#e8f8ff'
        );
      }
    } // (an icy blue breath, full of frost)
    if (T > 2.2 && T < 3.4 && Math.random() < 0.35)
      part('chunk', rnd(120, W - 120), -30, 0, rnd(200, 400), 2, 0, '#e8f8ff', {
        g: 1600,
        w: 7,
        h: 26,
        vr: 0,
      });
  } else if (e.kind === 'dragon') {
    // the ground shakes, the dragon rises out of the lava, roars and breathes fire
    e.x = B.x;
    const k = ez(clamp((T - 0.3) / 1.8, 0, 1));
    e.y = GROUND + 380 - (GROUND + 380 - B.y) * k + (T > 2.1 ? Math.sin((T - 2.1) * 3) * 8 : 0);
    if (T < 2.1) {
      G.shake = Math.max(G.shake, 6 + 8 * k);
      if (Math.random() < 0.6)
        part(
          'fire',
          e.x + rnd(-260, 120),
          GROUND + 4,
          rnd(-60, 60),
          rnd(-520, -240),
          rnd(0.6, 1.1),
          rnd(8, 16),
          'orange'
        );
    }
    if (T > 0.1 && once('rumble')) sfx('rumble');
    if (T > 1.0 && once('rise')) {
      sfx('whoosh');
      sfx('splash');
    }
    if (T > 2.2 && once('roar')) {
      G.shake = 30;
      sfx('horn');
      sfx('fireup');
      G.lights.push({ x: e.x - 320, y: e.y + 40, r: 360, c: '#ff8a3d', l: 1.2, ml: 1.2 });
    }
    if (T > 2.2 && T < 3.3) {
      G.shake = Math.max(G.shake, 8);
      const w0 = WZ[0],
        aim = Math.atan2(GROUND - 120 - (e.y + 10), w0.x + 160 - (e.x - 120));
      for (let i = 0; i < 9; i++) {
        const a = aim + rnd(-0.1, 0.1),
          v = rnd(900, 1300);
        part(
          'fire',
          e.x - 120,
          e.y + 10,
          Math.cos(a) * v,
          Math.sin(a) * v,
          rnd(0.35, 0.6),
          rnd(8, 18),
          'orange',
          { drag: 1.6 }
        );
      }
      for (let i = 0; i < 2; i++) {
        const a = aim + rnd(-0.06, 0.06),
          v = rnd(1300, 1700);
        part('spark', e.x - 120, e.y + 10, Math.cos(a) * v, Math.sin(a) * v, 0.4, 5, '#fff2a0');
      }
    } // (a stream of fire, aimed at the wizard: it stops short of him)
    if (Math.random() < 0.5)
      part(
        'fire',
        rnd(0, W),
        GROUND + 10,
        rnd(-20, 20),
        rnd(-260, -120),
        rnd(0.8, 1.6),
        rnd(3, 6),
        'orange'
      );
  }
  if (T >= BIN_LEN) {
    // the fight begins
    if (B.y) {
      e.y = B.y;
      e.cruise = B.y;
    } else {
      e.jy = 0;
      e.y = GROUND;
    }
    e.x = B.x;
    e.boss.t = 0;
    e.boss.atk = 1.6;
    e.boss.hop = 0.8;
    G.sq = null;
    G.letterbox = 0;
  }
}
function drawBossIn() {
  const Q = G.sq,
    e = Q.e,
    T = Q.t;
  // a dark vignette, the colour of the boss's land
  const a = Math.min(1, T * 3, (BIN_LEN - T) * 2.5) * 0.5,
    g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(8,4,20,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (e.kind === 'yetiKing' && T > 2.0) {
    const f = clamp((T - 2.0) * 3, 0, 1) * clamp((BIN_LEN - T) * 1.5, 0, 1),
      fg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.9);
    fg.addColorStop(0, 'rgba(220,240,255,0)');
    fg.addColorStop(1, `rgba(220,240,255,${0.55 * f})`);
    ctx.fillStyle = fg;
    ctx.fillRect(0, 0, W, H);
  } // (frost on the screen)
  if (e.kind === 'dragon' && T > 2.2 && T < 3.4) {
    const f = Math.sin(((T - 2.2) / 1.2) * Math.PI) * 0.22;
    ctx.fillStyle = `rgba(255,120,30,${f})`;
    ctx.fillRect(0, 0, W, H);
  } // (the heat of its breath)
  if (e.kind === 'slimeKing' && T > 0.2 && T < 0.95) {
    const k = (T - 0.2) / 0.75,
      r = 40 + 120 * k;
    ctx.fillStyle = `rgba(0,0,0,${0.35 * k})`;
    ctx.beginPath();
    ctx.ellipse(BIN.slimeKing.x, GROUND + 4, r * 1.6, r * 0.25, 0, 0, TAU);
    ctx.fill();
  } // (his shadow grows on the ground)
  if (T > 0.6 && T < BIN_LEN - 0.3) {
    ctx.save();
    ctx.globalAlpha = 0.65 * Math.min(1, (T - 0.6) * 2);
    ctx.font = '700 22px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText('Touche l’écran pour passer ⏭', W / 2, H - 22);
    ctx.restore();
  }
}
// the title card: an ink swash, the name in gold, its title, a gold line
function drawBossCard() {
  const C = G.bossCard;
  if (!C) return;
  const T = G.time - C.at;
  if (T < 0) return;
  if (T > 3.4) {
    G.bossCard = null;
    return;
  }
  const out = T > 2.8 ? 1 - (T - 2.8) / 0.6 : 1,
    sw = Math.min(1, T / 0.35),
    ez = 1 - Math.pow(1 - sw, 3),
    cx = W / 2,
    cy = H * 0.3;
  ctx.save();
  ctx.globalAlpha = out;
  // the swash of ink, with ragged ends
  const hw = 520 * ez;
  ctx.fillStyle = 'rgba(12,6,24,.82)';
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy - 6);
  for (let i = 0; i <= 20; i++) {
    const x = cx - hw + (2 * hw * i) / 20;
    ctx.lineTo(x, cy - 62 + Math.sin(i * 2.3) * 5);
  }
  ctx.lineTo(cx + hw + 30 * ez, cy + 4);
  for (let i = 20; i >= 0; i--) {
    const x = cx - hw + (2 * hw * i) / 20;
    ctx.lineTo(x, cy + 66 + Math.sin(i * 1.7) * 6);
  }
  ctx.lineTo(cx - hw - 30 * ez, cy + 8);
  ctx.closePath();
  ctx.fill();
  // the name, coming in big then settling
  const k = clamp((T - 0.15) / 0.35, 0, 1),
    sc = 1 + (1 - k) * 0.5 + Math.max(0, Math.sin(k * Math.PI)) * 0.06;
  if (k > 0) {
    ctx.save();
    ctx.translate(cx, cy + 4);
    ctx.scale(sc, sc);
    ctx.globalAlpha = out * k;
    ctx.font = '900 66px "Cinzel Decorative", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const gg = ctx.createLinearGradient(0, -30, 0, 30);
    gg.addColorStop(0, '#fff6c8');
    gg.addColorStop(0.5, '#f6c453');
    gg.addColorStop(1, '#b07a1a');
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#1a0a2a';
    ctx.strokeText(C.n, 0, 0);
    ctx.fillStyle = gg;
    ctx.fillText(C.n, 0, 0);
    ctx.restore();
  }
  // its title, and a gold line drawn from the middle
  const s2 = clamp((T - 0.5) / 0.4, 0, 1);
  if (s2 > 0) {
    ctx.globalAlpha = out * s2;
    ctx.font = 'italic 700 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e8dcff';
    ctx.fillText(C.sub, cx, cy + 50);
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 2.5;
    const lw = 300 * s2;
    ctx.beginPath();
    ctx.moveTo(cx - lw, cy + 30);
    ctx.lineTo(cx + lw, cy + 30);
    ctx.stroke();
    ctx.fillStyle = '#f6c453';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 24);
    ctx.lineTo(cx + 7, cy + 30);
    ctx.lineTo(cx, cy + 36);
    ctx.lineTo(cx - 7, cy + 30);
    ctx.closePath();
    ctx.fill();
  }
  // a gleam passes over it, and a few sparks
  if (T > 0.6 && T < 1.4) {
    const gx = cx - 600 + ((T - 0.6) / 0.8) * 1200;
    ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createLinearGradient(gx - 80, 0, gx + 80, 0);
    gl.addColorStop(0, 'rgba(255,240,200,0)');
    gl.addColorStop(0.5, `rgba(255,240,200,${0.35 * out})`);
    gl.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(cx - 560, cy - 70, 1120, 140);
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  if (T > 0.2 && T < 0.25 && !C.snd) {
    C.snd = 1;
    sfx('clash');
  }
}
function upBoss(e, dt, sf) {
  const D = EK[e.kind],
    B = e.boss,
    w = WZ[0];
  B.t += dt;
  B.hitCd = Math.max(0, B.hitCd - dt);
  e.swing = Math.max(0, e.swing - dt * 2);
  if (e.freeze > 0) {
    e.freeze -= dt;
    if (e.freeze <= 0) e.brittle = false;
    return;
  }
  const ratio = e.hp / e.max,
    slow = (e.slowT > 0 ? 0.5 : 1) * sf;
  if (e.kind === 'devourer') {
    upDevourer(e, dt);
    return;
  }
  if (e.kind === 'seraph') {
    upSeraph(e, dt, slow);
    return;
  }
  if (e.kind === 'slimeKing') {
    if (e.jvy || e.jy < 0) {
      e.jvy += 1800 * dt;
      e.jy += e.jvy * dt;
      e.x += B.hvx * dt;
      if (e.jy >= 0) {
        e.jy = 0;
        e.jvy = 0;
        G.shake = Math.max(G.shake, 12);
        sfx('thud');
        if (B.mega) {
          B.mega = 0;
          G.shake = 26;
          for (let k = 0; k < 3; k++)
            eShot('slime', e.x - 40, e.y - 120, w.x + rnd(-60, 120), GROUND - 60, 0.9 + k * 0.3);
          part('sring', e.x, GROUND, 0, 0, 0.6, 300, '#9dff9d');
          B.hvx = 0;
          e.jvy = -700;
          e.jy = -1;
          B.hvx = 260;
        }
        for (let k = 0; k < B.ph; k++)
          eShot('slime', e.x - 60, e.y - 110, w.x + rnd(-30, 60), GROUND - 70, 1.0 + k * 0.25);
        part('ring', e.x, GROUND, 0, 0, 0.5, 160, '#9dff9d');
        for (let i = 0; i < 10; i++)
          part(
            'smoke',
            e.x + rnd(-80, 80),
            GROUND - 6,
            rnd(-120, 120),
            rnd(-60, -10),
            0.7,
            rnd(14, 24),
            'rgba(120,220,120,.45)'
          );
      }
    } else {
      B.hop -= dt * slow;
      if (B.hop <= 0) {
        B.hop = 1.5 - B.ph * 0.3;
        B.n = (B.n || 0) + 1;
        if (B.ph >= 2 && B.n % 4 === 0) {
          B.mega = 1;
          e.jvy = -1300;
          e.jy = -1;
          const T = (2 * 1300) / 1800,
            tx = w.x + 330;
          B.hvx = (tx - e.x) / T;
          B.land = tx;
          sfx('boing');
        } else {
          e.jvy = -760;
          e.jy = -1;
          B.hvx = -rnd(110, 160) * slow;
        }
      }
    }
    e.y = GROUND + e.jy;
    if ((ratio < 0.66 && B.ph < 1) || (ratio < 0.33 && B.ph < 2)) {
      B.ph++;
      for (let i = 0; i < 4 + B.ph * 2; i++) {
        spawnEnemy('slime');
        const s = G.enemies[G.enemies.length - 1];
        s.x = e.x + rnd(-60, 60);
        s.y = GROUND - 60;
        s.air = true;
        s.vy = -500;
        s.vx = rnd(-200, 260);
      }
      e.jvy = -900;
      e.jy = -1;
      B.hvx = 320;
      sfx('splash');
    }
  } else if (e.kind === 'yetiKing') {
    const home = W - 360 - B.ph * 120;
    if (e.x > home) e.x -= D.spd * 2.5 * slow * dt;
    else {
      B.atk -= dt * slow;
      if (B.atk <= 0) {
        B.atk = ratio < 0.5 ? 1.7 : 2.5;
        e.swing = 1;
        if (ratio < 0.5) B.ph = 1;
        eShot('snow', e.x - 50, e.y - 180, w.x, GROUND - 80, 1.35);
        if (B.ph)
          later(0.35, () => {
            if (!e.dead) eShot('snow', e.x - 50, e.y - 180, w.x + 60, GROUND - 70, 1.0);
          });
        sfx('whoosh');
      }
    }
    B.ice = (B.ice || 4) - dt * slow;
    if (ratio < 0.7 && B.ice <= 0) {
      B.ice = B.ph ? 4 : 6;
      for (let k = 0; k < 4 + B.ph * 2; k++) {
        const x = w.x + rnd(-90, 260);
        later(0.25 + k * 0.18, () => {
          if (!e.dead) eShot('ice', x, -40, x, GROUND);
        });
      }
    }
    upBossArmor(e, B, ratio, 'fire');
    // after a roll (stopped or not) he backs off to his place
    if (B.retreat && !(B.roll > 0)) {
      e.x += 420 * dt * slow;
      e.swing = 0;
      if (Math.random() < 0.4)
        part('snow', e.x + 50, GROUND - rnd(0, 30), rnd(60, 160), rnd(-80, -20), 0.6, 4, '#fff');
      if (e.x >= home) {
        e.x = home;
        B.retreat = 0;
      }
      return;
    }
    // roll: he curls into a giant snowball and rolls at you; hit him hard to stop him
    if (B.roll > 0) {
      B.roll -= dt;
      e.x -= 300 * dt * slow;
      e.swing = 0;
      if (Math.random() < 0.5)
        part('snow', e.x + 60, GROUND - rnd(0, 40), rnd(40, 120), rnd(-80, -20), 0.6, 4, '#fff');
      if (B.chk >= e.max * 0.05) {
        B.roll = 0;
        B.retreat = 1;
        sfx('break');
        G.shake = 12;
        for (let i = 0; i < 4; i++)
          part(
            'star',
            e.x + rnd(-40, 40),
            e.y - e.h - rnd(0, 30),
            rnd(-60, 60),
            rnd(-80, -20),
            0.9,
            8,
            '#fff07a'
          );
      } else if (e.x < w.x + 200 + e.w / 2 + 10) {
        B.roll = 0;
        G.shake = 24;
        sfx('thud');
        if (w.shield > 0) {
          sfx('shield');
        } else hurtWizard();
        e.x += 160;
        B.retreat = 1;
      }
      return;
    }
    if (B.ph) {
      B.rollT = (B.rollT == null ? 5 : B.rollT) - dt * slow;
      if (B.rollT <= 0 && e.x <= home + 10) {
        B.rollT = 10;
        B.roll = 3.2;
        B.chk = 0;
        banner('Interromps-le !', 'Frappe-le fort');
        sfx('rumble');
      }
    }
    if (ratio < 0.35 && !B.adds) {
      B.adds = 1;
      for (let k = 0; k < 3; k++) {
        spawnEnemy('yeti');
        G.enemies[G.enemies.length - 1].x = W + 40 + k * 70;
      }
    }
    if (B.ph && Math.random() < dt * 0.5) {
      G.shake = Math.max(G.shake, 6);
      part('snow', rnd(0, W), -10, rnd(-60, 60), rnd(80, 160), 4, 5, '#fff');
    }
  } else if (e.kind === 'dragon') {
    upBossArmor(e, B, ratio, 'ice');
    // the dragon fights in patterns: volley, fire breath, meteors, a swoop and walls of fire
    if (ratio < 0.5 && !B.ph) {
      B.ph = 1;
      G.shake = 20;
      sfx('horn');
    }
    const PATS = B.ph
      ? ['breath', 'wall', 'meteor', 'inhale', 'volley', 'wall', 'breath', 'inhale']
      : ['volley', 'breath', 'volley', 'meteor', 'inhale', 'wall'];
    if (B.mega > 0) {
      // the mega fire breath: a huge stream of fire sweeping over you
      B.mega -= dt * slow;
      e.swing = 1;
      G.shake = Math.max(G.shake, 10);
      B.megaK = (B.megaK || 0) + dt * slow;
      while (B.megaK > 0.016) {
        B.megaK -= 0.016;
        const f = 1 - B.mega / 1.8,
          mx = e.x - 80,
          my = e.y - e.h / 2 + 18;
        eShot(
          'fire',
          mx,
          my + rnd(-20, 20),
          w.x + 260 - f * 420 + rnd(-200, 200),
          GROUND - rnd(-40, 420)
        );
        /* a wide cone */ const s2 = G.eprojs[G.eprojs.length - 1];
        s2.r = 32;
        s2.vx *= 1.25;
        s2.vy *= 1.25;
        s2.hp = 3;
      } // a flood of fire: each fireball takes 3 hits, only the shield stops it
      if (Math.random() < 0.3) sfx('fireup');
      if (B.mega <= 0) {
        B.mega = 0;
        B.pat = null;
        B.patT = 1.8;
      }
      return;
    }
    if (B.inhale > 0) {
      // he opens his jaws wide and draws energy in; hit him hard to interrupt him, or he unleashes a mega fire breath
      B.inhale -= dt * slow;
      e.swing = 0;
      const [mx, my] = [e.x - 80, e.y - e.h / 2 + 18];
      for (let i = 0; i < 3; i++) {
        const a = rnd(0, TAU),
          r = rnd(160, 380);
        part(
          'spark',
          mx + Math.cos(a) * r,
          my + Math.sin(a) * r,
          -Math.cos(a) * r * 2.4,
          -Math.sin(a) * r * 2.4,
          0.4,
          rnd(3, 6),
          Math.random() < 0.5 ? '#ffb36b' : '#fff3a0'
        );
      }
      G.shake = Math.max(G.shake, 3 + 6 * (1 - B.inhale / 3.2));
      if (B.chk >= e.max * 0.04) {
        B.inhale = 0;
        B.pat = null;
        B.patT = 1.8;
        e.stun = 1;
        sfx('break');
        G.shake = 14;
        burst(mx, my, '#ffb36b', 30, 360);
        for (let i = 0; i < 8; i++)
          part(
            'smoke',
            mx,
            my,
            rnd(-80, 80),
            rnd(-120, -40),
            1.2,
            rnd(12, 20),
            'rgba(60,50,50,.6)'
          );
      } else if (B.inhale <= 0) {
        B.inhale = 0;
        B.mega = 1.8;
        B.megaK = 0;
        banner('Lève ton bouclier !', '');
        G.flash = 0.35;
        G.shake = 26;
        sfx('horn');
        sfx('fireup');
      }
      return;
    }
    const tx = W - 300 + Math.sin(B.t * 0.7) * 120,
      ty = 330 + Math.sin(B.t * 1.3) * 90;
    e.x += (tx - e.x) * Math.min(1, dt * 1.2 * slow);
    e.y += (ty - e.y) * Math.min(1, dt * 1.5 * slow);
    e.cruise = e.y;
    e.dir = -1;
    if (e.x > W - 80) return;
    if (!B.pat) {
      B.patT = (B.patT == null ? 2.5 : B.patT) - dt * slow;
      if (B.patT <= 0) {
        B.pi = (B.pi || 0) + 1;
        B.pat = PATS[B.pi % PATS.length];
        B.pt = 0;
        B.k = 0;
        if (B.ph && B.pi % 3 === 0)
          for (let i = 0; i < 2; i++) {
            spawnEnemy('imp');
            G.enemies[G.enemies.length - 1].x = e.x + rnd(-40, 40);
          }
      }
      return;
    }
    B.pt += dt * slow;
    const mouth = () => [e.x - 80, e.y - e.h / 2 + 18];
    if (B.pat === 'volley') {
      const n = B.ph ? 5 : 3;
      if (B.pt > 0.3 + B.k * 0.35 && B.k < n) {
        B.k++;
        e.swing = 1;
        const [mx, my] = mouth();
        eShot('fire', mx, my, w.x + rnd(-40, 90), GROUND - rnd(20, 150));
        sfx('boom');
      }
      if (B.k >= n && B.pt > 0.4 + n * 0.35) {
        B.pat = null;
        B.patT = B.ph ? 1.4 : 2.2;
      }
    } else if (B.pat === 'breath') {
      if (B.k === 0) {
        B.k = 1;
        B.charge = 1.3;
        sfx('fireup');
      }
      if (B.charge > 0) {
        B.charge -= dt * slow;
        if (Math.random() < 0.6) {
          const [mx, my] = mouth();
          part(
            'fire',
            mx + rnd(-30, 30),
            my + rnd(-20, 20),
            rnd(40, 120),
            rnd(-20, 20),
            0.4,
            8,
            'orange'
          );
        }
        return;
      }
      // the breath sweeps over the wizard: it starts a bit in front, crosses him and ends just behind
      const n = B.ph ? 18 : 14,
        st = Math.floor((B.pt - 1.3) / 0.075);
      if (st >= B.k - 1 && B.k - 1 < n) {
        const i = B.k - 1;
        B.k++;
        e.swing = 1;
        const [mx, my] = mouth(),
          f = i / (n - 1);
        eShot('fire', mx, my, w.x + 200 - f * 300 + rnd(-70, 70), GROUND - rnd(10, 160));
        G.eprojs[G.eprojs.length - 1].r = 20;
        if (i % 3 === 0) sfx('fireup');
      }
      if (B.k - 1 >= n) {
        B.pat = null;
        B.patT = B.ph ? 1.4 : 2.2;
      }
    } else if (B.pat === 'meteor') {
      // meteorites aimed at the wizard (most of them right on him, a few just around): shoot them down!
      if (B.k === 0) {
        B.k = 1;
        G.shake = 14;
        sfx('horn');
        e.swing = 1;
        const n = B.ph ? 6 : 4;
        for (let k = 0; k < n; k++)
          later(0.6 + k * 0.5, () => {
            if (e.dead) return;
            const x = WZ[0].x + (k % 3 === 2 ? rnd(-200, 200) : rnd(-75, 75));
            eShot('meteor', W / 2 + rnd(-120, 120), -60, x, GROUND - 40);
          });
      }
      if (B.pt > 1 + (B.ph ? 6 : 4) * 0.5) {
        B.pat = null;
        B.patT = B.ph ? 1.2 : 2;
      }
    } else if (B.pat === 'inhale') {
      B.inhale = 3.2;
      B.chk = 0;
      banner('Interromps-le !', 'Frappe-le fort');
      sfx('rumble');
      B.pat = 'inhaling';
    } else if (B.pat === 'wall') {
      if (B.k === 0) {
        B.k = 1;
        spawnEnemy('flameWall');
        const f = G.enemies[G.enemies.length - 1];
        f.x = W - 40;
        sfx('fireup');
        e.swing = 1;
      }
      if (B.pt > 1.2) {
        B.pat = null;
        B.patT = B.ph ? 1.6 : 2.4;
      }
    } else {
      B.pat = null;
      B.patT = 1;
    }
  }
  const minX = w.x + 200 + e.w / 2;
  if (e.x < minX && !D.fly) {
    e.x = minX;
    if (B.hitCd <= 0) {
      B.hitCd = 2;
      hurtWizard();
      if (e.kind === 'slimeKing') {
        e.jvy = -900;
        e.jy = -1;
        B.hvx = 380;
      }
    }
  }
}
function bossDeath(e) {
  if (e.kind === 'devourer') {
    devourerDeath(e);
    return;
  }
  G.boss = null;
  G.slowmo = 1.4;
  G.flash = 0.9;
  G.shake = 30;
  G.hitstop = 0.15;
  for (let i = 0; i < 6; i++)
    later(i * 0.15, () => {
      aoeFx(
        e.x + rnd(-80, 80),
        e.y - e.h / 2 + rnd(-60, 60),
        90,
        ['#fff07a', '#ff8a3d', '#62f0dd', '#ff6fae'][i % 4]
      );
      sfx('boom');
    });
  for (let i = 0; i < 14; i++) addCoin(e.x, e.y - e.h / 2, rnd(-300, 300), rnd(-600, -250));
  banner(EK[e.kind].n + ' est vaincu !', '');
  sfx('win');
}
// Explosion look only (no damage), used by boss deaths and big impacts.
function aoeFx(x, y, R, col) {
  part('sring', x, y, 0, 0, 0.5, R, col);
  burst(x, y, col, 26, R * 4, 'spark', 6);
  for (let i = 0; i < 8; i++)
    part('fire', x, y, rnd(-R, R) * 2, rnd(-R, R) * 2, rnd(0.4, 0.8), rnd(12, 24), 'orange', {
      drag: 2.5,
    });
  G.lights.push({ x, y, r: R * 2.2, c: col, l: 0.4, ml: 0.4 });
}

/* levels */
/* ----- v3.2 : monstres de soutien, chevalier d'élite et variantes par biome ----- */
Object.assign(EK, {
  shaman: {
    n: 'Chaman gobelin',
    hp: 70,
    spd: 48,
    w: 46,
    h: 74,
    rad: 24,
    pow: 8,
    col: '#7ac46a',
    ranged: 1,
    support: 'heal',
    tip: 'Le chaman soigne les monstres autour de lui : élimine-le en premier !',
  },
  totem: {
    n: 'Totem de purification',
    hp: 150,
    spd: 38,
    w: 46,
    h: 100,
    rad: 24,
    pow: 6,
    col: '#62f0dd',
    ranged: 1,
    support: 'cleanse',
    imm: ['burn', 'freeze', 'pois'],
    tip: 'Le totem enlève les malus des monstres autour de lui et les protège un moment. Casse-le vite !',
  },
  flameWall: {
    n: 'Mur de flammes',
    hp: 260,
    spd: 110,
    nokb: true,
    w: 70,
    h: 150,
    rad: 34,
    pow: 14,
    col: '#ff8a3d',
    imm: [
      'burn',
      'stun',
      'bubble',
      'poss',
      'charm',
      'fear',
      'happy',
      'moonwalk',
      'air',
      'hug',
      'shrink',
      'dance',
      'cocoon',
    ],
    weak: 'ice',
    tip: 'Un mur de feu avance vers toi : éteins-le avant qu’il arrive !',
  },
  paladin: {
    n: "Chevalier d'élite",
    hp: 170,
    spd: 34,
    w: 62,
    h: 104,
    rad: 32,
    pow: 18,
    col: '#e8ecf4',
    guard: 120,
    tip: 'Sa garde bloque tous les dégâts. Brise-la avec un gros coup… ou avec plein de petits coups ! Quand elle casse, il est sonné et prend beaucoup plus de dégâts.',
  },
});
// biome variants: same behaviour, new look and new strengths
const VARIANT = (base, o) => {
  const v = Object.assign({}, EK[base], { base, tip: undefined }, o);
  if (o.hpMul) v.hp = EK[base].hp * o.hpMul;
  return v;
};
Object.assign(EK, {
  frostGloubi: VARIANT('slime', {
    n: 'Gloubi givré',
    hpMul: 1.2,
    imm: ['freeze'],
    weak: 'fire',
    tint: 'hue-rotate(150deg) saturate(.7) brightness(1.25)',
    fx: 'frost',
    tip: 'Le gloubi givré ne gèle pas, mais il fond au feu !',
  }),
  frostBat: VARIANT('bat', {
    n: 'Chauve-souris de glace',
    imm: ['freeze'],
    weak: 'fire',
    tint: 'hue-rotate(170deg) brightness(1.6) saturate(.8)',
    fx: 'frost',
  }),
  magmaGloubi: VARIANT('slime', {
    n: 'Gloubi de magma',
    hpMul: 1.3,
    imm: ['burn'],
    weak: 'ice',
    tint: 'hue-rotate(-95deg) saturate(1.8) brightness(1.05)',
    fx: 'fire',
    tip: 'Le gloubi de magma ne brûle pas, mais la glace le durcit et le casse !',
  }),
  emberBat: VARIANT('bat', {
    n: 'Chauve-souris de braise',
    imm: ['burn'],
    weak: 'ice',
    tint: 'hue-rotate(-60deg) saturate(2.4) brightness(1.5)',
    fx: 'fire',
  }),
  ashShroom: VARIANT('shroom', {
    n: 'Champignon de cendre',
    imm: ['burn'],
    split: 'shroomlet',
    tint: 'grayscale(.7) brightness(.85) sepia(.4)',
    fx: 'ember',
  }),
  fireYeti: VARIANT('yeti', {
    n: 'Yéti de feu',
    hp: 150,
    imm: ['burn'],
    weak: 'ice',
    col: '#ff8a3d',
    pal: 'fire',
    fx: 'fire',
    tip: 'Le yéti de feu ne brûle jamais, mais la glace l’éteint !',
  }),
});
// the heavens: angels instead of monsters
Object.assign(EK, {
  cherub: {
    n: 'Chérubin',
    hp: 120,
    spd: 70,
    w: 58,
    h: 58,
    rad: 28,
    pow: 10,
    fly: 1,
    col: '#ffd76e',
    imm: ['charm', 'fear'],
    tip: 'Les chérubins sont des yeux ailés : ils volent vite, vise-les en hauteur !',
  },
  sEye: {
    n: 'Œil gardien',
    noDebuff: 1,
    hp: 90,
    spd: 0,
    w: 70,
    h: 70,
    rad: 36,
    pow: 0,
    fly: 1,
    col: '#ffd76e',
    sEye: 1,
  },
  sWheel: {
    n: 'Roue de feu',
    noDebuff: 1,
    hp: 80,
    spd: 0,
    w: 150,
    h: 150,
    rad: 70,
    pow: 0,
    col: '#ffd76e',
    sWheel: 1,
    nokb: 1,
  },
  soul: VARIANT('specter', {
    n: 'Âme lumineuse',
    hpMul: 1.3,
    tint: 'sepia(1) saturate(2.6) hue-rotate(2deg) brightness(1.35)',
  }),
  seraph: {
    n: 'Le Séraphin',
    noDebuff: 1,
    hp: 60000,
    spd: 0,
    w: 220,
    h: 220,
    rad: 110,
    pow: 2,
    fly: 1,
    col: '#ffd76e',
    boss: 1,
    imm: BOSSIMM.concat('freeze', 'burn', 'pois'),
  },
});
const BIOME = {
  heaven: { specter: 'soul', golem: 'golem' },
  snow: { gloubi: 'frostGloubi', bat: 'frostBat' },
  volcano: { yeti: 'fireYeti', bat: 'emberBat', gloubi: 'magmaGloubi', shroom: 'ashShroom' },
};
function biomeKind(kind) {
  const th = G.sub === 'adv' && G.level ? G.level.theme : null,
    m = th && BIOME[th];
  return (m && m[kind]) || kind;
}

// support monsters: the shaman heals, the totem cleanses and protects
function supportAct(e, D, dt, sf) {
  e.supT = (e.supT == null ? 1.5 : e.supT) - dt * sf;
  e.glow = Math.max(0, (e.glow || 0) - dt * 2);
  if (e.supT > 0) return;
  const R = D.support === 'heal' ? 280 : 250,
    who = G.enemies.filter(
      o =>
        o !== e &&
        !o.dead &&
        !o.charmed &&
        EK[o.kind] &&
        !EK[o.kind].dummy &&
        Math.hypot(o.x - e.x, o.y - e.y) < R
    );
  if (D.support === 'heal') {
    const hurt = who.filter(o => o.hp < o.max * 0.97);
    if (!hurt.length) {
      e.supT = 0.6;
      return;
    }
    e.supT = 3.2;
    e.swing = 1;
    e.glow = 1;
    for (const o of hurt) {
      const amt = o.max * (EK[o.kind].boss ? 0.02 : 0.25);
      o.hp = Math.min(o.max, o.hp + amt);
      for (let k = 1; k < 8; k++) {
        const f = k / 8;
        part(
          'spark',
          e.x + (o.x - e.x) * f,
          e.y - e.h + 10 + (o.y - o.h / 2 - e.y + e.h - 10) * f,
          0,
          -20,
          0.45,
          4,
          '#8dff7a',
          { drag: 1 }
        );
      }
      for (let i = 0; i < 6; i++)
        part(
          'heart',
          o.x + rnd(-14, 14),
          o.y - o.h / 2,
          rnd(-30, 30),
          rnd(-120, -60),
          0.8,
          7,
          '#8dff7a',
          { g: -40 }
        );
    }
    sfx('potion');
  } else {
    const deb = who.filter(
      o =>
        o.burn > 0 ||
        o.freeze > 0 ||
        o.pois > 0 ||
        o.slowT > 0 ||
        o.stun > 0 ||
        o.bubble > 0 ||
        o.brittle
    );
    e.supT = deb.length ? 2.6 : 0.5;
    if (!deb.length) return;
    e.swing = 1;
    e.glow = 1;
    part('sring', e.x, e.y - e.h / 2, 0, 0, 0.5, R, '#62f0dd');
    for (const o of deb) {
      cleanse(o);
      o.ward = 1.6;
      for (let i = 0; i < 6; i++)
        part(
          'spark',
          o.x + rnd(-16, 16),
          o.y - o.h / 2 + rnd(-16, 16),
          rnd(-60, 60),
          rnd(-90, -20),
          0.6,
          4,
          '#9ffff0',
          { drag: 2 }
        );
    }
    sfx('shield');
  }
}
function cleanse(o) {
  o.burn = 0;
  o.burnS = 0;
  o.freeze = 0;
  o.brittle = false;
  o.pois = 0;
  o.slowT = 0;
  o.stun = 0;
  if (o.bubble > 0) o.bubble = 0;
}
// paladin guard: blocks all damage; big hits or many small hits break it
function guardHit(e, D, d) {
  const k = e.max / D.hp;
  if (e.gmax == null) {
    e.gmax = D.guard * k;
    e.guard = e.gmax;
  }
  if (e.gBroken) {
    if (G.time < e.gBroken) return d * 1.6;
    e.gBroken = 0;
    e.guard = e.gmax;
  }
  const chip = Math.max(d, e.gmax * 0.035);
  e.guard -= chip;
  e.gHit = 0.15;
  part(
    'spark',
    e.x - 20 * (e.dir || -1),
    e.y - e.h * 0.55,
    rnd(-120, 120),
    rnd(-160, -40),
    0.3,
    3,
    '#e8f4ff',
    { drag: 3 }
  );
  if (e.guard <= 0) {
    e.guard = 0;
    e.gBroken = G.time + 3.5;
    e.stun = Math.max(e.stun || 0, 1.8);
    sfx('break');
    G.shake = Math.max(G.shake, 8);
    for (let i = 0; i < 16; i++)
      part('chunk', e.x, e.y - e.h * 0.55, rnd(-260, 260), rnd(-320, -80), 1, 0, '#c9d2e2', {
        g: 900,
        w: rnd(5, 10),
        h: rnd(4, 8),
        vr: rnd(-10, 10),
      });
  } else if (!(e.gTxt > G.time)) {
    e.gTxt = G.time + 0.7;
    sfx('clash');
  }
  return 0;
}

const WORLDS = [
  { id: 'forest', n: 'La forêt enchantée', c: '#6fe36b' },
  { id: 'snow', n: 'Les montagnes gelées', c: '#9fe3ff' },
  { id: 'volcano', n: 'Le volcan du dragon', c: '#ff8a3d' },
  { id: 'void', n: 'Le Néant (stage bonus)', c: '#b04dff', bonus: 1 },
  { id: 'heaven', n: 'Les Cieux (secret)', c: '#ffd76e', bonus: 1 },
];
const LAYOUTS = {
  open: add => {
    add('barrel', 640, GROUND - 62, 46, 62, 40);
    add('barrel', 688, GROUND - 62, 46, 62, 40);
    add('vase', 664, GROUND - 106, 34, 44, 12);
    add('crate', 1180, GROUND - 56, 56, 56, 30);
    add('vase', 1191, GROUND - 100, 34, 44, 12);
  },
  barricade: add => {
    for (let col = 0; col < 2; col++)
      for (let row = 0; row < 5; row++)
        add('brick', 520 + col * 46, GROUND - (row + 1) * 31, 46, 31, 28);
    add('vase', 548, GROUND - 155 - 44, 34, 44, 12);
    add('crate', 1050, GROUND - 56, 56, 56, 30);
    add('crate', 1108, GROUND - 56, 56, 56, 30);
    add('crate', 1079, GROUND - 112, 56, 56, 30);
  },
  towers: add => {
    for (const bx of [700, 1120])
      for (let col = 0; col < 2; col++)
        for (let row = 0; row < 6; row++)
          add('brick', bx + col * 46, GROUND - (row + 1) * 31, 46, 31, 28);
    add('vase', 728, GROUND - 186 - 44, 34, 44, 12);
    add('vase', 1148, GROUND - 186 - 44, 34, 44, 12);
    add('barrel', 450, GROUND - 62, 46, 62, 40);
  },
  ruins: add => {
    add('pillar', 860, GROUND - 170, 54, 170, 170, { stack: false });
    add('pillar', 1260, GROUND - 170, 54, 170, 170, { stack: false });
    add('slab', 830, GROUND - 196, 510, 26, 200, { stack: false });
    add('vase', 960, GROUND - 240, 34, 44, 12);
    add('vase', 1100, GROUND - 240, 34, 44, 12);
    add('vase', 1220, GROUND - 240, 34, 44, 12);
    add('crate', 560, GROUND - 56, 56, 56, 30);
  },
  void: add => {},
  heaven: add => {},
  boss: add => {
    add('pillar', 560, GROUND - 120, 44, 120, 120, { stack: false });
    add('vase', 565, GROUND - 164, 34, 44, 12);
  },
};
const LV_ = (world, name, layout, waves, tip, extra) =>
  Object.assign(
    {
      world,
      name,
      layout,
      waves: waves.map(s =>
        s.split(' ').map(p => {
          const [k, n] = p.split(':');
          return [k, +n || 1];
        })
      ),
      tip,
    },
    extra || {}
  );
const LEVELS = [
  LV_(
    0,
    "L'orée du bois",
    'open',
    ['slime:4', 'slime:4 goblin:2'],
    'Clique sur les monstres pour leur lancer ton sort. Ne les laisse pas toucher ton sorcier !'
  ),
  LV_(
    0,
    'Le sentier des champignons',
    'open',
    ['shroom:3 slime:3', 'shroom:4 goblin:3'],
    EK.shroom.tip
  ),
  LV_(
    0,
    'Le pont des chauves-souris',
    'barricade',
    ['bat:4 slime:3', 'bat:5 goblin:3', 'bat:6 shroom:3'],
    'Les chauves-souris volent au-dessus des murs : vise en hauteur !'
  ),
  LV_(
    0,
    'Le camp des gobelins',
    'towers',
    ['goblin:4 shieldgob:2', 'shieldgob:4 bat:3', 'shieldgob:4 goblin:4 golem:1'],
    EK.shieldgob.tip
  ),
  LV_(
    0,
    'Le trône du Roi Gloubi',
    'boss',
    ['slime:6', 'slimeKing:1'],
    'Le Roi Gloubi saute vers toi et se divise quand il est blessé !',
    { boss: 1 }
  ),
  LV_(1, 'Le col glacé', 'open', ['yeti:2 slime:4', 'yeti:3 bat:4 shaman:1'], EK.yeti.tip),
  LV_(
    1,
    'La forteresse de glace',
    'ruins',
    ['knight:2 goblin:3', 'knight:3 shieldgob:3 shaman:1', 'paladin:1 knight:3 yeti:2'],
    EK.knight.tip
  ),
  LV_(
    1,
    'Le cimetière des neiges',
    'open',
    ['specter:3 bat:3', 'specter:4 knight:2 totem:1', 'specter:5 yeti:2 shaman:1'],
    EK.specter.tip
  ),
  LV_(
    1,
    "L'avalanche",
    'barricade',
    [
      'yeti:4 shroom:4',
      'knight:3 specter:3 golem:1 totem:1',
      'yeti:4 shieldgob:4 golem:1 paladin:1',
    ],
    'Tout le monde arrive en même temps : prépare un sort qui touche beaucoup de monstres !'
  ),
  LV_(
    1,
    'La grotte du Grand Yéti',
    'boss',
    ['yeti:3 bat:4', 'yetiKing:1'],
    'Le Grand Yéti lance des boules de neige : tire dessus pour les casser, ou utilise un bouclier !',
    { boss: 1 }
  ),
  LV_(
    2,
    'Les rivières de lave',
    'open',
    ['imp:5 bat:3 yeti:1', 'imp:6 goblin:4 shaman:1'],
    EK.imp.tip
  ),
  LV_(
    2,
    'Le pont de basalte',
    'towers',
    ['imp:4 knight:3', 'shieldgob:4 imp:4 totem:1', 'paladin:1 knight:3 specter:3'],
    'Diablotins et chevaliers ensemble : un sort de glace bien lourd marche sur les deux !'
  ),
  LV_(
    2,
    'La forge des chevaliers',
    'ruins',
    ['knight:5 shroom:4', 'paladin:2 golem:1 shaman:1', 'imp:6 specter:4 knight:3 totem:1'],
    'Les chevaliers sont nombreux : le parpaing, la flèche et la foudre traversent leur armure.'
  ),
  LV_(
    2,
    'Le cratère',
    'barricade',
    ['imp:6 yeti:3 specter:3', 'golem:2 shieldgob:5 shaman:2', 'imp:8 paladin:2 golem:2 totem:1'],
    'Le dernier combat avant le dragon. Bonne chance !'
  ),
  LV_(
    2,
    'Le nid du dragon',
    'boss',
    ['imp:6 specter:3', 'dragon:1'],
    'Le dragon crache des boules de feu et appelle des diablotins quand il se fâche. La glace lui fait très mal !',
    { boss: 1 }
  ),
  LV_(
    3,
    "Le Dévoreur d'Étoiles",
    'void',
    ['goblin:3 imp:3', 'devourer:1'],
    'Tu es au centre : les monstres arrivent des deux côtés ! Casse les yeux du Dévoreur pour toucher son cœur, et frappe les tentacules quand ils se lèvent.',
    { boss: 1, center: 1 }
  ),
  LV_(
    4,
    'Le Trône céleste',
    'heaven',
    ['cherub:5 specter:3', 'cherub:4 specter:4 golem:1', 'seraph:1'],
    'Le Séraphin a trois phases. Tire sur ses plumes, lève ton bouclier (✦) contre ses rayons, et frappe-le fort quand il chante pour l’interrompre !',
    { boss: 1, secret: 1, center: 1 }
  ),
];
LEVELS.forEach((L, i) => {
  L.i = i;
  L.id = 'l' + (i + 1);
  L.theme = WORLDS[L.world].id;
  L.mul = 1 + i * 0.11;
  if (L.secret) {
    L.mul = 10;
    L.elite = 2;
    return;
  }
  if (L.center) {
    L.mul = 1.9;
    L.elite = 1;
    return;
  }
  L.elite = i < 3 ? 0 : i < 5 ? 1 : i < 10 ? 2 : 3;
  if (i > 0)
    L.waves = L.waves.map(wv =>
      wv.map(([k, n]) => [k, EK[k].boss ? n : Math.ceil(n * (i >= 10 ? 1.8 : i >= 5 ? 1.6 : 1.4))])
    );
  if (i >= 3)
    L.waves.forEach(
      (wv, j) =>
        j > 0 && !wv.some(([k]) => EK[k].boss) && wv.push(['archer', 1 + (i >= 8) + (i >= 12)])
    );
});
let ADV = store.get('sw_adv', { stars: {} });
if (!ADV || !ADV.stars) ADV = { stars: {} };
if (!ADV.hstars) ADV.hstars = {};
// 5.0.0 unlocks (flag unl5 in the save): the Mage noir comes with the Devourer of stars (l16) in normal mode, the Codex
// after the end credits (cxGot, set by finEnd). An old save keeps what it had: l16 beaten in normal or the credits seen
// (halo) → the Codex; l16 beaten in hard → the Mage noir, its scene already seen (dkScene). l16 beaten in normal only:
// the Mage noir now, and its reward scene once, back on the map (darkSceneOnce, menu.js).
function unlocks5(A) {
  if (A.unl5) return;
  A.cxGot = (A.stars.l16 || 0) > 0 || !!A.halo;
  A.finSeen = !!A.halo;
  A.dkScene = ((A.hstars || {}).l16 || 0) > 0;
  A.unl5 = 1;
  store.set('sw_adv', A);
}
unlocks5(ADV);
const codexUnlocked = () => !!ADV.cxGot;
const hardUnlocked = () => (ADV.stars.l16 || 0) > 0;
const curStars = () => (ADV.hard && hardUnlocked() ? ADV.hstars : ADV.stars);
/* ----- défis bonus et robes (v4.6) ----- */
// Each world, once finished, opens a bonus challenge on the map: a funny but tricky mini-game.
// Winning it gives a wizard robe; every robe you own lets the wand take a little more heat (+10 % each).
const SKINS = {
  mousse: { n: 'Robe de mousse', c: '#3f9a46', ic: '🍃', cuff: '#8be36b' },
  givre: { n: 'Robe de givre', c: '#6fb8e8', ic: '❄️', cuff: '#ffffff' },
  magma: { n: 'Robe de magma', c: '#3a1712', ic: '🌋', cuff: '#ff8a2a' },
  cosmos: { n: 'Robe cosmique', c: '#24124a', ic: '🌌', cuff: '#ffe28a' },
  celeste: { n: 'Robe céleste', c: '#fff3d6', ic: '🪽', cuff: '#d8b04a', cape: '#9cc8f0' },
  devore: { n: 'Robe du Séraphin dévoré', c: '#3a1a5c', ic: '👁️', cuff: '#c9a6ff' }, // (4.7.3: the choir's bonus level)
  // two secret pyjamas, for the little cousins: a wizard named Amélia (or Amelia) wears the unicorn, one named Robin the blue monster
  licorne: {
    n: 'Pyjama licorne d’Amélia',
    c: '#f2d8ef',
    ic: '🦄',
    cuff: '#f59ac4',
    cape: '#c9a8ec',
    egg: 'amelia',
  },
  monstre: { n: 'Pyjama monstre de Robin', c: '#5aa6ef', ic: '👾', cuff: '#2f6cb8', egg: 'robin' },
};
const BONUS = [
  {
    id: 'b1',
    w: 0,
    at: 'l5',
    game: 'jongle',
    skin: 'mousse',
    pos: [560, 735],
    ic: '🧺',
    n: 'Le Panier à Gloubis',
    rec: 'b1c',
    d: 'Les Gloubis tombent des arbres : cours avec ton panier sur la tête pour les attraper tous (flèches ou côtés de l’écran ; Espace ou deux appuis pour foncer). Tiens 60 secondes sans en laisser tomber trois !',
  },
  {
    id: 'b2',
    w: 1,
    at: 'l10',
    game: 'curling',
    skin: 'givre',
    pos: [1040, 190],
    ic: '🥌',
    n: 'Le Curling du Yéti',
    d: 'Lance 6 pierres sur la glace jusqu’à la cible. Garde appuyé pour choisir la force, puis garde appuyé pendant que la pierre glisse pour que le Yéti balaie. Fais au moins 14 points !',
  },
  {
    id: 'b3',
    w: 2,
    at: 'l15',
    game: 'simon',
    skin: 'magma',
    pos: [1475, 610],
    ic: '🌋',
    n: 'Le Simon des volcans',
    d: 'Les volcans chantent une mélodie : rejoue-la dans le même ordre. Elle s’allonge à chaque tour, et les volcans changent de place ! Rejoue une mélodie de 9 notes pour gagner.',
  },
  {
    id: 'b4',
    w: 3,
    at: 'l16',
    game: 'billard',
    skin: 'cosmos',
    pos: [120, 560],
    ic: '🪐',
    n: 'Le Billard cosmique',
    d: 'Tire ta comète comme avec un lance-pierre : les planètes courbent sa route. Attrape toutes les étoiles de chaque galaxie : tu as une comète et demie par étoile. 3 galaxies à vider !',
  },
  {
    id: 'b5',
    w: 4,
    at: 'l17',
    game: 'chorale',
    skin: 'celeste',
    pos: [1075, 860],
    ic: '🎶',
    n: 'La Chorale des chérubins',
    d: 'Deux minutes de musique céleste : les flèches tombent sur les 4 flèches du bas. Touche la bonne au bon moment (ou les touches D F J K, réglables dans les Options) : c’est toi qui joues la mélodie ! Fais au moins 80 % de précision.',
  },
  // the choir's bonus level (4.7.3): it opens once the choir has been won; no building of its own on the map, it is played from the temple
  {
    id: 'b6',
    w: 4,
    at: 'l17',
    parent: 'b5',
    game: 'chorale',
    song: 'devore',
    skin: 'devore',
    pos: [1075, 860],
    ic: '👁️',
    n: 'Le Séraphin Dévoré',
    rec: 'b6',
    d: 'Niveau bonus de la Chorale : le Dévoreur d’étoiles a mangé le Séraphin, et les chérubins chantent maintenant pour lui. Deux minutes et demie d’ange et de démon : joue la mélodie sur les 4 flèches, et tiens bon dans la Dévoration ! Fais au moins 80 % de précision.',
  },
];
const robesOwned = () => Object.keys(ADV.robes || {}).filter(k => SKINS[k]).length;
const heatCap = () => 1 + 0.1 * robesOwned();
// the heat a shot adds, for this wizard: every robe owned lets the player's wand take a little more
const heatMul = w => (w === WZ[0] && G.mode !== 'duel' ? 1 / heatCap() : 1);
// the secret pyjama a wizard's name gives (accents and capitals do not matter), or null
const eggSkin = w => {
  const n = ((w && w.name) || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
  for (const k in SKINS) if (SKINS[k].egg && SKINS[k].egg === n) return k;
  return null;
};
// the robe a wizard wears: a secret pyjama first, then a bonus robe that was won
const wSkin = w =>
  eggSkin(w) || (w && w.skin && SKINS[w.skin] && (ADV.robes || {})[w.skin] ? w.skin : null);
const robeCol = w => {
  const k = wSkin(w);
  return k ? SKINS[k].c : (w && w.robe) || '#6b4cff';
};
const bonusOpen = B =>
  B.parent
    ? !!(ADV.robes || {})[BONUS.find(p => p.id === B.parent).skin]
    : B.at === 'l17'
      ? (ADV.stars.l17 || 0) > 0 || ((ADV.hstars || {}).l17 || 0) > 0
      : (ADV.stars[B.at] || 0) > 0 || ((ADV.hstars || {})[B.at] || 0) > 0;
// ---- the bonus robes: each one has its pattern and hem, its hat, something behind the wizard and a little magic in the air ----
// (all in the wizard's own frame: the hem at y = 0, the shoulders at -74, the head at -88, the hat brim at -98, the hat tip near -168)
const SK_ROBE = c => {
  c.beginPath();
  c.moveTo(-36, 0);
  c.quadraticCurveTo(-24, -40, -16, -74);
  c.lineTo(16, -74);
  c.quadraticCurveTo(24, -40, 36, 0);
  c.closePath();
};
function skLeaf(c, x, y, a, L, col, vein) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0);
  c.quadraticCurveTo(L * 0.5, L * 0.42, 0, 0);
  c.fill();
  c.strokeStyle = vein;
  c.lineWidth = 0.9;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(L * 0.85, 0);
  c.stroke();
  c.restore();
}
function skFlake(c, x, y, r, a) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.moveTo(0, 0);
    c.lineTo(r, 0);
    c.moveTo(r * 0.55, 0);
    c.lineTo(r * 0.8, -r * 0.22);
    c.moveTo(r * 0.55, 0);
    c.lineTo(r * 0.8, r * 0.22);
  }
  c.stroke();
  c.restore();
}
function skSpark(c, x, y, r) {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fill();
}
// behind the wizard
function skinBack(c, k, t) {
  if (k === 'celeste') {
    // two feathered wings, beating slowly
    for (const sd of [-1, 1]) {
      c.save();
      c.translate(sd * 10, -52);
      c.scale(sd * 1.45, 1.4);
      c.rotate(Math.sin(t * 2.4) * 0.12);
      // long flight feathers fanning out, then a row of small round ones over their roots
      for (let f = 0; f < 5; f++) {
        const a = Math.PI - 0.5 + f * 0.32,
          L = 50 - Math.abs(f - 2) * 6; // from out-and-down to out-and-up
        c.save();
        c.rotate(a);
        c.fillStyle = f % 2 ? '#fff6dc' : '#f8e6b8';
        c.strokeStyle = '#b88a2e';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, -3);
        c.bezierCurveTo(L * 0.35, -13, L * 0.8, -11, L, -2);
        c.bezierCurveTo(L * 0.8, 7, L * 0.35, 9, 0, 5);
        c.closePath();
        c.fill();
        c.stroke();
        c.strokeStyle = 'rgba(184,138,46,.55)';
        c.lineWidth = 0.8;
        c.beginPath();
        c.moveTo(3, 1);
        c.lineTo(L * 0.9, -1);
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#b88a2e';
      c.lineWidth = 1.8;
      for (let f = 0; f < 4; f++) {
        const a = Math.PI - 0.15 + f * 0.32;
        c.beginPath();
        c.ellipse(Math.cos(a) * 16, Math.sin(a) * 16, 12, 7, a, 0, TAU);
        c.fill();
        c.stroke();
      }
      c.restore();
    }
  } else if (k === 'devore') {
    // half angel, half Devourer: a feathered wing on one side, a torn wing of void on the other
    c.save();
    c.translate(-6, -68);
    c.scale(1.3, 1.3);
    c.rotate(Math.sin(t * 2.4) * 0.12); // (the left one, feathered, pale lavender)
    for (let f = 0; f < 6; f++) {
      const a = Math.PI - 0.3 + f * 0.25,
        L = 50 - Math.abs(f - 2.5) * 5;
      c.save();
      c.rotate(a);
      c.fillStyle = f < 2 ? '#ece0fb' : f % 2 ? '#fffaf0' : '#fff4dc';
      c.strokeStyle = '#c8962e';
      c.lineWidth = 1.3; // (the two lowest feathers already tinged lavender)
      c.beginPath();
      c.moveTo(0, -3);
      c.bezierCurveTo(L * 0.35, -13, L * 0.8, -11, L, -2);
      c.bezierCurveTo(L * 0.8, 7, L * 0.35, 9, 0, 5);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = 'rgba(184,138,46,.55)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(3, 1);
      c.lineTo(L * 0.9, -1);
      c.stroke();
      c.restore();
    }
    c.fillStyle = '#fffdf6';
    c.strokeStyle = '#c9a24a';
    c.lineWidth = 1.2;
    for (let f = 0; f < 4; f++) {
      const a = Math.PI - 0.15 + f * 0.32;
      c.beginPath();
      c.ellipse(Math.cos(a) * 16, Math.sin(a) * 16, 12, 7, a, 0, TAU);
      c.fill();
      c.stroke();
    }
    c.restore();
    // the right one: thin dark bones and a ragged membrane, with holes onto the stars
    c.save();
    c.translate(6, -68);
    c.scale(1.3, 1.3);
    c.rotate(-Math.sin(t * 2.4 + 0.6) * 0.12);
    const bones = [
      [44, -24],
      [52, -4],
      [46, 14],
      [32, 26],
    ];
    c.fillStyle = '#1c0b2e';
    c.strokeStyle = '#0c0416';
    c.lineWidth = 1.2;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -4);
    c.lineTo(bones[0][0], bones[0][1]);
    for (let i = 1; i < bones.length; i++) {
      const [px, py] = bones[i - 1],
        [x, y] = bones[i];
      c.quadraticCurveTo((px + x) * 0.38, (py + y) * 0.38, x, y);
    }
    c.lineTo(0, 6);
    c.closePath();
    c.fill();
    c.stroke();
    c.save();
    c.clip();
    c.strokeStyle = '#8a5ad8';
    c.lineWidth = 3;
    c.stroke();
    c.restore(); // a lighter rim inside the edge: it stays visible on a dark sky
    c.fillStyle = '#05010e';
    for (const [x, y, r] of [
      [26, -8, 5],
      [34, 8, 4],
      [18, 12, 3],
    ]) {
      c.beginPath();
      c.ellipse(x, y, r, r * 0.7, 0.4, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#e8d8ff';
    for (const [x, y] of [
      [25, -9],
      [27, -6],
      [34, 9],
      [18, 12],
    ])
      c.fillRect(x, y, 1.2, 1.2);
    c.strokeStyle = '#4b2a72';
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    c.beginPath();
    for (const [x, y] of bones) {
      c.moveTo(0, 0);
      c.lineTo(x, y);
    }
    c.stroke();
    c.strokeStyle = 'rgba(201,166,255,.7)';
    c.lineWidth = 0.9;
    c.beginPath();
    for (const [x, y] of bones) {
      c.moveTo(2, -1);
      c.lineTo(x * 0.92, y * 0.92 - 1);
    }
    c.stroke();
    c.fillStyle = '#efe4d2';
    for (const [x, y] of bones) {
      c.beginPath();
      c.moveTo(x - 1.6, y);
      c.lineTo(x + 3, y - 1);
      c.lineTo(x - 0.5, y + 1.8);
      c.fill();
    } // a claw at each bone's tip
    c.restore();
  } else if (k === 'magma') {
    // the ground glows with heat under the robe
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(0, -2, 4, 0, -2, 62);
    g.addColorStop(0, `rgba(255,120,30,${0.35 + 0.12 * Math.sin(t * 3)})`);
    g.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, -2, 62, 22, 0, 0, TAU);
    c.fill();
    c.restore();
  } else if (k === 'cosmos') {
    // a faint nebula around the wizard
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, r, col] of [
      [-18, -70, 60, '120,80,255'],
      [22, -40, 46, '255,90,200'],
    ]) {
      const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, `rgba(${col},.22)`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    c.restore();
  } else if (k === 'licorne') {
    // a rainbow tail, swishing
    const sw = Math.sin(t * 2.4) * 4;
    ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'].forEach((col, i) => {
      const o = i * 4;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-20, -32 + o);
      c.quadraticCurveTo(-46 - sw, -36 + o, -52 - sw, -8 + o * 0.6);
      c.quadraticCurveTo(-40, -16 + o * 0.7, -20, -22 + o);
      c.closePath();
      c.fill();
    });
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-20, -32);
    c.quadraticCurveTo(-46 - sw, -36, -52 - sw, -8);
    c.moveTo(-20, -10);
    c.quadraticCurveTo(-36, -6, -52 - sw, 2);
    c.stroke();
  } else if (k === 'monstre') {
    // a spiky monster tail
    const sw = Math.sin(t * 2) * 3,
      P0 = [-20, -28],
      P1 = [-48 - sw, -30],
      P2 = [-56 - sw, -4];
    c.fillStyle = '#5aa6ef';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(...P0);
    c.quadraticCurveTo(...P1, ...P2);
    c.quadraticCurveTo(-42, -14, -20, -14);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#7a5ad0';
    c.lineWidth = 1.6;
    for (const u of [0.3, 0.55, 0.8]) {
      const q = (a, b, cc) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * cc,
        x = q(P0[0], P1[0], P2[0]),
        y = q(P0[1], P1[1], P2[1]);
      c.beginPath();
      c.moveTo(x - 4, y + 1);
      c.lineTo(x - 1 - u * 4, y - 9);
      c.lineTo(x + 4, y - 1);
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else if (k === 'givre') {
    // cold mist at the feet
    const g = c.createRadialGradient(0, -2, 4, 0, -2, 58);
    g.addColorStop(0, 'rgba(220,245,255,.45)');
    g.addColorStop(1, 'rgba(220,245,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(0, -2, 58, 16, 0, 0, TAU);
    c.fill();
  }
}
// the pattern woven into a robe and its hem (drawn on the robe, clipped to it)
function skinDecor(c, k, t) {
  c.save();
  SK_ROBE(c);
  c.clip();
  if (k === 'mousse') {
    const sh = c.createLinearGradient(0, -74, 0, 0);
    sh.addColorStop(0, 'rgba(160,255,120,.12)');
    sh.addColorStop(1, 'rgba(10,50,10,.3)');
    c.fillStyle = sh;
    c.fillRect(-40, -76, 80, 78);
    // a vine climbing the robe, with its leaves and two flowers
    c.strokeStyle = '#1f5a24';
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-26, 0);
    c.bezierCurveTo(-30, -24, 14, -26, 8, -46);
    c.bezierCurveTo(4, -60, -12, -62, -6, -76);
    c.stroke();
    for (const [x, y, a] of [
      [-24, -12, -2.4],
      [-12, -24, 0.6],
      [6, -30, -2.6],
      [10, -42, 0.3],
      [-2, -56, -2.8],
      [-8, -64, 0.2],
    ])
      skLeaf(c, x, y, a, 11, '#8be36b', '#2a6a2e');
    for (const [x, y] of [
      [-16, -26],
      [4, -58],
    ]) {
      c.fillStyle = '#ffb3cf';
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 + t * 0.3;
        c.beginPath();
        c.arc(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.2, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#ffe36b';
      c.beginPath();
      c.arc(x, y, 1.7, 0, TAU);
      c.fill();
    }
    // a mossy hem, with two tiny mushrooms
    c.fillStyle = '#2f7a34';
    c.fillRect(-40, -7, 80, 8);
    for (let x = -40; x <= 40; x += 7) {
      c.fillStyle = '#2f7a34';
      c.beginPath();
      c.arc(x, -7, 4.5, Math.PI, 0);
      c.fill();
      c.fillStyle = '#5fbf4a';
      c.beginPath();
      c.arc(x + 1, -8.5, 2.4, Math.PI, 0);
      c.fill();
    }
    for (const [x, sz] of [
      [-20, 1],
      [22, 0.8],
    ]) {
      c.save();
      c.translate(x, -6);
      c.scale(sz, sz);
      c.fillStyle = '#f6ecd8';
      c.fillRect(-1.8, -7, 3.6, 7);
      c.fillStyle = '#e0413a';
      c.beginPath();
      c.arc(0, -7, 6, Math.PI, 0);
      c.fill();
      c.fillStyle = '#fff';
      for (const [dx, dy] of [
        [-3, -9],
        [2, -11],
        [3, -8],
      ]) {
        c.beginPath();
        c.arc(dx, dy, 1.1, 0, TAU);
        c.fill();
      }
      c.restore();
    }
  } else if (k === 'givre') {
    // ice facets catching the light
    c.fillStyle = 'rgba(255,255,255,.16)';
    for (const pts of [
      [
        [-36, 0],
        [-20, -30],
        [-6, 0],
      ],
      [
        [-10, -40],
        [10, -74],
        [16, -40],
      ],
      [
        [8, 0],
        [22, -26],
        [36, 0],
      ],
      [
        [-20, -50],
        [-6, -74],
        [-2, -46],
      ],
    ]) {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-20, -30);
    c.lineTo(-6, 0);
    c.moveTo(10, -74);
    c.lineTo(16, -40);
    c.stroke();
    c.strokeStyle = '#ffffff';
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    for (const [x, y, r] of [
      [-14, -18, 6.5],
      [12, -32, 5.5],
      [-4, -54, 4.5],
      [18, -10, 4],
      [-22, -38, 3.6],
    ])
      skFlake(c, x, y, r, t * 0.4 + x);
    // a thick fur hem
    c.fillStyle = '#d9eefb';
    c.fillRect(-40, -8, 80, 9);
    for (let x = -40; x <= 40; x += 6) {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(x, -7 + ((x / 6) % 2 ? 1 : 0), 4.4, 0, TAU);
      c.fill();
    }
    c.fillStyle = 'rgba(150,200,235,.6)';
    for (let x = -37; x <= 40; x += 6) {
      c.beginPath();
      c.arc(x, -3, 1.6, 0, TAU);
      c.fill();
    }
  } else if (k === 'magma') {
    // cooled rock plates
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.strokeStyle = 'rgba(255,140,80,.18)';
    c.lineWidth = 1;
    for (const pts of [
      [
        [-36, -10],
        [-24, -30],
        [-10, -24],
        [-14, -6],
      ],
      [
        [0, -20],
        [16, -30],
        [24, -14],
        [8, -8],
      ],
      [
        [-20, -46],
        [-6, -58],
        [6, -48],
        [-8, -38],
      ],
      [
        [8, -62],
        [16, -74],
        [20, -56],
      ],
    ]) {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
      c.stroke();
    }
    // glowing cracks: a wide soft glow, then a bright core
    const p = 0.6 + 0.4 * Math.sin(t * 3);
    const cracks = [
      [
        [-30, 0],
        [-18, -18],
        [-22, -34],
        [-10, -52],
        [-12, -74],
      ],
      [
        [24, 0],
        [12, -14],
        [16, -30],
        [4, -44],
      ],
      [
        [-4, 0],
        [2, -10],
        [-6, -24],
      ],
      [
        [-22, -34],
        [-30, -40],
      ],
      [
        [16, -30],
        [26, -36],
      ],
    ];
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const [lw, col] of [
      [6, `rgba(255,90,20,${0.25 + 0.2 * p})`],
      [2.4, `rgba(255,${(150 + 80 * p) | 0},50,1)`],
      [0.9, 'rgba(255,240,170,.9)'],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      for (const pts of cracks) {
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
      }
    }
    // a hem of molten lava, dripping
    const lg = c.createLinearGradient(0, -12, 0, 0);
    lg.addColorStop(0, '#ff5a1a');
    lg.addColorStop(1, '#ffd36b');
    c.fillStyle = lg;
    c.fillRect(-40, -7, 80, 8);
    for (const [x, l, ph] of [
      [-28, 5, 0],
      [-14, 9, 1.3],
      [0, 6, 2.1],
      [14, 10, 0.7],
      [28, 6, 2.8],
    ]) {
      const d = l * (0.6 + 0.4 * Math.sin(t * 2 + ph));
      c.beginPath();
      c.moveTo(x - 3, -7);
      c.lineTo(x - 3, -7 - d * 0.1);
      c.quadraticCurveTo(x, -7 - d - 3, x + 3, -7 - d * 0.1);
      c.lineTo(x + 3, -7);
      c.fill();
    }
  } else if (k === 'cosmos') {
    // nebula clouds inside the fabric
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, r, col] of [
      [-16, -20, 26, '255,90,200'],
      [14, -50, 24, '80,170,255'],
      [-6, -62, 16, '160,110,255'],
    ]) {
      const g = c.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, `rgba(${col},.45)`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    c.restore();
    for (let i = 0; i < 18; i++) {
      const x = -30 + ((i * 37) % 60),
        y = -6 - ((i * 23) % 66),
        tw = 0.5 + 0.5 * Math.sin(t * 3 + i);
      c.fillStyle = `rgba(255,255,255,${0.35 + 0.65 * tw})`;
      c.beginPath();
      c.arc(x, y, i % 5 ? 1.1 : 2, 0, TAU);
      c.fill();
    }
    // a constellation
    const st = [
      [-22, -40],
      [-12, -30],
      [-2, -36],
      [6, -24],
    ];
    c.strokeStyle = 'rgba(200,220,255,.55)';
    c.lineWidth = 0.9;
    c.beginPath();
    st.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.fillStyle = '#fff';
    for (const [x, y] of st) skSpark(c, x, y, 2.6);
    // a ringed planet
    c.save();
    c.translate(14, -16);
    c.rotate(-0.35);
    c.strokeStyle = '#ffd59a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(0, 0, 11, 3.4, 0, Math.PI, TAU);
    c.stroke();
    const pg = c.createRadialGradient(-2, -2, 1, 0, 0, 6);
    pg.addColorStop(0, '#ffcf7a');
    pg.addColorStop(1, '#c0602a');
    c.fillStyle = pg;
    c.beginPath();
    c.arc(0, 0, 6, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, 11, 3.4, 0, 0, Math.PI);
    c.stroke();
    c.restore();
    // a hem of gold stars
    c.fillStyle = 'rgba(255,226,138,.9)';
    c.fillRect(-40, -3, 80, 2);
    for (let x = -34; x <= 34; x += 10) {
      c.save();
      c.translate(x, -7);
      starPath(c, 3, 1.2, 5);
      c.fill();
      c.restore();
    }
  } else if (k === 'devore') {
    // split down the middle: on the left (the feathered wing's side) the celestial robe is still there, cream and gold;
    // on the right the Devourer has bitten it away, leaving violet cloth and wounds onto the stars. The seam is a row of bites.
    const bites = [
      [-1, -74],
      [-5, -66],
      [-1, -58],
      [-6, -48],
      [-1, -38],
      [-6, -28],
      [-1, -18],
      [-6, -8],
      [-2, 2],
    ];
    const seam = () => {
      c.moveTo(bites[0][0], bites[0][1]);
      for (let i = 1; i < bites.length; i++) {
        const [px, py] = bites[i - 1],
          [x, y] = bites[i];
        c.quadraticCurveTo(Math.max(px, x) + 4, (py + y) / 2, x, y);
      }
    };
    c.fillStyle = '#f3ead0';
    c.beginPath();
    c.moveTo(-44, -76);
    c.lineTo(bites[0][0], bites[0][1]);
    seam();
    c.lineTo(-44, 4);
    c.closePath();
    c.fill();
    const sh = c.createLinearGradient(-36, 0, 0, 0);
    sh.addColorStop(0, 'rgba(120,90,40,.28)');
    sh.addColorStop(1, 'rgba(255,255,255,.25)');
    c.fillStyle = sh;
    c.beginPath();
    c.moveTo(-44, -76);
    c.lineTo(bites[0][0], bites[0][1]);
    seam();
    c.lineTo(-44, 4);
    c.closePath();
    c.fill();
    // its golden suns, on the angel's side only
    for (const [x, y, r] of [
      [-20, -22, 4],
      [-13, -52, 3],
    ]) {
      c.strokeStyle = '#d8b04a';
      c.lineWidth = 1.1;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + t * 0.4;
        c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3);
        c.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
      }
      c.stroke();
      c.fillStyle = '#f3cf63';
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    // the bitten seam: a thin violet rim, then the gold band running along it
    c.lineJoin = 'round';
    c.strokeStyle = '#7a4fd0';
    c.lineWidth = 4.5;
    c.beginPath();
    seam();
    c.stroke();
    c.strokeStyle = '#d8b04a';
    c.lineWidth = 2.2;
    c.beginPath();
    seam();
    c.stroke();
    // wounds opening onto deep space, on the violet side
    for (const [x, y, r, a] of [
      [17, -16, 5.4, -0.4],
      [15, -48, 4.4, 0.5],
      [24, -4, 3, 0.1],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.strokeStyle = `rgba(201,140,255,${0.55 + 0.3 * Math.sin(t * 2 + x)})`;
      c.lineWidth = 1.6;
      c.fillStyle = '#05010e';
      c.beginPath();
      c.ellipse(0, 0, r, r * 0.5, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#e8d8ff';
      c.fillRect(-r * 0.4, -0.6, 1.1, 1.1);
      c.fillRect(r * 0.3, 0.4, 1, 1);
      c.restore();
    }
    // the Seraph's eye on the seam, ringed with little teeth
    c.save();
    c.translate(-3, -30);
    c.fillStyle = '#efe4d2';
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10 + t * 0.3;
      c.save();
      c.rotate(a);
      c.beginPath();
      c.moveTo(7.2, -1.6);
      c.lineTo(10.4, 0);
      c.lineTo(7.2, 1.6);
      c.fill();
      c.restore();
    }
    c.fillStyle = '#1a0a2a';
    c.beginPath();
    c.arc(0, 0, 7.4, 0, TAU);
    c.fill();
    c.fillStyle = '#fff3dc';
    c.beginPath();
    c.ellipse(0, 0, 6, 4, 0, 0, TAU);
    c.fill();
    const lk = Math.sin(t * 0.9) * 1.6;
    c.fillStyle = '#b06bff';
    c.beginPath();
    c.arc(lk, 0, 2.8, 0, TAU);
    c.fill();
    c.fillStyle = '#12051f';
    c.beginPath();
    c.ellipse(lk, 0, 0.9, 2.3, 0, 0, TAU);
    c.fill();
    c.restore();
    // the hem: gold and embroidered under the angel's half, chewed into fangs under the other
    c.fillStyle = '#d8b04a';
    c.fillRect(-40, -9, 80, 4);
    c.fillRect(-40, -5, 40, 6);
    c.strokeStyle = '#fff6d8';
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = -40; x < -4; x += 6) {
      c.moveTo(x, -3);
      c.quadraticCurveTo(x + 1.5, -6, x + 3, -3);
      c.quadraticCurveTo(x + 4.5, 0, x + 6, -3);
    }
    c.stroke();
    c.fillStyle = '#1c0b2e';
    c.fillRect(0, -5, 40, 6);
    c.fillStyle = '#efe4d2';
    for (let x = 3; x <= 36; x += 6) {
      c.beginPath();
      c.moveTo(x - 2.4, -5);
      c.lineTo(x, (x / 6) % 2 ? 0 : 1.5);
      c.lineTo(x + 2.4, -5);
      c.fill();
    }
  } else if (k === 'licorne') {
    const sh = c.createLinearGradient(-36, 0, 36, 0);
    sh.addColorStop(0, 'rgba(150,120,200,.35)');
    sh.addColorStop(0.6, 'rgba(255,255,255,0)');
    c.fillStyle = sh;
    c.fillRect(-40, -76, 80, 78);
    // little stars, a rainbow hem, and the heart with the A
    c.fillStyle = '#f7b6d2';
    for (const [x, y] of [
      [-18, -24],
      [17, -18],
      [-15, -60],
      [14, -64],
      [2, -14],
    ]) {
      c.save();
      c.translate(x, y);
      starPath(c, 3.4, 1.4, 5);
      c.fill();
      c.restore();
    }
    ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'].forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(-40, -11 + i * 2.8, 80, 2.8);
    });
    c.fillStyle = '#e2468e';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -33);
    c.bezierCurveTo(-14, -42, -10, -55, 0, -49);
    c.bezierCurveTo(10, -55, 14, -42, 0, -33);
    c.fill();
    c.stroke();
    c.font = 'italic 700 12px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#fff';
    c.fillText('A', 0, -43);
  } else if (k === 'monstre') {
    const sh = c.createLinearGradient(-36, 0, 36, 0);
    sh.addColorStop(0, 'rgba(20,40,110,.35)');
    sh.addColorStop(0.6, 'rgba(255,255,255,0)');
    c.fillStyle = sh;
    c.fillRect(-40, -76, 80, 78);
    // a light belly, little tufts of fur, the R badge and two clawed paws at the hem
    c.fillStyle = '#bfe0ff';
    c.beginPath();
    c.ellipse(1, -24, 16, 20, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#2f6cb8';
    c.lineWidth = 1.2;
    for (const [x, y] of [
      [-24, -14],
      [-18, -46],
      [22, -30],
      [16, -60],
      [-10, -66],
    ]) {
      c.beginPath();
      c.moveTo(x - 3, y + 2);
      c.lineTo(x, y - 2);
      c.lineTo(x + 3, y + 2);
      c.stroke();
    }
    c.fillStyle = '#f8d264';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(0, -30, 8.5, 0, TAU);
    c.fill();
    c.stroke(); /* (under the beard) */
    c.font = 'italic 700 12px Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#173f8f';
    c.fillText('R', 0, -29.5);
    for (const x of [-17, 17]) {
      c.fillStyle = '#2f6cb8';
      c.beginPath();
      c.ellipse(x, -2, 12, 7, 0, Math.PI, TAU);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 1.4;
      for (let k2 = -1; k2 <= 1; k2++) {
        c.beginPath();
        c.moveTo(x + k2 * 4, -3);
        c.lineTo(x + k2 * 4, 0);
        c.stroke();
      }
    }
  } else if (k === 'celeste') {
    const sh = c.createLinearGradient(-36, 0, 36, 0);
    sh.addColorStop(0, 'rgba(255,255,255,0)');
    sh.addColorStop(0.5, 'rgba(255,255,255,.35)');
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sh;
    c.fillRect(-40, -76, 80, 78);
    // the golden band down the front, embroidered with diamonds
    c.fillStyle = '#d8b04a';
    c.fillRect(-4, -74, 8, 74);
    c.fillStyle = '#fff6d8';
    for (let y = -68; y < -6; y += 9) {
      c.beginPath();
      c.moveTo(0, y - 3);
      c.lineTo(2.6, y);
      c.lineTo(0, y + 3);
      c.lineTo(-2.6, y);
      c.fill();
    }
    // little golden suns
    for (const [x, y, r] of [
      [-18, -26, 4],
      [16, -22, 4],
      [-12, -52, 3],
      [12, -50, 3],
    ]) {
      c.strokeStyle = '#d8b04a';
      c.lineWidth = 1.1;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + t * 0.4;
        c.moveTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3);
        c.lineTo(x + Math.cos(a) * r * 1.9, y + Math.sin(a) * r * 1.9);
      }
      c.stroke();
      c.fillStyle = '#f3cf63';
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
    // an embroidered golden hem
    c.fillStyle = '#d8b04a';
    c.fillRect(-40, -9, 80, 10);
    c.strokeStyle = '#fff6d8';
    c.lineWidth = 1.2;
    c.beginPath();
    for (let x = -40; x <= 40; x += 6) {
      c.moveTo(x, -4);
      c.quadraticCurveTo(x + 1.5, -8, x + 3, -4);
      c.quadraticCurveTo(x + 4.5, 0, x + 6, -4);
    }
    c.stroke();
  }
  c.restore();
}
// the hat of a bonus robe (replaces the star and the moon); tx is where the swaying tip is
function skinHat(c, k, t, hat) {
  const tx = -22 + Math.sin(t * 2) * 3,
    ty = -168;
  if (k === 'mousse') {
    for (const [x, a] of [
      [-24, -2.6],
      [-14, -2.9],
      [-2, 3.0],
      [10, 0.2],
      [20, 0.5],
    ])
      skLeaf(c, x, -99, a + Math.PI / 2 + (x < 0 ? 0.4 : -0.4), 12, '#6fcf5a', '#2a6a2e');
    skLeaf(c, -2, -124, -0.9, 13, '#8be36b', '#2a6a2e');
    skLeaf(c, -2, -124, -2.3, 11, '#5fbf4a', '#2a6a2e');
    c.save();
    c.translate(tx + 2, ty + 2);
    c.rotate(-0.4 + Math.sin(t * 2) * 0.1);
    c.fillStyle = '#ffb3cf';
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5;
      c.beginPath();
      c.arc(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 3, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffe36b';
    c.beginPath();
    c.arc(0, 0, 2.4, 0, TAU);
    c.fill();
    c.restore();
    c.save();
    c.translate(20, -102);
    c.fillStyle = '#f6ecd8';
    c.fillRect(-1.5, -5, 3, 5);
    c.fillStyle = '#e0413a';
    c.beginPath();
    c.arc(0, -5, 5, Math.PI, 0);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-1.5, -7, 1, 0, TAU);
    c.arc(2, -6.5, 0.9, 0, TAU);
    c.fill();
    c.restore();
  } else if (k === 'givre') {
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.ellipse(2, -99, 31, 6, 0, 0, TAU);
    c.fill();
    for (let x = -26; x <= 30; x += 8) {
      c.beginPath();
      c.arc(x, -97, 3.6, 0, TAU);
      c.fill();
    }
    c.fillStyle = 'rgba(210,240,255,.95)';
    for (const [x, l] of [
      [-27, 7],
      [-20, 10],
      [23, 10],
      [29, 6],
    ]) {
      c.beginPath();
      c.moveTo(x - 2.6, -95);
      c.lineTo(x, -95 + l);
      c.lineTo(x + 2.6, -95);
      c.fill();
    } // (only at the sides: not over the face)
    c.strokeStyle = '#ffffff';
    c.lineWidth = 2;
    c.lineCap = 'round';
    skFlake(c, 0, -124, 7, t * 0.6);
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7;
      c.beginPath();
      c.arc(tx + 1 + Math.cos(a) * 3.5, ty + 2 + Math.sin(a) * 3.5, 3.6, 0, TAU);
      c.fill();
    }
  } else if (k === 'magma') {
    const p = 0.6 + 0.4 * Math.sin(t * 3);
    c.lineCap = 'round';
    for (const [lw, col] of [
      [4, `rgba(255,90,20,${0.3 + 0.2 * p})`],
      [1.6, `rgba(255,${(160 + 70 * p) | 0},60,1)`],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(-10, -102);
      c.lineTo(-4, -116);
      c.lineTo(-10, -128);
      c.lineTo(-8, -140);
      c.moveTo(10, -102);
      c.lineTo(4, -114);
      c.lineTo(8, -122);
      c.stroke();
    }
    c.strokeStyle = `rgba(255,${(130 + 80 * p) | 0},40,1)`;
    c.lineWidth = 2.4;
    c.beginPath();
    c.ellipse(2, -99, 29, 5.5, 0, 0, Math.PI);
    c.stroke();
    // a flame dancing on the tip
    c.save();
    c.translate(tx, ty + 4);
    c.globalCompositeOperation = 'lighter';
    const f = 1 + 0.15 * Math.sin(t * 13);
    for (const [sc, col] of [
      [1.3, 'rgba(255,80,20,.8)'],
      [0.8, 'rgba(255,200,80,.95)'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-5 * sc, 0);
      c.quadraticCurveTo(-6 * sc, -9 * sc * f, Math.sin(t * 9) * 2, -16 * sc * f);
      c.quadraticCurveTo(6 * sc, -9 * sc * f, 5 * sc, 0);
      c.quadraticCurveTo(0, 4 * sc, -5 * sc, 0);
      c.fill();
    }
    c.restore();
  } else if (k === 'cosmos') {
    c.fillStyle = 'rgba(255,255,255,.85)';
    for (const [x, y] of [
      [-8, -112],
      [8, -120],
      [-4, -138],
      [-12, -150],
      [6, -106],
    ]) {
      c.beginPath();
      c.arc(x, y, 1, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#fff';
    skSpark(c, 0, -124, 6 + Math.sin(t * 4) * 1.2);
    // a crescent moon on the tip
    c.save();
    c.translate(tx - 2, ty - 3);
    c.fillStyle = '#ffe28a';
    c.beginPath();
    c.arc(0, 0, 7, 0, TAU);
    c.fill();
    c.fillStyle = hat;
    c.beginPath();
    c.arc(3.4, -2.2, 6.2, 0, TAU);
    c.fill();
    c.restore();
    // a little planet orbiting the hat
    const a = t * 1.6,
      ox = 2 + Math.cos(a) * 26,
      oy = -118 + Math.sin(a) * 6;
    c.strokeStyle = 'rgba(200,220,255,.45)';
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(2, -118, 26, 6, 0, Math.PI, TAU);
    c.stroke();
    if (Math.sin(a) > 0) {
      c.beginPath();
      c.ellipse(2, -118, 26, 6, 0, 0, Math.PI);
      c.stroke();
    }
    c.fillStyle = '#7fd4ff';
    c.beginPath();
    c.arc(ox, oy, 3.2, 0, TAU);
    c.fill();
  } else if (k === 'devore') {
    // the cone split like the robe: cream on the left, violet on the right, the eye on the seam
    c.save();
    c.beginPath();
    c.moveTo(-18, -100);
    c.quadraticCurveTo(-4, -130, tx, ty);
    c.quadraticCurveTo(6, -140, 22, -100);
    c.closePath();
    c.clip();
    c.fillStyle = '#e8dcbc';
    c.beginPath();
    c.moveTo(-30, -96);
    c.lineTo(-1, -96);
    c.quadraticCurveTo(-5, -112, -1, -124);
    c.quadraticCurveTo(-6, -140, tx + 2, ty - 6);
    c.lineTo(-40, ty - 6);
    c.closePath();
    c.fill();
    c.strokeStyle = '#7a4fd0';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-1, -96);
    c.quadraticCurveTo(-5, -112, -1, -124);
    c.quadraticCurveTo(-6, -140, tx + 2, ty - 6);
    c.stroke();
    c.restore();
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-18, -100);
    c.quadraticCurveTo(-4, -130, tx, ty);
    c.quadraticCurveTo(6, -140, 22, -100);
    c.stroke(); // (its outline again, over the cream)
    c.fillStyle = '#d8b04a';
    c.beginPath();
    c.ellipse(2, -99, 30, 5, 0, Math.PI / 2, Math.PI * 1.5);
    c.fill();
    c.fillStyle = '#8a5ad0';
    c.beginPath();
    c.ellipse(2, -99, 30, 5, 0, -Math.PI / 2, Math.PI / 2);
    c.fill();
    c.fillStyle = hat;
    c.beginPath();
    c.ellipse(2, -100.5, 26, 3, 0, 0, TAU);
    c.fill();
    // an eye on the hat, where the sun was, half shut
    c.save();
    c.translate(0, -124);
    c.fillStyle = '#fff3dc';
    c.beginPath();
    c.ellipse(0, 0, 7, 4.2, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#b06bff';
    c.beginPath();
    c.arc(Math.sin(t * 0.9) * 1.6, 0.4, 2.8, 0, TAU);
    c.fill();
    c.fillStyle = hat;
    c.beginPath();
    c.ellipse(0, -2.6, 7.4, 3, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(0, 0, 7, 4.2, 0, 0, TAU);
    c.stroke();
    c.restore();
    // a dark feather tucked in the band
    skLeaf(c, 22, -100, -1.2, 20, '#2a1240', '#c9a6ff');
    // the halo, broken in two: one half still gold, the other gone violet, drifting apart
    // (split across: the back half still gold, the front half gone violet and sagging a little, with a small gap at each end)
    const hy = ty - 12 + Math.sin(t * 2.2) * 2.5,
      sag = 1.6 + 0.8 * Math.sin(t * 1.3),
      gap = 0.22;
    for (const [a0, a1, dy, rot, glow, col] of [
      [Math.PI + gap, TAU - gap, -0.5, -0.1, 'rgba(255,215,110,.45)', '#ffd24a'],
      [gap, Math.PI - gap, sag, -0.02, 'rgba(176,107,255,.4)', '#b06bff'],
    ]) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = glow;
      c.lineWidth = 7;
      c.beginPath();
      c.ellipse(tx + 2, hy + dy, 15, 4.5, rot, a0, a1);
      c.stroke();
      c.restore();
      c.strokeStyle = col;
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.beginPath();
      c.ellipse(tx + 2, hy + dy, 15, 4.5, rot, a0, a1);
      c.stroke();
    }
  } else if (k === 'licorne') {
    // the hood of a unicorn: a rainbow mane down the back, two ears, a golden horn
    c.fillStyle = '#efe6fb';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.ellipse(2, -98, 30, 7, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(-18, -100);
    c.quadraticCurveTo(-4, -130, tx, ty);
    c.quadraticCurveTo(6, -140, 22, -100);
    c.closePath();
    c.fill();
    c.stroke();
    hat = '#efe6fb'; // (a white hood, not a grey hat)
    c.lineCap = 'round';
    ['#f59ac4', '#f9d46a', '#b9a0f0', '#8cc8f2'].forEach((col, i) => {
      c.strokeStyle = col;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(-6 - i * 4, -126 + i * 4);
      c.quadraticCurveTo(-24 - i * 4, -114 + i * 3, -24 - i * 3.5, -86 + i * 2);
      c.stroke();
    });
    c.lineCap = 'butt'; // (a rainbow mane, band by band)
    for (const [x0, xt, x1] of [
      [-14, -22, -6],
      [14, 26, 20],
    ]) {
      c.fillStyle = hat;
      c.strokeStyle = '#1a0a2a';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x0, -103);
      c.lineTo(xt, -126);
      c.lineTo(x1, -106);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#f7b6d2';
      c.beginPath();
      c.moveTo(x0 * 0.85 + x1 * 0.15, -105);
      c.lineTo(xt * 0.85 + x0 * 0.15, -120);
      c.lineTo(x1 * 0.8 + x0 * 0.2, -107);
      c.closePath();
      c.fill();
    }
    const hg = c.createLinearGradient(0, -146, 10, -114);
    hg.addColorStop(0, '#fff3b0');
    hg.addColorStop(0.5, '#f3c94a');
    hg.addColorStop(1, '#b8861c');
    c.fillStyle = hg;
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-3, -114);
    c.lineTo(14, -148);
    c.lineTo(9, -111);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = '#9a6a10';
    c.lineWidth = 1.1;
    for (let i = 1; i < 4; i++) {
      const u = i / 4;
      c.beginPath();
      c.moveTo(-3 + 17 * u - 4 * (1 - u), -114 - 34 * u);
      c.lineTo(9 + 5 * u, -111 - 37 * u + 3);
      c.stroke();
    }
  } else if (k === 'monstre') {
    // the hood of a monster: one big eye that looks around, two horns, spines down the back, teeth along the brim
    const P0 = [-18, -100],
      P1 = [-4, -130],
      P2 = [tx, ty];
    c.fillStyle = '#7a5ad0';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 1.6;
    for (const u of [0.25, 0.5, 0.72]) {
      const q = (a, b, cc) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * cc,
        x = q(P0[0], P1[0], P2[0]),
        y = q(P0[1], P1[1], P2[1]);
      c.beginPath();
      c.moveTo(x + 1, y - 5);
      c.lineTo(x - 9, y - 1);
      c.lineTo(x + 1, y + 4);
      c.closePath();
      c.fill();
      c.stroke();
    }
    for (const [x0, xt, yt, x1] of [
      [-12, -28, -130, -4],
      [14, 32, -128, 22],
    ]) {
      c.fillStyle = '#f6ead0';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x0, -104);
      c.quadraticCurveTo((x0 + xt) / 2 - (xt < 0 ? 6 : -6), -114, xt, yt);
      c.quadraticCurveTo((x1 + xt) / 2, -114, x1, -106);
      c.closePath();
      c.fill();
      c.stroke();
    }
    const ix = Math.sin(t * 0.9) * 3,
      iy = Math.cos(t * 1.3) * 1.2;
    c.fillStyle = '#fff';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(2, -122, 10, 8.5, 0, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = '#3a86e0';
    c.beginPath();
    c.arc(2 + ix, -122 + iy, 4.6, 0, TAU);
    c.fill();
    c.fillStyle = '#10122a';
    c.beginPath();
    c.arc(2 + ix, -122 + iy, 2.3, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(0.8 + ix, -123.4 + iy, 1.2, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.lineWidth = 1;
    for (const x of [-10, -4, 2, 15, 21]) {
      c.beginPath();
      c.moveTo(x - 2.4, -95.5);
      c.lineTo(x, -90.5);
      c.lineTo(x + 2.4, -95.5);
      c.closePath();
      c.fill();
      c.stroke();
    }
  } else if (k === 'celeste') {
    c.fillStyle = '#d8b04a';
    c.beginPath();
    c.ellipse(2, -99, 30, 5, 0, 0, TAU);
    c.fill();
    c.fillStyle = hat;
    c.beginPath();
    c.ellipse(2, -100.5, 26, 3, 0, 0, TAU);
    c.fill();
    // a golden sun on the hat
    c.save();
    c.translate(0, -124);
    c.strokeStyle = '#d8b04a';
    c.lineWidth = 1.6;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * TAU) / 10 + t * 0.5;
      c.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
      c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
    }
    c.stroke();
    c.fillStyle = '#f3cf63';
    c.beginPath();
    c.arc(0, 0, 5.5, 0, TAU);
    c.fill();
    c.restore();
    // a feather tucked in the band
    skLeaf(c, 22, -100, -1.2, 20, '#fffaf0', '#c9a24a');
    // the halo floating above
    const hy = ty - 12 + Math.sin(t * 2.2) * 2.5;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(255,215,110,.35)';
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(tx + 2, hy, 15, 4.5, -0.1, 0, TAU);
    c.stroke();
    c.restore();
    c.strokeStyle = '#ffd76e';
    c.lineWidth = 2.6;
    c.beginPath();
    c.ellipse(tx + 2, hy, 15, 4.5, -0.1, 0, TAU);
    c.stroke();
  }
}
// a little magic in the air around the wizard
function skinAura(c, k, t) {
  const N = 7;
  for (let i = 0; i < N; i++) {
    const ph =
        (t * (k === 'givre' || k === 'celeste' ? 0.18 : 0.3) + i / N + ((i * 0.37) % 0.2)) % 1,
      fade = Math.sin(ph * Math.PI),
      bx = -44 + ((i * 29) % 88);
    if (k === 'mousse') {
      c.fillStyle = `rgba(220,255,140,${0.8 * fade})`;
      c.beginPath();
      c.arc(bx + Math.sin(t * 2 + i) * 6, -10 - ph * 120, 2, 0, TAU);
      c.fill();
    } else if (k === 'givre') {
      c.fillStyle = `rgba(255,255,255,${0.9 * fade})`;
      c.beginPath();
      c.arc(bx + Math.sin(t + i * 2) * 8, -170 + ph * 168, i % 3 ? 1.8 : 2.6, 0, TAU);
      c.fill();
    } else if (k === 'magma') {
      c.fillStyle = i % 2 ? `rgba(255,200,80,${fade})` : `rgba(255,110,30,${fade})`;
      let ex = bx * 0.7 + Math.sin(t * 3 + i) * 4;
      const ey = -4 - ph * 110;
      if (ey < -70 && Math.abs(ex) < 36) continue;
      /* (no embers around the face and the hat brim) */ c.beginPath();
      c.arc(ex, ey, 1.6 + (i % 3) * 0.6, 0, TAU);
      c.fill();
    } else if (k === 'cosmos') {
      const a = t * 0.9 + (i * TAU) / N,
        x = Math.cos(a) * 52,
        y = -78 + Math.sin(a) * 16;
      c.fillStyle = `rgba(255,255,255,${0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 4 + i))})`;
      skSpark(c, x, y, i % 2 ? 3 : 2);
    } else if (k === 'celeste') {
      c.fillStyle = `rgba(255,220,120,${fade})`;
      skSpark(c, bx + Math.sin(t * 1.5 + i) * 10, -160 + ph * 150, 2.6 + (i % 2));
    } else if (k === 'licorne') {
      c.fillStyle = `rgba(${['245,154,196', '249,212,106', '185,160,240', '140,200,242'][i % 4]},${fade})`;
      skSpark(c, bx + Math.sin(t * 1.5 + i) * 10, -10 - ph * 150, 2.6 + (i % 2));
    } // (rainbow sparkles rising)
    else if (k === 'monstre') {
      c.strokeStyle = `rgba(150,200,255,${0.8 * fade})`;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(bx + Math.sin(t * 2 + i) * 6, -8 - ph * 120, 2 + (i % 3), 0, TAU);
      c.stroke();
    } // (little bubbles)
    else if (k === 'devore') {
      // golden sparks falling on one side, motes of void rising on the other
      if (i % 2) {
        c.fillStyle = `rgba(255,220,120,${fade})`;
        skSpark(c, -30 + ((i * 13) % 24) + Math.sin(t * 1.5 + i) * 8, -160 + ph * 150, 2.4);
      } else {
        const ey = -10 - ph * 140,
          ex = 30 + ((i * 17) % 22) + Math.sin(t * 2 + i) * 6;
        c.fillStyle = `rgba(176,107,255,${fade})`;
        skSpark(c, ex, ey, 2.4);
      }
    }
  }
}
/* --- sur la carte --- */
// Each bonus game has its own little building on the map, in the style of its land (4.7.1):
// a mushroom house with a Gloubi on its cap, an igloo with a curling stone, a singing mini volcano with its five
// coloured stones, an observatory with its telescope, and a temple on a cloud. All share one outline (2.4 px, dark)
// and about the same size (60 × 55). Returns the height of the building.
function mapBonusProp(c, B, x, y, t) {
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const LW = 2.4;
  let h = 56;
  if (B.game === 'jongle') {
    const ink = '#3a2410';
    c.fillStyle = '#3f8a3e';
    for (const dx of [-24, -18, 17, 23]) {
      c.beginPath();
      c.moveTo(x + dx - 3, y + 1);
      c.quadraticCurveTo(x + dx, y - 9, x + dx + 3, y + 1);
      c.fill();
    }
    // the stem and its big round door
    c.fillStyle = '#f4e6c8';
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.moveTo(x - 14, y);
    c.quadraticCurveTo(x - 17, y - 13, x - 12, y - 24);
    c.lineTo(x + 12, y - 24);
    c.quadraticCurveTo(x + 17, y - 13, x + 14, y);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#7a4a22';
    c.beginPath();
    c.moveTo(x - 7, y);
    c.lineTo(x - 7, y - 10);
    c.arc(x, y - 10, 7, Math.PI, 0);
    c.lineTo(x + 7, y);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#ffd24a';
    c.beginPath();
    c.arc(x + 3.5, y - 6, 1.5, 0, TAU);
    c.fill();
    // the cap: red with white spots
    c.fillStyle = '#e0483e';
    c.beginPath();
    c.moveTo(x - 30, y - 21);
    c.quadraticCurveTo(x - 28, y - 50, x, y - 52);
    c.quadraticCurveTo(x + 28, y - 50, x + 30, y - 21);
    c.quadraticCurveTo(x, y - 28, x - 30, y - 21);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(120,20,20,.55)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 26, y - 24);
    c.quadraticCurveTo(x, y - 30, x + 26, y - 24);
    c.stroke();
    c.fillStyle = '#fff6e8';
    for (const [dx, dy, rx, ry] of [
      [-16, -36, 5.5, 3.8],
      [2, -45, 6.5, 4],
      [16, -35, 5, 3.2],
    ]) {
      c.beginPath();
      c.ellipse(x + dx, y + dy, rx, ry, 0, 0, TAU);
      c.fill();
    }
    // a Gloubi hopping on the cap
    const hop = Math.abs(Math.sin(t * 3)) * 8,
      sq = hop < 1.5 ? 0.22 : 0;
    c.save();
    c.translate(x - 2, y - 50 - hop);
    c.scale(1.6 * (1 + sq), 1.6 * (1 - sq));
    c.fillStyle = '#7dff6a';
    c.strokeStyle = '#1e4a16';
    c.lineWidth = 2 / 1.6;
    c.beginPath();
    c.moveTo(-8, 0);
    c.quadraticCurveTo(-8.5, -11, 0, -11);
    c.quadraticCurveTo(8.5, -11, 8, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    for (const ex of [-3, 3]) {
      c.beginPath();
      c.arc(ex, -5.5, 2.2, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#1a1030';
    for (const ex of [-3, 3]) {
      c.beginPath();
      c.arc(ex, -5, 1.2, 0, TAU);
      c.fill();
    }
    c.restore();
    h = 72;
  } else if (B.game === 'curling') {
    const ink = '#1e3a5a';
    c.fillStyle = '#f2f8ff';
    c.beginPath();
    c.ellipse(x, y + 1, 34, 6, 0, 0, TAU);
    c.fill();
    // a taller igloo of ice-blue blocks
    const g = c.createLinearGradient(x, y - 34, x, y);
    g.addColorStop(0, '#e8f6ff');
    g.addColorStop(1, '#78b4e0');
    c.fillStyle = g;
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.ellipse(x - 2, y, 27, 34, 0, Math.PI, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.save();
    c.beginPath();
    c.ellipse(x - 2, y, 26, 33, 0, Math.PI, 0);
    c.clip();
    c.strokeStyle = 'rgba(30,70,120,.55)';
    c.lineWidth = 1.6;
    for (const ry of [12, 24]) {
      c.beginPath();
      c.moveTo(x - 32, y - ry);
      c.lineTo(x + 28, y - ry);
      c.stroke();
    }
    for (const [ry0, ry1, off] of [
      [0, 12, 0],
      [12, 24, 7],
      [24, 34, 0],
    ])
      for (let k = -2; k <= 2; k++) {
        const jx = x - 2 + k * 14 + off;
        c.beginPath();
        c.moveTo(jx, y - ry0);
        c.lineTo(jx, y - ry1);
        c.stroke();
      }
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath();
    c.ellipse(x - 12, y - 25, 7, 2.6, -0.6, 0, TAU);
    c.fill();
    // the entrance tunnel
    c.fillStyle = '#d6ecfa';
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.arc(x + 18, y, 11, Math.PI, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#12223e';
    c.beginPath();
    c.arc(x + 18, y, 6.5, Math.PI, 0);
    c.closePath();
    c.fill();
    // a big curling stone in front
    c.fillStyle = '#7d8896';
    c.strokeStyle = '#1a2430';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x - 10, y + 1, 12, 7, 0, 0, TAU);
    c.fill();
    c.stroke();
    c.fillStyle = '#b8c2ce';
    c.beginPath();
    c.ellipse(x - 10, y - 2, 8.5, 4, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#1a2430';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(x - 13, y - 3);
    c.quadraticCurveTo(x - 10, y - 10, x - 3, y - 9);
    c.stroke();
    c.strokeStyle = '#ff3b3b';
    c.lineWidth = 3;
    c.stroke();
    // a little flag on top
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 2, y - 34);
    c.lineTo(x - 2, y - 47);
    c.stroke();
    c.fillStyle = '#ff5a5a';
    c.beginPath();
    c.moveTo(x - 2, y - 47);
    c.lineTo(x + 10 + Math.sin(t * 6) * 2, y - 43);
    c.lineTo(x - 2, y - 39);
    c.fill();
    h = 50;
  } else if (B.game === 'simon') {
    const ink = '#140806';
    const g = c.createLinearGradient(x - 30, 0, x + 30, 0);
    g.addColorStop(0, '#8a5848');
    g.addColorStop(0.45, '#5a3630');
    g.addColorStop(1, '#2e1c1a');
    c.fillStyle = g;
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.moveTo(x - 30, y - 2);
    c.lineTo(x - 9, y - 38);
    c.quadraticCurveTo(x, y - 34, x + 9, y - 38);
    c.lineTo(x + 30, y - 2);
    c.closePath();
    c.fill();
    c.stroke();
    // the sunlit flank
    c.strokeStyle = '#d8a080';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 25, y - 7);
    c.lineTo(x - 9, y - 35);
    c.stroke();
    // lava running down
    c.strokeStyle = '#ff8a2a';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x - 3, y - 36);
    c.quadraticCurveTo(x - 7, y - 24, x - 12, y - 17);
    c.quadraticCurveTo(x - 14, y - 13, x - 12, y - 9);
    c.stroke();
    c.beginPath();
    c.moveTo(x + 5, y - 36);
    c.quadraticCurveTo(x + 8, y - 27, x + 12, y - 21);
    c.stroke();
    // the glowing crater
    const pulse = 0.6 + 0.4 * Math.sin(t * 4);
    c.save();
    c.globalCompositeOperation = 'lighter';
    const cg = c.createRadialGradient(x, y - 38, 1, x, y - 38, 18);
    cg.addColorStop(0, `rgba(255,190,60,${0.75 * pulse})`);
    cg.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(x, y - 38, 18, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = '#ffd24a';
    c.strokeStyle = ink;
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(x, y - 37, 9, 3, 0, 0, TAU);
    c.fill();
    c.stroke();
    // the five coloured stones of the melody, in an arc at its foot (one lights up in turn)
    SI_COL.forEach((col, i) => {
      const a = (i - 2) * 0.36,
        sx = x + Math.sin(a) * 34,
        sy = y + 3 - Math.cos(a) * 3,
        lit = ((t * 2) | 0) % 5 === i;
      c.fillStyle = lit ? '#ffffff' : col;
      c.strokeStyle = ink;
      c.lineWidth = 1.8;
      c.beginPath();
      c.ellipse(sx, sy, 5.4, 3.4, 0, 0, TAU);
      c.fill();
      c.stroke();
    });
    // one big note puffing out
    const ph = (t * 0.45) % 1;
    c.globalAlpha = Math.min(1, (1 - ph) * 1.6);
    // a drawn note (was a text glyph)
    const nx = x + 6 + Math.sin(ph * 5) * 4,
      ny = y - 44 - ph * 18;
    MAP2.note(c, nx, ny, ink);
    c.globalAlpha = 1;
    h = 68;
  } else if (B.game === 'billard') {
    const ink = '#140a2a';
    // the round house
    c.fillStyle = '#5a48a8';
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.rect(x - 21, y - 17, 42, 17);
    c.fill();
    c.stroke();
    c.fillStyle = '#ffe28a';
    c.beginPath();
    c.moveTo(x - 5, y);
    c.lineTo(x - 5, y - 8);
    c.arc(x, y - 8, 5, Math.PI, 0);
    c.lineTo(x + 5, y);
    c.fill();
    // the telescope behind the dome's slit
    c.save();
    c.translate(x + 3, y - 30);
    c.rotate(-0.85);
    c.fillStyle = '#e8ecf8';
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.fillRect(0, -4, 26, 8);
    c.strokeRect(0, -4, 26, 8);
    c.fillStyle = '#ffd76e';
    c.fillRect(17, -4, 3.5, 8);
    c.restore();
    // the dome, light with a lavender rim
    const g = c.createLinearGradient(x, y - 40, x, y - 17);
    g.addColorStop(0, '#eee8ff');
    g.addColorStop(1, '#a294f2');
    c.fillStyle = g;
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.beginPath();
    c.arc(x, y - 17, 23, Math.PI, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = '#c9b8ff';
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(x, y - 17, 19.5, Math.PI * 1.08, Math.PI * 1.45);
    c.stroke();
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(x - 1, y - 40);
    c.lineTo(x + 7, y - 39);
    c.lineTo(x + 5, y - 17);
    c.lineTo(x - 2, y - 17);
    c.closePath();
    c.fill();
    // a ringed planet tucked against the dome
    const bob = Math.sin(t * 1.5) * 1.2,
      px = x - 19,
      py = y - 36 + bob;
    c.strokeStyle = '#ffd24a';
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(px, py, 13, 4, -0.35, Math.PI, TAU);
    c.stroke();
    c.fillStyle = '#ff9a5a';
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(px, py, 7.5, 0, TAU);
    c.fill();
    c.stroke();
    c.strokeStyle = '#ffd24a';
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(px, py, 13, 4, -0.35, 0, Math.PI);
    c.stroke();
    h = 58;
  } else {
    const ink = '#6a4a18';
    // the cloud
    c.fillStyle = '#b8c4dc';
    for (const [dx, r] of [
      [-24, 8],
      [-11, 10.5],
      [5, 10.5],
      [21, 9],
    ]) {
      c.beginPath();
      c.arc(x + dx, y + 2, r, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffffff';
    for (const [dx, r] of [
      [-24, 7.5],
      [-11, 10],
      [5, 10],
      [21, 8.5],
    ]) {
      c.beginPath();
      c.arc(x + dx, y - 1, r, 0, TAU);
      c.fill();
    }
    // a wide, chunky temple: floor, three thick columns, roof
    c.strokeStyle = ink;
    c.lineWidth = LW;
    c.fillStyle = '#e8c98a';
    c.fillRect(x - 26, y - 14, 52, 6);
    c.strokeRect(x - 26, y - 14, 52, 6);
    for (const dx of [-21, -3.5, 14]) {
      c.fillStyle = '#fffaf0';
      c.fillRect(x + dx, y - 30, 7, 16);
      c.strokeRect(x + dx, y - 30, 7, 16);
    }
    c.fillStyle = '#f2b632';
    c.fillRect(x - 28, y - 35, 56, 5);
    c.strokeRect(x - 28, y - 35, 56, 5);
    c.beginPath();
    c.moveTo(x - 29, y - 35);
    c.lineTo(x, y - 47);
    c.lineTo(x + 29, y - 35);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = '#fff3c0';
    c.beginPath();
    c.arc(x, y - 39.5, 2.6, 0, TAU);
    c.fill();
    // its halo
    const hy = y - 53 + Math.sin(t * 2) * 1.5;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = 'rgba(255,214,90,.5)';
    c.lineWidth = 7;
    c.beginPath();
    c.ellipse(x, hy, 10, 3.2, 0, 0, TAU);
    c.stroke();
    c.restore();
    c.strokeStyle = '#f2b632';
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(x, hy, 10, 3.2, 0, 0, TAU);
    c.stroke();
    h = 60;
  }
  c.restore();
  return h;
}
function mapBonusDraw(c, t) {
  for (const B of BONUS) {
    if (B.parent || !bonusOpen(B)) continue;
    const kid = BONUS.find(k => k.parent === B.id && bonusOpen(k) && !(ADV.robes || {})[k.skin]); // a bonus level still to win there
    const [x, y] = B.pos,
      won = (ADV.robes || {})[B.skin],
      bob = Math.sin(t * 2 + x) * 3,
      near = MAP.nearB === B.id;
    c.fillStyle = 'rgba(0,0,0,.3)';
    c.beginPath();
    c.ellipse(x, y + 4, 32, 8, 0, 0, TAU);
    c.fill();
    const ph = mapBonusProp(c, B, x, y, t);
    c.font = '18px sans-serif';
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    MAP2.bonusIcon(c, won ? B.skin : null, x, y - ph - 14 + bob); // drawn badge instead of an emoji
    if (!won) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(x, y - 20, 2, x, y - 20, 40 + 4 * Math.sin(t * 3));
      g.addColorStop(0, 'rgba(255,230,150,.45)');
      g.addColorStop(1, 'rgba(255,200,80,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y - 20, 44, 0, TAU);
      c.fill();
      c.restore();
    }
    if (near || won || kid) {
      // at least ~12 px on screen (they were ~8 px in the overview)
      const C2 = MAP.cam,
        dk = MAP.cv.width / (MAP.cv.getBoundingClientRect().width || MAP.cv.width),
        fs = clamp((12.5 * dk) / ((C2 && C2.s) || 1), 11, 24),
        ly = y + 7 + fs;
      c.font = `900 ${fs.toFixed(1)}px Nunito, sans-serif`;
      c.lineWidth = Math.max(3, fs * 0.28);
      c.lineJoin = 'round';
      c.strokeStyle = 'rgba(20,10,40,.8)';
      const s = kid ? '👁️ Niveau bonus !' : won ? '✔ Robe gagnée' : 'Défi bonus !';
      c.strokeText(s, x, ly);
      c.fillStyle = kid ? '#d9a6ff' : won ? '#9dffb0' : '#ffd76e';
      c.fillText(s, x, ly);
    }
    c.textAlign = 'left';
  }
}
const mapBonusHit = (x, y) =>
  BONUS.find(B => !B.parent && bonusOpen(B) && Math.hypot(B.pos[0] - x, B.pos[1] - 20 - y) < 34);
function mapBonusWalk(B) {
  // to the level next to it along the trails (or straight to the heavens' star), then the last steps to its building
  if (MAPN[B.at] && mapOpen(B.at)) {
    mapWalkTo(B.at);
    MAP.wiz.way.push(B.pos.slice());
  } else {
    MAP.wiz.way = [B.pos.slice()];
    MAP.wiz.tx = null;
  }
}
function mapBonusCard(el) {
  const B = BONUS.find(b => b.id === MAP.nearB);
  el.innerHTML = '';
  const won = (ADV.robes || {})[B.skin],
    S = SKINS[B.skin],
    best = (ADV.bbest || {})[B.rec || B.id];
  const h = document.createElement('div');
  h.className = 'mc-w';
  h.style.color = WORLDS[B.w].c;
  h.textContent =
    '✦ Défi bonus · ' + WORLDS[B.w].n.replace(' (stage bonus)', '').replace(' (secret)', '');
  const n = document.createElement('b');
  n.textContent = B.ic + ' ' + B.n;
  const d = document.createElement('p');
  d.className = 'mc-d';
  d.textContent = B.d;
  const r = document.createElement('small');
  r.textContent = won
    ? '✔ ' + S.n + ' gagnée' + (best != null ? ' · record : ' + best : '')
    : 'Récompense : ' + S.ic + ' ' + S.n + ' (+10 % de chauffe pour ta baguette)';
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'mbtn';
  b.textContent = 'Jouer ▶';
  b.addEventListener('click', () => bonusStart(B.id));
  el.append(h, n, d, r, b);
  if (B.game === 'chorale' && AC) {
    const K = BONUS.find(k => k.parent === B.id && bonusOpen(k) && !(ADV.robes || {})[k.skin]);
    chPrepare((K && K.song) || B.song || 'seraph');
  } // (its music starts being prepared already)
  // its bonus level, once the first one is won
  for (const K of BONUS.filter(k => k.parent === B.id && bonusOpen(k))) {
    const kw = (ADV.robes || {})[K.skin],
      KS = SKINS[K.skin],
      kb = (ADV.bbest || {})[K.rec || K.id];
    const kn = document.createElement('b');
    kn.className = 'mc-bonus';
    kn.textContent = '✦ Niveau bonus : ' + K.ic + ' ' + K.n;
    const kr = document.createElement('small');
    kr.textContent = kw
      ? '✔ ' + KS.n + ' gagnée' + (kb != null ? ' · record : ' + kb : '')
      : 'Récompense : ' + KS.ic + ' ' + KS.n + ' (+10 % de chauffe pour ta baguette)';
    const kbt = document.createElement('button');
    kbt.type = 'button';
    kbt.className = 'mbtn mbtn-dv';
    kbt.textContent = 'Jouer le niveau bonus ▶';
    kbt.addEventListener('click', () => bonusStart(K.id));
    el.append(kn, kr, kbt);
  }
  el.hidden = false;
}
/* --- le moteur des mini-jeux : un écran à part, avec sa propre boucle --- */
const BG_ = {
  on: false,
  B: null,
  g: null,
  S: null,
  raf: 0,
  last: 0,
  cv: null,
  c: null,
  down: false,
  lw: 1600,
  lh: 900,
};
const BW = 1600,
  BH = 900;
function bgNote(inst, m, v = 0.7, dur = 0.5) {
  ensureAudio();
  if (!AC) return;
  try {
    auNote(inst, m, AC.currentTime + 0.01, dur, v * auSv() * 1.2, { out: AU.mix, pri: 1 });
  } catch (e) {}
}
function bgTxt(c, s, x, y, size, col, al = 'center', w = 900) {
  c.font = w + ' ' + size + 'px Nunito, sans-serif';
  c.textAlign = al;
  c.lineWidth = Math.max(3, size / 7);
  c.strokeStyle = 'rgba(20,10,40,.75)';
  c.strokeText(s, x, y);
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function bgHeart(c, x, y, s, on) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.fillStyle = on ? '#ff4d6d' : 'rgba(0,0,0,.35)';
  c.strokeStyle = '#3a0010';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(0, 6);
  c.bezierCurveTo(-14, -4, -8, -14, 0, -7);
  c.bezierCurveTo(8, -14, 14, -4, 0, 6);
  c.fill();
  c.stroke();
  c.restore();
}
// a small wizard in your robe (and its pattern)
function bgWiz(c, x, y, s, t, skin, noHat) {
  // noHat: (the basket game) no shadow of its own; his hat stays, behind the basket
  const w = WZ[0],
    col = skin ? SKINS[skin].c : robeCol(w),
    sk = skin || wSkin(w);
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (!noHat) {
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(0, 3, 40, 8, 0, 0, TAU);
    c.fill();
  } // (the basket game draws its own shadow, on the ground)
  if (sk) skinBack(c, sk, t);
  const gr = c.createLinearGradient(-34, 0, 34, 0);
  gr.addColorStop(0, shade(col, -0.35));
  gr.addColorStop(0.6, col);
  gr.addColorStop(1, shade(col, 0.15));
  c.fillStyle = gr;
  c.strokeStyle = '#1a0a2a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-36, 0);
  c.quadraticCurveTo(-24, -40, -16, -74);
  c.lineTo(16, -74);
  c.quadraticCurveTo(24, -40, 36, 0);
  c.closePath();
  c.fill();
  c.stroke();
  if (sk) skinDecor(c, sk, t);
  else {
    c.fillStyle = '#f6c453';
    c.fillRect(-20, -48, 40, 5);
  }
  const drawHat = () => {
    const hat = shade(col, -0.2);
    c.fillStyle = hat;
    c.beginPath();
    c.ellipse(2, -98, 30, 7, 0, 0, TAU);
    c.fill();
    c.beginPath();
    c.moveTo(-18, -100);
    c.quadraticCurveTo(-4, -130, -22 + Math.sin(t * 2) * 3, -168);
    c.quadraticCurveTo(6, -140, 22, -100);
    c.closePath();
    c.fill();
    c.stroke();
    if (sk) skinHat(c, sk, t, hat);
    else {
      c.fillStyle = '#ffe28a';
      c.save();
      c.translate(0, -124);
      starPath(c, 6, 2.6, 5);
      c.fill();
      c.restore();
    }
    if (sk) skinAura(c, sk, t);
  };
  c.fillStyle = '#ffd9b8';
  c.beginPath();
  c.arc(2, -88, 15, 0, TAU);
  c.fill();
  c.fillStyle = '#f4f2ff';
  c.beginPath();
  c.moveTo(-12, -86);
  c.quadraticCurveTo(-8, -50, 6, -44);
  c.quadraticCurveTo(12, -60, 16, -86);
  c.quadraticCurveTo(2, -78, -12, -86);
  c.fill();
  c.fillStyle = '#222';
  c.beginPath();
  c.arc(8, -92, 2, 0, TAU);
  c.fill();
  drawHat(); // (in the basket game, the basket and the Gloubis are drawn over it)
  c.restore();
}
function bgPt(e) {
  const r = BG_.cv.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * BG_.lw, ((e.clientY - r.top) / r.height) * BG_.lh];
}
// (until 4.7.4 the mini-games multiplied the screen's sharpness by the quality's: 1.25 × 2 on a laptop screen at 125 %
// in « Haute », so they were drawn in 3840×2160, four times the pixels of the rest of the game, and crawled on small GPUs)
function bgSize() {
  const cv = BG_.cv,
    r = cv.getBoundingClientRect(),
    d = cvDpr(r.width, r.height);
  cv.width = Math.max(320, Math.round(r.width * d));
  cv.height = Math.max(180, Math.round(r.height * d));
}
function bgEnsure() {
  if (BG_.cv) return;
  const cv = (BG_.cv = $('#bgcv'));
  BG_.c = cv.getContext('2d');
  cv.addEventListener('pointerdown', e => {
    if (!BG_.S || BG_.S.st !== 'play') return;
    e.preventDefault();
    BG_.down = true;
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
    const p = bgPt(e);
    BG_.mx = p[0];
    BG_.my = p[1];
    if (BG_.g.down) BG_.g.down(BG_.S, p[0], p[1]);
  });
  cv.addEventListener('pointermove', e => {
    const p = bgPt(e);
    BG_.mx = p[0];
    BG_.my = p[1];
    if (BG_.S && BG_.S.st === 'play' && BG_.g.move) BG_.g.move(BG_.S, p[0], p[1]);
  });
  const up = e => {
    if (!BG_.down) return;
    BG_.down = false;
    if (BG_.S && BG_.S.st === 'play' && BG_.g.rel) {
      const p = bgPt(e);
      BG_.g.rel(BG_.S, p[0], p[1]);
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  new ResizeObserver(bgSize).observe(cv);
  $('#bgquit').addEventListener('click', () => {
    sfx('click');
    bonusQuit();
  });
  $('#bgpause').addEventListener('click', () => {
    sfx('click');
    bgPanelPause();
  });
  // leaving the game (another tab, another window, the phone's home screen) pauses it
  const away = () => {
    if (BG_.on && BG_.S && (BG_.S.st === 'play' || BG_.S.st === 'count')) bgPanelPause();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) away();
  });
  window.addEventListener('blur', away);
  // keys go to the mini-game, never to the map or the menu behind it
  addEventListener(
    'keydown',
    e => {
      if (!BG_.on || !$('#calov').hidden) return; // (the rhythm setting takes the keys while it is open)
      const k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!$('#bgpanel').hidden) bonusQuit();
        else bgPanelPause();
        return;
      }
      if (e.target && e.target.tagName === 'BUTTON' && (k === 'Enter' || k === ' ')) return;
      e.stopImmediatePropagation();
      if (k.startsWith('Arrow') || k === ' ') e.preventDefault();
      if (BG_.S && BG_.S.st === 'play' && BG_.g.key && !e.repeat)
        BG_.g.key(BG_.S, k.toLowerCase(), true);
    },
    true
  );
  addEventListener(
    'keyup',
    e => {
      if (!BG_.on) return;
      e.stopImmediatePropagation();
      if (BG_.S && BG_.S.st === 'play' && BG_.g.key) BG_.g.key(BG_.S, e.key.toLowerCase(), false);
    },
    true
  );
}
function bonusStart(id) {
  const B = BONUS.find(b => b.id === id);
  if (!B || !bonusOpen(B)) return;
  ensureAudio();
  sfx('click');
  bgEnsure();
  MAP.stop = true;
  MAP.keys = {};
  Object.assign(BG_, {
    on: true,
    B,
    g: BGAMES[B.game],
    S: null,
    down: false,
    chId: B.song || 'seraph',
  });
  $('#bgov').hidden = false;
  $('#bgtitle').textContent = B.ic + ' ' + B.n;
  bgLayout();
  bgPanel('intro');
  if (!BG_.raf) {
    BG_.last = performance.now();
    BG_.raf = requestAnimationFrame(bgLoop);
  }
}
function bonusQuit() {
  chMixStop(BG_.chLast);
  BG_.chLast = null; // (the choir's prepared band stops with the game)
  BG_.on = false;
  BG_.S = null;
  if (document.fullscreenElement === $('#bgov')) document.exitFullscreen().catch(() => {});
  $('#bgov').hidden = true;
  if (!$('#scr-levels').hidden && !menuEl.hidden) {
    MAP.stop = false;
    if (!MAP.raf) {
      MAP.last = performance.now();
      MAP.raf = requestAnimationFrame(mapLoop);
    }
    mapCard();
    setTimeout(() => MAP.cv && MAP.cv.focus({ preventScroll: true }), 30);
  }
}
// a game can ask for a portrait screen (the choir, on a phone): the logical size and the stage change with it
function bgLayout() {
  const port = !!(BG_.g.portrait && BG_.g.portrait()),
    ratio = innerHeight / Math.max(1, innerWidth);
  // in portrait the picture takes the whole height of the phone (between 13:9 and 21:9)
  BG_.lw = port ? 900 : BW;
  BG_.lh = port ? Math.round(900 * (ratio > 1.3 ? clamp(ratio, 1.45, 2.3) : 16 / 9)) : BH;
  $('#bgov').classList.toggle('portrait', port);
  const st = document.querySelector('.bgstage');
  st.style.aspectRatio = port ? BG_.lw + '/' + BG_.lh : '';
  st.style.width = port ? `min(100vw, calc(100dvh * ${BG_.lw} / ${BG_.lh}))` : '';
  bgSize();
}
function bgPlay() {
  bgLayout();
  // on a phone in portrait mode: full screen and, where the browser allows it, the screen locked upright
  if (BG_.lw < BG_.lh && document.fullscreenEnabled && !document.fullscreenElement)
    $('#bgov')
      .requestFullscreen()
      .then(
        () => screen.orientation && screen.orientation.lock && screen.orientation.lock('portrait')
      )
      .catch(() => {});
  BG_.S = { t: 0, st: 'play' };
  BG_.g.init(BG_.S);
  BG_.down = false;
  $('#bgpanel').hidden = true;
  sfx('magic');
  setTimeout(() => BG_.cv.focus({ preventScroll: true }), 20);
}
function bgPanelPause() {
  const S = BG_.S;
  if (!S || (S.st !== 'play' && S.st !== 'count')) return;
  if (S.st === 'play' && BG_.g.pause) BG_.g.pause(S); // (from the countdown the game is still paused)
  S.st = 'pause';
  BG_.down = false;
  bgPanel('pause');
}
// « Reprendre »: a countdown of 3 over the frozen game, then it goes on exactly where it stopped
function bgResume() {
  const S = BG_.S;
  if (!S) return;
  $('#bgpanel').hidden = true;
  S.st = 'count';
  S.cd = 3;
  S.cdN = 4;
  setTimeout(() => BG_.cv.focus({ preventScroll: true }), 20);
}
function bgCount(S, dt) {
  S.cd -= dt;
  const n = Math.ceil(S.cd);
  if (n !== S.cdN && n > 0) {
    S.cdN = n;
    sfx('click');
  }
  if (S.cd <= 0) {
    S.st = 'play';
    if (BG_.g.resume) BG_.g.resume(S);
    sfx('magic');
  }
}
function bgCountDraw(c, S) {
  const W = BG_.lw,
    H = BG_.lh,
    n = Math.max(1, Math.ceil(S.cd)),
    f = S.cd - Math.floor(S.cd); // (f: 1 → 0 during each second)
  c.save();
  c.setTransform(BG_.cv.width / W, 0, 0, BG_.cv.height / H, 0, 0);
  c.fillStyle = 'rgba(10,6,30,.35)';
  c.fillRect(0, 0, W, H);
  c.globalAlpha = clamp(f * 2.2, 0, 1);
  bgTxt(c, String(n), W / 2, H / 2 + 40, Math.round(130 + (1 - f) * 70), '#fff');
  c.globalAlpha = 1;
  bgTxt(c, 'Prêt ?', W / 2, H / 2 - 110, 40, '#ffd76e');
  c.restore();
}
// how each one is played with a gamepad
const BG_PAD = {
  jongle: 'Stick gauche : courir · Ⓐ : foncer',
  curling: 'Stick gauche : viser · garde Ⓐ : la force, relâche : lancer · garde Ⓐ : balayer',
  simon: '◀ ▶ ou stick gauche : choisir un volcan · Ⓐ : le faire chanter',
  billard: 'Stick gauche : viser · stick droit ou ▲ ▼ : la force · Ⓐ : tirer',
  chorale: 'Ⓧ gauche · Ⓐ bas · Ⓨ haut · Ⓑ droite, ou la croix',
};
// the panel over the mini-game: rules before, pause, and the result
function bgPanel(kind, res) {
  const B = BG_.B,
    S = SKINS[B.skin],
    p = $('#bgpanel'),
    won = (ADV.robes || {})[B.skin];
  p.textContent = '';
  p.hidden = false;
  const h = document.createElement('h2'),
    tx = document.createElement('p'),
    row = document.createElement('div');
  row.className = 'bgbtns';
  const btn = (t, f, cls) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn' + (cls ? ' ' + cls : '');
    b.textContent = t;
    b.addEventListener('click', f);
    row.append(b);
    return b;
  };
  const prev = document.createElement('canvas');
  prev.width = 220;
  prev.height = 230;
  prev.className = 'bgrobe';
  const pc = prev.getContext('2d');
  pc.translate(110, 214);
  bgWiz(pc, 0, 0, 1.15, 0, B.skin);
  if (kind === 'intro') {
    if (BG_.g === BG_CHORALE && store.get('sw_choff', 'x') === 'x') {
      p.hidden = true;
      calibOpen(() => bgPanel('intro'));
      return;
    } // the first time: set your rhythm first
    h.textContent = B.ic + ' ' + B.n;
    tx.textContent = B.d;
    const r = document.createElement('p');
    r.className = 'bgrw';
    r.textContent = won
      ? '✔ Tu as déjà la ' + S.n + '. Rejoue pour battre ton record !'
      : 'Récompense : ' + S.ic + ' ' + S.n + ' (+10 % de chauffe pour ta baguette)';
    p.append(h, prev, tx, r);
    if (BG_.g.portrait) {
      const dv = document.createElement('p'),
        ph = bgDevice() === 'phone';
      dv.textContent = ph
        ? '📱 Tu joues sur téléphone : l’écran passe en portrait, les flèches en bas.'
        : '💻 Tu joues sur ordinateur : touches ' +
          chKeys()
            .map(k => k.toUpperCase())
            .join(' ') +
          ' ou ← ↓ ↑ →.';
      p.append(dv);
      btn(ph ? '💻 Je suis sur ordinateur' : '📱 Je suis sur téléphone', () => {
        store.set('sw_device', ph ? 'pc' : 'phone');
        sfx('click');
        bgLayout();
        bgPanel('intro');
      });
      btn('🎧 Régler le rythme (' + chOffTxt(chOff()) + ')', () => {
        sfx('click');
        p.hidden = true;
        calibOpen(() => bgPanel('intro'));
      });
    }
    const go = btn('▶ Commencer', bgPlay, 'primary');
    btn('Retour à la carte', bonusQuit);
    if (BG_.g === BG_CHORALE) chPrepGate(go, BG_.chId);
  } else if (kind === 'pause') {
    h.textContent = 'Pause';
    tx.textContent = B.d;
    p.append(h, tx);
    btn('▶ Reprendre', bgResume, 'primary');
    btn('Recommencer', bgPlay);
    btn('Retour à la carte', bonusQuit);
  } else {
    h.textContent = res.win ? '🎉 Bravo !' : 'Raté…';
    tx.textContent = res.msg;
    p.append(h);
    if (res.win) p.append(prev);
    p.append(tx);
    if (res.newRobe) {
      const r = document.createElement('p');
      r.className = 'bgrw';
      r.textContent =
        'Tu gagnes la ' +
        S.n +
        ' ! Ta baguette supporte maintenant ' +
        Math.round((heatCap() - 1) * 100) +
        ' % de chaleur en plus.' +
        Object.values(DSKINS)
          .filter(q => q.of === B.skin)
          .map(q => ' Et le mage noir gagne un costume : « ' + q.n + ' » ' + q.ic)
          .join('');
      p.append(r);
      btn(
        '👗 Porter la robe',
        () => {
          const w = WZ[0];
          w.skin = B.skin;
          saveW(w);
          sfx('win');
          bonusQuit();
        },
        'primary'
      );
    }
    btn(res.win ? 'Rejouer' : '↻ Réessayer', bgPlay, res.win && res.newRobe ? '' : 'primary');
    btn('Retour à la carte', bonusQuit);
  }
  const gt = GPAD.on && kind !== 'end' && !res && BG_PAD[B.game];
  if (gt) {
    const q = document.createElement('p');
    q.textContent = '🎮 ' + gt;
    p.append(q);
  }
  p.append(row);
  setTimeout(() => {
    const b = p.querySelector('.btn.primary') || p.querySelector('.btn');
    if (b) b.focus();
  }, 30);
}
// the choir's start button waits for the first slice of its band (a few seconds);
// after 20 s it lets you play anyway, with the band played live
function chPrepGate(b, id) {
  const job = chPrepare(id);
  if (!job || chMixReady(id)) return;
  const t0 = performance.now();
  b.disabled = true;
  const tick = () => {
    if (!b.isConnected) return; // (the panel was replaced)
    if (chMixReady(id) || !CH_MIX.job || performance.now() - t0 > 20000) {
      b.disabled = false;
      b.textContent = '▶ Commencer';
      b.focus();
      return;
    }
    b.textContent = '🎼 Préparation de la musique…';
    setTimeout(tick, 150);
  };
  b.textContent = '🎼 Préparation de la musique…';
  setTimeout(tick, 150); // (the button is not in the page yet: the panel adds its row of buttons last)
}
function bgEnd(win, msg, score, better) {
  const S = BG_.S,
    B = BG_.B;
  if (!S || S.st === 'end') return;
  S.st = 'end';
  ADV.bbest = ADV.bbest || {};
  ADV.robes = ADV.robes || {};
  const rk = B.rec || B.id; // (a game that changed keeps its new record apart from the old one)
  if (score != null && (ADV.bbest[rk] == null || better(score, ADV.bbest[rk])))
    ADV.bbest[rk] = score;
  let newRobe = false;
  if (win && !ADV.robes[B.skin]) {
    ADV.robes[B.skin] = 1;
    newRobe = true;
  }
  store.set('sw_adv', ADV);
  sfx(win ? 'fanfare' : 'sad');
  setTimeout(
    () => {
      if (BG_.on && BG_.S === S) bgPanel('end', { win, msg, newRobe });
    },
    win ? 900 : 700
  );
}
function bgLoop(now) {
  if (!BG_.on) {
    BG_.raf = 0;
    return;
  }
  const dt = Math.min(0.05, Math.max(0, (now - BG_.last) / 1000));
  BG_.last = now;
  const c = BG_.c,
    cv = BG_.cv,
    S = BG_.S,
    g = BG_.g;
  const p0 = performance.now(),
    raw = PERF.bgPrev ? (now - PERF.bgPrev) / 1000 : 0;
  PERF.bgPrev = now;
  if (S && S.st === 'play') {
    S.t += dt;
    g.up(S, dt);
  } else if (S && S.st === 'count') bgCount(S, dt);
  else if (S && S.st === 'end' && S.fx && S.fx.length) bgFx(S, dt); // (at the end, the sparks still there burn out instead of staying frozen)
  const p1 = performance.now();
  c.setTransform(cv.width / BG_.lw, 0, 0, cv.height / BG_.lh, 0, 0);
  g.draw(c, S || { t: now / 1000, st: 'intro', pre: 1 }, now / 1000);
  if (S && S.st === 'count') bgCountDraw(c, S);
  const p2 = performance.now();
  perfFrame(raw, p1 - p0, p2 - p1);
  fpsTick(raw, p2 - p0); // (the automatic quality works in the bonus games too)
  BG_.raf = requestAnimationFrame(bgLoop);
}

/* --- 1. le Panier à Gloubis (forêt), since 4.7.1 ---
   The Gloubis fall from the trees; the wizard runs with a straw basket on his head to catch them all.
   Run: arrows (or A/D, Q/D), or hold a side of the screen. Dash: Space, or tap twice (2 s to recharge).
   They come more and more often and a little faster, but each one is always placed so that it can be caught. */
const GLOUBI_COL = ['#7dff6a', '#6fd0ff', '#ff9de2', '#ffd76e'];
const JG = {
  G0: 830,
  Y: 840,
  run: 640,
  dash: 1500,
  dashT: 0.22,
  dashCd: 2,
  half: 58,
  rim: 162,
  xmin: 120,
  xmax: BW - 120,
  warn: 0.85,
  r: 28,
};
const jgVmax = S => 320 + S.t * 2.4; // how fast they fall at most (320 → 464 px/s)
const jgEvery = S => 1.5 - Math.min(1, S.t / 55) * 0.62; // one every 1.5 s → 0.88 s
// when will a Gloubi that starts falling now (after its warning) reach the basket?
function jgLandT(S) {
  const g = 700,
    v = jgVmax(S),
    d = JG.Y - JG.rim + 70,
    tv = v / g,
    dv = (v * v) / (2 * g);
  return JG.warn + (d <= dv ? Math.sqrt((2 * d) / g) : tv + (d - dv) / v);
}
function jgSpawn(S, near) {
  const land = S.t + jgLandT(S),
    reach = JG.run * 0.7;
  if (S.g.some(o => !o.got && Math.abs(o.land - land) < 0.55)) return false; // two would come down together: wait a little
  // the Gloubi that lands just before this one: this one must be reachable from it in time
  let prev = null;
  for (const o of S.g) if (!o.got && o.land <= land && (!prev || o.land > prev.land)) prev = o;
  let x = rnd(JG.xmin, JG.xmax);
  if (near != null) x = clamp(near + rnd(-200, 200), JG.xmin, JG.xmax);
  else if (prev) {
    const span = Math.max(60, (land - prev.land) * reach + (S.t > 20 ? 120 : 40));
    for (let k = 0; k < 12 && Math.abs(x - prev.x) > span; k++) x = rnd(JG.xmin, JG.xmax);
    if (Math.abs(x - prev.x) > span)
      x = clamp(prev.x + Math.sign(x - prev.x) * span * Math.random(), JG.xmin, JG.xmax);
  }
  S.g.push({
    x,
    y: -50,
    vy: 0,
    warn: JG.warn,
    land,
    col: GLOUBI_COL[S.n++ % 4],
    r: JG.r,
    sway: S.t > 20 ? rnd(-1, 1) : 0,
    ph: rnd(0, TAU),
    rot: 0,
  });
  sfx('pop');
  return true;
}
function jgDash(S, dir) {
  if (S.dcd > 0) return;
  S.ddir = dir || S.face || 1;
  S.dt = JG.dashT;
  S.dcd = JG.dashCd;
  sfx('whoosh');
  for (let i = 0; i < 4; i++)
    (S.dust = S.dust || []).push({
      x: S.px - S.ddir * rnd(20, 40),
      y: JG.Y - rnd(4, 14),
      vx: -S.ddir * rnd(80, 180),
      vy: rnd(-40, -10),
      r: rnd(9, 14),
      l: 0.5,
      ml: 0.5,
    });
}
const BG_JONGLE = {
  init(S) {
    Object.assign(S, {
      g: [],
      hearts: 3,
      hits: 0,
      n: 0,
      goal: 60,
      fx: [],
      px: BW / 2,
      pv: 0,
      face: 1,
      kl: 0,
      kr: 0,
      hold: 0,
      dt: 0,
      dcd: 0,
      ddir: 1,
      next: 1.2,
      pile: [],
      tapT: -9,
      bob: 0,
    });
  },
  up(S, dt) {
    if (S.t >= S.goal)
      return bgEnd(
        true,
        'Tu as attrapé ' + S.hits + ' Gloubis en ' + S.goal + ' secondes !',
        S.hits,
        (a, b) => a > b
      );
    // more and more Gloubis, always one at a time
    S.next -= dt;
    if (S.next <= 0) {
      if (jgSpawn(S)) S.next = jgEvery(S) * rnd(0.9, 1.1);
      else S.next = 0.1;
    } // (one at a time: never two together)
    // running and dashing
    const dir = (S.kr || S.hold > 0 ? 1 : 0) - (S.kl || S.hold < 0 ? 1 : 0);
    if (dir) S.face = dir;
    S.dcd = Math.max(0, S.dcd - dt);
    if (S.dt > 0) {
      S.dt -= dt;
      S.pv = S.ddir * JG.dash;
    } else S.pv += (dir * JG.run - S.pv) * Math.min(1, dt * 14);
    S.px = clamp(S.px + S.pv * dt, JG.xmin, JG.xmax);
    if (S.px <= JG.xmin || S.px >= JG.xmax) S.pv = 0;
    S.bob += Math.abs(S.pv) * dt * 0.025;
    // the look of the run: he leans with his speed (smoothly), and the basket lags behind like on a spring
    const acc = (S.pv - (S.pv0 || 0)) / Math.max(dt, 1e-3);
    S.pv0 = S.pv;
    S.lean =
      (S.lean || 0) +
      (clamp(S.pv / JG.run, -1.3, 1.3) * 0.18 - (S.lean || 0)) * Math.min(1, dt * 14); // a steady forward lean, about 10°
    S.swv = (S.swv || 0) + (-(S.sway || 0) * 140 - (S.swv || 0) * 9 - acc * 0.00045) * dt;
    S.sway = clamp((S.sway || 0) + S.swv * dt, -0.22, 0.22);
    S.dust = (S.dust || []).filter(d => (d.l -= dt) > 0);
    for (const d of S.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += 30 * dt;
    }
    if (
      Math.abs(S.pv) > 200 &&
      S.dt <= 0 &&
      Math.floor((S.bob * 3) / Math.PI) !==
        Math.floor(((S.bob - Math.abs(S.pv) * dt * 0.025) * 3) / Math.PI)
    )
      for (let i = 0; i < 2; i++)
        S.dust.push({
          x: S.px - Math.sign(S.pv) * rnd(24, 34),
          y: JG.Y - rnd(2, 10),
          vx: -Math.sign(S.pv) * rnd(20, 60),
          vy: rnd(-30, -10),
          r: rnd(6, 10),
          l: 0.45,
          ml: 0.45,
        }); // a puff at the back foot, every other step
    // the Gloubis fall
    const vmax = jgVmax(S),
      rimY = JG.Y - JG.rim;
    for (const o of S.g) {
      if (o.got) {
        o.got += dt;
        continue;
      }
      if (o.warn > 0) {
        o.warn -= dt;
        continue;
      }
      const py = o.y;
      o.vy = Math.min(vmax, o.vy + 700 * dt);
      o.y += o.vy * dt;
      o.x = clamp(o.x + Math.sin(S.t * 2 + o.ph) * o.sway * 40 * dt, 40, BW - 40);
      o.rot = Math.sin(S.t * 3 + o.ph) * 0.15;
      // into the basket: it crosses the rim, above the basket
      if (py < rimY && o.y >= rimY && Math.abs(o.x - S.px) < JG.half + o.r * 0.5) {
        o.got = 0.001;
        S.hits++;
        S.pile.push(o.col);
        if (S.pile.length > 12) S.pile.shift();
        bgNote('xylo', [72, 74, 76, 79, 81, 84][S.hits % 6], 0.5, 0.3);
        sfx('pop');
        bgBurst(S, o.x, rimY, o.col, 10, 220, 0);
        S.fx.push({
          x: S.px,
          y: rimY - 40,
          l: 0.8,
          ml: 0.8,
          txt: '+1',
          c: '#ffd84a',
          vx: 0,
          vy: -90,
        });
        continue;
      }
      if (o.y > JG.G0 - o.r * 0.6) {
        o.got = -1;
        S.hearts--;
        sfx('hurt');
        for (let i = 0; i < 18; i++)
          S.fx.push({
            x: o.x,
            y: JG.G0,
            vx: rnd(-300, 300),
            vy: rnd(-460, -120),
            l: 0.7,
            ml: 0.7,
            c: o.col,
            s: rnd(5, 11),
            g: 900,
          });
        if (S.hearts <= 0)
          return bgEnd(
            false,
            'Trois Gloubis sont tombés par terre… Tu en as attrapé ' +
              S.hits +
              ' en ' +
              Math.floor(S.t) +
              ' secondes.',
            S.hits,
            (a, b) => a > b
          );
      }
    }
    S.g = S.g.filter(o => !(o.got < 0 || o.got > 0.25));
    bgFx(S, dt);
  },
  // a side of the screen: run that way (as long as it is held); two quick taps: dash
  down(S, x) {
    const d = x < BW / 2 ? -1 : 1;
    S.hold = d;
    if (S.t - S.tapT < 0.3 && S.tapSide === d) {
      jgDash(S, d);
      S.tapT = -9;
    } else {
      S.tapT = S.t;
      S.tapSide = d;
    }
  },
  move(S, x) {
    if (BG_.down) S.hold = x < BW / 2 ? -1 : 1;
  },
  rel(S) {
    S.hold = 0;
  },
  key(S, k, on) {
    if (k === 'arrowleft' || k === 'a' || k === 'q') S.kl = on ? 1 : 0;
    else if (k === 'arrowright' || k === 'd') S.kr = on ? 1 : 0;
    else if (on && (k === ' ' || k === 'shift' || k === 'arrowup' || k === 'w' || k === 'z'))
      jgDash(S, (S.kr ? 1 : 0) - (S.kl ? 1 : 0) || S.face);
  },
  draw(c, S, t) {
    jgDraw(c, S, t);
  },
};

/* --- 2. le Curling du Yéti (montagnes gelées) --- */
const CU = {
  x0: 70,
  x1: 1530,
  y0: 252,
  y1: 768,
  sx: 240,
  sy: 510,
  hx: 1300,
  hy: 510,
  px: 830,
  r: 30,
  rings: [
    [56, 5],
    [112, 3],
    [170, 1],
  ],
  goal: 14,
};
const cuScore = S =>
  S.stones.reduce((a, s) => {
    const d = Math.hypot(s.x - CU.hx, s.y - CU.hy);
    for (const [R, p] of CU.rings) if (d <= R) return a + p;
    return a;
  }, 0);
// the gauge gives the distance the stone slides without sweeping, in a straight line: empty = it barely leaves,
// full = well past the end. So the target is always at the same place on the gauge, the green band.
const CU_DMIN = 160,
  CU_DSPAN = 1400,
  CU_DEC = 175;
const cuSpeed = pow => Math.sqrt(2 * CU_DEC * (CU_DMIN + pow * CU_DSPAN));
const cuPowAt = x => (x - CU.sx - CU_DMIN) / CU_DSPAN; // the gauge level that stops the stone at x
const BG_CURLING = {
  init(S) {
    Object.assign(S, {
      stones: [],
      left: 6,
      ph: 'aim',
      ang: 0,
      pow: 0,
      ch: 0,
      cur: null,
      peng: { y: CU.hy, t: 0 },
      sweep: 0,
      msg: '',
      msgT: 0,
      fx: [],
    });
  },
  up(S, dt) {
    const P = S.peng;
    P.t += dt;
    P.y = (CU.y0 + CU.y1) / 2 + Math.sin(P.t * 0.9) * 190;
    bgFx(S, dt);
    if (S.ph === 'charge') {
      S.ch += dt;
      S.pow = 0.5 - 0.5 * Math.cos((S.ch * TAU) / 2.2);
    } // a slower gauge: easier to stop where you want
    S.msgT -= dt;
    S.moodT = Math.max(0, (S.moodT || 0) - dt);
    if ((S.mood === 'joy' || S.mood === 'sad') && S.moodT <= 0 && !S.cur) S.mood = 'idle';
    if (S.ph !== 'roll') return;
    const sweep = BG_.down || S.keyDown;
    S.sweep = sweep ? S.sweep + dt : 0;
    let moving = false;
    for (const s of S.stones) {
      const sp = Math.hypot(s.vx, s.vy);
      if (sp > 0) {
        const dec = (s === S.cur && sweep ? 85 : CU_DEC) * dt,
          k = Math.max(0, sp - dec) / sp;
        s.vx *= k;
        s.vy *= k;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.spin += sp * dt * 0.01;
        (s.tr = s.tr || []).push([s.x, s.y]);
        if (s.tr.length > 26) s.tr.shift();
        if (Math.hypot(s.vx, s.vy) < 4) {
          s.vx = s.vy = 0;
          s.tr = null;
        } else moving = true;
      }
      if (s.y < CU.y0 + CU.r) {
        s.y = CU.y0 + CU.r;
        s.vy = Math.abs(s.vy) * 0.7;
        sfx('clash');
      }
      if (s.y > CU.y1 - CU.r) {
        s.y = CU.y1 - CU.r;
        s.vy = -Math.abs(s.vy) * 0.7;
        sfx('clash');
      }
      if (s.x > CU.x1 + CU.r) {
        s.out = 1;
        S.msg = 'Dehors !';
        S.msgT = 1.2;
      }
      // the penguin: an obstacle that bounces stones
      const dx = s.x - CU.px,
        dy = s.y - P.y,
        d = Math.hypot(dx, dy);
      if (d < CU.r + 38) {
        const nx = dx / d,
          ny = dy / d,
          vn = s.vx * nx + s.vy * ny;
        s.x = CU.px + nx * (CU.r + 38);
        s.y = P.y + ny * (CU.r + 38);
        if (vn < 0) {
          s.vx -= 1.8 * vn * nx;
          s.vy -= 1.8 * vn * ny;
          s.vx *= 0.8;
          s.vy *= 0.8;
          sfx('pop');
          S.msg = 'Pingouin !';
          S.msgT = 1;
        }
      }
    }
    S.stones = S.stones.filter(s => !s.out);
    for (let i = 0; i < S.stones.length; i++)
      for (let j = i + 1; j < S.stones.length; j++) {
        const a = S.stones[i],
          b = S.stones[j],
          dx = b.x - a.x,
          dy = b.y - a.y,
          d = Math.hypot(dx, dy) || 1;
        if (d < CU.r * 2) {
          const nx = dx / d,
            ny = dy / d,
            ov = CU.r * 2 - d;
          a.x -= (nx * ov) / 2;
          a.y -= (ny * ov) / 2;
          b.x += (nx * ov) / 2;
          b.y += (ny * ov) / 2;
          const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (rv < 0) {
            const j2 = -rv * 0.95;
            a.vx -= j2 * nx;
            a.vy -= j2 * ny;
            b.vx += j2 * nx;
            b.vy += j2 * ny;
            sfx('clash');
            moving = true;
          }
        }
      }
    // the crowd reads the stone's way: where would it stop?
    if (S.cur && moving) {
      const s = S.cur,
        v = Math.hypot(s.vx, s.vy) || 1,
        a = sweep ? 85 : 175,
        d = (v * v) / (2 * a),
        px = s.x + (s.vx / v) * d,
        py = s.y + (s.vy / v) * d;
      const good = px < CU.x1 && Math.hypot(px - CU.hx, py - CU.hy) <= CU.rings[2][0] + 10;
      if (good && S.mood !== 'hope') {
        S.mood = 'hope';
        S.moodT = 0;
      } else if (!good && S.mood === 'hope') S.mood = 'idle';
    }
    if (!moving) {
      if (S.cur) {
        const s = S.cur,
          inH = S.stones.includes(s) && Math.hypot(s.x - CU.hx, s.y - CU.hy) <= CU.rings[2][0];
        S.mood = inH ? 'joy' : 'sad';
        S.moodT = 2;
        if (inH) {
          sfx('lvl');
          for (let i = 0; i < 30; i++)
            S.fx.push({
              x: rnd(100, BW - 100),
              y: CU.y0 - 60,
              vx: rnd(-80, 80),
              vy: rnd(-300, -100),
              l: 1.4,
              ml: 1.4,
              c: ['#e04a5a', '#ffd76e', '#4ad0ff', '#7dff6a'][i % 4],
              s: rnd(3, 6),
              g: 400,
            });
        } else sfx('sad');
      }
      S.cur = null;
      if (S.left <= 0) {
        const sc = cuScore(S);
        return bgEnd(
          sc >= CU.goal,
          sc >= CU.goal
            ? sc + ' points : le Yéti t’applaudit !'
            : sc + ' points seulement… il en faut ' + CU.goal + '.',
          sc,
          (a, b) => a > b
        );
      }
      S.ph = 'aim';
    }
  },
  move(S, x, y) {
    if (S.ph === 'aim' || S.ph === 'charge')
      S.ang = clamp(Math.atan2(y - CU.sy, Math.max(200, x - CU.sx)), -0.2, 0.2);
  },
  down(S, x, y) {
    if (S.ph === 'aim') {
      BG_CURLING.move(S, x, y);
      S.ph = 'charge';
      S.ch = 0;
      sfx('click');
    }
  },
  rel(S) {
    if (S.ph !== 'charge') return;
    const v = cuSpeed(S.pow),
      s = { x: CU.sx, y: CU.sy, vx: Math.cos(S.ang) * v, vy: Math.sin(S.ang) * v, spin: 0 };
    S.stones.push(s);
    S.cur = s;
    S.left--;
    S.ph = 'roll';
    sfx('whoosh');
  },
  key(S, k, on) {
    if (k !== ' ' && k !== 'enter') return;
    S.keyDown = on;
    if (on) BG_CURLING.down(S, BG_.mx || 900, BG_.my || CU.sy);
    else BG_CURLING.rel(S);
  },
  draw(c, S, t) {
    cuDraw(c, S, t);
  },
};

/* --- 3. le Simon des volcans (volcan) --- */
const SI_X = [250, 525, 800, 1075, 1350],
  SI_COL = ['#ff4a3a', '#ff9a2a', '#ffe14a', '#7dff6a', '#c27bff'],
  SI_M = [60, 62, 64, 67, 69];
function siErupt(S, id, play) {
  const v = S.v[id];
  v.glow = 0.5;
  if (play) bgNote('xylo', SI_M[id] + 12, 0.8, 0.45);
  for (let i = 0; i < 24; i++)
    S.fx.push({
      x: v.x + rnd(-18, 18),
      y: 530 - (v.lift || 0),
      vx: rnd(-180, 180),
      vy: rnd(-720, -320),
      l: 1.1,
      c: i % 5 ? SI_COL[id] : '#3a2420',
      s: rnd(5, 11),
    });
  S.fx.push({ x: v.x, y: 530, vx: 0, vy: 0, l: 0.5, c: SI_COL[id], s: 0, ring: 1 });
}
function siRound(S, replay) {
  if (!replay) while (S.seq.length < S.len) S.seq.push((Math.random() * 5) | 0);
  S.ph = 'show';
  S.k = 0;
  S.tt = -0.8;
  S.idx = 0;
  S.iv = Math.max(0.34, 0.62 - (S.len - 3) * 0.04);
}
function siSwap(S) {
  // two volcanoes trade places (twice from 7 notes): follow them with your eyes!
  const n = S.len >= 7 ? 2 : 1;
  S.swaps = [];
  for (let k = 0; k < n; k++) {
    const a = (Math.random() * 5) | 0;
    let b = (Math.random() * 5) | 0;
    if (b === a) b = (a + 1 + ((Math.random() * 4) | 0)) % 5;
    S.swaps.push([a, b]);
  }
  S.ph = 'swap';
  S.tt = 0;
  S.sw = 0;
  sfx('whoosh');
}
const BG_SIMON = {
  init(S) {
    Object.assign(S, {
      v: SI_X.map((x, i) => ({ x, slot: i, glow: 0 })),
      seq: [],
      len: 3,
      lives: 3,
      fx: [],
      msg: '',
      msgT: 0,
      best: 0,
    });
    siRound(S);
  },
  up(S, dt) {
    for (const v of S.v) v.glow = Math.max(0, v.glow - dt);
    for (const p of S.fx) {
      p.l -= dt;
      if (p.ring) {
        p.s += dt * 400;
        continue;
      }
      p.vy += (p.g != null ? p.g : 900) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    S.fx = S.fx.filter(p => p.l > 0 && p.y < 850);
    S.msgT -= dt;
    S.tt += dt;
    if (S.ph === 'show') {
      if (S.tt >= S.k * S.iv && S.k < S.len) {
        siErupt(S, S.seq[S.k], true);
        S.k++;
      }
      if (S.k >= S.len && S.tt > S.len * S.iv + 0.3) {
        if (S.len >= 5) siSwap(S);
        else {
          S.ph = 'input';
          S.msg = 'À toi !';
          S.msgT = 1;
        }
      }
    } else if (S.ph === 'swap') {
      const [a, b] = S.swaps[S.sw],
        A = S.v[a],
        B2 = S.v[b],
        f = clamp(S.tt / 0.9, 0, 1),
        e = f * f * (3 - 2 * f);
      A.x = SI_X[A.slot] + (SI_X[B2.slot] - SI_X[A.slot]) * e;
      B2.x = SI_X[B2.slot] + (SI_X[A.slot] - SI_X[B2.slot]) * e;
      A.lift = Math.sin(f * Math.PI) * 90;
      B2.lift = -Math.sin(f * Math.PI) * 30;
      if (f >= 1) {
        const s = A.slot;
        A.slot = B2.slot;
        B2.slot = s;
        A.x = SI_X[A.slot];
        B2.x = SI_X[B2.slot];
        A.lift = B2.lift = 0;
        S.sw++;
        S.tt = 0;
        if (S.sw >= S.swaps.length) {
          S.ph = 'input';
          S.msg = 'À toi !';
          S.msgT = 1;
        } else sfx('whoosh');
      }
    } else if (S.ph === 'wait' && S.tt > 1.1) siRound(S, S.retry);
  },
  hit(S, id) {
    if (S.ph !== 'input') return;
    siErupt(S, id, true);
    if (id !== S.seq[S.idx]) {
      S.lives--;
      sfx('hurt');
      S.msg = 'Pas celui-là !';
      S.msgT = 1.2;
      for (const v of S.v) v.glow = 0;
      if (S.lives <= 0)
        return bgEnd(
          false,
          'Tu as rejoué une mélodie de ' + S.best + ' notes. Il en faut 9 !',
          S.best,
          (a, b) => a > b
        );
      S.ph = 'wait';
      S.tt = 0;
      S.retry = true;
      return;
    }
    S.idx++;
    if (S.idx >= S.len) {
      S.best = S.len;
      sfx('lvl');
      if (S.len >= 9)
        return bgEnd(
          true,
          'Une mélodie de 9 notes, et les volcans t’applaudissent !',
          9,
          (a, b) => a > b
        );
      S.len++;
      S.msg = 'Bravo ! ' + S.len + ' notes maintenant';
      S.msgT = 1.2;
      S.ph = 'wait';
      S.tt = 0;
      S.retry = false;
    }
  },
  down(S, x, y) {
    if (y < 380) return;
    let best = -1,
      bd = 140;
    S.v.forEach((v, i) => {
      const d = Math.abs(v.x - x);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best >= 0) BG_SIMON.hit(S, best);
  },
  key(S, k, on) {
    if (!on) return;
    const n = '12345'.indexOf(k);
    if (n >= 0) {
      const id = S.v.findIndex(v => v.slot === n);
      if (id >= 0) BG_SIMON.hit(S, id);
    }
  },
  draw(c, S, t) {
    siDraw(c, S, t);
  },
};

/* --- 4. le Billard cosmique (Néant) --- */
// (no star straight behind a planet or the black hole: each can be aimed at)
const BI_STAGES = [
  {
    p: [{ x: 820, y: 450, r: 60, m: 9e6, col: '#6fb8ff' }],
    s: [
      [820, 255],
      [1050, 330],
      [820, 645],
      [1300, 690],
    ],
  },
  {
    p: [
      { x: 640, y: 300, r: 50, m: 7e6, col: '#ff9a5a' },
      { x: 1020, y: 600, r: 60, m: 9e6, col: '#8be36b' },
    ],
    s: [
      [640, 150],
      [830, 450],
      [1020, 790],
      [1190, 470],
      [1400, 340],
    ],
  },
  {
    p: [{ x: 760, y: 470, r: 55, m: 8e6, col: '#e0c2ff' }],
    hole: { x: 1230, y: 300, r: 28, m: 1.3e7 },
    moon: { R: 175, w: 0.6, r: 18, m: 1.6e6 },
    s: [
      [760, 270],
      [1000, 650],
      [1250, 740],
      [1150, 150],
      [540, 640],
    ],
  },
];
const BI_L = { x: 150, y: 450 };
function biGrav(st, x, y, t) {
  let ax = 0,
    ay = 0,
    hit = false;
  const add = (px, py, m, r) => {
    const dx = px - x,
      dy = py - y,
      d2 = dx * dx + dy * dy,
      d = Math.sqrt(d2);
    if (d < r) hit = true;
    const f = m / (d2 * d + 1e3);
    ax += dx * f;
    ay += dy * f;
  };
  for (const p of st.p) add(p.x, p.y, p.m, p.r);
  if (st.hole) add(st.hole.x, st.hole.y, st.hole.m, st.hole.r);
  if (st.moon) {
    const P = st.p[0],
      a = t * st.moon.w;
    add(P.x + Math.cos(a) * st.moon.R, P.y + Math.sin(a) * st.moon.R, st.moon.m, st.moon.r);
  }
  return [ax, ay, hit];
}
function biStage(S, i) {
  S.stage = i;
  S.st0 = BI_STAGES[i];
  S.stars = S.st0.s.map(([x, y]) => ({ x, y, got: 0 }));
  S.shots = Math.ceil(S.stars.length * 1.5);
  S.com = null;
  /* one and a half comets per star */ S.msg = 'Galaxie ' + (i + 1) + ' / 3';
  S.msgT = 1.5;
}
const BG_BILLARD = {
  init(S) {
    Object.assign(S, { lives: 3, fx: [], trail: [], aim: null, gt: 0 });
    biStage(S, 0);
  },
  up(S, dt) {
    S.gt += dt;
    S.msgT -= dt;
    for (const p of S.fx) {
      p.l -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    S.fx = S.fx.filter(p => p.l > 0);
    const C = S.com;
    if (!C) return;
    // a few small steps per frame, so fast comets stay accurate
    for (let k = 0; k < 4; k++) {
      const h = dt / 4,
        [ax, ay, hit] = biGrav(S.st0, C.x, C.y, S.gt);
      C.vx += ax * h;
      C.vy += ay * h;
      C.x += C.vx * h;
      C.y += C.vy * h;
      C.l += h;
      for (const s of S.stars)
        if (!s.got && Math.hypot(s.x - C.x, s.y - C.y) < 44) {
          s.got = 1;
          sfx('coin');
          bgBurst(S, s.x, s.y, '#ffd76e', 16, 300);
          bgNote('harp', 79 + S.stars.filter(q => q.got).length * 2, 0.7, 0.6);
          for (let i = 0; i < 16; i++)
            S.fx.push({
              x: s.x,
              y: s.y,
              vx: rnd(-200, 200),
              vy: rnd(-200, 200),
              l: 0.6,
              c: '#ffd76e',
              s: 3,
            });
        }
      if (hit || C.l > 8 || C.x < -150 || C.x > BW + 150 || C.y < -150 || C.y > BH + 150) {
        if (hit) {
          sfx('boom');
          for (let i = 0; i < 20; i++)
            S.fx.push({
              x: C.x,
              y: C.y,
              vx: rnd(-240, 240),
              vy: rnd(-240, 240),
              l: 0.7,
              c: '#9fe3ff',
              s: 3,
            });
        }
        S.com = null;
        break;
      }
    }
    if (S.trail.push([C.x, C.y]) > 60) S.trail.shift();
    if (!S.com) {
      S.trail = [];
      if (S.stars.every(s => s.got)) {
        sfx('lvl');
        if (S.stage >= 2) {
          return bgEnd(
            true,
            'Les 3 galaxies sont vides : tu es un vrai pro du billard cosmique !',
            3,
            (a, b) => a > b
          );
        }
        biStage(S, S.stage + 1);
      } else if (S.shots <= 0) {
        S.lives--;
        sfx('hurt');
        if (S.lives <= 0) {
          return bgEnd(
            false,
            'Plus de comètes… Tu es arrivé à la galaxie ' + (S.stage + 1) + ' sur 3.',
            S.stage,
            (a, b) => a > b
          );
        }
        biStage(S, S.stage);
        S.msg = 'Encore un essai !';
        S.msgT = 1.5;
      } // a life lost: the same galaxy starts again, all its stars back; 3 lives lost: back to the first galaxy
    }
  },
  // like a slingshot: press, pull back, release
  down(S, x, y) {
    if (!S.com) S.aim = { x0: x, y0: y, x, y };
  },
  move(S, x, y) {
    if (S.aim) {
      S.aim.x = x;
      S.aim.y = y;
    }
  },
  rel(S) {
    const A = S.aim;
    S.aim = null;
    if (!A || S.com) return;
    const dx = A.x0 - A.x,
      dy = A.y0 - A.y,
      L = Math.hypot(dx, dy);
    if (L < 14) return;
    const pw = Math.min(1, L / 260),
      v = 250 + pw * 650;
    S.com = { x: BI_L.x, y: BI_L.y, vx: (dx / L) * v, vy: (dy / L) * v, l: 0 };
    S.shots--;
    sfx('whoosh');
  },
  draw(c, S, t) {
    biDraw(c, S, t);
  },
};

/* --- 5. la Chorale des chérubins (Cieux) : un jeu de rythme à 4 flèches sur sa propre musique (v4.6) --- */
// The tune is written here (about 2 minutes at 124 BPM) and played by the game itself, so the falling arrows are always in time:
// the backing (drums, bass, harp, piano, choir) plays on its own, and the melody is played by you, note by note.
const CH_BPM = 144,
  CH_16 = 60 / CH_BPM / 4; // the grand finale and the end speed up to 158 BPM
// the choir's tune: a dark, driving church anthem in B minor (organ, choir, bells, pumping bass and a busy beat),
// 144 beats a minute, then 158 for the grand finale
const CH_SECT = [
  { k: 'intro', n: 'Prélude', bars: 8, ch: 'Bm Bm G A' },
  { k: 'verse', n: 'Couplet', bars: 16, ch: 'Bm F# G A' },
  { k: 'chorus', n: 'Refrain', bars: 16, ch: 'G A Bm Bm G A F# F#', dbl: [0, 4, 8, 12] },
  { k: 'bridge', n: 'Accalmie', bars: 8, ch: 'Em F# Bm Bm' },
  { k: 'verse', n: 'Couplet 2', bars: 8, ch: 'Bm F# G A', from: 8 },
  { k: 'final', n: 'Grand final', bars: 16, ch: 'G A Bm F# G A Bm Bm', bpm: 158, dbl: [0, 8] },
  { k: 'outro', n: 'Apaisement', bars: 8, ch: 'G A Bm Bm G F# Bm Bm', rit: [150, 84], dbl: [6] }, // it slows down and calms, bar after bar
];
// the melody, written note by note: one string per bar, one character per sixteenth.
// '.' = nothing new; '0'..'9', 'a'..'e' = a note of CH_SCALE (0 = C#4, 6 = B4, d = B5, e = C#6).
// Every arrow is a note of the tune: it gets hard because the tune gets fast, not because notes pile up.
const CH_MEL = {
  intro: [
    '................',
    '................',
    '4.......b.......',
    '5.......c.......',
    '6...8...a...8...',
    '6...a...d...a...',
    'b...a...8...6...',
    '9...c...e.c.a.9.',
  ],
  verse: [
    '6..6..8.a...8.6.',
    '7..7..a.7...5.3.',
    '4..6..8.b...a.8.',
    '9...8.7.5.......',
    '6..6..8.a...8.6.',
    '7..7..a.7...5.3.',
    '4..6..8.b...a.8.',
    '9.a.c...e..c.a..',
    'd..d..a.8...a.d.',
    'c..c..a.7...a.c.',
    'b..b..8.6...8.b.',
    'c.d.c.a.9...7...',
    '6..6..8.a...8.6.',
    '7..7..a.7...5.3.',
    '4..6..8.b...a.8.',
    '9.9.a.a.c.c.d.d.',
  ],
  chorus: [
    'b.a.8.a.b..c.d..',
    'c.c.9..c..e.c...',
    'd...a...8.a.6...',
    '8.9.a..8..6.3...',
    'b.a.8.a.b..c.d..',
    'e.d.c..9..c.e...',
    'e...c...a...7...',
    'a.c.e.c.a.7.5.7.',
    'b.a.8.a.b..c.d..',
    'c.c.9..c..e.c...',
    'd...a...8.a.6...',
    '8.9.a..8..6.3...',
    'b.a.8.a.b..c.d..',
    'e.d.c..9..c.e...',
    'e...c...a...7...',
    'a...7...5...3...',
  ],
  bridge: [
    '9.......b.......',
    'a.......c.......',
    'd...........a...',
    '8.......6.......',
    '9...b...d...b...',
    'c...a...7...a...',
    'd.......a...8...',
    '6.8.a.d.a.8.6.a.',
  ],
  final: [
    'b.a.8.a.b.cdc.d.',
    'c.c.9.c.e.dcd.e.',
    'd.a.8.a.d.cba98a',
    'c.a.7.a.c.e.c.a.',
    'b.a.8.a.b.cdc.d.',
    'e.d.c.9.c.9.7.9.',
    '6789abcdedcba987',
    '6...a...d.......',
    'b.a.8.a.b.cdc.d.',
    'c.c.9.c.e.dcd.e.',
    'd.a.8.a.d.cba98a',
    'c.a.7.a.c.e.c.a.',
    'b.a.8.a.b.cdc.d.',
    'e.d.c.9.c.9.7.9.',
    '6789abcdedcba987',
    'd...a...6.......',
  ],
  outro: [
    'b.......a.......',
    'c.......9.......',
    'a.......8.......',
    '6...............',
    '8.......6.......',
    '7.......5.......',
    '6...............',
    '................',
  ],
};
const CH_SCALE = [61, 62, 64, 66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85]; // B minor, C#4 to C#6 (A turns to A# over F#: the harmonic minor)
function chSong(id) {
  const D = CH_DEF[id] || CH_DEF.seraph,
    bars = [],
    notes = [],
    auto = {};
  let step = 0,
    tm = 0;
  const stepT = [];
  for (const S of D.sect) {
    const chs = S.ch.split(' ');
    for (let b = 0; b < S.bars; b++) {
      // the tempo of this bar: steady, or slowing down bar after bar (rit: from, to)
      const bpm = S.rit
          ? S.rit[0] + (S.rit[1] - S.rit[0]) * Math.pow(b / (S.bars - 1), 1.4)
          : S.bpm || D.bpm,
        d16 = 60 / bpm / 4;
      // a chord can name its bass note: 'E/B' = E major over a B
      const cn = chs[b % chs.length].split('/'),
        c = auChord(cn[0]),
        mel = D.mel[S.k][(S.from || 0) + b] || '';
      c.b = cn[1] ? auChord(cn[1]).r : c.r;
      bars.push({ sec: S, c, step, t0: tm, d16 });
      for (let i = 0; i < 16; i++) stepT.push(tm + i * d16);
      for (let i = 0; i < 16; i++) {
        const ch = mel[i];
        if (!ch || ch === '.') continue;
        const deg = parseInt(ch, 16),
          t = tm + i * d16,
          lane = deg % 4;
        const sharp = m => D.sharp(c, m);
        // the Seraph's rage (the grand finale): a note squeezed between two others, on an off sixteenth, is played by the band
        // instead of falling as an arrow. The music stays the same, the fast runs just get half as many arrows.
        const nb = j => mel[j] && mel[j] !== '.';
        if (S.k === D.auto && i % 2 === 1 && (nb(i - 1) || nb(i + 1))) {
          (auto[step + i] = auto[step + i] || []).push(sharp(D.scale[deg]));
          continue;
        }
        notes.push({ t, m: sharp(D.scale[deg]), lane });
        // two arrows at once only where the music hits hard: the first note of the big phrases, with the third below
        if (i === 0 && S.dbl && S.dbl.includes(b))
          notes.push({ t, m: sharp(D.scale[Math.max(0, deg - 2)]), lane: (lane + 2) % 4, dbl: 1 });
      }
      step += 16;
      tm += 16 * d16;
    }
  }
  stepT.push(tm);
  // how long each note can ring: until the next one (a sung or bowed lead holds its notes)
  const one = notes.filter(n => !n.dbl);
  one.forEach((n, i) => {
    n.du = Math.min(2.2, ((one[i + 1] || { t: tm }).t - n.t) * 0.95);
  });
  notes.forEach(n => {
    if (n.dbl) n.du = (one.find(o => o.t === n.t) || {}).du || 0.4;
  });
  return { def: D, bars, notes, auto, len: tm, stepT };
}
// the backing band of the song, one sixteenth at a time, and the melody you play (each arrow hit is its note)
function chBand(song, k, t) {
  song.def.band(song, k, t);
}
function chLead(song, m, t, v, held, sec) {
  const L = (sec && song.def.leads && song.def.leads[sec.k]) || song.def.lead;
  for (const [i, o, g, du] of L) {
    const len = du === 'hold' ? Math.max(0.25, held || 0.4) : du;
    if (i === 'choir') auChoir([m + o], t, len, v * g, { out: AU.mw, vow: 'a', att: 0.05, pri: 1 });
    else auNote(i, m + o, t, len, v * g, { out: AU.mw, pri: 1 });
  }
}
// the Seraph's own song (4.6): a dark, driving church anthem
function chBandSeraph(song, k, t) {
  const bar = song.bars[(k / 16) | 0];
  if (!bar) return;
  const s = k % 16,
    S = bar.sec.k,
    c = bar.c,
    root = c.r,
    bi = ((k / 16) | 0) - song.bars.findIndex(b => b.sec === bar.sec),
    out = { out: AU.mw },
    d = bar.d16;
  const ct = (lo, i) =>
    auIn((root + c.iv[i % c.iv.length]) % 12, lo) + 12 * Math.floor(i / c.iv.length);
  const D = (kind, v, o) => auDrum(kind, t, v, o || {});
  const lastBar = bi === bar.sec.bars - 1,
    B = auIn(root, 35); // the bass, low
  const organ = (dur, v) => {
    for (let i = 0; i < 3; i++) auNote('organ', ct(55, i), t, d * dur, v, out);
    auNote('organ', B + 12, t, d * dur, v * 0.8, out);
  };
  const bell = (m, v) => auNote('xylo', m, t, 0.9, v, out);
  if (s === 0 && bi === 0 && S !== 'intro') D('crash', 0.85);
  if (S === 'intro') {
    // the organ alone in an empty church, the bells, then the beat creeping in
    if (s === 0) {
      organ(16, bi < 4 ? 0.28 : 0.34);
      auNote('bass', B, t, d * 16, 0.45, out);
    }
    if (bi >= 2 && (s === 0 || s === 8)) bell(ct(74, 0), 0.3);
    if (bi >= 4) {
      if (s === 0 || s === 8 || s === 11) D('kick', 0.75);
      if (s % 4 === 2) D('hat', 0.3);
    }
    if (bi >= 6 && (s === 4 || s === 12)) D('snare', 0.55);
    if (lastBar && s === 0) D('swell', 0.85, { d: d * 16 });
    if (lastBar && s >= 8) D('snare', 0.25 + (s - 8) * 0.06);
  } else if (S === 'verse') {
    // the groove: kick on 1, 2-and and 3, claps on 2 and 4, a bass that pumps on the off-beats
    if (s === 0 || s === 6 || s === 8 || (s === 11 && bi % 2)) D('kick', 0.95);
    if (s === 4 || s === 12) {
      D('snare', 0.75);
      D('rim', 0.35);
    }
    if (s % 2 === 0) D('hat', s % 4 === 2 ? 0.42 : 0.22);
    if (bi % 4 === 3 && s >= 12) D('hat', 0.3);
    if (s % 2 === 0)
      auNote('bass', B + (s % 4 === 2 ? 12 : 0), t, d * 1.2, s % 4 === 2 ? 0.6 : 0.45, out);
    if (s === 0) organ(7, 0.22);
    if (s === 10) organ(2, 0.2);
    if (s % 4 === 3 && bi % 2) bell(ct(79, (s >> 2) % 3), 0.12);
    if (lastBar && s >= 12) D('tom', 0.65, { f: 230 - (s - 12) * 28 });
    if (lastBar && s === 0) D('swell', 0.6, { d: d * 16 });
  } else if (S === 'chorus' || S === 'final') {
    // everybody: four on the floor, sixteenth hats, the choir and the organ on every chord, bells ringing in the finale
    const F = S === 'final';
    if (s % 4 === 0 || s === 10) D('kick', 1);
    if (s === 4 || s === 12) {
      D('snare', 0.9);
      D('rim', 0.3);
    }
    if (s === 15 && bi % 2) D('snare', 0.4);
    D('hat', s % 4 === 2 ? 0.48 : 0.18);
    if (s % 4 === 2) D('ohat', F ? 0.3 : 0.2);
    auNote(
      'bass',
      B + (s % 2 ? 12 : 0) + (s % 8 === 7 ? 7 : 0),
      t,
      d * 0.9,
      s % 2 ? 0.45 : 0.62,
      out
    ); // driving sixteenths
    if (s === 0) {
      auChoir(
        [0, 1, 2].map(i => ct(57, i)),
        t,
        d * 15,
        F ? 0.45 : 0.34,
        out
      );
      organ(6, 0.2);
    }
    if (s === 6 || s === 10 || s === 14) organ(1.5, 0.18);
    if (F) {
      auNote('harp', ct(74, s % 4), t, 0.22, 0.14, out);
      if (s === 0 && bi % 4 === 0 && bi) D('crash', 0.7);
      if (s % 8 === 0) bell(ct(81, 0), 0.18);
    }
    if (lastBar && s >= 8 && s % 2 === 0) D('tom', 0.75, { f: 250 - (s - 8) * 16 });
  } else if (S === 'bridge') {
    // the calm: half-time, no hats, the choir and the organ alone with a heavy timpani; the beat builds back at the end
    if (s === 0) {
      D('kick', 0.9);
      D('timp', 0.7, { m: auIn(root, 38) });
      auChoir(
        [0, 1, 2].map(i => ct(55, i)),
        t,
        d * 15,
        0.4,
        out
      );
      organ(16, 0.26);
      auNote('bass', B, t, d * 14, 0.55, out);
    }
    if (s === 8) D('snare', 0.65);
    if (s === 6 || s === 14) bell(ct(78, 1), 0.14);
    if (lastBar && s === 0) D('swell', 1, { d: d * 16 });
    if (bi >= 6) D('snare', 0.15 + (((bi - 6) * 16 + s) / 32) * 0.6); // the roll that brings everything back
  } else if (S === 'outro') {
    // the calm after the storm: the beat thins out, then only the organ, the choir and the bells, softer and softer
    const fade = 1 - bi / bar.sec.bars;
    if (bi < 2) {
      if (s === 0 || s === 8) D('kick', 0.7 * fade);
      if (s === 4 || s === 12) D('snare', 0.45 * fade);
      if (s % 4 === 2) D('hat', 0.2 * fade);
    }
    if (bi >= 2 && bi < 4 && s === 0) D('kick', 0.4 * fade);
    if (s === 0) {
      organ(16, 0.3 * fade + 0.06);
      auChoir(
        [0, 1, 2].map(i => ct(57, i)),
        t,
        d * 15,
        0.38 * fade + 0.08,
        out
      );
    }
    if (s === 0 && bi < 6) auNote('bass', B, t, d * 15, 0.5 * fade, out);
    if (bi < 4 && s % 4 === 0) auNote('harp', ct(74, (s / 4) % 3), t, 0.6, 0.12 * fade, out);
    if (s === 8 && bi >= 2) bell(ct(74, bi % 3), 0.22 * fade + 0.05);
    if (bi === 6 && s === 0) {
      D('timp', 0.45, { m: 35 });
      bell(ct(74, 0), 0.3);
    }
    if (bi === bar.sec.bars - 1 && s === 0) {
      organ(40, 0.16);
      auChoir(
        [0, 1, 2].map(i => ct(57, i)),
        t,
        d * 40,
        0.22,
        out
      );
      D('swell', 0.25, { d: d * 16 });
    }
  }
}
// ---- « Le Séraphin Dévoré » (4.7.3): the choir's second song, for the angel once the Star Devourer has eaten it ----
// A dark lullaby turned into a storm, in A minor at 130 BPM: a music box and a piano alone, a glitchy beat, a slow climb,
// then the « Dévoration »: long chords that hold while the bass climbs note by note under a wall of drums, the choir and the
// angel's organ on top. The melody is written for this game (same rules as the Seraph's: one character per sixteenth).
const CHD_SECT = [
  { k: 'intro', n: 'Berceuse', bars: 8, ch: 'Am Am F E Am Am Dm E' },
  { k: 'verse', n: 'Couplet', bars: 16, ch: 'Am F Am E Am F Dm E' },
  { k: 'pre', n: 'La faim monte', bars: 8, ch: 'Dm Dm G C Am F Bb E' },
  {
    k: 'climax',
    n: 'Dévoration',
    bars: 16,
    ch: 'Am Am E/B C C#dim A/C# Dm G F Bb7 G/B E Am F E E',
    dbl: [0, 6, 11],
  },
  { k: 'bridge', n: 'Accalmie', bars: 8, ch: 'F E Am Am Dm E Am E' },
  {
    k: 'final',
    n: 'Dernier festin',
    bars: 16,
    ch: 'Am Am E/B C C#dim A/C# Dm G F Bb7 G/B E Am F E E',
    bpm: 132,
    dbl: [0, 6, 12],
  },
  { k: 'outro', n: 'Silence', bars: 8, ch: 'Am F Dm E Am F E Am', rit: [134, 84] },
];
// '0'..'e' = a note of CHD_SCALE: 0 = E4, 3 = A4, 7 = E5, a = A5, e = E6
const CHD_MEL = {
  intro: [
    '................',
    '................',
    '7.......5.......',
    '4.......2.......',
    '3...5...7...a...',
    '9...7...5...3...',
    '8...6...3...1...',
    '0...2...4.6.7...',
  ],
  verse: [
    '3.3.5..7..5.3...',
    '5.5.8..7..5.3.1.',
    '3.3.5..7..a.9.7.',
    '6...4...2...0...',
    '3.3.5..7..5.3...',
    '5.5.8..a..8.7.5.',
    '6.8.a..8..6.3.6.',
    '7...........4...',
    'a.a.9..7..9.a...',
    '8.8.7..5..7.8...',
    '7.7.5..3..5.7.a.',
    '9...7...6...4...',
    '3.5.7.a.9.7.5.3.',
    '1.3.5.8.7.5.3.1.',
    '3.6.8.a.8.6.8.a.',
    '9.......b...e...',
  ],
  pre: [
    '6.......8...a...',
    'd...a...8...6...',
    '6.......9...b...',
    'c...9...7...5...',
    '7...a...c...a...',
    'c...a...8...5...',
    '8...6...4...1...',
    '0.2.4.7.9.b.e...',
  ],
  climax: [
    '7.......a...c...',
    'b.......a.....9.',
    '9.......7...b...',
    'c.......9...7...',
    '9.......a...9.7.',
    'c.......a.......',
    'a.....d...c.a...',
    'b.......d...b...',
    'c.....a...8.....',
    'd.......b...8...',
    'b.....9...6...4.',
    '9.......b.......',
    'e...........c...',
    'c.....a...c.a.8.',
    'b...............',
    '9...7...4...0...',
  ],
  bridge: [
    '8.......7.......',
    '6.......4.......',
    '3...5...7...5...',
    '3...............',
    '6...8...a...8...',
    '7...4...2...0...',
    '3...7...a...c...',
    'b.9.7.4.2.4.7.9.',
  ],
  final: [
    '7.a.c.e.c.a.7.a.',
    'b.a.9.a.b.c.d.c.',
    '9.b.e.b.9.7.4.7.',
    'c.9.7.9.c.ded.c.',
    '9.a.9.7.9.a.c.a.',
    'c.a.7.a.c.e.c.a.',
    'a.d.a.8.6.8.a.d.',
    'b.9.6.9.b.dcd.b.',
    'c.a.8.a.c.a.8.5.',
    'd.b.8.b.d.cbc.d.',
    'b.9.6.9.b.d.b.9.',
    'b.9.7.4.7.9.b.e.',
    'e...c...a...c...',
    'c.a.8.a.c.e.c.a.',
    'b.9.7.9.b.e.b.9.',
    'b...........4...',
  ],
  outro: [
    '7.......5.......',
    '5.......3.......',
    '6.......3.......',
    '4.......2.......',
    '3...5...7.......',
    '8...7...5.......',
    '4...........2...',
    '3...............',
  ],
};
const CHD_SCALE = [64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88]; // A minor, E4 to E6
// a note of the scale bends to the chord when the chord has a note just next to it that the scale lacks:
// G → G# over E, C → C# over A, B → Bb over Bb
const CHD_PCS = new Set(CHD_SCALE.map(m => m % 12));
function chdSharp(c, m) {
  const pcs = c.iv.map(i => (c.r + i) % 12),
    has = p => pcs.includes(((p % 12) + 12) % 12);
  if (has(m)) return m;
  if (has(m + 1) && !CHD_PCS.has((m + 1) % 12)) return m + 1;
  if (has(m - 1) && !CHD_PCS.has((m + 11) % 12)) return m - 1;
  return m;
}
function chBandDevore(song, k, t) {
  const bar = song.bars[(k / 16) | 0];
  if (!bar) return;
  const s = k % 16,
    S = bar.sec.k,
    c = bar.c,
    bi = ((k / 16) | 0) - song.bars.findIndex(b => b.sec === bar.sec),
    out = { out: AU.mw },
    d = bar.d16;
  const ct = (lo, i) =>
    auIn((c.r + c.iv[i % c.iv.length]) % 12, lo) + 12 * Math.floor(i / c.iv.length);
  const D = (kind, v, o) => auDrum(kind, t, v, o || {});
  const P = (m, dur, v) => auNote('piano', m, t, dur, v, out);
  const lastBar = bi === bar.sec.bars - 1,
    B = auIn(c.b, 33); // the bass note (the chord's own bass for 'E/B')
  // the music box: a broken chord in eighths, a little out of tune, like an old toy
  const box = v =>
    auNote(
      'xylo',
      ct(69, [0, 1, 2, 3, 1, 2, 3, 4][s >> 1]),
      t,
      0.5,
      v,
      Object.assign({ det: [1, 0.988, 1.006, 0.992][(s >> 1) % 4] }, out)
    );
  // the demon under the angel: a low male choir, a growl of the Devourer, a bell on the devil's interval (the tritone)
  const men = (v, n) =>
    auChoir(auVoice(c, 45, n || 3, true), t, d * 15.5, v, Object.assign({ vow: 'o' }, out));
  const growl = (v, len) => {
    auSyn('dist', B, t, d * (len || 16), v, out);
    auChoir([B + 12, B + 13], t, d * (len || 16), v * 0.6, Object.assign({ vow: 'o' }, out));
  };
  const devil = v => {
    auSyn('bell', auIn((c.r + 6) % 12, 72), t, 2.2, v, out);
    auSyn('bell', auIn((c.r + 6) % 12, 72) - 11, t, 2.2, v * 0.6, out);
  };
  const choir = (lo, v, vow) =>
    auChoir(
      [0, 1, 2].map(i => ct(lo, i)),
      t,
      d * 15,
      v,
      Object.assign({ vow }, out)
    );
  if (S === 'intro') {
    // a music box alone in the dark, a heartbeat, then the piano and the strings creep in
    if (s % 2 === 0) box(bi < 2 ? 0.26 : 0.2);
    if (bi >= 1 && (s === 0 || s === 6)) D('heart', bi < 6 ? 0.55 : 0.75);
    if (bi >= 2 && s === 0) {
      P(B + 12, d * 16, 0.42);
      P(B + 24, d * 16, 0.3);
    }
    if (bi >= 4 && s === 0) {
      auNote('cello', B + 12, t, d * 16, 0.32, out);
      auNote('violin', ct(64, 1), t, d * 16, 0.14, out);
    }
    if (bi >= 6 && s === 0) choir(57, 0.16, 'o');
    if (bi >= 4 && s === 0) growl(0.12);
    if ((bi === 3 || bi === 7) && s === 8) devil(0.35);
    if (lastBar && s === 0) D('swell', 0.9, { d: d * 16 });
    if (lastBar && s >= 8) D('snare', 0.2 + (s - 8) * 0.07);
  } else if (S === 'verse') {
    // the piano runs in sixteenths over a glitchy, off-balance beat
    const idx = [0, 2, 4, 2, 1, 2, 4, 2, 0, 2, 4, 2, 1, 3, 4, 3][s];
    P(ct(57, idx), d * 1.5, s % 4 === 0 ? 0.36 : 0.22);
    if (s === 0 || s === 10) {
      P(B + 12, d * 6, 0.36);
      P(B + 24, d * 6, 0.3);
    }
    if (s === 0 || s === 7 || s === 10 || (s === 14 && bi % 2)) D('kick', 0.72);
    if (s === 4 || s === 12) {
      D('snare', 0.62);
      D('rim', 0.35);
    }
    if ([2, 6, 7, 10, 11, 13, 14].includes(s)) D('hat', s % 4 === 2 ? 0.4 : 0.24);
    if (s === 15 && bi % 2) D('metal', 0.12); // a little glitch
    if (s === 0 || s === 8) auNote('cello', B + 12, t, d * 7, 0.2, out);
    if (bi >= 8 && s === 0) auNote('violin', ct(76, 0), t, d * 16, 0.13, out);
    if (s === 0 && bi % 2 === 0) growl(0.1, 8);
    if (bi >= 8 && s === 0) men(0.22);
    if (bi % 4 === 3 && s === 12) devil(0.3);
    if (bi >= 8 && s === 8) auNote('violin', ct(76, 1), t, d * 8, 0.11, out);
    if (lastBar && s >= 12) D('tom', 0.6, { f: 220 - (s - 12) * 26 });
    if (lastBar && s === 0) D('swell', 0.55, { d: d * 16 });
  } else if (S === 'pre') {
    // the hunger grows: hammered piano chords, trembling violins, the beat doubling, a long roll
    if (s % 2 === 0) for (let i = 0; i < 3; i++) P(ct(57, i), d * 1.6, s % 8 === 0 ? 0.3 : 0.18);
    if (s === 0) {
      P(B + 12, d * 16, 0.5);
      auNote('bass', B, t, d * 16, 0.5, out);
      auNote('cello', B + 12, t, d * 16, 0.3, out);
    }
    auNote('violin', ct(72, 0), t, d * 0.9, 0.05 + bi * 0.012, out); // tremolo
    if (bi >= 4 && s === 0) choir(57, 0.22 + (bi - 4) * 0.04, 'a');
    if (s === 0) men(0.2 + bi * 0.025);
    if (bi >= 4 && s % 2 === 0) auSyn('dist', B, t, d * 1.6, 0.12, out);
    if (bi % 2 === 1 && s === 8) devil(0.28);
    if (bi < 4) {
      if (s === 0 || s === 8) D('kick', 0.85);
      if (s === 8) D('snare', 0.6);
      if (s % 4 === 2) D('hat', 0.25);
    } else if (bi < 6) {
      if (s % 4 === 0) D('kick', 0.9);
      if (s === 4 || s === 12) D('snare', 0.7);
      if (s % 2 === 0) D('hat', 0.28);
    } else {
      if (s % 4 === 0) D('kick', 0.95);
      D('snare', 0.18 + (((bi - 6) * 16 + s) / 32) * 0.6);
    }
    if (lastBar && s === 0) D('swell', 1, { d: d * 16 });
  } else if (S === 'climax' || S === 'final') {
    // the Devouring: no beat, a cinematic wall of held voices. One chord a bar while the bass walks down and up
    // (A, B, C, C#, D, G, F, Bb, B, E), a choir and strings in several parts that move by small steps from chord to chord,
    // a high shimmer, and big scattered impacts instead of a groove. The final adds a pulse of eighths in the strings.
    const F = S === 'final',
      cyc = bi % 4;
    const Vw = (lo, n) => auVoice(c, lo, n, true); // the chord's notes inside one octave: the voices barely move
    if (s === 0) {
      auNote('bass', B, t, d * 16, 0.3, out);
      auNote('cello', B + 12, t, d * 16, 0.36, out);
      P(B + 12, d * 16, 0.34);
      P(B + 24, d * 16, 0.28);
      auChoir(Vw(57, 4), t, d * 15.5, F ? 0.55 : 0.5, Object.assign({ vow: 'a' }, out));
      auChoir(Vw(72, 3), t, d * 15.5, F ? 0.42 : 0.38, Object.assign({ vow: 'o' }, out));
      for (const m of Vw(64, 3)) auNote('violin', m, t, d * 16, 0.24, out);
      for (const m of Vw(76, 2)) auNote('violin', m, t, d * 16, 0.19, out);
      auNote('violin', auIn((c.r + c.iv[1]) % 12, 88), t, d * 16, 0.22, out); // the shimmer, high above
      for (const m of Vw(50, 3)) auNote('organ', m, t, d * 16, 0.1, out); // the angel's organ, far behind
      if (cyc === 0) {
        D('timp', 0.45, { m: auIn(c.b, 33) });
        D('crash', F ? 0.6 : 0.5);
      }
      // the demon: men singing low, the Devourer growling under them, and on every other chord a note that grinds
      // a semitone above the root, high in the violins
      men(F ? 0.4 : 0.34, 4);
      growl(F ? 0.16 : 0.13);
      if (cyc % 2 === 1) auNote('violin', auIn((c.r + 1) % 12, 77), t, d * 16, 0.12, out);
    }
    if (cyc === 3 && s === 8) {
      auChoir([B + 12, B + 13, B + 18], t, d * 8, 0.3, Object.assign({ vow: 'o' }, out));
      D('swell', 0.5, { d: d * 8 });
    } // a roar
    if (cyc === 1 && s === 12) devil(0.3);
    // the impacts: a four-bar cycle of booms (taiko and kick), claps and ticks, never the same twice in a row
    const LOW = ['#.+.....+...#.+.', '.+..#.+...#.....', '#+..+.....+....#', '.+.......+.+..#.'][
      cyc
    ];
    const MID = ['#.......#...#...', '....+...#...#...', '....+......#....', '.........#...#..'][
      cyc
    ];
    const HI = ['..+...+.#...+.+.', '#.#.#.+.#.#...+.', '..#...#.#.+.....', '...+...+...+....'][
      cyc
    ];
    const l = LOW[s],
      m = MID[s],
      h = HI[s];
    if (l === '#') {
      D('taiko', F ? 0.6 : 0.5);
      D('kick', 0.22);
    } else if (l === '+') D('taiko', 0.24);
    if (m === '#') {
      D('snare', 0.5);
      D('rim', 0.25);
    } else if (m === '+') D('frame', 0.45);
    if (h === '#') D('ohat', 0.3);
    else if (h === '+') D('hat', 0.22);
    else if (s % 2) D('hat', 0.07); // a little air
    if ((s === 10 && cyc === 2) || (s === 3 && cyc % 2)) D('metal', 0.16); // the chains
    // a soft piano arpeggio inside the voices
    if (s % 2 === 0 && !F) {
      const v = Vw(60, 9),
        i = [0, 1, 2, 3, 2, 1, 2, 3][s >> 1];
      P(v[i % v.length] + 12 * Math.floor(i / v.length), d * 3, 0.13);
    }
    if (F) {
      // the last feast: the strings pulse in eighths and the booms come every beat in the second half of each phrase
      if (s % 4 === 2) auNote('violin', Vw(57, 3)[(s >> 2) % 3], t, d * 1.4, 0.15, out);
      if (cyc >= 2 && s % 4 === 0) D('taiko', 0.34);
      if (s % 4 === 0) auSyn('dist', B, t, d * 3, s % 8 === 0 ? 0.2 : 0.14, out); // the Devourer's pulse
      if (s === 0 || s === 10) {
        const r = ct(45, 0);
        for (const m of [r, r + 1]) auNote('trombone', m, t, d * 2.5, 0.3, out);
      } // low brass, grinding
      if (s === 0 && bi % 2 === 0) D('crash', 0.4);
    }
    if (lastBar && s === 0) D('swell', 0.8, { d: d * 16 });
  } else if (S === 'bridge') {
    // the calm: the piano alone with the choir and the heartbeat; the beat comes back in the last two bars
    if (s === 0) {
      P(B + 12, d * 16, 0.45);
      P(B + 24, d * 16, 0.3);
      choir(57, 0.22, 'o');
      auNote('cello', B + 12, t, d * 16, 0.22, out);
    }
    if (s % 2 === 0) P(ct(64, [0, 1, 2, 3, 2, 1, 2, 3][s >> 1]), d * 3, 0.2);
    if (bi === 0 && s === 0) D('timp', 0.7, { m: 33 });
    if (s === 0) growl(0.1);
    if (bi % 2 === 1 && s === 8) devil(0.32);
    if (bi >= 4 && s === 0) men(0.24);
    if (bi < 6 && (s === 0 || s === 6)) D('heart', 0.6);
    if (bi >= 4 && s % 4 === 0) box(0.12);
    if (bi >= 6) {
      if (s % 4 === 0) D('kick', 0.8);
      D('snare', 0.15 + (((bi - 6) * 16 + s) / 32) * 0.65);
    }
    if (lastBar && s === 0) D('swell', 1, { d: d * 16 });
  } else if (S === 'outro') {
    // only the piano and the music box are left, slower and softer, then silence
    const fade = 1 - bi / bar.sec.bars;
    if (s === 0) {
      P(B + 12, d * 16, 0.4 * fade + 0.1);
      P(B + 24, d * 16, 0.25 * fade + 0.05);
    }
    if (s % 4 === 0 && bi < 6) P(ct(64, [0, 1, 2, 1][s >> 2]), d * 4, 0.2 * fade + 0.05);
    if (bi >= 2 && s % 2 === 0 && bi < 7) box(0.16 * fade + 0.04);
    if (bi < 2 && s === 0) {
      D('kick', 0.6 * fade);
      choir(57, 0.3 * fade, 'o');
    }
    if (bi < 3 && (s === 0 || s === 6)) D('heart', 0.5 * fade);
    if (lastBar && s === 0) {
      choir(57, 0.2, 'o');
      auNote('organ', B + 12, t, d * 40, 0.18, out);
      auNote('xylo', 81, t, 2, 0.25, out);
      D('swell', 0.25, { d: d * 16 });
    }
  }
}
// the choir's songs: which tune, which band and which instrument plays your notes
const CH_DEF = {
  seraph: {
    bpm: CH_BPM,
    sect: CH_SECT,
    mel: CH_MEL,
    scale: CH_SCALE,
    auto: 'final',
    band: chBandSeraph,
    lead: [['xylo', 0, 1, 0.35]],
    cue: ['harp', -12, 0.32, 0.35],
    sharp: (c, m) => (c.r % 12 === 6 && m % 12 === 9 ? m + 1 : m),
  }, // over F#, A becomes A#
  devore: {
    fused: true,
    bpm: 130,
    sect: CHD_SECT,
    mel: CHD_MEL,
    scale: CHD_SCALE,
    auto: 'final',
    band: chBandDevore,
    sharp: chdSharp,
    lead: [
      ['piano', 0, 0.9, 0.5],
      ['violin', 0, 0.22, 0.3],
    ],
    cue: ['cello', -12, 0.26, 0.18], // it murmurs each note, low, a moment before you play it
    // in the Devouring your notes are sung: a voice and a violin that hold each note until the next, over a soft piano touch
    leads: {
      climax: [
        ['choir', 0, 0.85, 'hold'],
        ['violin', 0, 0.65, 'hold'],
        ['organ', -12, 0.35, 'hold'],
        ['piano', 0, 0.35, 0.4],
      ],
      final: [
        ['choir', 0, 0.7, 'hold'],
        ['violin', 0, 0.6, 'hold'],
        ['organ', -12, 0.35, 'hold'],
        ['piano', 0, 0.5, 0.35],
      ],
    },
  },
};
// your keys for the four arrows (Options): D F J K by default; the arrow keys always work too
const CH_DIR = ['←', '↓', '↑', '→'],
  CH_COL = ['#c27bff', '#4ad0ff', '#5ff59a', '#ff7ad9'];
const chKeys = () => {
  const k = store.get('sw_ckeys', null);
  return Array.isArray(k) && k.length === 4 ? k : ['d', 'f', 'j', 'k'];
};
const bgDevice = () =>
  store.get('sw_device', null) ||
  ((navigator.maxTouchPoints || 0) > 0 && matchMedia('(pointer: coarse)').matches ? 'phone' : 'pc');
function chGeo(S) {
  // on a phone the screen is in portrait: the four arrows sit at the bottom and the notes fall onto them
  const P = S.P,
    W = P ? 900 : BW,
    H = P ? BG_.lh : BH,
    gap = P ? 210 : 150,
    x0 = W / 2 - gap * 1.5;
  return {
    P,
    W,
    H,
    lx: [0, 1, 2, 3].map(i => x0 + i * gap),
    ry: P ? H - 230 : 760,
    sp: P ? 980 : 560,
    half: gap / 2,
    ar: P ? 68 : 48,
  };
}
function chArrow(c, x, y, lane, r, fill, stroke, lw) {
  c.save();
  c.translate(x, y);
  c.rotate([Math.PI / 2, 0, Math.PI, -Math.PI / 2][lane]);
  // an arrow pointing down, turned to its lane
  c.beginPath();
  c.moveTo(0, r);
  c.lineTo(-r, 0);
  c.lineTo(-r * 0.42, 0);
  c.lineTo(-r * 0.42, -r);
  c.lineTo(r * 0.42, -r);
  c.lineTo(r * 0.42, 0);
  c.lineTo(r, 0);
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw || 4;
    c.lineJoin = 'round';
    c.stroke();
  }
  c.restore();
}
// the song's clock. The audio clock only moves in steps (every few hundredths of a second, more on phones), which made the arrows judder.
// So the arrows follow a clock of their own that runs on the screen's frames (the time of the frame, the same for everything drawn in it)
// and catches up with the audio clock by running a little faster or slower (at most 6 %), never by jumping, unless it is far off (a pause).
function chNow(S) {
  if (S.pz != null && S.pzT != null) return S.pzT; // paused: the notes stay where they are (the audio clock itself goes on)
  if (!(S.useAC && AC)) return S.t - S.lead;
  const ac = AC.currentTime - S.t0,
    p = (BG_.last || performance.now()) / 1000;
  if (S.ckE == null) {
    S.ckE = ac;
    S.ckP = p;
    S.ckL = ac;
    S.ckLP = p;
  }
  if (ac !== S.ckL) {
    S.ckL = ac;
    S.ckLP = p;
  } // the audio clock just moved
  const target = S.ckL + (p - S.ckLP),
    dp = Math.max(0, p - S.ckP);
  S.ckP = p;
  if (dp > 0) {
    const err = target - S.ckE;
    if (Math.abs(err) > 0.15)
      S.ckE = target; // a pause or a hiccup: jump straight to it
    else S.ckE += dp * (1 + clamp(err * 3, -0.06, 0.06));
  }
  return S.ckE - (S.off || 0); // the player's own delay, from the rhythm setting
}
/* the rhythm setting: the player taps along with a click; the average gap between the clicks and the taps
   (the delay of the speakers or the headphones, of the screen, of the fingers) is then taken off in the choir */
const chOff = () => clamp(+store.get('sw_choff', 0) || 0, -0.35, 0.35);
const chOffTxt = v => (v >= 0 ? '+' : '−') + Math.round(Math.abs(v) * 1000) + ' ms';
function calibOpen(done) {
  ensureAudio();
  const o = $('#calov'),
    pad = $('#calpad'),
    dots = $('#caldots'),
    res = $('#calres'),
    fine = $('#calfine'),
    ok = $('#cal-ok'),
    go = $('#cal-go');
  const BPM = 110,
    IB = 60 / BPM,
    CI = 4,
    N = 16; // 4 clicks to listen, then 16 to tap on
  let run = null,
    val = chOff();
  dots.textContent = '';
  for (let i = 0; i < N; i++) dots.append(document.createElement('i'));
  const show = () => {
    $('#calval').textContent = chOffTxt(val);
  };
  const reset = () => {
    run = null;
    pad.textContent = '▶';
    res.textContent =
      store.get('sw_choff', 'x') === 'x' ? '' : 'Réglage actuel : ' + chOffTxt(chOff());
    fine.hidden = true;
    ok.hidden = true;
    go.hidden = false;
    go.textContent = '▶ Commencer';
    [...dots.children].forEach(d => d.classList.remove('on'));
  };
  const start = () => {
    ensureAudio();
    if (!AC) {
      res.textContent = 'Pas de son sur cet appareil : le réglage est impossible.';
      return;
    }
    if (AC.state !== 'running') AC.resume();
    const t0 = AC.currentTime + 0.7,
      beats = [];
    for (let i = 0; i < CI + N; i++) {
      const t = t0 + i * IB;
      beats.push(t);
      auDrum('rim', t, i < CI ? 0.9 : 1);
      auDrum('hat', t, 0.35);
      if (i % 4 === 0) auNote('xylo', i < CI ? 83 : 79, t, 0.25, 0.25);
    }
    run = { beats, taps: [], end: t0 + (CI + N) * IB + 0.3 };
    go.hidden = true;
    ok.hidden = true;
    fine.hidden = true;
    res.textContent = 'Écoute les 4 premiers « tic »… puis tape !';
    pad.textContent = '👂';
    const tick = () => {
      if (!run) return;
      const now = AC.currentTime;
      if (now >= beats[CI] - 0.25 && pad.textContent === '👂') {
        pad.textContent = '👆';
        res.textContent = 'À toi : tape en rythme !';
      }
      if (now < run.end) {
        requestAnimationFrame(tick);
        return;
      }
      // the result: the median gap between each click and the tap closest to it
      const gaps = run.taps.sort((a, b) => a - b),
        n = gaps.length;
      run = null;
      if (n < 8) {
        reset();
        res.textContent =
          'Pas assez de tapes (' + n + '/16). Recommence en tapant sur chaque « tic ».';
        return;
      }
      val = clamp(n % 2 ? gaps[(n - 1) / 2] : (gaps[n / 2 - 1] + gaps[n / 2]) / 2, -0.35, 0.35);
      pad.textContent = '✔';
      res.textContent =
        Math.abs(val) < 0.015
          ? 'Parfait, tu es pile dans le temps !'
          : 'Tu tapes ' +
            Math.round(Math.abs(val) * 1000) +
            ' ms ' +
            (val > 0 ? 'après' : 'avant') +
            ' le son : le jeu va en tenir compte.';
      show();
      fine.hidden = false;
      ok.hidden = false;
      go.hidden = false;
      go.textContent = '↻ Recommencer';
      ok.focus();
    };
    requestAnimationFrame(tick);
  };
  const tap = e => {
    if (!run) return;
    // when the tap really happened (the event can arrive a little after the finger)
    const lag =
        e && e.timeStamp ? Math.max(0, Math.min(0.1, (performance.now() - e.timeStamp) / 1000)) : 0,
      t = AC.currentTime - lag;
    let best = null;
    for (let i = CI; i < run.beats.length; i++) {
      const d = t - run.beats[i];
      if (Math.abs(d) < IB * 0.45 && (best == null || Math.abs(d) < Math.abs(best.d)))
        best = { i, d };
    }
    pad.classList.add('hit');
    setTimeout(() => pad.classList.remove('hit'), 80);
    if (best && !run['b' + best.i]) {
      run['b' + best.i] = 1;
      run.taps.push(best.d);
      dots.children[best.i - CI].classList.add('on');
    }
  };
  const close = save => {
    o.hidden = true;
    run = null;
    removeEventListener('keydown', key, true);
    if (save) {
      store.set('sw_choff', Math.round(val * 1000) / 1000);
      sfx('click');
    } else if (store.get('sw_choff', 'x') === 'x') store.set('sw_choff', 0);
    if (typeof renderDev === 'function') renderDev();
    if (done) done();
  };
  const key = e => {
    if (o.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      close(false);
      return;
    }
    if (run && !e.repeat && e.key !== 'Tab') {
      e.preventDefault();
      e.stopImmediatePropagation();
      tap(e);
    }
  };
  pad.onpointerdown = e => {
    e.preventDefault();
    if (run) tap(e);
    else if (!go.hidden && go.textContent === '▶ Commencer') start();
  };
  go.onclick = () => {
    sfx('click');
    start();
  };
  ok.onclick = () => close(true);
  $('#cal-skip').onclick = () => close(false);
  $('#cal-m').onclick = () => {
    val = clamp(val - 0.01, -0.35, 0.35);
    show();
  };
  $('#cal-p').onclick = () => {
    val = clamp(val + 0.01, -0.35, 0.35);
    show();
  };
  addEventListener('keydown', key, true);
  reset();
  o.hidden = false;
  setTimeout(() => go.focus(), 30);
}
// ---- The choir's band, prepared in advance (4.7.4) ----
// The band of a choir song never depends on the player: the same notes every time. So instead of playing its hundreds of
// voices live (which made the Devoured Seraph's song crackle and drop notes), the engine records it off-line, faster than
// real time (OfflineAudioContext, on the browser's audio thread), in slices of 8 bars, and the game plays those recordings
// as a few simple tracks. Only your notes (the arrows you hit) are still played live.
// The first slice is ready in a few seconds (while the rules are on screen, or even earlier: it starts when the temple's
// card opens on the map); the others are recorded while you play, well ahead of the music. A slice that is not ready in
// time is simply played live, like before. It works everywhere, even with the game opened straight from the disk, and
// nothing new is downloaded.
const CH_MIX = { id: null, segs: null, job: null };
const CH_T0 = 0.05,
  CH_TAIL = 4,
  CH_SR = 32000; // (a slice keeps 4 s after its end for the notes still ringing; 32 kHz)
function chSamplesReady() {
  if (!AU.smpOn || OPT.smp === false) return true;
  return Object.values(INST).every(I => !I.st || I.s.length + (I.fail || 0) >= I.n.length);
}
const chMixReady = id => CH_MIX.id === id && CH_MIX.segs && !!CH_MIX.segs[0].buf;
function chPrepare(id) {
  if (!AC || typeof OfflineAudioContext === 'undefined') return null;
  if (CH_MIX.id === id && CH_MIX.job) return CH_MIX.job;
  const song = chSong(id),
    N = song.stepT.length,
    segs = [];
  for (let k = 0; k < N - 1; k += 128) {
    const k1 = Math.min(N - 1, k + 128);
    segs.push({ k0: k, k1, a: song.stepT[k], b: song.stepT[k1], buf: null });
  }
  Object.assign(CH_MIX, { id, segs }); // (only one song kept: a phone does not have room for two)
  const job = (CH_MIX.job = (async () => {
    await null; // (the rest runs once this job is registered)
    Object.keys(INST).forEach(auLoad); // the recorded instruments first (from the game's folder, or the CDN)
    for (let w = 0; w < 100 && !chSamplesReady(); w++) await new Promise(r => setTimeout(r, 100));
    for (const g of segs) {
      if (CH_MIX.job !== job) return;
      g.buf = await chRecord(song, g);
    }
  })().catch(err => {
    console.warn('choir: band not prepared, it is played live', err);
    if (CH_MIX.job === job) CH_MIX.job = null;
  }));
  return job;
}
// record one slice: its sixteenths, placed on an off-line copy of the music buses
function chRecord(song, g) {
  const tail = g.k1 >= song.stepT.length - 1 ? 8 : CH_TAIL; // (the last one lets the final chord ring out)
  const off = new OfflineAudioContext(2, Math.ceil((g.b - g.a + tail) * CH_SR), CH_SR);
  const rv = AU.mb.gain.value > 0 ? AU.mws.gain.value / AU.mb.gain.value : 0.35;
  // the engine draws on the globals AC, AU, noiseBuf and SB: they point to the off-line ones only while the notes are placed
  const live = Object.assign({}, AU),
    lAC = AC,
    lN = noiseBuf,
    lSB = SB;
  AC = off;
  try {
    auGraph(); // its own mixer, reverb and buses, at full music volume and without the final compressor (the live one does it)
    AU.mix.disconnect();
    AU.mix.gain.value = 1;
    AU.mix.connect(off.destination);
    AU.mb.gain.cancelScheduledValues(0);
    AU.mb.gain.value = 1;
    AU.mws.gain.cancelScheduledValues(0);
    AU.mws.gain.value = rv;
    AU.offline = 1;
    AU.max = 1e9;
    for (let k = g.k0; k < g.k1; k++) {
      const t = CH_T0 + song.stepT[k] - g.a;
      chBand(song, k, t);
      for (const m of song.auto[k] || [])
        chLead(song, m, t, 0.6, 0.15, song.bars[(k / 16) | 0].sec);
    }
  } finally {
    for (const q in AU) if (!(q in live)) delete AU[q];
    Object.assign(AU, live);
    AC = lAC;
    noiseBuf = lN;
    SB = lSB;
  }
  return off.startRendering().then(buf => {
    // a soft fade over its last half second (whatever still rings there is cut without a click)
    const n = Math.min(buf.length, Math.floor(0.5 * CH_SR));
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < n; i++) d[buf.length - 1 - i] *= i / n;
    }
    return buf;
  });
}
// during the song: each slice starts on the audio clock when its time comes (or plays live if it is not ready)
function chMixUp(S) {
  if (!S.mixOn || !AC) return;
  const now = AC.currentTime;
  for (const g of CH_MIX.segs) {
    if (g.st) continue;
    const at = S.t0 + g.a - CH_T0;
    if (at > now + 0.6) break;
    if (!g.buf) {
      g.st = 'live';
      continue;
    } // (late: this slice is played live by the band)
    chMixStart(S, g, at, now);
    g.st = 'rec';
  }
}
function chMixStart(S, g, at, now) {
  const src = AC.createBufferSource(),
    gn = AC.createGain();
  src.buffer = g.buf;
  gn.gain.value = auMv();
  src.connect(gn);
  gn.connect(AU.lp);
  if (at >= now) src.start(at);
  else if (now - at < g.buf.duration) src.start(now, now - at);
  else return;
  (S.mixSrc = S.mixSrc || []).push({ src, gn });
}
function chMixStop(S) {
  if (!S || !S.mixSrc) return;
  for (const { src, gn } of S.mixSrc) {
    try {
      src.stop();
    } catch (e) {}
    src.disconnect();
    gn.disconnect();
  }
  S.mixSrc = [];
}
// after a pause: the slices that were playing start again where the music is
function chMixResume(S) {
  if (!S.mixOn || !AC) return;
  const now = AC.currentTime;
  for (const g of CH_MIX.segs) if (g.st === 'rec') chMixStart(S, g, S.t0 + g.a - CH_T0, now);
}
// is this sixteenth inside a slice that plays as a recording? (then the band does not play it live)
const chRecStep = (S, k) =>
  S.mixOn && CH_MIX.segs.some(g => g.st === 'rec' && k >= g.k0 && k < g.k1);
const BG_CHORALE = {
  portrait: () => bgDevice() === 'phone',
  init(S) {
    const song = chSong(BG_.chId);
    ensureAudio();
    Object.assign(S, {
      song,
      pts: 0,
      combo: 0,
      maxc: 0,
      judge: [],
      sing: [0, 0, 0, 0],
      press: [0, 0, 0, 0],
      lead: 2.6,
      k: 0,
      si: 0,
      beatF: 0,
      fire: 0,
      P: BG_.lw < BG_.lh,
      flash: 0,
      fx: [],
      pose: null,
      ppose: null,
      poseT: null,
      poseFx: 0,
    });
    S.useAC = !!(AC && AC.state === 'running');
    S.t0 = S.useAC ? AC.currentTime + S.lead : 0;
    S.off = S.useAC ? chOff() : 0;
    chMixStop(BG_.chLast);
    BG_.chLast = S; // (a restart: the old recordings stop)
    S.mixOn = S.useAC && CH_MIX.id === BG_.chId && !!CH_MIX.segs; // the band prepared in advance (else it is played live)
    if (S.mixOn) for (const g of CH_MIX.segs) g.st = null;
  },
  pause(S) {
    if (S.useAC && AC) {
      S.pzT = chNow(S);
      S.pz = AC.currentTime;
      chMixStop(S);
    }
  },
  resume(S) {
    if (S.useAC && AC && S.pz != null) {
      S.t0 += AC.currentTime - S.pz;
      S.pz = null;
      S.pzT = null;
      S.ckE = null;
      chMixResume(S);
    }
  },
  up(S, dt) {
    const T = chNow(S),
      song = S.song;
    S.sing = S.sing.map(v => Math.max(0, v - dt * 3));
    S.press = S.press.map(v => Math.max(0, v - dt * 5));
    S.flash = Math.max(0, S.flash - dt * 3);
    S.comboT = Math.max(0, (S.comboT || 0) - dt);
    bgFx(S, dt);
    // the band plays a little ahead, on the audio clock (as recordings prepared in advance, or live)
    chMixUp(S);
    if (S.useAC && AC)
      while (S.k < song.stepT.length - 1 && S.t0 + song.stepT[S.k] < AC.currentTime + 0.25) {
        const tt = S.t0 + song.stepT[S.k];
        if (!chRecStep(S, S.k) && tt > AC.currentTime - 0.05) {
          chBand(song, S.k, tt);
          for (const m of song.auto[S.k] || [])
            chLead(song, m, tt, 0.6, 0.15, song.bars[(S.k / 16) | 0].sec);
        }
        if (S.k % 4 === 0) S.beatAt = tt;
        S.k++;
      }
    // where we are in the song: the sixteenth, the beat, the bar
    const st = song.stepT;
    while (S.si < st.length - 2 && st[S.si + 1] <= T) S.si++;
    const bar = song.bars[clamp((S.si / 16) | 0, 0, song.bars.length - 1)];
    S.bar = bar;
    S.beatF = T < 0 ? 0 : Math.max(0, 1 - ((((S.si % 4) + (T - st[S.si]) / bar.d16) / 4) % 1) * 3);
    const bt = (S.si / 4) | 0;
    if (bt !== S.bt) {
      S.bt = bt;
      S.flash = 1;
    }
    // the grand finale: the music speeds up and the Seraph bursts into flames
    if (bar.sec.k === 'final') {
      if (!S.fire) {
        S.fire = 0.001;
        S.fireMsg = 2;
        sfx('fireup');
      }
      S.fire = Math.min(1, S.fire + dt / 1.2);
    } else if (bar.sec.k === 'outro' && S.fire) S.fire = Math.max(0.0001, S.fire - dt / 9); // its flames die down with the music
    S.fireMsg = Math.max(0, (S.fireMsg || 0) - dt);
    chPoseUp(S, T);
    for (const n of song.notes)
      if (!n.done && T - n.t > 0.2) {
        n.done = 1;
        n.res = 'miss';
        S.combo = 0;
        S.judge.push({ lane: n.lane, s: 'Raté', c: '#ff8a8a', l: 0.5 });
        chHurt(S, T);
      }
    for (const j of S.judge) j.l -= dt;
    S.judge = S.judge.filter(j => j.l > 0);
    if (T > song.len + 2.5) {
      // (lets the last chord ring)
      const acc = S.pts / song.notes.length,
        pc = Math.round(acc * 100);
      return bgEnd(
        acc >= 0.8,
        pc +
          ' % de précision' +
          (acc >= 0.8 ? ' : les chérubins t’adoptent dans leur chorale !' : '… il en faut 80 %.') +
          ' (série max : ' +
          S.maxc +
          ')',
        pc,
        (a, b) => a > b
      );
    }
  },
  hit(S, lane) {
    const T = chNow(S) + clamp((performance.now() - (BG_.last || 0)) / 1000, 0, 0.05);
    S.press[lane] = 1; // the press itself, not the start of the frame
    let best = null,
      bd = 0.2;
    for (const n of S.song.notes)
      if (!n.done && n.lane === lane && Math.abs(n.t - T) < bd) {
        bd = Math.abs(n.t - T);
        best = n;
      }
    if (!best) {
      chPoseGo(S, lane, T);
      return;
    } // a press with no arrow: the Seraph still dances, silently, and nothing is lost
    chPoseGo(S, lane, T); // the Seraph moves when you press the arrow
    best.done = 1;
    const p = bd < 0.075 ? 1 : bd < 0.13 ? 0.9 : 0.7;
    /* generous windows */ S.pts += p;
    S.combo++;
    S.maxc = Math.max(S.maxc, S.combo);
    S.sing[lane] = 1;
    S.comboT = 0.2;
    {
      const g2 = chGeo(S);
      bgBurst(S, g2.lx[lane], g2.ry, CH_COL[lane], p === 1 ? 14 : 8, 300);
    }
    // you play the melody: each arrow hit is its note
    if (AC)
      chLead(
        S.song,
        best.m,
        AC.currentTime + 0.005,
        best.dbl ? 0.45 : 0.75,
        best.du,
        S.bar && S.bar.sec
      );
    S.judge.push({
      lane,
      s: p === 1 ? 'Parfait !' : p > 0.8 ? 'Super !' : 'Bien !',
      c: p === 1 ? '#ffd76e' : p > 0.8 ? '#9fe3ff' : '#ffffff',
      l: 0.45,
    });
  },
  down(S, x, y) {
    const g = chGeo(S);
    let best = 0,
      bd = 1e9;
    g.lx.forEach((lx, i) => {
      const d = Math.abs(lx - x);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (bd < g.half * 1.6) BG_CHORALE.hit(S, best);
  },
  key(S, k, on) {
    if (!on) return;
    const K = chKeys(),
      l =
        K.indexOf(k) >= 0
          ? K.indexOf(k)
          : ['arrowleft', 'arrowdown', 'arrowup', 'arrowright'].indexOf(k);
    if (l >= 0) BG_CHORALE.hit(S, l);
  },
  draw(c, S, t) {
    chDraw(c, S, t);
  },
};
/* --- le décor des mini-jeux (v4.6, refait) : fonds dessinés une fois, cadres du HUD, éclats --- */
const BG_CACHE = {};
function bgCache(key, w, h, fn) {
  // a background painted once at a good resolution, then just copied each frame
  const k = key + ':' + w + 'x' + h;
  let cv = BG_CACHE[k];
  if (!cv) {
    cv = BG_CACHE[k] = document.createElement('canvas');
    const s = Math.min(1.25, 1800 / Math.max(w, h));
    cv.width = Math.round(w * s);
    cv.height = Math.round(h * s);
    const c = cv.getContext('2d');
    c.scale(s, s);
    fn(c, w, h);
  }
  return cv;
}
function bgRR(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
// a dark rounded frame with a golden edge, for the HUD
function bgPill(c, x, y, w, h, al = 'left') {
  const X = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
  c.save();
  c.fillStyle = 'rgba(20,12,45,.72)';
  c.strokeStyle = 'rgba(246,196,83,.9)';
  c.lineWidth = 3;
  bgRR(c, X, y, w, h, Math.min(w, h) / 2);
  c.fill();
  c.stroke();
  c.restore(); // (a tall frame used to get a radius bigger than its width: a big « S »)
  return X;
}
function bgBurst(S, x, y, col, n = 14, sp = 320, ring = 1) {
  S.fx = S.fx || [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      v = rnd(0.3, 1) * sp;
    S.fx.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      l: rnd(0.35, 0.7),
      ml: 0.7,
      c: col,
      s: rnd(3, 7),
      g: 300,
    });
  }
  if (ring) S.fx.push({ x, y, l: 0.4, ml: 0.4, c: col, ring: 1, R: 70 });
}
function bgFx(S, dt) {
  for (const p of S.fx || []) {
    p.l -= dt;
    if (!p.ring) {
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
  if (S.fx) S.fx = S.fx.filter(p => p.l > 0);
}
function bgFxDraw(c, S) {
  for (const p of S.fx || []) {
    const a = clamp(p.l / (p.ml || 0.6), 0, 1);
    c.globalAlpha = a;
    if (p.ring) {
      c.strokeStyle = p.c;
      c.lineWidth = 5 * a + 1;
      c.beginPath();
      c.arc(p.x, p.y, (p.R || 60) * (1 - a) + 12, 0, TAU);
      c.stroke();
    } else if (p.txt) {
      c.globalAlpha = clamp(p.l / (p.ml * 0.4), 0, 1);
      bgTxt(c, p.txt, p.x, p.y, 38, p.c);
    } // (a word stays bright for most of its life)
    else {
      c.fillStyle = p.c;
      c.beginPath();
      c.arc(p.x, p.y, p.s * (0.5 + a * 0.5), 0, TAU);
      c.fill();
    }
  }
  c.globalAlpha = 1;
}
function bgTree(c, x, y, s, col, dark) {
  // a round leafy tree: trunk and a crown of overlapping balls
  c.fillStyle = dark || '#5a3a1e';
  c.fillRect(x - 12 * s, y - 120 * s, 24 * s, 120 * s);
  for (const [dx, dy, r] of [
    [0, -170, 70],
    [-55, -130, 55],
    [55, -135, 55],
    [-30, -205, 50],
    [35, -200, 52],
    [0, -110, 50],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    c.fill();
  }
  c.fillStyle = 'rgba(255,255,255,.12)';
  for (const [dx, dy, r] of [
    [-20, -200, 26],
    [40, -170, 22],
    [-50, -140, 20],
  ]) {
    c.beginPath();
    c.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    c.fill();
  }
}

/* Jongle-Gloubi */
function jgBG(c, W, H) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#e9fbd6');
  sky.addColorStop(0.55, '#a9e39a');
  sky.addColorStop(1, '#5aa65a');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const sun = c.createRadialGradient(260, 90, 10, 260, 90, 420);
  sun.addColorStop(0, 'rgba(255,250,210,.95)');
  sun.addColorStop(1, 'rgba(255,250,210,0)');
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);
  const R = mapRng(11);
  for (const [n, s, col, y] of [
    [12, 0.75, '#9ccf8e', 700],
    [10, 0.95, '#6fb46a', 760],
    [8, 1.15, '#4f9a50', 820],
  ])
    for (let i = 0; i < n; i++)
      bgTree(c, (i + R() * 0.6) * (W / (n - 1)), y + R() * 30, s, col, '#6a5040');
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = 150 + i * 260;
    c.fillStyle = 'rgba(255,255,220,.07)';
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 90, 0);
    c.lineTo(x + 380, H);
    c.lineTo(x + 200, H);
    c.fill();
  }
  c.restore();
  // the ground: earth, grass, flowers and mushrooms
  const gr = c.createLinearGradient(0, 820, 0, H);
  gr.addColorStop(0, '#6ccf5c');
  gr.addColorStop(0.3, '#4aa54a');
  gr.addColorStop(1, '#3a7a34');
  c.fillStyle = gr;
  c.fillRect(0, 828, W, H - 828);
  c.fillStyle = '#3f8a3e';
  for (let x = 0; x < W; x += 14) {
    const h = 14 + R() * 18;
    c.beginPath();
    c.moveTo(x, 834);
    c.quadraticCurveTo(x + 4, 834 - h, x + 7 + R() * 6, 830 - h);
    c.quadraticCurveTo(x + 8, 834 - h / 2, x + 12, 834);
    c.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = R() * W,
      y = 850 + R() * 40;
    c.fillStyle = ['#ff7a9a', '#ffe14a', '#ffffff', '#c27bff'][i % 4];
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      c.beginPath();
      c.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(x, y, 3, 0, TAU);
    c.fill();
  }
  for (const [x, s] of [
    [230, 1],
    [1380, 1.2],
    [1460, 0.8],
  ]) {
    c.fillStyle = '#f4ead8';
    c.fillRect(x - 8 * s, 800, 16 * s, 34 * s);
    c.fillStyle = '#e04a4a';
    c.beginPath();
    c.ellipse(x, 802, 34 * s, 22 * s, 0, Math.PI, 0);
    c.fill();
    c.fillStyle = '#fff';
    for (const [dx, dy] of [
      [-14, -8],
      [8, -14],
      [16, -4],
    ]) {
      c.beginPath();
      c.arc(x + dx * s, 800 + dy * s, 4 * s, 0, TAU);
      c.fill();
    }
  }
  // two big trees framing the clearing, with vines
  for (const [x, f] of [
    [40, 1],
    [W - 40, -1],
  ]) {
    const tg = c.createLinearGradient(x - 60, 0, x + 60, 0);
    tg.addColorStop(0, '#4a2c16');
    tg.addColorStop(0.5, '#7a4c26');
    tg.addColorStop(1, '#4a2c16');
    c.fillStyle = tg;
    c.fillRect(x - 60, 0, 120, 836);
    c.strokeStyle = 'rgba(30,15,5,.45)';
    c.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(x - 45 + i * 18, 0);
      c.bezierCurveTo(x - 50 + i * 18, 300, x - 35 + i * 18, 600, x - 45 + i * 18, 836);
      c.stroke();
    }
    c.strokeStyle = '#3f8a3e';
    c.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const vx = x + f * (90 + i * 70);
      c.beginPath();
      c.moveTo(vx, 0);
      c.quadraticCurveTo(vx + f * 20, 120 + i * 40, vx, 220 + i * 60);
      c.stroke();
      c.fillStyle = '#5fbf5a';
      for (let k = 0; k < 5; k++) {
        c.beginPath();
        c.ellipse(vx + f * 6, 40 + k * (40 + i * 12), 9, 5, f * 0.6, 0, TAU);
        c.fill();
      }
    }
  }
  c.fillStyle = '#3f9a46';
  for (const [x, r] of [
    [60, 230],
    [W - 60, 230],
    [W / 2, 260],
    [420, 170],
    [W - 420, 170],
  ]) {
    c.beginPath();
    c.arc(x, -60, r, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#56b55a';
  for (const [x, r] of [
    [180, 120],
    [W - 180, 120],
    [W / 2 - 220, 110],
    [W / 2 + 220, 110],
  ]) {
    c.beginPath();
    c.arc(x, 10, r, 0, TAU);
    c.fill();
  }
}
// a Gloubi (r = its size), squashed by sq, looking up or down
function jgGloubi(c, x, y, r, col, rot, up, sq = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1 + 0.2 * sq, 1 - 0.18 * sq);
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r * 1.1);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, col);
  g.addColorStop(1, shade(col, -0.4));
  c.fillStyle = g;
  c.strokeStyle = shade(col, -0.65);
  c.lineWidth = Math.max(2, r * 0.09);
  c.beginPath();
  c.moveTo(-r, r * 0.5);
  c.quadraticCurveTo(-r * 1.08, -r * 1.05, 0, -r);
  c.quadraticCurveTo(r * 1.08, -r * 1.05, r, r * 0.5);
  c.quadraticCurveTo(r * 0.5, r * 0.95, 0, r * 0.8);
  c.quadraticCurveTo(-r * 0.5, r * 0.95, -r, r * 0.5);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath();
  c.ellipse(-r * 0.4, -r * 0.55, r * 0.22, r * 0.12, -0.5, 0, TAU);
  c.fill();
  for (const ex of [-0.33, 0.33]) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.ellipse(ex * r, -r * 0.12, r * 0.19, r * 0.25, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#1a1030';
    c.beginPath();
    c.arc(ex * r, -r * 0.08 + (up ? -r * 0.09 : r * 0.09), r * 0.1, 0, TAU);
    c.fill();
  }
  c.fillStyle = 'rgba(255,120,150,.45)';
  for (const ex of [-0.55, 0.55]) {
    c.beginPath();
    c.ellipse(ex * r, r * 0.15, r * 0.12, r * 0.07, 0, 0, TAU);
    c.fill();
  }
  c.strokeStyle = '#1a1030';
  c.lineWidth = Math.max(2, r * 0.07);
  c.beginPath();
  if (up) c.arc(0, r * 0.2, r * 0.2, 0.15, Math.PI - 0.15);
  else {
    c.fillStyle = '#5a1030';
    c.ellipse(0, r * 0.3, r * 0.13, r * 0.16, 0, 0, TAU);
    c.fill();
  }
  c.stroke();
  c.restore();
}
// the straw basket worn on the head (x, y = the wizard's feet), held with both hands; the last Gloubis caught sit inside
function jgPileRows(n) {
  return n >= 35
    ? [3, 3, 3, 2, 1]
    : n >= 20
      ? [3, 3, 2, 1]
      : n >= 10
        ? [3, 2, 1]
        : n >= 5
          ? [3, 1]
          : [Math.min(3, n)];
} // (never wider than the basket; each step adds a row)
function jgBasket(c, x, y, pile, t, wob, col, total, swing = 0) {
  const top = y - JG.rim,
    bot = y - 113,
    hw = 52,
    bw = 40,
    ink = '#3b2412';
  c.save();
  c.translate(x, 0);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  // the arms, from the shoulders up to the sides of the basket
  for (const d of [-1, 1]) {
    const sx = d * 18,
      sy = y - 78,
      hx = d * (bw + 9),
      hy = bot - 10,
      el = d * (36 + swing * d * 5); // the elbows move a little with each step
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 15;
    c.beginPath();
    c.moveTo(sx, sy);
    c.quadraticCurveTo(el, sy - 6 + swing * d * 3, hx, hy + 4);
    c.stroke();
    c.strokeStyle = col;
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = '#ffd9b8';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(hx, hy, 7.5, 0, TAU);
    c.fill();
    c.stroke();
  }
  c.translate(0, bot);
  c.rotate(wob);
  c.translate(0, -bot); // it sways a little on the head
  // the dark inside of the basket, then the Gloubis in it
  c.fillStyle = '#5a3415';
  c.beginPath();
  c.ellipse(0, top, hw + 2, 10, 0, 0, TAU);
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(0, top, hw + 2, 10, 0, Math.PI, TAU);
  c.stroke(); // the back of the rim, behind the Gloubis
  c.save();
  c.beginPath();
  c.rect(-hw - 40, top - 200, hw * 2 + 80, 200);
  c.ellipse(0, top, hw + 2, 10, 0, 0, Math.PI);
  c.clip();
  // the pile grows with the total caught: 1 to 3 at first, then a taller heap at 5, 10, 20 and 35 Gloubis (up to 12, five rows)
  const rows = jgPileRows(total),
    cols = pile.slice(-rows.reduce((a, b) => a + b, 0));
  let ci = 0;
  rows.forEach((n, row) => {
    for (let i = 0; i < n; i++) {
      const pc = cols[ci++] || GLOUBI_COL[(i + row) % 4],
        dx = (i - (n - 1) / 2) * [30, 24, 22, 22, 0][row],
        bob = Math.sin(t * 5 + i * 2 + row) * 1.5;
      jgGloubi(c, dx, top - 9 - row * 21 + bob, 22, pc, (i - (n - 1) / 2) * 0.12, true);
    }
  });
  c.restore();
  // the body: a straw weave
  const body = new Path2D();
  body.moveTo(-hw, top);
  body.ellipse(0, top, hw, 9, 0, Math.PI, 0, true);
  body.quadraticCurveTo(hw - 3, bot - 8, bw, bot);
  body.lineTo(-bw, bot);
  body.quadraticCurveTo(-hw + 3, bot - 8, -hw, top);
  body.closePath();
  const g = c.createLinearGradient(-hw, 0, hw, 0);
  g.addColorStop(0, '#b07a34');
  g.addColorStop(0.45, '#e6b768');
  g.addColorStop(1, '#a8722e');
  c.fillStyle = g;
  c.fill(body);
  c.save();
  c.clip(body);
  c.strokeStyle = 'rgba(110,66,20,.75)';
  c.lineWidth = 2.4;
  for (let yy = top + 12; yy < bot; yy += 10) {
    c.beginPath();
    for (let xx = -hw; xx <= hw; xx += 12) {
      const k = ((xx + hw) / 12 + (yy - top) / 10) % 2 < 1 ? -2 : 2;
      xx === -hw ? c.moveTo(xx, yy + k) : c.quadraticCurveTo(xx - 6, yy - k, xx, yy + k);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,230,170,.55)';
  c.lineWidth = 2;
  for (let xx = -hw + 10; xx < hw; xx += 13) {
    c.beginPath();
    c.moveTo(xx, top + 6);
    c.lineTo(xx * 0.74, bot);
    c.stroke();
  }
  c.restore();
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.stroke(body);
  // the rolled lip at the front
  c.strokeStyle = ink;
  c.lineWidth = 11;
  c.beginPath();
  c.ellipse(0, top, hw + 2, 10, 0, 0, Math.PI);
  c.stroke();
  c.strokeStyle = '#f0cd86';
  c.lineWidth = 6;
  c.stroke();
  c.strokeStyle = 'rgba(150,96,36,.8)';
  c.lineWidth = 1.6;
  for (let i = -4; i <= 4; i++) {
    const a = Math.PI / 2 - i * 0.32,
      xx = Math.cos(a) * (hw + 2),
      yy = top + Math.sin(a) * 10;
    c.beginPath();
    c.moveTo(xx - 3, yy - 3);
    c.lineTo(xx + 3, yy + 3);
    c.stroke();
  }
  c.restore();
}
function jgDraw(c, S, t) {
  c.drawImage(bgCache('jongle', BW, BH, jgBG), 0, 0, BW, BH);
  const px = S.px != null ? S.px : BW / 2,
    face = S.face || 1,
    sp = Math.abs(S.pv || 0),
    run = sp > 40,
    ph = (S.bob || 0) * 6;
  const hop = run ? Math.abs(Math.sin(ph)) * 5 * Math.min(1, sp / JG.run) : 0,
    sq = run ? 0.04 * Math.cos(ph * 2) : 0,
    dash = S.dt > 0;
  // where each Gloubi will land: its shadow grows as it comes down
  for (const o of S.g || []) {
    if (o.got || o.warn > 0) continue;
    const k = clamp(1 - (JG.G0 - o.y) / 800, 0.15, 1);
    c.fillStyle = `rgba(20,60,20,${0.18 + 0.3 * k})`;
    c.beginPath();
    c.ellipse(o.x, JG.G0 + 6, o.r * (0.5 + 0.6 * k), 8 * k + 3, 0, 0, TAU);
    c.fill();
  }
  // a dash: speed lines behind him
  if (dash) {
    c.save();
    c.strokeStyle = 'rgba(255,255,255,.8)';
    c.lineCap = 'round';
    for (const [yy, ln, w] of [
      [-34, 70, 4],
      [-78, 46, 3],
      [-120, 62, 4],
      [-150, 36, 3],
    ]) {
      const o = 62 + (yy % 3) * 4;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(px - S.ddir * o, JG.Y + yy);
      c.lineTo(px - S.ddir * (o + ln), JG.Y + yy);
      c.stroke();
    }
    c.restore();
  }
  for (const d of S.dust || []) {
    const a = d.l / d.ml;
    c.fillStyle = `rgba(214,196,150,${0.5 * a})`;
    c.beginPath();
    for (const [ox, oy, k] of [
      [0, 0, 1],
      [d.r * 0.8, -d.r * 0.35, 0.7],
      [-d.r * 0.7, -d.r * 0.2, 0.6],
    ]) {
      c.moveTo(d.x + ox + d.r * k, d.y + oy);
      c.arc(d.x + ox, d.y + oy, d.r * k, 0, TAU);
    }
    c.fill();
  } // little clouds of dust
  // the wizard, without his hat, the basket held on his head: he leans into his run and bobs a little
  c.fillStyle = 'rgba(0,0,0,.22)';
  c.beginPath();
  c.ellipse(px, JG.Y + 3, 46 - hop * 2, 9, 0, 0, TAU);
  c.fill();
  c.save();
  c.translate(px, JG.Y - hop);
  c.rotate(S.lean || 0);
  c.scale((1 + sq) * (dash ? 1.18 : 1), (1 - sq) * (dash ? 0.92 : 1));
  // two little shoes under the robe, stepping in turn
  for (const k of [0, 1]) {
    const sw = run ? Math.sin(ph + k * Math.PI) : 0,
      fx = (k ? 9 : -9) + sw * 13 * Math.sign(S.pv || 1),
      fy = -2 - Math.max(0, sw) * 5;
    c.fillStyle = '#3a2412';
    c.strokeStyle = '#1a0a2a';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(fx + Math.sign(S.pv || face) * 3, fy, 10, 5.5, 0, 0, TAU);
    c.fill();
    c.stroke();
  }
  c.save();
  c.scale(face, 1);
  bgWiz(c, 0, -3, 1.1, t, null, true);
  c.restore();
  jgBasket(
    c,
    0,
    -3,
    S.pile || [],
    t,
    (S.sway || 0) - (S.lean || 0) * 0.4,
    robeCol(WZ[0]),
    S.hits || 0,
    run ? Math.sin(ph) * Math.min(1, sp / JG.run) : 0
  );
  c.restore();
  if (S.pre) return;
  for (const o of S.g) {
    if (o.got > 0) {
      const k = 1 - o.got / 0.25;
      jgGloubi(
        c,
        o.x + (px - o.x) * (1 - k),
        JG.Y - JG.rim + 10 * (1 - k),
        o.r * k,
        o.col,
        0,
        true
      );
      continue;
    }
    if (o.got < 0) continue;
    if (o.warn > 0) {
      // the leaves shake where a Gloubi is about to fall
      const a = 0.5 + 0.5 * Math.sin(t * 22);
      c.fillStyle = '#56b55a';
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.ellipse(
          o.x - 40 + i * 16 + Math.sin(t * 30 + i) * 4,
          60 + (i % 2) * 14,
          12,
          7,
          i,
          0,
          TAU
        );
        c.fill();
      }
      bgPill(c, o.x, 150, 56, 44, 'center');
      bgTxt(c, '!', o.x, 184, 34, a > 0.5 ? '#ff6a6a' : '#ffd76e');
      c.fillStyle = a > 0.5 ? '#ff6a6a' : '#ffd76e';
      c.strokeStyle = '#1a1030';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(o.x - 12, 202);
      c.lineTo(o.x + 12, 202);
      c.lineTo(o.x, 220 + a * 4);
      c.closePath();
      c.fill();
      c.stroke();
      continue; /* (under the top bar, so it never hides behind the clock) */
    }
    jgGloubi(c, o.x, o.y, o.r, o.col, o.rot, false);
  }
  bgFxDraw(c, S);
  // the sides of the screen are buttons on a phone: two big arrows
  if (bgDevice() !== 'pc')
    for (const d of [-1, 1]) {
      const on = S.hold === d;
      c.save();
      c.globalAlpha = on ? 0.55 : 0.22;
      c.fillStyle = '#ffffff';
      c.strokeStyle = '#1a1030';
      c.lineWidth = 4;
      const x = d < 0 ? 90 : BW - 90;
      c.beginPath();
      c.moveTo(x + d * 40, 480);
      c.lineTo(x - d * 30, 430);
      c.lineTo(x - d * 30, 530);
      c.closePath();
      c.fill();
      c.stroke();
      c.restore();
    }
  // HUD: hearts, a round clock, the Gloubis caught, the dash
  bgPill(c, 24, 22, 170, 56);
  for (let i = 0; i < 3; i++) bgHeart(c, 66 + i * 46, 54, 1.6, i < S.hearts);
  const k = clamp(S.t / S.goal, 0, 1);
  bgPill(c, BW / 2, 14, 110, 110, 'center');
  c.strokeStyle = 'rgba(255,255,255,.15)';
  c.lineWidth = 10;
  c.beginPath();
  c.arc(BW / 2, 69, 40, 0, TAU);
  c.stroke();
  c.strokeStyle = k > 0.8 ? '#ffd76e' : '#7dff6a';
  c.lineCap = 'round';
  c.beginPath();
  c.arc(BW / 2, 69, 40, -Math.PI / 2, -Math.PI / 2 + TAU * k);
  c.stroke();
  c.lineCap = 'butt';
  bgTxt(c, String(Math.max(0, Math.ceil(S.goal - S.t))), BW / 2, 82, 38, '#fff');
  bgPill(c, BW - 90, 22, 210, 56, 'right');
  bgTxt(c, '🧺 ' + S.hits + ' Gloubis', BW - 195, 60, 26, '#ffd76e');
  const dk = 1 - S.dcd / JG.dashCd;
  bgPill(c, BW - 90, 88, 210, 48, 'right');
  c.fillStyle = 'rgba(255,255,255,.15)';
  c.fillRect(BW - 284, 118, 170, 10);
  c.fillStyle = dk >= 1 ? '#7dff6a' : '#ffd76e';
  c.fillRect(BW - 284, 118, 170 * dk, 10);
  bgTxt(
    c,
    dk >= 1 ? '💨 Foncer : prêt !' : '💨 Foncer…',
    BW - 199,
    110,
    20,
    dk >= 1 ? '#ffffff' : '#c8c0e0'
  );
  if (S.t < 4)
    bgTxt(
      c,
      GPAD.on
        ? 'Stick gauche pour courir · Ⓐ pour foncer · attrape-les tous !'
        : bgDevice() === 'pc'
          ? '← → pour courir · Espace pour foncer · attrape-les tous !'
          : 'Appuie sur un côté pour courir · touche deux fois pour foncer !',
      BW / 2,
      210,
      32,
      '#fff'
    );
}

/* Curling du Yéti */
function cuBG(c, W, H) {
  const sky = c.createLinearGradient(0, 0, 0, 200);
  sky.addColorStop(0, '#16285a');
  sky.addColorStop(1, '#5a7ab8');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, 200);
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const g = c.createLinearGradient(0, 20 + i * 20, 0, 140);
    g.addColorStop(0, 'rgba(90,255,200,0)');
    g.addColorStop(0.5, `rgba(90,255,${180 + i * 30},.18)`);
    g.addColorStop(1, 'rgba(90,255,200,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 60 + i * 15);
    for (let x = 0; x <= W; x += 40) c.lineTo(x, 50 + i * 18 + Math.sin(x / 140 + i) * 26);
    c.lineTo(W, 150);
    c.lineTo(0, 150);
    c.fill();
  }
  c.restore();
  const R = mapRng(5);
  for (const [base, col, snow] of [
    [190, '#8aa0c8', '#f4f8ff'],
    [200, '#6a82b0', '#e8f2ff'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(0, base);
    let x = 0;
    while (x < W) {
      const w = 140 + R() * 160,
        h = 60 + R() * 90;
      c.lineTo(x + w / 2, base - h);
      c.lineTo(x + w, base);
      x += w;
    }
    c.lineTo(W, base);
    c.fill();
  }
  for (let i = 0; i < 30; i++) {
    const x = R() * W,
      h = 22 + R() * 20;
    c.fillStyle = '#2f5a4a';
    c.beginPath();
    c.moveTo(x, 196 - h);
    c.lineTo(x - 10, 198);
    c.lineTo(x + 10, 198);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(x, 196 - h);
    c.lineTo(x - 4, 190 - h * 0.6);
    c.lineTo(x + 4, 190 - h * 0.6);
    c.fill();
  }
  c.fillStyle = '#dfeaf8';
  c.fillRect(0, 150, W, CU.y0 - 176);
  // the boards
  const bd = c.createLinearGradient(0, 0, 0, 1);
  c.fillStyle = '#7a4c26';
  c.fillRect(0, CU.y0 - 26, W, 26);
  c.fillRect(0, CU.y1, W, H - CU.y1);
  c.fillStyle = '#9a6a3a';
  c.fillRect(0, CU.y0 - 26, W, 6);
  c.fillRect(0, CU.y1, W, 6);
  c.fillRect(0, CU.y0 - 26, CU.x0, CU.y1 - CU.y0 + 26);
  c.fillRect(CU.x1, CU.y0 - 26, W - CU.x1, CU.y1 - CU.y0 + 26);
  c.fillStyle = '#e8f2ff';
  c.fillRect(0, CU.y1 + 40, W, H - CU.y1 - 40);
  c.fillStyle = '#fff';
  for (let x = 0; x < W; x += 60) {
    c.beginPath();
    c.arc(x + R() * 30, CU.y1 + 42, 24 + R() * 16, Math.PI, 0);
    c.fill();
  }
  // the ice and its painted lines
  const ice = c.createLinearGradient(0, CU.y0, 0, CU.y1);
  ice.addColorStop(0, '#f6fcff');
  ice.addColorStop(0.5, '#e4f4fd');
  ice.addColorStop(1, '#cfe9fa');
  c.fillStyle = ice;
  c.fillRect(CU.x0, CU.y0, CU.x1 - CU.x0, CU.y1 - CU.y0);
  c.strokeStyle = 'rgba(140,190,230,.35)';
  c.lineWidth = 1.2;
  for (let i = 0; i < 60; i++) {
    const x = CU.x0 + R() * (CU.x1 - CU.x0),
      y = CU.y0 + R() * (CU.y1 - CU.y0);
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 40 + R() * 60, y + R() * 8 - 4);
    c.stroke();
  }
  c.strokeStyle = 'rgba(30,60,120,.35)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(CU.x0, CU.hy);
  c.lineTo(CU.x1, CU.hy);
  c.stroke();
  c.strokeStyle = 'rgba(200,40,60,.55)';
  c.lineWidth = 4;
  for (const x of [CU.sx + 170, CU.hx - 240]) {
    c.beginPath();
    c.moveTo(x, CU.y0);
    c.lineTo(x, CU.y1);
    c.stroke();
  }
  for (const [Rr, col] of [
    [CU.rings[2][0], '#2f6fd6'],
    [CU.rings[2][0] - 18, '#f6fcff'],
    [CU.rings[1][0], '#e23a4a'],
    [CU.rings[1][0] - 18, '#f6fcff'],
    [CU.rings[0][0], '#2f6fd6'],
    [26, '#f6fcff'],
  ]) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(CU.hx, CU.hy, Rr, 0, TAU);
    c.fill();
  }
  c.strokeStyle = 'rgba(30,60,120,.35)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(CU.hx, CU.y0);
  c.lineTo(CU.hx, CU.y1);
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath();
  c.ellipse(W * 0.4, CU.y0 + 60, 380, 22, -0.03, 0, TAU);
  c.fill();
  c.strokeStyle = '#5a7a9a';
  c.lineWidth = 6;
  c.strokeRect(CU.x0, CU.y0, CU.x1 - CU.x0, CU.y1 - CU.y0);
}
function cuStone(c, x, y, spin, col, ghost) {
  c.save();
  c.translate(x, y);
  if (ghost) c.globalAlpha = 0.5;
  c.fillStyle = 'rgba(20,40,80,.25)';
  c.beginPath();
  c.ellipse(4, 6, CU.r, CU.r * 0.9, 0, 0, TAU);
  c.fill();
  const g = c.createRadialGradient(-10, -10, 3, 0, 0, CU.r);
  g.addColorStop(0, '#eeeef4');
  g.addColorStop(0.6, '#9a9aa8');
  g.addColorStop(1, '#5a5a68');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, CU.r, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(40,40,50,.25)';
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = (i % 3) * 7 + 6;
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.6, 0, TAU);
    c.fill();
  }
  c.strokeStyle = '#3a3a48';
  c.lineWidth = 2.5;
  c.beginPath();
  c.arc(0, 0, CU.r, 0, TAU);
  c.stroke();
  c.beginPath();
  c.arc(0, 0, CU.r * 0.62, 0, TAU);
  c.stroke();
  c.rotate(spin);
  c.fillStyle = col;
  c.strokeStyle = shade(col, -0.5);
  c.lineWidth = 2;
  bgRR(c, -18, -7, 36, 14, 7);
  c.fill();
  c.stroke();
  c.fillRect(8, -4, 4, 8);
  c.restore();
}
function cuYeti(c, x, y, t, sweep, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const b = Math.sin(t * (sweep ? 18 : 3)) * (sweep ? 3 : 1.5);
  c.fillStyle = 'rgba(20,40,80,.2)';
  c.beginPath();
  c.ellipse(0, 52, 46, 10, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#f4f8ff';
  c.strokeStyle = '#8aa6c8';
  c.lineWidth = 3;
  // fur: a round body with tufts
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * TAU,
      r = (i % 2 ? 46 : 52) + (a > Math.PI ? 4 : 0);
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.05 + b);
  }
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#c8d8f0';
  c.beginPath();
  c.moveTo(-26, -40 + b);
  c.lineTo(-36, -70 + b);
  c.lineTo(-14, -48 + b);
  c.fill();
  c.beginPath();
  c.moveTo(26, -40 + b);
  c.lineTo(36, -70 + b);
  c.lineTo(14, -48 + b);
  c.fill();
  c.fillStyle = '#9ac0e8';
  c.beginPath();
  c.ellipse(0, -10 + b, 28, 22, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#123';
  c.beginPath();
  c.arc(-10, -14 + b, 4, 0, TAU);
  c.arc(10, -14 + b, 4, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(-9, -15 + b, 1.4, 0, TAU);
  c.arc(11, -15 + b, 1.4, 0, TAU);
  c.fill();
  c.strokeStyle = '#123';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, -2 + b, 9, 0.2, Math.PI - 0.2);
  c.stroke();
  c.fillStyle = '#fff';
  c.fillRect(-6, -2 + b, 4, 5);
  c.fillRect(2, -2 + b, 4, 5);
  c.fillStyle = '#e04a5a';
  bgRR(c, -34, 6 + b, 68, 12, 6);
  c.fill();
  c.restore();
}
// the penguin crowd: they cheer when your stone is on its way to the target, sigh when it is not, and jump for joy when it lands
function cuCrowd(c, S, t) {
  const mood = S.mood || 'idle',
    mt = S.moodT || 0;
  // the stands: two wooden tiers
  c.fillStyle = '#b9d0ea';
  c.fillRect(0, 150, BW, CU.y0 - 150);
  c.fillStyle = '#8a5a34';
  c.fillRect(0, 196, BW, 8);
  c.fillRect(0, CU.y0 - 14, BW, 8);
  for (const [row, n, y0, sc] of [
    [0, 21, 196, 1.15],
    [1, 18, CU.y0 - 12, 1.45],
  ])
    for (let i = 0; i < n; i++) {
      const seed = i * 7 + row * 31,
        x = (row ? 60 : 30) + i * ((BW - (row ? 120 : 60)) / (n - 1)) + ((seed * 13) % 9) - 4,
        s = sc * (0.92 + (seed % 5) * 0.04),
        ph = seed * 1.3;
      let jump = 0,
        arm = 0.35,
        eyes = 'open',
        tilt = Math.sin(t * 1.5 + ph) * 0.04,
        beak = 0;
      if (mood === 'hope') {
        jump = Math.abs(Math.sin(t * 10 + ph)) * 8;
        arm = -1.3 + Math.sin(t * 16 + ph) * 0.5;
        eyes = 'wide';
        beak = 1;
        tilt = Math.sin(t * 8 + ph) * 0.08;
      } else if (mood === 'joy') {
        jump = Math.abs(Math.sin(t * 8 + ph * 0.5)) * 22;
        arm = -1.9 + Math.sin(t * 18 + ph) * 0.5;
        eyes = 'happy';
        beak = 1;
        tilt = Math.sin(t * 9 + ph) * 0.15;
      } else if (mood === 'sad') {
        arm = 1.1;
        eyes = 'sad';
        tilt = 0.18 * (seed % 2 ? 1 : -1);
      }
      c.save();
      c.translate(x, y0 - jump);
      c.scale(s, s);
      c.fillStyle = 'rgba(0,0,0,.18)';
      c.beginPath();
      c.ellipse(0, jump / s, 14, 3.5, 0, 0, TAU);
      c.fill();
      c.translate(0, -22);
      c.rotate(tilt);
      if (mood === 'sad') c.translate(0, 3);
      for (const d of [-1, 1]) {
        c.save();
        c.translate(d * 12, -4);
        c.rotate(d * -arm);
        c.fillStyle = '#1d1d30';
        c.beginPath();
        c.ellipse(d * 3, 9, 4.5, 12, d * 0.15, 0, TAU);
        c.fill();
        c.restore();
      }
      c.fillStyle = '#1d1d30';
      c.beginPath();
      c.ellipse(0, 0, 14, 20, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#fbfbff';
      c.beginPath();
      c.ellipse(0, 5, 9.5, 14.5, 0, 0, TAU);
      c.fill();
      const hy = mood === 'sad' ? -6 : -10; // the face (lower when sad: head hanging)
      c.beginPath();
      c.ellipse(-4.5, hy, 5, 5, 0, 0, TAU);
      c.ellipse(4.5, hy, 5, 5, 0, 0, TAU);
      c.fill();
      if (mood === 'joy' || mood === 'hope') {
        c.fillStyle = 'rgba(255,120,150,.55)';
        c.beginPath();
        c.arc(-9, hy + 4, 2.5, 0, TAU);
        c.arc(9, hy + 4, 2.5, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#ffb020';
      c.beginPath();
      c.moveTo(-3.5, hy + 3.5);
      c.lineTo(3.5, hy + 3.5);
      c.lineTo(0, hy + 7);
      c.fill();
      if (beak) {
        c.fillStyle = '#e07a10';
        c.beginPath();
        c.moveTo(-3, hy + 5);
        c.lineTo(3, hy + 5);
        c.lineTo(0, hy + 10);
        c.fill();
      }
      c.strokeStyle = '#000';
      c.fillStyle = '#000';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      for (const d of [-1, 1]) {
        c.beginPath();
        const ex = d * 4.5;
        if (eyes === 'happy') {
          c.arc(ex, hy + 1, 2.6, Math.PI * 1.1, Math.PI * 1.9);
          c.stroke();
        } else if (eyes === 'sad') {
          c.moveTo(ex - 2.5, hy - 1 - d * 0.0);
          c.lineTo(ex + 2.5, hy + 0.5);
          c.stroke();
          c.beginPath();
          c.moveTo(ex - 3, hy - 3.5 + d * 1.2);
          c.lineTo(ex + 3, hy - 3.5 - d * 1.2);
          c.stroke();
        } else {
          c.arc(ex, hy, eyes === 'wide' ? 2.6 : 1.8, 0, TAU);
          c.fill();
        }
      }
      if (seed % 4 === 1) {
        c.fillStyle = ['#e04a5a', '#2f6fd6', '#ffd76e', '#7dcf6a'][
          seed % 4 === 1 ? (seed >> 2) % 4 : 0
        ];
        c.fillRect(-12, hy + 9, 24, 4);
        c.fillRect(6, hy + 9, 4, 10);
      } // scarves
      if (seed % 6 === 3) {
        c.fillStyle = ['#e04a5a', '#2f6fd6'][seed % 2];
        c.beginPath();
        c.arc(0, hy - 9, 8, Math.PI, 0);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(0, hy - 17, 3, 0, TAU);
        c.fill();
      } // bobble hats
      if (mood === 'sad' && seed % 3 === 0) {
        c.fillStyle = '#7fd0ff';
        c.beginPath();
        c.ellipse(6, hy + 4 + ((t * 25 + seed) % 10), 1.6, 2.6, 0, 0, TAU);
        c.fill();
      }
      c.restore();
      // little flags waved when cheering
      if ((mood === 'joy' || mood === 'hope') && seed % 5 === 0) {
        c.save();
        c.translate(x + 16 * s, y0 - jump - 50 * s);
        c.rotate(Math.sin(t * 12 + ph) * 0.4);
        c.strokeStyle = '#6a4020';
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(0, -26);
        c.stroke();
        c.fillStyle = ['#e04a5a', '#ffd76e', '#4ad0ff'][seed % 3];
        c.beginPath();
        c.moveTo(0, -26);
        c.lineTo(20, -20);
        c.lineTo(0, -13);
        c.fill();
        c.restore();
      }
    }
  if (mood === 'sad') {
    c.fillStyle = 'rgba(60,80,130,.12)';
    c.fillRect(0, 150, BW, CU.y0 - 150);
  }
  // what the crowd says, over the ice
  const ty = CU.y1 - 26;
  if (mood === 'hope') bgTxt(c, 'Allez ! Allez !', BW / 2, ty + Math.sin(t * 10) * 3, 40, '#fff');
  else if (mood === 'joy' && mt > 0)
    bgTxt(c, 'Ouaaais !', BW / 2, ty - Math.abs(Math.sin(t * 8)) * 8, 52, '#ffd76e');
  else if (mood === 'sad' && mt > 0) bgTxt(c, 'Ooooh…', BW / 2, ty, 46, '#c8d8f0');
}
function cuDraw(c, S, t) {
  c.drawImage(bgCache('curling2', BW, BH, cuBG), 0, 0, BW, BH);
  cuCrowd(c, S, t);
  const P = S.peng || { y: CU.hy, t: 0 },
    py = P.y,
    wd = Math.sin((P.t || t) * 8) * 0.12;
  c.save();
  c.translate(CU.px, py);
  c.rotate(wd);
  c.fillStyle = 'rgba(20,40,80,.25)';
  c.beginPath();
  c.ellipse(4, 44, 34, 9, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#1a1a2a';
  c.beginPath();
  c.ellipse(0, 0, 36, 46, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(3, 8, 22, 34, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#1a1a2a';
  c.beginPath();
  c.ellipse(-34, 4, 9, 22, 0.5 + Math.sin(t * 8) * 0.3, 0, TAU);
  c.ellipse(34, 4, 9, 22, -0.5 - Math.sin(t * 8) * 0.3, 0, TAU);
  c.fill();
  c.fillStyle = '#ffb020';
  c.beginPath();
  c.moveTo(-6, -22);
  c.lineTo(14, -16);
  c.lineTo(-6, -10);
  c.fill();
  c.beginPath();
  c.ellipse(-12, 46, 12, 5, 0, 0, TAU);
  c.ellipse(14, 46, 12, 5, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(-4, -28, 7, 0, TAU);
  c.fill();
  c.fillStyle = '#000';
  c.beginPath();
  c.arc(-2, -28, 3.5, 0, TAU);
  c.fill();
  // a pirate eye patch on its other eye, and its strap
  c.strokeStyle = '#c9a26a';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(-32, -38);
  c.quadraticCurveTo(2, -50, 30, -20);
  c.stroke();
  c.fillStyle = '#111';
  c.strokeStyle = '#c9a26a';
  c.lineWidth = 2;
  c.beginPath();
  c.ellipse(13, -30, 9, 8, 0.3, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = '#f4f0e0';
  c.beginPath();
  c.arc(13, -31, 2.6, 0, TAU);
  c.fill();
  c.fillRect(11.4, -29.5, 3.2, 2.4); // a tiny skull on it
  c.restore();
  for (const s of S.stones || []) {
    if (s.tr) {
      c.strokeStyle = 'rgba(150,200,240,.35)';
      c.lineWidth = 10;
      c.lineCap = 'round';
      c.beginPath();
      s.tr.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      c.lineCap = 'butt';
    }
    cuStone(c, s.x, s.y, s.spin, '#ffd76e');
  }
  const cur = S.cur,
    sweep = cur && (BG_.down || S.keyDown);
  if (cur) {
    cuYeti(c, cur.x + 90, cur.y - 92, t, sweep, 0.95);
    const sw = sweep ? Math.sin(t * 30) * 16 : 0;
    c.strokeStyle = '#8a5a2a';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(cur.x + 70, cur.y - 70);
    c.lineTo(cur.x + 52 + sw, cur.y + 8);
    c.stroke();
    c.lineCap = 'butt';
    c.fillStyle = '#d0302a';
    bgRR(c, cur.x + 38 + sw, cur.y - 2, 30, 26, 6);
    c.fill();
    if (sweep && S.st === 'play' && Math.random() < 0.7)
      S.fx.push({
        x: cur.x + 54 + sw,
        y: cur.y + 22,
        vx: rnd(-80, 80),
        vy: rnd(-60, 20),
        l: 0.4,
        ml: 0.4,
        c: '#ffffff',
        s: rnd(2, 4),
      });
  } else cuYeti(c, CU.sx - 120, CU.sy - 10, t, false, 1.05);
  bgFxDraw(c, S);
  if (S.pre) return;
  if (S.ph === 'aim' || S.ph === 'charge') {
    c.save();
    c.translate(CU.sx, CU.sy);
    c.rotate(S.ang);
    const ag = c.createLinearGradient(0, 0, 560, 0);
    ag.addColorStop(0, 'rgba(255,215,110,.9)');
    ag.addColorStop(1, 'rgba(255,215,110,0)');
    c.strokeStyle = ag;
    c.lineWidth = 6;
    c.setLineDash([18, 12]);
    c.lineDashOffset = -t * 60;
    c.beginPath();
    c.moveTo(CU.r + 6, 0);
    c.lineTo(560, 0);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = 'rgba(255,215,110,.9)';
    c.beginPath();
    c.moveTo(560, 0);
    c.lineTo(536, -14);
    c.lineTo(536, 14);
    c.fill();
    c.restore();
    cuStone(c, CU.sx, CU.sy, 0, '#ffd76e');
    // the power gauge, with the sweet spot that reaches the target without sweeping
    const gx = 70,
      gy = CU.y0 + 40,
      gh = CU.y1 - CU.y0 - 80,
      k = S.ph === 'charge' ? S.pow : 0;
    bgPill(c, gx - 10, gy - 14, 56, gh + 28);
    const pg = c.createLinearGradient(0, gy + gh, 0, gy);
    pg.addColorStop(0, '#7dff6a');
    pg.addColorStop(0.6, '#ffd76e');
    pg.addColorStop(1, '#ff4a4a');
    c.fillStyle = pg;
    bgRR(c, gx + 2, gy + gh - gh * k, 32, gh * k, 8);
    c.fill();
    const lo = cuPowAt(CU.hx - CU.rings[2][0]),
      hi = cuPowAt(CU.hx + CU.rings[2][0]),
      mid = cuPowAt(CU.hx);
    c.fillStyle = 'rgba(125,255,106,.3)';
    c.fillRect(gx - 6, gy + gh - gh * hi, 48, gh * (hi - lo));
    c.strokeStyle = '#7dff6a';
    c.lineWidth = 4;
    c.strokeRect(gx - 6, gy + gh - gh * hi, 48, gh * (hi - lo));
    c.strokeStyle = '#fff';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(gx - 8, gy + gh - gh * mid);
    c.lineTo(gx + 44, gy + gh - gh * mid);
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.moveTo(gx - 10, gy + gh - gh * mid);
    c.lineTo(gx - 22, gy + gh - gh * mid - 8);
    c.lineTo(gx - 22, gy + gh - gh * mid + 8);
    c.fill(); // the centre of the target
  }
  bgPill(c, 24, 18, 330, 60);
  bgTxt(c, 'Pierres :', 50, 58, 26, '#fff', 'left');
  for (let i = 0; i < 6; i++) {
    c.globalAlpha = i < S.left ? 1 : 0.25;
    c.fillStyle = '#c8c8d4';
    c.beginPath();
    c.arc(185 + i * 27, 48, 10, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd76e';
    c.fillRect(180 + i * 27, 45, 10, 5);
  }
  c.globalAlpha = 1;
  const sc = cuScore(S);
  bgPill(c, BW - 90, 18, 300, 60, 'right');
  bgTxt(
    c,
    '🎯 ' + sc + ' / ' + CU.goal + ' points',
    BW - 240,
    58,
    28,
    sc >= CU.goal ? '#7dff6a' : '#ffd76e'
  );
  const hint =
    S.ph === 'aim'
      ? GPAD.on
        ? 'Vise avec le stick gauche, puis garde Ⓐ pour la force'
        : 'Vise, puis garde appuyé pour choisir la force'
      : S.ph === 'charge'
        ? 'Relâche au bon moment !'
        : sweep
          ? '🧹 Le Yéti balaie !'
          : 'Garde ' +
            (GPAD.on ? 'Ⓐ' : 'appuyé (ou Espace)') +
            ' pour balayer : la pierre glisse plus loin';
  bgPill(c, BW / 2, CU.y1 + 46, 760, 54, 'center');
  bgTxt(c, hint, BW / 2, CU.y1 + 82, 26, '#fff');
  if (S.msgT > 0) bgTxt(c, S.msg, BW / 2, CU.y0 + 90, 48, '#ff8a8a');
}

/* Simon des volcans */
function siBG(c, W, H) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#12040e');
  sky.addColorStop(0.5, '#4a0e12');
  sky.addColorStop(0.85, '#b2361a');
  sky.addColorStop(1, '#e0601e');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const R = mapRng(9);
  for (let i = 0; i < 60; i++) {
    c.fillStyle = `rgba(255,${(140 + R() * 80) | 0},60,${0.2 + R() * 0.4})`;
    c.beginPath();
    c.arc(R() * W, R() * 400, 1 + R() * 2, 0, TAU);
    c.fill();
  }
  // a giant volcano far away, its top glowing
  c.fillStyle = '#2a0a0c';
  c.beginPath();
  c.moveTo(200, 620);
  c.lineTo(650, 230);
  c.lineTo(950, 230);
  c.lineTo(1400, 620);
  c.fill();
  const gl = c.createRadialGradient(800, 230, 5, 800, 230, 260);
  gl.addColorStop(0, 'rgba(255,140,40,.8)');
  gl.addColorStop(1, 'rgba(255,60,0,0)');
  c.fillStyle = gl;
  c.beginPath();
  c.arc(800, 230, 260, 0, TAU);
  c.fill();
  c.strokeStyle = 'rgba(255,120,30,.7)';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(760, 232);
  c.quadraticCurveTo(720, 380, 640, 520);
  c.stroke();
  c.beginPath();
  c.moveTo(850, 232);
  c.quadraticCurveTo(900, 360, 980, 500);
  c.stroke();
  for (let i = 0; i < 7; i++) {
    c.fillStyle = `rgba(40,25,30,${0.35 + R() * 0.2})`;
    c.beginPath();
    c.ellipse(700 + i * 40 + R() * 40, 180 - i * 30, 90 + i * 20, 40 + i * 6, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#1a0608';
  c.beginPath();
  c.moveTo(0, 700);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, 640 + R() * 60);
  c.lineTo(W, 900);
  c.lineTo(0, 900);
  c.fill();
}
function siDraw(c, S, t) {
  c.drawImage(bgCache('simon', BW, BH, siBG), 0, 0, BW, BH);
  // the lava sea at the bottom
  const lg = c.createLinearGradient(0, 840, 0, BH);
  lg.addColorStop(0, '#ffb030');
  lg.addColorStop(1, '#c2300a');
  c.fillStyle = lg;
  c.beginPath();
  c.moveTo(0, 850);
  for (let x = 0; x <= BW; x += 40) c.lineTo(x, 846 + Math.sin(x / 70 + t * 2) * 6);
  c.lineTo(BW, BH);
  c.lineTo(0, BH);
  c.fill();
  c.fillStyle = 'rgba(255,240,180,.6)';
  for (let i = 0; i < 8; i++) {
    const x = ((i * 213 + t * 40) % (BW + 100)) - 50;
    c.beginPath();
    c.ellipse(x, 868 + (i % 3) * 10, 30, 4, 0, 0, TAU);
    c.fill();
  }
  const V = S.v || SI_X.map((x, i) => ({ x, slot: i, glow: 0 }));
  V.forEach((v, i) => {
    const x = v.x,
      y = 830 - (v.lift || 0),
      gl = v.glow > 0 ? v.glow / 0.5 : 0,
      col = SI_COL[i],
      wob = gl ? Math.sin(t * 40) * 3 * gl : 0;
    c.save();
    c.translate(x + wob, y);
    // its own colour always glows a little at the crater; much more when it sings
    c.save();
    c.globalCompositeOperation = 'lighter';
    const hg = c.createRadialGradient(0, -300, 4, 0, -300, 120 + 160 * gl);
    hg.addColorStop(0, col + (gl ? 'ff' : '66'));
    hg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = hg;
    c.beginPath();
    c.arc(0, -300, 120 + 160 * gl, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = '#2a120c';
    c.beginPath();
    c.ellipse(0, 6, 150, 22, 0, 0, TAU);
    c.fill();
    const rg = c.createLinearGradient(-140, 0, 140, 0);
    rg.addColorStop(0, '#2a1410');
    rg.addColorStop(0.45, '#6a3424');
    rg.addColorStop(1, '#3a1a12');
    c.fillStyle = rg;
    c.strokeStyle = '#140604';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-140, 0);
    c.quadraticCurveTo(-90, -150, -46, -296);
    c.quadraticCurveTo(0, -310, 46, -296);
    c.quadraticCurveTo(90, -150, 140, 0);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.25)';
    c.lineWidth = 3;
    for (const yy of [-90, -170, -240]) {
      c.beginPath();
      c.moveTo(-120 + (yy + 90) * -0.28, yy);
      c.quadraticCurveTo(0, yy + 14, 120 - (yy + 90) * -0.28, yy);
      c.stroke();
    }
    // lava rivers of its colour
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(0, -298, 46, 13, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#fff6';
    c.beginPath();
    c.ellipse(-10, -300, 20, 4, 0, 0, TAU);
    c.fill();
    c.fillStyle = col;
    for (const [dx, len, w] of [
      [-34, 90, 12],
      [26, 130, 14],
      [4, 60, 10],
    ]) {
      c.beginPath();
      c.moveTo(dx - w, -292);
      c.quadraticCurveTo(dx - w * 0.6 + (dx < 0 ? -10 : 10), -292 + len * 0.6, dx, -292 + len);
      c.quadraticCurveTo(dx + w * 0.6, -292 + len * 0.5, dx + w, -292);
      c.fill();
    }
    // the face
    for (const ex of [-30, 30]) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(ex, -150, 17, 21, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#1a0a08';
      c.beginPath();
      c.arc(ex + (gl ? 0 : Math.sin(t + i) * 3), -146, 9, 0, TAU);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(ex + 3, -151, 3, 0, TAU);
      c.fill();
    }
    c.strokeStyle = '#140604';
    c.lineWidth = 5;
    c.lineCap = 'round';
    for (const ex of [-30, 30]) {
      c.beginPath();
      c.moveTo(ex - 14, -180 - gl * 6);
      c.lineTo(ex + 14, -176 - (ex < 0 ? gl * 2 : gl * 8));
      c.stroke();
    }
    c.lineCap = 'butt';
    c.fillStyle = 'rgba(255,90,90,.35)';
    for (const ex of [-52, 52]) {
      c.beginPath();
      c.ellipse(ex, -118, 12, 7, 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#1a0406';
    c.beginPath();
    if (gl) c.ellipse(0, -104, 20, 8 + 22 * gl, 0, 0, TAU);
    else c.ellipse(0, -108, 16, 5, 0, 0, TAU);
    c.fill();
    if (gl) {
      c.fillStyle = '#ff6a7a';
      c.beginPath();
      c.ellipse(0, -96 + 10 * gl, 12, 6, 0, 0, TAU);
      c.fill();
    }
    // its number on a stone tablet
    c.fillStyle = '#3a2a24';
    c.strokeStyle = col;
    c.lineWidth = 4;
    bgRR(c, -30, 18, 60, 48, 10);
    c.fill();
    c.stroke();
    bgTxt(c, String(v.slot + 1), 0, 56, 32, col);
    c.restore();
    if (gl > 0.9 && S.st === 'play' && Math.random() < 0.6)
      S.fx &&
        S.fx.push({
          x: x + rnd(-30, 30),
          y: y - 300,
          vx: rnd(-60, 60),
          vy: rnd(-160, -80),
          l: 1.2,
          ml: 1.2,
          c: 'rgba(80,60,60,.5)',
          s: rnd(10, 18),
          g: -20,
        });
  });
  // with a gamepad: an arrow over the chosen volcano, and its tablet lit up
  const gv = GPAD.on && !S.pre && S.gp != null && S.v && S.v.find(v => v.slot === S.gp);
  if (gv) {
    const y = 455 + Math.sin(t * 6) * 8;
    c.save();
    c.globalAlpha = S.ph === 'input' ? 1 : 0.45;
    c.fillStyle = '#ffd76e';
    c.strokeStyle = '#2a1206';
    c.lineWidth = 6;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(gv.x - 34, y - 44);
    c.lineTo(gv.x + 34, y - 44);
    c.lineTo(gv.x, y);
    c.closePath();
    c.stroke();
    c.fill();
    c.strokeStyle = '#ffd76e';
    bgRR(c, gv.x - 37, 841, 74, 55, 14);
    c.stroke();
    c.restore();
  }
  for (const p of S.fx || []) {
    c.globalAlpha = clamp(p.l * 1.5, 0, 1);
    c.fillStyle = p.c;
    c.beginPath();
    c.arc(p.x, p.y, p.s, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  if (S.pre) return;
  bgPill(c, 24, 18, 170, 56);
  for (let i = 0; i < 3; i++) bgHeart(c, 66 + i * 46, 50, 1.6, i < S.lives);
  const w = 120 + S.len * 40;
  bgPill(c, BW / 2, 14, Math.max(w, 420), 96, 'center');
  bgTxt(c, 'Mélodie de ' + S.len + ' notes · objectif 9', BW / 2, 50, 28, '#ffd76e');
  for (let i = 0; i < S.len; i++) {
    const on = (S.ph === 'input' && i < S.idx) || (S.ph === 'show' && i < S.k);
    const x = BW / 2 - (S.len - 1) * 20 + i * 40;
    c.fillStyle = on ? (S.ph === 'input' ? '#7dff6a' : SI_COL[S.seq[i]]) : 'rgba(255,255,255,.2)';
    c.beginPath();
    c.moveTo(x, 66);
    c.lineTo(x + 11, 80);
    c.lineTo(x, 94);
    c.lineTo(x - 11, 80);
    c.fill();
  }
  const hint =
    S.ph === 'show'
      ? '👂 Écoute bien…'
      : S.ph === 'swap'
        ? '👀 Ils changent de place ! Suis-les des yeux…'
        : S.ph === 'input'
          ? GPAD.on
            ? '🎶 À toi ! ◀ ▶ choisir · Ⓐ faire chanter'
            : '🎶 À toi ! Clique les volcans (ou touches 1 à 5)'
          : '';
  if (hint) {
    bgPill(c, BW / 2, 126, 700, 54, 'center');
    bgTxt(c, hint, BW / 2, 162, 28, '#fff');
  }
  if (S.msgT > 0) bgTxt(c, S.msg, BW / 2, 270, 52, '#fff3b0');
}

/* Billard cosmique */
function biBG(c, W, H) {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#05020e');
  g.addColorStop(1, '#0c0420');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const R = mapRng(21);
  for (const [x, y, r, col] of [
    [1200, 220, 520, 'rgba(176,77,255,.22)'],
    [400, 700, 460, 'rgba(60,140,255,.18)'],
    [900, 600, 380, 'rgba(255,90,180,.14)'],
    [1450, 760, 300, 'rgba(90,255,200,.1)'],
  ]) {
    const n = c.createRadialGradient(x, y, 10, x, y, r);
    n.addColorStop(0, col);
    n.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = n;
    c.fillRect(0, 0, W, H);
  }
  for (let i = 0; i < 420; i++) {
    const s = R();
    c.fillStyle = `rgba(255,255,255,${0.15 + s * 0.6})`;
    c.fillRect(R() * W, R() * H, s > 0.9 ? 2.5 : 1.5, s > 0.9 ? 2.5 : 1.5);
  }
  // a far spiral galaxy
  c.save();
  c.translate(1380, 130);
  c.rotate(-0.4);
  c.scale(1, 0.45);
  for (let i = 0; i < 300; i++) {
    const a = i * 0.12,
      r = 4 + i * 0.35;
    c.fillStyle = `rgba(220,200,255,${0.5 - i / 700})`;
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.6, 0, TAU);
    c.arc(-Math.cos(a) * r, -Math.sin(a) * r, 1.6, 0, TAU);
    c.fill();
  }
  c.restore();
}
// Billard cosmique (5.0.0 art): the planet ring goes behind and in front of the planet
function biPlanet(c, p, t, i) {
  c.save();
  c.translate(p.x, p.y);
  const at = c.createRadialGradient(0, 0, p.r * 0.9, 0, 0, p.r * 1.5);
  at.addColorStop(0, p.col + '88');
  at.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = at;
  c.beginPath();
  c.arc(0, 0, p.r * 1.5, 0, TAU);
  c.fill();
  c.strokeStyle = 'rgba(255,255,255,.1)';
  c.lineWidth = 2;
  c.setLineDash([6, 10]);
  c.lineDashOffset = t * 20;
  for (const k of [1.9, 2.7]) {
    c.beginPath();
    c.arc(0, 0, p.r * k, 0, TAU);
    c.stroke();
  }
  c.setLineDash([]);
  const ring = (a0, a1) => {
    c.save();
    c.rotate(-0.3);
    for (const [rx, ry, lw, col] of [
      [1.75, 0.4, 11, 'rgba(120,100,70,.55)'],
      [1.75, 0.4, 7, '#e0d0a0'],
      [1.5, 0.33, 3, 'rgba(255,248,220,.75)'],
    ]) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.ellipse(0, 0, p.r * rx, p.r * ry, 0, a0, a1);
      c.stroke();
    }
    c.restore();
  };
  if (i === 0) ring(Math.PI, TAU); // back half, behind the planet
  c.save();
  c.beginPath();
  c.arc(0, 0, p.r, 0, TAU);
  c.clip();
  const g = c.createRadialGradient(-p.r * 0.35, -p.r * 0.35, 4, 0, 0, p.r * 1.1);
  g.addColorStop(0, shade(p.col, 0.5));
  g.addColorStop(0.5, p.col);
  g.addColorStop(1, shade(p.col, -0.6));
  c.fillStyle = g;
  c.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
  c.fillStyle = 'rgba(255,255,255,.16)';
  for (let k = -2; k <= 2; k++) {
    c.beginPath();
    c.ellipse(0, k * p.r * 0.38 + Math.sin(t * 0.5 + k) * 3, p.r * 1.2, p.r * 0.1, 0.15, 0, TAU);
    c.fill();
  }
  // terminator: night side
  const sh = c.createLinearGradient(-p.r, -p.r, p.r, p.r);
  sh.addColorStop(0.45, 'rgba(10,0,30,0)');
  sh.addColorStop(1, 'rgba(10,0,30,.55)');
  c.fillStyle = sh;
  c.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
  c.restore();
  c.strokeStyle = 'rgba(26,16,48,.9)';
  c.lineWidth = 3;
  c.beginPath();
  c.arc(0, 0, p.r, 0, TAU);
  c.stroke();
  if (i === 0) ring(0, Math.PI); // front half, over the planet
  c.restore();
}

// the launcher: an outlined asteroid with craters, a tiny Titi (or the bonus-robe wizard) and a wooden slingshot
function biLauncher(c, L, t) {
  const OL = '#1a1030';
  c.save();
  c.translate(L.x - 30, L.y + 80);
  c.lineJoin = 'round';
  const pts = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU,
      r = i % 3 ? 100 : 88;
    pts.push([Math.cos(a) * r, Math.sin(a) * r * 0.45]);
  }
  const rock = () => {
    c.beginPath();
    for (let i = 0; i <= 14; i++) {
      const p = pts[i % 14],
        q = pts[(i + 1) % 14],
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      i ? c.quadraticCurveTo(p[0], p[1], m[0], m[1]) : c.moveTo(m[0], m[1]);
    }
    c.closePath();
  };
  // underside (thickness) then the top face
  c.save();
  c.translate(0, 16);
  rock();
  c.fillStyle = '#3a3050';
  c.fill();
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.stroke();
  c.restore();
  rock();
  const ag = c.createLinearGradient(0, -45, 0, 45);
  ag.addColorStop(0, '#9a90b4');
  ag.addColorStop(1, '#6a6080');
  c.fillStyle = ag;
  c.fill();
  c.strokeStyle = OL;
  c.lineWidth = 4;
  c.stroke();
  for (const [x, y, r] of [
    [-48, 6, 13],
    [24, 16, 9],
    [58, -8, 7],
    [-10, -22, 6],
  ]) {
    c.fillStyle = '#4a4060';
    c.beginPath();
    c.ellipse(x, y, r, r * 0.5, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#b8b0cc';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.5, 0, 0.2, Math.PI - 0.2);
    c.stroke();
  }
  c.restore();
  if (typeof wSkin === 'function' && wSkin(WZ[0])) bgWiz(c, L.x - 78, L.y + 64, 0.86, t);
  else {
    // no bonus robe: a tiny Titi (face, beard, arm and wand) instead of the plain cone
    c.save();
    c.translate(L.x - 82, L.y + 66);
    c.scale(2.1, 2.1);
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.ellipse(0, 2, 17, 4, 0, 0, TAU);
    c.fill();
    const rob = robeCol(WZ[0]);
    tinyTiti(c, t, rob, shade(rob, -0.35), false, 0, Math.sin(t * 2) * 1.2, '#c39bff');
    c.restore();
  }
  // slingshot: outlined wooden fork with a red grip
  const fork = () => {
    c.beginPath();
    c.moveTo(L.x, L.y + 72);
    c.lineTo(L.x, L.y + 26);
    c.quadraticCurveTo(L.x - 16, L.y + 18, L.x - 18, L.y - 6);
    c.moveTo(L.x, L.y + 26);
    c.quadraticCurveTo(L.x + 16, L.y + 18, L.x + 18, L.y - 6);
  };
  c.lineCap = 'round';
  c.lineJoin = 'round';
  fork();
  c.strokeStyle = OL;
  c.lineWidth = 14;
  c.stroke();
  fork();
  c.strokeStyle = '#8a5a2a';
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = '#b8844a';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(L.x - 2, L.y + 70);
  c.lineTo(L.x - 2, L.y + 30);
  c.stroke();
  c.fillStyle = '#e05a5a';
  c.strokeStyle = OL;
  c.lineWidth = 2.5;
  c.beginPath();
  c.roundRect(L.x - 7, L.y + 40, 14, 18, 3);
  c.fill();
  c.stroke();
  c.strokeStyle = '#a83a3a';
  c.lineWidth = 1.5;
  c.beginPath();
  for (const y of [46, 52]) {
    c.moveTo(L.x - 6, L.y + y);
    c.lineTo(L.x + 6, L.y + y + 2);
  }
  c.stroke();
  for (const k of [-1, 1]) {
    c.fillStyle = '#8a5a2a';
    c.strokeStyle = OL;
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(L.x + k * 18, L.y - 6, 5, 0, TAU);
    c.fill();
    c.stroke();
  }
  c.lineCap = 'butt';
}
function tinyStar(c, x, y, r) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  c.closePath();
  c.fill();
}
// a tiny Titi (map wizard / billiard): feet at (0,0), ~70 units tall, facing +x
function tinyTiti(c, t, rob, dark, walking, walk, bob, orb) {
  const OL = '#1a1030';
  c.save();
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.translate(0, -bob);
  // little feet peeking under the hem while walking
  if (walking) {
    const s = Math.sin(walk) * 4;
    c.fillStyle = '#3a2418';
    c.strokeStyle = OL;
    c.lineWidth = 1.5;
    for (const [fx, fy] of [
      [-5 + s, 3],
      [5 - s, 3],
    ]) {
      c.beginPath();
      c.ellipse(fx, fy, 4.5, 2.6, 0, 0, TAU);
      c.fill();
      c.stroke();
    }
  }
  const sw = walking ? Math.sin(walk) * 1.5 : 0;
  // back cape
  c.fillStyle = dark;
  c.strokeStyle = OL;
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(-6, -27);
  c.quadraticCurveTo(-16, -10, -18 + sw, 2);
  c.lineTo(-6, 2);
  c.closePath();
  c.fill();
  c.stroke();
  // robe (bell)
  c.fillStyle = rob;
  c.beginPath();
  c.moveTo(-6, -28);
  c.lineTo(6, -28);
  c.quadraticCurveTo(10, -12, 15 - sw, 2);
  c.quadraticCurveTo(0, 5, -14 + sw, 2);
  c.quadraticCurveTo(-9, -12, -6, -28);
  c.closePath();
  c.fill();
  c.stroke();
  // belt + stars
  c.fillStyle = '#ffd76e';
  c.fillRect(-9, -13, 18, 2.6);
  c.fillStyle = '#ffd76e';
  tinyStar(c, -4, -5, 2.6);
  tinyStar(c, 7, -2, 2.2);
  tinyStar(c, 3, -20, 2);
  // head
  c.fillStyle = '#ffdcb8';
  c.beginPath();
  c.arc(1, -33, 7.5, 0, TAU);
  c.fill();
  c.stroke();
  // eye + rosy cheek + nose
  c.fillStyle = '#1a1030';
  c.beginPath();
  c.ellipse(4.2, -33.2, 1.4, 1.9, 0, 0, TAU);
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(4.6, -33.9, 0.55, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(255,120,120,.45)';
  c.beginPath();
  c.arc(6.2, -30.2, 1.6, 0, TAU);
  c.fill();
  // beard
  c.fillStyle = '#f4f4f8';
  c.beginPath();
  c.moveTo(-5, -30);
  c.quadraticCurveTo(-3, -16, 3, -12);
  c.quadraticCurveTo(6, -20, 8.5, -28.5);
  c.quadraticCurveTo(2, -26, -5, -30);
  c.fill();
  c.lineWidth = 1.6;
  c.stroke();
  c.fillStyle = '#ff9a9a';
  c.beginPath();
  c.arc(8.6, -30.6, 1.9, 0, TAU);
  c.fill();
  c.lineWidth = 1.2;
  c.stroke();
  // arm + wand
  c.lineWidth = 2.2;
  c.fillStyle = rob;
  c.beginPath();
  c.moveTo(3, -25);
  c.quadraticCurveTo(10, -24, 15, -21);
  c.lineTo(14, -16.5);
  c.quadraticCurveTo(8, -18, 3, -19);
  c.closePath();
  c.fill();
  c.stroke();
  c.strokeStyle = '#6a3a1a';
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(15, -19);
  c.lineTo(24, -30);
  c.stroke();
  c.fillStyle = '#ffdcb8';
  c.strokeStyle = OL;
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(15.5, -19, 2.6, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = orb;
  c.beginPath();
  c.arc(24, -31, 2.8 + Math.sin(t * 5) * 0.8, 0, TAU);
  c.fill();
  c.stroke();
  // hat: wide brim + bent cone
  const sway = Math.sin(t * 3) * 0.12 + (walking ? Math.sin(walk) * 0.08 : 0);
  c.save();
  c.translate(0, -39);
  c.fillStyle = rob;
  c.strokeStyle = OL;
  c.lineWidth = 2.2;
  c.beginPath();
  c.ellipse(1, 1, 14, 3.6, 0, 0, TAU);
  c.fill();
  c.stroke();
  c.rotate(-sway);
  c.beginPath();
  c.moveTo(-8, 0);
  c.quadraticCurveTo(-4, -14, -2, -26);
  c.quadraticCurveTo(2, -31, -6, -33);
  c.quadraticCurveTo(4, -32, 4, -24);
  c.quadraticCurveTo(7, -12, 10, 0);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffd76e';
  tinyStar(c, 2, -11, 2.8);
  c.restore();
  c.restore();
}
// the black hole (5.1.1): a tilted disc of burning gas, brighter on the side that comes towards you; its light is bent
// above and below the black ball, a thin ring of light holds on around it, and dust spirals in
function biHole(c, H, t) {
  const r = H.r * 1.12,
    TILT = -0.32,
    SQ = 0.27;
  c.save();
  c.translate(H.x, H.y);
  const halo = c.createRadialGradient(0, 0, r, 0, 0, r * 6);
  halo.addColorStop(0, 'rgba(255,150,70,.42)');
  halo.addColorStop(0.3, 'rgba(190,70,255,.26)');
  halo.addColorStop(1, 'rgba(60,20,140,0)');
  c.fillStyle = halo;
  c.beginPath();
  c.arc(0, 0, r * 6, 0, TAU);
  c.fill();
  c.rotate(TILT);
  c.lineCap = 'round';
  // one half of the disc: rings from white-hot to violet, then streaks turning faster near the middle
  const half = front => {
    const a0 = front ? 0 : Math.PI,
      a1 = a0 + Math.PI;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'butt';
    for (let i = 0; i < 13; i++) {
      const f = i / 12,
        R = r * (1.5 + f * 2.5),
        g = c.createLinearGradient(-R, 0, R, 0),
        col =
          f < 0.25 ? '255,236,196' : f < 0.5 ? '255,176,84' : f < 0.75 ? '255,96,96' : '176,77,255',
        al = (1 - f * 0.72) * 0.55;
      g.addColorStop(0, 'rgba(' + col + ',' + al + ')');
      g.addColorStop(0.55, 'rgba(' + col + ',' + al * 0.55 + ')');
      g.addColorStop(1, 'rgba(' + col + ',' + al * 0.28 + ')');
      c.strokeStyle = g;
      c.lineWidth = r * 0.2;
      c.beginPath();
      c.ellipse(0, 0, R, R * SQ, 0, a0, a1);
      c.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const R = r * (1.5 + ((i * 0.618) % 1) * 2.4),
        w = 3.4 / Math.pow(R / r, 1.5),
        a = (((i * 2.4 - t * w * 1.5) % TAU) + TAU) % TAU,
        b = a + 0.5;
      // (only the part of the streak that is on this half)
      for (const o of [0, -TAU]) {
        const s = Math.max(a + o, a0),
          e = Math.min(b + o, a1);
        if (e <= s) continue;
        c.strokeStyle =
          'rgba(255,' +
          (244 - i * 3) +
          ',' +
          (220 - i * 4) +
          ',' +
          (0.35 + (0.35 * (1 - Math.cos(s))) / 2) +
          ')';
        c.lineWidth = 1.6;
        c.beginPath();
        c.ellipse(0, 0, R, R * SQ, 0, s, e);
        c.stroke();
      }
    }
    c.restore();
  };
  half(false);
  // the light of the far side of the disc, bent over the top and under the bottom
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [R, w, col] of [
    [1.62, 0.5, 'rgba(255,120,80,.28)'],
    [1.42, 0.34, 'rgba(255,180,96,.5)'],
    [1.24, 0.16, 'rgba(255,240,206,.75)'],
  ]) {
    c.strokeStyle = col;
    c.lineWidth = r * w;
    c.beginPath();
    c.arc(0, 0, r * R, Math.PI * 1.02, Math.PI * 1.98);
    c.stroke();
    c.lineWidth = r * w * 0.5;
    c.beginPath();
    c.arc(0, 0, r * (R * 0.55 + 0.5), 0.12, Math.PI - 0.12);
    c.stroke();
  }
  c.restore();
  c.fillStyle = '#000';
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fill();
  c.strokeStyle = 'rgba(255,246,224,' + (0.8 + 0.15 * Math.sin(t * 3)) + ')';
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(0, 0, r * 1.05, 0, TAU);
  c.stroke();
  half(true);
  // dust falling in
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const k = (t * 0.22 + i / 16) % 1,
      R = r * (5.6 - 3.2 * k),
      a = i * 2.4 - k * k * 9 - t * 0.2,
      s = 1 + 2 * (1 - k);
    c.fillStyle =
      'rgba(' + (i % 3 ? '255,206,150' : '214,160,255') + ',' + Math.sin(k * Math.PI) * 0.85 + ')';
    c.beginPath();
    c.arc(Math.cos(a) * R, Math.sin(a) * R * (SQ + 0.25 * (1 - k)), s, 0, TAU);
    c.fill();
  }
  c.restore();
}
function biDraw(c, S, t) {
  c.drawImage(bgCache('billard', BW, BH, biBG), 0, 0, BW, BH);
  const st = S.st0 || BI_STAGES[0];
  st.p.forEach((p, i) => biPlanet(c, p, t, i));
  if (st.moon) {
    const P = st.p[0],
      a = (S.gt || t) * st.moon.w,
      mx = P.x + Math.cos(a) * st.moon.R,
      my = P.y + Math.sin(a) * st.moon.R;
    c.strokeStyle = 'rgba(255,255,255,.12)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(P.x, P.y, st.moon.R, 0, TAU);
    c.stroke();
    const mg = c.createRadialGradient(mx - 6, my - 6, 2, mx, my, st.moon.r);
    mg.addColorStop(0, '#fffaf0');
    mg.addColorStop(1, '#8a8478');
    c.fillStyle = mg;
    c.beginPath();
    c.arc(mx, my, st.moon.r, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,.2)';
    c.beginPath();
    c.arc(mx + 5, my + 3, 4, 0, TAU);
    c.fill();
  }
  if (st.hole) biHole(c, st.hole, t);
  for (const s of S.stars || st.s.map(([x, y]) => ({ x, y }))) {
    if (s.got) continue;
    const p = 1 + 0.12 * Math.sin(t * 4 + s.x);
    c.save();
    c.translate(s.x, s.y);
    c.globalCompositeOperation = 'lighter';
    const sg = c.createRadialGradient(0, 0, 2, 0, 0, 46 * p);
    sg.addColorStop(0, 'rgba(255,230,140,.8)');
    sg.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = sg;
    c.beginPath();
    c.arc(0, 0, 46 * p, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.rotate(t * 0.8);
    c.fillStyle = '#ffe28a';
    c.strokeStyle = '#b07a10';
    c.lineWidth = 2;
    starPath(c, 24 * p, 10 * p, 5);
    c.fill();
    c.stroke();
    c.restore();
  }
  // the launcher: the wizard on an asteroid, and a slingshot (biLauncher)
  const L = BI_L;
  biLauncher(c, L, t);
  const aiming = S.aim && !S.com,
    dx = aiming ? S.aim.x0 - S.aim.x : 0,
    dy = aiming ? S.aim.y0 - S.aim.y : 0,
    AL = Math.hypot(dx, dy),
    pull = aiming && AL >= 14 ? Math.min(60, AL * 0.25) : 0,
    bx = L.x - (pull ? (dx / AL) * pull : 0),
    by = L.y - (pull ? (dy / AL) * pull : 0);
  c.strokeStyle = '#c84a3a';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(L.x - 18, L.y - 6);
  c.lineTo(bx, by);
  c.lineTo(L.x + 18, L.y - 6);
  c.stroke();
  if (!S.com) {
    c.fillStyle = '#e8fbff';
    c.shadowColor = '#9fe3ff';
    c.shadowBlur = 16;
    c.beginPath();
    c.arc(bx, by, 11, 0, TAU);
    c.fill();
    c.shadowBlur = 0;
  }
  if (S.pre) return;
  if (aiming && AL >= 14) {
    const v = 250 + Math.min(1, AL / 260) * 650;
    let x = L.x,
      y = L.y,
      vx = (dx / AL) * v,
      vy = (dy / AL) * v;
    for (let i = 0, on = true; i < 64 && on; i++) {
      const h = 0.012;
      for (let k = 0; k < 2 && on; k++) {
        const [ax, ay, hit] = biGrav(st, x, y, S.gt + (i * 2 + k) * h);
        if (hit) {
          on = false;
          break;
        }
        vx += ax * h;
        vy += ay * h;
        x += vx * h;
        y += vy * h;
      }
      if (on && i % 3 === 0) {
        c.fillStyle = `rgba(159,227,255,${0.95 - i / 80})`;
        c.beginPath();
        c.arc(x, y, 5 - i / 18, 0, TAU);
        c.fill();
      }
    } // (1.5 s ahead: how the planets bend the way)
    const pw = Math.min(1, AL / 260);
    bgPill(c, L.x + 40, L.y - 70, 150, 36);
    c.fillStyle = pw > 0.85 ? '#ff7a5a' : '#9fe3ff';
    bgRR(c, L.x + 50, L.y - 60, 130 * pw, 16, 8);
    c.fill();
  }
  if (S.trail.length > 1) {
    for (let i = 1; i < S.trail.length; i++) {
      const f = i / S.trail.length;
      c.strokeStyle = `rgba(159,227,255,${f * 0.8})`;
      c.lineWidth = 2 + f * 12;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(S.trail[i - 1][0], S.trail[i - 1][1]);
      c.lineTo(S.trail[i][0], S.trail[i][1]);
      c.stroke();
    }
    c.lineCap = 'butt';
  }
  if (S.com) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const cg = c.createRadialGradient(S.com.x, S.com.y, 2, S.com.x, S.com.y, 40);
    cg.addColorStop(0, 'rgba(255,255,255,1)');
    cg.addColorStop(0.3, 'rgba(159,227,255,.7)');
    cg.addColorStop(1, 'rgba(159,227,255,0)');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(S.com.x, S.com.y, 40, 0, TAU);
    c.fill();
    c.restore();
  }
  bgFxDraw(c, S);
  bgPill(c, 24, 18, 170, 56);
  for (let i = 0; i < 3; i++) bgHeart(c, 66 + i * 46, 50, 1.6, i < S.lives);
  bgPill(c, BW / 2, 14, 300, 60, 'center');
  bgTxt(c, '🌌 Galaxie ' + (S.stage + 1) + ' / 3', BW / 2, 54, 30, '#e0c2ff');
  bgPill(c, BW - 90, 18, 230, 56, 'right');
  bgTxt(c, '☄ ' + S.shots + ' comète' + (S.shots > 1 ? 's' : ''), BW - 205, 56, 28, '#9fe3ff');
  bgPill(c, BW / 2, BH - 64, 760, 48, 'center');
  bgTxt(
    c,
    GPAD.on
      ? 'Stick gauche : viser · stick droit ou ▲ ▼ : la force · Ⓐ : tirer'
      : 'Appuie, tire en arrière puis relâche, comme un lance-pierre',
    BW / 2,
    BH - 31,
    24,
    '#fff'
  );
  if (S.msgT > 0) bgTxt(c, S.msg, BW / 2, 200, 56, '#fff3b0');
}

/* Chorale des chérubins */
const chDv = () => !!(BG_.B && BG_.B.song && CH_DEF[BG_.B.song] && CH_DEF[BG_.B.song].fused); // the choir of the Devoured Seraph (4.7.3)
// its sky: the same temple, eaten by the void: a dark violet sky, a blood-red horizon, rifts onto the stars, broken columns
function chBGDv(c, W, H) {
  chBG(c, W, H);
  const P = H > W,
    R = mapRng(77);
  c.save();
  c.globalCompositeOperation = 'multiply';
  const dk = c.createLinearGradient(0, 0, 0, H);
  dk.addColorStop(0, '#2a1446');
  dk.addColorStop(0.5, '#5a2a7a');
  dk.addColorStop(0.85, '#a0406a');
  dk.addColorStop(1, '#c05a5a');
  c.fillStyle = dk;
  c.fillRect(0, 0, W, H);
  c.restore();
  // rifts onto deep space, with their violet rims and a few stars inside
  const g = chGeo({ P }),
    L0 = g.lx[0] - g.half - 40,
    L1 = g.lx[3] + g.half + 40; // (none over the arrows' tracks)
  for (let i = 0; i < 7; i++) {
    const rx = 30 + R() * (P ? 40 : 70),
      side = i % 2,
      x = side
        ? L1 + rx + R() * Math.max(0, W - L1 - 2 * rx)
        : L0 - rx - R() * Math.max(0, L0 - 2 * rx),
      y = H * (0.17 + R() * 0.42),
      ry = rx * (0.22 + R() * 0.15),
      a = (R() - 0.5) * 0.9;
    c.save();
    c.translate(x, y);
    c.rotate(a);
    if (P) c.globalAlpha = 0.6;
    c.fillStyle = 'rgba(176,107,255,.25)';
    c.beginPath();
    c.ellipse(0, 0, rx * 1.25, ry * 1.6, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#05010e';
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#b06bff';
    c.lineWidth = 3;
    c.stroke();
    for (let k = 0; k < 8; k++) {
      c.fillStyle = k % 2 ? '#e8d8ff' : '#ffd0f0';
      c.fillRect((R() - 0.5) * rx * 1.4, (R() - 0.5) * ry, 2, 2);
    }
    c.restore();
  }
  // violet motes drifting in the dark
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(${R() < 0.5 ? '201,166,255' : '255,140,200'},${0.25 + R() * 0.5})`;
    c.fillRect(R() * W, R() * H * 0.7, 2, 2);
  }
  // the columns cracked and their tops bitten off
  if (!P)
    for (const x of [40, W - 40]) {
      c.fillStyle = '#1c0b2e';
      c.beginPath();
      c.moveTo(x - 40, 50);
      for (let k = 0; k <= 8; k++) c.lineTo(x - 40 + k * 10, 50 + (k % 2 ? 34 : 6) + R() * 18);
      c.lineTo(x + 40, 40);
      c.lineTo(x + 40, 0);
      c.lineTo(x - 40, 0);
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(28,11,46,.75)';
      c.lineWidth = 3;
      c.beginPath();
      let cy = 110,
        cx = x - 8;
      c.moveTo(cx, cy);
      for (let k = 0; k < 6; k++) {
        cx += (R() - 0.5) * 26;
        cy += 40 + R() * 50;
        c.lineTo(cx, cy);
      }
      c.stroke();
    }
}
function chBG(c, W, H) {
  const P = H > W,
    sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1a1f5a');
  sky.addColorStop(0.45, '#6a4ab0');
  sky.addColorStop(0.8, '#f08aa8');
  sky.addColorStop(1, '#ffd08a');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const R = mapRng(31);
  for (let i = 0; i < 120; i++) {
    c.fillStyle = `rgba(255,255,255,${0.2 + R() * 0.6})`;
    c.fillRect(R() * W, R() * H * 0.45, 2, 2);
  }
  // rays of light from the top
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.18;
    c.fillStyle = 'rgba(255,235,180,.06)';
    c.beginPath();
    c.moveTo(W / 2, -60);
    c.lineTo(W / 2 + Math.cos(a - 0.05) * H * 2, -60 - Math.sin(a - 0.05) * -H * 2);
    c.lineTo(W / 2 + Math.cos(a + 0.05) * H * 2, -60 - Math.sin(a + 0.05) * -H * 2);
    c.fill();
  }
  c.restore();
  for (let i = 0; i < 14; i++) {
    const x = R() * W,
      y = H * (0.35 + R() * 0.6),
      r = 80 + R() * 120;
    c.fillStyle = `rgba(255,${(220 + R() * 35) | 0},${(230 + R() * 25) | 0},${0.25 + R() * 0.25})`;
    for (let k = 0; k < 4; k++) {
      c.beginPath();
      c.arc(x + (k - 1.5) * r * 0.5, y + Math.sin(k) * 10, r * (0.5 + (k % 2) * 0.2), 0, TAU);
      c.fill();
    }
  }
  // marble columns on the sides (landscape) or a golden arch (portrait)
  const col = (x, w) => {
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#cfc6d8');
    g.addColorStop(0.5, '#fbf8ff');
    g.addColorStop(1, '#a89eb8');
    c.fillStyle = g;
    c.fillRect(x - w / 2, 60, w, H);
    c.fillStyle = '#e8c070';
    c.fillRect(x - w / 2 - 12, 40, w + 24, 26);
    c.fillRect(x - w / 2 - 12, H - 40, w + 24, 40);
    c.strokeStyle = 'rgba(120,100,140,.3)';
    c.lineWidth = 3;
    for (let k = 1; k < 5; k++) {
      c.beginPath();
      c.moveTo(x - w / 2 + (k * w) / 5, 66);
      c.lineTo(x - w / 2 + (k * w) / 5, H - 40);
      c.stroke();
    }
  };
  if (!P) {
    col(40, 70);
    col(W - 40, 70);
  } else {
    c.strokeStyle = '#e8c070';
    c.lineWidth = 18;
    c.beginPath();
    c.arc(W / 2, 620, W / 2 - 20, Math.PI, 0);
    c.stroke();
    c.strokeStyle = '#fff3c0';
    c.lineWidth = 4;
    c.stroke();
  }
}
// a soft round glow, painted once per colour and reused (a big gradient made each frame was one of the costs of the choir)
const CHGLOW = new Map();
function chGlow(c, x, y, R, rgb, a) {
  let g = CHGLOW.get(rgb);
  if (!g) {
    g = document.createElement('canvas');
    g.width = g.height = 128;
    const x2 = g.getContext('2d'),
      gr = x2.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},1)`);
    gr.addColorStop(0.5, `rgba(${rgb},.35)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    x2.fillStyle = gr;
    x2.fillRect(0, 0, 128, 128);
    CHGLOW.set(rgb, g);
  }
  if (a <= 0) return;
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.min(1, a);
  c.drawImage(g, x - R, y - R, R * 2, R * 2);
  c.restore();
}
const hexRgb = h => {
  const n = parseInt(h.slice(1), 16);
  return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255);
};
// in the devoured choir the cherubs are drained of their gold: dark violet wings and ring, a sickly green eye
const CH_DVF = 'hue-rotate(230deg) saturate(1.3) brightness(.4) contrast(1.25)';
function chCherub(c, x, y, s, t, i, sg, beat) {
  // the cherubs of the game (the winged eyes), one per arrow: they bounce on the beat and light up in their colour when they sing
  const e =
    (chCherub.E || (chCherub.E = []))[i] ||
    (chCherub.E[i] = { kind: 'cherub', x: 0, y: 0, w: 70, h: 70, t: 0 });
  e.t = t + i * 0.7;
  if (sg > 0) chGlow(c, x, y, 90 * s, hexRgb(CH_COL[i]), sg * 0.8);
  const w = WZ[0],
    ox = w.x,
    old = ctx,
    oc = G.crowd;
  ctx = chDv() ? tintCtx(c, CH_DVF) : c;
  G.crowd = true; // (no shadow glow: too costly here)
  e.x = w.x + (i < 2 ? -400 : 400);
  e.y = GROUND - 80 + e.h / 2; // they look toward the Seraph
  try {
    c.save();
    c.translate(x, y - sg * 16 - beat * 8 + (e.h / 2) * s);
    const k = s * (1 + sg * 0.18);
    c.scale(k, k);
    c.rotate(Math.sin(t * 2 + i) * 0.08);
    DRAW2.cherub(e, 1, false);
    c.restore();
  } catch (err) {
    c.restore();
  } finally {
    ctx = old;
    w.x = ox;
    G.crowd = oc;
  }
  if (sg > 0.6) {
    c.save();
    c.globalAlpha = sg;
    c.fillStyle = CH_COL[i];
    c.font = '900 ' + 30 * s + 'px Nunito, sans-serif';
    c.textAlign = 'center';
    c.fillText(['♪', '♫', '♪', '♬'][i], x + (i < 2 ? 40 : -40) * s, y - 60 * s - (1 - sg) * 40);
    c.restore();
  }
}
function chGem(c, x, y, lane, r, col, beat) {
  // a glossy arrow: deep colour, a light top, a white shine, a dark outline
  c.save();
  c.translate(x, y);
  c.rotate([Math.PI / 2, 0, Math.PI, -Math.PI / 2][lane]);
  c.scale(1 + beat * 0.05, 1 + beat * 0.05);
  const path = () => {
    c.beginPath();
    c.moveTo(0, r);
    c.lineTo(-r, 0);
    c.lineTo(-r * 0.42, 0);
    c.lineTo(-r * 0.42, -r);
    c.lineTo(r * 0.42, -r);
    c.lineTo(r * 0.42, 0);
    c.lineTo(r, 0);
    c.closePath();
  };
  const g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, shade(col, 0.45));
  g.addColorStop(0.5, col);
  g.addColorStop(1, shade(col, -0.35));
  path();
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = shade(col, -0.65);
  c.lineWidth = 5;
  c.lineJoin = 'round';
  c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)';
  c.beginPath();
  c.moveTo(-r * 0.3, -r * 0.9);
  c.lineTo(-r * 0.12, -r * 0.9);
  c.lineTo(-r * 0.12, -r * 0.1);
  c.lineTo(-r * 0.3, -r * 0.1);
  c.fill();
  c.restore();
}
function chReceptor(c, x, y, lane, r, pr, beat, t) {
  c.save();
  c.translate(x, y);
  c.rotate([Math.PI / 2, 0, Math.PI, -Math.PI / 2][lane]);
  const s = 1 + beat * 0.08 + pr * 0.1;
  c.scale(s, s);
  c.beginPath();
  c.moveTo(0, r);
  c.lineTo(-r, 0);
  c.lineTo(-r * 0.42, 0);
  c.lineTo(-r * 0.42, -r);
  c.lineTo(r * 0.42, -r);
  c.lineTo(r * 0.42, 0);
  c.lineTo(r, 0);
  c.closePath();
  c.fillStyle = pr ? CH_COL[lane] + 'cc' : 'rgba(20,12,45,.55)';
  c.fill();
  const g = c.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, '#fff3b0');
  g.addColorStop(0.5, '#e8b040');
  g.addColorStop(1, '#a8721a');
  c.strokeStyle = g;
  c.lineWidth = 7;
  c.lineJoin = 'round';
  c.stroke();
  c.restore();
}
/* the Seraph leads the choir: a little before each arrow, it strikes the pose of that direction and plays the note ahead */
const CH_LEAD = 0.42,
  CH_POSE = {
    tilt: [-0.38, 0, 0, 0.38],
    lift: [0, -0.55, 0.6, 0],
    eye: [
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 0],
    ],
  };
// the Seraph dashes into the pose of the arrow you just pressed; the same arrow again replays the move from its idle pose
function chPoseGo(S, lane, T) {
  if (S.pose === lane && S.poseT != null && T - S.poseT < 0.03) return; // a chord on one arrow: one move
  S.from =
    S.pose === lane || (S.hurtT != null && T - S.hurtT < 0.5) ? CH_IDLE : chPoseAt(S, T, S.t || 0);
  S.ppose = S.pose;
  S.pose = lane;
  S.poseT = T;
  S.poseFx = 1;
  S.hurtT = null;
  const g = chGeo(S),
    sp = chSeraphAt(g);
  for (let i = 0; i < 10; i++) {
    const a = [Math.PI, Math.PI / 2, -Math.PI / 2, 0][lane] + rnd(-0.6, 0.6),
      v = rnd(200, 420);
    S.fx.push({
      x: sp[0],
      y: sp[1],
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      l: 0.5,
      ml: 0.5,
      c: i % 2 ? '#ffffff' : CH_COL[lane],
      s: rnd(3, 6),
      g: 60,
    });
  }
}
// a miss hurts it: it flinches, shakes, and a cross shows in its eye
function chHurt(S, T) {
  if (S.hurtT != null && T - S.hurtT < 0.15) return;
  S.hurtT = T;
  S.pose = null;
  S.poseT = null;
  sfx('thud');
  const g = chGeo(S),
    sp = chSeraphAt(g);
  for (let i = 0; i < 8; i++) {
    const a = rnd(0, TAU),
      v = rnd(120, 260);
    S.fx.push({
      x: sp[0],
      y: sp[1],
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      l: 0.5,
      ml: 0.5,
      c: i % 2 ? '#ff6a6a' : '#ffffff',
      s: rnd(3, 6),
      g: 200,
    });
  }
}
function chPoseUp(S, T) {
  for (const n of S.song.notes) {
    if (n.posed || n.t - T > CH_LEAD) continue;
    n.posed = 1;
    if (n.t - T < -0.05 || n.dbl) continue;
    // (the Seraph now moves when you press the arrow: see chPoseGo)
    // it sings the note a moment before you play it
    if (AC) {
      const q = S.song.def.cue;
      auNote(q[0], n.m + q[1], AC.currentTime + 0.005, q[3], q[2], { out: AU.mw });
    }
  }
  S.poseFx = Math.max(0, (S.poseFx || 0) - (1 / 60) * 4);
}
const chSeraphAt = g => (g.P ? [g.W / 2, 430] : [g.W / 2, 330]);
function chSeraphPose(lane) {
  return lane == null
    ? { tilt: 0, lift: 0, ex: 0, ey: 0 }
    : {
        tilt: CH_POSE.tilt[lane],
        lift: CH_POSE.lift[lane],
        ex: CH_POSE.eye[lane][0],
        ey: CH_POSE.eye[lane][1],
      };
}
// the poses of the Seraph: where it goes, how it leans, how it squashes or stretches, and where its eye looks
const CH_POSES = [
  // wl / wr: how far the left and right wings swing down (+) or up (-)
  { tilt: -0.55, dx: -150, dy: -20, sx: 1.08, sy: 0.93, gx: -1, gy: 0.1, wl: 0.45, wr: -0.6 }, // ← banking left: the left wing dips, the right one rises
  { tilt: 0, dx: 0, dy: 120, sx: 1.3, sy: 0.72, gx: 0, gy: 1, wl: -0.7, wr: -0.7 }, // ↓ crouched low: wings thrown up
  { tilt: 0, dx: 0, dy: -110, sx: 0.84, sy: 1.26, gx: 0, gy: -1, wl: 0.65, wr: 0.65 }, // ↑ rising high: wings beat down
  { tilt: 0.55, dx: 150, dy: -20, sx: 1.08, sy: 0.93, gx: 1, gy: 0.1, wl: -0.6, wr: 0.45 }, // → banking right
];
const CH_IDLE = { tilt: 0, dx: 0, dy: 0, sx: 1, sy: 1, gx: 0, gy: 1, wl: 0, wr: 0 };
const CH_SW = 0.04,
  CH_GO = 0.15; // the wind-up, then the dash to the pose
const chLerp = (a, b, k) => {
  const o = {};
  for (const key in a) o[key] = a[key] + (b[key] - a[key]) * k;
  return o;
};
const chBack = k => {
  const c1 = 2.2,
    c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}; // overshoots then settles
// where the Seraph is at time T: wind-up, dash with overshoot, wobble on arrival, then back to its idle if no arrow follows
function chPoseAt(S, T, t) {
  const fl = Math.sin(t * 2.2) * 0.12; // idle: it floats, its wings beating slowly
  const idle = Object.assign({}, CH_IDLE, {
    dy: Math.sin(t * 2.2 - 1.2) * 8,
    sx: 1 + Math.sin(t * 4.4) * 0.015,
    sy: 1 - Math.sin(t * 4.4) * 0.015,
    wl: fl,
    wr: fl,
  });
  if (S.hurtT != null && T - S.hurtT < 0.7) {
    // hurt: thrown back, shaking, wings flinching up, then it recovers
    const u = T - S.hurtT,
      k = Math.min(1, u / 0.7),
      d = (1 - k) * (1 - k),
      sh = Math.sin(u * 70) * d;
    return Object.assign({}, idle, {
      dx: sh * 26,
      dy: -30 * d + Math.sin(u * 40) * 6 * d,
      tilt: sh * 0.18,
      sx: 1 - 0.12 * d,
      sy: 1 + 0.1 * d,
      wl: -0.55 * d + Math.sin(u * 50) * 0.2 * d,
      wr: -0.55 * d - Math.sin(u * 50) * 0.2 * d,
      gx: 0,
      gy: 0.01,
    });
  }
  if (S.pose == null || S.poseT == null) return idle;
  const u = T - S.poseT,
    to = CH_POSES[S.pose],
    from = S.from || CH_IDLE;
  let p;
  if (u < CH_SW)
    p = chLerp(from, to, -0.18 * Math.sin(((u / CH_SW) * Math.PI) / 2)); // a little step back first
  else if (u < CH_SW + CH_GO) {
    const k = (u - CH_SW) / CH_GO;
    p = chLerp(from, to, chBack(k));
    // stretched along the dash
    const st = Math.sin(k * Math.PI) * 0.22,
      hz = S.pose === 0 || S.pose === 3;
    p.sx *= hz ? 1 + st : 1 - st * 0.6;
    p.sy *= hz ? 1 - st * 0.6 : 1 + st;
    const dr = Math.sin(k * Math.PI) * 0.45,
      dv = [
        [0.5, -0.5],
        [-1, -1],
        [1, 1],
        [-0.5, 0.5],
      ][S.pose];
    p.wl += dv[0] * dr;
    p.wr += dv[1] * dr; // the wings whip past the pose, then settle
  } else {
    const v = u - CH_SW - CH_GO,
      wob = Math.exp(-v * 8) * Math.sin(v * 34);
    p = Object.assign({}, to);
    p.sx *= 1 + 0.12 * wob;
    p.sy *= 1 - 0.12 * wob;
    p.tilt += 0.1 * wob * (S.pose === 0 ? -1 : 1);
    p.wl += 0.3 * wob;
    p.wr += 0.3 * wob; // a beat of the wings as it lands
    p.wl += Math.sin(t * 6) * 0.05;
    p.wr += Math.sin(t * 6) * 0.05;
    p.dy += Math.sin(t * 6) * 5; // it stays alive while holding the pose
    if (u > 0.6)
      p = chLerp(
        p,
        idle,
        Math.min(1, (u - 0.6) / 0.35) ** 2 * (3 - 2 * Math.min(1, (u - 0.6) / 0.35))
      ); // back to idle
  }
  return p;
}
// the flames of its fire phase: tongues of fire all around its body and along its wings, flickering and swaying
function chFlames(c, s, t, F, front, dv) {
  c.save();
  const N = front ? 8 : 24;
  for (let i = 0; i < N; i++) {
    const sd = i * 2.39 + (front ? 50 : 0),
      a = sd % TAU;
    let fx, fy, sz;
    if (false) {
      const side = i % 2 ? 1 : -1,
        d = 0.35 + ((i * 0.37) % 0.65);
      fx = side * d * 460 * s;
      fy = (-0.1 - d * 0.25) * 140 * s + Math.sin(t * 3 + i) * 6;
      sz = 0.8 - d * 0.35;
    } // along the wings
    else if (front) {
      const b = (i / (N - 1)) * Math.PI * 0.8 + Math.PI * 0.1;
      fx = Math.cos(b) * 135 * s;
      fy = Math.sin(b) * 120 * s;
      sz = 0.55;
    } // licking up from the lower edge of its body
    else {
      const r = 150 * s;
      fx = Math.cos(a) * r;
      fy = Math.sin(a) * r * 0.95;
      sz = 1;
    }
    const h = (150 + 55 * Math.sin(t * 13 + sd) + 30 * Math.sin(t * 23 + sd * 3)) * s * sz * F,
      w = 36 * s * sz * (0.85 + 0.15 * Math.sin(t * 9 + sd)),
      sw = Math.sin(t * 7 + sd) * w * 0.9;
    for (const [m, c0, c1] of dv
      ? [
          [1, 'rgba(40,6,80,0.95)', 'rgba(30,0,60,0)'],
          [0.75, 'rgba(140,50,240,0.95)', 'rgba(110,30,220,0)'],
          [0.45, 'rgba(240,205,255,1)', 'rgba(200,140,255,0)'],
        ]
      : [
          [1, 'rgba(230,50,10,0.9)', 'rgba(255,40,0,0)'],
          [0.75, 'rgba(255,140,20,0.95)', 'rgba(255,90,10,0)'],
          [0.45, 'rgba(255,240,150,1)', 'rgba(255,200,60,0)'],
        ]) {
      const g = c.createLinearGradient(fx, fy, fx, fy - h * m);
      g.addColorStop(0, c0);
      g.addColorStop(1, c1);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(fx - w * m, fy);
      c.quadraticCurveTo(fx - w * m, fy - h * m * 0.55, fx + sw * m, fy - h * m);
      c.quadraticCurveTo(fx + w * m, fy - h * m * 0.55, fx + w * m, fy);
      c.arc(fx, fy, w * m, 0, Math.PI);
      c.fill();
    }
  }
  if (!front) {
    // a ring of fire turning around it
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const r = (190 + k * 22) * s,
        a0 = t * (1.6 + k * 0.5) * (k % 2 ? -1 : 1);
      c.strokeStyle =
        (dv
          ? ['rgba(150,70,255,', 'rgba(220,170,255,', 'rgba(110,30,220,']
          : ['rgba(255,120,30,', 'rgba(255,200,80,', 'rgba(255,70,20,'])[k] +
        0.5 * F +
        ')';
      c.lineWidth = (10 - k * 2) * s;
      for (let q = 0; q < 4; q++) {
        c.beginPath();
        c.arc(0, 0, r, a0 + (q * TAU) / 4, a0 + (q * TAU) / 4 + 0.9 + 0.3 * Math.sin(t * 8 + q));
        c.stroke();
      }
    }
  }
  c.restore();
}
// the Devourer in the Seraph, drawn in its own small picture (its eye at 0,0): tentacles hanging out of the bottom of the
// picture behind it; over it, a ring of hooked teeth around the eye
function chFusedFx(c, s, t, front) {
  const k = s / 1.9;
  if (!front) {
    for (let i = 3; i >= 0; i--) {
      const sd = i % 2 ? 1 : -1,
        lay = i >> 1,
        sx = sd * (60 + lay * 70) * k,
        sy = 120 * k,
        ex = sd * (260 + lay * 200 + Math.sin(t * 0.6 + i) * 40) * k,
        ey = (270 + lay * 30) * s; // (they stop well above the arrows' targets, whatever its pose)
      const mx = (sx + ex) / 2 + sd * 90 * k + Math.sin(t * 0.9 + i * 2) * 50 * k,
        my = (sy + ey) / 2 + Math.cos(t * 0.7 + i) * 30 * k;
      dvTentacle(c, sx, sy, mx, my, ex, ey, (70 - lay * 16) * k, sd, t, i, lay === 1);
    }
    return;
  }
  const R = 120 * k;
  c.strokeStyle = '#3a0c22';
  c.lineWidth = 22 * k;
  c.beginPath();
  c.arc(0, 0, R, 0, TAU);
  c.stroke();
  c.fillStyle = '#efe4d2';
  c.strokeStyle = '#2a0610';
  c.lineWidth = 1.5;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + t * 0.3;
    c.save();
    c.rotate(a);
    c.translate(R - 4 * s, 0);
    c.beginPath();
    c.moveTo(0, -7 * s);
    c.quadraticCurveTo(-15.5 * s, -2 * s, -24.4 * s, 4 * s);
    c.lineTo(0, 7 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
}
function chSeraph(c, x, y, s, t, S, alpha) {
  // the real Seraph of the boss fight; it dashes into the pose of each direction, and in the grand finale it is on fire (its third phase)
  const T = S.pre ? 0 : chNow(S),
    F = S.fire || 0,
    u = S.poseT == null ? 9 : T - S.poseT;
  const e =
    S.ser ||
    (S.ser = {
      kind: 'seraph',
      x: 0,
      y: 0,
      w: 220,
      h: 220,
      t: 0,
      hp: 1,
      max: 1,
      noGlory: true,
      boss: { ph: 2, rings: [1, 1, 1] },
    });
  const DV = chDv(); // the Devoured Seraph: the same boss, fused with the Star Devourer (its colours, tentacles, wounds and the maw around its eye)
  e.t = t;
  e.boss.ph = F > 0.5 ? 3 : 2;
  e.sS = s;
  e.boss.fused = DV ? 1 : 0;
  // The Seraph is drawn into its own small canvas (at 60 % of the screen's sharpness, without the shadow glow, which cost the most),
  // then that picture is placed on the screen: once for the Seraph, and again, faded, for its ghosts when it dashes.
  // (Drawing the boss in full, two or three times a frame, made the choir lag badly.)
  const BOX = 1000 * s,
    ct = c.getTransform(),
    q = clamp(Math.hypot(ct.a, ct.b), 0.5, 3) * 0.5;
  const off = S.serOff || (S.serOff = document.createElement('canvas')),
    n = Math.ceil(BOX * q);
  if (off.width !== n) {
    off.width = n;
    off.height = n;
  }
  const paint = p => {
    // repainted 30 times a second (its wings and rings move slowly); the pose itself (lean, squash, place) is applied when it is placed, every frame
    // (the Devoured Seraph 16 times a second: recolouring it costs, and its tentacles move slowly too)
    if (
      S.serPT != null &&
      t - S.serPT < (DV ? 1 / 17 : 1 / 31) &&
      t >= S.serPT &&
      (S.hurtT == null || (S.pre ? 0 : chNow(S)) - S.hurtT > 0.8)
    )
      return;
    S.serPT = t;
    const oc = off.getContext('2d');
    oc.setTransform(1, 0, 0, 1, 0, 0);
    oc.clearRect(0, 0, n, n);
    oc.setTransform(q, 0, 0, q, (BOX / 2) * q, (BOX / 2) * q);
    // the eye follows a point placed in the direction of the pose
    const w = WZ[0],
      ox = w.x,
      oe = { x: e.x, y: e.y },
      oldCrowd = G.crowd;
    e.x = w.x - p.gx * 1000;
    e.y = GROUND - 80 - p.gy * 1000 + e.h / 2;
    e.wing = [p.wl || 0, p.wr || 0];
    const old = ctx;
    ctx = oc;
    G.crowd = true; // (no shadow glow)
    try {
      oc.save();
      if (F > 0) chFlames(oc, s, t, F, false, DV); // (its fire burns violet)
      if (DV) chFusedFx(oc, s, t, false);
      if (DV) ctx = tintCtx(oc, SER_FUSE.f);
      const M = oc.getTransform();
      oc.save();
      oc.translate(0, e.h / 2);
      DRAW2.seraph(e, 1, false);
      oc.restore();
      oc.setTransform(M);
      oc.globalAlpha = 1;
      oc.globalCompositeOperation = 'source-over';
      ctx = oc;
      if (DV) chFusedFx(oc, s, t, true);
      const hu = S.hurtT == null ? 9 : (S.pre ? 0 : chNow(S)) - S.hurtT;
      if (hu < 0.7) {
        // ouch: a cross in its eye, and little stars turning around it
        const a = Math.min(1, (0.7 - hu) / 0.2),
          r = 34 * s * (1 + Math.max(0, 0.12 - hu) * 3);
        oc.save();
        oc.globalAlpha = a;
        oc.lineCap = 'round';
        oc.fillStyle = '#fff3dc';
        oc.beginPath();
        oc.arc(0, 0, r * 1.25, 0, TAU);
        oc.fill(); // the eye shut tight
        for (const [lw, col] of [
          [16 * s, '#fff'],
          [10 * s, '#d0202a'],
        ]) {
          oc.strokeStyle = col;
          oc.lineWidth = lw;
          oc.beginPath();
          oc.moveTo(-r, -r);
          oc.lineTo(r, r);
          oc.moveTo(r, -r);
          oc.lineTo(-r, r);
          oc.stroke();
        }
        for (let k = 0; k < 4; k++) {
          const an = hu * 7 + (k * TAU) / 4,
            sx2 = Math.cos(an) * 120 * s,
            sy2 = -110 * s + Math.sin(an) * 30 * s;
          oc.fillStyle = '#ffe36b';
          oc.font = '900 ' + Math.round(34 * s) + 'px Nunito, sans-serif';
          oc.textAlign = 'center';
          oc.fillText('✦', sx2, sy2);
        }
        oc.restore();
      }
      if (F > 0) chFlames(oc, s, t, F, true, DV);
      oc.restore();
    } catch (err) {
      oc.restore();
    } finally {
      ctx = old;
      G.crowd = oldCrowd;
      e.x = oe.x;
      e.y = oe.y;
      w.x = ox;
    }
  };
  const one = (p, al) => {
    c.save();
    c.globalAlpha = al;
    c.translate(x + p.dx * s, y + p.dy * s);
    c.rotate(p.tilt);
    c.scale(p.sx, p.sy);
    c.drawImage(off, -BOX / 2, -BOX / 2, BOX, BOX);
    c.restore();
  };
  // a soft light behind it (instead of the costly shadow glow)
  chGlow(c, x, y, 300 * s, DV ? '170,90,255' : '255,240,200', (DV ? 0.4 : 0.3) * alpha);
  if (F > 0) {
    // a blazing halo behind it, pulsing on the beat
    const R = (360 + (S.beatF || 0) * 80) * s;
    chGlow(c, x, y, R, DV ? '150,60,255' : '255,140,50', 0.7 * F);
    chGlow(c, x, y, R * 0.55, DV ? '230,150,255' : '255,200,90', 0.45 * F);
  }
  const P = chPoseAt(S, T, t),
    col = S.pose != null ? (F > 0.5 ? (DV ? '#c98aff' : '#ff8a2a') : CH_COL[S.pose]) : '#fff';
  paint(P);
  // speed lines and ghosts behind it while it dashes
  if (u >= CH_SW && u < CH_SW + CH_GO + 0.12) {
    const fr = S.from || CH_IDLE,
      to = CH_POSES[S.pose],
      fade = 1 - (u - CH_SW) / (CH_GO + 0.12);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = col;
    c.lineCap = 'round';
    const ax = x + fr.dx * s,
      ay = y + fr.dy * s,
      bx = x + P.dx * s,
      by = y + P.dy * s,
      L = Math.hypot(bx - ax, by - ay) || 1,
      nx = -(by - ay) / L,
      ny = (bx - ax) / L;
    for (let q = -3; q <= 3; q++) {
      c.globalAlpha = fade * (0.55 - Math.abs(q) * 0.12);
      c.lineWidth = (8 - Math.abs(q)) * s;
      const o = q * 55 * s;
      c.beginPath();
      c.moveTo(ax + nx * o - (bx - ax) * 0.3, ay + ny * o - (by - ay) * 0.3);
      c.lineTo(bx + nx * o * 0.6, by + ny * o * 0.6);
      c.stroke();
    }
    c.restore();
    for (const [lag, al] of [
      [0.09, 0.3],
      [0.05, 0.45],
    ])
      one(chPoseAt(S, T - lag, t - lag), al * fade * alpha);
  }
  one(P, alpha);
  // a shockwave in the colour of the direction when it lands in the pose
  const v = u - CH_SW - CH_GO * 0.7;
  if (S.pose != null && v > 0 && v < 0.35) {
    const k = v / 0.35,
      to = CH_POSES[S.pose];
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - k) * alpha * (DV ? 0.4 : 1);
    c.strokeStyle = col;
    c.lineWidth = (DV ? 6 : 14) * (1 - k) * s + 2;
    c.beginPath();
    c.ellipse(
      x + to.dx * s,
      y + to.dy * s,
      (160 + 260 * k) * s,
      (120 + 190 * k) * s,
      to.tilt,
      0,
      TAU
    );
    c.stroke();
    c.restore();
    chGlow(c, x + to.dx * s, y + to.dy * s, 320 * s, hexRgb(col), (1 - k) * 0.6 * alpha);
    c.save();
    c.restore();
  }
  if ((S.fireMsg || 0) > 0) {
    const m = S.fireMsg,
      al = Math.min(1, m * 2, (2 - m) * 4);
    c.save();
    c.globalAlpha = al;
    bgTxt(
      c,
      DV ? 'Le festin commence !' : 'Ça s’accélère !',
      x,
      y + (DV ? (BG_.lw < BG_.lh ? 250 : -170) : 190) * s,
      /* (the devoured one: above it, away from the combo; in portrait below it, away from the HUD) */ 54 +
        (2 - m) * 6,
      DV ? '#d9a6ff' : '#ffb347'
    );
    c.restore();
  }
  // on fire: sparks and embers flying up from it
  if (F > 0 && !S.pre && S.st === 'play')
    for (let q = 0; q < 4; q++) {
      /* (only while the game runs: they fade in its update, which stops in a pause or at the end) */ const a =
          Math.random() * TAU,
        r = rnd(60, 260) * s;
      S.fx.push({
        x: x + P.dx * s + Math.cos(a) * r,
        y: y + P.dy * s + Math.sin(a) * r * 0.7,
        vx: rnd(-40, 40),
        vy: rnd(-260, -110),
        l: rnd(0.4, 0.9),
        ml: 0.9,
        c: (DV ? ['#b06bff', '#f0d0ff', '#6a2ad0'] : ['#ff8a2a', '#ffd36b', '#ff4a1a'])[q % 3],
        s: rnd(3, 8),
        g: -80,
      });
    }
}
function chDraw(c, S, t) {
  const P = S.pre ? BG_.lw < BG_.lh : S.P,
    g = chGeo({ P }),
    W = g.W,
    H = g.H;
  const DV = chDv();
  c.drawImage(DV ? bgCache('choraleDv', W, H, chBGDv) : bgCache('chorale', W, H, chBG), 0, 0, W, H);
  const T = S.pre ? 0 : chNow(S),
    beatF = S.pre ? 0 : S.beatF || 0,
    K = chKeys();
  if (!S.pre) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(W / 2, g.ry, 10, W / 2, g.ry, W * 0.6);
    lg.addColorStop(
      0,
      DV ? `rgba(190,110,255,${0.22 * beatF})` : `rgba(255,220,150,${0.18 * beatF})`
    );
    lg.addColorStop(1, DV ? 'rgba(190,110,255,0)' : 'rgba(255,220,150,0)');
    c.fillStyle = lg;
    c.fillRect(0, 0, W, H);
    c.restore();
  }
  {
    const sp = chSeraphAt(g);
    chSeraph(c, sp[0], sp[1], P ? 1.12 : 1.0, t, S, 1);
  }
  // the glass tracks
  const tx0 = g.lx[0] - g.half,
    tw = g.half * 8;
  {
    const tg2 = c.createLinearGradient(0, 0, 0, H);
    tg2.addColorStop(0, DV ? 'rgba(8,2,18,.2)' : 'rgba(20,10,50,.08)');
    tg2.addColorStop(0.45, DV ? 'rgba(8,2,18,.5)' : 'rgba(20,10,50,.38)');
    tg2.addColorStop(1, DV ? 'rgba(8,2,18,.62)' : 'rgba(20,10,50,.55)');
    c.fillStyle = tg2;
  }
  bgRR(c, tx0, -20, tw, H + 40, 24);
  c.fill();
  c.strokeStyle = 'rgba(246,196,83,.8)';
  c.lineWidth = 4;
  c.stroke();
  for (let i = 0; i < 4; i++) {
    const x = g.lx[i],
      pr = S.press ? S.press[i] : 0;
    if (pr) {
      const lgr = c.createLinearGradient(0, g.ry, 0, g.ry - 500);
      lgr.addColorStop(0, CH_COL[i] + '99');
      lgr.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = lgr;
      c.globalAlpha = pr;
      c.fillRect(x - g.half + 6, g.ry - 500, g.half * 2 - 12, 500 + g.ar);
      c.globalAlpha = 1;
    }
    if (i) {
      c.strokeStyle = 'rgba(255,255,255,.08)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - g.half, 0);
      c.lineTo(x - g.half, H);
      c.stroke();
    }
  }
  for (let i = 0; i < 4; i++)
    chReceptor(c, g.lx[i], g.ry, i, g.ar, S.press ? S.press[i] : 0, beatF, t);
  // the cherubs
  for (let i = 0; i < 4; i++) {
    const sg = S.sing ? S.sing[i] : 0;
    if (P) chCherub(c, [80, 180, 720, 820][i], 640 + (i % 2) * 60, 1.35, t, i, sg, beatF);
    else
      chCherub(
        c,
        i < 2 ? 190 + i * 150 : W - 340 + (i - 2) * 150,
        520 + (i % 2) * 60,
        1.7,
        t,
        i,
        sg,
        beatF
      );
  }
  if (S.pre) return;
  const song = S.song;
  for (const n of song.notes) {
    if (n.done && n.res !== 'miss') continue;
    const y = g.ry - (n.t - T) * g.sp;
    if (y < -90 || y > H + 90) continue;
    const x = g.lx[n.lane],
      miss = n.res === 'miss';
    // arrows fade and grow in softly as they come down from the top, instead of popping in
    const fi = clamp((y + 60) / 260, 0, 1),
      ea = fi * fi * (3 - 2 * fi),
      gs = 0.75 + 0.25 * ea;
    if (!miss) {
      c.save();
      c.globalAlpha = ea;
      c.globalCompositeOperation = 'lighter';
      const gl = c.createRadialGradient(x, y, 2, x, y, g.ar * 1.3);
      gl.addColorStop(0, CH_COL[n.lane] + '99');
      gl.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = gl;
      c.beginPath();
      c.arc(x, y, g.ar * 1.3, 0, TAU);
      c.fill();
      c.restore();
    }
    c.globalAlpha = miss ? 0.35 : ea;
    chGem(c, x, y, n.lane, g.ar * 0.92 * (miss ? 1 : gs), miss ? '#8a7a90' : CH_COL[n.lane], 0);
    c.globalAlpha = 1;
  }
  bgFxDraw(c, S);
  for (const j of S.judge) {
    const a = clamp(j.l / 0.45, 0, 1),
      sc = 1 + (1 - a) * 0.2;
    c.save();
    c.globalAlpha = a;
    c.translate(g.lx[j.lane], g.ry - g.ar - 50 - (1 - a) * 40);
    c.scale(sc, sc);
    bgTxt(c, j.s, 0, 0, P ? 44 : 32, j.c);
    c.restore();
  }
  if (!P)
    for (let i = 0; i < 4; i++) {
      bgPill(c, g.lx[i], H - 54, 84, 40, 'center');
      bgTxt(
        c,
        CH_DIR[i] + ' ' + (GPAD.on ? 'ⓍⒶⓎⒷ'[i] : K[i].toUpperCase()),
        g.lx[i],
        H - 24,
        24,
        '#ffd76e'
      );
    }
  // HUD: progress, precision gauge with the 80 % mark, the part of the song, the streak
  const doneN = song.notes.filter(n => n.done).length,
    acc = S.pts / Math.max(1, doneN),
    prog = clamp(T / song.len, 0, 1);
  const bw = P ? W - 200 : 520,
    bx = P ? 40 : 40,
    by = P ? 24 : 22;
  bgPill(c, bx, by, bw, P ? 104 : 76);
  bgTxt(
    c,
    'Précision ' + Math.round(acc * 100) + ' %',
    bx + 24,
    by + (P ? 46 : 32),
    P ? 40 : 24,
    acc >= 0.8 ? '#7dff6a' : '#ff9a7a',
    'left'
  );
  const gx = bx + 24,
    gw = bw - 48,
    gy = by + (P ? 66 : 44);
  c.fillStyle = 'rgba(255,255,255,.15)';
  bgRR(c, gx, gy, gw, 14, 7);
  c.fill();
  c.fillStyle = acc >= 0.8 ? '#7dff6a' : '#ff9a7a';
  bgRR(c, gx, gy, gw * clamp(acc, 0, 1), 14, 7);
  c.fill();
  c.fillStyle = '#fff';
  c.fillRect(gx + gw * 0.8 - 2, gy - 5, 4, 24);
  const sec = (S.bar || song.bars[0]).sec.n;
  if (P) {
    bgPill(c, W / 2, by + 116, 380, 62, 'center');
    bgTxt(c, '🎶 ' + sec, W / 2, by + 160, 38, '#ffd76e');
  } else {
    bgPill(c, W - 90, 22, 280, 56, 'right');
    bgTxt(c, '🎶 ' + sec, W - 230, 60, 26, '#ffd76e');
  }
  c.fillStyle = 'rgba(0,0,0,.3)';
  c.fillRect(0, H - 8, W, 8);
  c.fillStyle = '#ffd76e';
  c.fillRect(0, H - 8, W * prog, 8);
  if (S.combo > 3 && !(DV && (S.fireMsg || 0) > 0)) {
    const pop = 1 + Math.max(0, S.comboT || 0) * 0.6;
    c.save();
    c.translate(W / 2, P ? 700 : 470);
    c.scale(pop, pop);
    bgTxt(c, '×' + S.combo, 0, 0, P ? 84 : 60, '#ffe28a');
    bgTxt(c, 'série', 0, P ? 40 : 30, P ? 30 : 22, '#fff');
    c.restore();
  }
  if (T < 0) {
    bgPill(c, W / 2, H * 0.42, 360, 120, 'center');
    bgTxt(c, 'Prêt ? ' + Math.ceil(-T), W / 2, H * 0.42 + 80, P ? 72 : 60, '#ffd76e');
  }
}
const BGAMES = {
  jongle: BG_JONGLE,
  curling: BG_CURLING,
  simon: BG_SIMON,
  billard: BG_BILLARD,
  chorale: BG_CHORALE,
};
// Drawings are unlocked by finishing adventure levels.
const START_SYMS = ['flame', 'snow', 'square', 'arrow', 'heart', 'dots'];
const UNLOCKS = {
  l1: ['mountain', 'cushion', 'fish'],
  l3: ['egg', 'triangle', 'saw'],
  l4: ['bite', 'zigzag', 'ghost'],
  l6: ['coin', 'gravity', 'tree'],
  l8: ['wall', 'bolt', 'bubble'],
  l9: ['star', 'magnet', 'note'],
  l11: ['bomb', 'potion', 'web'],
  l13: ['hourglass', 'cloud', 'tornado'],
  l14: ['portal', 'shield'],
};
// Wands: some levels give a wand instead of drawings. Every wand you own adds magic; you hold the one you like.
const WANDS = [
  { id: 'bois', n: 'Baguette de bois', mana: 6, d: 'Ta toute première baguette.' },
  {
    id: 'saule',
    n: 'Baguette de saule',
    mana: 2,
    at: 'l2',
    d: 'Une branche vivante qui fait pousser des feuilles.',
  },
  {
    id: 'royale',
    n: 'Sceptre du Roi Gloubi',
    mana: 2,
    at: 'l5',
    d: 'Le sceptre doré du Roi Gloubi, encore un peu gluant.',
  },
  {
    id: 'cristal',
    n: 'Baguette de cristal',
    mana: 2,
    at: 'l7',
    d: 'Taillée dans un seul cristal de glace éternelle.',
  },
  {
    id: 'givre',
    n: 'Baguette de givre',
    mana: 2,
    at: 'l10',
    d: "Le Grand Yéti l'avait cachée dans sa grotte.",
  },
  {
    id: 'lave',
    n: 'Baguette de lave',
    mana: 2,
    at: 'l12',
    d: "De la pierre de volcan qui brûle encore à l'intérieur.",
  },
  {
    id: 'dragon',
    n: 'Baguette du Dragon',
    mana: 4,
    at: 'l15',
    d: 'Le trésor du Dragon du volcan. La plus puissante !',
  },
  {
    id: 'neant',
    n: 'Baguette du Néant',
    mana: 2,
    at: 'l16',
    d: 'Taillée dans un éclat du Dévoreur d’Étoiles. Un petit trou noir tourne au bout.',
  },
];
const WANDM = {};
WANDS.forEach(w => (WANDM[w.id] = w));
const progStars = () => (ADV.hard && hardUnlocked() ? ADV.hstars : ADV.stars);
const wandOwned = id => {
  const w = WANDM[id];
  return !!w && (!w.at || (progStars()[w.at] || 0) > 0);
};
const playerMana = () => WANDS.filter(w => wandOwned(w.id)).reduce((a, w) => a + w.mana, 0);
const unlockAt = k => {
  for (const id in UNLOCKS) if (UNLOCKS[id].includes(k)) return +id.slice(1);
  return 0;
};
const unlocked = k =>
  START_SYMS.includes(k) ||
  Object.keys(UNLOCKS).some(id => UNLOCKS[id].includes(k) && (progStars()[id] || 0) > 0);
const darkUnlocked = () => (ADV.stars.l16 || 0) > 0 || ((ADV.hstars || {}).l16 || 0) > 0;
function dropLocked(w) {
  if (!darkUnlocked()) w.dark = false;
  const n = w.layers.length;
  w.layers = w.layers.filter(unlocked);
  if (!unlocked('saw')) w.saw = 0;
  return n - w.layers.length;
}
const curBudget = () =>
  G.mode === 'duel' ? G.budget : G.sub === 'adv' && G.level ? playerMana() : 0;
const lvUnlocked = i =>
  LEVELS[i] && LEVELS[i].secret ? shrineFull() : i === 0 || (curStars()[LEVELS[i - 1].id] || 0) > 0;
// the secret level (the star shrine) does not count in the star totals
const MAINLV = () => LEVELS.filter(L => !L.secret);
const totalStars = () => MAINLV().reduce((a, L) => a + (curStars()[L.id] || 0), 0);
// the empty star on the map fills with every star won, in normal and in hard mode
const SHRINE_MAX = () => MAINLV().length * 6;
const shrineStars = () =>
  MAINLV().reduce(
    (a, L) => a + Math.min(3, ADV.stars[L.id] || 0) + Math.min(3, (ADV.hstars || {})[L.id] || 0),
    0
  );
const shrineFull = () => shrineStars() >= SHRINE_MAX();

function startLevel(i) {
  if (LEVELS[i] && LEVELS[i].secret) {
    ADV.mapPos = [MAPEGG.star.x - 50, MAPEGG.star.y + 10];
    MAP.fromLevel = false;
  } else if (LEVELS[i]) {
    MAP.at = LEVELS[i].id;
    ADV.mapAt = MAP.at;
    MAP.fromLevel = true;
  }
  const L = LEVELS[i];
  setMode('arena', 'adv');
  G.level = L;
  G.hard = !L.secret && !!(ADV.hard && hardUnlocked());
  /* the secret level has a single version: it needs both normal and hard stars */ G.advWave = 0;
  G.hearts = G.maxHearts = 5;
  G.hits = 0;
  G.booms = 0;
  G.score = 0;
  G.broken = 0;
  G.boss = null;
  G.eprojs = [];
  const [P, add] = propFactory();
  LAYOUTS[L.layout](add);
  G.props = P;
  applyTheme();
  banner(
    L.name,
    L.secret ? 'Niveau secret · les Cieux' : 'Monde ' + (L.world + 1) + ' · niveau ' + ((i % 5) + 1)
  );
  G.tip = L.tip;
  G.tipT = 9;
  dropLocked(WZ[0]);
  if (L.center) WZ[0].x = W / 2;
  renderWizard();
  if (!wandOwned(WZ[0].wand)) WZ[0].wand = 'bois';
  if (circCost(WZ[0]) > playerMana()) {
    G.tip =
      'Ton sort coûte trop cher (' +
      spellCost(WZ[0]) +
      ' / ' +
      playerMana() +
      ' de magie). Gagne des baguettes pour avoir plus de magie ! Ouvre le grimoire pour alléger ton sort.';
    G.tipT = 9;
  }
  updUI();
  if (i === 0) TUT.begin();
}
function startAdvWave() {
  const L = G.level;
  if (!L || G.waveActive || G.over || G.advWave >= L.waves.length) return;
  const q = [];
  for (const [k, n] of L.waves[G.advWave]) for (let j = 0; j < n; j++) q.push(k);
  const bosses = q.filter(k => EK[k].boss),
    rest = q.filter(k => !EK[k].boss).sort(() => Math.random() - 0.5);
  for (let j = 0; j < Math.min(L.elite, rest.length); j++) rest[j] += '!';
  rest.sort(() => Math.random() - 0.5);
  G.spawnQ = rest.concat(bosses);
  G.spawnT = 1;
  G.waveActive = true;
  G.advWave++;
  G.wave = G.advWave;
  G.nextT = 0;
  sfx('horn');
  banner('Vague ' + G.advWave + ' / ' + L.waves.length, '');
  updUI();
}
function advWaveDone() {
  const L = G.level;
  if (G.advWave >= L.waves.length) {
    levelWin();
    return;
  }
  banner('Vague ' + G.advWave + ' réussie !', '');
  sfx('win');
  G.nextT = 7;
  updUI();
}
function levelWin() {
  // stars come from the hits you took (healing does not erase them): 0 or 1 hit = 3 stars, 2 or 3 = 2, more = 1
  const L = G.level,
    hits = G.hits || 0,
    stars = hits <= 1 ? 3 : hits <= 3 ? 2 : 1;
  const S = G.hard ? ADV.hstars : ADV.stars,
    old = S[L.id] || 0;
  // a level finished without being hit even once earns a badge
  G.noHit = hits === 0;
  G.newBadge = false;
  if (G.noHit) {
    const NB = G.hard ? (ADV.hnohit = ADV.hnohit || {}) : (ADV.nohit = ADV.nohit || {});
    G.newBadge = !NB[L.id];
    NB[L.id] = 1;
  }
  // and a level finished without the wand exploding once earns the « Sang-froid » badge
  G.cool = !G.booms;
  G.newCool = false;
  if (G.cool) {
    const CB = G.hard ? (ADV.hcool = ADV.hcool || {}) : (ADV.cool = ADV.cool || {});
    G.newCool = !CB[L.id];
    CB[L.id] = 1;
  }
  G.newSyms = old ? [] : (UNLOCKS[L.id] || []).slice();
  G.newWand = old ? null : WANDS.find(w => w.at === L.id) || null;
  S[L.id] = Math.max(old, stars);
  store.set('sw_adv', ADV);
  // the Devourer gives the Mage noir (its scene once, before the hard mode's) and, in normal mode, the hard mode
  if (L.id === 'l16' && !ADV.dkScene && darkUnlocked()) {
    ADV.dkScene = 1;
    store.set('sw_adv', ADV);
    G.newSyms.push('dark:');
    setTimeout(renderWizard, 0);
  }
  if (!old && !G.hard && L.id === 'l16') G.newSyms.push('hard:');
  if (L.secret && !ADV.halo) {
    ADV.halo = true;
    store.set('sw_adv', ADV);
    G.newSyms.push('halo:');
  }
  G.over = true;
  updUI();
  G.flash = 0.6;
  for (let i = 0; i < 30; i++)
    part(
      'star',
      rnd(200, W - 200),
      rnd(100, 500),
      rnd(-100, 100),
      rnd(-200, 0),
      1.5,
      10,
      ['#fff07a', '#ff6fae', '#62f0dd'][i % 3],
      { g: 300 }
    );
  sfx('win');
  const res = () => {
    showResult(true, stars, stars > old && old > 0);
    if (G.newSyms.length) buildPalette();
    if (G.newWand) {
      WZ[0].wand = G.newWand.id;
      saveW(WZ[0]);
      renderWands();
    }
  };
  // 5.0: after a boss of the world, the next page of the story (the first time only, and not in hard mode)
  const bk = L.waves
    .flat()
    .map(w => w[0])
    .find(k => STORY_BOSS.includes(k));
  if (bk && !old && !G.hard) {
    later(1.1, () => {
      G.flash = 0.5;
      sfx('magic');
      for (let i = 0; i < 40; i++)
        part(
          'star',
          W / 2 + rnd(-500, 500),
          H / 2 + rnd(-300, 300),
          rnd(-60, 60),
          rnd(-160, -40),
          1.4,
          rnd(6, 12),
          '#ffe8a0'
        );
    });
    later(1.6, () => storyPage(bk, res));
  } else later(1.2, res); // (golden sparkles, and the book comes)
}
const STORY_BOSS = ['slimeKing', 'yetiKing', 'dragon', 'devourer'];
// a page of the story, drawn over the game by the opening's script (loaded when needed); then « then »
function storyPage(kind, then) {
  introLoad(ok => {
    if (!ok || !window.SWIntro || !window.SWIntro.bossPage) {
      then && then();
      return;
    }
    STORYP.on = true;
    const drawWiz = (g, ...a) => {
      const o = ctx;
      ctx = g;
      try {
        bgWiz(g, ...a);
      } finally {
        ctx = o;
      }
    };
    const done = () => {
      STORYP.on = false;
      INTRO.on = false;
      clearInterval(INTRO.tick);
      then && then();
    };
    // the grimoire of the opening, on its bench, opens on this page (in 3D); without 3D, the same page in 2D
    INTRO.on = true;
    if (typeof musicTick === 'function') musicTick();
    window.SWIntro.play({
      page: kind,
      gate: false,
      drawWiz,
      low: qLvl === 'eco' || qLvl === 'rapide',
      mute: !!OPT.mute,
      start: () => {
        ensureAudio();
        if (AC && AC.state !== 'running') AC.resume();
        introMusic();
      },
      event: introSfx,
    }).then(how => {
      if (how !== 'nogl') return done();
      INTRO.on = false;
      clearInterval(INTRO.tick);
      window.SWIntro.bossPage(kind, { drawWiz, mute: !!OPT.mute, event: introSfx }).then(done);
    });
  });
}
const STORYP = { on: false };
function levelFail() {
  updUI();
  if (G.failNow) showResult(false, 0);
  else later(1, () => showResult(false, 0));
} // (G.failNow: after the 3D defeat, at once)

/* bonus stage: the Star Devourer (eldritch horror). The wizard stands in the middle, monsters come from both sides,
   eyes and tentacles must be broken to expose the core. Beating it unlocks the Forbidden Codex and the hard mode. */
const VOIDADDS = [
  'imp',
  'knight',
  'specter',
  'yeti',
  'goblin',
  'shroom',
  'archer',
  'shieldgob',
  'bat',
];
// ===== Le Dévoreur d'Étoiles : le boss final =====
// The heart (the only hitbox of the core) is at (e.x, e.y - e.h / 2). Everything else is drawn around it.
const DVH = e => ({ x: e.x, y: e.y - e.h / 2 });
const DV_INTRO = 6;
function devourerIntro(e) {
  e.x = W / 2;
  e.y = 420;
  e.cruise = 420;
  e.shielded = true;
  const eyes = [];
  // clusters of eyes on the flesh (away from the wounds, the maw and the big eyes): they blink and all stare at the wizard
  const free = (x, y, m) =>
    (x / 560) ** 2 + (y / 330) ** 2 < 0.82 &&
    !(Math.abs(x) < 260 && y > -40) &&
    DV_TEARS.every(
      ([tx, ty, tw, th]) => ((x - tx) / (tw + m)) ** 2 + ((y - ty) / (th + m)) ** 2 > 1
    ) &&
    [
      [-280, 140],
      [0, -50],
      [280, 140],
    ].every(([px, py]) => Math.hypot(px - x, py - y) > 80 + m);
  for (let c = 0; c < 60 && eyes.length < 30; c++) {
    const cx = rnd(-520, 520),
      cy = rnd(-300, 280);
    if (!free(cx, cy, 20)) continue;
    const n = 3 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n * 6 && eyes.length < 30; i++) {
      const big = i === 0,
        r = big ? rnd(18, 26) : rnd(6, 14),
        x = cx + (big ? 0 : rnd(-60, 60)),
        y = cy + (big ? 0 : rnd(-40, 40));
      if (!free(x, y, r) || eyes.some(o => Math.hypot(o.x - x, o.y - y) < (o.r + r) * 1.5 + 4))
        continue;
      eyes.push({ x, y, r, ph: rnd(0, 10), sp: rnd(0.15, 0.5), open: 0 });
      if (eyes.filter(o => Math.hypot(o.x - cx, o.y - cy) < 80).length >= n) break;
    }
  }
  e.dv = {
    ph: 0,
    t: 0,
    intro: DV_INTRO,
    spawn: 5,
    parts: [],
    eyes,
    mouth: 0.15,
    mouthT: 0.15,
    inhale: 0,
    inhaleT: 16,
    rainT: 9,
    beamT: 7,
    qte: { a: 0, b: 0 },
    rage: 0,
    roared: false,
    named: false,
    crack: 0,
    hurt: 0,
    heartbeat: 0,
  };
  G.letterbox = DV_INTRO + 0.4;
  G.banner = null;
  dvSfx('drone');
}
function addVoidPart(core, kind, dx, dy) {
  spawnEnemy(kind);
  const p = G.enemies[G.enemies.length - 1];
  const h = DVH(core);
  Object.assign(p, {
    core,
    dx,
    dy,
    x: h.x + dx,
    y: h.y + dy,
    atkT: rnd(1.5, 3),
    wind: 0,
    windDmg: 0,
    grow: 0,
    lz: rnd(5, 8),
    laser: 0,
    lzDmg: 0,
  });
  core.dv.parts.push(p);
  burst(p.x, p.y, '#b04dff', 30, 300);
  return p;
}
function upVoidPart(e, dt) {
  const c = e.core,
    D = EK[e.kind];
  if (!c || c.dead) {
    e.dead = true;
    return;
  }
  const V = c.dv,
    h = DVH(c);
  e.grow = Math.min(1, e.grow + dt * 1.2);
  e.swing = Math.max(0, (e.swing || 0) - dt * 2);
  if (D === EK.vEye) {
    e.x = h.x + e.dx + Math.sin(G.time * 1.3 + e.dx) * 10;
    e.y = h.y + e.dy + Math.cos(G.time * 1.7 + e.dx) * 8;
    if (V.inhale > 0) return;
    e.atkT -= dt;
    if (e.atkT <= 0 && !(e.laser > 0)) {
      e.atkT = (V.ph >= 3 ? 5 : 5.6) + rnd(0, 1.4);
      e.swing = 1;
      eShotBoom('void', e.x, e.y, WZ[0].x, GROUND - 80);
      sfx('evil');
    }
    // eye laser (phase 3+): a long red aim line, then a beam. Hit the eye hard enough to blind it.
    if (V.ph >= 3) {
      if (e.laser > 0) {
        e.laser -= dt;
        if (e.lzDmg >= 110) {
          e.laser = 0;
          e.lz = 7;
          e.stun = 1.2;
          sfx('shield');
          burst(e.x, e.y, '#ffffff', 20, 300);
        } else if (e.laser <= 0) {
          // v4.5: three small lasers instead of one beam; shoot them down, or block them with your shield
          e.lz = rnd(7, 10);
          G.shake = Math.max(G.shake, 8);
          dvSfx('beam');
          burst(e.x, e.y, '#ff4a7a', 14, 260);
          for (let i = -1; i <= 1; i++)
            later((i + 1) * 0.12, () => {
              if (!e.dead) eShot('laser', e.x, e.y, WZ[0].x + i * 120, GROUND - 80);
            });
        }
      } else if (!(e.stun > 0)) {
        e.lz -= dt;
        if (e.lz <= 0 && !(V.lzCd > G.time) && !c.dv.parts.some(o => o !== e && o.laser > 0)) {
          V.lzCd = G.time + 2 + 4.5;
          e.laser = 1.4;
          e.lzDmg = 0;
          dvSfx('charge');
        }
      }
      if (e.beam > 0) e.beam -= dt;
    }
  } else {
    // tentacle: bursts from the ground at one side and slams the wizard after a wind-up that can be interrupted
    e.x = h.x + e.dx;
    e.y = GROUND;
    if (e.slamT > 0) e.slamT -= dt;
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.windDmg >= 90) {
        e.wind = 0;
        e.atkT = 3;
        e.stun = 1;
        sfx('shield');
      } else if (e.wind <= 0) {
        e.slamT = 0.7;
        G.shake = 26;
        sfx('thud');
        dvSfx('slam');
        part('sring', WZ[0].x, GROUND, 0, 0, 0.5, 240, '#b04dff');
        for (let i = 0; i < 18; i++)
          part(
            'smoke',
            WZ[0].x + rnd(-140, 140),
            GROUND - 10,
            rnd(-220, 220),
            rnd(-160, -40),
            0.9,
            rnd(16, 32),
            'rgba(120,60,200,.5)'
          );
        chips(WZ[0].x, GROUND, '#2a1040', 14, true);
        if (WZ[0].shield > 0) {
          sfx('shield');
        } else hurtWizard();
        e.atkT = V.ph >= 4 ? 4.6 : 5.4;
      }
    } else if (!(e.stun > 0)) {
      e.atkT -= dt;
      if (e.atkT <= 0) {
        e.wind = 2.2;
        e.windDmg = 0;
        dvSfx('charge');
      }
    }
  }
}
function dvRain(n) {
  // dead stars fall from the sky around the wizard (they have a red target: shoot them!)
  for (let i = 0; i < n; i++)
    later(i * 0.28, () => {
      if (!G.boss || G.boss.kind !== 'devourer') return;
      const x = clamp(WZ[0].x + rnd(-340, 340), 60, W - 60);
      eShot('void', x, -40, x + rnd(-60, 60), GROUND);
      const s = G.eprojs[G.eprojs.length - 1];
      s.star = 1;
      s.vx *= 0.75;
      s.vy *= 0.75;
    });
  dvSfx('chime');
}
function upDevourer(e, dt) {
  const V = e.dv;
  V.t += dt;
  const h = DVH(e);
  V.hurt = Math.max(0, V.hurt - dt * 3);
  for (const s of V.eyes) {
    s.ph += dt * s.sp;
    const b = Math.sin(s.ph * 3);
    s.open =
      V.intro > 0 && V.intro > DV_INTRO * 0.35 ? 0 : b > -0.92 ? Math.min(1, s.open + dt * 6) : 0;
  }
  // mouth eases toward its target; the heart beats with the music
  V.mouth += (V.mouthT - V.mouth) * Math.min(1, dt * 4);
  V.heartbeat = Math.max(0, V.heartbeat - dt * 3);
  if (V.intro > 0) {
    V.intro -= dt;
    const k = 1 - V.intro / DV_INTRO;
    if (Math.random() < 0.9) {
      const a = rnd(0, TAU),
        R = rnd(500, 900);
      part(
        'streak',
        h.x + Math.cos(a) * R,
        h.y + Math.sin(a) * R,
        -Math.cos(a) * 700,
        -Math.sin(a) * 700,
        0.7,
        4,
        '#e0c2ff',
        { a }
      );
    }
    if (k > 0.55 && !V.roared) {
      V.roared = true;
      G.shake = 45;
      G.flash = 0.7;
      dvSfx('roar');
      V.mouthT = 0.9;
      for (let i = 0; i < 60; i++)
        part(
          'spark',
          h.x,
          h.y,
          rnd(-700, 700),
          rnd(-500, 500),
          1.2,
          rnd(3, 7),
          i % 2 ? '#b04dff' : '#ff3b6b',
          { drag: 1.2 }
        );
    }
    if (k > 0.72 && !V.named) {
      V.named = true;
      V.mouthT = 0.15;
      banner("LE DÉVOREUR D'ÉTOILES", '');
    }
    if (V.intro <= 0) {
      V.ph = 1;
      for (const [dx, dy] of [
        [-280, 20],
        [0, -170],
        [280, 20],
      ])
        addVoidPart(e, 'vEye', dx, dy);
      banner('Casse ses yeux !', '');
    }
    return;
  }
  e.x = W / 2 + Math.sin(V.t * 0.35) * 26;
  e.y = 420 + Math.sin(V.t * 0.8) * 14;
  V.parts = V.parts.filter(p => !p.dead);
  const r = e.hp / e.max;
  // phase changes (the super attack always comes first)
  if (V.ph === 1 && !V.parts.length) {
    if (!V.qte.a) {
      V.qte.a = 1;
      qteStart(e, 6, 1.25);
    } else {
      V.ph = 2;
      e.shielded = false;
      banner('Frappe le cœur !', '');
      dvSfx('roar');
      for (const s of [-1, 1]) addVoidPart(e, 'vTent', s * 430, 0);
      V.inhaleT = 6;
    }
  }
  if (V.ph === 2 && r < 0.55) {
    V.ph = 3;
    e.shielded = true;
    V.mouthT = 0.15;
    V.inhale = 0;
    dvSfx('roar');
    G.shake = 30;
    for (const p of V.parts)
      if (p.kind === 'vTent') {
        p.dead = true;
        burst(p.x, GROUND - 120, '#7a3cff', 30, 300);
      }
    for (const [dx, dy] of [
      [-360, 70],
      [360, 70],
      [-170, -175],
      [170, -175],
    ])
      addVoidPart(e, 'vEye', dx, dy);
  }
  if (V.ph === 3 && !V.parts.some(p => p.kind === 'vEye')) {
    V.ph = 4;
    e.shielded = false;
    banner('Frappe maintenant !', '');
    dvSfx('roar');
    for (const s of [-1, 1]) addVoidPart(e, 'vTent', s * 380, 0);
    V.inhaleT = 5;
  }
  if (V.ph === 4 && r < 0.2) {
    if (!V.qte.b) {
      V.qte.b = 1;
      qteStart(e, 9, 1.0);
    } else {
      V.ph = 5;
      dvSfx('roar');
      G.shake = 35;
    }
  }
  if (V.ph >= 5) V.crack = Math.min(1, V.crack + dt * 0.4);
  // inhale: the mouth opens and sucks in everything. Shots in its mouth hit the heart, even through the shield
  if (V.ph === 2 || V.ph >= 4) {
    if (V.inhale > 0) {
      V.inhale -= dt;
      V.mouthT = 1;
      for (const p of G.projs) {
        if (p.dead || p.owner !== WZ[0]) continue;
        const dx = h.x - p.x,
          dy = h.y - p.y,
          d = Math.hypot(dx, dy) || 1;
        if (d < 900) {
          p.vx += (dx / d) * 1100 * dt;
          p.vy += (dy / d) * 1100 * dt;
          p.g = 0;
        }
      }
      for (const o of G.enemies) {
        if (o.dead || EK[o.kind].boss || EK[o.kind].part) continue;
        o.x += Math.sign(h.x - o.x) * 40 * dt;
      }
      if (Math.random() < 0.8) {
        const a = rnd(0, TAU),
          R = rnd(300, 600);
        part(
          'streak',
          h.x + Math.cos(a) * R,
          h.y + Math.sin(a) * R * 0.6,
          -Math.cos(a) * 900,
          -Math.sin(a) * 600,
          0.5,
          3,
          '#c9a6ff',
          { a }
        );
      }
      if (V.inhale <= 0) {
        V.mouthT = 0.15;
        V.inhaleT = V.ph >= 5 ? 9 : 13;
        for (let i = -2; i <= 2; i++)
          eShotBoom(
            'void',
            h.x,
            h.y + 40,
            WZ[0].x + i * 160,
            GROUND - 60,
            i < 0 ? -1 : i > 0 ? 1 : 0
          );
        dvSfx('spit');
      }
    } else {
      V.inhaleT -= dt;
      if (V.inhaleT <= 0) {
        V.inhale = 3.6;
        V.mouthT = 1;
        dvSfx('inhale');
      }
    }
  }
  // dead star rain
  if (V.ph >= 2) {
    V.rainT -= dt;
    if (V.rainT <= 0) {
      V.rainT = V.ph >= 5 ? 7 : V.ph === 3 ? 14 : 11;
      dvRain(V.ph >= 4 ? 6 : 4);
    }
  }
  // adds from both sides
  V.spawn -= dt;
  if (
    V.spawn <= 0 &&
    G.enemies.filter(o => !o.dead && !EK[o.kind].boss && !EK[o.kind].part).length <
      (V.ph >= 5 ? 6 : 4)
  ) {
    V.spawn = V.ph === 3 ? 5.5 : V.ph >= 4 ? 4.4 : 6;
    const k = VOIDADDS[(Math.random() * VOIDADDS.length) | 0] + (Math.random() < 0.15 ? '!' : '');
    spawnEnemy(k);
  }
  if (V.ph >= 5 && Math.random() < dt * 0.5) {
    const x = clamp(WZ[0].x + rnd(-300, 300), 60, W - 60);
    later(0.6, () => {
      if (!e.dead) {
        eShot('void', x, -40, x, GROUND);
        G.eprojs[G.eprojs.length - 1].star = 1;
      }
    });
  }
  if (Math.random() < dt * 2)
    part(
      'drop',
      h.x + rnd(-60, 60),
      h.y + 90 * V.mouth + 40,
      rnd(-20, 20),
      rnd(40, 120),
      1.4,
      rnd(3, 6),
      '#9d5cff',
      { g: 700 }
    );
}

/* ----- super attaque : QTE du bouclier ----- */
function qteStart(e, n, life) {
  const w = WZ[0];
  G.qte = {
    e,
    t: 0,
    st: 'charge',
    n,
    life,
    gap: life * 0.55,
    made: 0,
    miss: 0,
    runes: [],
    shards: [],
    cracks: [],
    dome: 0,
    next: 0,
    spawned: 0,
    cx: w.x,
    cy: GROUND - 90,
  };
  G.firing = false;
  G.letterbox = 99;
  e.dv.mouthT = 1;
  // clear the arena: no stray spells, shots or ground effects raining down during the super attack
  G.projs.length = 0;
  G.eprojs.length = 0;
  G.zones.length = 0;
  G.bolts.length = 0;
  G.cast.length = 0;
  G.texts.length = 0;
  for (const p of G.parts) p.l = Math.min(p.l, 0.15);
  burst(w.x, GROUND - 90, '#9fe3ff', 30, 500);
  sfx('shield');
  banner(
    'SUPER ATTAQUE !',
    'Ton bouclier se lève : clique sur les runes avant qu’elles s’éteignent !'
  );
  dvSfx('roar');
  later(0, () => {});
}
function qteClick(x, y) {
  const Q = G.qte;
  if (!Q || Q.st !== 'runes') return false;
  let best = null,
    bd = 70;
  for (const r of Q.runes) {
    if (r.done) continue;
    const d = Math.hypot(r.x - x, r.y - y);
    if (d < bd) {
      bd = d;
      best = r;
    }
  }
  if (!best) return true;
  best.done = 1;
  best.ok = 1;
  Q.made++;
  part('sring', best.x, best.y, 0, 0, 0.4, 60, '#ffd76e');
  burst(best.x, best.y, '#ffd76e', 18, 320);
  dvSfx('parry');
  return true;
}
function qteScorch(dt) {
  // scorch marks and glowing cracks spreading from where the beam hits the ground
  const Q = G.qte;
  Q.gcr = Q.gcr || [];
  Q.scT = (Q.scT || 0) - dt;
  for (const c of Q.gcr) c.t += dt;
  if (Q.scT > 0 || Q.gcr.length > 26) return;
  Q.scT = 0.18;
  const side = Math.random() < 0.5 ? -1 : 1,
    x0 = Q.cx + side * rnd(175, 200),
    y0 = Q.cy + 92,
    p = [[x0, y0]];
  let x = x0,
    y = y0,
    a = side > 0 ? rnd(-0.25, 0.25) : Math.PI + rnd(-0.25, 0.25);
  for (let j = 0; j < 6; j++) {
    a += rnd(-0.5, 0.5);
    x += Math.cos(a) * rnd(18, 34);
    y = y0 + clamp(y - y0 + Math.sin(a) * 8 + rnd(-4, 6), -6, 26);
    p.push([x, y]);
  }
  Q.gcr.push({ p, t: 0, s: Math.random() * 10 });
  G.decals.push({ x: x0 + side * rnd(0, 60), r: rnd(34, 60), c: 'rgba(20,0,18,.5)', l: 8, ml: 8 });
}
function upQTE(dt) {
  const Q = G.qte,
    e = Q.e,
    h = DVH(e),
    w = WZ[0];
  Q.t += dt;
  w.shield = Math.max(w.shield || 0, 0.2);
  if (Math.random() < 0.9) {
    const a = rnd(0, TAU),
      R = rnd(450, 850);
    part(
      'streak',
      h.x + Math.cos(a) * R,
      h.y + Math.sin(a) * R,
      -Math.cos(a) * 800,
      -Math.sin(a) * 800,
      0.6,
      4,
      '#fff0ff',
      { a }
    );
  }
  if (Q.st === 'charge') {
    Q.dome = Math.min(1, Q.t / 1.2);
    G.shake = Math.max(G.shake, 4);
    if (Q.t > 2.4) {
      Q.st = 'runes';
      Q.t = 0;
      Q.next = 0.5;
      dvSfx('beam');
      G.flash = 0.6;
      G.shake = 30;
      banner('MÉGA RAYON !', 'Clique sur les runes pour renforcer ton bouclier !');
    }
  } else if (Q.st === 'runes') {
    Q.next -= dt;
    if (Q.next <= 0 && Q.spawned < Q.n) {
      Q.spawned++;
      Q.next = Q.gap * rnd(0.8, 1.2);
      let a,
        tries = 0;
      do {
        a = rnd(-Math.PI * 0.95, -Math.PI * 0.05);
        tries++;
      } while (tries < 10 && Q.runes.some(r => !r.done && Math.abs(r.a - a) < 0.5));
      const R = 175;
      const r = {
        a,
        x: Q.cx + Math.cos(a) * R,
        y: Q.cy + Math.sin(a) * R,
        t: 0,
        life: Q.life,
        glyph: CX_GLYPH[(Math.random() * CX_GLYPH.length) | 0],
      };
      Q.runes.push(r);
      Q.shards.push({ r, t: 0 });
      dvSfx('tick');
    }
    for (const r of Q.runes) {
      if (r.done) continue;
      r.t += dt;
      if (r.t >= r.life) {
        r.done = 1;
        Q.miss++;
        Q.cracks.push({ a: r.a, seed: Math.random() * 1000 });
        G.shake = 16;
        G.flash = Math.max(G.flash, 0.2);
        dvSfx('crack');
        burst(r.x, r.y, '#ff4a6a', 20, 300);
      }
    }
    G.shake = Math.max(G.shake, 6);
    if (Math.random() < dt * 3) dvSfx('beam');
    qteScorch(dt);
    if (Q.spawned >= Q.n && Q.runes.every(r => r.done)) {
      Q.st = 'fire';
      Q.t = 0;
      dvSfx('beam');
      dvSfx('roar');
      G.shake = 30;
    }
  } else if (Q.st === 'fire') {
    G.shake = Math.max(G.shake, 12);
    qteScorch(dt * 2);
    if (Q.t > 1.3) {
      Q.st = 'end';
      Q.t = 0;
      if (Q.miss >= 3) {
        Q.res = 'broken';
        G.flash = 0.8;
        G.shake = 40;
        dvSfx('shatter');
        for (let i = 0; i < 40; i++)
          part('chunk', Q.cx, Q.cy, rnd(-500, 500), rnd(-600, -100), 1.2, 0, '#9fe3ff', {
            g: 1200,
            w: rnd(6, 14),
            h: rnd(4, 10),
            vr: rnd(-10, 10),
          });
        G.qteHurt = 2;
      } else if (Q.miss === 0) {
        Q.res = 'perfect';
        dvSfx('reflect');
        Q.st = 'counter';
      } else {
        Q.res = 'held';
        sfx('shield');
        Q.st = 'counter';
      }
    }
  } else if (Q.st === 'counter') {
    // the wizard charges a golden spell, sends it up the beam, splits it and blows up the Devourer's face
    const T = Q.t,
      tip = [w.x + 26, Q.cy - 72];
    if (T < 1.1) {
      G.shake = Math.max(G.shake, 5);
      if (Math.random() < 0.8) {
        const a = rnd(0, TAU),
          r = rnd(60, 140);
        part(
          'spark',
          tip[0] + Math.cos(a) * r,
          tip[1] + Math.sin(a) * r,
          -Math.cos(a) * r * 3,
          -Math.sin(a) * r * 3,
          0.3,
          rnd(3, 5),
          '#ffd76e'
        );
      }
      if (!Q.ch) {
        Q.ch = 1;
        sfx('fireup');
      }
    } else if (T < 1.75) {
      if (!Q.go) {
        Q.go = 1;
        sfx('whoosh');
        dvSfx('beam');
        G.shake = 14;
      }
      const f = (T - 1.1) / 0.65;
      Q.orb = [tip[0] + (h.x - tip[0]) * f * f, tip[1] + (h.y - tip[1]) * f * f];
      if (Math.random() < 0.9)
        part('spark', Q.orb[0], Q.orb[1], rnd(-80, 80), rnd(40, 160), 0.4, rnd(3, 6), '#fff3b0');
    } else if (!Q.boom) {
      Q.boom = 1;
      Q.dome = 0.6;
      e.dv.mouthT = 0.15;
      const pc = Q.res === 'perfect' ? 0.08 : 0.04,
        d = Math.round(e.max * pc);
      e.hp = Math.max(e.max * 0.03, e.hp - d);
      e.dv.hurt = 1;
      e.dv.crack = Math.min(1, e.dv.crack + (Q.res === 'perfect' ? 0.2 : 0.1));
      dvHitFx(e, 999);
      G.flash = 0.45;
      G.shake = 45;
      G.hitstop = 0.12;
      sfx('boom');
      setTimeout(() => sfx('boom'), 120);
      dvSfx('roar');
      for (const [c, n, sp] of [
        ['#fff3b0', 60, 900],
        ['#ffd76e', 50, 700],
        ['#ffffff', 30, 500],
      ])
        burst(h.x, h.y, c, n, sp);
      for (let i = 0; i < 4; i++)
        part('ring', h.x, h.y, 0, 0, 0.5 + i * 0.15, 140 + i * 90, i % 2 ? '#ffffff' : '#ffd76e');
      for (let i = 0; i < 24; i++)
        part(
          'chunk',
          h.x + rnd(-80, 80),
          h.y + rnd(-60, 60),
          rnd(-600, 600),
          rnd(-500, 200),
          1.4,
          0,
          Math.random() < 0.5 ? '#3c0c22' : '#e8dccc',
          { g: 1100, w: rnd(8, 18), h: rnd(6, 12), vr: rnd(-10, 10) }
        );
      txt(h.x, h.y - 80, '-' + d, '#ffd76e', 56);
      light(h.x, h.y, 360, '#ffd76e', 0.4);
    }
    if (T > 2.7) {
      Q.st = 'end';
      Q.t = 0;
    }
  } else if (Q.st === 'end') {
    Q.dome = Math.max(0, 1 - Q.t / 0.8);
    if (Q.t > 1) {
      G.qte = null;
      G.letterbox = 0;
      e.dv.mouthT = 0.15;
      G.firing = false;
      w.shield = 0;
      if (G.qteHurt) {
        const n = Math.min(G.qteHurt, G.hearts > 2 ? 2 : 1);
        G.qteHurt = 0;
        hurtMany(n);
      }
      for (const s of G.eprojs) s.dead = true;
    }
  }
}
function dvHitFx(e, d) {
  if (e.mexT > G.time) return;
  e.mexT = G.time + 0.12;
  e.dv.hurt = 1;
  const h = DVH(e),
    big = d >= 60;
  part(
    'ring',
    h.x + rnd(-20, 20),
    h.y + rnd(-20, 20),
    0,
    0,
    0.35,
    big ? 110 : 60,
    big ? '#ffffff' : '#ffb070'
  );
  burst(h.x, h.y, big ? '#fff3b0' : '#ff9de2', big ? 26 : 12, big ? 520 : 320);
  for (let i = 0; i < (big ? 8 : 3); i++)
    part(
      'fire',
      h.x + rnd(-30, 30),
      h.y + rnd(-30, 30),
      rnd(-200, 200),
      rnd(-200, 100),
      0.5,
      rnd(8, 14),
      'orange'
    );
  if (big) {
    G.shake = Math.max(G.shake, 8);
    sfx('boom');
  }
}
function upCosmetic(dt) {
  for (const p of G.parts) {
    p.l -= dt;
    p.vy += p.g * dt;
    if (p.drag) {
      const f = Math.max(0, 1 - p.drag * dt);
      p.vx *= f;
      p.vy *= f;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    if (p.g > 0 && p.y > GROUND) {
      p.y = GROUND;
      p.vy *= -0.3;
      p.vx *= 0.6;
    }
  }
  G.parts = G.parts.filter(p => p.l > 0);
  for (const t of G.texts) {
    t.l -= dt;
    t.y -= 40 * dt;
  }
  G.texts = G.texts.filter(t => t.l > 0);
  if (G.banner) {
    G.banner.l -= dt;
    if (G.banner.l <= 0) G.banner = null;
  }
  G.shake = Math.max(0, G.shake - dt * 30);
  G.flash = Math.max(0, G.flash - dt * 1.5);
  if (G.boss && G.boss.dv) {
    const V = G.boss.dv;
    V.mouth += (V.mouthT - V.mouth) * Math.min(1, dt * 4);
    for (const s of V.eyes) s.ph += dt * s.sp;
  }
}
function drawQTE() {
  const Q = G.qte;
  if (!Q) return;
  const e = Q.e,
    h = DVH(e),
    t = G.time;
  ctx.save();
  ctx.fillStyle = `rgba(5,0,15,${0.45 * Math.min(1, Q.t * 2 + (Q.st !== 'charge' ? 1 : 0))})`;
  ctx.fillRect(0, 0, W, H);
  // charging orb in the mouth
  const ch = Q.st === 'charge' ? Q.t / 2.4 : 1,
    cr = 40 + 110 * ch + Math.sin(t * 20) * 8;
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(h.x, h.y, 2, h.x, h.y, cr * 2);
  g.addColorStop(0, 'rgba(255,255,255,.95)');
  g.addColorStop(0.3, 'rgba(255,90,170,.8)');
  g.addColorStop(1, 'rgba(120,40,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(h.x, h.y, cr * 2, 0, TAU);
  ctx.fill();
  // the mega laser: it fires from the mouth, crashes on the shield and splits all around it
  const RD = 175 * Q.dome,
    a0 = clamp((Math.atan2(h.y - Q.cy, h.x - Q.cx) + TAU) % TAU, Math.PI + 0.25, TAU - 0.25),
    ix = Q.cx + Math.cos(a0) * RD,
    iy = Q.cy + Math.sin(a0) * RD;
  Q.imp = { a0, ix, iy };
  if (Q.st === 'runes' || Q.st === 'fire' || (Q.st === 'counter' && Q.t < 1.1)) {
    const surge = Q.st === 'fire',
      k = Q.st === 'runes' ? Math.min(1, Q.t / 0.35) : 1,
      W0 = (surge ? 270 : Q.st === 'counter' ? 150 : 175) * k + Math.sin(t * 50) * 10;
    const ang = Math.atan2(iy - h.y, ix - h.x),
      L = Math.hypot(ix - h.x, iy - h.y);
    ctx.save();
    ctx.translate(h.x, h.y);
    ctx.rotate(ang);
    // wavy layered beam, wider at the shield
    for (const [wf, col] of [
      [1.7, 'rgba(176,77,255,.22)'],
      [1, 'rgba(255,70,190,.65)'],
      [0.55, 'rgba(255,170,235,.9)'],
      [0.2, 'rgba(255,255,255,1)'],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const f = i / 24,
          w2 = (W0 * wf * (0.38 + 0.62 * f)) / 2 + Math.sin(t * 40 + f * 18) * 6 * wf;
        i ? ctx.lineTo(f * L, -w2) : ctx.moveTo(0, -w2);
      }
      for (let i = 24; i >= 0; i--) {
        const f = i / 24,
          w2 = (W0 * wf * (0.38 + 0.62 * f)) / 2 + Math.sin(t * 37 + f * 15 + 2) * 6 * wf;
        ctx.lineTo(f * L, w2);
      }
      ctx.closePath();
      ctx.fill();
    }
    // crackling arcs coiling around the beam
    ctx.strokeStyle = 'rgba(255,230,255,.85)';
    ctx.lineWidth = 2.5;
    for (let n = 0; n < 3; n++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const f = i / 20,
          y = Math.sin(f * 14 + t * 30 + n * 2.1) * W0 * 0.45 * (0.4 + 0.6 * f) + rnd(-4, 4);
        i ? ctx.lineTo(f * L, y) : ctx.moveTo(0, y);
      }
      ctx.stroke();
    }
    // energy rings racing along it
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 4;
    for (let r = 0; r < 6; r++) {
      const f = (t * 2.2 + r / 6) % 1,
        wd = Math.max(1, (0.4 + 0.6 * f) * W0 * 0.7);
      /* (W0 can dip below 0 as the beam starts: a negative ellipse threw mid-frame) */ ctx.globalAlpha =
        1 - f * 0.6;
      ctx.beginPath();
      ctx.ellipse(f * L, 0, 10, wd / 2, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // the beam splits and pours down both sides of the dome
    const flow = W0 * 0.32;
    for (const side of [-1, 1]) {
      const aEnd = side < 0 ? Math.PI - 0.02 : TAU + 0.02,
        span = Math.abs(aEnd - a0);
      for (const [wf, col] of [
        [1.6, 'rgba(176,77,255,.3)'],
        [1, 'rgba(255,90,200,.75)'],
        [0.4, 'rgba(255,240,255,.95)'],
      ]) {
        ctx.strokeStyle = col;
        ctx.lineCap = 'round';
        for (let i = 0; i < 10; i++) {
          const f0 = i / 10,
            f1 = (i + 1) / 10,
            w = flow * wf * (1 - f0 * 0.75);
          ctx.lineWidth = Math.max(1, w);
          ctx.beginPath();
          ctx.arc(
            Q.cx,
            Q.cy,
            RD + w * 0.35,
            a0 + (aEnd - a0) * f0,
            a0 + (aEnd - a0) * f1,
            side < 0
          );
          ctx.stroke();
        }
      }
      // ...and keep pouring straight down the walls of the dome to the ground
      for (const [wf, col] of [
        [1.6, 'rgba(176,77,255,.3)'],
        [1, 'rgba(255,90,200,.75)'],
        [0.4, 'rgba(255,240,255,.95)'],
      ]) {
        const w = Math.max(1, flow * wf * 0.3),
          x0 = Q.cx + side * (RD + w * 0.35);
        ctx.strokeStyle = col;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(x0, Q.cy - 2);
        for (let j = 1; j <= 6; j++)
          ctx.lineTo(x0 + side * Math.sin(t * 30 + j * 2) * 2, Q.cy + (90 * j) / 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      for (let j = 0; j < 3; j++) {
        const f = (t * 2.4 + j / 3) % 1;
        ctx.globalAlpha = 1 - f * 0.5;
        ctx.beginPath();
        ctx.arc(Q.cx + side * (RD + flow * 0.12), Q.cy + f * 90, 4 + flow * 0.05, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // bright pulses sliding down the stream
      ctx.fillStyle = '#fff';
      for (let j = 0; j < 4; j++) {
        const f = (t * 1.8 + j / 4) % 1,
          a = a0 + (aEnd - a0) * f,
          r = RD + flow * 0.4;
        ctx.globalAlpha = 1 - f;
        ctx.beginPath();
        ctx.arc(Q.cx + Math.cos(a) * r, Q.cy + Math.sin(a) * r, 5 + flow * 0.12 * (1 - f), 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // splash where it hits the ground
      const gx = Q.cx + side * (RD + flow * 0.15),
        gy = Q.cy + 90,
        bl = 1 + 0.25 * Math.sin(t * 22 + side);
      const sg = ctx.createRadialGradient(gx, gy, 2, gx, gy, (80 + flow * 1.2) * bl);
      sg.addColorStop(0, 'rgba(255,240,255,.95)');
      sg.addColorStop(0.3, 'rgba(255,120,220,.7)');
      sg.addColorStop(1, 'rgba(176,77,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(gx, gy - 6, (80 + flow * 1.2) * bl, (40 + flow * 0.5) * bl, 0, 0, TAU);
      ctx.fill();
      // a column of blast rising from the impact
      const cg2 = ctx.createLinearGradient(gx, gy, gx, gy - 140);
      cg2.addColorStop(0, 'rgba(255,150,230,.6)');
      cg2.addColorStop(1, 'rgba(176,77,255,0)');
      ctx.fillStyle = cg2;
      ctx.beginPath();
      ctx.moveTo(gx - 40 * bl, gy);
      ctx.quadraticCurveTo(gx + side * 20, gy - 80, gx + side * 30 * bl, gy - 150 * bl);
      ctx.quadraticCurveTo(gx + side * 50, gy - 60, gx + 40 * bl, gy);
      ctx.fill();
      if (Math.random() < 0.9)
        part(
          'spark',
          gx,
          gy - 4,
          side * rnd(80, 520),
          rnd(-460, -80),
          0.6,
          rnd(3, 7),
          Math.random() < 0.5 ? '#ff9de2' : '#ffffff',
          { drag: 1.5 }
        );
      if (Math.random() < 0.25)
        part(
          'chunk',
          gx,
          gy - 4,
          side * rnd(60, 300),
          rnd(-420, -160),
          1,
          0,
          Math.random() < 0.5 ? '#2a1830' : '#5a3a6a',
          { g: 1200, w: rnd(5, 11), h: rnd(4, 8), vr: rnd(-10, 10) }
        );
      // ground scorch line spreading outward
      ctx.strokeStyle = 'rgba(255,120,220,.45)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(gx, gy + 6);
      ctx.lineTo(gx + side * (80 + 60 * Math.sin(t * 9)), gy + 8);
      ctx.stroke();
    }
    // the ground breaks up where the beam pours down
    if (Q.gcr) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const c of Q.gcr) {
        const n = Math.max(2, Math.ceil(c.p.length * Math.min(1, c.t / 0.6)));
        for (const [lw, col] of [
          [7, 'rgba(20,0,20,.85)'],
          [3, `rgba(255,110,210,${0.6 + 0.3 * Math.sin(t * 9 + c.s)})`],
        ]) {
          ctx.strokeStyle = col;
          ctx.lineWidth = lw;
          ctx.beginPath();
          for (let j = 0; j < n; j++)
            j ? ctx.lineTo(c.p[j][0], c.p[j][1]) : ctx.moveTo(c.p[j][0], c.p[j][1]);
          ctx.stroke();
        }
      }
    }
    // stray rays deflected off the dome
    ctx.strokeStyle = 'rgba(255,190,240,.75)';
    ctx.lineCap = 'round';
    for (let i = 0; i < (surge ? 5 : 3); i++) {
      const sd = Math.sin(t * 13 + i * 2.7),
        a = a0 + sd * 0.9 + (i % 2 ? 0.3 : -0.3),
        Ln = 120 + 140 * Math.abs(Math.sin(t * 7 + i));
      ctx.lineWidth = 3 + (i % 3) * 2;
      ctx.beginPath();
      ctx.moveTo(ix, iy);
      ctx.lineTo(ix + Math.cos(a) * Ln, iy + Math.sin(a) * Ln);
      ctx.stroke();
    }
    // blast on the impact point
    const fl = ctx.createRadialGradient(ix, iy, 4, ix, iy, W0 * 1.1);
    fl.addColorStop(0, 'rgba(255,255,255,1)');
    fl.addColorStop(0.35, 'rgba(255,130,225,.75)');
    fl.addColorStop(1, 'rgba(120,40,255,0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.arc(ix, iy, W0 * 1.1, 0, TAU);
    ctx.fill();
    for (let i = 0; i < (surge ? 6 : 3); i++) {
      const a = a0 + (Math.PI / 2) * (Math.random() < 0.5 ? -1 : 1) + rnd(-0.4, 0.4);
      part(
        'spark',
        ix,
        iy,
        Math.cos(a) * rnd(200, 600),
        Math.sin(a) * rnd(200, 600) - 100,
        0.45,
        rnd(3, 6),
        i % 2 ? '#ff9de2' : '#ffffff',
        { drag: 2 }
      );
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(255,60,180,${surge ? 0.14 : 0.07})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
  }
  if (Q.st === 'counter') {
    const T = Q.t,
      tip = [WZ[0].x + 26, Q.cy - 72];
    // golden orb charging on the wand
    const orbAt = T < 1.1 ? tip : T < 1.75 ? Q.orb || tip : null,
      rO = T < 1.1 ? 8 + 30 * Math.min(1, T / 0.9) : 38;
    if (T >= 1.1 && T < 1.75 && orbAt) {
      // the beam is pushed back: it stops on the orb and splits around it
      const [ox, oy] = orbAt,
        ang = Math.atan2(oy - h.y, ox - h.x),
        L = Math.hypot(ox - h.x, oy - h.y),
        W1 = 150 + Math.sin(t * 50) * 10;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.rotate(ang);
      for (const [wf, col] of [
        [1.6, 'rgba(176,77,255,.22)'],
        [1, 'rgba(255,70,190,.6)'],
        [0.45, 'rgba(255,200,240,.9)'],
      ]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -W1 * wf * 0.2);
        ctx.lineTo(L - rO, -W1 * wf * 0.5);
        ctx.lineTo(L - rO, W1 * wf * 0.5);
        ctx.lineTo(0, W1 * wf * 0.2);
        ctx.closePath();
        ctx.fill();
      }
      // the two halves bending away around the golden orb
      for (const sd of [-1, 1])
        for (const [wf, rgb, a0] of [
          [1.5, '176,77,255', 0.3],
          [1, '255,90,200', 0.7],
          [0.4, '255,235,250', 0.95],
        ]) {
          ctx.lineCap = 'round';
          const P2 = f => {
            const u = 1 - f,
              x0 = L - rO * 1.3,
              y0 = sd * W1 * 0.15,
              cx = L + rO * 0.6,
              cy = sd * (rO + W1 * 0.5),
              ex = L - 40 + 120,
              ey = sd * (rO + W1 * 1.9);
            return [
              u * u * x0 + 2 * u * f * cx + f * f * ex,
              u * u * y0 + 2 * u * f * cy + f * f * ey,
            ];
          };
          for (let i = 0; i < 10; i++) {
            const f0 = i / 10,
              f1 = (i + 1) / 10,
              [x1, y1] = P2(f0),
              [x2, y2] = P2(f1);
            ctx.strokeStyle = `rgba(${rgb},${a0 * (1 - f0)})`;
            ctx.lineWidth = W1 * wf * 0.4 * (1 - f0 * 0.6) + Math.sin(t * 40 + i) * 3;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }
      ctx.restore();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  // the shield dome: a honeycomb of light over a spinning rune circle, rippling where the laser hits
  if (Q.dome > 0 && Q.res !== 'broken') {
    const R = 175 * Q.dome,
      hit = Q.st === 'runes' || Q.st === 'fire',
      I = Q.imp || { a0: Math.PI * 1.5 },
      ia = I.a0,
      hurt = Math.min(1, Q.cracks.length / 6);
    ctx.save();
    ctx.translate(Q.cx, Q.cy);
    // rune circle on the ground
    ctx.save();
    ctx.translate(0, 90);
    ctx.scale(1, 0.28);
    ctx.globalCompositeOperation = 'lighter';
    const rg = ctx.createRadialGradient(0, 0, R * 0.3, 0, 0, R * 1.15);
    rg.addColorStop(0, 'rgba(120,220,255,.25)');
    rg.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,240,255,.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.05, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.85, 0, TAU);
    ctx.stroke();
    ctx.rotate(t * 0.8);
    ctx.fillStyle = 'rgba(200,250,255,.9)';
    ctx.font = '900 40px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(TAU / 12);
      ctx.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ'[i], 0, -R * 0.95);
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    // body of the dome
    const dg = ctx.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
    dg.addColorStop(0, 'rgba(160,230,255,.04)');
    dg.addColorStop(0.8, `rgba(${(160 + 90 * hurt) | 0},${(230 - 90 * hurt) | 0},255,.2)`);
    dg.addColorStop(1, 'rgba(225,250,255,.6)');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI, 0);
    ctx.lineTo(R, 90);
    ctx.lineTo(-R, 90);
    ctx.closePath();
    ctx.fill();
    // honeycomb, brighter near the impact
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI, 0);
    ctx.lineTo(R, 90);
    ctx.lineTo(-R, 90);
    ctx.closePath();
    ctx.clip();
    const hs = Math.max(12, R / 6.5),
      ixl = Math.cos(ia) * R,
      iyl = Math.sin(ia) * R;
    ctx.lineWidth = 1.6;
    for (let row = -9; row <= 2; row++)
      for (let col = -9; col <= 9; col++) {
        const cx = col * hs * 1.5,
          cy = row * hs * 1.732 + (col & 1 ? hs * 0.866 : 0);
        if (cx * cx + cy * cy > (R + hs) * (R + hs) || cy > 90) continue;
        const d = Math.hypot(cx - ixl, cy - iyl),
          near = hit ? Math.max(0, 1 - d / (R * 0.9)) : 0,
          sh = 0.5 + 0.5 * Math.sin(t * 3 + col * 0.7 + row * 1.1);
        ctx.strokeStyle = `rgba(${(200 + 55 * near) | 0},${(245 - 60 * near) | 0},255,${0.14 + 0.12 * sh + 0.6 * near})`;
        if (near > 0.5) {
          ctx.fillStyle = `rgba(255,170,240,${(near - 0.5) * 0.5 * (0.6 + 0.4 * Math.sin(t * 25 + col))})`;
        }
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          const x = cx + Math.cos(a) * hs * 0.92,
            y = cy + Math.sin(a) * hs * 0.92;
          k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.closePath();
        if (near > 0.5) ctx.fill();
        ctx.stroke();
      }
    // ripples spreading from the impact
    if (hit) {
      ctx.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 3; r++) {
        const f = (t * 1.6 + r / 3) % 1;
        ctx.strokeStyle = `rgba(255,190,245,${0.6 * (1 - f)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(ixl, iyl, f * R * 1.6, 0, TAU);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    // glowing rim
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(150,230,255,${0.35 + 0.15 * Math.sin(t * 5)})`;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI, 0);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(230,252,255,.95)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,245,255,.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.93, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    // light streaks sliding over the glass
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const sa = Math.PI + ((t * 0.4) % 1) * Math.PI;
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.8, sa, sa + 0.25);
    ctx.stroke();
    // a beam of magic from the wand tip to the top of the dome
    const w = WZ[0],
      wx = w.x - Q.cx + 26,
      wy = -72;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(160,235,255,${0.5 + 0.3 * Math.sin(t * 20)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    for (let i = 1; i <= 8; i++) {
      const f = i / 8;
      ctx.lineTo(wx + (0 - wx) * f + rnd(-5, 5), wy + (-R - wy) * f);
    }
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    // cracks
    ctx.strokeStyle = 'rgba(255,90,120,.95)';
    ctx.lineWidth = 3;
    for (const c of Q.cracks) {
      let x = Math.cos(c.a) * R,
        y = Math.sin(c.a) * R;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i < 6; i++) {
        const f = 1 - i / 7,
          j = Math.sin(c.seed + i * 3.1) * 0.25;
        x = Math.cos(c.a + j) * R * f;
        y = Math.sin(c.a + j) * R * f;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  // the golden counter-spell, drawn over the dome
  if (Q.st === 'counter') {
    const T = Q.t,
      tip = [WZ[0].x + 26, Q.cy - 72],
      orbAt = T < 1.1 ? tip : T < 1.75 ? Q.orb || tip : null,
      rO = T < 1.1 ? 10 + 38 * Math.min(1, T / 0.9) : 46;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (orbAt) {
      const [ox, oy] = orbAt;
      const og = ctx.createRadialGradient(ox, oy, 2, ox, oy, rO * 3);
      og.addColorStop(0, 'rgba(255,255,230,1)');
      og.addColorStop(0.3, 'rgba(255,215,110,.85)');
      og.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = og;
      ctx.beginPath();
      ctx.arc(ox, oy, rO * 3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,170,.9)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(ox, oy, rO * (1.3 + i * 0.35), rO * (0.5 + i * 0.15), t * (3 + i) + i, 0, TAU);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath();
      ctx.arc(ox, oy, rO * 0.7, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      if (T < 1.1) {
        ctx.strokeStyle = 'rgba(255,220,120,.7)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + t * 4,
            r1 = 90 - ((t * 140 + i * 20) % 80);
          ctx.beginPath();
          ctx.moveTo(ox + Math.cos(a) * r1, oy + Math.sin(a) * r1);
          ctx.lineTo(ox + Math.cos(a) * (r1 - 16), oy + Math.sin(a) * (r1 - 16));
          ctx.stroke();
        }
      }
      if (T >= 1.1) {
        ctx.strokeStyle = 'rgba(255,230,140,.8)';
        ctx.lineWidth = rO * 0.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(tip[0] + (ox - tip[0]) * 0.6, tip[1] + (oy - tip[1]) * 0.6);
        ctx.stroke();
      }
    }
    if (T >= 1.75) {
      // the big golden explosion on its face
      const f = Math.min(1, (T - 1.75) / 0.9),
        r = 80 + f * 420;
      const eg = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, r);
      eg.addColorStop(0, `rgba(255,255,240,${1 - f})`);
      eg.addColorStop(0.35, `rgba(255,215,110,${0.85 * (1 - f)})`);
      eg.addColorStop(1, 'rgba(255,120,40,0)');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,240,170,${1 - f})`;
      ctx.lineWidth = 14 * (1 - f) + 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, r * 0.9, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + 0.2,
          L2 = r * (0.8 + 0.4 * Math.sin(i * 3));
        ctx.strokeStyle = `rgba(255,250,210,${0.8 * (1 - f)})`;
        ctx.lineWidth = 6 * (1 - f) + 1;
        ctx.beginPath();
        ctx.moveTo(h.x + Math.cos(a) * r * 0.2, h.y + Math.sin(a) * r * 0.2);
        ctx.lineTo(h.x + Math.cos(a) * L2, h.y + Math.sin(a) * L2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // runes to click
  for (const r of Q.runes) {
    if (r.done) continue;
    const k = r.t / r.life,
      pul = 1 + Math.sin(t * 14) * 0.06;
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.fillStyle = 'rgba(20,10,40,.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pul, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffd76e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 34 * pul, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = k > 0.7 ? '#ff4a6a' : '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 34 + 46 * (1 - k), 0, TAU);
    ctx.stroke();
    ctx.fillStyle = '#ffd76e';
    ctx.font = '900 34px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.glyph, 0, 2);
    ctx.restore();
  }
  if (Q.st === 'runes' || Q.st === 'charge') {
    ctx.fillStyle = '#fff';
    ctx.font = '900 26px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(0,0,0,.7)';
    const s =
      Q.st === 'charge'
        ? 'Le Dévoreur prépare une super attaque…'
        : 'Clique sur les runes ! ' + Q.made + ' / ' + Q.n;
    ctx.strokeText(s, W / 2, H - 40);
    ctx.fillText(s, W / 2, H - 40);
  }
  ctx.restore();
}

/* ----- mort du Dévoreur ----- */
function devourerDeath(e) {
  G.boss = null;
  G.slowmo = 2.5;
  G.hitstop = 0.3;
  G.flash = 0.5;
  G.shake = 40;
  G.letterbox = 7;
  const V = e.dv;
  G.dvDeath = { t: 0, x: e.x, y: e.y, h: e.h, V, popped: 0, boomed: false, star: false };
  for (const o of G.enemies)
    if (!o.dead && o !== e) {
      if (EK[o.kind].part) {
        o.dead = true;
        burst(o.x, o.y, '#ff4a6a', 30, 400);
      } else {
        o.dead = true;
        burst(o.x, o.y - o.h / 2, '#c9a6ff', 16, 260);
        for (let i = 0; i < 4; i++)
          part(
            'smoke',
            o.x,
            o.y - o.h / 2,
            rnd(-60, 60),
            rnd(-80, -10),
            0.8,
            rnd(14, 24),
            'rgba(200,180,255,.5)'
          );
      }
    }
  for (const s of G.eprojs) s.dead = true;
  dvSfx('death');
}
function upDevDeath(dt) {
  const D = G.dvDeath;
  if (!D || D.done) return;
  D.t += dt;
  const hx = D.x,
    hy = D.y - D.h / 2,
    V = D.V;
  // eyes pop one after the other
  const want = Math.min(V.eyes.length, Math.floor((D.t / 2.4) * V.eyes.length));
  while (D.popped < want) {
    const s = V.eyes[D.popped++];
    s.dead = 1;
    const x = hx + s.x,
      y = hy + s.y;
    burst(x, y, '#ff4a6a', 10, 220);
    for (let i = 0; i < 4; i++)
      part('drop', x, y, rnd(-120, 120), rnd(-200, 0), 1, 4, '#9d5cff', { g: 900 });
    if (D.popped % 4 === 0) sfx('pop');
  }
  V.crack = Math.min(1, D.t / 2.5);
  G.shake = Math.max(G.shake, D.t < 3.2 ? 10 : 0);
  if (D.t > 3.2 && !D.boomed) {
    D.boomed = true;
    G.flash = 1;
    G.shake = 50;
    dvSfx('implode');
    for (let i = 0; i < 160; i++) {
      const a = rnd(0, TAU),
        v = rnd(200, 1100);
      part(
        'star',
        hx,
        hy,
        Math.cos(a) * v,
        Math.sin(a) * v,
        rnd(1.2, 2.6),
        rnd(4, 9),
        ['#fff07a', '#ffffff', '#9fe3ff', '#ff9de2', '#c39bff'][i % 5],
        { drag: 0.8 }
      );
    }
    part('sring', hx, hy, 0, 0, 1, 900, '#ffffff');
    part('sring', hx, hy, 0, 0, 1.4, 600, '#ffd76e');
  }
  if (D.t > 4.4 && !D.star) {
    D.star = true;
    banner("Le Dévoreur d'Étoiles est vaincu !", '');
    sfx('win');
  }
  if (D.t > 6.5) D.done = true;
}
function drawDevDeath() {
  const D = G.dvDeath;
  if (!D || D.done) return;
  const fake = {
    x: D.x + rnd(-1, 1) * (D.t < 3.2 ? 8 : 0),
    y: D.y,
    h: D.h,
    dv: D.V,
    shielded: false,
    dying: D.t,
  };
  if (D.t < 3.2) {
    const k = D.t > 2.4 ? 1 - (D.t - 2.4) / 0.8 : 1;
    ctx.save();
    ctx.translate(fake.x, fake.y - D.h / 2);
    ctx.scale(k, k);
    ctx.translate(-fake.x, -(fake.y - D.h / 2));
    drawDevourer(fake);
    ctx.restore();
  }
  if (D.t > 3.0 && D.t < 6.5) {
    // a new star is born where the heart was
    const hx = D.x,
      hy = D.y - D.h / 2,
      k = Math.min(1, (D.t - 3) / 1),
      f = D.t > 5.5 ? 1 - (D.t - 5.5) : 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.max(0, f);
    const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, 160 * k);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,240,170,.7)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(hx, hy, 160 * k, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,230,.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI + G.time * 0.3;
      ctx.beginPath();
      ctx.moveTo(hx - Math.cos(a) * 220 * k, hy - Math.sin(a) * 220 * k);
      ctx.lineTo(hx + Math.cos(a) * 220 * k, hy + Math.sin(a) * 220 * k);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/* ----- dessin ----- */
// ---------- Star Devourer art (v3.3.1): a colossal mass of flesh torn open onto deep space ----------
let DVSPACE = null;
function dvSpace() {
  // a cached piece of deep space (nebulas, stars, tiny galaxies) seen through the tears in its flesh
  if (DVSPACE) return DVSPACE;
  const cv = document.createElement('canvas');
  cv.width = 1400;
  cv.height = 900;
  const c = cv.getContext('2d'),
    R = seeded(4242);
  const g = c.createLinearGradient(0, 0, 0, 900);
  g.addColorStop(0, '#04020f');
  g.addColorStop(1, '#0a0420');
  c.fillStyle = g;
  c.fillRect(0, 0, 1400, 900);
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, r, col] of [
    [300, 260, 380, '40,180,220'],
    [1000, 300, 420, '220,40,160'],
    [700, 650, 360, '90,60,255'],
    [1200, 760, 300, '40,220,180'],
    [150, 720, 300, '255,90,120'],
  ]) {
    const ng = c.createRadialGradient(x, y, 10, x, y, r);
    ng.addColorStop(0, `rgba(${col},.32)`);
    ng.addColorStop(0.5, `rgba(${col},.1)`);
    ng.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = ng;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  for (let i = 0; i < 900; i++) {
    const x = R() * 1400,
      y = R() * 900,
      s = R() < 0.92 ? R() * 1.2 + 0.3 : R() * 2 + 1.5;
    c.fillStyle = ['#ffffff', '#cfe6ff', '#ffd6f0', '#fff3c0'][(R() * 4) | 0];
    c.globalAlpha = 0.4 + R() * 0.6;
    c.beginPath();
    c.arc(x, y, s, 0, TAU);
    c.fill();
    if (s > 2.4) {
      c.strokeStyle = 'rgba(255,255,255,.5)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(x - s * 4, y);
      c.lineTo(x + s * 4, y);
      c.moveTo(x, y - s * 4);
      c.lineTo(x, y + s * 4);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  for (let gi = 0; gi < 6; gi++) {
    const gx = 120 + R() * 1160,
      gy = 100 + R() * 700,
      gr = 30 + R() * 40,
      ga = R() * TAU;
    c.save();
    c.translate(gx, gy);
    c.rotate(ga);
    c.scale(1, 0.45);
    for (let i = 0; i < 160; i++) {
      const f = i / 160,
        a = f * TAU * 2.2 + (i % 2) * Math.PI,
        rr = f * gr;
      c.fillStyle = `rgba(${(200 + 55 * (1 - f)) | 0},${(180 + 60 * (1 - f)) | 0},255,${0.7 * (1 - f)})`;
      c.beginPath();
      c.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.4 * (1 - f) + 0.4, 0, TAU);
      c.fill();
    }
    const cg = c.createRadialGradient(0, 0, 1, 0, 0, gr * 0.4);
    cg.addColorStop(0, 'rgba(255,250,220,.9)');
    cg.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(0, 0, gr * 0.4, 0, TAU);
    c.fill();
    c.restore();
  }
  DVSPACE = cv;
  return cv;
}
// where the flesh is torn open (relative to the body centre): x, y, half-width, half-height, tilt
const DV_TEARS = [
  [-440, 30, 82, 40, 0.5],
  [440, 50, 82, 40, -0.5],
  [-330, 268, 62, 22, 0.15],
  [340, 262, 62, 22, -0.15],
  [-470, -110, 60, 30, 0.3],
  [480, -95, 62, 30, -0.3],
  [-250, -60, 56, 26, 0.1],
];
function dvTearPath(c, x, y, w, h, a, seed, open) {
  const R = seeded(seed),
    n = 18;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const f = i / n,
      u = Math.cos(f * TAU),
      v = Math.sin(f * TAU),
      j = 0.78 + R() * 0.38,
      px = u * w,
      py = v * h * open * Math.pow(Math.abs(Math.cos(f * TAU * 0.5)), 0) * j;
    const ca = Math.cos(a),
      sa = Math.sin(a);
    c.lineTo(x + px * ca - py * sa, y + px * sa + py * ca);
  }
  c.closePath();
}
function dvTear(c, x, y, w, h, a, seed, open, t, bodyX, bodyY) {
  if (open <= 0.02) return;
  // deep space seen through the wound, drifting slowly (parallax)
  c.save();
  dvTearPath(c, x, y, w, h, a, seed, open);
  c.clip();
  // only the part of the starfield behind this wound is copied (copying the whole picture for each wound is slow)
  const sp = dvSpace(),
    dx = -700 + Math.sin(t * 0.05 + seed) * 60 - x * 0.35,
    dy = -450 + Math.cos(t * 0.04 + seed) * 40 - y * 0.35,
    bw = Math.max(w, h) * 1.3 + 12;
  const sx = clamp(x - bw - dx, 0, 1400 - 2 * bw),
    sy = clamp(y - bw - dy, 0, 900 - 2 * bw);
  c.drawImage(sp, sx, sy, 2 * bw, 2 * bw, x - bw, y - bw, 2 * bw, 2 * bw);
  c.globalCompositeOperation = 'lighter';
  const ig = c.createRadialGradient(x, y, 2, x, y, w);
  ig.addColorStop(0, 'rgba(255,120,220,0)');
  ig.addColorStop(0.75, 'rgba(255,60,170,.12)');
  ig.addColorStop(1, 'rgba(255,90,200,.55)');
  c.fillStyle = ig;
  c.fillRect(x - w * 1.3, y - w * 1.3, w * 2.6, w * 2.6);
  c.restore();
  // glowing torn edge, then the ragged lip of flesh
  c.save();
  c.lineJoin = 'round';
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(255,80,190,${0.45 + 0.25 * Math.sin(t * 3 + seed)})`;
  c.lineWidth = 10;
  dvTearPath(c, x, y, w, h, a, seed, open);
  c.stroke();
  c.globalCompositeOperation = 'source-over';
  c.strokeStyle = '#3a0a1e';
  c.lineWidth = 5;
  c.stroke();
  c.strokeStyle = 'rgba(255,170,200,.45)';
  c.lineWidth = 1.5;
  c.stroke();
  // sticky strands of flesh stretched across the wound
  const R = seeded(seed * 7);
  c.strokeStyle = 'rgba(120,30,60,.85)';
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const u = (R() - 0.5) * 1.4 * w,
      sag = (8 + R() * 12) * open;
    c.lineWidth = 1.5 + R() * 2.5;
    const ca = Math.cos(a),
      sa = Math.sin(a),
      p1 = [u - 10, -h * open * 0.8],
      p2 = [u + 10, h * open * 0.8],
      tr = ([px, py]) => [x + px * ca - py * sa, y + px * sa + py * ca],
      A = tr(p1),
      B = tr(p2),
      M = tr([u + sag, 0]);
    c.beginPath();
    c.moveTo(A[0], A[1]);
    c.quadraticCurveTo(M[0], M[1], B[0], B[1]);
    c.stroke();
  }
  c.restore();
}
// a wet eye with lids: r = radius, (lx, ly) = where it looks (unit), o = how open, mad = red iris
function dvEye(c, r, lx, ly, o, mad, t, seed) {
  // socket
  c.fillStyle = 'rgba(20,2,10,.75)';
  c.beginPath();
  c.ellipse(0, r * 0.08, r * 1.5, r * 1.12, 0, 0, TAU);
  c.fill();
  const lidC = '#4a1026';
  if (o <= 0.04) {
    c.fillStyle = lidC;
    c.beginPath();
    c.ellipse(0, 0, r * 1.32, r * 0.95, 0, 0, TAU);
    c.fill();
    c.strokeStyle = '#12030a';
    c.lineWidth = Math.max(1.5, r * 0.1);
    c.beginPath();
    c.moveTo(-r * 1.2, 0);
    c.quadraticCurveTo(0, r * 0.35, r * 1.2, 0);
    c.stroke();
    return;
  }
  c.save();
  c.beginPath();
  c.ellipse(0, 0, r * 1.25, r * o, 0, 0, TAU);
  c.clip();
  const wg = c.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.1, 0, 0, r * 1.3);
  wg.addColorStop(0, '#fff8ef');
  wg.addColorStop(0.7, '#f0d6cc');
  wg.addColorStop(1, '#b86a7a');
  c.fillStyle = wg;
  c.fillRect(-r * 1.3, -r, r * 2.6, r * 2);
  if (r > 9) {
    c.strokeStyle = 'rgba(190,20,60,.55)';
    c.lineWidth = Math.max(0.8, r * 0.04);
    const R = seeded(seed);
    for (let v = 0; v < 6; v++) {
      const a = R() * TAU;
      c.beginPath();
      c.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r);
      c.quadraticCurveTo(
        Math.cos(a + 0.3) * r * 0.9,
        Math.sin(a + 0.3) * r * 0.75,
        Math.cos(a + 0.15) * r * 0.62,
        Math.sin(a + 0.15) * r * 0.55
      );
      c.stroke();
    }
  }
  const ix = lx * r * 0.42,
    iy = ly * r * 0.3,
    ir = r * 0.6;
  const ig = c.createRadialGradient(ix, iy, ir * 0.15, ix, iy, ir);
  if (mad) {
    ig.addColorStop(0, '#ffd0a0');
    ig.addColorStop(0.45, '#ff3b4b');
    ig.addColorStop(1, '#5a0010');
  } else {
    ig.addColorStop(0, '#fff2a0');
    ig.addColorStop(0.45, '#f0a020');
    ig.addColorStop(1, '#6a2a06');
  }
  c.fillStyle = ig;
  c.beginPath();
  c.arc(ix, iy, ir, 0, TAU);
  c.fill();
  if (r > 12) {
    c.strokeStyle = mad ? 'rgba(255,200,160,.35)' : 'rgba(255,240,180,.35)';
    c.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      c.beginPath();
      c.moveTo(ix + Math.cos(a) * ir * 0.35, iy + Math.sin(a) * ir * 0.35);
      c.lineTo(ix + Math.cos(a) * ir * 0.92, iy + Math.sin(a) * ir * 0.92);
      c.stroke();
    }
  }
  c.fillStyle = '#05000a';
  c.beginPath();
  c.ellipse(ix + lx * r * 0.05, iy, ir * 0.2, ir * 0.78, 0, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.9)';
  c.beginPath();
  c.ellipse(ix - ir * 0.38, iy - ir * 0.42, ir * 0.2, ir * 0.13, -0.5, 0, TAU);
  c.fill();
  c.restore();
  // heavy lids
  c.fillStyle = lidC;
  c.beginPath();
  c.ellipse(0, -r * o * 0.98, r * 1.34, r * 0.5, 0, Math.PI, 0);
  c.lineTo(r * 1.3, -r * o * 0.6);
  c.quadraticCurveTo(0, -r * o * 1.35, -r * 1.3, -r * o * 0.6);
  c.closePath();
  c.fill();
  c.strokeStyle = '#12030a';
  c.lineWidth = Math.max(1.5, r * 0.1);
  c.beginPath();
  c.ellipse(0, 0, r * 1.25, r * o, 0, 0, TAU);
  c.stroke();
  c.strokeStyle = 'rgba(255,150,180,.35)';
  c.lineWidth = Math.max(1, r * 0.06);
  c.beginPath();
  c.ellipse(0, 0, r * 1.25, r * o, 0, Math.PI * 1.15, Math.PI * 1.85);
  c.stroke();
}
// a tapered tentacle along a quadratic curve, with suckers on its inner side
function dvTentacle(c, sx, sy, mx, my, ex, ey, w0, side, t, seed, dark) {
  const N = 22,
    pts = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N,
      u = 1 - f;
    pts.push([u * u * sx + 2 * u * f * mx + f * f * ex, u * u * sy + 2 * u * f * my + f * f * ey]);
  }
  // curl at the tip
  const [lx, ly] = pts[N],
    [px, py] = pts[N - 1];
  let a = Math.atan2(ly - py, lx - px);
  for (let i = 1; i <= 6; i++) {
    a += side * 0.45;
    const st = 14 - i * 1.6;
    const [qx, qy] = pts[pts.length - 1];
    pts.push([qx + Math.cos(a) * st, qy + Math.sin(a) * st]);
  }
  const M = pts.length - 1,
    L = [],
    Rr = [];
  for (let i = 0; i <= M; i++) {
    const [x, y] = pts[i],
      [x2, y2] = pts[Math.min(M, i + 1)],
      [x0, y0] = pts[Math.max(0, i - 1)],
      dx = x2 - x0,
      dy = y2 - y0,
      d = Math.hypot(dx, dy) || 1,
      w = Math.max(2, (w0 * Math.pow(1 - i / M, 0.85)) / 2);
    L.push([x - (dy / d) * w, y + (dx / d) * w]);
    Rr.push([x + (dy / d) * w, y - (dx / d) * w]);
  }
  c.beginPath();
  L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (let i = M; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]);
  c.closePath();
  const g = c.createLinearGradient(sx, sy, ex, ey);
  g.addColorStop(0, dark ? '#14030c' : '#2a0818');
  g.addColorStop(1, dark ? '#2a0a1e' : '#5a1636');
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#0a0106';
  c.lineWidth = 3;
  c.stroke();
  // rim light on the outer edge
  const outer = side > 0 ? Rr : L;
  c.strokeStyle = dark ? 'rgba(180,60,140,.25)' : 'rgba(255,110,190,.5)';
  c.lineWidth = 3;
  c.beginPath();
  outer.slice(0, M - 4).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  // ring creases
  c.strokeStyle = 'rgba(0,0,0,.3)';
  c.lineWidth = 2;
  for (let i = 2; i < N; i += 2) {
    c.beginPath();
    c.moveTo(L[i][0], L[i][1]);
    c.lineTo(Rr[i][0], Rr[i][1]);
    c.stroke();
  }
  // suckers
  const inner = side > 0 ? L : Rr;
  for (let i = 2; i < N; i += 2) {
    const [x, y] = inner[i],
      [cx, cy] = pts[i],
      s = Math.max(2, w0 * 0.12 * (1 - i / M));
    const qx = x * 0.75 + cx * 0.25,
      qy = y * 0.75 + cy * 0.25;
    c.fillStyle = dark ? '#6a3050' : '#e0a0b8';
    c.beginPath();
    c.arc(qx, qy, s, 0, TAU);
    c.fill();
    c.fillStyle = dark ? '#2a0818' : '#7a2848';
    c.beginPath();
    c.arc(qx, qy, s * 0.5, 0, TAU);
    c.fill();
  }
}
function dvBodyPath(c, t, rx, ry, cr) {
  // lumpy body outline (centre 0,0) that breathes
  c.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * TAU,
      rr =
        1 +
        Math.sin(a * 7 + t * 1.5) * 0.03 +
        Math.sin(a * 3 - t * 0.7) * 0.04 +
        Math.sin(a * 13 + 1) * 0.012 +
        (cr ? Math.sin(a * 23) * 0.02 * cr : 0);
    c.lineTo(Math.cos(a) * rx * rr, Math.sin(a) * ry * rr);
  }
  c.closePath();
}
let DVB = null;
function dvBodyBase(crack, HS) {
  const key = Math.round(crack * 10) + '|' + (HS ? HS.f : '');
  if (DVB && DVB.key === key) return DVB.cv;
  const rx = 600,
    ry = 360,
    cv = (DVB && DVB.cv) || document.createElement('canvas');
  cv.width = rx * 2 + 60;
  cv.height = ry * 2 + 60;
  let c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, rx + 30, ry + 30);
  if (HS && HS.f) c = tintCtx(c, HS.f);
  const cr = Math.round(crack * 10) / 10;
  const bg = c.createRadialGradient(0, 80, 40, 0, 20, 640);
  bg.addColorStop(0, '#6a1a3a');
  bg.addColorStop(0.35, '#3c0c22');
  bg.addColorStop(0.75, '#1c0412');
  bg.addColorStop(1, '#0a0108');
  c.fillStyle = bg;
  dvBodyPath(c, 0, rx, ry, cr);
  c.fill();
  c.save();
  dvBodyPath(c, 0, rx, ry, 0);
  c.clip();
  c.strokeStyle = 'rgba(0,0,0,.4)';
  c.lineWidth = 8;
  for (let i = 0; i < 9; i++) {
    const f = 0.35 + i * 0.075,
      a0 = 0.4 + i * 0.7;
    c.beginPath();
    c.ellipse(0, 40, rx * f, ry * f, 0, a0, a0 + 1.3 + Math.sin(i) * 0.4);
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,140,180,.2)';
  c.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const f = 0.35 + i * 0.075,
      a0 = 0.4 + i * 0.7;
    c.beginPath();
    c.ellipse(0, 34, rx * f, ry * f, 0, a0 + 0.1, a0 + 1.1);
    c.stroke();
  }
  const sg = c.createLinearGradient(0, -ry, 0, 0);
  sg.addColorStop(0, 'rgba(255,190,220,.12)');
  sg.addColorStop(1, 'rgba(255,190,220,0)');
  c.fillStyle = sg;
  c.fillRect(-rx, -ry, rx * 2, ry);
  c.restore();
  dvBodyPath(c, 0, rx, ry, cr);
  c.lineWidth = 10;
  c.strokeStyle = '#06000a';
  c.stroke();
  DVB = { key, cv };
  return cv;
}
function drawDevourer(e) {
  const V = e.dv || { ph: 1, t: 0, eyes: [], mouth: 0.2, crack: 0, intro: 0, hurt: 0 },
    t = G.time,
    sh = e.shielded,
    h = DVH(e);
  const k = V.intro > 0 ? 1 - V.intro / DV_INTRO : 1;
  const w = WZ[0],
    wx = w.x,
    wy = GROUND - 90;
  ctx.save();
  const rise = V.intro > 0 ? clamp((k - 0.45) / 0.35, 0, 1) : 1,
    ease = 1 - Math.pow(1 - rise, 3);
  const bodyY = h.y - 120 - (1 - ease) * 520,
    rx = 600,
    ry = 360;
  // 1) the void swirling behind it
  ctx.save();
  ctx.translate(h.x, h.y - 80);
  ctx.globalAlpha = 0.5 * Math.max(0.2, ease);
  for (let i = 0; i < 7; i++) {
    ctx.rotate(t * 0.04 + 0.9);
    const g = ctx.createLinearGradient(0, 0, 760, 0);
    g.addColorStop(0, 'rgba(255,60,150,0)');
    g.addColorStop(0.4, i % 2 ? 'rgba(60,170,220,.22)' : 'rgba(160,40,200,.3)');
    g.addColorStop(1, 'rgba(20,0,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(360, -140, 800, -50);
    ctx.quadraticCurveTo(380, 50, 0, 0);
    ctx.fill();
  }
  ctx.restore();
  // 2) broken worlds orbiting it
  ctx.save();
  ctx.translate(h.x, bodyY);
  ctx.globalAlpha = ease;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + t * 0.06,
      R2 = 660 + Math.sin(i * 7) * 50,
      x = Math.cos(a) * R2,
      y = Math.sin(a) * R2 * 0.42 - 40,
      s = 6 + ((i * 37) % 5) * 4,
      behind = Math.sin(a) < 0;
    if (!behind) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a * 2 + i);
    ctx.fillStyle = '#2a1a30';
    ctx.beginPath();
    for (let j = 0; j < 7; j++) {
      const b = (j / 7) * TAU,
        q = s * (0.7 + ((i * 13 + j * 7) % 5) * 0.08);
      ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,220,255,.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, -2.4, -0.6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // 3) colossal tentacles hanging to the ground (far ones darker)
  if (ease > 0.05)
    for (let i = 5; i >= 0; i--) {
      const s = i % 2 ? 1 : -1,
        lay = i >> 1,
        base = 250 + lay * 110,
        sx = h.x + s * base,
        sy = bodyY + 140;
      const ex = h.x + s * (500 + lay * 150 + Math.sin(t * 0.6 + i) * 40),
        ey = sy + (GROUND - sy + 10) * ease;
      const mx = (sx + ex) / 2 + s * 140 + Math.sin(t * 0.9 + i * 2) * 60,
        my = (sy + ey) / 2 + Math.cos(t * 0.7 + i) * 40;
      dvTentacle(ctx, sx, sy, mx, my, ex, ey, 96 - lay * 18, s, t, i, lay === 2);
    }
  // 4) the body: wine-dark flesh, folded and veined, with a crown of bone along the top
  ctx.save();
  ctx.translate(h.x, bodyY);
  ctx.globalAlpha = Math.max(ease, V.intro > 0 ? 0 : 1);
  // crown of bone spikes behind the top edge
  for (let i = 0; i < 15; i++) {
    const f = i / 14,
      a = Math.PI * (1.12 + 0.76 * f),
      mid = 1 - Math.abs(f - 0.5) * 2,
      L = 70 + 120 * mid + (i % 2) * 30,
      bx = Math.cos(a) * rx * 0.93,
      by = Math.sin(a) * ry * 0.93,
      oa = a + (f - 0.5) * 0.5;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(oa + Math.PI / 2);
    const sg = ctx.createLinearGradient(0, 0, 0, -L);
    sg.addColorStop(0, '#3a2a2e');
    sg.addColorStop(0.6, '#a8968c');
    sg.addColorStop(1, '#e8dccc');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-16 - mid * 8, 10);
    ctx.quadraticCurveTo(-8, -L * 0.5, (f - 0.5) * 30, -L);
    ctx.quadraticCurveTo(10, -L * 0.45, 16 + mid * 8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#120408';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40,20,20,.5)';
    ctx.lineWidth = 1.5;
    for (let r = 1; r < 4; r++) {
      ctx.beginPath();
      ctx.moveTo(-12 + r * 2, -L * r * 0.2);
      ctx.lineTo(10 - r * 2, -L * r * 0.2 - 4);
      ctx.stroke();
    }
    ctx.restore();
  }
  // the flesh itself (gradient, folds, sheen, outline) is drawn once into a cached picture, then only breathes
  const sb = 1 + 0.012 * Math.sin(t * 1.5);
  ctx.scale(sb, sb);
  ctx.drawImage(dvBodyBase(V.crack || 0, hardSkin(e)), -rx - 30, -ry - 30);
  ctx.save();
  dvBodyPath(ctx, 0, rx, ry, 0);
  ctx.clip();
  // veins that pulse with the heartbeat
  const beat = 0.5 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 4.2)), 8);
  ctx.lineCap = 'round';
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + 0.2;
    let x = Math.cos(a) * 120,
      y = 120 + Math.sin(a) * 80;
    const pts = [[x, y]];
    for (let j = 1; j < 8; j++) {
      x += Math.cos(a + Math.sin(i * 3 + j) * 0.6) * 64;
      y += Math.sin(a + Math.sin(i * 5 + j) * 0.6) * 40;
      pts.push([x, y]);
    }
    for (const [lw, col] of [
      [7, `rgba(20,0,10,.5)`],
      [3.5, `rgba(255,40,110,${0.25 + 0.45 * beat})`],
    ]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      pts.forEach(([px, py], j) => (j ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
    }
  }
  // the wounds onto space: more of them open as the fight goes on
  const nT = V.dying ? 7 : V.ph >= 3 ? 7 : V.ph >= 2 ? 5 : 3;
  DV_TEARS.forEach(([x, y, tw, th, ta], i) => {
    if (i >= nT && !e.dying) return;
    const op =
      (0.75 +
        0.15 * Math.sin(t * 1.3 + i) +
        0.25 * (V.crack || 0) +
        (e.dying ? Math.min(1, e.dying / 2) * 0.6 : 0)) *
      Math.min(1, ease * 1.2);
    dvTear(ctx, x, y, tw * (1 + 0.3 * (V.crack || 0)), th, ta, i * 31 + 5, op, t);
  });
  // cracks of light (rage / death)
  if (V.crack > 0) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(255,230,190,${0.5 + 0.4 * Math.sin(t * 9)})`;
    ctx.lineWidth = 2 + 4 * V.crack;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3;
      let x = 0,
        y = 120;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let j = 1; j < 2 + 6 * V.crack; j++) {
        x += Math.cos(a + Math.sin(i * 7 + j) * 0.8) * 60;
        y += Math.sin(a + Math.sin(i * 2 + j) * 0.8) * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  // rim light
  dvBodyPath(ctx, 0, rx, ry, Math.round((V.crack || 0) * 10) / 10);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 4;
  ctx.strokeStyle = `rgba(255,90,180,${0.35 + 0.2 * Math.sin(t * 2)})`;
  ctx.stroke();
  ctx.restore();
  // clusters of eyes, all staring at you
  for (const s of V.eyes) {
    if (s.dead) continue;
    const o = s.open * (V.intro > 0 ? clamp((k - 0.6) * 4, 0, 1) : 1);
    const ax = wx - (h.x + s.x),
      ay = wy - (bodyY + s.y),
      ad = Math.hypot(ax, ay) || 1;
    ctx.save();
    ctx.translate(s.x, s.y);
    dvEye(ctx, s.r, ax / ad, ay / ad, o, V.ph >= 3, t, (s.x * 7 + s.y) | 0);
    ctx.restore();
  }
  ctx.restore();
  // 5) the maw: a lamprey mouth with rings of hooked teeth, and the swallowed star burning deep inside
  const mo = V.mouth || 0.15,
    mw = 70 + 120 * mo,
    mh = 170 + 40 * mo;
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.globalAlpha = ease;
  // fleshy lips with radial creases
  const lg = ctx.createRadialGradient(0, 0, mh * 0.6, 0, 0, mh + 50);
  lg.addColorStop(0, '#8a2a4a');
  lg.addColorStop(0.7, '#4a1026');
  lg.addColorStop(1, 'rgba(30,4,16,0)');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(0, 0, mw + 46, mh + 46, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,0,10,.6)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (mw + 4), Math.sin(a) * (mh + 4));
    ctx.lineTo(Math.cos(a + 0.03) * (mw + 36), Math.sin(a + 0.03) * (mh + 36));
    ctx.stroke();
  }
  // throat going down into darkness
  const mg = ctx.createRadialGradient(0, 0, 4, 0, 0, mh);
  mg.addColorStop(0, '#000');
  mg.addColorStop(0.5, '#1a0210');
  mg.addColorStop(0.85, '#5a0a2a');
  mg.addColorStop(1, '#8a1a3a');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.ellipse(0, 0, mw, mh, 0, 0, TAU);
  ctx.fill();
  // the swallowed star at the bottom of the throat
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.2),
    hr = 34 + 6 * pulse + (V.hurt || 0) * 10;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, hr * 3);
  cg.addColorStop(0, sh ? 'rgba(220,180,255,.6)' : 'rgba(255,255,240,1)');
  cg.addColorStop(0.25, sh ? 'rgba(160,90,255,.4)' : `rgba(255,${(200 + 40 * pulse) | 0},120,.9)`);
  cg.addColorStop(1, 'rgba(255,80,40,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, hr * 3, 0, TAU);
  ctx.fill();
  if (!sh) {
    ctx.strokeStyle = 'rgba(255,240,200,.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI + t * 0.3,
        L = hr * (2.4 + Math.sin(t * 5 + i) * 0.6);
      ctx.beginPath();
      ctx.moveTo(-Math.cos(a) * L, -Math.sin(a) * L);
      ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L);
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.fillStyle = sh ? '#5a3a8a' : '#fff6d8';
  ctx.beginPath();
  ctx.arc(0, 0, hr * 0.62, 0, TAU);
  ctx.fill();
  if (!sh) {
    ctx.fillStyle = `rgba(255,${(150 + 60 * pulse) | 0},60,.8)`;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + t * 2;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * hr * 0.6,
        Math.sin(a) * hr * 0.6,
        hr * 0.12 * (1 + Math.sin(t * 7 + i)),
        0,
        TAU
      );
      ctx.fill();
    }
  }
  // rings of hooked teeth, the deeper ones darker and smaller, turning in opposite ways
  for (let ring = 3; ring >= 0; ring--) {
    const f = 1 - ring * 0.2,
      n = 18 - ring * 3,
      dark = ring * 0.18;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * 0.18 * (ring % 2 ? -1 : 1) + ring * 0.3,
        x = Math.cos(a) * mw * f,
        y = Math.sin(a) * mh * f,
        inx = -Math.cos(a),
        iny = -Math.sin(a),
        Lt = (26 - ring * 3) * (0.8 + 0.3 * mo),
        bw = 9 - ring;
      const tg = ctx.createLinearGradient(x, y, x + inx * Lt, y + iny * Lt);
      tg.addColorStop(
        0,
        `rgb(${(120 - dark * 80) | 0},${(90 - dark * 60) | 0},${(90 - dark * 60) | 0})`
      );
      tg.addColorStop(
        1,
        `rgb(${(250 - dark * 160) | 0},${(240 - dark * 160) | 0},${(225 - dark * 150) | 0})`
      );
      ctx.fillStyle = tg;
      ctx.beginPath();
      ctx.moveTo(x - iny * bw, y + inx * bw);
      ctx.quadraticCurveTo(
        x + inx * Lt * 0.5 - iny * bw * 0.2,
        y + iny * Lt * 0.5 + inx * bw * 0.2,
        x + inx * Lt + iny * 5,
        y + iny * Lt - inx * 5
      );
      ctx.quadraticCurveTo(
        x + inx * Lt * 0.4 + iny * bw * 0.6,
        y + iny * Lt * 0.4 - inx * bw * 0.6,
        x + iny * bw,
        y - inx * bw
      );
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(20,0,8,.6)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  ctx.strokeStyle = '#12030a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, 0, mw, mh, 0, 0, TAU);
  ctx.stroke();
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,120,170,.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, mw + 6, mh + 6, 0, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
  // drool hanging from the lower lip
  ctx.strokeStyle = 'rgba(230,170,210,.55)';
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * mw * 0.4,
      y0 = mh * 0.92 - Math.abs(x) * 0.2,
      L = 30 + 26 * Math.sin(t * 1.3 + i * 2) + 20;
    ctx.lineWidth = 3 - i * 0.4;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.quadraticCurveTo(x + Math.sin(t * 2 + i) * 8, y0 + L * 0.6, x, y0 + L);
    ctx.stroke();
    ctx.fillStyle = 'rgba(230,170,210,.6)';
    ctx.beginPath();
    ctx.arc(x, y0 + L, 3.5, 0, TAU);
    ctx.fill();
  }
  if (sh) {
    // a veined membrane closes over the star, with runes of protection
    ctx.fillStyle = `rgba(110,30,90,${0.62 + 0.1 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, hr * 1.9, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,90,160,.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        Math.cos(a + 0.4) * hr,
        Math.sin(a + 0.4) * hr,
        Math.cos(a) * hr * 1.9,
        Math.sin(a) * hr * 1.9
      );
      ctx.stroke();
    }
    ctx.strokeStyle = `rgba(220,170,255,${0.6 + 0.3 * pulse})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 8]);
    ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.arc(0, 0, hr * 1.9, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ecd8ff';
    ctx.font = '900 18px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - t * 0.6;
      ctx.fillText(
        CX_GLYPH[(i * 3) % CX_GLYPH.length],
        Math.cos(a) * hr * 1.9,
        Math.sin(a) * hr * 1.9
      );
    }
  }
  if (V.inhale > 0) {
    ctx.strokeStyle = 'rgba(255,215,110,.9)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 10]);
    ctx.lineDashOffset = t * 60;
    ctx.beginPath();
    ctx.ellipse(0, 0, mw + 50, mh + 50, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  // 2b) the worlds passing in front
  ctx.save();
  ctx.translate(h.x, bodyY);
  ctx.globalAlpha = ease;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + t * 0.06,
      R2 = 660 + Math.sin(i * 7) * 50,
      x = Math.cos(a) * R2,
      y = Math.sin(a) * R2 * 0.42 - 40,
      s = 8 + ((i * 37) % 5) * 5;
    if (Math.sin(a) < 0) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a * 2 + i);
    ctx.fillStyle = '#3a2440';
    ctx.beginPath();
    for (let j = 0; j < 7; j++) {
      const b = (j / 7) * TAU,
        q = s * (0.7 + ((i * 13 + j * 7) % 5) * 0.08);
      ctx.lineTo(Math.cos(b) * q, Math.sin(b) * q);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0a0410';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,140,200,.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.8, -2.4, -0.6);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  // intro: one giant eye opens in the dark before the body comes down
  if (V.intro > 0) {
    const eo = clamp((k - 0.12) / 0.2, 0, 1) * (1 - clamp((k - 0.5) / 0.12, 0, 1));
    ctx.fillStyle = `rgba(0,0,0,${0.85 * (1 - clamp((k - 0.5) / 0.3, 0, 1))})`;
    ctx.fillRect(0, 0, W, H);
    if (eo > 0) {
      const look = k < 0.3 ? Math.sin(t * 3) : clamp((wx - h.x) / 600, -1, 1);
      ctx.save();
      ctx.translate(h.x, h.y - 40);
      ctx.scale(2.2, 2.2);
      dvEye(ctx, 100, look, 0.3, eo, false, t, 99);
      ctx.restore();
    }
  }
  ctx.restore();
}
function drawVoidPart(e) {
  const D = EK[e.kind],
    t = G.time,
    k = e.grow == null ? 1 : e.grow;
  if (D === EK.vEye && e.laser > 0) {
    // aim line of the eye laser
    const w = WZ[0],
      wy = GROUND - 80,
      a = 0.35 + 0.4 * Math.sin(t * 20);
    ctx.save();
    ctx.strokeStyle = `rgba(255,40,80,${a})`;
    ctx.lineWidth = 2 + (1 - e.laser / 1.4) * 4;
    ctx.setLineDash([16, 10]);
    ctx.lineDashOffset = -t * 120;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(w.x, wy);
    ctx.stroke();
    ctx.restore();
  }
  if (D === EK.vEye && e.beam > 0) {
    const w = WZ[0];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = `rgba(255,60,120,${e.beam * 2.5})`;
    ctx.lineWidth = 46;
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.lineTo(w.x, GROUND - 80);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${e.beam * 2.5})`;
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(k, k);
  if (D === EK.vEye) {
    // a big eye bulging out of a torn, toothed socket of flesh
    ctx.fillStyle = '#2a0616';
    ctx.beginPath();
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU,
        r = (i % 2 ? 66 : 74) + Math.sin(i * 3.1) * 4;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.82);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0a0106';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = '#d8c8b8';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.13,
        x = Math.cos(a) * 62,
        y = Math.sin(a) * 50;
      ctx.beginPath();
      ctx.moveTo(x + Math.sin(a) * 6, y - Math.cos(a) * 5);
      ctx.lineTo(x * 0.8, y * 0.8);
      ctx.lineTo(x - Math.sin(a) * 6, y + Math.cos(a) * 5);
      ctx.fill();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,90,170,.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 70, 57, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.restore();
    {
      const w = WZ[0],
        an = Math.atan2(GROUND - 80 - e.y, w.x - e.x),
        o = e.stun > 0 ? 0.25 : 0.85 + 0.1 * Math.sin(t * 2 + e.x);
      dvEye(
        ctx,
        40,
        Math.cos(an),
        Math.sin(an),
        o,
        e.laser > 0 || (G.boss && G.boss.dv && G.boss.dv.ph >= 3),
        t,
        e.x | 0
      );
    }
    if (e.swing > 0 || e.laser > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,60,120,${Math.max(e.swing || 0, e.laser > 0 ? 0.4 + 0.3 * Math.sin(t * 20) : 0)})`;
      ctx.beginPath();
      ctx.arc(0, 0, 58, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    if (e.slamT > 0) {
      // whip: the tentacle lashes across the ground onto the wizard
      const k = 1 - e.slamT / 0.7,
        reach = k < 0.25 ? k / 0.25 : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4,
        wx = (WZ[0].x - e.x) * reach,
        ap = -260 * (1 - reach) - 60;
      ctx.restore();
      ctx.save();
      ctx.translate(e.x, e.y);
      const pt = f => {
          const x = wx * f,
            y =
              ap * Math.sin(Math.PI * f * 0.9) * (1 - f * 0.4) + (f > 0.85 ? (f - 0.85) * 160 : 0);
          return [x, Math.min(0, y)];
        },
        kk = 0;
      for (const [lw, col] of [
        [56, '#12031f'],
        [42, '#3a1260'],
        [16, '#8a4cff'],
      ]) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const [x, y] = pt(i / 24);
          const taper = 1 - (i / 24) * 0.55;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#e0c2ff';
      for (let i = 2; i < 22; i += 2) {
        const [x, y] = pt(i / 24);
        ctx.beginPath();
        ctx.arc(x, y + 14, 6 * (1 - i / 30), 0, TAU);
        ctx.fill();
      }
      if (k > 0.2 && k < 0.45) {
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath();
        ctx.ellipse(wx, -4, 120 * (k - 0.2) * 5, 18, 0, 0, TAU);
        ctx.fill();
      }
      if (k > 0.2 && k < 0.3 && !e.slamFx) {
        e.slamFx = 1;
        for (let i = 0; i < 16; i++)
          part(
            'chunk',
            WZ[0].x + rnd(-60, 60),
            GROUND - 6,
            rnd(-300, 300),
            rnd(-420, -120),
            1,
            0,
            '#2a1040',
            { g: 1100, w: rnd(5, 10), h: rnd(4, 8), vr: rnd(-10, 10) }
          );
      }
      if (k > 0.9) e.slamFx = 0;
      ctx.restore();
      return;
    }
    const up = e.wind > 0 ? 1 - e.wind / 2.2 : 0,
      lean = WZ[0].x - e.x > 0 ? 1 : -1,
      H2 = 300 + up * 60;
    if (e.wind > 0) {
      ctx.save();
      ctx.translate(WZ[0].x - e.x, 0);
      ctx.fillStyle = `rgba(255,40,60,${0.25 + 0.25 * Math.sin(t * 16)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 140, 24, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,40,60,.9)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    // cracked ground where it comes out
    ctx.fillStyle = '#05000a';
    ctx.beginPath();
    ctx.ellipse(0, 4, 74, 15, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1830';
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 26;
      ctx.beginPath();
      ctx.moveTo(x - 10, 6);
      ctx.lineTo(x + (i % 2 ? 4 : -4), -10 - (i % 3) * 5);
      ctx.lineTo(x + 10, 6);
      ctx.fill();
    }
    const sw = f => Math.sin(t * 2.5 + f * 5) * 22 * f + lean * up * f * f * 150;
    dvTentacle(
      ctx,
      0,
      0,
      sw(0.5) - lean * 20,
      -H2 * 0.5,
      sw(1),
      -H2,
      96,
      -lean,
      t,
      (e.x | 0) % 97,
      false
    );
    // an eye at the tip
    ctx.save();
    ctx.translate(sw(1), -H2 + 4);
    dvEye(ctx, 15, lean, 0.3, 0.9, false, t, 7);
    ctx.restore();
  }
  ctx.restore();
  if (e.hp < e.max) {
    const bw = 80,
      y = e.y - (D === EK.vEye ? 72 : 350);
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(e.x - bw / 2, y, bw, 8);
    ctx.fillStyle = '#ff4a6a';
    ctx.fillRect(e.x - bw / 2, y, bw * Math.max(0, e.hp / e.max), 8);
  }
}
