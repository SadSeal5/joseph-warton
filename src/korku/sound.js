'use strict';
/* Korku: müzik yok; televizyonun uğultusu ve askının gıcırtısı. Gözü görününce kalp başlar, ışık kesilince her şey susar. Kalıplar: src/film25/ses.js */
const KR_SES = ({ calgi }) => ({
  snd: KR_ASSETS.snd, kazanc: .9, loops: [['amb', .34, 4.4, 20.8, 20.95], ['amb', .1, 0, 4.2, 4.5]],
  fx: (add) => {
    add(1, 'flicker', .3, .7); add(1.05, 'click', .3, .6); add(3.1, 'ic', .25, .6);
    add(4.4, 'salter', .5, .7); add(4.5, 'flicker', .35, .8); add(5.6, 'gicir', .1, .7); add(7.4, 'hisirti', .25, .6);
    add(8.8, 'flicker', .3, .7); add(14.6, 'ic', .4, .7);
    let t = 14.9, a = 1.05; while (t < 20.7) { add(t, 'kalpS', .55 + (t - 14.9) * .06, .9); t += a; a = Math.max(.42, a - .07); }
    add(16.9, 'gasp2', .22, .7); add(20.9, 'salter', .8, .6);
    add(21.7, 'flicker', .75, .6); add(22.3, 'flicker', .5, .8); add(22.4, 'click', .5, .5); add(23.3, 'gicir', .14, .55);
  },
  score: (I) => {
    const C = calgi(I); C.pad(.4, [23, 24], 4, .035); C.pad(8.8, [26, 27, 38], 7, .035); C.riser(16.6, 4.2); C.pluck(21.7, 26, .5, 1.2); C.pad(21.7, [25, 26, 31, 32, 49, 50], .7, .11);
  },
});
