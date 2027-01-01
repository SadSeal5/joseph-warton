'use strict';
/* Tek Tanık: müzik değil, bip. Oyunun bomba sesi (items/timer.ogg) ilk saniyeden beri masanın altından gelir, dedektif onu saat sanır; aralık filmin başından patlamaya kadar kısalır.
   Patlamadan sonra uzun sessizlik; aynı bip bu kez sandalyenin altından başlar. Bip anları (TN_BIP) filmle ortaktır: masanın altındaki kırmızı ışık onlarla yanar. */
const TN_S = [['oda', 23.6], ['ifade', 20.6], ['kalem', 20.2], ['duvar', 20], ['yemin', 11.6], ['son', 29.4], ['bit', 3.4]];
const TN_T = {}; { let a = 0; for (const [id, d] of TN_S) { TN_T[id] = a; a += d; } }
const TN_PAT = TN_T.yemin + 10.2, TN_BIP = [], TN_BIP2 = [];
for (let t = 0.9; t < TN_T.yemin - 0.1;) { TN_BIP.push(t); t += 1.9 - 1.45 * Math.pow(t / TN_T.yemin, 1.7); }
for (const t of [0.2, 1.1, 2.0, 2.9, 5.0, 6.0, 9.2]) TN_BIP.push(TN_T.yemin + t);
for (let t = 12.6, d = 1.3; t < 29.3; t += d, d = Math.max(0.28, d * 0.94)) TN_BIP2.push(TN_T.son + t);
const TN_SES = ({ calgi }) => {
  const T = TN_T, SON = T.bit + 3.3;
  return {
    snd: TN_ASSETS.snd, kazanc: .95,
    loops: [['amb', .3, 0, TN_PAT, TN_PAT + .02], ['karanlik', .13, T.son + 1.4, SON - .5, SON]],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r), kalem = (a, t0, t1) => { for (let t = t0, i = 0; t < t1; t += .34 + (i % 3) * .07, i++) a(t, 'kagitB', .2, 1.5 + (i % 4) * .12); };
      TN_BIP.forEach((t) => add(t, 'bomb', .6 + .35 * t / TN_PAT, 1)); TN_BIP2.forEach((t, i) => add(t, 'bomb', .6 + .02 * i, 1.06));
      { const a = sc('oda'); a(.5, 'flicker', .4); a(4.6, 'creak', .16, .9); a(12.1, 'klik', .6, 1); a(12.35, 'kayO', .6); a(18.7, 'kagitA', .5); a(21.9, 'hisirti', .2, 1.1); }
      { const a = sc('ifade'); a(.5, 'hisirti', .3); kalem(a, 4.4, 6.4); a(9.3, 'hisirti', .35); a(11.4, 'creak', .2, .8); kalem(a, 13.6, 15.2); a(18.8, 'sig', .18, 1.05); }
      { const a = sc('kalem'); a(.9, 'kagitA', .6); a(1.3, 'birakS', .2, 1.5); a(3.2, 'kalemT', .6, .9); a(5.3, 'kalemT', .5, 1.3); kalem(a, 7.1, 10.4); a(10.9, 'kagitY', .6); a(18.9, 'sig', .22, .95); }
      { const a = sc('duvar'); [.7, 1.2, 1.7, 2.2].forEach((t, i) => a(t, 'vur', .3, 1.1 + (i % 2) * .1)); a(4.5, 'hisirti', .3, .8); a(5.45, 'cam1', .7, 1); a(12.3, 'panoD', .5, 1.1); a(15.1, 'creak', .16, .7); }
      { const a = sc('yemin'); [0, .8, 1.6, 2.2].forEach((t) => a(t, 'kalpS', .8)); a(1.7, 'sig', .28, 1); a(9.25, 'klik', .7, .8); add(TN_PAT, 'pat', .5, .85); add(TN_PAT + .03, 'pat2', .45, .8); add(TN_PAT + .4, 'enk', .2, .8); }
      { const a = sc('son'); a(.1, 'patU', .35, .7); a(3.2, 'enk', .1, .7); kalem(a, 10.4, 12); a(20.9, 'creak', .22, .9); kalem(a, 23.2, 24.9); [26.2, 26.75, 27.3].forEach((t, i) => a(t, 'vur', .34, 1.1 + (i % 2) * .1)); }
    },
    score: (I) => {
      const { pad, riser, drop } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('oda'); pad(o(4.6), [33, 40], 10, .016); pad(o(15), [31, 38], 8, .016); }
      { const o = K('ifade'); pad(o(0), [33, 40, 43], 10, .018); pad(o(10.6), [32, 39, 44], 9.6, .02); }
      { const o = K('kalem'); pad(o(6.8), [33, 40, 48], 6, .016); pad(o(13.4), [31, 38, 46], 6.4, .02); }
      { const o = K('duvar'); pad(o(6.5), [33, 40, 45], 8, .022); riser(o(14.9), 4.9); }
    },
  };
};
