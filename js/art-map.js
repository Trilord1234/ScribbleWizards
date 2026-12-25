/* Scribble Wizards — art-map.js
   5.0.0 art: the world map village, the map wizard (real wizard sprites), the sea around the map and cloud shadows. */
/* ---------- art: map ---------- */
// World map, redrawn for 5.0.0: the starting village, the map wizard (the real in-game wizard, walking),
// the sea around the map image and soft cloud shadows. mapHome and mapWizard are defined here; mapAnim is wrapped
// (a few fills per frame). The rest of the map art (trees, landmarks, volcano, cached map image) is in art-map2.js.
let mapHome, mapWizard;
(function () {
  'use strict';
  const OL = '#1a1030';

  /* ================= WORLD MAP: the starting village (cottage, tower, windmill) ================= */
  function homeArt(c) {
    c.lineJoin = 'round';
    c.lineCap = 'round';
    const O = (w = 1.6) => {
      c.strokeStyle = OL;
      c.lineWidth = w;
      c.stroke();
    };
    const hx = 250,
      hy = 800;
    c.fillStyle = 'rgba(0,0,0,.28)';
    c.beginPath();
    c.ellipse(hx + 4, hy + 6, 74, 15, 0, 0, TAU);
    c.fill();
    // --- the wizard's tower (behind the cottage)
    const tx0 = hx + 13,
      tx1 = hx + 45;
    c.fillStyle = '#b8a8d8';
    c.beginPath();
    c.moveTo(tx0, hy + 2);
    c.lineTo(tx0 + 1, hy - 86);
    c.lineTo(tx1 - 1, hy - 86);
    c.lineTo(tx1, hy + 2);
    c.closePath();
    c.fill();
    c.fillStyle = '#9888bc';
    c.fillRect(tx1 - 9, hy - 86, 8, 88);
    c.strokeStyle = 'rgba(70,50,110,.45)';
    c.lineWidth = 0.9;
    for (let r = 0; r < 9; r++) {
      const y = hy - 78 + r * 9.5;
      c.beginPath();
      c.moveTo(tx0 + 1, y);
      c.lineTo(tx1 - 1, y);
      c.stroke();
      const off = r % 2 ? 8 : 16;
      c.beginPath();
      c.moveTo(tx0 + off, y);
      c.lineTo(tx0 + off, y + 9.5);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(tx0, hy + 2);
    c.lineTo(tx0 + 1, hy - 86);
    c.lineTo(tx1 - 1, hy - 86);
    c.lineTo(tx1, hy + 2);
    O();
    // round lit window
    c.fillStyle = '#4a3a6a';
    c.beginPath();
    c.arc(hx + 29, hy - 58, 6.5, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(hx + 29, hy - 58, 5, 0, TAU);
    c.fill();
    O(1.3);
    c.strokeStyle = '#7a5a3a';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(hx + 24, hy - 58);
    c.lineTo(hx + 34, hy - 58);
    c.moveTo(hx + 29, hy - 63);
    c.lineTo(hx + 29, hy - 53);
    c.stroke();
    // cone roof with a star
    c.fillStyle = '#6b4cff';
    c.beginPath();
    c.moveTo(tx0 - 7, hy - 84);
    c.quadraticCurveTo(hx + 22, hy - 108, hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 29, hy - 79, tx0 - 7, hy - 84);
    c.fill();
    c.fillStyle = '#4f34c8';
    c.beginPath();
    c.moveTo(hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 38, hy - 82, hx + 33, hy - 82);
    c.quadraticCurveTo(hx + 34, hy - 110, hx + 33, hy - 136);
    c.fill();
    c.beginPath();
    c.moveTo(tx0 - 7, hy - 84);
    c.quadraticCurveTo(hx + 22, hy - 108, hx + 33, hy - 136);
    c.quadraticCurveTo(hx + 38, hy - 106, tx1 + 7, hy - 84);
    c.quadraticCurveTo(hx + 29, hy - 79, tx0 - 7, hy - 84);
    O();
    c.fillStyle = '#ffd76e';
    c.save();
    c.translate(hx + 27, hy - 100);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 2.2 : 5;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fill();
    c.restore();
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(hx + 33, hy - 137, 2.4, 0, TAU);
    c.fill();
    // --- the cottage (timber frame)
    const L = hx - 52,
      Rr = hx + 12,
      T = hy - 40;
    c.fillStyle = '#f0e0c0';
    c.fillRect(L, T, Rr - L, hy + 2 - T);
    c.fillStyle = 'rgba(160,110,60,.18)';
    c.fillRect(Rr - 10, T, 10, hy + 2 - T);
    c.strokeStyle = '#7a4a28';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(L + 1, T + 15);
    c.lineTo(Rr - 1, T + 15);
    c.moveTo(L + 18, T);
    c.lineTo(L + 18, hy + 2);
    c.moveTo(L + 1, T + 15);
    c.lineTo(L + 18, T + 1);
    c.moveTo(Rr - 18, T);
    c.lineTo(Rr - 18, T + 15);
    c.moveTo(Rr - 1, T + 1);
    c.lineTo(Rr - 18, T + 15);
    c.stroke();
    c.beginPath();
    c.rect(L, T, Rr - L, hy + 2 - T);
    O();
    // door
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.moveTo(L + 24, hy + 2);
    c.lineTo(L + 24, hy - 14);
    c.arc(L + 31, hy - 14, 7, Math.PI, 0);
    c.lineTo(L + 38, hy + 2);
    c.closePath();
    c.fill();
    O(1.3);
    c.fillStyle = '#ffd76e';
    c.beginPath();
    c.arc(L + 35, hy - 6, 1.1, 0, TAU);
    c.fill();
    // round window
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(Rr - 10, hy - 14, 5.5, 0, TAU);
    c.fill();
    O(1.3);
    c.strokeStyle = '#7a4a28';
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(Rr - 15.5, hy - 14);
    c.lineTo(Rr - 4.5, hy - 14);
    c.moveTo(Rr - 10, hy - 19.5);
    c.lineTo(Rr - 10, hy - 8.5);
    c.stroke();
    // chimney (the game's smoke rises at 240,715)
    c.fillStyle = '#a88a8a';
    c.fillRect(hx - 15, hy - 86, 11, 24);
    c.beginPath();
    c.rect(hx - 15, hy - 86, 11, 24);
    O(1.3);
    c.fillStyle = '#8a6a6a';
    c.fillRect(hx - 17, hy - 89, 15, 4);
    c.beginPath();
    c.rect(hx - 17, hy - 89, 15, 4);
    O(1.3);
    // tiled roof with a scalloped edge
    const roof = () => {
      c.beginPath();
      c.moveTo(L - 8, T + 3);
      c.lineTo(hx - 20, hy - 76);
      c.lineTo(Rr + 8, T + 3);
      c.closePath();
    };
    roof();
    c.fillStyle = '#c8503a';
    c.fill();
    c.save();
    roof();
    c.clip();
    c.fillStyle = '#a83e2c';
    c.beginPath();
    c.moveTo(hx - 20, hy - 76);
    c.lineTo(Rr + 8, T + 3);
    c.lineTo(hx - 20, T + 3);
    c.fill();
    c.strokeStyle = 'rgba(110,30,20,.55)';
    c.lineWidth = 1;
    for (let r = 0; r < 4; r++) {
      const y = T - 4 - r * 8;
      for (let x = L - 8 + (r % 2) * 4; x < Rr + 8; x += 8) {
        c.beginPath();
        c.arc(x + 4, y, 4, 0, Math.PI);
        c.stroke();
      }
    }
    c.restore();
    roof();
    O();
    c.fillStyle = '#c8503a';
    for (let x = L - 6; x < Rr + 6; x += 7.6) {
      c.beginPath();
      c.arc(x + 3.8, T + 3, 3.8, 0, Math.PI);
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 1.2;
      c.stroke();
    }
    // --- the windmill (in front)
    mapShadow(c, 304, 793, 22, 5);
    c.fillStyle = '#f0e2c4';
    c.beginPath();
    c.moveTo(287, 794);
    c.lineTo(295, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.closePath();
    c.fill();
    c.fillStyle = 'rgba(150,110,60,.22)';
    c.beginPath();
    c.moveTo(308, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.lineTo(313, 794);
    c.fill();
    c.beginPath();
    c.moveTo(287, 794);
    c.lineTo(295, 752);
    c.lineTo(313, 752);
    c.lineTo(321, 794);
    c.closePath();
    O();
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.roundRect(299, 778, 10, 16, [5, 5, 0, 0]);
    c.fill();
    O(1.2);
    c.fillStyle = '#ffd27a';
    c.beginPath();
    c.arc(304, 764, 3.2, 0, TAU);
    c.fill();
    O(1.1);
    c.fillStyle = '#c8503a';
    c.beginPath();
    c.moveTo(290, 754);
    c.quadraticCurveTo(298, 738, 304, 735);
    c.quadraticCurveTo(310, 738, 318, 754);
    c.closePath();
    c.fill();
    O();
  }
  mapHome = function (c, t) {
    const hard = !!(ADV.hard && hardUnlocked()),
      key = hard ? 'h2' : 'n2';
    if (!MAP.homeSpr || MAP.homeSpr.key !== key) {
      const S = 4,
        cv = document.createElement('canvas');
      cv.width = 170 * S;
      cv.height = 170 * S;
      const h = cv.getContext('2d');
      h.scale(S, S);
      h.translate(-170, -660);
      homeArt(h);
      if (hard) {
        h.globalCompositeOperation = 'source-atop';
        h.fillStyle = 'rgba(120,0,0,.28)';
        h.fillRect(0, 0, 2000, 2000);
      }
      MAP.homeSpr = { cv, key };
    }
    c.drawImage(MAP.homeSpr.cv, 170, 660, 170, 170);
    // windmill sails: lattice blades, outlined
    c.save();
    c.translate(304, 748);
    c.rotate(t * 1.2);
    c.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = hard ? '#c9a49a' : '#f6ecd6';
      c.strokeStyle = OL;
      c.lineWidth = 1.3;
      c.beginPath();
      c.rect(4, -1, 21, 6.5);
      c.fill();
      c.stroke();
      c.strokeStyle = '#a07a50';
      c.lineWidth = 0.8;
      c.beginPath();
      for (const x of [9, 14, 19]) {
        c.moveTo(x, -1);
        c.lineTo(x, 5.5);
      }
      c.moveTo(4, 2.2);
      c.lineTo(25, 2.2);
      c.stroke();
      c.strokeStyle = '#7a4a28';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(0, -1);
      c.lineTo(26, -1);
      c.stroke();
    }
    c.fillStyle = '#7a4a28';
    c.beginPath();
    c.arc(0, 0, 3, 0, TAU);
    c.fill();
    c.strokeStyle = OL;
    c.lineWidth = 1.2;
    c.stroke();
    c.restore();
  };

  /* ================= WORLD MAP: the wizard =================
     The map wizard is the REAL in-game wizard (drawWizard0 of render.js: hat, robe, beard, wand, robe colour, the bonus
     robes and the cousins' skins, halo), painted once into small sprites (per look, 10 animation frames) and drawn
     scaled down on the map. It walks with a bob and a little sway; the Konami rainbow mode keeps the old tiny Titi. */
  const SPR = new Map(),
    BOX = { x0: -100, y0: -250, w: 220, h: 275 }, // game units around the feet
    TOP = 172, // feet → hat tip, in game units
    NF = 10,
    FT = 0.21;
  function wizSprite(fr) {
    const W = WZ[0],
      sk = wSkin(W),
      res = Math.min(2, window.devicePixelRatio || 1) * 0.8,
      key = [
        robeCol(W),
        sk,
        !!W.dark && 'dk' + dSkin(W) + W.robe,
        W.wand,
        W.name,
        !!ADV.halo,
        fr,
        res,
      ].join('|');
    let S = SPR.get(key);
    if (S) return S;
    if (SPR.size > 240) SPR.clear();
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(BOX.w * res);
    cv.height = Math.ceil(BOX.h * res);
    const g = cv.getContext('2d');
    g.setTransform(res, 0, 0, res, -BOX.x0 * res, -(BOX.y0 + GROUND) * res);
    const keepW = {},
      keepG = { time: G.time, mode: G.mode, sub: G.sub, paused: G.paused },
      FIELDS = ['x', 'side', 'aim', 'hurt', 'surp', 'recoil', 'dark', 'broke', 'heat', 'demoA'];
    for (const k of FIELDS) keepW[k] = W[k];
    const oldCtx = ctx;
    try {
      Object.assign(W, {
        x: 0,
        side: 1,
        aim: -0.35,
        hurt: 0,
        surp: 0,
        recoil: 0,
        dark: W.dark,
        broke: 0,
        heat: 0,
        demoA: -0.35,
      });
      Object.assign(G, { time: fr * FT, mode: 'map', sub: 'map', paused: true });
      // no name tag above him on the map (drawWizard0 writes the wizard's name)
      const nm = W.name,
        P = CanvasRenderingContext2D.prototype;
      g.fillText = (str, ...r) => (str === nm ? undefined : P.fillText.call(g, str, ...r));
      g.strokeText = (str, ...r) => (str === nm ? undefined : P.strokeText.call(g, str, ...r));
      ctx = g;
      drawWizard0(W, GROUND);
      // the halo sits just above the hat tip on the map (in game it floats ~50 units higher, which read as a
      // whole hat of empty space once scaled down); same colours as the in-game halo
      if (ADV.halo) {
        const ht = G.time;
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(ht * 3)})`;
        g.lineWidth = 6;
        g.beginPath();
        g.ellipse(
          -16 + Math.sin(ht * 2) * 2,
          GROUND - 186 + Math.sin(ht * 2) * 2,
          25,
          7,
          0,
          0,
          TAU
        );
        g.stroke();
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
      }
    } catch (e) {
      console.warn('map wizard sprite', e);
    } finally {
      ctx = oldCtx;
      for (const k of FIELDS) W[k] = keepW[k];
      Object.assign(G, keepG);
    }
    S = { cv, res };
    SPR.set(key, S);
    return S;
  }
  // draw the wizard with his feet at (x, y), H units from feet to hat tip, facing dir (+1 right), tilted by tilt
  MAP2.titiDraw = function (c, x, y, H, dir, t, tilt) {
    const S = wizSprite(Math.floor((((t % (NF * FT)) + NF * FT) % (NF * FT)) / FT) % NF),
      k = H / TOP;
    c.save();
    c.translate(x, y);
    if (tilt) c.rotate(tilt);
    c.scale((dir < 0 ? -1 : 1) * k, k);
    c.drawImage(S.cv, BOX.x0, BOX.y0, BOX.w, BOX.h);
    c.restore();
  };
  /* ================= WORLD MAP: the wizard walks =================
     The in-game wizard has no walk cycle (he floats), so on the map he gets two small boots that step under the hem, a
     body bob in step with them (highest when the feet pass each other), a light forward lean and a robe sway, all
     driven by MAP.wiz.walk (the step sound's phase) and eased in and out; turning round is a quick squash. When he
     stops on a level he stands on its centre, and the level's number (or boss icon) is drawn again over his feet. */
  let wb = 0, // 0 = standing, 1 = walking (eased)
    face = 1; // -1..1, eased: turning round squashes him through 0

  function nodeUnder(W) {
    for (const id in MAPN) {
      if (id === 'home') continue;
      const [nx, ny] = MAPN[id];
      if (Math.hypot(nx - W.x, ny - W.y) < 8) return id;
    }
    return null;
  }
  function boots(c, ph, k, a) {
    // two little boots under the hem, in game units (k = map units per game unit), facing +x
    c.save();
    c.scale(k, k);
    c.globalAlpha *= a;
    for (const s of [1, -1]) {
      const sn = Math.sin(ph) * s,
        cs = Math.cos(ph) * s,
        fx = sn * 17,
        fy = -Math.max(0, cs) * 9; // the foot moving forward is lifted
      c.beginPath();
      c.ellipse(fx + 5, fy + 3, 11, 6.5, -0.15 - Math.max(0, cs) * 0.25, 0, TAU);
      c.fillStyle = s > 0 ? '#4a2c1c' : '#3a2214';
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 3;
      c.stroke();
    }
    c.restore();
  }
  mapWizard = function (c, t) {
    const W = MAP.wiz;
    if (!W) return;
    const dt = Math.min(0.05, MAP.dt || 0.016),
      id = W.moving ? null : nodeUnder(W);
    wb += ((W.moving ? 1 : 0) - wb) * Math.min(1, dt * 9);
    face += ((W.dir < 0 ? -1 : 1) - face) * Math.min(1, dt * 16);
    if (W.hide || MAP.ascend || MAP.suck) return;
    if (MAP.exit) mapDoor(c);
    if (W.sc === 0) return; // (still inside)
    if (MAP.rainbow) {
      // the Konami rainbow mode keeps the old tiny Titi
      const walking = true, // (in its walking pose, as before)
        bob = walking ? Math.abs(Math.sin(W.walk)) * 5 : Math.sin(t * 2) * 1.2,
        rob = `hsl(${(t * 120) % 360},90%,60%)`,
        dark = 'rgba(0,0,0,.25)',
        ws = Math.min(0.72, 1.6 / (1 + (MAP.zk - 1) * 0.45)); // capped in the overview: no bigger than the "Toi" ring
      c.save();
      c.translate(W.x, W.y - 8);
      c.scale(W.dir * ws, ws);
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.ellipse(0, 6, 17, 5, 0, 0, TAU);
      c.fill();
      tinyTiti(c, t, rob, dark, walking, W.walk, bob, '#fff');
      c.restore();
      if (Math.random() < 0.5)
        MAP.parts.push({
          x: W.x + rnd(-12, 12),
          y: W.y - rnd(10, 60),
          vx: 0,
          vy: -30,
          l: 0.8,
          c: `hsl(${(t * 300) % 360},90%,65%)`,
          s: 3,
          g: 0,
        });
      if (ADV.halo) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = `rgba(255,230,140,${0.75 + 0.25 * Math.sin(t * 3)})`;
        c.lineWidth = 3 * ws;
        c.beginPath();
        c.ellipse(W.x, W.y - 8 - 82 * ws, 12 * ws, 3.5 * ws, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
      return;
    }
    const ws = Math.min(0.72, 1.6 / (1 + (MAP.zk - 1) * 0.45)) * (W.sc || 1), // (sc: coming out of the house) capped in the overview: no bigger than the "Toi" ring
      H = 86 * ws,
      k = H / 172,
      ph = W.walk || 0,
      bob = wb * (0.5 + 0.5 * Math.cos(2 * ph)) * 10 * k, // up when the feet pass each other
      lean = wb * 0.06 * Math.sign(face || 1),
      sway = wb * Math.sin(ph) * 0.06,
      sq = 1 - wb * 0.025 * (0.5 - 0.5 * Math.cos(2 * ph)), // a hint of squash on each landing
      fx = Math.max(0.12, Math.abs(face)) * (face < 0 ? -1 : 1);
    c.save();
    c.translate(W.x, W.y - 4);
    c.save();
    c.rotate(lean);
    c.transform(1, 0, -sway, 1, 0, 0); // robe sway: the hem stays, the hat swings a little
    c.translate(0, -bob);
    c.scale(Math.abs(fx), sq);
    MAP2.titiDraw(c, 0, 0, H, fx, t, 0);
    c.restore();
    // the boots step out from under the hem (drawn in front of it)
    if (wb > 0.03) {
      c.save();
      c.scale(fx, 1);
      boots(c, ph, k, Math.min(1, wb * 1.5));
      c.restore();
    }
    c.restore();
    // the node's number drawn again over his feet, with a light outline
    if (id && wb < 0.3) {
      const L = mapLv(id),
        [nx, ny] = MAPN[id];
      c.save();
      c.globalAlpha = 1 - wb / 0.3;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = L.boss ? '900 26px sans-serif' : '900 22px "Cinzel Decorative", serif';
      const s = L.boss ? (id === 'l16' ? '👁' : '☠') : String((L.i % 5) + 1);
      c.lineJoin = 'round';
      c.lineWidth = 5;
      c.strokeStyle = '#fff8e0';
      c.strokeText(s, nx, ny + 2);
      c.fillStyle = '#2a1a10';
      c.fillText(s, nx, ny + 2);
      c.restore();
    }
  };

  /* ================= QA fixes on the full map render ================= */
  const hardOn = () => !!(ADV.hard && hardUnlocked());

  /* ----- 1. sea + island beyond the 1600x1000 map image -----
     The island blob reaches x=1626 (+ beach and foam), but the cached map is only 1600 wide: in the
     overview the east coast ended on a straight vertical cut. Around the map image the sea was the
     screen gradient with no waves and no hard-mode tint (visible seams on wide screens / hard mode).
     Fix: a small strip (x 1600..1700) painted once with the same island recipe, and the sea outside
     the image painted in map space (gradient + wave pattern + hard tint). */
  const SX0 = 1600,
    SXW = 100;
  let strip = null,
    stripKey = '',
    wavePat = null,
    wavePatCtx = null;
  function seaGrad(c) {
    const g = c.createLinearGradient(0, 0, 0, MAP.H);
    g.addColorStop(0, '#0f3f6e');
    g.addColorStop(1, '#0a2a50');
    return g;
  }
  function buildStrip() {
    const key = MAP.bgKey + '|' + (MAP.bg && MAP.bg.width);
    if (strip && stripKey === key) return;
    stripKey = key;
    const ms = MAP.bg.width / MAP.W;
    strip = strip || document.createElement('canvas');
    strip.width = Math.ceil(SXW * ms);
    strip.height = Math.ceil(MAP.H * ms);
    const c = strip.getContext('2d');
    c.setTransform(ms, 0, 0, ms, -SX0 * ms, 0);
    c.fillStyle = seaGrad(c);
    c.fillRect(SX0, 0, SXW, MAP.H);
    // the same waves as the game (same seeded sequence), so the ones crossing x=1600 continue
    const R = mapRng(7);
    c.strokeStyle = 'rgba(160,220,255,.12)';
    c.lineWidth = 2;
    for (let i = 0; i < 90; i++) {
      const x = R() * MAP.W,
        y = R() * MAP.H;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 10, y - 6, x + 20, y);
      c.quadraticCurveTo(x + 30, y + 6, x + 40, y);
      c.stroke();
    }
    const isl = MAP.isl;
    const path = () => {
      c.beginPath();
      isl.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
    };
    c.save();
    c.translate(0, 18);
    path();
    c.fillStyle = '#2a3a2a';
    c.fill();
    c.restore();
    path();
    c.lineWidth = 46;
    c.strokeStyle = 'rgba(120,200,230,.35)';
    c.stroke();
    c.lineWidth = 22;
    c.strokeStyle = '#e8d29a';
    c.stroke();
    // inside: stretch the last column of the real map image (keeps the region colours)
    c.save();
    path();
    c.clip();
    c.drawImage(edgeColumn(ms), 0, 0, 1, MAP.bg.height, SX0 - 1, 0, SXW + 1, MAP.H);
    c.restore();
    if (hardOn()) {
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fillRect(SX0, 0, SXW, MAP.H);
    }
  }
  function edgeColumn(ms) {
    // per row, the median colour of the last 40 map units (a flower or a rock on the very last
    // column would otherwise be stretched into a streak)
    const bw = MAP.bg.width,
      bh = MAP.bg.height,
      n = Math.max(8, Math.round(40 * ms)),
      src = MAP.bg.getContext('2d').getImageData(bw - n, 0, n, bh).data,
      col = document.createElement('canvas');
    col.width = 1;
    col.height = bh;
    const cc = col.getContext('2d'),
      out = cc.createImageData(1, bh),
      ch = [[], [], [], []];
    for (let y = 0; y < bh; y++) {
      for (let k = 0; k < 4; k++) ch[k].length = 0;
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4;
        for (let k = 0; k < 4; k++) ch[k].push(src[i + k]);
      }
      for (let k = 0; k < 4; k++) {
        ch[k].sort((a, b) => a - b);
        out.data[y * 4 + k] = ch[k][n >> 1];
      }
    }
    cc.putImageData(out, 0, 0);
    return col;
  }
  function waves(c) {
    if (wavePat && wavePatCtx === c) return wavePat;
    const t = document.createElement('canvas');
    t.width = t.height = 400;
    const g = t.getContext('2d'),
      R = mapRng(11);
    g.strokeStyle = 'rgba(160,220,255,.12)';
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const x = R() * 360,
        y = 10 + R() * 380;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 10, y - 6, x + 20, y);
      g.quadraticCurveTo(x + 30, y + 6, x + 40, y);
      g.stroke();
    }
    wavePatCtx = c;
    return (wavePat = c.createPattern(t, 'repeat'));
  }
  function outerSea(c) {
    if (!MAP.bg || !MAP.isl) return;
    buildStrip();
    const B = 4000;
    const ring = () => {
      c.beginPath();
      c.rect(-B, -B, MAP.W + 2 * B, MAP.H + 2 * B);
      c.rect(0, 0, MAP.W, MAP.H);
    };
    c.save();
    ring();
    c.fillStyle = seaGrad(c);
    c.fill('evenodd');
    ring();
    c.fillStyle = waves(c);
    c.fill('evenodd');
    if (hardOn()) {
      ring();
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fill('evenodd');
    }
    c.drawImage(strip, SX0, 0, SXW, MAP.H);
    c.restore();
  }

  /* ----- 2. soft cloud shadows -----
     mapWeather drops "cloud" particles; they are drawn here with a soft edge (they used to be hard-edged
     dark ellipses, very visible as grey discs on the snow). */
  function softClouds(c) {
    for (const p of MAP.parts) {
      if (!p.cloud) continue;
      const a = Math.min(1, p.l, 5 - p.l) * 0.13,
        r = p.cloud;
      if (a <= 0) continue;
      c.save();
      c.translate(p.x, p.y);
      c.scale(1, 0.5);
      const g = c.createRadialGradient(0, 0, r * 0.25, 0, 0, r);
      g.addColorStop(0, `rgba(0,0,16,${a})`);
      g.addColorStop(1, 'rgba(0,0,16,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      c.fill();
      c.restore();
    }
  }

  // mapAnim runs right after the cached map is drawn, in map space: hook the two fixes above there
  const _anim = mapAnim;
  mapAnim = function (c, t) {
    outerSea(c);
    _anim(c, t);
    softClouds(c);
  };
})();
