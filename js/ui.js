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
  drawCircle(
    pctx,
    (w * 0.4) / (1 + 0.1 * Math.max(0, cw.saw)),
    cw.layers,
    cw.saw,
    t,
    1,
    true,
    cw.dark,
    0.2
  );
  if (cw.codex && cw.codex.on && codexUnlocked() && cxRules(cw.codex))
    drawCodexRing(pctx, w * 0.4, t, cxRules(cw.codex));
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
  const dk = CW().dark;
  for (const [sel, bonus] of [
    ['#palette', false],
    ['#palette2', true],
  ]) {
    const el = $(sel);
    el.textContent = '';
    SYMS.filter(s => !!s.bonus === bonus).forEach(s => {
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
      b.addEventListener('focus', show);
      el.append(b);
    });
  }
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
function renderReading() {
  const w = CW(),
    el = $('#reading'),
    spec = compW(w);
  el.textContent = '';
  const h = document.createElement('div');
  h.style.fontWeight = '800';
  h.textContent = 'Lecture du sort de ' + w.name + (w.dark ? ' (mage noir)' : '');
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
  const el = $('#synbook');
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
    el.append(d);
  });
}
function renderDarkBook() {
  const el = $('#darkbook');
  el.textContent = '';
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
/* ----- Codex Interdit : éditeur ----- */
let cxSel = 0;
const cxEl = (tag, cls, txt) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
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
const cxW = () => {
  const w = CW();
  if (!w.codex) w.codex = cxNew();
  return w;
};
function cxSave(re) {
  const w = CW();
  saveW(w);
  if (re) renderCodex();
}
const cxNumOr = v => (isNaN(Number(v)) ? v : Number(v));
function cxParam(a, P, rerender) {
  const [k, lab, type, def] = P;
  if (a[k] == null) a[k] = def;
  const wrap = cxEl('span', 'cxp');
  if (lab) wrap.append(cxEl('span', 'cxl', lab));
  const set = v => {
    a[k] = cxNumOr(v);
    cxSave(rerender);
  };
  let ctl;
  if (type === 'tg') ctl = cxSelect(CX.TG, a[k], set);
  else if (type === 'fate') ctl = cxSelect(CX.FATE, a[k], set);
  else if (type === 'imp') ctl = cxSelect(CX.IMP, a[k], set);
  else if (type === 'fio') ctl = cxSelect(CX.FIO, a[k], set);
  else if (type === 'sc')
    ctl = cxSelect(
      [
        [0, '★ moi-même'],
        [1, 'A'],
        [2, 'B'],
      ],
      a[k],
      set
    );
  else if (type === 'sym')
    ctl = cxSelect(
      SYMS.filter(s => s.k !== 'saw' && unlocked(s.k)).map(s => [s.k, s.n]),
      a[k],
      set
    );
  else if (type === 'text') {
    ctl = cxEl('input', 'cxt');
    ctl.type = 'text';
    ctl.maxLength = 20;
    ctl.value = a[k];
    ctl.addEventListener('change', () => {
      a[k] = ctl.value.slice(0, 20);
      cxSave();
    });
  } else ctl = cxSelect(type, a[k], set);
  wrap.append(ctl);
  return wrap;
}
function cxActRow(list, i, head) {
  const a = list[i],
    D = CX.ACT[a.a],
    row = cxEl('div', 'cxact');
  const opts = Object.keys(CX.ACT)
    .filter(k => (head === 'while' ? !CX.ACT[k].i : !CX.ACT[k].w))
    .map(k => [k, CX.ACT[k].n]);
  row.append(
    cxSelect(
      opts,
      a.a,
      v => {
        list[i] = { a: v };
        cxSave(true);
      },
      'cxan'
    )
  );
  if (D) for (const P of D.p) row.append(cxParam(a, P));
  const x = cxEl('button', 'cxx', '✕');
  x.type = 'button';
  x.title = 'Retirer';
  x.addEventListener('click', () => {
    list.splice(i, 1);
    cxSave(true);
  });
  row.append(x);
  return row;
}
function cxActs(r, key, label) {
  const box = cxEl('div', 'cxacts ' + key);
  const hd = cxEl('div', 'cxkw', label);
  box.append(hd);
  r[key].forEach((a, i) => box.append(cxActRow(r[key], i, r.h)));
  if (r[key].length < CX.CAP.acts) {
    const opts = [['', '+ action…']].concat(
      Object.keys(CX.ACT)
        .filter(k => (r.h === 'while' ? !CX.ACT[k].i : !CX.ACT[k].w))
        .map(k => [k, CX.ACT[k].n])
    );
    box.append(
      cxSelect(
        opts,
        '',
        v => {
          if (!v) return;
          r[key].push({ a: v });
          cxSave(true);
        },
        'cxadd'
      )
    );
  }
  return box;
}
function cxClauseRow(r, i) {
  const c = r.c[i],
    row = cxEl('div', 'cxcl');
  if (i)
    row.append(
      cxSelect(
        [
          ['et', 'ET'],
          ['ou', 'OU'],
        ],
        c.j || 'et',
        v => {
          c.j = v;
          cxSave();
        },
        'cxj'
      )
    );
  const nb = cxEl('button', 'cxnot' + (c.not ? ' on' : ''), 'NON');
  nb.type = 'button';
  nb.title = 'Inverser la condition';
  nb.addEventListener('click', () => {
    c.not = !c.not;
    cxSave(true);
  });
  row.append(nb);
  const groups = { 'Oui / non': Object.entries(CX.BOOL), Nombres: Object.entries(CX.NUM) };
  row.append(
    cxSelect(
      groups,
      c.s,
      v => {
        c.s = v;
        if (CX.NUM[v] && c.cmp == null) {
          c.cmp = '>';
          c.v = 0;
        }
        cxSave(true);
      },
      'cxsn'
    )
  );
  if (CX.RANGED[c.s])
    row.append(
      cxSelect(
        [60, 110, 150, 250, 400, 600, 900, 1500],
        c.r || (c.s === 'near' ? 250 : c.s === 'spell' ? 150 : 400),
        v => {
          c.r = Number(v);
          cxSave();
        }
      ),
      cxEl('span', 'cxl', 'px')
    );
  if (c.s === 'see' || c.s === 'near')
    row.append(
      cxSelect(CX.FILT, c.f || 'all', v => {
        c.f = v;
        cxSave();
      })
    );
  if (c.s === 'see')
    row.append(
      cxSelect(CX.CHOICE, c.ch || 'near', v => {
        c.ch = v;
        cxSave();
      })
    );
  if (CX.NUM[c.s]) {
    row.append(
      cxSelect(
        CX.CMP,
        c.cmp || '>',
        v => {
          c.cmp = v;
          cxSave();
        },
        'cxcmp'
      )
    );
    const n = cxEl('input', 'cxn');
    n.type = 'number';
    n.step = 'any';
    n.value = c.v != null ? c.v : 0;
    n.addEventListener('change', () => {
      c.v = clamp(Number(n.value) || 0, -99999, 99999);
      cxSave();
    });
    row.append(n);
  }
  const x = cxEl('button', 'cxx', '✕');
  x.type = 'button';
  x.title = 'Retirer la condition';
  x.addEventListener('click', () => {
    r.c.splice(i, 1);
    cxSave(true);
  });
  row.append(x);
  return row;
}
function cxRuleCard(list, i) {
  const r = list[i],
    card = cxEl('div', 'cxrule h-' + r.h);
  const top = cxEl('div', 'cxtop');
  top.append(
    cxSelect(
      [
        ['when', '🔔 QUAND'],
        ['once', '⚡ DÈS QUE'],
        ['while', '🕯 TANT QUE'],
      ],
      r.h,
      v => {
        r.h = v;
        // keep only the actions allowed with the new head
        for (const k of ['t', 'e'])
          r[k] = r[k].filter(a => CX.ACT[a.a] && (v === 'while' ? !CX.ACT[a.a].i : !CX.ACT[a.a].w));
        cxSave(true);
      },
      'cxhead'
    )
  );
  if (r.h === 'when') {
    top.append(
      cxSelect(
        CX.EV,
        r.ev,
        v => {
          r.ev = v;
          cxSave(true);
        },
        'cxev'
      )
    );
    if (r.ev === 'every')
      top.append(
        cxSelect([0.2, 0.5, 1, 2, 3, 5], r.n || 1, v => {
          r.n = Number(v);
          cxSave();
        }),
        cxEl('span', 'cxl', 's')
      );
    if (r.ev === 'bell')
      top.append(
        cxSelect([1, 2, 3], r.n || 1, v => {
          r.n = Number(v);
          cxSave();
        })
      );
  } else if (!r.c.length)
    top.append(cxEl('span', 'cxl', r.h === 'while' ? '(toujours)' : '(ajoute une condition)'));
  card.append(top);
  if (r.c.length) {
    const cb = cxEl('div', 'cxconds');
    if (r.h === 'when') cb.append(cxEl('div', 'cxkw', 'SI'));
    r.c.forEach((c, j) => cb.append(cxClauseRow(r, j)));
    card.append(cb);
  }
  if (r.c.length < CX.CAP.clauses) {
    const b = cxEl(
      'button',
      'cxmini',
      r.h === 'when' ? (r.c.length ? '+ ET / OU…' : '+ SI…') : '+ condition'
    );
    b.type = 'button';
    b.addEventListener('click', () => {
      r.c.push({ s: 'see', j: 'et', not: false, r: 400, f: 'all' });
      cxSave(true);
    });
    card.append(b);
  }
  card.append(cxActs(r, 't', 'ALORS'));
  if (r.e.length || r.h !== 'when' || r.c.length)
    card.append(cxActs(r, 'e', r.h === 'once' ? 'ET QUAND ÇA S’ARRÊTE' : 'SINON'));
  const foot = cxEl('div', 'cxfoot');
  foot.append(
    cxEl('span', 'cxl', '⏱ pause'),
    cxSelect(
      [
        [0, 'aucune'],
        [0.2, '0,2 s'],
        [0.5, '0,5 s'],
        [1, '1 s'],
        [2, '2 s'],
        [5, '5 s'],
      ],
      r.cd || 0,
      v => {
        r.cd = Number(v);
        cxSave();
      }
    )
  );
  const one = cxEl('label', 'cxone'),
    cb = cxEl('input');
  cb.type = 'checkbox';
  cb.checked = !!r.one;
  cb.addEventListener('change', () => {
    r.one = cb.checked ? 1 : 0;
    cxSave();
  });
  one.append(cb, document.createTextNode(' 1 seule fois'));
  foot.append(one);
  const mv = (d, t) => {
    const b = cxEl('button', 'cxx', t);
    b.type = 'button';
    b.addEventListener('click', () => {
      const j = i + d;
      if (j < 0 || j >= list.length) return;
      [list[i], list[j]] = [list[j], list[i]];
      cxSave(true);
    });
    return b;
  };
  const del = cxEl('button', 'cxx', '🗑');
  del.type = 'button';
  del.title = 'Supprimer la règle';
  del.addEventListener('click', () => {
    list.splice(i, 1);
    cxSave(true);
  });
  foot.append(mv(-1, '↑'), mv(1, '↓'), del);
  card.append(foot);
  return card;
}
function cxList(title, list, extra) {
  const sec = cxEl('div', 'cxsec'),
    h = cxEl('div', 'cxsech');
  h.append(cxEl('b', null, title));
  if (extra) h.append(extra);
  sec.append(h);
  list.forEach((r, i) => sec.append(cxRuleCard(list, i)));
  if (list.length < CX.CAP.rules) {
    const b = cxEl('button', 'cxmini add', '+ règle');
    b.type = 'button';
    b.addEventListener('click', () => {
      list.push(cxRule({ h: 'when', ev: 'enemy' }));
      cxSave(true);
    });
    sec.append(b);
  }
  return sec;
}
function renderCodex() {
  const tab = $('#codextab');
  if (!tab) return;
  const ok = codexUnlocked();
  tab.hidden = !ok;
  if (!ok) {
    if (!$('#p-codex').hidden) tab.parentNode.querySelector('.ptab').click();
    return;
  }
  const w = cxW(),
    cx = w.codex;
  $('#cxon').checked = !!cx.on;
  const tabs = $('#cxsc');
  tabs.textContent = '';
  cx.sc.forEach((s, i) => {
    const b = cxEl(
      'button',
      'cxtab' + (i === cxSel ? ' on' : ''),
      i ? 'Sceau ' + s.n : 'Sceau ★ (ta boule)'
    );
    b.type = 'button';
    const n = s.watch.length + s.steps.reduce((a, st) => a + st.length, 0);
    if (n) b.append(cxEl('span', 'cxcnt', String(n)));
    b.addEventListener('click', () => {
      cxSel = i;
      renderCodex();
      sfx('click');
    });
    tabs.append(b);
  });
  const body = $('#cxbody');
  body.textContent = '';
  const s = cx.sc[cxSel];
  if (cxSel) {
    const box = cxEl('div', 'cxsec'),
      h = cxEl('div', 'cxsech');
    h.append(cxEl('b', null, 'Dessins du sceau ' + s.n));
    box.append(
      h,
      cxEl(
        'p',
        'small',
        'Les boules nées avec « Éclore » (sceau ' +
          s.n +
          ') ont ces dessins. Vide = les mêmes dessins que la boule mère.'
      )
    );
    const row = cxEl('div', 'cxdraws');
    s.l.forEach((k, i) => {
      const c = cxEl('button', 'cxchip', (SYMS.find(q => q.k === k) || {}).n || k);
      c.type = 'button';
      c.title = 'Retirer';
      c.append(cxEl('span', null, ' ✕'));
      c.addEventListener('click', () => {
        s.l.splice(i, 1);
        cxSave(true);
      });
      row.append(c);
    });
    if (s.l.length < 4)
      row.append(
        cxSelect(
          [['', '+ dessin…']].concat(
            SYMS.filter(q => q.k !== 'saw' && unlocked(q.k)).map(q => [q.k, q.n])
          ),
          '',
          v => {
            if (v) {
              s.l.push(v);
              cxSave(true);
            }
          },
          'cxadd'
        )
      );
    box.append(row);
    body.append(box);
  }
  body.append(cxList('👁 Veille (toujours active, à toutes les étapes)', s.watch));
  s.steps.forEach((st, i) => {
    let extra = null;
    if (s.steps.length > 1) {
      extra = cxEl('button', 'cxx', '✕ étape');
      extra.type = 'button';
      extra.addEventListener('click', () => {
        s.steps.splice(i, 1);
        cxSave(true);
      });
    }
    body.append(cxList('Étape ' + ROMAN[i] + (i ? '' : ' (au départ)'), st, extra));
  });
  if (s.steps.length < CX.CAP.steps) {
    const b = cxEl('button', 'cxmini add', '+ étape ' + ROMAN[s.steps.length]);
    b.type = 'button';
    b.addEventListener('click', () => {
      s.steps.push([]);
      cxSave(true);
    });
    body.append(b);
  }
  const n = cxRules(cx);
  $('#cxtip').textContent = n
    ? n +
      ' règle' +
      (n > 1 ? 's' : '') +
      ' gravée' +
      (n > 1 ? 's' : '') +
      (cx.on
        ? '. Chaque boule de ton cercle les suit. ✦ = touche E ou clic droit.'
        : '. Le Codex est éteint : coche la case pour l’activer.')
    : 'Le Codex pilote chaque boule de ton cercle avec des règles. Commence par charger un pouvoir pour voir comment ça marche !';
}

{
  const sel = $('#cxtpl');
  const o0 = document.createElement('option');
  o0.value = '';
  o0.textContent = '✨ Charger un pouvoir…';
  sel.append(o0);
  CX.TPL.forEach((t, i) => {
    const o = document.createElement('option');
    o.value = i;
    o.textContent = t.n;
    o.title = t.d;
    sel.append(o);
  });
  sel.addEventListener('change', () => {
    const t = CX.TPL[sel.value];
    sel.value = '';
    if (!t) return;
    const w = cxW();
    w.codex = t.make();
    w.codex.on = true;
    cxSel = 0;
    saveW(w);
    renderCodex();
    $('#cxtip').textContent =
      'Pouvoir « ' + t.n + ' » : ' + t.d + ' Modifie les règles comme tu veux !';
    sfx('sring');
  });
  $('#cxon').addEventListener('change', e => {
    const w = cxW();
    w.codex.on = e.target.checked;
    saveW(w);
    renderCodex();
    sfx('click');
  });
}
function renderGrim() {
  const el = $('#grim');
  el.textContent = '';
  grimoire.forEach((g, i) => {
    const c = document.createElement('div');
    c.className = 'chip' + (g.d ? ' dk' : '');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = (g.cx ? '📕 ' : '') + g.n + (g.d ? ' (noir)' : '');
    b.addEventListener('click', () => {
      const w = CW();
      w.layers = cleanL(g.l);
      if (g.cx && codexUnlocked()) w.codex = cxClean(g.cx);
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
      $('#hint').textContent = 'Sort « ' + g.n + ' » chargé pour ' + w.name + '.';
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
  grimoire.push({
    n,
    l: w.layers.slice(),
    s: w.saw,
    d: w.dark,
    cx: w.codex && w.codex.on && cxRules(w.codex) ? JSON.parse(JSON.stringify(w.codex)) : undefined,
  });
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
    CW().robe = c;
    saveW(CW());
    renderWizard();
  });
  $('#robes').append(b);
});
const wn = $('#wname');
wn.addEventListener('input', () => {
  CW().name = wn.value.slice(0, 14) || 'Sorcier';
  saveW(CW());
  renderTabs();
  renderReading();
});
$('#darkbtn').addEventListener('click', () => {
  const w = CW();
  if (!darkUnlocked()) {
    $('#hint').textContent =
      "Le pouvoir du mage noir se débloque en finissant le mode Difficile de l'aventure.";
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
    t.textContent = 'Sorcier ' + (i + 1) + ' · ' + WZ[i].name;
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
  document.querySelectorAll('.robe').forEach(b => b.classList.toggle('on', b.dataset.c === w.robe));
  renderTabs();
  buildPalette();
  renderLayers();
  renderReading();
  renderMana();
  $('#covername').textContent = w.name;
  renderCodex();
}
// the monsters of the next wave, drawn small in the wave tab
const MOB_THUMB = {};
function mobThumb(kind) {
  if (MOB_THUMB[kind]) return MOB_THUMB[kind];
  const c = document.createElement('canvas');
  c.width = c.height = 96;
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
    ctx = c.getContext('2d');
    const D = EK[e.kind] || {};
    e.y = D.fly ? GROUND - (e.h || 60) * 0.6 : GROUND;
    ctx.setTransform(k, 0, 0, k, 48 - ox * k, 92 - GROUND * k);
    drawEnemy(e);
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
  document.body.classList.toggle('waving', adv && G.waveActive && !G.over);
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
function openBook(i) {
  if (G.sub === 'adv' && G.waveActive && !G.over) return; // no grimoire during a wave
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
$('#closeb').addEventListener('click', closeBook);
$('#closego').addEventListener('click', closeBook);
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
    document.querySelectorAll('.ptab').forEach(x => x.classList.toggle('on', x === t));
    for (const v of ['draw', 'syn', 'grim', 'codex']) $('#p-' + v).hidden = v !== t.dataset.p;
    if (t.dataset.p === 'codex') renderCodex();
    sfx('click');
  })
);
window.addEventListener('keydown', e => {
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
}
qb.addEventListener('click', () => {
  const order = ['auto', 'haute', 'normale', 'rapide'];
  qMode = order[(order.indexOf(qMode) + 1) % 4];
  if (qMode !== 'auto') qLvl = qMode;
  store.set('sw_q', qMode);
  CC.clear();
  resize();
  qLabel();
});
qLabel();
document.querySelectorAll('#budget .segb').forEach(b =>
  b.addEventListener('click', () => {
    G.budget = +b.dataset.b;
    store.set('sw_budget', G.budget);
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
