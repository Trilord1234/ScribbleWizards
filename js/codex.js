/* Scribble Wizards — codex.js
   Forbidden Codex: the second circle, its shots and the gate paths that every ball follows (waits, choices, transformations), physics hooks and drawing. */
/* ---------- codex ---------- */
// Le Codex Interdit (v4.4) : un second cercle magique, rien qu'à lui. On joue soit avec le cercle normal, soit avec le cercle du Codex,
// jamais les deux à la fois : les effets ne se mélangent plus.
// Données : w.cxc = { l: [dessins], sh: { n, spr, b, gap, dir, size, spd }, g: [Porte] }   w.circ = 'normal' | 'codex'
// Porte = { id, t, x, y, a: { paramètres }, o: [sortie, sortie « non »] } : la balle part du Départ et suit les fils de porte en porte.
const CX = {
  NUM: {
    age: 'mon âge (s)',
    speed: 'ma vitesse',
    height: 'ma hauteur',
    x: 'ma position x',
    near: 'nombre de monstres à',
    dist: 'distance du monstre le plus proche',
    dmage: 'distance à mon mage',
    luiHp: 'PV % du monstre touché',
    bounces: 'rebonds restants',
    num: 'mon numéro',
    gen: 'ma génération',
    alive: 'balles vivantes du sort',
    dice: 'dé (0 à 100)',
    hp: 'mes cœurs / PV du mage',
  },
  BOOL: {
    see: 'je vois un monstre à',
    lui: 'j’ai touché un monstre',
    armor: 'il est blindé',
    fly: 'il vole',
    boss: 'c’est un boss',
    up: 'je monte',
    stuck: 'je suis collée',
    spell: 'un sort ennemi est à',
  },
  RANGED: { near: 1, see: 1, spell: 1 },
  FILT: [
    ['all', 'n’importe lequel'],
    ['fly', 'volant'],
    ['ground', 'au sol'],
    ['armor', 'blindé'],
    ['boss', 'boss'],
    ['fresh', 'pas encore touché'],
  ],
  CHOICE: [
    ['near', 'le plus proche'],
    ['weak', 'le plus faible'],
    ['strong', 'le plus fort'],
  ],
  CMP: ['<', '≤', '=', '≥', '>', '≠'],
  TG: [
    ['near', 'le monstre le plus proche'],
    ['fresh', 'le plus proche pas encore touché'],
    ['weak', 'le monstre le plus faible'],
    ['strong', 'le monstre le plus fort'],
    ['rand', 'un monstre au hasard'],
    ['lui', 'le monstre touché'],
    ['aim', 'ma visée'],
    ['mage', 'mon mage'],
    ['sky', 'le ciel'],
    ['back', 'derrière moi'],
    ['ground', 'le sol'],
    ['spell', 'le sort ennemi le plus proche'],
  ],
  FATE: [
    ['normal', 'comme d’habitude'],
    ['pierce', 'transpercer'],
    ['bounce', 'rebondir'],
    ['stick', 'se coller'],
  ],
  FATEG: [
    ['normal', 'comme d’habitude'],
    ['bounce', 'rebondir'],
    ['stick', 'se coller'],
    ['pass', 'glisser'],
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
};
// actions used by the gates (cont = only while a gate holds the ball)
CX.ACT = {
  aim: {},
  speed: {},
  push: {},
  weight: {},
  jump: { i: 1 },
  draw: {},
  erase: {},
  burst: { i: 1 },
  grow: {},
  end: { i: 1 },
  say: { i: 1 },
};
const S_ = (v, l) => [v, l];
// Portes. k : go = départ, wait = la balle attend sur la porte, test = deux sorties (oui / non), do = transformation, end = fin
// p = paramètres [clé, étiquette, type ou liste, défaut]
CX.GATE = {
  start: {
    n: 'Départ',
    ic: '🚀',
    k: 'go',
    d: 'La balle sort du cercle ici. Relie-le à la première porte du chemin.',
  },
  wait: {
    n: 'Attendre',
    ic: '⏳',
    k: 'wait',
    p: [
      [
        'v',
        'pendant',
        [
          S_(0.1, '0,1 s'),
          S_(0.2, '0,2 s'),
          S_(0.3, '0,3 s'),
          S_(0.5, '0,5 s'),
          S_(0.8, '0,8 s'),
          S_(1, '1 s'),
          S_(2, '2 s'),
          S_(3, '3 s'),
        ],
        0.5,
      ],
    ],
    d: 'La balle continue son vol pendant ce temps, puis passe à la porte suivante.',
  },
  hit: {
    n: 'Toucher un monstre',
    ic: '👊',
    k: 'wait',
    p: [['k', 'et la balle va', 'fate', 'pierce']],
    d: 'La balle attend de toucher un monstre. Au contact, elle passe à la porte suivante (et peut transpercer, rebondir ou se coller).',
  },
  ground: {
    n: 'Toucher le sol',
    ic: '🟫',
    k: 'wait',
    p: [['k', 'et la balle va', 'fateg', 'bounce']],
    d: 'La balle attend de toucher le sol, puis passe à la porte suivante.',
  },
  call: {
    n: 'Bouton ✦',
    ic: '✦',
    k: 'wait',
    d: 'La balle attend que tu appuies sur ✦ (touche E ou clic droit) pendant le combat.',
  },
  near: {
    n: 'Monstre proche',
    ic: '👀',
    k: 'wait',
    p: [
      [
        'r',
        'à moins de',
        [
          S_(80, '80 px'),
          S_(150, '150 px'),
          S_(250, '250 px'),
          S_(400, '400 px'),
          S_(600, '600 px'),
        ],
        250,
      ],
      ['f', '', 'filt', 'all'],
    ],
    d: 'La balle attend qu’un monstre passe près d’elle. Ce monstre devient « le monstre touché » pour les portes suivantes.',
  },
  top: {
    n: 'Sommet',
    ic: '⛰️',
    k: 'wait',
    d: 'La balle attend d’être tout en haut de sa course (quand elle commence à redescendre).',
  },
  home: {
    n: 'Poursuivre',
    ic: '🧲',
    k: 'wait',
    p: [
      ['t', '', 'tg', 'near'],
      ['k', 'virage', [S_(2, 'mou'), S_(6, 'normal'), S_(12, 'vif'), S_(25, 'fou')], 6],
      [
        'v',
        'pendant',
        [S_(0.5, '0,5 s'), S_(1, '1 s'), S_(2, '2 s'), S_(3, '3 s'), S_(5, '5 s')],
        2,
      ],
    ],
    d: 'La balle tourne vers la cible pendant ce temps, comme une tête chercheuse.',
  },
  orbit: {
    n: 'Tourner autour',
    ic: '🌀',
    k: 'wait',
    p: [
      ['t', 'de', 'tg', 'mage'],
      ['v', 'rayon', [S_(60, 'petit'), S_(100, 'moyen'), S_(150, 'grand'), S_(220, 'énorme')], 100],
      [
        'k',
        'vitesse',
        [S_(0.3, 'lente'), S_(0.6, 'normale'), S_(1, 'rapide'), S_(1.5, 'folle')],
        0.6,
      ],
      ['d', 'pendant', [S_(1, '1 s'), S_(2, '2 s'), S_(3, '3 s'), S_(5, '5 s'), S_(8, '8 s')], 3],
    ],
    d: 'La balle fait des ronds autour de la cible pendant ce temps.',
  },
  if: {
    n: 'Si…',
    ic: '❓',
    k: 'test',
    p: [['c', '', 'clause', null]],
    d: 'Pose une question. Si la réponse est oui, la balle prend la sortie verte ✔. Sinon, la rouge ✖.',
  },
  dice: {
    n: 'Hasard',
    ic: '🎲',
    k: 'test',
    p: [
      [
        'v',
        'chance de ✔',
        [S_(10, '10 %'), S_(25, '25 %'), S_(50, '50 %'), S_(75, '75 %'), S_(90, '90 %')],
        50,
      ],
    ],
    d: 'Pile ou face ! Selon la chance choisie, la balle prend la sortie ✔ ou ✖.',
  },
  count: {
    n: 'Compteur',
    ic: '🔁',
    k: 'test',
    p: [
      [
        'v',
        '✔ les',
        [
          S_(1, '1 fois'),
          S_(2, '2 fois'),
          S_(3, '3 fois'),
          S_(4, '4 fois'),
          S_(5, '5 fois'),
          S_(8, '8 fois'),
          S_(10, '10 fois'),
        ],
        3,
      ],
    ],
    d: 'Les premières fois que la balle passe ici : sortie ✔. Ensuite : sortie ✖. Relie ✔ vers une porte d’avant pour faire une boucle !',
  },
  become: {
    n: 'Devenir',
    ic: '🪄',
    k: 'do',
    p: [['k', '', 'sym', 'flame']],
    d: 'La balle se transforme : elle prend ce dessin en plus des deux du cercle (il remplace sa transformation d’avant).',
  },
  draw: {
    n: 'Ajouter un dessin',
    ic: '✏️',
    k: 'do',
    p: [['k', '', 'sym', 'flame']],
    d: 'La balle gagne ce dessin en plus des siens (un seul de chaque).',
  },
  erase: {
    n: 'Gommer un dessin',
    ic: '🧽',
    k: 'do',
    p: [['k', '', 'sym', 'flame']],
    d: 'La balle perd ce dessin, sauf s’il vient du cercle : ceux-là, elle les garde toujours.',
  },
  aim: {
    n: 'Viser',
    ic: '🎯',
    k: 'do',
    p: [['t', 'vers', 'tg', 'near']],
    d: 'La balle se tourne d’un coup vers la cible.',
  },
  speed: {
    n: 'Vitesse',
    ic: '💨',
    k: 'do',
    p: [
      [
        'v',
        '',
        [
          S_(0, 'arrêt'),
          S_(200, 'lente'),
          S_(500, 'moyenne'),
          S_(800, 'rapide'),
          S_(1200, 'éclair'),
        ],
        800,
      ],
    ],
    d: 'Change la vitesse de la balle.',
  },
  weight: {
    n: 'Gravité',
    ic: '🪶',
    k: 'do',
    p: [
      [
        'v',
        '',
        [S_(-500, 'tombe vers le haut'), S_(0, 'flotte'), S_(400, 'normale'), S_(1200, 'lourde')],
        0,
      ],
    ],
    d: 'Change la façon dont la balle tombe.',
  },
  grow: {
    n: 'Taille',
    ic: '🎈',
    k: 'do',
    p: [
      [
        'v',
        '×',
        [S_(0.5, '× 0,5'), S_(0.75, '× 0,75'), S_(1.5, '× 1,5'), S_(2, '× 2'), S_(2.5, '× 2,5')],
        1.5,
      ],
    ],
    d: 'La balle rétrécit ou grossit.',
  },
  fate: {
    n: 'Règle de contact',
    ic: '🛡',
    k: 'do',
    p: [['k', 'au contact, la balle va', 'fate', 'pierce']],
    d: 'Pour toute la suite du chemin : ce que fait la balle quand elle touche un monstre.',
  },
  jump: {
    n: 'Téléporter',
    ic: '✨',
    k: 'do',
    p: [['t', 'vers', 'tg', 'near']],
    d: 'La balle disparaît et réapparaît près de la cible.',
  },
  split: {
    n: 'Se diviser',
    ic: '🔱',
    k: 'do',
    p: [
      ['v', 'en', [S_(2, '2'), S_(3, '3'), S_(4, '4'), S_(5, '5'), S_(6, '6'), S_(8, '8')], 3],
      [
        'd',
        'écart',
        [S_(20, '20°'), S_(45, '45°'), S_(90, '90°'), S_(180, '180°'), S_(360, 'tout autour')],
        45,
      ],
    ],
    d: 'La balle se divise. Toutes les copies continuent le chemin à partir de la porte suivante.',
  },
  burst: {
    n: 'Éclat',
    ic: '💥',
    k: 'do',
    p: [['k', '', 'imp', 'bomb']],
    d: 'La balle lâche un sort sur place, sans disparaître.',
  },
  say: {
    n: 'Dire',
    ic: '💬',
    k: 'do',
    p: [['x', '', 'text', 'Coucou !']],
    d: 'La balle dit quelque chose dans une bulle.',
  },
  end: {
    n: 'Fin',
    ic: '🏁',
    k: 'end',
    p: [['k', '', [S_('boum', 'boum (avec ses effets)'), S_('pouf', 'pouf (sans effet)')], 'boum']],
    d: 'La balle termine son chemin et disparaît.',
  },
};
CX.SHOT = {
  n: [1, 2, 3, 4, 5, 7],
  spr: [
    S_(10, '10°'),
    S_(20, '20°'),
    S_(40, '40°'),
    S_(70, '70°'),
    S_(120, '120°'),
    S_(360, 'tout autour'),
  ],
  b: [1, 2, 3, 4, 5],
  gap: [S_(0.08, 'très vite'), S_(0.15, 'vite'), S_(0.3, 'moyen'), S_(0.5, 'lent')],
  dir: [
    S_('aim', '🎯 Ma visée'),
    S_('lob', '⤴ En cloche'),
    S_('up', '⬆ Le ciel'),
    S_('back', '↩ Derrière'),
    S_('rain', '🌧 Pluie'),
  ],
  size: [S_(0.5, 'mini'), S_(0.75, 'petite'), S_(1, 'normale'), S_(1.5, 'grosse'), S_(2, 'géante')],
  spd: [
    S_(0.5, 'lente'),
    S_(0.75, 'tranquille'),
    S_(1, 'normale'),
    S_(1.3, 'rapide'),
    S_(1.6, 'fusée'),
  ],
};
CX.CAP = { alive: 100, cast: 48, gen: 4, jumps: 4, bursts: 4, gates: 40, draws: 2 };
const CX_CAPMIN = 100,
  CX_CAPMAX = 300; // the ball limit grows from 100 up to 300 when the machine can take it (capAuto)
// the Codex circle holds 2 effect drawings, one of each; the drawings that make more balls are left out (the shot settings do that)
CX.NO = ['heart', 'dots', 'egg', 'saw'];
const cxOk = k => !!SM[k] && !CX.NO.includes(k);

/* ----- données ----- */
const cxShot = () => ({ n: 1, spr: 40, b: 1, gap: 0.15, dir: 'aim', size: 1, spd: 1 });
const cxGateNew = (id, t, x, y, a) => ({ id, t, x, y, a: a || {}, o: [null, null] });
const cxNewC = () => ({ l: ['arrow'], sh: cxShot(), g: [cxGateNew(1, 'start', 40, 200)] });
function cxCleanC(d) {
  // validates a codex coming from storage or an example; anything odd is dropped rather than crashing the game
  const out = cxNewC();
  if (!d || typeof d !== 'object') return out;
  if (Array.isArray(d.l)) out.l = [...new Set(cleanL(d.l).filter(cxOk))].slice(0, CX.CAP.draws);
  const sh = d.sh && typeof d.sh === 'object' ? d.sh : {};
  const pick = (k, v) => {
    const L = CX.SHOT[k].map(o => (Array.isArray(o) ? o[0] : o));
    return L.includes(v) ? v : out.sh[k];
  };
  for (const k in CX.SHOT) out.sh[k] = pick(k, sh[k]);
  if (Array.isArray(d.g)) {
    const ids = new Set(),
      g = [];
    for (const n of d.g.slice(0, CX.CAP.gates)) {
      if (!n || !CX.GATE[n.t] || ids.has(n.id) || typeof n.id !== 'number') continue;
      ids.add(n.id);
      g.push({
        id: n.id,
        t: n.t,
        x: clamp(Number(n.x) || 0, 0, 1700),
        y: clamp(Number(n.y) || 0, 0, 1000),
        a: n.a && typeof n.a === 'object' ? JSON.parse(JSON.stringify(n.a)) : {},
        o: Array.isArray(n.o) ? [n.o[0], n.o[1]] : [null, null],
      });
    }
    for (const n of g) n.o = n.o.map(v => (ids.has(v) && v !== n.id ? v : null));
    if (!g.some(n => n.t === 'start'))
      g.unshift(cxGateNew(Math.max(0, ...ids) + 1, 'start', 40, 200));
    else {
      let seen = false;
      for (let i = g.length - 1; i >= 0; i--)
        if (g[i].t === 'start') {
          if (seen) g.splice(i, 1);
          seen = true;
        }
    }
    out.g = g;
  }
  return out;
}
const cxGates = w => (w && w.cxc ? w.cxc.g.length - 1 : 0);
// the Codex circle is played instead of the normal one (never in the menu demo)
const cxOn = w => !!(w && w.circ === 'codex' && w.cxc && codexUnlocked() && G.sub !== 'menu');
const circL = w => (cxOn(w) ? w.cxc.l : w.layers),
  circS = w => (cxOn(w) ? 0 : w.saw);
// the magic the circle you shoot with really costs: the Codex circle is free, so the sleeping normal circle must not count
const circCost = w => (cxOn(w) ? 0 : spellCost(w));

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

/* ----- lancer, balles ----- */
let cxCastSerial = 0;
function cxAttach(p, w, cast, gen, at, from) {
  p.vm = {
    p,
    w,
    cast,
    gen,
    idx: cast.total,
    serial: cast.total++,
    at,
    atT: p.t,
    nodes: cast.nodes,
    cnt: from ? Object.assign({}, from.cnt) : {},
    lui: from ? from.lui : null,
    step: 0,
    t0: p.t,
    fio: { fa: 0, fb: 0, fc: 0 },
    q: [],
    tick: 0,
    ctl: null,
    head: [Math.cos(p.a0 || 0), Math.sin(p.a0 || 0)],
    g0: p.g,
    gFixed: from ? from.gFixed : null,
    r0: from ? from.r0 : p.r,
    size: from ? from.size : 1,
    base: from ? from.base.slice() : p.spec.layers.slice(),
    saw: p.spec.saw | 0,
    perm: from ? Object.assign({}, from.perm) : {},
    fate: from ? from.fate : null,
    gPass: from ? from.gPass : false,
    stuck: null,
    post: [],
    jumps: 0,
    jumpT: 0,
    bursts: 0,
    burstT: 0,
    sayT: 0,
    bye: false,
    endReq: null,
    specKey: from ? from.specKey : '',
    ign: new Set(),
    rune: Math.random() * TAU,
    keep: from ? from.keep : cast.keep || [],
  };
  cast.balls.push(p);
  return p.vm;
}
// too many of this wizard's Codex balls at once (balls that circle and wait can pile up): the oldest one vanishes with a
// puff to make room, so the new ball still follows the gates (it used to be shot as a plain ball, which looked like a bug)
function cxRecycle(w) {
  let old = null;
  for (const p of G.projs) if (p.vm && !p.dead && p.owner === w && (!old || p.t > old.t)) old = p;
  if (old) {
    cxBye(old);
    old.dead = true;
    burst(old.x, old.y, '#c39bff', 8, 140);
  }
}
function cxAlive(w) {
  let n = 0;
  for (const p of G.projs) if (p.vm && !p.dead && p.owner === w) n++;
  return n;
}
// a shot of the Codex circle: its own drawings, its own shot settings, and every ball follows the gates
// the magic is free (no mana); in exchange the circle reloads more slowly
function fireCodex(w, ang) {
  const C = w.cxc,
    S = C.sh,
    spec = compile(C.l, 0, w.dark),
    nodes = {};
  for (const g of C.g) nodes[g.id] = g;
  const st = C.g.find(g => g.t === 'start'),
    ai0 = aimInfo(w);
  const cast = {
    id: ++cxCastSerial,
    w,
    total: 0,
    balls: [],
    fio: 0,
    marks: new Map(),
    nodes,
    first: st ? st.o[0] : null,
    keep: C.l.slice(),
  };
  cast.aim =
    w === WZ[0] && G.mode === 'arena'
      ? { x: G.aim.x, y: G.aim.y }
      : { x: ai0.sx + Math.cos(ai0.a) * 500, y: ai0.sy + Math.sin(ai0.a) * 500 };
  const n = clamp(S.n | 0, 1, 7),
    nb = clamp(S.b | 0, 1, 5),
    share = 1 / Math.sqrt(n * Math.sqrt(nb));
  const salvo = k => {
    if (w.broke > 0 || G.qte || G.over || (k && G.sub === 'menu')) return;
    const { sx, sy, a } = aimInfo(w),
      aa = ang != null && !k ? ang : ang != null ? w.aim : a;
    const spr = (S.spr * Math.PI) / 180,
      side = Math.cos(aa) < 0 ? -1 : 1;
    if (k && w === WZ[0] && G.mode === 'arena') cast.aim = { x: G.aim.x, y: G.aim.y };
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : S.spr >= 360 ? (i / n) * TAU : (i / (n - 1) - 0.5) * spr;
      let d = aa + off,
        x = sx + Math.cos(d) * 58,
        y = sy + Math.sin(d) * 58;
      if (S.dir === 'up') d = -Math.PI / 2 + off;
      else if (S.dir === 'lob') d = (side < 0 ? -0.75 * Math.PI : -0.25 * Math.PI) + off;
      else if (S.dir === 'back') d = aa + Math.PI + off;
      if (S.dir === 'rain') {
        // the balls fall from the sky above the aim
        const spanX = n === 1 ? 0 : Math.min(600, 80 + S.spr * 2.2) * (i / (n - 1) - 0.5);
        x = clamp(cast.aim.x + spanX + rnd(-20, 20), 30, W - 30);
        y = -30 - rnd(0, 60);
        d = Math.PI / 2 + rnd(-0.08, 0.08);
      } else if (S.dir !== 'aim') {
        x = sx + Math.cos(d) * 58;
        y = sy + Math.sin(d) * 58;
      }
      for (const p of shoot(spec, x, y, d, { owner: w })) {
        p.r = Math.min(95, p.r * S.size);
        p.vx *= S.spd;
        p.vy *= S.spd;
        p.dmg *= share * (0.8 + 0.2 * S.size);
        G.projs.push(p);
        if (!p.frag && cast.first != null && cast.total < CX.CAP.cast) {
          for (let k = 0; k < 6 && cxAlive(w) >= CX.CAP.alive; k++) cxRecycle(w);
          cxAttach(p, w, cast, 0, cast.first, null);
        } // (when the limit has just gone down, a few old balls go at each shot)
      }
    }
    const tx = sx + Math.cos(aa) * 58,
      ty = sy + Math.sin(aa) * 58;
    G.cast.push({ x: tx, y: ty, t: 0, a: aa, w, hl: 0 });
    w.recoil = 1;
    sfx(spec.dark ? 'dcast' : 'cast');
    burst(tx, ty, '#c39bff', 12, 200);
    if (spec.n.arrow) sfx('whoosh');
  };
  salvo(0);
  for (let k = 1; k < nb; k++) later(k * S.gap, () => salvo(k));
  w.cd = (w.haste > 0 ? 0.25 : 0.45) + (nb - 1) * S.gap;
  if (G.sub !== 'menu') {
    w.heat = (w.heat || 0) + (10 + 1.5 * (n - 1) + 1.5 * (nb - 1)) * heatMul(w);
    w.heatT = G.time;
    if (w.heat >= 100) later(0, () => overheat(w));
  }
  if (spec.n.shield && w !== WZ[0] && (w.shieldCd || 0) <= 0) raiseShield(w);
}
function cxSpawn(vm, ang) {
  // a copy of the ball: same drawings, same path, it goes on from the gate the parent is on
  const w = vm.w,
    cast = vm.cast,
    p = vm.p;
  if (cast.total >= CX.CAP.cast || cxAlive(w) >= CX.CAP.alive) return null;
  const sp = Math.max(320, Math.hypot(p.vx, p.vy));
  const c = makeProj(p.spec, p.x, p.y, ang, { owner: w, frag: true });
  c.r = p.r;
  c.dmg = p.dmg * 0.75;
  c.g = p.g;
  c.vx = Math.cos(ang) * sp;
  c.vy = Math.sin(ang) * sp;
  for (const [k, v] of p.hit) c.hit.set(k, v);
  G.projs.push(c);
  cxAttach(c, w, cast, vm.gen, vm.at, vm);
  return c;
}
function cxSplit(vm, a) {
  const p = vm.p;
  if (vm.gen + 1 > CX.CAP.gen) return;
  vm.gen++;
  const n = clamp(Number(a.v) || 3, 2, 8),
    spr = (clamp(Number(a.d) || 45, 0, 360) * Math.PI) / 180;
  const h = Math.atan2(vm.head[1], vm.head[0]),
    sp = Math.max(320, Math.hypot(p.vx, p.vy)),
    full = spr >= TAU - 0.01;
  const ang = i => (full ? h + (i / n) * TAU : h + (i / (n - 1) - 0.5) * spr);
  let made = 0;
  for (let i = 1; i < n; i++) if (cxSpawn(vm, ang(i))) made++;
  const a0 = ang(0);
  if (!vm.stuck) {
    p.vx = Math.cos(a0) * sp;
    p.vy = Math.sin(a0) * sp;
    vm.head = [Math.cos(a0), Math.sin(a0)];
  }
  if (made) {
    burst(p.x, p.y, '#ff9de2', 10, 200);
    sfx('pop');
  }
}

