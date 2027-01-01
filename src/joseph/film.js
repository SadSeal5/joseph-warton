'use strict';
/* Joseph Warton filmi. Tempo 120: bir vuruş .5 sn, her kesme ve ölüm bir vuruşa oturur.
   Her şey zamanın (t, saniye) saf fonksiyonudur; ileri geri sarmak ve sahne değiştirmek kolaydır.
   FILM: sahne listesi (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. CARDS / ENDS: klon kartları ve ölüm damgaları. */
const DUR = 88, BEAT = .5, PULSE = [28, 68], TITLE = [84.4, 'JOSEPH WARTON', 'Bir Space Station 13 hikayesi'];   // PULSE: davulun vurduğu aralık

/* ---- alt yazılar: [başlangıç, bitiş, yazı, (büyük)] ---- */
const CAPS = [
  [1, 2.9, 'Joseph Warton.'], [3, 5.9, 'Ölümden ödü kopan bir bilim adamı.'], [6.2, 7.6, 'Her şeyden korkardı.'], [8.5, 9.9, 'Her şeyden.'],
  [10.2, 13.8, 'Ölmemek için bir klonlama makinesi çaldı.'], [14.2, 16.4, 'Kendini kopyaladı.'], [17, 19.9, 'Kopyaları da onun kadar korkaktı.'],
  [20.3, 23.8, 'O da kara borsadan bir çip aldı.'], [24.2, 25.8, 'Korkuyu silen bir çip.'], [26, 27.5, 'Makine bozuldu.'],
  [28, 29.9, 'ARTIK KORKMUYORLAR', 1], [30, 31.9, 'Ama hepsinin boynu kanıyordu.'],
  [71.2, 73.4, 'Hiçbiri korkmadı.'], [73.8, 76.2, 'Hiçbiri geri dönmedi.'], [77, 79.6, 'Joseph Warton hâlâ hayatta.'], [81, 83.2, 'Ve hâlâ korkuyor.'],
];
const CARDS = [[32, 'KLON 1', 'BOTANİKÇİ'], [40, 'KLON 2', 'BİLİM ADAMI'], [49, 'KLON 3', 'GÜVENLİK'], [58, 'KLON 4', 'KAPTAN']];

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 6], cam: [[0, 4.6, .4, 3.2, 13, 42, 9], [3, 3.4, .5, 3.7, 7.6, 36, 4], [6, 3.1, .55, 4, 4.6, 31, 0]], draw(K, t) {     // odasında, köşede
    const fl = inR(t, 4.4, 4.75) ? (hash(Math.floor(t * 20), 1) > .5 ? 1 : .15) : 1, j = hit(t, 4.45, 9);
    room(K, t, { lamp: .5, lampK: fl, desk: .75 }); K.actor('joe', 3.1 - ss(4.45, 4.7, t) * .3, 4.1, t < 1.6 ? 'w' : t < 2.6 ? 'e' : 's', { sc: 0, shake: .05 + j * .08, y: j * .14, sy: .96 });
    K.tell('!', 2.8, 4.1, 4.45, 5.1, t, '#ff5a4e'); return { amb: [.2, .21, .3], set: 'room' }; } },
  { t: [6, 10], cam: [[0, 5.4, .5, 2.6, 7.6, 36, -4], [1.4, 7, .5, 2.7, 6, 33, 0], [4, 7.6, .4, 2.7, 5, 30, 0]], draw(K, t) {        // koridorda fare
    corridor(K); const P = [[0, 3.6, 2.9, 'e'], [1.5, 6.7, 2.9, 'e'], [2.15, 6.7, 2.9, 'e'], [3.2, -1, 2.9, 'w']], p = at(P, t), M = at([[0, 11.5, 3.1, 'w'], [1.5, 8.5, 3.1, 'w'], [4, 8.5, 3.1, 'w']], t), j = Math.sin(ss(1.62, 2.1, t) * Math.PI);
    if (p.x > .9) K.actor('joe', p.x, p.z, p.dir, { sc: 0, shake: .04, y: j * .45, rot: t > 2.15 ? .22 : 0, foot: 1 });
    K.shadow(M.x, M.z, .16); K.bb('mouse_w', M.x, M.z, {}); K.tell('!', 6.7, 2.9, 1.6, 2.2, t, '#ff5a4e', 1.75); K.tell('Cik?', 8.5, 3.1, 2.7, 3.7, t, '#c9d2dc', .6);
    if (t > 2.15) for (let i = 0; i < 5; i++) { const d = t - 2.15 - i * .12; if (d > 0 && d < .4) K.bit(6.7 - i * .7, .08 + d * .4, 2.95, .06 + d * .12, [.7, .7, .72], .5 - d); }
    return { amb: [.4, .42, .48], set: 'corr' }; } },
  { t: [10, 14], cam: [[0, 9.4, .6, 2.6, 7, 34, 7], [4, 4.8, .6, 2.8, 7.2, 34, -3]], draw(K, t) {                                      // makineyi çalıyor
    const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); drawSet(K, SETS.lab, { lamps: [[4.4, .12], [11, .12]] });
    for (const x of [3.5, 10.4]) { K.bb('fireOn', x, 1.02, { y: .55 }); K.light(x, .9, 1.8, 7.5, [1, .1, .06], .35 + 1.1 * p); }
    K.prop('pod0', 12, 1.7, { s: 1.35 }); K.prop('pod0', 1.7, 1.7, { s: 1.35 }); K.prop('comm', 5.4, 1.5); K.prop('command', 9.2, 1.5); K.light(5.4, .8, 2, 2.6, [.35, .6, 1], .6); K.light(9.2, .8, 2, 2.6, [.35, .6, 1], .6);
    const step = Math.floor(t * 4) + ss(0, .7, (t * 4) % 1), x = 9.6 - step * .42; for (let i = 0; i < 20; i++) { const X = 10.6 - i * .42; if (X > x + 1.5) K.flat('white', X - .16, 3.42, X + .16, 3.45, .01, { tint: [.25, .25, .28] }); }
    K.actor('joe', x - .75, 3.35, 'e', { sc: 0, rot: .2, foot: 1, shake: .03 }); K.prop('podA' + Math.floor(K.rt * 5) % 4, x + .5, 3.3, { s: 1.35, rot: Math.sin(t * TAU * 2) * .03, foot: 1 }); K.light(x + .5, .8, 3.9, 3.4, [.65, 1, .25], .9);
    K.tell('Özür dilerim, özür dilerim...', x - .75, 3.35, .8, 3.4, t, COL.joe); return { amb: [.17, .15, .22], set: 'lab', shake: hit((t * 4) % 1 / 4, 0, 9) * .12 }; } },
  { t: [14, 20], cam: [[0, 5.6, .7, 2.8, 5.6, 33, 0], [2.3, 5.2, .6, 3, 7, 36, 0], [3, 5.4, .5, 3, 8.4, 38, 4], [6, 3.4, .55, 3.7, 6, 34, 2]], draw(K, t) {   // korkak kopyalar
    const door = ss(3, 3.25, t) - ss(5.2, 5.5, t), pop = [.5, 1, 1.5, 2].reduce((a, v) => a + hit(t, v, 8), 0), fear = ss(3.2, 3.8, t);
    room(K, t, { pod: 'A', pop, door, doorCol: DOORLIT, lamp: .6 }); K.light(8.5, .9, 1.7, 7, [1, .97, .9], door * 1.6);
    const spots = [[4.2, 2.9, 1.9, 4], [6.9, 2.9, 2.5, 4.7], [4.9, 3.7, 3.1, 3.9], [6.4, 3.9, 3.7, 4.6]];
    spots.forEach(([a, b, c, d], i) => { const t0 = .5 + i * .5; if (t < t0) return; const o = ss(t0, t0 + .3, t), x = lerp(lerp(5.55, a, o), c, fear), z = lerp(lerp(2.1, b, o), d, fear), mv = inR(t, 3.2, 3.8);
      K.actor('joe', x, z, mv ? 'w' : t > 3.8 ? 'e' : 's', { sc: 0, shake: .05, seed: i + 3, y: Math.sin(o * Math.PI) * .3 }); });
    const m = inR(t, 3.25, 3.9); K.actor('joe', lerp(7.6, 1.35, ss(3.25, 3.9, t)), lerp(4.2, 4.55, fear), m ? 'w' : t > 3.9 ? 'e' : t < 3 ? 'w' : 'n', { sc: 0, shake: .05});
    K.tell('Sen git.', 3.7, 4.6, 4, 5, t, COL.joe); K.tell('Hayır sen git.', 1.9, 4, 4.5, 5.9, t, COL.joe, 1.6); return { amb: [.24, .25, .33], set: 'room', punch: pop }; } },
  { t: [20, 24], cam: [[0, 5.6, .6, 3, 7.4, 35, -7], [2, 5.4, .65, 3, 5.2, 31, 0], [4, 5.4, .7, 3, 4.4, 30, 3]], draw(K, t) {            // kara borsa
    const fl = hash(Math.floor(K.rt * 9), 4) > .16 ? 1 : .25; drawSet(K, SETS.maint, { lamps: [[5.5, .85 * fl, [1, .74, .42]]] });
    K.prop('crate', 9.2, 1.7); K.prop('canister', 1.7, 1.7, { s: 1.1 }); K.prop('crate', 8.8, 3.9, { s: .9 }); K.bb('paper', 3.2, 3.9, {}); K.prop('toolbox', 7.6, 1.5);
    const p = at([[0, 1.6, 3.1, 'e'], [1.1, 4.7, 3.1, 'e'], [9, 4.7, 3.1, 'e']], t), g = ss(1.9, 2.4, t), c = ss(2.5, 3, t);
    K.actor('joe', p.x, p.z, p.dir, { sc: 0, shake: .05 }); K.actor('dealer', 6.3, 3.05, 'w', {});
    if (inR(t, 1.7, 2.45)) K.bb('cash', lerp(5, 6, g), 3.15, { y: .5 + Math.sin(g * Math.PI) * .12, e: .3 });
    if (t > 2.4) { K.bb('chip', lerp(6, 5.05, c), 3.16, { y: .5 + Math.sin(c * Math.PI) * .18, e: .7, s: 1.1 }); K.glow(lerp(6, 5.05, c), .62, 3.14, .4, [1, .35, .3], .5); K.light(lerp(6, 5.05, c), .6, 3.5, 1.8, [1, .3, .3], .6); }
    K.tell('İade yok.', 6.3, 3.05, 2.6, 3.9, t, COL.dealer); return { amb: [.13, .12, .17], set: 'maint' }; } },
  { t: [24, 28], cam: [[0, 5.6, .7, 2.2, 5, 30, -4], [2, 5.55, .75, 2, 3.6, 27, 0], [4, 5.55, .8, 1.9, 2.9, 25, 0]], draw(K, t) {       // çip takılıyor
    const bad = t > 1.5, sh = ss(1.5, 3.4, t); room(K, t, { pod: bad ? 'B' : 'A', lamp: bad ? .25 : .6, lampK: bad && hash(Math.floor(K.rt * 11), 2) > .5 ? .3 : 1, pop: hit(t, 1.5, 5), podI: 1 + sh, desk: bad ? .2 : .7 });
    if (t < 1.5) { const k = ss(.2, 1.4, t); K.bb('chip', lerp(6.7, 5.75, k), lerp(2.7, 2, k), { y: lerp(.75, .28, k), s: 1.1, e: .8 }); K.glow(lerp(6.7, 5.75, k), lerp(.85, .38, k), lerp(2.7, 2, k) + .01, .4, [1, .4, .3], .4); K.actor('joe', 7.1, 2.8, 'w', { sc: 0, shake: .06 }); }
    else { K.actor('joe', 7.1 + ss(1.5, 1.8, t) * .5, 2.8, 'w', { sc: 0, shake: .09 }); K.burst(5.7, .5, 1.95, t - 1.5, 40, [1, .7, .3], 3, 4); for (let i = 0; i < 2; i++) { const st = Math.floor(K.rt * 10) + i * 17; if (hash(st, 5) < .3 + sh * .4) K.arc([5.2 + hash(st, 1) * .7, .3, 1.9], [5.1 + hash(st, 2) * .9, 1.5, 1.9], st, .012, [1, .7, .6]); } }
    for (let i = 0; i < 9; i++) { const d = t - 1.8 - i * .22; if (d > 0) { const x = 5.2 + hash(i, 8) * .7; d < .35 ? K.bit(x, Math.max(.02, .55 - 5 * d * d), 2.05, .025, [.8, .05, .06]) : K.flat('drip' + (1 + i % 5), x - .5, 1.65, x + .5, 2.65, .012, {}, 1); } }
    return { amb: mix3([.24, .25, .33], [.22, .1, .13], sh), set: 'room', shake: sh * .25, flash: hit(t, 1.5, 8) * .4, fade: 1 - ss(3.45, 3.5, t) }; } },

  { t: [28, 32], cam: [[0, 11.5, .6, 2.6, 7.4, 26, 0], [1.95, 11.5, .65, 3.2, 5.2, 24, 0], [2, 11.5, .82, 3.2, 2.9, 20, 0], [4, 11.5, .82, 3.2, 2.5, 20, 0]], draw(K, t) {   // kapıdan çıkış, kanayan boyunlar
    corridor(K, { door: 1, doorCol: [.66, .63, .57], lamp: .22 }); K.light(11.5, 1, 1.5, 9, DOORLIT, 1.5); K.light(11.5, 1.4, 5, 7, [1, .3, .25], .7); K.glow(11.5, .7, 1.05, 1.7, DOORLIT, .16);
    [['bot', -1.2, .25], ['sci', -.4, .1], ['cap', .4, 0], ['sec', 1.2, .18]].forEach(([n, dx, d], i) => { const k = ss(d, 1.6 + d, t), P = [[0, 11.5 + dx * .55, 1.3], [1.8, 11.5 + dx, 3.2 + (i % 3 ? .16 : 0), 's'], [9, 11.5 + dx, 3.2 + (i % 3 ? .16 : 0), 's']], p = at(P, t);
      K.actor(n, p.x, p.z, 's', { sc: ss(1.6, 4.4, t) * .5}); K.drips([[0, p.x, p.z]], 1.9 + i * .13, t, .42, i); });
    return { amb: [.2, .18, .24], set: 'corr', punch: hit(t, 0) + hit(t, 2) }; } },

  { t: [32, 40], freeze: [5.05, 1.45], end: ['ÖLDÜ', 'Bitkiyi sevmek istedi'], cam: [[0, 3.6, .6, 4.4, 8.6, 36, -8], [2, 6, .6, 4, 6.6, 34, 0], [3.5, 7, .7, 3.9, 5, 30, 3], [5, 7.4, .75, 3.9, 3.9, 28, 5], [5.1, 7.4, .75, 3.9, 3.6, 28, 5], [6.6, 7, .5, 4.2, 4.8, 33, 0]], draw(K, t) {   // botanikçi
    garden(K); const P = [[0, 2.2, 4.5, 'e'], [2, 7, 4, 'e'], [9, 7, 4, 'e']], p = at(P, t), b = t - 5, sc = lerp(.35, 1, ss(.3, 4.9, t)), lun = ss(4.82, 5, t) - ss(5.5, 6, t), chew = t > 5 ? Math.abs(Math.sin((t - 5) * 9)) * .12 * (1 - ss(6.2, 6.6, t)) : 0, sw = Math.sin(K.rt * 3) * .04;
    for (const [x, z, s, d, i] of [[11, 3, 1.2, 'w', 1], [10.4, 5.4, 1.1, 'w', 2], [12.4, 2.2, 1, 's', 3]]) K.prop('trap_' + d, x, z, { s, rot: Math.sin(K.rt * 2.4 + i) * .06, foot: 1 });
    K.prop('trap_w', lerp(8.75, 7.65, lun), 4 + .05, { s: 1.75 * (1 + ss(4.4, 5, t) * .12), rot: sw + lun * .28, foot: 1, sx: 1 + chew, sy: 1 - chew });
    K.drips(P, .4, Math.min(t, 5), .3, 2);
    if (t < 5) K.actor('bot', p.x, p.z, p.dir, { sc, rot: -.12 * ss(4, 4.6, t), foot: 1 });
    else { const g = ss(.3, .65, b), cut = Math.round(lerp(13, 31, g)); if (g < 1) K.bb('bot_e0', lerp(6.55, 6.95, g), 4.16, { cut, rot: -2.25 + Math.sin(t * 34) * .16, pivot: lerp(1.4, 1.15, g), e: .3 }); K.burst(7.2, .9, 4.2, b, 46, [.8, .04, .06], 3.4, 7, .04, 1); K.pool(7, 4.35, ss(.05, .6, b), 1); const k = ss(.7, 1.2, b); if (k) K.bb('scarf8', lerp(6.95, 6.2, k), lerp(4.2, 4.7, k), { y: .8 * (1 - k) + Math.sin(k * Math.PI) * .7, rot: (1 - k) * 6, s: 1 }); }
    K.tell('Ne tatlı şeysin sen.', 7, 4, 2.2, 3.4, t); K.tell('Isırmaz bu.', 7, 4, 3.6, 4.7, t); K.light(p.x + .6, 1.3, 5.4, 4.5, [1, .96, .85], .8); return { amb: [.4, .46, .42], set: 'garden', punch: hit(t, 5) * 1.6, flash: hit(t, 5, 9) * .5, shake: hit(t, 5, 4) }; } },

  { t: [40, 49], freeze: [7.05, 1.45], end: ['ÖLDÜ', 'Bot giymedi'], cam: [[0, 3.4, .7, 5, 9.4, 37, -9], [1.6, 4.9, .7, 4.8, 6, 32, -3], [2.9, 5.3, .7, 4.8, 4.6, 29, 0], [4.9, 5.4, .75, 4.9, 4, 28, 2], [6.2, 5.8, .75, 4.9, 4.8, 30, 0], [7, 6.2, .8, 4.8, 4, 28, -2], [7.6, 6, .6, 5, 6, 34, 0]], draw(K, t) {   // bilim adamı
    const fix = ss(2.9, 5, t), stress = 1 - fix * .85, b = t - 7, P = [[0, 1.3, 5.9, 'e'], [1.6, 5, 4.95, 'e'], [9, 5, 4.95, 'e']], p = at(P, t), sl = clamp((t - 6) / 1), x = p.x + sl * sl * 1.35, sc = lerp(.35, 1, ss(.3, 6.8, t));
    core(K, t, stress); K.drips(P, .4, Math.min(t, 6.6), .3, 5);
    for (let i = 0; i < 46; i++) { const k = (K.rt * (.8 + hash(i, 21)) + hash(i, 22)) % 1, a = hash(i, 23) * TAU, r = (1 - k * k) * 4.4 + .5, d = [Math.cos(a), Math.sin(a) * .7]; K.spark(6.5 + d[0] * r, .15 + hash(i, 24) * 1.3 * (1 - k * .3), clamp(4.5 + d[1] * r, 1.1, 7.8), .02, [1, .8, .6], .6 * Math.sin(k * Math.PI)); }
    if (inR(t, 2.9, 5)) { const f = K.calm ? .7 : .6 + .4 * noise1(t * 14, 3); K.light(5.6, .7, 5.3, 4, [.62, .82, 1], 1.3 * f); K.glow(5.55, .6, 5, .3, [.75, .9, 1], f); for (let i = 0; i < 22; i++) { const l = .35 + hash(i, 31) * .4, u = t / l + hash(i, 32), k = u % 1, c = Math.floor(u), a = hash(c, i) * TAU, d = k * l, s = .5 + hash(i, c) * 1.6; K.spark(5.55 + Math.cos(a) * s * d, Math.max(.02, .6 + Math.sin(a) * s * d - 3.2 * d * d), 5.02 + d, .02, [1, .8 - k * .4, .4], 1 - k * .7); } }
    const dir = t < 1.6 ? 'e' : t < 2.8 ? 's' : t < 5.1 ? 'e' : 's';
    if (t < 7) K.actor('sci', x, 4.95, dir, { sc, rot: sl * .5 + (inR(t, 2.9, 5) ? -.08 - .05 * Math.sin(t * 25) : 0), foot: 1, hold: t < 5.6 ? ['wrench_r'] : null, y: 0 });
    else { const k = ss(0, 1.2, b), i = Math.min(6, Math.floor(b * 7)); K.bb('ash' + i, 6.35, 4.95, { e: .3 }); for (let j = 0; j < 40; j++) { const u = b * (.5 + hash(j, 71)), y = .2 + hash(j, 72) + u * 1.2; if (u < 1) K.spark(6.35 + (hash(j, 73) - .5) * (.6 + u), y, 5, .025, [1, .6, .25], 1 - u); } if (b > .14) K.bb('scarf8', 6.35 - k * .75 + Math.sin(b * 6) * .12 * (1 - k), 4.98 + k * .8, { y: Math.max(0, .75 * (1 - ss(.1, 1, b))), rot: Math.sin(b * 6) * .3 * (1 - k), s: 1 }); K.glow(6.35, .7, 5.02, 1 + b * 2, [1, .8, .5], hit(b, 0, 4) * .4); }
    if (t > .3) K.hud.push(['KRİSTAL %' + Math.round(lerp(3, 86, fix)), fix > .5 ? '#7de08a' : '#ff5a4e']);
    K.tell('Manyetik bot mu? Bana mı?', 5, 4.95, 1.7, 2.85, t); K.tell('Ben hesapladım.', 5, 4.95, 3.3, 4.8, t); K.tell('Demiştim.', x, 4.95, 5.15, 6.1, t); K.tell('Hm.', x, 4.95, 6.3, 6.95, t);
    if (inR(t, 5.3, 5.7)) K.glow(5.08, .97, 5, .13, [1, 1, 1], 1 - Math.abs(t - 5.5) * 5);
    return { amb: mix3([.32, .3, .34], [.26, .14, .16], stress), set: 'core', shake: stress * .3 + hit(t, 7, 4), flash: hit(t, 7, 7) * .7, punch: hit(t, 7) * 1.5 }; } },

  { t: [49, 58], freeze: [6.05, 1.45], end: ['ÖLDÜ', 'Zırha kafa attı. Dört kez.'], cam: [[0, 8.6, .6, 2.8, 8.4, 32, 6], [1.5, 11.4, .7, 2.8, 5.6, 29, 0], [2.2, 12.6, .75, 2.8, 4.2, 27, -2], [4.6, 12.5, .75, 2.8, 4, 27, 2], [5.2, 11.6, .7, 2.8, 6, 30, 3], [6, 12.8, .8, 2.8, 3.6, 26, -3], [6.2, 12.8, .8, 2.8, 3.5, 26, -3], [7.6, 12.6, .5, 2.9, 6, 33, 0]], draw(K, t) {   // güvenlik
    const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); corridor(K, { lamp: .55, lampCol: [1, .82, .76] }); for (const x of [9.6, 14.6]) K.light(x, .9, 1.8, 6, [1, .1, .06], .3 + .6 * p);
    const H = [2, 3, 4, 6], P = [[0, 5, 2.9, 'e'], [1.5, 12.1, 2.9, 'e'], [4.4, 12.1, 2.9, 'e'], [5, 9.4, 2.9, 'e'], [5.35, 9.4, 2.9, 'e'], [5.95, 12.2, 2.9, 'e'], [9, 12.2, 2.9, 'e']], q = at(P, t), b = t - 6, sc = lerp(.35, 1, ss(.3, 5.8, t));
    const lean = H.reduce((a, h) => a + (ss(h - .32, h - .16, t) - ss(h - .16, h - .1, t)) * .3 - (ss(h - .1, h, t) - ss(h + .06, h + .3, t)) * .5, 0), n = H.filter((h) => t >= h).length, last = H[n - 1] ?? -9, k = hit(t, last, 10), go = ss(7, 7.6, t);
    K.drips(P, .3, Math.min(t, 6), .28, 9); if (b > .3) K.pool(11.3, 3.1, ss(.3, .9, b), 3);
    const ox = 13.05 + k * .05 + ss(6.9, 8, t) * 1.6; K.actor('op', ox, 2.85, t > 6.9 ? 'e' : 'w', { rot: -k * .05, foot: 1, e: .3 }); K.light(ox - .3, .9, 3.6, 2.4, [1, .5, .45], .5);
    if (b < .06) K.actor('sec', q.x + lean * -.35, q.z, q.move && t > 4.4 && t < 5 ? 'e' : q.dir, { sc, rot: lean, foot: 1 });
    else { const f = clamp((b - .06) / .45), g = f * f; K.actor('sec', lerp(12.2, 11.2, f), 2.95, 's', { sc: 1, rot: 1.57 * g, pivot: lerp(.6, .3, g), noShadow: g > .9, y: Math.sin(f * Math.PI) * .12 }); }
    H.forEach((h, i) => { K.burst(12.62, 1.02, 3, t - h, 14 + i * 5, [1, .85, .5], 3, 20 + i, .025); K.burst(12.55, 1, 3.02, t - h, 6 + i * 8, [.8, .04, .06], 2.4, 40 + i, .035, 1); });
    K.tell('Bir daha.', 12.1, 2.9, 2.35, 2.95, t); K.tell('...', ox, 2.85, 3.3, 3.95, t, COL.op, 1.5); K.tell('Kaskın sertmiş. Güzel.', 11.3, 2.9, 4.2, 5.35, t); K.tell('...', ox, 2.85, 6.7, 7.6, t, COL.op, 1.5);
    return { amb: [.34, .28, .33], set: 'corr', shake: k * (n === 4 ? 1 : .5), punch: k * (n === 4 ? 1.8 : 1), flash: n === 4 ? hit(t, 6, 8) * .6 : k * .12 }; } },

  { t: [58, 68], freeze: [7.55, 1.45], end: ['ÖLDÜ', 'Geri adım atmadı'], cam: [[0, 8.8, .8, 3, 9.6, 34, 10], [1.7, 6.1, .75, 3.2, 9.9, 33, 0], [3.4, 6.2, .72, 3.4, 9.2, 32, 0], [5.8, 5.6, .7, 3.7, 5.2, 29, 0], [7.2, 5.1, .75, 3.8, 4, 26, 2], [7.6, 5.1, .75, 3.8, 3.8, 26, 2], [8.6, 5.7, .5, 3.9, 5.6, 32, 0]], draw(K, t) {   // kaptan
    K.door = ss(.7, .95, t) - ss(2, 2.3, t); bridge(K, t, 1); K.light(2.6, 1, 2.3, 3.2, [.8, .88, 1], .9); const P = [[0, 9.4, 3.9, 'w'], [3.9, 9.4, 3.9, 'w'], [6.2, 5.9, 3.9, 'w'], [12, 5.9, 3.9, 'w']], p = at(P, t), O = [[.9, 2.5, 1.2, 's'], [1.9, 3, 3.1, 'e'], [2.3, 4, 3.85, 'e'], [7.95, 4, 3.85, 'e'], [8.5, 5, 4.2, 'e'], [12, 5, 4.2, 'e']], o = at(O, t), b = t - 7.5;
    const F = [4, 4.25, 4.5, 4.75, 5, 5.25, 5.5, 5.75, 6, 7.5], n = F.filter((f) => t >= f).length, last = F[n - 1] ?? -9, k = hit(t, last, 12), sc = lerp(.35, 1, ss(.3, 6.3, t)), gx = o.x + .55, gy = .52;
    K.drips(P, .4, Math.min(t, 7.5), .22, 12);
    if (t > .8) K.actor('op', o.x - k * .05, o.z, o.dir, { e: .3, hold: ['l6_l', 'l6_r'], rot: k * .05, foot: 1 }); K.light(o.x + .3, .9, o.z + .8, 2.4, [1, .5, .45], .5);
    if (n && t - last < .09) { K.bb('muzzle', gx + .12, o.z + .06, { y: gy - .1, s: 1.1, e: 1 }, 2); K.light(gx + .3, gy, o.z + .4, 6, [1, .8, .45], 2); }
    F.forEach((f, i) => { const d = t - f, T = at(P, f).x - .2; if (d >= 0 && d < .07) { const x = lerp(gx + .2, T, clamp(d / .05)); K.spark(x, gy + .1, 3.95, .22, [1, .85, .4], 1, 1, .02); } K.burst(T + .1, .66, 3.98, d - .04, 9, [.8, .04, .06], 2.2, 60 + i, .035, 1);
      const c = d; if (c >= 0) { const u = Math.min(c, .5); K.bb('white', gx - .1 - u * (.8 + hash(i, 3)), o.z + .15 + u * hash(i, 4), { y: Math.max(.01, .5 + u * 1.6 - 5 * u * u), s: .28, tint: [.95, .7, .25], rot: u * 14 }); } });
    if (b < .06) K.actor('cap', p.x + k * (n < 10 ? .07 : .15), p.z, p.dir, { sc, rot: -k * .16, foot: 1 });
    else { const f = clamp((b - .06) / .5), g = f * f; K.pool(6.6, 4.05, ss(.4, 1, b) * 1.1, 5); K.actor('cap', lerp(5.9, 6.7, f), 3.95, 's', { sc: 1, rot: -1.57 * g, pivot: lerp(.6, .3, g), noShadow: g > .9 }); }
    const dk = ss(0, .4, b); if (t < 7.5) { if (t > 1.9) K.bb('disk', p.x - .3, p.z + .02, { y: .4, s: .7, e: .4 }); } else if (t < 8.45) K.bb('disk', lerp(5.6, 5.45, dk), 4.25, { y: Math.max(0, .4 + Math.sin(dk * Math.PI) * .4 - dk * .4), s: .7, e: .4, rot: (1 - dk) * 5 }); else K.bb('disk', 5.35, 4.23, { y: .45, s: .7, e: .4 });
    K.tell('Diski ver.', o.x, o.z, 2.2, 3.2, t, COL.op, 1.5); K.tell('Gel de al.', p.x, p.z, 3, 3.9, t); K.tell('Bu kadar mı?', p.x, p.z, 6.4, 7.45, t);
    K.light(p.x, 1.2, p.z + 1.2, 3.6, [1, .93, .85], .75); return { amb: [.36, .32, .4], set: 'bridge', shake: k * (n === 10 ? 1 : .35), punch: k * (n === 10 ? 1.8 : .35), flash: n === 10 ? hit(t, 7.5, 8) * .6 : 0 }; } },

  // geriye kalan dört atkı, vuruş başına bir tane
  { t: [68, 68.5], red: .85, cam: [[0, 6.2, .5, 4.7, 3.5, 32, 4], [.5, 6.2, .5, 4.7, 3.1, 32, 4]], draw(K) { garden(K); K.pool(6.4, 4.6, .8, 1); K.bb('scarf8', 6.2, 4.7); K.prop('trap_w', 8.7, 4, { s: 1.8 }); return { amb: [.4, .4, .4], set: 'garden', punch: 0 }; } },
  { t: [68.5, 69], red: .85, cam: [[0, 5.6, .5, 5.8, 3.5, 32, -4], [.5, 5.6, .5, 5.8, 3.1, 32, -4]], draw(K, t) { core(K, t, .1); K.bb('scarf8', 5.6, 5.78); K.bb('ash6', 6.35, 5.2); return { amb: [.4, .4, .4], set: 'core' }; } },
  { t: [69, 69.5], red: .85, cam: [[0, 11.6, .5, 3.3, 3.5, 32, 4], [.5, 11.6, .5, 3.3, 3.1, 32, 4]], draw(K) { corridor(K); K.pool(11.4, 3.1, .9, 3); K.bb('scarf8', 11.6, 3.3); return { amb: [.4, .4, .4], set: 'corr' }; } },
  { t: [69.5, 70], red: .85, cam: [[0, 6.4, .5, 4.2, 3.5, 32, -4], [.5, 6.4, .5, 4.2, 3.1, 32, -4]], draw(K, t) { bridge(K, t, .3); K.pool(6.6, 4, 1, 5); K.bb('scarf8', 6.4, 4.2); return { amb: [.4, .4, .4], set: 'bridge' }; } },

  { t: [70, 88], cam: [[0, 3, .85, 2, 2.6, 22, 0], [3.4, 3, .85, 2, 3, 23, 0], [6.4, 3, .72, 2.1, 5.2, 27, 0], [11, 3.3, .65, 2.3, 6.2, 30, 2], [18, 4.6, .5, 3, 10.5, 38, 7]], draw(K, t) {   // gerçek Joseph ve dört atkı
    const kn = hit(t, 10, 6) + hit(t, 10.35, 6), fl = inR(t, 10, 10.6) ? (hash(Math.floor(t * 18), 1) > .5 ? 1 : .2) : 1, j = hit(t, 10.05, 8);
    room(K, t, { pod: 'B', scarves: 1, lamp: .42, lampK: fl, desk: .55, podI: .55 }); K.light(3, 1.3, 2.7, 3.6, [1, .86, .78], .85);
    [1.45, 2.3, 3.7, 4.55].forEach((x, i) => { K.bb('hang' + i, x, 1.03 + .01, { y: .22, s: 1.05, rot: Math.sin(K.rt * 1.1 + i) * .012 });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x - .07, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i), x - .55, .65, x + .45, 1.65, .012, {}, 1); K.flat('drip' + (2 + i % 3), x - .5, .72, x + .5, 1.72, .012, {}, 1); });
    K.actor('joe', 3 - ss(10.05, 10.3, t) * .12, 2.15, inR(t, 4.6, 5.4) ? 'w' : inR(t, 5.6, 6.6) ? 'e' : t > 10.1 && t < 12.4 ? 'e' : 's', { sc: 0, shake: .035 + j * .07, y: j * .16 });
    K.tell('!', 2.9, 2.15, 10.05, 10.9, t, '#ff5a4e'); return { amb: [.2, .18, .26], set: 'room', fade: 1 - ss(14.6, 17.4, t) }; } },
];
