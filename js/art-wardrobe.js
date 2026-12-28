/* Scribble Wizards — art-wardrobe.js
   5.0.0: « Mon magicien »: the grimoire on the map, the magic wardrobe (robes, wands, powers) and the grimoire on phones. */
/* ---------- art: wardrobe ---------- */
// « Mon magicien »: the grimoire on the map, the magic wardrobe and the grimoire on phones.
//   1. a « Grimoire » button on the map (key G): the book opens over the map with the adventure's magic; the map's
//      keys and drawing pause while it is open;
//   2. in the grimoire one « Mon magicien » card replaces the name, the dark-mage button, the robe dots and the wand row
//      (they stay in the page, hidden: the wardrobe clicks them, so the game's own logic does the work);
//   3. the wardrobe (two wooden doors): a magic mirror with the real wizard (drawWizard0) that twirls into what you
//      pick, tabs Robes / Baguettes / Pouvoirs, locked items as dark silhouettes saying how to win them, « Nouveau ! »
//      for what was won since the last look (wands: ADV.amSeen.w; robes and powers: ADV.wrSeen);
//   4. a compact grimoire on phones, and help messages in a bubble that stays on screen.
// openBook, closeBook, renderWizard, renderLevels and mapDraw are wrapped.
(function () {
  'use strict';
  const TAU2 = Math.PI * 2;
  const Q = s => document.querySelector(s);
  const QA = s => [...document.querySelectorAll(s)];
  const now = () => performance.now();
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const R = (a, b) => a + Math.random() * (b - a);
  const eOut = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3));
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  const save = () => {
    try {
      store.set('sw_adv', ADV);
    } catch (e) {}
  };
  const isOpenBook = () => {
    try {
      return !!bookOpen;
    } catch (e) {
      return false;
    }
  };
  const mapShown = () => {
    const s = Q('#scr-levels'),
      m = Q('#menu');
    return !!(s && m && !s.hidden && !m.hidden);
  };

  // ---- sounds: the game's own synths on the sound-effects bus (as anim_more / mapSfx) ----
  function au(fn) {
    if (typeof OPT === 'undefined' || OPT.sfx <= 0 || OPT.mute) return;
    try {
      ensureAudio();
      if (!AC) return;
      const t = AC.currentTime + 0.01,
        P = { out: AU.sw };
      fn(t, {
        bell: (m, t2, d, v) => auSyn('bell', m, t2, d, v, P),
        harp: (m, t2, d, v) => auNote('harp', m, t2, d, v, P),
        pluck: (m, t2, d, v) => auSyn('pluck', m, t2, d, v, P),
        nz: (t2, d, ty, f0, f1, v, o) =>
          auNz(t2, d, ty, f0, f1, v, Object.assign({ out: AU.sw }, o)),
        thump: (t2, f0, f1, d, v) => auThump(t2, f0, f1, d, v, P),
      });
    } catch (e) {}
  }
  const S_equip = () =>
    au((t, A) => {
      [79, 83, 86, 91].forEach((m, i) => A.bell(m, t + i * 0.06, 0.5, 0.18));
      A.harp(67, t, 0.8, 0.35);
      A.nz(t, 0.35, 'bandpass', 2400, 6000, 0.05);
    });
  const S_lock = () =>
    au((t, A) => {
      A.thump(t, 180, 90, 0.12, 0.35);
      A.pluck(50, t + 0.05, 0.2, 0.25);
      A.pluck(47, t + 0.15, 0.25, 0.22);
    });
  const S_tab = () => au((t, A) => A.pluck(72, t, 0.15, 0.2));
  const S_hop = () =>
    au((t, A) => {
      A.harp(76, t, 0.4, 0.3);
      A.harp(83, t + 0.08, 0.5, 0.3);
    });
  const S_new = i =>
    au((t, A) => {
      A.bell(84 + ((i * 3) % 14), t, 0.6, 0.2);
      A.harp(72 + ((i * 3) % 14), t, 0.7, 0.35);
    });
  const S_door = () =>
    au((t, A) => {
      A.nz(t, 0.45, 'bandpass', 500, 260, 0.12);
      A.thump(t + 0.32, 120, 60, 0.15, 0.3);
      A.bell(88, t + 0.35, 0.6, 0.12);
    });

  /* =====================================================================================================
   * the things you can wear
   * ===================================================================================================== */
  const COLN = {
    '#6b4cff': 'Robe violette',
    '#e0457b': 'Robe framboise',
    '#2bb673': 'Robe vert sapin',
    '#f08a24': 'Robe citrouille',
    '#2a9df4': 'Robe bleu lagon',
    '#8d5b3a': 'Robe chocolat',
  };
  const robeList = () => (typeof ROBES !== 'undefined' ? ROBES : Object.keys(COLN));
  const owned = () => ADV.robes || {};
  const curSkin = w =>
    w.skin && SKINS[w.skin] && !SKINS[w.skin].egg && owned()[w.skin] ? w.skin : null;
  const wandName = w => (w.dark ? 'Bâton noir' : (WANDM[w.wand] || WANDM.bois).n);
  const worldName = B => {
    try {
      return WORLDS[B.w].n.replace(' (stage bonus)', '').replace(' (secret)', '');
    } catch (e) {
      return '';
    }
  };
  function lookName(w) {
    if (w.dark)
      return (dSkin(w) ? DSKINS[dSkin(w)].n : 'Robe noire à cornes') + ' · ' + wandName(w);
    const eg = eggSkin(w),
      sk = curSkin(w),
      robe = eg ? SKINS[eg].n : sk ? SKINS[sk].n : COLN[w.robe] || 'Robe magique';
    return robe + ' · ' + wandName(w);
  }
  function clickGame(sel) {
    const b = Q(sel);
    if (b) b.click();
  }
  function clickWand(i) {
    try {
      renderWands();
    } catch (e) {}
    const b = QA('#wandsel .wandb')[i];
    if (b) b.click();
  }
  // every item: {id, cat, n, own, on, lock (how to win it), d (description), equip(), look (for the thumbnail)}
  function items(cat) {
    const w = CW(),
      out = [];
    if (cat === 'robes' && w.dark) {
      // the Mage noir's own wardrobe: his horned robe in every colour, then his costumes (dark-robes.js)
      for (const c of robeList())
        out.push({
          id: 'c:' + c,
          cat,
          n: 'Cornes ' + (COLN[c] || 'colorées').replace('Robe ', ''),
          own: true,
          on: !dSkin(w) && w.robe === c,
          d: 'Sa robe noire à capuche, avec des cornes de cette couleur.',
          look: { robe: c, dskin: null, dark: true },
          equip: () => clickGame(`#robes .robe:not(.skin)[data-c="${c}"]`),
        });
      for (const k in DSKINS) {
        if (DSKINS[k].egg) continue; // (secret: never in the list)
        const S = DSKINS[k],
          B = S.of && BONUS.find(x => x.skin === S.of);
        out.push({
          id: 'd:' + k,
          cat,
          n: S.n,
          own: dskOwned(k),
          on: dSkin(w) === k,
          lock: B
            ? 'Gagne la ' +
              SKINS[S.of].n +
              ' au défi bonus « ' +
              B.n +
              ' » : ce costume vient avec.'
            : '',
          lockS: B ? 'Défi bonus' : '',
          d: B
            ? 'La version noire de la ' + SKINS[S.of].n + ', gagnée au défi « ' + B.n + ' ».'
            : 'Un costume rien que pour le mage noir.',
          look: { dskin: k, dark: true },
          equip: () => {
            w.dskin = k;
            saveW(w);
            sfx('evil');
            renderWizard();
          },
        });
      }
    } else if (cat === 'robes') {
      for (const c of robeList())
        out.push({
          id: 'c:' + c,
          cat,
          n: COLN[c] || 'Robe colorée',
          own: true,
          on: !curSkin(w) && w.robe === c,
          d: 'Une robe toute douce, pour tous les jours.',
          look: { robe: c, skin: null, dark: false },
          equip: () => clickGame(`#robes .robe:not(.skin)[data-c="${c}"]`),
        });
      for (const k in SKINS) {
        const S = SKINS[k];
        if (S.egg) continue; // (the cousins' secret pyjamas never show in the lists)
        const B = BONUS.find(x => x.skin === k);
        out.push({
          id: 'r:' + k,
          cat,
          n: S.n,
          own: !!owned()[k],
          on: !!owned()[k] && w.skin === k,
          lock: B
            ? 'Gagne-la au défi bonus « ' +
              B.n +
              ' »' +
              (worldName(B)
                ? ', dans ' + worldName(B).replace(/^(Le|La|Les) /, m => m.toLowerCase())
                : '') +
              '.'
            : 'Une robe à gagner.',
          lockS: B ? 'Défi bonus' : 'À gagner',
          d:
            'Gagnée au défi « ' +
            (B ? B.n : '') +
            ' ». Chaque robe gagnée laisse ta baguette chauffer un peu plus (+' +
            Math.round((heatCap() - 1) * 100) +
            ' % en tout).',
          look: { skin: k, dark: false },
          equip: () => clickGame(`#robes .robe.skin[data-skin="${k}"]`),
        });
      }
    } else if (cat === 'wands') {
      WANDS.forEach((W2, i) => {
        out.push({
          id: 'w:' + W2.id,
          cat,
          n: W2.n,
          own: wandOwned(W2.id),
          on: w.wand === W2.id,
          lock: W2.at
            ? 'Gagne-la en finissant le niveau ' + W2.at.slice(1) + " de l'aventure."
            : '',
          lockS: W2.at ? 'Niveau ' + W2.at.slice(1) : '',
          d:
            W2.d +
            ' (+' +
            W2.mana +
            ' magie)' +
            (w.dark
              ? ' Le mage noir garde son bâton d’os : redeviens mage blanc pour la voir.'
              : ''),
          mana: W2.mana,
          wand: W2.id,
          look: { wand: W2.id },
          equip: () => clickWand(i),
        });
      });
    } else {
      out.push({
        id: 'p:blanc',
        cat,
        n: 'Mage blanc',
        own: true,
        on: !w.dark,
        d: 'Le sorcier de toujours, avec sa baguette et ses sorts qui brillent.',
        look: { dark: false },
        equip: () => {
          if (w.dark) clickGame('#darkbtn');
        },
      });
      out.push({
        id: 'p:noir',
        cat,
        n: 'Mage noir',
        own: darkUnlocked(),
        on: !!w.dark,
        lock: 'Le pouvoir du mage noir se débloque en battant le Dévoreur d’Étoiles.',
        lockS: 'Bats le Dévoreur',
        d: "Le mage noir est un invocateur : ses sorts font sortir de terre une petite armée (squelettes, araignées, loups de givre, diablotins, piranhas, coffre glouton, géant d'os…) qui se bat pour lui. Sa magie fait 25 % de dégâts en moins.",
        look: { dark: true },
        equip: () => {
          if (!w.dark) clickGame('#darkbtn');
        },
      });
      if (w === WZ[0])
        out.push({
          id: 'p:halo',
          cat,
          n: 'Auréole des étoiles',
          own: !!ADV.halo,
          on: !!ADV.halo,
          always: true,
          lock: 'Un trésor caché tout au bout de l’aventure…',
          lockS: 'Un secret…',
          d: 'Le cadeau des étoiles : elle brille toujours au-dessus de ton chapeau.',
          look: { dark: false },
          halo: true,
          equip: () => {},
        });
    }
    return out;
  }

  // ---- what is new (wands: anim_more's ADV.amSeen.w; robes and powers: ADV.wrSeen) ----
  function seen() {
    if (!ADV.amSeen || typeof ADV.amSeen !== 'object') {
      ADV.amSeen = {
        s: SYMS.filter(S => unlocked(S.k)).map(S => S.k),
        w: WANDS.filter(W2 => wandOwned(W2.id)).map(W2 => W2.id),
      };
      save();
    }
    ADV.amSeen.s = ADV.amSeen.s || [];
    ADV.amSeen.w = ADV.amSeen.w || [];
    if (!ADV.wrSeen || typeof ADV.wrSeen !== 'object') {
      // first run of this version: what is already there counts as seen
      ADV.wrSeen = { r: Object.keys(owned()).filter(k => SKINS[k] && !SKINS[k].egg), x: [] };
      if (darkUnlocked()) ADV.wrSeen.x.push('noir');
      if (ADV.halo) ADV.wrSeen.x.push('halo');
      save();
    }
    ADV.wrSeen.r = ADV.wrSeen.r || [];
    ADV.wrSeen.x = ADV.wrSeen.x || [];
    return { w: ADV.amSeen.w, r: ADV.wrSeen.r, x: ADV.wrSeen.x };
  }
  function isNew(it) {
    if (!it.own || it.id.startsWith('c:') || it.id === 'p:blanc') return false;
    const S = seen(),
      [k, v] = it.id.split(':');
    return k === 'w'
      ? v !== 'bois' && !S.w.includes(v)
      : k === 'r'
        ? !S.r.includes(v)
        : !S.x.includes(v);
  }
  function markSeen(it) {
    const S = seen(),
      [k, v] = it.id.split(':'),
      L = k === 'w' ? S.w : k === 'r' ? S.r : S.x;
    if (!L.includes(v)) {
      L.push(v);
      save();
    }
  }
  const CATS = [
    { k: 'robes', n: 'Robes' },
    { k: 'wands', n: 'Baguettes' },
    { k: 'powers', n: 'Pouvoirs' },
  ];
  const newCount = cat => items(cat).filter(isNew).length;
  const anyNew = () => CATS.reduce((a, C) => a + newCount(C.k), 0);

  /* =====================================================================================================
   * drawing the real wizard (drawWizard0) into any canvas
   * ===================================================================================================== */
  // look: fields put over the current wizard (robe, skin, dark, wand, name); force: a locked robe is drawn anyway
  function paintWiz(g, look, t, aim, force, halo) {
    const base = CW(),
      fw = Object.assign({}, base, look || {}, {
        x: 0,
        side: 1,
        aim,
        demoA: aim,
        hurt: 0,
        surp: 0,
        recoil: 0,
        broke: 0,
        heat: 0,
        shield: 0,
        haste: 0,
        ent: null,
      });
    const keepG = { time: G.time, mode: G.mode, sub: G.sub, paused: G.paused, parts: G.parts },
      oldCtx = ctx;
    let added = null;
    const need = fw.dark
      ? fw.dskin && DSKINS[fw.dskin] && DSKINS[fw.dskin].of
      : fw.skin && SKINS[fw.skin] && fw.skin;
    if (force && need && !owned()[need]) {
      ADV.robes = ADV.robes || {};
      ADV.robes[need] = 1;
      added = need;
    }
    if (!g.__wrName) {
      // no name tag over his hat (drawWizard0 writes the wizard's name)
      const P = CanvasRenderingContext2D.prototype;
      g.__wrName = true;
      g.fillText = (str, ...r) => (str === g.__nm ? undefined : P.fillText.call(g, str, ...r));
      g.strokeText = (str, ...r) => (str === g.__nm ? undefined : P.strokeText.call(g, str, ...r));
    }
    g.__nm = fw.name;
    try {
      Object.assign(G, { time: t, mode: 'wardrobe', sub: 'menu', paused: true, parts: [] });
      ctx = g;
      drawWizard0(fw, GROUND);
      if (halo) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(t * 3)})`;
        g.lineWidth = 6;
        g.beginPath();
        g.ellipse(-12 + Math.sin(t * 2) * 2, GROUND - 186 + Math.sin(t * 2) * 3, 26, 7, 0, 0, TAU2);
        g.stroke();
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
    } catch (e) {
      console.warn('wardrobe wizard', e);
    } finally {
      ctx = oldCtx;
      Object.assign(G, keepG);
      if (added) delete ADV.robes[added];
    }
  }
  // the wizard with his feet at (fx, fy) (canvas pixels), k pixels per game unit
  function wizAt(g, fx, fy, k, look, t, aim, force, halo) {
    g.save();
    g.transform(k, 0, 0, k, fx, fy - GROUND * k);
    paintWiz(g, look, t, aim, force, halo);
    g.restore();
  }
  function fitCanvas(cv) {
    const r = cv.getBoundingClientRect(),
      d = Math.min(2, window.devicePixelRatio || 1),
      w = Math.max(10, Math.round(r.width * d)),
      h = Math.max(10, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    return { w, h, d };
  }
  function drawThumb(cv, it) {
    const { w, h } = fitCanvas(cv),
      g = cv.getContext('2d'),
      t = 1.3;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    if (it.cat === 'wands') {
      const px = Math.min(w, h) * 1.05;
      g.save();
      g.translate(w / 2 - px * 0.36, h / 2 + px * 0.36);
      g.rotate(-Math.PI / 4);
      g.scale(px / 72, px / 72);
      try {
        paintWand(g, it.wand, '#c39bff', t, false);
      } catch (e) {}
      g.restore();
    } else {
      const k = Math.min(h / 196, w / 150);
      wizAt(
        g,
        w * 0.42,
        h * 0.95,
        k,
        Object.assign({ name: '' }, it.look),
        t,
        -0.35,
        true,
        it.halo
      );
    }
    if (!it.own) {
      // a dark silhouette
      g.save();
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#1b1030';
      g.globalAlpha = 0.94;
      g.fillRect(0, 0, w, h);
      g.restore();
    }
  }

  /* =====================================================================================================
   * CSS
   * ===================================================================================================== */
  const LOCK_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#2a1206" stroke-width="3.4" stroke-linecap="round"/><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#d9b56a" stroke-width="1.8" stroke-linecap="round"/><rect x="4.5" y="10.5" width="15" height="11" rx="2.6" fill="#f6c453" stroke="#2a1206" stroke-width="1.8"/><circle cx="12" cy="15.4" r="1.7" fill="#2a1206"/><path d="M12 16.5v2.3" stroke="#2a1206" stroke-width="1.6" stroke-linecap="round"/></svg>';
  const TAB_SVG = {
    robes:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 37Q11 26 15 17H25Q29 26 32 37Z" fill="#6b4cff" stroke="#2a1206" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 27h12" stroke="#f6c453" stroke-width="2.6"/><ellipse cx="20" cy="16.5" rx="10" ry="2.6" fill="#4a32b8" stroke="#2a1206" stroke-width="2"/><path d="M13 16Q18 9 15 2Q22 8 27 16Z" fill="#4a32b8" stroke="#2a1206" stroke-width="2" stroke-linejoin="round"/><path d="M19.5 9.5l.9 1.9 2 .2-1.5 1.3.5 2-1.9-1-1.8 1 .4-2-1.5-1.3 2-.2z" fill="#ffe28a"/></svg>',
    wands:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7 34L26 15" stroke="#2a1206" stroke-width="7" stroke-linecap="round"/><path d="M7 34L26 15" stroke="#9a5a2a" stroke-width="3.6" stroke-linecap="round"/><path d="M29 4l2.2 5.2 5.6.5-4.3 3.6 1.3 5.5-4.8-3-4.8 3 1.3-5.5-4.3-3.6 5.6-.5z" fill="#ffe28a" stroke="#2a1206" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    powers:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="13" fill="#2a1a5a" stroke="#2a1206" stroke-width="2.2"/><path d="M20 8c2 7 6 11 13 13-7 2-11 6-13 13-2-7-6-11-13-13 7-2 11-6 13-13z" fill="#c9a6ff" stroke="#2a1206" stroke-width="1.8" stroke-linejoin="round"/><circle cx="20" cy="21" r="3" fill="#fff6c8"/></svg>',
  };

  /* =====================================================================================================
   * the wardrobe window
   * ===================================================================================================== */
  const WR = {
    open: false,
    cat: 'robes',
    t0: now(),
    raf: 0,
    last: 0,
    parts: [],
    flo: null,
    hop: null,
    wave: 0,
    focus: null,
    pops: null,
    doorT: 0,
  };
  const ov = document.createElement('div');
  ov.className = 'wardov';
  ov.id = 'wardov';
  ov.hidden = true;
  ov.innerHTML = `
