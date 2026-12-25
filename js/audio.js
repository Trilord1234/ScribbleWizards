/* Scribble Wizards — audio.js
   Sound engine (recorded instruments, synthesized drums, mixer and reverb), the music of every world and boss, and the sound effects (Web Audio API). */
/* ---------- sound ---------- */
// Sound engine. Everything goes through one mixer:
//   music bus ─┐
//              ├─► glue compressor ─► limiter ─► speakers
//   sfx bus  ──┘        ▲
//   reverb (a generated concert-hall echo) ─┘
// Instruments are real recordings (tonejs-instruments by Nicholaus Brosowsky, CC BY 3.0), fetched ahead while the title is
// up (auPreload): from the game's sounds/ folder (trimmed mono copies, 2.4 MB in all), from js/sounds.js when the page
// is opened straight from the disk, or from the jsDelivr CDN when neither can be read. Until they arrive (or offline, or with "Vrais instruments"
// off) each instrument is played by a soft synthesized stand-in, so the game is never silent.
let AC = null,
  noiseBuf = null,
  SB = null;
const AU = { vo: 0, max: 90, smpOn: true },
  AU_PL = { st: 0 }; // (AU_PL: the preload of the recordings, below auLoad)
const auHas = () => !!AC;
function ensureAudio() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      auGraph();
      if (AU_PL.st) auWarm();
    }
    if (AC.state === 'suspended' && !document.hidden) AC.resume();
  } catch (e) {}
}
// a stereo "hall" impulse response: decaying noise that gets darker as it fades
function auIR(len, decay) {
  const n = Math.floor(AC.sampleRate * len),
    b = AC.createBuffer(2, n, AC.sampleRate),
    pre = Math.floor(AC.sampleRate * 0.018);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const x = (i - pre) / (n - pre),
        k = 0.12 + 0.85 * x; // more smoothing (darker) at the end of the tail
      lp += (Math.random() * 2 - 1 - lp) * (1 - k);
      d[i] = lp * Math.pow(1 - x, decay) * (i < pre + 600 ? (i - pre) / 600 : 1);
    }
  }
  return b;
}
function auGraph() {
  const sr = AC.sampleRate,
    nb = AC.createBuffer(1, sr * 2, sr),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  noiseBuf = nb;
  const comp = AC.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 14;
  comp.ratio.value = 3.2;
  comp.attack.value = 0.008;
  comp.release.value = 0.22;
  const lim = AC.createDynamicsCompressor();
  lim.threshold.value = -4;
  lim.knee.value = 0;
  lim.ratio.value = 20;
  lim.attack.value = 0.002;
  lim.release.value = 0.1;
  AU.mix = AC.createGain();
  AU.mix.gain.value = 0.9;
  AU.mix.connect(comp);
  comp.connect(lim);
  lim.connect(AC.destination);
  AU.out = lim;
  // one shared reverb; music and effects each send to it with their own level
  AU.rev = AC.createConvolver();
  AU.rev.buffer = auIR(2.9, 2.6);
  AU.revIn = AC.createGain();
  AU.revOut = AC.createGain();
  AU.revOut.gain.value = 0.8;
  AU.revIn.connect(AU.rev);
  AU.rev.connect(AU.revOut);
  AU.revOut.connect(AU.mix);
  // music bus: volume → muffle filter (pause / grimoire) → mixer
  AU.mb = AC.createGain();
  AU.lp = AC.createBiquadFilter();
  AU.lp.type = 'lowpass';
  AU.lp.frequency.value = 20000;
  AU.lp.Q.value = 0.5;
  AU.dk = AC.createGain();
  AU.mb.connect(AU.lp);
  AU.lp.connect(AU.dk);
  AU.dk.connect(AU.mix); // (dk: the music ducks under the cinematics' big hits)
  AU.mws = AC.createGain();
  AU.mws.connect(AU.revIn); // music → reverb
  AU.mw = AC.createGain();
  AU.mw.connect(AU.mb);
  AU.mw.connect(AU.mws); // "wet" music input
  AU.md = AC.createGain();
  AU.md.connect(AU.mb); // "dry" music input (drums)
  // effects bus
  SB = AC.createGain();
  SB.connect(AU.mix);
  AU.sws = AC.createGain();
  AU.sws.connect(AU.revIn);
  AU.sw = AC.createGain();
  AU.sw.connect(SB);
  AU.sw.connect(AU.sws);
  AU.sp = AC.createGain();
  AU.sp.connect(AU.sw); // spell sounds: their own volume, then the effects bus
  // the finale's cinematics: their own input on the effects bus (so the effects slider and the mute rule them), a low-pass
  // that can muffle the whole world (the bullet time) and a bigger hall; cxd goes round the muffle (heartbeats, our orb)
  AU.cxlp = AC.createBiquadFilter();
  AU.cxlp.type = 'lowpass';
  AU.cxlp.frequency.value = 16000;
  AU.cxlp.Q.value = 0.9;
  // (cxc: their own compressor, so that their big layered hits never push the master limiter into clipping)
  AU.cxc = AC.createDynamicsCompressor();
  AU.cxc.threshold.value = -10;
  AU.cxc.knee.value = 6;
  AU.cxc.ratio.value = 4;
  AU.cxc.attack.value = 0.003;
  AU.cxc.release.value = 0.25;
  AU.cx = AC.createGain();
  AU.cx.connect(AU.cxlp);
  AU.cxlp.connect(AU.cxc);
  AU.cxd = AC.createGain();
  AU.cxd.connect(AU.cxc);
  AU.cxo = AC.createGain();
  AU.cxo.gain.value = 0.5;
  AU.cxc.connect(AU.cxo);
  AU.cxo.connect(AU.sw); // (0.5: takes back the compressor's own make-up gain; each scene sets its own level, cinTrim)
  AU.cxs = AC.createGain();
  AU.cxo.connect(AU.cxs);
  AU.cxs.connect(AU.revIn);
  {
    // a crackle (sparse sharp clicks of random size) for electricity and embers, made once
    const n = sr * 1.5,
      cb = AC.createBuffer(1, n, sr),
      cd = cb.getChannelData(0);
    for (let i = 0; i < n; ) {
      const a = Math.pow(Math.random(), 2.2),
        L = 20 + Math.random() * 160;
      for (let k = 0; k < L && i + k < n; k++)
        cd[i + k] += (Math.random() * 2 - 1) * a * Math.exp(-k / (L / 4));
      i += 40 + Math.floor(Math.random() * Math.random() * 2600);
    }
    for (let i = n - 1; i > 0; i--) cd[i] = 0.55 * cd[i] + 0.45 * cd[i - 1]; // (a touch softer at the very top)
    AU.crk = cb;
  }
  auVol();
}
const auMv = () => (OPT.mute ? 0 : Math.pow(OPT.music / 100, 1.4) * 0.62);
const auSv = () => (OPT.mute ? 0 : Math.pow(OPT.sfx / 100, 1.3) * 0.95);
// apply the volume sliders (and the mute button) to every bus
function auVol() {
  if (!AC) return;
  const t = AC.currentTime,
    mv = auMv(),
    sv = auSv(),
    rv = (MUS.cur && MUS.cur.S.rev) || 0.35;
  AU.mb.gain.setTargetAtTime(mv, t, 0.15);
  AU.mws.gain.setTargetAtTime(mv * rv, t, 0.15);
  SB.gain.setTargetAtTime(sv, t, 0.05);
  AU.sws.gain.setTargetAtTime(sv * 0.3, t, 0.05);
  AU.sp.gain.setTargetAtTime(OPT.spell == null ? 1 : Math.pow(OPT.spell / 100, 1.3), t, 0.05);
  AU.cxs.gain.setTargetAtTime(sv * 0.42, t, 0.05); // (the cinematics' bigger hall)
}
function sfxBus() {
  return AU.sw;
}

/* ----- note names and chords ----- */
const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function auPn(s) {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(s);
  return 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const auHz = m => 440 * Math.pow(2, (m - 69) / 12);
const CQ = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  sus4: [0, 5, 7],
  sus2: [0, 2, 7],
  dim: [0, 3, 6],
  dim7: [0, 3, 6, 9],
  aug: [0, 4, 8],
  m6: [0, 3, 7, 9],
  5: [0, 7],
  x: [0, 1, 7],
  m7b5: [0, 3, 6, 10],
  add9: [0, 4, 7, 14],
};
function auChord(s) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(s);
  return { r: NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), iv: CQ[m[3]] || CQ[''] };
}
const auIn = (pc, lo) => lo + ((((pc - lo) % 12) + 12) % 12); // the first note of pitch class pc at or above lo
// chord tones: root position from the root above lo (n tones, adding octaves), or "w" = every tone inside one octave above lo (smooth voice leading)
function auVoice(ch, lo, n, w) {
  if (w)
    return ch.iv
      .map(i => auIn(ch.r + i, lo))
      .sort((a, b) => a - b)
      .slice(0, n || 9);
  const r = auIn(ch.r, lo),
    out = [];
  for (let k = 0; out.length < (n || ch.iv.length); k++)
    out.push(r + ch.iv[k % ch.iv.length] + 12 * Math.floor(k / ch.iv.length));
  return out;
}

/* ----- recorded instruments ----- */
const AU_DIR = 'sounds/',
  AU_CDN = 'https://cdn.jsdelivr.net/npm/tonejs-instrument-';
// pk/v: npm package and version; n: which recorded notes to fetch; L: seconds kept; g: level; a/r: attack/release (s);
// cut: skip the slow swell at the start of a recording (0 = keep the natural attack); fb: synth stand-in; pan
const INST = {
  piano: {
    pk: 'piano',
    v: '1.1.2',
    n: ['C2', 'C3', 'C4', 'C5', 'C6'],
    L: 3,
    g: 0.5,
    a: 0.004,
    r: 0.5,
    fb: 'keys',
    pan: 0,
  },
  harp: {
    pk: 'harp',
    v: '1.1.1',
    n: ['C3', 'G3', 'D4', 'A4', 'E5', 'D6'],
    L: 3,
    g: 0.55,
    a: 0.003,
    r: 0.9,
    fb: 'pluck',
    pan: 0.35,
  },
  xylo: {
    pk: 'xylophone',
    v: '1.1.2',
    n: ['G4', 'C5', 'G5', 'C6', 'G6', 'C7'],
    L: 1.6,
    g: 0.42,
    a: 0.002,
    r: 0.4,
    fb: 'bell',
    pan: -0.25,
  },
  flute: {
    pk: 'flute',
    v: '1.1.2',
    n: ['C4', 'A4', 'E5', 'C6', 'A6'],
    L: 3.5,
    g: 0.5,
    a: 0.04,
    r: 0.25,
    cut: 0.4,
    fb: 'wind',
    pan: -0.12,
  },
  clarinet: {
    pk: 'clarinet',
    v: '1.1.2',
    n: ['F3', 'D4', 'As4', 'F5'],
    L: 3.5,
    g: 0.42,
    a: 0.03,
    r: 0.2,
    cut: 0.4,
    fb: 'wind',
    pan: 0.18,
  },
  violin: {
    pk: 'violin',
    v: '1.1.1',
    n: ['G3', 'E4', 'C5', 'A5', 'E6'],
    L: 4,
    g: 0.5,
    a: 0.05,
    r: 0.3,
    cut: 0.45,
    fb: 'str',
    pan: -0.3,
  },
  cello: {
    pk: 'cello',
    v: '1.1.1',
    n: ['C2', 'G2', 'D3', 'A3', 'E4'],
    L: 3,
    g: 0.55,
    a: 0.02,
    r: 0.22,
    cut: 0.45,
    fb: 'str',
    pan: 0.28,
  },
  bass: {
    pk: 'contrabass',
    v: '1.1.2',
    n: ['G1', 'E2', 'Cs3'],
    L: 4,
    g: 0.6,
    a: 0.03,
    r: 0.3,
    cut: 0.4,
    fb: 'str',
    pan: 0.1,
  },
  horn: {
    pk: 'french-horn',
    v: '1.1.2',
    n: ['G2', 'D3', 'A3', 'C4', 'D5'],
    L: 3,
    g: 0.55,
    a: 0.03,
    r: 0.3,
    cut: 0.5,
    fb: 'brass',
    pan: -0.15,
  },
  trumpet: {
    pk: 'trumpet',
    v: '1.1.2',
    n: ['As3', 'F4', 'D5', 'A5'],
    L: 2.5,
    g: 0.45,
    a: 0.02,
    r: 0.2,
    cut: 0.5,
    fb: 'brass',
    pan: 0.2,
  },
  trombone: {
    pk: 'trombone',
    v: '1.1.2',
    n: ['As1', 'F2', 'C3', 'Gs3', 'Ds4'],
    L: 3,
    g: 0.5,
    a: 0.025,
    r: 0.25,
    cut: 0.55,
    fb: 'brass',
    pan: 0.12,
  },
  tuba: {
    pk: 'tuba',
    v: '1.1.2',
    n: ['F1', 'Ds2', 'As2', 'F3'],
    L: 3,
    g: 0.55,
    a: 0.03,
    r: 0.25,
    cut: 0.5,
    fb: 'brass',
    pan: 0,
  },
  organ: {
    pk: 'organ',
    v: '1.1.1',
    n: ['C2', 'A2', 'Fs3', 'Ds4', 'C5'],
    L: 4,
    g: 0.32,
    a: 0.06,
    r: 0.5,
    cut: 0.4,
    fb: 'organ',
    pan: 0,
  },
};
// find where the sound really starts (and skip the slow bow/breath swell for sustained instruments)
function auTrim(b, cut) {
  const d = b.getChannelData(0),
    sr = b.sampleRate,
    W = Math.floor(sr * 0.01),
    lim = Math.min(d.length, sr * 1.6);
  let pk = 0;
  for (let i = 0; i < Math.min(d.length, sr * 4); i++) {
    const a = Math.abs(d[i]);
    if (a > pk) pk = a;
  }
  const rms = [];
  for (let i = 0; i + W <= lim; i += W) {
    let s = 0;
    for (let j = i; j < i + W; j++) s += d[j] * d[j];
    rms.push(Math.sqrt(s / W));
  }
  const mx = Math.max(...rms, 1e-6),
    th = mx * (cut || 0.06);
  let k = rms.findIndex(r => r >= th);
  if (k < 0) k = 0;
  return { o: Math.max(0, k * 0.01 - (cut ? 0.012 : 0.004)), n: 0.75 / Math.max(pk, 0.05) };
}
// The bytes of every recording are fetched ahead, at a calm moment (auPreload, a few seconds after the title is up,
// lowest network priority, a few at a time): no AudioContext is needed for that, so they are there before the first tap.
// They are decoded once the sound is on, one instrument at a time between frames (auWarm). A page opened straight from
// the disk cannot fetch files: it reads js/sounds.js instead (every recording in one script tag, which a disk page can
// load), and only if that file is missing goes to the jsDelivr CDN.
const AU_PRE = new Map(),
  AU_FILE = location.protocol === 'file:';
