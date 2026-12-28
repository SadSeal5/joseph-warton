'use strict';
/* Yutak: müzik yoktur, tiz ses yoktur: cızırtı, et ve su sesleri boğuktur (tools/extract_yutak.py), nefes hızlanınca incelmez. Paspas oyunun kendi sesidir (paspasS = slosh). Nefes, adım, damla ve duvarın içindeki kalp. Kalp her turda yaklaşır (yükselir ve hızlanır), yutulma anında her şey birden kesilir.
   Son bölümde adım sesi bilerek yoktur: seyirci yürümez, içeri çekilir. Kalıplar: src/film25/ses.js */
const YT_SES = ({ calgi }) => ({
  snd: YT_ASSETS.snd, kazanc: .9, loops: [['ambM', .3, 0, 47.2, 47.5], ['ambM', .3, 50.2, 87.7, 88], ['ambM', .22, 96.3, 105.5, 107.1]],
  fx: (add) => {
    const adim = (a, b, d, v = .3, r = 1) => { for (let t = a, i = 0; t < b; t += d, i++) add(t, 'ad' + (1 + (i * 2 + (i >> 1)) % 3), v, r * (i % 2 ? .97 : 1.04)); };
    const kalp = (a, b, d0, d1, v0, v1, r = .9) => { for (let t = a; t < b;) { const k = (t - a) / (b - a); add(t, 'kalpS', v0 + (v1 - v0) * k, r); t += d0 + (d1 - d0) * k; } };
    const solu = (ts, v, r = 1) => ts.forEach((t, i) => add(t, 'nefes' + (1 + i % 3), v, r));
    const damla = (...ts) => ts.forEach((t, i) => add(t, 'damla', .3 + (i % 3) * .06, .78 + (i % 4) * .06));
    // 1. Asistan. İlk tur: sıradan koridor
    add(1.1, 'click', .7); add(1.15, 'flicker', .2, 1.2); add(2.05, 'doorO', .5, .95); adim(3.1, 11.7, .52); add(5.9, 'doorC', .5, .9); add(6.75, 'civata', .3, .9);
    solu([.4, 4.6, 9.2], .22); damla(5.1, 8.3, 10.4); add(8.9, 'inle', .16, .8); add(11.55, 'flicker', .5); add(11.75, 'click', .4, .7); add(12.2, 'flicker', .45, .9); add(12, 'uzak', .16, .9); adim(12.5, 13.5, .5);
    // İkinci tur: aynı koridor
    solu([13.7, 18.5], .28); kalp(15, 24, 2.1, 1.7, .22, .4); adim(15.1, 23.6, .5); damla(14.6, 15.7, 16.8, 18, 19.4, 20.6, 21.9); add(17.9, 'gicir2', .3, .85); add(21.6, 'flicker', .5, .8); add(22, 'click', .4, .6); add(22.5, 'hirla', .13, .6);
    // Üçüncü tur: et
    solu([24.2, 28.3, 31.9], .34, 1.08); kalp(24.4, 34.6, 1.5, 1, .5, .85); adim(25.5, 34.4, .56, .22, .92); [27.1, 29, 30.7, 32.4, 33.6].forEach((t, i) => add(t, 'et' + (1 + i % 3), .32, .7)); add(27.6, 'gicir1', .3, .75); add(31, 'slosh', .3, .6);
    add(33.7, 'clang', .4, .8); add(35, 'hisirti', .4, .8); kalp(35.2, 38, .95, .85, .75, .8); add(36, 'sap', .4, .6); add(38.35, 'gasp', .7); add(38.45, 'flicker', .5, .6); add(38.6, 'click', .5, .5);
    adim(39.5, 41.4, .27, .42, 1.06); solu([39.4, 42.6], .5, 1.04); add(41.5, 'gasp2', .6); add(41.6, 'et3', .8, .6); add(41.8, 'gicir1', .5, .6);
    kalp(41.8, 46.9, .55, .3, .9, 1.25, 1); adim(42.9, 46.2, .3, .36, 1.05); for (let t = 42.4, i = 0; t < 46.8; t += .55 - i * .025, i++) add(t, i % 2 ? 'et' + (1 + i % 3) : 'sap', .4 + i * .045, .62); add(44.4, 'inle', .45, .7); add(45.9, 'clang', .7, .9); add(46.1, 'gasp', .8, 1.05);
    add(46.9, 'kan', .85, .6); add(47.15, 'et3', 1, .45); add(48.2, 'slosh', .5, .4);
    // 2. Mely
    add(50.6, 'slosh', .3); adim(52.6, 55.1, .54, .28, 1.08); solu([51, 62.2], .16, 1.03); damla(52.3, 54.4, 65.2); add(57.05, 'flicker', .25, 1.1);
    [56.4, 57.8, 59.2, 60.6].forEach((t, i) => { add(t, 'paspasS', .75, .96); add(t + .7, 'paspasS', .6, .86); add(t + 1.05, 'et' + (1 + i % 3), .22 + i * .07, .7); add(t + .8, 'kalpS', .2 + i * .1, .85); });
    add(61.6, 'splat', .3, .6); add(62.2, 'splat', .24, .7); add(62.9, 'splat', .2, .65); adim(63.1, 67, .54, .28, 1.08); kalp(63, 69, 1.9, 1.5, .3, .45);
    add(69.4, 'et2', .45, .55); add(69.6, 'inle', .22, .6); kalp(69.8, 73.5, 1.4, 1.2, .55, .65); add(69.9, 'gasp2', .4, 1.03); add(73.4, 'et3', .5, .55); add(73.5, 'gicir1', .4, .7); add(73.9, 'hirla', .16, .55);
    add(75.6, 'flicker', .6, .7); add(76, 'gasp', .7, 1.04); add(76.2, 'clang', .5, .9); add(76.4, 'click', .7); adim(76.6, 82.2, .25, .42, 1.12); solu([76.8, 80.6], .5, 1.08); kalp(76, 84.5, .6, .42, .8, 1.05, 1);
    [77.5, 78.6, 79.7, 80.9, 82].forEach((t, i) => add(t, i % 2 ? 'sap' : 'et' + (1 + i % 3), .5, .65)); add(81, 'flicker', .5); add(82.7, 'zor', .45, .9); add(82.9, 'doorO', .5, .85); add(84, 'gasp2', .7, 1.03); add(84.4, 'et3', .8, .5); add(84.8, 'slosh', .5, .45);
    kalp(84.8, 87.4, .4, .28, 1.05, 1.25, 1); add(85.7, 'gicir1', .5, .6); add(86, 'hirla', .3, .5); adim(86, 87.4, .24, .4, 1.1); add(86.7, 'gasp', .8, 1.05); add(87.35, 'kan', .85, .6); add(87.55, 'et3', 1, .45); add(88.6, 'slosh', .5, .4);
    // 3. Sen
    solu([91.1], .5, .55); kalp(91.1, 95.9, 1.7, 1.5, .8, .95, .8); add(92.5, 'doorO', .45, .85); add(94.1, 'hirla', .16, .45); add(96.2, 'click', .3, .5);
    damla(97.1, 100.5); add(96.8, 'nefes2', .3); add(101.7, 'nefes3', .35, 1.1); add(103.7, 'doorC', .75, .85); add(104.4, 'civata', .7, .85); kalp(102.5, 107.5, 1.3, .32, .5, 1.3, .95);
    add(104.7, 'gicir1', .4, .6); [105.1, 105.8, 106.4, 106.9, 107.3].forEach((t, i) => add(t, i % 2 ? 'sap' : 'et' + (1 + i % 3), .5 + i * .08, .6)); add(107.5, 'kan', .95, .55); add(107.7, 'et3', 1, .42);
  },
  score: (I) => {                                                             // yalnız duyulur duyulmaz bir uğultu ve yükselen gerilim
    const C = calgi(I); C.pad(24.4, [26, 27], 9, .03); C.pad(33.6, [25, 26, 31], 5, .035); C.riser(43.4, 3.6); C.pad(69.4, [25, 26, 32], 6, .04); C.riser(84.6, 2.8); C.pad(90.9, [21, 22, 28], 5.2, .05); C.pad(98.3, [38, 39, 45], 3, .03); C.riser(104.7, 2.9);
  },
});
