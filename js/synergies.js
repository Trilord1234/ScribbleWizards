/* Scribble Wizards — synergies.js
   The newer synergies (31 -> 40: Plante carnivore, Anguille électrique, Feu d'artifice, Aspirateur à fantômes, Pop-corn, Lance-filet, Aquarium, Sables mouvants, Potion crapaud): drawings, zones, hooks called by the game code, the medallions of every synergy, the discovery medal, the grimoire recipes and the combat accents of 12 older ones. */
/* ---------- synergies ---------- */
// The six newer synergies (31 -> 37), ordered pairs like the others: A « puis » B, side by side in the circle.
//   chomp   tree  -> bite    Plante carnivore       a plant that bites the monsters walking past (ground lane)
//   eel     fish  -> bolt    Anguille électrique    the fish turns into an eel: +2 pierce, zaps a neighbour while flying
//   fwork   bomb  -> star    Feu d'artifice         the bomb fires 4 rockets that burst in stars, aimed at flyers first
//   vacuum  ghost -> magnet  Aspirateur à fantômes  a whirlwind that sucks in spectres / flyers and shakes them
//   popcorn dots  -> flame   Pop-corn               each pellet pops: a small splash on the monsters NEXT to the one hit
//   net     web   -> arrow   Lance-filet            a net that catches flying monsters and drops them on the ground
// Their entries are in SYN (data.js), their sounds in SFX (audio.js), their zones in FRONTZ (render.js). The game code
// calls SYNX by name: makeProj (EEL), upProj (eelZap), hitEnemy (netHit), upEnemy (netHold), drawEnemy (netDraw),
// end0 (end), explodeBomb (rockets), upZone (zup), paintForm of art: magic (drawEel), fire (found), the render wrapper
// of kids gameplay (medal) and renderBook (bookEntry). All the tuning is in BAL.
const SYNX = (function () {
  'use strict';
  const INK = '#1d1530',
    T2 = Math.PI * 2;

  /* ======================= 1. the six newer synergies (their entries are at the end of SYN, data.js) ======================= */
  const NEWID = new Set([
    'chomp',
    'eel',
    'fwork',
    'vacuum',
    'popcorn',
    'net',
    'aquarium',
    'quicksand',
    'frog',
  ]); // (+ the three of « synergies: three more »: their « NOUVEAU » tag)

  // tuning (one place, see REPORT.md « Équilibrage »)
  const BAL = {
    chomp: { life: 7, cd: 1.1, reach: 80, dmg: 16, dmgHeavy: 10, dmgMage: 8, max: 2 },
    eel: { pierce: 2, every: 0.35, range: 170, dmg: 7 },
    fwork: { n: 4, dmg: 14, dmgBoss: 9, R: 115, maxLive: 8 },
    vacuum: { life: 2.6, r: 220, core: 120, tick: 0.25, dmgEth: 5, dmg: 2 },
    popcorn: { R: 62, dmg: 6, maxZones: 40 },
    net: { fly: 2.4, ground: 1.5, mage: 0.4, mageCd: 2.5 },
  };
  // only the main ball of a cast may start a plant / vortex / firework (not pellets, egg pieces or copies);
  // the Codex circle fires many main balls at once: a per-player clock throttles them too
  const prim = p => !p.frag && !p.pellet && !p.eggFrag;
  const NOOWN = {};
  function ready(own, k, gap) {
    const o = own || NOOWN,
      T = o.syn55 || (o.syn55 = {});
    if (T[k] > G.time - gap && T[k] <= G.time) return false;
    T[k] = G.time;
    return true;
  }
  // a sound that many balls could start at the same moment: once per gap (seconds of game time)
  const SGAP = {
    fwlaunch: 0.3,
    fwburst: 0.12,
    vacuum: 0.9,
    popcorn: 0.07,
    net: 0.15,
    eelzap: 0.08,
    chomp: 0.1,
    grow: 0.25,
  };
  const SLAST = {};
  function sfx1(k) {
    const t = G.time;
    if (SLAST[k] > t - SGAP[k] && SLAST[k] <= t) return;
    SLAST[k] = t;
    sfx(k);
  }
  const isBoss = e => !!(EK[e.kind] && (EK[e.kind].boss || EK[e.kind].part));
  const isEth = e => !!(EK[e.kind] && EK[e.kind].eth);
  const isFly = e => !!(EK[e.kind] && EK[e.kind].fly);

  /* ======================= 3. drawings ======================= */
  // shared: path of a 5-point star
  function starPath(c, x, y, R, rot) {
    for (let i = 0; i < 10; i++) {
      const a = rot + (i * Math.PI) / 5 - Math.PI / 2,
        rr = i % 2 ? R * 0.45 : R;
      i
        ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
        : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  function ghostPath(c, x, y, s) {
    c.moveTo(x - s, y + s * 0.9);
    c.lineTo(x - s, y - s * 0.1);
    c.arc(x, y - s * 0.1, s, Math.PI, 0);
    c.lineTo(x + s, y + s * 0.9);
    c.lineTo(x + s * 0.5, y + s * 0.6);
    c.lineTo(x, y + s * 0.9);
    c.lineTo(x - s * 0.5, y + s * 0.6);
    c.closePath();
  }
  function eye(c, x, y, r, lx, ly) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, r, 0, T2);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, r * 0.28);
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(x + lx * r * 0.35, y + ly * r * 0.35, r * 0.52, 0, T2);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + lx * r * 0.35 - r * 0.18, y + ly * r * 0.35 - r * 0.2, r * 0.17, 0, T2);
    c.fill();
  }

  // ---- the carnivorous plant, origin = ground point, about 120 px tall at s = 1. open 0..1, face ±1
  const PL = {
    o: {
      dkMound: '#6b4a2a',
      stem: '#4fbf4a',
      stemD: '#2f8a3a',
      leaf: '#62d65a',
      leafD: '#3a9a42',
      jaw: '#ff5a6e',
      jawD: '#c8344e',
      lip: '#ffd0d8',
      in: '#6a1434',
      spot: '#ffe07a',
    },
    d: {
      dkMound: '#2a1e36',
      stem: '#5e8a4a',
      stemD: '#38543a',
      leaf: '#6f9a58',
      leafD: '#40603a',
      jaw: '#9b4dff',
      jawD: '#6a28c0',
      lip: '#e2c8ff',
      in: '#24083e',
      spot: '#9dff6a',
    },
  };
  function jaw(c, R, a, up, P) {
    c.save();
    c.rotate(up ? -a : a * 0.7);
    const sy = up ? -1 : 1;
    // teeth first (they peek out of the lip)
    c.beginPath();
    for (let i = 0; i < 5; i++) {
      const x0 = R * (0.3 + i * 0.25);
      c.moveTo(x0 - R * 0.09, 0);
      c.lineTo(x0, sy * -R * 0.24);
      c.lineTo(x0 + R * 0.09, 0);
    }
    c.fillStyle = '#fff';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, R * 0.05);
    c.stroke();
    // the jaw: a half ellipse
    c.beginPath();
    c.ellipse(R * 0.8, 0, R * 0.85, R * 0.62, 0, up ? Math.PI : 0, up ? T2 : Math.PI);
    c.closePath();
    c.fillStyle = P.jaw;
    c.fill();
    // soft shade on the outer side
    c.save();
    c.clip();
    c.fillStyle = P.jawD;
    c.beginPath();
    c.ellipse(R * 0.8, sy * R * 0.55, R * 0.95, R * 0.32, 0, 0, T2);
    c.fill();
    c.fillStyle = P.lip;
    c.fillRect(0, up ? -R * 0.1 : 0, R * 1.7, R * 0.1);
    c.restore();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.4, R * 0.09);
    c.beginPath();
    c.ellipse(R * 0.8, 0, R * 0.85, R * 0.62, 0, up ? Math.PI : 0, up ? T2 : Math.PI);
    c.closePath();
    c.stroke();
    if (up) {
      // spots and the two eyes on top
      c.fillStyle = P.spot;
      for (const [x, y, r] of [
        [0.55, -0.32, 0.09],
        [1.05, -0.4, 0.07],
        [1.3, -0.22, 0.06],
      ]) {
        c.beginPath();
        c.arc(R * x, R * y, R * r, 0, T2);
        c.fill();
      }
      eye(c, R * 0.62, -R * 0.66, R * 0.2, 0.6, 0.3);
      eye(c, R * 1.0, -R * 0.62, R * 0.18, 0.6, 0.3);
      c.strokeStyle = INK;
      c.lineWidth = Math.max(1.2, R * 0.08);
      c.beginPath();
      c.moveTo(R * 0.42, -R * 0.92);
      c.lineTo(R * 0.78, -R * 0.84);
      c.moveTo(R * 0.86, -R * 0.84);
      c.lineTo(R * 1.18, -R * 0.86);
      c.stroke();
    }
    c.restore();
  }
  function leaf(c, x, y, L, ang, P) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(L * 0.5, -L * 0.42, L, 0);
    c.quadraticCurveTo(L * 0.5, L * 0.32, 0, 0);
    c.fillStyle = P.leaf;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 2.2;
    c.stroke();
    c.strokeStyle = P.leafD;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(L * 0.12, 0);
    c.quadraticCurveTo(L * 0.5, -L * 0.06, L * 0.85, 0);
    c.stroke();
    c.restore();
  }
  // parts of the plant (also used one by one by the game zone, from cached sprites)
  function plantBase(c, P, t) {
    c.fillStyle = P.dkMound;
    c.beginPath();
    c.ellipse(0, 0, 26, 7, 0, 0, T2);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.stroke();
    leaf(c, -2, -10, 34, -2.6 + Math.sin(t * 2.6) * 0.08, P);
    leaf(c, 2, -18, 30, -0.45 - Math.sin(t * 2.3) * 0.08, P);
    leaf(c, -4, -40, 22, -2.9, P);
  }
  function plantStem(c, P, sway, hx, hy) {
    c.lineCap = 'round';
    stemPath(c, sway, hx, hy);
    c.strokeStyle = INK;
    c.lineWidth = 12;
    c.stroke();
    c.strokeStyle = P.stem;
    c.lineWidth = 7.5;
    c.stroke();
    c.save();
    c.translate(2, 0);
    stemPath(c, sway, hx, hy);
    c.strokeStyle = P.stemD;
    c.lineWidth = 2.5;
    c.stroke();
    c.restore();
  }
  function stemPath(c, sway, hx, hy) {
    c.beginPath();
    c.moveTo(0, -2);
    c.bezierCurveTo(-14, -34, 18 + sway * 0.4, -58, hx - 20, hy + 8);
  }
  function plantHead(c, P, open) {
    const R = 28,
      a = 0.12 + 0.72 * open;
    c.fillStyle = P.in;
    c.beginPath();
    c.ellipse(R * 0.7, 0, R * 0.7, R * 0.62 * Math.min(1, a * 1.4), 0, 0, T2);
    c.fill();
    jaw(c, R, a, false, P);
    jaw(c, R, a, true, P);
  }
  const GEO = [0, 0, 0]; // (reused: no garbage per frame)
  const plantGeo = (open, t) => {
    const sway = Math.sin(t * 2.2) * 4 + open * 10;
    GEO[0] = sway;
    GEO[1] = 10 + sway;
    GEO[2] = -96 + open * 6;
    return GEO;
  };
  function drawPlant(c, s, open, t, dk, face, grow) {
    const P = dk ? PL.d : PL.o,
      g = grow == null ? 1 : grow,
      G3 = plantGeo(open, t),
      sway = G3[0],
      hx = G3[1],
      hy = G3[2];
    c.save();
    c.scale(s * face, s * g);
    plantBase(c, P, t);
    plantStem(c, P, sway, hx, hy);
    c.translate(hx - 22, hy);
    plantHead(c, P, open);
    c.restore();
  }
  const PLB = [],
    PLH = [];
  // the game zone: mound + leaves and the head come from sprites (9 mouth openings), only the stem is stroked live
  function drawPlantFast(c, s, open, t, dk, face, grow) {
    const P = dk ? PL.d : PL.o,
      g = grow == null ? 1 : grow,
      q = Math.round(open * 8) / 8,
      G3 = plantGeo(q, t),
      sway = G3[0],
      hx = G3[1],
      hy = G3[2],
      di = dk ? 1 : 0,
      qi = Math.round(open * 8),
      base =
        PLB[di] || (PLB[di] = spr('plB' + di, 100, x => (x.translate(0, 25), plantBase(x, P, 0)))),
      head =
        PLH[di * 9 + qi] || (PLH[di * 9 + qi] = spr('plH' + di + q, 140, x => plantHead(x, P, q)));
    c.save();
    c.scale(s * face, s * g);
    c.drawImage(base, -50, -75, 100, 100);
    plantStem(c, P, sway, hx, hy);
    c.drawImage(head, hx - 22 - 70, hy - 70, 140, 140);
    c.restore();
  }

  // ---- the electric eel (a ball body: drawn once into the ball sprite cache, head at +x)
  function drawEel(c, r, dk) {
    const body = dk ? '#b8ff3c' : '#ffd93a',
      shade = dk ? '#6aa81a' : '#e8a51c',
      belly = dk ? '#e8ffb8' : '#fff3b0',
      bolt = dk ? '#c27bff' : '#3a7bff';
    const N = 14,
      x0 = -2.2 * r,
      x1 = 1.3 * r,
      yAt = x => Math.sin((x / r) * 1.9) * 0.28 * r;
    const spine = () => {
      c.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = x0 + ((x1 - x0) * i) / N;
        i ? c.lineTo(x, yAt(x)) : c.moveTo(x, yAt(x));
      }
    };
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // fin along the back
    c.beginPath();
    for (let i = 0; i <= N; i++) {
      const x = x0 + 0.3 * r + ((x1 - x0 - 0.6 * r) * i) / N;
      c.lineTo(x, yAt(x) - 0.5 * r - 0.08 * r * Math.sin(i * 1.7));
    }
    for (let i = N; i >= 0; i--) {
      const x = x0 + 0.3 * r + ((x1 - x0 - 0.6 * r) * i) / N;
      c.lineTo(x, yAt(x));
    }
    c.fillStyle = shade;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.2, r * 0.08);
    c.stroke();
    // body: ink, then colour, then a shade and a belly line
    spine();
    c.strokeStyle = INK;
    c.lineWidth = r * 1.1;
    c.stroke();
    spine();
    c.strokeStyle = body;
    c.lineWidth = r * 0.84;
    c.stroke();
    c.save();
    c.translate(0, r * 0.17);
    spine();
    c.strokeStyle = shade;
    c.lineWidth = r * 0.22;
    c.stroke();
    c.restore();
    c.save();
    c.translate(0, -r * 0.16);
    spine();
    c.strokeStyle = belly;
    c.lineWidth = r * 0.1;
    c.stroke();
    c.restore();
    // three little lightning marks
    c.strokeStyle = bolt;
    c.lineWidth = Math.max(1.2, r * 0.11);
    for (const bx of [-1.55, -0.75, 0.05]) {
      const x = bx * r,
        y = yAt(x);
      c.beginPath();
      c.moveTo(x - r * 0.08, y - r * 0.26);
      c.lineTo(x + r * 0.1, y - r * 0.02);
      c.lineTo(x - r * 0.1, y + r * 0.02);
      c.lineTo(x + r * 0.08, y + r * 0.26);
      c.stroke();
    }
    // head
    const hx = x1 + 0.1 * r,
      hy = yAt(x1);
    c.beginPath();
    c.ellipse(hx, hy, r * 0.62, r * 0.5, 0, 0, T2);
    c.fillStyle = body;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1.3, r * 0.1);
    c.stroke();
    c.fillStyle = 'rgba(255,140,170,.55)';
    c.beginPath();
    c.ellipse(hx + r * 0.1, hy + r * 0.2, r * 0.14, r * 0.08, 0, 0, T2);
    c.fill();
    eye(c, hx + r * 0.18, hy - r * 0.12, r * 0.2, 0.7, 0);
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, r * 0.07);
    c.beginPath();
    c.arc(hx + r * 0.32, hy + r * 0.12, r * 0.18, 0.2, 1.4);
    c.stroke();
    // a spark on the head
    c.fillStyle = '#fff59a';
    c.beginPath();
    starPath(c, hx - r * 0.25, hy - r * 0.55, r * 0.22, 0.3);
    c.fill();
    c.restore();
  }

  // ---- a firework rocket, pointing up, ~ 26 px long at s = 1
  function drawRocket(c, s, col) {
    c.save();
    c.scale(s, s);
    c.lineJoin = 'round';
    // fins
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-5, 6);
    c.lineTo(-10, 13);
    c.lineTo(-5, 12);
    c.moveTo(5, 6);
    c.lineTo(10, 13);
    c.lineTo(5, 12);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.8;
    c.stroke();
    // body with white stripes
    c.beginPath();
    c.rect(-5, -7, 10, 19);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = '#fff6dc';
    c.fillRect(-5, -2, 10, 3.5);
    c.fillRect(-5, 5, 10, 3);
    c.fillStyle = 'rgba(0,0,0,.18)';
    c.fillRect(1.5, -7, 3.5, 19);
    c.strokeStyle = INK;
    c.strokeRect(-5, -7, 10, 19);
    // nose cone
    c.beginPath();
    c.moveTo(-6, -7);
    c.quadraticCurveTo(0, -20, 6, -7);
    c.closePath();
    c.fillStyle = '#ffd84d';
    c.fill();
    c.stroke();
    c.restore();
  }
  // a popcorn kernel, ~ 14 px at s = 1
  // a popcorn kernel (~16 px at s = 1): cream puffs with a dark outline, a butter-yellow shade, the brown hull peeking out
  const KPUFF = [-3.6, -0.6, 4.4, 3.4, -1.6, 4.6, 0.2, 3.6, 4.3, -0.6, -4.8, 3.8, 4.6, 2.6, 3.0];
  function kernelPath(c, grow) {
    c.beginPath();
    for (let i = 0; i < KPUFF.length; i += 3) {
      const x = KPUFF[i],
        y = KPUFF[i + 1],
        r = KPUFF[i + 2] + grow;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, T2);
    }
  }
  function drawKernel(c, s) {
    c.save();
    c.scale(s, s);
    // outline = the same puffs, a bit bigger, in ink (only the outer edge stays visible)
    kernelPath(c, 1.3);
    c.fillStyle = INK;
    c.fill();
    kernelPath(c, 0);
    c.fillStyle = '#fff3c4';
    c.fill();
    // butter shade on the lower right
    c.save();
    c.clip();
    c.fillStyle = '#ffd76a';
    c.beginPath();
    c.arc(3.5, 5, 6.5, 0, T2);
    c.fill();
    c.fillStyle = '#fffdf2';
    c.beginPath();
    c.arc(-4.5, -2.2, 1.6, 0, T2);
    c.arc(-1.8, -6, 1.2, 0, T2);
    c.fill();
    c.restore();
    // the brown hull
    c.beginPath();
    c.ellipse(1.2, 1.6, 2.4, 1.7, 0.5, 0, T2);
    c.fillStyle = '#c8742a';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 0.9;
    c.stroke();
    c.fillStyle = '#ffb43a';
    c.beginPath();
    c.ellipse(0.7, 1.2, 1.1, 0.7, 0.5, 0, T2);
    c.fill();
    c.restore();
  }
  // a little bat (for the net icon)
  function drawBat(c, s) {
    c.save();
    c.scale(s, s);
    c.beginPath();
    c.moveTo(-6, -2);
    c.quadraticCurveTo(-16, -14, -24, -6);
    c.quadraticCurveTo(-20, -2, -21, 4);
    c.quadraticCurveTo(-15, 0, -12, 5);
    c.quadraticCurveTo(-9, 1, -6, 4);
    c.moveTo(6, -2);
    c.quadraticCurveTo(16, -14, 24, -6);
    c.quadraticCurveTo(20, -2, 21, 4);
    c.quadraticCurveTo(15, 0, 12, 5);
    c.quadraticCurveTo(9, 1, 6, 4);
    c.fillStyle = '#7a4dc8';
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 8, 9, 0, 0, T2);
    c.fillStyle = '#9a6ae0';
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-6, -6);
    c.lineTo(-5, -13);
    c.lineTo(-2, -8);
    c.moveTo(6, -6);
    c.lineTo(5, -13);
    c.lineTo(2, -8);
    c.fill();
    c.stroke();
    eye(c, -3, -1, 2.6, 0.2, 0.5);
    eye(c, 3, -1, 2.6, -0.2, 0.5);
    c.restore();
  }
  // the net mesh over an ellipse (rx, ry), centred at 0,0
  function drawNet(c, rx, ry, t) {
    c.save();
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, T2);
    c.save();
    c.clip();
    c.strokeStyle = INK;
    c.lineWidth = 4;
    const step = Math.max(10, Math.min(rx, ry) * 0.42),
      wob = Math.sin(t * 9) * 1.5;
    c.beginPath();
    for (let x = -rx - ry; x < rx + ry; x += step) {
      c.moveTo(x, -ry - 4);
      c.lineTo(x + ry * 1.1 + wob, ry + 4);
      c.moveTo(x + ry * 1.1, -ry - 4);
      c.lineTo(x - wob, ry + 4);
    }
    c.stroke();
    c.strokeStyle = '#efe2bf';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, T2);
    c.strokeStyle = INK;
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = '#c99a5a';
    c.lineWidth = 3.4;
    c.stroke();
    // lead weights at the bottom
    for (const a of [0.55, 1.57, 2.6]) {
      const x = Math.cos(a) * rx,
        y = Math.sin(a) * ry;
      c.beginPath();
      c.arc(x, y, 4.2, 0, T2);
      c.fillStyle = '#8a8f9c';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
    }
    c.restore();
  }

  // ---- grimoire / medal pictures (each drawn once into a canvas, then kept)
  const PIC = {
    chomp: c => {
      c.translate(0, 40);
      drawPlant(c, 0.62, 0.85, 0.6, false, 1);
      c.strokeStyle = '#fff';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      for (const [x, y, a] of [
        [34, -70, -0.5],
        [38, -52, 0],
        [34, -34, 0.5],
      ]) {
        c.moveTo(x, y);
        c.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
      }
      c.stroke();
    },
    eel: c => {
      c.rotate(-0.45);
      drawEel(c, 17, false);
      c.rotate(0.45);
      c.strokeStyle = '#fff59a';
      c.lineWidth = 3;
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(18, -36);
      c.lineTo(28, -26);
      c.lineTo(21, -22);
      c.lineTo(33, -10);
      c.moveTo(-36, 18);
      c.lineTo(-26, 26);
      c.lineTo(-32, 30);
      c.lineTo(-22, 38);
      c.stroke();
    },
    fwork: c => {
      const cols = ['#ff6fae', '#fff07a', '#62f0dd', '#c39bff', '#ff8a3d'];
      c.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * T2,
          x = 12 + Math.cos(a) * 26,
          y = -14 + Math.sin(a) * 26;
        c.beginPath();
        starPath(c, x, y, 7, a);
        c.fillStyle = cols[i % 5];
        c.fill();
        c.strokeStyle = INK;
        c.stroke();
      }
      c.fillStyle = '#fff8e0';
      c.beginPath();
      starPath(c, 12, -14, 11, 0);
      c.fill();
      c.strokeStyle = INK;
      c.stroke();
      // the rising trail and a second rocket
      c.strokeStyle = 'rgba(255,220,140,.9)';
      c.lineWidth = 3;
      c.setLineDash([4, 5]);
      c.beginPath();
      c.moveTo(-30, 44);
      c.quadraticCurveTo(-26, 20, -18, 8);
      c.stroke();
      c.setLineDash([]);
      c.save();
      c.translate(-16, 4);
      c.rotate(0.3);
      drawRocket(c, 1.25, '#ff5a6e');
      c.restore();
    },
    vacuum: c => {
      c.lineCap = 'round';
      for (let arm = 0; arm < 3; arm++) {
        c.beginPath();
        for (let i = 0; i <= 16; i++) {
          const u = i / 16,
            a = arm * (T2 / 3) + u * 3.6,
            rr = 44 * (1 - u) + 6;
          i
            ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8)
            : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8);
        }
        c.strokeStyle = '#e6dcff';
        c.lineWidth = 5;
        c.stroke();
      }
      c.beginPath();
      c.ellipse(0, 0, 13, 10, 0, 0, T2);
      c.fillStyle = '#3a1a6a';
      c.fill();
      c.strokeStyle = '#c39bff';
      c.lineWidth = 5;
      c.stroke();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, 16, 13, 0, 0, T2);
      c.stroke();
      for (const [x, y, s, a] of [
        [-28, -24, 11, -0.4],
        [30, 16, 8, 0.7],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.beginPath();
        ghostPath(c, 0, 0, s);
        c.fillStyle = '#dfe7ff';
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = INK;
        c.beginPath();
        c.arc(-s * 0.35, -s * 0.15, s * 0.16, 0, T2);
        c.arc(s * 0.35, -s * 0.15, s * 0.16, 0, T2);
        c.fill();
        c.beginPath();
        c.ellipse(0, s * 0.3, s * 0.18, s * 0.24, 0, 0, T2);
        c.fill();
        c.restore();
      }
    },
    popcorn: c => {
      // the striped cup
      c.save();
      c.translate(0, 8);
      c.beginPath();
      c.moveTo(-24, -14);
      c.lineTo(24, -14);
      c.lineTo(17, 34);
      c.lineTo(-17, 34);
      c.closePath();
      c.fillStyle = '#fff6dc';
      c.fill();
      c.save();
      c.clip();
      c.fillStyle = '#ff5a6e';
      for (let i = -3; i <= 3; i += 2) {
        c.beginPath();
        c.moveTo(i * 7 - 3.5, -14);
        c.lineTo(i * 7 + 3.5, -14);
        c.lineTo(i * 5 + 2.5, 34);
        c.lineTo(i * 5 - 2.5, 34);
        c.fill();
      }
      c.fillStyle = 'rgba(0,0,0,.14)';
      c.fillRect(8, -14, 20, 50);
      c.restore();
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-24, -14);
      c.lineTo(24, -14);
      c.lineTo(17, 34);
      c.lineTo(-17, 34);
      c.closePath();
      c.stroke();
      c.restore();
      for (const [x, y, s] of [
        [-14, -10, 1.15],
        [0, -14, 1.25],
        [14, -9, 1.15],
        [-6, -24, 1.1],
        [9, -26, 1.05],
        [-26, -36, 0.9],
        [27, -40, 0.85],
      ])
        c.save(), c.translate(x, y), drawKernel(c, s), c.restore();
      // a little flame
      c.beginPath();
      c.moveTo(-34, 22);
      c.bezierCurveTo(-44, 10, -36, 0, -32, -6);
      c.bezierCurveTo(-30, 4, -22, 8, -26, 22);
      c.closePath();
      c.fillStyle = '#ff8a3d';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = '#ffe9a0';
      c.beginPath();
      c.ellipse(-30, 15, 3, 5, 0, 0, T2);
      c.fill();
    },
    net: c => {
      c.save();
      c.translate(-2, 4);
      drawNet(c, 36, 30, 0);
      drawBat(c, 1.2);
      // a few strands over the bat: it is caught
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-30, -14);
      c.lineTo(10, 28);
      c.moveTo(-6, -28);
      c.lineTo(30, 12);
      c.stroke();
      c.strokeStyle = '#efe2bf';
      c.lineWidth = 1.6;
      c.stroke();
      c.restore();
      // the arrow that carried it
      c.save();
      c.translate(30, -30);
      c.rotate(2.35);
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(22, 0);
      c.stroke();
      c.strokeStyle = '#6fd0ff';
      c.lineWidth = 2.6;
      c.stroke();
      c.beginPath();
      c.moveTo(-8, 0);
      c.lineTo(2, -6);
      c.lineTo(2, 6);
      c.closePath();
      c.fillStyle = '#6fd0ff';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
    },
  };
  const PICS = new Map();
  // the picture on its dark disc (like the drawings of the book), 120 units across, px pixels
  function pic(id, px) {
    const key = id + '|' + px;
    let cv = PICS.get(key);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = px;
    const c = cv.getContext('2d');
    c.scale(px / 120, px / 120);
    c.translate(60, 60);
    c.fillStyle = '#2a1f4a';
    c.beginPath();
    c.arc(0, 0, 57, 0, T2);
    c.fill();
    c.fillStyle = '#3a2d66';
    c.beginPath();
    c.arc(-6, -8, 46, 0, T2);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(0, 0, 55, 0, T2);
    c.clip();
    try {
      (PIC[id] || SYNMED.paint(id))(c); // (the older synergies: synergies: medallions)
    } catch (e) {}
    c.restore();
    c.strokeStyle = INK;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 57, 0, T2);
    c.stroke();
    PICS.set(key, cv);
    return cv;
  }

  /* ======================= 4. in-game zones ======================= */
  const ZUP = {},
    VG = {};
  // ZUP[type](z, dt) is the step of a zone of the synergies (upZone, projectiles.js). chomp, fwr, fwb and pcorn are in
  // FRONTZ (render.js); the vacuum is drawn behind the monsters: you see them being shaken in it
  const SPR = new Map();
  function spr(key, L, draw) {
    let cv = SPR.get(key);
    if (cv) return cv;
    const sc = 2;
    cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(L * sc);
    const c = cv.getContext('2d');
    c.scale(sc, sc);
    c.translate(L / 2, L / 2);
    draw(c);
    cv.L = L;
    SPR.set(key, cv);
    return cv;
  }

  // ---- Plante carnivore
  ZUP.chomp = (z, dt) => {
    const B = BAL.chomp;
    z.cd -= dt;
    if (z.snap > 0) z.snap = Math.max(0, z.snap - dt); // (the bite timer lives here, in game time: same speed at 60 or 120 Hz)
    z.open += ((z.cd > B.cd - 0.18 ? 0 : z.cd < 0.35 ? 1 : 0.35) - z.open) * Math.min(1, dt * 14);
    if (z.ml - z.l < 0.4) return; // growing
    if (z.cd > 0) return;
    let best = null,
      bd = 1e9;
    for (const e of G.enemies) {
      if (!isFoe(e, z.own) || isEth(e)) continue; // (spectres float through it, like through the balls)
      const dx = Math.abs(e.x - z.x) - e.w / 2;
      if (dx > B.reach || e.y < GROUND - 150) continue;
      if (dx < bd) {
        bd = dx;
        best = e;
      }
    }
    if (!best) return;
    const mage = best.kind === 'mage';
    z.face = best.x >= z.x ? 1 : -1;
    z.cd = B.cd;
    z.open = 1;
    z.snap = 0.22;
    dmgEnemy(best, mage ? B.dmgMage : heavy(best) ? B.dmgHeavy : B.dmg, best.x);
    if (!mage && !heavy(best)) {
      best.stun = Math.max(best.stun || 0, 0.35);
      best.vx += z.face * 160;
    }
    sfx1('chomp');
    G.shake = Math.max(G.shake, 3);
    const hx = z.x + z.face * 40,
      hy = GROUND - 92;
    for (let i = 0; i < 6; i++)
      part(
        'chunk',
        hx,
        hy,
        rnd(-140, 140),
        rnd(-260, -60),
        0.6,
        0,
        z.dk ? '#c39bff' : i % 2 ? '#ffe08a' : '#7cf27c',
        {
          g: 1200,
          w: 5,
          h: 4,
          vr: rnd(-8, 8),
        }
      );
    txt(hx, hy - 50, 'CROC !', z.dk ? '#d9a6ff' : '#9dff8a', 26);
  };
  ZONE_ART.chomp = (z, t) => {
    const age = z.ml - z.l,
      grow = Math.min(1, age / 0.4),
      g = grow < 1 ? grow * (1.15 - 0.15 * grow) : 1;
    // the bite: the mouth snaps shut 0.2 s after opening wide
    const open = z.snap > 0 ? z.snap / 0.22 : z.open * 0.9;
    drawPlantFast(ctx, 1.4, open, t + z.ph, z.dk, z.face, g);
  };

  // ---- Feu d'artifice: rockets (fwr) and bursts (fwb)
  const FWCOL = ['#ff6fae', '#fff07a', '#62f0dd', '#c39bff', '#ff8a3d'],
    ROCK = [];
  ZUP.fwr = (z, dt) => {
    z.fuse -= dt;
    let e = z.tgt;
    if (e && (e.dead || e.ko || !isFoe(e, z.own))) e = z.tgt = null;
    if (e && z.fuse < z.f0 - 0.15) {
      const dx = e.x - z.x,
        dy = e.y - e.h / 2 - z.y,
        d = Math.hypot(dx, dy) || 1,
        sp = 820,
        k = Math.min(1, dt * 7);
      z.vx += ((dx / d) * sp - z.vx) * k;
      z.vy += ((dy / d) * sp - z.vy) * k;
      if (d < e.rad + 26) z.fuse = 0;
    } else z.vy += 300 * dt;
    z.x += z.vx * dt;
    z.y += z.vy * dt;
    if (Math.random() < 0.8)
      part('spark', z.x, z.y, rnd(-40, 40), rnd(20, 80), 0.4, rnd(2, 4), '#ffd36b', { drag: 2 });
    if (z.fuse <= 0 || z.y < 40 || z.x < 10 || z.x > W - 10) {
      z.l = 0;
      fwBurst(z.x, Math.max(z.y, 60), z.col, z.own, z.flash);
    }
  };
  function fwBurst(x, y, col, own, flash) {
    const B = BAL.fwork;
    for (const e of G.enemies) {
      if (!isFoe(e, own)) continue;
      if (Math.hypot(e.x - x, e.y - e.h / 2 - y) > B.R + e.rad * 0.6) continue;
      dmgEnemy(e, isBoss(e) || e.kind === 'mage' ? B.dmgBoss : B.dmg, e.x);
      if (!isBoss(e)) e.stun = Math.max(e.stun || 0, e.kind === 'mage' ? 0.2 : 0.45);
    }
    G.zones.push({ t: 'fwb', x, y, l: 0.8, ml: 0.8, col, own, rot: rnd(0, 1) });
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * T2,
        v = rnd(140, 320);
      part('star', x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.6, 1.1), rnd(4, 7), FWCOL[i % 5], {
        g: 160,
        drag: 1.4,
      });
    }
    if (flash) G.flash = Math.max(G.flash, 0.06); // (one flash per bomb, not per rocket)
    sfx1('fwburst');
  }
  ZONE_ART.fwr = z => {
    const c = ctx,
      s = ROCK[z.ci] || (ROCK[z.ci] = spr('rocket' + z.col, 56, x => drawRocket(x, 1.4, z.col)));
    c.rotate(Math.atan2(z.vy, z.vx) + Math.PI / 2);
    c.globalAlpha = 1;
    c.drawImage(s, -28, -28, 56, 56);
  };
  ZONE_ART.fwb = (z, t) => {
    const c = ctx,
      k = 1 - z.l / z.ml,
      e = 1 - (1 - k) * (1 - k) * (1 - k),
      R = 18 + 92 * e;
    c.globalAlpha = Math.max(0, 1 - k * k);
    // a soft flash at the start
    if (k < 0.3) {
      c.fillStyle = 'rgba(255,248,224,' + (0.6 * (1 - k / 0.3)).toFixed(3) + ')';
      c.beginPath();
      c.arc(0, 0, 30 + 60 * k, 0, T2);
      c.fill();
    }
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = z.rot * T2 + (i / 10) * T2;
      starPath(c, Math.cos(a) * R, Math.sin(a) * R + 30 * k * k, 13 * (1 - 0.4 * k), a + t * 3);
    }
    c.fillStyle = z.col;
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 1.6;
    c.stroke();
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = z.rot * T2 + ((i + 0.5) / 10) * T2,
        r2 = R * 0.62;
      c.moveTo(Math.cos(a) * r2 + 3, Math.sin(a) * r2);
      c.arc(Math.cos(a) * r2, Math.sin(a) * r2, 4, 0, T2);
    }
    c.fillStyle = '#fff8e0';
    c.fill();
  };

  // ---- Aspirateur à fantômes
  ZUP.vac = (z, dt) => {
    SYN3.vacPre(); // (the resistance rule: a monster that broke free is pulled at 25 %)
    const B = BAL.vacuum;
    z.tick -= dt;
    const hit = z.tick <= 0;
    if (hit) z.tick = B.tick;
    for (const e of G.enemies) {
      if (!isFoe(e, z.own)) continue;
      const dx = z.x - e.x,
        dy = z.y - (e.y - e.h / 2),
        d = Math.hypot(dx, dy);
      if (d > z.r + e.rad) continue;
      const mage = e.kind === 'mage',
        fly = isFly(e),
        eth = isEth(e);
      if (!mage && !heavy(e)) {
        const pw = (eth || fly ? 380 : 150) * dt * Math.min(1, d / 30);
        e.x += pullStep(e, (dx / (d + 1)) * pw);
        if (fly) {
          e.y += (dy / (d + 1)) * pw;
          if (e.cruise != null) e.cruise += (z.y + e.h / 2 - e.cruise) * Math.min(1, dt * 2);
        }
      }
      if (hit && d < B.core + e.rad) {
        dmgEnemy(e, eth ? B.dmgEth : B.dmg, e.x, true);
        if (!mage && !heavy(e) && (eth || fly)) e.x += rnd(-6, 6);
        if (eth || fly) e.flash = Math.max(e.flash || 0, 0.08);
      }
    }
    if (Math.random() < 0.5) {
      const a = Math.random() * T2,
        rr = z.r * 0.75;
      part(
        'spark',
        z.x + Math.cos(a) * rr,
        z.y + Math.sin(a) * rr * 0.8,
        -Math.cos(a) * 260,
        -Math.sin(a) * 210,
        0.5,
        3,
        '#e6dcff'
      );
    }
    if (z.l <= dt * 1.5 && !z.done) {
      z.done = 1;
      burst(z.x, z.y, '#e6dcff', 16, 260, 'star', 5);
      sfx('pop');
    }
    SYN3.vacPost(z, dt);
  };
  ZONE_ART.vac = (z, t) => {
    const c = ctx,
      age = z.ml - z.l,
      k = Math.min(1, age / 0.25),
      R = 120 * (0.6 + 0.4 * k),
      rot = -t * 5;
    const glow =
      VG.c ||
      (VG.c = spr('vacglow', 260, x => {
        const g = x.createRadialGradient(0, 0, 10, 0, 0, 128);
        g.addColorStop(0, 'rgba(195,155,255,.5)');
        g.addColorStop(1, 'rgba(195,155,255,0)');
        x.fillStyle = g;
        x.fillRect(-130, -130, 260, 260);
      }));
    c.drawImage(glow, -R * 1.1, -R * 1.1, R * 2.2, R * 2.2);
    c.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      c.beginPath();
      for (let arm = 0; arm < 3; arm++)
        for (let i = 0; i <= 14; i++) {
          const u = i / 14,
            a = rot + arm * (T2 / 3) + u * 3.4,
            rr = R * (1 - u) + 10;
          i
            ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.75)
            : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.75);
        }
      c.strokeStyle = pass ? 'rgba(240,234,255,.85)' : 'rgba(29,21,48,.35)';
      c.lineWidth = pass ? 7 : 11;
      c.stroke();
    }
    // three little ghosts spiralling in
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.7 + i / 3) % 1,
        a = rot * 0.6 + i * 2.1 + u * 4,
        rr = R * (1 - u),
        s = 11 * (1 - u * 0.7);
      c.save();
      c.translate(Math.cos(a) * rr, Math.sin(a) * rr * 0.75);
      c.rotate(a + 1.6);
      c.globalAlpha *= 1 - u * 0.6;
      c.beginPath();
      ghostPath(c, 0, 0, s);
      c.fillStyle = '#eef2ff';
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(-s * 0.35, -s * 0.15, s * 0.17, 0, T2);
      c.arc(s * 0.35, -s * 0.15, s * 0.17, 0, T2);
      c.fill();
      c.beginPath();
      c.ellipse(0, s * 0.32, s * 0.18, s * 0.25, 0, 0, T2);
      c.fill();
      c.restore();
    }
    // the mouth of the vacuum
    const m = 1 + 0.08 * Math.sin(t * 20);
    c.beginPath();
    c.ellipse(0, 0, 20 * m, 15 * m, 0, 0, T2);
    c.fillStyle = '#2a0f52';
    c.fill();
    c.strokeStyle = '#c39bff';
    c.lineWidth = 6;
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 24 * m, 19 * m, 0, 0, T2);
    c.strokeStyle = INK;
    c.lineWidth = 2.5;
    c.stroke();
  };

  // ---- Pop-corn: one tiny zone per pop (5 kernels flying, drawn from one cached sprite)
  ZONE_ART.pcorn = z => {
    const c = ctx,
      k = z.ml - z.l,
      s = VG.k || (VG.k = spr('kernel', 44, x => drawKernel(x, 2.2))),
      gy = GROUND - z.y - 9; // (local ground line, under the kernel's centre)
    if (k < 0.12) {
      // the « pop »: a buttery star
      c.fillStyle = '#ffe07a';
      c.beginPath();
      starPath(c, 0, 0, 16 + 70 * k, z.seed);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const a = z.seed + i * 1.257,
        vx = Math.cos(a) * (80 + 28 * i),
        vy = -230 - 45 * ((i * 7) % 3),
        g = 900;
      let x = vx * k,
        y = vy * k + 0.5 * g * k * k,
        sx = 1,
        sy = 1,
        rot = a + k * 5;
      // pops out with a little squash, then lands on the ground with one small bounce
      if (k < 0.1) {
        const q = k / 0.1;
        sx = 0.6 + 0.4 * q + 0.25 * Math.sin(q * Math.PI);
        sy = 0.6 + 0.4 * q - 0.15 * Math.sin(q * Math.PI);
      }
      if (y > gy && vy * vy + 2 * g * gy >= 0) {
        const tl = (-vy + Math.sqrt(vy * vy + 2 * g * gy)) / g, // when it reached the ground
          dt2 = k - tl,
          by = -110 * dt2 + 0.5 * g * dt2 * dt2; // the bounce (up 110 px/s)
        x = vx * tl + vx * 0.3 * dt2;
        y = gy + Math.min(0, by);
        rot = a + tl * 5;
        if (dt2 < 0.06) {
          sx = 1.3;
          sy = 0.7;
        }
      }
      const sc = 0.95 + 0.12 * (i % 3);
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(sx * sc, sy * sc);
      c.drawImage(s, -22, -22, 44, 44);
      c.restore();
    }
  };

  /* ======================= 5. spell hooks (called by name from the game code) ======================= */
  // the eel body: makeProj (projectiles.js) sets p.fish = EEL for a fish ball with this synergy
  const EEL = { n: 'Anguille électrique', b: '#ffd93a', f: '#e8a51c', eel: 1 };
  // upProj (projectiles.js), once the ball has moved: the eel zaps the nearest monster every 0.35 s
  function eelZap(p, dt) {
    if (p.dead || p.latch) return;
    p.eelT -= dt;
    if (p.eelT > 0) return;
    p.eelT = BAL.eel.every;
    const B = BAL.eel;
    let best = null,
      bd = B.range * B.range;
    for (const e of G.enemies) {
      if (!isFoe(e, p.owner) || !boltReady(e)) continue;
      const d = (e.x - p.x) ** 2 + (e.y - e.h / 2 - p.y) ** 2;
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
    if (!best) return;
    boltMark(best);
    G.bolts.push({ pts: jag(p.x, p.y, best.x, best.y - best.h / 2), l: 0.22, dk: p.spec.dark });
    dmgEnemy(best, B.dmg, best.x);
    if (!isBoss(best)) best.stun = Math.max(best.stun || 0, 0.25);
    sfx1('eelzap');
  }

  // hitEnemy (projectiles.js), after the hit has landed (a wizard's shield, a blocking shield and the egg pieces' half
  // chance are already handled there): the net catches the monster
  function netHit(e, p) {
    if (e.dead || e.ko) return;
    // the resistance rule (ccLock, enemies.js): a monster in the net is not netted again (a new hit no longer refreshes
    // it: a flyer could be pinned down for ever), one netted not long ago resists, a repeated net is shorter
    if (e.kind !== 'mage' && !heavy(e)) {
      if (e.netT > 0) return;
      if (e.ccImm > 0 || ccLocked(e, 'netT') || ccLocked(e, 'stun')) return ccResist(e);
    }
    const B = BAL.net;
    if (e.kind === 'mage') {
      // a wizard (2-player duel) is only held a moment, and not again for 2.5 s: no stun-lock
      if (e.netCd > G.time) return;
      e.netCd = G.time + B.mageCd;
      e.stun = Math.max(e.stun || 0, B.mage);
      sfx1('net');
      return;
    }
    if (heavy(e) || e.ccImm > 0) return;
    const fly = isFly(e),
      d = fly ? B.fly : B.ground;
    if (!(e.netT > 0)) {
      e.netX = e.x;
      e.netY = e.y;
    }
    e.netT = Math.max(e.netT || 0, d);
    e.netFly = fly;
    e.stun = Math.max(e.stun || 0, d);
    sfx1('net');
    txt(e.x, (fly ? GROUND : e.y) - e.h - 30, fly ? 'Attrapé !' : 'Pris au filet !', '#efe2bf', 24);
  }
  // upEnemy (enemies.js), after the monster's own step: a netted monster is held (a flyer falls to the ground and stays
  // there: its position is held absolutely, the flying AI is overruled)
  function netHold(e, dt) {
    e.netT -= dt;
    if (e.ccImm > 0 || e.dead) e.netT = 0;
    if (e.netFly) {
      e.netY += (GROUND - e.netY) * Math.min(1, dt * 6);
      e.y = e.netY;
      e.x = e.netX;
      e.vx = 0;
    }
  }
  // drawEnemy (render.js): the net over a caught monster
  function netDraw(e) {
    ctx.save();
    ctx.translate(e.x, e.y - e.h / 2);
    ctx.globalAlpha = Math.min(1, e.netT * 3);
    drawNet(ctx, Math.max(34, e.w * 0.66 + 6), Math.max(30, e.h * 0.6 + 6), G.time);
    ctx.restore();
  }

  // end0 (projectiles.js), once the ball's own ending is done; z0 = the number of zones before it
  function synEnd(p, x, y, z0) {
    const k = p.spec,
      S = k.syn,
      own = p.owner;
    if (S.has('chomp') && prim(p) && ready(own, 'chomp', 0.3)) {
      let mine = 0,
        old = null;
      for (const z of G.zones)
        if (z.t === 'chomp' && z.own === own && z.l > 0.3) {
          mine++;
          if (!old || z.l < old.l) old = z;
        }
      if (mine >= BAL.chomp.max && old) old.l = 0.3;
      const f = nearestEnemy(x, GROUND - 40, 2000, own);
      G.zones.push({
        t: 'chomp',
        x: clamp(x, 40, W - 40),
        y: GROUND,
        l: BAL.chomp.life,
        ml: BAL.chomp.life,
        own,
        dk: k.dark,
        cd: 0.5,
        open: 0,
        snap: 0,
        ph: Math.random() * 5,
        face: f ? (f.x >= x ? 1 : -1) : 1,
      });
      sfx1('grow');
      burst(clamp(x, 40, W - 40), GROUND - 10, k.dark ? '#c39bff' : '#7cf27c', 12, 200, 'leaf', 5);
    }
    // the bomb this ball has just dropped (extraEnd) will fire the rockets when it blows up (explodeBomb)
    if (S.has('fwork') && prim(p))
      for (let i = z0; i < G.zones.length; i++) if (G.zones[i].t === 'bomb') G.zones[i].fw = 1;
    if (S.has('vacuum') && prim(p) && ready(own, 'vac', 0.4)) {
      for (const z of G.zones) if (z.t === 'vac' && z.own === own && z.l > 0.3) z.l = 0.3;
      G.zones.push({
        t: 'vac',
        x: clamp(pullX(x, clamp(y, 240, GROUND - 70), BAL.vacuum.r, own), 60, W - 60),
        y: clamp(y, 240, GROUND - 70),
        r: BAL.vacuum.r,
        l: BAL.vacuum.life,
        ml: BAL.vacuum.life,
        own,
        tick: 0.1,
      });
      sfx1('vacuum');
    }
    if (S.has('popcorn') && p.pellet) {
      const B = BAL.popcorn;
      let first = true;
      for (const e of G.enemies) {
        if (!isFoe(e, own) || p.hit.has(e)) continue; // the monster hit by this pellet does not take the splash
        if (Math.hypot(e.x - x, e.y - e.h / 2 - y) < B.R + e.rad) {
          dmgEnemy(e, B.dmg, e.x, !first); // (the first one shows its number: kids see the splash work)
          e.flash = Math.max(e.flash || 0, 0.1);
          first = false;
        }
      }
      let n = 0;
      for (const z of G.zones) if (z.t === 'pcorn') n++;
      if (n < B.maxZones)
        G.zones.push({
          t: 'pcorn',
          x,
          y: Math.min(y, GROUND - 4),
          l: 0.9,
          ml: 0.9,
          seed: rnd(0, T2),
          own,
        });
      if (Math.random() < 0.34 && ready(own, 'popTxt', 0.35))
        txt(x, Math.min(y, GROUND - 20) - 30, 'POP !', '#ffe07a', 24);
      sfx1('popcorn');
    }
  }

  // explodeBomb (projectiles.js), after the blast of a bomb marked by synEnd: the rockets
  function fwRockets(z) {
    if (z.fwDone) return;
    z.fwDone = 1;
    const B = BAL.fwork;
    // at most 8 rockets in the air per player (the Codex can blow many bombs at once)
    let live = 0;
    for (const q of G.zones) if (q.t === 'fwr' && q.own === z.own && q.l > 0) live++;
    const n = Math.min(B.n, B.maxLive - live);
    if (n <= 0) return;
    // targets: small flying monsters first (not a flying boss), then the nearest ones
    const foes = G.enemies.filter(e => isFoe(e, z.own)),
      airy = e => (isFly(e) && !isBoss(e) ? 1 : 0);
    foes.sort((a, b) => (airy(b) - airy(a)) * 5000 + Math.abs(a.x - z.x) - Math.abs(b.x - z.x));
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (B.n - 1) / 2) * 0.32,
        f0 = rnd(0.7, 0.95);
      G.zones.push({
        t: 'fwr',
        x: z.x,
        y: z.y - 20,
        vx: Math.cos(a) * 520,
        vy: Math.sin(a) * 760,
        tgt: foes.length ? foes[i % foes.length] : null,
        fuse: f0,
        f0,
        l: 3,
        ml: 3,
        own: z.own,
        col: FWCOL[i % 5],
        ci: i % 5,
        flash: i === 0,
      });
    }
    sfx1('fwlaunch');
  }

  /* ======================= 6. discovery: the medal over the banner ======================= */
  // fire() (projectiles.js) has just shown « Synergie découverte ! » for the synergy id
  function found(id) {
    G.synMedal = { id, t0: G.time, b: G.banner };
    later(0.05, () => sfx('synnew'));
  }
  // drawn last of the frame (the render wrapper of kids gameplay), over the banner, as long as that banner is shown
  function medal() {
    const M = G.synMedal;
    if (!M) return;
    if (!G.banner || G.banner !== M.b || G.sub === 'menu' || (G.sq && G.sq.scene)) {
      if (!G.banner || G.banner !== M.b) G.synMedal = null;
      return;
    }
    try {
      const b = G.banner,
        a = Math.min(1, b.l * 1.5, (3 - b.l) * 4),
        age = 3 - b.l,
        k = Math.min(HUDX.k ? HUDX.k() : 1, 1.6),
        pop =
          age < 0.35 ? (age / 0.35) * (1.25 - 0.25 * (age / 0.35)) : 1 + 0.03 * Math.sin(age * 6),
        R = 46 * k * pop,
        cy = Math.max(230 - 100 * k, R * 1.25 + 8),
        cv = pic(M.id, 192);
      ctx.save();
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalAlpha = Math.max(0, a);
      ctx.translate(W / 2, cy);
      // rays turning behind
      ctx.save();
      ctx.rotate(age * 0.8);
      ctx.fillStyle = 'rgba(255,224,122,.35)';
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * T2;
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, R * 1.9, a0, a0 + 0.22);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();
      ctx.rotate(0.06 * Math.sin(age * 4));
      // gold notched rim
      ctx.beginPath();
      for (let i = 0; i < 24; i++) {
        const a0 = (i / 24) * T2,
          rr = i % 2 ? R * 1.13 : R * 1.2;
        i
          ? ctx.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr)
          : ctx.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr);
      }
      ctx.closePath();
      ctx.fillStyle = '#f6c453';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.drawImage(cv, -R, -R, R * 2, R * 2);
      // two sparkles
      ctx.fillStyle = '#fff8e0';
      ctx.beginPath();
      starPath(ctx, 0.95 * R, -0.8 * R, 0.2 * R * (1 + 0.3 * Math.sin(age * 9 + 4.75)), age * 2);
      starPath(ctx, -1.05 * R, 0.55 * R, 0.14 * R * (1 + 0.3 * Math.sin(age * 9 - 5.25)), age * 2);
      ctx.fill();
      ctx.restore();
    } catch (e) {}
  }

  /* ======================= 7. the grimoire ======================= */
  // renderBook (ui.js), for each entry d of the book: the recipe in pictures (A › B, or « ? » until it is found) at the
  // top right, a medallion (grey until found), and for the newer ones a « NOUVEAU » tag. The CSS is in the style
  // sheet (.entry .synr / .synv / .synnew / .hasv).
  const URLS = new Map();
  const symURL = (k, dk) => {
    const key = k + (dk ? 1 : 0);
    let u = URLS.get(key);
    if (!u) {
      u = icon(k, 78, dk).toDataURL(); // (drawn 3× bigger than shown: sharp on phones)
      URLS.set(key, u);
    }
    return u;
  };
  const picURL = id => {
    let u = URLS.get('P' + id);
    if (!u) {
      u = pic(id, 192).toDataURL();
      URLS.set('P' + id, u);
    }
    return u;
  };
  const img = (src, alt) => {
    const i = document.createElement('img');
    i.src = src;
    i.alt = alt || '';
    i.draggable = false;
    return i;
  };
  function bookEntry(d, s, on, dk) {
    try {
      const r = document.createElement('span');
      r.className = 'synr';
      r.append(img(symURL(s.a, dk), SM[s.a].n));
      const pl = document.createElement('em');
      pl.textContent = s.any ? '+' : '›';
      r.append(pl);
      if (on) r.append(img(symURL(s.b, dk), SM[s.b].n));
      else {
        const q = document.createElement('i');
        q.textContent = '?';
        r.append(q);
      }
      d.prepend(r);
      d.prepend(img(picURL(s.id), on ? s.n : ''));
      d.firstChild.className = 'synv';
      d.classList.add('hasv');
      if (NEWID.has(s.id) && !on) {
        const n = document.createElement('span');
        n.className = 'synnew';
        n.textContent = 'NOUVEAU';
        d.append(n);
      }
    } catch (e) {}
  }

  return {
    EEL,
    pierce: BAL.eel.pierce,
    zup: ZUP,
    drawEel,
    eelZap,
    netHit,
    netHold,
    netDraw,
    end: synEnd,
    rockets: fwRockets,
    found,
    medal,
    bookEntry,
  };
})();

