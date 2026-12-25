'use strict';
/* Spin-off 1: Asistan bölümünün efektleri ve müziği. Motor: src/joseph/synth.js */
const FX = cues((add, steps) => {
  add(.1, 'horla', .7); add(2.45, 'horla', .6); add(.85, 'blood', .25, 1.3); steps(2.4, 3.2, .2, .16); add(3.05, 'doorO', .35);
  steps(4, 4.7, .16, .25); add(4.7, 'dolO', .6); add(5.25, 'dolC', .6); for (const [t, v] of [[5.4, .35], [5.65, .4], [5.9, .35]]) add(t, 'bonk', v, 1.6); add(6.2, 'dolO', .6, 1.05); add(6.7, 'clang', .1, 1.8);
  steps(8, 8.35, .13, .25); steps(9, 9.35, .13, .25); steps(10, 10.35, .13, .25); for (const [, , t] of DOORS) add(t, 'ret', .55);
  for (const [t, r] of [[12.5, 1.1], [13, 1.25], [13.5, 1.1], [13.75, 1.3]]) { add(t, 'telk', .4, r); add(t, 'spark1', .3, r); } add(14, 'spark3', .9, .8); add(14.35, 'spark1', .7, .8); add(14.7, 'spark3', .7, .9); add(14.1, 'urk', .5, 1.1); add(15.62, 'fall', .8); add(15.65, 'clang', .15, 1.4);
  for (const t of [19, 19.5, 20, 20.5]) { add(t, 'bang', .3, 1.3); add(t, 'coin', .25, .9); } add(20.55, 'creak', .5, 1.4); add(21, 'bang', .38, .75); add(21, 'clang', .16, .7); add(21.05, 'fall', .5); add(21.55, 'coin', .7); add(21.6, 'bonk', .35, 1.8);
  add(24.3, 'dolO', .3, 1.2); add(24.85, 'beep', .15, 1.6); steps(25.6, 26.9, .15, .35); steps(26.05, 26.4, .1, .3); add(26.5, 'dolC', .7); add(28.5, 'hapsu', 1); add(28.55, 'clang', .14, 1.2);
  for (const t of [31.2, 31.7, 32.1]) { add(t, 'telk', .4, 1.2); add(t, 'spark1', .25, 1.3); } add(32.5, 'doorO', .6); steps(33, 33.6, .16, .3); add(33.75, 'doorC', .4);
  add(40.6, 'bonk', .2, 2); add(41.5, 'blood', .2, 1.3); add(47.05, 'fall', .3, .8); add(45, 'blood', .15, 1.3); add(47.6, 'blood', .25, 1.1);
});
const LOOPS = [];

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  const seq = (f, t, L, d, ...a) => L.forEach((n, i) => n != null && f(t + i * d, n, ...a));
  const TH = [[0, 69], [.5, 72], [1, 74], [1.75, 72], [2, 69], [2.5, 67], [3, 65], [3.5, 64]], theme = (t, o, v, l, k = 1, n = 8) => TH.slice(0, n).forEach(([d, m]) => box(t + d * k, m + o, v, l));
  /* 0-4 parmak ucunda kaçış */
  seq(pluck, 0, [41, null, 48, null, 41, null, 47, null, 41, null, 48, 49, 50, null, 53, null], .25, .3, .16); for (let t = 0; t < 4; t += .5) hat(t + .25, .07, .03); seq(box, 1, [77, null, 76, null, 74, 72], .25, .08, .5);
  /* 4-12 yeni iş: zıplayan bas */
  const oom = (t, r, v = .32) => { pluck(t, r, v, .22); pluck(t + .5, r + 7, v * .8, .22); for (const d of [.25, .75]) { pluck(t + d, r + 16, v * .42, .1); pluck(t + d, r + 19, v * .42, .1); hat(t + d, .1, .035); } };
  [41, 41, 46, 48, 41, 38, 43, 48].forEach((r, i) => oom(4 + i, r)); seq(bell, 4, [77, null, 81, 84, null, 81, 77, null, 79, null, 82, 86, null, 84, 82, 79], .25, .1, .2); seq(bell, 8, [77, null, null, null, 81, null, null, null, 84, null, null, null, 82, 81, 79, 76], .25, .1, .2);
  /* 12-31 asistanın günü */
  drop(12, .7, 1); const R = [41, 41, 46, 48, 41, 38, 43, 48], groove = (t, i) => { oom(t, R[i % 8], .34); kick(t, .85); kick(t + .5, .6); clap(t + .5, .32); }, M = [[77, 81, 84, 81, 86, 84, 81, 77], [79, 82, 86, 82, 88, 86, 84, 79]], mel = (t, k, v = .13) => M[k].forEach((n, i) => i % 4 !== 3 && bell(t + i * .25, n, v, .2));
  groove(12, 0); groove(13, 1); mel(12, 0); riser(13.2, .75); pad(14, [29, 30, 41, 47], 1.2, .05); heart(16, .5); seq(pluck, 16.5, [53, 52, 50, 48], .375, .24, .3);
  for (let i = 0; i < 3; i++) groove(18 + i, i); mel(18, 0); for (const t of [19, 19.5, 20, 20.5]) kick(t, .5); drop(21, .6, 1.2); seq(pluck, 22, [48, 52, 53, null, 60], .25, .26, .25); box(23.25, 77, .16, .9);
  for (let i = 0; i < 3; i++) groove(24 + i, i + 3); mel(24, 1); mel(25.75, 0, .11); seq(pluck, 27, [41, null, 42, null, 41, null], .25, .3, .14); heart(27.5, .5); heart(28, .5); seq(pluck, 29, [41, null, 48, null, 41, null, 47, 48], .25, .28, .15); for (let t = 29; t < 31; t += .5) hat(t + .25, .08, .03);
  /* 31-37 aynı kapı, süpürge dolabı */
  groove(31, 0); groove(32, 3); riser(31.6, .85); [65, 69, 72, 77].forEach((n, i) => box(32.5 + i * .06, n, .18, 1.6)); pad(32.5, [41, 53, 57, 60], 1.6, .035); seq(pluck, 34.3, [60, 59, 58, 57], .3, .3, .34); [41, 46, 48, 41].forEach((r, i) => i < 2 && oom(35.5 + i * .75, r, .2));
  /* 37-44 arkadaş: ilk filmin teması, bu kez majör */
  pad(37, [41, 53, 57, 60], 2.4, .034); pad(39, [46, 53, 58, 62], 2.4, .034); pad(41, [43, 50, 58, 62], 2, .034); pad(42.6, [48, 52, 55, 60], 2, .034); theme(37, 0, .19, 1.6); theme(41, 0, .15, 1.6, .85); seq(pluck, 37, [41, 48, 53, 48, 46, 53, 58, 53, 43, 50, 55, 50, 48, 52, 55, 52], .5, .13, .4);
  /* 44-54 kalp yavaşlar ve durur */
  pad(44, [41, 48, 57], 3, .032); pad(46.6, [38, 45, 53, 57], 3.2, .032); theme(44.5, 0, .14, 2, 1.4, 5); let t = 44, g = .8; while (t < 49.6) { heart(t, .55 - (t - 44) * .05); t += g; g += .16; } pad(49.6, [34, 46, 53, 57], 3, .03); box(50.2, 65, .16, 2.4); box(52.4, 64, .1, 1.6);
  /* 54-60 Joseph'in duvarı, son */
  seq(pluck, 54, [38, null, 45, null, 38, null, 44, null, 38, null, 45, null], .25, .28, .16); pad(54, [38, 50, 53], 3, .022); drop(57.25, .5, 1.6); pad(57.3, [41, 53, 57, 60, 64], 2.6, .045); [[57.3, 69], [57.8, 72], [58.3, 77]].forEach(([a, n]) => box(a, n, .2, 1.6));
}
