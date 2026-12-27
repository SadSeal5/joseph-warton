'use strict';
/* Perde: her gösterimin müziği aynı üç notadır, lamba gibi yer değiştirir (tehdit, şefkat, gerçek). Gerçekte müzik susar, basma ritmi kalp atışıyla duyulur; eller çekilince o da susar. Kalıplar: src/film25/ses.js */
const PR_SES = ({ calgi }) => ({
  snd: DV_ASSETS.snd, kazanc: .9, loops: [['amb', .28, 0, 81.4, 82.4]],
  fx: (add, steps) => {
    const R = 60 / 105;
    add(1.6, 'salter', .7, .9); add(1.75, 'flicker', .5); add(2, 'flicker', .35, 1.2); add(4, 'hisirti', .25); add(4.6, 'hisirti', .18, 1.1);
    for (let t = 9.4; t < 15.8; t += R / .6) add(t, 'kumas', .22, .7); add(16, 'gasp2', .25, 1.1); add(18.3, 'step4', .3, .7); add(19, 'hisirti', .35, .8);
    add(23.2, 'cuffs', .5, .9); add(27.2, 'salter', .45, .8); add(27.6, 'teker', .4, .75); add(29.2, 'teker', .35, .72); add(31, 'click', .5, .8); add(32, 'step2', .3, .8);
    add(38.1, 'fenerS', .7); add(39.6, 'camK', .3, .8); steps(41.4, 42.4, .5, .22); add(43.2, 'teker', .5, .7); add(44.6, 'teker', .45, .68); add(45.9, 'click', .5, .7); add(46.4, 'salter', .7, .95); add(46.5, 'flicker', .5);
    // gerçek (50): her basışta kalp
    for (let t = 50.1; t < 57.4; t += R / .86) { add(t, 'kalpS', .75, .95); add(t + .1, 'kumas', .16, .7); }
    add(54.6, 'gasp', .3, .7); steps(55.8, 57.4, .3, .4); add(57.7, 'hisirti', .7, .9); add(58, 'kumas', .7, .9); add(58.2, 'kalpS', .5, .8); add(59.1, 'kalpS', .3, .7); for (const [t, g] of [[54.3, .14], [55.4, .18], [56.4, .2], [59.1, .24], [59.6, .2], [60.1, .14], [60.6, .08]]) add(t, 'hisirti', g, 1.5);      // titreyen sedye
    add(69.4, 'ic', .2, .9); add(75, 'bip', .35, .7); add(81.4, 'salter', .75, .85);
  },
  score: (I) => {
    const C = calgi(I);
    C.pad(2, [33, 40, 45], 6.6, .035); C.pluck(4.4, 45, .14, 2);
    // lamba solda: tehdit
    C.pad(9.1, [32, 38, 44], 7, .05); for (const [t, m] of [[9.4, 44], [11.2, 47], [13, 50], [15, 43]]) C.pluck(t, m, .24, 1.6); C.nabiz(16.2, 22.6, .9, .25, .4); C.pad(16.2, [31, 38, 43], 6.4, .045);
    // lamba sağa kayar: aynı notalar majörde, müzik kutusunda
    C.pad(23.2, [33, 40, 45], 4, .035); C.riser(28, 2.6); C.pad(31, [36, 43, 48, 52], 6.6, .045); C.cinla(31.2, [68, 0, 71, 0, 74, 0, 67], .6, .11, 2.6);
    C.pad(38.2, [28, 35], 7.6, .03); C.pluck(46.5, 40, .24, 3); C.pad(46.5, [28, 35, 40, 47], 3.4, .04);
    // elden sonra: yalnız üç nota
    C.cinla(62, [68, 0, 71, 0, 0, 74], .8, .1, 3.4); C.pad(68.2, [33, 40, 45, 48], 5, .03); C.pluck(75, 33, .26, 3); C.cinla(77.2, [68, 0, 71, 0, 67], .8, .09, 3.4); C.pad(77, [29, 36, 45], 4.4, .035);
  },
});
