/* Scribble Wizards — input.js
   Canvas sizing, mouse/touch and keyboard input. */
/* ---------- canvas sizing & input ---------- */
document.addEventListener('keydown', ev => {
  const Q = G.sq;
  if (!Q || ev.repeat || !(ev.key === ' ' || ev.key === 'Enter')) return;
  if (Q.k === 'jq' && Q.st === 'clash') {
    ev.preventDefault();
    jqClick(W / 2 + rnd(-200, 200), H / 2 + rnd(-100, 100));
  } else if (Q.k === 'fin') jqClick(0, 0);
});
let scale = 1;
const bgc = $('#bgc'),
  bctx = bgc.getContext('2d', { alpha: false });
let bgBlood = -1,
  bgW = 0;
// The resolution of a canvas: the screen's own sharpness, but never above what the quality allows, and never more than
// about 3.7 million pixels (2560×1440): beyond that a weak graphics chip spends its time filling pixels nobody can tell apart
function cvDpr(w, h) {
  let d = Math.min(window.devicePixelRatio || 1, Q().dpr);
  const px = w * h * d * d,
    MAX = 2560 * 1440;
  if (px > MAX) d *= Math.sqrt(MAX / px);
  return d;
}
function resize() {
  const r = cvs.getBoundingClientRect(),
    d = cvDpr(r.width, r.height);
  for (const c of [cvs, bgc]) {
    c.width = Math.max(1, Math.round(r.width * d));
    c.height = Math.max(1, Math.round(r.height * d));
  }
  scale = cvs.width / W;
  bgW = 0;
  G.needDraw = true;
}
function renderBG() {
  if (bgW === bgc.width && Math.abs(G.blood - bgBlood) < 0.02) return;
  bgBlood = G.blood;
  bgW = bgc.width;
  bctx.setTransform(bgc.width / W, 0, 0, bgc.height / H, 0, 0);
  bctx.drawImage(BG, 0, 0);
  drawSky(bctx);
}
const ro = new ResizeObserver(resize);
ro.observe(cvs);
const arena = $('#arena');
const toWorld = e => {
  const r = cvs.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
};
arena.addEventListener('pointerdown', e => {
  if (e.target.closest('.overlay,.bookbtn,#menu,.hudbtn,.tools,.wavetab')) return;
  const wp = toWorld(e);
  if (G.qte) {
    e.preventDefault();
    qteClick(wp.x, wp.y);
    return;
  }
  if (G.sq) {
    e.preventDefault();
    jqClick(wp.x, wp.y);
    return;
  }
  if (starBtnHit(wp)) {
    e.preventDefault();
    starCall(WZ[0]);
    return;
  }
  G.aim = wp;
  if (G.mode === 'arena' && Math.hypot(wp.x - (W - 190), wp.y - 84) < 72) {
    openBook(0);
    return;
  }
  if (G.mode === 'duel') {
    if (Math.hypot(wp.x - 84, wp.y - 150) < 58) openBook(0);
    else if (Math.hypot(wp.x - (W - 84), wp.y - 150) < 58) openBook(1);
    return;
  }
  G.firing = true;
  try {
    arena.setPointerCapture(e.pointerId);
  } catch (_) {}
  if (WZ[0].cd <= 0 && !G.over) fire(WZ[0]);
});
arena.addEventListener('pointermove', e => {
  if (G.sub === 'menu' || !document.getElementById('menu').hidden) return;
  G.aim = toWorld(e);
});
const stop = () => (G.firing = false);
arena.addEventListener('pointerup', stop);
arena.addEventListener('pointercancel', stop);
window.addEventListener('keydown', e => {
  if (
    (e.key === 'e' || e.key === 'E') &&
    !e.repeat &&
    !bookOpen &&
    !(e.target instanceof HTMLInputElement) &&
    G.mode !== 'menu' &&
    G.sub !== 'menu' &&
    document.getElementById('menu').hidden
  ) {
    starCall(WZ[0]);
  }
});
arena.addEventListener('contextmenu', e => {
  if (G.sub === 'menu') return;
  e.preventDefault();
  if (!bookOpen) starCall(WZ[0]);
});
window.addEventListener('keydown', e => {
  if (
    e.code === 'Space' &&
    !bookOpen &&
    !(e.target instanceof HTMLInputElement) &&
    G.mode === 'arena' &&
    G.sub !== 'menu' &&
    document.getElementById('menu').hidden
  ) {
    e.preventDefault();
    if (WZ[0].cd <= 0 && !G.over) fire(WZ[0]);
  }
});