let AU_PACK = null;
function auPack() {
  return (
    AU_PACK ||
    (AU_PACK = new Promise((ok, ko) => {
      const s = document.createElement('script');
      s.src = 'js/sounds.js';
      s.onload = () => (window.SW_SOUNDS ? ok(window.SW_SOUNDS) : ko(new Error('pack')));
      s.onerror = () => {
        s.remove();
        ko(new Error('pack'));
      };
      document.head.appendChild(s);
    }))
  );
}
function auGet(name, nn, low) {
  const I = INST[name],
    cdn = () =>
      fetch(`${AU_CDN}${I.pk}-mp3@${I.v}/${nn}.mp3`).then(r => {
        if (!r.ok) throw new Error(r.status);
        return r.arrayBuffer();
      });
  if (AU_FILE)
    return auPack()
      .then(P => {
        const k = name + '/' + nn,
          b64 = P[k];
        if (!b64) throw new Error('pack ' + k);
        delete P[k];
        const bin = atob(b64),
          u = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        return u.buffer;
      })
      .catch(cdn);
  return fetch(`${AU_DIR}${name}/${nn}.mp3`, low ? { priority: 'low' } : undefined)
    .then(r => {
      if (!r.ok) throw new Error(r.status);
      return r.arrayBuffer();
    })
    .catch(e => {
      if (e && e.name === 'AbortError') throw e;
      return cdn();
    }); // (a fetch cut by leaving the page does not go to the CDN)
}
// the bytes of one recording: the prefetched ones if they are there (taken once: decoding detaches them), else fetched now
function auBytes(name, nn, low) {
  const k = name + '/' + nn;
  let p = AU_PRE.get(k);
  if (p && !low) AU_PRE.delete(k);
  if (!p) {
    p = auGet(name, nn, low);
    if (low) AU_PRE.set(k, p);
  }
  p.catch(() => AU_PRE.delete(k));
  return p;
}
// the order of need: the title song, the map song, then the rest (the music of the levels and of the finale)
function auOrder() {
  const o = [];
  for (const n of ['title', 'map'])
    if (SONG[n]) for (const i of SONG[n].inst) if (!o.includes(i)) o.push(i);
  for (const i in INST) if (!o.includes(i)) o.push(i);
  return o;
}
function auPreload(then) {
  if (AU_PL.st || !AU.smpOn || OPT.smp === false || typeof fetch !== 'function')
    return then && then();
  AU_PL.st = 1;
  const q = [];
  for (const name of auOrder()) for (const nn of INST[name].n) q.push([name, nn]);
  let run = 0,
    left = q.length;
  const next = () => {
    while (run < 3 && q.length) {
      const [name, nn] = q.shift();
      run++;
      const I = INST[name];
      (I.st ? Promise.resolve() : auBytes(name, nn, true))
        .catch(() => {})
        .then(() => {
          run--;
          left--;
          if (!left) {
            AU_PL.st = 2;
            then && then();
          } else next();
        });
    }
  };
  next();
  auWarm();
}
// decode ahead, one instrument at a time, at idle moments, once the sound is on (the AudioContext exists)
function auWarm() {
  if (AU_PL.w || !AC) return;
  const o = auOrder().filter(n => !INST[n].st);
  if (!o.length || !AU.smpOn || OPT.smp === false) return;
  AU_PL.w = 1;
  const idle = window.requestIdleCallback
    ? f => requestIdleCallback(f, { timeout: 1500 })
    : f => setTimeout(f, 200);
  const step = () => {
    const n = o.find(k => !INST[k].st);
    if (!n || !AC || OPT.smp === false) {
      AU_PL.w = 0;
      return;
    }
    auLoad(n);
    const I = INST[n];
    let w = 0;
    const wait = () =>
      I.s.length + (I.fail || 0) >= I.n.length || ++w > 150 ? idle(step) : setTimeout(wait, 100);
    wait();
  };
  idle(step);
}
function auLoad(name) {
  const I = INST[name];
  if (!I || I.st || !AC || !AU.smpOn || OPT.smp === false || typeof fetch !== 'function') return;
  I.st = 1;
  I.s = [];
  for (const nn of I.n)
    auBytes(name, nn)
      .then(ab => new Promise((ok, ko) => AC.decodeAudioData(ab, ok, ko)))
      .then(b => {
        const tr = auTrim(b, I.cut);
        I.s.push({ m: auPn(nn.replace('s', '#')), b: auCrop(b, tr.o, I.L || 3), o: 0, n: tr.n });
        I.s.sort((x, y) => x.m - y.m);
      })
      .catch(() => {
        I.fail = (I.fail || 0) + 1;
      });
}
// keep only what the music needs (mono, a few seconds, faded out): a phone does not have room for minutes of audio
function auCrop(b, o, secs) {
  const sr = b.sampleRate,
    st = Math.floor(o * sr),
    n = Math.max(1, Math.min(b.length - st, Math.floor(secs * sr))),
    nb = AC.createBuffer(1, n, sr),
    out = nb.getChannelData(0),
    nc = b.numberOfChannels;
  for (let c = 0; c < nc; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) out[i] += d[st + i] / nc;
  }
  const f = Math.min(n, Math.floor(sr * 0.3));
  for (let i = 0; i < f; i++) out[n - 1 - i] *= i / f;
  return nb;
}
function auNear(I, m) {
  let best = null,
    bd = 99;
  for (const s of I.s) {
    const dd = Math.abs(s.m - m);
    if (dd < bd) {
      bd = dd;
      best = s;
    }
  }
  return bd <= 9 ? best : null;
}
function auOut(out, pan) {
  if (pan && AC.createStereoPanner) {
    const p = AC.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan));
    p.connect(out);
    return p;
  }
  return out;
}
// play one note of an instrument (recorded if loaded, synthesized stand-in otherwise)
// o: out (bus), pan, att, rel, det (pitch factor)
function auNote(name, m, t, dur, v = 1, o = {}) {
  if (!AC || AU.vo > AU.max + (o.pri ? 30 : 0) || v <= 0) return;
  const I = INST[name];
  if (!I) return auSyn(name, m, t, dur, v, o);
  const S = OPT.smp !== false && I.s && auNear(I, m);
  if (!S) return auSyn(I.fb, m, t, dur, v * (I.fg || 1), Object.assign({ pan: I.pan }, o));
  const out = auOut(o.out || AU.mw, o.pan != null ? o.pan : I.pan),
    g = AC.createGain(),
    src = AC.createBufferSource();
  src.buffer = S.b;
  src.playbackRate.value = Math.pow(2, (m - S.m) / 12) * (o.det || 1);
  const a = o.att != null ? o.att : I.a,
    r = o.rel != null ? o.rel : I.r,
    pk = v * I.g * S.n,
    hold = t + Math.max(a, dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(pk, t + a);
  g.gain.setValueAtTime(pk, hold);
  g.gain.setTargetAtTime(0, hold, r / 4);
  src.connect(g);
  g.connect(out);
  src.start(t, S.o);
  src.stop(hold + r * 1.7 + 0.05);
  if (AU.offline)
    src.onended = () => {
      g.disconnect();
      if (out !== (o.out || AU.mw)) out.disconnect();
    };
  else {
    AU.vo++;
    src.onended = () => {
      AU.vo--;
      g.disconnect();
      if (out !== (o.out || AU.mw)) out.disconnect();
    };
  }
}
// small helpers for raw voices
function auOsc(type, f, t) {
  const o = AC.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  return o;
}
function auEnv(g, t, a, pk, hold, r) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(pk, 0.0002), t + a);
  g.gain.setValueAtTime(Math.max(pk, 0.0002), t + Math.max(a, hold));
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a, hold) + r);
}
function auDone(src, nodes) {
  if (AU.offline) {
    src.onended = () => nodes.forEach(n => n.disconnect());
    return;
  }
  AU.vo++;
  src.onended = () => {
    AU.vo--;
    nodes.forEach(n => n.disconnect());
  };
} // (a song being prepared off-line: its voices are not live ones)
// synthesized instruments (stand-ins and pure synths)
function auSyn(kind, m, t, dur, v = 1, o = {}) {
  if (!AC || AU.vo > AU.max + (o.pri ? 30 : 0)) return;
  const f = auHz(m) * (o.det || 1),
    out = auOut(o.out || AU.mw, o.pan || 0),
    g = AC.createGain(),
    oscs = [];
  let tail = 0.3,
    node = g;
  const lp = (fr, q) => {
    const fl = AC.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(fr, t);
    fl.Q.value = q || 0.7;
    fl.connect(g);
    return fl;
  };
  switch (kind) {
    case 'keys':
    case 'pluck': {
      // piano / harp: triangle + soft octave, fast decay
      const fl = lp(Math.min(6000, f * (kind === 'pluck' ? 5 : 7)));
      fl.frequency.exponentialRampToValueAtTime(Math.max(200, f * 1.5), t + 1.2);
      const a = auOsc('triangle', f, t),
        b = auOsc('sine', f * 2, t),
        bg = AC.createGain();
      bg.gain.value = 0.3;
      a.connect(fl);
      b.connect(bg);
      bg.connect(fl);
      oscs.push(a, b);
      tail = kind === 'pluck' ? 1.1 : 1.4;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(tail, dur + 0.6));
      tail = Math.min(tail, dur + 0.6);
      break;
    }
    case 'bell': {
      // FM bell / celesta / music box
      const c = auOsc('sine', f, t),
        mo = auOsc('sine', f * 3.5, t),
        mg = AC.createGain();
      mg.gain.setValueAtTime(f * 2.2, t);
      mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2);
      mo.connect(mg);
      mg.connect(c.frequency);
      c.connect(g);
      oscs.push(c, mo);
      tail = Math.max(0.8, Math.min(2.4, dur + 1));
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2 * v, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
      break;
    }
    case 'str':
    case 'pad': {
      // bowed strings / warm pad: detuned saws through a low-pass
      const fl = lp(Math.min(3200, f * (kind === 'pad' ? 3 : 4)), 0.8);
      for (const dt of [-7, 6]) {
        const s = auOsc('sawtooth', f, t);
        s.detune.value = dt;
        s.connect(fl);
        oscs.push(s);
      }
      const a = o.att != null ? o.att : kind === 'pad' ? 0.5 : 0.07;
      tail = o.rel || 0.35;
      auEnv(g, t, a, 0.07 * v, dur, tail);
      break;
    }
    case 'brass': {
      // saw with a filter that opens on the attack
      const fl = lp(f * 1.2, 1.2);
      fl.frequency.exponentialRampToValueAtTime(Math.min(5000, f * 6), t + 0.06);
      fl.frequency.exponentialRampToValueAtTime(Math.min(3500, f * 3.2), t + 0.3);
      for (const dt of [-5, 5]) {
        const s = auOsc('sawtooth', f, t);
        s.detune.value = dt;
        s.connect(fl);
        oscs.push(s);
      }
      tail = 0.25;
      auEnv(g, t, 0.035, 0.08 * v, dur, tail);
      break;
    }
    case 'wind': {
      // flute / clarinet: sine + a little triangle + slow vibrato
      const fl = lp(Math.min(5000, f * 3)),
        a = auOsc('sine', f, t),
        b = auOsc('triangle', f, t),
        bg = AC.createGain();
      bg.gain.value = 0.35;
      const lfo = auOsc('sine', 5.2, t),
        lg = AC.createGain();
      lg.gain.value = 6;
      lfo.connect(lg);
      lg.connect(a.detune);
      lg.connect(b.detune);
      a.connect(fl);
      b.connect(bg);
      bg.connect(fl);
      oscs.push(a, b, lfo);
      tail = 0.2;
      auEnv(g, t, 0.06, 0.16 * v, dur, tail);
      break;
    }
    case 'organ': {
      // drawbars 8' 4' 2⅔' 2'
      const fl = lp(4500);
      [
        [1, 1],
        [2, 0.6],
        [3, 0.3],
        [4, 0.25],
      ].forEach(([h, a]) => {
        const s = auOsc('sine', f * h, t),
          sg = AC.createGain();
        sg.gain.value = a;
        s.connect(sg);
        sg.connect(fl);
        oscs.push(s);
      });
      tail = 0.4;
      auEnv(g, t, 0.05, 0.09 * v, dur, tail);
      break;
    }
    case 'sub': {
      const s = auOsc('sine', f, t);
      s.connect(g);
      oscs.push(s);
      tail = 0.12;
      auEnv(g, t, 0.01, 0.4 * v, dur, tail);
      break;
    }
    case 'dist': {
      // distorted bass for the corrupted boss
      const ws = AC.createWaveShaper(),
        cv = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) {
        const x = i / 512 - 1;
        cv[i] = Math.tanh(x * 4);
      }
      ws.curve = cv;
      const fl = lp(900, 2);
      fl.frequency.exponentialRampToValueAtTime(260, t + Math.min(dur, 0.25));
      ws.connect(fl);
      for (const dt of [-10, 0, 9]) {
        const s = auOsc('sawtooth', f, t);
        s.detune.value = dt;
        s.connect(ws);
        oscs.push(s);
      }
      tail = 0.08;
      auEnv(g, t, 0.006, 0.22 * v, dur, tail);
      break;
    }
    case 'lead': {
      // bright square lead (only for the most intense moments)
      const fl = lp(Math.min(4200, f * 5), 2);
      const s = auOsc('square', f, t),
        s2 = auOsc('sawtooth', f * 1.003, t);
      s.connect(fl);
      s2.connect(fl);
      oscs.push(s, s2);
      tail = 0.15;
      auEnv(g, t, 0.01, 0.045 * v, dur, tail);
      break;
    }
    default:
      return;
  }
  g.connect(out);
  oscs.forEach(x => {
    x.start(t);
    x.stop(t + Math.max(dur, 0.01) + tail + 0.1);
  });
  auDone(oscs[0], [g].concat(out !== (o.out || AU.mw) ? [out] : []));
}
// a choir singing "aah" (or "ooh"): detuned saws through vowel formant filters
const VOW = {
  a: [
    [730, 1, 9],
    [1090, 0.5, 11],
    [2440, 0.22, 13],
  ],
  o: [
    [400, 1, 8],
    [800, 0.4, 10],
    [2600, 0.08, 12],
  ],
  e: [
    [530, 1, 9],
    [1840, 0.45, 12],
    [2480, 0.25, 13],
  ],
};
function auChoir(ms, t, dur, v = 1, o = {}) {
  if (!AC || AU.vo > AU.max - 6 + (o.pri ? 30 : 0)) return;
  const out = o.out || AU.mw,
    inG = AC.createGain(),
    sum = AC.createGain(),
    env = AC.createGain(),
    oscs = [];
  const lfo = auOsc('sine', 5.1, t),
    lg = AC.createGain();
  lg.gain.value = 9;
  lfo.connect(lg);
  oscs.push(lfo);
  for (const m of ms)
    for (const dt of [-11, 0, 12]) {
      const s = auOsc('sawtooth', auHz(m), t);
      s.detune.value = dt + (Math.random() - 0.5) * 6;
      lg.connect(s.detune);
      s.connect(inG);
      oscs.push(s);
    }
  inG.gain.value = 0.5 / Math.sqrt(ms.length * 3);
  for (const [fr, a, q] of VOW[o.vow || 'a']) {
    const bp = AC.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = fr;
    bp.Q.value = q;
    const ag = AC.createGain();
    ag.gain.value = a * 3.2;
    inG.connect(bp);
    bp.connect(ag);
    ag.connect(sum);
  }
  const lp = AC.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3600;
  sum.connect(lp);
  lp.connect(env);
  env.connect(out);
  const a = o.att != null ? o.att : 0.45,
    r = o.rel != null ? o.rel : 0.8;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(0.5 * v, t + a);
  env.gain.setValueAtTime(0.5 * v, t + Math.max(a, dur));
  env.gain.setTargetAtTime(0, t + Math.max(a, dur), r / 4);
  oscs.forEach(x => {
    x.start(t);
    x.stop(t + Math.max(a, dur) + r * 1.7 + 0.1);
  });
  auDone(oscs[0], [env, inG, sum, lp]);
}
// noise burst through a filter (with an optional sweep)
function auNz(t, dur, type, f0, f1, v, o = {}) {
  if (!AC || AU.vo > AU.max + 10) return;
  const s = AC.createBufferSource(),
    fl = AC.createBiquadFilter(),
    g = AC.createGain(),
    out = auOut(o.out || AU.md, o.pan || 0);
  s.buffer = noiseBuf;
  s.loop = true;
  s.playbackRate.value = o.rate || 1;
  fl.type = type;
  fl.Q.value = o.q || 0.8;
  fl.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const a = o.a || 0.002;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a);
  if (o.hold) g.gain.setValueAtTime(Math.max(v, 0.0002), t + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl);
  fl.connect(g);
  g.connect(out);
  s.start(t, Math.random() * 1.5);
  s.stop(t + dur + 0.05);
  auDone(s, [g, fl].concat(out !== (o.out || AU.md) ? [out] : []));
}
// a pitched "thump": sine that drops in pitch (kicks, toms, taiko, timpani, heartbeats, impacts)
function auThump(t, f0, f1, dur, v, o = {}) {
  if (!AC || AU.vo > AU.max + 10) return;
  const s = auOsc(o.w || 'sine', f0, t),
    g = AC.createGain(),
    out = auOut(o.out || AU.md, o.pan || 0);
  s.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + (o.drop || dur * 0.6));
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + (o.a || 0.003));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(g);
  g.connect(out);
  s.start(t);
  s.stop(t + dur + 0.05);
  auDone(s, [g].concat(out !== (o.out || AU.md) ? [out] : []));
}
// drum kit (all synthesized: they sound better than tiny samples and cost nothing to download)
function auDrum(k, t, v = 1, o = {}) {
  if (!AC || v <= 0) return;
  const out = o.out || AU.md,
    wet = o.wet || AU.mw,
    P = { out };
  switch (k) {
    case 'kick':
      auThump(t, 130, 44, 0.42, 0.95 * v, Object.assign({ drop: 0.09 }, P));
      auNz(t, 0.02, 'highpass', 2500, 0, 0.12 * v, P);
      break;
    case 'snare':
      auNz(t, 0.2, 'bandpass', 1900, 1500, 0.42 * v, Object.assign({ q: 0.6 }, P));
      auThump(t, 210, 160, 0.09, 0.3 * v, P);
      auNz(t, 0.28, 'highpass', 4500, 0, 0.12 * v, { out: wet });
      break;
    case 'rim':
      auNz(t, 0.05, 'bandpass', 2600, 0, 0.3 * v, Object.assign({ q: 3 }, P));
      auThump(t, 420, 380, 0.04, 0.15 * v, P);
      break;
    case 'hat':
      auNz(t, 0.045, 'highpass', 8000, 0, 0.14 * v, Object.assign({ pan: 0.25 }, P));
      break;
    case 'ohat':
      auNz(t, 0.28, 'highpass', 7500, 0, 0.11 * v, Object.assign({ pan: 0.25 }, P));
      break;
    case 'crash':
      auNz(t, 2.2, 'highpass', 5200, 3000, 0.2 * v, Object.assign({ pan: -0.2 }, { out: wet }));
      auNz(t, 0.9, 'bandpass', 9000, 0, 0.1 * v, { out: wet, q: 0.8 });
      break;
    case 'taiko':
      auThump(t, 95, 52, 0.75, 0.9 * v, Object.assign({ drop: 0.2 }, { out: wet }));
      auNz(t, 0.25, 'lowpass', 700, 200, 0.28 * v, { out: wet });
      break;
    case 'tom':
      auThump(
        t,
        o.f || 150,
        (o.f || 150) * 0.66,
        0.4,
        0.6 * v,
        Object.assign({ drop: 0.18 }, { out: wet })
      );
      auNz(t, 0.08, 'bandpass', 900, 0, 0.1 * v, P);
      break;
    case 'frame':
      auThump(t, 170, 120, 0.3, 0.45 * v, { out: wet, drop: 0.12 });
      auNz(t, 0.06, 'bandpass', 1400, 0, 0.12 * v, { out: wet, q: 1.2 });
      break;
    case 'timp': {
      const f = auHz(o.m || 38);
      auThump(t, f * 1.02, f, 1.6, 0.7 * v, { out: wet, drop: 0.1 });
      auThump(t, f * 1.51, f * 1.5, 0.9, 0.2 * v, { out: wet, drop: 0.1 });
      auNz(t, 0.12, 'lowpass', 600, 0, 0.2 * v, { out: wet });
      break;
    }
    case 'heart':
      auThump(t, 70, 34, 0.32, 0.9 * v, { out, drop: 0.12 });
      auThump(t + 0.17, 58, 30, 0.3, 0.6 * v, { out, drop: 0.12 });
      break;
    case 'metal':
      auNz(t, 0.16, 'bandpass', 3200, 1800, 0.3 * v, Object.assign({ q: 6 }, { out: wet }));
      auThump(t, 620, 560, 0.25, 0.12 * v, { out: wet, w: 'triangle' });
      break;
    case 'swell':
      auNz(t, o.d || 1.6, 'bandpass', 300, 5000, 0.18 * v, {
        out: wet,
        a: (o.d || 1.6) * 0.92,
        q: 0.7,
      });
      break; // reverse-cymbal swell leading into a hit
  }
}
/* ---------- sound (effects) ---------- */
// a tone that glides from f0 to f1 (soft attack, smooth decay, optional low-pass and vibrato)
function auTone(t, f0, f1, dur, v, o = {}) {
  if (!AC || AU.vo > AU.max + 16) return;
  const s = auOsc(o.w || 'sine', f0, t),
    g = AC.createGain(),
    out = auOut(o.out || AU.o || AU.sw, o.pan || 0),
    nodes = [g];
  if (f1 && f1 !== f0)
    s.frequency.exponentialRampToValueAtTime(Math.max(f1, 10), t + (o.glide || dur));
  let head = s;
  if (o.lp) {
    const fl = AC.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.value = o.lp;
    fl.Q.value = o.q || 0.7;
    head.connect(fl);
    head = fl;
    nodes.push(fl);
  }
  if (o.vib) {
    const l = auOsc('sine', o.vib, t),
      lg = AC.createGain();
    lg.gain.value = o.vd || 30;
    l.connect(lg);
    lg.connect(s.detune);
    l.start(t);
    l.stop(t + dur + 0.1);
  }
  const a = o.a || 0.006;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(v, 0.0002), t + a);
  if (o.hold) g.gain.setValueAtTime(Math.max(v, 0.0002), t + o.hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  head.connect(g);
  g.connect(out);
  s.start(t);
  s.stop(t + dur + 0.05);
  auDone(s, nodes.concat(out !== (o.out || AU.o || AU.sw) ? [out] : []));
}
// a monster growl: detuned saws through distortion, shaken by a fast tremolo
function auGrowl(t, f0, f1, dur, v, o = {}) {
  if (!AC) return;
  const ws = AC.createWaveShaper(),
    cv = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) cv[i] = Math.tanh((i / 512 - 1) * 5);
  ws.curve = cv;
  const fl = AC.createBiquadFilter();
  fl.type = 'lowpass';
  fl.frequency.setValueAtTime(o.lp || 900, t);
  fl.frequency.exponentialRampToValueAtTime(Math.max(120, (o.lp || 900) * 0.35), t + dur);
  fl.Q.value = 3;
  const am = AC.createGain(),
    g = AC.createGain(),
    trem = auOsc('sine', o.rate || 27, t),
    tg = AC.createGain();
  tg.gain.value = 0.45;
  am.gain.value = 0.55;
  trem.connect(tg);
  tg.connect(am.gain);
  const oscs = [trem];
  for (const dt of [-14, 0, 11]) {
    const s = auOsc('sawtooth', f0, t);
    s.detune.value = dt;
    s.frequency.exponentialRampToValueAtTime(Math.max(f1, 15), t + dur);
    s.connect(ws);
    oscs.push(s);
  }
  ws.connect(fl);
  fl.connect(am);
  am.connect(g);
  g.connect(o.out || AU.sw);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + (o.a || 0.12));
  g.gain.setValueAtTime(v, t + dur * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  oscs.forEach(x => {
    x.start(t);
    x.stop(t + dur + 0.05);
  });
  auDone(oscs[1], [g, am, fl, ws]);
}
const PENT = [72, 74, 76, 79, 81, 84, 86, 88];
const vr = () => 0.94 + Math.random() * 0.12;
const SFX = {};
{
  const P = () => ({ out: AU.o || AU.sw }),
    nz = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, Object.assign(P(), o)),
    th = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, Object.assign(P(), o));
  const tn = auTone,
    bell = (m, t, d, v) => auSyn('bell', m, t, d, v, P()),
    pl = (i, m, t, d, v) => auNote(i, m, t, d, v, P());
  const pick = a => a[(Math.random() * a.length) | 0];
  Object.assign(SFX, {
    // spells
    cast: t => {
      bell(pick(PENT) + 12, t, 0.4, 0.24);
      tn(t, 520 * vr(), 1150, 0.13, 0.055);
      nz(t, 0.17, 'bandpass', 800, 3400, 0.08, { q: 1.3, a: 0.03 });
    },
    dcast: t => {
      tn(t, 240, 70, 0.32, 0.13, { w: 'triangle', lp: 900 });
      nz(t, 0.3, 'bandpass', 700, 140, 0.12, { q: 2, a: 0.02 });
      th(t, 95, 40, 0.3, 0.2);
      bell(pick(PENT) - 12, t, 0.6, 0.15);
    },
    hit: t => {
      th(t, 200 * vr(), 70, 0.11, 0.38);
      nz(t, 0.07, 'bandpass', 1600 * vr(), 800, 0.16);
    },
    thud: t => {
      th(t, 115 * vr(), 48, 0.17, 0.42);
      nz(t, 0.13, 'lowpass', 700, 200, 0.22);
    },
    boing: t => {
      tn(t, 170, 540, 0.14, 0.2);
      tn(t + 0.12, 540, 250, 0.18, 0.12, { vib: 9, vd: 40 });
    },
    croc: t => {
      nz(t, 0.045, 'bandpass', 2600, 0, 0.3, { q: 2 });
      nz(t + 0.065, 0.045, 'bandpass', 2100, 0, 0.24, { q: 2 });
      th(t, 260, 110, 0.11, 0.22);
    },
    coin: t => {
      pl('xylo', 88, t, 0.3, 0.75);
      pl('xylo', 95, t + 0.075, 0.6, 0.75);
    },
    break: t => {
      const k = vr();
      nz(t, 0.3, 'bandpass', 1300 * k, 450, 0.38, { q: 0.9 });
      nz(t + 0.03, 0.08, 'highpass', 3000, 0, 0.2);
      nz(t + 0.09, 0.06, 'bandpass', 2300 * k, 0, 0.16, { q: 3 });
      nz(t + 0.15, 0.05, 'bandpass', 1700 * k, 0, 0.12, { q: 3 });
      th(t, 150, 58, 0.22, 0.32);
    },
    freeze: t => {
      bell(91, t, 0.7, 0.45);
      bell(98, t + 0.06, 0.6, 0.32);
      bell(103, t + 0.12, 0.5, 0.2);
      nz(t, 0.55, 'highpass', 6000, 9500, 0.1, { a: 0.05 });
    },
    boom: t => {
      th(t, 95 * vr(), 30, 1, 0.95, { drop: 0.4 });
      nz(t, 1.2, 'lowpass', 2400, 110, 0.75);
      nz(t, 0.45, 'bandpass', 850, 300, 0.38, { q: 0.6 });
      nz(t + 0.02, 0.25, 'highpass', 3200, 0, 0.16);
      nz(t + 0.12, 0.7, 'lowpass', 400, 80, 0.3, { a: 0.08 });
    },
    zap: t => {
      nz(t, 0.22, 'highpass', 2600, 0, 0.28);
      tn(t, 1500, 220, 0.18, 0.09, { w: 'sawtooth', lp: 3500 });
      nz(t + 0.05, 0.06, 'bandpass', 5000, 0, 0.18, { q: 2 });
      th(t, 110, 55, 0.2, 0.25);
    },
    wall: t => {
      nz(t, 0.65, 'lowpass', 520, 110, 0.55);
      th(t, 72, 34, 0.55, 0.55, { drop: 0.3 });
      nz(t + 0.05, 0.3, 'bandpass', 900, 300, 0.12);
    },
    hurt: t => {
      tn(t, 540, 250, 0.24, 0.2, { w: 'triangle' });
      tn(t, 400, 185, 0.27, 0.12);
      nz(t, 0.13, 'bandpass', 1300, 0, 0.18);
      th(t, 130, 60, 0.22, 0.35);
    },
    pop: t => {
      const k = vr();
      tn(t, 420 * k, 1300 * k, 0.085, 0.36, { a: 0.002, glide: 0.06 });
    },
    evil: t => {
      auChoir([45, 46, 52], t, 0.55, 0.55, { out: AU.sw, vow: 'o', att: 0.06, rel: 0.6 });
      th(t, 82, 38, 0.6, 0.4, { drop: 0.3 });
      nz(t, 0.6, 'bandpass', 300, 120, 0.15, { q: 3, a: 0.05 });
    },
    win: t => {
      [72, 76, 79, 84].forEach((m, i) => pl('harp', m, t + i * 0.075, 0.9, 0.7));
      bell(96, t + 0.3, 1, 0.3);
    },
    tick: t => {
      tn(t, 1500, 1420, 0.05, 0.14);
      nz(t, 0.03, 'bandpass', 3200, 0, 0.1, { q: 2 });
    },
    add: (t, n) => {
      const m = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93][Math.max(0, Math.min(9, (n | 0) - 1))];
      bell(m, t, 0.45, 0.42);
      tn(t, auHz(m), auHz(m) * 1.01, 0.12, 0.06, { w: 'triangle' });
    },
    lvl: t => {
      [79, 84, 88, 91].forEach((m, i) => pl('xylo', m, t + i * 0.06, 0.4, 0.7));
      bell(96, t + 0.22, 1.1, 0.3);
      nz(t + 0.2, 0.6, 'highpass', 7000, 0, 0.06, { a: 0.05 });
    },
    remove: t => {
      tn(t, 640, 300, 0.13, 0.15);
      nz(t, 0.05, 'bandpass', 1800, 0, 0.07);
    },
    spawn: t => {
      nz(t, 0.28, 'bandpass', 480, 1700, 0.32, { a: 0.09, q: 1.5 });
      tn(t, 200, 340, 0.2, 0.08);
    },
    squeak: t => {
      tn(t, 1800, 2600, 0.07, 0.07);
      tn(t + 0.07, 2400, 1900, 0.06, 0.05);
    },
    step: t => {
      th(t, 62, 30, 0.45, 0.75, { drop: 0.16 });
      nz(t, 0.28, 'lowpass', 280, 70, 0.38);
    },
    horn: t => {
      pl('horn', 50, t, 1.1, 0.95);
      pl('horn', 57, t + 0.16, 0.95, 0.75);
      pl('trombone', 38, t, 1.2, 0.7);
    },
    fanfare: t => {
      [72, 76, 79].forEach((m, i) => pl('trumpet', m, t + i * 0.13, 0.11, 0.8));
      pl('trumpet', 84, t + 0.39, 0.7, 0.9);
      pl('trumpet', 76, t + 0.39, 0.7, 0.55);
      auDrum('timp', t + 0.39, 0.7, { out: AU.sw, wet: AU.sw, m: 36 });
    },
    sad: t => {
      [67, 66, 65, 64].forEach((m, i) =>
        pl('clarinet', m, t + i * 0.32, i === 3 ? 0.8 : 0.28, 0.6)
      );
    },
    grow: t => {
      tn(t, 300, 900, 0.42, 0.12);
      tn(t + 0.05, 450, 1350, 0.36, 0.05, { w: 'triangle' });
      nz(t, 0.42, 'bandpass', 1800, 4200, 0.09, { a: 0.12 });
    },
    whoosh: t => {
      nz(t, 0.34, 'bandpass', 500 * vr(), 2700, 0.5, { a: 0.11, q: 1.2 });
    },
    fireup: t => {
      nz(t, 0.42, 'bandpass', 380, 1700, 0.32, { a: 0.06, q: 0.8 });
      [0.05, 0.13, 0.22].forEach(d => nz(t + d, 0.04, 'highpass', 3500, 0, 0.1));
      th(t, 120, 70, 0.3, 0.22);
    },
    gulp: t => {
      tn(t, 430, 140, 0.16, 0.26);
      tn(t + 0.14, 210, 90, 0.15, 0.2);
    },
    thunder: t => {
      nz(t, 0.16, 'highpass', 2000, 0, 0.55);
      nz(t + 0.04, 2, 'lowpass', 1000, 80, 0.75, { a: 0.04 });
      th(t, 60, 28, 1.4, 0.55, { drop: 0.7 });
    },
    timestop: t => {
      nz(t, 0.7, 'highpass', 4500, 600, 0.26, { a: 0.62 });
      tn(t, 1200, 150, 0.95, 0.13);
      bell(60, t + 0.62, 1.8, 0.55);
      bell(67, t + 0.62, 1.6, 0.3);
      th(t + 0.62, 80, 38, 0.7, 0.45);
    },
    rumble: t => {
      nz(t, 1.1, 'lowpass', 190, 80, 0.55, { a: 0.12 });
      th(t, 52, 32, 1.1, 0.45, { drop: 0.9 });
    },
    snore: t => {
      nz(t, 0.7, 'lowpass', 520, 240, 0.18, { a: 0.32 });
      tn(t, 110, 92, 0.7, 0.06, { w: 'sawtooth', lp: 380, a: 0.3 });
    },
    chest: t => {
      [72, 74, 76, 79, 81, 84, 86, 88, 91].forEach((m, i) =>
        pl('harp', m, t + i * 0.042, 0.8, 0.55)
      );
      bell(96, t + 0.4, 1.4, 0.4);
      bell(103, t + 0.48, 1.2, 0.25);
    },
    ko: t => {
      tn(t, 620, 90, 0.75, 0.17, { w: 'triangle', vib: 7, vd: 60 });
      tn(t, 460, 70, 0.75, 0.1);
      th(t + 0.55, 90, 40, 0.3, 0.3);
    },
    splash: t => {
      nz(t, 0.48, 'bandpass', 1900, 420, 0.38, { q: 0.7 });
      for (let i = 0; i < 3; i++) {
        const f = 500 + Math.random() * 700;
        tn(t + 0.12 + i * 0.07, f, f * 1.9, 0.06, 0.08, { a: 0.002 });
      }
    },
    click: t => {
      tn(t, 1300, 1120, 0.04, 0.11);
      nz(t, 0.02, 'bandpass', 4200, 0, 0.04, { q: 3 });
    },
    clash: t => {
      const k = vr();
      [
        [1240, 0.5],
        [1873, 0.35],
        [2650, 0.3],
        [3410, 0.22],
      ].forEach(([f, d], i) => tn(t, f * k, f * k * 0.995, d, 0.13 / (1 + i * 0.4), { a: 0.001 }));
      nz(t, 0.12, 'highpass', 3500, 0, 0.3);
    },
    page: t => {
      nz(t, 0.26, 'bandpass', 2600, 3800, 0.2, { a: 0.05, q: 0.8 });
      nz(t + 0.13, 0.15, 'bandpass', 3600, 2400, 0.12, { q: 0.8 });
    },
    note: t => {
      const m = pick(PENT);
      pl('harp', m, t, 0.9, 0.7);
      bell(m + 12, t, 0.5, 0.12);
    },
    portal: t => {
      tn(t, 220, 1760, 0.55, 0.1);
      nz(t, 0.65, 'bandpass', 300, 3200, 0.22, { a: 0.32 });
      [84, 88, 91, 96].forEach((m, i) => bell(m, t + 0.4 + i * 0.05, 0.8, 0.2));
    },
    shield: t => {
      bell(88, t, 0.55, 0.32);
      bell(95, t + 0.04, 0.45, 0.22);
      tn(t, 900, 1380, 0.26, 0.07);
      nz(t, 0.32, 'highpass', 5200, 0, 0.08, { a: 0.03 });
    },
    rain: t => {
      nz(t, 1.3, 'highpass', 2600, 0, 0.13, { a: 0.22, hold: 0.8 });
    },
    wind: t => {
      nz(t, 1.25, 'bandpass', 330, 950, 0.55, { a: 0.42, q: 1.6 });
    },
    web: t => {
      nz(t, 0.13, 'bandpass', 2300, 800, 0.26, { q: 2 });
      tn(t, 920, 300, 0.13, 0.12, { w: 'triangle' });
    },
    potion: t => {
      [0, 0.07, 0.15].forEach(d => {
        const f = 480 + Math.random() * 520;
        tn(t + d, f, f * 1.8, 0.07, 0.15, { a: 0.002 });
      });
    },
    magic: t => {
      for (let i = 0; i < 6; i++)
        bell(
          PENT[(i * 2 + ((Math.random() * 2) | 0)) % PENT.length] + 12,
          t + i * 0.055,
          0.7,
          0.22
        );
      nz(t, 0.6, 'highpass', 6500, 0, 0.07, { a: 0.1 });
    },
    sring: t => {
      bell(96, t, 0.9, 0.38);
      bell(103, t + 0.08, 0.8, 0.28);
      tn(t, 2000, 4200, 0.32, 0.035);
    },
  });
}
// the sounds of the six newer synergies (Plante carnivore … Lance-filet) and of their discovery medal
{
  const P = () => ({ out: AU.o || AU.sw }),
    nz = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, Object.assign(P(), o)),
    th = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, Object.assign(P(), o)),
    tn = (t, f0, f1, d, v, o) => auTone(t, f0, f1, d, v, Object.assign(P(), o)),
    bell = (m, t, d, v) => auSyn('bell', m, t, d, v, P()),
    vr = () => 0.9 + Math.random() * 0.2;
  Object.assign(SFX, {
    // a big wet « CHOMP »: two jaw clacks + a gulp drop
    chomp: t => {
      const k = vr();
      nz(t, 0.06, 'bandpass', 2400 * k, 900, 0.32, { q: 2.2 });
      th(t, 240 * k, 70, 0.16, 0.42);
      nz(t + 0.09, 0.05, 'bandpass', 1900 * k, 700, 0.26, { q: 2.5 });
      tn(t + 0.05, 380 * k, 140, 0.16, 0.08, { w: 'triangle' });
    },
    // eel spark: a short crackle and a buzzing saw
    eelzap: t => {
      nz(t, 0.09, 'highpass', 5200, 2600, 0.2, { q: 0.7 });
      tn(t, 1150 * vr(), 320, 0.11, 0.05, { w: 'sawtooth', lp: 3600 });
      nz(t + 0.04, 0.05, 'bandpass', 3400, 0, 0.12, { q: 4 });
    },
    // firework launch: a rising whistle and a hiss
    fwlaunch: t => {
      tn(t, 700 * vr(), 2300, 0.55, 0.05, { w: 'sine', vib: 14, vd: 30 });
      nz(t, 0.5, 'highpass', 2600, 6000, 0.1, { a: 0.05 });
    },
    // firework burst: a soft boom, crackles, a sparkle bell
    fwburst: t => {
      th(t, 130 * vr(), 45, 0.45, 0.42);
      nz(t, 0.35, 'lowpass', 1800, 300, 0.25);
      for (let i = 0; i < 6; i++)
        nz(t + 0.08 + i * 0.045 + Math.random() * 0.03, 0.03, 'highpass', 4500, 0, 0.12);
      bell(PENT[(Math.random() * PENT.length) | 0] + 12, t + 0.03, 0.6, 0.18);
    },
    // vacuum: a long rising whoosh with a wobble
    vacuum: t => {
      nz(t, 1.5, 'bandpass', 300, 2400, 0.3, { q: 1.6, a: 0.15, hold: 1.0 });
      tn(t, 110, 260, 1.4, 0.07, { w: 'triangle', vib: 7, vd: 25, lp: 900 });
      bell(84, t + 1.2, 0.5, 0.12);
    },
    // a popcorn « pok »
    popcorn: t => {
      const k = vr();
      th(t, 1100 * k, 320, 0.05, 0.3);
      nz(t, 0.035, 'bandpass', 2800 * k, 0, 0.2, { q: 3 });
    },
    // the net: a swish and a soft rope thump
    net: t => {
      nz(t, 0.22, 'bandpass', 900, 2600, 0.22, { q: 1.2, a: 0.02 });
      th(t + 0.12, 150, 60, 0.18, 0.32);
      tn(t + 0.12, 420, 300, 0.2, 0.05, { w: 'triangle', vib: 10, vd: 25 });
    },
    // discovery sting for a new synergy (played after the game's « win »)
    synnew: t => {
      [79, 83, 86, 91].forEach((m, i) => bell(m, t + 0.18 + i * 0.07, 0.7, 0.16));
    },
  });
}
const lastS = {};
// sounds made by the spells: they have their own volume slider ("Sorts")
const SPELL_SFX = new Set([
  'cast',
  'dcast',
  'hit',
  'thud',
  'pop',
  'boom',
  'zap',
  'freeze',
  'fireup',
  'splash',
  'croc',
  'boing',
  'grow',
  'web',
  'potion',
  'gulp',
  'timestop',
  'thunder',
  'wind',
  'rain',
  'wall',
  'note',
  'clash',
  'break',
  'sring',
  'chomp',
  'eelzap',
  'fwlaunch',
  'fwburst',
  'vacuum',
  'popcorn',
  'net',
]);
function sfx(type, arg = 1) {
  // behind the menus only the buttons make sounds: the demo fight in the background stays silent
  if (!type || OPT.sfx <= 0 || OPT.mute || (G.sub === 'menu' && (AU.demo || !UI_SFX.has(type))))
    return;
  try {
    ensureAudio();
    if (!AC || !SFX[type]) return;
    const now = AC.currentTime;
    if (lastS[type] && now - lastS[type] < 0.05) return;
    lastS[type] = now;
    AU.o = SPELL_SFX.has(type) ? AU.sp : null;
    try {
      SFX[type](now + 0.005, arg);
    } finally {
      AU.o = null;
    }
  } catch (e) {}
}
// the Devourer and the Seraph's big moments
function dvSfx(k) {
  if (OPT.sfx <= 0 || OPT.mute) return;
  ensureAudio();
  if (!AC) return;
  const t = AC.currentTime + 0.005,
    P = { out: AU.sw },
    nz = (t2, d, ty, f0, f1, v, o) => auNz(t2, d, ty, f0, f1, v, Object.assign({ out: AU.sw }, o)),
    th = (t2, f0, f1, d, v, o) => auThump(t2, f0, f1, d, v, Object.assign({ out: AU.sw }, o)),
    bell = (m, t2, d, v) => auSyn('bell', m, t2, d, v, P);
  try {
    switch (k) {
      case 'roar':
        auGrowl(t, 92, 38, 2.2, 0.38, { lp: 1000 });
        nz(t, 2.2, 'bandpass', 950, 130, 0.38, { q: 2.2, a: 0.15, hold: 1 });
        th(t, 58, 28, 2, 0.6, { drop: 1.6, a: 0.1 });
        break;
      case 'drone':
        auGrowl(t, 37, 31, 5, 0.22, { lp: 260, rate: 9, a: 1 });
        nz(t, 5, 'lowpass', 220, 80, 0.3, { a: 1.2, hold: 3 });
        break;
      case 'charge':
        auTone(t, 200, 1300, 1.6, 0.09, Object.assign({ w: 'sawtooth', lp: 2600, a: 0.8 }, P));
        nz(t, 1.6, 'bandpass', 300, 4500, 0.3, { a: 1.45, q: 1.2 });
        bell(88, t + 1.5, 0.8, 0.3);
        break;
      case 'beam':
        nz(t, 1.3, 'bandpass', 3200, 450, 0.55, { q: 1.4, a: 0.02 });
        auTone(t, 320, 60, 1.2, 0.12, Object.assign({ w: 'sawtooth', lp: 1600 }, P));
        th(t, 70, 35, 1.2, 0.55, { drop: 0.8 });
        break;
      case 'slam':
        th(t, 82, 24, 0.95, 0.95, { drop: 0.35 });
        nz(t, 0.8, 'lowpass', 900, 60, 0.6);
        nz(t, 1.6, 'highpass', 4800, 3000, 0.14, { a: 0.01 });
        break;
      case 'inhale':
        nz(t, 3.4, 'bandpass', 200, 2600, 0.32, { a: 3.1, q: 1.3 });
        auTone(t, 48, 75, 3.4, 0.1, Object.assign({ w: 'sawtooth', lp: 320, a: 2.6 }, P));
        break;
      case 'spit':
        nz(t, 0.5, 'bandpass', 1600, 200, 0.45, { q: 1.2 });
        th(t, 140, 48, 0.45, 0.45);
        break;
      case 'chime':
        [91, 90, 87, 86, 82].forEach((m, i) => bell(m, t + i * 0.12, 1.3, 0.35));
        break;
      case 'tick':
        auTone(t, 1200, 1500, 0.15, 0.1, Object.assign({ w: 'triangle' }, P));
        bell(84, t + 0.04, 0.4, 0.25);
        break;
      case 'parry':
        SFX.clash(t);
        bell(93, t, 0.8, 0.45);
        bell(100, t + 0.03, 0.6, 0.25);
        th(t, 160, 90, 0.2, 0.3);
        break;
      case 'crack':
        nz(t, 0.26, 'highpass', 4200, 1500, 0.42);
        [0.03, 0.07, 0.12].forEach(d =>
          nz(t + d, 0.04, 'bandpass', 2500 + Math.random() * 2500, 0, 0.18, { q: 4 })
        );
        th(t, 300, 80, 0.3, 0.3);
        break;
      case 'shatter':
        for (let i = 0; i < 14; i++) {
          const d = Math.random() * 0.5;
          nz(t + d, 0.06, 'bandpass', 3000 + Math.random() * 6000, 0, 0.16, { q: 6 });
          if (i % 3 === 0) bell(96 + ((Math.random() * 12) | 0), t + d, 0.35, 0.12);
        }
        nz(t, 0.7, 'highpass', 5000, 1800, 0.35);
        th(t, 200, 40, 0.8, 0.45, { drop: 0.5 });
        break;
      case 'reflect':
        [72, 76, 79, 84].forEach((m, i) => auNote('harp', m, t + i * 0.07, 0.9, 0.7, P));
        nz(t, 0.8, 'bandpass', 400, 3200, 0.28, { a: 0.3 });
        bell(96, t + 0.3, 1, 0.3);
        break;
      case 'death':
        auGrowl(t, 140, 24, 3.4, 0.5, { lp: 1200, rate: 18 });
        nz(t, 3.3, 'bandpass', 1300, 80, 0.55, { q: 1.5, a: 0.2, hold: 1.5 });
        auChoir([50, 51, 57], t + 0.4, 2.4, 0.35, { out: AU.sw, vow: 'o', att: 0.8, rel: 1.5 });
        th(t + 2.8, 70, 25, 1.4, 0.8, { drop: 0.6 });
        break;
      case 'implode':
        auTone(t, 40, 420, 0.6, 0.38, Object.assign({ a: 0.5 }, P));
        nz(t, 0.62, 'lowpass', 100, 4200, 0.5, { a: 0.55 });
        [72, 76, 79, 83, 84].forEach((m, i) => bell(m, t + 0.6 + i * 0.1, 2.5, 0.3));
        auChoir([60, 64, 67, 71], t + 0.6, 2.2, 0.35, { out: AU.sw, att: 0.3, rel: 2 });
        break;
    }
  } catch (e) {}
}
// the adventure map
function mapSfx(k) {
  if (OPT.sfx <= 0 || OPT.mute) return;
  ensureAudio();
  if (!AC) return;
  const t = AC.currentTime + 0.005,
    P = { out: AU.sw },
    nz = (t2, d, ty, f0, f1, v, o) => auNz(t2, d, ty, f0, f1, v, Object.assign({ out: AU.sw }, o)),
    bell = (m, t2, d, v) => auSyn('bell', m, t2, d, v, P);
  try {
    switch (k) {
      case 'step':
        nz(t, 0.07, 'lowpass', 700 * vr(), 0, 0.12);
        auThump(t, 180, 120, 0.06, 0.08, P);
        break;
      case 'door':
        auTone(
          t,
          210,
          330,
          0.34,
          0.06,
          Object.assign({ w: 'sawtooth', lp: 1100, q: 5, vib: 22, vd: 45 }, P)
        );
        auThump(t + 0.36, 150, 90, 0.1, 0.16, P);
        break;
      case 'arrive':
        auNote('harp', 79, t, 0.7, 0.55, P);
        auNote('harp', 86, t + 0.08, 0.9, 0.55, P);
        break;
      case 'locked':
        auThump(t, 170, 120, 0.14, 0.22, P);
        nz(t, 0.06, 'bandpass', 900, 0, 0.12, { q: 2 });
        break;
      case 'fog':
        nz(t, 2.6, 'bandpass', 300, 2400, 0.25, { a: 1.2, q: 0.8 });
        [72, 76, 79, 84].forEach((m, i) => bell(m, t + 0.6 + i * 0.25, 1.2, 0.3));
        break;
      case 'rift':
        auGrowl(t, 72, 30, 3, 0.22, { lp: 700, rate: 14 });
        nz(t, 3, 'bandpass', 1500, 80, 0.25, { q: 1.5, a: 0.3 });
        break;
      case 'croak':
        [0, 0.17].forEach(d =>
          auTone(
            t + d,
            190,
            120,
            0.13,
            0.08,
            Object.assign({ w: 'sawtooth', lp: 900, vib: 30, vd: 80 }, P)
          )
        );
        break;
      case 'quack':
        [0, 0.15].forEach(d =>
          auTone(t + d, 720, 460, 0.12, 0.1, Object.assign({ w: 'sawtooth', lp: 1900, q: 4 }, P))
        );
        break;
      case 'boing':
        SFX.boing(t);
        break;
      case 'splash':
        SFX.splash(t);
        break;
      case 'magic':
        SFX.magic(t);
        break;
    }
  } catch (e) {}
}
/* ---------- music (sequencer) ---------- */
// A song is a loop of bars (one chord per bar, or "C|G" for two) played by tracks:
//   mel  : written melody ("E5/4" = E5 for 4 sixteenths, "-/4" = rest, "E5+G5/4" = two notes, "!" = accent)
//   pad  : held chord (recorded instrument)      choir: held chord sung by the synth choir
//   arp  : chord tones in a pattern (p = indexes, r = step length)
//   bass : rhythm over the chord ("R" root, "5" fifth, "O" octave, "3" third, "-" hold, "." rest)
//   ost  : ostinato in semitones from the chord root      stab: chord hits on a rhythm ("x"/"o")
//   drum : a drum on a rhythm ("x" = hit, "o" = soft, "X" = accent)      fn: custom code
// Tracks can depend on the song's intensity (lv/mx) and on the bar (b = [from, to)).
function auMel(str) {
  const ev = {};
  let s = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, l0] = tok.split('/'),
      acc = l0.endsWith('!'),
      l = parseInt(l0, 10);
    if (n !== '-') ev[s] = { m: n.split('+').map(auPn), l, a: acc };
    s += l;
  }
  return { ev, len: s };
}
function auSong(S) {
  S.spb = S.spb || 16;
  S.bars = S.ch
    .trim()
    .split(/\s+/)
    .map(b => {
      const parts = b.split('|');
      return parts.map((c, i) => ({ s: (i * S.spb) / parts.length, c: auChord(c) }));
    });
  for (const T of S.t) if (T.k === 'mel') Object.assign(T, auMel(T.mel));
  S.inst = [
    ...new Set(
      S.t.flatMap(T => (Array.isArray(T.i) ? T.i.map(x => x[0]) : [T.i])).filter(n => INST[n])
    ),
  ].concat(S.also || []);
  return S;
}
const SONG = {};
const MUS = { cur: null, old: [], want: null, wantT: 0, timer: 0 };
const auHum = () => 0.93 + Math.random() * 0.12;
function auChAt(S, bar, s) {
  const B = S.bars[bar];
  let c = B[0].c;
  for (const p of B) if (s >= p.s) c = p.c;
  return c;
}
function auTrackOn(T, I, bar) {
  return (
    (T.lv == null || I.lv >= T.lv) &&
    (T.mx == null || I.lv <= T.mx) &&
    (!T.b || (bar >= T.b[0] && bar < T.b[1])) &&
    (!T.ev2 || T.ev2(I, bar))
  );
}
const auIns = T => (Array.isArray(T.i) ? T.i : [[T.i, 0, 1]]);
// play every track for one sixteenth of the current song
function auStep(I) {
  const S = I.S,
    spb = S.spb,
    k = I.k,
    bar = Math.floor(k / spb) % S.bars.length,
    s = k % spb,
    t = I.nt,
    d = I.d;
  if (s === 0) {
    I.lv = S.lv ? S.lv() : 1;
    I.tr = typeof S.tr === 'function' ? S.tr() : S.tr || 0;
  }
  const ch0 = auChAt(S, bar, s),
    ch = { r: ch0.r + I.tr, iv: ch0.iv },
    chNew = S.bars[bar].some(p => p.s === s),
    tr = I.tr,
    wet = I.wet,
    dry = I.dry;
  for (const T of S.t) {
    if (!auTrackOn(T, I, bar)) continue;
    const v = T.v == null ? 0.6 : T.v,
      jit = () => t + (Math.random() - 0.5) * 0.008;
    switch (T.k) {
      case 'mel': {
        const e = T.ev[k % T.len];
        if (!e) break;
        for (const [nm, oc, vm] of auIns(T))
          for (const m of e.m)
            auNote(
              nm,
              m + tr + oc + (T.o || 0),
              jit(),
              e.l * d * (T.leg || 0.92),
              v * (vm || 1) * (e.a ? 1.25 : 1) * auHum(),
              { out: wet, att: T.att, rel: T.rel, det: T.det, pri: 1 }
            );
        break;
      }
      case 'pad':
      case 'choir': {
        const ev = T.every || spb;
        if (!(s % ev === 0 || (chNew && !T.noch))) break;
        let nxt = s + ev - (s % ev);
        for (const p of S.bars[bar]) if (p.s > s && p.s < nxt) nxt = p.s;
        const len = (T.hold ? T.hold : nxt - s) * d,
          notes = auVoice(ch, T.lo || 52, T.n || 4, T.w !== false);
        if (T.add) notes.push(...T.add.map(x => notes[0] + x));
        if (T.k === 'choir')
          auChoir(notes, t, len, v, { out: wet, vow: T.vow, att: T.att, rel: T.rel });
        else
          for (const [nm, oc, vm] of auIns(T))
            notes.forEach((m, i) =>
              auNote(nm, m + oc, t + i * (T.strum || 0), len, v * (vm || 1) * auHum(), {
                out: wet,
                att: T.att,
                rel: T.rel,
              })
            );
        break;
      }
      case 'arp': {
        const r = T.r || 2;
        if (s % r) break;
        const idx = T.p[Math.floor(k / r) % T.p.length];
        if (idx == null) break;
        const tones = auVoice(ch, T.lo || 60, ch.iv.length),
          n = tones.length,
          m = tones[idx % n] + 12 * Math.floor(idx / n);
        for (const [nm, oc, vm] of auIns(T))
          auNote(nm, m + oc, jit(), r * d * (T.leg || 1.6), v * (vm || 1) * auHum(), {
            out: wet,
            det: T.det,
          });
        break;
      }
      case 'bass':
      case 'stab': {
        const p = T.p,
          c = p[k % p.length];
        if (c === '.' || c === '-') break;
        let l = 1;
        while (p[(k + l) % p.length] === '-' && l < p.length) l++;
        if (T.k === 'stab') {
          const vv = v * (c === 'X' ? 1.25 : c === 'o' ? 0.6 : 1),
            notes = auVoice(ch, T.lo || 48, T.n || 3, true);
          for (const [nm, oc, vm] of auIns(T))
            notes.forEach(m =>
              auNote(nm, m + oc, t, l * d * (T.leg || 0.8), vv * (vm || 1) * auHum(), {
                out: wet,
                att: T.att,
              })
            );
          break;
        }
        const root = auIn(ch.r, T.lo || 36),
          iv = {
            R: 0,
            5: ch.iv[2] != null ? ch.iv[2] : 7,
            O: 12,
            3: ch.iv[1],
            Q: (ch.iv[2] != null ? ch.iv[2] : 7) - 12,
            7: 10,
          }[c];
        if (iv == null) break;
        for (const [nm, oc, vm] of auIns(T))
          auNote(nm, root + iv + oc, t, l * d * (T.leg || 0.9), v * (vm || 1) * auHum(), {
            out: wet,
          });
        break;
      }
      case 'ost': {
        const off = T.p[k % T.p.length];
        if (off == null) break;
        const m = auIn(ch.r, T.lo || 40) + off;
        for (const [nm, oc, vm] of auIns(T))
          auNote(
            nm,
            m + oc,
            t,
            (T.l || 1) * d * (T.leg || 0.85),
            v * (vm || 1) * (s % 4 ? 0.8 : 1.05) * auHum(),
            { out: wet, att: T.att }
          );
        break;
      }
      case 'drum': {
        const c = T.p[k % T.p.length];
        if (c === '.') break;
        const vv = v * (c === 'X' ? 1.3 : c === 'o' ? 0.55 : 1);
        if (c === 'r') {
          for (let i = 0; i < 4; i++)
            auDrum(T.d, t + (i * d) / 4, vv * (0.55 + i * 0.12), {
              out: dry,
              wet,
              m: auIn(ch.r, 36),
            });
        } else
          auDrum(T.d, t, vv, { out: dry, wet, m: auIn(ch.r, T.lo || 36), d: T.dd ? T.dd * d : 0 });
        break;
      }
      case 'fn':
        T.f(I, bar, s, t, d, ch, v);
        break;
    }
  }
}
// which song should be playing right now
function curSong() {
  if (INTRO.on) return typeof CIN !== 'undefined' && CIN.keep && MUS.cur ? MUS.cur.name : 'silence'; // (the opening plays its own little tune; the finale's cinematics keep the song of the moment under them: cinMusStart)
  if (BG_.on)
    return BG_.B.game === 'chorale' || BG_.B.game === 'simon'
      ? 'silence'
      : ['forest', 'snow', 'volcano', 'void', 'heaven'][BG_.B.w];
  if (G.sub === 'menu')
    return typeof scrCur !== 'undefined' && scrCur === 'levels' ? 'map' : 'title';
  if (G.mode === 'duel') return WZ.some(w => w.dark) ? 'dueldark' : 'duel';
  if (G.sub !== 'adv' || !G.level) return WZ[0].dark ? 'dark' : 'train';
  const L = G.level,
    b = G.boss;
  if (G.sq) {
    // the Last Judgement keeps its music until after the view from space; silence for the halo; the ending theme at home
    if (G.sq.k === 'fin')
      return G.sq.st === 'home' || G.sq.st === 'book'
        ? 'ending'
        : G.sq.st === 'halo'
          ? 'silence'
          : 'judgement';
    if (G.sq.k === 'fall') return 'fall';
    if (G.sq.k === 'jq') return G.sq.mode === 'sword' ? 'seraph' : 'judgement';
  }
  if (L.secret)
    return b && b.kind === 'seraph' ? (b.boss && b.boss.fused ? 'fused' : 'seraph') : 'heaven';
  if (L.center) return (b && b.kind === 'devourer') || G.qte || G.dvDeath ? 'devourer' : 'void';
  if (b) return { yetiKing: 'yeti', dragon: 'dragon' }[b.kind] || 'boss';
  return L.theme;
}
// songs that are not written yet fall back to a near one
const SONG_FB = {
  judgement: 'fused',
  fall: 'void',
  ending: 'title',
  fused: 'seraph',
  seraph: 'heaven',
  devourer: 'void',
  boss: null,
  yeti: 'boss',
  dragon: 'boss',
  map: 'title',
};
function auPick(n) {
  for (let i = 0; i < 4 && n && !SONG[n]; i++) n = SONG_FB[n] !== undefined ? SONG_FB[n] : null;
  if (n && SONG[n]) return n;
  const th = G.level && G.level.theme;
  return SONG[th] ? th : 'title';
}
function auStart(name) {
  const S = SONG[name],
    wet = AC.createGain(),
    dry = AC.createGain();
  wet.connect(AU.mw);
  dry.connect(AU.md);
  const t = AC.currentTime + 0.06;
  wet.gain.setValueAtTime(0, t);
  wet.gain.linearRampToValueAtTime(S.g || 1, t + 0.25);
  dry.gain.setValueAtTime(0, t);
  dry.gain.linearRampToValueAtTime(S.g || 1, t + 0.25);
  S.inst.forEach(auLoad);
  MUS.cur = { name, S, wet, dry, k: 0, nt: t, d: 0.1, lv: 1, tr: 0 };
  auVol();
}
function auStop(I, fade) {
  const t = AC.currentTime;
  for (const n of [I.wet, I.dry]) {
    n.gain.cancelScheduledValues(t);
    n.gain.setValueAtTime(n.gain.value, t);
    n.gain.linearRampToValueAtTime(0, t + fade);
  }
  setTimeout(
    () => {
      I.wet.disconnect();
      I.dry.disconnect();
    },
    (fade + 4) * 1000
  );
}
function sched() {
  if (!AC || AC.state !== 'running') return;
  const vk = auMv() + '|' + auSv() + '|' + OPT.spell;
  if (vk !== AU.vk) {
    AU.vk = vk;
    auVol();
  }
  const want = auPick(curSong()),
    now = AC.currentTime;
  if (!MUS.cur || MUS.cur.name !== want) {
    // wait a moment before switching so a song does not flicker between two states
    if (MUS.want !== want) {
      MUS.want = want;
      MUS.wantT = now;
    }
    if (!MUS.cur || now - MUS.wantT > 0.35) {
      if (MUS.cur) auStop(MUS.cur, SONG[want].cut ? 0.25 : 1.1);
      auStart(want);
    }
  }
  const I = MUS.cur;
  if (!I) return;
  if (I.nt < now) I.nt = now + 0.03;
  while (I.nt < now + 0.22) {
    const bpm = typeof I.S.bpm === 'function' ? I.S.bpm() : I.S.bpm;
    I.d = (60 / bpm / 4) * (I.S.swing && I.k % 2 ? 0.86 : I.S.swing && I.k % 2 === 0 ? 1.14 : 1);
    if (auMv() > 0)
      try {
        auStep(I);
      } catch (e) {
        console.error(e);
      } // muted: keep time, play nothing
    I.nt += I.d;
    I.k++;
  }
  // muffle the music while the game is paused or the grimoire is open
  const muff =
    (typeof CIN !== 'undefined' && CIN.mlp) || (G.paused && G.sub !== 'menu' ? 900 : 20000);
  if (Math.abs(AU.lp.frequency.value - muff) > 50) AU.lp.frequency.setTargetAtTime(muff, now, 0.12);
}
function startMusic() {
  ensureAudio();
  if (!AC) return;
  auVol();
  if (!MUS.timer) MUS.timer = setInterval(sched, 25);
}
// the first tap or key starts the sound. On a slow connection the page can be tapped before its last scripts are there
// (the settings, OPT, come later than this file): such a tap is let go (it used to throw, and the music never started
// for the whole session), and the sound starts on the next one, or as soon as the page is loaded if it was tapped.
function musicGesture() {
  if (typeof OPT === 'undefined' || document.readyState === 'loading') return;
  document.removeEventListener('pointerdown', musicGesture);
  document.removeEventListener('keydown', musicGesture);
  startMusic();
}
document.addEventListener('pointerdown', musicGesture);
document.addEventListener('keydown', musicGesture);
addEventListener('load', () => {
  if (navigator.userActivation && navigator.userActivation.hasBeenActive) musicGesture();
});
// stop the sound when the game is in the background (saves the battery on phones)
document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend();
  else AC.resume();
});
/* ---------- music (menus and worlds) ---------- */
const auPX = (n, hits, c = 'x') => {
  const a = Array(n).fill('.');
  for (const h of hits) a[h] = c;
  return a.join('');
};
// the main theme (D major); the map and the ending reuse it
const TITLE_MEL = `A4/4 D5/4 E5/4 F#5/4  E5/6 D5/2 C#5/4 A4/4  D5/4 F#5/4 B5/6 A5/2  G5/8 F#5/4 E5/4
  F#5/4 A5/4 D6/6 C#6/2  B5/6 A5/2 G5/4 B5/4  A5/4 G5/4 F#5/4 E5/4  E5/8 -/4 A4/4
  B4/4 D5/4 G5/6 F#5/2  E5/6 F#5/2 E5/4 C#5/4  C#5/4 F#5/4 A5/6 F#5/2  D6/8 B5/4 A5/4
  G5/4 B5/4 D6/4 E6/4  C#6/6 B5/2 A5/4 E5/4  F#5/4 E5/4 D5/8  -/8 A4/4 C#5/4`;
