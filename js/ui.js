/* Scribble Wizards — ui.js
   Grimoire (spell book) interface, buttons and settings. */
/* ---------- spell editor UI ---------- */
const pv = $('#cv'),
  pctx = pv.getContext('2d');
function sizePreview() {
  const d = window.devicePixelRatio || 1;
  pv.width = Math.max(1, pv.clientWidth * d);
  pv.height = Math.max(1, pv.clientHeight * d);
}
const ro2 = new ResizeObserver(sizePreview);
ro2.observe(pv);
function renderPreview(t) {
  const w = pv.width,
    h = pv.height,
    cw = CW();
  pctx.setTransform(1, 0, 0, 1, 0, 0);
  pctx.clearRect(0, 0, w, h);
  const g = pctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, cw.dark ? 'rgba(150,60,255,.2)' : 'rgba(246,196,83,.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  pctx.fillStyle = g;
  pctx.fillRect(0, 0, w, h);
  pctx.translate(w / 2, h / 2);
  // = drawCircle, but its gold rings sit at the edge of the dark disc (0.47), and it keeps the 384 px pictures up to 470 px (at
  // 400 it would jump to 768: 4 times the pixels)
  const R = (w * 0.47) / (1 + 0.1 * Math.max(0, cw.saw)),
    need = 2.7 * R,
    px = need <= 200 ? 192 : need <= 470 || qLvl === 'rapide' ? 384 : need <= 800 ? 768 : 1024,
    e = circleSprites(cw.layers, cw.saw, cw.dark, glowOn(), px),
    sz = (e.px * R) / e.R;
  for (const q of e.parts) {
    pctx.save();
    if (q.spd) pctx.rotate(t * q.spd);
    pctx.drawImage(q.cv, -sz / 2, -sz / 2, sz, sz);
    pctx.restore();
  }
  drawSynBridges(pctx, R, cw.layers, cw.saw, t, 0.2);
}
function icon(k, px, dk) {
  const c = document.createElement('canvas'),
    d = window.devicePixelRatio || 1;
  c.width = px * d;
  c.height = px * d;
  const x = c.getContext('2d');
  x.scale(d, d);
  x.translate(px / 2, px / 2);
  drawSym(x, k, px * 0.95, symCol(k, dk));
  return c;
}
function buildPalette() {
  // one list: the cousins' drawings, then the bonus ones
  const dk = CW().dark,
    el = $('#palette');
  el.textContent = '';
  [...SYMS.filter(s => !s.bonus), ...SYMS.filter(s => s.bonus)].forEach(s => {
    const b = document.createElement('button');
    b.className = 'sym' + (dk && DARK[s.k] ? ' dk' : '');
    b.type = 'button';
    b.dataset.k = s.k;
    b.append(icon(s.k, 38, dk));
    const cs = document.createElement('span');
    cs.className = 'cost';
    cs.textContent = COST[s.k] || 1;
    cs.title = 'Coût en magie';
    b.append(cs);
    const sp = document.createElement('span');
    sp.textContent = symName(s.k, dk) + (s.ext ? ' (ext.)' : '');
    b.append(sp);
    b.title = symDesc(s.k, dk);
    const show = () =>
      ($('#hint').textContent =
        symName(s.k, CW().dark) +
        ' : ' +
        symDesc(s.k, CW().dark) +
        ' Empilé : ' +
        stkDesc(s.k, CW().dark) +
        '.');
    b.addEventListener('click', () => addLayer(s.k));
    b.addEventListener('mouseenter', show);
    b.addEventListener('mouseleave', () => dispatchEvent(new Event('hintoff')));
    b.addEventListener('focus', show);
    GSPELL.tile(b, s.k);
    el.append(b);
  });
  GSPELL.deco();
}
function addLayer(k) {
  const w = CW();
  if (!unlocked(k)) {
    $('#hint').textContent =
      symName(k, w.dark) + ' : débloqué en finissant le niveau ' + unlockAt(k) + " de l'aventure.";
    sfx('shield');
    return;
  }
  if (curBudget() && spellCost(w) + (k === 'saw' ? 3 : COST[k] || 1) > curBudget()) {
    $('#hint').textContent =
      'Pas assez de magie ! Ce dessin coûte ' +
      (k === 'saw' ? 3 : COST[k] || 1) +
      ' et il reste ' +
      Math.max(0, curBudget() - spellCost(w)) +
      (G.mode === 'duel'
        ? '. Retire un dessin ou choisis un budget plus grand.'
        : '. Ce niveau autorise ' + curBudget() + ' de magie.');
    sfx('remove');
    const m = $('#mana');
    m.animate &&
      m.animate(
        [
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(6px)' },
          { transform: 'none' },
        ],
        { duration: 250 }
      );
    return;
  }
  if (k === 'saw') {
    if (w.saw >= 3) {
      $('#hint').textContent = '3 rangées de dents de scie maximum !';
      return;
    }
    w.saw++;
    $('#hint').textContent =
      w.saw > 1
        ? 'Niveau ' +
          w.saw +
          ' débloqué : ' +
          STACK_LEVELS.saw[w.saw - 2][0] +
          ' ! ' +
          STACK_LEVELS.saw[w.saw - 2][1] +
          '.'
        : "Dents de scie posées à l'extérieur du cercle.";
    sfx(w.saw > 1 ? 'lvl' : 'add', w.saw);
  } else {
    if (w.layers.length >= MAXL) {
      $('#hint').textContent = 'Le cercle est plein ! (' + MAXL + ' dessins maximum)';
      return;
    }
    w.layers.push(k);
    const n = w.layers.filter(x => x === k).length,
      pal =
        !(w.dark && DARK[k]) && STACK_LEVELS[k] && (n === 2 || n === 3)
          ? STACK_LEVELS[k][n - 2]
          : null;
    $('#hint').textContent = pal
      ? 'Niveau ' + n + ' débloqué : ' + pal[0] + ' ! ' + pal[1] + '.'
      : n > 1
        ? symName(k, w.dark) + ' x' + n + ' : encore plus fort !'
        : symName(k, w.dark) + ' ajouté au centre du cercle.';
    sfx(pal ? 'lvl' : 'add', n);
  }
  changed();
}
function changed() {
  saveW(CW());
  renderLayers();
  renderReading();
  renderMana();
  G.needDraw = true;
}
function renderMana() {
  const m = $('#mana'),
    w = CW(),
    B = curBudget(),
    on = B > 0;
  m.hidden = !on;
  document.querySelectorAll('.sym').forEach(b => {
    b.classList.toggle('too', on && spellCost(w) + (COST[b.dataset.k] || 1) > B);
    const lk = !unlocked(b.dataset.k);
    b.classList.toggle('lock', lk);
    b.dataset.lv = lk ? 'Niv. ' + unlockAt(b.dataset.k) : '';
  });
  if (!on) return;
  const c = spellCost(w);
  m.classList.toggle('over', c > B);
  m.textContent = '';
  const lab = document.createElement('span');
  lab.className = 'mana-l';
  lab.textContent = '✦ Magie';
  const bar = document.createElement('div');
  bar.className = 'mana-bar';
  bar.style.setProperty('--n', Math.max(1, B));
  const f = document.createElement('div');
  f.className = 'mana-fill';
  f.style.width = Math.min(100, (c / Math.max(1, B)) * 100) + '%';
  bar.append(f);
  const num = document.createElement('span');
  num.className = 'mana-n';
  num.textContent = c + ' / ' + B + (c > B ? ' trop cher !' : '');
  m.title = 'Magie utilisée par ton cercle : ' + c + ' sur ' + B;
  m.append(lab, bar, num);
}
function renderLayers() {
  const w = CW(),
    ol = $('#layers');
  ol.textContent = '';
  document.querySelectorAll('.sym[data-k="saw"]').forEach(b => b.classList.toggle('on', w.saw));
  if (w.saw) {
    const li = document.createElement('li');
    li.className = 'ext';
    const n = document.createElement('span');
    n.className = 'num';
    n.textContent = 'ext';
    li.append(n, icon('saw', 30, w.dark));
    const nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = 'Dents de scie (dehors)' + (w.saw > 1 ? ' x' + w.saw : '');
    li.append(nm);
    li.append(
      mini('✕', 'Retirer une rangée', () => {
        w.saw--;
        sfx('remove');
        changed();
      })
    );
    ol.append(li);
  }
  if (!w.layers.length && !w.saw) {
    const li = document.createElement('li');
    li.textContent = 'Cercle vide : la balle sera une simple boule magique.';
    li.style.color = 'var(--mute)';
    ol.append(li);
  }
  w.layers.forEach((k, i) => {
    const li = document.createElement('li');
    const n = document.createElement('span');
    n.className = 'num';
    n.textContent = i + 1;
    const nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = symName(k, w.dark);
    li.append(
      n,
      icon(k, 30, w.dark),
      nm,
      mini('↑', 'Vers l’extérieur', () => {
        if (i > 0) {
          [w.layers[i - 1], w.layers[i]] = [w.layers[i], w.layers[i - 1]];
          changed();
        }
      }),
      mini('↓', 'Vers l’intérieur', () => {
        if (i < w.layers.length - 1) {
          [w.layers[i + 1], w.layers[i]] = [w.layers[i], w.layers[i + 1]];
          changed();
        }
      }),
      mini('✕', 'Retirer', () => {
        w.layers.splice(i, 1);
        sfx('remove');
        changed();
      })
    );
    ol.append(li);
  });
  const rowSyn = new Map();
  synPairs(w.layers, w.saw).forEach((q, qi) => {
    for (const d of [0, 1]) {
      const li = ol.children[q.i + d + (w.saw ? 1 : 0)];
      if (!li) continue;
      if (!rowSyn.has(li)) rowSyn.set(li, []);
      rowSyn
        .get(li)
        .push({
          n: SYNM[q.id].n,
          c: SYNCOL[qi % SYNCOL.length],
          other: d ? 'précédent' : 'suivant',
        });
    }
  });
  for (const [li, arr] of rowSyn) {
    const box = document.createElement('span');
    box.className = 'synlinks';
    for (const t of arr) {
      const tag = document.createElement('span');
      tag.className = 'synlink';
      tag.style.setProperty('--sc', t.c);
      tag.textContent = '🔗 ' + t.n;
      tag.title = 'Synergie ' + t.n + ' avec le dessin ' + t.other;
      box.append(tag);
    }
    li.append(box);
    li.classList.add('haslink');
    li.style.boxShadow =
      arr.map((t, i) => '0 0 0 ' + (2 + i * 3) + 'px ' + t.c).join(',') + ',0 0 12px ' + arr[0].c;
    li.style.borderColor = arr[0].c;
  }
  GSPELL.layerLinks();
  GSPELL.deco();
}
function mini(t, label, fn) {
  const b = document.createElement('button');
  b.className = 'mini';
  b.type = 'button';
  b.textContent = t;
  b.setAttribute('aria-label', label);
  b.title = label;
  b.addEventListener('click', fn);
  return b;
}
// the reading of the spell, then what follows each change: its icons, « Ton sort », the threads of the list
function renderReading() {
  readSpell();
  GSPELL.readingIcons();
  GSPELL.update();
  GSPELL.layerLinks();
}
function readSpell() {
  const w = CW(),
    el = $('#reading'),
    spec = compW(w);
  el.textContent = '';
  const h = document.createElement('div');
  h.style.fontWeight = '800';
  h.textContent = 'Lecture du sort de ' + wName(w) + (w.dark ? ' (mage noir)' : '');
  el.append(h);
  if (!w.layers.length && !w.saw) {
    const p = document.createElement('div');
    p.className = 'empty';
    p.textContent = w.dark
      ? 'Une boule de magie noire toute simple. Ajoute des dessins !'
      : 'Une boule de magie toute simple. Ajoute des dessins !';
    el.append(p);
    return;
  }
  const ol = document.createElement('ol');
  if (w.saw) {
    const li = document.createElement('li');
    li.textContent =
      'Dehors, dents de scie' +
      (w.saw > 1 ? ' x' + w.saw : '') +
      ' : ' +
      SM.saw.d.replace('(Extérieur du cercle) ', '') +
      (w.saw > 1
        ? ' Niveau ' +
          w.saw +
          ' « ' +
          STACK_LEVELS.saw[w.saw - 2][0] +
          ' » : ' +
          STACK_LEVELS.saw[w.saw - 2][1] +
          '.'
        : '');
    li.style.listStyle = 'none';
    ol.append(li);
  }
  const seen = {};
  w.layers.forEach(k => {
    seen[k] = (seen[k] || 0) + 1;
    const li = document.createElement('li');
    li.textContent = symName(k, w.dark) + ' : ' + symDesc(k, w.dark);
    if (seen[k] > 1) {
      const pal =
        !(w.dark && DARK[k]) && STACK_LEVELS[k] && seen[k] <= 3
          ? STACK_LEVELS[k][seen[k] - 2]
          : null;
      li.textContent =
        symName(k, w.dark) +
        ' x' +
        seen[k] +
        ' : ' +
        (pal
          ? 'Niveau ' + seen[k] + ' « ' + pal[0] + ' » : ' + pal[1] + '.'
          : (w.dark && DSTK[k] ? DSTK[k] : 'encore plus fort') + '.');
    }
    if (w.dark && DARK[k]) li.className = 'dkl';
    if (seen[k] > 1) li.className = 'lv';
    ol.append(li);
  });
  el.append(ol);
  {
    const m = dmgMul(spec),
      d = document.createElement('div');
    d.className = 'stk';
    d.textContent =
      '⚔ Dégâts du sort : ' +
      (m === 1 ? 'normaux' : (m > 1 ? '+' : '−') + Math.round(Math.abs(m - 1) * 100) + ' %');
    el.append(d);
  }
  const multi = Object.entries(spec.n).filter(([k, v]) => v > 1);
  if (multi.length) {
    const d = document.createElement('div');
    d.className = 'stk';
    d.textContent =
      '⇈ Empilés : ' + multi.map(([k, v]) => symName(k, w.dark) + ' x' + v).join(', ');
    el.append(d);
  }
  for (const s of spec.syn) {
    const d = document.createElement('div');
    d.className = 'syn';
    d.textContent = discovered.has(s)
      ? '✦ Synergie : ' + SYNM[s].n + ' — ' + SYNM[s].d
      : "✦ Une synergie secrète s'est formée… tire pour la découvrir !";
    el.append(d);
  }
}
function renderBook() {
  const el = $('#synbook'),
    dk = !!CW().dark;
  el.textContent = '';
  $('#syncount').textContent = '(' + discovered.size + '/' + SYN.length + ')';
  SYN.forEach(s => {
    const d = document.createElement('div'),
      on = discovered.has(s.id);
    d.className = 'entry' + (on ? '' : ' lock');
    const b = document.createElement('b');
    b.textContent = on ? s.n : '???';
    const r = document.createElement('div');
    r.className = 'rec';
    r.textContent = on
      ? s.any
        ? SM[s.a].n + ' + ' + SM[s.b].n
        : SM[s.a].n + ' puis ' + SM[s.b].n
      : SM[s.a].n + (s.any ? ' + ???' : ' puis ???');
    const p = document.createElement('p');
    p.textContent = on ? s.d : 'Pas encore découverte.';
    d.append(b, r, p);
    SYNX.bookEntry(d, s, on, dk);
    el.append(d);
  });
}
function renderDarkBook() {
  const el = $('#darkbook');
  el.textContent = '';
  // the rule of the summoner first (5.0.0)
  {
    const d = document.createElement('div');
    d.className = 'entry dk';
    const b = document.createElement('b');
    b.textContent = 'Armée des morts';
    const r = document.createElement('div');
    r.className = 'rec';
    r.textContent = 'règle du mage noir';
    const p = document.createElement('p');
    p.textContent =
      "Un monstre battu par ta magie noire (ou par tes créatures) peut se relever en squelette pour t'aider — en chauve-souris s'il volait. Chaque sorte de créature a son maximum : 6 familles d'araignées, 4 chauves-souris, 3 squelettes… et 1 seul géant. Les ronds sous tes pieds les comptent, et deviennent dorés quand c'est plein !";
    d.append(b, r, p);
    el.append(d);
  }
  for (const k in DARK) {
    const d = document.createElement('div');
    d.className = 'entry dk';
    const b = document.createElement('b');
    b.textContent = DARK[k].n;
    const r = document.createElement('div');
    r.className = 'rec';
    r.textContent = 'au lieu de : ' + SM[k].n;
    const p = document.createElement('p');
    p.textContent = DARK[k].d;
    d.append(b, r, p);
    el.append(d);
  }
}
/* ----- Codex Interdit : le tome (cercle, portes, guide, exemples, tuto) ----- */
const cxEl = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
};
const cxB = (cls, txt, on, title) => {
  const b = cxEl('button', cls, txt);
  b.type = 'button';
  if (title) b.title = title;
  if (on) b.addEventListener('click', on);
  return b;
};
function cxSelect(opts, val, on, cls) {
  // opts: [[value, label]] or [value]; groups: {label: [[v,l]]}
  const s = cxEl('select', 'cxs' + (cls ? ' ' + cls : ''));
  const add = (par, o) => {
    const [v, l] = Array.isArray(o) ? o : [o, String(o).replace('.', ',')];
    const op = cxEl('option', null, l);
    op.value = String(v);
    par.append(op);
  };
  if (Array.isArray(opts)) {
    opts.forEach(o => add(s, o));
    if (val != null && !opts.some(o => String(Array.isArray(o) ? o[0] : o) === String(val)))
      add(s, [val, String(val).replace('.', ',')]);
  } else
    for (const g in opts) {
      const og = cxEl('optgroup');
      og.label = g;
      opts[g].forEach(o => add(og, o));
      s.append(og);
    }
  s.value = String(val);
  s.addEventListener('change', () => on(s.value));
  return s;
}
let cxOpen = false,
  cxView = 'circ',
  cxSelId = null,
  cxLink = null,
  cxZoom = 1,
  cxHist = [],
  cxGuideP = 0,
  cxTutI = -1,
  cxExAsk = -1,
  cxClearAsk = false;
