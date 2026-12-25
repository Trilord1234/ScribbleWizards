/* Scribble Wizards — gamepad.js
   5.0.1: the whole game with a gamepad (a cursor, walking on the map, shortcuts in a fight, rumble). */
/* ---------- gamepad ---------- */
// The whole game with a gamepad (5.1.0), one way to play per place:
//   fight   the left stick turns the wizard's arm (no cursor, nothing to aim at on the screen), the right triggers
//           (RT, RB) shoot, Ⓐ starts the wave, Ⓧ or the left triggers raise the shield, Ⓨ grimoire, ☰ pause
//   map     the left stick walks, Ⓐ plays the level, the right stick moves a cursor, LB overview
//   menus   the left stick moves a cursor or the cross jumps from button to button, Ⓐ chooses, Ⓑ goes back,
//           the right stick scrolls (also the mini-games and the 3D scenes)
//   choir   the cross or the four buttons are the four arrows
//   mini-games   no cursor; Ⓐ, RT or RB is the action:
//     Gloubis   the left stick or the cross runs, the action dashes
//     curling   the left stick turns the arrow, hold the action for the strength, let go to throw, hold again to sweep
//     volcanoes   left / right choose a volcano, the action makes it sing
//     billiards   the left stick points the comet, the right stick or up / down give the strength, the action shoots
//     panels   the cursor waits on the main button; Ⓑ or ☰ goes back to a paused game
// Events are sent as if they came from the mouse or the keyboard: the rest of the game does not know about the gamepad.
const GPAD = (function () {
  const P = { on: false, x: innerWidth / 2, y: innerHeight / 2 },
    cur = $('#gpcur'),
    root = document.documentElement;
  let raf = 0,
    last = 0,
    was = [],
    keys = {},
    press = null,
    hov = null,
    seen = 0,
    hearts = 0,
    broke = 0,
    rep = 0,
    told = false,
    arm = -0.3,
    sh = false;
  let mbWas = null,
    mbT = 0,
    mbStay = false,
    lives = 0,
    repD = 0;
  const pad = () => {
    try {
      return [...navigator.getGamepads()].find(p => p && p.connected && p.buttons.length > 3);
    } catch (e) {
      return null;
    }
  };
  const key = (type, k) => (
    document.activeElement && document.activeElement.tagName === 'INPUT'
      ? document.activeElement.blur()
      : 0,
    document.body.dispatchEvent(
      new KeyboardEvent(type, {
        key: k,
        code: k === ' ' ? 'Space' : k,
        bubbles: true,
        cancelable: true,
      })
    )
  );
  const tapKey = k => {
    key('keydown', k);
    key('keyup', k);
  };
  const holdKey = (k, v) => {
    if (!!keys[k] === v) return;
    keys[k] = v;
    key(v ? 'keydown' : 'keyup', k);
  };
  const relKeys = () => {
    for (const k in keys) holdKey(k, false);
  };
  const at = () =>
    document.elementFromPoint(clamp(P.x, 1, innerWidth - 2), clamp(P.y, 1, innerHeight - 2)) ||
    document.body;
  const send = (el, type, o) =>
    el.dispatchEvent(
      new (type.startsWith('pointer') ? PointerEvent : MouseEvent)(
        type,
        Object.assign(
          {
            clientX: P.x,
            clientY: P.y,
            bubbles: !/enter|leave/.test(type),
            cancelable: true,
            view: window,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true,
            button: type === 'pointermove' ? -1 : 0,
            buttons: press ? 1 : 0,
          },
          o
        )
      )
    );
  // (nx.offsetParent is null for a fixed card: its button has one as long as the card shows)
  const btnOf = el =>
    el && el.closest && el.closest('button,[role=button],a,input,.sym,.scroll,label');
  function show(v) {
    if (P.on === v) return;
    P.on = v;
    root.classList.toggle('gpmode', v);
    cur.hidden = !v;
    if (!v) {
      relKeys();
      lift();
      hover(null);
      if (BG_.S && BG_.S.aim && BG_.S.aim.gp) BG_.S.aim = null;
    }
  }
  function hover(el) {
    const b = btnOf(el);
    if (b === hov) return;
    if (hov) {
      hov.classList.remove('gphov');
      send(hov, 'pointerleave');
      send(hov, 'mouseleave');
    }
    hov = b;
    if (b) {
      b.classList.add('gphov');
      send(b, 'pointerenter');
      send(b, 'mouseenter');
    }
  }
  function moved() {
    const el = press || at();
    send(el, 'pointermove');
    if (!press) hover(el);
    place();
  }
  function place() {
    cur.style.transform = `translate(${P.x}px,${P.y}px)`;
    cur.className = hov ? 'ptr' : '';
  }
  function down() {
    if (press) return;
    const el = at();
    press = el;
    send(el, 'pointerdown');
    send(el, 'mousedown');
  }
  function lift() {
    if (!press) return;
    const el = press;
    press = null;
    send(el, 'pointerup');
    send(el, 'mouseup');
    const b = btnOf(el);
    if (b && !b.disabled && at() !== null && (at() === el || b.contains(at()))) {
      if (b.tagName === 'INPUT') b.focus();
      b.click();
    } else if (!b && at() === el) send(el, 'click');
  }
  const vis = id => {
    const e = $(id);
    return e && !e.hidden;
  };
  const over = () => vis('#devov') || vis('#calov') || vis('#relic') || vis('.gp-pop') || INTRO.on; // (a window above the game)
  const fight = () =>
    menuEl.hidden && !bookOpen && !cxOpen && !BG_.on && !over() && G.sub !== 'menu';
  const onMap = () =>
    !menuEl.hidden &&
    scrCur === 'levels' &&
    !bookOpen &&
    !BG_.on &&
    !over() &&
    !MAP.suck &&
    !MAP.ascend;
  const choir = () => BG_.on && BG_.S && BG_.S.st === 'play' && BG_.g === BG_CHORALE;
  const mini = () =>
    BG_.on && BG_.S && (BG_.S.st === 'count' || (BG_.S.st === 'play' && BG_.g !== BG_CHORALE));
  // the mini-games: what the stick, the cross and the action button (Ⓐ, RT or RB) do in each; act = pressed just now, held = still down
  let fresh = false; // (the button that closed the panel does not count: it must be let go first)
  function miniStep(ax, L, R, now_, act, held, dt) {
    const S = BG_.S,
      g = BG_.g;
    if (S.st !== 'play') {
      relKeys();
      fresh = false;
      return;
    }
    if (!held) fresh = true;
    const x = now_[15] - now_[14],
      y = now_[13] - now_[12];
    if (g === BG_JONGLE) {
      holdKey('ArrowLeft', now_[14] || L[0] < -0.45);
      holdKey('ArrowRight', now_[15] || L[0] > 0.45);
      if (act) tapKey(' ');
    } else if (g === BG_CURLING) {
      // the stick (or, slower, the cross) turns the arrow; hold for the strength, let go to throw, hold again to sweep
      if (S.ph === 'aim' || S.ph === 'charge')
        S.ang = clamp(S.ang + (L[1] * 0.26 + y * 0.09) * dt, -0.2, 0.2);
      BG_.mx = CU.sx + 700;
      BG_.my = CU.sy + Math.tan(S.ang) * 700;
      holdKey(' ', held && fresh);
      if (!keys[' ']) {
        S.keyDown = false;
        if (S.ph === 'charge') {
          S.ph = 'aim';
          S.pow = 0;
        }
      } // (let go during a pause)
    } else if (g === BG_SIMON) {
      // left and right choose a volcano, the button makes it sing
      const d = x || (Math.abs(L[0]) > 0.45 ? Math.sign(L[0]) : 0);
      if (S.gp == null) S.gp = 2;
      if (d && (rep <= 0 || d !== repD)) {
        S.gp = (S.gp + d + 5) % 5;
        rep = d !== repD ? 0.36 : 0.17;
        sfx('pop');
      }
      rep = d ? rep - dt : 0;
      repD = d;
      if (act && fresh) tapKey(String(S.gp + 1));
    } else if (g === BG_BILLARD) {
      // the stick points where the comet goes (the cross: small steps), the right stick or up / down give the strength
      if (S.gpA == null) {
        S.gpA = 0;
        S.gpP = 0.6;
      }
      const m = Math.hypot(ax[0] || 0, ax[1] || 0);
      if (m > 0.5) {
        const a = Math.atan2(ax[1], ax[0]) - S.gpA;
        S.gpA += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9);
      }
      S.gpA += x * 0.3 * dt;
      S.gpP = clamp(S.gpP - (R[1] * 0.7 + y * 0.35) * dt, 0.08, 1);
      if (S.com) S.aim = null;
      else {
        S.aim = {
          x0: 0,
          y0: 0,
          x: -Math.cos(S.gpA) * 260 * S.gpP,
          y: -Math.sin(S.gpA) * 260 * S.gpP,
          gp: 1,
        };
        if (act && fresh) g.rel(S);
      }
    }
  }
  // the main button of the panel on screen (rules, pause, result, rhythm setting)
  const mainBtn = () => {
    if (vis('#calov')) return ['#cal-ok', '#cal-go'].map(q => $(q)).find(b => !b.hidden) || null;
    if (!BG_.on || !vis('#bgpanel')) return null;
    return $('#bgpanel').querySelector('.btn.primary') || $('#bgpanel').querySelector('.btn');
  };
  // the cross: the nearest button in that direction, only among those that can really be pressed
  function jump(dx, dy) {
    let best = null,
      bd = 1e9;
    for (const b of document.querySelectorAll('button,input,.sym,[role=button]')) {
      const r = b.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (
        r.width < 6 ||
        r.height < 6 ||
        x < 0 ||
        y < 0 ||
        x > innerWidth ||
        y > innerHeight ||
        b === hov
      )
        continue;
      const a = (x - P.x) * dx + (y - P.y) * dy,
        s = Math.abs((x - P.x) * dy) + Math.abs((y - P.y) * dx);
      if (a < 8 || a + s * 2.2 >= bd) continue;
      const t = document.elementFromPoint(x, y);
      if (t && (t === b || b.contains(t))) {
        bd = a + s * 2.2;
        best = [x, y];
      }
    }
    if (best) {
      P.x = best[0];
      P.y = best[1];
      moved();
      return true;
    }
    scrollBy_(0, dy * 90);
    return false;
  }
  function scrollBy_(x, y) {
    for (let e = at(); e && e !== document.body; e = e.parentElement)
      if (
        e.scrollHeight > e.clientHeight + 4 &&
        /auto|scroll/.test(getComputedStyle(e).overflowY)
      ) {
        e.scrollBy(x, y);
        return;
      }
  }
  function rumble(p, s, w, ms) {
    const a = p.vibrationActuator;
    if (a && a.playEffect && OPT.shake)
      a.playEffect('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }).catch(
        () => {}
      );
  }
  // the arm follows the direction of the stick (its raw position: a dead zone per axis would bend the angle) and stays there
  // when it is let go; the cross moves it by small steps
  function armStep(v, dt, shoot) {
    const w = WZ[0],
      { sx, sy } = aimInfo(w),
      run = G.qte || G.sq;
    if (v[0] || v[1]) {
      const a = Math.atan2(v[1], v[0]);
      arm += Math.atan2(Math.sin(a - arm), Math.cos(a - arm)) * Math.min(1, dt * 14);
    }
    const c = pad(),
      up = c.buttons[12] && c.buttons[12].pressed,
      dn = c.buttons[13] && c.buttons[13].pressed;
    if (up || dn) arm += (up ? -1 : 1) * (Math.cos(arm) < 0 ? -1 : 1) * 0.55 * dt;
    if (!run) G.aim = { x: sx + Math.cos(arm) * 700, y: sy + Math.sin(arm) * 700 };
    if (run) {
      if (shoot && !sh) strike();
      sh = shoot;
      G.firing = false;
      return;
    }
    if (shoot && !G.over && !(w.broke > 0)) {
      if (!sh && w.cd <= 0) fire(w);
      G.firing = true;
    } else if (sh && !shoot) G.firing = false;
    sh = shoot;
  }
  // the runes and the duel of beams: a trigger strikes the next rune, or pushes the beam
  function strike() {
    const Q = G.qte || G.sq,
      n = (Q.runes || []).find(q => !q.done);
    if (G.qte) {
      if (n) qteClick(n.x, n.y);
    } else if (Q.k === 'jq' && Q.st !== 'clash') {
      if (n) jqClick(n.x, n.y);
    } else jqClick(W / 2 + rnd(-200, 200), H / 2 + rnd(-100, 100));
  }
  function step(now) {
    raf = requestAnimationFrame(step);
    const p = pad(),
      dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!p) {
      stop();
      return;
    }
    const dz = v => (Math.abs(v) < 0.2 ? 0 : ((Math.abs(v) - 0.2) / 0.8) * Math.sign(v)),
      ax = p.axes;
    const L = [dz(ax[0] || 0), dz(ax[1] || 0)],
      R = [dz(ax[2] || 0), dz(ax[3] || 0)],
      B = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.4));
    const now_ = p.buttons.map((_, i) => B(i)),
      hit = i => now_[i] && !was[i],
      rel = i => !now_[i] && was[i],
      any = now_.some((v, i) => v && !was[i]) || L[0] || L[1] || R[0] || R[1];
    if (document.hidden || !document.hasFocus()) {
      was = now_;
      return;
    }
    if (any && !P.on) {
      show(true);
      hello();
      place();
    }
    if (!P.on) {
      was = now_;
      return;
    }
    const F = fight(),
      M = onMap(),
      C = choir(),
      J = mini(),
      dir = [now_[15] - now_[14], now_[13] - now_[12]];
    // a panel of the mini-games has just opened: the cursor is already on its main button
    const mb = mainBtn();
    if (mb !== mbWas) {
      mbWas = mb;
      mbT = now;
      mbStay = true;
    }
    if (L[0] || L[1] || dir[0] || dir[1]) mbStay = false;
    if (mb && mbStay && !press) {
      // (and it stays on it when the row of buttons moves: « Préparation de la musique… »)
      const r = mb.getBoundingClientRect(),
        x = r.left + r.width / 2,
        y = r.top + r.height / 2;
      if (r.width && Math.hypot(x - P.x, y - P.y) > 2) {
        P.x = x;
        P.y = y;
        moved();
      }
    }
    if (J || C) $('#gphello').hidden = true; // (it would hide the game's own help)
    const paused = mb && BG_.on && BG_.S && BG_.S.st === 'pause' && !vis('#calov'),
      tapping = vis('#calov') && !mb; // (tapping: the rhythm test is running)
    // the cursor
    let v = M ? R : L;
    if (F || C || J) v = [0, 0];
    if (F) armStep(Math.hypot(ax[0] || 0, ax[1] || 0) > 0.35 ? ax : [], dt, now_[7] || now_[5]);
    else if (sh) {
      sh = false;
      G.firing = false;
    }
    const sp = Math.max(innerWidth, 700) * 0.85,
      m = Math.hypot(v[0], v[1]);
    if (m) {
      const k = Math.min(1, m) * sp * dt * (0.35 + 0.65 * Math.min(1, m));
      P.x = clamp(P.x + (v[0] / m) * k * 1.0, 2, innerWidth - 2);
      P.y = clamp(P.y + (v[1] / m) * k, 2, innerHeight - 2);
      seen = now;
      moved();
    } else if (press) send(press, 'pointermove');
    if (!F && !M && !C && !BG_.on && (R[0] || R[1])) scrollBy_(0, R[1] * 900 * dt);
    // walking on the map, the arrows of the mini-games
    const ar = [
      ['ArrowLeft', 14, L[0] < -0.45],
      ['ArrowRight', 15, L[0] > 0.45],
      ['ArrowUp', 12, L[1] < -0.45],
      ['ArrowDown', 13, L[1] > 0.45],
    ];
    if (M) for (const [k, b, s] of ar) holdKey(k, now_[b] || s);
    else if (C)
      for (const [k, b, s] of [
        ['ArrowLeft', 14, now_[2] || L[0] < -0.6],
        ['ArrowRight', 15, now_[1] || L[0] > 0.6],
        ['ArrowUp', 12, now_[3] || L[1] < -0.6],
        ['ArrowDown', 13, now_[0] || L[1] > 0.6],
      ])
        holdKey(k, now_[b] || s);
    else if (J)
      miniStep(ax, L, R, now_, hit(0) || hit(7) || hit(5), now_[0] || now_[7] || now_[5], dt);
    else {
      relKeys();
      if (!F && (dir[0] || dir[1])) {
        if (rep <= 0) {
          jump(dir[0], dir[0] ? 0 : dir[1]);
          rep = hit(12) || hit(13) || hit(14) || hit(15) ? 0.38 : 0.13;
        }
        rep -= dt;
      } else rep = 0;
    }
    // the buttons
    if (!C) {
      if (hit(0)) {
        const nx = $('#tutnext'),
          wv = $('#wave');
        if (J);
        else if (tapping)
          // (miniStep)
          tapKey(' ');
        else if (mb && now - mbT < (vis('#calov') && BG_.on ? 1200 : 450));
        else if (F && (G.qte || G.sq))
          // (still pressing the button of the game that has just ended)
          strike();
        else if (F) {
          if (nx && !nx.hidden && nx.offsetParent) nx.click();
          else if (!G.waveActive && wv && !wv.hidden) wv.click();
        } else if (M && now - seen > 2500 && !(nx && nx.offsetParent)) tapKey('Enter');
        else if (M && nx && nx.offsetParent) nx.click();
        else down();
      }
      if (rel(0)) lift();
      if (F && (hit(2) || hit(4) || hit(6))) starCall(WZ[0]);
      if (hit(1) && !F) paused ? mb.click() : tapKey('Escape'); // (in a paused mini-game: back to the game)
      if (hit(3)) tapKey('g');
      if (hit(4) && M) tapKey('m');
    }
    if (hit(9)) paused ? mb.click() : tapKey('Escape');
    cur.style.opacity = F || C || J || (M && now - seen > 2500) ? 0 : 1;
    if (now - (P.pl || 0) > 200) {
      P.pl = now;
      if (!press) hover(F || J || (M && now - seen > 2500) ? null : at());
      place();
    } // (what is under the cursor can change by itself)
    // a little rumble when a heart is lost and when the wand explodes
    if (G.sub === 'adv') {
      if (G.hearts < hearts) rumble(p, 0.7, 0.4, 220);
      if (WZ[0].broke > 0 && !(broke > 0)) rumble(p, 1, 0.8, 380);
    }
    const lv = J && BG_.S.lives;
    if (lv < lives) rumble(p, 0.6, 0.4, 220);
    lives = lv;
    hearts = G.hearts;
    broke = WZ[0].broke;
    was = now_;
  }
  function hello() {
    if (told) return;
    told = true;
    const h = $('#gphello');
    h.hidden = false;
    setTimeout(() => (h.hidden = true), 7000);
  }
  function start() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    was = [];
    show(false);
  }
  addEventListener('gamepadconnected', start);
  if (pad()) start();
  // the mouse or a finger takes over again (events made here are not "trusted")
  for (const t of ['pointermove', 'pointerdown'])
    addEventListener(
      t,
      e => {
        if (
          e.isTrusted &&
          P.on &&
          (t === 'pointerdown' || Math.abs(e.movementX) + Math.abs(e.movementY) > 2)
        )
          show(false);
      },
      true
    );
  return P;
})();
