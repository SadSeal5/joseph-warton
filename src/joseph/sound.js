'use strict';
/* Filmin tüm sesi (müzik + SS13 efektleri) açılışta tek bir ses dosyasına işlenir.
   Oynatıcı saati bu sesten okur; böylece kesmeler vuruştan hiç kaymaz ve ileri sarınca müzik de doğru yerden sürer. */
const FX = cues((add, steps) => {
  add(4.4, 'flicker', .5); add(4.5, 'urk', .3, 1.25); steps(6, 7.5, .3); add(7.45, 'squeak', .8); add(7.65, 'scream1', .55); steps(8.15, 9.2, .13, .4); add(8.7, 'squeak', .7);
  for (const t of [14.5, 15, 15.5, 16]) { add(t, 'insert', .5, 1.2); add(t, 'ding', .22, 1.5); } add(17, 'doorO', .55); add(17.2, 'urk', .35, 1.15); add(17.3, 'urk2', .3, 1.25); steps(17.2, 17.9, .07, .3); add(19.2, 'doorC', .5);
  steps(20, 21.1, .3); add(22.35, 'cash', .5); add(22.9, 'beep', .5); add(25.35, 'insert', .8); add(25.5, 'sparks', .8); add(25.55, 'error', .8); add(26.1, 'sparks', .5, .8); add(26.8, 'sparks', .6, .7); add(27.1, 'blood', .5);
  add(28, 'boom', .6); add(28, 'doorO', .5); steps(28, 29.8, .5, .7); add(30, 'blood', .5);
  steps(32, 34, .33, .25); add(35.6, 'trap', .5); add(37, 'bite', 1); add(37, 'blood', .9); add(37, 'trap', .6, .7); add(38.75, 'bite', .6, .8); add(39.75, 'fall', .3);
  add(40.1, 'eng', .4); steps(40, 41.6, .33, .25); add(42.95, 'weld', .6); add(43.6, 'ratchet', .7); add(44.3, 'weld', .5); add(44.8, 'ratchet', .7, 1.2); add(47, 'dust', 1); add(47, 'boom', .5, 1.3); add(48.9, 'fall', .3);
  steps(49, 50.5, .16, .35); [51, 52, 53, 55].forEach((t, i) => { add(t, 'bonk', .8 + i * .05, 1 - i * .06); add(t, 'clang', .35 + i * .12, 1 + i * .04); add(t, 'punch', .7); }); add(55, 'boom', .45, 1.4); steps(54.3, 55, .1, .35); add(56.95, 'fall', .8); steps(57.3, 58, .3, .5);
  add(58.7, 'doorO', .5); steps(59, 60.2, .35, .5); add(60, 'doorC', .45); add(61.6, 'rack', .7); for (const t of [62, 62.25, 62.5, 62.75, 63, 63.25, 63.5, 63.75, 64]) add(t, 'shot', .55); add(65.4, 'rack', .5); add(65.5, 'shot', .95, .85); add(65.5, 'blood', .8); add(67.4, 'fall', .8); add(67.9, 'beep', .4);
  for (const t of [68, 68.5, 69, 69.5]) { add(t, 'blood', .5, .8); }
  for (let t = 71.3; t < 85; t += 2.23) add(t, 'blood', .07, 1.6); add(80, 'knock', .8); add(80.35, 'knock', .8); add(80.1, 'flicker', .4); add(80.45, 'urk', .35, 1.2);
});
const LOOPS = [['siren', .1, 10, 14], ['delam', .4, 40, 45, 47], ['siren', .05, 49, 55], ['siren', .06, 58, 65.5]];   // [ses, yükseklik, başla, (sönmeye başla), bitir]

