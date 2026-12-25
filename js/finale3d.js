/* Scribble Wizards — finale3d.js
   5.0.0: the four 3D cinematics of the finale (offering of the stars, first explosion, final blow, lost clash): hooks, drawings and sounds for js/intro.js. */
/* ---------- finale 3d ---------- */
// The 3D cinematics of the finale (scenes of js/intro.js, SWIntro.scene(name, opts)); codex3d, after the end credits, is
// at the end of this section:
//   offer3d()       the offering of the stars: the full star of the map is clicked (mapShrineClick, menu.js); once in
//                   full (cm_offer3d), then the 2D climb as before
//   jqWake3d(Q)     the Last Judgement's first explosion: the 'black' + 'wake' of the final judgement (upJQ, render.js);
//                   short version from the 2nd time in the session
//   blast3d(Q)      the clash of beams won: the final blow (upJQ); once in full (cm_blast3d), then a short version
//   qteFail3d(Q)    the clash of beams lost: the skeleton gag and the ashes (upJQ); short version from the 2nd defeat
// js/intro.js comes through introLoad() (one shared load), preloaded when the final judgement starts (serJQStart) and
// when the full star is on the map (mapShrine). Each scene falls back to the game's own 2D if js/intro.js is not there
// in time (offer 4 s, ko 2.5 s, blast 3 s, qtefail 2.5 s), without WebGL, on a failure or a lost context, and when
// another scene is already playing. The game is paused (and its music silenced or muffled) while a scene plays.
// ---- the cinematics' sounds (5.0.1) ----
// Every scene calls opts.event(name, data) at its beats; CINSFX[scene](name, data) answers with layered sounds made from
// the game's synths (auNz, auThump, auTone, auSyn, auChoir, auGrowl) and a few helpers below, all on AU.cx (effects
// volume and mute, a bigger hall, a low-pass for the bullet time) or AU.cxd (round the muffle). Long sounds (the hum of
// the beams, the charge, the embers) are "loops" with a handle: a later beat ends them, and each one stops by itself
// after a maximum, so nothing can drone on. The music (when there is some) ducks under the big hits.
const CIN = { L: {}, c: {} };
const cinOn = () => !!AC && !OPT.mute && OPT.sfx > 0 && !!AU.cx;
const cinP = (o, d) => Object.assign({ out: d || AU.cx }, o);
// filtered noise, a thump, a gliding tone, a bell, on the cinematic bus
const cinN = (t, d, ty, f0, f1, v, o) => auNz(t, d, ty, f0, f1, v, cinP(o));
const cinT = (t, f0, f1, d, v, o) => auThump(t, f0, f1, d, v, cinP(o));
const cinG = (t, f0, f1, d, v, o) => auTone(t, f0, f1, d, v, cinP(o));
const cinB = (m, t, d, v, o) => auSyn('bell', m, t, d, v, cinP(o));
// a sub drop, with an octave above it in a triangle so that a phone's small speaker still hears it
function cinSub(t, f0, f1, d, v, o) {
  cinT(t, f0, f1, d, v, Object.assign({ drop: d * 0.7, a: 0.008 }, o));
  cinT(
    t,
    f0 * 2,
    f1 * 2,
    d * 0.7,
    v * 0.32,
    Object.assign({ drop: d * 0.5, a: 0.008, w: 'triangle' }, o)
  );
}
// a reverse swell: noise that grows and stops dead at t + d (it "sucks in" towards a hit)
function cinRev(t, d, v, f0 = 300, f1 = 6000, o) {
  cinN(t, d + 0.04, 'bandpass', f0, f1, v, Object.assign({ a: d, q: 0.7 }, o));
}
// an impact: a click (transient), a body (thump), a crunch, a long dark tail into the hall
function cinHit(t, v, o = {}) {
  cinN(t, 0.05, 'highpass', 2800, 0, 0.55 * v, { pan: o.pan });
  cinSub(t, o.f || 110, 30, o.d || 1, 0.9 * v);
  cinN(t, 0.38, 'bandpass', o.cr || 1300, 280, 0.5 * v, { q: 0.7 });
  cinN(t + 0.02, o.tail || 1.8, 'lowpass', 2000, 80, 0.42 * v, { a: 0.03 });
  if (o.crash) auDrum('crash', t + 0.01, o.crash, { wet: AU.cx });
  cinDuck(t, 0.3, (o.tail || 1.8) * 0.5, 0.6);
}
// a whoosh going past: band-passed noise that sweeps f0 -> fp (at tp) -> f1 and pans p0 -> p1; o.tone adds a pitched
// hum that rises and then falls as it passes (a Doppler bend)
function cinWhoosh(t, d, v, o = {}) {
  if (!AC || AU.vo > AU.max + 10) return;
  const tp = t + d * (o.tp != null ? o.tp : 0.6),
    te = t + d,
    s = AC.createBufferSource(),
    bp = AC.createBiquadFilter(),
    g = AC.createGain(),
    nodes = [bp, g];
  s.buffer = noiseBuf;
  s.loop = true;
  bp.type = 'bandpass';
  bp.Q.value = o.q || 1.1;
  bp.frequency.setValueAtTime(o.f0 || 300, t);
  bp.frequency.exponentialRampToValueAtTime(o.fp || 2600, tp);
  bp.frequency.exponentialRampToValueAtTime(o.f1 || 700, te);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, tp);
  g.gain.exponentialRampToValueAtTime(0.0001, te);
  let out = o.out || AU.cx;
  if (AC.createStereoPanner && (o.p0 || o.p1)) {
    const pn = AC.createStereoPanner();
    pn.pan.setValueAtTime(o.p0 || 0, t);
    pn.pan.linearRampToValueAtTime(o.p1 || 0, te);
    pn.connect(out);
    out = pn;
    nodes.push(pn);
  }
  s.connect(bp);
  bp.connect(g);
  g.connect(out);
  s.start(t, Math.random());
  s.stop(te + 0.05);
  if (o.tone) {
    const [h0, h1] = o.tone,
      os = auOsc(o.w || 'sawtooth', h0, t),
      lp = AC.createBiquadFilter(),
      tg = AC.createGain();
    os.frequency.exponentialRampToValueAtTime(h0 * 1.12, tp);
    os.frequency.exponentialRampToValueAtTime(h1, te);
    lp.type = 'lowpass';
    lp.frequency.value = o.lp || 1400;
    tg.gain.setValueAtTime(0.0001, t);
    tg.gain.exponentialRampToValueAtTime(v * (o.tv || 0.25), tp);
    tg.gain.exponentialRampToValueAtTime(0.0001, te);
    os.connect(lp);
    lp.connect(tg);
    tg.connect(out);
    os.start(t);
    os.stop(te + 0.05);
    nodes.push(lp, tg);
    auDone(os, []);
  }
  auDone(s, nodes);
}
// glass breaking: sharp high clicks, inharmonic ringing partials, a hiss
function cinGlass(t, v, n = 10, o = {}) {
  for (let i = 0; i < n; i++) {
    const d = Math.pow(Math.random(), 1.6) * (o.spread || 0.4);
    cinN(
      t + d,
      0.05 + Math.random() * 0.05,
      'bandpass',
      2800 + Math.random() * 6500,
      0,
      (0.22 + Math.random() * 0.2) * v,
      { q: 7, pan: Math.random() * 1.4 - 0.7 }
    );
  }
  const k = o.k || 1;
  [
    [2350, 1.1],
    [3610, 0.8],
    [4980, 0.6],
    [6720, 0.45],
  ].forEach(([f, d], i) =>
    cinG(t, f * k, f * k * 0.985, d * (o.ring || 1), (0.05 * v) / (1 + i * 0.3), {
      a: 0.001,
      pan: i % 2 ? 0.3 : -0.3,
    })
  );
  cinN(t, 0.55, 'highpass', 5200, 2200, 0.32 * v, { a: 0.004 });
}
// the music ducks (to k of itself) for hold s, then comes back
function cinDuck(t, k, hold, rel) {
  if (!AU.dk) return;
  const p = AU.dk.gain;
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
  const b = CIN.base || 1;
  p.setTargetAtTime(k * b, t, 0.03);
  p.setTargetAtTime(b, t + hold, rel / 3);
}
// the whole world muffled (the bullet time): f Hz, reached with a time constant tc
function cinMuffle(t, f, tc) {
  if (!AU.cxlp) return;
  const p = AU.cxlp.frequency;
  p.cancelScheduledValues(t);
  p.setTargetAtTime(f, t, tc);
}
// a held sound with a handle: layers = [{ k: 'saw'|'sine'|'square'|'triangle'|'noise'|'crackle', f, f1, d (glide), det, v,
// lp, bp, hp, q, trem: [rate, depth] }]; o: { a (attack), v, max, out, pan }. CIN.L[name] keeps it; cinEnd(name, t, rel)
function cinLoop(name, t, layers, o = {}) {
  if (!AC) return;
  cinEnd(name, t, 0.05);
  const out = auOut(o.out || AU.cx, o.pan || 0),
    g = AC.createGain(),
    srcs = [],
    nodes = [g],
    max = o.max || 10;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.v || 1, t + (o.a || 0.1));
  g.gain.setTargetAtTime(0.0001, t + max, 0.25);
  for (const L of layers) {
    let s;
    if (L.k === 'noise' || L.k === 'crackle') {
      s = AC.createBufferSource();
      s.buffer = L.k === 'noise' ? noiseBuf : AU.crk;
      s.loop = true;
      s.playbackRate.value = L.rate || 1;
    } else {
      s = auOsc(L.k, L.f, t);
      if (L.det) s.detune.value = L.det;
      if (L.f1) s.frequency.exponentialRampToValueAtTime(L.f1, t + (L.d || 1));
    }
    let head = s;
    for (const ty of ['lp', 'bp', 'hp'])
      if (L[ty]) {
        const fl = AC.createBiquadFilter();
        fl.type = ty === 'lp' ? 'lowpass' : ty === 'bp' ? 'bandpass' : 'highpass';
        fl.Q.value = L.q || 0.8;
        const fv = L[ty];
        if (Array.isArray(fv)) {
          fl.frequency.setValueAtTime(fv[0], t);
          fl.frequency.exponentialRampToValueAtTime(fv[1], t + (fv[2] || L.d || 1));
        } else fl.frequency.value = fv;
        head.connect(fl);
        head = fl;
        nodes.push(fl);
      }
    const lg = AC.createGain();
    lg.gain.value = L.v;
    head.connect(lg);
    lg.connect(g);
    nodes.push(lg);
    if (L.trem) {
      const lf = auOsc(L.trem[2] || 'sine', L.trem[0], t),
        dg = AC.createGain();
      dg.gain.value = L.v * L.trem[1];
      lf.connect(dg);
      dg.connect(lg.gain);
      srcs.push(lf);
      nodes.push(dg);
    }
    if (L.sw) {
      const lf = auOsc('sine', L.sw[0], t),
        dg = AC.createGain();
      dg.gain.value = L.sw[1];
      lf.connect(dg);
      dg.connect(s.detune || s.playbackRate);
      srcs.push(lf);
      nodes.push(dg);
    }
    srcs.push(s);
  }
  g.connect(out);
  if (out !== (o.out || AU.cx)) nodes.push(out);
  const stopAt = t + max + 1.2;
  srcs.forEach(s => {
    s.start(t, s.buffer ? Math.random() : 0);
    s.stop(stopAt);
  });
  auDone(srcs[srcs.length - 1], nodes);
  return (CIN.L[name] = { g, srcs, t0: t });
}
// swell or dip a held sound (to k of its level) at t, back after hold
function cinBump(name, t, k, hold) {
  const L = CIN.L[name];
  if (!L) return;
  const p = L.g.gain;
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  p.setTargetAtTime(k, t, 0.02);
  p.setTargetAtTime(1, t + hold, 0.15);
}
function cinEnd(name, t, rel = 0.2) {
  const L = CIN.L[name];
  if (!L) return;
  delete CIN.L[name];
  const p = L.g.gain;
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
  p.setTargetAtTime(0.0001, t, rel / 4);
  L.srcs.forEach(s => {
    try {
      s.stop(t + rel + 0.1);
    } catch (e) {}
  });
}
function cinEndAll(t, rel) {
  for (const k of Object.keys(CIN.L)) cinEnd(k, t, rel);
  cinMuffle(t, 16000, 0.03);
}
// the music under the cinematics: the song of the moment goes on (no stop, no restart), lower and muffled ([level,
// low-pass Hz] per scene); the big hits duck it a little more (cinDuck); at the hand-back it comes back up in ~1.5 s
const CIN_MUS = {
  offer: [0.4, 2600],
  ko: [0.6, 1100],
  blast: [0.65, 3500],
  qtefail: [0.6, 2000],
  codex: [0.3, 1400],
};
function cinBase(k, tc = 0.3) {
  CIN.base = k;
  if (!AC || !AU.dk) return;
  const t = AC.currentTime,
    p = AU.dk.gain;
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t);
  else p.cancelScheduledValues(t);
  p.setTargetAtTime(k, t, tc);
}
function cinMusStart(sc) {
  const m = CIN_MUS[sc] || [0.5, 2000];
  CIN.keep = true;
  CIN.mlp = m[1];
  cinBase(m[0], 0.3);
}
function cinMusEnd() {
  CIN.keep = false;
  CIN.mlp = 0;
  cinBase(1, 0.5);
}
// the beats that move the music (also when the effects are muted)
function cinMusEv(sc, ev) {
  if (!CIN.keep) return;
  if (sc === 'blast') {
    if (ev === 'slow') {
      CIN.mlp = 320;
      cinBase(0.35, 0.08);
    } else if (ev === 'throw') {
      CIN.mlp = 3500;
      cinBase(0.6, 0.05);
    } else if (ev === 'white') {
      CIN.mlp = 0;
      cinBase(1, 0.5);
    }
  } else if (sc === 'qtefail') {
    if (ev === 'dark') cinBase(0.25, 0.3);
    else if (ev === 'ash') CIN.mlp = 900;
  }
}
// each scene's own level on the bus (the final blow is the loudest)
function cinTrim(t, k) {
  if (AU.cxo) AU.cxo.gain.setValueAtTime(k, t);
}
const CIN_P5 = [0, 2, 4, 7, 9];
const cinPent = (base, i) => base + CIN_P5[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5);
// a heartbeat, round the muffle: the thump, a soft upper "knock" a phone can play
function cinHeart(t, v = 1) {
  const o = { out: AU.cxd };
  auDrum('heart', t, v, o);
  auThump(t, 150, 90, 0.12, 0.22 * v, Object.assign({ w: 'triangle' }, o));
  auThump(t + 0.17, 130, 80, 0.12, 0.15 * v, Object.assign({ w: 'triangle' }, o));
}

