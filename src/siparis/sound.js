'use strict';
/* Son Sipariş: salon akordeonla (Parisian) başlar, mutfak savaşı Volatile Reaction ile kopar, tuz tangoyla (Tango de Manzana) serpilir. Eleştirmen tadarken müzik susar; son yumurta Heartwarming ile pişer.
   SP_S sahne süreleri, SP_CEK şapkanın altındaki kalem sesi (farenin notu, filmin ipucu), SP_BIC bıçak ve SP_TUZ tuz anları; filmle ortaktır */
const SP_S = [['giris', 21.4], ['malzeme', 20.4], ['savas', 37], ['tabak', 17], ['sapka', 16], ['ters', 28.4], ['yumurta', 28], ['bit', 2.6]];
const SP_T = {}; { let a = 0; for (const [id, d] of SP_S) { SP_T[id] = a; a += d; } }
const SP_CEK = { giris: [1.3, 17.6], malzeme: [18.2], savas: [5.2, 7.5, 9.8, 15.6], ters: [] }, SP_BIC = [1.9, 2.7, 3.5, 4.3], SP_TUZ = [13.2, 18.6];
const SP_SES = ({ calgi }) => {
  const T = SP_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure];
  return {
    snd: { ...SP_ASSETS.snd, ...SP_NET }, kazanc: .9,
    loops: [['amb', .3, 0, T.bit - .4, T.bit], M('mGiris', .75, 'giris', 0, 9.4), M('mSavas', .8, 'savas', 0, 13), M('mTuz', .95, 'savas', 13, 6), ['atesD', .5, T.savas + 20.6, T.tabak - .5, T.tabak], M('mAnla', 1, 'yumurta', .4, 23), ['cizir', .3, T.yumurta + 2.5, T.yumurta + 4.6, T.yumurta + 5]],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), yur = (a, t, n = 4) => { for (let i = 0; i < n; i++) a(t + i * .2, 'step' + (1 + i % 3), .3); };
      for (const [id, L] of Object.entries(SP_CEK)) { const a = sc(id); L.forEach((t, i) => { a(t, 'yaz' + (1 + i % 3), .6, 1.05); a(t + .05, 'hisirti', .18, 1.1); }); }
      { const a = sc('giris'); for (const t of [.3, .6, .9, 1.9, 2.2]) a(t, 'tak1', .28, 1.1); yur(a, 2.7, 5); a(3.4, 'gasp', .25); a(10.85, 'click', .4, .8); a(11.5, 'camT', .3); yur(a, 14.0, 3); a(14.9, 'bez2', .45); a(15.0, 'pop', .3, 1.1); a(17.3, 'cik', .5); a(20.3, 'bez1', .4); }
      { const a = sc('malzeme'); yur(a, 0, 3); a(1.9, 'tikla', .35); a(2.3, 'hisirti', .35); a(5.1, 'sig', .25); yur(a, 6.2, 5); a(7.5, 'hir1', .4); a(9.7, 'hir2', .45); a(13.7, 'splat', .25); a(13.8, 'hir1', .5, .9); yur(a, 15.2, 4); a(16.3, 'urk', .3); a(19.2, 'hir2', .5, .9); }
      { const a = sc('savas'); SP_BIC.forEach((t, i) => { a(t, 'savur', .5); a(t + .1, 'kilic', .3); a(t + .16, i % 2 ? 'sap2' : 'tak2', .4); }); a(.9, 'hir1', .5); a(3.1, 'hir2', .45, 1.1); [6.1, 8.4, 10.7].forEach((t, i) => { a(t, 'bez2', .3); a(t + .45, i === 2 ? 'hisirti' : 'slosh', .45); a(t + .5, 'clang', .2, 1.2); }); for (let t = SP_TUZ[0] + .8; t < SP_TUZ[1]; t += .16) a(t, 'tik' in SP_ASSETS.snd ? 'tik' : 'tikla', .08, 1.6); a(19.3, 'sap2', .5); a(19.6, 'clang', .45, .8); a(20.5, 'puf', .8); a(20.7, 'kizart', .35); a(23.2, 'urk', .25); a(25.9, 'bez1', .25); a(34.6, 'alarm', .2); yur(a, 34.4, 6); a(34.5, 'scream1', .3, 1); }
      { const a = sc('tabak'); yur(a, 0, 5); a(1.3, 'camT', .45); a(3.0, 'kasik' in SP_ASSETS.snd ? 'kasik' : 'camT', .3, 1.3); a(8.9, 'hir1', .6); a(9.9, 'hir2', .5, .9); a(10.7, 'sap', .5); a(10.85, 'cam', .45); a(11.0, 'gasp2', .4, .9); yur(a, 11.9, 6); a(13.2, 'savur', .5); a(13.35, 'sap2', .6); a(13.9, 'splat', .45); a(14.6, 'bez2', .4); a(16.1, 'sig', .2); }
      { const a = sc('sapka'); a(2.1, 'bez1', .6, .9); a(2.5, 'cik', .55); a(2.6, 'gasp', .4); a(2.65, 'gasp2', .35, .9); yur(a, 9.3, 3); a(12.2, 'ohh', .35); }
      { const a = sc('ters'); a(7.1, 'hisirti', .4); a(7.5, 'yaz2', .6); a(9.0, 'ping', .3); [14.6, 16.1, 17.6].forEach((t, i) => { a(t, 'yaz' + (1 + i), .6); a(t + .7, 'cam', .35, 1.1); a(t + .68, 'yanlis', .2); }); a(21.6, 'vur', .6); a(23.0, 'urk', .3); a(27.6, 'sig', .3, .9); }
      { const a = sc('yumurta'); a(2.2, 'cat1', .45, 1.1); a(2.45, 'kizart', .2); a(4.7, 'camT', .3); a(7.3, 'cik', .3); a(11.4, 'cik', .3, 1.1); a(15.0, 'yaz1', .6); a(15.8, 'ding', .5); a(17.0, 'ohh', .25); a(23.4, 'pop', .4); a(23.5, 'gul1', .3); a(26.0, 'hir1', .3, 1.1); a(26.5, 'pop', .35, .9); }
    },
    score: (I) => {
      const { pad, riser, drop, heart, sub, pluck, kick } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('giris'); drop(o(9.5), .6, 1.1); pad(o(10.8), [31, 38, 43], 3.6, .03); drop(o(10.9), .9, 1.6); for (const [i, n] of [60, 64, 67].entries()) pluck(o(15 + i * .14), n, .16, .6); }
      { const o = K('malzeme'); pad(o(6.8), [36, 42], 6.8, .02); for (let t = 15.9; t < 20; t += 1) { sub(o(t), 33, .25, .5); pluck(o(t + .5), 57 + (t % 2 ? 0 : 1), .1, .5); } riser(o(18.9), 1.45); }
      { const o = K('savas'); drop(o(0), .9, 1.4); riser(o(12), 1); drop(o(20.5), .8, 1.4); for (let t = 23.9; t < 34.2; t += 1) pluck(o(t), Math.round(t) % 2 ? 48 : 43, .14, .5); }
      { const o = K('tabak'); for (let t = 2.6; t < 7.4; t += 1) heart(o(t), .6); pad(o(2.6), [33, 40], 5, .018); drop(o(9), .8, 1.3); riser(o(12), 1.2); drop(o(13.3), .9, 1.6); }
      { const o = K('sapka'); pad(o(4.3), [45, 52, 57], 5, .02); pad(o(9.2), [33, 39], 2.2, .03); drop(o(11.4), .5, 1); pad(o(11.5), [48, 55, 60, 64], 4, .028); }
      { const o = K('ters'); pad(o(0), [40, 47, 52], 7, .018); for (let t = 7; t < 14; t += 1) pluck(o(t), 64 - (Math.round(t) % 3) * 2, .09, .6); drop(o(14.5), .6, 1); riser(o(20.2), 1.4); drop(o(21.6), 1, 1.8); kick(o(26), .5); }
      { const o = K('yumurta'); for (const [i, n] of [72, 76, 79, 84].entries()) pluck(o(23.5 + i * .11), n, .18, .9); for (const [i, n] of [60, 64, 67, 72].entries()) pluck(o(26.5 + i * .16), n, .15, .8); }
    },
  };
};
