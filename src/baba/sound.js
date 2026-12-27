'use strict';
/* Baba: bu film için yazılmış ağır bir vals (re minör): titreyen mandolin, uzak yaylılar. Fermuarla birlikte müzik susar; son replikten sonra tek akor. Kalıplar: src/film25/ses.js */
const BB_SES = ({ calgi }) => ({
  snd: BB_ASSETS.snd, kazanc: .9, loops: [['amb', .28, 0, 36.5, 38.2]],
  fx: (add, steps) => {
    add(.7, 'flicker', .5); add(.95, 'flicker', .35, 1.15); add(1.3, 'click', .3); add(1.5, 'sig', .25, .8);
    add(1.85, 'asansor', .55, .9); add(2.3, 'doorO', .55, .85); add(3.7, 'teker', .4, .8); add(5.6, 'teker', .35, .78); add(8.05, 'buckle', .4, .8);
    steps(4.3, 8.9, .56, .3); steps(8.8, 9.5, .3, .16); add(12.3, 'doorO', .3, .8);
    add(17.1, 'sig', .22, .75); add(23.3, 'hisirti', .4, .85); add(23.7, 'unzip', .85, .8); add(25.3, 'hisirti', .3, .7);
    add(29.55, 'bip', .3, .7); add(29.9, 'sparks', .45, .9); add(31.9, 'bip', .16, .62); add(32, 'sig', .3, .7); add(35.35, 'dsarj', .22, .6); add(37.1, 'flicker', .3, .8); add(37.75, 'lever', .5, .7);
  },
  score: (I) => {
    const C = calgi(I), titre = (t, m, L, v) => { for (let q = 0; q < L - .02; q += .105) C.pluck(t + q, m, v * (.7 + .3 * Math.sin(q / L * Math.PI)), .2); };
    const V = .72, AK = [[38, 45, 53, 57], [43, 50, 58, 62], [45, 52, 55, 61], [38, 45, 53, 57]];
    const vals = (a, n, v, o = 0) => { for (let b = 0; b < n; b++) { const t = a + b * V * 3, c = AK[(b + o) % 4]; C.pluck(t, c[0], .24 * v, 1.2); for (const i of [1, 2]) { C.pluck(t + V * i, c[2], .09 * v, .4); C.pluck(t + V * i, c[3], .08 * v, .4); } C.pad(t, c, V * 3 + .5, .026 * v); } };
    C.pad(.6, [26, 33, 38], 3.2, .045); vals(3.1, 9, 1);
    // ezgi: [ölçü başından vuruş, nota, süre]
    [[0, 65, 1.4], [2, 64, .9], [3, 62, 2], [5, 65, .9], [6, 67, 1.4], [8, 65, .9], [9, 64, 2.6], [12, 62, 1.4], [14, 61, .9], [15, 62, 2.4]].forEach(([b, m, L]) => titre(3.1 + b * V, m, L * V, .12));
    [[18, 69, 1.4], [20, 67, .9], [21, 65, 2], [24, 64, 2.4]].forEach(([b, m, L]) => titre(3.1 + b * V, m, L * V, .09));
    C.pad(22.4, [26, 33], 2.8, .04); C.nabiz(25.9, 29, 1.05, .28, .4);
    // cesetten sonra: tek tek, boşlukta
    C.pluck(28.25, 26, .34, 2.6); C.pad(31.6, [38, 45, 50], 3, .03); C.pluck(33.5, 62, .16, 1.6);
    C.pad(35.2, [26, 38, 45, 53], 3, .055); titre(35.4, 65, 1, .1); titre(36.45, 62, 1.5, .1); C.pluck(35.2, 26, .36, 3);
  },
});