const CINSFX = {
  // ---- the offering of the stars ----
  offer(ev, d) {
    cinMusEv('offer', ev);
    if (!cinOn()) return;
    const t = AC.currentTime + 0.005,
      c = CIN.c;
    if (ev === 'start') {
      CIN.c = { step: 0, climb: 0, walk: 0 };
      cinTrim(t, 0.6);
      auSyn('pad', 57, t, 4, 0.22, { out: AU.cx, att: 1.2, rel: 1.5 });
      auSyn('pad', 64, t + 0.3, 3.8, 0.16, { out: AU.cx, att: 1.2, rel: 1.5 });
      auChoir([57, 64, 69], t + 0.2, 3, 0.22, { out: AU.cx, vow: 'o', att: 1.6, rel: 1.6 });
      cinN(t, 4, 'bandpass', 300, 900, 0.05, { a: 1.5, q: 1.4, hold: 2.5 }); // (a soft wind up in the heavens)
      cinRev(t, 1.4, 0.06, 400, 5000);
    } else if (ev === 'chest') {
      // each star leaving our chest: a small soft whoosh, here and there
      const i = d ? d.i : 0;
      if (i % 2) return;
      cinWhoosh(t, 0.32, 0.035, {
        f0: 700,
        fp: 2800,
        f1: 1800,
        tp: 0.35,
        p0: 0,
        p1: Math.sin(i * 2.3) * 0.5,
        q: 1.4,
      });
    } else if (ev === 'chime') {
      // a warm chime per star, higher and higher as the star fills (k: how full), with a glassy octave
      const k = d && d.k != null ? d.k : 0,
        i = d ? d.i : 0,
        m = cinPent(69, Math.round(k * 13)),
        pan = Math.sin(i * 1.7) * 0.45;
      cinB(m, t, 1.1, 0.12, { pan });
      cinG(t, auHz(m + 24), auHz(m + 24), 0.35, 0.014, { a: 0.002, pan: -pan });
    } else if (ev === 'full') {
      // the star ignites: a choir blooms, bells, a soft timpani and cymbal, a warm low hum, a rush of light
      cinDuck(t, 0.3, 2, 1);
      auChoir([57, 64, 69, 73, 76], t, 2.6, 0.75, { out: AU.cx, vow: 'a', att: 0.25, rel: 2.2 });
      [69, 76, 81, 85, 88, 93, 97].forEach((m, i) =>
        cinB(m, t + 0.02 + i * 0.065, 2.4, 0.15, { pan: (i % 2 ? 1 : -1) * 0.35 })
      );
      auDrum('timp', t, 0.55, { out: AU.cx, wet: AU.cx, m: 33 });
      auDrum('crash', t + 0.01, 0.45, { wet: AU.cx });
      cinSub(t, 70, 40, 1.4, 0.35);
      auSyn('pad', 45, t, 3, 0.22, { out: AU.cx, att: 0.05, rel: 1.6 });
      cinWhoosh(t, 1.1, 0.1, { f0: 400, fp: 5000, f1: 2500, tp: 0.15, q: 0.8 });
      cinN(t, 2.6, 'highpass', 7000, 9000, 0.05, { a: 0.1 });
    } else if (ev === 'step') {
      // the stairs forming: glassy notes going up
      const m = cinPent(76, (c.step = (c.step || 0) + 1));
      cinB(m, t, 1.3, 0.09, { pan: ((c.step % 3) - 1) * 0.3 });
      cinG(t, auHz(m) * 3, auHz(m) * 3, 0.5, 0.012, { a: 0.002 });
    } else if (ev === 'stairs') {
      [81, 85, 88, 93].forEach((m, i) => cinB(m, t + i * 0.16, 2, 0.1));
      auChoir([69, 76, 81], t, 1.4, 0.3, { out: AU.cx, vow: 'a', att: 0.5, rel: 1.4 });
      cinN(t, 1.6, 'highpass', 6000, 9000, 0.04, { a: 0.5 });
    } else if (ev === 'open') {
      // the grimoire: a soft leather thump, the cover's swish, a few sparkles
      cinT(t, 130, 70, 0.28, 0.3, { drop: 0.1 });
      cinN(t, 0.2, 'lowpass', 900, 250, 0.12, { a: 0.005 });
      cinN(t + 0.04, 0.5, 'bandpass', 1100, 3200, 0.08, { a: 0.14, q: 0.9 });
      [84, 88, 91].forEach((m, i) => cinB(m, t + 0.25 + i * 0.09, 1.2, 0.06));
    } else if (ev === 'book') {
      // a page turns onto the cousins' drawings (a soft paper flick and a warm little harp)
      cinN(t, 0.28, 'bandpass', 2400, 4000, 0.09, { a: 0.06, q: 0.8 });
      cinN(t + 0.14, 0.16, 'bandpass', 3800, 2300, 0.06, { q: 0.8 });
      auSyn('pluck', 72, t + 0.2, 0.6, 0.22, { out: AU.cx });
      auSyn('pluck', 76, t + 0.32, 0.8, 0.18, { out: AU.cx });
    } else if (ev === 'close') {
      cinT(t, 110, 60, 0.3, 0.35, { drop: 0.1 });
      cinN(t, 0.25, 'lowpass', 1400, 200, 0.14, { a: 0.01 });
      cinN(t, 0.3, 'bandpass', 1800, 900, 0.05, { a: 0.02 });
    } else if (ev === 'grip') {
      // we keep our wand: a bright ring of metal and light
      cinB(88, t, 1.6, 0.16);
      cinB(95, t + 0.05, 1.3, 0.1);
      cinN(t, 0.35, 'bandpass', 2500, 7000, 0.06, { a: 0.02, q: 3 });
      cinG(t, 1400, 2400, 0.3, 0.025, { w: 'triangle' });
      cinWhoosh(t, 0.4, 0.05, { f0: 500, fp: 3000, f1: 1500, tp: 0.4 });
    } else if (ev === 'walk' || ev === 'climb') {
      cinN(t, 0.07, 'lowpass', 700 * vr(), 0, 0.1);
      cinT(t, 170, 115, 0.07, 0.09);
      if (ev === 'climb') {
        const m = cinPent(79, (c.climb = (c.climb || 0) + 1));
        cinB(m, t, 1, 0.065);
        cinG(t, auHz(m) * 2, auHz(m) * 2, 0.3, 0.01, { a: 0.002 });
      }
    } else if (ev === 'end' || ev === 'skip') {
      if (ev === 'skip') cinWhoosh(t, 0.35, 0.06, { f0: 600, fp: 2600, f1: 1200 });
      cinRev(t, 0.9, 0.05, 400, 6000);
      auSyn('pad', 69, t + 0.3, 2.2, 0.16, { out: AU.cx, att: 0.6, rel: 1.4 });
      cinB(93, t + 0.9, 2.2, 0.08);
      cinEndAll(t, 0.4);
    }
  },

  // ---- the Last Judgement's first explosion: waking up, the two golden swords rush at us ----
  ko(ev) {
    cinMusEv('ko', ev);
    if (!cinOn()) return;
    const t = AC.currentTime + 0.005;
    if (ev === 'start') {
      cinTrim(t, 0.68); // black: the blast still ringing in our ears, our heart, a deep rumble, dust trickling down
      cinG(t, 3950, 3900, 2.2, 0.018, { a: 0.02 });
      cinG(t, 5270, 5200, 1.6, 0.008, { a: 0.02 });
      cinHeart(t + 0.05, 0.9);
      cinSub(t, 45, 30, 2.4, 0.3);
      cinN(t, 2.6, 'lowpass', 500, 120, 0.2, { a: 0.05 });
      cinLoop(
        'dust',
        t,
        [
          { k: 'crackle', v: 0.25, lp: 1600, rate: 0.6 },
          { k: 'noise', v: 0.03, bp: 420, q: 1.2 },
        ],
        { a: 0.3, v: 1, max: 3.6 }
      );
    } else if (ev === 'open') {
      // the eyes blink open (two soft swishes), the wind of the heights, our heart again
      cinN(t, 0.16, 'bandpass', 500, 1300, 0.07, { a: 0.05 });
      cinN(t + 0.24, 0.2, 'bandpass', 600, 1500, 0.08, { a: 0.06 });
      cinN(t, 3.2, 'bandpass', 360, 640, 0.09, { a: 0.9, q: 1.3, hold: 2 });
      cinHeart(t + 0.4, 0.8);
      auChoir([45, 52], t + 0.2, 2, 0.16, { out: AU.cx, vow: 'o', att: 1, rel: 1 }); // (the angel's great eye, watching)
    } else if (ev === 'rise') {
      // the two swords appear far away in a flash: a distant shimmer and the ring of two blades
      cinEnd('dust', t, 0.6);
      [88, 95, 100].forEach((m, i) =>
        cinB(m, t + i * 0.06, 1.6, 0.09, { pan: i % 2 ? 0.5 : -0.5 })
      );
      [
        [1240, -0.5],
        [1873, 0.5],
        [2650, -0.5],
        [3410, 0.5],
      ].forEach(([f, p], i) =>
        cinG(t + (i % 2) * 0.07, f, f * 0.99, 1.4, 0.03 / (1 + i * 0.3), { a: 0.002, pan: p })
      );
      cinN(t, 0.7, 'highpass', 6000, 9000, 0.06, { a: 0.03 });
      cinT(t, 90, 50, 0.6, 0.25, { drop: 0.3 });
    } else if (ev === 'aim') {
      // they turn their points on us: two blades "shing", the angel's low growl, our heart quickens
      [
        [-0.45, 0],
        [0.45, 0.09],
      ].forEach(([p, dl]) => {
        cinN(t + dl, 0.4, 'bandpass', 2400, 7500, 0.12, { a: 0.03, q: 6, pan: p });
        cinG(t + dl, 1500, 2600, 0.35, 0.025, { w: 'triangle', pan: p });
      });
      auGrowl(t, 72, 48, 1.2, 0.14, { lp: 600, out: AU.cx, a: 0.3 });
      cinHeart(t + 0.05, 1);
    } else if (ev === 'rush') {
      // they rush at us: two whooshes closing in (rising, louder and louder) and a swell that sucks in to the hit
      cinWhoosh(t, 0.92, 0.32, {
        f0: 260,
        fp: 3600,
        f1: 2200,
        tp: 0.9,
        p0: -0.6,
        p1: -0.1,
        tone: [230, 300],
        tv: 0.3,
      });
      cinWhoosh(t + 0.04, 0.88, 0.3, {
        f0: 300,
        fp: 3900,
        f1: 2400,
        tp: 0.9,
        p0: 0.6,
        p1: 0.1,
        tone: [310, 400],
        tv: 0.25,
      });
      cinRev(t, 0.82, 0.18, 300, 7000);
      cinDuck(t, 0.5, 1, 0.5);
    } else if (ev === 'impact') {
      // the hit, into a blaze of white: an impact, a bright clang of blades, a ring of bells and voices
      cinHit(t, 1, { f: 120, crash: 0.7, tail: 2 });
      [
        [1240, 0.9],
        [1873, 0.7],
        [2650, 0.6],
        [3410, 0.45],
        [4470, 0.35],
      ].forEach(([f, d], i) =>
        cinG(t, f, f * 0.995, d * 1.6, 0.07 / (1 + i * 0.3), {
          a: 0.001,
          pan: i % 2 ? 0.25 : -0.25,
        })
      );
      [84, 88, 91, 96, 100].forEach((m, i) => cinB(m, t + 0.03 + i * 0.05, 2, 0.12));
      auChoir([72, 76, 79, 84], t, 0.5, 0.45, { out: AU.cx, vow: 'a', att: 0.02, rel: 1.8 });
      cinN(t, 1.6, 'highpass', 6500, 9000, 0.07, { a: 0.01 });
    } else if (ev === 'white') {
      cinG(t, 1760, 1755, 2, 0.03, { a: 0.05 });
      cinG(t, 2637, 2630, 1.6, 0.02, { a: 0.05 });
    } else if (ev === 'skip') {
      cinWhoosh(t, 0.35, 0.12, { f0: 500, fp: 3000, f1: 1000 });
      cinEndAll(t, 0.2);
    } else if (ev === 'end' || ev === 'skip-end') cinEndAll(t, 0.3);
  },

  // ---- the clash won: the final blow ----
  blast(ev, i) {
    cinMusEv('blast', ev);
    if (!cinOn()) return;
    const t = AC.currentTime + 0.005,
      c = CIN.c;
    if (ev === 'block') {
      // the two beams pushing at each other: our gold hum, the angel's dark buzzing, electricity at the clash point
      CIN.c = { slow: 0 };
      cinMuffle(t, 16000, 0.02);
      cinTrim(t, 0.48);
      cinLoop(
        'clash',
        t,
        [
          { k: 'sawtooth', f: 110, v: 0.07, lp: 1300, q: 1.5, trem: [13, 0.25] },
          { k: 'sawtooth', f: 165, det: 8, v: 0.045, lp: 1500 },
          { k: 'sawtooth', f: 55, det: -12, v: 0.08, lp: 520, q: 3, trem: [23, 0.5] },
          { k: 'square', f: 82.4, v: 0.03, lp: 400 },
          { k: 'noise', v: 0.022, bp: 1100, q: 0.8, trem: [7, 0.4] },
          { k: 'crackle', v: 0.35, hp: 2200 },
        ],
        { a: 0.25, v: 1, max: 12 }
      );
      cinHit(t, 0.55, { f: 120, cr: 1500, tail: 1.4 });
      cinG(t, 1500, 220, 0.25, 0.05, { w: 'sawtooth', lp: 3500 }); // (the clash ignites: the hand-over from the 2D is a hit, not a dip)
    } else if (ev === 'blow' && !c.crashed) {
      // his blow throws the angel's beam back: a punch, a gold whoosh, a shockwave through the clouds
      cinHit(t, 0.75, { f: 150, cr: 1600, tail: 1.2 });
      cinBump('clash', t, 1.8, 0.35);
      cinWhoosh(t, 0.55, 0.22, { f0: 250, fp: 2400, f1: 500, tp: 0.25, p0: -0.3, p1: 0.4 });
      auGrowl(t, 95, 42, 0.7, 0.16, { lp: 900, out: AU.cx, a: 0.02 });
      cinB(86, t, 1, 0.1);
      cinB(93, t + 0.03, 0.8, 0.07);
    } else if (ev === 'windup') {
      // he stops blocking and winds up: our hum stops, a breath in; the angel's beam starts back at him, screaming
      cinEnd('clash', t, 0.12);
      cinN(t, 0.7, 'bandpass', 300, 2400, 0.12, { a: 0.5, q: 1.2 });
      cinLoop(
        'scream',
        t,
        [
          { k: 'sawtooth', f: 60, f1: 150, d: 0.85, v: 0.1, lp: [500, 2200, 0.85], q: 2 },
          { k: 'sawtooth', f: 61.5, f1: 154, d: 0.85, v: 0.08, lp: 1400 },
          { k: 'noise', v: 0.16, bp: [500, 3200, 0.85], q: 3 },
          { k: 'noise', v: 0.1, lp: 300 },
          { k: 'crackle', v: 0.35, hp: 3000 },
        ],
        { a: 0.5, v: 1, max: 3 }
      );
    } else if (ev === 'start') {
      // the charge of our spell, until the throw (i s): a gold riser and a choir that builds note by note; it goes
      // round the muffle (in the bullet time only the gold of the orb stays bright, and so does its sound)
      const dd = Math.max(0.6, i || 2.5),
        o = { out: AU.cxd };
      cinLoop(
        'charge',
        t,
        [
          { k: 'sawtooth', f: 73.4, f1: 293.7, d: dd, v: 0.05, lp: [400, 2600, dd], q: 1.2 },
          { k: 'sine', f: 146.8, f1: 587.3, d: dd, v: 0.05 },
          { k: 'triangle', f: 220, f1: 880, d: dd, v: 0.015, trem: [9, 0.6] },
          { k: 'noise', v: 0.025, bp: [700, 6000, dd], q: 1 },
        ],
        { a: dd * 0.9, v: 1, max: dd + 0.6, out: AU.cxd }
      );
      [50, 57, 62, 66, 69, 74].forEach((m, k) =>
        auSyn(
          'pad',
          m,
          t + (k * dd) / 7,
          dd - (k * dd) / 7 + 0.2,
          0.045 + k * 0.008,
          Object.assign({ att: 0.3, rel: 0.15 }, o)
        )
      );
    } else if (ev === 'rush' || ev === 'crash') {
      if (ev === 'crash' || c.crashed) return;
      c.crashed = 1; // ('rush' then 'crash' in the same frame: one sound)
      // the angel's beam crashes back on him: a roar, a scream of noise, a huge low hit
      cinEnd('scream', t, 0.15);
      cinHit(t, 1, { f: 80, cr: 900, crash: 0.6, tail: 2, d: 1.6 });
      auGrowl(t, 120, 40, 1.1, 0.42, { lp: 1500, rate: 22, out: AU.cx, a: 0.02 });
      cinN(t, 0.9, 'bandpass', 3200, 600, 0.35, { q: 2, a: 0.01 });
      cinN(t, 0.25, 'highpass', 3000, 0, 0.3);
      // then, stretched by the slow motion, it keeps rumbling (dark, slow)
      cinLoop(
        'roar',
        t + 0.1,
        [
          { k: 'sawtooth', f: 46, det: -10, v: 0.07, lp: 380, q: 2, trem: [3.2, 0.5] },
          { k: 'sawtooth', f: 47, det: 9, v: 0.06, lp: 300 },
          { k: 'noise', v: 0.12, lp: 260, trem: [1.7, 0.4] },
          { k: 'noise', v: 0.03, bp: 900, q: 2, trem: [2.3, 0.6] },
        ],
        { a: 0.3, v: 0.6, max: 3 }
      );
    } else if (ev === 'slow' || (ev === 'heartbeat' && !c.slow)) {
      // the bullet time: the world goes muffled and far, a deep "bwomm", a thin ring of stopped time, raindrops
      // hanging in the air (a few soft glassy drips); only our heart and the orb stay clear
      if (c.slow) {
        if (ev === 'heartbeat') cinHeart(t, 0.75);
        return;
      }
      c.slow = 1;
      const dd = ev === 'slow' && i ? i : 1.4;
      cinMuffle(t, 420, 0.07);
      cinG(t, 900, 110, 0.7, 0.08, { w: 'triangle', lp: 1400, out: AU.cxd });
      cinT(t, 55, 38, 1.4, 0.25, { out: AU.cxd, a: 0.08, drop: 1 });
      cinG(t + 0.1, 2400, 2350, dd, 0.012, { a: 0.3, out: AU.cxd });
      for (let k = 0; k < 7; k++) {
        const dt = 0.15 + (k / 7) * (dd - 0.3) + Math.random() * 0.12,
          m = [96, 100, 103, 98, 105, 101, 99][k];
        auSyn('bell', m, t + dt, 1.2, 0.05, { out: AU.cxd, pan: Math.random() * 1.2 - 0.6 });
      }
      if (ev === 'heartbeat') cinHeart(t, 0.75);
    } else if (ev === 'heartbeat') {
      cinHeart(t, 0.75);
    } else if (ev === 'throw') {
      // the throw: time snaps back, a big swing
      cinMuffle(t, 16000, 0.02);
      cinEnd('roar', t, 0.08);
      cinEnd('charge', t + 0.05, 0.05);
      cinWhoosh(t, 0.3, 0.3, { f0: 300, fp: 3600, f1: 1200, tp: 0.6, p0: 0.3, p1: -0.3 });
    } else if (ev === 'beam') {
      // the release: a sub drop, a bright burst, a choir and brass at full voice; then the torrent of gold roars on
      // until the white, while the beam flies to the angel (i s)
      const dd = i || 0.7;
      c.beam = 1;
      cinMuffle(t, 16000, 0.02);
      cinEnd('roar', t, 0.05);
      cinEnd('charge', t, 0.05);
      cinDuck(t, 0.2, 3, 1);
      cinSub(t, 100, 24, 2.4, 1);
      cinN(t, 0.07, 'highpass', 2500, 0, 0.6);
      cinN(t, 0.7, 'highpass', 3000, 1800, 0.3, { a: 0.005 });
      auDrum('crash', t, 0.8, { wet: AU.cx });
      auDrum('timp', t, 0.8, { out: AU.cx, wet: AU.cx, m: 38 });
      auChoir([62, 66, 69, 74, 78], t, 2.4, 0.95, { out: AU.cx, vow: 'a', att: 0.04, rel: 1.6 });
      [50, 57, 62].forEach((m, k) => auSyn('brass', m, t, 1.1, 0.55 - k * 0.08, { out: AU.cx }));
      cinN(t, dd + 0.05, 'bandpass', 500, 4200, 0.18, { a: dd * 0.9, q: 0.9 });
      cinLoop(
        'torrent',
        t,
        [
          { k: 'sawtooth', f: 73.4, det: -9, v: 0.06, lp: 1800, q: 1.2, trem: [11, 0.2] },
          { k: 'sawtooth', f: 110, det: 7, v: 0.045, lp: 2200 },
          { k: 'sawtooth', f: 146.8, det: -5, v: 0.03, lp: 2600 },
          { k: 'noise', v: 0.055, bp: 750, q: 0.6, trem: [5, 0.25] },
          { k: 'noise', v: 0.025, hp: 5000 },
          { k: 'crackle', v: 0.22, hp: 3500, rate: 1.3 },
        ],
        { a: 0.05, v: 0.35, max: 6 }
      );
    } else if (ev === 'impact' && c.beam && !c.hit) {
      // our beam strikes the angel: a huge hit, a gong of light, its cry of pain
      c.hit = 1;
      cinHit(t, 1, { f: 95, crash: 0.7, tail: 2.2 });
      auDrum('timp', t, 0.7, { out: AU.cx, wet: AU.cx, m: 33 });
      [
        [620, 1.6],
        [933, 1.2],
        [1490, 0.9],
      ].forEach(([f, d], k) => cinG(t, f, f * 0.99, d, 0.06 / (1 + k * 0.4), { a: 0.002 }));
      auGrowl(t + 0.05, 170, 70, 1.1, 0.22, { lp: 1600, rate: 30, out: AU.cx, a: 0.05 });
      cinBump('torrent', t, 1.6, 0.4);
    } else if (ev === 'cry') {
      // the angel cries out in our light (a dissonant choir, a wavering high wail)
      auChoir([57, 58, 64], t, 0.9, 0.42, { out: AU.cx, vow: 'o', att: 0.1, rel: 0.8 });
      cinG(t, 880, 520, 1.1, 0.05, { w: 'triangle', vib: 6, vd: 60, a: 0.08 });
      auGrowl(t, 210, 110, 1, 0.13, { lp: 1800, rate: 18, out: AU.cx });
    } else if (ev === 'rings' || (ev === 'blow' && c.crashed && !c.rings)) {
      // its ring breaks: a glassy crack, a ring of metal snapping, and the embers start crackling
      cinGlass(t, 1, 12, { k: 0.8, ring: 1.4 });
      cinT(t, 220, 60, 0.5, 0.4, { drop: 0.25 });
      [
        [523, 1.2],
        [785, 1],
        [1180, 0.8],
      ].forEach(([f, d], k) =>
        cinG(t + 0.02, f, f * 0.97, d, 0.04, { a: 0.002, pan: k % 2 ? 0.4 : -0.4 })
      );
      cinLoop(
        'embers',
        t,
        [
          { k: 'crackle', v: 0.55, bp: 2600, q: 0.6, rate: 0.9 },
          { k: 'noise', v: 0.04, bp: 1800, q: 0.8 },
        ],
        { a: 0.3, v: 1, max: 4 }
      );
      c.rings = 1;
    } else if (ev === 'eye' || (ev === 'impact' && c.hit)) {
      // (an older js/intro.js says 'impact' for each of its hits, 'blow' for its blows)
      // its eye shatters into light: a burst of glass, a cascade of high bells, a bright hit
      cinGlass(t, 1.2, 14, { k: 1.2, spread: 0.5 });
      cinHit(t, 0.6, { f: 140, tail: 1.2 });
      [100, 96, 93, 88, 84, 81].forEach((m, k) =>
        cinB(m, t + k * 0.06, 1.8, 0.1, { pan: k % 2 ? 0.4 : -0.4 })
      );
      auChoir([81, 85, 88], t, 0.4, 0.3, { out: AU.cx, vow: 'a', att: 0.02, rel: 1.4 });
    } else if (ev === 'ash') {
      // it dissolves into ash and embers: a falling whoosh, a hiss, little bells drifting down; a swell into the shockwave
      cinN(t, 1.5, 'bandpass', 3200, 260, 0.2, { a: 0.08, q: 0.8 });
      cinBump('embers', t, 1.7, 0.8);
      [93, 91, 88, 86, 84, 81].forEach((m, k) =>
        cinB(m, t + 0.1 + k * 0.13, 1.4, 0.05, { pan: Math.sin(k * 2) * 0.5 })
      );
      cinRev(t + 0.05, 0.78, 0.2, 200, 7000);
    } else if (ev === 'surge' || (ev === 'blow' && c.rings)) {
      // the last shockwave: a sub boom, a hit, a whoosh of air outwards, the choir's last bright chord
      cinSub(t, 90, 22, 2.6, 1);
      cinHit(t, 0.9, { f: 85, crash: 0.8, tail: 2.6 });
      cinWhoosh(t, 1.3, 0.3, { f0: 200, fp: 5500, f1: 700, tp: 0.12, p0: -0.2, p1: 0.2, q: 0.7 });
      auChoir([62, 69, 74, 78, 81], t, 0.5, 0.8, { out: AU.cx, vow: 'a', att: 0.02, rel: 2.4 });
      [86, 90, 93, 98].forEach((m, k) => cinB(m, t + k * 0.07, 2.4, 0.12));
      cinBump('torrent', t, 1.6, 0.25);
    } else if (ev === 'white') {
      // white: everything rushes away into silence (only the hall's tail), and the game goes on to space
      cinEndAll(t, 0.45);
      cinG(t, 1760, 1750, 2.2, 0.025, { a: 0.1 });
      cinDuck(t, 0.4, 0.8, 1.5);
    } else if (ev === 'skip') {
      cinWhoosh(t, 0.35, 0.14, { f0: 500, fp: 3000, f1: 1000 });
      cinEndAll(t, 0.25);
    } else if (ev === 'end') cinEndAll(t, 0.3);
  },

  // ---- the clash lost: the skeleton gag and the ashes ----
  qtefail(ev, i) {
    cinMusEv('qtefail', ev);
    if (!cinOn()) return;
    const t = AC.currentTime + 0.005,
      c = CIN.c;
    if (ev === 'start') {
      // its beam pushes ours back: a dark buzzing roar; our gold hum sags lower and lower
      CIN.c = {};
      cinTrim(t, 0.62);
      cinLoop(
        'strain',
        t,
        [
          { k: 'sawtooth', f: 55, det: -10, v: 0.09, lp: 600, q: 2.5, trem: [22, 0.5] },
          { k: 'sawtooth', f: 82.4, det: 8, v: 0.05, lp: 700 },
          { k: 'triangle', f: 330, f1: 150, d: 2.1, v: 0.05, trem: [9, 0.3] },
          { k: 'sawtooth', f: 165, f1: 75, d: 2.1, v: 0.025, lp: 1200 },
          { k: 'noise', v: 0.06, bp: 900, q: 1 },
          { k: 'crackle', v: 0.4, hp: 2500 },
        ],
        { a: 0.2, v: 1, max: 4 }
      );
    } else if (ev === 'push') {
      // each shove: a strained groan, a thud, a spark; a bit higher each time
      const k = i || 0;
      cinG(t, 130 + k * 14, 95 + k * 10, 0.3, 0.05, { w: 'sawtooth', lp: 900 });
      cinT(t, 120, 70, 0.22, 0.28 + 0.03 * k, { drop: 0.1 });
      cinN(t, 0.12, 'bandpass', 2000 + 300 * k, 5000, 0.08, { a: 0.005, q: 1.5 });
      cinBump('strain', t, 1.4, 0.12);
    } else if (ev === 'contact') {
      // it reaches the wand: ZAP
      cinEnd('strain', t, 0.08);
      cinDuck(t, 0.3, 1, 0.5);
      cinN(t, 0.4, 'highpass', 2400, 0, 0.32);
      cinG(t, 1900, 180, 0.35, 0.08, { w: 'sawtooth', lp: 4000 });
      cinN(t + 0.04, 0.1, 'bandpass', 5000, 0, 0.2, { q: 2 });
      cinT(t, 130, 50, 0.4, 0.5, { drop: 0.15 });
      cinN(t, 1.2, 'lowpass', 1800, 100, 0.25, { a: 0.01 });
      auDrum('crash', t + 0.01, 0.4, { wet: AU.cx });
    } else if (ev === 'xray') {
      // the cartoon X-ray: a buzz that flickers on and off, and his bones rattling (a little xylophone of bones)
      const k = i || 0;
      if (!c.buzz) {
        c.buzz = 1;
        cinLoop(
          'buzz',
          t,
          [
            { k: 'square', f: 110, v: 0.09, bp: 900, q: 1.5, trem: [15, 1, 'triangle'] },
            { k: 'sawtooth', f: 220.5, v: 0.05, lp: 2400, trem: [15, 1, 'triangle'] },
            { k: 'crackle', v: 0.25, hp: 3000 },
          ],
          { a: 0.01, v: 1, max: 1.6 }
        );
      }
      const m = [79, 84, 81, 86, 76, 83, 88, 80, 85, 78][k % 10];
      for (const [dl, mm] of [
        [0, m],
        [0.05, m - 5],
      ]) {
        cinG(t + dl, auHz(mm), auHz(mm), 0.08, 0.13, { w: 'triangle', a: 0.001 });
        cinN(t + dl, 0.03, 'bandpass', 2200 + Math.random() * 800, 0, 0.12, { q: 5 });
      }
    } else if (ev === 'dark') {
      // the power goes out: a comic "wooo-mp" falling down
      cinEnd('buzz', t, 0.05);
      cinG(t, 620, 45, 0.5, 0.07, { w: 'sawtooth', lp: 1500 });
      cinT(t + 0.42, 90, 45, 0.3, 0.3);
    } else if (ev === 'ash') {
      // he crumbles into ash (sand pouring, a few embers), then a soft sad little sting
      cinN(t, 1.4, 'lowpass', 4200, 280, 0.24, { a: 0.05 });
      cinN(t, 1.1, 'bandpass', 3000, 900, 0.07, { a: 0.1, q: 0.8 });
      cinLoop('embers', t, [{ k: 'crackle', v: 0.35, bp: 2200, q: 0.7, rate: 0.8 }], {
        a: 0.05,
        v: 1,
        max: 1.3,
      });
      auSyn('pad', 45, t + 0.3, 1.8, 0.14, { out: AU.cx, att: 0.4, rel: 1 });
      auSyn('pad', 52, t + 0.3, 1.8, 0.1, { out: AU.cx, att: 0.4, rel: 1 });
      [69, 67, 64, 60].forEach((m, k) =>
        auSyn('keys', m, t + 0.35 + k * 0.26, k === 3 ? 1.2 : 0.3, 0.45, { out: AU.cx })
      );
    } else if (ev === 'white') {
      cinN(t, 0.9, 'highpass', 4000, 8000, 0.04, { a: 0.4 });
      cinEndAll(t, 0.4);
    } else if (ev === 'skip') {
      cinWhoosh(t, 0.35, 0.12, { f0: 500, fp: 3000, f1: 1000 });
      cinEndAll(t, 0.2);
    } else if (ev === 'end') cinEndAll(t, 0.3);
  },
  // ---- the Forbidden Codex, after the end credits (quiet: the cousins are asleep) ----
  codex(ev, d) {
    const pent = (b, i) => b + [0, 2, 4, 7, 9][((i % 5) + 5) % 5] + 12 * Math.floor(i / 5); // (a pentatonic step above b)
    if (!cinOn()) return;
    const t = AC.currentTime + 0.005,
      o = { out: AU.cx };
    d = d || {};
    if (ev === 'start') {
      cinTrim(t, 0.55);
      auSyn('pad', 50, t, 4.5, 0.12, Object.assign({ att: 1.5, rel: 2 }, o)); // (a night: a soft low pad, crickets-like ticks)
      auSyn('pad', 57, t + 0.4, 4, 0.08, Object.assign({ att: 1.5, rel: 2 }, o));
      cinN(t, 5, 'bandpass', 4200, 5200, 0.012, { a: 1.5, q: 9, hold: 3 });
    } else if (ev === 'shh') {
      cinN(t, 0.9, 'highpass', 3200, 2400, 0.07, { a: 0.18 }); // « chhhh »
    } else if (ev === 'step') {
      // a tiptoe on the old planks: a soft knock, sometimes a tiny squeak
      cinT(t, 140 + Math.random() * 30, 80, 0.09, 0.09, { w: 'triangle' });
      cinN(t, 0.05, 'bandpass', 900, 600, 0.03, { q: 2 });
      if (d.i === 3) cinG(t + 0.02, 820, 760, 0.18, 0.02, { a: 0.03 });
    } else if (ev === 'creak') {
      // the wardrobe creaks (« l'armoire grince »): a slow rubbed tone gliding down, with grain
      cinG(t, 260, 170, 0.75, 0.05, { a: 0.08, w: 'sawtooth' });
      cinG(t + 0.05, 395, 300, 0.6, 0.025, { a: 0.1, w: 'square' });
      cinN(t, 0.8, 'bandpass', 420, 220, 0.08, { a: 0.1, q: 5 });
      auSyn('str', 40, t, 0.9, 0.08, o);
    } else if (ev === 'stir') {
      cinN(t, 0.6, 'lowpass', 700, 300, 0.05, { a: 0.15 }); // (the blanket rustles)
      cinG(t + 0.25, 330, 290, 0.45, 0.03, { a: 0.12, w: 'triangle' }); // « mmh… »
      cinHeart(t + 0.1, 0.5);
    } else if (ev === 'phew') {
      cinN(t, 0.7, 'bandpass', 900, 500, 0.04, { a: 0.2 });
    } else if (ev === 'door') {
      cinN(t, 1.1, 'bandpass', 300, 180, 0.04, { a: 0.3, q: 3 });
    } else if (ev === 'glow') {
      cinLoop(
        'cxhum',
        t,
        [
          { k: 'sine', f: 110, v: 0.05, trem: [0.7, 0.4] },
          { k: 'triangle', f: 165, v: 0.025, det: 6 },
          { k: 'noise', v: 0.012, bp: 1200, q: 3 },
        ],
        { a: 1.2, v: 1, max: 30 }
      );
      auChoir([62, 69], t + 0.6, 2.2, 0.07, Object.assign({ vow: 'o', att: 1, rel: 1 }, o));
    } else if (ev === 'take') {
      cinN(t, 0.3, 'bandpass', 1400, 700, 0.05, { a: 0.05 });
    } else if (ev === 'chains') {
      // the chains rattle: little metal clinks
      for (let i = 0; i < 7; i++)
        cinN(
          t + i * 0.05 + Math.random() * 0.03,
          0.04,
          'bandpass',
          3000 + Math.random() * 3000,
          0,
          0.05,
          { q: 9, pan: Math.random() - 0.5 }
        );
    } else if (ev === 'qte') {
      cinB(74, t, 1.2, 0.08);
      cinBump('cxhum', t, 1.6, 2);
    } else if (ev === 'tap') {
      // each tap: a clink of chain and a bell that climbs with the seal (rising pitch)
      const k = d.k || 0;
      cinN(t, 0.035, 'bandpass', 3500 + Math.random() * 2000, 0, d.hold ? 0.02 : 0.05, {
        q: 8,
        pan: Math.random() - 0.5,
      });
      cinB(pent(62, Math.floor(k * 12)), t, 0.35, d.hold ? 0.03 : 0.06);
    } else if (ev === 'rune') {
      const i = d.i || 0;
      cinB(pent(74, i * 2), t, 1.4, 0.14);
      cinB(pent(74, i * 2 + 2), t + 0.08, 1.2, 0.08);
      cinG(t, 600 + i * 200, 1400 + i * 300, 0.25, 0.03, { a: 0.01 });
    } else if (ev === 'chain') {
      cinGlass(t, 0.35, 6, { k: 0.5, ring: 0.5, spread: 0.2 });
      for (let i = 0; i < 6; i++)
        cinN(t + 0.08 + i * 0.06, 0.05, 'bandpass', 2000 + Math.random() * 2500, 0, 0.04, { q: 8 });
    } else if (ev === 'seal') {
      // the seal breaks: a bright snap, a soft boom (not too loud: the cousins!), a rush of air
      cinEnd('cxhum', t, 0.3);
      cinGlass(t, 0.6, 10, { k: 0.7 });
      cinSub(t, 90, 40, 0.9, 0.22);
      cinRev(t - 0.02, 0.02, 0.01);
      cinN(t, 1.4, 'bandpass', 600, 4000, 0.08, { a: 0.02 });
    } else if (ev === 'open') {
      cinN(t, 0.4, 'lowpass', 900, 300, 0.07, { a: 0.03 }); // (the heavy cover)
      cinT(t + 0.35, 110, 70, 0.2, 0.08, { w: 'triangle' });
    } else if (ev === 'flutter') {
      cinN(t, 0.14, 'highpass', 2400, 5200, 0.05, { a: 0.02, pan: d.i % 2 ? 0.3 : -0.3 }); // (pages: paper whooshes)
    } else if (ev === 'circle') {
      auChoir([62, 66, 69, 74], t, 2.8, 0.16, Object.assign({ vow: 'a', att: 0.4, rel: 1.6 }, o)); // the choir sting
      [74, 78, 81, 86].forEach((m, i) => cinB(m, t + 0.1 + i * 0.1, 1.6, 0.07));
    } else if (ev === 'title') {
      auSyn('bell', 86, t, 2, 0.08, o);
    } else if (ev === 'pouic') {
      cinG(t, 900, 1500, 0.12, 0.05, { a: 0.005, w: 'triangle' });
      cinG(t + 0.1, 1300, 800, 0.14, 0.04, { a: 0.005, w: 'triangle' });
    } else if (ev === 'bonk') {
      cinT(t, 420, 160, 0.16, 0.22, { w: 'triangle' }); // (a cartoon « bonk » on wood)
      cinN(t, 0.06, 'bandpass', 1200, 600, 0.12, { q: 3 });
      [88, 91, 95].forEach((m, i) => cinB(m, t + 0.12 + i * 0.09, 0.4, 0.04)); // (the little stars)
    } else if (ev === 'doro') {
      cinG(t, 1100, 1350, 0.09, 0.03, { a: 0.005, w: 'triangle' });
      cinG(t + 0.35, 1150, 1400, 0.09, 0.025, { a: 0.005, w: 'triangle' });
    } else if (ev === 'go') {
      cinB(81, t, 0.8, 0.06);
    } else if (ev === 'retry') {
      cinB(69, t, 0.6, 0.05);
    } else if (ev === 'skip') {
      cinWhoosh(t, 0.3, 0.08, { f0: 500, fp: 2500, f1: 900 });
      cinEndAll(t, 0.2);
    } else if (ev === 'end') cinEndAll(t, 0.4);
  },
};
let offer3d, jqWake3d, blast3d, qteFail3d; // (codex3d: at the end of this section)
(function () {
  'use strict';
  const shrine2D = () => mapShrineClick2D(); // (the 2D way, kept for the fallback)
  const OFFER = { on: false };
  // the colours of our sleeves and hands: the current robe (bonus robes and the cousins' pyjamas included)
  function offerColors() {
    const w = WZ[0],
      k = typeof wSkin === 'function' ? wSkin(w) : null,
      robe = robeCol(w);
    return { robe, cuff: k ? SKINS[k].cuff : '#f6c453', hand: '#ffd9b8', stars: !k };
  }
  // its sounds (the game's synth); the book's sounds are the opening's
  function offerSfx(ev, d) {
    // (the cinematics' sounds: CINSFX, at the top of this section)
    CINSFX.offer(ev, d);
  }
  // the game's own wand drawing (paintWand), for the hand
  function drawWand(g, tt) {
    const w = WZ[0];
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    paintWand(g, w.wand || 'bois', col, tt, false);
  }
  const drawWiz = (g, ...a) => {
    const o = ctx;
    ctx = g;
    try {
      bgWiz(g, ...a);
    } finally {
      ctx = o;
    }
  };
  // the scene's options
  OFFER.build = n => {
    let wcol = '#ffd76e';
    try {
      wcol = spellCol(compW(WZ[0]));
    } catch (e) {}
    return {
      n,
      low: qLvl === 'eco' || qLvl === 'rapide',
      mute: !!OPT.mute,
      drawWiz,
      drawWand,
      wandCol: wcol,
      reduce: (() => {
        try {
          return typeof reduceMo !== 'undefined'
            ? reduceMo.matches
            : matchMedia('(prefers-reduced-motion: reduce)').matches;
        } catch (e) {
          return false;
        }
      })(),
      colors: offerColors(),
      event: offerSfx,
    };
  };
  function mapRestart() {
    MAP.stop = false;
    if (!MAP.raf) {
      MAP.last = performance.now();
      MAP.raf = requestAnimationFrame(mapLoop);
    }
  }
  // true when the 3D offering takes the click (mapShrineClick, menu.js); false: the 2D way
  offer3d = function () {
    const have = shrineStars(),
      max = SHRINE_MAX();
    // (the full 3D offering plays once; afterwards, and on every retry of the Seraph, the 2D climb as before)
    if (have < max || MAP.ascend || store.get('sw_offer3d', 0)) return false;
    if (OFFER.on) return true;
    OFFER.on = true;
    MAP.keys = {};
    MAP.wiz.way = [];
    MAP.wiz.tx = null;
    mapSfx('magic');
    const E0 = MAPEGG.star; // (at once, a little burst of light on the star: the click was heard)
    E0.anim = 1.2;
    for (let i = 0; i < 16; i++)
      MAP.parts.push({
        x: E0.x + rnd(-16, 16),
        y: E0.y - 62 + rnd(-16, 16),
        vx: rnd(-70, 70),
        vy: rnd(-110, -20),
        l: 0.9,
        c: '#ffd76e',
        s: 3,
        g: 0,
        glow: 1,
      });
    // a slow or missing js/intro.js: after 4 s, the 2D way (a late load is ignored)
    let settled = false;
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      OFFER.on = false;
      shrine2D();
    }, 4000);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene) {
        OFFER.on = false;
        return shrine2D();
      }
      ensureAudio();
      if (AC && AC.state !== 'running') AC.resume();
      cinMusStart('offer'); // (the map's music goes on under it, low and muffled)
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      MAP.stop = true; // (the map rests under the 3D: one canvas to draw, not two)
      window.SWIntro.scene('offer', OFFER.build(have)).then(how => {
        OFFER.on = false;
        INTRO.on = false;
        cinMusEnd();
        if (typeof musicTick === 'function') musicTick();
        mapRestart();
        if (how === 'nogl' || how === 'busy') return shrine2D();
        store.set('sw_offer3d', 1);
        // the 2D climb, already under way: the steps are up, Titi is at the foot of the stairs
        const E = MAPEGG.star;
        MAP.keys = {};
        MAP.wiz.way = [];
        MAP.wiz.tx = null;
        MAP.view = 'near';
        MAP.wiz.x = E.x - 30;
        MAP.wiz.y = E.y + 6;
        MAP.ascend = { t: how === 'skip' ? 1.4 : 3.3, sx: MAP.wiz.x, sy: MAP.wiz.y };
        if (how === 'skip')
          mapSay([E.x, E.y - 80], 'L’étoile est pleine… un chemin s’ouvre vers les Cieux !');
      });
    });
    return true;
  };
})();
(function () {
  'use strict';
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };
  const KO3 = { n: 0 }; // (how many times this session: from the 2nd one, the short version)
  // our sleeves and wand, in the robe and wand of the moment (as scene 'offer' does)
  function koColors() {
    try {
      const w = WZ[0],
        k = typeof wSkin === 'function' ? wSkin(w) : null;
      return { robe: robeCol(w), cuff: k ? SKINS[k].cuff : '#f6c453', hand: '#ffd9b8', stars: !k };
    } catch (e) {
      return null;
    }
  }
  function drawWand(g, tt) {
    const w = WZ[0];
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    paintWand(g, w.wand || 'bois', col, tt, false);
  }

  // the angel, drawn by the game into the scene's canvas: centred on its eye, wings spread, glory left out (the scene
  // has its own); hardSkin gives the devoured colours (SER_FUSE) once fused
  function seraphPainter(e) {
    const B0 = e.boss || {},
      B = Object.assign({}, B0, {
        intro: 0,
        trans: 0,
        dying: 0,
        sw4: null,
        sing: 0,
        ph: Math.max(2, B0.ph || 1),
      }),
      e2 = Object.assign({}, e, { boss: B, noGlory: true, flash: 0, freeze: 0, stun: 0 });
    return (g, t, w, h) => {
      const o = ctx;
      ctx = g;
      try {
        e2.t = (e.t || 0) + t;
        e2.x = WZ[0] ? WZ[0].x : e.x;
        const k = w / 1880;
        g.translate(w / 2, h * 0.47);
        g.scale(k, k);
        g.save();
        g.translate(0, e.h / 2); // (the drawing puts its eye at -h/2, before its own scale)
        const HS = typeof hardSkin === 'function' ? hardSkin(e2) : null,
          TL = HS && HS.f && typeof tintBegin === 'function' ? tintBegin(e2, HS.f) : null;
        try {
          DRAW2.seraph(e2, 1, false);
        } finally {
          if (TL) tintEnd(TL);
        }
        g.restore();
        // once devoured: the dark tentacles hanging below it (and its wounds and maw), as the game draws them
        // (seraphFusedFx, in world coordinates around serCore; its sway follows G.time, frozen while the game is paused)
        if (B.fused && typeof seraphFusedFx === 'function') {
          const gt = G.time,
            c = serCore(e2);
          G.time = gt + t;
          g.save();
          try {
            g.translate(-c.x, -c.y);
            seraphFusedFx(e2);
          } finally {
            g.restore();
            G.time = gt;
          }
        }
        // the tentacles fade into the clouds at the bottom of the card
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'destination-out';
        const fb = g.createLinearGradient(0, h * 0.8, 0, h);
        fb.addColorStop(0, 'rgba(0,0,0,0)');
        fb.addColorStop(1, 'rgba(0,0,0,1)');
        g.fillStyle = fb;
        g.fillRect(0, h * 0.8, w, h * 0.2);
        g.globalCompositeOperation = 'source-over';
      } finally {
        ctx = o;
      }
    };
  }

  // the scene's sounds: the 2D wake's own (crack + boom, roar, whoosh), and a few more with the game's synths
  function koSfx(ev) {
    // (the cinematics' sounds: CINSFX, at the top of this section)
    CINSFX.ko(ev);
  }

  // the 2D way: let the game play its own 'black' and 'wake'
  const back2d = Q => {
    Q.ko3 = 2;
  };
  function play3d(Q) {
    let settled = false;
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      back2d(Q);
    }, 2500);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) return back2d(Q);
      let wcol = '#ffd76e';
      try {
        wcol = spellCol(compW(WZ[0]));
      } catch (er) {}
      const wasPaused = G.paused;
      let done = false;
      // under the white: straight to 'getup', as the end of the 2D 'wake' does
      const toGetup = () => {
        if (done) return;
        done = true;
        G.paused = wasPaused;
        cinMusEnd();
        if (G.sq === Q) {
          Q.ko3 = 3;
          Q.st = 'getup';
          Q.st_t = 0;
          Q.scene = 0;
          G.flash = 0.5;
        }
      };
      G.paused = true;
      cinMusStart('ko'); // (the fight's music goes on, muffled, under the wake)
      let p;
      try {
        p = window.SWIntro.scene('ko', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          palette: 'gold',
          short: ++KO3.n > 1,
          colors: koColors(),
          drawWand,
          drawSeraph: Q.e ? seraphPainter(Q.e) : null,
          wandCol: wcol,
          event: koSfx,
          onWhite: toGetup,
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        if (how === 'nogl') {
          G.paused = wasPaused;
          done = true;
          cinMusEnd();
          return back2d(Q);
        }
        toGetup();
      }).catch(() => toGetup());
    });
  }

  // upJQ (render.js) asks at each frame of the final judgement's 'black': true = the 3D has it (the game waits on its
  // black until the 3D takes over or gives back to the 2D); false = the game's own 'black' and 'wake'
  jqWake3d = function (Q) {
    if (Q.ko3 === 2) return false;
    if (!Q.ko3) {
      Q.ko3 = 1;
      play3d(Q);
    }
    if (Q.ko3 === 1) {
      Q.st_t = 0; // (frozen on the black until the 3D takes over, or gives back to the 2D)
      return true;
    }
    return false;
  };
})();
(function () {
  'use strict';
  const BL = { on: false };
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };

  // ---- the game's drawings, painted into the scene's canvases ----
  // Titi without his arm (the arm is two cards of its own): the region x -180..180, y GROUND-250..GROUND+20 round him.
  // For the close-ups his hat sits 7 px higher, so that his eye shows, and his face takes the effort of the spell
  // (m.effort 0..1: a frown, a squint, red cheeks; m.shout 0..1: his mouth open under the moustache).
  let off = null;
  const HAT_UP = 7,
    CUT = -91.2; // (the brim's lower edge, in the wizard's own frame)
  function face(g, m) {
    const ef = Math.max(0, Math.min(1, m.effort || 0)),
      sh = Math.max(0, Math.min(1, m.shout || 0)),
      INK = 'rgba(20,10,30,.85)';
    g.fillStyle = '#ffd9b8';
    g.beginPath();
    g.arc(2, -88, 15, 0, TAU);
    g.fill();
    if (ef > 0) {
      g.fillStyle = `rgba(255,110,100,${(0.3 * ef).toFixed(3)})`;
      g.beginPath();
      g.ellipse(7, -86.5, 6, 3.6, 0, 0, TAU);
      g.fill();
    }
    // the beard (drawWizard0's own shape)
    g.fillStyle = '#f4f2ff';
    g.beginPath();
    g.moveTo(-12, -86);
    g.quadraticCurveTo(-8, -50, 6, -44);
    g.quadraticCurveTo(12, -60, 16, -86);
    g.quadraticCurveTo(2, -78, -12, -86);
    g.fill();
    if (sh > 0.04) {
      // a shout: a dark open mouth in the beard, under a moustache
      g.fillStyle = '#5a1630';
      g.beginPath();
      g.ellipse(10.2, -77.5, 2.2 + 1.6 * sh, 1.2 + 2.6 * sh, 0.15, 0, TAU);
      g.fill();
      g.fillStyle = '#e0607a';
      g.beginPath();
      g.ellipse(10.4, -76.2 + 1.2 * sh, 1.3 + 0.9 * sh, 0.6 + 0.9 * sh, 0.15, 0, TAU);
      g.fill();
      g.fillStyle = '#f4f2ff';
      g.beginPath();
      g.moveTo(2, -82.5);
      g.quadraticCurveTo(9, -78.5 - 0.5 * sh, 16, -81.5);
      g.quadraticCurveTo(10, -84, 2, -82.5);
      g.fill();
    }
    // the eye: a dot, squeezed shut (a ">") by the effort
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (ef < 0.55) {
      g.fillStyle = '#222';
      g.beginPath();
      g.ellipse(8, -92, 2.1, 2.1 * (1 - ef * 0.8), 0, 0, TAU);
      g.fill();
    } else {
      g.strokeStyle = '#222';
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(5.4, -94.4);
      g.lineTo(9.8, -92);
      g.lineTo(5.4, -89.6);
      g.stroke();
    }
    // a bushy white eyebrow, frowning toward the nose
    const by = -95.6,
      dip = 2.6 * ef;
    g.fillStyle = '#f4f2ff';
    g.strokeStyle = 'rgba(60,40,80,.35)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(1.5, by - 0.2);
    g.quadraticCurveTo(7, by - 1.6 + dip * 0.2, 13.2, by + dip - 0.2);
    g.lineTo(12.8, by + dip + 1.1);
    g.quadraticCurveTo(7, by + 0.4 + dip * 0.5, 2, by + 1.2);
    g.closePath();
    g.fill();
    g.stroke();
    // the nose (and its cheek, as in the game)
    g.fillStyle = '#f0a58a';
    g.beginPath();
    g.arc(14, -87, 3.4, 0, TAU);
    g.fill();
    if (ef > 0.5) {
      // two little lines of effort at the temple
      g.strokeStyle = `rgba(90,40,60,${((ef - 0.5) * 1.4).toFixed(3)})`;
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(-3, -95);
      g.lineTo(-6, -98);
      g.moveTo(-4, -92);
      g.lineTo(-8, -93);
      g.stroke();
    }
  }
  function drawBody(g, t, cw, ch, m) {
    m = m || {};
    if (!off || off.width !== cw || off.height !== ch) {
      off = document.createElement('canvas');
      off.width = cw;
      off.height = ch;
    }
    const o2 = off.getContext('2d');
    o2.setTransform(1, 0, 0, 1, 0, 0);
    o2.clearRect(0, 0, cw, ch);
    const w = WZ[0],
      o = ctx,
      sv = {
        x: w.x,
        side: w.side,
        aim: w.aim,
        name: w.name,
        heat: w.heat,
        broke: w.broke,
        shield: w.shield,
        hurt: w.hurt,
        recoil: w.recoil,
        surp: w.surp,
      },
      gt = G.time,
      ga = G.aim,
      inv = G.invT;
    const k = cw / 360;
    ctx = o2;
    try {
      Object.assign(w, {
        x: 180,
        side: 1,
        aim: 0,
        name: '',
        heat: 0,
        broke: 0,
        shield: 0,
        hurt: 0,
        recoil: 0,
        surp: 0,
      });
      G.invT = 0;
      G.time = gt + t;
      G.aim = { x: 900, y: GROUND - 72 }; // (the arm straight out to the right, where it is erased below)
      o2.scale(k, k);
      o2.translate(0, -(GROUND - 250));
      drawWizard(w, GROUND, null);
      o2.clearRect(180 + 19, GROUND - 85, 200, 24);
    } finally {
      Object.assign(w, sv);
      G.time = gt;
      G.aim = ga;
      G.invT = inv;
      ctx = o;
    }
    if (m.plain) {
      g.drawImage(off, 0, 0);
      return;
    }
    // the body below the brim as it is; his face, redrawn; the hat above, lifted
    const cut = k * (250 + CUT),
      up = k * HAT_UP;
    g.save();
    g.beginPath();
    g.rect(0, cut, cw, ch - cut);
    g.clip();
    g.drawImage(off, 0, 0);
    g.restore();
    g.save();
    g.scale(k, k);
    g.translate(180, 250);
    face(g, m);
    g.restore();
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, cut - up);
    g.clip();
    g.drawImage(off, 0, -up);
    g.restore();
  }
  const INKC = 'rgba(20,10,30,.85)';
  // his sleeve: a bell sleeve from the shoulder (0,0) to the wrist (25,0), in a 44 x 32 region (the shoulder at 10,16)
  function drawSleeve(g, t, cw, ch) {
    const w = WZ[0],
      skn = wSkin(w),
      robe = robeCol(w),
      k = cw / 44;
    g.scale(k, k);
    g.translate(10, 16);
    const path = () => {
      g.beginPath();
      g.moveTo(-3, -6.5);
      g.quadraticCurveTo(10, -7.5, 22, -11);
      g.quadraticCurveTo(27.5, 0, 22, 11);
      g.quadraticCurveTo(10, 8, -3, 6.5);
      g.arc(-3, 0, 6.5, Math.PI / 2, Math.PI * 1.5);
      g.closePath();
    };
    const gr = g.createLinearGradient(0, -11, 0, 11);
    gr.addColorStop(0, shade(robe, 0.18));
    gr.addColorStop(0.55, robe);
    gr.addColorStop(1, shade(robe, -0.35));
    path();
    g.fillStyle = gr;
    g.fill();
    g.save();
    path();
    g.clip();
    g.fillStyle = skn ? SKINS[skn].cuff : '#f6c453';
    g.beginPath();
    g.moveTo(17.5, -12);
    g.quadraticCurveTo(22.5, 0, 17.5, 12);
    g.lineTo(30, 12);
    g.lineTo(30, -12);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(20,10,30,.28)';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(4, 2.5);
    g.quadraticCurveTo(10, 4, 15, 3);
    g.moveTo(6, -3);
    g.quadraticCurveTo(11, -3.5, 14, -5);
    g.stroke();
    if (!skn) {
      g.fillStyle = '#ffe28a';
      g.save();
      g.translate(8, -0.5);
      starPath(g, 3.2, 1.4, 5);
      g.fill();
      g.restore();
    }
    g.restore();
    // the opening of the sleeve (dark inside) and the ink line
    g.fillStyle = shade(robe, -0.6);
    g.beginPath();
    g.ellipse(23.6, 0, 2.2, 8.6, 0, 0, TAU);
    g.fill();
    path();
    g.lineWidth = 2.3;
    g.strokeStyle = INKC;
    g.lineJoin = 'round';
    g.stroke();
  }
  // his hand round the wand: the wrist at (0,0), in a 60 x 32 region (the wrist at 8,16); the tip ~39 px from the wrist
  function drawHand(g, t, cw, ch) {
    const w = WZ[0],
      k = cw / 60;
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    g.scale(k, k);
    g.translate(8, 16);
    g.save();
    g.translate(1, 0);
    paintWand(g, w.wand || 'bois', col, G.time + t, false);
    g.restore();
    g.lineJoin = 'round';
    g.lineWidth = 1.5;
    g.strokeStyle = INKC;
    g.fillStyle = '#ffd9b8';
    g.beginPath();
    g.arc(4.5, 0, 6.3, 0, TAU);
    g.fill();
    g.stroke();
    // the fingers curled over the wand, and the thumb on top
    g.fillStyle = '#ffd9b8';
    for (const [x, y] of [
      [8.6, -2.6],
      [9.2, 0.6],
      [8.4, 3.6],
    ]) {
      g.beginPath();
      g.ellipse(x, y, 2.6, 1.9, 0, 0, TAU);
      g.fill();
      g.stroke();
    }
    g.beginPath();
    g.ellipse(6.5, -4.6, 3.8, 1.9, -0.25, 0, TAU);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(240,165,138,.6)';
    g.beginPath();
    g.arc(3, 1.5, 2.2, 0, TAU);
    g.fill();
  }
  // the angel as the clash shows it (drawClash: x 1180, eye at y 520, scale 1.05), without its glory (the scene has its
  // own); part 'body' = drawEnemy, part 'fx' = seraphFusedFx (its tentacles, wounds and maw: a card of their own, so that
  // the scene can blacken the angel and keep them as drawAsh does)
  function seraphPainter(e) {
    return (g, t, cw, ch, part) => {
      const o = ctx,
        gt = G.time,
        sv = { x: e.x, y: e.y, sS: e.sS, noGlory: e.noGlory, flash: e.flash };
      ctx = g;
      try {
        G.time = gt + t;
        const k = cw / 1400;
        g.scale(k, k);
        g.translate(-(1180 - 700), -(520 - 580));
        e.x = 1180;
        e.y = 520 + e.h / 2;
        e.sS = 1.05;
        e.noGlory = true;
        e.flash = 0;
        if (part === 'ash') {
          // (drawAsh: the fused colours without the aura; the scene blackens it and burns it away)
          const Tn = tintBegin(e, SER_FUSE.f);
          try {
            drawEnemy0(e);
          } finally {
            tintEnd(Tn);
          }
        } else if (part !== 'fx') drawEnemy(e);
        if (part === 'fx' && typeof seraphFusedFx === 'function') seraphFusedFx(e);
      } finally {
        Object.assign(e, sv);
        G.time = gt;
        ctx = o;
      }
    };
  }

  // ---- the scene's sounds, with the game's own synths ----
  function blSfx(ev, i) {
    // (the cinematics' sounds: CINSFX, at the top of this section)
    CINSFX.blast(ev, i);
  }

  function play(Q) {
    const e = Q.e;
    BL.on = true;
    const wasPaused = G.paused;
    G.paused = true; // (the 'win' step waits at its very first frame)
    let resumed = false,
      settled = false;
    // where: 'win' = the game's 'win' step from its start (our beam grows and swallows the angel, then 'ash');
    //        'space' = the scene has shown the angel burning away in our beam: straight on to the view from space
    //        (which opens on white, like the end of 'ash'); null = nothing happened (no 3D): the game goes on untouched
    const resume = where => {
      if (resumed) return;
      resumed = true;
      G.paused = wasPaused;
      INTRO.on = false;
      cinMusEnd();
      if (where === 'space' && G.sq === Q) {
        e.hp = 0;
        G.sq = { k: 'fin', t: 0, e, ev: {}, st: 'space', st_t: 0, scene: 1, p: 1 };
        G.flash = 0;
        G.shake = 0;
        // (a tap or Space right after the overlay must not skip the view from space: input is ignored for 1 s)
        const eat = ev => {
          ev.stopPropagation();
          if (ev.cancelable) ev.preventDefault();
        };
        const kinds = ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'];
        kinds.forEach(k => addEventListener(k, eat, { capture: true, passive: false }));
        setTimeout(() => {
          kinds.forEach(k => removeEventListener(k, eat, { capture: true }));
          if (G.sq && G.sq.k === 'fin') G.sq.skip = 0;
        }, 1000);
      } else if (where) {
        G.flash = 0.4; // (a short flash: the 2D frame must not look washed out)
        G.shake = Math.max(G.shake || 0, 30);
      }
      if (typeof musicTick === 'function') musicTick();
    };
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      BL.on = false;
      resume(null);
    }, 3000);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) {
        BL.on = false;
        return resume(null);
      }
      const seen = !!store.get('sw_blast3d', 0);
      let wcol = '#ffd76e';
      try {
        wcol = spellCol(compW(WZ[0]));
      } catch (er) {}
      cinMusStart('blast'); // (the Judgement's music goes on under the final blow, no stop, no restart)
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      let p;
      try {
        p = window.SWIntro.scene('blast', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          short: seen,
          drawBody,
          drawSleeve,
          drawHand,
          drawSeraph: seraphPainter(e),
          wandCol: wcol,
          event: blSfx,
          onWhite: where => {
            store.set('sw_blast3d', 1);
            resume(where === 'space' ? 'space' : 'win');
          },
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        BL.on = false;
        resume(how === 'nogl' ? null : 'win');
      }).catch(() => {
        BL.on = false;
        resume(null);
      });
    });
  }

  // upJQ (render.js): the clash was just won
  blast3d = function (Q) {
    if (!BL.on && G.sub === 'adv') play(Q);
  };
})();
(function () {
  'use strict';
  const QF = { on: false, n: 0 }; // (n: clashes lost this session: from the 2nd one, the short version)
  const reduced = () => {
    try {
      return typeof reduceMo !== 'undefined'
        ? reduceMo.matches
        : matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  };

  // ---- the game's drawings, painted into the scene's canvases ----
  const SKY_INK = '#22134a',
    BONE = '#f6f0ff';
  // the wizard alone, without his arm: the region x -180..180, y GROUND-250..GROUND+20 round him (as scene3d_blast.js)
  function wizardInto(g, t, cw) {
    const w = WZ[0],
      sv = {
        x: w.x,
        side: w.side,
        aim: w.aim,
        name: w.name,
        heat: w.heat,
        broke: w.broke,
        shield: w.shield,
        hurt: w.hurt,
        recoil: w.recoil,
        surp: w.surp,
      },
      gt = G.time,
      ga = G.aim,
      inv = G.invT,
      o = ctx;
    ctx = g;
    try {
      Object.assign(w, {
        x: 180,
        side: 1,
        aim: 0,
        name: '',
        heat: 0,
        broke: 0,
        shield: 0,
        hurt: 0,
        recoil: 0,
        surp: 0,
      });
      G.invT = 0;
      G.time = gt + t;
      G.aim = { x: 900, y: GROUND - 72 };
      const k = cw / 360;
      g.scale(k, k);
      g.translate(0, -(GROUND - 250));
      drawWizard(w, GROUND, null);
      g.clearRect(180 + 19, GROUND - 85, 200, 24);
    } finally {
      Object.assign(w, sv);
      G.time = gt;
      G.aim = ga;
      G.invT = inv;
      ctx = o;
    }
  }
  // a bone: a rounded stick with a knob at each end
  function bone(g, x0, y0, x1, y1, r) {
    g.lineCap = 'round';
    g.lineWidth = r * 1.2;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    const a = Math.atan2(y1 - y0, x1 - x0),
      nx = -Math.sin(a) * r * 0.55,
      ny = Math.cos(a) * r * 0.55;
    for (const [x, y] of [
      [x0, y0],
      [x1, y1],
    ]) {
      g.beginPath();
      g.arc(x + nx, y + ny, r * 0.85, 0, TAU);
      g.arc(x - nx, y - ny, r * 0.85, 0, TAU);
      g.fill();
    }
  }
  // the cartoon X-ray: his shape gone dark blue in the light, bones glowing white, the hat still on, the beard's outline
  function drawSkeleton(g, t, cw, ch) {
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const s = c.getContext('2d');
    wizardInto(s, t, cw);
    const k = cw / 360,
      Y = 250; // (the wizard's feet at (180, 250) of the region)
    // the hat (above the brim's lower edge) keeps its colours: only the rest goes dark
    const hatCut = Y - 95;
    g.save();
    g.drawImage(c, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    const gr = g.createLinearGradient(0, (Y - 170) * k, 0, Y * k);
    gr.addColorStop(0, '#3a2a7a');
    gr.addColorStop(1, SKY_INK);
    g.fillStyle = gr;
    g.fillRect(0, hatCut * k, cw, ch);
    g.restore();
    g.save();
    g.scale(k, k);
    g.translate(180, Y);
    // a pale rim (the light shining through)
    g.globalCompositeOperation = 'source-atop';
    g.strokeStyle = 'rgba(190,160,255,.55)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-36, 0);
    g.quadraticCurveTo(-24, -40, -16, -74);
    g.lineTo(16, -74);
    g.quadraticCurveTo(24, -40, 36, 0);
    g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.shadowColor = 'rgba(220,200,255,.9)';
    g.shadowBlur = 6;
    g.fillStyle = BONE;
    g.strokeStyle = BONE;
    // legs and feet peeking under the robe
    bone(g, -8, -22, -10, -3, 4);
    bone(g, 8, -22, 10, -3, 4);
    g.beginPath();
    g.ellipse(-6, -1, 8, 3, 0, 0, TAU);
    g.ellipse(14, -1, 8, 3, 0, 0, TAU);
    g.fill();
    // the pelvis
    g.beginPath();
    g.ellipse(-6, -24, 9, 6, -0.3, 0, TAU);
    g.ellipse(8, -24, 9, 6, 0.3, 0, TAU);
    g.fill();
    // the spine: little round vertebrae
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.ellipse(-2 + Math.sin(i * 0.6) * 1.2, -30 - i * 6.2, 3.6, 2.6, 0, 0, TAU);
      g.fill();
    }
    // the ribs: from the spine at his back, curving forward and down to the breastbone (he faces right)
    g.lineCap = 'round';
    g.lineWidth = 3.4;
    for (let i = 0; i < 4; i++) {
      const y = -68 + i * 8.5;
      g.beginPath();
      g.moveTo(-3, y);
      g.quadraticCurveTo(10 - i, y + 9, 16 - i * 1.5, y + 4);
      g.stroke();
    }
    bone(g, 16, -64, 13, -40, 2.2);
    // the collarbone and the other shoulder
    bone(g, -10, -66, 12, -66, 3); // (the shoulder below the jaw: the arm card pivots there in the X-ray)
    // the skull: big and round, an eye socket with a shine, a little nose hole, a grin full of teeth
    g.shadowBlur = 8;
    g.beginPath();
    g.arc(3, -90, 15.5, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(9, -78.5, 7.5, 5, 0.2, 0, TAU);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = SKY_INK;
    g.beginPath();
    g.ellipse(8, -91, 5.2, 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(9.5, -93, 1.6, 0, TAU);
    g.fill();
    g.fillStyle = SKY_INK;
    g.beginPath();
    g.moveTo(15, -85);
    g.lineTo(17.5, -81);
    g.lineTo(13.5, -81.5);
    g.closePath();
    g.fill();
    g.strokeStyle = SKY_INK;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(3.5, -79);
    g.quadraticCurveTo(10, -75.5, 16, -80);
    g.stroke();
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(5.5 + i * 3, -80 + (i === 3 ? -0.6 : 0));
      g.lineTo(6 + i * 3, -76.5);
      g.stroke();
    }
    // the beard: only its dashed outline is left
    g.setLineDash([4, 3]);
    g.strokeStyle = 'rgba(240,232,255,.85)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-12, -86);
    g.quadraticCurveTo(-8, -50, 6, -44);
    g.quadraticCurveTo(12, -60, 16, -86);
    g.stroke();
    g.setLineDash([]);
    g.restore();
    // the hat stays on, on top of the skull
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, hatCut * k);
    g.clip();
    g.drawImage(c, 0, 0);
    g.restore();
  }
  function drawBody(g, t, cw, ch, skel) {
    if (skel) return drawSkeleton(g, t, cw, ch);
    wizardInto(g, t, cw);
  }
  // his arm and wand, exactly as drawWizard0 draws them, pointing right from the shoulder at (12, 34); X-ray: arm bones
  function drawArm(g, t, cw, ch, skel) {
    const w = WZ[0],
      skn = wSkin(w),
      robe = robeCol(w);
    let col = '#ffd76e';
    try {
      col = spellCol(compW(w));
    } catch (e) {}
    const k = cw / 112;
    g.scale(k, k);
    g.translate(12, 34);
    g.lineCap = 'round';
    if (skel) {
      g.strokeStyle = SKY_INK;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(26, 0);
      g.stroke();
      g.shadowColor = 'rgba(220,200,255,.9)';
      g.shadowBlur = 5;
      g.fillStyle = g.strokeStyle = BONE;
      bone(g, 1, 0, 13, 0, 2.6);
      bone(g, 15, 0, 25, 0, 2.4);
      g.lineWidth = 2.2;
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(27, i * 2);
        g.lineTo(33, i * 3.2);
        g.stroke();
      }
      g.shadowBlur = 0;
    } else {
      g.strokeStyle = robe;
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(26, 0);
      g.stroke();
      if (skn) {
        g.strokeStyle = SKINS[skn].cuff;
        g.lineWidth = 13;
        g.lineCap = 'butt';
        g.beginPath();
        g.moveTo(19, 0);
        g.lineTo(24, 0);
        g.stroke();
        g.lineCap = 'round';
      }
      g.fillStyle = '#ffd9b8';
      g.beginPath();
      g.arc(30, 0, 6, 0, TAU);
      g.fill();
    }
    g.save();
    g.translate(26, 0);
    paintWand(g, w.wand || 'bois', col, G.time + t, false);
    g.restore();
  }
  // the angel as the clash shows it (drawClash: x 1180, eye at y 520, scale 1.05), without its glory (the scene has its own)
  function seraphPainter(e) {
    return (g, t, cw, ch) => {
      const o = ctx,
        gt = G.time,
        sv = { x: e.x, y: e.y, sS: e.sS, noGlory: e.noGlory, flash: e.flash };
      ctx = g;
      try {
        G.time = gt + t;
        const k = cw / 1400;
        g.scale(k, k);
        g.translate(-(1180 - 700), -(520 - 580));
        e.x = 1180;
        e.y = 520 + e.h / 2;
        e.sS = 1.05;
        e.noGlory = true;
        e.flash = 0;
        drawEnemy(e);
        if (typeof seraphFusedFx === 'function') seraphFusedFx(e);
      } finally {
        Object.assign(e, sv);
        G.time = gt;
        ctx = o;
      }
    };
  }

  // ---- the scene's sounds, with the game's own synths ----
  function qfSfx(ev, i) {
    // (the cinematics' sounds: CINSFX, at the top of this section)
    CINSFX.qtefail(ev, i);
  }

  function play(Q) {
    const e = Q.e;
    QF.on = true;
    const wasPaused = G.paused;
    G.paused = true; // (the 'lose' step waits at its very first frame, under the game's white flash)
    let resumed = false,
      settled = false;
    // back to the 2D game as it was ('lose' plays its own way): when the 3D cannot run
    const resume2D = () => {
      if (resumed) return;
      resumed = true;
      QF.on = false;
      G.paused = wasPaused;
      INTRO.on = false;
      cinMusEnd();
      if (typeof musicTick === 'function') musicTick();
    };
    // the end of the 'lose' step, done under the white, with the plain "Perdu…" at once
    const finishLose = () => {
      if (resumed) return;
      resumed = true;
      G.paused = wasPaused;
      INTRO.on = false;
      cinMusEnd();
      if (typeof musicTick === 'function') musicTick();
      if (G.sq !== Q) return;
      G.failNow = true; // (levelFail: « Perdu… » at once, not a second later)
      try {
        G.sq = null;
        G.letterbox = 0;
        G.plat = null;
        e.boss.lock = 0;
        G.hearts = 1;
        hurtWizard(true);
        G.hearts = Math.max(0, G.hearts);
      } finally {
        G.failNow = false;
      }
      G.flash = 0;
      G.shake = 0;
      WZ[0].hurt = 0;
    };
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      resume2D();
    }, 2500);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene || G.sq !== Q) return resume2D();
      cinMusStart('qtefail');
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      let p;
      try {
        p = window.SWIntro.scene('qtefail', {
          low: qLvl === 'eco' || qLvl === 'rapide',
          reduced: reduced(),
          shake: OPT.shake === false ? 0 : 1,
          short: ++QF.n > 1,
          drawBody,
          drawArm,
          drawSeraph: seraphPainter(e),
          event: qfSfx,
          onWhite: finishLose,
        });
      } catch (err) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        QF.on = false;
        if (how === 'nogl') return resume2D();
        finishLose();
      }).catch(() => {
        QF.on = false;
        finishLose();
      });
    });
  }

  // upJQ (render.js): the clash was just lost
  qteFail3d = function (Q) {
    if (!QF.on && G.sub === 'adv') play(Q);
  };
})();

