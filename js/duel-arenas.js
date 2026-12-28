/* Scribble Wizards — duel-arenas.js
   5.0.0: the duel in four arenas with floors, ladders and cover: the maps and their paths, the bodies of the wizards, the camera and the drawing, the AI. */
/* ---------- duel arenas ---------- */
// The duel's four arenas (5.0.0). Each has floors (one-way platforms: a wizard jumps up through them and stands on them, a
// ball is stopped by them), ladders / ropes / chains to climb, cover that stops balls and breaks, and its own decor.
// Floors are props of kind 'ledge' (never broken); the decor is painted once in a cache.
// The game calls PVP by name:
//   arena.js        DUEL_MAPS is filled here (n, geo, b(add))
//   art-props.js    drawProp (the arenas' prop kinds)          props.js   hitProp (hitLedge)
//   enemies.js      upMage (body, stepBody, wizCC), zoneFx
//   projectiles.js  end, aoe (liftY), shoot / fire (tune), dmgEnemy (numbers)     dark-army.js  tooHigh
//   duel.js         setup, step, koShot                        ui.js      setMode (quit)
//   themes.js       curTheme (cur)                             render.js  render
// PVP.on() is true during a duel only: the adventure, the training and the menu never go through this file.
const PVP = {
  T: 20, // thickness of a floor (its prop)
  maps: [],
};
(function () {
  const G0 = GROUND;
  // ----- the arenas -----
  // floors: [x1, x2, y]  (the ground, [0, W, GROUND], is added as floor 0)
  // ladders: [x, yTop, yBottom]  (yTop / yBottom: the floors it joins)
  // cover: [kind, x, yFeet, w, h, hp]  (x = left side; yFeet = the floor it stands on)
  // spawn: [[x, floorY], [x, floorY]]
  PVP.maps = [
    {
      n: 'La bibliothèque du château',
      theme: 'night',
      st: 'lib',
      floors: [
        [40, 560, 575],
        [1040, 1560, 575],
        [520, 1080, 360],
        [150, 340, 370],
        [1260, 1450, 370],
      ],
      ladders: [
        [150, 575, G0, 'wood'],
        [1450, 575, G0, 'wood'],
        [250, 370, 575, 'wood'],
        [1350, 370, 575, 'wood'],
        [800, 360, G0, 'rope'],
      ],
      cover: [
        ['shelf', 400, 575, 74, 128, 70],
        ['shelf', 1126, 575, 74, 128, 70],
        ['crate', 560, G0, 56, 56, 30],
        ['crate', 560, G0 - 56, 56, 56, 30],
        ['crate', 616, G0, 56, 56, 30],
        ['crate', 984, G0, 56, 56, 30],
        ['crate', 984, G0 - 56, 56, 56, 30],
        ['crate', 928, G0, 56, 56, 30],
        ['shelf', 640, 360, 74, 128, 70],
        ['shelf', 886, 360, 74, 128, 70],
        ['barrel', 330, G0, 46, 62, 40],
        ['barrel', 1224, G0, 46, 62, 40],
        ['vase', 420, 575 - 128, 34, 44, 12],
        ['vase', 1146, 575 - 128, 34, 44, 12],
        ['vase', 783, 360, 34, 44, 12],
      ],
      spawn: [
        [110, G0],
        [1490, G0],
      ],
    },
    {
      n: 'La grotte du yéti',
      theme: 'snow',
      st: 'ice',
      floors: [
        [0, 420, 600],
        [1180, 1600, 600],
        [470, 780, 420],
        [820, 1130, 420],
        [110, 330, 400],
        [1270, 1490, 400],
      ],
      ladders: [
        [330, 600, G0, 'rope'],
        [1270, 600, G0, 'rope'],
        [640, 420, G0, 'rope'],
        [960, 420, G0, 'rope'],
        [220, 400, 600, 'rope'],
        [1380, 400, 600, 'rope'],
      ],
      cover: [
        ['iceblock', 500, G0, 80, 118, 70],
        ['iceblock', 1020, G0, 80, 118, 70],
        ['snowman', 250, 600, 70, 126, 60],
        ['snowman', 1280, 600, 70, 126, 60],
        ['iceblock', 700, 420, 66, 100, 60],
        ['iceblock', 834, 420, 66, 100, 60],
        ['vase', 470, 420, 34, 44, 12],
        ['vase', 1096, 420, 34, 44, 12],
      ],
      spawn: [
        [90, 600],
        [1510, 600],
      ],
    },
    {
      n: 'La forge de lave',
      theme: 'volcano',
      st: 'forge',
      floors: [
        [560, 1040, 575],
        [0, 300, 430],
        [1300, 1600, 430],
        [650, 950, 330],
      ],
      lava: [690, 910],
      ladders: [
        [610, 575, G0, 'chain'],
        [990, 575, G0, 'chain'],
        [190, 430, G0, 'chain'],
        [1410, 430, G0, 'chain'],
        [800, 330, 575, 'chain'],
      ],
      cover: [
        ['anvil', 420, G0, 96, 72, 170],
        ['anvil', 1084, G0, 96, 72, 170],
        ['barrel', 230, G0, 46, 62, 40],
        ['barrel', 1324, G0, 46, 62, 40],
        ['barrel', 230, G0 - 62, 46, 62, 40],
        ['crate', 40, 430, 56, 56, 30],
        ['crate', 1504, 430, 56, 56, 30],
        ['crate', 40, 430 - 56, 56, 56, 30],
        ['crate', 1504, 430 - 56, 56, 56, 30],
        ['anvil', 676, 575, 80, 62, 150],
        ['anvil', 844, 575, 80, 62, 150],
        ['vase', 783, 330, 34, 44, 12],
      ],
      spawn: [
        [110, G0],
        [1490, G0],
      ],
    },
    {
      n: 'La tour aux étoiles',
      theme: 'void',
      st: 'star',
      floors: [
        [560, 1040, 575],
        [600, 1000, 360],
        [70, 390, 525],
        [1210, 1530, 525],
        [250, 470, 345],
        [1130, 1350, 345],
      ],
      ladders: [
        [700, 575, G0, 'beam'],
        [900, 360, 575, 'beam'],
        [130, 525, G0, 'beam'],
        [1470, 525, G0, 'beam'],
        [300, 345, 525, 'beam'],
        [1300, 345, 525, 'beam'],
      ],
      cover: [
        ['twall', 566, 575, 26, 112, 220],
        ['twall', 1008, 575, 26, 112, 220],
        ['crystal', 210, 525, 54, 104, 55],
        ['crystal', 1336, 525, 54, 104, 55],
        ['crystal', 470, G0, 60, 112, 55],
        ['crystal', 1070, G0, 60, 112, 55],
        ['crate', 772, 360, 56, 56, 30],
        ['vase', 783, 360 - 56, 34, 44, 12],
      ],
      spawn: [
        [180, 525],
        [1420, 525],
      ],
    },
  ];
  // ----- floors and the navigation graph -----
  // F: list of floors {i, x1, x2, y}; F[0] is the ground. Links (from floor a to floor b):
  //   lad: climb a ladder at x; drop: fall through the floor at x (it lands on b); jump: jump from x to (lx, b)
  const JMAX = 235, // highest jump up (a floor 235 above can be reached; the jump goes ~290 high)
    LEAP = 250; // widest gap jumped over
  function landAt(F, x, y, skip) {
    // the first floor met by a fall from (x, y)
    let best = null;
    for (const f of F) {
      if (f === skip || f.y <= y + 1 || x < f.x1 || x > f.x2) continue;
      if (!best || f.y < best.y) best = f;
    }
    return best;
  }
  function build(m) {
    const F = [{ i: 0, x1: 0, x2: W, y: G0 }];
    if (m.lava) {
      F[0].x2 = m.lava[0];
      F.push({ i: 1, x1: m.lava[1], x2: W, y: G0 });
    }
    for (const f of m.floors) F.push({ i: F.length, x1: f[0], x2: f[1], y: f[2] });
    const L = [];
    const link = (a, b, o) => {
      L.push(Object.assign({ a, b }, o));
    };
    const fAt = (x, y) => F.find(f => Math.abs(f.y - y) < 3 && x >= f.x1 - 1 && x <= f.x2 + 1);
    m.lads = [];
    for (const l of m.ladders) {
      const [x, yt, yb, kind] = l,
        top = fAt(x, yt),
        bot = fAt(x, yb);
      if (!top || !bot) {
        console.warn('pvp2: ladder without floor', m.n, l);
        continue;
      }
      const ld = { x, yt, yb, kind, top: top.i, bot: bot.i };
      m.lads.push(ld);
      link(bot.i, top.i, { t: 'lad', x, lx: x, ld, cost: (yb - yt) / 300 + 0.2 }); // (the AI likes ladders: they are the show)
      link(top.i, bot.i, { t: 'lad', x, lx: x, ld, cost: (yb - yt) / 300 + 0.2 });
    }
    for (const a of F) {
      // drops (through the floor, or off its ends)
      if (a.i > 0 && !(m.lava && a.i === 1)) {
        const seen = new Map();
        const xs = [];
        for (let x = a.x1 + 24; x <= a.x2 - 24; x += 24) xs.push(x);
        xs.push(a.x1 - 30, a.x2 + 30);
        for (const x of xs) {
          if (x < 30 || x > W - 30) continue;
          const b = landAt(F, x, a.y, a);
          if (!b) continue;
          if (m.lava && b.i <= 1 && x > m.lava[0] - 30 && x < m.lava[1] + 30) continue;
          if (!seen.has(b.i)) seen.set(b.i, []);
          seen.get(b.i).push(x);
        }
        for (const [bi, arr] of seen)
          for (const x of arr.filter((_, k) => k % 3 === 0 || k === arr.length - 1))
            link(a.i, bi, {
              t: 'drop',
              x: clamp(x, a.x1 + 4, a.x2 - 4),
              lx: x,
              edge: x < a.x1 || x > a.x2,
              cost: 0.35 + (F[bi].y - a.y) / 1400,
            });
      }
      for (const b of F) {
        if (a === b) continue;
        const dy = a.y - b.y;
        // jump up through b (b above a, over a)
        if (dy > 20 && dy <= JMAX) {
          const lo = Math.max(a.x1, b.x1) + 26,
            hi = Math.min(a.x2, b.x2) - 26;
          if (hi >= lo) {
            for (const x of [lo, (lo + hi) / 2, hi]) {
              if (landAt(F, x, b.y - 300, null) !== b) continue; // something above b would stop it
              link(a.i, b.i, { t: 'jump', x, lx: x, cost: 1.15 });
            }
          } else {
            // b is beside a: jump from a's end towards b
            const right = b.x1 >= a.x2,
              gap = right ? b.x1 - a.x2 : a.x1 - b.x2;
            if (gap >= 0 && gap < 150) {
              const x = right ? a.x2 - 10 : a.x1 + 10,
                lx = right ? b.x1 + 40 : b.x2 - 40;
              link(a.i, b.i, { t: 'jump', x, lx, cost: 1.2 });
            }
          }
        }
        // leap over a gap (about the same height)
        if (Math.abs(dy) <= 40) {
          const right = b.x1 >= a.x2,
            gap = right ? b.x1 - a.x2 : a.x1 - b.x2;
          if (gap > 0 && gap <= LEAP) {
            const x = right ? a.x2 - 8 : a.x1 + 8,
              lx = right ? b.x1 + 36 : b.x2 - 36;
            link(a.i, b.i, { t: 'jump', x, lx, cost: 0.9 + gap / 400, leap: 1 });
          }
        }
      }
    }
    m.F = F;
    m.L = L;
    m.byA = F.map(f => L.filter(l => l.a === f.i));
    // spots the AI may want to stand on (every 50 px of every floor)
    m.spots = [];
    for (const f of F)
      for (let x = Math.max(f.x1 + 26, 40); x <= Math.min(f.x2 - 26, W - 40); x += 50)
        if (!(f.y <= 420 && (x < 200 || x > W - 200))) m.spots.push({ f: f.i, x, y: f.y }); // (not under the corner HUD)
    // check: every floor can reach every other one
    const reach = s => {
      const seen = new Set([s]),
        q = [s];
      while (q.length) {
        const i = q.shift();
        for (const l of m.byA[i]) if (!seen.has(l.b)) (seen.add(l.b), q.push(l.b));
      }
      return seen.size;
    };
    for (const f of F)
      if (reach(f.i) !== F.length) console.warn('pvp2: floor not linked', m.n, f.i);
  }
  PVP.maps.forEach(build);

  // ----- the duel maps (the game's DUEL_MAPS, same shape: n + b(add)) -----
  const T = PVP.T;
  for (const m of PVP.maps)
    DUEL_MAPS.push({
      n: m.n,
      geo: m,
      b: add => {
        for (const f of m.F)
          if (f.y < G0) add('ledge', f.x1, f.y, f.x2 - f.x1, T, 1e9, { stack: false, ledge: m.st });
        for (const [k, x, y, w, h, hp] of m.cover)
          add(k, x, y - h, w, h, hp, k === 'twall' || k === 'anvil' ? { stack: false } : {});
      },
    });
  PVP.cur = () => DUEL_MAPS[G.duelMap % DUEL_MAPS.length].geo;

  // ----- the arenas' prop kinds (their colours are in PROPCOL, arena.js) -----
  const LEDGEC = { lib: '#8a5a2b', ice: '#cdeeff', forge: '#5a5560', star: '#7d6fa8' }; // the chips of a floor, per arena style

  // ----- drawing -----
  const BOOKC = [
    '#c0392b',
    '#2e86c1',
    '#27ae60',
    '#f1c40f',
    '#8e44ad',
    '#e67e22',
    '#16a085',
    '#d35480',
  ];
  function cracks(c, q, x, y, w, h) {
    if (!q.stage) return;
    const R = seeded(q.seed);
    c.strokeStyle = 'rgba(30,20,30,.75)';
    c.lineWidth = 2.5;
    c.lineCap = 'round';
    for (let i = 0; i < q.stage * 2; i++) {
      let px = x + R() * w,
        py = y + R() * h * 0.4;
      c.beginPath();
      c.moveTo(px, py);
      for (let k = 0; k < 3; k++) {
        px += (R() - 0.5) * w * 0.5;
        py += R() * h * 0.25;
        c.lineTo(clamp(px, x + 2, x + w - 2), Math.min(py, y + h - 2));
      }
      c.stroke();
    }
  }
  const PAINTP = {
    shelf(c, q) {
      const { x, y, w, h } = q;
      c.fillStyle = '#5a3418';
      rrect(c, x, y, w, h, 5);
      c.fill();
      c.fillStyle = '#3a200c';
      c.fillRect(x + 6, y + 6, w - 12, h - 12);
      const rows = 3,
        rh = (h - 12) / rows,
        R = seeded(q.seed + 3);
      for (let r = 0; r < rows; r++) {
        let bx = x + 8;
        const by = y + 6 + r * rh;
        while (bx < x + w - 12) {
          const bw = 6 + R() * 6,
            bh = rh - 6 - R() * 8;
          if (q.stage > r) {
            if (R() < 0.45) {
              bx += bw + 1;
              continue;
            }
          }
          c.fillStyle = BOOKC[(R() * BOOKC.length) | 0];
          c.fillRect(bx, by + rh - 3 - bh, bw, bh);
          c.fillStyle = 'rgba(255,255,255,.35)';
          c.fillRect(bx + 1, by + rh - 3 - bh + 4, bw - 2, 2);
          bx += bw + 1;
        }
        c.fillStyle = '#7a4a26';
        c.fillRect(x + 4, by + rh - 4, w - 8, 5);
      }
      c.strokeStyle = '#2a1608';
      c.lineWidth = 3;
      rrect(c, x, y, w, h, 5);
      c.stroke();
      c.fillStyle = '#8a5a2b';
      c.fillRect(x - 3, y - 4, w + 6, 8);
      cracks(c, q, x, y, w, h);
    },
    iceblock(c, q) {
      const { x, y, w, h } = q;
      const g = c.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, 'rgba(225,248,255,.92)');
      g.addColorStop(0.55, 'rgba(150,215,245,.88)');
      g.addColorStop(1, 'rgba(95,170,225,.9)');
      c.fillStyle = g;
      rrect(c, x, y, w, h, 10);
      c.fill();
      c.strokeStyle = '#e8fbff';
      c.lineWidth = 3;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)';
      c.beginPath();
      c.moveTo(x + 10, y + 12);
      c.lineTo(x + 22, y + 12);
      c.lineTo(x + 12, y + h * 0.6);
      c.lineTo(x + 8, y + h * 0.6);
      c.fill();
      c.fillStyle = '#f7fdff';
      rrect(c, x - 2, y - 6, w + 4, 12, 6);
      c.fill();
      cracks(c, q, x, y, w, h);
    },
    snowman(c, q) {
      const { x, y, w, h } = q,
        cx = x + w / 2;
      const ball = (yy, r) => {
        const g = c.createRadialGradient(cx - r * 0.35, yy - r * 0.35, r * 0.2, cx, yy, r);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#bcd6ee');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx, yy, r, 0, TAU);
        c.fill();
      };
      ball(y + h - 30, 34);
      ball(y + h - 78, 25);
      ball(y + h - 112, 17);
      c.fillStyle = '#222';
      c.beginPath();
      c.arc(cx - 6, y + h - 116, 2.6, 0, TAU);
      c.arc(cx + 6, y + h - 116, 2.6, 0, TAU);
      c.fill();
      c.fillStyle = '#ff8a3d';
      c.beginPath();
      c.moveTo(cx, y + h - 112);
      c.lineTo(cx + 16, y + h - 109);
      c.lineTo(cx, y + h - 106);
      c.fill();
      c.fillStyle = '#d6304a';
      c.fillRect(cx - 18, y + h - 98, 36, 7);
      c.fillRect(cx + 8, y + h - 98, 7, 22);
      c.fillStyle = '#333';
      for (const k of [0, 1, 2]) {
        c.beginPath();
        c.arc(cx, y + h - 66 + k * 12, 2.6, 0, TAU);
        c.fill();
      }
      if (q.stage < 2) {
        c.strokeStyle = '#6b4220';
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(cx - 20, y + h - 80);
        c.lineTo(cx - 40, y + h - 98);
        c.moveTo(cx + 20, y + h - 80);
        c.lineTo(cx + 40, y + h - 96);
        c.stroke();
      }
      cracks(c, q, x + 10, y + 10, w - 20, h - 20);
    },
    anvil(c, q) {
      const { x, y, w, h } = q;
      c.fillStyle = '#2e2a33';
      c.beginPath();
      c.moveTo(x + w * 0.28, y + h);
      c.lineTo(x + w * 0.72, y + h);
      c.lineTo(x + w * 0.62, y + h * 0.45);
      c.lineTo(x + w * 0.38, y + h * 0.45);
      c.fill();
      const g = c.createLinearGradient(0, y, 0, y + h * 0.5);
      g.addColorStop(0, '#7a7482');
      g.addColorStop(1, '#3e3946');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w, y);
      c.lineTo(x + w, y + h * 0.22);
      c.quadraticCurveTo(x + w * 0.7, y + h * 0.3, x + w * 0.66, y + h * 0.5);
      c.lineTo(x + w * 0.34, y + h * 0.5);
      c.quadraticCurveTo(x + w * 0.2, y + h * 0.3, x - 14, y + h * 0.12);
      c.closePath();
      c.fill();
      c.strokeStyle = '#1c1920';
      c.lineWidth = 2.5;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,.25)';
      c.fillRect(x + 4, y + 3, w - 8, 4);
      cracks(c, q, x, y, w, h * 0.5);
    },
    crystal(c, q) {
      const { x, y, w, h } = q,
        cx = x + w / 2,
        t = G.time;
      const tip = (dx, hh, ww, col) => {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(cx + dx - ww, y + h);
        c.lineTo(cx + dx - ww * 0.8, y + h - hh * 0.75);
        c.lineTo(cx + dx, y + h - hh);
        c.lineTo(cx + dx + ww * 0.8, y + h - hh * 0.75);
        c.lineTo(cx + dx + ww, y + h);
        c.fill();
      };
      tip(-16, h * 0.6, 12, '#7d5fd6');
      tip(16, h * 0.7, 12, '#5fb6e0');
      tip(0, h, 17, '#b9a2ff');
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.beginPath();
      c.moveTo(cx - 6, y + h - 10);
      c.lineTo(cx - 4, y + h * 0.3);
      c.lineTo(cx + 1, y + h * 0.22);
      c.lineTo(cx + 1, y + h - 10);
      c.fill();
      cracks(c, q, x + 6, y + h * 0.2, w - 12, h * 0.8);
    },
    twall(c, q) {
      const { x, y, w, h } = q;
      c.fillStyle = '#5d507f';
      c.fillRect(x, y, w, h);
      c.strokeStyle = '#3b3058';
      c.lineWidth = 2;
      for (let yy = y + 18; yy < y + h; yy += 18) {
        c.beginPath();
        c.moveTo(x, yy);
        c.lineTo(x + w, yy);
        c.stroke();
      }
      c.fillStyle = '#7d6fa8';
      c.fillRect(x - 4, y - 8, w + 8, 10);
      c.fillStyle = '#f6c453';
      c.fillRect(x - 4, y - 10, w + 8, 3);
      c.strokeStyle = '#2a2140';
      c.lineWidth = 2.5;
      c.strokeRect(x, y, w, h);
      cracks(c, q, x, y, w, h);
    },
  };
  // each prop is painted once into a small sprite (per size, crack stage and screen resolution)
  const SPR = new Map();
  function sprite(q, P) {
    const s = Math.max(0.5, cvs.width / W),
      key =
        q.kind +
        '|' +
        q.w +
        '|' +
        q.h +
        '|' +
        q.stage +
        '|' +
        (q.seed % 7) +
        '|' +
        s.toFixed(3) +
        '|' +
        GFX.n;
    let cv = SPR.get(key);
    if (cv) return cv;
    if (SPR.size > 80) SPR.clear();
    cv = document.createElement('canvas');
    cv.width = Math.ceil((q.w + 48) * s);
    cv.height = Math.ceil((q.h + 48) * s);
    const c = cv.getContext('2d');
    c.setTransform(s, 0, 0, s, (24 - q.x) * s, (24 - q.y) * s);
    const seed = q.seed;
    q.seed = seed % 7;
    try {
      P(c, Object.assign({}, q, { flash: 0, burn: 0 }));
    } finally {
      q.seed = seed;
    }
    SPR.set(key, cv);
    return cv;
  }
  // drawProp (art-props.js) hands the kinds it does not know
  PVP.drawProp = function (q) {
    if (q.kind === 'ledge') {
      // painted in the arena's cache; a hit only flashes it
      if (q.flash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, q.flash * 4) * 0.5;
        ctx.fillStyle = '#fff';
        rrect(ctx, q.x, q.y, q.w, q.h, 6);
        ctx.fill();
        ctx.restore();
      }
      return;
    }
    const P = PAINTP[q.kind];
    if (!P) return;
    ctx.save();
    const t = propTop(q);
    if (t !== q.y) {
      ctx.translate(0, t - q.y);
    }
    ctx.drawImage(sprite(q, P), q.x - 24, q.y - 24, q.w + 48, q.h + 48);
    if (q.kind === 'crystal') {
      ctx.globalAlpha = 0.5 + 0.3 * Math.sin(G.time * 2 + q.seed);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(q.x + q.w / 2 + 2, q.y + q.h * 0.18, 3, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (q.kind === 'anvil' && q.burn > 0) {
      ctx.fillStyle = 'rgba(255,140,40,.35)';
      ctx.fillRect(q.x, q.y, q.w, q.h * 0.5);
    }
    if (q.flash > 0) {
      ctx.globalAlpha = Math.min(1, q.flash * 5) * 0.55;
      ctx.fillStyle = '#fff';
      ctx.fillRect(q.x, q.y, q.w, q.h);
    }
    if (q.frost > 0) {
      ctx.globalAlpha = Math.min(0.5, q.frost * 0.2);
      ctx.fillStyle = '#bfefff';
      ctx.fillRect(q.x, q.y, q.w, q.h);
    }
    ctx.restore();
  };
  // a floor is never broken (the hit still flashes and throws chips of its colour)
  PVP.hitLedge = (q, d, x, y) => {
    if (q.dead) return;
    q.flash = 0.12;
    chips(x, y, LEDGEC[q.ledge] || PROPCOL.ledge, 3 + Math.min(6, (d / 8) | 0));
  };
})();