/* ---------- synergies: medallions ---------- */
// Medallions of the 31 older synergies (5.0.0): one painter per id, drawn in a 120-unit square centred on 0 (disc
// radius 55), in the style of the newer ones. SYNX (synergies.js) draws them on their dark disc for the grimoire and
// the gold discovery medal: SYNMED.paint(id) gives the painter, or a gold star for an id without one. A later synergy
// adds its picture with SYNMED.register(id, painter) (the three of « synergies: three more » do).
const SYNMED = (function () {
  'use strict';
  const INK = '#1d1530',
    T2 = Math.PI * 2;
  const PAINT = {}; // id -> painter(c), in a 120-unit square centred on 0 (disc radius 55)
  const register = (id, fn) => {
    PAINT[id] = fn;
  };

  /* ======================= shared little shapes (medallions) ======================= */
  // fill a shape, darken its lower-right edge (one soft shade), ink outline
  function blob(c, path, col, sh, lw) {
    c.beginPath();
    path(c);
    c.fillStyle = col;
    c.fill();
    if (sh !== 0) {
      c.save();
      c.clip();
      c.fillStyle = 'rgba(25,10,50,.2)';
      c.fillRect(-80, -80, 160, 160);
      c.translate(-(sh || 3), -(sh || 3));
      c.beginPath();
      path(c);
      c.fillStyle = col;
      c.fill();
      c.restore();
    }
    c.beginPath();
    path(c);
    c.strokeStyle = INK;
    c.lineWidth = lw || 2.4;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.stroke();
  }
  const circ = (x, y, r) => c => c.arc(x, y, r, 0, T2);
  const ell = (x, y, rx, ry, a) => c => c.ellipse(x, y, rx, ry, a || 0, 0, T2);
  function line(c, pts, col, w, ink) {
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2)
      i ? c.lineTo(pts[i], pts[i + 1]) : c.moveTo(pts[i], pts[i + 1]);
    if (ink !== false) {
      c.strokeStyle = INK;
      c.lineWidth = w + 2.6;
      c.stroke();
    }
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function starP(c, x, y, R, rot, k) {
    for (let i = 0; i < 10; i++) {
      const a = (rot || 0) + (i * Math.PI) / 5 - Math.PI / 2,
        rr = i % 2 ? R * (k || 0.45) : R;
      i
        ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr)
        : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    c.closePath();
  }
  const star = (c, x, y, R, col, rot) => blob(c, c2 => starP(c2, x, y, R, rot), col, 0, 2);
  function sparkle(c, x, y, R, col) {
    c.fillStyle = col || '#fff8e0';
    c.beginPath();
    starP(c, x, y, R, 0.2, 0.28);
    c.fill();
  }
  function heartP(c, x, y, s) {
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.3, y + s * 0.1, x - s * 1.0, y - s * 1.0, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 1.0, y - s * 1.0, x + s * 1.3, y + s * 0.1, x, y + s * 0.9);
    c.closePath();
  }
  const heart = (c, x, y, s, col) => blob(c, c2 => heartP(c2, x, y, s), col || '#ff5a8a', s * 0.18);
  function flameP(c, x, y, s) {
    c.moveTo(x, y + s);
    c.bezierCurveTo(x - s * 0.95, y + s, x - s * 0.85, y - s * 0.1, x - s * 0.2, y - s * 0.55);
    c.quadraticCurveTo(x - s * 0.1, y - s * 0.1, x + s * 0.05, y - s * 1.25);
    c.bezierCurveTo(
      x + s * 0.55,
      y - s * 0.6,
      x + s * 0.95,
      y + s * 0.1,
      x + s * 0.65,
      y + s * 0.65
    );
    c.quadraticCurveTo(x + s * 0.4, y + s, x, y + s);
    c.closePath();
  }
  function flame(c, x, y, s, out, mid, core) {
    blob(c, c2 => flameP(c2, x, y, s), out || '#ff7a2e', s * 0.12);
    c.fillStyle = mid || '#ffc23d';
    c.beginPath();
    flameP(c, x, y + s * 0.3, s * 0.62);
    c.fill();
    c.fillStyle = core || '#fff2b0';
    c.beginPath();
    flameP(c, x, y + s * 0.55, s * 0.3);
    c.fill();
  }
  function flake(c, x, y, r, col, w) {
    c.save();
    c.translate(x, y);
    c.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      c.strokeStyle = pass ? col || '#e8f8ff' : INK;
      c.lineWidth = pass ? w || 2.4 : (w || 2.4) + 2.4;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3,
          ca = Math.cos(a),
          sa = Math.sin(a);
        c.moveTo(0, 0);
        c.lineTo(ca * r, sa * r);
        const bx = ca * r * 0.6,
          by = sa * r * 0.6;
        c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(a + 0.8) * r * 0.32, by + Math.sin(a + 0.8) * r * 0.32);
        c.moveTo(bx, by);
        c.lineTo(bx + Math.cos(a - 0.8) * r * 0.32, by + Math.sin(a - 0.8) * r * 0.32);
      }
      c.stroke();
    }
    c.restore();
  }
  function eyes(c, x, y, s, gap, look) {
    for (const d of [-1, 1]) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x + d * gap, y, s, 0, T2);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(x + d * gap + (look || 0) * s * 0.35, y + s * 0.15, s * 0.55, 0, T2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(x + d * gap + (look || 0) * s * 0.35 - s * 0.2, y - s * 0.1, s * 0.18, 0, T2);
      c.fill();
    }
  }
  function smile(c, x, y, w) {
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y - w * 0.4, w, 0.35, Math.PI - 0.35);
    c.stroke();
  }
  function fishP(c, x, y, s) {
    c.moveTo(x + s, y);
    c.bezierCurveTo(x + s * 0.6, y - s * 0.72, x - s * 0.45, y - s * 0.72, x - s * 0.7, y);
    c.lineTo(x - s * 1.25, y - s * 0.5);
    c.lineTo(x - s * 1.15, y);
    c.lineTo(x - s * 1.25, y + s * 0.5);
    c.lineTo(x - s * 0.7, y);
    c.bezierCurveTo(x - s * 0.45, y + s * 0.72, x + s * 0.6, y + s * 0.72, x + s, y);
    c.closePath();
  }
  function fish(c, x, y, s, col, rot, flip) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    if (flip) c.scale(-1, 1);
    blob(c, c2 => fishP(c2, 0, 0, s), col || '#ff8a3d', s * 0.12, 2);
    c.fillStyle = INK;
    c.beginPath();
    c.arc(s * 0.5, -s * 0.12, s * 0.13, 0, T2);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(s * 0.46, -s * 0.17, s * 0.05, 0, T2);
    c.fill();
    c.restore();
  }
  function coin(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot || 0);
    blob(c, ell(0, 0, r, r * 0.92), '#ffd23f', r * 0.15, 2);
    c.strokeStyle = '#d99a12';
    c.lineWidth = Math.max(1.4, r * 0.16);
    c.beginPath();
    c.ellipse(0, 0, r * 0.58, r * 0.52, 0, 0, T2);
    c.stroke();
    c.fillStyle = '#fff6c0';
    c.beginPath();
    c.ellipse(-r * 0.35, -r * 0.4, r * 0.18, r * 0.12, -0.6, 0, T2);
    c.fill();
    c.restore();
  }
  function eggP(c, x, y, s) {
    c.moveTo(x, y - s * 1.25);
    c.bezierCurveTo(x + s * 0.95, y - s * 1.2, x + s * 1.05, y + s * 0.95, x, y + s * 0.95);
    c.bezierCurveTo(x - s * 1.05, y + s * 0.95, x - s * 0.95, y - s * 1.2, x, y - s * 1.25);
    c.closePath();
  }
  function cloudP(c, x, y, s) {
    c.moveTo(x - s * 1.3, y + s * 0.45);
    c.arc(x - s * 0.85, y + s * 0.05, s * 0.48, Math.PI * 0.6, Math.PI * 1.5);
    c.arc(x - s * 0.2, y - s * 0.3, s * 0.62, Math.PI * 1.1, Math.PI * 1.85);
    c.arc(x + s * 0.6, y - s * 0.05, s * 0.55, Math.PI * 1.3, Math.PI * 0.2);
    c.quadraticCurveTo(x + s * 1.2, y + s * 0.55, x + s * 0.9, y + s * 0.55);
    c.lineTo(x - s * 1.1, y + s * 0.55);
    c.quadraticCurveTo(x - s * 1.4, y + s * 0.55, x - s * 1.3, y + s * 0.45);
    c.closePath();
  }
  function bolt(c, x, y, s, col) {
    blob(
      c,
      c2 => {
        c2.moveTo(x + s * 0.2, y - s);
        c2.lineTo(x - s * 0.45, y + s * 0.1);
        c2.lineTo(x - s * 0.02, y + s * 0.1);
        c2.lineTo(x - s * 0.25, y + s);
        c2.lineTo(x + s * 0.5, y - s * 0.2);
        c2.lineTo(x + s * 0.05, y - s * 0.2);
        c2.lineTo(x + s * 0.35, y - s);
        c2.closePath();
      },
      col || '#ffe14d',
      s * 0.08,
      2
    );
  }
  function bomb(c, x, y, r, col, lit) {
    blob(c, circ(x, y, r), col || '#3a3550', r * 0.14);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath();
    c.ellipse(x - r * 0.38, y - r * 0.38, r * 0.22, r * 0.14, -0.7, 0, T2);
    c.fill();
    blob(c, c2 => c2.rect(x + r * 0.35, y - r * 1.1, r * 0.42, r * 0.35), '#8a8aa0', 0, 2);
    line(
      c,
      [x + r * 0.56, y - r * 1.1, x + r * 0.7, y - r * 1.45, x + r * 0.95, y - r * 1.5],
      '#c9a26a',
      2.2
    );
    if (lit !== false) {
      sparkle(c, x + r * 1.0, y - r * 1.55, r * 0.45, '#ffd23f');
      sparkle(c, x + r * 1.0, y - r * 1.55, r * 0.22, '#fff');
    }
  }
  function note(c, x, y, s, col) {
    blob(c, ell(x, y, s * 0.55, s * 0.4, -0.4), col || '#ff6fae', 0, 2);
    line(
      c,
      [x + s * 0.48, y - s * 0.1, x + s * 0.48, y - s * 1.6, x + s * 1.1, y - s * 1.25],
      col || '#ff6fae',
      2.6
    );
  }
  function tornadoBody(c, x, y, s, cols, t) {
    // stacked rings narrowing toward the ground (y = bottom)
    for (let i = 7; i >= 0; i--) {
      const u = i / 7,
        rw = s * (0.22 + u * 0.95),
        yy = y - u * s * 2.2,
        ox = Math.sin(u * 4 + (t || 0)) * s * 0.18;
      blob(c, ell(x + ox, yy, rw, s * 0.2 + u * s * 0.06), cols[i % cols.length], 0, 2);
    }
  }
  function sharkHead(c, x, y, s, flip) {
    c.save();
    c.translate(x, y);
    if (flip) c.scale(-1, 1);
    blob(
      c,
      c2 => {
        c2.moveTo(s, s * 0.1);
        c2.bezierCurveTo(s * 0.8, -s * 0.6, -s * 0.4, -s * 0.7, -s, -s * 0.1);
        c2.lineTo(-s * 1.4, -s * 0.55);
        c2.lineTo(-s * 1.25, s * 0.1);
        c2.lineTo(-s * 1.4, s * 0.6);
        c2.lineTo(-s * 0.9, s * 0.3);
        c2.bezierCurveTo(-s * 0.3, s * 0.65, s * 0.7, s * 0.6, s, s * 0.1);
        c2.closePath();
        c2.moveTo(-s * 0.2, -s * 0.52);
      },
      '#8fa3b5',
      s * 0.12,
      2
    );
    blob(
      c,
      c2 => {
        c2.moveTo(-s * 0.35, -s * 0.5);
        c2.lineTo(-s * 0.05, -s * 1.05);
        c2.lineTo(s * 0.2, -s * 0.45);
        c2.closePath();
      },
      '#8fa3b5',
      0,
      2
    );
    c.fillStyle = '#f2f6fb';
    c.beginPath();
    c.moveTo(s * 0.95, s * 0.15);
    c.quadraticCurveTo(s * 0.2, s * 0.55, -s * 0.6, s * 0.35);
    c.quadraticCurveTo(s * 0.2, s * 0.25, s * 0.95, s * 0.15);
    c.fill();
    // teeth grin
    c.fillStyle = '#fff';
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(s * 0.85, s * 0.12);
    for (let i = 0; i < 4; i++) {
      c.lineTo(s * (0.75 - i * 0.13), s * 0.3);
      c.lineTo(s * (0.68 - i * 0.13), s * 0.14);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(s * 0.5, -s * 0.15, s * 0.12, 0, T2);
    c.fill();
    c.restore();
  }
  function pine(c, x, y, s, col) {
    blob(c, c2 => c2.rect(x - s * 0.14, y - s * 0.1, s * 0.28, s * 0.4), '#8a5a2e', 0, 2);
    for (let i = 2; i >= 0; i--) {
      const yy = y - s * (0.15 + i * 0.5),
        w = s * (0.95 - i * 0.22);
      blob(
        c,
        c2 => {
          c2.moveTo(x, yy - s * 0.75);
          c2.lineTo(x + w, yy);
          c2.quadraticCurveTo(x, yy + s * 0.14, x - w, yy);
          c2.closePath();
        },
        col || '#3fae5a',
        s * 0.06,
        2
      );
    }
  }
  function ghost(c, x, y, s, col) {
    blob(
      c,
      c2 => {
        c2.moveTo(x - s, y + s * 0.9);
        c2.lineTo(x - s, y - s * 0.1);
        c2.arc(x, y - s * 0.1, s, Math.PI, 0);
        c2.lineTo(x + s, y + s * 0.9);
        c2.lineTo(x + s * 0.5, y + s * 0.6);
        c2.lineTo(x, y + s * 0.9);
        c2.lineTo(x - s * 0.5, y + s * 0.6);
        c2.closePath();
      },
      col || '#dfe7ff',
      s * 0.12
    );
  }
  function spider(c, x, y, s) {
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const a = -0.5 + i * 0.5;
        c.moveTo(x, y);
        c.quadraticCurveTo(x + d * s * 1.2, y + (a - 0.6) * s, x + d * s * 1.6, y + (a + 0.5) * s);
      }
    c.stroke();
    blob(c, circ(x, y, s * 0.75), '#6b3fa0', s * 0.1, 2);
    eyes(c, x, y - s * 0.05, s * 0.22, s * 0.25, 0);
  }
  function goblinHead(c, x, y, s, col) {
    blob(
      c,
      c2 => {
        c2.moveTo(x - s * 0.8, y - s * 0.2);
        c2.lineTo(x - s * 1.5, y - s * 0.5);
        c2.lineTo(x - s * 0.85, y + s * 0.2);
        c2.arc(x, y, s * 0.9, Math.PI * 0.95, Math.PI * 0.05, true);
        c2.lineTo(x + s * 1.5, y - s * 0.5);
        c2.lineTo(x + s * 0.8, y - s * 0.2);
        c2.arc(x, y, s * 0.9, -0.2, Math.PI + 0.2, true);
        c2.closePath();
      },
      col || '#8fbf4a',
      s * 0.1,
      2
    );
  }

  /* ======================= the 31 older synergies ======================= */
  const P = {
    // blue flames that freeze: a blue fire with a snowflake heart, ice shards around
    icefire: c => {
      flame(c, 0, 8, 36, '#3d8bff', '#7cd3ff', '#e9fbff');
      flake(c, 0, 22, 12, '#ffffff', 2.2);
      for (const [x, y, a] of [
        [-36, 26, -0.5],
        [38, 20, 0.6],
        [-30, -26, -0.2],
      ])
        blob(
          c,
          c2 => {
            c2.moveTo(x, y - 10);
            c2.lineTo(x + 5 * Math.cos(a) + 4, y);
            c2.lineTo(x, y + 10);
            c2.lineTo(x - 4, y);
            c2.closePath();
          },
          '#bff0ff',
          1.5,
          2
        );
      sparkle(c, 30, -30, 8);
    },
    // steam explosion: a big puff with dizzy stars turning above
    steam: c => {
      c.fillStyle = 'rgba(255,224,122,.55)';
      c.beginPath();
      starP(c, 0, 8, 56, 0.15, 0.6);
      c.fill();
      for (const [a, r] of [
        [-2.6, 7],
        [-0.5, 6],
        [0.4, 7],
        [2.7, 6],
      ]) {
        const x = Math.cos(a) * 44,
          y = 10 + Math.sin(a) * 38;
        line(c, [x * 0.72, y * 0.8 + 2, x * 0.86, y * 0.9 + 1], 'rgba(255,255,255,.8)', 2.2, false);
        blob(c, circ(x, y, r), '#f4f7ff', 1.5, 2);
      }
      const C = [
        [-26, 16, 18],
        [24, 18, 17],
        [0, 8, 26],
        [-16, -12, 17],
        [16, -10, 16],
      ];
      const all = c2 => {
        for (const [x, y, r] of C) c2.moveTo(x + r, y), c2.arc(x, y, r, 0, T2);
      };
      c.beginPath();
      all(c);
      c.strokeStyle = INK;
      c.lineWidth = 5;
      c.stroke();
      c.fillStyle = '#c9d6f0';
      c.fill();
      c.save();
      c.translate(-3, -3);
      c.beginPath();
      all(c);
      c.fillStyle = '#f4f7ff';
      c.fill();
      c.restore();
      // dizzy face in the puff
      for (const d of [-1, 1]) {
        c.strokeStyle = INK;
        c.lineWidth = 2.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(d * 9 - 4, 2);
        c.lineTo(d * 9 + 4, 8);
        c.moveTo(d * 9 + 4, 2);
        c.lineTo(d * 9 - 4, 8);
        c.stroke();
      }
      c.beginPath();
      c.ellipse(0, 18, 5, 4, 0, 0, T2);
      c.fillStyle = INK;
      c.fill();
      c.save();
      c.translate(0, -36);
      c.strokeStyle = 'rgba(255,224,122,.9)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, 32, 9, 0, 0, T2);
      c.stroke();
      star(c, -28, 2, 8, '#ffe14d', 0.3);
      star(c, 26, -3, 7, '#ff8ac0', -0.2);
      star(c, 2, 9, 6, '#9ff0ff', 0.1);
      c.restore();
    },
    // the egg cracks open and little fish jump out
    caviar: c => {
      blob(
        c,
        c2 => {
          c2.moveTo(-26, 4);
          c2.bezierCurveTo(-28, 30, -14, 42, 0, 42);
          c2.bezierCurveTo(14, 42, 28, 30, 26, 4);
          c2.lineTo(18, 10);
          c2.lineTo(10, 2);
          c2.lineTo(2, 10);
          c2.lineTo(-6, 2);
          c2.lineTo(-14, 10);
          c2.closePath();
        },
        '#fff4dc',
        3
      );
      fish(c, -22, -20, 13, '#62c3ff', -0.9, true);
      fish(c, 22, -24, 13, '#ff8a3d', 0.9);
      fish(c, 0, -34, 11, '#ffd23f', -1.57);
      for (const [x, y, r] of [
        [-36, 2, 3.5],
        [36, -2, 3],
        [-10, -6, 3],
        [12, -8, 2.5],
      ])
        blob(c, circ(x, y, r), '#9ff0ff', 0, 1.6);
    },
    // a fish flying while it lays eggs behind it
    egglay: c => {
      c.setLineDash([3, 6]);
      line(c, [-44, 4, -20, -6, 0, -10], 'rgba(255,255,255,.7)', 2.5, false);
      c.setLineDash([]);
      fish(c, 14, -14, 22, '#3be0c9', -0.25);
      for (const [x, y, s] of [
        [-8, 14, 7],
        [-26, 26, 6.5],
        [-38, 40, 6],
      ])
        blob(c, c2 => eggP(c2, x, y, s), '#fff4dc', 1.2, 2);
      line(c, [-4, 4, -6, 8], '#fff', 1.6, false);
      sparkle(c, 36, 20, 7);
    },
    // a little Christmas tree with blinking lights and a star
    xmas: c => {
      pine(c, 0, 36, 36, '#3fae5a');
      const L = [
        [-14, 22, '#ff5a6e'],
        [10, 26, '#ffd23f'],
        [0, 8, '#62c3ff'],
        [-10, -4, '#ffd23f'],
        [12, -10, '#ff5a6e'],
        [-2, -24, '#c39bff'],
        [20, 10, '#c39bff'],
        [-22, 6, '#62c3ff'],
      ];
      for (const [x, y, col] of L) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(x, y, 4, 0, T2);
        c.fill();
        c.strokeStyle = INK;
        c.lineWidth = 1.4;
        c.stroke();
      }
      star(c, 0, -46, 11, '#ffe14d', 0);
      sparkle(c, 30, -30, 7);
      sparkle(c, -32, -16, 5);
    },
    // a round tree full of golden coins that drop
    money: c => {
      blob(c, c2 => c2.rect(-6, 10, 12, 34), '#8a5a2e', 2);
      blob(
        c,
        c2 => {
          c2.arc(-16, -4, 20, 0, T2);
          c2.moveTo(36, -6);
          c2.arc(16, -6, 20, 0, T2);
          c2.moveTo(20, -24);
          c2.arc(0, -24, 22, 0, T2);
        },
        '#4cbf5e',
        3
      );
      c.fillStyle = '#4cbf5e';
      c.beginPath();
      c.arc(-16, -4, 18.8, 0, T2);
      c.arc(16, -6, 18.8, 0, T2);
      c.arc(0, -24, 20.8, 0, T2);
      c.fill();
      for (const [x, y] of [
        [-18, -8],
        [8, -30],
        [18, -2],
        [-6, -20],
      ])
        coin(c, x, y, 6);
      coin(c, 30, 30, 7.5, 0.3);
      coin(c, -28, 36, 7, -0.3);
      line(c, [30, 16, 30, 21], 'rgba(255,240,170,.8)', 2, false);
      sparkle(c, 40, 22, 5);
    },
    // a bouncing coin sprays a fountain of coins
    jackpot: c => {
      blob(c, c2 => c2.roundRect(-34, 28, 68, 18, 8), '#ff8ac0', 3);
      c.strokeStyle = '#d65a94';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(-20, 37);
      c.lineTo(20, 37);
      c.stroke();
      c.setLineDash([3, 5]);
      line(c, [-40, -20, -24, 18, -6, 0], 'rgba(255,255,255,.75)', 2.2, false);
      c.setLineDash([]);
      for (const [x, y, r, a] of [
        [-22, -26, 7, -0.4],
        [0, -38, 8, 0],
        [24, -28, 7, 0.5],
        [34, -6, 6, 0.8],
        [-34, -4, 6, -0.8],
      ])
        coin(c, x, y, r, a);
      coin(c, -2, 8, 12);
      sparkle(c, 12, -10, 7);
      sparkle(c, -14, -44, 5);
    },
    // a snowball that grows at every bounce
    snowball: c => {
      c.setLineDash([3, 5]);
      line(c, [-44, 20, -34, -4, -24, 24, -6, -14, 10, 14], 'rgba(220,245,255,.8)', 2.2, false);
      c.setLineDash([]);
      blob(c, circ(-38, 28, 6), '#eef8ff', 1.5, 2);
      blob(c, circ(-22, 30, 9), '#eef8ff', 2, 2);
      blob(c, circ(16, 16, 26), '#eef8ff', 4);
      c.fillStyle = '#c9e6fb';
      for (const [x, y, r] of [
        [8, 22, 4],
        [26, 8, 3],
        [20, 28, 3],
      ]) {
        c.beginPath();
        c.arc(x, y, r, 0, T2);
        c.fill();
      }
      c.fillStyle = '#fff';
      c.beginPath();
      c.ellipse(6, 2, 7, 4, -0.6, 0, T2);
      c.fill();
      flake(c, 34, -24, 8, '#e8f8ff', 2);
      sparkle(c, -6, -26, 6);
    },
    // a castle tower with a flag
    rampart: c => {
      const body = c2 => {
        c2.moveTo(-24, 46);
        c2.lineTo(-24, -18);
        for (let i = 0; i < 4; i++) {
          const x = -24 + i * 13;
          c2.lineTo(x, -28);
          c2.lineTo(x + 7, -28);
          c2.lineTo(x + 7, -18);
          c2.lineTo(x + 13, -18);
        }
        c2.lineTo(24, -28);
        c2.lineTo(24, 46);
        c2.closePath();
      };
      blob(c, body, '#a9a3c9', 4);
      c.save();
      c.beginPath();
      body(c);
      c.clip();
      c.strokeStyle = 'rgba(40,30,80,.35)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let r = 0; r < 6; r++) {
        const y = -12 + r * 10;
        c.moveTo(-24, y);
        c.lineTo(24, y);
        for (let x = -24 + (r % 2) * 8; x < 24; x += 16) {
          c.moveTo(x, y);
          c.lineTo(x, y + 10);
        }
      }
      c.stroke();
      c.restore();
      blob(
        c,
        c2 => (c2.arc(0, 8, 8, Math.PI, 0), c2.lineTo(8, 22), c2.lineTo(-8, 22), c2.closePath()),
        '#ffd76e',
        0,
        2
      );
      line(c, [0, -28, 0, -52], '#6b5a8a', 2.5);
      blob(
        c,
        c2 => (c2.moveTo(1, -52), c2.lineTo(22, -46), c2.lineTo(1, -40), c2.closePath()),
        '#ff5a6e',
        0,
        2
      );
      blob(c, c2 => c2.rect(-44, 46, 88, 10), '#5c9a3a', 0, 2);
    },
    // a trampoline throws a grumpy monster back
    tramp: c => {
      line(c, [-30, 40, -24, 24], '#6b5a8a', 4);
      line(c, [30, 40, 24, 24], '#6b5a8a', 4);
      blob(c, ell(0, 22, 34, 8), '#ff6fae', 2);
      c.strokeStyle = '#ffd1e6';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 21, 26, 5, 0, 0, T2);
      c.stroke();
      c.setLineDash([3, 5]);
      line(c, [-4, 14, 4, -10, 22, -30], 'rgba(255,255,255,.75)', 2.2, false);
      c.setLineDash([]);
      goblinHead(c, 26, -34, 13);
      eyes(c, 26, -36, 3.6, 5, 0);
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.beginPath();
      c.arc(26, -24, 4, 0, T2);
      c.stroke();
      for (const [x, y] of [
        [-16, 2],
        [16, 4],
      ])
        line(c, [x, y, x * 1.4, y - 10], '#fff', 2, false);
    },
    // a block with ram horns, charging fast
    ram: c => {
      for (const y of [-14, 0, 14]) line(c, [-46, y, -26, y], 'rgba(255,255,255,.75)', 3, false);
      blob(c, c2 => c2.roundRect(-22, -20, 40, 40, 6), '#9aa0b8', 4);
      c.strokeStyle = 'rgba(40,30,80,.3)';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-22, 0);
      c.lineTo(18, 0);
      c.moveTo(-2, -20);
      c.lineTo(-2, 0);
      c.moveTo(8, 0);
      c.lineTo(8, 20);
      c.stroke();
      for (const s of [-1, 1]) {
        c.save();
        c.translate(14, s * 14);
        c.scale(1, s);
        blob(
          c,
          c2 => {
            c2.moveTo(0, -4);
            c2.bezierCurveTo(20, -26, 40, -6, 26, 8);
            c2.bezierCurveTo(18, 14, 10, 4, 16, -2);
            c2.bezierCurveTo(18, -8, 10, -12, 2, 4);
            c2.closePath();
          },
          '#f2d9a8',
          2,
          2
        );
        c.restore();
      }
      eyes(c, 6, -6, 4, 7, 1);
      for (const [x, y] of [
        [40, -30],
        [44, 26],
      ])
        sparkle(c, x, y, 7, '#ffe14d');
    },
    // a ghost with big teeth biting a brick wall
    ghosteater: c => {
      blob(c, c2 => c2.rect(10, -34, 30, 70), '#a9a3c9', 3);
      c.strokeStyle = 'rgba(40,30,80,.35)';
      c.lineWidth = 1.5;
      c.beginPath();
      for (let r = 0; r < 7; r++) {
        c.moveTo(10, -24 + r * 10);
        c.lineTo(40, -24 + r * 10);
      }
      c.stroke();
      // a bite missing
      c.fillStyle = '#2a1f4a';
      c.beginPath();
      c.arc(10, 2, 11, -Math.PI / 2, Math.PI / 2);
      c.fill();
      ghost(c, -14, -4, 24, 'rgba(225,232,255,.95)');
      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(-2, 6, 12, 9, 0, 0, T2);
      c.fill();
      c.fillStyle = '#fff';
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        c.moveTo(-12 + i * 6, -3);
        c.lineTo(-9 + i * 6, 4);
        c.lineTo(-6 + i * 6, -3);
        c.moveTo(-12 + i * 6, 15);
        c.lineTo(-9 + i * 6, 9);
        c.lineTo(-6 + i * 6, 15);
      }
      c.fill();
      eyes(c, -18, -14, 4, 7, 1);
      for (const [x, y, s] of [
        [24, 16, 4],
        [30, 28, 3],
        [20, 34, 3],
      ])
        blob(c, c2 => c2.rect(x, y, s, s), '#a9a3c9', 0, 1.4);
    },
    // a mini black hole swallowing stars
    blackhole: c => {
      c.lineCap = 'round';
      for (let arm = 0; arm < 4; arm++) {
        c.beginPath();
        for (let i = 0; i <= 18; i++) {
          const u = i / 18,
            a = arm * (T2 / 4) + u * 3.4,
            rr = 46 * (1 - u) + 12;
          i
            ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
            : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        c.strokeStyle = arm % 2 ? '#c39bff' : '#7a4dff';
        c.lineWidth = 5;
        c.stroke();
      }
      blob(c, circ(0, 0, 15), '#120a24', 0, 3);
      c.strokeStyle = '#ff9df0';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, 18, 0, T2);
      c.stroke();
      star(c, -34, -30, 7, '#ffe14d', 0.4);
      star(c, 34, 26, 6, '#9ff0ff', 0.2);
      blob(c, c2 => eggP(c2, 30, -28, 6), '#fff4dc', 0, 1.8);
    },
    // a rain of hearts on a monster that becomes kind
    love: c => {
      blob(
        c,
        c2 => (
          c2.arc(0, 26, 24, Math.PI, 0), c2.lineTo(24, 44), c2.lineTo(-24, 44), c2.closePath()
        ),
        '#ff9dc6',
        3
      );
      heart(c, -9, 22, 6, '#ff2f6e');
      heart(c, 9, 22, 6, '#ff2f6e');
      smile(c, 0, 36, 6);
      for (const [x, y, s, col] of [
        [-32, -26, 9, '#ff5a8a'],
        [-6, -38, 11, '#ff8ac0'],
        [24, -24, 9, '#ff5a8a'],
        [38, 4, 7, '#ffb3d6'],
        [-38, 2, 6, '#ffb3d6'],
      ])
        heart(c, x, y, s, col);
      sparkle(c, 10, -6, 5);
    },
    // a stone pyramid rising out of the ground
    pyramid: c => {
      blob(c, circ(30, -30, 11), '#ffd23f', 0, 2);
      blob(
        c,
        c2 => {
          c2.moveTo(0, -30);
          c2.lineTo(44, 38);
          c2.lineTo(-44, 38);
          c2.closePath();
        },
        '#f2c45a',
        0
      );
      c.save();
      c.beginPath();
      c.moveTo(0, -30);
      c.lineTo(44, 38);
      c.lineTo(0, 38);
      c.closePath();
      c.fillStyle = 'rgba(150,90,20,.28)';
      c.fill();
      c.restore();
      c.strokeStyle = 'rgba(120,70,20,.5)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let r = 1; r < 6; r++) {
        const y = -30 + r * 11.3,
          w = (r * 11.3 * 44) / 68;
        c.moveTo(-w, y);
        c.lineTo(w, y);
      }
      c.stroke();
      c.beginPath();
      c.moveTo(0, -30);
      c.lineTo(44, 38);
      c.lineTo(-44, 38);
      c.closePath();
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.stroke();
      for (const [x, y] of [
        [-40, 28],
        [-48, 40],
        [40, 42],
      ])
        blob(c, circ(x, y + 4, 6), '#d9c08a', 0, 1.8);
      blob(c, c2 => c2.rect(-56, 42, 112, 14), '#5c9a3a', 0, 2);
    },
    // a crazy rocket zigzagging with a big trail
    rocket: c => {
      c.setLineDash([4, 5]);
      line(c, [-44, 38, -30, 10, -12, 30, 0, 0], 'rgba(255,220,150,.9)', 3, false);
      c.setLineDash([]);
      for (const [x, y, r] of [
        [-40, 30, 7],
        [-26, 16, 6],
        [-12, 26, 5],
      ])
        blob(c, circ(x, y, r), '#cfd3e6', 0, 1.6);
      c.save();
      c.translate(10, -12);
      c.rotate(0.75);
      flame(c, 0, 34, 10, '#ff7a2e', '#ffc23d', '#fff2b0');
      blob(
        c,
        c2 => {
          c2.moveTo(0, -30);
          c2.quadraticCurveTo(13, -14, 11, 18);
          c2.lineTo(-11, 18);
          c2.quadraticCurveTo(-13, -14, 0, -30);
          c2.closePath();
        },
        '#f4f4fb',
        3
      );
      blob(
        c,
        c2 => (
          c2.moveTo(0, -30),
          c2.quadraticCurveTo(9, -22, 10, -14),
          c2.lineTo(-10, -14),
          c2.quadraticCurveTo(-9, -22, 0, -30)
        ),
        '#ff5a6e',
        0,
        2
      );
      for (const s of [-1, 1])
        blob(
          c,
          c2 => (
            c2.moveTo(s * 10, 4), c2.lineTo(s * 20, 22), c2.lineTo(s * 10, 18), c2.closePath()
          ),
          '#ff5a6e',
          0,
          2
        );
      blob(c, circ(0, -2, 5.5), '#62c3ff', 0, 2);
      c.restore();
      for (const [x, y, r] of [
        [36, -34, 9],
        [-30, -32, 6],
      ])
        star(c, x, y, r, '#ffe14d', 0.3);
    },
    // a shooting star with a trail of hearts that heals
    starlove: c => {
      for (const [x, y, s] of [
        [-38, 32, 5],
        [-26, 20, 6.5],
        [-12, 8, 8],
      ])
        heart(c, x, y, s, '#ff8ac0');
      star(c, 14, -10, 24, '#ffe14d', 0.2);
      eyes(c, 14, -10, 3.4, 6, 0);
      smile(c, 14, 0, 4);
      heart(c, 30, 30, 13, '#ff2f6e');
      line(c, [30, 22, 30, 34], '#fff', 3, false);
      line(c, [24, 28, 36, 28], '#fff', 3, false);
      sparkle(c, 44, 14, 6);
    },
    // a sawfish inside a spinning saw blade
    sawfish: c => {
      c.save();
      blob(
        c,
        c2 => {
          for (let i = 0; i < 16; i++) {
            const a = (i / 16) * T2,
              a2 = ((i + 0.5) / 16) * T2;
            c2.lineTo(Math.cos(a) * 48, Math.sin(a) * 48);
            c2.lineTo(Math.cos(a2) * 40, Math.sin(a2) * 40);
          }
          c2.closePath();
        },
        '#cfd6e4',
        3
      );
      c.fillStyle = '#2a3a6a';
      c.beginPath();
      c.arc(0, 0, 34, 0, T2);
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      // the rostrum with teeth
      blob(c, c2 => c2.roundRect(14, -4, 26, 7, 3), '#9fb0c2', 0, 2);
      c.fillStyle = '#fff';
      c.strokeStyle = INK;
      c.lineWidth = 1.2;
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(18 + i * 6, s > 0 ? 3 : -4);
          c.lineTo(20 + i * 6, s > 0 ? 8 : -9);
          c.lineTo(22 + i * 6, s > 0 ? 3 : -4);
          c.fill();
          c.stroke();
        }
      fish(c, -4, 0, 18, '#7f93a6', 0);
      for (const [x, y] of [
        [-44, -34],
        [42, 34],
      ])
        sparkle(c, x, y, 7, '#ffe14d');
    },
    // an angry storm cloud throwing a lightning bolt
    thundercloud: c => {
      bolt(c, 2, 26, 22, '#ffe14d');
      blob(c, c2 => cloudP(c2, 0, -14, 30), '#5a5a7a', 4);
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-16, -22);
      c.lineTo(-6, -17);
      c.moveTo(16, -22);
      c.lineTo(6, -17);
      c.stroke();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(-10, -12, 3, 0, T2);
      c.arc(10, -12, 3, 0, T2);
      c.fill();
      c.beginPath();
      c.arc(0, 0, 6, Math.PI + 0.4, -0.4);
      c.stroke();
      for (const [x, y] of [
        [-30, 18],
        [32, 14],
        [-20, 32],
      ])
        line(c, [x, y, x - 3, y + 8], '#7cc3ff', 2.4, false);
    },
    // a fluffy cloud dropping snowflakes that freeze
    snowstorm: c => {
      blob(c, c2 => cloudP(c2, 0, -16, 30), '#f4f7ff', 4);
      eyes(c, 0, -14, 3.2, 9, 0);
      c.fillStyle = '#ffb3cf';
      c.beginPath();
      c.arc(-17, -6, 3.5, 0, T2);
      c.arc(17, -6, 3.5, 0, T2);
      c.fill();
      for (const [x, y, r] of [
        [-26, 18, 7],
        [0, 30, 9],
        [24, 18, 7],
        [-14, 40, 5],
        [16, 42, 5],
      ])
        flake(c, x, y, r, '#e8f8ff', 2);
    },
    // rain makes flowers and a little tree grow
    garden: c => {
      blob(c, c2 => cloudP(c2, 0, -26, 26), '#e6ecff', 3);
      for (const [x, y] of [
        [-20, -2],
        [-4, 4],
        [14, -4],
        [26, 4],
      ])
        line(c, [x, y, x - 2, y + 7], '#7cc3ff', 2.4, false);
      blob(c, c2 => c2.rect(-56, 36, 112, 20), '#5c9a3a', 0, 2);
      pine(c, -22, 36, 18, '#3fae5a');
      for (const [x, col, h] of [
        [6, '#ff6fae', 18],
        [22, '#ffd23f', 24],
        [38, '#c39bff', 14],
      ]) {
        line(c, [x, 38, x, 38 - h], '#3fae5a', 2.4);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * T2;
          blob(c, circ(x + Math.cos(a) * 4.5, 38 - h + Math.sin(a) * 4.5, 3.6), col, 0, 1.4);
        }
        blob(c, circ(x, 38 - h, 2.8), '#fff2b0', 0, 1.4);
      }
      sparkle(c, 40, 10, 5);
    },
    // a flaming whirlwind
    firenado: c => {
      tornadoBody(c, 0, 44, 30, ['#ff7a2e', '#ffc23d', '#ff5a2e', '#ffd86a'], 0.4);
      for (const [x, y, s] of [
        [-34, 30, 9],
        [34, 10, 8],
        [-30, -26, 7],
        [30, -40, 6],
      ])
        flame(c, x, y, s);
      eyes(c, 2, -8, 4, 7, 0);
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-10, -17);
      c.lineTo(-2, -13);
      c.moveTo(14, -17);
      c.lineTo(6, -13);
      c.stroke();
    },
    // a blue whirlwind spitting sharks
    sharknado: c => {
      tornadoBody(c, -6, 46, 28, ['#6ab8ef', '#a8dcff', '#4f9ad8', '#c4e8ff'], 0.2);
      sharkHead(c, 24, -24, 16, false);
      sharkHead(c, -30, 6, 12, true);
      for (const [x, y, r] of [
        [40, 6, 3],
        [8, -44, 3.5],
        [-40, -20, 2.5],
      ])
        blob(c, circ(x, y, r), '#c4f0ff', 0, 1.4);
    },
    // a soft bomb that bursts into hearts
    lovebomb: c => {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * T2 + 0.2;
        heart(c, Math.cos(a) * 38, Math.sin(a) * 34 + 2, 7, i % 2 ? '#ff8ac0' : '#ff5a8a');
      }
      bomb(c, -2, 6, 20, '#ff5a8a');
      heart(c, -2, 8, 7, '#fff0f6');
    },
    // the puffer swells up, spiky, with a lit fuse
    puffer: c => {
      c.save();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * T2;
        line(
          c,
          [Math.cos(a) * 26, Math.sin(a) * 26 + 4, Math.cos(a) * 37, Math.sin(a) * 37 + 4],
          '#f8e7a0',
          2.6
        );
      }
      c.restore();
      blob(c, circ(0, 4, 29), '#f2d24a', 4);
      c.fillStyle = '#fff6d0';
      c.beginPath();
      c.ellipse(0, 18, 18, 10, 0, 0, T2);
      c.fill();
      blob(
        c,
        c2 => (c2.moveTo(-28, 0), c2.lineTo(-42, -10), c2.lineTo(-40, 14), c2.closePath()),
        '#d9a82a',
        0,
        2
      );
      eyes(c, 6, -4, 6, 10, 1);
      c.fillStyle = INK;
      c.beginPath();
      c.ellipse(24, 12, 4, 5, 0, 0, T2);
      c.fill();
      line(c, [4, -24, 10, -38, 22, -42], '#c9a26a', 2.4);
      sparkle(c, 26, -44, 10, '#ffd23f');
      sparkle(c, 26, -44, 5, '#fff');
    },
    // a bomb falling out of a magic portal, about to blow
    surprise: c => {
      blob(c, ell(0, -26, 36, 14), '#7a4dff', 2);
      c.fillStyle = '#1a0f33';
      c.beginPath();
      c.ellipse(0, -26, 26, 8, 0, 0, T2);
      c.fill();
      c.strokeStyle = '#c39bff';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, -26, 31, 11, 0, 0, T2);
      c.stroke();
      for (const x of [-8, 8]) line(c, [x, -14, x * 1.2, -2], 'rgba(255,255,255,.7)', 2, false);
      bomb(c, 0, 20, 17);
      c.fillStyle = '#ffe14d';
      c.font = '900 20px Nunito, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 4;
      c.strokeStyle = INK;
      c.strokeText('!', -34, 12);
      c.fillText('!', -34, 12);
    },
    // Moonwalk: a monster dances backwards under the moon, music notes around
    serenade: c => {
      blob(
        c,
        c2 => (c2.arc(-24, -26, 16, 0, T2), c2.moveTo(-10, -30), c2.arc(-16, -32, 14, 0, T2, true)),
        '#ffe9a0',
        0,
        2
      );
      goblinHead(c, 6, 8, 18);
      eyes(c, 6, 4, 4.6, 7, -1);
      smile(c, 6, 18, 7);
      blob(c, c2 => c2.roundRect(-6, 24, 24, 20, 6), '#8a5a2e', 2, 2);
      for (const s of [-1, 1]) line(c, [6 + s * 5, 44, 6 + s * 5 - 10, 50], '#3a2d66', 4);
      line(c, [26, 30, 40, 30], 'rgba(255,255,255,.8)', 2.4, false);
      line(c, [26, 38, 44, 38], 'rgba(255,255,255,.8)', 2.4, false);
      blob(
        c,
        c2 => (c2.moveTo(44, 26), c2.lineTo(50, 34), c2.lineTo(44, 42), c2.closePath()),
        '#fff',
        0,
        1.6
      );
      note(c, 34, -20, 10, '#ff6fae');
      note(c, -36, 18, 9, '#62c3ff');
    },
    // Rock'n'roll: an electric guitar with lightning and dancing notes
    rock: c => {
      c.save();
      c.rotate(-0.6);
      blob(c, c2 => c2.rect(-4, -48, 8, 46), '#8a5a2e', 0, 2);
      blob(c, c2 => c2.roundRect(-7, -56, 14, 12, 3), '#3a3550', 0, 2);
      blob(
        c,
        c2 => {
          c2.moveTo(0, -4);
          c2.bezierCurveTo(22, -12, 26, 14, 16, 20);
          c2.bezierCurveTo(28, 34, 10, 48, 0, 40);
          c2.bezierCurveTo(-10, 48, -28, 34, -16, 20);
          c2.bezierCurveTo(-26, 14, -22, -12, 0, -4);
          c2.closePath();
        },
        '#ff5a6e',
        3
      );
      blob(c, circ(0, 18, 6), '#1d1530', 0, 2);
      line(c, [-1, -46, -1, 34], 'rgba(255,255,255,.7)', 1, false);
      line(c, [2, -46, 2, 34], 'rgba(255,255,255,.7)', 1, false);
      c.restore();
      bolt(c, 30, -22, 16, '#ffe14d');
      bolt(c, -32, 24, 12, '#ffe14d');
      note(c, 30, 26, 8, '#62c3ff');
      note(c, -30, -26, 8, '#c39bff');
    },
    // little spiders come out of an egg in a web
    spidernest: c => {
      c.strokeStyle = 'rgba(240,240,255,.85)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * T2;
        c.moveTo(0, 0);
        c.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
      }
      for (let r = 14; r < 52; r += 12) {
        for (let i = 0; i <= 8; i++) {
          const a = (i / 8) * T2;
          i
            ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r)
            : c.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        }
      }
      c.stroke();
      blob(
        c,
        c2 => {
          c2.moveTo(-14, -2);
          c2.bezierCurveTo(-16, 20, 16, 20, 14, -2);
          c2.lineTo(8, 4);
          c2.lineTo(2, -4);
          c2.lineTo(-4, 4);
          c2.lineTo(-10, -4);
          c2.closePath();
        },
        '#fff4dc',
        2
      );
      spider(c, -26, -24, 9);
      spider(c, 28, -18, 8);
      spider(c, 18, 30, 7);
    },
    // the shield bounces a monster very far away (BOING)
    bouncyshield: c => {
      blob(
        c,
        c2 => {
          c2.moveTo(-32, -30);
          c2.quadraticCurveTo(-12, -38, 8, -30);
          c2.quadraticCurveTo(10, 14, -12, 38);
          c2.quadraticCurveTo(-34, 14, -32, -30);
          c2.closePath();
        },
        '#6cc6ff',
        4
      );
      c.strokeStyle = '#d9f2ff';
      c.lineWidth = 3;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-24, -22);
      c.quadraticCurveTo(-25, 6, -16, 22);
      c.stroke();
      blob(c, circ(-12, 0, 8), '#ffd23f', 0, 2);
      // the spring, then the monster flying away
      line(c, [8, 0, 13, -8, 18, 6, 23, -8, 28, 6, 32, -2], '#ffd23f', 2.6);
      c.setLineDash([3, 5]);
      line(c, [34, -6, 42, -24, 36, -40], 'rgba(255,255,255,.8)', 2.2, false);
      c.setLineDash([]);
      goblinHead(c, 24, -40, 10);
      eyes(c, 24, -41, 2.8, 4, 0);
      sparkle(c, 46, -12, 7, '#ffe14d');
      sparkle(c, 6, -44, 5);
    },
    // an ice igloo that freezes the attackers
    igloo: c => {
      const dome = c2 => {
        c2.moveTo(-42, 32);
        c2.arc(0, 32, 42, Math.PI, 0);
        c2.closePath();
      };
      blob(c, dome, '#e3f6ff', 4);
      c.save();
      c.beginPath();
      dome(c);
      c.clip();
      c.strokeStyle = 'rgba(90,150,200,.55)';
      c.lineWidth = 1.6;
      c.beginPath();
      for (let r = 0; r < 4; r++) {
        const y = 32 - (r + 1) * 10;
        c.moveTo(-50, y);
        c.lineTo(50, y);
        for (let x = -48 + (r % 2) * 9; x < 50; x += 18) {
          c.moveTo(x, y);
          c.lineTo(x, y + 10);
        }
      }
      c.stroke();
      c.restore();
      blob(
        c,
        c2 => (c2.moveTo(-12, 32), c2.arc(0, 32, 12, Math.PI, 0), c2.closePath()),
        '#2a3a6a',
        0,
        2
      );
      blob(c, c2 => c2.rect(-56, 32, 112, 16), '#cfeeff', 0, 2);
      flake(c, -32, -28, 8, '#e8f8ff', 2);
      flake(c, 34, -24, 6, '#e8f8ff', 2);
      sparkle(c, 6, -30, 6);
    },
  };
  // two sparse pictures: bigger subject
  const zoom = (f, k, dx, dy) => c => {
    c.save();
    c.translate(dx, dy);
    c.scale(k, k);
    f(c);
    c.restore();
  };
  P.egglay = zoom(P.egglay, 1.3, -2, -8);
  P.tramp = zoom(P.tramp, 1.3, -2, 4);
  for (const k in P) register(k, P[k]);

  // fallback for a synergy without its own painter (e.g. new ones added later): a gold star and the « ? »
  function fallback(c) {
    star(c, 0, 0, 34, '#ffd23f', 0);
    sparkle(c, 30, -30, 8);
    sparkle(c, -30, 30, 6);
  }

  return {
    register,
    paint: id => PAINT[id] || fallback,
    has: id => !!PAINT[id],
    blob,
    flame,
    flake,
    heart,
    star,
    sparkle,
    fish,
    note,
    sharkHead,
    ghost,
    eyes,
    starP,
    INK,
  };
})();

