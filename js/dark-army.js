/* Scribble Wizards — dark-army.js
   5.0.0: the Mage noir as a summoner: his army of creatures (summon, AI, raising, power-ups) and its drawing. */
/* ---------- dark army ---------- */
// The Mage noir is a summoner (5.0.0): his spells raise and power up a little army of creatures.
// - « Armée des morts »: at most 6 creatures per wizard (+ 1 Géant d'os), shown as 6 little skulls under his feet;
//   a monster beaten by dark magic (or by a creature) sometimes stands up again as a skeleton (a bat if it flew).
// - creatures rise in 0.45 s (dark circle on the ground + pop); skeletons march and guard the wizard, bats dive,
//   spiders web, ghosts haunt; two more creatures: Zombie (Arbre zombie) and Géant d'os (Montagne); dark spells power
//   them up (fire, ice, life, rally, haste, longer life).
// The creature numbers are in MK (projectiles.js), the texts in DARK / DSTK (data.js), the rest of the tuning in BAL.
// The game calls DKM by name: summon / upMinion (projectiles.js), dmgEnemy (died), hitEnemy (tag), chew (chew), end
// (goes / impact), the minion loop of the render (onGround: ground creatures are drawn behind the monsters) and
// drawWizard (pips). drawMinion is defined here (its creature drawings are drawMinionArt, art-creatures.js).
const DKM = (function () {
  const BAL = {
    cap: 6, // creatures per wizard (the Géant d'os is apart: 1 at a time)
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
    zombieGap: 1, // s between two zombies of the same wizard
    zombieStun: 0.5,
    giantDmg: 15, // (= MK.giant.dmg: its stamp)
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
    for (const k of ['summon', 'rattle', 'gstomp', 'rally']) SPELL_SFX.add(k);
  }

  // (the texts are in DARK / DSTK, data.js, renderDarkBook, ui.js, the page and the wardrobe card)

  /* ======================= army: count, summon, feedback ======================= */
  let slotN = 0;
  function army(own) {
    let n = 0;
    for (const m of G.minions) if (m.own === own && m.life > 0 && m.kind !== 'giant') n++;
    return n;
  }
  function oldest(own, kind) {
    let o = null;
    for (const m of G.minions)
      if (
        m.own === own &&
        m.life > 0 &&
        m.kind !== 'giant' &&
        (!kind || m.kind === kind) &&
        (!o || m.born < o.born)
      )
        o = m;
    return o;
  }
  function fullTxt(own) {
    if (own._fullT > G.time) return;
    own._fullT = G.time + 4;
    txt(own.ent ? own.ent.x : own.x, GROUND - 250, 'Armée pleine !', '#d9a6ff', 20);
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
    if (kind !== 'giant' && army(own) >= BAL.cap && opt && opt.raised) {
      // a raised monster takes the place of the oldest creature that was not raised itself
      let o = null;
      for (const q of G.minions)
        if (
          q.own === own &&
          q.life > 0 &&
          q.kind !== 'giant' &&
          !q.raised &&
          (!o || q.born < o.born)
        )
          o = q;
      if (!o) o = oldest(own);
      if (o) {
        o.life = 0;
        poof(o);
      }
    } else if (kind !== 'giant' && army(own) >= BAL.cap) {
      // army full: the oldest creature of the SAME kind gets its full life back (no churn, no new rise);
      // a new kind replaces the oldest creature (so changing spell changes the army)
      const s = oldest(own, kind);
      if (s) {
        s.life = Math.max(s.life, s.ml);
        burst(s.x, s.y - (D.fly ? 0 : 28), '#c27bff', 6, 120);
        return s;
      }
      const o = oldest(own);
      if (o) {
        o.life = 0;
        poof(o);
      }
      fullTxt(own);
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
      slot: slotN++ % BAL.cap,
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
  function hit(m, e, dmg) {
    if (guarded(e)) return;
    if (e.kind === 'mage') dmg *= BAL.mageMul;
    if (e.freeze > 0) dmg *= BAL.frozenMul;
    e.dkT = G.time;
    e.dkOwn = m.own;
    dmgEnemy(e, dmg * m.pow, e.x, true);
    m.swing = 1;
    const ty = e.y - e.h / 2;
    part('spark', e.x - m.dir * e.rad * 0.5, ty, rnd(-60, 60), rnd(-60, 60), 0.3, 4, '#c27bff');
    if (m.fireT > 0 && !(e.burn > 0) && !e.dead) addBurn(e, 1, true, false, true);
    if (m.iceT > 0) e.slowT = Math.max(e.slowT || 0, 1.2);
    if (m.kind === 'ghost') e.slowT = Math.max(e.slowT || 0, 1.5);
    if (m.kind === 'spider') {
      e.pois = Math.max(e.pois || 0, 1.5);
      e.slowT = Math.max(e.slowT || 0, 1.5);
      for (let i = 0; i < 3; i++)
        part('spark', e.x + rnd(-14, 14), ty + rnd(-14, 14), 0, 0, 0.5, 3, '#f4eef8');
    }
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
  function guarded(e) {
    if (e.shielded || (e.dv && e.dv.intro > 0) || e._tang === false) return true;
    const B = e.boss;
    return !!(e.kind === 'seraph' && B && (B.lock || B.trans > 0 || B.sw4 || B.sealed));
  }
  const reachable = (m, e) =>
    MK[m.kind].fly || e.y > GROUND - e.h - 40 || !(EK[e.kind] && EK[e.kind].fly);
  // things that remove a protection (the guardian eyes) come first
  const prio = e => (EK[e.kind] && EK[e.kind].sEye) || e.kind === 'sEye';
  function ok(m, e) {
    return e && isFoe(e, m.own) && e.hp > 0 && !guarded(e) && reachable(m, e);
  }
  function nearest(m, x, y, R) {
    let b = null,
      bd = R * R;
    for (const e of G.enemies) {
      if (!ok(m, e)) continue;
      const d = (e.x - x) ** 2 + (e.y - e.h / 2 - y) ** 2 - (prio(e) ? 4e6 : 0);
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
    const e = pick(m);
    m.tgt = e;
    if (!e) {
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
    m.dir = Math.sign(dx) || m.dir;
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
    if (D.fly) {
      // the ghost: flies through everything and stays on its monster (haunts it)
      const hx = tx - m.dir * (e.rad * 0.3) + Math.sin(m.t * 4) * 10,
        hy = e.y - e.h - 22 + Math.cos(m.t * 3) * 6,
        ddx = hx - m.x,
        ddy = hy - m.y,
        d = Math.hypot(ddx, ddy) || 1;
      if (d > 10) {
        const s = Math.min(d, spd * dt);
        m.x += (ddx / d) * s;
        m.y += (ddy / d) * s;
      }
      close = Math.abs(tx - m.x) < reach + 20 && m.y < ty + 10 && m.y > e.y - e.h - 60;
    } else {
      // each creature stops at its own distance: they line up instead of piling on one pixel
      const stop = reach - 8 + (m.slot % 3) * 16 + (m.slot > 2 ? 8 : 0);
      if (Math.abs(dx) > stop) m.x += Math.sign(dx) * Math.min(spd * dt, Math.abs(dx) - stop);
      close =
        Math.abs(dx) <= Math.max(stop + 6, reach + 40) && reachable(m, e) && !PVP.tooHigh(m, e);
    }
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
      if (!isFoe(e, m.own) || guarded(e) || PVP.tooHigh(m, e)) continue;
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
  function darkImpact(p, x, y) {
    const k = p.spec,
      c = n => k.n[n] || 0,
      own = p.owner;
    if (c('mountain')) summon('giant', x, GROUND, own, { pow: 1 + 0.3 * (c('mountain') - 1) });
    if (c('tree') && !(own._zT > G.time)) {
      own._zT = G.time + BAL.zombieGap;
      summon('zombie', x + rnd(-30, 30), GROUND, own);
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
  const NEW = { zombie: drawZombie, giant: drawGiant };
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
  // drawWizard (render.js): the army under the wizard's feet: 6 little skulls, lit for each creature (and a crowned one
  // for the giant)
  function pips(w, gy, e) {
    if (!w.dark || G.sub === 'menu' || !(G.mode === 'arena' || G.mode === 'duel') || (e && e.ko))
      return;
    let n = 0,
      gi = false;
    for (const m of G.minions)
      if (m.own === w && m.life > 0) {
        if (m.kind === 'giant') gi = true;
        else n++;
      }
    if (n !== w._pipN) {
      if (n > (w._pipN || 0)) w._pipT = G.time;
      w._pipN = n;
    }
    if (!n && !gi && !(w._fullT > G.time)) return;
    // size in screen pixels: at least ~19 px per skull, whatever the screen (phone landscape included)
    const cw = (ctx.canvas && ctx.canvas.clientWidth) || W,
      k = W / Math.max(200, cw),
      r = Math.max(10.5, 9.5 * k),
      S = r * 2.5,
      wx0 = w.ent ? w.ent.x : w.x,
      span = (BAL.cap - 1) * S + (gi ? S * 1.2 : 0),
      x0 = clamp(wx0 - span / 2, r + 6, W - span - r - 6),
      y = gy + r * 2.6,
      pop = Math.max(0, 1 - (G.time - (w._pipT || -9)) / 0.3),
      flash = n >= BAL.cap && w._fullT > G.time ? 0.5 + 0.5 * Math.sin(G.time * 12) : 0;
    ctx.save();
    ctx.fillStyle = 'rgba(20,8,40,.45)';
    ctx.beginPath();
    ctx.ellipse(x0 + span / 2, y + r * 0.2, span / 2 + r * 1.4, r * 1.45, 0, 0, TAU);
    ctx.fill();
    for (let i = 0; i < BAL.cap; i++)
      skull(x0 + i * S, y, i < n, r * (i === n - 1 ? 1 + 0.35 * pop : 1), false, flash);
    if (gi) skull(x0 + BAL.cap * S + S * 0.2, y - 1, true, r * 1.25, true, 0);
    ctx.restore();
  }
  function skull(x, y, on, r, crown, flash) {
    ctx.globalAlpha = on ? 1 : 0.6;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.2, r, Math.PI * 0.85, Math.PI * 2.15);
    ctx.lineTo(x + r * 0.55, y + r * 0.85);
    ctx.lineTo(x - r * 0.55, y + r * 0.85);
    ctx.closePath();
    ctx.fillStyle = on
      ? flash
        ? `rgb(242,${Math.round(234 - 60 * flash)},255)`
        : '#f2ead6'
      : 'rgba(170,140,220,.55)';
    ctx.fill();
    ctx.lineWidth = Math.max(1.6, r * 0.2);
    ctx.strokeStyle = OL;
    ctx.stroke();
    if (on) {
      ctx.fillStyle = '#7a3cff';
      ctx.beginPath();
      ctx.arc(x - r * 0.38, y - r * 0.15, r * 0.26, 0, TAU);
      ctx.arc(x + r * 0.38, y - r * 0.15, r * 0.26, 0, TAU);
      ctx.fill();
    }
    if (crown) {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.7, y - r * 1.05);
      ctx.lineTo(x - r * 0.7, y - r * 1.6);
      ctx.lineTo(x - r * 0.25, y - r * 1.3);
      ctx.lineTo(x, y - r * 1.75);
      ctx.lineTo(x + r * 0.25, y - r * 1.3);
      ctx.lineTo(x + r * 0.7, y - r * 1.6);
      ctx.lineTo(x + r * 0.7, y - r * 1.05);
      ctx.closePath();
      ctx.fillStyle = '#c9a23a';
      ctx.fill();
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  return { summon, upMinion, died, tag, chew: chewTag, goes, impact, onGround, pips };
})();
