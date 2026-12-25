// =========================================================================================
// The 3D cinematics of the finale (5.0): a tiny registry. Each scene lives in its own module
// (scene_<name>.js) and exports one function (opts) -> Promise('end' | 'skip' | 'nogl').
// The game calls window.SWIntro.scene(name, opts). Add your line below; keep this file tiny.
// =========================================================================================
import { offer } from './scene_offer.js';
import { ko } from './scene_ko.js';
import { blast } from './scene_blast.js';
import { qtefail } from './scene_qtefail.js';
import { codex } from './scene_codex.js';

const REG = {
  offer,
  ko,
  blast,
  qtefail,
  codex,
};
export function scene(name, opts = {}) {
  const f = REG[name];
  if (!f) return Promise.resolve('nogl'); // (unknown scene: the game keeps its 2D way)
  try { return f(opts) } catch (e) { console.error(e); return Promise.resolve('nogl') }
}
export function register(name, fn) { REG[name] = fn }
