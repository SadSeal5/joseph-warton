'use strict';
/* Fener: müzik yok denecek kadar az; asıl ses acil durum lambasının tıkırtısı, adımlar ve sessizlik. Karanlıkta yalnız efektler konuşur. Kalıplar: src/film25/ses.js */
const FN_SES = ({ calgi }) => ({
  snd: DV_ASSETS.snd, kazanc: .9, loops: [['amb', .3, 0, 66.6, 67.4], ['amb', .14, 67.4, 78, 79.6]],
  fx: (add, steps) => {
    for (let t = .3; t < 52; t += 3) add(t < 10 ? t : t + .1, 'flicker', t < 10 ? .22 : .13, .8);
    steps(1, 3.7, .5, .3); add(1.7, 'hisirti', .25); add(8, 'fenerS', .7); steps(8.1, 9.9, .45, .28);
    // oda (10): fener odada gezer
    add(10.7, 'click', .35); steps(12.1, 14.8, .55, .24); add(15.7, 'cup', .2, .7); add(17.3, 'ic', .25, .8); steps(23.1, 25.2, .52, .26); add(27.9, 'kumas', .6, .85); add(28.15, 'hisirti', .45, .8); add(32.6, 'sig', .28, .75);
    // duvar (37.4): ikinci gölge
    for (const t of [38.4, 41.4, 44.4, 47.4, 50.4]) add(t, 'flicker', .3, .7);
    add(41.5, 'atkiS', .3, .8); add(44.6, 'step2', .3, .7); add(45.4, 'hisirti', .2, .7); add(48.4, 'step1', .28, .7); add(49.6, 'step3', .3, .7); add(50.7, 'atkiS', .35, .85);
    add(51.2, 'fenerS', .75, .85); add(53, 'kumas', .4, .8);
    // tam karanlık (53.8-58.8)
    add(54.3, 'step2', .55, .8); add(54.7, 'step4', .6, .85); add(55, 'kumas', .7, 1.1); add(55.35, 'yumruk', .8, .9); add(55.8, 'hisirti', .6, 1.1); add(56.2, 'yumruk', .9, .8); add(56.75, 'fall', .8, .85); add(58.7, 'fenerS', .8); add(59, 'gasp2', .4, .85); add(65.9, 'cuffs', .75);
    // ışıklar (67.2)
    add(67.2, 'salter', .7, .9); add(67.3, 'flicker', .6); add(67.7, 'flicker', .4, 1.2); add(73.4, 'kumas', .5, .8); add(76, 'hisirti', .3, .8);
  },
  score: (I) => {
    const C = calgi(I);
    C.pad(.4, [26, 33], 9, .035); C.pad(10.6, [26, 33, 39], 7, .035); C.pluck(16.6, 38, .2, 2); C.pluck(18.7, 37, .18, 2); C.pad(20.8, [25, 32, 38], 6, .04); C.pluck(24.5, 34, .24, 2.4); C.pluck(29.8, 26, .34, 3); C.pad(29.8, [26, 33, 37], 7, .04);
    // gölge: tek alçak vuruş, sonra kalp gibi atan bas; Warton'da kalp atışı yoktur, bu seyircinindir
    C.nabiz(38.4, 51, 1.5, .22, .5); C.pluck(41.45, 25, .42, 3); C.pad(41.45, [25, 31, 37], 3.4, .06); C.riser(47.6, 3.4);
    C.pad(59, [26, 33, 38], 6.4, .04); C.pluck(62, 45, .14, 2);
    C.cinla(72.2, [62, 0, 65, 0, 69, 0, 67], .55, .1, 2.6); C.pad(72, [38, 45, 53], 6.6, .035); C.pluck(77.4, 38, .22, 2.4);
  },
});
