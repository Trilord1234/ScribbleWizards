/* Scribble Wizards — art-relics.js
   5.0.0 art: the reward scenes (scroll, wand chest, codex, dark mage, halo, blood seal). */
/* ---------- art: relics ---------- */
/* The reward ("relic") scenes, redrawn for 5.0.0. drawRelicWand, drawRelicHalo, drawRelicHard and drawDarkMage are
   defined here; drawRelicScroll and drawRelicCodex are wrapped (new closed scroll, new open codex, and the
   « back home » line of the Codex after the end credits). The closed halo
   scene is the game's own (drawRelicHaloClosed, menu.js). */
let drawRelicWand, drawRelicHalo, drawRelicHard, drawDarkMage;
(function () {
  const O = '#1a1030';
  function ol(c, lw) {
    c.lineWidth = lw || 3;
    c.strokeStyle = O;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }
  // Titi, drawn with the game's own wizard function (drawWizard0) into the relic canvas
  function drawTiti(c, x, feetY, sc, o) {
    o = o || {};
    const w = Object.assign({}, WZ[0], {
      x: 0,
      side: 1,
      surp: 0,
      hurt: 0,
      recoil: 0,
      broke: 0,
      heat: 0,
      aim: o.aim == null ? -0.6 : o.aim,
      dark: !!o.dark,
      name: '',
      shield: 0,
    });
    const oc = ctx,
      op = part;
    ctx = c;
    part = () => {};
    c.save();
    c.translate(x, feetY);
    c.scale(sc, sc);
    c.translate(0, -GROUND);
    try {
      drawWizard0(w, GROUND, null);
    } finally {
      c.restore();
      ctx = oc;
      part = op;
    }
  }
  function twinkle(c, x, y, r, a, col) {
    if (a <= 0) return;
    c.save();
    c.translate(x, y);
    c.globalAlpha *= a;
    c.fillStyle = col || '#fff6c0';
    starPath(c, r, r * 0.28, 4);
    c.fill();
    c.restore();
  }

  /* ----- scroll: closed state = a real rolled parchment ----- */
  const _scroll = drawRelicScroll;
  drawRelicScroll = function (c, R) {
    if (R.st !== 0) return _scroll(c, R);
    const t = R.t;
    rlText(c, 'Un parchemin magique…', 500, 70, 40, '#ffe9b0');
    const cy = 330 + Math.sin(t * 1.6) * 6,
      H = 250,
      top = cy - H / 2,
      bot = cy + H / 2;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(500, cy, 10, 500, cy, 260);
    g.addColorStop(0, `rgba(255,210,120,${0.2 + 0.1 * Math.sin(t * 3)})`);
    g.addColorStop(1, 'rgba(255,180,60,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(500, cy, 260, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.5 + i / 4) % 1;
      twinkle(
        c,
        [380, 620, 410, 600][i],
        [cy - 90, cy - 40, cy + 80, cy + 110][i] - k * 20,
        5 + 6 * Math.sin(k * Math.PI),
        Math.sin(k * Math.PI)
      );
    }
    // wooden rod through the roll
    c.beginPath();
    c.roundRect(487, top - 30, 26, H + 60, 12);
    c.fillStyle = '#8a5a2a';
    c.fill();
    ol(c, 4);
    for (const y of [top - 34, bot + 34]) {
      c.beginPath();
      c.arc(500, y, 15, 0, TAU);
      c.fillStyle = '#f0c040';
      c.fill();
      ol(c, 4);
      c.fillStyle = 'rgba(255,255,255,.6)';
      c.beginPath();
      c.arc(495, y - 5, 4.5, 0, TAU);
      c.fill();
    }
    // the paper roll (cylinder)
    const pg = c.createLinearGradient(452, 0, 548, 0);
    pg.addColorStop(0, '#c8a870');
    pg.addColorStop(0.3, '#fff4dc');
    pg.addColorStop(0.6, '#f4e4c0');
    pg.addColorStop(1, '#b89660');
    c.beginPath();
    c.moveTo(452, top);
    c.lineTo(452, bot);
    c.ellipse(500, bot, 48, 12, 0, Math.PI, 0, true);
    c.lineTo(548, top);
    c.closePath();
    c.fillStyle = pg;
    c.fill();
    ol(c, 4);
    // free edge of the paper
    c.beginPath();
    c.moveTo(532, top + 10);
    c.quadraticCurveTo(536, cy, 531, bot - 4);
    c.strokeStyle = '#c8a870';
    c.lineWidth = 2.5;
    c.stroke();
    // top end: spiral of rolled paper
    c.beginPath();
    c.ellipse(500, top, 48, 12, 0, 0, TAU);
    c.fillStyle = '#f4e4c0';
    c.fill();
    ol(c, 4);
    c.strokeStyle = '#b08a50';
    c.lineWidth = 2;
    for (const r of [36, 25, 15]) {
      c.beginPath();
      c.ellipse(500, top, r, r * 0.25, 0, Math.PI * 0.1, Math.PI * 1.8);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(500, top, 10, 3.5, 0, 0, TAU);
    c.fillStyle = '#8a5a2a';
    c.fill();
    // bow tails
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(500 + s * 6, cy + 20);
      c.lineTo(500 + s * 40, cy + 96);
      c.lineTo(500 + s * 26, cy + 88);
      c.lineTo(500 + s * 18, cy + 102);
      c.lineTo(500 + s * 18 - s * 6, cy + 24);
      c.closePath();
      c.fillStyle = '#c83040';
      c.fill();
      ol(c, 3);
    }
    // ribbon around the roll
    c.beginPath();
    c.moveTo(450, cy - 17);
    c.quadraticCurveTo(500, cy - 7, 550, cy - 17);
    c.lineTo(550, cy + 13);
    c.quadraticCurveTo(500, cy + 23, 450, cy + 13);
    c.closePath();
    c.fillStyle = '#c83040';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(255,150,150,.45)';
    c.fillRect(440, cy - 20, 120, 9);
    c.fillStyle = 'rgba(40,0,20,.25)';
    c.fillRect(530, cy - 20, 30, 50);
    c.restore();
    ol(c, 3);
    // big round wax seal
    c.save();
    c.translate(500, cy);
    c.rotate(Math.sin(t * 5) * 0.06);
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        r = i % 2 ? 44 : 50;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    c.fillStyle = '#b82030';
    c.fill();
    ol(c, 4);
    c.beginPath();
    c.arc(0, 0, 33, 0, TAU);
    c.fillStyle = '#8a141a';
    c.fill();
    c.strokeStyle = '#d84050';
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = 'rgba(255,180,180,.35)';
    c.beginPath();
    c.ellipse(-22, -24, 10, 5, -0.7, 0, TAU);
    c.fill();
    c.fillStyle = '#ffd070';
    starPath(c, 19, 8, 5);
    c.fill();
    c.strokeStyle = '#7a3a10';
    c.lineWidth = 2;
    c.stroke();
    if (R.hits) {
      c.strokeStyle = '#2a0606';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(-32, -8);
      c.lineTo(-6, 4);
      c.lineTo(10, -14);
      c.lineTo(34, 6);
      c.stroke();
    }
    c.restore();
    c.restore();
  };

  /* ----- wand: the chest really opens ----- */
  function relicChest(c, open, t) {
    // same chest design as the pickup chest (scaled), open: 0..1 (lid flips back)
    const lw = 1.6;
    const dome = () => {
      c.beginPath();
      c.moveTo(-38, -36);
      c.lineTo(-38, -46);
      c.quadraticCurveTo(-38, -62, 0, -62);
      c.quadraticCurveTo(38, -62, 38, -46);
      c.lineTo(38, -36);
      c.closePath();
    };
    const band = (x, y0, y1) => {
      c.beginPath();
      c.rect(x - 3.5, y0, 7, y1 - y0);
      c.fillStyle = '#f0c040';
      c.fill();
      ol(c, lw);
      c.fillStyle = '#9a6a10';
      for (let y = y0 + 4; y < y1 - 2; y += 9) {
        c.beginPath();
        c.arc(x, y, 1.2, 0, TAU);
        c.fill();
      }
    };
    const f = open >= 0.5 ? (open - 0.5) * 2 : 0;
    if (open >= 0.5) {
      // inside face of the lid, tilted back
      const ht = 22 * f;
      c.beginPath();
      c.moveTo(-38, -38);
      c.lineTo(-30, -38 - ht);
      c.quadraticCurveTo(0, -42 - ht, 30, -38 - ht);
      c.lineTo(38, -38);
      c.closePath();
      c.fillStyle = '#5a2a10';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#8a2040';
      c.fillRect(-30, -38 - ht + 5, 60, ht);
      c.restore();
      ol(c, lw * 1.8);
      for (const x of [-24, 24]) {
        c.beginPath();
        c.moveTo(x - 3.5, -38);
        c.lineTo(x * 0.8 - 3, -38 - ht);
        c.lineTo(x * 0.8 + 3, -38 - ht);
        c.lineTo(x + 3.5, -38);
        c.closePath();
        c.fillStyle = '#f0c040';
        c.fill();
        ol(c, lw);
      }
    }
    // body
    c.beginPath();
    c.roundRect(-36, -38, 72, 38, 5);
    c.fillStyle = '#8a4a20';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = 'rgba(26,16,48,.2)';
    c.fillRect(-40, -12, 80, 14);
    c.strokeStyle = '#6a3414';
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(-36, -25);
    c.lineTo(36, -25);
    c.moveTo(-36, -12);
    c.lineTo(36, -12);
    c.stroke();
    c.restore();
    c.beginPath();
    c.roundRect(-36, -38, 72, 38, 5);
    ol(c, lw * 1.8);
    if (open >= 0.5) {
      // dark interior with a velvet cushion
      c.beginPath();
      c.roundRect(-34, -44, 68, 12, 4);
      c.fillStyle = '#2a1408';
      c.fill();
      ol(c, lw * 1.4);
      c.beginPath();
      c.ellipse(0, -36, 24, 5, 0, Math.PI, 0);
      c.fillStyle = '#8a2040';
      c.fill();
      c.fillStyle = 'rgba(255,150,180,.35)';
      c.beginPath();
      c.ellipse(-4, -39, 12, 1.6, 0, 0, TAU);
      c.fill();
      // warm light rising out of the mouth
      c.save();
      c.globalCompositeOperation = 'lighter';
      const mg = c.createRadialGradient(0, -40, 2, 0, -40, 34);
      mg.addColorStop(0, 'rgba(255,208,112,.45)');
      mg.addColorStop(1, 'rgba(255,208,112,0)');
      c.fillStyle = mg;
      c.beginPath();
      c.ellipse(0, -44, 36, 18, 0, 0, TAU);
      c.fill();
      c.restore();
    }
    band(-24, open >= 0.5 ? -36 : -59.5, -1.5);
    band(24, open >= 0.5 ? -36 : -59.5, -1.5);
    if (open < 0.5) {
      c.save();
      c.translate(0, -36);
      c.scale(1, 1 - open * 2);
      c.translate(0, 36);
      dome();
      c.fillStyle = '#a85a2a';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = 'rgba(255,210,150,.35)';
      c.beginPath();
      c.ellipse(-8, -56, 22, 4, 0, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(26,16,48,.2)';
      c.fillRect(-40, -42, 80, 8);
      c.restore();
      dome();
      ol(c, lw * 1.8);
      band(-24, -59.5, -38);
      band(24, -59.5, -38);
      c.restore();
      c.beginPath();
      c.rect(-38, -39, 76, 5);
      c.fillStyle = '#f0c040';
      c.fill();
      ol(c, lw);
    }
    // keyhole plate
    const ky = open >= 0.5 ? -36 : -44;
    c.beginPath();
    c.roundRect(-7, ky, 14, 17, 3);
    c.fillStyle = '#ffd860';
    c.fill();
    ol(c, lw * 1.2);
    c.fillStyle = '#2a1408';
    c.beginPath();
    c.arc(0, ky + 5.5, 2.4, 0, TAU);
    c.fill();
    c.fillRect(-1.2, ky + 6, 2.4, 6);
  }
  drawRelicWand = function (c, R) {
    const t = R.t,
      fall = Math.min(1, t / 0.7),
      by = R.st === 0 ? -200 + 670 * (1 - Math.pow(1 - fall, 2)) : 470;
    const bounce = t > 0.7 && t < 1 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * -18 : 0;
    rlText(
      c,
      R.st >= 1 ? R.wd.n : 'Un coffre au trésor !',
      500,
      70,
      R.st >= 1 ? 40 : 34,
      '#ffd76e'
    );
    const lid = R.st >= 1 ? Math.min(1, R.t2 * 3 + (R.st > 1 ? 1 : 0)) : 0;
    c.save();
    c.translate(500, by + bounce);
    // floor shadow (squashes on the bounce)
    if (fall >= 1) {
      const k = 1 + bounce / 60;
      c.fillStyle = 'rgba(0,0,0,.35)';
      c.beginPath();
      c.ellipse(0, 44 - bounce, 125 * k, 14 * k, 0, 0, TAU);
      c.fill();
    }
    if (R.st === 0 && t > 0.8) {
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(0, -50, 10, 0, -50, 200);
      g.addColorStop(0, `rgba(255,208,112,${0.25 + 0.1 * Math.sin(t * 5)})`);
      g.addColorStop(1, 'rgba(255,208,112,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, -50, 200, 0, TAU);
      c.fill();
      c.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.6 + i / 4) % 1;
        twinkle(
          c,
          [-150, 140, -90, 110][i],
          [-120, -150, -190, -60][i] - k * 20,
          6 + 7 * Math.sin(k * Math.PI),
          Math.sin(k * Math.PI)
        );
      }
    }
    if (lid > 0.5) {
      // golden light shaft out of the chest
      c.globalCompositeOperation = 'lighter';
      const lg = c.createLinearGradient(0, -80, 0, -340);
      lg.addColorStop(0, 'rgba(255,220,130,.4)');
      lg.addColorStop(1, 'rgba(255,220,130,0)');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(-95, -85);
      c.lineTo(95, -85);
      c.lineTo(150, -340);
      c.lineTo(-150, -340);
      c.closePath();
      c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    c.save();
    c.translate(0, 40);
    c.scale(2.9, 2.9);
    relicChest(c, lid, t);
    c.restore();
    c.restore();
    // the wand rises out of the chest, spins, then flies to your wizard (unchanged)
    if (R.st >= 1) {
      const k = R.st === 1 ? Math.min(1, R.t2 / 1.2) : 1,
        e = 1 - Math.pow(1 - k, 3);
      let x = 500,
        y = 400 - 175 * e,
        rot = R.st === 1 ? (1 - e) * 8 - 0.3 * e : Math.sin(t * 1.5) * 0.1 - 0.3,
        sc = 2.6 + 0.8 * e;
      if (R.st === 3) {
        const f = Math.min(1, R.t2 / 0.8);
        x += -420 * f * f;
        y += -260 * f;
        sc *= 1 - 0.7 * f;
        rot += f * 6;
      }
      c.save();
      c.translate(x, y + Math.sin(t * 2.5) * 6);
      c.rotate(rot);
      c.scale(sc, sc);
      c.translate(-19, 0);
      paintWand(c, R.wd.id, '#c39bff', t, false);
      c.restore();
      if (Math.random() < 0.5)
        RL.parts.push({
          x: x + rnd(-60, 60),
          y: y + rnd(-60, 60),
          vx: 0,
          vy: -40,
          l: 0.8,
          ml: 0.8,
          s: rnd(2, 4),
          c: '#fff3b0',
          g: 0,
        });
      if (R.st >= 2) {
        rlWrap(c, R.wd.d, 500, 560, 760, 30, 22, '#fff1d6');
        rlText(
          c,
          '+' + R.wd.mana + ' de magie pour ton cercle',
          500,
          620,
          26,
          '#9fe3ff',
          '900 26px Nunito, sans-serif'
        );
      }
    }
  };

  /* ----- codex: open pages with a magic circle and coloured rules ----- */
  const _codex = drawRelicCodex;
  // after the end credits (showCodexUnlock, menu.js): one more line, « back home »
  drawRelicCodex = function (c, R) {
    codexPages(c, R);
    if (!RL.lore) return;
    c.save();
    c.globalAlpha = Math.min(1, R.t * 1.5);
    rlWrap(
      c,
      'De retour à la maison, Titi retrouve enfin son vrai grimoire : le Codex Interdit !',
      500,
      110,
      980,
      24,
      19,
      '#ffe7a8'
    );
    c.restore();
  };
  function codexPages(c, R) {
    const t = R.t,
      open = R.st >= 1 ? Math.min(1, R.t2 / 1 + (R.st > 1 ? 1 : 0)) : 0,
      fl = Math.sin(t * 1.6) * 8;
    if (open < 0.5) return _codex(c, R);
    rlText(c, 'Le Codex Interdit', 500, 70, 40, '#e0c2ff');
    const sp = Math.min(1, (open - 0.5) * 2);
    c.save();
    c.translate(500, 330 + fl);
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + t * 0.6,
        r = 200 + Math.sin(t * 3 + i) * 14,
        x = Math.cos(a) * r,
        y = Math.sin(a) * r * 0.8;
      const fg = c.createRadialGradient(x, y, 2, x, y, 50);
      fg.addColorStop(0, 'rgba(176,77,255,.3)');
      fg.addColorStop(1, 'rgba(80,0,160,0)');
      c.fillStyle = fg;
      c.beginPath();
      c.arc(x, y, 50, 0, TAU);
      c.fill();
    }
    // violet glow from the spine
    const sg = c.createRadialGradient(0, 0, 10, 0, 0, 260);
    sg.addColorStop(0, `rgba(176,122,255,${0.28 + 0.06 * Math.sin(t * 3)})`);
    sg.addColorStop(1, 'rgba(176,122,255,0)');
    c.fillStyle = sg;
    c.beginPath();
    c.arc(0, 0, 260, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    // cover + pages
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.beginPath();
      c.moveTo(0, -182);
      c.quadraticCurveTo(135 * sp, -208, 262 * sp, -180);
      c.lineTo(262 * sp, 184);
      c.quadraticCurveTo(135 * sp, 158, 0, 184);
      c.closePath();
      c.fillStyle = '#3a1260';
      c.fill();
      ol(c, 5);
      const page = () => {
        c.beginPath();
        c.moveTo(0, -170);
        c.quadraticCurveTo(130 * sp, -198, 250 * sp, -170);
        c.lineTo(250 * sp, 170);
        c.quadraticCurveTo(130 * sp, 142, 0, 170);
        c.closePath();
      };
      // page stack edges
      c.save();
      c.translate(0, 6);
      page();
      c.fillStyle = '#c8b08a';
      c.fill();
      ol(c, 3);
      c.restore();
      page();
      c.fillStyle = '#efe0c0';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = 'rgba(160,120,70,.25)';
      c.fillRect(215 * sp, -220, 60, 440);
      c.fillStyle = 'rgba(90,40,120,.18)';
      c.fillRect(0, -220, 22 * sp, 440);
      c.restore();
      page();
      ol(c, 4);
      c.restore();
    }
    // broken chains hanging from the cover corners
    for (const s of [-1, 1]) {
      const x0 = s * (262 * sp + 10),
        sw = Math.sin(t * 2 + s) * 0.12;
      c.save();
      c.translate(x0, -150);
      c.rotate(sw);
      for (let i = 0; i < 6; i++) {
        const y = 14 + i * 20;
        c.beginPath();
        if (i % 2) c.ellipse(0, y, 3, 11, 0, 0, TAU);
        else c.ellipse(0, y, 8, 12, 0, 0, TAU);
        c.lineWidth = 9;
        c.strokeStyle = O;
        c.stroke();
        c.lineWidth = 5;
        c.strokeStyle = '#9aa3b5';
        c.stroke();
      }
      // the broken last link
      c.beginPath();
      c.arc(0, 140, 10, -0.3, Math.PI + 0.9);
      c.lineWidth = 9;
      c.strokeStyle = O;
      c.stroke();
      c.lineWidth = 5;
      c.strokeStyle = '#9aa3b5';
      c.stroke();
      c.restore();
    }
    // left page: a magic circle diagram with glowing glyphs
    if (sp > 0.5) {
      const a = Math.min(1, (sp - 0.5) * 2);
      c.save();
      c.globalAlpha = a;
      c.translate(-125 * sp, -8);
      c.rotate(t * 0.15);
      c.strokeStyle = 'rgba(176,122,255,.25)';
      c.lineWidth = 10;
      c.beginPath();
      c.arc(0, 0, 80, 0, TAU);
      c.stroke();
      c.strokeStyle = '#6a3aa0';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 80, 0, TAU);
      c.moveTo(60, 0);
      c.arc(0, 0, 60, 0, TAU);
      c.stroke();
      c.beginPath();
      for (const o of [-Math.PI / 2, Math.PI / 2])
        for (let i = 0; i <= 3; i++) {
          const an = o + (i * TAU) / 3;
          i
            ? c.lineTo(Math.cos(an) * 60, Math.sin(an) * 60)
            : c.moveTo(Math.cos(an) * 60, Math.sin(an) * 60);
        }
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = '#8a4ad0';
      c.font = '900 15px serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      for (let i = 0; i < 10; i++) {
        const an = (i / 10) * TAU;
        c.save();
        c.translate(Math.cos(an) * 70, Math.sin(an) * 70);
        c.rotate(an + Math.PI / 2);
        c.fillText(CX_GLYPH[(i * 3) % CX_GLYPH.length], 0, 0);
        c.restore();
      }
      c.fillStyle = '#ffb040';
      starPath(c, 9, 4, 5);
      c.fill();
      c.restore();
      // right page: rules as coloured blocks, like code
      c.save();
      c.globalAlpha = a;
      const rows = [
        [0, 'QUAND', '#ffb040', 110],
        [1, 'ET', '#8ac8ff', 80],
        [1, 'NON', '#ff6a8a', 60],
        [0, 'TANT QUE', '#ffb040', 70],
        [1, 'OU', '#8ac8ff', 90],
        [2, '', '', 100],
      ];
      c.font = '900 13px Nunito, sans-serif';
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      rows.forEach(([ind, s, col, bar], i) => {
        const x = (40 + ind * 18) * sp,
          y = -120 + i * 46;
        let bx = x;
        if (s) {
          const tw = c.measureText(s).width + 14;
          c.beginPath();
          c.roundRect(x, y - 11, tw, 22, 6);
          c.fillStyle = col;
          c.fill();
          ol(c, 2);
          c.fillStyle = O;
          c.fillText(s, x + 7, y + 1);
          bx = x + tw + 8;
        }
        c.beginPath();
        c.roundRect(bx, y - 5, bar * sp, 10, 5);
        c.fillStyle = '#b8a07a';
        c.fill();
        c.beginPath();
        c.roundRect(bx + bar * sp + 6, y - 5, 26 * sp, 10, 5);
        c.fillStyle = '#c8b08a';
        c.fill();
      });
      c.restore();
    }
    // runes orbiting
    c.font = '900 30px serif';
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + t * 0.8,
        r = 140 + 215 * sp + Math.sin(t * 2 + i) * 10;
      c.fillStyle = i % 3 ? '#e0c2ff' : '#ffd76e';
      c.fillText(CX_GLYPH[(i * 7) % CX_GLYPH.length], Math.cos(a) * r, Math.sin(a) * r * 0.6);
    }
    c.restore();
    if (R.st >= 2) {
      rlWrap(
        c,
        'Écris des règles (QUAND, TANT QUE, ET, OU, NON…) pour contrôler chacune de tes boules.',
        500,
        575,
        800,
        30,
        22,
        '#f0e6ff'
      );
      rlText(
        c,
        'Ouvre ton grimoire : onglet 📕 Codex',
        500,
        638,
        24,
        '#ffd76e',
        '900 24px Nunito, sans-serif'
      );
    }
  }

  /* ----- dark: the black mage is Titi's own dark form ----- */
  // same scene, with the old triangle mage swapped for Titi's dark form (drawWizard0, w.dark)
  drawDarkMage = function (c, e) {
    c.save();
    c.globalAlpha = Math.min(1, e * 1.4);
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(500, 380, 10, 500, 380, 190);
    g.addColorStop(0, 'rgba(200,120,255,.32)');
    g.addColorStop(1, 'rgba(176,77,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(500, 380, 190, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
    const fy = 500 - e * 20,
      sc = 0.9 + e * 1.1,
      cw = Math.sin(G.time * 3) * 5;
    drawTiti(c, 500, fy, sc, { dark: true, aim: -0.7 });
    // violet rim light on the cape's left edge so it does not melt into the dark
    c.save();
    c.translate(500, fy);
    c.scale(sc, sc);
    c.beginPath();
    c.moveTo(-13, -80);
    c.quadraticCurveTo(-45.5 - cw, -46, -53.5 - cw * 1.6, 0);
    c.strokeStyle = '#b07aff';
    c.lineWidth = 1.1;
    c.lineCap = 'round';
    c.stroke();
    c.restore();
    c.restore();
  };
  /* ----- halo: a soft night-light, and Titi wearing it ----- */
  drawRelicHalo = function (c, R) {
    if (R.st === 0) return drawRelicHaloClosed(c, R); // the closed scene is the game's own (kept as it was)
    const t = R.t,
      k = R.st >= 1 ? Math.min(1, R.t2 / 1.2 + (R.st > 1 ? 1 : 0)) : 0,
      ke = 1 - Math.pow(1 - k, 3);
    rlText(
      c,
      R.st >= 1 ? 'L’AURÉOLE CÉLESTE' : 'Une lumière descend des Cieux…',
      500,
      70,
      R.st >= 1 ? 44 : 32,
      '#fff3b0'
    );
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(500, 330, 10, 500, 330, 330);
    g.addColorStop(0, `rgba(255,220,140,${0.14 + 0.04 * Math.sin(t * 2) + k * 0.06})`);
    g.addColorStop(1, 'rgba(255,220,140,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(500, 330, 330, 0, TAU);
    c.fill();
    c.restore();
    // feathers drifting down
    for (let i = 0; i < 10; i++) {
      const x = 160 + ((i * 97 + t * 30) % 680),
        y = ((i * 61 + t * 40) % 600) + 40;
      c.save();
      c.translate(x, y);
      c.rotate(Math.sin(t + i) * 0.6);
      c.fillStyle = 'rgba(255,250,235,.55)';
      c.beginPath();
      c.moveTo(-14, 0);
      c.quadraticCurveTo(0, -6, 14, 0);
      c.quadraticCurveTo(0, 6, -14, 0);
      c.fill();
      c.strokeStyle = 'rgba(220,210,240,.6)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(-14, 0);
      c.lineTo(12, 0);
      c.stroke();
      c.restore();
    }
    // Titi (the game's own drawing) once the halo is caught
    const FY = 560,
      SC = 2;
    if (R.st >= 1) {
      c.save();
      c.globalAlpha = Math.min(1, k * 2.5);
      drawTiti(c, 500, FY, SC, { aim: -0.6 });
      c.globalCompositeOperation = 'lighter';
      const tg = c.createRadialGradient(470, FY - 150 * SC, 4, 470, FY - 150 * SC, 70);
      tg.addColorStop(0, 'rgba(255,224,138,.09)');
      tg.addColorStop(1, 'rgba(255,224,138,0)');
      c.fillStyle = tg;
      c.beginPath();
      c.arc(470, FY - 150 * SC, 70, 0, TAU);
      c.fill();
      c.restore();
    }
    // the halo: from the middle of the screen to above Titi's hat
    const hx = R.st >= 1 ? 500 - 12 * ke : 500,
      hy =
        R.st >= 1
          ? 330 + (FY - 184 * SC - 330) * ke + Math.sin(t * 2) * 3 * ke
          : 330 + Math.sin(t * 1.5) * 10,
      sc = R.st >= 1 ? 1 - ke * 0.45 : 1;
    c.save();
    c.translate(hx, hy);
    c.scale(sc, sc);
    // soft night-light glow (dim)
    c.save();
    c.scale(1, 0.34);
    c.globalCompositeOperation = 'lighter';
    const hg = c.createRadialGradient(0, 0, 60, 0, 0, 170);
    hg.addColorStop(0, `rgba(255,216,106,${0.26 + 0.06 * Math.sin(t * 3)})`);
    hg.addColorStop(1, 'rgba(255,216,106,0)');
    c.fillStyle = hg;
    c.beginPath();
    c.arc(0, 0, 170, 0, TAU);
    c.fill();
    c.restore();
    // the ring itself
    c.beginPath();
    c.ellipse(0, 0, 110, 26, 0, 0, TAU);
    c.lineWidth = 15;
    c.strokeStyle = 'rgba(26,16,48,.55)';
    c.stroke();
    c.lineWidth = 10;
    c.strokeStyle = '#ffe08a';
    c.stroke();
    c.beginPath();
    c.ellipse(0, -2, 106, 23, 0, Math.PI * 1.05, Math.PI * 1.95);
    c.lineWidth = 3;
    c.strokeStyle = '#fff6d8';
    c.stroke();
    c.restore();
    for (let i = 0; i < 3; i++) {
      const kk = (t * 0.5 + i / 3) % 1,
        a = i * 2.1 + t * 0.3;
      twinkle(
        c,
        hx + Math.cos(a) * 120 * sc,
        hy + Math.sin(a) * 30 * sc - kk * 16,
        4 + 5 * Math.sin(kk * Math.PI),
        0.8 * Math.sin(kk * Math.PI)
      );
    }
    if (R.st >= 1 && Math.random() < 0.25)
      RL.parts.push({
        x: rnd(300, 700),
        y: rnd(150, 520),
        vx: rnd(-20, 20),
        vy: rnd(-80, -20),
        l: 1.2,
        ml: 1.2,
        s: rnd(2, 3.5),
        c: Math.random() < 0.5 ? '#fff3b0' : '#ffe8c0',
        g: 0,
      });
    if (R.st >= 2)
      rlWrap(
        c,
        'Le Séraphin est vaincu. Ton sorcier porte désormais son auréole, sur la carte comme au combat.',
        500,
        598,
        700,
        30,
        22,
        '#fff6dc'
      );
  };

  /* ----- hard: seal centred on the blood moon, glowing fissures ----- */
  drawRelicHard = function (c, R) {
    const t = R.t;
    rlText(
      c,
      R.st >= 1 ? 'MODE DIFFICILE' : 'Un sceau scellé de sang…',
      500,
      70,
      R.st >= 1 ? 46 : 34,
      R.st >= 1 ? '#ff4a4a' : '#ff9a9a'
    );
    const brk = R.st >= 1 ? Math.min(1, R.t2 / 0.8 + (R.st > 1 ? 1 : 0)) : 0;
    const my = 380 - 80 * brk; // moon centred on the seal, then rises to its open-state place
    c.save();
    c.globalCompositeOperation = 'lighter';
    const mg = c.createRadialGradient(500, my, 40, 500, my, 300);
    mg.addColorStop(0, 'rgba(255,60,40,.5)');
    mg.addColorStop(1, 'rgba(120,0,0,0)');
    c.fillStyle = mg;
    c.beginPath();
    c.arc(500, my, 300, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = '#a01818';
    c.beginPath();
    c.arc(500, my, 190, 0, TAU);
    c.fill();
    if (brk < 1) {
      c.strokeStyle = `rgba(255,48,48,${0.4 * (1 - brk)})`;
      c.lineWidth = 8;
      c.stroke();
    }
    c.fillStyle = 'rgba(60,0,0,.4)';
    for (const [x, y, r] of [
      [-70, -60, 30],
      [60, 30, 40],
      [-30, 70, 22],
    ]) {
      c.beginPath();
      c.arc(500 + x, my + y, r, 0, TAU);
      c.fill();
    }
    // the stone seal, in pieces once broken
    const pieces = 8;
    for (let i = 0; i < pieces; i++) {
      const a0 = (i / pieces) * TAU,
        a1 = ((i + 1) / pieces) * TAU,
        am = (a0 + a1) / 2,
        off = brk * (160 + i * 20);
      c.save();
      c.translate(500 + Math.cos(am) * off, 380 + Math.sin(am) * off + brk * brk * 200);
      c.rotate(brk * (i % 2 ? 1 : -1) * 1.5);
      c.globalAlpha = 1 - brk * 0.9;
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 140, a0, a1);
      c.closePath();
      c.fillStyle = '#5a5068';
      c.fill();
      c.save();
      c.clip();
      c.strokeStyle = 'rgba(255,255,255,.14)';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, 0, 134, a0, a1);
      c.stroke();
      c.strokeStyle = 'rgba(26,16,48,.35)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 112, a0, a1);
      c.stroke();
      c.restore();
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 140, a0, a1);
      c.closePath();
      ol(c, 4);
      c.restore();
    }
    c.globalAlpha = 1;
    // skull
    c.save();
    c.translate(500, 380 - brk * 30);
    c.scale(1 + brk * 0.3, 1 + brk * 0.3);
    c.fillStyle = brk > 0 ? '#f2e6d0' : '#cfc8d8';
    c.beginPath();
    c.arc(0, -10, 62, Math.PI * 0.9, Math.PI * 2.1);
    c.lineTo(36, 50);
    c.lineTo(-36, 50);
    c.closePath();
    c.fill();
    ol(c, 4);
    const glow = R.st >= 1 ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
    c.fillStyle = glow ? `rgba(255,${(40 + 60 * glow) | 0},40,1)` : O;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(s * 24, -6, 16, 20, 0, 0, TAU);
      c.fill();
    }
    c.fillStyle = O;
    c.beginPath();
    c.moveTo(0, 14);
    c.lineTo(-8, 30);
    c.lineTo(8, 30);
    c.closePath();
    c.fill();
    for (let i = -2; i <= 2; i++) c.fillRect(i * 12 - 4, 38, 8, 14);
    c.restore();
    // glowing fissures to click (thick, tapering), and the ones already opened
    if (brk <= 0)
      for (const cr of R.cracks) {
        const L = cr.done ? 8 : 4,
          pts = [[cr.x, cr.y]];
        let x = cr.x,
          y = cr.y;
        for (let i = 0; i < L; i++) {
          x += Math.cos(cr.a + Math.sin(cr.seed + i) * 1.2) * 18;
          y += Math.sin(cr.a + Math.sin(cr.seed + i * 2) * 1.2) * 18;
          pts.push([x, y]);
        }
        const pul = 0.6 + 0.4 * Math.sin(t * 7 + cr.seed),
          w0 = cr.done ? 10 : 8;
        // soft glow under the fissure
        c.globalCompositeOperation = 'lighter';
        c.beginPath();
        pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = `rgba(255,80,40,${0.22 * pul + (cr.done ? 0.1 : 0)})`;
        c.lineWidth = 16;
        c.stroke();
        c.globalCompositeOperation = 'source-over';
        // tapering fissure
        const left = [],
          right = [];
        pts.forEach((p, i) => {
          const q = pts[Math.min(i + 1, pts.length - 1)],
            pp = pts[Math.max(i - 1, 0)],
            a = Math.atan2(q[1] - pp[1], q[0] - pp[0]) + Math.PI / 2,
            ww = (w0 * (1 - i / pts.length) + 0.6) / 2;
          left.push([p[0] + Math.cos(a) * ww, p[1] + Math.sin(a) * ww]);
          right.push([p[0] - Math.cos(a) * ww, p[1] - Math.sin(a) * ww]);
        });
        c.beginPath();
        left.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
        for (let i = right.length - 1; i >= 0; i--) c.lineTo(right[i][0], right[i][1]);
        c.closePath();
        c.fillStyle = cr.done ? '#ff3b3b' : `rgba(255,${(106 + 60 * pul) | 0},58,1)`;
        c.fill();
        c.strokeStyle = 'rgba(40,0,0,.6)';
        c.lineWidth = 1.5;
        c.stroke();
        if (!cr.done) {
          c.fillStyle = `rgba(255,140,80,${0.3 * pul})`;
          c.beginPath();
          c.arc(cr.x, cr.y, 14, 0, TAU);
          c.fill();
          c.save();
          c.translate(cr.x, cr.y);
          c.rotate(t * 2);
          c.fillStyle = '#ffe0b0';
          starPath(c, 8 + pul * 3, 2.5, 4);
          c.fill();
          c.restore();
        }
      }
    if (R.st >= 1 && Math.random() < 0.3) {
      const x = rnd(100, 900);
      RL.parts.push({ x, y: -10, vx: 0, vy: 600, l: 1.2, ml: 1.2, s: 3, c: '#ff4a4a', g: 0 });
    }
    if (R.st >= 2) {
      rlWrap(
        c,
        'Rejoue l’aventure avec des monstres 3 à 5 fois plus résistants. Les étoiles du mode Difficile sont comptées à part.',
        500,
        575,
        800,
        30,
        22,
        '#ffe0e0'
      );
      rlText(
        c,
        'Active-le sur la carte de l’aventure 💀',
        500,
        638,
        24,
        '#ff8a8a',
        '900 24px Nunito, sans-serif'
      );
    }
  };
})();