const TITLE_CH = 'D A Bm G D G Em A G A F#m Bm Em7 A D A7';
const ARP8 = [0, 1, 2, 3, 4, 3, 2, 1];

// title screen: flute over harp, strings join in the second half
SONG.title = auSong({
  bpm: 96,
  rev: 0.4,
  ch: TITLE_CH,
  t: [
    { k: 'mel', i: 'flute', mel: TITLE_MEL, v: 0.62 },
    { k: 'mel', i: 'violin', mel: TITLE_MEL, o: -12, v: 0.3, b: [8, 16] },
    { k: 'arp', i: 'harp', p: ARP8, r: 2, lo: 50, v: 0.42 },
    { k: 'bass', i: 'cello', p: 'R-------5-------', lo: 38, v: 0.45 },
    { k: 'bass', i: 'bass', p: 'R---------------', lo: 31, v: 0.35, b: [8, 16] },
    { k: 'pad', i: 'violin', lo: 62, n: 3, v: 0.13, att: 0.5, rel: 0.6, b: [8, 16] },
    {
      k: 'arp',
      i: 'xylo',
      p: [7, null, null, 5, null, null, 6, null],
      r: 2,
      lo: 74,
      v: 0.16,
      b: [8, 16],
    },
    { k: 'drum', d: 'kick', p: 'x.......x.......', v: 0.25, b: [8, 16] },
  ],
});
// adventure map: the same theme, in G, played by clarinet and piano like a travelling song
SONG.map = auSong({
  bpm: 100,
  rev: 0.35,
  tr: -7,
  swing: 1,
  ch: TITLE_CH,
  t: [
    { k: 'mel', i: 'clarinet', mel: TITLE_MEL, v: 0.55 },
    { k: 'mel', i: 'flute', mel: TITLE_MEL, v: 0.3, b: [8, 16] },
    { k: 'stab', i: 'piano', p: 'x...o.x.....o...', lo: 55, n: 3, v: 0.3, leg: 0.6 },
    { k: 'bass', i: 'bass', p: 'R-...5..R-..5...', lo: 33, v: 0.42 },
    {
      k: 'arp',
      i: 'harp',
      p: [4, null, 3, null, 2, null, 3, null],
      r: 2,
      lo: 62,
      v: 0.25,
      b: [8, 16],
    },
    { k: 'drum', d: 'frame', p: 'x.......o..o....', v: 0.4 },
  ],
});
// training ground: relaxed, a little jazzy
SONG.train = auSong({
  bpm: 92,
  rev: 0.3,
  swing: 1,
  ch: 'Fmaj7 Am7 Dm7 Cmaj7 Bbmaj7 Am7 Gm7 C7',
  t: [
    {
      k: 'mel',
      i: 'xylo',
      mel: `A5/4 C6/4 E6/6 C6/2  G5/8 E5/4 C5/4  F5/4 A5/4 C6/4 A5/4  G5/12 -/4
    F5/4 A5/4 D6/6 C6/2  C6/4 A5/4 G5/4 E5/4  F5/6 D5/2 Bb4/8  C5/4 E5/4 G5/4 Bb5/4`,
      v: 0.42,
    },
    { k: 'stab', i: 'piano', p: 'x.....x...x.....', lo: 53, n: 4, v: 0.26, leg: 0.7 },
    { k: 'bass', i: 'bass', p: 'R-----5-R---3-5-', lo: 33, v: 0.45 },
    { k: 'drum', d: 'kick', p: 'x.....x...x.....', v: 0.35 },
    { k: 'drum', d: 'rim', p: '....x.......x...', v: 0.45 },
    { k: 'drum', d: 'hat', p: 'x.o.x.o.x.o.x.oo', v: 0.5 },
  ],
});
// training with the dark mage's grimoire
SONG.dark = auSong({
  bpm: 76,
  rev: 0.5,
  ch: 'Dm Bb Gm A Dm Bb Eb A',
  t: [
    {
      k: 'mel',
      i: 'violin',
      mel: `D5/8 A4/8  Bb4/8 D5/4 F5/4  G5/12 F5/4  E5/8 C#5/8  D5/6 E5/2 F5/8  D5/16  Eb5/8 G5/8  A5/12 -/4`,
      v: 0.36,
      leg: 1,
    },
    { k: 'pad', i: 'organ', lo: 50, n: 3, v: 0.2 },
    { k: 'choir', lo: 57, n: 3, v: 0.1, vow: 'o' },
    { k: 'arp', i: 'xylo', p: [0, 2, 1, 3, 2, 4, 3, 1], r: 2, lo: 67, v: 0.16, det: 0.995 },
    { k: 'bass', i: 'cello', p: 'R---------------', lo: 38, v: 0.4 },
    { k: 'drum', d: 'heart', p: 'x...............', v: 0.35 },
  ],
});
// duels: a fast fiddle tune (light) or an organ battle (dark mage)
function auDuel(dark) {
  return auSong({
    bpm: dark ? 128 : 138,
    rev: 0.32,
    tr: dark ? 5 : 0,
    ch: 'Am F C G Am F E E',
    t: [
      {
        k: 'mel',
        i: dark
          ? [
              ['trumpet', -12, 1],
              ['horn', -12, 0.8],
            ]
          : [
              ['violin', 0, 1],
              ['flute', 0, 0.4],
            ],
        mel: `A5/2 E5/2 A5/2 C6/2 B5/2 A5/2 E5/4  F5/2 A5/2 C6/2 A5/2 G5/2 F5/2 E5/4
      E5/2 G5/2 C6/2 E6/2 D6/2 C6/2 G5/4  D6/4 B5/4 G5/4 D5/4  A5/2 E5/2 A5/2 C6/2 B5/2 A5/2 E5/4
      F5/2 A5/2 C6/2 F6/2 E6/2 C6/2 A5/4  G#5/4 B5/4 E6/4 D6/4  B5/12 -/4`,
        v: dark ? 0.5 : 0.42,
      },
      dark
        ? { k: 'pad', i: 'organ', lo: 50, n: 3, v: 0.2 }
        : { k: 'stab', i: 'horn', p: 'x..x..x.....x...', lo: 50, n: 3, v: 0.32 },
      dark
        ? { k: 'choir', lo: 57, n: 3, v: 0.12 }
        : { k: 'arp', i: 'harp', p: ARP8, r: 2, lo: 57, v: 0.25 },
      { k: 'ost', i: 'cello', p: [0, 0, 7, 0, 12, 0, 7, 0], lo: 40, v: 0.38 },
      { k: 'bass', i: 'bass', p: 'R-R-R-R-R-R-R-R-', lo: 31, v: 0.4 },
      { k: 'drum', d: 'kick', p: 'x.....x.x.......', v: 0.55 },
      { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.4 },
      { k: 'drum', d: 'hat', p: 'oooooooooooooooo', v: 0.35 },
      { k: 'drum', d: 'taiko', p: auPX(64, [0, 32, 56, 60]), v: 0.5 },
    ],
  });
}
SONG.duel = auDuel(false);
SONG.dueldark = auDuel(true);

