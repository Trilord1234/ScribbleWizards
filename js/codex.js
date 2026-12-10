/* Scribble Wizards — codex.js
   Forbidden Codex: the rule language (QUAND / DÈS QUE / TANT QUE, ET / OU / NON) that drives each ball, its physics hooks, drawing and ready-made powers. */
/* ---------- codex ---------- */
// Le Codex Interdit : un langage de règles (QUAND / DÈS QUE / TANT QUE, ET / OU / NON) qui pilote chaque boule d'un cercle.
// Données : w.codex = { on, sc: [Sceau ★, Sceau A, Sceau B] }
// Sceau = { n, l: [dessins] (A et B seulement), watch: [Règle], steps: [[Règle]] }
// Règle = { h: 'when' | 'once' | 'while', ev, n, c: [Clause], t: [Action], e: [Action], cd, one }
// Clause = { s, j: 'et' | 'ou', not, r, f, cmp, v }   Action = { a, ... paramètres }
const CX = {
  EV: [
    ['start', 'au départ'],
    ['every', 'toutes les … s'],
    ['enemy', 'je touche un monstre'],
    ['ground', 'je touche le sol'],
    ['prop', 'je touche un obstacle'],
    ['spell', 'je frôle un sort ennemi'],
    ['kill', "j'élimine un monstre"],
    ['bell', "j'entends la cloche"],
    ['call', 'tu appuies sur ✦ (E / clic droit)'],
    ['bye', 'je disparais'],
  ],
  NUM: {
    age: 'mon âge (s)',
    stepT: "temps d'étape (s)",
    speed: 'ma vitesse',
    height: 'ma hauteur',
    x: 'ma position x',
    near: 'nombre de monstres à',
    dist: 'distance du monstre le plus proche',
    dmage: 'distance à mon mage',
    luiHp: 'PV % de lui',
    luiDist: 'distance à lui',
    fa: 'fiole A',
    fb: 'fiole B',
    fc: 'fiole C',
    fg: 'fiole commune ✧',
    bounces: 'rebonds restants',
    num: 'mon numéro',
    gen: 'ma génération',
    alive: 'boules vivantes du sort',
    dice: 'dé (0 à 100)',
    hp: 'mes cœurs / PV du mage',
  },
  BOOL: {
    see: 'je vois un monstre à',
    lui: 'lui existe',
    armor: 'lui est blindé',
    fly: 'lui vole',
    boss: 'lui est un boss',
    marked: 'lui est marqué',
    hitme: "je l'ai déjà touché",
    up: 'je monte',
    stuck: 'je suis collé',
    spell: 'un sort ennemi est à',
    always: 'toujours',
  },
  RANGED: { near: 1, see: 1, spell: 1 },
  FILT: [
    ['all', 'n’importe lequel'],
    ['fly', 'volant'],
    ['ground', 'au sol'],
    ['armor', 'blindé'],
    ['boss', 'boss'],
    ['fresh', 'pas encore touché'],
    ['free', 'pas marqué'],
  ],
  CHOICE: [
    ['near', 'le plus proche'],
    ['weak', 'le plus faible'],
    ['strong', 'le plus fort'],
  ],
  CMP: ['<', '≤', '=', '≥', '>', '≠'],
  TG: [
    ['lui', 'lui'],
    ['near', 'le monstre le plus proche'],
    ['fresh', 'le plus proche pas encore touché'],
    ['weak', 'le monstre le plus faible'],
    ['strong', 'le monstre le plus fort'],
    ['rand', 'un monstre au hasard'],
    ['aim', 'ma visée'],
    ['mage', 'mon mage'],
    ['sky', 'le ciel'],
    ['back', 'derrière moi'],
    ['ground', 'le sol'],
    ['spell', 'le sort ennemi le plus proche'],
  ],
  FATE: [
    ['pierce', 'transpercer'],
    ['pass', 'passer à travers'],
    ['bounce', 'rebondir'],
    ['stick', 'coller'],
    ['stop', "s'arrêter ici"],
  ],
  IMP: [
    ['bomb', 'Bombe'],
    ['cloud', 'Nuage'],
    ['web', 'Toile'],
    ['tornado', 'Tornade'],
    ['star', 'Étoile'],
    ['egg', 'Œuf'],
    ['wall', 'Mur'],
    ['tree', 'Arbre'],
    ['coin', "Pièce d'or"],
    ['potion', 'Potion'],
    ['gravity', 'Deux traits'],
    ['bolt', 'Éclair'],
  ],
  FIO: [
    ['fa', 'A'],
    ['fb', 'B'],
    ['fc', 'C'],
    ['fg', 'commune ✧'],
  ],
};
// Actions : n = nom, w = seulement sous TANT QUE, i = instantané (interdit sous TANT QUE), p = paramètres [clé, étiquette, type, défaut]
CX.ACT = {
  aim: {
    n: 'Viser',
    p: [
      ['t', 'vers', 'tg', 'near'],
      ['k', 'agilité', [1, 3, 6, 10, 20], 6],
    ],
  },
  speed: { n: 'Allure', p: [['v', 'vitesse', [0, 150, 300, 500, 700, 1000, 1400], 700]] },
  push: {
    n: 'Pousser',
    p: [
      ['t', 'vers', 'tg', 'sky'],
      ['v', 'force', [300, 600, 1000, 2000], 600],
    ],
  },
  weight: { n: 'Poids', p: [['v', 'gravité', [-600, 0, 300, 900, 2000], 0]] },
  orbit: {
    n: 'Ronde',
    w: 1,
    p: [
      ['t', 'autour de', 'tg', 'mage'],
      ['v', 'rayon', [50, 80, 120, 180, 260], 120],
      ['k', 'tours/s', [0.3, 0.6, 1, 1.5, 2.5], 0.6],
    ],
  },
  goto: {
    n: 'Aller à',
    w: 1,
    p: [
      ['t', '', 'tg', 'aim'],
      ['v', 'vitesse', [300, 600, 900, 1400], 900],
    ],
  },
  jump: { n: 'Saut', i: 1, p: [['t', 'vers', 'tg', 'near']] },
  draw: { n: 'Dessiner', p: [['k', '', 'sym', 'flame']] },
  erase: { n: 'Gommer', p: [['k', '', 'sym', 'flame']] },
  burst: { n: 'Éclat', i: 1, p: [['k', '', 'imp', 'bomb']] },
  grow: { n: 'Enfler', p: [['v', 'taille ×', [0.5, 0.75, 1.5, 2, 2.5], 1.5]] },
  fate: { n: 'Au contact', p: [['k', '', 'fate', 'pierce']] },
  end: {
    n: 'Fin',
    i: 1,
    p: [
      [
        'k',
        '',
        [
          ['boum', 'boum (avec effets)'],
          ['pouf', 'pouf (sans effet)'],
        ],
        'boum',
      ],
    ],
  },
  hatch: {
    n: 'Éclore',
    i: 1,
    p: [
      ['v', 'nombre', [1, 2, 3, 4, 6, 8], 3],
      ['s', 'sceau', 'sc', 1],
      ['d', 'écart °', [0, 30, 60, 120, 200, 360], 60],
    ],
  },
  echo: { n: 'Écho (clone)', i: 1, p: [['d', 'écart °', [-40, -20, 20, 40, 180], 20]] },
  bell: { n: 'Sonner la cloche', i: 1, p: [['v', 'n°', [1, 2, 3], 1]] },
  step: {
    n: "Aller à l'étape",
    i: 1,
    p: [
      [
        'k',
        '',
        [
          ['next', 'suivante'],
          ['prev', 'précédente'],
          ['0', 'I'],
          ['1', 'II'],
          ['2', 'III'],
          ['3', 'IV'],
          ['restart', 'recommencer'],
        ],
        'next',
      ],
    ],
  },
  pour: {
    n: 'Verser',
    p: [
      ['f', 'fiole', 'fio', 'fa'],
      [
        'o',
        '',
        [
          ['+', '+'],
          ['-', '−'],
          ['=', '='],
        ],
        '+',
      ],
      ['v', '', [0, 1, 2, 3, 5, 10], 1],
    ],
  },
  mark: { n: 'Marquer lui', i: 1, p: [] },
  forget: {
    n: 'Oublier',
    i: 1,
    p: [
      [
        'k',
        '',
        [
          ['lui', 'lui'],
          ['all', 'tous'],
        ],
        'all',
      ],
    ],
  },
  say: { n: 'Dire', i: 1, p: [['x', '', 'text', 'Coucou !']] },
};
CX.CAP = {
  alive: 24,
  cast: 40,
  gen: 4,
  hatch: 4,
  jumps: 4,
  bursts: 3,
  rules: 12,
  steps: 4,
  clauses: 4,
  acts: 4,
};
const ROMAN = ['I', 'II', 'III', 'IV'];

