/* Scribble Wizards — gameplay.js
   5.0.0: a fairer game for the little ones (kinder wand, Petit sorcier mode, rotate prompt, spectres, Ghost hint, charmed monsters). */
/* ---------- kids gameplay ---------- */
// A fairer game for the little ones:
//   2 a kinder wand in normal mode (10 % less heat per shot, a « Ça chauffe ! » warning, firing resumes by itself once it is repaired; the « POUF ! » cloud
//     and the cool-down dial are drawn here, overheat() itself is in projectiles.js);
//   3 the Petit sorcier mode (Options; offered after five defeats on a level): 10 hearts, no heat, slower enemy shots,
//     bosses at 65 %;  4 « Tourne ton téléphone ! » in portrait;  5 the Ghost hint for the spectres' levels;
//   6 enemy shots flying at the wizard get a pulsing ring;  7 no long-press menu / zoom / selection on the play area;
//   8 spectres are intangible but now and then solid for a moment (not in hard mode; collide() reads e._tang);
//   9 no heart from the Devourer's eyes (kill(), projectiles.js);  10 charmed monsters never hold a wave or the Seraph's seal.
// Hard mode keeps its original rules. New saved keys: OPT.petit (cm_opt), ADV.petit, cm_gp (defeat counts).
// fire, update, upEProjs, levelWin, startLevel, showResult, showScr, renderOptions, bonusStart, spawnEnemy, drawEnemy0,
// upSEye, upSWheel and render are wrapped.
const GP = {};
(function () {
  'use strict';
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const $q = s => document.querySelector(s);
  // f wrapped: before(args) runs first, after(args, pre, result) once f has run
  const wrapAfter = (f, after, before) =>
    function () {
      let pre;
      try {
        if (before) pre = before.apply(this, arguments);
      } catch (e) {
        console.error(e);
      }
      const r = f.apply(this, arguments);
      try {
        if (after) after.call(this, arguments, pre, r);
      } catch (e) {
        console.error(e);
      }
      return r;
    };
  const isTouch = () => {
    try {
      return (
        matchMedia('(pointer: coarse)').matches ||
        (typeof bgDevice === 'function' && bgDevice() === 'phone')
      );
    } catch (e) {
      return false;
    }
  };
  const safeSfx = k => {
    try {
      sfx(k);
    } catch (e) {}
  };

  /* ---------------- settings ---------------- */
  // Petit sorcier: adventure levels only, never in hard mode (the hard records stay untouched)
  const petitOn = () => !!OPT.petit && G.mode === 'arena' && G.sub === 'adv' && !G.hard;
  GP.petitOn = petitOn; // (read by overheat(), projectiles.js)
  const gpStore = {
    get() {
      try {
        return Object.assign({ fails: {} }, store.get('sw_gp', {}) || {});
      } catch (e) {
        return { fails: {} };
      }
    },
    set(v) {
      try {
        store.set('sw_gp', v);
      } catch (e) {}
    },
  };

  /* ---------------- CSS ---------------- */

  /* ================= 7. touch hygiene: long-press = no context menu / no shield, no selection, no double-tap zoom ================= */
  let lastPtr = { type: 'mouse', t: 0 };
  window.addEventListener(
    'pointerdown',
    e => {
      lastPtr = { type: e.pointerType || 'mouse', t: performance.now() };
    },
    true
  );
  window.addEventListener(
    'contextmenu',
    e => {
      const inPlay = e.target && e.target.closest && e.target.closest('#arena,.bgov');
      if (!inPlay) return;
      // a finger (Android long-press) or a pen: never the shield, never the browser menu. The mouse's right click keeps the shield.
      const touchy =
        lastPtr.type === 'touch' ||
        lastPtr.type === 'pen' ||
        (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents);
      if (touchy) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true
  );
  for (const ev of ['selectstart', 'dblclick', 'gesturestart'])
    document.addEventListener(
      ev,
      e => {
        const t = e.target && e.target.closest && e.target.closest('#arena,.bgov');
        if (
          t &&
          !(
            e.target.closest('input,textarea,[contenteditable]') ||
            e.target.closest('.menu .scr input')
          )
        )
          e.preventDefault();
      },
      { passive: false, capture: true }
    );

  /* ================= finger tracking (for « resume firing after the wand is repaired ») ================= */
  const P = { down: false, id: null };
  const arenaEl = document.getElementById('arena');
  if (arenaEl) {
    arenaEl.addEventListener(
      'pointerdown',
      e => {
        if (e.target.closest('.overlay,.bookbtn,#menu,.hudbtn,.tools,.wavetab,.gp-pop,.gp-tip'))
          return;
        if (e.button != null && e.button > 0) return;
        P.down = true;
        P.id = e.pointerId;
      },
      true
    );
  }
  const up = e => {
    if (P.id == null || e.pointerId === P.id) {
      P.down = false;
      P.id = null;
    }
  };
  window.addEventListener('pointerup', up, true);
  window.addEventListener('pointercancel', up, true);
  window.addEventListener('blur', () => (P.down = false));

  /* ================= 2. the wand: more headroom, a clear warning, firing resumes ================= */
  // (normal mode only; hard mode keeps the original rules; Petit sorcier has no heat at all)
  const kindHeat = () => G.mode === 'arena' && G.sub !== 'menu' && !G.hard;
  GP.kindHeat = kindHeat; // (read by overheat(), projectiles.js)
  const HEAT_MUL = 0.9; // each shot heats 10 % less (Trilord: 20 % was too much)
  {
    const inFire = fire;
    fire = function (w, ang) {
      const me = w === WZ[0],
        h0 = me ? w.heat || 0 : 0,
        b0 = me ? w.broke : 0;
      const r = inFire.apply(this, arguments);
      try {
        if (me && !(b0 > 0) && G.sub !== 'menu' && G.mode === 'arena') {
          const added = (w.heat || 0) - h0;
          if (petitOn()) {
            w.heat = 0;
          } else if (kindHeat() && added > 0) {
            w.heat = h0 + added * HEAT_MUL;
          }
        }
      } catch (e) {}
      return r;
    };
  }
  // 2c. BUG in the game (s158 → s162, projectiles.js line 12): the line « const {sx,sy,a}=aimInfo(w),tx=…,ty=… » was glued
  // to the end of a comment, so overheat() throws « tx is not defined » right after breaking the wand: no explosion, no
  // flying wand, no « Baguette surchauffée ! », no tip — the child only sees the wand stop firing. Fixed copy below
  // (used only when the game's own function still has the bug).
  // 2d. A new, kinder « it overheated » moment (Trilord): a big cartoon smoke cloud « POUF ! » at the wand's tip, soot
  // puffs on the wizard, little stars turning over his head while the wand cools, and a round cool-down dial with a
  // snowflake next to the heat gauge. About 1 s of cloud; the dial says « wait a moment » until the wand is back.
  const POUFS = (GP.POUFS = []); // (overheat() adds the clouds)
  GP.poufSfx = poufSfx;
  function poufSfx() {
    try {
      if (OPT.mute || OPT.sfx <= 0 || G.sub === 'menu') return;
      ensureAudio();
      if (!AC) return;
      const t = AC.currentTime + 0.01;
      if (typeof auNz === 'function') {
        auNz(t, 0.38, 'lowpass', 1400, 160, 0.22, { a: 0.005 });
        auNz(t + 0.02, 0.5, 'bandpass', 700, 220, 0.08, { q: 0.8 });
      }
      if (typeof auTone === 'function') {
        auTone(t, 320, 90, 0.28, 0.12, { w: 'triangle' });
        auTone(t + 0.36, 1500, 900, 0.12, 0.03, { w: 'sine' }); // a tiny « tink » of the cooling wand
      }
    } catch (e) {}
  }
  function starPath(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        rr = i % 2 ? r * 0.45 : r;
      c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  // bigger on a phone (hud.js's scale for a small arena), so « POUF ! » stays readable
  const smallK = () => {
    try {
      return Math.min(1.6, HUDX.k());
    } catch (e) {
      return 1;
    }
  };
  function drawPoufs() {
    if (!POUFS.length) return;
    const now = G.time,
      K = smallK();
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    for (let n = POUFS.length - 1; n >= 0; n--) {
      const P = POUFS[n],
        u = now - P.t0,
        w = P.w;
      if (u > 2.4 || u < 0) {
        if (u > 2.4) POUFS.splice(n, 1);
        continue;
      }
      // 1. the cloud: puffs pop out (0–0.22 s), drift up, fade (0.6–1.1 s)
      if (u < 1.1) {
        const grow = u < 0.22 ? 1 + 0.25 * Math.sin((u / 0.22) * Math.PI) * (u / 0.22) : 1,
          k = Math.min(1, u / 0.12),
          fade = u < 0.6 ? 1 : Math.max(0, 1 - (u - 0.6) / 0.5),
          cx = P.x,
          cy = P.y - 34 * Math.max(0, u - 0.15);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(K, K);
        ctx.translate(-cx, -cy);
        const puffs = [];
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + P.seed,
            d = i === 0 ? 0 : 30;
          puffs.push([
            cx + Math.cos(a) * d * 1.25,
            cy + Math.sin(a) * d * 0.8,
            (i === 0 ? 34 : 22 + ((i * 7 + P.seed * 3) % 9)) * k * grow,
          ]);
        }
        ctx.globalAlpha = fade;
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#2a1a3a';
        for (const [x, y, r] of puffs) {
          ctx.beginPath();
          ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#d9d3e6';
        for (const [x, y, r] of puffs) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#f4f0fb';
        for (const [x, y, r] of puffs) {
          ctx.beginPath();
          ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
        // « POUF ! »
        const ts =
          u < 0.25
            ? 0.4 + 0.95 * Math.sin((u / 0.25) * (Math.PI / 2))
            : 1.25 - 0.25 * Math.min(1, (u - 0.25) / 0.15);
        ctx.save();
        ctx.translate(cx, cy - 4);
        ctx.rotate(-0.12);
        ctx.scale(ts, ts);
        ctx.font = '900 30px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#2a1a3a';
        ctx.strokeText('POUF !', 0, 0);
        ctx.fillStyle = '#ff8a3d';
        ctx.fillText('POUF !', 0, 0);
        ctx.restore();
        ctx.restore();
        ctx.globalAlpha = 1;
      }
      // 2. dizzy little stars over the wizard's head, while the wand cools
      if (w && w.broke > 0.15) {
        const hx = w.x - 4 * (w.side || 1),
          hy = GROUND - 168,
          a0 = now * 5;
        for (let i = 0; i < 3; i++) {
          const a = a0 + (i * Math.PI * 2) / 3,
            x = hx + Math.cos(a) * 30,
            y = hy + Math.sin(a) * 8,
            front = Math.sin(a) > 0;
          ctx.globalAlpha = front ? 1 : 0.6;
          starPath(ctx, x, y, (front ? 8 : 6.5) * K);
          ctx.fillStyle = '#ffd76e';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#2a1a3a';
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
  // the cool-down dial (drawn while the wand is broken), right of the heat gauge: fills up in icy blue, ❄ in the middle
  function drawCoolDial() {
    const w = WZ[0];
    if (!w || !(w.broke > 0) || G.mode !== 'arena' || G.sub === 'menu') return;
    const k = cl(1 - w.broke / 2, 0, 1),
      K = smallK() * (isTouch() ? 1.5 : 1),
      x = w.x + 66 + 15 * K,
      y = GROUND - 200,
      R = 15 * K;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = 'rgba(10,6,30,.75)';
    ctx.beginPath();
    ctx.arc(x, y, R + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9fe3ff';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#e6fbff';
    ctx.beginPath();
    ctx.arc(x, y, R + 2, 0, Math.PI * 2);
    ctx.stroke();
    // snowflake
    ctx.strokeStyle = '#1a2a5a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3 + G.time * 0.8;
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(a) * 8 * K, y - Math.sin(a) * 8 * K);
      ctx.lineTo(x + Math.cos(a) * 8 * K, y + Math.sin(a) * 8 * K);
      ctx.stroke();
    }
    ctx.restore();
  }
  const HW = { warnT: 0, hissT: 0, said: false };
  function heatTick(dt) {
    const w = WZ[0];
    if (!w || G.mode !== 'arena' || G.sub === 'menu') return;
    if (petitOn()) {
      w.heat = 0;
      return;
    }
    if (kindHeat() && !(w.broke > 0) && G.time - (w.heatT || 0) > 0.12)
      w.heat = Math.max(0, (w.heat || 0) - 12 * dt);
    // the warning: « Ça chauffe ! » once, then a hiss every 0.7 s while it stays very hot
    const h = w.heat || 0;
    if (!(w.broke > 0) && h >= 70) {
      HW.warnT = Math.min(1, HW.warnT + dt * 4);
      if (!HW.said) {
        HW.said = true;
        try {
          txt(
            cl(w.x + 120 * (w.side || 1), 160, W - 160),
            GROUND - 250,
            'Ça chauffe !',
            '#ff7a3d',
            34
          );
        } catch (e) {}
        hiss();
      }
      if (h >= 80 && G.time > HW.hissT) {
        HW.hissT = G.time + 0.7;
        hiss();
      }
    } else {
      HW.warnT = Math.max(0, HW.warnT - dt * 3);
      if (h < 45) HW.said = false;
    }
    // 2b. the wand is repaired and the finger is still on the screen: fire again by itself
    if (GP.resume && !(w.broke > 0)) {
      GP.resume = false;
      const menuOpen = typeof menuEl !== 'undefined' && !menuEl.hidden;
      if (
        P.down &&
        !G.over &&
        !menuOpen &&
        !(typeof bookOpen !== 'undefined' && bookOpen) &&
        !G.qte &&
        !G.sq
      )
        G.firing = true;
    }
  }
  function hiss() {
    try {
      if (typeof OPT !== 'undefined' && (OPT.mute || OPT.sfx <= 0)) return;
      if (G.sub === 'menu') return;
      ensureAudio();
      if (!AC || typeof auNz !== 'function') return;
      const t = AC.currentTime + 0.01;
      auNz(t, 0.42, 'highpass', 5200, 2600, 0.07, { a: 0.03 });
      auNz(t + 0.05, 0.3, 'bandpass', 3400, 1800, 0.05, { q: 2 });
    } catch (e) {}
  }
  // drawn over the wand: a red pulse at its tip, the heat gauge outlined and a little thermometer face
  function drawHeatWarn() {
    const w = WZ[0];
    if (!w || HW.warnT <= 0.01 || G.mode !== 'arena' || G.sub === 'menu') return;
    let ai;
    try {
      ai = aimInfo(w);
    } catch (e) {
      return;
    }
    const k = HW.warnT,
      h = w.heat || 0,
      hot = cl((h - 70) / 30, 0, 1),
      pul = 0.5 + 0.5 * Math.sin(G.time * (8 + 10 * hot)),
      tx = ai.sx + Math.cos(ai.a) * 62,
      ty = ai.sy + Math.sin(ai.a) * 62;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    const R = 26 + 22 * hot + 10 * pul,
      gr = ctx.createRadialGradient(tx, ty, 2, tx, ty, R);
    gr.addColorStop(0, `rgba(255,240,200,${0.55 * k})`);
    gr.addColorStop(0.4, `rgba(255,90,30,${(0.35 + 0.3 * pul) * k})`);
    gr.addColorStop(1, 'rgba(255,40,10,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(tx, ty, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // the gauge above the wizard (drawn by the game at y = GROUND - 200, 78 px wide): a blinking red frame
    const gx = w.x,
      gy = GROUND - 200;
    ctx.globalAlpha = k * (0.6 + 0.4 * pul);
    ctx.strokeStyle = '#ff3b2a';
    ctx.lineWidth = 5;
    if (typeof rrect === 'function') {
      rrect(ctx, gx - 47, gy - 10, 94, 20, 10);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ================= update: heat, Petit sorcier, the spectres ================= */
  {
    const inUp = update;
    update = function (dt) {
      const r = inUp.apply(this, arguments);
      try {
        if (G.mode === 'arena' && G.sub !== 'menu') {
          const d = Math.max(1e-3, dt || 0.016);
          heatTick(d);
          ethCycle(d);
          pacifyTick(d);
          if (petitOn()) petitTick();
          ethTick();
        }
      } catch (e) {
        console.error(e);
      }
      return r;
    };
  }

  /* ================= 3. Petit sorcier ================= */
  const PETIT = { hearts: 10, eSlow: 0.75, bossHp: 0.65, offerAfter: 5, tangible: 2.5 };
  function petitTick() {
    for (const e of G.enemies) {
      if (e._gpB) continue;
      e._gpB = 1;
      const D = EK[e.kind];
      if (D && D.boss && e.max > 0 && e.hp >= e.max * 0.999) {
        e.hp *= PETIT.bossHp;
        e.max *= PETIT.bossHp;
      }
    }
  }
  // the enemy shots move slower (same path, just slower: their whole update runs on a slower clock)
  {
    const inE = upEProjs;
    upEProjs = function (dt) {
      if (petitOn()) return inE.call(this, dt * PETIT.eSlow);
      return inE.apply(this, arguments);
    };
  }
  // the « Sang-froid » badge means « my wand never blew up »: without heat it would be free, so it is not given in Petit sorcier
  {
    const inWin = levelWin;
    levelWin = function () {
      const p = petitOn(),
        L = G.level,
        had = p && L && ADV.cool && ADV.cool[L.id];
      const r = inWin.apply(this, arguments);
      try {
        if (p && L) {
          if (!had && ADV.cool) delete ADV.cool[L.id];
          G.cool = false;
          G.newCool = false;
          ADV.petit = ADV.petit || {};
          ADV.petit[L.id] = 1; // (just a note: this level was won in Petit sorcier)
          store.set('sw_adv', ADV);
        }
      } catch (e) {}
      return r;
    };
  }

  /* ---- level start: hearts, banner, prompts ---- */
  startLevel = wrapAfter(startLevel, () => {
    GP.ethMiss = 0;
    GP.ethTipT = 0;
    HW.said = false;
    HW.warnT = 0;
    GP.resume = false;
    hideTip();
    closeLevelPops();
    if (petitOn()) {
      G.hearts = G.maxHearts = PETIT.hearts;
      if (G.banner)
        G.banner.sub = (G.banner.sub ? G.banner.sub + ' · ' : '') + 'Mode Petit sorcier';
      try {
        updUI();
      } catch (e) {}
    }
    const portrait = maybeRotate();
    if (!portrait) setTimeout(() => maybeGhost(), 350);
    else GP.ghostAfterRot = true;
  });

  /* ---- 3b. after five defeats in a row on the same level: « Activer le mode Petit sorcier ? » ---- */
  showResult = wrapAfter(showResult, args => {
    const win = args[0];
    if (G.sub !== 'adv' || !G.level || G.hard) return;
    const S = gpStore.get(),
      id = G.level.id;
    if (win) {
      if (S.fails[id]) {
        delete S.fails[id];
        gpStore.set(S);
      }
      return;
    }
    S.fails[id] = (S.fails[id] || 0) + 1;
    gpStore.set(S);
    if (S.fails[id] >= PETIT.offerAfter && !OPT.petit) setTimeout(() => offerPetit(id), 1400);
  });
  function closeLevelPops() {
    document.querySelectorAll('.gp-ghost').forEach(p => p.remove());
  }
  showScr = wrapAfter(showScr, () => {
    closeLevelPops();
    hideTip();
  });
  function popup(html, cls) {
    const host = document.body; // (fixed, centred on the screen: the arena can be a thin strip on a phone)
    const p = document.createElement('div');
    p.className = 'gp-pop' + (cls ? ' ' + cls : '');
    p.innerHTML = '<div class="gp-card" role="dialog" aria-modal="true">' + html + '</div>';
    p.addEventListener('pointerdown', e => e.stopPropagation());
    host.appendChild(p);
    return p;
  }
  function offerPetit(id) {
    if (document.querySelector('.gp-petit')) return;
    const res = document.getElementById('scr-result');
    if (res && res.hidden) return; // the player already left the result screen
    const p = popup(
      `<div class="gp-ic" aria-hidden="true" style="font-size:clamp(30px,4cqw,46px)">🧙</div>
       <h2>Mode Petit sorcier ?</h2>
       <p>Ce niveau est coriace ! Tu veux un coup de pouce ?</p>
       <div class="gp-perks"><span>❤️ 10 cœurs</span><span>🪄 baguette qui ne chauffe pas</span>
       <span>🐢 tirs des monstres plus lents</span><span>👑 boss moins costauds</span></div>
       <p style="opacity:.8;font-size:.85em">Tu peux le changer quand tu veux dans les Options.</p>
       <div class="gp-row"><button class="btn gp-yes" type="button">Oui, activer !</button><button class="btn gp-no" type="button">Non merci</button></div>`,
      'gp-petit'
    );
    safeSfx('magic');
    const close = () => p.remove();
    p.querySelector('.gp-yes').addEventListener('click', () => {
      OPT.petit = true;
      saveOpt();
      safeSfx('win');
      const S = gpStore.get();
      delete S.fails[id];
      gpStore.set(S);
      close();
      try {
        banner('Mode Petit sorcier activé !', 'Réessaie : tu as 10 cœurs.');
        G.needDraw = true;
      } catch (e) {}
    });
    p.querySelector('.gp-no').addEventListener('click', () => {
      safeSfx('click');
      const S = gpStore.get();
      S.fails[id] = 0; // ask again only after five more defeats
      gpStore.set(S);
      close();
    });
    setTimeout(() => p.querySelector('.gp-yes').focus({ preventScroll: true }), 40);
  }

  /* ---- the Petit sorcier switch in the Options screen ---- */
  const PETIT_NOTE = '10 cœurs, baguette qui ne chauffe pas, monstres plus doux';
  function addOptions() {
    if (document.getElementById('o-gppetit')) return;
    const nums = document.getElementById('o-nums'),
      row = nums && nums.closest('.opt');
    if (!row) return;
    const d = document.createElement('div');
    d.className = 'opt';
    d.innerHTML = `<span style="text-align:left">Mode Petit sorcier 🧙<small class="gp-note" id="o-gppetit-n">${PETIT_NOTE}</small></span><button class="tog" id="o-gppetit" type="button"></button>`;
    row.after(d);
    document.getElementById('o-gppetit').addEventListener('click', () => {
      OPT.petit = !OPT.petit;
      saveOpt();
      safeSfx('click');
      syncOptions();
    });
  }
  function syncOptions() {
    const b = document.getElementById('o-gppetit');
    if (!b) return;
    b.classList.toggle('on', !!OPT.petit);
    b.textContent = OPT.petit ? 'Oui' : 'Non';
    const n = document.getElementById('o-gppetit-n');
    if (n)
      n.textContent =
        PETIT_NOTE + (typeof ADV !== 'undefined' && ADV.hard ? ' (pas en mode Difficile)' : '');
  }
  addOptions();
  renderOptions = wrapAfter(renderOptions, () => {
    addOptions();
    syncOptions();
  });
  syncOptions();

  /* ================= 4. « Tourne ton téléphone » ================= */
  const ROT_SVG = `<svg viewBox="-20 -20 280 240" aria-hidden="true">
  <g class="gp-curl"><path d="M196 52 A96 96 0 0 1 214 150" fill="none" stroke="#f6c453" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 14"/>
   <path d="M200 160 l16 -14 l6 20 z" fill="#f6c453"/></g>
  <g class="gp-phone">
   <rect x="72" y="10" width="96" height="180" rx="16" fill="#1a1248" stroke="#f6c453" stroke-width="5"/>
   <rect x="80" y="28" width="80" height="144" rx="6" fill="#0b0826"/>
   <rect x="104" y="17" width="32" height="5" rx="2.5" fill="#57449f"/>
   <g transform="translate(120 104) rotate(90)">
    <rect x="-68" y="-36" width="136" height="72" fill="#2a3a7a"/>
    <rect x="-68" y="18" width="136" height="18" fill="#3c6b3a"/>
    <circle cx="44" cy="-20" r="7" fill="#fff6c8"/>
    <path d="M-48 18 l9 -26 l9 26 z" fill="#6b4ad6" stroke="#1a1030" stroke-width="2"/>
    <circle cx="-39" cy="-11" r="5" fill="#ffd9b0" stroke="#1a1030" stroke-width="1.5"/>
    <path d="M-50 -12 l11 -20 l11 20 z" fill="#6b4ad6" stroke="#1a1030" stroke-width="2"/>
    <path d="M-30 4 l18 -10" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/>
    <circle cx="-8" cy="-9" r="4" fill="#ffd76e"/>
    <ellipse cx="30" cy="10" rx="12" ry="9" fill="#6fe36b" stroke="#1a1030" stroke-width="2"/>
    <circle cx="26" cy="8" r="1.8" fill="#1a1030"/><circle cx="33" cy="8" r="1.8" fill="#1a1030"/>
   </g>
  </g>
  <g fill="#ffd76e"><path class="gp-spark" d="M20 40 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z"/>
   <path class="gp-spark" d="M226 10 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z"/>
   <path class="gp-spark" d="M30 170 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z"/></g>
 </svg>`;
  let rotEl = null;
  const isPortraitPhone = () =>
    isTouch() && innerHeight > innerWidth * 1.15 && Math.min(innerWidth, innerHeight) < 700;
  function maybeRotate() {
    if (!isPortraitPhone()) return false;
    showRotate();
    return true;
  }
  function showRotate() {
    if (!rotEl) {
      rotEl = document.createElement('div');
      rotEl.className = 'gp-rot';
      rotEl.setAttribute('role', 'dialog');
      rotEl.innerHTML = `<div>${ROT_SVG}<h2>Tourne ton téléphone !</h2>
        <p>Mets-le en largeur : l'arène sera beaucoup plus grande et les monstres plus faciles à viser.</p>
        <button class="btn" type="button" id="gp-rot-go">Jouer quand même</button></div>`;
      document.body.appendChild(rotEl);
      rotEl.querySelector('#gp-rot-go').addEventListener('click', () => {
        safeSfx('click');
        hideRotate();
      });
      rotEl.addEventListener('pointerdown', e => e.stopPropagation());
    }
    rotEl.hidden = false;
  }
  function hideRotate() {
    if (!rotEl || rotEl.hidden) return;
    rotEl.hidden = true;
    if (GP.ghostAfterRot) {
      GP.ghostAfterRot = false;
      setTimeout(() => maybeGhost(), 300);
    }
  }
  const onTurn = () => {
    if (rotEl && !rotEl.hidden && !isPortraitPhone()) {
      hideRotate();
      safeSfx('magic');
    }
  };
  window.addEventListener('resize', onTurn);
  window.addEventListener('orientationchange', () => setTimeout(onTurn, 250));
  // the mini-games: same prompt, except those that are played upright (the choir)
  bonusStart = wrapAfter(bonusStart, () => {
    try {
      if (typeof BG_ === 'undefined' || !BG_.on || !BG_.g) return;
      if (BG_.g.portrait && BG_.g.portrait()) return;
      maybeRotate();
    } catch (e) {}
  });

  /* ================= 5. spectres: the Ghost drawing, made obvious ================= */
  const ETH_OK = ['ghost', 'bolt', 'star', 'note', 'bomb']; // (as the game's own tip says: ghost, lightning, stars, music, explosions)
  const hasEthAnswer = w => w.layers.some(k => ETH_OK.includes(k));
  function levelHasEth(L) {
    // (by kind, never through EK[k].eth: that flag is switched per spectre during the collision tests)
    try {
      for (const wv of L.waves)
        for (const it of wv) {
          const k = String(Array.isArray(it) ? it[0] : String(it).split(':')[0]).replace('!', '');
          const kk = typeof biomeKind === 'function' ? biomeKind(k) : k;
          if (ETHK.has(kk) || ETHK.has(k)) return true;
        }
    } catch (e) {}
    return false;
  }
  // the drawings that hurt a spectre at any time, as small pictures: bright when owned, with a frame when in the circle
  function ethRow(px) {
    const d = document.createElement('span'),
      w = WZ[0];
    d.className = 'gp-weak';
    for (const k of ETH_OK) {
      const i = document.createElement('i'),
        own = unlocked(k);
      i.className = (own ? '' : 'no') + (w && w.layers.includes(k) ? ' on' : '');
      i.title = symName(k, false) + (own ? '' : ' (pas encore gagné)');
      i.append(icon(k, px, false));
      d.append(i);
    }
    d.setAttribute('role', 'img');
    d.setAttribute(
      'aria-label',
      'Contre les spectres : ' + ETH_OK.map(k => symName(k, false)).join(', ')
    );
    return d;
  }
  GP.ethCard = L => {
    // the map's card (mapCard)
    if (!levelHasEth(L)) return null;
    const p = document.createElement('div'),
      t = document.createElement('span');
    p.className = 'mc-eth';
    t.textContent = '👻 Contre les spectres :';
    p.append(t, ethRow(24));
    return p;
  };
  // in the fight: the same list under the hearts, for the whole level; in the book, a small ghost on these drawings
  let weakEl = null,
    weakKey = '';
  setInterval(() => {
    const on = G.sub === 'adv' && !!G.level && !G.over && levelHasEth(G.level),
      show = on && menuEl.hidden && !bookOpen && !G.sq && !G.qte && !TUT.on;
    document.body.classList.toggle('ethlv', on);
    if (!show) {
      if (weakEl) weakEl.hidden = true;
      return;
    }
    if (!weakEl) {
      weakEl = document.createElement('div');
      weakEl.className = 'gp-weakbox';
      document.body.append(weakEl);
    }
    const key = WZ[0].layers.join() + ETH_OK.map(k => +unlocked(k)).join('');
    if (key !== weakKey) {
      weakKey = key;
      weakEl.textContent = '';
      const t = document.createElement('span');
      t.textContent = '👻 craint';
      weakEl.append(t, ethRow(24));
    }
    const r = cvs.getBoundingClientRect();
    weakEl.style.left = r.left + r.width * 0.014 + 'px';
    weakEl.style.top = r.top + Math.max(r.height * 0.1, 40) + 'px';
    weakEl.hidden = false;
  }, 300);
  function canGhost() {
    try {
      return unlocked('ghost');
    } catch (e) {
      return false;
    }
  }
  // put the Ghost in the circle; if the magic is short, take out the most expensive drawings first (never the ghost)
  function equipGhost() {
    const w = WZ[0];
    if (!w || !canGhost() || w.layers.includes('ghost')) return false;
    const budget = (() => {
      try {
        return curBudget() || playerMana();
      } catch (e) {
        return 99;
      }
    })();
    const cost = COST.ghost || 1;
    let guard = 40;
    while (
      guard-- > 0 &&
      w.layers.length &&
      (spellCost(w) + cost > budget || w.layers.length >= MAXL)
    ) {
      let bi = -1,
        bc = -1;
      w.layers.forEach((k, i) => {
        const c = COST[k] || 1;
        if (c >= bc) {
          bc = c;
          bi = i;
        }
      });
      if (bi < 0) break;
      w.layers.splice(bi, 1);
    }
    while (spellCost(w) + cost > budget && w.saw > 0) w.saw--;
    if (spellCost(w) + cost > budget) return false;
    w.layers.unshift('ghost');
    try {
      if (CW() === w) changed();
      else {
        saveW(w);
        renderLayers();
      }
    } catch (e) {
      try {
        saveW(w);
      } catch (_) {}
    }
    G.needDraw = true;
    safeSfx('lvl');
    try {
      const { sx, sy } = aimInfo(w);
      burst(sx, sy, '#dfe7ff', 30, 300);
      txt(w.x, GROUND - 260, 'Fantôme équipé !', '#dfe7ff', 34);
    } catch (e) {}
    return true;
  }
  function ghostIcon(px) {
    try {
      return icon('ghost', px, false);
    } catch (e) {
      const s = document.createElement('span');
      s.textContent = '👻';
      return s;
    }
  }
  function maybeGhost(force) {
    const L = G.level,
      w = WZ[0];
    if (!L || G.sub !== 'adv' || !w || G.over) return;
    if (typeof menuEl !== 'undefined' && !menuEl.hidden) return;
    if (!force && (!levelHasEth(L) || hasEthAnswer(w) || !canGhost())) return;
    if (typeof cxOn === 'function' && cxOn(w)) return;
    if (document.querySelector('.gp-ghost')) return;
    const p = popup(
      `<div class="gp-ic" aria-hidden="true"></div>
       <h2>Des spectres arrivent !</h2>
       <p>Tes boules passent à <b>travers</b> les spectres 👻.<br>Pour les toucher, il te faut un de ces dessins :</p><p class="gp-wk"></p><p>${G.hard ? 'En mode Difficile, rien d’autre ne marche !' : 'Sinon, tire quand ils <b>brillent</b>&nbsp;!'}</p>
       <div class="gp-row"><button class="btn gp-yes" type="button">✨ Équiper le Fantôme</button><button class="btn gp-no" type="button">Plus tard</button></div>`,
      'gp-ghost'
    );
    p.querySelector('.gp-ic').appendChild(ghostIcon(64));
    p.querySelector('.gp-wk').append(ethRow(26));
    // a hand pointing at the book button, so the child sees where the Ghost lives
    const bb = document.getElementById('bookbtn');
    let arrow = null;
    const r = bb && !bb.hidden ? bb.getBoundingClientRect() : null;
    if (r && r.width > 0 && r.top < innerHeight && r.left < innerWidth) {
      arrow = document.createElement('div');
      arrow.className = 'gp-arrow';
      arrow.textContent = '👇';
      arrow.style.left = Math.round(r.left + r.width / 2 - 22) + 'px';
      arrow.style.top = Math.max(0, r.top - 56) + 'px';
      p.appendChild(arrow);
      requestAnimationFrame(() => {
        const c = p.querySelector('.gp-card').getBoundingClientRect(),
          q = arrow.getBoundingClientRect();
        if (q.right > c.left && q.left < c.right && q.bottom > c.top && q.top < c.bottom)
          arrow.remove();
      });
    }
    safeSfx('magic');
    p.querySelector('.gp-yes').addEventListener('click', () => {
      p.remove();
      if (!equipGhost())
        try {
          openBook(0);
        } catch (e) {}
    });
    p.querySelector('.gp-no').addEventListener('click', () => {
      safeSfx('click');
      p.remove();
    });
    setTimeout(() => p.querySelector('.gp-yes').focus({ preventScroll: true }), 40);
  }
  // in the level: the balls keep going through spectres → a small bubble with the Ghost and « Équiper »
  let tipEl = null,
    tipHideT = 0;
  function showTip() {
    const host = document.body;
    if (!tipEl) {
      tipEl = document.createElement('div');
      tipEl.className = 'gp-tip';
      tipEl.innerHTML =
        '<span class="gp-tic"></span><span class="gp-ttx"></span><button class="btn" type="button">Équiper</button>';
      tipEl.querySelector('.gp-tic').appendChild(ghostIcon(36));
      tipEl.addEventListener('pointerdown', e => e.stopPropagation());
      tipEl.querySelector('button').addEventListener('click', () => {
        hideTip();
        if (!equipGhost())
          try {
            openBook(0);
          } catch (e) {}
      });
      host.appendChild(tipEl);
    }
    tipEl.querySelector('.gp-ttx').innerHTML = G.hard
      ? 'Les boules traversent les spectres ! Mets le <b>Fantôme</b>.'
      : 'Les boules traversent les spectres ! Mets le <b>Fantôme</b>, ou tire quand ils brillent.';
    placeTip();
    G.tipT = 0; // (the game's own tip box says the same thing: one message at a time)
    tipEl.hidden = false;
    clearTimeout(tipHideT);
    tipHideT = setTimeout(hideTip, 9000);
    safeSfx('shield');
  }
  // centred on the arena; when the arena is a thin strip (phone held upright) and there is room below it, just under it
  function placeTip() {
    const a = document.getElementById('arena');
    if (!tipEl || !a) return;
    const r = a.getBoundingClientRect();
    tipEl.style.left = Math.round(r.left + r.width / 2) + 'px';
    if (innerHeight - r.bottom > 110) {
      tipEl.style.top = Math.round(r.bottom + 12) + 'px';
      tipEl.style.bottom = '';
    } else {
      tipEl.style.top = '';
      tipEl.style.bottom =
        Math.round(innerHeight - r.bottom + Math.max(48, r.height * 0.13)) + 'px';
    }
  }
  window.addEventListener('resize', () => tipEl && !tipEl.hidden && placeTip());
  function hideTip() {
    if (tipEl) tipEl.hidden = true;
  }
  function ethTick() {
    if (G.sub !== 'adv') return;
    const w = WZ[0];
    if (hasEthAnswer(w)) {
      GP.ethMiss = 0;
      if (tipEl && !tipEl.hidden) hideTip();
      return;
    }
    for (const e of G.enemies) {
      if (!ETHK.has(e.kind)) continue;
      if (e.ethT && e.ethT !== e._gpE) {
        e._gpE = e.ethT;
        GP.ethMiss = (GP.ethMiss || 0) + 1;
        try {
          safeSfx('whoosh');
          for (let i = 0; i < 6; i++)
            part(
              'smoke',
              e.x + rnd(-20, 20),
              e.y - e.h / 2 + rnd(-20, 20),
              rnd(-60, 60),
              rnd(-60, -10),
              0.6,
              rnd(10, 16),
              'rgba(220,235,255,.35)'
            );
        } catch (_) {}
      }
    }
    if (GP.ethMiss >= 4 && G.time > (GP.ethTipT || 0) && canGhost()) {
      GP.ethMiss = 0;
      GP.ethTipT = G.time + 25;
      showTip();
    }
  }

  /* ================= 8. spectres: intangible, but now and then tangible for a moment ================= */
  // The game tests « EK[kind].eth » (one flag for every spectre of a kind) right after reading the enemy's « rad » in the
  // collision loop (projectiles.js, collide()). Each spectre gets its own « rad » getter that sets its kind's flag from
  // ITS state just before that test: so each spectre can be solid on its own, without editing the game.
  // Cycle: about every 6–8 s, 0.8 s of warning (it flickers), then 1.5 s solid (2.5 s in Petit sorcier) where every spell hurts it.
  const ETHK = new Set(Object.keys(EK).filter(k => EK[k] && EK[k].eth));
  const ETH = { warn: 0.8, solid: 1.5, pmin: 6, pmax: 8 };
  function installEth(e) {
    if (!e || e._gpEth || !ETHK.has(e.kind)) return;
    e._gpEth = 1;
    e._ep = ETH.pmin + Math.random() * (ETH.pmax - ETH.pmin);
    e._ec = Math.random() * (e._ep - 3); // (they do not all turn solid together)
    e._tang = false;
    e._ewarn = 0;
  }
  spawnEnemy = wrapAfter(spawnEnemy, () => {
    const e = G.enemies[G.enemies.length - 1];
    installEth(e);
  });
  function shimmerSfx() {
    try {
      if (OPT.mute || OPT.sfx <= 0) return;
      ensureAudio();
      if (!AC || typeof auTone !== 'function') return;
      const t = AC.currentTime + 0.01;
      auTone(t, 880, 1320, 0.22, 0.035, { w: 'sine' });
      auTone(t + 0.07, 1320, 1760, 0.2, 0.025, { w: 'sine' });
    } catch (e) {}
  }
  function ethCycle(dt) {
    const solid = petitOn() ? PETIT.tangible : ETH.solid;
    for (const e of G.enemies) {
      if (!ETHK.has(e.kind)) continue;
      if (!e._gpEth) installEth(e);
      if (e.dead) continue;
      if (G.hard) {
        // hard mode keeps the original challenge: only the Ghost (lightning, stars, music, explosions) hurt them
        e._tang = false;
        e._ewarn = 0;
        continue;
      }
      const frozen = e.freeze > 0 || e.stun > 0;
      if (!frozen) e._ec += dt;
      if (e._ec >= e._ep) {
        e._ec = 0;
        e._ep = ETH.pmin + Math.random() * (ETH.pmax - ETH.pmin);
      }
      const left = e._ep - e._ec,
        was = e._tang;
      e._tang = left <= solid;
      e._ewarn = !e._tang && left <= solid + ETH.warn ? 1 - (left - solid) / ETH.warn : 0;
      if (e._tang && !was) {
        try {
          const C = ETH_RGB[e.kind] || ETH_RGB.specter;
          for (let i = 0; i < 10; i++)
            part(
              'star',
              e.x + rnd(-30, 30),
              e.y - e.h / 2 + rnd(-34, 30),
              rnd(-40, 40),
              rnd(-70, -10),
              0.7,
              rnd(4, 8),
              i % 2 ? C[1] : C[2]
            );
          if (G.sub !== 'menu') shimmerSfx();
        } catch (_) {}
      }
    }
  }
  // Look (in the spectres' own style, no foreign shapes): their body is drawn by drawSpecter (art-creatures.js) in their
  // own colours. Intangible = see-through (55 %). A short faint flicker warns. Solid = fully opaque, a soft rim of
  // their own glow colour (blue for the spectre, gold for the soul) around the whole drawing, a few twinkles of their eye
  // colour as it « shimmers in »; then it fades back to see-through.
  let touchB = null;
  const TOUCH_BLUR = () => (touchB == null ? (touchB = isTouch()) : touchB);
  const ETH_RGB = {
    specter: ['150,210,255', '#6ff3ff', '#f2f9ff'],
    soul: ['255,220,120', '#ffe592', '#fffbe6'],
  };
  function ethVis(e, dt) {
    // 0 = ghostly, 1 = solid; smooth in (0.25 s) and out (0.35 s); a faint flicker while it warns
    const target = e._tang ? 1 : 0;
    e._gvis = e._gvis == null ? 0 : e._gvis;
    e._gvis += (target - e._gvis) * Math.min(1, dt * (target ? 9 : 6));
    return e._gvis;
  }
  {
    const inDE = drawEnemy0;
    let lastT = 0;
    drawEnemy0 = function (e) {
      if (!e || !e._gpEth || e.dead || e.charmed || G.sub === 'menu')
        return inDE.apply(this, arguments);
      const dt = cl(G.time - (e._gvt == null ? G.time : e._gvt), 0, 0.1);
      e._gvt = G.time;
      const v = ethVis(e, dt),
        C = ETH_RGB[e.kind] || ETH_RGB.specter;
      // the warning: a faint, quick flicker of solidity (same body, nothing added)
      const fl = e._ewarn > 0 ? (0.15 + 0.35 * e._ewarn) * (0.5 + 0.5 * Math.sin(G.time * 34)) : 0;
      const alpha = 0.4 + 0.6 * Math.max(v, fl);
      const a0 = ctx.globalAlpha;
      ctx.save();
      ctx.globalAlpha = a0 * alpha;
      if (v > 0.05) {
        // the soft rim: the drawing's own glow colour, blurred around its outline
        ctx.shadowColor = `rgba(${C[0]},${0.95 * v})`;
        ctx.shadowBlur = (TOUCH_BLUR() ? 10 : 22) * v * (scale || 1); // (lighter on phones: blur is the costly part)
      }
      try {
        inDE.apply(this, arguments);
      } finally {
        ctx.restore();
      }
      // shimmer: a few twinkles in its eye colour while solid, more as it turns solid
      if (v > 0.2 && !G.paused) {
        const k = e._tang ? (e._shimT == null || G.time - e._shimT > 0.09 ? 1 : 0) : 0;
        if (k) {
          e._shimT = G.time;
          try {
            part(
              'star',
              e.x + rnd(-e.w * 0.55, e.w * 0.55),
              e.y - e.h * rnd(0.3, 1.1),
              rnd(-15, 15),
              rnd(-50, -15),
              0.55,
              rnd(4, 7),
              Math.random() < 0.5 ? C[1] : C[2]
            );
          } catch (_) {}
        }
      }
      return undefined;
    };
  }

  /* 9. the Star Devourer: breaking an eye no longer gives a heart back (removed in kill(), projectiles.js) */

  /* ================= 10. pacified monsters: no more soft-locks ================= */
  // Audit (s162): the only spell state that removes a monster for good without killing it is « charmed » (Cœur): the
  // monster walks out to the right and only then disappears. Possession, bubble, freeze, fear, shrink, cocoon, dance… all
  // wear off (the monster comes back hostile, or dies of possession). Problems found:
  //  a) a wave only ended once every charmed monster had walked out (a charmed golem: ~45 s of waiting; one stuck in a
  //     slowing zone: longer) → now the wave ends as soon as no HOSTILE monster is left and nothing is waiting to spawn;
  //     the charmed friends then leave quickly, happily (hearts), they never block anything;
  //  b) the Seraph's guardian eyes (sEye) have speed 0 and their own update: charmed, they stayed in orbit forever, could
  //     no longer be hit, and the Seraph stayed « Scellé » for ever (the reported bug) → a charmed eye leaves the seal at
  //     once and flies away off the screen; a possessed eye/wheel/part (whose possession timer never ran) is freed;
  //  c) the fire wheels (sWheel): charmed, they still rolled into the wizard → they now turn round and roll away, harmless.
  //  (Bosses, the Devourer's eyes/tentacles and the cherubs are immune to charm: nothing to do there.)
  const hostile = e => !e.dead && !e.charmed && !(EK[e.kind] && EK[e.kind].dummy);
  function pacifyTick(dt) {
    for (const e of G.enemies) {
      if (e.dead) continue;
      const D = EK[e.kind] || {};
      if ((D.sEye || D.sWheel || D.part) && e.poss > 0) e.poss = 0;
      // charmed friends leaving at the end of a wave: quick and happy
      if (e.charmed && e._gpHappy && !D.sEye && !D.sWheel) {
        e.x += 340 * dt;
        if (D.fly) e.y -= 60 * dt;
        if (Math.random() < dt * 8)
          part('heart', e.x, e.y - e.h, rnd(-30, 30), -80, 0.8, 10, '#ff6fae');
        if (e.x > W + 80) {
          e.dead = true;
          G.score++;
        }
      }
    }
    if (
      G.sub === 'adv' &&
      G.waveActive &&
      !G.over &&
      G.spawnQ &&
      !G.spawnQ.length &&
      !(G.dvDeath && !G.dvDeath.done)
    ) {
      const left = G.enemies.filter(e => !e.dead && !(EK[e.kind] && EK[e.kind].dummy));
      if (left.length && !left.some(hostile)) {
        for (const e of left) e._gpHappy = 1;
        G.waveActive = false;
        advWaveDone();
      }
    }
  }
  {
    const inSE = upSEye;
    upSEye = function (o, dt) {
      if (o && o.charmed) {
        const B = o.core && o.core.boss;
        if (B && B.eyes && B.eyes.includes(o)) B.eyes = B.eyes.filter(x => x !== o); // the seal no longer counts it
        o._lv = (o._lv || 0) + dt;
        o.y -= 330 * dt;
        o.x += (o.x < W / 2 ? -1 : 1) * 140 * dt;
        o.swing = 0;
        if (Math.random() < dt * 12)
          part('heart', o.x, o.y - o.h / 2, rnd(-40, 40), rnd(-60, 20), 0.9, 11, '#ff6fae');
        if (o.y < -160 || o._lv > 3) {
          o.dead = true;
          G.score++;
        }
        return;
      }
      return inSE.apply(this, arguments);
    };
  }
  {
    const inSW = upSWheel;
    upSWheel = function (o, dt) {
      if (o && o.charmed) {
        if (!o._gpTurn) {
          o._gpTurn = 1;
          o.dir = o.x < WZ[0].x ? -1 : 1; // away from the wizard
          o.hitW = 1; // (it will never hurt him)
        }
        o.roll += (o.dir * dt * o.v * 1.3) / 70;
        o.x += o.dir * o.v * 1.3 * dt;
        o.y = GROUND;
        if (Math.random() < dt * 8)
          part('heart', o.x, GROUND - 90, rnd(-30, 30), -90, 0.8, 11, '#ff6fae');
        if (o.x < -260 || o.x > W + 260) o.dead = true;
        return;
      }
      return inSW.apply(this, arguments);
    };
  }

  /* ================= render: enemy shots, the heat warning, the spectres' tangible windows ================= */
  {
    const inR = render;
    render = function () {
      const r = inR.apply(this, arguments);
      try {
        drawThreats();
        drawPoufs();
        drawCoolDial();
        drawHeatWarn();
        SYNX.medal(); // the medal of a newly found synergy (synergies)
      } catch (e) {}
      return r;
    };
  }
  // 6. telegraph rather than nerf: the enemy shots that fly at the wizard get a soft pulsing ring (the bosses' slime,
  // snowballs, fire…), so a child sees them coming and knows « I can shoot that ». Drawing only, no gameplay change.
  function drawThreats() {
    if (G.mode !== 'arena' || G.sub === 'menu' || !G.eprojs || !G.eprojs.length) return;
    const w = WZ[0],
      wx = w.x,
      wy = GROUND - 80,
      t = G.time;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.lineWidth = 3;
    let n = 0;
    for (const s of G.eprojs) {
      if (s.dead || n > 24) continue;
      const dx = wx - s.x,
        dy = wy - s.y,
        d = Math.hypot(dx, dy);
      if (d > 760 || d < 30) continue;
      const toward = (s.vx * dx + s.vy * dy) / (d * (Math.hypot(s.vx, s.vy) || 1));
      if (toward < 0.35) continue;
      n++;
      const near = 1 - d / 760,
        R = Math.max(16, (s.r || 10) + 9) + 3 * Math.sin(t * 12 + s.x * 0.01);
      ctx.globalAlpha = 0.25 + 0.45 * near;
      ctx.strokeStyle = near > 0.55 ? '#ff5a4a' : '#ffe08a';
      ctx.beginPath();
      ctx.arc(s.x, s.y, R, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
})();
