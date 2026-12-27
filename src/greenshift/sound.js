'use strict';
/* Greenshift: korku filmi değil can sıkıntısı filmi. Güvenlik gelince marş, barda ağır ve yorgun caz, saat tıkırtısı; silah sesinden sonra müzik hiç yoktur.
   Koridordaki koşu tek neşeli yerdir (polka), Merkez konuşunca susar. Sondaki patlamadan sonra müzik ilk kez majör çalar. Kalıplar: src/film25/ses.js */
const GS_SES = ({ calgi, kayFx, kayNota }) => {
  const T = { kor: 0, bar: 28.4, olay: 66.6, revir: 84.2, kopru: 105.4, bar2: 119.3, kos: 144.9, bar3: 165.5, son: 185.3 }, EK = { amb: 1, tik: 1.4 };
  const cop = (add, t, v = .3) => { add(t, 'cop', v, 1.1); };
  const manga = (add, steps, a, b) => { for (let k = 0; k < 4; k++) steps(a + k * .07, b, .3, .3); };
  const saat = (add, a, b, v = .16) => { for (let t = a, i = 0; t < b; t += 1, i++) add(t, 'tik', v, i % 2 ? .92 : 1); };
  const bardak = (add, t, v = .35) => { add(t, 'cam', v, 1.3); };
  const EF = {
    kor(add, steps) {
      add(.35, 'megafon', .35); add(.6, 'ding', .3); manga(add, steps, .1, 4.8);
      steps(5, 6.2, .3, .26); add(5.7, 'gasp2', .16); cop(add, 5.75); add(9.4, 'hisirti', .4); add(9.9, 'printer', .22, 1.4); add(10.8, 'para2', .5);
      add(13.4, 'honk', .6); manga(add, steps, 13.85, 14.6); for (const t of [14.4, 14.5, 14.62, 14.7]) cop(add, t, .26); add(17.35, 'gasp', .2); add(17.6, 'cup', .5, .8); add(17.65, 'honk', .1, .7); add(18.6, 'para2', .5); add(18.85, 'honk', .1, .6);
      add(20.6, 'hisirti', .3); add(21.8, 'cup', .3, .7); add(26.3, 'kilit', .5); add(26.35, 'hisirti', .5); add(26.5, 'para2', .5, .9); add(27.4, 'sig', .3, 1.3);
    },
    bar(add, steps) {
      saat(add, .5, 15); add(3.2, 'sig', .22, .9); add(8.4, 'hisirti', .16); add(10.7, 'cup', .16); for (const t of [15.2, 15.35, 15.55, 15.75]) add(t, 'flicker', .5); add(15.8, 'gasp', .4); add(15.9, 'gasp2', .35, 1.1); for (let i = 0; i < 5; i++) add(15.7 + i * .05, 'buckle', .12, 1 + i * .08); for (let i = 0; i < 5; i++) add(18.9 + i * .06, 'buckle', .1, .8 + i * .06); add(19.1, 'ohh', .2, .9);
      saat(add, 20, 31, .18); add(26.2, 'buckle', .3); steps(26.7, 29.4, .4, .28); add(29.6, 'doorO', .18);
      add(31, 'silah', .85); add(31.04, 'silah', .3, .5); add(31.5, 'fall', .35, .8); saat(add, 33, 37, .22); steps(33.2, 34.6, .4, .16); bardak(add, 36.05); add(36.95, 'polis', .3);
    },
    olay(add, steps) { add(.15, 'attn', .3); manga(add, steps, .2, 1.8); add(.55, 'ohh', .3, 1.2); for (const t of [1.2, 1.5, 1.8]) cop(add, t, .22); add(2.2, 'megafon', .2, 1.2); add(4.5, 'sig', .16, .8); add(9.7, 'cuffs', .7); add(9.75, 'hisirti', .3); add(11.6, 'hisirti', .4); for (let i = 0; i < 4; i++) add(11.9 + i * .2, 'hisirti', .2, 1.3 + i * .1); add(14, 'click', .5); add(14.1, 'buzz', .3, .8); saat(add, 14.3, 17.3, .22); add(15.7, 'sig', .3); add(16.9, 'sig', .25, .85); },
    revir(add, steps) { add(.1, 'dhazir', .4); add(.45, 'dsarj', .4); add(1.3, 'dzap', .8); add(1.35, 'fall', .3, 1.2); add(2, 'gasp', .5); for (let t = 2.6; t < 9.5; t += .9) add(t, 'bip', .1, 1.2); add(8.5, 'sig', .4, .85); steps(9.6, 10.6, .3, .26); add(9.5, 'doorO', .35); add(10.7, 'hisirti', .3); add(12.6, 'printer', .4, 1.2); add(13.0, 'para2', .55); add(14.1, 'unzip', .5); add(14.3, 'hisirti', .35, .8); add(14.8, 'kur', .6); add(16.6, 'silah', .85); add(16.64, 'silah', .3, .5); add(16.66, 'splat', .5, 1.1); add(17.05, 'fall', .5, .85); for (const t of [17.4, 18.2]) add(t, 'bip', .1, .8); add(18.4, 'sig', .25, 1.3); add(19.3, 'hisirti', .35); add(20.0, 'para2', .55, .9); },
    kopru(add, steps) { for (const t of [.4, 2.6, 5, 9.1]) add(t, 'beep', .12, 1.2); steps(5.4, 6.2, .3, .22); steps(6.4, 7.4, .2, .28); add(6.9, 'gasp2', .14); add(7.2, 'click', .25); add(8.8, 'ohh', .16, 1.2); add(12.4, 'click', .25, .8); add(12.7, 'sig', .35); },
    bar2(add, steps) { saat(add, .4, 2.4, .2); add(2.6, 'silah', .6, 1.05); add(2.64, 'silah', .2, .5); add(3.1, 'fall', .22, .85); steps(3.4, 4.5, .4, .16); bardak(add, 4.65); saat(add, 5, 11, .14); steps(8.8, 10.8, .34, .26); add(11, 'buckle', .35); add(11.35, 'tslam', .35, 1.2); add(11.4, 'cup', .4, .7); add(13.55, 'cam', .3); add(14.9, 'sig', .3, .9); steps(15, 16.6, .34, .22); add(16.9, 'buckle', .3, 1.1); saat(add, 16.5, 19, .24); add(24.4, 'buckle', .3, 1.2); add(25, 'gasp2', .16, 1.1); },
    kos(add, steps) { steps(0, 4.5, .16, .34); steps(.08, 4.5, .17, .3); add(.5, 'islik', .3); add(2.6, 'laugh', .3); add(5.75, 'cup', .3); add(6.8, 'honk', .8); add(7.1, 'laugh2', .3); add(7.2, 'attn', .2); for (let k = 0; k < 5; k++) steps(8.4 + k * .05, 14, .15 + k * .013, .26); for (const [t, k, v, r] of [[9, 'laugh', .3, 1], [9.6, 'honk', .5, 1.1], [10.3, 'kutla', .3, 1], [10.8, 'islik', .3, 1], [11.4, 'honk', .5, .95], [12.1, 'laugh2', .3, 1.1], [12.8, 'honk', .5, 1.2], [13.2, 'para2', .4, 1]]) add(t, k, v, r); add(14, 'megafon', .5); add(14.05, 'radio', .3); add(17.2, 'sig', .3, .8); add(18.8, 'honk', .14, .6); },
    bar3(add) { saat(add, .4, 12.4, .2); add(2.2, 'sig', .2, .8); add(9.9, 'gasp2', .1); add(11.4, 'hisirti', .3); add(11.7, 'hisirti', .3, 1.2); add(12.6, 'mantar', 1); add(12.61, 'silah', .22, 1.5); add(12.65, 'slosh', .5, 1.4); for (let i = 0; i < 6; i++) add(12.8 + i * .06, 'buckle', .12, .9 + i * .07); add(12.9, 'gasp', .35); add(13.6, 'cup', .3, 1.3); add(15.4, 'slosh', .35, 1.6); for (let i = 0; i < 6; i++) add(16.2 + i * .07, 'cam', .16, 1.3 + i * .08); add(16.9, 'cam', .4, 1.7); add(16.95, 'cam', .3, 1.9); add(17.6, 'ic', .3); add(18.7, 'ohh', .25, 1.1); },
    son(add) { add(.3, 'tslam', .35); for (let i = 0; i < 5; i++) add(1.6 + i * .7, i === 4 ? 'para2' : 'printer', i === 4 ? .4 : .16, 1.3); },
  };
  const DONGU = { kor: [['amb', .2, 0, 27, 28.4]], bar: [['amb', .26, 0, 36, 38.2]], olay: [['amb', .22, 0, 17, 17.6]], revir: [['amb', .18, 0, 20, 21.2]], kopru: [['amb', .2, 0, 13, 13.9]], bar2: [['amb', .26, 0, 24.5, 25.6]], kos: [['amb', .18, 13.6, 20, 20.6]], bar3: [['amb', .24, 0, 12.4, 13.4]] };
  const MZ = {
    kor(I) { const { mars, badum, drop, cinla, pad, dus, nabiz } = calgi(I); cinla(.4, [72, 76, 79], .18, .08, 1); mars(.6, 8, .85); drop(5.75, .5, 1); mars(6.6, 7, .4); badum(10.8, .6); cinla(12.7, [81, 0, 76], .25, .07, .8); drop(14.5, .9, 1.4); nabiz(14.7, 17.2, .45, .4, .8); badum(18.5, .6); pad(20.3, [33, 40, 46], 6, .028); nabiz(20.6, 25.6, .8, .3, .7); badum(26.4, .8); dus(27.2, [57, 55, 52], .28, .13); },
    bar(I) { const { caz, pluck, pad, box, drop, dus } = calgi(I); caz(.4, 3, .55, .5); pluck(12.9, 40, .14, .8); pad(14.7, [33, 39, 45], 1.4, .03); drop(15.7, .6, 1.2); dus(17.5, [64, 60, 57], .3, .1); caz(19.4, 1, .4, .3); pad(23.8, [33, 40, 45], 5.4, .022); [57, 0, 52, 0, 45].forEach((n, i) => n && box(24.2 + i * .7, n + 12, .06, 2.2)); },
    olay(I) { const { mars, drop, badum, polka, dus, pluck } = calgi(I); drop(.5, .9, 1.4); polka(.6, 7, 1.05, 1, 1.1, 2); mars(5.9, 6, .5); badum(8.4, .6); mars(10, 5, .45); badum(12.6, .7); dus(14.2, [60, 57, 53, 50], .4, .14); pluck(17.1, 33, .2, .8); },
    revir(I) { const { riser, drop, pad, caz, badum, mars } = calgi(I); riser(.2, 1.1); drop(1.3, .8, 1.4); pad(2.4, [45, 52, 57, 60], 3, .03); caz(3.8, 1, .45, .4); drop(8.6, .5, 2); mars(9.7, 7, .5); badum(13, .7); badum(20, .6); },
    kopru(I) { const { caz, nabiz, riser, badum, pad, dus } = calgi(I); caz(.2, 1, .5, .4); pad(5.4, [33, 40, 46], 6.6, .03); nabiz(6, 12, .55, .3, 1); riser(7.4, 4.2); badum(12.1, .8); dus(12.9, [57, 53, 50], .25, .13); },
    bar2(I) { const { caz, pad, kutu, dus, pluck, sinsi } = calgi(I); pluck(.4, 33, .16, .8); pluck(1.4, 40, .12, .8); dus(9, [45, 43, 40], .5, .12); caz(11.4, 1, .45, .3); pad(18.4, [45, 52, 57], 4.4, .024); kutu(20.4, 2, .08, 0, .55, 0, 0); sinsi(23.9, 25.4, 5, .22); },
    kos(I) { const { polka, drop, badum, dus, pad } = calgi(I); polka(.2, 8, 1.1, 1, 1.1, 3); drop(6.8, .6, 1); polka(5, 6, .9, .8, .9, 3); drop(8.4, .9, 1.2); polka(8.4, 11, 1.2, 1.15, 1.15, 5); badum(14, .9); dus(16.6, [64, 60, 57, 52], .5, .1); pad(16.6, [33, 40, 45], 3, .02); },
    bar3(I) { const { caz, kutu, pad, box, bell } = calgi(I); caz(.4, 2, .45, .35); pad(10.2, [45, 52, 57], 2, .016); kutu(15.4, 2, .15, 0, .5, .032, 1); pad(15.4, [48, 55, 60, 64], 4.2, .03); [72, 76, 79, 84].forEach((n, i) => box(16.9 + i * .12, n, .12, 1.8)); },
    son(I) { const { mars, badum, pad } = calgi(I); mars(.3, 11, .6); pad(5.2, [48, 55, 60, 64], 2, .034); badum(6, .7); },
  };
  return {
    snd: GS_ASSETS.snd, kazanc: .9, loops: Object.entries(DONGU).flatMap(([k, l]) => l.map(([n, v, ...r]) => [n, v, ...r.map((x) => x + T[k])])),
    fx: (add, steps) => { for (const k in EF) EF[k](...kayFx(T[k], add, steps, EK)); }, score: (I) => { for (const k in MZ) MZ[k](kayNota(T[k], I)); },
  };
};