const cxW = () => {
  const w = CW();
  if (!w.cxc) w.cxc = cxNewC();
  return w;
};
const cxC = () => cxW().cxc;
const cxNode = id => cxC().g.find(n => n.id === id);
const cxNumOr = v => (v !== '' && !isNaN(Number(v)) ? Number(v) : v);
function cxSave(re) {
  saveW(CW());
  if (re) cxRender();
}
function cxPush() {
  cxHist.push(JSON.stringify(cxC()));
  if (cxHist.length > 40) cxHist.shift();
}
const cxLab = (list, v) => {
  const o = list.find(o => String(Array.isArray(o) ? o[0] : o) === String(v));
  return o ? (Array.isArray(o) ? o[1] : String(o)) : String(v);
};
const CX_PT = {
  tg: () => CX.TG,
  fate: () => CX.FATE,
  fateg: () => CX.FATEG,
  imp: () => CX.IMP,
  filt: () => CX.FILT,
  sym: () => SYMS.filter(s => cxOk(s.k) && unlocked(s.k)).map(s => [s.k, symName(s.k, CW().dark)]),
};
function cxClauseTxt(c) {
  if (!c) return '';
  let t = (c.not ? 'NON ' : '') + (CX.BOOL[c.s] || CX.NUM[c.s] || c.s);
  if (CX.RANGED[c.s]) t += ' ' + (c.r || 400) + ' px';
  if (CX.NUM[c.s])
    t += ' ' + (c.cmp || '>') + ' ' + String(c.v != null ? c.v : 0).replace('.', ',');
  return t + ' ?';
}
function cxSum(n) {
  // one short line under the gate's name
  const D = CX.GATE[n.t],
    a = n.a || {};
  if (!D.p) return '';
  return D.p
    .map(([k, , ty]) => {
      if (ty === 'clause') return cxClauseTxt(a.c);
      if (ty === 'text') return '« ' + (a[k] || '') + ' »';
      if (ty === 'sym') return SM[a[k]] ? symName(a[k], CW().dark) : '?';
      const L = CX_PT[ty] ? CX_PT[ty]() : ty;
      return cxLab(L, a[k]);
    })
    .join(' · ');
}