// World 1, the enchanted forest: a 6/8 jig for flute, harp and clarinet
SONG.forest = auSong({
  bpm: 114,
  spb: 12,
  rev: 0.4,
  ch: 'G C G D Em C Am D F C G Em C D G G',
  t: [
    {
      k: 'mel',
      i: 'flute',
      mel: `D5/4 B4/2 D5/4 G5/2  E5/4 G5/2 E5/4 C5/2  D5/6 B4/4 A4/2  A4/6 -/2 F#4/2 A4/2
    B4/4 E5/2 G5/4 E5/2  G5/6 A5/4 G5/2  E5/4 C5/2 A4/4 C5/2  D5/8 C5/2 A4/2
    C5/4 F5/2 A5/4 F5/2  G5/6 E5/4 C5/2  D5/4 G5/2 B5/4 A5/2  G5/6 E5/6
    E5/4 G5/2 C6/4 B5/2  A5/4 F#5/2 D5/4 A5/2  G5/12  -/6 B4/2 C5/2 C#5/2`,
      v: 0.58,
    },
    {
      k: 'mel',
      i: 'clarinet',
      mel: 'A4/12 G4/12 B4/12 G4/12 G4/12 F#4/12 D4/12 D4/12',
      v: 0.32,
      b: [8, 16],
      leg: 1,
    },
    { k: 'arp', i: 'harp', p: [0, 1, 2, 3, 2, 1], r: 2, lo: 55, v: 0.4 },
    { k: 'bass', i: 'cello', p: 'R-----5-----', lo: 43, v: 0.42, leg: 0.6 },
    { k: 'arp', i: 'xylo', p: [5, null, null, 4, null, null], r: 2, lo: 74, v: 0.14, b: [8, 16] },
    { k: 'drum', d: 'frame', p: 'x.....o.....', v: 0.45, b: [2, 16] },
  ],
});
// World 2, the frozen mountains: piano and a music box under cold strings
SONG.snow = auSong({
  bpm: 80,
  rev: 0.55,
  ch: 'Em Cmaj7 G D Em Cmaj7 Am7 B7 C D Bm Em C D Bsus4 B',
  t: [
    {
      k: 'mel',
      i: 'piano',
      mel: `B4/4 E5/4 F#5/4 G5/4  B5/8 G5/4 E5/4  D5/4 G5/4 A5/4 B5/4  A5/8 F#5/8
    G5/4 F#5/4 E5/4 B4/4  E5/4 G5/4 B5/8  C6/6 B5/2 A5/4 E5/4  D#5/8 F#5/4 B4/4
    E6/8 D6/4 C6/4  D6/8 A5/8  B5/6 A5/2 F#5/8  G5/4 B5/4 E6/8
    E6/4 D6/4 C6/4 B5/4  A5/4 B5/4 C6/4 D6/4  E6/12 D#6/4  B5/16`,
      v: 0.55,
    },
    {
      k: 'mel',
      i: 'flute',
      mel: `-/128 E6/8 D6/4 C6/4  D6/8 A5/8  B5/6 A5/2 F#5/8  G5/4 B5/4 E6/8
    E6/4 D6/4 C6/4 B5/4  A5/4 B5/4 C6/4 D6/4  E6/12 D#6/4  B5/16`,
      o: -12,
      v: 0.25,
    },
    { k: 'arp', i: 'xylo', p: ARP8, r: 2, lo: 67, v: 0.18 },
    { k: 'bass', i: 'cello', p: 'R---------------', lo: 40, v: 0.4 },
    { k: 'bass', i: 'bass', p: 'R---------------', lo: 28, v: 0.3, b: [8, 16] },
    { k: 'pad', i: 'violin', lo: 64, n: 3, v: 0.12, att: 0.8, rel: 0.8, b: [8, 16] },
    { k: 'choir', lo: 60, n: 3, v: 0.08, vow: 'o', b: [8, 16] },
    { k: 'drum', d: 'kick', p: 'x.......x.......', v: 0.25, b: [8, 16] },
  ],
});
// World 3, the dragon's volcano: low strings ostinato, horns and taiko drums
SONG.volcano = auSong({
  bpm: 132,
  rev: 0.35,
  ch: 'Dm Dm Bb C Dm Dm Eb C Gm Gm Bb A Gm Bb A A',
  t: [
    {
      k: 'mel',
      i: [['horn', 0, 1]],
      mel: `D4/6 F4/2 A4/8  G4/4 F4/4 E4/4 C4/4  D4/8 F4/4 Bb4/4  A4/8 G4/8
    D5/6 C5/2 A4/8  Bb4/4 A4/4 G4/4 A4/4  G4/8 Bb4/4 Eb5/4  D5/8 C5/4 E4/4
    G4/4 Bb4/4 D5/8  C5/4 Bb4/4 A4/4 G4/4  F4/4 Bb4/4 D5/4 F5/4  E5/12 C#5/4
    D5/4 G5/4 F5/4 D5/4  F5/8 D5/4 Bb4/4  A4/4 C#5/4 E5/4 G5/4  A5/12 -/4`,
      v: 0.6,
    },
    {
      k: 'mel',
      i: 'trumpet',
      mel: `G4/4 Bb4/4 D5/8  C5/4 Bb4/4 A4/4 G4/4  F4/4 Bb4/4 D5/4 F5/4  E5/12 C#5/4
    D5/4 G5/4 F5/4 D5/4  F5/8 D5/4 Bb4/4  A4/4 C#5/4 E5/4 G5/4  A5/12 -/4`,
      v: 0.45,
      b: [8, 16],
    },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 0, 12, 0, 0, 0, 10, 0, 0, 0, 12, 0, 7, 0, 3, 0],
      lo: 38,
      v: 0.42,
    },
    { k: 'bass', i: 'bass', p: 'R-------R---5---', lo: 26, v: 0.45 },
    { k: 'pad', i: 'trombone', lo: 50, n: 3, v: 0.22, b: [8, 16] },
    { k: 'drum', d: 'taiko', p: 'x..x..x.x...x...', v: 0.6 },
    { k: 'drum', d: 'rim', p: '....x.......x...', v: 0.4 },
    { k: 'drum', d: 'hat', p: 'o.o.o.o.o.o.o.o.', v: 0.35, b: [8, 16] },
    { k: 'drum', d: 'timp', p: auPX(64, [0]), v: 0.6 },
    { k: 'drum', d: 'crash', p: auPX(128, [0, 64]), v: 0.5 },
  ],
});
// The Void (bonus world), before the Devourer shows itself: an empty, breathing space
SONG.void = auSong({
  bpm: 66,
  rev: 0.7,
  ch: 'Dm Eb Dm C#dim Dm Bbm Gm A',
  lv: () => (G.sq && G.sq.k === 'fall' ? 2 : 1),
  t: [
    { k: 'bass', i: 'bass', p: 'R---------------', lo: 26, v: 0.42 },
    { k: 'pad', i: 'organ', lo: 50, n: 3, v: 0.13, att: 1.2 },
    { k: 'choir', lo: 55, n: 3, v: 0.1, vow: 'o', att: 1.5, rel: 1.5 },
    {
      k: 'mel',
      i: 'xylo',
      mel: `A5/2 G#5/2 F5/2 E5/2 D5/8  -/16  F5/2 E5/2 D5/2 C#5/2 D5/8  -/16  -/64`,
      v: 0.2,
      det: 0.993,
    },
    { k: 'drum', d: 'heart', p: 'x.......x.......', v: 0.35 },
    { k: 'ost', i: 'cello', p: [0, 1], lo: 50, v: 0.12, lv: 2 },
    { k: 'drum', d: 'swell', p: auPX(64, [48]), dd: 16, v: 0.6 },
    { k: 'drum', d: 'taiko', p: auPX(64, [0]), v: 0.5 },
  ],
});
// The Heavens (secret world), before the Seraph: bright lydian organ, harp and a far-away choir
SONG.heaven = auSong({
  bpm: 84,
  rev: 0.6,
  ch: 'Dmaj7 E Bm7 Gmaj7 Dmaj7 E F#m Gmaj7',
  t: [
    {
      k: 'mel',
      i: 'flute',
      mel: `A5/4 F#5/4 A5/4 D6/4  E6/8 B5/4 G#5/4  F#5/6 A5/2 D6/8  B5/12 -/4
    C#6/4 A5/4 F#5/4 A5/4  G#5/6 B5/2 E6/8  F#6/8 E6/4 C#6/4  D6/16`,
      v: 0.48,
    },
    {
      k: 'mel',
      i: 'trumpet',
      mel: `-/64 C#5/4 A4/4 F#4/4 A4/4  G#4/6 B4/2 E5/8  F#5/8 E5/4 C#5/4  D5/16`,
      v: 0.3,
    },
    { k: 'pad', i: 'organ', lo: 50, n: 4, v: 0.16 },
    { k: 'arp', i: 'harp', p: ARP8, r: 2, lo: 62, v: 0.36 },
    { k: 'choir', lo: 62, n: 3, v: 0.1 },
    { k: 'bass', i: 'bass', p: 'R---------------', lo: 31, v: 0.32 },
    { k: 'arp', i: 'xylo', p: [7, null, null, null, 6, null, null, null], r: 2, lo: 74, v: 0.13 },
    { k: 'drum', d: 'taiko', p: auPX(32, [0]), v: 0.3 },
  ],
});
/* ---------- music (bosses) ---------- */
// King Slime: an orchestral battle theme in C minor
SONG.boss = auSong({
  bpm: 146,
  rev: 0.35,
  cut: 1,
  ch: 'Cm Ab Bb G Cm Ab Fm G Ab Bb Gm Cm Ab Bb G7 G',
  lv: () => (G.boss && G.boss.hp < G.boss.max * 0.5 ? 2 : 1),
  t: [
    {
      k: 'mel',
      i: [['horn', 0, 1]],
      mel: `G4/6 C5/2 Eb5/8  Eb5/4 C5/4 Ab4/8  Bb4/6 C5/2 D5/4 F5/4  D5/12 B4/4
      G4/6 C5/2 G5/8  F5/4 Eb5/4 C5/8  Ab4/4 C5/4 F5/4 Eb5/4  D5/8 B4/4 G4/4
      C5/4 Eb5/4 Ab5/8  G5/4 F5/4 D5/8  Bb4/4 D5/4 G5/6 F5/2  Eb5/8 G5/8
      Ab5/6 G5/2 Eb5/4 C5/4  D5/6 Eb5/2 F5/8  G5/4 F5/4 Eb5/4 D5/4  B4/16`,
      v: 0.6,
    },
    {
      k: 'mel',
      i: 'trumpet',
      mel: `C5/4 Eb5/4 Ab5/8  G5/4 F5/4 D5/8  Bb4/4 D5/4 G5/6 F5/2  Eb5/8 G5/8
      Ab5/6 G5/2 Eb5/4 C5/4  D5/6 Eb5/2 F5/8  G5/4 F5/4 Eb5/4 D5/4  B4/16`,
      v: 0.5,
      b: [8, 16],
    },
    {
      k: 'mel',
      i: 'violin',
      mel: `C5/4 Eb5/4 Ab5/8  G5/4 F5/4 D5/8  Bb4/4 D5/4 G5/6 F5/2  Eb5/8 G5/8
      Ab5/6 G5/2 Eb5/4 C5/4  D5/6 Eb5/2 F5/8  G5/4 F5/4 Eb5/4 D5/4  B4/16`,
      o: 12,
      v: 0.26,
      b: [8, 16],
      lv: 2,
    },
    { k: 'ost', i: 'cello', p: [0, 12, 7, 12], lo: 36, v: 0.4 },
    { k: 'ost', i: 'violin', p: [12, 15, 19, 15, 12, 15, 19, 24], lo: 60, v: 0.16, lv: 2 },
    { k: 'bass', i: 'bass', p: 'R-R-R-R-R-R-R-R-', lo: 31, v: 0.42 },
    { k: 'choir', lo: 55, n: 3, v: 0.13 },
    { k: 'stab', i: 'trombone', p: 'x..x..x...x.....', lo: 48, n: 3, v: 0.34, b: [8, 16] },
    { k: 'drum', d: 'kick', p: 'x.....x.x.......', v: 0.6 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.42 },
    { k: 'drum', d: 'hat', p: 'o.o.o.o.o.o.o.o.', v: 0.4 },
    { k: 'drum', d: 'hat', p: '.o.o.o.o.o.o.o.o', v: 0.3, lv: 2 },
    { k: 'drum', d: 'taiko', p: '..x.......x..x..', v: 0.45 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.5 },
    { k: 'drum', d: 'timp', p: auPX(256, [240, 244, 248, 250, 252, 253, 254, 255], 'o'), v: 0.6 },
  ],
});

