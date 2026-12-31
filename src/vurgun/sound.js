'use strict';
/* Vurgun: la minör soygun cazı. Parmak ucunda yürüyen bas ve fırça zil; planda her isim bir çalgı ekler, işte hepsi birden çalar. Tel kesilince ve vitrinde müzik susar, yalnız kalp kalır.
   Başmühendis içeri girdiği an caz biter, bir daha da toparlanamaz: konuşma sessizliktedir. Başlangıçlar: src/vurgun/film.js (S_). Kalıplar: src/film25/ses.js */
const VU_SES = ({ calgi, kayFx, kayNota }) => {
  const O = { masa: 0, plan: 20.4, poz: 35, zemin: 46.4, kapi: 51.8, mabet: 65, sef: 77.2, tamir: 101.4, son: 107.6 };
  return {
    snd: VU_ASSETS.snd, kazanc: 0.92, loops: [['amb', .3, 0, 114.8, 116]],
    fx: (add0, steps0) => {
      const S = (ad, f) => f(...kayFx(O[ad], add0, steps0));
      S('masa', (add) => { add(.9, 'click', .8, .8); add(1.05, 'dsarj', .12, 1.1); add(2.2, 'page1', .3); add(14.1, 'hisirti', .3); add(14.35, 'page1', .5, 1.05); });
      S('plan', (add) => { add(.35, 'bip', .3); for (const t of [1.3, 2.15, 2.65, 3.35]) add(t, 'doorO', .28, 1.1); add(8.9, 'doorO', .4); add(10.7, 'doorO', .3, 1.2); for (const [i, t] of [3.4, 5.9, 8.4, 10.9].entries()) add(t, 'bip', .35, .9 + i * .08); add(13.8, 'page1', .4); });
      S('poz', (add, steps) => { steps(.1, 2.3, .34, .32); add(2.55, 'cup', .2, .8); for (const t of [7.5, 9.7, 10.25, 10.8]) add(t, t === 9.7 ? 'pola2' : 'pola1', .7); add(8.05, 'hisirti', .3); add(10.2, 'hisirti', .25); });
      S('zemin', (add) => { for (const t of [.1, .75, 1.35, 1.95, 2.5]) add(t, 'slosh', .32, 1 - t * .03); for (let i = 0; i < 6; i++) add(.27 + i * .8, 'pola1', .25); add(3.12, 'clang', .3, 1.25); });
      S('kapi', (add, steps) => { add(.2, 'doorO', .5); steps(.6, 2.6, .3, .26); add(2.6, 'doorC', .4); add(1.6, 'pola1', .14); add(4, 'pola1', .14); add(6.5, 'click', .25); add(9.18, 'kes', .9); add(9.24, 'sparks', .5); add(9.35, 'dsarj', .22); add(10.55, 'beep', .35, 1.1); add(10.7, 'doorO', .35, 1.25); add(11.8, 'pola1', .14); });
      S('mabet', (add, steps) => { steps(.3, 3.1, .5, .26); add(5.0, 'sig', .22, .85); add(6.95, 'hisirti', .4); add(7.02, 'pop', .3, .8); add(9.75, 'bip', .4, 1.1); add(9.9, 'doorO', .8); steps(10.5, 11.8, .42, .36); });
      S('sef', (add, steps) => { add(2.0, 'cup', .4); add(9.3, 'bip', .3, .85); add(13.9, 'creak', .3, 1.2); add(15.33, 'clang', .85, .85); add(15.38, 'fall', .5, .9); add(16.0, 'slip', .5, .85); add(17.0, 'hisirti', .2, .8); add(18.4, 'cup', .4); steps(20.4, 21.1, .4, .3); add(21.45, 'hisirti', .35); steps(23, 24.1, .42, .32); });
      S('tamir', (add) => { for (const t of [.1, .8, 1.5, 2.15]) add(t, 'ratchet', .5); add(1.9, 'slip', .25, .8); add(5, 'sig', .3, .85); });
      S('son', (add) => { add(.5, 'click', .8, .8); add(2.9, 'hisirti', .3); add(3.1, 'page1', .5); add(5.55, 'cup', .15, .8); add(7.4, 'click', .8, .75); });
    },
    score: (I) => {
      const N = (ad) => calgi(kayNota(O[ad], I)), H = [33, 33, 36, 38, 39, 38, 36, 32];
      // Parmak ucu bas: k katman (1 bas, 2 + zil, 3 + alkış ve vurmalı, 4 + ezgi)
      const EZ = [[69, 0, 72, 0, 75, 74, 72, 0], [69, 0, 67, 0, 63, 0, 64, 0], [69, 0, 72, 0, 76, 75, 74, 72], [71, 0, 68, 0, 64, 0, 0, 0]];
      const yur = (Q, a, b, k, v = 1, d = .4) => { for (let t = a, i = 0; t < b - .01; t += d, i++) { Q.pluck(t, H[i % 8], .27 * v, .36); if (k > 1) { Q.hat(t + d * .5, .08 * v, .05); if (i % 2) Q.hat(t, .13 * v, .07); } if (k > 2) { if (i % 4 === 0) Q.kick(t, .55 * v); if (i % 4 === 2) Q.clap(t, .24 * v); } if (k > 3) { const m = EZ[(i >> 3) % 4][i % 8]; if (m) Q.box(t, m, .12 * v, .7); } if (i % 8 === 0) Q.pad(t, [[45, 52, 57, 60], [41, 48, 57, 60]][(i >> 3) % 2], d * 8, .018 * v); } };
      { const Q = N('masa'); Q.pad(.9, [33, 40, 45], 2.4, .035); Q.bell(1, 57, .16); yur(Q, 3, 12.2, 1, .75); yur(Q, 12.6, 14.1, 2, .7); Q.riser(12.7, 1.5); Q.drop(14.75, .8, 2); Q.pad(14.8, [33, 40, 45, 51], 2.2, .045); Q.bell(14.8, 63, .2); Q.cinla(17, [57, 60, 63], .4, .1); Q.pad(18.8, [33, 40, 47], 1.6, .03); Q.riser(18.6, 1.8); }
      { const Q = N('plan'); Q.drop(.05, .6, 1.4); Q.riser(1.0, 2.4); Q.drop(3.4, .4, 1); yur(Q, 0, 3.2, 1, .9); yur(Q, 3.2, 5.6, 2, .9); yur(Q, 5.6, 8.0, 2, 1); yur(Q, 8.0, 10.8, 3, 1); yur(Q, 10.8, 13.6, 4, 1); Q.badum(13.7, .8); }
      { const Q = N('poz'); yur(Q, 0, 4.8, 4, .85); yur(Q, 4.8, 7.4, 1, .6); yur(Q, 8, 11.2, 4, .85); }
      { const Q = N('zemin'); yur(Q, 0, 3.1, 4, .9); Q.pluck(3.2, 33, .32, 2); Q.bell(3.3, 57, .14); }
      { const Q = N('kapi'); yur(Q, 0, 2.8, 3, .8); Q.nabiz(3.2, 9.0, .82, .3, .6); Q.pad(3, [33, 40, 46], 6, .022); Q.pluck(6.6, 45, .2, 1.4); Q.pluck(6.9, 44, .2, 1.4); Q.riser(7.6, 1.5); Q.pad(10.75, [45, 52, 57, 61], 2.4, .035); Q.cinla(10.8, [69, 73, 76, 81], .13, .13, 1.4); }
      { const Q = N('mabet'); Q.pad(0, [45, 52, 57, 60], 3.6, .034); Q.pad(3.4, [41, 48, 57, 60], 3.4, .03); [[.3, 69], [1.1, 72], [1.9, 76], [2.7, 81]].forEach(([t, m]) => Q.bell(t, m, .12)); Q.nabiz(3.6, 6.9, .74, .35, .75); Q.bell(8.45, 81, .1); yur(Q, 8.6, 9.7, 2, .6); Q.drop(9.95, .7, 1.8); Q.pad(10, [32, 39, 44, 45], 2.2, .035); }
      { const Q = N('sef'); Q.pluck(.7, 33, .3, 2); Q.pluck(4.0, 32, .22, 2); Q.pluck(7.6, 31, .24, 2); Q.nabiz(9.3, 12, .95, .24, .34); Q.pluck(12.3, 33, .22, 2.4); Q.pad(16, [57, 60, 64], 3.8, .02); Q.cinla(15.9, [76, 75, 74, 73, 72, 71, 70, 69], .42, .08, .9); Q.pluck(16.9, 33, .26, 2); Q.dus(21.6, [57, 56, 55], .3, .16); }
      { const Q = N('tamir'); yur(Q, 0, 2.6, 3, .7); Q.pluck(3.15, 32, .3, 2.2); Q.badum(4.75, .6); Q.riser(4.6, 2.1); }
      { const Q = N('son'); Q.pad(.5, [33, 40, 45], 2.4, .035); Q.bell(.6, 57, .14); yur(Q, .8, 3.2, 1, .8); Q.drop(3.35, .8, 1.8); Q.pad(3.4, [33, 40, 45, 51], 1.8, .045); Q.bell(3.4, 63, .2); yur(Q, 5.0, 7.4, 2, .8); Q.badum(7.45, .9); Q.pluck(7.8, 33, .3, 1); }
    },
  };
};
