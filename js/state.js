/* Scribble Wizards — state.js
   Wizards, global game state and quality settings. */
/* ---------- wizards & game state ---------- */
// Hard mode is a new game: the first wizard keeps a separate set of spells and wand there.
const hardProf = () => {
  const a = store.get('sw_adv', null);
  return !!(a && a.hard && a.stars && (a.stars.l16 || 0) > 0);
};
// the first wizard was called Merlin until 5.0.0: a save that kept that default name becomes Titi, once
if (!store.get('sw_titi', 0)) {
  const d = store.get('sw_w0', null);
  if (d && d.name === 'Merlin') {
    d.name = 'Titi';
    store.set('sw_w0', d);
  }
  store.set('sw_titi', 1);
}
// the name on screen: Titi as the dark mage is « Dark Titi »; a name chosen by the player never changes
const wName = w => (w.dark && w.name === 'Titi' ? 'Dark Titi' : w.name);
function mkWiz(i) {
  let d = store.get('sw_w' + i, null) || {};
  if (!i && hardProf()) {
    const h = store.get('sw_w0h', null) || {};
    d = {
      robe: d.robe,
      skin: d.skin,
      dskin: d.dskin,
      name: d.name,
      layers: h.layers || [],
      saw: h.saw,
      dark: d.dark,
      wand: h.wand,
      cxc: h.cxc,
      circ: h.circ,
    };
  }
  return {
    i,
    x: i ? W - 150 : 150,
    side: i ? -1 : 1,
    robe: d.robe || (i ? '#e0457b' : '#6b4cff'),
    skin: typeof d.skin === 'string' ? d.skin : null,
    dskin: typeof d.dskin === 'string' ? d.dskin : null,
    name: d.name || (i ? 'Morgane' : 'Titi'),
    layers: cleanL(d.layers || []),
    saw: clamp(Number(d.saw) || 0, 0, 3),
    dark: !!d.dark,
    wand: d.wand || 'bois',
    cxc: cxCleanC(d.cxc),
    circ: d.circ === 'codex' ? 'codex' : 'normal',
    hurt: 0,
    recoil: 0,
    cd: 0,
    haste: 0,
    aim: i ? Math.PI + 0.2 : -0.2,
    ent: null,
  };
}
const WZ = [mkWiz(0), mkWiz(1)];
let ed = 0;
const CW = () => WZ[ed];
const saveW = w => {
  if (!w.i && hardProf()) {
    const d = store.get('sw_w0', null) || {};
    store.set(
      'sw_w0',
      Object.assign(d, {
        robe: w.robe,
        skin: w.skin || null,
        dskin: w.dskin || null,
        name: w.name,
        dark: w.dark,
      })
    );
    store.set('sw_w0h', { layers: w.layers, saw: w.saw, wand: w.wand, cxc: w.cxc, circ: w.circ });
    return;
  }
  store.set('sw_w' + w.i, {
    robe: w.robe,
    skin: w.skin || null,
    dskin: w.dskin || null,
    name: w.name,
    layers: w.layers,
    saw: w.saw,
    dark: w.dark,
    wand: w.wand,
    cxc: w.cxc,
    circ: w.circ,
  });
};
function reloadW0() {
  const n = mkWiz(0),
    w = WZ[0];
  for (const k of ['layers', 'saw', 'wand', 'codex', 'dark']) w[k] = n[k];
}
const cvs = $('#game');
let ctx = cvs.getContext('2d');
const G = {
  mode: 'arena',
  projs: [],
  parts: [],
  props: [],
  enemies: [],
  plants: [],
  pickups: [],
  zones: [],
  bolts: [],
  texts: [],
  shake: 0,
  hearts: 5,
  maxHearts: 5,
  wave: 0,
  waveActive: false,
  spawnQ: [],
  spawnT: 0,
  score: 0,
  broken: 0,
  cast: [],
  aim: { x: 900, y: 560 },
  firing: false,
  banner: null,
  over: false,
  time: 0,
  steal: 0,
  minions: [],
  blood: 0,
  budget: store.get('sw_budget', 10),
  duelMap: 0,
  duel: { state: 'idle', t: 0 },
  later: [],
  timeStop: 0,
  flash: 0,
  wands: [],
  sub: 'menu',
  eprojs: [],
  decals: [],
  lights: [],
  boss: null,
  level: null,
  advWave: 0,
  nextT: 0,
  tipT: 0,
  combo: 0,
  comboT: 0,
  hitstop: 0,
  slowmo: 0,
  letterbox: 0,
  theme: null,
};
const later = (t, fn) => G.later.push({ t, fn });
// Glow (shadow blur) is the most expensive effect: it is turned off on its own when the screen gets crowded.
const glowOn = () => QUAL[qLvl].glow && !G.crowd;
const QUAL = {
  haute: { dpr: 2, parts: 1700, glow: true, txt: 60, n: 'Haute' },
  normale: { dpr: 1.25, parts: 1000, glow: true, txt: 45, n: 'Normale' },
  rapide: { dpr: 0.8, parts: 450, glow: false, txt: 30, n: 'Rapide' },
  // for small machines: low resolution, few particles, no glow, 30 images per second
  eco: { dpr: 0.6, parts: 200, glow: false, txt: 20, n: 'Économie', fps: 30, lite: true },
};
const QORDER = ['haute', 'normale', 'rapide', 'eco'];
let qMode = store.get('sw_q', 'auto');
if (qMode !== 'auto' && !QUAL[qMode]) qMode = 'auto';
let qLvl = qMode === 'auto' ? 'normale' : qMode;
const Q = () => QUAL[qLvl];
const FPS = { acc: 0, n: 0, good: 0, fps: 60, busy: 0, bn: 0 };