/* --- le cercle et le tir --- */
function cxRenderCirc() {
  const v = $('#cxv-circ'),
    w = cxW(),
    C = w.cxc;
  v.textContent = '';
  const mode = cxEl('div', 'cxmode');
  mode.id = 'cxmode';
  mode.append(cxEl('b', null, 'Je joue avec :'));
  const seg = cxEl('div', 'seg');
  [
    ['normal', '⭕ Le cercle normal'],
    ['codex', '📕 Le cercle du Codex'],
  ].forEach(([k, l]) =>
    seg.append(
      cxB('segb' + (w.circ === k ? ' on' : ''), l, () => {
        w.circ = k;
        sfx(k === 'codex' ? 'sring' : 'click');
        cxSave(true);
        renderCircSel();
      })
    )
  );
  mode.append(
    seg,
    cxEl(
      'p',
      'small',
      w.circ === 'codex'
        ? 'En combat, tu tires avec le cercle du Codex. Ton cercle normal t’attend sans bouger.'
        : 'En combat, tu tires avec ton cercle normal. Choisis « Le cercle du Codex » pour jouer avec celui-ci.'
    )
  );
  const cols = cxEl('div', 'cxcols');
  const L = cxEl('div', 'cxcol');
  L.id = 'cxdraws';
  L.append(cxEl('h3', null, 'Le cercle du Codex'));
  const cb = cxEl('div', 'cxcirc'),
    cv = cxEl('canvas');
  cv.id = 'cxcv';
  cv.width = cv.height = 280;
  cb.append(cv);
  L.append(cb);
  L.append(
    cxEl(
      'p',
      'small',
      'Magie gratuite ✨ : 2 dessins à effet, un seul de chaque. Toutes tes balles gardent ces deux effets, même quand elles se divisent ou se transforment. Les dessins qui ajoutent des balles (Cœur, Petits ronds, Œuf) n’y vont pas : le nombre de balles se règle dans « Le tir ». Le Codex recharge un peu plus lentement. Touche un dessin posé pour le retirer.'
    )
  );
  const chips = cxEl('div', 'cxchips');
  C.l.forEach((k, i) => {
    const b = cxB(
      'cxchip',
      null,
      () => {
        C.l.splice(i, 1);
        sfx('remove');
        cxSave(true);
      },
      'Retirer'
    );
    b.append(icon(k, 24, w.dark), cxEl('span', null, symName(k, w.dark) + ' ✕'));
    chips.append(b);
  });
  if (!C.l.length) chips.append(cxEl('span', 'small', 'Cercle vide : une simple balle magique.'));
  L.append(chips);
  const pal = cxEl('div', 'cxpal');
  SYMS.filter(q => cxOk(q.k) && unlocked(q.k)).forEach(q => {
    const b = cxB(
      'cxsym',
      null,
      () => {
        if (C.l.length >= CX.CAP.draws || C.l.includes(q.k)) return;
        C.l.push(q.k);
        sfx('pop');
        cxSave(true);
      },
      symName(q.k, w.dark)
    );
    b.append(icon(q.k, 32, w.dark));
    b.disabled = C.l.length >= CX.CAP.draws || C.l.includes(q.k);
    b.setAttribute('aria-label', 'Ajouter ' + symName(q.k, w.dark));
    pal.append(b);
  });
  L.append(pal);
  const R = cxEl('div', 'cxcol');
  R.id = 'cxshot';
  R.append(cxEl('h3', null, 'Le tir'));
  const prev = cxEl('canvas', 'cxshotprev');
  prev.width = 360;
  prev.height = 180;
  R.append(prev);
  const row = (lab, key, opts) => {
    const r = cxEl('div', 'cxrow'),
      s = cxEl('div', 'cxsegs');
    r.append(cxEl('span', 'cxrl', lab));
    opts.forEach(o => {
      const [val, l] = Array.isArray(o) ? o : [o, String(o)];
      s.append(
        cxB('cxsg' + (C.sh[key] === val ? ' on' : ''), l, () => {
          C.sh[key] = val;
          sfx('click');
          cxSave(true);
        })
      );
    });
    r.append(s);
    R.append(r);
  };
  row('Nombre de balles', 'n', CX.SHOT.n);
  if (C.sh.n > 1) row('Écart entre les balles', 'spr', CX.SHOT.spr);
  row('Rafale (tirs d’affilée)', 'b', CX.SHOT.b);
  if (C.sh.b > 1) row('Temps entre deux tirs', 'gap', CX.SHOT.gap);
  row('Direction de départ', 'dir', CX.SHOT.dir);
  row('Taille des balles', 'size', CX.SHOT.size);
  row('Vitesse des balles', 'spd', CX.SHOT.spd);
  R.append(
    cxEl(
      'p',
      'small',
      'Plus tu tires de balles, moins chacune fait mal. Les grosses balles cognent un peu plus fort.'
    )
  );
  cols.append(L, R);
  v.append(mode, cols);
  cxDrawShot(prev, C.sh);
}
function cxDrawShot(cv, S) {
  // little picture of the shot: the wizard, the aim, the balls of each salvo
  const c = cv.getContext('2d'),
    Wd = cv.width,
    Hd = cv.height,
    gy = Hd - 22,
    sx = 46,
    sy = gy - 26,
    ax = Wd - 70,
    ay = Hd * 0.42;
  c.clearRect(0, 0, Wd, Hd);
  c.strokeStyle = '#5a4a8a';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(8, gy);
  c.lineTo(Wd - 8, gy);
  c.stroke();
  c.fillStyle = robeCol(CW());
  c.beginPath();
  c.moveTo(sx - 14, gy);
  c.lineTo(sx, gy - 40);
  c.lineTo(sx + 14, gy);
  c.fill();
  c.strokeStyle = '#ffd76e';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(ax, ay, 9, 0, TAU);
  c.moveTo(ax - 14, ay);
  c.lineTo(ax + 14, ay);
  c.moveTo(ax, ay - 14);
  c.lineTo(ax, ay + 14);
  c.stroke();
  const aa = Math.atan2(ay - sy, ax - sx),
    n = S.n,
    spr = (S.spr * Math.PI) / 180,
    len = 70 + 45 * S.spd,
    rr = 4.5 * S.size + 1;
  for (let k = S.b - 1; k >= 0; k--) {
    c.globalAlpha = 1 - k * 0.17;
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : S.spr >= 360 ? (i / n) * TAU : (i / (n - 1) - 0.5) * spr;
      let d = aa + off,
        x0 = sx,
        y0 = sy;
      if (S.dir === 'up') d = -Math.PI / 2 + off;
      else if (S.dir === 'lob') d = -Math.PI / 4 + off;
      else if (S.dir === 'back') d = aa + Math.PI + off;
      if (S.dir === 'rain') {
        const span = n === 1 ? 0 : Math.min(160, 30 + S.spr) * (i / (n - 1) - 0.5);
        x0 = ax + span;
        y0 = 6;
        d = Math.PI / 2;
      }
      const L = (S.dir === 'rain' ? 70 : len) - k * 22,
        x = x0 + Math.cos(d) * L,
        y = y0 + Math.sin(d) * L;
      c.strokeStyle = 'rgba(195,155,255,.55)';
      c.lineWidth = 1.5;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(x0, y0);
      c.lineTo(x, y);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = k ? '#c39bff' : '#ffd76e';
      c.beginPath();
      c.arc(x, y, rr, 0, TAU);
      c.fill();
    }
  }
  c.globalAlpha = 1;
  c.fillStyle = '#cfc4ff';
  c.font = '800 12px Nunito, sans-serif';
  c.textAlign = 'left';
  c.fillText(n * S.b + (n * S.b > 1 ? ' balles par tir' : ' balle par tir'), 10, 16);
}

