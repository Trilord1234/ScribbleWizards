/* Scribble Wizards — synergies.js
   The six newer synergies (31 -> 37: Plante carnivore, Anguille électrique, Feu d'artifice, Aspirateur à fantômes, Pop-corn, Lance-filet): drawings, zones, hooks called by the game code, the medal and the grimoire recipes. */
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
  const NEWID = new Set(['chomp', 'eel', 'fwork', 'vacuum', 'popcorn', 'net']);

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
      PIC[id](c);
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
        e.x += (dx / (d + 1)) * pw;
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
        x: clamp(x, 60, W - 60),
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
    if (!NEWID.has(id)) return;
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
  // top right, and for the six newer ones a medal (grey until found) and a « NOUVEAU » tag. The CSS is in the style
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
      if (NEWID.has(s.id)) {
        d.prepend(img(picURL(s.id), on ? s.n : ''));
        d.firstChild.className = 'synv';
        d.classList.add('hasv');
        if (!on) {
          const n = document.createElement('span');
          n.className = 'synnew';
          n.textContent = 'NOUVEAU';
          d.append(n);
        }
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
