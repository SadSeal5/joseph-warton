'use strict';
/* Spin-off 4: Doktor bölümünün efektleri ve müziği. Motor: src/joseph/synth.js
   Korku sessizlikten gelir: davul yok, kalp sesi klonun kendi nabzıdır ve 43.8'de durur. */
const FX = cues((add, steps) => {
  add(.3, 'creak', .3, .8); add(3, 'blood', .3, 1.4); add(5.5, 'creak', .3, 1.3); add(6.4, 'blood', .25, 1.4); add(8.1, 'flicker', .5); add(9.2, 'blood', .25, 1.4);
  add(10.1, 'kilit', .3, 1.2); add(12.2, 'bip', .25, .8); add(15.2, 'page', .5); add(16.2, 'tara', .7); add(17.7, 'beep', .3, .7);
  steps(20.1, 21, .4, .22); [21, 23, 25].forEach((t, i) => { add(t - .05, 'kilit', .4, .85); add(t, 'tepsi', .7, .9 + i * .04); add(t + .55, 'clang', .3, .8 - i * .06); }); steps(22.65, 23, .2, .25); steps(24.65, 25, .2, .25); add(20.8, 'blood', .25, 1.4);
  [27.4, 27.9, 28.4].forEach((t) => add(t, 'beep', .35, .9)); add(29.3, 'beep', .5, .6); add(30.4, 'flicker', .5); add(30.7, 'tepsi', .8, .6); add(31.45, 'clang', .5, .6); add(31.4, 'blood', .25, 1.4);
  add(32.15, 'dosyaS', .4); add(32.6, 'page', 1); steps(34.6, 36.2, .32, .28); for (const t of [34.75, 35.45, 37.25]) { add(t, 'flicker', .7, .8); add(t, 'bonk', .4, .6); }
  add(38.1, 'clang', .25, .7); for (const t of [38.6, 39.6, 40.8, 42.2]) add(t, 'bip', .22); add(40.6, 'blood', .25, 1.4); add(43.8, 'duz', .5, .7); add(44.2, 'flicker', .7, .7); add(44.95, 'ruh', .5, .8); add(46.2, 'blood', .25, 1.4);
  add(51.1, 'ruh', .25, 1.1); add(53.62, 'cam', .5, 1.4); add(53.8, 'bonk', .2, 2.2); add(54, 'flicker', .6, .8); add(55.5, 'page', .6, .7); steps(57, 57.9, .3, .25);
  steps(58.1, 58.9, .34, .28); add(59.35, 'flicker', .5); add(59.7, 'kilit', .3, .8); add(61, 'blood', .35, 1.2); add(62.3, 'tepsi', .8, .75); add(63.1, 'clang', .55, .6); add(63.15, 'kilit', .5, .7);
  add(68.35, 'fall', .3, 1.3); steps(69.3, 70, .14, .4); add(71.1, 'flicker', .5); add(72.35, 'cam', .25, .6);
});
const LOOPS = [['saat', .16, 0, 8.1, 8.2], ['saat', .12, 32, 34.4, 34.6]];

