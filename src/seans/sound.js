'use strict';
/* Seans: müzik tek parçadır, oyunun da asansörlerinde çalan türden (src/seans/sesler.json → tools/internet_ses.py → SE_NET).
   Kural: asansör müziği silah çekilince de, biri ağlayınca da değişmez. Yalnız panodaki kâğıtta "HEDEF" okununca kesilir; aynı soru bu kez asistandan gelince kaldığı notadan sürer.
   Sahne süreleri (SE_S) filmle ortaktır; zamanlar sahne içi saniyedir. */
const SE_S = [['kapi', 18], ['silah', 24.6], ['seans', 28.6], ['kagit', 28.4], ['son', 31.4], ['bit', 3.6]];
const SE_SES = ({ calgi }) => {
  const T = {}; { let a = 0; for (const [id, d] of SE_S) { T[id] = a; a += d; } }
  const SUS = T.kagit + 12.3, DON = T.son + 3.7, SON = T.bit + 3.5;
  return {
    snd: { ...SE_ASSETS.snd, ...SE_NET }, kazanc: .9,
    loops: [
      ['mA', .62, 0, SUS, SUS + .02], ['mB', .66, DON, SON - .4, SON],
      ['amb', .1, T.kapi + 17.2, T.son + 10.9, T.son + 11.2], ['karanlik', .05, SUS + .3, DON - .6, DON],
    ],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), adim = (a, t0, t1, d = .5, v = .3) => { for (let t = t0, i = 0; t < t1; t += d, i++) a(t, 'step' + (1 + i % 5), v, .95); };
      const kalem = (a, t0, t1) => { for (let t = t0; t < t1; t += .62) a(t, 'yaziN', .4, 1); };
      { const a = sc('kapi'); a(.1, 'hidro', .22, .6); a(3.35, 'kagitA', .5); a(7.15, 'kagitB', .4); a(7.5, 'ping', .55); a(7.9, 'kapiA', .5, .9); adim(a, 8.6, 10.9, .5, .34); a(11.1, 'kapiA', .45, .85); a(11.9, 'hidro', .2, .6); a(15.6, 'cekS', .28); a(16.0, 'flicker', .5); a(16.5, 'asansor', .7, .9); a(16.52, 'clang', .55, .7); a(16.6, 'creak', .3, .8); a(17.3, 'klik', .6, .8); }
      { const a = sc('silah'); a(.9, 'step2', .2); a(1.25, 'cekS', .7); for (const t of [2.1, 3.2, 12.0, 12.4, 12.8, 13.2]) a(t, 'titrek', .24, 1.2); a(4.45, 'kalemT', .6); kalem(a, 4.6, 5.9); a(12.1, 'klik', .6, 1.2); a(13.0, 'klik', .6, 1.25); a(14.5, 'sarjC', .8); a(15.02, 'birakS', .5, 1.2); a(15.3, 'tik', .3); a(23.1, 'sig', .28, 1.05); }
      { const a = sc('seans'); a(.05, 'hisirti', .2); kalem(a, 2.4, 3.4); kalem(a, 7.2, 8.5); kalem(a, 13, 14.8); a(15.9, 'sig', .25, 1.1); a(17.9, 'cantaK', .4); [18.7, 19.1, 19.45, 19.8, 20.1, 20.4, 20.7].forEach((t, i) => a(t, 'klik', .22 + i * .02, 1.25 + (i % 2) * .08)); a(21.15, 'cantaD', .35, 1.1); a(21.5, 'hisirti', .35, 1.2); a(28.0, 'sig', .16, .95); }
      { const a = sc('kagit'); a(.2, 'kagitA', .4); a(2.45, 'kagitY', .8); a(2.7, 'kagitB', .4); [7.7, 7.95, 8.2, 8.4].forEach((t) => a(t, 'titrek', .2, 1.3)); a(9.0, 'panoD', .8); a(11.6, 'kagitA', .3); a(19.6, 'creak', .14, .8); a(23.4, 'gasp2', .3, 1.05); a(27.2, 'sig', .3, 1.05); }
      { const a = sc('son'); a(.1, 'hisirti', .2); a(4.0, 'kalemT', .55); a(5.48, 'klik', .8, 1.1); a(5.62, 'cantaD', .45, 1.1); a(5.9, 'birakS', .65); kalem(a, 9.9, 10.7); a(10.9, 'klik', .7, .8); a(10.95, 'flicker', .4); a(11.4, 'hidro', .3, .6); a(12.45, 'ping', .65); a(12.9, 'kapiA', .5, .9); a(16.9, 'bip', .1, .8); a(19.9, 'klik', .5); a(20.2, 'kapiA', .5, .85); adim(a, 24.2, 24.9, .4, .25); a(26.4, 'step3', .25); a(26.7, 'tikla', .8); a(30.4, 'ping', .6); }
    },
    score: (I) => {
      const { pad, riser, drop } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('kapi'); drop(o(16.5), .9, 1.6); }
      { const o = K('kagit'); riser(o(9.9), 2.3); drop(o(12.3), .9, 2.6); pad(o(13), [33, 40], 6.5, .016); pad(o(20), [33, 40, 45], 8, .016); }
    },
  };
};
