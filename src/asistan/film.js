'use strict';
/* Spin-off 1: Asistan. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. LEVELS: atkının kızardığı film saniyeleri (kalan ömür). */
const DUR = 60, BEAT = .5, PULSE = [12, 31], TITLE = [57.3, 'ASİSTAN', "Joseph Warton'ın kaçan klonları"];
const CAPS = [[.3, 1.7, 'Biri, Joseph uyurken kaçtı.']];
const CARDS = [[12, 'KLON ?', 'ASİSTAN']];
const LEVELS = [14, 21, 25, 31, 37, 41.5, 45, 47.6];

SETS.arka = mkSet(['B##B###D##B###B##', '#ppppprppppppppp#', '#prppppppprppppp#', '#pppppppppppprpp#', '#ppprpppprpppppp#', 'LLLLLLLLLLLLLLLLL']);
SETS.hol = mkSet(['##D###D###D##N#', '#sssssssssssss#', '#sssssssssssss#', '#sssssssssssss#', '#sssssssssssss#', 'LLLLLLLLLLLLLLL']);
SETS.kiler = mkSet(['B####B', '#pppp#', '#prpp#', '#pppr#', 'LLLLLL']);
const SAY = { kl: '#dfe6f2', ark: '#ffd9a0', guv: '#ff9a8c' }, RED = [1, .14, .1], WARM = [1, .74, .42], VOLT = [.6, .8, 1];

/* ---- oyuncular ---- */
const life = (T) => LEVELS.filter((a) => T >= a).length / 8;                  // atkının kızıl payı
function klon(K, x, z, dir, o = {}) {                                          // kaçan klon: makineden çıkış, gri tulum, sarı eldiven
  const T = K.rt; K.actor(o.skin || (T < 6.2 ? 'kac' : T < 25 ? 'asi' : 'asg'), x, z, dir, { sc: life(T), foot: 1, ...o });
  for (const a of LEVELS) if (!o.dry) K.burst(x, (o.y || 0) + (o.neck ?? .72), z + .05, T - a, 9, [.8, .05, .06], 1.1, Math.round(a), .026, 1);
}
const lie = (K, n, x, z, k = 1, o = {}) => { K.shadow(x, z, .5, .7 * k); (n === 'klon' ? klon(K, x, z, 's', { rot: 1.57 * k, pivot: lerp(.6, .3, k), foot: 0, noShadow: 1, neck: .35, ...o }) : K.actor(n, x, z, 's', { rot: 1.57 * k, pivot: .3, noShadow: 1, ...o })); };
const TB = ['tbox_r'];
function arcs(K, A, B, n, w = .02) { for (let i = 0; i < n; i++) K.arc(A, [B[0] + (hash(i, 3) - .5) * .4, B[1] + (hash(i, 4) - .5) * .7, B[2]], Math.floor(K.rt * 14) + i * 17, w, [.75, .9, 1]); }

