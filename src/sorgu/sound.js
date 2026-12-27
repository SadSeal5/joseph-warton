'use strict';
/* Sorgu denemesi: tek uzun nota, lambanın cızırtısı, kalem ve ayakkabı. Müzik espride susar. Kalıplar: src/film25/ses.js */
const SR_SES = ({ calgi }) => ({
  snd: SR_ASSETS.snd, kazanc: .9, loops: [['amb', .3, 0, 15.2, 16.6]],
  fx: (add) => { add(.85, 'lever', .7); add(.95, 'flicker', .5); add(1.3, 'flicker', .3, 1.2); add(2.6, 'creak', .25, .7); add(3.5, 'step2', .5, .8); add(3.9, 'kagitK', .4); add(6.2, 'kalemK', .5); add(6.6, 'gasp2', .5, .9); add(8.9, 'gic1', .75, .9); add(9.02, 'creak', .15); add(10.55, 'kalemK', .6, .8); add(10.9, 'sig', .5, .8); add(13, 'gic2', .4, .85); add(14.6, 'balarm', .3, .9); add(16.2, 'click', .4, .7); },
  score: (I) => { const C = calgi(I); C.pad(.9, [26, 33, 38], 6, .05); C.nabiz(3.6, 8.7, 1.05, .35, .7); C.pluck(3.4, 38, .3, 1.6); C.pluck(5.5, 37, .26, 1.6); C.pluck(7, 34, .3, 1.8); C.pad(6.9, [34, 41, 46, 49], 1.9, .035); C.pad(10.6, [26, 33, 39], 3.6, .05); C.nabiz(11.4, 14.4, .75, .4, .9); C.riser(12.6, 2); C.drop(14.6, .9, 2.2); C.pad(14.8, [26, 32, 38], 2, .05); },
});
