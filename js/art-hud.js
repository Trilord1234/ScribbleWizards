/* Scribble Wizards — art-hud.js
   5.0.0: the in-level HUD made readable on phones (scaled HUD, chips, tip, boss bar, quit confirmation, portrait layout). */
/* ---------- art: hud ---------- */
// The in-level HUD, readable on phones: it grows when the arena is small (hearts, chips, tip box, boss bar, combo,
// banner, damage numbers, shield button); no info block (the wave tab says the wave); « Tir rapide » and « Soin dans »
// chips; the texts of the fight are not drawn behind the menus; the level tip sits beside the Grimoire button and says
// « Touche » on a touch screen; a defeat gives a hint for the level; French spacing (« ! » never alone); the bonus
// games ask « Quitter le jeu ? »; bigger touch targets; in portrait the ☰ moves beside the circle and the menus cover
// the screen. HUDX.k() is the HUD scale (read by the kids gameplay section).
// drawHUD, drawStarBtn, drawComboAndBoss, render, txt, showScr, showResult, startLevel, update and bonusQuit are wrapped.
const HUDX = {};
(function () {
  'use strict';
  const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
  const noop = () => {};

  /* ---- the HUD scale: 1 on a computer; bigger when the arena is small on screen (phone: ×1.3–1.4, portrait: ×2) ---- */
  let kCache = 1,
    kAt = 0;
  function hudK() {
    const t = performance.now();
    if (t - kAt > 400) {
      kAt = t;
      const w = cvs.clientWidth || cvs.getBoundingClientRect().width || W;
      // the base HUD writes in 24 px (logical); keep it at ≥ 14 screen px
      const portrait = innerHeight > innerWidth;
      // (in portrait the arena is a thin band: the HUD grows less, or it would cover it)
      kCache = cl(14 / (24 * (w / W)), 1, portrait ? 1.6 : 2);
      document.body.classList.toggle('hud-portrait', portrait && kCache > 1.3);
    }
    return kCache;
  }
  HUDX.k = hudK;
  // the left text block: a little bigger still (its smallest line is 16 px)
  const hudKL = () => cl((hudK() * 16) / 14, 1, innerHeight > innerWidth ? 1.7 : 2.2);
  let bannerLive = null; // (the banner, while render() has it put aside to draw it bigger)
  const touch = () => {
    try {
      return (
        (typeof bgDevice === 'function' && bgDevice() === 'phone') ||
        matchMedia('(pointer: coarse)').matches
      );
    } catch (e) {
      return false;
    }
  };
  // the book button (DOM), to keep the tip box out of it
  let bookR = null,
    bookAt = 0;
  function bookLeft() {
    const t = performance.now();
    if (t - bookAt > 500) {
      bookAt = t;
      bookR = null;
      const b = document.getElementById('bookbtn');
      if (b && b.offsetParent && getComputedStyle(b).visibility !== 'hidden') {
        const r = b.getBoundingClientRect(),
          c = cvs.getBoundingClientRect();
        if (r.width > 0 && c.width > 0)
          bookR = { l: ((r.left - c.left) / c.width) * W, t: ((r.top - c.top) / c.height) * H };
      }
    }
    return bookR;
  }

  // the ☰ button (DOM), to keep the boss bar out of it when it moves left of the magic circle (portrait)
  let menuR = null,
    menuAt = 0;
  function menuLeft() {
    const t = performance.now();
    if (t - menuAt > 500) {
      menuAt = t;
      menuR = null;
      const b = document.getElementById('menubtn'),
        c = cvs.getBoundingClientRect();
      if (b && b.offsetParent && c.width > 0) {
        const r = b.getBoundingClientRect();
        menuR = ((r.left - c.left) / c.width) * W;
      }
    }
    return menuR;
  }
  // a pill behind a text block (contrast on bright skies: snow, the Heavens)
  function pill(x, y, w, h, r, a) {
    ctx.fillStyle = `rgba(12,8,32,${a == null ? 0.5 : a})`;
    rrect(ctx, x, y, w, h, r);
    ctx.fill();
  }
  const frTxt = s =>
    String(s)
      .replace(/ ([!?:;»])/g, '\u00a0$1')
      .replace(/« /g, '«\u00a0');
  // the level's tips speak of the mouse; on a touch screen they say « touche »
  const touchWords = s =>
    !touch()
      ? s
      : s
          .replace(/\bClique(z)? sur\b/g, 'Touche')
          .replace(/\bclique(z)? sur\b/g, 'touche')
          .replace(/\bCliquer\b/g, 'Toucher')
          .replace(/\bcliquer\b/g, 'toucher')
          .replace(/\bClique\b/g, 'Touche')
          .replace(/\bclique\b/g, 'touche')
          .replace(/\bclic\b/g, 'appui');

  /* ================= 1-5. the HUD of a level ================= */
  const inHUD = drawHUD;
  // 2. Trilord's choice: no info block (level name, waves, monsters) — the wave tab on the right says the wave.
  //    Only « Tir rapide » stays, as a small chip under the hearts while it lasts.
  // the small word chips (« Soin dans 7 s », « Tir rapide ! ») stay ≥ 11 screen px; in portrait they go under the hearts
  const chipK = () => {
    const w = cvs.clientWidth || W;
    return cl(11 / (17 * (w / W)), 1, 3);
  };
  const portraitHUD = () => document.body.classList.contains('hud-portrait');
  function leftBlock(k) {
    if (!G.level || G.bossCard || !(WZ[0].haste >= 0.5)) return;
    k = Math.max(k, chipK());
    const below = portraitHUD() && (G.healCd || 0) > G.time ? 36 : 0;
    ctx.save();
    ctx.translate(14, 72 * hudK() + 6);
    ctx.scale(k, k);
    ctx.translate(-14, -76 + below);
    const s = 'Tir rapide ! ' + Math.ceil(WZ[0].haste) + ' s',
      f = '900 18px Nunito, sans-serif';
    ctx.font = f;
    const w = ctx.measureText(s).width;
    pill(14, 76, w + 22, 30, 15, 0.45);
    outlined(s, 25, 97, '#ffb36b', f, 'left', 4);
    ctx.restore();
  }
  function healChip(k) {
    if (!((G.healCd || 0) > G.time)) return;
    const kc = Math.max(k, chipK()),
      port = portraitHUD();
    ctx.save();
    if (port) {
      // under the hearts
      ctx.translate(14, 72 * k + 6);
      ctx.scale(kc, kc);
      ctx.translate(-14, -32);
    } else {
      ctx.translate(14, 0);
      ctx.scale(k, k);
      ctx.translate(-14, 0);
    }
    const s = 'Soin dans ' + Math.ceil(G.healCd - G.time) + ' s',
      x = port ? 22 : 30 + G.maxHearts * 40 + 4;
    ctx.font = '800 17px Nunito, sans-serif';
    const w = ctx.measureText(s).width;
    pill(x - 8, 32, w + 16, 28, 14, 0.45);
    outlined(s, x, 52, '#ffb3c8', '800 17px Nunito, sans-serif', 'left', 3);
    ctx.restore();
  }
  function countdown(k) {
    if (!(G.nextT > 0 && !G.waveActive && !G.over)) return;
    const kk = Math.min(k, 1.7),
      bn = G.banner || bannerLive,
      b = bn && bn.l > 0 && bn.l < 3 ? 1 : 0;
    // under the banner while it is there, never on top of its second line
    const y = b ? 330 + 50 * (kk - 1) : H / 2 - 150;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.scale(kk, kk);
    const s = 'Prochaine vague dans ' + Math.ceil(G.nextT) + ' s';
    ctx.font = '900 32px Nunito, sans-serif';
    const w = ctx.measureText(s).width;
    pill(-w / 2 - 20, -36, w + 40, 50, 25, 0.4);
    outlined(s, 0, 0, '#fff', '900 32px Nunito, sans-serif', 'center', 6);
    ctx.restore();
  }
  function tipBox(k) {
    if (!(G.tipT > 0 && G.tip)) return;
    const a = Math.min(1, G.tipT, (9 - G.tipT) * 3);
    if (a <= 0) return;
    const kk = Math.min(k, 1.6),
      fs = 24 * kk,
      lh = 32 * kk,
      font = `800 ${fs}px Nunito, sans-serif`;
    // the room: the whole width, minus the book button (bottom right) when it is shown
    const bl = bookLeft();
    let L0 = 24,
      R0 = W - 24;
    if (bl && bl.t > H - 260) R0 = Math.min(R0, bl.l - 14);
    // never over the wizard: the widest free side of him
    try {
      const wx = WZ[0].x,
        wl = wx - 120,
        wr = wx + 120;
      if (wr > L0 && wl < R0) {
        const left = wl - L0,
          right = R0 - wr;
        if (right >= left) L0 = Math.max(L0, wr);
        else R0 = Math.min(R0, wl);
      }
    } catch (e) {}
    const avail = R0 - L0,
      bw0 = Math.min(820 * kk, avail),
      cx = W / 2 + bw0 / 2 <= R0 ? W / 2 : L0 + avail / 2;
    ctx.font = font;
    const words = touchWords(G.tip).split(' '),
      rows = [];
    let cur = '';
    const maxW = bw0 - 56 * kk;
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && cur) {
        rows.push(cur);
        cur = w;
      } else cur = t;
    }
    rows.push(cur);
    let tw = 0;
    for (const r of rows) tw = Math.max(tw, ctx.measureText(r).width);
    const bw = Math.min(bw0, Math.max(tw + 56 * kk, 420)),
      bh = 22 * kk + rows.length * lh,
      // as low as it goes: under the monsters' feet when it fits
      by = H - bh - 10 * kk,
      bx = cx - bw / 2;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(42,26,8,.9)';
    rrect(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    ctx.stroke();
    rows.forEach((r, i) =>
      outlined(
        frTxt(r),
        cx,
        by + 11 * kk + lh * (i + 0.5) + fs * 0.36,
        '#ffe7a8',
        font,
        'center',
        4
      )
    );
    ctx.restore();
  }

  // drawn by the inner HUD in the top left (the 3 lines, the heal and haste texts): dropped, drawn again by leftBlock
  function skipLeft(s, x, y, col, font, align) {
    if (align && align !== 'left') return false;
    const T = ctx.getTransform(),
      sx = (T.a * x + T.c * y + T.e) / scale,
      sy = (T.b * x + T.d * y + T.f) / scale;
    return sy < 300 && sx < 30 + G.maxHearts * 40 + 6;
  }
  let inStar = false;
  const inStarBtn = drawStarBtn;
  if (typeof inStarBtn === 'function')
    drawStarBtn = function () {
      inStar = true;
      try {
        return inStarBtn.apply(this, arguments);
      } finally {
        inStar = false;
      }
    };
  drawHUD = function () {
    if (typeof G === 'undefined' || G.mode !== 'arena' || G.sub !== 'adv' || !G.level)
      return inHUD.apply(this, arguments);
    const k = hudK();
    // 6. the shield / celestial-star button: a bigger target on a small screen (its hit test reads the same radius)
    if (typeof STARBTN !== 'undefined') STARBTN.r = Math.round(42 * Math.min(k, 1.35));
    const keep = { tipT: G.tipT, nextT: G.nextT },
      oOut = outlined,
      heartsW = 30 + G.maxHearts * 40 + 14;
    G.tipT = 0;
    G.nextT = 0;
    outlined = function (s, x, y, col, font, align, lw) {
      if (skipLeft(s, x, y, col, font, align)) return;
      // 6. the shield button's word (« Bouclier », « 3 s »…), as big as the rest
      if (inStar && k > 1.01 && typeof font === 'string')
        return oOut.call(
          this,
          s,
          x,
          y,
          col,
          font.replace(/(\d+)px/, (m, n) => Math.round(n * Math.min(k * 1.3, 2)) + 'px'),
          align,
          lw
        );
      return oOut.apply(this, arguments);
    };
    try {
      // pass A: everything (minus the left texts); the hearts too when the HUD is not scaled
      ctx.save();
      if (k > 1) {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.rect(0, 0, heartsW, 82);
        ctx.clip('evenodd');
      }
      inHUD.apply(this, arguments);
      ctx.restore();
      // pass B: the hearts alone (and anim_more2's breaking hearts), bigger
      if (k > 1) {
        const sv = { dc: drawCircle, dr: drawCodexRing, ds: drawStarBtn };
        drawCircle = noop;
        drawCodexRing = noop;
        drawStarBtn = noop;
        outlined = noop;
        try {
          ctx.save();
          ctx.translate(14, 0);
          ctx.scale(k, k);
          ctx.translate(-14, 0);
          ctx.beginPath();
          ctx.rect(0, 0, heartsW, 82);
          ctx.clip();
          inHUD.apply(this, arguments);
          ctx.restore();
        } finally {
          drawCircle = sv.dc;
          drawCodexRing = sv.dr;
          drawStarBtn = sv.ds;
        }
      }
    } finally {
      outlined = oOut;
      G.tipT = keep.tipT;
      G.nextT = keep.nextT;
    }
    try {
      healChip(k);
      leftBlock(hudKL());
      tipBox(k);
    } catch (e) {
      console.warn('hud', e);
    }
  };

  /* ================= 7. boss bar + combo: bigger on a small screen =================
     the combo is scaled around the top middle; the boss bar is drawn again with bigger writing but a width that
     stays between the hearts and the magic circle (same look as the game's own bar) */
  const inCB = drawComboAndBoss;
  function bossBar(k) {
    const b = G.boss;
    if (!b || b.dead || G.letterbox > 0 || G.bossCard || (G.sq && G.sq.k === 'bin')) return;
    const ml = document.body.classList.contains('hud-portrait') ? menuLeft() : null,
      D = EK[b.kind],
      heartsR = 14 + (30 + (G.maxHearts || 5) * 40) * hudK() + 24,
      right = ml != null ? Math.min(W - 190 - 70 - 20, ml - 20) : W - 190 - 70 - 20,
      half = Math.min(380, W / 2 - heartsR, right - W / 2),
      bx = W / 2 - half,
      bw = half * 2,
      nf = Math.round(30 * k),
      bh = Math.round(22 * Math.min(k, 1.3)),
      y = 10 + nf,
      r = Math.max(0, b.hp / b.max),
      A = b.boss && b.boss.arm;
    outlined(
      bossName(b) + (b.shielded ? '  (protégé)' : ''),
      W / 2,
      y,
      b.shielded ? '#c9a6ff' : hardSkin(b) ? '#ff8a9a' : '#fff',
      `900 ${nf}px "Cinzel Decorative", serif`,
      'center',
      6
    );
    const by = y + 8;
    ctx.fillStyle = 'rgba(10,6,30,.75)';
    rrect(ctx, bx - 4, by, bw + 8, bh + 8, (bh + 8) / 2);
    ctx.fill();
    b.hpShow = b.hpShow == null ? r : b.hpShow + (r - b.hpShow) * 0.05;
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    if (b.hpShow > r) {
      rrect(ctx, bx, by + 4, bw * b.hpShow, bh, bh / 2);
      ctx.fill();
    }
    const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    g.addColorStop(0, '#ff3b4a');
    g.addColorStop(1, D.col);
    ctx.fillStyle = g;
    if (r > 0.01) {
      rrect(ctx, bx, by + 4, Math.max(bh, bw * r), bh, bh / 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 3;
    rrect(ctx, bx - 4, by, bw + 8, bh + 8, (bh + 8) / 2);
    ctx.stroke();
    if (A && A.hp > 0) {
      const aw = bw * 0.55,
        ax = W / 2 - aw / 2,
        ay = by + bh + 14,
        ah = Math.round(10 * Math.min(k, 1.3));
      ctx.fillStyle = 'rgba(10,6,30,.75)';
      rrect(ctx, ax - 3, ay - 3, aw + 6, ah + 6, (ah + 6) / 2);
      ctx.fill();
      ctx.fillStyle = A.weak === 'fire' ? '#9fe3ff' : '#8a6a5a';
      rrect(ctx, ax, ay, (aw * A.hp) / A.max, ah, ah / 2);
      ctx.fill();
      const af = Math.round(21 * k);
      outlined(
        A.weak === 'fire' ? 'Armure de glace' : 'Croûte de lave',
        W / 2,
        ay + ah + af + 2,
        A.weak === 'fire' ? '#bff0ff' : '#ffb36b',
        `800 ${af}px Nunito, sans-serif`,
        'center',
        4
      );
    }
  }
  if (typeof inCB === 'function')
    drawComboAndBoss = function () {
      const k = Math.min(hudK(), 1.45);
      if (k <= 1.01) return inCB.apply(this, arguments);
      const lb = G.letterbox,
        boss = G.boss,
        cs = G.comboShow;
      // the combo, bigger (no boss, no cinema bars in this call)
      G.letterbox = 0;
      G.boss = null;
      try {
        ctx.save();
        ctx.translate(W / 2, 100);
        ctx.scale(k, k);
        ctx.translate(-W / 2, -100);
        if (boss && !boss.dead && boss.boss && boss.boss.arm && boss.boss.arm.hp > 0)
          ctx.translate(0, 30); // (under the armour bar)
        inCB.apply(this, arguments);
        ctx.restore();
      } finally {
        G.letterbox = lb;
        G.boss = boss;
      }
      try {
        bossBar(k);
      } catch (e) {}
      if (lb > 0) {
        // the cinema bars stay full width, over the rest as in the game
        G.boss = null;
        G.comboShow = null;
        try {
          inCB.apply(this, arguments);
        } finally {
          G.boss = boss;
          G.comboShow = cs;
        }
      }
    };

  /* ================= 8-9. render: nothing written behind the menus; the big banner scaled on a phone ================= */
  const inRender = render;
  const covered = () =>
    typeof menuEl !== 'undefined' && !menuEl.hidden && G.mode === 'arena' && G.sub !== 'menu';
  render = function () {
    const cov = covered(),
      k = Math.min(hudK(), 1.6),
      big = k > 1.01 && G.banner && G.sub !== 'menu';
    let sv = null,
      bn = null;
    if (cov) {
      sv = { banner: G.banner, tipT: G.tipT, combo: G.comboShow, nextT: G.nextT, card: G.bossCard };
      G.banner = null;
      G.tipT = 0;
      G.comboShow = null;
      G.nextT = 0;
      G.bossCard = null;
    } else if (big) {
      bn = G.banner;
      bannerLive = bn;
      G.banner = null;
    }
    try {
      return inRender.apply(this, arguments);
    } finally {
      if (sv) {
        G.banner = sv.banner;
        G.tipT = sv.tipT;
        G.comboShow = sv.combo;
        G.nextT = sv.nextT;
        G.bossCard = sv.card;
      }
      bannerLive = null;
      if (bn) {
        G.banner = bn;
        try {
          if (!(G.sq && G.sq.scene)) {
            const b = bn,
              a = Math.min(1, b.l * 1.5, (3 - b.l) * 4);
            ctx.save();
            ctx.setTransform(scale, 0, 0, scale, 0, 0);
            ctx.globalAlpha = Math.max(0, a);
            ctx.translate(W / 2, 230);
            ctx.scale(k, k);
            outlined(b.t, 0, 0, '#f6c453', '900 54px "Cinzel Decorative", serif', 'center', 8);
            outlined(b.sub, 0, 46, '#fff', '800 30px Nunito, sans-serif', 'center', 6);
            ctx.restore();
          }
        } catch (e) {}
      }
    }
  };

  /* ================= 10. damage numbers and floating words: readable on a phone ================= */
  const inTxt = txt;
  if (typeof inTxt === 'function')
    txt = function (x, y, s, c, size) {
      {
        const k = Math.min(hudK(), 1.45);
        if (k > 1.01)
          return inTxt.call(this, x, y, s, c, Math.round((size == null ? 30 : size) * k));
      }
      return inTxt.apply(this, arguments);
    };

  /* ================= 11. a clean frame under a menu opened in a level ================= */
  const inShow = showScr;
  showScr = function () {
    const r = inShow.apply(this, arguments);
    try {
      if (G.sub !== 'menu') G.needDraw = true;
    } catch (e) {}
    return r;
  };

  /* ================= 12-13. the result: French spacing, and a real hint after a defeat ================= */
  // a short hint for each level after a defeat: it names the monster, and makes sense on its own
  const LOSE_HINT = {
    l1: 'touche les Gloubis dès qu’ils arrivent, avant qu’ils touchent ton sorcier.',
    l2: 'un champignon qui éclate se coupe en deux petits : garde des tirs pour eux.',
    l3: 'les chauves-souris volent au-dessus des murs : vise en hauteur.',
    l4: 'le bouclier des gobelins bloque les tirs de face. La foudre, les bombes et les fantômes passent.',
    l5: 'le Roi Gloubi saute vers toi : tire sur ses boules de gelée pour les casser.',
    l6: 'le feu fait très mal aux yétis : mets une Flamme dans ton cercle.',
    l7: 'l’armure des chevaliers arrête les petites boules : il faut du lourd, comme la Montagne, la Flèche ou l’Éclair.',
    l8: 'les tirs traversent les Spectres : mets un Fantôme dans ton cercle.',
    l9: 'tout le monde arrive en même temps : une Bombe touche beaucoup de monstres d’un coup.',
    l10: 'le Grand Yéti lance des boules de neige : tire dessus pour les casser, ou lève ton bouclier.',
    l11: 'le feu ne fait rien aux diablotins : gèle-les avec un Flocon.',
    l12: 'un sort de glace bien lourd marche sur les diablotins et sur les chevaliers.',
    l13: 'la Flèche et l’Éclair traversent l’armure des chevaliers.',
    l14: 'élimine d’abord le chaman : il soigne les autres monstres.',
    l15: 'la glace fait très mal au dragon : mets un Flocon dans ton cercle.',
    l16: 'les monstres arrivent des deux côtés. Casse les yeux du Dévoreur pour toucher son cœur.',
    l17: 'lève ton bouclier (✦) contre les rayons du Séraphin.',
  };
  // the result's text says the badges already shown by the medals: short sentences instead
  const shortBadges = t =>
    t
      .replace(
        /Parfait, sans être touché une seule fois ! Badge « Intouchable » gagné !/,
        'Parfait, jamais touché ! Badge Intouchable !'
      )
      .replace(
        /Parfait, sans être touché une seule fois ! Badge « Intouchable » gagné \(déjà obtenu\)\./,
        'Parfait, jamais touché !'
      )
      .replace(
        /Bravo, touché une seule fois ! Finis-le sans être touché pour le badge « Intouchable »\./,
        'Bravo ! Sans être touché, tu gagnes le badge Intouchable.'
      )
      .replace(
        / ?Badge « Sang-froid » gagné : ta baguette n’a jamais explosé !/,
        ' Badge Sang-froid !'
      )
      .replace(/ ?Sang-froid : ta baguette n’a jamais explosé\./, '');
  const inRes = showResult;
  showResult = function (win) {
    const r = inRes.apply(this, arguments);
    try {
      const el = document.getElementById('res-sub');
      if (el && !win && G.level) {
        const h = LOSE_HINT[G.level.id];
        el.textContent =
          'Presque ! Les monstres ont gagné cette fois.' +
          (h ? ' Astuce : ' + h : '') +
          ' Change ton cercle et réessaie !';
      }
      if (el && win) el.textContent = shortBadges(el.textContent);
      if (el) el.textContent = frTxt(el.textContent);
    } catch (e) {}
    return r;
  };

  /* ================= 14. « Tir rapide » left over from the title screen's demo: not carried into a level ================= */
  const inStart = startLevel;
  startLevel = function () {
    try {
      WZ[0].haste = 0;
    } catch (e) {}
    return inStart.apply(this, arguments);
  };

  /* ================= 18. never a frame with a negative time =================
     hideMenu() sets last = performance.now(); the next frame's timestamp can be older than that (the frame began
     before the click's work ended), so update() got a negative dt: every timer « max(0, t - dt) » grew instead of
     shrinking — « Plus vite ! 0.0 s », a red flash, cinema bars and the hurt glow at the start of a level. */
  const inUpdate = update;
  if (typeof inUpdate === 'function')
    update = function (dt) {
      if (!(dt >= 0)) dt = 0;
      return inUpdate.call(this, dt);
    };

  /* ================= 15. mini-games: ✕ asks before quitting a game in progress ================= */
  document.addEventListener(
    'click',
    e => {
      const b = e.target && e.target.closest && e.target.closest('#bgquit');
      if (!b || typeof BG_ === 'undefined' || !BG_.on || !BG_.S) return;
      const S = BG_.S;
      if (S.st !== 'play' && S.st !== 'count' && S.st !== 'pause') return; // (rules or result: nothing to lose)
      e.stopImmediatePropagation();
      e.preventDefault();
      try {
        sfx('click');
      } catch (_) {}
      if (S.st !== 'pause') bgPanelPause();
      bgConfirm();
    },
    true
  );
  const inQuit = bonusQuit;
  let quitOK = false;
  if (typeof inQuit === 'function')
    bonusQuit = function () {
      const S = typeof BG_ !== 'undefined' && BG_.on && BG_.S,
        p = document.getElementById('bgpanel'),
        asking = p && !p.hidden && p.classList.contains('hudq');
      if (!quitOK && !asking && S && (S.st === 'play' || S.st === 'count' || S.st === 'pause')) {
        if (S.st !== 'pause') bgPanelPause();
        bgConfirm();
        return;
      }
      quitOK = false;
      if (p) p.classList.remove('hudq');
      return inQuit.apply(this, arguments);
    };
  const reallyQuit = () => {
    quitOK = true;
    bonusQuit();
  };
  function bgConfirm() {
    const p = document.getElementById('bgpanel');
    if (!p) return;
    p.textContent = '';
    p.hidden = false;
    p.classList.add('hudq');
    const h = document.createElement('h2'),
      tx = document.createElement('p'),
      row = document.createElement('div');
    h.textContent = 'Quitter le jeu ?';
    tx.textContent = 'Ta partie en cours sera perdue.';
    row.className = 'bgbtns';
    const mk = (t, f, cls) => {
      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'btn' + (cls ? ' ' + cls : '');
      x.textContent = t;
      x.addEventListener('click', () => {
        p.classList.remove('hudq');
        f();
      });
      row.append(x);
      return x;
    };
    const stay = mk(
      '▶ Non, je continue',
      () => {
        try {
          sfx('click');
        } catch (_) {}
        bgResume();
      },
      'primary'
    );
    mk('✕ Oui, je quitte', reallyQuit);
    p.append(h, tx, row);
    setTimeout(() => stay.focus(), 30);
  }

  /* ================= 22. the map in portrait: its buttons go into the empty bands above and below the strip =================
     The arena becomes the whole screen while the map is shown in portrait; the game's canvases and the map's canvas stay
     the same 16:9 strip in the middle (same size, so nothing is resized or redrawn); the buttons sit in the bands. */
  function mapPortrait() {
    let want = false;
    try {
      const vw = innerWidth,
        vh = innerHeight,
        band = (vh - vw * 0.5625) / 2;
      want =
        vh > vw * 1.2 &&
        band >= 120 &&
        typeof menuEl !== 'undefined' &&
        !menuEl.hidden &&
        menuEl.classList.contains('mapmode');
    } catch (e) {}
    if (document.body.classList.contains('hud-mapP') !== want)
      document.body.classList.toggle('hud-mapP', want);
  }
  HUDX.mapPortrait = mapPortrait;
  setInterval(mapPortrait, 300);
  addEventListener('resize', mapPortrait);
  showScr = (f =>
    function () {
      const r = f.apply(this, arguments);
      try {
        mapPortrait();
      } catch (e) {}
      return r;
    })(showScr);
  hideMenu = (f =>
    function () {
      const r = f.apply(this, arguments);
      try {
        mapPortrait();
      } catch (e) {}
      return r;
    })(hideMenu);

  /* ================= CSS: 15-17 ================= */
})();
