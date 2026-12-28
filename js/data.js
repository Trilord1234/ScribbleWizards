/* Scribble Wizards — data.js
   Game data: drawings (symbols), dark-mage variants, synergies, stacking levels, costs and saved settings. */
const $ = s => document.querySelector(s);
const TAU = Math.PI * 2,
  rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const W = 1600,
  H = 900,
  GROUND = 790,
  MAXL = 16;

const SYMS = [
  {
    k: 'heart',
    n: 'Cœur',
    c: '#ff6fae',
    d: "Double la balle : deux balles qui tournent l'une autour de l'autre et touchent chacune de leur côté.",
  },
  {
    k: 'square',
    n: 'Carré',
    c: '#c3c9d3',
    d: 'Transforme la balle en parpaing. Lourd, ça cogne fort !',
  },
  {
    k: 'triangle',
    n: 'Triangle',
    c: '#7cf2c8',
    d: 'La balle fait des boucles en triangle pendant son vol.',
  },
  {
    k: 'saw',
    n: 'Dents de scie',
    c: '#e9edf3',
    d: '(Extérieur du cercle) Transforme la balle en scie circulaire qui traverse tout.',
    ext: true,
  },
  { k: 'mountain', n: 'Montagne', c: '#b5cc72', d: 'Rend la balle géante.' },
  {
    k: 'gravity',
    n: 'Deux traits',
    c: '#a68bff',
    d: 'Grosse gravité : la balle tombe lourdement et fait BOUM au sol.',
  },
  { k: 'flame', n: 'Flamme', c: '#ff8a3d', d: "Effets de feu : enflamme ce qu'elle touche." },
  { k: 'snow', n: 'Flocon', c: '#8fe3ff', d: 'Effets de gel : gèle sur place.' },
  {
    k: 'bite',
    n: 'Lune à dents',
    c: '#ffd84d',
    d: "La balle s'accroche au monstre et le grignote : CROC, CROC, CROC !",
  },
  { k: 'ghost', n: 'Fantôme', c: '#dfe7ff', d: 'Passe à travers les murs et les obstacles.' },
  { k: 'zigzag', n: 'Zigzag', c: '#ff9de2', d: 'Trajectoire complètement aléatoire.' },
  {
    k: 'dots',
    n: 'Petits ronds',
    c: '#ffcf7a',
    d: 'Baguette fusil à pompe : une gerbe de petites balles.',
  },
  { k: 'arrow', n: 'Flèche', c: '#6fd0ff', d: 'La balle va beaucoup plus vite.' },
  {
    k: 'fish',
    n: 'Poisson',
    c: '#4fc3ff',
    d: 'Transforme la balle en poisson (jamais le même !).',
  },
  {
    k: 'egg',
    n: 'Œuf',
    c: '#fff1cf',
    d: 'Balle à fragmentation : se casse au contact en plein de morceaux.',
  },
  { k: 'cushion', n: 'Coussin', c: '#ffa7c4', d: 'La balle rebondit partout.' },
  { k: 'tree', n: 'Arbre', c: '#5fd36f', d: 'Fait pousser des fleurs et des arbres.' },
  {
    k: 'coin',
    n: "Pièce d'or",
    c: '#ffc93c',
    d: "La balle devient une pièce d'or : les monstres gourmands courent après !",
  },
  {
    k: 'wall',
    n: 'Mur',
    c: '#d2cdc0',
    d: 'Fait sortir un petit mur de béton du sol, là où la balle tombe.',
  },
  {
    k: 'star',
    n: 'Étoile',
    c: '#fff07a',
    d: 'Lâche des étoiles filantes qui foncent sur les monstres et les étourdissent. Elles cassent aussi les tirs ennemis.',
    bonus: 1,
  },
  { k: 'bolt', n: 'Éclair', c: '#fff59a', d: "L'éclair saute d'une cible à l'autre.", bonus: 1 },
  {
    k: 'magnet',
    n: 'Aimant',
    c: '#ff6464',
    d: 'Tête chercheuse : la balle poursuit la cible la plus proche, même un tir ennemi.',
    bonus: 1,
  },
  {
    k: 'bubble',
    n: 'Bulle',
    c: '#a6f6ff',
    d: "Enferme la cible dans une bulle qui s'envole.",
    bonus: 1,
  },
  {
    k: 'hourglass',
    n: 'Sablier',
    c: '#e8c07a',
    d: 'Crée une zone où le temps ralentit.',
    bonus: 1,
  },
  {
    k: 'bomb',
    n: 'Bombe',
    c: '#ff6a4a',
    d: 'Pose une bombe qui explose après un petit tic-tac.',
    bonus: 1,
  },
  {
    k: 'portal',
    n: 'Portail',
    c: '#c27bff',
    d: 'La balle entre dans un portail et ressort au-dessus du monstre le plus proche.',
    bonus: 1,
  },
  {
    k: 'shield',
    n: 'Bouclier',
    c: '#62c8ff',
    d: 'Appuie sur ✦ (touche E ou clic droit) : ton sorcier lève un bouclier magique pendant quelques secondes.',
    bonus: 1,
  },
  {
    k: 'note',
    n: 'Note de musique',
    c: '#ff9de2',
    d: 'Fait danser les monstres : ils ne peuvent plus avancer.',
    bonus: 1,
  },
  {
    k: 'cloud',
    n: 'Nuage',
    c: '#cfe3ff',
    d: 'Un nuage de pluie suit les monstres et les ralentit.',
    bonus: 1,
  },
  {
    k: 'tornado',
    n: 'Tornade',
    c: '#a8e0d8',
    d: 'Une tornade qui soulève les monstres et les envoie valser.',
    bonus: 1,
  },
  {
    k: 'web',
    n: "Toile d'araignée",
    c: '#ececf4',
    d: 'Une toile au sol : les monstres restent collés dedans.',
    bonus: 1,
  },
  {
    k: 'potion',
    n: 'Potion',
    c: '#7cf27c',
    d: 'Rétrécit les monstres (tout petits et plus fragiles) et soigne ton sorcier (un cœur au plus toutes les 30 s).',
    bonus: 1,
  },
];
const SM = {};
SYMS.forEach(s => (SM[s.k] = s));
const STK = {
  heart: "chaque cœur en plus double encore les balles, qui tournent en roue (jusqu'à 8)",
  square: 'parpaing plus gros et plus lourd, il cogne encore plus fort',
  triangle: 'triangles plus grands',
  saw: "jusqu'à 3 rangées de dents : traverse et coupe encore plus",
  mountain: 'encore plus géante',
  gravity: 'tombe plus fort, BOUM plus grand',
  flame: 'brûle plus fort (et chaque tir ajoute du feu)',
  snow: 'gèle plus longtemps (et chaque tir rajoute du gel)',
  bite: 'mord plus fort et plus de fois',
  ghost: 'traverse aussi les monstres',
  zigzag: "encore plus n'importe comment",
  dots: 'encore plus de petites balles',
  arrow: 'encore plus rapide',
  fish: 'poisson plus gros… à 3 poissons, une baleine !',
  egg: 'plus de morceaux',
  cushion: 'plus de rebonds',
  tree: "plus d'arbres… à 3, un arbre géant !",
  coin: 'plus de pièces',
  wall: 'une rangée de murs',
  star: "plus d'étoiles filantes",
  bolt: "l'éclair saute sur plus de cibles",
  magnet: 'tourne plus vite vers la cible',
  bubble: 'bulle qui dure plus longtemps',
  hourglass: 'zone plus grande, temps encore plus lent',
};
const DSTK = {
  heart: 'vole plus de vie',
  flame: 'feu et diablotin plus forts',
  snow: 'gèle plus longtemps, loup plus fort',
  bite: 'vole plus de vie',
  ghost: 'possession plus longue',
  zigzag: 'plus de chauves-souris',
  gravity: 'trou noir plus long',
  fish: 'piranhas plus forts',
  tree: 'ronces plus larges, zombie plus fort',
  coin: 'plus de pièces, coffre plus fort',
  wall: 'une rangée de tombes',
  star: 'rayon plus fort',
  bubble: 'poison et Gloubi plus forts',
  hourglass: 'tire vite plus longtemps',
  egg: 'deux familles d’araignées à la fois',
  shield: 'bouclier plus long, armure plus forte',
  note: 'chant maudit plus long',
  potion: 'poison et plante plus forts',
  mountain: 'géant plus fort',
};
const STACK_LEVELS = {
  heart: [
    ['Roue de cœurs', '4 balles qui tournent en roue et collent un instant les monstres'],
    ['Câlin géant', 'les balles enlacent le monstre et le bloquent'],
  ],
  square: [
    ['Parpaing cassé', 'se casse en 2 morceaux qui rebondissent'],
    ['Bulldozer', 'un mur qui avance en poussant les monstres'],
  ],
  triangle: [
    ['Piège triangle', 'laisse un triangle lumineux qui blesse les monstres dedans'],
    ['Triple tir', "la baguette tire 3 sorts d'un coup"],
  ],
  saw: [
    ['Ricochet', 'la scie rebondit sur les murs'],
    ['Boomerang', 'la scie revient vers le sorcier en recoupant tout'],
  ],
  mountain: [
    ['Rocher roulant', 'roule par terre en écrasant tout'],
    ['Éboulement', 'en roulant, le rocher lâche des cailloux'],
  ],
  gravity: [
    ['Pluie de météores', 'des cailloux enflammés tombent du ciel'],
    ['Séisme', 'la terre tremble et assomme les monstres au sol'],
  ],
  flame: [
    ['Flaque de feu', 'laisse un feu par terre qui brûle ceux qui marchent dedans'],
    ['Mur de feu', 'un mur de flammes : les monstres qui le traversent brûlent'],
  ],
  snow: [
    ['Patinoire', 'laisse une plaque de glace qui ralentit'],
    ['Blizzard', 'une tempête de neige qui gèle tout dans la zone'],
  ],
  bite: [
    ['Gros appétit', 'grignote plus longtemps, puis saute sur un autre monstre'],
    ['Glouton géant', "avale les petits monstres d'un coup : GLOUPS !"],
  ],
  ghost: [
    ['Passe-muraille', 'traverse aussi les monstres'],
    ['Possession', 'le monstre touché se retourne contre les autres'],
  ],
  zigzag: [
    ['Dédoublement', 'se sépare en 2 en plein vol'],
    ['Triplement', 'se sépare en 3 en plein vol'],
  ],
  dots: [
    ['Plombs rebondissants', 'les petites balles rebondissent'],
    ['Mitraillette', 'une deuxième gerbe part juste après'],
  ],
  arrow: [
    ['Perce-tout', 'traverse plus de choses'],
    ['Supersonique', 'traverse absolument tout, murs compris'],
  ],
  fish: [
    ['Banc de poissons', "deux petits poissons l'accompagnent"],
    ['Baleine', 'une baleine ! Elle fait une grosse vague'],
  ],
  egg: [
    ['Poussins', 'les morceaux deviennent des poussins qui rebondissent'],
    ['Œuf surprise', 'chaque morceau a un effet au hasard : feu, gel ou bulle'],
  ],
  cushion: [
    ['Plumes', 'chaque coup fait voler des plumes et étourdit'],
    ['Oreiller magique', 'endort les monstres : Zzz…'],
  ],
  tree: [
    ['Petite forêt', 'deux arbres poussent'],
    ['Arbre géant', 'un arbre énorme qui bloque les monstres'],
  ],
  coin: [
    ["Pluie d'or", 'des pièces tombent du ciel'],
    ['Coffre au trésor', 'un coffre que plein de monstres veulent ouvrir'],
  ],
  wall: [
    ['Rangée de murs', 'plusieurs murs côte à côte'],
    ['Forteresse', 'des remparts de château'],
  ],
  star: [
    ["Pluie d'étoiles", '8 étoiles filantes au lieu de 5'],
    ['Supernova', "éclair blanc qui touche tout l'écran"],
  ],
  bolt: [
    ['Chaîne', 'saute sur plus de cibles'],
    ['Orage', 'la foudre tombe du ciel sur plusieurs monstres'],
  ],
  magnet: [
    ['Aimant à monstres', 'regroupe les monstres, loin de toi'],
    ['Super aimant', 'en regroupe encore plus, de plus loin'],
  ],
  bubble: [
    ['Grosse bulle', 'la bulle dure plus longtemps'],
    ['Aquarium', 'attrape tous les monstres autour dans des bulles'],
  ],
  hourglass: [
    ['Temps très lent', 'zone plus grande et plus lente'],
    ['Arrêt du temps', "tout s'arrête pendant quelques secondes !"],
  ],
  bomb: [
    ['Bombe à fragmentation', 'en explosant, elle lance des mini-bombes'],
    ['Méga-bombe', 'une énorme explosion'],
  ],
  portal: [
    ['Double portail', 'ressort au-dessus de 2 cibles'],
    ['Pluie de portails', 'ressort au-dessus de 4 cibles'],
  ],
  shield: [
    ['Grand bouclier', 'le bouclier dure plus longtemps'],
    ['Bouclier miroir', 'renvoie les coups et pique les monstres'],
  ],
  note: [
    ['Chorale', 'les monstres autour dansent aussi'],
    ['Concert', 'tous les monstres dansent !'],
  ],
  cloud: [
    ['Gros nuage', 'nuage plus grand qui dure plus longtemps'],
    ['Grêle', 'des grêlons tombent et assomment les monstres'],
  ],
  tornado: [
    ['Grosse tornade', 'tornade plus large'],
    ['Double tornade', 'deux tornades partent de chaque côté'],
  ],
  web: [
    ['Grande toile', 'toile beaucoup plus large'],
    ['Cocon', 'le monstre touché est emballé dans un cocon'],
  ],
  potion: [
    ['Grande potion', 'rétrécit tous les monstres autour'],
    ['Potion géante', "rétrécit tous les monstres de l'écran"],
  ],
};
const COST = {
  heart: 3,
  square: 2,
  triangle: 2,
  saw: 3,
  mountain: 2,
  gravity: 2,
  flame: 2,
  snow: 2,
  bite: 2,
  ghost: 2,
  zigzag: 1,
  dots: 3,
  arrow: 1,
  fish: 2,
  egg: 2,
  cushion: 1,
  tree: 1,
  coin: 1,
  wall: 2,
  star: 3,
  bolt: 3,
  magnet: 2,
  bubble: 2,
  hourglass: 3,
  bomb: 3,
  portal: 3,
  shield: 3,
  note: 2,
  cloud: 2,
  tornado: 3,
  web: 2,
  potion: 2,
};
const spellCost = w => w.layers.reduce((a, k) => a + (COST[k] || 1), 0) + 3 * (w.saw | 0);
const LV = (spec, n) => spec.n[n] || 0;
const stkDesc = (k, dk) =>
  'x2 ' +
  STACK_LEVELS[k][0][0] +
  ' (' +
  STACK_LEVELS[k][0][1] +
  '), x3 ' +
  STACK_LEVELS[k][1][0] +
  ' (' +
  STACK_LEVELS[k][1][1] +
  ')';