// The Great Yeti: an avalanche in B minor. Stomping horns, timpani and taiko, an icy glockenspiel ostinato and a cold choir
const bossLv = () => (G.boss && G.boss.hp < G.boss.max * 0.5 ? 2 : 1);
SONG.yeti = auSong({
  bpm: 140,
  rev: 0.45,
  cut: 1,
  lv: bossLv,
  ch: 'Bm G A F# Bm G Em F# G A Bm Bm Em F#sus4 F# F#',
  t: [
    {
      k: 'mel',
      i: [
        ['horn', 0, 1],
        ['trombone', -12, 0.55],
      ],
      mel: `B3/4 D4/4 F#4/8  G4/6 F#4/2 D4/8  E4/4 A4/4 C#5/6 B4/2  A#4/12 F#4/4
      B4/6 C#5/2 D5/8  B4/4 G4/4 D5/8  E5/4 D5/4 B4/4 G4/4  F#4/8 A#4/4 C#5/4
      D5/6 B4/2 G4/8  C#5/6 E5/2 A4/8  F#5/8 D5/4 B4/4  C#5/4 D5/4 E5/4 F#5/4
      G5/6 F#5/2 E5/8  B4/8 C#5/8  A#4/4 C#5/4 F#5/8  F#4/16`,
      v: 0.62,
    },
    {
      k: 'mel',
      i: 'trumpet',
      mel: `D5/6 B4/2 G4/8  C#5/6 E5/2 A4/8  F#5/8 D5/4 B4/4  C#5/4 D5/4 E5/4 F#5/4
      G5/6 F#5/2 E5/8  B4/8 C#5/8  A#4/4 C#5/4 F#5/8  F#4/16`,
      v: 0.48,
      b: [8, 16],
      lv: 2,
    },
    { k: 'ost', i: 'xylo', p: [0, 7, 12, 19, 12, 7, 12, 7], lo: 71, v: 0.2 },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 7, 0, 12, 0],
      lo: 35,
      v: 0.4,
    },
    { k: 'bass', i: 'bass', p: 'R-------R---R---', lo: 31, v: 0.45 },
    { k: 'choir', lo: 59, n: 3, v: 0.15, vow: 'o' },
    { k: 'pad', i: 'violin', lo: 66, n: 3, v: 0.1, att: 0.3, lv: 2 },
    { k: 'drum', d: 'timp', p: 'x.......x...x...', v: 0.6 },
    { k: 'drum', d: 'taiko', p: 'x..x....x.x.....', v: 0.6 },
    { k: 'drum', d: 'kick', p: 'x.......x.......', v: 0.45 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.38, lv: 2 },
    { k: 'drum', d: 'hat', p: 'oooooooooooooooo', v: 0.28, lv: 2 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.45 },
    { k: 'drum', d: 'snare', p: auPX(256, [244, 246, 248, 250, 252, 253, 254, 255], 'o'), v: 0.45 },
  ],
});
// The Dragon of the volcano: fire and brass in D phrygian. Trumpet fanfare, a riff of trombones and tuba, war drums
SONG.dragon = auSong({
  bpm: 158,
  rev: 0.38,
  cut: 1,
  lv: bossLv,
  ch: 'Dm Eb Dm C Bb Eb A A Gm Eb Dm Bb Gm A Bb A',
  t: [
    {
      k: 'mel',
      i: [
        ['trumpet', 0, 1],
        ['horn', -12, 0.8],
      ],
      mel: `D5/4 A4/4 D5/4 F5/4  G5/8 Eb5/4 Bb4/4  A4/6 D5/2 F5/8  E5/4 G5/4 C5/8
      F5/6 D5/2 Bb4/8  Eb5/4 G5/4 Bb5/8  A5/8 G5/4 E5/4  C#5/12 -/4
      G4/4 Bb4/4 D5/4 G5/4  Bb5/8 G5/4 Eb5/4  F5/4 A5/4 D6/8  D6/4 C6/4 Bb5/4 F5/4
      G5/6 A5/2 Bb5/8  A5/4 E5/4 C#5/4 E5/4  F5/8 D5/4 Bb4/4  A4/16`,
      v: 0.58,
    },
    {
      k: 'mel',
      i: 'violin',
      mel: `G4/4 Bb4/4 D5/4 G5/4  Bb5/8 G5/4 Eb5/4  F5/4 A5/4 D6/8  D6/4 C6/4 Bb5/4 F5/4
      G5/6 A5/2 Bb5/8  A5/4 E5/4 C#5/4 E5/4  F5/8 D5/4 Bb4/4  A4/16`,
      o: 12,
      v: 0.26,
      b: [8, 16],
      lv: 2,
    },
    { k: 'stab', i: 'trombone', p: 'x..x..x.x..x.x..', lo: 38, n: 3, v: 0.44 },
    { k: 'bass', i: 'tuba', p: 'R..R..R.R..R.R..', lo: 26, v: 0.44 },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 0, 12, 0, 1, 0, 12, 0, 0, 0, 12, 0, 3, 0, 1, 0],
      lo: 38,
      v: 0.38,
    },
    { k: 'choir', lo: 57, n: 3, v: 0.14 },
    { k: 'drum', d: 'kick', p: 'x.....x.x.....x.', v: 0.6 },
    { k: 'drum', d: 'taiko', p: 'x..x..x...x..x..', v: 0.55 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.42 },
    { k: 'drum', d: 'hat', p: 'oooooooooooooooo', v: 0.3, lv: 2 },
    { k: 'drum', d: 'metal', p: '..x.......x.....', v: 0.25, lv: 2 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.5 },
    { k: 'drum', d: 'timp', p: auPX(256, [240, 244, 248, 250, 252, 253, 254, 255], 'o'), v: 0.6 },
  ],
});
// The Star Devourer: a war of the abyss. Low brass, driving strings, war drums and a choir from the void,
// with the Devourer's music-box lullaby floating above. Every phase adds a layer and speeds it up.
const dvPh = () => (G.boss && G.boss.dv ? G.boss.dv.ph || 0 : G.qte || G.dvDeath ? 5 : 0);
const DV_BOX = `A5/2 G#5/2 F5/2 E5/2 D5/4 C#5/2 D5/2  F5/2 E5/2 D5/2 C#5/2 A4/8  A5/2 G#5/2 F5/2 E5/2 D5/2 F5/2 G#5/4  A5/12 -/4`;
const DV_MEL = `D4/6 F4/2 A4/8  Bb4/8 A4/4 G4/4  F4/4 E4/4 D4/8  D4/8 F4/4 Bb4/4  G4/6 Bb4/2 D5/8  Eb5/8 D5/4 Bb4/4  C#5/8 E5/4 A4/4  A4/16`;
SONG.devourer = auSong({
  bpm: () => [112, 118, 124, 132, 140, 150][dvPh()] || 118,
  rev: 0.5,
  cut: 1,
  lv: dvPh,
  tr: () => (dvPh() >= 5 ? 1 : 0),
  ch: 'Dm Eb Dm Bb Gm Eb A A',
  t: [
    { k: 'bass', i: 'bass', p: 'R-------R---R---', lo: 26, v: 0.5 },
    { k: 'stab', i: 'trombone', p: 'x.....x...x.....', lo: 38, n: 3, v: 0.42 },
    { k: 'bass', i: 'tuba', p: 'R.....R...R.....', lo: 26, v: 0.45 },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 12, 0, 1, 0, 12, 0, 6, 0, 12, 0, 1, 0, 12, 7, 6],
      lo: 38,
      v: 0.38,
    },
    { k: 'choir', lo: 57, n: 3, v: 0.15, vow: 'o', mx: 3 },
    { k: 'choir', lo: 57, n: 3, add: [1], v: 0.17, vow: 'o', lv: 4 },
    { k: 'pad', i: 'organ', lo: 38, n: 2, v: 0.15, att: 0.5 },
    { k: 'mel', i: 'xylo', mel: DV_BOX + ' ' + DV_BOX, v: 0.24, det: 0.992, mx: 2 },
    {
      k: 'fn',
      f: (I, bar, s, t) => {
        // heartbeat (the boss's veins pulse with it)
        if (s !== 0 && !(I.lv >= 3 && s === 8)) return;
        auDrum('heart', t, 0.8, { out: I.dry });
        setTimeout(
          () => {
            if (G.boss && G.boss.dv) G.boss.dv.heartbeat = 1;
          },
          Math.max(0, (t - AC.currentTime) * 1000)
        );
      },
    },
    { k: 'drum', d: 'taiko', p: 'x..x....x.x.....', v: 0.6 },
    { k: 'drum', d: 'timp', p: 'x.......x.......', v: 0.5 },
    {
      k: 'mel',
      i: [
        ['horn', 0, 1],
        ['trombone', -12, 0.6],
      ],
      mel: DV_MEL,
      v: 0.6,
      lv: 1,
    },
    { k: 'mel', i: 'violin', mel: DV_MEL, o: 12, v: 0.28, lv: 2 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.42, lv: 2 },
    { k: 'drum', d: 'hat', p: '.o.o.o.o.o.o.o.o', v: 0.3, lv: 2 },
    { k: 'mel', i: 'trumpet', mel: DV_MEL, o: 12, v: 0.45, lv: 3 },
    { k: 'drum', d: 'kick', p: 'x..x..x.x..x..x.', v: 0.55, lv: 3 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.48, lv: 3 },
    { k: 'ost', i: 'violin', p: [0, 1, 0, 1], lo: 74, v: 0.11, lv: 4, att: 0.01 },
    { k: 'bass', i: 'dist', p: 'R.RR.R.RR.R.R.RO', lo: 26, v: 0.34, lv: 4 },
    { k: 'drum', d: 'metal', p: '..x...x...x...x.', v: 0.3, lv: 4 },
    { k: 'mel', i: 'lead', mel: DV_MEL, o: 12, v: 0.32, lv: 5 },
    { k: 'drum', d: 'kick', p: 'x.x.x.x.x.x.x.x.', v: 0.35, lv: 5 },
    { k: 'drum', d: 'crash', p: auPX(16, [0]), v: 0.4, lv: 5 },
    { k: 'drum', d: 'swell', p: auPX(128, [112]), dd: 16, v: 0.6 },
  ],
});