/* ---------- synergies: effects ---------- */
/* Combat accents for 12 older synergies (5.0.0, see art/synergies2/REPORT.md, « revue des effets »).
   Only drawing and sound. The game calls the hooks by name: end (SYNFX2.end), hitEnemy (hit), hitProp (prop),
   addPlant (plant), the shield contact of upEnemy (shield), update (step) and drawParticles (draw, in world space).
   Sprites are drawn once into canvases; the effects live in a fixed pool (no allocation per frame).
   ===================================================================================================== */
const SYNFX2 = (function () {
  'use strict';
  const M = SYNMED,
    INK = M.INK,
    T2 = Math.PI * 2;
  const has = (p, id) => !!(p && p.spec && p.spec.syn && p.spec.syn.has(id));

  /* ----- sprites (cached) ----- */
  const SP = {};
  function sprite(key, w, h, draw) {
    let cv = SP[key];
    if (cv) return cv;
    const k = 2;
    cv = document.createElement('canvas');
    cv.width = Math.ceil(w * k);
    cv.height = Math.ceil(h * k);
    const c = cv.getContext('2d');
    c.scale(k, k);
    c.translate(w / 2, h / 2);
    try {
      draw(c);
    } catch (e) {}
    cv.w = w;
    cv.h = h;
    SP[key] = cv;
    return cv;
  }
  const S = {
    tongue: () =>
      sprite('tongue', 40, 52, c => M.flame(c, 0, 4, 20, '#3d8bff', '#7cd3ff', '#e9fbff')),
    shard: () =>
      sprite('shard', 20, 30, c =>
        M.blob(
          c,
          c2 => (
            c2.moveTo(0, -13), c2.lineTo(7, 0), c2.lineTo(0, 13), c2.lineTo(-7, 0), c2.closePath()
          ),
          '#bff0ff',
          2,
          2
        )
      ),
    pearl: () =>
      sprite('pearl', 14, 14, c => {
        M.blob(c, c2 => c2.arc(0, 0, 5, 0, T2), '#ff8a5a', 1.2, 1.6);
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(-1.6, -1.8, 1.4, 0, T2);
        c.fill();
      }),
    drop: () =>
      sprite('drop', 16, 22, c =>
        M.blob(
          c,
          c2 => (
            c2.moveTo(0, -9), c2.quadraticCurveTo(7, 2, 0, 8), c2.quadraticCurveTo(-7, 2, 0, -9)
          ),
          '#7cd3ff',
          1.5,
          1.8
        )
      ),
    fishy: () => sprite('fishy', 34, 22, c => M.fish(c, 0, 0, 11, '#62c3ff', 0)),
    horns: () =>
      sprite('horns', 60, 60, c => {
        for (const s of [-1, 1]) {
          c.save();
          c.scale(1, s);
          c.translate(0, 10);
          M.blob(
            c,
            c2 => {
              c2.moveTo(-4, -2);
              c2.bezierCurveTo(10, -24, 30, -12, 22, 4);
              c2.bezierCurveTo(16, 14, 6, 8, 11, 0);
              c2.bezierCurveTo(13, -6, 6, -10, -2, 6);
              c2.closePath();
            },
            '#f2d9a8',
            2,
            2.2
          );
          c.restore();
        }
      }),
    rocket: () =>
      sprite('rocket', 40, 64, c => {
        M.blob(
          c,
          c2 => {
            c2.moveTo(0, -28);
            c2.quadraticCurveTo(13, -12, 11, 18);
            c2.lineTo(-11, 18);
            c2.quadraticCurveTo(-13, -12, 0, -28);
            c2.closePath();
          },
          '#f4f4fb',
          3
        );
        M.blob(
          c,
          c2 => (
            c2.moveTo(0, -28),
            c2.quadraticCurveTo(9, -20, 10, -12),
            c2.lineTo(-10, -12),
            c2.quadraticCurveTo(-9, -20, 0, -28)
          ),
          '#ff5a6e',
          0,
          2
        );
        for (const s of [-1, 1])
          M.blob(
            c,
            c2 => (
              c2.moveTo(s * 10, 4), c2.lineTo(s * 19, 22), c2.lineTo(s * 10, 18), c2.closePath()
            ),
            '#ff5a6e',
            0,
            2
          );
        M.blob(c, c2 => c2.arc(0, -1, 5.5, 0, T2), '#62c3ff', 0, 2);
      }),
    jet: () => sprite('jet', 30, 40, c => M.flame(c, 0, -2, 12, '#ff7a2e', '#ffc23d', '#fff2b0')),
    gmouth: () =>
      sprite('gmouth', 64, 64, c => {
        M.ghost(c, 0, 0, 24, 'rgba(228,236,255,.92)');
        c.fillStyle = INK;
        c.beginPath();
        c.ellipse(9, 7, 12, 9, 0, 0, T2);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        for (let i = 0; i < 4; i++) {
          c.moveTo(-1 + i * 6, -1);
          c.lineTo(2 + i * 6, 5);
          c.lineTo(5 + i * 6, -1);
          c.moveTo(-1 + i * 6, 15);
          c.lineTo(2 + i * 6, 10);
          c.lineTo(5 + i * 6, 15);
        }
        c.fill();
        M.eyes(c, 2, -10, 4, 7, 1);
      }),
    saw: () =>
      sprite('saw', 80, 80, c => {
        c.beginPath();
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * T2,
            a2 = ((i + 0.5) / 18) * T2;
          c.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
          c.lineTo(Math.cos(a2) * 31, Math.sin(a2) * 31);
        }
        c.closePath();
        c.arc(0, 0, 27, 0, T2, true);
        c.fillStyle = '#d6deec';
        c.fill('evenodd');
        c.strokeStyle = INK;
        c.lineWidth = 2;
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,.7)';
        c.lineWidth = 2;
        c.beginPath();
        c.arc(0, 0, 30, -2.4, -1.2);
        c.stroke();
      }),
    shark: () => sprite('shark', 64, 48, c => M.sharkHead(c, 4, 4, 16, false)),
    note1: () => sprite('note1', 28, 34, c => M.note(c, -4, 8, 9, '#ff6fae')),
    note2: () => sprite('note2', 28, 34, c => M.note(c, -4, 8, 9, '#62c3ff')),
    disco: () =>
      sprite('disco', 26, 26, c => {
        M.sparkle(c, 0, 0, 11, '#ffe14d');
        M.sparkle(c, 0, 0, 5, '#fff');
      }),
    leaf: () =>
      sprite('leaf', 18, 14, c =>
        M.blob(
          c,
          c2 => (
            c2.moveTo(-7, 0), c2.quadraticCurveTo(0, -7, 7, 0), c2.quadraticCurveTo(0, 7, -7, 0)
          ),
          '#62d46a',
          1,
          1.6
        )
      ),
    petal: () =>
      sprite('petal', 14, 14, c => M.blob(c, c2 => c2.arc(0, 0, 4.5, 0, T2), '#ff8ac0', 1, 1.6)),
    crumb: () =>
      sprite('crumb', 14, 14, c => M.blob(c, c2 => c2.rect(-4, -4, 8, 8), '#a9a3c9', 1, 1.6)),
    star: () => sprite('star', 70, 70, c => M.star(c, 0, 0, 30, '#ffe14d', 0)),
    wstar: () => sprite('wstar', 70, 70, c => M.sparkle(c, 0, 0, 32, '#fffbe0')),
  };
  const TXT = {};
  function word(s, col) {
    const key = s + col;
    let cv = TXT[key];
    if (cv) return cv;
    cv = sprite('t' + key, s.length * 26 + 30, 56, c => {
      c.font = '900 34px Nunito, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.strokeStyle = INK;
      c.lineWidth = 8;
      c.strokeText(s, 0, 2);
      c.fillStyle = col;
      c.fillText(s, 0, 2);
      c.fillStyle = 'rgba(255,255,255,.35)';
      c.fillRect(-200, -30, 400, 0);
    });
    TXT[key] = cv;
    return cv;
  }

  /* ----- the effect pool ----- */
  const N = 96,
    POOL = [];
  for (let i = 0; i < N; i++)
    POOL.push({
      on: 0,
      k: 0,
      sp: null,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      g: 0,
      t: 0,
      l: 1,
      s: 1,
      r: 0,
      vr: 0,
      col: '',
    });
  let pi = 0;
  function fx(k, sp, x, y, l, s, vx, vy, g, vr, col) {
    let f = null;
    for (let n = 0; n < N; n++) {
      const q = POOL[(pi + n) % N];
      if (!q.on) {
        f = q;
        pi = (pi + n + 1) % N;
        break;
      }
    }
    if (!f) {
      f = POOL[pi];
      pi = (pi + 1) % N;
    }
    f.on = 1;
    f.k = k;
    f.sp = sp;
    f.x = x;
    f.y = y;
    f.l = l;
    f.t = 0;
    f.s = s || 1;
    f.vx = vx || 0;
    f.vy = vy || 0;
    f.g = g || 0;
    f.vr = vr || 0;
    f.r = Math.random() * T2;
    f.col = col || '';
    return f;
  }
  // a spray of sprites
  function spray(sp, x, y, n, v0, v1, up, g, l, s) {
    for (let i = 0; i < n; i++) {
      const a = up ? -Math.PI / 2 + (Math.random() - 0.5) * 2.4 : Math.random() * T2,
        v = v0 + Math.random() * (v1 - v0);
      fx(
        0,
        sp,
        x,
        y,
        l * (0.75 + Math.random() * 0.5),
        s * (0.8 + Math.random() * 0.4),
        Math.cos(a) * v,
        Math.sin(a) * v,
        g,
        (Math.random() - 0.5) * 10
      );
    }
  }
  const ring = (x, y, R, col, l) => fx(1, null, x, y, l || 0.45, R, 0, 0, 0, 0, col);
  const pop = (x, y, s, col, l) => fx(2, word(s, col), x, y, l || 0.8, 1);
  const flash = (sp, x, y, s, l) => fx(3, sp, x, y, l || 0.35, s);

  /* ----- sounds (game synths, spell channel) ----- */
  {
    const P = () => ({ out: AU.o || AU.sw }),
      nz = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, Object.assign(P(), o)),
      th = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, Object.assign(P(), o)),
      tn = (t, f0, f1, d, v, o) => auTone(t, f0, f1, d, v, Object.assign(P(), o)),
      bell = (m, t, d, v) => auSyn('bell', m, t, d, v, P()),
      vr = () => 0.92 + Math.random() * 0.16;
    Object.assign(SFX, {
      // Feu glacé: ice cracking + a crystal tinkle
      sx_frost: t => {
        nz(t, 0.08, 'highpass', 5200, 3000, 0.22, { q: 0.8 });
        bell(91, t + 0.02, 0.45, 0.1);
        bell(96, t + 0.08, 0.4, 0.08);
      },
      // Caviar: plouf + three little bubbles
      sx_bloop: t => {
        nz(t, 0.18, 'lowpass', 1400, 300, 0.25);
        for (let i = 0; i < 3; i++)
          tn(t + 0.06 + i * 0.07, 380 * vr() + i * 120, 900 + i * 200, 0.07, 0.09, { w: 'sine' });
      },
      // Bélier: a heavy BAM
      sx_bam: t => {
        th(t, 140 * vr(), 40, 0.3, 0.5);
        nz(t, 0.12, 'bandpass', 900, 300, 0.3, { q: 1 });
      },
      // Glouton spectral: crunching stone
      sx_crunch: t => {
        for (let i = 0; i < 3; i++)
          nz(t + i * 0.06, 0.05, 'bandpass', 1500 * vr(), 600, 0.24, { q: 1.5 });
        tn(t + 0.14, 300, 520, 0.12, 0.06, { w: 'triangle' });
      },
      // Poisson-scie: a metallic zing
      sx_zing: t => {
        tn(t, 1800 * vr(), 2900, 0.12, 0.05, { w: 'sawtooth', lp: 5200 });
        nz(t, 0.08, 'highpass', 6000, 4000, 0.12);
      },
      // Bouclier rebondissant: a big spring + a bell
      sx_spring: t => {
        tn(t, 220, 880, 0.2, 0.12, { w: 'triangle', vib: 12, vd: 50 });
        bell(88, t + 0.12, 0.4, 0.1);
      },
      // Igloo: ice locks
      sx_ice: t => {
        nz(t, 0.14, 'highpass', 4200, 2000, 0.24, { q: 0.9 });
        th(t, 520, 260, 0.08, 0.16);
        bell(86, t + 0.05, 0.5, 0.09);
      },
      // Jardin enchanté: a little bloom arpeggio
      sx_bloom: t => {
        const b = PENT[(Math.random() * 3) | 0];
        bell(b, t, 0.4, 0.07);
        bell(b + 7, t + 0.06, 0.4, 0.06);
      },
      // Moonwalk: a disco « wah » and a sparkle
      sx_disco: t => {
        tn(t, 260, 520, 0.18, 0.07, { w: 'square', lp: 1600, vib: 6, vd: 30 });
        tn(t + 0.18, 520, 390, 0.2, 0.06, { w: 'square', lp: 1600 });
        bell(91, t + 0.1, 0.4, 0.06);
      },
      // Tornade à requins: jaws snapping
      sx_gnap: t => {
        nz(t, 0.04, 'bandpass', 2600 * vr(), 0, 0.26, { q: 2 });
        nz(t + 0.06, 0.04, 'bandpass', 2000 * vr(), 0, 0.2, { q: 2 });
      },
      // Fusée folle: the crazy whistle while it flies
      sx_whee: t => {
        tn(t, 900 * vr(), 1900, 0.35, 0.045, { w: 'sine', vib: 18, vd: 120 });
      },
    });
    for (const k of [
      'sx_frost',
      'sx_bloop',
      'sx_bam',
      'sx_crunch',
      'sx_zing',
      'sx_spring',
      'sx_ice',
      'sx_bloom',
      'sx_disco',
      'sx_gnap',
      'sx_whee',
    ])
      SPELL_SFX.add(k);
  }
  const LAST = {};
  function snd(k, gap) {
    const t = G.time || 0;
    if (LAST[k] != null && t - LAST[k] < (gap || 0.12) && t >= LAST[k]) return;
    LAST[k] = t;
    sfx(k);
  }

  /* ----- events ----- */
  // end of a ball (projectiles.js end)
  function onEnd(p, x, y) {
    try {
      if (p && p.spec && !p.frag && !p.pellet) {
        if (has(p, 'icefire')) {
          spray(S.shard(), x, y, 7, 160, 380, true, 900, 0.7, 1);
          ring(x, y, 70, '#bff0ff', 0.4);
          flash(S.wstar(), x, y - 10, 1.1, 0.3);
          snd('sx_frost');
        }
        if (has(p, 'caviar') && p.spec.n && p.spec.n.egg) {
          ring(x, Math.min(y, GROUND - 4), 80, '#7cd3ff', 0.5);
          spray(S.drop(), x, y - 6, 9, 220, 460, true, 1100, 0.7, 1);
          spray(S.pearl(), x, y - 6, 8, 120, 320, true, 900, 0.9, 1);
          spray(S.fishy(), x, y - 10, 3, 250, 420, true, 1000, 0.8, 1);
          snd('sx_bloop');
        }
      }
    } catch (e) {}
  }
  function onHit(e, p, x, y) {
    try {
      if (p && p.spec && p.spec.syn && p.spec.syn.size) {
        if (has(p, 'ram') && !p.s2bam) {
          p.s2bam = 1;
          const hx = e.x - Math.sign(p.vx || 1) * e.w * 0.4,
            hy = e.y - e.h * 0.55;
          flash(S.star(), hx, hy, 1.1, 0.3);
          pop(hx - Math.sign(p.vx || 1) * 46, e.y - e.h - 66, 'BAM !', '#ffe14d', 0.7); // above and behind the damage number
          spray(S.crumb(), hx, e.y - 6, 5, 120, 260, true, 1200, 0.6, 1);
          snd('sx_bam');
        }
        if (has(p, 'sawfish')) {
          burst(x, y, '#e8f0ff', 8, 340);
          flash(S.wstar(), x, y, 0.6, 0.18);
          snd('sx_zing', 0.1);
        }
        if (has(p, 'serenade') && e.moonwalk > 0) {
          flash(S.disco(), e.x, e.y - e.h - 20, 1.6, 0.4);
          snd('sx_disco', 0.4);
        }
      }
    } catch (er) {}
  }
  function onProp(p, x, y) {
    try {
      if (has(p, 'ghosteater')) {
        pop(x, y - 46, 'CROC !', '#dfe7ff', 0.7);
        spray(S.crumb(), x, y, 7, 140, 320, true, 1300, 0.7, 1);
        snd('sx_crunch', 0.2);
      }
    } catch (e) {}
  }
  function onPlant(x) {
    try {
      for (const z of G.zones)
        if (z.t === 'cloud' && z.garden && Math.abs(x - z.x) < z.r + 30) {
          spray(S.leaf(), x, GROUND - 10, 4, 100, 240, true, 700, 0.7, 1);
          spray(S.petal(), x, GROUND - 16, 3, 80, 200, true, 600, 0.7, 1);
          flash(S.wstar(), x, GROUND - 24, 0.55, 0.3);
          snd('sx_bloom', 0.25);
          break;
        }
    } catch (e) {}
  }
  // upEnemy (enemies.js) has just pinned the foe e against the raised shield of the wizard w (sfx 'boing' or 'shield')
  function onShield(w, e) {
    try {
      if (G.sub !== 'menu') {
        const bounce = !!w.shieldBounce,
          ice = !!w.shieldIce && !w.shieldBounce;
        // one show per foe and contact (a heavy foe stays pinned and calls this every frame)
        if ((bounce || ice) && !(e.s2sh > G.time)) {
          e.s2sh = G.time + 0.6;
          const sd = e.fromL ? -1 : 1,
            x = w.x + sd * 70,
            y = GROUND - 70;
          if (bounce) {
            ring(x, y, 90, '#ffd23f', 0.4);
            pop(x + sd * 20, y - 70, 'BOING !', '#ffd23f', 0.8);
            flash(S.star(), x, y, 0.9, 0.3);
            snd('sx_spring', 0.2);
          } else {
            ring(x, y + 10, 80, '#dff8ff', 0.45);
            spray(S.shard(), x, y + 10, 6, 140, 320, true, 900, 0.7, 0.9);
            pop(x + sd * 20, y - 70, 'GELÉ !', '#bff0ff', 0.8);
            snd('sx_ice', 0.2);
          }
        }
      }
    } catch (er) {}
  }

  /* ----- per-step: the pool, the storm bolts, the shark spits, the crazy rocket ----- */
  function step(dt) {
    try {
      for (let i = 0; i < N; i++) {
        const f = POOL[i];
        if (!f.on) continue;
        f.t += dt;
        if (f.t >= f.l) {
          f.on = 0;
          continue;
        }
        if (f.k === 0) {
          f.vy += f.g * dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.r += f.vr * dt;
          if (f.y > GROUND - 3 && f.vy > 0) {
            f.y = GROUND - 3;
            f.vy *= -0.3;
            f.vx *= 0.6;
          }
        }
      }
      const B = G.bolts;
      if (B)
        for (let i = 0; i < B.length; i++) {
          const b = B[i];
          if (b.s2) continue;
          b.s2 = 1;
          const p0 = b.pts && b.pts[0];
          if (!p0) continue;
          for (const z of G.zones)
            if (
              z.t === 'cloud' &&
              z.storm &&
              Math.abs(p0[1] - (z.y + 30)) < 2 &&
              Math.abs(p0[0] - z.x) < z.r + 30
            ) {
              b.s2 = 2;
              const q = b.pts[b.pts.length - 1];
              flash(S.wstar(), q[0], q[1], 1.3, 0.3);
              ring(q[0], q[1], 70, '#fff07a', 0.35);
              break;
            }
        }
      for (const z of G.zones)
        if (z.t === 'tornado' && z.shark && !z.fire) {
          if (z.s2sk != null && z.sk > z.s2sk + 0.2) {
            ring(z.x, GROUND - 170, 50, '#a8dcff', 0.35);
            spray(S.drop(), z.x, GROUND - 170, 5, 150, 300, true, 900, 0.6, 0.9);
            snd('sx_gnap', 0.3);
          }
          z.s2sk = z.sk;
        }
      for (const p of G.projs)
        if (!p.s2w && has(p, 'rocket') && !p.frag) {
          p.s2w = 1;
          snd('sx_whee', 0.3);
        }
    } catch (e) {}
  }

  /* ----- drawing (after the game's particles, world space) ----- */
  function dspr(cv, x, y, s, rot, a) {
    const w = cv.w * s,
      h = cv.h * s;
    if (rot) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = a;
      ctx.drawImage(cv, -w / 2, -h / 2, w, h);
      ctx.restore();
    } else {
      ctx.globalAlpha = a;
      ctx.drawImage(cv, x - w / 2, y - h / 2, w, h);
    }
  }
  function drawProjs(t) {
    for (const p of G.projs) {
      const K = p.spec && p.spec.syn;
      if (!K || !K.size || p.dead) continue;
      const ang = Math.atan2(p.vy || 0, p.vx || 1);
      if (K.has('icefire') && !p.frag) {
        // three blue tongues licking backwards
        const back = ang + Math.PI;
        for (let i = 0; i < 3; i++) {
          const a = back + (i - 1) * 0.6,
            fl = 1 + 0.18 * Math.sin(t * 22 + i * 2.1),
            d = p.r * 1.25;
          dspr(
            S.tongue(),
            p.x + Math.cos(a) * d,
            p.y + Math.sin(a) * d,
            (p.r / 8.5) * fl * (i === 1 ? 1.15 : 0.85),
            a - Math.PI / 2 + Math.PI,
            0.9
          );
        }
      }
      if (K.has('ram')) {
        // speed lines + the curled horns facing forward
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const cx = Math.cos(ang),
          sy = Math.sin(ang);
        for (let i = -1; i <= 1; i++) {
          const ox = -sy * i * p.r * 0.7,
            oy = cx * i * p.r * 0.7,
            L = p.r * (2.2 + 0.6 * ((i + 2) % 2));
          ctx.moveTo(p.x - cx * p.r * 1.3 + ox, p.y - sy * p.r * 1.3 + oy);
          ctx.lineTo(p.x - cx * (p.r * 1.3 + L) + ox, p.y - sy * (p.r * 1.3 + L) + oy);
        }
        ctx.stroke();
        dspr(S.horns(), p.x + cx * p.r * 0.2, p.y + sy * p.r * 0.2, Math.max(1.4, p.r / 9), ang, 1);
      }
      if (K.has('rocket') && !p.frag) {
        const f = 1 + 0.25 * Math.sin(t * 40),
          cx = Math.cos(ang),
          sy = Math.sin(ang),
          s = Math.max(0.7, p.r / 12);
        dspr(S.jet(), p.x - cx * 26 * s, p.y - sy * 26 * s, s * f, ang - Math.PI / 2, 1);
        dspr(S.rocket(), p.x, p.y, s, ang + Math.PI / 2, 1);
      }
      if (K.has('ghosteater')) {
        const dir = (p.vx || 1) < 0 ? -1 : 1;
        ctx.save();
        ctx.translate(p.x, p.y + Math.sin(t * 9) * 2);
        ctx.scale(dir, 1);
        dspr(S.gmouth(), 0, 0, Math.max(0.9, p.r / 13), 0, 0.92);
        ctx.restore();
      }
      if (K.has('sawfish') && !p.frag)
        dspr(S.saw(), p.x, p.y, (p.r * 4.4) / 76, t * 14 * ((p.vx || 1) < 0 ? -1 : 1), 0.9);
    }
  }
  function drawZones(t) {
    for (const z of G.zones) {
      if (z.t !== 'tornado' || !z.shark || z.fire) continue;
      // three sharks circling in the funnel (behind ones fainter and smaller)
      for (let i = 0; i < 3; i++) {
        const ph = t * 3.2 + (i * T2) / 3,
          lv = 0.25 + i * 0.25,
          yy = GROUND - lv * 176,
          rw = z.r * (0.3 + lv * 8 * 0.12) * 1.05,
          x = z.x + Math.sin(t * 8 + lv * 8 * 0.7) * 12 + Math.cos(ph) * rw,
          front = Math.sin(ph) > 0,
          s = (front ? 1.35 : 0.95) * (z.r / 60);
        ctx.save();
        ctx.translate(x, yy);
        if (Math.cos(ph + Math.PI / 2) < 0) ctx.scale(-1, 1);
        dspr(S.shark(), 0, 0, s, 0, front ? 1 : 0.55);
        ctx.restore();
      }
    }
  }
  function drawBolts() {
    const B = G.bolts;
    if (!B) return;
    for (const b of B) {
      if (b.s2 !== 2 || !(b.l > 0)) continue;
      const a = Math.min(1, b.l / 0.3);
      ctx.globalAlpha = 0.45 * a;
      ctx.strokeStyle = '#fff07a';
      ctx.lineWidth = 16;
      ctx.lineCap = ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < b.pts.length; i++)
        i ? ctx.lineTo(b.pts[i][0], b.pts[i][1]) : ctx.moveTo(b.pts[i][0], b.pts[i][1]);
      ctx.stroke();
    }
  }
  function drawFoes(t) {
    for (const e of G.enemies) {
      if (!(e.moonwalk > 0) || e.dead) continue;
      const y = e.y - e.h - 34;
      dspr(S.note1(), e.x - 20, y + Math.sin(t * 6 + e.x) * 5, 1.25, Math.sin(t * 5) * 0.3, 0.95);
      dspr(
        S.note2(),
        e.x + 20,
        y - 10 + Math.sin(t * 6 + e.x + 2) * 5,
        1.1,
        Math.sin(t * 5 + 1) * 0.3,
        0.95
      );
      dspr(S.disco(), e.x, y - 34, 0.6 + 0.2 * Math.sin(t * 10), t * 2, 0.9);
    }
  }
  function drawPool() {
    for (let i = 0; i < N; i++) {
      const f = POOL[i];
      if (!f.on) continue;
      const u = f.t / f.l;
      if (f.k === 0) dspr(f.sp, f.x, f.y, f.s, f.r, u > 0.7 ? (1 - u) / 0.3 : 1);
      else if (f.k === 1) {
        ctx.globalAlpha = (1 - u) * 0.9;
        ctx.strokeStyle = f.col;
        ctx.lineWidth = 6 * (1 - u) + 1;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, f.s * (0.3 + u), f.s * (0.3 + u) * 0.55, 0, 0, T2);
        ctx.stroke();
      } else if (f.k === 2) {
        const sc =
          u < 0.18 ? 0.4 + (u / 0.18) * 0.8 : u < 0.3 ? 1.2 - ((u - 0.18) / 0.12) * 0.2 : 1;
        dspr(f.sp, f.x, f.y - u * 26, sc, 0, u > 0.7 ? (1 - u) / 0.3 : 1);
      } else dspr(f.sp, f.x, f.y, f.s * (0.5 + u * 0.8), u * 1.5, 1 - u);
    }
  }
  function draw() {
    try {
      const t = G.time || 0;
      ctx.save();
      drawBolts();
      drawZones(t);
      drawFoes(t);
      drawProjs(t);
      drawPool();
      ctx.restore();
      ctx.globalAlpha = 1;
    } catch (e) {}
  }
  return { end: onEnd, hit: onHit, prop: onProp, plant: onPlant, shield: onShield, step, draw };
})();