/* ---------- duel arenas: bodies ---------- */
// The wizards' bodies in the arenas (walk, fall, climb, jump), the ground effects that land on a floor, the resistance of
// the wizards, the height bonus and the duel's balance.
(function () {
  const G0 = GROUND,
    GRAV = 2200,
    on = () => G.mode === 'duel' && G.sub !== 'menu' && !!PVP.cur();
  PVP.on = on;
  PVP.GRAV = GRAV;

  // ----- floors -----
  // the floor under a point (the first one at or below y, within 'tol' above it)
  function floorBelow(x, y, tol = 6) {
    const m = PVP.cur();
    let best = null;
    for (const f of m.F) {
      if (x < f.x1 - 2 || x > f.x2 + 2 || f.y < y - tol) continue;
      if (!best || f.y < best.y) best = f;
    }
    return best;
  }
  PVP.floorBelow = floorBelow;
  function inLava(x) {
    const L = PVP.cur().lava;
    return L && x > L[0] && x < L[1];
  }
  PVP.inLava = inLava;
  // e.pv: the body. st 'floor' (f: the floor), 'air' (vx, vy, ign: a floor fallen through), 'climb' (ld, cv: speed)
  function body(e) {
    if (!e.pv) {
      const f = floorBelow(e.x, e.y - 2) || PVP.cur().F[0];
      e.pv = { st: 'floor', f, vx: 0, vy: 0, ign: null, ld: null, cv: 0, by: 0 };
      e.y = f.y;
    }
    return e.pv;
  }
  PVP.body = body;
  function dust(x, y, n, big) {
    for (let i = 0; i < n; i++)
      part(
        'smoke',
        x + rnd(-24, 24),
        y - 4,
        rnd(-90, 90) * (big ? 1.6 : 1),
        rnd(-40, -10),
        0.55,
        rnd(8, big ? 18 : 12),
        'rgba(210,200,185,.5)'
      );
  }
  function land(e, b, f) {
    const fall = b.fy0 != null ? f.y - b.fy0 : 0;
    b.magic = false;
    b.st = 'floor';
    b.f = f;
    b.vx = 0;
    b.vy = 0;
    b.ign = null;
    e.y = f.y;
    if (inLava(e.x) && f.y >= G0 - 1) {
      // the lava of the forge: hop! back to the nearest bank, a little burnt
      const L = PVP.cur().lava,
        tx = e.x - L[0] < L[1] - e.x ? L[0] - 50 : L[1] + 50;
      b.st = 'air';
      b.vy = -980;
      b.vx = (tx - e.x) / 0.9;
      b.fy0 = e.y;
      e.y -= 2;
      dmgEnemy(e, 10, e.x);
      addBurn(e, 1, false, false, true);
      txt(e.x, e.y - 200, 'Aïe ! La lave !', '#ffb36b', 26);
      for (let i = 0; i < 14; i++)
        part(
          'fire',
          e.x + rnd(-30, 30),
          G0,
          rnd(-80, 80),
          rnd(-320, -120),
          0.6,
          rnd(8, 16),
          'orange'
        );
      sfx('fireup');
      return;
    }
    dust(e.x, f.y, fall > 260 ? 8 : 4, fall > 260);
    if (b.hard) {
      b.hard = false;
      dmgEnemy(e, 20, e.x);
    }
    b.fy0 = null;
  }
  // the vertical part of a wizard's step (replaces the GROUND-only part of upMage in a duel)
  function stepBody(e, dt) {
    const b = body(e),
      m = PVP.cur();
    if (e.jvy) {
      // (a jump asked by the game's own code)
      if (b.st !== 'air') b.fy0 = e.y;
      b.st = 'air';
      b.vy = e.jvy;
      e.jvy = 0;
    }
    e.jy = 0;
    if (e.air) {
      // thrown in the air by a spell (or out of a bubble): falls, and the landing hurts (20, as on the old ground)
      e.air = false;
      if (b.st !== 'air') b.fy0 = e.y;
      b.st = 'air';
      b.vy = e.vy || 0;
      b.vx = 0;
      b.hard = true;
      b.ign = null;
    }
    if (b.st === 'floor') {
      const f = b.f;
      e.y = f.y;
      if (e.x < f.x1 - 4 || e.x > f.x2 + 4) {
        // walked off the end of the floor
        b.st = 'air';
        b.vy = 40;
        b.vx = clamp(e.wz.vx || 0, -160, 160);
        b.ign = null;
        b.fy0 = e.y;
      }
    } else if (b.st === 'climb') {
      const L = b.ld;
      e.x += (L.x - e.x) * Math.min(1, dt * 12);
      e.y = clamp(e.y + b.cv * dt, L.yt, L.yb);
      if (b.cv < 0 && e.y <= L.yt + 0.5) {
        land(e, b, m.F[L.top]);
        e.x = L.x;
      } else if (b.cv > 0 && e.y >= L.yb - 0.5) {
        land(e, b, m.F[L.bot]);
        e.x = L.x;
      }
    }
    if (b.st === 'air') {
      const y0 = e.y;
      if (b.magic && b.vy < -200 && Math.random() < 0.5)
        part(
          'spark',
          e.x + rnd(-16, 16),
          e.y - rnd(0, 30),
          rnd(-20, 20),
          rnd(30, 80),
          0.5,
          rnd(2, 4),
          '#dff6ff'
        );
      b.vy = Math.min(1500, b.vy + GRAV * dt);
      e.y += b.vy * dt;
      e.x = clamp(e.x + b.vx * dt, 30, W - 30);
      if (b.vy > 0) {
        let hit = null;
        for (const f of m.F) {
          if (f === b.ign || e.x < f.x1 - 4 || e.x > f.x2 + 4) continue;
          if (y0 <= f.y + 0.5 && e.y >= f.y && (!hit || f.y < hit.y)) hit = f;
        }
        // (the lava gap of the forge has no floor: land() throws the wizard back out of it)
        if (!hit && e.y >= G0) hit = inLava(e.x) ? m.F[0] : floorBelow(e.x, G0 - 2) || m.F[0];
        if (hit) land(e, b, hit);
      }
    }
    e.wz.x = e.x;
  }
  PVP.stepBody = stepBody;
  // climbing a ladder / jumping / dropping (asked by the AI)
  PVP.climb = (e, ld, dir) => {
    const b = body(e);
    b.st = 'climb';
    b.ld = ld;
    b.cv = dir * (dir < 0 ? 190 : 230);
    if (dir > 0 && e.y < ld.yt + 1) e.y = ld.yt + 1;
    if (dir < 0 && e.y > ld.yb - 1) e.y = ld.yb - 1;
  };
  PVP.jump = (e, vx, vy) => {
    const b = body(e);
    b.fy0 = e.y;
    b.st = 'air';
    b.vx = vx;
    b.vy = vy;
    b.ign = null;
    dust(e.x, e.y, 3);
    // a jump to a higher floor is a magic leap: a ring of sparks under the feet and a trail while it rises
    b.magic = vy < -1000;
    if (b.magic) {
      part('sring', e.x, e.y - 4, 0, 0, 0.4, 46, '#bfe9ff');
      burst(e.x, e.y - 6, '#bfe9ff', 10, 220);
    }
    if (!AU.demo) sfx('whoosh');
  };
  PVP.drop = e => {
    const b = body(e);
    if (b.st !== 'floor' || b.f.y >= G0 - 1) return false;
    b.fy0 = e.y;
    b.ign = b.f;
    b.st = 'air';
    b.vx = 0;
    b.vy = 60;
    e.y += 2;
    return true;
  };

  // ----- resistance (duel) -----
  // The game's resistance rule (enemies.js ccLock: 3 s lock after an effect ends, repeated effects 100 % → 70 % → 50 %,
  // back to 100 % after a rest, no stretching while it lasts) for the wizards too, with a hard cap of 2 s on any single
  // control, and ccDR's anti-lock: a wizard controlled 2.5 s in a row shakes everything off and resists 3 s.
  // « Résiste ! » shows when an effect is blocked or shortened.
  const WCC = [
      'freeze',
      'stun',
      'bubble',
      'loveT',
      'dance',
      'cocoon',
      'happy',
      'moonwalk',
      'fear',
      'hug',
    ],
    WCAP = 2;
  function wizCC(e, dt) {
    const L = e.wcL || (e.wcL = {}),
      A = e.wcA || (e.wcA = {}),
      N = e.wcN || (e.wcN = {}),
      E = e.wcE || (e.wcE = {}),
      M = e.wcM || (e.wcM = {});
    let res = false,
      any = false;
    for (const k of WCC) {
      const v = e[k] > 0;
      if (v && e.wcImm > G.time) {
        if (e[k] > 0.02) res = true;
        e[k] = k === 'bubble' ? 0.01 : 0;
        if (k === 'freeze') e.brittle = false;
        continue;
      }
      if (v && !A[k]) {
        if (L[k] > G.time) {
          if (e[k] > 0.02) res = true;
          e[k] = k === 'bubble' ? 0.01 : 0;
          if (k === 'freeze') e.brittle = false;
          continue;
        }
        if (!(G.time - (E[k] == null ? -1e9 : E[k]) <= CC_LOCK + CC_RESET)) N[k] = 0;
        const f = CC_STEP[Math.min(N[k] || 0, CC_STEP.length - 1)];
        N[k] = (N[k] || 0) + 1;
        A[k] = 1;
        const d = Math.min(e[k], WCAP) * f;
        M[k] = G.time + d;
        if (f < 1 || e[k] > WCAP) res = res || f < 1;
        e[k] = d;
      } else if (v) {
        const rem = M[k] - G.time;
        if (e[k] > rem) e[k] = Math.max(rem, 0.001);
      } else if (A[k]) {
        A[k] = 0;
        L[k] = G.time + CC_LOCK;
        E[k] = G.time;
      }
      if (e[k] > 0) any = true;
    }
    // anti-lock: several effects in a row count together
    if (any) {
      e.wcAcc = (e.wcAcc || 0) + dt;
      if (e.wcAcc > 2.5) {
        e.wcAcc = 0;
        e.wcImm = G.time + CC_LOCK;
        for (const k of WCC) if (e[k] > 0) e[k] = k === 'bubble' ? 0.01 : 0;
        e.brittle = false;
        burst(e.x, e.y - e.h / 2, '#ffe7a8', 12, 200);
        res = true;
      }
    } else e.wcAcc = Math.max(0, (e.wcAcc || 0) - dt * 0.5);
    if (res) ccResist(e);
  }
  PVP.wizCC = wizCC;

  // ----- ground effects on a floor -----
  // A ball that ends on a floor (or on a wizard standing on one) makes its ground effects there, not on the ground far
  // below: the zones, decals, particles and blasts it creates near GROUND are lifted to that floor (z.lift).
  let LIFT = 0;
  // (end, projectiles.js; endAll is the end of a ball with every hook)
  PVP.end = function (p, x, y, why) {
    if (LIFT) return endAll(p, x, y, why);
    PVP.onImpact(x, y);
    const f = floorBelow(x, y, 40),
      lift = f ? f.y - G0 : 0;
    if (lift > -5) return endAll(p, x, y, why);
    const z0 = G.zones.length,
      p0 = G.parts.length,
      d0 = G.decals.length,
      q0 = G.props.length;
    LIFT = lift;
    let r;
    try {
      r = endAll(p, x, y, why);
    } finally {
      LIFT = 0;
      for (let i = z0; i < G.zones.length; i++) {
        const z = G.zones[i];
        if (z && z.y >= G0 - 200 && z.y <= G0 + 1 && !z.lift) {
          z.y += lift;
          z.lift = lift;
        }
      }
      for (let i = p0; i < G.parts.length; i++) {
        const q = G.parts[i];
        if (q && q.y >= G0 - 90 && q.y <= G0 + 10) q.y += lift;
      }
      for (let i = d0; i < G.decals.length; i++) G.decals[i].lift = lift;
      // walls / trees / pyramids raised by the spell stand on that floor (when they fit on it)
      for (let i = q0; i < G.props.length; i++) {
        const q = G.props[i],
          cx = q.x + q.w / 2;
        if (q.y + q.h >= G0 - 2 && cx > f.x1 + 10 && cx < f.x2 - 10) q.y += lift;
      }
    }
    return r;
  };
  // aoe (projectiles.js): a blast near the ground goes to that floor
  PVP.liftY = y => (LIFT && y > G0 - 120 ? y + LIFT : y);
  // a wizard on a floor feels the lifted zones of that floor as if they were on the ground
  // (zoneFx, enemies.js, for a wizard in a duel; zoneFxAll is the game's own)
  PVP.zoneFx = function (e, dt) {
    const all = G.zones;
    let n = 0;
    for (const z of all) if (z.lift) n++;
    if (!n) return zoneFxAll(e, dt, true);
    const groups = new Map();
    const flat = [];
    for (const z of all) {
      if (!z.lift) flat.push(z);
      else {
        if (!groups.has(z.lift)) groups.set(z.lift, []);
        groups.get(z.lift).push(z);
      }
    }
    const run = (sub, dy) => {
      G.zones = sub;
      const k = sub.length,
        y0 = e.y;
      e.y = y0 - dy;
      let s = 1;
      try {
        s = zoneFxAll(e, dt, true);
      } finally {
        e.y = y0;
        if (G.zones.length > k) for (let i = k; i < G.zones.length; i++) all.push(G.zones[i]);
        G.zones = all;
      }
      return s;
    };
    let sf = run(flat, 0);
    for (const [dy, sub] of groups)
      if (!e.ko && Math.abs(e.y - (G0 + dy)) < 230) sf *= run(sub, dy);
    return sf;
  };

  // ----- damage numbers -----
  // A wizard's name is written just above its hat (render.js drawWizard0, g - 180): in a duel its damage numbers go to
  // the side of its body instead (alternating), so « 12 » never covers « Morgane ».
  // (n0: the number of texts before the hit)
  PVP.numbers = function (e, n0) {
    for (let i = n0; i < G.texts.length; i++) {
      const t = G.texts[i];
      if (Math.abs(t.y - (e.y - e.h - 14)) < 2) {
        e.numK = (e.numK || 0) + 1;
        const side = e.numK % 2 ? 1 : -1;
        t.x = e.x + side * rnd(62, 84);
        t.y = e.y - rnd(105, 135);
      }
    }
  };

  // ----- duel balance -----
  // Wizard against wizard only, the direct damage of a ball is evened out by its drawings (the arenas' cover favours the
  // drawings that go through it): saw and shotgun a bit less, ghost / zigzag / snow / bubble / arrow a bit more.
  // The adventure is not touched. (Measured with tools/bal.py: 8 classes, every pair.)
  const DMUL = {
    saw: 0.85,
    dots: 0.7,
    egg: 0.65,
    cushion: 1,
    ghost: 1.95,
    zigzag: 1.35,
    magnet: 1.5,
    snow: 1.3,
    bubble: 1.1,
    arrow: 1.2,
    flame: 1.05,
    square: 1.15,
    gravity: 1.15,
  };
  PVP.STARMUL = 0.7; // the shooting stars of Étoile (zones), wizard against wizard
  const CXMUL = 1.35; // the balls of a Codex (weaker than a normal circle in the old duel already: 28 % of wins)
  const DARKMUL = 2; // the mage noir's balls (its army is out of reach on the high floors)
  // normal: a normal circle, where the drawing « dots » makes a shotgun (a Codex ball with it stays one ball)
  const dmul = (spec, normal) => {
    let k = 1;
    if (spec.saw) k *= DMUL.saw;
    for (const d in DMUL) if (d !== 'saw' && spec.n[d] && (d !== 'dots' || normal)) k *= DMUL[d];
    if (spec.dark) k *= DARKMUL;
    // (a Codex ball: half the correction, its factors were measured on normal circles, and a little help)
    return normal ? k : Math.sqrt(k) * CXMUL;
  };

  // ----- height -----
  // a wizard clearly higher than the other one hits 15 % harder (« En hauteur ! »)
  const HB = 1.15;
  PVP.high = w => {
    const f = WZ[1 - w.i];
    return !!(w.ent && f.ent && !w.ent.ko && w.ent.y < f.ent.y - 110);
  };
  // The factors are put on each ball once, when it is created: in shoot(), which both circles use (so the late salvos of a
  // Codex, gates' copies being made from their parent, count too), and in fire() for the few balls the normal circle
  // makes without shoot() (the small fish). The spec is always the one of the circle that really shoots.
  PVP.spec = w => (cxOn(w) ? compile(w.cxc.l, 0, w.dark) : compW(w));
  function tune(p, w, spec) {
    if (p.dm2) return;
    p.dm2 = 1;
    p.dmg *= dmul(spec, !cxOn(w)) * (PVP.high(w) ? HB : 1);
  }
  // the balls ps made by shoot(), or every ball made since the n-th (fire)
  PVP.tune = (ps, w, spec) => {
    if (w && w.ent && on()) for (const p of ps) tune(p, w, spec);
  };
  PVP.tuneFrom = (n, w) => {
    for (let i = n; i < G.projs.length; i++)
      if (G.projs[i].owner === w) tune(G.projs[i], w, G.projs[i].spec);
  };

  // ----- the dark mage's ground creatures -----
  // They stay on the ground: they follow a wizard who is on a floor from below, but only strike one who is down there with
  // them (dark-army.js).
  PVP.tooHigh = (m, e) => e.kind === 'mage' && on() && !MK[m.kind].fly && G0 - e.y >= 120;
  // leaving the duel in the middle of a fight: the budget bar's class goes too
  PVP.quit = () => {
    PVP.busy = false;
    document.body.classList.remove('pvpfight');
  };
})();

