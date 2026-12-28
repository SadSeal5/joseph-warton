'use strict';
/* Kimse Kıpırdamasın: la minör, bu film için yazılmış düello müziği: titreyen gitar, uzak çan, dörtnala bas. Halkadaki her "Önce o." bir çalgı ekler; geri sayımda hepsi hızlanır ve sıfırda bıçak gibi kesilir.
   Pencerenin ardındaki mekik kalkıp uzaklaşınca (kalkis) yalnız boş köprünün uğultusu kalır; silahlar o sessizliğe patlar. Zamanlar: src/standoff/film.js (T, at, dus). Kalıplar: src/film25/ses.js */
const ST_SES = ({ calgi }) => ({
  snd: ST_ASSETS.snd, kazanc: .9,
  loops: [['ruzgar', .12, 0, 45.8, 46.4], ['ruzgar', .3, 46.2, 48.4, 48.7], ['ruzgar', .3, 51.2, 71, 72.8], ['amb', .26, 0, 71, 72.8]],
  fx: (add, steps) => {
    add(3.3, 'attn', .2); add(7.35, 'modd', .55); add(7.42, 'buckle', .3); add(10.1, 'cevir', .7); add(10.75, 'horoz', .55); add(12.9, 'kin', .6); add(15.7, 'buyu', .5, .85);
    add(18.6, 'modd', .45, .9); add(18.7, 'hisirti', .25); add(22, 'horoz', .65); add(22.05, 'hisirti', .25); add(25, 'kin', .5, 1.05); add(28, 'buyu', .4, .8); add(28.05, 'hisirti', .25);
    add(31.3, 'sig', .22, .8); add(33.6, 'attn', .22);
    for (let i = 0; i < 10; i++) add(36.2 + i, 'tik', .5 + i * .045, i < 7 ? 1 : 1.12);
    add(41.35, 'modd', .3, .85); add(42.15, 'horoz', .6); add(42.85, 'kin', .35, .9); add(43.4, 'buyu', .3, .8); add(43.95, 'bip', .16);
    add(42.2, 'kalkis', .6, 1.15); add(46.35, 'attn', .2, .9); add(48.35, 'hisirti', .4);
    // Ateş: dört kesme, dört ses
    add(48.88, 'lazer', .75, .85); add(49.06, 'sparks', .35, .8); add(49.48, 'rev', .95, .9); add(49.66, 'clang', .22, .8);
    add(50.08, 'isin', .55); add(50.22, 'kes', .8, .9); add(50.26, 'hisirti', .35); add(50.68, 'buyuA', .5, .9); add(50.86, 'dsarj', .3); add(50.86, 'splat', .3, .8);
    for (const [t, r] of [[53.6, .9], [54.5, .85], [55.3, .95]]) { add(t, 'fall', .6, r); add(t - .22, 'hisirti', .3, .8); } add(54.55, 'clang', .22, 1.1); add(55.38, 'clang', .28, .9);
    add(56.5, 'sig', .25, .75); steps(57.6, 59.8, .55, .34); add(60.22, 'hisirti', .4); add(62, 'sig', .2, .7);
    add(65.58, 'click', .7, .8); add(65.6, 'clang', .12, 1.1); add(65.88, 'click', .4, .9); add(66.02, 'click', .22, 1); add(66.25, 'fall', .7, .8);
  },
  score: (I) => {
    const { kick, clap, hat, sub, bell, pad, pluck, box, riser, drop, badum } = calgi(I);
    const titre = (t, m, L, v) => { for (let q = 0; q < L - .02; q += .1) pluck(t + q, m, v * (.6 + .4 * Math.sin(q / L * Math.PI)), .18); };
    const dort = (a, b, v, k = 45, d = .8) => { for (let t = a, i = 0; t < b - .01; t += d, i++) { const m = k + [0, 0, -2, -4][(i >> 1) % 4]; pluck(t, m, .24 * v, .4); pluck(t + d * .5, m + 12, .1 * v, .2); pluck(t + d * .75, m + 12, .12 * v, .2); } };
    // Açılış: boş ambar, tek çan
    pad(.2, [33, 40, 45], 6.6, .03); bell(.5, 57, .22); [[1.3, 69, .3], [1.6, 72, .3], [1.9, 76, 1.5], [3.9, 74, .3], [4.2, 72, .3], [4.5, 71, 1.7]].forEach(([t, m, L]) => titre(t, m - 12, L, .13)); riser(5.6, 1.4);
    // Tanıtım: her ad bir vuruş
    [[45, 57], [48, 60], [51, 63], [52, 64]].forEach(([k, m], i) => { const t = 7 + i * 2.8; drop(t, .5, 1.2); kick(t, .9); pluck(t, k - 12, .34, 2.2); pad(t, [k, k + 7, k + 12], 2.7, .03); badum(t + .5, .55); titre(t + .95, m + 12, 1.5, .11); });
    // Halka: her sahne bir çalgı ekler
    const h = [18.2, 21.6, 24.6, 27.6, 30.8];
    dort(18.2, 30.6, .8); for (let t = h[1]; t < 30.5; t += .4) hat(t, .09, .04); for (let i = 0, t = h[2]; t < 30.5; t += .4, i++) box(t, [69, 72, 76, 72, 71, 74, 77, 74][i % 8], .08, .8);
    for (let t = h[3]; t < 30.5; t += .8) { kick(t, .55); clap(t + .4, .22); } h.slice(0, 4).forEach((t, i) => { pad(t, [[45, 52, 57], [43, 50, 55], [41, 48, 53], [40, 47, 56]][i], 3.3, .028); bell(t, [57, 55, 53, 52][i], .18); });
    pluck(30.8, 33, .34, 2.6); titre(32.3, 57, .9, .09); pad(33.4, [33, 40, 45, 52], 3, .035); riser(33.8, 2.4);
    // Geri sayım
    dort(36.2, 41.2, 1, 45, .5); dort(41.2, 46.1, 1.15, 45, .25 * 2);
    for (let t = 36.2, i = 0; t < 46.1; t += .25, i++) { const u = (t - 36.2) / 10; if (i % 2 === 0) kick(t, .35 + .45 * u); if (i % 4 === 2 || u > .5 && i % 2) clap(t, .12 + .26 * u); hat(t, .06 + .1 * u, .035); if (u > .7) hat(t + .125, .1 * u, .03); if (i % 4 === 0) sub(t, 33 + [0, 0, -4, -5][(i >> 3) % 4], .4, .45 * (.6 + .5 * u)); }
    [[45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 55, 62], [40, 47, 56, 59]].forEach((c, i) => pad(36.2 + i * 2.5, c, 2.7, .032 + i * .007));
    [[36.7, 69], [37.2, 72], [37.7, 76], [39.2, 74], [39.45, 72], [39.7, 69], [41.2, 71], [41.7, 74], [42.2, 79], [43.2, 77], [43.7, 76], [44.2, 80], [44.7, 83], [45.2, 84], [45.45, 83], [45.7, 80], [45.95, 76]].forEach(([t, m]) => { bell(t, m - 12, .2); titre(t, m - 12, .24, .1); }); riser(42.6, 3.6);
    // Ateşten sonra: yankı, sonra ezgi tek tek geri gelir
    drop(48.9, 1, 2.4); drop(49.5, .9, 1.6); drop(50.2, .7, 1.4); drop(50.7, .9, 2.4);
    pad(56.9, [33, 40], 4, .026); pluck(57, 33, .3, 2.4); pluck(58.9, 40, .2, 2); pluck(60.6, 45, .24, 2.4); pluck(62.9, 51, .26, 2.6);
    pluck(66.3, 33, .36, 3); pad(66.6, [33, 40, 45, 52, 57], 5.6, .04); [[67, 69, .3], [67.3, 72, .3], [67.6, 76, 1.3], [69.1, 74, .3], [69.4, 71, .3], [69.7, 69, 2]].forEach(([t, m, L]) => titre(t, m - 12, L, .12)); bell(67.6, 64, .16); bell(69.7, 57, .2);
  },
});
