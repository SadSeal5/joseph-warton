'use strict';
/* Açılış Gecesi: atölyede yalnız piyano vardır (Gymnopedie), sergi kibar bir oda müziğiyle açılır (Divertimento K131); çekiçler ve kusmalar onun vuruşuna oturur.
   Baş dönünce aynı parça yavaşlar ve bozulur. Şaheserin gözü Danse Macabre'ın vuruşuyla açılır, salon o valsle döner (SG_VALS). Eleştirmen gelince müzik yoktur, yalnız bastonun sesi.
   SG_S sahne süreleri, SG_KUS kusma anları [an, kim]; hepsi filmle ortaktır */
const SG_S = [['atolye', 18.4], ['asma', 13], ['acilis', 36.2], ['hayal', 25.4], ['lanet', 29], ['elestiri', 30.6], ['revir', 17], ['bit', 3]];
const SG_T = {}; { let a = 0; for (const [id, d] of SG_S) { SG_T[id] = a; a += d; } }
const SG_KUS = { acilis: [[9.21, 'asi'], [19.18, 'avk'], [30.98, 'sef'], [32.34, 'asi'], [32.79, 'avk'], [33.25, 'sef']], elestiri: [[28.3, 'res']], revir: [[10.1, 'dok']] };
const SG_CEKIC = [0, 1, 2, 3].flatMap((i) => [0.44 + i * 1.814, 0.9 + i * 1.814]), SG_VALS = { ilk: 13.32, olcu: 0.856, son: 27.3 }, SG_BASTON = [1.3, 1.95, 2.6, 3.2, 25.4, 25.95, 26.5];
const SG_SES = ({ calgi }) => {
  const T = SG_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure];
  return {
    snd: { ...SG_ASSETS.snd, ...SG_NET }, kazanc: .9,
    loops: [['amb', .4, 0, T.asma - .3, T.asma], ['amb', .22, T.asma, T.bit - .4, T.bit], M('mAtolye', .9, 'atolye', .4, 17.9), M('mAcilis', .8, 'asma', 0, 49.1), M('mHayal', .85, 'hayal', 3.8, 14), M('mLanet', 1, 'lanet', 2.0, 25.3), M('mSon', .8, 'revir', .3, 11.8)],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), kus = (a, t, k) => { a(t - .55, 'ogur' + (1 + Math.round(t * 7) % 4), .45, .95); a(t, 'kusma', .5, .92 + (Math.round(t * 10) % 4) * .05); a(t + .3, 'sap', .45, .9 + (Math.round(t * 10) % 3) * .08); };
      for (const [id, L] of Object.entries(SG_KUS)) { const a = sc(id); for (const [t, k] of L) kus(a, t, k); }
      { const a = sc('atolye'); [.6, 1.0, 1.35, 2.6, 3.0, 4.9, 5.3, 5.7, 7.0, 7.5].forEach((t, i) => a(t, 'bez2', .2, 1.05 + (i % 3) * .06)); a(9.6, 'hirla1', .22, .8); a(12.1, 'creak', .12, .8); a(16.9, 'sig', .3); a(17.2, 'click', .4, .8); }
      { const a = sc('asma'); SG_CEKIC.forEach((t, i) => a(t, 'vur', .5, 1.25 + (i % 2) * .1)); [0, 1, 2, 3].forEach((i) => a(.05 + i * 1.814, 'creak', .07, 1.3)); a(7.5, 'bez1', .35); for (let i = 0; i < 4; i++) a(7.9 + i * .3, 'hali' + (1 + i % 3), .35); a(11.34, 'ding', .35); }
      { const a = sc('acilis'); for (let i = 0; i < 8; i++) a(.3 + i * .24, 'hali' + (1 + i % 3), .35, .95 + (i % 2) * .1); a(6.6, 'ogur1', .25, .8); a(17.2, 'ogur2', .25, .8); a(24.5, 'sap', .5, 1.2); a(28.7, 'isirik', .5); a(30.0, 'ogur3', .3, .85); a(33.9, 'kova' in SG_ASSETS.snd ? 'kova' : 'clang', .18, .8); a(34.6, 'silS', .3); }
      { const a = sc('hayal'); for (let i = 0; i < 9; i++) a(3.8 + i * .28, 'hali' + (1 + i % 3), .3, 1.1); a(6.2, 'uzak', .3); a(6.6, 'hirla1', .4); a(8.9, 'hirla2', .3); a(9.7, 'bip', .3); a(11.9, 'hirla3', .28, 1.1); a(15.9, 'hirla2', .45, .9); for (let i = 0; i < 4; i++) a(16.3 + i * .2, 'step' + (1 + i % 3), .4); a(17.4, 'fall', .6); a(17.95, 'kelep', .5); a(18.1, 'gul1', .22); a(22.3, 'hisirti', .3); }
      { const a = sc('lanet'); a(.3, 'click', .4, .8); a(4.2, 'bez1', .5, .9); a(9.9, 'lanetS', .45); a(9.95, 'hirla3', .45, .7); a(11.2, 'sarmasik', .25, .8); a(13.0, 'hisirti', .3); for (let i = 0; i < 16; i++) a(SG_VALS.ilk + i * SG_VALS.olcu, 'hali' + (1 + i % 3), .35, 1); [16.9, 20.3, 23.8].forEach((t) => a(t, 'sap', .35, 1)); for (let i = 0; i < 5; i++) a(SG_VALS.son + .3 + i * .05, 'fall', .5, .85 + i * .06); a(28.4, 'urk', .2); }
      { const a = sc('elestiri'); SG_BASTON.forEach((t) => a(t, 'tikla', .55, .8)); a(.5, 'sig', .15, .8); a(7.9, 'gasp2', .3); a(18.3, 'creak', .12); a(19.0, 'hirla1', .3, .8); a(21.4, 'hirla1', .14, 1.3); a(26.9, 'ogur4', .3, .8); }
      { const a = sc('revir'); [.75, 1.2].forEach((t) => a(t, 'vur', .5, 1.25)); a(4.0, 'sig', .3); for (let i = 0; i < 5; i++) a(5.0 + i * .25, 'step' + (1 + i % 3), .3); a(8.6, 'ogur2', .3, .85); a(12.3, 'vur', .5, 1.2); a(12.75, 'vur', .5, 1.3); a(13.3, 'ding', .4); }
    },
    score: (I) => {
      const { pad, riser, drop } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('hayal'); riser(o(4.8), 1.3); drop(o(6.2), .6, 1.2); pad(o(6.3), [37, 43, 48], 11, .02); }
      { const o = K('lanet'); pad(o(.4), [33, 40], 9, .02); riser(o(8.6), 1.2); drop(o(9.9), 1, 1.8); }
      { const o = K('elestiri'); pad(o(10.2), [45, 52], 8, .012); }
    },
  };
};
