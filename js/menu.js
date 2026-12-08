/* Scribble Wizards — menu.js
   Title menu, solo modes, level map, options, pause and results screens. */
/* ---------- menus ---------- */
const menuEl = $('#menu');
let scrCur = 'title',
  optFrom = 'title';
function showScr(id) {
  if (id === 'options') optFrom = scrCur === 'options' ? optFrom : scrCur;
  scrCur = id;
  menuEl.hidden = false;
  document.querySelectorAll('.scr').forEach(s => (s.hidden = s.id !== 'scr-' + id));
  if (id === 'solo') $('#advstars').textContent = '★ ' + totalStars() + ' / ' + LEVELS.length * 3;
  if (id === 'levels') renderLevels();
  if (id === 'options') renderOptions();
  if (G.sub !== 'menu') G.paused = true;
  G.firing = false;
  const f = $('#scr-' + id).querySelector('button:not(:disabled):not(.locked)');
  if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function hideMenu() {
  menuEl.hidden = true;
  G.paused = false;
  last = performance.now();
  scrCur = '';
}
function toTitle() {
  setMode('arena', 'menu');
  showScr('title');
}
// Attract mode: the wizard shows off random spells behind the title screen.
const DEMO = [
  ['mountain', 'flame'],
  ['dots', 'snow'],
  ['fish', 'bite'],
  ['star', 'heart'],
  ['bomb', 'mountain'],
  ['bolt', 'cloud'],
  ['heart', 'heart', 'flame'],
  ['triangle', 'arrow'],
  ['egg', 'fish'],
  ['tornado', 'flame'],
];
function attract(dt) {
  const w = WZ[0];
  G.demoT = (G.demoT || 1) - dt;
  if (G.demoT > 0) return;
  G.demoT = rnd(1.1, 1.8);
  if (G.props.length < 8) {
    G.props = buildArena();
    G.pickups = [];
    G.plants.length = 0;
  }
  const keep = [w.layers, w.saw, w.dark],
    tg = G.props[(Math.random() * G.props.length) | 0];
  w.layers = DEMO[(Math.random() * DEMO.length) | 0];
  w.saw = 0;
  w.dark = Math.random() < 0.2;
  const sy = GROUND - 72,
    a = tg ? Math.atan2(tg.y + tg.h / 2 - sy, tg.x + tg.w / 2 - w.x) - 0.12 : -0.1;
  w.demoA = clamp(a, -1.2, 0.6);
  fire(w, w.demoA);
  [w.layers, w.saw, w.dark] = keep;
}
const UI_SFX = new Set(['click', 'page', 'whoosh', 'remove', 'win', 'lvl', 'shield']);

function renderLevels() {
  const box = $('#worlds');
  box.innerHTML = '';
  $('#lvstars').textContent = '★ ' + totalStars() + ' / ' + LEVELS.length * 3;
  const hb = $('#hardbtn');
  hb.hidden = !hardUnlocked();
  hb.classList.toggle('on', !!ADV.hard);
  hb.textContent = ADV.hard ? '💀 Mode Difficile' : 'Mode Normal';
  $('#scr-levels').classList.toggle('hardmode', !!ADV.hard && hardUnlocked());
  WORLDS.forEach((Wd, wi) => {
    const d = document.createElement('div'),
      first = wi * 5;
    const open = lvUnlocked(first);
    if (Wd.bonus && !open) {
      d.className = 'world bonus locked';
      d.style.setProperty('--wc', Wd.c);
      d.innerHTML = '<h3>??? · Bats le Dragon du volcan pour découvrir ce stage secret…</h3>';
      box.appendChild(d);
      return;
    }
    d.className = 'world' + (Wd.bonus ? ' bonus' : '') + (open ? '' : ' locked');
    d.style.setProperty('--wc', Wd.c);
    d.innerHTML = `<h3>${Wd.bonus ? '✦' : wi + 1 + '.'} ${Wd.n}</h3><div class="nodes"></div>`;
    LEVELS.filter(L => L.world === wi).forEach(L => {
      const b = document.createElement('button'),
        st = curStars()[L.id] || 0;
      b.type = 'button';
      b.className = 'node' + (L.boss ? ' boss' : '');
      b.disabled = !lvUnlocked(L.i);
      const wr = ADV.hard ? null : WANDS.find(x => x.at === L.id);
      b.innerHTML = `<span class="num">${L.boss ? '☠' : (L.i % 5) + 1}</span><span class="nm">${L.name}</span><span class="rw" title="${wr ? 'Récompense : ' + wr.n : 'Récompense : nouveaux dessins'}">${ADV.hard ? '' : L.id === 'l16' ? '📕' : wr ? '🪄' : UNLOCKS[L.id] ? '📜' : ''}</span><span class="st">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></span>`;
      b.addEventListener('click', () => {
        sfx('click');
        hideMenu();
        startLevel(L.i);
      });
      d.querySelector('.nodes').appendChild(b);
    });
    box.appendChild(d);
  });
}
function lockResult(on) {
  for (const id of ['#res-next', '#res-again', '#res-map']) {
    const b = $(id);
    b.disabled = on;
    b.classList.toggle('waiting', on);
  }
  $('#scr-result').classList.toggle('locked', on);
}
function unlockResult() {
  lockResult(false);
  sfx('win');
  const f = $('#res-next').hidden ? $('#res-again') : $('#res-next');
  f.focus({ preventScroll: true });
}
function showResult(win, stars, better) {
  const L = G.level;
  $('#res-title').textContent = win ? (L.boss ? 'Boss vaincu !' : 'Victoire !') : 'Perdu…';
  const sb = $('#res-stars');
  sb.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('span');
    s.textContent = '★';
    if (i < stars) s.className = 'on';
    s.style.animationDelay = i * 0.25 + 's';
    sb.appendChild(s);
  }
  sb.hidden = !win;
  const next = LEVELS[L.i + 1];
  $('#res-sub').textContent = win
    ? (stars === 3
        ? 'Parfait, sans perdre un seul cœur !'
        : stars === 2
          ? 'Bravo ! Perds moins de cœurs pour avoir 3 étoiles.'
          : 'Gagné ! Essaie de garder plus de cœurs.') +
      (better ? ' Nouveau record !' : '') +
      (L.center
        ? G.hard
          ? ' Le Dévoreur est vaincu… même en mode Difficile !'
          : ' Le Dévoreur est vaincu ! Le Codex Interdit et le mode Difficile sont à toi.'
        : next && next.world !== L.world && WORLDS[next.world].bonus && L.boss
          ? " Tu as fini l'aventure ! Un passage vers le Néant s'est ouvert…"
          : !next && L.boss
            ? " Tu as fini l'aventure, grand sorcier !"
            : '')
    : 'Les monstres ont été plus forts cette fois. Change ton cercle et réessaie !';
  const nb = $('#res-new'),
    ns = win ? (G.newSyms || []).slice() : [],
    nw = win ? G.newWand : null;
  if (nw) ns.unshift('wand:' + nw.id);
  nb.hidden = !ns.length;
  nb.textContent = '';
  if (ns.length) {
    const t = document.createElement('p');
    t.className = 'ns-t';
    t.textContent =
      ns.length > 1
        ? 'Tu as gagné des parchemins ! Clique pour les dérouler.'
        : 'Tu as gagné un parchemin ! Clique pour le dérouler.';
    nb.append(t);
    const row = document.createElement('div');
    row.className = 'scrolls';
    nb.append(row);
    ns.forEach((k, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scroll';
      b.style.animationDelay = 0.8 + i * 0.2 + 's';
      b.setAttribute('aria-label', 'Dérouler le parchemin');
      b.innerHTML =
        '<span class="rod"></span><span class="paper"><span class="in"></span></span><span class="rod"></span><span class="seal">✦</span>';
      const inn = b.querySelector('.in'),
        isW = k.startsWith('wand:'),
        wd = isW ? WANDM[k.slice(5)] : null,
        sp = k === 'codex:' ? 'codex' : k === 'hard:' ? 'hard' : null;
      if (isW) {
        b.classList.add('wandscroll');
        b.querySelector('.seal').textContent = '★';
      }
      if (sp) {
        b.classList.add('codexscroll');
        b.querySelector('.seal').textContent = sp === 'codex' ? '👁' : '💀';
      }
      if (sp) {
        const ic = document.createElement('div');
        ic.className = 'spicon';
        ic.textContent = sp === 'codex' ? '📕' : '💀';
        inn.append(ic);
      } else inn.append(isW ? wandIcon(wd.id, 64) : icon(k, 64, false));
      const nm = document.createElement('b');
      nm.textContent =
        sp === 'codex'
          ? 'Le Codex Interdit'
          : sp === 'hard'
            ? 'Mode Difficile'
            : isW
              ? wd.n
              : symName(k, false);
      const ds = document.createElement('small');
      ds.textContent =
        sp === 'codex'
          ? 'Le grimoire savant : écris des règles pour contrôler tes boules comme tu veux. Ouvre ton grimoire !'
          : sp === 'hard'
            ? "Rejoue l'aventure avec des monstres 3 à 5 fois plus résistants. Choisis-le sur la carte."
            : isW
              ? wd.d + ' +' + wd.mana + ' de magie (total : ' + playerMana() + ').'
              : symDesc(k, false);
      inn.append(nm, ds);
      b.addEventListener('click', () => {
        if (b.classList.contains('open')) return;
        b.classList.add('open');
        sfx('page');
        setTimeout(() => sfx('lvl'), 500);
        if (![...row.children].some(x => !x.classList.contains('open')))
          setTimeout(unlockResult, 900);
      });
      row.append(b);
    });
  }
  $('#res-next').hidden = !win || !next;
  lockResult(ns.length > 0);
  $('#res-again').textContent = win ? 'Rejouer' : 'Réessayer';
  showScr('result');
  if (win) [0, 1, 2].forEach(i => i < stars && setTimeout(() => sfx('lvl'), 300 + i * 250));
}
function renderOptions() {
  $('#o-sfx').value = OPT.sfx;
  $('#o-music').value = OPT.music;
  const bg = $('#o-bg');
  bg.innerHTML = '';
  const sw = {
    auto: 'linear-gradient(90deg,#2a6a5c,#6f94c4,#8a2414)',
    night: 'linear-gradient(#0a0724,#5a3a8c)',
    forest: 'linear-gradient(#04141c,#2a6a5c)',
    snow: 'linear-gradient(#081430,#6f94c4 70%,#f4f9ff)',
    volcano: 'linear-gradient(#12030a,#8a2414 70%,#ff6a10)',
    sunset: 'linear-gradient(#2a1a5a,#ff7a5a,#ffc77a)',
  };
  for (const k of ['auto', ...Object.keys(THEMES)]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'bgb' + (OPT.bg === k ? ' on' : '');
    b.innerHTML = `<i style="background:${sw[k]}"></i>${k === 'auto' ? 'Automatique' : THEMES[k].n}`;
    b.addEventListener('click', () => {
      OPT.bg = k;
      saveOpt();
      applyTheme();
      sfx('click');
      renderOptions();
    });
    bg.appendChild(b);
  }
  for (const [id, key] of [
    ['#o-shake', 'shake'],
    ['#o-nums', 'nums'],
  ]) {
    const b = $(id);
    b.classList.toggle('on', !!OPT[key]);
    b.textContent = OPT[key] ? 'Oui' : 'Non';
  }
  $('#o-reset').textContent = 'Effacer la progression';
  $('#o-reset').dataset.sure = '';
}
$('#o-sfx').addEventListener('input', e => {
  OPT.sfx = +e.target.value;
  saveOpt();
  sfx('click');
});
$('#o-music').addEventListener('input', e => {
  OPT.music = +e.target.value;
  saveOpt();
  startMusic();
});
$('#o-shake').addEventListener('click', () => {
  OPT.shake = !OPT.shake;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-nums').addEventListener('click', () => {
  OPT.nums = !OPT.nums;
  saveOpt();
  sfx('click');
  renderOptions();
});
$('#o-reset').addEventListener('click', e => {
  const b = e.currentTarget;
  if (!b.dataset.sure) {
    b.dataset.sure = '1';
    b.textContent = 'Sûr ? Clique encore';
    sfx('remove');
    return;
  }
  ADV = { stars: {} };
  store.set('sw_adv', ADV);
  b.dataset.sure = '';
  b.textContent = 'Progression effacée';
  sfx('break');
});
$('#optback').addEventListener('click', () => {
  sfx('click');
  showScr(optFrom || 'title');
});
document.querySelectorAll('[data-go]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    showScr(b.dataset.go);
  })
);
document.querySelectorAll('[data-act]').forEach(b =>
  b.addEventListener('click', () => {
    sfx('click');
    const a = b.dataset.act;
    if (a === 'adv') {
      showScr('levels');
      return;
    }
    hideMenu();
    setMode(a === 'duel' ? 'duel' : 'arena', a === 'duel' ? 'duel' : 'train');
    if (a === 'train') banner('Entraînement', 'Casse tout et teste tes sorts !');
    else banner('Duel des sorciers', 'Prépare les deux cercles, puis lance le duel');
  })
);
$('#multi').addEventListener('click', e => {
  const b = e.currentTarget;
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
  sfx('shield');
});
$('#resume').addEventListener('click', () => {
  sfx('click');
  hideMenu();
});
$('#restart').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  if (G.sub === 'adv' && G.level) startLevel(G.level.i);
  else setMode(G.mode, G.sub);
});
$('#quit').addEventListener('click', () => {
  sfx('click');
  toTitle();
});
$('#res-next').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  startLevel(G.level.i + 1);
});
$('#res-again').addEventListener('click', () => {
  sfx('click');
  hideMenu();
  startLevel(G.level.i);
});
$('#hardbtn').addEventListener('click', () => {
  ADV.hard = !ADV.hard;
  store.set('sw_adv', ADV);
  sfx(ADV.hard ? 'evil' : 'click');
  renderLevels();
});
$('#res-map').addEventListener('click', () => {
  sfx('click');
  setMode('arena', 'menu');
  showScr('levels');
});
$('#menubtn').addEventListener('click', () => {
  sfx('click');
  showScr('pause');
});
$('#dummy').addEventListener('click', () => {
  const d = G.enemies.find(e => EK[e.kind].dummy);
  if (d) {
    d.dead = true;
    burst(d.x, d.y - 60, '#e6c35a', 20, 300);
  } else spawnEnemy('dummy');
  sfx('wall');
  updUI();
});
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || bookOpen || e.defaultPrevented) return;
  e.preventDefault();
  if (G.sub === 'menu') {
    if (scrCur && scrCur !== 'title')
      showScr(scrCur === 'levels' ? 'solo' : scrCur === 'options' ? optFrom : 'title');
    return;
  }
  if (menuEl.hidden) showScr('pause');
  else if (scrCur === 'pause') hideMenu();
  else if (scrCur === 'options') showScr(optFrom);
});
toTitle();
