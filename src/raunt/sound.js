'use strict';
/* Son Raunt: antrenman ve dövüş boks filmi gibi borularla çalar (Evening Melodrama, Take a Chance), her isabette korna öter, görünmez duvar "tok" eder.
   On ikinci rauntta kamera palyaçonun yüzüne girince bütün sesler ölür: palyaço sağırdır, yalnız kendi kalbini duyar. Ses, mimin uçtuğu yumrukla geri gelir (Reign); sessiz alkışta yalnız piyano vardır.
   RN_S sahne süreleri, RN_VUR vuruşlardır; ikisi de filmle ortaktır. Vuruş: [an, kim, poz, güç, tür]  tür: 'i' isabet, 'd' duvar, 'b' boş */
const RN_S = [['tarti', 20.8], ['antr', 27.2], ['dovus', 44.6], ['sessiz', 24.6], ['nakavt', 20.4], ['son', 27.2], ['bit', 3.4]];
const RN_T = {}; { let a = 0; for (const [id, d] of RN_S) { RN_T[id] = a; a += d; } }
const RN_VUR = {
  dovus: [[3.7, 'p', 'j', .6, 'i'], [4.3, 'm', 'j', .5, 'i'], [4.9, 'p', 'k', .7, 'i'], [5.4, 'm', 'b', .6, 'i'], [5.85, 'm', 'k', .7, 'i'], [6.7, 'p', 'u', 1.4, 'i'],
    [11.0, 'p', 'k', .9, 'd'], [11.9, 'p', 'j', .9, 'd'], [17.0, 'p', 'j', .6, 'i'], [17.5, 'm', 'j', .6, 'i'], [18.0, 'p', 'k', .7, 'i'], [18.9, 'p', 'j', .7, 'i'], [19.35, 'p', 'k', .8, 'i'], [19.8, 'p', 'j', .8, 'i'], [20.9, 'p', 'k', .9, 'i'],
    [33.0, 'm', 'k', .8, 'i'], [33.5, 'p', 'b', .8, 'i'], [34.5, 'p', 'j', .7, 'i'], [34.85, 'p', 'k', .8, 'i'], [35.5, 'm', 'u', 1.1, 'i'], [36.5, 'm', 'j', .7, 'i'], [36.85, 'm', 'k', .8, 'i'], [37.3, 'p', 'k', 1, 'i'], [39.0, 'p', 'b', .8, 'i'], [39.5, 'm', 'b', .8, 'i'], [41.4, 'p', 'k', 1.5, 'i'], [41.4, 'm', 'k', 1.5, 'i']],
  sessiz: [[2.2, 'm', 'k', 1.1, 'i']], nakavt: [[1.7, 'p', 'k', 1, 'b']],
};
const RN_KOR = [0.7, 1.2, 1.75, 2.1, 2.45], RN_TOR = [5.9, 6.35, 6.8, 7.1], RN_LAP = [9.9, 10.35, 10.8, 11.9, 12.3, 12.7, 13.05];      // antrenman: et, görünmez torba, antrenörün lapası
const RN_SES = ({ calgi }) => {
  const T = RN_T, M = (k, v, sc, a, sure) => [k, v, T[sc] + a, T[sc] + a + sure - .03, T[sc] + a + sure], SUS = T.sessiz + 4.6;
  return {
    snd: { ...RN_ASSETS.snd, ...RN_NET }, kazanc: .9,
    loops: [['amb', .5, 0, T.dovus, T.dovus + .5], ['salon', .2, .6, T.antr - .4, T.antr + .3], ['salon', .5, T.dovus, T.sessiz + 2.4, SUS], ['salon', .45, T.nakavt + 2.6, T.nakavt + 9.6, T.nakavt + 10.6], ['salon', .4, T.nakavt + 17.4, T.nakavt + 19, T.nakavt + 20.3],
      M('mAntr', .85, 'antr', 0, 23.3), M('mDovus', .7, 'dovus', 0, 10.7), M('mDovusB', .8, 'dovus', 29.9, 14.4), M('mNakavt', 1, 'nakavt', 1.0, 9.1), M('mSon', 1, 'son', 3.3, 19.4)],
    fx: (add) => {
      const sc = (id) => (t, k, v, r) => add(T[id] + t, k, v, r);
      for (const [id, L] of Object.entries(RN_VUR)) { const a = sc(id); L.forEach(([t, k, p, g, tur], i) => { a(t - .1, 'iska', .22, .8); if (tur === 'd') { a(t, 'vur', .75, .85); a(t + .01, 'torbaS', .4, .7); } if (tur === 'i') { a(t, 'yum' + (1 + i % 4), .45 * Math.min(1.6, .6 + g * .6), .9 + (i % 3) * .05); if (k === 'p' ? g > 1 : 1) a(t + .03, 'honk', .2 * Math.min(1.5, .7 + g * .4), .9 + (i % 4) * .07); } }); }
      { const a = sc('tarti'); a(.5, 'salter' in RN_ASSETS.snd ? 'salter' : 'klik', .6, .7); a(.55, 'flicker', .3); a(8.9, 'step2', .4, .8); a(9.0, 'creak', .14, 1.2); a(10.7, 'birakS', .5, .8); a(10.95, 'birakS', .5, .7); a(13.3, 'step1', .3); a(14.6, 'creak', .2, .9); a(15.5, 'creak', .22, .7); a(16.0, 'klik', .4, 1.2); a(19.9, 'kagitA', .35); }
      { const a = sc('antr'); RN_KOR.forEach((t, i) => { a(t, 'etS', .6, .9 + (i % 3) * .05); a(t + .05, 'clang', .12, 1.3); }); a(2.7, 'step2', .4); RN_TOR.forEach((t) => { a(t - .08, 'iska', .2); a(t, 'torbaS', .55, .9); }); a(7.85, 'yum3', .6, .8); a(8.35, 'fall', .5); RN_LAP.forEach((t, i) => { a(t, 'torbaS', .6, 1.1 + (i % 2) * .1); });
        for (let i = 0; i < 7; i++) a(15.0 + i * .2, 'step' + (1 + i % 3), .35, 1.1); for (let i = 0; i < 8; i++) a(16.85 + i * .45, 'step' + (1 + i % 3), .45, .9 + i * .03); a(20.6, 'cosku', .2, 1); a(23.35, 'yum2', .3, .7); a(23.75, 'fall', .8, .9); a(23.8, 'clang', .25); a(24.0, 'birakS', .4); }
      { const a = sc('dovus'); a(1.5, 'gong', .8); a(6.72, 'cosku', .5); [8.6, 9.0, 9.4, 9.8].forEach((t, i) => a(t, 'vur', .3, 1.1 + (i % 2) * .1)); a(11.05, 'hih', .3); [13.3, 13.7].forEach((t) => a(t, 'vur', .55, 1)); a(16.3, 'gong', .6); a(18.55, 'gong', .8); a(19.9, 'yuh', .8); a(21.3, 'dudukH', .22, .9); a(21.6, 'yuh', .7, .92); a(30.9, 'vur', .4, .8); a(32.3, 'gong', .7); a(41.42, 'cosku', .6); a(43.4, 'gong', .7); }
      { const a = sc('sessiz'); a(.9, 'gong', .7); a(2.25, 'cosku', .3); for (let t = 3.4, i = 0; t < 24.4; t += 1.05 + .1 * Math.min(4, i / 4), i++) a(t, 'kalpS', .55); }
      { const a = sc('nakavt'); a(.5, 'kalpS', .6); a(1.35, 'kalpS', .6); a(2.5, 'yum4', .7, .75); a(2.6, 'hih', .7); a(4.65, 'creak', .3, 1.3); a(6.4, 'fall', 1, .75); a(6.42, 'etS', .7, .6); a(6.6, 'cosku', .35); a(17.5, 'gong', .7); a(17.6, 'gong', .5); a(17.7, 'cosku', .7); }
      { const a = sc('son'); a(.5, 'kalpS', .45); a(1.5, 'kalpS', .4); a(15.6, 'hisirti', .3); a(17.7, 'hisirti', .25, .8); a(22.6, 'gul1', .3, 1); a(24.0, 'honk', .5, 1); a(24.35, 'gul2', .3, 1); a(25.6, 'vur', .5, 1); }
    },
    score: (I) => {
      const { pad, kick, riser, drop } = calgi(I), K = (id) => (t) => T[id] + t;
      { const o = K('tarti'); pad(o(.6), [33, 40, 45], 8, .02); pad(o(8.6), [31, 38], 7, .018); pad(o(15.6), [33, 40, 48], 5, .024); }
      { const o = K('dovus'); drop(o(6.72), .8, 1.2); pad(o(10.8), [33, 40], 5, .018); pad(o(23.2), [31, 38, 43], 6.5, .022); riser(o(40), 1.4); drop(o(41.4), 1, 1.6); }
      { const o = K('nakavt'); drop(o(2.5), 1, 1.8); pad(o(10.4), [33, 40], 6, .016); }
    },
  };
};
