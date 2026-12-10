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
    txt(e.x, e.y - e.h - 30, 'Immunisé !', '#cfd6e6', 24);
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
    txt(
      e.x,
      e.y - e.h - 60,
      A.weak === 'fire' ? 'Armure de glace brisée !' : 'Croûte de lave brisée !',
      '#ffd76e',
      34
    );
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
    txt(
      e.x,
      e.y - e.h - 40,
      brk ? (A.weak === 'fire' ? 'Ça fond !' : 'Ça craque !') : 'Armure !',
      brk ? '#ffd76e' : '#cfd6e6',
      brk ? 26 : 20
    );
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
    txt(
      e.x,
      e.y - e.h - 50,
      weak === 'fire' ? 'La glace repousse !' : 'La lave durcit !',
      '#cfd6e6',
      28
    );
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
    txt(e.x, e.y - e.h - 46, 'Super efficace !', D.weak === 'fire' ? '#ffb36b' : '#9fe3ff', 26);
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
                : 24,
      rot: 0,
      sky: y < 80,
    });
  }
}
function upEProjs(dt) {
  const w = WZ[0],
    wx = w.x,
    wy = GROUND - 80;
  for (const s of G.eprojs) {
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
        txt(s.x, s.y - 30, 'BOUM ! Paré !', '#9fe3ff', 24);
        sfx('boom');
        if ((p.pierce || 0) > 0) p.pierce--;
        else end(p, s.x, s.y, 'air');
        break;
      }
    }
    if (s.dead) continue;
    if (Math.hypot(s.x - wx, s.y - wy) < s.r + 44) {
      s.dead = true;
      if (w.shield > 0) {
        txt(wx + 40, wy - 90, 'BLOQUÉ !', '#9fe3ff', 26);
        sfx('shield');
        burst(s.x, s.y, '#9fe3ff', 16, 260);
      } else {
        burst(s.x, s.y, s.kind === 'fire' ? '#ff8a3d' : '#ffffff', 24, 320);
        hurtWizard();
      }
      continue;
    }
    if (s.y > GROUND - 6 || s.x < -60 || s.x > W + 60) {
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
      ctx.strokeStyle = '#6b4220';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(14, 0);
      ctx.stroke();
      ctx.fillStyle = '#cfd6e6';
      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(12, -6);
      ctx.lineTo(12, 6);
      ctx.fill();
      ctx.fillStyle = '#ff6464';
      ctx.fillRect(-24, -4, 6, 8);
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
      ctx.fillStyle = '#d8f4ff';
      ctx.beginPath();
      ctx.moveTo(0, 30);
      ctx.lineTo(-9, -14);
      ctx.lineTo(0, -22);
      ctx.lineTo(9, -14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#6fb8e8';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (s.kind === 'slime') {
      const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, s.r);
      g.addColorStop(0, '#d8ffc8');
      g.addColorStop(1, '#3aa83a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.r * 1.1, s.r * 0.9, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#185a20';
      ctx.lineWidth = 2.5;
      ctx.stroke();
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
  banner(bossName(e), G.hard ? 'Il revient, plus terrible encore !' : 'Le boss arrive !');
  sfx('horn');
  G.shake = 18;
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
          txt(e.x, e.y - e.h - 50, 'MÉGA SAUT !', '#9dff9d', 34);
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
      txt(e.x, e.y - e.h - 40, 'Le roi se divise !', '#9dff9d', 34);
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
      txt(w.x + 80, GROUND - 300, 'Attention, des stalactites !', '#9fe3ff', 26);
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
        txt(e.x, e.y - 220, 'Arrêté !', '#9fe3ff', 34);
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
          txt(w.x, GROUND - 230, 'BLOQUÉ !', '#9fe3ff', 28);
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
        banner('Il roule vers toi !', 'Frappe-le fort pour l’arrêter');
        sfx('rumble');
      }
    }
    if (ratio < 0.35 && !B.adds) {
      B.adds = 1;
      for (let k = 0; k < 3; k++) {
        spawnEnemy('yeti');
        G.enemies[G.enemies.length - 1].x = W + 40 + k * 70;
      }
      txt(e.x, e.y - 220, 'Les yétis viennent aider !', '#eaf6ff', 30);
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
      banner('Le dragon se met en colère !', 'Ses attaques deviennent plus rapides');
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
      while (B.megaK > 0.045) {
        B.megaK -= 0.045;
        const f = 1 - B.mega / 1.5,
          mx = e.x - 80,
          my = e.y - e.h / 2 + 18;
        eShot('fire', mx, my, w.x + 260 - f * 420 + rnd(-30, 30), GROUND - rnd(10, 120));
        const s2 = G.eprojs[G.eprojs.length - 1];
        s2.r = 32;
        s2.vx *= 1.25;
        s2.vy *= 1.25;
      }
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
        txt(e.x - 80, e.y - 160, 'Interrompu !', '#9fe3ff', 34);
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
        B.mega = 1.5;
        B.megaK = 0;
        banner('MÉGA SOUFFLE !', 'Lève ton bouclier !');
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
        txt(e.x - 120, e.y - 150, 'Il prend son souffle !', '#ffb36b', 30);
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
        txt(W / 2, 180, 'Pluie de météorites !', '#ff8a3d', 36);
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
      banner('Il aspire l’énergie !', 'Frappe-le fort pour l’interrompre');
      sfx('rumble');
      B.pat = 'inhaling';
    } else if (B.pat === 'wall') {
      if (B.k === 0) {
        B.k = 1;
        spawnEnemy('flameWall');
        const f = G.enemies[G.enemies.length - 1];
        f.x = W - 40;
        txt(W - 200, GROUND - 220, 'Mur de flammes !', '#ff8a3d', 32);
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
  banner(EK[e.kind].n + ' est vaincu !', 'Incroyable !');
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
    txt(e.x, e.y - e.h - 34, 'Soin !', '#8dff7a', 24);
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
    txt(e.x, e.y - e.h - 34, 'Purification !', '#62f0dd', 24);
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
    txt(e.x, e.y - e.h - 40, 'Garde levée !', '#9fd8ff', 24);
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
    txt(e.x, e.y - e.h - 40, 'Garde brisée !', '#ffd76e', 32);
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
    txt(e.x, e.y - e.h - 40, 'Paré !', '#cfd6e6', 20);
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
const codexUnlocked = () => (ADV.stars.l16 || 0) > 0;
const hardUnlocked = () => (ADV.stars.l16 || 0) > 0;
const curStars = () => (ADV.hard && hardUnlocked() ? ADV.hstars : ADV.stars);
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
const darkUnlocked = () => ((ADV.hstars || {}).l16 || 0) > 0;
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
  G.hearts = G.maxHearts = L.center ? 10 : 5;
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
  if (spellCost(WZ[0]) > playerMana()) {
    G.tip =
      'Ton sort coûte trop cher (' +
      spellCost(WZ[0]) +
      ' / ' +
      playerMana() +
      ' de magie). Gagne des baguettes pour avoir plus de magie ! Ouvre le grimoire pour alléger ton sort.';
    G.tipT = 9;
  }
  updUI();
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
  banner(
    'Vague ' + G.advWave + ' / ' + L.waves.length,
    bosses.length ? 'Attention, le boss arrive !' : 'Les monstres arrivent !'
  );
  updUI();
}
function advWaveDone() {
  const L = G.level;
  if (G.advWave >= L.waves.length) {
    levelWin();
    return;
  }
  banner('Vague ' + G.advWave + ' réussie !', 'La suivante arrive bientôt…');
  sfx('win');
  G.nextT = 7;
  updUI();
}
function levelWin() {
  const L = G.level,
    lost = G.maxHearts - G.hearts,
    stars = lost === 0 ? 3 : lost <= 2 ? 2 : 1;
  const S = G.hard ? ADV.hstars : ADV.stars,
    old = S[L.id] || 0;
  G.newSyms = old ? [] : (UNLOCKS[L.id] || []).slice();
  G.newWand = old ? null : WANDS.find(w => w.at === L.id) || null;
  S[L.id] = Math.max(old, stars);
  store.set('sw_adv', ADV);
  if (!old && !G.hard && L.id === 'l16') G.newSyms.push('codex:', 'hard:');
  if (!old && G.hard && L.id === 'l16') G.newSyms.push('dark:');
  if (L.secret && !ADV.halo) {
    ADV.halo = true;
    store.set('sw_adv', ADV);
    G.newSyms.push('halo:');
  }
  G.over = true;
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
  later(1.2, () => {
    showResult(true, stars, stars > old && old > 0);
    if (G.newSyms.length) buildPalette();
    if (G.newWand) {
      WZ[0].wand = G.newWand.id;
      saveW(WZ[0]);
      renderWands();
    }
  });
}
function levelFail() {
  later(1, () => showResult(false, 0));
}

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
      eShot('void', e.x, e.y, WZ[0].x, GROUND - 80);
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
          txt(e.x, e.y - 60, 'Aveuglé !', '#9fe3ff', 28);
          sfx('shield');
          burst(e.x, e.y, '#ffffff', 20, 300);
        } else if (e.laser <= 0) {
          e.lz = rnd(7, 10);
          e.beam = 0.35;
          G.shake = Math.max(G.shake, 14);
          dvSfx('beam');
          if (WZ[0].shield > 0) {
            txt(WZ[0].x, GROUND - 230, 'BLOQUÉ !', '#9fe3ff', 28);
            sfx('shield');
          } else hurtWizard();
        }
      } else if (!(e.stun > 0)) {
        e.lz -= dt;
        if (e.lz <= 0 && !(V.lzCd > G.time) && !c.dv.parts.some(o => o !== e && o.laser > 0)) {
          V.lzCd = G.time + 2 + 4.5;
          e.laser = 2;
          e.lzDmg = 0;
          txt(e.x, e.y - 64, "L'œil te vise !", '#ff6a8a', 24);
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
        txt(e.x, GROUND - 300, 'Interrompu !', '#9fe3ff', 28);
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
          txt(WZ[0].x, GROUND - 220, 'BLOQUÉ !', '#9fe3ff', 28);
          sfx('shield');
        } else hurtWizard();
        e.atkT = V.ph >= 4 ? 4.6 : 5.4;
      }
    } else if (!(e.stun > 0)) {
      e.atkT -= dt;
      if (e.atkT <= 0) {
        e.wind = 2.2;
        e.windDmg = 0;
        txt(e.x, GROUND - 320, 'Le tentacule se lève !', '#ff6a8a', 24);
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
  txt(W / 2, 120, 'Pluie d’étoiles mortes !', '#d9b8ff', 30);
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
      banner("LE DÉVOREUR D'ÉTOILES", 'Celui qui a avalé le ciel');
    }
    if (V.intro <= 0) {
      V.ph = 1;
      for (const [dx, dy] of [
        [-280, 20],
        [0, -170],
        [280, 20],
      ])
        addVoidPart(e, 'vEye', dx, dy);
      banner('Casse ses yeux !', 'Son cœur est protégé tant que ses yeux sont ouverts');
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
      banner('Le cœur est à découvert !', 'Attention aux tentacules !');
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
    banner(
      'Le Dévoreur se met en rage !',
      'De nouveaux yeux s’ouvrent… et ils tirent des rayons !'
    );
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
    banner('Le cœur est à nu !', 'Frappe maintenant !');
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
      banner('Il se fissure !', 'Encore un effort, grand sorcier !');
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
        for (let i = -2; i <= 2; i++) eShot('void', h.x, h.y + 40, WZ[0].x + i * 160, GROUND - 60);
        dvSfx('spit');
        txt(h.x, h.y + 120, 'PTOOO !', '#ff6a8a', 30);
      }
    } else {
      V.inhaleT -= dt;
      if (V.inhaleT <= 0) {
        V.inhale = 3.6;
        V.mouthT = 1;
        dvSfx('inhale');
        txt(h.x, h.y - 200, 'Il aspire tout ! Tire dans sa gueule !', '#ffd76e', 28);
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
  txt(best.x, best.y - 40, ['Paré !', 'Bien !', 'Super !'][Q.made % 3], '#ffd76e', 26);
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
        txt(r.x, r.y - 40, 'CRAC !', '#ff6a8a', 28);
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
        banner('Le bouclier se brise !', 'Le Dévoreur t’a touché');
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
        banner('PARFAIT !', 'Contre-attaque !');
        dvSfx('reflect');
        Q.st = 'counter';
      } else {
        Q.res = 'held';
        banner('Le bouclier tient !', 'Contre-attaque !');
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
        for (let i = 0; i < n; i++) hurtWizard(true);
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
        wd = (0.4 + 0.6 * f) * W0 * 0.7;
      ctx.globalAlpha = 1 - f * 0.6;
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
  banner("Le Dévoreur d'Étoiles hurle !", '');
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
    banner("Le Dévoreur d'Étoiles est vaincu !", 'Les étoiles sont libres !');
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
    ctx.lineWidth = 3 + (1 - e.laser / 2) * 6;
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

/* ----- sons et musique du Dévoreur ----- */
function dvSfx(k) {
  ensureAudio();
  if (!AC) return;
  const t = AC.currentTime,
    out = sfxBus();
  const osc = (type, f0, f1, dur, vol, delay = 0, filt) => {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t + delay);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + delay + dur);
    g.gain.setValueAtTime(0.0001, t + delay);
    g.gain.exponentialRampToValueAtTime(vol, t + delay + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
    let n = o;
    if (filt) {
      const fl = AC.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = filt;
      o.connect(fl);
      n = fl;
    }
    n.connect(g).connect(out);
    o.start(t + delay);
    o.stop(t + delay + dur + 0.05);
  };
  const noise = (type, f0, f1, dur, vol, delay = 0) => {
    const s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = noiseBuf;
    s.loop = true;
    f.type = type;
    f.Q.value = 3;
    f.frequency.setValueAtTime(f0, t + delay);
    f.frequency.exponentialRampToValueAtTime(f1, t + delay + dur);
    g.gain.setValueAtTime(0.0001, t + delay);
    g.gain.exponentialRampToValueAtTime(vol, t + delay + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
    s.connect(f).connect(g).connect(out);
    s.start(t + delay);
    s.stop(t + delay + dur + 0.05);
  };
  switch (k) {
    case 'roar':
      noise('bandpass', 900, 120, 2.2, 0.5);
      osc('sawtooth', 90, 38, 2.2, 0.22, 0, 500);
      osc('sawtooth', 95, 40, 2.2, 0.18, 0.02, 400);
      osc('square', 60, 30, 2, 0.12, 0.1, 300);
      break;
    case 'drone':
      osc('sawtooth', 36.7, 30, 5, 0.18, 0, 200);
      osc('sawtooth', 51.9, 45, 5, 0.12, 0.5, 260);
      noise('lowpass', 200, 80, 5, 0.25);
      break;
    case 'charge':
      osc('sawtooth', 200, 900, 1.6, 0.06, 0, 2000);
      osc('sine', 400, 1600, 1.6, 0.05);
      break;
    case 'beam':
      noise('bandpass', 3000, 400, 1.2, 0.4);
      osc('sawtooth', 300, 60, 1.2, 0.15, 0, 1500);
      break;
    case 'slam':
      osc('sine', 80, 25, 0.8, 0.5);
      noise('lowpass', 600, 60, 0.6, 0.4);
      break;
    case 'inhale':
      noise('bandpass', 200, 2500, 3.4, 0.25);
      osc('sawtooth', 50, 70, 3.4, 0.08, 0, 300);
      break;
    case 'spit':
      noise('bandpass', 1500, 200, 0.5, 0.4);
      osc('square', 120, 50, 0.4, 0.15);
      break;
    case 'chime':
      for (let i = 0; i < 5; i++)
        osc(
          'sine',
          [1568, 1480, 1245, 1175, 932][i],
          [1568, 1480, 1245, 1175, 932][i] * 0.98,
          1.2,
          0.05,
          i * 0.12
        );
      break;
    case 'tick':
      osc('triangle', 1200, 1500, 0.15, 0.08);
      osc('sine', 600, 600, 0.3, 0.05, 0.05);
      break;
    case 'parry':
      osc('triangle', 880, 1760, 0.25, 0.12);
      osc('sine', 1320, 1320, 0.4, 0.06, 0.05);
      break;
    case 'crack':
      noise('highpass', 4000, 1500, 0.25, 0.35);
      osc('square', 300, 80, 0.3, 0.1);
      break;
    case 'shatter':
      for (let i = 0; i < 6; i++) noise('highpass', 6000 - i * 500, 1500, 0.4, 0.3, i * 0.05);
      osc('sawtooth', 200, 40, 0.8, 0.2);
      break;
    case 'reflect':
      for (let i = 0; i < 4; i++)
        osc('triangle', [523, 659, 784, 1047][i], [523, 659, 784, 1047][i], 0.8, 0.09, i * 0.08);
      noise('bandpass', 400, 3000, 0.8, 0.25);
      break;
    case 'death':
      noise('bandpass', 1200, 80, 3.2, 0.5);
      osc('sawtooth', 140, 25, 3.2, 0.2, 0, 700);
      osc('sawtooth', 147, 27, 3.2, 0.18, 0.05, 600);
      osc('sine', 600, 90, 3, 0.06, 0.2);
      break;
    case 'implode':
      osc('sine', 40, 400, 0.6, 0.4);
      noise('lowpass', 100, 4000, 0.6, 0.5);
      for (let i = 0; i < 5; i++)
        osc(
          'triangle',
          [523, 659, 784, 988, 1047][i],
          [523, 659, 784, 988, 1047][i],
          2.5,
          0.06,
          0.6 + i * 0.1
        );
      break;
  }
}
// boss music: tritone drone, heartbeat, a crooked music box and a choir of minor seconds; it speeds up with each phase
SONGS.devourer = { bpm: 72, horror: 1, chords: [[50, 51, 57]], scale: [86] };
function playHorror(st, t, spb) {
  const b = G.boss && G.boss.dv ? G.boss.dv : { ph: 1 },
    ph = b.ph || 0,
    s = st % 16,
    bar = Math.floor(st / 16) % 4;
  SONGS.devourer.bpm = [64, 72, 80, 92, 100, 118][ph] || 72;
  const choirs = [
      [50, 51, 57],
      [49, 50, 56],
      [47, 48, 54],
      [46, 47, 53],
    ],
    ch = choirs[bar];
  if (s === 0) {
    mnote(NOTE(26), t, spb * 16, 'sawtooth', 0.05, 220);
    mnote(NOTE(32), t, spb * 16, 'sawtooth', 0.04, 200);
    if (bar % 2 === 0 || ph >= 3)
      ch.forEach((n, i) => {
        mnote(NOTE(n), t, spb * 30, 'triangle', 0.025, 900);
        mnote(NOTE(n) * 1.006, t, spb * 30, 'sawtooth', 0.012, 700);
      });
  }
  // heartbeat (lub-dub)
  if (s === 0 || s === 8 * (ph >= 4 ? 1 : 3) || (ph >= 4 && s === 4) || (ph >= 4 && s === 12)) {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(35, t + 0.2);
    g.gain.setValueAtTime(0.3, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    o.connect(g).connect(MG);
    o.start(t);
    o.stop(t + 0.3);
    if (G.boss && G.boss.dv) G.boss.dv.heartbeat = 1;
  }
  if (s === 1 || (ph >= 4 && (s === 5 || s === 13)) || (s === 9 && ph >= 2)) {
    const o = AC.createOscillator(),
      g = AC.createGain();
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(30, t + 0.18);
    g.gain.setValueAtTime(0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(MG);
    o.start(t);
    o.stop(t + 0.25);
  }
  // crooked music box
  const box = [86, 85, 82, 81, 78, 77, 74, 73];
  if (s % 4 === 2 || (ph >= 3 && s % 2 === 0)) {
    const n = box[(st * 3 + bar) % box.length] - (ph >= 5 ? 12 : 0);
    mnote(NOTE(n) * (1 + Math.sin(st) * 0.004), t, spb * 3, 'sine', 0.035);
  }
  // percussion from phase 3
  if (ph >= 3) {
    if (s === 4 || s === 12) mnoise(t, 0.2, 'bandpass', 220, 0.12);
    if (s % 2 === 1) mnoise(t, 0.03, 'highpass', 8000, ph >= 5 ? 0.04 : 0.02);
  }
  if (ph >= 5 && s % 2 === 0)
    mnote(NOTE([62, 65, 68, 71][(st >> 1) % 4]), t, spb * 1.2, 'square', 0.014, 1600);
}
