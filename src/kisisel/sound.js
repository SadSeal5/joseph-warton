'use strict';
/* Kişisel Değil: müzik internetten (src/kisisel/sesler.json → tools/internet_ses.py → KD_NET), kılıç ve büyü sesleri çoğunlukla oyundan (KD_ASSETS.snd).
   Kural: düelloda gitar ilk kılıç temasıyla girer ve bütün vuruşlar onun vuruşundadır (180 vuruş/dk, KD_VUR üçte bir saniyelik ızgaradadır); son hamlede müzik yoktur, yalnız rüzgâr ve kalp duyulur.
   Sahne süreleri (KD_S) ve vuruşlar (KD_VUR) filmle ortaktır; buradaki zamanlar sahne içi saniyedir. */
const KD_S = [['ufuk', 15], ['gorev', 9.6], ['kusan', 25.8], ['okul', 26.8], ['dans', 20.2], ['isin', 15.6], ['kaya', 10.4], ['son', 15.4], ['veda', 22.6], ['iki', 14.4]];
const KD_VUR = [[8, 'n', 1.6], [10, 'b'], [11, 'n'], [12, 'n'], [14, 'b'], [15, 'n'], [16, 'b', 1.3], [18, 'n'], [19, 'b'], [20, 'n'], [21, 'b'], [22, 'n'], [23, 'b'], [28, 'n', 1.4], [29, 'b'], [30, 'n'], [32, 'b', 1.5], [44, 'n', 1.3], [45, 'b'], [46, 'n'], [47, 'b'], [48, 'n', 1.3], [49, 'b'], [50, 'n'], [51, 'b'], [52, 'n'], [52.5, 'b'], [53, 'n'], [53.5, 'b'], [54, 'n'], [54.5, 'b'], [56, 'n', 2]].map(([v, k, g]) => [v / 3, k, g]);
const KD_SES = ({ calgi }) => {
  const T = {}; { let a = 0; for (const [id, d] of KD_S) { T[id] = a; a += d; } }
  const M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - 0.03, T[sc] + a + sure];      // müzik: bir kez çalar, sonunda keskin kesilir
  const LAV = [[0, T.okul + 2.6], [T.okul + 20.5, T.isin + 10.8], [T.isin + 12.4, T.iki - .1]];
  return {
    snd: { ...KD_ASSETS.snd, ...KD_NET }, kazanc: .9,
    loops: [
      ...LAV.map(([a, b]) => ['ruzgarN', .36, a, b - .1, b]), ['ruzgarN', .55, T.son, T.son + 15, T.son + 15.4], ['ates', .1, 0, T.okul + 2.5, T.okul + 2.6], ['ates', .1, T.okul + 20.5, T.iki - .6, T.iki], ['ates', .3, T.okul + 11.2, T.okul + 13.85, T.okul + 13.9], ['ari', .22, T.okul + 11.2, T.okul + 13.85, T.okul + 13.9],
      M('mAcilis', .62, 'ufuk', .2, 5.78),                                       // açılış: büyücü belirince cümlenin ortasında kesilir
      M('mOkul', .62, 'okul', 2.6, 5.83), M('mOkul2', .62, 'okul', 11.2, 2.68), M('mOkul3', .62, 'okul', 16.0, 1.88),
      M('mDovus', 1.15, 'dans', 8 / 3, 7.97), M('mDovusB', 1.0, 'dans', 32 / 3, 3.97), M('mDovusC', 1.2, 'dans', 44 / 3, 4.0),
      M('mVeda', .8, 'veda', .1, 16.88), M('mIki', .75, 'iki', .2, 8.6),
    ],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r);
      const pof = (a, t, v = .5) => { a(t, 'isinD', v, 1); a(t, 'asa', v * .35, 1.05); }, blink = (a, t, v = .4, r = .9) => { a(t, 'isin', v, r); };
      { const a = sc('ufuk'); a(.5, 'flut', .22, .8); pof(a, 6.0, .6); a(6.05, 'pop', .25); a(6.45, 'hisirti', .25, .8); a(8.55, 'vinn', .2, .9); a(11.1, 'hisirti', .25, .9); a(13.5, 'hav', .5); }
      { const a = sc('gorev'); a(.32, 'hisirti', .45, 1); a(.45, 'kitap', .5); a(4.0, 'vinn', .15, .9); a(7.9, 'kitap', .4, 1.1); a(7.95, 'hisirti', .35, 1.1); }
      { const a = sc('kusan');                                                  // dökülen eşya: büyücüde de ninjanın metal tıkırtısı çıkar (kullanıcı kararı); ördek öter
        const tik = (t, i) => a(t, 'carp1', .2 + .1 * ((i * 7) % 3) / 2, 1 + ((i * 5) % 7) * .07);
        a(5.95, 'cirik', .3); [7.3, 7.95, 8.45, 8.8, 9.1, 9.35, 9.57, 9.76, 9.94, 10.1, 10.25, 10.4, 10.54, 10.67, 10.8, 10.92, 11.04, 11.16].forEach((t, i) => tik(t + .08, i));
        a(15.3, 'ting', .28, 1.1); for (let i = 0; i < 24; i++) tik(15.95 + i * .083, i); a(17.2, 'clang', .2, 1.1); a(17.9, 'clang', .15, .9); a(18.38, 'ordek', .6);
        for (let i = 0; i < 6; i++) a(21.45 + i * .21, 'kitap', .4, .9 + (i % 3) * .1); a(22.0, 'hav', .22, .8); a(22.75, 'hisirti', .5, .9); a(23.25, 'knock', .5); a(23.3, 'ting', .25); }
      { const a = sc('okul');
        a(6.5, 'asaT', .5, .8); a(8.4, 'patla', .95); a(8.42, 'scream1', .28, .95);
        for (const t of [9.75, 14.75, 18.75]) { a(t - .06, 'iska', .5, .85); a(t, 'kesN', .22, .9); } a(11.3, 'tavuk', .45, 1); a(12.9, 'tavuk', .4, 1.1); a(13.3, 'laugh', .25, 1); for (const t of [16.1, 16.6, 17.15, 17.55]) a(t, 'tavuk', .5, .9 + (t % 1) * .4); a(17.9, 'plak', .3);
        a(20.35, 'sig', .25, .85); a(25.5, 'kin', .5, .9); a(25.65, 'kin', .4, .75); }
      { const a = sc('dans'); a(1.9, 'vinn', .5, 1.1); for (let t = 2.0; t < 2.6; t += .13) a(t, 'step' + (1 + Math.round(t * 10) % 5), .35, 1.2);
        KD_VUR.forEach(([t, k, g = 1], i) => { a(t - .09, 'iska', .22, .85 + .05 * (i % 4)); a(t, ['parry', 'carp1', 'blok', 'parry2', 'carp2'][i % 5], [.5, .5, .5, .5, .42][i % 5] * Math.min(1.5, .7 + .3 * g), .88 + .04 * (i % 6)); if (g > 1.2) a(t, 'clang', .25, .8); });
        a(8.3, 'vinn', .45, 1.4); a(9.15, 'step2', .5, .8); a(10.75, 'surt', .6); a(13.0, 'surt', .45, .9); a(14.5, 'vinn', .35, 1.4); a(56 / 3, 'darbe', .5); a(56 / 3, 'patla', .3, 1.2); a(18.75, 'kayma', .35, 1.5); }
      { const a = sc('isin'), HZ = [8.3, 8.95, 9.45, 9.85, 10.15, 10.4, 10.6]; blink(a, .72, .5); blink(a, 1.0, .4, 1.1); a(1.15, 'kin', .35, 1.1); pof(a, 6.3, .5); pof(a, 6.55, .5); a(6.65, 'kin', .35, .9); a(4.5, 'cirik', .25);
        HZ.forEach((t, i) => (i % 2 ? pof(a, t, .4) : blink(a, t, .4, .9 + i * .05))); blink(a, 10.8, .4, 1.2); a(10.85, 'tavuk', .5); pof(a, 11.14, .35); blink(a, 11.65, .4, 1.25); pof(a, 11.99, .35); blink(a, 12.42, .4, 1); pof(a, 12.42, .4); pof(a, 13.86, .3); a(14.15, 'hav', .6); }
      { const a = sc('kaya'); a(2.55, 'vinn', .5, 1.1); a(3.0, 'patla', .6, .9); a(3.0, 'isinA', .4, .8); a(3.0, 'darbe', .35, 1.1); a(4.64, 'iska', .5, .8); a(4.75, 'kesN', .75, .9); a(5.5, 'kaya', .6, 1); a(6.45, 'kaya', .5, .8); a(6.6, 'kayma', .75, .85); a(9.15, 'meteor', .6, .9); a(9.15, 'govde', .6, .8); a(9.7, 'cirik', .25); }
      { const a = sc('son'); a(4.5, 'kin', .45, .8); a(5.7, 'kin', .4, .65); for (const t of [4.6, 5.55, 6.5, 7.3, 7.95]) a(t, 'kalpS', .7); a(8.36, 'vinn', .6, 1.6); a(8.5, 'kesN', .95, .8); a(8.5, 'rapier', .4, .7); a(8.52, 'darbe', .3, .8);
        a(11.33, 'ting', .35, .9); a(11.4, 'hisirti', .3, 1.1); a(12.2, 'hisirti', .3, .9); a(12.95, 'hisirti', .4, .7); a(13.3, 'clang', .3, .8); a(13.1, 'step1', .4, .7); }
      { const a = sc('veda'); a(12.5, 'clang', .15, .9); a(13.0, 'hav', .5, 1); a(15.7, 'isinD', .25, .7); a(17.0, 'zafer', .55); a(19.3, 'click', .6); for (let i = 0; i < 5; i++) a(19.5 + i * .36, 'bip', .18, .9 + i * .04); a(20.4, 'hisirti', .3, .9); }
      { const a = sc('iki'); for (const t of [.45, .8, 1.15]) a(t, 'step2', .3, .85); a(1.55, 'hisirti', .25); a(2.99, 'iska', .5, .85); a(3.05, 'kesN', .2, .9); a(5.2, 'isinA', .2, .8); a(6.34, 'iska', .45, .9); a(6.4, 'parry', .55, .9); a(6.4, 'carp1', .5, .9); a(8.5, 'bip', .4); a(8.62, 'bip', .3, 1.2); a(10.7, 'sig', .2, .9); a(12.15, 'kin', .4, .9); }
    },
    score: (I) => {
      const { kick, sub, pad, pluck, bell, riser, drop, badum, heart } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('ufuk'); drop(o(6.0), .6, 1); pad(o(6.9), [33, 40, 45], 7.6, .02); }
      { const o = K('gorev'); pad(o(.2), [33, 40, 47], 9, .024); [[6.2, 57], [6.6, 60], [7.0, 59]].forEach(([t, m]) => bell(o(t), m, .12)); }
      { const o = K('kusan'); pad(o(.1), [33, 39], 5.6, .02); [[19.9, 57], [20.3, 52]].forEach(([t, m]) => bell(o(t), m, .14)); }
      { const o = K('okul'); riser(o(1.2), 1.35); drop(o(8.42), 1.1, 1.8); pad(o(14), [33, 40], 1.9, .016); pad(o(18), [33, 40], 2.4, .018); pad(o(20.6), [33, 40, 45], 4, .024); [[22.8, 57], [23.2, 56], [23.6, 52]].forEach(([t, m]) => bell(o(t), m, .13)); pad(o(24.3), [36, 43, 48, 52], 2.4, .03); }
      { const o = K('dans'); pad(o(0), [33, 40, 45], 2.2, .03); [0, .667, 1.333, 1.667, 2.0].forEach((t, i) => kick(o(t), .5 + i * .08)); riser(o(.9), 1.72); drop(o(8 / 3), 1.1, 1.2); drop(o(56 / 3), 1.1, 1.5); heart(o(12), .3); }
      { const o = K('isin'); [8.3, 8.95, 9.45, 9.85, 10.15, 10.4, 10.6, 10.8, 11.14, 11.65, 11.99].forEach((t, i) => { kick(o(t), .6); pluck(o(t), 45 + i * 2, .2, .2); }); badum(o(12.42), .7); }
      { const o = K('kaya'); pad(o(0), [33, 40, 45, 48], 2.5, .034); drop(o(3.0), 1.1, 1.6); }
      { const o = K('son'); pad(o(4.4), [33, 40], 3.9, .016); riser(o(6.9), 1.5); drop(o(8.5), 1, 2.2); pad(o(13.3), [33, 40, 45], 2, .02); }
      { const o = K('veda'); pad(o(18.9), [33, 40, 48], 3.4, .026); }
      { const o = K('iki'); pad(o(8.2), [33, 40], 3.9, .03); drop(o(12.15), 1, 1.8); }
    },
  };
};
