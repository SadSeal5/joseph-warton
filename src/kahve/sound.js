'use strict';
/* Kahve Makinesi: efektler ve müzik. Motor: src/joseph/synth.js, çalgı kalıpları: src/film25/ses.js (Final bölümünün dili).
   Gece sinsi yürüyüş, söküm ve ayaklanma polka, kahvesizlik uykulu caz; makinenin (Nermin'in) teması Joseph'in müzik kutusu. */
const KAHVE_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { gece: 0, bos: 27, sokum: 62.5, yoksun: 104.5, isyan: 157.5, ondort: 200, kapi: 247, sutlu: 271 };
  /* anahtarın çevirme anları görüntüyle aynı (film.js :: sok) */
  const cevir = (add, o, a, b, k, v = .5) => { for (let n = Math.floor((a + o) * k); ; n++) { const t = (n + .55) / k - o; if (t >= b) break; if (t < a) continue; add(t, k > 2 ? 'ratchetF' : 'ratchet', v, .94 + (n % 3) * .06); add(t + .08, 'sparks', .16, 1.1 + (n % 2) * .2); } };
  const patla = (add, t, v = 1) => { add(t, 'sok', .5 * v); add(t + .12, 'clang', .3 * v, .8); for (const [d, r] of [[.5, 1.5], [.68, 1.8], [.9, 1.65], [1.1, 2]]) add(t + d, 'clang', .1 * v, r); };
  const EF = {
    gece(add, steps) {
      for (let i = 0; i < 10; i++) { add(i / 1.4, 'suru', .8, .95 + (i % 3) * .05); add(i / 1.4 + .05, 'step' + (1 + i % 5), .25); } for (let i = 0; i < 9; i++) { add(18.9 + i / 1.4, 'suru', .8 - i * .08, .95 + (i % 3) * .05); add(18.95 + i / 1.4, 'step' + (1 + i % 5), .22 - i * .02); }
      for (const t of [1, 2.3, 3.6, 4.9]) add(t, 'slosh', .1, 1.5); add(6.75, 'creak', .25, 1.3); add(7.0, 'cup', .3); add(13.4, 'baloncuk', .16, .7); add(16.2, 'baloncuk', .12, .8); add(25.3, 'slosh', .16, 1.4);
    },
    bos(add, steps) {
      add(.4, 'doorO', .5); steps(1.0, 3.8, .32, .28); add(2.7, 'doorC', .4); steps(2.0, 4.8, .2, .1); add(5.2, 'beep', .2); add(7.95, 'defterK', .5); add(8.35, 'clang', .1, 1.8); add(8.8, 'gasp', .4); add(11.1, 'doorO', .5); steps(11.6, 13.4, .32, .25); add(13.2, 'doorC', .35); add(15.3, 'tslam', .3);
      add(28.2, 'ratchet', .6); steps(28.8, 34.4, .42, .12); add(30.6, 'may1', .45); add(31.6, 'may2', .4); add(32.4, 'sig', .25, 1.2);
    },
    sokum(add, steps) {
      cevir(add, 62.5, .4, 6.6, 1.6); patla(add, 6.7); add(5.4, 'cup', .16, 1.3); add(10.7, 'cup', .3, .9); add(12.4, 'bip', .3);
      for (let i = 0; i < 6; i++) { const a = 14 + i * 2; cevir(add, 62.5, a, a + 1.1, 2.4, .4); patla(add, a + 1.15, .8); steps(a, a + 2, .34, .1); add(a + 1.2, 'bip', .25, 1 + i * .09); if (i % 2) add(a + 1.2, 'steam', .2); }
      cevir(add, 62.5, 26, 36.1, 1.6, .3); steps(27, 36, .3, .14); steps(29, 36, .33, .1); for (const [t, k, v, r] of [[28.3, 'may1', .4, 1], [30.2, 'may2', .45, 1], [31, 'may3', .45, 1.1], [32.1, 'may1', .5, 1.15], [33, 'may3', .5, 1.1], [34, 'may2', .5, 1.2]]) add(t, k, v, r); add(36.3, 'ratchet', .3, .8); add(39.6, 'sig', .2, 1.4);
    },
    yoksun(add, steps) {
      for (let t = .4; t < 7.4; t += 1) add(t, 'bip', .12, .8); for (let i = 0; i < 12; i++) add(3 + i * .13, 'cam', .05, 1.9 + (i % 2) * .2); steps(8, 13.6, .42, .14); add(12.6, 'ohh', .3); add(13.9, 'gasp', .35);
      add(14.8, 'horul1', .35); add(16.6, 'radio', .2); add(18.3, 'horul3', .35); add(19.4, 'mimi', .3); add(21.9, 'horul1', .25, .9); add(24.1, 'far', .45); add(24.15, 'duvar', .5, .7); add(24.4, 'flicker', .4); add(24.9, 'clang', .15, .6); add(26, 'horul3', .35); add(27.1, 'mimi', .3);
      for (const t of [29.7, 29.95]) add(t, 'tokmak', .5); add(31.7, 'gasp', .2, 1.2); add(33.3, 'tslam', .3); add(35.6, 'tokmak', .4); add(36.2, 'gasp', .4); add(39.4, 'laugh2', .15); add(41.7, 'tokmak', .9); add(44.3, 'slip', .3, 1.4); add(44.8, 'cam1', .7); add(44.85, 'splash', .7); add(45.2, 'cam', .3, 1.3); add(45.05, 'gasp2', .4);
      add(46.4, 'ic', 1); add(47.6, 'ohh', .3, 1.2); add(49.9, 'tslam', .6); add(50.6, 'woodhit', .4); steps(49, 51, .3, .12);
    },
    isyan(add, steps) {
      steps(0, 5.8, .17, .22); steps(.08, 5.8, .21, .16); for (let t = 1; t < 5.6; t += 1) { add(t, 'woodhit', .3, .8); add(t + .5, 'woodhit', .22, .9); } add(6, 'islik', .5); add(7.6, 'woodhit', .4, .8); add(10.8, 'woodhit', .45, .8); add(13.7, 'pop', .4); for (let t = 14; t < 18.4; t += 1) { add(t, 'woodhit', .35, .8); add(t + .5, 'woodhit', .25, .9); } steps(16, 18.6, .3, .2);
      add(18.7, 'tslam', .35); add(23.5, 'cup', .2, 1.3); add(25.1, 'gasp', .4); add(25.3, 'scream1', .35);
      const V = ['yumruk', 'tslam', 'yumruk', 'woodhit', 'tekme', 'clang', 'yumruk', 'bonk', 'fall', 'cam1']; for (let i = 0, t = 25.6; t < 41.4; i++, t += .2 + (i * 7 % 5) * .06) add(t, V[(i * 3 + (i >> 2)) % 10], [.4, .4, .4, .35, .2, .16, .4, .4, .4, .2][(i * 3 + (i >> 2)) % 10] * (t > 34 ? .55 : 1), .85 + (i * 5 % 7) * .06);
      add(27.8, 'may2', .3); steps(28, 34, .4, .16); add(29.6, 'honk', .3, .8); add(31.4, 'urk', .35); add(32.6, 'scream5', .4); add(36, 'urk', .18, 1.2); add(38, 'sig', .2, 1.4); add(39.4, 'bip', .3, 1.5); add(39.8, 'laugh2', .12);
    },
    ondort(add, steps) {
      steps(.2, 3.6, .3, .26); steps(3.4, 5.2, .11, .22); steps(3.5, 5.2, .13, .18); add(5.2, 'clang', .2, .7); add(11.5, 'gasp2', .25); cevir(add, 200, 16.9, 21.7, .9, .7); add(21.9, 'sok', .7); add(22.0, 'creak', .3, .8);
      add(22.4, 'steam', 1); add(22.42, 'gazS', .4); add(22.5, 'bigs', .7); add(23.3, 'splash', .6); add(24.4, 'splash', .45, 1.1); add(25.8, 'splash', .4, .9); add(27.2, 'splash', .3); add(23.6, 'laugh', .4); add(24.4, 'islik', .35); add(24.9, 'laugh2', .4); add(26, 'may1', .3, 1.2); add(26.5, 'laugh', .3, 1.1); for (const [t, r] of [[25.4, 1], [26.4, 1.1], [27.6, .95], [28.8, 1.05]]) add(t, 'ic', .4, r); add(28.4, 'may3', .25, 1.3); for (const t of [24.1, 25.2, 27]) add(t, 'cam', .25, 1.3);
      steps(29, 31.6, .19, .16); add(30.8, 'steam', .2, .7); for (const t of [31.9, 33.6, 35.8, 39.2]) add(t, 'damla', 3, .9 + (t % 1) * .3); add(32.6, 'sig', .4); steps(38, 40.2, .34, .2); steps(44.8, 46.8, .3, .18);
    },
    kapi(add, steps) {
      steps(.2, 2.7, .36, .25); for (const t of [3.2, 3.5]) { add(t, 'bonk', .9, .75); add(t, 'clang', .07, .5); } add(3.7, 'gasp', .25, 1.3); steps(4.2, 6.2, .1, .13); add(5, 'cup', .3, 1.3); add(5.6, 'bonk', .35, 1.3); add(11.3, 'sig', .3); add(16.6, 'doorO', .6); steps(17.3, 20, .38, .25); steps(18.3, 21, .22, .1); add(20.2, 'doorC', .5); add(22.2, 'gasp', .12, 1.4);
    },
    sutlu(add, steps) {
      add(.3, 'creak', .3, 1.4); add(4.6, 'sig', .35); add(12.3, 'gasp', .1, 1.4); add(17.6, 'creak', .3, 1.2); add(18.1, 'cup', .15); for (const t of [21, 27]) add(t, 'baloncuk', .2, .7); add(31.9, 'pat', .5); add(32.2, 'pat', .5); add(37.8, 'creak', .25, 1.4);
      add(38.3, 'brew', 1.1, 2.6); add(39.55, 'steam', .9, 1.3); add(39.6, 'ding', .5); add(39.7, 'doorO', .25, 1.4); add(40.9, 'pop', .4); steps(41.4, 42.4, .3, .18); add(44.2, 'cam', .3, .9); add(45.2, 'ic', .8); add(46.1, 'ohh', .3, 1.05); steps(44.4, 47, .34, .1); add(47, 'doorC', .15, 1.4); add(50.9, 'hisirti', .3);
      add(52.7, 'gasp2', .12); add(56.85, 'ic', 1, .92); add(59.4, 'cam', .16, 1.4); add(60.2, 'ic', .3, 1.5); add(61, 'may1', .1, .7);
    },
  };
  const DONGU = {
    gece: [['amb', .4, 0, 26, 27], ['kapsul', .06, 0, 20, 25]], bos: [['amb', .22, 0, 34, 35.5]], sokum: [['amb', .15, 0, 41, 42]],
    yoksun: [['amb', .3, 0, 27.6, 28.2], ['nalarm', .07, 16, 24, 24.3]], ondort: [['gazS', .1, 22.6, 27.6, 30], ['amb', .3, 30, 46, 47]],
    kapi: [['amb', .3, 0, 23, 24], ['kapsul', .025, 0, 24, 24.1]], sutlu: [['amb', .28, 0, 66, 71], ['kapsul', .05, 0, 39.4, 40], ['kapsul', .05, 47, 66, 71]],
  };
  const MZ = {
    gece(I) {
      const { yuru, pad, box, dus, drop, nabiz, badum, cinla, sinsi } = calgi(I); pad(0, [33, 45, 51], 5, .022); yuru(0, [33, 40, 36, 40, 33, 39, 36, 39, 32, 38, 35, 38, 33], .27); drop(6.9, .4, 1); nabiz(8.9, 10.7, .45, .7); dus(11.3, [45, 44, 43, 42], .3, .2); pad(13.3, [32, 44, 50], 2.4, .034); nabiz(13.6, 15.4, .4, .8);
      box(15.7, 81, .12, .8); box(15.85, 84, .12, .8); box(16, 88, .12, 1); badum(17.6, .7); sinsi(18.9, 25, 0, .26); cinla(25.2, [69, 76, 72], .3, .13, 1.6);
    },
    bos(I) {
      const { kutu, pad, drop, nabiz, box, yuru, dus, badum, riser, cinla, pluck } = calgi(I); kutu(.4, 3, .15, 0, .58, .026, 1); cinla(7.4, [72, 0, 71], .25, .12, 1); drop(8, .9, 2); pad(8, [29, 41, 48, 56], 3.4, .044); nabiz(8.8, 11, .7, .7, .9);
      yuru(13, [33, 40, 36, 40], .18); drop(15.3, .5, 1); pad(15.4, [32, 44, 50], 2.2, .03); badum(18.5, .8); pad(19.5, [25, 37, 43], 3.4, .044); riser(20.6, 2.2); drop(22.9, .8, 1.6); [57, 56, 57, 63].forEach((n, i) => box(22.9 + i * .14, n, .13, 1.4)); yuru(25, [33, 40, 36, 40, 33, 40, 0], .2); drop(28.2, .6, 1.2); yuru(28.5, [33, 40, 45, 44, 33, 40, 45, 44, 33, 40, 36, 32], .22);
    },
    sokum(I) {
      const { yuru, polka, drop, badum, dus, vur, riser, box, pad, hat } = calgi(I); polka(0, 13, .75, .4, .5); drop(6.7, .8, 1.3); yuru(8, [33, 40, 36, 40, 32, 39, 36, 39], .17); badum(12.4, .9); hat(13.7, .3, .3);
      for (let i = 0; i < 6; i++) { polka(14 + i * 2, 4, 1.05 + i * .06, 1, 1, i); drop(15.15 + i * 2, .45, .7); } riser(24.6, 1.3); drop(26, .4, 1); yuru(26.4, [33, 40, 36, 40, 33, 40, 36, 40, 32, 39, 36, 39, 32, 39, 36, 39, 31, 38, 35, 38], .17); pad(30, [45, 48, 52], 6, .014); dus(36.8, [52, 51, 50], .25, .16); badum(40.2, .9); box(41, 81, .08, .8);
    },
    yoksun(I) {
      const { caz, pad, drop, dus, nabiz, riser, box, cinla, yuru, polka, vur, badum, kick, kutu } = calgi(I); caz(.3, 3, .62, .8); dus(12.4, [48, 47, 46, 41], .3, .2); kutu(15, 2, .1, -12, .75, .02); riser(22.2, 1.9); drop(24.1, 1, 2); dus(25.7, [57, 52], .4, .14);
      caz(28.4, 2, .9); caz(36.4, 1, .8, .6); for (let t = 40.8, i = 0; t < 41.7; t += .1, i++) kick(t, .15 + i * .05); drop(41.7, .8, 1.2); [60, 64, 67, 72].forEach((n, i) => box(41.9 + i * .12, n, .15, 1.4)); drop(44.8, .7, 1.8); pad(44.9, [32, 44, 50], 3.4, .03); nabiz(46.6, 49.2, .6, .5, .8); riser(48.6, 1.2); drop(49.8, .9, 1.3); vur(50, 53, 1, { pl: 1 });
    },
    isyan(I) {
      const { mars, vur, drop, nabiz, pad, polka, riser, badum, dus, pluck, box, cinla } = calgi(I); mars(0, 12, 1.15); drop(6, .7, 1); pad(7, [33, 45, 51], 5.4, .024); nabiz(8.8, 10.8, .5, .6); drop(10.8, .6, 1); badum(12.6, .8); mars(14, 9, 1.2, 2); drop(18.7, .9, 1.6); pad(18.9, [32, 44, 50], 4, .028); nabiz(21.6, 24.8, .5, .5, 1); pluck(23.5, 45, .2, .3); pluck(23.75, 44, .2, .4); riser(24.4, 1);
      drop(25.5, 1, 1.4); polka(25.5, 28, 1.35, 1, 1, 2); polka(39.5, 3, .8, .8, .7, 2); dus(41, [54, 53, 52, 47], .2, .18);
    },
    ondort(I) {
      const { pad, nabiz, drop, riser, polka, kutu, cinla, box, kick, mars, sub } = calgi(I); mars(0, 7, .6); drop(4.9, .7, 1.4); pad(5.2, [33, 45, 51], 6, .028); cinla(9.3, [69, 0, 76, 0, 72], .4, .13, 2.4); cinla(13.2, [65, 0, 72, 0, 69], .5, .14, 3); pad(11.6, [29, 41, 48, 57], 5, .032); drop(15.4, .5, 1.4); pad(16.8, [28, 40, 46], 5.4, .04); nabiz(17, 20.6, .6, .6, .9); nabiz(20.6, 22.2, .3, .9, 1); riser(19.8, 2.6);
      drop(22.4, 1, 1.8); polka(22.5, 14, 1.4, 1, 1, 3); riser(28.4, .9); pad(29.6, [33, 45, 52], 5, .03); kutu(31.6, 2, .13, -12, .75, .026); pad(37.8, [29, 41, 48], 4, .03); nabiz(40.6, 43.6, 1, .5, .6); cinla(42.2, [69, 0, 65, 0, 64], .5, .12, 3); pad(43.6, [28, 40, 47], 3.4, .034); box(45.4, 57, .13, 2.4);
    },
    kapi(I) {
      const { yuru, pad, drop, nabiz, dus, box, cinla, badum, pluck } = calgi(I); pad(0, [33, 45, 52], 3.6, .028); cinla(.4, [69, 0, 65, 0, 62], .5, .11, 2.6); drop(3.2, .5, 1); for (let t = 4.4, i = 0; t < 6.2; t += .125, i++) pluck(t, 45 + i % 5 + (i >> 2), .15, .14); dus(6.5, [45, 44, 43], .18, .16); pad(8.2, [29, 41, 48, 57], 4, .036); box(8.4, 69, .15, 3); box(9.2, 65, .14, 3); pad(11.8, [33, 45, 52], 4, .026); cinla(12, [64, 0, 69], .5, .11, 3); nabiz(14, 16.4, .5, .5, .8); yuru(16.8, [33, 40, 36, 40, 32, 39, 36], .17); badum(21.4, .7); dus(22.6, [52, 51, 50], .25, .15);
    },
    sutlu(I) {
      const { kutu, pad, cinla, drop, nabiz, riser, box, badum, yuru, dus, bell, kick } = calgi(I); pad(.4, [33, 45, 52], 4.6, .028); cinla(1.6, [69, 0, 65, 0, 64], .5, .11, 3); kutu(4.8, 3, .14, 0, .6, .028); yuru(12.4, [33, 0, 36, 0, 32], .16); pad(14.8, [32, 44, 51], 3, .03);
      drop(17.6, .7, 2); pad(17.8, [25, 37, 44], 4, .042); nabiz(18.4, 24.4, .6, .6, 1); pad(21.6, [26, 38, 44, 50], 3.4, .044); dus(25.2, [45, 44, 43], .22, .14); nabiz(27, 32, .42, .8, 1.1); riser(28.4, 3.4); pad(27.2, [25, 37, 43], 5, .046);
      cinla(32.3, [72, 0, 76, 0, 79], .3, .15, 2.4); pad(32.4, [41, 48, 57, 60], 3.4, .034); badum(36.6, .8); riser(38.4, 1.3); drop(39.7, .7, 1.6); [72, 76, 79, 84, 88].forEach((n, i) => box(39.8 + i * .11, n, .15, 1.8)); pad(39.9, [48, 55, 60, 64], 4, .034); kutu(42.4, 2, .15, 0, .55, .03, 1); pad(46.8, [41, 48, 57, 60], 4, .036); cinla(47, [69, 72, 76, 79, 76], .7, .14, 2.8);
      [60, 64, 67, 72].forEach((n) => box(50.9, n, .13, 2.4)); drop(52.6, .4, 1.4); nabiz(53, 56.4, .7, .5, .9); cinla(57.8, [69, 0, 72, 0, 76], .4, .13, 2.6); kutu(58.6, 1, .13, 0, .5, .03, 1); badum(60.4, .6);
      drop(62.4, .5, 2.2); pad(62.4, [36, 48, 55, 60, 64], 7.6, .05); [72, 79, 76, 79, 69, 76, 72, 76].forEach((n, i) => box(62.5 + i * .5, n, .17, 2.6)); box(66.6, 72, .18, 3.6); box(66.75, 76, .14, 3.6); box(66.9, 79, .14, 3.6);
    },
  };
  return {
    snd: KHV_ASSETS.snd, kazanc: .73, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
