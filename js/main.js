/* Scribble Wizards — main.js
   Game loop and automatic quality adjustment. */
let last = performance.now();
// a canvas the browser has emptied (it does that when graphics memory runs out, or after the page was in the background)
// makes the cached pictures transparent: a small test canvas and the backdrop are checked every 2 s; if they were wiped, all caches are rebuilt
const GFX = { sent: null, n: 0 };
function gfxSentinel() {
  const c = GFX.sent || (GFX.sent = document.createElement('canvas'));
  c.width = c.height = 2;
  const x = c.getContext('2d');
  x.fillStyle = '#f0f';
  x.fillRect(0, 0, 2, 2);
}
function gfxWiped() {
  try {
    if (ctx.isContextLost && ctx.isContextLost()) return false; // lost right now: wait until it comes back
    const a = GFX.sent.getContext('2d').getImageData(0, 0, 1, 1).data[3];
    const b = G.theme ? BG.getContext('2d').getImageData(W >> 1, H - 4, 1, 1).data[3] : 255;
    return a === 0 || b === 0;
  } catch (e) {
    return false;
  }
}
function gfxReset(why) {
  GFX.n++;
  GFX.why = why;
  ccClear();
  for (const m of [GLOW, GS]) {
    for (const c of m.values()) cvFree(c);
    m.clear();
  }
  for (const k in BG_CACHE) {
    cvFree(BG_CACHE[k]);
    delete BG_CACHE[k];
  }
  for (const k in MOB_THUMB) delete MOB_THUMB[k];
  for (const k in MAPTHUMB) delete MAPTHUMB[k];
  DVSPACE = null;
  if (DVB) {
    cvFree(DVB.cv);
    DVB = null;
  }
  if (MAP.bg) {
    cvFree(MAP.bg);
    MAP.bg = null;
    MAP.bgKey = '';
  }
  if (G.theme) paintBG(G.theme);
  bgW = 0;
  G.needDraw = true;
  gfxSentinel();
  try {
    buildPalette();
    if (bookOpen) {
      renderLayers();
      renderWizard();
    }
  } catch (e) {}
}
gfxSentinel();
setInterval(() => {
  if (!document.hidden && gfxWiped()) gfxReset('wiped');
}, 2000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)
    setTimeout(() => {
      if (gfxWiped()) gfxReset('back');
    }, 300);
});
for (const c of [cvs, bgc]) c.addEventListener('contextrestored', () => gfxReset('restored'));
function fpsTick(raw, work) {
  if (G.paused || document.hidden || raw > 0.25) return;
  FPS.acc += raw;
  FPS.n++;
  FPS.busy += work || 0;
  FPS.bn++;
  if (FPS.acc < 1.2) return;
  FPS.fps = FPS.n / FPS.acc;
  FPS.acc = 0;
  FPS.n = 0;
  fpsAuto();
  capAuto();
  FPS.busy = 0;
  FPS.bn = 0;
}
// The Codex ball limit follows the machine: 100 balls for everybody; when the game still runs at full speed with the
// limit reached, it grows by 25 (up to 300); when the game slows down, it shrinks again (never under 100)
function capAuto() {
  if (G.sub === 'menu' || G.paused) return;
  const w = WZ[0],
    alive = cxAlive(w);
  if (FPS.fps >= 56 && alive >= CX.CAP.alive - 5 && CX.CAP.alive < CX_CAPMAX)
    CX.CAP.alive = Math.min(CX_CAPMAX, CX.CAP.alive + 25);
  else if (FPS.fps < 46 && CX.CAP.alive > CX_CAPMIN)
    CX.CAP.alive = Math.max(CX_CAPMIN, CX.CAP.alive - 25);
}
// Auto quality: one step down when the game is slow; one step up when it has room again (in Économie, by the time a frame takes)
// a quality change resizes (so clears) the canvases: it is applied at the start of the next frame, before it is drawn
// (applied right here, at the end of a drawn frame, it showed one black frame)
let qPend = false;
function qApply() {
  if (!qPend) return;
  qPend = false;
  ccClear();
  resize();
  if (BG_.on) bgSize();
  qLabel();
}
function fpsAuto() {
  if (qMode !== 'auto') return;
  const i = QORDER.indexOf(qLvl);
  if (FPS.fps < (Q().fps ? 27 : 48) && i < QORDER.length - 1) {
    qLvl = QORDER[i + 1];
    FPS.good = -3;
    qPend = true;
  } else if (Q().fps ? FPS.busy / Math.max(1, FPS.bn) < 9 : FPS.fps > 58.5) {
    FPS.good++;
    if (FPS.good >= 4 && i > 0) {
      qLvl = QORDER[i - 1];
      FPS.good = -6;
      qPend = true;
    }
  } else FPS.good = Math.min(FPS.good, 0);
}
// a drawing error in the middle of a frame left the canvas with saved states never restored, still adding light ('lighter'):
// everything drawn afterwards looked burnt white. After an error, the canvas is put back to its normal state.
function ctxHeal() {
  try {
    for (let i = 0; i < 64; i++) ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.setLineDash([]);
    if ('filter' in ctx) ctx.filter = 'none';
  } catch (e) {}
}
// ---- Performance panel (Options → Panneau de performance), since 4.7.2 ----
// Measures every frame: images per second, the slowest frame, the time spent computing the game and the time spent
// drawing it, with what is on screen (balls, particles, monsters). The panel shows it live in the corner; "Copier le
// rapport" copies a text a player can paste to the developer, with the machine, the graphics card and the 5 slowest moments.
const PERF = {
  n: 0,
  acc: 0,
  worst: 0,
  upd: 0,
  drw: 0,
  bgPrev: 0,
  last: null,
  secs: [],
  slow: [],
  gpu: null,
  el: null,
  t: 0,
  peak: { balls: 0, parts: 0, foes: 0 },
  start: Date.now(),
};
function perfWhere() {
  if (BG_.on && BG_.B) return 'mini-jeu ' + (BG_.B.n || BG_.B.id);
  if (G.sub === 'menu') return 'menu';
  let s = G.level && G.level.i != null ? 'niveau ' + (G.level.i + 1) : G.mode || 'jeu';
  if (G.boss) s += ' · boss ' + (G.boss.kind || G.boss.n || '');
  return s;
}
function perfCounts() {
  if (BG_.on) return null;
  return {
    balls: (G.projs || []).length + (G.eprojs || []).length,
    parts: (G.parts || []).length,
    foes: (G.enemies || []).length + (G.minions || []).length,
  };
}
function perfFrame(raw, upd, drw) {
  if (document.hidden || raw <= 0 || raw > 0.5) return;
  const P = PERF;
  P.n++;
  P.acc += raw;
  P.upd += upd;
  P.drw += drw;
  if (raw > P.worst) P.worst = raw;
  if (P.acc < 1) return;
  const c = perfCounts(),
    cv = BG_.on && BG_.cv ? BG_.cv : cvs,
    s = {
      fps: P.n / P.acc,
      worst: P.worst * 1000,
      upd: P.upd / P.n,
      drw: P.drw / P.n,
      c,
      where: perfWhere(),
      q: qLvl,
      img: cv.width + '×' + cv.height,
      tgt: Q().fps || 60,
      at: Math.round((Date.now() - P.start) / 1000),
    };
  s.wait = Math.max(0, 1000 / s.fps - s.upd - s.drw); // (the rest of each image's time: the graphics card and the browser painting what the code asked for)
  P.n = 0;
  P.acc = 0;
  P.upd = 0;
  P.drw = 0;
  P.worst = 0;
  P.last = s;
  P.secs.push(s);
  if (P.secs.length > 60) P.secs.shift();
  if (c) {
    for (const k in P.peak) P.peak[k] = Math.max(P.peak[k], c[k]);
  }
  if (s.where !== 'menu') {
    P.slow.push(s);
    P.slow.sort((a, b) => a.fps / a.tgt - b.fps / b.tgt);
    if (P.slow.length > 5) P.slow.length = 5;
  }
  if (OPT.perf) perfDraw();
}
// the graphics card, as the browser reports it. "SwiftShader", "llvmpipe" or "Basic Render" = drawing done by the processor:
// the hardware acceleration of the browser is off (the most common reason for a slow game on PC)
function perfGpu() {
  if (PERF.gpu) return PERF.gpu;
  let name = 'inconnue',
    soft = false,
    gl = null;
  try {
    const cv = document.createElement('canvas');
    gl = cv.getContext('webgl') || cv.getContext('experimental-webgl');
    if (!gl) {
      name = 'aucune (WebGL indisponible)';
      soft = true;
    } else {
      const x = gl.getExtension('WEBGL_debug_renderer_info');
      name = String(x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      soft = /swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(name);
      const l = gl.getExtension('WEBGL_lose_context');
      if (l) l.loseContext();
    }
  } catch (e) {
    name = 'erreur : ' + e.message;
  }
  return (PERF.gpu = { name: name.replace(/^ANGLE \((.*)\)$/, '$1').slice(0, 70), soft });
}
function perfShow() {
  if (!PERF.el) {
    PERF.el = document.createElement('div');
    PERF.el.id = 'perf';
    PERF.el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(PERF.el);
  }
  PERF.el.hidden = !OPT.perf;
  if (OPT.perf) {
    perfGpu();
    perfDraw();
  }
}
function perfCol(v, good, bad) {
  return v >= good ? 'ok' : v >= bad ? 'mid' : 'bad';
}
function perfDraw() {
  const el = PERF.el,
    s = PERF.last,
    g = perfGpu();
  if (!el) return;
  el.style.visibility = !BG_.on && !menuEl.hidden ? 'hidden' : ''; // (not over the menus: it would cover their text)
  const esc = t =>
    String(t).replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m]);
  const cv = BG_.on && BG_.cv ? BG_.cv : cvs,
    cw = cv.width,
    ch = cv.height,
    d = window.devicePixelRatio || 1;
  let h = '';
  if (!s) h = '<span class="dim">mesure en cours…</span>\n';
  else {
    h +=
      '<span class="' +
      perfCol(s.fps / s.tgt, 0.92, 0.67) +
      '">' +
      Math.round(s.fps) +
      ' img/s' +
      (s.tgt < 60 ? ' (max ' + s.tgt + ')' : '') +
      '</span>  <span class="' +
      perfCol(-s.worst, -25, -50) +
      '">pire image ' +
      Math.round(s.worst) +
      ' ms</span>\n';
    h +=
      'calcul ' +
      s.upd.toFixed(1) +
      ' ms · dessin <span class="' +
      perfCol(-s.drw, -10, -16) +
      '">' +
      s.drw.toFixed(1) +
      ' ms</span>\n';
    h +=
      'carte graphique / navigateur <span class="' +
      perfCol(-s.wait, -12, -30) +
      '">' +
      Math.round(s.wait) +
      ' ms</span>\n';
    if (s.c)
      h += 'balles ' + s.c.balls + ' · particules ' + s.c.parts + ' · monstres ' + s.c.foes + '\n';
    h += '<span class="dim">' + esc(s.where) + '</span>\n';
  }
  h +=
    'qualité ' +
    esc(Q().n) +
    (qMode === 'auto' ? ' (auto)' : '') +
    ' · image ' +
    cw +
    '×' +
    ch +
    ' (écran ×' +
    +d.toFixed(2) +
    ')\n';
  if (s && s.fps < 45 && qMode !== 'auto' && qMode !== 'eco')
    h += '<span class="mid">conseil : Options → Qualité → Auto</span>\n';
  h += g.soft
    ? '<span class="bad">⚠ accélération graphique désactivée ?\n  ' + esc(g.name) + '</span>'
    : '<span class="dim">' + esc(g.name) + '</span>';
  el.innerHTML = h;
}
function perfReport() {
  const g = perfGpu(),
    f = s =>
      Math.round(s.fps) +
      ' img/s, pire ' +
      Math.round(s.worst) +
      ' ms, calcul ' +
      s.upd.toFixed(1) +
      ' ms, dessin ' +
      s.drw.toFixed(1) +
      ' ms, carte graphique/navigateur ' +
      Math.round(s.wait || 0) +
      ' ms, image ' +
      (s.img || '?') +
      (s.c
        ? ', balles ' + s.c.balls + ', particules ' + s.c.parts + ', monstres ' + s.c.foes
        : '') +
      ', qualité ' +
      s.q +
      ' — ' +
      s.where +
      ' (à ' +
      s.at +
      ' s)';
  const recent = PERF.secs.slice(-10),
    avg = recent.length ? recent.reduce((a, s) => a + s.fps, 0) / recent.length : 0;
  const L = [
    'Scribble Wizards ' + GAME_VERSION + ' — rapport de performance',
    'Navigateur : ' + navigator.userAgent,
    'Carte graphique : ' +
      g.name +
      (g.soft ? '  ⚠ ACCÉLÉRATION MATÉRIELLE PROBABLEMENT DÉSACTIVÉE' : ''),
    'Écran : ' +
      screen.width +
      '×' +
      screen.height +
      ' ×' +
      (window.devicePixelRatio || 1) +
      ' · image du jeu ' +
      cvs.width +
      '×' +
      cvs.height +
      ' · processeur ' +
      (navigator.hardwareConcurrency || '?') +
      ' cœurs',
    'Qualité : ' + qMode + (qMode === 'auto' ? ' (actuellement ' + qLvl + ')' : ''),
    'Moyenne des 10 dernières secondes : ' + Math.round(avg) + ' img/s',
    'Maximum vu : balles ' +
      PERF.peak.balls +
      ', particules ' +
      PERF.peak.parts +
      ', monstres ' +
      PERF.peak.foes,
    'Les moments les plus lents :',
  ];
  L.splice(
    L.length - 1,
    0,
    '(Si les img/s sont basses alors que calcul + dessin restent petits, le temps est perdu dans la carte graphique ou le navigateur.)'
  );
  for (const s of PERF.slow) L.push('  • ' + f(s));
  if (!PERF.slow.length)
    L.push('  (aucun pour l\u2019instant : joue un peu, puis copie à nouveau)');
  return L.join('\n');
}
function perfCopy(done) {
  const t = perfReport();
  const old = () => {
    try {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.position = 'fixed';
      a.style.opacity = '0';
      document.body.appendChild(a);
      a.select();
      const ok = document.execCommand('copy');
      a.remove();
      done(ok);
    } catch (e) {
      done(false);
    }
  };
  if (navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(t).then(() => done(true), old);
  else old();
}
perfShow();
function loop(now) {
  if (Q().fps && now - last < 1000 / Q().fps - 3) {
    requestAnimationFrame(loop);
    return;
  } // Économie: 30 images per second
  const raw = (now - last) / 1000,
    dt = Math.max(0, Math.min(Q().fps ? 0.05 : 0.033, raw));
  last = now;
  qApply();
  const t0 = performance.now(); // (never a negative dt: hideMenu() resets « last »)
  // the adventure map is its own screen: the demo fight behind the menu stops while it is open
  const onMap = G.sub === 'menu' && scrCur === 'levels' && !menuEl.hidden;
  let t1 = t0;
  try {
    if (onMap) {
    } else if (!G.paused) {
      if (G.hitstop > 0) G.hitstop -= dt;
      else {
        AU.demo = G.sub === 'menu';
        try {
          update(G.slowmo > 0 ? dt * 0.35 : dt);
        } finally {
          AU.demo = false;
        }
      }
      G.slowmo = Math.max(0, G.slowmo - dt);
      t1 = performance.now();
      renderBG();
      render();
    } else if (G.needDraw) {
      renderBG();
      render();
      G.needDraw = false;
    }
    if (bookOpen) renderPreview(now / 1000);
    const t2 = performance.now();
    fpsTick(raw, t2 - t0);
    if (!BG_.on && !onMap && !G.paused) perfFrame(raw, t1 - t0, t2 - t1);
  } catch (err) {
    console.error(err);
    ctxHeal();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
