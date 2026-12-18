/* Scribble Wizards — spells.js
   Turns a circle (list of drawings) into a spell description, and fish species. */
/* ---------- spell compile ---------- */
const BODIES = ['square', 'fish', 'coin'],
  SHAPES = ['egg', 'cushion', 'ghost', 'bite', 'star', 'note', 'bomb', 'potion'];
const AURAS = [
    'flame',
    'snow',
    'gravity',
    'bubble',
    'magnet',
    'hourglass',
    'bolt',
    'cloud',
    'tornado',
    'web',
    'shield',
    'tree',
  ],
  SYMBS = ['heart', 'triangle', 'mountain', 'zigzag', 'dots', 'arrow', 'wall', 'portal'];
function compile(ls, sw, dk) {
  const n = {};
  ls.forEach(k => (n[k] = (n[k] || 0) + 1));
  sw = sw | 0;
  if (sw) n.saw = sw;
  const seq = sw ? ['saw', ...ls] : ls.slice(),
    syn = new Set();
  for (let i = 0; i < seq.length - 1; i++)
    for (const s of SYN) if (!s.any && s.a === seq[i] && s.b === seq[i + 1]) syn.add(s.id);
  if (sw && n.fish) syn.add('sawfish');
  // Since 4.7.2 each drawing plays one part in the ball's look: its FORM (the outermost form drawing), its AURA (the outermost aura
  // drawing) or the SYMBOL drawn on it (the outermost symbol drawing). A drawing whose part is already taken adds nothing to the look.
  const looks = [];
  for (const k of ls)
    if ((BODIES.includes(k) || SHAPES.includes(k) || (dk && k === 'zigzag')) && !looks.includes(k))
      looks.push(k);
  const look = looks[0] || null;
  let body = look && BODIES.includes(look) ? look : 'orb';
  if (sw && !look) body = 'saw';
  let shape = 'orb';
  if (look && !BODIES.includes(look))
    shape = dk && look === 'bite' ? 'skull' : look === 'zigzag' ? 'bat' : look;
  let aura = null,
    sym = null;
  for (const d of ls) {
    if (!aura && AURAS.includes(d)) aura = d;
    if (!sym && SYMBS.includes(d) && !(dk && d === 'zigzag')) sym = d;
  }
  return {
    n,
    syn,
    saw: sw,
    body,
    shape,
    aura,
    sym,
    extras: looks.slice(1),
    layers: ls.slice(),
    dark: !!dk,
  };
}
const compW = w => compile(w.layers, w.saw, w.dark);
function spellCol(k) {
  if (k.dark) {
    if (k.n.flame) return '#c34dff';
    if (k.n.snow) return '#5fe3b0';
    if (k.n.bubble) return '#8dff6a';
    return '#a45cff';
  }
  if (k.syn.has('icefire')) return '#7fc8ff';
  const l = k.layers;
  if (k.n.flame) return '#ff8a3d';
  if (k.n.snow) return '#8fe3ff';
  return l.length ? SM[l[l.length - 1]].c : '#c39bff';
}

const FISH = [
  { n: 'Poisson rouge', b: '#ff8a2a', f: '#ffc06b' },
  { n: 'Poisson-clown', b: '#ff7a1a', f: '#ff9a3a', stripes: '#fff', edge: 1 },
  { n: 'Requin', b: '#8fa3b5', f: '#6c8193', shark: 1 },
  { n: 'Poisson-globe', b: '#f2d24a', f: '#d9a82a', puff: 1 },
  { n: 'Poisson-lune', b: '#c7c9d9', f: '#a0a3ba', moon: 1 },
  { n: 'Espadon', b: '#3b74d9', f: '#2a55a8', sword: 1 },
  { n: 'Poisson tropical', b: '#3be0c9', f: '#ff4fa0', stripes: '#ffe14d' },
  { n: 'Sardine', b: '#b9cfe0', f: '#7f97ad' },
];
const SAWFISH = { n: 'Poisson-scie', b: '#7f93a6', f: '#5d7186', saw: 1, shark: 1 };
const WHALE = { n: 'Baleine', b: '#3a6fb0', f: '#2a5590', belly: '#dfefff', whale: 1 };
const PIRANHA = { n: 'Piranha', b: '#5a6470', f: '#3c434c', belly: '#ff4d4d', teeth: 1 };
