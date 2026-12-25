'use strict';
/* Klon 11: Temizlikçi bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  for (const t of [.4, 1.4, 2.4]) add(t, 'slosh', .4, 1.5); add(3.28, 'bonk', .9, 1.4); steps(4, 5, .2, .35); steps(7.1, 8, .2, .35);
  add(8.05, 'match', .2); add(8.3, 'eblood', .35, .8); add(9.6, 'slosh', .8, 1.3); add(10.4, 'slosh', .7, 1.4); add(11.1, 'ding', .15, 1.3);
  for (const t of [12.1, 13.1, 14.1, 14.8, 15.5]) add(t, 'eblood', .22, 1.3); for (const t of [13.4, 14.2, 14.95, 15.8, 16.6, 17.3]) { add(t, 'slosh', .95, 1.7); add(t + .1, 'beep', .14, 1.5); }
  steps(18.3, 19.75, .13, .45); add(19.78, 'slip', 4.5); add(20.33, 'fall', .7); add(20.35, 'beep', .14, 1.5); steps(19.9, 20.75, .13, .4); add(20.8, 'slip', 4.5, .9); add(21.33, 'fall', .8, .85); add(21.36, 'urk', .5); add(21.4, 'beep', .14, 1.5);
  add(25.38, 'page', 1.6); add(25.65, 'ding', .22, 1.5);
  add(28.08, 'slosh', 1, 1.8); add(28.75, 'xblood', .55); add(29.15, 'fall', .35, 1.3); add(30.32, 'bonk', .5, 1.6);
  steps(31, 31.7, .2, .35); add(31.9, 'coin', .7); add(32.2, 'bonk', 1, 1.8); add(35.22, 'clang', .4, .7); add(35.24, 'beep', .2, 1.5); add(35.48, 'clang', .45, .65);
  add(36.35, 'bang', .55, .8); add(36.36, 'clang', .7, .55); add(36.38, 'splat', .5); add(38.1, 'coin', .25, 1.4);
  steps(39.05, 39.9, .2, .3); add(40.48, 'bonk', .9, 1.4); add(41.1, 'slosh', .4, 1.5);
  add(42.05, 'coin', .5); add(42.4, 'bonk', 1, 1.8); steps(42.95, 43.5, .16, .3); add(44.15, 'coin', .4, 1.2); add(47.6, 'ding', .08, .8);
});
const LOOPS = [['rend', .45, 22.95, 25, 25.5], ['nars', .5, 24, 25.1, 25.5], ['nars', .3, 27, 28.3, 28.75], ['creak', 1.3, 35.55, 36.3, 36.35]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  const oom = (t, R, v = .24) => { pluck(t, R, v, .3); pluck(t + .5, R + 7, v * .8, .3); for (const d of [.25, .75]) { pluck(t + d, R + 24, v * .45, .12); pluck(t + d, R + 28, v * .4, .12); } };   // bas ve akor sırayla: işini bilen adımlar
  const tune = (t, o, v, l = .7) => [[0, 72], [.25, 76], [.5, 79], [1, 77], [1.25, 74], [1.5, 76], [2, 74], [2.25, 77], [2.5, 71], [3, 72]].forEach(([d, n]) => box(t + d, n + o, v, l));
  /* 0-8 paspas ıslığı */
  for (let b = 0; b < 8; b++) { oom(b, [36, 41, 43, 36, 36, 41, 43, 43][b], .36); hat(b + .25, .1); hat(b + .75, .1); } tune(0, 0, .23); tune(4, 0, .2);
  /* 8-12 ayin, paspas gelince bozulur */
  drop(8, .5, 1.4); pad(8, [26, 38, 41, 44], 2, .045); pad(10, [25, 37, 44], 2, .04); for (let t = 8; t < 10; t += .5) heart(t, .55); [[8.5, 62], [9, 63], [9.5, 68]].forEach(([t, n]) => box(t, n, .15, 1.6)); riser(11, .95);
  /* 12-21 kovalamaca: aynı ezgi, minörde */
  drop(12, .9, 1.3); const R = [26, 26, 31, 33, 26, 29, 31, 33, 26], A = [0, 12, 7, 12, 3, 12, 7, 15];
  for (let b = 0; b < 9; b++) {
    const t = 12 + b; kick(t, 1); kick(t + .5, 1); clap(t + .5, .5); if (b % 2) kick(t + .875, .7); for (const d of [0, .375, .75]) sub(t + d, R[b], .22, .75);
    for (let s = 0; s < 8; s++) { hat(t + s * .125, s % 2 ? .07 : .14, .04); bell(t + s * .125, R[b] + 36 + A[s], s % 4 ? .1 : .18); }
  }
  for (const t of [12, 16]) [[0, 74], [.25, 77], [.5, 81], [1, 79], [1.25, 76], [1.5, 77], [2, 76], [2.25, 79], [2.5, 73], [3, 74]].forEach(([d, n]) => pluck(t + d, n - 12, .3, .3));
  drop(20.3, .4, .8); drop(21.33, .5, 1); [[21.75, 69], [22, 65], [22.25, 62]].forEach(([t, n]) => box(t, n, .13, .8));
  /* 23-28 Nar'Sie; form uzatılınca müzik susar */
  riser(23, .7); drop(23.7, 1, 1.6); pad(23.7, [26, 33, 38, 41, 45], 1.7, .07); pad(24.4, [25, 32, 37, 44], 1.2, .06); for (const t of [23.75, 24.25, 24.75]) { kick(t, .9); sub(t, 26, .4, .8); }
  [[26.5, 84], [27, 84], [27.5, 84]].forEach(([t, n]) => bell(t, n, .07, .08));
  /* 28-31 kapanır */
  riser(28.1, .6); drop(28.95, .8, 1.4); [[29.1, 74], [29.4, 72], [29.7, 69], [30.05, 72]].forEach(([t, n]) => box(t, n, .13, 1)); pad(29.1, [36, 43, 52], 1.9, .024);
  /* 31-36 asansör müziği, devrilmeye kadar */
  for (let b = 0; b < 5; b++) { oom(31 + b, [41, 38, 43, 36, 41][b], .34); hat(31.25 + b, .08); hat(31.75 + b, .08); } tune(31, 5, .24); pad(31, [53, 57, 60, 64], 2.1, .022); pad(33, [55, 59, 62, 65], 2.1, .022); [[34.5, 81], [35, 84]].forEach(([t, n]) => box(t, n, .12, .8));
  /* 38-42 yeni temizlikçi: ilk ezgi, alçaktan */
  for (const [t, n] of [[39, 36], [40, 41], [41, 43]]) oom(t, n, .28); tune(39, -12, .24);
  /* 42-50 Joseph */
  pad(42.4, [38, 45, 50], 1.6, .024); for (const t of [42.95, 43.3, 43.65]) heart(t, .45); box(44.2, 76, .13, .9); box(44.45, 79, .13, .9);
  pad(45, [34, 46, 53], 2.1, .028); [[45, 69], [45.5, 72], [46, 74], [46.75, 72]].forEach(([t, n]) => box(t, n, .16, 1.6)); pad(46.5, [29, 41, 48, 53, 57], 3, .042); [[47, 77], [47.5, 76], [48, 72], [48.75, 65]].forEach(([t, n]) => box(t, n, .17, 1.2));
}
