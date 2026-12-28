'use strict';
/* Lidar: müzik yok, uğultu var. Her tarama tek bir sonar sesidir; görüntü yalnız onunla gelir. Kamera geri gelince oda sessizleşir */
const LD_SES = ({ calgi }) => ({
  snd: LD_ASSETS.snd, kazanc: .9, loops: [['amb', .3, 0, 8.7, 8.95], ['amb', .16, 16.8, 54.9, 55], ['amb', .3, 55, 63.7, 63.95]],
  fx: (add) => {
    const kay = (a, b) => { for (let t = a, i = 0; t < b; t += .42, i++) add(t, 'servo', .2, i % 2 ? .92 : 1.02); };
    // 1. Onarım
    for (const [a, b] of [[.2, 4.9], [7.2, 8.2]]) for (let t = a, i = 0; t < b; t += .62, i++) add(t, 'kiv', .24, .9 + (i % 3) * .12);
    add(.1, 'kay', .3); add(1.3, 'bip', .3); add(5, 'gicir2', .4, 1.1); add(5.7, 'servo', .4); add(5.8, 'bip2', .3); add(7.1, 'servo', .4, .9); add(7.2, 'bip', .3, .85); add(8.05, 'gicir2', .7, .8); add(8.5, 'inle', .5, 1.2);
    add(8.88, 'clang', 1, .8); add(8.9, 'agir', .7, .8); add(8.95, 'emp', .5, .8);
    add(9.6, 'kapan', .5, .8); [10, 11.2, 12, 12.8].forEach((t) => add(t, 'hata', .5)); add(13.6, 'ac', .5); add(14.7, 'tamam', .4);
    // 2. Lidar
    [17, 22, 29.6, 35.6, 40.8, 45.8, 50.7].forEach((t, i) => { add(t, 'sonar', .6, i === 6 ? .8 : 1); add(t, 'tara', .16); });
    kay(18.8, 21.5); kay(23.4, 24.5); kay(26.5, 27); kay(28.3, 29.3); kay(33.8, 35.3); kay(39.8, 40.6); kay(43.4, 45.5); kay(49.8, 50.5);
    add(19, 'bip', .25); add(23, 'bip', .25); add(24.6, 'camB', .8); add(24.75, 'ret', .4); add(25.85, 'bip', .25); add(27, 'camB', .85, .95); add(27.1, 'ret', .4); add(28.2, 'islem', .25);
    add(31, 'bip2', .3); add(32.6, 'bip', .3); add(36.9, 'islem', .3); add(38.3, 'ret', .35, .8); add(41.9, 'ret', .35, .8); add(46.2, 'bip2', .3); add(47, 'ret', .4); add(48.6, 'uclu', .45, .8);
    add(48.8, 'kalpS', .5, .8); add(49.9, 'kalpS', .65, .8); add(51.2, 'kalpS', .85, .85); add(52.3, 'kalpS', .9, .9); add(52.2, 'nefes2', .4, .7); add(53.1, 'islem', .4); add(53.7, 'flicker', .4); add(54.5, 'flicker', .5, .9);
    // 3. Kamera
    add(55, 'ac', .6); add(55.7, 'bip', .3); add(58, 'sonar', .5, .8); add(58.7, 'uclu', .4, .8); add(60.2, 'nefes2', .35, .8); add(61.9, 'sonar', .5, .8); add(62.7, 'gicir2', .6, .85); add(62.75, 'bip2', .3); add(63.45, 'inle', .5, 1.2);
    add(63.88, 'clang', 1, .8); add(63.9, 'agir', .7, .8); add(64.5, 'hata', .5); add(65.1, 'kapan', .5, .8);
  },
  score: (I) => { const C = calgi(I); C.pad(29.6, [33, 40], 6, .03); C.pad(36.9, [32, 33, 39], 5.6, .035); C.pad(45.8, [31, 32, 38], 4.6, .04); C.riser(48.4, 2.3); C.pad(58, [31, 32, 38], 4.4, .03); },
});