/* ----- portes : effets ----- */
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
          if (e && boltReady(e)) {
            boltMark(e);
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

      return;
    }
    case 'grow': {
      const v = clamp(Number(a.v) || 1, 0.4, 2.5);
      if (cont) C.size = v;
      else vm.size = clamp(vm.size * v, 0.4, 3);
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
/* ----- le chemin de portes ----- */
const CX_HOLD = { wait: 1, call: 1, near: 1, top: 1, home: 1, orbit: 1, hit: 1, ground: 1 };
function cxGo(vm, nd, i) {
  vm.at = nd.o[i] != null ? nd.o[i] : null;
  vm.atT = vm.p.t;
  vm.called = false;
}
// runs the gates from the one the ball is on, until a gate makes it wait (at most 12 gates per tick, so a loop can never freeze the game)
function cxRunGates(p, reflex) {
  const vm = p.vm,
    C = vm.ctl;
  let hops = 0;
  while (vm.at != null && hops++ < 12 && !p.dead) {
    const nd = vm.nodes[vm.at];
    if (!nd) {
      vm.at = null;
      break;
    }
    const a = nd.a || {},
      ctx = { lui: vm.lui && !vm.lui.dead ? vm.lui : null, reflex: reflex ? 1 : 0 };
    if (CX_HOLD[nd.t]) p.life = Math.max(p.life, Math.min(p.t + 0.6, 20)); // a waiting ball does not run out of time
    switch (nd.t) {
      case 'start':
        cxGo(vm, nd, 0);
        continue;
      case 'wait':
        if (p.t - vm.atT >= (Number(a.v) || 0.5)) {
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      case 'hit':
      case 'ground':
        return; // passed by cxReflex, at the moment of the contact
      case 'call':
        if (vm.called) {
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      case 'near': {
        let hit = null;
        for (const e of G.enemies)
          if (
            isFoe(e, p.owner) &&
            cxPass(vm, e, a.f || 'all') &&
            Math.hypot(e.x - p.x, e.y - e.h / 2 - p.y) <= (Number(a.r) || 250)
          ) {
            hit = e;
            break;
          }
        if (hit) {
          vm.lui = hit;
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      }
      case 'top':
        if (p.vy >= 0 || p.t - vm.atT > 4) {
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      case 'home': {
        if (reflex) return;
        const t = cxTarget(vm, a.t || 'near', ctx);
        if (t && C) {
          C.steer = t;
          C.agil = Number(a.k) || 6;
        }
        if (p.t - vm.atT >= (Number(a.v) || 2)) {
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      }
      case 'orbit': {
        if (reflex) return;
        const t = cxTarget(vm, a.t || 'mage', ctx);
        if (t && C)
          C.orbit = {
            c: t,
            R: clamp(Number(a.v) || 100, 30, 300),
            w: clamp(Number(a.k) || 0.6, 0.2, 3),
          };
        if (p.t - vm.atT >= (Number(a.d) || 3)) {
          cxGo(vm, nd, 0);
          continue;
        }
        return;
      }
      case 'if': {
        const ok = cxCond(vm, a.c ? [a.c] : [], ctx);
        if (ctx.lui) vm.lui = ctx.lui;
        cxGo(vm, nd, ok ? 0 : 1);
        continue;
      }
      case 'dice':
        cxGo(vm, nd, Math.random() * 100 < (Number(a.v) || 50) ? 0 : 1);
        continue;
      case 'count': {
        const c = (vm.cnt[nd.id] = (vm.cnt[nd.id] || 0) + 1);
        cxGo(vm, nd, c <= (Number(a.v) || 3) ? 0 : 1);
        continue;
      }
      case 'become':
        if (cxOk(a.k)) {
          vm.base = vm.keep.concat(vm.keep.includes(a.k) ? [] : [a.k]);
          vm.perm = {};
          vm.specKey = null;
          part('sring', p.x, p.y, 0, 0, 0.35, p.r * 2.4, symCol(a.k, vm.w.dark));
          sfx('sring');
        }
        cxGo(vm, nd, 0);
        continue;
      case 'draw':
      case 'erase':
        if (!cxOk(a.k) || (nd.t === 'erase' && vm.keep.includes(a.k))) {
          cxGo(vm, nd, 0);
          continue;
        }
      // falls through
      case 'aim':
      case 'speed':
      case 'weight':
      case 'grow':
      case 'jump':
      case 'burst':
      case 'say':
        cxAct(vm, { a: nd.t, k: a.k, t: a.t || 'near', v: a.v, x: a.x }, ctx, false);
        cxGo(vm, nd, 0);
        continue;
      case 'fate':
        vm.fate = a.k && a.k !== 'normal' ? a.k : null;
        cxGo(vm, nd, 0);
        continue;
      case 'split':
        cxGo(vm, nd, 0);
        cxSplit(vm, a);
        continue;
      case 'end':
        vm.endReq = a.k === 'pouf' ? 'pouf' : 'boum';
        vm.at = null;
        return;
      default:
        cxGo(vm, nd, 0);
    }
  }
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
  const q = vm.q;
  vm.q = [];
  if (q.some(e => e.ev === 'call')) {
    const nd = vm.nodes[vm.at];
    if (nd && nd.t === 'call') vm.called = true;
  }
  cxRunGates(p, false);
  if (vm.endReq) {
    const k = vm.endReq;
    vm.endReq = null;
    if (k === 'pouf') {
      cxBye(p);
      p.dead = true;
      burst(p.x, p.y, '#c39bff', 10, 160);
    } else end(p, p.x, clamp(p.y, 10, GROUND), 'air');
  }
}
function cxBye(p) {
  if (p.vm) p.vm.bye = true;
}
// contact reflex: runs inside collide. On a « Toucher » gate the ball passes the gate and the gate decides the fate of this contact.
function cxReflex(p, ev, lui) {
  const vm = p.vm;
  if (!vm || vm.bye) return null;
  const nd = vm.at != null ? vm.nodes[vm.at] : null;
  if (nd && ((ev === 'enemy' && nd.t === 'hit') || (ev === 'ground' && nd.t === 'ground'))) {
    if (lui) vm.lui = lui;
    const f = nd.a && nd.a.k && nd.a.k !== 'normal' ? nd.a.k : null;
    if (ev === 'ground' && f === 'pass') vm.gPass = true;
    cxGo(vm, nd, 0);
    if (!vm.ctl) vm.ctl = { ink: {} };
    cxRunGates(p, true);
    return f;
  }
  if (ev === 'enemy') {
    if (lui) vm.lui = lui;
    return vm.fate;
  }
  if (ev === 'prop') return vm.fate;
  if (ev === 'ground') return vm.gPass ? 'pass' : null;
  return null;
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
  const hasSh = circL(w) && circL(w).includes('shield'),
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
  const spec = cxOn(w) ? compile(w.cxc.l, 0, w.dark) : compW(w),
    n = spec.n.shield || 0,
    L = hasSh ? LV(spec, 'shield') : 1;
  w.shield = L >= 2 || n >= 2 ? 5 : 3;
  w.shieldCd = w.shield + (G.mode === 'duel' ? 4 : 2);
  w.shieldLv = L;
  w.shieldGold = gold;
  w.shieldDark = spec.dark;
  w.shieldBounce = spec.syn.has('bouncyshield');
  w.shieldIce = spec.syn.has('igloo');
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
  // spec swap: the circle's drawings (always kept) + the drawings added or removed by the gates
  const ink = vm.ctl ? vm.ctl.ink : {};
  let key = '';
  for (const k in vm.perm) if (vm.perm[k]) key += k + vm.perm[k];
  for (const k in ink) if (ink[k]) key += '~' + k + ink[k];
  if (key === vm.specKey) return;
  vm.specKey = key;
  const cnt = {};
  for (const k of vm.base) cnt[k] = (cnt[k] || 0) + 1;
  for (const src of [vm.perm, ink])
    for (const k in src) cnt[k] = clamp((cnt[k] || 0) + src[k], 0, 1); // one of each drawing
  for (const k of vm.keep || []) cnt[k] = 1; // the drawings of the Codex circle are always kept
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
const CXTXT = new Map();
function cxTxt(ch, px, font, col, x, y) {
  const sc = clamp(cvs.width / W, 1, 3),
    key = ch + px + col + sc;
  let sp = CXTXT.get(key);
  if (!sp) {
    sp = document.createElement('canvas');
    const L = px * 1.6,
      n = Math.ceil(L * sc);
    sp.width = sp.height = n;
    const c = sp.getContext('2d');
    c.scale(n / L, n / L);
    c.font = font.replace('{}', px);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.fillText(ch, L / 2, L / 2);
    CXTXT.set(key, sp);
    if (CXTXT.size > 300) {
      const k0 = CXTXT.keys().next().value;
      cvFree(CXTXT.get(k0));
      CXTXT.delete(k0);
    }
  }
  const L = px * 1.6;
  ctx.drawImage(sp, x - L / 2, y - L / 2, L, L);
}
function drawCodexBalls() {
  // the turning arcs of every Codex ball, in two paths (first balls / copies) drawn once each
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 1.6;
  for (const gen of [0, 1]) {
    ctx.strokeStyle = gen ? '#ff9de2' : '#c39bff';
    ctx.beginPath();
    for (const p of G.projs) {
      const vm = p.vm;
      if (!vm || p.dead || !vm.gen !== !gen) continue;
      const R = p.r + 5;
      for (const o of [0, Math.PI]) {
        ctx.moveTo(p.x + Math.cos(vm.rune + o) * R, p.y + Math.sin(vm.rune + o) * R);
        ctx.arc(p.x, p.y, R, vm.rune + o, vm.rune + o + 1.6);
      }
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of G.projs) {
    const vm = p.vm;
    if (!vm || p.dead) continue;
    vm.rune += 0.08;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = 0.85;
    // the rune and the gate's icon come from ready-made pictures: writing text for each of 100 balls every frame is slow on phones
    cxTxt(
      CX_GLYPH[(vm.serial + vm.step * 3) % CX_GLYPH.length],
      Math.round(Math.max(8, Math.min(14, p.r * 0.7))),
      '900 {}px serif',
      '#ffd76e',
      Math.cos(vm.rune) * (p.r + 9),
      Math.sin(vm.rune) * (p.r + 9)
    );
    const nd = vm.at != null ? vm.nodes[vm.at] : null,
      gd = nd && CX.GATE[nd.t];
    if (gd && gd.k === 'wait') {
      ctx.globalAlpha = 0.9;
      cxTxt(
        gd.ic,
        Math.round(Math.max(12, Math.min(18, p.r))),
        '900 {}px sans-serif',
        '#fff',
        0,
        -p.r - 14
      );
    }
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
