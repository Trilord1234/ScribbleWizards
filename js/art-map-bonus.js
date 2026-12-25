/* Scribble Wizards — art-map-bonus.js
   5.0.2 art: the bonus challenges appear on the map (camera, comet, rising building, "Nouveau !" tags). */
/* ---------- art: map bonus ---------- */
// The bonus challenges appear on the map: the first time the map is shown after one opens (the world's boss was
// beaten, or the choir was won for its bonus level), a short show plays: the camera frames the beaten boss and the
// bonus spot, a comet of the world's flavour (leaves, ice crystals, embers, stars, feathers, purple wisps) flies from
// the boss node, the building rises out of the ground with dust and confetti, its icon and the robe to win pop in, a
// "Nouveau bonus !" ribbon and a jingle; then the walk on to the next level goes on.
// Once per bonus (ADV.bseen[id]: 1 = shown, 2 = played; a save without it counts every open bonus as seen). Any
// click, tap or key skips it; it ends by itself after 5.4 s (12 s of real time at most); prefers-reduced-motion
// gives cross-fades; the screen shake follows the option. Until the bonus is played, a "Nouveau !" tag bounces by it.
// renderLevels, mapDraw, mapBonusDraw and bonusStart are wrapped.
const mapBonusReveal = (function () {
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
  const ease = u =>
    u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
  const eOut = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 3));
  const eBack = u => {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const k = 2.2;
    return 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
  };
  const eElastic = u =>
    u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -9 * u) * Math.sin((u * 10 - 0.75) * (TAU2 / 3)) + 1;
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const R = (a, b) => a + Math.random() * (b - a);

  // ---- each world's flavour ----
  const FLAV = {
    b1: {
      k: 'leaf',
      col: '#7dff6a',
      glow: '120,255,110',
      cols: ['#4fbf4a', '#7dff6a', '#b6f27a', '#ff9de2', '#ffd76e'],
      dust: '#c9b48a',
    },
    b2: {
      k: 'ice',
      col: '#bff0ff',
      glow: '170,230,255',
      cols: ['#ffffff', '#bff0ff', '#7fd0ff', '#d8f4ff', '#9fe3ff'],
      dust: '#eef6ff',
    },
    b3: {
      k: 'ember',
      col: '#ffb347',
      glow: '255,150,60',
      cols: ['#ff8a3d', '#ffd76e', '#ff5a2a', '#ffe9a0', '#c8402a'],
      dust: '#7a6a6a',
    },
    b4: {
      k: 'star',
      col: '#d9b8ff',
      glow: '190,140,255',
      cols: ['#ffe28a', '#d9b8ff', '#8fd8ff', '#ff9de2', '#ffffff'],
      dust: '#a58ad0',
    },
    b5: {
      k: 'feather',
      col: '#fff3c0',
      glow: '255,225,140',
      cols: ['#ffffff', '#ffe9a0', '#ffd76e', '#bfe2ff', '#fff3d6'],
      dust: '#f4ead2',
    },
    b6: {
      k: 'eye',
      col: '#c9a6ff',
      glow: '170,90,255',
      cols: ['#b04dff', '#c9a6ff', '#6a2aa8', '#ff9de2', '#2a0f44'],
      dust: '#3a1a5c',
    },
  };
  const flav = B => FLAV[B.id] || FLAV.b4;

  // ---- timeline (seconds after the start; it starts at -DELAY) ----
  // (the comet only leaves once the camera has settled on the wide shot; then the camera pushes in on the building)
  const T = {
    delay: 0.35,
    glide: 0.9,
    trail0: 0.95,
    hit: 1.9,
    rise: 0.7,
    icon: 2.4,
    rib: 2.6,
    end: 5.4,
  };
  // reduced motion: no glide (a 0.3 s cross-fade cut to the final shot), the building fades in, a still banner
  const TR = {
    delay: 0.2,
    glide: 0,
    trail0: 0.4,
    hit: 0.45,
    rise: 0.5,
    icon: 0.85,
    rib: 0.95,
    end: 3.3,
  };

  const seen = () => {
    if (!ADV.bseen) {
      // first run of this version: whatever is already open counts as seen (no flood of reveals for old saves)
      ADV.bseen = {};
      for (const B of BONUS) if (bonusOpen(B)) ADV.bseen[B.id] = 2;
      store.set('sw_adv', ADV);
    }
    return ADV.bseen;
  };
  const pending = () => {
    const S = seen();
    return BONUS.find(B => !S[B.id] && bonusOpen(B)) || null;
  };
  const busy = () =>
    (MAP.lift && MAP.lift.length) ||
    MAP.ascend ||
    MAP.suck ||
    (typeof BG_ !== 'undefined' && BG_.on);
  const shown = () => MAP.cv && !$('#scr-levels').hidden && !menuEl.hidden;

  // where the comet comes from: the beaten boss (or, for the choir's bonus level, the sky over the temple)
  function fromPt(B) {
    if (B.parent) return [B.pos[0] + 40, B.pos[1] - 300];
    if (MAPN[B.at]) return [MAPN[B.at][0], MAPN[B.at][1] - 6];
    if (B.at === 'l17' && MAPEGG.star) return [MAPEGG.star.x, MAPEGG.star.y - 60];
    return [B.pos[0], B.pos[1] - 260];
  }
  // which side of a building is away from its boss node (for the robe badge and the "Nouveau !" tag)
  const side = B => {
    const f = fromPt(B);
    return B.pos[0] >= f[0] - 5 ? 1 : -1;
  };
  let phCache = {};
  function propH(B) {
    // the height of a building (what mapBonusProp returns), measured once on a scrap canvas
    const P = B.parent ? BONUS.find(p => p.id === B.parent) : B;
    if (MAP.bnrPH !== mapBonusProp) {
      MAP.bnrPH = mapBonusProp; // (the buildings may be redrawn: measure again)
      phCache = {};
    }
    if (phCache[P.id] == null) {
      try {
        const sc = document.createElement('canvas');
        sc.width = sc.height = 2;
        phCache[P.id] = mapBonusProp(sc.getContext('2d'), P, 0, 0, 0) || 56;
      } catch (e) {
        phCache[P.id] = 56;
      }
    }
    return phCache[P.id];
  }

  // ---- start / skip / finish ----
  function start(B) {
    const rm = reduced();
    MAP.bnr = {
      B,
      P: B.parent ? BONUS.find(p => p.id === B.parent) : B,
      F: flav(B),
      TL: rm ? TR : T,
      rm,
      t: -(rm ? TR : T).delay,
      lastT: MAP.t,
      wall: performance.now(),
      from: fromPt(B),
      c0: null,
      parts: [],
      fired: {},
      skip: false,
      aw: MAP.autoWalk,
    };
    MAP.autoWalk = false; // the walk on to the next level waits for the end of the show
    MAP.keys = {};
    const mc = $('#mapcard');
    if (mc) mc.style.visibility = 'hidden';
  }
  function finish(mark) {
    const N = MAP.bnr;
    if (!N) return;
    MAP.bnr = null;
    if (mark) {
      seen()[N.B.id] = 1;
      store.set('sw_adv', ADV);
    }
    if (N.aw) MAP.autoWalk = N.aw;
    const mc = $('#mapcard');
    if (mc) mc.style.visibility = '';
    if (typeof mapCard === 'function') mapCard();
  }
  function skip() {
    const N = MAP.bnr;
    if (!N || N.skip) return;
    N.skip = true;
    N.parts = N.parts.filter(p => p.k === 'confetti');
    N.t = Math.max(N.t, N.TL.end - 0.45);
    for (const k of ['whoosh', 'hit', 'jingle', 'pop', 'rise']) N.fired[k] = 1;
  }
  // any key / click / tap skips the show (and does nothing else)
  window.addEventListener(
    'keydown',
    e => {
      if (!MAP.bnr || !shown() || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      skip();
    },
    true
  );
  document.addEventListener(
    'pointerdown',
    e => {
      if (!MAP.bnr || !shown() || e.target !== MAP.cv) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      skip();
    },
    true
  );

  // ---- sounds (same bus and guards as mapSfx) ----
  function snd(k, N) {
    if (N.skip || OPT.sfx <= 0 || OPT.mute) return;
    try {
      ensureAudio();
      if (!AC) return;
      const t = AC.currentTime + 0.01,
        P = { out: AU.sw },
        nz = (t2, d, ty, f0, f1, v, o) =>
          auNz(t2, d, ty, f0, f1, v, Object.assign({ out: AU.sw }, o)),
        bell = (m, t2, d, v) => auSyn('bell', m, t2, d, v, P),
        harp = (m, t2, d, v) => auNote('harp', m, t2, d, v, P),
        id = N.B.id;
      if (k === 'whoosh') {
        nz(t, 1.05, 'bandpass', 500, 3800, 0.16, { a: 0.45, q: 1.2 });
        [0, 0.12, 0.24, 0.36].forEach((d, i) => bell(88 + i * 2, t + 0.2 + d, 0.3, 0.12));
      } else if (k === 'hit') {
        auThump(t, 170, 55, 0.35, id === 'b3' ? 0.5 : 0.36, P);
        nz(t, 0.35, 'lowpass', 1100, 200, 0.22);
        if (id === 'b2') nz(t + 0.02, 0.6, 'highpass', 6000, 9000, 0.12);
        if (id === 'b3') auGrowl(t, 60, 35, 0.6, 0.12, { lp: 500, rate: 12, out: AU.sw });
      } else if (k === 'rise') {
        nz(t, 0.5, 'bandpass', 300, 1500, 0.14, { a: 0.2, q: 1 });
      } else if (k === 'jingle') {
        const J = {
          b1: () => {
            [72, 76, 79, 84, 88].forEach((m, i) => harp(m, t + i * 0.09, 0.9, 0.6));
            auSyn('pluck', 48, t, 1, 0.35, P);
            bell(96, t + 0.5, 1, 0.28);
            nz(t, 0.5, 'highpass', 3000, 5000, 0.06, { a: 0.1 });
          },
          b2: () => {
            [84, 88, 91, 96, 100].forEach((m, i) => bell(m, t + i * 0.075, 1.1, 0.3));
            bell(103, t + 0.45, 1.4, 0.2);
            nz(t, 1.2, 'highpass', 7000, 9000, 0.07, { a: 0.3 });
          },
          b3: () => {
            auThump(t, 90, 45, 0.6, 0.35, P);
            [69, 72, 76, 81, 84].forEach((m, i) => harp(m, t + 0.05 + i * 0.085, 0.9, 0.6));
            bell(93, t + 0.5, 1, 0.3);
          },
          b4: () => {
            [79, 83, 86, 90, 91].forEach((m, i) => bell(m, t + i * 0.11, 1.3, 0.28));
            auSyn('pluck', 55, t, 1.4, 0.3, P);
          },
          b5: () => {
            [72, 74, 76, 79, 81, 84, 88, 91].forEach((m, i) => harp(m, t + i * 0.05, 1, 0.5));
            if (typeof auChoir === 'function') auChoir([72, 76, 79], t + 0.3, 1.6, 0.35, P);
            bell(96, t + 0.45, 1.2, 0.25);
          },
          b6: () => {
            if (typeof auChoir === 'function') auChoir([68, 71, 75], t, 1.8, 0.35, P);
            [80, 75, 71, 68].forEach((m, i) => bell(m, t + 0.1 + i * 0.13, 1, 0.26));
            auGrowl(t + 0.2, 70, 40, 1.2, 0.1, { lp: 600, rate: 9, out: AU.sw });
          },
        };
        (J[id] || J.b4)();
      } else if (k === 'pop') {
        bell(98, t, 0.5, 0.3);
        bell(103, t + 0.07, 0.5, 0.2);
      }
    } catch (e) {}
  }

  // ---- particles (in map coordinates, own list, drawn above everything) ----
  function emit(N, x, y, o) {
    if (N.parts.length > 260) return;
    N.parts.push(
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
          vr: R(-4, 4),
          c: '#fff',
          k: 'dot',
        },
        o
      )
    );
  }
  function flavBit(N, x, y, spread, up) {
    const F = N.F,
      c = F.cols[(Math.random() * F.cols.length) | 0],
      l = R(0.6, 1.1);
    const base = { vx: R(-spread, spread), vy: R(-spread, spread) - (up || 0), l, L: l, c };
    if (F.k === 'leaf')
      Object.assign(base, {
        k: Math.random() < 0.75 ? 'leaf' : 'dot',
        s: R(3.5, 6),
        g: 40,
        c: Math.random() < 0.75 ? F.cols[(Math.random() * 3) | 0] : c,
      });
    else if (F.k === 'ice')
      Object.assign(base, { k: Math.random() < 0.6 ? 'flake' : 'spark', s: R(3, 6), g: 18 });
    else if (F.k === 'ember') Object.assign(base, { k: 'ember', s: R(1.8, 3.6), g: -60 });
    else if (F.k === 'star') Object.assign(base, { k: 'spark', s: R(2.5, 5.5), g: 0 });
    else if (F.k === 'feather')
      Object.assign(base, {
        k: Math.random() < 0.5 ? 'feather' : 'spark',
        s: R(4, 7),
        g: 22,
        vx: base.vx * 0.6,
      });
    else Object.assign(base, { k: Math.random() < 0.5 ? 'wisp' : 'spark', s: R(3, 6), g: -20 });
    emit(N, x, y, base);
  }
  function drawPart(c, p) {
    const a = cl(p.l / Math.min(0.35, p.L), 0, 1);
    c.globalAlpha = a;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    const s = p.s;
    switch (p.k) {
      case 'leaf':
        c.fillStyle = p.c;
        c.strokeStyle = 'rgba(30,60,20,.8)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-s, 0);
        c.quadraticCurveTo(0, -s * 0.8, s, 0);
        c.quadraticCurveTo(0, s * 0.8, -s, 0);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(-s * 0.8, 0);
        c.lineTo(s * 0.8, 0);
        c.stroke();
        break;
      case 'flake':
        c.strokeStyle = p.c;
        c.lineWidth = 1.6;
        c.lineCap = 'round';
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const an = (i * Math.PI) / 3;
          c.moveTo(Math.cos(an) * s, Math.sin(an) * s);
          c.lineTo(-Math.cos(an) * s, -Math.sin(an) * s);
        }
        c.stroke();
        break;
      case 'ember':
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(0, 0, s, 0, TAU2);
        c.fill();
        c.globalAlpha = a * 0.35;
        c.beginPath();
        c.arc(0, 0, s * 2.6, 0, TAU2);
        c.fill();
        break;
      case 'spark':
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
        break;
      case 'feather':
        c.fillStyle = p.c;
        c.strokeStyle = 'rgba(150,120,60,.7)';
        c.lineWidth = 1;
        c.beginPath();
        c.ellipse(0, 0, s, s * 0.38, 0, 0, TAU2);
        c.fill();
        c.stroke();
        c.beginPath();
        c.moveTo(-s * 1.2, 0);
        c.lineTo(s * 0.9, 0);
        c.stroke();
        break;
      case 'wisp':
        c.fillStyle = p.c;
        c.globalAlpha = a * 0.7;
        c.beginPath();
        c.arc(0, 0, s * (1.6 - a * 0.6), 0, TAU2);
        c.fill();
        break;
      case 'dust':
        c.fillStyle = p.c;
        c.globalAlpha = a * 0.55;
        c.beginPath();
        c.arc(0, 0, s * (1.8 - a * 0.8), 0, TAU2);
        c.fill();
        break;
      case 'confetti':
        c.fillStyle = p.c;
        c.scale(1, Math.cos(p.rot * 2.3));
        c.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
        break;
      default:
        c.fillStyle = p.c;
        c.beginPath();
        c.arc(0, 0, s, 0, TAU2);
        c.fill();
    }
    c.restore();
    c.globalAlpha = 1;
  }

  // ---- the comet's path: a soft arc from the boss to the building ----
  function arc(N, u) {
    const [ax, ay] = N.from,
      bx = N.P.pos[0],
      by = N.P.pos[1] - 30,
      mx = (ax + bx) / 2,
      my = N.B.parent ? (ay + by) / 2 : Math.min(ay, by) - 50 - Math.hypot(bx - ax, by - ay) * 0.15;
    const v = 1 - u;
    return [v * v * ax + 2 * v * u * mx + u * u * bx, v * v * ay + 2 * v * u * my + u * u * by];
  }

  // ---- camera: where the show looks, as {cx, cy, zk} ----
  function camAt(N) {
    const TL = N.TL,
      t = N.t,
      A = N.camA,
      Bc = N.camB;
    const mix = (p, q, u) => ({
      cx: p.cx + (q.cx - p.cx) * u,
      cy: p.cy + (q.cy - p.cy) * u,
      zk: p.zk + (q.zk - p.zk) * u,
    });
    if (N.rm) return Bc; // (a cut, hidden by the cross-fade)
    if (t < TL.hit - 0.1) return mix(N.c0, A, ease(t / TL.glide));
    return mix(A, Bc, ease((t - (TL.hit - 0.1)) / 0.8));
  }

  // ---- the building, the icon, the robe badge (map coordinates) ----
  function drawBuilding(c, N, t) {
    const P = N.P,
      [x, y] = P.pos,
      TL = N.TL,
      ph = propH(P),
      bob = Math.sin(t * 2 + x) * 3,
      u = (N.t - TL.hit) / TL.rise; // 0 → 1 while it rises
    if (P !== N.B) {
      // the choir's bonus level: the temple stays, it only jolts when the purple comet lands
      const w = N.t - TL.hit,
        wob = N.rm || w < 0 ? 0 : -0.16 * Math.exp(-w * 5) * Math.cos(w * 16),
        sy = 1 + wob,
        sx = 1 / Math.sqrt(Math.max(0.5, sy));
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.beginPath();
      c.ellipse(x, y + 4, 32, 8, 0, 0, TAU2);
      c.fill();
      c.save();
      c.translate(x, y);
      c.scale(sx, sy);
      c.translate(-x, -y);
      mapBonusProp(c, P, x, y, t);
      c.restore();
      c.font = '18px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle'; // (as the map draws it: the node loop leaves 'middle' set)
      c.fillStyle = '#fff';
      c.fillText((ADV.robes || {})[P.skin] ? SKINS[P.skin].ic : P.ic, x, y - ph - 8 + bob);
    }
    if (P === N.B) {
      if (u <= 0) return;
      // shadow grows with it
      c.fillStyle = `rgba(0,0,0,${0.3 * cl(u * 2, 0, 1)})`;
      c.beginPath();
      c.ellipse(x, y + 4, 32 * cl(0.4 + u, 0, 1), 8 * cl(0.4 + u, 0, 1), 0, 0, TAU2);
      c.fill();
      c.save();
      if (N.rm) {
        c.globalAlpha = cl(u, 0, 1);
        mapBonusProp(c, P, x, y, t);
      } else {
        // rises out of the ground (stretched), lands, then squashes and wobbles back
        const up = u < 0.45 ? 1 - eOut(u / 0.45) : 0,
          w = u < 0.45 ? 0 : u - 0.45,
          wob = u < 0.45 ? 0.16 * (1 - u / 0.45) : -0.2 * Math.exp(-w * 6) * Math.cos(w * 15),
          sy = 1 + wob,
          sx = 1 / Math.sqrt(Math.max(0.5, sy));
        c.beginPath();
        c.rect(x - 90, y - 200, 180, 200 + 7); // below the ground line, nothing shows: it comes out of the earth
        c.clip();
        c.translate(x, y + up * (ph + 12));
        c.scale(sx, sy);
        c.translate(-x, -y);
        mapBonusProp(c, P, x, y, t);
      }
      c.restore();
    }
    // the icon (pops with a little elastic)
    const v = (N.t - TL.icon) / 0.5;
    if (v > 0 && P !== N.B) {
      // its purple label pops in under the temple (where the map shows it afterwards)
      c.save();
      const s2 = N.rm ? 1 : eBack(cl(v, 0, 1));
      c.translate(x, y + 18);
      c.scale(s2, s2);
      c.font = '900 11px Nunito, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(20,10,40,.8)';
      c.strokeText('👁️ Niveau bonus !', 0, 0);
      c.fillStyle = '#d9a6ff';
      c.fillText('👁️ Niveau bonus !', 0, 0);
      c.restore();
    } else if (v > 0) {
      const sc = N.rm ? 1 : eElastic(v);
      c.save();
      c.globalAlpha = N.rm ? cl(v * 2, 0, 1) : 1;
      c.translate(x, y - ph - 8 + bob);
      c.scale(sc, sc);
      c.font = '18px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText(N.B.ic, 0, 0);
      c.restore();
      {
        // the same warm glow the map gives to a bonus not won yet
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = cl(v, 0, 1);
        const g = c.createRadialGradient(x, y - 20, 2, x, y - 20, 40 + 4 * Math.sin(t * 3));
        g.addColorStop(0, 'rgba(255,230,150,.45)');
        g.addColorStop(1, 'rgba(255,200,80,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y - 20, 44, 0, TAU2);
        c.fill();
        c.restore();
      }
    }
    // the robe to win: a round gold badge that pops next to the building, then shrinks away at the end
    const w2 = (N.t - TL.icon - 0.25) / 0.45,
      out = cl((TL.end - 0.5 - N.t) / 0.4, 0, 1);
    if (w2 > 0 && out > 0) {
      const sc = (N.rm ? 1 : eBack(cl(w2, 0, 1))) * out,
        bx = x + 40 * side(N.P),
        by = y - ph * 0.75 + Math.sin(t * 3) * 2;
      c.save();
      c.translate(bx, by);
      c.scale(sc, sc);
      c.fillStyle = '#ffe08a';
      c.strokeStyle = '#5a3410';
      c.lineWidth = 2.2;
      c.beginPath();
      c.arc(0, 0, 12, 0, TAU2);
      c.fill();
      c.stroke();
      c.fillStyle = SKINS[N.B.skin].c;
      c.beginPath();
      c.arc(0, 0, 8.5, 0, TAU2);
      c.fill();
      c.font = '11px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(SKINS[N.B.skin].ic, 0, 1);
      c.restore();
    }
  }

  // ---- the ribbon's size: two lines normally, one compact line on a small stage (phone portrait band) ----
  function ribGeo(c, cv, N) {
    const title = N.B.parent ? '✦ Nouveau niveau bonus ! ✦' : '✦ Nouveau bonus ! ✦',
      sub = N.B.n,
      dpr = cv.width / Math.max(1, MAP.cv.getBoundingClientRect().width),
      compact = cv.height / dpr < 330;
    c.save();
    c.font = '900 34px "Cinzel Decorative", serif';
    const tw = c.measureText(title).width;
    c.font = '800 22px Nunito, sans-serif';
    const sw2 = c.measureText(sub).width + 34; // (+ the round chip of its icon)
    c.restore();
    const w = (compact ? tw : Math.max(tw, sw2)) + 70,
      H = compact ? 50 : 78;
    let k = cl(Math.min(cv.width, cv.height * 1.4) / 820, 0.5, 1.5);
    if (compact) k = Math.min(k * 1.25, (cv.height * 0.2) / H);
    k = Math.min(k, (cv.width * 0.9) / (w + 70));
    return { title, sub, w, H, k, compact, pw: (w + 70) * k, ph: (H + 14) * k };
  }

  // ---- obstacles: what the banner must never cover ----
  // map rects [x0,y0,x1,y1]: every visible level node with its flag and stars, home, the star shrine, Titi, every bonus building
  function mapObs(N) {
    const O = [];
    for (const id of MAPORD) {
      const p = MAPN[id];
      if (id === 'home') {
        O.push([p[0] - 75, p[1] - 120, p[0] + 75, p[1] + 40]);
        continue;
      }
      if (id === 'l16' && MAP.rift < 0.6) continue;
      const L = mapLv(id);
      if (L.world > 0 && L.world < 3) {
        const f = MAP.fog.find(o => o.wi === L.world);
        if (f && f.lift < 0.6) continue;
      }
      const r = L.boss ? 32 : 24;
      O.push([p[0] - r - 6, p[1] - r - 34, p[0] + r + 24, p[1] + r + 24]);
    }
    if (MAPEGG.star && worldOpen(0))
      O.push([MAPEGG.star.x - 45, MAPEGG.star.y - 120, MAPEGG.star.x + 45, MAPEGG.star.y + 20]);
    if (MAP.wiz) O.push([MAP.wiz.x - 26, MAP.wiz.y - 84, MAP.wiz.x + 26, MAP.wiz.y + 10]);
    for (const B of BONUS) {
      if (B.parent || !(bonusOpen(B) || B === N.P)) continue;
      const ph = propH(B);
      O.push([B.pos[0] - 52, B.pos[1] - ph - 34, B.pos[0] + 52, B.pos[1] + 26]);
    }
    return O;
  }
  // screen rects (canvas pixels) of the HTML that sits over the map: title pill, back button, view and mode buttons, hint bar…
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
  const hintRect = cv => {
    const k = cl(Math.min(cv.width, cv.height * 1.4) / 820, 0.55, 1.4);
    return [cv.width - 190 * k, cv.height - 84 * k, cv.width - 10 * k, cv.height - 56 * k];
  };

  // ---- the plan: one final shot that shows the boss, the bonus, Titi and the banner, with the banner on free ground ----
  function plan(N, cv) {
    const c = MAP.c,
      fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      G = ribGeo(c, cv, N),
      P = N.P,
      [bx, by] = P.pos,
      ph = propH(P),
      bld = [bx - 52, by - ph - 34, bx + 52, by + 26],
      core = [bld];
    if (!N.B.parent) {
      const [fx, fy] = N.from;
      core.push([fx - 40, fy - 66, fx + 40, fy + 58]);
    }
    if (MAP.wiz && Math.hypot(MAP.wiz.x - bx, MAP.wiz.y - by) < 260)
      core.push([MAP.wiz.x - 26, MAP.wiz.y - 84, MAP.wiz.x + 26, MAP.wiz.y + 10]);
    const MO = mapObs(N),
      HO = hudObs(cv),
      m = 16 * (cv.width / Math.max(1, MAP.cv.getBoundingClientRect().width));
    HO.push(hintRect(cv));
    // the free band between the HUD at the top and the controls at the bottom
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
    // the side away from the boss comes first
    const f = N.from,
      away = { x: Math.sign(bx - f[0]) || 1, y: Math.sign(by - f[1]) || 1 },
      sides = [];
    const vert = away.y > 0 ? ['below', 'above'] : ['above', 'below'],
      hor = away.x > 0 ? ['right', 'left'] : ['left', 'right'];
    if (N.B.parent) sides.push('above', 'below', 'right', 'left');
    else if (Math.abs(bx - f[0]) > Math.abs(by - f[1]))
      sides.push(hor[0], vert[0], vert[1], hor[1]);
    else sides.push(vert[0], hor[0], hor[1], vert[1]);
    let best = null;
    if (G.compact) best = planCompact(N, cv, G, core, MO, HO, m, top, bot, fit);
    for (let z = 3.6; z >= 1.3 && !best; z -= 0.1) {
      const S = fit * z,
        hw = cv.width / 2 / S,
        hh = cv.height / 2 / S,
        bw = G.pw / S,
        bh = G.ph / S,
        gap = 10 / S + 6;
      sides.forEach((sd, si) => {
        for (const shift of [0, 0.3, -0.3]) {
          let r;
          if (sd === 'above') r = [bx - bw / 2 + shift * bw, bld[1] - gap - bh];
          else if (sd === 'below') r = [bx - bw / 2 + shift * bw, bld[3] + gap];
          else if (sd === 'right') r = [bld[2] + gap, by - ph / 2 - bh / 2 + shift * bh];
          else r = [bld[0] - gap - bw, by - ph / 2 - bh / 2 + shift * bh];
          const br = [r[0], r[1], r[0] + bw, r[1] + bh],
            box = core
              .concat([br])
              .reduce((a, q) => [
                Math.min(a[0], q[0]),
                Math.min(a[1], q[1]),
                Math.max(a[2], q[2]),
                Math.max(a[3], q[3]),
              ]),
            pad = 14 / S;
          if (
            box[2] - box[0] + 2 * pad > (cv.width - 2 * m) / S ||
            box[3] - box[1] + 2 * pad > (bot - top) / S
          )
            continue;
          let cx = (box[0] + box[2]) / 2,
            cy = (box[1] + box[3]) / 2 - ((top + bot) / 2 - cv.height / 2) / S;
          cx = hw * 2 >= MAP.W ? MAP.W / 2 : cl(cx, hw, MAP.W - hw);
          cy = hh * 2 >= MAP.H ? MAP.H / 2 : cl(cy, hh, MAP.H - hh);
          const toS = q => [
              cv.width / 2 + (q[0] - cx) * S,
              cv.height / 2 + (q[1] - cy) * S,
              cv.width / 2 + (q[2] - cx) * S,
              cv.height / 2 + (q[3] - cy) * S,
            ],
            bs = toS(br),
            boxS = toS(box);
          let sc = 0;
          for (const q of MO) sc += ovl(bs, toS(q)) * 4;
          for (const q of HO) sc += ovl(bs, q) * 4;
          // inside the free band, and everything of the shot inside the screen
          sc += (bs[2] - bs[0]) * (bs[3] - bs[1]) - ovl(bs, [m, top, cv.width - m, bot]);
          sc +=
            ((boxS[2] - boxS[0]) * (boxS[3] - boxS[1]) -
              ovl(boxS, [0, top - 10, cv.width, bot + 10])) *
            0.5;
          const score = sc + si * 300 + Math.abs(shift) * 200 + (3.6 - z) * 900;
          if (!best || score < best.score)
            best = { score, sc, z, cx, cy, ban: [(br[0] + br[2]) / 2, (br[1] + br[3]) / 2], G, sd };
        }
      });
      if (best && best.sc === 0) break; // the biggest zoom with a clean banner
    }
    if (!best) {
      const z = 1.6;
      best = { z, cx: bx, cy: by - 30, ban: [bx, by + 60], G, sd: 'below', sc: -1 };
    }
    N.plan = best;
    // the wide shot of the comet: the same centre, a bit further away (still inside the map)
    const zA = Math.max(1.2, best.z * (N.B.parent ? 0.9 : 0.82)),
      SA = fit * zA,
      hwA = cv.width / 2 / SA,
      hhA = cv.height / 2 / SA;
    N.camA = {
      cx: hwA * 2 >= MAP.W ? MAP.W / 2 : cl(best.cx, hwA, MAP.W - hwA),
      cy: hhA * 2 >= MAP.H ? MAP.H / 2 : cl(best.cy, hhA, MAP.H - hhA),
      zk: zA,
    };
    N.camB = { cx: best.cx, cy: best.cy, zk: best.z };
    // the choir's bonus level: the purple comet falls straight from the top of the wide shot, above the temple
    if (N.B.parent) N.from = [bx + 20, N.camA.cy - hhA + 10];
    N.cvKey = cv.width + 'x' + cv.height;
  }

  // on a small stage (the phone's portrait band) the banner is a compact line fixed on the screen, in the free strip
  // that covers the least; the camera only has to frame the boss, the bonus and Titi, as close as they fit
  function planCompact(N, cv, G, core, MO, HO, m, top, bot, fit) {
    const box = core.reduce((a, q) => [
      Math.min(a[0], q[0]),
      Math.min(a[1], q[1]),
      Math.max(a[2], q[2]),
      Math.max(a[3], q[3]),
    ]);
    let res = null;
    for (let z = 3.6; z >= 1.2; z -= 0.1) {
      const S = fit * z,
        hw = cv.width / 2 / S,
        hh = cv.height / 2 / S,
        pad = 10 / S;
      if (
        box[2] - box[0] + 2 * pad > (cv.width - 2 * m) / S ||
        box[3] - box[1] + 2 * pad > cv.height / S
      )
        continue;
      let cx = (box[0] + box[2]) / 2,
        cy = (box[1] + box[3]) / 2;
      cx = hw * 2 >= MAP.W ? MAP.W / 2 : cl(cx, hw, MAP.W - hw);
      cy = hh * 2 >= MAP.H ? MAP.H / 2 : cl(cy, hh, MAP.H - hh);
      const toS = q => [
        cv.width / 2 + (q[0] - cx) * S,
        cv.height / 2 + (q[1] - cy) * S,
        cv.width / 2 + (q[2] - cx) * S,
        cv.height / 2 + (q[3] - cy) * S,
      ];
      let bestB = null;
      for (const yy of [top + G.ph / 2, bot - G.ph / 2, cv.height / 2])
        for (const xx of [cv.width / 2, m + G.pw / 2, cv.width - m - G.pw / 2]) {
          const bs = [xx - G.pw / 2, yy - G.ph / 2, xx + G.pw / 2, yy + G.ph / 2];
          let sc = 0;
          for (const q of core) sc += ovl(bs, toS(q)) * 6;
          for (const q of MO) sc += ovl(bs, toS(q));
          for (const q of HO) sc += ovl(bs, q) * 3;
          if (!bestB || sc < bestB.sc) bestB = { sc, xx, yy };
        }
      res = {
        score: bestB.sc,
        sc: bestB.sc,
        z,
        cx,
        cy,
        banS: [bestB.xx, bestB.yy],
        G,
        sd: 'screen',
      };
      break;
    }
    return res;
  }

  // ---- the ribbon "Nouveau bonus !" (screen coordinates, anchored on its planned spot of the map) ----
  function drawRibbon(c, cv, N) {
    const TL = N.TL,
      v = (N.t - TL.rib) / 0.55,
      out = cl((TL.end - N.t) / 0.45, 0, 1);
    if (v <= 0 || out <= 0 || !N.plan) return;
    const G = N.plan.G,
      { title, sub, w, H, k } = G,
      col = WORLDS[N.B.w].c,
      fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      S = fit * MAP.zk,
      x = N.plan.banS ? N.plan.banS[0] : cv.width / 2 + (N.plan.ban[0] - MAP.cam.cx) * S,
      y = N.plan.banS ? N.plan.banS[1] : cv.height / 2 + (N.plan.ban[1] - MAP.cam.cy) * S;
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const sc = (N.rm ? 1 : eBack(cl(v, 0, 1))) * (N.rm ? 1 : 0.85 + 0.15 * out),
      sw = N.rm ? 0 : Math.sin(N.t * 2.2) * 0.018 * (1 - cl(v - 1, 0, 1) * 0.5);
    c.globalAlpha = N.rm ? cl(v, 0, 1) * out : out;
    c.translate(x, y);
    c.scale(k * sc, k * sc);
    c.rotate(sw);
    // the two folded tails
    c.fillStyle = '#8a5a1a';
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo((d * w) / 2, -H / 2 + 12);
      c.lineTo(d * (w / 2 + 34), -H / 2 + 16);
      c.lineTo(d * (w / 2 + 20), 6);
      c.lineTo(d * (w / 2 + 34), H / 2 + 4);
      c.lineTo((d * w) / 2, H / 2);
      c.fill();
    }
    // the banner
    const g = c.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, '#fff6dc');
    g.addColorStop(1, '#e8c47c');
    c.fillStyle = g;
    c.strokeStyle = '#5a3410';
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-w / 2, -H / 2);
    c.quadraticCurveTo(0, -H / 2 - 10, w / 2, -H / 2);
    c.lineTo(w / 2, H / 2);
    c.quadraticCurveTo(0, H / 2 - 10, -w / 2, H / 2);
    c.closePath();
    c.fill();
    c.stroke();
    // a gleam crossing the banner once
    const gx = -w / 2 + ((N.t - TL.rib - 0.3) / 0.9) * (w + 80);
    if (!N.rm && gx > -w / 2 - 40 && gx < w / 2 + 40) {
      c.save();
      c.clip();
      c.globalCompositeOperation = 'lighter';
      const gg = c.createLinearGradient(gx - 30, 0, gx + 30, 0);
      gg.addColorStop(0, 'rgba(255,255,255,0)');
      gg.addColorStop(0.5, 'rgba(255,255,255,.55)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gg;
      c.fillRect(gx - 30, -H, 60, H * 2);
      c.restore();
    }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '900 34px "Cinzel Decorative", serif';
    c.lineJoin = 'round';
    c.lineWidth = 5;
    c.strokeStyle = '#3a2410';
    const ty = G.compact ? 0 : -12;
    c.strokeText(title, 0, ty);
    c.fillStyle = col;
    c.fillText(title, 0, ty);
    if (!G.compact) {
      // the game's name, its icon on a small dark round chip so that it reads on the parchment
      c.font = '800 22px Nunito, sans-serif';
      const nw = c.measureText(sub).width,
        ix = -(nw + 34) / 2 + 13;
      c.fillStyle = '#3a2464';
      c.strokeStyle = '#2a1408';
      c.lineWidth = 2;
      c.beginPath();
      c.arc(ix, 22, 14, 0, TAU2);
      c.fill();
      c.stroke();
      c.font = '17px sans-serif';
      c.fillStyle = '#fff';
      c.fillText(N.B.ic, ix, 23);
      c.font = '800 22px Nunito, sans-serif';
      c.fillStyle = '#4a2a10';
      c.textAlign = 'left';
      c.fillText(sub, ix + 21, 22);
    }
    c.restore();
  }

  // ---- one frame of the show: update, camera, then the overlay ----
  function step(N, dt, cv) {
    const TL = N.TL,
      F = N.F,
      t0 = N.t;
    N.t += dt;
    const t = N.t,
      [bx, by] = N.P.pos,
      fire = k => (N.fired[k] ? false : (N.fired[k] = 1));
    if (t >= TL.trail0 && fire('whoosh')) snd('whoosh', N);
    if (t >= TL.hit && fire('hit')) {
      snd('hit', N);
      if (!N.rm && !N.skip) {
        if (OPT.shake !== false) MAP.shake = Math.max(MAP.shake, 0.12);
        // dust ring, confetti and the world's own bits
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU2;
          emit(N, bx + Math.cos(a) * 18, by + Math.sin(a) * 5, {
            k: 'dust',
            c: F.dust,
            vx: Math.cos(a) * R(50, 90),
            vy: Math.sin(a) * R(12, 24) - 8,
            s: R(5, 9),
            l: 0.8,
            L: 0.8,
          });
        }
        for (let i = 0; i < 46; i++)
          emit(N, bx + R(-10, 10), by - 30, {
            k: 'confetti',
            c: F.cols[i % F.cols.length],
            vx: R(-150, 150),
            vy: R(-260, -120),
            g: 320,
            s: R(2.4, 4),
            l: R(1.2, 1.9),
            L: 1.9,
            vr: R(-9, 9),
          });
        for (let i = 0; i < 22; i++) flavBit(N, bx + R(-20, 20), by - R(10, 50), 90, 60);
      }
    }
    if (t >= TL.hit && fire('rise')) snd('rise', N);
    if (t >= TL.hit + 0.15 && fire('jingle')) snd('jingle', N);
    if (t >= TL.icon && fire('pop')) {
      snd('pop', N);
      if (!N.rm && !N.skip)
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU2;
          emit(N, bx, by - propH(N.P) - 8, {
            k: 'spark',
            c: '#fff3b0',
            vx: Math.cos(a) * 110,
            vy: Math.sin(a) * 110,
            s: 3.2,
            l: 0.5,
            L: 0.5,
          });
        }
    }
    // the comet and its trail
    if (!N.rm && !N.skip && t > TL.trail0 && t0 < TL.hit) {
      const n = 3;
      for (let i = 0; i < n; i++) {
        const u = cl((t0 + ((t - t0) * (i + 1)) / n - TL.trail0) / (TL.hit - TL.trail0), 0, 1),
          [x, y] = arc(N, eOut(u * 0.98) / eOut(0.98));
        flavBit(N, x + R(-5, 5), y + R(-5, 5), 25, 0);
        if (Math.random() < 0.5)
          emit(N, x, y, { k: 'spark', c: '#fff6c8', s: R(2, 3.5), l: 0.45, L: 0.45 });
      }
    }
    // the ground shimmers before the building comes out (sparkles rising from it)
    if (!N.rm && !N.skip && t > TL.glide * 0.6 && t < TL.hit + 0.2 && Math.random() < 0.6)
      emit(N, bx + R(-34, 34), by + R(-6, 6), {
        k: 'spark',
        c: F.col,
        vy: R(-60, -25),
        s: R(1.8, 3.2),
        l: 0.7,
        L: 0.7,
      });
    // after it is out: a few of the world's bits keep floating around for a moment
    if (!N.rm && !N.skip && t > TL.hit + 0.3 && t < TL.end - 1 && Math.random() < 0.35)
      flavBit(N, bx + R(-50, 50), by - R(0, 80), 20, F.k === 'ember' ? 10 : -10);
    for (const p of N.parts) {
      p.l -= dt;
      p.vy += p.g * dt;
      if (p.k === 'confetti' || p.k === 'feather' || p.k === 'leaf')
        p.vx *= 1 - Math.min(1, dt * 1.6);
      if (p.k === 'confetti') p.vy = Math.min(p.vy, 90);
      if (p.k === 'feather' || p.k === 'leaf') {
        p.vy = Math.min(p.vy, 40);
        p.x += Math.sin(p.l * 7 + p.rot) * 20 * dt;
      }
      if (p.k === 'dust') {
        p.vx *= 1 - Math.min(1, dt * 3);
        p.vy *= 1 - Math.min(1, dt * 3);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
    }
    N.parts = N.parts.filter(p => p.l > 0);
  }
  function overlay(c, cv, N) {
    const fit = Math.min(cv.width / MAP.W, cv.height / MAP.H),
      C = MAP.cam,
      s = fit * MAP.zk,
      TL = N.TL,
      t = N.t,
      [bx, by] = N.P.pos,
      mt = MAP.t;
    c.save();
    c.setTransform(s, 0, 0, s, cv.width / 2 - C.cx * s, cv.height / 2 - C.cy * s);
    // a soft vignette darkens the rest of the map a little so the eye goes to the show
    {
      const dk = 0.32 * cl(t / 0.5, 0, 1) * cl((TL.end - t) / 0.6, 0, 1);
      if (dk > 0) {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        const px = cv.width / 2 + (bx - C.cx) * s,
          py = cv.height / 2 + (by - 30 - C.cy) * s,
          rr = Math.max(cv.width, cv.height);
        const g = c.createRadialGradient(px, py, rr * 0.12, px, py, rr * 0.75);
        g.addColorStop(0, 'rgba(10,6,30,0)');
        g.addColorStop(1, `rgba(10,6,30,${dk})`);
        c.fillStyle = g;
        c.fillRect(0, 0, cv.width, cv.height);
        c.restore();
      }
    }
    // the beaten boss node answers with a ring of light
    if (!N.B.parent && t > 0 && t < TL.trail0 + 0.6) {
      const u = cl(t / (TL.trail0 + 0.6), 0, 1),
        [fx, fy] = N.from;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = `rgba(${N.F.glow},${0.8 * (1 - u)})`;
      c.lineWidth = 5;
      for (const d of [0, 0.35]) {
        const w = cl(u * 1.6 - d, 0, 1);
        if (w <= 0) continue;
        c.globalAlpha = 1 - w;
        c.beginPath();
        c.arc(fx, fy + 6, 34 + w * 46, 0, TAU2);
        c.stroke();
      }
      c.restore();
    }
    // ground shimmer: a glowing ellipse with turning dashes where the building will come out
    const gsh = cl((t - TL.glide * 0.55) / 0.5, 0, 1) * cl((TL.hit + 0.7 - t) / 0.5, 0, 1);
    if (gsh > 0 && N.P === N.B) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(bx, by + 2, 2, bx, by + 2, 46);
      g.addColorStop(0, `rgba(${N.F.glow},${0.55 * gsh})`);
      g.addColorStop(1, `rgba(${N.F.glow},0)`);
      c.fillStyle = g;
      c.save();
      c.translate(bx, by + 2);
      c.scale(1, 0.32);
      c.beginPath();
      c.arc(0, 0, 46, 0, TAU2);
      c.fill();
      c.strokeStyle = `rgba(255,255,255,${0.7 * gsh})`;
      c.lineWidth = 3;
      c.setLineDash([10, 9]);
      c.lineDashOffset = -mt * 40;
      c.beginPath();
      c.arc(0, 0, 36 + Math.sin(mt * 9) * 2, 0, TAU2);
      c.stroke();
      c.setLineDash([]);
      c.restore();
      c.restore();
    }
    // the shock ring when the comet lands
    const sr = (t - TL.hit) / 0.6;
    if (!N.rm && sr > 0 && sr < 1) {
      c.save();
      c.strokeStyle = `rgba(255,255,255,${0.85 * (1 - sr)})`;
      c.lineWidth = 4 * (1 - sr) + 1;
      c.beginPath();
      c.ellipse(bx, by + 2, 20 + eOut(sr) * 80, (20 + eOut(sr) * 80) * 0.32, 0, 0, TAU2);
      c.stroke();
      c.restore();
    }
    // for the choir's bonus level: the temple jolts with a purple flash
    if (N.B.parent && t > TL.hit - 0.05 && t < TL.hit + 0.8) {
      const u = (t - TL.hit) / 0.8;
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(bx, by - 30, 4, bx, by - 30, 90);
      g.addColorStop(0, `rgba(190,120,255,${0.7 * (1 - u)})`);
      g.addColorStop(1, 'rgba(120,40,200,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(bx, by - 30, 90, 0, TAU2);
      c.fill();
      c.restore();
    }
    for (const p of N.parts) if (p.k === 'dust') drawPart(c, p);
    for (const p of N.parts) if (p.k !== 'dust') drawPart(c, p);
    // the comet's head
    if (!N.rm && !N.skip && t > TL.trail0 && t < TL.hit) {
      const u = (t - TL.trail0) / (TL.hit - TL.trail0),
        [x, y] = arc(N, eOut(u * 0.98) / eOut(0.98));
      c.save();
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(x, y, 1, x, y, 26);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.3, `rgba(${N.F.glow},.85)`);
      g.addColorStop(1, `rgba(${N.F.glow},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, 26, 0, TAU2);
      c.fill();
      c.fillStyle = '#fff';
      c.translate(x, y);
      c.rotate(mt * 6);
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const an = (i * Math.PI) / 2;
        c.lineTo(Math.cos(an) * 11, Math.sin(an) * 11);
        c.lineTo(Math.cos(an + Math.PI / 4) * 3.5, Math.sin(an + Math.PI / 4) * 3.5);
      }
      c.closePath();
      c.fill();
      c.restore();
    }
    // screen position of the building's foot, for the ribbon
    c.restore();
    drawRibbon(c, cv, N);
    // a small hint that it can be skipped (after a moment)
    if (t > 0.6 && t < TL.end - 0.5 && !N.skip) {
      const k = cl(Math.min(cv.width, cv.height * 1.4) / 820, 0.55, 1.4);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 0.75 * cl((t - 0.6) / 0.4, 0, 1);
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

  // ---- wrappers ----
  const _render = renderLevels;
  renderLevels = function () {
    if (MAP.bnr) {
      // left the map in the middle of the show: it will play again next time
      if (MAP.bnr.aw) MAP.autoWalk = MAP.bnr.aw;
      MAP.bnr = null;
      const mc = $('#mapcard');
      if (mc) mc.style.visibility = '';
    }
    const r = _render.apply(this, arguments);
    try {
      if (ADV && ADV.stars && pending()) {
        // hold the walk on to the next level until the show is over
        MAP.bnrAW = MAP.autoWalk;
        MAP.autoWalk = false;
      }
    } catch (e) {}
    return r;
  };

  const _draw = mapDraw;
  mapDraw = function () {
    let N = MAP.bnr;
    try {
      // (MAP.amHoldBonus: art-celebrations.js's stars show is running — the reveal waits for it)
      if (!N && !MAP.amHoldBonus && MAP.cv && MAP.wiz && ADV && ADV.stars && !busy() && shown()) {
        const B = pending();
        if (B) {
          start(B);
          N = MAP.bnr;
          if (MAP.bnrAW) N.aw = MAP.bnrAW;
          MAP.bnrAW = null;
        } else if (MAP.bnrAW) {
          MAP.autoWalk = MAP.bnrAW;
          MAP.bnrAW = null;
        }
      }
    } catch (e) {
      MAP.bnr = N = null;
    }
    if (!N) return _draw.apply(this, arguments);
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
          // reduced motion: keep a picture of the map as it was, to cross-fade from it to the final shot
          try {
            const snap = document.createElement('canvas');
            snap.width = cv.width;
            snap.height = cv.height;
            snap.getContext('2d').drawImage(cv, 0, 0);
            N.snap = snap;
          } catch (e) {}
        }
      }
      if (N.cvKey !== cv.width + 'x' + cv.height) plan(N, cv);
      step(N, dt, cv);
      const K = camAt(N);
      MAP.cam = MAP.cam || { cx: K.cx, cy: K.cy, s: 1 };
      MAP.cam.cx = K.cx;
      MAP.cam.cy = K.cy;
      MAP.zk = K.zk;
    } catch (e) {
      finish(true);
      return _draw.apply(this, arguments);
    }
    // the game's own drawing, with the camera frozen where the show puts it and the new building held back
    const sdt = MAP.dt;
    MAP.dt = 0;
    N.hide = true;
    try {
      _draw.apply(this, arguments);
    } finally {
      MAP.dt = sdt;
      N.hide = false;
    }
    try {
      overlay(c, cv, N);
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
      finish(true);
      return;
    }
    if (N.t >= N.TL.end || performance.now() - N.wall > 12000) finish(true);
  };

  const _bonusDraw = mapBonusDraw;
  mapBonusDraw = function (c, t) {
    const N = MAP.bnr;
    let i = -1;
    let keep = null;
    if (N && N.hide) {
      keep = BONUS.slice();
      const out = [N.B, N.P];
      for (let k = BONUS.length - 1; k >= 0; k--) if (out.includes(BONUS[k])) BONUS.splice(k, 1);
    }
    try {
      _bonusDraw.apply(this, arguments);
    } finally {
      if (keep) BONUS.splice(0, BONUS.length, ...keep);
    }
    // the building of the show, in the same layer as the others (so Titi stays in front of it, as usual)
    if (N && N.hide) {
      try {
        drawBuilding(c, N, t);
      } catch (e) {}
    }
    // "Nouveau !" tag next to a bonus (or a bonus level) revealed but not played yet
    try {
      const S = ADV.bseen || {},
        M = c.getTransform(),
        cvh = c.canvas.height,
        cvw = c.canvas.width;
      for (const B of BONUS) {
        const P = B.parent ? BONUS.find(q => q.id === B.parent) : B;
        if (
          S[B.id] !== 1 ||
          (N && (N.B === B || N.P === P)) ||
          (ADV.robes || {})[B.skin] ||
          !bonusOpen(B)
        )
          continue;
        const [x, y] = P.pos,
          ph = propH(P),
          sd = side(P),
          bob = Math.sin(t * 2 + x) * 3,
          hop = Math.abs(Math.sin(t * 3.2)) * 3;
        // above the building, beside it, or under it: the first spot that stays on screen
        let tx = x + 30 * sd,
          ty = y - ph - 6 + bob - hop;
        for (const [qx, qy] of [
          [x + 30 * sd, y - ph - 6],
          [x + 46 * sd, y - ph * 0.45],
          [x - 46 * sd, y - ph * 0.45],
          [x, y + 34],
        ]) {
          const sx = M.a * qx + M.c * qy + M.e,
            sy = M.b * qx + M.d * qy + M.f,
            hx = 34 * M.a,
            hy = 12 * M.d;
          if (sy - hy > 2 && sy + hy < cvh - 2 && sx - hx > 2 && sx + hx < cvw - 2) {
            tx = qx;
            ty = qy + bob - hop;
            break;
          }
        }
        c.save();
        c.translate(tx, ty);
        c.rotate(-0.12 * sd);
        c.font = '900 10px Nunito, sans-serif';
        const w = c.measureText('Nouveau !').width + 12;
        if (B.parent) c.scale(1 + 0.08 * Math.sin(t * 6), 1 + 0.08 * Math.sin(t * 6)); // (the bonus level's mark pulses)
        c.fillStyle = '#ff4d6d';
        c.strokeStyle = '#3a1020';
        c.lineWidth = 2;
        c.beginPath();
        c.roundRect(-w / 2, -8, w, 16, 8);
        c.fill();
        c.stroke();
        c.fillStyle = '#fff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Nouveau !', 0, 0.5);
        c.restore();
      }
    } catch (e) {}
    try {
      cardDodge(c);
    } catch (e) {}
  };
  // the level card (bottom right) must not hide a new bonus: it moves to the left while it would
  function cardDodge(c) {
    const mc = $('#mapcard');
    if (!mc) return;
    const S = ADV.bseen || {},
      news = BONUS.filter(B => S[B.id] === 1 && bonusOpen(B) && !(ADV.robes || {})[B.skin]);
    if (!news.length || mc.hidden || MAP.bnr) {
      if (mc.classList.contains('bnr-left') && (mc.hidden || !news.length)) {
        mc.classList.remove('bnr-left');
        mc.style.left = mc.style.right = '';
      }
      return;
    }
    const cr = MAP.cv.getBoundingClientRect(),
      k = MAP.cv.width / Math.max(1, cr.width),
      M = c.getTransform(),
      r = mc.getBoundingClientRect(),
      card = [
        (r.left - cr.left) * k,
        (r.top - cr.top) * k,
        (r.right - cr.left) * k,
        (r.bottom - cr.top) * k,
      ];
    const hit = news.some(B => {
      const P = B.parent ? BONUS.find(q => q.id === B.parent) : B,
        ph = propH(P),
        [x, y] = P.pos,
        q = [
          M.a * (x - 60) + M.e,
          M.d * (y - ph - 24) + M.f,
          M.a * (x + 60) + M.e,
          M.d * (y + 26) + M.f,
        ];
      return ovl(q, card) > 0;
    });
    if (hit && !mc.classList.contains('bnr-left')) {
      mc.classList.add('bnr-left');
      mc.style.left = '1.5%';
      mc.style.right = 'auto';
    }
  }

  const _start = bonusStart;
  bonusStart = function (id) {
    try {
      if (ADV.bseen && ADV.bseen[id] === 1) {
        ADV.bseen[id] = 2;
        store.set('sw_adv', ADV);
      }
    } catch (e) {}
    return _start.apply(this, arguments);
  };

  // a save from before this version: the baseline is taken at load (every bonus already open counts as seen)
  try {
    seen();
  } catch (e) {}
  // (read by art-celebrations.js: the stars show hands the walk over to a waiting reveal)
  return { pending };
})();