/* ---------- synergies: three more ---------- */
/* 5.0.0:    Three new synergies (37 -> 40) for the three drawings that had none: Bulle, Sablier, Potion.
     aquarium   bubble    -> fish     Aquarium         the bubble fills with water: a goldfish nibbles the monster, then PLOUF (splash)
     quicksand  hourglass -> gravity  Sables mouvants  a quicksand pit where the ball lands: ground monsters sink, crawl and get hurt
     frog       potion    -> cushion  Potion crapaud   the potion turns the monsters into frogs that hop back; flyers fall down
   Their entries are at the end of SYN (data.js), their ids in NEWID (synergies.js), the zone qsand in FRONTZ (render.js).
   The game calls SYN3 by name: hitEnemy (hit), upEnemy (step), drawEnemy (drawFoe), end0 (end), zoneFx (sand), ZUP.vac
   (vacPre / vacPost). The shared resistance rule is ccLock (enemies.js). All the tuning is in BAL. */
const SYN3 = (function () {
  'use strict';
  const INK = '#1d1530',
    T2 = Math.PI * 2;

  /* ======================= 1. the three entries are at the end of SYN (data.js), their ids in NEWID (synergies.js) */

  const BAL = {
    aquarium: {
      every: 0.3,
      bite: 4,
      biteMage: 2,
      mageMax: 1.2,
      R: 115,
      splash: 7,
      splashHeavy: 6,
      splashMage: 5,
    },
    quicksand: {
      life: 5,
      r: 115,
      slow: 0.3,
      slowHeavy: 0.75,
      slowMage: 0.55,
      dps: 6,
      dpsHeavy: 3,
      dpsMage: 2,
      max: 2,
      gap: 0.3,
      hold: 2.5,
    },
    frog: {
      dur: 1.15,
      R: 150,
      Rmax: 210,
      max: 6,
      hop: 0.42,
      push: [22, 40],
      mage: 0.6,
      mageCd: 3,
      gap: 0.5,
    },
  };

  /* ======================= helpers (same rules as synergies.js) ======================= */
  const prim = p => !p.frag && !p.pellet && !p.eggFrag;
  const NOOWN = {};
  function ready(own, k, gap) {
    const o = own || NOOWN,
      T = o.syn55 || (o.syn55 = {});
    if (T[k] > G.time - gap && T[k] <= G.time) return false;
    T[k] = G.time;
    return true;
  }
  const SGAP = { glug: 0.12, plouf: 0.1, sand: 0.4, croak: 0.25 },
    SLAST = {};
  function sfx1(k) {
    const t = G.time;
    if (SLAST[k] > t - SGAP[k] && SLAST[k] <= t) return;
    SLAST[k] = t;
    sfx(k);
  }
  const isFly = e => !!(EK[e.kind] && EK[e.kind].fly);
  const isBoss = e => !!(EK[e.kind] && (EK[e.kind].boss || EK[e.kind].part));
  const SPR = new Map();
  function spr(key, L, draw) {
    let cv = SPR.get(key);
    if (cv) return cv;
    const sc = 2;
    cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(L * sc);
    const c = cv.getContext('2d');
    c.scale(sc, sc);
    c.translate(L / 2, L / 2);
    draw(c);
    cv.L = L;
    SPR.set(key, cv);
    return cv;
  }
  function eye(c, x, y, r, lx, ly) {
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x, y, r, 0, T2);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = Math.max(1, r * 0.28);
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(x + lx * r * 0.35, y + ly * r * 0.35, r * 0.52, 0, T2);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + lx * r * 0.35 - r * 0.18, y + ly * r * 0.35 - r * 0.2, r * 0.17, 0, T2);
    c.fill();
  }

  // the resistance rule of the game (ccLock, enemies.js): lock, 100 / 70 / 50 %, the holds of the sand and the vortex
  const locked = ccLocked,
    holdF = ccHoldF,
    holdEnd = ccHoldEnd,
    resist = ccResist;

  /* ======================= 2. sounds (the game's synths, spell channel) ======================= */
  {
    const P = () => ({ out: AU.o || AU.sw }),
      nz = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, Object.assign(P(), o)),
      th = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, Object.assign(P(), o)),
      tn = (t, f0, f1, d, v, o) => auTone(t, f0, f1, d, v, Object.assign(P(), o)),
      vr = () => 0.9 + Math.random() * 0.2;
    Object.assign(SFX, {
      // a goldfish nibble under water: a little « blub » going up
      glug: t => {
        const k = vr();
        tn(t, 260 * k, 620 * k, 0.09, 0.12, { w: 'sine' });
        tn(t + 0.07, 340 * k, 760 * k, 0.07, 0.08, { w: 'sine' });
      },
      // the aquarium bursts: a wet splash and a low bloop
      plouf: t => {
        nz(t, 0.35, 'lowpass', 2600, 500, 0.32, { a: 0.01 });
        th(t, 180 * vr(), 60, 0.25, 0.3);
        tn(t + 0.05, 500 * vr(), 220, 0.12, 0.07, { w: 'sine' });
      },
      // pouring sand: a soft hiss sliding down, a thud
      sand: t => {
        nz(t, 0.7, 'bandpass', 5200, 1400, 0.16, { a: 0.05, q: 0.8 });
        th(t + 0.05, 110 * vr(), 45, 0.3, 0.3);
      },
      // a frog: two croaks with a fast wobble
      croak: t => {
        const k = vr();
        tn(t, 190 * k, 150 * k, 0.11, 0.16, { w: 'square', lp: 900, vib: 38, vd: 30 });
        tn(t + 0.16, 230 * k, 160 * k, 0.14, 0.16, { w: 'square', lp: 900, vib: 38, vd: 30 });
      },
    });
    for (const k of ['glug', 'plouf', 'sand', 'croak']) SPELL_SFX.add(k);
  }

  /* ======================= 3. drawings ======================= */
  // ---- goldfish (faces +x), about 34 units long
  function drawGoldfish(c, dk) {
    const B = dk ? '#c06bff' : '#ff8a3d',
      Bd = dk ? '#7c3ad0' : '#e0561c',
      F = dk ? '#e6b8ff' : '#ffd06a';
    c.lineJoin = 'round';
    c.lineWidth = 2.2;
    c.strokeStyle = INK;
    // tail
    c.beginPath();
    c.moveTo(-9, 0);
    c.quadraticCurveTo(-18, -12, -20, -11);
    c.quadraticCurveTo(-15, 0, -20, 11);
    c.quadraticCurveTo(-18, 12, -9, 0);
    c.fillStyle = F;
    c.fill();
    c.stroke();
    // body
    c.beginPath();
    c.ellipse(0, 0, 13, 9, 0, 0, T2);
    c.fillStyle = B;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = Bd;
    c.beginPath();
    c.ellipse(1, 7, 14, 6, 0, 0, T2);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.beginPath();
    c.ellipse(-1, -5, 7, 2.2, -0.1, 0, T2);
    c.fill();
    c.restore();
    c.stroke();
    // top fin
    c.beginPath();
    c.moveTo(-4, -8);
    c.quadraticCurveTo(0, -15, 5, -8.5);
    c.fillStyle = F;
    c.fill();
    c.stroke();
    eye(c, 6.5, -2, 3.4, 1, 0);
    // smile
    c.lineWidth = 1.6;
    c.beginPath();
    c.arc(10, 2.5, 2.2, 0.2, 1.9);
    c.stroke();
  }
  // ---- the frog, origin = feet on the ground, ~60 units wide. jump 0..1 (legs stretched)
  const FROGC = {
    o: { b: '#6fd36a', bd: '#3f9e48', belly: '#d8f7a6', cheek: '#ff9db4', in: '#a8324a' },
    d: { b: '#9a6be0', bd: '#5e3aa8', belly: '#e2d0ff', cheek: '#ff8ad0', in: '#5a1a5a' },
  };
  function drawFrog(c, dk, jump) {
    const P = dk ? FROGC.d : FROGC.o;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    c.strokeStyle = INK;
    c.lineWidth = 2.6;
    // back legs
    for (const s of [-1, 1]) {
      c.beginPath();
      if (jump > 0.5) {
        c.moveTo(s * 14, -12);
        c.quadraticCurveTo(s * 26, -2, s * 22, 6);
        c.lineTo(s * 30, 8);
        c.quadraticCurveTo(s * 18, 12, s * 10, -4);
      } else {
        c.ellipse(s * 19, -9, 11, 8, s * 0.3, 0, T2);
      }
      c.fillStyle = P.bd;
      c.fill();
      c.stroke();
      // foot
      c.beginPath();
      c.ellipse(s * (jump > 0.5 ? 30 : 24), jump > 0.5 ? 8 : -1, 7, 3.2, 0, 0, T2);
      c.fillStyle = P.b;
      c.fill();
      c.stroke();
    }
    // body
    c.beginPath();
    c.ellipse(0, -16, 21, 16, 0, 0, T2);
    c.fillStyle = P.b;
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = P.bd;
    c.beginPath();
    c.ellipse(4, -4, 24, 9, 0, 0, T2);
    c.fill();
    c.fillStyle = P.belly;
    c.beginPath();
    c.ellipse(0, -7, 12, 9, 0, 0, T2);
    c.fill();
    c.restore();
    c.stroke();
    // eye bumps
    for (const s of [-1, 1]) {
      c.beginPath();
      c.arc(s * 10, -30, 8.5, 0, T2);
      c.fillStyle = P.b;
      c.fill();
      c.stroke();
    }
    eye(c, -10, -31, 5.6, 0.3, -0.1);
    eye(c, 10, -31, 5.6, 0.3, -0.1);
    // spots
    c.fillStyle = P.bd;
    c.beginPath();
    c.arc(-13, -18, 2.4, 0, T2);
    c.arc(14, -15, 2, 0, T2);
    c.arc(9, -22, 1.5, 0, T2);
    c.fill();
    // cheeks
    c.fillStyle = P.cheek;
    c.globalAlpha *= 0.8;
    c.beginPath();
    c.ellipse(-14, -14, 3.6, 2.4, 0, 0, T2);
    c.ellipse(14, -14, 3.6, 2.4, 0, 0, T2);
    c.fill();
    c.globalAlpha /= 0.8;
    // mouth: a big smile (open when it croaks mid-jump)
    c.lineWidth = 2.2;
    c.beginPath();
    if (jump > 0.5) {
      c.moveTo(-9, -19);
      c.quadraticCurveTo(0, -9, 9, -19);
      c.closePath();
      c.fillStyle = P.in;
      c.fill();
    } else {
      c.moveTo(-10, -19);
      c.quadraticCurveTo(0, -12, 10, -19);
    }
    c.stroke();
    // front feet
    c.lineWidth = 2.2;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.ellipse(s * 8, jump > 0.5 ? -3 : -1, 5, 3, 0, 0, T2);
      c.fillStyle = P.b;
      c.fill();
      c.stroke();
    }
  }
  // ---- the quicksand pit (origin = ground centre), static part; rx = half width
  function drawPitBase(c, rx, dk) {
    const S = dk
      ? ['#9a74d6', '#5f3f9a', '#c2a6f2', '#2e1c52']
      : ['#e9bf78', '#a8733a', '#f8e2ac', '#6a4018'];
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // the front mound (a light crescent under the lip)
    c.beginPath();
    c.ellipse(0, 4, rx * 1.04, 14, 0, 0, Math.PI);
    c.ellipse(0, 1, rx * 0.97, 9, 0, Math.PI, 0, true);
    c.closePath();
    c.fillStyle = S[2];
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.ellipse(0, 4, rx * 1.04, 14, 0, 0.05, Math.PI - 0.05);
    c.stroke();
    // the hole: its far wall in shade, the sand surface lower and lighter
    c.beginPath();
    c.ellipse(0, 1, rx * 0.97, 9, 0, 0, T2);
    c.fillStyle = S[1];
    c.fill();
    c.beginPath();
    c.ellipse(0, 3.5, rx * 0.9, 7, 0, 0, T2);
    c.fillStyle = S[0];
    c.fill();
    c.beginPath();
    c.ellipse(0, 4, rx * 0.2, 2.2, 0, 0, T2);
    c.fillStyle = S[3];
    c.fill();
    // the far edge: a thin soft line
    c.strokeStyle = 'rgba(29,21,48,.55)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.ellipse(0, 1, rx * 0.97, 9, 0, Math.PI, T2);
    c.stroke();
    // pebbles on the mound
    for (const [x, y, r] of [
      [-0.86, 9, 2.2],
      [-0.42, 14, 1.8],
      [0.3, 14.5, 2],
      [0.8, 10, 2.2],
    ]) {
      c.beginPath();
      c.arc(x * rx, y, r, 0, T2);
      c.fillStyle = S[1];
      c.fill();
    }
  }
  // ---- a little hourglass (icon art), centred, ~40 units tall
  function drawHourglass(c, s, sand) {
    c.save();
    c.scale(s, s);
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-12, -18);
    c.lineTo(12, -18);
    c.quadraticCurveTo(12, -6, 2, 0);
    c.quadraticCurveTo(12, 6, 12, 18);
    c.lineTo(-12, 18);
    c.quadraticCurveTo(-12, 6, -2, 0);
    c.quadraticCurveTo(-12, -6, -12, -18);
    c.closePath();
    c.fillStyle = 'rgba(220,245,255,.55)';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#e8c07a';
    c.fillRect(-12, -10 + sand * 6, 24, 9);
    c.beginPath();
    c.moveTo(-12, 18);
    c.lineTo(0, 8 - sand * 4);
    c.lineTo(12, 18);
    c.fill();
    c.restore();
    c.stroke();
    c.fillStyle = '#a0632e';
    c.fillRect(-15, -22, 30, 5);
    c.fillRect(-15, 17, 30, 5);
    c.strokeRect(-15, -22, 30, 5);
    c.strokeRect(-15, 17, 30, 5);
    c.restore();
  }
  // ---- a potion bottle (icon art)
  function drawPotion(c, s) {
    c.save();
    c.scale(s, s);
    c.lineJoin = 'round';
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-5, -20);
    c.lineTo(5, -20);
    c.lineTo(5, -9);
    c.arc(0, 5, 15, -Math.PI / 2 + 0.35, Math.PI * 1.5 - 0.35);
    c.closePath();
    c.fillStyle = 'rgba(220,245,255,.6)';
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#7cf27c';
    c.fillRect(-16, 0, 32, 22);
    c.fillStyle = '#3fbf4a';
    c.fillRect(-16, 12, 32, 10);
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath();
    c.ellipse(-7, -1, 2.5, 6, 0.3, 0, T2);
    c.fill();
    c.restore();
    c.stroke();
    c.fillStyle = '#b07a46';
    c.fillRect(-6, -26, 12, 7);
    c.strokeRect(-6, -26, 12, 7);
    c.restore();
  }

  /* ---- medallion painters (120 units, centre 0,0, over the dark disc) ---- */
  // medallions (registered in SYNMED at the end of this section)
  const MED = {};
  MED.aquarium = c => {
    const R = 36;
    c.save();
    c.translate(0, 4);
    // water in the bubble
    c.save();
    c.beginPath();
    c.arc(0, 0, R, 0, T2);
    c.clip();
    c.fillStyle = 'rgba(110,190,255,.55)';
    c.beginPath();
    c.moveTo(-R, -4);
    for (let x = -R; x <= R; x += 6) c.lineTo(x, -4 + Math.sin(x * 0.25) * 3);
    c.lineTo(R, R);
    c.lineTo(-R, R);
    c.fill();
    c.fillStyle = 'rgba(60,140,230,.4)';
    c.fillRect(-R, 18, 2 * R, 20);
    // a sleepy slime trapped in it
    c.fillStyle = '#7ce06a';
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(-18, 26);
    c.quadraticCurveTo(-20, 2, 0, 0);
    c.quadraticCurveTo(20, 2, 18, 26);
    c.closePath();
    c.fill();
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-9, 12);
    c.lineTo(-4, 14);
    c.moveTo(9, 12);
    c.lineTo(4, 14);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 20, 3, 3.5, 0, 0, T2);
    c.fillStyle = INK;
    c.fill();
    c.restore();
    // bubble rim + shine
    c.strokeStyle = 'rgba(225,250,255,.95)';
    c.lineWidth = 3.2;
    c.beginPath();
    c.arc(0, 0, R, 0, T2);
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    c.beginPath();
    c.arc(0, 0, R + 2, 0, T2);
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,.8)';
    c.beginPath();
    c.ellipse(-16, -20, 7, 4, -0.6, 0, T2);
    c.fill();
    // the goldfish nibbling
    c.save();
    c.translate(-12, -14);
    c.rotate(0.35);
    drawGoldfish(c, false);
    c.restore();
    // small bubbles
    c.strokeStyle = 'rgba(230,250,255,.9)';
    c.lineWidth = 1.8;
    for (const [x, y, r] of [
      [10, -24, 3],
      [16, -32, 2.2],
      [26, -40, 3.4],
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, T2);
      c.stroke();
    }
    c.restore();
  };
  MED.quicksand = c => {
    c.save();
    c.translate(0, 22);
    drawPitBase(c, 46, false);
    // a goblin sinking: half a head, big worried eyes, one little hand waving
    c.save();
    c.beginPath();
    c.rect(-60, -80, 120, 84);
    c.clip();
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.lineJoin = 'round';
    c.fillStyle = '#8fd65a';
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(-8 + s * 11, -10);
      c.lineTo(-8 + s * 23, -17);
      c.lineTo(-8 + s * 12, -3);
      c.closePath();
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.ellipse(-8, 2, 14, 15, 0, Math.PI, 0);
    c.closePath();
    c.fill();
    c.stroke();
    eye(c, -13, -6, 4, 0, -0.6);
    eye(c, -3, -6, 4, 0, -0.6);
    // the arm
    c.beginPath();
    c.moveTo(20, 4);
    c.lineTo(24, -16);
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = '#8fd65a';
    c.lineWidth = 3;
    c.stroke();
    c.strokeStyle = INK;
    c.lineWidth = 2.2;
    c.fillStyle = '#8fd65a';
    c.beginPath();
    c.arc(25, -19, 5, 0, T2);
    c.fill();
    c.stroke();
    c.restore();
    // motion marks of the waving hand
    c.strokeStyle = '#fff';
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(33, -26);
    c.lineTo(37, -30);
    c.moveTo(35, -18);
    c.lineTo(40, -19);
    c.stroke();
    // the stream of sand from the hourglass
    c.fillStyle = '#e8c07a';
    c.beginPath();
    for (let k = 0; k < 7; k++) {
      const y = -46 + k * 6;
      c.moveTo(-7, y);
      c.arc(-8 + (k % 2) * 1.5, y, 1.7, 0, T2);
    }
    c.fill();
    c.restore();
    c.save();
    c.translate(-8, -36);
    drawHourglass(c, 0.55, 0.6);
    c.restore();
  };
  MED.frog = c => {
    // the hop trail: boing, boing
    c.strokeStyle = '#ffa7c4';
    c.lineWidth = 3.4;
    c.lineCap = 'round';
    c.setLineDash([2, 6]);
    c.beginPath();
    c.moveTo(-50, 32);
    c.quadraticCurveTo(-38, 2, -26, 30);
    c.quadraticCurveTo(-12, -6, 0, 22);
    c.stroke();
    c.setLineDash([]);
    c.save();
    c.translate(14, 30);
    c.scale(0.95, 0.95);
    drawFrog(c, false, 0);
    c.restore();
    c.save();
    c.translate(-26, -22);
    c.rotate(-0.5);
    drawPotion(c, 0.8);
    c.restore();
    // drops + « Coâ »
    c.fillStyle = '#7cf27c';
    c.strokeStyle = INK;
    c.lineWidth = 1.4;
    for (const [x, y, r] of [
      [-8, -18, 3],
      [2, -10, 2.4],
    ]) {
      c.beginPath();
      c.arc(x, y, r, 0, T2);
      c.fill();
      c.stroke();
    }
    c.fillStyle = '#fff';
    c.font = '900 15px Nunito, sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 3.5;
  };

  /* ======================= 4. Sables mouvants: the pit zone ======================= */
  const QS = BAL.quicksand;
  SYNX.zup.qsand = (z, dt) => {
    z.bub -= dt;
    if (z.bub <= 0 && z.l > 0.4) {
      z.bub = rnd(0.25, 0.5);
      part(
        'dot',
        z.x + rnd(-z.r, z.r) * 0.6,
        GROUND - 2,
        rnd(-10, 10),
        -50,
        0.5,
        rnd(2, 4),
        z.dk ? '#d9c4ff' : '#f6dca0'
      );
    }
    // the sand stream from the sky, the first half second
    const age = z.ml - z.l;
    if (age < 0.45 && Math.random() < 0.8)
      part(
        'dot',
        z.x + rnd(-6, 6),
        GROUND - rnd(60, 260),
        0,
        600,
        0.35,
        rnd(2, 4),
        z.dk ? '#b394ec' : '#e8c07a',
        {
          g: 600,
        }
      );
  };
  const PITL = QS.r * 2 + 16;
  ZONE_ART.qsand = (z, t) => {
    const age = z.ml - z.l,
      g = Math.min(1, age / 0.35),
      sx = g < 1 ? g * (1.12 - 0.12 * g) : 1;
    const cv = spr('pit' + (z.dk ? 1 : 0), PITL, c => drawPitBase(c, QS.r, z.dk));
    ctx.save();
    ctx.scale(sx, 1);
    ctx.drawImage(cv, -PITL / 2, -PITL / 2, PITL, PITL);
    // two swirl arms of darker sand turning into the middle (one path of small dashes)
    ctx.fillStyle = z.dk ? '#3a2466' : '#8a5a26';
    ctx.beginPath();
    const rot = t * 2.4 + z.seed;
    for (let arm = 0; arm < 2; arm++)
      for (let i = 0; i < 9; i++) {
        const a = rot + arm * Math.PI + i * 0.42,
          rr = QS.r * (0.86 - i * 0.085),
          x = Math.cos(a) * rr,
          y = 3.5 + Math.sin(a) * rr * 0.075;
        ctx.moveTo(x + 3.4, y);
        ctx.ellipse(x, y, 3.4, 1.3, 0, 0, T2);
      }
    ctx.fill();
    ctx.restore();
  };
  // (qsand is in FRONTZ, render.js)

  // zoneFx (enemies.js) hands its speed factor sf: the pit slows and hurts ground monsters, and marks them as sinking
  function sand(e, dt, isMage, sf) {
    if (e.dead) return sf;
    for (const z of G.zones) {
      if (z.t !== 'qsand' || z.l < 0.3) continue;
      if (isMage && z.own === e.wz) continue;
      if (!isMage && z.own && e.wz === z.own) continue;
      if (Math.abs(e.x - z.x) > z.r + (e.w || 40) * 0.2 || e.y < GROUND - 30 || isFly(e)) continue;
      const hv = !isMage && heavy(e),
        res = !isMage && !hv && locked(e, 'qsand'); // (climbed out not long ago: walks on top, like a heavy one)
      sf *= isMage ? QS.slowMage : hv || res ? QS.slowHeavy : QS.slow;
      dmgEnemy(e, (isMage ? QS.dpsMage : hv ? QS.dpsHeavy : QS.dps) * dt, null, true);
      e.qsIn = G.time;
      if (!hv && !res) {
        e.qsF = G.time;
        if (!isMage) {
          e.qsAcc = (e.qsAcc || 0) + dt;
          if (e.qsAcc >= holdF(e, 'qsand', QS.hold)) {
            // held long enough (2.5 s, then 70 %, 50 %): it pulls itself out and is not caught again for CC_LOCK s
            e.qsAcc = 0;
            holdEnd(e, 'qsand');
            e.sink = Math.min(e.sink || 0, 0.5);
            resist(e, 'Hop ! Sorti !');
          }
        }
      }
      break; // (two pits do not stack)
    }
    return sf;
  }

  /* ======================= 5. Potion crapaud ======================= */
  const FB = BAL.frog;
  function frogify(e, own, dk) {
    if (e.dead || e.ko) return false;
    if (e.kind === 'mage') {
      if (e.frogCd > G.time) return false;
      e.frogCd = G.time + FB.mageCd;
      e.frogT = FB.mage;
      e.stun = Math.max(e.stun || 0, FB.mage);
    } else {
      if (heavy(e) || isBoss(e) || e.frogT > 0) return false;
      if (e.ccImm > 0 || locked(e, 'frogT') || locked(e, 'stun')) {
        resist(e);
        return false;
      }
      e.frogT = FB.dur; // (ccLock shortens a repeated frog: 100 / 70 / 50 %)
      e.frogX0 = e.frogX1 = e.x;
      e.frogY = e.y;
      e.frogH = 0.6;
      e.frogFly = isFly(e);
      const ox = own && own.x != null ? own.x : 0;
      e.frogDir = e.x >= ox ? 1 : -1;
    }
    e.frogDk = !!dk;
    e.frogN = 0;
    burst(e.x, e.y - (e.h || 60) / 2, dk ? '#c39bff' : '#9dff8a', 14, 220, 'spark', 5);
    return true;
  }
  function frogStep(e, dt) {
    e.frogT -= dt;
    if (e.dead || (e.kind !== 'mage' && e.ccImm > 0)) e.frogT = 0;
    if (e.kind === 'mage') return frogEnd(e);
    e.stun = Math.max(e.stun || 0, 0.05); // (no walking, no biting; the game's anti-lock still counts it)
    e.vx = 0;
    e.frogH += dt / FB.hop;
    if (e.frogH >= 1) {
      e.frogH -= 1;
      e.frogN++;
      e.frogX0 = e.frogX1;
      e.frogX1 = clamp(e.frogX0 + e.frogDir * rnd(FB.push[0], FB.push[1]), 40, W - 40);
    }
    const h = Math.min(1, e.frogH);
    e.x = e.frogX0 + (e.frogX1 - e.frogX0) * h;
    if (e.frogFly) {
      e.frogY += (GROUND - e.frogY) * Math.min(1, dt * 7);
      e.y = e.frogY;
    }
    frogEnd(e);
  }
  let poufT = -1;
  function frogEnd(e) {
    if (e.frogT > 0) return;
    e.frogT = 0;
    if (!e.dead) {
      burst(e.x, e.y - (e.h || 60) / 2, '#ffffff', 12, 200, 'spark', 5);
      if (e.kind !== 'mage' && !(poufT > G.time - 0.3 && poufT <= G.time)) {
        poufT = G.time; // (several frogs turning back at once: one « Pouf ! »)
        txt(e.x, e.y - (e.h || 60) - 20, 'Pouf !', '#e9ffd8', 20);
      }
    }
  }
  const FROGL = 84;
  function drawFrogE(e) {
    const mage = e.kind === 'mage',
      s = clamp(((mage ? 70 : e.bw || e.w) * 1.2) / 60, 0.85, 1.5),
      h = mage ? 0 : Math.min(1, e.frogH),
      air = Math.sin(Math.PI * h),
      jump = air > 0.25 ? 1 : 0,
      hopY = air * (14 + (e.frogN % 2 ? 10 : 0)) * s, // (one small hop, one big hop: boing, BOING)
      sq = jump ? 1 : 1 + 0.06 * Math.sin(G.time * 14),
      cv = spr('frog' + (e.frogDk ? 1 : 0) + jump, FROGL, c => {
        c.translate(0, 26);
        drawFrog(c, e.frogDk, jump);
      });
    ctx.save();
    ctx.translate(e.x, e.y - hopY);
    // shadow on the ground
    ctx.globalAlpha *= 0.25;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(0, hopY, 24 * s * (1 - air * 0.3), 5 * s, 0, 0, T2);
    ctx.fill();
    ctx.globalAlpha /= 0.25;
    ctx.scale(s * (e.frogDir < 0 ? -1 : 1) * sq, s * (2 - sq));
    ctx.drawImage(cv, -FROGL / 2, -FROGL / 2 - 26, FROGL, FROGL);
    if (mage) {
      // the wizard's hat on the frog: you still know who it is
      ctx.fillStyle = (e.wz && e.wz.robe) || '#6b4cff';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-14, -36);
      ctx.lineTo(14, -36);
      ctx.lineTo(3, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ======================= 6. Aquarium ======================= */
  const AQ = BAL.aquarium;
  function aquaStep(e, dt) {
    if (e.bubble > 0 && !e.dead) {
      const mage = e.kind === 'mage';
      e.aqAge += dt;
      e.aqBite = Math.max(0, e.aqBite - dt);
      if (mage && e.aqAge > AQ.mageMax) return;
      e.aqCd -= dt;
      if (e.aqCd <= 0) {
        e.aqCd = AQ.every;
        e.aqBite = 0.16;
        // (the name shows at the first bite: only for an aquarium that really started — a locked bubble pops at once)
        if (e.aqN === 0) txt(e.x, e.y - e.h - 30, 'Aquarium !', '#9fe3ff', 22);
        dmgEnemy(e, mage ? AQ.biteMage : AQ.bite, e.x, e.aqN++ % 2 === 1);
        sfx1('glug');
        part(
          'dot',
          e.x + rnd(-10, 10),
          e.y - e.h / 2,
          rnd(-15, 15),
          -90,
          0.6,
          rnd(2, 4),
          '#dff8ff'
        );
      }
      return;
    }
    // the bubble has popped (or the monster is gone): PLOUF, a splash on the neighbours
    const x = e.x,
      y = e.y - (e.h || 60) / 2,
      own = e.aqOwn;
    e.aqT = null;
    for (const o of G.enemies) {
      if (o === e || !isFoe(o, own)) continue;
      // the water falls down: everybody under the bubble (or next to it) gets wet
      if (Math.abs(o.x - x) < AQ.R + (o.w || 40) / 2 && o.y > y - 80) {
        dmgEnemy(o, o.kind === 'mage' ? AQ.splashMage : heavy(o) ? AQ.splashHeavy : AQ.splash, o.x);
        if (o.burn > 0 && !e.aqDk) o.burn = Math.min(o.burn, 0.3);
      }
    }
    for (let i = 0; i < 18; i++)
      part(
        'drop',
        x,
        y,
        rnd(-260, 260),
        rnd(-380, -60),
        1,
        rnd(3, 6),
        e.aqDk ? '#c39bff' : '#7fd6ff',
        { g: 1000 }
      );
    txt(x, y - 40, 'PLOUF !', '#9fe3ff', 26);
    sfx1('plouf');
  }
  // drawn over the bubble: water in its lower half, the goldfish swimming around and nibbling
  function drawAqua(e) {
    const mage = e.kind === 'mage',
      hh = mage ? 140 : e.h,
      ww = mage ? 70 : e.w,
      r = Math.max(ww, hh) * 0.7,
      t = G.time,
      fill = Math.min(1, e.aqAge / 0.3);
    ctx.save();
    ctx.translate(e.x, e.y - hh / 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.5, 0, T2);
    ctx.clip();
    const top = r - fill * r * 1.15;
    ctx.fillStyle = e.aqDk ? 'rgba(160,90,240,.45)' : 'rgba(60,150,255,.46)';
    ctx.beginPath();
    ctx.moveTo(-r, top);
    for (let x = -r; x <= r + 1; x += r / 4) ctx.lineTo(x, top + Math.sin(x * 0.12 + t * 5) * 3);
    ctx.lineTo(r, r);
    ctx.lineTo(-r, r);
    ctx.fill();
    ctx.restore();
    // the goldfish: circles around the monster, darts in for the bite
    const a = t * 3.2 + (e.aqSeed || 0),
      rr = r * (e.aqBite > 0 ? 0.32 : 0.62),
      fx = Math.cos(a) * rr,
      fy = Math.sin(a) * rr * 0.55 + r * 0.12,
      fs = clamp(r / 38, 0.8, 1.3),
      fcv = spr('gfish' + (e.aqDk ? 1 : 0), 48, c => drawGoldfish(c, e.aqDk));
    ctx.translate(fx, fy);
    const dir = -Math.sin(a) >= 0 ? 1 : -1; // (swims along its circle)
    ctx.scale(dir * fs, fs);
    ctx.drawImage(fcv, -24, -24, 48, 48);
    ctx.restore();
  }

  /* ======================= 7. hooks called by the game ======================= */
  // hitEnemy (projectiles.js), after the hit: the aquarium starts in a (new, not locked) bubble
  function hit(e, p) {
    const S = p.spec && p.spec.syn;
    if (
      S &&
      S.has('aquarium') &&
      prim(p) &&
      !e.dead &&
      !(e.bubble > 0.05) &&
      e.kind !== 'mage' &&
      !heavy(e) &&
      locked(e, 'bubble')
    )
      resist(e); // (the game's bubble lock: no aquarium either)
    if (
      S &&
      S.has('aquarium') &&
      prim(p) &&
      e.bubble > 0.05 &&
      !e.dead &&
      !(e.aqT > 0) &&
      !(locked(e, 'bubble') && !(e.ccA && e.ccA.bubble))
    ) {
      e.aqT = 1;
      e.aqOwn = p.owner;
      e.aqDk = !!p.spec.dark;
      e.aqCd = 0.12;
      e.aqAge = 0;
      e.aqBite = 0;
      e.aqN = 0;
      e.aqSeed = Math.random() * T2;
    }
  }
  // upEnemy (enemies.js), after the step: the frog, the aquarium, the sinking, and the decay of the vortex meter
  function step(e, dt) {
    if (e.frogT > 0) frogStep(e, dt);
    if (e.aqT > 0) aquaStep(e, dt);
    // sinking into the quicksand (eased, purely visual: the pit already slows them in zoneFx)
    if (e.qsAcc > 0 && e.qsIn !== G.time) e.qsAcc = Math.max(0, e.qsAcc - dt * 0.5);
    const tg = e.qsF === G.time && !e.dead ? 1 : 0;
    if (tg || e.sink > 0) e.sink = clamp((e.sink || 0) + (tg ? dt * 2.2 : -dt * 3), 0, 1);
    if (e.vacAcc > 0 && e.vacIn !== G.time) e.vacAcc = Math.max(0, e.vacAcc - dt * 0.5); // (0.5/s like ccAcc)
  }
  // drawEnemy (render.js): a frog instead of the monster, the monster sunk into the sand, the water of the aquarium;
  // body(e) is the game's drawing of the monster
  function drawFoe(e, body) {
    if (e.frogT > 0 && !e.dead) {
      drawFrogE(e);
      if (e.netT > 0) SYNX.netDraw(e);
      return;
    }
    if (e.sink > 0.01 && !e.dead) {
      const dep = Math.min((e.h || 60) * 0.42, 44) * e.sink;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-400, -2000, W + 800, GROUND + 2004);
      ctx.clip();
      ctx.translate(0, dep);
      body(e);
      ctx.restore();
    } else body(e);
    if (e.aqT > 0 && e.bubble > 0 && !e.dead) drawAqua(e);
  }

  // end0 (projectiles.js), right after SYNX.end: the quicksand pit and the frogs
  function end(p, x, y) {
    const k = p.spec,
      S = k.syn,
      own = p.owner;
    if (S.has('quicksand') && prim(p) && ready(own, 'qsand', QS.gap)) {
      let mine = 0,
        old = null;
      for (const z of G.zones)
        if (z.t === 'qsand' && z.own === own && z.l > 0.3) {
          mine++;
          if (!old || z.l < old.l) old = z;
        }
      if (mine >= QS.max && old) old.l = 0.3;
      const px = clamp(x, 60, W - 60);
      G.zones.push({
        t: 'qsand',
        x: px,
        y: GROUND,
        r: QS.r,
        l: QS.life,
        ml: QS.life,
        own,
        dk: !!k.dark,
        bub: 0.2,
        seed: rnd(0, T2),
      });
      burst(px, GROUND - 8, k.dark ? '#b394ec' : '#e8c07a', 14, 240, 'chunk', 4);
      G.shake = Math.max(G.shake || 0, 4);
      sfx1('sand');
      if (ready(own, 'qsTxt', 1.5)) txt(px, GROUND - 70, 'Sables mouvants !', '#f6dca0', 24);
    }
    if (S.has('frog') && prim(p) && ready(own, 'frog', FB.gap)) {
      const L = LV(k, 'potion'),
        R = Math.min(FB.Rmax, Math.max(FB.R, L >= 2 ? 210 : 115)),
        list = [];
      for (const e of G.enemies) {
        if (!isFoe(e, own)) continue;
        const d = Math.hypot(e.x - x, e.y - (e.h || 60) / 2 - y);
        if (d < R + (e.rad || 20)) list.push([d, e]);
      }
      list.sort((a, b) => a[0] - b[0]);
      let n = 0;
      for (const [, e] of list) {
        if (n >= FB.max) break;
        if (frogify(e, own, k.dark)) n++;
      }
      if (n) {
        sfx1('croak');
        txt(clamp(x, 60, W - 60), Math.min(y, GROUND - 40) - 50, 'Coâ !', '#b6ff9a', 30);
      }
    }
  }

  /* ======================= 7b. resistance for the Aspirateur à fantômes (synergies.js ZUP.vac) ======================= */
  // (the Lance-filet check is in SYNX.netHit.) The vortex holds by pulling. A monster pulled for a whole vortex (2.6 s)
  // breaks free and is only pulled at 25 % for CC_LOCK s (it still takes the damage); the next full pull lasts 70 %,
  // then 50 %. vacPre() runs before the step of the vortex, vacPost(z, dt) after it.
  const VX = [];
  function vacPre() {
    VX.length = 0;
    for (const e of G.enemies) if (locked(e, 'vac')) VX.push(e, e.x, e.y);
  }
  function vacPost(z, dt) {
    for (let i = 0; i < VX.length; i += 3) {
      const e = VX[i];
      e.x = VX[i + 1] + (e.x - VX[i + 1]) * 0.25;
      e.y = VX[i + 2] + (e.y - VX[i + 2]) * 0.25;
    }
    for (const e of G.enemies) {
      if (e.kind === 'mage' || heavy(e) || !isFoe(e, z.own) || locked(e, 'vac')) continue;
      if (Math.hypot(z.x - e.x, z.y - (e.y - e.h / 2)) > z.r + e.rad) continue;
      e.vacAcc = (e.vacAcc || 0) + dt;
      e.vacIn = G.time;
      if (e.vacAcc >= holdF(e, 'vac', 2.6)) {
        e.vacAcc = 0;
        holdEnd(e, 'vac');
        resist(e, 'Résiste !');
      }
    }
  }

  /* ======================= 8. medallions (SYNX draws the grimoire entry and the discovery medal) ======================= */
  for (const id in MED) SYNMED.register(id, MED[id]);

  return { hit, step, drawFoe, end, sand, vacPre, vacPost };
})();
