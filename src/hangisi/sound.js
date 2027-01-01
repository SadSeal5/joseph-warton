'use strict';
/* Hangisi Kaptan?: suçlamalar Sneaky Snitch ile gider, yarışmada yalnız saat ve tek bas nota vardır, kan testinde müzik kalbe iner. Gerçek anlaşılınca piyano (Bittersweet), sonda paspas Carefree'ye uyar.
   HK_S sahne süreleri, HK_SIL paspas darbeleri, HK_KAN çakmak ve çığlık anları; filmle ortaktır */
const HK_S = [['giris', 21.6], ['toplanti', 25.6], ['yarisma', 45.4], ['kan', 27.8], ['iki', 20.6], ['hademe', 32.4], ['bit', 2.6]];
const HK_T = {}; { let a = 0; for (const [id, d] of HK_S) { HK_T[id] = a; a += d; } }
const HK_KAN = { a: 7.0, b: 21.6 }, HK_SIL = { giris: [.4, 1.5, 2.6, 18.2, 19.3], toplanti: [], kan: [10.0, 11.1, 12.0], hademe: [.3, 1.2, 27.0, 28.1, 29.2, 30.3] };
const HK_SES = ({ calgi }) => {
  const T = HK_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure];
  return {
    snd: { ...HK_ASSETS.snd, ...HK_NET }, kazanc: .9,
    loops: [['amb', .4, 0, T.kan - .3, T.kan], ['amb', .25, T.kan, T.bit - .4, T.bit], M('mSinsi', .8, 'toplanti', 2.3, 22.2), M('mVardiya', .8, 'iki', 2.9, 14.1), M('mAnla', .95, 'hademe', 1.2, 11.5), M('mSon', .8, 'hademe', 16.7, 15.5)],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r);
      for (const [id, L] of Object.entries(HK_SIL)) { const a = sc(id); L.forEach((t, i) => a(t, 'slosh', .28, 1 + (i % 2) * .08)); }
      { const a = sc('giris'); for (const t of [3.1, 6.9]) { a(t, 'doorO', .5); for (let i = 0; i < 4; i++) a(t + .35 + i * .2, 'step' + (1 + i % 3), .35); a(t + 1.6, 'doorC', .4); } a(8.0, 'gasp', .3); a(11.0, 'urk', .35); a(11.1, 'pop', .5, .9); a(11.18, 'pop', .5, 1.1); a(14.0, 'silahC', .5); a(15.6, 'hisirti', .25); a(14.1, 'buckle', .3); }
      { const a = sc('toplanti'); a(0, 'sirenK', .28, 1.1); for (let i = 0; i < 6; i++) a(.5 + i * .17, 'step' + (1 + i % 3), .3); for (const t of [4.1, 6.9, 11.5]) a(t, 'pop', .35, 1.1); a(13.7, 'gasp', .4); a(13.75, 'gasp2', .4, .9); a(18.5, 'sig', .25); a(20.2, 'ding', .35); [20.5, 20.8, 21.1].forEach((t, i) => a(t, 'tikla', .5, 1 + i * .12)); }
      { const a = sc('yarisma'); a(.3, 'bip', .3); a(2.1, 'click', .4, .8); a(2.35, 'chime', .45); a(5.3, 'soru', .35); a(18.0, 'soru', .35); a(29.3, 'soru', .35); [[7.6, 9.6], [32.0, 33.2]].forEach(([x, y]) => { for (let t = x; t < y; t += .5) a(t, 'saat', .55, 1); }); a(13.3, 'yanlis', .35); a(27.4, 'yanlis2', .3); for (const t of [20.9, 21.2, 22.5, 22.8, 23.0]) a(t, 'hisirti', .35, 1.1); a(23.2, 'clang', .15, 1.5); a(25.2, 'damla', .5); a(25.5, 'slosh', .3, 1.2); [37.3, 37.9, 38.3, 38.9].forEach((t) => a(t, 'zil', .32)); a(39.2, 'klik', .5); a(42.9, 'zafer', .5); a(43.0, 'onay', .25); }
      { const a = sc('kan'); a(0, 'click', .4, .8); a(1.0, 'tikla', .35); for (const k of ['a', 'b']) { const t = HK_KAN[k]; a(t - .9, 'zippoA', .55); a(t, 'scream1', .5, k === 'a' ? 1.1 : 1); a(t, 'cigS', .2, .9); a(t + .1, 'sap', .5, 1.1); a(t + .4, 'sap', .35, 1.3); } for (let i = 0; i < 7; i++) a(HK_KAN.a + .7 + i * .22, 'sap', .22, 1.3 + (i % 3) * .1); a(12.2, 'silahC', .5); a(12.5, 'ohh', .3); a(23.2, 'creak', .14); a(25.6, 'sig', .2); }
      { const a = sc('iki'); a(.45, 'abs1', .6); a(.5, 'splat', .4); a(.95, 'abs3', .6); a(1.0, 'splat', .4, .9); a(1.5, 'gasp', .35); a(18.0, 'slosh', .3); a(18.9, 'clang', .4, .9); a(19.0, 'damla', .5); a(19.3, 'urk', .3); }
      { const a = sc('hademe'); a(6.2, 'bez2', .5); a(6.4, 'ping', .4); [13.5, 14.2, 14.9].forEach((t, i) => a(t, 'flicker', .35, 1 + i * .1)); a(15.7, 'bez1', .4); a(22.9, 'bez1', .5, .9); a(25.3, 'sig', .3, .9); a(31.2, 'buckle', .3); }
    },
    score: (I) => {
      const { pad, riser, drop, heart, sub, pluck, kick } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('giris'); pad(o(7.0), [36, 43], 4, .02); riser(o(9.7), 1.2); drop(o(11), .9, 1.4); pad(o(14), [38, 44], 4, .018); }
      { const o = K('toplanti'); drop(o(0), .8, 1.4); }
      { const o = K('yarisma'); riser(o(1.2), 1.1); drop(o(2.35), .9, 1.6); for (const [a, b] of [[5.2, 13.2], [17.9, 27.3], [29.2, 42.7]]) { pad(o(a), [31, 38, 43], b - a, .022); for (let t = a; t < b; t += 2) { kick(o(t), .45); heart(o(t + 1), .35); } } pluck(o(43.0), 72, .2, .5); pluck(o(43.12), 76, .2, .5); pluck(o(43.24), 79, .2, 1); }
      { const o = K('kan'); for (const [a, b] of [[.6, HK_KAN.a], [18.2, HK_KAN.b]]) for (let t = a; t < b - .1; t += 1) { sub(o(t), 29, .3, .55); sub(o(t + .25), 29, .2, .35); } pad(o(.4), [29, 36], 6.4, .02); riser(o(HK_KAN.a - 1.3), 1.3); drop(o(HK_KAN.a), .8, 1.4); pad(o(13.6), [48, 55, 60, 64], 4.4, .03); riser(o(HK_KAN.b - 1.5), 1.5); drop(o(HK_KAN.b), 1, 1.8); }
      { const o = K('iki'); drop(o(.5), .7, 1.2); }
    },
  };
};