const DARK = {
  heart: {
    n: 'Cœur noir',
    c: '#d1337a',
    d: 'Deux balles rouge sombre qui volent de la vie… et redonnent du temps à tes créatures tout près.',
  },
  flame: {
    n: 'Feu maudit',
    c: '#c34dff',
    d: 'Feu violet qui saute sur un voisin, et un diablotin apparaît : il lance des boules de feu, même sur les spectres ! Tes créatures tout près prennent feu aussi.',
  },
  snow: {
    n: 'Givre maudit',
    c: '#5fe3b0',
    d: 'Glace verte qui gèle, et un loup de givre arrive : il bondit sur les monstres et les gèle. Tes créatures tout près deviennent glacées.',
  },
  bite: {
    n: 'Crâne mordeur',
    c: '#e8e2d0',
    d: 'Un crâne qui grignote et vole de la vie. Le monstre qu’il bat se relève en squelette : il lance son os, et l’os revient !',
  },
  ghost: {
    n: 'Esprit',
    c: '#9dff9d',
    d: 'Traverse les murs, et invoque un fantôme qui crie « BOUH ! » : les monstres autour s’enfuient. Il peut taper les spectres !',
  },
  zigzag: {
    n: 'Chauve-souris',
    c: '#b07cff',
    d: 'Une chauve-souris folle qui en libère d’autres : elles plongent en piqué et boivent la vie des monstres.',
  },
  gravity: {
    n: 'Vortex',
    c: '#7a3cff',
    d: 'Tombe lourdement et regroupe les monstres loin de toi. Toutes tes créatures foncent sur eux !',
  },
  fish: {
    n: 'Piranha',
    c: '#ff5a5a',
    d: 'Un piranha qui mord en passant… et un banc de trois piranhas volants tourne autour des monstres. Un monstre blessé les rend fous !',
  },
  egg: {
    n: "Œuf d'araignée",
    c: '#d9d2ff',
    d: 'Éclate, et une famille de 4 araignées en sort. Elles tirent leurs toiles de loin : 4 toiles, et le monstre est emballé dans un cocon.',
  },
  tree: {
    n: 'Arbre zombie',
    c: '#9a8f7a',
    d: 'Un arbre mort et ses ronces… et un zombie sort de terre : il attrape les monstres et ne les lâche plus.',
  },
  coin: {
    n: 'Pièce maudite',
    c: '#b8ff3c',
    d: 'Une pièce empoisonnée, et un coffre glouton : sa langue attrape les monstres de loin, et il avale les petits tout rond. GLOUPS !',
  },
  wall: {
    n: 'Pierre tombale',
    c: '#a9a3b8',
    d: 'Une tombe sort du sol avec un squelette : il lance son os sur les monstres, et l’os revient dans sa main.',
  },
  star: {
    n: 'Étoile noire',
    c: '#c39bff',
    d: 'Des étoiles filantes qui empoisonnent, et un œil des ténèbres : son rayon traverse tous les monstres d’un coup, même les spectres.',
  },
  bubble: {
    n: 'Bulle de poison',
    c: '#8dff6a',
    d: 'Enferme le monstre dans une bulle de poison, et un Gloubi toxique saute partout : SPLASH, une flaque de poison !',
  },
  hourglass: {
    n: 'Sablier maudit',
    c: '#ff6b6b',
    d: 'Zone où le temps ralentit. Tes créatures restent plus longtemps sur le terrain.',
  },
  shield: {
    n: "Bouclier d'épines",
    c: '#b46bff',
    d: 'Bouclier violet qui pique, et une armure hantée reste près de toi : elle fait tourner son épée, arrête les tirs et peut taper les spectres.',
  },
  note: {
    n: 'Danse macabre',
    c: '#c34dff',
    d: 'Les monstres dansent… et tes créatures foncent sur eux en frappant plus vite !',
  },
  potion: {
    n: 'Potion noire',
    c: '#8dff6a',
    d: 'Rétrécit et empoisonne les monstres, mais ne soigne pas. Une plante carnivore pousse : elle crache des graines et mord de près.',
  },
  mountain: {
    n: "Géant d'os",
    c: '#e8dfc6',
    d: "Rend la balle géante. Là où elle tombe, un Géant d'os sort de terre et écrase les monstres (un seul à la fois).",
  },
};
function mix(a, b, t) {
  const A = parseInt(a.slice(1), 16),
    B = parseInt(b.slice(1), 16),
    f = s => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t);
  return '#' + [16, 8, 0].map(s => f(s).toString(16).padStart(2, '0')).join('');
}
const symCol = (k, dk) => (dk ? (DARK[k] && DARK[k].c) || mix(SM[k].c, '#7a2cff', 0.45) : SM[k].c);
const symName = (k, dk) => (dk && DARK[k] ? DARK[k].n : SM[k].n);
// how each drawing changes the damage of the spell (per copy): spells that make more balls, aim for you or control
// the monsters hit a little less; heavy, big or risky ones hit harder
// every drawing changes the damage a little (v4.4: softer maluses, and no drawing is neutral any more)
const DMG_MUL = {
  heart: 0.88,
  dots: 0.9,
  egg: 0.9,
  magnet: 0.88,
  portal: 0.9,
  saw: 0.9,
  star: 0.94,
  bolt: 0.94,
  arrow: 0.94,
  ghost: 0.94,
  note: 0.94,
  hourglass: 0.94,
  cushion: 0.95,
  bubble: 0.95,
  web: 0.95,
  potion: 0.95,
  cloud: 0.96,
  tornado: 0.96,
  snow: 0.96,
  shield: 0.97,
  tree: 1.03,
  wall: 1.03,
  coin: 1.04,
  fish: 1.04,
  triangle: 1.05,
  flame: 1.05,
  square: 1.05,
  bite: 1.08,
  bomb: 1.08,
  mountain: 1.08,
  zigzag: 1.12,
  gravity: 1.12,
};
const dmgMul = spec => {
  let m = 1;
  for (const k in spec.n) m *= Math.pow(DMG_MUL[k] || 1, spec.n[k]);
  return clamp(m, 0.4, 2.2);
};
const dmgTag = k => {
  const m = DMG_MUL[k];
  return m && m !== 1
    ? ' (dégâts ' + (m > 1 ? '+' : '−') + Math.round(Math.abs(m - 1) * 100) + ' %)'
    : '';
};
const symDesc = (k, dk) => (dk && DARK[k] ? DARK[k].d : SM[k].d) + dmgTag(k);