/* ----- données ----- */
const cxRule = o =>
  Object.assign({ h: 'when', ev: 'start', n: 1, c: [], t: [], e: [], cd: 0, one: 0 }, o);
const cxSceau = (n, l) => ({ n, l: l || [], watch: [], steps: [[]] });
const cxNew = () => ({
  on: true,
  sc: [cxSceau('★'), cxSceau('A', ['flame']), cxSceau('B', ['snow'])],
});
function cxClean(d) {
  // validates a codex coming from storage or a saved spell; anything odd is dropped rather than crashing the game
  if (!d || typeof d !== 'object' || !Array.isArray(d.sc)) return null;
  const okR = r => r && typeof r === 'object' && ['when', 'once', 'while'].includes(r.h);
  const out = cxNew();
  out.on = d.on !== false;
  d.sc.slice(0, 3).forEach((s, i) => {
    if (!s) return;
    const o = out.sc[i];
    if (i && Array.isArray(s.l))
      o.l = cleanL(s.l)
        .filter(k => k !== 'saw')
        .slice(0, 4);
    o.watch = (Array.isArray(s.watch) ? s.watch : [])
      .filter(okR)
      .slice(0, CX.CAP.rules)
      .map(cxRule);
    o.steps = (Array.isArray(s.steps) ? s.steps : [[]])
      .slice(0, CX.CAP.steps)
      .map(st => (Array.isArray(st) ? st : []).filter(okR).slice(0, CX.CAP.rules).map(cxRule));
    if (!o.steps.length) o.steps = [[]];
  });
  return out;
}
const cxRules = cx =>
  cx
    ? cx.sc.reduce((a, s) => a + s.watch.length + s.steps.reduce((b, st) => b + st.length, 0), 0)
    : 0;
const cxActive = w =>
  !!(w && w.codex && w.codex.on && codexUnlocked() && cxRules(w.codex) > 0 && G.sub !== 'menu');

/* ----- capteurs ----- */
const eC = e => ({ x: e.x, y: e.y - e.h / 2 });
function cxFoes(vm) {
  return G.enemies.filter(e => isFoe(e, vm.p.owner) && !(EK[e.kind] && EK[e.kind].dummy && false));
}
function cxPass(vm, e, f) {
  const D = EK[e.kind] || {};
  if (f === 'fly') return !!D.fly;
  if (f === 'ground') return !D.fly;
  if (f === 'armor') return !!(D.armor || e.block > 0 || D.boss || D.part);
  if (f === 'boss') return !!(D.boss || D.part);
  if (f === 'fresh') return !vm.p.hit.has(e);
  if (f === 'free') return !vm.cast.marks.has(e);
  return true;
}
function cxPick(vm, R, f, ch) {
  const p = vm.p;
  let best = null,
    bv = Infinity;
  for (const e of G.enemies) {
    if (!isFoe(e, p.owner) || !cxPass(vm, e, f)) continue;
    const d = Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y);
    if (d > R) continue;
    const v = ch === 'weak' ? e.hp : ch === 'strong' ? -e.hp : d;
    if (v < bv) {
      bv = v;
      best = e;
    }
  }
  return best;
}
function cxTarget(vm, t, ctx) {
  // returns { x, y, e? } or null
  const p = vm.p,
    w = p.owner;
  switch (t) {
    case 'lui':
      return ctx.lui && !ctx.lui.dead
        ? ctx.lui.pt || Object.assign(eC(ctx.lui), { e: ctx.lui })
        : null;
    case 'near':
    case 'weak':
    case 'strong': {
      const e = cxPick(vm, 1200, 'all', t);
      return e && Object.assign(eC(e), { e });
    }
    case 'fresh': {
      const e = cxPick(vm, 1200, 'fresh', 'near');
      return e && Object.assign(eC(e), { e });
    }
    case 'rand': {
      const l = cxFoes(vm);
      if (!l.length) return null;
      const e = l[(vm.serial * 7 + ((G.time * 3) | 0)) % l.length];
      return Object.assign(eC(e), { e });
    }
    case 'aim': {
      if (w === WZ[0] && G.mode === 'arena') return { x: G.aim.x, y: G.aim.y };
      return vm.cast.aim;
    }
    case 'mage':
      return w ? { x: w.x, y: (w.ent ? w.ent.y : GROUND) - 90 } : null;
    case 'sky':
      return { x: p.x, y: p.y - 400 };
    case 'ground':
      return { x: p.x, y: GROUND + 50 };
    case 'spell': {
      const q = cxSpellNear(vm, 700);
      return q ? { x: q.x, y: q.y } : null;
    }
    case 'back':
      return { x: p.x - vm.head[0] * 300, y: p.y - vm.head[1] * 300 };
  }
  return null;
}
function cxNum(vm, cl, ctx) {
  const p = vm.p,
    lui = ctx.lui && !ctx.lui.dead && !ctx.lui.pt ? ctx.lui : null;
  switch (cl.s) {
    case 'age':
      return p.t;
    case 'stepT':
      return p.t - vm.t0;
    case 'speed':
      return Math.hypot(p.vx, p.vy);
    case 'height':
      return GROUND - p.y - p.r;
    case 'x':
      return p.x;
    case 'near': {
      let n = 0;
      for (const e of G.enemies)
        if (
          isFoe(e, p.owner) &&
          cxPass(vm, e, cl.f) &&
          Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y) <= (cl.r || 250)
        )
          n++;
      return n;
    }
    case 'dist': {
      const e = cxPick(vm, 5000, 'all', 'near');
      return e ? Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y) : 9999;
    }
    case 'dmage': {
      const m = cxTarget(vm, 'mage', ctx);
      return m ? Math.hypot(m.x - p.x, m.y - p.y) : 9999;
    }
    case 'luiHp':
      return lui ? (100 * lui.hp) / (lui.max || EK[lui.kind].hp || 1) : 0;
    case 'luiDist':
      return lui ? Math.hypot(lui.x - p.x, lui.y - lui.h / 2 - p.y) : 9999;
    case 'fa':
    case 'fb':
    case 'fc':
      return vm.fio[cl.s] || 0;
    case 'fg':
      return vm.cast.fio || 0;
    case 'bounces':
      return p.bounces;
    case 'num':
      return vm.idx;
    case 'gen':
      return vm.gen;
    case 'alive':
      return vm.cast.balls.filter(b => !b.dead).length;
    case 'dice':
      return Math.random() * 100;
    case 'hp': {
      const w = p.owner;
      return w && w.ent ? w.ent.hp : G.hearts;
    }
  }
  return 0;
}
function cxBool(vm, cl, ctx) {
  const p = vm.p,
    lui = ctx.lui && !ctx.lui.dead && !ctx.lui.pt ? ctx.lui : null,
    D = lui ? EK[lui.kind] || {} : {};
  switch (cl.s) {
    case 'always':
      return true;
    case 'see': {
      const e = cxPick(vm, cl.r || 400, cl.f || 'all', cl.ch || 'near');
      if (e && !ctx.seen) ctx.seen = e;
      return !!e;
    }
    case 'lui':
      return !!lui;
    case 'armor':
      return !!(lui && (D.armor || lui.block > 0 || D.boss || D.part));
    case 'fly':
      return !!(lui && D.fly);
    case 'boss':
      return !!(lui && (D.boss || D.part));
    case 'marked':
      return !!(lui && vm.cast.marks.has(lui));
    case 'hitme':
      return !!(lui && p.hit.has(lui));
    case 'up':
      return p.vy < 0;
    case 'stuck':
      return !!vm.stuck;
    case 'spell':
      return !!cxSpellNear(vm, cl.r || 150);
  }
  return false;
}
function cxSpellNear(vm, R) {
  const p = vm.p;
  if (G.mode === 'duel') {
    for (const q of G.projs)
      if (!q.dead && q.owner && q.owner !== p.owner && Math.hypot(q.x - p.x, q.y - p.y) < R + q.r)
        return q;
    return null;
  }
  for (const s of G.eprojs || [])
    if (!s.dead && Math.hypot(s.x - p.x, s.y - p.y) < R + s.r) return s;
  return null;
}
function cxCmp(a, op, b) {
  switch (op) {
    case '<':
      return a < b;
    case '≤':
      return a <= b;
    case '=':
      return Math.abs(a - b) < 0.001;
    case '≥':
      return a >= b;
    case '>':
      return a > b;
    case '≠':
      return Math.abs(a - b) >= 0.001;
  }
  return false;
}
function cxClause(vm, cl, ctx) {
  let v;
  if (CX.NUM[cl.s]) v = cxCmp(cxNum(vm, cl, ctx), cl.cmp || '>', Number(cl.v) || 0);
  else v = cxBool(vm, cl, ctx);
  return cl.not ? !v : v;
}
// ET binds tighter than OU, like real logic gates: A ET B OU C = (A ET B) OU C
function cxCond(vm, cs, ctx) {
  if (!cs || !cs.length) return true;
  let any = false,
    all = true;
  for (let i = 0; i < cs.length; i++) {
    const c = cs[i];
    if (i && c.j === 'ou') {
      if (all) {
        any = true;
        break;
      }
      all = true;
    }
    if (!all) continue; // short circuit inside the AND group
    if (!cxClause(vm, c, ctx)) all = false;
  }
  if (all) any = true;
  if (!ctx.lui && ctx.seen) ctx.lui = ctx.seen;
  return any;
}

