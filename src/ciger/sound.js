'use strict';
/* Kaçak Ciğer: müzik internetten (src/ciger/sesler.json → tools/internet_ses.py → CG_NET), ameliyat aletleri, çekmece, çakmak ve korna oyundan (CG_ASSETS.snd).
   Kural: kara film müziği hiç şaka yapmaz. Saksofon, son cümlenin ortasında korna çalınca keskin biçimde kesilir; dedektif yürüdükçe geri gelir ve her adımda yine korna öter.
   Kalp, göründüğü andan dedektif yere düşene kadar geri dönüp durur. Sahne süreleri (CG_S) filmle ortaktır; zamanlar sahne içi saniyedir. */
const CG_S = [['morg', 18], ['tanik', 21.4], ['baskin', 22.6], ['yuz', 33.4], ['cokus', 18], ['amel', 21.4], ['son', 31.2], ['pal', 7.6]];
const CG_SES = ({ calgi }) => {
  const T = {}; { let a = 0; for (const [id, d] of CG_S) { T[id] = a; a += d; } }
  const M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - 0.03, T[sc] + a + sure];      // müzik: bir kez çalar
  const KORNA = 23.1, ADIM = [26.95, 27.75, 28.55, 29.35, 30.15];
  return {
    snd: { ...CG_ASSETS.snd, ...CG_NET }, kazanc: .9,
    loops: [
      ['amb', .22, 0, T.son - .2, T.son + .3], ['amb', .14, T.son + .5, T.pal + 4.4, T.pal + 4.5],
      M('mMorg', .72, 'morg', .1, 17.88), M('mTanik', .7, 'tanik', .2, 16.98), M('mYuz', 1.25, 'yuz', 15, 15.18), M('mAmel', .62, 'amel', .1, 15.3), M('mSon', .75, 'son', 10.55, KORNA - 10.55), M('mGit', .75, 'son', 26.5, 6.2),
      ['duz', .07, T.amel + 9.1, T.amel + 18.1, T.amel + 18.3],
    ],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), adim = (a, t0, t1, d = .52, v = .3, r = .85) => { for (let t = t0, i = 0; t < t1; t += d, i++) a(t, 'step' + (1 + i % 5), v, r); };
      { const a = sc('morg'); a(.25, 'doorO', .35, .85); adim(a, .9, 4.6); a(9.35, 'cekmece', .4, .8); a(9.5, 'teker', .55, .85); a(9.75, 'sogut', .2, .8); a(10.6, 'clang', .15, .7); a(13.5, 'flicker', .12); a(15.5, 'sig', .22, .85); }
      { const a = sc('tanik'); for (const t of [0, 6.2, 11.6]) a(t + .02, 'salter', .4, .9); a(2.0, 'hisirti', .15); a(8.4, 'hisirti', .12); a(13.6, 'kumas', .3); a(14.3, 'sig', .2, 1.05); a(17.42, 'hisirti', .4); a(17.7, 'yaziN', .55); a(19.1, 'yaziN', .7, 1.1); a(20.6, 'click', .3, .7); }
      { const a = sc('baskin'); a(.15, 'doorO', .5, .9); a(.75, 'fenerS', .5); adim(a, 1.0, 3.5, .55, .3);
        [5.6, 7.7, 9.8].forEach((t, i) => { a(t - .15, 'kilit', .35, 1.1); a(t, 'sogut', .3, 1); a(t + .1, 'organ' + (1 + i % 2), .3, .9); });
        for (let t = Math.ceil((T.baskin + 9.8) / .9) * .9 - T.baskin; t < 16.8; t += .9) a(t, 'kalpS', t < 12.3 ? .75 : .32);
        a(16.9, 'salter', .8, .8); a(17.0, 'flicker', .35); }
      { const a = sc('yuz'); a(21.1, 'kumas', .3); a(21.95, 'ic', .45, .9); a(24.2, 'hisirti', .15); a(28.7, 'buckle', .35, 1.1); a(29.9, 'kumas', .25, .9); a(31.3, 'cuffs', .75);
        for (let t = 23.4, i = 0; t < 33.2; t += 1.05 - i * .012, i++) a(t, 'kalpS', .28 + i * .045); a(32.2, 'sig', .25, .75); }
      { const a = sc('cokus'); [.1, .95, 1.75, 2.5].forEach((t, i) => a(t, 'kalpS', .8 - i * .05, .95 - i * .06)); a(.8, 'gasp2', .35, .8); a(2.5, 'kumas', .3); a(3.0, 'clang', .35, .8); a(3.35, 'teker', .1, 1.3); a(3.7, 'fall', .85, .85); a(3.95, 'hisirti', .3, .7);
        [5.2, 7.6, 10.4, 13.6].forEach((t, i) => a(t, 'kalpS', .5 - i * .09, .82)); adim(a, 7.1, 9.6, .62, .42, .8); a(9.7, 'buckle', .15, 1.2); a(12.0, 'kumas', .25); a(12.5, 'sig', .4, .8); a(15.7, 'eldivenA', .5); a(16.38, 'eldivenS', .9); a(17.0, 'eldivenS', .55, 1.15); }
      { const a = sc('amel'); for (const t of [.5, 1.05, 1.6, 2.1, 2.6, 3.1, 3.55, 4.0, 4.4, 4.8, 5.15, 5.5, 5.8, 6.1, 6.4, 6.7, 7.0, 7.25]) a(t, 'ekgN', .26);
        a(.15, 'salter', .5); a(3.5, 'nester', .6); a(3.95, 'nester2', .35); a(4.4, 'pens', .55); a(4.9, 'ekartor', .45); a(8.0, 'organ1', .2, .8); a(9.0, 'organ2', .2, .8); a(10.4, 'sokD', .25); a(10.6, 'organ2', .3, .9); a(12.05, 'pens', .4, .9); a(18.75, 'sparks', .1, .9); a(19.5, 'sparks', .08, .95); a(11.5, 'sok', .3); a(11.52, 'fall', .18, 1.2);
        a(13.45, 'kilit', .5); a(13.6, 'sogut', .5, .85); a(14.1, 'organ1', .35, .9); a(17.5, 'organ2', .35, .85); [18.45, 19.4, 20.35].forEach((t) => { a(t, 'ekgN', .34); a(t + .02, 'kalpS', .5); }); }
      { const a = sc('son'); [.3, 1.25, 2.2, 3.15, 4.1].forEach((t, i) => a(t, 'ekgN', .2 - i * .03)); a(2.3, 'gasp2', .4, .85); a(4.6, 'kumas', .3); a(5.55, 'hisirti', .5); a(8.9, 'hisirti', .2); adim(a, 10.9, 12.4, .55, .3);
        a(14.1, 'kumas', .2); a(14.32, 'zippoA', .7); a(15.05, 'sigara', .5); a(15.85, 'zippoK', .7); a(16.3, 'sig', .3, .7);
        a(KORNA, 'korna', 2.2, 1); a(25.3, 'sig', .18, .8); ADIM.forEach((t, i) => { a(t, 'step' + (1 + i % 5), .35, .85); a(t + .03, 'korna', [1.2, 1, .85, .7, .55][i], 1 + (i % 2) * .05); }); }
      { const a = sc('pal'); a(1.25, 'korna', .3, 1); a(1.95, 'korna', .22, 1.04); a(4.5, 'salter', .7, .8); a(5.9, 'korna', 1.4, .96); }
    },
    score: (I) => {
      const { kick, sub, pad, pluck, bell, riser, drop, badum, heart } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('morg'); drop(o(9.5), .5, 1); pad(o(13.4), [33, 40, 44], 4.2, .016); bell(o(14.1), 52, .14); }
      { const o = K('tanik'); pad(o(17.3), [33, 39], 3.9, .02); bell(o(19.2), 45, .2); }
      { const o = K('baskin'); pad(o(0), [33, 40, 45], 9.6, .034); pad(o(9.7), [32, 39, 44], 7, .022); [5.6, 7.7].forEach((t, i) => bell(o(t), 57 - i, .13)); riser(o(15.4), 1.5); drop(o(16.9), 1, 1.8); pad(o(17.2), [33, 40, 45], 5.2, .026); }
      { const o = K('yuz'); pad(o(0), [33, 40, 45, 48], 7.6, .036); pad(o(7.8), [29, 36, 41, 45], 7.2, .036); [[10.4, 57], [12.5, 52]].forEach(([t, m]) => bell(o(t), m, .14)); pad(o(28.4), [32, 39], 4.9, .03); }
      { const o = K('cokus'); pad(o(0), [32, 38, 44], 3.6, .032); riser(o(1.9), 1.8); drop(o(3.7), 1.1, 2.4); pad(o(7.0), [33, 40, 48], 8.4, .024); [[10.8, 57], [11.9, 60], [13.2, 64]].forEach(([t, m]) => bell(o(t), m, .11)); riser(o(15.2), 2.9); }
      { const o = K('amel'); drop(o(0), 1, 1.6); drop(o(9.1), .7, 1.4); pad(o(13.6), [41, 48, 53, 57, 60], 2.0, .04); [[13.7, 69], [13.95, 72], [14.2, 76]].forEach(([t, m]) => bell(o(t), m, .16)); pad(o(15.5), [33, 40], 2.8, .016); pad(o(18.3), [33, 40, 45, 48], 2.8, .03); }
      { const o = K('son'); pad(o(.8), [33, 40, 45, 48], 5, .024); pad(o(5.7), [29, 36, 41], 4.8, .024); }
      { const o = K('pal'); pad(o(.1), [33, 40], 4.3, .016); }
    },
  };
};