function score({ box, pad, pluck, heart, drop, riser, bell }) {
  const TH = [[0, 69], [.5, 72], [1, 74], [1.75, 72], [2, 69], [2.5, 67], [3, 65], [3.5, 64]], theme = (t, o, v, l, k = 1, n = 8) => TH.slice(0, n).forEach(([d, m]) => box(t + d * k, m + o, v, l));
  const nabiz = (a, b, g, v, dg = 0) => { for (let t = a; t < b; t += g, g += dg) heart(t, v); };
  /* 0-10 revir gecesi: ilk tema, bozuk bir müzik kutusu gibi yavaş */
  pad(0, [26, 38, 41], 4.6, .05); pad(4.2, [25, 37, 40], 4.2, .05); theme(.8, 12, .07, 2, 1.7, 5); nabiz(1, 8, 1.15, .45); bell(8.1, 26, .16, 1.2); pad(8.4, [22, 34, 41, 46], 2, .05);
  /* 10-20 çalıntı kan: nabız düzelir, sonra yine tekler */
  nabiz(10.3, 15, .8, .6); pad(10, [38, 45, 50, 53], 5.2, .04); theme(12.2, 0, .09, 1.6, .7, 5); pad(15, [25, 37, 44], 5.2, .05); drop(15, .4, 1.4); nabiz(15.6, 20, 1.05, .5, .06); [[17.8, 73], [18.6, 72], [19.4, 68]].forEach(([t, n]) => box(t, n, .1, 1.4));
  /* 20-32 morg: her çekmecede bir nota, sonuncusunda uyumsuz küme */
  pad(20, [22, 34], 7.2, .06); [[21.5, [50, 57]], [23.5, [51, 58]], [25.5, [52, 58, 59]]].forEach(([t, ns], i) => { ns.forEach((n) => box(t, n, .16, 2)); pad(t, ns, 2.2, .03 + i * .008); }); pad(27, [21, 33, 39], 5, .06); drop(29.3, .42, 1.6); nabiz(29.8, 32, .7, .55, -.04); riser(30.65, .8); [49, 50, 55, 56].forEach((n) => box(31.45, n, .1, 1.4));
  /* 32-38 av */
  for (let t = 32.5, i = 0; t < 37.2; t += .5, i++) pluck(t, [26, 26, 27, 26][i % 4], .3, .4); pad(34.4, [26, 33, 39], 3, .05); [34.75, 35.45].forEach((t, i) => { bell(t, 32 - i * 3, .2, 1); }); riser(36.5, .75); drop(37.25, .5, 1.5);
  /* 38-44 nabız yavaşlar ve durur; tek uzun nota: düz çizgi */
  pad(38, [25, 37, 43], 5.8, .05); { let t = 38.4, g = .72; while (t < 43.6) { heart(t, .65 - (t - 38.4) * .05); t += g; g += .13; } } box(43.8, 88, .09, 3.6); pad(44.9, [49, 56, 61, 64, 68], 3.2, .035); drop(44.95, .42, 1.6);
  /* 48-54 anılar: her bölümün kendi rengi; tema ilk kez sıcak */
  pad(48, [41, 53, 57, 60], 3.2, .045); [[48, 69], [48.33, 72], [48.67, 74], [49, 72], [49.33, 69], [49.67, 67], [50, 65], [50.5, 64]].forEach(([t, n]) => box(t, n, .18, 1.5)); [41, 45, 48].forEach((n, i) => pluck(48 + i, n, .3, .8)); pad(51, [38, 45, 53, 57], 3, .04); box(51.3, 65, .13, 2.2); box(52.3, 64, .1, 2);
  /* 54-64 vazgeçer, çekmecesine yatar */
  nabiz(54.6, 58, 1.1, .4, .1); pad(54.2, [34, 46, 53, 57], 4, .04); theme(55.2, 0, .1, 1.9, 1.1, 5); pad(58, [41, 48, 57, 64], 3.2, .04); { let t = 58.4, g = 1; while (t < 61.6) { heart(t, .5 - (t - 58.4) * .08); t += g; g += .25; } } pad(60.8, [38, 45, 53], 2.6, .045); box(60.2, 69, .12, 2); box(61.2, 65, .12, 2.2);
  pad(63.3, [34, 46, 53, 57], 4.8, .04); box(65, 65, .13, 2.4); box(66.8, 64, .1, 1.6);
  /* 68-75 dört atkı, bir boş çivi: tema yarım kalır */
  for (const t of [68.4, 68.7, 69, 69.3, 69.6, 69.9]) heart(t, .5); pad(70, [26, 38, 45], 3, .05); [[70.2, 69], [70.6, 72], [71, 74], [71.6, 72]].forEach(([t, n]) => box(t, n, .14, 1.8)); drop(72.6, .5, 1.8); pad(72.6, [38, 45, 50, 56], 2.4, .05);
}
