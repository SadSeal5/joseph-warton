'use strict';
/* Tokyo Kargo: kargocunun gözünde ağır bas ve çan (150 bpm, özgün ezgi); AI kamerasına geçince müzik kesilir, geriye motor kalır. Görüntüdeki kesmeler bu vuruşlara oturur.
   V8 sesi tools/motor.py'den, vızıltı ve lastik sesi tools/extract_tokyo.py'den gelir. Kalıplar: src/film25/ses.js */
const TK_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { kargo: -1.6, kontak: 17.6, koridor: 30.4, bar: 56, cek: 78.4, tuzak: 94.4, kopru: 121.6, son: 140.8 }, V8 = .34, EK = { amb: 1, v8g: V8, v8k: V8 };      // V8: motorun genel gürlüğü (kullanıcı kararı: kısık, müziğin ve repliğin altında)
  const ez = (add, t, k = 1, r = 1) => { add(t, 'ez' + k, .5, r); add(t + .02, 'splat', .32, r); add(t + .08, 'fall', .22, r); };
  const EF = {
    kargo(add, steps) {
      add(2.1, 'bip', .22, .9); add(2.25, 'click', .25); add(4.6, 'buckle', .25); steps(5, 6.2, .3, .26); add(5.1, 'clang', .25, .7); add(8.9, 'clang', .16, .9);
      for (const [t, r] of [[12, 1], [12.4, 1.15], [12.8, .95], [13.2, 1.2]]) { add(t, 'clang', .4, r); add(t + .03, 'sparks', .2, r); } add(12, 'matkap', .35); add(12.8, 'matkap', .3, 1.2);
      add(13.6, 'jet', .12, 1.5); add(14.4, 'carp', .55, .8); add(14.42, 'clang', .5, .6); add(14.8, 'matkap', .3, 1.3); add(15.2, 'hisirti', .35, .8); add(16, 'blast', .35, 1.3); add(16.05, 'pop', .3); add(16.9, 'click', .5); add(17.2, 'ding', .3, 1.5); add(17.3, 'kontak', .5); add(18, 'v8g', .7);
    },
    kontak(add) { add(.1, 'buckle', .3); add(.7, 'kontak', .55); add(1.2, 'v8k', .6); add(2.4, 'v8k', .45, .9); add(4, 'v8g', .6); add(5.5, 'gasp', .3); add(6.35, 'v8g', .7, 1.1); add(6.4, 'lastik', .5); add(6.42, 'blast', .3, .8); add(9.6, 'lastik', .22, 1.3); add(10.9, 'gasp2', .3); add(11.4, 'lastik', .22, 1.2); add(12.4, 'gasp', .3, 1.1); },
    koridor(add, steps) {
      add(1.4, 'lastik', .5); add(1.7, 'v8k', .5); add(1.75, 'para2', .3, 1.3); add(3.8, 'v8k', .4, 1.1); steps(4.9, 5.5, .22, .22); add(5.5, 'slosh', .35, 1.5); add(5.7, 'laugh', .3); steps(5.8, 6.4, .22, .2); add(6.9, 'gasp2', .25);
      add(8, 'lastik', .22, 1.3); add(9.2, 'honk', .5, 1.2); ez(add, 10.4, 1); add(10.42, 'honk', .9, .8); add(10.6, 'kutla', .35); add(10.7, 'ohh', .3); add(11.4, 'honk', .4, .6); add(12.4, 'honk', .3, .5); add(14.1, 'splat', .3, .8);
      add(14.4, 'bipT', .3); add(17, 'honk', .22, .7);
      [20.6, 22.2, 23.8].forEach((t, i) => { add(t - .5, 'lastik', .24, 1.1 + i * .1); ez(add, t, i + 1); add(t + .05, ['cup', 'cup', 'gasp'][i], .3); add(t + .05, 'para2', .3, 1.2 + i * .12); }); },
    bar(add, steps) {
      add(1.6, 'cup', .16); for (let i = 0; i < 8; i++) add(1.9 + i * .16, 'cup', .06 + i * .02, 1.3 + i * .05); add(2.5, 'gasp', .3); add(3.2, 'carp', .4, 1.1); add(3.2, 'v8k', .55); [4.2, 4.68, 5.16, 5.64].forEach((t, i) => { ez(add, t, i % 3 + 1, .9 + i * .1); add(t + .05, 'lobut', .28, 1 + i * .1); }); add(5.2, 'kutla', .25); steps(5.5, 5.8, .14, .2); add(6.5, 'lastik', .4);
      add(8.6, 'sig', .22); for (let t = 10.4; t < 14.7; t += .9) add(t, 'beep', .32, .8); add(13.6, 'splat', .4, .7); add(13.62, 'fall', .3, .7); add(13.75, 'urk', .3); add(14.8, 'bipT', .3); add(15.2, 'v8k', .4); add(16.2, 'splat', .4, .9); add(16.25, 'buckle', .3, .7); add(18.8, 'sig', .3, .85); },
    cek(add) { for (const t of [.4, 6.1, 10.1]) add(t, 'beep', .14, 1.3); add(2.8, 'red', .4); for (const t of [3.4, 3.8, 4.2]) add(t, 'tslam', .28, 1 + (t - 3.4) * .3); add(4.4, 'sig', .16); add(10.3, 'buzz', .4, .8); add(11.8, 'kilit', .4); add(12, 'balarm', .28); add(13.6, 'sig', .3, .85); },
    tuzak(add, steps) {
      add(.2, 'attn', .25); steps(.1, .9, .2, .24); for (const t of [.5, .62, .8]) add(t, 'clang', .2, .8 + t * .2); add(3.1, 'gasp2', .25); add(4.8, 'v8k', .5); add(5.2, 'lastik', .25, 1.1); add(6.4, 'lastik', .25, 1.25); add(7.4, 'kornaA', .3); add(8.1, 'lastik', .35);
      for (const t of [9.06, 9.92, 10.78]) { add(t - .5, 'doorO', .3, .8); add(t, 'tslam', .5, .8); } add(8.5, 'para2', .3, 1.3); add(11.2, 'v8g', .5, 1.1); add(12.16, 'carp', .7); add(12.2, 'blast', .3, 1.2);
      [12.47, 12.87, 12.92, 13.27, 13.32].forEach((t, i) => { ez(add, t, i % 3 + 1, .8 + i * .06); add(t, 'lobut', .5, .85 + i * .06); add(t + .3, 'clang', .3, 1.1 + i * .1); }); add(12.6, 'kutla', .35); add(13.1, 'scream5', .16); add(14.6, 'para2', .35, 1.4);
      add(17, 'bip', .25, 1.2); add(18, 'v8k', .35); add(18.8, 'kornaA', .3, .9); ez(add, 19.2, 2); add(19.25, 'urk', .3); add(20.4, 'bip', .25, .7); add(22.4, 'bipT', .3); add(22.6, 'lastik', .4); add(24.2, 'lastik', .35, 1.1); add(25.7, 'lastik', .35, .95); add(23.4, 'red', .3); },
    kopru(add) { add(.3, 'beep', .12, 1.2); add(1.1, 'gasp2', .2); for (let i = 0; i < 9; i++) add(1.2 + i * .2, 'cup', .04 + i * .015, 1.4); add(3.2, 'v8k', .55); add(3.8, 'lastik', .55); ez(add, 4.45, 3); add(4.5, 'hisirti', .4); add(5.2, 'lastik', .5, .9); add(6.2, 'lastik', .5, .8); add(7.7, 'buckle', .35, .7); add(7.9, 'v8k', .2, .6); add(8.4, 'tslam', .34, 1.2); add(8.6, 'tik', .3); add(12.1, 'beep', .15, 1.3); add(13.5, 'unzip', .5); add(14, 'pop', .4); add(14.05, 'hisirti', .4); add(14.2, 'clang', .22, 1.3); add(16.4, 'beep', .15, 1.2); },
    son(add, steps) { add(.3, 'beep', .15, 1.3); for (let i = 0; i < 5; i++) add(1.8 + i * .2, 'ding', .3, 1 + i * .1); add(2.6, 'chime', .3); add(4.6, 'kontak', .4); add(4.6, 'hisirti', .25); add(5.5, 'v8g', .7, 1.1); add(5.6, 'lastik', .5); add(6.45, 'buckle', .5, .6); add(6.47, 'boing', .5); add(7.6, 'cam2', .8); add(7.62, 'cam1', .7, .8); add(7.65, 'jet', .3); add(10.6, 'para2', .25, .8); for (let i = 0; i < 4; i++) add(13.4 + i * .4, i === 3 ? 'para2' : 'printer', i === 3 ? .4 : .2, 1.3); },
  };
  const DONGU = { kargo: [['amb', .2, 1.6, 11.8, 12.2], ['viz', .22, 1.6, 4.4, 4.8], ['v8d', .4, 18, 19, 19.4]], kontak: [['v8d', .42, 1.2, 6, 6.5], ['v8y', .26, 6.4, 12.6, 12.9]],
    koridor: [['v8y', .24, 0, 4.7, 5], ['v8d', .16, 5.6, 7.9, 8.1], ['v8y', .24, 8, 10.3, 10.5], ['v8d', .22, 10.4, 14.2, 14.5], ['amb', .2, 14.4, 19.8, 20], ['v8d', .34, 14.4, 17.5, 19.4], ['v8y', .24, 20, 25.4, 25.7]],
    bar: [['amb', .22, 0, 3, 3.3], ['v8d', .2, 1.8, 3.1, 3.3], ['v8y', .26, 3.2, 6.8, 7.4], ['amb', .2, 7.2, 22, 22.4], ['v8d', .4, 10, 17, 18.4]], cek: [['amb', .24, 0, 15.8, 16.2]],
    tuzak: [['amb', .2, 0, 4.6, 4.9], ['v8d', .24, 2.6, 4.7, 4.9], ['v8y', .24, 4.8, 15.8, 16.1], ['amb', .2, 16, 22.2, 22.5], ['v8d', .34, 17.8, 19.4, 21], ['v8d', .42, 22.4, 27, 27.3]],
    kopru: [['amb', .2, 0, 3, 3.3], ['v8d', .24, 1, 3.1, 3.3], ['v8y', .24, 3.2, 6.2, 7.4], ['v8d', .34, 6.6, 7.9, 8.3], ['amb', .2, 8, 19, 19.4]], son: [['amb', .2, 0, 7.6, 7.8], ['v8d', .34, 5, 7.6, 7.8], ['uzay', .3, 7.8, 16.6, 17.6]] };
  // Drift: ölçü 1,6 sn, 16 adım. Çan ezgisi, altında kayan bas
  const EZGI = [{ 0: 69, 3: 69, 6: 72, 8: 71, 11: 67, 14: 69 }, { 0: 69, 3: 76, 6: 74, 8: 72, 10: 71, 12: 67, 14: 64 }, { 0: 65, 3: 65, 6: 69, 8: 72, 11: 71, 14: 69 }, { 0: 68, 2: 68, 4: 71, 6: 74, 8: 72, 10: 71, 12: 68, 14: 64 }], KOK = [33, 33, 29, 28];
  const drift = (I, a, b, o = {}) => { const { kick, clap, hat, sub, bell, pad } = I, g = o.g ?? 1; for (let i = 0; a + i * .1 < b - .02; i++) { const t = a + i * .1, s = i % 16, m = Math.floor(i / 16) + (o.m || 0), k = KOK[m % 4];
    if ([0, 6, 10].includes(s)) kick(t, .85 * g); if (s === 4 || s === 12) clap(t, .5 * g); if (s % 2 === 0) hat(t, (s % 4 ? .16 : .1) * g, s === 14 ? .16 : .045); if (m % 2 && s > 12) hat(t + .05, .1 * g, .03);
    if ([0, 3, 6, 10, 13].includes(s)) sub(t, k + (s === 13 ? 7 : 0), s === 0 ? .28 : .2, .8 * g); const n = EZGI[m % 4][s]; if (n && o.can !== 0) bell(t, n + (o.k || 0), .24 * g); if (s === 0 && o.pad) pad(t, [k + 24, k + 31, k + 36], 1.7, .02); } };
  const MZ = {
    kargo(I) { const { box, badum, riser, kick, hat, clap } = calgi(I); [60, 64, 67, 64, 65, 64, 62, 0].forEach((n, i) => n && box(2 + i * .5, n, .1, .8)); badum(10.2, .5); for (let i = 0; i < 18; i++) { const t = 12 + i * .4; kick(t, .6 + i * .015); if (i % 2) clap(t, .3); hat(t + .2, .12); } [[13.6, 69], [14.4, 72], [15.2, 71], [16, 76], [16.4, 74], [16.8, 72], [17.2, 71], [18, 69]].forEach(([t, n]) => I.bell(t, n, .22)); riser(16.4, 2.6); },
    kontak(I) { const { pad, nabiz, riser, drop, bell } = calgi(I); pad(1.2, [45, 52, 57], 5, .034); nabiz(1.6, 4.8, .8, .5, .9); nabiz(4.8, 6.2, .4, .8, 1.1); [[2.4, 69], [2.7, 69], [3, 72], [3.2, 71], [4.8, 69], [5.1, 76], [5.4, 74], [5.6, 72]].forEach(([t, n]) => bell(t, n, .16)); riser(3.6, 2.8); drop(6.4, 1.1, 1.8); drift(I, 6.4, 12.8, { pad: 1 }); },
    koridor(I) { const { pad, box, riser, drop, sinsi, sub, kick, clap } = calgi(I); drift(I, 0, 4.8, { pad: 1 }); sinsi(5, 7.4, 0, .22); riser(6.6, 1.4); drift(I, 8, 9.6, { m: 3 }); riser(8.6, 1.8); drop(10.4, 1.2, 2.4); pad(10.6, [45, 52, 57, 60, 64], 3.6, .045); [[10.8, 81], [11.4, 84], [11.8, 83], [12.4, 79], [13, 81]].forEach(([t, n]) => box(t, n, .16, 2.2)); for (const t of [11.2, 12.8]) { kick(t, .7); sub(t, 33, .7, .7); clap(t + .8, .3); } drift(I, 20, 25.6, { k: 0, pad: 1 }); riser(24, 1.6); },
    bar(I) { const { caz, drop, badum, dus } = calgi(I); caz(.2, 1, .4, .3); drop(3.2, .9, 1.4); drift(I, 3.2, 7.2, { pad: 1 }); dus(8.7, [57, 56, 55], .3, .1); badum(14, .7); },
    cek(I) { const { pad, drop, nabiz, badum, riser, dus } = calgi(I); pad(.2, [33, 40, 46], 6, .032); drop(2.8, .8, 1.6); nabiz(3.4, 9.8, .9, .35, .6); pad(6.4, [33, 39, 45], 5, .03); badum(10.9, .7); riser(11, 1); drop(12, .8, 1.4); dus(15, [57, 55, 52], .26, .12); },
    tuzak(I) { const { mars, riser, drop, badum, pad, box } = calgi(I); mars(.2, 8, .6); riser(2.8, 2); drop(4.8, 1, 1.4); drift(I, 4.8, 12, { pad: 1 }); riser(10.4, 1.8); drop(12.2, 1.2, 2); pad(12.4, [45, 52, 57, 60], 2.6, .04); [[12.5, 81], [13, 84], [13.5, 88], [14, 83]].forEach(([t, n]) => box(t, n, .15, 2)); drift(I, 15.2, 16, { m: 3 }); badum(20.9, .6); nab(I, 22.6, 27); },
    kopru(I) { const { riser, drop, badum, pad, dus } = calgi(I); riser(1, 2.2); drop(3.2, 1, 1.4); drift(I, 3.2, 7.2, { pad: 1, k: 2 }); badum(12.3, .6); pad(13.4, [48, 55, 60, 64], 1, .03); badum(14.4, .8); dus(18.1, [57, 56, 55], .28, .12); },
    son(I) { const { cinla, riser, drop, pad, box, bell, sub, kick, clap } = calgi(I); cinla(1.8, [72, 76, 79, 84, 88], .2, .14, 1.4); riser(4.6, 1); drift(I, 5.6, 7.6, { can: 1 }); drop(7.8, .9, 2.4); [[45, 52, 57, 60], [41, 48, 57, 60], [48, 55, 60, 64], [43, 50, 59, 62], [45, 52, 57, 64]].forEach((c, i) => pad(8 + i * 1.6, c, i === 4 ? 2.6 : 1.9, .04)); Object.entries(EZGI[0]).concat(Object.entries(EZGI[1]).map(([s, n]) => [+s + 16, n])).forEach(([s, n]) => box(8 + s * .2, n + 12, .12, 1.8)); for (const t of [8, 9.6, 11.2, 12.8]) { kick(t, .5); sub(t, KOK[(t - 8) / 1.6 | 0], .5, .45); clap(t + .8, .22); } bell(15, 69, .2); bell(15.2, 76, .2); drop(15, .5, 2); },
  };
  const nab = (I, a, b) => { for (let t = a; t < b; t += .8) I.heart(t, .7); };
  return {
    snd: TK_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, /^v8/.test(n) ? v * V8 : v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
