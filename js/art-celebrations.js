/* Scribble Wizards — art-celebrations.js
   5.0.2 art: small celebrations (stars and unlocks on the map, secrets, grimoire news, robe twirl, result medals). */
/* ---------- art: celebrations ---------- */
// Small celebration animations:
//   1. map, after a win: the stars won land on the level's node one by one (the "★ n / 48" counter counts up), the
//      flag is hoisted; on a first win a spark runs along the trail to the next level, its padlock shakes and breaks,
//      the node lights up in its world's colour and its "!" badge pops (or the spark dives into the fog, which lifts);
//   2. map, a secret found: a little egg pops out of the secret's spot and flies into the "Secrets trouvés" pill;
//   3. grimoire: the drawings and wands won since the last visit pop with a sparkle and keep a red "Nouveau !" tag;
//   4. bonus challenge won for the first time: the wizard twirls into the new robe in the end panel;
//   5. result screen: the "Intouchable" / "Sang-froid" badges won are stamped in as medals beside the stars.
// Once per event (map: ADV.amStars; grimoire: ADV.amSeen; a save without them counts everything won as shown). A
// click, tap or key skips them, they last a few seconds at most, and prefers-reduced-motion gives cross-fades.
// Sounds use the game's synths (auSyn / auNote / auNz / auThump on the AU.sw bus, like mapSfx).
// renderLevels, mapDraw, mapBonusDraw, mapEgg, mapEggs, openBook, closeBook, buildPalette, renderWands, bgPanel and
// showResult are wrapped (after art-map-bonus.js).
(function () {
  'use strict';
  const TAU2 = Math.PI * 2;
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = u =>
    u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const eOut = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3));
  const eIn = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * u);
  const eBack = u => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const k = 2.2;
    return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
  };
  const eElastic = u =>
    u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -9 * u) * Math.sin((u * 10 - 0.75) * (TAU2 / 3)) + 1;
  const R = (a, b) => a + Math.random() * (b - a);
  const OL = '#1a1030';
  const now = () => performance.now();
  const save = () => {
    try {
      store.set('sw_adv', ADV);
    } catch (e) {}
  };

  // ---- sounds: the game's own synths, on the sound-effects bus (same guards as mapSfx) ----
  function au(fn) {
    if (typeof OPT === 'undefined' || OPT.sfx <= 0 || OPT.mute) return;
    try {
      ensureAudio();
      if (!AC) return;
      const t = AC.currentTime + 0.01,
        P = { out: AU.sw };
      fn(t, {
        P,
        bell: (m, t2, d, v) => auSyn('bell', m, t2, d, v, P),
        harp: (m, t2, d, v) => auNote('harp', m, t2, d, v, P),
        pluck: (m, t2, d, v) => auSyn('pluck', m, t2, d, v, P),
        nz: (t2, d, ty, f0, f1, v, o) =>
          auNz(t2, d, ty, f0, f1, v, Object.assign({ out: AU.sw }, o)),
        thump: (t2, f0, f1, d, v) => auThump(t2, f0, f1, d, v, P),
      });
    } catch (e) {}
  }

  // ---- shared particles (in whatever space the caller draws them) ----
  function emit(L, x, y, o) {
    if (L.length > 240) return;
    L.push(
      Object.assign(
        {
          x,
          y,
          vx: 0,
          vy: 0,
          g: 0,
          l: 1,
          L: 1,
          s: 3,
          rot: R(0, TAU2),
          vr: R(-5, 5),
          c: '#fff',
          k: 'spark',
        },
        o
      )
    );
  }
  function stepParts(L, dt) {
    for (const p of L) {
      p.l -= dt;
      p.vy += p.g * dt;
      if (p.k === 'confetti' || p.k === 'shard') {
        p.vx *= 1 - Math.min(1, dt * 1.4);
        if (p.k === 'confetti') p.vy = Math.min(p.vy, 110);
      }
      if (p.k === 'ring' || p.k === 'dust') {
        p.vx *= 1 - Math.min(1, dt * 3);
        p.vy *= 1 - Math.min(1, dt * 3);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
    for (let i = L.length - 1; i >= 0; i--) if (L[i].l <= 0) L.splice(i, 1);
  }
  function starPath(c, s, inner) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? s * (inner || 0.45) : s;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
  }
  function drawParts(c, L) {
    for (const p of L) {
      const a = cl(p.l / Math.min(0.35, p.L), 0, 1);
      c.save();
      c.globalAlpha = a;
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      const s = p.s;
      if (p.k === 'spark') {
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = p.c;
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const an = (i * Math.PI) / 2;
          c.lineTo(Math.cos(an) * s, Math.sin(an) * s);
          c.lineTo(Math.cos(an + Math.PI / 4) * s * 0.3, Math.sin(an + Math.PI / 4) * s * 0.3);
        }
        c.closePath();
        c.fill();
      } else if (p.k === 'star') {
        starPath(c, s);
        c.fillStyle = p.c;
        c.fill();
        c.strokeStyle = OL;
        c.lineWidth = Math.max(0.8, s * 0.22);
        c.lineJoin = 'round';
        c.stroke();
      } else if (p.k === 'confetti') {
        c.fillStyle = p.c;
        c.scale(1, Math.cos(p.rot * 2.3));
        c.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
      } else if (p.k === 'shard') {
        // a bit of the broken padlock
        c.fillStyle = p.c;
        c.strokeStyle = OL;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-s, -s * 0.6);
        c.lineTo(s, -s * 0.3);
        c.lineTo(s * 0.4, s * 0.7);
        c.lineTo(-s * 0.7, s * 0.5);
        c.closePath();
        c.fill();
        c.stroke();
      } else if (p.k === 'ring') {
        c.globalAlpha = a * 0.55;
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(0, 0, s * (1.8 - a * 0.8), 0, TAU2);
        c.fill();
      } else {
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(0, 0, s, 0, TAU2);
        c.fill();
      }
      c.restore();
    }
  }

  const mapShown = () =>
    typeof MAP !== 'undefined' && MAP.cv && !$('#scr-levels').hidden && !menuEl.hidden;
  const bgOn = () => typeof BG_ !== 'undefined' && BG_.on;

  /* =====================================================================================================
   * 1. MAP: stars land on the node, then the next level unlocks
   * ===================================================================================================== */
  const mode = () => (ADV.hard && hardUnlocked() ? 'h' : 'n');
  function rec() {
    if (!ADV.amStars || typeof ADV.amStars !== 'object') {
      // first run of this version: what is already won counts as shown (no flood of animations for old saves)
      ADV.amStars = {
        n: Object.assign({}, ADV.stars || {}),
        h: Object.assign({}, ADV.hstars || {}),
      };
      save();
    }
    const m = mode();
    ADV.amStars[m] = ADV.amStars[m] || {};
    return ADV.amStars[m];
  }
  const nodeIds = () => MAPORD.filter(id => id !== 'home');
  function pendingProg() {
    if (!ADV || !ADV.stars) return [];
    const Rc = rec(),
      S = curStars();
    return nodeIds().filter(id => (S[id] || 0) > (Rc[id] || 0));
  }
  function syncAll() {
    const Rc = rec(),
      S = curStars();
    for (const id of nodeIds()) if ((S[id] || 0) > (Rc[id] || 0)) Rc[id] = Math.min(3, S[id] || 0);
    save();
  }
  const fogOf = wi => (wi > 0 && wi < 3 ? MAP.fog.find(o => o.wi === wi) : null);
  function nodeVisible(id) {
    if (id === 'l16') return MAP.rift >= 0.6;
    const L = mapLv(id),
      f = L && fogOf(L.world);
    return !!L && !(f && f.lift < 0.6);
  }
  const nodeR = id => (mapLv(id).boss ? 32 : 24);
  const liftRunning = () => MAP.riftAnim > 0 || (MAP.fog || []).some(f => f.lifting && f.lift < 1);

  // the timeline of one show (seconds after its start; it starts at -delay)
  function timeline(N) {
    const rm = N.rm,
      n = N.to - N.from,
      T = { delay: rm ? 0.15 : 0.3, glide: rm ? 0 : 0.6, pop: [], drop: [], land: [] };
    for (let j = 0; j < n; j++) {
      T.pop.push(rm ? 0.2 + j * 0.3 : 0.4 + j * 0.1);
      T.drop.push(rm ? 0.2 + j * 0.3 : 0.85 + j * 0.3);
      T.land.push(rm ? 0.45 + j * 0.3 : 0.85 + j * 0.3 + 0.3);
    }
    T.last = T.land.length ? T.land[T.land.length - 1] : 0.6;
    if (N.next) {
      T.u0 = T.last + (rm ? 0.2 : 0.3);
      T.u1 = T.u0 + (rm ? 0.45 : 0.85); // the spark reaches the next node
      T.brk = T.u1 + (rm ? 0.05 : 0.4); // the padlock breaks (after shaking)
      T.end = N.fogNext ? T.u1 + 0.4 : T.brk + (rm ? 1.0 : 1.15);
    } else T.end = T.last + (rm ? 0.9 : 0.85);
    return T;
  }

  function progStart(id, others) {
    const Rc = rec(),
      S = curStars(),
      from = Math.min(3, Rc[id] || 0),
      to = Math.min(3, S[id] || 0),
      idx = MAPORD.indexOf(id),
      nx = id === 'l15' || id === 'l16' ? null : MAPORD[idx + 1],
      L2 = nx && mapLv(nx);
    const N = {
      id,
      from,
      to,
      others,
      rm: reduced(),
      t: 0,
      lastT: MAP.t,
      wall: now(),
      parts: [],
      fired: {},
      skip: false,
      next: null,
      fogNext: false,
      bump: [],
      c0: null,
    };
    if (from === 0 && L2 && mapOpen(nx)) {
      N.next = nx;
      N.fogNext = !nodeVisible(nx);
    }
    N.TL = timeline(N);
    N.t = -N.TL.delay;
    N.tot0 = totalStars() - (MAINLV().some(L => L.id === id) ? to - from : 0);
    MAP.amp = N;
    MAP.keys = {};
    if (MAP.autoWalk) {
      MAP.amAW = MAP.autoWalk;
      MAP.autoWalk = false;
    }
    MAP.cardHeld = true;
    const mc = $('#mapcard');
    if (mc) mc.style.visibility = 'hidden';
    counter(N, 0);
  }
  function progFinish(mark) {
    const N = MAP.amp;
    if (!N) return;
    MAP.amp = null;
    if (mark) {
      const Rc = rec();
      Rc[N.id] = N.to;
      syncAll(); // (any other node that changed silently, e.g. after a save was imported)
    }
    counter(N, -1);
    // (the level card comes back once the whole chain is over: stars → fog / rift → bonus reveal; see cardHold)
    if (N.rm) {
      // reduced motion: no glide back either, a cut to the map's own shot
      MAP.cam = null;
      MAP.zk = (MAP.lift && MAP.lift.length) || MAP.view !== 'near' ? 1 : 3.4;
    }
    // give the walk on to the next level back (to the bonus reveal first, if one is waiting)
    if (MAP.amAW) {
      let bonusWaits = false;
      try {
        bonusWaits = !!mapBonusReveal.pending();
      } catch (e) {}
      if (bonusWaits) MAP.bnrAW = MAP.bnrAW || MAP.amAW;
      else MAP.autoWalk = MAP.amAW;
      MAP.amAW = null;
    }
  }
  function progSkip() {
    const N = MAP.amp;
    if (!N || N.skip) return;
    N.skip = true;
    N.parts = N.parts.filter(p => p.k === 'confetti');
    N.t = Math.max(N.t, N.TL.end - 0.35);
    N.fired.all = 1; // (no more sounds or bursts)
    counter(N, N.to - N.from);
  }

  // the "★ n / 48" counter of the title pill counts up as the stars land, with a little bump
  function counter(N, landed) {
    const el = $('#lvstars');
    if (!el) return;
    if (landed < 0) {
      el.textContent = '★ ' + totalStars() + ' / ' + MAINLV().length * 3;
      el.style.transform = '';
      el.style.display = '';
      el.style.textShadow = '';
      return;
    }
    el.textContent = '★ ' + (N.tot0 + landed) + ' / ' + MAINLV().length * 3;
  }
  function counterBump(N) {
    const el = $('#lvstars');
    if (!el) return;
    let k = 0;
    for (const b of N.bump) {
      const u = (N.t - b) / 0.45;
      if (u > 0 && u < 1) k = Math.max(k, Math.sin(u * Math.PI) * (1 - u * 0.3));
    }
    if (N.rm) {
      el.style.textShadow = k > 0 ? `0 0 ${(10 * k) | 0}px #ffd76e` : '';
      return;
    }
    el.style.display = 'inline-block';
    el.style.transform = k > 0 ? `scale(${1 + 0.18 * k}) rotate(${-3 * k}deg)` : '';
    el.style.textShadow = k > 0 ? `0 0 ${(12 * k) | 0}px #ffd76e` : '';
  }

  const landedAt = (N, t) => N.TL.land.filter(x => t >= x).length;

  // ---- one node, drawn as the map draws it (art-map2.js's look), with the show's extras ----
  function drawNode(c, id, o) {
    const L = mapLv(id),
      p = MAPN[id],
      r = L.boss ? 32 : 24,
      t = MAP.t,
      st = o.st,
      open = o.open, // 0 → 1: the world colour floods in
      col = id === 'l16' ? '#b04dff' : WORLDS[L.world].c;
    const bob = (o.bobK || 0) * Math.sin(t * 4 + p[0]) * 3;
    c.save();
    c.translate(p[0] + (o.dx || 0), p[1] + bob);
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.beginPath();
    c.ellipse(3, r * 0.7, r, r * 0.35, 0, 0, TAU2);
    c.fill();
    if (o.here) {
      c.strokeStyle = `rgba(255,215,110,${0.6 + 0.4 * Math.sin(t * 6)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(0, 0, r + 9, 0, TAU2);
      c.stroke();
    }
    const sc = o.sc == null ? 1 : o.sc;
    c.save();
    c.scale(sc, sc);
    const disc = (a, b) => {
      const ng = c.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      ng.addColorStop(0, a);
      ng.addColorStop(1, b);
      c.fillStyle = ng;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU2);
      c.fill();
    };
    if (open < 1) disc('#9a9aa8', '#55556a');
    if (open > 0) {
      c.save();
      if (open < 1) {
        c.beginPath();
        c.arc(0, 0, r * eOut(open) + 0.5, 0, TAU2);
        c.clip();
      }
      disc('#fff8e0', col);
      c.restore();
    }
    c.beginPath();
    c.arc(0, 0, r, 0, TAU2);
    c.lineWidth = 4;
    c.strokeStyle = '#2a1a10';
    c.stroke();
    c.fillStyle = '#2a1a10';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (o.lock != null && o.lock > 0) {
      // the padlock (shakes before it breaks)
      c.save();
      c.globalAlpha = o.lock;
      c.translate(o.lockDx || 0, 0);
      c.rotate(o.lockRot || 0);
      c.font = '900 20px sans-serif';
      c.fillText('🔒', 0, 1);
      c.restore();
    }
    if (o.glyph > 0) {
      c.save();
      const g = o.glyph;
      c.globalAlpha = cl(g * 2, 0, 1);
      c.scale(o.rmG ? 1 : eBack(g), o.rmG ? 1 : eBack(g));
      if (L.boss) {
        c.font = '900 26px sans-serif';
        c.fillText(id === 'l16' ? '👁' : '☠', 0, 2);
      } else {
        c.font = '900 22px "Cinzel Decorative", serif';
        c.fillText(String((L.i % 5) + 1), 0, 2);
      }
      c.restore();
    }
    c.restore();
    // the star row (dark slots first, then the gold stars that have landed)
    if (o.row > 0) {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.globalAlpha = o.row;
        const pop = o.starPop ? o.starPop[i] || 0 : 0,
          s2 = 1 + 0.5 * pop;
        c.translate((i - 1) * 15, r + 14);
        c.scale(s2, s2);
        c.font = '900 16px sans-serif';
        c.lineJoin = 'round';
        c.lineWidth = 3.5;
        c.strokeStyle = 'rgba(26,16,48,.85)';
        c.strokeText('★', 0, 0);
        c.fillStyle = i < st ? '#ffd76e' : '#6a6070';
        c.fillText('★', 0, 0);
        c.restore();
      }
    }
    // the "new level" badge
    if (o.badge > 0) {
      const bx = -r * 0.78,
        by = -r * 0.78 + (o.bobK || 0) * Math.sin(t * 6) * 2,
        bs = o.rmB ? 1 : eElastic(o.badge);
      c.save();
      c.globalAlpha = o.rmB ? cl(o.badge, 0, 1) : 1;
      c.translate(bx, by);
      c.scale(bs, bs);
      c.fillStyle = '#ffd76e';
      c.beginPath();
      c.arc(0, 0, 9, 0, TAU2);
      c.fill();
      c.strokeStyle = '#1a1030';
      c.lineWidth = 2.4;
      c.stroke();
      c.fillStyle = '#1a1030';
      c.font = '900 14px Nunito, sans-serif';
      c.fillText('!', 0, 1);
      c.restore();
    }
    // the flag: its pole springs up, the flag climbs it (white, gold once the three stars are in)
    if (o.flag > 0) {
      const fx = r * 0.7,
        fy = -r * 0.7,
        u = o.flag,
        poleH = 30 * (o.rmF ? 1 : eBack(cl(u * 1.6, 0, 1))),
        climb = o.rmF ? 1 : eOut(cl((u - 0.25) / 0.75, 0, 1));
      c.save();
      if (o.rmF) c.globalAlpha = cl(u, 0, 1);
      c.strokeStyle = '#3a2410';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(fx, fy);
      c.lineTo(fx, fy - poleH);
      c.stroke();
      if (climb > 0) {
        const wv = Math.sin(t * 5 + p[0]) * 3,
          top = fy - 18 - 12 * climb, // the flag's lower corner climbs from the pole's foot
          fs = 0.35 + 0.65 * climb;
        c.fillStyle = o.gold ? '#ffd76e' : '#e8e0d0';
        c.beginPath();
        c.moveTo(fx, top);
        c.quadraticCurveTo(fx + 10 * fs, top + wv * fs, fx + 20 * fs, top + 4 * fs);
        c.lineTo(fx, top + 12 * fs);
        c.closePath();
        c.fill();
        c.strokeStyle = '#3a2410';
        c.lineWidth = 1.5;
        c.stroke();
      }
      c.restore();
    }
    c.restore();
  }

  // ---- the shot: both nodes (and Titi beside the first one), clear of the HUD, as close as they fit ----
  function hudObs(cv) {
    const cr = cv.getBoundingClientRect(),
      k = cv.width / Math.max(1, cr.width),
      O = [];
    for (const sel of [
      '#scr-levels h2',
      '#scr-levels > .back',
      '#hardbtn',
      '#mapview',
      '#scr-levels .maphint',
      '#mapeggs',
      '#menubtn',
    ]) {
      const el = document.querySelector(sel);
      if (!el || el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      const q = [
        (r.left - cr.left) * k,
        (r.top - cr.top) * k,
        (r.right - cr.left) * k,
        (r.bottom - cr.top) * k,
      ];
      if (q[2] < 0 || q[0] > cv.width || q[3] < 0 || q[1] > cv.height) continue;
      O.push(q);
    }
    return O;
  }
  const ovl = (a, b) =>
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
    Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const nodeBox = id => {
    const [x, y] = MAPN[id],
      r = nodeR(id);
    return [x - r - 12, y - r - 44, x + r + 26, y + r + 26]; // disc, "!" badge, flag, star row
  };
  function progPlan(N, cv) {
    const fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      core = [nodeBox(N.id)],
      [x0, y0] = MAPN[N.id],
      r0 = nodeR(N.id);
    // the stars pop in a row above the node: keep it in the shot
    const dy = starRowDy(N);
    core.push([x0 - 16, y0 + dy - 22, x0 + 56, y0 + dy + 14]);
    if (N.next) {
      if (!N.fogNext) core.push(nodeBox(N.next));
      else {
        // into the fog: the first half of the trail is enough
        const S = mapSeg(N.id, N.next),
          q = [0.5 * S.A[0] + 0.5 * S.C[0], 0.5 * S.A[1] + 0.5 * S.C[1]];
        core.push([q[0] - 30, q[1] - 30, q[0] + 30, q[1] + 30]);
      }
    }
    if (MAP.wiz && Math.hypot(MAP.wiz.x - x0, MAP.wiz.y - y0) < 160)
      core.push([MAP.wiz.x - r0 - 44, MAP.wiz.y - 86, MAP.wiz.x - r0 + 12, MAP.wiz.y + 14]);
    const box = core.reduce((a, q) => [
      Math.min(a[0], q[0]),
      Math.min(a[1], q[1]),
      Math.max(a[2], q[2]),
      Math.max(a[3], q[3]),
    ]);
    const HO = hudObs(cv),
      m = 10 * (cv.width / Math.max(1, cv.getBoundingClientRect().width));
    let top = m,
      bot = cv.height - m;
    for (const q of HO) {
      if ((q[1] + q[3]) / 2 < cv.height * 0.3) top = Math.max(top, q[3] + 4);
      else if ((q[1] + q[3]) / 2 > cv.height * 0.7) bot = Math.min(bot, q[1] - 4);
    }
    if (bot - top < cv.height * 0.45) {
      top = m;
      bot = cv.height - m;
    }
    let best = null,
      core0 = null,
      clean = null;
    for (let z = 3.4; z >= 1.1 && !clean && !(core0 && z < core0.z - 1.0); z -= 0.1) {
      const S = fit * z,
        hw = cv.width / 2 / S,
        hh = cv.height / 2 / S,
        pad = 16 / S;
      if (
        box[2] - box[0] + 2 * pad > (cv.width - 2 * m) / S ||
        box[3] - box[1] + 2 * pad > (bot - top) / S
      )
        continue;
      for (const [ox, oy] of [
        [0, 0],
        [-0.15, 0],
        [0.15, 0],
        [0, -0.12],
        [0, 0.12],
        [-0.25, 0],
        [0.25, 0],
        [0, 0.22],
        [0, -0.22],
        [0.15, 0.15],
        [-0.15, 0.15],
      ]) {
        let cx = (box[0] + box[2]) / 2 + ox * hw,
          cy = (box[1] + box[3]) / 2 - ((top + bot) / 2 - cv.height / 2) / S + oy * hh;
        cx = hw * 2 >= MAP.W ? MAP.W / 2 : cl(cx, hw, MAP.W - hw);
        cy = hh * 2 >= MAP.H ? MAP.H / 2 : cl(cy, hh, MAP.H - hh);
        const toS = q => [
          cv.width / 2 + (q[0] - cx) * S,
          cv.height / 2 + (q[1] - cy) * S,
          cv.width / 2 + (q[2] - cx) * S,
          cv.height / 2 + (q[3] - cy) * S,
        ];
        let sc = 0;
        for (const q of core) {
          const s = toS(q);
          for (const h of HO) sc += ovl(s, h) * 4;
          sc += (s[2] - s[0]) * (s[3] - s[1]) - ovl(s, [m, top, cv.width - m, bot]);
        }
        // (and, among the framings of this zoom, the one where no other node sits under the title pill or a button)
        let nb = 0;
        for (const id of nodeIds()) {
          if (id === N.id || id === N.next || !nodeVisible(id)) continue;
          const sq = toS(nodeBox(id));
          if (sq[2] < 0 || sq[0] > cv.width || sq[3] < 0 || sq[1] > cv.height) continue;
          for (const h of HO) nb += ovl(sq, h);
        }
        const score = sc * 10 + nb * 2 + (3.4 - z) * 50 + Math.hypot(ox, oy) * 40,
          cand = { score, sc, nb, z, cx, cy };
        // the closest shot whose own pieces are clear, then (zooming out a little more if needed) one with no
        // neighbour under the HUD either
        if (sc === 0 && !core0) core0 = cand;
        else if (sc === 0 && core0 && core0.z === z && score < core0.score) core0 = cand;
        if (sc === 0 && nb === 0 && (!clean || (clean.z === z && score < clean.score)))
          clean = clean && clean.z !== z ? clean : cand;
        if (!best || score < best.score) best = cand;
      }
    }
    best = clean || core0 || best;
    if (!best) best = { z: 1.2, cx: x0, cy: y0, sc: -1 };
    N.cam = { cx: best.cx, cy: best.cy, zk: best.z };
    N.cvKey = cv.width + 'x' + cv.height;
  }
  function progCam(N) {
    if (N.rm || !N.c0) return N.cam;
    const u = ease(cl((N.t + N.TL.delay) / (N.TL.delay + N.TL.glide), 0, 1)),
      A = N.c0,
      B = N.cam;
    return {
      cx: A.cx + (B.cx - A.cx) * u,
      cy: A.cy + (B.cy - A.cy) * u,
      zk: A.zk + (B.zk - A.zk) * u,
    };
  }

  // where a star waits above the node before it drops (map coords)
  function starHome(N, j) {
    const [x, y] = MAPN[N.id],
      i = N.from + j;
    // a row right above the won node (a little to the right: Titi stands on its left), clear of the other nodes
    return [x + 20 + (i - 1) * 24, y + starRowDy(N) - (i === 1 ? 7 : 0)];
  }
  function starRowDy(N) {
    if (N.rowDy != null) return N.rowDy;
    const [x, y] = MAPN[N.id],
      r = nodeR(N.id),
      others = nodeIds()
        .filter(id => id !== N.id && nodeVisible(id))
        .map(nodeBox);
    N.rowDy = -r - 42;
    for (const dy of [-r - 42, -r - 56, -r - 70]) {
      const row = [x - 16, y + dy - 22, x + 56, y + dy + 14];
      if (!others.some(q => ovl(row, q) > 0)) {
        N.rowDy = dy;
        break;
      }
    }
    return N.rowDy;
  }
  const starSlot = (N, i) => {
    const [x, y] = MAPN[N.id],
      r = nodeR(N.id);
    return [x + (i - 1) * 15, y + r + 14];
  };

  function progStep(N, dt) {
    const TL = N.TL,
      t0 = N.t;
    N.t += dt;
    const t = N.t,
      fire = k => (N.fired[k] || N.fired.all ? false : (N.fired[k] = 1));
    // stars: pop above, drop, land
    for (let j = 0; j < TL.land.length; j++) {
      if (t >= TL.pop[j] && fire('pop' + j)) {
        const [hx, hy] = starHome(N, j);
        if (!N.rm)
          for (let i = 0; i < 8; i++)
            emit(N.parts, hx, hy, {
              c: '#fff3b0',
              vx: Math.cos((i / 8) * TAU2) * 70,
              vy: Math.sin((i / 8) * TAU2) * 70,
              s: 2.6,
              l: 0.4,
              L: 0.4,
            });
        au((t1, A) => A.bell(91 + j * 2, t1, 0.35, 0.12));
      }
      if (t >= TL.land[j] && fire('land' + j)) {
        const i = N.from + j,
          [sx, sy] = starSlot(N, i);
        N.bump.push(t);
        counter(N, j + 1);
        if (!N.rm) {
          for (let k = 0; k < 12; k++) {
            const a = (k / 12) * TAU2;
            emit(N.parts, sx, sy, {
              c: k % 2 ? '#ffd76e' : '#fff6c8',
              vx: Math.cos(a) * R(60, 110),
              vy: Math.sin(a) * R(60, 110),
              s: R(2, 3.4),
              l: 0.5,
              L: 0.5,
            });
          }
          for (let k = 0; k < 4; k++)
            emit(N.parts, sx, sy, {
              k: 'star',
              c: '#ffd76e',
              vx: R(-60, 60),
              vy: R(-120, -60),
              g: 260,
              s: R(2.2, 3),
              l: 0.7,
              L: 0.7,
            });
        }
        const m = [76, 79, 84][i] || 84;
        au((t1, A) => {
          A.bell(m + 12, t1, 0.8, 0.3);
          A.harp(m, t1, 0.9, 0.55);
          if (i === 2 && N.to === 3)
            [88, 91, 96].forEach((q, k) => A.bell(q, t1 + 0.12 + k * 0.08, 0.9, 0.2));
        });
        if (i === 2 && !N.rm)
          for (let k = 0; k < 26; k++)
            emit(N.parts, MAPN[N.id][0], MAPN[N.id][1] - 20, {
              k: 'confetti',
              c: ['#ffd76e', '#fff3b0', '#ff9de2', '#8fd8ff', WORLDS[mapLv(N.id).world].c][k % 5],
              vx: R(-130, 130),
              vy: R(-230, -110),
              g: 300,
              s: R(2, 3.2),
              l: R(1, 1.5),
              L: 1.5,
              vr: R(-9, 9),
            });
      }
    }
    if (N.from === 0 && TL.land.length && t >= TL.land[0] && fire('flag'))
      au((t1, A) => A.nz(t1, 0.35, 'bandpass', 600, 2400, 0.08, { a: 0.1, q: 1.5 }));
    // the stars' sparkly trail while they drop
    if (!N.rm && !N.skip)
      for (let j = 0; j < TL.land.length; j++) {
        if (t > TL.drop[j] && t < TL.land[j]) {
          const q = starPos(N, j, t);
          if (q && Math.random() < 0.8)
            emit(N.parts, q[0] + R(-3, 3), q[1] + R(-3, 3), {
              c: Math.random() < 0.5 ? '#ffd76e' : '#fff',
              s: R(1.6, 2.8),
              l: 0.35,
              L: 0.35,
            });
        }
      }
    // the trail lights up towards the next node
    if (N.next) {
      if (t >= TL.u0 && fire('path')) {
        au((t1, A) => {
          A.nz(t1, 0.9, 'bandpass', 500, 3200, 0.1, { a: 0.4, q: 1.2 });
          [72, 74, 76, 79, 81, 84].forEach((m, k) => A.harp(m, t1 + k * 0.12, 0.7, 0.35));
        });
      }
      if (!N.rm && !N.skip && t > TL.u0 && t0 < TL.u1) {
        for (let i = 0; i < 2; i++) {
          const u = cl((t0 + ((t - t0) * (i + 1)) / 2 - TL.u0) / (TL.u1 - TL.u0), 0, 1),
            q = bez(mapSeg(N.id, N.next), eOut(u));
          emit(N.parts, q[0] + R(-4, 4), q[1] + R(-4, 4), {
            c: Math.random() < 0.5 ? '#ffd76e' : '#fff6c8',
            vy: R(-30, -5),
            s: R(1.8, 3),
            l: 0.6,
            L: 0.6,
          });
        }
      }
      if (!N.fogNext) {
        if (t >= TL.u1 && fire('shake'))
          au((t1, A) => [0, 0.14, 0.28].forEach(d => A.thump(t1 + d, 190, 130, 0.08, 0.16)));
        if (t >= TL.brk && fire('break')) {
          const [x, y] = MAPN[N.next];
          au((t1, A) => {
            A.thump(t1, 160, 60, 0.25, 0.3);
            A.nz(t1, 0.12, 'highpass', 3000, 6000, 0.12);
            [72, 76, 79, 84, 88].forEach((m, k) => A.harp(m, t1 + 0.05 + k * 0.07, 1, 0.5));
            A.bell(96, t1 + 0.4, 1, 0.22);
          });
          if (!N.rm) {
            for (let k = 0; k < 6; k++)
              emit(N.parts, x + R(-6, 6), y + R(-6, 6), {
                k: 'shard',
                c: k % 2 ? '#c9a04a' : '#8a8a9a',
                vx: R(-120, 120),
                vy: R(-200, -90),
                g: 520,
                s: R(3, 5),
                l: 0.9,
                L: 0.9,
                vr: R(-12, 12),
              });
            for (let k = 0; k < 16; k++) {
              const a = (k / 16) * TAU2;
              emit(N.parts, x, y, {
                c: k % 2 ? WORLDS[mapLv(N.next).world].c : '#fff6c8',
                vx: Math.cos(a) * R(90, 150),
                vy: Math.sin(a) * R(90, 150),
                s: R(2.2, 3.6),
                l: 0.6,
                L: 0.6,
              });
            }
          }
        }
      } else if (t >= TL.u1 && fire('fog')) {
        const S = mapSeg(N.id, N.next),
          q = bez(S, 1);
        au((t1, A) => [84, 88, 91].forEach((m, k) => A.bell(m, t1 + k * 0.09, 1, 0.22)));
        if (!N.rm)
          for (let k = 0; k < 18; k++) {
            const a = (k / 18) * TAU2;
            emit(N.parts, q[0], q[1], {
              c: k % 2 ? '#ffffff' : '#ffd76e',
              vx: Math.cos(a) * R(80, 140),
              vy: Math.sin(a) * R(80, 140),
              s: R(2.4, 3.8),
              l: 0.7,
              L: 0.7,
            });
          }
      }
    }
    stepParts(N.parts, dt);
  }
  // a dropping star's position (map coords): a little hop up, then down onto its slot
  function starPos(N, j, t) {
    const TL = N.TL,
      i = N.from + j,
      [hx, hy] = starHome(N, j),
      [sx, sy] = starSlot(N, i);
    if (t < TL.drop[j]) return [hx, hy + Math.sin(t * 5 + j) * 2];
    const u = cl((t - TL.drop[j]) / (TL.land[j] - TL.drop[j]), 0, 1),
      e = eIn(u);
    return [hx + (sx - hx) * ease(u), hy + (sy - hy) * e - Math.sin(u * Math.PI) * 14];
  }

  // the two nodes of the show, drawn in the node layer (under Titi and the buildings, as usual)
  function progNodes(c, N) {
    const TL = N.TL,
      t = N.t,
      n = landedAt(N, t),
      st = N.from + n,
      here = MAP.near === N.id;
    // won node: until its first star lands it still looks "new" (bobbing, "!" badge)
    const firstLand = TL.land.length ? TL.land[0] : 0,
      wasNew = N.from === 0,
      gone = wasNew ? cl((t - firstLand) / 0.25, 0, 1) : 1,
      pops = [0, 0, 0];
    for (let j = 0; j < TL.land.length; j++) {
      const u = (t - TL.land[j]) / 0.3;
      if (u > 0 && u < 1 && !N.rm) pops[N.from + j] = Math.sin(u * Math.PI);
    }
    drawNode(c, N.id, {
      st,
      open: 1,
      glyph: 1,
      rmG: 1,
      here,
      bobK: wasNew ? 1 - gone : 0,
      badge: wasNew ? (N.rm ? 1 - gone : 1 - gone) : 0,
      rmB: 1,
      row: wasNew
        ? N.rm
          ? cl((t - TL.pop[0]) / 0.3, 0, 1)
          : cl((t - TL.land[0] + 0.12) / 0.12, 0, 1)
        : 1,
      starPop: pops,
      flag: wasNew ? cl((t - firstLand) / 0.55, 0, 1) : 1,
      rmF: N.rm,
      gold: st === 3,
    });
    if (N.next && !N.fogNext) {
      const u1 = TL.u1,
        b = TL.brk,
        shake =
          !N.rm && t > u1 && t < b ? Math.sin((t - u1) * 55) * (1 - (t - u1) / (b - u1 + 0.05)) : 0,
        flood = N.rm ? cl((t - b) / 0.45, 0, 1) : cl((t - b) / 0.35, 0, 1),
        jolt = !N.rm && t > b ? Math.exp(-(t - b) * 7) * Math.sin((t - b) * 30) * 0.12 : 0;
      drawNode(c, N.next, {
        st: 0,
        open: flood,
        lock: N.rm ? 1 - flood : t < b ? 1 : 0,
        lockDx: shake * 3,
        lockRot: shake * 0.25,
        glyph: N.rm ? flood : cl((t - b - 0.08) / 0.45, 0, 1),
        rmG: N.rm,
        sc: 1 + jolt + (!N.rm && t > u1 && t < b ? 0.04 * Math.abs(shake) : 0),
        bobK: cl((t - b - 0.4) / 0.6, 0, 1),
        badge: N.rm ? cl((t - b - 0.2) / 0.3, 0, 1) : cl((t - b - 0.3) / 0.7, 0, 1),
        rmB: N.rm,
        row: 0,
        flag: 0,
      });
    }
  }

  // the overlay: vignette, lit trail, the waiting / dropping stars, sparkles, the skip hint
  function progOverlay(c, cv, N) {
    const fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      C = MAP.cam,
      s = fit * MAP.zk,
      TL = N.TL,
      t = N.t,
      [x0, y0] = MAPN[N.id];
    c.save();
    c.setTransform(s, 0, 0, s, cv.width / 2 - C.cx * s, cv.height / 2 - C.cy * s);
    // soft vignette
    {
      const dk = 0.26 * cl((t + TL.delay) / 0.5, 0, 1) * cl((TL.end - t) / 0.5, 0, 1);
      if (dk > 0) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        const px = cv.width / 2 + (x0 - C.cx) * s,
          py = cv.height / 2 + (y0 - C.cy) * s,
          rr = Math.max(cv.width, cv.height);
        const g = c.createRadialGradient(px, py, rr * 0.14, px, py, rr * 0.8);
        g.addColorStop(0, 'rgba(10,6,30,0)');
        g.addColorStop(1, `rgba(10,6,30,${dk})`);
        c.fillStyle = g;
        c.fillRect(0, 0, cv.width, cv.height);
        c.restore();
      }
    }
    // a ring of light on the node as the show begins
    if (!N.rm && t > 0 && t < 0.8) {
      const u = t / 0.8;
      c.save();
      c.strokeStyle = `rgba(255,225,140,${0.8 * (1 - u)})`;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x0, y0, nodeR(N.id) + 6 + u * 40, 0, TAU2);
      c.stroke();
      c.restore();
    }
    // the lit trail: a glowing golden line that runs along the path, then fades back into the dashes
    if (N.next && t > TL.u0) {
      const S = mapSeg(N.id, N.next),
        u = N.rm ? 1 : eOut(cl((t - TL.u0) / (TL.u1 - TL.u0), 0, 1)),
        fade = N.rm
          ? cl((t - TL.u0) / 0.3, 0, 1) * cl((TL.end - t) / 0.5, 0, 1)
          : cl((TL.end - 0.2 - t) / 0.7, 0, 1);
      if (fade > 0 && u > 0) {
        c.save();
        c.lineCap = 'round';
        c.globalAlpha = fade;
        const pts = [];
        for (let k = 0; k <= 40; k++) pts.push(bez(S, (k / 40) * u));
        const line = () => {
          c.beginPath();
          pts.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y)));
        };
        c.globalCompositeOperation = 'lighter';
        line();
        c.strokeStyle = 'rgba(255,200,90,.35)';
        c.lineWidth = 16;
        c.stroke();
        c.globalCompositeOperation = 'source-over';
        line();
        c.strokeStyle = '#ffd76e';
        c.lineWidth = 5;
        c.setLineDash([2, 12]);
        c.lineDashOffset = -MAP.t * 30;
        c.stroke();
        c.setLineDash([]);
        c.restore();
      }
      // the spark at its head
      if (!N.rm && t < TL.u1 + 0.05) {
        const q = bez(S, u);
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(q[0], q[1], 1, q[0], q[1], 18);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,215,110,.85)');
        g.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(q[0], q[1], 18, 0, TAU2);
        c.fill();
        c.translate(q[0], q[1]);
        c.rotate(MAP.t * 6);
        c.fillStyle = '#fff';
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          const an = (i * Math.PI) / 2;
          c.lineTo(Math.cos(an) * 8, Math.sin(an) * 8);
          c.lineTo(Math.cos(an + Math.PI / 4) * 2.5, Math.sin(an + Math.PI / 4) * 2.5);
        }
        c.closePath();
        c.fill();
        c.restore();
      }
      // a ring when the padlock breaks
      if (!N.fogNext && t > TL.brk && t < TL.brk + 0.6) {
        const v = (t - TL.brk) / 0.6,
          [x, y] = MAPN[N.next];
        c.save();
        c.strokeStyle = `rgba(255,255,255,${0.9 * (1 - v)})`;
        c.lineWidth = 4 * (1 - v) + 1;
        c.beginPath();
        c.arc(x, y, nodeR(N.next) + eOut(v) * 34, 0, TAU2);
        c.stroke();
        c.restore();
      }
      // into the fog: a soft glow where the trail vanishes
      if (N.fogNext && t > TL.u1 - 0.1) {
        const v = cl((t - TL.u1 + 0.1) / 0.9, 0, 1),
          q = bez(S, 1);
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(q[0], q[1], 2, q[0], q[1], 70);
        g.addColorStop(0, `rgba(255,240,190,${0.7 * Math.sin(v * Math.PI)})`);
        g.addColorStop(1, 'rgba(255,220,140,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(q[0], q[1], 70, 0, TAU2);
        c.fill();
        c.restore();
      }
    }
    drawParts(c, N.parts);
    // the stars that wait above the node, then drop
    for (let j = 0; j < TL.land.length; j++) {
      if (t < TL.pop[j] || t >= TL.land[j]) continue;
      const q = starPos(N, j, t);
      if (N.rm) continue; // (reduced motion: they simply appear in their slots)
      const pu = cl((t - TL.pop[j]) / 0.35, 0, 1),
        du = cl((t - TL.drop[j]) / (TL.land[j] - TL.drop[j]), 0, 1),
        dpr = cv.width / Math.max(1, cv.getBoundingClientRect().width),
        minR = (9.5 * dpr) / s, // (never smaller than ~19 css px across, even in the phone's portrait band)
        size = Math.max(12, minR) * eElastic(pu) * (1 - 0.45 * eIn(du));
      c.save();
      c.translate(q[0], q[1]);
      c.rotate(Math.sin(t * 3 + j) * 0.15 + du * TAU2 * 0.5);
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(0, 0, 1, 0, 0, size * 2.2);
      g.addColorStop(0, 'rgba(255,230,150,.7)');
      g.addColorStop(1, 'rgba(255,200,80,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, size * 2.2, 0, TAU2);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      starPath(c, size);
      c.fillStyle = '#ffd76e';
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.stroke();
      // a little shine on it
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath();
      c.ellipse(-size * 0.2, -size * 0.3, size * 0.18, size * 0.1, -0.6, 0, TAU2);
      c.fill();
      c.restore();
    }
    c.restore();
    // the skip hint
    if (t > 0.5 && t < TL.end - 0.4 && !N.skip) {
      const k = cl(Math.min(cv.width, cv.height * 1.4) / 820, 0.55, 1.4);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.75 * cl((t - 0.5) / 0.4, 0, 1);
      c.font = `800 ${Math.round(14 * k)}px Nunito, sans-serif`;
      c.textAlign = 'right';
      c.textBaseline = 'bottom';
      c.lineWidth = 4;
      c.strokeStyle = 'rgba(0,0,0,.6)';
      const s2 = 'touche pour passer ▸▸';
      c.strokeText(s2, cv.width - 18 * k, cv.height - 60 * k);
      c.fillStyle = '#fff';
      c.fillText(s2, cv.width - 18 * k, cv.height - 60 * k);
      c.restore();
    }
  }

  // ---- input: any key / click / tap skips the show (and does nothing else) ----
  window.addEventListener(
    'keydown',
    e => {
      if (!MAP.amp || !mapShown() || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!['g', 'G', 'Escape'].includes(e.key)) progSkip();
    },
    true
  );
  document.addEventListener(
    'pointerdown',
    e => {
      if (!MAP.amp || !mapShown() || e.target !== MAP.cv) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      progSkip();
    },
    true
  );

  // ---- wrappers ----
  // (the way back, the grimoire and the hard mode do nothing meanwhile, and do not skip the show either)
  document.addEventListener(
    'click',
    e => {
      if (e.target.closest && e.target.closest('#scr-levels.busy :is(.back,.bookbtn,#hardbtn)')) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  const _render = renderLevels;
  renderLevels = function () {
    if (MAP.amp) {
      // left the map in the middle of the show: it plays again next time
      MAP.amp = null;
      const mc = $('#mapcard');
      if (mc) mc.style.visibility = '';
    }
    MAP.amAW = null;
    if (MAP.ame) {
      MAP.ame.landed = true; // (renderLevels writes the count itself)
      eggFinish();
    }
    const r = _render.apply(this, arguments);
    try {
      // (from the first frame: nothing else can be opened before the stars have landed)
      if (pendingProg().length) {
        MAP.cardHeld = true;
        $('#scr-levels').classList.add('busy');
      }
      if (pendingProg().length && MAP.autoWalk) {
        MAP.amAW = MAP.autoWalk; // the walk on to the next level waits for the show
        MAP.autoWalk = false;
      }
    } catch (e) {}
    return r;
  };

  const _draw = mapDraw;
  mapDraw = function () {
    try {
      cardHold();
      bubbleClamp();
    } catch (e) {}
    let N = MAP.amp;
    try {
      if (
        !N &&
        MAP.cv &&
        MAP.wiz &&
        ADV &&
        ADV.stars &&
        mapShown() &&
        !MAP.bnr &&
        !MAP.suck &&
        !MAP.ascend &&
        !bgOn() &&
        !liftRunning()
      ) {
        const L = pendingProg();
        if (L.length) {
          const id = L.includes(MAP.at) ? MAP.at : L[L.length - 1];
          if (nodeVisible(id)) {
            progStart(id, L);
            N = MAP.amp;
          } else syncAll();
        } else if (MAP.amAW) {
          MAP.autoWalk = MAP.amAW;
          MAP.amAW = null;
        }
      }
    } catch (e) {
      MAP.amp = N = null;
    }
    if (!N) {
      const r = _draw.apply(this, arguments);
      eggOverlay();
      return r;
    }
    const cv = MAP.cv,
      c = MAP.c;
    let dt = MAP.t - N.lastT;
    N.lastT = MAP.t;
    if (!(dt >= 0) || dt > 0.1) dt = 0;
    try {
      if (!N.c0) {
        N.c0 = MAP.cam
          ? { cx: MAP.cam.cx, cy: MAP.cam.cy, zk: MAP.zk || 1 }
          : { cx: MAP.W / 2, cy: MAP.H / 2, zk: 1 };
        if (N.rm) {
          try {
            const snap = document.createElement('canvas');
            snap.width = cv.width;
            snap.height = cv.height;
            snap.getContext('2d').drawImage(cv, 0, 0);
            N.snap = snap;
          } catch (e) {}
        }
      }
      if (N.cvKey !== cv.width + 'x' + cv.height) progPlan(N, cv);
      progStep(N, dt);
      const K = progCam(N);
      MAP.cam = MAP.cam || { cx: K.cx, cy: K.cy, s: 1 };
      MAP.cam.cx = K.cx;
      MAP.cam.cy = K.cy;
      MAP.zk = K.zk;
      if (MAP.lift && MAP.lift.length) MAP.liftT = Math.max(MAP.liftT || 0, 0.35); // the fog / rift wait for the show
      counterBump(N);
    } catch (e) {
      progFinish(true);
      return _draw.apply(this, arguments);
    }
    // the game's own drawing: camera frozen where the show puts it, the show's nodes held back (drawn by the show in
    // the node layer), the bonus reveal kept for later
    const sdt = MAP.dt,
      keepN = {};
    try {
      MAP2.trails(); // (cached from the real node spots before they move)
    } catch (e) {}
    // the map wizard's walk easing (mapWizard, art-map.js) goes on although the game's drawing runs with dt = 0
    try {
      {
        if (!scrap) scrap = document.createElement('canvas').getContext('2d');
        mapWizard(scrap, MAP.t);
      }
    } catch (e) {}
    MAP.dt = 0;
    N.hide = true;
    for (const id of [N.id, N.next]) {
      if (!id || (id === N.next && N.fogNext)) continue;
      keepN[id] = MAPN[id];
      MAPN[id] = [-9000, -9000];
    }
    MAP.amHoldBonus = true; // (read by art-map-bonus.js: its reveal waits; the saved data is never touched)
    try {
      _draw.apply(this, arguments);
    } finally {
      MAP.dt = sdt;
      N.hide = false;
      for (const id in keepN) MAPN[id] = keepN[id];
      MAP.amHoldBonus = false;
    }
    try {
      progOverlay(c, cv, N);
      eggOverlay();
      if (N.snap) {
        const a = 1 - cl((N.t + N.TL.delay) / 0.3, 0, 1);
        if (a > 0) {
          c.save();
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalAlpha = a;
          c.drawImage(N.snap, 0, 0, cv.width, cv.height);
          c.restore();
        } else N.snap = null;
      }
    } catch (e) {
      progFinish(true);
      return;
    }
    if (N.t >= N.TL.end || now() - N.wall > 10000) progFinish(true);
  };

  // the level card stays hidden through the whole chain (stars → fog / rift → bonus reveal), then comes back once
  function cardHold() {
    const mc = $('#mapcard');
    if (!mc) return;
    let hold = !!(MAP.amp || MAP.bnr || (MAP.lift && MAP.lift.length));
    if (!hold && MAP.cardHeld)
      try {
        hold = !!mapBonusReveal.pending(); // (its reveal starts this very frame)
      } catch (e) {}
    if (!hold && MAP.cardHeld && pendingProg().length) hold = true; // (the stars start this very frame)
    $('#scr-levels').classList.toggle('busy', hold);
    if (hold) {
      MAP.cardHeld = true;
      mc.style.visibility = 'hidden';
    } else if (MAP.cardHeld) {
      MAP.cardHeld = false;
      mc.style.visibility = '';
      if (typeof mapCard === 'function') mapCard();
    }
  }
  // the game's speech bubbles (secrets, fog…) stay on screen, below the title pill and above the bottom buttons
  // (they used to hide under "Aventure", and to be cut off at the top of the phone's band)
  function bubbleClamp() {
    const B = MAP.bubble,
      cv = MAP.cv,
      C = MAP.cam;
    if (!B || !cv || !C) return;
    if (B.amY == null) {
      B.amY = B.y;
      B.amX = B.x;
    }
    const s = C.s || Math.min(cv.width / MAP.W, cv.height / MAP.H) * (MAP.zk || 1),
      cr = cv.getBoundingClientRect(),
      k = cv.width / Math.max(1, cr.width);
    let top = 6 * k,
      bot = cv.height - 6 * k;
    for (const q of hudObs(cv)) {
      if ((q[1] + q[3]) / 2 < cv.height * 0.3) top = Math.max(top, q[3] + 8 * k);
      else if ((q[1] + q[3]) / 2 > cv.height * 0.7 && q[2] - q[0] > cv.width * 0.25)
        bot = Math.min(bot, q[1] - 4 * k);
    }
    // the bubble's box in map units: y from B.y - 40 to B.y - 6, centred on B.x (as mapDraw draws it)
    const sy0 = cv.height / 2 + (B.amY - 40 - C.cy) * s,
      sy1 = cv.height / 2 + (B.amY - 6 - C.cy) * s;
    let y = B.amY;
    if (sy0 < top) y += (top - sy0) / s;
    else if (sy1 > bot) y -= (sy1 - bot) / s;
    B.y = y;
    // horizontally: inside the screen
    const c = MAP.c;
    c.save();
    c.font = '800 20px Nunito, sans-serif';
    const hw = (c.measureText(B.s).width + 24) / 2;
    c.restore();
    const sx0 = cv.width / 2 + (B.amX - hw - C.cx) * s,
      sx1 = cv.width / 2 + (B.amX + hw - C.cx) * s;
    let x = B.amX;
    if (sx0 < 6 * k) x += (6 * k - sx0) / s;
    else if (sx1 > cv.width - 6 * k) x -= (sx1 - cv.width + 6 * k) / s;
    B.x = x;
  }
  // "Vue d'ensemble" during the show: the show ends first (only one camera at a time)
  document.addEventListener(
    'click',
    e => {
      if (MAP.amp && e.target && e.target.closest && e.target.closest('#mapview')) progSkip();
    },
    true
  );
  let scrap = null;
  const _bonusDraw = mapBonusDraw;
  mapBonusDraw = function (c, t) {
    const N = MAP.amp;
    if (N && N.hide) {
      // the show's nodes, in the same layer as the map's nodes (under the buildings and Titi)
      try {
        progNodesAt(c, N);
      } catch (e) {}
    }
    // a bonus whose reveal (art-map-bonus.js) has not played yet stays hidden until then (it used to show up during the
    // fog lift and the stars, before its own entrance)
    let keep = null;
    try {
      const S = ADV.bseen;
      if (!MAP.bnr && S) {
        const hold = BONUS.filter(B => !B.parent && !S[B.id] && bonusOpen(B));
        if (hold.length) {
          keep = BONUS.slice();
          for (let k = BONUS.length - 1; k >= 0; k--)
            if (hold.includes(BONUS[k])) BONUS.splice(k, 1);
        }
      }
    } catch (e) {}
    try {
      return _bonusDraw.apply(this, arguments);
    } finally {
      if (keep) BONUS.splice(0, BONUS.length, ...keep);
    }
  };
  // draw the show's nodes at their real spots although MAPN holds them off-map during the game's drawing
  let realSpots = null;
  function progNodesAt(c, N) {
    const tmp = {};
    for (const id of [N.id, N.next]) {
      if (!id || !realSpots || !realSpots[id]) continue;
      tmp[id] = MAPN[id];
      MAPN[id] = realSpots[id];
    }
    try {
      progNodes(c, N);
    } finally {
      for (const id in tmp) MAPN[id] = tmp[id];
    }
  }
  // (the node spots never change: keep a copy)
  realSpots = {};
  for (const id in MAPN) realSpots[id] = MAPN[id].slice();

  /* =====================================================================================================
   * 2. MAP: a secret found — an egg flies into the "Secrets trouvés" pill
   * ===================================================================================================== */
  const EGGCOL = {
    frog: '#7dd46a',
    snowman: '#8fd0ff',
    duck: '#ffd84a',
    stones: '#c39bff',
    treasure: '#ffb347',
    nessie: '#4fd0c0',
  };
  const eggCount = () =>
    Object.keys(ADV.eggs || {}).filter(k => k !== 'konami' && k !== 'star').length;
  const EGG_T = { delay: 0.15, rise: 0.45, fly0: 0.85, land: 1.5, end: 2.25 };
  const EGG_TR = { delay: 0.1, rise: 0.3, fly0: 0.8, land: 0.8, end: 1.7 };
  function eggStart(k) {
    const E = MAPEGG[k],
      rm = reduced(),
      n = eggCount(),
      el = $('#mapeggs');
    MAP.ame = {
      k,
      E,
      rm,
      TL: rm ? EGG_TR : EGG_T,
      t: -(rm ? EGG_TR : EGG_T).delay,
      lastT: MAP.t,
      wall: now(),
      parts: [],
      fired: {},
      n,
      all: n >= 6,
      landed: false,
      want: false,
    };
    MAP.ame.TL = Object.assign({}, MAP.ame.TL);
    if (MAP.ame.all) MAP.ame.TL.end += 0.7;
    // the pill: the first secret makes it appear (with the old count), it counts up when the egg lands
    if (el) {
      if (el.hidden) MAP.ame.pillIn = true;
      el.hidden = false;
      el.textContent = '🥚 Secrets trouvés : ' + (n - 1) + ' / 6';
    }
  }
  function eggLand(N) {
    N.landed = true;
    _eggs();
    eggGold();
    au((t1, A) => {
      A.bell(96, t1, 0.7, 0.3);
      A.harp(84, t1, 0.9, 0.5);
      A.harp(88, t1 + 0.07, 0.9, 0.45);
      if (N.all) {
        // the game's own victory fanfare, then a harp run
        try {
          if (SFX.fanfare) {
            AU.o = null;
            SFX.fanfare(t1 + 0.15);
          }
        } catch (e) {}
        [72, 76, 79, 84, 88, 91, 96].forEach((m, i) => A.harp(m, t1 + 0.2 + i * 0.06, 1, 0.45));
      }
    });
  }
  function eggFinish() {
    const N = MAP.ame;
    MAP.ame = null;
    if (N && !N.landed) {
      _eggs();
      eggGold();
    }
    const el = $('#mapeggs');
    if (el) {
      el.style.transform = '';
      el.style.boxShadow = '';
      el.style.opacity = '';
    }
  }
  // the pill's centre and size, in canvas pixels
  function pillRect(cv) {
    const el = $('#mapeggs');
    if (!el || el.hidden) return null;
    const cr = cv.getBoundingClientRect(),
      k = cv.width / Math.max(1, cr.width),
      r = el.getBoundingClientRect();
    if (r.width < 1) return null;
    return {
      x: (r.left - cr.left + 18) * k,
      y: (r.top + r.bottom - 2 * cr.top) * 0.5 * k,
      w: r.width * k,
      h: r.height * k,
      k,
    };
  }
  function drawEgg(c, x, y, h, rot, col, a) {
    const w = h * 0.78;
    c.save();
    c.globalAlpha = a;
    c.translate(x, y);
    c.rotate(rot);
    const shape = () => {
      c.beginPath();
      c.moveTo(0, -h / 2);
      c.bezierCurveTo(w * 0.62, -h / 2, w * 0.62, h / 2, 0, h / 2);
      c.bezierCurveTo(-w * 0.62, h / 2, -w * 0.62, -h / 2, 0, -h / 2);
      c.closePath();
    };
    shape();
    c.fillStyle = '#fff6e0';
    c.fill();
    c.save();
    shape();
    c.clip();
    // a zigzag band and spots in the secret's colour
    c.fillStyle = col;
    c.beginPath();
    const y0 = h * 0.02,
      zz = 5;
    c.moveTo(-w, y0);
    for (let i = 0; i <= zz * 2; i++)
      c.lineTo(-w / 2 + (i * w) / (zz * 2), y0 + (i % 2 ? -h * 0.1 : h * 0.06));
    c.lineTo(w, y0 + h * 0.06);
    c.lineTo(w, y0 + h * 0.2);
    for (let i = zz * 2; i >= 0; i--)
      c.lineTo(-w / 2 + (i * w) / (zz * 2), y0 + h * 0.2 + (i % 2 ? -h * 0.1 : h * 0.06));
    c.closePath();
    c.fill();
    for (const [dx, dy, r] of [
      [-0.18, -0.28, 0.07],
      [0.16, -0.2, 0.055],
      [0.02, 0.36, 0.06],
    ]) {
      c.beginPath();
      c.arc(dx * w * 1.2, dy * h, r * h, 0, TAU2);
      c.fill();
    }
    // a soft shade on the right
    c.fillStyle = 'rgba(26,16,48,.12)';
    c.beginPath();
    c.ellipse(w * 0.3, h * 0.05, w * 0.3, h * 0.5, 0, 0, TAU2);
    c.fill();
    c.restore();
    shape();
    c.strokeStyle = OL;
    c.lineWidth = Math.max(1.5, h * 0.07);
    c.lineJoin = 'round';
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.ellipse(-w * 0.17, -h * 0.25, w * 0.08, h * 0.1, -0.4, 0, TAU2);
    c.fill();
    c.restore();
  }
  function eggOverlay() {
    const N = MAP.ame;
    if (!N || !MAP.cv) return;
    const cv = MAP.cv,
      c = MAP.c,
      TL = N.TL;
    let dt = MAP.t - N.lastT;
    N.lastT = MAP.t;
    if (!(dt >= 0) || dt > 0.1) dt = 0;
    try {
      N.t += dt;
      const t = N.t,
        fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
        Cm = MAP.cam || { cx: MAP.W / 2, cy: MAP.H / 2 },
        S = fit * (MAP.zk || 1),
        k = cl(Math.min(cv.width, cv.height * 1.4) / 820, 0.55, 1.4),
        toS = (x, y) => [cv.width / 2 + (x - Cm.cx) * S, cv.height / 2 + (y - Cm.cy) * S],
        P = pillRect(cv),
        col = EGGCOL[N.k] || '#ffd76e',
        h = cl(22 * S, 36 * k, 58 * k),
        fire = q => (N.fired[q] ? false : (N.fired[q] = 1));
      // where the egg is: out of the spot (it follows the map), then flying to the pill (screen)
      const ru = cl(t / TL.rise, 0, 1),
        [sx, sy] = toS(N.E.x, N.E.y),
        up = Math.max(70 * k, N.E.r * S * 1.2);
      // where it hovers: above the spot, or beside it if the secret's speech bubble (or a button) is there
      if (!N.side || N.sideKey !== cv.width + 'x' + cv.height + (MAP.bubble ? 'b' : '')) {
        N.sideKey = cv.width + 'x' + cv.height + (MAP.bubble ? 'b' : '');
        const O = hudObs(cv);
        if (MAP.bubble) {
          const B = MAP.bubble;
          c.save();
          c.font = '800 20px Nunito, sans-serif';
          const w = c.measureText(B.s).width + 24;
          c.restore();
          const bx = cl(B.x - w / 2, 10, MAP.W - w - 10),
            [ax, ay] = toS(bx, B.y - 40),
            [bx2, by2] = toS(bx + w, B.y - 6);
          O.push([ax - 6, ay - 6, bx2 + 6, by2 + 6]);
        }
        let best = null;
        for (const [dx, dy] of [
          [0, -1],
          [-1, -0.45],
          [1, -0.45],
          [0, 0.75],
        ]) {
          const ex = sx + dx * up,
            ey = sy + dy * up,
            r = [ex - h * 0.5, ey - h * 0.65, ex + h * 0.5, ey + h * 0.65];
          let sc2 = 0;
          for (const q of O) sc2 += ovl(r, q);
          sc2 += (r[2] - r[0]) * (r[3] - r[1]) - ovl(r, [0, 0, cv.width, cv.height]);
          if (!best || sc2 < best.sc) best = { sc: sc2, dx, dy };
          if (sc2 === 0) break;
        }
        N.side = best;
      }
      const hov = [
        sx + (N.rm ? 1 : eOut(ru)) * N.side.dx * up,
        sy + (N.rm ? 1 : eOut(ru)) * N.side.dy * up + Math.sin(t * 5) * 2 * k,
      ];
      let x = hov[0],
        y = hov[1],
        sc = N.rm ? 1 : eElastic(ru),
        a = N.rm ? cl(t / 0.3, 0, 1) * cl((TL.land - t) / 0.3, 0, 1) : 1,
        rot = N.rm ? 0 : Math.sin(t * 9) * 0.18 * cl(1 - (t - TL.rise) / 0.5, 0.25, 1);
      if (!N.rm && t > TL.fly0 && P) {
        const u = cl((t - TL.fly0) / (TL.land - TL.fly0), 0, 1),
          e = ease(u),
          tx = P.x,
          ty = P.y,
          mx = (hov[0] + tx) / 2,
          my = Math.min(hov[1], (hov[1] + ty) / 2) - 80 * k;
        x = (1 - e) * (1 - e) * hov[0] + 2 * (1 - e) * e * mx + e * e * tx;
        y = (1 - e) * (1 - e) * hov[1] + 2 * (1 - e) * e * my + e * e * ty;
        sc *= 1 - 0.55 * e;
        rot += e * TAU2;
        // a sparkly trail behind it (it gets small: the trail keeps it easy to follow)
        if (t < TL.land)
          for (let q = 0; q < 3; q++)
            emit(N.parts, x + R(-4, 4) * k, y + R(-4, 4) * k, {
              k: q ? 'spark' : 'star',
              c: q === 1 ? col : '#ffd76e',
              vy: R(5, 25) * k,
              s: (q ? R(2.6, 4.2) : R(2.4, 3.4)) * k,
              l: 0.5,
              L: 0.5,
              vr: R(-6, 6),
            });
        if (fire('whoosh'))
          au((t1, A) => A.nz(t1, 0.6, 'bandpass', 700, 3000, 0.1, { a: 0.25, q: 1.3 }));
      }
      if (t >= 0 && fire('pop')) {
        au((t1, A) => {
          A.bell(91, t1, 0.4, 0.22);
          A.pluck(60, t1, 0.5, 0.3);
        });
        if (!N.rm)
          for (let i = 0; i < 12; i++) {
            const an = (i / 12) * TAU2;
            emit(N.parts, sx, sy - 14 * k, {
              c: i % 2 ? col : '#fff3b0',
              vx: Math.cos(an) * 120 * k,
              vy: Math.sin(an) * 80 * k - 30 * k,
              s: 3 * k,
              l: 0.5,
              L: 0.5,
            });
          }
      }
      if (t >= TL.land && !N.landed) {
        eggLand(N);
        if (!N.rm && P)
          for (let i = 0; i < (N.all ? 30 : 16); i++) {
            const an = (i / (N.all ? 30 : 16)) * TAU2;
            emit(N.parts, P.x, P.y, {
              k: i % 3 ? 'spark' : 'star',
              c: i % 2 ? '#ffd76e' : col,
              vx: Math.cos(an) * R(90, 170) * k,
              vy: Math.sin(an) * R(70, 140) * k,
              g: i % 3 ? 0 : 300 * k,
              s: (i % 3 ? R(2.5, 4) : R(3, 4.5)) * k,
              l: 0.7,
              L: 0.7,
            });
          }
        // all six: a shower of confetti from the pill
        if (!N.rm && P && N.all)
          for (let i = 0; i < 60; i++)
            emit(N.parts, P.x + R(-P.w * 0.1, P.w * 0.7), P.y - P.h * 0.3, {
              k: 'confetti',
              c: ['#ffd76e', '#ff9de2', '#8fd8ff', '#7dd46a', '#c39bff', '#ffb347'][i % 6],
              vx: R(-160, 220) * k,
              vy: R(-420, -180) * k,
              g: 520 * k,
              s: R(2.6, 4.2) * k,
              l: R(1.3, 2),
              L: 2,
              vr: R(-9, 9),
            });
      }
      stepParts(N.parts, dt);
      // the pill: pops in (first secret), bumps when the egg lands, glows gold when all six are found
      const el = $('#mapeggs');
      if (el) {
        const pin = N.pillIn
            ? N.rm
              ? cl((t + TL.delay) / 0.3, 0, 1)
              : eBack(cl((t + TL.delay) / 0.4, 0, 1))
            : 1,
          bu = (t - TL.land) / 0.45,
          bump = bu > 0 && bu < 1 ? Math.sin(bu * Math.PI) * (1 - bu * 0.3) : 0,
          gl = N.all ? cl((t - TL.land) / 0.3, 0, 1) * cl((TL.end - t) / 0.5, 0, 1) : 0;
        el.style.transformOrigin = '20% 50%';
        if (N.rm) {
          el.style.opacity = N.pillIn ? String(pin) : '';
          el.style.boxShadow =
            bump > 0 || gl > 0 ? `0 0 ${(14 * Math.max(bump, gl)) | 0}px #ffd76e` : '';
        } else {
          el.style.transform = `scale(${(pin * (1 + 0.28 * bump)).toFixed(3)})`;
          el.style.boxShadow =
            bump > 0 || gl > 0
              ? `0 0 ${(16 * Math.max(bump, gl)) | 0}px ${N.all ? '#ffd76e' : col}`
              : '';
        }
      }
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      drawParts(c, N.parts);
      if (t > 0 && t < TL.land + (N.rm ? 0 : 0.02) && a > 0) {
        // a soft glow behind it
        c.save();
        c.globalCompositeOperation = 'lighter';
        const g = c.createRadialGradient(x, y, 1, x, y, h * 1.2 * sc);
        g.addColorStop(0, 'rgba(255,240,190,.55)');
        g.addColorStop(1, 'rgba(255,220,140,0)');
        c.fillStyle = g;
        c.globalAlpha = a;
        c.beginPath();
        c.arc(x, y, h * 1.2 * sc, 0, TAU2);
        c.fill();
        c.restore();
        if (sc > 0.02) drawEgg(c, x, y, h * sc, rot, col, a);
      }
      // "+1" floats up from the pill
      if (P && t > TL.land && t < TL.land + 0.9) {
        const u = (t - TL.land) / 0.9;
        c.globalAlpha = cl((1 - u) * 2, 0, 1);
        c.font = `900 ${Math.round(27 * k)}px Nunito, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.lineWidth = 4 * k;
        c.lineJoin = 'round';
        c.strokeStyle = OL;
        const px = P.x + P.w * 0.55,
          py = P.y - P.h * 0.6 - (N.rm ? 0 : eOut(u) * 26 * k);
        c.strokeText(N.all ? '6 / 6 !' : '+1', px, py);
        c.fillStyle = '#ffd76e';
        c.fillText(N.all ? '6 / 6 !' : '+1', px, py);
      }
      c.restore();
      if (t >= TL.end || now() - N.wall > 6000) eggFinish();
    } catch (e) {
      console.warn('anim_more egg', e);
      eggFinish();
    }
  }
  const _mapEgg = mapEgg;
  mapEgg = function (k) {
    const had = !!(ADV.eggs || {})[k];
    const r = _mapEgg.apply(this, arguments);
    try {
      if (!had && k !== 'star' && k !== 'konami' && (ADV.eggs || {})[k] && MAPEGG[k] && !MAP.amp) {
        if (MAP.ame) eggFinish();
        eggStart(k);
      }
    } catch (e) {}
    return r;
  };
  const _mapEggs = mapEggs;
  const _eggs = () => _mapEggs();
  mapEggs = function () {
    if (MAP.ame && !MAP.ame.landed) return; // (the count goes up when the egg lands in the pill)
    const r = _mapEggs.apply(this, arguments);
    eggGold();
    return r;
  };
  // all six secrets found: the pill stays gold, with a crown
  function eggGold() {
    const el = $('#mapeggs');
    if (!el) return;
    const all = eggCount() >= 6;
    el.classList.toggle('am-gold', all);
    if (all && !/👑/.test(el.textContent)) el.textContent += ' 👑';
  }

  /* =====================================================================================================
   * a full-screen overlay canvas for the effects drawn over HTML (grimoire sparkles, result medals)
   * ===================================================================================================== */
  const FX = { cv: null, c: null, parts: [], jobs: [], raf: 0, last: 0, dpr: 1 };
  function fxEnsure() {
    if (!FX.cv) {
      const cv = document.createElement('canvas');
      cv.id = 'amfx';
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText =
        'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9000';
      document.body.append(cv);
      FX.cv = cv;
      FX.c = cv.getContext('2d');
    }
    const d = Math.min(2, window.devicePixelRatio || 1),
      w = Math.round(innerWidth * d),
      h = Math.round(innerHeight * d);
    if (FX.cv.width !== w || FX.cv.height !== h) {
      FX.cv.width = w;
      FX.cv.height = h;
    }
    FX.dpr = d;
  }
  function fxJob(fn) {
    fxEnsure();
    FX.jobs.push(fn);
    if (!FX.raf) {
      FX.last = now();
      FX.raf = requestAnimationFrame(fxLoop);
    }
  }
  function fxLoop() {
    const t = now();
    let dt = (t - FX.last) / 1000;
    FX.last = t;
    if (!(dt >= 0) || dt > 0.1) dt = 0.016;
    fxEnsure();
    const c = FX.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, FX.cv.width, FX.cv.height);
    c.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
    FX.jobs = FX.jobs.filter(fn => {
      try {
        return fn(dt, c) !== false;
      } catch (e) {
        return false;
      }
    });
    stepParts(FX.parts, dt);
    drawParts(c, FX.parts);
    if (FX.jobs.length || FX.parts.length) FX.raf = requestAnimationFrame(fxLoop);
    else {
      FX.raf = 0;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, FX.cv.width, FX.cv.height);
    }
  }
  function burstAt(x, y, cols, n, sp, o) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU2 + R(-0.2, 0.2),
        v = R(sp * 0.6, sp);
      // (outlined little stars: the light "spark" alone vanishes on the parchment)
      emit(
        FX.parts,
        x,
        y,
        Object.assign(
          {
            k: i % 3 === 2 ? 'spark' : 'star',
            c: cols[i % cols.length],
            vx: Math.cos(a) * v,
            vy: Math.sin(a) * v,
            g: i % 3 === 2 ? 0 : 260,
            s: i % 3 === 2 ? R(2.5, 4.5) : R(3.5, 5.5),
            l: 0.7,
            L: 0.7,
          },
          o || {}
        )
      );
    }
  }
  // CSS for the tags, the glow and the medals' row
  {
    const st = document.createElement('style');
    st.textContent = `
.mapeggs.am-gold{background:linear-gradient(180deg,#ffe9a0,#e0a830);color:#3a1a08;border-color:#fff3c0;box-shadow:0 0 10px rgba(255,215,110,.7)}
.bgpanel.am-compact{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;text-align:left;padding:10px 12px}
.bgpanel.am-compact>h2{grid-column:1/-1;margin:0 0 2px;text-align:center}
.bgpanel.am-compact>.bgrobe{grid-column:1;grid-row:2/span 3;width:auto;height:min(118px,40vh);margin:0}
.bgpanel.am-compact>p{grid-column:2;margin:2px 0;font-size:12px;line-height:1.3}
.bgpanel.am-compact>.bgbtns{grid-column:2;margin-top:4px;justify-content:flex-start;gap:5px}
.bgpanel.am-compact>.bgbtns .btn{padding:4px 9px;font-size:12px;min-height:0}
.bgpanel.am-compact2>.bgrobe{height:min(96px,36vh)}
.bgpanel.am-compact2>p{font-size:11px}
.am-new{box-shadow:0 0 0 3px #ffe48a,0 0 14px 3px rgba(255,220,120,.85)!important;animation:amGlow 1.6s ease-in-out infinite}
@keyframes amGlow{50%{box-shadow:0 0 0 3px #ffe48a,0 0 5px 1px rgba(255,220,120,.45)}}
.am-newtag{position:absolute;top:-8px;left:-7px;z-index:3;pointer-events:none;padding:1px 6px 2px;border-radius:9px;background:#ff4d6d;
 border:2px solid #3a1020;color:#fff;font:900 10px/1.1 Nunito,sans-serif;white-space:nowrap;transform:rotate(-10deg);box-shadow:0 2px 0 #0004}
.wandb .am-newtag{top:auto;bottom:-13px;left:50%;margin-left:-23px;font-size:9px;padding:0 4px 1px}
.wandb.am-tagtop .am-newtag{top:-13px;bottom:auto}
@media (prefers-reduced-motion: reduce){.am-new{animation:none}}
`;
    document.head.append(st);
  }

  /* =====================================================================================================
   * 3. GRIMOIRE: the drawings and wands won since last time pop and keep a "Nouveau !" tag
   * ===================================================================================================== */
  let GR = null;
  function grSeen() {
    if (!ADV.amSeen || typeof ADV.amSeen !== 'object') {
      // first run of this version: what is already there counts as seen
      ADV.amSeen = {
        s: SYMS.filter(S => unlocked(S.k)).map(S => S.k),
        w: WANDS.filter(W2 => wandOwned(W2.id)).map(W2 => W2.id),
      };
      save();
    }
    ADV.amSeen.s = ADV.amSeen.s || [];
    ADV.amSeen.w = ADV.amSeen.w || [];
    return ADV.amSeen;
  }
  function grNew() {
    const S = grSeen();
    return {
      s: SYMS.filter(x => unlocked(x.k) && !S.s.includes(x.k)).map(x => x.k),
      w: WANDS.filter(x => wandOwned(x.id) && !S.w.includes(x.id)).map(x => x.id),
    };
  }
  function grEls() {
    const out = [];
    if (!GR) return out;
    for (const k of GR.s) {
      const b = document.querySelector(`#palette .sym[data-k="${k}"]`);
      if (b) out.push({ b, id: 's:' + k });
    }
    const btns = [...document.querySelectorAll('#wandsel .wandb')];
    for (const id of GR.w) {
      const i = WANDS.findIndex(x => x.id === id),
        b = btns[i];
      if (b) out.push({ b, id: 'w:' + id });
    }
    return out;
  }
  // (re)put the tags on the buttons (the palette and the wands are rebuilt often)
  function grDecorate() {
    if (!GR) return;
    for (const { b, id } of grEls()) {
      if (GR.done[id]) continue;
      b.classList.add('am-new');
      b.dataset.amid = id;
      if (!b.querySelector('.am-newtag')) {
        const tg = document.createElement('span');
        tg.className = 'am-newtag';
        tg.textContent = 'Nouveau !';
        tg.setAttribute('aria-hidden', 'true');
        if (GR.popped[id] == null && !GR.late) tg.style.opacity = '0'; // (it pops in with its button)
        b.append(tg);
      }
      // (a wand's tag goes under it, or over it when the row wraps and another wand is right under it)
      if (b.classList.contains('wandb')) {
        const r = b.getBoundingClientRect(),
          below = [...document.querySelectorAll('#wandsel .wandb')].some(o => {
            const q = o.getBoundingClientRect();
            return (
              o !== b &&
              q.top > r.bottom - 2 &&
              q.top < r.bottom + 30 &&
              q.left < r.right &&
              q.right > r.left
            );
          });
        b.classList.toggle('am-tagtop', false); // (always under it: over it, it covered the row's label)
        void below;
      }
      if (GR.io && !b.amObs) {
        b.amObs = 1;
        GR.io.observe(b);
      }
    }
  }
  function grStart() {
    if (GR) return;
    const n = grNew();
    if (!n.s.length && !n.w.length) return;
    GR = { s: n.s, w: n.w, done: {}, vis: {}, popped: {}, next: 0, t0: now(), rm: reduced() };
    try {
      GR.io = new IntersectionObserver(
        es => {
          for (const e of es)
            if (e.isIntersecting && e.intersectionRatio > 0.6 && e.target.dataset.amid)
              GR && (GR.vis[e.target.dataset.amid] = 1);
        },
        { threshold: [0, 0.6, 1] }
      );
    } catch (e) {
      GR.io = null;
    }
    grDecorate();
    const G0 = GR;
    fxJob(dt => grTick(G0, dt));
  }
  // the one-time pops: once the book is open and each button is in view, one after the other
  function grTick(G0, dt) {
    if (GR !== G0) return false;
    const tt = (now() - G0.t0) / 1000,
      cover = $('#cover');
    if (tt > 20) {
      // (nothing left to show after a while: the tags stay, without their pop)
      G0.late = true;
      for (const { b } of grEls()) {
        const tg = b.querySelector('.am-newtag');
        if (tg) tg.style.opacity = '';
      }
      return false;
    }
    if (cover && !cover.hidden) {
      G0.ready = null;
      return true; // (the book is still opening)
    }
    if (G0.ready == null) G0.ready = tt + 0.25;
    if (tt < G0.ready) return true;
    let pending = 0;
    for (const { b, id } of grEls()) {
      if (G0.done[id] || G0.popped[id] === -1) continue;
      pending++;
      const r = b.getBoundingClientRect(),
        inView = G0.io ? G0.vis[id] : r.top >= 0 && r.bottom <= innerHeight;
      if (G0.popped[id] == null && inView && tt >= G0.next) {
        G0.popped[id] = tt;
        G0.next = tt + 0.24;
        const i = Object.keys(G0.popped).length - 1;
        au((t1, A) => {
          A.bell(84 + ((i * 3) % 14), t1, 0.6, 0.22);
          A.harp(72 + ((i * 3) % 14), t1, 0.7, 0.4);
        });
        if (!G0.rm)
          burstAt(
            r.left + r.width / 2,
            r.top + r.height / 2,
            ['#ffd76e', '#fff6c8', '#ff9de2', '#8fd8ff'],
            14,
            150
          );
      }
      const p0 = G0.popped[id];
      if (p0 != null) {
        const u = (tt - p0) / 0.5;
        if (u >= 1) {
          b.style.transform = '';
          const tg = b.querySelector('.am-newtag');
          if (tg) {
            tg.style.opacity = '';
            tg.style.transform = '';
          }
          G0.popped[id] = -1;
        } else if (G0.rm) {
          const tg = b.querySelector('.am-newtag');
          if (tg) tg.style.opacity = String(cl(u * 2, 0, 1));
        } else {
          const tg = b.querySelector('.am-newtag');
          b.style.transform = `scale(${(1 + 0.24 * Math.sin(u * Math.PI)).toFixed(3)}) rotate(${(Math.sin(u * Math.PI * 2) * 5).toFixed(2)}deg)`;
          if (tg) {
            tg.style.opacity = '';
            tg.style.transform = `rotate(-10deg) scale(${eElastic(cl(u * 1.4, 0, 1)).toFixed(3)})`;
          }
        }
      } else {
        const tg = b.querySelector('.am-newtag');
        if (tg) tg.style.opacity = '0'; // (the tag pops with the button)
      }
    }
    return pending > 0;
  }
  function grMark(id) {
    if (!GR || GR.done[id]) return;
    GR.done[id] = 1;
    const S = grSeen(),
      [kind, k] = id.split(':');
    if (kind === 's' && !S.s.includes(k)) S.s.push(k);
    if (kind === 'w' && !S.w.includes(k)) S.w.push(k);
    save();
    const b = document.querySelector(`[data-amid="${id}"]`);
    if (b) {
      b.classList.remove('am-new');
      b.style.transform = '';
      const tg = b.querySelector('.am-newtag');
      if (tg) tg.remove();
    }
  }
  function grStop() {
    if (!GR) return;
    // (only what was really shown: a drawing never scrolled into view stays new for next time)
    for (const id of GR.s.map(k => 's:' + k).concat(GR.w.map(k => 'w:' + k)))
      if (GR.popped[id] != null) grMark(id);
    try {
      if (GR.io) GR.io.disconnect();
    } catch (e) {}
    GR = null;
  }
  // using a new drawing (or holding a new wand) is enough to say it was seen
  document.addEventListener(
    'click',
    e => {
      if (!GR) return;
      const b = e.target.closest && e.target.closest('[data-amid]');
      if (b) grMark(b.dataset.amid);
    },
    true
  );
  const _openBook = openBook;
  openBook = function () {
    const r = _openBook.apply(this, arguments);
    try {
      if (typeof bookOpen === 'undefined' || bookOpen) grStart();
    } catch (e) {}
    return r;
  };
  const _closeBook = closeBook;
  closeBook = function () {
    try {
      grStop();
    } catch (e) {}
    return _closeBook.apply(this, arguments);
  };
  const grWrap = f =>
    function () {
      const r = f.apply(this, arguments);
      try {
        if (GR) grDecorate();
      } catch (e) {}
      return r;
    };
  buildPalette = grWrap(buildPalette);
  renderWands = grWrap(renderWands);

  /* =====================================================================================================
   * 4. BONUS CHALLENGE WON: the wizard twirls into the new robe (end panel's portrait)
   * ===================================================================================================== */
  const RB = { delay: 0.25, spin0: 0.45, swap: 1.038, land: 1.45, badge: 1.6, end: 2.7 };
  const RBR = { delay: 0.2, spin0: 0.3, swap: 0.6, land: 0.9, badge: 0.9, end: 1.8 };
  let ROBE = null;
  function robeStart() {
    const p = $('#bgpanel'),
      cv = p && p.querySelector('canvas.bgrobe');
    if (!cv || !BG_.B) return;
    const skin = BG_.B.skin,
      S = SKINS[skin],
      rm = reduced();
    const st = {
      cv,
      c: cv.getContext('2d'),
      skin,
      col: S.c,
      ic: S.ic,
      rm,
      TL: rm ? RBR : RB,
      t: -(rm ? RBR : RB).delay,
      last: now(),
      wall: now(),
      parts: [],
      fired: {},
    };
    ROBE = st;
    cv.style.cursor = 'var(--c-ptr)';
    robeFit(p, cv);
    cv.addEventListener('pointerdown', () => {
      if (st.t < st.TL.end - 0.3) {
        st.t = st.TL.end - 0.3;
        st.fired.all = 1;
        st.parts = [];
      }
    });
    const loop = () => {
      if (ROBE !== st || !cv.isConnected) return;
      const tn = now();
      let dt = (tn - st.last) / 1000;
      st.last = tn;
      if (!(dt >= 0) || dt > 0.1) dt = 0.016;
      try {
        robeFrame(st, dt);
      } catch (e) {
        st.t = st.TL.end;
      }
      if (st.t < st.TL.end && tn - st.wall < 8000) requestAnimationFrame(loop);
      else {
        st.t = st.TL.end;
        try {
          robeFrame(st, 0);
        } catch (e) {}
        ROBE = null;
      }
    };
    requestAnimationFrame(loop);
    robeFrame(st, 0);
  }
  // on a short screen (phone portrait) the panel overflowed and the portrait was scrolled out of view: put it beside
  // the text, smaller, and keep the panel's top in view
  function robeFit(p, cv) {
    if (p.scrollHeight <= p.clientHeight + 2) return;
    p.classList.add('am-compact');
    const fix = () => {
      if (p.scrollHeight > p.clientHeight + 2) p.classList.add('am-compact2');
      p.scrollTop = 0;
    };
    fix();
    setTimeout(fix, 60); // (after the game focuses its button, which scrolls the panel)
  }
  function robeFrame(st, dt) {
    st.t += dt;
    const { c, cv, TL, rm, col } = st,
      t = st.t,
      W = cv.width,
      H = cv.height,
      cx = W / 2,
      fy = H - 16,
      fire = q => (st.fired[q] || st.fired.all ? false : (st.fired[q] = 1));
    // the twirl: the wizard turns (squeezed sideways) faster and faster, swaps robes when edge-on, then lands
    let sx = 1,
      sy = 1,
      hop = 0,
      newOn = t >= TL.swap,
      alphaNew = 1;
    if (!rm) {
      if (t > TL.spin0 && t < TL.land) {
        const u = (t - TL.spin0) / (TL.land - TL.spin0);
        sx = Math.cos((u * u * 3.5 + u * 0.5) * Math.PI); // two turns, faster and faster (edge-on at u ≈ 0.59: the swap)
        hop = Math.sin(u * Math.PI) * 18;
      } else if (t >= TL.land) {
        const w = t - TL.land;
        sy = 1 - 0.14 * Math.exp(-w * 7) * Math.cos(w * 18);
        sx = 1 / Math.sqrt(Math.max(0.6, sy));
      }
    } else alphaNew = cl((t - TL.spin0) / (TL.swap - TL.spin0), 0, 1);
    if (t >= TL.swap && fire('swap')) {
      au((t1, A) => {
        A.bell(96, t1, 0.9, 0.3);
        [72, 76, 79, 84, 88].forEach((m, i) => A.harp(m, t1 + i * 0.05, 1, 0.5));
      });
      if (!rm)
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU2;
          emit(st.parts, cx, fy - 95, {
            c: i % 2 ? col : '#fff3b0',
            vx: Math.cos(a) * 160,
            vy: Math.sin(a) * 160,
            s: R(2.5, 4),
            l: 0.5,
            L: 0.5,
          });
        }
    }
    if (t >= TL.spin0 && fire('spin'))
      au((t1, A) =>
        [60, 64, 67, 72, 76, 79, 84].forEach((m, i) => A.harp(m, t1 + i * 0.075, 0.6, 0.3))
      );
    if (t >= TL.land && fire('land')) {
      au((t1, A) => A.thump(t1, 150, 70, 0.18, 0.2));
      if (!rm)
        // confetti from his feet and sides, thrown outwards (none over his face), bright colours only
        for (let i = 0; i < 34; i++) {
          const d = i % 2 ? 1 : -1;
          emit(st.parts, cx + d * R(44, 62), fy - R(4, 50), {
            k: 'confetti',
            c: [shade(col, 0.25), '#ffd76e', '#fff3b0', '#ff9de2'][i % 4],
            vx: d * R(40, 150),
            vy: R(-240, -100),
            g: 300,
            s: R(2.4, 3.6),
            l: R(1, 1.5),
            L: 1.5,
            vr: R(-9, 9),
          });
        }
    }
    if (t >= TL.badge && fire('badge')) au((t1, A) => A.bell(103, t1, 0.6, 0.22));
    // sparkles that spiral around the wizard while he turns
    if (!rm && !st.fired.all && t > 0 && t < TL.land + 0.2 && Math.random() < 0.9) {
      const a = t * 9 + Math.random() * TAU2,
        r = 52 * (1 - cl((t - TL.spin0) / (TL.land - TL.spin0), 0, 1) * 0.35);
      emit(st.parts, cx + Math.cos(a) * r, fy - 20 - Math.random() * 150, {
        c: Math.random() < 0.6 ? col : '#fff3b0',
        vy: -R(20, 60),
        s: R(2, 3.5),
        l: 0.6,
        L: 0.6,
      });
    }
    stepParts(st.parts, dt);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    // a soft glow of the robe's colour behind him
    const gl = rm
      ? alphaNew
      : cl(t / 0.4, 0, 1) * (t < TL.land ? 1 : 0.35 + 0.65 * Math.exp(-(t - TL.land) * 2));
    if (gl > 0) {
      const g = c.createRadialGradient(cx, fy - 95, 4, cx, fy - 95, 105);
      g.addColorStop(0, hexA(col, 0.55 * gl));
      g.addColorStop(1, hexA(col, 0));
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }
    const wiz = (skin, a) => {
      c.save();
      c.globalAlpha = a;
      c.translate(cx, fy - hop);
      c.scale(sx, sy);
      bgWiz(c, 0, 0, 1.15, Math.max(0, t), skin);
      c.restore();
    };
    if (rm) {
      if (alphaNew < 1) wiz(null, 1 - alphaNew);
      if (alphaNew > 0) wiz(st.skin, alphaNew);
    } else wiz(newOn ? st.skin : null, 1);
    drawParts(c, st.parts);
    // the robe's badge pops at his side
    const bu = (t - TL.badge) / 0.5;
    if (bu > 0) {
      const s2 = rm ? 1 : eElastic(cl(bu, 0, 1)),
        bx = cx + 64,
        by = 44 + (rm ? 0 : Math.sin(t * 3) * 2);
      c.save();
      c.globalAlpha = rm ? cl(bu * 2, 0, 1) : 1;
      c.translate(bx, by);
      c.scale(s2, s2);
      c.fillStyle = '#ffe08a';
      c.strokeStyle = '#5a3410';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 19, 0, TAU2);
      c.fill();
      c.stroke();
      c.fillStyle = col;
      c.beginPath();
      c.arc(0, 0, 13.5, 0, TAU2);
      c.fill();
      c.font = '17px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText(st.ic, 0, 1);
      c.restore();
    }
  }
  function hexA(h, a) {
    const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
    if (!m) return `rgba(255,215,110,${a})`;
    const n = parseInt(m[1], 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }
  {
    const _bgPanel = bgPanel;
    bgPanel = function (kind, res) {
      ROBE = null;
      const r = _bgPanel.apply(this, arguments);
      try {
        if (kind === 'end' && res && res.win && res.newRobe) robeStart();
      } catch (e) {}
      return r;
    };
  }

  /* =====================================================================================================
   * 5. RESULT SCREEN: the "Intouchable" / "Sang-froid" badges won are stamped in as medals beside the stars
   * ===================================================================================================== */
  const MEDAL = {
    nohit: { ic: '🛡️', n: 'Intouchable', c: '#3f86d8', d: '#24508f' },
    cool: { ic: '❄️', n: 'Sang-froid', c: '#2f8fc8', d: '#1d5a86' },
  };
  let RES = null;
  function resStart(list) {
    const st = { list, t0: now(), go: null, rm: reduced(), fired: {}, skip: false };
    RES = st;
    fxJob(dt => resTick(st, dt));
  }
  const resShown = () => {
    const el = $('#scr-result');
    return el && !el.hidden && !menuEl.hidden;
  };
  function resTick(st, dt) {
    if (RES !== st || !resShown()) {
      if (RES === st) RES = null;
      return false;
    }
    const tt = (now() - st.t0) / 1000,
      rl = document.getElementById('relic');
    // after the stars have popped, and never under a relic scene (it plays first, the medals wait for it)
    if (st.go == null) {
      if (tt < 1.0 || (rl && !rl.hidden)) return true;
      st.go = tt + 0.15;
    }
    const t = tt - st.go,
      sb = $('#res-stars');
    if (!sb) return false;
    const r = sb.getBoundingClientRect(),
      sub = $('#res-sub'),
      subTop =
        sub && !sub.hidden && sub.textContent
          ? sub.getBoundingClientRect().top
          : r.bottom + r.height,
      // (its ribbons end above the text under the stars; the badge's name is in that text)
      size = cl(
        Math.min(r.height * 1.1, ((subTop - 3 - (r.top + r.height * 0.5)) / 1.2) * 2),
        30,
        90
      ),
      gap = size * 0.35,
      c = FX.c,
      n = st.list.length,
      spots = [];
    if (n === 2) spots.push([r.left - gap - size / 2, 0], [r.right + gap + size / 2, 1]);
    else spots.push([r.right + gap + size / 2, 0]);
    const cy = r.top + r.height * 0.5;
    st.list.forEach((k, i) => {
      const M = MEDAL[k],
        at = i * 0.45,
        u = st.skip ? 1 : (t - at) / 0.4,
        x = cl(spots[i][0], size / 2 + 6, innerWidth - size / 2 - 6);
      if (u <= 0) return;
      if (u >= 1 && !st.fired[k]) {
        st.fired[k] = 1;
        if (!st.skip) {
          au((t1, A) => {
            A.thump(t1, 140, 60, 0.2, 0.28);
            A.bell(i ? 91 : 88, t1 + 0.02, 0.9, 0.3);
            A.harp(i ? 79 : 76, t1 + 0.02, 1, 0.5);
          });
          if (!st.rm) burstAt(x, cy, ['#ffd76e', M.c, '#fff6c8'], 16, 190);
        }
      }
      let sc, a, rot;
      if (st.rm) {
        sc = 1;
        a = cl(u, 0, 1);
        rot = 0;
      } else {
        const e = cl(u, 0, 1);
        sc =
          e < 1
            ? 2.4 - 1.4 * eIn(e)
            : 1 + 0.12 * Math.exp(-(t - at - 0.4) * 9) * Math.cos((t - at - 0.4) * 30);
        a = cl(e * 2.5, 0, 1);
        rot = e < 1 ? -0.5 * (1 - e) : Math.sin((t - at) * 2) * 0.04;
      }
      drawMedal(c, x, cy, size, sc, rot, a, M, st.rm ? 0 : t - at - 0.4);
    });
    return true;
  }
  function drawMedal(c, x, y, size, sc, rot, a, M, shineT) {
    const R0 = size / 2;
    c.save();
    c.globalAlpha = a;
    c.translate(x, y);
    c.rotate(rot);
    c.scale(sc, sc);
    // two ribbon tails
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * R0 * 0.15, R0 * 0.3);
      c.lineTo(d * R0 * 0.7, R0 * 1.05);
      c.lineTo(d * R0 * 0.45, R0 * 0.95);
      c.lineTo(d * R0 * 0.3, R0 * 1.2);
      c.lineTo(-d * R0 * 0.25, R0 * 0.4);
      c.closePath();
      c.fillStyle = d < 0 ? M.d : M.c;
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 2;
      c.lineJoin = 'round';
      c.stroke();
    }
    // the gold disc with a notched rim
    c.beginPath();
    for (let i = 0; i < 32; i++) {
      const an = (i / 32) * TAU2,
        rr = R0 * (i % 2 ? 0.93 : 1);
      c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    c.fillStyle = '#ffd76e';
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 2.5;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, R0 * 0.72, 0, TAU2);
    c.fillStyle = M.c;
    c.fill();
    c.strokeStyle = '#a8781e';
    c.lineWidth = 2;
    c.stroke();
    c.font = `${Math.round(R0 * 0.8)}px sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.save();
    c.shadowColor = 'rgba(10,20,60,.9)';
    c.shadowBlur = R0 * 0.12;
    c.fillStyle = '#fff';
    c.fillText(M.ic, 0, R0 * 0.04);
    c.restore();
    // a gleam crossing it once
    if (shineT > 0 && shineT < 0.6) {
      c.save();
      c.beginPath();
      c.arc(0, 0, R0, 0, TAU2);
      c.clip();
      c.globalCompositeOperation = 'lighter';
      const gx = -R0 * 1.4 + (shineT / 0.6) * R0 * 2.8,
        g = c.createLinearGradient(gx - R0 * 0.3, -R0, gx + R0 * 0.3, R0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,.6)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(-R0, -R0, R0 * 2, R0 * 2);
      c.restore();
    }
    c.restore();
  }
  // a click or a key while they land: they are all there at once
  window.addEventListener(
    'pointerdown',
    () => {
      if (RES && RES.go != null) RES.skip = true;
    },
    true
  );
  window.addEventListener(
    'keydown',
    () => {
      if (RES && RES.go != null) RES.skip = true;
    },
    true
  );
  {
    const _showResult = showResult;
    showResult = function (win) {
      RES = null;
      const r = _showResult.apply(this, arguments);
      try {
        const L = [];
        if (win && G.noHit && G.newBadge) L.push('nohit');
        if (win && G.cool && G.newCool) L.push('cool');
        if (L.length) resStart(L);
      } catch (e) {}
      return r;
    };
  }

  // the baselines are taken at load: with a save from before this version everything already won counts as shown,
  // and a new player's first wins are celebrated even if the map or the grimoire was not opened before them
  try {
    rec();
    grSeen();
  } catch (e) {}
})();