<div class="wardrobe" id="wardrobe" role="dialog" aria-modal="true" aria-labelledby="wr-title">
  <div class="wr-head"><h2 id="wr-title"><small>L'armoire magique</small>Mon magicien</h2>
    <button class="wr-x" id="wr-x" type="button" aria-label="Fermer l'armoire et revenir au grimoire">✕</button></div>
  <section class="wr-left">
    <div class="wr-name"><label for="wr-name">Son nom :</label><input type="text" id="wr-name" maxlength="14" autocomplete="off" spellcheck="false" /></div>
    <div class="wr-mirror" id="wr-mirror" title="Touche ton magicien !"><canvas id="wr-cv" aria-hidden="true"></canvas>
      <div class="wr-cap" id="wr-cap" aria-live="polite"><b></b><span></span></div></div>
  </section>
  <section class="wr-right">
    <div class="wr-tabs" role="tablist" aria-label="Catégories">${CATS.map(
      C =>
        `<button class="wr-tab" role="tab" type="button" data-cat="${C.k}" aria-selected="false">${TAB_SVG[C.k]}<span>${C.n}</span></button>`
    ).join('')}</div>
    <div class="wr-egg" id="wr-egg" hidden></div>
    <div class="wr-grid" id="wr-grid" role="tabpanel"></div>
    <button class="btn primary wr-done" id="wr-done" type="button">✔ C'est parfait !</button>
  </section>
  <div class="wr-doors" aria-hidden="true"><i class="wr-door l"></i><i class="wr-door r"></i></div>
