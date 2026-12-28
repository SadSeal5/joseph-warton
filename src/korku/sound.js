'use strict';
/* Korku: müzik yok; televizyonun uğultusu ve askının gıcırtısı. Kalp yavaş başlar, gözü görününce hızlanır; ışık kesilince her şey susar. Kalıplar: src/film25/ses.js */
const KR_SES = ({ calgi }) => ({
  snd: KR_ASSETS.snd, kazanc: .9, loops: [['amb', .34, 4.4, 20.8, 20.95], ['amb', .1, 0, 4.2, 4.5]],
  fx: (add) => {
    add(1, 'flicker', .3, .7); add(1.05, 'click', .3, .6);
    add(4.4, 'salter', .5, .7); add(4.5, 'flicker', .35, .8); add(5.6, 'gicir', .1, .7); add(7.4, 'hisirti', .25, .6);
    add(8.8, 'flicker', .3, .7); add(14.6, 'gasp2', .2, .95);
    for (let t = 9.4, a = 1.4; t < 20.5; t += a, a = t < 14.6 ? 1.3 : Math.max(.5, a - .11)) add(t, 'kalpS', .7 + (t - 9.4) * .075, .95);   // göz görününce hızlanır
    add(20.9, 'salter', .8, .6);
    add(21.7, 'flicker', .75, .6); add(22.3, 'flicker', .5, .8); add(22.4, 'click', .5, .5); add(22.95, 'kalpS', 1.1, .85);
  },
  score: (I) => {
    const C = calgi(I); C.pad(.4, [23, 24], 4, .035); C.pad(8.8, [26, 27, 38], 7, .035); C.riser(16.6, 4.2); C.pluck(21.7, 26, .5, 1.2); C.pad(21.7, [25, 26, 31, 32, 49, 50], .7, .11);
  },
});
