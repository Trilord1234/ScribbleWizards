/* Scribble Wizards — art-creatures.js
   5.0.0 art: monsters, player minions and plants, redrawn (drawEnemy0 wrapper, drawMinion, drawPlant). */
/* ---------- art: creatures ---------- */
/* Monsters, minions and plants, redrawn for 5.0.0. Bosses are not here (art-bosses.js), nor the yetis
   (art-yetis.js). drawEnemy0 is wrapped: it draws the kinds listed in MINE with their own hand-picked colours
   (no CSS tint) and passes every other kind to the game's drawing. drawMinionArt (the creatures, used by drawMinion of
   dark-army.js) and drawPlant are defined here.
   Style: dark outline #241c33, flat cute colours, soft light-top-left shading, big eyes with a highlight. */
let drawMinion, drawMinionArt, drawPlant;
(function () {
  'use strict';
  const OL = '#241c33';
  const T2 = Math.PI * 2;

  /* ---------------- small helpers (always use the CURRENT global ctx: tints swap it) ---------------- */
  function ink(w, c) {
    ctx.lineWidth = w || 2.5;
    ctx.strokeStyle = c || OL;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function fillInk(f, w, c) {
    ctx.fillStyle = f;
    ctx.fill();
    ink(w, c);
  }
  function circ(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, T2);
  }
  function ell(x, y, rx, ry, a) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, a || 0, 0, T2);
  }
  // radial shading: light top-left, dark bottom-right
  function shade(x, y, r, light, dark) {
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.08, x, y, r * 1.1);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    return g;
  }
  function vgrad(y0, y1, a, b) {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function shine(x, y, rx, ry, a, al) {
    ctx.fillStyle = `rgba(255,255,255,${al == null ? 0.55 : al})`;
    ell(x, y, rx, ry, a || -0.5);
    ctx.fill();
  }
  // a big cartoon eye: white (or col), outlined, pupil looking (lx,ly), highlight
  function eye(x, y, r, lx, ly, o) {
    o = o || {};
    circ(x, y, r);
    ctx.fillStyle = o.white || '#fff';
    ctx.fill();
    if (o.ol !== false) ink(o.olw || Math.max(1.2, r * 0.28), o.olc);
    const pr = r * (o.pup || 0.55);
    ctx.fillStyle = o.pupil || '#1a1426';
    circ(x + (lx || 0) * (r - pr) * 0.8, y + (ly || 0) * (r - pr) * 0.8, pr);
    ctx.fill();
    if (o.hl !== false) {
      ctx.fillStyle = '#fff';
      circ(
        x + (lx || 0) * (r - pr) * 0.8 - pr * 0.35,
        y + (ly || 0) * (r - pr) * 0.8 - pr * 0.4,
        Math.max(0.8, pr * 0.38)
      );
      ctx.fill();
    }
  }
  function glow(x, y, r, rgb, a) {
    // 5.0.1 perf: the disc is painted once at full strength and blitted with globalAlpha = a (the same pixels)
    const op = ctx.globalCompositeOperation,
      ga = ctx.globalAlpha;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = ga * Math.max(0, Math.min(1, a));
    ctx.translate(x, y);
    sprPart(
      'glow' + rgb + '|' + r,
      -r,
      -r,
      r,
      r,
      () => {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, `rgba(${rgb},1)`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        circ(0, 0, r);
        ctx.fill();
      },
      true
    );
    ctx.translate(-x, -y);
    ctx.globalAlpha = ga;
    ctx.globalCompositeOperation = op;
  }
  function star(x, y, r, a) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.3 : r,
        an = (i / 8) * T2 + (a || 0);
      ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr);
    }
    ctx.closePath();
  }
  const hash = n => {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  /* ================================================================== */
  /*                              GOBLINS                               */
  /* local space: feet at y=0, the goblin faces -x (front = left)        */
  /* ================================================================== */
  const GSKIN = { c: '#8cc04a', d: '#5e9330', l: '#c4e67e', in: '#6f9e3a' };
  const PINK = { c: '#ffb0d4', d: '#e07aa8', l: '#ffe0ee', in: '#f08cbc' };
  function gobLegs(walk, col, foot) {
    const wq = Math.round(walk * 16);
    sprPart('gL' + col + foot + wq, -23, -22, 18, 4, () => gobLegs0(wq / 16, col, foot));
  }
  function gobLegs0(walk, col, foot) {
    for (const s of [1, -1]) {
      const sw = s * walk * 4;
      ctx.beginPath();
      ctx.moveTo(s * 6 - 3.5, -18);
      ctx.lineTo(s * 6 - 3.5 + sw, -4);
      ctx.lineTo(s * 6 + 3.5 + sw, -4);
      ctx.lineTo(s * 6 + 3.5, -18);
      ctx.closePath();
      fillInk(col, 2.2);
      // little shoe pointing forward
      ctx.beginPath();
      ctx.ellipse(s * 6 + sw - 2.5, -2.8, 6.5, 3.6, 0, 0, T2);
      fillInk(foot, 2.2);
    }
  }
  // pear-shaped tunic body
  function gobBody(top, bot, wTop, wBot, fill) {
    ctx.beginPath();
    ctx.moveTo(-wTop, top + 4);
    ctx.quadraticCurveTo(-wTop, top, -wTop + 6, top);
    ctx.lineTo(wTop - 6, top);
    ctx.quadraticCurveTo(wTop, top, wTop, top + 4);
    ctx.quadraticCurveTo(wBot + 3, (top + bot) / 2 + 4, wBot, bot - 2);
    ctx.quadraticCurveTo(wBot, bot, wBot - 4, bot);
    ctx.lineTo(-wBot + 4, bot);
    ctx.quadraticCurveTo(-wBot, bot, -wBot, bot - 2);
    ctx.quadraticCurveTo(-wBot - 3, (top + bot) / 2 + 4, -wTop, top + 4);
    ctx.closePath();
    fillInk(fill, 2.5);
  }
  // one long floppy pointed ear; s = -1 front, +1 back
  function gobEar(hx, hy, s, S, droop) {
    ctx.beginPath();
    ctx.moveTo(hx + s * 10, hy - 6);
    ctx.quadraticCurveTo(hx + s * 22, hy - 12 + droop, hx + s * 33, hy - 9 + droop * 1.6);
    ctx.quadraticCurveTo(hx + s * 22, hy + 1 + droop * 0.5, hx + s * 11, hy + 3);
    ctx.closePath();
    fillInk(S.c, 2.3);
    ctx.beginPath();
    ctx.moveTo(hx + s * 13, hy - 4);
    ctx.quadraticCurveTo(hx + s * 22, hy - 7 + droop, hx + s * 28, hy - 7 + droop * 1.4);
    ctx.quadraticCurveTo(hx + s * 21, hy - 1 + droop * 0.5, hx + s * 13, hy);
    ctx.closePath();
    ctx.fillStyle = S.in;
    ctx.fill();
  }
  // head with ears; face options: {brow, eyeCol, poss, teeth, mouth}
  function gobHead(hx, hy, r, S, o) {
    o = o || {};
    const droop = o.droop == null ? 4 : o.droop;
    gobEar(hx, hy, 1, S, droop);
    gobEar(hx, hy, -1, S, droop);
    circ(hx, hy, r);
    ctx.fillStyle = shade(hx, hy, r, S.l, S.c);
    ctx.fill();
    // soft lower shade
    ctx.save();
    ctx.clip();
    ctx.fillStyle = S.d;
    ctx.globalAlpha *= 0.45;
    ell(hx + 3, hy + r * 0.95, r * 1.1, r * 0.55);
    ctx.fill();
    ctx.restore();
    circ(hx, hy, r);
    ink(2.5);
    shine(hx - r * 0.45, hy - r * 0.55, r * 0.3, r * 0.17, -0.6, 0.5);
    if (o.noFace) return;
    const ec = o.poss ? '#9dff6a' : o.eyeCol || '#ffe14d',
      ey = hy - 1,
      er = r * 0.3;
    eye(hx - r * 0.42 - 1, ey, er, -0.7, 0.1, { white: ec, olw: 1.6 });
    eye(hx + r * 0.36 - 1, ey, er, -0.7, 0.1, { white: ec, olw: 1.6 });
    if (o.brow !== false) {
      ctx.beginPath();
      ctx.moveTo(hx - r * 0.85, ey - er - 3.5);
      ctx.lineTo(hx - r * 0.1, ey - er + 0.5);
      ctx.moveTo(hx + r * 0.75, ey - er - 3.5);
      ctx.lineTo(hx + r * 0.05, ey - er + 0.5);
      ink(3.2, '#2a3a10');
    }
    // nose bump
    ctx.beginPath();
    ctx.arc(hx - r * 0.1 - 1, hy + r * 0.28, r * 0.17, 0, T2);
    ctx.fillStyle = S.d;
    ctx.fill();
    // mouth + 2 square buck teeth
    const my = hy + r * 0.55;
    ctx.beginPath();
    if (o.smile) ctx.arc(hx - 1, my - 2, r * 0.35, 0.3, Math.PI - 0.3);
    else {
      ctx.moveTo(hx - r * 0.45, my);
      ctx.quadraticCurveTo(hx - 1, my - 2.5, hx + r * 0.4, my);
    }
    ink(1.8);
    if (o.teeth !== false) {
      ctx.fillStyle = '#fff';
      for (const tx of [-r * 0.25 - 1, r * 0.02]) {
        ctx.beginPath();
        ctx.rect(hx + tx, my - 1.2, r * 0.2, r * 0.25);
        ctx.fill();
        ink(1.1);
      }
    }
  }
  function fist(x, y, r, S) {
    circ(x, y, r);
    fillInk(shade(x, y, r, S.l, S.c), 2);
  }
  // a short arm from shoulder (sx,sy) to hand (hx,hy)
  function arm(sx, sy, hx, hy, w, col) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(hx, hy);
    ctx.lineCap = 'round';
    ctx.lineWidth = w + 4.5;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = col;
    ctx.stroke();
  }

  function drawGoblin(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 10),
      ch = e.charmed,
      S = ch ? PINK : GSKIN,
      tun = ch ? '#d27aa8' : '#7a4a2a',
      bob = still ? 0 : Math.abs(walk) * 1.2;
    ctx.scale(-dir, 1);
    // back arm
    const ck = ch ? 'c' : '';
    ctx.translate(0, bob);
    sprPart('gBA' + ck, 2, -46, 24, -16, () => {
      arm(10, -38, 15, -26, 6, tun);
      fist(15, -25, 4.2, S);
    });
    ctx.translate(0, -bob);
    gobLegs(walk, '#4a3020', '#3a2418');
    ctx.translate(0, -bob);
    sprPart('gBo' + ck, -24, -50, 24, -10, () => {
      gobBody(-44, -15, 12, 16, vgrad(-44, -15, ch ? '#e89ac0' : '#8f5a34', tun));
      // belt
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(-15.5, -25, 31, 4.5);
      ctx.fillStyle = '#ffcc33';
      ctx.beginPath();
      ctx.rect(-4, -26, 7, 6.5);
      ctx.fill();
      ink(1.4);
      // tunic hem notches
      ctx.beginPath();
      ctx.moveTo(-10, -15);
      ctx.lineTo(-7, -19);
      ctx.lineTo(-4, -15);
      ctx.moveTo(5, -15);
      ctx.lineTo(8, -19);
      ctx.lineTo(11, -15);
      ink(1.5);
    });
    // club (behind the head so both ears stay visible)
    ctx.save();
    ctx.translate(-14, -34);
    ctx.rotate(-0.6 + (e.swing || 0) * 1.6);
    sprPart('gCl', -14, -46, 14, 6, () => {
      ctx.beginPath();
      ctx.moveTo(-2.5, 2);
      ctx.lineTo(-3.5, -18);
      ctx.quadraticCurveTo(-10, -26, -6, -35);
      ctx.quadraticCurveTo(0, -42, 6, -35);
      ctx.quadraticCurveTo(10, -26, 3.5, -18);
      ctx.lineTo(2.5, 2);
      ctx.closePath();
      fillInk(shade(0, -26, 14, '#b07a48', '#7a4a24'), 2.4);
      ctx.fillStyle = '#5e3a1a';
      circ(-2, -30, 1.8);
      ctx.fill();
      circ(3, -24, 1.4);
      ctx.fill();
    });
    ctx.restore();
    sprPart('gHd' + ck + (e.poss > 0 ? 'p' : ''), -40, -80, 40, -26, () => {
      gobHead(0, -56, 15, S, { brow: !ch, poss: e.poss > 0, smile: ch });
      arm(-6, -39, -14, -34, 6, tun);
      fist(-14, -34, 4.6, S);
    });
  }

  /* ---- elite fire aura (drawn under the 1.18 scale by the wrapper) ---- */
  function eliteAura(e) {
    const ac = {
      burn: ['255,120,40', '#ff7a2a', '#ffd23f'],
      freeze: ['120,210,255', '#7fd4ff', '#eaffff'],
      stun: ['255,230,90', '#ffe14d', '#fffbe0'],
    }[e.elite];
    if (!ac) return;
    const t = G.time;
    glow(0, -e.h / 2, e.w * 1.15, ac[0], 0.45);
    // flame licks at the feet (or frost / sparks for the other elites)
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (e.w / n) * 1.25,
        h = 12 + 9 * (0.5 + 0.5 * Math.sin(t * 9 + i * 1.9)) + (i % 2 ? 4 : 0);
      ctx.beginPath();
      ctx.moveTo(x - 5.5, 2);
      ctx.quadraticCurveTo(x - 5, -h * 0.5, x + Math.sin(t * 7 + i) * 2, -h);
      ctx.quadraticCurveTo(x + 5, -h * 0.5, x + 5.5, 2);
      ctx.closePath();
      ctx.fillStyle = ac[1];
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 2.5, 2);
      ctx.quadraticCurveTo(x - 2, -h * 0.25, x, -h * 0.55);
      ctx.quadraticCurveTo(x + 2, -h * 0.25, x + 2.5, 2);
      ctx.fillStyle = ac[2];
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  // crown sitting on the head (elites of my kinds), between the ears
  const CROWN_Y = {
    goblin: -70,
    archer: -77,
    shieldgob: -80,
    shaman: -98,
  };
  function eliteCrown(e, dir) {
    const y = CROWN_Y[e.kind];
    if (y == null) return false;
    ctx.save();
    ctx.translate(dir * 1, y);
    ctx.rotate(-dir * 0.12);
    ctx.beginPath();
    ctx.moveTo(-10, 5);
    ctx.lineTo(-12, -7);
    ctx.lineTo(-5, -1);
    ctx.lineTo(0, -10);
    ctx.lineTo(5, -1);
    ctx.lineTo(12, -7);
    ctx.lineTo(10, 5);
    ctx.closePath();
    fillInk(vgrad(-10, 5, '#ffe98a', '#e0a020'), 2);
    ctx.fillStyle = { burn: '#ff5a1a', freeze: '#3ab0ff', stun: '#ffe14d' }[e.elite] || '#ff5a1a';
    circ(0, 0.5, 2.6);
    ctx.fill();
    ink(1.2);
    ctx.restore();
    return true;
  }

  function drawArcher(e, dir, still) {
    const walk = still || e.aiming ? 0 : Math.sin(e.t * 9),
      ch = e.charmed,
      S = ch ? PINK : GSKIN,
      tun = ch ? '#d27aa8' : '#4f7a2e',
      hood = ch ? '#b0608a' : '#3b5e22',
      bob = still ? 0 : Math.abs(walk) * 1.2;
    ctx.scale(-dir, 1);
    // quiver on the back
    ctx.save();
    ctx.translate(12, -44 - bob);
    ctx.rotate(0.35);
    sprPart('aQ', -12, -30, 14, 26, () => {
      for (const [ax, c] of [
        [-3, '#e8453c'],
        [1, '#ffd23f'],
        [5, '#e8453c'],
      ]) {
        ctx.beginPath();
        ctx.moveTo(ax, -6);
        ctx.lineTo(ax, -20);
        ink(1.6, '#5a3a1a');
        ctx.beginPath();
        ctx.moveTo(ax - 3, -24);
        ctx.lineTo(ax, -18);
        ctx.lineTo(ax + 3, -24);
        ctx.lineTo(ax, -21);
        ctx.closePath();
        fillInk(c, 1.2);
      }
      ctx.beginPath();
      ctx.rect(-6, -8, 14, 30);
      fillInk(vgrad(-8, 22, '#a8703a', '#6a4220'), 2.2);
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(-6, -4, 14, 3);
    });
    ctx.restore();
    gobLegs(walk, '#3e2a1a', '#2e1e12');
    const ck = (ch ? 'c' : '') + (e.poss > 0 ? 'p' : '');
    ctx.translate(0, -bob);
    sprPart('aBo' + ck, -40, -82, 36, -10, () => {
      gobBody(-46, -15, 12, 15, vgrad(-46, -15, ch ? '#e89ac0' : '#5e8f38', tun));
      // strap of the quiver + belt
      ctx.beginPath();
      ctx.moveTo(-9, -44);
      ctx.lineTo(10, -22);
      ink(3.5, '#5a3a1a');
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(-14.5, -24, 29, 4);
      // hood (back part)
      ctx.beginPath();
      ctx.moveTo(-15, -50);
      ctx.quadraticCurveTo(-18, -74, 2, -77);
      ctx.quadraticCurveTo(14, -77, 19, -66);
      ctx.lineTo(24, -60);
      ctx.lineTo(16, -55);
      ctx.quadraticCurveTo(14, -46, 6, -44);
      ctx.closePath();
      fillInk(shade(0, -62, 20, ch ? '#e8a0c8' : '#5a8a32', hood), 2.5);
      gobHead(-1, -57, 13, S, { brow: !ch, poss: e.poss > 0, droop: 7, smile: ch });
      // hood rim over the forehead
      ctx.beginPath();
      ctx.moveTo(-16, -59);
      ctx.quadraticCurveTo(-14, -75, 1, -74);
      ctx.quadraticCurveTo(14, -73, 16, -60);
      ctx.quadraticCurveTo(10, -68, 0, -68);
      ctx.quadraticCurveTo(-10, -68, -16, -59);
      ctx.closePath();
      fillInk(shade(0, -70, 14, ch ? '#e8a0c8' : '#6a9a3e', hood), 2.2);
    });
    // bow held in the front hand
    const pull = e.aiming ? 6 + (e.swing || 0) * -6 : 0;
    ctx.save();
    ctx.translate(-10, -38);
    const a0 = Math.PI / 2 + 0.35,
      a1 = Math.PI * 1.5 - 0.35,
      R = 20;
    const tx = Math.cos(a0) * R,
      ty = Math.sin(a0) * R;
    // string
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(pull, 0);
    ctx.lineTo(tx, -ty);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = '#f4f0e0';
    ctx.stroke();
    // arrow nocked
    ctx.beginPath();
    ctx.moveTo(pull + 2, 0);
    ctx.lineTo(-26, 0);
    ink(1.8, '#6a4220');
    ctx.beginPath();
    ctx.moveTo(-30, 0);
    ctx.lineTo(-24, -3.2);
    ctx.lineTo(-24, 3.2);
    ctx.closePath();
    fillInk('#d8dde8', 1.2);
    ctx.beginPath();
    ctx.moveTo(pull + 1, 0);
    ctx.lineTo(pull + 5, -3);
    ctx.moveTo(pull + 1, 0);
    ctx.lineTo(pull + 5, 3);
    ink(1.6, '#e8453c');
    sprPart('aBw', -26, -26, 4, 26, () => {
      // bow limb
      ctx.beginPath();
      ctx.arc(0, 0, R, a0, a1);
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = OL;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#a0682e';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, R, Math.PI - 0.25, Math.PI + 0.25);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = '#5a3a1a';
      ctx.stroke();
    });
    ctx.restore();
    // arms: back hand pulls the string, front hand grips the bow
    arm(8, -40, pull - 10 + 2, -38, 5.5, tun);
    fist(pull - 8, -38, 4, S);
    sprPart('aFA' + ck, -38, -50, 0, -30, () => {
      arm(-6, -42, -28, -38, 5.5, tun);
      fist(-29, -38, 4.4, S);
    });
  }

  function drawShieldgob(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 9),
      ch = e.charmed,
      S = ch ? PINK : { c: '#9fb44a', d: '#6e8a2a', l: '#d2e28a', in: '#7e9a36' },
      tun = ch ? '#d27aa8' : '#6b4a2a',
      bob = still ? 0 : Math.abs(walk) * 1.2;
    ctx.scale(-dir, 1);
    const ck = ch ? 'c' : '';
    ctx.translate(0, bob);
    sprPart('sBA' + ck, 2, -48, 26, -18, () => {
      arm(11, -40, 16, -28, 6.5, tun);
      fist(16, -27, 4.4, S);
    });
    ctx.translate(0, -bob);
    gobLegs(walk, '#4a3020', '#3a2418');
    ctx.translate(0, -bob);
    sprPart('sBo' + ck + (e.poss > 0 ? 'p' : ''), -40, -86, 40, -10, () => {
      gobBody(-48, -15, 13, 17, vgrad(-48, -15, ch ? '#e89ac0' : '#80603a', tun));
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(-16.5, -26, 33, 4.5);
      gobHead(0, -58, 15, S, { brow: !ch, poss: e.poss > 0, smile: ch });
      // round leather helmet sitting on the head
      ctx.beginPath();
      ctx.moveTo(-17, -61);
      ctx.quadraticCurveTo(-17, -80, 0, -80);
      ctx.quadraticCurveTo(17, -80, 17, -61);
      ctx.quadraticCurveTo(0, -66, -17, -61);
      ctx.closePath();
      fillInk(shade(0, -72, 16, '#9a6a40', '#6a4428'), 2.4);
      ctx.beginPath();
      ctx.moveTo(-18.5, -61);
      ctx.quadraticCurveTo(0, -67, 18.5, -61);
      ink(4, OL);
      ctx.beginPath();
      ctx.moveTo(-18, -61);
      ctx.quadraticCurveTo(0, -67, 18, -61);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#c9a23a';
      ctx.stroke();
      ctx.fillStyle = '#c9a23a';
      for (const [x, y] of [
        [-9, -72],
        [0, -75],
        [9, -72],
      ]) {
        circ(x, y, 1.6);
        ctx.fill();
      }
    });
    if (e.block > 0) {
      ctx.save();
      ctx.translate(-24, -38 - (e.swing || 0) * 6);
      sprPart('sSh' + e.block, -24, -38, 24, 38, () => {
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.quadraticCurveTo(20, -28, 16, 4);
        ctx.quadraticCurveTo(10, 26, 0, 32);
        ctx.quadraticCurveTo(-10, 26, -16, 4);
        ctx.quadraticCurveTo(-20, -28, 0, -32);
        ctx.closePath();
        const g = ctx.createLinearGradient(-14, -30, 14, 30);
        g.addColorStop(0, '#eef1f8');
        g.addColorStop(1, '#a3abbe');
        fillInk(g, 3);
        // rim
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.quadraticCurveTo(15, -24, 12, 3);
        ctx.quadraticCurveTo(7, 21, 0, 26);
        ctx.quadraticCurveTo(-7, 21, -12, 3);
        ctx.quadraticCurveTo(-15, -24, 0, -27);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(90,100,130,.6)';
        ctx.stroke();
        shine(-7, -17, 3.5, 7, 0.25, 0.6);
        // red emblem (round with a cross)
        circ(0, -3, 8.5);
        fillInk('#d23a3a', 2);
        circ(0, -3, 4.2);
        ctx.fillStyle = '#ff6a5a';
        ctx.fill();
        shine(-3, -6.5, 2.2, 1.3, -0.5, 0.8);
        // the 3 pips = hits it can still block
        for (let i = 0; i < e.block; i++) {
          circ(-8 + i * 8, 17, 3);
          fillInk('#fff', 1.4);
        }
      });
      ctx.restore();
      // hand gripping the rim
      ctx.save();
      ctx.translate(0, -(e.swing || 0) * 6);
      sprPart('sFi' + ck, -20, -46, -2, -30, () => fist(-11, -38, 4.6, S));
      ctx.restore();
    } else {
      sprPart('sFA' + ck, -26, -50, 2, -22, () => {
        arm(-6, -42, -16, -32, 6.5, tun);
        fist(-16, -31, 4.6, S);
      });
    }
  }

  function drawShaman(e, dir, still) {
    const walk = still ? 0 : Math.sin(e.t * 6),
      sw = e.swing || 0,
      gl = e.glow || 0,
      ch = e.charmed,
      S = ch ? PINK : { c: '#8fc45a', d: '#5e9330', l: '#c8ea92', in: '#6f9e3a' },
      robe = ch ? '#d27aa8' : '#6a4a2a';
    ctx.scale(-dir, 1);
    const ck = ch ? 'c' : '';
    sprPart('shBA' + ck, 2, -52, 24, -20, () => {
      arm(10, -44, 15, -30, 5.5, robe);
      fist(15, -29, 4, S);
    });
    // legs + feet
    for (const s of [-1, 1]) {
      const sx = s * 8 + (s < 0 ? walk : -walk) * 4;
      ctx.translate(sx, 0);
      sprPart('shL', -10, -25, 7, 2, () => {
        ctx.beginPath();
        ctx.rect(-4, -22, 8, 18);
        fillInk('#5a8a3a', 2.2);
        ell(-2, -3, 6.5, 3.6);
        fillInk('#3a2418', 2.2);
      });
      ctx.translate(-sx, 0);
    }
    sprPart('shRo' + ck, -26, -60, 26, -8, () => {
      // robe
      ctx.beginPath();
      ctx.moveTo(-13, -54);
      ctx.lineTo(13, -54);
      ctx.quadraticCurveTo(19, -36, 20, -19);
      ctx.lineTo(-20, -19);
      ctx.quadraticCurveTo(-19, -36, -13, -54);
      ctx.closePath();
      fillInk(vgrad(-54, -19, ch ? '#e89ac0' : '#86603a', robe), 2.5);
      // fringe at the bottom
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const x = -18 + i * 7;
        ctx.moveTo(x, -19);
        ctx.lineTo(x + 3.5, -14);
        ctx.lineTo(x + 7, -19);
      }
      ctx.fillStyle = ch ? '#c06a98' : '#5a3a1e';
      ctx.fill();
      ink(1.6);
      // bead belt
      ctx.fillStyle = '#4a2a14';
      ctx.fillRect(-17, -30, 34, 3.5);
      const bc = ['#e8453c', '#ffd23f', '#3aa8e8', '#ffd23f', '#e8453c'];
      for (let i = 0; i < 5; i++) {
        circ(-12 + i * 6, -24, 2.6);
        fillInk(bc[i], 1.1);
      }
    });
    // feathers (outlined) behind the headdress
    for (const [x, c, a] of [
      [-9, '#e8453c', -0.28],
      [0, '#ffd23f', 0],
      [9, '#3aa8e8', 0.28],
    ]) {
      ctx.save();
      ctx.translate(x, -78);
      ctx.rotate(a + Math.sin(G.time * 3 + x) * 0.05);
      sprPart('shFe' + c, -8, -24, 8, 6, () => {
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(-5, -9, 0, -20);
        ctx.quadraticCurveTo(5, -9, 0, 2);
        ctx.closePath();
        fillInk(c, 1.8);
        ctx.beginPath();
        ctx.moveTo(0, 1);
        ctx.lineTo(0, -16);
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(36,28,51,.5)';
        ctx.stroke();
      });
      ctx.restore();
    }
    sprPart('shHd' + ck + (e.poss > 0 ? 'p' : ''), -40, -96, 40, -40, () => {
      gobHead(0, -62, 15, S, {
        brow: false,
        poss: e.poss > 0,
        eyeCol: '#fff36b',
        smile: ch,
        teeth: !ch,
      });
      // bone headdress (skull-cap with horns)
      ctx.beginPath();
      ctx.moveTo(-15, -68);
      ctx.quadraticCurveTo(-14, -83, 0, -83);
      ctx.quadraticCurveTo(14, -83, 15, -68);
      ctx.quadraticCurveTo(0, -73, -15, -68);
      ctx.closePath();
      fillInk(shade(0, -78, 14, '#fffaf0', '#d8ccb0'), 2.2);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 12, -76);
        ctx.quadraticCurveTo(s * 22, -80, s * 21, -90);
        ctx.quadraticCurveTo(s * 18, -82, s * 9, -80);
        ctx.closePath();
        fillInk('#f0e6d0', 1.8);
      }
      ctx.fillStyle = '#2a2340';
      ell(-5, -76, 2, 2.6);
      ctx.fill();
      ell(5, -76, 2, 2.6);
      ctx.fill();
    });
    // staff with a glowing green skull, gripped by the front hand
    ctx.save();
    ctx.translate(-20, -40);
    ctx.rotate(-0.15 - sw * 0.5);
    sprPart('shSt', -6, -42, 6, 46, () => {
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.lineTo(0, -38);
      ctx.lineWidth = 7.5;
      ctx.strokeStyle = OL;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#7a5230';
      ctx.stroke();
      ctx.fillStyle = '#c9a23a';
      ctx.fillRect(-3, -36, 6, 3);
    });
    const pul = 0.5 + gl * 0.5 + 0.15 * Math.sin(G.time * 6);
    glow(0, -47, 17 + gl * 9, '140,255,120', Math.min(1, pul));
    sprPart('shSk', -12, -59, 12, -36, () => {
      // skull
      ctx.beginPath();
      ctx.arc(0, -48, 8, Math.PI * 0.85, Math.PI * 0.15);
      ctx.lineTo(4.5, -40);
      ctx.lineTo(-4.5, -40);
      ctx.closePath();
      fillInk(shade(0, -48, 8, '#ffffff', '#dfe8d0'), 1.8);
      ctx.fillStyle = '#2a8a2a';
      ell(-3, -48, 2.2, 2.6);
      ctx.fill();
      ell(3, -48, 2.2, 2.6);
      ctx.fill();
      ctx.fillStyle = '#b8ffb0';
      circ(-3, -48, 0.9);
      ctx.fill();
      circ(3, -48, 0.9);
      ctx.fill();
    });
    ctx.restore();
    // front hand on the staff
    sprPart('shFA' + ck, -26, -56, 0, -28, () => {
      arm(-6, -48, -18, -36, 5.5, robe);
      fist(-18, -36, 4.4, S);
    });
  }

  /* ================================================================== */
  /*                                BATS                                */
  /* ================================================================== */
  const BATPAL = {
    bat: {
      body: '#7656d0',
      bodyD: '#4e3496',
      belly: '#a58cf0',
      wing: '#5b3fa6',
      mem: '#3e2878',
      edge: null,
      eye: '#ffd23f',
      pup: '#241c33',
      ol: OL,
      ear: '#f0a0c8',
    },
    frostBat: {
      body: '#a6dcff',
      bodyD: '#5fb0e8',
      belly: '#e6f6ff',
      wing: '#7cc4f0',
      mem: '#4f9ad6',
      edge: '#ffffff',
      eye: '#ffffff',
      pup: '#1e5a9c',
      ol: '#1e3a5c',
      ear: '#d8f0ff',
    },
    emberBat: {
      body: '#4a322c',
      bodyD: '#2a1c18',
      belly: '#6a463a',
      wing: '#3a2622',
      mem: '#231512',
      edge: '#ff7a2a',
      eye: '#ffd23f',
      pup: '#3a0a06',
      ol: '#1a0e0a',
      ear: '#ff9a4a',
    },
    charm: {
      body: '#ffa8d8',
      bodyD: '#e070a8',
      belly: '#ffd8ec',
      wing: '#f088c0',
      mem: '#c85a98',
      edge: null,
      eye: '#fff',
      pup: '#241c33',
      ol: OL,
      ear: '#ffe0ee',
    },
  };
  // generic bat in local space centred on its body; f = flap (-1..1), look = pupil direction (x)
  function batShape(P, f, look, o) {
    o = o || {};
    const lw = o.lw || 2.4;
    // wings
    for (const s of [-1, 1]) {
      const tipY = -14 - f * 13,
        midY = -6 - f * 6;
      ctx.beginPath();
      ctx.moveTo(s * 9, -5);
      ctx.quadraticCurveTo(s * 20, midY - 8, s * 34, tipY);
      // scalloped trailing edge, 3 points
      ctx.quadraticCurveTo(s * 31, tipY + 9, s * 33, tipY + 15);
      ctx.quadraticCurveTo(s * 26, midY + 8, s * 24, midY + 12);
      ctx.quadraticCurveTo(s * 19, midY + 7, s * 16, midY + 13);
      ctx.quadraticCurveTo(s * 12, 4, s * 8, 6);
      ctx.closePath();
      ctx.fillStyle = P.wing;
      ctx.fill();
      ink(lw, P.ol);
      // darker inner membrane
      ctx.beginPath();
      ctx.moveTo(s * 11, -2);
      ctx.quadraticCurveTo(s * 20, midY - 3, s * 29, tipY + 6);
      ctx.quadraticCurveTo(s * 28, tipY + 11, s * 29, tipY + 13);
      ctx.quadraticCurveTo(s * 23, midY + 7, s * 22, midY + 9);
      ctx.quadraticCurveTo(s * 18, midY + 5, s * 16, midY + 9);
      ctx.quadraticCurveTo(s * 12, 2, s * 11, -2);
      ctx.closePath();
      ctx.fillStyle = P.mem;
      ctx.fill();
      // finger bones
      ctx.beginPath();
      ctx.moveTo(s * 10, -3);
      ctx.lineTo(s * 33, tipY + 14);
      ctx.moveTo(s * 10, -3);
      ctx.lineTo(s * 23, midY + 11);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = P.ol;
      ctx.globalAlpha *= 0.6;
      ctx.stroke();
      ctx.globalAlpha /= 0.6;
      if (P.edge) {
        ctx.beginPath();
        ctx.moveTo(s * 9, -5);
        ctx.quadraticCurveTo(s * 20, midY - 8, s * 34, tipY);
        ctx.quadraticCurveTo(s * 31, tipY + 9, s * 33, tipY + 15);
        ctx.quadraticCurveTo(s * 26, midY + 8, s * 24, midY + 12);
        ctx.quadraticCurveTo(s * 19, midY + 7, s * 16, midY + 13);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = P.edge;
        ctx.stroke();
      }
    }
    sprPart('batB' + P.body + P.ol + look + (o.eyeCol || '') + lw, -18, -24, 18, 18, () =>
      batBody(P, look, o, lw)
    );
  }
  function batBody(P, look, o, lw) {
    // ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 3, -11);
      ctx.lineTo(s * 9, -21);
      ctx.lineTo(s * 11, -8);
      ctx.closePath();
      fillInk(P.body, lw, P.ol);
      ctx.beginPath();
      ctx.moveTo(s * 6, -11);
      ctx.lineTo(s * 8.6, -17);
      ctx.lineTo(s * 9.6, -10);
      ctx.closePath();
      ctx.fillStyle = P.ear;
      ctx.fill();
    }
    // fluffy round body
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * T2,
        r = 13 + (i % 2 ? 1.2 : 0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.95);
    }
    ctx.closePath();
    ctx.fillStyle = shade(0, 0, 13, P.body, P.bodyD);
    ctx.fill();
    ink(lw, P.ol);
    ell(0, 5, 7.5, 6);
    ctx.fillStyle = P.belly;
    ctx.globalAlpha *= 0.7;
    ctx.fill();
    ctx.globalAlpha /= 0.7;
    // tuft
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.quadraticCurveTo(0, -18, 1, -12.5);
    ctx.quadraticCurveTo(3, -16, 4, -12);
    fillInk(P.body, 1.6, P.ol);
    // eyes
    const er = 4.6;
    eye(-5, -3, er, look, 0.2, { white: o.eyeCol || P.eye, pupil: P.pup, olc: P.ol, olw: 1.5 });
    eye(5, -3, er, look, 0.2, { white: o.eyeCol || P.eye, pupil: P.pup, olc: P.ol, olw: 1.5 });
    // mouth + 2 fangs
    ctx.beginPath();
    ctx.moveTo(-3.5, 5);
    ctx.quadraticCurveTo(0, 7.5, 3.5, 5);
    ink(1.3, P.ol);
    ctx.fillStyle = '#fff';
    for (const fx of [-2.4, 1.2]) {
      ctx.beginPath();
      ctx.moveTo(fx, 5.6);
      ctx.lineTo(fx + 0.6, 8.6);
      ctx.lineTo(fx + 1.4, 5.8);
      ctx.closePath();
      ctx.fill();
    }
  }
  function drawBat(e, dir, still) {
    const f = still ? 0 : Math.sin(e.t * 18),
      P = e.charmed ? BATPAL.charm : BATPAL[e.kind] || BATPAL.bat;
    ctx.translate(0, -15 + f * 1.5);
    if (e.kind === 'emberBat') glow(0, 0, 30, '255,110,30', 0.3);
    if (e.kind === 'frostBat') glow(0, 0, 28, '170,225,255', 0.22);
    batShape(P, f, dir * 0.5, { eyeCol: e.poss > 0 ? '#9dff6a' : null });
    const t = G.time;
    if (e.kind === 'frostBat') {
      // 2 little snowflake sparkles
      for (let i = 0; i < 2; i++) {
        const a = t * 1.6 + i * Math.PI;
        const x = Math.cos(a) * 24,
          y = -14 + Math.sin(a * 1.3) * 6;
        star(x, y, 3.6 + Math.sin(t * 5 + i) * 0.8, t);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      // frost on the head
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ell(-3, -9, 4, 1.8, -0.3);
      ctx.fill();
    } else if (e.kind === 'emberBat') {
      // small glowing sparks floating free around the wings
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.7 + i / 4) % 1,
          sd = i % 2 ? 1 : -1,
          x = sd * (22 + (i > 1 ? 10 : 0)) + Math.sin(t * 3 + i * 2) * 3,
          y = -6 - k * 26;
        const al = Math.sin(k * Math.PI);
        glow(x, y, 5, '255,150,40', 0.6 * al);
        ctx.globalAlpha = al;
        circ(x, y, 1.6);
        ctx.fillStyle = '#ffe08a';
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      // one simple glowing V on the belly
      ctx.beginPath();
      ctx.moveTo(-3, 3);
      ctx.lineTo(0, 7);
      ctx.lineTo(3, 3);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ff9a3a';
      ctx.stroke();
    }
  }

  /* ================================================================== */
  /*                                GOLEM                               */
  /* ================================================================== */
  const GST = { c: '#8d93a8', d: '#5e6378', l: '#b9bfd0', dd: '#4a4e60' };
  // irregular boulder path (rounded polygon) — pts in local coords
  function boulder(pts) {
    const n = pts.length;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      const mx = (p[0] + q[0]) / 2,
        my = (p[1] + q[1]) / 2;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.quadraticCurveTo(p[0], p[1], mx, my);
    }
    const p = pts[0],
      q = pts[1];
    ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
    ctx.closePath();
  }
  function stone(pts, cx, cy, r, ch, lw) {
    boulder(pts);
    ctx.fillStyle = ch ? shade(cx, cy, r, '#ffd0ea', '#d080b0') : shade(cx, cy, r, GST.l, GST.d);
    ctx.fill();
    ink(lw || 3);
  }
  const TORSO = [
    [-44, -126],
    [-8, -132],
    [30, -128],
    [48, -112],
    [46, -58],
    [36, -38],
    [-34, -38],
    [-47, -60],
    [-50, -108],
  ];
  // cracks inside the body: list ordered by when they appear (from the core outwards)
  const GCR = [
    [
      [-6, -92],
      [-16, -100],
      [-14, -110],
      [-26, -118],
    ],
    [
      [8, -78],
      [18, -70],
      [16, -58],
      [28, -50],
    ],
    [
      [-10, -80],
      [-22, -72],
      [-30, -76],
      [-40, -66],
    ],
    [
      [6, -94],
      [14, -106],
      [26, -108],
      [30, -120],
    ],
    [
      [-2, -74],
      [-4, -60],
      [-14, -52],
      [-12, -42],
    ],
    [
      [10, -88],
      [24, -90],
      [34, -84],
      [44, -88],
    ],
    [
      [-12, -90],
      [-28, -92],
      [-38, -100],
    ],
  ];
  function golemArm(side, ang, ch, st) {
    ctx.save();
    ctx.translate(side * 50, -116);
    ctx.rotate(ang);
    sprPart('goArm' + (ch ? 'c' : ''), -24, -10, 24, 76, () => {
      // upper arm + fist
      stone(
        [
          [-11, -4],
          [10, -6],
          [13, 22],
          [9, 40],
          [-9, 40],
          [-13, 20],
        ],
        0,
        16,
        18,
        ch,
        3
      );
      stone(
        [
          [-16, 34],
          [4, 30],
          [18, 40],
          [19, 60],
          [8, 72],
          [-12, 72],
          [-20, 58],
        ],
        0,
        52,
        20,
        ch,
        3
      );
      ctx.beginPath();
      ctx.moveTo(-10, 56);
      ctx.lineTo(10, 54);
      ctx.moveTo(-9, 64);
      ctx.lineTo(8, 63);
      ink(1.6, 'rgba(36,28,51,.55)');
    });
    ctx.restore();
  }
  function drawGolem(e, dir, still) {
    const sway = still ? 0 : Math.sin(e.t * 3) * 3,
      st = e.stage || 0,
      ch = e.charmed,
      t = G.time,
      dmg = e.max ? 1 - e.hp / e.max : 0,
      ck = ch ? 'c' : '';
    ctx.scale(-dir, 1);
    // pebbles on the ground once damaged
    if (st >= 1) {
      ctx.fillStyle = GST.d;
      for (const [x, r] of st >= 2
        ? [
            [-40, 4],
            [-30, 3],
            [44, 4.5],
            [52, 3],
            [-56, 3.5],
          ]
        : [
            [-42, 4],
            [-32, 3],
            [-52, 2.5],
          ]) {
        ell(x, -r * 0.6, r, r * 0.75);
        ctx.fillStyle = GST.c;
        ctx.fill();
        ink(1.6);
      }
    }
    // stubby legs
    for (const s of [-1, 1]) {
      const step =
        Math.round((still ? 0 : Math.sin(e.t * 3 + (s > 0 ? Math.PI : 0)) * 1.5) * 8) / 8;
      sprPart('goL' + s + ck + step, s * 23 - 21, -50, s * 23 + 21, 4, () =>
        stone(
          [
            [s * 23 - 16, -46],
            [s * 23 + 15, -46],
            [s * 23 + 17, -6 + step],
            [s * 23 + 12, 0],
            [s * 23 - 13, 0],
            [s * 23 - 17, -8 + step],
          ],
          s * 23,
          -24,
          22,
          ch,
          3
        )
      );
    }
    ctx.translate(sway, 0);
    // back arm (lost at stage 2)
    if (st < 2) golemArm(1, -0.12, ch, st);
    else {
      ctx.beginPath();
      ctx.moveTo(30, -127);
      ctx.lineTo(50, -122);
      ctx.lineTo(55, -112);
      ctx.lineTo(51, -106);
      ctx.lineTo(54, -99);
      ctx.lineTo(44, -96);
      ctx.closePath();
      ctx.fillStyle = ch ? '#e090c0' : GST.d;
      ctx.fill();
      ink(2.6);
    }
    // torso
    const body = TORSO;
    sprPart('goT' + ck, -54, -136, 52, -34, () => {
      stone(body, -8, -96, 62, ch, 3.5);
      // facets (darker stones) + highlight
      ctx.save();
      boulder(body);
      ctx.clip();
      ctx.fillStyle = ch ? 'rgba(160,60,110,.35)' : 'rgba(74,78,96,.45)';
      boulder([
        [10, -60],
        [40, -66],
        [52, -44],
        [30, -30],
        [6, -36],
      ]);
      ctx.fill();
      boulder([
        [-52, -96],
        [-30, -92],
        [-34, -70],
        [-52, -70],
      ]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      boulder([
        [-36, -124],
        [-6, -128],
        [-14, -112],
        [-36, -110],
      ]);
      ctx.fill();
      // facet lines
      ctx.beginPath();
      ctx.moveTo(-50, -94);
      ctx.lineTo(-28, -90);
      ctx.lineTo(-24, -64);
      ctx.moveTo(8, -38);
      ctx.lineTo(12, -60);
      ctx.lineTo(44, -66);
      ctx.moveTo(-10, -130);
      ctx.lineTo(-12, -112);
      ctx.lineTo(-38, -108);
      ink(1.8, 'rgba(36,28,51,.5)');
      ctx.restore();
    });
    // cracks (stage + hp)
    const nC = Math.min(GCR.length, Math.max([0, 2, 4, 7][st] || 0, Math.ceil(dmg * 6 - 0.6)));
    ctx.save();
    if (nC > 0) {
      boulder(body);
      ctx.clip();
      const ga = 0.35 + st * 0.15 + 0.15 * Math.sin(t * 6);
      for (let i = 0; i < nC; i++) {
        const c = GCR[i];
        ctx.beginPath();
        c.forEach(([x, y], j) => (j ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.lineWidth = 6;
        ctx.strokeStyle = `rgba(98,240,221,${ga * 0.5})`;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#2a2340';
        ctx.stroke();
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = `rgba(150,255,240,${Math.min(1, ga + 0.2)})`;
        ctx.stroke();
      }
    }
    ctx.restore();
    sprPart('goM' + ck + (st >= 2 ? '2' : ''), -50, -138, 38, -118, () => {
      // moss on the shoulders
      ctx.fillStyle = ch ? '#ff9ad0' : '#6bb04a';
      for (const [x, y, rx] of [
        [-34, -127, 13],
        [-14, -131, 7],
        [26, -128, 9],
      ]) {
        if (st >= 2 && x > 20) continue;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, 4.5, 0.05, Math.PI, 0);
        ctx.quadraticCurveTo(x + rx * 0.5, y + 5, x, y + 2);
        ctx.quadraticCurveTo(x - rx * 0.5, y + 6, x - rx, y);
        ctx.fill();
        ink(1.8);
      }
    });
    // glowing rune core (weak point)
    const pul =
      st >= 3
        ? (Math.sin(t * 23) > -0.3 ? 1 : 0.35) * (0.7 + 0.3 * Math.sin(t * 9))
        : 0.6 + 0.4 * Math.sin(t * 5);
    const cc = ch ? '255,154,208' : '98,240,221';
    glow(0, -84, 26 + st * 4, cc, 0.35 + pul * 0.35 + st * 0.08);
    circ(0, -84, 11.5);
    ctx.fillStyle = '#2a2340';
    ctx.fill();
    circ(0, -84, 9);
    ctx.fillStyle = ch
      ? '#ffd0ea'
      : `rgba(${Math.round(98 + 120 * pul)},${240},${Math.round(221 + 20 * pul)},1)`;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(4.5, -84);
    ctx.lineTo(0, -78);
    ctx.lineTo(-4.5, -84);
    ctx.closePath();
    ctx.moveTo(0, -90);
    ctx.lineTo(0, -78);
    ink(1.6, ch ? '#a04078' : '#1e6a70');
    circ(0, -84, 11.5);
    ink(2.6);
    // front arm (lost at stage 1)
    if (st < 1) golemArm(-1, 0.12 + (e.swing || 0) * 0.5, ch, st);
    else {
      // broken stump with a jagged edge
      ctx.beginPath();
      ctx.moveTo(-40, -126);
      ctx.lineTo(-58, -122);
      ctx.lineTo(-62, -110);
      ctx.lineTo(-57, -104);
      ctx.lineTo(-60, -98);
      ctx.lineTo(-52, -95);
      ctx.lineTo(-46, -100);
      ctx.closePath();
      ctx.fillStyle = ch ? '#e090c0' : GST.c;
      ctx.fill();
      ink(2.6);
      ctx.beginPath();
      ctx.moveTo(-58, -112);
      ctx.lineTo(-53, -108);
      ctx.lineTo(-56, -102);
      ink(1.4, 'rgba(36,28,51,.6)');
    }
    // head, sunk into the shoulders
    ctx.save();
    ctx.translate(0, -134);
    if (st >= 3) ctx.rotate(0.12);
    const HEAD = [
      [-22, -24],
      [0, -28],
      [22, -24],
      [26, -6],
      [20, 6],
      [-20, 6],
      [-26, -6],
    ];
    const head = () => {
      if (st >= 3) {
        // split: the right part slides off and falls
        // split in two: the right half has slid down onto the shoulder
        const wob = Math.sin(t * 7) * 0.04;
        ctx.save();
        ctx.translate(30, 4);
        ctx.rotate(0.8 + wob);
        glow(4, -10, 16, ch ? '255,154,208' : '98,240,221', 0.6);
        stone(
          [
            [2, -28],
            [22, -24],
            [26, -6],
            [20, 6],
            [3, 6],
            [7, -10],
            [1, -18],
          ],
          14,
          -10,
          18,
          ch,
          3
        );
        // glowing break face
        ctx.beginPath();
        ctx.moveTo(2, -27);
        ctx.lineTo(1, -18);
        ctx.lineTo(7, -10);
        ctx.lineTo(3, 5);
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(98,240,221,.45)';
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#b8fff4';
        ctx.stroke();
        glow(10, -7, 8, ch ? '255,154,208' : '98,240,221', 0.5);
        ctx.fillStyle = ch ? '#ff9ad0' : '#62f0dd';
        ctx.beginPath();
        ctx.ellipse(12, -7, 4, 2.6, 0, 0, T2);
        ctx.fill();
        ctx.restore();
        stone(
          [
            [-22, -24],
            [-2, -28],
            [1, -18],
            [-4, -10],
            [0, -2],
            [-3, 6],
            [-20, 6],
            [-26, -6],
          ],
          -12,
          -10,
          20,
          ch,
          3
        );
        // glowing break line
        ctx.beginPath();
        ctx.moveTo(-2, -27);
        ctx.lineTo(1, -18);
        ctx.lineTo(-4, -10);
        ctx.lineTo(0, -2);
        ctx.lineTo(-3, 6);
        ctx.lineWidth = 2;
        ctx.strokeStyle = `rgba(150,255,240,${0.5 + 0.3 * Math.sin(t * 9)})`;
        ctx.stroke();
      } else if (st >= 2) {
        stone(
          [
            [-22, -24],
            [0, -28],
            [14, -26],
            [18, -16],
            [26, -12],
            [20, 6],
            [-20, 6],
            [-26, -6],
          ],
          0,
          -10,
          26,
          ch,
          3
        );
      } else stone(HEAD, 0, -10, 26, ch, 3);
      // brow ridge
      ctx.beginPath();
      ctx.moveTo(-19, -15);
      ctx.quadraticCurveTo(-8, -20, -1, -14);
      ctx.moveTo(st >= 3 ? 30 : 19, -15);
      ink(0.1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.moveTo(-19, -14);
      ctx.lineTo(-3, -12);
      if (st < 3) {
        ctx.moveTo(19, -14);
        ctx.lineTo(3, -12);
      }
      ink(3.2);
      // glowing eyes
      const ec = ch ? '#ff9ad0' : '#62f0dd';
      glow(-10, -7, 9, ch ? '255,154,208' : '98,240,221', 0.5);
      ctx.fillStyle = ec;
      ctx.beginPath();
      ctx.ellipse(-10, -7, 4.5, 3, 0, 0, T2);
      ctx.fill();
      if (st < 3) {
        glow(10, -7, 9, ch ? '255,154,208' : '98,240,221', 0.5);
        ctx.beginPath();
        ctx.ellipse(10, -7, 4.5, 3, 0, 0, T2);
        ctx.fill();
      }
      // mouth slit
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.lineTo(st >= 3 ? 0 : 6, 1);
      ink(2);
    };
    if (st < 3) sprPart('goH' + ck + (st >= 2 ? '2' : ''), -30, -32, 30, 10, head);
    else head();
    ctx.restore();
    // stage 3: small rocks falling around
    if (st >= 3) {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.9 + i * 0.27) % 1,
          x = [-62, 60, -70, 68][i] + Math.sin(i * 3) * 4,
          y = -120 + k * 110;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(k * 6 + i);
        boulder([
          [-7, -5],
          [5, -7],
          [7, 3],
          [-5, 6],
        ]);
        ctx.fillStyle = '#8d93a8';
        ctx.fill();
        ink(2);
        ctx.fillStyle = 'rgba(255,255,255,.3)';
        ell(-2, -2.5, 2.4, 1.4, -0.4);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  /* ================================================================== */
  /*                                 IMP                                */
  /* ================================================================== */
  function drawImp(e, dir, still) {
    const hop = still ? 0 : Math.abs(Math.sin(e.t * 11)) * 8,
      flap = still ? 0 : Math.sin(e.t * 18),
      ch = e.charmed,
      red = ch ? '#ff8ac0' : '#e0452c',
      redL = ch ? '#ffd0ea' : '#ff8a5a',
      redD = ch ? '#d0609a' : '#a8281a',
      wing = ch ? '#e070a8' : '#a8321e',
      ck = ch ? 'c' : '';
    ctx.translate(0, -hop);
    ctx.scale(-dir, 1);
    glow(0, -28, 34, '255,140,40', 0.22);
    // bat wings
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(s * 10, -34);
      ctx.scale(s, 1);
      ctx.rotate(-0.3 - flap * 0.25);
      sprPart('iW' + ck, -4, -24, 34, 14, () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(12, -16, 28, -20);
        ctx.quadraticCurveTo(26, -10, 31, -4);
        ctx.quadraticCurveTo(24, -2, 25, 6);
        ctx.quadraticCurveTo(18, 3, 16, 11);
        ctx.quadraticCurveTo(8, 6, 0, 10);
        ctx.closePath();
        fillInk(wing, 2.2);
        ctx.beginPath();
        ctx.moveTo(2, 2);
        ctx.lineTo(27, -17);
        ctx.moveTo(2, 3);
        ctx.lineTo(28, -3);
        ctx.moveTo(2, 5);
        ctx.lineTo(17, 8);
        ink(1.2, 'rgba(36,28,51,.5)');
      });
      ctx.restore();
    }
    // tail with an arrow tip
    const tw = Math.sin(e.t * 8) * 6;
    ctx.beginPath();
    ctx.moveTo(10, -14);
    ctx.quadraticCurveTo(32, -6 + tw, 26, -30);
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = OL;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = redD;
    ctx.stroke();
    ctx.save();
    ctx.translate(26, -30);
    ctx.rotate(-0.4);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 2);
    ctx.lineTo(0, 0);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    fillInk(redD, 1.8);
    ctx.restore();
    sprPart('iB' + ck + (e.poss > 0 ? 'p' : ''), -22, -68, 22, 2, () => {
      // feet
      for (const s of [-1, 1]) {
        ell(s * 7, -3.5, 5.5, 3.5);
        fillInk(redD, 2);
      }
      // round body
      ell(0, -26, 17, 22);
      fillInk(shade(0, -26, 22, redL, red), 2.6);
      ell(0, -17, 9.5, 9.5);
      ctx.fillStyle = ch ? '#ffe0ee' : '#ffb04a';
      ctx.fill();
      // horns
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 13, -41);
        ctx.quadraticCurveTo(s * 22, -54, s * 14, -63);
        ctx.quadraticCurveTo(s * 13, -52, s * 5, -46);
        ctx.closePath();
        fillInk(ch ? '#fff' : '#3a1a1a', 2);
      }
      // eyes
      const ec = e.poss > 0 ? '#9dff6a' : '#ffe14d';
      eye(-6, -32, 5.4, -0.6, 0.1, { white: ec, pupil: '#3a0a06', olw: 1.6 });
      eye(7, -32, 5.4, -0.6, 0.1, { white: ec, pupil: '#3a0a06', olw: 1.6 });
      // cheeky brows
      if (!ch) {
        ctx.beginPath();
        ctx.moveTo(-12, -40);
        ctx.lineTo(-3, -38);
        ctx.moveTo(13, -40);
        ctx.lineTo(4, -39);
        ink(2.2);
      }
      // cheeky grin with 2 fangs
      ctx.beginPath();
      ctx.moveTo(-8, -23);
      ctx.quadraticCurveTo(0, -14, 8, -24);
      ctx.quadraticCurveTo(0, -20, -8, -23);
      ctx.closePath();
      fillInk('#3a0a06', 1.6);
      ctx.fillStyle = '#fff';
      for (const fx of [-5, 3]) {
        ctx.beginPath();
        ctx.moveTo(fx, -22.4);
        ctx.lineTo(fx + 1.2, -18.8);
        ctx.lineTo(fx + 2.6, -22.2);
        ctx.closePath();
        ctx.fill();
      }
    });
    // golden trident in the front hand
    ctx.save();
    ctx.translate(-16, -26);
    ctx.rotate(-0.2 - (e.swing || 0) * 1.2);
    sprPart('iT', -14, -58, 14, 18, () => {
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -32);
      ctx.lineWidth = 6;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#8a5a2a';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-8, -46);
      ctx.lineTo(-8, -34);
      ctx.quadraticCurveTo(-8, -30, -4, -30);
      ctx.lineTo(4, -30);
      ctx.quadraticCurveTo(8, -30, 8, -34);
      ctx.lineTo(8, -46);
      ctx.moveTo(0, -50);
      ctx.lineTo(0, -30);
      ctx.lineWidth = 6;
      ctx.strokeStyle = OL;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffcc33';
      ctx.stroke();
      for (const x of [-8, 0, 8]) {
        ctx.beginPath();
        const y = x ? -46 : -50;
        ctx.moveTo(x - 3, y + 1);
        ctx.lineTo(x, y - 5);
        ctx.lineTo(x + 3, y + 1);
        ctx.closePath();
        fillInk('#ffcc33', 1.6);
      }
    });
    ctx.restore();
    sprPart('iF' + ck, -24, -34, -8, -18, () =>
      fist(-16, -26, 4.4, ch ? PINK : { c: red, l: redL })
    );
    if (!still && Math.random() < 0.3)
      part('fire', e.x + rnd(-10, 10), e.y - 50 - hop, rnd(-10, 10), -60, 0.4, 7, 'orange');
  }

  /* ================================================================== */
  /*                          SPECTER  /  SOUL                          */
  /* ================================================================== */
  const SPP = {
    specter: {
      b0: '#f2f9ff',
      b1: '#bcdcf8',
      ol: '#3d5f8f',
      hole: '#13183a',
      eye: '#6ff3ff',
      eyeRgb: '111,243,255',
      glowRgb: '150,210,255',
      chain: '#9ab4d4',
      lamp: '#4a5470',
      flame: '#7af0ff',
      flameRgb: '120,240,255',
    },
    soul: {
      b0: '#fffbe6',
      b1: '#ffe592',
      ol: '#b08420',
      hole: '#fff0b8',
      eye: '#8a5a10',
      eyeRgb: '255,220,120',
      glowRgb: '255,220,120',
      chain: '#e8b840',
      lamp: '#b08420',
      flame: '#fff3b0',
      flameRgb: '255,210,90',
    },
    charm: {
      b0: '#fff0f8',
      b1: '#ffc0e0',
      ol: '#b0507e',
      hole: '#5a1a3a',
      eye: '#ffd0ea',
      eyeRgb: '255,180,220',
      glowRgb: '255,170,215',
      chain: '#e8a0c8',
      lamp: '#8a3a64',
      flame: '#ffd0ea',
      flameRgb: '255,180,220',
    },
  };
  function drawSpecter(e, dir, still) {
    const soul = e.kind === 'soul',
      P = e.charmed ? SPP.charm : soul ? SPP.soul : SPP.specter,
      f = Math.sin(e.t * 4) * 5,
      t = e.t;
    ctx.translate(0, -18 + f);
    glow(0, -16, 54, P.glowRgb, soul ? 0.5 : 0.38);
    // chain hanging from the back arm
    const cx0 = 20 * dir;
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(cx0 + Math.sin(t * 3 + i * 0.6) * i * 0.6, -2 + i * 5.5);
      ctx.rotate(i % 2 ? 0.9 : -0.2);
      sprPart('spLk' + P.ol + P.chain, -6, -5, 6, 5, () => {
        ell(0, 0, 3.4, 2.2);
        ink(3.6, P.ol);
        ell(0, 0, 3.4, 2.2);
        ink(1.6, P.chain);
      });
      ctx.restore();
    }
    // tattered ghost body (mostly opaque)
    ctx.beginPath();
    ctx.moveTo(-23, 10);
    ctx.quadraticCurveTo(-30, -40, -4, -55);
    ctx.quadraticCurveTo(16, -60, 24, -40);
    ctx.quadraticCurveTo(30, -12, 23, 10);
    for (let i = 0; i < 5; i++) {
      const x = 23 - (i + 1) * 9.2;
      ctx.quadraticCurveTo(
        x + 6,
        24 + Math.sin(t * 8 + i) * 4,
        x + 3.5,
        20 + Math.sin(t * 8 + i) * 4
      );
      ctx.quadraticCurveTo(x + 1.5, 12, x, 11);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -56, 0, 24);
    g.addColorStop(0, P.b0);
    g.addColorStop(0.6, P.b1);
    g.addColorStop(1, P.b1);
    ctx.globalAlpha *= 0.92;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.globalAlpha /= 0.92;
    ink(2.6, P.ol);
    sprPart('spH' + P.ol + P.b0 + dir + (e.poss > 0 ? 'p' : ''), -20, -52, 20, -10, () => {
      // dark hood opening (or a bright face for the soul)
      ell(dir * 3, -30, 13, 14.5);
      ctx.fillStyle = P.hole;
      ctx.fill();
      ink(2, P.ol);
      if (soul) {
        // calm happy eyes + blush + smile
        for (const x of [-5, 6]) {
          ctx.beginPath();
          ctx.arc(x + dir * 3, -31, 3.2, Math.PI + 0.25, -0.25);
          ink(2.2, P.eye);
        }
        ctx.fillStyle = 'rgba(255,150,120,.55)';
        ell(-8 + dir * 3, -25, 2.8, 1.8);
        ctx.fill();
        ell(9 + dir * 3, -25, 2.8, 1.8);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(dir * 3, -26, 3.2, 0.3, Math.PI - 0.3);
        ink(1.8, P.eye);
      } else {
        glow(dir * 3, -32, 14, P.eyeRgb, 0.55);
        ctx.fillStyle = e.poss > 0 ? '#9dff6a' : P.eye;
        ell(-4.5 + dir * 4, -32, 3.6, 4.8);
        ctx.fill();
        ell(6 + dir * 4, -32, 3.6, 4.8);
        ctx.fill();
        ctx.fillStyle = '#fff';
        circ(-5.5 + dir * 4, -34, 1.3);
        ctx.fill();
        circ(5 + dir * 4, -34, 1.3);
        ctx.fill();
      }
    });
    sprPart('spA' + P.ol + P.b1, -31, -26, 31, -6, () => {
      // little arms
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 18, -22);
        ctx.quadraticCurveTo(s * 26, -18, s * 27, -10);
        ctx.quadraticCurveTo(s * 22, -10, s * 17, -12);
        ctx.closePath();
        ctx.fillStyle = P.b1;
        ctx.fill();
        ink(2, P.ol);
      }
    });
    // lantern in the front hand
    ctx.save();
    ctx.translate(-26 * dir, -10);
    const sx = Math.sin(t * 3) * 0.12;
    ctx.rotate(sx);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 7);
    ink(1.8, P.ol);
    const fl = 0.75 + 0.25 * Math.sin(t * 9);
    glow(0, 16, 16, P.flameRgb, 0.55 * fl + 0.2);
    ctx.beginPath();
    ctx.rect(-6, 9, 12, 14);
    ctx.fillStyle = 'rgba(255,255,255,.2)';
    ctx.fill();
    ink(2, P.ol);
    ctx.beginPath();
    ctx.moveTo(-3, 20);
    ctx.quadraticCurveTo(-3, 15, 0, 11 + (1 - fl) * 2);
    ctx.quadraticCurveTo(3, 15, 3, 20);
    ctx.closePath();
    ctx.fillStyle = P.flame;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, 9);
    ctx.lineTo(8, 9);
    ctx.lineTo(5, 6);
    ctx.lineTo(-5, 6);
    ctx.closePath();
    fillInk(P.lamp, 1.6, P.ol);
    ctx.beginPath();
    ctx.rect(-7, 23, 14, 3);
    fillInk(P.lamp, 1.6, P.ol);
    ctx.restore();
  }

  /* ================================================================== */
  /*                    GLOUBI VARIANTS (frost / magma)                 */
  /* ================================================================== */
  function slimePath() {
    ctx.beginPath();
    ctx.moveTo(-23, 0);
    ctx.quadraticCurveTo(-26, -38, 0, -38);
    ctx.quadraticCurveTo(26, -38, 23, 0);
    ctx.closePath();
  }
  function slimeEyes(dir, ps, o) {
    o = o || {};
    for (const x of [-7, 7]) {
      circ(x, -18, 5.2);
      ctx.fillStyle = ps ? '#9dff6a' : o.white || '#fff';
      ctx.fill();
      ink(1.4, o.ol);
      ctx.fillStyle = o.pupil || '#111';
      circ(x + dir * 1.8, -18, 2.6);
      ctx.fill();
      ctx.fillStyle = '#fff';
      circ(x + dir * 1.8 - 0.9, -19.1, 0.95);
      ctx.fill();
    }
  }
  function drawGloubi(e, dir, still) {
    const magma = e.kind === 'magmaGloubi',
      ch = e.charmed,
      t = G.time;
    const hop = still || e.bubble > 0 ? 0 : Math.abs(Math.sin(e.t * 6)) * 16,
      sq = 1 + (still ? 0 : Math.sin(e.t * 12) * 0.07);
    ctx.translate(0, -hop);
    ctx.scale(sq, 2 - sq);
    if (magma && !ch) {
      glow(0, -18, 36, '255,110,30', 0.3);
      sprPart('gmB', -26, -40, 26, 2, () => {
        slimePath();
        ctx.fillStyle = shade(0, -16, 30, '#7a3a26', '#3e1a12');
        ctx.fill();
      });
      // molten top
      ctx.save();
      slimePath();
      ctx.clip();
      const g = ctx.createLinearGradient(0, -38, 0, -22);
      g.addColorStop(0, '#ffe066');
      g.addColorStop(0.5, '#ffa020');
      g.addColorStop(1, '#ff5a1a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-30, -40);
      ctx.lineTo(30, -40);
      ctx.lineTo(30, -28);
      // drips
      const d = k => 3 + 3 * (0.5 + 0.5 * Math.sin(t * 2 + k));
      ctx.quadraticCurveTo(20, -26, 16, -27);
      ctx.quadraticCurveTo(13, -26 + d(1) * 2, 10, -26);
      ctx.quadraticCurveTo(4, -28, -2, -27);
      ctx.quadraticCurveTo(-5, -25 + d(2) * 2.4, -8, -27);
      ctx.quadraticCurveTo(-14, -28, -18, -26);
      ctx.quadraticCurveTo(-20, -24 + d(3) * 1.4, -23, -27);
      ctx.lineTo(-30, -28);
      ctx.closePath();
      ctx.fill();
      // glowing lava cracks
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.lineTo(-13, -8);
      ctx.lineTo(-16, -14);
      ctx.moveTo(-13, -8);
      ctx.lineTo(-7, -6);
      ctx.moveTo(15, -4);
      ctx.lineTo(11, -10);
      ctx.lineTo(16, -15);
      ctx.moveTo(2, -1);
      ctx.lineTo(4, -5);
      ctx.lineWidth = 3.4;
      ctx.strokeStyle = 'rgba(255,110,30,.5)';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#ffb020';
      ctx.stroke();
      ctx.restore();
      sprPart('gmF' + dir + (e.poss > 0 ? 'p' : ''), -28, -42, 28, 4, () => {
        slimePath();
        ink(2.2, '#2a0e08');
        shine(-9, -32, 4.5, 2.4, -0.5, 0.65);
        // orange eyes with a bright highlight, grumpy mouth
        slimeEyes(dir, e.poss > 0, { white: '#ffcf7a', pupil: '#3a0a06', ol: '#2a0e08' });
        ctx.beginPath();
        ctx.moveTo(-12, -25);
        ctx.lineTo(-3, -22.5);
        ctx.moveTo(12, -25);
        ctx.lineTo(3, -22.5);
        ink(2, '#2a0e08');
        ctx.beginPath();
        ctx.arc(0, -6, 4, Math.PI + 0.35, -0.35);
        ink(2, '#2a0e08');
      });
      return;
    }
    // frost (or charmed magma)
    sprPart(
      'gf' + (ch ? 'c' : '') + dir + (e.poss > 0 ? 'p' : '') + (magma ? 'm' : ''),
      -28,
      -46,
      28,
      4,
      () => {
        const pal = ch ? ['#ffe6f3', '#ff8ac0', '#c0508a'] : ['#f2fbff', '#a8e4ff', '#3a7fb8'];
        slimePath();
        const g = ctx.createRadialGradient(-8, -26, 4, 0, -16, 30);
        g.addColorStop(0, pal[0]);
        g.addColorStop(1, pal[1]);
        ctx.fillStyle = g;
        ctx.fill();
        ink(2.2, pal[2]);
        if (!ch) {
          // frosty white cap with little icicles
          ctx.save();
          slimePath();
          ctx.clip();
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath();
          ctx.moveTo(-30, -40);
          ctx.lineTo(30, -40);
          ctx.lineTo(30, -31);
          ctx.lineTo(17, -30);
          ctx.lineTo(14, -25);
          ctx.lineTo(11, -30);
          ctx.lineTo(2, -31);
          ctx.lineTo(-1, -26);
          ctx.lineTo(-4, -31);
          ctx.lineTo(-13, -30);
          ctx.lineTo(-15, -26.5);
          ctx.lineTo(-18, -30);
          ctx.lineTo(-30, -31);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          // ice crystals on top
          for (const [x, y, r, a] of [
            [-6, -39, 4.2, 0.2],
            [6, -38.5, 3.2, 0.6],
          ]) {
            star(x, y, r, a);
            fillInk('#ffffff', 1.2, pal[2]);
          }
          // little frost ring at the bottom
          ctx.beginPath();
          ctx.moveTo(-23, 0);
          ctx.lineTo(-19, -3.5);
          ctx.lineTo(-16, 0);
          ctx.lineTo(-11, -3);
          ctx.lineTo(-7, 0);
          ctx.moveTo(7, 0);
          ctx.lineTo(11, -3);
          ctx.lineTo(16, 0);
          ctx.lineTo(19, -3.5);
          ctx.lineTo(23, 0);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = pal[2];
          ctx.stroke();
        }
        shine(-10, -24, 4, 2.4, -0.5, 0.7);
        slimeEyes(dir, e.poss > 0, { pupil: '#1e3a5c', ol: pal[2] });
        // rosy cheeks + cute smile
        ctx.fillStyle = 'rgba(255,130,170,.5)';
        ell(-13, -11, 3.4, 2);
        ctx.fill();
        ell(13, -11, 3.4, 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -9, 4, 0.2, Math.PI - 0.2);
        ink(2, '#1e3a5c');
      }
    );
  }

  /* ================================================================== */
  /*                   MUSHROOMS (shroomlet / ash shroom)               */
  /* ================================================================== */
  function drawShroomlet(e, dir, still) {
    const s = 0.55,
      hop = still ? 0 : Math.abs(Math.sin(e.t * 12)) * 6 * s,
      ch = e.charmed;
    ctx.translate(0, -hop);
    ctx.scale(s, s);
    sprPart('shr' + (ch ? 'c' : '') + dir + (e.poss > 0 ? 'p' : ''), -31, -62, 31, 4, () => {
      // shorter, rounder stem
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(-19, -26, -10, -30);
      ctx.lineTo(10, -30);
      ctx.quadraticCurveTo(19, -26, 14, -2);
      ctx.quadraticCurveTo(0, 2, -14, -2);
      ctx.closePath();
      fillInk(shade(0, -14, 18, '#fffaf0', '#ecd8b4'), 3.2);
      // big eyes + blush + smile
      eye(-6, -15, 5.4, dir * 0.5, 0.1, { white: e.poss > 0 ? '#9dff6a' : '#fff', olw: 2 });
      eye(6, -15, 5.4, dir * 0.5, 0.1, { white: e.poss > 0 ? '#9dff6a' : '#fff', olw: 2 });
      ctx.fillStyle = 'rgba(255,120,150,.6)';
      ell(-11.5, -7.5, 3.4, 2.2);
      ctx.fill();
      ell(11.5, -7.5, 3.4, 2.2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -8, 3, 0.25, Math.PI - 0.25);
      ink(2.2);
      // cap
      const g = ctx.createRadialGradient(-10, -50, 4, 0, -38, 36);
      g.addColorStop(0, ch ? '#ffd0ea' : '#ff8a7a');
      g.addColorStop(1, ch ? '#ff6fae' : '#c0302a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-28, -26);
      ctx.quadraticCurveTo(-27, -58, 0, -58);
      ctx.quadraticCurveTo(27, -58, 28, -26);
      ctx.quadraticCurveTo(0, -19, -28, -26);
      ctx.fill();
      ink(3.2);
      ctx.fillStyle = '#fff6e8';
      for (const [x, y, r] of [
        [-14, -40, 5.5],
        [4, -48, 6.5],
        [17, -35, 4.5],
        [-2, -33, 3],
      ]) {
        circ(x, y, r);
        ctx.fill();
      }
    });
  }
  function drawAshShroom(e, dir, still) {
    const hop = still ? 0 : Math.abs(Math.sin(e.t * 7)) * 6,
      ch = e.charmed,
      t = G.time;
    ctx.translate(0, -hop);
    // smoke wisp curling above
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.45 + i / 3) % 1,
        x = 6 + Math.sin(k * 6 + i) * 7,
        y = -60 - k * 34;
      ctx.globalAlpha = (1 - k) * 0.55;
      circ(x, y, 4 + k * 7);
      ctx.fillStyle = '#d8d4d0';
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    sprPart('ash' + (ch ? 'c' : '') + dir + (e.poss > 0 ? 'p' : ''), -31, -62, 31, 4, () => {
      // stem (greyish cream)
      ctx.fillStyle = shade(0, -15, 16, '#efe6d6', '#c8bca8');
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(-16, -26, -9, -30);
      ctx.lineTo(9, -30);
      ctx.quadraticCurveTo(16, -26, 12, 0);
      ctx.closePath();
      ctx.fill();
      ink(2.5);
      // sleepy eyes: big but with heavy lids
      for (const x of [-5, 5]) {
        eye(x, -16, 4, dir * 0.5, 0.35, { white: e.poss > 0 ? '#9dff6a' : '#fff', olw: 1.4 });
        ctx.beginPath();
        ctx.arc(x, -16, 4, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = '#b8ac98';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - 4.6, -16);
        ctx.lineTo(x + 4.6, -16);
        ink(1.6);
      }
      ctx.beginPath();
      ctx.moveTo(-2.5, -8);
      ctx.quadraticCurveTo(0, -9.5, 2.5, -8);
      ink(1.5);
      // ashy cap
      const g = ctx.createRadialGradient(-10, -50, 4, 0, -38, 36);
      g.addColorStop(0, ch ? '#ffd0ea' : '#aaa5a0');
      g.addColorStop(1, ch ? '#ff6fae' : '#6e6a66');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(-28, -28);
      ctx.quadraticCurveTo(-26, -58, 0, -58);
      ctx.quadraticCurveTo(26, -58, 28, -28);
      ctx.quadraticCurveTo(0, -20, -28, -28);
      ctx.fill();
      ink(2.5);
      // soot spots
      ctx.fillStyle = ch ? '#fff6e8' : '#4a4440';
      for (const [x, y, r] of [
        [-14, -40, 5],
        [4, -48, 6],
        [16, -36, 4],
        [-2, -35, 3],
      ]) {
        circ(x, y, r);
        ctx.fill();
      }
    });
    // glowing embers on the cap edge
    if (!ch) {
      for (const [x, y, k] of [
        [-22, -30, 0],
        [-10, -26, 1.7],
        [9, -26, 3.1],
        [21, -30, 4.4],
        [24, -37, 5.2],
      ]) {
        const a = 0.6 + 0.4 * Math.sin(t * 6 + k);
        glow(x, y, 6, '255,140,60', 0.5 * a);
        circ(x, y, 1.9);
        ctx.fillStyle = `rgba(255,${150 + Math.round(70 * a)},70,1)`;
        ctx.fill();
      }
    }
  }

  /* ================================================================== */
  /*                         dispatcher (enemies)                       */
  /* ================================================================== */
  const MINE = {
    goblin: drawGoblin,
    archer: drawArcher,
    shieldgob: drawShieldgob,
    shaman: drawShaman,
    bat: drawBat,
    frostBat: drawBat,
    emberBat: drawBat,
    golem: drawGolem,
    imp: drawImp,
    specter: drawSpecter,
    soul: drawSpecter,
    frostGloubi: drawGloubi,
    magmaGloubi: drawGloubi,
    shroomlet: drawShroomlet,
    ashShroom: drawAshShroom,
  };

  /* ================================================================== */
  /*  VOID TENTACLE (vTent): same art language as the approved Devourer */
  /*  (dvTentacle / dvEye), only bent into a living curve with a bigger */
  /*  eye. The Devourer's own tentacles are untouched (flag-guarded).   */
  /* ================================================================== */
  let VT = null;
  const origTent = dvTentacle,
    origDvEye = dvEye;
  // S-curved copy of dvTentacle's look (same colours, rim, creases, suckers) used only for vTent
  function vtTentacle(c, sx, sy, ex, ey, w0, side, t, seed) {
    const H = ey - sy,
      sway = Math.sin(t * 1.4 + seed) * 10,
      c1x = sx + side * 85 + sway,
      c1y = sy + H * 0.34,
      c2x = ex - side * 85 - sway,
      c2y = sy + H * 0.7;
    const N = 26,
      pts = [];
    for (let i = 0; i <= N; i++) {
      const f = i / N,
        u = 1 - f;
      pts.push([
        u * u * u * sx + 3 * u * u * f * c1x + 3 * u * f * f * c2x + f * f * f * ex,
        u * u * u * sy + 3 * u * u * f * c1y + 3 * u * f * f * c2y + f * f * f * ey,
      ]);
    }
    // small curl under the eye
    let a = Math.atan2(pts[N][1] - pts[N - 1][1], pts[N][0] - pts[N - 1][0]);
    for (let i = 1; i <= 4; i++) {
      a += side * 0.55;
      const st = 8 - i * 1.2,
        [qx, qy] = pts[pts.length - 1];
      pts.push([qx + Math.cos(a) * st, qy + Math.sin(a) * st]);
    }
    const M = pts.length - 1,
      L = [],
      Rr = [],
      W = [];
    for (let i = 0; i <= M; i++) {
      const [x, y] = pts[i],
        [x2, y2] = pts[Math.min(M, i + 1)],
        [x0, y0] = pts[Math.max(0, i - 1)],
        dx = x2 - x0,
        dy = y2 - y0,
        d = Math.hypot(dx, dy) || 1,
        w = Math.max(2, (w0 * Math.pow(1 - i / M, 0.85)) / 2);
      W.push(w);
      L.push([x - (dy / d) * w, y + (dx / d) * w]);
      Rr.push([x + (dy / d) * w, y - (dx / d) * w]);
    }
    const body = () => {
      c.beginPath();
      L.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      for (let i = M; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]);
      c.closePath();
    };
    body();
    const g = c.createLinearGradient(sx, sy, ex, ey);
    g.addColorStop(0, '#2a0818');
    g.addColorStop(1, '#5a1636');
    c.fillStyle = g;
    c.fill();
    const inner = side > 0 ? L : Rr,
      outer = side > 0 ? Rr : L;
    // lighter underside strip along the sucker side
    c.save();
    body();
    c.clip();
    c.beginPath();
    for (let i = 0; i <= M; i++) {
      const [x, y] = inner[i],
        [cx, cy] = pts[i];
      const k = 0.7;
      i
        ? c.lineTo(x * (1 - k) + cx * k, y * (1 - k) + cy * k)
        : c.moveTo(x * (1 - k) + cx * k, y * (1 - k) + cy * k);
    }
    for (let i = M; i >= 0; i--) {
      const [x, y] = inner[i],
        [cx, cy] = pts[i];
      c.lineTo(x + (x - cx) * 0.3, y + (y - cy) * 0.3);
    }
    c.closePath();
    c.fillStyle = '#b4487a';
    c.fill();
    c.restore();
    body();
    c.strokeStyle = '#0a0106';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = 'rgba(255,110,190,.5)';
    c.lineWidth = 3;
    c.beginPath();
    outer.slice(0, M - 4).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.3)';
    c.lineWidth = 2;
    for (let i = 2; i < N; i += 2) {
      c.beginPath();
      c.moveTo(L[i][0], L[i][1]);
      c.lineTo(Rr[i][0], Rr[i][1]);
      c.stroke();
    }
    for (let i = 2; i < N; i += 2) {
      const [x, y] = inner[i],
        [cx, cy] = pts[i],
        sr = Math.max(2, w0 * 0.12 * (1 - i / M));
      const qx = x * 0.75 + cx * 0.25,
        qy = y * 0.75 + cy * 0.25;
      c.fillStyle = '#f2a7c8';
      c.beginPath();
      c.arc(qx, qy, sr, 0, TAU);
      c.fill();
      c.fillStyle = '#7a2848';
      c.beginPath();
      c.arc(qx, qy, sr * 0.5, 0, TAU);
      c.fill();
    }
  }
  dvTentacle = function (c, sx, sy, mx, my, ex, ey, w0, side, t, seed, dark) {
    if (!VT) return origTent.apply(this, arguments);
    return vtTentacle(c, sx, sy, ex, ey, w0 * 0.9, side, t, seed);
  };
  dvEye = function (c, r, lx, ly, o, mad, t, seed) {
    if (!VT) return origDvEye.apply(this, arguments);
    return origDvEye.call(this, c, r * 1.45, lx, ly, o, mad, t, seed);
  };
  const origEnemy0 = drawEnemy0;
  // copy of the frame of drawEnemy0 (shadow, possession glow, shake, elite, shrink, dance, fx, overlays)
  // with the hand-coloured drawing instead of the CSS-tinted base drawing.
  drawEnemy0 = function (e) {
    const fn = MINE[e.kind],
      D = EK[e.kind];
    if (e.kind === 'vTent' && !(e.slamT > 0)) {
      VT = e;
      try {
        return origEnemy0(e);
      } finally {
        VT = null;
      }
    }
    if (!fn || !D || D.boss || D.core || D.part) return origEnemy0(e);
    const frozen = e.freeze > 0,
      still = frozen || e.stun > 0;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath();
    ctx.ellipse(e.x, GROUND + 2, e.w * 0.55, 7, 0, 0, TAU);
    ctx.fill();
    if (e.poss > 0) {
      const g = ctx.createRadialGradient(e.x, e.y - e.h / 2, 4, e.x, e.y - e.h / 2, e.w);
      g.addColorStop(0, 'rgba(140,255,140,.45)');
      g.addColorStop(1, 'rgba(140,255,140,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y - e.h / 2, e.w, 0, TAU);
      ctx.fill();
    }
    ctx.translate(e.x + (e.flash > 0 ? rnd(-3, 3) : 0), e.y);
    if (e.elite) {
      eliteAura(e);
      ctx.scale(1.18, 1.18);
    }
    if (e.shrink > 0) ctx.scale(0.5, 0.5);
    if (e.dance > 0) {
      ctx.translate(0, -Math.abs(Math.sin(G.time * 10)) * 10);
      ctx.rotate(Math.sin(G.time * 12) * 0.3);
    }
    let crowned = false;
    ctx.save();
    try {
      fn(e, e.dir, still);
    } finally {
      ctx.restore();
    }
    if (e.elite) {
      ctx.save();
      if (
        e.kind === 'goblin' ||
        e.kind === 'archer' ||
        e.kind === 'shieldgob' ||
        e.kind === 'shaman'
      ) {
        ctx.scale(-e.dir, 1);
        crowned = eliteCrown(e, -1);
      }
      ctx.restore();
    }
    if (D.fx && !still && Math.random() < 0.25) {
      const c = D.fx === 'frost' ? '#dff4ff' : D.fx === 'ember' ? '#ff8a3d' : 'orange';
      part(
        D.fx === 'frost' ? 'snow' : 'fire',
        e.x + rnd(-e.w / 2, e.w / 2),
        e.y - rnd(10, e.h),
        rnd(-15, 15),
        D.fx === 'frost' ? rnd(-10, 20) : -60,
        0.5,
        D.fx === 'frost' ? 3 : 6,
        c
      );
    }
    ctx.restore();
    // the floating elite crown is replaced by the one on the head
    if (crowned) {
      const el = e.elite;
      e.elite = null;
      try {
        overlays(e, frozen);
      } finally {
        e.elite = el;
      }
    } else overlays(e, frozen);
  };

  /* ================================================================== */
  /*                        MINIONS (player summons)                    */
  /* local space: front = +x (drawMinion flips with m.dir)               */
  /* ================================================================== */
  const BATMIN = {
    body: '#8a5ce0',
    bodyD: '#5e3aa8',
    belly: '#cbb4ff',
    wing: '#7a4cd0',
    mem: '#5634a8',
    edge: null,
    eye: '#ff4a6a',
    pup: '#2a0a18',
    ol: OL,
    ear: '#ffb0d4',
  };
  function bone(x0, y0, x1, y1, w) {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.lineCap = 'round';
    ctx.lineWidth = w + 3.4;
    ctx.strokeStyle = OL;
    ctx.stroke();
    ctx.lineWidth = w;
    ctx.strokeStyle = '#f2ead6';
    ctx.stroke();
  }
  function drawSkeletonMinion(m) {
    const w = Math.sin(m.t * 10) * 5;
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ell(0, 2, 16, 4);
    ctx.fill();
    // legs with little feet
    for (const s of [-1, 1]) {
      bone(s * 4, -17, s * 4 + s * w, -2, 3.6);
      ell(s * 4 + s * w + 2, -1.8, 4, 2.4);
      fillInk('#f2ead6', 1.7);
    }
    sprPart('skB', -16, -44, 16, -12, () => {
      // back arm
      bone(-5, -34, -9, -22, 3);
      // spine + pelvis
      bone(0, -20, 0, -26, 3.2);
      ell(0, -18, 6.5, 3.6);
      fillInk('#f2ead6', 1.7);
      // rib cage: one rounded cage with 3 rib gaps
      ctx.beginPath();
      ctx.moveTo(-8, -38);
      ctx.quadraticCurveTo(0, -42, 8, -38);
      ctx.quadraticCurveTo(10, -30, 5, -25);
      ctx.quadraticCurveTo(0, -23, -5, -25);
      ctx.quadraticCurveTo(-10, -30, -8, -38);
      ctx.closePath();
      fillInk(shade(0, -32, 9, '#fffaf0', '#e6dcc2'), 2);
      ctx.beginPath();
      for (const [y, w] of [
        [-35, 6],
        [-31, 6],
        [-27.5, 4.2],
      ]) {
        ctx.moveTo(-w, y);
        ctx.quadraticCurveTo(-w * 0.5, y + 1.6, -1.4, y + 0.6);
        ctx.moveTo(w, y);
        ctx.quadraticCurveTo(w * 0.5, y + 1.6, 1.4, y + 0.6);
      }
      ink(1.4);
    });
    // front arm + little sword
    ctx.save();
    ctx.translate(6, -35);
    ctx.rotate(-0.4 + (m.swing || 0) * 1.4);
    sprPart('skA', -6, -40, 40, 8, () => {
      bone(0, 0, 9, -4, 3);
      ctx.save();
      ctx.translate(10, -5);
      ctx.rotate(0.75);
      ctx.beginPath();
      ctx.moveTo(-2.4, -2);
      ctx.lineTo(-2.4, -26);
      ctx.lineTo(0, -30);
      ctx.lineTo(2.4, -26);
      ctx.lineTo(2.4, -2);
      ctx.closePath();
      fillInk('#c9d0e0', 1.6);
      ctx.beginPath();
      ctx.moveTo(-0.8, -4);
      ctx.lineTo(-0.8, -25);
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#eef2fa';
      ctx.stroke();
      ctx.beginPath();
      ctx.rect(-6, -3, 12, 3);
      fillInk('#c9a23a', 1.4);
      ctx.beginPath();
      ctx.rect(-1.3, 0, 2.6, 5);
      fillInk('#7a4a2a', 1.4);
      ctx.restore();
      circ(9, -4, 2.4);
      fillInk('#f2ead6', 1.4);
    });
    ctx.restore();
    sprPart('skS', -16, -70, 16, -38, () => {
      // big round skull + jaw
      ctx.beginPath();
      ctx.rect(-6, -46, 12, 6);
      fillInk('#e8dfc6', 2);
      circ(0, -54, 12);
      fillInk(shade(0, -54, 12, '#fffaf0', '#e6dcc2'), 2.2);
      // jaw + teeth
      ctx.beginPath();
      ctx.moveTo(-5, -45);
      ctx.lineTo(5, -45);
      ink(1.3);
      for (const x of [-2.5, 0, 2.5]) {
        ctx.beginPath();
        ctx.moveTo(x, -46.5);
        ctx.lineTo(x, -43.5);
        ink(1);
      }
      // big dark eye sockets with green glowing pupils
      for (const x of [-4.5, 4.8]) {
        ell(x, -55, 3.8, 4.3);
        ctx.fillStyle = '#241c33';
        ctx.fill();
        ctx.fillStyle = '#7dff6a';
        circ(x + 0.8, -54.5, 1.7);
        ctx.fill();
        ctx.fillStyle = '#fff';
        circ(x + 0.3, -55.4, 0.6);
        ctx.fill();
      }
      // nose
      ctx.beginPath();
      ctx.moveTo(0, -51);
      ctx.lineTo(-1.3, -48.6);
      ctx.lineTo(1.3, -48.6);
      ctx.closePath();
      ctx.fillStyle = '#241c33';
      ctx.fill();
      shine(-5, -61, 3, 1.6, -0.5, 0.7);
    });
  }
  function drawBatMinion(m) {
    const fl = Math.sin(m.t * 20);
    ctx.save();
    ctx.scale(0.62, 0.62);
    batShape(BATMIN, fl, 0.5, { lw: 2.6 });
    // friendly: a little smile over the fangs
    ctx.beginPath();
    ctx.arc(0, 4, 3.4, 0.25, Math.PI - 0.25);
    ink(1.4);
    ctx.restore();
  }
  function drawSpiderMinion(m) {
    const fl = Math.sin(m.t * 25);
    // 8 bent legs: far side (darker, behind) then near side
    for (const far of [1, 0])
      for (let i = 0; i < 4; i++) {
        const o = far ? 3 : 0,
          kx = [-15, -6, 5, 14][i] + o,
          fx = [-23, -10, 9, 22][i] + o,
          ky = -20 + (i === 0 || i === 3 ? 2 : 0) + fl * (i % 2 ? 1.5 : -1.5);
        ctx.beginPath();
        ctx.moveTo(-1 + o * 0.5 + (i - 1.5) * 2, -10);
        ctx.quadraticCurveTo((kx - 1) * 0.6, ky - 3, kx, ky);
        ctx.quadraticCurveTo(fx * 0.95 + (kx - fx) * 0.15, ky * 0.4, fx, 0);
        ctx.lineWidth = 4.2;
        ctx.strokeStyle = OL;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = far ? '#4a3862' : '#8266a2';
        ctx.stroke();
      }
    sprPart('spB', -18, -22, 16, 0, () => {
      // fuzzy round body
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * T2,
          r = i % 2 ? 9.6 : 10.6;
        ctx.lineTo(-4 + Math.cos(a) * r, -10 + Math.sin(a) * r * 0.85);
      }
      ctx.closePath();
      fillInk(shade(-4, -10, 10, '#8a6aa8', '#3a2a4a'), 2);
      // magenta back mark
      ctx.beginPath();
      ctx.moveTo(-5, -15);
      ctx.lineTo(-2, -10);
      ctx.lineTo(-5, -5);
      ctx.lineTo(-8, -10);
      ctx.closePath();
      ctx.fillStyle = '#ff5ad0';
      ctx.fill();
      ink(1, '#ffd0f0');
      // head
      circ(7, -9, 6.2);
      fillInk(shade(7, -9, 6.2, '#8a6aa8', '#43305a'), 2);
      // 2 big + 2 small red eyes with highlights
      for (const [x, y, r] of [
        [6.3, -10, 2.3],
        [10, -10.3, 2.1],
        [5.6, -13.4, 1.1],
        [8.6, -13.8, 1.1],
      ]) {
        circ(x, y, r);
        ctx.fillStyle = '#ff4a4a';
        ctx.fill();
        ctx.fillStyle = '#fff';
        circ(x - r * 0.3, y - r * 0.35, r * 0.38);
        ctx.fill();
      }
      // tiny fangs
      ctx.beginPath();
      ctx.moveTo(8, -4.5);
      ctx.lineTo(8.6, -2.5);
      ctx.moveTo(10, -4.8);
      ctx.lineTo(10.6, -2.8);
      ink(1.2, '#f4eef8');
    });
  }
  function drawGhostMinion(m) {
    ctx.globalAlpha *= 0.92;
    const r = 12,
      t = m.t;
    // little arm nubs
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 12.5, 2 + Math.sin(t * 6 + s) * 1.2, 3.6, 2.4, s * 0.5, 0, T2);
      fillInk('#b8f0c8', 1.8, '#3a7a5a');
    }
    ctx.beginPath();
    ctx.moveTo(-r, r);
    ctx.lineTo(-r, 0);
    ctx.arc(0, 0, r, Math.PI, 0);
    ctx.lineTo(r, r);
    for (let i = 0; i < 4; i++) {
      const x = r - (i * r * 2) / 4,
        w2 = (r * 2) / 4;
      ctx.quadraticCurveTo(
        x - w2 * 0.25,
        r + 3.5 + 2 * Math.sin(t * 14 + i),
        x - w2 * 0.5,
        r + 0.5
      );
      ctx.quadraticCurveTo(x - w2 * 0.75, r - 2 + 2 * Math.sin(t * 14 + i + 1), x - w2, r);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#e6fff0');
    g.addColorStop(1, '#b8f0c8');
    fillInk(g, 2, '#3a7a5a');
    // big eyes + "boo" mouth + blush
    eye(-4, -2, 3.2, 0.5, 0.1, { pupil: '#1e3a2a', olc: '#3a7a5a', olw: 1.1 });
    eye(4.2, -2, 3.2, 0.5, 0.1, { pupil: '#1e3a2a', olc: '#3a7a5a', olw: 1.1 });
    ell(0.5, 4.2, 1.7, 2.1);
    ctx.fillStyle = '#2a5a40';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,140,170,.5)';
    ell(-7.5, 2.5, 1.8, 1.1);
    ctx.fill();
    ell(8, 2.5, 1.8, 1.1);
    ctx.fill();
    shine(-6, -8, 2.6, 1.4, -0.6, 0.8);
  }
  const MINION = {
    skeleton: drawSkeletonMinion,
    bat: drawBatMinion,
    spider: drawSpiderMinion,
    ghost: drawGhostMinion,
  };
  drawMinionArt = function (m) {
    const fn = MINION[m.kind];
    if (!fn) return;
    const f = Math.min(1, m.life * 1.5, m.t * 4);
    ctx.save();
    ctx.globalAlpha = f;
    ctx.translate(m.x, m.y);
    ctx.scale(m.dir, 1);
    try {
      fn(m);
    } finally {
      ctx.restore();
    }
  };

  /* ================================================================== */
  /*                                PLANTS                              */
  /* local space: ground at y=0                                          */
  /* ================================================================== */
  // constant gradients (plant-local coordinates) are built once and reused
  const GCACHE = new Map();
  function cg(key, make) {
    let g = GCACHE.get(key);
    if (!g) GCACHE.set(key, (g = make()));
    return g;
  }
  function hexRgb(h) {
    const v = parseInt(h.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  function mix(a, b, k) {
    const A = hexRgb(a),
      B = hexRgb(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`;
  }
  const LEAFPAL = {
    '#4fbf5a': ['#5cc85c', '#3a9a46', '#a6e88a'],
    '#3aa85a': ['#44b462', '#2a8048', '#8ad89a'],
    '#6fd36a': ['#7cda6e', '#4aa84a', '#c2f0a0'],
    '#ffb3d1': ['#ffb6d5', '#e889b4', '#fff0f6'],
    '#f29a3a': ['#f6a444', '#d0702a', '#ffd890'],
  };
  function leafPal(c) {
    return (
      LEAFPAL[c] || [
        c,
        mix(c.length === 7 ? c : '#4fbf5a', '#1e3a2a', 0.3),
        mix(c.length === 7 ? c : '#4fbf5a', '#ffffff', 0.5),
      ]
    );
  }
  const CANOPY = [
    [0, -104, 26],
    [-24, -92, 20],
    [24, -94, 21],
    [-30, -74, 18],
    [30, -76, 18],
    [-12, -66, 20],
    [12, -66, 20],
    [0, -84, 24],
  ];
  function trunk(top, col, colD) {
    ctx.beginPath();
    ctx.moveTo(-6, top);
    ctx.quadraticCurveTo(-5, -20, -9, -4);
    ctx.quadraticCurveTo(-14, 0, -16, 1);
    ctx.lineTo(16, 1);
    ctx.quadraticCurveTo(13, 0, 9, -4);
    ctx.quadraticCurveTo(5, -20, 6, top);
    ctx.closePath();
    fillInk(
      cg('trunk' + col + colD, () => {
        const g = ctx.createLinearGradient(-9, 0, 9, 0);
        g.addColorStop(0, col);
        g.addColorStop(1, colD);
        return g;
      }),
      2.6
    );
    // knot + bark line
    ell(2, -34, 2.4, 3.2);
    ctx.fillStyle = colD;
    ctx.fill();
    ink(1.3);
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.quadraticCurveTo(-2, -20, -3.5, -26);
    ink(1.2, 'rgba(36,28,51,.5)');
  }
  function canopy(P, pts) {
    // union outline: thick dark stroke of every bump, then the fill on top
    for (const [x, y, r] of pts) {
      circ(x, y, r);
      ctx.lineWidth = 5.5;
      ctx.strokeStyle = OL;
      ctx.stroke();
    }
    ctx.fillStyle = P[0];
    ctx.beginPath();
    for (const [x, y, r] of pts) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, T2);
    }
    ctx.fill();
    ctx.save();
    ctx.clip();
    // darker under-shade
    ctx.fillStyle = P[1];
    ctx.beginPath();
    for (const [x, y, r] of pts) {
      ctx.moveTo(x + r + 3, y + r * 0.55);
      ctx.arc(x + 3, y + r * 0.55, r, 0, T2);
    }
    ctx.globalAlpha *= 0.85;
    ctx.fill();
    ctx.globalAlpha /= 0.85;
    // re-lit tops of each bump
    ctx.fillStyle = P[0];
    ctx.beginPath();
    for (const [x, y, r] of pts) {
      ctx.moveTo(x - 1 + r * 0.82, y - r * 0.12);
      ctx.arc(x - 1, y - r * 0.12, r * 0.82, 0, T2);
    }
    ctx.fill();
    // soft highlights
    ctx.fillStyle = P[2];
    ctx.globalAlpha *= 0.55;
    for (const [x, y, r] of pts) {
      if (y > -70) continue;
      ell(x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.18, -0.5);
      ctx.fill();
    }
    ctx.globalAlpha /= 0.55;
    ctx.restore();
    // inner bump lines (cloud look)
    ctx.beginPath();
    for (const [x, y, r] of pts) {
      if (y < -100 || y > -70) continue;
      ctx.moveTo(x - r * 0.6 + 3, y + r * 0.55);
      ctx.quadraticCurveTo(x, y + r * 0.85, x + r * 0.6, y + r * 0.5);
    }
    ink(1.4, 'rgba(36,28,51,.35)');
  }
  function coin(x, y, r, t) {
    const qi = Math.round(((((t % Math.PI) + Math.PI) % Math.PI) / Math.PI) * 48) % 48;
    ctx.translate(x, y);
    sprPart('coin' + r + '|' + qi, -r - 2, -r - 6, r + 2, r + 2, () =>
      coin0(0, 0, r, (qi * Math.PI) / 48)
    );
    ctx.translate(-x, -y);
  }
  function coin0(x, y, r, t) {
    ctx.beginPath();
    ctx.moveTo(x, y - r - 4);
    ctx.lineTo(x, y - r);
    ink(1.4, '#3a6a2a');
    const sq = Math.abs(Math.cos(t));
    ell(x, y, r * Math.max(0.25, sq), r);
    fillInk(shade(x, y, r, '#fff2a0', '#f0a818'), 1.8, '#5a3a00');
    if (sq > 0.5) {
      star(x, y, r * 0.55, -Math.PI / 2);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sq, 1);
      ctx.translate(-x, -y);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.24 : r * 0.58,
          a = -Math.PI / 2 + (i / 10) * T2;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fillStyle = '#e09010';
      ctx.fill();
      ctx.restore();
    }
  }
  function drawTree(pl, R) {
    const money = pl.type === 'money',
      P = money ? leafPal('#3aa85a') : leafPal(pl.c),
      t = G.time,
      pink = !money && pl.c === '#ffb3d1';
    sprPart(
      'trS' + money + pl.c,
      -60,
      -136,
      60,
      6,
      () => {
        trunk(-62, '#8a5a32', '#5e3a1e');
        // two little branches into the canopy
        ctx.beginPath();
        ctx.moveTo(-3, -52);
        ctx.lineTo(-14, -64);
        ctx.moveTo(3, -46);
        ctx.lineTo(14, -60);
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = OL;
        ctx.stroke();
        ctx.lineWidth = 3.4;
        ctx.strokeStyle = '#7a4a2a';
        ctx.stroke();
        canopy(P, CANOPY);
        if (pink) {
          // small white blossoms
          for (const [x, y] of [
            [-16, -96],
            [10, -108],
            [22, -84],
            [-26, -76],
            [4, -78],
            [-6, -112],
          ]) {
            for (let i = 0; i < 5; i++) {
              const a = (i / 5) * T2;
              circ(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 2);
              ctx.fillStyle = '#ffffff';
              ctx.fill();
            }
            circ(x, y, 1.3);
            ctx.fillStyle = '#ff7ab0';
            ctx.fill();
          }
        }
      },
      false,
      0.004
    );
    if (pink) {
      // a few falling petals
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.25 + i / 3 + hash((pl.seed % 97) + i) * 0.3) % 1,
          x = -30 + i * 28 + Math.sin(t * 2 + i * 2) * 8,
          y = -66 + k * 64;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(t * 2 + i);
        ctx.globalAlpha *= 1 - k * 0.6;
        ell(0, 0, 3, 1.8);
        ctx.fillStyle = '#ff9cc4';
        ctx.fill();
        ctx.restore();
      }
    }
    if (money) {
      const pos = [
        [-20, -98],
        [8, -110],
        [24, -88],
        [-30, -76],
        [-4, -84],
        [16, -70],
        [-14, -66],
      ];
      pos.forEach(([x, y], i) => coin(x, y, 5.6, t * 2 + i * 0.9));
      // sparkles
      for (let i = 0; i < 2; i++) {
        const k = (t * 0.7 + i * 0.5) % 1,
          [x, y] = pos[(i * 3 + Math.floor(t * 0.7 + i * 0.5)) % pos.length];
        ctx.globalAlpha *= Math.sin(k * Math.PI);
        star(x + 6, y - 6, 4.5, 0);
        ctx.fillStyle = '#fffbe0';
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }
  function grassTuft(x, w) {
    ctx.beginPath();
    ctx.moveTo(x - w, 1);
    ctx.quadraticCurveTo(x - w * 0.8, -5, x - w * 1.1, -9);
    ctx.quadraticCurveTo(x - w * 0.3, -5, x - w * 0.2, -2);
    ctx.quadraticCurveTo(x, -8, x + w * 0.1, -12);
    ctx.quadraticCurveTo(x + w * 0.4, -6, x + w * 0.4, -2);
    ctx.quadraticCurveTo(x + w * 0.7, -6, x + w * 1.2, -8);
    ctx.quadraticCurveTo(x + w * 0.9, -3, x + w, 1);
    ctx.closePath();
    fillInk('#4caf50', 1.4);
  }
  function drawFlower(pl) {
    const c = pl.c || '#ff6fae',
      cd = mix(c.length === 7 ? c : '#ff6fae', '#241c33', 0.18),
      mid = c === '#ffd84d' ? '#ff9a3a' : '#ffd23f';
    sprPart(
      'fl' + c,
      -18,
      -42,
      18,
      4,
      () => {
        // grass blades at the base
        for (const [x, h, k] of [
          [-4, 7, -0.5],
          [-1.5, 9, -0.15],
          [3, 8, 0.4],
          [5.5, 6, 0.7],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x - 1.4, 1);
          ctx.quadraticCurveTo(x + k * h * 0.3, -h * 0.5, x + k * h * 0.7, -h);
          ctx.quadraticCurveTo(x + k * h * 0.2, -h * 0.4, x + 1.4, 1);
          ctx.closePath();
          fillInk('#3f9a46', 1.1);
        }
        // stem + 2 leaves
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-2, -12, 0, -22);
        ctx.lineWidth = 4.6;
        ctx.strokeStyle = OL;
        ctx.stroke();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#4caf50';
        ctx.stroke();
        for (const s of [-1, 1]) {
          ctx.save();
          ctx.translate(-0.6, s < 0 ? -13 : -8);
          ctx.rotate(s * 0.15);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(s * 5, -5.5, s * 11, -3);
          ctx.quadraticCurveTo(s * 6, 3, 0, 0);
          ctx.closePath();
          fillInk('#5cc85c', 1.4);
          ctx.beginPath();
          ctx.moveTo(s * 1.5, -0.5);
          ctx.lineTo(s * 8, -2.5);
          ink(0.8, 'rgba(36,28,51,.45)');
          ctx.restore();
        }
        // petals
        ctx.save();
        ctx.translate(0, -26);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * T2 + 0.3;
          ell(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 4.6, 3.6, a);
          ctx.lineWidth = 3.8;
          ctx.strokeStyle = OL;
          ctx.stroke();
        }
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * T2 + 0.3;
          ell(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 4.6, 3.6, a);
          ctx.fillStyle = shade(
            Math.cos(a) * 5.6,
            Math.sin(a) * 5.6,
            4.6,
            mix(c.length === 7 ? c : '#ff6fae', '#ffffff', 0.35),
            c
          );
          ctx.fill();
        }
        circ(0, 0, 4.4);
        fillInk(mid, 1.6);
        // cute face
        ctx.fillStyle = '#241c33';
        circ(-1.5, -0.6, 0.75);
        ctx.fill();
        circ(1.5, -0.6, 0.75);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0.6, 1.3, 0.3, Math.PI - 0.3);
        ink(0.7);
        ctx.restore();
      },
      false,
      0.004
    );
    void cd;
  }
  function drawDeadTree(pl) {
    const t = G.time,
      bark = '#5a4a44',
      barkD = '#3e322e',
      barkL = '#786660';
    // gnarled branches (tapered, drawn as outlined strokes)
    const br = [
      [
        [0, -58],
        [-14, -72],
        [-22, -86],
        [-34, -90],
      ],
      [
        [0, -66],
        [12, -82],
        [24, -92],
        [30, -106],
      ],
      [
        [-2, -76],
        [-6, -94],
        [-16, -108],
      ],
      [
        [2, -42],
        [16, -50],
        [28, -56],
      ],
      [
        [-22, -86],
        [-24, -98],
      ],
      [
        [24, -92],
        [36, -94],
      ],
    ];
    sprPart(
      'dtS',
      -44,
      -116,
      44,
      6,
      () => {
        // tapered branches: outline pass then bark pass, width shrinking to the tip
        for (const pass of [0, 1])
          for (const b of br) {
            const w0 = b.length > 3 ? 7 : 4.5;
            for (let j = 1; j < b.length; j++) {
              const k = (j - 1) / (b.length - 1),
                w = w0 * (1 - k * 0.6);
              ctx.beginPath();
              ctx.moveTo(b[j - 1][0], b[j - 1][1]);
              ctx.lineTo(b[j][0], b[j][1]);
              ctx.lineCap = 'round';
              ctx.lineWidth = w + (pass ? 0 : 4.5);
              ctx.strokeStyle = pass ? bark : OL;
              ctx.stroke();
            }
          }
        // twisted trunk
        ctx.beginPath();
        ctx.moveTo(-9, 1);
        ctx.quadraticCurveTo(-4, -20, -10, -40);
        ctx.quadraticCurveTo(-13, -56, -5, -78);
        ctx.lineTo(4, -78);
        ctx.quadraticCurveTo(-1, -56, 6, -40);
        ctx.quadraticCurveTo(12, -20, 12, -6);
        ctx.quadraticCurveTo(16, 0, 22, 2);
        ctx.lineTo(-20, 2);
        ctx.quadraticCurveTo(-13, 0, -9, 1);
        ctx.closePath();
        fillInk(
          cg('dead', () => {
            const g = ctx.createLinearGradient(-12, 0, 12, 0);
            g.addColorStop(0, barkL);
            g.addColorStop(1, barkD);
            return g;
          }),
          2.6
        );
        ctx.beginPath();
        ctx.moveTo(-3, -6);
        ctx.quadraticCurveTo(0, -18, -4, -30);
        ctx.moveTo(4, -48);
        ctx.quadraticCurveTo(0, -56, 1, -66);
        ink(1.3, 'rgba(36,28,51,.6)');
        // thorny brambles coiling around the trunk
        const vine = '#3a5a30';
        const coil = [];
        for (let i = 0; i <= 28; i++) {
          const k = i / 28,
            y = -2 - k * 74,
            x = Math.sin(k * 11 + 0.6) * (11 - k * 4) + (k > 0.5 ? -2 : 0);
          coil.push([x, y, Math.cos(k * 11 + 0.6)]);
        }
        // back segments first (dim), then front segments
        for (const front of [false, true]) {
          ctx.beginPath();
          for (let i = 1; i < coil.length; i++) {
            const [x0, y0, z0] = coil[i - 1],
              [x1, y1] = coil[i];
            if (z0 > 0 !== front) continue;
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
          }
          ctx.lineCap = 'round';
          ctx.lineWidth = front ? 5.2 : 4.4;
          ctx.strokeStyle = OL;
          ctx.stroke();
          ctx.lineWidth = front ? 2.2 : 1.6;
          ctx.strokeStyle = front ? '#4a7038' : vine;
          ctx.stroke();
          if (!front) {
            // trunk drawn over back segments would hide them; keep them as is (they peek at the sides)
          }
        }
        // spikes on the front segments
        ctx.fillStyle = '#c8d8a0';
        for (let i = 2; i < coil.length; i += 2) {
          const [x, y, z] = coil[i];
          if (z <= 0) continue;
          const s = i % 4 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(x - 1.6, y);
          ctx.lineTo(x + s * 1, y - 4.2);
          ctx.lineTo(x + 1.6, y);
          ctx.closePath();
          fillInk('#d8e6b0', 1);
        }
        // knot hole with glowing eyes
        ell(-1, -60, 6, 7.5);
        fillInk('#1a1220', 2);
      },
      false,
      0.004
    );
    const a = 0.6 + 0.4 * Math.sin(t * 3);
    ctx.globalAlpha *= a;
    glow(-1, -60, 9, '141,255,106', 0.5);
    ctx.fillStyle = '#8dff6a';
    ell(-3.2, -61, 1.4, 2);
    ctx.fill();
    ell(1.4, -61, 1.4, 2);
    ctx.fill();
    ctx.globalAlpha /= a;
    sprPart(
      'dtSp',
      -32,
      -90,
      -10,
      -64,
      () => {
        // a bramble sprig on a branch
        ctx.beginPath();
        ctx.moveTo(-14, -72);
        ctx.quadraticCurveTo(-22, -70, -24, -78);
        ctx.quadraticCurveTo(-26, -84, -20, -84);
        ctx.lineWidth = 5;
        ctx.strokeStyle = OL;
        ctx.stroke();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#4e7a3e';
        ctx.stroke();
        for (const [x, y, s] of [
          [-18, -71, 1],
          [-25, -77, -1],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x - 1.4, y);
          ctx.lineTo(x, y - s * 3.8);
          ctx.lineTo(x + 1.4, y);
          ctx.closePath();
          fillInk('#d8e6b0', 1);
        }
      },
      false,
      0.004
    );
  }
  // fir: 3 tiers; deco = xmas decorations
  const FIR = [
    [-40, -18, 44],
    [-31, -48, 44],
    [-22, -78, 40],
  ];
  function drawFir(pl, deco) {
    const t = G.time;
    const base = deco ? -6 : 0;
    sprPart(
      'fir' + (deco ? 'x' : ''),
      -48,
      -130,
      48,
      6,
      () => {
        if (deco) {
          // trunk in a little pot
          ctx.beginPath();
          ctx.rect(-5, -24, 10, 12);
          fillInk('#6a4220', 2.2);
          ctx.beginPath();
          ctx.moveTo(-13, -14);
          ctx.lineTo(13, -14);
          ctx.lineTo(10, 1);
          ctx.lineTo(-10, 1);
          ctx.closePath();
          fillInk(shade(0, -8, 12, '#ff6a5a', '#b02a2a'), 2.4);
          ctx.beginPath();
          ctx.rect(-14.5, -17, 29, 4.5);
          fillInk('#ffd23f', 2);
        } else {
          ctx.beginPath();
          ctx.rect(-5, -22, 10, 23);
          fillInk('#6a4220', 2.2);
        }
        for (let i = 0; i < 3; i++) {
          const [w0, y0, h] = FIR[i],
            y = y0 + base,
            w = -w0;
          ctx.beginPath();
          ctx.moveTo(-w, y);
          ctx.quadraticCurveTo(-w * 0.5, y - h * 0.3, -3, y - h);
          ctx.quadraticCurveTo(0, y - h - 2, 3, y - h);
          ctx.quadraticCurveTo(w * 0.5, y - h * 0.3, w, y);
          // scalloped bottom
          for (let k = 0; k < 4; k++) {
            const x0 = w - (k * 2 * w) / 4,
              x1 = w - ((k + 1) * 2 * w) / 4;
            ctx.quadraticCurveTo((x0 + x1) / 2, y + 6, x1, y);
          }
          ctx.closePath();
          ctx.fillStyle = cg('fir' + i + base, () => vgrad(y - h, y, '#3aa868', '#2e8b57'));
          ctx.fill();
          ink(2.8);
          // darker right half
          ctx.save();
          ctx.clip();
          ctx.fillStyle = 'rgba(20,60,40,.35)';
          ctx.beginPath();
          ctx.moveTo(1, y - h);
          ctx.lineTo(w + 4, y + 8);
          ctx.lineTo(1, y + 8);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        if (!deco) return;
        // garlands (on the tree only)
        for (let i = 0; i < 3; i++) {
          const [w0, y0, h] = FIR[i],
            y = y0 + base,
            w = -w0;
          ctx.beginPath();
          ctx.moveTo(-w * 0.78, y - h * 0.2);
          ctx.quadraticCurveTo(0, y - h * 0.05 + 6, w * 0.7, y - h * 0.38);
          ctx.lineWidth = 4.6;
          ctx.strokeStyle = OL;
          ctx.stroke();
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = '#ffd23f';
          ctx.stroke();
        }
      },
      false,
      0.004
    );
    if (!deco) return;
    // ornaments, placed inside the tiers; lights blink between bright and soft
    const cols = ['#ff4d4d', '#3fe0d0', '#ffd23f', '#ff6fae', '#ffffff'];
    const orn = [
      [-26, -30],
      [-8, -26],
      [14, -28],
      [28, -32],
      [-18, -56],
      [2, -58],
      [18, -62],
      [-10, -84],
      [10, -88],
      [-2, -102],
      [-30, -42],
      [24, -48],
    ];
    orn.forEach(([x, y], i) => {
      const on = Math.sin(t * 4 + i * 1.7) > 0,
        c = cols[i % 5];
      if (on)
        glow(
          x,
          y + base,
          7,
          c === '#ffffff'
            ? '255,255,255'
            : c === '#ffd23f'
              ? '255,220,80'
              : c === '#3fe0d0'
                ? '80,230,220'
                : c === '#ff6fae'
                  ? '255,120,180'
                  : '255,90,90',
          0.5
        );
      ctx.translate(x, y + base);
      sprPart(
        'orn' + c + on,
        -6,
        -6,
        6,
        6,
        () => {
          circ(0, 0, 3.6);
          fillInk(on ? c : mix(c, '#241c33', 0.35), 1.5);
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          circ(-1.1, -1.2, 1);
          ctx.fill();
        },
        false,
        0.004
      );
      ctx.translate(-x, -(y + base));
    });
    // big star with a glow
    ctx.save();
    ctx.translate(0, -124 + base);
    glow(0, 0, 22, '255,230,110', 0.55 + 0.2 * Math.sin(t * 3));
    ctx.rotate(Math.sin(t * 1.5) * 0.15);
    sprPart(
      'firStar',
      -14,
      -15,
      14,
      13,
      () => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 ? 5 : 12,
            a = -Math.PI / 2 + (i / 10) * T2;
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        fillInk(shade(0, 0, 12, '#fff8c0', '#ffd23f'), 2.2);
      },
      false,
      0.004
    );
    ctx.restore();
  }
  const PLANTS = { flower: 1, tree: 1, money: 1, dead: 1, xmas: 1, pine: 1 };
  drawPlant = function (pl) {
    if (!PLANTS[pl.type]) return;
    const g = easeBack(pl.g),
      R = seeded(pl.seed),
      sway = Math.sin(G.time * 1.5 + pl.x * 0.01) * 0.05;
    ctx.save();
    ctx.translate(pl.x, GROUND + 2);
    ctx.rotate(sway);
    ctx.scale(pl.h * g, pl.h * g);
    const off = SPR_OFF;
    SPR_OFF = off || g !== 1; // growing: the scale changes every frame, so no sprite parts
    try {
      if (pl.type === 'flower') drawFlower(pl);
      else if (pl.type === 'tree' || pl.type === 'money') drawTree(pl, R);
      else if (pl.type === 'dead') drawDeadTree(pl);
      else drawFir(pl, pl.type === 'xmas');
    } finally {
      SPR_OFF = off;
      ctx.restore();
    }
  };
})();
