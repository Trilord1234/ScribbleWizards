# The opening of the game (`js/intro.js`)

The 3D opening (the alchemist's bench, the grimoire, the story) is written with [three.js](https://threejs.org) in `src/intro.js`. The pages of the grimoire (their text, the illuminated letter, the picture of Titi and his cousins, and how they draw themselves) are painted in `src/pages.js`.
The game cannot load modern JavaScript modules when it is opened straight from the disk, so the scene and the parts of three.js it uses are bundled into one classic script, `../js/intro.js`, which the game loads only when the opening plays.

To change the opening:

1. Edit `src/intro.js` or `src/pages.js`.
2. In this folder, once: `npm install`
3. Then, after each change: `npm run build` (it rewrites `../js/intro.js`).
4. Open the game and use Options → « 🎬 Revoir l’introduction ».

The game calls `window.SWIntro.play({ gate, drawWiz, low, mute, start, event })`:

- `gate`: show the « ▶ Écouter l’histoire » screen first (needed the first time, for the sound and the voice to be allowed);
- `drawWiz(ctx, x, y, scale, t, robe)`: draws a wizard of the game on the right-hand page;
- `low`: a lighter scene for weak devices (no shadows, less dust);
- `mute`: no voice (the subtitles stay);
- `start()`: called when it starts (the game starts its music there);
- `event(name)`: `glow`, `open`, `page`, `line1`, `tit`, `cousins`, `end`, `skip` (the game plays its sounds).

The voice is the browser's French voice (speech synthesis); its words appear as subtitles as they are said.

The book uses two free fonts, packed into `../js/intro.js` (so they also work offline): IM Fell English (the text, by Igino Marini) and Cinzel Decorative (the chapter title and the big L, by Natanael Gama). Both are under the SIL Open Font License and come from the `@fontsource` packages.