// THE SERAPH. A sacred war hymn in E minor: organ, choir, church bells, brass and drums.
// Phase 1: organ, choir and horns. Phase 2 (six wings): violins, trombone stabs and snare.
// Phase 3 (the Judgement): trumpets, full drums, and the whole song climbs a semitone.
// The Sword of Fire QTE pushes everything to the maximum.
const SER_MEL = `E4/6 F#4/2 G4/4 B4/4  C5/8 B4/4 G4/4  A4/6 G4/2 F#4/4 D4/4  D#4/8 F#4/4 B4/4
  E5/6 D5/2 B4/4 G4/4  C5/4 E5/4 G5/8  F#5/4 E5/4 C5/4 A4/4  B4/8 -/4 D#5/2 F#5/2
  G5/6 E5/2 C5/8  F#5/6 D5/2 A4/8  B4/4 D5/4 F#5/4 B5/4  G5/12 F#5/2 G5/2
  A5/6 G5/2 E5/4 C5/4  D5/4 F#5/4 A5/8  B5/6 A5/2 F#5/4 D#5/4  B4/16`;
const serB = () => (G.boss && G.boss.kind === 'seraph' && G.boss.boss) || null;
function serLv() {
  if (G.sq && G.sq.k === 'jq') return 4;
  const B = serB();
  if (!B) return 1;
  if (B.intro) return 0;
  return Math.max(1, Math.min(3, B.ph || 1));
}
SONG.seraph = auSong({
  bpm: () => (serLv() >= 3 ? 158 : 152),
  rev: 0.5,
  cut: 1,
  lv: serLv,
  tr: () => (serLv() >= 3 ? 1 : 0),
  ch: 'Em C D B Em C Am B C D Bm Em C D B7 B',
  t: [
    { k: 'pad', i: 'organ', lo: 52, n: 4, v: 0.2 },
    { k: 'bass', i: 'organ', p: 'R---------------', lo: 28, v: 0.18 },
    { k: 'choir', lo: 59, n: 4, v: 0.15 },
    {
      k: 'fn',
      f: (I, bar, s, t, d, ch) => {
        // church bells on every other bar
        if (s || bar % 2) return;
        const r = auIn(ch.r, 60);
        auSyn('bell', r, t, 2, 0.9, { out: I.wet });
        auSyn('bell', r + 12, t + 0.02, 2, 0.5, { out: I.wet });
        auSyn('bell', r - 12, t, 2.5, 0.6, { out: I.wet });
      },
    },
    { k: 'bass', i: 'bass', p: 'R-R-R-R-R-R-R-R-', lo: 28, v: 0.45, lv: 1 },
    { k: 'ost', i: 'cello', p: [0, 12, 7, 12], lo: 40, v: 0.38, lv: 1 },
    { k: 'mel', i: [['horn', 0, 1]], mel: SER_MEL, v: 0.6, lv: 1, mx: 2 },
    {
      k: 'mel',
      i: [
        ['horn', -12, 0.9],
        ['trumpet', 0, 1],
      ],
      mel: SER_MEL,
      v: 0.55,
      lv: 3,
    },
    { k: 'mel', i: 'violin', mel: SER_MEL, o: 12, v: 0.28, lv: 2 },
    {
      k: 'ost',
      i: 'violin',
      p: [12, 19, 24, 19, 15, 19, 24, 27],
      lo: 64,
      v: 0.13,
      lv: 2,
      att: 0.01,
    },
    { k: 'stab', i: 'trombone', p: 'x..x..x...x..x..', lo: 47, n: 3, v: 0.36, lv: 2 },
    { k: 'bass', i: 'tuba', p: 'R..R..R...R..R..', lo: 28, v: 0.34, lv: 3 },
    { k: 'drum', d: 'taiko', p: 'x.......x..x....', v: 0.6, lv: 1 },
    { k: 'drum', d: 'kick', p: 'x.......x.......', v: 0.5, lv: 1, mx: 2 },
    { k: 'drum', d: 'kick', p: 'x..x..x.x..x..x.', v: 0.6, lv: 3 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.42, lv: 2 },
    {
      k: 'drum',
      d: 'snare',
      p: auPX(256, [236, 238, 240, 242, 244, 246, 248, 250, 252, 253, 254, 255], 'o'),
      v: 0.45,
      lv: 3,
    },
    { k: 'drum', d: 'hat', p: '.o.o.o.o.o.o.o.o', v: 0.35, lv: 2 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.5, lv: 3 },
    { k: 'drum', d: 'timp', p: auPX(16, [0]), v: 0.55, lv: 3 },
    { k: 'drum', d: 'timp', p: auPX(64, [0]), v: 0.5, lv: 0, mx: 2 },
    { k: 'drum', d: 'kick', p: 'x.x.x.x.x.x.x.x.', v: 0.35, lv: 4 },
    { k: 'mel', i: 'lead', mel: SER_MEL, o: 12, v: 0.4, lv: 4 },
    {
      k: 'fn',
      f: (I, bar, s, t, d, ch) => {
        // harp glissando up into the top of the loop
        if (bar !== 15 || s !== 8 || I.lv < 1) return;
        for (let i = 0; i < 14; i++)
          auNote(
            'harp',
            auIn(ch.r + [0, 4, 7][i % 3], 55) + 12 * Math.floor(i / 3),
            t + i * d * 0.55,
            0.6,
            0.35,
            { out: I.wet }
          );
      },
    },
  ],
});

