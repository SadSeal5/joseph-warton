'use strict';
/* Aynı Beş Dakika: her tanığın kendi film müziği vardır. Güvenlikte yorgun polisiye caz, doktorda nabız ve gıcırtı, yapay zekâda soğuk bipler, palyaçoda müzik kutusu.
   Baskında üçü üst üste biner; ışık yanınca müzik susar, doğum günü ezgisi ancak kaptan "yarın" deyince gelir. Kalıplar: src/film25/ses.js */
const BES_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { guv: 0, dok: 19, ai: 37, pal: 57, baskin: 82, isik: 94.4, cilek: 110, son: 117.6 }, EK = { amb: 1 };
  const bar = (add, o) => { for (const [t, k, v, r] of [[.9, 'cup', .3, .9], [1.7, 'slosh', .25, 1.6], [2.3, 'cup', .3, 1], [2.6, 'slosh', .3, 1.8], [3, 'splat', .9, .8], [3.03, 'bigs', .3, 1.3], [3.7, 'bicak', .45, 1], [3.9, 'splat', .3, 1.4]]) if (t + o >= 0) add(t + o, k, v, r); };
  const EF = {
    guv(add, steps) { add(.3, 'flicker', .3); steps(2.6, 5.2, .36, .2); add(3.0, 'splat', .12, .7); steps(4.4, 5.4, .3, .24); add(5.5, 'doorO', .5); steps(5.6, 6, .2, .24); add(6.3, 'gasp', .2); add(8.0, 'honk', .07, .8); add(10.6, 'splat', .1, 1.5); steps(12.9, 13.4, .2, .22); add(13.4, 'doorC', .5); add(14.3, 'hisirti', .25); for (const t of [15.4, 15.8, 16.3]) add(t, 'hisirti', .12, 1.4); },
    dok(add, steps) { for (const t of [1.0, 1.25, 1.5]) add(t, 'flicker', .4); steps(.6, 3.2, .42, .26); add(3.4, 'beep', .22); add(4.6, 'creak', .3, .6); for (const t of [6.35, 8.0, 9.7, 11.3]) add(t, 'bicak', .32, .85); for (const t of [6.6, 8.25, 9.95, 11.55]) add(t, 'splat', .14, 1.3); add(12.6, 'creak', .25, .7); add(13.7, 'gasp2', .3); add(14.6, 'beep', .2, 1.3); add(15.3, 'gasp', .35, 1.2); steps(14.9, 16.6, .2, .3); add(16.9, 'click', .6, .7); },
    ai(add, steps) { for (const t of [0, 5.6, 9.8]) add(t + .03, 'sonar', .3, 1.2); steps(.7, 2, .15, .24); steps(1.6, 2.9, .15, .24); add(3.4, 'sig', .3); for (const t of [3.7, 7.5, 10.2, 14.6]) add(t, 'bip', .2, 1.3); bar(add, 3.7); steps(9.8, 11.5, .34, .22); for (const t of [11.8, 12.25, 12.7]) { add(t, 'kilit', .8, .8); add(t + .03, 'red', .25); } add(12.9, 'buzz', .3); add(13.5, 'doorO', .5); add(13.55, 'chime', .3); steps(14.5, 18.4, .34, .24); add(18.6, 'doorC', .4); },
    pal(add) { bar(add, 0); add(5.0, 'sig', .3, 1.2); for (const t of [7.2, 8.9, 10.5, 12.2]) add(t, 'bicak', .16, 1.2); for (let i = 0; i < 9; i++) add(11.6 + i * .27, 'cup', .1, 1.4 + i * .05); add(14.7, 'hisirti', .2); add(15.2, 'viyk', .12, 1.2); add(17.4, 'sig', .16, 1.1); add(23.6, 'gasp2', .1, 1.2); },
    baskin(add, steps) {
      add(1.75, 'hava', .3, 1.4); add(1.8, 'click', .8); add(4.3, 'hisirti', .14); add(4.7, 'doorO', .6); steps(4.7, 6.2, .36, .28); add(7.0, 'sig', .3, .9);
      add(7.3, 'click', .7); add(7.33, 'mantar', .7); add(7.36, 'korna', .55); add(7.4, 'kutla', .4); add(7.6, 'scream1', .35, .9); steps(7.5, 8.9, .14, .34); add(7.9, 'laugh', .22); add(8.0, 'cop', .8); add(8.05, 'sparks', .5); add(8.2, 'fall', .5); add(8.4, 'dsarj', .4, 1.4); add(8.5, 'dzap', .8); add(8.55, 'fall', .5, .9); add(8.8, 'scream5', .3, 1.1); add(9.0, 'splat', .7); add(9.2, 'cop', .7, 1.1); add(9.25, 'sparks', .4); add(9.4, 'fall', .45, 1.1); add(9.6, 'honk', .4, .6); add(9.9, 'dzap', .6, 1.2); add(10.0, 'fall', .5, .8); add(10.3, 'clang', .5); add(10.6, 'fall', .6, .7); add(11.7, 'honk', .12, .5);
    },
    isik(add) { for (const t of [0, .15, .32]) add(t, 'flicker', .5); add(.5, 'click', .5); add(1.4, 'cup', .14, .8); add(2.2, 'viyk', .16, .8); add(8.95, 'hisirti', .3, 1.2); add(12.9, 'sig', .2, 1.1); add(14.7, 'honk', .12, .7); },
    cilek(add) { add(1.2, 'splat', .16, 1.6); add(1.5, 'cup', .3); add(4.2, 'hisirti', .14); add(6.9, 'cuffs', .8); add(7.35, 'click', .6, .8); },
    son(add) { add(.1, 'tslam', .3); for (let i = 0; i < 5; i++) add(.9 + i * .6, i === 4 ? 'cuffs' : 'printer', i === 4 ? .5 : .16, 1.3); },
  };
  const DONGU = { guv: [['amb', .18, 0, 18.6, 19]], dok: [['amb', .3, 0, 16.8, 17]], ai: [['uzay', .1, 0, 19, 20]], pal: [['amb', .16, 0, 24, 25]], baskin: [['amb', .24, 1.8, 7.2, 7.4]], isik: [['amb', .16, .5, 15, 15.6]], cilek: [['amb', .16, 0, 7, 7.4]] };
  const EV = [[0, 60], [.75, 60], [1, 62], [2, 60], [3, 65], [4, 64]];                // iyi ki doğdun ezgisini andıran kısa cümle
  const MZ = {
    guv(I) { const { caz, pluck, pad, badum, dus, sinsi } = calgi(I); caz(.2, 1, .6, .5); pad(2.6, [33, 40, 46], 3, .03); sinsi(5.6, 8, 0, .2); badum(9.4, .55); pad(9.6, [33, 39, 45], 3.6, .024); dus(11.2, [57, 56, 52], .26, .14); badum(13.8, .5); caz(14.4, 1, .6, .3); pluck(17.3, 33, .2, 1.5); },
    dok(I) { const { pad, nabiz, riser, drop, badum, cinla } = calgi(I); pad(.1, [33, 39, 45], 8, .034); nabiz(3.2, 12.6, .9, .35, .8); pad(8, [32, 39, 44], 6, .036); cinla(4.6, [81, 0, 80, 0, 76], .5, .05, 1); nabiz(12.8, 16.4, .45, .5, 1); riser(13.4, 3.2); drop(16.9, .9, 1.4); badum(9.6, .4); },
    ai(I) { const { pad, box, nabiz, riser, drop } = calgi(I), bip = (a, b, n) => { for (let t = a; t < b; t += .5) box(t, n[Math.floor((t - a) * 2) % n.length], .08, .3); }; pad(0, [33, 40, 47], 9.6, .03); bip(.2, 5.4, [81, 76, 83, 76]); bip(5.8, 9.6, [81, 77, 84, 77]); nabiz(5.8, 13, .8, .35, .9); riser(9.8, 2); drop(11.8, .7, 1.2); pad(13.4, [36, 43, 52, 55], 6, .03); [72, 76, 79, 84].forEach((n, i) => box(13.5 + i * .16, n, .1, 1)); bip(15, 18.4, [79, 76, 72, 76]); },
    pal(I) { const { kutu, pad, box, dus, drop } = calgi(I), ev = (a, v, k) => EV.forEach(([t, n]) => box(a + t * k, n + 12, v, 1.4)); kutu(.2, 1, .13, 0, .5, .026, 1); drop(3, .35, 1); dus(4.5, [64, 63, 62], .24, .12); kutu(6.6, 2, .13, 0, .5, .028, 1); pad(6.6, [48, 55, 60], 7.6, .022); ev(14.6, .13, .55); pad(17.6, [45, 52, 57, 60], 3.4, .024); pad(20.6, [48, 55, 60, 64], 4.2, .032); ev(20.8, .11, .6); },
    baskin(I) { const { pad, nabiz, riser, drop, polka, mars, badum } = calgi(I); pad(1.9, [33, 40, 45], 5.2, .026); nabiz(2.2, 6.9, .8, .3, .7); riser(4.8, 2.4); drop(7.3, 1, 1.6); polka(7.3, 4, 1.1, 1, 1, 5); mars(7.7, 3, .8); badum(11.1, .5); },
    isik(I) { const { box, kutu, pad } = calgi(I); EV.forEach(([t, n]) => box(6.9 + t * .55, n + 12, .1, 1.6)); pad(7, [48, 55, 60, 64], 4, .02); kutu(12.6, 1, .1, 0, .55, .02, 1); },
    cilek(I) { const { pad, badum, pluck } = calgi(I); pad(.1, [33, 40, 45], 4, .022); pluck(3.3, 40, .16, 1.4); pluck(4.1, 39, .16, 1.4); badum(6.9, .8); },
    son(I) { const { polka, badum, box, pad } = calgi(I); polka(.1, 7, .9, .9, .8, 3); pad(3.4, [48, 55, 60, 64], 2.6, .03); EV.forEach(([t, n]) => box(3.5 + t * .3, n + 12, .13, 1.6)); badum(5.6, .5); },
  };
  return {
    snd: TUR_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
