'use strict';
/* Nanites: müziğin ve esprinin kayıtları internetten gelir (src/nanites/sesler.json → tools/internet_ses.py → NN_NET), efektlerin kalanı oyundan (NN_ASSETS.snd).
   Kural: müzik hep bir cümlenin ya da darbenin ortasında kesilir; espri, kesilen müziğin yerine gelen tek sestir (boru, keman, cırcır böceği, kalabalık).
   Sahne süreleri (NN_S) filmle ortaktır; buradaki zamanlar sahne içi saniyedir (a = sahne, s = an) ve src/nanites/film.js ile aynı anlardır. */
const NN_S = [['vurus', 13.3], ['nanites', 10.6], ['top', 11.9], ['jojo', 13.2], ['kirik', 11.2], ['nutuk', 19.6], ['jenerik', 11.7], ['ian', 8.7], ['kalp', 14.0], ['kapi', 13.2]];
const NN_SES = ({ calgi }) => {
  const T = {}; { let a = 0; for (const [id, d] of NN_S) { T[id] = a; a += d; } }
  const M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - 0.03, T[sc] + a + sure];      // müzik: bir kez çalar, sonunda keskin kesilir
  return {
    snd: { ...NN_ASSETS.snd, ...NN_NET }, kazanc: .9,
    loops: [
      ['amb', .2, 0, 123, 127.2], ['ates', .16, 0, 54.8, 55], ['ates', .16, T.nutuk, 126, 127.2],
      ['siren', .13, .2, 6.6, 6.8],
      M('mMetal', .9, 'nanites', 2.3, 17.85),                                  // NANITES: gitar o kelimeyle girer, tekmeyle kesilir
      M('mYuru', .66, 'jojo', 2.0, 13.35),                                      // yürüyüş: koro 11,0'da patlar, kılıç kırılmadan hemen önce kesilir
      M('mPhonk', .85, 'kirik', 6.3, 4.9), M('mVatan', .76, 'nutuk', 2.0, 10.92), M('mOrdek', .74, 'jenerik', 1.25, 4.83),
      M('mMetal2', .85, 'ian', 6.55, 3.65), M('mAgir', .8, 'kalp', 1.5, 2.38), M('mMetal3', .85, 'kalp', 3.9, 1.1),
    ],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r);
      { const a = sc('vurus'), H = [6.9, 7.2, 7.5, 7.76, 8.0, 8.5];
        a(.95, 'isin', .45, .8); a(1.0, 'kinN', .45); a(5.45, 'sav', .3, .8); a(6.5, 'vinn', .45, 1.2);
        H.forEach((h, i) => { a(h - .07, 'iska', .35, .85 + .05 * i); a(h, ['clang', 'parry', 'blok', 'parry2', 'clang', 'kilicA'][i], [.5, .5, .5, .5, .5, .75][i], [.9, .9, .85, .95, .8, .9][i]); a(h, 'del', .3, .8); });
        a(8.5, 'darbe', .3, 1); a(9.05, 'cirik', .34); a(10.55, 'hisirti', .5); a(11.35, 'sig', .25, .85); }
      { const a = sc('nanites');
        a(1.15, 'ting', .3); a(1.5, 'vinn', .5, .9); a(2.3, 'patla', .75); a(2.3, 'vine', .8); a(2.32, 'hisirti', .6, .8); a(2.45, 'celik2', .6); a(2.9, 'celik', .5, .9); a(3.5, 'celik', .35, .8);
        a(8.8, 'vinn', .6, 1.4); a(9.1, 'yum3', .85, .85); a(9.1, 'sopa', .6, .8); a(9.52, 'smash', .6, .85); a(9.54, 'patla', .35, 1.15); a(9.75, 'clang', .3, .7); }
      { const a = sc('top');
        a(4.1, 'hisirti', .35, .8); a(9.0, 'agir', .4, 1); a(9.28, 'agir', .45, 1.05); a(9.4, 'vinn', .4, 1.5);
        a(9.55, 'sopa', 1); a(9.55, 'homerun', .5, .9); a(9.6, 'vinn', .6); a(9.75, 'kalabalik', .85); a(10.4, 'smash', .75, .8); a(10.4, 'cam2', .35, .85); a(10.42, 'patla', .45); a(11.05, 'govde', .55); }
      { const a = sc('jojo');
        a(.3, 'hisirti', .4, .8); a(.75, 'kinN', .4); a(1.9, 'vine', .5, .9); a(3.62, 'vine', .3, 1.1);
        for (let t = 5.5; t < 12.5; t += .62) { a(t, 'step' + (1 + (Math.round(t * 10) % 5)), .55, .85); if (t > 8.9) a(t + .1, 'agir', .42, .85); } }
      { const a = sc('kirik');
        for (let i = 0; i < 11; i++) { a(i * .2 + .02, 'iska', .22, .9 + .04 * (i % 4)); a(i * .2 + .06, ['clang', 'parry', 'blok', 'parry2'][i % 4], .42, .8 + .05 * (i % 5)); }
        a(2.25, 'vinn', .4, 1.5); a(2.55, 'kilicA', .7); a(2.55, 'camkir', .8); a(2.57, 'vine', .5); a(4.28, 'boru', .7); a(4.5, 'keman', .55);
        a(6.28, 'vine', .9); a(7.8, 'ting', .45); }
      { const a = sc('nutuk');
        a(.2, 'hisirti', .45, .8); a(.45, 'kin', .4, .7); a(.5, 'urk', .3, .85); a(4.2, 'kartal', .5); a(9.95, 'yum1', .25, .8); a(10.9, 'yum1', .28, .8); a(11.85, 'yum1', .3, .8); a(11.9, 'kartal', .6, .95);
        a(12.9, 'plak', .7); a(14.8, 'vine', .55, 1.05); a(15.42, 'vine', .6, 1); a(16.0, 'vine', .8, .9); a(18.4, 'sig', .25, .85); }
      { const a = sc('jenerik');
        a(.1, 'vinn', .6, .8); a(1.25, 'vine', .35, 1.1); a(4.9, 'hisirti', .35, .8); a(5.9, 'vinn', .6, 1.4);
        a(6.08, 'plak', .8); a(6.08, 'camkir', 1); a(6.08, 'yum3', .8, .8); a(6.2, 'cam2', .35, .85); a(7.12, 'vinn', .6, 1.6); a(7.22, 'yum2', .8, .8); a(7.38, 'patla', .9); a(7.38, 'smash', .6, .75); a(7.4, 'govde', .6); a(8.1, 'clang', .18, .7); }
      { const a = sc('ian');
        a(.5, 'doorO', .6); a(.95, 'darbe', .35, 1.05); for (let t = 1.35; t < 2.8; t += .24) a(t, 'step3', .25, 1.1); a(2.0, 'hav', .6); a(3.0, 'vine', .35, 1.1); a(3.3, 'doorO', .35, .9);
        a(5.15, 'hav', .5, 1); a(5.3, 'vinn', .55, 1); for (let i = 0; i < 4; i++) a(5.5 + i * .27, 'iska', .25, .8 + i * .05); a(6.55, 'kinN', .8); a(6.55, 'darbe', .4); }
      { const a = sc('kalp');
        a(.3, 'agir', .5, 1); a(.6, 'agir', .5, 1.05); a(.9, 'agir', .5, 1.1); a(1.35, 'vinn', .7, .7);
        [1.7, 1.95, 2.2, 2.42, 2.62, 2.8, 2.96, 3.1, 3.24, 3.38].forEach((t, i) => { a(t, 'rapier', .42, .62 + .02 * i); a(t + .03, 'del', .28, .6); });
        a(3.9, 'patla', .8); a(3.9, 'celik2', .5, .8); a(3.92, 'camkir', .4, .7); a(5.0, 'yum2', .6, .7); a(5.0, 'et', .9); a(5.1, 'kan1', .4, .8); a(6.25, 'kopar', .55, .85); a(6.3, 'et', 1, .8); a(6.35, 'saskin', .6);
        for (let t = 6.9; t < 8.95; t += .68) a(t, 'kalpS', .8); a(9.0, 'et', 1, .75); a(9.0, 'splat', .5, .8); a(9.02, 'vine', .75, .85); a(10.5, 'govde', .8); a(10.52, 'agir', .4, .7); }
      { const a = sc('kapi');
        for (const t of [.2, .55, .9, 1.25]) a(t, 'step2', .35, .9); a(1.9, 'red', .95); a(3.0, 'red', .95); a(3.55, 'cirik', .55); for (const t of [5.2, 5.6, 6.0, 7.95, 8.3, 8.65]) a(t, 'step4', .35, .9);
        a(6.85, 'hisirti', .4); a(6.95, 'ting', .28); a(9.2, 'bip', .35); a(9.35, 'doorO', .7); a(9.95, 'mVatan2', .75); for (const t of [10.9, 11.3, 11.7]) a(t, 'step1', .3, .9); }
    },
    score: (I) => {
      const { kick, sub, pad, pluck, bell, riser, drop, badum, heart } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('vurus'); pad(o(.3), [33, 40, 45], 6.4, .03); for (let t = 1; t < 6.3; t += .8) { sub(o(t), 33, .5, .3); pluck(o(t), 33, .14, .5); } badum(o(4.1), .5); riser(o(5.6), 1.25); [6.9, 7.2, 7.5, 7.76, 8.0].forEach((h, i) => { kick(o(h), .8); pluck(o(h), 45 + i, .2, .2); }); drop(o(8.5), 1.1, 1.8); pad(o(11.1), [32, 39], 2.2, .02); }
      { const o = K('nanites'); pad(o(0), [33, 40, 46], 2.25, .034); badum(o(.6), .7); riser(o(1.0), 1.3); drop(o(2.3), 1.2, 1.8); drop(o(9.1), .8, .9); }
      { const o = K('top'); riser(o(8.3), 1.25); drop(o(9.55), 1.1, 1.2); drop(o(10.4), 1, 1.4); }
      { const o = K('jojo'); pad(o(0), [33, 39, 45], 2.4, .03); drop(o(1.9), .7, 1.2); drop(o(11.0), .9, 1.6); }
      { const o = K('kirik'); drop(o(2.55), 1.1, 1.9); drop(o(6.3), 1, 1.4); }
      { const o = K('nutuk'); drop(o(.45), .6, 1); pad(o(13.2), [45, 51], 1.6, .018); [14.8, 15.42, 16.0].forEach((t) => kick(o(t), .9)); pad(o(16.8), [33, 40], 2.6, .024); }
      { const o = K('jenerik'); riser(o(.05), 1.18); drop(o(6.08), .9, 1.2); drop(o(7.38), 1.25, 2); pad(o(8.4), [33, 40, 44], 3.2, .028); }
      { const o = K('ian'); pad(o(.1), [33, 40], 2.6, .024); [[1.1, 57], [1.5, 60], [1.9, 64], [3.9, 52], [4.3, 51], [4.7, 50]].forEach(([t, m]) => bell(o(t), m, .18)); riser(o(5.25), 1.3); drop(o(6.55), .9, 1.4); }
      { const o = K('kalp'); drop(o(1.5), 1, 2.2); drop(o(3.9), 1.1, 1.3); drop(o(5.0), .9, 1.6); riser(o(5.3), 1.0); drop(o(6.3), 1, 2); pad(o(6.5), [33, 39, 44], 2.5, .03); drop(o(9.0), 1.1, 2); pad(o(11), [32, 39, 44], 3.2, .024); [[11.2, 56], [11.9, 52], [12.6, 51]].forEach(([t, m]) => bell(o(t), m, .14)); heart(o(13.3), .5); }
      { const o = K('kapi'); pad(o(5.1), [33, 40], 2.4, .02); riser(o(8.4), .95); }
    },
  };
};