// THE SERAPH DEVOURED. The same hymn, corrupted: D minor with a flat second, tritones in the strings,
// a distorted bass, the Devourer's music box breaking through, and drums from phase to phase.
const FUS_MEL = `D5/6 Eb5/2 F5/4 A5/4  Bb5/8 A5/4 G5/4  Ab5/6 F5/2 Db5/4 Bb4/4  C#5/8 E5/4 A5/4
  D6/6 C6/2 A5/4 F5/4  G5/4 Bb5/4 Eb6/8  D6/4 C6/4 Bb5/4 G5/4  A5/8 -/4 G#5/2 A5/2
  F5/6 D5/2 Bb4/8  E5/6 G5/2 C6/8  D6/4 A5/4 F5/4 D5/4  Eb5/8 D5/8
  F5/4 Bb5/4 D6/4 F6/4  Eb6/8 D6/4 Bb5/4  C#6/4 Bb5/4 A5/4 G5/4  A5/16`;
function fusLv() {
  if (G.sq && G.sq.k === 'jq') return 4;
  const e = G.boss;
  if (!e || e.kind !== 'seraph') return 2;
  const r = e.hp / e.max;
  return r > 0.75 ? 1 : r > 0.5 ? 2 : 3;
}
SONG.fused = auSong({
  bpm: () => (fusLv() >= 4 ? 172 : 164),
  rev: 0.45,
  cut: 1,
  lv: fusLv,
  tr: () => (fusLv() >= 4 ? 1 : 0),
  ch: 'Dm Eb Bbm A Dm Eb Gm A Bb C Dm Dm Bb Eb A A',
  t: [
    { k: 'pad', i: 'organ', lo: 50, n: 4, v: 0.2 },
    { k: 'choir', lo: 57, n: 3, v: 0.15, vow: 'o', mx: 2 },
    { k: 'choir', lo: 57, n: 3, add: [1, 13], v: 0.17, lv: 3 },
    { k: 'bass', i: 'dist', p: 'R.R.R.R.R.R.R.RO', lo: 26, v: 0.38 },
    { k: 'bass', i: 'bass', p: 'R-------R-------', lo: 26, v: 0.4 },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 12, 6, 12, 0, 12, 7, 12, 0, 12, 6, 12, 1, 12, 6, 12],
      lo: 38,
      v: 0.36,
    },
    {
      k: 'mel',
      i: [
        ['trumpet', -12, 1],
        ['horn', -12, 0.85],
      ],
      mel: FUS_MEL,
      v: 0.6,
    },
    { k: 'mel', i: 'violin', mel: FUS_MEL, v: 0.3, lv: 2 },
    { k: 'mel', i: 'lead', mel: FUS_MEL, v: 0.32, lv: 4 },
    { k: 'mel', i: 'xylo', mel: `-/192 ` + DV_BOX, v: 0.28, det: 0.99, mx: 2 },
    { k: 'stab', i: 'trombone', p: 'x..x..x.x..x.x..', lo: 38, n: 3, v: 0.42, lv: 2 },
    { k: 'bass', i: 'tuba', p: 'R..R..R.R..R.R..', lo: 26, v: 0.42, lv: 2 },
    { k: 'ost', i: 'violin', p: [0, 1, 0, 1], lo: 74, v: 0.11, lv: 3, att: 0.01 },
    { k: 'drum', d: 'kick', p: 'x...x...x...x...', v: 0.6, mx: 2 },
    { k: 'drum', d: 'kick', p: 'x.xxx.x.x.xxx.x.', v: 0.55, lv: 3 },
    { k: 'drum', d: 'taiko', p: 'x.....x...x.....', v: 0.5 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.45, lv: 2 },
    { k: 'drum', d: 'metal', p: '..x...x...x...x.', v: 0.3, lv: 3 },
    { k: 'drum', d: 'hat', p: 'oooooooooooooooo', v: 0.32, lv: 2 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.5, mx: 3 },
    { k: 'drum', d: 'crash', p: auPX(16, [0]), v: 0.45, lv: 4 },
    { k: 'drum', d: 'heart', p: auPX(128, [0]), v: 0.8 },
    { k: 'drum', d: 'swell', p: auPX(256, [240]), dd: 16, v: 0.7 },
  ],
});

