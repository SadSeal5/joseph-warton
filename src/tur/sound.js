'use strict';
/* Asistanın Turu: Cemal'in teması tembel caz ve ıslık gibi bir müzik kutusu; arkasındaki felaket hep kapı arkasından, kısık çalar.
   Işık yanınca müzik ilk kez sonuna kadar açılır, Joseph gelince kapanır. Motor: src/joseph/synth.js, kalıplar: src/film25/ses.js */
const TUR_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { ampul: 0, kargo: 38, koridor: 81, muh: 123, sapel: 174, revir: 217, kopru: 273, isik: 314 };
  const EK = { karanlik: 1, amb: 1 };
  const EF = {
    ampul(add, steps) {
      for (let t = .5; t < 4.2; t += .62) add(t, 'cup', .1, 1.7); add(4.45, 'flicker', .5); add(4.5, 'fisN', .35, 1.5); add(4.6, 'gasp', .3); for (let t = 6.2; t < 11.6; t += .55) add(t, 'cup', .09, 1.7); add(9.65, 'flicker', .5, 1.1); add(9.68, 'fisN', .35, 1.6); add(9.8, 'gasp', .25, 1.1); add(11.9, 'honk', .06, 1.2);
      steps(12.5, 13.2, .3, .2); add(13.9, 'hisirti', .25, 1.4); for (const t of [14.9, 16.7, 18.5]) add(t, 'ye', .45, .95 + (t % 1) * .2); add(20.6, 'hisirti', .2); add(21.2, 'splat', .4, 1.4); steps(22.3, 26.2, .32, .22); add(23.8, 'doorO', .5); add(25.4, 'doorC', .4); add(28.4, 'doorO', .45); for (let t = 28.9; t < 30; t += .3) add(t, 'cup', .16, 1.5); add(30.6, 'gasp2', .25, 1.3); add(33.6, 'sig', .3, 1.3); add(35.5, 'honk', .22, .7); add(36.6, 'doorC', .4);
    },
    kargo(add, steps) {
      steps(.6, 2.4, .32, .28); add(5.1, 'hisirti', .25); add(8.4, 'hisirti', .3, 1.2); add(11.8, 'hisirti', .25, .9); steps(15.6, 17.8, .34, .24); add(18.5, 'lever', .8); add(18.6, 'bant', .5, .8); [19.6, 20.9, 22.2, 23.5, 24.8, 26.1, 27.4].forEach((t, i) => { add(t, 'bant', .22, 1 + i * .04); add(t + [6.3, 5.7, 5.1, 4.6, 4, 3.5, 2.9][i], 'clang', .12, .7 + i * .05); });
      for (let t = 25.2; t < 30.9; t += .42) add(t, 'bonk', .12 + (t - 25) * .03, .8 + (t % .7)); steps(24.8, 28.6, .33, .22); add(31, 'agir', .8); add(31.02, 'cam1', .15, .6); add(31.05, 'clang', .3, .6); add(31.3, 'slosh', .4, .7); add(32, 'gasp', .3); for (const t of [32.6, 34.4, 36.4, 38]) add(t, 'slosh', .16, .7 + (t % 1) * .4); add(39.4, 'isir', .7); add(39.5, 'hisirti', .4, 1.3); add(40.1, 'scream1', .4); add(41.4, 'isir', .4, 1.2);
    },
    koridor(add, steps) {
      steps(.1, 2.8, .34, .3); add(5.9, 'para', .7); add(6.9, 'beep', .3); for (let t = 8; t < 12.3; t += .5) add(t, 'click', .3, .7 + (t % 1) * .3); steps(8, 12.2, .15, .2); add(8.6, 'urk', .3); for (const t of [9.2, 10, 11]) add(t, 'isir', .25, .9 + (t % 1) * .3); steps(14.2, 18.8, .16, .18); for (const t of [15.2, 16, 16.9, 17.8]) { add(t, 'cop', .3); add(t + .08, 'sparks', .2); }
      add(20.8, 'vend', .7); add(21.85, 'cup', .5); add(22.8, 'hisirti', .4); steps(27.6, 33, .15, .2); steps(28.6, 34, .2, .16); for (const t of [29.6, 30.6, 31.5]) add(t, 'slosh', .3, 1.2); add(30.1, 'kscream', .16); add(31.3, 'ye', .35); add(32.7, 'ye', .35, 1.1); add(33.6, 'bonk', .25, .9); add(34.2, 'far', .2, 1.3); steps(38.6, 41.8, .34, .25);
    },
    muh(add, steps) {
      steps(1.2, 3.6, .34, .28); add(11, 'hisirti', .2); steps(16.2, 18.6, .34, .24); add(19.35, 'sok', .5, 1.4); add(19.5, 'flicker', .5, .7); add(20.3, 'click', .7); add(20.4, 'bip', .35, 1.2); add(24, 'bip', .16); add(29, 'bip', .16, 1.1); for (let t = 24.6; t < 35; t += 1.05) add(t, 'buzz', .1 + (t - 24) * .02); steps(24.6, 35.2, .16, .2); steps(24.7, 35.2, .19, .16); for (const t of [26, 28.2, 30, 31.4, 32.6, 33.6, 34.4]) add(t, 'zap', .16 + (t - 26) * .025, .9 + (t % 1) * .3); add(27.3, 'clang', .2, 1.2); add(31.2, 'cam2', .25);
      add(35.35, 'expl', .42); add(35.45, 'cam1', .5); add(35.9, 'sicrat', .4, .8); for (const [t, r] of [[36.6, 1.4], [37.2, 1.8], [38, 1.6]]) add(t, 'clang', .1, r); add(38.2, 'bip', .35, 1.4); add(40.2, 'click', .7, .9); add(41, 'laugh2', .2); add(41.2, 'pop', .3); steps(42.6, 46, .34, .24); add(47, 'sig', .25);
    },
    sapel(add, steps) {
      for (const t of [1, 3]) { add(t, 'phas', .35, .7); add(t, 'vur', .2, .5); } add(4.8, 'phas', .5, .6); steps(5.6, 7.3, .33, .28); add(7.4, 'cup', .2); add(9.2, 'hisirti', .25); add(13, 'hisirti', .16, 1.2); steps(17.6, 18.7, .34, .22); add(21.05, 'fisN', .55, 1.3); add(21.3, 'mum', .5); for (const t of [21.9, 22.4, 22.8, 23.1, 23.4, 23.6, 23.8]) add(t, 'flicker', .35, .6 + (t - 21) * .15); add(24, 'dagil', .45); add(24.05, 'expl2', .22); add(24.3, 'hisirti', .3, .8); add(24.85, 'hisirti', .45, 1.4); steps(23.2, 27.2, .34, .22);
      add(28, 'mum', .3, .8); add(30.2, 'sig', .4, .85); add(35.4, 'sig', .25, 1.1); add(39.3, 'hisirti', .25);
    },
    revir(add, steps) {
      steps(.8, 2, .32, .25); add(3, 'click', .5); add(3.3, 'hisirti', .4, 1.5); steps(3.6, 4.8, .34, .2); add(5.2, 'creak', .3, 1.3); add(11.5, 'sig', .3, 1.3); steps(14.2, 17, .36, .22); add(17.1, 'gasp', .22, 1.3); add(24.7, 'gasp', .16, 1.4); add(29.3, 'ic', .45); add(30, 'chime', .4); steps(30.4, 33.2, .36, .2);
      add(32.7, 'splat', .6, .7); add(33.4, 'blobA', .5, .8); steps(31.4, 34.4, .3, .2); for (const t of [36.6, 38.1, 39.6, 41, 44.6, 47.6, 51.6]) add(t, 'blobB', .35, .7 + (t % 1) * .4); add(38.2, 'slosh', .5, .5); add(41, 'slosh', .5, .45); add(37.2, 'beep', .25); add(40, 'beep', .25, 1.1); steps(44.6, 48.4, .33, .22); add(45.6, 'hisirti', .4, 1.4); add(46.05, 'splat', .6, 1.3); add(47.1, 'splat', .3, 1.6); add(47.8, 'chime', .6); add(49.9, 'slosh', .5, .6); add(52, 'sig', .3, .9);
    },
    kopru(add, steps) {
      add(.3, 'cagri', .7); add(4.6, 'tslam', .4); add(9.8, 'tslam', .4, 1.1); steps(8.8, 11.6, .33, .24); add(13.2, 'tslam', .45); add(15.5, 'yumruk', .15, .8); add(19.3, 'tslam', .4, .9); add(23.6, 'hisirti', .4); steps(24.8, 26.6, .33, .22); add(30.75, 'click', 1); add(30.82, 'karanlik', .5); add(31, 'flicker', .5, .6); add(31.6, 'buzz', .4, .6); steps(31.4, 34, .34, .16); add(33, 'gasp', .2); add(37, 'tslam', .35); add(38.8, 'gasp2', .3);
    },
    isik(add, steps) {
      add(.4, 'doorO', .4); steps(.8, 3.6, .34, .25); add(2.3, 'doorC', .35); add(6.2, 'cam', .3); add(6.5, 'click', .3, .8); add(8.8, 'sig', .2, 1.1); add(11.4, 'cam', .3, 1.2); add(11.9, 'click', .35); add(15.55, 'click', 1); add(15.62, 'flicker', .5, 1.3);
      add(15.7, 'expl', .4); add(16.1, 'cam1', .4); for (const [t, v, r] of [[18, .28, .9], [21.4, .2, 1.1], [25.3, .28, .8], [32.6, .2, 1], [39.9, .2, .9], [47.2, .18, 1.1]]) add(t, 'expl2', v, r); add(24.6, 'sicrat', .4); add(19.8, 'scream5', .22); add(22.8, 'honk', .28, .8); add(24.4, 'honk', .14, .6); add(34.4, 'scream1', .1, .9); add(17.2, 'isir', .3); add(23.2, 'creak', .3, .7); add(25, 'sig', .3); add(51.6, 'expl', .22, .8);
      add(31.4, 'doorO', .4); steps(32, 33.4, .34, .2); add(37.6, 'ic', .45); steps(40, 41.2, .36, .2); add(45.4, 'radio', .15); add(45.5, 'mekik', .35); add(50.8, 'ic', .4); add(53.8, 'ic', .4, 1.1); for (const t of [54.7, 55.4, 55.9, 56.4, 56.8, 57.1]) add(t, 'flicker', .5, 1 + (t - 54) * .1); add(57.38, 'cam2', .6, 1.3); add(57.4, 'pop', .9, .8); add(59.35, 'gasp', .25);
      for (let i = 0; i < 5; i++) add(64 + i * .9, i === 4 ? 'ding' : 'click', i === 4 ? .6 : .5, 1 + i * .06);
    },
  };
  const DONGU = {
    ampul: [['amb', .4, 0, 36, 38]], kargo: [['amb', .22, 0, 42, 43], ['bant', .1, 19, 40, 43]], koridor: [['amb', .22, 0, 41, 42]],
    muh: [['sm', .09, 0, 22, 25], ['sm2', .1, 23, 35, 36], ['nalarm', .1, 24.6, 35.2, 35.5], ['sm', .08, 41, 49, 51]], sapel: [['korku', .3, 0, 21, 24], ['ates', .12, 0, 21, 24], ['amb', .26, 25, 42, 43]],
    revir: [['amb', .2, 0, 54, 56], ['balarm', .05, 35, 50, 54]], kopru: [['amb', .26, 0, 30, 30.9], ['nalarm', .035, 0, 30.5, 30.8], ['uzay', .16, 31.5, 40, 41]],
    isik: [['amb', .16, 0, 15, 15.6], ['uzay', .14, 15.7, 55, 57.3], ['ates', .16, 15.7, 34, 57.3], ['nalarm', .06, 15.7, 27, 32]],
  };
  // Cemal'in ıslığı: altı notalık, acelesi olmayan bir ezgi
  const ISLIK = [[0, 76], [.5, 74], [1, 72], [2, 69], [2.5, 72], [3, 67]];
  const MZ = {
    ampul(I) { const { caz, box, dus, badum, pad, kutu, drop } = calgi(I), isl = (t, v = .11) => ISLIK.forEach(([a, n]) => box(t + a, n, v, 1.1));
      caz(.4, 1, .75, 0); isl(.5); dus(4.5, [57, 52], .2, .2); caz(6.4, 1, .6, 0); dus(9.7, [57, 51], .2, .2); caz(12.6, 2, .8, .7); badum(21.2, .6); caz(22.2, 1, .55, 0); isl(22.3, .1); pad(28.6, [45, 52, 57, 60], 7, .026); kutu(30.4, 1, .12, 12, .5, 0, 1); drop(35.5, .3, 1); },
    kargo(I) { const { caz, box, badum, dus, sinsi, riser, drop, polka, pluck } = calgi(I); caz(.4, 2, .85, 1); badum(9.9, .7); caz(10.6, 1, .7, .8); dus(14.4, [57, 55, 52], .22, .16); caz(18.8, 1, .8, 0); ISLIK.forEach(([a, n]) => box(19 + a, n, .11, 1.1)); sinsi(23.2, 29, 0, .22); riser(28.8, 2.1); drop(31, .9, 1.4); polka(32.4, 14, .8, .8, .9, 0); drop(39.4, .6, 1); polka(39.5, 6, 1.1, 1, 1, 2); },
    koridor(I) { const { caz, polka, drop, box, dus, badum, vur } = calgi(I); caz(.2, 2, .8, .9); polka(8, 9, .75, .8, .8); polka(14.2, 10, .8, .8, .8, 2); caz(19.3, 1, .6, 0); dus(22, [60, 59, 58], .16, .16); badum(25.9, .5); polka(27.6, 13, 1, 1, 1, 3); caz(34.2, 2, .7, 0); ISLIK.forEach(([a, n]) => box(36.8 + a, n, .11, 1.1)); },
    muh(I) { const { caz, badum, nabiz, riser, drop, pad, sinsi, mars, dus, polka, cinla } = calgi(I); caz(.3, 2, .75, .8); badum(9.1, .5); caz(9.4, 1, .65, 0); badum(12.7, .7); dus(19.4, [50, 49, 48], .2, .2); pad(19.6, [33, 45, 51], 5, .028); nabiz(20.6, 24.4, .7, .4, .7); mars(24.6, 20, .8); sinsi(24.6, 34, 1, .16); riser(32, 3.3); drop(35.4, 1.1, 2.4); cinla(37.4, [76, 0, 72], .3, .1, 1.4); polka(41, 12, .95, 1, 1, 3); caz(47.1, 1, .6, 0); },
    sapel(I) { const { pad, sub, kick, drop, badum, nabiz, riser, box, caz, dus, cinla } = calgi(I); for (let t = 0; t < 6.8; t += 1) { kick(t, .6); kick(t + .5, .3); } pad(0, [33, 40, 45, 48], 7, .05); riser(4, 2.8); nabiz(7.4, 13, .9, .4); badum(9.3, .4); pad(13, [33, 45, 52], 5, .022); badum(18.1, .6); ISLIK.slice(0, 3).forEach(([a, n]) => box(18.6 + a, n, .1, 1)); drop(21.1, .4, 1); riser(21.6, 2.3); drop(24, 1, 2.4); dus(24.4, [52, 51, 50, 45], .3, .2); caz(26, 1, .5, 0); pad(30.2, [33, 40, 45, 48], 6, .034); cinla(31, [69, 0, 65, 0, 64], .6, .12, 2.6); badum(35.4, .6); pad(36.6, [29, 41, 48], 6, .03); badum(42.2, .6); },
    revir(I) { const { caz, kutu, pad, cinla, badum, drop, sinsi, polka, box, riser, dus } = calgi(I); caz(.3, 3, .7, .8); badum(13.4, .6); kutu(15.4, 3, .13, -12, .6, .026); pad(24.6, [32, 44, 51], 4, .032); cinla(28.4, [72, 0, 69], .4, .12, 2); drop(32.7, .8, 1.6); sinsi(33.4, 44, -2, .24); badum(39.3, .5); badum(44.1, .6); caz(44.8, 1, .6, 0); drop(47.8, .5, 1); polka(48.1, 10, .9, .9, .9, 1); dus(53.2, [52, 51, 50, 45], .28, .18); },
    kopru(I) { const { mars, caz, badum, drop, pad, nabiz, dus, box, polka } = calgi(I); mars(4.4, 14, .7); badum(15.3, .5); polka(15.6, 11, .7, .7, .7, 1); dus(21.2, [55, 52], .3, .16); caz(23.6, 2, .7, 0); ISLIK.forEach(([a, n]) => box(24 + a, n, .11, 1.1)); drop(30.8, 1, 2.6); pad(31.6, [28, 40, 46], 7, .034); nabiz(33, 37, 1, .5); badum(38.7, .8); },
    isik(I) { const { pad, box, nabiz, riser, drop, vur, polka, kutu, cinla, caz, badum, mars, bell } = calgi(I); pad(0, [33, 40, 45], 8, .034); ISLIK.forEach(([a, n]) => box(3.8 + a * 1.1, n, .1, 1.4)); badum(8.7, .5); nabiz(11.6, 15, .8, .4, .8); riser(13, 2.5);
      drop(15.6, .9, 3); vur(15.7, 24.7, 1.05, { ez: 1, pl: 1 }); polka(15.7, 18, .7, 0, .4); caz(24.9, 1, .8, 0); ISLIK.forEach(([a, n]) => box(25.2 + a, n, .13, 1.2)); pad(29, [33, 45, 52, 60], 5, .034); kutu(33.4, 5, .15, 0, .6, .03); pad(45.6, [41, 48, 57, 60], 5, .034); cinla(49.4, [69, 72, 76, 0, 72, 69], .7, .13, 2.6); nabiz(54.6, 57.2, .5, .4, .8); drop(57.4, .7, 2.4);
      ISLIK.forEach(([a, n]) => box(61.8 + a, n, .17, 2)); caz(62, 3, .85, 0); pad(62, [36, 48, 55, 60], 10, .036); ISLIK.forEach(([a, n]) => box(70 + a * .9, n - 12, .15, 2.4)); box(73.4, 72, .16, 3); box(73.55, 76, .13, 3); },
  };
  return {
    snd: TUR_ASSETS.snd, kazanc: .85, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
