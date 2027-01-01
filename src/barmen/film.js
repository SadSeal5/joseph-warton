'use strict';
/* Spin-off 2: Barmen. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. LEVELS: atkının kızardığı film saniyeleri (kalan ömür).
   Son sahne, 12. bölümün (Dedektif) ilk sahnesine bağlanır: aynı pano, aynı söz. */
const DUR = 63, BEAT = .5, PULSE = [0, 0], TITLE = [60.6, 'BARMEN', "Joseph Warton'ın kaçan klonları"];
const CAPS = [[.4, 2.2, 'Kaçan klon, barmen oldu.']];
const CARDS = [[12, 'KLON ?', 'BARMEN']];
const LEVELS = [5.5, 10, 17.5, 23, 28.5, 32.6, 44.5, 50.8];

SETS.bar = mkSet(['########NNNNN#D##', ...Array(5).fill('#wwwwwwwwwwwwwww#'), 'LLLLLLLLLLLLLLLLL']);
SETS.buro = mkSet(['###########', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', 'LLLLLLLLLLL']);
const SAY = { bar: '#dfe6f2', det: '#ffe2b0', pal: '#ffb3d1' }, RED = [1, .14, .1], WARM = [1, .74, .42], STAR = [.5, .68, 1], NEON = [.75, .4, 1];
const TZ = { x0: 5.1, x1: 5.95, z0: 1.95, z1: 4.35, h: .52 };                 // tezgah
const BX = 4.62, DX = 6.72, Z = 3.1;                                           // barmenin ve müşterinin yeri

/* ---- oyuncular ---- */
const life = (T) => LEVELS.filter((a) => T >= a).length / 8;                  // atkının kızıl payı
function klon(K, x, z, dir, o = {}) {
  const T = K.rt; K.actor('bar', x, z, dir, { sc: life(T), foot: 1, ...o });
  for (const a of LEVELS) if (!o.dry) K.burst(x, (o.y || 0) + (o.neck ?? .72), z + .05, T - a, 9, [.8, .05, .06], 1.1, Math.round(a), .026, 1);
}
function smoke(K, x, y, z) { for (let i = 0; i < 7; i++) { const u = (K.rt * .45 + i / 7) % 1; K.bit(x + Math.sin(K.rt * 1.3 + i * 2) * .05 * u, y + u * .75, z + .01, .012 + u * .035, [.62, .62, .66], .34 * (1 - u)); } }
function det(K, x, z, dir, o = {}) { K.actor('det', x, z, dir, { sc: .3, foot: 1, ...o }); if (dir !== 'n') smoke(K, x + (dir === 'e' ? .33 : dir === 'w' ? -.33 : -.2), .86 * (o.sy || 1) + (o.y || 0), z); }
const BEZ = { s: .72, tint: [.62, .64, .7], e: .05 };
const SIT = { y: .2, sy: .9, noShadow: 1 };                                    // bar taburesinde
const cifte = (K, u, sh = 0) => K.bb('cifte', lerp(4.93, 5.12, u) + sh, Z + .06, { y: lerp(.1, .5, u), s: .82, rot: lerp(1.42, 0, u), e: .3 });   // u 0: tezgahın altında dayalı, 1: doğrulmuş

/* ---- mekanlar ---- */
function tezgah(K) {                                                           // oyunun ahşap masası, uç uca eklenip bar tezgahı olur
  const { x0, x1, z0, z1, h } = TZ, d = (z1 - z0) / 3; K.flat('blob', x0 - .25, z0 - .1, x1 + .25, z1 + .22, .013, { a: .9 }, 1);
  for (const [n, i, c] of [['tz3', 0, [2, 0, 30, 32]], ['tz3', 1, [2, 0, 30, 32]], ['tz1', 2, [2, 0, 30, 20]]]) K.flat(n, x0, z0 + i * d, x1, z0 + (i + 1) * d, h, { crop: c, tint: [1.1, 1.06, 1.02] });
  K.face('tzOn', x0, x1, 0, h, z1, {}); K.face('tzKenar', x0, x1, h - .13, h, z1 + .004, {});
  for (const [x, n] of [[x0, -1], [x1, 1]]) for (let i = 0; i < 3; i++) { const a = z0 + i * d, b = a + d; K.q(0, 'tzOn', [[x, h, a], [x, h, b], [x, 0, b], [x, 0, a]], { n: [n, 0, 0] }); K.q(0, 'tzKenar', [[x + n * .004, h, a], [x + n * .004, h, b], [x + n * .004, h - .13, b], [x + n * .004, h - .13, a]], { n: [n, 0, 0] }); }
}
const cam3 = { tint: [.8, .78, .76], e: .1 }, kap = (K, n, x, z, o = {}) => K.bb(n, x, z, { s: .62, ...cam3, ...o }, 1);   // bardaklar oyunda da yarı saydam
const on = (K, n, x, z, o = {}) => (/^b[A-Z]/.test(n) ? kap(K, n, x, z, { y: TZ.h + (o.up || 0), ...o }) : K.bb(n, x, z, { y: TZ.h + (o.up || 0), s: .62, e: .1, ...o }));   // tezgahın üstündeki eşya
function bar(K, o = {}) {
  const T = K.rt, lv = o.lv ?? .5, mz = o.muzik ? 1 : 0, tb = o.tabela ?? 1, dr = o.door || 0; K.door = dr;
  drawSet(K, SETS.bar, { door: dr, doorCol: DOORLIT, lamps: [[2.6, lv * .8, WARM], [12.2, lv * .55, WARM]] });
  K.bb(tb ? 'tabela' : 'tabela0', 5.6, 1.03, { y: .36, s: .98, e: tb ? .5 : .05 }); K.light(5.6, .9, 1.7, 3.4, NEON, .75 * tb); K.glow(5.6, .8, 1.06, 1.3, NEON, .1 * tb);
  K.prop('icki', 1.7, 1.35, { s: 1.1 }); K.light(1.7, .7, 1.9, 2.4, [.5, .9, 1], .4); K.prop('table', 2.7, 1.5, { s: .98 }); for (const [n, x, z] of [['votka', 2.42, 1.52], ['rom', 2.7, 1.53], ['viski', 2.98, 1.52]]) K.bb(n, x, z, { y: .6, s: .72, e: .24 });
  K.prop(mz ? 'muzikA' + (K.calm ? 0 : Math.floor(T * 7) % 7) : 'muzik', 3.72, 1.4, { s: 1.12 }); if (mz) { K.light(3.72, .8, 2, 3, [1, .72, .4], .8); K.glow(3.72, .75, 1.45, .8, [1, .7, .35], .14); }
  for (const x of [9.2, 11.8]) K.light(x, 1.1, 1.9, 4, STAR, .55); K.prop('plant5', 15.5, 1.5); K.prop('plant1', 15.4, 4.9); K.prop('table', 12.5, 1.55, {}); on(K, 'bBos', 12.55, 1.6, { y: .62 });
  tezgah(K); for (const [x, z] of [[DX, Z], [DX + .5, 4.15]]) K.prop('tabure', x, z - .04, { s: 1 }); if (!o.bezYok) on(K, 'bez', 5.3, 4.05, BEZ);
  K.light(5.55, 1.25, 3.5, 3.6, WARM, (o.amp ?? .85) * (K.calm ? 1 : .96 + .04 * noise1(T * 5, 3))); if (dr) K.light(14.5, 1, 1.9, 3.6, DOORLIT, dr);
}
/* on bir fotoğraf tezgahta iki sıra; b: konuldukları an */
const FO = (i) => [5.4 + (i % 2) * .3, 2.5 + Math.floor(i / 2) * .27];
function fotolar(K, n, t = 99) { for (let i = 0; i < n; i++) { const a = .4 + i * .17, k = ss(a, a + .14, t); if (k <= 0) continue; const [x, z] = FO(i), X = lerp(6.35, x, k), Y = TZ.h + .006 + Math.sin(k * Math.PI) * .18; K.flat('foto' + i % 6, X - .13, z - .13, X + .13, z + .13, Y, { e: .3 }); } }
const damla = (K, x, z, a, t, n) => { const d = t - a, y = .74 - 5 * d * d; if (d < 0) return; if (y > TZ.h) K.bit(x, y, z + .05, .024, [.82, .05, .06]); else { const s = SPR['drip' + n]; K.flat('drip' + n, x - .3, z - .3, x + .3, z + .3, TZ.h + .014, { crop: [0, 0, s.w, s.h], tint: [1.3, 1, 1], e: .2 }, 1); } };

const PX = (i) => 3.55 + (i % 6) * .72, PY = (i) => (i < 6 ? .76 : .2);        // büro panosu: 12. bölümdekiyle aynı ölçüler
function buro(K, n, kagit) {
  drawSet(K, SETS.buro, { lamps: [[2, .12]] }); K.rug('carpet', 3, 2, 8, 4); for (const x of [3.95, 5.35, 6.75]) K.bb('pano', x, 1.02, { y: .08, s: 1.88 }); const Q = [PX(5), PY(11) + .24];
  for (let i = 0; i < n; i++) { K.bb('foto' + i % 6, PX(i), 1.05, { y: PY(i), s: 1.02, rot: (hash(i, 4) - .5) * .16, e: .22 }); const a = [PX(i), PY(i) + .46], dx = Q[0] - a[0], dy = Q[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * .008, ny = dx / l * .008; K.q(0, 'white', [[a[0] + nx, a[1] + ny, 1.08], [Q[0] + nx, Q[1] + ny, 1.08], [Q[0] - nx, Q[1] - ny, 1.08], [a[0] - nx, a[1] - ny, 1.08]], { tint: [.85, .08, .08], e: .35 }); }
  if (kagit) K.bb('paper', Q[0], 1.09, { y: Q[1] - .24, s: .62, e: .2 }); K.prop('table', 2.6, 2.3, {}); K.bb('deskLamp', 2.55, 2.35, { y: .62, s: .8 }); K.prop('locker', 9.4, 1.4, { s: 1.1 }); K.prop('plant5', 1.5, 1.6); K.light(2.6, 1.1, 2.8, 4, WARM, .9); K.light(5.4, 1.2, 2.1, 4.2, WARM, .85);
}

/* ---- sahneler ---- */
const LOS = [.23, .2, .29], GEC = [.17, .17, .25];
const yuz = (K, k = .55) => { K.light(BX + .5, 1.1, 4.3, 2.6, [1, .92, .84], k); K.light(DX - .3, 1.1, 4.3, 2.6, [1, .92, .84], k); };
const FILM = [
  { t: [0, 4], cam: [[0, 7.6, .8, 2.9, 7.8, 27, 4], [1.6, 6.9, .8, 2.7, 6, 26, 2], [4, 5.7, .8, 2.7, 4.6, 25, 0]], draw(K, t) {   // bar, gece
    bar(K, { muzik: 1, bezYok: 1 }); klon(K, BX, Z, 'e', { rot: Math.sin(t * 5) * .015 }); kap(K, 'bBos', BX + .36, Z + .05, { y: .4, s: .62 }); K.bb('bez', BX + .36 + Math.cos(t * 9) * .05, Z + .06, { y: .5 + Math.sin(t * 9) * .05, ...BEZ });
    K.actor('bibo', DX, Z, 'w', { ...SIT, rot: Math.sin(t * 3) * .02, foot: 1 }); on(K, 'bBira', 5.74, Z + .1); yuz(K, .4); return { amb: LOS, set: 'bar', fade: ss(0, .6, t) }; } },

  { t: [4, 8], cam: [[0, 5.75, .85, 2.7, 4, 24, 2], [1.4, 5.6, .8, 2.7, 3.5, 24, 0], [4, 5.65, .85, 2.7, 3.4, 23, 0]], draw(K, t) {   // domates suyu
    bar(K, { muzik: 1, bezYok: t < 1.7 }); const dolu = t > 1.72, u = ss(1.85, 2.2, t); klon(K, BX, Z, t < 1.2 || t > 2.6 ? 'e' : 'e', { rot: -.04 * ss(1.1, 1.4, t) * (1 - ss(1.8, 2, t)) });
    const d = t - 1.5, gy = lerp(.44, TZ.h, u); if (d > 0 && !dolu) K.bit(BX + .28, .74 - 5 * d * d, Z + .08, .028, [.85, .05, .06]); kap(K, dolu ? 'bKan' : 'bBos', lerp(BX + .34, 5.62, u), Z + .07, { y: gy }); if (t < 1.4) K.bb('bez', BX + .34 + Math.cos(t * 9) * .05, Z + .09, { y: .52 + Math.sin(t * 9) * .05, ...BEZ });
    K.actor('bibo', DX, Z, 'w', { ...SIT, foot: 1, shake: t < 1.9 ? .03 : 0, rot: t < 1.9 ? -.05 : 0 }); on(K, 'bBira', 5.82, Z + .25); for (let i = 0; i < 6; i++) { const q = (t * 1.3 + i / 6) % 1; if (t < 2) K.bit(DX - .16 - q * .06, .98 - q * q * .4, Z + .05, .017, [.55, .8, 1], .9 * (1 - q)); }
    K.tell('Kimse gülmedi...', DX - .1, Z, .2, 1.45, t, SAY.pal, 1.5); K.tell('Bu ne?', DX - .1, Z, 2.25, 3, t, SAY.pal, 1.5); K.tell('Domates suyu.', BX + .12, Z, 3.02, 3.96, t, SAY.bar, 1.38); yuz(K); return { amb: LOS, set: 'bar' }; } },

  { t: [8, 12], cam: [[0, 13.7, .85, 2.7, 5.4, 26, 3], [1.6, 14.1, .85, 2.4, 4.4, 23, 0], [2.6, 13.6, .9, 2.8, 3.6, 21, 0], [4, 13.4, .92, 2.9, 2.7, 18, 0]], draw(K, t) {   // müzik kesilir, kapıda bir gölge
    const dr = ss(.35, .75, t) * (1 - ss(2.3, 2.7, t)), p = at([[0, 14.5, .7, 's'], [1.2, 14.5, .75, 's'], [2.4, 13.5, 2.75, 's'], [9, 13.5, 2.75, 's']], t), k = ss(2, 2.9, t); bar(K, { muzik: 0, door: dr, lv: .16, amp: .5 });
    if (t > .35) { const c = lerp(.05, 1, k); det(K, p.x, p.z, 's', { tint: [c, c, c], e: .16 * k, noShadow: t < 1.3 }); K.light(13.3, 1.1, 4, 2.6, [1, .9, .8], k * .95); } return { amb: GEC, set: 'bar', punch: hit(t, 2.9) * .3 }; } },

  { t: [12, 15.5], cam: [[0, 6.3, .8, 2.8, 5, 26, 2], [1.6, 5.9, .85, 2.7, 4.1, 24, 0], [3.5, 5.7, .85, 2.7, 3.6, 23, 0]], draw(K, t) {   // palyaço kaçar, dedektif oturur
    bar(K, { muzik: 0 }); klon(K, BX, Z, 'e', {}); const p = at([[0, DX, Z, 'e'], [.25, DX, Z, 'e'], [.6, 7.6, 4.6, 'e'], [1.6, 14.4, 4.4, 'e'], [9, 14.4, 4.4, 'e']], t), q = at([[0, 10.2, 2.7, 'w'], [1.35, 7.35, Z, 'w'], [1.6, DX, Z, 'w'], [9, DX, Z, 'w']], t), s = ss(1.45, 1.65, t);
    if (t < 1.6) K.actor('bibo', p.x, p.z, p.dir, t < .25 ? { ...SIT, foot: 1 } : { foot: 1, rot: .12 }); if (t < .6) K.tell('!', p.x, p.z, 0, .5, t, '#ffffff', 1.5); on(K, 'bKan', 5.62, Z + .07); on(K, 'bBira', 5.82, Z + .25);
    det(K, q.x, q.z, 'w', { y: .2 * s, sy: 1 - .1 * s, noShadow: s > .5 }); K.tell('Viski.', DX - .1, Z, 2, 3.3, t, SAY.det, 1.5); yuz(K); return { amb: LOS, set: 'bar' }; } },
  { t: [15.5, 18], cam: [[0, 5.6, .85, 2.7, 3.6, 23, 0], [2.5, 5.65, .88, 2.7, 3, 21, 0]], draw(K, t) {   // seni tanıyorum
    bar(K, { muzik: 0 }); klon(K, BX, Z, 'e'); det(K, DX, Z, 'w', SIT); const pr = ss(0, .15, t) * (1 - ss(.5, .7, t)); on(K, 'bViski', 5.72, Z + .1); if (pr > 0) { K.bb('viski', 5.42, Z + .09, { y: .72, s: .72, rot: -1.9 * pr, e: .24 }); if (pr > .8) K.bit(5.7, .72, Z + .12, .014, [.9, .6, .15]); }
    K.tell('Seni tanıyorum.', DX - .1, Z, .35, 1.35, t, SAY.det, 1.5); K.tell('Herkes öyle der.', BX + .12, Z, 1.42, 2.46, t, SAY.bar, 1.38); yuz(K); return { amb: LOS, set: 'bar' }; } },

  { t: [18, 24], cam: [[0, 5.65, .6, 3.1, 3.6, 40, 0], [2.2, 5.62, .55, 3.2, 2.9, 47, 0], [3.7, 5.6, .7, 3, 3.1, 34, 0], [4.7, 5.15, .5, 3.1, 2.8, 26, 0], [6, 5.05, .5, 3.1, 2.4, 25, 0]], draw(K, t) {   // on bir fotoğraf
    bar(K, { muzik: 0, amp: 1.1 }); fotolar(K, 11, t); on(K, 'bViski', 5.83, 4.02); const g = ss(5, 5.8, t); klon(K, BX, Z, 'e', { rot: .05 * ss(4.4, 5, t) }); if (t > 4) cifte(K, g * .12, g * Math.sin(t * 40) * .004); det(K, DX, Z, 'w', SIT);
    K.tell('On bir ölüm.', DX - .1, Z, 2.35, 3.35, t, SAY.det, 1.5); K.tell('Hep aynı yüz.', DX - .1, Z, 3.4, 4.6, t, SAY.det, 1.5); yuz(K, .6); return { amb: LOS, set: 'bar' }; } },

  { t: [24, 26.5], cam: [[0, 5.75, .75, 2.9, 3.2, 27, 0], [2.5, 5.75, .78, 2.9, 2.9, 25, 0]], draw(K, t) {   // tarayıcı
    bar(K, { muzik: 0 }); fotolar(K, 11); klon(K, BX, Z, 'e'); cifte(K, .12); det(K, DX, Z, 'w', SIT); on(K, 'bViski', 5.72, Z + .16); K.bb('skan', 6.2, Z + .18, { y: .56, s: .5, flip: 1, e: .35 });
    const sc = inR(t, .3, 1.5); if (sc) { const u = .5 + .5 * Math.sin(t * 9); K.face('white', 5.55, 5.9, TZ.h + .02 + u * .3, TZ.h + .035 + u * .3, Z + .2, { tint: [.3, .9, 1], a: .85, e: 1 }, 2); K.light(5.8, .8, Z + .5, 1.8, [.3, .8, 1], .8); K.hud.push(['TARANIYOR...', '#8dd8ff']); }
    if (t > 1.5) { K.hud.push(['EŞLEŞME: JOSEPH WARTON', '#ff5a4e']); K.light(5.8, .8, Z + .5, 2, RED, .9); } yuz(K); return { amb: LOS, set: 'bar', punch: hit(t, 1.5) * .7 }; } },
  { t: [26.5, 31], cam: [[0, 5.65, .78, 2.8, 3.9, 25, 0], [1, 5.65, .8, 2.8, 3.4, 23, 0], [4.5, 5.65, .85, 2.8, 2.9, 21, 0]], draw(K, t) {   // iki namlu
    bar(K, { muzik: 0, amp: .6, lv: .25 }); fotolar(K, 11); const g = ss(0, .14, t), sh = Math.sin(K.rt * 31) * .004; klon(K, BX, Z, 'e', { shake: .012 }); cifte(K, Math.max(.12, g), sh); det(K, DX, Z, 'w', SIT); K.bb('revolver', lerp(6.6, 6.33, g), Z + .07, { y: lerp(.35, .58, g), s: .66, flip: 1, rot: (1 - g) * 1, e: .32 });
    K.tell('Kaçıncısın?', DX - .1, Z, 1, 2.4, t, SAY.det, 1.5); K.tell('Sayılmadım.', BX + .12, Z, 2.6, 4.4, t, SAY.bar, 1.38); yuz(K, .75); return { amb: GEC, set: 'bar', punch: hit(t, 0) * 1.3 + hit(t % 1, 0, 6) * .15, flash: hit(t, 0, 9) * .16, shake: hit(t, 0, 5) * .4 }; } },

  { t: [31, 37], cam: [[0, 5.65, .72, 2.9, 2.9, 27, 0], [1.6, 5.67, .68, 3, 2.75, 31, 0], [2.8, 5.65, .82, 2.8, 2.9, 23, 0], [6, 5.65, .82, 2.8, 3.3, 23, 0]], draw(K, t) {   // iki damla
    bar(K, { muzik: 0, amp: .75, lv: .3 }); fotolar(K, 11); const g = 1 - ss(5, 5.6, t); klon(K, BX, Z, 'e', {}); cifte(K, Math.max(0, g)); det(K, DX, Z, 'w', SIT); if (g > .02) K.bb('revolver', lerp(6.55, 6.33, g), Z + .07, { y: lerp(.42, .58, g), s: .66, flip: 1, rot: (1 - g) * .9, e: .32 });
    damla(K, 5.24, Z + .22, 1.1, t, 2); damla(K, 5.84, Z + .22, 1.6, t, 4); K.tell('Seninki de mi?', DX - .1, Z, 2.3, 3.6, t, SAY.det, 1.5); K.tell('Hep.', BX + .12, Z, 3.8, 5, t, SAY.bar, 1.38); yuz(K, .7); return { amb: LOS, set: 'bar' }; } },

  { t: [37, 43], cam: [[0, 5.65, .82, 2.8, 3.5, 24, 0], [2.6, 5.65, .84, 2.8, 3, 23, 0], [3.8, 5.95, .84, 2.8, 2.5, 22, 0], [6, 5.95, .88, 2.8, 2.5, 22, 0]], draw(K, t) {   // sayılmayanlara
    bar(K, { muzik: 0 }); klon(K, BX, Z, 'e'); det(K, DX, Z, 'w', SIT); K.flat('drip2', 4.94, Z - .08, 5.54, Z + .52, TZ.h + .004, { crop: [0, 0, SPR.drip2.w, SPR.drip2.h], tint: [1.3, 1, 1], e: .2 }, 1); K.flat('drip4', 5.54, Z - .08, 6.14, Z + .52, TZ.h + .004, { crop: [0, 0, SPR.drip4.w, SPR.drip4.h], tint: [1.3, 1, 1], e: .2 }, 1);
    const u = ss(2.1, 2.5, t) * (1 - ss(2.8, 3.2, t)), dy = .16 * u; on(K, 'bViski', lerp(5.3, 5.47, u), Z + .1, { up: dy, rot: -.12 * u }); on(K, 'bViski', lerp(5.82, 5.63, u), Z + .11, { up: dy, rot: .12 * u }); K.burst(5.55, TZ.h + .45, Z + .12, t - 2.5, 7, [1, .8, .4], .7, 5, .014);
    const f = ss(3.2, 3.45, t), y = clamp((t - 3.95) / 1.5); if (t > 3.2 && y < 1) { const X = lerp(6.55, 6.2, f), c = Math.round(y * 12); K.bb('foto4', X, Z + .14, { y: .66, s: .75, cut: c, e: .08, tint: mix3([.78, .76, .74], [.42, .3, .25], y) }); if (y > 0) { const top = .66 + (13 - c) / 32 * .75 * YS; K.bb('ates' + Math.floor(K.rt * 9) % 3, X, Z + .15, { y: top - .07, s: .5, e: 1 }, 2); K.light(X, .95, Z + .6, 2.4, [1, .55, .15], .9); } }
    if (inR(t, 3.45, 4.5)) K.bb(t > 3.7 ? 'zippo1' : 'zippo0', 6.36, Z + .16, { y: .74, s: .6, e: .35 }); for (let i = 0; i < 12; i++) { const q = t - 4.1 - i * .11; if (q > 0 && q < 1.6) K.bit(6.2 + Math.sin(i * 5 + q * 3) * .09, .95 + q * .45, Z + .13, .012, [.25, .23, .23], 1 - q / 1.6); }
    K.tell('Kime?', DX - .1, Z, .2, 1, t, SAY.det, 1.5); K.tell('Sayılmayanlara.', BX + .12, Z, 1.05, 2.5, t, SAY.bar, 1.38); K.tell('Seni hiç görmedim.', DX - .1, Z, 4.3, 5.96, t, SAY.det, 1.5); yuz(K); return { amb: LOS, set: 'bar' }; } },

  { t: [43, 47], cam: [[0, 7.1, .8, 2.9, 6.9, 26, 0], [1.5, 6.8, .8, 2.8, 6.6, 26, 0], [4, 5.6, .8, 2.7, 4.2, 24, 0]], draw(K, t) {   // kapanış
    const dr = ss(1.15, 1.4, t) * (1 - ss(2, 2.3, t)), fl = t < 2.7 ? 1 : t < 3.1 && hash(Math.floor(t * 16), 4) > .5 ? 1 : 0, L = t < 2.7 ? 1 : .55; bar(K, { muzik: 0, door: dr, tabela: fl, bezYok: 1, lv: .5 * L, amp: .85 * L }); const p = at([[0, 7.4, Z, 'e'], [1.4, 14.5, 2, 'n'], [1.75, 14.5, .75, 'n'], [9, 14.5, .75, 'n']], t); if (t < 1.95) det(K, p.x, p.z, p.dir);
    const w = t < 2.3 ? Math.sin(t * 6) * .3 : 0; klon(K, BX, Z + w * .5, t < 2.5 ? 'e' : 'n', { rot: t < 2.3 ? .05 : 0 }); on(K, 'bez', 5.42, Z + .15 + w, BEZ); on(K, 'bViski', 5.3, 2.75); on(K, 'bViski', 5.8, 2.7); yuz(K, .5 * L); return { amb: mix3(GEC, LOS, L), set: 'bar' }; } },

  { t: [47, 53], cam: [[0, 9.8, .95, 2.4, 5.2, 18, 3], [1.8, 10.3, .95, 2, 3.8, 14, 0], [3.2, 10.3, .75, 2.2, 3.7, 20, 0], [4.2, 10.3, .4, 2.5, 3.8, 24, 0], [6, 10.3, .3, 2.5, 4, 24, 0]], draw(K, t) {   // yıldızlar
    const f = ss(3, 3.9, t); bar(K, { muzik: 0, tabela: 0, lv: .2, amp: .3 }); const p = at([[0, 8.3, 3.2, 'e'], [1, 10.4, 2.35, 'n'], [9, 10.4, 2.35, 'n']], t), sw = Math.sin(t * 2.6) * .07 * ss(1, 1.6, t) * (1 - f); if (f > .5) K.shadow(10.4, 2.35, .5, .7);
    klon(K, p.x, p.z, f > .35 ? 's' : p.dir, { rot: sw + f * 1.57, pivot: f ? lerp(.6, .3, f) : undefined, foot: f ? 0 : 1, noShadow: f > .5, neck: f > .5 ? .35 : .72 }); K.light(10.2, 1.2, 3.4, 3.4, [.72, .82, 1], .85); K.tell('Başım dönüyor.', p.x, p.z, 1.3, 2.9, t, SAY.bar, 1.38); return { amb: [.19, .2, .3], set: 'bar' }; } },
  { t: [53, 57], freeze: [.5, 3.2], boom: .3, end: ['ÖLDÜ', 'Son müşterisi kendisiydi'], cam: [[0, 10.3, .28, 2.5, 4, 24, 0], [.5, 10.3, .2, 2.55, 3.8, 24, 0], [1.2, 10.3, .2, 2.55, 3.8, 24, 0]], draw(K, t) {
    bar(K, { muzik: 0, tabela: 0, lv: .12, amp: .22 }); K.shadow(10.4, 2.35, .5, .7); klon(K, 10.4, 2.35, 's', { rot: 1.57, pivot: .3, foot: 0, noShadow: 1, dry: 1 }); K.light(10.2, 1.2, 3.4, 3.4, [.72, .82, 1], .9); return { amb: [.19, .2, .3], set: 'bar' }; } },

  { t: [57, 63], cam: [[0, 6.9, .62, 1.7, 3.2, 17, 0], [1, 6.9, .66, 1.7, 3.6, 18, 0], [2, 6.6, .78, 1.7, 4.4, 19, 0], [6, 6.5, .78, 1.8, 5, 21, 1]], draw(K, t) {   // 12. bölümün ilk sabahı
    const kg = t > .95, n = t < 1.75 ? 10 : 11; buro(K, n, kg); if (!kg) { K.bb('nail', PX(11), 1.07, { y: PY(11) + .24 - 1.14, s: 1, e: .4 }); K.light(PX(11), .6, 1.8, 1.3, [1, .9, .8], .5); }
    const dx = 8.05 - ss(.6, .9, t) * .5 + ss(1.05, 1.3, t) * .15 - ss(1.4, 1.65, t) * .15 + ss(1.9, 2.2, t) * .5; det(K, dx, 1.75, t < 2.1 ? 'n' : 'w'); K.tell('On bir ölüm.', 7.6, 1.8, 2.15, 3.3, t, SAY.det, 1.3); return { amb: [.2, .17, .19], set: 'buro', fade: ss(0, .3, t) * (1 - ss(3.2, 3.6, t)) }; } },
];
