'use strict';
/* Son Pizza: ağır bir mafya valsi (özgün ezgi; kontrbas, mandolin titremesi, fırça). Kavga boyunca hiç bozulmaz, yalnız Galen düşünce susar.
   Mely'nin paspası her sahnede arkadan duyulur. Kalıplar: src/film25/ses.js */
const PZ_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { kargo: 0, muh: 20, masa: 46, kavga: 76, sessiz: 108, son: 126 }, EK = { amb: 1 };
  const paspas = (add, a, b, v = .1) => { for (let t = a, i = 0; t < b; t += 1.2, i++) { add(t, 'viyk' + (i % 2 ? 2 : ''), v * .55, .8 + (i % 3) * .06); add(t + .3, i % 2 ? 'su1' : 'su2', v, 1.1); } };
  const vur = (add, t, s, r = 1) => { add(t - .16, 'bilem', .16, 1.4); add(t, s, .5, r); add(t + .01, 'yumruk', .4, .9); };
  const EF = {
    kargo(add, steps) {
      add(.3, 'lever', .3, .8); add(4.55, 'kilit', .25); add(4.6, 'karD', .4, .9); add(9.3, 'karR', .15); steps(7.5, 9, .3, .3); steps(7.9, 9.6, .33, .3); paspas(add, 1, 19, .07);
      add(9.65, 'kagitK', .35); add(12.3, 'clang', .4, .8); add(12.3, 'levD', .4); add(12.9, 'clang', .45, .75); add(12.9, 'levD', .4, .9); add(12.6, 'gasp2', .2); add(14, 'kagitK', .3, .8); add(15.4, 'karP', .45); add(16, 'karR', .35); steps(17.7, 19.9, .32, .3); steps(17.8, 19.9, .35, .25); add(19.3, 'sig', .2); },
    muh(add, steps) {
      for (const [t, r] of [[.3, .9], [.8, 1.05], [1.3, .85]]) { add(t, 'tslam', .3, r); add(t + .04, 'hisirti', .2); } paspas(add, .5, 25.5, .06); add(5.2, 'levA', .2); steps(8.9, 9.8, .3, .28); add(8.95, 'karP', .4); add(10.1, 'mum', .25, .7); for (let i = 0; i < 6; i++) add(10.6 + i * .8, 'sparks', .06 + i * .03, .8 + i * .08);
      for (let i = 0; i < 5; i++) add(11.4 + i * .8 - i * i * .05, 'tik', .18 + i * .04, 1 + i * .06); add(15, 'ding', .6, 1.4); steps(15.9, 17, .3, .28); add(15.7, 'karR', .3); for (const t of [17.2, 17.5, 17.8]) add(t, 'tikla', .55, .7); add(17.5, 'levA', .35); add(17.45, 'gasp', .2); add(18.1, 'kagitK', .5); add(18.4, 'hisirti', .15, 1.4); add(20.2, 'kagitK', .4, .85); add(23.2, 'sig', .22); },
    masa(add) {
      paspas(add, .6, 24, .07); add(1.2, 'cup', .2); add(2.6, 'ic', .18); add(3.8, 'cup', .16, .9); add(7.3, 'sig', .2, .8); add(9.1, 'mum', .14); add(12.2, 'creak', .16, .8); add(15.4, 'cup', .3, .8); add(17.05, 'creak', .22, .9); add(18.7, 'creak', .14, 1.2); add(19.4, 'gasp2', .18); for (const t of [24.6, 24.66, 24.72, 24.8]) add(t, 'creak', .12, 1 + (t - 24.6) * 2); for (let t = 25; t < 29.8; t += 1) add(t, 'tik', .16); add(28.6, 'viyk', .2, .9); },
    kavga(add, steps) {
      add(.45, 'flicker', .35); add(1, 'lever', .5); add(1.02, 'buzz', .16, .6); add(1.6, 'karR', .4); add(2.1, 'karP', .3); steps(1.7, 2.6, .24, .2); add(2.9, 'karD', .35); add(3.3, 'zipA', .7); add(4.6, 'sig', .2, .8); add(5.4, 'lever', .5, 1.1); add(5.42, 'flicker', .3); add(5.55, 'gasp', .3); add(6, 'zipK', .6);
      add(7.86, 'levA', .5, 1.2); add(8.46, 'bilem', .5, .8); add(9.06, 'clang', .3, 1.4); add(9.1, 'bilem', .25, .7); add(9.66, 'levA', .5, .8); add(9.7, 'cop', .35); add(9.78, 'duvar', .25, 1.3); paspas(add, 10.6, 28, .06);
      for (const t of [12.1, 13.5, 14.2, 16.2, 17.9]) { add(t, 'sicrat', .22, 1.1); add(t + .9, 'step2', .4); } vur(add, 13, 'boru'); add(13, 'karR', .4); add(14, 'fall', .4); vur(add, 15.8, 'sopa', .9); add(16.8, 'fall', .4, .9); add(17.8, 'duvar', .5, .8); add(17.82, 'karD', .5, 1.2); vur(add, 18, 'boru', .8); add(19, 'fall', .4, 1.1);
      vur(add, 19.8, 'boru', 1.1); add(19.82, 'karD', .5); add(20.8, 'fall', .45, .8); add(21.5, 'gasp2', .2); vur(add, 22.6, 'boru', .9); add(22.62, 'karR', .4); add(22.7, 'urk', .3); add(23.6, 'karD', .55, .9); add(23.6, 'fall', .4); for (let i = 0; i < 9; i++) add(20.2 + i * .6, 'hisirti', .05, 1.6 - i * .05);
      add(25.6, 'bonk', .7, .8); add(25.62, 'clang', .45, .7); add(26.4, 'levD', .3); add(26.6, 'fall', .45); add(27.4, 'sig', .16); add(28.2, 'bonk', .8); add(28.24, 'tslam', .4); add(28.65, 'fall', .5, .8); add(28.8, 'clang', .25, .8); add(29.4, 'cup', .2, .8); add(29.7, 'cup', .12, .9); },
    sessiz(add, steps) {
      add(1.2, 'creak', .14, .7); for (const t of [2.4, 3.2, 3.9]) add(t, 'creak', .22, 1.3); add(2.7, 'slosh', .45); paspas(add, 3.4, 11.6, .26); steps(4.4, 11.6, .8, .16); add(8.1, 'click', .3, .7); add(8.15, 'tslam', .16, 1.5); add(6.4, 'slosh', .3, 1.1); add(11.8, 'viyk', .3, .7); add(16, 'gasp2', .12, 1.2); },
    son(add, steps) {
      add(.7, 'karR', .4); add(1.6, 'karA', .7); add(1.7, 'mum', .2, .6); add(3, 'ohh', .14, 1.3); add(5.05, 'click', .2, .7); add(5.4, 'splat', .16, 1.6); steps(6.6, 7.2, .3, .3); add(7.4, 'gasp2', .12, 1.3); add(8.2, 'slip', .8); add(8.25, 'karR', .4); add(9.15, 'fall', .6); add(9.2, 'slosh', .3); add(9.5, 'gasp', .22, .9); add(10, 'gasp2', .2, .8);
      for (let i = 0; i < 8; i++) add(8.8 + i * .57, 'hisirti', .06, 1.7 - i * .06); add(12, 'splat', .35, 1.4); add(13.4, 'splat', .95, .8); add(13.42, 'su1', .5, .7); add(14.4, 'ohh', .16, .8); add(18.9, 'sig', .22, .8); add(20.9, 'creak', .16, 1.2); steps(21.4, 22.6, .32, .32); add(22.1, 'viyk', .2); for (let i = 0; i < 6; i++) { add(23.2 + i * .4, 'viyk' + (i % 2 ? 2 : ''), .26, .85 + i * .03); add(23.3 + i * .4, 'su' + (1 + i % 2), .4); } add(25.6, 'ding', .4, 1.6); },
  };
  const DONGU = { kargo: [['amb', .24, 0, 19.2, 19.9], ['bant', .22, .3, 4.5, 4.8]], muh: [['amb', .28, 0, 25, 25.8]], masa: [['amb', .1, 0, 29.4, 30]], kavga: [['amb', .12, 0, 31.4, 32]], sessiz: [['amb', .16, 0, 17.6, 18]], son: [['amb', .13, 0, 28, 29.6]] };
  // Vals: ölçü 2,1 sn (3 vuruş). Bas vuruşta, mandolin iki ve üçte, ezgi titreyerek üstte
  const V = .7, AK = [[38, 57, 62, 65], [34, 58, 62, 65], [31, 58, 62, 67], [33, 57, 61, 64], [38, 57, 62, 65], [36, 57, 60, 65], [34, 55, 58, 64], [33, 55, 61, 64]];
  const EZ = [[[0, 69, 2], [2, 74, 1]], [[0, 77, 1.5], [1.5, 76, .5], [2, 74, 1]], [[0, 70, 2.5]], [[0, 73, 1], [1, 76, 1], [2, 69, 1]], [[0, 74, 2], [2, 69, 1]], [[0, 72, 1.5], [1.5, 70, .5], [2, 69, 1]], [[0, 67, 1], [1, 70, 1], [2, 76, 1]], [[0, 73, 1], [1, 69, 2]]];
  const vals = (I, a, b, o = {}) => { const g = o.g ?? 1, v = o.v || V; for (let m = 0; a + m * 3 * v < b - .05; m++) { const t = a + m * 3 * v, i = (m + (o.m || 0)) % 8, c = AK[i], son = (x) => x < b - .05;
    I.pluck(t, c[0], .3 * g, .9); if (m % 2 && son(t + 2 * v)) I.pluck(t + 2 * v, c[0] + 7, .16 * g, .5); if (o.pad !== 0) I.pad(t, c.slice(1), 3 * v + .3, .014 * g);
    if (o.eslik !== 0) for (const q of [1, 2]) if (son(t + q * v)) { c.slice(1).forEach((n, j) => I.pluck(t + q * v + j * .018, n, .055 * g, .28)); if (o.firca) I.hat(t + q * v, .1 * g, .09); } if (o.firca) { I.kick(t, .26 * g); I.hat(t + 2.5 * v, .05 * g, .05); }
    if (o.ezgi !== 0) for (const [q, n, L] of EZ[i]) { const s = L * v, d = .0875; for (let x = 0; x < s - .04; x += d) if (son(t + q * v + x)) I.pluck(t + q * v + x, n + (o.k || 0), (.13 - .05 * x / s) * g * (x ? .75 : 1), .16); if (o.kutu) I.box(t + q * v, n + 12, .07 * g, s + .6); } } };
  const MZ = {
    kargo(I) { const C = calgi(I); vals(C, .2, 12, { ezgi: 0, eslik: 0, g: .8 }); vals(C, 4.4, 12.2, { m: 2, g: .55, eslik: 0, pad: 0 }); C.badum(12.3, .5); vals(C, 15.4, 20, { m: 4, g: .9 }); },
    muh(I) { const C = calgi(I); C.sinsi(.3, 8.6, 5, .2); C.pad(9.4, [50, 57, 62, 65], 5.6, .03); C.nabiz(9.8, 15, .9, .3, .8); C.riser(11.4, 3.6); C.cinla(15.05, [74, 77, 81], .1, .14, 2); C.badum(17.5, .5); vals(C, 20, 26, { m: 4, g: .85, firca: 1 }); },
    masa(I) { const C = calgi(I); vals(C, .1, 23.1, { firca: 1, g: 1.2 }); C.dus(24.4, [50, 49, 38], .35, .16); },
    kavga(I) { const C = calgi(I); [[3.5, 62], [4.2, 65], [4.9, 69]].forEach(([t, n]) => C.pluck(t, n, .16, .9)); C.riser(4, 1.4); C.drop(5.45, .6, 1.4); vals(C, 6, 28.2, { firca: 1, g: 1.1 }); C.dus(28.7, [57, 53, 50], .3, .16); C.pluck(29.9, 38, .22, 1.4); },
    sessiz(I) { const C = calgi(I); vals(C, 13.4, 17.6, { eslik: 0, ezgi: 0, g: .5, m: 6 }); C.riser(15, 3); },
    son(I) { const C = calgi(I), { pad, box, cinla } = C; cinla(1.6, [74, 77, 81, 86], .09, .16, 2.6); [[1.7, [50, 57, 62, 66]], [3.8, [55, 59, 62, 67]], [5.9, [57, 61, 64, 69]]].forEach(([t, c]) => pad(t, c, 2.4, .045)); [[1.8, 78], [2.5, 81], [3.2, 86], [3.9, 83], [4.6, 81], [5.3, 78], [6, 79], [6.7, 76], [7.4, 81]].forEach(([t, n]) => box(t, n, .13, 1.8));
      C.riser(6.6, 1.5); C.drop(8.3, .6, 1.6); vals(C, 9.2, 13.35, { v: .7, m: 0, g: 1.1, kutu: 1, firca: 1 }); vals(C, 20.9, 25.5, { m: 6, g: .6, eslik: 0 }); vals(C, 25.8, 28, { m: 0, g: .9, kutu: 1 }); [38, 57, 62, 65, 69].forEach((n, i) => C.pluck(28 + i * .05, n, .16, 1.6)); },
  };
  return {
    snd: PZ_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
