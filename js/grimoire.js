/* Scribble Wizards — grimoire.js
   5.0.0: the Dessins page of the grimoire: the « Ton sort » card and its previews, the synergy threads under the circle, the tiles and the ring of the spell medallion. */
/* ---------- grimoire ---------- */
// The Dessins page of the grimoire (5.0.0). What the game calls (ui.js, render.js):
//   update()        « Ton sort », the card at the top of the page: a little ball, four stats (Attaque of the whole cast,
//                   Vitesse, Taille, Synergies) and a line saying what the last change did
//   tile(b, k)      a drawing of the palette: the mouse over it, or a finger held on it, previews what it would change
//   deco()          the colours, the glow and the cost diamonds of the tiles
//   layerLinks()    the list under the circle: a gold thread between the two drawings of a synergy, with its medallion or
//                   « ? »; a « ? » discovered in a fight cracks into its medallion when the book opens again
//   readingIcons()  the drawings in front of the lines of « Lecture du sort »
//   reset()         the book opens: no animation for what changed while it was closed
//   hudFrame(c, t)  the gold ring of the spell medallion, in a level
// The stats use the game's own code (compile, shoot, makeProj, projSpeed). The style is at the end of style.css.
const GSPELL = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  // stat icons (hand-drawn strokes, currentColor), viewBox 24
  const ICO = {
    atk: '<path d="M5 19 17 7M14 4h6v6M7 13l4 4M4 20l3-1-2-2z" />',
    spd: '<path d="M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h7" />',
    syn: '<circle cx="6.5" cy="16.5" r="4"/><circle cx="17.5" cy="16.5" r="4"/><path d="M10.5 16.5h3M12 2l1.2 3.3L16.5 6.5l-3.3 1.2L12 11l-1.2-3.3L7.5 6.5l3.3-1.2z"/>',
    size: '<circle cx="15" cy="12" r="7"/><circle cx="5" cy="15" r="2.5"/>',
  };
  const STATS = [
    { id: 'atk', n: 'Attaque', lo: 6, hi: 300 },
    { id: 'spd', n: 'Vitesse', lo: 5, hi: 40 },
    { id: 'size', n: 'Taille', lo: 4, hi: 100 },
    { id: 'syn', n: 'Synergies' }, // how many synergies the spell makes (= the links of the list on the left page)
  ];
  const TIPS = {
    spd: 'Vitesse de la balle (10 = normale)',
    size: 'Taille de la balle (10 = normale)',
  };
  const better = (S, d) => d > 0;
  // what a drawing brings, in a few words (French, for kids)
  const BRING = {
    heart: 'deux balles qui tournent',
    square: 'un parpaing qui cogne fort',
    triangle: 'vole en triangle',
    saw: 'une scie qui traverse tout',
    mountain: 'une balle géante',
    gravity: 'tombe et fait BOUM',
    flame: 'brûle les monstres',
    snow: 'gèle les monstres',
    bite: 'grignote : CROC CROC',
    ghost: 'traverse les murs',
    zigzag: 'un vol tout fou',
    dots: 'une gerbe de petites balles',
    arrow: 'va beaucoup plus vite',
    fish: 'devient un poisson',
    egg: 'éclate en morceaux',
    cushion: 'rebondit partout',
    tree: 'fait pousser des arbres',
    coin: 'attire les gourmands',
    wall: 'fait sortir un mur',
    star: 'des étoiles filantes',
    bolt: 'saute de monstre en monstre',
    magnet: 'poursuit les monstres',
    bubble: 'enferme dans une bulle',
    hourglass: 'ralentit le temps',
    bomb: 'pose une bombe',
    portal: 'ressort au-dessus du monstre',
    shield: 'un bouclier qui protège ❤',
    note: 'fait danser les monstres',
    cloud: 'un nuage qui ralentit',
    tornado: 'une tornade qui soulève',
    web: 'une toile qui colle',
    potion: 'rétrécit + soigne ton ❤',
  };
  const DBRING = {
    heart: 'vole de la vie ❤',
    flame: 'un diablotin qui lance du feu',
    snow: 'un loup de givre qui bondit',
    bite: 'le monstre battu devient ton squelette',
    ghost: 'un fantôme qui fait BOUH',
    zigzag: 'des chauves-souris vampires',
    gravity: 'tes créatures attaquent',
    fish: 'des piranhas volants',
    egg: '4 araignées qui tirent des toiles',
    tree: 'un zombie qui attrape',
    coin: 'un coffre glouton',
    wall: 'un squelette et son os',
    star: 'un œil et son rayon',
    bubble: 'un Gloubi toxique',
    hourglass: 'tes créatures restent plus longtemps',
    shield: 'une armure qui te garde',
    note: 'danse macabre',
    potion: 'une plante carnivore',
    mountain: "un Géant d'os",
  };
  const bring = (k, dk) => (dk && DBRING[k]) || BRING[k] || '';
  const touchUI = () => matchMedia('(pointer: coarse)').matches;

  /* ----- stats, with the game's own projectile code ----- */
  // every projectile of one cast, as fire() makes them (projectiles.js)
  function castProjs(spec) {
    const nd = spec.n.dots || 0,
      out = [],
      fishEsc = spec.n.fish && LV(spec, 'fish') === 2;
    if (nd) {
      const cnt = Math.min(5 + 3 * (nd - 1), 14),
        sprays = LV(spec, 'dots') >= 3 ? 2 : 1;
      for (let s = 0; s < sprays; s++)
        for (let i = 0; i < cnt; i++) out.push(...shoot(spec, 0, 0, 0, { pellet: true }));
      if (fishEsc)
        for (let i = 0; i < cnt * 2; i++)
          out.push(makeProj(spec, 0, 0, 0, { r: 4, spd: 0.95, frag: true }));
    } else {
      out.push(...shoot(spec, 0, 0, 0, {}));
      if (LV(spec, 'triangle') >= 3)
        for (let i = 0; i < 2; i++) out.push(...shoot(spec, 0, 0, 0, {}));
      if (fishEsc)
        for (let i = 0; i < 2; i++)
          out.push(makeProj(spec, 0, 0, 0, { r: 6, spd: 0.95, frag: true }));
    }
    return out;
  }
  function stats(ls, saw, dk) {
    const spec = compile(ls, saw, dk),
      pairs = pairsOf(ls, saw),
      ps = castProjs(spec),
      p = ps[0],
      atk = Math.max(1, Math.round(ps.reduce((a, q) => a + q.dmg, 0)));
    return {
      atk,
      one: Math.max(1, Math.round(p.dmg)),
      balls: ps.length,
      spd: Math.round(projSpeed(spec) / 58),
      size: Math.round(p.r / 1.1),
      proj: p,
      syn: pairs.length,
      ids: new Set(pairs.map(q => q.id)),
      secret: pairs.filter(q => !discovered.has(q.id)).length,
    };
  }
  const frac = (S, v) =>
    S.id === 'syn'
      ? clamp(v / 4, 0, 1) // 4 synergies fill the bar
      : clamp(0.06 + 0.94 * (Math.log(Math.max(v, S.lo) / S.lo) / Math.log(S.hi / S.lo)), 0.06, 1);
  // shown grey (no float): a change under 13 % (every drawing nudges the damage a little, DMG_MUL ≥ 0.88), and smaller
  // balls when there are more of them (Cœur, Petits ronds)
  const tiny = (S, d, a, b) =>
    !d ||
    (S.id !== 'syn' && Math.abs(d) / Math.max(1, a[S.id]) < 0.13) ||
    (S.id === 'size' && d < 0 && b.balls > a.balls);

  /* ----- DOM ----- */
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  const svgIcon = id => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.setAttribute('class', 'gs-ic');
    s.innerHTML = ICO[id];
    return s;
  };
  let card = null,
    orb,
    sayEl,
    cells = {},
    prev = null,
    hoverK = null;
  function build() {
    const pd = $('#p-draw');
    if (!pd || card) return;
    card = el('div', 'gs-card');
    const top = el('div', 'gs-top');
    orb = el('canvas', 'gs-orb');
    orb.width = orb.height = 192;
    orb.setAttribute('aria-hidden', 'true');
    const main = el('div', 'gs-main');
    main.append(el('b', 'gs-title', 'Ton sort'));
    top.append(orb, main);
    const grid = el('div', 'gs-stats');
    for (const S of STATS) {
      const c = el('div', 'gs-st gs-' + S.id);
      const hd = el('div', 'gs-hd');
      const v = el('span', 'gs-v');
      hd.append(svgIcon(S.id), el('span', 'gs-n', S.n), v);
      const bar = el('div', 'gs-bar'),
        ghost = el('i', 'gs-ghost'),
        fill = el('i', 'gs-fill'),
        diff = el('i', 'gs-diff');
      bar.append(ghost, fill, diff);
      c.append(hd, bar);
      c.title = TIPS[S.id] || '';
      grid.append(c);
      cells[S.id] = { c, v, bar, ghost, fill, diff, S };
    }
    sayEl = el('div', 'gs-say');
    sayEl.setAttribute('role', 'status');
    sayEl.setAttribute('aria-live', 'polite');
    main.append(grid);
    card.append(top, sayEl);
    pd.prepend(card);
  }

  // the little ball: the real projectile of the spell, drawn by the game itself (drawProj), with small copies around it
  // when the spell throws several balls
  function drawOrb(st) {
    const c = orb.getContext('2d'),
      p = st.proj,
      k = p.spec,
      R = (12 + 18 * frac(STATS[2], st.size)) * (k.saw ? 0.85 : 1), // the saw blades stick out of the ball
      oc = ctx;
    if (FISH.includes(p.fish) && !k.syn.has('puffer')) p.fish = FISH[0]; // always the same fish, so the picture is steady
    Object.assign(p, { x: 0, y: 0, vx: 1, vy: 0, t: 0.2, helix: 0, bodies: [[0, 0]] });
    const one = (x, y, rad) => {
      c.save();
      c.translate(x, y);
      c.scale(rad / p.r, rad / p.r);
      drawProj(p);
      c.restore();
    };
    c.setTransform(2, 0, 0, 2, 96, 96);
    c.clearRect(-48, -48, 96, 96);
    ctx = c;
    try {
      const n = Math.min(st.balls, 7) - 1;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU - 1.2;
        one(Math.cos(a) * 35, Math.sin(a) * 35, 8);
      }
      one(0, 0, n > 0 ? Math.min(R, 20) : R);
    } finally {
      ctx = oc;
    }
    orb.title =
      st.balls > 1
        ? st.balls + ' balles de ' + st.one + ' dégâts'
        : 'Une balle de ' + st.one + ' dégâts';
  }

  // the spell as one chain of drawings; a medallion sits on the link of a pair that makes a synergy
  function medal(id, on) {
    const m = el('span', 'gs-med' + (on ? '' : ' q'));
    if (on) {
      const src = document.querySelectorAll('#synbook .entry > img.synv')[
        SYN.findIndex(s => s.id === id)
      ];
      if (src) {
        const i = el('img');
        i.src = src.src;
        i.alt = SYNM[id].n;
        m.append(i);
      } else m.textContent = '✦';
      m.title = 'Synergie : ' + SYNM[id].n;
    } else {
      m.textContent = '?';
      m.title = 'Synergie secrète : tire pour la découvrir !';
    }
    return m;
  }
  function setBars(st, old, preview) {
    for (const S of STATS) {
      const C = cells[S.id],
        v = st[S.id],
        f = frac(S, v);
      C.v.textContent = v;
      if (S.id === 'syn') {
        // one « ? » per secret synergy (3 at most, the chain row shows them all)
        const nq = Math.min(st.secret, 3);
        C.c.style.setProperty('--q', nq);
        if (nq) {
          const qs = el('span', 'gs-qs');
          for (let k = 0; k < nq; k++) qs.append(el('i', 'gs-q', '?'));
          C.v.append(qs);
        }
        C.c.title =
          'Synergies du sort : ' +
          v +
          (st.secret
            ? ' (dont ' + st.secret + ' encore secrète' + (st.secret > 1 ? 's' : '') + ')'
            : '');
      }
      C.fill.style.width = f * 100 + '%';
      const o = old ? frac(S, old[S.id]) : f;
      // ghost = the old value; diff = the part gained (green) or lost (red); grey for a tiny change
      C.ghost.style.width = o * 100 + '%';
      C.diff.style.left = Math.min(o, f) * 100 + '%';
      C.diff.style.width = Math.abs(f - o) * 100 + '%';
      const d = old ? v - old[S.id] : 0,
        t = !old || tiny(S, d, old, st);
      C.diff.className = 'gs-diff' + (d ? (t ? ' nt' : better(S, d) ? ' up' : ' down') : '');
      C.c.classList.toggle('pv', !!preview && !!d);
      if (S.id === 'atk')
        C.c.title =
          'Attaque : les dégâts du sort entier' +
          (st.balls > 1 ? ' (' + st.balls + ' balles de ' + st.one + ')' : '');
    }
    drawOrb(st);
  }
  function floatNums(st, old) {
    for (const S of STATS) {
      const d = st[S.id] - old[S.id];
      if (tiny(S, d, old, st)) continue;
      const C = cells[S.id],
        f = el(
          'span',
          'gs-float ' + (better(S, d) ? 'up' : 'down'),
          (d > 0 ? '+' : '−') + Math.abs(d)
        );
      C.c.append(f);
      setTimeout(() => f.remove(), 1300);
      C.c.classList.remove('pop');
      void C.c.offsetWidth; // restart the pop animation
      C.c.classList.add('pop');
    }
    orb.classList.remove('pop');
    void orb.offsetWidth;
    orb.classList.add('pop');
  }
  function chips(st, old) {
    const out = [];
    for (const S of STATS) {
      const d = st[S.id] - old[S.id];
      if (!d) continue;
      const t = tiny(S, d, old, st),
        c = el('span', 'gs-chip ' + (t ? 'nt' : better(S, d) ? 'up' : 'down'));
      c.append(svgIcon(S.id), document.createTextNode((d > 0 ? '+' : '−') + Math.abs(d)));
      c.title = S.n + (t ? ' (presque pareil)' : '');
      out.push(c);
    }
    return out;
  }
  // the green « pouvoir » chip: what the drawing does (its icon + a few words)
  function power(k, dk, txt, cls) {
    const c = el('span', 'gs-pow' + (cls ? ' ' + cls : ''));
    c.append(icon(k, 22, dk), el('span', '', txt));
    return c;
  }

  // what changed between two spells of the same wizard
  function whatChanged(a, b) {
    const cnt = l => l.reduce((o, k) => ((o[k] = (o[k] || 0) + 1), o), {});
    const A = cnt(a.layers),
      Bc = cnt(b.layers);
    let nd = Math.abs(b.saw - a.saw);
    for (const k of new Set([...a.layers, ...b.layers])) nd += Math.abs((Bc[k] || 0) - (A[k] || 0));
    if (nd > 1) return { order: true, many: true }; // a whole spell loaded (Mes sorts) or the circle cleared
    if (b.saw !== a.saw) return { k: 'saw', add: b.saw > a.saw, n: b.saw };
    for (const k in Bc) if (Bc[k] > (A[k] || 0)) return { k, add: true, n: Bc[k] };
    for (const k in A) if (A[k] > (Bc[k] || 0)) return { k, add: false, n: Bc[k] || 0 };
    return { order: true };
  }
  function sayLine(parts, cls) {
    sayEl.textContent = '';
    sayEl.className = 'gs-say' + (cls ? ' ' + cls : '');
    sayEl.append(...parts);
  }
  function say(w, st, old, ch) {
    if (cxCirc(w))
      return sayLine([el('span', '', '📕 En jeu, c’est ton Cercle du Codex qui tire.')], 'cx');
    if (!ch) {
      const t =
        w.layers.length || w.saw
          ? touchUI()
            ? 'Reste appuyé sur un dessin pour voir ce qu’il fait'
            : 'Ajoute ou retire un dessin : regarde ce qui change !'
          : touchUI()
            ? 'Touche un dessin pour l’ajouter (reste appuyé : aperçu)'
            : 'Touche un dessin pour l’ajouter : regarde les barres bouger !';
      return sayLine([el('span', '', t)], 'help');
    }
    const parts = [];
    if (ch.order)
      parts.push(
        el(
          'b',
          'gs-lab',
          ch.many ? (w.layers.length || w.saw ? 'Nouveau sort !' : 'Cercle effacé') : 'Ordre changé'
        )
      );
    else {
      const nm = symName(ch.k, w.dark);
      const lvl =
        ch.add && ch.n >= 2 && ch.n <= 3 && !(w.dark && DARK[ch.k]) && STACK_LEVELS[ch.k]
          ? STACK_LEVELS[ch.k][ch.n - 2]
          : null;
      if (!ch.add) {
        parts.push(power(ch.k, w.dark, nm + ' retiré', 'off'));
      } else if (lvl) parts.push(power(ch.k, w.dark, nm + ' ×' + ch.n + ' : ' + lvl[0] + ' !'));
      else parts.push(power(ch.k, w.dark, bring(ch.k, w.dark) + ' !'));
    }
    parts.push(...chips(st, old));
    // the synergies that were just made (in the same line)
    const made = [...st.ids].filter(id => !old.ids.has(id));
    if (made.length) {
      const s = el('span', 'gs-synnew'),
        known = made.filter(id => discovered.has(id));
      s.append(...made.map(id => medal(id, discovered.has(id))));
      let t = known.length ? known.map(id => SYNM[id].n).join(', ') + ' !' : '';
      const nk = made.length - known.length;
      if (nk)
        t +=
          (t ? ' + ' : '') +
          (nk > 1 ? nk + ' synergies secrètes' : 'Synergie secrète') +
          (t ? '' : ' : tire !');
      s.append(el('b', '', t));
      parts.push(s);
      card.classList.remove('synflash');
      void card.offsetWidth;
      card.classList.add('synflash');
    }
    sayLine(parts);
  }
  const cxCirc = w => w.circ === 'codex' && codexUnlocked(); // (as renderCircSel)

  /* ----- update (called after the game redraws its reading) ----- */
  function update() {
    build();
    if (!card) return;
    const w = CW(),
      st = stats(w.layers, w.saw, w.dark),
      cur = { ed, dark: !!w.dark, cx: cxCirc(w), layers: w.layers.slice(), saw: w.saw | 0, st };
    card.classList.toggle('dk', !!w.dark);
    card.classList.toggle('cxc', cur.cx);
    const same =
      prev &&
      prev.ed === cur.ed &&
      prev.dark === cur.dark &&
      (prev.layers.join() !== cur.layers.join() || prev.saw !== cur.saw);
    if (same) {
      hoverK = null;
      card.classList.remove('peek');
      const ch = whatChanged(prev, cur);
      setBars(st, prev.st);
      floatNums(st, prev.st);
      say(w, st, prev.st, ch);
      clearTimeout(update.t);
      update.t = setTimeout(() => {
        if (!hoverK && prev) setBars(prev.st, null);
      }, 1500);
    } else {
      setBars(st, null);
      if (!prev || prev.ed !== cur.ed || prev.dark !== cur.dark || prev.cx !== cur.cx)
        say(w, st, null, null);
    }
    prev = cur;
  }
  // opening the book: no animation for whatever changed while it was closed (in game, another level…)
  function reset() {
    openedAt = performance.now();
    prev = null;
    hoverK = null;
  }

  // preview what a drawing would change (mouse hover, or holding it on touch); the ghost is the spell now
  function preview(k) {
    if (!card || !prev) return;
    const w = CW();
    if (!unlocked(k) || cxCirc(w)) return;
    hoverK = k;
    const ls = k === 'saw' ? w.layers : w.layers.concat(k),
      sw = k === 'saw' ? Math.min(3, (w.saw | 0) + 1) : w.saw;
    const st = stats(ls, sw, w.dark);
    setBars(st, prev.st, true);
    card.classList.add('peek');
    sayLine([power(k, w.dark, bring(k, w.dark) + ' !'), ...chips(st, prev.st)], 'peek');
  }
  function unpreview() {
    if (!hoverK) return;
    hoverK = null;
    card.classList.remove('peek');
    setBars(prev.st, null);
    say(CW(), prev.st, null, null);
  }
  // a tap the game refused (too expensive): say it in the card too
  function refused(k) {
    if (!card) return;
    if (hoverK && prev) {
      hoverK = null;
      card.classList.remove('peek');
      setBars(prev.st, null);
    }
    const dk = CW().dark;
    sayLine(
      [power(k, dk, symName(k, dk), 'off'), el('span', 'gs-chip down', '✦ Pas assez de magie !')],
      'no'
    );
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  /* ----- hover / hold preview ----- */
  let hold = null;
  // a tile of the palette (buildPalette): s = its button, k = its drawing
  function tile(s, k) {
    s.addEventListener('pointerenter', e => e.pointerType === 'mouse' && preview(k));
    s.addEventListener('pointerleave', e => e.pointerType === 'mouse' && unpreview());
    s.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      if (hold) clearTimeout(hold.t);
      const H = { s, on: false };
      H.t = setTimeout(() => {
        H.on = true;
        s.classList.add('gs-hold');
        preview(k);
      }, 380);
      hold = H;
    });
    const up = () => {
      if (!hold || hold.s !== s) return;
      clearTimeout(hold.t);
      s.classList.remove('gs-hold');
      if (hold.on) setTimeout(unpreview, 1400);
      else hold = null;
    };
    s.addEventListener('pointerup', up);
    s.addEventListener('pointercancel', () => {
      up();
      hold = null;
    });
    s.addEventListener('contextmenu', e => hold && hold.s === s && e.preventDefault());
  }
  // capture: a hold is a preview, not an add; and a refused add is said in the card
  document.addEventListener(
    'click',
    e => {
      const s = e.target && e.target.closest && e.target.closest('#palette .sym');
      if (!s) return;
      if (hold && hold.s === s && hold.on) {
        hold = null;
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      hold = null;
      if (s.classList.contains('too') && !s.classList.contains('lock')) {
        const k = s.dataset.k;
        setTimeout(() => refused(k), 0);
      }
    },
    true
  );

  /* ----- left page: the synergies the circle WILL make, on the circle and on the list under it ----- */
  // every pair of the circle that makes a synergy, found or not: i = index in the layers (-1 = the saw outside)
  function pairsOf(ls, sw) {
    const seq = sw ? ['saw', ...ls] : ls,
      out = [];
    for (let i = 0; i < seq.length - 1; i++)
      // (a pair repeated in the circle makes its synergy once: one link, one count)
      for (const q of SYN)
        if (!q.any && q.a === seq[i] && q.b === seq[i + 1] && !out.some(o => o.id === q.id))
          out.push({ i: sw ? i - 1 : i, j: sw ? i : i + 1, id: q.id });
    // Poisson-scie (compile): the saw outside + a fish anywhere inside → from the saw ring to the first fish
    const f = ls.indexOf('fish');
    if (sw && f >= 0) out.push({ i: -1, j: f, id: 'sawfish' });
    return out;
  }
  const medImg = id => {
    const im = document.querySelectorAll('#synbook .entry > img.synv')[
      SYN.findIndex(q => q.id === id)
    ];
    return im && im.src ? im : null;
  };
  // A link shown as « ? » whose synergy is now discovered plays the discovery: LINKQ = the ids seen as « ? »,
  // DISC = id → when its effect starts (the list can be rebuilt meanwhile: the effect goes on where it was)
  const LINKQ = new Set(),
    DISC = new Map(),
    DISC_MS = 2800;
  let openedAt = -1e9;
  function discover(id, m) {
    const now = performance.now();
    if (LINKQ.delete(id)) {
      const look = () => {
          const x = [...document.querySelectorAll('#layers .g2-found')].find(
            q => q.dataset.id === id
          );
          if (x) seeLink(x);
        },
        // plays when the book is really open (openAnim is null at the end of its opening), however slow the device
        go = () => {
          if (!bookOpen) return DISC.delete(id);
          if (openAnim) {
            DISC.set(id, performance.now() + 700);
            layerLinks();
            return setTimeout(go, 200);
          }
          look();
          const left = DISC.get(id) - performance.now();
          setTimeout(look, Math.max(0, left));
          setTimeout(() => bookOpen && sfx('synnew'), Math.max(0, left + 600));
          setTimeout(
            () => {
              DISC.delete(id);
              layerLinks();
            },
            Math.max(0, left + DISC_MS)
          );
        };
      DISC.set(id, Math.max(now, openedAt + 1300)); // the book opens first
      setTimeout(go, Math.max(0, openedAt + 800 - now));
    }
    const t0 = DISC.get(id);
    if (t0 == null || reduceMo.matches) return;
    m.classList.add('g2-found');
    m.dataset.id = id;
    m.style.setProperty('--d', Math.round(t0 - now) + 'ms');
    m.append(el('i', 'g2-old', '?'), el('i', 'g2-flash'), el('i', 'g2-ring'));
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU + 0.3 * Math.sin(k * 5),
        r = 34 + 20 * Math.abs(Math.sin(k * 1.7)),
        h = el('i', 'g2-sh');
      h.style.cssText =
        '--x:' +
        Math.round(Math.cos(a) * r) +
        'px;--y:' +
        Math.round(Math.sin(a) * r * 0.8) +
        'px;--r:' +
        (k % 2 ? 260 : -300) +
        'deg;background:' +
        ['#62c8ff', '#ff6fae', '#f6c453', '#62f0dd', '#b98cff'][k % 5];
      m.append(h);
    }
  }
  // bring a link into view (the left page and, on phones, the list scroll)
  function seeLink(x) {
    for (const box of [$('#layers'), $('.page.left')]) {
      const a = x.getBoundingClientRect(),
        b = box.getBoundingClientRect();
      if (a.top < b.top + 30 || a.bottom > b.bottom - 30)
        box.scrollBy({ top: (a.top + a.bottom - b.top - b.bottom) / 2, behavior: 'auto' });
    }
  }

  // on the list under the circle (« 1 Bulle », « 2 Poisson »…): a gold thread from a drawing to the next one of
  // its pair, with the medallion (found) or « ? » (secret) on it
  function layerLinks() {
    const ol = $('#layers');
    if (!ol) return;
    ol.querySelectorAll('.g2-links,.g2-med').forEach(x => x.remove());
    const w = CW(),
      lis = [...ol.children].filter(x => x.tagName === 'LI'),
      off = w.saw ? 1 : 0,
      pr = pairsOf(w.layers, w.saw);
    ol.classList.toggle('g2-has', !!pr.length);
    if (!pr.length || !ol.offsetWidth) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'g2-links');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.width = ol.scrollWidth + 'px';
    svg.style.height = ol.scrollHeight + 'px';
    let d = '';
    const meds = [];
    for (const q of pr) {
      const A = lis[q.i + off],
        B = lis[q.j + off];
      if (!A || !B) continue;
      const ax = A.offsetLeft,
        ay = A.offsetTop,
        bx = B.offsetLeft,
        by = B.offsetTop;
      let mx, my;
      if (q.j - q.i > 1 && by > ay + A.offsetHeight * 1.7) {
        // rows in between: down their left edge, the mark in the gap just above the second drawing
        mx = bx + B.offsetWidth * 0.5 + 34;
        my = by - 7;
        d +=
          'M' +
          (ax + 3) +
          ' ' +
          (ay + A.offsetHeight - 4) +
          'L' +
          (ax + 3) +
          ' ' +
          my +
          'L' +
          mx +
          ' ' +
          my;
      } else if (Math.abs(ay - by) < 4) {
        const x1 = ax + A.offsetWidth,
          y1 = ay + A.offsetHeight / 2;
        d += 'M' + (x1 - 6) + ' ' + y1 + 'L' + (bx + 6) + ' ' + y1;
        mx = (x1 + bx) / 2;
        my = y1;
      } else {
        const x1 = ax + A.offsetWidth * 0.5,
          y1 = ay + A.offsetHeight,
          x2 = bx + B.offsetWidth * 0.5,
          y2 = by;
        d +=
          'M' +
          x1 +
          ' ' +
          (y1 - 4) +
          'C' +
          x1 +
          ' ' +
          (y1 + 12) +
          ' ' +
          x2 +
          ' ' +
          (y2 - 12) +
          ' ' +
          x2 +
          ' ' +
          (y2 + 4);
        mx = (x1 + x2) / 2;
        my = (y1 + y2) / 2;
      }
      const on = discovered.has(q.id),
        m = el('span', 'g2-med' + (on ? '' : ' q'));
      const im = on && medImg(q.id);
      if (im) {
        const i2 = el('img');
        i2.src = im.src;
        i2.alt = '';
        m.append(i2);
      } else m.textContent = on ? '✦' : '?';
      m.title = on ? 'Synergie : ' + SYNM[q.id].n : 'Synergie secrète : tire pour la découvrir !';
      m.style.left = mx + 'px';
      m.style.top = my + 'px';
      if (on) discover(q.id, m);
      else LINKQ.add(q.id);
      meds.push(m);
    }
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.append(path);
    ol.append(svg, ...meds);
  }

  /* ----- style B decorations: the drawing colour (--c) and the cost diamonds (1-3) ----- */
  // the glow of an icon, drawn once in its canvas (a CSS filter on 40 icons was redone at every frame)
  function glowIcon(cv, col) {
    if (!cv || cv.dataset.glow) return;
    cv.dataset.glow = 1;
    const k = cv.width / 40,
      tmp = document.createElement('canvas'),
      c = cv.getContext('2d');
    tmp.width = cv.width;
    tmp.height = cv.height;
    tmp.getContext('2d').drawImage(cv, 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    const m = cv.width * 0.05; // a little smaller, so the glow is not cut at the edges
    for (const [sc, bl] of [
      [col, 6 * k],
      ['#fff', 2 * k],
    ]) {
      c.shadowColor = sc;
      c.shadowBlur = bl;
      c.drawImage(tmp, m, m, cv.width - 2 * m, cv.height - 2 * m);
    }
    c.restore();
  }
  function deco() {
    const dk = !!CW().dark;
    document.querySelectorAll('#palette .sym').forEach(b => {
      const k = b.dataset.k;
      if (!k) return;
      b.style.setProperty('--c', symCol(k, dk));
      glowIcon(b.querySelector('canvas'), symCol(k, dk));
      const n = clamp(k === 'saw' ? 3 : COST[k] || 1, 1, 3);
      let p = b.querySelector('.gv-pips');
      if (p && +p.dataset.n === n) return;
      if (!p) {
        p = el('span', 'gv-pips');
        p.setAttribute('aria-hidden', 'true');
        b.prepend(p);
      }
      p.dataset.n = n;
      p.textContent = '';
      for (let i = 0; i < n; i++) p.append(el('i'));
    });
    const w = CW(),
      seq = (w.saw ? ['saw'] : []).concat(w.layers);
    [...document.querySelectorAll('#layers > li')].forEach((li, i) => {
      if (!seq[i]) return;
      li.style.setProperty('--c', symCol(seq[i], dk));
      glowIcon(li.querySelector('canvas'), symCol(seq[i], dk));
    });
  }
  // in game: the spell medallion (drawHUD, at W-190, 84, r 68) gets a gold ring with 8 twinkling gems
  const GEMS = [
    '#ff6fae',
    '#62f0dd',
    '#f6c453',
    '#8fd14f',
    '#b98cff',
    '#ff9a4a',
    '#6fb7ff',
    '#ffe28a',
  ];
  // the ring: r = its radius, s = its scale (1 in the HUD); part: 'glow' draws only the light of the gems (grimoire)
  function ring(c, x, y, r, s, t, part) {
    c.save();
    if (part !== 'glow') {
      c.lineWidth = 5 * s;
      c.strokeStyle = '#5a2e08';
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.stroke();
      const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
      g.addColorStop(0, '#fff0b8');
      g.addColorStop(0.35, '#d9a640');
      g.addColorStop(0.6, '#8a5a14');
      g.addColorStop(1, '#f0c860');
      c.strokeStyle = g;
      c.lineWidth = 3 * s;
      c.stroke();
      c.lineWidth = s;
      c.strokeStyle = 'rgba(255,233,168,.7)';
      c.beginPath();
      c.arc(x, y, r + 4 * s, 0, TAU);
      c.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU - Math.PI / 2,
        tw = 0.6 + 0.4 * Math.sin((t || 0) * 2 + i * 1.7);
      c.save();
      c.translate(x + Math.cos(a) * (r + s), y + Math.sin(a) * (r + s));
      c.rotate(a + Math.PI / 4);
      c.shadowColor = GEMS[i];
      c.shadowBlur = 8 * s * tw;
      c.fillStyle = '#3a2208';
      c.fillRect(-5 * s, -5 * s, 10 * s, 10 * s);
      c.fillStyle = GEMS[i];
      c.fillRect(-3.5 * s, -3.5 * s, 7 * s, 7 * s);
      c.shadowBlur = 0;
      c.fillStyle = 'rgba(255,255,255,' + (part === 'glow' ? 0.75 : 0.5 * tw).toFixed(2) + ')';
      c.fillRect(-3.5 * s, -3.5 * s, 3 * s, 3 * s);
      c.restore();
    }
    c.restore();
  }
  const hudFrame = (c, t) => ring(c, W - 190, 84, 71, 1, t);
  // around the big circle of the grimoire: drawn once per size on two pictures; the second one, the light of the gems,
  // only fades in and out (style sheet), so the ring costs almost nothing while the book is open
  {
    const cb = $('#circlebox'),
      base = el('canvas', 'gv-ring'),
      glow = el('canvas', 'gv-ring gv-glow'),
      M = 0.07; // (margin around the box)
    cb.append(base, glow);
    new ResizeObserver(() => {
      const w = cb.clientWidth,
        d = Math.min(2, window.devicePixelRatio || 1),
        n = Math.round(w * (1 + 2 * M) * d);
      if (!w) return;
      for (const k of [base, glow]) {
        k.width = k.height = n;
        ring(
          k.getContext('2d'),
          n / 2,
          n / 2,
          w * 0.512 * d,
          (w / 142) * 0.62 * d,
          0.4,
          k === glow ? 'glow' : ''
        );
      }
    }).observe(cb);
  }

  /* ----- the reading list: an icon in front of each line ----- */
  function readingIcons() {
    const w = CW(),
      li = [...document.querySelectorAll('#reading ol > li')],
      seq = (w.saw ? ['saw'] : []).concat(w.layers);
    li.forEach((x, i) => {
      if (seq[i]) x.prepend(icon(seq[i], 20, w.dark));
      x.classList.add('gsi');
    });
  }

  return { update, reset, tile, readingIcons, layerLinks, deco, hudFrame };
})();
