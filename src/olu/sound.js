'use strict';
/* Ölüler Kanalı: tribün bandoyla (Fanfare for Space) açılır, birinci yarı Winner Winner! ile oynanır. Silah patlayınca müzik kesilir; tribün ayağa kalkarken Heroic Age büyür, sonu Bittersweet taşır.
   OK_S sahne süreleri, OK_TIT dolabın üstündeki lambanın titrediği anlar (Nermin konuşunca; filmin ipucu), OK_SOK şok anları, OK_DIR tribünden dönenler; filmle ortaktır */
const OK_S = [['yayin', 24], ['yari', 40], ['gol', 20], ['ayaga', 38], ['skor', 20], ['lamba', 21], ['kaptan', 8.4], ['bit', 2.6]];
const OK_T = {}; { let a = 0; for (const [id, d] of OK_S) { OK_T[id] = a; a += d; } }
const OK_TIT = { yayin: [14.2], yari: [16.2, 28.5], ayaga: [1.2, 12.4, 13.5], skor: [4.2], lamba: [1.6, 7.9, 8.9, 9.6, 12.0] }, OK_SOK = { yayin: [17.7], ayaga: [32.6], skor: [6.3, 7.1] }, OK_DIR = Array.from({ length: 10 }, (_, i) => 7.9 + i * 0.3);
const OK_SES = ({ calgi }) => {
  const T = OK_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure];
  return {
    snd: { ...OK_ASSETS.snd, ...OK_NET }, kazanc: .9,
    loops: [['amb', .25, 0, T.bit - .4, T.bit], ['salon', .5, 0, T.yari + 39.4, T.yari + 39.9], M('mYayin', .8, 'yayin', 0, 24), M('mYari', .7, 'yari', 0, 40), ['uzay', .25, T.gol + 2, T.ayaga + 15, T.ayaga + 17], M('mKalk', 1, 'ayaga', 0.2, 37.6), M('mSon', .95, 'skor', 0.2, 41.5)],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), yur = (a, t, n = 4) => { for (let i = 0; i < n; i++) a(t + i * .22, 'step' + (1 + i % 3), .3); };
      for (const [id, L] of Object.entries(OK_TIT)) { const a = sc(id); L.forEach((t) => a(t, 'titre', .4, .9)); }
      { const a = sc('yayin'); a(.2, 'megafon', .35); a(1.2, 'cosku', .55); a(3.7, 'hay2', .25); a(7.3, 'creak', .25); a(8.9, 'gul1', .35); a(12.9, 'gul2', .2); yur(a, 13.4, 3); a(17.0, 'sarj', .25, 1.6); a(17.7, 'sokZ', .6); a(18.3, 'duz', .3); a(20.7, 'click', .4); a(22.3, 'gul1', .5); a(23.2, 'dudukH', .3, .9); }
      { const a = sc('yari'); yur(a, 0, 2); a(2.2, 'tikla', .35); a(7.1, 'ic', .5); a(7.9, 'urk', .4); a(8.4, 'yuh', .4); a(9.8, 'hisirti', .3); yur(a, 10.2, 9); a(14.05, 'slip', .6); a(14.55, 'fall', .6); a(15.2, 'bip', .3); a(16.6, 'slip', .4, .6); a(18.6, 'fall', .6, .6); a(19.6, 'gul2', .6); a(19.7, 'cosku', .45); a(24.1, 'bez', .4); a(24.5, 'pop', .3, 1.2); a(26.2, 'klik', .6); a(26.4, 'hih', .5); a(28.0, 'bosT', .4); a(29.7, 'yuh', .6); a(31.9, 'klik', .5); a(32.0, 'hih', .5); yur(a, 36.4, 3); a(37.0, 'gasp', .2); }
      { const a = sc('gol'); a(.12, 'silahS', .75, .9); a(.7, 'fall', .7); a(2.7, 'hay2', .18, .8); a(5.2, 'click', .6); a(5.25, 'vur', .35); a(6.8, 'hay2', .35); yur(a, 9.9, 0); a(12, 'sig', .2); a(19.0, 'sig', .25, .9); }
      { const a = sc('ayaga'); a(.5, 'gasp2', .3, .9); yur(a, 3.0, 4); a(6.8, 'tikla', .6); a(12.1, 'hay2', .3); a(16.5, 'creak', .25); a(20.1, 'hih', .3); a(20.3, 'cosku', .7); a(21.9, 'hay2', .45, .8); for (let i = 0; i < 9; i++) a(22.2 + i * .36, 'flicker', .22 + i * .02, .9 + i * .02); for (let i = 0; i < 6; i++) a(25.7 + i * .3, 'flicker', .3, 1 + i * .03); yur(a, 28.9, 3); a(29.6, 'clang', .25, 1.2); a(30.0, 'sarj', .55); a(32.6, 'sokZ', .85); a(32.9, 'sokO', .4); a(33.6, 'hih', .3); a(35.3, 'hay2', .45, 1.1); a(36.6, 'kalpS', .8); a(37.35, 'kalpS', .9); a(37.5, 'gasp2', .4); }
      { const a = sc('skor'); a(5.9, 'sarj', .3, 1.7); OK_SOK.skor.forEach((t) => { a(t, 'sokZ', .6); a(t + .25, 'sokO', .35); }); OK_DIR.forEach((t, i) => { a(t, 'pop', .35, .9 + i * .03); a(t + .02, 'hay2', .12, 1.2); }); for (let i = 0; i < 11; i++) a(11.1 + i * .13, 'click', .3, 1 + i * .03); a(12.7, 'ding', .5); a(15.7, 'hay2', .4, 1.1); a(18.4, 'creak', .2); }
      { const a = sc('lamba'); a(.1, 'cosku', .4); yur(a, 11.0, 3); a(12.7, 'dolapA', .7); a(12.9, 'creak', .3); a(13.1, 'ohh', .3); a(13.6, 'sokZ', .3); a(16.0, 'hay2', .45, 1.1); a(16.3, 'creak', .25, 1.2); a(17.2, 'cosku', .6); }
      { const a = sc('kaptan'); yur(a, 0, 6); a(1.55, 'slip', .7); a(2.1, 'fall', .8); a(3.0, 'hay2', .35); a(3.4, 'creak', .2); a(5.4, 'sarj', .35, 1.5); a(7.4, 'sokZ', .5); }
    },
    score: (I) => {
      const { pad, riser, drop, heart, sub, pluck, kick, clap } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('yari'); drop(o(14.6), .6, 1); drop(o(26.2), .8, 1.3); riser(o(38.2), 1.7); for (let t = 29.7; t < 31.3; t += .8) { kick(o(t), .5); clap(o(t + .4), .3); } }
      { const o = K('gol'); drop(o(.12), .9, 1.8); for (let t = 2.8; t < 6; t += 1.1) heart(o(t), .4); pad(o(6.6), [45, 52, 57], 7.6, .022); pad(o(14.2), [41, 48, 57], 5.6, .024); }
      { const o = K('ayaga'); riser(o(18.6), 1.6); drop(o(20.2), 1, 1.8); riser(o(30.4), 2.1); drop(o(32.6), 1, 2); kick(o(20.2), .8); kick(o(21), .8); }
      { const o = K('skor'); for (let i = 0; i < 11; i++) pluck(o(11.1 + i * .13), 57 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][i], .1, .4); }
      { const o = K('lamba'); riser(o(11.4), 1.2); drop(o(12.7), .7, 1.4); for (const [i, n] of [60, 64, 67, 72].entries()) pluck(o(17.1 + i * .12), n, .15, .9); }
      { const o = K('kaptan'); drop(o(2.1), .6, 1); for (const [i, n] of [72, 76, 79, 84].entries()) pluck(o(7.5 + i * .1), n, .14, .8); }
    },
  };
};
