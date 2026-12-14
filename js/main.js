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
function fpsAuto() {
  if (qMode !== 'auto') return;
  const i = QORDER.indexOf(qLvl);
  if (FPS.fps < (Q().fps ? 27 : 48) && i < QORDER.length - 1) {
    qLvl = QORDER[i + 1];
    FPS.good = -3;
    ccClear();
    resize();
    qLabel();
  } else if (Q().fps ? FPS.busy / Math.max(1, FPS.bn) < 9 : FPS.fps > 58.5) {
    FPS.good++;
    if (FPS.good >= 4 && i > 0) {
      qLvl = QORDER[i - 1];
      FPS.good = -6;
      ccClear();
      resize();
      qLabel();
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
function loop(now) {
  if (Q().fps && now - last < 1000 / Q().fps - 3) {
    requestAnimationFrame(loop);
    return;
  } // Économie: 30 images per second
  const raw = (now - last) / 1000,
    dt = Math.min(Q().fps ? 0.05 : 0.033, raw);
  last = now;
  const t0 = performance.now();
  // the adventure map is its own screen: the demo fight behind the menu stops while it is open
  const onMap = G.sub === 'menu' && scrCur === 'levels' && !menuEl.hidden;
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
      renderBG();
      render();
    } else if (G.needDraw) {
      renderBG();
      render();
      G.needDraw = false;
    }
    if (bookOpen) renderPreview(now / 1000);
    fpsTick(raw, performance.now() - t0);
  } catch (err) {
    console.error(err);
    ctxHeal();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