/* ----- lancer, boules ----- */
let cxCastSerial = 0;
function cxAttach(p, w, si, cast, gen, idx, from) {
  const sc = w.codex.sc[si];
  p.vm = {
    p,
    w,
    si,
    sc,
    cast,
    gen,
    idx,
    serial: cast.total++,
    step: from ? from.step : 0,
    t0: p.t,
    fio: from ? Object.assign({}, from.fio) : { fa: 0, fb: 0, fc: 0 },
    q: [{ ev: 'start' }],
    tick: 0,
    prev: {},
    cdT: {},
    oneD: {},
    every: {},
    ctl: null,
    head: [Math.cos(p.a0 || 0), Math.sin(p.a0 || 0)],
    g0: p.g,
    gFixed: null,
    r0: p.r,
    size: 1,
    base: p.spec.layers.slice(),
    saw: p.spec.saw | 0,
    perm: {},
    fate: null,
    stuck: null,
    post: [],
    hatches: 0,
    jumps: 0,
    jumpT: 0,
    bursts: 0,
    burstT: 0,
    sayT: 0,
    bye: false,
    endReq: null,
    stepReq: null,
    specKey: '',
    ign: new Set(),
    rune: Math.random() * TAU,
  };
  cast.balls.push(p);
  return p.vm;
}
function cxOnFire(w, start) {
  // attach the codex to the balls of this cast (pellets included: little balls running full programs is the fun part)
  if (!cxActive(w)) return;
  const cast = { id: ++cxCastSerial, w, total: 0, balls: [], fio: 0, marks: new Map(), aim: null };
  const ai = aimInfo(w);
  cast.aim =
    w === WZ[0] && G.mode === 'arena'
      ? { x: G.aim.x, y: G.aim.y }
      : { x: ai.sx + Math.cos(ai.a) * 500, y: ai.sy + Math.sin(ai.a) * 500 };
  let n = 0;
  const room = Math.max(0, 40 - cxAlive(w));
  for (let i = start; i < G.projs.length && n < Math.min(16, room); i++) {
    const p = G.projs[i];
    if (p.owner === w && !p.vm && !p.frag) {
      cxAttach(p, w, 0, cast, 0, n++);
    }
  }
  w.heat = (w.heat || 0) + Math.min(12, cxRules(w.codex) * 0.6);
}
function cxAlive(w) {
  let n = 0;
  for (const p of G.projs) if (p.vm && !p.dead && p.owner === w) n++;
  return n;
}
function cxSpawn(vm, si, ang, opt) {
  // child or clone: caps first, then a real projectile with its own program
  const w = vm.w,
    cast = vm.cast,
    p = vm.p;
  if (vm.gen + 1 > CX.CAP.gen || cast.total >= CX.CAP.cast || cxAlive(w) >= CX.CAP.alive)
    return null;
  let spec;
  if (opt.clone) spec = p.spec;
  else {
    const sc = w.codex.sc[si],
      ls = si && sc.l.length ? sc.l : vm.base;
    spec = compile(ls, si ? 0 : vm.saw, w.dark);
  }
  const sp = Math.max(320, Math.hypot(p.vx, p.vy) * 0.9);
  const c = makeProj(spec, p.x, p.y, ang, {
    owner: w,
    frag: true,
    r: Math.max(6, p.r * (opt.clone ? 1 : 0.8)),
    dm: opt.clone ? 0.8 : 0.7,
    speed: sp,
  });
  c.vx = Math.cos(ang) * sp;
  c.vy = Math.sin(ang) * sp;
  for (const [k, v] of p.hit) c.hit.set(k, v);
  G.projs.push(c);
  cxAttach(c, w, opt.clone ? vm.si : si, cast, vm.gen + 1, cast.total, opt.clone ? vm : null);
  if (opt.clone) {
    c.vm.step = vm.step;
    c.vm.q = [];
  }
  return c;
}