</div>`;
  document.body.append(ov);
  const box = Q('#wardrobe'),
    cv = Q('#wr-cv'),
    grid = Q('#wr-grid'),
    cap = Q('#wr-cap'),
    nameIn = Q('#wr-name');

  function setCap(title, txt, lock) {
    const b = cap.querySelector('b');
    b.innerHTML = lock ? LOCK_SVG : '';
    b.append(document.createTextNode(title));
    cap.querySelector('span').textContent = txt || '';
    cap.classList.toggle('lock', !!lock);
    cap.classList.remove('pop');
    void cap.offsetWidth;
    cap.classList.add('pop');
  }
  function capCurrent() {
    const w = CW(),
      eg = eggSkin(w);
    if (eg) return setCap(w.name + ' · ' + eggInfo(w).n, 'Un costume secret, rien que pour toi !');
    setCap(wName(w), lookName(w) + (w.dark ? ' · mage noir' : ''));
  }
  const cardOf = id => grid.querySelector(`.wr-card[data-id="${CSS.escape(id)}"]`);

  function tabDots() {
    QA('.wr-tab').forEach(t => {
      let d = t.querySelector('.wr-dot');
      const n = newCount(t.dataset.cat);
      if (n && !d) {
        d = document.createElement('span');
        d.className = 'wr-dot';
        d.setAttribute('aria-label', n + ' nouveau' + (n > 1 ? 'x' : ''));
        t.append(d);
      }
      if (d) {
        if (n) d.textContent = n;
        else d.remove();
      }
    });
  }
  function buildGrid() {
    const w = CW();
    grid.textContent = '';
    QA('.wr-tab').forEach(t => {
      const on = t.dataset.cat === WR.cat;
      t.classList.toggle('on', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    tabDots();
    let sec = null;
    for (const it of items(WR.cat)) {
      const s =
        it.cat === 'robes'
          ? it.id.startsWith('c:')
            ? 'Les couleurs'
            : it.id.startsWith('d:')
              ? 'Les costumes du mage noir'
              : 'Les robes des défis bonus'
          : null;
      if (s && s !== sec) {
        sec = s;
        const h = document.createElement('div');
        h.className = 'wr-sec';
        h.textContent = s;
        grid.append(h);
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'wr-card';
      b.dataset.id = it.id;
      b.innerHTML = `<div class="wr-th"><canvas></canvas></div><span class="wr-on">✔ ${it.cat === 'wands' ? 'En main' : 'Porté'}</span><div class="wr-n"></div><div class="wr-s"></div>`;
      b.querySelector('.wr-n').textContent = it.n;
      grid.append(b);
      b.addEventListener('click', () => pick(it.id, b));
    }
    refreshCards(true);
    const eg = eggSkin(w),
      ee = Q('#wr-egg');
    ee.hidden = !(eg && WR.cat === 'robes');
    if (eg)
      ee.textContent =
        eggInfo(w).ic +
        ' Tant que ton magicien s’appelle ' +
        w.name +
        ', il porte son ' +
        (w.dark ? 'costume' : 'pyjama') +
        ' secret par-dessus sa robe !';
    showWorn();
    newPops();
  }
  // the list opens at the top; if the worn card is not fully in view, its row goes to the top (no row cut in half)
  function showWorn() {
    grid.scrollTop = 0;
    const on = grid.querySelector('.wr-card.on');
    if (!on) return;
    const r = on.getBoundingClientRect(),
      gr = grid.getBoundingClientRect();
    if (r.bottom > gr.bottom - 4) {
      const sec =
        on.previousElementSibling && on.previousElementSibling.classList.contains('wr-sec')
          ? on.previousElementSibling
          : null;
      grid.scrollTop = Math.max(0, (sec ? sec.getBoundingClientRect().top : r.top) - gr.top - 8);
    }
  }
  function refreshCards(redraw) {
    for (const it of items(WR.cat)) {
      const b = cardOf(it.id);
      if (!b) continue;
      b.classList.toggle('on', !!it.on);
      b.classList.toggle('lock', !it.own);
      b.setAttribute('aria-pressed', it.on ? 'true' : 'false');
      b.setAttribute(
        'aria-label',
        it.n +
          (it.own
            ? (it.on ? (it.cat === 'wands' ? ', en main' : ', porté') : '') +
              (it.mana ? ', plus ' + it.mana + ' magie' : '')
            : ', à gagner : ' + it.lock)
      );
      const s = b.querySelector('.wr-s');
      s.textContent = '';
      if (!it.own) s.textContent = it.lockS || 'À gagner';
      else if (it.cat === 'wands') {
        const m = document.createElement('span');
        m.className = 'wr-mana';
        m.textContent = '+' + it.mana + ' magie';
        s.append(m);
      } else if (it.always) s.textContent = 'Toujours portée';
      let pad = b.querySelector('.wr-pad');
      if (!it.own && !pad) {
        pad = document.createElement('span');
        pad.className = 'wr-pad';
        pad.innerHTML = LOCK_SVG;
        b.querySelector('.wr-th').append(pad);
      } else if (it.own && pad) pad.remove();
      if (redraw) drawThumb(b.querySelector('canvas'), it);
    }
  }
  // the things won since the last look pop one after the other (and keep their tag while the wardrobe is open)
  function newPops() {
    const its = items(WR.cat).filter(isNew);
    WR.pops = { list: its.map(it => it.id), i: 0, t: now() + WR.doorT + 280 };
    for (const it of its) {
      const b = cardOf(it.id);
      if (!b) continue;
      b.classList.add('wr-isnew');
      const tg = document.createElement('span');
      tg.className = 'wr-newtag';
      tg.textContent = 'Nouveau !';
      tg.style.opacity = '0';
      b.append(tg);
    }
  }
  function popTick() {
    const P = WR.pops;
    if (!P || P.i >= P.list.length || now() < P.t) return;
    const id = P.list[P.i],
      b = cardOf(id),
      it = items(WR.cat).find(x => x.id === id);
    if (!b || !it) {
      P.i++;
      return;
    }
    const r = b.getBoundingClientRect(),
      gr = grid.getBoundingClientRect();
    const visH = Math.min(r.bottom, gr.bottom) - Math.max(r.top, gr.top);
    if (visH < r.height * 0.6) {
      P.t = now() + 200; // (out of view: it pops when it scrolls into view)
      return;
    }
    P.i++;
    P.t = now() + 280;
    markSeen(it);
    tabDots();
    S_new(P.i);
    const tg = b.querySelector('.wr-newtag');
    if (tg) tg.style.opacity = '1';
    if (!reduced()) {
      b.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.16) rotate(-3deg)', offset: 0.4 },
          { transform: 'scale(.97) rotate(1deg)', offset: 0.75 },
          { transform: 'none' },
        ],
        { duration: 520, easing: 'ease-out' }
      );
      if (tg)
        tg.animate(
          [
            { transform: 'rotate(-8deg) scale(0)' },
            { transform: 'rotate(-8deg) scale(1.3)', offset: 0.6 },
            { transform: 'rotate(-8deg) scale(1)' },
          ],
          {
            duration: 480,
            easing: 'ease-out',
          }
        );
      fxBurst(r.left + r.width / 2, r.top + r.height * 0.4);
    }
    updEntry();
  }
  grid.addEventListener('scroll', () => {
    if (WR.pops) WR.pops.t = Math.min(WR.pops.t, now() + 120);
  });
  // little DOM stars flying out of a point (over any HTML)
  function fxBurst(x, y) {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span'),
        a = (i / n) * TAU2 + R(-0.2, 0.2),
        v = R(50, 90),
        c = ['#ffd76e', '#fff6c8', '#ff9de2', '#8fd8ff'][i % 4];
      s.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:13px;height:13px;margin:-6px;z-index:9001;pointer-events:none;background:${c};
        clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);filter:drop-shadow(0 0 1px #3a1a0a)`;
      document.body.append(s);
      s.animate(
        [
          { transform: 'translate(0,0) scale(.4) rotate(0)', opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 20}px) scale(1) rotate(${R(-180, 180)}deg)`,
            opacity: 0,
          },
        ],
        { duration: R(550, 800), easing: 'cubic-bezier(.2,.7,.4,1)' }
      ).onfinish = () => s.remove();
    }
  }

  const lookOf = w => ({
    robe: w.robe,
    skin: w.skin,
    dskin: w.dskin,
    dark: w.dark,
    wand: w.wand,
    name: w.name,
  });
  function pick(id, b) {
    const it = items(WR.cat).find(x => x.id === id);
    if (!it) return;
    if (!it.own) {
      b.classList.remove('shake');
      void b.offsetWidth;
      b.classList.add('shake');
      S_lock();
      setCap(it.n, it.lock, true);
      return;
    }
    const tg = b.querySelector('.wr-newtag');
    if (tg) {
      markSeen(it);
      tg.remove();
      b.classList.remove('wr-isnew');
    }
    const w = CW(),
      old = lookOf(w);
    if (it.on) {
      // already worn: he shows it off with a hop
      WR.hop = now();
      S_hop();
      setCap(it.n, it.d);
      return;
    }
    it.equip();
    flourish(old, JSON.stringify(old) === JSON.stringify(lookOf(w)));
    S_equip();
    setCap(it.n, it.d);
    refreshCards(WR.cat === 'powers');
    box.classList.toggle('is-dark', !!w.dark);
    updEntry();
    tabDots();
  }
  function flourish(old, same) {
    WR.flo = { t: now(), old: same ? null : old, dur: reduced() ? 450 : 1050, burst: false };
  }

  // ---- the mirror: drawn every frame while the wardrobe is open ----
  function mirrorFrame() {
    const { w, h, d } = fitCanvas(cv),
      g = cv.getContext('2d'),
      T = now(),
      t = (T - WR.t0) / 1000,
      dt = Math.min(0.05, Math.max(0, (T - (WR.last || T)) / 1000)),
      W0 = CW(),
      rm = reduced();
    WR.last = T;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    // centred on his body (not on the box with the wand): robe centre ≈ x -4, hat tip -172 (halo -200), floor circle +26
    const capH = (cap.offsetHeight || 0) * d,
      avail = h - capH - 14 * d,
      top = W0 === WZ[0] && ADV.halo ? 206 : 178,
      span = top + 30,
      k = Math.max(0.2, Math.min((avail * 0.76) / span, w / 236)),
      fx = w / 2 + 4 * k,
      fy = (avail - span * k) / 2 + top * k + avail * 0.05; // (a bit lower: the mirror's arch eats its top)
    const col = W0.dark ? '#9a5aff' : robeCol(W0);
    // twinkles
    for (let i = 0; i < 9; i++) {
      const px = w * ((i * 0.137 + 0.08) % 1),
        py = h * ((i * 0.291 + 0.06) % 0.62),
        a = 0.3 + 0.7 * Math.max(0, Math.sin(t * (1.3 + i * 0.21) + i * 2));
      g.fillStyle = `rgba(255,246,200,${(a * 0.75).toFixed(3)})`;
      star(g, px, py, (2.2 + (i % 3)) * d * (0.6 + a * 0.5));
    }
    // the magic circle on the floor
    g.save();
    g.translate(fx - 4 * k, fy);
    g.scale(1, 0.26);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 130 * k);
    rg.addColorStop(0, hexA(col, 0.6));
    rg.addColorStop(1, hexA(col, 0));
    g.fillStyle = rg;
    g.beginPath();
    g.arc(0, 0, 135 * k, 0, TAU2);
    g.fill();
    g.strokeStyle = 'rgba(246,196,83,.9)';
    g.lineWidth = 3.2 * k;
    g.beginPath();
    g.arc(0, 0, 100 * k, 0, TAU2);
    g.stroke();
    g.lineWidth = 1.8 * k;
    g.setLineDash([10 * k, 8 * k]);
    g.lineDashOffset = -t * 18 * k;
    g.beginPath();
    g.arc(0, 0, 86 * k, 0, TAU2);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = 'rgba(255,226,138,.95)';
    for (let i = 0; i < 8; i++) {
      const a = t * 0.4 + (i / 8) * TAU2;
      g.beginPath();
      g.arc(Math.cos(a) * 100 * k, Math.sin(a) * 100 * k, 3.6 * k, 0, TAU2);
      g.fill();
    }
    g.restore();
    // the wizard: breathing, his wand swaying; a twirl when something is put on; a hop when touched
    let aim = -0.3 + Math.sin(t * 1.25) * 0.08,
      sx = 1,
      sy = 1 + Math.sin(t * 2.2) * 0.012,
      dy = 0,
      look = null,
      alpha = 1,
      tipBurst = false;
    const F = WR.flo;
    if (F) {
      const u = (T - F.t) / F.dur;
      if (u >= 1) WR.flo = null;
      else if (rm) {
        if (F.old && u < 0.5) look = F.old;
        alpha = F.old ? 0.35 + 0.65 * Math.abs(1 - 2 * u) : 1;
        aim = -0.3 - 0.7 * Math.sin(u * Math.PI);
        if (!F.burst && u > 0.5) tipBurst = F.burst = true;
      } else {
        const us = eOut(cl(u / 0.7, 0, 1));
        sx = Math.cos(us * TAU2);
        if (Math.abs(sx) < 0.06) sx = sx < 0 ? -0.06 : 0.06;
        if (F.old && us < 0.25) look = F.old;
        const hu = Math.sin(cl(u / 0.75, 0, 1) * Math.PI);
        dy = -hu * 30 * k;
        sy *= 1 + hu * 0.05;
        aim = -0.3 - 0.95 * Math.sin(cl((u - 0.45) / 0.55, 0, 1) * Math.PI);
        if (!F.burst && u > 0.62) tipBurst = F.burst = true;
      }
    } else if (WR.hop) {
      const u = (T - WR.hop) / 700;
      if (u >= 1) WR.hop = null;
      else if (!rm) {
        dy = -Math.abs(Math.sin(u * Math.PI * 2)) * 18 * k * (1 - u);
        aim = -0.3 - 0.8 * Math.sin(u * Math.PI);
      }
    } else if (!rm && t > WR.wave) {
      // an idle wave of the wand every few seconds
      const u = (t - WR.wave) / 1.1;
      if (u >= 1) WR.wave = t + R(4, 7);
      else {
        aim -= Math.sin(u * Math.PI) * 0.55;
        if (u > 0.4 && u < 0.6 && Math.random() < 0.35) {
          const tx = fx + (12 + Math.cos(aim) * 90) * k,
            ty = fy + (-72 + Math.sin(aim) * 90) * k;
          WR.parts.push({
            x: tx,
            y: ty,
            vx: R(-40, 40) * d,
            vy: R(-70, -20) * d,
            l: 0.8,
            L: 0.8,
            s: R(3, 5) * d,
            c: '#fff6c8',
          });
        }
      }
    }
    if (tipBurst) {
      // sparkles at the wand tip and a ring on the floor
      const tx = fx + (12 + Math.cos(aim) * 90) * k * sx,
        ty = fy + dy + (-72 + Math.sin(aim) * 90) * k;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU2,
          v = R(60, 170) * d;
        WR.parts.push({
          x: tx,
          y: ty,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 30 * d,
          l: R(0.6, 1),
          L: 1,
          s: R(3, 6) * d,
          c: i % 2 ? '#fff6c8' : W0.dark ? '#c9a6ff' : '#ffd76e',
        });
      }
      WR.parts.push({ ring: 1, x: fx - 4 * k, y: fy, l: 0.7, L: 0.7 });
    }
    g.save();
    g.globalAlpha = alpha;
    g.translate(fx - 4 * k, fy);
    g.scale(sx, sy);
    g.translate(-(fx - 4 * k), -fy);
    wizAt(g, fx, fy + dy, k, look || {}, t, aim, false, W0 === WZ[0] && !!ADV.halo);
    g.restore();
    // particles
    for (const p of WR.parts) {
      p.l -= dt;
      if (p.ring) {
        const u = 1 - p.l / p.L;
        g.save();
        g.translate(p.x, p.y);
        g.scale(1, 0.26);
        g.strokeStyle = `rgba(255,246,200,${Math.max(0, 1 - u).toFixed(3)})`;
        g.lineWidth = 5 * k * (1 - u) + 1;
        g.beginPath();
        g.arc(0, 0, (60 + 120 * eOut(u)) * k, 0, TAU2);
        g.stroke();
        g.restore();
        continue;
      }
      p.vy += 160 * d * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      g.fillStyle = hexA(p.c, cl(p.l / p.L, 0, 1));
      star(g, p.x, p.y, p.s);
    }
    WR.parts = WR.parts.filter(p => p.l > 0);
    popTick();
  }
  function star(g, x, y, r) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU2 - Math.PI / 2,
        rr = i % 2 ? r * 0.38 : r;
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  }
  function hexA(c, a) {
    if (!c || c[0] !== '#') return `rgba(255,255,255,${a})`;
    let h = c.slice(1);
    if (h.length === 3) h = h.replace(/./g, x => x + x);
    const n = parseInt(h.slice(0, 6), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }
  function loop() {
    if (!WR.open) {
      WR.raf = 0;
      return;
    }
    if (!document.hidden)
      try {
        mirrorFrame();
      } catch (e) {
        console.warn('wardrobe', e);
      }
    WR.raf = requestAnimationFrame(loop);
  }

  function openWardrobe(cat) {
    if (WR.open) return;
    const w = CW();
    WR.open = true;
    WR.focus = document.activeElement;
    WR.cat = cat || ['robes', 'wands', 'powers'].find(c => newCount(c)) || WR.cat || 'robes';
    WR.t0 = now();
    WR.wave = 2.5;
    WR.parts = [];
    WR.flo = WR.hop = null;
    box.classList.toggle('is-dark', !!w.dark);
    nameIn.value = w.name;
    box.getAnimations().forEach(a => a.cancel());
    document.body.classList.add('wr-open');
    ov.hidden = false;
    const doors = box.querySelector('.wr-doors'),
      rm = reduced();
    WR.doorT = rm ? 0 : 560;
    buildGrid();
    capCurrent();
    if (!rm) {
      doors.classList.remove('open');
      doors.classList.add('go');
      void doors.offsetWidth;
      S_door();
      setTimeout(() => doors.classList.add('open'), 80);
      setTimeout(() => doors.classList.remove('go', 'open'), 780);
      box.animate(
        [
          { transform: 'scale(.9)', opacity: 0.2 },
          { transform: 'scale(1.01)', opacity: 1, offset: 0.7 },
          { transform: 'none', opacity: 1 },
        ],
        {
          duration: 320,
          easing: 'ease-out',
        }
      );
    } else {
      try {
        sfx('click');
      } catch (e) {}
    }
    WR.last = now();
    if (!WR.raf) WR.raf = requestAnimationFrame(loop);
    setTimeout(() => {
      const on = grid.querySelector('.wr-card.on') || grid.querySelector('.wr-card');
      showWorn();
      if (on) on.focus({ preventScroll: true });
      else Q('#wr-x').focus();
    }, 40);
  }
  function closeWardrobe(instant) {
    if (!WR.open) return;
    WR.open = false;
    WR.pops = null;
    document.body.classList.remove('wr-open');
    const done = () => {
      if (!WR.open) ov.hidden = true;
    };
    if (!instant && !reduced() && box.animate) {
      box.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: 'scale(.9) translateY(24px)', opacity: 0 },
        ],
        { duration: 180, easing: 'ease-in', fill: 'forwards' }
      ).onfinish = done;
      setTimeout(done, 260); // (in case the animation is held back: a hidden tab, a slow phone)
    } else done();
    try {
      renderWizard();
    } catch (e) {}
    try {
      if (!instant) sfx('click');
    } catch (e) {}
    updEntry();
    if (!instant) {
      const f = Q('#wr-entry') || WR.focus;
      if (f && f.focus) f.focus({ preventScroll: true });
    }
  }

  QA('.wr-tab').forEach(t =>
    t.addEventListener('click', () => {
      if (WR.cat === t.dataset.cat) return;
      WR.cat = t.dataset.cat;
      S_tab();
      WR.doorT = 0;
      buildGrid();
      capCurrent();
    })
  );
  Q('#wr-x').addEventListener('click', () => closeWardrobe());
  Q('#wr-done').addEventListener('click', () => closeWardrobe());
  ov.addEventListener('pointerdown', e => {
    if (e.target === ov) closeWardrobe();
  });
  Q('#wr-mirror').addEventListener('click', () => {
    if (WR.flo) return;
    WR.hop = now();
    S_hop();
    if (!reduced()) {
      const r = cv.getBoundingClientRect();
      fxBurst(r.left + r.width * 0.45, r.top + r.height * 0.3);
    }
    capCurrent();
  });
  // the name: typed here, given to the game's own field (its listener saves it, renames the tabs, finds the secret pyjamas)
  cap.style.pointerEvents = 'auto';
  cap.style.cursor = 'text';
  cap.addEventListener('click', e => {
    e.stopPropagation();
    nameIn.focus();
    nameIn.select();
  }); // (touching the name on the label writes it too)
  nameIn.addEventListener('input', () => {
    const wn = Q('#wname'),
      w = CW(),
      before = eggSkin(w),
      old = lookOf(w);
    if (!wn) return;
    wn.value = nameIn.value;
    wn.dispatchEvent(new Event('input', { bubbles: true }));
    const eg = eggSkin(w);
    if (eg !== before) {
      flourish(old, false);
      S_equip();
      if (eg)
        setCap(eggInfo(w).ic + ' ' + eggInfo(w).n + ' !', 'Un costume secret, rien que pour toi.');
      else capCurrent();
      buildGrid();
    }
    if (eg === before) capCurrent(); // (the new name under the mirror, letter by letter)
    updEntry();
  });
  nameIn.addEventListener('blur', () => {
    if (!nameIn.value.trim()) nameIn.value = CW().name;
  });

  // keys: Escape closes, arrows move between the cards, Tab stays inside; nothing reaches the game or the map
  window.addEventListener(
    'keydown',
    e => {
      if (WR.open) {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          closeWardrobe();
          return;
        }
        if (e.key === 'Tab') {
          const f = QA('#wardrobe button, #wardrobe input').filter(x => x.offsetParent !== null);
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) {
            e.preventDefault();
            f[f.length - 1].focus();
          } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) {
            e.preventDefault();
            f[0].focus();
          }
          return;
        }
        const a = document.activeElement;
        if (
          a &&
          a.classList &&
          a.classList.contains('wr-tab') &&
          (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
        ) {
          const tabs = QA('.wr-tab'),
            j = (tabs.indexOf(a) + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
          e.preventDefault();
          tabs[j].focus();
          tabs[j].click();
        } else if (a && a.classList && a.classList.contains('wr-card') && /^Arrow/.test(e.key)) {
          const cards = QA('#wr-grid .wr-card'),
            i = cards.indexOf(a);
          let j = i;
          if (e.key === 'ArrowLeft') j = i - 1;
          else if (e.key === 'ArrowRight') j = i + 1;
          else {
            // up / down: the card of the row above / below closest in x
            const rows = [...new Set(cards.map(c => c.offsetTop))].sort((p, q) => p - q),
              ri = rows.indexOf(a.offsetTop) + (e.key === 'ArrowDown' ? 1 : -1);
            if (ri >= 0 && ri < rows.length) {
              let best = null;
              for (const c of cards)
                if (
                  c.offsetTop === rows[ri] &&
                  (!best ||
                    Math.abs(c.offsetLeft - a.offsetLeft) <
                      Math.abs(best.offsetLeft - a.offsetLeft))
                )
                  best = c;
              j = cards.indexOf(best);
            }
          }
          if (j >= 0 && j < cards.length && j !== i) {
            e.preventDefault();
            cards[j].focus();
            cards[j].scrollIntoView({ block: 'nearest' });
          }
        }
        return;
      }
      // the grimoire open over the map: the map's keys wait (G closes it again)
      if (isOpenBook() && FROM_MAP) {
        if (e.key === 'Escape' || e.key === 'Tab') return;
        e.stopPropagation();
        if (
          (e.key === 'g' || e.key === 'G') &&
          !(e.target instanceof HTMLInputElement) &&
          !(typeof cxOpen !== 'undefined' && cxOpen)
        ) {
          e.preventDefault();
          closeBook();
        }
        return;
      }
      // the map: G opens the grimoire
      if (
        (e.key === 'g' || e.key === 'G') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        mapShown() &&
        !(e.target instanceof HTMLInputElement) &&
        mapFree()
      ) {
        e.preventDefault();
        e.stopPropagation();
        openFromMap();
      }
    },
    true
  );

  /* =====================================================================================================
   * the grimoire's card "Mon magicien"
   * ===================================================================================================== */
  let entry = null;
  function ensureEntry() {
    if (entry && entry.isConnected) return entry;
    const left = Q('.tome .page.left');
    if (!left) return null;
    entry = document.createElement('button');
    entry.type = 'button';
    entry.className = 'wr-entry';
    entry.id = 'wr-entry';
    entry.innerHTML = `<span class="wr-por"><canvas></canvas></span><span class="wr-tx"><span class="wr-k">Mon magicien</span><span class="wr-nm"></span><span class="wr-lk"></span></span><span class="wr-go">${TAB_SVG.robes}<span>Habiller</span></span>`;
    const who = left.querySelector('.who'),
      h2 = left.querySelector('h2');
    (who || h2).after(entry);
    entry.addEventListener('click', () => openWardrobe());
    return entry;
  }
  function updEntry() {
    const e = ensureEntry();
    if (!e) return;
    const w = CW();
    e.querySelector('.wr-nm').textContent = wName(w);
    e.querySelector('.wr-lk').textContent = lookName(w) + (w.dark ? ' · mage noir' : '');
    e.setAttribute(
      'aria-label',
      'Mon magicien, ' + wName(w) + ' : changer son nom, sa robe, sa baguette et ses pouvoirs'
    );
    let n = 0;
    try {
      n = anyNew();
    } catch (x) {}
    let tg = e.querySelector('.wr-new');
    if (n && !tg) {
      tg = document.createElement('span');
      tg.className = 'wr-newtag wr-new';
      tg.textContent = 'Nouveau !';
      e.append(tg);
    } else if (!n && tg) tg.remove();
    drawPortrait();
  }
  function drawPortrait(t) {
    if (!entry) return;
    const c = entry.querySelector('canvas');
    if (!c.getBoundingClientRect().width) return;
    const { w, h } = fitCanvas(c),
      g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, h);
    wizAt(
      g,
      w * 0.47,
      h * 1.42,
      h / 125,
      {},
      t == null ? 1.2 : t,
      -0.45,
      false,
      CW() === WZ[0] && !!ADV.halo
    );
  }
  // the portrait lives a little while the book is open (12 frames a second)
  let porT = 0;
  function porLoop() {
    if (!isOpenBook() || !entry || !entry.isConnected) {
      porT = 0;
      return;
    }
    if (!document.hidden && !WR.open)
      try {
        drawPortrait(performance.now() / 1000);
      } catch (e) {}
    porT = setTimeout(porLoop, 85);
  }

  /* =====================================================================================================
   * help messages that stay on screen (the game writes them in #hint, under the drawings)
   * ===================================================================================================== */
  const bub = document.createElement('div');
  bub.className = 'wr-hintbub';
  bub.setAttribute('aria-hidden', 'true');
  document.body.append(bub);
  let bubT = 0,
    hintKeep = '';
  {
    const hint = Q('#hint');
    if (hint)
      new MutationObserver(() => {
        const s = hint.textContent.trim();
        if (!isOpenBook() || WR.open || !s || s === hintKeep) return;
        hintKeep = s;
        const r = hint.getBoundingClientRect(),
          vis = r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && !hint.closest('[hidden]');
        if (vis) return; // (already in view: nothing more)
        bub.textContent = s;
        bub.classList.add('on');
        clearTimeout(bubT);
        bubT = setTimeout(() => bub.classList.remove('on'), Math.min(6000, 2200 + s.length * 45));
      }).observe(hint, { childList: true, characterData: true, subtree: true });
    // (the same text written twice in a row still shows: forget it once the bubble is gone)
    document.addEventListener('pointerdown', () => (hintKeep = ''), true);
    // the mouse has left the drawing: its bubble goes too
    addEventListener('hintoff', () => {
      clearTimeout(bubT);
      bub.classList.remove('on');
      hintKeep = '';
    });
  }
  // the reading of the spell goes under the drawings on phones (it pushed them a screen down)
  const narrowMQ = matchMedia('(max-width: 880px) and (min-height: 521px), (max-width: 599px)');
  function placeReading() {
    const rd = Q('#reading'),
      left = Q('.tome .page.left'),
      right = Q('.tome .page.right'),
      go = Q('#closego');
    if (!rd || !left || !right) return;
    if (narrowMQ.matches) {
      if (rd.parentNode !== right) right.insertBefore(rd, go || null);
    } else if (rd.parentNode !== left) left.append(rd);
  }
  try {
    narrowMQ.addEventListener('change', placeReading);
  } catch (e) {}
  placeReading();

  /* =====================================================================================================
   * the grimoire on the map
   * ===================================================================================================== */
  let FROM_MAP = null;
  const mapFree = () =>
    !(typeof MAP !== 'undefined' && (MAP.suck || MAP.ascend || MAP.cardHeld)) &&
    !(typeof BG_ !== 'undefined' && BG_.on) &&
    !isOpenBook();
  let mapBtn = null;
  function ensureMapBtn() {
    if (mapBtn && mapBtn.isConnected) return mapBtn;
    const scr = Q('#scr-levels');
    if (!scr) return null;
    mapBtn = document.createElement('button');
    mapBtn.type = 'button';
    mapBtn.id = 'wr-mapbook';
    mapBtn.className = 'bookbtn';
    const svg = Q('#bookbtn svg');
    mapBtn.innerHTML = (svg ? svg.outerHTML : TAB_SVG.robes) + '<span>Grimoire</span><kbd>G</kbd>';
    mapBtn.setAttribute('aria-label', 'Ouvrir le grimoire (touche G)');
    mapBtn.title = 'Ouvrir le grimoire (G)';
    const back = scr.querySelector(':scope > .back');
    if (back) back.after(mapBtn);
    else scr.append(mapBtn);
    mapBtn.addEventListener('click', () => openFromMap());
    return mapBtn;
  }
  function openFromMap() {
    if (isOpenBook() || !mapFree()) return;
    const L =
        (typeof LEVELS !== 'undefined' &&
          (LEVELS.find(x => x.id === MAP.at) || LEVELS.find(x => !x.secret))) ||
        null,
      cg = Q('#closego');
    FROM_MAP = { sub: G.sub, level: G.level, paused: G.paused, go: cg ? cg.textContent : null };
    // (the grimoire counts the adventure's magic, as in a level)
    if (G.mode !== 'duel') {
      G.sub = 'adv';
      G.level = L;
    }
    try {
      MAP.keys = {};
    } catch (e) {}
    if (cg) cg.textContent = '← Retour à la carte';
    const b = ensureMapBtn();
    if (b) b.focus({ preventScroll: true });
    try {
      openBook(0);
    } catch (e) {
      console.warn(e);
    }
    if (!isOpenBook()) {
      restoreMap();
      return;
    }
    // the map stops drawing behind the book
    try {
      if (MAP.raf) MAP.stop = true;
    } catch (e) {}
  }
  function restoreMap() {
    const F = FROM_MAP;
    if (!F) return;
    FROM_MAP = null;
    G.sub = F.sub;
    G.level = F.level;
    G.paused = F.paused;
    const cg = Q('#closego');
    if (cg && F.go != null) cg.textContent = F.go;
    try {
      MAP.keys = {};
      MAP.stop = false;
      if (mapShown() && !MAP.raf) {
        MAP.last = performance.now();
        MAP.raf = requestAnimationFrame(mapLoop);
      }
    } catch (e) {}
    try {
      updUI();
    } catch (e) {}
    try {
      if (mapShown()) renderLevels();
    } catch (e) {}
  }

  /* =====================================================================================================
   * wrappers (all global functions of classic scripts: the game's own calls reach them)
   * ===================================================================================================== */
  const _openBook = openBook;
  openBook = function () {
    const r = _openBook.apply(this, arguments);
    try {
      placeReading();
      updEntry();
      if (isOpenBook() && !porT) porT = setTimeout(porLoop, 120);
    } catch (e) {}
    return r;
  };
  const _closeBook = closeBook;
  closeBook = function () {
    if (WR.open) closeWardrobe(true);
    bub.classList.remove('on');
    const r = _closeBook.apply(this, arguments);
    if (!isOpenBook()) restoreMap();
    return r;
  };
  const _renderWizard = renderWizard;
  renderWizard = function () {
    const r = _renderWizard.apply(this, arguments);
    try {
      updEntry();
      if (WR.open) {
        box.classList.toggle('is-dark', !!CW().dark);
        if (document.activeElement !== nameIn) nameIn.value = CW().name;
      }
    } catch (e) {}
    return r;
  };
  const _renderLevels = renderLevels;
  renderLevels = function () {
    const r = _renderLevels.apply(this, arguments);
    try {
      const b = ensureMapBtn();
      if (b) {
        let n = 0;
        try {
          n = anyNew();
        } catch (x) {}
        let tg = b.querySelector('.wr-new');
        if (n && !tg) {
          tg = document.createElement('span');
          tg.className = 'wr-newtag wr-new';
          tg.textContent = 'Nouveau !';
          b.append(tg);
        } else if (!n && tg) tg.remove();
      }
    } catch (e) {}
    return r;
  };
  // the button hides while the map plays one of its films (the Devourer's pull, the Seraph's stairs)
  {
    const _mapDraw = mapDraw;
    let cine = null;
    mapDraw = function () {
      const r = _mapDraw.apply(this, arguments);
      const c = !!(MAP.suck || MAP.ascend);
      if (c !== cine && mapBtn) {
        cine = c;
        mapBtn.classList.toggle('wr-cine', c);
      }
      return r;
    };
  }
  // a tab switch (Sorcier 1 / 2 in a duel) redraws the card
  QA('.tome .tab').forEach(t => t.addEventListener('click', () => setTimeout(updEntry, 0)));
  try {
    ensureEntry();
    updEntry();
    if (mapShown()) renderLevels();
  } catch (e) {}

  // a save from before this version: the baseline is taken at load (what is already owned counts as seen)
  try {
    seen();
  } catch (e) {}
})();