/* ---------- duel arenas: drawing ---------- */
// The arenas' decor (painted once in a cache, plus a few living details), the camera (it frames both wizards and the
// potion, and zooms on the final blow) and PVP.render, the duel's render(): the camera, the floors, and the cover drawn in
// front of the wizards.
(function () {
  const G0 = GROUND,
    T = PVP.T;
  // ----- the static decor of an arena (world units) -----
  function ladder(c, L) {
    const { x, yt, yb, kind } = L,
      top = yt - 26;
    if (kind === 'wood') {
      c.strokeStyle = '#4a2a10';
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - 20, top);
      c.lineTo(x - 20, yb);
      c.moveTo(x + 20, top);
      c.lineTo(x + 20, yb);
      c.stroke();
      c.strokeStyle = '#9a6a38';
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = '#7a4a20';
      c.lineWidth = 6;
      for (let y = yb - 22; y > top + 8; y -= 30) {
        c.beginPath();
        c.moveTo(x - 20, y);
        c.lineTo(x + 20, y);
        c.stroke();
      }
    } else if (kind === 'rope') {
      c.lineCap = 'round';
      for (const [col, lw] of [
        ['#5a3a1a', 9],
        ['#c8a060', 5],
      ]) {
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.beginPath();
        c.moveTo(x, top);
        for (let y = top; y <= yb - 6; y += 20) c.lineTo(x + Math.sin(y * 0.05) * 3, y);
        c.stroke();
      }
      c.fillStyle = '#5a3a1a';
      for (let y = top + 30; y < yb - 10; y += 46) {
        c.beginPath();
        c.ellipse(x, y, 8, 5, 0, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#8a6a3a';
      c.beginPath();
      c.arc(x, top, 7, 0, TAU);
      c.fill();
    } else if (kind === 'chain') {
      c.lineWidth = 4;
      for (let y = top, k = 0; y < yb - 6; y += 16, k++) {
        c.strokeStyle = k % 2 ? '#3a3640' : '#6e6878';
        c.beginPath();
        if (k % 2) c.ellipse(x, y + 8, 3, 9, 0, 0, TAU);
        else c.ellipse(x, y + 8, 7, 9, 0, 0, TAU);
        c.stroke();
      }
      c.fillStyle = '#2e2a33';
      c.fillRect(x - 12, top - 6, 24, 10);
    } else {
      // 'beam': a ladder of starlight (its glow moves: drawn live too)
      const g = c.createLinearGradient(x - 26, 0, x + 26, 0);
      g.addColorStop(0, 'rgba(160,120,255,0)');
      g.addColorStop(0.5, 'rgba(190,160,255,.38)');
      g.addColorStop(1, 'rgba(160,120,255,0)');
      c.fillStyle = g;
      c.fillRect(x - 26, top, 52, yb - top);
      c.strokeStyle = 'rgba(255,240,180,.75)';
      c.lineWidth = 3;
      for (let y = yb - 20; y > top + 6; y -= 28) {
        c.beginPath();
        c.moveTo(x - 14, y);
        c.lineTo(x + 14, y);
        c.stroke();
      }
    }
  }
  const LEDGE = {
    lib(c, f) {
      const { x1, x2, y } = f,
        w = x2 - x1;
      c.fillStyle = '#4a2a10';
      c.fillRect(x1, y + 6, w, T + 8);
      c.fillStyle = '#9a6a38';
      rrect(c, x1, y, w, 10, 3);
      c.fill();
      c.fillStyle = '#b8864a';
      c.fillRect(x1 + 2, y + 1, w - 4, 3);
      c.strokeStyle = '#3a200c';
      c.lineWidth = 2;
      for (let x = x1 + 60; x < x2 - 10; x += 70) {
        c.beginPath();
        c.moveTo(x, y + 1);
        c.lineTo(x, y + 9);
        c.stroke();
      }
      c.fillStyle = '#6b4220';
      c.fillRect(x1, y + 12, w, 12);
      c.fillStyle = '#c9a227';
      for (let x = x1 + 30; x < x2 - 10; x += 60) {
        c.beginPath();
        c.arc(x, y + 18, 2.5, 0, TAU);
        c.fill();
      }
      // brackets under it
      c.fillStyle = '#4a2a10';
      for (const x of [x1 + 16, x2 - 16]) {
        c.beginPath();
        c.moveTo(x - 8, y + 24);
        c.lineTo(x + 8, y + 24);
        c.lineTo(x, y + 52);
        c.fill();
      }
    },
    ice(c, f) {
      const { x1, x2, y } = f,
        w = x2 - x1;
      const g = c.createLinearGradient(0, y, 0, y + T + 10);
      g.addColorStop(0, '#d8f3ff');
      g.addColorStop(1, '#79b9e0');
      c.fillStyle = g;
      rrect(c, x1, y + 2, w, T + 6, 10);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(x1 - 4, y + 6);
      for (let x = x1; x <= x2; x += 22) c.quadraticCurveTo(x + 11, y - 6, x + 22, y + 4);
      c.lineTo(x2 + 4, y + 8);
      c.lineTo(x1 - 4, y + 8);
      c.fill();
      const R = seeded(x1 * 7 + y);
      c.fillStyle = 'rgba(200,240,255,.95)';
      for (let x = x1 + 14; x < x2 - 10; x += 26 + R() * 20) {
        const h = 12 + R() * 26;
        c.beginPath();
        c.moveTo(x - 6, y + T + 6);
        c.lineTo(x, y + T + 6 + h);
        c.lineTo(x + 6, y + T + 6);
        c.fill();
      }
    },
    forge(c, f) {
      const { x1, x2, y } = f,
        w = x2 - x1;
      c.fillStyle = '#2a2630';
      c.fillRect(x1, y, w, T + 4);
      c.fillStyle = '#ff7a2a';
      c.globalAlpha = 0.35;
      for (let x = x1 + 10; x < x2 - 10; x += 18) c.fillRect(x, y + 6, 10, 10);
      c.globalAlpha = 1;
      c.strokeStyle = '#6e6878';
      c.lineWidth = 4;
      c.strokeRect(x1 + 2, y + 2, w - 4, T);
      c.fillStyle = '#8a8494';
      for (let x = x1 + 12; x < x2; x += 46) {
        c.beginPath();
        c.arc(x, y + 4, 3, 0, TAU);
        c.fill();
      }
      c.fillStyle = '#9a4a22';
      c.fillRect(x1, y - 2, w, 4);
    },
    star(c, f) {
      const { x1, x2, y } = f,
        w = x2 - x1,
        tower = x1 >= 540 && x2 <= 1060;
      if (!tower) {
        // a floating island: a rocky cone under it
        c.fillStyle = '#3b2f5e';
        c.beginPath();
        c.moveTo(x1 + 6, y + 10);
        c.quadraticCurveTo(x1 + w * 0.2, y + 70, x1 + w * 0.5, y + 96);
        c.quadraticCurveTo(x1 + w * 0.8, y + 70, x2 - 6, y + 10);
        c.fill();
        c.fillStyle = 'rgba(200,170,255,.5)';
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.arc(x1 + w * (0.3 + k * 0.2), y + 36 + (k % 2) * 16, 3, 0, TAU);
          c.fill();
        }
      }
      c.fillStyle = '#7d6fa8';
      rrect(c, x1, y, w, T, 6);
      c.fill();
      c.fillStyle = '#9d90cc';
      c.fillRect(x1 + 4, y + 2, w - 8, 4);
      c.fillStyle = '#f6c453';
      c.fillRect(x1 + 2, y + T - 5, w - 4, 3);
      c.strokeStyle = '#3b3058';
      c.lineWidth = 2;
      rrect(c, x1, y, w, T, 6);
      c.stroke();
    },
  };
  function arch(c, x, y, w, h) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + w / 2);
    c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w, y + h);
    c.closePath();
  }
  const BACK = {
    lib(c, m) {
      // the castle's back wall: dark stone, three tall windows open on the night, big shelves of books, a beam with banners
      c.fillStyle = '#2a2240';
      c.fillRect(0, 250, W, G0 - 250);
      const R = seeded(11);
      c.strokeStyle = 'rgba(0,0,0,.25)';
      c.lineWidth = 2;
      for (let y = 280; y < G0; y += 34)
        for (let x = (y / 34) % 2 ? 0 : 40; x < W; x += 80) c.strokeRect(x, y, 80, 34);
      c.fillStyle = 'rgba(255,255,255,.03)';
      for (let i = 0; i < 60; i++) c.fillRect(R() * W, 260 + R() * 520, 40 + R() * 60, 14);
      // windows (cut out: the night sky shows through)
      c.save();
      c.globalCompositeOperation = 'destination-out';
      for (const x of [600, 980]) {
        arch(c, x, 400, 110, 220);
        c.fill();
      }
      arch(c, 735, 280, 130, 200);
      c.fill();
      c.restore();
      c.strokeStyle = '#6d6580';
      c.lineWidth = 10;
      for (const x of [600, 980]) {
        arch(c, x, 400, 110, 220);
        c.stroke();
      }
      arch(c, 735, 280, 130, 200);
      c.stroke();
      c.lineWidth = 4;
      c.strokeStyle = '#4d4560';
      for (const [x, y, w, h] of [
        [600, 400, 110, 220],
        [980, 400, 110, 220],
        [735, 280, 130, 200],
      ]) {
        c.beginPath();
        c.moveTo(x + w / 2, y);
        c.lineTo(x + w / 2, y + h);
        c.moveTo(x, y + h * 0.55);
        c.lineTo(x + w, y + h * 0.55);
        c.stroke();
      }
      // shelves of books painted on the back wall (under the balconies)
      const shelf = (x, y, w, h) => {
        c.fillStyle = '#3a2412';
        c.fillRect(x, y, w, h);
        const r = seeded(x + y);
        for (let yy = y + 8; yy < y + h - 20; yy += 46) {
          let bx = x + 6;
          while (bx < x + w - 12) {
            const bw = 7 + r() * 7,
              bh = 26 + r() * 12;
            c.fillStyle = hexA(
              ['#8a3a30', '#2e5a86', '#2f7a4a', '#a88a2a', '#6a3a7a'][(r() * 5) | 0],
              0.75
            );
            c.fillRect(bx, yy + 40 - bh, bw, bh);
            bx += bw + 2;
          }
          c.fillStyle = '#5a3418';
          c.fillRect(x, yy + 40, w, 6);
        }
      };
      shelf(60, 610, 160, 180);
      shelf(1380, 610, 160, 180);
      shelf(60, 395, 200, 180);
      shelf(1340, 395, 200, 180);
      // beam + banners
      c.fillStyle = '#4a2a10';
      c.fillRect(0, 242, W, 16);
      for (const [x, col] of [
        [200, '#6b4cff'],
        [1400, '#e0457b'],
        [470, '#2f7a4a'],
        [1130, '#a88a2a'],
      ]) {
        c.fillStyle = col;
        c.beginPath();
        c.moveTo(x - 26, 258);
        c.lineTo(x + 26, 258);
        c.lineTo(x + 26, 340);
        c.lineTo(x, 322);
        c.lineTo(x - 26, 340);
        c.fill();
        c.fillStyle = '#f6c453';
        c.beginPath();
        c.arc(x, 292, 9, 0, TAU);
        c.fill();
      }
      // posts holding the balconies
      c.fillStyle = '#4a2a10';
      for (const x of [520, 1080]) c.fillRect(x - 9, 575 + 20, 18, G0 - 575 - 20);
      // the floor: old wooden boards
      c.fillStyle = '#5a3a1e';
      c.fillRect(0, G0, W, H - G0);
      c.fillStyle = '#7a5230';
      c.fillRect(0, G0, W, 8);
      c.strokeStyle = 'rgba(0,0,0,.3)';
      c.lineWidth = 2;
      for (let x = 30; x < W; x += 90) {
        c.beginPath();
        c.moveTo(x, G0 + 8);
        c.lineTo(x - 20, H);
        c.stroke();
      }
      // a red carpet in the middle
      c.fillStyle = '#8a1f2e';
      c.fillRect(470, G0 + 2, 660, 10);
      c.fillStyle = '#f6c453';
      c.fillRect(470, G0 + 10, 660, 2);
    },
    ice(c, m) {
      // the yeti's cave: rock walls, an icy ceiling with icicles, a dark alcove at the back (its bed)
      c.fillStyle = 'rgba(30,45,70,.55)';
      c.fillRect(0, 200, W, G0 - 200);
      c.fillStyle = '#34465f';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, G0);
      c.lineTo(30, G0);
      c.quadraticCurveTo(70, 500, 20, 180);
      c.quadraticCurveTo(60, 60, 0, 0);
      c.moveTo(W, 0);
      c.lineTo(W, G0);
      c.lineTo(W - 30, G0);
      c.quadraticCurveTo(W - 70, 500, W - 20, 180);
      c.quadraticCurveTo(W - 60, 60, W, 0);
      c.fill();
      // ceiling with icicles (only between the two health bars)
      c.fillStyle = '#4b6583';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(W, 0);
      c.lineTo(W, 120);
      for (let x = W; x >= 0; x -= 50)
        c.quadraticCurveTo(x - 25, 140 + Math.sin(x) * 20, x - 50, 112 + Math.cos(x * 0.7) * 16);
      c.closePath();
      c.fill();
      const R = seeded(5);
      for (let x = 500; x < 1100; x += 22 + R() * 22) {
        const h = 24 + R() * 50,
          y = 118 + R() * 14;
        const g = c.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, '#cdeeff');
        g.addColorStop(1, 'rgba(205,238,255,.2)');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x - 7, y);
        c.lineTo(x, y + h);
        c.lineTo(x + 7, y);
        c.fill();
      }
      // the alcove (under the two ice bridges)
      const g = c.createRadialGradient(800, 700, 20, 800, 700, 260);
      g.addColorStop(0, 'rgba(10,15,30,.85)');
      g.addColorStop(1, 'rgba(10,15,30,0)');
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(800, G0, 250, 300, 0, Math.PI, 0);
      c.fill();
      // rock pillars under the ice ledges
      c.fillStyle = '#3e5571';
      for (const [x, y] of [
        [404, 600],
        [1196, 600],
        [486, 420],
        [1114, 420],
      ]) {
        c.beginPath();
        c.moveTo(x - 14, y + 20);
        c.lineTo(x + 14, y + 20);
        c.lineTo(x + 20, G0);
        c.lineTo(x - 20, G0);
        c.fill();
      }
      // glittering ice crystals on the walls
      c.fillStyle = 'rgba(200,240,255,.7)';
      for (let i = 0; i < 26; i++) {
        const x = R() < 0.5 ? R() * 120 : W - R() * 120,
          y = 200 + R() * 560;
        c.beginPath();
        c.moveTo(x, y - 8);
        c.lineTo(x + 4, y);
        c.lineTo(x, y + 8);
        c.lineTo(x - 4, y);
        c.fill();
      }
    },
    forge(c, m) {
      // the dwarves' forge: a brick hall, a big furnace at the back, chimneys, a lava channel across the floor
      c.fillStyle = 'rgba(40,18,14,.8)';
      c.fillRect(0, 210, W, G0 - 210);
      c.strokeStyle = 'rgba(0,0,0,.28)';
      c.lineWidth = 2;
      for (let y = 230; y < G0; y += 30)
        for (let x = (y / 30) % 2 ? 0 : 35; x < W; x += 70) c.strokeRect(x, y, 70, 30);
      // furnace
      c.fillStyle = '#3a2620';
      arch(c, 660, 420, 280, 370);
      c.fill();
      c.fillStyle = '#1a0c08';
      arch(c, 700, 470, 200, 320);
      c.fill();
      // chimneys
      c.fillStyle = '#4a2e26';
      for (const x of [330, 1230]) {
        c.fillRect(x, 210, 60, 220);
        c.fillStyle = '#2e1c18';
        c.fillRect(x - 8, 200, 76, 16);
        c.fillStyle = '#4a2e26';
      }
      // roof beams
      c.fillStyle = '#2a1a14';
      c.fillRect(0, 196, W, 18);
      // iron struts under the platforms
      c.strokeStyle = '#3a3640';
      c.lineWidth = 8;
      for (const [x1, x2, y] of [
        [0, 300, 430],
        [1300, 1600, 430],
      ]) {
        c.beginPath();
        c.moveTo(x2 - 20, y + 20);
        c.lineTo(x2 - 90, y + 110);
        c.lineTo(x1 === 0 ? 0 : W, y + 110);
        c.stroke();
      }
      // floor: dark stone, the lava channel
      c.fillStyle = '#2a1c18';
      c.fillRect(0, G0, W, H - G0);
      c.fillStyle = '#4a342a';
      c.fillRect(0, G0, W, 7);
      const L = m.lava;
      c.fillStyle = '#5a1a08';
      c.fillRect(L[0], G0 - 4, L[1] - L[0], H - G0 + 4);
      c.fillStyle = '#6e6878';
      for (const x of [L[0] - 14, L[1]]) {
        c.fillRect(x, G0 - 10, 14, H - G0 + 10);
      }
    },
    star(c, m) {
      // a wizards' tower among the stars: its body, windows, the dome with a telescope, rune circles under the islands
      c.fillStyle = '#2c2350';
      c.fillRect(580, 300, 440, G0 - 300);
      c.strokeStyle = 'rgba(0,0,0,.25)';
      c.lineWidth = 2;
      for (let y = 320; y < G0; y += 32)
        for (let x = 580 + ((y / 32) % 2 ? 0 : 36); x < 1020; x += 72) c.strokeRect(x, y, 72, 32);
      c.fillStyle = '#121030';
      for (const [x, y] of [
        [640, 420],
        [900, 420],
        [770, 640],
      ]) {
        arch(c, x, y, 60, 100);
        c.fill();
      }
      c.fillStyle = '#ffe9a8';
      for (const [x, y] of [
        [670, 460],
        [930, 455],
        [800, 690],
      ]) {
        c.beginPath();
        c.arc(x, y, 3, 0, TAU);
        c.fill();
      }
      // the dome
      c.fillStyle = '#3b2f6e';
      c.beginPath();
      c.arc(800, 360, 150, Math.PI, 0);
      c.fill();
      c.strokeStyle = '#f6c453';
      c.lineWidth = 4;
      c.stroke();
      c.fillStyle = '#1a1440';
      c.fillRect(780, 216, 40, 144);
      // the telescope
      c.save();
      c.translate(800, 250);
      c.rotate(-0.6);
      c.fillStyle = '#c9a227';
      c.fillRect(-10, -60, 20, 90);
      c.fillStyle = '#e8d08a';
      c.fillRect(-14, -66, 28, 12);
      c.restore();
      // the floor: dark stone with gold trims
      c.fillStyle = '#211a3c';
      c.fillRect(0, G0, W, H - G0);
      c.fillStyle = '#f6c453';
      c.fillRect(0, G0, W, 3);
    },
  };
  // painted once per arena and canvas size into a cache canvas (floors, ladders, back wall)
  const CACHE = { cv: null, key: '' };
  function cache(m) {
    const key = m.n + '|' + cvs.width + '|' + GFX.n;
    if (CACHE.key === key && CACHE.cv) return CACHE.cv;
    const s = cvs.width / W,
      cv = CACHE.cv || document.createElement('canvas');
    cv.width = Math.max(1, Math.round(W * s));
    cv.height = Math.max(1, Math.round(H * s));
    const c = cv.getContext('2d');
    c.setTransform(s, 0, 0, s, 0, 0);
    c.clearRect(0, 0, W, H);
    BACK[m.st](c, m);
    for (const L of m.lads) ladder(c, L);
    for (const f of m.F) if (f.y < G0) LEDGE[m.st](c, f);
    CACHE.cv = cv;
    CACHE.key = key;
    return cv;
  }
  // ----- living details -----
  // the sleeping yeti is the game's own yeti (DRAW2.yeti), drawn once into a sprite (the game draws on its global ctx)
  const YS = { cv: null, key: '' };
  function yetiSprite(Y) {
    const s = Math.max(0.5, (cvs.width / W) * 1.25),
      key = s.toFixed(3) + '|' + GFX.n;
    if (YS.key === key) return YS.cv;
    const cv = YS.cv || document.createElement('canvas');
    cv.width = Math.ceil(360 * s);
    cv.height = Math.ceil(320 * s);
    const c = cv.getContext('2d'),
      keep = ctx;
    c.setTransform(s, 0, 0, s, 180 * s, 300 * s);
    c.clearRect(-180, -300, 360, 320);
    ctx = c;
    try {
      DRAW2.yeti(Object.assign({}, Y, { t: 0 }), -1, true);
    } catch (e) {
    } finally {
      ctx = keep;
    }
    YS.cv = cv;
    YS.key = key;
    return cv;
  }
  const LIVE = {
    lib(c, m, t) {
      // torches on the wall + the chandelier
      for (const [x, y] of [
        [470, 470],
        [1130, 470],
        [80, 300],
        [1520, 300],
      ]) {
        c.fillStyle = '#3a2412';
        c.fillRect(x - 4, y, 8, 26);
        const f = 1 + Math.sin(t * 13 + x) * 0.12 + Math.sin(t * 7.3 + x) * 0.08;
        if (glowOn()) {
          const g = c.createRadialGradient(x, y - 6, 2, x, y - 6, 70 * f);
          g.addColorStop(0, 'rgba(255,190,90,.35)');
          g.addColorStop(1, 'rgba(255,150,60,0)');
          c.fillStyle = g;
          c.fillRect(x - 80, y - 86, 160, 160);
        }
        c.fillStyle = '#ffb347';
        c.beginPath();
        c.ellipse(x, y - 8, 7 * f, 13 * f, 0, 0, TAU);
        c.fill();
        c.fillStyle = '#fff2b0';
        c.beginPath();
        c.ellipse(x, y - 5, 3, 6, 0, 0, TAU);
        c.fill();
      }
      // a book flies around the top of the hall (a little magic library)
      const bx = 800 + Math.cos(t * 0.5) * 520,
        by = 215 + Math.sin(t * 1.1) * 16,
        fl = Math.sin(t * 9);
      c.save();
      c.translate(bx, by);
      c.scale(Math.cos(t * 0.5) < 0 ? 1 : -1, 1);
      c.fillStyle = '#8a1f2e';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-22, -10 * fl - 4);
      c.lineTo(-20, 6);
      c.closePath();
      c.moveTo(0, 0);
      c.lineTo(22, -10 * fl - 4);
      c.lineTo(20, 6);
      c.closePath();
      c.fill();
      c.fillStyle = '#fff4dc';
      c.fillRect(-2, -4, 4, 10);
      c.restore();
    },
    ice(c, m, t) {
      // the yeti asleep in its alcove (it wakes up, grumpy, when a spell lands close to it)
      const Y =
        PVP.yeti ||
        (PVP.yeti = { kind: 'yeti', t: 0, x: 800, y: G0, swing: 0, hitF: 0, wake: -10 });
      Y.t = t;
      c.save();
      c.translate(800, G0 - 4);
      const s = 1.25 + (Y.wake > 0 ? 0.04 * Math.sin(t * 30) * Math.min(1, Y.wake) : 0);
      c.scale(s, s * (1 + 0.015 * Math.sin(t * 1.6)));
      c.globalAlpha = 0.9;
      if (Y.wake > 0)
        try {
          DRAW2.yeti(Y, -1, false);
        } catch (e) {}
      else c.drawImage(yetiSprite(Y), -180, -300, 360, 320);
      c.restore();
      c.globalAlpha = 1;
      if (Y.wake > 0)
        outlined('GRRR !', 800, G0 - 190, '#cdeeff', '900 30px Nunito, sans-serif', 'center', 5);
      else
        for (let k = 0; k < 3; k++) {
          const u = (t * 0.45 + k / 3) % 1;
          c.globalAlpha = Math.sin(u * Math.PI) * 0.9;
          outlined(
            'z',
            840 + u * 40 + k * 6,
            G0 - 160 - u * 70,
            '#cdeeff',
            `900 ${18 + u * 14}px Nunito, sans-serif`,
            'center',
            3
          );
        }
      c.globalAlpha = 1;
    },
    forge(c, m, t) {
      const L = m.lava;
      // the lava (moving bright streaks) and the furnace fire
      const g = c.createLinearGradient(0, G0 - 4, 0, H);
      g.addColorStop(0, '#ffcf4a');
      g.addColorStop(0.3, '#ff7a1a');
      g.addColorStop(1, '#a8240a');
      c.fillStyle = g;
      c.fillRect(L[0], G0 - 2, L[1] - L[0], H - G0 + 2);
      c.strokeStyle = 'rgba(255,240,170,.8)';
      c.lineWidth = 3;
      for (let k = 0; k < 5; k++) {
        const x = L[0] + ((t * 30 + k * 47) % (L[1] - L[0] - 30)) + 10;
        c.beginPath();
        c.moveTo(x, G0 + 10 + k * 18);
        c.quadraticCurveTo(x + 10, G0 + 4 + k * 18, x + 24, G0 + 10 + k * 18);
        c.stroke();
      }
      if (glowOn()) {
        const gg = c.createRadialGradient(800, G0, 10, 800, G0, 220);
        gg.addColorStop(0, 'rgba(255,130,40,.35)');
        gg.addColorStop(1, 'rgba(255,90,20,0)');
        c.fillStyle = gg;
        c.fillRect(560, G0 - 220, 480, 330);
      }
      // the furnace's fire, at the bottom of its mouth
      const f = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3),
        fg = c.createLinearGradient(0, 600, 0, G0);
      fg.addColorStop(0, 'rgba(255,120,30,0)');
      fg.addColorStop(1, `rgba(255,${(150 + 50 * f) | 0},40,${0.75 * f})`);
      c.fillStyle = fg;
      c.fillRect(712, 600, 176, G0 - 600);
      c.fillStyle = `rgba(255,220,120,${0.6 * f})`;
      for (let k = 0; k < 5; k++) {
        const fx = 730 + k * 34,
          fh = 40 + 30 * Math.abs(Math.sin(t * 6 + k * 1.7));
        c.beginPath();
        c.moveTo(fx - 14, G0);
        c.quadraticCurveTo(fx, G0 - fh * 1.4, fx + 14, G0);
        c.fill();
      }
      if (Math.random() < 0.08)
        part(
          'fire',
          rnd(L[0] + 10, L[1] - 10),
          G0,
          rnd(-20, 20),
          rnd(-260, -120),
          rnd(0.6, 1.1),
          rnd(3, 6),
          'orange'
        );
    },
    star(c, m, t) {
      // ladders of starlight shimmer; a slow rune circle turns under each island
      for (const L of m.lads) {
        const u = (t * 0.8 + L.x * 0.01) % 1,
          y = L.yb - u * (L.yb - L.yt + 26);
        c.fillStyle = 'rgba(255,245,200,.9)';
        c.beginPath();
        c.arc(L.x + Math.sin(t * 3 + L.x) * 8, y, 3, 0, TAU);
        c.fill();
      }
      c.strokeStyle = 'rgba(200,170,255,.35)';
      c.lineWidth = 2;
      for (const [x, y] of [
        [230, 640],
        [1370, 640],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(t * 0.3);
        c.beginPath();
        c.arc(0, 0, 34, 0, TAU);
        c.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * TAU;
          c.beginPath();
          c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
          c.lineTo(Math.cos(a + 2.1) * 34, Math.sin(a + 2.1) * 34);
          c.stroke();
        }
        c.restore();
      }
    },
  };

  // ----- the camera -----
  // It frames both wizards (zoom 1 – 1.18, never showing outside the arena) and zooms on the loser at the final blow.
  const CAM = { x: W / 2, y: H / 2, z: 1, t: -1, ko: null, koT: 0 };
  PVP.CAM = CAM;
  function camStep() {
    const now = G.time,
      dt = CAM.t < 0 ? 0 : clamp(now - CAM.t, 0, 0.1);
    CAM.t = now;
    let tx = W / 2,
      ty = H / 2,
      tz = 1;
    const D = G.duel,
      a = WZ[0].ent,
      b = WZ[1].ent;
    if (CAM.ko && D.state === 'end' && CAM.koT > now) {
      tz = 1.5;
      tx = CAM.ko.x;
      ty = CAM.ko.y - 100;
    } else if (D.state === 'fight' && a && b) {
      let x1 = Math.min(a.x, b.x) - 250,
        x2 = Math.max(a.x, b.x) + 250,
        y1 = Math.min(a.y, b.y) - 300,
        y2 = Math.max(a.y, b.y) + 80;
      const P = PVP.pot;
      if (P) {
        // the potion is in the picture too: everybody sees the race
        x1 = Math.min(x1, P.x - 120);
        x2 = Math.max(x2, P.x + 120);
        y1 = Math.min(y1, P.y - 140);
        y2 = Math.max(y2, P.y + 60);
      }
      tz = clamp(Math.min(W / (x2 - x1), H / (y2 - y1)), 1, 1.18);
      tx = (x1 + x2) / 2;
      ty = (y1 + y2) / 2;
      // keep the highest hat under the health bars
      ty = Math.min(ty, Math.min(a.y, b.y) - 180 + 250 / tz);
    }
    const k = Math.min(1, dt * (CAM.ko && D.state === 'end' ? 4 : PVP.pot ? 3.2 : 1.6));
    CAM.z += (tz - CAM.z) * k;
    CAM.x += (tx - CAM.x) * k;
    CAM.y += (ty - CAM.y) * k;
    const hw = W / 2 / CAM.z,
      hh = H / 2 / CAM.z;
    CAM.x = clamp(CAM.x, hw, W - hw);
    CAM.y = clamp(CAM.y, hh, H - hh);
  }
  PVP.camReset = () => {
    CAM.x = W / 2;
    CAM.y = H / 2;
    CAM.z = 1;
    CAM.ko = null;
  };

  // ----- drawing a wizard on its floor -----
  // The game draws a duel wizard (and its shadow, its overlays) on GROUND: it is drawn there, moved up to its floor.
  function drawMage(e) {
    const y = e.y,
      b = e.pv;
    ctx.save();
    ctx.translate(0, y - G0);
    if (b && b.st === 'climb' && !e.ko) {
      // a little sway while climbing
      ctx.translate(e.x, G0 - 80);
      ctx.rotate(Math.sin(e.t * 9) * 0.06);
      ctx.translate(-e.x, -(G0 - 80));
    }
    e.y = G0;
    try {
      drawEnemy(e);
    } finally {
      e.y = y;
      ctx.restore();
    }
  }
  const coverHides = q => {
    for (const w of WZ) {
      const e = w.ent;
      if (!e || e.ko) continue;
      if (Math.abs(e.x - (q.x + q.w / 2)) < q.w / 2 + 26 && e.y >= q.y && e.y <= q.y + q.h + 6)
        return true;
    }
    return false;
  };

  // ----- render() in a duel -----
  PVP.render = function () {
    const m = PVP.cur(),
      sk = OPT.shake ? G.shake : 0;
    camStep();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (sk > 0) ctx.translate(rnd(-sk, sk) * 0.6, rnd(-sk, sk) * 0.6);
    if (G.cineOn) {
      G.cineOn = false;
      document.body.classList.remove('cine');
    }
    const z = CAM.z;
    if (z > 1.002) {
      // the background, zoomed less (it is far away)
      const zb = 1 + (z - 1) * 0.45;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(zb, zb);
      ctx.translate(-(W / 2 + (CAM.x - W / 2) * 0.45), -(H / 2 + (CAM.y - H / 2) * 0.45));
      ctx.drawImage(BG, 0, 0, W, H);
      drawSky(ctx);
      ctx.restore();
    }
    ctx.translate(W / 2, H / 2);
    ctx.scale(z, z);
    ctx.translate(-CAM.x, -CAM.y);
    const tw = (THEMES[G.theme] || THEMES.night).stars;
    if (tw)
      for (const s of TW) {
        ctx.globalAlpha = (0.25 + 0.75 * Math.abs(Math.sin(G.time * s.v + s.p))) * tw;
        ctx.fillStyle = '#fff';
        ctx.fillRect(s.x, s.y, s.s, s.s);
      }
    ctx.globalAlpha = 1;
    ctx.drawImage(cache(m), 0, 0, W, H);
    try {
      LIVE[m.st](ctx, m, G.time);
    } catch (e) {
      console.error(e);
      ctxHeal();
    }
    drawDecals(); // (on the floor they were made on)
    for (const zn of G.zones) if (!FRONTZ.has(zn.t)) drawZone(zn);
    for (const pl of G.plants) drawPlant(pl);
    for (const w of WZ) {
      const e = w.ent;
      if (!e || !e.pv || e.pv.st !== 'floor' || e.ko) continue;
      ctx.save();
      ctx.translate(w.x, e.y + 4);
      ctx.scale(1, 0.22);
      drawCircle(
        ctx,
        72,
        circL(w),
        circS(w),
        G.time,
        G.cast.some(c => c.w === w) ? 0.9 : 0.4,
        false,
        w.dark
      );
      if (cxOn(w)) drawCodexRing(ctx, 72, G.time, cxGates(w) + 4, 0.8);
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    for (const p of G.projs) {
      const f = PVP.floorBelow(p.x, p.y, 0),
        fy = f ? f.y : G0,
        h = fy - p.y;
      if (h < 0 || h > 500) continue;
      const k = 1 - h / 500;
      ctx.globalAlpha = k;
      ctx.beginPath();
      ctx.ellipse(p.x, fy + 3, p.r * (1.4 - k * 0.4) + 4, 4 + p.r * 0.15, 0, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const q of G.props) if (q.kind === 'ledge') drawProp(q);
    PVP.drawPot();
    drawWands();
    for (const c of G.pickups) {
      if (c.l < 2 && Math.floor(c.l * 8) % 2) continue;
      drawPickup(c);
    }
    for (const mn of G.minions) if (DKM.onGround(mn)) drawMinion(mn);
    for (const e of G.enemies) if (e.kind === 'mage') drawMage(e);
    // the cover, in front of the wizards (a wizard behind one still shows through it)
    for (const q of G.props) {
      if (q.kind === 'ledge') continue;
      const hid = coverHides(q);
      if (hid) {
        ctx.save();
        ctx.globalAlpha = 0.72;
      }
      drawProp(q);
      if (hid) ctx.restore();
    }
    for (const mn of G.minions) if (!DKM.onGround(mn)) drawMinion(mn);
    for (const zn of G.zones) if (FRONTZ.has(zn.t)) drawZone(zn);
    drawHelixRungs();
    crowdTick();
    for (const p of G.projs)
      if (CROWD.on) drawProjFast(p);
      else drawProj(p);
    drawCodexBalls();
    drawEProjs();
    drawParticles();
    drawLights();
    for (const b of G.bolts)
      if (b.sky) {
        const a = Math.min(1, (b.l / b.ml) * 1.6) * (Math.random() < 0.25 ? 0.55 : 1);
        ctx.globalAlpha = a;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const path = pts => {
          ctx.beginPath();
          pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        };
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = b.dk ? 'rgba(170,90,255,.35)' : 'rgba(140,170,255,.35)';
        ctx.lineWidth = 34;
        path(b.pts);
        ctx.stroke();
        ctx.strokeStyle = b.dk ? '#c27bff' : '#fff07a';
        ctx.lineWidth = 12;
        path(b.pts);
        ctx.stroke();
        ctx.lineWidth = 4;
        for (const p of b.br) {
          path(p);
          ctx.stroke();
        }
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        path(b.pts);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        for (const p of b.br) {
          path(p);
          ctx.stroke();
        }
        const e = b.pts[b.pts.length - 1],
          gr = ctx.createRadialGradient(e[0], e[1], 0, e[0], e[1], 120);
        gr.addColorStop(0, 'rgba(255,255,230,.9)');
        gr.addColorStop(1, 'rgba(255,255,200,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(e[0], e[1], 120, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
      }
    for (const b of G.bolts)
      if (!b.sky) {
        ctx.strokeStyle = b.dk ? '#e6c8ff' : '#fffbd0';
        ctx.shadowColor = b.dk ? '#b04dff' : '#fff59a';
        ctx.shadowBlur = glowOn() ? 14 : 0;
        ctx.lineWidth = 3;
        ctx.globalAlpha = Math.min(1, b.l * 5);
        ctx.beginPath();
        b.pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    for (const c of G.cast) {
      const sc = easeBack(c.t / 0.15),
        al = 1 - Math.max(0, (c.t - 0.2) / 0.3);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.a);
      ctx.scale(0.38, 1);
      drawCircle(
        ctx,
        42 * sc,
        circL(c.w),
        circS(c.w),
        G.time * 3,
        al,
        true,
        c.w.dark,
        (c.hl || 0) * (1 - c.t / 0.5)
      );
      ctx.restore();
    }
    for (const t of G.texts) {
      const age = 1.1 - t.l,
        k = age < 0.14 ? 1 + (1 - age / 0.14) * 0.7 : 1;
      ctx.globalAlpha = Math.min(1, t.l * 2);
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.scale(k, k);
      outlined(t.s, 0, 0, t.c, `900 ${t.size}px Nunito, sans-serif`, 'center');
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (G.storm > 0) {
      ctx.fillStyle = `rgba(10,8,30,${0.35 * Math.min(1, G.storm)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (G.timeStop > 0) {
      ctx.fillStyle = `rgba(255,215,150,${0.22 * Math.min(1, G.timeStop)})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (G.flash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${Math.min(0.85, G.flash)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.drawImage(VIG, 0, 0, W, H);
    drawHUD();
    PVP.drawHud();
    drawComboAndBoss();
    if (G.banner && G.sub !== 'menu') {
      const b = G.banner,
        a = Math.min(1, b.l * 1.5, (3 - b.l) * 4);
      ctx.globalAlpha = Math.max(0, a);
      outlined(b.t, W / 2, 230, '#f6c453', '900 54px "Cinzel Decorative", serif', 'center', 8);
      outlined(b.sub, W / 2, 278, '#fff', '800 30px Nunito, sans-serif', 'center', 6);
      ctx.globalAlpha = 1;
    }
  };
})();

/* ---------- duel arenas: AI ---------- */
// The wizards' AI in the arenas (5.2.2): one brain for both, that plays like a person. What it does, several times a second:
//   its spell    kindOf(): speed, fall, size, damage, what goes through the cover, what bursts, homes in or calls creatures
//   the shots    it sees a ball after a short reaction time, works out where it goes (floors and cover stop it), tries in its
//                head what it could do (keep going, run left / right, stop, jump, drop) and takes the way that hurts the least;
//                a stronger spell answers by shooting the ball down
//   the place    a spot to shoot from without being hit, at the right distance for the two spells, the high floors, the burning
//                ground, the creatures, the potion; it walks / climbs / jumps there along the floors' graph
//   shooting     from the first second, while moving and in the air, ahead of a moving target; when nothing is clear it does not
//                wait: it breaks the cover, bursts its ball next to the other wizard, or shoots what comes closest
// Then the duel's setup and step, the healing potion and the final blow.
(function () {
  const G0 = GROUND,
    WALK = 175,
    RUN = 250,
    RAD = EK.mage.rad,
    MID = EK.mage.h / 2;
  // what the wizard's spell is good at
  function kindOf(w) {
    const cx = cxOn(w),
      s = PVP.spec(w), // (the circle that really shoots: normal or Codex)
      S = cx ? w.cxc.sh : { size: 1, spd: 1, dir: 'aim', n: 1, spr: 0 },
      n = s.n,
      g = projGrav(s),
      v = projSpeed(s) * S.spd,
      gun = !!n.dots && !cx,
      ball = makeProj(s, -999, -999, 0, { pellet: gun }),
      count = gun ? Math.min(5 + 3 * (n.dots - 1), 14) : (S.n || 1) * (n.heart ? 2 * n.heart : 1);
    PVP.tune([ball], w, s);
    return {
      spec: s,
      v,
      g,
      // goes through the cover (or, with a Codex, is not shot straight at the target: up, lob, back, rain)
      thru: !!(n.ghost || s.saw || n.portal) || S.dir !== 'aim',
      lob: g >= 450, // falls heavily: shoots over the cover (and not far)
      short: gun || v < 520,
      rain: S.dir === 'rain', // a Codex rain falls 500 px in front of the wizard: it has to stand at that distance
      wild: !!n.zigzag, // a crooked path: better from close
      sum: !!w.dark,
      home: !!n.magnet,
      star: !!n.star,
      // how far from the target a burst is still worth it
      burst: n.bomb
        ? 120
        : n.gravity
          ? 90 + 40 * n.gravity
          : n.potion || n.cloud || n.tornado
            ? 100
            : n.flame || n.egg
              ? 60
              : 25,
      // the strength of one ball (against another ball), and of a whole shot
      pw: ball.dmg * (s.saw ? 1.5 : 1),
      dmg: ball.dmg * Math.min(count, gun ? count * 0.5 : count),
      heat: cx ? 14 : 9 + spellCost(w) * 0.9,
      // the ball's real radius (+ 3 px of margin) and the half angle of a shotgun's spread
      r: Math.min(95, ball.r * S.size) + 3,
      fan: gun ? (0.45 + 0.1 * n.dots) / 2 : S.n > 1 && S.spr < 180 ? (S.spr * Math.PI) / 360 : 0,
    };
  }
  // ----- shots -----
  // The props that stop a ball (live ones, not the trampolines, not the wizard's own walls), as boxes [x1, y1, x2, y2].
  // Kept for the whole AI step (one list per wizard).
  let RECTS = null;
  function rects(own) {
    if (RECTS && RECTS.own === own && RECTS.t === G.time) return RECTS.r;
    const r = [],
      qs = [];
    for (const q of G.props) {
      if (q.dead || q.kind === 'tramp' || (own && q.own === own)) continue;
      r.push(q.x, q.y, q.x + q.w, q.y + q.h);
      qs.push(q);
    }
    RECTS = { own, t: G.time, r, qs };
    return r;
  }
  // the prop a flight was stopped by (index in RECTS.qs), set by segBox / flight
  let BLK = -1,
    BLOCKER = null;
  // first time (0..1) the segment (x0,y0)->(x1,y1) enters a box grown by rad, or 2
  function segBox(R, x0, y0, x1, y1, rad) {
    const dx = x1 - x0,
      dy = y1 - y0;
    let best = 2;
    for (let i = 0; i < R.length; i += 4) {
      let t0 = 0,
        t1 = 1;
      const bx0 = R[i] - rad,
        by0 = R[i + 1] - rad,
        bx1 = R[i + 2] + rad,
        by1 = R[i + 3] + rad;
      if (Math.abs(dx) < 1e-9) {
        if (x0 < bx0 || x0 > bx1) continue;
      } else {
        let a = (bx0 - x0) / dx,
          b = (bx1 - x0) / dx;
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, b);
        if (t0 > t1) continue;
      }
      if (Math.abs(dy) < 1e-9) {
        if (y0 < by0 || y0 > by1) continue;
      } else {
        let a = (by0 - y0) / dy,
          b = (by1 - y0) / dy;
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, b);
        if (t0 > t1) continue;
      }
      if (t0 < best) {
        best = t0;
        BLK = i >> 2;
      }
    }
    return best;
  }
  // does a ball from (x0, y0) at angle a reach (tx, ty)? Its flight, in steps of 1/12 s, against the props / the floors.
  function flight(x0, y0, a, v, g, tx, ty, r, own, thru) {
    const R = thru ? null : rects(own),
      dt = 1 / 12;
    let x = x0,
      y = y0,
      vx = Math.cos(a) * v,
      vy = Math.sin(a) * v;
    for (let i = 0; i < 22; i++) {
      const nx = x + vx * dt,
        ny = y + (vy + (g * dt) / 2) * dt;
      vy += g * dt;
      // closest approach to the target on this segment
      const sx = nx - x,
        sy = ny - y,
        L = sx * sx + sy * sy || 1,
        u = clamp(((tx - x) * sx + (ty - y) * sy) / L, 0, 1),
        near = (x + sx * u - tx) ** 2 + (y + sy * u - ty) ** 2 < 48 * 48;
      const hb = R ? segBox(R, x, y, nx, ny, r) : 2;
      if (near && u <= hb) return true;
      if (hb <= 1) {
        BLOCKER = RECTS.qs[BLK] || null;
        return false;
      }
      if (ny > G0 + 10 || nx < -40 || nx > W + 40) return false;
      x = nx;
      y = ny;
    }
    return false;
  }
  // the angles that could hit (straight / low arc / high arc)
  function aims(ox, oy, tx, ty, K) {
    const X = tx - ox,
      ax = Math.abs(X),
      Yup = oy - ty,
      v = K.v,
      g = K.g,
      out = [];
    const side = X >= 0 ? 1 : -1,
      ang = th => (side > 0 ? -th : Math.PI + th);
    if (g < 1) out.push(ang(Math.atan2(Yup, ax)));
    else {
      const v2 = v * v,
        disc = v2 * v2 - g * (g * ax * ax + 2 * Yup * v2);
      if (disc >= 0) {
        out.push(ang(Math.atan((v2 - Math.sqrt(disc)) / (g * ax))));
        out.push(ang(Math.atan((v2 + Math.sqrt(disc)) / (g * ax))));
      } else out.push(ang(Math.PI / 4));
    }
    return out;
  }
  // does a ball shot at angle a get as far as the target (hit or near miss) without meeting a prop?
  function pathFree(w, K, ox, oy, a, tx) {
    if (K.thru) return true;
    const R = rects(w),
      dt = 1 / 12,
      sg = Math.sign(tx - ox) || 1;
    let x = ox + 12 * sg + Math.cos(a) * 58,
      y = oy - 72 + Math.sin(a) * 58,
      vy = Math.sin(a) * K.v;
    const vx = Math.cos(a) * K.v,
      end = tx - 30 * sg;
    for (let i = 0; i < 22; i++) {
      if ((x - end) * sg >= 0) return true;
      let nx = x + vx * dt,
        ny = y + (vy + (K.g * dt) / 2) * dt;
      vy += K.g * dt;
      if ((nx - end) * sg > 0) {
        const u = (end - x) / (nx - x);
        ny = y + (ny - y) * u;
        nx = end;
      }
      if (segBox(R, x, y, nx, ny, K.r) <= 1) return false;
      if (ny > G0) return true; // (the plain ground is no cover)
      x = nx;
      y = ny;
    }
    return true;
  }
  // a shotgun fires a fan: at least 3 of its 5 directions must be free
  function fanFree(w, K, ox, oy, a, tx) {
    if (!K.fan) return true;
    let n = 1;
    for (const d of [-1, -0.5, 0.5, 1]) if (pathFree(w, K, ox, oy, a + d * K.fan, tx)) n++;
    return n >= 3;
  }
  // an angle that reaches the foe from feet (ox, oy), or null (fx, fy: another target point, e.g. ahead of it)
  function clearShot(w, K, ox, oy, foe, fx, fy) {
    clearShot.blk = null;
    if (K.rain) {
      const X = (fx == null ? foe.x : fx) - ox;
      return Math.abs(Math.abs(X) - 512) < 100 ? (X < 0 ? Math.PI : 0) : null;
    }
    const sy = oy - 72,
      ty = (fy == null ? foe.y : fy) - 85,
      tx = fx == null ? foe.x : fx;
    for (const a of aims(ox, sy, tx, ty, K)) {
      const sx = ox + 12 * Math.sign(tx - ox || 1) + Math.cos(a) * 58,
        py = sy + Math.sin(a) * 58;
      // the ball leaves from the wand's tip: inside a prop, it hits it at once
      if (
        !K.thru &&
        G.props.some(
          q =>
            !q.dead &&
            q.kind !== 'tramp' &&
            q.own !== w &&
            sx > q.x - 8 &&
            sx < q.x + q.w + 8 &&
            py > q.y - 8 &&
            py < q.y + q.h + 8
        )
      )
        continue;
      BLOCKER = null;
      if (flight(sx, py, a, K.v, K.g, tx, ty, K.r, w, K.thru) && fanFree(w, K, ox, oy, a, tx))
        return a;
      if (BLOCKER && !clearShot.blk) clearShot.blk = { q: BLOCKER, a };
    }
    return null;
  }
  // ----- the floors' graph -----
  function route(m, e, bad) {
    // Dijkstra over the floors from where the wizard stands: dist (seconds), the entry x and the first link
    const F = m.F,
      n = F.length,
      dist = new Array(n).fill(1e9),
      pos = new Array(n).fill(0),
      first = new Array(n).fill(null),
      done = new Array(n).fill(false),
      f0 = e.pv.f.i;
    dist[f0] = 0;
    pos[f0] = e.x;
    for (let it = 0; it < n; it++) {
      let a = -1;
      for (let i = 0; i < n; i++)
        if (!done[i] && dist[i] < 1e9 && (a < 0 || dist[i] < dist[a])) a = i;
      if (a < 0) break;
      done[a] = true;
      for (const l of m.byA[a]) {
        if (bad && bad.get(l) > G.time) continue;
        const c = dist[a] + Math.abs(pos[a] - l.x) / WALK + l.cost;
        if (c < dist[l.b]) {
          dist[l.b] = c;
          pos[l.b] = l.lx;
          first[l.b] = a === f0 ? l : first[a];
        }
      }
    }
    return { dist, pos, first };
  }
  // ----- the other wizard, a moment later -----
  function foeAt(e, w, t) {
    const b = e.pv || {};
    if (e.freeze > 0 || e.stun > 0 || e.bubble > 0) return [e.x, e.y];
    if (b.st === 'air') {
      const fl = PVP.floorBelow(clamp(e.x + b.vx * t, 30, W - 30), e.y - 2) || { y: G0 };
      return [
        clamp(e.x + b.vx * t, 30, W - 30),
        Math.min(fl.y, e.y + b.vy * t + (PVP.GRAV * t * t) / 2),
      ];
    }
    if (b.st === 'climb') return [e.x, clamp(e.y + b.cv * t, b.ld.yt, b.ld.yb)];
    const f = b.f || { x1: 0, x2: W };
    return [
      clamp(e.x + (w.vx || 0) * Math.min(t, 0.6), Math.max(30, f.x1), Math.min(W - 30, f.x2)),
      e.y,
    ];
  }
  // ----- the balls that come -----
  // where a ball will be, every 1/20 s for one second (until a floor or a cover stops it); worked out again 8 times a second
  const TS = 0.05,
    TN = 20;
  function track(p) {
    const c = p.aiP;
    if (c && G.time - c.t < 0.12 && G.time >= c.t) return c;
    const pts = [],
      R = p.spec.n.ghost || p.spec.saw || p.vm ? null : rects(p.owner);
    let x = p.x,
      y = p.y,
      vy = p.vy;
    for (let i = 0; i <= TN; i++) {
      pts.push(x, y);
      const nx = x + p.vx * TS,
        ny = y + (vy + ((p.g || 0) * TS) / 2) * TS;
      vy += (p.g || 0) * TS;
      if ((R && segBox(R, x, y, nx, ny, p.r) <= 1) || ny > G0 + 20 || nx < -60 || nx > W + 60)
        break;
      x = nx;
      y = ny;
    }
    return (p.aiP = { t: G.time, pts });
  }
  // the balls this wizard has seen and that pass near it
  function threats(w, e) {
    const A = w.ai,
      L = [];
    for (const p of G.projs) {
      if (p.dead || p.owner === w || !p.owner) continue;
      // (a person needs a moment to see a ball, and does not see every one of them)
      if (!p.aiS) p.aiS = [];
      const s =
        p.aiS[w.i] ||
        (p.aiS[w.i] = { t: G.time + A.react * rnd(0.8, 1.3), bad: Math.random() < 0.4 });
      if (s.bad || G.time < s.t) continue;
      const P = track(p).pts,
        rr = p.r + RAD + 170;
      let near = false;
      for (let i = 0; i < P.length && !near; i += 4)
        near = Math.abs(P[i] - e.x) < rr + 200 && Math.abs(P[i + 1] - (e.y - MID)) < rr + 60;
      if (near) L.push(p);
    }
    return L;
  }
  // what one way of moving would cost: the damage of the balls that would touch the body (m: where it is after t seconds)
  function hurtBy(L, m) {
    let c = 0;
    for (const p of L) {
      const P = p.aiP.pts,
        late = G.time - p.aiP.t,
        r = p.r + RAD + (p.spec.n.zigzag || p.spec.n.magnet ? 18 : 6);
      let near = 1e9;
      for (let i = 0; i < P.length; i += 2) {
        const t = (i / 2) * TS - late;
        if (t < 0) continue;
        const q = m(t),
          d = Math.hypot(P[i] - q[0], P[i + 1] - (q[1] - MID)) - r;
        if (d < near) near = d;
        if (d < 0) break;
      }
      if (near < 0) c += p.dmg;
      else if (near < 22) c += p.dmg * 0.25;
    }
    return c;
  }
  // the ways out, tried one by one in its head
  function dodge(w, e, b, L, vx) {
    const f = b.f,
      x1 = Math.max(30, f.x1 + 6),
      x2 = Math.min(W - 30, f.x2 - 6),
      run = v => t => [clamp(e.x + v * t, x1, x2), e.y],
      hop = v => t => [
        clamp(e.x + v * t, x1, x2),
        Math.min(e.y, e.y - 820 * t + (PVP.GRAV * t * t) / 2),
      ],
      c0 = hurtBy(L, run(vx));
    if (c0 < 1) return null;
    let best = null,
      bc = c0 * 0.75;
    const go = (k, m, v, fee) => {
      const c = hurtBy(L, m) + fee + Math.random();
      if (c < bc) {
        bc = c;
        best = { k, v, c };
      }
    };
    go('run', run(-RUN), -RUN, 0);
    go('run', run(RUN), RUN, 0);
    go('run', run(0), 0, 0);
    go('jump', hop(0), 0, 1.5);
    go('jump', hop(-190), -190, 1.5);
    go('jump', hop(190), 190, 1.5);
    if (f.y < G0 - 1 && !(PVP.cur().lava && PVP.inLava(e.x))) {
      const g = PVP.floorBelow(e.x, f.y + 10) || { y: G0 };
      go('drop', t => [e.x, Math.min(g.y, e.y + 60 * t + (PVP.GRAV * t * t) / 2)], 0, 3);
    }
    return best || { k: 'none', c: c0 };
  }
  // ----- shooting -----
  // the best thing to do with a shot now: { a: the angle, v: what it is worth (1 = it should hit) }
  function bestShot(w, K, ox, oy, foe, fw, lead) {
    const d = Math.hypot(foe.x - ox, foe.y - oy),
      [px, py] = foeAt(foe, fw, Math.min(1.1, Math.max(0, d - 60) / K.v) * lead);
    let a = clearShot(w, K, ox, oy, foe, px, py);
    if (a != null) return { a, v: 1, px };
    if (px !== foe.x || py !== foe.y) {
      a = clearShot(w, K, ox, oy, foe);
      if (a != null) return { a, v: 0.7, px: foe.x };
    }
    if (K.rain) return { a: px < ox ? Math.PI : 0, v: 0.1, px };
    // nothing clear: where would each ball end?
    let best = null;
    const sy = oy - 72,
      see = (bv, q) => {
        if (!best || bv > best.v) best = { a: q, v: bv, px };
      };
    for (const dy of [85, 150, 15])
      for (const q of aims(ox, sy, px, py - dy, K)) {
        const E = endOf(
            ox + 12 * Math.sign(px - ox || 1) + Math.cos(q) * 58,
            sy + Math.sin(q) * 58,
            q,
            K,
            w
          ),
          dd = Math.hypot(E.x - px, E.y - (py - MID)) - RAD - K.r;
        let v = 0.05 + 0.1 * clamp(1 - dd / 500, 0, 1);
        if (dd < 0) v = 0.8;
        else if (dd < K.burst) v = 0.6;
        else if (K.star && dd < 450) v = 0.5;
        else if (K.home && dd < 260) v = 0.4;
        else if (E.q && breakable(E.q)) v = shelters(E.q, { x: ox, y: oy }, foe) ? 0.45 : 0.25;
        else if (K.sum) v = 0.35; // (its creatures come out wherever the ball falls)
        if (E.q && breakable(E.q) && v < 0.5) v += 0.001;
        see(v, q);
        if (best.v === v && best.a === q) best.q = v < 0.5 ? E.q : null;
      }
    return best || { a: px < ox ? Math.PI : 0, v: 0.03, px };
  }
  // where a ball stops (and on what)
  function endOf(x, y, a, K, own) {
    const R = K.thru ? null : rects(own),
      dt = 1 / 12;
    let vx = Math.cos(a) * K.v,
      vy = Math.sin(a) * K.v;
    for (let i = 0; i < 22; i++) {
      const nx = x + vx * dt,
        ny = y + (vy + (K.g * dt) / 2) * dt,
        h = R ? segBox(R, x, y, nx, ny, K.r) : 2;
      vy += K.g * dt;
      if (h <= 1) return { x: x + (nx - x) * h, y: y + (ny - y) * h, q: RECTS.qs[BLK] || null };
      if (ny > G0) return { x: nx, y: G0, q: null };
      if (nx < -40 || nx > W + 40) return { x: nx, y: ny, q: null };
      x = nx;
      y = ny;
    }
    return { x, y, q: null };
  }
  // the ball that would hit it soonest, met in mid-air by a stronger spell: the angle, or null
  function counter(w, K, e, L) {
    let bt = 1e9,
      a = null;
    const sx = e.x + 12 * w.side,
      sy = e.y - 72;
    if (K.g > 300 || K.rain || K.wild) return null;
    for (const p of L) {
      if (p.dmg * (p.spec.saw ? 1.5 : 1) > K.pw * 1.05) continue;
      const P = p.aiP.pts,
        late = G.time - p.aiP.t;
      for (let i = 0; i < P.length; i += 2) {
        const t = (i / 2) * TS - late;
        if (t < 0.02 || t > bt) continue;
        const d = Math.hypot(P[i] - sx, P[i + 1] - sy) - 58;
        if (d > 30 && d / K.v <= t) {
          const q = Math.atan2(P[i + 1] - (K.g * t * t) / 2 - sy, P[i] - sx);
          if (pathFree(w, K, e.x, e.y, q, P[i])) {
            bt = t;
            a = q;
          }
          break;
        }
      }
    }
    return a;
  }
  const say = (w, e, k, s, col, gap = 9) => {
    const A = w.ai;
    if (A.say > G.time) return;
    A.say = G.time + gap;
    txt(e.x, e.y - 215, s, col, 22);
  };
  function shoot(w, a) {
    w.aim = a;
    fire(w, a);
    w.cd = rnd(1.05, 1.25); // (the same rhythm for both: the better spell wins, not the luckier wand)
    w.ai.hold = 0;
  }
  // it shoots as soon as its wand is ready: at once when the shot is good, a little later when it is not (never more than a
  // second: standing there with a loaded wand is how a duel is lost)
  function shooting(w, e, dt, L) {
    const A = w.ai,
      K = A.K,
      fw = WZ[1 - w.i],
      foe = fw.ent,
      b = e.pv;
    let rate = w.haste > 0 ? 2 : 1;
    rate *= clamp((e.slow == null ? 1 : e.slow) * 1.6, 0.15, 1);
    w.cd -= dt * rate;
    if (w.cd > 0 || b.st === 'climb' || w.broke > 0) return;
    // (a wand about to explode cools down first)
    if ((w.heat || 0) + K.heat >= 98) return;
    A.hold += dt;
    // a ball it cannot avoid, or simply weaker than its own: shot down
    if (L && L.length && (A.stuck || Math.random() < dt * 3)) {
      const q = counter(w, K, e, L);
      if (q != null) {
        say(w, e, 'c', 'Paré !', '#ffe27a');
        A.stuck = false;
        return shoot(w, q);
      }
    }
    if (A.lookT > G.time) return;
    A.lookT = G.time + 0.05;
    const S = bestShot(w, K, e.x, e.y, foe, fw, A.lead);
    // almost at a spot from where the shot is clear: a short wait is worth it
    const soon = A.goalHit && A.eta < 0.45 && b.st === 'floor',
      need = soon ? 0.9 - A.hold * 1.1 : 0.9 - A.hold * 2.2;
    if (S.v < Math.max(need, 0.02)) return;
    // (a ball that would only hit a wall: it looks for better a little longer, except for the opening shot)
    if (S.v < 0.2 && A.hold < 0.9 && G.duel.ft > 1.5) return;
    if (S.v < 0.5 && S.q && shelters(S.q, e, foe))
      say(w, e, 'b', 'Je casse ta cachette !', '#ffd27a');
    // a hand is never perfectly steady, but it does not shake a ball into an obstacle it has seen
    const k = (K.wild ? 1.6 : 1) * (0.7 + 0.5 * Math.min(1, Math.abs(fw.vx || 0) / 200)),
      a1 = S.a + (Math.random() + Math.random() - 1) * 0.07 * k;
    A.lead = rnd(0.75, 1.1);
    shoot(w, S.v < 1 || pathFree(w, K, e.x, e.y, a1, S.px) ? a1 : S.a);
  }
  // ----- choosing a spot -----
  function think(w, e, foe, m, rt) {
    const A = w.ai,
      K = A.K,
      fw = WZ[1 - w.i],
      FK = fw.ai.K,
      hp = e.hp / e.max,
      // who would win if both stood there shooting? (> 0: this wizard)
      edge = clamp(Math.log((K.dmg * e.hp + 1) / (FK.dmg * foe.hp + 1)), -1.2, 1.2),
      free = foe.freeze > 0 || foe.stun > 0 || foe.bubble > 0 || foe.loveT > 0 || fw.broke > 0,
      hide = !free && ((hp < 0.35 && edge < 0.2) || w.broke > 0),
      reload = w.cd > 0.5;
    // the distance that suits its spell, and does not suit the other one's
    let pd = 640 - 130 * edge;
    if (K.short || K.wild) pd = 330;
    else if (FK.short || FK.wild) pd = 760;
    if (K.sum) pd = Math.max(pd, 640);
    if (K.g > 1) pd = Math.min(pd, ((K.v * K.v) / K.g) * 0.75); // a heavy ball does not fly far
    if (K.rain) pd = 512;
    const theirs = G.minions.filter(
        q => q.life > 0 && q.own !== w && MK[q.kind] && !MK[q.kind].fly
      ),
      cand = [];
    // 1) a cheap score for every spot: the way there, the distance, the height, what is on the ground, the potion
    for (const s of m.spots) {
      const tt = rt.dist[s.f] + Math.abs(rt.pos[s.f] - s.x) / WALK;
      if (tt > 5) continue;
      const dx = Math.abs(s.x - foe.x),
        dy = foe.y - s.y;
      let sc =
        -tt * 0.5 - Math.abs(Math.hypot(dx, dy * 0.6) - pd) / 360 + clamp(dy / 215, -1, 1.4) * 0.45;
      if (dx < 170 && Math.abs(dy) < 60) sc -= 0.8;
      if (s.y >= G0 - 1) for (const q of theirs) if (Math.abs(q.x - s.x) < 110) sc -= 0.35;
      for (const z of G.zones)
        if (
          z.own !== w &&
          z.r &&
          z.t !== 'seek' &&
          z.t !== 'pfx' &&
          z.t !== 'dks' &&
          Math.abs(z.x - s.x) < z.r + 20 &&
          Math.abs(z.y - s.y) < 130
        )
          sc -= z.t === 'bomb' ? 1.5 : 0.7;
      const P = PVP.pot;
      if (P && P.f === s.f && Math.abs(P.x - s.x) < 40) {
        // the potion: a race it only runs if it can win it (or if the other one needs it)
        const mine = tt < Math.hypot(foe.x - P.x, (foe.y - P.y) * 1.6) / WALK + 0.4;
        if (mine) sc += 0.4 + 3.2 * (1 - hp) + (foe.hp < foe.max * 0.6 ? 0.8 : 0);
      }
      if (A.goal && A.goal.f === s.f && Math.abs(A.goal.x - s.x) < 30) sc += 0.35; // (keeps its plan)
      if (s.f !== e.pv.f.i) sc -= G.time - A.floorT < 3 ? 1 : 0.15;
      cand.push([sc + rnd(-0.2, 0.2), s, tt]);
    }
    // 2) for the best ones: can I hit from there? can I be hit there?
    cand.sort((a, b) => b[0] - a[0]);
    let best = null,
      bs = -1e9;
    for (let i = 0; i < Math.min(34, cand.length); i++) {
      let [sc, s, tt] = cand[i];
      const hit = clearShot(w, K, s.x, s.y, foe) != null,
        seen = clearShot(fw, FK, foe.x, foe.y, e, s.x, s.y) != null;
      if (hit)
        sc += hide
          ? 0.5
          : (reload && tt < 0.4 ? 1 : 1.5) + 0.5 * Math.max(0, edge) + (free ? 0.8 : 0);
      if (!seen) sc += hide ? 1.7 : free ? 0 : 0.55 - 0.35 * edge;
      if (sc > bs) {
        bs = sc;
        best = { s, hit, tt };
      }
    }
    if (!best) return;
    A.goal = { f: best.s.f, x: best.s.x };
    A.goalHit = best.hit;
    A.eta = best.tt;
    if (hide && !A.hid) say(w, e, 'h', 'À couvert !', '#bfe9ff');
    A.hid = hide;
  }
  // once at its place it never stands still: small steps, out to shoot and back behind something while its wand reloads
  function step2(w, e, f, foe) {
    const A = w.ai,
      K = A.K,
      fw = WZ[1 - w.i],
      ready = w.cd < 0.35;
    if (A.jukeT > G.time && A.jukeR === ready && A.juke != null) return A.juke;
    let best = e.x,
      bs = -1e9;
    for (const o of [0, -55, 55, -110, 110, -160, 160]) {
      const x = A.goal.x + o;
      if (x < f.x1 + 14 || x > f.x2 - 14 || x < 40 || x > W - 40) continue;
      let s = rnd(0, 0.7) - Math.abs(x - e.x) / 400 - (Math.abs(x - e.x) < 20 ? 0.35 : 0);
      if (ready && clearShot(w, K, x, e.y, foe) != null) s += 1.4;
      if (clearShot(fw, fw.ai.K, foe.x, foe.y, e, x, e.y) == null) s += ready ? 0.3 : 0.9;
      for (const z of G.zones)
        if (
          z.own !== w &&
          z.r &&
          z.t !== 'seek' &&
          z.t !== 'dks' &&
          Math.abs(z.x - x) < z.r + 20 &&
          Math.abs(z.y - e.y) < 130
        )
          s -= 1.2;
      if (s > bs) {
        bs = s;
        best = x;
      }
    }
    A.jukeT = G.time + rnd(0.3, 0.65);
    A.jukeR = ready;
    return (A.juke = best);
  }
  // ----- one wizard's AI step -----
  function stepAI(w, e, dt) {
    const m = PVP.cur(),
      A = w.ai,
      foe = WZ[1 - w.i].ent,
      b = PVP.body(e);
    if (b.f !== A.lastF) {
      A.lastF = b.f;
      A.floorT = G.time;
      A.juke = null;
    }
    // face the other wizard
    if (Math.abs(foe.x - e.x) > 30) w.side = foe.x > e.x ? 1 : -1;
    e.dir = w.side;
    const L = threats(w, e),
      slow = clamp((e.slow == null ? 1 : e.slow) * 1.6, 0.15, 1);
    let vx = 0;
    if (b.st === 'floor') {
      const f = b.f;
      // where it wants to go
      A.thinkT -= dt;
      const rt = route(m, e, A.bad);
      if (A.thinkT <= 0 || !A.goal || rt.dist[A.goal.f] >= 1e9) {
        A.thinkT = rnd(0.35, 0.6);
        think(w, e, foe, m, rt);
      }
      let g = A.goal,
        link = null;
      if (g && g.f === f.i) {
        A.link = null;
        A.eta = Math.abs(g.x - e.x) / WALK;
        const d = (Math.abs(g.x - e.x) > 170 ? g.x : step2(w, e, f, foe)) - e.x;
        if (Math.abs(d) > 6) vx = Math.sign(d) * WALK;
      } else if (g) {
        const l = rt.first[g.f];
        A.eta = rt.dist[g.f];
        if (!l) A.goal = null;
        else {
          const d = l.x - e.x;
          if (Math.abs(d) > 5 && !(l.t === 'drop' && l.edge && Math.abs(d) < 40))
            vx = Math.sign(d) * WALK;
          else link = l;
        }
      }
      // what comes: tried in its head before each step
      if (L.length && !(A.actT > G.time)) {
        const D = dodge(w, e, b, L, vx * slow);
        A.stuck = !!D && D.c > 8;
        A.act = D && D.k !== 'none' ? D : null;
        A.actT = A.act ? G.time + 0.12 : 0;
        if (A.act && A.act.k === 'jump') PVP.jump(e, A.act.v * slow, -820);
        else if (A.act && A.act.k === 'drop') PVP.drop(e);
      } else if (!L.length) A.stuck = false;
      if (A.actT > G.time && A.act) {
        if (A.act.k === 'run') {
          vx = A.act.v;
          link = null;
        }
      }
      if (b.st === 'floor' && link) {
        // at the link: take it
        const l = link;
        A.link = l;
        A.linkF = f;
        A.linkT = G.time;
        if (l.t === 'lad') {
          e.x = l.x;
          PVP.climb(e, l.ld, l.ld.top === l.b ? -1 : 1);
        } else if (l.t === 'drop') {
          if (l.edge) vx = Math.sign(l.lx - e.x) * WALK;
          else PVP.drop(e);
        } else {
          const dy = f.y - m.F[l.b].y,
            h = Math.max(dy + 75, l.leap ? 105 : 90),
            vy = -Math.sqrt(2 * PVP.GRAV * h),
            t = -vy / PVP.GRAV + Math.sqrt((2 * (h - dy)) / PVP.GRAV);
          PVP.jump(e, (l.lx - e.x) / t, vy);
        }
      }
      if (b.st === 'floor') {
        vx *= slow * (A.hid ? 1.15 : 1);
        const nx = e.x + vx * dt,
          off = link && link.t === 'drop' && link.edge;
        // stay on the floor (except to walk off its end on purpose)
        e.x = off
          ? clamp(nx, 30, W - 30)
          : clamp(nx, Math.max(30, b.f.x1 + 6), Math.min(W - 30, b.f.x2 - 6));
      }
      // a link that did not work (still on the same floor 1.5 s later): avoided for a while
      if (A.link && b.st === 'floor') {
        if (b.f !== A.linkF) A.link = null;
        else if (G.time - A.linkT > 1.5) {
          A.bad.set(A.link, G.time + 6);
          A.link = null;
        }
      }
    }
    w.vx = vx;
    if (!Number.isFinite(e.x)) e.x = A.sx; // (never lost off the arena)
    e.x = clamp(e.x, 30, W - 30);
    w.x = e.x;
    // stuck? (has not moved for a while)
    if (Math.hypot(e.x - A.sx, e.y - A.sy) > 12) {
      A.sx = e.x;
      A.sy = e.y;
      A.still = 0;
    } else if ((A.still += dt) > 2) {
      // unstick: forget the plan, hop
      A.goal = A.juke = null;
      A.thinkT = 0;
      A.bad.clear();
      if (b.st === 'floor') PVP.jump(e, rnd(-200, 200), -700);
      A.still = 0;
    }
    shooting(w, e, dt, L);
  }
  // a prop worth breaking: not a floor, not too tough
  const breakable = q => q.kind !== 'ledge' && !q.dead && q.max < 1e6 && q.hp < 240;
  // the other wizard hides behind it: on the same floor, right behind it, as seen from the shooter
  function shelters(q, e, foe) {
    const cx = q.x + q.w / 2;
    return (
      Math.abs(foe.y - (q.y + q.h)) < 70 &&
      Math.abs(foe.x - cx) < q.w / 2 + 130 &&
      Math.sign(cx - e.x) === Math.sign(foe.x - e.x) &&
      Math.abs(cx - e.x) < Math.abs(foe.x - e.x) + 10
    );
  }
  function newAI(w) {
    w.ai = {
      K: kindOf(w),
      goal: null,
      goalHit: false,
      eta: 9,
      thinkT: 0,
      link: null,
      bad: new Map(),
      act: null,
      actT: 0,
      stuck: false,
      juke: null,
      jukeT: 0,
      hold: 0,
      lookT: 0,
      lead: 1,
      react: rnd(0.18, 0.26), // s to see a ball: a quick player, not a machine
      say: G.time + 4,
      hid: false,
      sx: w.x,
      sy: 0,
      still: 0,
      lastF: null,
      floorT: -9,
    };
  }
  // ----- the duel's setup and step (setupDuel / upDuel, duel.js) -----
  // the wizards' health: the more magic the duel allows, the more they have (6: 300, 10: 500, 15: 750, 20: 1100), the same for
  // both: a strong spell no longer ends a duel in a few seconds. With free magic, the dearer of the two circles decides (a Codex has no cost: it counts as 15).
  PVP.hp = () => {
    const b = G.budget || clamp(Math.max(...WZ.map(w => (cxOn(w) ? 15 : circCost(w)))), 10, 30);
    return Math.round((100 + 25 * b + 1.25 * b * b) / 50) * 50;
  };
  // (another budget chosen before the fight: the bars follow)
  PVP.fitHp = () => {
    if (G.mode !== 'duel' || ['count', 'fight', 'end'].includes(G.duel.state)) return;
    for (const w of WZ) if (w.ent) w.ent.hp = w.ent.max = PVP.hp();
  };
  PVP.setup = function () {
    const m = PVP.cur();
    G.enemies = [];
    const first = rnd(0.12, 0.25); // (both wands are ready at the same moment: nobody gets a free first shot)
    for (const w of WZ) {
      const [sx, sy] = m.spawn[w.i];
      w.x = sx;
      w.vx = 0;
      w.wx = w.x;
      w.wt = 0;
      w.shield = 0;
      w.shieldCd = 0;
      w.side = w.i ? -1 : 1;
      const e = mkMage(w);
      e.hp = e.max = PVP.hp();
      e.jy = 0;
      e.jvy = 0;
      e.y = sy;
      e.pv = null;
      PVP.body(e);
      G.enemies.push(e);
      w.ent = e;
      w.cd = first;
      w.heat = 0;
      w.broke = 0;
      w.haste = 0;
      w.hurt = 0;
      w.aim = w.side > 0 ? -0.2 : Math.PI + 0.2;
      newAI(w);
    }
    PVP.camReset();
    PVP.pot = null;
    if (PVP.yeti) PVP.yeti.wake = -10;
  };
  PVP.step = function (dt) {
    const D = G.duel;
    if (D.state === 'count') {
      if (!PVP.busy) {
        PVP.busy = true;
        document.body.classList.add('pvpfight');
      }
      D.t -= dt;
      const n = Math.ceil(D.t);
      if (n !== D.last && n > 0) {
        D.last = n;
        txt(W / 2, H / 2 - 60, String(n), '#f6c453', 90);
        sfx('tick');
      }
      if (D.t <= 0) {
        D.state = 'fight';
        sfx('win');
        for (const w of WZ) if (w.ai) w.ai.K = kindOf(w);
      }
      return;
    }
    for (const w of WZ) {
      w.hurt = Math.max(0, w.hurt - dt);
      w.recoil = Math.max(0, w.recoil - dt * 5);
      w.haste = Math.max(0, w.haste - dt);
      w.shield = Math.max(0, (w.shield || 0) - dt);
      w.shieldCd = (w.shieldCd || 0) - dt;
    }
    if (PVP.yeti && PVP.yeti.wake > -10) PVP.yeti.wake -= dt;
    // (until the winner's banner is gone: on a phone the budget bar covered it)
    const busy = D.state === 'count' || D.state === 'fight' || (D.state === 'end' && !!G.banner);
    if (busy !== PVP.busy) {
      PVP.busy = busy;
      document.body.classList.toggle('pvpfight', busy);
    }
    if (D.state !== 'fight') return;
    D.ft = (D.ft || 0) + dt;
    if (D.ft > 75) {
      if (!D.sudden) {
        D.sudden = true;
        banner('Mort subite !', 'Les deux sorciers faiblissent…');
        sfx('horn');
      }
      const sd = (2 + (D.ft - 75) * 0.3) * dt * (PVP.hp() / 400);
      for (const w of WZ) if (w.ent && !w.ent.ko) dmgEnemy(w.ent, sd, null, true);
    }
    for (const w of WZ) {
      const e = w.ent;
      if (
        !e ||
        e.ko ||
        e.freeze > 0 ||
        e.stun > 0 ||
        e.bubble > 0 ||
        e.loveT > 0 ||
        (e.pv && e.pv.st === 'air')
      ) {
        if (w) w.vx = 0;
        // (a wizard in the air still shoots when its wand is ready, if it is not stunned)
        if (
          e &&
          !e.ko &&
          e.pv &&
          e.pv.st === 'air' &&
          !(e.freeze > 0 || e.stun > 0 || e.bubble > 0 || e.loveT > 0) &&
          w.ai
        )
          shooting(w, e, dt, threats(w, e));
        continue;
      }
      if (!w.ai) newAI(w);
      stepAI(w, e, dt);
    }
    potStep(dt);
    starsVsCover();
    if (D.state === 'fight') clashes();
  };
  // the shooting stars (Étoile) stop on the cover and the floors too, like the balls (not on the prop they start from)
  function starsVsCover() {
    for (const z of G.zones) {
      if (z.t !== 'seek' || !(z.l > 0)) continue;
      if (!z.dm2) {
        z.dm2 = 1;
        z.dmg *= PVP.STARMUL;
      }
      for (const q of G.props) {
        if (q.dead || q.kind === 'tramp' || q.own === z.own) continue;
        const inside = z.x > q.x - 6 && z.x < q.x + q.w + 6 && z.y > q.y - 6 && z.y < q.y + q.h + 6;
        if (!z.pvSkip) z.pvSkip = new Set();
        if (z.wait > 0) {
          if (inside) z.pvSkip.add(q);
          continue;
        }
        if (inside && !z.pvSkip.has(q)) {
          z.l = 0;
          burst(z.x, z.y, z.col || '#fff07a', 6, 160);
          if (q.kind !== 'ledge') hitProp(q, 3, null, z.x, z.y);
          break;
        }
        if (!inside) z.pvSkip.delete(q);
      }
    }
  }
  // ----- the healing potion -----
  // Every ~25 s a potion appears on one of the high floors: the first wizard to touch it gets 60 HP back. The hurt
  // wizard runs for it, the other one may try to get there first: a race up the ladders.
  function potStep(dt) {
    const D = G.duel,
      m = PVP.cur();
    if (!PVP.pot) {
      D.potT = (D.potT == null ? 22 : D.potT) - dt;
      if (D.potT > 0) return;
      D.potT = 25;
      const hi = m.F.filter(f => f.y < G0 - 1);
      if (!hi.length) return;
      // a high floor, as far as possible from both wizards
      let best = null,
        bs = -1;
      for (const f of hi) {
        const x = clamp((f.x1 + f.x2) / 2 + rnd(-40, 40), f.x1 + 40, f.x2 - 40),
          d =
            Math.min(...WZ.map(w => Math.hypot(w.ent.x - x, w.ent.y - f.y))) +
            (f.y < 450 ? 120 : 0) +
            rnd(0, 120);
        if (d > bs) {
          bs = d;
          best = { f: f.i, x, y: f.y, t: 0 };
        }
      }
      PVP.pot = best;
      txt(best.x, best.y - 70, 'Une potion !', '#ff8fb0', 28);
      burst(best.x, best.y - 30, '#ff8fb0', 18, 240);
      sfx('potion');
      return;
    }
    const P = PVP.pot;
    P.t += dt;
    for (const w of WZ) {
      const e = w.ent;
      if (!e || e.ko || Math.abs(e.x - P.x) > 42 || Math.abs(e.y - P.y) > 40) continue;
      const h = Math.min(e.max - e.hp, e.max * 0.15);
      e.hp += h;
      txt(e.x, e.y - 210, '+' + Math.round(h) + ' ♥', '#9dff9d', 30);
      burst(P.x, P.y - 30, '#9dff9d', 24, 300);
      sfx('potion');
      PVP.pot = null;
      return;
    }
    if (P.t > 14) {
      // nobody took it: it vanishes
      burst(P.x, P.y - 30, '#ff8fb0', 10, 160);
      PVP.pot = null;
    }
  }
  PVP.drawPot = () => {
    const P = PVP.pot;
    if (!P) return;
    const t = G.time,
      y = P.y - 34 + Math.sin(t * 3) * 5,
      a = P.t > 11 ? 0.5 + 0.5 * Math.sin(t * 20) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    if (glowOn()) {
      const g = ctx.createRadialGradient(P.x, y, 4, P.x, y, 46);
      g.addColorStop(0, 'rgba(255,140,180,.55)');
      g.addColorStop(1, 'rgba(255,140,180,0)');
      ctx.fillStyle = g;
      ctx.fillRect(P.x - 46, y - 46, 92, 92);
    }
    ctx.translate(P.x, y);
    drawSym(ctx, 'potion', 44, '#ff6f9a');
    ctx.restore();
    if (Math.random() < 0.15)
      part('spark', P.x + rnd(-14, 14), y + rnd(-14, 10), 0, -40, 0.6, 3, '#ffd0e0');
  };
  // ----- the final blow: slow motion, the camera on the loser -----
  PVP.koShot = loser => {
    G.slowmo = Math.max(G.slowmo || 0, 1.4);
    PVP.CAM.ko = { x: loser.x, y: loser.y };
    PVP.CAM.koT = G.time + 2.6;
  };
  // ----- the yeti of the cave wakes up when a spell lands near it -----
  PVP.onImpact = (x, y) => {
    const m = PVP.cur();
    if (m.st !== 'ice' || !PVP.yeti) return;
    if (Math.abs(x - 800) < 200 && y > G0 - 260 && !(PVP.yeti.wake > -4)) {
      PVP.yeti.wake = 1.6;
      G.shake = Math.max(G.shake, 5);
      sfx('roar');
    }
  };
  // ----- the HUD: the height bonus -----
  PVP.drawHud = () => {
    if (G.duel.state === 'idle') return;
    WZ.forEach((w, i) => {
      if (!w.ai || !w.ent) return;
      const L = i === 0,
        x = L ? 150 : W - 150;
      if (PVP.high(w) && G.duel.state === 'fight')
        outlined(
          '▲ En hauteur +15 %',
          x,
          116,
          '#ffe27a',
          '800 19px Nunito, sans-serif',
          L ? 'left' : 'right',
          4
        );
    });
  };
})();
