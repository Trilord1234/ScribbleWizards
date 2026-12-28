/* Scribble Wizards — duel.js
   Duel mode: start and end of a duel, spell clashes (the arenas and the AI are in duel-arenas.js). */
/* ---------- duel ---------- */
// the two wizards on their spawn floors, a new AI for each (duel-arenas.js)
function setupDuel() {
  PVP.setup();
}
function startDuel() {
  G.minions = [];
  if (G.budget) {
    const bad = WZ.find(w => circCost(w) > G.budget);
    if (bad) {
      banner(
        bad.name + ' a un sort trop cher !',
        'Budget : ' + G.budget + ' de magie. Retire des dessins.'
      );
      sfx('remove');
      openBook(bad.i);
      return;
    }
  }
  G.later = [];
  G.projs = [];
  G.zones = [];
  G.pickups = [];
  G.bolts = [];
  if (G.duel.state === 'end') pickMap();
  G.props = buildDuel();
  setupDuel();
  G.duel = { state: 'count', t: 3.2, last: 4 };
  banner(
    DUEL_MAPS[G.duelMap].n,
    (G.budget ? 'Budget : ' + G.budget + ' de magie' : 'Magie libre') + ' · ' + PVP.hp() + ' PV'
  );
  updUI();
}
function duelEnd(loser) {
  if (G.duel.state !== 'fight') return;
  PVP.koShot(loser);
  G.duel.state = 'end';
  const win = WZ[1 - loser.wz.i];
  sfx('ko');
  later(0.5, () => sfx('fanfare'));
  banner(
    wName(win) + ' gagne !',
    (win.dark ? 'La magie noire' : 'La magie blanche') + " l'emporte. Revanche ?"
  );
  sfx('win');
  G.shake = 12;
  for (let i = 0; i < 120; i++)
    part(
      'chunk',
      rnd(0, W),
      rnd(-100, 0),
      rnd(-60, 60),
      rnd(50, 200),
      rnd(2, 4),
      0,
      ['#ffd84d', '#ff6fae', '#62f0dd', '#b48cff', '#7cf2c8'][i % 5],
      { g: 200, w: rnd(6, 12), h: rnd(4, 8), vr: rnd(-8, 8) }
    );
  updUI();
}
function clashes() {
  const A = G.projs.filter(p => !p.dead && p.owner === WZ[0]),
    B = G.projs.filter(p => !p.dead && p.owner === WZ[1]);
  if (!A.length || !B.length) return;
  for (const p of A) {
    if (p.dead) continue;
    for (const q of B) {
      if (q.dead) continue;
      const rr = p.r + q.r + 6;
      if (Math.abs(p.x - q.x) > rr || Math.abs(p.y - q.y) > rr) continue;
      if ((p.x - q.x) ** 2 + (p.y - q.y) ** 2 < rr * rr) {
        clash(p, q);
        if (p.dead) break;
      }
    }
  }
}
function clash(p, q) {
  const a = p.dmg * (p.spec.saw ? 1.5 : 1),
    b = q.dmg * (q.spec.saw ? 1.5 : 1),
    x = (p.x + q.x) / 2,
    y = (p.y + q.y) / 2;
  if (a > b || (a === b && Math.random() < 0.5)) {
    q.dead = true;
    p.dmg -= b * 0.6;
    if (p.dmg < 4) p.dead = true;
  } else {
    p.dead = true;
    q.dmg -= a * 0.6;
    if (q.dmg < 4) q.dead = true;
  }
  burst(x, y, spellCol(p.spec), 10, 320);
  burst(x, y, spellCol(q.spec), 10, 320);
  part('sring', x, y, 0, 0, 0.35, 55, '#ffffff');
  sfx('clash');
  G.shake = Math.max(G.shake, 3);
}
// the countdown, the sudden death, the AI, the potion, the clashes (duel-arenas.js)
function upDuel(dt) {
  PVP.step(dt);
}
