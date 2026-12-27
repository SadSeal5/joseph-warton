'use strict';
/* Bizi Joseph Warton Kurtardı: efektler ve müzik. Motor: src/joseph/synth.js, çalgı kalıpları: src/film25/ses.js (Final bölümünün dili).
   Her blok kendi sahnesinin saatiyle yazılır. Kalabalığın teması polka, Joseph'in teması müzik kutusu; son sahnede aynı ezgi ilk kez majör. */
const KAHRAMAN_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { manset: 0, kapi: 25.5, efsane: 52.5, tanik: 82.5, kayit: 115.5, iki: 161.1, acilis: 190.1, son: 234.6 };
  const EF = {
    manset(add, steps) {
      add(.1, 'parti', .4); add(.5, 'laugh', .35); add(1.3, 'islik', .3); add(2.0, 'laugh2', .35, 1.05); add(3.1, 'honk', .35); add(3.5, 'parti', .3, 1.15); add(4.4, 'pop', .3); add(6.4, 'kalem', .9); add(7.6, 'kalem', .9, 1.1); add(9.2, 'laugh', .12, 1.1); add(9.9, 'isir', .3); add(12.0, 'isir', .45, .9);
      add(12.3, 'kalem', .9); add(13.4, 'kalem', .9, .92); add(15.8, 'honk', .12, .8); steps(.6, 4.4, .36, .1); steps(8.9, 9.9, .26, .2); add(20.4, 'parti', .25, .6); add(20.9, 'cup', .3); add(22.5, 'hisirti', .25);
    },
    kapi(add, steps) {
      steps(.3, 2.4, .3, .3); for (const t of [2.9, 3.2, 3.5]) { add(t, 'bonk', .9, .75); add(t, 'clang', .07, .5); } add(4.1, 'hisirti', .3, 1.2); steps(4.0, 4.4, .13, .12); add(9.4, 'cup', .3, 1.2); add(16.4, 'kalem', 1, .95); add(17.3, 'kalem', 1, 1.1); add(20.8, 'kalem', .8);
      add(21.8, 'page2', .5); add(22.2, 'hisirti', .25); add(23.2, 'page1', .7); add(23.65, 'duvar', .25, 1.6);
    },
    efsane(add, steps) {
      for (let t = .2; t < 4; t += .5) { add(t, 'step1', .4); add(t + .03, 'step2', .3, .9); } add(.9, 'islik', .2, 1.1); add(2.5, 'laugh2', .2);
      add(4.4, 'dokS', .35, 1.2); add(5.2, 'cam', .3); add(6.0, 'cam', .25, 1.2); add(7.25, 'ic', .4); add(7.9, 'cam', .16, 1.7); for (let i = 0; i < 9; i++) add(8 + i * .1, 'cam', .07, 1.8 + (i % 2) * .2);
      steps(9.2, 10.8, .3, .22); add(11.0, 'insert', .4); add(11.3, 'vend', .5); add(13.0, 'ding', .3); steps(13.7, 18, .12, .12); add(13.9, 'gasp', .5); add(15.0, 'slip', .3, 1.3); add(15.3, 'fall', .6); add(15.32, 'clang', .35, .8); add(15.55, 'clang', .15, 1.3); add(15.6, 'slosh', .3, 1.2);
      add(19.7, 'gasp', .25, 1.15); add(21.3, 'clang', .06, 1.7); add(23.6, 'hisirti', .25, .8); add(25.4, 'islik', .35); add(25.7, 'parti', .4); add(26.4, 'laugh', .35); add(27.2, 'honk', .3); add(27.6, 'laugh2', .35, .95); add(28.2, 'parti', .3, 1.2);
    },
    tanik(add, steps) {
      steps(1.0, 3.6, .45, .28); add(2.2, 'cam', .16, 1.1); add(9.3, 'kalem', .7, .9); add(10.3, 'kalem', .6); add(17.5, 'cam', .12, .8); add(21.9, 'cup', .5); add(22.3, 'sparks', .35); add(23.6, 'sparks', .18, 1.2); add(28.4, 'sparks', .1, 1.3); add(25.4, 'cam', .12, .9); add(30.2, 'defterK', .5); add(30.6, 'flicker', .15);
    },
    kayit(add, steps) {
      add(1.4, 'doorO', .5); steps(1.9, 3.9, .3, .26); add(3.5, 'doorC', .4); add(5.05, 'cup', .3); add(5.1, 'gasp', .3); add(9.6, 'play', .9); add(9.8, 'flicker', .3); add(10.05, 'slip', .8); add(11.05, 'fall', .6, .9); add(11.1, 'clang', .2, 1.5); add(11.75, 'flicker', .3, 1.2);
      add(12.85, 'blood', .3, 1.2); add(12.9, 'sparks', .6); add(13.1, 'cup', .3, 1.3); add(16.95, 'stop', .9); add(17.0, 'flicker', .2, .8); add(22.9, 'play', .9); add(23.05, 'pod', .35, .8); add(27.3, 'stop', .6); add(27.4, 'rew', .55); add(28.6, 'play', .7); add(32.7, 'stop', .9); add(32.8, 'flicker', .2, .8);
      add(34.4, 'zippo', .3); add(43.5, 'hisirti', .25, .8);
    },
    iki(add, steps) { add(2.2, 'page1', .8); add(2.65, 'duvar', .3, 1.5); add(3.5, 'page2', .8); add(3.95, 'duvar', .35, 1.2); add(6.6, 'hisirti', .4); add(1.6, 'stop', .5, .8); steps(12.0, 12.3, .2, .12); add(20.8, 'ohh', .3); add(27.3, 'defterK', .5, 1.1); },
    acilis(add, steps) {
      steps(1.0, 3.4, .32, .3); add(.4, 'islik', .25); add(1.7, 'laugh', .15); add(5.0, 'hisirti', .25); add(6.4, 'mik', .25, 1.4); add(12.2, 'gasp', .5); add(12.5, 'gasp2', .4); add(12.8, 'hisirti', .35); add(19.9, 'hisirti', .4, .8); add(20.4, 'kumas', .5, .8); add(21.0, 'perde', .9); add(21.7, 'hisirti', .4, .7);
      add(26.7, 'sapka1', .7); add(27.0, 'honk', .05, .6); for (let i = 0; i < 13; i++) add(28.9 + i * .33 + (i * 7 % 5) * .05, 'sapka' + (1 + i % 3), .3 + (i % 4) * .07, .85 + (i * 3 % 5) * .07); add(35.1, 'sapka2', .8, .85); add(39.7, 'sapka1', .6, .9); steps(40.7, 43.9, .46, .3);
    },
    son(add, steps) {
      add(.1, 'insert', .4); add(2.2, 'page1', .8); add(2.7, 'duvar', .25, 1.4); add(5.4, 'hisirti', .35); for (const t of [1.2, 3.7, 6.2, 8.7]) add(t, 'hisirti', .16, 1.4); add(7.6, 'stop', .5, .8); add(11.4, 'doorO', .3, .85); steps(12.4, 16.5, .46, .22); add(14.2, 'doorC', .2, .85); add(18.3, 'cup', .5, .9); add(18.5, 'cam', .12, .7); steps(24.6, 25, .2, .12);
    },
  };
  /* [ses, düzey, başlar, kısılmaya başlar, biter] */
  const DONGU = {
    manset: [['alkis', .3, 0, 4.6, 5.6], ['alkis', .09, 4.6, 19.8, 20.5]],
    efsane: [['alkis', .16, 14.0, 17.6, 19], ['alkis', .32, 25.5, 28.6, 29.9]],
    tanik: [['amb', .3, 0, 31, 33]],
    kayit: [['amb', .3, 0, 9.5, 9.8], ['hiss', 1.6, 9.8, 16.9, 17], ['amb', .3, 17, 22.8, 23], ['hiss', 1.6, 23, 32.7, 32.8], ['amb', .35, 32.8, 44, 45.6]],
    iki: [['copier', .3, 0, 1.4, 1.7], ['amb', .22, 1.6, 27, 29]],
    acilis: [['alkis', .32, 0, 2.9, 4.6], ['amb', .3, 4, 43, 44.5]],
    son: [['copier', .26, 0, 7.4, 7.8], ['amb', .34, 11.4, 34, 38]],
  };
  const MZ = {
    manset(I) {
      const { polka, drop, dus, pad, box, cinla, riser, hat } = calgi(I); polka(0, 10, 1.25); polka(5, 30, .7, .55, .45); hat(20, .3, .5); drop(20.3, .55, 1.3); dus(20.7, [57, 56, 55, 52], .32, .16); pad(22.4, [33, 45, 52], 3, .024); cinla(22.8, [69, 0, 76, 0, 72], .4, .1, 2);
    },
    kapi(I) {
      const { yuru, nabiz, drop, pad, box, pluck, dus, badum, riser, cinla, bell } = calgi(I); yuru(.2, [33, 40, 36, 40, 32], .24); drop(2.85, .3, .8); nabiz(3.9, 7, .5, .6, .45); pad(4, [33, 45, 51], 5, .028);
      yuru(7, [33, 40, 36, 40], .16); dus(9.9, [45, 44, 43], .18, .16); yuru(11, [33, 40, 36, 40, 32, 39, 36, 39, 31, 38], .18); pad(11, [45, 48, 52], 5, .016); box(16.6, 81, .1, .8); box(16.75, 84, .1, .8); box(16.9, 88, .1, .9); yuru(18, [33, 40, 36, 40, 32], .16); box(20.8, 81, .1, .8); box(20.95, 85, .1, .8); box(21.1, 88, .1, .9);
      riser(22.1, 1.5); drop(23.7, .8, 1.4); [57, 57, 57, 62, 64, 69].forEach((n, i) => bell(23.7 + i * .25, n, .16, .35)); pad(23.7, [38, 50, 57, 62], 3, .034); cinla(25.2, [81, 76, 72], .25, .12, 1);
    },
    efsane(I) {
      const { polka, caz, yuru, drop, riser, vur, nabiz, sub, hat, dus, badum, pad, box } = calgi(I); polka(0, 8, 1.1); badum(3.8, .7); caz(4.4, 1, .95); box(7.6, 84, .1, .5); box(7.75, 85, .1, .5); box(7.9, 84, .1, .5); box(8.05, 85, .1, .6);
      yuru(9, [33, 40, 36, 40, 32, 39, 36, 39, 31, 0], .24); drop(13.9, .7, 1); vur(14, 15.2, 1, { pl: 1 }); drop(15.3, .9, 1.2); polka(16, 8, .85, .7); riser(18.8, 1.3); drop(20.2, .5, 1.2); pad(20.4, [33, 45, 51], 3.4, .026); nabiz(20.8, 25, .6, .4, .75); dus(23.6, [52, 51, 50], .22, .14); polka(25.5, 9, 1.3);
    },
    tanik(I) {
      const { caz, pad, cinla, drop, nabiz, kutu, box } = calgi(I); caz(.4, 2, .55, 1); pad(8.4, [38, 45, 53], 5, .03); cinla(9, [69, 0, 0, 65, 0, 0, 62], .5, .1, 3); pad(13.2, [34, 46, 53], 5, .03); cinla(15.9, [65, 0, 64, 0, 62], .5, .1, 3); pad(18, [33, 45, 51], 4, .034);
      drop(21.8, .6, 1.6); nabiz(22.4, 25.6, .7, .6, .8); pad(22, [32, 44, 50], 3.8, .034); kutu(25.6, 2, .13, -12, .6, .03); drop(30.5, .7, 2); pad(30.6, [29, 41, 48, 56], 2.4, .044); box(31, 68, .15, 2.4);
    },
    kayit(I) {
      const { pad, yuru, cinla, drop, nabiz, box, kutu, riser, sub } = calgi(I); yuru(0, [33, 0, 36, 0, 32, 0, 35, 0], .22); pad(0, [33, 45, 52, 55], 5, .024); drop(5.1, .5, 1.4); pad(5.2, [32, 44, 51], 4.6, .032);
      nabiz(12.9, 16.9, .5, .55, 1); pad(12.9, [25, 37, 44], 4, .038); drop(16.95, .6, 1.4); pad(17.4, [33, 45, 52], 5.4, .026); cinla(18, [69, 0, 0, 72, 0, 0, 65], .6, .09, 3);
      [[23.2, 69], [23.9, 76], [24.6, 72], [25.3, 76], [26, 65], [26.7, 72]].forEach(([t, n]) => box(t, n, .15, 2.2)); pad(23, [38, 45, 53, 57], 4.4, .034); nabiz(23.4, 27.2, .7, .6); nabiz(28.8, 32.6, .45, .7, 1); [[28.8, 65], [29.5, 72], [30.2, 69], [31, 64]].forEach(([t, n]) => box(t, n, .16, 2.4)); pad(28.6, [31, 43, 50, 58], 4.2, .044); drop(32.75, .8, 1.8);
      pad(33.6, [33, 45, 51], 5, .028); pad(38.4, [29, 41, 48, 57], 4.4, .034); cinla(38.9, [69, 0, 0, 76, 0, 72], .6, .12, 3); pad(42, [33, 45, 52], 3.6, .034); box(43.4, 69, .13, 3);
    },
    iki(I) {
      const { drop, pad, kutu, nabiz, cinla, box, yuru } = calgi(I); drop(2.65, .7, 1.4); drop(3.95, .9, 1.8); pad(4, [33, 45, 51, 57], 4, .036); yuru(7, [33, 0, 36, 0, 32, 0, 35, 0, 31, 0], .16); pad(8, [31, 43, 50], 4.4, .024); kutu(12.2, 2, .14, 0, .8, .028); pad(18.8, [28, 40, 47], 3, .034); nabiz(20.8, 24.6, .8, .7, .9); box(24.7, 69, .18, 3); box(25.4, 76, .16, 3); box(26.1, 72, .16, 3); pad(24.7, [29, 41, 48, 57], 4.4, .044); box(26.9, 76, .14, 2.4);
    },
    acilis(I) {
      const { kick, clap, sub, pad, bell, nabiz, drop, riser, box, cinla, kutu, AKM } = calgi(I); [60, 60, 60, 65, 67, 72].forEach((n, i) => bell(.1 + i * .25, n, .14, .35)); for (let b = 0; b < 7; b++) { kick(b * .5, .6); sub(b * .5, [36, 36, 41, 43][b >> 1], .3, .4); if (b % 2) clap(b * .5, .25); } pad(0, [48, 55, 60, 64], 4.2, .03);
      nabiz(4.8, 12, 1, .4, .65); pad(7, [33, 45, 52], 5, .024); drop(12.2, .5, 1.2); pad(12.4, [32, 44, 51], 4.6, .03); nabiz(14, 20, 1, .5, .8); cinla(14.6, [65, 0, 0, 64], .5, .1, 3); cinla(17.2, [62, 0, 0, 57], .5, .1, 3); riser(19.2, 1.7); drop(21, .8, 2);
      [[45, 52, 57], [43, 50, 55], [41, 48, 53], [40, 47, 56]].forEach((n, i) => pad(21.4 + i * 1.8, [...n, n[2] + 7], 2.5, .036)); AKM.forEach((n, i) => pad(28.7 + i * 1.7, [...n, n[0] - 12], 2.5, .046)); cinla(28.8, [72, 0, 79, 0, 76, 0, 79, 0, 69, 0, 76, 0, 72, 0, 76], .42, .14, 2.8); for (let i = 0; i < 4; i++) kick(28.7 + i * 1.7, .4);
      drop(35.3, .5, 1.6); pad(35.6, [32, 44, 50], 5, .036); nabiz(36.6, 40, .8, .6, .8); pad(40.4, [33, 45, 52], 4, .03); box(41, 69, .13, 3); box(42.2, 76, .12, 3);
    },
    son(I) {
      const { polka, pad, drop, cinla, kutu, box, bell } = calgi(I); polka(0, 11, .72, .7, .5); drop(2.7, .6, 1.2); pad(5.7, [41, 48, 57], 2.6, .026); box(7.9, 65, .13, 2); pad(8, [40, 47, 56], 1.8, .03); box(9.2, 72, .16, 2.6); box(9.9, 76, .16, 2.6); pad(9.2, [48, 55, 60, 64], 3, .036);
      kutu(12.4, 1, .13, 0, .8, .026, 1); pad(15.4, [45, 52, 60], 3.4, .03); cinla(15.6, [69, 76, 72], .8, .12, 3); pad(18.6, [41, 48, 57, 60], 3.4, .034); box(18.6, 81, .12, 3); cinla(20.4, [65, 0, 72, 0, 69], .5, .14, 3); pad(21.8, [43, 50, 59, 62], 3.4, .034); kutu(25, 1, .16, 0, .65, .034, 1); pad(27.6, [41, 48, 57, 60], 2.8, .04); cinla(27.8, [69, 72, 76, 79], .6, .15, 3);
      drop(30.2, .5, 2.4); pad(30.2, [36, 48, 55, 60, 64], 7, .05); box(30.4, 72, .2, 3.4); box(31.4, 79, .16, 3.4); box(32.4, 76, .16, 3.4); box(34, 84, .12, 3.4);
    },
  };
  return {
    snd: KAH_ASSETS.snd, kazanc: .71, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
