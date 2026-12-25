'use strict';
/* Klon 8: Madenci bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  for (let i = 0; i < 7; i++) add(.5 + i * .5, 'pick' + (1 + i % 3), .6, .95 + (i % 2) * .1); add(1.6, 'coin', .4); add(3.6, 'coin', .4); add(.7, 'beep', .3, .7);
  add(4.5, 'pick1', .8, .8); add(4.5, 'stone', 1); add(4.52, 'land', .4); steps(5, 6.7, .3, .35); add(7, 'coin', .4); for (const t of [8.6, 9.6, 10.6]) add(t, 'coin', .5);
  add(10.1, 'wind', .4, .8); add(10.5, 'land', 1, .8); add(10.55, 'boom', .35, .8); add(11, 'roar', .7, .8);
  for (let t = 12; t < 18; t++) { add(t, 'fire', .55, .85 + (t % 2) * .1); add(t + .4, 'coin', .45, 1 + (t - 12) * .05); steps(t + .05, t + .35, .12, .4); } add(12, 'roar', .5);
  add(18.15, 'wind', .5, 1.1); add(18.1, 'roar', .5, 1.1); add(18.5, 'beep', .3, .7); for (let i = 0; i < 12; i++) add(19 + i * .2, 'fire', .14, 1.5 + (i % 3) * .1); steps(20.9, 21.8, .16, .4);
  add(22.65, 'lid', .9, 1.2); add(22.85, 'land', .9, .8); add(23, 'fire', .8, .6); add(23, 'roar', .7, .9); add(23.05, 'boom', .4, .8);
  add(26.45, 'lid', .8); add(26.55, 'coin', .5); add(27.95, 'cash', .5);
  steps(29, 30.6, .27, .4); add(29.05, 'lid', .25, .7); add(29.9, 'lid', .25, .7); for (const t of [31, 31.25, 31.5]) add(t, 'knock', .8);
  for (const t of [32.05, 32.3]) add(t, 'knock', .6, .9); add(32.5, 'urk', .22, 1.3); add(33, 'doorO', .6); steps(33.2, 34.2, .27, .35); add(34.35, 'spin', .6); add(35, 'rev', 1.1); add(35.02, 'rev', .4, .6); add(37.8, 'fall', .7); add(37.6, 'urk2', .3, 1);
  for (let t = 39.4; t < 41; t += .74) add(t, 'blood', .08, 1.6); add(39.7, 'urk', .14, 1.2); add(40.2, 'coin', .2);
});
const LOOPS = [['amb', .35, 0, 11.9, 12.4], ['amb', .3, 24.8, 28.9]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-8 açgözlü yürüyüş: kazma vuruşta, her ölçü bir basamak yukarı */
  const HOP = [62, 65, 69, 70, 69, 65, 62, 61], HOT = [62, 65, 69, 74, 73, 69, 70, 65, 62, 65, 69, 77, 74, 73, 70, 61];
  for (let t = 0; t < 8; t += .5) { pluck(t, [38, 45, 41, 45, 38, 46, 41, 37][(t * 2) % 8], .34, .3); if (t >= 2) box(t + .25, HOP[(t * 2) % 8] + (t >= 6 ? 12 : 0), .13, .7); } for (let t = 2; t < 8; t += .25) hat(t, t % .5 ? .1 : .05); pad(5, [50, 57, 62, 65], 3, .028); for (const [t, n] of [[5, 74], [5.25, 77], [5.5, 81], [6, 86]]) box(t, n, .16, 1.6);
  /* 8-12 gölge */
  pad(8, [26, 38, 44], 4, .036); for (let t = 8; t < 10.5; t += .5) heart(t, .5); box(8.5, 74, .1); box(9.5, 73, .1); drop(10.5, .9, 1.3); riser(10.7, 1.25);
  /* 12-22 kovalamaca */
  drop(12, 1, 1.8); drop(16, .8, 1); drop(18, .8, 1);
  for (let b = 0; b < 5; b++) {
    const t = 12 + b * 2, st = b < 2 ? 0 : b < 4 ? 1 : 3, R = 26 + st, fill = b % 2 === 1;
    for (const s of [0, 3, 6, 8, 11, ...(fill ? [13, 14] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, R + (s === 11 ? 3 : 0), .32, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) { clap(t + 1.75, .3); clap(t + 1.875, .35); }
    for (let s = 0; s < 16; s++) { hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .07 : .12, s % 4 === 2 ? .1 : .04); bell(t + s * .125, HOT[s] + st + (b === 4 ? 12 : 0), s % 2 ? .13 : .22); } pad(t, [R + 24, R + 27, R + 31], 2.1, .014);
  }
  for (let t = 22; t < 23; t += .125) clap(t, .12 + (t - 22) * .3); riser(21.6, 1.4);
  /* 26-32 kurtuluş: aynı ezgi majöre döner */
  [[26.5, 74], [26.62, 78], [26.75, 81], [26.87, 86]].forEach(([t, n]) => box(t, n, .26, 1.6)); for (let t = 29; t < 32; t += .25) box(t, [62, 66, 69, 74, 71, 74, 69, 66][(t * 4) % 8] + 12, .15, .8); for (let t = 29; t < 32; t += .5) { pluck(t, [38, 45, 43, 45, 38, 45][(t - 29) * 2], .32, .3); hat(t + .25, .1); }
  /* 32-42 kapı: kalp, tetik, damga boyunca eve dönüş ezgisi minör ve yavaş */
  for (let t = 32; t < 35; t += t < 34 ? .5 : .25) heart(t, .4 + (t - 32) * .14); pad(32, [38, 44, 50], 3, .03);
  [[35.75, 74], [36.25, 73], [36.75, 69], [37.25, 65]].forEach(([t, n]) => box(t, n, .16, 1.6));
  pad(39, [38, 45, 50, 53], 3, .028); [[39.25, 62], [39.75, 65], [40.25, 69], [40.75, 50]].forEach(([t, n]) => box(t, n, .26, t > 40.4 ? 1.2 : 2));
}
