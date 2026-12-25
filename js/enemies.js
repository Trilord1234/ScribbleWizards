/* Scribble Wizards — enemies.js
   Monsters, waves and wizard status effects. */
/* ---------- enemies ---------- */
const EK = {
  slime: { n: 'Gloubi', hp: 30, spd: 55, w: 44, h: 38, rad: 22, pow: 6, col: '#6fe36b' },
  goblin: { n: 'Grognon', hp: 55, spd: 62, w: 40, h: 66, rad: 26, pow: 10, col: '#8fbf4a' },
  bat: {
    n: 'Chauve-souris',
    hp: 22,
    spd: 95,
    w: 50,
    h: 30,
    rad: 20,
    pow: 4,
    fly: 1,
    col: '#7b5bb8',
  },
  golem: { n: 'Golem', hp: 420, spd: 24, w: 110, h: 160, rad: 62, pow: 45, col: '#8a8f9c' },
  mage: { n: 'Sorcier', hp: 400, spd: 0, w: 60, h: 170, rad: 46, pow: 0, col: '#c39bff' },
};
function spawnEnemy(kind) {
  let elite = false;
  if (kind.endsWith('!')) {
    kind = kind.slice(0, -1);
    elite = true;
  }
  kind = biomeKind(kind);
  const D = EK[kind],
    m =
      (D.boss || D.dummy ? 1 : G.sub === 'adv' && G.level ? G.level.mul : 1 + 0.12 * (G.wave - 1)) *
      (G.hard && G.sub === 'adv' && !D.dummy ? 3 + (2 * G.level.i) / 15 : 1);
  if (!D.dummy) sfx(kind === 'golem' ? 'horn' : kind === 'bat' ? 'squeak' : 'spawn');
  G.enemies.push({
    kind,
    x: W + 40,
    y: D.fly ? rnd(380, 560) : GROUND,
    vx: 0,
    vy: 0,
    hp: D.hp * m,
    max: D.hp * m,
    w: D.w,
    h: D.h,
    rad: D.rad,
    t: Math.random() * 5,
    dir: -1,
    flash: 0,
    burn: 0,
    freeze: 0,
    stun: 0,
    bubble: 0,
    happy: 0,
    poss: 0,
    grabCd: 0,
    spreadT: 1,
    charmed: false,
    air: false,
    atk: 0,
    swing: 0,
    stage: 0,
    cruise: rnd(360, 560),
    seed: (Math.random() * 1e9) | 0,
    dead: false,
  });
  const e = G.enemies[G.enemies.length - 1];
  if (D.ranged) e.stopX = rnd(W - 430, W - 230);
  if (G.sub === 'adv' && G.level) e.sm = 1 + G.level.i * 0.025;
  if (D.block) e.block = D.block;
  if (elite && !D.boss) {
    e.elite = ['burn', 'freeze', 'stun'][(Math.random() * 3) | 0];
    e.hp *= 2.2;
    e.max *= 2.2;
  }
  if (D.dummy) {
    e.homeX = e.x = 1050;
    e.dps = [];
  }
  if (D.boss) {
    e.x = W + (D.fly ? 160 : 110);
    bossIntro(e);
    if (D.core) devourerIntro(e);
  } else if (G.level && G.level.center && !D.part && !D.dummy && Math.random() < 0.5) {
    e.x = -40;
    e.fromL = 1;
    e.dir = 1;
    if (D.ranged) e.stopX = rnd(230, 430);
  }
}
function mkMage(w) {
  const D = EK.mage;
  return {
    kind: 'mage',
    wz: w,
    x: w.x,
    y: GROUND,
    vx: 0,
    vy: 0,
    hp: D.hp,
    max: D.hp,
    w: D.w,
    h: D.h,
    rad: D.rad,
    t: 0,
    dir: w.side,
    flash: 0,
    burn: 0,
    freeze: 0,
    stun: 0,
    bubble: 0,
    loveT: 0,
    poss: 0,
    charmed: false,
    air: false,
    ko: false,
    koT: 0,
    seed: 1,
    dead: false,
  };
}
// Coins only lure the few greedy monsters closest to them (a chest lures more); bosses, fliers and shooters don't care.
function coinLures() {
  G.lureF = G.time;
  for (const e of G.enemies) e.lure = null;
  const ok = e => {
    const D = EK[e.kind] || {};
    return (
      !e.dead &&
      !e.poss &&
      !e.charmed &&
      e.kind !== 'mage' &&
      !D.boss &&
      !D.fly &&
      !D.ranged &&
      !D.part &&
      !D.dummy &&
      !D.support
    );
  };
  const give = (c, x, cap, range) => {
    const cand = G.enemies
      .filter(e => ok(e) && !e.lure && Math.abs(e.x - x) < range)
      .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    for (let i = 0; i < Math.min(cap, cand.length); i++) cand[i].lure = c;
  };
  for (const c of G.pickups) if (!c.dead && c.chest) give(c, c.x, 5, 700);
  for (const c of G.pickups) if (!c.dead && !c.chest) give(c, c.x, c.cursed ? 2 : 1, 420);
  for (const p of G.projs) if (!p.dead && p.spec.n.coin) give({ x: p.x, fly: true }, p.x, 1, 320);
}
function nearestCoin(e) {
  if (e.kind === 'mage') {
    let best = null,
      bd = 480;
    for (const c of G.pickups) {
      if (c.dead) continue;
      const d = Math.abs(c.x - e.x) - (c.chest ? 3000 : 0);
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
    return best;
  }
  if (G.lureF !== G.time) coinLures();
  const c = e.lure;
  return c && (c.fly || !c.dead) ? c : null;
}
// the star button (bottom left): raises the shield and calls the Codex; golden in the heavens
const STARBTN = { x: 62, r: 42 };
const starBtnY = () => H - 56;
function starBtnOn() {
  const w = WZ[0];
  return (
    G.mode === 'arena' &&
    G.sub !== 'menu' &&
    !G.over &&
    !G.sq &&
    (celestial() || circL(w).includes('shield') || cxOn(w))
  );
}
function drawStarBtn() {
  if (!starBtnOn()) return;
  const w = WZ[0],
    gold = celestial(),
    has = gold || (w.layers && w.layers.includes('shield')),
    cd = Math.max(0, w.shieldCd || 0),
    up = w.shield > 0,
    ready = has && cd <= 0 && !up,
    t = G.time;
  const x = STARBTN.x,
    y = starBtnY(),
    r = STARBTN.r,
    main = gold ? '#ffd76e' : has ? '#62c8ff' : '#8a84a8';
  ctx.save();
  ctx.translate(x, y);
  if (ready || up) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.7);
    g.addColorStop(0, gold ? 'rgba(255,215,110,.45)' : 'rgba(98,200,255,.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.7, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  const bg = ctx.createRadialGradient(0, -r * 0.3, 4, 0, 0, r);
  bg.addColorStop(0, gold ? '#5a3a10' : '#2a2050');
  bg.addColorStop(1, gold ? '#2a1a04' : '#0a0620');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = gold ? '#c8962a' : '#3a3060';
  ctx.lineWidth = 5;
  ctx.stroke();
  if (has && !ready && !up && w.shieldCd) {
    const tot = (w.shieldLv >= 2 ? 5 : 3) + 2;
    ctx.strokeStyle = main;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - cd / tot));
    ctx.stroke();
  } else if (ready || up) {
    ctx.strokeStyle = gold
      ? `rgba(255,230,150,${0.6 + 0.4 * Math.sin(t * 5)})`
      : `rgba(98,200,255,${0.6 + 0.4 * Math.sin(t * 5)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r - 4, 0, TAU);
    ctx.stroke();
  }
  // the star itself
  ctx.save();
  ctx.rotate(gold ? t * 0.4 : 0);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const rr = i % 2 ? r * 0.22 : r * 0.58,
      a = -Math.PI / 2 + (i * Math.PI) / 4;
    i
      ? ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
      : ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  const sg = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
  sg.addColorStop(0, ready || up ? '#ffffff' : '#c8c0e0');
  sg.addColorStop(1, ready || up ? main : '#6a6488');
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.strokeStyle = gold ? '#7a5a10' : '#1a1438';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
  const lbl = !has
    ? ''
    : up
      ? 'Actif !'
      : ready
        ? gold
          ? 'Bouclier céleste'
          : 'Bouclier'
        : Math.ceil(cd) + ' s';
  outlined(
    lbl,
    r + 12,
    6,
    ready || up ? (gold ? '#ffe9a0' : '#bfeaff') : '#a8a0c0',
    '800 16px Nunito, sans-serif',
    'left',
    4
  );
  ctx.restore();
}
function starBtnHit(wp) {
  return starBtnOn() && Math.hypot(wp.x - STARBTN.x, wp.y - starBtnY()) < STARBTN.r + 10;
}
function hurtWizard(force) {
  if (G.hearts <= 0) return;
  if (!force && G.invT > G.time) return;
  G.invT = G.time + 1.3;
  G.hearts--;
  if (!G.hitHold) G.hits = (G.hits || 0) + 1;
  WZ[0].hurt = 1.2;
  G.shake = 16;
  sfx('hurt');
  if (G.hearts <= 0 && !G.over) {
    G.over = true;
    G.waveActive = false;
    sfx('sad');
    if (G.sub === 'adv') levelFail();
  }
}
// Ground effects are limited per spot, not per map: the same effect can't pile up in one place,
// but you can still cover the whole arena with fire or thorns.
const ZCAP = {
  cloud: 1,
  slow: 1,
  web: 1,
  fire: 2,
  ice: 1,
  blizzard: 1,
  poison: 2,
  thorns: 2,
  firewall: 1,
  tri: 1,
  hole: 1,
  tornado: 1,
  pull: 1,
};
function capZones() {
  const kept = new Map();
  let total = 0,
    bomb = 0;
  // too many bombs waiting on the ground: the oldest ones go off sooner
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i];
    if (z.t === 'bomb' && ++bomb > 80 && z.l > 0) z.l = 0;
  } // past 80 bombs, the oldest ones explode right away
  for (let i = G.zones.length - 1; i >= 0; i--) {
    const z = G.zones[i],
      cap = ZCAP[z.t];
    if (!cap) continue;
    total++;
    const k = z.t + '|' + (z.own && z.own.i),
      L = kept.get(k) || [];
    const here = L.filter(
      o => Math.hypot(o.x - z.x, (o.y || 0) - (z.y || 0)) < ((o.r || 80) + (z.r || 80)) * 0.45
    ).length;
    if (here >= cap || total > 60) {
      if (z.l > 0.4) z.l = 0.4;
      continue;
    }
    L.push(z);
    kept.set(k, L);
  }
}
// Crowd control wears off: a monster kept frozen, stunned, trapped or dancing for 3 s resists for 2.5 s.
// After a control effect ends, the monster is immune to that same effect for 3 s.
const CCS = [
  'freeze',
  'stun',
  'bubble',
  'dance',
  'cocoon',
  'moonwalk',
  'fear',
  'happy',
  'poss',
  'hug',
  'shrink',
  'frogT',
  'netT',
];
/* ======================= resistance: the game's shared rule (enemies.js ccLock), changed for the WHOLE game =======
   Before (5.0 base): once a control effect (freeze, stun, bubble, dance, cocoon, moonwalk, fear, happy, poss, hug,
   shrink) ENDS, the same effect is blocked on that monster for 6 s.
   Now (Trilord): the lock is 3 s, and each new application of the same effect lasts less: 100 % → 70 % → 50 %
   (floor 50 %) of its normal (capped) duration; back to 100 % once the monster stayed free of that effect for 3 s
   after the lock (6 s after it ended). A shortened or blocked application shows a small « Résiste ! » puff.
   ccDR keeps its hard caps; its anti-lock (controlled 1.3 s in a row, ccAcc / ccImm) now frees the monster for 3 s. Bosses / dummies never go through
   ccLock (they keep their own immunities), wizards neither (duel: their cooldowns stay).
   The frog (frogT) and the net (netT) are in CCS, so the same rule handles them. The sand and the vortex hold a monster
   by position, not by a status: they follow the same numbers with their own counters (ccHoldF / ccHoldEnd). */
const CC_LOCK = 3,
  CC_RESET = 3,
  CC_STEP = [1, 0.7, 0.5];
// the hard caps of ccDR (enemies.js), so that the 70 % / 50 % apply to the duration the monster really gets
const CC_CAPS = {
  freeze: 1,
  stun: 0.6,
  cocoon: 1,
  bubble: 1.2,
  dance: 1.2,
  happy: 1.2,
  moonwalk: 1.2,
  fear: 1.2,
  hug: 1.2,
};
const ccLocked = (e, k) => !!(e.ccL && e.ccL[k] > G.time);
function ccLock(e) {
  const L = e.ccL || (e.ccL = {}),
    A = e.ccA || (e.ccA = {}),
    N = e.ccN || (e.ccN = {}),
    E = e.ccE || (e.ccE = {}),
    M = e.ccM || (e.ccM = {});
  let blocked = false,
    short = false;
  for (const k of CCS) {
    const v = e[k] > 0;
    if (v && !A[k]) {
      if (L[k] > G.time) {
        // still locked (3 s after the last one ended): as before, it does not land
        if (k === 'shrink') unshrink(e);
        if (k === 'bubble') {
          if (e.bubble > 0.02) blocked = true;
          e.bubble = 0.01;
          continue;
        }
        e[k] = 0;
        if (k === 'freeze') e.brittle = false;
        blocked = true;
        continue;
      }
      if (!(G.time - (E[k] == null ? -1e9 : E[k]) <= CC_LOCK + CC_RESET)) N[k] = 0;
      const f = CC_STEP[Math.min(N[k] || 0, CC_STEP.length - 1)];
      N[k] = (N[k] || 0) + 1;
      A[k] = 1;
      // this application ends at M[k] at the latest: new hits while it lasts do not stretch it any more
      const d = Math.min(e[k], CC_CAPS[k] || 1e9) * f;
      M[k] = G.time + d;
      e[k] = d;
      if (f < 1) short = true;
    } else if (v) {
      const rem = M[k] - G.time;
      if (e[k] > rem) e[k] = Math.max(rem, 0.001); // (its own timer ends it next frame: the bubble still pops)
    } else if (A[k]) {
      A[k] = 0;
      L[k] = G.time + CC_LOCK;
      E[k] = G.time;
    }
  }
  if (blocked && !(e.immT > 0)) e.immT = 1;
  if (blocked || short) ccResist(e);
}
// same numbers for the sand and the vortex: how long this monster can be held now, and the end of a hold
function ccHoldF(e, k, base) {
  const N = e.ccN || (e.ccN = {}),
    E = e.ccE || (e.ccE = {});
  if (!(G.time - (E[k] == null ? -1e9 : E[k]) <= CC_LOCK + CC_RESET)) N[k] = 0;
  return base * CC_STEP[Math.min(N[k] || 0, CC_STEP.length - 1)];
}
function ccHoldEnd(e, k) {
  const N = e.ccN || (e.ccN = {}),
    E = e.ccE || (e.ccE = {}),
    L = e.ccL || (e.ccL = {});
  N[k] = (N[k] || 0) + 1;
  E[k] = G.time;
  L[k] = G.time + CC_LOCK;
}
let ccResTxtT = -1;
function ccResist(e, word) {
  if (e.resT > G.time && e.resT <= G.time + 1.5) return;
  e.resT = G.time + 1.5;
  burst(e.x, e.y - (e.h || 60) / 2, '#ffe7a8', 8, 160, 'spark', 4);
  if (!(ccResTxtT > G.time - 0.3 && ccResTxtT <= G.time)) {
    ccResTxtT = G.time;
    txt(e.x, e.y - (e.h || 60) - 24, word || 'Résiste !', '#ffe7a8', 18);
  }
}
function ccDR(e, dt) {
  // hard caps: control effects are short
  const boss = EK[e.kind] && (EK[e.kind].boss || EK[e.kind].part);
  if (!boss) {
    if (e.freeze > 1) e.freeze = 1;
    if (e.stun > 0.6) e.stun = 0.6;
    if (e.cocoon > 1) e.cocoon = 1;
    if (e.bubble > 1.2) e.bubble = 1.2;
    if (e.dance > 1.2) e.dance = 1.2;
    if (e.happy > 1.2) e.happy = 1.2;
    if (e.moonwalk > 1.2) e.moonwalk = 1.2;
    if (e.fear > 1.2) e.fear = 1.2;
    if (e.hug > 1.2) e.hug = 1.2;
    if (e.sleep > 1) e.sleep = 1;
  }
  const c =
    e.freeze > 0 ||
    e.stun > 0 ||
    e.bubble > 0 ||
    e.dance > 0 ||
    e.cocoon > 0 ||
    e.happy > 0 ||
    e.moonwalk > 0 ||
    e.fear > 0;
  if (e.ccImm > 0) {
    e.ccImm -= dt;
    if (c) {
      e.freeze = 0;
      e.brittle = false;
      e.stun = 0;
      e.sleep = 0;
      if (e.bubble > 0.02) e.bubble = 0.01;
      e.dance = 0;
      e.cocoon = 0;
      e.happy = 0;
      e.moonwalk = 0;
      e.fear = 0;
    }
    return;
  }
  if (c) {
    e.ccAcc = (e.ccAcc || 0) + dt;
    if (e.ccAcc > 1.3) {
      e.ccAcc = 0;
      e.ccImm = CC_LOCK;
      burst(e.x, e.y - e.h / 2, '#ffe7a8', 12, 200);
      ccResist(e);
    }
  } // (frees it for 3 s, the same as the lock)
  else e.ccAcc = Math.max(0, (e.ccAcc || 0) - dt * 0.5);
}
// the zones around a monster: the speed factor of the game zones, then the quicksand pit (synergies: three more)
// (a wizard on a floor of a duel arena feels the zones of that floor: PVP.zoneFx)
function zoneFx(e, dt, isMage) {
  return isMage && PVP.on() ? PVP.zoneFx(e, dt) : zoneFxAll(e, dt, isMage);
}
function zoneFxAll(e, dt, isMage) {
  return SYN3.sand(e, dt, isMage, zoneFx0(e, dt, isMage));
}
// In the adventure, what pulls or throws a monster never brings it closer to the wizard (Aimant, Deux traits, Trou noir,
// Aspirateur à fantômes): awayFrom = the side away from him; pullX = where a pull starts, on the farthest monster it can
// catch, so the monsters gather there; pullStep = a step of that pull, 0 if it would go towards him (he is then only held)
const awayFrom = x => (x < WZ[0].x ? -1 : 1);
function pullX(x, y, R, own) {
  if (G.mode !== 'arena') return x;
  const s = awayFrom(x);
  let bx = x;
  for (const e of G.enemies)
    if (
      isFoe(e, own) &&
      !heavy(e) &&
      awayFrom(e.x) === s &&
      (e.x - bx) * s > 0 &&
      Math.hypot(e.x - x, e.y - e.h / 2 - y) < R
    )
      bx = e.x;
  return clamp(bx, 40, W - 40);
}
const pullStep = (e, v) => (G.mode === 'arena' && v * awayFrom(e.x) < 0 ? 0 : v);
function zoneFx0(e, dt, isMage) {
  let sf = 1;
  for (const z of G.zones) {
    if (isMage && z.own === e.wz) continue;
    const d = Math.hypot(e.x - z.x, e.y - e.h / 2 - z.y);
    if (z.t === 'slow' && d < z.r) {
      sf *= Math.pow(0.25, 0.6 + 0.4 * (z.pow || 1));
      if (z.dark) dmgEnemy(e, 3 * dt, null, true);
    }
    if (z.t === 'hole' && d < z.r) {
      if (!isMage && !heavy(e)) {
        const s = ((z.x - e.x) / (d + 1)) * 260 * dt,
          q = pullStep(e, s);
        e.x += q;
        if (q !== s) sf *= 0.5;
        if (EK[e.kind].fly) e.cruise += (z.y - e.cruise) * dt;
      }
      if (d < 90) dmgEnemy(e, 14 * dt, null, true);
    }
    if (z.t === 'poison' && d < z.r + e.rad * 0.5) {
      dmgEnemy(e, 10 * (z.pow || 1) * dt, null, true);
      if (Math.random() < 0.1)
        part('dot', e.x + rnd(-15, 15), e.y - e.h, 0, -40, 0.6, 3, '#8dff6a');
    }
    if (z.t === 'thorns' && Math.abs(e.x - z.x) < z.r && e.y > GROUND - 40) {
      sf *= 0.6;
      dmgEnemy(e, 5 * dt, null, true);
    }
    if (
      z.t === 'tri' &&
      Math.abs(e.x - z.x) < z.r * (1 - (GROUND - e.y) / 170) &&
      e.y > GROUND - 170
    ) {
      dmgEnemy(e, 7 * dt, null, true);
      if (Math.random() < dt * 6) part('spark', e.x, e.y - e.h / 2, 0, -60, 0.4, 3, '#7cf2c8');
    }
    if (z.t === 'firewall' && Math.abs(e.x - z.x) < z.r + e.w / 2) {
      sf *= 0.5;
      e.fwT = (e.fwT || 0) - dt;
      if (e.fwT <= 0) {
        e.fwT = 0.5;
        addBurn(e, 2, z.dk, false, true);
      }
    }
    if (
      z.t === 'dozer' &&
      !isMage &&
      Math.abs(e.x - z.x) < z.r + e.w / 2 &&
      e.y > GROUND - 60 &&
      !heavy(e)
    ) {
      e.x = z.x + Math.sign(z.vx) * (z.r + e.w / 2 + 2);
      if (!z.hitSet.has(e)) {
        z.hitSet.add(e);
        dmgEnemy(e, 12, e.x);
      }
    }
    if (z.t === 'fire' && Math.abs(e.x - z.x) < z.r && e.y > GROUND - 40) {
      e.fireT = (e.fireT || 0) - dt;
      if (e.fireT <= 0) {
        e.fireT = 0.6;
        if (!z.once || !(e.burn > 0)) addBurn(e, 1, z.dk, false, true);
      }
    }
    if (z.t === 'ice' && Math.abs(e.x - z.x) < z.r && e.y > GROUND - 40) sf *= 0.35;
    if (z.t === 'blizzard' && Math.abs(e.x - z.x) < z.r) sf *= 0.3;
    if (z.t === 'pull' && d < z.r && !isMage && !heavy(e)) {
      const s = ((z.x - e.x) / (d + 1)) * 420 * dt,
        q = pullStep(e, s);
      e.x += q;
      if (q !== s) sf *= 0.5;
      if (EK[e.kind].fly) e.y += (z.y - e.y) * 2 * dt;
    }
    if (z.t === 'web' && Math.abs(e.x - z.x) < z.r && e.y > GROUND - 40) {
      sf *= 0.06;
      if (!e.webTxt) {
        e.webTxt = 1;
      }
    }
    if (z.t === 'cloud' && Math.abs(e.x - z.x) < z.r) {
      sf *= z.snow ? 0.45 : 0.7;
      dmgEnemy(e, (z.snow ? 5 : 3) * dt, null, true);
      if (z.snow && Math.random() < dt * 0.4) e.freeze = Math.max(e.freeze || 0, 1);
    }
    if (z.t === 'tornado' && Math.abs(e.x - z.x) < z.r && e.y > GROUND - 260) {
      if (isMage) {
        dmgEnemy(e, 6 * dt, null, true);
        if (z.fire && !(e.burn > 0)) addBurn(e, 1, false, false, true);
      } else if (!(e.tornT > 0) && !heavy(e)) {
        e.tornT = 1;
        e.vy = -650;
        e.vx = rnd(-260, 260);
        if (!EK[e.kind].fly) e.air = true;
        dmgEnemy(e, 10, e.x);
        if (z.fire) addBurn(e, 1, false, false, true);
      }
    }
  }
  return Math.max(sf, EK[e.kind] && EK[e.kind].boss ? 0.8 : 0.6);
}
// a wizard's step in a duel. The vertical part (floors, ladders, jumps, falls) is PVP.stepBody, the resistance to the
// controls PVP.wizCC (duel-arenas.js)
function upMage(e, dt) {
  const b = PVP.body(e);
  const w = e.wz;
  e.t += dt;
  e.hug = Math.max(0, (e.hug || 0) - dt);
  if (e.shrink > 0) {
    e.shrink -= dt;
    if (e.shrink <= 0) unshrink(e);
  }
  if (e.pois > 0 && !e.ko) {
    e.pois -= dt;
    dmgEnemy(e, 4 * dt, null, true);
  }
  e.dance = Math.max(0, (e.dance || 0) - dt);
  e.cocoon = Math.max(0, (e.cocoon || 0) - dt);
  e.flash = Math.max(0, e.flash - dt);
  // (a last ball may still land on a beaten wizard: no bubble or ice block on it; beaten in mid-air, it falls to the floor)
  if (e.ko) {
    e.koT += dt;
    e.bubble = 0;
    e.freeze = 0;
    if (b.st !== 'floor') {
      if (b.st === 'climb') {
        b.st = 'air';
        b.vy = 0;
        b.vx = 0;
      }
      PVP.stepBody(e, dt);
    }
    return;
  }
  if (e.burn > 0) {
    e.burn -= dt;
    if (e.burn <= 0) e.burnS = 0;
    dmgEnemy(e, 6 * (e.burnS || 1) * dt, null, true);
    if (Math.random() < 0.6)
      part(
        'fire',
        e.x + rnd(-25, 25),
        e.y - rnd(0, e.h),
        rnd(-20, 20),
        rnd(-120, -40),
        0.5,
        rnd(8, 14),
        e.curse ? 'purple' : e.blue ? 'blue' : 'orange'
      );
    if (e.ko) return;
  }
  e.slow = zoneFx(e, dt, true);
  if (e.ko) return;
  if (e.loveT > 0) {
    e.loveT -= dt;
    if (Math.random() < 0.1) part('heart', e.x, e.y - e.h, rnd(-20, 20), -60, 0.8, 10, '#ff6fae');
  }
  PVP.wizCC(e, dt);
  // a bubble floats up from where it caught the wizard
  if (e.bubble > 0) {
    if (!b.bub) {
      b.bub = true;
      b.by = e.y;
      b.st = 'air';
      b.vx = 0;
      b.vy = 0;
    }
    e.bubble -= dt;
    e.y += (Math.max(340, b.by - 230) - e.y) * 2 * dt;
    b.vy = 0;
    e.wz.x = e.x;
    if (e.bubble <= 0) {
      burst(e.x, e.y - e.h / 2, '#a6f6ff', 16, 220);
      sfx('pop');
      e.air = true;
      e.vy = 0;
    }
  } else {
    if (b.bub) {
      b.bub = false;
      b.fy0 = b.by;
    }
    PVP.stepBody(e, dt);
  }
  if (e.freeze > 0) e.freeze -= dt;
  if (e.stun > 0) {
    e.stun -= dt;
    if (e.sleep > 0 && Math.random() < dt * 2)
      part('zz', e.x + 10, e.y - 150, 20, -30, 1.2, 18, '#c8d8ff');
  }
}
function keepIn(e) {
  // once a monster is on screen, spells can push it around but never out of the arena
  const D = EK[e.kind];
  if (!D || D.boss || D.part || D.dummy || G.mode !== 'arena') return;
  if (e.charmed || e.fear > 0 || e.moonwalk > 0) return; // a monster that leaves (charmed, scared, moonwalking) must be able to walk out
  const m = Math.max(20, e.w / 2);
  if (!e.inside) {
    if (e.x > m + 10 && e.x < W - m - 10) e.inside = 1;
    else return;
  }
  if (e.x < m) {
    e.x = m;
    if (e.vx < 0) e.vx = 0;
    e.kb = 0;
  } else if (e.x > W - m) {
    e.x = W - m;
    if (e.vx > 0) e.vx = 0;
    e.kb = 0;
  }
  if (e.y - e.h < -10 && D.fly) {
    e.y = e.h - 10;
  }
}
// a monster's step, then the hold of the Lance-filet (synergies)
function upEnemy(e, dt) {
  stepEnemy(e, dt);
  if (e.netT > 0) SYNX.netHold(e, dt);
  SYN3.step(e, dt);
}
function stepEnemy(e, dt) {
  if (e.kind === 'mage') {
    upMage(e, dt);
    return;
  }
  const D = EK[e.kind];
  if (D.nokb && e.vx) {
    e.vx = 0;
    e.kb = 0;
  }
  if (D.noDebuff) {
    cleanse(e);
    e.slow = 1;
  }
  if (e.ward > 0) {
    e.ward -= dt;
    cleanse(e);
  }
  if (D.imm) immuneFx(e, D);
  if (e.elite && e[e.elite] > 0) {
    e[e.elite] = 0;
    if (e.elite === 'freeze') e.brittle = false;
    if (!(e.immT > 0)) {
      e.immT = 1.2;
    }
  }
  e.immT = Math.max(0, (e.immT || 0) - dt);
  if (!D.boss && !D.dummy) {
    ccLock(e);
    ccDR(e, dt);
  }
  e.t += dt;
  e.flash = Math.max(0, e.flash - dt);
  e.swing = Math.max(0, e.swing - dt * 3);
  e.grabCd = Math.max(0, e.grabCd - dt);
  e.tornT = Math.max(0, (e.tornT || 0) - dt);
  e.dance = Math.max(0, (e.dance || 0) - dt);
  e.cocoon = Math.max(0, (e.cocoon || 0) - dt);
  e.slowT = Math.max(0, (e.slowT || 0) - dt);
  e.hug = Math.max(0, (e.hug || 0) - dt);
  if (e.shrink > 0) {
    e.shrink -= dt;
    if (e.shrink <= 0) unshrink(e);
  }
  if (e.pois > 0) {
    e.pois -= dt;
    dmgEnemy(e, 4 * dt, null, true);
    if (Math.random() < dt * 6)
      part('dot', e.x + rnd(-12, 12), e.y - e.h, 0, -40, 0.6, 3, '#8dff6a');
    if (e.dead) return;
  }
  if (e.burn > 0) {
    e.burn -= dt;
    if (e.burn <= 0) e.burnS = 0;
    dmgEnemy(e, 7 * (e.burnS || 1) * dt, null, true);
    if (Math.random() < 0.4 + 0.1 * (e.burnS || 1))
      part(
        'fire',
        e.x + rnd(-e.w / 2, e.w / 2),
        e.y - rnd(0, e.h),
        rnd(-20, 20),
        rnd(-120, -40),
        0.5,
        rnd(8, 14),
        e.curse ? 'purple' : e.blue ? 'blue' : 'orange'
      );
    if (e.curse && !e.spread) {
      e.spreadT -= dt;
      if (e.spreadT <= 0) {
        e.spread = true;
        for (const o of G.enemies)
          if (
            o !== e &&
            !o.dead &&
            !(o.burn > 0) &&
            o.kind !== 'mage' &&
            Math.abs(o.x - e.x) < 100 &&
            Math.abs(o.y - e.y) < 120
          ) {
            o.burn = 3.2;
            o.burnS = Math.max(1, (e.burnS || 1) - 1);
            o.curse = true;
            o.spread = true;
            for (let i = 0; i < 6; i++)
              part(
                'fire',
                (e.x + o.x) / 2,
                e.y - e.h / 2,
                rnd(-60, 60),
                rnd(-60, 0),
                0.4,
                8,
                'purple'
              );
            break;
          }
      }
    }
    if (e.dead) return;
  }
  const sf = zoneFx(e, dt, false);
  if (e.dead) return;
  if (D.part) {
    upVoidPart(e, dt);
    return;
  }
  if (D.sEye) {
    upSEye(e, dt);
    return;
  }
  if (D.sWheel) {
    upSWheel(e, dt);
    return;
  }
  if (D.boss) {
    upBoss(e, dt, sf);
    return;
  }
  if (D.dummy) {
    e.x = e.homeX;
    e.y = GROUND;
    e.air = false;
    e.bubble = 0;
    if (e.freeze > 0) e.freeze -= dt;
    if (e.stun > 0) e.stun -= dt;
    if (G.time - (e.lastHit || 0) > 3) e.hp = Math.min(e.max, e.hp + e.max * dt);
    return;
  }
  if (e.bubble > 0) {
    e.bubble -= dt;
    const ty = D.fly ? e.cruise - 120 : GROUND - 250;
    e.y += (ty - e.y) * 2 * dt;
    e.x += Math.sin(e.t * 2) * 20 * dt;
    if (e.bubble <= 0) {
      burst(e.x, e.y - e.h / 2, '#a6f6ff', 16, 220);
      sfx('pop');
      if (!D.fly) {
        e.air = true;
        e.vy = 0;
        e.vx = 0;
        e.dropDmg = true;
      }
    }
    return;
  }
  if (e.air) {
    e.vy += 1600 * dt * sf;
    e.x += e.vx * dt * sf;
    e.y += e.vy * dt * sf;
    if (e.y >= GROUND) {
      e.y = GROUND;
      e.air = false;
      e.vx = 0;
      if (e.dropDmg) {
        e.dropDmg = false;
        dmgEnemy(e, 20, e.x);
      }
      for (let i = 0; i < 5; i++)
        part(
          'smoke',
          e.x + rnd(-20, 20),
          GROUND - 4,
          rnd(-80, 80),
          rnd(-40, -5),
          0.6,
          rnd(8, 14),
          'rgba(200,190,170,.5)'
        );
    }
    e.x = clamp(e.x, WZ[0].x + 40, W + 80);
    return;
  }
  if (e.freeze > 0) {
    e.freeze -= dt;
    if (e.freeze <= 0) e.brittle = false;
    return;
  }
  if (e.moonwalk > 0) {
    e.moonwalk -= dt;
    e.dance = Math.max(e.dance || 0, 0.2);
    e.dir = -1;
    e.x += D.spd * 0.7 * dt;
    if (Math.random() < dt * 3)
      part('zz', e.x, e.y - e.h - 10, rnd(-30, 30), -50, 1, 18, '#ff9de2', { ch: '♪' });
    if (e.x > W + 60) {
      e.dead = true;
      G.score++;
    }
    return;
  }
  if (e.stun > 0) {
    e.stun -= dt;
    e.sleep = Math.max(0, (e.sleep || 0) - dt);
    if (e.sleep > 0 && Math.random() < dt * 2)
      part('zz', e.x + 10, e.y - e.h, 20, -30, 1.2, 18, '#c8d8ff');
    return;
  }
  if (e.happy > 0) {
    e.happy -= dt;
    return;
  }
  if (e.fear > 0) {
    e.fear -= dt;
    e.dir = 1;
    e.x += D.spd * 1.9 * dt;
    if (Math.random() < 0.1)
      part('drop', e.x, e.y - e.h, rnd(-40, 40), -120, 0.6, 3, '#bfe6ff', { g: 600 });
    if (e.x > W + 60) {
      e.dead = true;
      G.score++;
    }
    return;
  }
  if (Math.abs(e.vx) > 1) {
    e.x += e.vx * dt;
    e.vx *= Math.pow(0.004, dt);
  }
  if (
    D.ranged &&
    e.stopX &&
    (e.fromL ? e.x >= e.stopX : e.x <= e.stopX) &&
    !e.charmed &&
    !(e.poss > 0)
  ) {
    e.aiming = true;
    e.dir = e.fromL ? 1 : -1;
    if (D.support) {
      supportAct(e, D, dt, sf);
      e.atkT = 99;
    }
    e.atkT = (e.atkT == null ? 1.2 : e.atkT) - dt * sf;
    if (e.atkT <= 0) {
      e.atkT = 2.6;
      e.swing = 1;
      eShot('arrow', e.x - 24, e.y - 40, WZ[0].x, GROUND - 80);
      sfx('whoosh');
    }
    return;
  }
  const spd = (e.sm || 1) * D.spd * sf * (e.burn > 0 ? 1.6 : 1) * (e.slowT > 0 ? 0.5 : 1);
  if (e.charmed) {
    e.dir = 1;
    e.x += spd * 1.3 * dt;
    if (D.fly) e.y += (e.cruise - e.y) * dt;
    if (Math.random() < 0.05) part('heart', e.x, e.y - e.h, rnd(-20, 20), -60, 0.8, 10, '#ff6fae');
    if (e.x > W + 60) {
      e.dead = true;
      G.score++;
    }
    return;
  }
  if (e.poss > 0) {
    e.poss -= dt;
    if (Math.random() < 0.2)
      part('smoke', e.x, e.y - e.h / 2, rnd(-20, 20), -40, 0.6, 10, 'rgba(150,255,150,.3)');
    if (e.poss <= 0) {
      e.stun = 0.6;
      dmgEnemy(e, e.max * 0.35, e.x);
      return;
    }
    let t = null,
      bd = 1e9;
    for (const o of G.enemies) {
      if (o === e || o.dead || o.poss || o.charmed) continue;
      const d = Math.abs(o.x - e.x);
      if (d < bd) {
        bd = d;
        t = o;
      }
    }
    if (t) {
      e.dir = t.x < e.x ? -1 : 1;
      if (bd > (e.w + t.w) / 2 + 6) e.x += e.dir * spd * 1.4 * dt;
      else {
        e.atk += dt;
        if (e.atk > 0.6) {
          e.atk = 0;
          e.swing = 1;
          dmgEnemy(t, D.pow + 8, t.x);
          burst(t.x, t.y - t.h / 2, '#9dff9d', 8, 200);
        }
      }
      if (D.fly) e.y += (t.y - e.y) * dt;
    } else {
      e.dir = 1;
      e.x += spd * dt;
      if (e.x > W + 60) {
        e.dead = true;
        G.score++;
      }
    }
    return;
  }
  let tx = WZ[0].x;
  const coin = nearestCoin(e);
  if (coin) tx = coin.x;
  const dir = tx < e.x ? -1 : 1;
  e.dir = dir;
  if (Math.abs(tx - e.x) > 6) e.x += dir * spd * dt;
  if (
    coin &&
    !coin.fly &&
    coin.ground &&
    Math.abs(coin.x - e.x) < (coin.chest ? 40 : 26) &&
    !D.fly
  ) {
    if (coin.chest) {
      coin.dead = true;
      for (const o of G.enemies)
        if (!o.dead && !o.poss && o.kind !== 'mage' && Math.abs(o.x - coin.x) < 260) o.happy = 3;
      burst(coin.x, GROUND - 30, '#ffc93c', 40, 380, 'star', 8);
      sfx('chest');
    } else if (coin.cursed) {
      explodeCoin(coin, e);
      e.happy = 1;
    } else {
      coin.dead = true;
      e.happy = 1.4;
      sfx('coin');
    }
    if (e.dead) return;
  }
  if (e.kind === 'golem') {
    e.stepT = (e.stepT || 0) + dt;
    if (e.stepT > 0.8) {
      e.stepT = 0;
      sfx('step');
      G.shake = Math.max(G.shake, 2);
    }
  }
  if (D.fly && Math.random() < dt * 0.4) sfx('squeak');
  if (D.fly) {
    const ty = Math.abs(e.x - WZ[0].x) < 320 ? GROUND - 70 : e.cruise;
    e.y += (ty + Math.sin(e.t * 3) * 26 - e.y) * Math.min(1, 3 * dt);
  } else
    for (const q of G.props) {
      if (q.dead || q.y > e.y - 2 || q.y + q.h < e.y - e.h) continue;
      if (e.x + e.w / 2 <= q.x || e.x - e.w / 2 >= q.x + q.w) continue;
      if (q.kind === 'tramp') {
        const dir = e.x >= q.x + q.w / 2 ? 1 : -1,
          tx = clamp(e.x + dir * rnd(200, 280), WZ[0].x + 120, W - 70);
        e.air = true;
        e.vy = -700;
        e.vx = (tx - e.x) / 0.875;
        sfx('boing');
        q.flash = 0.2;
        break;
      }
      e.x = e.x > q.x + q.w / 2 ? q.x + q.w + e.w / 2 : q.x - e.w / 2;
      if (q.kind === 'tomb' && e.grabCd <= 0 && !heavy(e)) {
        e.stun = 1.6;
        e.grabCd = 4;
        q.handT = 0.9;
        q.handX = e.x;
        sfx('evil');
        dmgEnemy(e, 8, e.x);
        break;
      }
      e.atk += dt * sf;
      if (e.atk > 0.7) {
        e.atk = 0;
        e.swing = 1;
        hitProp(q, D.pow, null, e.x > q.x ? q.x + q.w : q.x, e.y - e.h * 0.6);
      }
      break;
    }
  if (e.fromL ? e.x + e.w / 2 > WZ[0].x - 30 : e.x - e.w / 2 < WZ[0].x + 30) {
    const w = WZ[0],
      sd = e.fromL ? -1 : 1;
    if (w.shield > 0) {
      e.x = w.x + sd * (70 + e.w / 2);
      if (!heavy(e)) {
        if (!D.fly) e.air = true;
        e.vy = -(w.shieldBounce ? 900 : 450);
        e.vx = sd * (w.shieldBounce ? 950 : 380);
      }
      sfx(w.shieldBounce ? 'boing' : 'shield');
      SYNFX2.shield(w, e);
      if (w.shieldLv >= 3) dmgEnemy(e, 30, e.x);
      else if (w.shieldDark) dmgEnemy(e, 12, e.x);
      if (w.shieldIce) e.freeze = Math.max(e.freeze || 0, 2);
    } else {
      e.dead = true;
      burst(e.x, e.y - e.h / 2, D.col, 16, 260);
      hurtWizard();
    }
  }
}