/* ---- mekanlar ---- */
const CX = 16.6, CZ = 1.32, CW = .72, CH = 1.36, CD = .62;                    // kola otomatı
function otomat(K, tilt = 0, sway = 0) {                                       // tilt: öne devrilme açısı (0 dik, 1.57 yerde)
  const c = Math.cos(tilt), s = Math.sin(tilt), P = (x, y, b) => [CX + x * CW + sway * y, .015 + y * c - b * s, CZ + y * s + b * c], F = (n, q, o) => K.q(0, n, q, o), T = { tint: [1.05, 1.05, 1.1] };
  K.shadow(CX, CZ + .1 + s * .7, .75, .8); F('sac', [P(1, CH, -CD), P(-1, CH, -CD), P(-1, 0, -CD), P(1, 0, -CD)], { n: [0, s > .5 ? 1 : 0, s > .5 ? 0 : -1], tint: [1.5, 1.5, 1.6] });
  F('sac', [P(-1, CH, -CD), P(1, CH, -CD), P(1, CH, 0), P(-1, CH, 0)], { n: [0, c, s], ...T }); for (const k of [-1, 1]) F('sac', [P(k, CH, -CD), P(k, CH, 0), P(k, 0, 0), P(k, 0, -CD)], { n: [k, 0, 0], ...T });
  if (tilt < 1.5) F('kola', [P(-1, CH, .005), P(1, CH, .005), P(1, 0, .005), P(-1, 0, .005)], { n: [0, 0, 1] }); K.light(CX, .8, CZ + 1, 2.8, [1, .4, .4], .6 * (1 - ss(.3, 1.2, tilt)));
}
const MD = 4.6;                                                                // mühendislik dolabı
function koridor(K, o = {}) {
  drawSet(K, SETS.corr, { door: 0, lamps: [[1.8, 1], [7.5, 1], [15.2, 1], [21, 1]] }); otomat(K, o.tilt, o.sway); const sh = o.dsh || 0, x = MD + (K.calm ? 0 : Math.sin(K.rt * 60) * .035 * sh);
  K.prop(o.open ? 'mdolapA' : 'mdolap', x - (o.open ? .08 : 0), 1.4, { s: 1.22, foot: 1, rot: sh * .03 * Math.sin(K.rt * 40) }); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('exting', 8.8, 1.03, { y: .35 }); K.bb('intercom', 14.5, 1.03, { y: .5 }); K.bb('posNT', 10.4, 1.03, { y: .42 }); K.bb('posWork', 18.6, 1.03, { y: .4 });
}
function arka(K, o = {}) {                                                     // bakım tüneli: dolap, inatçı kapı, köşede yatak ve fener
  const lv = o.lv ?? .55; drawSet(K, SETS.arka, { door: o.door || 0, doorSpr: 'doorMnt', doorCol: [.5, .42, .3], lamps: [[4.6, lv, [1, .92, .78]], [9.4, lv * .8, [1, .92, .78]]] }); K.prop('crate', 1.6, 1.5); K.prop('canister', 15.3, 1.7, { s: 1.1 }); K.prop('crate', 14.3, 1.5); K.prop('copt', 9.4, 1.5, {});
  K.prop(o.open ? 'dolapA' : 'dolap', 3.3 + (K.calm ? 0 : Math.sin(K.rt * 60) * .03 * (o.dsh || 0)) - (o.open ? .1 : 0), 1.4, { s: 1.22 }); K.flat('minder', 10.55, 2.75, 12.25, 3.65, .02, { tint: [.95, .92, .9] }); K.shadow(12.75, 2.35, .16, .7); K.bb('fener', 12.75, 2.35, { s: .95, e: .5 });
  const f = (o.fen ?? 1) * (.93 + (K.calm ? 0 : .07 * noise1(K.rt * 6, 2))); K.light(12.6, .7, 2.9, 4.8, WARM, 1.05 * f); K.glow(12.75, .4, 2.37, .45, WARM, .22 * f); if (o.door) K.light(7.5, .9, 1.9, 3.2, [1, .86, .6], o.door * .8);
}
const DOORS = [[2, 'doorSec', 8.5], [6, 'doorMed', 9.5], [10, 'doorCmd', 10.5]];   // üç kapı, reddedildiği film saniyesi
function hol(K) {
  drawSet(K, SETS.hol, { door: 0, doorSprs: Object.fromEntries(DOORS.map(([x, s]) => [x, s])), lamps: [[4.5, .9], [8.5, .9], [13, .7]] }); K.prop('plant5', 13.3, 1.5); K.bb('posNT', 4.5, 1.03, { y: .42 }); K.bb('exting', 8.5, 1.03, { y: .35 });
  for (const [x, , a] of DOORS) { const k = K.rt >= a && K.rt < a + .8 ? 1 : 0; if (k) { K.face('ret', x, x + 1, 0, 1.12, .93, { e: 1 }, 2); K.light(x + .5, .9, 1.7, 2.8, RED, 1.1); } K.tell('YETKİ YOK', x + .5, 1.2, a, a + .85, K.rt, '#ff5a4e', 1.42); }
}
function duvar(K, n) { for (let i = 0; i < n; i++) K.bb('hang' + i, 1.23 + i * .38, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 }); }

