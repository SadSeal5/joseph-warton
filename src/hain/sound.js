'use strict';
/* Klon 5: Hain bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  add(.3, 'flicker', .4); add(2, 'beep', .6); add(2.1, 'insert', .35, 1.3); steps(4, 5.6, .3, .35); add(8, 'clang', .5); add(8, 'insert', .5, .7); add(8, 'spin', .6); add(8.5, 'rack', .6); add(9, 'pisRack', .7);
  add(11, 'saberOn', 1); steps(12, 14.5, .3, .45); add(15, 'saber', .8); add(15, 'sparks', .8); add(15, 'doorO', .6); add(16, 'doorO', .5);
  add(17, 'rev', 1); add(17.05, 'blood', .7); add(17.45, 'fall', .8); for (const t of [18, 18.25, 18.5, 18.75, 19]) add(t, 'smg', .75); add(18.9, 'scream5', .45); add(19.45, 'fall', .8);
  for (const t of [20.5, 21, 21.5, 22, 22.5, 23]) { add(t, 'laser', .6); add(t + .1, 'block', .6, 1 + (t % 1) * .2); } steps(20, 23.4, .4, .4); add(23.9, 'saber', 1, .9); add(24, 'blood', 1); add(24, 'boom', .35, 1.5); add(25.4, 'fall', .8);
  add(26, 'doorO', .6); steps(26.1, 26.9, .25, .5); add(27, 'laser', .8, .85); add(27.5, 'laser', .8, .85); add(27.08, 'blood', .4); add(27.58, 'blood', .4); add(27.2, 'doorC', .4);
  for (const t of [28, 28.5, 29, 29.5]) add(t, 'rev', .75); for (const t of [28, 28.125, 28.25, 28.625, 28.75, 28.875, 29.125, 29.25, 29.375, 29.625]) add(t, 'smg', .5); for (const t of [28.25, 28.75, 29.25]) add(t, 'pis', .6);
  add(30.4, 'saber', 1, .8); add(30.5, 'blood', 1); add(30.5, 'boom', .45, 1.3); add(30.55, 'scream1', .45); add(31.8, 'fall', .8); add(29.7, 'ding', .5);
  steps(32, 33.2, .3, .4); add(32.5, 'beep', .7); add(33.1, 'saberOff', .8); add(34.4, 'spin', .5); add(35.5, 'rev', 1); add(35.52, 'smg', .6); add(35.75, 'fall', .6);
  for (let t = 36.4; t < 38.6; t += .74) add(t, 'blood', .08, 1.6); add(37, 'urk', .16, 1.2);
});
const LOOPS = [['siren', .07, 17.4, 24], ['siren', .06, 25.2, 30.5], ['siren', .03, 32, 35.4]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-12 sinsi: bas yürüyüşü, tıkırtı, sonra yükselen gerilim */
  const WALK = [33, 33, 36, 33, 39, 38, 36, 32];
  for (let t = 0; t < 10; t += .5) pluck(t, WALK[(t * 2) % 8] + 12, .34, .38); for (let t = 0; t < 10; t += .25) hat(t, t % .5 ? .05 : .11); for (let t = 4.5; t < 10; t += 1) clap(t, .16);
  for (let t = 0; t < 12; t += 4) pad(t, [33, 45, 48, 51], 4.3, .026); for (const [t, n] of [[2, 81], [2.25, 84], [5, 76], [6, 75], [7, 72], [8, 81], [8.5, 84], [9, 87], [9.5, 88]]) bell(t, n - 12, .2);
  riser(8.8, 3); for (let t = 10; t < 11; t += .5) heart(t, .8); for (let t = 11; t < 11.9; t += t < 11.5 ? .25 : .125) clap(t, .16 + (t - 11) * .25);
  /* 12-32 baskın: davul, bozuk bas, çan */
  const ROOT = [33, 33, 36, 32], RIFF = [[69, 0, 72, 69, 0, 75, 0, 74, 72, 0, 69, 0, 68, 0, 69, 0], [69, 0, 72, 69, 0, 76, 0, 75, 72, 0, 69, 0, 81, 0, 80, 0], [72, 0, 75, 72, 0, 79, 0, 78, 75, 0, 72, 0, 71, 0, 72, 0], [68, 0, 71, 68, 0, 74, 0, 72, 71, 0, 68, 0, 80, 0, 83, 0]];
  drop(12, 1, 1.8);
  for (let b = 0; b < 10; b++) {
    const t = 12 + b * 2, c = b % 4, fill = c === 3 || b === 9;
    for (const s of [0, 3, 6, 8, 11, ...(fill ? [13, 14] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, ROOT[c], s === 11 ? .6 : .32, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) { clap(t + 1.75, .3); clap(t + 1.875, .35); }
    for (let s = 0; s < 16; s++) hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .06 : .12, s % 4 === 2 ? .1 : .04); if (b % 2) for (let s = 0; s < 4; s++) hat(t + .75 + s * .0625, .1);
    RIFF[c].forEach((n, i) => { if (n) bell(t + i * .125, n, b ? .26 : .18); }); pad(t, [ROOT[c] + 24, ROOT[c] + 27, ROOT[c] + 30], 2.1, .014);
  }
  /* 32-40 ihanet ve oda */
  drop(32, 1, 2.4); for (let t = 32; t < 35.4; t += .5) heart(t, .7); pad(32, [33, 45, 48, 51], 3.4, .03); for (const [t, n] of [[33, 69], [34, 68], [35, 63]]) box(t, n, .2, 1.6);
  drop(35.5, 1.1, 2); pad(36, [45, 52, 57, 60], 4, .022); [[36.5, 69], [37, 76], [37.5, 72], [38, 76], [38.5, 69], [39, 57]].forEach(([t, n]) => box(t, n, .26, t > 38.4 ? 1.5 : 2));
}
