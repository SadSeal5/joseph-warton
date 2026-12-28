'use strict';
/* Greenshift: suç dramının sesi. Sorguda yalnız saat, lamba ve kısık piyano; barda yorgun caz; düğmede nabız; tünelde sinsi yürüyüş. Neşe tek yerde, koşuda çalar ve Merkez konuşunca susar.
   Kalıplar: src/film25/ses.js */
const GS_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { itiraf: 0, bar: 15.2, makam: 42.4, tunel: 53.2, kos: 67.4, yarin: 90.6, son: 101.2 }, EK = { amb: 1, tik: 1.4 };
  const saat = (add, a, b, v = .18) => { for (let t = a, i = 0; t < b; t += 1, i++) add(t, 'tik', v, i % 2 ? .92 : 1); };
  const suru = (steps, a, b, n) => { for (let k = 0; k < n; k++) steps(a + k * .05, b, .16 + k * .012, .24); };
  const EF = {
    itiraf(add) { add(.35, 'megafon', .3); saat(add, .4, 10.4, .2); for (const t of [1.0, 1.12, 1.3, 1.45, 1.62]) add(t, 'flicker', .5); add(1.7, 'click', .4); add(2, 'creak', .16, .8); add(4.6, 'sig', .12, 1.1); add(7.7, 'buckle', .2, .8); add(8.8, 'creak', .16, .7); add(9.6, 'hisirti', .25); saat(add, 12.4, 13.2, .3); add(12.7, 'sig', .3, .85); add(14.8, 'tslam', .25, .8); },
    bar(add, steps) {
      saat(add, .4, 8, .14); add(1.6, 'cup', .2); add(7.7, 'cam', .12, 1.3); for (const t of [8.2, 8.35, 8.55, 8.75, 8.95, 9.1]) add(t, 'flicker', .55); add(8.7, 'gasp', .35); add(8.85, 'gasp2', .3, 1.1);
      for (let i = 0; i < 6; i++) { add(9.38 + i * .035, 'buckle', .2, 1 + i * .07); add(11.35 + i * .08, 'buckle', .13, .8 + i * .05); } add(9.5, 'cam', .3); saat(add, 10, 11.2, .3); add(13.7, 'ohh', .14, .9);
      add(18.55, 'buckle', .28); steps(18.8, 20.9, .4, .3); add(20.9, 'doorO', .3); add(21.5, 'doorC', .45, .85); add(22.4, 'silah', .9); add(22.44, 'silah', .3, .5); add(22.95, 'fall', .4, .8); add(23.4, 'click', .4, .7); saat(add, 23.9, 27, .26);   // müzik bu andan sonra yoktur
    },
    makam(add) { for (const t of [.2, 3.2, 7.3]) add(t, 'beep', .13, 1.2); add(.9, 'gasp2', .14, .8); add(5.0, 'sig', .2, .9); add(9.3, 'kalemK', .6, .8); add(9.32, 'buzz', .25, .7); add(9.8, 'sig', .35, .85); },
    tunel(add, steps) { steps(.1, 2.2, .4, .3); add(.1, 'fenerS', .5); add(1.4, 'creak', .2, .6); add(4.0, 'fenerS', .3, 1.1); add(5.2, 'hisirti', .2); add(7.2, 'gasp2', .16); add(9.6, 'creak', .16, .75); add(13.1, 'fenerS', .6, .9); },
    kos(add, steps) {
      add(1.2, 'gasp', .2, 1.1); add(2.35, 'islik', .3); steps(2.4, 6.6, .19, .4); steps(2.48, 6.6, .2, .34); steps(6.6, 9.3, .19, .3); steps(6.66, 9.3, .2, .28); for (let i = 0; i < 4; i++) add(7.5 + i * .05, 'gasp', .16, .9 + i * .12); add(7.7, 'kutla', .3); suru(steps, 8.9, 9.4, 4);
      add(10.86, 'tslam', .8, .8); add(10.9, 'bonk', .4, .7); add(10.95, 'red', .6); suru(steps, 12, 16.2, 6); add(12.0, 'balarm', .24); for (const [t, k, v, r] of [[12.8, 'honk', .7, 1], [13.3, 'laugh', .28, 1], [13.9, 'islik', .28, 1], [14.6, 'honk', .4, 1.15], [15, 'laugh2', .28, 1.1], [15.5, 'kutla', .3, 1]]) add(t, k, v, r);
      add(16.2, 'megafon', .5); for (let i = 0; i < 6; i++) add(18 + i * .36, 'click', .3, .9 + i * .03); add(18.6, 'sig', .25, .8); add(19.6, 'honk', .14, .6); steps(19.4, 20.9, .4, .26); add(20.7, 'doorO', .28); add(21.2, 'doorC', .4, .85); add(21.9, 'silah', .9); add(21.94, 'silah', .3, .5); add(22.4, 'fall', .4, .8);
    },
    yarin(add) { saat(add, .4, 9.8, .2); add(5.2, 'hisirti', .25); add(6.2, 'creak', .18, .7); add(9.88, 'click', .7, .8); },
    son(add) { add(.1, 'tslam', .3); for (let i = 0; i < 5; i++) add(.9 + i * .6, i === 4 ? 'para2' : 'printer', i === 4 ? .4 : .16, 1.3); },
  };
  const DONGU = { itiraf: [['amb', .16, 0, 14.8, 15.2]], bar: [['amb', .24, 0, 26.8, 27.2]], makam: [['amb', .16, 0, 10.4, 10.8]], tunel: [['amb', .34, 0, 13.8, 14.2]], kos: [['amb', .18, 0, 2.6, 3], ['amb', .2, 16.2, 22.8, 23.2]], yarin: [['amb', .16, 0, 9.8, 10]] };
  const MZ = {
    itiraf(I) { const { pluck, pad, drop, badum, nabiz } = calgi(I); drop(1.7, .4, 1.2); pad(2, [33, 40, 45], 5.4, .02); [[3, 45], [4.7, 43], [6.1, 40]].forEach(([t, n]) => pluck(t, n, .16, 1.4)); pad(7.6, [33, 39, 45], 2.8, .024); nabiz(7.7, 10, .9, .25, .5); badum(12.4, .5); pluck(13.2, 33, .16, 1.6); },
    bar(I) { const { caz, pluck, pad, drop, dus } = calgi(I); caz(.3, 1, .5, .5); caz(4.3, 1, .45, .3); pad(8.2, [33, 39, 45], 1.4, .034); drop(9.38, .8, 1.4); dus(12.2, [64, 60, 57], .34, .1);  pad(14, [33, 40, 45], 6.4, .02); [57, 0, 52, 0, 45].forEach((n, i) => n && pluck(16 + i * .7, n, .1, 1.6)); },
    makam(I) { const { nabiz, riser, pad, badum, dus } = calgi(I); pad(.1, [33, 39, 45], 8.4, .026); nabiz(.3, 7.4, .75, .35, .9); riser(4.4, 3); badum(7.6, .8); dus(9.5, [52, 48, 45], .3, .13); },
    tunel(I) { const { sinsi, pad, badum, pluck } = calgi(I); pad(0, [33, 40, 46], 5, .024); sinsi(.4, 5, 0, .2); badum(5.2, .35); pad(5.6, [33, 39, 45], 6, .022); sinsi(8.2, 11.6, 3, .2); pluck(12, 33, .2, 1.4); },
    kos(I) { const { nabiz, polka, drop, riser, badum, dus, pad } = calgi(I); nabiz(.2, 2.3, .5, .4, .9); riser(.8, 1.6); drop(2.4, 1, 1.4); polka(2.4, 14, 1.1, 1, 1.1, 3); riser(9.5, 1.3); drop(10.88, 1.1, 1.6); polka(12, 8, 1.25, 1.15, 1.2, 5); badum(16.1, .9); dus(16.8, [64, 60, 57, 52], .5, .1); pad(16.8, [33, 40, 45], 3.6, .022); },
    yarin(I) { const { pluck, pad, box } = calgi(I); pad(.2, [33, 40, 45], 4.6, .018); [[1, 45], [3.3, 40]].forEach(([t, n]) => pluck(t, n, .15, 1.4)); [72, 76, 79].forEach((n, i) => box(8.6 + i * .16, n, .1, 1.6)); },
    son(I) { const { mars, badum, pad } = calgi(I); mars(.1, 7, .6); pad(3.6, [48, 55, 60, 64], 2.4, .034); badum(4.6, .7); },
  };
  return {
    snd: GS_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
