/* Scribble Wizards — tutorial.js
   5.0.1: the playable tutorial of the first fight (targets, falling balls, heat, grimoire, first wave). */
/* ---------- tutorial ---------- */
// The playable tutorial (5.0.1); it replaces the old pages of text. It starts in the first fight of the adventure:
//   shoot at a target → the balls fall, aim above what is far → the wand heats up → a tour of the grimoire (magic,
//   drawings, circle, « Ton sort », synergies, « Mes sorts », wardrobe) → the pause menu → the first wave
// then, back on the map after the first win, a short tour of the map. Options → « Rejouer le tuto » plays it all again.
//   begin()   startLevel, first level, until it was finished or skipped (cm_tut2: the fight, cm_tutm: the map)
//   step()    update(): the targets; the rest runs on a small timer, because the game is paused in the grimoire
//   draw()    after the HUD: the targets, the curve of the ball, the star to aim at
const TUT = (function () {
  const T = { on: false, again: false },
    box = $('#tutc'),
    say = $('#tutsay'),
    ic = $('#tutic'),
    bar = $('#tutbar'),
    nxt = $('#tutnext'),
    hl = $('#tuthl'),
    arrow = $('#tutarr');
  const A = [600, 470, 46],
    B = [1010, 560, 50],
    C = [1290, 500, 54]; // the targets: x, y, radius
  const V = (gp, ph, pc) => (GPAD.on ? gp : bgDevice() === 'phone' ? ph : pc);
  const star = () =>
    V('Oriente ton bras vers', 'Touche', 'Clique sur') +
    ' l’étoile ⭐' +
    (GPAD.on ? ' et tire' : '');
  let st = '',
    t = 0,
    tim = 0,
    miss = 0,
    pops = [],
    hot = false,
    last = 0,
    n0 = 0,
    tour = '',
    idle = 0,
    html = '';
  // el: what the light shows; next: a « Suivant » button (nothing to do, just look); ok(): done, the next step comes by itself
  const S = {
    shoot: {
      ic: '🎯',
      q: A,
      tx: () =>
        V(
          'Oriente ton bras vers la cible avec le <b>stick gauche</b>, puis appuie sur la gâchette <b>RT</b>',
          '<b>Touche la cible</b>',
          'Vise la cible avec la souris et <b>clique</b>'
        ) + ' pour lancer ton sort !',
    },
    fall: {
      ic: '🌙',
      q: B,
      tx: () =>
        'Ta boule est lourde : <b>elle retombe</b> en volant ! Vise <b>un peu plus haut</b> que la cible. ' +
        star() +
        '.',
    },
    far: {
      ic: '🚀',
      q: C,
      tx: () =>
        miss >= 3
          ? 'Encore <b>plus haut</b> ! ' + star() + ', bien au-dessus de la cible.'
          : 'À toi ! <b>Plus c’est loin, plus il faut viser haut.</b> Touche la dernière cible.',
    },
    heat: {
      ic: '🔥',
      tx: () =>
        hot
          ? '<b>Stop, relâche !</b> Laisse-la refroidir : si la jauge est pleine, ta baguette explose. <b>POUF !</b>'
          : V('Garde <b>RT</b> appuyée', 'Garde le doigt appuyé', 'Garde le bouton appuyé') +
            ' pour tirer sans arrêt. Regarde la <b>jauge</b> au-dessus de toi : ta baguette <b>chauffe</b> !',
    },
    book: {
      ic: '📖',
      el: '#bookbtn',
      tx: () =>
        'Maintenant, change ton sort ! Ouvre ton <b>grimoire</b>' +
        V(' (<b>Ⓨ</b>)', '', ' (touche <b>G</b>)') +
        '.',
      ok: () => bookOpen,
    },
    mana: {
      ic: '💧',
      b: 1,
      el: '#mana',
      next: 1,
      tx: () =>
        'Voici ta <b>magie</b>. Chaque dessin en coûte : compte ses <b>losanges</b> ◆. Quand la barre est pleine, tu ne peux plus rien ajouter ! Les nouvelles <b>baguettes</b> t’en donnent plus.',
    },
    pick: {
      ic: '✏️',
      b: 1,
      el: '#palette',
      next: 1,
      tx: () =>
        'Ce sont <b>les dessins des cousins</b>. ' +
        V('Choisis-en', 'Touches-en', 'Clique sur') +
        ' <b>un</b> pour l’ajouter à ton sort : le feu brûle, la glace gèle… Tu en gagneras d’autres dans les niveaux !',
      ok: () => count() > n0,
    },
    circle: {
      ic: '⭕',
      b: 1,
      el: '#layers',
      next: 1,
      tx: () =>
        'Ton dessin est dans le <b>cercle magique</b> ! Les flèches <b>↑ ↓</b> changent l’ordre, <b>✕</b> le retire.',
    },
    spell: {
      ic: '✨',
      b: 1,
      el: '.gs-card',
      next: 1,
      tx: () =>
        'Ici, tu vois <b>ton sort</b> et sa force : l’attaque, la vitesse, la taille. En <b class="g">vert</b>, il devient plus fort. En <b class="r">rouge</b>, moins fort.',
    },
    syn: {
      ic: '🔗',
      b: 1,
      el: '.ptab[data-p=syn]',
      next: 1,
      tx: () =>
        'Deux dessins posés <b>l’un après l’autre</b> peuvent faire une <b>synergie secrète</b> : un <b>?</b> apparaît entre eux. Lance le sort pour la découvrir ! Elles sont toutes rangées ici.',
    },
    mine: {
      ic: '⭐',
      b: 1,
      el: '.ptab[data-p=grim]',
      next: 1,
      tx: () =>
        'Tu adores ton sort ? Donne-lui un nom et garde-le dans <b>Mes sorts</b>, pour le reprendre quand tu veux.',
    },
    wear: {
      ic: '🧙',
      b: 1,
      el: '#wr-entry',
      next: 1,
      tx: () =>
        'Avec <b>Habiller</b>, tu changes le nom de ton sorcier, sa <b>robe</b>, sa <b>baguette</b> et son <b>pouvoir</b>.',
    },
    shut: {
      ic: '✅',
      b: 1,
      el: '#closeb',
      tx: () =>
        'C’est prêt ! Ferme le livre' +
        V(' avec <b>Ⓑ</b>', ' avec <b>✕</b>', ' avec <b>✕</b>') +
        ' pour essayer ton sort.',
      ok: () => !bookOpen,
    },
    pause: {
      ic: '⏸️',
      el: '#menubtn',
      next: 1,
      tx: () =>
        'Ce bouton met le jeu en <b>pause</b>. Tu peux recommencer, quitter, ou ouvrir les <b>options</b> : les sons, la qualité, et ta sauvegarde.',
    },
    wave: {
      ic: '▶️',
      el: '#wave',
      tx: () =>
        'Les monstres attendent ici ! ' +
        V('Appuie sur <b>Ⓐ</b>', 'Touche <b>▶</b>', 'Clique sur <b>▶</b>') +
        ' pour lancer la <b>première vague</b>. Pendant une vague, le grimoire reste fermé.',
    },
    fight: {
      ic: '❤️',
      tx: () =>
        'Tu as <b>5 cœurs</b> : arrête les monstres avant qu’ils te touchent, et <b>casse leurs tirs</b> en tirant dessus. Bonne chance !',
    },
    m1: {
      ic: '🗺️',
      next: 1,
      tx: () =>
        'Bravo ! Voici la <b>carte</b>. ' +
        V(
          'Marche avec le <b>stick gauche</b>',
          'Touche un endroit pour y marcher',
          'Marche avec les <b>flèches</b> ou en cliquant'
        ) +
        '. Va sur un rond vert pour jouer : gagner un niveau <b>ouvre le suivant</b>.',
    },
    m2: {
      ic: '⭐',
      el: '#lvstars',
      next: 1,
      tx: () =>
        'Chaque niveau donne jusqu’à <b>3 étoiles</b> : moins tu te fais toucher, plus tu en gagnes. Tu peux rejouer un niveau quand tu veux.',
    },
    m3: {
      ic: '📖',
      el: '#wr-mapbook',
      next: 1,
      tx: () =>
        'Ton <b>grimoire</b> est aussi ici. Après une victoire, viens voir tes <b>nouveaux dessins</b> et prépare ton sort !',
    },
    m4: {
      ic: '🔭',
      el: '#mapview',
      next: 1,
      tx: () =>
        'Ce bouton montre <b>toute la carte</b>. Il y a des jeux bonus et des secrets à trouver… Bonne aventure !',
    },
  };
  const FIGHT = [
      'shoot',
      'fall',
      'far',
      'heat',
      'book',
      'mana',
      'pick',
      'circle',
      'spell',
      'syn',
      'mine',
      'wear',
      'shut',
      'pause',
      'wave',
      'fight',
    ],
    TOUR = ['m1', 'm2', 'm3', 'm4'];
  const count = () => WZ[0].layers.length + WZ[0].saw;
  const seq = () => (tour ? TOUR : FIGHT);
  function go(s) {
    if (s === 'heat' && (GP.petitOn() || G.hard)) s = 'book'; // (no heat there)
    if (s === 'pause' && G.waveActive) s = 'fight';
    st = s;
    t = 0;
    miss = 0;
    hot = false;
    n0 = count();
    html = '';
    const el = S[s].el && document.querySelector(S[s].el);
    if (S[s].b && el) {
      if (S[s].el.startsWith('.ptab') || S[s].el === '.gs-card' || S[s].el === '#palette')
        $('.ptab[data-p=draw]').click();
      if (S[s].el === '#palette')
        document.querySelector('.gs-card').scrollIntoView({ block: 'end' });
      else el.scrollIntoView({ block: 'center' });
    }
    show();
  }
  const after = () => {
    const L = seq(),
      i = L.indexOf(st);
    i < L.length - 1 ? go(L[i + 1]) : stop(true);
  };
  function show() {
    const X = S[st],
      h = X.tx();
    if (h !== html) {
      html = h;
      say.innerHTML = h;
      box.classList.remove('pop');
      void box.offsetWidth;
      box.classList.add('pop');
    }
    ic.textContent = X.ic;
    nxt.hidden = !X.next;
    bar.style.setProperty('--p', (100 * (seq().indexOf(st) + 1)) / seq().length + '%');
  }
  function run() {
    T.on = true;
    document.body.classList.add('tuton');
    st = html = '';
    t = 0;
    pops = [];
    last = performance.now();
    clearInterval(tim);
    tim = setInterval(tick, 100);
  }
  function begin() {
    if (!T.again && (store.get('sw_tut2', 0) || G.hard || (ADV.stars || {}).l1)) return;
    tour = '';
    G.tipT = 0;
    run();
  }
  function replay() {
    T.again = true;
    store.set('sw_tut2', 0);
    store.set('sw_tutm', 0);
    hideMenu();
    startLevel(0);
  }
  function stop(done) {
    if (!T.on) return;
    T.on = false;
    document.body.classList.remove('tuton');
    clearInterval(tim);
    box.hidden = hl.hidden = arrow.hidden = true;
    st = '';
    if (done) store.set(tour ? 'sw_tutm' : 'sw_tut2', 1);
    if (!tour) T.again = false;
    tour = '';
  }
  function tick() {
    const now = performance.now(),
      dt = Math.min(0.3, (now - last) / 1000);
    last = now;
    if (tour) {
      if (menuEl.hidden || scrCur !== 'levels') {
        stop(false);
        return;
      }
    } else if (G.sub !== 'adv' || !G.level || G.level.i !== 0 || G.over) {
      stop(false);
      return;
    } // (left the level: it comes back next time)
    const away = tour ? bookOpen : !menuEl.hidden || document.body.classList.contains('wr-open'); // the pause menu, the wardrobe
    if (!away) t += dt;
    if (!st) {
      if (t > (tour ? 0.5 : 2.4)) go(tour ? 'm1' : 'shoot');
      return;
    }
    if (!tour) {
      G.tipT = 0; // (one message at a time)
      if (G.waveActive && st !== 'fight') go('fight'); // (the wave was started early)
      const w = WZ[0],
        h = w.heat || 0;
      if (st === 'heat') {
        if (!hot && (h >= 60 || w.broke > 0)) hot = true;
        if (hot && h < 25 && !(w.broke > 0)) after();
      } else if (bookOpen && FIGHT.indexOf(st) < 4)
        go('mana'); // (the book was opened early)
      else if (S[st].b && !bookOpen)
        go('pause'); // (and closed early)
      else if (S[st].ok && S[st].ok()) after();
      else if (st === 'fight') {
        if (t < 0.3) {
          G.booms = 0;
          store.set('sw_tut2', 1);
        }
        if (t > 9) {
          stop(true);
          return;
        }
      } // (a wand blown up while learning does not count)
    }
    box.hidden = away || (S[st].b && !bookOpen);
    show();
    light(box.hidden);
  }
  // the light on what the text talks about, and the card on the other side of the screen
  function light(off) {
    const el = !off && S[st].el && document.querySelector(S[st].el),
      r = el && el.getBoundingClientRect(),
      on = !!(r && r.width > 4 && r.bottom > 0 && r.top < innerHeight);
    hl.hidden = !on;
    arrow.hidden = !on || !!S[st].b;
    let low = false;
    if (on) {
      const x = Math.max(4, r.left - 6),
        y = Math.max(4, r.top - 6),
        x2 = Math.min(innerWidth - 4, r.right + 6),
        y2 = Math.min(innerHeight - 4, r.bottom + 6);
      hl.style.cssText = `left:${x}px;top:${y}px;width:${x2 - x}px;height:${y2 - y}px`;
      low = (y + y2) / 2 < innerHeight / 2;
      const left = r.left > innerWidth - r.right; // the finger, on the side where there is room
      arrow.textContent = left ? '👉' : '👈';
      arrow.style.left = (left ? x - 46 : x2 + 6) + 'px';
      arrow.style.top = (y + y2) / 2 - 20 + 'px';
    }
    box.classList.toggle('side', st === 'pick'); // (on the left page, away from the drawings)
    box.classList.toggle('low', !!S[st].b || tour ? low : false);
  }
  // back on the map after the first win: once the celebrations are over
  setInterval(() => {
    const ready =
      !T.on &&
      !store.get('sw_tutm', 0) &&
      store.get('sw_tut2', 0) &&
      !menuEl.hidden &&
      scrCur === 'levels' &&
      !bookOpen &&
      (ADV.stars || {}).l1 &&
      MAP.wiz &&
      !MAP.bnr &&
      !MAP.suck &&
      !MAP.ascend &&
      !MAP.exit &&
      !BG_.on &&
      !INTRO.on &&
      !MAP.wiz.moving &&
      !document.querySelector('#relic:not([hidden])');
    idle = ready ? idle + 1 : 0;
    if (idle >= 5) {
      idle = 0;
      tour = 'map';
      run();
    }
  }, 500);
  // where to aim so that the ball of the present spell falls on the target (a point straight above it)
  function aimFor(q) {
    const { sx, sy } = aimInfo(WZ[0]),
      k = compW(WZ[0]),
      v = projSpeed(k),
      g = projGrav(k),
      dx = q[0] - sx,
      dy = q[1] - sy;
    let a = Math.atan2(dy, dx);
    for (let i = 0; i < 24; i++) {
      // (the wand's tip is 58 px in front of him)
      const x = dx - Math.cos(a) * 58,
        tm = x / (v * Math.cos(a)),
        y = Math.sin(a) * 58 + v * Math.sin(a) * tm + (g * tm * tm) / 2;
      a = clamp(a - clamp((y - dy) / Math.max(200, dx), -0.2, 0.2), -1.25, 0.6);
    }
    return { sx, sy, a, v, g, x: q[0], y: Math.max(40, sy + Math.tan(a) * dx) };
  }
  function step() {
    const q = T.on && st && S[st].q;
    pops = pops.filter(p => G.time - p.t < 0.6);
    if (!q) return;
    for (const p of G.projs) {
      if (p.owner && p.owner !== WZ[0]) continue;
      if (Math.hypot(p.x - q[0], p.y - q[1]) < q[2] + p.r) {
        pops.push({ q, t: G.time });
        burst(q[0], q[1], '#ffd76e', 26, 340, 'star', 7);
        sfx('win');
        sfx('lvl');
        p.dead = true;
        txt(
          q[0],
          q[1] - 90,
          st === 'shoot' ? 'Bravo !' : st === 'fall' ? 'En plein dans le mille !' : 'Super tir !',
          '#ffe07a',
          44
        );
        after();
        return;
      }
      if (!p.tutM && (p.x > q[0] + q[2] + 30 || p.y > GROUND - 30)) {
        p.tutM = 1;
        miss++;
      }
    }
  }
  function bull(q, k, a) {
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(q[0], q[1]);
    ctx.scale(k, k);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#2a1405';
    ['#e8485a', '#fff4dc', '#e8485a', '#ffd76e'].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(0, 0, q[2] * (1 - i * 0.25), 0, TAU);
      ctx.fillStyle = c;
      ctx.fill();
      if (!i) ctx.stroke();
    });
    ctx.restore();
  }
  function draw() {
    if (!T.on || tour) return;
    const q = st && S[st].q;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (const p of pops) {
      const f = (G.time - p.t) / 0.6;
      bull(p.q, 1 + f * 0.8, 1 - f);
    }
    if (q) {
      const tm = G.time;
      bull(q, 1 + 0.05 * Math.sin(tm * 5), 1);
      if (st === 'fall' || (st === 'far' && miss >= 3)) {
        const m = aimFor(q);
        ctx.lineCap = 'round';
        ctx.lineWidth = 5;
        ctx.setLineDash([2, 15]);
        ctx.strokeStyle = 'rgba(255,255,255,.35)';
        ctx.beginPath();
        ctx.moveTo(m.sx, m.sy);
        ctx.lineTo(m.x, m.y);
        ctx.stroke(); // where we aim
        ctx.strokeStyle = '#ffe07a';
        ctx.lineDashOffset = -tm * 50;
        ctx.lineWidth = 7;
        ctx.beginPath(); // where the ball goes
        const x0 = m.sx + Math.cos(m.a) * 58,
          y0 = m.sy + Math.sin(m.a) * 58,
          te = (q[0] - x0) / (m.v * Math.cos(m.a));
        for (let i = 0; i <= 30; i++) {
          const s = (te * i) / 30;
          ctx.lineTo(
            x0 + m.v * Math.cos(m.a) * s,
            y0 + m.v * Math.sin(m.a) * s + (m.g * s * s) / 2
          );
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = 'rgba(255,224,122,.8)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(q[0], m.y + 34);
        ctx.lineTo(q[0], q[1] - q[2] - 8);
        ctx.stroke(); // it falls
        ctx.translate(m.x, m.y);
        ctx.rotate(0.12 * Math.sin(tm * 4));
        const k = 1 + 0.14 * Math.sin(tm * 6);
        starPath(ctx, 30 * k, 13 * k, 5);
        ctx.fillStyle = '#ffe07a';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#2a1405';
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  for (const b of [$('#tutskip'), nxt]) b.addEventListener('pointerdown', e => e.stopPropagation());
  nxt.addEventListener('click', e => {
    e.stopPropagation();
    sfx('page');
    if (T.on && st) after();
  });
  $('#tutskip').addEventListener('click', e => {
    e.stopPropagation();
    sfx('click');
    if (!tour) G.booms = 0;
    stop(true);
  });
  return Object.assign(T, { begin, replay, stop, step, draw });
})();