/* ----- exécution des règles ----- */
function cxRun(vm, acts, ctx, cont) {
  for (const a of acts) cxAct(vm, a, ctx, cont);
}
function cxAct(vm, a, ctx, cont) {
  const p = vm.p,
    D = CX.ACT[a.a];
  if (!D) return;
  if (cont && D.i) return;
  if (!cont && D.w) return;
  const C = vm.ctl;
  switch (a.a) {
    case 'aim': {
      const t = cxTarget(vm, a.t, ctx);
      if (!t) return;
      if (cont) {
        C.steer = t;
        C.agil = Number(a.k) || 6;
      } else if (ctx.reflex) {
        vm.post.push(['aim', t]);
        const dx = t.x - p.x,
          dy = t.y - p.y,
          d = Math.hypot(dx, dy) || 1;
        vm.head[0] = dx / d;
        vm.head[1] = dy / d;
      } else cxSnap(p, t);
      return;
    }
    case 'speed': {
      const v = clamp(Number(a.v) || 0, 0, 1600);
      if (cont) C.speed = v;
      else if (ctx.reflex) vm.post.push(['speed', v]);
      else cxSetSpeed(vm, v);
      return;
    }
    case 'push': {
      const t = cxTarget(vm, a.t, ctx);
      if (!t) return;
      const dx = t.x - p.x,
        dy = t.y - p.y,
        d = Math.hypot(dx, dy) || 1,
        f = clamp(Number(a.v) || 0, 0, 2000);
      if (cont) {
        C.px += (dx / d) * f;
        C.py += (dy / d) * f;
      } else vm.post.push(['imp', (dx / d) * f * 0.1, (dy / d) * f * 0.1]);
      return;
    }
    case 'weight': {
      const g = clamp(Number(a.v) || 0, -1000, 2000);
      if (cont) C.grav = g;
      else vm.gFixed = g;
      return;
    }
    case 'orbit': {
      const t = cxTarget(vm, a.t, ctx);
      if (t)
        C.orbit = {
          c: t,
          R: clamp(Number(a.v) || 120, 30, 300),
          w: clamp(Number(a.k) || 0.6, 0.2, 3),
        };
      return;
    }
    case 'goto': {
      const t = cxTarget(vm, a.t, ctx);
      if (t) C.goto = { t, v: clamp(Number(a.v) || 900, 0, 1600) };
      return;
    }
    case 'jump': {
      if (vm.jumps >= CX.CAP.jumps || p.t < vm.jumpT) return;
      const t = cxTarget(vm, a.t, ctx);
      if (!t) return;
      vm.jumps++;
      vm.jumpT = p.t + 0.5;
      const nx = clamp(t.x, 40, W - 40),
        ny = clamp(t.e ? t.y - 80 : t.y, -300, GROUND - p.r - 2);
      part('sring', p.x, p.y, 0, 0, 0.35, 30, '#c39bff');
      vm.post.push(['tp', nx, ny]);
      vm.stuck = null;
      return;
    }
    case 'draw':
    case 'erase': {
      const k = a.k;
      if (!SYMS.some(s => s.k === k) || k === 'saw') return;
      const v = a.a === 'draw' ? 1 : -1;
      if (cont) C.ink[k] = (C.ink[k] || 0) + v;
      else vm.perm[k] = clamp((vm.perm[k] || 0) + v, -3, 3);
      return;
    }
    case 'burst': {
      if (vm.bursts >= CX.CAP.bursts || p.t < vm.burstT) return;
      const k = a.k;
      if (!CX.IMP.some(i => i[0] === k)) return;
      vm.bursts++;
      vm.burstT = p.t + 0.4;
      const x = p.x,
        y = Math.min(p.y, GROUND - 4);
      later(0, () => {
        if (k === 'bolt') {
          const e = cxPick(vm, 900, 'all', 'near');
          if (e) {
            G.zones.push({ t: 'pfx', x: e.x, y: e.y - e.h / 2, r: 50, l: 0.4, ml: 0.4 });
            dmgEnemy(e, 45 * (vm.w.dark ? 0.75 : 1), e.x);
            e.stun = Math.max(e.stun || 0, 0.4);
            part('ring', e.x, e.y - e.h / 2, 0, 0, 0.3, 50, '#fff59a');
            sfx('zap');
          }
          return;
        }
        const proxy = makeProj(compile([k], 0, vm.w.dark), x, y, -Math.PI / 2, {
          owner: vm.w,
          dm: 0.8,
        });
        proxy.vm = null;
        end(proxy, x, y, 'cx');
      });
      txt(x, y - 30, 'Éclat !', '#d9b8ff', 20);
      return;
    }
    case 'grow': {
      const v = clamp(Number(a.v) || 1, 0.4, 2.5);
      if (cont) C.size = v;
      else vm.size = clamp(vm.size * v, 0.4, 3);
      return;
    }
    case 'fate': {
      if (ctx.reflex) ctx.fate = a.k;
      else vm.fate = a.k;
      return;
    }
    case 'end':
      vm.endReq = a.k === 'pouf' ? 'pouf' : 'boum';
      return;
    case 'hatch': {
      if (vm.hatches >= CX.CAP.hatch) return;
      vm.hatches++;
      const n = clamp(Number(a.v) || 1, 1, 8),
        si = clamp(Number(a.s) || 0, 0, 2),
        spr = (clamp(Number(a.d) || 0, 0, 360) * Math.PI) / 180;
      const h = Math.atan2(vm.head[1], vm.head[0]);
      let made = 0;
      for (let i = 0; i < n; i++) {
        const ang =
          n === 1 ? h : spr >= TAU - 0.01 ? h + (i / n) * TAU : h + (i / (n - 1) - 0.5) * spr;
        if (cxSpawn(vm, si, ang, {})) made++;
      }
      if (made) {
        burst(p.x, p.y, '#ff9de2', 10, 200);
        sfx('pop');
      }
      return;
    }
    case 'echo': {
      const h = Math.atan2(vm.head[1], vm.head[0]) + ((Number(a.d) || 0) * Math.PI) / 180;
      if (cxSpawn(vm, vm.si, h, { clone: true }))
        part('sring', p.x, p.y, 0, 0, 0.3, p.r * 2, '#c39bff');
      return;
    }
    case 'bell': {
      const n = clamp(Number(a.v) || 1, 1, 3);
      for (const b of vm.cast.balls)
        if (b !== p && !b.dead && b.vm) b.vm.q.push({ ev: 'bell', n, lui: p });
      part('ring', p.x, p.y, 0, 0, 0.4, 60, '#ffd76e');
      if (Math.random() < 0.5) sfx('click');
      return;
    }
    case 'step':
      vm.stepReq = a.k;
      return;
    case 'pour': {
      const v = Number(a.v) || 0,
        f = a.f,
        op = a.o;
      const cur = f === 'fg' ? vm.cast.fio : vm.fio[f] || 0;
      const nv = clamp(op === '=' ? v : op === '-' ? cur - v : cur + v, -99999, 99999);
      if (f === 'fg') vm.cast.fio = nv;
      else vm.fio[f] = nv;
      return;
    }
    case 'mark': {
      const l = ctx.lui;
      if (l && !l.dead && !l.pt && vm.cast.marks.size < 64) vm.cast.marks.set(l, 1);
      return;
    }
    case 'forget': {
      if (p.t < (vm.forgetT || 0)) return;
      vm.forgetT = p.t + 0.5;
      if (a.k === 'lui') {
        if (ctx.lui) p.hit.delete(ctx.lui);
      } else for (const k of [...p.hit.keys()]) if (G.enemies.includes(k)) p.hit.delete(k);
      return;
    }
    case 'say': {
      if (p.t < vm.sayT) return;
      vm.sayT = p.t + 1;
      vm.bubble = { s: String(a.x || '').slice(0, 20), t: 1.2 };
      return;
    }
  }
}
function cxSnap(p, t) {
  const sp = Math.max(Math.hypot(p.vx, p.vy), 200),
    dx = t.x - p.x,
    dy = t.y - p.y,
    d = Math.hypot(dx, dy) || 1;
  p.vx = (dx / d) * sp;
  p.vy = (dy / d) * sp;
}
function cxSetSpeed(vm, v) {
  const p = vm.p,
    sp = Math.hypot(p.vx, p.vy);
  if (sp > 1) {
    p.vx *= v / sp;
    p.vy *= v / sp;
  } else {
    p.vx = vm.head[0] * v;
    p.vy = vm.head[1] * v;
  }
  if (v > 0 && vm.stuck) vm.stuck = null;
}
function cxRulesOf(vm) {
  const st = vm.sc.steps[vm.step] || [];
  return [vm.sc.watch.map((r, i) => [r, 'w' + i]), st.map((r, i) => [r, vm.step + ':' + i])];
}
function cxReady(vm, r, id) {
  if ((vm.cdT[id] || 0) > vm.p.t) return false;
  if (r.one && vm.oneD[id]) return false;
  return true;
}
function cxFired(vm, r, id) {
  if (r.cd) vm.cdT[id] = vm.p.t + Number(r.cd);
  if (r.one) vm.oneD[id] = 1;
}
function cxTick(p) {
  const vm = p.vm;
  vm.ctl = {
    steer: null,
    agil: 0,
    speed: null,
    px: 0,
    py: 0,
    grav: null,
    orbit: null,
    goto: null,
    size: null,
    ink: {},
  };
  // events raised by the world since the last tick
  const sp = cxSpellNear(vm, 40);
  if (sp && !vm.ign.has(sp)) {
    vm.ign.add(sp);
    vm.q.push({ ev: 'spell', lui: null });
  }
  const q = vm.q;
  vm.q = [];
  for (const list of cxRulesOf(vm))
    for (const [r, id] of list) {
      if (r.h === 'when') {
        if (r.ev === 'every') {
          const iv = clamp(Number(r.n) || 1, 0.1, 5),
            last = vm.every[id] == null ? vm.t0 : vm.every[id];
          if (p.t - last >= iv) {
            vm.every[id] = p.t;
            if (cxReady(vm, r, id)) {
              const ctx = {};
              const ok = cxCond(vm, r.c, ctx);
              cxRun(vm, ok ? r.t : r.e, ctx, false);
              if (ok) cxFired(vm, r, id);
            }
          }
          continue;
        }
        let n = 0;
        for (const ev of q) {
          if (ev.ev !== r.ev || (r.ev === 'bell' && Number(r.n || 1) !== ev.n) || n >= 4) continue;
          if (!cxReady(vm, r, id)) break;
          n++;
          const ctx = { lui: ev.lui && ev.lui.vm ? null : ev.lui };
          const ok = cxCond(vm, r.c, ctx);
          cxRun(vm, ok ? r.t : r.e, ctx, false);
          if (ok) cxFired(vm, r, id);
        }
      } else if (r.h === 'once') {
        const ctx = {},
          v = cxCond(vm, r.c, ctx),
          was = !!vm.prev[id];
        vm.prev[id] = v;
        if (v && !was && cxReady(vm, r, id)) {
          cxRun(vm, r.t, ctx, false);
          cxFired(vm, r, id);
        } else if (!v && was) cxRun(vm, r.e, ctx, false);
      } else {
        const ctx = {},
          v = cxCond(vm, r.c, ctx);
        cxRun(vm, v ? r.t : r.e, ctx, true);
      }
    }
  // step change and end are applied once, after every rule of the tick
  if (vm.stepReq != null) {
    const k = vm.stepReq,
      n = vm.sc.steps.length;
    vm.stepReq = null;
    let s =
      k === 'next'
        ? vm.step + 1
        : k === 'prev'
          ? Math.max(0, vm.step - 1)
          : k === 'restart'
            ? 0
            : Number(k);
    if (s >= n) {
      if (k === 'next') vm.endReq = vm.endReq || 'boum';
      else s = n - 1;
    }
    if (s < n && !vm.endReq) {
      vm.step = s;
      vm.t0 = p.t;
      vm.every = {};
      vm.oneD = {};
      vm.prev = {};
      vm.q.push({ ev: 'start' });
      if (k === 'restart') vm.fio = { fa: 0, fb: 0, fc: 0 };
      part('sring', p.x, p.y, 0, 0, 0.3, p.r * 2.2, '#b04dff');
    }
  }
  if (vm.endReq) {
    const k = vm.endReq;
    vm.endReq = null;
    if (k === 'pouf') {
      cxBye(p, 'pouf');
      p.dead = true;
      burst(p.x, p.y, '#c39bff', 10, 160);
    } else end(p, p.x, clamp(p.y, 10, GROUND), 'air');
  }
}
function cxBye(p, why) {
  // Adieu runs once; only hatching, bursts, bells, fioles and speech are allowed there
  const vm = p.vm;
  if (!vm || vm.bye) return;
  vm.bye = true;
  vm.ctl = vm.ctl || { ink: {} };
  for (const list of cxRulesOf(vm))
    for (const [r, id] of list) {
      if (r.h !== 'when' || r.ev !== 'bye' || !cxReady(vm, r, id)) continue;
      const ctx = { bye: 1 },
        ok = cxCond(vm, r.c, ctx);
      for (const a of ok ? r.t : r.e)
        if (['hatch', 'burst', 'bell', 'pour', 'say', 'echo'].includes(a.a))
          cxAct(vm, a, ctx, false);
    }
}
// contact reflex: runs synchronously inside collide and may decide the fate of this contact
function cxReflex(p, ev, lui) {
  const vm = p.vm;
  if (!vm || vm.bye) return null;
  if (ev === 'ground') {
    if (vm.gT > p.t) return vm.gF;
    vm.gT = p.t + 0.25;
  }
  const ctx = { reflex: 1, lui: lui || null, fate: null };
  for (const list of cxRulesOf(vm))
    for (const [r, id] of list) {
      if (r.h !== 'when' || r.ev !== ev || !cxReady(vm, r, id)) continue;
      const c2 = { reflex: 1, lui: ctx.lui, fate: null };
      const ok = cxCond(vm, r.c, c2);
      cxRun(vm, ok ? r.t : r.e, c2, false);
      if (c2.fate) ctx.fate = c2.fate;
      if (ok) cxFired(vm, r, id);
    }
  const res = ctx.fate || vm.fate;
  if (ev === 'ground') vm.gF = res;
  return res;
}
function cxFate(p, f, x, y, e, dx, dy) {
  // fate of a contact with a monster, chosen by an « Au contact » rune; returns true when the ball's frame is over
  if (f === 'pierce') return false;
  if (f === 'bounce') {
    const d = Math.hypot(dx, dy) || 1;
    reflectN(p, dx / d, dy / d);
    const sp = Math.hypot(p.vx, p.vy);
    if (sp < 380) {
      p.vx *= 380 / (sp || 1);
      p.vy *= 380 / (sp || 1);
    }
    p.bx += (dx / d) * 4;
    p.by += (dy / d) * 4;
    bounceFx(p, x, y);
    return true;
  }
  if (f === 'stick') {
    if (!e.dead && !e.ko)
      p.vm.stuck = {
        e,
        ox: clamp(x - e.x, -e.rad, e.rad),
        oy: clamp(y - (e.y - e.h / 2), -e.rad, e.rad),
      };
    return true;
  }
  end(p, x, y, 'enemy');
  return true;
}
function cxGround(p, f, x) {
  const vm = p.vm;
  if (f === 'bounce') {
    p.vy = -Math.max(Math.abs(p.vy) * 0.85, 420);
    p.by = GROUND - p.r - 1;
    bounceFx(p, x, GROUND);
    return true;
  }
  if (f === 'stick') {
    vm.stuck = { x: p.x, y: GROUND - p.r - 1 };
    p.by = GROUND - p.r - 1;
    part('ring', x, GROUND, 0, 0, 0.3, 30, '#c39bff');
    return true;
  }
  if (f === 'pierce' || f === 'pass') {
    p.vy = 0;
    p.by = GROUND - p.r - 1;
    if (Math.abs(p.vx) < 200) p.vx = Math.sign(p.vx || 1) * 200;
    return true;
  }
  end(p, x, GROUND, 'ground');
  return true;
}
// ✦ (E key or right click): raises your shield if your circle has one, and sends the Codex call
// in the heavens (secret level) a golden celestial shield is always there, even when the shield spell is not in the circle
const celestial = () => G.mode === 'arena' && G.sub === 'adv' && G.level && G.level.secret;
function raiseShield(w) {
  const hasSh = w.layers && w.layers.includes('shield'),
    gold = w === WZ[0] && celestial();
  if ((!hasSh && !gold) || G.qte || G.over) return false;
  if ((w.shieldCd || 0) > 0) {
    if (!(w.shTxtT > G.time)) {
      w.shTxtT = G.time + 0.8;
      txt(
        w.x,
        GROUND - 220,
        'Bouclier en recharge… ' + Math.ceil(w.shieldCd) + ' s',
        '#9fe3ff',
        20
      );
    }
    return false;
  }
  const spec = compW(w),
    n = spec.n.shield || 0,
    L = hasSh ? LV(spec, 'shield') : 1;
  w.shield = L >= 2 || n >= 2 ? 5 : 3;
  w.shieldCd = w.shield + (G.mode === 'duel' ? 4 : 2);
  w.shieldLv = L;
  w.shieldGold = gold;
  w.shieldDark = spec.dark;
  w.shieldBounce = spec.syn.has('bouncyshield');
  w.shieldIce = spec.syn.has('igloo');
  txt(
    w.x,
    GROUND - 220,
    gold
      ? 'Bouclier céleste !'
      : spec.dark
        ? "Bouclier d'épines !"
        : w.shieldIce
          ? 'Igloo !'
          : 'Bouclier !',
    gold ? '#ffd76e' : '#9fe3ff',
    26
  );
  sfx('shield');
  burst(w.x, GROUND - 90, '#9fe3ff', 16, 260);
  return true;
}
function starCall(w) {
  raiseShield(w);
  return cxCall(w);
}
function cxCall(w) {
  let n = 0;
  for (const p of G.projs)
    if (p.vm && !p.dead && p.owner === w) {
      p.vm.q.push({ ev: 'call' });
      n++;
    }
  if (n) {
    G.cxCallFx = 0.4;
    sfx('sring');
  }
  return n;
}

