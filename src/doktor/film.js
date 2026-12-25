'use strict';
/* Spin-off 4: Doktor. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. LEVELS: atkının kızardığı film saniyeleri (kalan ömür); çalıntı kan 10-20 arası onu durdurur. */
const DUR = 75, BEAT = .5, PULSE = [0, 0], TITLE = [72.6, 'DOKTOR', "Joseph Warton'ın kaçan klonları"];
const CAPS = [[.5, 2.5, 'Kaçan klon, doktor oldu.']];
const CARDS = [[15, 'KLON ?', 'DOKTOR']];
const LEVELS = [3, 6.4, 9.2, 20.8, 31.4, 40.6, 46.2, 61];

Object.assign(FLOORS, { t: 'f_mek' });
SETS.revir = mkSet(['#####NNN####', ...Array(4).fill('#hhhhhhhhhh#'), 'LLLLLLLLLLLL']);
SETS.morg = mkSet(['#############', ...Array(4).fill('#kkkkkkkkkkk#'), 'LLLLLLLLLLLLL']);
SETS.ameliyat = mkSet(['##########', ...Array(4).fill('#hhhhhhhh#'), 'LLLLLLLLLL']);
SETS.tunel = mkSet(['B##B###B#', ...Array(3).fill('#ppppppp#'), 'LLLLLLLLL']);
SETS.bar = mkSet(['#########', ...Array(3).fill('#wwwwwww#'), 'LLLLLLLLL']);
SETS.mekik = mkSet(['#NNNNNNNN#', ...Array(3).fill('#tttttttt#'), 'LLLLLLLLLL']);
const SAY = { dok: '#dfe6f2', has: '#cfeef0', asi: '#ffd9a0', mah: '#ffb27a' }, RED = [1, .14, .1], COLD = [.62, .85, 1], WARM = [1, .74, .42], KAN = [.72, .05, .07];

/* ---- oyuncular ---- */
const life = (T) => LEVELS.filter((a) => T >= a).length / 8;                  // atkının kızıl payı
function klon(K, x, z, dir, o = {}) {
  const T = K.rt; K.actor(o.skin || 'dok', x, z, dir, { sc: life(T), foot: 1, ...o });
  for (const a of LEVELS) if (!o.dry) K.burst(x, (o.y || 0) + (o.neck ?? .72), z + .05, T - a, 9, [.8, .05, .06], 1.1, Math.round(a), .026, 1);
}
const yat = (K, n, x, z, y, o = {}) => K.actor(n, x, z, 's', { rot: -1.57, pivot: .3, y, noShadow: 1, ...o });   // yatakta: başı sağda
function hortum(K, A, B, sag, akis = 0) { for (let i = 0; i <= 70; i++) { const u = i / 70, p = [0, 1, 2].map((k) => lerp(A[k], B[k], u)), d = akis && !K.calm && (u * 5 - K.rt * 1.6 * akis) % 1; K.bit(p[0], p[1] - Math.sin(u * Math.PI) * sag, p[2], .012, d && Math.abs(d) < .3 ? [.95, .12, .12] : KAN); } }
function hayalet(K, n, x, z, dir, a, i = 0) {                                  // yarı saydam ve soluk; gölgesi yok, yerden biraz yukarıda süzülür
  if (a <= 0) return; const T = K.calm ? 0 : K.rt, y = .07 + .025 * Math.sin(T * 1.7 + i * 2), g = a * (.5 + .05 * Math.sin(T * 2.3 + i * 1.4)), c = { y, tint: [.72, .9, 1.12], e: .4 };
  K.bb(`${n}_${dir}0`, x, z, { ...c, a: g }, 1); K.bb(`sc8_${dir}`, x, z + .004, { ...c, a: g * 1.25 }, 1); K.glow(x, .55, z - .05, .62, COLD, .1 * a); K.light(x, .8, z + .6, 1.7, COLD, .35 * a);
}
/* ışık: verilen anlarda söner, titreyerek geri gelir (0 karanlık, 1 açık) */
const isik = (t, L, d = .3) => L.reduce((v, a) => Math.min(v, t < a ? 1 : t < a + d ? 0 : t < a + d + .3 ? (Math.floor(t * 22) % 2 ? .9 : .25) : 1), 1);