/* --- les portes --- */
function cxRenderGates() {
  const v = $('#cxv-gates'),
    old = $('#cxboard'),
    sl = old ? old.scrollLeft : 0,
    st = old ? old.scrollTop : 0;
  v.textContent = '';
  const pal = cxEl('div', 'cxgpal');
  pal.id = 'cxgpal';
  for (const [k, l] of [
    ['wait', '⏳ Attendre'],
    ['test', '❓ Choisir un chemin'],
    ['do', '🪄 Transformer'],
    ['end', '🏁 Finir'],
  ]) {
    const g = cxEl('div', 'cxgg k-' + k);
    g.append(cxEl('b', null, l));
    for (const t in CX.GATE)
      if (CX.GATE[t].k === k) {
        const D = CX.GATE[t],
          b = cxB('cxgadd k-' + k, null, () => cxAddGate(t), D.d);
        b.append(cxEl('span', 'ic', D.ic), cxEl('span', null, D.n));
        g.append(b);
      }
    pal.append(g);
  }
  const tools = cxEl('div', 'cxgtools');
  const und = cxB('cxtool', '↶ Annuler', () => {
    if (!cxHist.length) return;
    CW().cxc = cxCleanC(JSON.parse(cxHist.pop()));
    cxLink = null;
    if (!cxNode(cxSelId)) cxSelId = null;
    sfx('click');
    cxSave(true);
  });
  und.disabled = !cxHist.length;
  tools.append(
    und,
    cxB(
      'cxtool',
      '−',
      () => {
        cxZoom = Math.max(0.5, +(cxZoom - 0.1).toFixed(1));
        cxRender();
      },
      'Dézoomer'
    ),
    cxB(
      'cxtool',
      '+',
      () => {
        cxZoom = Math.min(1.3, +(cxZoom + 0.1).toFixed(1));
        cxRender();
      },
      'Zoomer'
    )
  );
  tools.append(
    cxB(
      'cxtool' + (cxClearAsk ? ' warn' : ''),
      cxClearAsk ? 'Sûr ? Tout effacer !' : '🧹 Tout effacer',
      () => {
        if (!cxClearAsk) {
          cxClearAsk = true;
          cxRender();
          return;
        }
        cxClearAsk = false;
        cxPush();
        const C = cxC(),
          s = C.g.find(n => n.t === 'start');
        s.o = [null, null];
        s.x = 40;
        s.y = 200;
        C.g = [s];
        cxSelId = s.id;
        cxLink = null;
        sfx('remove');
        cxSave(true);
      }
    )
  );
  const hint = cxEl('span', 'cxghint');
  hint.id = 'cxghint';
  hint.textContent = cxLink
    ? '🔗 Touche la porte où va le fil (ou le vide pour annuler).'
    : cxGates(CW())
      ? 'La balle suit les fils depuis 🚀 Départ.'
      : 'Touche 🚀 Départ, puis une porte de la liste pour commencer !';
  tools.append(hint);
  const wrap = cxEl('div', 'cxgwrap'),
    board = cxEl('div', 'cxboard' + (cxLink ? ' linking' : ''));
  board.id = 'cxboard';
  const sizer = cxEl('div', 'cxsizer');
  sizer.style.width = 1650 * cxZoom + 'px';
  sizer.style.height = 1000 * cxZoom + 'px';
  const inner = cxEl('div', 'cxinner');
  inner.id = 'cxinner';
  inner.style.transform = 'scale(' + cxZoom + ')';
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cxlinks');
  svg.setAttribute('width', '1650');
  svg.setAttribute('height', '1000');
  svg.id = 'cxlinks';
  inner.append(svg);
  for (const n of cxC().g) inner.append(cxNodeEl(n));
  sizer.append(inner);
  board.append(sizer);
  const insp = cxEl('div', 'cxinsp');
  insp.id = 'cxinsp';
  wrap.append(board, insp);
  v.append(pal, tools, wrap);
  board.scrollLeft = sl;
  board.scrollTop = st;
  cxBoardEvents(board);
  cxDrawLinks();
  cxRenderInsp();
}
function cxNodeEl(n) {
  const D = CX.GATE[n.t],
    el = cxEl('div', 'cxg k-' + D.k + (n.id === cxSelId ? ' sel' : ''));
  el.dataset.id = n.id;
  el.style.left = n.x + 'px';
  el.style.top = n.y + 'px';
  if (D.k !== 'go') el.append(cxEl('span', 'cxi'));
  const hd = cxEl('div', 'cxgh');
  hd.append(cxEl('span', 'ic', D.ic), cxEl('b', null, D.n));
  el.append(hd);
  const sum = cxSum(n);
  if (sum) el.append(cxEl('div', 'cxgs', sum));
  const outs =
    D.k === 'test'
      ? [
          ['✔', 'yes', 'Sortie oui'],
          ['✖', 'no', 'Sortie non'],
        ]
      : D.k === 'end'
        ? []
        : [['', 'one', 'Sortie : touche pour relier']];
  outs.forEach(([l, c, t], i) => {
    const o = cxB(
      'cxo ' +
        c +
        (n.o[i] != null ? ' on' : '') +
        (cxLink && cxLink.id === n.id && cxLink.i === i ? ' act' : ''),
      l,
      null,
      t
    );
    o.dataset.i = i;
    el.append(o);
  });
  return el;
}
function cxDrawLinks() {
  const svg = $('#cxlinks'),
    inner = $('#cxinner');
  if (!svg || !inner) return;
  svg.textContent = '';
  const els = {};
  inner.querySelectorAll('.cxg').forEach(e => (els[e.dataset.id] = e));
  for (const n of cxC().g)
    for (let i = 0; i < 2; i++) {
      const to = n.o[i],
        a = els[n.id],
        b = els[to];
      if (to == null || !a || !b) continue;
      const port = a.querySelectorAll('.cxo')[i];
      if (!port) continue;
      const x1 = a.offsetLeft + a.offsetWidth,
        y1 = a.offsetTop + port.offsetTop + port.offsetHeight / 2,
        x2 = b.offsetLeft,
        y2 = b.offsetTop + 22;
      const dx = Math.max(50, Math.abs(x2 - x1) * 0.5),
        back = x2 < x1 + 20;
      const d = back
        ? `M${x1},${y1} C${x1 + 90},${y1} ${x1 + 90},${Math.max(y1, y2) + 90} ${(x1 + x2) / 2},${Math.max(y1, y2) + 90} S${x2 - 90},${y2} ${x2},${y2}`
        : `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
      const kind = CX.GATE[n.t].k === 'test' ? (i ? 'no' : 'yes') : 'one';
      for (const cls of ['cxl-bg', 'cxl ' + kind]) {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        p.setAttribute('class', cls);
        svg.append(p);
      }
    }
}
let cxDrag = null;
function cxBoardEvents(board) {
  board.addEventListener('pointerdown', e => {
    const o = e.target.closest('.cxo'),
      g = e.target.closest('.cxg');
    if (o && g) {
      e.preventDefault();
      const id = +g.dataset.id,
        i = +o.dataset.i;
      cxLink = cxLink && cxLink.id === id && cxLink.i === i ? null : { id, i };
      cxSelId = id;
      sfx('click');
      cxRender();
      return;
    }
    if (!g) return;
    const n = cxNode(+g.dataset.id);
    if (!n) return;
    cxDrag = { id: n.id, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false, el: g };
    try {
      g.setPointerCapture(e.pointerId);
    } catch (_) {}
  });
  board.addEventListener('pointermove', e => {
    const d = cxDrag;
    if (!d) return;
    const dx = (e.clientX - d.sx) / cxZoom,
      dy = (e.clientY - d.sy) / cxZoom;
    if (!d.moved && Math.hypot(dx, dy) * cxZoom > 7) {
      d.moved = true;
      cxPush();
      d.el.classList.add('drag');
    }
    if (!d.moved) return;
    const n = cxNode(d.id);
    n.x = clamp(Math.round(d.ox + dx), 0, 1480);
    n.y = clamp(Math.round(d.oy + dy), 0, 920);
    d.el.style.left = n.x + 'px';
    d.el.style.top = n.y + 'px';
    cxDrawLinks();
  });
  const up = () => {
    const d = cxDrag;
    if (!d) return;
    cxDrag = null;
    if (d.moved) {
      d.el.classList.remove('drag');
      cxSave();
      return;
    }
    cxTapNode(d.id);
  };
  board.addEventListener('pointerup', up);
  board.addEventListener('pointercancel', () => {
    if (cxDrag && cxDrag.moved) cxSave();
    if (cxDrag) cxDrag.el.classList.remove('drag');
    cxDrag = null;
  });
  board.addEventListener('click', e => {
    if (e.target.closest('.cxg')) return;
    if (cxLink) cxLink = null;
    else cxSelId = null;
    cxRender();
  });
}
function cxTapNode(id) {
  if (cxLink) {
    const from = cxNode(cxLink.id),
      to = cxNode(id);
    if (from && to && to.id !== from.id && to.t !== 'start') {
      cxPush();
      from.o[cxLink.i] = id;
      cxLink = null;
      cxSelId = from.id;
      sfx('sring');
      cxSave(true);
      return;
    }
    const h = $('#cxghint');
    if (h)
      h.textContent =
        to && to.t === 'start'
          ? 'Aucun fil ne peut arriver sur 🚀 Départ.'
          : 'Choisis une autre porte que celle de départ du fil.';
    return;
  }
  cxSelId = id;
  sfx('click');
  cxRender();
}
function cxAddGate(t) {
  const C = cxC();
  if (C.g.length >= CX.CAP.gates) {
    const h = $('#cxghint');
    if (h) h.textContent = CX.CAP.gates + ' portes au maximum !';
    return;
  }
  cxPush();
  const id = Math.max(0, ...C.g.map(n => n.id)) + 1,
    D = CX.GATE[t],
    a = {};
  (D.p || []).forEach(P => {
    if (P[2] === 'clause') a.c = { s: 'see', r: 400, f: 'all', not: false };
    else a[P[0]] = P[3];
  });
  let from = null,
    fi = 0;
  const sel = cxNode(cxSelId);
  if (cxLink) {
    from = cxNode(cxLink.id);
    fi = cxLink.i;
  } else if (sel && CX.GATE[sel.t].k !== 'end') {
    const no = CX.GATE[sel.t].k === 'test' ? 2 : 1;
    for (let i = 0; i < no; i++)
      if (sel.o[i] == null) {
        from = sel;
        fi = i;
        break;
      }
  }
  let x, y;
  if (from) {
    x = from.x + 200;
    y = from.y + (fi ? 110 : 0);
  } else {
    const b = $('#cxboard');
    x = b ? (b.scrollLeft + b.clientWidth / 2) / cxZoom - 80 : 300;
    y = b ? (b.scrollTop + b.clientHeight / 3) / cxZoom : 200;
  }
  for (let k = 0; k < 30 && C.g.some(n => Math.abs(n.x - x) < 150 && Math.abs(n.y - y) < 70); k++)
    y += 80;
  const n = cxGateNew(id, t, clamp(x, 0, 1480), clamp(y, 0, 920), a);
  C.g.push(n);
  if (from) from.o[fi] = id;
  cxLink = null;
  cxSelId = id;
  sfx('pop');
  cxSave(true);
  const el = document.querySelector('.cxg[data-id="' + id + '"]');
  if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function cxParamUI(n, P) {
  const [k, lab, ty, def] = P,
    a = n.a,
    wrap = cxEl('label', 'cxp');
  if (a[k] == null && ty !== 'clause') a[k] = def;
  if (lab) wrap.append(cxEl('span', 'cxl', lab));
  const set = v => {
    cxPush();
    a[k] =
      ty === 'text' ||
      ty === 'sym' ||
      ty === 'tg' ||
      ty === 'imp' ||
      ty === 'filt' ||
      ty === 'fate' ||
      ty === 'fateg'
        ? v
        : cxNumOr(v);
    cxSave(true);
  };
  if (ty === 'clause') return cxClauseUI(n);
  if (ty === 'text') {
    const t = cxEl('input', 'cxt');
    t.type = 'text';
    t.maxLength = 20;
    t.value = a[k];
    t.addEventListener('change', () => set(t.value.slice(0, 20)));
    wrap.append(t);
    return wrap;
  }
  wrap.append(cxSelect(CX_PT[ty] ? CX_PT[ty]() : ty, a[k], set));
  return wrap;
}
function cxClauseUI(n) {
  const a = n.a;
  if (!a.c) a.c = { s: 'see', r: 400, f: 'all', not: false };
  const c = a.c,
    box = cxEl('div', 'cxcl'),
    ch = f => {
      cxPush();
      f();
      cxSave(true);
    };
  box.append(
    cxB(
      'cxnot' + (c.not ? ' on' : ''),
      'NON',
      () => ch(() => (c.not = !c.not)),
      'Inverser la question'
    )
  );
  box.append(
    cxSelect({ 'Oui / non': Object.entries(CX.BOOL), Nombres: Object.entries(CX.NUM) }, c.s, v =>
      ch(() => {
        c.s = v;
        if (CX.NUM[v] && c.cmp == null) {
          c.cmp = '>';
          c.v = 0;
        }
      })
    )
  );
  if (CX.RANGED[c.s])
    box.append(
      cxSelect(
        [60, 110, 150, 250, 400, 600, 900, 1500].map(x => [x, x + ' px']),
        c.r || (c.s === 'near' ? 250 : c.s === 'spell' ? 150 : 400),
        v => ch(() => (c.r = Number(v)))
      )
    );
  if (c.s === 'see' || c.s === 'near')
    box.append(cxSelect(CX.FILT, c.f || 'all', v => ch(() => (c.f = v))));
  if (CX.NUM[c.s]) {
    box.append(cxSelect(CX.CMP, c.cmp || '>', v => ch(() => (c.cmp = v)), 'cxcmp'));
    const i = cxEl('input', 'cxn');
    i.type = 'number';
    i.step = 'any';
    i.value = c.v != null ? c.v : 0;
    i.addEventListener('change', () =>
      ch(() => (c.v = clamp(Number(i.value) || 0, -99999, 99999)))
    );
    box.append(i);
  }
  return box;
}
function cxRenderInsp() {
  const box = $('#cxinsp');
  if (!box) return;
  box.textContent = '';
  const n = cxNode(cxSelId);
  if (!n) {
    box.append(
      cxEl('b', null, '👆 Touche une porte pour la régler.'),
      cxEl(
        'p',
        'small',
        'Astuce : touche une porte du chemin, puis une porte de la liste : la nouvelle se place juste après, déjà reliée. Glisse une porte pour la déplacer.'
      )
    );
    return;
  }
  const D = CX.GATE[n.t],
    C = cxC();
  const h = cxEl('div', 'cxih k-' + D.k);
  h.append(cxEl('span', 'ic', D.ic), cxEl('b', null, D.n));
  box.append(h);
  box.append(cxEl('p', 'small', D.d));
  (D.p || []).forEach(P => box.append(cxParamUI(n, P)));
  const outs =
    D.k === 'test'
      ? ['✔ Si oui, la balle va à', '✖ Sinon, elle va à']
      : D.k === 'end'
        ? []
        : ['Ensuite, la balle va à'];
  outs.forEach((l, i) => {
    const r = cxEl('div', 'cxorow'),
      to = cxNode(n.o[i]);
    r.append(
      cxEl('span', 'cxl', l),
      cxEl(
        'b',
        null,
        to
          ? CX.GATE[to.t].ic + ' ' + CX.GATE[to.t].n
          : '— rien (elle continue comme une balle normale)'
      )
    );
    r.append(
      cxB(
        'cxmini',
        cxLink && cxLink.id === n.id && cxLink.i === i ? '… touche une porte' : '🔗 Relier',
        () => {
          cxLink = { id: n.id, i };
          cxRender();
        }
      )
    );
    if (to)
      r.append(
        cxB('cxmini', '✂ Couper', () => {
          cxPush();
          n.o[i] = null;
          sfx('remove');
          cxSave(true);
        })
      );
    box.append(r);
  });
  if (n.t !== 'start') {
    const r = cxEl('div', 'cxrowb');
    r.append(
      cxB('cxmini', '⧉ Dupliquer', () => {
        if (C.g.length >= CX.CAP.gates) return;
        cxPush();
        const id = Math.max(0, ...C.g.map(m => m.id)) + 1,
          m = cxGateNew(
            id,
            n.t,
            clamp(n.x + 30, 0, 1480),
            clamp(n.y + 90, 0, 920),
            JSON.parse(JSON.stringify(n.a))
          );
        C.g.push(m);
        cxSelId = id;
        sfx('pop');
        cxSave(true);
      })
    );
    r.append(
      cxB('cxmini danger', '🗑 Supprimer', () => {
        cxPush();
        const nx = CX.GATE[n.t].k !== 'test' ? n.o[0] : null; // the wires that came in go on to the next gate
        for (const m of C.g)
          m.o = m.o.map(v => (v === n.id ? (nx != null && nx !== m.id ? nx : null) : v));
        C.g = C.g.filter(m => m !== n);
        cxSelId = null;
        sfx('remove');
        cxSave(true);
      })
    );
    box.append(r);
  }
}

/* --- le guide --- */
const cxChain = (...g) =>
  '<div class="cxchain">' +
  g
    .map(t => {
      const [k, x] = Array.isArray(t) ? t : [t, ''];
      const D = CX.GATE[k];
      return (
        '<span class="cxc k-' +
        D.k +
        '">' +
        D.ic +
        ' ' +
        D.n +
        (x ? ' <i>' + x + '</i>' : '') +
        '</span>'
      );
    })
    .join('<span class="cxarr">→</span>') +
  '</div>';
const cxList = k =>
  '<ul class="cxglist">' +
  Object.keys(CX.GATE)
    .filter(t => CX.GATE[t].k === k || (k === 'do' && CX.GATE[t].k === 'end'))
    .map(
      t =>
        '<li><span class="cxc k-' +
        CX.GATE[t].k +
        '">' +
        CX.GATE[t].ic +
        ' ' +
        CX.GATE[t].n +
        '</span> ' +
        CX.GATE[t].d +
        '</li>'
    )
    .join('') +
  '</ul>';
const CX_GUIDE = () => [
  [
    '📕 Le Codex, c’est quoi ?',
    '<p>Le Codex Interdit est un <b>second cercle magique</b>, rien qu’à lui. Dans ton grimoire, tu choisis avec quel cercle tu joues : <b>le cercle normal</b> ou <b>le cercle du Codex</b>. Jamais les deux à la fois : les effets ne se mélangent pas.</p><p>Avec le Codex, tu ne poses pas seulement des dessins : tu construis le <b>chemin</b> que va suivre ta balle. Elle peut attendre, viser, se diviser, se transformer en flamme puis en flocon… comme une petite machine magique.</p><p>Le Codex a trois pages : <b>⭕ Cercle</b> (dessins et tir), <b>🚪 Portes</b> (le chemin), et ce <b>📖 Guide</b>. Les <b>✨ Exemples</b> sont prêts à charger.</p>',
  ],
  [
    '⭕ Le cercle et le tir',
    '<p>Pose <b>2 dessins à effet</b> dans le cercle du Codex, <b>un seul de chaque</b>. <b>Toutes tes balles gardent ces deux effets</b>, même quand elles se divisent ou se transforment. Les dessins qui ajoutent des balles (Cœur, Petits ronds, Œuf) n’y vont pas : c’est le réglage du tir qui choisit le nombre de balles. La magie y est <b>gratuite</b> : pas de jauge de magie. En échange, le Codex recharge un peu plus lentement, et ta baguette chauffe toujours (attention à l’explosion !).</p><ul><li><b>Nombre de balles</b> : de 1 à 7 balles en éventail. <b>Écart</b> : la largeur de l’éventail (ou tout autour).</li><li><b>Rafale</b> : plusieurs tirs d’affilée, avec le temps choisi entre deux tirs.</li><li><b>Direction</b> : vers ta visée, en cloche, vers le ciel, derrière toi, ou en pluie qui tombe du ciel sur ta visée.</li><li><b>Taille</b> et <b>vitesse</b> des balles.</li></ul><p>Plus il y a de balles, moins chacune fait mal. Le petit dessin au-dessus des réglages montre ton tir.</p>',
  ],
  [
    '🚪 Le chemin de portes',
    '<p>Chaque balle part de la porte <b>🚀 Départ</b> et suit les <b>fils</b> de porte en porte. Quand un fil s’arrête, la balle continue comme une balle normale.</p>' +
      cxChain('start', ['wait', '0,3 s'], ['home', '2 s'], 'end') +
      '<p>Ici : la balle vole 0,3 seconde, poursuit le monstre le plus proche pendant 2 secondes, puis explose.</p><ul><li><b>Ajouter</b> : touche une porte du chemin, puis une porte de la liste. Elle se met juste après, déjà reliée.</li><li><b>Relier</b> : touche le petit rond à droite d’une porte, puis la porte d’arrivée. Un fil peut revenir en arrière : c’est une boucle !</li><li><b>Déplacer</b> : glisse la porte. <b>Régler, couper, supprimer</b> : dans le panneau de la porte choisie.</li><li>Tu t’es trompé ? <b>↶ Annuler</b>.</li></ul><p>Les couleurs : <span class="cxc k-wait">bleu = attendre</span> <span class="cxc k-test">violet = choisir</span> <span class="cxc k-do">vert = transformer</span> <span class="cxc k-end">rouge = finir</span></p>',
  ],
  [
    '⏳ Les portes qui attendent',
    '<p>La balle reste sur la porte (en continuant de voler) jusqu’à ce que la chose arrive. Pendant ce temps, son icône flotte au-dessus d’elle.</p>' +
      cxList('wait'),
  ],
  [
    '❓ Choisir un chemin',
    '<p>Ces portes ont <b>deux sorties</b> : <b style="color:#7dffa8">✔ oui</b> et <b style="color:#ff8a8a">✖ non</b>. La balle prend l’une ou l’autre.</p>' +
      cxList('test') +
      '<p><b>Faire une boucle</b> : relie la sortie ✔ d’un 🔁 Compteur vers une porte d’avant. La balle refait le tour plusieurs fois, puis sort par ✖.</p>' +
      cxChain(['hit', 'rebondir'], ['count', '3 fois'], ['aim', '✔ → retour']),
  ],
  [
    '🪄 Transformer et finir',
    '<p>Ces portes changent la balle tout de suite, puis elle passe à la suivante.</p>' +
      cxList('do'),
  ],
  [
    '✦ Le bouton ✦',
    '<p>En combat, appuie sur <b>✦</b> (le bouton étoile, la touche <b>E</b> ou le <b>clic droit</b>). Toutes tes balles qui attendent sur une porte <b>✦ Bouton</b> passent à la porte suivante en même temps.</p>' +
      cxChain(['speed', 'lente'], 'call', ['burst', 'Bombe'], 'end') +
      '<p>Une bombe télécommandée ! Si ton cercle du Codex a un dessin Bouclier, ✦ lève aussi ton bouclier.</p>',
  ],
  [
    '💡 Astuces et limites',
    '<ul><li>Chaque balle a sa propre mémoire : ses compteurs, et « le monstre touché » (le dernier monstre touché ou vu par une porte 👀).</li><li>Une balle qui se divise donne des copies qui continuent le même chemin. On peut se diviser 4 fois de suite au maximum.</li><li><b>12 dessins par balle au plus</b>, les 2 dessins du cercle compris, et chaque dessin une seule fois : au-delà, « Ajouter un dessin » ne change plus rien à la balle.</li><li><b>Au moins ' +
      CX_CAPMIN +
      ' balles du Codex en même temps, et jusqu’à ' +
      CX_CAPMAX +
      '</b> si ton appareil tient le coup : la limite grandit toute seule quand le jeu reste fluide, et redescend s’il ralentit. Et ' +
      CX.CAP.cast +
      ' balles par tir au plus (divisions comprises). À la limite, ta plus vieille balle disparaît pour laisser la place à la nouvelle, et une balle qui se divise ne fait plus de copies.</li><li>Au plus ' +
      CX.CAP.gates +
      ' portes dans le chemin.</li><li>Une balle passe au plus 12 portes d’un coup : une boucle sans porte qui attend ne bloque jamais le jeu.</li><li>Une balle qui attend ne disparaît pas de vieillesse (jusqu’à 20 secondes).</li></ul>',
  ],
];
function cxRenderGuide() {
  const v = $('#cxv-guide'),
    P = CX_GUIDE();
  cxGuideP = clamp(cxGuideP, 0, P.length - 1);
  v.textContent = '';
  const nav = cxEl('div', 'cxgnav');
  P.forEach((p, i) =>
    nav.append(
      cxB(
        'cxpg' + (i === cxGuideP ? ' on' : ''),
        p[0].split(' ')[0],
        () => {
          cxGuideP = i;
          sfx('page');
          cxRender();
        },
        p[0]
      )
    )
  );
  const page = cxEl('article', 'cxpage');
  page.append(cxEl('h3', null, P[cxGuideP][0]));
  const body = cxEl('div');
  body.innerHTML = P[cxGuideP][1];
  page.append(body);
  const foot = cxEl('div', 'cxgfoot');
  const pb = cxB('btn', '◂ Page d’avant', () => {
    cxGuideP--;
    sfx('page');
    cxRender();
  });
  pb.disabled = !cxGuideP;
  const nb = cxB('btn', 'Page suivante ▸', () => {
    cxGuideP++;
    sfx('page');
    cxRender();
  });
  nb.disabled = cxGuideP >= P.length - 1;
  foot.append(
    pb,
    cxEl('span', 'small', cxGuideP + 1 + ' / ' + P.length),
    nb,
    cxB('btn leather', '🎓 Revoir le tuto', () => cxTut(0))
  );
  v.append(nav, page, foot);
}

/* --- les sorts d'exemple --- */
function cxMk(chain, extra) {
  // chain: list of [type, params] linked one after the other; extra(g) can add branches
  const g = [cxGateNew(1, 'start', 40, 200)];
  chain.forEach(([t, a], i) => {
    g.push(cxGateNew(i + 2, t, 40 + (i + 1) * 200, 200, a || {}));
    g[i].o[0] = i + 2;
  });
  if (extra) extra(g);
  return g;
}
const CX_EX = [
  {
    n: 'Fusée chercheuse',
    ic: '🚀',
    d: 'Une flèche de feu qui poursuit le monstre le plus proche.',
    l: ['arrow', 'flame'],
    sh: {},
    g: () =>
      cxMk([
        ['wait', { v: 0.2 }],
        ['home', { t: 'near', k: 6, v: 3 }],
        ['end', { k: 'boum' }],
      ]),
  },
  {
    n: 'Feu d’artifice',
    ic: '🎆',
    d: 'Tirée en cloche, l’étoile éclate en 8 flammes tout en haut de sa course.',
    l: ['star'],
    sh: { dir: 'lob' },
    g: () =>
      cxMk([
        ['weight', { v: 1200 }],
        ['top'],
        ['split', { v: 8, d: 360 }],
        ['weight', { v: 0 }],
        ['become', { k: 'flame' }],
        ['wait', { v: 0.6 }],
        ['end', { k: 'boum' }],
      ]),
  },
  {
    n: 'Boomerang',
    ic: '🪃',
    d: 'Le parpaing transperce tout, puis revient vers toi.',
    l: ['square'],
    sh: { spd: 1.3 },
    g: () =>
      cxMk([
        ['fate', { k: 'pierce' }],
        ['wait', { v: 0.5 }],
        ['home', { t: 'mage', k: 12, v: 2 }],
        ['end', { k: 'pouf' }],
      ]),
  },
  {
    n: 'Bombe télécommandée',
    ic: '💣',
    d: 'Une bulle flotte doucement… et explose quand tu appuies sur ✦.',
    l: ['bubble'],
    sh: {},
    g: () =>
      cxMk([
        ['weight', { v: 0 }],
        ['speed', { v: 200 }],
        ['call'],
        ['burst', { k: 'bomb' }],
        ['end', { k: 'pouf' }],
      ]),
  },
  {
    n: 'Ricochets',
    ic: '🏓',
    d: 'La flèche rebondit sur 4 monstres, en visant chaque fois le plus proche pas encore touché.',
    l: ['arrow'],
    sh: {},
    g: () =>
      cxMk(
        [
          ['hit', { k: 'bounce' }],
          ['count', { v: 4 }],
          ['aim', { t: 'fresh' }],
        ],
        g => {
          g.push(cxGateNew(5, 'end', 640, 340, { k: 'boum' }));
          g[2].o[1] = 5;
          g[3].o[0] = 2;
          g[3].y = 40;
        }
      ),
  },
  {
    n: 'Flocons gardiens',
    ic: '🌀',
    d: 'Trois flocons tournent autour de toi pendant 5 secondes et gèlent ceux qui approchent.',
    l: ['snow'],
    sh: { n: 3, spr: 360 },
    g: () =>
      cxMk([
        ['fate', { k: 'pierce' }],
        ['orbit', { t: 'mage', v: 100, k: 1, d: 5 }],
        ['end', { k: 'pouf' }],
      ]),
  },
  {
    n: 'Métamorphe',
    ic: '🦎',
    d: 'La balle de feu se transforme en plein vol : elle devient flocon, puis éclair, sans jamais perdre sa flamme.',
    l: ['flame'],
    sh: {},
    g: () =>
      cxMk([
        ['wait', { v: 0.4 }],
        ['become', { k: 'snow' }],
        ['wait', { v: 0.4 }],
        ['become', { k: 'bolt' }],
      ]),
  },
  {
    n: 'Pluie d’étoiles',
    ic: '🌧',
    d: '5 étoiles tombent du ciel sur ta visée et éclatent en touchant le sol.',
    l: ['star'],
    sh: { n: 5, spr: 120, dir: 'rain', size: 0.75 },
    g: () =>
      cxMk([
        ['ground', { k: 'bounce' }],
        ['split', { v: 3, d: 120 }],
        ['wait', { v: 0.4 }],
        ['end', { k: 'boum' }],
      ]),
  },
  {
    n: 'Mitraillette',
    ic: '🔫',
    d: 'Une rafale de 5 petites flèches rapides qui virent vers les monstres.',
    l: ['arrow'],
    sh: { b: 5, gap: 0.08, size: 0.75, spd: 1.3 },
    g: () =>
      cxMk([
        ['wait', { v: 0.1 }],
        ['home', { t: 'near', k: 25, v: 1 }],
      ]),
  },
  {
    n: 'Pile ou face',
    ic: '🎲',
    d: 'Une chance sur deux : l’étoile devient flamme… ou flocon !',
    l: ['star'],
    sh: {},
    g: () =>
      cxMk(
        [
          ['wait', { v: 0.3 }],
          ['dice', { v: 50 }],
          ['become', { k: 'flame' }],
        ],
        g => {
          g.push(cxGateNew(5, 'become', 640, 330, { k: 'snow' }));
          g[2].o[1] = 5;
        }
      ),
  },
  {
    n: 'Pieuvre collante',
    ic: '🐙',
    d: 'La bulle se colle au premier monstre, puis lâche 5 éclairs tout autour.',
    l: ['bubble'],
    sh: {},
    g: () =>
      cxMk([
        ['hit', { k: 'stick' }],
        ['wait', { v: 1 }],
        ['split', { v: 5, d: 360 }],
        ['become', { k: 'bolt' }],
        ['wait', { v: 0.3 }],
        ['end', { k: 'boum' }],
      ]),
  },
];
function cxRenderEx() {
  const v = $('#cxv-ex');
  v.textContent = '';
  v.append(
    cxEl(
      'p',
      'small',
      'Charge un sort, essaie-le en combat, puis change ce que tu veux dans le cercle et les portes !'
    )
  );
  const grid = cxEl('div', 'cxexs');
  CX_EX.forEach((ex, i) => {
    const c = cxEl('div', 'cxex');
    const h = cxEl('div', 'cxexh');
    h.append(cxEl('span', 'ic', ex.ic), cxEl('b', null, ex.n));
    c.append(h, cxEl('p', 'small', ex.d));
    const chain = cxEl('div', 'cxexc');
    chain.innerHTML = cxChain(
      ...ex
        .g()
        .slice(1)
        .map(n => n.t)
    );
    c.append(chain);
    const ic = cxEl('div', 'cxexi');
    ex.l.forEach(k => ic.append(icon(k, 22, CW().dark)));
    c.append(ic);
    if (cxExAsk === i) {
      const r = cxEl('div', 'cxrowb');
      r.append(
        cxEl('span', 'small', 'Ça remplace ton Codex actuel.'),
        cxB('btn primary', 'Oui, charger', () => {
          const w = cxW();
          cxPush();
          w.cxc = cxCleanC({ l: ex.l, sh: Object.assign(cxShot(), ex.sh), g: ex.g() });
          w.circ = 'codex';
          cxExAsk = -1;
          cxSelId = null;
          cxLink = null;
          saveW(w);
          renderCircSel();
          sfx('sring');
          cxShow('gates');
          const hn = $('#cxghint');
          if (hn)
            hn.textContent =
              '« ' + ex.n + ' » est chargé, et le cercle du Codex est choisi. Bonne magie !';
        }),
        cxB('btn', 'Non', () => {
          cxExAsk = -1;
          cxRender();
        })
      );
      c.append(r);
    } else
      c.append(
        cxB('btn leather', '✨ Charger', () => {
          cxExAsk = i;
          sfx('click');
          cxRender();
        })
      );
    grid.append(c);
  });
  v.append(grid);
}

/* --- ouverture, onglets, tuto --- */
function cxRender() {
  if (!cxOpen) return;
  document
    .querySelectorAll('#cxtabs button')
    .forEach(b => b.classList.toggle('on', b.dataset.v === cxView));
  for (const k of ['circ', 'gates', 'guide', 'ex']) $('#cxv-' + k).hidden = k !== cxView;
  if (cxView !== 'gates') cxClearAsk = false;
  if (cxView === 'circ') cxRenderCirc();
  else if (cxView === 'gates') cxRenderGates();
  else if (cxView === 'guide') cxRenderGuide();
  else cxRenderEx();
}
function cxShow(v) {
  cxView = v;
  cxLink = null;
  cxRender();
}
function cxLoop(t) {
  if (!cxOpen) return;
  const cv = $('#cxcv');
  if (cv && !$('#cxv-circ').hidden) {
    const c = cv.getContext('2d'),
      w = CW(),
      R = cv.width * 0.36;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.width);
    const g = c.createRadialGradient(
      cv.width / 2,
      cv.width / 2,
      0,
      cv.width / 2,
      cv.width / 2,
      cv.width / 2
    );
    g.addColorStop(0, 'rgba(176,77,255,.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, cv.width, cv.width);
    c.translate(cv.width / 2, cv.width / 2);
    drawCircle(c, R, w.cxc.l, 0, t / 1000, 1, true, w.dark, 0.2);
    drawCodexRing(c, R, t / 1000, cxGates(w) + 6);
  }
  requestAnimationFrame(cxLoop);
}
function openCodex() {
  if (!codexUnlocked() || cxOpen) return;
  cxOpen = true;
  cxW();
  const ov = $('#cxov'),
    tome = $('#cxtome');
  ov.hidden = false;
  cxLink = null;
  cxExAsk = -1;
  cxRender();
  requestAnimationFrame(cxLoop);
  const tut = () => {
    if (cxOpen && !store.get('sw_cxtut', 0)) cxTut(0);
  };
  if (reduceMo.matches || !tome.animate) {
    tut();
    setTimeout(() => $('#cxclose').focus(), 30);
    return;
  }
  tome.classList.remove('opening');
  tome.classList.add('shut');
  ov.animate([{ background: 'rgba(8,2,20,0)' }, { background: 'rgba(8,2,20,.82)' }], {
    duration: 400,
  });
  sfx('whoosh');
  tome.animate(
    [
      { transform: 'translateY(40px) scale(.25) rotate(-12deg)', opacity: 0 },
      { transform: 'scale(1.04) rotate(1deg)', opacity: 1, offset: 0.7 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }
  ).onfinish = () => {
    if (!cxOpen) return;
    void tome.offsetWidth;
    tome.classList.add('opening');
    sfx('page');
    setTimeout(() => sfx('sring'), 350);
    setTimeout(() => {
      tome.classList.remove('shut', 'opening');
      $('#cxclose').focus();
      tut();
    }, 1250);
  };
}
function closeCodex() {
  if (!cxOpen) return;
  cxOpen = false;
  cxTutEnd();
  cxDrag = null;
  const ov = $('#cxov'),
    tome = $('#cxtome'),
    done = () => {
      if (!cxOpen) {
        ov.hidden = true;
        tome.classList.remove('shut', 'opening');
      }
    };
  if (!reduceMo.matches && tome.animate)
    tome.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'scale(.85) translateY(30px)', opacity: 0 },
      ],
      { duration: 200, easing: 'ease-in' }
    ).onfinish = done;
  else done();
  sfx('click');
  renderWizard();
  const t = $('#codextab');
  if (t && t.focus) t.focus();
}
const CX_TUT = [
  {
    v: 'circ',
    s: null,
    t: 'Bienvenue dans le Codex Interdit ! 📕',
    d: 'C’est un second cercle magique, rien qu’à toi. Avec lui, tes balles suivent un chemin et changent en plein vol. Je te fais visiter ?',
  },
  {
    v: 'circ',
    s: '#cxmode',
    t: 'Choisis ton cercle',
    d: 'Ici, tu choisis avec quel cercle tu joues : le cercle normal ou celui du Codex. Jamais les deux en même temps.',
  },
  {
    v: 'circ',
    s: '#cxdraws',
    t: 'Les dessins du Codex',
    d: 'Choisis 2 dessins à effet, un seul de chaque. La magie est gratuite, et toutes tes balles garderont ces deux effets !',
  },
  {
    v: 'circ',
    s: '#cxshot',
    t: 'Règle ton tir',
    d: 'Combien de balles, une rafale ou pas, la direction de départ, la taille et la vitesse. Le petit dessin montre ton tir.',
  },
  {
    v: 'gates',
    s: '#cxboard',
    t: 'Le chemin de portes',
    d: 'Ta balle part du 🚀 Départ et suit les fils de porte en porte. À chaque porte, elle attend, choisit un chemin ou se transforme.',
  },
  {
    v: 'gates',
    s: '#cxgpal',
    t: 'Ajouter une porte',
    d: 'Touche une porte du chemin, puis une porte de cette liste : elle se met juste après, déjà reliée. Pour relier à la main : le petit rond à droite d’une porte, puis la porte d’arrivée.',
  },
  {
    v: 'gates',
    s: '#cxinsp',
    t: 'Régler une porte',
    d: 'La porte choisie se règle ici : durée, cible, dessin… Tu peux aussi couper un fil, la dupliquer ou la supprimer.',
  },
  {
    v: 'gates',
    s: '#cxboard',
    t: 'Les limites',
    d:
      'Une balle garde 12 dessins au plus (les 2 du cercle compris) : au-delà, « Ajouter un dessin » ne fait plus rien. Et tu as ' +
      CX_CAPMIN +
      ' balles du Codex en même temps (jusqu’à ' +
      CX_CAPMAX +
      ' si ton appareil est assez rapide) : au-delà, la plus vieille disparaît pour laisser la place. Tout est rappelé dans le Guide, page 💡.',
  },
  {
    v: 'guide',
    s: '.cxpage',
    t: 'Le Guide',
    d: 'Tout est expliqué ici, porte par porte. En combat, le bouton ✦ (touche E ou clic droit) réveille les balles qui attendent sur une porte ✦.',
  },
  {
    v: 'ex',
    s: '.cxexs',
    t: 'Pas d’idée ?',
    d: 'Charge un sort d’exemple, essaie-le, puis change ce que tu veux. Bonne magie !',
  },
];
function cxTut(i) {
  cxTutI = i;
  const S = CX_TUT[i],
    box = $('#cxtut'),
    ring = $('#cxring');
  if (!S) return cxTutEnd(true);
  if (cxView !== S.v) cxShow(S.v);
  box.hidden = false;
  box.textContent = '';
  box.append(cxEl('b', null, S.t), cxEl('p', null, S.d));
  const row = cxEl('div', 'cxtutb');
  row.append(
    cxEl('span', 'small', i + 1 + ' / ' + CX_TUT.length),
    cxB('btn', 'Passer', () => cxTutEnd(true))
  );
  if (i) row.append(cxB('btn', '◂', () => cxTut(i - 1)));
  row.append(
    cxB('btn primary', i === CX_TUT.length - 1 ? 'C’est parti !' : 'Suivant ▸', () => {
      sfx('click');
      cxTut(i + 1);
    })
  );
  box.append(row);
  const tg = S.s ? document.querySelector(S.s) : null;
  if (tg && tg.scrollIntoView) tg.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  requestAnimationFrame(cxTutPlace);
  setTimeout(() => {
    const b = box.querySelector('.btn.primary');
    if (b) b.focus();
  }, 30);
}
function cxTutPlace() {
  const S = CX_TUT[cxTutI],
    box = $('#cxtut'),
    ring = $('#cxring'),
    tome = $('#cxtome');
  if (!S || box.hidden) return;
  const tr = tome.getBoundingClientRect(),
    el = S.s ? document.querySelector(S.s) : null,
    bw = Math.min(380, tr.width - 24);
  box.style.width = bw + 'px';
  if (!el) {
    ring.hidden = true;
    box.style.left = (tr.width - bw) / 2 + 'px';
    box.style.top = tr.height * 0.32 + 'px';
    return;
  }
  const r = el.getBoundingClientRect(),
    x = r.left - tr.left,
    y = r.top - tr.top,
    h = Math.min(r.height, tr.height - y - 8);
  ring.hidden = false;
  Object.assign(ring.style, {
    left: x - 6 + 'px',
    top: y - 6 + 'px',
    width: r.width + 12 + 'px',
    height: h + 12 + 'px',
  });
  const bh = box.offsetHeight;
  let by = y + h + 16;
  if (by + bh > tr.height - 8) by = y - bh - 16;
  if (by < 8) by = Math.max(8, Math.min(tr.height - bh - 8, y + 20));
  box.style.left = clamp(x + r.width / 2 - bw / 2, 8, tr.width - bw - 8) + 'px';
  box.style.top = by + 'px';
}
function cxTutEnd(done) {
  cxTutI = -1;
  const b = $('#cxtut'),
    r = $('#cxring');
  if (b) b.hidden = true;
  if (r) r.hidden = true;
  if (done) store.set('sw_cxtut', 1);
}
document.addEventListener(
  'scroll',
  () => {
    if (cxTutI >= 0) cxTutPlace();
  },
  true
);
addEventListener('resize', () => {
  if (BG_.on && BG_.g && BG_.g.portrait) bgLayout();
  if (cxTutI >= 0) cxTutPlace();
  if (cxOpen && cxView === 'gates') cxDrawLinks();
});
// the circle choice on the left page of the grimoire, and the Codex tab
function renderCircSel() {
  const ok = codexUnlocked(),
    box = $('#circsel'),
    w = CW();
  if (box) {
    box.hidden = !ok;
    box
      .querySelectorAll('.segb')
      .forEach(b => b.classList.toggle('on', b.dataset.c === (w.circ || 'normal')));
    $('#circnote').textContent =
      w.circ === 'codex'
        ? 'Tu tires avec le cercle du Codex (règle-le dans 📕 Codex). Le cercle ci-dessous attend.'
        : '';
  }
  $('#circlebox').classList.toggle('asleep', ok && w.circ === 'codex');
  GSPELL.update();
}
function renderCodex() {
  const tab = $('#codextab');
  if (tab) tab.hidden = !codexUnlocked();
  renderCircSel();
}
document.querySelectorAll('#circsel .segb').forEach(b =>
  b.addEventListener('click', () => {
    const w = CW();
    w.circ = b.dataset.c;
    cxW();
    saveW(w);
    sfx(w.circ === 'codex' ? 'sring' : 'click');
    renderCircSel();
  })
);
document.querySelectorAll('#cxtabs button').forEach(b =>
  b.addEventListener('click', () => {
    cxTutEnd();
    sfx('page');
    cxShow(b.dataset.v);
  })
);
$('#cxclose').addEventListener('click', closeCodex);
$('#cxov').addEventListener('pointerdown', e => {
  if (e.target === $('#cxov')) closeCodex();
});
function renderGrim() {
  const el = $('#grim');
  el.textContent = '';
  grimoire.forEach((g, i) => {
    const c = document.createElement('div');
    c.className = 'chip' + (g.d ? ' dk' : '');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = g.n + (g.d ? ' (noir)' : '');
    b.addEventListener('click', () => {
      const w = CW();
      w.layers = cleanL(g.l);
      w.saw = clamp(Number(g.s) || 0, 0, 3);
      w.dark = !!g.d;
      const lost = dropLocked(w);
      saveW(w);
      renderWizard();
      if (lost) {
        $('#hint').textContent =
          lost + ' dessin(s) de ce sort ne sont pas encore débloqués : ils ont été retirés.';
        return;
      }
      $('#hint').textContent = 'Sort « ' + g.n + ' » chargé pour ' + wName(w) + '.';
    });
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'x';
    x.textContent = '✕';
    x.setAttribute('aria-label', 'Supprimer ' + g.n);
    x.addEventListener('click', () => {
      grimoire.splice(i, 1);
      store.set('sw_grim2', grimoire);
      renderGrim();
    });
    c.append(b, x);
    el.append(c);
  });
}
$('#save').addEventListener('click', () => {
  const w = CW(),
    n = $('#spellname').value.trim() || 'Sort n°' + (grimoire.length + 1);
  grimoire.push({ n, l: w.layers.slice(), s: w.saw, d: w.dark });
  store.set('sw_grim2', grimoire);
  $('#spellname').value = '';
  renderGrim();
});
$('#undo').addEventListener('click', () => {
  const w = CW();
  if (w.layers.length) w.layers.pop();
  else if (w.saw) w.saw--;
  changed();
});
$('#clear').addEventListener('click', () => {
  const w = CW();
  w.layers = [];
  w.saw = 0;
  changed();
});
const ROBES = ['#6b4cff', '#e0457b', '#2bb673', '#f08a24', '#2a9df4', '#8d5b3a'];
ROBES.forEach(c => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'robe';
  b.dataset.c = c;
  b.style.background = c;
  b.setAttribute('aria-label', 'Couleur ' + c);
  b.addEventListener('click', () => {
    const w = CW();
    w.robe = c;
    w[w.dark ? 'dskin' : 'skin'] = null;
    saveW(w);
    renderWizard();
  });
  $('#robes').append(b);
});
// the robes won in the bonus challenges (v4.6)
for (const k in SKINS) {
  if (SKINS[k].egg) continue;
  const S = SKINS[k],
    B = BONUS.find(x => x.skin === k),
    b = document.createElement('button');
  b.type = 'button';
  b.className = 'robe skin';
  b.dataset.skin = k;
  b.style.background = S.c;
  b.textContent = S.ic;
  b.addEventListener('click', () => {
    if (!(ADV.robes || {})[k]) {
      $('#hint').textContent =
        S.n +
        ' : gagne-la au défi bonus « ' +
        B.n +
        ' » (' +
        WORLDS[B.w].n.replace(' (stage bonus)', '').replace(' (secret)', '') +
        ').';
      sfx('shield');
      return;
    }
    const w = CW();
    w.skin = k;
    saveW(w);
    sfx('click');
    $('#hint').textContent =
      S.n +
      ' : chaque robe gagnée laisse ta baguette chauffer un peu plus (+' +
      Math.round((heatCap() - 1) * 100) +
      ' % en tout).';
    renderWizard();
  });
  $('#robes').append(b);
}
const wn = $('#wname');
wn.addEventListener('input', () => {
  CW().name = wn.value.slice(0, 14) || 'Sorcier';
  saveW(CW());
  renderTabs();
  renderReading();
  const eg = eggSkin(CW());
  if (eg && eg !== wn.egg) {
    $('#hint').textContent =
      eggInfo(CW()).ic + ' ' + eggInfo(CW()).n + ' ! Un costume secret, rien que pour toi.';
    sfx('shield');
  }
  wn.egg = eg;
});
$('#darkbtn').addEventListener('click', () => {
  const w = CW();
  if (!darkUnlocked()) {
    $('#hint').textContent =
      'Le pouvoir du mage noir se débloque en battant le Dévoreur d’Étoiles.';
    sfx('shield');
    return;
  }
  w.dark = !w.dark;
  saveW(w);
  sfx(w.dark ? 'evil' : 'win');
  renderWizard();
});
document.querySelectorAll('.tab').forEach(t =>
  t.addEventListener('click', () => {
    ed = +t.dataset.i;
    sfx('click');
    renderWizard();
  })
);
function renderTabs() {
  document.querySelectorAll('.tab').forEach(t => {
    const i = +t.dataset.i;
    t.textContent = 'Sorcier ' + (i + 1) + ' · ' + wName(WZ[i]);
    t.classList.toggle('on', i === ed);
    t.hidden = i === 1 && G.mode !== 'duel';
  });
}
function renderWands() {
  const el = $('#wandsel');
  if (!el) return;
  const w = CW();
  el.textContent = '';
  const lab = document.createElement('div');
  lab.className = 'wl';
  lab.textContent = 'Baguette · magie de tes baguettes : ' + playerMana();
  el.append(lab);
  for (const W2 of WANDS) {
    const b = document.createElement('button');
    b.type = 'button';
    const own = wandOwned(W2.id);
    b.className = 'wandb' + (w.wand === W2.id ? ' on' : '') + (own ? '' : ' lock');
    b.title = own
      ? W2.n + ' (+' + W2.mana + ' magie) : ' + W2.d
      : W2.n + ' : gagnée au niveau ' + W2.at.slice(1) + " de l'aventure";
    b.append(wandIcon(W2.id, 36));
    b.addEventListener('click', () => {
      if (!own) {
        $('#hint').textContent =
          W2.n + ' : gagne-la en finissant le niveau ' + W2.at.slice(1) + " de l'aventure.";
        sfx('shield');
        return;
      }
      w.wand = W2.id;
      saveW(w);
      sfx('click');
      $('#hint').textContent = W2.n + ' : ' + W2.d;
      renderWands();
    });
    el.append(b);
  }
}
function renderWizard() {
  const w = CW();
  if (!wandOwned(w.wand)) w.wand = 'bois';
  renderWands();
  if (document.activeElement !== wn) wn.value = w.name;
  if (!darkUnlocked()) w.dark = false;
  $('#darkbtn').textContent = !darkUnlocked()
    ? '🔒 Mage noir'
    : w.dark
      ? 'Redevenir mage blanc'
      : 'Devenir mage noir';
  $('#darkbtn').classList.toggle('lock', !darkUnlocked());
  $('#tome').classList.toggle('is-dark', w.dark);
  document.querySelectorAll('.robe').forEach(b => {
    const k = b.dataset.skin,
      own = k && (ADV.robes || {})[k];
    if (k) {
      b.classList.toggle('lock', !own);
      b.title = own ? SKINS[k].n : SKINS[k].n + ' (à gagner)';
      b.classList.toggle('on', !!own && w.skin === k);
    } else
      b.classList.toggle('on', b.dataset.c === w.robe && !(w.skin && (ADV.robes || {})[w.skin]));
  });
  renderTabs();
  buildPalette();
  renderLayers();
  renderReading();
  renderMana();
  $('#covername').textContent = wName(w);
  renderCodex();
}
// the monsters of the next wave, drawn small in the wave tab
const MOB_THUMB = {};
function mobThumb(kind) {
  kind = biomeKind(kind); // (the world's own look: fire yeti, ember bat…)
  if (MOB_THUMB[kind]) return MOB_THUMB[kind];
  const c = document.createElement('canvas'),
    big = document.createElement('canvas');
  c.width = c.height = 96;
  big.width = big.height = 288;
  MOB_THUMB[kind] = c;
  const keep = G.enemies.length,
    so = OPT.sfx,
    bossBefore = G.boss,
    bn = G.banner;
  OPT.sfx = 0;
  let e = null;
  try {
    spawnEnemy(kind);
    e = G.enemies[G.enemies.length - 1];
  } catch (_) {
  } finally {
    OPT.sfx = so;
    G.enemies.length = keep;
    G.boss = bossBefore;
    G.banner = bn;
  }
  if (!e) return c;
  const old = ctx,
    ox = e.x,
    k = Math.min(1.2, 80 / Math.max(e.w || 60, e.h || 60));
  try {
    ctx = big.getContext('2d', { willReadFrequently: true });
    const D = EK[e.kind] || {};
    e.y = D.fly ? GROUND - (e.h || 60) * 0.6 : GROUND;
    ctx.setTransform(k, 0, 0, k, 144 - ox * k, 230 - GROUND * k);
    drawEnemy(e);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // the whole monster, fitted in the picture (horns, wings, a spectre's hood…), without its soft glow and shadow
    const im = ctx.getImageData(0, 0, 288, 288),
      d = im.data;
    let x0 = 288,
      y0 = 288,
      x1 = 0,
      y1 = 0;
    for (let i = 3, n = 0; i < d.length; i += 4, n++) {
      d[i] = Math.max(0, ((d[i] - 55) * 255) / 125);
      if (d[i] > 40) {
        const x = n % 288,
          y = (n / 288) | 0;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
    if (x1 > x0 && y1 > y0) {
      ctx.putImageData(im, 0, 0);
      const w = x1 - x0 + 1,
        h = y1 - y0 + 1,
        s = Math.min(1.15, 90 / Math.max(w, h));
      c.getContext('2d').drawImage(big, x0, y0, w, h, 48 - (w * s) / 2, 93 - h * s, w * s, h * s);
    }
  } catch (_) {
  } finally {
    ctx = old;
  }
  return c;
}
function waveMobs(el, wave) {
  el.textContent = '';
  if (!wave) return;
  const cnt = new Map();
  for (const [k, n] of wave) {
    const kk = k.replace('!', '');
    cnt.set(kk, (cnt.get(kk) || 0) + n);
  }
  for (const [k, n] of cnt) {
    const row = document.createElement('span');
    row.className = 'wt-mob';
    const D = EK[biomeKind(k)] || EK[k];
    if (D && D.boss) {
      const i = document.createElement('span');
      i.className = 'wt-boss';
      i.textContent = '👑';
      row.append(i);
    } else row.append(mobThumb(k));
    const t = document.createElement('span');
    t.textContent = D && D.boss ? 'Boss' : '×' + n;
    row.append(t);
    row.title = D ? D.n : k;
    el.append(row);
  }
}
function updUI() {
  const duel = G.mode === 'duel',
    b = $('#wave'),
    adv = G.sub === 'adv',
    train = G.sub === 'train';
  document.body.classList.toggle('inmenu', G.sub === 'menu');
  $('#budget').hidden = !duel;
  document
    .querySelectorAll('#budget .segb')
    .forEach(x => x.classList.toggle('on', +x.dataset.b === G.budget));
  $('#rebuild').hidden = !train;
  $('#dummy').hidden = !train;
  b.hidden = train;
  $('#dummy').textContent = G.enemies.some(e => EK[e.kind].dummy)
    ? 'Ranger le mannequin'
    : 'Sortir le mannequin';
  const lab = $('#wavelab'),
    mobs = $('#wavemobs');
  document.body.classList.toggle('waving', adv && (G.waveActive || G.over));
  document.body.classList.toggle('lvend', levelEnding());
  document.body.classList.toggle('induel', duel);
  if (duel) {
    const s = G.duel.state;
    b.hidden = s === 'count' || s === 'fight';
    lab.textContent = s === 'end' ? 'Revanche !' : 'Lancer le duel';
    mobs.textContent = '';
  } else if (adv) {
    const n = G.level ? G.level.waves.length : 0;
    b.hidden = G.waveActive || G.over || !G.level || G.advWave >= n;
    if (!b.hidden) {
      lab.textContent = 'Vague ' + (G.advWave + 1) + ' / ' + n;
      if (G.advWave > 0 && G.nextT > 0) {
        const sm = document.createElement('small');
        sm.textContent = 'dans ' + Math.max(1, Math.ceil(G.nextT)) + ' s';
        lab.append(sm);
      }
      waveMobs(mobs, G.level.waves[G.advWave]);
    }
  }
  renderTabs();
  requestAnimationFrame(fitTwice);
}
function setMode(m, sub) {
  if (m !== 'duel') PVP.quit();
  G.mode = m;
  G.sub = m === 'duel' ? 'duel' : sub || 'train';
  G.minions = [];
  G.later = [];
  G.timeStop = 0;
  G.projs = [];
  G.enemies = [];
  G.pickups = [];
  G.zones = [];
  G.bolts = [];
  G.spawnQ = [];
  G.waveActive = false;
  G.over = false;
  G.cast = [];
  G.firing = false;
  G.eprojs = [];
  G.boss = null;
  G.bossCard = null;
  G.qte = null;
  G.dvDeath = null;
  G.invT = 0;
  G.level = null;
  G.advWave = 0;
  G.nextT = 0;
  G.tipT = 0;
  G.combo = 0;
  G.comboShow = null;
  G.decals = [];
  G.lights = [];
  G.letterbox = 0;
  G.slowmo = 0;
  G.hitstop = 0;
  G.flash = 0;
  G.banner = null;
  G.hearts = G.maxHearts = 5;
  G.healCd = 0;
  G.score = 0;
  G.broken = 0;
  G.wave = 0;
  G.plants.length = 0;
  G.parts = [];
  G.texts = [];
  G.wands = [];
  WZ.forEach(w => {
    w.ent = null;
    w.haste = 0;
    w.hurt = 0;
    w.heat = 0;
    w.broke = 0;
    w.surp = 0;
    w.side = w.i ? -1 : 1;
    w.x = w.i ? W - 150 : 150;
    w.vx = 0;
    w.shield = 0;
    w.shieldCd = 0;
  });
  if (m === 'duel') {
    pickMap();
    G.props = buildDuel();
    setupDuel();
    G.duel = { state: 'idle', t: 0 };
  } else {
    G.props = buildArena();
    ed = 0;
  }
  WZ.forEach(dropLocked);
  applyTheme();
  renderWizard();
  updUI();
}
const bookov = $('#bookov');
let bookOpen = false,
  lastFocus = null;
const reduceMo = matchMedia('(prefers-reduced-motion: reduce)');
let openAnim = null;
// The book opens on the press of the spell medallion: the click of that same press must not reach what appears under the finger
// (Codex, « Habiller »). A new press clears it. On window: some document listeners in the capture phase open the Codex themselves.
let bookPress = false;
window.addEventListener(
  'pointerdown',
  e => {
    bookPress = arena.contains(e.target) && !bookOpen;
  },
  true
);
window.addEventListener(
  'click',
  e => {
    if (!bookPress || !e.detail || !bookOpen || !bookov.contains(e.target)) return;
    bookPress = false;
    e.preventDefault();
    e.stopImmediatePropagation();
  },
  true
);
new ResizeObserver(() => GSPELL.layerLinks()).observe($('#layers'));
// the level is over and its result is not there yet, or is showing: neither the grimoire nor the pause can open
const levelEnding = () => G.sub === 'adv' && !!G.level && G.over;
function openBook(i) {
  if ((G.sub === 'adv' && G.waveActive) || levelEnding()) return; // no grimoire during a wave
  if (!bookOpen) GSPELL.reset();
  if (i != null && (i === 0 || G.mode === 'duel')) ed = i;
  if (bookOpen) {
    renderWizard();
    return;
  }
  bookOpen = true;
  G.paused = true;
  G.firing = false;
  lastFocus = document.activeElement;
  bookov.hidden = false;
  renderWizard();
  sizePreview();
  const tome = $('#tome'),
    cover = $('#cover');
  tome.classList.remove('anim');
  if (innerWidth > 880 && !reduceMo.matches && tome.animate) {
    cover.hidden = false;
    tome.classList.add('closed');
    const src =
        (document.activeElement &&
          document.activeElement.closest &&
          document.activeElement.closest('.bookbtn')) ||
        $('#bookbtn'),
      br = src.getBoundingClientRect(),
      tr = tome.getBoundingClientRect(),
      vc = tr.left + tr.width * 0.75,
      vy = tr.top + tr.height / 2,
      dx = br.left + br.width / 2 - vc,
      dy = br.top + br.height / 2 - vy;
    bookov.animate([{ background: 'rgba(8,5,20,0)' }, { background: 'rgba(8,5,20,.75)' }], {
      duration: 350,
    });
    openAnim = tome.animate(
      [
        {
          transform: `translate(${dx}px,${dy}px) translateX(-25%) scale(.07) rotate(-8deg)`,
          opacity: 0.3,
        },
        { transform: 'translateX(-25%) scale(1.05) rotate(1deg)', opacity: 1, offset: 0.75 },
        { transform: 'translateX(-25%) scale(1)', opacity: 1 },
      ],
      { duration: 520, easing: 'cubic-bezier(.2,.7,.3,1)' }
    );
    sfx('whoosh');
    openAnim.onfinish = () => {
      openAnim = null;
      if (!bookOpen) return;
      void tome.offsetWidth;
      tome.classList.add('anim', 'opening');
      tome.classList.remove('closed');
      sfx('page');
      setTimeout(() => {
        if (!bookOpen || tome.classList.contains('closed')) return;
        cover.hidden = true;
        tome.classList.remove('anim', 'opening');
      }, 820);
    };
  } else {
    cover.hidden = true;
    tome.classList.remove('closed');
    sfx('click');
  }
  setTimeout(() => $('#closeb').focus(), 30);
}
function closeBook() {
  if (!bookOpen) return;
  if (cxOpen) closeCodex();
  bookOpen = false;
  if (openAnim) {
    openAnim.cancel();
    openAnim = null;
  }
  const tome = $('#tome'),
    done = () => {
      if (bookOpen) return;
      bookov.hidden = true;
      tome.classList.remove('closed', 'anim', 'opening');
      $('#cover').hidden = true;
    };
  if (!reduceMo.matches && tome.animate) {
    tome.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: 'scale(.85) translateY(30px)', opacity: 0 },
      ],
      { duration: 200, easing: 'ease-in' }
    ).onfinish = done;
  } else done();
  G.paused = false;
  last = performance.now();
  sfx('click');
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$('#bookbtn').addEventListener('click', () => openBook());
$('#closeb').addEventListener('click', () => closeBook());
$('#closego').addEventListener('click', () => closeBook()); // (by name: art-celebrations.js wraps closeBook)
bookov.addEventListener('pointerdown', e => {
  if (e.target === bookov) closeBook();
});
$('#circlebox').addEventListener('click', () => {
  const w = CW();
  if (w.layers.length) {
    w.layers.pop();
    sfx('remove');
    changed();
  }
});
document.querySelectorAll('.ptab').forEach(t =>
  t.addEventListener('click', () => {
    if (t.dataset.p === 'codex') {
      openCodex();
      return;
    }
    document.querySelectorAll('.ptab').forEach(x => x.classList.toggle('on', x === t));
    for (const v of ['draw', 'syn', 'grim']) $('#p-' + v).hidden = v !== t.dataset.p;
    sfx('click');
  })
);
window.addEventListener('keydown', e => {
  if (cxOpen) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (cxTutI >= 0) cxTutEnd(true);
      else closeCodex();
    }
    return;
  }
  if (e.key === 'Escape' && bookOpen) {
    e.preventDefault();
    closeBook();
    return;
  }
  if (
    (e.key === 'g' || e.key === 'G') &&
    !(e.target instanceof HTMLInputElement) &&
    document.getElementById('menu').hidden
  ) {
    e.preventDefault();
    bookOpen ? closeBook() : openBook();
  }
});
const qb = $('#qual');
function qLabel() {
  qb.textContent = 'Qualité : ' + (qMode === 'auto' ? 'Auto (' + Q().n + ')' : Q().n);
  qb.title =
    'Auto choisit tout seul. Haute = le plus joli. Rapide et Économie = pour les petites machines (Économie : image plus floue, peu d’effets, 30 images par seconde).';
}
qb.addEventListener('click', () => {
  const order = ['auto', 'haute', 'normale', 'rapide', 'eco'];
  qMode = order[(order.indexOf(qMode) + 1) % order.length];
  if (qMode !== 'auto') qLvl = qMode;
  store.set('sw_q', qMode);
  ccClear();
  resize();
  if (BG_.on && BG_.cv) bgSize();
  qLabel();
});
qLabel();
document.querySelectorAll('#budget .segb').forEach(b =>
  b.addEventListener('click', () => {
    G.budget = +b.dataset.b;
    store.set('sw_budget', G.budget);
    PVP.fitHp();
    sfx('click');
    updUI();
    renderMana();
  })
);
const fsb = $('#fs');
fsb.addEventListener('click', () => {
  try {
    if (document.fullscreenElement) document.exitFullscreen();
    else {
      const r =
        document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      if (r && r.catch)
        r.catch(() => {
          fsb.textContent = 'Plein écran : touche F11';
        });
    }
  } catch (e) {
    fsb.textContent = 'Plein écran : touche F11';
  }
});
document.addEventListener('fullscreenchange', () => {
  fsb.textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran';
  fitStage();
});
function fitStage() {} // the arena is sized by CSS (it fills the screen)
function fitTwice() {
  fitStage();
  requestAnimationFrame(fitStage);
}
addEventListener('resize', fitTwice);
$('#wave').addEventListener('click', () => {
  if (G.mode === 'duel') startDuel();
  else if (G.sub === 'adv') startAdvWave();
});
$('#rebuild').addEventListener('click', () => {
  G.props = buildArena();
  G.pickups = [];
  G.zones = [];
  banner('Arène reconstruite', '');
});

renderWizard();
renderBook();
renderDarkBook();
renderGrim();
updUI();
