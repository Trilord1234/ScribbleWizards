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
    hp: 2300,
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
    hp: 3200,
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
    hp: 4300,
    spd: 0,
    w: 220,
    h: 130,
    rad: 86,
    pow: 2,
    fly: 1,
    col: '#e0482c',
    boss: 1,
    imm: BOSSIMM.concat('burn'),
    weak: 'ice',
  },
});
Object.assign(EK, {
  devourer: {
    n: "Le Dévoreur d'Étoiles",
    hp: 6000,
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
    n: 'Œil du Néant',
    hp: 650,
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
  e.kind === 'golem' || !!(EK[e.kind] && (EK[e.kind].boss || EK[e.kind].dummy || EK[e.kind].part));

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
    G.eprojs.push({ kind, x, y, vx, vy, g, r: kind === 'slime' ? 18 : 22, rot: 0 });
  } else {
    const d = Math.hypot(tx - x, ty - y) || 1,
      sp = kind === 'arrow' ? 560 : kind === 'void' ? 250 : 430;
    G.eprojs.push({
      kind,
      x,
      y,
      vx: ((tx - x) / d) * sp,
      vy: ((ty - y) / d) * sp,
      g: 0,
      r: kind === 'arrow' ? 12 : 24,
      rot: 0,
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
      if (Math.hypot(p.x - s.x, p.y - s.y) < p.r + s.r) {
        s.dead = true;
        burst(s.x, s.y, s.kind === 'fire' ? '#ffb36b' : '#e8f6ff', 18, 260);
        txt(s.x, s.y - 30, 'Paré !', '#9fe3ff', 24);
        sfx('pop');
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
        burst(s.x, GROUND - 6, s.kind === 'fire' ? '#ff8a3d' : '#ffffff', 14, 220);
        if (s.kind === 'fire')
          G.decals.push({ x: s.x, r: 40, c: 'rgba(30,10,0,.45)', l: 6, ml: 6 });
      }
    }
  }
  G.eprojs = G.eprojs.filter(s => !s.dead);
}
function drawEProjs() {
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
  banner(EK[e.kind].n, 'Le boss arrive !');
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
        e.jvy = -760;
        e.jy = -1;
        B.hvx = -rnd(110, 160) * slow;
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
    const tx = W - 300 + Math.sin(B.t * 0.7) * 120,
      ty = 330 + Math.sin(B.t * 1.3) * 90;
    e.x += (tx - e.x) * Math.min(1, dt * 1.2 * slow);
    e.y += (ty - e.y) * Math.min(1, dt * 1.5 * slow);
    e.cruise = e.y;
    e.dir = -1;
    B.rain = (B.rain || 5) - dt * slow;
    if (ratio < 0.3 && B.rain <= 0) {
      B.rain = 6;
      txt(W / 2, 200, 'Pluie de feu !', '#ff8a3d', 36);
      G.shake = 14;
      for (let k = 0; k < 7; k++) {
        const x = w.x + rnd(-80, 520);
        later(k * 0.22, () => {
          if (!e.dead) eShot('fire', x + 120, -40, x, GROUND);
        });
      }
    }
    if (e.x < W - 80) {
      B.atk -= dt * slow;
      if (B.atk <= 0) {
        if (ratio < 0.5 && !B.ph) {
          B.ph = 1;
          txt(e.x, e.y - 120, 'Le dragon se met en colère !', '#ff8a3d', 34);
          G.shake = 20;
          sfx('horn');
        }
        B.atk = B.ph ? 1.5 : 2.3;
        e.swing = 1;
        B.n = (B.n || 0) + 1;
        eShot('fire', e.x - 100, e.y - 10, w.x, GROUND - 80);
        if (B.ph) {
          eShot('fire', e.x - 100, e.y - 10, w.x + 90, GROUND - 150);
          eShot('fire', e.x - 100, e.y - 10, w.x - 40, GROUND - 10);
        }
        if (B.ph && B.n % 3 === 0)
          for (let i = 0; i < 2; i++) {
            spawnEnemy('imp');
            const s = G.enemies[G.enemies.length - 1];
            s.x = e.x + rnd(-40, 40);
          }
        sfx('boom');
      }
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
const WORLDS = [
  { id: 'forest', n: 'La forêt enchantée', c: '#6fe36b' },
  { id: 'snow', n: 'Les montagnes gelées', c: '#9fe3ff' },
  { id: 'volcano', n: 'Le volcan du dragon', c: '#ff8a3d' },
  { id: 'void', n: 'Le Néant (stage bonus)', c: '#b04dff', bonus: 1 },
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
  LV_(1, 'Le col glacé', 'open', ['yeti:2 slime:4', 'yeti:3 bat:4'], EK.yeti.tip),
  LV_(
    1,
    'La forteresse de glace',
    'ruins',
    ['knight:2 goblin:3', 'knight:3 shieldgob:3', 'knight:4 yeti:2'],
    EK.knight.tip
  ),
  LV_(
    1,
    'Le cimetière des neiges',
    'open',
    ['specter:3 bat:3', 'specter:4 knight:2', 'specter:5 yeti:2'],
    EK.specter.tip
  ),
  LV_(
    1,
    "L'avalanche",
    'barricade',
    ['yeti:4 shroom:4', 'knight:3 specter:3 golem:1', 'yeti:4 shieldgob:4 golem:1'],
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
  LV_(2, 'Les rivières de lave', 'open', ['imp:5 bat:3', 'imp:6 goblin:4'], EK.imp.tip),
  LV_(
    2,
    'Le pont de basalte',
    'towers',
    ['imp:4 knight:3', 'shieldgob:4 imp:4', 'knight:4 specter:3'],
    'Diablotins et chevaliers ensemble : un sort de glace bien lourd marche sur les deux !'
  ),
  LV_(
    2,
    'La forge des chevaliers',
    'ruins',
    ['knight:5 shroom:4', 'knight:4 golem:2', 'imp:6 specter:4 knight:3'],
    'Les chevaliers sont nombreux : le parpaing, la flèche et la foudre traversent leur armure.'
  ),
  LV_(
    2,
    'Le cratère',
    'barricade',
    ['imp:6 yeti:3 specter:3', 'golem:2 shieldgob:5', 'imp:8 knight:4 golem:2'],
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
];
LEVELS.forEach((L, i) => {
  L.i = i;
  L.id = 'l' + (i + 1);
  L.theme = WORLDS[L.world].id;
  L.mul = 1 + i * 0.11;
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
const wandOwned = id => {
  const w = WANDM[id];
  return !!w && (!w.at || (ADV.stars[w.at] || 0) > 0);
};
const playerMana = () => WANDS.filter(w => wandOwned(w.id)).reduce((a, w) => a + w.mana, 0);
const unlockAt = k => {
  for (const id in UNLOCKS) if (UNLOCKS[id].includes(k)) return +id.slice(1);
  return 0;
};
const unlocked = k =>
  START_SYMS.includes(k) ||
  Object.keys(UNLOCKS).some(id => UNLOCKS[id].includes(k) && (ADV.stars[id] || 0) > 0);
function dropLocked(w) {
  const n = w.layers.length;
  w.layers = w.layers.filter(unlocked);
  if (!unlocked('saw')) w.saw = 0;
  return n - w.layers.length;
}
const curBudget = () =>
  G.mode === 'duel' ? G.budget : G.sub === 'adv' && G.level ? playerMana() : 0;
const lvUnlocked = i => i === 0 || (curStars()[LEVELS[i - 1].id] || 0) > 0;
const totalStars = () => Object.values(curStars()).reduce((a, b) => a + b, 0);

function startLevel(i) {
  const L = LEVELS[i];
  setMode('arena', 'adv');
  G.level = L;
  G.hard = !!(ADV.hard && hardUnlocked());
  G.advWave = 0;
  G.hearts = G.maxHearts = L.center ? 8 : 5;
  G.score = 0;
  G.broken = 0;
  G.boss = null;
  G.eprojs = [];
  const [P, add] = propFactory();
  LAYOUTS[L.layout](add);
  G.props = P;
  applyTheme();
  banner(L.name, 'Monde ' + (L.world + 1) + ' · niveau ' + ((i % 5) + 1));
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
  G.newSyms = old || G.hard ? [] : (UNLOCKS[L.id] || []).slice();
  G.newWand = old || G.hard ? null : WANDS.find(w => w.at === L.id) || null;
  S[L.id] = Math.max(old, stars);
  store.set('sw_adv', ADV);
  if (!old && !G.hard && L.id === 'l16') G.newSyms.push('codex:', 'hard:');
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
    if (G.newWand) renderWands();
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
function devourerIntro(e) {
  e.x = W / 2;
  e.y = 330;
  e.cruise = 330;
  e.shielded = true;
  e.dv = { ph: 1, t: 0, spawn: 3, parts: [] };
  for (const [dx, dy] of [
    [-150, -40],
    [0, -110],
    [150, -40],
  ])
    addVoidPart(e, 'vEye', dx, dy);
}
function addVoidPart(core, kind, dx, dy) {
  spawnEnemy(kind);
  const p = G.enemies[G.enemies.length - 1];
  Object.assign(p, {
    core,
    dx,
    dy,
    x: core.x + dx,
    y: core.y + dy,
    atkT: rnd(1.5, 3),
    wind: 0,
    windDmg: 0,
    grow: 0,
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
  e.grow = Math.min(1, e.grow + dt * 1.5);
  if (D === EK.vEye) {
    e.x = c.x + e.dx + Math.sin(G.time * 1.3 + e.dx) * 14;
    e.y = c.y + e.dy + Math.cos(G.time * 1.7 + e.dx) * 10;
    e.atkT -= dt;
    if (e.atkT <= 0) {
      e.atkT = (c.dv.ph >= 3 ? 3 : 4.2) + rnd(0, 0.8);
      e.swing = 1;
      eShot('void', e.x, e.y, WZ[0].x, GROUND - 80);
      sfx('evil');
    }
  } else {
    // tentacle: rises from the ground at one side and slams the wizard after a wind-up that can be interrupted
    e.x = c.x + e.dx;
    e.y = GROUND;
    if (e.wind > 0) {
      e.wind -= dt;
      if (e.windDmg >= 120) {
        e.wind = 0;
        e.atkT = 3;
        e.stun = 1;
        txt(e.x, GROUND - 280, 'Interrompu !', '#9fe3ff', 28);
        sfx('shield');
      } else if (e.wind <= 0) {
        G.shake = 22;
        sfx('thud');
        part('sring', WZ[0].x, GROUND, 0, 0, 0.5, 220, '#b04dff');
        for (let i = 0; i < 16; i++)
          part(
            'smoke',
            WZ[0].x + rnd(-120, 120),
            GROUND - 10,
            rnd(-200, 200),
            rnd(-150, -40),
            0.8,
            rnd(16, 30),
            'rgba(120,60,200,.5)'
          );
        if (WZ[0].shield > 0) {
          txt(WZ[0].x, GROUND - 220, 'BLOQUÉ !', '#9fe3ff', 28);
          sfx('shield');
        } else hurtWizard();
        e.atkT = c.dv.ph >= 3 ? 3.5 : 5;
      }
    } else if (!(e.stun > 0)) {
      e.atkT -= dt;
      if (e.atkT <= 0) {
        e.wind = 2.2;
        e.windDmg = 0;
        txt(e.x, GROUND - 300, 'Le tentacule se lève !', '#ff6a8a', 24);
        sfx('horn');
      }
    }
  }
}
function upDevourer(e, dt) {
  const V = e.dv;
  V.t += dt;
  e.x = W / 2 + Math.sin(V.t * 0.4) * 30;
  e.y = 330 + Math.sin(V.t * 0.9) * 16;
  V.parts = V.parts.filter(p => !p.dead);
  const r = e.hp / e.max;
  if (V.ph === 1 && !V.parts.length) {
    V.ph = 2;
    e.shielded = false;
    banner('Le cœur est à découvert !', 'Attention aux tentacules !');
    sfx('horn');
    for (const s of [-1, 1]) addVoidPart(e, 'vTent', s * 420, 0);
  }
  if (V.ph === 2 && r < 0.5) {
    V.ph = 3;
    e.shielded = true;
    banner('Le Dévoreur se met en rage !', 'Casse ses nouveaux yeux !');
    sfx('horn');
    G.shake = 25;
    for (const [dx, dy] of [
      [-190, -10],
      [190, -10],
      [-90, -130],
      [90, -130],
    ])
      addVoidPart(e, 'vEye', dx, dy);
  }
  if (V.ph === 3 && !V.parts.some(p => p.kind === 'vEye')) {
    V.ph = 4;
    e.shielded = false;
    banner('Dernier effort !', 'Le cœur est à nu !');
    sfx('win');
  }
  V.spawn -= dt;
  if (
    V.spawn <= 0 &&
    G.enemies.filter(o => !o.dead && !EK[o.kind].boss && !EK[o.kind].part).length < 7
  ) {
    V.spawn = V.ph >= 3 ? 2.8 : 4;
    const k = VOIDADDS[(Math.random() * VOIDADDS.length) | 0] + (Math.random() < 0.15 ? '!' : '');
    spawnEnemy(k);
  }
  if (V.ph >= 4 && Math.random() < dt * 0.6) {
    const x = WZ[0].x + rnd(-260, 260);
    later(0.6, () => {
      if (!e.dead) eShot('void', x, -40, x, GROUND);
    });
  }
}
function drawDevourer(e) {
  const V = e.dv || { ph: 1, t: 0 },
    t = G.time,
    sh = e.shielded;
  ctx.save();
  ctx.translate(e.x, e.y);
  // tentacles behind
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.sin(t * 0.7 + i) * 0.2,
      L = 230 + 40 * Math.sin(t + i);
    ctx.strokeStyle = i % 2 ? '#3a1060' : '#2a0a48';
    ctx.lineWidth = 26 - (i % 3) * 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let k = 1; k <= 6; k++) {
      const f = k / 6,
        w = Math.sin(t * 2 + i * 1.3 + f * 4) * 30 * f;
      ctx.lineTo(Math.cos(a) * L * f - Math.sin(a) * w, Math.sin(a) * L * f + Math.cos(a) * w);
    }
    ctx.stroke();
  }
  // body
  const g = ctx.createRadialGradient(-30, -40, 20, 0, 0, 170);
  g.addColorStop(0, '#5a2a8a');
  g.addColorStop(0.6, '#2a0a48');
  g.addColorStop(1, '#12031f');
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU,
      rr = 150 + Math.sin(a * 5 + t * 2) * 10 + Math.sin(a * 3 - t) * 8;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.9);
  }
  ctx.fill();
  ctx.strokeStyle = '#0a0014';
  ctx.lineWidth = 5;
  ctx.stroke();
  // mouth with teeth
  ctx.fillStyle = '#0a0014';
  ctx.beginPath();
  ctx.ellipse(0, 70, 90, 28 + Math.sin(t * 3) * 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#e8e0f0';
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 20 - 8, 48);
    ctx.lineTo(i * 20, 66);
    ctx.lineTo(i * 20 + 8, 48);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(i * 20 - 8, 92);
    ctx.lineTo(i * 20, 76);
    ctx.lineTo(i * 20 + 8, 92);
    ctx.fill();
  }
  // core
  const pulse = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createRadialGradient(0, -10, 4, 0, -10, 70);
  cg.addColorStop(0, sh ? 'rgba(180,120,255,.5)' : `rgba(255,${(80 + 80 * pulse) | 0},120,.95)`);
  cg.addColorStop(1, 'rgba(120,40,200,0)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, -10, 70, 0, TAU);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = sh ? '#3a1a5a' : '#ff3b6b';
  ctx.beginPath();
  ctx.arc(0, -10, 32, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#0a0014';
  ctx.beginPath();
  ctx.ellipse(0, -10, 8, 26, 0, 0, TAU);
  ctx.fill();
  if (sh) {
    ctx.strokeStyle = `rgba(190,140,255,${0.5 + 0.3 * pulse})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 8]);
    ctx.lineDashOffset = -t * 40;
    ctx.beginPath();
    ctx.arc(0, -10, 52, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawVoidPart(e) {
  const D = EK[e.kind],
    t = G.time,
    k = e.grow == null ? 1 : e.grow;
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.scale(k, k);
  if (D === EK.vEye) {
    ctx.strokeStyle = '#3a1060';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-e.dx * 0.3, -e.dy * 0.5 + 40, -e.dx * 0.6, -e.dy * 0.6 + 20);
    ctx.stroke();
    ctx.fillStyle = '#f0e8ff';
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2a0a48';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,60,90,.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a + 0.3) * 20, Math.sin(a + 0.3) * 20);
      ctx.stroke();
    }
    const w = WZ[0],
      an = Math.atan2(GROUND - 80 - e.y, w.x - e.x);
    ctx.fillStyle = '#ff3b6b';
    ctx.beginPath();
    ctx.arc(Math.cos(an) * 12, Math.sin(an) * 12, 16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0a0014';
    ctx.beginPath();
    ctx.ellipse(Math.cos(an) * 14, Math.sin(an) * 14, 4, 12, 0, 0, TAU);
    ctx.fill();
    if (e.swing > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,80,140,${e.swing})`;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  } else {
    const up = e.wind > 0 ? 1 - e.wind / 2.2 : 0,
      lean = WZ[0].x - e.x > 0 ? 1 : -1,
      H2 = 240 + up * 40;
    if (e.wind > 0) {
      ctx.save();
      ctx.translate(WZ[0].x - e.x, 0);
      ctx.fillStyle = `rgba(255,40,60,${0.25 + 0.25 * Math.sin(t * 16)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 130, 22, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,40,60,.9)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
    const g = ctx.createLinearGradient(0, 0, 0, -H2);
    g.addColorStop(0, '#2a0a48');
    g.addColorStop(1, '#7a3cff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-38, 0);
    for (let i = 0; i <= 10; i++) {
      const f = i / 10,
        sway = Math.sin(t * 2.5 + f * 5) * 18 * f + lean * up * f * f * 120;
      ctx.lineTo(-38 * (1 - f) - 6 + sway, -H2 * f);
    }
    for (let i = 10; i >= 0; i--) {
      const f = i / 10,
        sway = Math.sin(t * 2.5 + f * 5) * 18 * f + lean * up * f * f * 120;
      ctx.lineTo(38 * (1 - f) + 6 + sway, -H2 * f);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#12031f';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#c9a6ff';
    for (let i = 1; i < 8; i++) {
      const f = i / 9,
        sway = Math.sin(t * 2.5 + f * 5) * 18 * f + lean * up * f * f * 120;
      ctx.beginPath();
      ctx.arc(sway + lean * 14 * (1 - f), -H2 * f, 7 * (1 - f) + 3, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
  if (e.hp < e.max) {
    const bw = 70,
      y = e.y - (D === EK.vEye ? 56 : 290);
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(e.x - bw / 2, y, bw, 7);
    ctx.fillStyle = '#ff4a6a';
    ctx.fillRect(e.x - bw / 2, y, bw * Math.max(0, e.hp / e.max), 7);
  }
}
