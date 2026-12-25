'use strict';
/* Klon 9: Rahip bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  add(1.8, 'page', .5); add(4, 'flicker', .5); add(4.5, 'creak', .35, 1.2); add(4.6, 'abs1', .4, 1.2); steps(5.1, 6.2, .2, .3); add(6.9, 'page', .3);
  steps(8, 9.1, .27, .35); add(10.6, 'abs3', .25, .7);
  add(12, 'abs1', .9); add(12.02, 'gore', .5); for (const [t, s] of [[13, 'scream1'], [15, 'urk'], [17, 'scream5']]) { add(t - .08, 'slice', .9); add(t, 'gore', .6, 1.1); add(t + .03, s, .4, 1.05); add(t + .5, 'fall', .6); add(t + .55, 'page', .5); }
  steps(14.1, 14.9, .15, .3); steps(16.1, 16.9, .15, .3);
  add(18.2, 'bang', .45, .8); add(18.25, 'doorO', .4); add(18.27, 'clang', .3); steps(18.4, 19, .15, .4); steps(18.8, 19.6, .2, .25); add(20.75, 'abs5', .6, 1.4); add(21, 'gore', .8); add(21.02, 'slice', .5, .7); add(21.06, 'urk2', .4); add(21.8, 'fall', .7);
  for (let i = 0; i < 6; i++) add(22.15 + i * .25, 'wind', 2.5, 2.2); add(24.9, 'abs7', .9); add(25.3, 'abs3', .6, .9);
  for (let i = 0; i < 6; i++) add(28.2 + i * .25, 'match', .3, 1 + i * .04); add(29.6, 'ghost', .3); add(29.8, 'abs5', .2, .6);
  for (const t of [32.5, 32.75, 33]) add(t, 'knock', .8); add(33.3, 'ghost', .25, .8); add(34.3, 'cock', .5); add(36.1, 'doorO', .6); add(36.9, 'flicker', .4);
  for (let t = 38.4; t < 40; t += .74) add(t, 'blood', .08, 1.6); add(40.17, 'flicker', .8); add(40.8, 'clang', .3, .5); add(41, 'abs3', .4, .6); add(41.1, 'ghost', .3, .7);
});
const LOOPS = [['creak', .5, 40.75, 42.3, 42.9], ['creak', .5, 9.2, 11.5, 12], ['cha', .3, 0, 11.6, 12], ['cha', .22, 28, 31.6, 32]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-8 ilahi: kilise kadansı, son akor her seferinde biraz yanlış */
  const HYM = [[0, [53, 60, 65, 69], 72], [1, [55, 58, 62, 67], 74], [2, [48, 60, 64, 67], 76], [3, [53, 57, 60, 65], 77]];
  for (const [i, ns, m] of HYM) { pad(i, ns, 1.3, .035); box(i, m, .15, 1.2); box(i + .5, m - 5, .09, .9); }
  pad(5, [50, 57, 62, 65], 1.6, .03); pad(6.5, [49, 56, 61, 65], 1.6, .03); box(6, 74, .12); box(6.5, 73, .12); box(7.25, 69, .12);
  /* 8-12 itiraf */
  pad(8, [38, 45, 53], 2.1, .034); pad(10, [38, 44, 53], 2.1, .038); for (let t = 9; t < 11.5; t += .5) heart(t, .35 + (t - 9) * .1); box(9, 74, .1); box(10, 73, .1); box(11, 68, .1); riser(10.6, 1.35);
  /* 12-22 katliam: org arpeji */
  drop(12, 1, 1.8); drop(18, .8, 1); const ORG = [62, 65, 69, 74, 69, 65, 61, 65, 69, 73, 69, 65, 62, 65, 70, 74], ROOT = [26, 26, 22, 25, 26];
  for (let b = 0; b < 5; b++) {
    const t = 12 + b * 2, R = ROOT[b], fill = b % 2 === 1;
    for (const s of [0, 4, 6, 8, 12, ...(fill ? [10, 14] : [])]) { kick(t + s * .125, 1.15); sub(t + s * .125, R + 12 * (s === 6), .42, .85); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) { clap(t + 1.75, .3); clap(t + 1.875, .35); }
    for (let s = 0; s < 16; s++) { hat(t + s * .125, s % 4 === 2 ? .18 : .08, s % 4 === 2 ? .1 : .04); bell(t + s * .125, ORG[s] + (b === 2 ? 3 : b === 3 ? -1 : 0) + (b === 4 ? 12 : 0), s % 2 ? .16 : .28); } pad(t, [R + 24, R + 31, R + 36, R + 39], 2.1, .02);
  }
  /* 22-26 kucak: ilahi geri gelir, bir oktav aşağıda */
  pad(22, [41, 48, 53, 57], 2, .034); pad(24, [38, 45, 50, 53], 2.4, .036); [[22.5, 72], [23, 74], [23.5, 76], [24, 77], [24.75, 74], [25.25, 73]].forEach(([t, n]) => box(t, n, .15, 1.5)); for (let t = 24.5; t < 26; t += .5) heart(t, .5); riser(25, 1.05);
  /* 28-32 aynı ilahi, beş ses birden */
  for (const [i, ns, m] of HYM) { pad(28 + i, [...ns.map((n) => n - 12), ns[0] + 1], 1.3, .034); for (const d of [0, 3, 7, 12]) box(28 + i + d * .006, m - 12 + d, .07, 1.4); }
  /* 32-44 kapı, karanlık, gölge */
  for (let t = 33; t < 36; t += .5) heart(t, .35 + (t - 33) * .12); pad(32, [38, 44, 50], 4, .028); pad(36.2, [37, 44, 49], 1.8, .03); pad(38, [38, 45, 50, 53], 2, .028); drop(40.78, 1, 1.8); pad(40.8, [26, 38, 44, 50], 2.2, .045); for (let t = 41; t < 42.5; t += .5) heart(t, .6);
  [[38.25, 72], [38.75, 74], [39.25, 76], [39.75, 73]].forEach(([t, n]) => box(t, n - 12, .22, 1.8)); box(42.75, 50, .24, 1.2);
}
