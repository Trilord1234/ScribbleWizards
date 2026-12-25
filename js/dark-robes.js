/* Scribble Wizards — dark-robes.js
   5.1.2: the costumes of the Mage noir (list, who owns them, drawing). */
/* ---------- dark robes ---------- */
// The costumes of the Mage noir (5.1.2): his own, never worn by the white mage (whose robes are SKINS, adventure.js).
// Two come with his power; each bonus robe won also gives its dark version (of: the robe). Saved as w.dskin.
// Drawn by drawWizard0 (render.js) in the wizard's frame: the hem at y = 0, the shoulders at -74, the head at -92, facing +x:
//   back   behind the cape and the body            decor   on the robe (clipped to it)
//   head   instead of the horned hood              staff   the top of his staff, at (60, 0) along the arm
//   aura   around him
const DSKINS = {
  os: {
    n: 'Costume de squelette',
    ic: '💀',
    c: '#17131f',
    cape: '#0d0a14',
    trim: '#f2ead6',
    cuff: '#f2ead6',
    hand: '#f2ead6',
    ink: '#f2ead6',
  },
  vampire: {
    n: 'Comte Vampire',
    ic: '🦇',
    c: '#241226',
    cape: '#8a1030',
    trim: '#d8324e',
    cuff: '#ffffff',
    hand: '#e6def0',
  },
  ronces: {
    n: 'Épouvantail citrouille',
    ic: '🎃',
    c: '#4a3a22',
    cape: '#2c4a26',
    trim: '#e88a24',
    cuff: '#e8c65a',
    hand: '#e8c65a',
    of: 'mousse',
  },
  glas: {
    n: 'Roi des glaces maudites',
    ic: '🧊',
    c: '#17424c',
    cape: '#0c2a34',
    trim: '#8fffe0',
    cuff: '#d9fff5',
    hand: '#a8e8dc',
    of: 'givre',
  },
  demon: {
    n: 'Démon de braise',
    ic: '😈',
    c: '#4a0f14',
    cape: '#1c0508',
    trim: '#ff7a2a',
    cuff: '#ff7a2a',
    hand: '#d8432e',
    of: 'magma',
  },
  neant: {
    n: 'Seigneur du trou noir',
    ic: '🕳️',
    c: '#0c0820',
    cape: '#05030e',
    trim: '#ff9a50',
    cuff: '#ff9a50',
    hand: '#b48cff',
    of: 'cosmos',
  },
  dechu: {
    n: 'Ange déchu',
    ic: '🪶',
    c: '#3a3848',
    cape: '#1c1b26',
    trim: '#c9ccdc',
    cuff: '#c9ccdc',
    hand: '#d8d4e4',
    of: 'celeste',
  },
  oeil: {
    n: 'Œil du Dévoreur',
    ic: '👁️',
    c: '#2a0f3e',
    cape: '#160722',
    trim: '#ff5aa8',
    cuff: '#ff5aa8',
    hand: '#9a6ad0',
    of: 'devore',
  },
};
const dskOwned = k =>
  !!DSKINS[k] && darkUnlocked() && (!DSKINS[k].of || !!(ADV.robes || {})[DSKINS[k].of]);
