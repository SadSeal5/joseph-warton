'use strict';
/* Aynı Beş Dakika: ortak olayların sesi de tek yerde yazılıdır, her tanıkta aynı duyulur. Değişen yalnız müziktir:
   güvenlik polisiye, doktor uykulu caz, yapay zekâ soğuk nabız, palyaço müzik kutusu. Kalıplar: src/film25/ses.js */
const BES_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { guv: 0, dok: 35.5, ai: 67.4, pal: 96.1, kabuk: 153.1, son: 164.7 }, EK = { amb: 1 };
  // canlı olay: u saatindeki [a, b] aralığı, sahnede o kadar kaydırılır
  const pencere = (add, steps, o, a, b, f) => f((u, ...r) => { if (u >= a && u < b) add(u + o, ...r); }, (x, y, ...r) => { const X = Math.max(x, a), Y = Math.min(y, b); if (Y - X > .15) steps(X + o, Y + o, ...r); });
  const doktor = (add, steps) => { steps(0, 1.4, .3, .28); add(1.4, 'hisirti', .2); add(3.5, 'beep', .2); add(9.2, 'gasp', .16, 1.4); add(10.8, 'hisirti', .3, .8); add(12.4, 'cup', .16); add(14.2, 'beep', .16, 1.1); add(16.3, 'hisirti', .4); steps(16.5, 18.2, .3, .26); };
  const bar = (add) => { add(.9, 'cup', .3, .9); add(1.7, 'slosh', .25, 1.6); add(2.3, 'pat', .3); add(2.6, 'slosh', .3, 1.8); add(3, 'splat', .9, .8); add(3.03, 'bigs', .35, 1.3); add(3.2, 'scream5', .45, 1.15); add(3.9, 'splat', .3, 1.4); add(3.7, 'bicak', .5); };
  const torba = (add, steps) => { add(0, 'hisirti', .35, .7); steps(0, 7, .36, .16); steps(.15, 7, .36, .13); add(1.4, 'gasp2', .16); add(3.9, 'viyk', .7); add(5.4, 'viyk2', .2); };
  const kapi = (add, steps) => { steps(0, 2, .36, .26); add(3.7, 'dsarj', .28); add(6.2, 'doorO', .5); steps(6.0, 8.2, .17, .24); steps(6.5, 7.4, .3, .24); add(7.7, 'doorC', .5); add(8.2, 'scream1', .5, .9); add(8.25, 'far', .2, 1.2); };
  const geri = (add, t) => { add(t, 'radio', .3, 1.5); for (let i = 0; i < 9; i++) add(t + .06 + i * .13, i % 2 ? 'click' : 'flicker', .3, .9 + i * .14); add(t + .1, 'hiper', .12, 1.8); };
  const EF = {
    guv(add, steps) { add(2.4, 'splat', .3, .8); add(2.65, 'scream5', .3, 1.15); steps(4.6, 6.5, .3, .26); add(6.4, 'gasp', .2); add(8, 'honk', .08, .8); steps(10.4, 13.2, .3, .24); add(13.7, 'hisirti', .25); pencere(add, steps, 13.4, 0, 5.9, torba); for (const t of [21.1, 23.5]) add(t, 'hisirti', .16, .8); add(19.9, 'click', .3); add(25.8, 'gasp2', .35); steps(27.6, 28.6, .16, .3); pencere(add, steps, 24.5, 4.1, 9.7, kapi); geri(add, 34.2); },
    dok(add, steps) { pencere(add, steps, 0, 0, 19, doktor); add(18.2, 'dsarj', .3); pencere(add, steps, 20.2, .4, 10.4, kapi); add(28.5, 'dhazir', .4); geri(add, 30.6); },
    ai(add, steps) { for (const t of [0, 5.2, 9.8, 14.6, 18.4, 22.2]) { add(t, 'radio', .16, 1.4); add(t + .03, 'sonar', .3, 1.2); } add(.8, 'sig', .3); for (const t of [2.9, 7.4, 12.6, 16.4, 19, 22.5]) add(t, 'bip', .2, 1.3); pencere(add, steps, 3.6, 1.6, 6.2, bar); pencere(add, steps, 2, 7.8, 12.6, doktor); pencere(add, steps, 13.2, 1.4, 5.2, torba); add(21.6, 'chime', .3); pencere(add, steps, 17.8, 4.4, 9.6, kapi); add(26.1, 'ding', .35); geri(add, 27.4); },
    pal(add, steps) {
      for (let t = .2; t < 4.2; t += .55) add(t, 'cup', .12, 1.6); pencere(add, steps, 4.4, 0, 6.4, bar); add(9.2, 'sig', .35, 1.2);
      add(10.9, 'unzip', .6); for (let i = 0; i < 9; i++) add(11.3 + i * .55, i % 3 ? 'pop' : 'viyk', i % 3 ? .1 : .14, 1.1 + (i % 4) * .12); add(17.6, 'click', .7); add(17.65, 'hisirti', .2); add(20.9, 'doorO', .5); steps(21.1, 22.4, .32, .26); add(22.6, 'doorC', .45); add(23.9, 'sig', .4, .9);
      add(24.35, 'click', .8); add(24.4, 'mantar', .7); add(24.45, 'korna', .55); add(24.9, 'korna', .4, 1.15); add(24.7, 'scream1', .4, .9); for (const [t, k] of [[24.8, 'laugh'], [25.2, 'islik'], [25.5, 'kutla'], [26.2, 'laugh2'], [26.6, 'islik']]) add(t, k, .28); add(24.7, 'jingle', .5); add(27, 'doorO', .6); steps(27.1, 27.9, .16, .3); add(28, 'cop', .8); add(28.05, 'sparks', .5); add(28.3, 'honk', .35, .6); add(28.55, 'fall', .5); add(28.8, 'dsarj', .3, 1.6); add(29, 'dzap', .8); add(29.05, 'bonk', .3); add(29.35, 'fall', .6);
      add(31.2, 'balon', .3, 1.2); for (let i = 0; i < 9; i++) add(31.3 + i * .34, 'hava', .16 - i * .012, 1.5 - i * .06); add(34.35, 'cup', .16, .8); add(34.5, 'honk', .1, .6); add(36.4, 'sig', .25); add(40.6, 'hisirti', .4); add(42.5, 'hisirti', .4, 1.2); add(44.5, 'sig', .3, 1.1); add(46.6, 'honk', .12, 1.1); add(49.5, 'hisirti', .25); add(52.8, 'cup', .3); add(54.4, 'cuffs', .6); add(56.4, 'honk', .2, .7);
    },
    kabuk(add, steps) { add(0, 'doorO', .4); for (let t = .3; t < 1.4; t += .28) add(t, 'cup', .16, 1.5); add(3.5, 'gasp2', .25, 1.3); add(6.8, 'sig', .3, 1.3); add(8.7, 'honk', .22, .7); add(9, 'expl2', .35); add(9.1, 'radio', .2); add(9.6, 'creak', .3, .7); },
    son(add) { for (let i = 0; i < 5; i++) add(1.9 + i * .8, i === 4 ? 'cuffs' : 'printer', i === 4 ? .5 : .16, 1.3); add(.3, 'tslam', .35); },
  };
  const DONGU = { guv: [['amb', .24, 0, 33, 34.2]], dok: [['amb', .2, 0, 30, 30.6]], ai: [['uzay', .1, 0, 26, 27.4]], pal: [['amb', .2, 0, 24, 24.4], ['amb', .2, 30, 55, 57]], kabuk: [['amb', .32, 0, 10, 11.6]] };
  const EV = [[0, 60], [.75, 60], [1, 62], [2, 60], [3, 65], [4, 64]];                // iyi ki doğdun ezgisini andıran kısa cümle
  const MZ = {
    guv(I) { const { yuru, badum, drop, mars, riser, sinsi, dus, pad, nabiz } = calgi(I); yuru(.3, [45, 0, 48, 47, 45], .2); drop(2.5, .5, 1.2); sinsi(4.7, 9, 0, .24); dus(9.2, [57, 56, 55], .22, .18); badum(10.4, .5); sinsi(11, 17.2, 2, .24); badum(17.6, .5); pad(19.5, [33, 40, 46], 6.4, .032); nabiz(19.6, 25.6, .8, .3, .7); drop(26, .7, 1.4); mars(26.1, 5, .8); mars(28.6, 7, .9); riser(29.6, 3.2); drop(32.75, 1, 1.6); },
    dok(I) { const { caz, badum, dus, pad, nabiz, riser, drop } = calgi(I); caz(.3, 2, .8, .8); badum(9.2, .7); caz(10.6, 1, .8, .7); badum(16, .5); caz(16.8, 1, .7, 0); pad(20.7, [33, 45, 52], 5, .024); caz(20.8, 1, .55, 0); dus(25.5, [57, 55, 52], .24, .18); nabiz(25, 28, .6, .4, .8); riser(26, 2.4); drop(28.4, .9, 1.6); badum(29.4, .6); },
    ai(I) { const { pad, box, nabiz, riser, drop, sinsi, badum, sub } = calgi(I), bip = (a, b, n) => { for (let t = a; t < b; t += .5) box(t, n[Math.floor((t - a) * 2) % n.length], .08, .3); }; pad(0, [33, 40, 47], 8, .03); bip(.2, 5, [81, 76, 83, 76]); bip(5.4, 9.6, [81, 77, 84, 77]); nabiz(5.4, 18, .8, .35, .9); pad(5.4, [32, 39, 45], 9, .03); bip(10, 14.4, [82, 78, 85, 78]); sinsi(14.7, 18.2, 3, .2); pad(18.4, [36, 43, 52], 4, .034); [72, 76, 79, 84].forEach((n, i) => box(18.6 + i * .3, n, .1, 1.2)); [72, 76, 79, 84].forEach((n, i) => box(21.7 + i * .16, n, .1, 1)); riser(23.4, 2.5); drop(26, .9, 1.4); },
    pal(I) { const { kutu, polka, drop, riser, pad, box, cinla, dus, badum, bell, caz, pluck } = calgi(I), ev = (a, v, k = 1, o = 0) => EV.forEach(([t, n]) => box(a + t * k, n + 12 + o, v, 1.4)); kutu(.2, 1, .15, 0, .5, .026, 1); kutu(4.5, 0, .1); pad(4.4, [48, 55, 60], 3, .02); ev(4.5, .13, .5); drop(7.4, .4, 1); dus(8.8, [64, 63, 62], .24, .14); kutu(10.9, 3, .15, 0, .5, .028, 1); pad(17.7, [33, 40, 45], 6.6, .026); cinla(18, [69, 0, 72, 0, 76], .5, .08, 2); riser(21.6, 2.7);
      drop(24.4, .8, 1.6); polka(24.4, 7, 1.15, 1.1, 1, 3); drop(28, .9, 1); drop(29, 1, 1.6); badum(34.4, .4); pad(36.6, [45, 52, 57], 5, .02); kutu(38.7, 1, .12, 0, .55, .022, 1); ev(41, .13, .62); pad(41, [48, 55, 60, 64], 7, .026); kutu(45.2, 1, .13, 0, .5, .024, 1); caz(49.5, 1, .7, 0); badum(54.7, .8); },
    kabuk(I) { const { pad, kutu, drop, riser } = calgi(I); pad(0, [45, 52, 57, 60], 8, .03); kutu(1.4, 2, .13, 12, .5, .0, 1); riser(7.4, 1.6); drop(9, .8, 2.4); },
    son(I) { const { polka, badum, box, pad } = calgi(I); polka(.3, 13, .9, .9, .8, 3); pad(6.6, [48, 55, 60, 64], 2.6, .03); EV.forEach(([t, n]) => box(6.4 + t * .32, n + 12, .15, 1.8)); badum(9 - .7, .7); },
  };
  return {
    snd: TUR_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
