/* Scribble Wizards — dark-army.js
   5.0.0: the Mage noir as a summoner: his army of creatures (summon, AI, raising, power-ups) and its drawing. */
/* ---------- dark army ---------- */
// The Mage noir is a summoner (5.0.0): his spells raise and power up a little army of creatures.
// - « Armée des morts »: a limit for each kind (MK.max: 6 families of spiders, 4 bats, 3 skeletons… 1 giant), shown by the round
//   badges under his feet; a monster beaten by dark magic (or by a creature) sometimes stands up again as a skeleton (a bat if it flew).
// - each creature has its own attack (ATK, below), and each summoning drawing its own creature (CALL).
// - creatures rise in 0.45 s (dark circle on the ground + pop); dark spells power them up (fire, ice, life, rally, haste, longer life).
// The creature numbers are in MK (projectiles.js), the texts in DARK / DSTK (data.js), the rest of the tuning in BAL.
// The game calls DKM by name: summon / upMinion (projectiles.js), dmgEnemy (died), hitEnemy (tag), chew (chew), end
// (goes / impact), the minion loop of the render (onGround: ground creatures are drawn behind the monsters) and
// drawWizard (pips). drawMinion is defined here (its creature drawings are drawMinionArt, art-creatures.js).
const DKM = (function () {
  const BAL = {
    raiseP: 0.25, // chance that a monster beaten by dark magic stands up again
    biteRaise: 1, // … beaten by the Crâne mordeur (or while it bites)
    raiseWin: 1.5, // s: the dark hit must be this recent
    raiseGap: 0.5, // s between two raises of the same wizard
    lifeMax: 1.5, // life can be stretched up to ×1.5 by Cœur noir / Sablier maudit
    perCast: 2, // creatures of one kind per impact
    rise: 0.45, // s of summon animation (does not act, does not age)
    buffR: 260, // px around the impact for the fire / ice / life buffs
    buffT: 5, // s of fire / ice buff
    rallyT: 4, // s of rally (Vortex, Danse macabre)
    hasteT: 4,
    hasteMul: 1.5,
    frozenMul: 1.5, // creatures hit frozen monsters harder
    callGap: 0.6, // s between two creatures called by the same drawing (CALL)
    zombieStun: 0.5,
    giantDmg: 26, // (= MK.giant.dmg: its stamp)
    giantR: 105,
    mageMul: 0.08, // creatures hit a wizard (duel) for 8 % (their numbers stay near the old duel range)
  };

  /* ======================= sounds (the game's synths, spell channel) ======================= */
  {
    const P = () => ({ out: AU.o || AU.sw }),
      nz = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, Object.assign(P(), o)),
      th = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, Object.assign(P(), o)),
      tn = (t, f0, f1, d, v, o) => auTone(t, f0, f1, d, v, Object.assign(P(), o)),
      vr = () => 0.9 + Math.random() * 0.2;
    Object.assign(SFX, {
      // a dark circle opens: a low whoosh going up, then a little « pop »
      summon: t => {
        const k = vr();
        nz(t, 0.35, 'bandpass', 400, 1800, 0.13, { a: 0.08, q: 2 });
        tn(t, 110 * k, 220 * k, 0.32, 0.1, { w: 'triangle' });
        tn(t + 0.36, 520 * k, 900 * k, 0.07, 0.12, { w: 'sine' });
      },
      // a bony rattle (skeleton raised, « Debout ! »)
      rattle: t => {
        for (let i = 0; i < 4; i++)
          nz(t + i * 0.045, 0.03, 'bandpass', 3200 * vr(), 2400, 0.12, { q: 6 });
      },
      // the giant stamps
      gstomp: t => {
        th(t, 90 * vr(), 35, 0.35, 0.42);
        nz(t, 0.25, 'lowpass', 900, 200, 0.2);
      },
      // rally horn (Vortex / Danse macabre)
      rally: t => {
        tn(t, 196, 196, 0.16, 0.1, { w: 'square', lp: 1200 });
        tn(t + 0.16, 262, 262, 0.26, 0.11, { w: 'square', lp: 1200 });
      },
    });
    // the attacks: a web, a bone, a shout, a flame, a howl, a ray, a splash, a tongue, a gulp (short and soft: they come often)
    Object.assign(SFX, {
      webshot: t => {
        nz(t, 0.09, 'bandpass', 2600 * vr(), 900, 0.07, { q: 3 });
        tn(t, 900 * vr(), 300, 0.07, 0.035, { w: 'triangle' });
      },
      bonet: t => {
        nz(t, 0.05, 'bandpass', 1900 * vr(), 1200, 0.13, { q: 5 });
        tn(t, 640 * vr(), 480, 0.05, 0.05, { w: 'triangle' });
      },
      boo: t => {
        tn(t, 300 * vr(), 520, 0.16, 0.1, { w: 'sine' });
        tn(t + 0.15, 520, 240, 0.4, 0.11, { w: 'sine' });
      },
      impf: t => {
        nz(t, 0.22, 'bandpass', 700 * vr(), 1900, 0.12, { a: 0.03, q: 1.4 });
      },
      howl: t => {
        tn(t, 330 * vr(), 620, 0.14, 0.06, { w: 'triangle' });
        tn(t + 0.13, 620, 520, 0.26, 0.06, { w: 'triangle' });
      },
      dkray: t => {
        tn(t, 1300 * vr(), 260, 0.42, 0.07, { w: 'sawtooth', lp: 2200 });
        nz(t, 0.4, 'bandpass', 3000, 800, 0.06, { q: 2 });
      },
      splosh: t => {
        nz(t, 0.16, 'lowpass', 1100 * vr(), 260, 0.15);
        tn(t, 260 * vr(), 120, 0.12, 0.09, { w: 'sine' });
      },
      tongue: t => {
        tn(t, 220 * vr(), 900, 0.16, 0.08, { w: 'sine' });
        nz(t + 0.16, 0.06, 'bandpass', 1500, 700, 0.12, { q: 2 });
      },
      gulp: t => {
        tn(t, 420 * vr(), 130, 0.12, 0.16, { w: 'sine' });
        tn(t + 0.12, 150, 90, 0.12, 0.14, { w: 'sine' });
      },
    });
    for (const k of [
      'summon',
      'rattle',
      'gstomp',
      'rally',
      'webshot',
      'bonet',
      'boo',
      'impf',
      'howl',
      'dkray',
      'splosh',
      'tongue',
      'gulp',
    ])
      SPELL_SFX.add(k);
  }

  // (the texts are in DARK / DSTK, data.js, renderDarkBook, ui.js, the page and the wardrobe card)

  /* ======================= army: count, summon, feedback ======================= */
  let slotN = 0;
  // the creatures of one kind that a wizard has (and the oldest of them)
  function ofKind(own, kind) {
    let n = 0,
      o = null;
    for (const m of G.minions)
      if (m.own === own && m.kind === kind && m.life > 0) {
        n++;
        if (!o || m.born < o.born) o = m;
      }
    return [n, o];
  }
  function poof(m) {
    for (let i = 0; i < 8; i++)
      part(
        'smoke',
        m.x,
        m.y - 15,
        rnd(-50, 50),
        rnd(-70, -10),
        0.7,
        rnd(8, 14),
        'rgba(150,120,200,.45)'
      );
  }
  function summon(kind, x, y, own, opt) {
    if (!own || !MK[kind]) return null;
    const D = MK[kind];
    if (kind === 'giant') {
      for (const m of G.minions)
        if (m.own === own && m.kind === 'giant' && m.life > 0) {
          // only one: a new one gives the old one its full life back
          m.life = Math.max(m.life, m.ml);
          m.pow = Math.max(m.pow, (opt && opt.pow) || 1);
          burst(m.x, m.y - 60, '#d9a6ff', 12, 220);
          if (!(m.grT > G.time)) {
            m.grT = G.time + 3;
            txt(m.x, m.y - 190, 'GRRR !', '#e8dfc6', 26);
            sfx('gstomp');
          }
          return m;
        }
    } else {
      // one impact gives at most perCast creatures of a kind (the zigzag gave 4 bats: the army churned)
      if (!(opt && opt.raised)) {
        const key = kind + G.time;
        if (own._pcK !== key) {
          own._pcK = key;
          own._pcN = 0;
        }
        if (++own._pcN > BAL.perCast) return null;
      }
    }
    // as many of this kind as there can be: the oldest one gets its full life back (no churn, no new rise)
    const [n, o] = ofKind(own, kind);
    if (n >= (D.max || 1)) {
      if (opt && opt.raised) return null;
      o.life = Math.max(o.life, o.ml);
      o.pow = Math.max(o.pow, (opt && opt.pow) || 1);
      burst(o.x, o.y - (D.fly ? 0 : 28), '#c27bff', 5, 110);
      return o;
    }
    const m = {
      kind,
      x: clamp(x, 20, W - 20),
      y: D.fly ? clamp(y, 140, GROUND - 110) : GROUND,
      own,
      life: D.life,
      ml: D.life,
      atk: 0.2,
      t: 0,
      dir: own.side || 1,
      swing: 0,
      rise: BAL.rise,
      born: G.time,
      slot: slotN++ % 6,
      st: 0,
      stT: 0,
      vx: 0,
      vy: 0,
      fireT: 0,
      iceT: 0,
      hasteT: 0,
      pow: (opt && opt.pow) || 1,
      raised: !!(opt && opt.raised),
      tgt: null,
      grab: null,
    };
    G.minions.push(m);
    sfx(kind === 'giant' ? 'gstomp' : 'summon');
    if (kind === 'giant') G.shake = Math.max(G.shake, 8);
    return m;
  }

  /* ======================= creature AI ======================= */
  const wx = w => (w.ent ? w.ent.x : w.x);
  // far: hit by something it threw (the creature itself does not move)
  function hit(m, e, dmg, far) {
    if (guarded(e, m)) return;
    if (e.kind === 'mage') dmg *= BAL.mageMul;
    if (e.freeze > 0) dmg *= BAL.frozenMul;
    e.dkT = G.time;
    e.dkOwn = m.own;
    dmgEnemy(e, dmg * m.pow, e.x, true);
    if (!far) m.swing = 1;
    const ty = e.y - e.h / 2;
    part('spark', e.x - m.dir * e.rad * 0.5, ty, rnd(-60, 60), rnd(-60, 60), 0.3, 4, '#c27bff');
    if (m.fireT > 0 && !(e.burn > 0) && !e.dead) addBurn(e, 1, true, false, true);
    if (m.iceT > 0) e.slowT = Math.max(e.slowT || 0, 1.2);
    if (
      m.kind === 'zombie' &&
      e !== m.grab &&
      !e.boss &&
      e.kind !== 'mage' &&
      !(EK[e.kind] && EK[e.kind].boss)
    ) {
      // grabs a new monster: a short stun (the game's resistance rule makes the next grabs shorter, or blocked)
      m.grab = e;
      if (!heavy(e)) e.stun = Math.max(e.stun || 0, BAL.zombieStun);
    }
  }
  // a target the creatures cannot hurt now: shielded, a sealed / changing / invulnerable Séraphin, a boss intro,
  // an intangible spectre
  // (m: the creature that would hit; the ghost, the dark eye, the haunted armour and the imp can hurt the spectres)
  const misty = (m, e) => e._tang === false && !!m && !!MK[m.kind].eth;
  function guarded(e, m) {
    if (e.shielded || (e.dv && e.dv.intro > 0) || (e._tang === false && !misty(m, e))) return true;
    const B = e.boss;
    return !!(e.kind === 'seraph' && B && (B.lock || B.trans > 0 || B.sw4 || B.sealed));
  }
  const reachable = (m, e) =>
    MK[m.kind].fly || MK[m.kind].far || e.y > GROUND - e.h - 40 || !(EK[e.kind] && EK[e.kind].fly);
  // things that remove a protection (the guardian eyes) come first
  const prio = e => (EK[e.kind] && EK[e.kind].sEye) || e.kind === 'sEye';
  function ok(m, e) {
    return e && isFoe(e, m.own) && e.hp > 0 && !guarded(e, m) && reachable(m, e);
  }
  function nearest(m, x, y, R) {
    let b = null,
      bd = R * R;
    for (const e of G.enemies) {
      if (!ok(m, e)) continue;
      const d = (e.x - x) ** 2 + (e.y - e.h / 2 - y) ** 2 - (prio(e) ? 4e6 : misty(m, e) ? 3e5 : 0);
      if (d < bd) {
        bd = d;
        b = e;
      }
    }
    return b;
  }
  function pick(m) {
    const own = m.own,
      R = own._rally;
    if (R && R.t > G.time) {
      const e = nearest(m, R.x, R.y, 320);
      if (e) return e;
    }
    // keep the same target while it can be hurt (no jitter), unless a guardian eye is there
    if (ok(m, m.tgt) && Math.abs(m.tgt.x - m.x) < 900 && (prio(m.tgt) || !G.boss)) return m.tgt;
    return nearest(m, m.x, m.y - 20, 2000);
  }
  /* ======================= one attack each (5.1.2) ======================= */
  // ATK[kind](m, e, dt, spd, rate, D): moves the creature and makes its attack; the kinds that are not here (zombie: grabs,
  // giant: stamps) keep the plain walk and hit below. Shots are zones 't: dks' (k = bone, web, fire, seed), drawn by DKART.shot.
  const mid = e => e.y - e.h / 2;
  const top = m => m.y - (MK[m.kind].fly ? 0 : 26);
  const walkTo = (m, x, spd, dt) => {
    const d = x - m.x;
    if (Math.abs(d) > 3)
      m.x = clamp(m.x + Math.sign(d) * Math.min(Math.abs(d), spd * dt), 10, W - 10);
    return Math.abs(d);
  };
  const flyTo = (m, x, y, spd, dt) => {
    const dx = x - m.x,
      dy = y - m.y,
      d = Math.hypot(dx, dy) || 1,
      s = Math.min(d, spd * dt);
    m.x = clamp(m.x + (dx / d) * s, 10, W - 10);
    m.y = clamp(m.y + (dy / d) * s, 100, GROUND - 20);
    return d;
  };
  // the shooters stop at their own distance, one behind the other
  const keep = (m, e, spd, dt, range) => {
    const r = range * (0.62 + 0.06 * m.slot),
      d = Math.abs(e.x - m.x);
    if (d > r) walkTo(m, e.x, spd, dt);
    return d < range;
  };
  const soft = e => !heavy(e) && e.kind !== 'mage' && !e.boss && !(EK[e.kind] && EK[e.kind].boss);
  function throwIt(m, k, tx, ty, o) {
    const x = m.x + m.dir * 14 + (o.dx || 0),
      y = o.y == null ? top(m) : o.y,
      g = o.g || 0;
    let vx, vy;
    if (g) {
      const T = o.T || clamp(Math.abs(tx - x) / 420, 0.45, 1.1);
      vx = (tx - x) / T;
      vy = (ty - y - 0.5 * g * T * T) / T;
    } else {
      const d = Math.hypot(tx - x, ty - y) || 1;
      vx = ((tx - x) / d) * o.v;
      vy = ((ty - y) / d) * o.v;
    }
    const z = {
      t: 'dks',
      k,
      x,
      y,
      vx,
      vy,
      g,
      own: m.own,
      m,
      dmg: o.dmg,
      r: o.r || 9,
      l: o.l || 2.5,
      ml: 99,
      hits: new Set(),
    };
    G.zones.push(z);
    return z;
  }
  function boom(m, x, y, R, d, fx) {
    for (const e of G.enemies)
      if (isFoe(e, m.own) && !guarded(e, m) && Math.hypot(e.x - x, mid(e) - y) < R + e.rad) {
        hit(m, e, d, true);
        if (fx) fx(e);
      }
  }
  SYNX.zup.dks = (z, dt) => {
    if (z.k === 'splat' || z.l <= 0) return;
    const m = z.m;
    if (z.k === 'bone') {
      // a boomerang: out, then back to its skeleton (it hits both ways)
      z.bt = (z.bt || 0) + dt;
      if (!z.back && z.bt > z.turn) {
        z.back = 1;
        z.hits.clear();
      }
      if (z.back) {
        const dx = m.x - z.x,
          dy = top(m) - z.y,
          d = Math.hypot(dx, dy) || 1,
          v = 520;
        z.vx += ((dx / d) * v - z.vx) * Math.min(1, dt * 9);
        z.vy += ((dy / d) * v - z.vy) * Math.min(1, dt * 9);
        if (d < 24 || m.life <= 0) {
          z.l = 0;
          m.away = 0;
          m.swing = 0.6;
          return;
        }
      }
    }
    z.vy += z.g * dt;
    z.x += z.vx * dt;
    z.y += z.vy * dt;
    if (z.k === 'fire' && Math.random() < 0.6)
      part('fire', z.x, z.y, rnd(-20, 20), rnd(-20, 20), 0.3, rnd(5, 9), '#c34dff');
    for (const e of G.enemies) {
      if (
        !isFoe(e, z.own) ||
        guarded(e, m) ||
        e.hp <= 0 ||
        z.hits.has(e) ||
        Math.hypot(e.x - z.x, mid(e) - z.y) > e.rad + z.r + 6
      )
        continue;
      z.hits.add(e);
      if (z.k === 'bone') {
        hit(m, e, z.dmg, true);
        sfx('bonet');
        continue;
      }
      z.l = 0;
      if (z.k === 'web') webHit(z, e);
      else burstShot(z);
      return;
    }
    if (z.y > GROUND - 6 && z.vy > 0) {
      if (z.k === 'bone') {
        z.y = GROUND - 7;
        z.vy = 0;
        return;
      }
      z.l = 0;
      if (z.k === 'web') {
        G.zones.push({
          t: 'dks',
          k: 'splat',
          x: z.x,
          y: GROUND - 2,
          r: 20,
          vx: 0,
          vy: 0,
          own: z.own,
          l: 0.6,
          ml: 99,
        });
      } else burstShot(z);
    } else if (z.x < -40 || z.x > W + 40 || z.y < -200) z.l = 0;
  };
  function burstShot(z) {
    const y = Math.min(z.y, GROUND - 20);
    if (z.k === 'fire') {
      boom(z.m, z.x, y, 40, z.dmg, e => {
        if (!(e.burn > 0)) addBurn(e, 1, true, false, true);
      });
      burst(z.x, y, '#c34dff', 10, 220);
      part('sring', z.x, y, 0, 0, 0.25, 42, '#e0a6ff');
      if (z.y > GROUND - 60)
        G.zones.push({
          t: 'fire',
          x: z.x,
          y: GROUND,
          r: 34,
          l: 1.8,
          ml: 1.8,
          own: z.own,
          dk: true,
          once: 1,
        });
    } else {
      boom(z.m, z.x, y, 42, z.dmg, e => (e.pois = Math.max(e.pois || 0, 2)));
      burst(z.x, y, '#a8e04a', 9, 200);
      part('sring', z.x, y, 0, 0, 0.25, 40, '#d9f0a0');
    }
    sfx('pop');
  }
  // a web sticks: slow and poisoned; four webs wrap the monster in a cocoon
  function webHit(z, e) {
    hit(z.m, e, z.dmg, true);
    e.slowT = Math.max(e.slowT || 0, 1.6);
    e.pois = Math.max(e.pois || 0, 1.5);
    e.webN = e.webNT > G.time ? e.webN + 1 : 1;
    e.webNT = G.time + 3;
    for (let i = 0; i < 4; i++)
      part('spark', e.x + rnd(-14, 14), mid(e) + rnd(-14, 14), 0, 10, 0.5, 3, '#fbf6ff');
    if (e.webN >= 4 && soft(e)) {
      e.webN = 0;
      e.webNT = 0;
      e.cocoon = Math.max(e.cocoon || 0, 1);
      sfx('webshot');
    }
  }
  const ATK = {
    // Squelette: throws a bone that comes back
    skeleton(m, e, dt, spd, rate, D) {
      const near = keep(m, e, spd, dt, 250);
      if (m.away > 0) {
        m.away -= dt;
        return;
      }
      if (near && m.atk <= 0) {
        const d = Math.hypot(e.x - m.x, mid(e) - top(m)),
          z = throwIt(m, 'bone', e.x, mid(e), { v: 430, dmg: D.dmg, r: 10, l: 4 });
        z.turn = (d + 50) / 430;
        m.away = 3;
        m.atk = rate;
        m.swing = 1;
        sfx('bonet');
      }
    },
    // Araignées (a family of four): each spits its web in turn, from afar
    spider(m, e, dt, spd, rate, D) {
      if (keep(m, e, spd, dt, 330) && m.atk <= 0) {
        m.shotI = ((m.shotI == null ? -1 : m.shotI) + 1) % 4;
        m.atk = rate;
        m.swing = 1;
        throwIt(m, 'web', e.x, mid(e), {
          v: 470,
          dmg: D.dmg,
          y: GROUND - 18,
          dx: -m.dir * 20 + m.shotI * 12 * m.dir,
          r: 8,
        });
        sfx('webshot');
      }
    },
    // Fantôme: hangs over its monster and shouts « BOUH ! »: everyone around runs away
    ghost(m, e, dt, spd, rate, D) {
      const d = flyTo(
        m,
        e.x - m.dir * e.rad * 0.3 + Math.sin(m.t * 4) * 10,
        e.y - e.h - 24 + Math.cos(m.t * 3) * 6,
        spd,
        dt
      );
      if (d < 60 && m.atk <= 0) {
        m.atk = rate;
        m.swing = 1;
        part('ring', m.x, m.y, 0, 0, 0.35, 110, '#b8ffb8');
        part('ring', m.x, m.y, 0, 0, 0.5, 70, '#eaffea');
        sfx('boo');
        if (!(m.own._booT > G.time)) {
          m.own._booT = G.time + 1.6;
          txt(m.x, m.y - 34, 'BOUH !', '#c8ffc8', 22);
        }
        boom(m, m.x, m.y + 20, 90, D.dmg, q => {
          q.slowT = Math.max(q.slowT || 0, 1.5);
          if (soft(q) && G.mode === 'arena' && q.x > WZ[0].x) q.fear = Math.max(q.fear || 0, 0.7);
        });
      }
    },
    // Diablotin: lobs fireballs that leave a little fire
    imp(m, e, dt, spd, rate, D) {
      if (keep(m, e, spd, dt, 380) && m.atk <= 0) {
        m.atk = rate;
        m.swing = 1;
        throwIt(m, 'fire', e.x, mid(e), { g: 1100, dmg: D.dmg, y: GROUND - 44, r: 10 });
        sfx('impf');
      }
    },
    // Loup de givre: a great leap, then a freezing bite
    wolf(m, e, dt, spd, rate, D) {
      const dx = e.x - m.x,
        d = Math.abs(dx);
      if (m.st === 1) {
        m.stT += dt;
        m.vy += 1500 * dt;
        m.x = clamp(m.x + m.vx * dt, 10, W - 10);
        m.y += m.vy * dt;
        if (Math.random() < 0.7)
          part('snow', m.x, m.y - 20, rnd(-30, 30), rnd(-30, 30), 0.5, 3, '#d9fff3');
        if (!m.bit && Math.hypot(e.x - m.x, mid(e) - (m.y - 28)) < e.rad + 34) {
          m.bit = 1;
          hit(m, e, D.dmg);
          if (soft(e)) e.freeze = Math.max(e.freeze || 0, 0.7);
          else e.slowT = Math.max(e.slowT || 0, 1.5);
          burst(e.x, mid(e), '#9dffd6', 12, 240);
          m.vx *= -0.25;
        }
        if (m.y >= GROUND) {
          m.y = GROUND;
          m.st = 0;
          m.vy = 0;
          m.atk = rate;
        }
        return;
      }
      if (d > 150) walkTo(m, e.x, spd, dt);
      else if (d < 70) walkTo(m, m.x - Math.sign(dx || 1) * 60, spd * 0.6, dt);
      if (d < 210 && m.atk <= 0) {
        const T = 0.42;
        m.st = 1;
        m.stT = 0;
        m.bit = 0;
        m.vx = dx / T;
        m.vy = clamp((mid(e) + 28 - m.y - 0.5 * 1500 * T * T) / T, -900, -250);
        sfx('howl');
      }
    },
    // Piranhas (a school of three): turn around the monster; smelling a hurt one makes them frantic
    piranha(m, e, dt, spd, rate, D) {
      m.fr = e.hp < (e.max || e.hp) * 0.5 ? 1 : 0;
      if (
        flyTo(
          m,
          e.x + Math.cos(m.t * 3) * 8,
          clamp(mid(e), 120, GROUND - 34) + Math.sin(m.t * 5) * 6,
          spd * (m.fr ? 1.3 : 1),
          dt
        ) <
          e.rad + 30 &&
        m.atk <= 0
      ) {
        m.atk = rate / (m.fr ? 1.7 : 1);
        hit(m, e, D.dmg);
        if (Math.random() < 0.4) sfx('bonet');
      }
    },
    // Œil des ténèbres: looks, gathers its light, then a ray that goes through everybody
    eye(m, e, dt, spd, rate, D) {
      if (m.beam > 0) {
        m.beam -= dt;
        m.bk = (m.bk || 0) - dt;
        if (m.bk <= 0) {
          m.bk = 0.1;
          const ux = Math.cos(m.ba),
            uy = Math.sin(m.ba);
          for (const q of G.enemies) {
            if (!isFoe(q, m.own) || guarded(q, m)) continue;
            const px = q.x - m.x,
              py = mid(q) - m.y,
              al = px * ux + py * uy;
            if (al > 0 && al < 650 && Math.abs(px * uy - py * ux) < q.rad + 12)
              hit(m, q, D.dmg, true);
          }
        }
        return;
      }
      const side = Math.sign(m.x - e.x) || -m.dir;
      flyTo(
        m,
        clamp(e.x + side * (190 + m.slot * 14), 20, W - 20),
        clamp(Math.min(mid(e) - 70, GROUND - 190 - (m.slot % 3) * 24), 110, GROUND - 60) +
          Math.sin(m.t * 2.5) * 6,
        spd,
        dt
      );
      if (m.ch > 0) {
        m.ch -= dt;
        if (m.ch <= 0) {
          m.beam = 0.45;
          m.bk = 0;
          m.atk = rate;
          sfx('dkray');
        } else if (m.ch > 0.12) m.ba = Math.atan2(mid(e) - m.y, e.x - m.x);
        return;
      }
      m.ba = Math.atan2(mid(e) - m.y, e.x - m.x);
      if (Math.abs(e.x - m.x) < 420 && m.atk <= 0) m.ch = 0.55;
    },
    // Gloubi toxique: hops; each landing splashes and leaves a poison puddle
    slime(m, e, dt, spd, rate, D) {
      m.sq = Math.max(0, (m.sq || 0) - dt * 4);
      if (m.st === 1) {
        m.vy -= 1500 * dt;
        m.hy = Math.max(0, (m.hy || 0) + m.vy * dt);
        m.x = clamp(m.x + m.vx * dt, 10, W - 10);
        if (m.hy <= 0) {
          m.st = 0;
          m.sq = 1;
          m.atk = rate;
          m.swing = 1;
          boom(m, m.x, GROUND - 25, 48, D.dmg);
          burst(m.x, GROUND - 8, '#8ddc4a', 9, 200);
          part('sring', m.x, GROUND - 6, 0, 0, 0.25, 50, '#c8ff8a');
          G.zones.push({
            t: 'poison',
            x: m.x,
            y: GROUND - 26,
            r: 42,
            l: 1.8,
            ml: 1.8,
            own: m.own,
            pow: 0.5,
          });
          sfx('splosh');
        }
        return;
      }
      if (m.atk <= 0) {
        const T = 0.5;
        m.st = 1;
        m.vy = 375;
        m.vx = clamp((e.x - m.x) / T, -260, 260);
        m.hy = 0.1;
      }
    },
    // Coffre glouton: its tongue catches a monster from afar and swallows the little ones whole
    mimic(m, e, dt, spd, rate, D) {
      if (m.tl > 0) {
        m.tl -= dt;
        const q = m.te;
        if (q && !q.dead && m.tl > 0.21) {
          m.tx = Math.abs(q.x - m.x);
          m.ty = mid(q) - m.y;
        } else if (q && !m.done) {
          m.done = 1;
          if (!q.dead) gulp(m, q, D.dmg);
        }
        return;
      }
      const d = Math.abs(e.x - m.x);
      if (d > 150) {
        walkTo(m, e.x, spd, dt);
        m.hy = Math.abs(Math.sin(m.t * 9)) * 9;
      } else m.hy = 0;
      if (d < 210 && m.atk <= 0 && Math.abs(mid(e) - m.y) < 260) {
        m.tl = 0.42;
        m.te = e;
        m.done = 0;
        m.atk = rate;
        m.hy = 0;
        m.tx = d;
        m.ty = mid(e) - m.y;
        sfx('tongue');
      }
    },
    // Plante carnivore: rooted; spits spiky seeds far away, bites what comes close
    plant(m, e, dt, spd, rate, D) {
      const d = Math.abs(e.x - m.x);
      if (m.atk > 0) return;
      if (d < e.rad + 62 && Math.abs(mid(e) - (GROUND - 40)) < 90) {
        m.atk = rate * 0.8;
        m.bite = 1;
        hit(m, e, D.dmg * 2.2);
        m.swing = 1;
        sfx('gulp');
      } else if (d < 620) {
        m.atk = rate;
        m.bite = 0;
        m.swing = 1;
        throwIt(m, 'seed', e.x + rnd(-14, 14), mid(e), {
          g: 1000,
          y: GROUND - 60,
          dmg: D.dmg,
          r: 9,
        });
        sfx('pop');
      }
    },
    // Armure hantée: stays by the wizard, spins its sword, and its shield stops the shots (guard)
    knight(m, e, dt, spd, rate, D) {
      const w = m.own,
        hx = clamp(wx(w) + (w.side || 1) * 105, 20, W - 20),
        far = Math.abs(e.x - wx(w)) > 360;
      walkTo(m, far ? hx : e.x - Math.sign(e.x - m.x) * (e.rad + 40), spd, dt);
      if (far && Math.abs(hx - m.x) > 8) m.dir = Math.sign(hx - m.x);
      if (Math.abs(e.x - m.x) < e.rad + 84 && !PVP.tooHigh(m, e) && m.atk <= 0) {
        m.atk = rate;
        m.spin = 0.35;
        m.swing = 1;
        boom(m, m.x, GROUND - 34, 78, D.dmg, q => {
          if (soft(q)) q.vx = (q.vx || 0) + (q.x < wx(w) ? -1 : 1) * 150;
        });
        sfx('whoosh');
      }
    },
  };
  function gulp(m, e, d) {
    if (soft(e) && !EK[e.kind].dummy && e.hp <= 30) {
      hit(m, e, 9999);
      txt(m.x, m.y - 66, 'GLOUPS !', '#ff9ac8', 24);
      burst(m.x + m.dir * 20, m.y - 24, '#ff7ab0', 12, 200);
      m.life = Math.min(m.ml * BAL.lifeMax, m.life + 2);
      sfx('gulp');
    } else {
      hit(m, e, d);
      if (soft(e)) e.stun = Math.max(e.stun || 0, 0.4);
    }
  }
  // the haunted armour's shield, even with nobody to fight
  function guard(m, dt) {
    m.spin = Math.max(0, (m.spin || 0) - dt);
    m.blk = Math.max(0, (m.blk || 0) - dt);
    if (m.blk > 0 || G.mode !== 'arena' || !G.eprojs.length) return;
    for (const s of G.eprojs)
      if (!s.dead && Math.hypot(s.x - m.x, s.y - (m.y - 40)) < s.r + 62) {
        breakShot(s);
        m.blk = 0.7;
        return;
      }
  }
  function upMinion(m, dt) {
    const D = MK[m.kind];
    if (!D) {
      m.life = 0;
      return;
    }
    m.t += dt;
    if (m.rise > 0) {
      m.rise -= dt;
      if (m.rise <= 0) {
        burst(
          m.x,
          m.y - (D.fly ? 0 : m.kind === 'giant' ? 70 : 28),
          '#c27bff',
          m.kind === 'giant' ? 16 : 9,
          200
        );
        if (m.kind === 'giant') {
          chips(m.x, GROUND, '#5a4a3a', 10, true);
          aoeFoes(m, m.x, BAL.giantR, BAL.giantDmg * 0.6);
        }
      }
      return;
    }
    m.life -= dt;
    m.swing = Math.max(0, m.swing - dt * 4);
    m.fireT -= dt;
    m.iceT -= dt;
    m.hasteT -= dt;
    if (m.fireT > 0 && Math.random() < dt * 10)
      part(
        'fire',
        m.x + rnd(-8, 8),
        m.y - (D.fly ? 0 : 30) + rnd(-10, 10),
        0,
        -60,
        0.4,
        rnd(5, 9),
        '#c34dff'
      );
    if (m.iceT > 0 && Math.random() < dt * 6)
      part(
        'spark',
        m.x + rnd(-10, 10),
        m.y - (D.fly ? 0 : 30) + rnd(-12, 12),
        0,
        -20,
        0.5,
        3,
        '#5fe3b0'
      );
    if (m.life <= 0) {
      poof(m);
      return;
    }
    const hs = m.hasteT > 0 ? BAL.hasteMul : 1,
      R = m.own._rally,
      rush = R && R.t > G.time ? 1.5 : 1,
      spd = D.spd * Math.min(1.6, hs * rush * (m.hasteT > 0 && rush > 1 ? 0.85 : 1)),
      rate = D.rate / hs;
    m.atk -= dt;
    if (m.kind === 'knight') guard(m, dt);
    const e = m.st === 1 && ok(m, m.tgt) ? m.tgt : pick(m);
    m.tgt = e;
    if (!e) {
      m.hy = m.tl = m.ch = m.beam = 0;
      if (m.away > 0) m.away -= dt;
      if (m.kind === 'wolf') m.y = GROUND;
      if (m.kind === 'plant') return;
      // nothing to fight: back to the wizard, in a little line in front of him
      const w = m.own,
        side = w.side || 1,
        gx = clamp(wx(w) + side * (70 + m.slot * 30), 20, W - 20);
      if (D.fly) {
        const gy = GROUND - 170 - (m.slot % 3) * 22 + Math.sin(m.t * 3 + m.slot) * 10,
          dx = gx - m.x,
          dy = gy - m.y,
          d = Math.hypot(dx, dy);
        if (d > 6) {
          const s = Math.min(d, D.spd * 0.7 * dt);
          m.x += (dx / d) * s;
          m.y += (dy / d) * s;
        }
        m.dir = Math.abs(dx) > 8 ? Math.sign(dx) : side;
      } else {
        const dx = gx - m.x;
        if (Math.abs(dx) > 6) m.x += Math.sign(dx) * Math.min(Math.abs(dx), D.spd * 0.7 * dt);
        m.dir = Math.abs(dx) > 8 ? Math.sign(dx) : side;
      }
      m.st = 0;
      return;
    }
    const tx = e.x,
      ty = e.y - e.h / 2,
      dx = tx - m.x,
      reach = e.rad + (m.kind === 'giant' ? 40 : 16);
    if (!(m.beam > 0) && m.st !== 1) m.dir = Math.sign(dx) || m.dir;
    const atk = ATK[m.kind];
    if (atk) return atk(m, e, dt, spd, rate, D);
    if (m.kind === 'bat') {
      // hover above the target, then dive (st 1), hit, climb back (st 2)
      m.stT += dt;
      if (m.st === 0) {
        const hx = tx - m.dir * 30,
          hy = Math.max(120, ty - 130),
          ddx = hx - m.x,
          ddy = hy - m.y,
          d = Math.hypot(ddx, ddy) || 1;
        if (d > 8) {
          const s = Math.min(d, spd * dt);
          m.x += (ddx / d) * s;
          m.y += (ddy / d) * s + Math.sin(m.t * 9) * 25 * dt;
        }
        if (d < 60 && m.atk <= 0) {
          const ex = tx - m.x,
            ey = ty - m.y,
            dd = Math.hypot(ex, ey) || 1;
          m.vx = (ex / dd) * 600;
          m.vy = (ey / dd) * 600;
          m.st = 1;
          m.stT = 0;
        }
      } else if (m.st === 1) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (Math.hypot(tx - m.x, ty - m.y) < reach + 6) {
          hit(m, e, D.dmg);
          // (a little vampire: what it drinks keeps it alive)
          m.life = Math.min(m.ml * BAL.lifeMax, m.life + 0.8);
          part('heart', m.x, m.y - 12, 0, -50, 0.6, 6, '#d1337a');
          m.atk = rate;
          m.st = 2;
          m.stT = 0;
        } else if (m.stT > 0.6 || m.y > GROUND - 15) {
          m.st = 2;
          m.stT = 0;
          m.atk = rate * 0.5;
        }
      } else {
        m.y -= 280 * dt;
        m.x -= m.dir * 60 * dt;
        if (m.stT > 0.35 || m.y < 130) m.st = 0;
      }
      m.x = clamp(m.x, 10, W - 10);
      m.y = clamp(m.y, 110, GROUND - 12);
      return;
    }
    let close = false;
    // each creature stops at its own distance: they line up instead of piling on one pixel
    const stop = reach - 8 + (m.slot % 3) * 16 + (m.slot > 2 ? 8 : 0);
    if (Math.abs(dx) > stop) m.x += Math.sign(dx) * Math.min(spd * dt, Math.abs(dx) - stop);
    close = Math.abs(dx) <= Math.max(stop + 6, reach + 40) && reachable(m, e) && !PVP.tooHigh(m, e);
    m.x = clamp(m.x, 10, W - 10);
    if (close && m.atk <= 0) {
      m.atk = rate;
      if (m.kind === 'giant') {
        const sx = m.x + m.dir * 60;
        aoeFoes(m, sx, BAL.giantR, D.dmg);
        part('sring', sx, GROUND - 8, 0, 0, 0.35, BAL.giantR, '#d9a6ff');
        chips(sx, GROUND, '#5a4a3a', 6, true);
        G.shake = Math.max(G.shake, 6);
        sfx('gstomp');
        m.swing = 1;
      } else hit(m, e, D.dmg);
    }
  }
  function aoeFoes(m, x, R, d) {
    for (const e of G.enemies) {
      if (!isFoe(e, m.own) || guarded(e, m) || PVP.tooHigh(m, e)) continue;
      if (Math.abs(e.x - x) > R + e.rad || e.y < GROUND - e.h - 120) continue;
      hit(m, e, d);
      if (!heavy(e) && e.kind !== 'mage' && !e.boss)
        e.vx = (e.vx || 0) + Math.sign(e.x - m.x || 1) * 160;
    }
    m.swing = 1;
  }

  /* ======================= raise: « Armée des morts » ======================= */
  // dmgEnemy (projectiles.js): a monster that was alive has just been beaten
  function died(e) {
    if (e.dkOwn && e.dkT > G.time - BAL.raiseWin) raise(e);
  }
  function raise(e) {
    const own = e.dkOwn,
      D = EK[e.kind];
    if (
      G.mode !== 'arena' ||
      !own.dark ||
      e.kind === 'mage' ||
      e.boss ||
      !D ||
      D.boss ||
      D.dummy ||
      D.core ||
      e.charmed
    )
      return;
    if (own._raiseT > G.time) return;
    const p = e.dkBite > G.time - BAL.raiseWin ? BAL.biteRaise : BAL.raiseP;
    if (Math.random() >= p) return;
    own._raiseT = G.time + BAL.raiseGap;
    const fly = !!D.fly,
      x = e.x,
      y = e.y - e.h / 2;
    later(0.3, () => {
      if (G.mode !== 'arena') return;
      const m = summon(fly ? 'bat' : 'skeleton', x, y, own, { raised: true });
      if (m) {
        txt(x, (fly ? y : GROUND) - 70, 'Debout !', '#d9a6ff', 20);
        sfx('rattle');
      }
    });
  }

  /* ======================= dark spells: tag hits, power up the army at the impact ======================= */
  // hitEnemy (projectiles.js), before the hit: a dark ball tags the monster
  function tag(e, p) {
    const k = p.spec;
    if (k && k.dark && p.owner) {
      e.dkT = G.time;
      e.dkOwn = p.owner;
      if (k.n.bite) e.dkBite = G.time;
    }
  }
  // the Crâne mordeur keeps biting after its first hit: each bite keeps the « bite » tag fresh
  function chewTag(p) {
    const t = p.latch;
    if (t && p.latchType === 'e' && p.spec && p.spec.dark && p.owner) {
      t.dkT = G.time;
      t.dkOwn = p.owner;
      t.dkBite = G.time;
    }
  }
  // end (projectiles.js): goes(p) is asked before the ball ends, impact(p, x, y) runs after it (the Codex bursts too:
  // a burst with Arbre brings a zombie)
  const goes = p =>
    !!(!p.dead && p.spec && p.spec.dark && p.owner && !p.frag && !p.pellet && !p.eggFrag);
  function impact(p, x, y) {
    try {
      darkImpact(p, x, y);
    } catch (er) {
      console.warn(er);
    }
  }
  function each(own, x, y, R, fn) {
    let n = 0;
    for (const m of G.minions)
      if (
        m.own === own &&
        m.life > 0 &&
        (R == null || Math.hypot(m.x - x, m.y - (MK[m.kind].fly ? 0 : 30) - y) < R)
      ) {
        fn(m);
        n++;
      }
    return n;
  }
  // the drawings that call a creature where the ball bursts (the armour: next to the wizard); more of the same drawing = stronger.
  // Skeletons come out of the tombs (props.js), spiders out of the eggs, bats and ghosts out of their balls (projectiles.js).
  const CALL = {
    tree: 'zombie',
    flame: 'imp',
    snow: 'wolf',
    fish: 'piranha',
    star: 'eye',
    bubble: 'slime',
    coin: 'mimic',
    potion: 'plant',
    shield: 'knight',
  };
  function darkImpact(p, x, y) {
    const k = p.spec,
      c = n => k.n[n] || 0,
      own = p.owner;
    if (c('mountain')) summon('giant', x, GROUND, own, { pow: 1 + 0.3 * (c('mountain') - 1) });
    for (const s in CALL)
      if (c(s)) {
        const g = own._callT || (own._callT = {});
        if (g[s] > G.time) continue;
        g[s] = G.time + BAL.callGap;
        const kind = CALL[s],
          home = kind === 'knight';
        summon(
          kind,
          home ? wx(own) + (own.side || 1) * 105 : x + rnd(-30, 30),
          MK[kind].fly ? y - 30 : GROUND,
          own,
          { pow: 1 + 0.2 * (c(s) - 1) }
        );
      }
    if (c('flame'))
      each(own, x, y, BAL.buffR, m => {
        if (!(m.fireT > 0)) burst(m.x, m.y - 25, '#c34dff', 6, 140);
        m.fireT = BAL.buffT;
      });
    if (c('snow'))
      each(own, x, y, BAL.buffR, m => {
        if (!(m.iceT > 0)) burst(m.x, m.y - 25, '#5fe3b0', 6, 140);
        m.iceT = BAL.buffT;
      });
    if (c('heart'))
      each(own, x, y, BAL.buffR, m => {
        m.life = Math.min(m.ml * BAL.lifeMax, m.life + 2);
        part('heart', m.x, m.y - 40, 0, -60, 0.7, 8, '#d1337a');
      });
    if (c('hourglass'))
      each(own, x, y, null, m => {
        m.life = Math.min(m.ml * BAL.lifeMax, m.life + 2.5);
        part('spark', m.x, m.y - 40, 0, -40, 0.6, 5, '#ff6b6b');
      });
    if (c('gravity') || c('note')) {
      const n = each(own, x, y, null, m => {
        if (c('note')) m.hasteT = BAL.hasteT;
      });
      own._rally = { x, y: Math.min(y, GROUND - 40), t: G.time + BAL.rallyT };
      if (n && !(own._rallyTx > G.time)) {
        own._rallyTx = G.time + 2;
        txt(x, Math.min(y, GROUND - 40) - 70, "À l'attaque !", '#d9a6ff', 22);
        sfx('rally');
      }
    }
  }

  /* ======================= drawing ======================= */
  const OL = '#1d1530';
  function fi(c, col, lw) {
    ctx.fillStyle = col;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = OL;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function el(x, y, rx, ry, r) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, r || 0, 0, TAU);
  }
  function drawZombie(m) {
    const t = m.t,
      wb = Math.sin(t * 6) * 4,
      sw = m.swing || 0;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    el(0, 2, 17, 4);
    ctx.fill();
    // legs (purple trousers, one torn) + shoes
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 5 - 3.5, -24);
      ctx.lineTo(s * 5 + s * wb * 0.6 - 3, -3);
      ctx.lineTo(s * 5 + s * wb * 0.6 + 3, -3);
      ctx.lineTo(s * 5 + 3.5, -24);
      ctx.closePath();
      fi(0, s < 0 ? '#5e4a8a' : '#6a5598', 2);
      el(s * 5 + s * wb * 0.6 + 2, -2, 5.5, 3);
      fi(0, '#3a2a4a', 1.8);
    }
    // back arm, stretched forward
    ctx.beginPath();
    ctx.moveTo(-2, -40);
    ctx.lineTo(18 + sw * 4, -42 - sw * 3);
    ctx.lineCap = 'round';
    ctx.lineWidth = 8.4;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#7bbd68';
    ctx.stroke();
    // body: torn shirt
    ctx.beginPath();
    ctx.moveTo(-10, -46);
    ctx.quadraticCurveTo(0, -50, 10, -46);
    ctx.lineTo(11, -26);
    ctx.lineTo(6, -22);
    ctx.lineTo(3, -26);
    ctx.lineTo(-1, -21);
    ctx.lineTo(-5, -26);
    ctx.lineTo(-11, -23);
    ctx.closePath();
    fi(0, '#8a68c0', 2.2);
    ctx.fillStyle = 'rgba(30,10,50,.25)';
    ctx.beginPath();
    ctx.moveTo(-11, -32);
    ctx.lineTo(11, -32);
    ctx.lineTo(11, -26);
    ctx.lineTo(6, -22);
    ctx.lineTo(3, -26);
    ctx.lineTo(-1, -21);
    ctx.lineTo(-5, -26);
    ctx.lineTo(-11, -23);
    ctx.closePath();
    ctx.fill();
    // a patch
    ctx.beginPath();
    ctx.rect(-7, -42, 6, 6);
    fi(0, '#c9a23a', 1.4);
    // head (big, round, green) tilted
    ctx.save();
    ctx.translate(2, -58);
    ctx.rotate(0.12 + Math.sin(t * 3) * 0.06);
    el(0, 0, 13, 12.5);
    fi(0, '#8fd17a', 2.3);
    // soft shade + light (flat, no gradient: nothing allocated per frame)
    ctx.fillStyle = 'rgba(40,90,40,.28)';
    el(2.5, 4, 10, 7.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    el(-5, -6, 4, 2.2, -0.5);
    ctx.fill();
    // messy hair tuft
    ctx.beginPath();
    ctx.moveTo(-8, -9);
    ctx.lineTo(-4, -16);
    ctx.lineTo(-1, -10);
    ctx.lineTo(3, -16);
    ctx.lineTo(5, -10);
    fi(0, '#3a2a4a', 1.6);
    // stitches
    ctx.beginPath();
    ctx.moveTo(-10, 2);
    ctx.lineTo(-4, -3);
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(-9 + i * 2, -2 + i * -1.5);
      ctx.lineTo(-7 + i * 2, 1 + i * -1.5);
    }
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = OL;
    ctx.stroke();
    // eyes: one big, one small (friendly, a bit silly)
    for (const [x, r] of [
      [3, 4.4],
      [9.5, 3],
    ]) {
      el(x, -2, r, r);
      fi(0, '#fffbe8', 1.5);
      ctx.fillStyle = OL;
      el(x + 0.9, -1.6, r * 0.45, r * 0.45);
      ctx.fill();
      ctx.fillStyle = '#fff';
      el(x + 0.2, -2.6, r * 0.18, r * 0.18);
      ctx.fill();
    }
    // wide smile with one tooth
    ctx.beginPath();
    ctx.moveTo(1, 6);
    ctx.quadraticCurveTo(6, 9.5, 11, 5.5);
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(5, 6.6, 2.4, 2.4);
    fi(0, '#fffbe8', 1);
    ctx.restore();
    // front arm, stretched forward (+ grab swing)
    ctx.beginPath();
    ctx.moveTo(4, -40);
    ctx.lineTo(24 + sw * 5, -40 - sw * 4);
    ctx.lineWidth = 9;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = 5.6;
    ctx.strokeStyle = '#8fd17a';
    ctx.stroke();
    el(25 + sw * 5, -40 - sw * 4, 4.4, 4);
    fi(0, '#8fd17a', 1.8);
  }
  function drawGiant(m) {
    const t = m.t;
    // purple aura on the ground
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= 0.35 + 0.15 * Math.sin(t * 5);
    ctx.fillStyle = '#7a3cff';
    el(0, 0, 48, 10);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.scale(2.2, 2.2);
    drawMinionArt(proxy('skeleton', m.t * 0.6 + 0.3, 9, m.swing));
    // horned helmet over the skull
    ctx.beginPath();
    ctx.moveTo(-12, -58);
    ctx.quadraticCurveTo(0, -72, 12, -58);
    ctx.lineTo(12, -56);
    ctx.lineTo(-12, -56);
    ctx.closePath();
    fi(0, '#6a4c9a', 1.4);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 9, -62);
      ctx.quadraticCurveTo(s * 20, -66, s * 19, -78);
      ctx.quadraticCurveTo(s * 15, -68, s * 5, -66);
      ctx.closePath();
      fi(0, '#f2ead6', 1.2);
    }
    ctx.fillStyle = '#d9a6ff';
    el(0, -63, 2.2, 2.2);
    ctx.fill();
    ctx.restore();
  }
  // the summon circle on the ground (while it rises, and a little after)
  function ring(m, k) {
    const big = m.kind === 'giant' ? 2.1 : 1,
      fly = MK[m.kind].fly,
      y = fly ? m.y + 22 : 2,
      a =
        Math.min(1, (BAL.rise - m.rise) / 0.15) *
        (m.rise > 0 ? 1 : Math.max(0, 1 - (m.t - BAL.rise) / 0.3));
    if (a <= 0) return;
    const r = (fly ? 18 : 26) * big * (0.6 + 0.4 * Math.min(1, k * 1.5));
    ctx.save();
    ctx.translate(m.x, fly ? y : m.y + y);
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(40,10,70,.55)';
    el(0, 0, r, r * 0.28);
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#b04dff';
    ctx.lineWidth = 3;
    el(0, 0, r, r * 0.28);
    ctx.stroke();
    ctx.strokeStyle = '#e0b8ff';
    ctx.lineWidth = 1.5;
    el(0, 0, r * 0.7, r * 0.2);
    ctx.stroke();
    // 6 rune ticks turning around
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const an = m.t * 4 + (i * TAU) / 6,
        cx = Math.cos(an) * r * 0.85,
        cy = Math.sin(an) * r * 0.24;
      ctx.moveTo(cx - 2.5, cy);
      ctx.lineTo(cx + 2.5, cy);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  }
  // one reused object to draw a creature at (0,0) with the game's drawing (no allocation per frame)
  const PX = { kind: '', x: 0, y: 0, dir: 1, t: 0, life: 1, swing: 0 };
  function proxy(kind, t, life, swing) {
    PX.kind = kind;
    PX.t = t;
    PX.life = life;
    PX.swing = swing || 0;
    return PX;
  }
  const PX2 = { kind: 'spider', x: 0, y: 0, dir: 1, t: 0, life: 9, swing: 0 };
  // (up to 24 little spiders at once: each one is a picture, eight steps of its legs, painted once)
  const SPID = [];
  const oneSpider = o => {
    const i = ((Math.floor(((o.t * 25) / TAU) * 8) % 8) + 8) % 8;
    let c = SPID[i];
    if (!c) {
      c = SPID[i] = document.createElement('canvas');
      c.width = 180;
      c.height = 96;
      const old = ctx;
      try {
        ctx = c.getContext('2d');
        ctx.setTransform(3, 0, 0, 3, 90, 90);
        PX2.t = ((i + 0.5) / 8) * (TAU / 25) + (TAU / 25) * 4;
        drawMinionArt(PX2);
      } finally {
        ctx = old;
      }
    }
    ctx.drawImage(c, -30, -30, 60, 32);
  };
  const NEW = { zombie: drawZombie, giant: drawGiant, spider: m => DKART.spider(m, oneSpider) };
  for (const k of ['imp', 'wolf', 'piranha', 'eye', 'slime', 'mimic', 'plant', 'knight'])
    NEW[k] = DKART[k];
  ZONE_ART.dks = z => DKART.shot(z);
  const easeBack = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  // ground creatures are drawn behind the monsters (render loop), fliers in front
  const onGround = m => !!(MK[m.kind] && !MK[m.kind].fly);
  drawMinion = function (m) {
    const D = MK[m.kind];
    if (!D) return;
    const k = m.rise > 0 ? 1 - m.rise / BAL.rise : 1;
    if (m.t < BAL.rise + 0.3) ring(m, k);
    const fn = NEW[m.kind];
    if (m.rise > 0 || fn) {
      // rising: ground creatures come out of the circle (clipped at the ground), fliers pop
      ctx.save();
      const f = Math.min(1, m.life * 1.5);
      ctx.globalAlpha = f;
      if (m.rise > 0 && !D.fly) {
        ctx.beginPath();
        ctx.rect(m.x - 200, m.y - 400, 400, 402);
        ctx.clip();
      }
      const sink =
          m.rise > 0 && !D.fly
            ? (1 - easeBack(Math.min(1, k * 1.15))) * (m.kind === 'giant' ? 150 : 65)
            : 0,
        sc = m.rise > 0 && D.fly ? Math.max(0.05, easeBack(k)) : 1;
      ctx.translate(m.x, m.y + sink);
      ctx.scale(m.dir * sc, sc);
      try {
        if (fn) fn(m);
        else drawMinionArt(proxy(m.kind, m.t + 0.3, m.life, m.swing));
      } finally {
        ctx.restore();
      }
      return;
    }
    drawMinionArt(m);
  };
  // drawWizard (render.js): the army under the wizard's feet, one round badge per kind of creature: its portrait, and around it
  // as many arcs as there can be of that kind, lit for each one that is there (all lit: the ring turns gold)
  const FACE = new Map();
  function face(kind) {
    let c = FACE.get(kind);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 96;
    FACE.set(kind, c);
    const big = document.createElement('canvas'),
      old = ctx,
      keep = G.time;
    big.width = big.height = 320;
    try {
      ctx = big.getContext('2d', { willReadFrequently: true });
      ctx.translate(160, MK[kind].fly ? 160 : 240);
      ctx.scale(kind === 'giant' ? 0.95 : 1.8, kind === 'giant' ? 0.95 : 1.8);
      if (kind === 'spider') drawMinionArt(proxy('spider', 1.2, 9, 0));
      else if (NEW[kind])
        NEW[kind](Object.assign({ kind, x: 0, y: 0, dir: 1, life: 9, swing: 0 }, { t: 1.2 }));
      else drawMinionArt(proxy(kind, 1.2, 9, 0));
      const d = ctx.getImageData(0, 0, 320, 320).data;
      let x0 = 320,
        y0 = 320,
        x1 = 0,
        y1 = 0;
      for (let i = 3, n = 0; i < d.length; i += 4, n++)
        if (d[i] > 130) {
          const x = n % 320,
            y = (n / 320) | 0;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      // the tall ones: only their head and shoulders
      let w = x1 - x0 + 1,
        h = y1 - y0 + 1;
      if (h > w * 1.25 && !MK[kind].fly) h = w * 1.05;
      const s = 78 / Math.max(w, h),
        g = c.getContext('2d');
      g.beginPath();
      g.arc(48, 48, 46, 0, TAU);
      g.clip();
      g.drawImage(big, x0, y0, w, h, 48 - (w * s) / 2, 50 - (h * s) / 2, w * s, h * s);
    } catch (er) {
      console.warn('army portrait', er);
    } finally {
      ctx = old;
      G.time = keep;
    }
    return c;
  }
  function pips(w, gy, e) {
    if (!w.dark || G.sub === 'menu' || !(G.mode === 'arena' || G.mode === 'duel') || (e && e.ko))
      return;
    const L = w._pip || (w._pip = new Map()); // (kind → how many, and when it last grew)
    for (const v of L.values()) v.n = 0;
    for (const m of G.minions)
      if (m.own === w && m.life > 0) {
        let v = L.get(m.kind);
        if (!v) L.set(m.kind, (v = { n: 0, was: 0, t: 0 }));
        v.n++;
      }
    const K = [];
    for (const [k, v] of L) {
      if (v.n > v.was) v.t = G.time;
      v.was = v.n;
      if (v.n) K.push([k, v]);
    }
    if (!K.length) return;
    // size in screen pixels: a badge is at least ~30 px wide, whatever the screen (phone landscape included)
    const cw = (ctx.canvas && ctx.canvas.clientWidth) || W,
      r = Math.max(21, (17 * W) / Math.max(200, cw)),
      S = r * 2.65,
      span = (K.length - 1) * S,
      x0 = clamp((w.ent ? w.ent.x : w.x) - span / 2, r + 8, Math.max(r + 8, W - span - r - 8)),
      y = Math.min(gy + r * 1.55, H - r - 5);
    K.forEach(([k, v], i) => {
      const max = MK[k].max || 1,
        full = v.n >= max,
        pop = 1 + 0.28 * Math.max(0, 1 - (G.time - v.t) / 0.3);
      ctx.save();
      ctx.translate(x0 + i * S, y);
      ctx.scale(pop, pop);
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.06, 0, TAU);
      ctx.fillStyle = '#160b28';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, TAU);
      ctx.fillStyle = full ? '#d9a64a' : '#9a80d0';
      ctx.fill();
      ctx.drawImage(face(k), -r * 0.82, -r * 0.82, r * 1.64, r * 1.64);
      const gap = max > 1 ? 0.2 : 0;
      ctx.lineCap = 'butt';
      for (let j = 0; j < max; j++) {
        const a = -Math.PI / 2 + (j / max) * TAU + gap / 2,
          b = a + TAU / max - gap;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, a, b);
        ctx.lineWidth = r * 0.2;
        ctx.strokeStyle = j < v.n ? (full ? '#ffd76e' : '#c77dff') : 'rgba(255,255,255,.2)';
        ctx.stroke();
      }
      if (max > 1) {
        // how many, in a corner
        const s = r * 0.46;
        ctx.beginPath();
        ctx.arc(r * 0.74, r * 0.72, s, 0, TAU);
        ctx.fillStyle = full ? '#ffd76e' : '#f4eaff';
        ctx.fill();
        ctx.lineWidth = r * 0.1;
        ctx.strokeStyle = '#160b28';
        ctx.stroke();
        ctx.fillStyle = '#2a0f4a';
        ctx.font = `900 ${Math.round(s * 1.6)}px Nunito, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v.n, r * 0.74, r * 0.76);
        ctx.textBaseline = 'alphabetic';
      }
      ctx.restore();
    });
  }

  return { summon, upMinion, died, tag, chew: chewTag, goes, impact, onGround, pips };
})();
