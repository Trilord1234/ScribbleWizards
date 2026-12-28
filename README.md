# Scribble Wizards

A small browser game I made with my little cousins. They invented the drawings: you build a **magic circle** out of hand-drawn symbols, and each symbol adds an effect to the ball your wizard shoots. Symbols are read from the outside of the circle to the inside, repeated symbols stack, and some pairs placed one after the other create secret **synergies**.

The game is in French.

## Play

No installation and no build step: open `index.html` in a recent browser (Chrome, Edge, Firefox or Safari).

If your browser blocks local files, serve the folder instead:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## How to play

| Action | Control |
|---|---|
| Play with a gamepad | Left stick: the arm, walking · RT: shoot · Ⓐ: choose, start the wave · Ⓑ: back · Ⓧ: shield · Ⓨ: grimoire · ☰: pause · the mini-games show their own buttons |
| Open the grimoire (spell book) | **Grimoire** button, the small circle in the top corner, or <kbd>G</kbd> (not during a wave) |
| Add a drawing | Click it on the right page of the grimoire |
| Reorder / remove | Arrows and ✕ on the left page, or click the circle to remove the last drawing |
| Aim and cast (arena) | Mouse or finger, click; hold to cast repeatedly, or <kbd>Space</kbd> |
| Close the grimoire | ✕, <kbd>Esc</kbd>, or click outside the book |
| Pause | <kbd>Esc</kbd> or the ☰ button in the top corner |
| Start the next wave | The ▶ tab on the right edge, which shows the monsters that are coming |
| Move on the adventure map | Arrow keys, ZQSD / WASD or click the ground; <kbd>Enter</kbd> to play a level you stand on |
| Map overview | <kbd>M</kbd>, mouse wheel or the button |
| Codex call ✦ (after the secret boss) | <kbd>E</kbd>, right-click or the ✦ button |
| Choose your circle (normal or Codex) | « Je joue avec » in the grimoire, or in the 📕 Codex |

The game pauses while the grimoire is open. A tutorial is played in the first fight, then on the map (Options → « Rejouer le tuto » to play it again).

### Updating

The title screen shows « ✨ Nouvelle version … disponible ! » when a new release is out. To install it, close the game and run `Mettre-a-jour.bat` (Windows, double-click) or `sh mettre-a-jour.sh` (Mac / Linux) in the game folder: it downloads the latest release from GitHub and replaces the game files. Your progress, spells and settings are kept by the browser, so they stay as long as the game stays in the same folder. Options → 💾 Exporter / 📂 Importer saves and restores everything in a file.

The first time the adventure starts, a 3D opening tells the beginning of the story in a grimoire on an alchemist's bench: the cousins' night light burns out, the wizard Titi promises them a new one and sets off, with the wrong grimoire, the one his little cousins drew in; their drawings become his spells. After each boss a page of the book shows the light he brought back, and why it would not do, until the very end. It can be skipped, and the opening watched again from Options → « 🎬 Revoir l’introduction ». Its source is in `intro/` (see `intro/README.md`).

If the game lags, turn on Options → « Panneau de performance »: a small panel shows the images per second, the time spent computing and drawing each frame, what is on screen and the graphics card the browser uses. « 📋 Copier le rapport » copies a short report (machine, browser, graphics card, the 5 slowest moments) to paste to the developer. If the panel says « accélération graphique désactivée », turn on hardware acceleration in the browser settings (Chrome / Edge: Settings → System → « Use graphics acceleration when available ») and restart the browser.

### Modes

- **Adventure**: an island map where your wizard walks freely, with a close view and an overview; 15 levels in 3 worlds hidden under fog until you reach them, each with 2 or 3 waves, obstacles, champion monsters and a boss at the end of every world. You start with 6 drawings and unlock more after most levels; some levels give a new wand instead, and every wand you own adds magic for your circle. You have 5 hearts; get hit at most once to earn 3 stars, finish a world to open its bonus challenge (a mini-game that wins a wizard robe; the choir also has a bonus level, « Le Séraphin Dévoré », once it is won), never to earn the « Intouchable » badge, and keep your wand from exploding to earn the « Sang-froid » badge. Progress is saved.
  - Beat the dragon to open the bonus stage **« Le Néant »**: you stand in the middle, monsters come from both sides, and the final boss waits at the end: the Star Devourer, with its own music and a shield quick-time event.
  - Beat the Star Devourer to unlock **hard mode** and the **dark mage**. Hard mode is a new game: monsters have 3× to 5× more HP, and you win back every drawing and wand from the start, with a separate set of spells. After the end credits, back home, Titi finds his real grimoire: the **Forbidden Codex**.
  - Fill the **empty star** on the south shore with every star from normal and hard mode to open the path to the heavens, and face the true final boss: the colossal **Seraph**, then the Star Devourer merged into it, and the **Last Judgement**. Win to see the ending.
