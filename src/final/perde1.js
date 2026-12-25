'use strict';
/* 1. Perde: Duvarın Arkası (gizem, 4 dakika). Bildiğimiz hikâyeyi gerçek Joseph'in duvardaki deliğinden izleriz.
   'kopya' odadaki Joseph, 'joe' duvarın arkasındaki gerçek Joseph'tir; ikisi de aynı sprite'tır. */
{
  const AMB = [.26, .24, .31], TAMB = [.15, .13, .17], ALARM = (K) => (K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU));
  const kopya = (K, x, z, dir, o = {}) => K.actor('joe', x, z, dir, { sc: 0, shake: .05, seed: 4, ...o }), joe = (K, x, z, dir, o = {}) => K.actor('joe', x, z, dir, { sc: 0, shake: .035, seed: 9, ...o });
  const laboratuvar = (K, al) => {
    drawSet(K, SETS.lab, { lamps: [[4.4, .1], [11, .1]] }); for (const x of [3.5, 10.4]) { K.bb(al ? 'fireOn' : 'fireOff', x, 1.02, { y: .55 }); if (al) K.light(x, .9, 1.8, 7.5, RED, .35 + 1.1 * ALARM(K)); }
    K.prop('pod0', 12, 1.7, { s: 1.35 }); K.prop('pod0', 1.7, 1.7, { s: 1.35 }); K.prop('comm', 5.4, 1.5); K.prop('command', 9.2, 1.5); K.light(5.4, .8, 2, 2.6, [.35, .6, 1], .6); K.light(9.2, .8, 2, 2.6, [.35, .6, 1], .6);
  };
  const makine = (K, x, z, rot = 0) => { K.prop('podA' + Math.floor(K.rt * 5) % 4, x, z, { s: 1.35, rot, foot: 1 }); K.light(x, .8, z + .6, 3.4, [.65, 1, .25], .9); };
  const ortu = (K, t, x = 1.6) => K.bb('ortu', x, 2.9, { y: .06, s: 1.15, sy: 1 + Math.sin(t * 2.2) * .02 });
  const yatakta = (K, t) => {                                                 // örtünün altında uyuyan kopya; oda örtüsüz yatakla (bed: 'yatak') çizilir
    K.actor('uyu', 1.84, 2.86, 's', { sc: 0, y: .2, rot: -1.57, pivot: .3, noShadow: 1, sy: 1 + Math.sin(t * 2.2) * .015 }); ortu(K, t);
  };
  const doku = (K, n, x, z, dir, sc, o = {}) => K.actor(n, x, z, dir, { sc, ...o });
  const say14 = (t) => 14 + Math.floor(Math.max(0, t) ** 1.45 * 1.1);          // makinenin sayacı gittikçe hızlanır
  const ZOM = [['zmad', 0], ['zhain', .9], ['ztem', 1.7], ['zgrd', 2.6], ['zkar', 3.4]];
  const zombiler = (K, T, dur = 99) => ZOM.forEach(([n, d], i) => { const u = T - d; if (u < 0) return; const e = Math.min(u, dur), z = lerp(1.1, 2.6 + (i % 3) * .5, ss(0, 1.6, e)), x = lerp(8.5, 7.3 - (i % 2) * .5, ss(.6, 2, e)) - Math.max(0, e - 2) * .34; zom(K, n, x, z, e > .7 ? 'w' : 's', i); });

  const film = [
    { t: [0, 8], cam: GOZ(4.4, 2.8, 6.6, 6, 8), draw(K, t) {                 // bildiğimiz oda
      const ac = ss(.9, 2.2, t) * (1 - hit(t, 5.6, 9) * (t < 5.72 ? 1 : .6)); oda(K, t, { n: 11, bos: 1, lamp: .5, desk: .7 }); kopya(K, 3.4, 3.4, t < 3.4 ? 'w' : t < 4.4 ? 'e' : 's', { sy: .96 });
      return { amb: AMB, set: 'room', peep: nefes(K) * ac }; } },

    { t: [8, 16], cam: [[0, 3.7, .7, 1.5, 3, 20, 0], [3.4, 3.8, .7, 1.6, 3.7, 22, 0], [5, 4.6, .7, 1.7, 4.8, 26, 2], [8, 4.9, .7, 1.7, 5.4, 28, 3]], draw(K, t) {   // ona bakan adam
      tunel(K, t, { n: 11, delik: 1 }); joe(K, 3.52, 1.45, t < 3.2 ? 'n' : 's'); K.light(3.9, 1.1, 2.7, 2.6, [1, .9, .8], ss(2.8, 3.6, t) * .75); return { amb: TAMB, set: 'tunel', fade: ss(0, .5, t) * (1 - ss(7.4, 8, t)) }; } },

    { t: [16, 22], cam: [[0, 9.6, .7, 2.6, 6.8, 32, 4], [6, 6.6, .7, 2.6, 5.2, 29, 0]], draw(K, t) {   // hırsızlık gecesi
      laboratuvar(K, 0); const p = at([[0, 12.2, 3.4, 'w'], [3.2, 8, 3.2, 'w'], [9, 8, 3.2, 'w']], t), dk = ss(4.4, 4.6, t); makine(K, 6.6, 3); joe(K, p.x - dk * .2, p.z, 'w', { hold: ['fen_l'], y: hit(t, 5, 8) * .15 });
      K.light(p.x - 1, .7, 3.7, 3.4, [1, .95, .75], .9); for (const [r, a] of [[.45, .07], [.9, .05]]) K.flat('halo', p.x - 1.5 - r, 3.4 - r * .6, p.x - 1.5 + r, 3.4 + r * .6, .02, { tint: [1, .95, .7], a: a * 5, e: .1 }, 2);
      K.tell('S-sadece ödünç alıyorum.', p.x, 3.2, 2.5, 4.4, t, COL.joe); K.tell('Bip.', 6.7, 3, 4.6, 5.1, t, '#a8ff6a', 1.7); K.tell('!', p.x, 3.2, 5, 5.9, t, '#ff5a4e'); return { amb: [.13, .13, .21], set: 'lab', fade: ss(0, .6, t) }; } },

    { t: [22, 28], cam: [[0, 9.6, .7, 2.8, 5.4, 30, -5], [6, 4.4, .7, 2.8, 6.4, 32, 4]], draw(K, t) {   // aynı özür, bu kez önden
      laboratuvar(K, 1); const x = 9.4 - (Math.floor(t * 4) + ss(0, .7, (t * 4) % 1)) * .27; joe(K, x + .56, 3.35, 'w', { rot: .22, foot: 1 }); makine(K, x - .5, 3.3, Math.sin(t * TAU * 2) * .03);
      K.tell('Özür dilerim, özür dilerim...', x + .6, 3.35, .6, 3.4, t, COL.joe); K.tell('Çok özür dilerim...', x + .6, 3.35, 3.7, 5.8, t, COL.joe); return { amb: [.17, .15, .22], set: 'lab', shake: hit((t * 4) % 1 / 4, 0, 9) * .1, flash: hit(t, 0, 6) * .2 }; } },

    { t: [28, 38], cam: [[0, 9.6, .7, 2.7, 6, 31, 4], [1.6, 11.4, .7, 2.7, 5, 29, 0], [8.4, 11.6, .75, 2.7, 4.5, 28, 0], [10, 12.2, .7, 2.7, 5.4, 30, -2]], draw(K, t) {   // kahve makinesi
      corridor(K, { lamp: .5 }); const p = at([[0, 7.2, 2.9, 'e'], [1.3, 10.4, 2.9, 'e'], [8.7, 10.4, 2.9, 'e'], [10, 13.6, 3.2, 'e']], t), g = at([[0, 16.5, 2.8, 'w'], [1.3, 13, 2.8, 'w'], [8.9, 13, 2.8, 'w'], [10, 8.6, 1.9, 'w']], t);
      joe(K, p.x, p.z, 'e', { shake: t > 1.3 && t < 8.7 ? .06 : .03, rot: t < 1.3 || t > 8.7 ? -.2 : 0, foot: 1 }); makine(K, p.x + 1.05, p.z + .02); K.actor('grd', g.x, g.z, 'w', {}); K.light(11.6, 1.2, 4, 3.4, [1, .95, .9], .55);
      K.tell('Dur! O ne?', g.x, 2.8, 1.3, 2.6, t, SAY.grd); K.tell('K-kahve makinesi.', p.x, 2.9, 2.9, 4.5, t, COL.joe); K.tell('...', g.x, 2.8, 4.6, 5.5, t, SAY.grd); K.tell('Sütlü var mı?', g.x, 2.8, 5.6, 6.9, t, SAY.grd); K.tell('Y-yok.', p.x, 2.9, 7.1, 8, t, COL.joe); K.tell('Yazık.', g.x, 2.8, 8.1, 9.3, t, SAY.grd);
      return { amb: [.32, .33, .4], set: 'corr' }; } },

    { t: [38, 46], cam: [[0, 5.9, .75, 2.8, 5.8, 32, -4], [2, 5.8, .75, 2.8, 4.6, 29, 0], [5, 5.8, .7, 3, 4.8, 30, 0], [8, 5.6, .6, 3.1, 5.4, 33, 2]], draw(K, t) {   // ilk kopya
      const pop = hit(t, 1.5, 6), o = ss(1.5, 1.9, t), f = ss(5, 5.35, t) ** 2; oda(K, t, { pod: 'A', podI: 1, pop, lamp: .45, desk: .7 }); joe(K, 7.2 - ss(3.4, 3.8, t) * .35 + hit(t, 5.3, 3) * .15, 3.1, 'w', { y: hit(t, 1.5, 8) * .12 });
      if (t > 1.5) K.actor('uyu', lerp(5.55, 5.7, o), lerp(2.1, 3.1, o), 's', { sc: 0, y: Math.sin(o * Math.PI) * .2, ...devril(f), rot: -f * 1.57 + (f ? 0 : Math.sin(t * 3) * .05 * ss(3.8, 4.8, t)), foot: f ? 0 : 1 }); K.light(6.4, 1.2, 4.3, 3.2, [1, .94, .86], .5);
      K.tell('Ç-çalıştı.', 7, 3.1, 2.3, 3.5, t, COL.joe); K.tell('M-merhaba?', 6.9, 3.1, 3.7, 4.8, t, COL.joe); K.tell('!', 6.9, 3.1, 5.35, 6.1, t, '#ff5a4e'); K.tell('...uyuyor.', 6.9, 3.1, 6.3, 7.7, t, COL.joe); return { amb: AMB, set: 'room', punch: pop, shake: hit(t, 5.35, 7) * .3 }; } },

    { t: [46, 56], cam: [[0, 3.6, .8, 3, 5.4, 32, 3], [3, 2.7, .75, 3, 4, 29, 0], [10, 2.6, .8, 2.9, 3.3, 27, -2]], draw(K, t) {   // yerine bırakıyor
      oda(K, t, { bed: 'yatak', pod: 'A', podI: .5, lamp: .28, desk: .75 }); yatakta(K, t); joe(K, 3.15, 3, 'w'); K.light(2.5, 1.2, 4, 3, [1, .82, .6], .75);
      K.tell('Sabah uyanınca...', 3.1, 3, .7, 2.3, t, COL.joe); K.tell('...Joseph Warton sen olacaksın.', 2.9, 3, 2.6, 4.8, t, COL.joe); K.tell('Ö-ölüm gelirse...', 3.1, 3, 5.3, 6.9, t, COL.joe); K.tell('...seni bulsun.', 3.1, 3, 7.2, 9.2, t, COL.joe); return { amb: [.2, .18, .25], set: 'room', fade: 1 - ss(9.4, 10, t) }; } },

    { t: [56, 64], cam: [[0, 6.1, .7, 1.6, 4.4, 27, -3], [2.4, 5.6, .7, 1.6, 4, 26, 0], [3.8, 4.1, .7, 1.5, 3.2, 23, 0], [8, 3.9, .75, 1.4, 2.7, 21, 0]], draw(K, t) {   // duvarın arkasına
      const kay = ss(.4, 1, t) - ss(2, 2.6, t), oy = inR(t, 4, 5.4), dl = ss(5.4, 5.5, t), p = at([[.9, 6.5, .75, 's'], [1.6, 6.5, 1.7, 's'], [2.8, 6.5, 1.7, 's'], [3.7, 3.98, 1.45, 'w'], [9, 3.98, 1.45, 'w']], t); K.door = kay;
      tunel(K, t, { kay, delik: dl, cop: 0, fener: .6 }); if (t > .9) joe(K, p.x, p.z, t > 6.1 ? 'n' : p.dir, { shake: oy ? .06 : .035, noShadow: t < 1.2, hold: t > 3.8 && t < 5.5 ? ['mat_r'] : null }); if (t > 6.1) K.shadow(3.9, 1.45, .3, .3);
      if (oy) { K.burst(DELIK, .77, 1.1, (t * 5) % 1 * .3, 9, [1, .8, .4], 1.6, Math.floor(t * 5), .016); K.light(DELIK, .8, 1.6, 1.8, [1, .8, .5], hash(Math.floor(t * 20), 6)); } K.tell('Şşş.', 6.5, 1.7, 2.2, 2.9, t, COL.joe, 1.3); return { amb: TAMB, set: 'tunel', shake: oy ? .1 : 0 }; } },

    { t: [64, 74], cam: GOZ(3.7, 2.7, 5.8, 5.4, 10), draw(K, t) {                 // sabah
      const kalk = t > 2.2, p = at([[2.2, 2.6, 3.2, 's'], [4.4, 2.6, 3.2, 's'], [5.2, 4.1, 3.1, 'e'], [12, 4.1, 3.1, 'e']], t), u = ss(2.2, 2.6, t); oda(K, t, { bed: 'yatak', pod: 'A', podI: .7, lamp: lerp(.3, .75, ss(1.4, 1.6, t)), desk: .5 });
      if (kalk) { ortu(K, 0, 1.5); kopya(K, p.x, p.z, p.dir, { y: Math.sin(u * Math.PI) * .25 + hit(t, 5.3, 8) * .16 }); } else yatakta(K, t); K.light(p.x, 1.2, 4.3, 3, [1, .95, .88], kalk ? .5 : 0);
      K.tell('H-hâlâ yaşıyorum.', 2.6, 3.2, 2.7, 4.3, t, SAY.kopya); K.tell('!', 4.1, 3.1, 5.3, 6, t, '#ff5a4e'); K.tell('Bunu ben mi çaldım?', 4.1, 3.1, 6.2, 7.6, t, SAY.kopya); K.tell('...B-ben çaldım.', 4.1, 3.1, 7.9, 9.6, t, SAY.kopya); return { amb: AMB, set: 'room', peep: nefes(K) * ss(0, .5, t) }; } },

    { t: [74, 80], cam: GOZ(6, 2.6, 5.4, 4.8, 6), draw(K, t) {                // çip
      const bad = t > 3, sh = ss(3, 4.6, t), k = ss(1.6, 2.8, t); oda(K, t, { pod: bad ? 'B' : 'A', podI: 1 + sh * .5, pop: hit(t, 3, 5), lamp: bad ? .2 : .6, lampK: bad && hash(Math.floor(K.rt * 11), 2) > .5 ? .3 : 1, desk: bad ? .2 : .7 });
      if (!bad) { K.bb('chip', lerp(6.7, 5.75, k), lerp(2.8, 2.05, k), { y: lerp(.6, .3, k), s: .6, e: .8 }); K.glow(lerp(6.7, 5.75, k), lerp(.7, .4, k), lerp(2.8, 2.05, k) + .01, .35, [1, .4, .3], .4); } kopya(K, 7.1 + ss(3, 3.3, t) * .5, 2.9, 'w', { shake: bad ? .09 : .05 });
      K.burst(5.7, .5, 2, t - 3, 40, [1, .7, .3], 3, 4); if (bad) for (let i = 0; i < 2; i++) { const st = Math.floor(K.rt * 10) + i * 17; if (hash(st, 5) < .5) K.arc([5.2 + hash(st, 1) * .7, .3, 1.95], [5.1 + hash(st, 2) * .9, 1.5, 1.95], st, .012, [1, .7, .6]); }
      K.tell('Artık k-korkmayacaksınız.', 7, 2.9, .3, 1.9, t, SAY.kopya); return { amb: mix3(AMB, [.24, .1, .13], sh), set: 'room', shake: sh * .3, flash: hit(t, 3, 8) * .4, peep: nefes(K) }; } },

    { t: [80, 84], cam: [[0, 3.8, .75, 1.6, 3.4, 23, -3], [4, 3.7, .8, 1.5, 2.6, 21, 0]], draw(K, t) {   // kızaran delik
      const f = .8 + .5 * hash(Math.floor(K.rt * 12), 7); tunel(K, t, { delik: f, renk: [1, .22, .14], cop: 1, fener: .25 }); joe(K, 3.95 + ss(.4, .7, t) * .12, 1.5, t < .5 ? 'n' : t < 2.9 ? 'w' : 's', { shake: .06 }); K.light(4, 1, 2.6, 2, [1, .8, .7], .5);
      K.tell('N-ne yaptın sen?', 4, 1.5, 1, 2.8, t, COL.joe, 1.25); return { amb: TAMB, set: 'tunel', shake: .06 }; } },

    { t: [84, 90], cam: GOZ(6.1, 2.6, 6.4, 5.8, 6), draw(K, t) {                  // ilk dört klon gider
      const op = ss(0, .3, t) - ss(4.7, 5, t); oda(K, t, { lamp: .35, desk: .4, door: op, podI: .8 }); kopya(K, 4, 3.2, 'e', { shake: .07 });
      [['bot', .1], ['sci', .9], ['sec', 1.7], ['cap', 2.5]].forEach(([n, d], i) => { const p = at([[0, 5.6 + i * .25, 3.4 - (i % 2) * .5, 'e'], [d + .5, 5.6 + i * .25, 3.4 - (i % 2) * .5, 'e'], [d + 1.4, 8.5, 2.4, 'n'], [d + 2, 8.5, .6, 'n'], [99, 8.5, .6, 'n']], t); if (p.z > .75) K.actor(n, p.x, p.z, p.dir, { sc: .06, noShadow: p.z < 1.1 }); });
      K.tell('G-gidebilirsiniz...', 4, 3.2, .5, 1.9, t, SAY.kopya); K.tell('Zaten gidiyoruz.', 6.4, 2.9, 2, 3.2, t, '#ffffff', 1.4); return { amb: [.3, .24, .29], set: 'room', peep: nefes(K) }; } },

    { t: [90, 94], cam: [[0, 2.5, .8, 1.4, 3, 20, 3], [4, 2.3, .85, 1.3, 2.4, 18, 0]], draw(K, t) {   // dört çizik
      const n = Math.min(4, Math.floor(t + .5)), son = (t + .5) % 1; tunel(K, t, { n, son: n && t < 4 ? son : null, cop: 2, renk: [1, .5, .38], fener: .3 }); joe(K, 3, 1.5, 'w', { rot: hit(son, 0, 9) * .1, foot: 1, seed: 9 }); K.light(2.4, 1.1, 2.4, 2.4, [1, .92, .8], .75); return { amb: TAMB, set: 'tunel', punch: hit(son, 0, 9) * .4 }; } },

    { t: [94, 100], cam: GOZ(5.2, 2.9, 5.6, 4.6, 6), draw(K, t) {               // hain duyuyor
      oda(K, t, { n: 4, lamp: .4 }); const d = t < 1.4 ? 'e' : t < 4.4 ? 's' : 'w'; kopya(K, 3.9, 3.1, 'e'); doku(K, 'hain', 5.7, 3.5, d, .12, { hold: ['es_r'] }); K.light(5.4, .75, 4.1, 3.4, RED, 1.1); K.glow(5.4, .72, 3.52, .75, RED, .2);
      K.tell('Duvarın arkasında biri var.', 5.5, 3.5, 1.5, 3, t, SAY.hain); K.tell('N-ne?!', 3.9, 3.1, 3.1, 4, t, SAY.kopya); K.tell('Fare.', 5.6, 3.5, 4.5, 5.8, t, SAY.hain); return { amb: AMB, set: 'room', peep: nefes(K) * (1 - hit(t, 1.5, 5) * .12) }; } },

    { t: [100, 106], cam: GOZ(5.2, 2.9, 5.6, 4.7, 6), draw(K, t) {              // direktör, deliği değil kopyayı inceliyor
      oda(K, t, { n: 5, lamp: .5 }); kopya(K, 4, 3.1, 'e', { shake: .05 + ss(1.4, 2, t) * .04 }); const x = lerp(6.8, 5.4, ss(0, 1.2, t)) - ss(3.4, 3.9, t) * .45; doku(K, 'rd', x, 3.3, 'w', .15); K.bb('paper', x - .32, 3.35, { y: .36, s: .6 }); K.light(4.8, 1.1, 4.5, 2.8, [1, .92, .82], .75);
      K.tell('Not 0: Titriyor.', x, 3.3, 1.3, 2.7, t, SAY.rd, 1.4); K.tell('N-ne yazıyorsun?', 4, 3.1, 2.8, 3.9, t, SAY.kopya, 1.4); K.tell('Daha çok titriyor. Güzel.', x, 3.3, 4, 5.8, t, SAY.rd, 1.4); return { amb: AMB, set: 'room', peep: nefes(K) }; } },

    { t: [106, 111], cam: GOZ(4.8, 3.6, 5.2, 4.2, 5), draw(K, t) {              // mühendis erteliyor
      oda(K, t, { n: 6, lamp: .5 }); kopya(K, 3.5, 3.1, 'e'); const p = at([[0, 7.8, 3.6, 'w'], [1, 5.2, 4.2, 's'], [3.2, 5.2, 4.2, 's'], [3.4, 5.2, 4.2, 'e'], [5, 7.6, 3.4, 'e']], t); doku(K, 'muh', p.x, p.z, p.dir, .2); K.light(5.1, 1.1, 5.4, 2.6, [1, .92, .82], .7);
      K.tell('Duvarda delik var.', 5.2, 4.2, 1.1, 2.2, t, SAY.muh, 1.2); K.tell('K-kapat onu!', 3.6, 3.1, 2.2, 3.1, t, SAY.kopya); K.tell('Yarın.', p.x, p.z, 3.3, 4.7, t, SAY.muh, 1.25); return { amb: AMB, set: 'room', peep: nefes(K) }; } },

    { t: [111, 115], cam: [[0, 2.9, .8, 1.4, 3, 20, -3], [4, 2.5, .85, 1.3, 2.5, 18, 0]], draw(K, t) {   // yedi
      const n = Math.min(7, 4 + Math.floor(t + .5)), son = (t + .5) % 1; tunel(K, t, { n, son: n > 4 && t < 2.5 ? son : null, fener: .3 }); joe(K, 3.02, 1.5, t < 2.8 ? 'w' : 's', { rot: t < 2.6 ? hit(son, 0, 9) * .1 : 0, foot: 1 }); K.light(2.6, 1.1, 2.4, 2.4, [1, .92, .8], .75); K.tell('Yedi.', 3.02, 1.5, 2.8, 3.8, t, COL.joe, 1.2); return { amb: TAMB, set: 'tunel', punch: t < 2.6 ? hit(son, 0, 9) * .4 : 0 }; } },

    { t: [115, 121], cam: GOZ(6.2, 2.7, 5.8, 4.9, 6), draw(K, t) {              // madenci eve döner
      const B = 4, op = ss(.5, .8, t), f = ss(B + .06, B + .5, t), c = at([[.6, 8.5, 1.1, 's'], [1.2, 8, 2.6, 'w'], [2, 7.5, 3, 'w'], [9, 7.5, 3, 'w']], t); oda(K, t, { n: 7, door: op, lamp: .5 }); K.pool(7.95, 2.85, ss(B + .35, B + .8, t) * .9, 3);
      if (t > .6) { K.prop('chestOpen', 8.75, lerp(1.4, 2.3, ss(.8, 1.2, t)), {}); K.glow(8.75, .5, 2.35, .7, [1, .8, .2], .3); doku(K, 'mad', c.x + f * .35, c.z, f > .5 ? 's' : c.dir, lerp(.5, 1, ss(B, B + .6, t)), { ...devril(f), rot: -f * 1.57 }); } K.burst(7.4, .75, 3.05, t - B, 26, [.8, .04, .06], 2.4, 12, .034, 1);
      const jx = 5.3 - ss(1.4, 2.8, t) * .5; kopya(K, jx, 3.1, t > 3.6 ? 's' : 'e', { shake: .08 }); silah(K, jx, 3.1, 'e', { at: t - B, to: 7.4 }); K.tell('Kardeşim, zengin olduk!', 7.2, 3, 1.3, 2.7, t, SAY.mad); K.tell('Y-yaklaşma!', jx, 3.1, 2.8, 3.9, t, SAY.kopya); return { amb: AMB, set: 'room', punch: hit(t, B) * 1.3, shake: hit(t, B, 5) * .5, flash: hit(t, B, 9) * .25, peep: nefes(K) * (1 - hit(t, B, 4) * .25) }; } },

    { t: [121, 127], cam: [[0, 4, .75, 1.6, 3.4, 23, 0], [6, 3.9, .85, 1.5, 2.3, 19, 0]], draw(K, t) {   // yapar mıydım
      tunel(K, t, { n: 7, fener: .3 }); joe(K, 3.95, 1.55, t < .5 ? 'n' : 's', { shake: .05 }); K.light(4.1, 1.1, 2.7, 2.3, [1, .9, .8], .75); K.tell('B-ben bunu yapmazdım.', 3.95, 1.55, .9, 2.7, t, COL.joe, 1.2); K.tell('...', 3.95, 1.55, 3, 3.8, t, COL.joe, 1.2); K.tell('Yapar mıydım?', 3.95, 1.55, 4, 5.7, t, COL.joe, 1.2); return { amb: TAMB, set: 'tunel' }; } },

    { t: [127, 134], cam: GOZ(6, 2.6, 6.2, 5.6, 7), draw(K, t) {                // sahipsiz gölge deliğe bakar
      const op = ss(.9, 1.6, t), fl = t > 1.8 && hash(Math.floor(t * 13), 3) > .45 ? .06 : .4, g = ss(3.4, 4.2, t), y = ss(4.6, 4.75, t) * (1 - ss(6.3, 6.4, t)), blk = inR(t, 5.3, 5.38) ? .1 : 1; oda(K, t, { n: 8, door: op, doorCol: [.04, .03, .06], lamp: fl * (1 - g), desk: .5 * (1 - g * .8), podI: .5 * (1 - g * .7) }); kopya(K, 3, 3.4, 'e', { shake: .09 });
      if (op > .3) { K.shadow(8.5, 1.72, .32, .6); K.bb('scarf8', 8.5, 1.75, { s: 1.1 }); K.light(8.5, .9, 2.4, 2.2, [1, .7, .65], op * .7 * (1 - g)); } K.tell('Kardeşim, biz geldik.', 8, 1.3, 1.7, 3.1, t, SAY.biz, 1.25);
      if (t > 3.4) { const x = lerp(9.4, 6, g), s = 2.1; K.bb('shad', x, 5.3, { s, a: .96, tint: [0, 0, 0] }, 1); if (y) for (const q of [-1.5, .5]) { const X = x + q / 32 * s, Y = 25.5 / 32 * YS * s; K.spark(X, Y, 5.33, .55 / 32 * s, [1, .12, .08], y, 1, .55 / 32 * YS * s * blk); K.glow(X, Y, 5.34, .075 * s, [1, .1, .06], .5 * y * blk); } }
      K.tell('Seni de görüyoruz.', 6, 5.3, 4.9, 6.2, t, SAY.biz, .55); return { amb: mix3(AMB, [.09, .07, .11], g), set: 'room', peep: nefes(K), shake: g * .08, fade: t > 6.4 ? .02 : 1 }; } },

    { t: [134, 144], cam: GOZ(5, 3.5, 5.6, 3.9, 10), draw(K, t) {              // kaptan biliyor
      oda(K, t, { n: 9, lamp: .55, wall: .6 }); const p = at([[0, 3.6, 2.4, 'n'], [2.6, 3.6, 2.4, 'n'], [3.8, 5, 4.2, 's'], [8.9, 5, 4.2, 's'], [10, 7, 3, 'e']], t), j = at([[0, 6, 2.8, 'w'], [99, 6, 2.8, 'w']], t); doku(K, 'kap', p.x, p.z, p.dir, 0); kopya(K, j.x + .8, j.z, 'w'); K.light(5, 1.1, 5.4, 2.8, [1, .94, .86], ss(3, 4, t) * .85);
      K.tell('Dokuz atkı. Onuncusu benim.', 3.8, 2.4, .5, 2.4, t, SAY.kap, 1.4); K.tell('Sen de korkma.', 5, 4.2, 4.2, 5.9, t, SAY.kap, 1.2); K.tell('K-kiminle konuşuyorsun?', 6.6, 2.8, 6.1, 7.4, t, SAY.kopya, 1.4); K.tell('Kendimle.', 5, 4.2, 7.6, 9, t, SAY.kap, 1.2); return { amb: AMB, set: 'room', peep: nefes(K) * (1 - hit(t, 4.2, 4) * .12) }; } },

    { t: [144, 148], cam: [[0, 4, .7, 1.6, 3.2, 23, 0], [4, 4, .6, 1.6, 2.6, 22, 0]], draw(K, t) {   // biliyordu
      const o = ss(.4, 1.2, t); tunel(K, t, { n: 9, fener: .3 }); joe(K, 3.95, 1.5, 's', { sy: 1 - o * .16, shake: .02 }); K.light(4.1, 1, 2.7, 2.2, [1, .9, .8], .75); K.tell('Biliyordu.', 3.95, 1.5, 1.6, 3.4, t, COL.joe, 1.1); return { amb: TAMB, set: 'tunel' }; } },

    { t: [148, 156], cam: GOZ(5.2, 3.6, 5.2, 4.2, 8), draw(K, t) {              // madde 9
      oda(K, t, { n: 10, lamp: .55 }); kopya(K, 8, 3, 'w'); const p = at([[0, 7, 3.4, 'w'], [1, 5.3, 4.2, 's'], [99, 5.3, 4.2, 's']], t); doku(K, 'tem', p.x, p.z, p.dir, .3, { hold: ['mop_r'] }); K.light(5.2, 1.1, 5.4, 2.6, [1, .94, .86], .7);
      const kap = t >= 3.2 && t < 5.4, son = t >= 6.9; K.tell('Duvarda delik olmaz.', 5.3, 4.2, 1.1, 2.4, t, SAY.tem, 1.2); K.tell('Madde 9.', 5.3, 4.2, 2.45, 3.18, t, SAY.tem, 1.2); K.tell('...', 5.3, 4.2, 5.7, 6.3, t, SAY.tem, 1.2); K.tell('Madde 9!', 5.3, 4.2, 6.3, 6.88, t, SAY.tem, 1.2);
      return { amb: AMB, set: 'room', shake: (hit(t, 3.2, 9) + hit(t, 6.9, 9)) * .5 + (inR(t, 4.2, 5.4) ? .15 : 0), peep: kap || son ? 0 : nefes(K) * (t > 5 ? ss(5.4, 5.55, t) : 1) }; } },

    { t: [156, 162], cam: [[0, 4.2, .75, 2.9, 7, 33, 4], [6, 5.4, .75, 2.7, 5.8, 31, 0]], draw(K, t) {   // kaçanlar
      const T4 = [.6, 1.7, 2.8, 3.9], pop = T4.reduce((a, v) => a + hit(t, v, 9), 0), op = ss(1.1, 1.4, t) - ss(5.4, 5.7, t); oda(K, t, { bed: 'yatak', n: 10, lamp: .12, desk: .3, door: op * .75, doorCol: [.5, .55, .7], podI: .55, pop: pop * .6 }); K.light(8.5, 1, 2, 3, COLD, op * .5); yatakta(K, t);
      T4.forEach((d, i) => { const u = t - d; if (u < 0) return; const p = at([[0, 5.6, 2.3, 's'], [.35, 5.8, 3, 'e'], [1, 8.3, 2.6, 'e'], [1.55, 8.5, .6, 'n'], [99, 8.5, .6, 'n']], u); if (p.z > .75) K.actor('kac', p.x, p.z, p.dir, { sc: .02, noShadow: p.z < 1.1, sy: .94 }); }); K.tell('Zzz...', 1.8, 2.9, .3, 2.2, t, SAY.kopya, 1); K.tell('Zzz...', 1.8, 2.9, 3, 5, t, SAY.kopya, 1); return { amb: [.17, .18, .27], set: 'room', punch: pop * .4 }; } },

    { t: [162, 171], cam: [[0, 8, .6, 1.7, 4.4, 28, 3], [2.6, 7.1, .65, 1.7, 4.2, 27, 0], [5, 6.6, .75, 1.5, 3.2, 23, 0], [9, 6.5, .75, 1.6, 3.6, 25, 0]], draw(K, t) {   // yarın
      const kay = (ss(4.4, 5.2, t) - ss(6, 6.2, t)) * .22, uyku = t < 2; K.door = kay; tunel(K, t, { n: 10, fener: .55, kay }); if (uyku) K.actor('uyu', 8.75, 2.14, 's', { sc: 0, y: .16, rot: -1.57, pivot: .3, noShadow: 1, sy: 1 + Math.sin(t * 2.3) * .02 });
      else { const p = at([[2, 8.4, 2.2, 's'], [2.4, 8.4, 2.2, 's'], [3.4, 6.5, 1.55, 'n'], [6, 6.5, 1.55, 'n'], [6.4, 6.5, 1.8, 's'], [99, 6.5, 1.8, 's']], t); joe(K, p.x, p.z, p.dir, { shake: t > 4 ? .06 : .03 }); } K.light(6.7, 1.1, 2.8, 2.6, [1, .92, .82], t > 3 ? .55 : .2);
      K.tell('Zzz...', 8.7, 2.1, .3, 1.7, t, COL.joe, 1); K.tell('Bu sefer çıkacağım.', 6.5, 1.55, 3.4, 5, t, COL.joe, 1.25); K.tell('...', 6.5, 1.8, 6.4, 7.1, t, COL.joe, 1.2); K.tell('Y-yarın.', 6.5, 1.8, 7.2, 8.8, t, COL.joe, 1.2); return { amb: TAMB, set: 'tunel' }; } },

    { t: [171, 180], cam: [[0, 6, .72, 2.7, 6.9, 17, 0], [2.6, 4.8, .73, 2.7, 6.6, 17, 0], [9, 4.4, .74, 2.7, 5.9, 16, 0]], draw(K, t) {                  // dedektif gelir
      const op = ss(.5, .75, t) - ss(1.9, 2.2, t); oda(K, t, { n: 10, bos: 1, door: op, doorCol: [.75, .08, .06], lamp: .4, wall: .7 }); K.bb('nail', 4.28, 1.04, { y: .22, e: .35 }); if (op > 0) K.light(8.5, 1, 1.9, 3.6, RED, op); kopya(K, 3, 3.4, 'e', { shake: .07 });
      const p = at([[.6, 8.5, 1.2, 's'], [1.2, 8.2, 2.5, 'w'], [2.8, 5.4, 2.5, 'n'], [4.6, 5.4, 2.5, 'n'], [4.65, 5.4, 2.52, 'w'], [99, 5.4, 2.52, 'w']], t); if (t > .6) { det(K, p.x, p.z, p.dir, { noShadow: p.z < 1.4 }); if (t > 4.6) silah(K, p.x, p.z, 'w'); }
      K.tell('On bir cinayet.', 5.4, 2.5, 2.8, 4.3, t, SAY.det, 1.4); K.tell('Tek şüpheli.', 5.3, p.z, 4.8, 6.1, t, SAY.det, 1.4); K.tell('B-ben sadece...', 3, 3.4, 6.4, 8.4, t, SAY.kopya, 1.35); return { amb: [.25, .21, .28], set: 'room', peep: nefes(K) }; } },

    { t: [180, 187], cam: [[0, 4, .75, 1.6, 3.4, 23, 2], [7, 3.9, .85, 1.5, 2.2, 19, 0]], draw(K, t) {   // bağıramıyorum
      const d = t < 1.6 ? 'n' : t < 4.6 ? 'w' : 's', b = hit(t % 1, 0, 5); tunel(K, t, { n: 10, fener: .25, delik: 1.1 }); joe(K, 3.95, 1.5, d, { shake: .07 }); K.light(4.1, 1.1, 2.6, 2.2, [1, .9, .8], .7); K.tell('Yanlış adam...', 3.95, 1.5, .5, 1.6, t, COL.joe, 1.2); K.tell('Bağır. Bağır!', 3.95, 1.5, 2.1, 3.7, t, COL.joe, 1.2); K.tell('B-bağıramıyorum.', 3.95, 1.5, 4.7, 6.6, t, COL.joe, 1.15); return { amb: TAMB, set: 'tunel', punch: b * .25, shake: .05 }; } },

    { t: [187, 195], freeze: [3.75, 2.7], end: ['ÖLDÜ', 'Ama o, Joseph değildi'], cam: [[0, 4.2, .72, 3.2, 4.8, 15, 0], [3, 4.1, .74, 3.2, 4.3, 14, 0], [3.7, 3.7, .5, 3.4, 4.4, 20, 0], [8, 3.6, .5, 3.4, 4.6, 22, 0]], draw(K, t) {   // deliğin içinden cinayet
      const B = 3, f = ss(B + .05, B + .5, t); oda(K, t, { n: 10, bos: 1, lamp: .25, desk: .35, wall: .45, podI: .75 }); K.bb('nail', 4.28, 1.04, { y: .22, e: .35 }); K.light(4.1, .9, 4.6, 3.4, [1, .9, .84], .8); K.pool(2.6, 3.6, ss(B + .35, B + .75, t) * 1.05, 3); K.burst(3.3, .75, 3.55, t - B, 28, [.8, .04, .06], 2.6, 12, .034, 1);
      kopya(K, 3.35 - f * .35, 3.5, f > .5 ? 's' : 'e', { ...devril(f), sc: ss(B, B + .7, t), shake: t < B ? .05 : 0 }); if (f > .5) K.shadow(3, 3.5, .5, .7); det(K, 5.35, 3.5, 'w'); silah(K, 5.35, 3.5, 'w', { at: t - B, to: 3.5 });
      K.tell('...yaşamak istedim.', 3.35, 3.5, .1, 1.3, t, SAY.kopya, 1.3); K.tell('Biz de.', 5.2, 3.5, 1.7, 2.9, t, SAY.det, 1.3); return { amb: [.22, .19, .26], set: 'room', punch: hit(t, B) * 1.3, shake: hit(t, B, 5) * .6, flash: hit(t, B, 9) * .35, peep: .52 }; } },

    { t: [195, 202], cam: [[0, 4, .7, 1.7, 3.4, 24, -2], [7, 4, .65, 1.6, 2.4, 21, 0]], draw(K, t) {   // kendi ölümünü izledi
      const o = ss(.5, 1.6, t); tunel(K, t, { n: 10, fener: .15, delik: .7 }); joe(K, 3.95, 1.5, 's', { sy: 1 - o * .18, shake: .015, tint: [.94, .95, 1] }); K.light(4.1, 1, 2.7, 2.2, [.85, .88, 1], .75); K.tell('Ben öldüm.', 3.95, 1.5, 1.8, 3.4, t, COL.joe, 1.1); K.tell('B-ben... öldüm.', 3.95, 1.5, 4, 6.2, t, COL.joe, 1.1); return { amb: [.12, .12, .17], set: 'tunel' }; } },

    { t: [202, 209], cam: GOZ(5.4, 2.6, 6, 5.2, 7), draw(K, t) {                // dava kapandı
      const off = t > 1.5, kn = [5, 5.4, 5.8].reduce((a, v) => a + hit(t, v, 12), 0), ot = t > 3.2; oda(K, t, { n: 11, yeni: t + 1, pod: off ? '0' : 'B', lamp: .32, desk: .5, wall: .6 }); K.pool(2.2, 4.3, 1.05, 3); yatan(K, 'joe', 2.6, 4.2, { sc: 1 }); K.prop('chair', 5.4, 3.12, { s: 1.12 });
      const c = ss(1.4, 1.8, t); if (t > 1.4 && t < 3) K.bb('chip', lerp(5.75, 6.05, c), 2.56, { y: .5 - c * .06, s: .48, e: .4 }); K.burst(5.6, .75, 2, t - 1.5, 26, [1, .75, .4], 2.6, 33, .022); const p = at([[0, 6.35, 2.5, 'w'], [1.9, 6.35, 2.5, 'w'], [2.5, 6.3, 3.3, 'w'], [3.2, 5.45, 3.2, 'e'], [99, 5.45, 3.2, 'e']], t);
      det(K, p.x, p.z, p.dir, ot ? { y: .13, sy: .86, noShadow: 1 } : {}); if (ot) silah(K, 5.45, 3.2, 'e', { y: .52 }); K.light(5.6, 1.2, 4.3, 3, [1, .92, .82], .7); K.tell('Dava kapandı.', 5.45, 3.2, 3.4, 4.8, t, SAY.det, 1.3); K.tell('Tak. Tak. Tak.', 7.8, 1.1, 5, 6.6, t, '#ffffff', 1.05); return { amb: [.24, .22, .29], set: 'room', peep: nefes(K), shake: kn * .12, punch: hit(t, 1.5) * .4 }; } },

    { t: [209, 213], cam: [[0, 4.2, .6, 1.8, 3.6, 26, 2], [1, 4.1, .55, 1.9, 3.2, 26, 0], [4, 3.9, .8, 1.5, 2.2, 19, 0]], draw(K, t) {   // erişte kabı
      const k = clamp((t - .5) / .9), z = Math.abs(Math.sin(k * Math.PI * 2.5)) * (1 - k) * .4; tunel(K, t, { n: 10, fener: .25, delik: .8, cop: 6 }); joe(K, 3.95 + ss(.3, .5, t) * .12, 1.6, t < .3 ? 'n' : 's', { sy: 1 - .06 * ss(1, 1.3, t), shake: t > 1.2 ? .012 : .06, y: hit(t, .5, 9) * .08 }); K.shadow(4.35 + k * 1.1, 2.3, .12, .6); K.bb('eriste', 4.35 + k * 1.1, 2.3, { s: .62, y: z, rot: k * 9 });
      K.light(4.1, 1.1, 2.7, 2.2, [1, .9, .8], .75); K.tell('!', 4.05, 1.6, 1.3, 2.2, t, '#ff5a4e', 1.2); return { amb: TAMB, set: 'tunel', shake: hit(t, .5, 6) * .2 }; } },

    { t: [213, 218], cam: GOZ(5.6, 2.7, 5, 4, 5), draw(K, t) {                  // orada kim var
      const kn = [2.5, 2.9, 3.3].reduce((a, v) => a + hit(t, v, 10), 0), s = t > .4 && t < 2.6, op = ss(3.3, 3.5, t) * .3; oda(K, t, { n: 11, pod: '0', lamp: .3, desk: .5, wall: .5, door: op, doorCol: [.75, .08, .06] }); if (op) K.light(8.5, .8, 1.9, 4, RED, op * 3); K.pool(2.2, 4.3, 1.05, 3); yatan(K, 'joe', 2.6, 4.2, { sc: 1 });
      K.prop('chair', 5.4, 3.12, { s: 1.12 }); det(K, 5.45, 3.2, s ? 's' : 'e', t < 3.4 ? { y: .13, sy: .86, noShadow: 1 } : {}); if (!s) silah(K, 5.45, 3.2, 'e', { y: .5 }); K.light(5.6, 1.2, 4.3, 3, [1, .92, .82], .75); K.tell('Orada kim var?', 5.45, 3.2, .7, 2.3, t, SAY.det, 1.25); K.tell('TAK. TAK. TAK.', 7.6, 1.1, 2.5, 4.3, t, '#ffffff', 1.05); return { amb: [.24, .22, .29], set: 'room', peep: nefes(K) * (1 - hit(t, .6, 4) * .15), shake: kn * .3 }; } },

    { t: [218, 224], cam: GOZ(6.4, 2.6, 5.6, 5.2, 6), draw(K, t) {              // kapı kırılır
      const op = .3 + ss(0, .15, t) * .7; oda(K, t, { n: 11, pod: '0', lamp: hash(Math.floor(t * 9), 2) > .6 ? .4 : .08, desk: .3, wall: .35, door: op, doorCol: [.75, .08, .06] }); K.light(8.5, 1.1, 2.2, 6.5, RED, 1.7); K.pool(2.2, 4.3, 1.05, 3); yatan(K, 'joe', 2.6, 4.2, { sc: 1 }); K.burst(8.5, .7, 1.4, t, 30, [1, .7, .4], 3, 21, .024); zombiler(K, t - .1);
      const x = 5.2 - ss(3, 4.6, t) * 1; det(K, x, 3.3, 'e', { shake: .02 }); silah(K, x, 3.3, 'e'); K.light(x, 1.2, 4.4, 3, [1, .92, .82], .7); K.hud.push(['MERMİ: 0', '#ff5a4e']); K.tell('Tık.', x + .5, 3.3, 1.5, 2, t, '#ffffff', 1); K.tell('Tık. Tık.', x + .5, 3.3, 2.2, 3, t, '#ffffff', 1); K.tell('Harika.', x, 3.3, 3.4, 4.8, t, SAY.det, 1.35); return { amb: [.22, .16, .21], set: 'room', peep: nefes(K), shake: hit(t, 0, 4) * .8 + .05, flash: hit(t, 0, 7) * .25, punch: hit(t, 0) }; } },

    { t: [224, 233], cam: GOZ(5.5, 2.6, 6, 5.6, 9), draw(K, t) {                // makine kendiliğinden yanar
      const on = t > 1, u = t - 2, pop = on ? hit(t, 1, 4) + (u > 0 ? hit((u * 2) % 1 / 2, 0, 8) * .6 : 0) : 0, n = say14(t - 2); oda(K, t, { n: 11, pod: on ? 'B' : '0', podI: 1.5, pop, lamp: on ? .1 : .25, desk: .2, wall: .3, door: 1, doorCol: [.75, .08, .06] }); K.light(8.5, 1.1, 2.2, 5, RED, 1.2); K.pool(2.2, 4.3, 1.05, 3); yatan(K, 'joe', 2.6, 4.2, { sc: 1 }); zombiler(K, t + 5.9, 6);
      for (let i = 0; i < 14; i++) { const d = t - 2 - i * .5; if (d < 0) break; const X = 3.3 + ((i * 5) % 9) * .55, Z = 2.5 + ((i * 4) % 5) * .36, o = ss(0, .5, d), f = i % 3 === 1 ? ss(2, 2.4, d) ** 2 : 0; K.actor('kac', lerp(5.55, X, o), lerp(2.1, Z, o), 's', { sc: .75 + hash(i, 6) * .25, y: Math.sin(o * Math.PI) * .3, shake: .04, seed: i + 20, ...devril(f), rot: f * (i % 2 ? 1.57 : -1.57) }); if (f > .5) K.pool(X, Z + .08, ss(2.3, 3, d) * .6, 1 + (i % 3) * 2); }
      const x = lerp(4.2, 4.6, ss(3, 5, t)); det(K, x, 4.4, t < 5 ? 'n' : 'e', { shake: .02 }); K.light(x, 1.2, 5.4, 2.6, [1, .92, .82], .6); if (on) K.hud.push([t < 2 ? 'MAKİNE: AÇIK' : 'KOPYA ' + n, '#ff5a4e']); K.tell('Çipini sökmüştüm.', x, 4.4, 1.4, 3, t, SAY.det, 1.25); K.tell('Kes şunu.', x, 4.4, 5.6, 6.8, t, SAY.det, 1.25);
      return { amb: mix3([.22, .16, .21], [.3, .12, .13], on ? 1 : 0), set: 'room', peep: nefes(K), shake: on ? .12 + pop * .12 : .04, punch: pop * .5, flash: hit(t, 1, 6) * .4 }; } },

    { t: [233, 240], cam: [[0, 4.8, .74, 3.6, 5, 15, 0], [1.6, 4.9, .74, 4.6, 3, 10, 0], [2.6, 4.9, .76, 4.7, 1.9, 6, 0], [7, 4.9, .77, 4.7, 1.7, 6, 0]], draw(K, t) {   // buldum seni
      oda(K, t, { n: 11, pod: 'B', podI: 1.6, pop: hit((t * 2) % 1 / 2, 0, 8) * .6, lamp: .06, desk: .15, wall: .25, door: 1, doorCol: [.75, .08, .06] }); K.light(8.5, 1.1, 2.2, 5, RED, 1.2); for (let i = 0; i < 12; i++) K.actor('kac', 2.8 + ((i * 5) % 11) * .5, 2.3 + ((i * 4) % 5) * .36, 's', { sc: .9, shake: .04, seed: i + 20 });
      const p = at([[0, 4.6, 4.4, 'e'], [.8, 4.9, 4.9, 's'], [9, 4.9, 4.9, 's']], t); det(K, p.x, p.z, t < .5 ? 'e' : 's', { shake: .01 }); K.light(4.9, 1, 5.9, 1.8, [1, .86, .66], ss(.8, 1.8, t) * .9); if (t < 1.5) K.hud.push(['KOPYA ' + (say14(7) + Math.floor(t * 9)), '#ff5a4e']);
      K.tell('Duvarda delik var.', 4.9, 4.9, 1, 2.1, t, SAY.det, 1.1); K.tell('Buldum seni.', 4.9, 4.9, 2.8, 4.1, t, SAY.det, 1.12); return { amb: [.28, .12, .13], set: 'room', peep: t > 4.25 ? 0 : .5 + ss(1, 2.6, t) * .12, shake: .06, fade: t > 4.25 ? 0 : 1 }; } },
  ];

  const caps = [
    [2.4, 4.4, 'Bu odayı biliyorsunuz.'], [4.6, 5.55, 'Bu adamı da.'], [6, 7.8, 'Ya da öyle sandınız.'], [8.6, 11, 'Joseph Warton burada.'],
    [16.5, 18.4, 'İlk gece.'], [70.2, 71.9, 'Kopya kendini gerçek sandı.'], [72.2, 73.9, 'Joseph da hiç düzeltmedi.'], [88, 89.9, 'Dördü de geri dönmedi.'],
    [157.2, 159.2, 'Kaçanları kimse görmedi.'], [159.6, 161.8, 'Duvarın arkasındaki bile.'], [168.2, 170.8, 'Yarın hiç gelmedi.'], [198, 201.6, 'Joseph Warton kendi ölümünü izledi.'],
  ];
  const cards = [[12.4, '1. PERDE', 'DUVARIN ARKASI']];

  const fx = (add, steps) => {
    add(5.6, 'flicker', .3); add(16.5, 'zippo', .3); steps(16.2, 19.2, .42, .25); add(20.6, 'beep', .5, 1.3); add(21, 'urk', .3, 1.25); add(22, 'sparks', .5); for (let t = 22; t < 28; t += .5) add(t, 'bonk', .16, .5);
    steps(28, 29.3, .26, .3); steps(28, 29.3, .3, .2); steps(36.7, 38, .24, .3); add(39.5, 'insert', .6, 1.2); add(39.5, 'ding', .25, 1.5); add(43.35, 'fall', .8); add(43.4, 'urk', .2, 1.3);
    add(56.4, 'duvar', .5, 1.2); add(58, 'duvar', .5, 1.1); steps(58.8, 59.7, .3, .25); add(60, 'matkap', .35); add(60.7, 'matkap', .35, 1.1); add(66.3, 'flicker', .3); steps(68.4, 69.2, .28, .25); add(69.3, 'urk', .3, 1.2);
    add(76.7, 'insert', .8); add(77, 'sparks', .8); add(77.05, 'error', .7); add(78, 'sparks', .5, .8); add(79, 'blood', .3); add(80.4, 'sparks', .3, .7); add(84, 'doorO', .5); steps(84.6, 88, .22, .3); add(88.7, 'doorC', .5);
    for (const t of [90.5, 91.5, 92.5, 93.5, 111.5, 112.5, 113.5]) add(t, 'kalem', 1.2, .9); add(94.1, 'saber', .5); steps(100, 101.2, .3, .22); steps(106, 107, .3, .22); steps(109.4, 111, .36, .22);
    add(115.05, 'bonk', .5, .8); add(115.3, 'bonk', .5, .8); add(115.5, 'doorO', .5); add(115.9, 'clang', .15, .6); add(118, 'spin', .8); add(119, 'rev', .6); add(119.05, 'blood', .5); add(119.45, 'fall', .8);
    add(127.9, 'doorO', .45, .7); add(128.8, 'flicker', .5); add(130.4, 'flicker', .4, .8); add(131.6, 'growl1', .7, .7); add(133.4, 'flicker', .5); steps(136.6, 137.8, .3, .25); steps(142.9, 144, .3, .22);
    steps(148, 149, .3, .22); add(151.2, 'bonk', .9, .8); add(152.2, 'matkap', .35); add(152.85, 'matkap', .35, 1.1); add(154.9, 'bonk', 1.1, .7); add(156.2, 'horul1', .35); add(159, 'horul2', .35); for (const t of [156.6, 157.7, 158.8, 159.9]) { add(t, 'insert', .3, 1.3); add(t, 'ding', .12, 1.6); steps(t + .3, t + 1.4, .22, .12); } add(157.1, 'doorO', .3); add(161.4, 'doorC', .3);
    add(162.2, 'horul1', .3); steps(164.4, 165.4, .3, .22); add(166.4, 'duvar', .4, 1.3); add(168, 'duvar', .4, 1.5); add(171.5, 'doorO', .6); add(173.1, 'doorC', .5); steps(171.8, 173.8, .28, .28); add(175.8, 'spin', .9, .9);
    add(190, 'rev', .7); add(190.05, 'blood', .5); add(190.45, 'fall', .9, .9); add(203.4, 'insert', .8, 1.2); add(203.5, 'powd', .7, .8); add(203.5, 'sparks', .4); steps(204, 205.2, .28, .25);
    for (const [t, v] of [[207, .8], [207.4, .8], [207.8, .8], [215.5, 1.3], [215.9, 1.3], [216.3, 1.4]]) { add(t, 'bonk', v, .75); add(t, 'clang', v * .1, .5); } add(209.5, 'clang', .5, 1.5); add(209.95, 'clang', .25, 1.7); add(210.2, 'clang', .12, 1.8); add(216.4, 'creak', .6);
    add(218, 'clang', .3, .55); add(218.06, 'doorO', .35, .7); add(218.4, 'growl1', .5); add(219.5, 'dry', .9); add(220.2, 'dry', .9); add(220.6, 'dry', .9); add(219.8, 'growl2', .45); add(222.2, 'growl1', .4, .9);
    add(225, 'acil', .9); add(225, 'sparks', .6); add(225.3, 'error', .5); for (let i = 0; i < 14; i++) { add(226 + i * .5, 'insert', .3, 1.1 + i * .02); if (i % 3 === 1 && i < 12) add(228.35 + i * .5, 'fall', .35, 1.1); } add(229, 'growl2', .35); add(231, 'growl1', .35);
    for (let t = 233; t < 237; t += .5) add(t, 'insert', .28, 1.4); steps(233, 233.8, .2, .3); add(237.25, 'duvar', .7, .7); add(237.3, 'clang', .25, .5);
  };
  const loops = [['siren', .08, 22, 28, 28.6], ['siren', .035, 28, 36.5, 38], ['islem', .12, 225, 237, 237.2], ['wail', .09, 218, 223, 225]];

  const score = (I) => {
    /* konuşmalı uzun sahneler sessiz kalmasın: davulsuz yerlerde ezgi çalgıları daha yüksek */
    const { kick, clap, hat, sub, bell, heart, drop, riser } = I, G = (t) => (inR(t, 76.5, 80) || t > 217 ? 1.1 : 1.9), box = (t, m, v = .16, l) => I.box(t, m, v * G(t), l), pad = (t, n, l, v = .035) => I.pad(t, n, l, v * G(t)), pluck = (t, m, v = .22, l) => I.pluck(t, m, v * G(t), l);
    /* ilk filmin müzik kutusu, delikten sızar gibi: yavaş ve seyrek */
    const CH = [[69, 76, 72, 76], [65, 72, 69, 72], [62, 69, 65, 69], [64, 71, 68, 71]], PD = [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]];
    const kutu = (a, n, v, o = 0, k = .5, p = .024) => { for (let b = 0; b < n; b++) { const t = a + b * k * 4, c = b % 4; if (p) pad(t, PD[c], k * 4 + .3, p); CH[c].forEach((m, i) => box(t + i * k, m + o, v, 1 + k * 1.4)); } }, nabiz = (a, b, d, v, w = v) => { for (let t = a; t < b - .01; t += d) heart(t, lerp(v, w, (t - a) / (b - a))); };
    const yuru = (a, ns, v = .28) => ns.forEach((n, i) => { pluck(a + i * .5, n, v, .42); if (i % 2) hat(a + i * .5, .09, .05); });
    nabiz(.5, 8, 1, .5); kutu(1, 3, .2, 0, .58, .02); drop(8, .8, 2); pad(8, [33, 45, 52], 4.4, .045); box(9, 69, .16, 2.4); box(10.5, 72, .14, 2.4); drop(12.4, .9, 1.8); pad(12.4, [29, 41, 48, 56], 3.6, .045); box(13, 68, .16, 2.6); box(14, 64, .14, 2.4);
    /* 16-28 hırsızlık */
    yuru(16, [33, 40, 45, 44, 41, 40, 38, 40, 33], .26); pad(16, [45, 52, 57], 4.4, .02); for (let t = 22; t < 28; t += .25) pluck(t, [33, 33, 36, 32][Math.floor(t / 1.5) % 4] + 12 + (t % 1 === .75 ? 7 : 0), .2); for (let t = 22; t < 28; t += .5) { hat(t + .25, .1); kick(t, .35); } pad(22, [33, 45, 51], 3, .03); pad(25, [32, 44, 50], 3, .032);
    /* 28-38 kahve makinesi: sinsi komedi */
    yuru(28, [33, 36, 38], .28); [[29.5, 45], [30, 44], [30.5, 43], [31, 42]].forEach(([t, n]) => pluck(t, n, .22, .3)); yuru(33, [41, 40, 41, 40], .16); box(35.2, 81, .1, .8); box(35.45, 80, .1, .8); yuru(36.5, [33, 40, 45], .26);
    /* 38-56 ilk kopya, sonra ninni */
    pad(38, [45, 52, 57, 60], 3.4, .024); pad(41, [41, 48, 57, 60], 3, .024); [[39.5, 81], [39.62, 84], [39.75, 88]].forEach(([t, n]) => box(t, n, .12, .9)); box(43.4, 45, .16, 1); kutu(46.25, 4, .2, 0, .6, .026); box(55.8, 57, .15, 2);
    /* 56-74 duvarın arkası, sabah */
    pad(56, [33, 45, 48], 4, .036); pad(59.8, [32, 44, 47], 4.2, .036); nabiz(56.5, 60, .5, .4); nabiz(61.5, 64, 1, .5); kutu(64.5, 4, .15, 0, .58, .02); box(73.8, 45, .16, 1.2);
    /* 74-94 çip ve ilk dört */
    pad(74, [40, 52, 53, 59], 3, .04); riser(74.6, 2.35); drop(77, 1, 1.8); pad(77, [28, 40, 46], 3.2, .05); pad(80, [28, 40, 47, 53], 4, .04); nabiz(80, 84, .5, .5);
    for (let b = 0; b < 6; b++) { const t = 84 + b; kick(t, .7); kick(t + .5, .5); clap(t + .5, .22); for (const d of [0, .375, .625]) sub(t + d, [33, 33, 29, 29, 26, 28][b], .2, .5); for (let s = 0; s < 8; s++) hat(t + s * .125, s % 2 ? .05 : .1, .04); } for (const [i, t] of [90.5, 91.5, 92.5, 93.5].entries()) { drop(t, .55, .9); box(t, [69, 65, 62, 64][i], .2, 1.6); }
    /* 94-115 herkes fark ediyor */
    yuru(94, [33, 40, 36, 40, 33, 39, 36, 39, 31, 38, 34, 38], .22); pad(94, [45, 48, 52], 3, .02); pad(97, [43, 46, 50], 3, .02); [[100, 74], [100.75, 77], [101.5, 81], [104.1, 86]].forEach(([t, n]) => box(t, n, .12, 1.4)); pad(100, [50, 53, 57], 3, .02); pad(103, [46, 53, 58], 3, .02); yuru(106, [29, 36, 33, 36, 29, 36, 32, 28], .22); for (const [i, t] of [111.5, 112.5, 113.5].entries()) { drop(t, .5, .8); box(t, [65, 62, 64][i], .18, 1.6); }
    /* 115-127 madenci */
    pad(115, [33, 45, 51], 4, .036); nabiz(115.5, 119, .5, .45, .8); drop(119, .8, 1.8); pad(121, [29, 41, 48], 3, .04); pad(123.8, [28, 40, 47, 52], 3.2, .04); box(122, 69, .14, 2); box(123.2, 65, .13, 2); box(125.1, 64, .16, 2.4);
    /* 127-134 gölge */
    pad(127, [26, 38, 44], 3.8, .045); pad(130.4, [25, 37, 43, 50], 3, .055); nabiz(128, 133, .5, .4, .9); riser(130, 1.55); drop(131.6, .8, 1.5);
    /* 134-148 kaptan: tek sıcak yer */
    kutu(134, 4, .17, -12, .6, .026); pad(143.6, [41, 48, 57, 60], 3, .03); box(144.6, 69, .18, 2.2); box(145.6, 65, .16, 2.2); box(146.6, 60, .15, 2);
    /* 148-162 madde 9, kaçanlar */
    yuru(148, [33, 40, 36, 40, 33, 40, 36], .22); yuru(153.5, [33, 40, 36], .22); [[156.6, 81], [157.7, 84], [158.8, 88], [159.9, 93]].forEach(([t, n]) => { box(t, n, .1, .8); box(t + .15, n - 12, .08, .8); }); yuru(157, [45, 52, 48, 52, 44, 52, 48, 52], .12); pad(156, [45, 52, 57], 5.6, .016);
    /* 162-171 yarın */
    pad(163.5, [38, 45, 53, 57], 3, .024); pad(166.2, [40, 47, 56, 59], 2, .03); nabiz(165, 168, .5, .4, .8); box(168.4, 69, .15, 2); box(169.2, 65, .14, 2); box(170, 62, .14, 2);
    /* 171-195 cinayet */
    yuru(171, [38, 41, 43, 44, 45, 43, 41, 40, 38, 37], .26); pad(171, [50, 53, 57, 60], 3, .02); pad(174, [46, 50, 53, 57], 3, .024); pad(177, [25, 37, 44, 49], 3.2, .034); nabiz(176, 180, 1, .5); pad(180, [26, 38, 45], 3.8, .04); pad(183.6, [25, 37, 44, 50], 3.6, .044); nabiz(180, 187, .5, .55, .95); riser(184, 2.9); pad(187, [25, 37, 43], 2.8, .04); nabiz(187, 189.9, .5, .95); nabiz(193.4, 196, 1.3, .3, .4);
    /* 195-209 */
    kutu(196, 3, .17, 0, .58, .028); pad(203, [31, 43, 50], 3, .03); yuru(205.2, [38, 41, 43, 44], .22); drop(207, .4, 1);
    /* 209-224 kapı */
    pad(210, [25, 37, 43], 3.2, .034); nabiz(210.3, 213, .45, .7); pad(213, [26, 38, 44], 3, .036); nabiz(213.5, 217.9, .5, .6, 1); riser(216.4, 1.5); drop(218, .6, 1.6); for (let b = 0; b < 6; b++) { const t = 218 + b; kick(t, .8); kick(t + .5, .8); clap(t + .5, .35); for (const d of [0, .25, .625]) sub(t + d, [26, 26, 29, 31, 26, 25][b], .2, .6); for (let s = 0; s < 8; s++) hat(t + s * .125, s % 2 ? .06 : .12, .04); }
    /* 224-237 makine */
    pad(224, [24, 36, 42], 1.2, .05); drop(225, 1, 1.8); const R = [26, 26, 29, 31, 26, 25, 24, 26, 26, 29, 31, 32], A = [0, 3, 7, 6, 12, 6, 7, 3];
    for (let b = 0; b < 12; b++) { const t = 225 + b; if (b === 11) break; kick(t, 1); kick(t + .5, 1); if (b % 2) kick(t + .375, .7); clap(t + .5, .45); for (const d of [0, .25, .625]) sub(t + d, R[b], .2, .7); for (let s = 0; s < 8; s++) { hat(t + s * .125, s % 2 ? .07 : .14, .04); bell(t + s * .125, R[b] + 36 + A[s], (s % 4 ? .09 : .17) * Math.min(1, .5 + b * .1)); } }
    nabiz(236, 237.2, .3, .8); drop(237.25, .8, 2.6);
  };
  PERDE.push({ dur: 240, film, caps, cards, pulse: [225, 236], title: [237.9, '1. PERDENİN SONU', 'Son Kopya'], fx, loops, score });
}