/* ----- physique par image ----- */
function cxFrame(p, dt) {
  const vm = p.vm;
  vm.tick += dt;
  if (vm.tick >= 0.05 || !vm.ctl) {
    vm.tick = Math.min(vm.tick - 0.05, 0.05);
    if (vm.tick < 0) vm.tick = 0;
    cxTick(p);
    if (p.dead) return true;
  }
  // instant motion requested by reflexes and ticks
  if (vm.post.length) {
    for (const o of vm.post) {
      if (o[0] === 'aim') cxSnap(p, o[1]);
      else if (o[0] === 'speed') cxSetSpeed(vm, o[1]);
      else if (o[0] === 'imp') {
        p.vx += o[1];
        p.vy += o[2];
        vm.stuck = null;
      } else if (o[0] === 'tp') {
        const dx = o[1] - p.x,
          dy = o[2] - p.y;
        p.bx += dx;
        p.by += dy;
        p.x = o[1];
        p.y = o[2];
        part('sring', p.x, p.y, 0, 0, 0.35, 34, '#e0c2ff');
        sfx('portal');
      }
    }
    vm.post.length = 0;
  }
  const C = vm.ctl;
  let g = C.grav != null ? C.grav : vm.gFixed != null ? vm.gFixed : vm.g0;
  // collé : the ball rides its target and keeps running its rules
  if (vm.stuck) {
    const s = vm.stuck;
    if (s.e && (s.e.dead || s.e.ko)) vm.stuck = null;
    else {
      const bx = s.e ? s.e.x + s.ox : s.x,
        by = s.e ? s.e.y - s.e.h / 2 + s.oy : s.y;
      p.vx = 0;
      p.vy = 0;
      p.g = 0;
      p.bx = bx;
      p.by = by;
      p.x = bx;
      p.y = by;
      p.life = Math.max(p.life, p.t + 0.5);
      if (vm.stuckT == null) vm.stuckT = p.t;
      if (p.t - vm.stuckT > 10) end(p, p.x, p.y, 'air');
      cxInk(vm);
      return true;
    }
  }
  vm.stuckT = null;
  if (C.orbit) {
    const o = C.orbit;
    if (vm.oa == null) vm.oa = Math.atan2(p.y - o.c.y, p.x - o.c.x);
    vm.oa += o.w * TAU * dt;
    const wx = o.c.x + Math.cos(vm.oa) * o.R,
      wy = Math.min(o.c.y + Math.sin(vm.oa) * o.R, GROUND - p.r - 2);
    const dx = wx - p.bx,
      dy = wy - p.by,
      d = Math.hypot(dx, dy),
      mv = Math.min(d, 600 * dt + o.R * o.w * TAU * dt);
    p.vx = d > 0.01 ? ((dx / d) * mv) / dt : 0;
    p.vy = d > 0.01 ? ((dy / d) * mv) / dt : 0;
    g = 0;
    p.life = Math.max(p.life, p.t + 0.2);
    if (p.t > 12) end(p, p.x, p.y, 'air');
  } else {
    vm.oa = null;
    if (C.goto) {
      const t = C.goto.t,
        dx = t.x - p.x,
        dy = t.y - p.y,
        d = Math.hypot(dx, dy) || 1,
        want = d < 10 ? 0 : Math.min(C.goto.v, 8 * d);
      const k = Math.min(1, 10 * dt);
      p.vx += ((dx / d) * want - p.vx) * k;
      p.vy += ((dy / d) * want - p.vy) * k;
      g = 0;
    }
    if (C.steer) {
      const t = C.steer,
        want = Math.atan2(t.y - p.y, t.x - p.x),
        cur = Math.atan2(p.vy, p.vx);
      let da = want - cur;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      rot(p, clamp(da, -C.agil * dt, C.agil * dt));
      if (t.e) g = Math.min(g, 0);
    }
    if (C.speed != null) {
      const sp = Math.hypot(p.vx, p.vy),
        want = C.speed,
        nsp = sp + (want - sp) * Math.min(1, 6 * dt);
      if (sp > 1) {
        p.vx *= nsp / sp;
        p.vy *= nsp / sp;
      } else {
        p.vx = vm.head[0] * nsp;
        p.vy = vm.head[1] * nsp;
      }
      if (want === 0) g = 0;
    }
    p.vx += C.px * dt;
    p.vy += C.py * dt;
  }
  p.g = g;
  const sp = Math.hypot(p.vx, p.vy);
  if (sp > 1) {
    vm.head[0] = p.vx / sp;
    vm.head[1] = p.vy / sp;
  }
  if (sp > 1800) {
    p.vx *= 1800 / sp;
    p.vy *= 1800 / sp;
  }
  const sz = C.size != null ? C.size : 1;
  p.r = Math.min(95, vm.r0 * vm.size * sz);
  cxInk(vm);
  return false;
}
function cxInk(vm) {
  // spec swap: base drawings + permanent grafts + live (TANT QUE) grafts
  const ink = vm.ctl ? vm.ctl.ink : {};
  let key = '';
  for (const k in vm.perm) if (vm.perm[k]) key += k + vm.perm[k];
  for (const k in ink) if (ink[k]) key += '~' + k + ink[k];
  if (key === vm.specKey) return;
  vm.specKey = key;
  const cnt = {};
  for (const k of vm.base) cnt[k] = (cnt[k] || 0) + 1;
  for (const src of [vm.perm, ink])
    for (const k in src) cnt[k] = clamp((cnt[k] || 0) + src[k], 0, 3);
  const ls = [];
  for (const k of vm.base)
    if (cnt[k] > 0) {
      ls.push(k);
      cnt[k]--;
    }
  for (const k in cnt) for (let i = 0; i < cnt[k] && ls.length < 12; i++) ls.push(k);
  const helix = vm.p.helix;
  vm.p.spec = compile(ls, vm.saw, vm.w.dark);
  vm.p.helix = helix;
}