// the costume a dark wizard wears, or null (the plain hooded robe, trimmed with his colour)
const dSkin = w => (w && w.dark && w.dskin && dskOwned(w.dskin) ? w.dskin : null);
const DKROBE = (function () {
  const OL = '#140a1e';
  let c = null;
  const fi = (col, lw = 2) => {
    c.fillStyle = col;
    c.fill();
    if (lw) {
      c.lineWidth = lw;
      c.strokeStyle = OL;
      c.lineJoin = c.lineCap = 'round';
      c.stroke();
    }
  };
  const st = (col, lw) => {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineJoin = c.lineCap = 'round';
    c.stroke();
  };
  const el = (x, y, rx, ry, r) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry == null ? rx : ry, r || 0, 0, TAU);
  };
  const po = (...p) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.closePath();
  };
  const li = (...p) => {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  };
  const lit = (x, y, r, col, blur = 10) => {
    c.save();
    c.shadowColor = col;
    c.shadowBlur = glowOn() ? blur : 0;
    c.fillStyle = col;
    el(x, y, r[0], r[1], r[2] || 0);
    c.fill();
    c.restore();
  };
  const halo = (x, y, r, rgb, a) => {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    el(x, y, r);
    c.fill();
    c.restore();
  };
  const body = () => {
    c.beginPath();
    c.moveTo(-35, 0);
    c.quadraticCurveTo(-23, -40, -15, -74);
    c.lineTo(15, -74);
    c.quadraticCurveTo(23, -40, 35, 0);
    c.closePath();
  };
  const hem = (f, n = 6) => {
    for (let i = 0; i < n; i++) f(-30 + (i * 60) / (n - 1), i);
  };
  // a deep hood: its outside and the dark inside of it
  const hood = (col, ins = '#07040d') => {
    c.beginPath();
    c.moveTo(-24, -68);
    c.quadraticCurveTo(-27, -118, 1, -124);
    c.quadraticCurveTo(28, -119, 24, -68);
    c.quadraticCurveTo(0, -60, -24, -68);
    c.closePath();
    fi(col, 2.5);
    el(4, -92, 15, 18);
    fi(ins, 1.5);
  };
  const R = {};
  /* ----- the skeleton ----- */
  R.os = {
    decor(t) {
      c.beginPath();
      c.moveTo(0, -70);
      c.lineTo(0, -28);
      st('#f2ead6', 4.5);
      for (let i = 0; i < 4; i++) {
        const y = -64 + i * 9,
          w = 12 - Math.abs(i - 1) * 1.5;
        for (const s of [-1, 1]) {
          c.beginPath();
          c.moveTo(0, y);
          c.quadraticCurveTo(s * w, y - 2, s * w * 1.05, y + 6);
          st('#f2ead6', 3.4);
        }
      }
      c.beginPath();
      c.moveTo(-11, -28);
      c.quadraticCurveTo(-9, -19, 0, -21);
      c.quadraticCurveTo(9, -19, 11, -28);
      c.quadraticCurveTo(0, -31, -11, -28);
      c.closePath();
      fi('#f2ead6', 0);
      el(-5, -25, 2.2);
      fi('#17131f', 0);
      el(5, -25, 2.2);
      fi('#17131f', 0);
      for (const s of [-1, 1]) {
        li(s * 8, -17, s * 13, -3);
        st('#f2ead6', 4.5);
        el(s * 7.6, -17, 3.2);
        fi('#f2ead6', 0);
        el(s * 13.4, -3, 3.4);
        fi('#f2ead6', 0);
      }
    },
    head(t, eye) {
      hood('#231d30', '#0a0710');
      el(4, -95, 14.5, 14);
      fi('#f6efdc', 2.2);
      c.beginPath();
      c.moveTo(-4, -84);
      c.lineTo(-3, -75);
      c.quadraticCurveTo(5, -72, 12, -75);
      c.lineTo(13, -84);
      c.closePath();
      fi('#f6efdc', 2);
      el(-1, -95, 4.6, 5.2);
      fi('#160c22', 0);
      el(10.5, -95, 4.2, 4.9);
      fi('#160c22', 0);
      po(5, -89, 3, -85, 7, -85);
      fi('#160c22', 0);
      lit(-0.6, -95, [1.9, 1.9], eye);
      lit(10.8, -95, [1.8, 1.8], eye);
      for (const x of [0, 4, 8]) {
        li(x, -81, x, -75.5);
        st('#160c22', 1.3);
      }
      li(-3, -81, 12, -81);
      st('#160c22', 1.3);
      // a crown of bones
      for (let i = 0; i < 5; i++) {
        const x = -13 + i * 8.5,
          y = -112 - (i === 2 ? 5 : 0),
          h = i === 2 ? 20 : 14;
        li(x, y, x + (i - 2) * 1.8, y - h);
        st(OL, 7);
        li(x, y, x + (i - 2) * 1.8, y - h);
        st('#f2ead6', 4);
        for (const d of [-2, 2]) {
          el(x + (i - 2) * 1.8 + d, y - h - 1, 2.8);
          fi('#f2ead6', 1.2);
        }
      }
      c.beginPath();
      c.moveTo(-18, -110);
      c.quadraticCurveTo(4, -120, 25, -110);
      st(OL, 9);
      c.beginPath();
      c.moveTo(-18, -110);
      c.quadraticCurveTo(4, -120, 25, -110);
      st('#d9cfae', 5.5);
    },
    staff(col) {
      el(60, 0, 9, 8);
      fi('#f6efdc', 2);
      po(54, 6, 66, 6, 64, 11, 56, 11);
      fi('#f6efdc', 1.6);
      lit(57, -1, [2.2, 2.4], col, 14);
      lit(63.4, -1, [2.2, 2.4], col, 14);
    },
  };
  /* ----- the vampire ----- */
  R.vampire = {
    decor(t) {
      po(-9, -74, 9, -74, 6, -30, 0, -24, -6, -30);
      fi('#f8f4ff', 1.2);
      po(-13, -74, -6, -74, -2, -34, -12, -44);
      fi('#8a1030', 1.2);
      po(13, -74, 6, -74, 2, -34, 12, -44);
      fi('#8a1030', 1.2);
      for (const y of [-52, -43]) {
        el(0, y, 1.5);
        fi('#d9b04a', 0.8);
      }
      c.fillStyle = '#d8324e';
      c.fillRect(-26, -26, 52, 4.5);
      hem((x, i) => {
        c.beginPath();
        c.moveTo(x - 6, 1);
        c.quadraticCurveTo(x, -9, x + 6, 1);
        c.closePath();
        fi('#d8324e', 0);
      }, 6);
    },
    head(t, eye) {
      // the great collar, open behind the head
      c.beginPath();
      c.moveTo(-15, -70);
      c.quadraticCurveTo(-30, -92, -31, -118);
      c.quadraticCurveTo(-16, -108, -6, -84);
      c.lineTo(12, -80);
      c.quadraticCurveTo(22, -96, 33, -104);
      c.quadraticCurveTo(32, -84, 17, -70);
      c.closePath();
      fi('#1a0c1c', 2.4);
      c.beginPath();
      c.moveTo(-13, -74);
      c.quadraticCurveTo(-24, -92, -27, -110);
      c.quadraticCurveTo(-14, -98, -6, -80);
      c.closePath();
      fi('#c4203e', 0);
      c.beginPath();
      c.moveTo(14, -74);
      c.quadraticCurveTo(22, -90, 29, -98);
      c.quadraticCurveTo(28, -84, 16, -73);
      c.closePath();
      fi('#c4203e', 0);
      po(-11, -94, -20, -102, -10, -84);
      fi('#e6def0', 1.8);
      el(3, -92, 14.5, 15.5);
      fi('#eee8f6', 2.2);
      // slick hair and its point on the forehead
      c.beginPath();
      c.moveTo(-12, -90);
      c.quadraticCurveTo(-17, -112, 2, -112);
      c.quadraticCurveTo(19, -112, 17.5, -95);
      c.quadraticCurveTo(13, -103, 9, -99);
      c.lineTo(6.5, -94);
      c.lineTo(3, -101);
      c.quadraticCurveTo(-7, -103, -8, -88);
      c.closePath();
      fi('#1d1430', 2);
      c.beginPath();
      c.moveTo(-6, -107);
      c.quadraticCurveTo(2, -111, 10, -107);
      st('#5a4a86', 1.8);
      lit(3, -91, [2.6, 3], '#ff3050', 8);
      lit(12, -91, [2.3, 2.8], '#ff3050', 8);
      li(-1, -96, 6, -94);
      st(OL, 1.8);
      li(9, -94, 15.5, -96);
      st(OL, 1.8);
      c.beginPath();
      c.moveTo(1, -83);
      c.quadraticCurveTo(8, -79, 14, -84);
      st(OL, 1.6);
      po(3.4, -82, 6.4, -81.2, 4.8, -76.6);
      fi('#fff', 0.9);
      po(10, -81.4, 13, -82.6, 12, -77.6);
      fi('#fff', 0.9);
      el(0, -69, 5.5);
      fi('#d9b04a', 1.6);
      el(0, -69, 3);
      fi('#ff3050', 0.8);
    },
    staff(col) {
      lit(60, 0, [6, 6], col, 14);
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(56, s * 3);
        c.quadraticCurveTo(58, s * 13, 68, s * 17);
        c.quadraticCurveTo(66, s * 11, 70, s * 9);
        c.quadraticCurveTo(65, s * 8, 65, s * 3);
        c.closePath();
        fi('#2a1330', 1.8);
      }
    },
    aura(t) {
      for (let i = 0; i < 2; i++) {
        const a = t * 0.9 + i * 3.1,
          x = Math.cos(a) * 46,
          y = -104 + Math.sin(a * 1.7) * 20,
          w = Math.sin(t * 13 + i) * 4;
        c.beginPath();
        c.moveTo(x, y + 3);
        c.quadraticCurveTo(x - 5, y - 4 - w, x - 12, y - 2 - w);
        c.quadraticCurveTo(x - 8, y + 1, x, y + 3);
        c.quadraticCurveTo(x + 8, y + 1, x + 12, y - 2 - w);
        c.quadraticCurveTo(x + 5, y - 4 - w, x, y + 3);
        c.closePath();
        fi('#3a1a40', 1);
      }
    },
  };
  /* ----- the pumpkin scarecrow ----- */
  R.ronces = {
    back(t) {
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++) {
          li(s * 12, -70, s * (26 + i * 3), -64 + i * 5 + Math.sin(t * 2 + i) * 1.5);
          st('#b8912e', 3.4);
          li(s * 12, -70, s * (26 + i * 3), -64 + i * 5 + Math.sin(t * 2 + i) * 1.5);
          st('#f0d264', 1.8);
        }
    },
    decor(t) {
      for (const [x, y, s, col] of [
        [-14, -20, 12, '#7a4a8a'],
        [12, -36, 11, '#5a7a36'],
        [17, -10, 10, '#a85a26'],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(0.15);
        c.beginPath();
        c.rect(-s / 2, -s / 2, s, s);
        fi(col, 0);
        c.setLineDash([2.4, 2.4]);
        c.strokeStyle = '#f0e0b0';
        c.lineWidth = 1.3;
        c.stroke();
        c.restore();
      }
      // a thorny vine around it
      const V = [
        [-30, -8],
        [-6, -28],
        [20, -26],
        [-4, -52],
        [-16, -60],
        [12, -70],
      ];
      c.beginPath();
      c.moveTo(-32, -6);
      c.quadraticCurveTo(-4, -34, 26, -28);
      c.moveTo(24, -40);
      c.quadraticCurveTo(0, -50, -17, -62);
      st('#24451f', 5);
      c.beginPath();
      c.moveTo(-32, -6);
      c.quadraticCurveTo(-4, -34, 26, -28);
      c.moveTo(24, -40);
      c.quadraticCurveTo(0, -50, -17, -62);
      st('#5f9a3f', 2.8);
      for (const [x, y] of [
        [-20, -16],
        [-6, -24],
        [8, -28],
        [10, -46],
        [-6, -54],
      ]) {
        po(x - 2, y - 1, x + 1, y - 7, x + 3, y);
        fi('#d9e8a0', 0.8);
      }
      hem((x, i) => {
        li(x, -3, x - 2, 3);
        st('#f0d264', 2.4);
      }, 11);
    },
    head(t, eye) {
      for (let i = 0; i < 6; i++) {
        li(-10 + i * 5, -74, -14 + i * 6.6, -66);
        st('#b8912e', 3.6);
        li(-10 + i * 5, -74, -14 + i * 6.6, -66);
        st('#f0d264', 2);
      }
      const O = '#f08a1e';
      for (const [x, rx] of [
        [-9, 11],
        [14, 11],
        [-3, 12],
        [9, 12],
      ]) {
        el(x, -93, rx, 18);
        fi(O, 2.2);
      }
      el(3, -93, 10, 18.5);
      fi('#ff9e34', 1.4);
      el(-8, -103, 4, 6, 0.4);
      fi('rgba(255,235,180,.55)', 0);
      c.beginPath();
      c.moveTo(0, -110);
      c.quadraticCurveTo(0, -120, -8, -124);
      c.lineTo(-3, -128);
      c.quadraticCurveTo(8, -122, 7, -110);
      c.closePath();
      fi('#4f7a34', 2);
      c.beginPath();
      c.moveTo(6, -114);
      c.quadraticCurveTo(18, -122, 27, -114);
      c.quadraticCurveTo(17, -108, 6, -112);
      c.closePath();
      fi('#6aa844', 1.8);
      const k = 0.8 + 0.2 * Math.sin(t * 9),
        F = `rgba(255,${(200 + 40 * k) | 0},90,1)`;
      c.save();
      c.shadowColor = '#ffb030';
      c.shadowBlur = glowOn() ? 12 : 0;
      po(-7, -94, 0.5, -104, 4, -93);
      fi(F, 1.6);
      po(9, -93, 14, -104, 19.5, -94);
      fi(F, 1.6);
      po(5.4, -89.5, 9, -89.5, 7.2, -93);
      fi(F, 1.2);
      po(
        -9,
        -86,
        -3,
        -83,
        0,
        -86.5,
        4,
        -82.5,
        8,
        -86,
        12,
        -82.5,
        15,
        -86,
        21,
        -87,
        14,
        -77,
        4,
        -75,
        -5,
        -79
      );
      fi(F, 1.6);
      c.restore();
    },
    staff(col) {
      c.beginPath();
      c.moveTo(58, 0);
      c.quadraticCurveTo(66, -2, 66, 8);
      st('#5f9a3f', 3);
      el(62, -1, 8, 7);
      fi('#f08a1e', 1.8);
      lit(60, -2, [1.8, 2], col, 12);
      lit(65, -2, [1.8, 2], col, 12);
    },
    aura(t) {
      for (let i = 0; i < 4; i++) {
        const k = (t * 0.22 + i * 0.25) % 1,
          x = -46 + i * 30 + Math.sin(t * 1.6 + i * 2) * 10,
          y = -120 + k * 120;
        c.save();
        c.globalAlpha *= Math.sin(k * Math.PI);
        c.translate(x, y);
        c.rotate(t * 1.5 + i);
        el(0, 0, 4.6, 2.3);
        fi(i % 2 ? '#e88a24' : '#b04a1c', 0.8);
        c.restore();
      }
    },
  };
  /* ----- the king of cursed ice ----- */
  R.glas = {
    decor(t) {
      const g = c.createLinearGradient(0, -74, 0, 0);
      g.addColorStop(0, 'rgba(143,255,224,0)');
      g.addColorStop(1, 'rgba(143,255,224,.45)');
      c.fillStyle = g;
      c.fillRect(-40, -74, 80, 76);
      for (const [x, y, s] of [
        [-14, -22, 7],
        [11, -34, 6],
        [17, -13, 5],
        [-5, -50, 5],
      ]) {
        c.save();
        c.translate(x, y);
        c.rotate(x);
        c.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          c.moveTo(0, 0);
          c.lineTo(Math.cos(a) * s, Math.sin(a) * s);
          c.moveTo(
            Math.cos(a) * s * 0.6 + Math.cos(a + 1) * 2,
            Math.sin(a) * s * 0.6 + Math.sin(a + 1) * 2
          );
          c.lineTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6);
        }
        st('#d9fff5', 1.3);
        c.restore();
      }
      hem((x, i) => {
        po(x - 6, 2, x, -10 - (i % 2) * 7, x + 6, 2);
        fi(i % 2 ? '#d9fff5' : '#8fffe0', 0);
      }, 7);
      c.beginPath();
      c.moveTo(-18, -71);
      c.quadraticCurveTo(0, -60, 18, -71);
      st('#f4fffc', 9);
      for (let i = 0; i < 4; i++) {
        po(-11 + i * 7, -64, -8 + i * 7, -53 - (i % 2) * 4, -5 + i * 7, -64);
        fi('#d9fff5', 0);
      }
    },
    head(t, eye) {
      hood('#1f5662', '#061a20');
      lit(0, -94, [4, 2.6, 0.25], '#8fffe0', 14);
      lit(10.5, -94, [3.6, 2.4, -0.25], '#8fffe0', 14);
      // icicles of a beard
      for (let i = 0; i < 5; i++) {
        po(-6 + i * 4.6, -84, -4.4 + i * 4.6, -69 - Math.abs(i - 2) * 3.5, -1.6 + i * 4.6, -84);
        fi(i % 2 ? '#8fe8d8' : '#d9fff5', 1.2);
      }
      // the crown: great crystals
      for (const [x, w, h, a] of [
        [-17, 5, 20, -0.42],
        [21, 5, 18, 0.42],
        [-8, 6, 29, -0.18],
        [13, 6, 27, 0.2],
        [2, 7, 38, 0],
      ]) {
        c.save();
        c.translate(x, -109);
        c.rotate(a);
        po(-w, 3, -w, -h * 0.6, 0, -h, w, -h * 0.6, w, 3);
        fi('#8fe8d8', 2);
        po(0, -h, w, -h * 0.6, w, 3, 0, 3);
        fi('rgba(20,110,110,.35)', 0);
        li(-w * 0.45, -h * 0.62, -w * 0.45, -2);
        st('rgba(255,255,255,.85)', 1.6);
        c.restore();
      }
      c.beginPath();
      c.moveTo(-23, -105);
      c.quadraticCurveTo(3, -116, 27, -105);
      st(OL, 9);
      c.beginPath();
      c.moveTo(-23, -105);
      c.quadraticCurveTo(3, -116, 27, -105);
      st('#d9fff5', 5.5);
    },
    staff(col) {
      po(54, 0, 60, -8, 74, 0, 60, 8);
      fi('#a8fff0', 1.8);
      po(60, -8, 74, 0, 60, 1);
      fi('rgba(255,255,255,.6)', 0);
      lit(61, 0, [3, 3], col, 14);
    },
    aura(t) {
      for (let i = 0; i < 6; i++) {
        const k = (t * 0.25 + i / 6) % 1,
          x = Math.sin(i * 2.6 + t) * 48;
        c.fillStyle = `rgba(217,255,245,${0.8 * Math.sin(k * Math.PI)})`;
        el(x, -130 + k * 130, 1.8);
        c.fill();
      }
    },
  };
  /* ----- the ember demon ----- */
  R.demon = {
    back(t) {
      // the tail, and small bat wings
      c.beginPath();
      c.moveTo(-22, -12);
      c.bezierCurveTo(-58, 0, -66, -26, -54, -44 + Math.sin(t * 3) * 5);
      st(OL, 9);
      c.beginPath();
      c.moveTo(-22, -12);
      c.bezierCurveTo(-58, 0, -66, -26, -54, -44 + Math.sin(t * 3) * 5);
      st('#d8432e', 5.5);
      {
        const y = -44 + Math.sin(t * 3) * 5;
        po(-54, y - 15, -44, y + 1, -65, y - 1);
        fi('#ff7a2a', 2);
      }
    },
    decor(t) {
      const k = 0.75 + 0.25 * Math.sin(t * 3);
      c.save();
      c.shadowColor = '#ff7a2a';
      c.shadowBlur = glowOn() ? 8 : 0;
      c.beginPath();
      for (const P of [
        [-28, -4, -18, -16, -21, -26, -10, -38],
        [-18, -16, -8, -12],
        [6, 0, 10, -15, 3, -24, 9, -36, 3, -46],
        [10, -15, 21, -20, 24, -10],
        [-6, -72, -9, -58, -2, -52],
      ]) {
        c.moveTo(P[0], P[1]);
        for (let i = 2; i < P.length; i += 2) c.lineTo(P[i], P[i + 1]);
      }
      st(`rgba(255,${(120 + 60 * k) | 0},50,${k})`, 3.2);
      c.restore();
      hem((x, i) => {
        const h = 12 + Math.sin(t * 8 + i * 1.7) * 4;
        c.beginPath();
        c.moveTo(x - 7, 2);
        c.quadraticCurveTo(x - 6, -h * 0.6, x + Math.sin(t * 9 + i) * 3, -h);
        c.quadraticCurveTo(x + 7, -h * 0.5, x + 7, 2);
        c.closePath();
        fi(i % 2 ? '#ffb03a' : '#ff6a1f', 0);
      }, 7);
      el(0, -48, 5.5);
      fi('#ffd76e', 1.6);
      po(-3, -49, 3, -49, 0, -43.5);
      fi('#8a1a10', 0);
    },
    head(t, eye) {
      // great horns
      for (const s of [-1, 1]) {
        const x = s < 0 ? -7 : 13;
        c.beginPath();
        c.moveTo(x - 5, -104);
        c.bezierCurveTo(x + s * 8, -120, x + s * 26, -116, x + s * 19, -146);
        c.bezierCurveTo(x + s * 36, -124, x + s * 26, -98, x + 6, -101);
        c.closePath();
        fi('#2a1a1c', 2.4);
        for (const k of [0.3, 0.55, 0.78]) {
          const px = x + s * (6 + 19 * k),
            py = -106 - k * 16;
          li(px - 3, py + 3, px + 4 * s, py - 4);
          st('#6a4a44', 2);
        }
      }
      for (const s of [-1, 1]) {
        const x = s < 0 ? -10 : 17;
        po(x, -96, x + s * 14, -103, x + s * 1, -86);
        fi('#d8432e', 2);
      }
      el(3.5, -91, 15.5, 16.5);
      fi('#d8432e', 2.4);
      c.beginPath();
      c.ellipse(3.5, -85, 12, 9, 0, 0, Math.PI);
      fi('rgba(90,10,20,.35)', 0);
      po(-6, -98, 3, -95, 1.5, -91, -4, -92.5);
      fi('#ffe66a', 1.4);
      po(17, -98, 8, -95, 9.5, -91, 15, -92.5);
      fi('#ffe66a', 1.4);
      lit(-0.6, -94, [1.4, 2], '#3a0508', 0);
      lit(12, -94, [1.4, 2], '#3a0508', 0);
      li(-8, -101, 3.4, -97);
      st(OL, 2.6);
      li(19, -101, 8, -97);
      st(OL, 2.6);
      c.beginPath();
      c.moveTo(-5, -85);
      c.quadraticCurveTo(5, -74, 16, -85);
      c.quadraticCurveTo(6, -81, -5, -85);
      c.closePath();
      fi('#3a0508', 1.8);
      for (const x of [-1.5, 12]) {
        po(x - 2, -83.4, x + 2, -82.6, x, -78.4);
        fi('#fff', 0.8);
      }
      c.beginPath();
      c.moveTo(1, -76);
      c.quadraticCurveTo(5, -58 + Math.sin(t * 7) * 2, 9, -76);
      c.closePath();
      fi('#ff9a2a', 1.6);
    },
    staff(col) {
      c.beginPath();
      c.moveTo(54, -9);
      c.quadraticCurveTo(58, 0, 54, 9);
      st('#2a1a1c', 4);
      for (const y of [-9, 0, 9]) {
        li(56, y, 70 + (y ? 0 : 5), y * 0.9);
        st(OL, 6.5);
        li(56, y, 70 + (y ? 0 : 5), y * 0.9);
        st('#ff7a2a', 3.4);
      }
      lit(57, 0, [3.6, 3.6], col, 14);
    },
    aura(t) {
      for (let i = 0; i < 6; i++) {
        const k = (t * 0.5 + i / 6) % 1;
        c.fillStyle = `rgba(255,${150 + i * 14},60,${0.9 * (1 - k)})`;
        el(Math.sin(i * 2.4) * 34 + Math.sin(t * 4 + i) * 4, -4 - k * 110, 2.4 * (1 - k * 0.6));
        c.fill();
      }
    },
  };
  /* ----- the lord of the black hole ----- */
  R.neant = {
    back(t) {
      halo(3, -94, 62, '150,70,255', 0.32);
    },
    decor(t) {
      const rg = [
        ['255,150,70', 0],
        ['176,77,255', 2.1],
        ['90,140,255', 4.2],
      ];
      for (const [col, ph] of rg) {
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const a = ph + i * 0.2 + t * 0.4,
            r = 4 + i * 1.7;
          c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, -26 + Math.sin(a) * r * 0.8);
        }
        st(`rgba(${col},.75)`, 3);
      }
      el(0, -26, 4);
      fi('#000', 0);
      el(0, -26, 4.4);
      st('#ffe6c0', 1.3);
      for (let i = 0; i < 16; i++) {
        const x = ((i * 37) % 62) - 31,
          y = -4 - ((i * 23) % 66);
        c.fillStyle = `rgba(255,255,255,${0.35 + 0.6 * Math.abs(Math.sin(t * 2 + i))})`;
        el(x, y, i % 4 ? 0.9 : 1.6);
        c.fill();
      }
      li(-36, -1.5, 36, -1.5);
      st('#ff9a50', 3);
    },
    head(t, eye) {
      hood('#191038', '#000');
      // no face: a black hole looks at you, its disc of fire around the hood
      const disc = front => {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.translate(4, -92);
        c.rotate(-0.3);
        for (const [r, w, col] of [
          [21, 5, 'rgba(255,214,150,.9)'],
          [27, 5, 'rgba(255,130,80,.65)'],
          [33, 5, 'rgba(176,77,255,.5)'],
        ]) {
          c.beginPath();
          c.ellipse(0, 0, r, r * 0.27, 0, front ? 0 : Math.PI, front ? Math.PI : TAU);
          c.lineCap = 'butt';
          c.strokeStyle = col;
          c.lineWidth = w;
          c.stroke();
        }
        c.restore();
      };
      disc(false);
      el(4, -92, 14.5);
      fi('#000', 0);
      c.save();
      c.shadowColor = '#ffcf90';
      c.shadowBlur = glowOn() ? 10 : 0;
      el(4, -92, 14.8);
      st('#ffeccb', 2);
      c.restore();
      lit(0, -97, [3, 2.2, 0.2], '#fff', 9);
      lit(10, -97, [2.8, 2, -0.2], '#fff', 9);
      disc(true);
      // three little planets for a crown
      for (let i = 0; i < 3; i++) {
        const a = t * 1.1 + (i * TAU) / 3,
          x = 2 + Math.cos(a) * 22,
          y = -130 + Math.sin(a) * 6;
        el(x, y, 5 + Math.sin(a) * 1.2);
        fi(['#ff9a5a', '#6fb8ff', '#8be36b'][i], 1.6);
        el(x - 1.6, y - 1.8, 1.5);
        fi('rgba(255,255,255,.7)', 0);
      }
    },
    staff(col) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.beginPath();
      c.ellipse(61, 0, 14, 4.5, 0.5, 0, TAU);
      c.strokeStyle = 'rgba(255,160,90,.9)';
      c.lineWidth = 3.5;
      c.stroke();
      c.restore();
      el(61, 0, 6.5);
      fi('#000', 0);
      c.save();
      c.shadowColor = col;
      c.shadowBlur = glowOn() ? 14 : 0;
      el(61, 0, 6.8);
      st(col, 2.2);
      c.restore();
    },
    aura(t) {
      for (let i = 0; i < 7; i++) {
        const k = (t * 0.3 + i / 7) % 1,
          a = i * 2.4 + k * 5,
          r = 58 * (1 - k) + 14;
        c.fillStyle = `rgba(${i % 2 ? '255,190,130' : '200,150,255'},${Math.sin(k * Math.PI) * 0.9})`;
        el(4 + Math.cos(a) * r, -92 + Math.sin(a) * r * 0.6, 1.9);
        c.fill();
      }
    },
  };
  /* ----- the fallen angel ----- */
  R.dechu = {
    back(t) {
      // two great black wings
      const f = Math.sin(t * 1.8) * 0.07;
      for (const s of [1, -1]) {
        c.save();
        c.translate(s > 0 ? 8 : -10, -66);
        c.scale(s * (s > 0 ? 0.85 : 1), 1);
        c.rotate(-0.12 + f);
        for (let i = 6; i >= 0; i--) {
          const a = -1.05 + i * 0.27,
            L = 74 - i * 5.5;
          c.save();
          c.rotate(a);
          c.beginPath();
          c.moveTo(0, -5);
          c.quadraticCurveTo(L * 0.6, -12, L, 0);
          c.quadraticCurveTo(L * 0.6, 7, 0, 5);
          c.closePath();
          fi(i % 2 ? '#26242f' : '#34313f', 2);
          li(L * 0.25, 0, L * 0.86, 0);
          st('#5c5870', 1.2);
          c.restore();
        }
        c.beginPath();
        c.moveTo(-2, 4);
        c.quadraticCurveTo(8, -26, 34, -40);
        c.quadraticCurveTo(22, -14, 6, 8);
        c.closePath();
        fi('#48445a', 2);
        c.restore();
      }
    },
    decor(t) {
      c.beginPath();
      c.moveTo(-15, -74);
      c.quadraticCurveTo(-4, -40, -16, 0);
      c.moveTo(15, -74);
      c.quadraticCurveTo(6, -40, 18, 0);
      st('rgba(201,204,220,.35)', 2.2);
      c.fillStyle = '#c9ccdc';
      c.fillRect(-24, -47, 48, 4.5);
      el(0, -45, 5);
      fi('#c9ccdc', 1.6);
      el(0, -45, 2.4);
      fi('#7a3cff', 0.8);
      // silver embroidery, torn at the hem
      hem((x, i) => {
        po(x - 6, -8, x + 6, -8, x + 3, 2, x, -3, x - 3, 2);
        fi('#c9ccdc', 0);
      }, 6);
      for (const [x, y] of [
        [-13, -24],
        [12, -28],
      ]) {
        li(x, y - 6, x, y + 6);
        st('#e4e6f2', 1.8);
        li(x - 4, y + 2.5, x + 4, y + 2.5);
        st('#e4e6f2', 1.8);
      }
    },
    head(t, eye) {
      c.beginPath();
      c.moveTo(-14, -96);
      c.quadraticCurveTo(-28, -78, -22, -58);
      c.quadraticCurveTo(-12, -62, -8, -76);
      c.closePath();
      fi('#e6e4f0', 2);
      el(3, -92, 14.5, 15.5);
      fi('#e2dcec', 2.2);
      c.beginPath();
      c.moveTo(-12, -86);
      c.quadraticCurveTo(-18, -112, 2, -112);
      c.quadraticCurveTo(21, -112, 18, -92);
      c.quadraticCurveTo(14, -102, 7, -103);
      c.quadraticCurveTo(-3, -101, -5, -84);
      c.quadraticCurveTo(-9, -82, -12, -86);
      c.closePath();
      fi('#f4f3fa', 2);
      c.beginPath();
      c.moveTo(-8, -103);
      c.quadraticCurveTo(2, -110, 12, -105);
      st('#c4c0d6', 1.6);
      lit(3.4, -91, [2.4, 2.9], '#b06bff', 9);
      lit(12, -91, [2.2, 2.7], '#b06bff', 9);
      li(-0.5, -96.5, 6, -95);
      st('#6a6480', 1.7);
      li(9.6, -95, 15.4, -96.5);
      st('#6a6480', 1.7);
      li(4, -82, 11, -82.4);
      st('#6a6480', 1.6);
      li(4, -88, 3, -84.6);
      st('#8a5ad0', 1.4);
      // the broken halo, leaning, its lost piece floating
      c.save();
      c.translate(0, -127 + Math.sin(t * 2) * 1.5);
      c.rotate(-0.22);
      for (const [w, col] of [
        [8, OL],
        [4.6, '#8f8aa6'],
        [1.6, '#e8e6f4'],
      ]) {
        c.beginPath();
        c.ellipse(0, 0, 24, 7, 0, 0.5, 5.3);
        c.lineCap = 'butt';
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
        c.beginPath();
        c.ellipse(5, -5 + Math.sin(t * 3) * 1.5, 24, 7, 0, 5.75, 6.4);
        c.stroke();
      }
      c.restore();
    },
    staff(col) {
      po(53, -2, 60, -7, 78, 0, 60, 7, 53, 2);
      fi('#d5d8e6', 1.8);
      li(56, 0, 74, 0);
      st('#8f8aa6', 1.4);
      c.beginPath();
      c.moveTo(54, -10);
      c.lineTo(54, 10);
      st(OL, 6);
      li(54, -10, 54, 10);
      st('#8f8aa6', 3);
      lit(54, 0, [3.2, 3.2], col, 14);
    },
    aura(t) {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.16 + i / 3) % 1;
        c.save();
        c.globalAlpha *= Math.sin(k * Math.PI);
        c.translate(-40 + i * 42 + Math.sin(t * 1.4 + i * 2) * 14, -118 + k * 116);
        c.rotate(Math.sin(t * 2 + i) * 0.7);
        c.beginPath();
        c.moveTo(-8, 0);
        c.quadraticCurveTo(0, -5, 9, 0);
        c.quadraticCurveTo(0, 4, -8, 0);
        c.closePath();
        fi('#34313f', 1);
        c.restore();
      }
    },
  };
  /* ----- the eye of the Devourer ----- */
  R.oeil = {
    back(t) {
      for (let i = 0; i < 4; i++) {
        const s = i < 2 ? -1 : 1,
          k = i % 2,
          x = s * (16 + k * 8),
          q = Math.sin(t * 2.2 + i * 1.6) * 9,
          p = () => {
            c.beginPath();
            c.moveTo(s * 10, -58 + k * 22);
            c.bezierCurveTo(
              x * 2,
              -78 + k * 26,
              x * 2.1 + q,
              -46 + k * 14,
              s * (50 - k * 4) + q,
              -84 + k * 38
            );
          };
        p();
        st(OL, 12);
        p();
        st('#6a2a8f', 8);
        p();
        st('#a04ac8', 2.4);
      }
    },
    decor(t) {
      for (const [x, y, r, ph] of [
        [-13, -20, 6.4, 0],
        [12, -34, 5.4, 2],
        [15, -10, 4.8, 4],
        [-4, -50, 4.6, 5.3],
      ]) {
        const o = Math.min(1, Math.max(0.08, Math.abs(Math.sin(t * 0.8 + ph)) * 4));
        el(x, y, r + 1.6, (r + 1.6) * o);
        fi('#ff5aa8', 0);
        el(x, y, r, r * o * 0.9);
        fi('#fff4e0', 0);
        if (o > 0.5) {
          el(x + Math.sin(t + ph) * 1.6, y, r * 0.5);
          fi('#7a1fd0', 0);
          el(x + Math.sin(t + ph) * 1.6, y, r * 0.2, r * 0.42);
          fi('#120420', 0);
        }
      }
      hem((x, i) => {
        c.beginPath();
        c.moveTo(x - 6, -7);
        c.quadraticCurveTo(x - 5, 3, x + Math.sin(t * 3 + i) * 3, 3);
        c.quadraticCurveTo(x + 5, 3, x + 6, -7);
        c.closePath();
        fi('#ff5aa8', 0);
      }, 6);
    },
    head(t, eye) {
      hood('#43196a', '#12041e');
      const lx = Math.sin(t * 0.9) * 2.5,
        bl = t % 4.2 < 0.13 ? 0.1 : 1;
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.92 + (i / 6) * Math.PI * 0.84,
          x = 3 + Math.cos(a) * 21,
          y = -98 + Math.sin(a) * 22,
          h = 12 + (i % 2) * 7;
        c.save();
        c.translate(x, y);
        c.rotate(a + Math.PI / 2 + Math.sin(t * 2 + i) * 0.08);
        po(-4, 2, 0, -h, 4, 2);
        fi(i % 2 ? '#ff5aa8' : '#c23a8a', 1.8);
        c.restore();
      }
      halo(4, -92, 26, '255,90,168', 0.35);
      el(4, -92, 14, 14 * bl);
      fi('#fff4e0', 2);
      if (bl === 1) {
        for (const a of [0.5, 2.4, 3.6, 5.4]) {
          li(
            4 + Math.cos(a) * 13,
            -92 + Math.sin(a) * 13,
            4 + Math.cos(a + 0.2) * 8.5,
            -92 + Math.sin(a + 0.2) * 8.5
          );
          st('rgba(224,60,90,.7)', 1.2);
        }
        el(5 + lx, -92, 7.6);
        fi('#8a2be8', 1.4);
        el(5 + lx, -92, 2.6, 6);
        fi('#120420', 0);
        el(2.4 + lx, -95, 2);
        fi('#fff', 0);
      }
    },
    staff(col) {
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(54, s * 2);
        c.quadraticCurveTo(58, s * 14, 69, s * 9);
        st(OL, 6.5);
        c.beginPath();
        c.moveTo(54, s * 2);
        c.quadraticCurveTo(58, s * 14, 69, s * 9);
        st('#a04ac8', 3.4);
      }
      el(62, 0, 6.6);
      fi('#fff4e0', 1.8);
      lit(63, 0, [3.2, 3.2], col, 14);
      el(63, 0, 1.1, 2.6);
      fi('#120420', 0);
    },
    aura(t) {
      for (let i = 0; i < 5; i++) {
        const k = (t * 0.35 + i / 5) % 1;
        c.fillStyle = `rgba(255,90,168,${0.7 * Math.sin(k * Math.PI)})`;
        el(Math.sin(i * 2.5 + t) * 44, -10 - k * 110, 2);
        c.fill();
      }
    },
  };
  const run = (k, part, cx, ...a) => {
    const f = R[k] && R[k][part];
    if (!f) return false;
    c = cx;
    cx.save();
    try {
      if (part === 'decor') {
        body();
        cx.clip();
      }
      f(...a);
    } finally {
      cx.restore();
    }
    return true;
  };
  return {
    back: (cx, k, t) => run(k, 'back', cx, t),
    decor: (cx, k, t) => run(k, 'decor', cx, t),
    head: (cx, k, t, eye) => run(k, 'head', cx, t, eye),
    staff: (cx, k, col) => run(k, 'staff', cx, col),
    aura: (cx, k, t) => run(k, 'aura', cx, t),
  };
})();