// THE LAST JUDGEMENT: the last stand (at 5 % of the fused angel's life since 4.7.1). D minor, the whole orchestra and the choir against the angel;
// it grows with every part of the QTE, climbs for the clash, and stays at its peak while your beam wins
const JQ_LV = {
  counter: 0,
  black: 0,
  intro: 1,
  beams: 1,
  wake: 2,
  getup: 2,
  swords: 2,
  break: 2,
  pan: 3,
  clash: 3,
  win: 4,
  lose: 3,
};
function jgLv() {
  const Q = G.sq;
  if (!Q) return 1;
  if (Q.k === 'fin') return 4;
  return JQ_LV[Q.st] != null ? JQ_LV[Q.st] : 1;
}
const JG_MEL = `A4/4 D5/4 E5/4 F5/4  F5/6 D5/2 Bb4/8  C5/4 F5/4 A5/6 G5/2  G5/8 E5/4 C5/4
  F5/4 A5/4 D6/6 C6/2  Bb5/6 A5/2 F5/4 D5/4  G5/4 Bb5/4 D6/4 C6/4  C#6/8 -/4 A5/4
  D6/4 F6/4 D6/6 Bb5/2  C6/6 G5/2 E5/8  E5/4 A5/4 C6/8  D6/12 C6/2 A5/2
  Bb5/6 A5/2 G5/4 D5/4  E5/4 A5/4 C#6/8  D6/8 F6/4 E6/4  E6/8 C#6/4 A5/4`;
SONG.judgement = auSong({
  bpm: () => (jgLv() === 3 ? 164 : jgLv() >= 4 ? 150 : 154),
  rev: 0.5,
  cut: 1,
  lv: jgLv,
  tr: () => (jgLv() === 3 ? 1 : jgLv() >= 4 ? 2 : 0),
  ch: 'Dm Bb F C Dm Bb Gm A Bb C Am Dm Gm A Dm A',
  t: [
    { k: 'choir', lo: 57, n: 4, v: 0.18 },
    { k: 'pad', i: 'organ', lo: 50, n: 4, v: 0.18 },
    { k: 'bass', i: 'organ', p: 'R---------------', lo: 26, v: 0.18 },
    { k: 'drum', d: 'timp', p: auPX(16, [0, 8, 12, 14], 'o'), v: 0.45, mx: 0 },
    { k: 'drum', d: 'swell', p: auPX(64, [48]), dd: 16, v: 0.5, mx: 0 },
    // (4.7.1, the last stand) a slow heartbeat while it gathers its last strength
    { k: 'drum', d: 'heart', p: 'x..x............', v: 0.75, mx: 0 },
    // a high choir answering the low one
    { k: 'choir', lo: 62, n: 3, add: [1, 13], v: 0.13, vow: 'a', lv: 1 },
    { k: 'bass', i: 'bass', p: 'R-R-R-R-R-R-R-R-', lo: 26, v: 0.46, lv: 1 },
    {
      k: 'ost',
      i: 'cello',
      p: [0, 12, 7, 12, 0, 12, 7, 12, 0, 12, 7, 12, 0, 12, 8, 12],
      lo: 38,
      v: 0.4,
      lv: 1,
    },
    {
      k: 'mel',
      i: [
        ['horn', -12, 1],
        ['trombone', -24, 0.5],
      ],
      mel: JG_MEL,
      v: 0.6,
      lv: 1,
    },
    { k: 'drum', d: 'taiko', p: 'x..x..x.x..x..x.', v: 0.6, lv: 1 },
    { k: 'drum', d: 'timp', p: 'x.......x.......', v: 0.5, lv: 1 },
    { k: 'mel', i: 'trumpet', mel: JG_MEL, o: -12, v: 0.5, lv: 2 },
    { k: 'mel', i: 'violin', mel: JG_MEL, v: 0.3, lv: 2 },
    {
      k: 'ost',
      i: 'violin',
      p: [12, 19, 24, 19, 15, 19, 24, 27],
      lo: 64,
      v: 0.12,
      lv: 2,
      att: 0.01,
    },
    { k: 'stab', i: 'trombone', p: 'x..x..x...x..x..', lo: 45, n: 3, v: 0.4, lv: 2 },
    { k: 'bass', i: 'tuba', p: 'R..R..R...R..R..', lo: 26, v: 0.4, lv: 2 },
    { k: 'drum', d: 'snare', p: '....x.......x...', v: 0.45, lv: 2 },
    { k: 'drum', d: 'hat', p: 'oooooooooooooooo', v: 0.32, lv: 2 },
    { k: 'drum', d: 'crash', p: auPX(64, [0]), v: 0.5, lv: 2, mx: 2 },
    { k: 'drum', d: 'kick', p: 'x.x.x.x.x.x.x.x.', v: 0.5, lv: 3 },
    { k: 'drum', d: 'crash', p: auPX(16, [0]), v: 0.42, lv: 3 },
    { k: 'mel', i: 'lead', mel: JG_MEL, v: 0.3, lv: 3 },
    { k: 'drum', d: 'snare', p: auPX(16, [12, 13, 14, 15], 'o'), v: 0.4, lv: 3 },
    // the clash: a growling bass and the metal of the swords
    { k: 'bass', i: 'dist', p: 'R.R.R.R.R.R.R.RO', lo: 26, v: 0.3, lv: 3 },
    { k: 'drum', d: 'metal', p: '..x...x...x...x.', v: 0.26, lv: 3 },
    // the win: the flute soars an octave above and the harp runs up and down
    { k: 'mel', i: 'flute', mel: JG_MEL, o: 12, v: 0.2, lv: 4 },
    { k: 'arp', i: 'harp', p: ARP8, r: 2, lo: 62, v: 0.3, lv: 4 },
    {
      k: 'fn',
      f: (I, bar, s, t, d, ch) => {
        if (s || bar % 2 || I.lv < 1) return;
        const r = auIn(ch.r, 62);
        auSyn('bell', r, t, 2, 0.8, { out: I.wet });
        auSyn('bell', r - 12, t, 2.4, 0.6, { out: I.wet });
      },
    },
  ],
});
// silence between the beam and the halo, before the ending theme
SONG.silence = auSong({ bpm: 60, ch: 'C', t: [] });
// The end: the main theme again, slow and full, with choir, harp and strings
SONG.ending = auSong({
  bpm: 72,
  rev: 0.6,
  cut: 1,
  ch: TITLE_CH,
  t: [
    { k: 'mel', i: 'violin', mel: TITLE_MEL, v: 0.45, leg: 1 },
    { k: 'mel', i: 'flute', mel: TITLE_MEL, v: 0.35, b: [8, 16] },
    { k: 'mel', i: 'horn', mel: TITLE_MEL, o: -12, v: 0.3, b: [8, 16] },
    { k: 'arp', i: 'harp', p: ARP8, r: 2, lo: 50, v: 0.4 },
    { k: 'choir', lo: 57, n: 3, v: 0.12 },
    { k: 'pad', i: 'violin', lo: 62, n: 3, v: 0.12, att: 0.7, rel: 0.8 },
    { k: 'bass', i: 'cello', p: 'R-------5-------', lo: 38, v: 0.42 },
    { k: 'bass', i: 'bass', p: 'R---------------', lo: 31, v: 0.35 },
    {
      k: 'fn',
      f: (I, bar, s, t, d, ch) => {
        if (s === 0 && bar % 4 === 0) auSyn('bell', auIn(ch.r, 74), t, 2, 0.6, { out: I.wet });
      },
    },
    { k: 'drum', d: 'timp', p: auPX(64, [0]), v: 0.4 },
  ],
});
SONG.fall = SONG.void;
