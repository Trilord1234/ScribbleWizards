/* Scribble Wizards — finale3d.js
   5.0.0: the four 3D cinematics of the finale (offering of the stars, first explosion, final blow, lost clash): hooks, drawings and sounds for js/intro.js. */
/* ---------- finale 3d ---------- */
// The four 3D cinematics of the finale (scenes of js/intro.js, SWIntro.scene(name, opts)):
//   offer3d()       the offering of the stars: the full star of the map is clicked (mapShrineClick, menu.js); once in
//                   full (cm_offer3d), then the 2D climb as before
//   jqWake3d(Q)     the Last Judgement's first explosion: the 'black' + 'wake' of the final judgement (upJQ, render.js);
//                   short version from the 2nd time in the session
//   blast3d(Q)      the clash of beams won: the final blow (upJQ); once in full (cm_blast3d), then a short version
//   qteFail3d(Q)    the clash of beams lost: the skeleton gag and the ashes (upJQ); short version from the 2nd defeat
// js/intro.js comes through introLoad() (one shared load), preloaded when the final judgement starts (serJQStart) and
// when the full star is on the map (mapShrine). Each scene falls back to the game's own 2D if js/intro.js is not there
// in time (offer 4 s, ko 2.5 s, blast 3 s, qtefail 2.5 s), without WebGL, on a failure or a lost context, and when
// another scene is already playing. The game is paused (and its music silenced or muffled) while a scene plays.
let offer3d, jqWake3d, blast3d, qteFail3d;
(function () {
  'use strict';
  const shrine2D = () => mapShrineClick2D(); // (the 2D way, kept for the fallback)
  const OFFER = { on: false };
  // the colours of our sleeves and hands: the current robe (bonus robes and the cousins' pyjamas included)
  function offerColors() {
    const w = WZ[0],
      k = typeof wSkin === 'function' ? wSkin(w) : null,
      robe = robeCol(w);
    return { robe, cuff: k ? SKINS[k].cuff : '#f6c453', hand: '#ffd9b8', stars: !k };
  }
  // its sounds (the game's synth); the book's sounds are the opening's
  function offerSfx(ev, d) {
    if (!AC) return;
    const t = AC.currentTime,
      o = { out: AU.mw };
    if (ev === 'start') {
      auSyn('pad', 57, t, 4, 0.14, o);
      auSyn('pad', 64, t + 0.2, 4, 0.1, o);
      auDrum('swell', t, 0.25, { d: 1.6 });
    } else if (ev === 'chest') {
      if (d && d.i % 2 === 0) auNz(t, 0.25, 'bandpass', 1200, 3800, 0.035, { a: 0.03 });
    } else if (ev === 'chime') {
      // a rising pentatonic scale, a bell per star (faster and higher as the star fills)
      const P = [0, 2, 4, 7, 9],
        i = d ? d.i : 0,
        m = 72 + P[i % 5] + 12 * Math.min(2, Math.floor(i / 5) % 3);
      auSyn('bell', m, t, 1.2, 0.13, Object.assign({ pan: Math.sin(i * 1.7) * 0.4 }, o));
    } else if (ev === 'full') {
      auDrum('crash', t, 0.45);
      auDrum('timp', t, 0.5);
      auDrum('swell', t, 0.5, { d: 1.6 });
      [69, 76, 81, 85, 88, 93].forEach((m, i) => auSyn('bell', m, t + i * 0.07, 2.6, 0.14, o));
      auSyn('pad', 69, t + 0.1, 3.2, 0.18, o);
      auSyn('pad', 76, t + 0.1, 3.2, 0.14, o);
    } else if (ev === 'step') {
      const i = d ? d.i : 0;
      auSyn('pluck', 76 + (((i / 3) | 0) % 12), t, 0.5, 0.12, o);
    } else if (ev === 'stairs') {
      [81, 85, 88, 93].forEach((m, i) => auSyn('bell', m, t + i * 0.18, 2, 0.1, o));
    } else if (ev === 'book' || ev === 'open' || ev === 'close')
      introSfx(ev === 'open' ? 'bookOpen' : ev === 'close' ? 'close' : 'book');
    else if (ev === 'grip') {
      auSyn('bell', 88, t, 1.6, 0.14, o);
      auNz(t, 0.4, 'bandpass', 2400, 6000, 0.05, { a: 0.02 });
    } else if (ev === 'walk' || ev === 'climb') {
      auDrum('tom', t, 0.08);
      if (ev === 'climb') auSyn('bell', 84 + Math.floor(Math.random() * 3) * 3, t, 0.9, 0.07, o);
    } else if (ev === 'end') {
      auDrum('swell', t, 0.4, { d: 1.2 });
      auSyn('pad', 81, t, 2.4, 0.12, o);
    }
  }
  // the game's own wand drawing (paintWand), for the hand
  function drawWand(g, tt) {
    const w = WZ[0];
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    paintWand(g, w.wand || 'bois', col, tt, false);
  }
  const drawWiz = (g, ...a) => {
    const o = ctx;
    ctx = g;
    try {
      bgWiz(g, ...a);
    } finally {
      ctx = o;
    }
  };
  // the scene's options
  OFFER.build = n => {
    let wcol = '#ffd76e';
    try {
      wcol = spellCol(compW(WZ[0]));
    } catch (e) {}
    return {
      n,
      low: qLvl === 'eco' || qLvl === 'rapide',
      mute: !!OPT.mute,
      drawWiz,
      drawWand,
      wandCol: wcol,
      reduce: (() => {
        try {
          return typeof reduceMo !== 'undefined'
            ? reduceMo.matches
            : matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) {
          return false;
        }
      })(),
      colors: offerColors(),
      event: offerSfx,
    };
  };
  function mapRestart() {
    MAP.stop = false;
    if (!MAP.raf) {
      MAP.last = performance.now();
      MAP.raf = requestAnimationFrame(mapLoop);
    }
  }
  // true when the 3D offering takes the click (mapShrineClick, menu.js); false: the 2D way
  offer3d = function () {
    const have = shrineStars(),
      max = SHRINE_MAX();
    // (the full 3D offering plays once; afterwards, and on every retry of the Seraph, the 2D climb as before)
    if (have < max || MAP.ascend || store.get('sw_offer3d', 0)) return false;
    if (OFFER.on) return true;
    OFFER.on = true;
    MAP.keys = {};
    MAP.wiz.way = [];
    MAP.wiz.tx = null;
    mapSfx('magic');
    const E0 = MAPEGG.star; // (at once, a little burst of light on the star: the click was heard)
    E0.anim = 1.2;
    for (let i = 0; i < 16; i++)
      MAP.parts.push({
        x: E0.x + rnd(-16, 16),
        y: E0.y - 62 + rnd(-16, 16),
        vx: rnd(-70, 70),
        vy: rnd(-110, -20),
        l: 0.9,
        c: '#ffd76e',
        s: 3,
        g: 0,
        glow: 1,
      });
    // a slow or missing js/intro.js: after 4 s, the 2D way (a late load is ignored)
    let settled = false;
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      OFFER.on = false;
      shrine2D();
    }, 4000);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene) {
        OFFER.on = false;
        return shrine2D();
      }
      ensureAudio();
      if (AC && AC.state !== 'running') AC.resume();
      INTRO.on = true; // (the map's music fades out: the scene has its own sounds)
      if (typeof musicTick === 'function') musicTick();
      MAP.stop = true; // (the map rests under the 3D: one canvas to draw, not two)
      window.SWIntro.scene('offer', OFFER.build(have)).then(how => {
        OFFER.on = false;
        INTRO.on = false;
        if (typeof musicTick === 'function') musicTick();
        mapRestart();
        if (how === 'nogl' || how === 'busy') return shrine2D();
        store.set('sw_offer3d', 1);
        // the 2D climb, already under way: the steps are up, Titi is at the foot of the stairs
        const E = MAPEGG.star;
        MAP.keys = {};
        MAP.wiz.way = [];
        MAP.wiz.tx = null;
        MAP.view = 'near';
        MAP.wiz.x = E.x - 30;
        MAP.wiz.y = E.y + 6;
        MAP.ascend = { t: how === 'skip' ? 1.4 : 3.3, sx: MAP.wiz.x, sy: MAP.wiz.y };
        if (how === 'skip')
          mapSay([E.x, E.y - 80], 'L’étoile est pleine… un chemin s’ouvre vers les Cieux !');
      });
    });
    return true;
  };
})();
(function () {
  'use strict';
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  const KO3 = { n: 0 }; // (how many times this session: from the 2nd one, the short version)
  // our sleeves and wand, in the robe and wand of the moment (as scene 'offer' does)
  function koColors() {
    try {
      const w = WZ[0],
        k = typeof wSkin === 'function' ? wSkin(w) : null;
      return { robe: robeCol(w), cuff: k ? SKINS[k].cuff : '#f6c453', hand: '#ffd9b8', stars: !k };
    } catch (e) {
      return null;
    }
  }
  function drawWand(g, tt) {
    const w = WZ[0];
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    paintWand(g, w.wand || 'bois', col, tt, false);
  }

  // the angel, drawn by the game into the scene's canvas: centred on its eye, wings spread, glory left out (the scene
  // has its own); hardSkin gives the devoured colours (SER_FUSE) once fused
  function seraphPainter(e) {
    const B0 = e.boss || {},
      B = Object.assign({}, B0, {
        intro: 0,
        trans: 0,
        dying: 0,
        sw4: null,
        sing: 0,
        ph: Math.max(2, B0.ph || 1),
      }),
      e2 = Object.assign({}, e, { boss: B, noGlory: true, flash: 0, freeze: 0, stun: 0 });
    return (g, t, w, h) => {
      const o = ctx;
      ctx = g;
      try {
        e2.t = (e.t || 0) + t;
        e2.x = WZ[0] ? WZ[0].x : e.x;
        const k = w / 1880;
        g.translate(w / 2, h * 0.47);
        g.scale(k, k);
        g.save();
        g.translate(0, e.h / 2); // (the drawing puts its eye at -h/2, before its own scale)
        const HS = typeof hardSkin === 'function' ? hardSkin(e2) : null,
          TL = HS && HS.f && typeof tintBegin === 'function' ? tintBegin(e2, HS.f) : null;
        try {
          DRAW2.seraph(e2, 1, false);
        } finally {
          if (TL) tintEnd(TL);
        }
        g.restore();
        // once devoured: the dark tentacles hanging below it (and its wounds and maw), as the game draws them
        // (seraphFusedFx, in world coordinates around serCore; its sway follows G.time, frozen while the game is paused)
        if (B.fused && typeof seraphFusedFx === 'function') {
          const gt = G.time,
            c = serCore(e2);
          G.time = gt + t;
          g.save();
          try {
            g.translate(-c.x, -c.y);
            seraphFusedFx(e2);
          } finally {
            g.restore();
            G.time = gt;
          }
        }
        // the tentacles fade into the clouds at the bottom of the card
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'destination-out';
        const fb = g.createLinearGradient(0, h * 0.8, 0, h);
        fb.addColorStop(0, 'rgba(0,0,0,0)');
        fb.addColorStop(1, 'rgba(0,0,0,1)');
        g.fillStyle = fb;
        g.fillRect(0, h * 0.8, w, h * 0.2);
        g.globalCompositeOperation = 'source-over';
      } finally {
        ctx = o;
      }
    };
  }

  // the scene's sounds: the 2D wake's own (crack + boom, roar, whoosh), and a few more with the game's synths
  function koSfx(ev) {
    if (typeof AC === 'undefined' || !AC || OPT.mute) return;
    const t = AC.currentTime,
      o = { out: AU.sw };
    try {
      if (ev === 'open') {
        auSyn('sub', 33, t, 2.2, 0.18, o);
      } else if (ev === 'rise') {
        dvSfx('crack');
        sfx('boom');
      } else if (ev === 'aim') {
        dvSfx('roar');
      } else if (ev === 'rush') {
        sfx('whoosh');
      } else if (ev === 'slow') {
        auSyn('sub', 31, t, 1.6, 0.3, o);
        auDrum('tom', t + 0.05, 0.5);
        auDrum('tom', t + 0.7, 0.45);
        auNz(t, 1.5, 'bandpass', 4500, 700, 0.1, Object.assign({ a: 1.1 }, o));
      } else if (ev === 'impact') {
        dvSfx('parry');
        [76, 72, 69].forEach((m, k) => auSyn('bell', m, t + k * 0.12, 1.6, 0.12, o));
      }
    } catch (e) {}
  }

  // the 2D way: let the game play its own 'black' and 'wake'
  const back2d = Q => {
    Q.ko3 = 2;
  };
  function play3d(Q) {
    let settled = false;
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      back2d(Q);
    }, 2500);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) return back2d(Q);
      let wcol = '#ffd76e';
      try {
        wcol = spellCol(compW(WZ[0]));
      } catch (er) {}
      const wasPaused = G.paused;
      let done = false;
      // under the white: straight to 'getup', as the end of the 2D 'wake' does
      const toGetup = () => {
        if (done) return;
        done = true;
        G.paused = wasPaused;
        if (G.sq === Q) {
          Q.ko3 = 3;
          Q.st = 'getup';
          Q.st_t = 0;
          Q.scene = 0;
          G.flash = 0.5;
        }
      };
      G.paused = true;
      let p;
      try {
        p = window.SWIntro.scene('ko', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          palette: 'gold',
          short: ++KO3.n > 1,
          colors: koColors(),
          drawWand,
          drawSeraph: Q.e ? seraphPainter(Q.e) : null,
          wandCol: wcol,
          event: koSfx,
          onWhite: toGetup,
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        if (how === 'nogl') {
          G.paused = wasPaused;
          done = true;
          return back2d(Q);
        }
        toGetup();
      }).catch(() => toGetup());
    });
  }

  // upJQ (render.js) asks at each frame of the final judgement's 'black': true = the 3D has it (the game waits on its
  // black until the 3D takes over or gives back to the 2D); false = the game's own 'black' and 'wake'
  jqWake3d = function (Q) {
    if (Q.ko3 === 2) return false;
    if (!Q.ko3) {
      Q.ko3 = 1;
      play3d(Q);
    }
    if (Q.ko3 === 1) {
      Q.st_t = 0; // (frozen on the black until the 3D takes over, or gives back to the 2D)
      return true;
    }
    return false;
  };
})();
(function () {
  'use strict';
  const BL = { on: false };
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };

  // ---- the game's drawings, painted into the scene's canvases ----
  // Titi without his arm (the arm is two cards of its own): the region x -180..180, y GROUND-250..GROUND+20 round him.
  // For the close-ups his hat sits 7 px higher, so that his eye shows, and his face takes the effort of the spell
  // (m.effort 0..1: a frown, a squint, red cheeks; m.shout 0..1: his mouth open under the moustache).
  let off = null;
  const HAT_UP = 7,
    CUT = -91.2; // (the brim's lower edge, in the wizard's own frame)
  function face(g, m) {
    const ef = Math.max(0, Math.min(1, m.effort || 0)),
      sh = Math.max(0, Math.min(1, m.shout || 0)),
      INK = 'rgba(20,10,30,.85)';
    g.fillStyle = '#ffd9b8';
    g.beginPath();
    g.arc(2, -88, 15, 0, TAU);
    g.fill();
    if (ef > 0) {
      g.fillStyle = `rgba(255,110,100,${(0.3 * ef).toFixed(3)})`;
      g.beginPath();
      g.ellipse(7, -86.5, 6, 3.6, 0, 0, TAU);
      g.fill();
    }
    // the beard (drawWizard0's own shape)
    g.fillStyle = '#f4f2ff';
    g.beginPath();
    g.moveTo(-12, -86);
    g.quadraticCurveTo(-8, -50, 6, -44);
    g.quadraticCurveTo(12, -60, 16, -86);
    g.quadraticCurveTo(2, -78, -12, -86);
    g.fill();
    if (sh > 0.04) {
      // a shout: a dark open mouth in the beard, under a moustache
      g.fillStyle = '#5a1630';
      g.beginPath();
      g.ellipse(10.2, -77.5, 2.2 + 1.6 * sh, 1.2 + 2.6 * sh, 0.15, 0, TAU);
      g.fill();
      g.fillStyle = '#e0607a';
      g.beginPath();
      g.ellipse(10.4, -76.2 + 1.2 * sh, 1.3 + 0.9 * sh, 0.6 + 0.9 * sh, 0.15, 0, TAU);
      g.fill();
      g.fillStyle = '#f4f2ff';
      g.beginPath();
      g.moveTo(2, -82.5);
      g.quadraticCurveTo(9, -78.5 - 0.5 * sh, 16, -81.5);
      g.quadraticCurveTo(10, -84, 2, -82.5);
      g.fill();
    }
    // the eye: a dot, squeezed shut (a ">") by the effort
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (ef < 0.55) {
      g.fillStyle = '#222';
      g.beginPath();
      g.ellipse(8, -92, 2.1, 2.1 * (1 - ef * 0.8), 0, 0, TAU);
      g.fill();
    } else {
      g.strokeStyle = '#222';
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(5.4, -94.4);
      g.lineTo(9.8, -92);
      g.lineTo(5.4, -89.6);
      g.stroke();
    }
    // a bushy white eyebrow, frowning toward the nose
    const by = -95.6,
      dip = 2.6 * ef;
    g.fillStyle = '#f4f2ff';
    g.strokeStyle = 'rgba(60,40,80,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(1.5, by - 0.2);
    g.quadraticCurveTo(7, by - 1.6 + dip * 0.2, 13.2, by + dip - 0.2);
    g.lineTo(12.8, by + dip + 1.1);
    g.quadraticCurveTo(7, by + 0.4 + dip * 0.5, 2, by + 1.2);
    g.closePath();
    g.fill();
    g.stroke();
    // the nose (and its cheek, as in the game)
    g.fillStyle = '#f0a58a';
    g.beginPath();
    g.arc(14, -87, 3.4, 0, TAU);
    g.fill();
    if (ef > 0.5) {
      // two little lines of effort at the temple
      g.strokeStyle = `rgba(90,40,60,${((ef - 0.5) * 1.4).toFixed(3)})`;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-3, -95);
      g.lineTo(-6, -98);
      g.moveTo(-4, -92);
      g.lineTo(-8, -93);
      g.stroke();
    }
  }
  function drawBody(g, t, cw, ch, m) {
    m = m || {};
    if (!off || off.width !== cw || off.height !== ch) {
      off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
    }
    const o2 = off.getContext('2d');
    o2.setTransform(1, 0, 0, 1, 0, 0);
    o2.clearRect(0, 0, cw, ch);
    const w = WZ[0],
      o = ctx,
      sv = {
        x: w.x,
        side: w.side,
        aim: w.aim,
        name: w.name,
        heat: w.heat,
        broke: w.broke,
        shield: w.shield,
        hurt: w.hurt,
        recoil: w.recoil,
        surp: w.surp,
      },
      gt = G.time,
      ga = G.aim,
      inv = G.invT;
    const k = cw / 360;
    ctx = o2;
    try {
      Object.assign(w, {
        x: 180,
        side: 1,
        aim: 0,
        name: '',
        heat: 0,
        broke: 0,
        shield: 0,
        hurt: 0,
        recoil: 0,
        surp: 0,
      });
      G.invT = 0;
      G.time = gt + t;
      G.aim = { x: 900, y: GROUND - 72 }; // (the arm straight out to the right, where it is erased below)
      o2.scale(k, k);
      o2.translate(0, -(GROUND - 250));
      drawWizard(w, GROUND, null);
      o2.clearRect(180 + 19, GROUND - 85, 200, 24);
    } finally {
      Object.assign(w, sv);
      G.time = gt;
      G.aim = ga;
      G.invT = inv;
      ctx = o;
    }
    if (m.plain) {
      g.drawImage(off, 0, 0);
      return;
    }
    // the body below the brim as it is; his face, redrawn; the hat above, lifted
    const cut = k * (250 + CUT),
      up = k * HAT_UP;
    g.save();
    g.beginPath();
    g.rect(0, cut, cw, ch - cut);
    g.clip();
    g.drawImage(off, 0, 0);
    g.restore();
    g.save();
    g.scale(k, k);
    g.translate(180, 250);
    face(g, m);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, cut - up);
    g.clip();
    g.drawImage(off, 0, -up);
    g.restore();
  }
  const INKC = 'rgba(20,10,30,.85)';
  // his sleeve: a bell sleeve from the shoulder (0,0) to the wrist (25,0), in a 44 x 32 region (the shoulder at 10,16)
  function drawSleeve(g, t, cw, ch) {
    const w = WZ[0],
      skn = wSkin(w),
      robe = robeCol(w),
      k = cw / 44;
    g.scale(k, k);
    g.translate(10, 16);
    const path = () => {
      g.beginPath();
      g.moveTo(-3, -6.5);
      g.quadraticCurveTo(10, -7.5, 22, -11);
      g.quadraticCurveTo(27.5, 0, 22, 11);
      g.quadraticCurveTo(10, 8, -3, 6.5);
      g.arc(-3, 0, 6.5, Math.PI / 2, Math.PI * 1.5);
      g.closePath();
    };
    const gr = g.createLinearGradient(0, -11, 0, 11);
    gr.addColorStop(0, shade(robe, 0.18));
    gr.addColorStop(0.55, robe);
    gr.addColorStop(1, shade(robe, -0.35));
    path();
    g.fillStyle = gr;
    g.fill();
    g.save();
    path();
    g.clip();
    g.fillStyle = skn ? SKINS[skn].cuff : '#f6c453';
    g.beginPath();
    g.moveTo(17.5, -12);
    g.quadraticCurveTo(22.5, 0, 17.5, 12);
    g.lineTo(30, 12);
    g.lineTo(30, -12);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(20,10,30,.28)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(4, 2.5);
    g.quadraticCurveTo(10, 4, 15, 3);
    g.moveTo(6, -3);
    g.quadraticCurveTo(11, -3.5, 14, -5);
    g.stroke();
    if (!skn) {
      g.fillStyle = '#ffe28a';
      g.save();
      g.translate(8, -0.5);
      starPath(g, 3.2, 1.4, 5);
      g.fill();
      g.restore();
    }
    g.restore();
    // the opening of the sleeve (dark inside) and the ink line
    g.fillStyle = shade(robe, -0.6);
    g.beginPath();
    g.ellipse(23.6, 0, 2.2, 8.6, 0, 0, TAU);
    g.fill();
    path();
    g.lineWidth = 2.3;
    g.strokeStyle = INKC;
    g.lineJoin = 'round';
    g.stroke();
  }
  // his hand round the wand: the wrist at (0,0), in a 60 x 32 region (the wrist at 8,16); the tip ~39 px from the wrist
  function drawHand(g, t, cw, ch) {
    const w = WZ[0],
      k = cw / 60;
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    g.scale(k, k);
    g.translate(8, 16);
    g.save();
    g.translate(1, 0);
    paintWand(g, w.wand || 'bois', col, G.time + t, false);
    g.restore();
    g.lineJoin = 'round';
    g.lineWidth = 1.5;
    g.strokeStyle = INKC;
    g.fillStyle = '#ffd9b8';
    g.beginPath();
    g.arc(4.5, 0, 6.3, 0, TAU);
    g.fill();
    g.stroke();
    // the fingers curled over the wand, and the thumb on top
    g.fillStyle = '#ffd9b8';
    for (const [x, y] of [
      [8.6, -2.6],
      [9.2, 0.6],
      [8.4, 3.6],
    ]) {
      g.beginPath();
      g.ellipse(x, y, 2.6, 1.9, 0, 0, TAU);
      g.fill();
      g.stroke();
    }
    g.beginPath();
    g.ellipse(6.5, -4.6, 3.8, 1.9, -0.25, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(240,165,138,.6)';
    g.beginPath();
    g.arc(3, 1.5, 2.2, 0, TAU);
    g.fill();
  }
  // the angel as the clash shows it (drawClash: x 1180, eye at y 520, scale 1.05), without its glory (the scene has its
  // own); part 'body' = drawEnemy, part 'fx' = seraphFusedFx (its tentacles, wounds and maw: a card of their own, so that
  // the scene can blacken the angel and keep them as drawAsh does)
  function seraphPainter(e) {
    return (g, t, cw, ch, part) => {
      const o = ctx,
        gt = G.time,
        sv = { x: e.x, y: e.y, sS: e.sS, noGlory: e.noGlory, flash: e.flash };
      ctx = g;
      try {
        G.time = gt + t;
        const k = cw / 1400;
        g.scale(k, k);
        g.translate(-(1180 - 700), -(520 - 580));
        e.x = 1180;
        e.y = 520 + e.h / 2;
        e.sS = 1.05;
        e.noGlory = true;
        e.flash = 0;
        if (part === 'ash') {
          // (drawAsh: the fused colours without the aura; the scene blackens it and burns it away)
          const Tn = tintBegin(e, SER_FUSE.f);
          try {
            drawEnemy0(e);
          } finally {
            tintEnd(Tn);
          }
        } else if (part !== 'fx') drawEnemy(e);
        if (part === 'fx' && typeof seraphFusedFx === 'function') seraphFusedFx(e);
      } finally {
        Object.assign(e, sv);
        G.time = gt;
        ctx = o;
      }
    };
  }

  // ---- the scene's sounds, with the game's own synths ----
  function blSfx(ev, i) {
    if (typeof AC === 'undefined' || !AC || OPT.mute) return;
    const t = AC.currentTime,
      o = { out: AU.sw };
    try {
      if (ev === 'start') {
        // the charge: a hum rising under a choir chord that builds note by note, wind gathering
        const d = Math.max(0.8, i || 3);
        auSyn('sub', 38, t, d + 0.6, 0.22, o);
        auNz(t, d + 0.4, 'bandpass', 260, 3600, 0.09, Object.assign({ a: d * 0.8 }, o));
        [50, 57, 62, 65, 69, 74].forEach((m, k) =>
          auSyn('pad', m, t + (k * d) / 6, d - (k * d) / 6 + 0.5, 0.07 + k * 0.01, o)
        );
        const os = AC.createOscillator(),
          gg = AC.createGain();
        os.type = 'sawtooth';
        os.frequency.setValueAtTime(70, t);
        os.frequency.exponentialRampToValueAtTime(330, t + d);
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.exponentialRampToValueAtTime(0.05, t + d * 0.9);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
        const lp = AC.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        os.connect(lp);
        lp.connect(gg);
        gg.connect(AU.sw);
        os.start(t);
        os.stop(t + d + 0.4);
        dvSfx('charge');
      } else if (ev === 'windup') {
        dvSfx('inhale');
        auNz(t, 0.9, 'bandpass', 900, 5000, 0.08, Object.assign({ a: 0.7 }, o));
      } else if (ev === 'throw') {
        sfx('whoosh');
        auNz(t, 0.5, 'bandpass', 4000, 500, 0.14, Object.assign({ a: 0.03 }, o));
      } else if (ev === 'beam') {
        sfx('fireup');
        dvSfx('beam');
        auSyn('brass', 62, t, 1.2, 0.16, o);
        auSyn('brass', 69, t + 0.05, 1.2, 0.12, o);
        auNz(t, (i || 1.3) + 0.2, 'bandpass', 600, 2600, 0.08, Object.assign({ a: 0.05 }, o));
      } else if (ev === 'impact') {
        sfx('boom');
        dvSfx('parry');
        auDrum('timp', t, 0.9);
        auDrum('crash', t + 0.02, 0.7);
      } else if (ev === 'block') {
        // (the clash goes on: his wand holds the angel's beam)
        dvSfx('beam');
        auNz(t, 2.4, 'bandpass', 500, 900, 0.05, Object.assign({ a: 0.2 }, o));
      } else if (ev === 'blow') {
        sfx('boom');
        dvSfx('parry');
        auDrum('timp', t, 0.6);
      } else if (ev === 'rush') {
        // he stops blocking: the angel's beam races back at him
        dvSfx('roar');
        dvSfx('beam');
        auNz(t, 1.3, 'bandpass', 300, 2400, 0.09, Object.assign({ a: 1.1 }, o));
      } else if (ev === 'cry') {
        // (the game's own 'ash' step: the angel cries out in our light, then burns away)
        dvSfx('roar');
        sfx('horn');
      } else if (ev === 'ash') {
        sfx('evil');
        auNz(t, 2.2, 'bandpass', 1800, 300, 0.06, Object.assign({ a: 0.3 }, o));
      } else if (ev === 'skip') {
        sfx('whoosh');
      }
    } catch (e) {}
  }

  function play(Q) {
    const e = Q.e;
    BL.on = true;
    const wasPaused = G.paused;
    G.paused = true; // (the 'win' step waits at its very first frame)
    let resumed = false,
      settled = false;
    // where: 'win' = the game's 'win' step from its start (our beam grows and swallows the angel, then 'ash');
    //        'space' = the scene has shown the angel burning away in our beam: straight on to the view from space
    //        (which opens on white, like the end of 'ash'); null = nothing happened (no 3D): the game goes on untouched
    const resume = where => {
      if (resumed) return;
      resumed = true;
      G.paused = wasPaused;
      INTRO.on = false;
      if (where === 'space' && G.sq === Q) {
        e.hp = 0;
        G.sq = { k: 'fin', t: 0, e, ev: {}, st: 'space', st_t: 0, scene: 1, p: 1 };
        G.flash = 0;
        G.shake = 0;
        // (a tap or Space right after the overlay must not skip the view from space: input is ignored for 1 s)
        const eat = ev => {
          ev.stopPropagation();
          if (ev.cancelable) ev.preventDefault();
        };
        const kinds = ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'];
        kinds.forEach(k => addEventListener(k, eat, { capture: true, passive: false }));
        setTimeout(() => {
          kinds.forEach(k => removeEventListener(k, eat, { capture: true }));
          if (G.sq && G.sq.k === 'fin') G.sq.skip = 0;
        }, 1000);
      } else if (where) {
        G.flash = 0.4; // (a short flash: the 2D frame must not look washed out)
        G.shake = Math.max(G.shake || 0, 30);
      }
      if (typeof musicTick === 'function') musicTick();
    };
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      BL.on = false;
      resume(null);
    }, 3000);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) {
        BL.on = false;
        return resume(null);
      }
      const seen = !!store.get('sw_blast3d', 0);
      let wcol = '#ffd76e';
      try {
        wcol = spellCol(compW(WZ[0]));
      } catch (er) {}
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      let p;
      try {
        p = window.SWIntro.scene('blast', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          short: seen,
          drawBody,
          drawSleeve,
          drawHand,
          drawSeraph: seraphPainter(e),
          wandCol: wcol,
          event: blSfx,
          onWhite: where => {
            store.set('sw_blast3d', 1);
            resume(where === 'space' ? 'space' : 'win');
          },
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        BL.on = false;
        resume(how === 'nogl' ? null : 'win');
      }).catch(() => {
        BL.on = false;
        resume(null);
      });
    });
  }

  // upJQ (render.js): the clash was just won
  blast3d = function (Q) {
    if (!BL.on && G.sub === 'adv') play(Q);
  };
})();
(function () {
  'use strict';
  const QF = { on: false, n: 0 }; // (n: clashes lost this session: from the 2nd one, the short version)
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };

  // ---- the game's drawings, painted into the scene's canvases ----
  const SKY_INK = '#22134a',
    BONE = '#f6f0ff';
  // the wizard alone, without his arm: the region x -180..180, y GROUND-250..GROUND+20 round him (as scene3d_blast.js)
  function wizardInto(g, t, cw) {
    const w = WZ[0],
      sv = {
        x: w.x,
        side: w.side,
        aim: w.aim,
        name: w.name,
        heat: w.heat,
        broke: w.broke,
        shield: w.shield,
        hurt: w.hurt,
        recoil: w.recoil,
        surp: w.surp,
      },
      gt = G.time,
      ga = G.aim,
      inv = G.invT,
      o = ctx;
    ctx = g;
    try {
      Object.assign(w, {
        x: 180,
        side: 1,
        aim: 0,
        name: '',
        heat: 0,
        broke: 0,
        shield: 0,
        hurt: 0,
        recoil: 0,
        surp: 0,
      });
      G.invT = 0;
      G.time = gt + t;
      G.aim = { x: 900, y: GROUND - 72 };
      const k = cw / 360;
      g.scale(k, k);
      g.translate(0, -(GROUND - 250));
      drawWizard(w, GROUND, null);
      g.clearRect(180 + 19, GROUND - 85, 200, 24);
    } finally {
      Object.assign(w, sv);
      G.time = gt;
      G.aim = ga;
      G.invT = inv;
      ctx = o;
    }
  }
  // a bone: a rounded stick with a knob at each end
  function bone(g, x0, y0, x1, y1, r) {
    g.lineCap = 'round';
    g.lineWidth = r * 1.2;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0),
      nx = -Math.sin(a) * r * 0.55,
      ny = Math.cos(a) * r * 0.55;
    for (const [x, y] of [
      [x0, y0],
      [x1, y1],
    ]) {
      g.beginPath();
      g.arc(x + nx, y + ny, r * 0.85, 0, TAU);
      g.arc(x - nx, y - ny, r * 0.85, 0, TAU);
      g.fill();
    }
  }
  // the cartoon X-ray: his shape gone dark blue in the light, bones glowing white, the hat still on, the beard's outline
  function drawSkeleton(g, t, cw, ch) {
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const s = c.getContext('2d');
    wizardInto(s, t, cw);
    const k = cw / 360,
      Y = 250; // (the wizard's feet at (180, 250) of the region)
    // the hat (above the brim's lower edge) keeps its colours: only the rest goes dark
    const hatCut = Y - 95;
    g.save();
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, (Y - 170) * k, 0, Y * k);
    gr.addColorStop(0, '#3a2a7a');
    gr.addColorStop(1, SKY_INK);
    g.fillStyle = gr;
    g.fillRect(0, hatCut * k, cw, ch);
    g.restore();
    g.save();
    g.scale(k, k);
    g.translate(180, Y);
    // a pale rim (the light shining through)
    g.globalCompositeOperation = 'source-atop';
    g.strokeStyle = 'rgba(190,160,255,.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-36, 0);
    g.quadraticCurveTo(-24, -40, -16, -74);
    g.lineTo(16, -74);
    g.quadraticCurveTo(24, -40, 36, 0);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.shadowColor = 'rgba(220,200,255,.9)';
    g.shadowBlur = 6;
    g.fillStyle = BONE;
    g.strokeStyle = BONE;
    // legs and feet peeking under the robe
    bone(g, -8, -22, -10, -3, 4);
    bone(g, 8, -22, 10, -3, 4);
    g.beginPath();
    g.ellipse(-6, -1, 8, 3, 0, 0, TAU);
    g.ellipse(14, -1, 8, 3, 0, 0, TAU);
    g.fill();
    // the pelvis
    g.beginPath();
    g.ellipse(-6, -24, 9, 6, -0.3, 0, TAU);
    g.ellipse(8, -24, 9, 6, 0.3, 0, TAU);
    g.fill();
    // the spine: little round vertebrae
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.ellipse(-2 + Math.sin(i * 0.6) * 1.2, -30 - i * 6.2, 3.6, 2.6, 0, 0, TAU);
      g.fill();
    }
    // the ribs: from the spine at his back, curving forward and down to the breastbone (he faces right)
    g.lineCap = 'round';
    g.lineWidth = 3.4;
    for (let i = 0; i < 4; i++) {
      const y = -68 + i * 8.5;
      g.beginPath();
      g.moveTo(-3, y);
      g.quadraticCurveTo(10 - i, y + 9, 16 - i * 1.5, y + 4);
      g.stroke();
    }
    bone(g, 16, -64, 13, -40, 2.2);
    // the collarbone and the other shoulder
    bone(g, -10, -66, 12, -66, 3); // (the shoulder below the jaw: the arm card pivots there in the X-ray)
    // the skull: big and round, an eye socket with a shine, a little nose hole, a grin full of teeth
    g.shadowBlur = 8;
    g.beginPath();
    g.arc(3, -90, 15.5, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(9, -78.5, 7.5, 5, 0.2, 0, TAU);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = SKY_INK;
    g.beginPath();
    g.ellipse(8, -91, 5.2, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(9.5, -93, 1.6, 0, TAU);
    g.fill();
    g.fillStyle = SKY_INK;
    g.beginPath();
    g.moveTo(15, -85);
    g.lineTo(17.5, -81);
    g.lineTo(13.5, -81.5);
    g.closePath();
    g.fill();
    g.strokeStyle = SKY_INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(3.5, -79);
    g.quadraticCurveTo(10, -75.5, 16, -80);
    g.stroke();
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(5.5 + i * 3, -80 + (i === 3 ? -0.6 : 0));
      g.lineTo(6 + i * 3, -76.5);
      g.stroke();
    }
    // the beard: only its dashed outline is left
    g.setLineDash([4, 3]);
    g.strokeStyle = 'rgba(240,232,255,.85)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-12, -86);
    g.quadraticCurveTo(-8, -50, 6, -44);
    g.quadraticCurveTo(12, -60, 16, -86);
    g.stroke();
    g.setLineDash([]);
    g.restore();
    // the hat stays on, on top of the skull
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, hatCut * k);
    g.clip();
    g.drawImage(c, 0, 0);
    g.restore();
  }
  function drawBody(g, t, cw, ch, skel) {
    if (skel) return drawSkeleton(g, t, cw, ch);
    wizardInto(g, t, cw);
  }
  // his arm and wand, exactly as drawWizard0 draws them, pointing right from the shoulder at (12, 34); X-ray: arm bones
  function drawArm(g, t, cw, ch, skel) {
    const w = WZ[0],
      skn = wSkin(w),
      robe = robeCol(w);
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    const k = cw / 112;
    g.scale(k, k);
    g.translate(12, 34);
    g.lineCap = 'round';
    if (skel) {
      g.strokeStyle = SKY_INK;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(26, 0);
      g.stroke();
      g.shadowColor = 'rgba(220,200,255,.9)';
      g.shadowBlur = 5;
      g.fillStyle = g.strokeStyle = BONE;
      bone(g, 1, 0, 13, 0, 2.6);
      bone(g, 15, 0, 25, 0, 2.4);
      g.lineWidth = 2.2;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(27, i * 2);
        g.lineTo(33, i * 3.2);
        g.stroke();
      }
      g.shadowBlur = 0;
    } else {
      g.strokeStyle = robe;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(26, 0);
      g.stroke();
      if (skn) {
        g.strokeStyle = SKINS[skn].cuff;
        g.lineWidth = 13;
        g.lineCap = 'butt';
        g.beginPath();
        g.moveTo(19, 0);
        g.lineTo(24, 0);
        g.stroke();
        g.lineCap = 'round';
      }
      g.fillStyle = '#ffd9b8';
      g.beginPath();
      g.arc(30, 0, 6, 0, TAU);
      g.fill();
    }
    g.save();
    g.translate(26, 0);
    paintWand(g, w.wand || 'bois', col, G.time + t, false);
    g.restore();
  }
  // the angel as the clash shows it (drawClash: x 1180, eye at y 520, scale 1.05), without its glory (the scene has its own)
  function seraphPainter(e) {
    return (g, t, cw, ch) => {
      const o = ctx,
        gt = G.time,
        sv = { x: e.x, y: e.y, sS: e.sS, noGlory: e.noGlory, flash: e.flash };
      ctx = g;
      try {
        G.time = gt + t;
        const k = cw / 1400;
        g.scale(k, k);
        g.translate(-(1180 - 700), -(520 - 580));
        e.x = 1180;
        e.y = 520 + e.h / 2;
        e.sS = 1.05;
        e.noGlory = true;
        e.flash = 0;
        drawEnemy(e);
        if (typeof seraphFusedFx === 'function') seraphFusedFx(e);
      } finally {
        Object.assign(e, sv);
        G.time = gt;
        ctx = o;
      }
    };
  }

  // ---- the scene's sounds, with the game's own synths ----
  function qfSfx(ev, i) {
    if (typeof AC === 'undefined' || !AC || OPT.mute) return;
    const t = AC.currentTime,
      o = { out: AU.sw };
    try {
      if (ev === 'start') {
        dvSfx('beam');
        auSyn('sub', 33, t, 2.2, 0.22, o);
        auNz(t, 2, 'bandpass', 2400, 500, 0.08, Object.assign({ a: 0.1 }, o));
      } else if (ev === 'push') {
        // each shove of its beam: a low thud and a crackle, higher and higher
        auDrum('tom', t, 0.35 + 0.05 * (i || 0));
        auNz(t, 0.25, 'bandpass', 1500 + 300 * (i || 0), 4200, 0.06, Object.assign({ a: 0.01 }, o));
        if ((i || 0) % 2) dvSfx('beam');
      } else if (ev === 'contact') {
        sfx('boom');
        dvSfx('roar');
        auDrum('crash', t + 0.02, 0.6);
      } else if (ev === 'xray') {
        // the cartoon X-ray buzz: a square wave stuttering on and off
        const os = AC.createOscillator(),
          gg = AC.createGain();
        os.type = 'square';
        os.frequency.value = (i || 0) % 2 ? 196 : 247;
        gg.gain.setValueAtTime(0.0001, t);
        gg.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
        gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
        os.connect(gg);
        gg.connect(AU.sw);
        os.start(t);
        os.stop(t + 0.1);
      } else if (ev === 'dark') {
        auSyn('pad', 40, t, 2, 0.12, o);
        sfx('sad');
      } else if (ev === 'ash') {
        // as the angel turned to ash (the same 'evil' sound), a long hiss of embers
        sfx('evil');
        auNz(t, 1.4, 'bandpass', 5000, 900, 0.09, Object.assign({ a: 0.2 }, o));
      } else if (ev === 'white') {
        [76, 72, 69, 64].forEach((m, k) => auSyn('bell', m, t + k * 0.2, 2, 0.1, o));
      } else if (ev === 'skip') {
        sfx('whoosh');
      }
    } catch (e) {}
  }

  function play(Q) {
    const e = Q.e;
    QF.on = true;
    const wasPaused = G.paused;
    G.paused = true; // (the 'lose' step waits at its very first frame, under the game's white flash)
    let resumed = false,
      settled = false;
    // back to the 2D game as it was ('lose' plays its own way): when the 3D cannot run
    const resume2D = () => {
      if (resumed) return;
      resumed = true;
      QF.on = false;
      G.paused = wasPaused;
      INTRO.on = false;
      if (typeof musicTick === 'function') musicTick();
    };
    // the end of the 'lose' step, done under the white, with the plain "Perdu…" at once
    const finishLose = () => {
      if (resumed) return;
      resumed = true;
      G.paused = wasPaused;
      INTRO.on = false;
      if (typeof musicTick === 'function') musicTick();
      if (G.sq !== Q) return;
      G.failNow = true; // (levelFail: « Perdu… » at once, not a second later)
      try {
        G.sq = null;
        G.letterbox = 0;
        G.plat = null;
        e.boss.lock = 0;
        G.hearts = 1;
        hurtWizard(true);
        G.hearts = Math.max(0, G.hearts);
      } finally {
        G.failNow = false;
      }
      G.flash = 0;
      G.shake = 0;
      WZ[0].hurt = 0;
    };
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      resume2D();
    }, 2500);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) return resume2D();
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      let p;
      try {
        p = window.SWIntro.scene('qtefail', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          short: ++QF.n > 1,
          drawBody,
          drawArm,
          drawSeraph: seraphPainter(e),
          event: qfSfx,
          onWhite: finishLose,
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        QF.on = false;
        if (how === 'nogl') return resume2D();
        finishLose();
      }).catch(() => {
        QF.on = false;
        finishLose();
      });
    });
  }

  // upJQ (render.js): the clash was just lost
  qteFail3d = function (Q) {
    if (!QF.on && G.sub === 'adv') play(Q);
  };
})();