/* ---- mekanlar ---- */
const BX = 5.2, BZ = 2.7;                                                      // hasta sedyesi
function revir(K, o = {}) {
  const lv = o.lv ?? .5; drawSet(K, SETS.revir, { lamps: [[2.8, lv * .8, COLD], [9, lv * .5, COLD]] }); K.prop('ilacD', 1.8, 1.38, { s: 1.12 }); K.light(1.8, .7, 1.9, 2.2, [.7, .9, 1], .35); K.prop('dosya', 3.3, 1.35, { s: 1.15 }); K.bb('goz', 4.2, 1.03, { y: .45 }); K.prop('plant5', 10.4, 1.5); K.bb('intercom', 8.5, 1.03, { y: .5 });
  K.prop('ekran', 9.6, 1.45, { s: 1.1 }); K.light(9.6, .8, 2.1, 2.6, [.4, 1, .5], .6); K.prop('sedye', BX, BZ, { s: 1.25 }); for (const x of [5.5, 6.5, 7.5]) K.light(x, 1.1, 1.8, 2.6, [.5, .6, 1], .25);
}
const kap = (k) => 'aski' + Math.round(clamp(k) * 4);                          // serum askısındaki kanın seviyesi
const MX = [2.2, 4, 5.8, 7.6], L = 1.22;                                       // morg çekmeceleri ve tepsinin boyu
function cekmece(K, i, u, o = {}) {                                            // u 0 kapalı, 1 tam açık; kırmızı ışık: içinde ölü var, mavi: boş (oyundaki gibi)
  const x = MX[i], dolu = !!o.kim, n = u > .02 ? 'morgA' : dolu ? 'morgO' : 'morgB', z1 = 1.5 + u * L, y = .3; K.prop(n, x, 1.5, { s: 1.15, e: .2 }); K.light(x, .8, 2, 1.7, dolu && u < .02 ? RED : [.4, .7, 1], .55 * (o.k ?? 1)); if (u <= .02) return;
  K.flat('blob', x - .5, z1 - L, x + .5, z1 + .12, .014, { a: .85 }, 1); K.flat('tepsi', x - .42, z1 - L, x + .42, z1, y, { e: .06 }); K.face('dark', x - .42, x + .42, y - .08, y, z1, { tint: [.7, .7, .75] });
  if (dolu) { K.flat(o.kim + '_s0', x - .58, z1 - L, x + .58, z1 - .04, y + .03, { e: .16 }); K.flat('sc' + Math.round(clamp(o.sc ?? 1) * 8) + '_s', x - .58, z1 - L, x + .58, z1 - .04, y + .036, { e: .16 }); }
}
const askiX = (i) => 9.35 + i * .42;
function morg(K, o = {}) {
  const lv = o.lv ?? .5; drawSet(K, SETS.morg, { lamps: [[3.1, lv, COLD], [8.7, lv * .8, COLD]] }); K.bb('etiket', 1.35, 1.03, { y: .5, s: .8 }); const u = o.u || [0, 0, 0, 0], kim = ['asgU', 'barU', 'mahU', o.dort]; for (let i = 0; i < 4; i++) cekmece(K, i, u[i], { kim: kim[i], sc: i < 3 ? 1 : o.sc, k: o.k });
  for (let i = 0; i < 5; i++) { K.bb('nail', askiX(i), 1.035, { y: .1, s: .95, e: .35 }); if (i < (o.atki || 0)) K.bb('hang' + i, askiX(i), 1.04, { y: .1, s: .95, rot: K.calm ? 0 : Math.sin(K.rt * 1.1 + i) * .014, e: .14 }); }
}
const AX = 5, AZ = 2.7;                                                        // ameliyat masası
function ameliyat(K, o = {}) {
  const lv = o.lv ?? 1; drawSet(K, SETS.ameliyat, { lamps: [[2.4, lv * .4, COLD], [7.6, lv * .4, COLD]] }); K.prop('ekran', 8, 1.45, { s: 1.1 }); K.light(8, .8, 2.1, 2.4, o.duz ? RED : [.4, 1, .5], .7); K.prop('dosya', 1.6, 1.35, { s: 1.15 }); K.bb('goz', 3.2, 1.03, { y: .45 });
  K.prop('masa', AX, AZ, { s: 1.35 }); K.prop(kap(o.kan || 0), 6.95, 2.2, { s: 1.15 }); if (o.joe) { yat(K, 'uyu', AX, AZ + .03, .47, { sc: 0, sy: 1 + Math.sin(K.rt * 2) * .01 }); if (o.ortu) K.bb('ortu', lerp(3.6, 4.72, o.ortu), AZ + .06, { y: .43, s: 1.25, sy: .74, e: .1 }); } K.light(AX, 1.5, 3.6, 3.4, [.92, .97, 1], lv * .95); K.glow(AX, 1.25, 2.2, 1.1, COLD, .05 * lv);
}
const RUH = [['asg', 2.7, 2.2, 'e'], ['bar', 4.75, 1.85, 's'], ['mah', 6.2, 2.75, 'w']];              // üç hayalet onu ve masayı çevreler
/* anılar: önceki üç bölümden birer an */
function aniAsistan(K) { drawSet(K, SETS.tunel, { lamps: [[2.2, .3, WARM]] }); K.flat('minder', 2.9, 2.2, 4.6, 3.1, .02); K.bb('fener', 5, 1.9, { s: .95, e: .5 }); K.light(4.8, .7, 2.6, 4.6, WARM, 1.1); K.actor('asg', 3.8, 2.6, 'e', { sc: .6, sy: .84 }); K.actor('dost', 5.8, 2.6, 's', { sy: .84 }); K.bb('kutu', 5.35, 2.7, { y: .3, s: .5, e: .3 }); }
function aniBarmen(K) {
  drawSet(K, SETS.bar, { lamps: [] }); K.bb('tabela', 4.5, 1.03, { y: .36, s: .98, e: .5 }); K.light(4.5, .9, 1.8, 3.4, [.75, .4, 1], .9); K.light(4.5, 1.2, 3.2, 3.6, WARM, .9); K.flat('tz3', 4.1, 1.9, 4.9, 2.6, .52, { crop: [2, 0, 30, 32] }); K.flat('tz1', 4.1, 2.6, 4.9, 3.3, .52, { crop: [2, 0, 30, 20] }); K.face('tzOn', 4.1, 4.9, 0, .52, 3.3); K.q(0, 'tzOn', [[4.9, .52, 1.9], [4.9, .52, 3.3], [4.9, 0, 3.3], [4.9, 0, 1.9]], { n: [1, 0, 0] });
  K.actor('bar', 3.6, 2.6, 'e', { sc: .6 }); K.actor('det', 5.5, 2.6, 'w', { sc: .3 }); K.bb('bViski', 4.65, 2.7, { y: .52, s: .62, tint: [.8, .78, .76], e: .1 }, 1);
}
function aniMahkum(K) { drawSet(K, SETS.mekik, { tex: 'mDuvar', topSet: 'mw', win: 'mCam' }); for (const x of [2.45, 3.55, 4.65, 5.75, 6.85]) K.prop('koltuk', x, 1.9, { s: 1.15 }); K.light(4.6, 1.2, 3, 4.6, [.86, .94, 1], .9); const S = { y: .16, sy: .88, noShadow: 1 }; K.actor('mah', 4.65, 1.98, 's', { ...S, sc: .9 }); K.actor('yol', 5.75, 1.98, 'w', S); }