/* ---- sahneler ---- */
const TUN = [.3, .28, .33], HALL = [.4, .39, .44], GEC = [.2, .18, .24];
const FILM = [
  { t: [0, 4], cam: [[0, 7, .8, 2.9, 6.2, 30, 4], [1.2, 6.4, .8, 2.7, 5.2, 28, 0], [2.4, 6.6, .75, 2.7, 5, 28, 0], [4, 7.8, .75, 2.5, 5.2, 28, -3]], draw(K, t) {   // kaçış
    const pop = ss(.4, .9, t) * (1 - ss(.9, 1.3, t)), dr = ss(3.05, 3.35, t); K.door = dr; room(K, t, { pod: 'B', podI: .7, pop, scarves: 1, lamp: .3, desk: .7, door: dr, doorCol: DOORLIT }); duvar(K, 8); if (dr) K.light(8.5, 1, 1.9, 3.4, DOORLIT, dr);
    K.actor('uyu', 8.72, 4.36, 's', { sc: 0, y: .13, sy: .86 + Math.sin(t * 2.4) * .012, noShadow: 1 }); K.light(8.4, 1, 5, 2.4, [1, .85, .7], .45); K.tell('Zzz...', 8.75, 4.36, .1, 1.5, t, COL.joe, 1.2); K.tell('Zzz...', 8.75, 4.36, 2.5, 3.9, t, COL.joe, 1.2);
    if (t > .85) { const p = at([[0, 5.55, 2.15, 's'], [.85, 5.55, 2.15, 's'], [1.15, 5.6, 2.75, 's'], [2.35, 5.6, 2.75, 's'], [3, 8.3, 2.5, 'e'], [3.3, 8.5, 2.1, 'n'], [3.85, 8.5, .75, 'n'], [4, 8.5, .75, 'n']], t); if (t < 3.8) klon(K, p.x, p.z, p.dir, {}); K.light(p.x, 1.1, p.z + 1, 2.6, [1, .92, .86], .5); K.tell('Şşş.', p.x, p.z, 1.2, 2.3, t, SAY.kl, 1.45); }
    return { amb: [.27, .24, .31], set: 'room', punch: hit(t, .9) * .5 }; } },

  { t: [4, 8], cam: [[0, 4.4, .75, 2.9, 5.8, 31, 4], [1.2, 3.8, .75, 2.4, 4.7, 28, 0], [2.6, 3.8, .85, 2.4, 5, 28, 0], [4, 4, .85, 2.5, 4.9, 28, -2]], draw(K, t) {   // dolapta üst değişimi
    const op = inR(t, .7, 1.25) || t > 2.2, sh = t > 1.35 && t < 2.15 ? 1 : 0; arka(K, { open: op, dsh: sh, lv: .7 }); const p = at([[0, 7, 3, 'w'], [.65, 3.9, 2.4, 'w'], [.8, 3.4, 2.2, 'n'], [1.2, 3.35, 1.5, 'n'], [2.2, 3.35, 1.5, 's'], [2.6, 3.9, 2.6, 's'], [9, 3.9, 2.6, 's']], t);
    if (t < 1.2 || t > 2.2) klon(K, p.x, p.z, p.dir, { hold: t > 2 ? TB : null }); K.light(p.x, 1.2, p.z + 1.1, 3, [1, .94, .86], .55); K.tell('Artık çalışanım.', 3.9, 2.6, 2.6, 3.95, t, SAY.kl, 1.45); return { amb: TUN, set: 'arka' }; } },

  { t: [8, 12], cam: [[0, 2.9, .8, 2.5, 5, 29, 3], [.8, 3.1, .8, 2.4, 4.8, 28, 0], [1.6, 6.4, .8, 2.4, 4.9, 28, 0], [2.6, 10, .8, 2.4, 4.8, 28, 0], [4, 10.4, .8, 2.4, 4.2, 27, 0]], draw(K, t) {   // üç kapı
    hol(K); const p = at([[0, 1.6, 2.6, 'e'], [.3, 2.5, 2.05, 'n'], [.95, 2.5, 2.05, 'n'], [1.3, 6.5, 2.05, 'n'], [1.95, 6.5, 2.05, 'n'], [2.3, 10.5, 2.05, 'n'], [2.9, 10.5, 2.05, 'n'], [2.95, 10.5, 2.1, 's'], [9, 10.5, 2.1, 's']], t); if (t > .3 && t < .35) p.dir = 'n';
    klon(K, p.x, p.z, p.dir, { hold: TB }); K.light(p.x, 1.2, p.z + 1.1, 3, [1, .96, .9], .25); K.tell('Hangi iş, bilmiyorum.', 10.5, 2.1, 2.95, 3.97, t, SAY.kl, 1.45); return { amb: HALL, set: 'hol' }; } },

  { t: [12, 14], cam: [[0, 7, .8, 2.6, 4.4, 28, 3], [2, 7.1, .75, 2.2, 3.6, 26, 0]], draw(K, t) {   // kabloları kurcalar
    arka(K, { lv: .6 }); K.bb('alet', 8.3, 2.3, { s: .8 }); K.shadow(8.3, 2.3, .25, .7); klon(K, 7.25, 2, 'n', { rot: Math.sin(K.rt * TAU * 2) * .03 }); K.light(7.3, 1.2, 3.2, 3, [1, .94, .86], .6); for (const a of [.5, 1, 1.5, 1.75]) K.burst(7.5, .62, 1.96, t - a, 8, [1, .85, .4], 1.6, a * 8, .02);
    return { amb: TUN, set: 'arka', punch: hit(t, 0) * 1.2, flash: hit(t, 0, 9) * .15 }; } },
  { t: [14, 16], cam: [[0, 7.2, .75, 2.3, 3.8, 26, 0], [1.2, 7.4, .75, 2.5, 4.4, 28, 0], [2, 8, .5, 3, 4.6, 32, 0]], draw(K, t) {   // çarpılma
    const z = t < 1.2, th = ss(1.2, 1.65, t); arka(K, { lv: z ? .15 : .5 }); K.shadow(8.3, 2.3, .25, .7); K.bb('alet', 8.3, 2.3, { s: .8 });
    if (z) { const fr = K.calm ? 0 : Math.floor(t * 7) % 3; K.actor('sok' + fr, 7.25, 2.05, 's', { shake: .09, e: .12 }); arcs(K, [7.75, .62, 1.95], [7.25, .65, 2.12], 4); K.light(7.4, .8, 2.7, 5, VOLT, .75); K.glow(7.35, .65, 2.1, .9, VOLT, .14); K.tell('BZZZZT!', 7.25, 2.05, .05, 1.15, t, '#bfe0ff', 1.45); }
    else lie(K, 'klon', lerp(7.25, 8, th), lerp(2.05, 3.2, th), th, { y: Math.sin(th * Math.PI) * .45, skin: 'asi', tint: [.55, .52, .5] }); K.light(8, 1.2, 4, 3, [1, .94, .86], .5); return { amb: TUN, set: 'arka', shake: z ? .5 : hit(t, 1.65, 6) * .4, punch: hit(t, 0) }; } },
  { t: [16, 18], cam: [[0, 7.9, .4, 3.1, 3.8, 34, 0], [2, 7.8, .4, 3.1, 3.3, 34, 0]], draw(K, t) {   // yerde, dumanı tüterek
    arka(K, { lv: .5 }); K.shadow(8.3, 2.3, .25, .7); K.bb('alet', 8.3, 2.3, { s: .8 }); lie(K, 'klon', 8, 3.2, 1, { tint: mix3([.55, .52, .5], [.8, .78, .77], t / 2), e: .3 }); for (let i = 0; i < 9; i++) { const u = (K.rt * .5 + i / 9) % 1; K.bit(7.6 + (i % 5) * .17 + Math.sin(K.rt + i) * .05, .45 + u * .8, 3.22, .02 + u * .05, [.5, .5, .52], .35 * (1 - u)); }
    K.light(7.9, 1.2, 4.1, 3.4, [1, .94, .86], 1); K.tell('Eldiven lazım.', 7.5, 3.2, .4, 1.9, t, SAY.kl, .75); return { amb: TUN, set: 'arka' }; } },

  { t: [18, 21], cam: [[0, 15.8, .8, 2.6, 5.4, 30, 3], [1, 16, .85, 2.3, 4.5, 28, 0], [2.4, 16.1, .8, 2.3, 4.5, 28, 0], [3, 16.2, .7, 2.5, 5, 30, 0]], draw(K, t) {   // otomatı sallar
    const sw = [1, 1.5, 2, 2.5].reduce((a, b) => a + (t > b ? Math.sin((t - b) * 26) * Math.exp(-(t - b) * 5) * .1 : 0), 0), u = clamp((t - 2.6) / .4), pr = [1, 1.5, 2, 2.5].reduce((a, b) => a + hit(t, b, 6), 0); koridor(K, { tilt: .05 * ss(2, 2.6, t) + 1.4 * u * u * u, sway: sw });
    klon(K, lerp(15, 15.6, ss(.8, 1, t)), 2.25, t < .85 ? 'n' : t > 2.7 ? 's' : 'e', { shake: pr * .05, hold: TB, rot: -pr * .06 }); K.light(15.6, 1.2, 3.4, 3, [1, .96, .9], .5); K.tell('Param yok.', 15, 2.25, .1, .95, t, SAY.kl, 1.45); K.tell('!', 15.6, 2.25, 2.68, 3, t, '#ffffff', 1.45); return { amb: HALL, set: 'corr', shake: pr * .12 }; } },
  { t: [21, 24], cam: [[0, 16, .4, 2.6, 4.6, 33, 0], [.8, 15.6, .35, 2.7, 4.6, 33, 0], [3, 15.2, .35, 2.75, 3.7, 33, 0]], draw(K, t) {   // altında kalır, kolayı alır
    koridor(K, { tilt: 1.57 }); lie(K, 'klon', 15.6, 2.3, 1, { shake: hit(t, 0, 5) * .08, skin: 'asi' }); K.shadow(16.9, 3.3, .25, .7); K.bb('alet', 16.9, 3.3, { s: .8 }); K.burst(16.4, .1, 2.7, t, 50, [.7, .68, .66], 3.6, 9, .045, 1);
    const r = 1 - (1 - clamp((t - .5) / .9)) ** 2, x = lerp(16.2, 14.75, r); if (t > .5) { K.shadow(x, 2.95, .13, .6); K.bb('kutu', x, 2.96, { y: .02, s: .62, rot: r * 7.85, pivot: .12, e: .3 }); } K.light(15.2, 1.2, 3.6, 3, [1, .96, .9], .6); K.tell('Değdi.', 15.1, 2.4, 1.5, 2.9, t, SAY.kl, .9);
    return { amb: HALL, set: 'corr', shake: hit(t, 0, 5) * 1.3, punch: hit(t, 0) * 1.5, flash: hit(t, 0, 9) * .2 }; } },

  { t: [24, 27], cam: [[0, 4.8, .8, 2.4, 4.4, 28, 3], [1.3, 5, .8, 2.4, 4.3, 28, 0], [1.9, 6.2, .8, 2.6, 5.4, 30, 0], [3, 5.6, .8, 2.5, 5, 29, 0]], draw(K, t) {   // sarı eldiven
    const cl = t > 2.55; koridor(K, { tilt: 1.57, open: !cl, dsh: hit(t, 2.55, 8) }); K.shadow(3.6, 2.3, .25, .7); K.bb('alet', 3.6, 2.3, { s: .8 });
    const p = at([[0, 4.05, 2.3, 'e'], [.8, 4.05, 2.3, 'e'], [1, 4.75, 2.3, 's'], [1.02, 4.75, 2.3, 's'], [1.75, 4.75, 2.3, 's'], [1.8, 4.75, 2.3, 'e'], [2.05, 4.75, 2.3, 'e'], [2.4, 4.68, 1.5, 's'], [9, 4.68, 1.5, 's']], t); if (!cl) klon(K, p.x, p.z, t > 2.05 ? 's' : p.dir, {}); if (t < .85) K.bb('eldiven', lerp(4.75, 4.32, ss(.35, .8, t)), lerp(1.6, 2.34, ss(.35, .8, t)), { y: lerp(.5, .42, ss(.35, .8, t)), s: .6, e: .45 });
    if (t > 1.6) { const g = at([[1.6, 9.6, 2.6, 'w'], [2.9, 6.6, 2.5, 'w'], [9, 6.6, 2.5, 'w']], t); K.actor('guv', g.x, g.z, 'w', { rot: .05, foot: 1 }); K.tell('Dur!', g.x, g.z, 1.7, 2.6, t, SAY.guv, 1.45); }
    K.light(p.x, 1.2, 3.4, 3, [1, .96, .9], .55); K.tell('Ödünç.', 4.75, 2.3, 1.02, 1.75, t, SAY.kl, 1.45); K.tell('!', p.x, p.z, 1.8, 2.35, t, '#ffffff', 1.4); return { amb: HALL, set: 'corr' }; } },
  { t: [27, 31], cam: [[0, 5.5, .8, 2.4, 4.6, 28, 0], [1.4, 5.3, .8, 2.3, 4.1, 27, 0], [4, 5.2, .8, 2.3, 3.8, 26, 0]], draw(K, t) {   // hapşırık
    const n = hit(t, 1.5, 5); koridor(K, { tilt: 1.57, dsh: n * 2 }); K.shadow(3.6, 2.3, .25, .7); K.bb('alet', 3.6, 2.3, { s: .8 }); K.actor('guv', 5.95, 2.3, t < .5 ? 'w' : t < 1 ? 'e' : t < 1.75 ? 's' : 'w', {}); K.light(5.4, 1.2, 3.4, 3.2, [1, .96, .9], .6);
    K.tell('Nereye gitti?', 5.95, 2.3, .25, 1.35, t, SAY.guv, 1.45); K.tell('HAPŞU!', 3.55, 1.45, 1.5, 2.1, t, SAY.kl, 1.2); K.tell('Çok yaşa.', 5.95, 2.3, 2.15, 2.95, t, SAY.guv, 1.45); K.tell('Sağ ol.', 3.6, 1.45, 3, 3.7, t, SAY.kl, 1.2); K.tell('!', 5.95, 2.3, 3.6, 3.98, t, '#ffffff', 1.45); return { amb: HALL, set: 'corr', shake: n * .25 }; } },

  { t: [31, 33.5], cam: [[0, 7, .8, 2.5, 4.4, 28, 2], [1.5, 7.2, .75, 2.2, 3.8, 26, 0], [2.5, 7.4, .75, 1.9, 3.8, 26, 0]], draw(K, t) {   // aynı kapı, bu kez eldivenle
    const dr = ss(1.5, 1.85, t); K.door = dr; arka(K, { lv: .6, door: dr }); const p = at([[0, 7.25, 2, 'n'], [1.9, 7.25, 2, 'n'], [2.4, 7.5, .9, 'n'], [9, 7.5, .9, 'n']], t); klon(K, p.x, p.z, 'n', {}); K.light(7.3, 1.2, 3.2, 3, [1, .94, .86], .6); if (t < 1.4) { arcs(K, [7.75, .62, 1.95], [7.45, .5, 2.04], 2, .014); K.light(7.6, .7, 2.4, 2.4, VOLT, .8); }
    K.tell('Hah.', p.x, 2, .5, 1.3, t, SAY.kl, 1.45); return { amb: TUN, set: 'arka', punch: hit(t, 1.5) * .5 }; } },
  { t: [33.5, 37], cam: [[0, 3, .8, 2.5, 5.4, 32, 2], [1.4, 3, .8, 2.3, 4.5, 29, 0], [3.5, 3, .8, 2.3, 4, 28, 0]], draw(K, t) {   // süpürge dolabı
    drawSet(K, SETS.kiler, { lamps: [[3, .8, [1, .9, .7]]] }); K.prop('kova', 1.6, 1.8, { s: 1.05 }); K.bb('paspas', 2.15, 1.25, { s: 1.1, rot: .1 }); K.prop('copt', 4.4, 1.6, {}); K.prop('copt', 3.8, 1.45, { s: .85 }); K.prop('crate', 4.4, 3.2, { s: .9 });
    const p = at([[0, 3, 3.6, 'n'], [.35, 3, 2.5, 'n'], [.6, 3, 2.5, 'w'], [9, 3, 2.5, 's']], t); klon(K, p.x, p.z, t < .5 ? 'n' : t < .95 ? 'w' : t < 1.35 ? 'e' : 's', {}); K.light(3, 1.2, 3.6, 3, [1, .92, .8], .5); K.tell('Güzel oda.', 3, 2.5, 1.45, 3.3, t, SAY.kl, 1.45); return { amb: TUN, set: 'kiler' }; } },

  { t: [37, 44], cam: [[0, 11.9, .8, 3, 5.6, 30, 4], [2.5, 12.1, .7, 2.8, 4.4, 26, 0], [7, 12.1, .7, 2.8, 3.8, 24, 0]], draw(K, t) {   // arkadaş
    arka(K, { lv: .25 }); const b = Math.sin(t * 2.2) * .008; klon(K, 11.45, 3.15, 'e', { sy: .84 + b }); K.actor('ark', 13.35, 3.15, 'w', { sy: .84 - b }); const u = ss(3.2, 3.6, t), dr = inR(t, 3.8, 4.4) ? .16 : 0; K.bb('kutu', lerp(11.74, 13.06, u), 3.2, { y: .3 + Math.sin(u * Math.PI) * .25 + dr, s: .5, e: .3 }); K.light(12.3, 1.2, 4.4, 3.4, [1, .9, .78], .45);
    K.tell('Adın ne?', 13.35, 3.15, .4, 1.3, t, SAY.ark, 1.25); K.tell('Asistan.', 11.45, 3.15, 1.35, 2.2, t, SAY.kl, 1.25); K.tell('Benim de!', 13.35, 3.15, 2.25, 3.2, t, SAY.ark, 1.25); K.tell('Boynun kanıyor.', 13.1, 3.15, 4.4, 5.5, t, SAY.ark, 1.25); K.tell('Hep kanar.', 11.45, 3.15, 5.55, 6.85, t, SAY.kl, 1.25); return { amb: GEC, set: 'arka' }; } },
  { t: [44, 50], cam: [[0, 12.1, .7, 2.8, 3.8, 24, 0], [1.6, 11.9, .7, 2.9, 3.7, 24, 2], [3.4, 11.8, .5, 3, 4, 29, 0], [6, 11.8, .5, 3, 4.6, 31, 0]], draw(K, t) {   // başım dönüyor
    const fl = ss(2.3, 3.4, t), sw = Math.sin(t * 2.6) * .07 * ss(.2, .8, t) * (1 - fl); arka(K, { lv: .22 * (1 - ss(3, 5, t) * .5), fen: 1 - ss(3.6, 6, t) * .35 });
    klon(K, 11.45, 3.15, fl > .5 ? 's' : t > .5 ? 's' : 'e', { sy: lerp(.84, 1, fl), rot: sw + fl * 1.57, pivot: fl ? lerp(.55, .33, fl) : undefined, foot: fl ? 0 : 1, noShadow: fl > .5, neck: fl > .5 ? .35 : .6 }); K.actor('ark', 13.35, 3.15, 'w', { sy: .84 }); K.shadow(12.9, 3.5, .13, .6); K.bb('kutu', 12.9, 3.5, { s: .5, e: .2 }); K.light(12, 1.2, 4.4, 3.4, [1, .9, .78], .45);
    K.tell('Başım dönüyor.', 11.45, 3.15, .6, 2.3, t, SAY.kl, 1.3); K.tell('İyi geceler.', 13.35, 3.15, 4.1, 5.8, t, SAY.ark, 1.25); return { amb: GEC, set: 'arka' }; } },
  { t: [50, 54], freeze: [.6, 3.1], boom: .3, end: ['ÖLDÜ', 'Bir gün yaşadı. Dolu doluydu.'], cam: [[0, 11.6, .3, 3.1, 3.7, 32, 0], [.6, 11.5, .3, 3.1, 3.4, 32, 0], [1.2, 11.5, .3, 3.1, 3.4, 32, 0]], draw(K, t) {   // kıpkırmızı atkı
    arka(K, { lv: .11, fen: .65 }); klon(K, 11.45, 3.15, 's', { rot: 1.57, pivot: .33, foot: 0, noShadow: 1, dry: 1 }); K.actor('ark', 13.35, 3.15, 'w', { sy: .84 }); K.light(11.6, 1.2, 4.3, 3, [1, .9, .8], .6); return { amb: GEC, set: 'arka' }; } },

  { t: [54, 60], cam: [[0, 2.6, .9, 2, 4.7, 24, 2], [1.6, 2.9, .9, 2, 4.6, 24, 0], [4, 3.6, .85, 2.2, 5, 26, -2]], draw(K, t) {   // Joseph'in duvarı: onun çivisi bile yok
    room(K, t, { pod: 'B', podI: .35, scarves: 1, lamp: .5, desk: .5 }); duvar(K, 8); K.light(3, 1.3, 2.5, 4, [1, .86, .78], .7); K.actor('joe', lerp(1.7, 4.2, ss(.1, 1.4, t)), 2.6, t < 1.75 ? 'n' : 's', { sc: 0, shake: .05, foot: 1 }); K.light(3.4, 1.2, 3.8, 3, [1, .92, .86], .45);
    K.tell('Bir, iki... sekiz.', 4.3, 2.6, .3, 1.7, t, COL.joe, 1.4); K.tell('Eksik yok.', 4.2, 2.6, 1.8, 3, t, COL.joe, 1.4); return { amb: [.3, .27, .34], set: 'room', fade: ss(0, .25, t) * (1 - ss(2.9, 3.3, t)) }; } },
];
