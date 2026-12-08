/* Scribble Wizards — menu.js
   Title menu, solo modes, level map, options, pause and results screens. */
/* ---------- menus ---------- */
const menuEl = $('#menu');
let scrCur = 'title',
  optFrom = 'title';
function showScr(id) {
  if (id === 'options') optFrom = scrCur === 'options' ? optFrom : scrCur;
  scrCur = id;
  menuEl.hidden = false;
  document.querySelectorAll('.scr').forEach(s => (s.hidden = s.id !== 'scr-' + id));
  if (id === 'solo') $('#advstars').textContent = '★ ' + totalStars() + ' / ' + LEVELS.length * 3;
  if (id === 'levels') renderLevels();
  if (id === 'options') renderOptions();
  if (G.sub !== 'menu') G.paused = true;
  G.firing = false;
  const f = $('#scr-' + id).querySelector('button:not(:disabled):not(.locked)');
  if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function hideMenu() {
  menuEl.hidden = true;
  G.paused = false;
  last = performance.now();
  scrCur = '';
}
function toTitle() {
  setMode('arena', 'menu');
  showScr('title');
}
// Attract mode: the wizard shows off random spells behind the title screen.
const DEMO = [
  ['mountain', 'flame'],
  ['dots', 'snow'],
  ['fish', 'bite'],
  ['star', 'heart'],
  ['bomb', 'mountain'],
  ['bolt', 'cloud'],
  ['heart', 'heart', 'flame'],
  ['triangle', 'arrow'],
  ['egg', 'fish'],
  ['tornado', 'flame'],
];
function attract(dt) {
  const w = WZ[0];
  G.demoT = (G.demoT || 1) - dt;
  if (G.demoT > 0) return;
  G.demoT = rnd(1.1, 1.8);
  if (G.props.length < 8) {
    G.props = buildArena();
    G.pickups = [];
    G.plants.length = 0;
  }
  const keep = [w.layers, w.saw, w.dark],
    tg = G.props[(Math.random() * G.props.length) | 0];
  w.layers = DEMO[(Math.random() * DEMO.length) | 0];
  w.saw = 0;
  w.dark = Math.random() < 0.2;
  const sy = GROUND - 72,
    a = tg ? Math.atan2(tg.y + tg.h / 2 - sy, tg.x + tg.w / 2 - w.x) - 0.12 : -0.1;
  w.demoA = clamp(a, -1.2, 0.6);
  fire(w, w.demoA);
  [w.layers, w.saw, w.dark] = keep;
}
const UI_SFX = new Set(['click', 'page', 'whoosh', 'remove', 'win', 'lvl', 'shield']);

function renderLevels() {
  const box = $('#worlds');
  box.innerHTML = '';
  $('#lvstars').textContent = '★ ' + totalStars() + ' / ' + LEVELS.length * 3;
  const hb = $('#hardbtn');
  hb.hidden = !hardUnlocked();
  hb.classList.toggle('on', !!ADV.hard);
  hb.textContent = ADV.hard ? '💀 Mode Difficile' : 'Mode Normal';
  $('#scr-levels').classList.toggle('hardmode', !!ADV.hard && hardUnlocked());
  WORLDS.forEach((Wd, wi) => {
    const d = document.createElement('div'),
      first = wi * 5;
    const open = lvUnlocked(first);
    if (Wd.bonus && !open) {
      d.className = 'world bonus locked';
      d.style.setProperty('--wc', Wd.c);
      d.innerHTML = '<h3>??? · Bats le Dragon du volcan pour découvrir ce stage secret…</h3>';
      box.appendChild(d);
      return;
    }
    d.className = 'world' + (Wd.bonus ? ' bonus' : '') + (open ? '' : ' locked');
    d.style.setProperty('--wc', Wd.c);
    d.innerHTML = `<h3>${Wd.bonus ? '✦' : wi + 1 + '.'} ${Wd.n}</h3><div class="nodes"></div>`;
    LEVELS.filter(L => L.world === wi).forEach(L => {
      const b = document.createElement('button'),
        st = curStars()[L.id] || 0;
      b.type = 'button';
      b.className = 'node' + (L.boss ? ' boss' : '');
      b.disabled = !lvUnlocked(L.i);
      const wr = ADV.hard ? null : WANDS.find(x => x.at === L.id);
      b.innerHTML = `<span class="num">${L.boss ? '☠' : (L.i % 5) + 1}</span><span class="nm">${L.name}</span><span class="rw" title="${wr ? 'Récompense : ' + wr.n : 'Récompense : nouveaux dessins'}">${ADV.hard ? '' : L.id === 'l16' ? '📕' : wr ? '🪄' : UNLOCKS[L.id] ? '📜' : ''}</span><span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span>`;
      b.addEventListener('click', () => {
        sfx('click');
        hideMenu();
        startLevel(L.i);
      });
      d.querySelector('.nodes').appendChild(b);
    });
    box.appendChild(d);
  });
}
/* ----- reliques : baguettes, Codex Interdit et mode Difficile (chacun sa cérémonie) ----- */
const RL = { q: [], cur: null, cv: null, c: null, raf: 0, parts: [], last: 0, done: null };
function relicPlay(list, done) {
  // list: tokens 'wand:id', 'codex:', 'hard:'; done() runs when every relic has been taken
  RL.q = list.slice();
  RL.done = done;
  if (!RL.cv) {
    const d = document.createElement('div');
    d.id = 'relic';
    d.hidden = true;
    const cv = document.createElement('canvas');
    d.append(cv);
    document.body.append(d);
    RL.el = d;
    RL.cv = cv;
    RL.c = cv.getContext('2d');
    const click = e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect(),
        s = RL.S || 1;
      relicClick((e.clientX - r.left) / s, (e.clientY - r.top) / s);
    };
    cv.addEventListener('pointerdown', click);
    window.addEventListener('keydown', e => {
      if (!RL.el.hidden && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        const R = RL.cur;
        if (!R) return;
        const tg = relicTargets(R)[0];
        if (tg) relicClick(tg.x, tg.y);
      }
    });
    window.addEventListener('resize', relicSize);
  }
  relicNext();
}
function relicSize() {
  if (!RL.cv) return;
  const d = window.devicePixelRatio || 1,
    w = window.innerWidth,
    h = window.innerHeight;
  RL.cv.width = w * d;
  RL.cv.height = h * d;
  RL.cv.style.width = w + 'px';
  RL.cv.style.height = h + 'px';
  // the scene is drawn in a 1000 x 700 box, scaled to fit
  RL.S = Math.min(w / 1000, h / 700);
  RL.ox = (w / RL.S - 1000) / 2;
  RL.oy = (h / RL.S - 700) / 2;
  RL.d = d;
}
function relicNext() {
  const k = RL.q.shift();
  if (!k) {
    RL.el.hidden = true;
    cancelAnimationFrame(RL.raf);
    RL.raf = 0;
    RL.cur = null;
    if (RL.done) RL.done();
    return;
  }
  const kind = k.startsWith('wand:') ? 'wand' : k === 'codex:' ? 'codex' : 'hard';
  const R = {
    kind,
    t: 0,
    st: 0,
    hits: 0,
    wd: kind === 'wand' ? WANDM[k.slice(5)] : null,
    flash: 0,
    shake: 0,
    k: 0,
  };
  if (kind === 'codex')
    R.locks = [
      [-150, -120],
      [150, -120],
      [-150, 120],
      [150, 120],
    ].map(([x, y], i) => ({ x: 500 + x, y: 330 + y, ph: i, broken: 0 }));
  if (kind === 'hard') {
    R.cracks = [];
    let tries = 0;
    while (R.cracks.length < 3 && tries++ < 50) {
      const a = rnd(0, TAU),
        r = rnd(40, 115),
        x = 500 + Math.cos(a) * r,
        y = 380 + Math.sin(a) * r;
      if (R.cracks.every(c => Math.hypot(c.x - x, c.y - y) > 80))
        R.cracks.push({ x, y, a, done: 0, seed: Math.random() * 99 });
    }
  }
  RL.cur = R;
  RL.parts = [];
  RL.el.hidden = false;
  relicSize();
  if (!RL.raf) {
    RL.last = performance.now();
    RL.raf = requestAnimationFrame(relicLoop);
  }
  sfx(kind === 'hard' ? 'evil' : 'page');
  if (kind === 'hard') dvSfx('drone');
}
function relicTargets(R) {
  // clickable spots for the current stage (used by Enter for keyboard players)
  if (R.kind === 'wand') return [{ x: 500, y: R.st < 2 ? 470 : 230, r: R.st < 2 ? 120 : 160 }];
  if (R.kind === 'codex') {
    const l = R.locks.filter(o => !o.broken);
    return l.length ? l.map(o => ({ x: o.x, y: o.y, r: 44 })) : [{ x: 500, y: 360, r: 260 }];
  }
  const c = R.cracks.filter(o => !o.done);
  return c.length ? c.map(o => ({ x: o.x, y: o.y, r: 40 })) : [{ x: 500, y: 380, r: 260 }];
}
function rlBurst(x, y, col, n, sp, o) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU,
      v = rnd(0.3, 1) * sp;
    RL.parts.push(
      Object.assign(
        {
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          l: rnd(0.5, 1.2),
          ml: 1.2,
          s: rnd(2, 5),
          c: col,
          g: 300,
        },
        o || {}
      )
    );
  }
}
function relicClick(px, py) {
  const R = RL.cur;
  if (!R || R.t < 0.6) return;
  const x = px - RL.ox,
    y = py - RL.oy,
    hit = relicTargets(R).find(t => Math.hypot(t.x - x, t.y - y) < t.r);
  if (R.kind === 'wand') {
    if (R.st === 0 && hit) {
      R.hits++;
      R.shake = 0.35;
      sfx('coin');
      rlBurst(500, 450, '#ffd76e', 14, 260);
      if (R.hits >= 3) {
        R.st = 1;
        R.t2 = 0;
        sfx('break');
        dvSfx('reflect');
        R.flash = 1;
        rlBurst(500, 440, '#fff3b0', 60, 520);
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else if (R.kind === 'codex') {
    if (R.st === 0) {
      const l = R.locks.find(o => !o.broken && Math.hypot(o.x - x, o.y - y) < 50);
      if (l) {
        l.broken = 1;
        R.shake = 0.4;
        dvSfx('crack');
        rlBurst(l.x, l.y, '#cfd6e6', 26, 340, { g: 900 });
        rlBurst(l.x, l.y, '#b04dff', 12, 200);
        if (R.locks.every(o => o.broken)) {
          R.st = 1;
          R.t2 = 0;
          R.flash = 1;
          dvSfx('roar');
          rlBurst(500, 360, '#e0c2ff', 80, 600);
        }
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  } else {
    if (R.st === 0) {
      const c = R.cracks.find(o => !o.done && Math.hypot(o.x - x, o.y - y) < 48);
      if (c) {
        c.done = 1;
        R.shake = 0.5;
        dvSfx('crack');
        rlBurst(c.x, c.y, '#ff3b3b', 24, 300);
        if (R.cracks.every(o => o.done)) {
          R.st = 1;
          R.t2 = 0;
          R.flash = 1;
          dvSfx('shatter');
          setTimeout(() => dvSfx('roar'), 250);
        }
      }
    } else if (R.st === 2) {
      R.st = 3;
      R.t2 = 0;
      sfx('lvl');
    }
  }
}
function relicLoop(now) {
  const dt = Math.min(0.05, (now - RL.last) / 1000);
  RL.last = now;
  const R = RL.cur;
  if (!R) {
    RL.raf = 0;
    return;
  }
  R.t += dt;
  R.t2 = (R.t2 || 0) + dt;
  R.flash = Math.max(0, R.flash - dt * 1.5);
  R.shake = Math.max(0, R.shake - dt);
  if (R.st === 1 && R.t2 > 1.4) {
    R.st = 2;
    R.t2 = 0;
  }
  if (R.st === 3 && R.t2 > 0.9) {
    relicNext();
    if (RL.cur !== R) {
      if (RL.raf) RL.raf = requestAnimationFrame(relicLoop);
      return;
    }
  }
  for (const p of RL.parts) {
    p.l -= dt;
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.99;
  }
  RL.parts = RL.parts.filter(p => p.l > 0);
  relicDraw(R);
  RL.raf = requestAnimationFrame(relicLoop);
}
function rlText(c, s, x, y, size, col, font) {
  c.font = font || '900 ' + size + 'px "Cinzel Decorative", serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.lineWidth = Math.max(4, size / 5);
  c.strokeStyle = 'rgba(0,0,0,.75)';
  c.strokeText(s, x, y);
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function rlWrap(c, s, x, y, maxW, lh, size, col) {
  c.font = '700 ' + size + 'px Nunito, sans-serif';
  const words = s.split(' ');
  let line = '',
    yy = y;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (c.measureText(t).width > maxW && line) {
      rlText(c, line, x, yy, size, col, c.font);
      line = w;
      yy += lh;
    } else line = t;
  }
  if (line) rlText(c, line, x, yy, size, col, '700 ' + size + 'px Nunito, sans-serif');
}
function relicDraw(R) {
  const c = RL.c,
    d = RL.d,
    S = RL.S,
    t = R.t;
  c.setTransform(d, 0, 0, d, 0, 0);
  const w = RL.cv.width / d,
    h = RL.cv.height / d;
  const bgc =
    R.kind === 'hard'
      ? ['#2a0006', '#050002']
      : R.kind === 'codex'
        ? ['#2a0a48', '#050010']
        : ['#3a2a10', '#08060a'];
  const g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, bgc[0]);
  g.addColorStop(1, bgc[1]);
  c.globalAlpha = Math.min(1, t * 3);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.globalAlpha = 1;
  c.setTransform(d * S, 0, 0, d * S, d * S * RL.ox, d * S * RL.oy);
  if (R.shake > 0) c.translate(rnd(-1, 1) * 10 * R.shake, rnd(-1, 1) * 10 * R.shake);
  // god rays behind the relic once it is free
  if (R.st >= 1) {
    const k = Math.min(1, R.t2 * (R.st === 1 ? 1 : 9));
    c.save();
    c.translate(500, R.kind === 'wand' ? 330 : 360);
    c.rotate(t * 0.15);
    c.globalCompositeOperation = 'lighter';
    const rc =
      R.kind === 'hard'
        ? 'rgba(255,40,40,'
        : R.kind === 'codex'
          ? 'rgba(176,77,255,'
          : 'rgba(255,220,120,';
    for (let i = 0; i < 14; i++) {
      c.rotate(TAU / 14);
      c.fillStyle = rc + 0.12 * k + ')';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(600, -40);
      c.lineTo(600, 40);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  if (R.kind === 'wand') drawRelicWand(c, R);
  else if (R.kind === 'codex') drawRelicCodex(c, R);
  else drawRelicHard(c, R);
  for (const p of RL.parts) {
    c.globalAlpha = Math.max(0, p.l / p.ml);
    c.fillStyle = p.c;
    c.beginPath();
    c.arc(p.x, p.y, p.s, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
  // pulsing hint rings on what to click
  if (R.st === 0 && t > 0.8)
    for (const tg of relicTargets(R)) {
      if (R.kind === 'wand') break;
      c.strokeStyle = `rgba(255,215,110,${0.5 + 0.4 * Math.sin(t * 6)})`;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(tg.x, tg.y, tg.r * (0.9 + 0.1 * Math.sin(t * 6)), 0, TAU);
      c.stroke();
    }
  const hint =
    R.st === 0
      ? R.kind === 'wand'
        ? 'Clique 3 fois sur le coffre !'
        : R.kind === 'codex'
          ? 'Brise les 4 cadenas !'
          : 'Clique sur les fissures du sceau !'
      : R.st === 2
        ? R.kind === 'wand'
          ? 'Clique pour prendre la baguette'
          : 'Clique pour continuer'
        : '';
  if (hint && t > 0.8)
    rlText(
      c,
      hint,
      500,
      668,
      24,
      `rgba(255,240,200,${0.7 + 0.3 * Math.sin(t * 4)})`,
      '800 24px Nunito, sans-serif'
    );
  if (R.flash > 0) {
    c.setTransform(d, 0, 0, d, 0, 0);
    c.fillStyle = `rgba(255,255,255,${R.flash * 0.8})`;
    c.fillRect(0, 0, w, h);
  }
}
function drawRelicWand(c, R) {
  const t = R.t,
    fall = Math.min(1, t / 0.7),
    by = R.st === 0 ? -200 + 670 * (1 - Math.pow(1 - fall, 2)) + (fall >= 1 ? 0 : 0) : 470;
  const bounce = t > 0.7 && t < 1 ? Math.sin(((t - 0.7) / 0.3) * Math.PI) * -18 : 0;
  rlText(c, R.st >= 1 ? R.wd.n : 'Un coffre au trésor !', 500, 70, R.st >= 1 ? 40 : 34, '#ffd76e');
  // chest
  c.save();
  c.translate(500, by + bounce);
  if (R.st === 0 && t > 0.8) {
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = `rgba(255,210,120,${0.15 + 0.1 * Math.sin(t * 5)})`;
    c.beginPath();
    c.ellipse(0, -40, 160, 110, 0, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.fillStyle = '#6b3a12';
  c.strokeStyle = '#2a1206';
  c.lineWidth = 5;
  c.beginPath();
  c.roundRect(-110, -70, 220, 110, 10);
  c.fill();
  c.stroke();
  c.fillStyle = '#c99a3a';
  for (const x of [-80, 72]) c.fillRect(x, -70, 10, 110);
  c.fillRect(-110, -10, 220, 9);
  const lid = R.st >= 1 ? Math.min(1, R.t2 * 3 + (R.st > 1 ? 1 : 0)) : 0;
  c.save();
  c.translate(0, -70);
  c.rotate(-lid * 1.9);
  c.translate(-110, 0);
  c.fillStyle = '#7a4416';
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(220, 0);
  c.quadraticCurveTo(220, -70, 110, -70);
  c.quadraticCurveTo(0, -70, 0, 0);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#c99a3a';
  c.fillRect(30, -62, 10, 62);
  c.fillRect(182, -62, 10, 62);
  c.restore();
  if (lid < 0.3) {
    c.fillStyle = '#ffd76e';
    c.strokeStyle = '#2a1206';
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(-16, -82, 32, 36, 6);
    c.fill();
    c.stroke();
    c.fillStyle = '#2a1206';
    c.fillRect(-3, -72, 6, 14);
  }
  if (lid > 0) {
    c.globalCompositeOperation = 'lighter';
    const lg = c.createRadialGradient(0, -70, 5, 0, -70, 200);
    lg.addColorStop(0, 'rgba(255,240,170,.55)');
    lg.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = lg;
    c.beginPath();
    c.arc(0, -70, 200, 0, TAU);
    c.fill();
    c.globalCompositeOperation = 'source-over';
  }
  c.restore();
  // the wand rises out of the chest, spins, then flies to your wizard
  if (R.st >= 1) {
    const k = R.st === 1 ? Math.min(1, R.t2 / 1.2) : 1,
      e = 1 - Math.pow(1 - k, 3);
    let x = 500,
      y = 400 - 210 * e,
      rot = R.st === 1 ? (1 - e) * 8 : Math.sin(t * 2) * 0.15 - Math.PI / 4,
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
    c.translate(-30, 0);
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
}
function drawRelicCodex(c, R) {
  const t = R.t,
    open = R.st >= 1 ? Math.min(1, R.t2 / 1 + (R.st > 1 ? 1 : 0)) : 0,
    fl = Math.sin(t * 1.6) * 8;
  rlText(
    c,
    R.st >= 1 ? 'Le Codex Interdit' : 'Un livre enchaîné…',
    500,
    70,
    40,
    R.st >= 1 ? '#e0c2ff' : '#cdb2f0'
  );
  c.save();
  c.translate(500, 330 + fl);
  // purple flames around the book
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + t * 0.6,
      r = 180 + Math.sin(t * 3 + i) * 14;
    const fg = c.createRadialGradient(
      Math.cos(a) * r,
      Math.sin(a) * r * 0.8,
      2,
      Math.cos(a) * r,
      Math.sin(a) * r * 0.8,
      50
    );
    fg.addColorStop(0, `rgba(176,77,255,${0.25 + open * 0.3})`);
    fg.addColorStop(1, 'rgba(80,0,160,0)');
    c.fillStyle = fg;
    c.beginPath();
    c.arc(Math.cos(a) * r, Math.sin(a) * r * 0.8, 50, 0, TAU);
    c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  if (open < 0.5) {
    // closed book
    c.fillStyle = '#3a1260';
    c.strokeStyle = '#12031f';
    c.lineWidth = 6;
    c.beginPath();
    c.roundRect(-140, -180, 280, 360, 14);
    c.fill();
    c.stroke();
    c.fillStyle = '#c99a3a';
    for (const [x, y] of [
      [-140, -180],
      [110, -180],
      [-140, 150],
      [110, 150],
    ]) {
      c.beginPath();
      c.roundRect(x, y, 30, 30, 6);
      c.fill();
    }
    c.strokeStyle = '#c99a3a';
    c.lineWidth = 3;
    c.strokeRect(-115, -155, 230, 310);
    // the eye on the cover opens as locks break
    const n = R.locks.filter(o => o.broken).length,
      eo = 0.15 + 0.85 * (n / 4) * (0.7 + 0.3 * Math.abs(Math.sin(t * 1.3)));
    c.save();
    c.scale(1, eo);
    c.fillStyle = '#f2e6d0';
    c.beginPath();
    c.ellipse(0, 0, 70, 40, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#ff3b6b';
    c.beginPath();
    c.arc(Math.sin(t) * 12, 0, 24, 0, TAU);
    c.fill();
    c.fillStyle = '#05000a';
    c.beginPath();
    c.ellipse(Math.sin(t) * 12, 0, 5, 20, 0, 0, TAU);
    c.fill();
    c.restore();
    c.fillStyle = '#e0c2ff';
    c.font = '900 22px serif';
    c.textAlign = 'center';
    for (let i = 0; i < 6; i++) c.fillText(CX_GLYPH[(i * 5) % CX_GLYPH.length], -90 + i * 36, 125);
    // chains in an X with padlocks
    c.restore();
    c.save();
    c.translate(0, fl);
    for (const [a, b] of [
      [0, 3],
      [1, 2],
    ]) {
      const A = R.locks[a],
        B = R.locks[b];
      for (let i = 0; i <= 14; i++) {
        const f = i / 14,
          x = A.x + (B.x - A.x) * f,
          y = A.y + (B.y - A.y) * f;
        const cut = (A.broken && f < 0.5) || (B.broken && f >= 0.5);
        if (cut) continue;
        c.save();
        c.translate(x, y);
        c.rotate(Math.atan2(B.y - A.y, B.x - A.x) + (i % 2 ? Math.PI / 2 : 0));
        c.strokeStyle = '#9aa3b5';
        c.lineWidth = 5;
        c.beginPath();
        c.ellipse(0, 0, 13, 7, 0, 0, TAU);
        c.stroke();
        c.restore();
      }
    }
    for (const l of R.locks) {
      if (l.broken) continue;
      c.save();
      c.translate(l.x, l.y + Math.sin(t * 3 + l.ph) * 3);
      c.strokeStyle = '#6a7385';
      c.lineWidth = 6;
      c.beginPath();
      c.arc(0, -16, 14, Math.PI, 0);
      c.stroke();
      c.fillStyle = '#cfd6e6';
      c.strokeStyle = '#3a4255';
      c.lineWidth = 3;
      c.beginPath();
      c.roundRect(-20, -16, 40, 34, 6);
      c.fill();
      c.stroke();
      c.fillStyle = '#3a4255';
      c.beginPath();
      c.arc(0, -2, 5, 0, TAU);
      c.fill();
      c.fillRect(-2, 0, 4, 10);
      c.restore();
    }
    c.restore();
    return;
  }
  // open book: two pages with runes flying out
  const sp = Math.min(1, (open - 0.5) * 2);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.fillStyle = '#f2e6d0';
    c.strokeStyle = '#3a1260';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(0, -170);
    c.quadraticCurveTo(130 * sp, -200, 250 * sp, -170);
    c.lineTo(250 * sp, 170);
    c.quadraticCurveTo(130 * sp, 140, 0, 170);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = 'rgba(90,26,138,.5)';
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      c.beginPath();
      c.moveTo(30 * sp, -120 + i * 28);
      c.lineTo(220 * sp, -120 + i * 28 + 6);
      c.stroke();
    }
    c.restore();
  }
  c.fillStyle = '#5a1a8a';
  c.font = '900 30px serif';
  c.textAlign = 'center';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 0.8,
      r = 120 + 200 * sp + Math.sin(t * 2 + i) * 10;
    c.fillStyle = i % 3 ? '#e0c2ff' : '#ffd76e';
    c.fillText(CX_GLYPH[(i * 7) % CX_GLYPH.length], Math.cos(a) * r, Math.sin(a) * r * 0.7);
  }
  c.restore();
  if (R.st >= 2) {
    rlWrap(
      c,
      'Le grimoire savant : écris des règles (QUAND, TANT QUE, ET, OU, NON…) pour contrôler chacune de tes boules.',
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
function drawRelicHard(c, R) {
  const t = R.t;
  rlText(
    c,
    R.st >= 1 ? 'MODE DIFFICILE' : 'Un sceau scellé de sang…',
    500,
    70,
    R.st >= 1 ? 46 : 34,
    R.st >= 1 ? '#ff4a4a' : '#ff9a9a'
  );
  // blood moon
  c.save();
  c.globalCompositeOperation = 'lighter';
  const mg = c.createRadialGradient(500, 300, 40, 500, 300, 300);
  mg.addColorStop(0, 'rgba(255,60,40,.5)');
  mg.addColorStop(1, 'rgba(120,0,0,0)');
  c.fillStyle = mg;
  c.beginPath();
  c.arc(500, 300, 300, 0, TAU);
  c.fill();
  c.restore();
  c.fillStyle = '#a01818';
  c.beginPath();
  c.arc(500, 300, 190, 0, TAU);
  c.fill();
  c.fillStyle = 'rgba(60,0,0,.4)';
  for (const [x, y, r] of [
    [430, 240, 30],
    [560, 330, 40],
    [470, 370, 22],
  ]) {
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  const brk = R.st >= 1 ? Math.min(1, R.t2 / 0.8 + (R.st > 1 ? 1 : 0)) : 0;
  // the stone seal with a skull, in pieces once broken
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
    c.fillStyle = '#5a5560';
    c.strokeStyle = '#1a1520';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 140, a0, a1);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
  // skull
  c.save();
  c.translate(500, 380 - brk * 30);
  c.scale(1 + brk * 0.3, 1 + brk * 0.3);
  c.fillStyle = brk > 0 ? '#f2e6d0' : '#cfc8d8';
  c.strokeStyle = '#1a1520';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(0, -10, 62, Math.PI * 0.9, Math.PI * 2.1);
  c.lineTo(36, 50);
  c.lineTo(-36, 50);
  c.closePath();
  c.fill();
  c.stroke();
  const glow = R.st >= 1 ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
  c.fillStyle = glow ? `rgba(255,${(40 + 60 * glow) | 0},40,1)` : '#1a1520';
  for (const s of [-1, 1]) {
    c.beginPath();
    c.ellipse(s * 24, -6, 16, 20, 0, 0, TAU);
    c.fill();
  }
  c.fillStyle = '#1a1520';
  c.beginPath();
  c.moveTo(0, 14);
  c.lineTo(-8, 30);
  c.lineTo(8, 30);
  c.closePath();
  c.fill();
  for (let i = -2; i <= 2; i++) c.fillRect(i * 12 - 4, 38, 8, 14);
  c.restore();
  // glowing cracks to click, and the cracks already made
  for (const cr of R.cracks) {
    if (brk > 0) break;
    c.strokeStyle = cr.done
      ? '#ff3b3b'
      : `rgba(255,120,80,${0.5 + 0.5 * Math.sin(t * 7 + cr.seed)})`;
    c.lineWidth = cr.done ? 5 : 3;
    c.beginPath();
    let x = cr.x,
      y = cr.y;
    c.moveTo(x, y);
    const L = cr.done ? 8 : 3;
    for (let i = 0; i < L; i++) {
      x += Math.cos(cr.a + Math.sin(cr.seed + i) * 1.2) * 18;
      y += Math.sin(cr.a + Math.sin(cr.seed + i * 2) * 1.2) * 18;
      c.lineTo(x, y);
    }
    c.stroke();
    if (!cr.done) {
      c.fillStyle = '#ffb36b';
      c.beginPath();
      c.arc(cr.x, cr.y, 7 + Math.sin(t * 7) * 2, 0, TAU);
      c.fill();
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
}

function resDone(k) {
  const w = G.resWait || {};
  w[k] = false;
  if (!w.s && !w.r) {
    $('#scr-result').classList.remove('relicwait');
    unlockResult();
  }
}
function lockResult(on) {
  for (const id of ['#res-next', '#res-again', '#res-map']) {
    const b = $(id);
    b.disabled = on;
    b.classList.toggle('waiting', on);
  }
  $('#scr-result').classList.toggle('locked', on);
}
function unlockResult() {
  lockResult(false);
  sfx('win');
  const f = $('#res-next').hidden ? $('#res-again') : $('#res-next');
  f.focus({ preventScroll: true });
}
function showResult(win, stars, better) {
  const L = G.level;
  $('#res-title').textContent = win ? (L.boss ? 'Boss vaincu !' : 'Victoire !') : 'Perdu…';
  const sb = $('#res-stars');
  sb.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.textContent = '★';
    if (i < stars) s.className = 'on';
    s.style.animationDelay = i * 0.25 + 's';
    sb.appendChild(s);
  }
  sb.hidden = !win;
  const next = LEVELS[L.i + 1];
  $('#res-sub').textContent = win
    ? (stars === 3
        ? 'Parfait, sans perdre un seul cœur !'
        : stars === 2
          ? 'Bravo ! Perds moins de cœurs pour avoir 3 étoiles.'
          : 'Gagné ! Essaie de garder plus de cœurs.') +
      (better ? ' Nouveau record !' : '') +
      (L.center
        ? G.hard
          ? ' Le Dévoreur est vaincu… même en mode Difficile !'
          : ' Le Dévoreur est vaincu ! Le Codex Interdit et le mode Difficile sont à toi.'
        : next && next.world !== L.world && WORLDS[next.world].bonus && L.boss
          ? " Tu as fini l'aventure ! Un passage vers le Néant s'est ouvert…"
          : !next && L.boss
            ? " Tu as fini l'aventure, grand sorcier !"
            : '')
    : 'Les monstres ont été plus forts cette fois. Change ton cercle et réessaie !';
  const nb = $('#res-new'),
    ns0 = win ? (G.newSyms || []).slice() : [],
    nw = win ? G.newWand : null;
  if (nw) ns0.unshift('wand:' + nw.id);
  const relics = ns0.filter(k => k.startsWith('wand:') || k === 'codex:' || k === 'hard:'),
    ns = ns0.filter(k => !relics.includes(k));
  G.resWait = { s: ns.length > 0, r: relics.length > 0 };
  nb.hidden = !ns.length;
  nb.textContent = '';
  if (ns.length) {
    const t = document.createElement('p');
    t.className = 'ns-t';
    t.textContent =
      ns.length > 1
        ? 'Tu as gagné des parchemins ! Clique pour les dérouler.'
        : 'Tu as gagné un parchemin ! Clique pour le dérouler.';
    nb.append(t);
    const row = document.createElement('div');
    row.className = 'scrolls';
    nb.append(row);
    ns.forEach((k, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scroll';
      b.style.animationDelay = 0.8 + i * 0.2 + 's';
      b.setAttribute('aria-label', 'Dérouler le parchemin');
      b.innerHTML =
        '<span class="rod"></span><span class="paper"><span class="in"></span></span><span class="rod"></span><span class="seal">✦</span>';
      const inn = b.querySelector('.in'),
        isW = k.startsWith('wand:'),
        wd = isW ? WANDM[k.slice(5)] : null,
        sp = k === 'codex:' ? 'codex' : k === 'hard:' ? 'hard' : null;
      if (isW) {
        b.classList.add('wandscroll');
        b.querySelector('.seal').textContent = '★';
      }
      if (sp) {
        b.classList.add('codexscroll');
        b.querySelector('.seal').textContent = sp === 'codex' ? '👁' : '💀';
      }
      if (sp) {
        const ic = document.createElement('div');
        ic.className = 'spicon';
        ic.textContent = sp === 'codex' ? '📕' : '💀';
        inn.append(ic);
      } else inn.append(isW ? wandIcon(wd.id, 64) : icon(k, 64, false));
      const nm = document.createElement('b');
      nm.textContent =
        sp === 'codex'
          ? 'Le Codex Interdit'
          : sp === 'hard'
            ? 'Mode Difficile'
            : isW
              ? wd.n
              : symName(k, false);
      const ds = document.createElement('small');
      ds.textContent =
        sp === 'codex'
          ? 'Le grimoire savant : écris des règles pour contrôler tes boules comme tu veux. Ouvre ton grimoire !'
          : sp === 'hard'
            ? "Rejoue l'aventure avec des monstres 3 à 5 fois plus résistants. Choisis-le sur la carte."
            : isW
              ? wd.d + ' +' + wd.mana + ' de magie (total : ' + playerMana() + ').'
              : symDesc(k, false);
      inn.append(nm, ds);
      b.addEventListener('click', () => {
        if (b.classList.contains('open')) return;
        b.classList.add('open');
        sfx('page');
        setTimeout(() => sfx('lvl'), 500);
        if (![...row.children].some(x => !x.classList.contains('open')))
          setTimeout(() => resDone('s'), 900);
      });
      row.append(b);
    });
  }
  $('#res-next').hidden = !win || !next;
  lockResult(ns.length > 0 || relics.length > 0);
  $('#scr-result').classList.toggle('relicwait', relics.length > 0 && !ns.length);
  $('#res-again').textContent = win ? 'Rejouer' : 'Réessayer';
  showScr('result');
  if (win) [0, 1, 2].forEach(i => i < stars && setTimeout(() => sfx('lvl'), 300 + i * 250));
  if (relics.length) setTimeout(() => relicPlay(relics, () => resDone('r')), 1300);
}
function renderOptions() {
  $('#o-sfx').value = OPT.sfx;
  $('#o-music').value = OPT.music;
  const bg = $('#o-bg');
  bg.innerHTML = '';
  const sw = {
    auto: 'linear-gradient(90deg,#2a6a5c,#6f94c4,#8a2414)',
    night: 'linear-gradient(#0a0724,#5a3a8c)',
    forest: 'linear-gradient(#04141c,#2a6a5c)',
    snow: 'linear-gradient(#081430,#6f94c4 70%,#f4f9ff)',
    volcano: 'linear-gradient(#12030a,#8a2414 70%,#ff6a10)',
    sunset: 'linear-gradient(#2a1a5a,#ff7a5a,#ffc77a)',
  };
  for (const k of ['auto', ...Object.keys(THEMES)]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bgb' + (OPT.bg === k ? ' on' : '');
    b.innerHTML = `<i style="background:${sw[k]}"></i>${k === 'auto' ? 'Automatique' : THEMES[k].n}`;
    b.addEventListener('click', () => {
      OPT.bg = k;
      saveOpt();
      applyTheme();
      sfx('click');
      renderOptions();
    });
    bg.appendChild(b);
  }
  for (const [id, key] of [
    ['#o-shake', 'shake'],
    ['#o-nums', 'nums'],
  ]) {
    const b = $(id);
    b.classList.toggle('on', !!OPT[key]);
    b.textContent = OPT[key] ? 'Oui' : 'Non';
  }
  $('#o-reset').textContent = 'Effacer la progression';
  $('#o-reset').dataset.sure = '';
}
$('#o-sfx').addEventListener('input', e => {
  OPT.sfx = +e.target.value;
  saveOpt();
  sfx('click');
});
$('#o-music').addEventListener('input', e => {
  OPT.music = +e.target.value;
  saveOpt();
  startMusic();
});
$('#o-shake').addEventListener('click', () => {
  OPT.shake = !OPT.shake;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-nums').addEventListener('click', () => {
  OPT.nums = !OPT.nums;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-reset').addEventListener('click', e => {
  const b = e.currentTarget;
  if (!b.dataset.sure) {
    b.dataset.sure = '1';
    b.textContent = 'Sûr ? Clique encore';
    sfx('remove');
    return;
  }
  ADV = { stars: {} };
  store.set('sw_adv', ADV);
  b.dataset.sure = '';
  b.textContent = 'Progression effacée';
  sfx('break');
});
$('#optback').addEventListener('click', () => {
  sfx('click');
  showScr(optFrom || 'title');
});
document.querySelectorAll('[data-go]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    showScr(b.dataset.go);
  })
);
document.querySelectorAll('[data-act]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    const a = b.dataset.act;
    if (a === 'adv') {
      showScr('levels');
      return;
    }
    hideMenu();
    setMode(a === 'duel' ? 'duel' : 'arena', a === 'duel' ? 'duel' : 'train');
    if (a === 'train') banner('Entraînement', 'Casse tout et teste tes sorts !');
    else banner('Duel des sorciers', 'Prépare les deux cercles, puis lance le duel');
  })
);
$('#multi').addEventListener('click', e => {
  const b = e.currentTarget;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
  sfx('shield');
});
$('#resume').addEventListener('click', () => {
  sfx('click');
  hideMenu();
});
$('#restart').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  if (G.sub === 'adv' && G.level) startLevel(G.level.i);
  else setMode(G.mode, G.sub);
});
$('#quit').addEventListener('click', () => {
  sfx('click');
  toTitle();
});
$('#res-next').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  startLevel(G.level.i + 1);
});
$('#res-again').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  startLevel(G.level.i);
});
$('#hardbtn').addEventListener('click', () => {
  ADV.hard = !ADV.hard;
  store.set('sw_adv', ADV);
  sfx(ADV.hard ? 'evil' : 'click');
  renderLevels();
});
$('#res-map').addEventListener('click', () => {
  sfx('click');
  setMode('arena', 'menu');
  showScr('levels');
});
$('#menubtn').addEventListener('click', () => {
  sfx('click');
  showScr('pause');
});
$('#dummy').addEventListener('click', () => {
  const d = G.enemies.find(e => EK[e.kind].dummy);
  if (d) {
    d.dead = true;
    burst(d.x, d.y - 60, '#e6c35a', 20, 300);
  } else spawnEnemy('dummy');
  sfx('wall');
  updUI();
});
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || bookOpen || e.defaultPrevented) return;
  e.preventDefault();
  if (G.sub === 'menu') {
    if (scrCur && scrCur !== 'title')
      showScr(scrCur === 'levels' ? 'solo' : scrCur === 'options' ? optFrom : 'title');
    return;
  }
  if (menuEl.hidden) showScr('pause');
  else if (scrCur === 'pause') hideMenu();
  else if (scrCur === 'options') showScr(optFrom);
});
toTitle();
