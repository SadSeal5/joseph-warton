'use strict';
/* Spin-off 3: Mahkum bölümünün efektleri ve müziği. Motor: src/joseph/synth.js
   Tek alarm sesi vardır; buz sahnesi (30-39) bilerek davulsuzdur. */
const FX = cues((add, steps) => {
  add(.15, 'doorC', .5, .7); add(.2, 'clang', .3, .8); steps(.5, 2.2, .34, .3); add(4.25, 'page', 1.1); add(9, 'blood', .3, 1.4);
  steps(12.1, 12.7, .2, .35); add(12.32, 'doorO', .45, 1.1); add(12.95, 'punch', .8); add(13.2, 'fall', .5, .9); add(13.75, 'flush', .9); add(13.8, 'clang', .3, 1.2);
  [14.6, 15.05, 15.5, 15.9, 16.3, 16.65].forEach((t, i) => add(t, 'clang', .2 + i * .02, .7 + (i % 3) * .14));
  add(17.3, 'hiss', .5, 1.2); add(17.35, 'clang', .5, .9); add(17.95, 'fall', .6); add(18.6, 'blood', .25, 1.4); add(19.3, 'bip', .5); add(19.45, 'cop', .22, 1.4);
  steps(21, 24, .17, .3); steps(21.08, 24.4, .21, .2); for (const t of [21.5, 22.5, 23.35]) add(t, 'taser', .5, 1 + (t % 1) * .1); for (const t of [21.95, 22.95, 23.8]) add(t, 'spark1', .3); add(23.92, 'punch', .7, 1.05); add(24.15, 'fall', .5); add(24.2, 'bonk', .4, 1.3);
  add(24.95, 'telk', .3); add(25.05, 'cop', .3, 1.2); add(25.7, 'cop', .7); add(25.72, 'spark3', .5); add(26.15, 'cop', .75, .85); add(26.17, 'clang', .5, .75); add(26.4, 'bip', .4, .55); add(26.6, 'spark1', .35); steps(26.6, 27.6, .18, .35); add(27.05, 'doorO', .45); add(27.75, 'doorC', .45);
  steps(28.4, 29.2, .19, .35); add(29.68, 'doorC', .4, 1.3); add(30, 'hiss', .7, .8);
  for (let i = 0; i < 12; i++) add(33 + i * .5, 'flicker', .13, 1.2 + (i % 2) * .3); add(33.75, 'laugh', .3); steps(34.5, 35.4, .15, .14); steps(35.9, 38.4, .17, .12);
  add(39.05, 'beep', .3); add(39.9, 'cat', .6); add(40.3, 'cat', .8, .9); add(40.7, 'kirik', .8); add(40.72, 'clang', .35, .7); add(40.76, 'hiss', .4, 1.1); steps(41.05, 41.9, .17, .35); add(41.4, 'doorO', .45);
  steps(42, 45, .16, .32); steps(42.05, 45.3, .19, .22); for (const t of [42.5, 43.6, 45.1]) add(t, 'taser', .5, 1.05); for (const t of [42.95, 44.05, 45.3]) add(t, 'spark1', .3); add(42.4, 'blood', .25, 1.4); add(44.5, 'blood', .25, 1.4); add(45.55, 'doorC', .7, .75); add(45.6, 'clang', .5, .7); add(45.64, 'bip', .4, .9);
  add(46.05, 'mekik', .3, .9); add(51.3, 'blood', .3, 1.3); add(57.55, 'page', 1.1); add(57.6, 'bonk', .4, 1.9); steps(57.5, 58.7, .3, .28); steps(60.75, 61.5, .16, .35); steps(60.8, 61.5, .19, .25);
});
const LOOPS = [['siren', .06, 13.1, 14.5, 14.7], ['siren', .035, 14.7, 17, 17.1], ['siren', .06, 17.1, 27.9, 28.2]];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  const TH = [[0, 69], [.5, 72], [1, 74], [1.75, 72], [2, 69], [2.5, 67], [3, 65], [3.5, 64]], theme = (t, o, v, l, k = 1, n = 8) => TH.slice(0, n).forEach(([d, m]) => box(t + d * k, m + o, v, l));
  const kos = (a, b, ns, v = 1) => { for (let t = a, i = 0; t < b - .01; t += .125, i++) { const n = ns[Math.floor(i / 16) % ns.length]; if (i % 4 === 0) kick(t, .8 * v); if (i % 8 === 4) clap(t, .34 * v); hat(t, (i % 2 ? .1 : .05) * v); pluck(t, n + [0, 0, 12, 0, 7, 0, 12, 10][i % 8], .2 * v, .13); if (i % 4 === 2) sub(t, n - 12, .2, .5 * v); } };   // koşu ritmi
  /* 0-12 hücre: boş vuruşlar, demir gibi tek notalar */
  pad(0, [26, 38, 45], 4.2, .045); pad(4, [25, 37, 44], 4.2, .05); pad(8, [22, 34, 46, 53], 4, .05); for (let t = 0; t < 11.5; t += 1) { pluck(t, t % 2 ? 33 : 38, .36, .4); hat(t + .5, .06, .03); } theme(.5, -12, .1, 1.4, 1, 5); [[4.2, 62], [5.8, 61], [6.8, 57]].forEach(([t, n]) => box(t, n, .17, 1.2)); for (let t = 9; t < 11.8; t += .75) heart(t, .4); riser(11.2, .8);
  /* 12-17 firar */
  kos(12, 13.75, [38], .8); drop(13.75, .5, 1.2); for (let t = 14.5, i = 0; t < 16.9; t += .125, i++) { pluck(t, 38 + i, .1 + i * .006, .12); if (i % 2 === 0) kick(t, .4); } riser(16.3, .85);
  /* 17-21 yerde yatarken sessizlik, sonra robot */
  drop(17.35, .5, 1.2); pad(17.5, [26, 38, 44], 3.4, .032); for (const t of [18.25, 19, 19.5, 20, 20.25, 20.5, 20.75]) kick(t, .5); [[19.3, 86], [19.5, 80], [19.8, 86], [20, 80]].forEach(([t, n]) => bell(t, n, .1)); riser(20.3, .7);
  /* 21-30 kovalamaca */
  kos(21, 25.5, [38, 34, 41]); [[21, 74], [21.5, 77], [22, 76], [22.75, 74], [23, 70], [23.5, 69]].forEach(([t, n]) => bell(t, n, .12)); kos(26.25, 28, [38], .9); drop(26.15, .45, 1.2); kos(28, 29.75, [34], .7); riser(29.2, .7);
  /* 30-39 buz: her şey kesilir, cam gibi uzun notalar */
  pad(30.05, [50, 57, 64, 71], 4.6, .02); pad(34.2, [48, 55, 62, 69], 4.8, .022); [[30.4, 88], [31.6, 86], [32.8, 81], [33.6, 88], [34.6, 86], [35.6, 81], [36.6, 79]].forEach(([t, n]) => box(t, n, .06, 2.2)); theme(36.9, 0, .08, 2, .9, 3);
  /* 39-46 camı kırar, son koşu */
  for (const t of [39.2, 39.8, 40.2, 40.45]) heart(t, .6); pad(39, [26, 38], 1.8, .03); riser(39.95, .72); drop(40.7, .5, 1.2); kos(41, 45.5, [38, 34, 36]); TH.forEach(([d, m]) => bell(41.5 + d, m + 5, .12)); drop(45.6, .5, 1.4);
  /* 46-57 mekik: tema, kalp yavaşlayıp durur */
  pad(46.3, [41, 48, 57, 64], 3.6, .028); pad(49.6, [38, 45, 53, 57], 3.4, .03); theme(47, 0, .14, 2, 1.5, 6); let t = 46.8, g = .8; while (t < 52.6) { heart(t, .5 - (t - 46.8) * .055); t += g; g += .16; } pad(52.7, [34, 46, 53, 57], 4, .03); box(53.8, 65, .15, 2.4); box(55.8, 64, .1, 1.6);
  /* 57-64 ilan: hafif, sinsi */
  [38, 41, 43, 44, 45, 43, 41].forEach((n, i) => { pluck(57 + i * .5, n, .28, .3); hat(57.25 + i * .5, .08); }); kos(60.75, 61.6, [38], .7); drop(61.7, .5, 1.6); pad(61.7, [38, 45, 53, 57, 60], 2.3, .045); [[61.7, 69], [62.2, 72], [62.7, 74]].forEach(([a, n]) => box(a, n, .18, 1.35));
}
