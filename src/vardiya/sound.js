'use strict';
/* 11454. Vardiya Raporu: efektler ve müzik. Motor: src/joseph/synth.js, çalgı kalıpları: src/film25/ses.js (Final bölümünün dili).
   Her blok kendi sahnesinin saatiyle yazılır. Kavgalar polka, reaktör ve AI dört vuruşluk aksiyon, Lavaland sinsi yürüyüş; kapanış müzik kutusu. */
const VARDIYA_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { kopru: 0, mutfak: 16.2, bar: 35.6, kutuphane: 58.2, reaktor: 77.6, medbay: 102.2, lavaland: 123.8, upload: 148.8, final: 177.2 };
  /* dövüş anları film.js'teki KITCHEN, BAR, LIB, LAVA, AIF listeleriyle aynı; her vuruş iki üç ses üst üste */
  const iska = (add, t, r = 1) => { add(t - .1, 'slashM', .5, r); add(t + .05, 'hisirti', .15, 1.5); };
  const blok = (add, t, v = 1) => { add(t - .12, 'miss', .3); add(t, 'parry', .7 * v); add(t, 'clang', .3 * v, 1.3); add(t + .04, 'sparks', .2 * v); };
  const kesik = (add, t, v = 1) => { add(t - .1, 'slashM', .3); add(t, 'slice', .7 * v); add(t + .03, 'blood', .35 * v); };
  const yum = (add, t, i = 0, v = 1) => { add(t - .1, 'miss', .3); add(t, 'punch' + (1 + i % 3), .6 * v, .95 + i * .05); add(t + .02, 'bonk', .2 * v, .8); };
  const EF = {
    kopru(add, steps) {
      add(.3, 'bip', .2); add(2.1, 'dugme1', .25); add(4.4, 'dugme2', .25); for (const t of [5.9, 6.7, 7.5, 8.3]) add(t, 'kalem', .9, .92 + (t % 1) * .2); add(9.2, 'radio', .25, 1.3); add(9.4, 'bip', .3); add(11.9, 'radio', .15, 1.6); add(11.0, 'dugme1', .2); add(13.5, 'page1', .5); add(15.3, 'defterK', .4);
    },
    mutfak(add, steps) {
      steps(.3, 2.1, .3, .25); add(2.2, 'pop', .4); add(2.3, 'splat', .12, 1.6); add(2.7, 'tableslam', .3); add(7.3, 'kinS', .6); add(7.4, 'slice', .25, 1.3); add(8.9, 'kinS', .6, .8); add(9.0, 'clang', .1, 1.8); steps(9.6, 13, .22, .12);
      iska(add, 10.2); blok(add, 11); kesik(add, 11.8); iska(add, 12.6, 1.15); add(12.9, 'gasp', .2); add(13.3, 'throw', .5); add(13.62, 'splat', .8); add(13.66, 'slosh', .2, 1.5); add(13.9, 'scream', .3, 1.1); add(15.2, 'miss', .3); add(15.3, 'tekme', .3); add(15.32, 'clang', .3, .7); add(15.6, 'cam', .3); blok(add, 16.4, 1.2);
      add(16.7, 'throw', .5, 1.2); for (const t of [16.95, 17.2, 17.5, 17.8, 18.05]) add(t, 'miss', .16, 1.4); add(18.35, 'woodhit', .8); add(18.36, 'clang', .2, 1.5); add(18.42, 'spray', .5); add(18.9, 'gasp2', .3);
    },
    bar(add, steps) {
      add(.1, 'spray', .35); add(1.2, 'tableslam', .35); for (const t of [2.2, 4.1, 6.3, 9.1]) add(t, 'dokS', .12, 1.2); steps(4.4, 5.4, .3, .22); add(5.6, 'drink', .7); add(6.7, 'drink', .5, 1.1);
      yum(add, 8.1, 0); yum(add, 8.9, 1); add(9.4, 'miss', .5, .9); yum(add, 10.2, 2, 1.2); add(10.3, 'cam', .3); add(11, 'cup', .4); add(11.1, 'cam', .25, 1.4); add(12.1, 'miss', .4, .8); add(12.2, 'glass', .7); add(12.21, 'bonk', .5, .8); add(12.3, 'splash', .4); add(12.6, 'cam', .25, 1.4); add(12.9, 'creak', .25); add(13.3, 'throw', .6, .8);
      add(13.75, 'tableslam', .7); add(13.77, 'smash', .5); add(13.95, 'fall', .6); add(14.2, 'cam', .3); add(14.5, 'woodhit', .3); add(14.8, 'clang', .15, .8); add(15.3, 'ext', .8); add(16.5, 'ext', .6, .9); add(17.1, 'gasp', .25, .9); add(17.9, 'sig', .2); add(19.2, 'pop', .3); steps(20.6, 22.4, .32, .16);
    },
    kutuphane(add, steps) {
      add(.8, 'page1', .5); steps(2.6, 5.2, .28, .26); add(4.95, 'gasp', .3); add(5, 'throw', .3, 1.4); add(5.4, 'defterK', .5); for (let i = 0; i < 5; i++) { add(5.5 + i * .58, 'hisirti', .35, 1 + (i % 2) * .2); add(5.75 + i * .58, 'page' + (1 + i % 2), .35, 1.2); } add(7.9, 'kumas', .3, 1.5);
      add(8.1, 'miss', .3); add(8.2, 'tekme', .3); add(8.22, 'punch2', .5); add(8.25, 'throw', .4); add(8.7, 'fall', .4); add(9.45, 'defterK', .4, 1.2); add(9.5, 'pop', .3); add(10.4, 'page1', .5); add(11.3, 'page2', .5); add(12, 'engalert', .4); add(12.1, 'radio', .25, 1.2); add(13.6, 'gasp2', .25); add(16.3, 'kapakS', .4); steps(17.6, 19.3, .2, .32);
    },
    reaktor(add, steps) {
      add(.1, 'engalert', .35); steps(0, 2.4, .25, .25); add(1.6, 'sm', .3); add(4.9, 'defterK', .3); add(5.2, 'bolt', .55); add(5.25, 'sparks', .4); add(5.6, 'clang', .15, .6); add(6.7, 'cup', .3); [7.9, 8.7, 9.5].forEach((t, i) => { add(t - .14, 'miss', .3); add(t, 'clang', .5, .85 + i * .07); add(t + .02, 'smash', .3); add(t + .06, 'sparks', .3); });
      add(10.4, 'engalert', .2, 1.2); add(10.9, 'bolt', .75); add(10.95, 'boom', .2, 1.5); add(11.2, 'sparks', .5); add(11.8, 'flicker', .4); add(12.4, 'denied', .35); add(13.2, 'sparks', .35, 1.2); add(13.9, 'bolt', .45, 1.1); add(15.75, 'miss', .4); add(15.9, 'clang', .8, .8); add(15.91, 'smash', .6); add(15.95, 'steam', .9); add(16.0, 'gazS', .6); add(16.4, 'ext', .5);
      add(17.6, 'ping', .35); add(18, 'bip', .35); add(18.3, 'sig', .3); add(21.2, 'denied', .3, .8); add(22.6, 'sparks', .4); add(23.2, 'flicker', .25);
    },
    medbay(add, steps) {
      add(.4, 'sig', .25); add(1, 'page1', .4); add(1.95, 'flicker', .3, .8); add(2.1, 'doorO', .55); for (const [t, r] of [[2.6, .7], [3.1, .75], [3.6, .7], [4.1, .8]]) add(t, 'step1', .45, r); add(2.9, 'hiss1', .5); add(4.7, 'doorC', .3); add(4.9, 'gasp', .15, 1.2); add(7.0, 'hiss2', .6); add(9.3, 'kalem', .8); add(10.7, 'hiss1', .3, 1.2); add(12.2, 'kalem', .9);
      [13.1, 13.5, 13.9].forEach((t, i) => { add(t, 'cup', .4, 1 + i * .08); add(t + .05, 'dokS', .25, 1.3); }); [14.7, 14.9, 15.15].forEach((t, i) => add(t, 'drink', .6, .75 + i * .08)); add(15.4, 'hiss1', .6, 1.1); add(15.9, 'hiss2', .35, 1.3); add(16.3, 'cam', .3, 1.2); add(17.6, 'drink', .6); add(18.4, 'kalem', .9); add(19.6, 'kalem', .9, 1.1); add(20.4, 'hiss1', .15, 1.4);
    },
    lavaland(add, steps) {
      add(.7, 'honk', .4); steps(0, 2.3, .32, .28); steps(5.6, 6.4, .3, .25); add(5, 'curse', .25); add(7.8, 'kinS', .6); add(7.95, 'slice', .2, 1.4); add(8.2, 'honk', .15, .7);
      iska(add, 8.7, .8); add(8.75, 'tas', .4); blok(add, 9.5); kesik(add, 10.3, .9); add(10.35, 'urk', .25); add(11.1, 'miss', .3); add(11.2, 'tekme', .3); add(11.25, 'honk', .3, .8); iska(add, 12.1); kesik(add, 13, 1.2); add(13.1, 'scream', .4, .9); add(13.35, 'fall', .7); add(13.5, 'clang', .3, .8);
      add(13.9, 'curse', .7); add(14.6, 'curse', .35, .7); add(16.55, 'boom', .7); add(16.6, 'sm', .3, .7); add(17.4, 'kinS', .7, .7); add(17.5, 'ping', .2); add(17.8, 'hisirti', .3); add(21.7, 'honk', .8); steps(22, 24.8, .28, .26); add(23.8, 'honk', .15, 1.2);
    },
    upload(add, steps) {
      add(.6, 'dugme1', .35); add(1.0, 'dugme2', .35); add(1.5, 'bip', .3); add(3, 'bip', .2, .8); add(4.9, 'sparks', .45); add(5.1, 'flicker', .35); add(6.4, 'sparks', .5, .9); add(7.5, 'denied', .5); add(7.55, 'flicker', .5); add(7.9, 'aimalf', .7); add(11.6, 'bolts', .8); add(11.95, 'bolts', .5, .85); add(12.7, 'gasp2', .25);
      for (const [t, r] of [[13.9, 1], [14.8, 1.08], [15.5, .95]]) { add(t, 'laser', .6, r); add(t + .05, 'sparks', .35); } add(14.85, 'sear', .6); add(14.95, 'scream', .4); add(15.8, 'gasp', .3); steps(13.5, 15.6, .2, .25); add(17.0, 'doorO', .3); steps(17.2, 18.2, .25, .28); add(17.3, 'honk', .7); add(19.5, 'sig', .2);
      add(21.45, 'slashM', .5); add(21.6, 'clang', .5); add(21.62, 'sparks', .5); add(21.65, 'curse', .2, 1.4); yum(add, 22.4, 1); add(22.45, 'honk', .3, .85); add(23.15, 'slashM', .5, .8); add(23.3, 'clang', .7, .8); add(23.35, 'boom', .75); add(23.4, 'smash', .5); for (const [t, r] of [[23.8, 1.4], [24.1, 1.7], [24.5, 1.5]]) add(t, 'clang', .14, r); steps(23.5, 24.4, .16, .3); add(24.6, 'bip', .2, .7); add(26.8, 'honk', .45);
    },
    final(add, steps) {
      for (const t of [.6, 1.4, 2.2]) add(t, 'kalem', .9, .95 + t * .05); add(3.2, 'doorO', .5); steps(3.4, 4.4, .2, .35); add(4.3, 'gasp', .4); add(7, 'gasp2', .25, 1.1); add(9.2, 'page1', .5); add(9.8, 'kalem', .8); add(12.3, 'engalert', .5); add(12.35, 'flicker', .4); add(12.6, 'bolts', .6); add(12.9, 'radio', .2, .8);
      add(15.85, 'kinS', .8); add(15.95, 'slashM', .5); add(16.05, 'kumas', .6); add(16.2, 'page2', .5, 1.3); add(16.3, 'ping', .3); for (const t of [16.7, 17.1, 17.5]) add(t, 'hisirti', .16, 1.4); add(19.3, 'siren', .1);
    },
  };
  const GUC = { page1: 2.4, page2: 2.4, denied: 1.9, hiss1: 1.2, hiss2: 2.6, hisirti: 2.6, sparks: 3.2, bonk: 1.6, kinS: 1.5, curse: 1.5, step2: 2.6, step5: 2.6, boom: .5, tekme: .7, sear: .6, parry: .7 };   // kayıt düzeylerini müzikle dengeler
  const DONGU = {
    kopru: [['amb', .4, 0, 15, 16.2]], mutfak: [['fan', .1, 0, 9.5, 10]], bar: [['spray', .12, .5, 14, 14.6], ['amb', .25, 0, 22, 22.6]], kutuphane: [['amb', .22, 0, 12, 12.4], ['siren', .06, 12.2, 18.8, 19.4]],
    reaktor: [['delam', .055, 0, 15.7, 16.6], ['siren', .09, 0, 15.6, 16.2], ['smC', .035, 16.4, 23.6, 24.6]], medbay: [['amb', .35, 0, 20.4, 21.6]], lavaland: [['magma', .9, 0, 24, 25]], upload: [['amb', .35, 0, 7.3, 7.5], ['siren', .05, 7.6, 23, 23.5]],
    final: [['amb', .35, 0, 12.1, 12.3], ['siren', .07, 12.3, 18.4, 18.8], ['amb', .45, 18.6, 24.6, 26.8]],
  };
  const MZ = {
    kopru(I) { const { kutu, pad, yuru, box, dus, cinla, badum, drop } = calgi(I); kutu(.3, 2, .14, 0, .62, .026, 1); pad(5.4, [33, 45, 52], 4, .026); yuru(5.6, [33, 40, 36, 40, 32, 39, 36], .2); drop(9.3, .35, 1); dus(9.7, [45, 44, 43], .2, .16); cinla(11.7, [69, 0, 65], .3, .1, 2); badum(15.4, .7); },
    mutfak(I) {
      const { yuru, sinsi, drop, nabiz, riser, vur, pad, badum, dus, polka, box } = calgi(I); sinsi(.2, 2.6, 0, .28); drop(2.6, .6, 1.2); pad(2.8, [33, 45, 51], 4.4, .028); yuru(4.4, [33, 0, 36, 0, 32, 0], .2); drop(7.35, .4, 1); nabiz(8.6, 10, .35, .7, 1); riser(8.8, 1.3);
      polka(10.1, 13, 1.3, 1, 1, 0); dus(16.65, [57, 60, 64, 69, 72], .3, .14); drop(18.35, .7, 1); badum(18.55, .7);
    },
    bar(I) {
      const { polka, caz, drop, dus, pad, badum, hat, riser, cinla } = calgi(I); polka(0, 10, .8, .5, .6); caz(5.2, 1, .5, 0); polka(8, 6, 1.35, 1, 1, 2); hat(11.0, .2, .4); riser(11.2, 1); drop(12.2, .8, 1.2); polka(12.5, 5, 1.3, 1, 1, 3); drop(13.8, .7, 1.2); dus(14.6, [52, 51, 50], .2, .16); pad(15.2, [33, 45, 52], 3.6, .026); caz(17.8, 1, .9); badum(21.9, .7);
    },
    kutuphane(I) {
      const { kutu, polka, drop, box, pad, nabiz, dus, vur, riser, cinla } = calgi(I); kutu(.2, 1, .13, 0, .6, .03, 1); polka(2.8, 5, .8, .6, .6); riser(5.2, 2.8); polka(5.4, 5, 1.2, 1, 1, 1); drop(8.2, .6, 1); [72, 76, 79, 84, 88].forEach((n, i) => box(8.4 + i * .2, n, .14, 1.4)); cinla(9.8, [69, 0, 76, 0, 72], .4, .13, 2.4); pad(9.6, [41, 48, 57, 60], 2.6, .034);
      drop(12, .8, 1.6); pad(12.2, [32, 44, 50], 4.4, .034); nabiz(13, 16.2, .55, .6, .9); dus(16.5, [48, 47, 46], .28, .2); vur(17.6, 19.4, .8, { pl: 1 });
    },
    reaktor(I) {
      const { vur, drop, nabiz, pad, riser, cinla, kutu, box, badum } = calgi(I); vur(0, 5, .85, { pl: 1 }); drop(5.2, .8, 1.2); vur(5.6, 10.6, 1, { pl: 1, ez: 1 }); riser(9.6, 1.2); drop(10.9, 1, 1.8); pad(11.2, [32, 44, 50], 4.4, .034); nabiz(11.6, 15.6, .42, .7, 1.1); riser(13.6, 2.2); drop(15.9, .9, 2);
      pad(16.6, [41, 48, 57, 60], 3.4, .038); cinla(17, [72, 76, 79, 76], .4, .14, 2.6); kutu(18.7, 1, .11, 0, .45, .024, 1); drop(20.7, .5, 1.4); pad(20.8, [25, 37, 43], 3.7, .042); nabiz(21.4, 24.2, .7, .5, .8); box(22.4, 69, .1, 2.4); box(23.2, 63, .1, 2.4);
    },
    medbay(I) {
      const { caz, drop, pad, nabiz, dus, polka, badum, cinla, box } = calgi(I); cinla(.3, [72, 76, 0, 72], .4, .1, 2); drop(2.05, .6, 1.6); pad(2.2, [25, 37, 44], 4.6, .044); nabiz(2.8, 7, .7, .5, .8); [70, 71, 70, 69].forEach((n, i) => box(7.1 + i * .3, n, .1, 1.4)); caz(9, 1, .85, .8); badum(11.6, .7); polka(13.2, 3, .7, 1, .4); polka(14.7, 5, 1.2, 1, 1, 3); dus(17.2, [57, 56, 55], .16, .14); caz(17.6, 1, .8, 1);
    },
    lavaland(I) {
      const { sinsi, pad, polka, drop, nabiz, riser, badum, box, cinla, bell, dus } = calgi(I); polka(.2, 5, .8, 1, .5); sinsi(2.8, 7.6, 0, .28); pad(4.6, [33, 45, 51], 3.6, .03); drop(7.85, .5, 1); polka(8.4, 10, 1.3, 1, 1, -2); drop(13, .9, 1.8); pad(13.6, [25, 37, 43, 50], 3.4, .052); nabiz(14, 16.3, .4, .8, 1.1); riser(14.2, 2.4); drop(16.6, 1, 2.2); [57, 63, 69].forEach((n) => bell(16.65, n, .1, 1.2));
      cinla(17.3, [72, 0, 76, 79], .25, .13, 1.6); badum(19, .6); cinla(19.4, [69, 0, 65, 0, 62], .36, .12, 2.6); pad(19.3, [38, 50, 57], 2.6, .034); polka(21.8, 6, 1, 1, .8, -2);
    },
    upload(I) {
      const { yuru, drop, nabiz, riser, pad, vur, polka, badum, dus, box, mars, cinla } = calgi(I); yuru(.2, [33, 0, 36, 0, 32], .18); box(3.2, 81, .09, .6); box(3.4, 81, .09, .6); pad(4.8, [32, 44, 50], 3, .036); riser(6, 1.6); drop(7.5, 1, 2); mars(8, 4, .9, -2); pad(10, [33, 45, 51], 2, .026); drop(11.6, .9, 1.4); nabiz(12, 13.8, .35, .8, 1); vur(13.85, 16.8, 1.1, { pl: 1, ez: 1 });
      polka(17.3, 4, 1, 1, .8, -2); badum(20.6, .8); riser(20.6, 1); vur(21.5, 23.2, 1.2, { pl: 1, k: 2 }); drop(23.35, 1, 2.2); pad(24.4, [25, 37, 44], 3.2, .044); nabiz(24.6, 26.6, .5, .6); box(27.2, 81, .1, .8); box(27.4, 80, .1, 1.2);
    },
    final(I) {
      const { kutu, polka, drop, nabiz, pad, mars, riser, badum, cinla, box } = calgi(I); kutu(.2, 1, .13, 0, .6, .028, 1); polka(3.5, 10, .9, .5, .7); pad(8.9, [33, 45, 52], 2.8, .026); badum(10.7, .6); drop(12.3, 1, 1.8); mars(12.6, 6, 1, -2); riser(14.4, 1.5); drop(15.95, .7, 1.4); pad(16.2, [41, 48, 57, 60], 2.6, .04); cinla(16.5, [69, 72, 76, 79], .4, .14, 2.4);
      drop(18.6, .7, 2.4); pad(18.8, [33, 45, 52, 57], 7.4, .05); [69, 76, 72, 76, 65, 72, 69, 72].forEach((n, i) => box(19.6 + i * .5, n, .17, 2.6)); box(23.7, 69, .18, 3); box(23.85, 72, .14, 3); box(24, 76, .14, 2.8);
    },
  };
  return {
    snd: VARDIYA_ASSETS.snd, kazanc: .65, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, GUC)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
