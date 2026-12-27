'use strict';
/* Cuckold Hikayesi: efektler ve müzik. Motor: src/joseph/synth.js, çalgı kalıpları: src/film25/ses.js (Final bölümünün dili).
   Her blok kendi sahnesinin saatiyle yazılır. Can sıkıntısı caz, baskı ve dağ polka, devrilme sessizlik + uğultu, okuma saati müzik kutusu. */
const KURATOR_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { medbay: 0, siparis: 18.6, baski: 44, koridor: 68, dag: 97.6, cmo: 121, cig: 155.4, final: 182.4 };
  const kitap = (add, t, i, v) => add(t, ['kitap', 'kitap2', 'kitap', 'woodhit'][i % 4], v * [1, .8, .9, .3][i % 4], .8 + (i * 7 % 9) * .06);   // her düşen cilt başka perdede
  const EF = {
    medbay(add, steps) {
      for (let t = .6; t < 15.6; t += 1.5) add(t, 'bip', t > 5.4 && t < 9 ? .06 : .12, .8); add(.7, 'sig', .3); add(2.9, 'hisirti', .25); add(4.9, 'page1', .35); add(7.0, 'gasp', .15, 1.1); add(9.6, 'parmak', .3); add(11.9, 'pop', .3); add(13.9, 'gasp', .1, 1.2); steps(16.6, 18.6, .16, .2); add(17.6, 'doorO', .3);
    },
    siparis(add, steps) {
      add(.6, 'page1', .5); add(2.0, 'page2', .5); add(2.8, 'doorO', .45); steps(2.9, 5.1, .17, .2); add(4.8, 'defterK', .2, 1.3); add(8.3, 'gasp2', .4); add(8.92, 'kitap', .9, .85); add(8.95, 'tableslam', .3); add(9.3, 'hisirti', .25); add(11.4, 'kalem', .7); add(13, 'kalem', .7, 1.1); add(15, 'tableslam', .3);
      add(17.4, 'hisirti', .4, 1.2); add(18.15, 'kaching', .8); add(19.4, 'page1', .4, 1.3); add(20.4, 'sig', .3); add(22.4, 'kalem', .9); add(24.0, 'kalem', .9, .9);
    },
    baski(add, steps) {
      add(.5, 'beep', .45); add(1.2, 'beep', .45, 1.1); add(1.35, 'islemB', .4); for (let i = 0; i < 12; i++) kitap(add, 2.3 + i * .25, i, .28); add(5.2, 'creak', .5); add(5.25, 'sparks', .4); add(5.4, 'denied', .4); add(5.7, 'steam', .35); steps(6.6, 8.2, .3, .22); add(8.6, 'kapakS', .4); add(8.7, 'splat', .4); add(8.9, 'dokS', .5, .8); add(9.4, 'kapakS', .4, .8); add(10.1, 'beep', .5);
      for (let i = 0; i < 26; i++) kitap(add, 10.8 + i * .25, i + 1, .3 + (i % 3) * .05); add(10.5, 'gasp', .3); add(17.2, 'ding', .4); add(17.3, 'hisirti', .3); add(18.1, 'ping', .4); add(19.5, 'kitap', .4, 1.1); add(20.8, 'islik', .3); add(21.2, 'laugh', .25);
    },
    koridor(add, steps) {
      steps(.1, 3.9, .15, .22); add(.05, 'doorO', .35); for (const t of [1.1, 2.4, 5.4, 7]) add(t, 'hisirti', .22, 1.2); add(2.9, 'doorC', .25); steps(4.1, 9, .15, .22); add(9.2, 'duduk', .3); add(9.25, 'gasp', .3); add(10.1, 'radio', .2, 1.3); add(12.9, 'hisirti', .2); add(14.2, 'gasp2', .25); add(14.35, 'miss', .3); add(14.75, 'kitap', .9); add(15.4, 'hisirti', .3); add(15.8, 'defterK', .3, 1.3); add(16.4, 'page1', .6); add(17.6, 'page2', .4); add(18.9, 'page1', .5, 1.1); add(20.6, 'kapakS', .4); steps(21.8, 23.6, .34, .18); steps(24, 29.2, .15, .2); add(28.4, 'doorO', .25);
    },
    dag(add, steps) {
      add(.2, 'doorO', .35); steps(.2, 1.3, .2, .2); for (let i = 0; i < 54; i++) kitap(add, 1.7 + i * .246, i, .3 + (i % 5) * .035); for (const t of [3.4, 7, 10.6, 13.4]) add(t, 'creak', .16, .9 + (t % 1) * .3); add(5, 'step3', .3); add(15.2, 'hisirti', .3); add(16.4, 'throw', .5); add(17.35, 'kitap', .8, 1.1); add(17.4, 'ping', .45); add(17.9, 'creak', .3, .8); add(18.5, 'parmak', .2); add(21.3, 'laugh', .25); add(22.2, 'creak', .3, .7);
    },
    cmo(add, steps) {
      add(.1, 'doorO', .5); for (let i = 0; i < 5; i++) add(.3 + i * .4, 'step' + (1 + i % 5), .5, .85); add(2.3, 'gasp', .4); add(2.6, 'kapakS', .4); add(9, 'doorO', .35); steps(9, 10.2, .34, .25); add(9.6, 'urk', .15); add(13.5, 'tableslam', .6); add(13.52, 'gasp2', .3); steps(15.2, 15.9, .2, .25); add(17.7, 'kinS', .5); add(17.9, 'saw', .6); add(18.9, 'kitap2', .4); add(19.3, 'tableslam', .4);
      add(21.1, 'slashM', .5); add(21.15, 'saw', .4, 1.2); add(21.9, 'miss', .3); add(22, 'parry', .5); add(22, 'kitap', .6, .8); add(22.05, 'page2', .6); add(22.1, 'saw', .4, .8); add(22.8, 'miss', .4); add(22.9, 'bonk', .8); add(22.92, 'kitap', .8, .9); add(23.0, 'page1', .5, 1.2); add(23.5, 'throw', .5); add(24.05, 'saw', .7); add(24.13, 'slice', .6); add(24.18, 'kumas', .7); add(24.3, 'page2', .5, 1.3); add(24.8, 'kitap2', .4); add(24.95, 'kitap2', .4, 1.2);
      add(25.6, 'miss', .3); add(25.7, 'tekme', .3); add(25.72, 'yumruk', .5); add(26.05, 'woodhit', .6); add(26.1, 'fall', .5); add(26.25, 'creak', .5); for (let i = 0; i < 4; i++) kitap(add, 26.4 + i * .22, i, .3); add(29.2, 'hisirti', .4, .8); add(29.5, 'defterK', .4, .7); add(30.3, 'pop', .6); add(30.35, 'kitap2', .5); add(31.1, 'creak', .6, .9); add(32.4, 'creak', .7, .75); add(33.6, 'creak', .7, .6); add(33.2, 'gasp', .3);
    },
    cig(add, steps) {
      add(.1, 'creak', .8, .6); add(.9, 'gasp2', .4); add(1.6, 'treads', .8, .5); add(2.0, 'kaya', .35, .7); add(2.8, 'fall', .5, .7); for (let i = 0; i < 44; i++) kitap(add, 2.4 + 4.6 * (i / 44) ** 1.25, i, .55 * (1 - i / 62)); add(2.9, 'bonk', .4, .9); add(3.3, 'bonk', .4, 1.1); add(3.7, 'bonk', .35, .8); add(3.1, 'scream', .3); for (const t of [3.2, 4, 4.9]) add(t, 'hisirti', .5, .8); add(7.9, 'kitap', .4, 1.2); add(9.4, 'page1', .4); add(10.2, 'kitap2', .25, 1.3);
      add(10.9, 'sig', .2); add(15.3, 'tableslam', .3); add(17.9, 'kapakS', .4); add(18.3, 'page2', .6); add(20.2, 'page1', .6); add(23.3, 'kapakS', .5, .9); add(24.0, 'islik', .15);
    },
    final(add, steps) {
      [[1, 1], [2.4, 2], [3.7, 1], [5.4, 2], [8.2, 1], [9.7, 2], [19.2, 1], [20.6, 2], [22.6, 1], [24.4, 2], [26, 1], [27.4, 2]].forEach(([t, k], i) => add(t, 'page' + k, .45, .9 + (i % 4) * .07)); add(4.6, 'agla', .12); add(10.9, 'radio', .25, 1.2); add(11, 'bip', .3); add(13, 'radio', .12, 1.5); add(14.2, 'doorO', .45); steps(14.3, 15.1, .24, .3); add(16.65, 'kapakS', .7); add(16.7, 'tisla', .35, 1.6); add(17.6, 'gasp', .2, 1.2); add(18.4, 'page2', .3); add(20.9, 'sig', .3);
    },
  };
  const GUC = { page1: 2.2, page2: 2.4, denied: 1.6, kinS: 2, parmak: 1.8, tekme: .7, slashM: .7, woodhit: 1.5, treads: 1.6 };   // kayıt düzeylerini müzikle dengeler
  const DONGU = {
    medbay: [['amb', .4, 0, 17.4, 18.6]], siparis: [['amb', .25, 0, 24, 25.4]], baski: [['copier', .28, 1.4, 5.1, 5.25], ['copier', .28, 10.2, 17.2, 17.5]], koridor: [['amb', .3, 0, 28.4, 29.6]], dag: [['amb', .25, 0, 22.4, 23.4]],
    cmo: [['amb', .35, 0, 34, 34.4]], cig: [['treads', .5, 1.7, 3.2, 6.6], ['amb', .3, 6, 26, 27]], final: [['amb', .4, 0, 27, 30.6]],
  };
  const MZ = {
    medbay(I) { const { caz, drop, dus, badum, pad, box, cinla } = calgi(I); caz(.3, 1, .7, 1); caz(4.3, 1, .6, .5); drop(9.5, .4, 1.2); pad(9.5, [33, 45, 51], 4, .034); cinla(10.2, [69, 0, 72, 0, 75], .3, .13, 2); badum(13.4, .5); [60, 64, 67, 71].forEach((n, i) => box(14.3 + i * .12, n, .14, 1.8)); badum(15.6, .7); dus(16.7, [57, 60, 64, 69], .25, .18); },
    siparis(I) {
      const { kutu, yuru, drop, pad, nabiz, badum, dus, box, polka, cinla } = calgi(I); kutu(.2, 1, .14, 0, .62, .03, 1); yuru(2.9, [33, 40, 36, 40, 32, 39, 36, 39], .22); drop(8.1, .9, 1.8); pad(8.3, [32, 44, 50], 3, .038); nabiz(9.2, 11, .55, .7); dus(11.5, [57, 56], .2, .14); dus(13, [54, 53], .2, .14); [62, 65, 69, 74].forEach((n, i) => box(14.5 + i * .4, n, .14, 2.4)); pad(14.4, [38, 45, 53, 57], 2.8, .038);
      [72, 76, 79, 84].forEach((n, i) => box(18.2 + i * .1, n, .14, 1.4)); pad(19.6, [33, 45, 52], 2.4, .026); nabiz(19.8, 21.6, .8, .5); badum(24.6, .8);
    },
    baski(I) {
      const { polka, drop, dus, pad, riser, cinla, kutu, badum, yuru, box } = calgi(I); polka(1.4, 7, 1, 1, .9); drop(5.2, .6, 1.2); dus(5.4, [52, 51, 50, 46], .2, .18); yuru(6.8, [33, 0, 36, 0, 32], .2); drop(8.7, .4, 1); riser(9.2, 1.1); polka(10.3, 13, 1.2, 1, 1, 2); drop(17.2, .5, 1.8); pad(17.3, [41, 48, 57, 60], 3.4, .044); cinla(17.4, [72, 76, 79, 84, 0, 88], .28, .15, 2.6); polka(20.8, 5, 1.1, 1, 1, 3); badum(23.4, .6);
    },
    koridor(I) {
      const { sinsi, drop, nabiz, pad, dus, badum, yuru, cinla, riser } = calgi(I); sinsi(.2, 8.9, 0, .28); drop(9.2, .8, 1.4); pad(9.4, [33, 45, 51], 4.4, .032); nabiz(10.4, 13.6, .55, .6, .8); dus(12.4, [45, 44, 43], .2, .16); drop(14.75, .7, 1.4); pad(15.2, [32, 44, 50], 3, .034); nabiz(16.4, 20.6, .7, .6, 1); cinla(17.6, [72, 0, 76, 0, 79], .4, .12, 2.4); badum(23.3, .8); sinsi(24.2, 29.2, 0, .28);
    },
    dag(I) {
      const { polka, drop, riser, pad, cinla, kick, badum, box, AKM } = calgi(I); polka(1.6, 9, .85, .7, .7); polka(6.1, 9, 1, 1, .9, 2); polka(10.6, 8, 1.15, 1, 1, 4); riser(15, 2.2); for (let i = 0, t = 16.3; t < 17.3; t += .1, i++) kick(t, .15 + i * .05); drop(17.35, .8, 2); AKM.slice(0, 3).forEach((n, i) => pad(17.5 + i * 1.8, n, 2.4, .046)); cinla(17.5, [72, 79, 76, 79, 69, 76, 72, 76], .45, .15, 2.6); box(22.4, 63, .1, 1.6);
    },
    cmo(I) {
      const { drop, pad, nabiz, badum, yuru, riser, polka, dus, vur, box, cinla, mars } = calgi(I); mars(0, 4, .7); drop(2.6, .9, 2.2); pad(2.8, [33, 45, 51], 4, .034); nabiz(3.4, 6.6, .75, .6); yuru(7, [33, 40, 36, 40], .16); cinla(9.8, [69, 0, 65], .5, .09, 2); badum(13.0, .6); drop(13.6, .8, 1.2); dus(15.4, [57, 56, 55], .18, .16); drop(17.8, .6, 1.4); pad(17.9, [32, 44, 50], 3.4, .034); riser(19.3, 1.8);
      polka(21, 10, 1.35, 1, 1, 0); drop(26.05, .8, 1.4); pad(26.6, [33, 45, 51], 3, .03); nabiz(27, 30.2, .5, .5, .9); riser(29, 1.3); drop(30.3, .5, 1.2); box(31.2, 69, .12, 2.6); box(32.2, 63, .12, 2.6); nabiz(31.6, 34.2, .62, .7, 1.1); pad(31, [25, 37, 43], 3.4, .046);
    },
    cig(I) {
      const { riser, drop, pad, dus, badum, kutu, nabiz, box, polka, cinla } = calgi(I); riser(0, 1.6); pad(0, [26, 38, 44], 1.8, .04); drop(1.6, .8, 2); drop(2.8, 1, 2.4); polka(3.1, 6, 1.1, .8, .8, -2); drop(7.9, .4, 1.2); pad(8.4, [33, 45, 52], 3, .026); cinla(8.8, [69, 0, 65, 0, 64], .4, .11, 2.6); box(11.2, 81, .11, .8); box(11.35, 84, .11, .8); box(11.5, 88, .11, 1); badum(14.7, .7); drop(15.4, .6, 1.4); pad(15.5, [32, 44, 50], 2.6, .03);
      kutu(18.4, 2, .12, 0, .6, .028, 1); dus(24.1, [57, 60, 64], .2, .14); badum(26.2, .7);
    },
    final(I) {
      const { kutu, pad, drop, cinla, badum, box, nabiz } = calgi(I); kutu(.3, 4, .13, 0, .66, .028, 1); drop(11, .3, 1); pad(11, [38, 45, 53, 57], 3, .03); cinla(11.4, [74, 0, 69, 0, 65], .5, .1, 2.6); pad(14.2, [40, 47, 56, 59], 2.6, .03); drop(16.7, .7, 1.2); pad(18.4, [45, 52, 60, 64], 3, .034); cinla(18.8, [69, 0, 76, 0, 72], .45, .13, 2.8); badum(21.4, .5);
      pad(23, [41, 48, 57, 60], 2.8, .04); drop(23.4, .4, 2); pad(25.6, [36, 48, 55, 60, 64], 4.8, .05); [72, 79, 76, 79, 69, 76, 72].forEach((n, i) => box(23.5 + i * .5, n, .17, 2.8)); box(27.2, 72, .18, 3.2); box(27.35, 76, .14, 3.2); box(27.5, 79, .14, 3);
    },
  };
  return {
    snd: KUR_ASSETS.snd, kazanc: .77, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, GUC)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