const SYN = [
  {
    id: 'icefire',
    a: 'flame',
    b: 'snow',
    n: 'Feu glacé',
    d: 'Des flammes bleues qui brûlent ET gèlent en même temps.',
  },
  {
    id: 'steam',
    a: 'snow',
    b: 'flame',
    n: 'Explosion de vapeur',
    d: 'Un gros nuage de vapeur qui étourdit tout autour.',
  },
  {
    id: 'caviar',
    a: 'egg',
    b: 'fish',
    n: 'Caviar',
    d: "L'œuf éclate en plein de petits poissons.",
  },
  {
    id: 'egglay',
    a: 'fish',
    b: 'egg',
    n: 'Ponte en vol',
    d: "Le poisson pond des œufs pendant qu'il vole.",
  },
  {
    id: 'xmas',
    a: 'tree',
    b: 'snow',
    n: 'Sapin de Noël',
    d: 'Fait pousser des sapins décorés qui clignotent.',
  },
  {
    id: 'money',
    a: 'tree',
    b: 'coin',
    n: 'Arbre à sous',
    d: "L'arbre fait tomber des pièces d'or de temps en temps.",
  },
  {
    id: 'jackpot',
    a: 'coin',
    b: 'cushion',
    n: 'Jackpot',
    d: 'À chaque rebond, des pièces giclent partout.',
  },
  {
    id: 'snowball',
    a: 'snow',
    b: 'cushion',
    n: 'Boule de neige',
    d: 'Grossit et tape plus fort à chaque rebond.',
  },
  {
    id: 'rampart',
    a: 'mountain',
    b: 'wall',
    n: 'Rempart',
    d: "Un énorme mur de château au lieu d'un petit mur.",
  },
  {
    id: 'tramp',
    a: 'wall',
    b: 'cushion',
    n: 'Trampoline',
    d: 'Un trampoline qui renvoie les monstres en arrière et fait rebondir tes boules.',
  },
  {
    id: 'ram',
    a: 'square',
    b: 'arrow',
    n: 'Bélier',
    d: 'Un parpaing ultra rapide qui traverse et repousse très loin.',
  },
  {
    id: 'ghosteater',
    a: 'ghost',
    b: 'bite',
    n: 'Glouton spectral',
    d: 'Passe à travers les murs… et les croque au passage.',
  },
  {
    id: 'blackhole',
    a: 'gravity',
    b: 'egg',
    n: 'Trou noir',
    d: "L'œuf libère un mini trou noir qui aspire tout.",
  },
  {
    id: 'love',
    a: 'dots',
    b: 'heart',
    n: "Pluie d'amour",
    d: 'Des cœurs qui rendent gentils les monstres déjà blessés (et les sorciers amoureux), en gardant les autres effets.',
  },
  {
    id: 'pyramid',
    a: 'triangle',
    b: 'mountain',
    n: 'Pyramide',
    d: 'Fait surgir une pyramide de pierre.',
  },
  {
    id: 'rocket',
    a: 'zigzag',
    b: 'arrow',
    n: 'Fusée folle',
    d: 'Une fusée qui part dans tous les sens et explose.',
  },
  {
    id: 'starlove',
    a: 'star',
    b: 'heart',
    n: "Étoiles d'amour",
    d: 'Chaque étoile filante qui touche soigne ton sorcier (un cœur au plus toutes les 30 s).',
  },
  {
    id: 'sawfish',
    a: 'saw',
    b: 'fish',
    any: 1,
    n: 'Poisson-scie',
    d: 'Dents de scie dehors + un poisson dedans = un vrai poisson-scie !',
  },
  {
    id: 'thundercloud',
    a: 'cloud',
    b: 'bolt',
    n: "Nuage d'orage",
    d: 'Le nuage lance des éclairs sur les monstres en dessous.',
  },
  {
    id: 'snowstorm',
    a: 'cloud',
    b: 'snow',
    n: 'Tempête de neige',
    d: 'Le nuage fait tomber de la neige qui gèle.',
  },
  {
    id: 'garden',
    a: 'cloud',
    b: 'tree',
    n: 'Jardin enchanté',
    d: 'La pluie fait pousser des fleurs et des arbres partout.',
  },
  {
    id: 'firenado',
    a: 'tornado',
    b: 'flame',
    n: 'Tornade de feu',
    d: 'Une tornade en flammes qui brûle tout.',
  },
  {
    id: 'sharknado',
    a: 'tornado',
    b: 'fish',
    n: 'Tornade à requins',
    d: 'La tornade crache des requins sur les monstres !',
  },
  {
    id: 'lovebomb',
    a: 'bomb',
    b: 'heart',
    n: 'Bombe à câlins',
    d: 'Une explosion plus douce qui rend gentils les monstres blessés.',
  },
  {
    id: 'puffer',
    a: 'fish',
    b: 'bomb',
    n: 'Poisson-globe explosif',
    d: 'Le poisson-globe gonfle… et explose !',
  },
  {
    id: 'surprise',
    a: 'portal',
    b: 'bomb',
    n: 'Bombe surprise',
    d: "La bombe tombe d'un portail et explose presque tout de suite.",
  },
  { id: 'serenade', a: 'note', b: 'heart', n: 'Moonwalk', d: 'Les monstres dansent en reculant !' },
  {
    id: 'rock',
    a: 'note',
    b: 'bolt',
    n: "Rock'n'roll",
    d: 'Les monstres dansent et prennent des décharges électriques.',
  },
  {
    id: 'spidernest',
    a: 'web',
    b: 'egg',
    n: "Nid d'araignées",
    d: 'Des petites araignées sortent de la toile et attaquent.',
  },
  {
    id: 'bouncyshield',
    a: 'shield',
    b: 'cushion',
    n: 'Bouclier rebondissant',
    d: 'Le bouclier renvoie les monstres très loin.',
  },
  {
    id: 'igloo',
    a: 'shield',
    b: 'snow',
    n: 'Igloo',
    d: "Un bouclier de glace qui gèle ceux qui l'attaquent.",
  },
  {
    id: 'chomp',
    a: 'tree',
    b: 'bite',
    n: 'Plante carnivore',
    d: 'Fait pousser une plante carnivore qui croque les monstres qui passent devant elle.',
  },
  {
    id: 'eel',
    a: 'fish',
    b: 'bolt',
    n: 'Anguille électrique',
    d: 'Le poisson devient une anguille qui traverse les monstres et électrise ceux d’à côté (même les spectres !).',
  },
  {
    id: 'fwork',
    a: 'bomb',
    b: 'star',
    n: "Feu d'artifice",
    d: 'La bombe lance des fusées qui éclatent en étoiles sur les monstres, surtout ceux qui volent.',
  },
  {
    id: 'vacuum',
    a: 'ghost',
    b: 'magnet',
    n: 'Aspirateur à fantômes',
    d: 'Un tourbillon qui aspire les spectres et les monstres volants, et les secoue très fort.',
  },
  {
    id: 'popcorn',
    a: 'dots',
    b: 'flame',
    n: 'Pop-corn',
    d: 'Chaque petite balle éclate en pop-corn brûlant qui touche aussi les monstres d’à côté.',
  },
  {
    id: 'net',
    a: 'web',
    b: 'arrow',
    n: 'Lance-filet',
    d: 'Un filet qui attrape les monstres volants et les fait tomber par terre.',
  },
  {
    id: 'aquarium',
    a: 'bubble',
    b: 'fish',
    n: 'Aquarium',
    d: "La bulle se remplit d'eau : un poisson rouge grignote le monstre, puis PLOUF ! ça éclabousse autour.",
  },
  {
    id: 'quicksand',
    a: 'hourglass',
    b: 'gravity',
    n: 'Sables mouvants',
    d: "Le sable tombe par terre : les monstres s'enfoncent, avancent tout doucement et ont mal.",
  },
  {
    id: 'frog',
    a: 'potion',
    b: 'cushion',
    n: 'Potion crapaud',
    d: 'Coâ ! Les monstres deviennent des grenouilles qui sautent en arrière. Ceux qui volent tombent !',
  },
];
const SYNM = {};
SYN.forEach(s => (SYNM[s.id] = s));

