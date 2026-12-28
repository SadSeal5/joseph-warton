'use strict';
/* Kaptan Ian: ciddi bir devlet filminin sesi. Müzik köpeğe kaptan muamelesi yapar: selamda ağır marş, kovalamacada polka, kablo takılınca müzik kutusu.
   "Hav." ve "O bir köpek!" sözlerinden sonra müzik susar. Havlama: tools/hav.py. Kalıplar: src/film25/ses.js */
const IAN_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { kart: 0, tur: 18.6, toplanti: 28, top: 56.4, kapi: 80.4, son: 102, defter: 113 }, EK = { amb: 1, tik: 1.4 };
  const pati = (add, a, b, d = .16, v = .12) => { for (let t = a, i = 0; t < b; t += d, i++) add(t, 'tik', v, 1.5 + (i % 2) * .16); };
  const suru = (steps, a, b, n) => { for (let k = 0; k < n; k++) steps(a + k * .05, b, .17 + k * .012, .22); };
  const EF = {
    kart(add, steps) {
      add(.3, 'chime', .2); steps(3.0, 4.7, .3, .32); add(4.6, 'doorO', .32); steps(5.0, 6.1, .32, .28); add(6.2, 'doorC', .3); add(6.7, 'chime', .16, 1.5); steps(6.75, 7.4, .3, .22); add(8.0, 'kartS', .55); add(9.62, 'click', .6, 1.3); add(9.72, 'kok', .3);
      pati(add, 11.7, 13.3); add(12.6, 'bip', .3, 1.2); add(12.7, 'doorO', .4); add(13.0, 'ding', .5); steps(13.8, 14.5, .34, .24); add(14.6, 'creak', .16, .8); add(16.2, 'attn', .35); add(16.25, 'buckle', .25, .8);
    },
    tur(add) { pati(add, .1, 9.3, .17, .14); for (let i = 0; i < 17; i++) { const t = (13.2 + i * 1.15 - .8 - 15) / 1.55; if (t > .05 && t < 9.2) { add(t, 'step' + (1 + i % 5), .5, .9 + (i % 3) * .06); add(t + .09, 'buckle', .2, 1.1 + (i % 4) * .05); } } add(1.2, 'gasp', .12); add(4.4, 'kok', .3); },
    toplanti(add) {
      for (const [t, k] of [[.5, 'page1'], [1.3, 'page2'], [2.0, 'creak']]) add(t, k, .2); add(5.2, 'hisirti', .25); add(7.0, 'page1', .22); add(8.7, 'creak', .15, .8); add(12.0, 'hav', .85); add(13.3, 'creak', .12, .7); add(14.9, 'tik', .3); add(15.7, 'gasp2', .12, .8);
      add(16.9, 'page2', .5); add(17.0, 'hisirti', .35); add(18.7, 'sig', .1, 1.2); add(21.9, 'creak', .2); pati(add, 22.0, 22.4, .12, .2); add(22.75, 'pop', .3, .7); add(23.0, 'ohh', .1, 1.2); add(23.6, 'viyk', .2); add(24.9, 'kalem', .4); add(25.7, 'tslam', .22, 1.1);
    },
    top(add, steps) {
      add(1.1, 'boing', .3, 1.2); add(1.72, 'boing', .22, 1.35); add(2.3, 'boing', .14, 1.5); add(1.4, 'hav2', .7); pati(add, 1.5, 3.2, .1, .22); add(2.45, 'megafon', .3); add(3.0, 'tslam', .3); suru(steps, 3.0, 4, 5);
      suru(steps, 4, 11, 6); pati(add, 4, 11, .1, .2); for (let i = 0; i < 11; i++) add(4.2 + i * .604, 'boing', .14, 1.2 + (i % 3) * .1); for (const [t, k] of [[5.4, 'hav'], [7.6, 'hav2'], [9.5, 'hav']]) add(t, k, .5); add(8.45, 'gasp', .2); for (const t of [6.2, 6.35, 9.9, 10.05]) add(t, 'flicker', .3);
      suru(steps, 11.4, 13.2, 5); add(11.9, 'bonk', .4, 1.3); for (let t = 12.4; t < 14; t += .13) add(t, 'hisirti', .22, 1.2 + (t * 7 % 1) * .3); add(12.5, 'hirla', .3); add(14.0, 'clang', .6); add(14.05, 'sparks', .4); add(15.4, 'sparks', .3); add(17.0, 'sparks', .25); steps(15.4, 16, .3, .25);
      add(18.45, 'lever', .5); add(18.6, 'cogun', .6); add(18.62, 'sparks', .5); for (let i = 0; i < 6; i++) add(18.7 + i * .1, 'click', .3, .9 + i * .06); add(19.2, 'ohh', .2, 1.1); add(20.6, 'sig', .14, 1.1); add(22.7, 'hav', .8);
    },
    kapi(add, steps) {
      steps(.1, 2.1, .32, .32); add(2.2, 'red', .5); add(3.55, 'red', .55); add(4.55, 'tslam', .2, 1.2); steps(4.8, 8.8, .5, .14); add(9.45, 'creak', .14, .7); add(10.2, 'tik', .3); add(10.7, 'buckle', .3, .8); add(12.9, 'ding', .3);
      for (let i = 0; i < 9; i++) add(14.3 + i * .2, 'bip', .24, 1 + i * .035); add(16.6, 'creak', .15, .8); add(18.5, 'viyk', .2); add(18.62, 'bip', .5, .8); add(20.3, 'sig', .35, .85);
    },
    son(add, steps) { for (const t of [.8, 3.6, 7.6]) add(t, 'sig', .08, .7); steps(.8, 4.2, .36, .24); add(1.3, 'doorO', .32); add(3.4, 'doorC', .3); add(4.4, 'cup', .4); add(5.1, 'creak', .16, .8); add(7.4, 'creak', .14, .7); add(8.2, 'tik', .25); },
    defter(add) { add(.05, 'tslam', .3); add(.95, 'hav', .85); },
  };
  const DONGU = { kart: [['amb', .16, 0, 18.4, 18.6]], tur: [['amb', .2, 0, 9.2, 9.4]], toplanti: [['amb', .14, 0, 28, 28.4]], top: [['amb', .2, 0, 23.8, 24]], kapi: [['amb', .2, 0, 21.4, 21.6]], son: [['amb', .14, 0, 10.8, 11]] };
  const MZ = {
    kart(I) { const { kutu, pad, cinla, badum } = calgi(I); kutu(.2, 3, .1, 0, .5, .018, 1); cinla(6.8, [79, 76], .3, .1); cinla(9.65, [72, 76, 79, 84], .12, .12); cinla(13.0, [67, 72, 76], .14, .15); pad(14.2, [48, 55, 60], 4.2, .03); badum(16.3, .5); },
    tur(I) { const { mars, pad } = calgi(I); mars(.1, 18, .55, 3); pad(0, [48, 55, 60, 64], 4.6, .026); pad(4.6, [43, 50, 59, 62], 4.6, .026); },
    toplanti(I) { const { pad, pluck, drop, caz, dus, cinla } = calgi(I); drop(.05, .4, 1.4); pad(.1, [36, 43, 48], 4.8, .034); [48, 0, 43, 0, 45, 0, 43].forEach((n, i) => n && pluck(1 + i * .6, n, .15, 1.4)); pad(5, [41, 48, 53], 6.4, .024);
      cinla(16.6, [67, 64, 60], .3, .08); caz(18.6, 1, .32, .2, 3); pad(24.2, [48, 55, 60, 64], 4, .032); dus(25.8, [60, 64, 67], .16, .1); },
    top(I) { const { polka, riser, drop, sinsi, badum, kutu, cinla, pad } = calgi(I); riser(.6, 1.8); drop(2.5, .8, 1.2); polka(2.5, 18, 1.15, 1, 1.15, 3); badum(11.9, .7); sinsi(12.4, 14, 3, .2); pad(14.2, [41, 48, 53], 4, .024); riser(17.2, 1.35); drop(18.6, .8, 1.4); cinla(18.65, [72, 76, 79, 84, 88], .1, .15); kutu(19.1, 2, .13, 0, .5, .03, 1); },
    kapi(I) { const { sinsi, pad, badum, nabiz, mars } = calgi(I); sinsi(.1, 2.1, 3, .22); badum(2.25, .5); sinsi(4.4, 7.8, 3, .16);  pad(11.0, [36, 43, 48], 2, .026); nabiz(12.9, 16.2, .55, .3, .8); mars(16.2, 3, .4, 3); },
    son(I) { const { kutu, pad } = calgi(I); kutu(.3, 2, .09, 0, 1, .016, 1); pad(9.1, [48, 55], 1.4, .016); },
    defter(I) { const { polka } = calgi(I); polka(1.5, 3, .8, 1, .8, 3); },
  };
  return {
    snd: IAN_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