function score({ kick, clap, hat, sub, bell, box, pad, pluck, heart, drop, riser }) {
  /* 0-14 korku: müzik kutusu + kalp */
  const CH = [[69, 76, 72, 76], [65, 72, 69, 72], [62, 69, 65, 69], [64, 71, 68, 71]], PD = [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]], ROOT = [33, 29, 26, 28];
  for (let t = 0; t < 6; t += 1) heart(t, .75); for (let t = 6; t < 10; t += .5) heart(t, .4);
  for (let b = 0; b < 10; b++) { const t = b * 2, c = b % 4; if (t < 20) { pad(t, PD[c], 2.3, .02); CH[c].forEach((n, i) => { if (t + i * .5 > .4) box(t + i * .5, n + (b % 8 > 3 && i === 3 ? 3 : 0), t < 14 ? .24 : .19); }); } }
  for (let t = 10; t < 14; t += .25) pluck(t, ROOT[Math.floor(t / 2) % 4] + 12 + (t % 1 === .75 ? 7 : 0), .2); for (let t = 10; t < 14; t += .5) hat(t + .25, .1);
  for (let t = 14; t < 19.9; t += .5) pluck(t, ROOT[Math.floor(t / 2) % 4] + 24 + (t % 1 ? 7 : 0), .16, .16);
  /* 20-28 kara borsa, sonra yükselen gerilim */
  [0, .75, 1.5, 2, 2.75, 3.25, 3.5].forEach((d, i) => pluck(20 + d, [33, 33, 36, 32, 32, 35, 28][i] + 12, .34, .42)); for (let t = 20; t < 24; t += .25) hat(t, t % .5 ? .05 : .12); for (const t of [20.5, 21.5, 22.5, 23.5]) clap(t, .18); pad(20, [33, 45, 48, 51], 4, .03);
  pad(24, [40, 52, 53, 59], 3.4, .05); for (let t = 24; t < 27.4; t += t < 26 ? .5 : t < 27 ? .25 : .125) { clap(t, .1 + (t - 24) * .07); pluck(t, 40 + Math.floor((t - 24) * 3), .2, .12); }
  riser(24.5, 3);
  /* 28-68 korkusuzlar: davul, bozuk bas, çan */
  const RIFF = [[81, 0, 81, 84, 0, 81, 0, 79, 81, 0, 76, 0, 79, 0, 76, 74], [77, 0, 77, 81, 0, 77, 0, 76, 77, 0, 72, 0, 76, 0, 72, 0], [74, 0, 74, 77, 0, 74, 0, 72, 74, 0, 69, 0, 72, 0, 74, 76], [76, 0, 76, 80, 0, 76, 0, 74, 76, 0, 71, 0, 80, 0, 83, 0]];
  drop(28, 1, 1.8);
  for (let b = 0; b < 20; b++) {
    const t = 28 + b * 2, c = b % 4, fill = b % 4 === 3;
    for (const s of [0, 3, 6, 10, ...(fill ? [13] : [])]) { kick(t + s * .125, .95); sub(t + s * .125, ROOT[c], s === 10 ? .7 : .34, .62); }
    clap(t + .5, .5); clap(t + 1.5, .5); if (fill) clap(t + 1.875, .3);
    for (let s = 0; s < 16; s++) hat(t + s * .125, s % 4 === 2 ? .2 : s % 2 ? .06 : .12, s % 4 === 2 ? .1 : .04); if (b % 2) for (let s = 0; s < 4; s++) hat(t + 1.75 + s * .0625, .1);
    if (b > 0) RIFF[c].forEach((n, i) => { if (n) bell(t + i * .125, n - 12, .3); }); pad(t, PD[c].map((n) => n + 12), 2.1, .014);
  }
  for (const t of [68, 68.5, 69, 69.5]) drop(t, .7, .5); drop(70, 1, 2.6);
  /* 70-88 oda: aynı kutu, yarı hızda */
  for (let b = 0; b < 4; b++) { const t = 71 + b * 4, c = b % 4; if (t < 84) pad(t, PD[c], 4.4, .022); CH[c].forEach((n, i) => { const T = t + i; if (T < 80 || (T > 81.5 && T < 85)) box(T, n, .26, 2.4); }); } box(85, 57, .26, 3); box(85, 64, .16, 3); box(85, 69, .16, 3);
  for (let t = 71; t < 80; t += 1) heart(t, .4); for (let t = 80.8; t < 84.5; t += .5) heart(t, .6 * (1 - (t - 80.8) / 5));
}
