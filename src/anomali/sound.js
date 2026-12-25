'use strict';
/* Klon 6: Anomali bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  add(.4, 'beep', .3); add(2, 'doorO', .6); steps(2.1, 2.5, .1, .4); add(2.2, 'urk', .25, 1.3); add(4, 'scream5', .3, 1.1); steps(4, 5.8, .11, .35); steps(4, 6.6, .34, .35); add(7, 'doorO', .6); steps(7.3, 7.9, .3, .35);
  add(8, 'doorO', .4); steps(8.2, 9.5, .32, .35); add(8.9, 'doorC', .4); add(9.8, 'insert', .5); add(10.6, 'beep', .6); add(11, 'error', .9); add(11, 'zap', .6); add(11.05, 'sparks', .7);
  add(12, 'boom', .4, 1.3); for (const t of [13, 13.5, 14.25, 14.5, 15]) { add(t, 'zap', .6, .9 + (t % 1) * .3); add(t, 'sparks', .5); } for (const t of [14, 18, 22, 25.5]) add(t, 'page', .8);
  for (const t of [16.5, 17, 17.5, 18, 18.5, 19]) add(t, 'phase', .6, 1.3); add(16, 'portal', .5);
  for (const t of [20.5, 21.5, 22.5]) add(t, 'fire', .4, .9); add(20.8, 'weld', .2, .7); add(22, 'weld', .15, .7);
  add(24, 'bamf', .8, .7); add(24, 'portal', .6, .6); for (const [t, k] of [[25.5, 'clang'], [26, 'clang'], [26.5, 'clang'], [27, 'clang'], [27.5, 'clang']]) { add(t, k, .4, .8 + (t % 1) * .4); add(t + 1.6, 'phase', .25, .6); }
  add(28, 'portal', .5, .5); add(30, 'dust', .9, .8); add(30, 'blood', .8); add(32.3, 'boom', .9, .9); add(32.3, 'bamf', .8); add(31.5, 'ding', .5);
  add(33, 'doorO', .6); steps(33.2, 34.5, .22, .4); add(35, 'page', .7); for (let t = 36.9; t < 38.6; t += .74) add(t, 'blood', .08, 1.6); add(37.2, 'urk', .16, 1.2);
});
const LOOPS = [['siren', .07, 2, 8], ['siren', .045, 12, 24], ['wind', .5, 24, 30, 30.2], ['wind', .35, 31.45, 32.25]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-12 merak: kutu melodisi, tıkırtı, yükseliş */
  const TUNE = [69, 75, 74, 70, 69, 63, 65, 68];
  for (let t = 0; t < 11; t += .5) box(t, TUNE[(t * 2) % 8], .2, 1.2); for (let t = 0; t < 12; t += 4) pad(t, [33, 45, 51, 56], 4.3, .026); for (let t = 4; t < 11; t += .25) hat(t, t % .5 ? .05 : .12); for (let t = 4; t < 11; t += .5) pluck(t, [33, 33, 39, 38][(t * 2) % 4] + 12, .28, .3);
  for (let t = 4.5; t < 11; t += 1) clap(t, .15); riser(8.8, 3); for (let t = 11; t < 11.9; t += t < 11.5 ? .25 : .125) clap(t, .16 + (t - 11) * .25);
  /* 12-30 dört aşama: her aşamada yarım ses yukarı */
  drop(12, 1, 1.8); for (const t of [16, 20, 24]) drop(t, .8, 1);
  const RIFF = [[0, 6, 5, 0, 11, 0, 6, 5, 0, 6, 12, 0, 11, 6, 5, 1], [0, 6, 5, 0, 13, 0, 12, 11, 0, 6, 5, 0, 1, 0, 6, 8]];
  for (let b = 0; b < 9; b++) {
    const t = 12 + b * 2, st = Math.min(3, b >> 1), R = 33 + st, fill = b % 2 === 1;
    for (const s of [0, 3, 6, 10, ...(fill ? [13, 14] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, R, s === 10 ? .7 : .32, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) { clap(t + 1.75, .3); clap(t + 1.875, .35); }
    for (let s = 0; s < 16; s++) hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .07 : .12, s % 4 === 2 ? .1 : .04); if (st > 1) for (let s = 0; s < 8; s++) hat(t + 1 + s * .0625 * 2 + .0625, .07);
    RIFF[b % 2].forEach((n, i) => bell(t + i * .125, 69 + st + n - (i % 4 ? 0 : 12), i % 2 ? .15 : .25)); pad(t, [R + 24, R + 30, R + 35], 2.1, .014);
  }
  riser(27, 2.95);
  /* 33-40 sessizlik ve oda */
  drop(32.35, 1, 1.6); pad(33, [33, 45, 51, 56], 3.5, .03); for (const [t, n] of [[33.5, 69], [34, 75], [34.5, 74], [35, 70], [35.75, 69]]) box(t, n, .22, 1.8);
  pad(36.5, [45, 52, 57, 60], 3.5, .022); [[36.75, 69], [37.25, 76], [37.75, 72], [38.25, 76], [38.75, 57]].forEach(([t, n]) => box(t, n, .26, t > 38.4 ? 1.2 : 2));
}