// ---- the Forbidden Codex (5.0.0), after the end credits: codex3d(after, fallback) ----
// showCodexUnlock (menu.js) plays it once (cxGot), after the halo relic. The bedroom at night, the old wardrobe, the
// chained Codex, a QTE to break its seal, « Le Codex Interdit est à toi ! »; three small easter eggs (TetoPear, Leaf,
// Doro). It REPLACES the 2D Codex relic (it has its own seal and the same help text); then after(). fallback() (the 2D
// relic with its « back home » line) runs when js/intro.js is not there in 3 s, without WebGL, on a failure or a lost
// context, and when a scene is already playing. The scene is marked seen in cm_codex3d.
let codex3d;
(function () {
  'use strict';
  const CX = { on: false };
  function colors() {
    try {
      const w = WZ[0],
        k = typeof wSkin === 'function' ? wSkin(w) : null;
      return { robe: robeCol(w), cuff: k ? SKINS[k].cuff : '#f6c453', hand: '#ffd9b8', stars: !k };
    } catch (e) {
      return null;
    }
  }
  const reduced = () => {
    try {
      return reduceMo.matches;
    } catch (e) {
      return false;
    }
  };
  const build = () => ({
    low: qLvl === 'eco' || qLvl === 'rapide',
    mute: !!OPT.mute,
    reduce: reduced(),
    colors: colors(),
    event: (ev, d) => {
      try {
        CINSFX.codex(ev, d);
      } catch (e) {}
    },
  });
  codex3d = function (after, fallback) {
    if (CX.on) return fallback();
    CX.on = true;
    let settled = false;
    const fb = () => {
      CX.on = false;
      fallback();
    };
    const late = setTimeout(() => {
      if (settled) return;
      settled = true;
      fb(); // (js/intro.js not there in 3 s: the 2D relic; a late load is ignored)
    }, 3000);
    introLoad(ok => {
      if (settled) return;
      settled = true;
      clearTimeout(late);
      if (!ok || !window.SWIntro || !window.SWIntro.scene) return fb();
      try {
        ensureAudio();
        if (AC && AC.state !== 'running') AC.resume();
      } catch (e) {}
      if (typeof cinMusStart === 'function') cinMusStart('codex');
      INTRO.on = true;
      if (typeof musicTick === 'function') musicTick();
      let p;
      try {
        p = window.SWIntro.scene('codex', build());
      } catch (e) {
        p = Promise.resolve('nogl');
      }
      p.then(how => {
        INTRO.on = false;
        if (typeof cinMusEnd === 'function') cinMusEnd();
        if (typeof musicTick === 'function') musicTick();
        if (how === 'nogl' || how === 'busy') return fb();
        CX.on = false;
        try {
          store.set('sw_codex3d', 1);
          if (typeof sfx === 'function') sfx('lvl');
        } catch (e) {}
        after();
      });
    });
  };
})();
