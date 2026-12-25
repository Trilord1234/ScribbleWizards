/* Scribble Wizards — art-yetis.js
   5.0.0 art: the yeti, the fire yeti and the Great Yeti (side view, ram horns, 3/4 faces). */
/* ---------- art: yetis ---------- */
/* The yetis, redrawn for 5.0.0 (keeps the original 3/4 side-view design, only made readable).
   DRAW2.yeti (also the fire yeti, through base:'yeti') and DRAW2.yetiKing are defined here; overlays() is wrapped so
   the frozen ice block fits the drawing.
   Original design language kept: hunched shaggy snow-ape seen from the side, leaning forward, head low and forward,
   jagged fur mass with the hump behind, curled ram horns, long arm with knuckles on the ground that winds up to throw,
   ice crown / ice shards / icicle beard / rune for the king, same palettes (YPAL snow / fire / abyss).
   Fixes: head is drawn OVER the arm (face never hidden), the arm is a real tapered limb with a hand, legs are separate
   outlined shapes, one consistent dark outline (P[5]), 3/4 faces (mobs: grumpy beast D, bosses: frost warrior F), ram horns in front of the head,
   ice shards rooted in the back hump, warm glow for the fire yeti, angry phase 2 and violet nightmare. */
(function () {
  const TAU = Math.PI * 2;
  const IS = (P, k) => P === YPAL[k];

  // jagged fur outline (added to the current path, no beginPath) — same zig-zag as the previous yeti
  function zig(cx, cy, rx, ry, n, tuft, t, a0 = 0, a1 = TAU, taper = 0) {
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (a1 - a0),
        r = 1 + (i % 2 ? tuft : -tuft * 0.3) + Math.sin(a * 3 + t) * 0.02;
      const x = cx + Math.cos(a) * rx * r * (1 - taper * Math.sin(a)),
        y = cy + Math.sin(a) * ry * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  // outline behind the fill: several blobs merge into one silhouette with a single dark outline
  function blobs(list, fill, ink, w, rim) {
    ctx.beginPath();
    for (const b of list) zig(...b);
    ctx.lineJoin = 'miter';
    ctx.miterLimit = 3;
    ctx.lineWidth = w * 2;
    ctx.strokeStyle = ink;
    ctx.stroke();
    if (rim) {
      // a light rim just inside the dark outline (one rim for the merged silhouette)
      ctx.lineWidth = w * 1.1;
      ctx.strokeStyle = rim;
      ctx.stroke();
    }
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function stroke(w, c) {
    ctx.lineWidth = w;
    ctx.strokeStyle = c;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
  function claws(xs, y, len, w, ink) {
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    for (const x of xs) {
      ctx.moveTo(x - w, y);
      ctx.quadraticCurveTo(x - w * 0.6, y + len * 0.7, x + w * 0.3, y + len);
      ctx.quadraticCurveTo(x + w * 0.4, y + len * 0.4, x + w, y);
    }
    ctx.fill();
    stroke(1.2, ink);
  }

  /* the whole yeti, local units (feet at 0,0, facing -x). o: {t, walk, sw, king, mad, hit, P, nm (nightmare), fire, w (outline)} */
  function yeti2(P, o) {
    const { t, walk, sw, king, mad, hit, fire } = o,
      nm = IS(P, 'abyss'),
      INK = P[5],
      W = o.w || 2.6,
      br = Math.sin(t * 2.4) * 1.5,
      step = Math.abs(walk) * 3,
      lean = 0.33 + Math.abs(walk) * 0.03 + (mad ? 0.04 : 0);
    // 5.0.1 perf: the static pieces are sprite parts (sprPart). The fur wobble phase is quantized to 12 steps.
    const tqi = Math.round((((t % TAU) + TAU) % TAU) / (TAU / 12)) % 12,
      tq = (tqi * TAU) / 12,
      pk = (nm ? 'a' : fire ? 'f' : IS(P, 'snow') ? 's' : P.join()) + W,
      fk = (king ? 'k' : '') + (mad ? 'm' : '');
    // (rq: the mobs' body and head are painted already leaning, angle rounded to 0.008 rad; not the Great Yeti, too big)

    // ---- fire yeti: a warm glow behind the body (replaces the flat brownish disc)
    if (fire) {
      const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
      // 5.0.1 perf: the glow is painted once at full strength and blitted at alpha fl (the same pixels)
      const ga = ctx.globalAlpha;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ga * fl;
      sprPart(
        'yGlow',
        -75,
        -137,
        83,
        21,
        () => {
          const g = ctx.createRadialGradient(4, -58, 8, 4, -58, 78);
          g.addColorStop(0, 'rgba(255,190,70,0.55)');
          g.addColorStop(0.45, 'rgba(255,120,30,0.28)');
          g.addColorStop(1, 'rgba(255,80,20,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(4, -58, 78, 0, TAU);
          ctx.fill();
        },
        true
      );
      ctx.globalAlpha = ga;
      ctx.globalCompositeOperation = 'source-over';
    }

    // ---- back leg (darker, behind)
    ctx.translate(walk * 4, 0);
    sprPart('yBL' + pk, 4, -36, 34, 4, () => {
      ctx.fillStyle = P[4];
      rrect(ctx, 8, -32, 22, 32, 10);
      ctx.fill();
      stroke(W, INK);
    });
    ctx.translate(-walk * 4, 0);

    // everything above the hips leans forward a little (the "penché sur le côté" of the original)
    ctx.save();
    ctx.translate(4, -26);
    ctx.rotate(-lean);
    ctx.translate(-4, 26 - br + step * 0.3);

    // ---- back arm (far side, darker): hangs behind the body, its hand on the ground at the back
    ctx.save();
    ctx.translate(20, -70);
    ctx.rotate(-0.28 - walk * 0.2);
    sprPart('yBA' + pk + tqi, -20, -12, 20, 74, () => {
      ctx.beginPath();
      zig(0, 28, 12, 32, 14, 0.12, tq);
      ctx.fillStyle = P[4];
      ctx.fill();
      stroke(W, INK);
      ctx.beginPath();
      ctx.ellipse(-1, 60, 11, 8, 0, 0, TAU);
      ctx.fillStyle = P[2];
      ctx.fill();
      stroke(W * 0.8, INK);
    });
    ctx.restore();

    // fire yeti: flames licking off the back (rooted behind the fur, blown backward)
    if (fire) {
      for (let i = 0; i < 6; i++) {
        const x0 = -8 + i * 10,
          y0 = -100 + Math.abs(i - 2.2) * 4 + (i > 3 ? (i - 3) * 6 : 0),
          h = Math.round((34 + 8 * Math.sin(t * 11 + i * 1.7) - Math.abs(i - 2.2) * 3) * 2) / 2,
          sx = Math.round((7 + Math.sin(t * 7 + i) * 3) * 2) / 2,
          x = 0,
          y = 0;
        ctx.translate(x0, y0);
        sprPart('yFl' + W + '|' + h + '|' + sx, -12, -h - 4, 14, 4, () => {
          const fl = (k, w) => {
            ctx.beginPath();
            ctx.moveTo(x - w, y);
            ctx.bezierCurveTo(
              x - w,
              y - h * k * 0.55,
              x + sx * k * 0.3,
              y - h * k * 0.6,
              x + sx * k,
              y - h * k
            );
            ctx.bezierCurveTo(
              x + w * 0.4 + sx * k * 0.4,
              y - h * k * 0.55,
              x + w,
              y - h * k * 0.3,
              x + w,
              y
            );
            ctx.closePath();
          };
          fl(1, 8);
          ctx.fillStyle = '#ff7a2a';
          ctx.fill();
          stroke(W * 0.8, INK);
          fl(0.7, 5);
          ctx.fillStyle = '#ffc23a';
          ctx.fill();
          fl(0.4, 3);
          ctx.fillStyle = '#fff3b0';
          ctx.fill();
        });
        ctx.translate(-x0, -y0);
      }
    }
    if (fire) {
      for (const [a, h0, i] of [
        [-1.05, 15, 0],
        [-0.6, 13, 1],
        [-0.15, 11, 2],
      ]) {
        const bx = 6 + Math.cos(a) * 40,
          by = -54 + Math.sin(a) * 40,
          h = Math.round((h0 + 4 * Math.sin(t * 12 + i * 2.1)) * 2) / 2;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(a + Math.PI / 2 + 0.35 + Math.sin(t * 8 + i) * 0.12);
        sprPart('ySf' + W + '|' + h, -9, -h - 12, 9, 3, () => {
          for (const [k, w, c] of [
            [1, 6, '#ff7a2a'],
            [0.65, 3.6, '#ffc23a'],
          ]) {
            ctx.beginPath();
            ctx.moveTo(-w, 0);
            ctx.quadraticCurveTo(-w, -h * k * 0.6, 2, -h * k - 8);
            ctx.quadraticCurveTo(w, -h * k * 0.5, w, 0);
            ctx.closePath();
            ctx.fillStyle = c;
            ctx.fill();
            if (k === 1) stroke(W * 0.8, INK);
          }
        });
        ctx.restore();
      }
    }
    sprPart(
      'yB' + pk + (king ? 'k' : '') + tqi,
      -58,
      -154,
      78,
      6,
      () => {
        // king: ice shards growing out of the shoulder hump (rooted in the fur, not floating)
        if (king) {
          const iceA = nm ? '#f0dcff' : '#e8fbff',
            iceB = nm ? '#9a70e0' : '#7cc8f0',
            iceInk = nm ? '#2a1060' : '#24557e';
          for (const [x, y, r, h, w2] of [
            [4, -98, -0.5, 34, 9],
            [20, -102, -0.08, 42, 11],
            [36, -94, 0.38, 34, 10],
            [47, -76, 0.9, 24, 8],
          ]) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(r);
            const g = ctx.createLinearGradient(-w2, 0, w2, 0);
            g.addColorStop(0, iceA);
            g.addColorStop(1, iceB);
            ctx.beginPath();
            ctx.moveTo(-w2, 6);
            ctx.lineTo(-w2 * 0.55, -h * 0.55);
            ctx.lineTo(0, -h);
            ctx.lineTo(w2 * 0.7, -h * 0.5);
            ctx.lineTo(w2, 6);
            ctx.closePath();
            ctx.fillStyle = g;
            ctx.fill();
            stroke(1.6, iceInk);
            ctx.beginPath();
            ctx.moveTo(-w2 * 0.3, 2);
            ctx.lineTo(-w2 * 0.15, -h * 0.6);
            ctx.strokeStyle = 'rgba(255,255,255,.85)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
            ctx.restore();
          }
        }
        // ---- big shaggy body + hump behind the head: one silhouette, one outline
        const fur = ctx.createLinearGradient(0, -104, 0, -10);
        fur.addColorStop(0, P[0]);
        fur.addColorStop(1, P[1]);
        blobs(
          [
            [6, -54, 42, 41, 32, 0.15, tq],
            [20, -84, 26, 20, 20, 0.17, tq],
          ],
          fur,
          INK,
          W,
          nm ? '#b89cff' : null
        );
        // soft back shading + fur strands (gives the mass some volume)
        ctx.save();
        ctx.beginPath();
        zig(6, -54, 42, 41, 32, 0.15, tq);
        zig(20, -84, 26, 20, 20, 0.17, tq);
        ctx.clip();
        ctx.fillStyle = nm
          ? 'rgba(10,0,40,.22)'
          : fire
            ? 'rgba(150,40,0,.16)'
            : 'rgba(60,100,150,.13)';
        ctx.beginPath();
        ctx.ellipse(34, -40, 26, 44, 0.3, 0, TAU);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = P[4];
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (const [x, y] of [
          [14, -92],
          [28, -86],
          [30, -64],
          [20, -50],
          [36, -42],
          [26, -26],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 4, y + 6, x + 1, y + 12);
          ctx.stroke();
        }
        // chest / belly patch (front, lower)
        ctx.fillStyle = P[3];
        ctx.beginPath();
        ctx.ellipse(-12, -42, 18, 24, -0.25, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = P[4];
        ctx.lineWidth = 1.6;
        for (const [x, y] of [
          [-20, -54],
          [-10, -50],
          [-18, -38],
          [-6, -34],
        ]) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + 3, y + 4, x + 1, y + 8);
          ctx.stroke();
        }
      },
      false,
      king ? 0 : 0.008
    );
    if (king) {
      // glowing rune on the chest
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = mad
        ? `rgba(255,110,90,${0.55 + 0.3 * Math.sin(t * 6)})`
        : nm
          ? `rgba(200,140,255,${0.5 + 0.3 * Math.sin(t * 4)})`
          : `rgba(110,210,255,${0.5 + 0.3 * Math.sin(t * 4)})`;
      ctx.font = '900 15px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ᛉ', -12, -40);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore(); // (lean) — legs are not leaning

    // ---- front leg with a foot pad and toes
    const fx = -16;
    ctx.translate(-walk * 4, 0);
    sprPart('yFL' + pk, -30, -36, 12, 8, () => {
      ctx.fillStyle = P[1];
      rrect(ctx, fx, -32, 24, 32, 10);
      ctx.fill();
      stroke(W, INK);
      ctx.fillStyle = P[2];
      rrect(ctx, fx - 7, -9, 33, 11, 5.5);
      ctx.fill();
      stroke(W * 0.85, INK);
      claws([fx - 4, fx + 3], 0, 4, 2.2, INK);
    });
    ctx.translate(walk * 4, 0);

    // re-enter the lean for arm and head
    ctx.save();
    ctx.translate(4, -26);
    ctx.rotate(-lean);
    ctx.translate(-4, 26 - br + step * 0.3);

    // ---- front arm: a long furry ape arm hanging from the shoulder, knuckles forward on the ground.
    // swing raises it over the shoulder to throw (squared so the resting pose comes back fast).
    const hx = -32,
      hy = -82;
    ctx.save();
    ctx.translate(-14, -70);
    ctx.rotate(0.42 + walk * 0.22 - sw * sw * 2.2 - (hit ? 0.15 : 0));
    sprPart('yFA' + pk + tqi, -30, -18, 28, 80, () => {
      // long furry arm, thick at the shoulder and thinner at the wrist
      blobs([[0, 25, 15, 31, 22, 0.13, tq, 0, TAU, 0.32]], P[1], INK, W * 0.8);
      // fur cuff at the wrist
      ctx.beginPath();
      zig(0, 50, 12, 6, 12, 0.25, tq);
      ctx.fillStyle = P[0];
      ctx.fill();
      stroke(W * 0.7, INK);
      // big hand / knuckle pad
      ctx.beginPath();
      ctx.ellipse(-1, 60, 13, 9.5, 0, 0, TAU);
      ctx.fillStyle = P[2];
      ctx.fill();
      stroke(W * 0.85, INK);
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath();
      ctx.ellipse(-4, 57, 6, 3, -0.2, 0, TAU);
      ctx.fill();
      claws([-9, -2, 5], 66, 8, 2.6, INK);
    });
    if (sw > 0.3) {
      // the snowball (fire: ember ball) held in the fist
      ctx.beginPath();
      ctx.arc(-1, 72, 13, 0, TAU);
      ctx.fillStyle = fire ? '#ff9a3d' : nm ? '#d8c8ff' : '#ffffff';
      ctx.fill();
      stroke(W * 0.8, INK);
      ctx.fillStyle = fire ? '#ffe680' : 'rgba(160,200,235,.6)';
      ctx.beginPath();
      ctx.arc(3, 76, 6, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    // ---- head, low and forward, drawn OVER the arm so the face always reads
    // face per kind: bosses = F "frost warrior", mobs = D "grumpy beast"
    const face = king ? faceF : faceD;
    const fo = { hx, hy, P, INK, W, mad, fire, nm, king, sw, hit, t: tq };
    // the head is drawn 1.2x around the neck so the face reads at game scale
    ctx.save();
    ctx.translate(hx + 10, hy + 16);
    ctx.scale(1.2, 1.2);
    ctx.translate(-hx - 10, -hy - 16);
    const hk = pk + fk + tqi;
    sprPart(
      'yH1' + hk,
      -74,
      -132,
      8,
      -44,
      () => {
        farHorn(fo);
        blobs([[hx + 4, hy - 2, 24, 21, 26, 0.16, tq]], P[0], INK, W * 0.8, nm ? '#b89cff' : null);
        face(fo, 1);
      },
      false,
      king ? 0 : 0.008
    );
    face(fo, 2); // the mouth stays live (it opens with the throw)
    sprPart(
      'yH2' + hk,
      -74,
      -132,
      8,
      -44,
      () => {
        face(fo, 3);
        nearHorn(fo);

        if (king) {
          // icicle beard hanging from the chin
          const iA = nm ? '#ead6ff' : '#e0f7ff',
            iInk = nm ? '#2a1060' : '#24557e';
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const x = hx - 25 + i * 5.5,
              by = hy + 18 + (i > 2 ? (i - 2) * -1.2 : 0),
              L = 6 + (i % 2) * 5 + (i === 2 ? 3 : 0);
            ctx.moveTo(x - 2.6, by);
            ctx.lineTo(x, by + L);
            ctx.lineTo(x + 2.6, by);
          }
          ctx.fillStyle = iA;
          ctx.fill();
          stroke(1.1, iInk);
          // crown of ice sitting on the head (tilted with it). phase 2: cracked, one spike broken.
          ctx.save();
          ctx.translate(hx + 3, hy - 19);
          ctx.rotate(-0.08);
          const cg = ctx.createLinearGradient(0, -22, 0, 4);
          cg.addColorStop(0, nm ? '#f4e6ff' : '#f2fdff');
          cg.addColorStop(1, nm ? '#a77cf0' : '#86d3f5');
          const spikes = [
            [-15, 13],
            [-8, 18],
            [0, 23],
            [8, 18],
            [15, 13],
          ];
          ctx.beginPath();
          ctx.moveTo(-19, 3);
          spikes.forEach(([x, h], i) => {
            const broken = mad && i === 3;
            ctx.lineTo(x - 3.6, -2);
            if (broken) {
              ctx.lineTo(x - 2, -h * 0.45);
              ctx.lineTo(x - 0.5, -h * 0.35);
              ctx.lineTo(x + 1.5, -h * 0.55);
              ctx.lineTo(x + 3.6, -2);
            } else {
              ctx.lineTo(x, -h);
              ctx.lineTo(x + 3.6, -2);
            }
          });
          ctx.lineTo(19, 3);
          ctx.closePath();
          ctx.fillStyle = cg;
          ctx.fill();
          stroke(1.8, iInk);
          // band
          ctx.beginPath();
          ctx.moveTo(-19, -3);
          ctx.lineTo(19, -3);
          ctx.lineTo(18, 4);
          ctx.lineTo(-18, 4);
          ctx.closePath();
          ctx.fillStyle = nm ? '#c9a6ff' : '#a6e4ff';
          ctx.fill();
          stroke(1.6, iInk);
          // gem
          ctx.beginPath();
          ctx.moveTo(0, -3.5);
          ctx.lineTo(3.5, 0.5);
          ctx.lineTo(0, 4.5);
          ctx.lineTo(-3.5, 0.5);
          ctx.closePath();
          ctx.fillStyle = mad ? '#ff5a4a' : nm ? '#ff7ae0' : '#3fd0ff';
          ctx.fill();
          stroke(1, iInk);
          // highlights
          ctx.strokeStyle = 'rgba(255,255,255,.9)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (const [x, h] of spikes) {
            ctx.moveTo(x - 1.6, -3);
            ctx.lineTo(x - 0.6, -h * 0.65);
          }
          ctx.stroke();
          if (mad) {
            // cracks
            ctx.beginPath();
            ctx.moveTo(-12, 4);
            ctx.lineTo(-10, 0);
            ctx.lineTo(-12.5, -4);
            ctx.lineTo(-9, -9);
            ctx.moveTo(9, 4);
            ctx.lineTo(7, -1);
            ctx.lineTo(10, -4);
            ctx.moveTo(-1, -6);
            ctx.lineTo(1.5, -12);
            ctx.lineTo(-0.5, -16);
            stroke(1.3, iInk);
          }
          ctx.restore();
        }
      },
      false,
      king ? 0 : 0.008
    );
    // phase 2: frost breath puffs drifting out of the mouth (cloud shapes, outline behind)
    if (mad) {
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.9 + i / 3) % 1,
          x = hx - 17 - k * 34,
          y = hy + 11 - k * 10 + Math.sin(k * 6 + i) * 2,
          r = 3 + k * 6,
          al = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.moveTo(x - r * 0.4 + r * 0.75, y - r * 0.5);
        ctx.arc(x - r * 0.4, y - r * 0.5, r * 0.75, 0, TAU);
        ctx.moveTo(x - r * 1.1 + r * 0.7, y + r * 0.2);
        ctx.arc(x - r * 1.1, y + r * 0.2, r * 0.7, 0, TAU);
        ctx.globalAlpha = al * 0.9;
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#6aa6d6';
        ctx.stroke();
        ctx.fillStyle = '#e6f8ff';
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore(); // head scale
    ctx.restore(); // lean
  }

  /* ---------------- ram horns in front (round 3) ---------------- */
  function spiral(cx, cy, s, a0, turns, w0, w1, sy, dirn) {
    const N = 26,
      c = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N,
        a = a0 + dirn * u * turns * TAU,
        r = s * (1 - 0.7 * u);
      c.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy, w0 + (w1 - w0) * u]);
    }
    const L = [],
      R = [];
    for (let i = 0; i <= N; i++) {
      const p0 = c[Math.max(0, i - 1)],
        p1 = c[Math.min(N, i + 1)];
      let dx = p1[0] - p0[0],
        dy = p1[1] - p0[1];
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d,
        ny = dx / d,
        w = c[i][2] / 2;
      L.push([c[i][0] + nx * w, c[i][1] + ny * w]);
      R.push([c[i][0] - nx * w, c[i][1] - ny * w]);
    }
    return { c, L, R };
  }
  function hornPath(H) {
    ctx.beginPath();
    H.L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    const e = H.c[H.c.length - 1];
    ctx.lineTo(e[0] + (H.L[H.L.length - 1][0] - H.R[H.R.length - 1][0]) * 0, e[1]);
    for (let i = H.R.length - 1; i >= 0; i--) ctx.lineTo(H.R[i][0], H.R[i][1]);
    ctx.closePath();
  }
  function paintHorn(H, col, INK, W) {
    hornPath(H);
    ctx.fillStyle = col;
    ctx.fill();
    // shade the inner side
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    H.R.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(80,50,20,.22)';
    ctx.stroke();
    // ridges across the horn
    ctx.strokeStyle = 'rgba(60,40,20,.38)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 2; i < H.L.length - 2; i += 2) {
      ctx.moveTo(H.L[i][0], H.L[i][1]);
      ctx.lineTo(H.R[i][0], H.R[i][1]);
    }
    ctx.stroke();
    // highlight on the outer side
    ctx.beginPath();
    H.L.slice(1, 12).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.stroke();
    ctx.restore();
    hornPath(H);
    stroke(W * 0.75, INK);
  }
  function hornCol(o) {
    return o.king ? (o.nm ? '#c9a6ff' : '#bfefff') : o.fire ? '#6a2408' : '#efe3c6';
  }
  // near horn: from the top of the head, back, down behind the cheek and forward — drawn OVER the head fur
  function nearHorn(o) {
    const { hx, hy, INK, W, king } = o;
    const cx = hx + 15,
      cy = hy + (king ? 1 : -3);
    const H = spiral(cx, cy, king ? 12 : 12.5, -Math.PI / 2 - 0.55, 1.12, 8.5, 3, 0.95, 1);
    paintHorn(H, hornCol(o), INK, W);
  }
  // far horn: only its curl shows above/behind the head on the face side (drawn before the head fur)
  function farHorn(o) {
    const { hx, hy, INK, W, king } = o;
    const H = spiral(hx - 10, hy - (king ? 12 : 16), 10, -Math.PI / 2 + 0.3, 0.9, 7, 3, 0.95, -1);
    paintHorn(H, hornCol(o), INK, W);
  }

  /* ---------------- 3/4 faces: D grumpy beast (mobs), F frost warrior (bosses) ---------------- */
  // bare face skin in 3/4: hugs the front edge of the head (no outline of its own: the head outline is its edge)
  function skin3q(o, col, top) {
    const { hx, hy } = o;
    ctx.save();
    ctx.beginPath();
    zig(o.hx + 4, o.hy - 2, 24, 21, 26, 0.16, o.t);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(hx - 34, hy - 9 + top);
    ctx.quadraticCurveTo(hx - 12, hy - 14 + top, hx + 5, hy - 8 + top);
    ctx.quadraticCurveTo(hx + 10, hy + 6, hx + 2, hy + 18);
    ctx.quadraticCurveTo(hx - 12, hy + 24, hx - 34, hy + 18);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.restore();
  }
  // fur brow ridge (white zig fringe), slanted down to the front when angry
  function brow3q(o, ang, col, dy = 0) {
    const { hx, hy, INK } = o;
    ctx.save();
    ctx.beginPath();
    zig(o.hx + 4, o.hy - 2, 24, 21, 26, 0.16, o.t);
    ctx.clip();
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const x = hx - 32 + i * 3.8,
        base = hy - 6 + dy + (i - 6) * -ang * 0.5;
      pts.push([x, base + (i % 2 ? 3.2 : 0)]);
    }
    ctx.beginPath();
    ctx.moveTo(hx - 34, hy - 30);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(hx + 8, hy - 30);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    stroke(1.5, INK);
    ctx.restore();
  }
  function eye3q(x, y, rx, ry, o, glow) {
    if (glow) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(x, y, rx * 2.2, ry * 1.8, 0, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    ctx.fillStyle = '#12091c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x - rx * 0.35, y - ry * 0.35, Math.max(0.9, rx * 0.38), 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
  // ape-like muzzle in 3/4: a short bulge at the bottom-front of the face (not a long snout)
  function apeMuzzle(o, col) {
    const { hx, hy, INK, W } = o;
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy + 2);
    ctx.bezierCurveTo(hx - 18, hy, hx - 27, hy + 1, hx - 29, hy + 7);
    ctx.bezierCurveTo(hx - 31, hy + 14, hx - 26, hy + 20, hx - 17, hy + 20);
    ctx.bezierCurveTo(hx - 9, hy + 20, hx - 3, hy + 16, hx - 3, hy + 11);
    ctx.bezierCurveTo(hx - 3, hy + 6, hx - 6, hy + 3, hx - 10, hy + 2);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    stroke(W * 0.7, INK);
    // broad flat nose with nostrils on the top-front of the muzzle
    ctx.beginPath();
    ctx.moveTo(hx - 27, hy + 4);
    ctx.quadraticCurveTo(hx - 22, hy + 0.5, hx - 15, hy + 3.5);
    ctx.quadraticCurveTo(hx - 16, hy + 8, hx - 21, hy + 8);
    ctx.quadraticCurveTo(hx - 26, hy + 8, hx - 27, hy + 4);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath();
    ctx.ellipse(hx - 22, hy + 3.2, 3, 1, -0.1, 0, TAU);
    ctx.fill();
  }
  // wide mouth along the muzzle; open = roar. teeth: fangs from the top, tusks from the bottom
  function apeMouth(o, open, grin) {
    const { hx, hy, INK } = o;
    const y0 = hy + 12;
    ctx.beginPath();
    ctx.moveTo(hx - 28, y0 - 1);
    ctx.quadraticCurveTo(hx - 17, y0 + 1 - (grin ? 2 : 0), hx - 6, y0 - 2 - (grin ? 2 : 0));
    ctx.quadraticCurveTo(hx - 14, y0 + 3 + open, hx - 26, y0 + 2 + open * 0.8);
    ctx.closePath();
    ctx.fillStyle = '#2a0a16';
    ctx.fill();
    stroke(1.5, INK);
    if (open > 2) {
      ctx.save();
      ctx.clip();
      ctx.beginPath();
      ctx.ellipse(hx - 16, y0 + 2 + open, 6, open * 0.5, 0, 0, TAU);
      ctx.fillStyle = '#c84a5e';
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    if (grin) {
      for (let i = 0; i < 5; i++) {
        const x = hx - 25 + i * 3.8,
          yt = y0 - 0.2 + (i * 0.6 - 1.4) * -0.6;
        ctx.moveTo(x - 1.6, yt - 0.3);
        ctx.lineTo(x, yt + 2.6);
        ctx.lineTo(x + 1.6, yt - 0.3);
      }
    }
    // upper fang (front)
    ctx.moveTo(hx - 24, y0 - 0.6);
    ctx.lineTo(hx - 22.5, y0 + 4);
    ctx.lineTo(hx - 21, y0 - 0.4);
    // two lower tusks pointing up
    for (const x of [hx - 25.5, hx - 11]) {
      const yb = y0 + 2 + open * 0.8;
      ctx.moveTo(x - 2.2, yb + 0.5);
      ctx.lineTo(x - 0.4, yb - 6.5);
      ctx.lineTo(x + 2.2, yb + 0.5);
    }
    ctx.fill();
    stroke(1, INK);
  }
  function faceD(o, stage) {
    const { hx, hy, P, INK, mad, king, sw, hit, nm, fire } = o;
    const sk = nm ? '#3a2a7a' : fire ? '#a8401a' : '#7fa3c6';
    const mz = nm ? '#5a4aa8' : fire ? '#d0703a' : '#aac6e0';
    if (stage === 1) {
      skin3q(o, sk, 0);
      // eyes: near eye full, far eye smaller, half hidden behind the nose bridge
      const glow = king
        ? mad
          ? 'rgba(255,60,40,.4)'
          : nm
            ? 'rgba(210,140,255,.4)'
            : 'rgba(90,230,255,.35)'
        : null;
      for (const [x, rx, ry] of [
        [hx - 5, 4.6, 5],
        [hx - 20, 2.8, 4],
      ]) {
        ctx.beginPath();
        ctx.ellipse(x, hy - 1, rx, ry, 0, 0, TAU);
        ctx.fillStyle = '#f4fbff';
        ctx.fill();
        stroke(1.4, INK);
      }
      eye3q(hx - 6.2, hy - 0.4, 3, 3.6, o, glow);
      eye3q(hx - 20.8, hy - 0.4, 1.9, 2.8, o, glow);
      if (mad) {
        ctx.fillStyle = '#ff3b3b';
        ctx.beginPath();
        ctx.arc(hx - 6.2, hy + 0.3, 1.5, 0, TAU);
        ctx.arc(hx - 20.8, hy + 0.3, 1, 0, TAU);
        ctx.fill();
      }
      apeMuzzle(o, mz);
    }
    if (stage === 2) apeMouth(o, 1.5 + sw * 4 + (hit ? 3 : 0) + (mad ? 2.5 : 0), false);
    if (stage !== 3) return;
    brow3q(o, mad ? 6 : 4, P[0], -2);
    // dark frown under the fur brow
    ctx.beginPath();
    ctx.save();
    headClip(o);
    ctx.beginPath();
    ctx.moveTo(hx + 2, hy - 8 - (mad ? 1 : 0));
    ctx.quadraticCurveTo(hx - 6, hy - 7, hx - 12, hy - 3 + (mad ? 1.5 : 0));
    ctx.moveTo(hx - 17, hy - 4 + (mad ? 1 : 0));
    ctx.lineTo(hx - 24, hy - 7);
    stroke(2.8, INK);
    ctx.restore();
  }
  function faceF(o, stage) {
    // "frost warrior": ape face with glowing ice eyes, icy war-paint on the cheek and a big toothy grin
    const { hx, hy, P, INK, mad, king, sw, hit, nm, fire, t } = o;
    const sk = nm ? '#2a1c5a' : fire ? '#8a2a10' : '#5f86ad';
    const mz = nm ? '#5a4aa8' : fire ? '#d0703a' : '#a2c0de';
    if (stage === 1) {
      skin3q(o, sk, 0);
      // war paint: two cyan stripes on the cheek (red when enraged, orange for fire, pink for nightmare)
      const pc = mad ? '#ff6a5a' : fire ? '#ffd23a' : nm ? '#ff8ae6' : '#6ff0ff';
      ctx.save();
      ctx.beginPath();
      zig(o.hx + 4, o.hy - 2, 24, 21, 26, 0.16, o.t);
      ctx.clip();
      ctx.strokeStyle = pc;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(hx + 4, hy + 3);
      ctx.lineTo(hx - 3, hy + 5);
      ctx.moveTo(hx + 5, hy + 8);
      ctx.lineTo(hx - 2, hy + 10);
      ctx.stroke();
      ctx.restore();
      // glowing eyes: bright almonds with a hot white core (no pupils)
      const ec = mad ? '#ff5a4a' : fire ? '#ffe14a' : nm ? '#f0b8ff' : '#9ff6ff';
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = mad
        ? 'rgba(255,60,40,.3)'
        : fire
          ? 'rgba(255,200,60,.28)'
          : nm
            ? 'rgba(220,140,255,.3)'
            : 'rgba(90,230,255,.28)';
      ctx.beginPath();
      ctx.ellipse(hx - 6, hy - 1, 7.5, 5, 0, 0, TAU);
      ctx.ellipse(hx - 20.5, hy - 1, 4.5, 4, 0, 0, TAU);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      for (const [x, w, h] of [
        [hx - 6, 5.2, 3.6],
        [hx - 20.5, 3, 2.8],
      ]) {
        const y = hy - 0.5;
        ctx.beginPath();
        ctx.moveTo(x - w, y + h * 0.3);
        ctx.quadraticCurveTo(x - w * 0.1, y - h * 1.4, x + w, y - h * 0.5);
        ctx.quadraticCurveTo(x + w * 0.1, y + h * 1.2, x - w, y + h * 0.3);
        ctx.closePath();
        ctx.fillStyle = ec;
        ctx.fill();
        stroke(1.3, INK);
        ctx.beginPath();
        ctx.ellipse(x - w * 0.1, y - h * 0.2, w * 0.35, h * 0.3, 0, 0, TAU);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
      }
      apeMuzzle(o, mz);
    }
    if (stage === 2) apeMouth(o, 2 + sw * 4 + (hit ? 3 : 0) + (mad ? 2 : 0), true);
    if (stage !== 3) return;
    // frosty brow: white fur with ice-blue tips
    brow3q(o, mad ? 6.5 : 4.5, P[0], -2);
    ctx.beginPath();
    ctx.save();
    headClip(o);
    ctx.beginPath();
    ctx.moveTo(hx + 3, hy - 8.5 - (mad ? 1 : 0));
    ctx.quadraticCurveTo(hx - 6, hy - 7.5, hx - 12, hy - 4 + (mad ? 1.5 : 0));
    ctx.moveTo(hx - 17, hy - 4.5 + (mad ? 1 : 0));
    ctx.lineTo(hx - 24, hy - 7.5);
    stroke(3, INK);
    ctx.restore();
  }

  function headClip(o) {
    ctx.beginPath();
    zig(o.hx + 4, o.hy - 2, 24, 21, 26, 0.16, o.t);
    ctx.clip();
  }
  const OFF = 10; // the head sticks out forward: shift the drawing back so it is centred on e.x

  // the frozen ice block (overlays) is sized on the hitbox; the shaggy yeti is wider/taller than its hitbox,
  // so while frozen the block is drawn on the drawing's real size (box in game units: [w, h])
  const FROZE = { yeti: [136, 122], fireYeti: [136, 122], yetiKing: [296, 256] };
  const ovl0 = overlays;
  overlays = function (e, frozen) {
    const b = frozen && FROZE[e.kind];
    if (!b || (e.boss && e.boss.roll > 0)) return ovl0(e, frozen);
    const w0 = e.w,
      h0 = e.h;
    e.w = b[0];
    e.h = b[1];
    try {
      return ovl0(e, frozen);
    } finally {
      e.w = w0;
      e.h = h0;
    }
  };

  DRAW2.yeti = function (e, dir, still) {
    const P = YPAL[(EK[e.kind] || {}).pal || 'snow'],
      fire = P === YPAL.fire;
    ctx.scale(-dir, 1);
    ctx.translate(OFF, 0); // centre the drawing on the hitbox
    yeti2(P, {
      t: e.t,
      walk: still ? 0 : Math.sin(e.t * 6),
      sw: e.swing || 0,
      king: false,
      mad: false,
      hit: e.hitF > 0,
      fire,
      w: 2.6,
    });
    if (fire) {
      if (!still && Math.random() < 0.35)
        part('fire', e.x + rnd(-30, 30), e.y - rnd(60, 110), rnd(-10, 10), -80, 0.45, 9, 'orange');
    } else if (!still && Math.random() < 0.06)
      part('snow', e.x + rnd(-10, 10), e.y - 70, rnd(-20, 20), rnd(-20, 10), 1.2, 3, '#fff');
  };

  DRAW2.yetiKing = function (e, dir, still) {
    const B = e.boss || {},
      mad = B.ph;
    if (B.roll > 0) return yetiKingRoll(e, dir); // the rolling giant snowball stays as it was
    const P = hardSkin(e) ? YPAL.abyss : YPAL.snow,
      nm = P === YPAL.abyss;
    ctx.scale(-dir, 1);
    ctx.save();
    ctx.scale(2.05, 2.05);
    ctx.translate(OFF, 0);
    yeti2(P, {
      t: e.t,
      walk: still ? 0 : Math.sin(e.t * 3),
      sw: e.swing || 0,
      king: true,
      mad,
      hit: false,
      fire: false,
      w: 2.1,
    });
    // ice armour (B.arm): crystal plates frozen onto the body, fade as they are broken
    const A = B.arm,
      ice = A && A.hp > 0 ? A.hp / A.max : 0;
    if (ice > 0) {
      const bob = Math.sin(e.t * 2.4) * 1.5;
      ctx.save();
      ctx.translate(4, -26);
      ctx.rotate(-0.33 - (mad ? 0.04 : 0));
      ctx.translate(-4, 26 - bob);
      ctx.globalAlpha = 0.5 + 0.5 * ice;
      for (const [x, y, w2, h2, r] of [
        [12, -76, 28, 22, -0.2],
        [30, -58, 26, 26, 0.3],
        [-2, -52, 22, 20, -0.1],
        [30, -32, 20, 22, 0.2],
        [10, -24, 24, 18, 0.1],
      ]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(r);
        const ig = ctx.createLinearGradient(-w2 / 2, -h2 / 2, w2 / 2, h2 / 2);
        ig.addColorStop(0, nm ? 'rgba(245,230,255,.95)' : 'rgba(240,252,255,.95)');
        ig.addColorStop(1, nm ? 'rgba(170,120,255,.8)' : 'rgba(120,200,255,.8)');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.moveTo(-w2 / 2, -h2 / 4);
        ctx.lineTo(-w2 / 4, -h2 / 2);
        ctx.lineTo(w2 / 2, -h2 / 3);
        ctx.lineTo(w2 / 3, h2 / 2);
        ctx.lineTo(-w2 / 3, h2 / 2.2);
        ctx.closePath();
        ctx.fill();
        stroke(1.5, nm ? '#2a1060' : '#24557e');
        ctx.beginPath();
        ctx.moveTo(-w2 / 4, -h2 / 4);
        ctx.lineTo(w2 / 5, -h2 / 4);
        ctx.strokeStyle = 'rgba(255,255,255,.9)';
        ctx.lineWidth = 1.3;
        ctx.stroke();
        ctx.restore();
      }
      if (A.hit > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = 'rgba(180,240,255,.5)';
        ctx.beginPath();
        ctx.ellipse(10, -52, 50, 50, 0, 0, TAU);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.restore();
    }
    ctx.restore();
    if (!still && Math.random() < 0.15)
      part('snow', e.x + rnd(-60, 60), e.y - 200, rnd(-20, 20), rnd(10, 40), 1.5, 3, '#fff');
  };
})();