- **Training**: break props and test your spells on a dummy that shows your damage per second.
- **Duel**: each player builds a circle for their wizard within a shared **magic budget** (6, 10, 15, 20 or free): the more magic, the more health they have. The wizards then fight on their own in one of four arenas picked at random (a castle library, a yeti's cave, a lava forge, a star tower) with floors, ladders and cover that breaks: each wizard knows its own spell and watches the enemy shots, looks for a good spot, climbs, hides, dodges and aims, spells can clash in mid-air, and a healing potion sometimes appears high up. Fighting from above hits 15 % harder.
- **Multiplayer**: coming soon.

Press <kbd>Esc</kbd> or the ☰ button to pause.

## Features

- 32 drawings (19 designed by the kids, 13 bonus), each with a magic cost
- **Stacking**: placing a drawing 2 or 3 times unlocks a level 2 and level 3 effect
- **Combined drawings**: every drawing keeps its effect; each one is a form, an aura or a symbol, and the ball shows the first form, the first aura and the first symbol from the outside in
- **Dark mage** (unlocked by beating the Star Devourer): a summoner with 25 % less direct damage and a little army of up to 6 creatures (skeletons, bats, spiders, ghosts, zombies) plus a Bone Giant, shown as 6 little skulls under his feet; beaten monsters can stand up again for him; 19 drawings get a dark variant
- 40 secret **synergies**, each with its own medallion, revealed in the synergy book when discovered (with a gold medal)
- **The Forbidden Codex**: a second magic circle with free magic and 2 effect drawings that every ball keeps, shot settings (balls, spread, bursts, direction, size, speed) and paths of 25 gates that each ball follows and that transform it in flight, with a guided tour, a guide and 11 ready-made spells
- Over 20 kinds of monsters (some with immunities, weaknesses, armour, shields, guards or bows, healers and cleansers, and versions that change with the biome), champions 3 bosses with several attack patterns and a colossal 5-phase eldritch final boss
- 6 painted backgrounds and epic effects (lights, hit-stop, combos, slow motion on bosses)
- Options: volumes (effects, music, spells), mute, real or synthesized instruments, background, screen shake, damage numbers, quality, performance panel
- Enemy shots you can shoot down: a big ball breaks several, little balls must team up
- Breakable props that crack progressively, status effects that stack on targets (fire, ice…)
- A soundtrack played by real recorded instruments: one theme per world, epic boss themes that grow with each phase, and mixed sound effects with reverb
- Automatic quality setting (resolution, particles, glow) to keep the game smooth, and an « Économie » mode for small machines (low resolution, few effects, 30 images per second)
- Spells, settings, discoveries and adventure stars saved locally in the browser

## Project structure

```
index.html          Page layout, menus and grimoire markup
css/style.css       Styles
js/data.js          Drawings, dark variants, synergies, stack levels, costs, saved settings
js/utils.js         Math, colour and canvas helpers
js/magic-circle.js  Symbol drawings and cached magic circle rendering
js/spells.js        Circle → spell description, fish species
js/codex.js         Forbidden Codex: second circle, shots, gate paths, ball physics hooks, runes
js/state.js         Wizards, game state, quality presets
js/audio.js         Sound engine, the music of every world and boss, sound effects
js/effects.js       Particles, floating texts, banners
js/arena.js         Arena layouts, prop colours
js/projectiles.js   Spell movement, collisions, hits, impacts, levels, synergies, zones
js/props.js         Breakable props, coins, plants
js/enemies.js       Monsters, waves, wizard status effects
js/duel.js          Start and end of a duel, spell clashes
js/duel-arenas.js   The duel's four arenas: floors and paths, the wizards' moves, camera and drawing, AI
js/adventure.js     New monsters, bosses, levels and saved progress
js/update.js        Simulation step
js/themes.js        Painted backgrounds, ambient particles, vignette
js/fx.js            Lights, ground marks, hit-stop, combos, boss bar
js/render.js        Background, props, monsters, wizards, spells, HUD
js/input.js         Canvas sizing, mouse, touch, keyboard
js/grimoire.js      The grimoire's « Ton sort » card, synergy links, drawing previews
js/tutorial.js      The playable tutorial: targets, guided tour of the grimoire and of the map
js/gamepad.js       The whole game with a gamepad: arm, triggers, menus, map, rumble
js/ui.js            Grimoire, buttons, settings, fullscreen
js/synergies.js     The newer synergies, the medallions of every synergy, the discovery medal
js/dark-robes.js    The dark mage's own costumes: the list and their drawing
js/dark-creatures.js  The dark mage's creatures and what they throw: drawings
js/dark-army.js     The dark mage's army: summoning, creature AI, raising, power-ups
js/menu.js          Title menu, level map, options, pause, results
js/main.js          Game loop and automatic quality
sounds/             Recorded instrument notes (mp3, CC BY 3.0)
```

The scripts are plain JavaScript loaded in order by `index.html` (no modules, no dependencies), so the game also works when opened straight from the disk. The recorded instruments of the music are in `sounds/`; when the page is opened straight from the disk the browser cannot read them, so they come from the jsDelivr CDN, and without internet the game plays synthesized versions of them. Load order matters: a file may use what earlier files define.

## Contributing

- Branches: `main` (stable releases), `develop` (integration), `feature/*`, `fix/*`, `docs/*` created from `develop`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `perf:`, `docs:`, `style:`, `refactor:`, `chore:`…
- Format with Prettier before committing: `npx prettier --write .`

## Ideas

- Desktop app (Electron or Tauri)
- Android / iOS app (Capacitor, or a PWA wrapped with PWABuilder)

## Credits

Created by **Trilord**, with the help of Claude.

Instrument samples: [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments) by Nicholaus Brosowsky, licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The files in `sounds/` were trimmed to a few seconds, mixed to mono and re-encoded; the originals are the npm packages `tonejs-instrument-*-mp3` on jsDelivr.

## Tech

HTML, CSS, vanilla JavaScript, Canvas 2D and the Web Audio API.
