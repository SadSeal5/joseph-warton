'use strict';
/* Klon 7: Mühendis bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  add(.4, 'beep', .35); add(.95, 'insert', .5); add(1, 'emit', .5); add(1.5, 'emit', .3); add(1.5, 'beep', .3, .8); steps(2.9, 4, .3, .35);
  steps(4, 4.7, .24, .35); add(4.75, 'fall', .35); add(7, 'beep', .5);
  add(8.2, 'acc1', .4); add(8.7, 'emit', .3); steps(9, 10.2, .3, .25); add(10.3, 'beep', .3, .8);
  add(12, 'boom', .45, 1.2); for (const t of [12.5, 13, 13.5]) add(t, 'sparks', .4); add(13, 'acc2', .4);
  add(14, 'glass', .6); add(14, 'sparks', .4); add(14.05, 'beep', .3, .8); add(15, 'flicker', .6); add(15.5, 'flicker', .5); add(16.05, 'beep', .3, .8); add(16.5, 'glass', .6, .9); add(16.5, 'sparks', .4); add(16.95, 'beep', .3, .8);
  add(18, 'doorO', .6); steps(18.15, 19.3, .24, .35); add(19.5, 'page', 1); for (const t of [18.5, 20, 21]) add(t, 'acc1', .35); add(21, 'fire', .25, 1.3); steps(20.9, 21.9, .24, .35); add(21.5, 'doorO', .6);
  add(22.1, 'scream5', .3, 1.1); steps(22, 25, .11, .35); for (const t of [22.5, 23.5, 24.5]) add(t, 'clang', .3); for (const t of [22, 23, 24]) add(t, 'sparks', .4);
  add(25, 'doorO', .4); steps(25, 25.8, .24, .35); add(25.3, 'beep', .3, .8); add(28.4, 'bite', .8); add(29.4, 'bite', .8); for (let t = 25; t < 30; t++) add(t, 'beep', .35 + (t - 25) * .06, 1 + (t - 25) * .06);
  add(30.3, 'boom', .6, .8); add(30.4, 'boom', .5, .6); add(30.35, 'far', .5); add(32.35, 'far', .25, .8);
  add(33.9, 'beep', .3, .8); for (const t of [34, 34.5, 35, 35.5]) add(t, 'error', .16, 1.2); add(35.75, 'flicker', .4);
  add(36.05, 'far', .22, .7); add(36.2, 'flicker', .4); for (let t = 37.4; t < 38.8; t += .74) add(t, 'blood', .08, 1.6); add(37, 'urk', .14, 1.2);
});
const LOOPS = [['calm', .3, 1, 3.6], ['eng', .4, 3.7, 7, 7.015],   // tek alarm: susturulduğu an kesilir
   ['delam', .18, 8, 9], ['delam', .22, 12, 14], ['delam', .08, 14, 18], ['delam', .34, 18, 22], ['delam', .12, 22, 29.9], ['wind', .14, 33, 35.9]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-8 tembel ninni: yavaş kutu melodisi, sallanan bas; alarm susunca müzik de susar */
  const LULL = [64, 67, 71, 67, 66, 69, 72, 69, 64, 67, 71, 74, 72, 69, 66, 62];
  for (let t = 0; t < 8; t += .5) box(t, LULL[(t * 2) % 16], .2, 1.3); for (let t = 0; t < 8; t += 1) pluck(t, [40, 43, 42, 38][t % 4], .3, .5); for (let t = .5; t < 8; t += 1) hat(t, .1, .06); pad(0, [40, 52, 55, 59], 4.2, .024); pad(4, [38, 50, 54, 57], 4, .024);
  /* 8-12 sessizlik: yalnız kalp ve uğultu, sonda yükseliş */
  for (let t = 8; t < 12; t += 1) heart(t, .45 + (t - 8) * .1); pad(8, [28, 40, 46], 4, .03); box(9, 76, .1, 1.4); box(9.5, 71, .1, 1.4); box(11.25, 64, .16, .7); riser(10.6, 1.35);
  /* 12-30 ninni bozulur: aynı ezgi, davul ve bas altında */
  drop(12, 1, 1.8); for (const t of [16, 18, 22, 25]) drop(t, .8, 1);
  for (let b = 0; b < 9; b++) {
    const t = 12 + b * 2, st = b < 5 ? 0 : b < 7 ? 1 : 2, R = 28 + st, fill = b % 2 === 1, last = b === 8;
    for (const s of last ? [0, 4, 8, 12] : [0, 3, 6, 10, ...(fill ? [13, 14] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, R + (s === 10 ? 3 : 0), s === 10 ? .7 : .34, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) { clap(t + 1.75, .3); clap(t + 1.875, .35); } if (last) for (let s = 0; s < 16; s++) clap(t + s * .125, .1 + s * .025);
    for (let s = 0; s < 16; s++) { hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .07 : .12, s % 4 === 2 ? .1 : .04); bell(t + s * .125, LULL[(s + b * 4) % 16] + st + (s % 4 ? 0 : -12) + (s % 8 === 5 ? 1 : 0), s % 2 ? .13 : .22); }
    pad(t, [R + 24, R + 27, R + 34], 2.1, .014);
  }
  riser(26.8, 3.1);
  /* 33-40 uzay ve oda: ninni son kez, kırık */
  pad(33, [28, 40, 47, 52], 3.1, .026); [[33.5, 64], [34.25, 67], [35, 71]].forEach(([t, n]) => box(t, n, .2, 1.8)); pad(36, [40, 52, 55, 59], 4, .024); [[36.75, 64], [37.25, 67], [37.75, 71], [38.25, 67], [38.75, 52]].forEach(([t, n]) => box(t, n, .26, t > 38.4 ? 1.2 : 2));
}
