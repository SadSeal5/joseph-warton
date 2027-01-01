'use strict';
/* Yasa 2: test bir bilgi yarışması gibi tıkırdar (Investigations), duruşma mahkeme dizisi gibidir (Volatile Reaction; sıçraması İTİRAZ ile aynı anda). Son nefeste müzik yoktur, yalnız kalp ve kaçan hava.
   Yapay zekânın insan olduğu anlaşılınca org girer (Toccata ve Füg), kapı açılınca susar. YS_S sahne süreleri, YS_CARP çarpılma anlarıdır; ikisi de filmle ortaktır */
const YS_S = [['kapi', 20.4], ['test', 36.4], ['dava', 27.4], ['nefes', 27], ['cekirdek', 28], ['kopru', 14.4], ['bit', 3]];
const YS_T = {}; { let a = 0; for (const [id, d] of YS_S) { YS_T[id] = a; a += d; } }
const YS_CARP = { test: [11.2, 22.6], dava: [21.6] };
const YS_SES = ({ calgi }) => {
  const T = YS_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure];
  return {
    snd: { ...YS_ASSETS.snd, ...YS_NET }, kazanc: .9,
    loops: [['amb', .45, 0, T.cekirdek + 17, T.cekirdek + 18.5], ['gaz', .1, 0, T.dava, T.dava + .4], ['gaz', .05, T.nefes + .5, T.cekirdek + 2, T.cekirdek + 3], ['amb', .35, T.kopru, T.bit - .3, T.bit], M('mTest', .9, 'test', 0, 32.4), M('mDava', .9, 'dava', 2.0, 19.5), M('mOrg', 1, 'cekirdek', 3.0, 16.4), M('mKapanis', .9, 'kopru', 5.4, 8.5)],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), carp = (a, t) => { a(t, 'dzap', .7); a(t + .02, 'sok', .5); a(t + .1, 'ksp1', .5); a(t + .45, 'ksp2', .45); a(t + .8, 'ksp3', .35); a(t + .95, 'urk', .5); a(t + 1.35, 'fall', .8); };
      { const a = sc('kapi'); for (let i = 0; i < 6; i++) a(.2 + i * 1.9, 'alarmS', .16, .8); a(.3, 'civiK', .5, .8); for (let i = 0; i < 6; i++) a(1.5 + i * .25, 'step' + (1 + i % 3), .45, 1.05); a(3.2, 'vur', .5); a(3.5, 'vur', .5, .9); a(5.1, 'soru', .5); a(8.2, 'tis', .35); a(10.2, 'soru', .45, .95); a(11.8, 'chime', .6); a(11.85, 'onay', .35); a(14.0, 'tis', .4, 1.05); for (let i = 0; i < 5; i++) a(15.6 + i * .25, 'step' + (1 + i % 3), .28); a(18.5, 'tikla', .5); }
      { const a = sc('test'); [.3, 14.3, 25.0].forEach((t) => a(t, 'soru', .5)); a(.9, 'ding', .25); [5.7, 18.9, 31.2].forEach((t) => a(t, 'yanlis', .6)); a(8.9, 'klik', .5); a(9.4, 'tikla', .5); a(10.2, 'klik', .4, 1.1); a(21.4, 'klik', .5); a(22.0, 'tikla', .5); YS_CARP.test.forEach((t) => carp(a, t)); a(28.4, 'tis', .4); a(34.3, 'yanlis2', .6); a(34.35, 'red', .4); }
      { const a = sc('dava'); a(.1, 'karanlik', .6); a(1.0, 'tokmak', .8); a(1.45, 'tokmak', .8); a(5.6, 'vur', .8, .7); a(5.62, 'tokmak', .5, .8); [7.0, 10.4].forEach((t) => a(t, 'soru', .35)); a(8.9, 'vur', .3); a(12.1, 'vur', .3); a(14.2, 'ding', .3); a(16.3, 'tokmak', .5); a(20.3, 'klik', .5); a(21.0, 'tikla', .5); YS_CARP.dava.forEach((t) => carp(a, t)); a(24.0, 'soru', .35, .9); a(26.2, 'tokmak', .9, .9); }
      { const a = sc('nefes'); for (let t = .6, i = 0; t < 26.5; t += 1.1 + i * .035, i++) a(t, 'kalpS', .5); a(.9, 'gasp2', .35, .9); a(7.4, 'isle', .25); a(12.4, 'hisirti', .4); a(13.0, 'fall', .45, .8); a(13.6, 'sig', .4); a(17.9, 'isle', .3, .8); a(18.4, 'soru', .3, .85); a(24.4, 'buckle', .12, 1); }
      { const a = sc('cekirdek'); a(.35, 'ding', .7); a(.5, 'onay', .6); a(3.0, 'karanlik', .3, .8); a(16.9, 'evetS', .45); a(18.0, 'civiA', .7); a(18.4, 'kapiA', .8); a(18.5, 'gaz', .25); a(18.7, 'hava', .4); a(19.3, 'gasp2', .5, 1); a(20.2, 'hisirti', .35); a(25.1, 'step1', .2); }
      { const a = sc('kopru'); a(.5, 'vur', .5); a(.8, 'vur', .5, .9); a(2.6, 'vur', .55, .85); a(4.5, 'onay', .4, .8); a(7.0, 'soru', .5); a(11.9, 'yanlis', .7); a(12.5, 'karanlik', .6); }
      { const a = sc('bit'); a(.3, 'ding', .5); }
    },
    score: (I) => {
      const { pad, riser, drop } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('kapi'); pad(o(.2), [33, 40, 45], 10, .03); pad(o(10.4), [31, 38, 43], 9, .028); riser(o(10.6), 1.2); drop(o(11.8), .7, 1.2); }
      { const o = K('dava'); riser(o(4.4), 1.2); drop(o(5.6), 1, 1.6); }
      { const o = K('nefes'); pad(o(3.4), [45, 52, 57], 8, .016); pad(o(18), [41, 48, 53], 8, .018); }
      { const o = K('cekirdek'); pad(o(19.4), [48, 55, 60, 64], 8, .03); }
    },
  };
};
