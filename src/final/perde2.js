'use strict';
/* 2. Perde: Klon Josephler (komedi, 4 dakika). Dedektif duvarın arkasını bulur; makineden çıkan korkak Josephler istasyona dağılır.
   'kop' yeni kopyalar: atkıları doğuştan kırmızı. 'joe' gerçek Joseph: atkısı siyah (üstüne çorba dökülene kadar). */
{
  SETS.kantin = mkSet(['####NNNN####NNN##D#', ...Array(5).fill('#ccccccccccccccccc#'), 'L'.repeat(19)]);
  SETS.nezaret = mkSet(['#############', ...Array(4).fill('#kkkkkkkkkkk#'), 'L'.repeat(13)]);
  const AMB = [.27, .24, .31], TAMB = [.16, .13, .17], GUN = [.36, .36, .42], PAL = '#ffd84a', ASC = '#fff1d6', DOK = '#cfeef0', TOMATO = [.9, .16, .05];
  const hep = (K, L, s, a, b, t, col = SAY.kopya, y = 1.35) => L.forEach(([x, z], i) => K.tell(s, x, z, a + i * .06, b, t, col, y));
  const say = (K, n) => K.hud.push(['KOPYA ' + n, '#ff5a4e']);

  /* ---- mekanlar ---- */
  const leke = (K, x, z, k) => { if (k > 0) K.flat('blood1', x - .75 * k, z - .6 * k, x + .75 * k, z + .6 * k, .013, { tint: [2.4, 1.6, 1.2], e: .3 }, 1); };   // yere dökülen çorba
  const tabak = (K, x, z, y = .5, o = {}) => K.bb('corba', x, z, { y, s: .6, e: .12, ...o });
  function kantin(K, o = {}) {
    const lv = o.lv ?? .8, d = o.door || 0; K.door = d; drawSet(K, SETS.kantin, { door: d, doorCol: DOORLIT, lamps: [[2.6, lv], [10, lv], [15.8, lv * .8]] });
    K.prop('ocak', 2.4, 1.4, { s: 1.05 }); K.prop('vend', 8.6, 1.35, { s: 1.12 }); K.light(8.6, .7, 1.9, 2.4, [1, .35, .35], .45); K.prop('cola', 9.7, 1.35, { s: 1.12 }); K.light(9.7, .7, 1.9, 2.4, [.4, .45, 1], .45); K.prop('plant5', 16.2, 1.5); K.bb('intercom', 11.5, 1.03, { y: .5 }); K.bb('posNT', 10.9, 1.03, { y: .42 });
    masa(K, 3.6, 6.6, 1.95, 2.6); K.bb('tencere', 4, 2.3, { y: .5, s: .95, e: .1 }); for (let i = 0; i < 6; i++) { const u = (K.rt * .5 + i / 6) % 1; K.bit(4 + Math.sin(K.rt + i * 2) * .06 * u, 1.05 + u * .5, 2.32, .02 + u * .04, [.8, .8, .82], .25 * (1 - u)); }
    for (let i = 0; i < (o.tabak ?? 3); i++) tabak(K, 5.9 - i * .5, 2.3);
  }
  /* yılan gibi kıvrılan yemek sırası: k kadar adım ilerlemiş */
  const YER = (i) => { const r = Math.floor(i / 13), j = i % 13; return [7.4 + (r ? 1.4 : 0) + (r % 2 ? 12 - j : j) * .66, 2.35 + r * .85, r % 2 ? 'e' : 'w']; };
  const sira = (K, k, n = 39, f = 0) => { const a = Math.floor(k), u = ss(.55, 1, k - a); for (let i = f; i < n; i++) { const p = YER(i), q = i ? YER(i - 1) : [7.4, 1.5, 'n']; if (!i && u > .9) continue; kop(K, i + a, lerp(p[0], q[0], u), lerp(p[1], q[1], u), p[2]); } };
  const bipDon = (K, x, z, t, o = {}) => { const n = o.bozuk ? 'bipX' : 'bipA' + (K.calm ? 0 : Math.floor(K.rt * 9) % 2), y = o.bozuk || K.calm ? 0 : .03 + .03 * Math.sin(K.rt * 14); K.shadow(x, z, .3, .7); K.bb(n, x, z, { s: 1.12, y, flip: o.flip ? 1 : 0, rot: o.rot || 0, e: .2 }); if (!o.bozuk) K.light(x, .7, z + .6, 2.4, RED, .5 + .5 * Math.abs(Math.sin(K.rt * 9))); };
  const kap = (K, o = {}) => { corridor(K, { lamp: .75, ...o }); };
  const ZOM = ['zmad', 'zhain', 'ztem', 'zgrd', 'zkar'];

  const film = [
    /* ---- 0-72: duvarın arkası ---- */
    { t: [0, 9], cam: [[0, 4.1, .75, 1.6, 3.6, 24, 0], [4, 4.1, .8, 1.6, 3.2, 22, 0], [9, 4, .82, 1.5, 2.6, 20, 0]], draw(K, t) {   // fare
      const bak = inR(t, 4.6, 8.6) ? .35 : 1; tunel(K, t, { n: 11, renk: [1, .24, .16], delik: bak * (.85 + .15 * hash(Math.floor(K.rt * 10), 5)), fener: .3, cop: 9 }); joe(K, 4.25, 1.45, t < 1.2 ? 's' : t < 6.6 ? 's' : 'w', { shake: .07, sy: .93 }); K.light(4.3, 1.1, 2.7, 2.4, [1, .9, .8], .8);
      K.tell('Y-yok. Burada kimse yok.', 4.25, 1.45, .9, 2.8, t, COL.joe, 1.2); K.tell('Kimse yoksa kim konuştu?', DELIK, 1.05, 3.1, 4.9, t, SAY.det, 1.2); K.tell('...Fare.', 4.25, 1.45, 5.2, 6.5, t, COL.joe, 1.2); K.tell('Fareler kekelemez.', DELIK, 1.05, 6.8, 8.7, t, SAY.det, 1.2); return { amb: TAMB, set: 'tunel', fade: ss(0, .5, t) }; } },

    { t: [9, 17], cam: [[0, 5.4, .7, 1.6, 4.6, 27, -3], [4.4, 5.6, .7, 1.6, 4.4, 27, 0], [8, 5.4, .75, 1.7, 3.9, 25, 0]], draw(K, t) {   // kapıymış
      const vur = [2.2, 3.2].reduce((a, v) => a + hit(t, v, 9), 0), kay = ss(4, 4.7, t), p = at([[4.9, 6.5, .75, 's'], [5.6, 6.5, 1.65, 's'], [99, 6.5, 1.65, 's']], t); K.door = kay; tunel(K, t, { n: 11, kay, kayRenk: [1, .3, .2], renk: [1, .24, .16], fener: .5, cop: 9 }); joe(K, 4, 1.6, 'e', { shake: .07, rot: hit(t, 2.2, 6) * .1 + hit(t, 3.2, 6) * .1, foot: 1 });
      for (const v of [2.2, 3.2]) K.burst(6.5, 1, 1.08, t - v, 12, [.6, .58, .55], 1.6, v * 10, .02, 1); if (t > 4.6) { dt(K, p.x, p.z, t > 7 ? 'w' : p.dir, { noShadow: p.z < 1.1 }); K.light(p.x, 1.1, p.z + 1.2, 2.6, [1, .9, .8], .7); } K.light(4, 1.1, 2.8, 2.2, [1, .9, .8], .6);
      K.tell('Geri çekil. Duvarı kırıyorum.', 6.5, 1.05, .3, 2.1, t, SAY.det, 1.2); K.tell('Klik.', 6.5, 1.05, 3.9, 4.6, t, '#ffffff', 1.2); K.tell('...Kapıymış.', 6.5, 1.65, 5.6, 7.6, t, SAY.det, 1.35); return { amb: TAMB, set: 'tunel', shake: vur * .5, punch: vur * .3 }; } },

    { t: [17, 30], cam: [[0, 4.8, .75, 1.8, 4, 26, 2], [5, 4.8, .8, 1.8, 3.6, 24, 0], [13, 4.7, .82, 1.8, 3.2, 23, -2]], draw(K, t) {   // seni vurmuştum
      K.door = 1; tunel(K, t, { n: 11, kay: 1, kayRenk: [1, .3, .2], renk: [1, .24, .16], fener: .6, cop: 9 }); joe(K, 3.95, 1.75, 'e', { shake: .06 }); dt(K, 5.55, 1.75, 'w'); if (inR(t, 3.9, 12)) silah(K, 5.55, 1.75, 'w'); K.light(4.7, 1.2, 3, 3, [1, .92, .84], .9);
      K.tell('Seni vurmuştum.', 5.4, 1.75, .6, 2.2, t, SAY.det, 1.4); K.tell('B-beni değil.', 4.1, 1.75, 2.5, 3.8, t, COL.joe, 1.4); K.tell('Kanıtla.', 5.4, 1.75, 4.1, 5.2, t, SAY.det, 1.4); K.tell('A-atkım siyah.', 4.1, 1.75, 5.5, 6.9, t, COL.joe, 1.4); K.tell('Vurduğum adamınki de siyahtı.', 5.2, 1.75, 7.2, 9.2, t, SAY.det, 1.4); K.tell('O-o ilk kopyaydı. Çipsiz.', 4.2, 1.75, 9.5, 11.5, t, COL.joe, 1.4); K.tell('...', 5.4, 1.75, 11.8, 12.8, t, SAY.det, 1.4); return { amb: TAMB, set: 'tunel' }; } },

    { t: [30, 38], cam: [[0, 2.9, .8, 1.5, 3.4, 22, 0], [8, 2.7, .85, 1.4, 2.8, 20, 0]], draw(K, t) {   // on bir çizik
      tunel(K, t, { n: 11, renk: [1, .24, .16], fener: .4, cop: 9 }); dt(K, 2.05, 1.6, t < 3.2 ? 'n' : 'e'); joe(K, 3.6, 1.7, 'w', { shake: .05, sy: 1 - ss(6, 6.6, t) * .08 }); K.light(2.6, 1.1, 2.5, 2.6, [1, .92, .82], .8);
      K.tell('On bir çizik.', 2.1, 1.6, .5, 1.8, t, SAY.det, 1.3); K.tell('H-hepsini saydım.', 3.4, 1.7, 2, 3.4, t, COL.joe, 1.3); K.tell('Hiçbirinde çıkmadın.', 2.2, 1.6, 3.7, 5.3, t, SAY.det, 1.3); K.tell('...K-korktum.', 3.4, 1.7, 5.8, 7.6, t, COL.joe, 1.25); return { amb: TAMB, set: 'tunel' }; } },

    { t: [38, 46], cam: [[0, 4.8, .8, 1.8, 3.5, 24, -2], [4, 4.9, .8, 1.8, 3.6, 24, 0], [5, 5.4, .75, 1.7, 4.4, 26, 2], [8, 5.4, .75, 1.7, 4.2, 26, 2]], draw(K, t) {   // tık
      K.door = 1; const z = ss(3.6, 4.4, t); tunel(K, t, { n: 11, kay: 1, kayRenk: [1, .3, .2], renk: [1, .24, .16], fener: .6, cop: 9 }); if (t > 3.6) { zom(K, 'zmad', 6.42, lerp(.3, .95, z), 's', 0); zom(K, 'ztem', 6.75, lerp(.2, .8, z), 's', 1); } joe(K, 4, 1.75, 'e', { shake: t > 4 ? .08 : .06, y: hit(t, 1.9, 8) * .14 + hit(t, 4.2, 8) * .14 }); dt(K, 5.5, 1.85, t < 6.6 ? 'w' : 'e'); if (t < 3.4) silah(K, 5.5, 1.85, 'w'); else if (t > 6.6) silah(K, 5.5, 1.85, 'e'); K.light(4.9, 1.2, 3.1, 3, [1, .92, .84], .85);
      if (t > 1.9) K.hud.push(['MERMİ: 0', '#ff5a4e']); K.tell('Yine de vurmam lazım.', 5.4, 1.85, .2, 1.7, t, SAY.det, 1.4); K.tell('Tık.', 5, 1.85, 1.9, 2.5, t, '#ffffff', 1.05); K.tell('Unutmuşum.', 5.4, 1.85, 2.7, 3.9, t, SAY.det, 1.4); K.tell('!', 4, 1.75, 4.2, 4.8, t, '#ff5a4e', 1.35); K.tell('A-arkanda.', 4.1, 1.75, 4.9, 5.9, t, COL.joe, 1.35); K.tell('Kaç tane?', 5.4, 1.85, 6, 6.8, t, SAY.det, 1.4); K.tell('B-beş.', 4.1, 1.75, 6.9, 7.8, t, COL.joe, 1.35); return { amb: TAMB, set: 'tunel', shake: t > 3.6 ? .06 : 0 }; } },

    { t: [46, 54], cam: [[0, 5, .7, 3.2, 6.6, 31, 3], [2.4, 5.2, .7, 3.2, 6, 30, 0], [8, 6.6, .7, 2.6, 6.2, 30, -3]], draw(K, t) {   // korkaklar kaçar
      const kac = 2.6, vur = hit((K.rt * 4) % 1 / 4, 0, 9); oda(K, t, { n: 11, pod: 'B', podI: 1.4, pop: hit((t * 2) % 1 / 2, 0, 8) * .5, lamp: .3, desk: .3, wall: .4, door: 1, doorCol: [1, .9, .8] }); K.light(8.5, 1.1, 2.2, 5, DOORLIT, .9); say(K, 46 + Math.floor(t)); for (let i = 1; i < 8; i++) cikan(K, i * 3, t - i, 2.2 + (i % 2) * .2);
      const cik = (x, z, d) => at([[d, x, z, 's'], [d + .9, 7.6, 2.9, 'e'], [d + 1.4, 8.5, 1.9, 'n'], [d + 1.8, 8.5, .6, 'n'], [99, 8.5, .6, 'n']], t);
      ZOM.forEach((n, i) => { const X = 3.2 + i * .75, Z = 4.5 + (i % 2) * .45, p = cik(X, Z, kac + .5 + i * .55); if (p.z > .75) { const u = t > kac + .5 + i * .55; zom(K, n, p.x, p.z, u ? p.dir : t < kac ? 's' : 'n', i); } });
      const L = []; for (let i = 0; i < 20; i++) { const X = 2.6 + (i * 5 % 11) * .55, Z = 2.4 + (i * 4 % 5) * .42, d = kac + .3 + hash(i, 15) * 3, p = cik(X, Z, d); if (p.z > .75) kop(K, i, p.x, p.z, t < 1.4 ? 's' : t < d ? 's' : p.dir, { shake: t > kac ? .12 : .045, y: t > kac ? Math.abs(Math.sin(t * 11 + i)) * .08 : 0, noShadow: p.z < 1.1 }); if (i % 4 === 0) L.push([X, Z]); }
      K.tell('Z-zombi.', 4.8, 2.8, 1, 2.1, t, SAY.kopya, 1.4); hep(K, L.slice(0, 4), '!', 2.1, 2.7, t, '#ff5a4e'); K.tell('AAAAAA!', 5, 3, 2.7, 4.6, t, SAY.kopya, 1.6); K.tell('Beyin... dur, dur!', 4.6, 4.7, 3.6, 5, t, '#9fd08a', 1.3);
      return { amb: AMB, set: 'room', shake: inR(t, kac, 6.4) ? .2 + vur * .12 : .04 }; } },

    { t: [54, 64], cam: [[0, 5.6, .75, 3, 5.4, 30, 3], [4, 5.7, .75, 3, 4.6, 28, 0], [10, 5.7, .8, 3, 4.2, 27, -2]], draw(K, t) {   // düğmesi yok
      const pop = hit(t, 2.4, 5), k = t - 2.4; oda(K, t, { n: 11, pod: 'B', podI: 1.1, pop, lamp: .4, desk: .5, wall: .5, door: 1, doorCol: [1, .9, .8] }); K.light(8.5, 1.1, 2.2, 4, DOORLIT, .6); say(K, 54 + (k > 0 ? 1 : 0)); K.pool(2.2, 4.3, 1.05, 3); yatan(K, 'joe', 2.6, 4.2, { sc: 1 });
      if (k > 0) { const p = at([[0, 5.55, 2.2, 's'], [.4, 5.7, 2.9, 's'], [1.6, 5.7, 2.9, 'e'], [2.5, 8.2, 2.5, 'e'], [3, 8.5, .6, 'n'], [99, 8.5, .6, 'n']], k); if (p.z > .75) kop(K, 8, p.x, p.z, k < 1.6 ? 's' : p.dir, { y: Math.sin(clamp(k / .4) * Math.PI) * .25, noShadow: p.z < 1.1 }); } K.burst(6.2, .3, 2.2, t - 1, 16, [1, .8, .4], 1.8, 31, .02);
      dt(K, 6.9, 2.9, t < 1.4 ? 'w' : t < 5 ? 's' : 'w'); joe(K, 4.3, 3.5, 'e', { shake: .05 }); K.light(5.6, 1.2, 4.6, 3.4, [1, .93, .86], .75); K.tell('Fişini çektim.', 6.9, 2.9, .4, 1.9, t, SAY.det); K.tell('M-merhaba.', 5.7, 2.9, 2.9, 3.9, t, SAY.kopya); K.tell('...Kapat şunu.', 6.9, 2.9, 4.3, 5.6, t, SAY.det); K.tell('K-kapatma düğmesi yok.', 4.5, 3.5, 5.8, 7.4, t, COL.joe); K.tell('Ç-çalarken bakmadım.', 4.5, 3.5, 7.8, 9.6, t, COL.joe);
      return { amb: AMB, set: 'room', punch: pop * .5, shake: hit(t, 1, 7) * .15 }; } },

    { t: [64, 74], cam: [[0, 7.1, .75, 2.8, 5.8, 30, 0], [10, 7.3, .78, 2.7, 5.2, 29, 0]], draw(K, t) {   // en son ne zaman çıktın
      const C = [.6, 2.6, 4.6, 6.6], pop = C.reduce((a, v) => a + hit(t, v, 6), 0), d = at([[0, 9.1, 3, 'w'], [8.7, 9.1, 3, 'w'], [9.2, 8.5, 2.2, 'n'], [10, 8.5, 1, 'n']], t), yur = ss(8.9, 10, t); oda(K, t, { n: 11, pod: 'B', podI: .9, pop: pop * .7, lamp: .4, desk: .6, wall: .5, door: 1, doorCol: [1, .9, .8] }); K.light(8.5, 1.1, 2.2, 4, DOORLIT, .9); say(K, 55 + C.filter((v) => t >= v).length); C.forEach((v, i) => cikan(K, i + 3, t - v, 2.2 + (i % 2) * .15)); dt(K, d.x, d.z, d.dir); joe(K, 7 + yur * .4, 3.5, 'e', { shake: .05 + (t > 6 ? .02 : 0) }); K.light(7.9, 1.2, 4.7, 3.4, [1, .93, .86], .8);
      K.tell('Revire gidiyoruz.', 9, 3, .4, 1.8, t, SAY.det, 1.4); K.tell('B-ben burada beklesem?', 7.1, 3.5, 2, 3.7, t, COL.joe, 1.4); K.tell('En son ne zaman çıktın?', 8.8, 3, 3.9, 5.5, t, SAY.det, 1.4); K.tell('K-kahve makinesini aldığım gece.', 7.1, 3.5, 5.8, 7.9, t, COL.joe, 1.4); K.tell('Yürü.', 9, 3, 8.1, 9.2, t, SAY.det, 1.4); return { amb: AMB, set: 'room', punch: pop * .25, fade: 1 - ss(9.7, 10, t) }; } },

    /* ---- 74-122: Joseph dolu istasyon ---- */
    { t: [74, 83], cam: [[0, 11.5, .8, 1.9, 2.7, 22, 0], [2.6, 11.5, .8, 2, 2.9, 23, 0], [6, 11.3, .6, 2.6, 8.4, 33, 0], [9, 11.3, .6, 2.6, 8.8, 34, 0]], draw(K, t) {   // hepsi ben miyim
      K.door = 1; kap(K, { door: 1, doorCol: [.5, .3, .28], lamp: .9 }); const g = ss(.2, 1, t); joe(K, 11.5, lerp(.95, 1.75, g), 's', { shake: .06 }); dt(K, 12.35, 1.9, 'w'); K.light(11.6, 1.2, 3.4, 2.8, [1, .95, .9], .7);
      for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, z = 2.5 + (i % 5) * .5, v = .35 + hash(i, 30) * .4, u = (hash(i, 31) * 22 + t * v * s + 220) % 22, x = 1 + u + Math.sign(u - 10.5) * 3 * (1 - ss(1.8, 4.4, t)), d = Math.floor(t * .4 + hash(i, 32) * 6) % 5; kop(K, i, x, z, d === 0 ? 's' : s > 0 ? 'e' : 'w'); }
      K.tell('...', 11.5, 1.75, 1.6, 2.6, t, COL.joe, 1.3); K.tell('H-hepsi ben miyim?', 11.5, 1.75, 3.9, 5.7, t, COL.joe, 1.5); K.tell('Maalesef.', 12.4, 1.9, 5.8, 7, t, SAY.det, 1.5); return { amb: GUN, set: 'corr' }; } },

    { t: [83, 91], cam: [[0, 8.6, .75, 2.4, 4.4, 27, 2], [8, 8.6, .8, 2.4, 3.8, 26, -2]], draw(K, t) {   // önce siz
      kap(K); kop(K, 0, 7.9, 2.5, 'e'); kop(K, 2, 9.4, 2.5, 'w'); for (let i = 0; i < 5; i++) kop(K, i + 5, 10.4 + i * .7, 2.5 + (i % 2) * .12, 'w'); K.light(8.6, 1.2, 3.8, 3, [1, .95, .9], .6);
      K.tell('Ö-önce siz.', 7.9, 2.5, .3, 1.7, t, SAY.kopya, 1.4); K.tell('Y-yok, önce siz.', 9.3, 2.5, 1.9, 3.3, t, SAY.kopya, 1.4); K.tell('R-rica ederim.', 7.9, 2.5, 3.5, 4.8, t, SAY.kopya, 1.4); K.tell('I-ısrar ediyorum.', 9.3, 2.5, 5, 6.4, t, SAY.kopya, 1.4); return { amb: GUN, set: 'corr' }; } },

    { t: [91, 98], cam: [[0, 9.6, .5, 2.9, 11, 35, 0], [3, 9.6, .5, 2.9, 10.4, 34, 0], [7, 7, .7, 2.5, 5.8, 30, 0]], draw(K, t) {   // yemek sırası
      kantin(K); K.actor('asc', 5.4, 1.6, 'e', {}); sira(K, clamp(t - 5.6)); K.light(6.4, 1.3, 3.8, 3.6, [1, .95, .88], .55); K.tell('İsim?', 5.4, 1.6, 2.6, 3.5, t, ASC, 1.5); K.tell('J-Joseph Warton.', 7.4, 2.35, 3.7, 5.1, t, SAY.kopya, 1.4); K.tell('Sıradaki.', 5.4, 1.6, 5.2, 6.3, t, ASC, 1.5); return { amb: GUN, set: 'kantin' }; } },

    { t: [98, 107], cam: [[0, 6.7, .8, 2.4, 4.4, 27, 0], [9, 6.6, .82, 2.4, 3.7, 25, 0]], draw(K, t) {   // hep aynı isim
      kantin(K); K.actor('asc', 5.4, 1.6, 'e', {}); sira(K, t < 3.4 ? clamp(t - 2.6) : 1 + clamp(t - 7.8)); K.light(6.4, 1.3, 3.8, 3.4, [1, .95, .88], .65);
      K.tell('İsim?', 5.5, 1.6, .1, .9, t, ASC, 1.5); K.tell('J-Joseph Warton.', 7.4, 2.35, 1, 2.2, t, SAY.kopya, 1.4); K.tell('Sıradaki. İsim?', 5.5, 1.6, 2.4, 3.6, t, ASC, 1.5); K.tell('J-Joseph Warton.', 7.4, 2.35, 3.8, 5, t, SAY.kopya, 1.4); K.tell('...Aldın sen.', 5.5, 1.6, 5.2, 6.4, t, ASC, 1.5); K.tell('O b-ben değildim.', 7.4, 2.35, 6.6, 8.1, t, SAY.kopya, 1.4); return { amb: GUN, set: 'kantin' }; } },

    { t: [107, 116], cam: [[0, 6.8, .8, 2.4, 4.5, 27, 0], [9, 6.7, .82, 2.4, 3.8, 25, 0]], draw(K, t) {   // herkes öyle diyor
      kantin(K, { tabak: t > 7.2 ? 2 : 3 }); K.actor('asc', 5.4, 1.6, 'e', {}); const u = ss(4.6, 5.4, t), x = lerp(7.4, 6.5, u); dt(K, x, 2.35 + u * .85, u > .6 ? 's' : 'w'); joe(K, lerp(8.1, 7.4, u), 2.35, 'w', { shake: .05 }); sira(K, 0, 36, 2); if (t > 7.2) tabak(K, 7.08, 2.42, .42); K.light(6.6, 1.3, 3.9, 3.4, [1, .95, .88], .75);
      K.tell('İsim?', 5.5, 1.6, .2, 1, t, ASC, 1.5); K.tell('Ben Joseph değilim.', 7.3, 2.35, 1.1, 2.6, t, SAY.det, 1.4); K.tell('Herkes öyle diyor.', 5.6, 1.6, 2.8, 4.3, t, ASC, 1.5); K.tell('B-ben Joseph\'im.', 7.4, 2.35, 5.3, 6.6, t, COL.joe, 1.4); K.tell('Nihayet dürüst biri.', 5.7, 1.6, 6.9, 8.6, t, ASC, 1.5); return { amb: GUN, set: 'kantin' }; } },

    { t: [116, 123], cam: [[0, 10.4, .75, 3.3, 5.4, 29, -3], [7, 10.6, .75, 3.3, 4.8, 28, 3]], draw(K, t) {   // sıcak
      kantin(K); masa(K, 8, 13, 3, 3.75); for (let i = 0; i < 7; i++) { const x = 8.35 + i * .72, y = .5; tabak(K, x, 3.45, y); kop(K, i, x, 2.85, 's', { rot: inR(t, 4.7, 6.2) ? -.06 : 0, foot: 1 }); for (let j = 0; j < 3; j++) { const u = (K.rt * .7 + j / 3 + i * .3) % 1; K.bit(x + Math.sin(K.rt * 2 + i + j) * .03, .72 + u * .3, 3.47, .012 + u * .015, [.85, .85, .87], .3 * (1 - u)); } }
      K.light(10.5, 1.3, 4.8, 4, [1, .95, .88], .7); for (let i = 0; i < 7; i++) if (i % 2 === 0) K.tell('S-sıcak.', 8.35 + i * .72, 2.85, .5 + i * .4, 1.6 + i * .4, t, SAY.kopya, i % 4 ? 1.55 : 1.35); K.tell('Üff.', 8.9, 2.85, 4.7, 6, t, SAY.kopya, 1.35); K.tell('Üff.', 10.5, 2.85, 4.85, 6, t, SAY.kopya, 1.5); K.tell('Üff.', 12.1, 2.85, 5, 6, t, SAY.kopya, 1.35); return { amb: GUN, set: 'kantin' }; } },

    /* ---- 123-190: palyaço ve güvenlik ---- */
    { t: [123, 133], cam: [[0, 10, .75, 3.6, 4.8, 28, 2], [6, 10, .8, 3.5, 4.2, 27, 0], [10, 9.4, .8, 3.7, 3.2, 24, 0]], draw(K, t) {   // şaka
      kantin(K); const G = [[10.6, 3.2], [11.4, 3.6], [10.9, 4.2], [11.9, 3], [12, 4.3]]; K.actor('pal', 8.9, 3.6, t > 8 ? 's' : 'e', { hold: ['horn_r'], y: Math.abs(Math.sin(Math.min(t, 6) * 4)) * .05, sy: 1 - ss(8, 8.6, t) * .06 }); G.forEach(([x, z], i) => kop(K, i + 2, x, z, 'w')); K.light(10, 1.3, 5.1, 3.8, [1, .95, .88], .75);
      K.tell('Bir Joseph bara girmiş!', 9.2, 3.6, .5, 2.2, t, PAL, 1.4); hep(K, [[11.3, 3.6]], 'S-sonra?', 2.4, 3.5, t); K.tell('Korkmuş, çıkmış!', 9.2, 3.6, 3.7, 5.2, t, PAL, 1.4); hep(K, [[10.5, 3.2], [11.9, 4.2]], 'H-haklı.', 6.2, 7.6, t); K.tell('...', 8.9, 3.6, 8.4, 9.8, t, PAL, 1.3); return { amb: GUN, set: 'kantin', punch: hit(t, 5.3, 8) * .3 }; } },

    { t: [133, 143], cam: [[0, 4.2, .75, 2.6, 4.6, 28, 2], [2.4, 4.8, .75, 2.6, 4.4, 28, 0], [2.6, 11.4, .75, 2.6, 4.6, 28, 0], [4.8, 12, .75, 2.6, 4.4, 28, 0], [5, 18.6, .75, 2.6, 4.4, 28, -2], [6.4, 18.4, .75, 2.6, 4, 27, 0], [10, 17.9, .7, 2.8, 2.9, 25, 0]], draw(K, t) {   // aynı şaka
      kap(K); const s = t < 2.5 ? 0 : t < 4.9 ? 1 : 2, X = [3.9, 11, 17.9][s], a = [0, 2.5, 4.9][s], son = t > 6.6, o = ss(6.8, 7.4, t); [3.9, 11, 17.9].forEach((x, j) => { for (let i = 0; i < 3; i++) kop(K, i + j * 5, x + 1.3 + i * .55, 2.6 + (i % 2) * .55, son && j === 2 ? 'e' : 'w', son && j === 2 ? {} : {}); });
      K.actor('pal', X, 2.8, son ? 's' : 'e', { hold: ['horn_r'], sy: 1 - o * .16, shake: t > 8 ? .03 : 0 }); K.light(X + .7, 1.3, 4.3, 3.4, [1, .95, .88], .75); K.hud.push(['ŞAKA: ' + (son ? 60 : [24, 41, 58][s] + Math.floor((t - a) * .5)), PAL]);
      if (!son) { K.tell('Korkmuş, çıkmış!', X + .2, 2.8, a + .1, a + 1.2, t, PAL, 1.4); K.tell('H-haklı.', X + 1.7, 2.7, a + 1.25, a + (s === 2 ? 1.75 : 2.35), t, SAY.kopya, 1.4); } K.tell('Herkese anlattım...', 17.9, 2.8, 7, 8.2, t, PAL, 1.2); K.tell('Bir tanesi bile gülmedi.', 17.9, 2.8, 8.4, 9.8, t, PAL, 1.2); return { amb: GUN, set: 'corr', fade: t > 9.8 ? 1 - ss(9.8, 10, t) : 1 }; } },

    { t: [143, 152], cam: [[0, 5, .75, 2.6, 4.6, 28, 3], [4.2, 5.1, .75, 2.6, 4.2, 27, 0], [5.4, 7, .7, 2.7, 7.4, 31, -2], [9, 6.9, .7, 2.7, 7, 31, -2]], draw(K, t) {   // hangisini
      kap(K); K.bb('ilan', 6.45, 1.03, { y: .4, s: 1.05 }); const d2 = t < 3.2 ? 'w' : 'e'; K.actor('guv2', 4.3, 2.8, t < 5.2 ? 'e' : 'e', { hold: ['cop_r'] }); K.actor('guv', 5.8, 2.9, d2, {}); for (let i = 0; i < 14; i++) kop(K, i, 7.4 + (i % 5) * .75 + (i % 2) * .2, 2.1 + Math.floor(i / 5) * .75, t > 3.4 ? 'w' : i % 2 ? 'e' : 's'); K.light(5.3, 1.3, 4.3, 3.6, [1, .94, .88], .75);
      K.tell('Joseph Warton\'ı bulun!', 4.5, 2.8, .5, 2.4, t, SAY.grd, 1.4); K.tell('...Hangisini?', 5.8, 2.9, 4.2, 5.6, t, SAY.grd, 1.4); K.tell('B-ben değilim.', 8.4, 2.1, 5.8, 7, t, SAY.kopya, 1.4); K.tell('Hepsini.', 4.5, 2.8, 7.2, 8.6, t, SAY.grd, 1.4); return { amb: GUN, set: 'corr' }; } },

    { t: [152, 158], cam: [[0, 11.4, .7, 2.8, 5.2, 29, 0], [6, 11.4, .75, 2.8, 4.4, 28, 0]], draw(K, t) {   // beepsky
      kap(K); const boz = t > 3.6, n = Math.floor(t * lerp(3, 9, ss(0, 3.4, t))); bipDon(K, 11.4, 3, t, { flip: n % 2, bozuk: boz, rot: boz ? .35 : 0 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; kop(K, i, 11.4 + Math.cos(a) * 1.9, 3 + Math.sin(a) * .85, Math.cos(a) > 0 ? 'w' : 'e'); }
      if (!boz) K.tell(['SUÇLU.', 'SUÇLU.', 'SUÇLU?'][n % 3], 11.4 + (n % 2 ? .5 : -.5), 3, .3, 3.5, t, '#ff5a4e', 1.2); else { K.burst(11.4, .5, 3.05, t - 3.6, 24, [1, .8, .35], 2.4, 5, .024); for (let i = 0; i < 6; i++) { const u = (K.rt * .5 + i / 6) % 1; K.bit(11.4 + Math.sin(i * 4 + K.rt) * .1, .45 + u * .9, 3.04, .03 + u * .07, [.25, .25, .27], .5 * (1 - u)); } } K.tell('Ö-özür dileriz.', 13, 2.8, 4.4, 5.8, t, SAY.kopya, 1.4);
      K.light(11.4, 1.3, 4.6, 3.4, [1, .94, .88], .5); return { amb: GUN, set: 'corr', shake: hit(t, 3.6, 6) * .3 }; } },

    { t: [158, 167], cam: [[0, 6.6, .75, 2.8, 6.8, 30, -9], [5, 7, .75, 2.8, 5.6, 28, -11], [9, 8, .8, 2.9, 4.2, 26, -12]], draw(K, t) {   // nezaret
      drawSet(K, SETS.nezaret, { lamps: [[4, .8, [.85, .92, 1]], [10, .7]] }); K.bb('posSafe', 5.4, 1.03, { y: .45 }); K.bb('ilan', 10.2, 1.03, { y: .4 }); const yap = inR(t, 2, 3.8);
      for (let i = 0; i < 17; i++) { const x = 1.9 + (i % 9) * .7 + (i > 8 ? .3 : 0), z = i > 8 ? 3.05 : 2.1; kop(K, i, x, z, yap ? (i % 2 ? 'e' : 'w') : i === 16 && t > 4.4 ? 'e' : 's'); }
      for (let z = 1; z < 5; z++) K.q(0, 'izgara', [[8.4, 1.3, z], [8.4, 1.3, z + 1], [8.4, 0, z + 1], [8.4, 0, z]], { n: [1, 0, 0], e: .14 });
      K.actor('guv2', 9.6, 3, 'w', { hold: ['cop_r'], y: hit(t, 7.4, 8) * .1 }); K.light(5, 1.3, 4.6, 4.6, [.9, .95, 1], .6); K.light(9.4, 1.3, 4.6, 3, [1, .94, .88], .6);
      K.tell('Kim yaptı?', 9.5, 3, .5, 1.7, t, SAY.grd, 1.4); hep(K, [[2.4, 2.2], [4.6, 2.9], [6.9, 2.2]], 'O yaptı.', 2, 3.7, t, SAY.kopya, 1.4); K.tell('A-aslının atkısı siyah.', 7.5, 2.95, 4.6, 6.4, t, SAY.kopya, 1.4); K.tell('Siyah mı?', 9.5, 3, 7.2, 8.6, t, SAY.grd, 1.4); return { amb: [.32, .33, .4], set: 'nezaret' }; } },

    { t: [167, 175], cam: [[0, 14.6, .7, 3, 6.6, 30, -3], [3.2, 14.2, .75, 3.1, 5.8, 29, 0], [3.5, 9, .8, 3.3, 3.6, 25, 0], [8, 9, .82, 3.3, 3.2, 24, 0]], draw(K, t) {   // atkıları gösterin
      const p = at([[.2, 17.5, .9, 's'], [1.2, 16, 3, 'w'], [99, 16, 3, 'w']], t), q = at([[.6, 17.5, .9, 's'], [1.8, 16.8, 3.6, 'w'], [99, 16.8, 3.6, 'w']], t); kantin(K, { door: ss(0, .2, t) }); K.light(17.5, 1, 2, 3, DOORLIT, .7); K.actor('guv2', p.x, p.z, p.dir, { hold: ['cop_r'], noShadow: p.z < 1.1 }); if (t > .6) K.actor('guv', q.x, q.z, q.dir, { noShadow: q.z < 1.1 });
      for (let i = 0; i < 8; i++) kop(K, i, 14.6 - i * .62, 3, t < 1 ? 's' : 'e', { y: hit(t, 1.5, 9) * .1 }); joe(K, 9.35, 3.2, t < 3.6 ? 'e' : 'w', { shake: .07 }); tabak(K, 9.35 + (t < 3.6 ? .3 : -.3), 3.26, .42); dt(K, 8.3, 3.2, 'e'); K.actor('pal', 6.9, 3.8, 'e', { hold: ['horn_r'], sy: .86 }); K.light(9, 1.3, 4.8, 3.2, [1, .94, .88], .75);
      K.tell('Atkıları gösterin!', 15.8, 3, 1.4, 3, t, SAY.grd, 1.4); K.tell('A-atkım siyah.', 9.2, 3.2, 3.9, 5.3, t, COL.joe, 1.35); K.tell('Fark ettim.', 8.5, 3.2, 5.6, 7, t, SAY.det, 1.4); return { amb: GUN, set: 'kantin' }; } },

    { t: [175, 184], cam: [[0, 12.3, .75, 3.4, 5.4, 29, 0], [1.8, 11, .75, 3.4, 6, 30, 0], [2.8, 9.4, .75, 3.4, 6, 30, 0], [4.8, 9, .75, 3.4, 5.6, 29, 0], [9, 8.9, .75, 3.5, 4.7, 28, 0]], draw(K, t) {   // muz kabuğu
      kantin(K); const g = at([[0, 14.2, 3.9, 'w'], [1, 13.2, 3.9, 'w'], [1.9, 12.6, 3.9, 'w'], [2.8, 11.6, 3.9, 'w'], [3.6, 11.6, 3.9, 'w'], [4.6, 10.6, 3.9, 'w'], [99, 10.6, 3.9, 'w']], t), S = 6, f = ss(S, S + .45, t), c = clamp((t - S) / 1.15), jx = 9.35 - ss(4.9, 5.9, t) * .75; for (let i = 0; i < 8; i++) kop(K, i, 14.6 - i * .62, 3, g.x < 14.6 - i * .62 + .5 ? 's' : 'e');
      K.actor('guv2', g.x, g.z, 'w', { hold: ['cop_r'] }); const k = clamp((t - 3.9) / .8); K.actor('pal', 6.9, 3.8, 'e', { hold: ['horn_r'], sy: .86, y: hit(t, S, 7) * .1 }); if (t > 3.9) K.bb('kabuk', lerp(7.2, 8.55, k) - f * .5, lerp(3.84, 3.36, k), { y: Math.sin(k * Math.PI) * .7 + (1 - k) * .5, s: .8, rot: k < 1 ? k * 9 : 0, e: .25 });
      dt(K, 7.9, 2.9, 'e'); joe(K, jx + f * .25, 3.3, f > .4 ? 's' : 'e', { shake: f ? 0 : .08, ...devril(f), rot: -f * 1.57, y: Math.sin(f * Math.PI) * .5, sc: ss(S + 1.12, S + 1.2, t) }); if (f > .5) K.shadow(jx, 3.3, .5, .7);
      if (t < S) tabak(K, jx + .3, 3.36, .42); else if (c < 1) tabak(K, lerp(jx + .3, jx + .1, c), 3.36, .42 + Math.sin(c * Math.PI) * 1.05 - c * .2, { rot: c * 6.3 }); else { K.bb('kase', jx + .9, 3.7, { s: .6, rot: 2.6 }); K.burst(jx + .3, .3, 3.4, t - S - 1.15, 30, TOMATO, 2.2, 18, .03, 1); leke(K, jx + .15, 3.6, ss(S + 1.15, S + 1.5, t) * .7); }
      K.light(9.4, 1.3, 5, 3.8, [1, .94, .88], .8); K.tell('Kırmızı.', 13, 3.9, .9, 1.8, t, SAY.grd, 1.35); K.tell('Kırmızı.', 11.6, 3.9, 2.7, 3.6, t, SAY.grd, 1.35); K.tell('Zaten gülmüyorsunuz.', 7.1, 3.8, 2.5, 4, t, PAL, 1.25); K.tell('Sıradaki.', 10.6, 3.9, 4.6, 5.6, t, SAY.grd, 1.35); return { amb: GUN, set: 'kantin', punch: hit(t, S, 7) * .5 + hit(t, S + 1.15, 7) * .5, shake: hit(t, S + .4, 6) * .35 }; } },

    { t: [184, 194], cam: [[0, 9.4, .7, 3.6, 4, 28, 0], [3.8, 9.4, .7, 3.6, 3.6, 27, 0], [4.6, 10, .75, 3.5, 6.4, 30, 0], [6, 9.2, .75, 3.5, 6.6, 30, 0], [10, 9, .75, 3.5, 6.2, 29, 0]], draw(K, t) {   // güldüler
      kantin(K); const gul = ss(5, 5.6, t), zip = (i) => gul * Math.abs(Math.sin(K.rt * 13 + i)) * .1, kalk = ss(5.6, 6.2, t), gx = at([[0, 10.6, 3.9, 'w'], [4.4, 10.6, 3.9, 'w'], [6.6, 14.6, 4.3, 'e'], [99, 14.6, 4.3, 'e']], t); for (let i = 0; i < 8; i++) kop(K, i, 14.6 - i * .62, 3, t < 4.4 ? 'w' : 's', { y: zip(i) }); leke(K, 8.75, 3.6, .7); K.bb('kase', 9.5, 3.7, { s: .6, rot: 2.6 });
      K.actor('guv2', gx.x, gx.z, gx.dir, { hold: ['cop_r'] }); dt(K, 7.9, 2.9, 'e'); if (!kalk) { K.shadow(8.6, 3.3, .5, .7); } joe(K, 8.75, 3.3, kalk > .5 ? 'e' : 's', { sc: 1, shake: .03, ...devril(1 - kalk), rot: -(1 - kalk) * 1.57 }); K.actor('pal', 6.9, 3.8, 'e', { hold: ['horn_r'], sy: lerp(.86, 1, gul), y: gul * Math.abs(Math.sin(K.rt * 9)) * .22 }); K.light(9.6, 1.3, 5, 4.2, [1, .94, .88], .8);
      K.tell('...', 10.4, 3.9, .6, 1.8, t, SAY.grd, 1.3); K.tell('Kırmızı. Sıradaki.', 10.4, 3.9, 2.1, 3.8, t, SAY.grd, 1.3); K.tell('Ha.', 11, 3, 4.5, 5.1, t, SAY.kopya, 1.4); for (const [x, y, a] of [[9.9, 1.45, 5.2], [11, 1.7, 5.5], [12, 1.4, 5.8]]) K.tell('HA HA!', x, 3, a, a + 2.6, t, SAY.kopya, y); K.tell('GÜLDÜLER!', 7.2, 3.8, 6.2, 8.8, t, PAL, 1.35); return { amb: GUN, set: 'kantin', punch: gul * hit((K.rt * 2) % 1 / 2, 0, 8) * .25 }; } },

    /* ---- 194-244: revir ---- */
    { t: [194, 204], cam: [[0, 6.4, .75, 2.7, 5, 28, 3], [10, 11.4, .75, 2.7, 4.4, 27, 0]], draw(K, t) {   // titre
      kap(K, { lamp: .65 }); const x = 5.6 + t * .56, sar = ss(7.6, 8, t); for (let i = 0; i < 16; i++) { const o = (i - 7.5) * .95, z = 2.2 + (i % 3) * .62; if (Math.abs(o) < 1.3 && z > 2.6) continue; kop(K, i, x + o, z, 'e'); } joe(K, x - .5, 3.2, 'e', { sc: 1, shake: .06 }); dt(K, x + .75, 3.2, t < 7.4 ? 'w' : 'e', { shake: sar * .14 }); K.light(x, 1.3, 4.6, 3.2, [1, .94, .88], .8);
      K.tell('Kalabalığa karış. Titre.', x + .6, 3.2, .4, 2.1, t, SAY.det, 1.4); K.tell('T-titriyorum zaten.', x - .4, 3.2, 2.3, 3.8, t, COL.joe, 1.4); K.tell('Ben nasıl titreyeceğim?', x + .5, 3.2, 4, 5.6, t, SAY.det, 1.4); K.tell('Ö-ölümü düşün.', x - .4, 3.2, 5.8, 7.3, t, COL.joe, 1.4); K.tell('...Oldu.', x + .75, 3.2, 8, 9.4, t, SAY.det, 1.4); return { amb: [.32, .32, .39], set: 'corr' }; } },

    { t: [204, 214], cam: [[0, 15.2, .7, 2.8, 4.8, 28, 0], [3, 15.4, .7, 2.9, 4.2, 28, 0], [10, 14.6, .65, 2.9, 4.6, 29, 0]], draw(K, t) {   // başım dönüyor
      kap(K, { lamp: .5 }); const f = ss(2.4, 3, t) ** 2, g = ss(5, 5.5, t) ** 2, h = ss(7.4, 7.9, t) ** 2, W = t > 3 ? .5 : 0; const dus = (i, x, z, u, s) => { kop(K, i, x, z, u > .5 ? 's' : 'e', { sc: 1, ...devril(u), rot: u * 1.57 * s, shake: u > .9 ? 0 : .05 }); if (u > .5) { K.shadow(x, z, .5, .7); K.pool(x + .5 * s, z + .08, u * .55, 1); } };
      dus(0, 15.9 + (t < 2.4 ? Math.sin(t * 3) * .06 : 0), 3, f, 1); dus(2, 17.3, 2.5, g, 1); dus(3, 13.2, 2.3, h, -1); for (const [i, x, z] of [[4, 17.9, 3.3], [6, 12.6, 3.4], [7, 16.4, 2.1]]) kop(K, i, x, z, x > 15.9 ? 'w' : 'e'); joe(K, 14.5, 3.2, 'e', { sc: 1, shake: .05 }); dt(K, 13.7, 3.3, 'e'); K.light(15, 1.3, 4.5, 3.6, [.92, .93, 1], .75); K.burst(15.9, .75, 3.05, t - 1.6, 9, [.8, .05, .06], 1.1, 6, .026, 1);
      K.tell('B-başım dönüyor.', 15.9, 3, .5, 2.2, t, SAY.kopya, 1.4); K.tell('N-ne oldu ona?', 14.6, 3.2, 3.6, 5, t, COL.joe, 1.4); K.tell('Bize olan.', 13.8, 3.3, 5.8, 7.2, t, SAY.det, 1.4); K.tell('Daha hızlısı.', 13.8, 3.3, 8, 9.5, t, SAY.det, 1.4); return { amb: [.25, .26, .34], set: 'corr', shake: (hit(t, 2.9, 6) + hit(t, 5.4, 6)) * .15, fade: 1 - ss(9.7, 10, t) }; } },

    { t: [214, 224], cam: [[0, 6.4, .6, 2.7, 7.6, 34, 3], [5, 6.8, .65, 2.8, 6.2, 32, 0], [10, 7.2, .7, 2.8, 5, 30, 0]], draw(K, t) {   // revir dolu
      revir(K); for (let i = 0; i < 13; i++) { const x = 1.9 + (i * 5 % 13) * .8, z = [2.1, 3.3, 4.3][i % 3]; if (x > 4.6 && x < 7.4 && z > 3 && z < 4) continue; yat(K, i, x, z, i % 2 ? 1 : -1, { sy: 1 + Math.sin(K.rt * 2 + i) * .015 }); } K.actor('dok', 8.6, 2.9, t < 5.2 ? 's' : 'w', {}); joe(K, 6.3, 3.55, 'e', { sc: 1, shake: .05 }); dt(K, 5.5, 3.5, 'e'); K.light(7.4, 1.3, 4.8, 4, [.94, .97, 1], .75);
      say(K, 97); K.tell('Hepsi aynı adam.', 8.5, 2.9, .8, 2.3, t, DOK, 1.4); K.tell('Hepsi aynı hastalık.', 8.5, 2.9, 2.5, 4.2, t, DOK, 1.4); K.tell('K-kaç günleri var?', 6.4, 3.55, 4.6, 6, t, COL.joe, 1.4); K.tell('Gün mü?', 8.5, 2.9, 6.3, 7.3, t, DOK, 1.4); K.tell('Dakika.', 8.5, 2.9, 7.6, 9.2, t, DOK, 1.4); return { amb: [.26, .29, .36], set: 'revir2' }; } },

    { t: [224, 236], cam: [[0, 4.6, .55, 3.7, 3.6, 29, 2], [6, 4.6, .55, 3.7, 2.9, 27, 0], [12, 4.6, .55, 3.7, 2.7, 27, 0]], draw(K, t) {   // ben de
      const ol = ss(8.4, 9.4, t); revir(K, { lv: lerp(.55, .3, ol) }); for (const [i, x, z, s] of [[2, 2.4, 2.3, 1], [5, 6.9, 2.2, -1], [3, 7.2, 4.2, 1]]) yat(K, i, x, z, s); K.shadow(4, 3.7, .5, .7); K.actor(t > 8.4 ? 'uyu' : 'joe', 4, 3.7, 's', { sc: 1, rot: -1.57, pivot: .3, noShadow: 1, sy: 1 + (1 - ol) * Math.sin(K.rt * 3) * .02, tint: mix3([1, 1, 1], [.8, .84, .95], ol) }); K.pool(3.6, 3.85, .5 + t * .02, 3); joe(K, 5.25, 3.6, 'w', { sc: 1, sy: .84, shake: lerp(.05, .015, ol) }); K.light(4.6, 1.1, 4.9, 2.6, [1, .95, .9], .85 - ol * .25);
      K.tell('K-korkuyorum.', 4.1, 3.7, .8, 2.4, t, SAY.kopya, .75); K.tell('B-ben de.', 5.2, 3.6, 2.9, 4.2, t, COL.joe, 1.15); K.tell('Yanımda k-kal.', 4.1, 3.7, 4.7, 6.2, t, SAY.kopya, .75); K.tell('Buradayım.', 5.2, 3.6, 6.6, 8.2, t, COL.joe, 1.15); return { amb: mix3([.24, .26, .33], [.16, .18, .26], ol), set: 'revir2' }; } },

    { t: [236, 248], cam: [[0, 5.6, .75, 3.4, 3.4, 25, 0], [6, 5.6, .8, 3.4, 2.9, 24, 0], [6.6, 11, .75, 2.8, 5, 28, 0], [12, 12.6, .75, 2.2, 3.4, 25, 0]], draw(K, t) {   // benimki çorba
      const w = ss(4.9, 5.9, t), ac = ss(8.2, 9.2, t), p = at([[6.2, 9.4, 3.1, 'e'], [8, 12.6, 2.5, 'e'], [99, 12.6, 2.5, 'e']], t), q = at([[6.4, 8.2, 3.3, 'e'], [9, 11.5, 2.8, 'e'], [99, 11.5, 2.8, 'e']], t); revir(K, { lv: t < 6.3 ? .45 : .45 * (hash(Math.floor(K.rt * 9), 3) > .3 ? 1 : .35), morg: ac });
      for (const [i, x, z, s] of [[2, 2.4, 2.3, 1], [1, 4, 3.9, -1], [5, 7.6, 2.2, -1], [3, 8.6, 4.3, 1], [6, 10.4, 4.3, 1]]) yat(K, i, x, z, s); if (t < 6.3) { joe(K, 5.2, 3.4, t < 1.5 ? 'w' : t > 4.8 ? 's' : 'e', { sc: 1 - w, shake: .03 }); dt(K, 6.4, 3.4, 'w'); K.light(5.8, 1.3, 4.9, 2.8, [1, .95, .9], .8); } else { dt(K, p.x, p.z, t > 8 ? 'n' : p.dir); joe(K, q.x, q.z, q.dir, { shake: .06 }); K.light(q.x + .5, 1.3, 4.2, 3, [.92, .95, 1], .75); }
      K.tell('Atkın.', 6.3, 3.4, .4, 1.4, t, SAY.det, 1.35); K.tell('B-benimki çorba.', 5.2, 3.4, 1.7, 3.1, t, COL.joe, 1.35); K.tell('Onlarınki değil.', 6.2, 3.4, 3.4, 4.9, t, SAY.det, 1.35); K.tell('N-nereye?', 11.5, 2.8, 8.4, 9.4, t, COL.joe, 1.4); K.tell('Tanıdıkların var.', 12.5, 2.5, 9.6, 11.2, t, SAY.det, 1.45); return { amb: t < 6.3 ? [.24, .26, .33] : [.18, .2, .28], set: 'revir2', fade: 1 - ss(11.3, 11.8, t) }; } },
  ];


  const caps = [[51, 53.8, 'Hepsi dışarı koştu. Zombilerle birlikte.'], [89.6, 90.9, 'Üç saat sürdü.'], [91.3, 93.3, 'İstasyonda yemek vakti.'], [153, 155.4, 'Güvenlik robotu da denedi.']];
  const cards = [[81.05, '2. PERDE', 'KLON JOSEPHLER']];
  const fx = (add, steps) => {
    for (const t of [11.2, 12.2]) add(t, 'bonk', .9, .75); add(12.9, 'insert', .5, 1.6); add(13.05, 'duvar', .5, 1.2); steps(13.9, 14.6, .3, .3); add(20.9, 'spin', .6); add(39.9, 'dry', .9); add(41.6, 'growl1', .5); add(43.2, 'growl2', .4); add(44.6, 'spin', .6);
    for (let t = 46; t < 54; t += .5) add(t, 'insert', .2, 1.3); add(46.4, 'growl2', .4, .9); add(48.7, 'scream1', .4); add(48.85, 'scream5', .35, 1.12); add(49.1, 'urk', .35, 1.2); add(49.8, 'scream1', .25, 1.25); steps(48.8, 53.2, .09, .28); add(50, 'growl1', .4, 1.3); add(51.4, 'bonk', .3); add(52.2, 'bonk', .3, .8);
    add(55, 'sparks', .5); add(56.4, 'insert', .45, 1.2); add(56.4, 'ding', .2, 1.5); steps(58, 59.3, .13, .25); for (const t of [64.6, 66.6, 68.6, 70.6]) { add(t, 'insert', .4, 1.2); add(t, 'ding', .14, 1.5); steps(t + 1.1, t + 2.5, .13, .22); } steps(72.7, 73.8, .28, .3); add(74.1, 'doorO', .4); steps(74.3, 75, .3, .25); steps(77, 83, .17, .13);
    add(83.2, 'beep', .3); steps(89, 91, .25, .1); add(96.4, 'slosh', .4, 1.2); steps(97.1, 98, .16, .16); steps(101, 101.6, .16, .16); add(101.7, 'slosh', .35, 1.3); steps(106.2, 107, .16, .16); steps(111.6, 112.5, .25, .22); add(114.1, 'slosh', .45, 1.1);
    for (const [t, q] of [[120.8, 1], [121.1, 1.15], [121.5, .9]]) add(t, 'ic', .25, q); add(123.3, 'honk', .35); add(128.4, 'honk', .4); for (const [t, q] of [[133.1, 1], [135.55, 1.05], [137.95, 1.1]]) add(t, 'honk', .35, q); add(141, 'agla', .35, 1.1); add(142.6, 'honk', .2, .75);
    add(143.1, 'bonk', .4, 1.4); add(143.3, 'bip', .3); steps(143, 144, .3, .2); for (const [i, d] of [.2, .7, 1.2, 1.6, 2, 2.3, 2.6, 2.85, 3.1, 3.3, 3.45].entries()) add(152 + d, 'bip', .3, 1 + i * .06); add(155.6, 'sparks', .7); add(155.6, 'powd', .7, .9); add(155.7, 'clang', .2, .8);
    add(158.05, 'clang', .3, .6); add(158.1, 'doorC', .4); add(165.4, 'bonk', .4, .8); add(167, 'doorO', .6); steps(167.2, 169, .24, .3); for (const [a, b] of [[175, 176], [176.4, 177], [177.2, 177.9], [178.6, 179.7]]) steps(a, b, .28, .3); add(180.95, 'slip', .7); add(181.4, 'fall', .8); add(182.15, 'slosh', .9); add(182.2, 'clang', .25, 1.7); add(182.45, 'clang', .12, 1.9);
    add(188.5, 'laugh', .25, 1.2); for (const [t, k, v, q] of [[189.2, 'laugh', .4, 1], [189.4, 'laugh2', .4, 1.05], [189.9, 'laugh', .35, 1.15], [190.6, 'laugh2', .35, .92], [191.4, 'laugh', .3, 1.08]]) add(t, k, v, q); for (const t of [190.2, 190.7, 191.2, 192]) add(t, 'honk', .3, 1 + (t % 1) * .2); steps(188.4, 190.6, .3, .25);
    steps(194, 204, .21, .14); for (const t of [206.95, 209.45, 211.85]) { add(t, 'fall', .6); add(t - .4, 'blood', .25); } for (let t = 214.5; t < 224; t += 1) add(t, 'bip', .09, .8); add(218.2, 'fall', .3, .9); add(222.1, 'fall', .25, 1.1);
    for (const t of [224.6, 226, 227.5, 229.1, 230.8, 232.6]) add(t, 'bip', .09, .8); add(240.9, 'slosh', .15, 1.6); steps(242.2, 244.6, .4, .3); add(242.4, 'flicker', .4); add(244.3, 'doorO', .5, .75); add(245.6, 'flicker', .35, .8);
  };
  const loops = [['islem', .1, 46, 64, 64.2], ['islem', .07, 64, 73.8, 74]];

  const score = (I) => {
    const { kick, clap, hat, sub, heart, drop, riser } = I, G = (t) => (inR(t, 48.5, 53.5) || inR(t, 76.5, 83) || inR(t, 188.4, 194) ? 1.25 : 1.8), box = (t, m, v = .16, l) => I.box(t, m, v * G(t), l), pad = (t, n, l, v = .035) => I.pad(t, n, l, v * G(t)), pluck = (t, m, v = .22, l) => I.pluck(t, m, v * G(t), l);
    const CH = [[69, 76, 72, 76], [65, 72, 69, 72], [62, 69, 65, 69], [64, 71, 68, 71]], PD = [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]];
    const kutu = (a, n, v, o = 0, k = .5, p = .024) => { for (let b = 0; b < n; b++) { const t = a + b * k * 4, c = b % 4; if (p) pad(t, PD[c], k * 4 + .3, p); CH[c].forEach((m, i) => box(t + i * k, m + o, v, 1 + k * 1.4)); } }, nabiz = (a, b, d, v, w = v) => { for (let t = a; t < b - .01; t += d) heart(t, lerp(v, w, (t - a) / (b - a))); };
    const yuru = (a, ns, v = .28) => ns.forEach((n, i) => { pluck(a + i * .5, n, v, .42); if (i % 2) hat(a + i * .5, .09, .05); });
    /* Joseph'in müzik kutusu ezgisi, bu perdede polka olmuş hâliyle: kalabalığın teması */
    const KOK = [45, 41, 38, 40], BES = [52, 48, 45, 47], UC = [[57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]], EZ = [[69, 76, 72, 76, 81, 76, 72, 71], [69, 72, 77, 72, 81, 77, 72, 69], [74, 69, 77, 74, 81, 77, 74, 72], [71, 76, 80, 76, 83, 80, 76, 71]];
    const polka = (a, n, w = 1, ezgi = 1, davul = 1) => { const v = w * 1.5; for (let b = 0; b < n; b++) { const t = a + b * .5, c = Math.floor(b / 4) % 4; pluck(t, b % 2 ? BES[c] : KOK[c], .26 * v, .3); UC[c].forEach((m) => pluck(t + .25, m, .07 * v, .13)); if (davul) { kick(t, .4 * v * davul); hat(t + .25, .11 * v, .05); if (b % 2) clap(t, .14 * v * davul); } if (ezgi) for (const j of [0, 1]) box(t + j * .25, EZ[c][(b % 4) * 2 + j], .12 * v * ezgi, .45); } };
    const badum = (t, v = 1) => { kick(t, .8 * v); kick(t + .16, .7 * v); clap(t + .36, .45 * v); hat(t + .36, .35 * v, .4); };
    /* 0-46 duvarın arkası */
    yuru(.5, [33, 40, 36, 40, 33, 39, 36, 39, 32, 38, 35, 38, 33], .2); pad(0, [45, 48, 52], 4.6, .022); pad(4.2, [44, 47, 52], 4.8, .024); for (const [t, n] of [[7.6, 57], [7.85, 56], [8.1, 55]]) pluck(t, n, .16, .3);
    pad(9, [26, 38, 45], 4, .036); nabiz(9.5, 12.8, .5, .5, .8); for (const [i, n] of [57, 61, 64, 69].entries()) box(13.6 + i * .12, n, .14, 1); pad(13.4, [25, 37, 44], 3.8, .034);
    pad(17, [33, 45, 51], 4, .034); pad(20.8, [32, 44, 50], 4, .036); pad(24.6, [31, 43, 50, 55], 5.2, .036); nabiz(17.5, 28, 1, .5, .75); box(23, 76, .14, 2); box(26.8, 72, .13, 2); kutu(30, 4, .16, 0, .5, .026);
    pad(38, [33, 40, 45], 3.6, .034); nabiz(38, 39.8, .5, .8); pluck(40.7, 45, .22, .4); pluck(40.95, 44, .2, .4); pad(41.6, [25, 37, 43], 4.4, .045); nabiz(41.8, 46, .5, .6, 1);
    /* 46-54 kaçış */
    pad(46, [26, 38, 44], 2.6, .04); for (let t = 46; t < 48; t += .25) hat(t, .08, .04); riser(47, 1.6); drop(48.6, .7, 1.2); polka(48.5, 9, 1.25); for (let t = 48.5; t < 53; t += .25) sub(t, [33, 33, 29, 29, 26][Math.floor(t - 48.5)] + 12, .14, .3);
    /* 54-74 düğmesi yok, eşik */
    yuru(54, [33, 40, 36, 40], .18); [[56.4, 81], [56.52, 84], [56.65, 88]].forEach(([t, n]) => box(t, n, .1, .8)); yuru(57, [33, 40, 36, 40, 32, 39, 36, 38, 33, 40, 36, 40, 28], .18); pad(58, [45, 48, 52], 5.6, .018);
    pad(64, [45, 52, 57, 60], 3.4, .024); pad(67, [41, 48, 57, 60], 3.2, .024); pad(70, [40, 47, 56, 59], 4, .028); box(65.8, 72, .13, 1.8); box(68, 69, .13, 1.8); box(70, 64, .14, 2); nabiz(71, 74, .5, .5, .9);
    /* 74-123 Joseph dolu istasyon */
    pad(74, [40, 52, 59], 2.6, .03); nabiz(74, 76, .5, .8); drop(76.5, .5, 1); polka(76.5, 13, 1.05); polka(83, 16, .62, .55, .3); polka(91, 14, 1); polka(98, 18, .66, .5, .4); polka(107, 18, .62, .45, .4);
    [69, 71, 72, 76].forEach((n, i) => box(116.5 + i * .8, n, .16, 1)); yuru(116, [45, 52, 48, 52, 41, 48, 45, 48, 38, 45, 41, 45, 40], .16); for (const t of [120.7, 121.2]) pad(t, [52, 56, 59], 1.4, .02);
    /* 123-143 şaka */
    yuru(123, [36, 43, 36, 43, 36, 43, 36, 43, 36], .2); for (let t = 126.6; t < 128.2; t += .0834) hat(t, .05 + (t - 126.6) * .06, .04); badum(128.3); pluck(131.4, 48, .18, .5); pluck(131.9, 47, .18, .5); pluck(132.4, 46, .2, .7);
    for (const a of [133, 135.5, 137.9]) { yuru(a, [36, 43], .2); badum(a + 1); } for (const [i, n] of [69, 68, 67, 66].entries()) box(139.8 + i * .55, n, .18, 1.6); pad(139.6, [42, 54, 57, 60], 3.4, .03);
    /* 143-167 güvenlik */
    const mars = (a, n, v = 1, k = 0) => { for (let b = 0; b < n; b++) { const t = a + b * .5, R = [33, 33, 36, 35][Math.floor(b / 4) % 4]; kick(t, .7 * v); if (b % 2) clap(t, .3 * v); for (const d of [0, .25]) sub(t + d, R + k, .16, .5 * v); hat(t + .25, .11 * v, .05); pluck(t, R + 24 + [0, 7, 3, 7][b % 4], .13 * v, .16); } };
    mars(143, 7, .9); pluck(147.2, 45, .2, .3); pluck(147.5, 44, .2, .3); pluck(147.8, 43, .2, .5); mars(150, 4, .9); mars(152, 7, .9, 2); for (const [i, n] of [64, 61, 58, 55].entries()) pluck(155.7 + i * .16, n, .2, .3); pad(155.6, [31, 43, 49], 2.4, .026);
    yuru(158, [33, 40, 36, 40, 33, 40, 36, 40], .2); pad(158, [45, 48, 52], 4.4, .02); pad(162.4, [32, 44, 50], 4.6, .034); box(163, 68, .14, 2); box(164, 65, .14, 2); drop(165.4, .7, 1.4);
    /* 167-184 atkı kontrolü */
    mars(167, 7, .9); pad(170.5, [32, 44, 51], 4.6, .034); nabiz(170.6, 175, .5, .6, .8); pad(175, [31, 43, 50], 3.2, .034); pad(178, [32, 44, 51, 56], 3, .038); for (let i = 0; i < 12; i++) pluck(175 + i * .5, [45, 48, 46, 49, 47, 50, 48, 51, 49, 52, 53, 54][i], .2, .26); nabiz(175, 181, .5, .6, 1); riser(179.4, 1.5); box(181.1, 93, .1, .8); badum(182.1, 1.1);
    pad(184, [32, 44, 50], 4.2, .036); nabiz(184.2, 187.6, 1, .6); polka(189, 10, 1.25);
    /* 194-204 titre; sonra polka yarıda kalır */
    polka(194, 24, .72, .6, .45); [69, 65, 60, 57].forEach((n, i) => box(206.9 + i * .5, n, .16, 1.8)); pad(206.4, [33, 45, 51], 4.2, .036); pad(210.2, [32, 44, 50], 4.2, .036); nabiz(207, 213, 1, .5);
    kutu(214, 3, .16, -12, .75, .03); pad(222.6, [38, 45, 53], 2, .026); kutu(224, 3, .18, 0, .7, .028); box(232.5, 57, .18, 3); pad(232.4, [33, 45, 52], 4.4, .036); box(237.8, 64, .13, 2); drop(239.6, .5, 1.6); pad(236.4, [40, 47, 52], 3.4, .026); pad(239.6, [29, 41, 48], 3, .04);
    pad(242.3, [28, 40, 46], 3.4, .044); pad(245, [25, 37, 43], 3, .05); nabiz(242.5, 247, .75, .6, .9); riser(243, 1.4); drop(244.4, .7, 1.8); drop(247.2, .8, .75);
  };
  PERDE.push({ kazanc: 0.8402, dur: 248, film, caps, cards, pulse: [0, 0], title: [246, '2. PERDENİN SONU', 'Son Kopya'], fx, loops, score });
}
