/* Scribble Wizards — art-micro.js
   5.0.0 art: medals on the map and micro-animations everywhere (cards, title, result, hard switch, wave tab, grimoire, bonus games, iris, hearts). */
/* ---------- art: micro animations ---------- */
// Medals and micro-animations everywhere (numbers as in the 5.0.0 catalogue):
//   1-2 the level card's drawn medals (and tiny ones under the stars of the nodes), 3 the card pops in, 4 « Jouer »
//   breathes on a level not won yet, 5 the medals' help bubble, 6 a golden ring when Titi arrives on a level;
//   7 twinkles around the title logo, 8 the Solo counter counts up; 9-10 the result's stars burst, its title's letters
//   jump (or droop on a defeat); 11 the Normal / Hard switch; 12 the wave tab bounces in; 13-14 the grimoire's added
//   drawing flies to the circle, the magic meter bumps; 15-16 the bonus games' end confetti / « no-no », the robe
//   bobs; 17-18 an iris opens on a level, a bonus game or the map; 19-21 a lost heart cracks, a healed one pops back,
//   the last one beats.
// Nothing blocks input (the overlay canvas ignores the pointer), everything is short and becomes a fade with
// prefers-reduced-motion. AM2.irisSkip(L) says which levels open with their own scene (no iris).
// mapCard, renderLevels, mapBonusDraw, mapDraw, showScr, showResult, startLevel, bonusStart, updUI, renderLayers,
// renderMana, bgPanel and drawHUD are wrapped.
const AM2 = {};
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
  const eOut = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3));
  const eBack = u =>
    u <= 0 ? 0 : u >= 1 ? 1 : 1 + 3.2 * Math.pow(u - 1, 3) + 2.2 * Math.pow(u - 1, 2);
  const R = (a, b) => a + Math.random() * (b - a);
  const now = () => performance.now();
  const OL = '#1a1030';
  // f wrapped: before(args) runs first, after(args, pre, result) once f has run (errors in either are swallowed)
  const wrap = (f, after, before) =>
    function () {
      let pre;
      try {
        if (before) pre = before.apply(this, arguments);
      } catch (e) {}
      const r = f.apply(this, arguments);
      try {
        if (after) after.call(this, arguments, pre, r);
      } catch (e) {}
      return r;
    };

  /* ---------------- shared: particles + a full-screen overlay canvas (pointer-events: none) ---------------- */
  function emit(L, x, y, o) {
    if (L.length > 200) return;
    L.push(
      Object.assign(
        {
          x,
          y,
          vx: 0,
          vy: 0,
          g: 0,
          l: 0.6,
          L: 0.6,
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
      if (p.k === 'confetti') {
        p.vx *= 1 - Math.min(1, dt * 1.4);
        p.vy = Math.min(p.vy, 120);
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
      const a = cl(p.l / Math.min(0.3, p.L), 0, 1);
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
      } else if (p.k === 'glyph') {
        c.fillStyle = '#fff'; // (an emoji takes the fill's alpha: never a leftover translucent one)
        c.font = `${Math.round(s)}px sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(p.ch, 0, 0);
      } else if (p.k === 'heartbit') {
        c.fillStyle = p.c;
        c.strokeStyle = OL;
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(0, -s);
        c.lineTo(s * 0.9, -s * 0.2);
        c.lineTo(0, s);
        c.lineTo(-s * 0.4, 0);
        c.closePath();
        c.fill();
        c.stroke();
      } else {
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(0, 0, s, 0, TAU2);
        c.fill();
      }
      c.restore();
    }
  }
  const FX = { cv: null, c: null, parts: [], jobs: [], raf: 0, last: 0, dpr: 1 };
  function fxEnsure() {
    if (!FX.cv) {
      const cv = document.createElement('canvas');
      cv.id = 'am2fx';
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText =
        'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9001';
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
  function burst(x, y, cols, n, sp, o) {
    if (reduced()) return;
    fxEnsure();
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU2 + R(-0.2, 0.2),
        v = R(sp * 0.55, sp);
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
            s: i % 3 === 2 ? R(2.5, 4.2) : R(3, 5),
            l: 0.65,
            L: 0.65,
          },
          o || {}
        )
      );
    }
    fxJob(() => false); // (just wakes the loop up; the particles keep it running)
  }
  const rectC = el => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2, r];
  };
  // re-trigger a CSS animation class
  function kick(el, cls, ms) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el['_am2' + cls]);
    el['_am2' + cls] = setTimeout(() => el.classList.remove(cls), ms || 900);
  }

  /* ---------------- the CSS of every DOM micro-animation ---------------- */

  /* =====================================================================================================
   * 1-2. MEDALS: the level's achievements drawn as medals (card + map nodes)
   * ===================================================================================================== */
  const MED = {
    nohit: {
      ic: '🛡️',
      n: 'Intouchable',
      c: '#3f86d8',
      d: '#24508f',
      tip: 'Finis ce niveau sans être touché une seule fois.',
    },
    cool: {
      ic: '❄️',
      n: 'Sang-froid',
      c: '#2f8fc8',
      d: '#1d5a86',
      tip: 'Finis ce niveau sans que ta baguette explose.',
    },
  };
  // a medal (gold disc, notched rim, coloured centre, ribbons), or its grey silhouette when it is not won yet
  function drawMedal(c, x, y, size, M, got) {
    const R0 = size / 2,
      gold = got ? '#ffd76e' : '#8a8498',
      mid = got ? M.c : '#5d5872',
      dk = got ? M.d : '#45405a';
    c.save();
    c.translate(x, y);
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(d * R0 * 0.15, R0 * 0.3);
      c.lineTo(d * R0 * 0.7, R0 * 1.05);
      c.lineTo(d * R0 * 0.45, R0 * 0.95);
      c.lineTo(d * R0 * 0.3, R0 * 1.2);
      c.lineTo(-d * R0 * 0.25, R0 * 0.4);
      c.closePath();
      c.fillStyle = d < 0 ? dk : mid;
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = Math.max(1, size * 0.04);
      c.lineJoin = 'round';
      c.stroke();
    }
    c.beginPath();
    for (let i = 0; i < 28; i++) {
      const an = (i / 28) * TAU2,
        rr = R0 * (i % 2 ? 0.92 : 1);
      c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
    }
    c.closePath();
    c.fillStyle = gold;
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = Math.max(1.2, size * 0.05);
    c.stroke();
    c.beginPath();
    c.arc(0, 0, R0 * 0.7, 0, TAU2);
    c.fillStyle = mid;
    c.fill();
    c.font = `${Math.round(R0 * 0.85)}px sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    if (got) {
      c.shadowColor = 'rgba(10,20,60,.9)';
      c.shadowBlur = R0 * 0.15;
      c.fillText(M.ic, 0, R0 * 0.05);
    } else {
      // the silhouette: a dark shape of the glyph
      c.globalAlpha = 0.55;
      c.filter = 'grayscale(1) brightness(.35)';
      c.fillText(M.ic, 0, R0 * 0.05);
      c.filter = 'none';
    }
    if (got) {
      c.shadowBlur = 0;
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.beginPath();
      c.ellipse(-R0 * 0.45, -R0 * 0.5, R0 * 0.18, R0 * 0.09, -0.7, 0, TAU2);
      c.fill();
    }
    c.restore();
  }
  // which medals a level has, in the current mode (same rules as the game's mapCard)
  function medalsOf(L) {
    const hard = ADV.hard && hardUnlocked() && !L.secret;
    return {
      nohit: !!((hard ? ADV.hnohit : ADV.nohit) || {})[L.id],
      cool: !!((hard ? ADV.hcool : ADV.cool) || {})[L.id],
    };
  }
  // 1. the card: two drawn medals replace the "Intouchable" / "Sang-froid" text pills; grey when not won;
  //    a tap / hover tells what to do to win it
  function cardMedals(el, L) {
    const s = el.querySelector('.mc-s');
    if (!s) return;
    s.querySelectorAll('.mc-nh').forEach(x => x.remove());
    const got = medalsOf(L),
      row = document.createElement('div');
    row.className = 'am2-medals';
    let k = 0;
    for (const key of ['nohit', 'cool']) {
      const M = MED[key],
        b = document.createElement('button');
      b.type = 'button';
      b.className = 'am2-medal ' + (got[key] ? 'on' : 'off');
      b.title = M.n + (got[key] ? ' : gagné !' : ' : ' + M.tip);
      b.setAttribute('aria-label', b.title);
      const cv = document.createElement('canvas'),
        d = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      cv.width = 34 * d;
      cv.height = 40 * d;
      const c = cv.getContext('2d');
      c.scale(d, d);
      drawMedal(c, 17, 16, 30, M, got[key]);
      if (got[key]) cv.style.animationDelay = 0.12 + k++ * 0.12 + 's';
      const sp = document.createElement('span');
      sp.textContent = M.n;
      b.append(cv, sp);
      const tip = e => {
        e.stopPropagation();
        row.querySelectorAll('.am2-tip').forEach(x => x.remove());
        const t = document.createElement('div');
        t.className = 'am2-tip';
        t.textContent = got[key]
          ? M.n +
            ' : gagné ! ' +
            (key === 'nohit' ? 'Pas touché une seule fois.' : 'La baguette n’a jamais explosé.')
          : M.tip;
        row.append(t); // (centred on the row: it stays inside the card)
        setTimeout(() => t.remove(), 2600);
      };
      b.addEventListener('click', e => {
        tip(e);
        b.blur(); // (Entrée still means « Jouer » afterwards)
        try {
          if (MAP.cv) MAP.cv.focus({ preventScroll: true });
        } catch (e2) {}
      });
      b.addEventListener('mouseenter', tip);
      b.addEventListener('mouseleave', () =>
        row.querySelectorAll('.am2-tip').forEach(x => x.remove())
      );
      row.append(b);
    }
    s.after(row);
  }
  // 2. the map nodes: the medals won show as two tiny medals under the star row (close view only)
  const pipCache = {};
  function pip(key) {
    if (pipCache[key]) return pipCache[key];
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d');
    drawMedal(c, 32, 26, 44, MED[key], true);
    return (pipCache[key] = cv);
  }
  function nodePips(c) {
    if (!ADV || !ADV.stars || (MAP.zk || 1) < 1.7) return;
    for (const id of MAPORD) {
      if (id === 'home') continue;
      const p = MAPN[id],
        L = mapLv(id);
      if (!L || !p || p[0] < -1000 || !mapOpen(id)) continue;
      if (id === 'l16' && MAP.rift < 0.6) continue;
      if (L.world > 0 && L.world < 3) {
        const f = MAP.fog.find(o => o.wi === L.world);
        if (f && f.lift < 0.6) continue;
      }
      const g = medalsOf(L),
        list = ['nohit', 'cool'].filter(k => g[k]);
      if (!list.length) continue;
      const r = L.boss ? 32 : 24;
      list.forEach((k, i) => {
        const x = p[0] + (list.length === 2 ? (i ? 8 : -8) : 0),
          y = p[1] + r + 30;
        c.drawImage(pip(k), x - 8, y - 6.5, 16, 16);
      });
    }
  }

  // 3-4-5. the card pops in for each new level, "Jouer" breathes on a level not won yet; the medals
  let cardKey = null;
  mapCard = wrap(mapCard, () => {
    const el = $('#mapcard');
    if (!el) return;
    if (el.hidden || el.style.visibility === 'hidden') {
      if (el.hidden) cardKey = null;
      return;
    }
    const L = MAP.near && !MAP.nearB && mapLv(MAP.near);
    if (L) cardMedals(el, L);
    if (L) {
      const b = el.querySelector('.mbtn');
      if (b && !(curStars()[L.id] || 0)) b.classList.add('am2-breathe');
    }
    const key = MAP.near || MAP.nearB;
    if (key !== cardKey) kick(el, 'am2-pop', 400);
    cardKey = key;
  });
  // (the card waits hidden during anim_more's shows: pop it when it comes back)
  const cardObs = () => {
    const el0 = $('#mapcard');
    if (!el0 || el0.amObs) return;
    el0.amObs = 1;
    new MutationObserver(() => {
      const el = $('#mapcard');
      if (el && el.style.visibility === 'hidden') cardKey = null;
      else if (el && !el.hidden && cardKey == null) {
        cardKey = MAP.near || MAP.nearB;
        kick(el, 'am2-pop', 400);
      }
    }).observe(el0, { attributes: true, attributeFilter: ['style', 'hidden'] }); // (the card only, not the whole page)
  };
  try {
    cardObs();
  } catch (e) {}
  renderLevels = wrap(renderLevels, () => cardObs());

  mapBonusDraw = wrap(mapBonusDraw, null, function (c) {
    nodePips(c);
  });

  /* 6. MAP: a golden ring and sparkles when Titi arrives on a level or a bonus building */
  let lastNear = null,
    pulses = [];
  mapDraw = wrap(mapDraw, () => {
    const key = MAP.near || MAP.nearB || null;
    if (key !== lastNear && key && !MAP.amp && !MAP.bnr) {
      const p = MAP.near ? MAPN[MAP.near] : (BONUS.find(B => B.id === MAP.nearB) || {}).pos;
      if (p && p[0] > -1000) {
        const r = MAP.near ? (mapLv(MAP.near).boss ? 32 : 24) : 30;
        pulses.push({ x: p[0], y: p[1] - (MAP.near ? 0 : 20), r, t0: MAP.t, parts: [] });
        if (!reduced())
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * TAU2;
            emit(
              pulses[pulses.length - 1].parts,
              p[0] + Math.cos(a) * r,
              p[1] + Math.sin(a) * r * 0.8 - (MAP.near ? 0 : 20),
              {
                c: i % 2 ? '#ffd76e' : '#fff6c8',
                vx: Math.cos(a) * 60,
                vy: Math.sin(a) * 50 - 20,
                s: 3,
                l: 0.45,
                L: 0.45,
              }
            );
          }
      }
    }
    lastNear = key;
    if (hardFx) {
      const b = hardFx;
      hardFx = null;
      requestAnimationFrame(() => hardBurst(b));
    }
    if (!pulses.length || !MAP.cv) return;
    const cv = MAP.cv,
      c = MAP.c,
      C = MAP.cam;
    if (!C) return;
    const fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      s = fit * (MAP.zk || 1);
    c.save();
    c.setTransform(s, 0, 0, s, cv.width / 2 - C.cx * s, cv.height / 2 - C.cy * s);
    pulses = pulses.filter(P => {
      const u = (MAP.t - P.t0) / 0.55;
      if (u >= 1 || u < 0) return false;
      stepParts(P.parts, Math.min(0.05, MAP.dt || 0.016));
      if (reduced()) {
        c.globalAlpha = 0.7 * (1 - u);
        c.strokeStyle = '#ffd76e';
        c.lineWidth = 4;
        c.beginPath();
        c.arc(P.x, P.y, P.r + 10, 0, TAU2);
        c.stroke();
        c.globalAlpha = 1;
        return true;
      }
      c.strokeStyle = `rgba(255,225,140,${0.9 * (1 - u)})`;
      c.lineWidth = 5 * (1 - u) + 1;
      c.beginPath();
      c.ellipse(
        P.x,
        P.y + P.r * 0.3,
        P.r + 6 + eOut(u) * 26,
        (P.r + 6 + eOut(u) * 26) * 0.55,
        0,
        0,
        TAU2
      );
      c.stroke();
      drawParts(c, P.parts);
      return true;
    });
    c.restore();
  });

  /* =====================================================================================================
   * 7-8. TITLE + SOLO SCREENS
   * ===================================================================================================== */
  // 7. little stars twinkle around the title's logo
  function twinkles() {
    const logo = document.querySelector('#scr-title .logo');
    if (!logo || logo.querySelector('.am2-tw')) return;
    if (getComputedStyle(logo).position === 'static') logo.style.position = 'relative';
    const spots = [
      [6, 18],
      [88, 10],
      [96, 62],
      [2, 70],
      [50, -4],
      [74, 92],
      [22, 94],
    ];
    spots.forEach(([x, y], i) => {
      const s = document.createElement('span');
      s.className = 'am2-tw';
      s.textContent = i % 3 === 1 ? '✧' : '✦';
      s.setAttribute('aria-hidden', 'true');
      s.style.left = x + '%';
      s.style.top = y + '%';
      s.style.fontSize = 18 + (i % 3) * 7 + 'px';
      s.style.animationDelay = (i * 0.37).toFixed(2) + 's';
      s.style.animationDuration = 2.2 + (i % 3) * 0.5 + 's';
      logo.append(s);
    });
  }
  twinkles();
  // 8. the "★ n / 48" of the Solo screen counts up
  function countUp(el, to, total) {
    if (!el || !(to > 0) || reduced()) return;
    const t0 = now(),
      dur = cl(0.25 + to * 0.02, 0.35, 0.9) * 1000;
    const tick = () => {
      if (!el.isConnected || $('#scr-solo').hidden) return;
      const u = cl((now() - t0) / dur, 0, 1),
        v = Math.round(eOut(u) * to);
      el.textContent = '★ ' + v + ' / ' + total;
      if (u < 1) requestAnimationFrame(tick);
      else kick(el, 'am2-bump', 500);
    };
    el.textContent = '★ 0 / ' + total;
    requestAnimationFrame(tick);
  }

  /* =====================================================================================================
   * 9-10. RESULT SCREEN + 17-18 screen transitions
   * ===================================================================================================== */
  let prevScr = null;
  showScr = wrap(
    showScr,
    args => {
      const id = args[0];
      if (id === 'title') twinkles();
      if (id === 'solo' && prevScr !== 'solo') {
        const el = $('#advstars');
        try {
          countUp(el, totalStars(), MAINLV().length * 3);
        } catch (e) {}
      }
      // 18. back to the map from a level: an iris opens on the map
      if (id === 'levels' && (prevScr === 'result' || prevScr === 'pause')) iris('#0b0820');
      prevScr = id;
    },
    () => {
      prevScr = typeof scrCur !== 'undefined' ? scrCur : prevScr;
    }
  );

  // 9. a sparkle burst on each star of the result as it pops; 10. the title's letters jump in / a defeat droops
  showResult = wrap(showResult, args => {
    const win = args[0],
      h = $('#res-title');
    if (h) {
      const txt = h.textContent;
      h.textContent = '';
      h.setAttribute('aria-label', txt);
      if (win) {
        [...txt].forEach((ch, i) => {
          const s = document.createElement('span');
          s.className = 'am2-let';
          s.setAttribute('aria-hidden', 'true');
          s.textContent = ch === ' ' ? '\u00a0' : ch;
          s.style.animationDelay = (i * 0.04).toFixed(2) + 's';
          h.append(s);
        });
      } else {
        const s = document.createElement('span');
        s.className = 'am2-sad';
        s.textContent = txt;
        h.append(s);
      }
    }
    if (!win) return;
    const spans = [...document.querySelectorAll('#res-stars span.on')];
    spans.forEach((sp, i) =>
      setTimeout(
        () => {
          if (!sp.isConnected || $('#scr-result').hidden) return;
          const [x, y] = rectC(sp), // (its centre: right even while it is still scaled down)
            r = { width: sp.offsetWidth };
          if (r.width < 2) return;
          burst(x, y, ['#ffd76e', '#fff6c8', '#ffb347'], 14, 150 + r.width);
          if (!reduced()) {
            const t0 = now();
            fxJob((dt, c) => {
              const u = (now() - t0) / 450;
              if (u >= 1) return false;
              c.strokeStyle = `rgba(255,225,140,${0.85 * (1 - u)})`;
              c.lineWidth = 4 * (1 - u) + 1;
              c.beginPath();
              c.arc(x, y, r.width * (0.35 + eOut(u) * 0.6), 0, TAU2);
              c.stroke();
              return true;
            });
          }
        },
        260 + i * 250
      )
    );
  });

  // 17-18. iris transitions: a circle opens on the new scene (start of a level, a bonus game, back to the map)
  function iris(col) {
    fxEnsure();
    const t0 = now(),
      rm = reduced(),
      D = rm ? 300 : 520;
    fxJob((dt, c) => {
      const u = (now() - t0) / D;
      if (u >= 1) return false;
      const W = innerWidth,
        H = innerHeight;
      c.save();
      c.fillStyle = col;
      if (rm) {
        c.globalAlpha = 1 - u;
        c.fillRect(0, 0, W, H);
      } else {
        const rr = Math.hypot(W, H) * 0.55 * eOut(u);
        c.beginPath();
        c.rect(0, 0, W, H);
        c.arc(W / 2, H / 2, Math.max(0.5, rr), 0, TAU2, true);
        c.fill('evenodd');
        // a thin golden rim on the opening circle
        c.strokeStyle = `rgba(255,215,110,${0.7 * (1 - u)})`;
        c.lineWidth = 4;
        c.beginPath();
        c.arc(W / 2, H / 2, Math.max(0.5, rr), 0, TAU2);
        c.stroke();
      }
      c.restore();
      return true;
    });
  }
  // 17 is skipped for a level that opens with its own scene: AM2.irisSkip(L) (default: the secret level, whose
  // stairs climb is its own entrance; add the 3D scenes' levels here)
  AM2.irisSkip = L => !!(L && L.secret);
  let lvT0 = -1e9;
  startLevel = wrap(startLevel, args => {
    lvT0 = now();
    let skip = false;
    try {
      skip = AM2.irisSkip(LEVELS[args[0]]);
    } catch (e) {}
    if (!skip) iris('#0b0820');
  });
  bonusStart = wrap(bonusStart, () => BG_ && BG_.on && iris('#0b0820'));

  /* 11. HARD-MODE SWITCH: the button squashes, skulls (or shields) spring out of it, a quick tint of the screen */
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('#hardbtn');
      if (!b || (typeof MAP !== 'undefined' && MAP.suck)) return;
      // (the switch rebuilds the map's picture, which takes a moment: the effect waits for the first new frame;
      //  and only if the mode really changed)
      const before = !!ADV.hard;
      setTimeout(() => {
        if (!!ADV.hard !== before) hardFx = b;
      }, 0);
    },
    true
  ); // (capture: read the mode before the game's own handler switches it)
  let hardFx = null;
  function hardBurst(b) {
    {
      if (typeof MAP !== 'undefined' && MAP.suck) return; // (the first time, the game's own vortex plays)
      const hard = !!ADV.hard;
      kick(b, 'am2-flip', 600);
      const [x, y] = rectC(b);
      if (!reduced()) {
        fxEnsure();
        for (let i = 0; i < 6; i++)
          emit(FX.parts, x + R(-30, 10), y - 10, {
            k: 'glyph',
            ch: hard ? '💀' : '🛡️',
            vx: R(-420, -60),
            vy: R(-640, -400),
            g: 650,
            s: R(28, 36),
            l: 1.15,
            L: 1.15,
            vr: R(-4, 4),
          });
        burst(
          x,
          y,
          hard ? ['#ff5a5a', '#ffb3b3', '#ffd76e'] : ['#8fd8ff', '#ffffff', '#ffd76e'],
          12,
          160
        );
      }
      const t0 = now();
      fxJob((dt, c) => {
        const u = (now() - t0) / 450;
        if (u >= 1) return false;
        c.fillStyle = hard
          ? `rgba(200,30,40,${0.22 * (1 - u)})`
          : `rgba(120,200,255,${0.18 * (1 - u)})`;
        c.fillRect(0, 0, innerWidth, innerHeight);
        return true;
      });
    }
  }

  /* 12. the wave tab bounces in when the next wave is ready */
  let waveWasHidden = true;
  updUI = wrap(updUI, () => {
    const b = $('#wave');
    if (!b) return;
    const hid = b.hidden || document.body.classList.contains('inmenu');
    if (!hid && waveWasHidden && now() - lvT0 > 600) kick(b, 'am2-in', 700); // (not under the opening iris)
    waveWasHidden = hid;
  });

  /* 13-14. GRIMOIRE: the new layer pops in the list, a star flies from the symbol to the circle; the meter bumps */
  let lastLayers = -1;
  const layerCount = () => {
    try {
      const w = CW();
      return w.layers.length + (w.saw || 0);
    } catch (e) {
      return -1;
    }
  };
  renderLayers = wrap(renderLayers, () => {
    const n = layerCount();
    if (n > lastLayers && lastLayers >= 0) {
      const lis = [...document.querySelectorAll('#layers li')];
      const li = lis[lis.length - 1];
      if (li) kick(li, 'am2-pop', 500);
      // the star flies only when a drawing was really added (not for a greyed-out one)
      if (lastSym && now() - lastSym.t < 400 && lastSym.b.isConnected) flyStar(lastSym.b);
    }
    lastSym = null;
    lastLayers = n;
  });
  // a little star flies from the symbol button that was clicked into the magic circle
  let lastSym = null;
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('#palette .sym, #palette2 .sym');
      if (b) lastSym = { b, t: now() };
    },
    true
  );
  function flyStar(b) {
    {
      if (reduced()) return;
      const cvEl = $('#cv');
      if (!cvEl) return;
      const [x0, y0] = rectC(b),
        [x1, y1, r1] = rectC(cvEl);
      if (r1.width < 10) return;
      const t0 = now(),
        P = [];
      fxJob((dt, c) => {
        const u = (now() - t0) / 240;
        stepParts(P, dt);
        drawParts(c, P);
        if (u >= 1) {
          if (!P.landed) {
            P.landed = 1;
            burst(x1, y1, ['#ffd76e', '#c39bff', '#fff6c8'], 10, 110);
          }
          return P.length > 0;
        }
        const e2 = eOut(u),
          mx = (x0 + x1) / 2,
          my = Math.min(y0, y1) - 60,
          x = (1 - e2) * (1 - e2) * x0 + 2 * (1 - e2) * e2 * mx + e2 * e2 * x1,
          y = (1 - e2) * (1 - e2) * y0 + 2 * (1 - e2) * e2 * my + e2 * e2 * y1;
        emit(P, x, y, { c: '#ffd76e', s: 2.6, l: 0.3, L: 0.3 });
        c.save();
        c.translate(x, y);
        c.globalCompositeOperation = 'lighter';
        const gl = c.createRadialGradient(0, 0, 1, 0, 0, 22);
        gl.addColorStop(0, 'rgba(255,230,150,.8)');
        gl.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = gl;
        c.beginPath();
        c.arc(0, 0, 22, 0, TAU2);
        c.fill();
        c.globalCompositeOperation = 'source-over';
        c.rotate(u * 8);
        starPath(c, 12 - 4 * u);
        c.fillStyle = '#ffd76e';
        c.fill();
        c.strokeStyle = OL;
        c.lineWidth = 1.6;
        c.stroke();
        c.restore();
        return true;
      });
    }
  }
  let lastCost = null;
  renderMana = wrap(renderMana, () => {
    const m = $('#mana');
    if (!m || m.hidden) return (lastCost = null);
    let cost = null;
    try {
      cost = spellCost(CW());
    } catch (e) {}
    if (lastCost != null && cost !== lastCost && !m.classList.contains('over'))
      kick(m, 'am2-bump2', 400);
    lastCost = cost;
  });

  /* 15-16. BONUS MINI-GAMES: a win throws confetti from the panel and "Bravo !" springs in; a miss shakes the panel;
     on the intro panel the wizard in the robe to win gently sways */
  bgPanel = wrap(bgPanel, args => {
    const kind = args[0],
      res = args[1],
      p = $('#bgpanel');
    if (!p) return;
    p.classList.remove('am2-win', 'am2-lose');
    if (kind === 'end' && res) {
      if (res.win) {
        p.classList.add('am2-win');
        if (!reduced()) {
          const r = p.getBoundingClientRect(),
            game = (typeof BG_ !== 'undefined' && BG_.cv && BG_.cv.getBoundingClientRect()) || {
              left: 0,
              top: 0,
              right: innerWidth,
              bottom: innerHeight,
            },
            P = [];
          // from just inside the panel's top edge, kept inside the game's picture (never in the phone's black bars)
          for (let i = 0; i < 70; i++)
            emit(P, r.left + R(0.08, 0.92) * r.width, r.top + 14, {
              k: 'confetti',
              c: ['#ffd76e', '#ff9de2', '#8fd8ff', '#7dd46a', '#c39bff', '#ffb347'][i % 6],
              vx: R(-150, 150),
              vy: R(-220, -60),
              g: 420,
              s: R(3, 5),
              l: R(1.3, 2.1),
              L: 2.1,
              vr: R(-9, 9),
            });
          fxJob((dt, c) => {
            stepParts(P, dt);
            c.save();
            c.beginPath();
            c.rect(game.left, game.top, game.right - game.left, game.bottom - game.top);
            c.clip();
            drawParts(c, P);
            c.restore();
            return P.length > 0;
          });
        }
      } else kick(p, 'am2-lose', 600);
    }
    if (kind === 'intro') {
      const rb = p.querySelector('canvas.bgrobe');
      if (rb) rb.classList.add('am2-bob');
    }
  });

  /* 19-21. HEARTS (fight HUD, top left): a lost heart cracks in two and falls, a healed heart pops back with sparkles,
     the last heart beats */
  let lastHearts = null,
    hb = [];
  drawHUD = wrap(drawHUD, () => {
    if (
      typeof G === 'undefined' ||
      G.mode !== 'arena' ||
      G.sub !== 'adv' ||
      typeof ctx === 'undefined'
    ) {
      lastHearts = null;
      return;
    }
    const h = G.hearts,
      t = now();
    if (lastHearts != null && h !== lastHearts) {
      if (h < lastHearts) for (let i = h; i < lastHearts; i++) hb.push({ i, k: 'lost', t0: t });
      else if (h === lastHearts + 1) hb.push({ i: h - 1, k: 'gain', t0: t });
    }
    lastHearts = h;
    const rm = reduced();
    // 21. the last heart beats (a soft glow), when there were more
    if (h === 1 && G.maxHearts > 1 && !G.over) {
      const u = (t / 1000) % 0.9,
        k = u < 0.12 ? u / 0.12 : u < 0.3 ? 1 - (u - 0.12) / 0.18 : 0;
      ctx.save();
      ctx.translate(46, 46);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
      g.addColorStop(0, `rgba(255,90,140,${0.55 * k})`);
      g.addColorStop(1, 'rgba(255,90,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, TAU2);
      ctx.fill();
      if (!rm) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.scale(1 + 0.14 * k, 1 + 0.14 * k);
        ctx.fillStyle = '#ff5f8f';
        heartPath(ctx, 44);
        ctx.fill();
      }
      ctx.restore();
    }
    hb = hb.filter(B => {
      const u = (t - B.t0) / (B.k === 'lost' ? 700 : 550);
      if (u >= 1 || u < 0) return false;
      ctx.save();
      ctx.translate(46 + B.i * 40, 46);
      if (B.k === 'lost') {
        if (rm) {
          ctx.globalAlpha = 1 - u;
          ctx.fillStyle = '#ff5f8f';
          heartPath(ctx, 44);
          ctx.fill();
        } else
          for (const d of [-1, 1]) {
            // each half falls and turns away
            ctx.save();
            ctx.globalAlpha = 1 - u * u;
            ctx.translate(d * u * 14, u * u * 40 - Math.sin(u * Math.PI) * 8);
            ctx.rotate(d * u * 0.9);
            ctx.beginPath();
            ctx.rect(d < 0 ? -30 : 0, -30, 30, 60);
            ctx.clip();
            ctx.fillStyle = '#ff5f8f';
            heartPath(ctx, 44);
            ctx.fill();
            ctx.strokeStyle = '#3a1020';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -14);
            ctx.lineTo(-4, -6);
            ctx.lineTo(3, 2);
            ctx.lineTo(-2, 12);
            ctx.stroke();
            ctx.restore();
          }
        if (u < 0.25) {
          ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - u / 0.25)})`;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, TAU2);
          ctx.fill();
        }
      } else {
        const s = rm ? 1 : 1 + 0.35 * Math.sin(Math.min(1, u * 1.6) * Math.PI) * (1 - u);
        ctx.scale(s, s);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = `rgba(255,200,220,${0.7 * (1 - u)})`;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, TAU2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = '#ff5f8f';
        heartPath(ctx, 44);
        ctx.fill();
        if (!rm)
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * TAU2 + u * 2,
              rr = 18 + u * 22;
            ctx.save();
            ctx.translate(Math.cos(a) * rr, Math.sin(a) * rr);
            ctx.globalAlpha = 1 - u;
            starPath(ctx, 4);
            ctx.fillStyle = '#fff3b0';
            ctx.fill();
            ctx.restore();
          }
      }
      ctx.restore();
      return true;
    });
  });
})();