const GECE = [.17, .2, .27], MORG = [.15, .18, .24], AMB = [.15, .18, .23], T0 = 34.5;
/* ---- sahneler ---- */
const FILM = [
  { t: [0, 5], cam: [[0, 6.6, .75, 2.7, 6.4, 30, -5], [2.6, 5.6, .75, 2.7, 4.6, 27, -2], [5, 5.4, .75, 2.7, 3.8, 25, 0]], draw(K, t) {   // gece, uyuyan hasta, dolan torba
    revir(K); yat(K, 'hastaU', BX, BZ + .04, .4); const k = .1 + t * .1; K.prop(kap(k), 6.9, 2.55, { s: 1.15 }); hortum(K, [5.5, .5, 2.82], [6.98, .82, 2.6], .22, 1); klon(K, 4.1, 2.35, 'e'); K.light(5.4, 1.2, 3.8, 3, [.85, .93, 1], .65); return { amb: GECE, set: 'revir', fade: ss(0, .8, t) }; } },
  { t: [5, 10], cam: [[0, 5.2, .75, 2.7, 3.7, 25, 0], [2.8, 5.1, .78, 2.7, 3.2, 24, 0], [5, 5.1, .75, 2.7, 3.5, 25, 0]], draw(K, t) {   // "Tedavi."
    const lv = isik(t, [3.1], .45), uy = t > .5 && t < 3.3; revir(K, { lv: .5 * lv }); yat(K, uy ? 'hasta' : 'hastaU', BX, BZ + .04, .4, { rot: -1.57 + (uy ? .1 * ss(.5, .7, t) : 0) }); K.prop(kap(.6 + t * .05), 6.9, 2.55, { s: 1.15 }); hortum(K, [5.5, .5, 2.82], [6.98, .82, 2.6], .22, 1);
    klon(K, 4.1, 2.35, t > 3.5 ? 's' : 'e', { tint: [lv * .9 + .1, lv * .9 + .1, lv * .9 + .1] }); K.light(5.3, 1.2, 3.8, 3, [.85, .93, 1], .7 * lv); K.tell('Ne yapıyorsun?', 5.7, 2.7, .7, 2, t, SAY.has, .95); K.tell('Tedavi.', 4.1, 2.35, 2.1, 3.05, t, SAY.dok, 1.42); return { amb: GECE.map((v) => v * (.35 + .65 * lv)), set: 'revir', shake: hit(t, 3.1) * .1 }; } },
  { t: [10, 15], cam: [[0, 8, .8, 2.7, 4.2, 26, 3], [2.4, 7.9, .8, 2.7, 3.3, 24, 0], [5, 7.9, .82, 2.7, 3, 23, 0]], draw(K, t) {   // kanı kendine bağlar
    revir(K, { lv: .45 }); yat(K, 'hastaU', BX, BZ + .04, .4); K.prop(kap(1 - t * .17), 8.7, 2.5, { s: 1.15 }); hortum(K, [8.72, .82, 2.55], [8.02, .45, 2.78], .16, 1); klon(K, 7.8, 2.7, 's', { sy: 1 + Math.sin(t * 2.4) * .012 }); K.light(7.9, 1.2, 3.9, 3, [.85, .93, 1], .75); K.tell('Bir gün daha.', 7.8, 2.7, 2.8, 4.7, t, SAY.dok, 1.42);
    K.hud.push([t < 2.2 ? 'KAN: %' + Math.round(34 + t * 9) : 'KAN: %54', '#ff8f86']); return { amb: GECE, set: 'revir' }; } },
  { t: [15, 20], cam: [[0, 9, .8, 2.6, 4.2, 26, 3], [2, 8.9, .8, 2.6, 3.4, 24, 0], [5, 8.9, .85, 2.6, 2.8, 22, 0]], draw(K, t) {   // kendini tarar
    revir(K, { lv: .45 }); const tr = t > 1.2; klon(K, 8.8, 2.6, 's', { hold: ['tar_r'] }); if (tr && t < 2.6) { const y = .1 + ((t - 1.2) * .8 % 1) * .9; K.spark(8.8, y, 2.72, .36, [.3, 1, .5], .55, 1, .012); K.light(8.8, y, 3.2, 2, [.3, 1, .5], .7); } K.light(8.9, 1.2, 3.8, 3, [.85, .93, 1], .7);
    K.tell('SEBEP: BİLİNMİYOR', 8.8, 2.6, 2.7, 4.8, t, '#9dffb0', 1.42); K.hud.push([t < 2.4 ? 'TARANIYOR' : 'KAN: %41', t < 2.4 ? '#9dffb0' : '#ff8f86']); return { amb: GECE, set: 'revir', punch: hit(t, 0) * .6 }; } },

  { t: [20, 27], cam: [[0, 4.6, .6, 2.2, 6.4, 34, -3], [1.3, 2.7, .55, 2.1, 4, 40, 0], [2.5, 2.7, .55, 2.1, 3.9, 40, 0], [3.2, 4.5, .55, 2.1, 3.9, 40, 0], [4.4, 4.5, .55, 2.1, 3.9, 40, 0], [5.1, 6.3, .55, 2.1, 3.9, 40, 0], [7, 6.3, .55, 2.1, 3.7, 40, 0]], draw(K, t) {   // üç çekmece
    const u = [ss(1, 1.6, t), ss(3, 3.6, t), ss(5, 5.6, t), 0]; morg(K, { u, lv: .4 }); const x = lerp(lerp(3.12, 4.92, ss(2.6, 3, t)), 6.72, ss(4.6, 5, t)); klon(K, x, 2.5, inR(t, 2.6, 3) || inR(t, 4.6, 5) ? 'e' : 'w', { hold: ['tar_l'] }); K.light(x - .6, 1.4, 3.4, 2.8, COLD, .85);
    ['ASİSTAN', 'BARMEN', 'MAHKUM'].forEach((s, i) => K.tell(s, MX[i], 1.5, 1.3 + i * 2, 2.8 + i * 2 + (i === 2 ? .15 : 0), t, '#ffffff', 1.25)); return { amb: MORG, set: 'morg', shake: [1.6, 3.6, 5.6].reduce((a, b) => a + hit(t, b, 8), 0) * .12 }; } },
  { t: [27, 32], cam: [[0, 4.7, .6, 2.2, 6.8, 36, 0], [2, 4.9, .6, 2.2, 6.3, 35, 0], [2.6, 6.4, .65, 2.2, 4.2, 33, 0], [3.4, 7.2, .6, 2.2, 4.2, 34, 0], [5, 7.5, .6, 2.1, 3.7, 34, 0]], draw(K, t) {   // hepsi aynı sonuç, dördüncü boş
    const d4 = ss(3.7, 4.5, t); morg(K, { u: [1, 1, 1, d4], lv: .4 * isik(t, [3.4], .2) }); klon(K, 6.72, 2.55, t < 2.1 ? 'w' : t < 4.1 ? 's' : 'e', { hold: ['tar_l'] }); K.light(6, 1.4, 3.6, 3.6, COLD, .85); [.4, .9, 1.4].forEach((a, i) => { K.tell('KOPYA', MX[i], 1.5, a, 2.2, t, '#ff5a4e', 1.25); K.light(MX[i], .8, 2.6, 2, [.3, 1, .5], hit(t, a, 4) * .9); }); K.tell('KOPYA', 6.72, 2.55, 2.3, 3.4, t, '#ff5a4e', 1.42); K.tell('!', 6.72, 2.55, 4.1, 4.9, t, '#ffffff', 1.42);
    return { amb: MORG, set: 'morg', punch: hit(t, 2.3) * .7, shake: hit(t, 4.5, 6) * .25 }; } },

  { t: [32, T0], cam: [[0, 3.6, .8, 2.4, 3.8, 26, 2], [2.5, 3.5, .8, 2.3, 3, 24, 0]], draw(K, t) {   // uygun kan
    revir(K, { lv: .35 }); K.prop('dosyaA', 3.3, 1.37, { s: 1.15 }); klon(K, 3.95, 2.15, t < .6 ? 'n' : 'w'); if (t > .6) K.bb('paper', 3.55, 2.24, { y: .5, s: .7, e: .4 }); K.light(3.6, 1.2, 3.2, 2.8, [.85, .93, 1], .8); K.tell('Uygun kan: Joseph Warton.', 3.8, 2.15, .7, 2.45, t, SAY.dok, 1.42); return { amb: GECE, set: 'revir' }; } },
  { t: [T0, 38], cam: [[0, 13, .8, 2.7, 5, 26, 0], [2.4, 10.4, .8, 2.7, 4.6, 25, 0], [3.5, 10, .8, 2.7, 3.7, 24, 0]], draw(K, t) {   // sönen koridor
    const son = [[21, .25], [15.5, .95], [7.5, 2.75], [1.8, 2.95]], sn = (a) => t < a ? 1 : 0; drawSet(K, SETS.corr, { lamps: son.map(([x, a]) => [x, sn(a), [1, .97, .92]]) }); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5 * sn(2.75)); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5 * sn(.95)); K.bb('posNT', 10.5, 1.03, { y: .42 });
    const x = lerp(13, 9.6, ss(-.4, 1.9, t)), bak = t > 1.75 && t < 2.6; K.actor('joe', x, 2.7, bak ? 'e' : 'w', { sc: 0, shake: .04, foot: 1 }); K.light(x, 1.2, 3.7, 2.2, [1, .95, .9], t < 2.75 ? .55 : .1); const g = t < .3 ? null : t < .95 ? 16.2 : t < 1.7 ? 13.4 : t > 2.75 ? 10.45 : null;   // her karanlıkta bir adım daha yakın; bakınca yok
    if (g) K.actor('dok', g, 2.55, 'w', { sc: life(K.rt), tint: [.3, .34, .42], e: .05 }); K.tell('K-kim var orada?', x, 2.7, 1.75, 2.7, t, COL.joe, 1.42); K.tell('Ben.', 10.4, 2.55, 2.95, 3.45, t, SAY.dok, 1.42); return { amb: t > 2.75 ? [.13, .14, .19] : t > .95 ? [.18, .18, .23] : [.27, .27, .32], set: 'corr', shake: (hit(t, .25) + hit(t, .95) + hit(t, 2.75)) * .1, fade: 1 - ss(3.3, 3.5, t) }; } },

  { t: [38, 44], cam: [[0, 5.2, .8, 2.5, 5, 28, 3], [2.4, 4.8, .8, 2.6, 3.7, 26, 0], [6, 4.7, .85, 2.6, 3, 24, 0]], draw(K, t) {   // ameliyat masası
    ameliyat(K, { joe: 1 }); hortum(K, [7.03, .82, 2.25], [5.4, .56, 2.8], .16); klon(K, 3.55, 2.75, 'e', { hold: ['igne_r'], rot: -.06 * ss(3.4, 4, t) }); K.tell('Senin kanın...', 3.6, 2.75, 1, 2.4, t, SAY.dok, 1.42); K.tell('...bana yeter.', 3.6, 2.75, 2.6, 4.2, t, SAY.dok, 1.42); K.hud.push(['NABIZ: ' + Math.max(0, Math.round(58 - t * 7)), '#ff8f86']); return { amb: AMB, set: 'ameliyat', fade: ss(0, .25, t) }; } },
  { t: [44, 48], cam: [[0, 4.6, .8, 2.5, 3.6, 25, 0], [1.2, 4.5, .8, 2.4, 4.8, 25, 0], [4, 4.45, .8, 2.4, 4.3, 24, 0]], draw(K, t) {   // hayaletler
    const lv = isik(t, [.2], .75), g = t > .95 ? 1 : 0; ameliyat(K, { joe: 1, duz: 1, lv: lv * .75 }); klon(K, 3.55, 2.75, t < 1.6 ? 'e' : 's', { hold: ['igne_r'], tint: [.2 + lv * .8, .2 + lv * .8, .2 + lv * .8] }); if (t > 1.6) K.tell('Siz neden durmadınız?', 3.55, 2.75, 2, 3.8, t, SAY.dok, 1.42);
    RUH.forEach(([n, x, z, d], i) => hayalet(K, n, x, z, d, g * ss(.95, 1.5, t), i)); K.hud.push(['NABIZ: 0', '#ff3b30']); return { amb: AMB.map((v) => v * (.3 + .7 * lv)), set: 'ameliyat', punch: hit(t, .95) * .9 }; } },
  { t: [48, 49], cam: [[0, 4.8, .7, 2.4, 3.7, 26, 0], [1, 4.8, .7, 2.4, 3.4, 26, 0]], draw(K, t) { aniAsistan(K); K.tell('Ha ha!', 5.8, 2.6, .1, .95, t, SAY.asi, 1.22); return { amb: [.3, .26, .3], set: 'tunel', flash: hit(t, 0, 8) * .3 }; } },
  { t: [49, 50], cam: [[0, 4.55, .8, 2.4, 3.6, 26, 0], [1, 4.55, .8, 2.4, 3.3, 26, 0]], draw(K, t) { aniBarmen(K); return { amb: [.3, .25, .33], set: 'bar', flash: hit(t, 0, 8) * .3 }; } },
  { t: [50, 51], cam: [[0, 5.2, .82, 1.8, 3.5, 19, 0], [1, 5.2, .82, 1.8, 3.2, 19, 0]], draw(K, t) { aniMahkum(K); return { amb: [.34, .36, .42], set: 'mekik', fly: 3, flash: hit(t, 0, 8) * .3 }; } },
  { t: [51, 54], cam: [[0, 4.45, .8, 2.4, 4.6, 24, 0], [3, 4.4, .8, 2.4, 4.3, 24, 0]], draw(K, t) {   // "Biz yaşadık."
    ameliyat(K, { joe: 1, duz: 1, lv: .75 }); klon(K, 3.55, 2.75, 'w', { hold: t < 2.3 ? ['igne_r'] : null }); RUH.forEach(([n, x, z, d], i) => hayalet(K, n, x, z, d, 1 - ss(2.4, 2.95, t), i)); K.tell('Biz yaşadık.', 2.75, 2.2, .3, 2.1, t, SAY.asi, 1.42); const f = clamp((t - 2.3) / .35); if (t > 2.3) K.bb('sirinti', 3.9, 2.95, { y: .5 * (1 - f * f) + .02, s: .7, rot: f * 3.4, e: .3 }); K.hud.push(['NABIZ: 0', '#ff3b30']); return { amb: AMB, set: 'ameliyat' }; } },
  { t: [54, 58], cam: [[0, 4.8, .8, 2.5, 4.4, 27, 0], [4, 4.8, .8, 2.5, 3.9, 26, 0]], draw(K, t) {   // oda boş, üstünü örter
    const lv = isik(t, [0], .4), o = ss(1.4, 2.2, t); ameliyat(K, { joe: 1, lv: lv * .9, ortu: o }); K.bb('sirinti', 3.9, 2.95, { y: .02, s: .7, rot: 3.4, e: .3 }); klon(K, lerp(3.45, 3.75, o) - ss(3, 4, t) * 1.6, 2.75, t > 2.95 ? 'w' : 'e', { tint: [.2 + lv * .8, .2 + lv * .8, .2 + lv * .8] }); K.tell('Sen de yaşa.', 3.7, 2.75, 1.9, 3.2, t, SAY.dok, 1.42); K.hud.push(['NABIZ: ' + Math.round(26 - t * 3), '#ff8f86']); return { amb: AMB.map((v) => v * (.3 + .7 * lv)), set: 'ameliyat', fade: 1 - ss(3.7, 4, t) }; } },

  { t: [58, 64], cam: [[0, 8.2, .65, 2.1, 5, 31, 2], [1.3, 7.8, .5, 2.1, 4, 38, 0], [4, 7.6, .45, 2.15, 3, 42, 0], [5, 7.2, .5, 2, 4.2, 34, 0], [6, 4.9, .55, 1.8, 7.4, 26, 0]], draw(K, t) {   // dördüncü çekmece
    const lv = isik(t, [1.35], .35), yt = t > 1.5, u = t < 4.3 ? 1 : 1 - ss(4.3, 5.1, t); morg(K, { u: [0, 0, 0, u], dort: yt ? (t > 3.5 ? 'dokU' : 'dokA') : null, sc: life(K.rt), lv: .45 * lv, atki: 3 }); if (!yt) klon(K, lerp(10.6, 8.6, ss(0, .9, t)), 2.5, 'w', { skin: t > .95 ? 'dokA' : 'dok' });
    if (yt) K.burst(7.6, .4, 2, K.rt - 61, 9, [.8, .05, .06], 1.1, 61, .026, 1); K.light(7.7, 1.4, 3.4, 3, COLD, .95 * lv); K.tell('Başım dönüyor.', 7.6, 1.6, 2, 3.4, t, SAY.dok, 1.15); return { amb: MORG.map((v) => v * (.3 + .7 * lv)), set: 'morg', fade: ss(0, .3, t), shake: hit(t, 5.1, 7) * .25 }; } },
  { t: [64, 68], freeze: [.5, 3.1], boom: .3, end: ['ÖLDÜ', 'Teşhis: Kopya'], cam: [[0, 4.9, .5, 1.8, 7.4, 26, 0], [.5, 4.9, .3, 1.8, 7, 26, 0], [1.2, 4.9, .3, 1.8, 7, 26, 0]], draw(K, t) { morg(K, { dort: 'dokU', lv: .4, atki: 3, k: 1.7 }); K.light(4.9, 1.4, 3.6, 4, COLD, .4); return { amb: MORG, set: 'morg' }; } },

  { t: [68, 70], cam: [[0, 4.9, .8, 2.6, 4, 26, 0], [2, 4.6, .8, 2.6, 4.4, 27, 0]], draw(K, t) {   // Joseph uyanır
    const k = t > .35; ameliyat(K, { joe: !k, ortu: k ? 0 : 1 }); K.bb('sirinti', 3.9, 2.95, { y: .02, s: .7, rot: 3.4, e: .3 }); if (k) { K.bb('ortu', 5.2, 3.15, { y: .02, s: 1.1, sy: .5 }); const x = lerp(4.5, .6, ss(1.35, 2, t)); K.actor('joe', x, 3.15, t > 1.3 ? 'w' : 's', { sc: 0, shake: .05, foot: 1, rot: t > 1.3 ? .12 : 0 }); K.tell('B-ben neden buradayım?', 4.5, 3.15, .4, 1.6, t, COL.joe, 1.42); } return { amb: AMB, set: 'ameliyat' }; } },
  { t: [70, 75], cam: [[0, 9.8, .62, 1.6, 3.4, 20, 0], [1.2, 10.1, .65, 1.5, 2.9, 18, 0], [2.3, 10.85, .8, 1.3, 1.6, 14, 0], [5, 10.85, .8, 1.3, 1.6, 14, 0]], draw(K, t) {   // dört atkı, bir de boş çivi
    morg(K, { dort: 'dokU', lv: .45 * isik(t, [1.1], .15), atki: 4 }); K.light(10.2, 1.2, 2.4, 3, [1, .86, .8], .8 * isik(t, [1.1], .15)); return { amb: MORG, set: 'morg', fade: ss(0, .25, t) * (1 - ss(2.2, 2.55, t)) }; } },
];
