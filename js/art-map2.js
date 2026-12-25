/* Scribble Wizards — art-map2.js
   5.0.2 art: the world map, second pass (trees, landmarks, mountains, volcano, nest, meadows, cached map image; MAP2 helpers). */
/* ---------- art: map2 ---------- */
// World map, second art pass ("une carte super belle"), in the village / Titi style: dark outline #1a1030, flat
// colours and one shade, rounded friendly shapes. mapTree, mapLandmarks and mapBuildBG are defined here (forest
// trees, every landmark, mountains, pines, the volcano and the dragon's nest, the meadows, the cached map image);
// MAP2 holds the shared geometry (trails, keep-out zones, moved landmarks) and the drawings used every frame by
// mapDraw, mapAnim, mapBonusDraw and mapAscendFx (menu.js / adventure.js): ribbons, snowman, duck, frog, badges.
// Everything static is painted ONCE in the cached map image.
let mapTree, mapLandmarks, mapBuildBG;
const MAP2 = {};
(function () {
  'use strict';
  const OL = '#1a1030';
  const O = (c, w = 1.6) => {
    c.strokeStyle = OL;
    c.lineWidth = w;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  };
  const poly = (c, pts, close = true) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (close) c.closePath();
  };
  const ell = (c, x, y, rx, ry, a = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, TAU);
  };
  const shadow = (c, x, y, rx, ry, a = 0.24) => {
    c.fillStyle = `rgba(0,0,0,${a})`;
    ell(c, x, y, rx, ry);
    c.fill();
  };
  // a union of circles with one outline: stroke them all (double width), then fill them all
  const blobs = (c, L, col, w = 1.4) => {
    c.strokeStyle = OL;
    c.lineWidth = w * 2;
    for (const [x, y, r] of L) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.stroke();
    }
    c.fillStyle = col;
    for (const [x, y, r] of L) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    }
  };
  const blobClip = (c, L) => {
    c.beginPath();
    for (const [x, y, r] of L) {
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, TAU);
    }
    c.clip();
  };

  /* ----- shared geometry: where the trails run (decor must not sit on them) ----- */
  let trailPts = null;
  function trails() {
    if (trailPts) return trailPts;
    trailPts = [];
    for (let i = 1; i < MAPORD.length; i++) {
      const a = MAPORD[i - 1];
      if (a === 'l16') continue;
      const S = mapSeg(a, MAPORD[i]);
      for (let k = 0; k <= 24; k++) trailPts.push(bez(S, k / 24));
    }
    return trailPts;
  }
  const nearTrail = (x, y, d) => trails().some(p => Math.hypot(p[0] - x, p[1] - y) < d);
  const nearNode = (x, y, d) => Object.values(MAPN).some(n => Math.hypot(n[0] - x, n[1] - y) < d);
  // the animated lava rivers of mapDraw (and of art-map's volcano)
  const LAVA = [
    [
      [1320, 342],
      [1285, 420],
      [1310, 490],
      [1290, 545],
      [1266, 574],
    ], // now ends in the crater (it crossed the trail 14 → 15)
    [
      [1342, 342],
      [1370, 392],
      [1382, 432],
      [1386, 462],
    ], // runs down to a pool at the foot of the cone, clear of the nest
  ];
  // the little stream of level 12, across the trail l11 → l12 (its middle is where the trail passes)
  const LAVA12 = [
    [1110, 384],
    [1150, 342],
    [1186, 310],
  ];
  const nearLava = (x, y, d) =>
    LAVA.some(P => {
      for (let i = 1; i < P.length; i++) {
        const [ax, ay] = P[i - 1],
          [bx, by] = P[i],
          dx = bx - ax,
          dy = by - ay,
          u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        if (Math.hypot(ax + dx * u - x, ay + dy * u - y) < d) return true;
      }
      return false;
    }) || LAVA12.some(([px, py]) => Math.hypot(px - x, py - y) < d + 12);
  // new places of a few landmarks (they sat on trails, under node flags or on top of other decor)
  const P2 = {
    forge: [1022, 540], // was (1090,515): right under the level 13 node and its flag
    crater: [1252, 583], // was (1265,605): its rim went under the level 14 node and touched both trails
    graves: [636, 238], // was (655..753,220): behind the level 8 node and its flag
    snowball: [910, 328], // was (890,290): on the trail l9 → l10
    fort: [568, 312], // was (585,320): the gate sat under the level 7 node flag
    fire: [553, 592], // was (505,556): the goblin camp fire burned under the level 4 node
    slime: [712, 598], // was (640,605): the trail l5 → l6 ran across the Slime King's face
    nest: [1492, 446], // was (1425,465): the lava river ran into it and the boss flag covered it
    compass: [52, 720],
  };
  // keep-out zones of a node: its disc, the star row under it and the flag above-right (drawn every frame on top)
  const nodeZone = (x, y, pad = 0) =>
    Object.entries(MAPN).some(([id, [nx, ny]]) => {
      if (id === 'home') return false;
      const L = mapLv(id),
        r = L && L.boss ? 32 : 24,
        dx = x - nx,
        dy = y - ny;
      if (Math.hypot(dx, dy) < r + 8 + pad) return true;
      if (Math.abs(dx) < r + 16 + pad && dy > r - 4 - pad && dy < r + 28 + pad) return true;
      return (
        dx > r * 0.7 - 6 - pad &&
        dx < r * 0.7 + 26 + pad &&
        dy > -r * 0.7 - 36 - pad &&
        dy < -r * 0.7 + 4 + pad
      );
    });
  // the void rift along the west coast (it opens late in the game, over the cached map)
  const nearRift = (x, y, d) => {
    const { pts, mid } = mapRiftPath(),
      n = pts.length - 1;
    for (let i = 0; i <= n; i++) {
      const f = Math.max(0, 1 - Math.abs(i - mid) / n),
        w = (8 + 34 * Math.pow(f, 0.7)) * 1.35;
      if (Math.hypot(pts[i][0] - x, pts[i][1] - y) < w + d) return true;
    }
    return false;
  };
  const segDist = (P, x, y) => {
    let m = 1e9;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1],
        [bx, by] = P[i],
        dx = bx - ax,
        dy = by - ay,
        u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
      m = Math.min(m, Math.hypot(ax + dx * u - x, ay + dy * u - y));
    }
    return m;
  };
  const nearRiver = (x, y, d) => segDist(MAPRIVER, x, y) < 13 + d;
  Object.assign(MAP2, { P2, trails, nearTrail, nodeZone, nearRift, nearRiver, LAVA });

  /* ----- world ribbons: when a screen button covers one (phone portrait: "Retour" over the volcano name),
     it is shrunk and slid sideways to the nearest free spot that is clear of the buttons, nodes and bonus buildings */
  const ribCache = {};
  function uiRects() {
    const C = MAP.cam,
      cv = MAP.cv,
      r = cv.getBoundingClientRect(),
      k = cv.width / r.width,
      toMap = (sx, sy) => [
        ((sx - r.left) * k - cv.width / 2) / C.s + C.cx,
        ((sy - r.top) * k - cv.height / 2) / C.s + C.cy,
      ],
      out = [];
    for (const el of document.querySelectorAll(
      '#scr-levels > .back, #scr-levels > h2, #hardbtn, #mapview, #mapeggs'
    )) {
      if (!el.offsetParent || !el.getBoundingClientRect().width) continue;
      const b = el.getBoundingClientRect();
      out.push([...toMap(b.left - 4, b.top - 4), ...toMap(b.right + 4, b.bottom + 4)]);
    }
    return out;
  }
  MAP2.ribbon = function (c, rx, ry, text, col) {
    const key = rx + ',' + ry,
      fr = (MAP2._fr = (MAP2._fr || 0) + 1);
    let o = ribCache[key];
    if (!o || fr - o.fr > 30) {
      o = { fr, x: rx, y: ry, k: 1 };
      try {
        c.save();
        c.font = '900 30px "Cinzel Decorative", serif';
        const hw0 = c.measureText(text).width / 2 + 56;
        c.restore();
        const UI = uiRects();
        const bad = (x, y, k) => {
          const hw = hw0 * k,
            x0 = x - hw,
            x1 = x + hw,
            y0 = y - 30 * k,
            y1 = y + 24 * k;
          if (UI.some(([a, b, cc, d]) => cc > x0 && a < x1 && d > y0 && b < y1)) return 2;
          if (
            Object.values(MAPN).some(
              ([nx, ny]) => nx > x0 - 20 && nx < x1 + 20 && ny > y0 - 30 && ny < y1 + 40
            )
          )
            return 1;
          if (
            BONUS.some(
              B => B.pos[0] > x0 - 25 && B.pos[0] < x1 + 25 && B.pos[1] > y0 && B.pos[1] - 50 < y1
            )
          )
            return 1;
          return 0;
        };
        if (bad(rx, ry, 1) === 2) {
          let best = null;
          for (const k of [0.85, 0.72, 0.6])
            for (let d = 0; d <= 320 && !best; d += 20)
              for (const dx of [-d, d]) {
                if (!best && !bad(rx + dx, ry, k)) best = { x: rx + dx, y: ry, k };
              }
          if (!best)
            for (let dy = 20; dy <= 140 && !best; dy += 20)
              if (!bad(rx, ry + dy, 0.72)) best = { x: rx, y: ry + dy, k: 0.72 };
          if (best) Object.assign(o, best);
        }
      } catch (e) {}
      ribCache[key] = o;
    }
    if (o.k === 1) return mapRibbon(c, o.x, o.y, text, col);
    c.save();
    c.translate(o.x, o.y);
    c.scale(o.k, o.k);
    mapRibbon(c, 0, 0, text, col);
    c.restore();
  };
  // a drawn eighth note (the singing volcano puffs one out)
  MAP2.note = function (c, x, y, ink) {
    c.save();
    c.translate(x, y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(3.6, 0);
    c.lineTo(3.6, -13);
    c.quadraticCurveTo(9, -10, 9.5, -5);
    c.strokeStyle = ink;
    c.lineWidth = 4.4;
    c.stroke();
    c.strokeStyle = '#fff';
    c.lineWidth = 1.8;
    c.stroke();
    c.beginPath();
    c.ellipse(0, 1, 4.6, 3.4, -0.4, 0, TAU);
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1.6;
    c.stroke();
    c.restore();
  };
  /* ----- bonus buildings: a small drawn badge instead of the emoji (🍃 ❄️ 🌋 🌌 🪽 / challenge icons) ----- */
  MAP2.bonusIcon = function (c, skin, x, y) {
    const S = skin && SKINS[skin],
      bg = S ? S.c : '#ffd76e',
      fg = S ? S.cuff : '#ffffff';
    c.save();
    c.translate(x, y);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.fillStyle = 'rgba(0,0,0,.25)';
    c.beginPath();
    c.arc(1, 1.5, 9, 0, TAU);
    c.fill();
    c.fillStyle = bg;
    c.beginPath();
    c.arc(0, 0, 9, 0, TAU);
    c.fill();
    c.strokeStyle = S ? '#ffd76e' : OL;
    c.lineWidth = 2;
    c.stroke();
    c.strokeStyle = OL;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(0, 0, 10.2, 0, TAU);
    c.stroke();
    c.fillStyle = fg;
    c.strokeStyle = fg;
    c.lineWidth = 1.6;
    if (!S) {
      // a challenge still to win: a white star
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5,
          r = i % 2 ? 2.4 : 5.6;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.fill();
      c.strokeStyle = OL;
      c.lineWidth = 1;
      c.stroke();
    } else if (skin === 'mousse') {
      c.beginPath();
      c.ellipse(0, 0, 5.6, 3, -0.7, 0, TAU);
      c.fill();
      c.strokeStyle = bg;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-4, 3.4);
      c.lineTo(3.6, -3.2);
      c.stroke();
    } else if (skin === 'givre') {
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate((i * Math.PI) / 3);
        c.beginPath();
        c.moveTo(0, -6);
        c.lineTo(0, 6);
        c.moveTo(-2, -4.6);
        c.lineTo(0, -3.2);
        c.lineTo(2, -4.6);
        c.moveTo(-2, 4.6);
        c.lineTo(0, 3.2);
        c.lineTo(2, 4.6);
        c.stroke();
        c.restore();
      }
    } else if (skin === 'magma') {
      c.beginPath();
      c.moveTo(0, -6.5);
      c.quadraticCurveTo(5.5, -1, 4.4, 2.6);
      c.quadraticCurveTo(3, 6, 0, 6);
      c.quadraticCurveTo(-3, 6, -4.4, 2.6);
      c.quadraticCurveTo(-5, -1, -1, -3);
      c.quadraticCurveTo(0, -4.5, 0, -6.5);
      c.fill();
      c.fillStyle = '#ffe07a';
      c.beginPath();
      c.ellipse(0, 3, 2, 2.6, 0, 0, TAU);
      c.fill();
    } else if (skin === 'cosmos') {
      c.beginPath();
      c.arc(0, 0, 3.6, 0, TAU);
      c.fill();
      c.lineWidth = 1.3;
      c.beginPath();
      c.ellipse(0, 0, 7, 2.2, -0.4, 0, TAU);
      c.stroke();
    } else if (skin === 'celeste') {
      c.fillStyle = '#ffffff';
      c.strokeStyle = OL;
      c.lineWidth = 0.9;
      for (const [dx, dy, L] of [
        [-1, -3, 6],
        [0, 0, 5],
        [1, 3, 4],
      ]) {
        c.beginPath();
        c.ellipse(dx + L / 2 - 2, dy, L / 1.4, 1.9, -0.35, 0, TAU);
        c.fill();
        c.stroke();
      }
    } else {
      // devore and anything else: an eye
      c.beginPath();
      c.moveTo(-6, 0);
      c.quadraticCurveTo(0, -5.5, 6, 0);
      c.quadraticCurveTo(0, 5.5, -6, 0);
      c.fill();
      c.fillStyle = bg;
      c.beginPath();
      c.arc(0, 0, 2.2, 0, TAU);
      c.fill();
    }
    c.restore();
  };

  /* ----- per-frame secrets, redrawn in the outlined style (same positions and animations) ----- */
  // the snowman (the extra triangle mountain behind it is gone: it poked out over the beach and under the ribbon)
  MAP2.snowman = function (c, t) {
    const E = MAPEGG.snowman,
      a = E.anim || 0,
      hop = a > 0 ? Math.sin(((1.2 - a) / 1.2) * Math.PI) * 50 : 0,
      x = E.x,
      y = E.y;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.fillStyle = 'rgba(255,255,255,.9)';
    ell(c, x, y + 16, 34, 9);
    c.fill();
    c.strokeStyle = 'rgba(120,150,190,.5)';
    c.lineWidth = 1.2;
    c.stroke();
    shadow(c, x + 4, y + 17, 22, 4, 0.18);
    const ball = (bx, by, r) => {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(bx, by, r, 0, TAU);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#d8e6f4';
      c.beginPath();
      c.arc(bx + r * 0.45, by + r * 0.45, r, 0, TAU);
      c.fill();
      c.restore();
      c.beginPath();
      c.arc(bx, by, r, 0, TAU);
      O(c, 1.5);
    };
    // stick arms behind the middle ball
    c.strokeStyle = OL;
    c.lineWidth = 3.6;
    c.beginPath();
    c.moveTo(x - 10, y - 28);
    c.lineTo(x - 27, y - 40);
    c.moveTo(x - 22, y - 36);
    c.lineTo(x - 27, y - 32);
    c.moveTo(x + 10, y - 28);
    c.lineTo(x + 26, y - 38);
    c.moveTo(x + 21, y - 35);
    c.lineTo(x + 24, y - 44);
    c.stroke();
    c.strokeStyle = '#7a4a24';
    c.lineWidth = 1.8;
    c.stroke();
    ball(x, y, 20);
    ball(x, y - 26, 14);
    c.fillStyle = OL;
    for (const by of [y - 30, y - 23, y - 7, y + 2]) {
      c.beginPath();
      c.arc(x, by, 1.8, 0, TAU);
      c.fill();
    }
    // scarf
    c.fillStyle = '#e8453c';
    c.beginPath();
    c.roundRect(x - 13, y - 40, 26, 6, 3);
    c.fill();
    O(c, 1.2);
    c.beginPath();
    c.rect(x + 4, y - 37, 6, 13);
    c.fill();
    O(c, 1.2);
    c.fillStyle = '#fff';
    c.fillRect(x + 4.6, y - 30, 4.8, 1.6);
    // the head hops and spins when clicked
    c.save();
    c.translate(x, y - 48 - hop);
    c.rotate(a * 12);
    ball(0, 0, 11);
    c.fillStyle = OL;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(s * 4, -2, 1.9, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-3.4, -2.7, 0.7, 0, TAU);
    c.arc(4.6, -2.7, 0.7, 0, TAU);
    c.fill();
    c.fillStyle = OL;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.arc(-4 + i * 2, 5 + Math.sin((i / 4) * Math.PI) * 1.4, 0.8, 0, TAU);
      c.fill();
    }
    if (!a) {
      c.fillStyle = '#ff8a3d';
      poly(c, [
        [0, 0.5],
        [12, 2.5],
        [0, 4.5],
      ]);
      c.fill();
      O(c, 1);
    }
    c.fillStyle = 'rgba(255,140,160,.45)';
    c.beginPath();
    c.arc(-7, 2, 2, 0, TAU);
    c.arc(7, 2, 2, 0, TAU);
    c.fill();
    // top hat
    c.fillStyle = '#2a2a3a';
    c.beginPath();
    c.roundRect(-10, -14, 20, 4.5, 2);
    c.fill();
    O(c, 1.2);
    c.beginPath();
    c.rect(-6.5, -25, 13, 11);
    c.fill();
    O(c, 1.2);
    c.fillStyle = '#d84a3c';
    c.fillRect(-6.5, -18, 13, 2.6);
    c.restore();
    // ...and the gag is back: he hides behind a little mountain and peeks out (new style, kept on the grass,
    // clear of the ribbon, the graveyard and the trails)
    const mx = x - 27,
      my = y + 32,
      mh = 62,
      mw = 100;
    mountain(c, mx, my, mh, mw);
    if (ADV.hard && hardUnlocked()) {
      // same blood-red tint as the cached map in hard mode
      poly(c, [
        [mx - mw / 2, my],
        [mx - mw * 0.14, my - mh * 0.84],
        [mx - mw * 0.03, my - mh],
        [mx + mw * 0.09, my - mh * 0.92],
        [mx + mw / 2, my],
      ]);
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fill();
    }
  };
  // the rubber duck on its little lava pool at the end of the lava river
  MAP2.duck = function (c, t, lg) {
    const E = MAPEGG.duck,
      a = E.anim || 0,
      bx = E.x + Math.sin(t * 0.7) * 10 + (a > 0 ? Math.sin((1.2 - a) * 5) * 20 : 0),
      by = E.y + Math.sin(t * 2.4) * 2;
    c.lineJoin = 'round';
    c.fillStyle = '#2a1414';
    ell(c, E.x, E.y + 8, 44, 13);
    c.fill();
    O(c, 1.5);
    c.fillStyle = `rgb(255,${(110 + 40 * lg) | 0},30)`;
    ell(c, E.x, E.y + 8, 37, 9);
    c.fill();
    c.fillStyle = `rgba(255,${(200 + 40 * lg) | 0},110,.9)`;
    ell(c, E.x - 6, E.y + 7, 20, 4);
    c.fill();
    // ripples around the duck
    c.strokeStyle = 'rgba(255,230,150,.7)';
    c.lineWidth = 1.2;
    ell(c, bx, by + 8, 18 + Math.sin(t * 3) * 2, 3.4);
    c.stroke();
    // duck
    c.fillStyle = '#ffd400';
    c.beginPath();
    c.moveTo(bx - 15, by - 4);
    c.quadraticCurveTo(bx - 17, by + 8, bx, by + 8);
    c.quadraticCurveTo(bx + 15, by + 8, bx + 14, by - 1);
    c.quadraticCurveTo(bx + 4, by - 4, bx - 6, by - 2);
    c.quadraticCurveTo(bx - 10, by - 8, bx - 15, by - 4);
    c.closePath();
    c.fill();
    O(c, 1.4);
    c.fillStyle = '#f0b400';
    c.beginPath();
    c.ellipse(bx - 1, by + 1.5, 7, 3.6, -0.2, 0, TAU);
    c.fill();
    O(c, 1);
    c.fillStyle = '#ffd400';
    c.beginPath();
    c.arc(bx + 9, by - 9, 7, 0, TAU);
    c.fill();
    O(c, 1.4);
    c.fillStyle = '#ff8a00';
    c.beginPath();
    c.moveTo(bx + 14.5, by - 10.5);
    c.quadraticCurveTo(bx + 22, by - 10, bx + 21, by - 7);
    c.quadraticCurveTo(bx + 18, by - 5.5, bx + 14.5, by - 6.5);
    c.closePath();
    c.fill();
    O(c, 1.1);
    c.fillStyle = OL;
    c.beginPath();
    c.arc(bx + 10.5, by - 11, 1.7, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(bx + 11, by - 11.6, 0.6, 0, TAU);
    c.fill();
    if (ADV.eggs && ADV.eggs.duck) {
      c.fillStyle = '#ffd76e';
      poly(c, [
        [bx + 3, by - 15],
        [bx + 5, by - 22],
        [bx + 8, by - 17],
        [bx + 11, by - 23],
        [bx + 14, by - 17],
        [bx + 15, by - 15],
      ]);
      c.fill();
      O(c, 1);
    }
  };
  // the crowned frog that follows Titi (secret)
  MAP2.frog = function (c, F) {
    const h = Math.abs(Math.sin(F.hop)) * 8,
      x = F.x,
      y = F.y - h;
    c.lineJoin = 'round';
    shadow(c, F.x, F.y + 6, 10 - h * 0.4, 2.6, 0.22);
    c.fillStyle = '#46b446';
    ell(c, x, y, 11, 8);
    c.fill();
    O(c, 1.3);
    c.fillStyle = '#9ae08a';
    ell(c, x, y + 3, 6.5, 3.6);
    c.fill();
    for (const s of [-1, 1]) {
      c.fillStyle = '#46b446';
      c.beginPath();
      c.arc(x + s * 5, y - 7, 4.2, 0, TAU);
      c.fill();
      O(c, 1.2);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x + s * 5, y - 7, 2.8, 0, TAU);
      c.fill();
      c.fillStyle = OL;
      c.beginPath();
      c.arc(x + s * 5 + 0.4, y - 6.8, 1.5, 0, TAU);
      c.fill();
    }
    c.beginPath();
    c.arc(x, y - 1, 4, 0.3, Math.PI - 0.3);
    c.strokeStyle = OL;
    c.lineWidth = 1.1;
    c.stroke();
    c.fillStyle = '#ffd76e';
    poly(c, [
      [x - 6, y - 11],
      [x - 4.5, y - 17],
      [x - 1.5, y - 13.5],
      [x, y - 18],
      [x + 1.5, y - 13.5],
      [x + 4.5, y - 17],
      [x + 6, y - 11],
    ]);
    c.fill();
    O(c, 1);
  };

  /* ================= trees (forest), y-sorted by mapBuildBG ================= */
  const TREE_SH = { '#2f7a34': '#24612a', '#3d8f3a': '#2d7130' };
  mapTree = function (c, [x, y, s, col]) {
    shadow(c, x + 3, y + 2, s * 0.78, s * 0.3, 0.22);
    c.fillStyle = '#7a4a24';
    c.beginPath();
    c.rect(x - 2.4, y - s * 0.5, 4.8, s * 0.5 + 1.5);
    c.fill();
    O(c, 1.2);
    const r = s * 0.7,
      cy = y - s * 0.78,
      L = [
        [x - r * 0.42, cy + r * 0.16, r * 0.66],
        [x + r * 0.44, cy + r * 0.12, r * 0.64],
        [x, cy - r * 0.28, r * 0.72],
      ];
    blobs(c, L, col, 1.2);
    c.save();
    blobClip(c, L);
    c.fillStyle = TREE_SH[col] || 'rgba(0,0,0,.18)';
    c.beginPath();
    c.arc(x + r * 0.55, cy + r * 0.6, r * 0.95, 0, TAU);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.16)';
    c.beginPath();
    c.arc(x - r * 0.3, cy - r * 0.42, r * 0.3, 0, TAU);
    c.fill();
    c.restore();
  };

  /* ================= small reusable pieces ================= */
  function pine(c, x, y, k = 1) {
    shadow(c, x + 2, y + 1, 9 * k, 3 * k, 0.18);
    c.fillStyle = '#6a4424';
    c.beginPath();
    c.rect(x - 1.6 * k, y - 5 * k, 3.2 * k, 5 * k);
    c.fill();
    O(c, 1);
    for (const [b, tp, w] of [
      [y - 4 * k, y - 17 * k, 9.5 * k],
      [y - 11 * k, y - 25 * k, 7.5 * k],
    ]) {
      poly(c, [
        [x - w, b],
        [x, tp],
        [x + w, b],
      ]);
      c.fillStyle = '#2f6f58';
      c.fill();
      c.fillStyle = '#245a48';
      poly(c, [
        [x, tp],
        [x + w, b],
        [x + 1, b],
      ]);
      c.fill();
      poly(c, [
        [x - w, b],
        [x, tp],
        [x + w, b],
      ]);
      O(c, 1.1);
      c.fillStyle = '#fff';
      poly(c, [
        [x - w * 0.42, tp + (b - tp) * 0.42],
        [x, tp],
        [x + w * 0.42, tp + (b - tp) * 0.42],
        [x + w * 0.15, tp + (b - tp) * 0.34],
        [x - w * 0.1, tp + (b - tp) * 0.46],
      ]);
      c.fill();
    }
  }
  function mountain(c, x, y, h, w) {
    const body = [
      [x - w / 2, y],
      [x - w * 0.14, y - h * 0.84],
      [x - w * 0.03, y - h],
      [x + w * 0.09, y - h * 0.92],
      [x + w / 2, y],
    ];
    poly(c, body);
    c.fillStyle = '#93a9c6';
    c.fill();
    poly(c, [
      [x - w * 0.03, y - h],
      [x + w * 0.09, y - h * 0.92],
      [x + w / 2, y],
      [x + w * 0.08, y],
      [x + w * 0.02, y - h * 0.45],
    ]);
    c.fillStyle = '#7189ab';
    c.fill();
    // snow cap (zigzag), shaded on the right
    poly(c, [
      [x - w * 0.24, y - h * 0.6],
      [x - w * 0.14, y - h * 0.84],
      [x - w * 0.03, y - h],
      [x + w * 0.09, y - h * 0.92],
      [x + w * 0.22, y - h * 0.62],
      [x + w * 0.12, y - h * 0.68],
      [x + w * 0.05, y - h * 0.58],
      [x - w * 0.05, y - h * 0.7],
      [x - w * 0.14, y - h * 0.58],
    ]);
    c.fillStyle = '#ffffff';
    c.fill();
    poly(c, [
      [x - w * 0.03, y - h],
      [x + w * 0.09, y - h * 0.92],
      [x + w * 0.22, y - h * 0.62],
      [x + w * 0.12, y - h * 0.68],
      [x + w * 0.05, y - h * 0.58],
      [x + w * 0.01, y - h * 0.66],
    ]);
    c.fillStyle = '#d6e4f2';
    c.fill();
    poly(c, body.slice(0), false);
    O(c, 1.6);
  }
  function rock(c, x, y, s, col, top) {
    const P = [
      [x - 13 * s, y],
      [x - 11 * s, y - 8 * s],
      [x - 4 * s, y - 13 * s],
      [x + 6 * s, y - 12 * s],
      [x + 12 * s, y - 6 * s],
      [x + 13 * s, y],
    ];
    shadow(c, x + 2, y + 1, 14 * s, 3.5 * s, 0.25);
    poly(c, P);
    c.fillStyle = col;
    c.fill();
    poly(c, [
      [x - 11 * s, y - 8 * s],
      [x - 4 * s, y - 13 * s],
      [x + 6 * s, y - 12 * s],
      [x + 3 * s, y - 7 * s],
      [x - 5 * s, y - 6 * s],
    ]);
    c.fillStyle = top;
    c.fill();
    poly(c, P);
    O(c, 1.3);
  }
  function tomb(c, x, y, cross) {
    if (cross) {
      c.beginPath();
      c.rect(x - 2.2, y - 17, 4.4, 17);
      c.rect(x - 7, y - 12.5, 14, 4.2);
      c.fillStyle = '#9aa3b5';
      c.fill();
      O(c, 1.2);
      c.fillStyle = '#fff';
      c.fillRect(x - 2.2, y - 17, 4.4, 2);
      c.fillRect(x - 7, y - 12.5, 14, 1.6);
    } else {
      c.beginPath();
      c.moveTo(x - 6.5, y);
      c.lineTo(x - 6.5, y - 10);
      c.arc(x, y - 10, 6.5, Math.PI, 0);
      c.lineTo(x + 6.5, y);
      c.closePath();
      c.fillStyle = '#a3acbd';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#838da2';
      c.fillRect(x + 2, y - 18, 6, 18);
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(x, y - 15.5, 6.5, 2.4, 0, 0, TAU);
      c.fill();
      c.restore();
      c.beginPath();
      c.moveTo(x - 6.5, y);
      c.lineTo(x - 6.5, y - 10);
      c.arc(x, y - 10, 6.5, Math.PI, 0);
      c.lineTo(x + 6.5, y);
      c.closePath();
      O(c, 1.2);
      c.strokeStyle = '#5a6378';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - 2.5, y - 9);
      c.lineTo(x + 2.5, y - 9);
      c.moveTo(x - 2.5, y - 6);
      c.lineTo(x + 1.5, y - 6);
      c.stroke();
    }
    c.fillStyle = '#fff';
    ell(c, x, y + 0.5, 8.5, 2.6);
    c.fill();
  }
  function bush(c, x, y, k = 1) {
    shadow(c, x + 2, y + 3, 10 * k, 3.5 * k, 0.2);
    const L = [
      [x - 5 * k, y - 3 * k, 6 * k],
      [x + 4.5 * k, y - 3.5 * k, 6.5 * k],
      [x, y - 8 * k, 6 * k],
    ];
    blobs(c, L, '#4a9a3a', 1);
    c.save();
    blobClip(c, L);
    c.fillStyle = '#3a8030';
    c.beginPath();
    c.arc(x + 5 * k, y + 1 * k, 7 * k, 0, TAU);
    c.fill();
    c.restore();
  }
  function sheep(c, x, y, R) {
    const d = R() < 0.5 ? -1 : 1;
    shadow(c, x, y + 5, 10, 2.6, 0.2);
    c.fillStyle = '#2a2a33';
    c.fillRect(x - 5, y + 2, 2.2, 4);
    c.fillRect(x + 3, y + 2, 2.2, 4);
    const L = [
      [x - 4, y, 5.5],
      [x + 3, y - 1, 5.5],
      [x - 0.5, y - 3.5, 5],
    ];
    blobs(c, L, '#fbfaf4', 1);
    c.fillStyle = '#2f2f3a';
    ell(c, x + 8 * d, y - 2, 3.6, 3.1);
    c.fill();
    O(c, 1);
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + 9 * d, y - 2.8, 0.9, 0, TAU);
    c.fill();
  }

  /* ================= the landmarks (static, painted in the cached map) ================= */
  mapLandmarks = function (c, R) {
    const inIsl = (x, y) => {
      const P = MAP.isl;
      let ins = false;
      for (let i = 0, k = P.length - 1; i < P.length; k = i++) {
        const [xi, yi] = P[i],
          [xk, yk] = P[k];
        if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) ins = !ins;
      }
      return ins;
    };
    const busy = (x, y) =>
      nearNode(x, y, 50) ||
      Object.values(MAPEGG).some(E => Math.hypot(E.x - x, E.y - y) < E.r + 30) ||
      BONUS.some(B => Math.hypot(B.pos[0] - x, B.pos[1] - 10 - y) < 44) ||
      Math.hypot(x - 270, y - 270) < 40 ||
      Math.hypot(x - 770, y - 715) < 40 ||
      Math.hypot(x - 770, y - 300) < 260 ||
      Math.hypot(x - 1250, y - 470) < 290 ||
      Math.hypot(x - 255, y - 780) < 75 || // the village
      Math.hypot(x - 195, y - 860) < 40 || // the harbour
      nodeZone(x, y, 2) ||
      Math.hypot(x - P2.slime[0], y - P2.slime[1]) < 60 ||
      Math.hypot(x - 1185, y - 772) < 52 ||
      Math.hypot(x - 1262, y - 748) < 30 ||
      Math.hypot(x - P2.nest[0], y - P2.nest[1]) < 60 ||
      nearTrail(x, y, 13) ||
      nearRift(x, y, 16);
    // meadows: grass, flowers, bushes, pebbles and sheep wherever the grass is empty
    const sheepAt = [],
      bushAt = [];
    for (let i = 0; i < 900; i++) {
      const x = R() * 1600,
        y = R() * 1000;
      if (!inIsl(x, y) || busy(x, y) || !inIsl(x, y + 30)) continue;
      const k = R();
      if (k < 0.55) {
        c.strokeStyle = R() < 0.5 ? '#4a8a3a' : '#7ab85a';
        c.lineWidth = 1.5;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x - 3, y);
        c.lineTo(x - 4, y - 6);
        c.moveTo(x, y);
        c.lineTo(x, y - 8);
        c.moveTo(x + 3, y);
        c.lineTo(x + 4, y - 6);
        c.stroke();
      } else if (k < 0.8) {
        const col = ['#ff6fae', '#fff07a', '#ffffff', '#9fd8ff', '#c39bff'][(R() * 5) | 0];
        for (let j = 0; j < 5; j++) {
          const fx = x + (R() - 0.5) * 14,
            fy = y + (R() - 0.5) * 8;
          c.fillStyle = col;
          c.beginPath();
          c.arc(fx, fy, 2.1, 0, TAU);
          c.fill();
          c.fillStyle = 'rgba(255,220,90,.9)';
          c.beginPath();
          c.arc(fx, fy, 0.8, 0, TAU);
          c.fill();
        }
      } else if (k < 0.92) bushAt.push([x, y]);
      else if (k < 0.97) {
        c.fillStyle = '#9a9aa8';
        ell(c, x, y, 6.5, 4.5);
        c.fill();
        O(c, 1);
        c.fillStyle = '#bdbdc9';
        ell(c, x - 2, y - 1.5, 2.8, 1.6);
        c.fill();
      } else sheepAt.push([x, y]);
    }
    bushAt.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => bush(c, x, y));
    sheepAt.forEach(([x, y]) => sheep(c, x, y, R));

    // ---- top-left: lighthouse on its rocks (the beam of mapAnim starts at the lamp, y - 62)
    {
      const x = 270,
        y = 290;
      shadow(c, x + 3, y + 3, 26, 7);
      rock(c, x - 16, y + 4, 0.7, '#8a8a98', '#a8a8b6');
      rock(c, x + 17, y + 5, 0.6, '#8a8a98', '#a8a8b6');
      const T = [
        [x - 12, y],
        [x - 8, y - 55],
        [x + 8, y - 55],
        [x + 12, y],
      ];
      poly(c, T);
      c.fillStyle = '#f6f2ea';
      c.fill();
      c.save();
      poly(c, T);
      c.clip();
      c.fillStyle = '#d84a3c';
      c.fillRect(x - 14, y - 16, 28, 9);
      c.fillRect(x - 14, y - 38, 28, 9);
      c.fillStyle = 'rgba(80,40,60,.18)';
      c.fillRect(x + 3, y - 60, 12, 62);
      c.restore();
      poly(c, T);
      O(c);
      c.fillStyle = '#5a3a2a';
      c.beginPath();
      c.moveTo(x - 3.5, y);
      c.lineTo(x - 3.5, y - 6);
      c.arc(x, y - 6, 3.5, Math.PI, 0);
      c.lineTo(x + 3.5, y);
      c.fill();
      O(c, 1.1);
      c.fillStyle = '#3a2a3a';
      c.beginPath();
      c.rect(x - 11, y - 58.5, 22, 4);
      c.fill();
      O(c, 1.2);
      c.fillStyle = '#ffe27a';
      c.beginPath();
      c.rect(x - 7, y - 68, 14, 9.5);
      c.fill();
      O(c, 1.2);
      c.strokeStyle = 'rgba(120,80,20,.6)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - 2.3, y - 68);
      c.lineTo(x - 2.3, y - 58.5);
      c.moveTo(x + 2.3, y - 68);
      c.lineTo(x + 2.3, y - 58.5);
      c.stroke();
      poly(c, [
        [x - 10, y - 67.5],
        [x, y - 79],
        [x + 10, y - 67.5],
      ]);
      c.fillStyle = '#d84a3c';
      c.fill();
      O(c, 1.3);
      c.fillStyle = '#ffd76e';
      c.beginPath();
      c.arc(x, y - 80.5, 2, 0, TAU);
      c.fill();
      O(c, 1);
    }
    // ---- the standing stones (secret), drawn back to front
    {
      const S = MAPEGG.stones;
      c.fillStyle = 'rgba(120,150,90,.45)';
      ell(c, S.x, S.y - 2, 40, 21);
      c.fill();
      c.strokeStyle = 'rgba(150,150,170,.55)';
      c.lineWidth = 2;
      ell(c, S.x, S.y - 2, 17, 8.5);
      c.stroke();
      const st = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        st.push([S.x + Math.cos(a) * 34, S.y + Math.sin(a) * 18, i]);
      }
      st.sort((a, b) => a[1] - b[1]);
      for (const [sx, sy, i] of st) {
        const h = 20 + (i % 3) * 3,
          lean = ((i % 2) - 0.5) * 2;
        shadow(c, sx + 2, sy + 1, 7, 2.6, 0.25);
        c.beginPath();
        c.moveTo(sx - 5.5, sy + 1);
        c.lineTo(sx - 5 + lean, sy - h + 4);
        c.quadraticCurveTo(sx + lean, sy - h - 2, sx + 5 + lean, sy - h + 4);
        c.lineTo(sx + 5.5, sy + 1);
        c.closePath();
        c.fillStyle = '#a2a2b2';
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#80809a';
        c.fillRect(sx + 1.5 + lean, sy - h - 4, 8, h + 6);
        c.fillStyle = '#6aa04a';
        c.fillRect(sx - 7, sy - 3, 14, 5);
        c.restore();
        O(c, 1.3);
      }
    }
    // ---- the X of the buried treasure (secret)
    {
      const X = MAPEGG.treasure;
      c.fillStyle = '#9a7a4a';
      for (const [dx, dy, r] of [
        [-17, 10, 3],
        [16, 11, 2.6],
        [-4, 15, 2.2],
      ]) {
        c.beginPath();
        c.arc(X.x + dx, X.y + dy, r, 0, TAU);
        c.fill();
        O(c, 0.9);
      }
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(X.x - 9, X.y - 6);
      c.lineTo(X.x + 9, X.y + 6);
      c.moveTo(X.x + 9, X.y - 6);
      c.lineTo(X.x - 9, X.y + 6);
      c.strokeStyle = OL;
      c.lineWidth = 8;
      c.stroke();
      c.strokeStyle = '#d0342a';
      c.lineWidth = 5;
      c.stroke();
    }
    // ---- the lake under the mountains (Nessie lives there) and the fishing hut
    {
      const N = MAPEGG.nessie;
      c.fillStyle = '#e2cf98';
      ell(c, N.x, N.y, 86, 44, 0.1);
      c.fill();
      c.strokeStyle = 'rgba(110,80,30,.45)';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = '#3a7ab0';
      ell(c, N.x, N.y, 78, 38, 0.1);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#4d92c8';
      ell(c, N.x - 8, N.y - 6, 62, 26, 0.1);
      c.fill();
      c.strokeStyle = 'rgba(220,245,255,.55)';
      c.lineWidth = 2;
      c.lineCap = 'round';
      for (const [dx, dy, L] of [
        [-40, -14, 16],
        [-10, 4, 22],
        [22, -18, 12],
        [30, 14, 14],
      ]) {
        c.beginPath();
        c.moveTo(N.x + dx, N.y + dy);
        c.lineTo(N.x + dx + L, N.y + dy + 1.5);
        c.stroke();
      }
      c.restore();
      ell(c, N.x, N.y, 78, 38, 0.1);
      O(c, 1.4);
      // lily pads and reeds
      for (const [dx, dy] of [
        [-56, 10],
        [-48, 18],
      ]) {
        c.fillStyle = '#5aa84a';
        c.beginPath();
        c.ellipse(N.x + dx, N.y + dy, 6, 3, 0, 0.5, TAU);
        c.lineTo(N.x + dx, N.y + dy);
        c.closePath();
        c.fill();
        O(c, 1);
      }
      c.fillStyle = '#ff9ad0';
      c.beginPath();
      c.arc(N.x - 48, N.y + 16, 2.2, 0, TAU);
      c.fill();
      for (const [dx, dy] of [
        [-80, -2],
        [-76, 6],
        [-70, 16],
      ]) {
        c.strokeStyle = OL;
        c.lineWidth = 3.2;
        c.beginPath();
        c.moveTo(N.x + dx, N.y + dy);
        c.lineTo(N.x + dx - 2, N.y + dy - 15);
        c.stroke();
        c.strokeStyle = '#6aa04a';
        c.lineWidth = 1.6;
        c.stroke();
        c.fillStyle = '#7a4a24';
        ell(c, N.x + dx - 2, N.y + dy - 15, 1.8, 4);
        c.fill();
        O(c, 0.9);
      }
      // the jetty, then the hut on the shore
      const jx = N.x + 38,
        jy = N.y - 26;
      c.fillStyle = '#5a3a1a';
      for (const px of [jx + 2, jx + 12]) {
        c.fillRect(px - 1.2, jy + 2, 2.4, 9);
      }
      c.beginPath();
      c.rect(jx, jy - 3, 30, 6);
      c.fillStyle = '#a8743c';
      c.fill();
      O(c, 1.2);
      c.strokeStyle = 'rgba(70,40,10,.6)';
      c.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        c.beginPath();
        c.moveTo(jx + i * 5, jy - 3);
        c.lineTo(jx + i * 5, jy + 3);
        c.stroke();
      }
      // fishing rod and line
      c.strokeStyle = OL;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(jx + 6, jy - 2);
      c.lineTo(jx - 14, jy - 18);
      c.stroke();
      c.strokeStyle = '#8a5a2a';
      c.lineWidth = 1.2;
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)';
      c.lineWidth = 0.8;
      c.beginPath();
      c.moveTo(jx - 14, jy - 18);
      c.quadraticCurveTo(jx - 20, jy - 2, jx - 18, jy + 12);
      c.stroke();
      c.fillStyle = '#e8453c';
      c.beginPath();
      c.arc(jx - 18, jy + 12, 2, 0, TAU);
      c.fill();
      O(c, 0.8);
      const hx = N.x + 65,
        hy = N.y - 24;
      shadow(c, hx + 2, hy + 1, 20, 4);
      c.beginPath();
      c.rect(hx - 15, hy - 20, 30, 20);
      c.fillStyle = '#9a6430';
      c.fill();
      c.fillStyle = '#7a4a22';
      c.fillRect(hx + 5, hy - 20, 10, 20);
      c.strokeStyle = 'rgba(60,30,10,.55)';
      c.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        c.beginPath();
        c.moveTo(hx - 15, hy - 20 + i * 5);
        c.lineTo(hx + 15, hy - 20 + i * 5);
        c.stroke();
      }
      c.beginPath();
      c.rect(hx - 15, hy - 20, 30, 20);
      O(c, 1.4);
      c.fillStyle = '#3a2410';
      c.beginPath();
      c.rect(hx - 5, hy - 12, 8, 12);
      c.fill();
      O(c, 1.1);
      c.fillStyle = '#ffd27a';
      c.beginPath();
      c.rect(hx + 6, hy - 15, 6, 5);
      c.fill();
      O(c, 1);
      poly(c, [
        [hx - 20, hy - 18],
        [hx, hy - 34],
        [hx + 20, hy - 18],
      ]);
      c.fillStyle = '#b8463a';
      c.fill();
      poly(c, [
        [hx, hy - 34],
        [hx + 20, hy - 18],
        [hx + 4, hy - 18],
      ]);
      c.fillStyle = '#963528';
      c.fill();
      poly(c, [
        [hx - 20, hy - 18],
        [hx, hy - 34],
        [hx + 20, hy - 18],
      ]);
      O(c, 1.4);
    }
    // ---- the picnic in the south meadow
    {
      const x = 770,
        y = 720;
      c.save();
      c.translate(x, y);
      c.rotate(-0.15);
      shadow(c, 2, 2, 28, 15, 0.15);
      c.fillStyle = '#e04a40';
      c.fillRect(-24, -14, 48, 28);
      c.fillStyle = '#fff';
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++)
          if ((i + j) % 2) c.fillRect(-24 + i * 12, -14 + j * 9.4, 12, 9.4);
      c.beginPath();
      c.rect(-24, -14, 48, 28);
      O(c, 1.3);
      c.restore();
      c.beginPath();
      c.roundRect(x - 8, y - 10, 16, 12, 3);
      c.fillStyle = '#c08a44';
      c.fill();
      O(c, 1.2);
      c.strokeStyle = 'rgba(90,50,10,.6)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - 8, y - 5);
      c.lineTo(x + 8, y - 5);
      c.stroke();
      c.beginPath();
      c.arc(x, y - 10, 7, Math.PI, 0);
      c.strokeStyle = OL;
      c.lineWidth = 3.4;
      c.stroke();
      c.strokeStyle = '#a8743c';
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = '#e8453c';
      c.beginPath();
      c.arc(x + 16, y + 4, 4, 0, TAU);
      c.fill();
      O(c, 1);
      c.fillStyle = '#ffd76e';
      poly(c, [
        [x - 19, y + 8],
        [x - 11, y + 8],
        [x - 15, y + 1],
      ]);
      c.fill();
      O(c, 1);
    }
    // ---- the little vegetable patch by the village (soil rows with green sprouts and pumpkins)
    {
      c.beginPath();
      c.roundRect(324, 744, 46, 40, 6);
      c.fillStyle = '#8a5a34';
      c.fill();
      c.strokeStyle = 'rgba(26,16,48,.7)';
      c.lineWidth = 1.3;
      c.stroke();
      for (let r = 0; r < 4; r++) {
        const yy = 750 + r * 9.5;
        c.fillStyle = '#a8744a';
        c.beginPath();
        c.roundRect(327, yy - 2, 40, 4.5, 2);
        c.fill();
        for (let k = 0; k < 5; k++) {
          const xx = 331 + k * 8 + (r % 2) * 3;
          if ((r + k) % 4 === 1) {
            c.fillStyle = '#ff9a2a';
            ell(c, xx, yy, 3.2, 2.6);
            c.fill();
            O(c, 0.8);
          } else {
            c.fillStyle = '#5ab83e';
            ell(c, xx - 1.5, yy - 1.5, 2, 1.2, -0.6);
            c.fill();
            ell(c, xx + 1.5, yy - 1.5, 2, 1.2, 0.6);
            c.fill();
          }
        }
      }
    }
    // ---- the forest river (dark banks, water, shimmer)
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = OL;
    c.lineWidth = 29;
    mapRiverPath(c);
    c.stroke();
    c.strokeStyle = '#2a6a96';
    c.lineWidth = 25;
    mapRiverPath(c);
    c.stroke();
    c.strokeStyle = '#4a9ad0';
    c.lineWidth = 17;
    mapRiverPath(c);
    c.stroke();
    c.strokeStyle = 'rgba(210,245,255,.45)';
    c.lineWidth = 3;
    c.setLineDash([10, 18]);
    mapRiverPath(c);
    c.stroke();
    c.setLineDash([]);

    // ---- the frozen lake, drawn over the head of the river (the river now flows out from under the ice)
    c.fillStyle = '#c8ecfb';
    ell(c, 602, 450, 58, 25, -0.15);
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#a8daf2';
    ell(c, 620, 460, 48, 17, -0.15);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 2;
    for (const [x, y, L] of [
      [574, 442, 18],
      [594, 452, 26],
      [622, 440, 10],
    ]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + L, y - L * 0.2);
      c.stroke();
    }
    c.restore();
    ell(c, 602, 450, 58, 25, -0.15);
    O(c, 1.5);
    c.strokeStyle = 'rgba(255,255,255,.85)';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(618, 468, 12, 4, -0.6, 0.2, 2.6);
    c.stroke();
    // ---- l1 L'orée du bois: a leafy wooden arch
    {
      const x = 388,
        y = 800;
      shadow(c, x, y + 8, 34, 6);
      c.beginPath();
      c.moveTo(x - 26, y + 6);
      c.lineTo(x - 26, y - 34);
      c.quadraticCurveTo(x, y - 54, x + 26, y - 34);
      c.lineTo(x + 26, y + 6);
      c.strokeStyle = OL;
      c.lineWidth = 9.6;
      c.stroke();
      c.strokeStyle = '#8a5a2c';
      c.lineWidth = 6.4;
      c.stroke();
      const L = [];
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + (i / 8) * Math.PI;
        L.push([x + Math.cos(a) * 28, y - 36 + Math.sin(a) * 12, 6.2]);
      }
      L.push([x - 27, y - 22, 5], [x + 27, y - 20, 5]);
      blobs(c, L, '#46a040', 1.1);
      c.fillStyle = '#ff6fae';
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.arc(x - 24 + i * 12, y - 44 + (i % 2) * 7, 2.4, 0, TAU);
        c.fill();
      }
    }
    // ---- l2 giant mushrooms
    for (const [mx, my, s, col, sh] of [
      [470, 715, 1.2, '#e8453c', '#c0322c'],
      [395, 710, 0.9, '#b04dff', '#8a32d0'],
      [455, 790, 0.8, '#ff8a3d', '#d8692a'],
    ]) {
      shadow(c, mx + 2, my + 1, 16 * s, 4.5 * s);
      c.beginPath();
      c.moveTo(mx - 4.5 * s, my);
      c.quadraticCurveTo(mx - 3 * s, my - 12 * s, mx - 4 * s, my - 22 * s);
      c.lineTo(mx + 4 * s, my - 22 * s);
      c.quadraticCurveTo(mx + 3 * s, my - 12 * s, mx + 4.5 * s, my);
      c.closePath();
      c.fillStyle = '#f6ecd8';
      c.fill();
      O(c, 1.3);
      const cap = () => {
        c.beginPath();
        c.ellipse(mx, my - 22 * s, 18 * s, 13 * s, 0, Math.PI, 0);
        c.quadraticCurveTo(mx, my - 17 * s, mx - 18 * s, my - 22 * s);
        c.closePath();
      };
      cap();
      c.fillStyle = col;
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = sh;
      c.beginPath();
      c.ellipse(mx + 6 * s, my - 18 * s, 16 * s, 8 * s, 0, 0, TAU);
      c.fill();
      c.restore();
      cap();
      O(c, 1.4);
      c.fillStyle = '#fff';
      for (const [dx, dy, r] of [
        [-8, -28, 2.8],
        [3, -32, 2.4],
        [10, -25, 2.2],
        [-13, -23, 1.6],
      ]) {
        c.beginPath();
        c.arc(mx + dx * s, my + dy * s, r * s, 0, TAU);
        c.fill();
      }
    }
    // ---- l3 the plank bridge over the river
    {
      c.save();
      c.translate(415, 600);
      c.rotate(-0.55);
      shadow(c, 3, 3, 18, 30, 0.2);
      c.beginPath();
      c.rect(-14, -27, 28, 54);
      c.fillStyle = '#a8743c';
      c.fill();
      c.strokeStyle = 'rgba(70,40,10,.7)';
      c.lineWidth = 1.3;
      for (let i = -27 + 7; i < 27; i += 7) {
        c.beginPath();
        c.moveTo(-14, i);
        c.lineTo(14, i);
        c.stroke();
      }
      c.beginPath();
      c.rect(-14, -27, 28, 54);
      O(c, 1.4);
      for (const sx of [-16, 16]) {
        c.beginPath();
        c.moveTo(sx, -29);
        c.lineTo(sx, 29);
        c.strokeStyle = OL;
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = '#6a4220';
        c.lineWidth = 2.6;
        c.stroke();
        for (const py of [-29, 0, 29]) {
          c.fillStyle = '#6a4220';
          c.beginPath();
          c.arc(sx, py, 3, 0, TAU);
          c.fill();
          O(c, 1);
        }
      }
      c.restore();
    }
    // ---- l4 the goblin camp: tents and a fire pit (the fire itself is animated in mapAnim)
    for (const [tx, ty, col, sh] of [
      [440, 520, '#7a8a3e', '#5e6c2c'],
      [592, 570, '#a07a42', '#7e5e30'], // was (535,535): half in the river
      [466, 652, '#8e6440', '#6c4a2e'], // was (520,600): on the trail l4 → l5
    ]) {
      shadow(c, tx + 2, ty + 1, 22, 5);
      const T = [
        [tx - 21, ty],
        [tx, ty - 28],
        [tx + 21, ty],
      ];
      poly(c, T);
      c.fillStyle = col;
      c.fill();
      poly(c, [
        [tx, ty - 28],
        [tx + 21, ty],
        [tx + 4, ty],
      ]);
      c.fillStyle = sh;
      c.fill();
      poly(c, [
        [tx - 6, ty],
        [tx, ty - 14],
        [tx + 6, ty],
      ]);
      c.fillStyle = '#2a1a10';
      c.fill();
      poly(c, T);
      O(c, 1.4);
      c.beginPath();
      c.moveTo(tx, ty - 28);
      c.lineTo(tx, ty - 37);
      c.strokeStyle = OL;
      c.lineWidth = 2.2;
      c.stroke();
      poly(c, [
        [tx, ty - 37],
        [tx + 10, ty - 34.5],
        [tx, ty - 32],
      ]);
      c.fillStyle = '#d84a3c';
      c.fill();
      O(c, 1);
    }
    {
      // fire pit
      c.fillStyle = '#5a3a1a';
      c.save();
      c.translate(MAP2.P2.fire[0], MAP2.P2.fire[1] + 5);
      for (const a of [0.5, -0.5]) {
        c.save();
        c.rotate(a);
        c.beginPath();
        c.roundRect(-9, -2, 18, 4, 2);
        c.fill();
        O(c, 1);
        c.restore();
      }
      c.restore();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        c.fillStyle = '#8a8590';
        ell(
          c,
          MAP2.P2.fire[0] + Math.cos(a) * 11,
          MAP2.P2.fire[1] + 5 + Math.sin(a) * 5.5,
          3.2,
          2.6
        );
        c.fill();
        O(c, 0.9);
      }
    }
    // ---- l5 the Slime King's dome (its shine wobbles in mapAnim); hidden until level 5 is open (it showed through the fog)
    if (mapOpen('l5')) {
      const [x, y] = P2.slime;
      shadow(c, x + 3, y + 13, 50, 9);
      const dome = () => {
        c.beginPath();
        c.ellipse(x, y, 48, 34, 0, Math.PI, 0);
        c.quadraticCurveTo(x + 48, y + 12, x, y + 12);
        c.quadraticCurveTo(x - 48, y + 12, x - 48, y);
        c.closePath();
      };
      dome();
      c.fillStyle = '#6ad46a';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#44aa4e';
      c.beginPath();
      c.ellipse(x + 18, y + 8, 46, 22, 0, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.beginPath();
      c.ellipse(x - 22, y - 20, 10, 6, -0.5, 0, TAU);
      c.fill();
      c.restore();
      dome();
      O(c, 1.6);
      // drips
      c.fillStyle = '#6ad46a';
      for (const [dx, L] of [
        [-34, 7],
        [26, 9],
      ]) {
        c.beginPath();
        c.moveTo(x + dx - 3, y + 8);
        c.lineTo(x + dx - 3, y + 8 + L);
        c.arc(x + dx, y + 8 + L, 3, Math.PI, 0, true);
        c.lineTo(x + dx + 3, y + 8);
        c.fill();
        O(c, 1.1);
      }
      // face
      for (const s of [-1, 1]) {
        c.fillStyle = '#fff';
        ell(c, x + s * 12, y - 14, 5.5, 6.2);
        c.fill();
        O(c, 1.2);
        c.fillStyle = OL;
        c.beginPath();
        c.arc(x + s * 12 + 1, y - 13, 2.8, 0, TAU);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(x + s * 12 + 2, y - 14.5, 1, 0, TAU);
        c.fill();
      }
      c.beginPath();
      c.arc(x, y - 6, 6, 0.2, Math.PI - 0.2);
      c.strokeStyle = OL;
      c.lineWidth = 1.6;
      c.stroke();
      // crown
      const C = [
        [x - 16, y - 31],
        [x - 15, y - 47],
        [x - 7, y - 37],
        [x, y - 51],
        [x + 7, y - 37],
        [x + 15, y - 47],
        [x + 16, y - 31],
      ];
      poly(c, C);
      c.fillStyle = '#ffd34a';
      c.fill();
      poly(c, [
        [x, y - 51],
        [x + 7, y - 37],
        [x + 15, y - 47],
        [x + 16, y - 31],
        [x + 2, y - 31],
      ]);
      c.fillStyle = '#e8a828';
      c.fill();
      poly(c, C);
      O(c, 1.4);
      for (const [gx, gc] of [
        [-8, '#ff4a6a'],
        [0, '#4ac8ff'],
        [8, '#ff4a6a'],
      ]) {
        c.fillStyle = gc;
        c.beginPath();
        c.arc(x + gx, y - 35, 2.3, 0, TAU);
        c.fill();
        O(c, 0.8);
      }
    }
    // ---- l6 the icy pass: two ice crystals
    for (const s of [-1, 1]) {
      const px = s < 0 ? 748 : 772,
        py = s < 0 ? 452 : 470,
        P = [
          [px - 9, py],
          [px - 6, py - 38],
          [px + 1, py - 52],
          [px + 8, py - 40],
          [px + 9, py],
        ];
      shadow(c, px + 2, py + 1, 12, 3);
      poly(c, P);
      c.fillStyle = '#d4f0fc';
      c.fill();
      poly(c, [
        [px + 1, py - 52],
        [px + 8, py - 40],
        [px + 9, py],
        [px + 2, py],
      ]);
      c.fillStyle = '#9fd2ee';
      c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(px - 3.5, py - 8);
      c.lineTo(px - 2.5, py - 34);
      c.stroke();
      poly(c, P);
      O(c, 1.4);
    }
    // ---- l7 the ice fortress
    {
      const [x, y] = P2.fort;
      shadow(c, x + 3, y + 8, 58, 9);
      const tower = (tx, top, w) => {
        c.beginPath();
        c.rect(tx - w / 2, top, w, y + 8 - top);
        c.fillStyle = '#e4f4ff';
        c.fill();
        c.fillStyle = '#bfdcf2';
        c.fillRect(tx + w / 2 - 6, top, 6, y + 8 - top);
        c.beginPath();
        c.rect(tx - w / 2, top, w, y + 8 - top);
        O(c, 1.5);
        poly(c, [
          [tx - w / 2 - 4, top + 1],
          [tx, top - 22],
          [tx + w / 2 + 4, top + 1],
        ]);
        c.fillStyle = '#6fa8dc';
        c.fill();
        poly(c, [
          [tx, top - 22],
          [tx + w / 2 + 4, top + 1],
          [tx + 2, top + 1],
        ]);
        c.fillStyle = '#4f88c4';
        c.fill();
        poly(c, [
          [tx - w / 2 - 4, top + 1],
          [tx, top - 22],
          [tx + w / 2 + 4, top + 1],
        ]);
        O(c, 1.5);
        // little flag
        c.beginPath();
        c.moveTo(tx, top - 22);
        c.lineTo(tx, top - 30);
        c.strokeStyle = OL;
        c.lineWidth = 1.4;
        c.stroke();
        poly(c, [
          [tx, top - 30],
          [tx + 7, top - 28],
          [tx, top - 26],
        ]);
        c.fillStyle = '#7fd0ff';
        c.fill();
        O(c, 0.9);
        // window
        c.fillStyle = '#2f5a86';
        c.beginPath();
        c.moveTo(tx - 2.5, top + 14);
        c.lineTo(tx - 2.5, top + 9);
        c.arc(tx, top + 9, 2.5, Math.PI, 0);
        c.lineTo(tx + 2.5, top + 14);
        c.closePath();
        c.fill();
        O(c, 0.9);
      };
      tower(x - 36, y - 52, 18);
      tower(x + 36, y - 52, 18);
      // wall with battlements
      const wall = [
        [x - 30, y + 8],
        [x - 30, y - 30],
      ];
      for (let i = 0; i < 6; i++) {
        const bx = x - 30 + i * 10;
        wall.push([bx, y - 36], [bx + 5, y - 36], [bx + 5, y - 30], [bx + 10, y - 30]);
      }
      wall.push([x + 30, y - 36], [x + 30, y + 8]);
      poly(c, wall);
      c.fillStyle = '#d8efff';
      c.fill();
      c.strokeStyle = 'rgba(90,140,190,.35)';
      c.lineWidth = 1;
      for (let r = 0; r < 4; r++) {
        const yy = y - 22 + r * 8;
        c.beginPath();
        c.moveTo(x - 30, yy);
        c.lineTo(x + 30, yy);
        c.stroke();
      }
      poly(c, wall);
      O(c, 1.5);
      // icicles under the battlements
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 7; i++) {
        const ix = x - 26 + i * 8.6;
        poly(c, [
          [ix - 2, y - 30],
          [ix, y - 24 + (i % 2) * 2],
          [ix + 2, y - 30],
        ]);
        c.fill();
      }
      tower(x, y - 64, 22);
      // gate
      c.beginPath();
      c.moveTo(x - 9, y + 8);
      c.lineTo(x - 9, y - 4);
      c.arc(x, y - 4, 9, Math.PI, 0);
      c.lineTo(x + 9, y + 8);
      c.closePath();
      c.fillStyle = '#28486e';
      c.fill();
      c.save();
      c.clip();
      c.strokeStyle = 'rgba(180,220,255,.55)';
      c.lineWidth = 1.2;
      for (let i = -6; i <= 6; i += 4) {
        c.beginPath();
        c.moveTo(x + i, y - 14);
        c.lineTo(x + i, y + 8);
        c.stroke();
      }
      c.restore();
      O(c, 1.4);
    }
    // ---- l8 the snowy graveyard
    {
      const [gx, gy] = P2.graves;
      c.fillStyle = 'rgba(255,255,255,.75)';
      ell(c, gx, gy, 42, 13);
      c.fill();
      const G = [
        [-26, -8, 0],
        [-8, -10, 1],
        [10, -9, 0],
        [27, -6, 1],
        [-17, 6, 1],
        [2, 7, 0],
        [20, 8, 0],
      ];
      for (const [dx, dy, cr] of G) tomb(c, gx + dx, gy + dy, cr);
    }
    // ---- l9 avalanche: a big snowball and rocks (out of the trail now)
    {
      const [x, y] = P2.snowball;
      c.fillStyle = 'rgba(255,255,255,.8)';
      poly(c, [
        [x - 16, y + 14],
        [x - 52, y - 14],
        [x - 46, y - 20],
        [x - 6, y - 6],
      ]);
      c.fill();
      shadow(c, x + 3, y + 16, 18, 4);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x, y, 18, 0, TAU);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#d6e4f2';
      c.beginPath();
      c.arc(x + 8, y + 8, 18, 0, TAU);
      c.fill();
      c.restore();
      c.beginPath();
      c.arc(x, y, 18, 0, TAU);
      O(c, 1.5);
      c.strokeStyle = 'rgba(120,150,190,.6)';
      c.lineWidth = 1.3;
      c.beginPath();
      c.arc(x - 3, y - 2, 9, 3.6, 5.6);
      c.stroke();
      for (const [rx, ry, s] of [
        [x + 28, y + 14, 0.45],
        [x - 26, y + 18, 0.4],
        [x + 34, y - 4, 0.35],
      ])
        rock(c, rx, ry, s, '#7a8090', '#9aa0b0');
    }
    // ---- l10 the Great Yeti's cave (icicles inside the entrance, red eyes in the dark)
    {
      const x = 943,
        y = 186; // (was 955,196: the boss flag touched the cave mouth)
      const M = [
        [x - 74, y + 26],
        [x - 22, y - 62],
        [x + 4, y - 58],
        [x + 30, y - 46],
        [x + 78, y + 26],
      ];
      poly(c, M);
      c.fillStyle = '#7189ab';
      c.fill();
      poly(c, [
        [x + 30, y - 46],
        [x + 78, y + 26],
        [x + 22, y + 26],
        [x + 10, y - 20],
      ]);
      c.fillStyle = '#5a7194';
      c.fill();
      poly(c, [
        [x - 38, y - 36],
        [x - 22, y - 62],
        [x + 4, y - 58],
        [x + 30, y - 46],
        [x + 16, y - 34],
        [x + 4, y - 42],
        [x - 8, y - 32],
        [x - 20, y - 40],
      ]);
      c.fillStyle = '#fff';
      c.fill();
      poly(c, M, false);
      O(c, 1.7);
      c.save();
      c.beginPath();
      c.ellipse(x, y + 26, 28, 30, 0, Math.PI, 0);
      c.closePath();
      c.fillStyle = '#0a1020';
      c.fill();
      c.clip();
      c.fillStyle = '#e4f6ff';
      for (let i = -3; i <= 3; i++) {
        const L = 8 + ((i + 3) % 3) * 4;
        poly(c, [
          [x + i * 8 - 3, y - 6],
          [x + i * 8, y - 6 + L],
          [x + i * 8 + 3, y - 6],
        ]);
        c.fill();
      }
      c.fillStyle = '#ff4a4a';
      c.beginPath();
      c.arc(x - 7, y + 14, 2.2, 0, TAU);
      c.arc(x + 7, y + 14, 2.2, 0, TAU);
      c.fill();
      c.restore();
      c.beginPath();
      c.ellipse(x, y + 26, 28, 30, 0, Math.PI, 0);
      O(c, 2);
      c.fillStyle = '#fff';
      ell(c, x, y + 26, 34, 4);
      c.fill();
    }
    // ---- l12: a short wavy lava rivulet from a small vent, that the trail l11 → l12 crosses at a right angle on a
    // stone slab bridge (drawn after the trails, in mapBuildBG); it fades into a crack. Tapered, no end caps.
    {
      const [A, C, B] = LAVA12,
        N = 28,
        mid = [],
        nrm = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          t = 1 - u, // from the vent (upper right) down to the crack (lower left)
          x = (1 - t) * (1 - t) * A[0] + 2 * (1 - t) * t * C[0] + t * t * B[0],
          y = (1 - t) * (1 - t) * A[1] + 2 * (1 - t) * t * C[1] + t * t * B[1],
          dx = 2 * (1 - t) * (C[0] - A[0]) + 2 * t * (B[0] - C[0]),
          dy = 2 * (1 - t) * (C[1] - A[1]) + 2 * t * (B[1] - C[1]),
          l = Math.hypot(dx, dy) || 1,
          wob = Math.sin(u * 11) * 3;
        nrm.push([-dy / l, dx / l]);
        mid.push([x + (-dy / l) * wob, y + (dx / l) * wob]);
      }
      const band = k => {
        c.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = i / N,
            w = (7.5 * Math.pow(1 - u, 0.8) * Math.min(1, u * 6 + 0.35) + 0.3) * k;
          c.lineTo(mid[i][0] + nrm[i][0] * w, mid[i][1] + nrm[i][1] * w);
        }
        for (let i = N; i >= 0; i--) {
          const u = i / N,
            w = (7.5 * Math.pow(1 - u, 0.8) * Math.min(1, u * 6 + 0.35) + 0.3) * k;
          c.lineTo(mid[i][0] - nrm[i][0] * w, mid[i][1] - nrm[i][1] * w);
        }
        c.closePath();
      };
      // the crack it disappears into
      const E = mid[N],
        [nx, ny] = nrm[N];
      c.beginPath();
      c.moveTo(E[0], E[1]);
      c.lineTo(E[0] - 8 - ny * 2, E[1] + 5);
      c.lineTo(E[0] - 13, E[1] + 13);
      c.lineTo(E[0] - 22, E[1] + 16);
      c.strokeStyle = OL;
      c.lineWidth = 2.2;
      c.stroke();
      // glow on the ground, crust, lava, hot core
      c.fillStyle = 'rgba(255,110,30,.18)';
      band(2.4);
      c.fill();
      c.fillStyle = '#5a1a0a';
      band(1.35);
      c.fill();
      O(c, 1.3);
      c.fillStyle = '#e8501a';
      band(1);
      c.fill();
      c.fillStyle = '#ffb030';
      band(0.5);
      c.fill();
      c.fillStyle = '#fff0a0';
      band(0.18);
      c.fill();
      // the vent it comes from: a cracked rock with a glowing mouth
      const V = mid[0];
      rock(c, V[0] + 6, V[1] + 2, 0.65, '#4a3030', '#664442');
      c.fillStyle = '#ff8a2a';
      ell(c, V[0], V[1] - 1, 5, 2.6);
      c.fill();
      O(c, 1);
    }
    // ---- l13 the knights' forge (moved off the level node; its door glows in mapAnim)
    {
      const [x, y] = P2.forge;
      shadow(c, x + 3, y + 4, 44, 8);
      // chimney
      c.beginPath();
      c.rect(x + 14, y - 62, 12, 30);
      c.fillStyle = '#6a5a5e';
      c.fill();
      O(c, 1.4);
      c.fillStyle = '#4a3c40';
      c.beginPath();
      c.rect(x + 12, y - 66, 16, 5);
      c.fill();
      O(c, 1.2);
      // stone walls
      c.beginPath();
      c.rect(x - 34, y - 28, 68, 32);
      c.fillStyle = '#8a7a80';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#6e6068';
      c.fillRect(x + 18, y - 30, 18, 36);
      c.strokeStyle = 'rgba(40,24,40,.45)';
      c.lineWidth = 1;
      for (let r = 0; r < 4; r++) {
        const yy = y - 20 + r * 8;
        c.beginPath();
        c.moveTo(x - 34, yy);
        c.lineTo(x + 34, yy);
        c.stroke();
        for (let k = 0; k < 6; k++) {
          const xx = x - 34 + k * 13 + (r % 2) * 6;
          c.beginPath();
          c.moveTo(xx, yy);
          c.lineTo(xx, yy + 8);
          c.stroke();
        }
      }
      c.restore();
      c.beginPath();
      c.rect(x - 34, y - 28, 68, 32);
      O(c, 1.5);
      // roof
      const RF = [
        [x - 41, y - 26],
        [x - 26, y - 48],
        [x + 26, y - 48],
        [x + 41, y - 26],
      ];
      poly(c, RF);
      c.fillStyle = '#a8442e';
      c.fill();
      poly(c, [
        [x + 10, y - 48],
        [x + 26, y - 48],
        [x + 41, y - 26],
        [x + 22, y - 26],
      ]);
      c.fillStyle = '#86321f';
      c.fill();
      c.strokeStyle = 'rgba(50,10,0,.45)';
      c.lineWidth = 1;
      for (let i = 1; i < 3; i++) {
        c.beginPath();
        c.moveTo(x - 41 + i * 5, y - 26 - i * 7.3);
        c.lineTo(x + 41 - i * 5, y - 26 - i * 7.3);
        c.stroke();
      }
      poly(c, RF);
      O(c, 1.5);
      // the glowing door frame (the fire inside is animated in mapAnim)
      c.beginPath();
      c.moveTo(x - 12, y + 4);
      c.lineTo(x - 12, y - 10);
      c.arc(x, y - 10, 12, Math.PI, 0);
      c.lineTo(x + 12, y + 4);
      c.closePath();
      c.fillStyle = '#3a1a10';
      c.fill();
      O(c, 1.5);
      // sword sign
      c.save();
      c.translate(x - 25, y - 15);
      c.beginPath();
      c.rect(-6, -6, 12, 12);
      c.fillStyle = '#e8d29a';
      c.fill();
      O(c, 1.1);
      c.strokeStyle = '#5a6a7a';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-3.5, 3.5);
      c.lineTo(3.5, -3.5);
      c.stroke();
      c.strokeStyle = '#7a4a1a';
      c.beginPath();
      c.moveTo(-4.5, 1);
      c.lineTo(-1, 4.5);
      c.stroke();
      c.restore();
      // anvil
      const ax = x - 58,
        ay = y + 2;
      shadow(c, ax + 1, ay + 1, 11, 3);
      poly(c, [
        [ax - 5, ay],
        [ax - 3, ay - 6],
        [ax - 10, ay - 8],
        [ax - 12, ay - 12],
        [ax + 10, ay - 12],
        [ax + 9, ay - 8],
        [ax + 3, ay - 6],
        [ax + 5, ay],
      ]);
      c.fillStyle = '#5a5a6e';
      c.fill();
      O(c, 1.3);
      c.fillStyle = '#8a8aa0';
      c.fillRect(ax - 11, ay - 12, 20, 2);
    }
    // ---- l14 the crater, between the two trails (its lava bubbles in mapAnim; the lava river pours into it)
    {
      const [x, y] = P2.crater;
      shadow(c, x + 2, y + 4, 40, 9);
      c.fillStyle = '#3a2020';
      ell(c, x, y, 36, 15);
      c.fill();
      O(c, 1.6);
      c.fillStyle = '#5a3430';
      ell(c, x, y - 2.5, 30, 10.5);
      c.fill();
      c.fillStyle = '#e8501a';
      ell(c, x, y + 1, 23, 7.5);
      c.fill();
      O(c, 1.3);
      c.fillStyle = '#ffa02a';
      ell(c, x - 3, y + 1, 15, 4.4);
      c.fill();
      c.fillStyle = '#ffe07a';
      ell(c, x - 5, y + 0.5, 7, 2);
      c.fill();
    }
    // ---- the little harbour by the village: a pier and a rowing boat
    {
      c.fillStyle = '#5a3a1a';
      for (const px of [172, 186, 200, 214]) {
        c.beginPath();
        c.rect(px - 1.8, 848, 3.6, 16);
        c.fill();
        O(c, 1);
      }
      c.beginPath();
      c.rect(166, 842, 54, 8);
      c.fillStyle = '#a8743c';
      c.fill();
      c.strokeStyle = 'rgba(70,40,10,.6)';
      c.lineWidth = 1;
      for (let i = 1; i < 9; i++) {
        c.beginPath();
        c.moveTo(166 + i * 6, 842);
        c.lineTo(166 + i * 6, 850);
        c.stroke();
      }
      c.beginPath();
      c.rect(166, 842, 54, 8);
      O(c, 1.3);
      // the boat moored to the pier
      const bx = 150,
        by = 872;
      poly(c, [
        [bx - 16, by - 5],
        [bx + 16, by - 5],
        [bx + 11, by + 4],
        [bx - 11, by + 4],
      ]);
      c.fillStyle = '#c05a3a';
      c.fill();
      O(c, 1.3);
      c.fillStyle = '#f0e0c0';
      c.fillRect(bx - 14, by - 5, 28, 2.4);
      c.strokeStyle = 'rgba(240,230,200,.8)';
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(bx + 15, by - 4);
      c.quadraticCurveTo(bx + 22, by - 18, 168, 850);
      c.stroke();
    }
  };

  /* ================= the volcano: opaque outlined cone, rocky crater, lava channels, the dragon's nest ================= */
  function volcano(c) {
    const body = () => {
      c.beginPath();
      c.moveTo(1190, 481);
      c.quadraticCurveTo(1268, 452, 1296, 344);
      c.lineTo(1304, 336);
      c.lineTo(1356, 336);
      c.lineTo(1364, 344);
      c.quadraticCurveTo(1380, 458, 1416, 483); // (ends left of the dragon boss flag pole)
      c.quadraticCurveTo(1306, 496, 1190, 481);
      c.closePath();
    };
    c.fillStyle = 'rgba(34,18,18,.4)';
    ell(c, 1305, 486, 128, 16);
    c.fill();
    body();
    c.fillStyle = '#7e4a3a';
    c.fill();
    c.save();
    body();
    c.clip();
    c.fillStyle = '#44221f';
    c.beginPath();
    c.moveTo(1336, 330);
    c.quadraticCurveTo(1352, 430, 1420, 470);
    c.quadraticCurveTo(1440, 482, 1480, 486);
    c.lineTo(1480, 330);
    c.fill();
    c.fillStyle = '#a8684c';
    c.beginPath();
    c.moveTo(1302, 340);
    c.quadraticCurveTo(1284, 432, 1214, 476);
    c.lineTo(1236, 480);
    c.quadraticCurveTo(1296, 432, 1314, 340);
    c.fill();
    // rock strata
    c.strokeStyle = 'rgba(40,18,20,.45)';
    c.lineWidth = 1.6;
    for (const [y0, w0, w1] of [
      [372, 22, 18],
      [404, 34, 30],
      [438, 52, 44],
      [462, 80, 66],
    ]) {
      c.beginPath();
      c.moveTo(1330 - w0, y0);
      c.quadraticCurveTo(1310, y0 + 5, 1298, y0 + 2);
      c.moveTo(1352, y0 + 3);
      c.quadraticCurveTo(1366, y0 + 6, 1330 + w1, y0);
      c.stroke();
    }
    c.fillStyle = 'rgba(20,8,10,.35)';
    c.fillRect(1180, 470, 300, 30);
    c.restore();
    body();
    O(c, 3.4);
    // lava channels on the paths of the animated lava (mapDraw adds the moving glow on top)
    for (const P of LAVA) {
      const line = () => poly(c, P, false);
      line();
      c.strokeStyle = OL;
      c.lineWidth = 15;
      c.stroke();
      c.strokeStyle = '#7a1e08';
      c.lineWidth = 12;
      c.stroke();
      c.strokeStyle = '#d8461a';
      c.lineWidth = 8;
      c.stroke();
      c.strokeStyle = '#ff9a2a';
      c.lineWidth = 3.5;
      c.stroke();
    }
    // the right flow ends in a small pool at the foot of the cone, beside the nest
    c.fillStyle = '#2a1414';
    ell(c, 1386, 468, 12, 5);
    c.fill();
    O(c, 1.3);
    c.fillStyle = '#ff8a2a';
    ell(c, 1386, 468, 8, 2.9);
    c.fill();
    // rocky crater rim
    const rim = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU,
        k = 1 + (i % 3 === 0 ? 0.16 : i % 2 ? -0.04 : 0.06);
      rim.push([1330 + Math.cos(a) * 31 * k, 338 + Math.sin(a) * 10 * k]);
    }
    poly(c, rim);
    c.fillStyle = '#3e2222';
    c.fill();
    O(c, 2.4);
    c.strokeStyle = 'rgba(255,190,140,.75)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.ellipse(1330, 336, 29, 8.5, 0, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
    c.fillStyle = '#ff7a20';
    ell(c, 1330, 339, 21, 5.4);
    c.fill();
    O(c, 1.2);
    c.fillStyle = '#ffd060';
    ell(c, 1328, 339, 11, 2.6);
    c.fill();
    // a few boulders on the slopes
    rock(c, 1236, 470, 0.55, '#4a2c2a', '#664040');
    rock(c, 1366, 476, 0.5, '#3e2424', '#5a3836');
    rock(c, 1272, 440, 0.4, '#5a3430', '#7a4a40');
    nest2(c);
  }
  function nest2(c) {
    const [x, y] = P2.nest;
    shadow(c, x + 3, y + 8, 46, 11, 0.3);
    // woven ring of sticks
    c.lineCap = 'round';
    ell(c, x, y, 36, 14);
    c.strokeStyle = OL;
    c.lineWidth = 13;
    c.stroke();
    c.strokeStyle = '#7a4a22';
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = '#3a2210';
    ell(c, x, y - 1, 27, 8.5);
    c.fill();
    c.strokeStyle = '#a8743c';
    c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        b = a + 0.45;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * 31, y + Math.sin(a) * 11);
      c.lineTo(x + Math.cos(b) * 41, y + Math.sin(b) * 17);
      c.stroke();
    }
    for (const [dx, dy, a] of [
      [-44, -4, -0.5],
      [42, 8, 0.4],
      [-30, 14, 0.2],
    ]) {
      c.save();
      c.translate(x + dx, y + dy);
      c.rotate(a);
      c.beginPath();
      c.moveTo(-9, 0);
      c.lineTo(9, 0);
      c.strokeStyle = OL;
      c.lineWidth = 4.4;
      c.stroke();
      c.strokeStyle = '#8a5a2a';
      c.lineWidth = 2.2;
      c.stroke();
      c.restore();
    }
    // three eggs with spots
    for (const [ex, ec, sp] of [
      [-12, '#ff8a3d', '#c8561c'],
      [12, '#ffd76e', '#d8a82a'],
      [0, '#d8403a', '#8a1a1a'],
    ]) {
      const eyy = y - 6 + (ex ? 1 : -1);
      c.fillStyle = ec;
      ell(c, x + ex, eyy, 7.5, 10);
      c.fill();
      O(c, 1.4);
      c.fillStyle = sp;
      for (const [sx, sy, r] of [
        [2.5, 2, 1.6],
        [-2.5, -3, 1.2],
        [1, -6, 1],
      ]) {
        c.beginPath();
        c.arc(x + ex + sx, eyy + sy, r, 0, TAU);
        c.fill();
      }
      c.fillStyle = 'rgba(255,255,255,.5)';
      ell(c, x + ex - 2.5, eyy - 4, 1.8, 2.8, -0.3);
      c.fill();
    }
    // bones
    for (const [bx, by, a] of [
      [x - 8, y + 27, 0.25], // (the left bone was under the boss flag)
      [x + 33, y + 20, -0.5],
    ]) {
      c.save();
      c.translate(bx, by);
      c.rotate(a);
      for (const [col, w, r] of [
        [OL, 6, 4],
        ['#f0e6d0', 3.6, 2.8],
      ]) {
        c.beginPath();
        c.moveTo(-8, 0);
        c.lineTo(8, 0);
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
        c.fillStyle = col;
        for (const [dx, dy] of [
          [-9, -2],
          [-9, 2],
          [9, -2],
          [9, 2],
        ]) {
          c.beginPath();
          c.arc(dx, dy, r, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }
  }
  /* ================= little clusters in the empty meadows (south-east and west) ================= */
  function meadows(c) {
    const flowers = (x, y, n, col, R) => {
      for (let i = 0; i < n; i++) {
        const fx = x + (R() - 0.5) * 40,
          fy = y + (R() - 0.5) * 18;
        c.fillStyle = col;
        c.beginPath();
        c.arc(fx, fy, 2.3, 0, TAU);
        c.fill();
        c.fillStyle = '#ffe07a';
        c.beginPath();
        c.arc(fx, fy, 0.9, 0, TAU);
        c.fill();
      }
    };
    const R = mapRng(31);
    // south-east: a little pond with reeds, a bush clump, flowers and stones
    {
      const x = 1185,
        y = 772;
      c.fillStyle = '#d8c48a';
      ell(c, x, y, 40, 17);
      c.fill();
      c.fillStyle = '#3a7ab0';
      ell(c, x, y, 33, 12.5);
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#5296cc';
      ell(c, x - 6, y - 3, 22, 6);
      c.fill();
      c.restore();
      ell(c, x, y, 33, 12.5);
      O(c, 1.3);
      c.fillStyle = '#5aa84a';
      c.beginPath();
      c.ellipse(x + 12, y + 3, 5, 2.4, 0, 0.5, TAU);
      c.lineTo(x + 12, y + 3);
      c.closePath();
      c.fill();
      O(c, 0.9);
      for (const [dx, dy] of [
        [-34, -2],
        [-30, 5],
      ]) {
        c.strokeStyle = OL;
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x + dx, y + dy);
        c.lineTo(x + dx - 2, y + dy - 13);
        c.stroke();
        c.strokeStyle = '#6aa04a';
        c.lineWidth = 1.5;
        c.stroke();
        c.fillStyle = '#7a4a24';
        ell(c, x + dx - 2, y + dy - 13, 1.6, 3.6);
        c.fill();
      }
      bush(c, 1262, 742, 1.1);
      bush(c, 1281, 752, 0.9);
      bush(c, 1246, 755, 0.8);
      flowers(1310, 722, 7, '#ff9ad0', R);
      flowers(1118, 806, 6, '#fff07a', R);
      flowers(1410, 662, 5, '#c39bff', R);
      rock(c, 1426, 690, 0.55, '#9a9aa8', '#bdbdc9');
      rock(c, 1442, 698, 0.4, '#8a8a98', '#a8a8b6');
    }
    // west meadow (kept away from the rift that opens along the coast)
    {
      bush(c, 262, 420, 1.1);
      bush(c, 280, 432, 0.85);
      flowers(300, 400, 7, '#ff6fae', R);
      flowers(250, 470, 5, '#9fd8ff', R);
      rock(c, 330, 440, 0.5, '#9a9aa8', '#bdbdc9');
      rock(c, 230, 380, 0.45, '#8a8a98', '#a8a8b6');
      flowers(330, 250, 6, '#fff07a', R);
      bush(c, 200, 330, 0.9);
    }
  }

  /* ================= the cached map image ================= */
  mapBuildBG = function () {
    const key = [worldOpen(1), worldOpen(2), ADV.hard && hardUnlocked(), mapOpen('l5')].join();
    if (MAP.bg && MAP.bgKey === key) return;
    MAP.bgKey = key;
    const ms = clamp(
      Math.round(
        ((Math.max(screen.width, screen.height) * (window.devicePixelRatio || 1)) / MAP.W) * 10
      ) / 10,
      1.2,
      2.5
    );
    const cv = MAP.bg || (MAP.bg = document.createElement('canvas'));
    cv.width = MAP.W * ms;
    cv.height = MAP.H * ms;
    const c = cv.getContext('2d'),
      R = mapRng(7);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.scale(ms, ms);
    // sea
    const sg = c.createLinearGradient(0, 0, 0, MAP.H);
    sg.addColorStop(0, '#0f3f6e');
    sg.addColorStop(1, '#0a2a50');
    c.fillStyle = sg;
    c.fillRect(0, 0, MAP.W, MAP.H);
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
    // island outline (a wobbly blob)
    const isl = [];
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * TAU,
        rr = 1 + Math.sin(a * 5 + 1) * 0.06 + Math.sin(a * 11) * 0.03 + Math.sin(a * 3 + 2) * 0.05;
      isl.push([800 + Math.cos(a) * 740 * rr, 520 + Math.sin(a) * 440 * rr]);
    }
    MAP.isl = isl;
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
    c.save();
    path();
    c.lineWidth = 46;
    c.strokeStyle = 'rgba(120,200,230,.35)';
    c.stroke();
    c.lineWidth = 22;
    c.strokeStyle = '#e8d29a';
    c.stroke();
    c.fillStyle = '#5e9a48';
    c.fill();
    c.restore();
    c.save();
    path();
    c.clip();
    const blob = (x, y, r, col) => {
      const g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    };
    blob(420, 720, 420, 'rgba(40,110,50,1)');
    blob(760, 280, 380, 'rgba(220,238,250,1)');
    blob(760, 250, 260, 'rgba(250,252,255,1)');
    blob(1260, 470, 400, 'rgba(70,40,40,1)');
    blob(1330, 360, 240, 'rgba(50,25,25,1)');
    // forest trees (same places as before, drawn back to front so the outlines overlap properly)
    MAP.trees = [];
    for (let i = 0; i < 160; i++) {
      const a = R() * TAU,
        r = Math.sqrt(R()) * 330,
        x = 420 + Math.cos(a) * r * 1.1,
        y = 720 + Math.sin(a) * r * 0.8;
      if (
        nearNode(x, y, 55) ||
        Math.hypot(x - 250, y - 790) < 85 ||
        Math.hypot(x - 300, y - 740) < 55 ||
        Math.hypot(x - 320, y - 505) < 50
      )
        continue;
      const tr = [x, y, 12 + R() * 14, R() < 0.5 ? '#2f7a34' : '#3d8f3a'];
      if (
        nearTrail(x, y, 16) ||
        BONUS.some(B => Math.hypot(B.pos[0] - x, B.pos[1] - 12 - y) < 40) ||
        Math.hypot(x - P2.slime[0], y - P2.slime[1]) < 62 || // slime dome
        Math.hypot(x - 770, y - 715) < 34 || // picnic
        Math.hypot(x - P2.fire[0], y - P2.fire[1]) < 30 ||
        Math.hypot(x - 592, y - 570) < 30 || // tents
        Math.hypot(x - 466, y - 652) < 30 ||
        nearRiver(x, y, tr[2] * 0.6) ||
        nearRift(x, y - tr[2] * 0.7, tr[2] * 0.9 + 10) ||
        nodeZone(x, y, 2) ||
        nodeZone(x, y - tr[2] * 0.8, 2)
      )
        continue;
      MAP.trees.push(tr);
    }
    MAP.trees.sort((a, b) => a[1] - b[1]);
    for (const tr of MAP.trees) mapTree(c, tr);
    // mapRift redraws the trees on the edge of the crack on top of it: only keep the ones whose crown stays outside
    // (crowns used to hang inside the black crack and over the eye level's stars)
    MAP.trees = MAP.trees.filter(
      ([x, y, s]) =>
        !nearRift(x, y - s * 0.7, s * 0.9 + 14) && Math.hypot(x - MAPN.l16[0], y - MAPN.l16[1]) > 90
    );
    // small toadstools in the undergrowth
    for (let i = 0; i < 16; i++) {
      const x = 300 + R() * 300,
        y = 600 + R() * 250,
        col = R() < 0.5 ? '#e8453c' : '#b04dff';
      if (nearTrail(x, y, 12) || nearNode(x, y, 30)) continue;
      c.beginPath();
      c.rect(x - 1.6, y - 6, 3.2, 6);
      c.fillStyle = '#f0e6d0';
      c.fill();
      O(c, 0.9);
      c.beginPath();
      c.arc(x, y - 6, 5, Math.PI, 0);
      c.closePath();
      c.fillStyle = col;
      c.fill();
      O(c, 0.9);
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x - 1.5, y - 8, 1.1, 0, TAU);
      c.fill();
    }
    // snowy mountains and pines (peaks stay on the island, drawn from back to front)
    const onIsl = (x, y) => {
      let ins = false;
      for (let i = 0, k = isl.length - 1; i < isl.length; k = i++) {
        const [xi, yi] = isl[i],
          [xk, yk] = isl[k];
        if (yi > y !== yk > y && x < ((xk - xi) * (y - yi)) / (yk - yi) + xi) ins = !ins;
      }
      return ins;
    };
    const snowFree = (x, y, d) =>
      Math.hypot(x - P2.graves[0], (y - P2.graves[1]) * 1.4) < 50 + d ||
      Math.hypot(x - MAPEGG.snowman.x, y - MAPEGG.snowman.y) < 40 + d ||
      Math.hypot(x - P2.fort[0], y - P2.fort[1] + 20) < 50 + d ||
      Math.hypot(x - P2.snowball[0], y - P2.snowball[1]) < 30 + d ||
      BONUS.some(B => Math.hypot(B.pos[0] - x, B.pos[1] - 12 - y) < 36 + d);
    const mts = [];
    for (let i = 0; i < 30; i++) {
      const x = 560 + R() * 470,
        y = 150 + R() * 290;
      let h = 60 + R() * 90;
      while (h > 46 && !onIsl(x, y - h - 18)) h -= 8;
      const w = h * 0.9;
      if (!onIsl(x, y - h - 18) || !onIsl(x - w / 2, y) || !onIsl(x + w / 2, y)) continue;
      if (nearNode(x, y - h * 0.4, 60) || Math.hypot(x - 955, y - 190) < 85) continue;
      if (snowFree(x, y, 10)) continue;
      // no trail across the face of a mountain (it read as the path climbing over the peak)
      if (
        trails().some(
          ([px, py]) =>
            py < y - 6 && py > y - h - 6 && Math.abs(px - x) < (w / 2) * ((py - (y - h)) / h) + 8
        )
      )
        continue;
      // no peak under the graveyard or the snowman (bounding box test, not just the base point)
      const hit = ([cx, cy, rx, ry]) =>
        x + w / 2 > cx - rx && x - w / 2 < cx + rx && y > cy - ry && y - h < cy + ry;
      if (
        hit([P2.graves[0], P2.graves[1] - 6, 48, 22]) ||
        hit([MAPEGG.snowman.x, MAPEGG.snowman.y - 20, 30, 45]) ||
        hit([602, 450, 66, 30])
      )
        continue;
      mts.push([x, y, h, w]);
    }
    mts.sort((a, b) => a[1] - b[1]);
    for (const [x, y, h, w] of mts) mountain(c, x, y, h, w);
    // firs grow in a few clumps (the same random draws, folded onto clump centres) instead of an even sprinkle
    const CLUMPS = [
      [792, 418],
      [905, 438],
      [1002, 402],
      [842, 186],
      [640, 470],
    ];
    const pines = [];
    for (let i = 0; i < 50; i++) {
      const u = R(),
        v = R(),
        k = Math.min(CLUMPS.length - 1, (u * CLUMPS.length) | 0),
        a = (u * CLUMPS.length - k) * TAU,
        rr = Math.sqrt(v) * 46,
        x = CLUMPS[k][0] + Math.cos(a) * rr,
        y = CLUMPS[k][1] + Math.sin(a) * rr * 0.7;
      if (nearNode(x, y, 45) || nodeZone(x, y, 4) || nodeZone(x, y - 22, 4)) continue;
      if (snowFree(x, y, 0) || nearTrail(x, y, 14) || Math.hypot(x - 955, (y - 200) * 1.6) < 80)
        continue;
      if (Math.hypot(x - 602, (y - 450) * 2) < 74 || Math.hypot(x - 760, y - 445) < 40) continue; // frozen lake, ice pass
      pines.push([x, y]);
    }
    pines.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => pine(c, x, y, 0.92));
    // volcano: basalt boulders (off the trails, nodes, lava rivers and buildings), then the cone
    const vb = [];
    for (let i = 0; i < 40; i++) {
      const x = 1040 + R() * 460,
        y = 260 + R() * 460,
        dark = R() < 0.5;
      if (
        nearNode(x, y, 42) ||
        nearTrail(x, y, 20) ||
        nearLava(x, y, 18) ||
        (x > 1195 && x < 1465 && y > 330 && y < 490) || // under the cone
        Math.hypot(x - P2.crater[0], y - P2.crater[1]) < 66 ||
        Math.hypot(x - P2.forge[0], y - P2.forge[1] + 18) < 70 ||
        Math.hypot(x - MAPEGG.duck.x, y - MAPEGG.duck.y) < 50 ||
        Math.hypot(x - 1150, y - 375) < 50 ||
        Math.hypot(x - P2.nest[0], y - P2.nest[1]) < 64 ||
        nodeZone(x, y, 4) ||
        BONUS.some(B => Math.hypot(B.pos[0] - x, B.pos[1] - 12 - y) < 44)
      )
        continue;
      vb.push([x, y, dark]);
    }
    vb.sort((a, b) => a[1] - b[1]).forEach(([x, y, d]) =>
      rock(c, x, y, 0.85, d ? '#3a2628' : '#4a3030', d ? '#56383a' : '#664442')
    );
    volcano(c);
    // the well (secret: the frog) in the forest
    {
      const W0 = MAPEGG.frog,
        x = W0.x,
        y = W0.y;
      shadow(c, x + 3, y + 6, 30, 7);
      // wall: a short stone cylinder
      c.beginPath();
      c.moveTo(x - 24, y - 8);
      c.lineTo(x - 24, y + 4);
      c.ellipse(x, y + 4, 24, 8, 0, Math.PI, 0, true);
      c.lineTo(x + 24, y - 8);
      c.closePath();
      c.fillStyle = '#9c98a8';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#7e7a8c';
      c.fillRect(x + 10, y - 12, 16, 26);
      c.strokeStyle = 'rgba(40,30,60,.5)';
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(x, y - 2, 24, 8, 0, 0, Math.PI);
      c.stroke();
      for (const [dx, dy] of [
        [-16, 0],
        [0, 3],
        [16, 0],
        [-8, 9],
        [8, 9],
      ]) {
        c.beginPath();
        c.moveTo(x + dx, y + dy - 4);
        c.lineTo(x + dx, y + dy + 2);
        c.stroke();
      }
      c.restore();
      c.beginPath();
      c.moveTo(x - 24, y - 8);
      c.lineTo(x - 24, y + 4);
      c.ellipse(x, y + 4, 24, 8, 0, Math.PI, 0, true);
      c.lineTo(x + 24, y - 8);
      O(c, 1.5);
      c.fillStyle = '#b8b4c4';
      ell(c, x, y - 8, 24, 8);
      c.fill();
      O(c, 1.5);
      c.fillStyle = '#1e3450';
      ell(c, x, y - 8, 17, 5);
      c.fill();
      c.fillStyle = 'rgba(120,190,255,.5)';
      ell(c, x - 4, y - 9, 6, 1.6);
      c.fill();
      // posts, crank and roof
      for (const s of [-1, 1]) {
        c.beginPath();
        c.rect(x + s * 21 - 2.5, y - 44, 5, 38);
        c.fillStyle = '#7a4a24';
        c.fill();
        O(c, 1.3);
      }
      c.strokeStyle = OL;
      c.lineWidth = 3.6;
      c.beginPath();
      c.moveTo(x - 19, y - 34);
      c.lineTo(x + 26, y - 34);
      c.stroke();
      c.strokeStyle = '#a8743c';
      c.lineWidth = 1.8;
      c.stroke();
      c.strokeStyle = '#e8d8b0';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x, y - 34);
      c.lineTo(x, y - 22);
      c.stroke();
      c.beginPath();
      c.rect(x - 4, y - 22, 8, 7);
      c.fillStyle = '#8a5a2c';
      c.fill();
      O(c, 1.1);
      const RF = [
        [x - 31, y - 40],
        [x, y - 58],
        [x + 31, y - 40],
        [x + 27, y - 37],
        [x, y - 52],
        [x - 27, y - 37],
      ];
      poly(c, RF);
      c.fillStyle = '#c0503e';
      c.fill();
      poly(c, [
        [x, y - 58],
        [x + 31, y - 40],
        [x + 27, y - 37],
        [x, y - 52],
      ]);
      c.fillStyle = '#9a3a2c';
      c.fill();
      poly(c, RF);
      O(c, 1.4);
    }
    mapLandmarks(c, R);
    meadows(c);
    c.restore();
    // trails between the nodes
    for (let i = 1; i < MAPORD.length; i++) {
      const a = MAPORD[i - 1],
        b = MAPORD[i];
      if (a === 'l16') continue;
      const S = mapSeg(a, b);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(S.A[0], S.A[1]);
      c.quadraticCurveTo(S.C[0], S.C[1], S.B[0], S.B[1]);
      c.strokeStyle = 'rgba(26,16,48,.35)';
      c.lineWidth = 14;
      c.stroke();
      c.strokeStyle = 'rgba(90,56,26,.9)';
      c.lineWidth = 11;
      c.stroke();
      c.strokeStyle = '#ecd8a0';
      c.lineWidth = 5;
      c.setLineDash([2, 12]);
      c.stroke();
      c.setLineDash([]);
    }
    // the stone slab bridge of level 12, flat, laid along the trail where it crosses the lava rivulet
    {
      const [mx, my] = LAVA12[1];
      c.save();
      c.translate(mx, my);
      c.rotate(Math.atan2(115, 110));
      c.fillStyle = 'rgba(0,0,0,.3)';
      c.beginPath();
      c.roundRect(-18, -8, 38, 20, 5);
      c.fill();
      for (const [x0, w] of [
        [-19, 12],
        [-6.5, 12.5],
        [6.5, 12.5],
      ]) {
        c.beginPath();
        c.roundRect(x0, -9, w, 18, 3);
        c.fillStyle = '#9a8c84';
        c.fill();
        O(c, 1.3);
        c.fillStyle = '#b8aca4';
        c.beginPath();
        c.roundRect(x0 + 1.5, -7.5, w - 3, 4, 2);
        c.fill();
      }
      c.restore();
    }
    // hard mode: everything turns blood red
    if (ADV.hard && hardUnlocked()) {
      c.fillStyle = 'rgba(120,0,0,.28)';
      c.fillRect(0, 0, MAP.W, MAP.H);
    }
    // compass rose, in the open sea on the left (the corners hold the Grimoire, overview and Mode buttons)
    {
      c.save();
      c.translate(P2.compass[0], P2.compass[1]);
      c.fillStyle = 'rgba(255,240,200,.16)';
      c.beginPath();
      c.arc(0, 0, 44, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(255,240,200,.5)';
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(0, 0, 33, 0, TAU);
      c.stroke();
      for (let i = 0; i < 8; i++) {
        const L = i % 2 ? 26 : 44,
          w = i % 2 ? 5 : 8;
        c.save();
        c.rotate((i * Math.PI) / 4);
        poly(c, [
          [0, -L],
          [w, 0],
          [-w, 0],
        ]);
        c.fillStyle = i % 2 ? '#c8a860' : '#fff0c8';
        c.fill();
        poly(c, [
          [0, -L],
          [w, 0],
          [0, 0],
        ]);
        c.fillStyle = i % 2 ? '#a88640' : '#e0c890';
        c.fill();
        poly(c, [
          [0, -L],
          [w, 0],
          [-w, 0],
        ]);
        c.strokeStyle = 'rgba(40,24,10,.9)';
        c.lineWidth = 1.4;
        c.stroke();
        c.restore();
      }
      c.fillStyle = '#d84a3c';
      c.beginPath();
      c.arc(0, 0, 4, 0, TAU);
      c.fill();
      c.stroke();
      c.font = '900 17px serif';
      c.textAlign = 'center';
      c.textBaseline = 'alphabetic';
      c.lineWidth = 3;
      c.strokeStyle = 'rgba(20,12,4,.8)';
      c.strokeText('N', 0, -49);
      c.fillStyle = '#fff0c8';
      c.fillText('N', 0, -49);
      c.restore();
    }
  };
})();