const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : d;
    } catch (e) {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  },
};
// the five spells that filled « Mes sorts » until 5.0.0: taken out of the saves too, unless the player changed them
const OLD_PRESETS = [
  { n: 'Boule de feu', l: ['mountain', 'flame'], s: false, d: false },
  { n: 'Poisson-scie glouton', l: ['fish', 'bite', 'arrow'], s: true, d: false },
  { n: 'Fusil à flocons', l: ['dots', 'snow', 'arrow'], s: false, d: false },
  { n: 'Parpaing rebondissant', l: ['square', 'cushion', 'cushion'], s: false, d: false },
  { n: 'Malédiction des ronces', l: ['tree', 'flame', 'arrow'], s: false, d: true },
];
const cleanL = l => (Array.isArray(l) ? l : []).filter(k => SM[k] && k !== 'saw').slice(0, MAXL);
let discovered = new Set(store.get('sw_disc', []).filter(id => SYNM[id]));
let grimoire = store.get('sw_grim2', []);
if (!Array.isArray(grimoire)) grimoire = [];
if (!store.get('sw_nopre', 0)) {
  const k = g => JSON.stringify([g.n, g.l, +g.s || 0, !!g.d]),
    P = OLD_PRESETS.map(k);
  grimoire = grimoire.filter(g => !g || !P.includes(k(g)));
  store.set('sw_grim2', grimoire);
  store.set('sw_nopre', 1);
}