/* ----- dessin ----- */
const CX_GLYPH = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
function drawCodexRing(c, R, t, n, alpha) {
  // ring of turning runes around a circle that carries a codex
  n = clamp(n || 6, 4, 18);
  c.save();
  c.globalAlpha *= alpha == null ? 1 : alpha;
  c.rotate(-t * 0.35);
  c.strokeStyle = 'rgba(176,77,255,.75)';
  c.lineWidth = Math.max(1, R * 0.025);
  c.setLineDash([R * 0.08, R * 0.05]);
  c.beginPath();
  c.arc(0, 0, R * 1.12, 0, TAU);
  c.stroke();
  c.setLineDash([]);
  c.font = '900 ' + Math.max(7, R * 0.16) + 'px serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.shadowColor = '#b04dff';
  c.shadowBlur = R * 0.15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      x = Math.cos(a) * R * 1.12,
      y = Math.sin(a) * R * 1.12;
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2);
    c.fillStyle = i % 3 ? '#e0c2ff' : '#ffd76e';
    c.fillText(CX_GLYPH[(i * 7 + n) % CX_GLYPH.length], 0, 0);
    c.restore();
  }
  c.restore();
}
function drawCodexBalls() {
  for (const p of G.projs) {
    const vm = p.vm;
    if (!vm || p.dead) continue;
    vm.rune += 0.08;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = vm.gen ? '#ff9de2' : '#c39bff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, p.r + 5, vm.rune, vm.rune + 1.6);
    ctx.arc(0, 0, p.r + 5, vm.rune + Math.PI, vm.rune + Math.PI + 1.6);
    ctx.stroke();
    ctx.fillStyle = '#ffd76e';
    ctx.font = '900 ' + Math.max(8, Math.min(14, p.r * 0.7)) + 'px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      CX_GLYPH[(vm.serial + vm.step * 3) % CX_GLYPH.length],
      Math.cos(vm.rune) * (p.r + 9),
      Math.sin(vm.rune) * (p.r + 9)
    );
    if (vm.stuck) {
      ctx.strokeStyle = '#ffd76e';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(0, 0, p.r + 10, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    if (vm.bubble && vm.bubble.t > 0) {
      vm.bubble.t -= 1 / 60;
      const s = vm.bubble.s;
      ctx.save();
      ctx.font = '800 15px Nunito, sans-serif';
      const tw = ctx.measureText(s).width + 16,
        bx = p.x - tw / 2,
        by = p.y - p.r - 40;
      ctx.globalAlpha = Math.min(1, vm.bubble.t * 3);
      ctx.fillStyle = '#fff8e8';
      ctx.strokeStyle = '#3a1a5a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 24, 10);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x - 5, by + 24);
      ctx.lineTo(p.x, by + 32);
      ctx.lineTo(p.x + 5, by + 24);
      ctx.fill();
      ctx.fillStyle = '#3a1a5a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(s, p.x, by + 12);
      ctx.restore();
    }
  }
  if (G.cxCallFx > 0) {
    G.cxCallFx -= 1 / 60;
    const w = WZ[0];
    ctx.save();
    ctx.globalAlpha = G.cxCallFx * 2;
    ctx.strokeStyle = '#ffd76e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w.x, GROUND - 90, 60 + (0.4 - G.cxCallFx) * 300, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

/* ----- pouvoirs (modèles prêts à l'emploi) ----- */
const R_ = cxRule,
  CL = (s, o) => Object.assign({ s, j: 'et', not: false }, o),
  CA = (a, o) => Object.assign({ a }, o);
CX.TPL = [
  {
    n: 'Faucon chercheur',
    d: 'La boule chasse les monstres un par un, et explose au 4e.',
    make: () => {
      const c = cxNew(),
        s = c.sc[0];
      s.steps[0] = [
        R_({
          h: 'while',
          c: [CL('see', { r: 900, f: 'fresh' })],
          t: [CA('aim', { t: 'lui', k: 8 }), CA('speed', { v: 750 })],
        }),
        R_({
          h: 'when',
          ev: 'enemy',
          t: [CA('fate', { k: 'pierce' }), CA('pour', { f: 'fa', o: '+', v: 1 })],
        }),
        R_({ h: 'when', ev: 'prop', t: [CA('fate', { k: 'pass' })] }),
        R_({
          h: 'once',
          c: [CL('fa', { cmp: '≥', v: 4 })],
          t: [CA('say', { x: 'Mission finie !' }), CA('end', { k: 'boum' })],
        }),
      ];
      return c;
    },
  },
  {
    n: 'Boomerang',
    d: 'Part, fait demi-tour au bout de 0,6 s et revient vers toi en retouchant tout.',
    make: () => {
      const c = cxNew(),
        s = c.sc[0];
      s.watch = [R_({ h: 'when', ev: 'prop', t: [CA('fate', { k: 'pierce' })] })];
      s.steps = [
        [
          R_({ h: 'when', ev: 'enemy', t: [CA('fate', { k: 'pierce' })] }),
          R_({ h: 'once', c: [CL('stepT', { cmp: '≥', v: 0.6 })], t: [CA('step', { k: 'next' })] }),
        ],
        [
          R_({
            h: 'when',
            ev: 'start',
            t: [CA('forget', { k: 'all' }), CA('say', { x: 'Je reviens !' })],
          }),
          R_({ h: 'while', t: [CA('goto', { t: 'mage', v: 900 })] }),
          R_({ h: 'when', ev: 'enemy', t: [CA('fate', { k: 'pierce' })] }),
          R_({ h: 'once', c: [CL('dmage', { cmp: '<', v: 70 })], t: [CA('end', { k: 'pouf' })] }),
        ],
      ];
      return c;
    },
  },
  {
    n: 'Mortier',
    d: 'En touchant le sol, la boule éclate en 6 petites boules de feu (sceau A).',
    make: () => {
      const c = cxNew();
      c.sc[0].steps[0] = [
        R_({
          h: 'when',
          ev: 'ground',
          t: [CA('hatch', { v: 6, s: 1, d: 120 }), CA('fate', { k: 'stop' })],
        }),
        R_({ h: 'when', ev: 'enemy', t: [CA('hatch', { v: 6, s: 1, d: 360 })] }),
      ];
      c.sc[0].steps[0][0].t.unshift(CA('aim', { t: 'sky' }));
      c.sc[1].l = ['flame', 'dots'];
      c.sc[1].steps[0] = [R_({ h: 'when', ev: 'start', t: [CA('speed', { v: 520 })] })];
      return c;
    },
  },
  {
    n: 'Garde orbitale',
    d: 'Les boules tournent autour de toi. Appuie sur ✦ (E) : elles foncent vers ta visée !',
    make: () => {
      const c = cxNew(),
        s = c.sc[0];
      s.watch = [R_({ h: 'when', ev: 'enemy', t: [CA('fate', { k: 'pierce' })] })];
      s.steps = [
        [
          R_({ h: 'while', t: [CA('orbit', { t: 'mage', v: 130, k: 0.6 })] }),
          R_({ h: 'when', ev: 'call', t: [CA('step', { k: 'next' })] }),
          R_({ h: 'when', ev: 'enemy', t: [CA('forget', { k: 'lui' })], cd: 0.6 }),
        ],
        [
          R_({
            h: 'when',
            ev: 'start',
            t: [
              CA('aim', { t: 'aim' }),
              CA('speed', { v: 1200 }),
              CA('say', { x: 'À l’attaque !' }),
            ],
          }),
          R_({ h: 'while', t: [CA('weight', { v: 0 })] }),
        ],
      ];
      return c;
    },
  },
  {
    n: 'Champ de mines',
    d: 'Se colle au sol et explose quand un monstre approche (ou quand tu appuies sur ✦).',
    make: () => {
      const c = cxNew(),
        s = c.sc[0];
      s.steps[0] = [
        R_({
          h: 'when',
          ev: 'ground',
          t: [CA('fate', { k: 'stick' }), CA('say', { x: 'Mine posée' })],
        }),
        R_({ h: 'when', ev: 'enemy', t: [CA('fate', { k: 'pass' })] }),
        R_({
          h: 'once',
          c: [CL('stuck'), CL('see', { r: 110 })],
          t: [CA('burst', { k: 'bomb' }), CA('end', { k: 'pouf' })],
        }),
        R_({ h: 'when', ev: 'call', t: [CA('burst', { k: 'bomb' }), CA('end', { k: 'pouf' })] }),
      ];
      return c;
    },
  },
  {
    n: 'Hydre',
    d: 'Chaque monstre touché fait naître 2 nouvelles têtes (jusqu’à 4 générations).',
    make: () => {
      const c = cxNew();
      c.sc[0].watch = [R_({ h: 'when', ev: 'prop', t: [CA('fate', { k: 'pass' })] })];
      c.sc[0].steps[0] = [
        R_({ h: 'when', ev: 'enemy', t: [CA('hatch', { v: 2, s: 0, d: 70 })] }),
        R_({
          h: 'when',
          ev: 'start',
          c: [CL('gen', { cmp: '>', v: 0 })],
          t: [CA('aim', { t: 'fresh' })],
        }),
      ];
      return c;
    },
  },
  {
    n: 'Pluie céleste',
    d: 'Monte, puis se divise en 5 flèches qui plongent chacune sur un monstre différent.',
    make: () => {
      const c = cxNew();
      c.sc[0].steps = [
        [
          R_({ h: 'while', t: [CA('aim', { t: 'sky', k: 6 })] }),
          R_({
            h: 'once',
            c: [CL('height', { cmp: '≥', v: 380 }), CL('stepT', { cmp: '≥', v: 1, j: 'ou' })],
            t: [CA('step', { k: 'next' })],
          }),
        ],
        [
          R_({
            h: 'when',
            ev: 'start',
            t: [CA('hatch', { v: 5, s: 1, d: 160 }), CA('end', { k: 'pouf' })],
          }),
        ],
      ];
      c.sc[1].l = ['arrow', 'bolt'];
      c.sc[1].steps[0] = [
        R_({
          h: 'when',
          ev: 'start',
          c: [CL('see', { r: 1500, f: 'free' })],
          t: [CA('mark'), CA('aim', { t: 'lui' }), CA('speed', { v: 1000 })],
          e: [CA('aim', { t: 'near' })],
        }),
        R_({ h: 'while', c: [CL('lui')], t: [] }),
      ];
      return c;
    },
  },
  {
    n: 'Ricochet malin',
    d: 'Rebondit de monstre en monstre en visant toujours un nouveau, 5 fois.',
    make: () => {
      const c = cxNew();
      c.sc[0].steps[0] = [
        R_({
          h: 'when',
          ev: 'enemy',
          t: [
            CA('fate', { k: 'bounce' }),
            CA('aim', { t: 'fresh' }),
            CA('pour', { f: 'fa', o: '+', v: 1 }),
          ],
        }),
        R_({ h: 'when', ev: 'start', t: [CA('weight', { v: 0 })] }),
        R_({ h: 'when', ev: 'prop', t: [CA('fate', { k: 'bounce' })] }),
        R_({ h: 'once', c: [CL('fa', { cmp: '≥', v: 5 })], t: [CA('end', { k: 'boum' })] }),
      ];
      return c;
    },
  },
  {
    n: 'Gardien des sorts',
    d: 'Reste près de toi et fonce sur les sorts ennemis qui approchent.',
    make: () => {
      const c = cxNew();
      c.sc[0].steps[0] = [
        R_({
          h: 'while',
          c: [CL('spell', { r: 400, not: true })],
          t: [CA('orbit', { t: 'mage', v: 90, k: 1 })],
        }),
        R_({ h: 'while', c: [CL('spell', { r: 400 })], t: [CA('goto', { t: 'spell', v: 1200 })] }),
        R_({ h: 'when', ev: 'enemy', t: [CA('fate', { k: 'pierce' })] }),
      ];
      return c;
    },
  },
];
