'use strict';
/* Klon 10: Kaptan. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. COUNT: bomba sayacı (film sn, sayaç; kesmelerde atlar). */
const DUR = 54, BEAT = .5, PULSE = [12, 21], TITLE = [52.8, 'KAPTAN', "Joseph Warton'ın klonları"];
const CAPS = [[.3, 1.45, 'Klon 10, kaptan oldu.'], [50, 52.3, 'Korktu. Yine de gitti.']];
const CARDS = [[12, 'KLON 10', 'KAPTAN']];
const COUNT = [[25.6, 20], [30, 14], [34, 8], [37, 3], [39, 1]], ARM = 25.6, BOOM = 39.9;

{                                                                             // bombanın durduğu liman; kapsülün içi
  SETS.liman = mkSet(['###NNNNN#NNNN#D#NNN#', ...Array(4).fill('#kkkkkkkkkkkkkkkkkk#'), 'LLLLLLLLLLLLLLLLLLLL']);
  SETS.kapsul = mkSet(['RRRNNNRRR', ...Array(3).fill('RdddddddR'), 'LLLLLLLLL']);
}
const SAY = { kap: '#a9c8ff', pal: '#ffd84a', op: '#ff4a3f', tel: '#8dffb0' }, RED = [1, .12, .08], HOT = [1, .8, .45];
const crewHud = (K) => K.hud.push(['MÜRETTEBAT: 30', '#a9c8ff']);
function timer(K) {                                                          // sayaç kutusu
  const T = K.rt; if (T < ARM) return; let c = COUNT[0]; for (const v of COUNT) if (T >= v[0]) c = v; const n = Math.max(0, Math.ceil(c[1] - (T - c[0]))); K.hud.push(['00:' + String(n).padStart(2, '0'), '#ff3b30']);
}
const lie = (K, n, x, z, s = 1, o = {}) => K.actor(n, x, z, 's', { rot: -1.57 * s, pivot: .3, noShadow: 1, ...o });
function fall(K, skin, x, z, b, s = 1, o = {}) {                              // devrilir; b: vuruştan beri geçen süre
  const f = clamp(b / .5), g = f * f; K.pool(x + s, z + .1, ss(.35, 1.1, b), o.pool || 1);
  K.actor(skin, x + s * .85 * f, z, 's', { rot: -1.57 * s * g, pivot: lerp(.6, .3, g), noShadow: g > .9, y: Math.sin(f * Math.PI) * .12, e: o.e });
}
function bolt(K, x0, x1, y, z, d) {                                            // kaptanın lazeri: d ateşten beri, x0 namlu, x1 hedef
  const L = Math.abs(x1 - x0) / 26; if (d < 0) return; if (d < .09) { K.light(x0, y, z + .5, 4, RED, 1.6); K.glow(x0, y, z + .03, .35, RED, .8); }
  if (d < L) { const x = lerp(x0, x1, d / L); K.bb('laser', x, z, { y: y - .3, rot: Math.PI / 2, s: .9, e: 1 }, 2); K.light(x, y, z + .4, 2.8, RED, 1.1); } else { K.burst(x1, y, z + .05, d - L, 16, [1, .5, .3], 2.6, x1 * 7, .028); K.burst(x1, y, z + .04, d - L, 14, [.8, .04, .06], 2.2, x1 * 5, .035, 1); if (d < L + .1) K.light(x1, y, z + .5, 4, [1, .4, .25], 1.6); }
}
function smg(K, x, y, z, s, d, X) {                                            // ajanın tüfeği: namlu alevi, iz, kovan
  if (d < 0) return; if (d < .07) { K.bb('muzzle', x + s * .1, z + .06, { y: y - .1, s: .9, e: 1 }, 2); K.light(x + s * .3, y, z + .4, 5, HOT, 1.6); K.spark(lerp(x + s * .2, X, clamp(d / .05)), y + .06, z + .02, .24, [1, .85, .4], 1, 1, .02); }
  const u = Math.min(d, .5); K.bb('white', x - s * (.1 + u), z + .12 + u * .4, { y: Math.max(.01, y + u * 1.6 - 5 * u * u), s: .13, tint: [.95, .7, .25], rot: u * 14 });
}
const diskIn = (K, x, z, y = .34, o = {}) => { K.bb('disk', x, z, { y, s: .62, e: .5, ...o }); K.light(x, y + .2, z + .4, 1.6, [.4, 1, .55], .35); };

/* ---- mekanlar ---- */
const CREW = [['dok', 10.3, 3.1, 'w'], ['muh', 11.2, 3.6, 'w'], ['kar', 10.4, 4.5, 'w'], ['pal', 11.7, 4.4, 'w']];
function liman(K, o = {}) {                                                   // bomba limanda, kapsül kapısı x=14
  const a = o.alarm ?? 1, p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU);
  drawSet(K, SETS.liman, { doors: { 14: o.door || 0 }, doorSprs: { 14: 'doorPod' }, doorCol: [.1, .11, .14], lamps: [[2, .55], [8.5, .7], [15.5, .8]].map(([x, v]) => [x, v * (o.lamp ?? 1)]) });
  for (let x = 13; x < 16; x++) K.flat('hazard', x, 1, x + 1, 2, .004, {}); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 18.4, 1.5); K.bb('posNT', 15.5, 1.03, { y: .4 }); K.bb('intercom', 13.5, 1.03, { y: .55 });
  for (const x of [8.5, 13.5]) { K.bb('fireOn', x, 1.02, { y: x > 9 ? .95 : .55, s: x > 9 ? .7 : 1 }); K.light(x, .9, 1.8, 7, [1, .1, .06], a * (.25 + .5 * p)); }
}
function bomb(K, x, z, st, o = {}) {                                          // st: 0 kurulmamış, 1 sayıyor, 2 paneli kırık
  const bl = st && (K.calm || K.rt % .5 < .25) ? 1 : 0; K.shadow(x, z, .75, .8); K.bb(['nuke0', 'nuke1', 'nuke1x'][st], x, z, { s: 1.35, tint: [1.1, 1.1, 1.1], e: .15, ...o });
  if (st) K.light(x, .7, z + .7, 3.2, RED, .5 + bl * .9); if (st === 2) for (let i = 0; i < 3; i++) { const s = Math.floor(K.rt * 7) + i * 17; if (hash(s, 4) > .55) K.burst(x + .05, .42, z + .06, (K.rt * 7) % 1 / 7 + .02, 5, [1, .85, .4], 1.8, s, .02); }
  if (st === 2) for (let i = 0; i < 5; i++) { const u = (K.rt * .5 + i / 5) % 1; K.bit(x + .05 + Math.sin(i * 3 + u * 4) * .12, .5 + u * .9, z + .03, .05 + u * .09, [.16, .15, .17], .45 * (1 - u)); }
}

/* ---- köprüdeki çatışma, film saniyesiyle ---- */
const SHOTS = [[13, 4.2], [15, 4.9], [16.5, 3.6]], OPS = [['A', 13, [[11.6, 2.5, 1.3, 's'], [12.5, 4.3, 3.1, 'e'], [18, 4.3, 3.1, 'e']]], ['B', 15, [[12.2, 2.5, 1.3, 's'], [13.4, 3.4, 4.3, 'e'], [14.3, 5, 4.3, 'e'], [18, 5, 4.3, 'e']]], ['C', 99, [[13.6, 2.5, 1.3, 's'], [14.5, 3.7, 2.4, 'e'], [17, 3.7, 2.4, 'e'], [17.5, 2.5, 1.7, 'n'], [17.75, 2.5, .9, 'n']]]];
const CAPP = [[12, 8.8, 3.7, 'w'], [14, 8.8, 3.7, 'w'], [14.5, 8.3, 4.2, 'w'], [16, 8.3, 4.2, 'w'], [16.4, 8, 3, 'w'], [17.3, 8, 3, 'w'], [18.4, 3.6, 2.6, 'w']];
const OPF = [[12.55, 0], [12.7, 0], [12.85, 0], [14.4, 1], [14.55, 1], [14.7, 1], [15.5, 2], [15.65, 2], [15.8, 2], [15.95, 2], [16.8, 2]];
function battle(K, T) {
  K.door = 1; bridge(K, T, 1); const c = at(CAPP, T), kz = [3.1, 4.3, 2.4]; crewHud(K);
  for (const [n, x, z, d] of CREW) K.actor(n, x, z + .1, d, { shake: .06, seed: x, y: 0, sy: .82, hold: n === 'pal' ? ['horn_r'] : null });
  const kick = OPF.reduce((a, [f]) => a + hit(T, f, 14), 0), ck = SHOTS.reduce((a, [f]) => a + hit(T, f, 12), 0);
  OPS.forEach(([id, die, P], i) => { if (T < P[0][0] || (i === 2 && T > 17.75)) return; const o = at(P, T); if (T < die + .16) { K.actor('op', o.x - OPF.reduce((a, [f, j]) => a + (j === i ? hit(T, f, 14) : 0), 0) * .05, o.z, o.dir, { e: .3, hold: ['c20_r'], foot: 1 }); K.light(o.x + .2, .9, o.z + .7, 2.2, [1, .5, .45], .4); } else fall(K, 'op', o.x, kz[i], T - die - .16, -1, { pool: 1 + i * 2, e: .3 }); });
  for (const [f, i] of OPF) { const o = at(OPS[i][2], f), y = .5; smg(K, o.x + .5, y, o.z + .05, 1, T - f, c.x + (hash(f, 3) > .5 ? 3 : 1.4)); K.burst(12 + hash(f, 5), 1, 1.1, T - f - .05, 6, [1, .8, .4], 2, f * 9, .022); }
  SHOTS.forEach(([f, X], i) => { const q = at(CAPP, f); if (i < 2) bolt(K, q.x - .55, X + .1, .55, q.z + .05, T - f); else bolt(K, q.x - .55, 2.1, .7, 2.9, T - f); });
  K.actor('kap', c.x + ck * .05, c.z, c.dir, { sc: .18 + (T - 12) * .03, hold: ['las_r'], rot: -ck * .1, foot: 1 }); diskIn(K, c.x + .16, c.z + .03, .3, { s: .5 }); K.light(c.x, 1.2, c.z + 1.1, 3.4, [1, .94, .88], .7);
  return { c, k: kick * .25 + ck };
}

/* ---- limandaki takip ve bomba, film saniyesiyle ---- */
const BX = 11.3, BZ = 2.55, SX = 7.7;                                         // bomba, kabuğun yeri
const OPR = [[18, 4.4, 3.1, 'e'], [20.4, 10.05, 3.05, 'e'], [20.9, 10.05, 3.05, 'w'], [23.3, 10.05, 3.05, 'w'], [25, 10.05, 3.05, 's'], [25.1, 10.35, 2.95, 'e'], [40, 10.35, 2.95, 'e']];
const LAS = [27, 27.5, 28.5], SMASH = 28.2;
function peel(K, T) { const a = 19.9, u = clamp((T - a) / .7); if (T < a) return; K.bb('kabuk', lerp(6, SX + .1, u), lerp(2, 3.15, u), { y: Math.sin(u * Math.PI) * .7 + (u < 1 ? .5 * (1 - u) : 0), s: .85, rot: u < 1 ? u * 9 : 0, e: .3 }); }
function bombay(K, T) {                                                       // 25-34: ajan bombayı kurar, paneli kırar
  liman(K); const st = T < ARM ? 0 : T < SMASH ? 1 : 2, up = ss(26, 26.6, T), cx = at([[25, 7.1, 3.3], [26.6, 7.1, 3.3], [27, 8, 3.3], [28.7, 8, 3.3], [29.1, 10.4, 3.5], [40, 10.4, 3.5]], T), ck = LAS.reduce((a, f) => a + hit(T, f, 12), 0); bomb(K, BX, BZ, st, { rot: hit(T, SMASH, 9) * -.05 });
  K.bb('kabuk', 5.9, 3.75, { s: .85 }); K.bb('hat', 6.1, 4.1, { s: 1 }); K.actor('pal', T > 29.5 ? 9 : 5.6, 2.1, 'e', { hold: ['horn_r'], shake: .05 });
  const od = 28.62, o = at(OPR, T), sw = ss(27.75, 28.1, T) * .3 - ss(28.12, SMASH, T) * .75 + ss(28.3, 28.5, T) * .45;
  if (T < od) K.actor('op', o.x, o.z, o.dir, { e: .3, hold: ['c20_r', ...(T > 27.7 ? ['c20_l'] : [])], rot: sw + (hit(T, 27.1, 8) + hit(T, 27.6, 8)) * -.12, foot: 1 }); else fall(K, 'op', o.x, o.z - .55, T - od, -1, { pool: 3, e: .3 });
  if (T < 25.35) diskIn(K, 10.35, 3.12, lerp(.06, .4, ss(25, 25.2, T))); else if (T < ARM) diskIn(K, lerp(10.5, 11.2, ss(25.35, 25.55, T)), 3, .42);
  LAS.forEach((f) => bolt(K, 8.55, 10.3, .55, 3.35, T - f)); K.burst(BX + .05, .5, BZ + .1, T - SMASH, 60, [1, .8, .4], 3.6, 31, .028); K.burst(BX + .05, .5, BZ + .1, T - SMASH, 14, [.3, .3, .34], 2.6, 32, .045, 1);
  if (T < 30) {
    if (T < 26.6) K.actor('kab', cx.x, cx.z, up > .5 ? 'e' : 's', { sc: .42, rot: 1.57 * (1 - up), pivot: lerp(.3, .6, up), noShadow: up < .5, hold: up > .5 ? ['las_r'] : null }); else K.actor('kab', cx.x - ck * .04, cx.z, T > 29.3 ? 's' : 'e', { sc: .45, hold: T < 28.8 ? ['las_r'] : null, rot: ck * .1, foot: 1 });
    if (T > 29.1) diskIn(K, cx.x + .2, cx.z + .05, .42 - .12 * ss(29.7, 30, T));
  }
  if (T < 28.2 && up > .3) K.light(cx.x, 1.2, cx.z + 1.1, 3.2, [1, .94, .88], .6); return ck;
}

/* ---- sahneler ---- */
const wallScarves = (K, n) => { for (let i = 0; i < n; i++) K.bb('hang' + i, 1.23 + i * .385, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 }); };
const FILM = [
  { t: [0, 4], cam: [[0, 3.6, .8, 2.6, 6.2, 31, 4], [1.5, 3.5, .8, 2.4, 5, 29, 0], [4, 4, .8, 2.6, 4.5, 28, -2]], draw(K, t) {           // dokuz atkı
    room(K, t, { pod: 'B', scarves: 1, lamp: .5, desk: .6, podI: .5 }); wallScarves(K, 9); K.light(2.8, 1.3, 2.5, 4, [1, .86, .78], .7); K.light(4, 1.2, 4.2, 3.6, [1, .94, .88], .6);
    const d = t < 1.25 ? 'n' : 'e'; K.actor('kap', 3.4, 2.7, d, { sc: 0 }); K.actor('joe', 5, 2.9, 'w', { sc: 0, shake: .05 + (t > 2.7 ? .03 : 0), seed: 4 });
    K.tell('Dokuz atkı. Onuncusu benim.', 3.6, 2.7, 1.4, 2.7, t, SAY.kap, 1.5); K.tell('B-biliyor musun?', 5, 2.9, 2.8, 3.9, t, COL.joe, 1.45); return { amb: [.3, .27, .34], set: 'room' }; } },

  { t: [4, 8], cam: [[0, 8.6, .8, 3.4, 8.6, 33, -4], [1.4, 8.5, .8, 3.1, 6.2, 31, 0], [4, 8.5, .85, 2.8, 4.2, 28, 2]], draw(K, t) {     // koltuk
    bridge(K, t, 0); const p = at([[0, 6.2, 3.6, 'e'], [.9, 7.7, 2.9, 'e'], [2.7, 7.7, 2.9, 'e'], [3.1, 8.5, 2.62, 's'], [9, 8.5, 2.62, 's']], t); K.actor('kap', p.x, p.z, p.dir, { sc: .04, y: ss(2.9, 3.1, t) * .08 }); diskIn(K, p.x + .24, p.z + .04, .32 + ss(2.9, 3.1, t) * .08, { s: .5 }); K.light(p.x, 1.2, p.z + 1.3, 3.6, [1, .94, .88], .65);
    for (const [n, x, z, d] of [['dok', 5.4, 2.35, 'n'], ['muh', 11.7, 2.35, 'n'], ['kar', 13, 3.6, 'w'], ['pal', 11, 3.9, 'w']]) K.actor(n, x, z, d, { y: n === 'pal' ? Math.abs(Math.sin(t * 5)) * .03 : 0 }); K.bb('muz', 10.72, 3.94, { y: .46 - Math.max(0, Math.sin(t * 5)) * -.08, s: .6, e: .2 });
    K.tell('Dördüncümüz burada öldü.', p.x, p.z, 1, 2.7, t, SAY.kap, 1.5); K.tell('Rahat koltuk.', p.x, p.z, 3.05, 3.9, t, SAY.kap, 1.55); crewHud(K); return { amb: [.34, .33, .42], set: 'bridge' }; } },

  { t: [8, 12], cam: [[0, 8.6, .8, 2.9, 5, 30, 3], [1.2, 9.6, .8, 3.6, 6.4, 33, 0], [2.6, 8.4, .8, 3.4, 7.2, 32, 0], [3.1, 4.6, .8, 2.8, 6.6, 31, 0], [4, 4, .8, 2.8, 5.8, 31, -3]], draw(K, t) {   // nükleer alarm
    const op = t > 3 ? 1 : 0, B = 3; K.door = op; bridge(K, t, ss(0, .1, t)); const u = ss(.9, 1.5, t), p = at([[0, 8.5, 2.62, 's'], [.8, 8.5, 2.62, 's'], [1.4, 8.8, 3.7, 'w'], [9, 8.8, 3.7, 'w']], t);
    const from = { dok: [5.4, 2.35], muh: [11.7, 2.35], kar: [13, 3.6], pal: [11, 3.9] }; for (const [n, x, z] of CREW) { const [a, b] = from[n], q = at([[0, a, b, 's'], [1.5, a, b, 's'], [2.3, x, z + .1, 'w'], [9, x, z + .1, 'w']], t); K.actor(n, q.x, q.z, q.dir, { shake: .05, seed: x, sy: 1 - .18 * ss(2.3, 2.6, t) }); }
    K.actor('kap', p.x, p.z, p.dir, { sc: .1, hold: t > 1.4 ? ['las_r'] : null }); diskIn(K, p.x + (t > .8 ? .16 : .24), p.z + .04, .32, { s: .5 }); K.light(p.x, 1.2, p.z + 1.1, 3.4, [1, .94, .88], .6);
    if (t > B) { const d = t - B, f = Math.min(8, Math.floor(d * 14)); if (d < .6) K.bb('boom' + Math.min(f, 5), 2.5, 1.3, { s: .8, e: .45, a: .9, y: 0 }); K.light(2.5, .8, 2, 8, [1, .6, .25], 1.2 * hit(t, B, 3)); K.burst(2.5, .7, 1.3, d, 50, [1, .7, .35], 4.4, 6, .035); K.burst(2.5, .7, 1.3, d, 26, [.2, .28, .42], 3.6, 8, .06, 1); for (let i = 0; i < 9; i++) { const a = clamp(d * 1.2 - i * .05); if (a > 0) K.bit(2.2 + hash(i, 2) * .8 + Math.sin(i + t) * .2, .3 + a * 1.1, 1.35 + i * .02, .12 + a * .16, [.2, .19, .22], .5 * (1 - a * .7)); } }
    K.tell('Arkama geçin.', p.x, p.z, 1.5, 2.8, t, SAY.kap, 1.5); K.tell('!', 11, 3.9, .1, .8, t, SAY.pal, 1.4); crewHud(K); return { amb: [.33, .27, .34], set: 'bridge', shake: hit(t, B, 3) * 1.4 + .05, punch: hit(t, 0, 5) * .5 + hit(t, B) * 1.6, flash: hit(t, B, 9) * .35 }; } },

  { t: [12, 14], cam: [[0, 8, .8, 3.5, 6.2, 31, -4], [.8, 7.2, .8, 3.5, 7.4, 31, 0], [2, 6.4, .8, 3.5, 6.8, 31, 2]], draw(K, t) {
    const { k } = battle(K, K.rt); return { amb: [.36, .3, .37], set: 'bridge', shake: k * .5, punch: k, flash: hit(t, 0, 9) * .2 + hit(t, 1, 12) * .1 }; } },
  { t: [14, 16], cam: [[0, 6.6, .8, 3.7, 7.4, 31, 4], [1.1, 7.4, .8, 3.7, 7, 31, 0], [2, 9, .75, 3.8, 5.4, 30, 0]], draw(K, t) {
    const { c, k } = battle(K, K.rt); K.tell('İki.', c.x, c.z, 1.25, 1.95, t, SAY.kap, 1.5); return { amb: [.36, .3, .37], set: 'bridge', shake: k * .5, punch: k }; } },
  { t: [16, 18], cam: [[0, 6.6, .8, 3, 6, 31, -3], [1.2, 5, .8, 2.8, 6.2, 31, 0], [2, 3.8, .8, 2.4, 5, 30, 3]], draw(K, t) {
    const { k } = battle(K, K.rt); K.tell('Kaçıyor!', 11.2, 3.2, 1.2, 1.95, t, '#ffffff', 1.4); K.tell('Geri çekil!', 3.7, 2.4, .75, 1.6, t, SAY.op, 1.5); return { amb: [.36, .3, .37], set: 'bridge', shake: k * .5, punch: k }; } },

  { t: [18, 21], cam: [[0, 4, .8, 3.1, 6.4, 31, 5], [1.6, 7, .8, 3, 6.6, 31, 0], [2.2, 7, .75, 2.9, 5.6, 30, 0], [3, 7.4, .6, 3, 4.6, 29, 0]], draw(K, t) {   // kovalamaca
    const T = K.rt; liman(K); bomb(K, BX, BZ, 0); const o = at(OPR, T), c = at([[18, 1.6, 3.3, 'e'], [21, SX - .05, 3.3, 'e']], T); K.actor('op', o.x, o.z, o.dir, { e: .3, hold: ['c20_r'] }); K.light(o.x, .9, o.z + .7, 2.2, [1, .5, .45], .4);
    const w = ss(19.6, 19.85, T) * .3 - ss(19.86, 19.96, T) * .6 + ss(20.1, 20.4, T) * .3; K.actor('pal', 5.6, 2.1, 'e', { hold: ['horn_r'], rot: w, foot: 1 }); if (T < 19.9) K.bb('kabuk', 5.95 - w * .8, 2.14, { y: .55 + Math.max(0, w), s: .8, e: .3 }); peel(K, T);
    K.actor('kap', c.x, c.z, 'e', { sc: .36 + t * .02, hold: ['las_r'], rot: -.07, foot: 1 }); diskIn(K, c.x - .16, c.z + .03, .34, { s: .5 }); K.light(c.x, 1.2, c.z + 1.1, 3.2, [1, .94, .88], .6);
    for (let i = 1; i < 5; i++) K.spark(c.x - .4 - i * .22, .3 + hash(Math.floor(T * 20), i) * .7, c.z, .12, [.7, .8, 1], .16, .4, .008);
    K.tell('Dur!', c.x, c.z, .3, 1.2, t, SAY.kap, 1.5); K.tell('Yakaladım seni!', 5.8, 2.1, 1.55, 2.75, t, SAY.pal, 1.5); return { amb: [.35, .3, .37], set: 'liman', shake: .12 }; } },

  { t: [21, 25], cam: [[0, 7.6, .55, 3.1, 4, 25, 0], [.9, 8, .75, 3.1, 3.9, 23, -2], [2, 9.5, .5, 3.1, 4, 27, 0], [2.6, 9.6, .7, 3, 4.2, 28, 0], [4, 9.9, .8, 3, 4.4, 28, 2]], draw(K, t) {   // muz kabuğu, ağır çekim
    liman(K); bomb(K, BX, BZ, 0); const f = clamp(t / 1.7), g = ss(0, .75, f), y = Math.sin(f * Math.PI) * .75, x = lerp(SX, 7.1, ss(.2, 1, f)); K.shadow(x, 3.3, .4, .6);
    K.actor('kab', x, 3.3, f < 1 ? 'e' : 's', { sc: .42, rot: 1.57 * g, pivot: lerp(.6, .3, g), y, noShadow: 1 });
    const h = clamp((t - .15) / 1.75); K.bb('hat', lerp(SX, 6.1, h), lerp(3.32, 4.1, h), { y: h < 1 ? 1 + Math.sin(h * Math.PI) * .55 - h : 0, rot: h < 1 ? h * 5 : 0, e: .2 }); const kp = clamp(t / 1.5); K.bb('kabuk', lerp(SX + .1, 5.9, kp), lerp(3.15, 3.75, kp), { y: Math.sin(kp * Math.PI) * .5, s: .85, rot: kp < 1 ? kp * -11 : 0, e: .3 });
    const la = clamp((t - .1) / 1.4); K.bb('caplaser', lerp(SX - .2, 6.4, la), lerp(3.4, 3.9, la), { y: Math.sin(la * Math.PI) * .6, s: .7, rot: la < 1 ? la * 8 : 0 });
    const d = clamp((t - .12) / 1.75), b2 = clamp((t - 1.87) / .3), dx = lerp(SX + .2, 9.4, d) + b2 * .35 + ss(2.17, 2.5, t) * .1, dy = d < 1 ? .5 * (1 - d) + Math.sin(d * Math.PI) * .95 : Math.sin(b2 * Math.PI) * .16; diskIn(K, dx, 3.3, .02 + dy, { s: .8, e: .8, rot: d < 1 ? d * 13 : b2 < 1 ? b2 * 6.28 + 13 : 0 }); K.light(dx, dy + .4, 3.9, 2.6, [.45, 1, .6], .8); if (d < 1) K.glow(dx, .3 + dy, 3.28, .4, [.45, 1, .6], .3);
    K.burst(SX, .05, 3.35, t * .45, 18, [1, .88, .3], 2, 3, .025);
    const o = at(OPR, K.rt), bow = ss(3.35, 3.7, t); K.actor('op', o.x, o.z, 'w', { e: .3, hold: ['c20_r'], rot: bow * .16, foot: 1 }); K.light(o.x - .2, .9, o.z + .8, 2.6, [1, .5, .45], .6); K.actor('pal', 5.6, 2.1, 'e', { hold: ['horn_r'] });
    K.tell('...', o.x, o.z, 2.2, 3, t, SAY.op, 1.5); K.tell('Honk?', 8.1, 2.1, 2.5, 3.15, t, SAY.pal, 1.2); K.tell('Sağ ol.', o.x, o.z, 3.2, 3.95, t, SAY.op, 1.5);
    return { amb: mix3([.4, .37, .44], [.33, .28, .34], ss(1.8, 2.3, t)), set: 'liman', punch: hit(t, 0, 4) * .7 + hit(t, 1.7) * .4, shake: hit(t, 1.7, 6) * .3 }; } },

  { t: [25, 28], cam: [[0, 10.6, .7, 2.9, 4, 29, 3], [.9, 10.7, .7, 2.9, 3.7, 28, 2], [1.5, 9, .8, 3.1, 6, 30, 0], [3, 9.7, .8, 3, 5.4, 30, -2]], draw(K, t) {   // disk takılır
    const k = bombay(K, K.rt); timer(K); K.tell('Bitmedi!', 8, 3.3, 1.95, 2.8, t, SAY.kap, 1.5); return { amb: [.33, .27, .33], set: 'liman', punch: hit(t, .6) * .8 + k * .6, shake: k * .4, flash: hit(t, .6, 9) * .12 }; } },
  { t: [28, 30], cam: [[0, 10.8, .7, 2.9, 4.4, 29, 3], [.5, 10.9, .7, 2.9, 3.9, 28, 0], [2, 10.8, .75, 3.1, 4.4, 29, -2]], draw(K, t) {   // panel parçalanır
    const k = bombay(K, K.rt); timer(K); K.tell('Artık durmaz.', 10.4, 3.5, 1.15, 1.95, t, SAY.kap, 1.45); return { amb: [.33, .27, .33], set: 'liman', punch: hit(t, .2) * 1.6 + k * .5, shake: hit(t, .2, 5) + k * .4, flash: hit(t, .2, 9) * .25 }; } },

  { t: [30, 34], cam: [[0, 10.5, .85, 3.5, 3.6, 26, 0], [1.4, 10.4, .95, 3.5, 2.7, 23, 0], [4, 10.4, .95, 3.5, 2.35, 22, 0]], draw(K, t) {   // çip
    bombay(K, K.rt); const P = 1.15, off = t > P, c = clamp((t - P) / .25), w = clamp((t - 1.75) / .55), sh = ss(P + .3, 2, t) * .07; K.actor('kab', 10.4, 3.5, 's', { sc: .5, shake: off ? sh : 0, rot: ss(.5, 1, t) * .06 - ss(P, P + .08, t) * .06, foot: 1 });
    if (!off) { const b = K.rt % .4 < .2 ? 1 : .3; K.glow(10.54, .88, 3.54, .2, RED, b * ss(.2, .5, t)); }
    if (off && w < 1) K.bb('chip', lerp(lerp(10.55, 10.75, c), 11.6, w), 3.56 + w * .2, { y: lerp(lerp(.82, .5, c), .02, w * w) + Math.sin(w * Math.PI) * .25 + (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 6) - .5) * sh * .5), s: .5, e: .5, rot: w * 8 }); if (w >= 1) K.bb('chip', 11.6, 3.76, { y: 0, s: .5, e: .2 });
    K.burst(10.52, .85, 3.55, t - P, 26, [.85, .04, .06], 2, 51, .028, 1); K.burst(10.52, .85, 3.55, t - P, 18, [1, .9, .5], 2.2, 52, .018); K.light(10.4, 1.3, 4.6, 3.2, off ? [.75, .86, 1] : [1, .92, .86], .5);
    K.tell('...', 10.4, 3.5, 1.5, 2, t, SAY.kap, 1.35); K.tell('Demek korkmak buymuş.', 10.4, 3.5, 2.1, 3.85, t, SAY.kap, 1.35); timer(K); return { amb: mix3([.33, .27, .33], [.27, .3, .42], ss(P, 2, t)), set: 'liman', punch: hit(t, P) * .9, flash: hit(t, P, 8) * .15, shake: .04 }; } },

  { t: [34, 37], cam: [[0, 12.6, .8, 2.9, 5.6, 30, 3], [1.3, 13, .8, 2.7, 4.4, 28, 0], [2.3, 13.6, .8, 2.3, 4.2, 28, 0], [3, 14.2, .75, 1.7, 3.9, 28, 2]], draw(K, t) {   // atkıyı verir
    const op = t < 2.6 ? ss(.1, .35, t) : 1 - ss(2.62, 2.9, t); K.door = op; liman(K, { door: op }); if (op) K.light(14.5, .9, .8, 3.4, [.9, .95, 1], op); const bx = at([[0, 12.6, 2.5], [.75, 14.35, 1.95], [2.05, 14.35, 1.95], [2.45, 14.5, .62], [9, 14.5, .62]], t), kx = at([[0, 11.6, 2.75, 'e'], [.75, 13.3, 2.3, 'e'], [.95, 13.3, 2.3, 'w'], [2, 13.3, 2.3, 'w'], [2.1, 14.4, 1.9, 'n'], [2.5, 14.5, .8, 's'], [9, 14.5, .8, 's']], t);
    lie(K, 'op', 9.5, 2.4, -1, { e: .3 }); if (t < 2.95) { if (bx.z > kx.z - .02 && t > 2) K.actor('kab', kx.x, kx.z, kx.dir, { shake: .05 }); bomb(K, bx.x, bx.z, 2, { sx: 1 - ss(1.95, 2.3, t) * .42, s: 1.35 - ss(1.95, 2.3, t) * .2 }); if (!(bx.z > kx.z - .02 && t > 2)) K.actor('kab', kx.x, kx.z, kx.dir, { sc: t < 1.35 ? .5 : null, shake: .05, seed: 3 }); }
    const gv = ss(1.3, 1.6, t), px = lerp(9.4, 11.9, ss(0, .6, t)); K.actor('pal', px, 2.6, 'e', { shake: t > .5 ? .06 : 0, rot: ss(.3, .7, t) * -.05, foot: 1 }); if (gv > 0) { K.bb('scarf5', lerp(13, 12.2, gv), 2.68, { y: .36 + Math.sin(gv * Math.PI) * .12, s: .62, e: .25 }); }
    for (let i = 0; i < 6; i++) { const u = (t * 1.3 + i / 6) % 1; if (t > .4) K.spark(px + .16 + u * .12, .82 - u * .75, 2.66, .02, [.5, .8, 1], 1 - u, .7); }
    K.light(12.7, 1.3, 3.8, 3.8, [1, .94, .9], .75); K.tell('Benim yüzümden...', 11.9, 2.6, .25, 1.2, t, SAY.pal, 1.5); K.tell("Bunu Joseph'e götür.", 13.3, 2.3, 1.25, 2.25, t, SAY.kap, 1.5); timer(K); return { amb: [.31, .28, .36], set: 'liman', shake: .05 }; } },

  { t: [37, 39], cam: [[0, 4.5, .8, 2.2, 4.4, 27, 0], [2, 4.4, .85, 2.1, 3, 24, 0]], draw(K, t) {                                         // kapsülün içi
    drawSet(K, SETS.kapsul, { lamps: [] }); K.prop('bridgeChair', 1.9, 1.7, {}); K.prop('bridgeChair', 7.1, 1.7, {}); bomb(K, 5.3, 2, 2); const bl = K.rt % .5 < .25; K.light(4.4, 1.3, 3.4, 4.4, [.8, .88, 1], .7); K.light(4.5, 1, 1.6, 4, RED, bl ? 1 : .3);
    K.actor('kab', 3.9, 2.2, t < .5 ? 'n' : 's', { shake: .07 * (1 - ss(1.15, 1.35, t) * .8) }); K.tell('K-korkuyorum.', 3.9, 2.2, .45, 1.2, t, SAY.kap, 1.4); K.tell('Olsun.', 3.9, 2.2, 1.28, 1.95, t, SAY.kap, 1.4); timer(K); return { amb: [.25, .25, .35], set: 'kapsul', shake: .22, fade: ss(0, .08, t) }; } },

  { t: [39, 42], freeze: [1.3, 1.6], end: ['ÖLDÜ', 'Otuz kişi yaşıyor'], cam: [[0, 9.9, .62, 2.6, 6.4, 20, 0], [1, 10, .6, 2.4, 5.6, 18, 0], [3, 10, .6, 2.4, 5.4, 18, 0]], draw(K, t) {   // pencereden
    const B = BOOM - 39, d = t - B; liman(K, { lamp: .35, alarm: .4 }); if (d < 0) { const u = t / B, z = lerp(-1.4, -13, u * u * .6 + u * .4), x = lerp(11.6, 11.8, u), y = lerp(.2, -2.6, u * u * .6 + u * .4); K.bb('kap1', x, z, { y, s: 2, rot: .12, e: .35 }); for (let i = 0; i < 8; i++) K.spark(x - .1 + (hash(i, Math.floor(K.rt * 20)) - .5) * .3, y - .05 - i * .09, z + .05, .12 - i * .011, [1, .7, .35], .8 - i * .09); timer(K); }
    else { const r = ss(0, .45, d), X = 11.8, Y = -2.4, Z = -13; K.glow(X, Y, Z, 3 + r * 9, [1, .86, .62], 1.2); K.glow(X, Y, Z + .1, 1.5 + r * 4, [1, .98, .92], 1.6); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, a2 = (i + 1) / 40 * TAU, R = .5 + r * 6.6, w = .35 * (1 - r * .5), c = Math.cos, s = Math.sin; K.q(2, 'white', [[X + c(a) * R, Y + s(a) * R * .34, Z + .2], [X + c(a2) * R, Y + s(a2) * R * .34, Z + .2], [X + c(a2) * (R - w), Y + s(a2) * (R - w) * .34, Z + .2], [X + c(a) * (R - w), Y + s(a) * (R - w) * .34, Z + .2]], { tint: [1, .75, .45], a: .8, e: 1 }); } K.burst(X, Y, Z + .3, d * .6, 60, [1, .8, .5], 9, 71, .07); K.light(10.6, 1.3, 1.4, 12, [1, .9, .75], 2.4 * r); crewHud(K); }
    for (const [n, x, z] of [['dok', 7.3, 2], ['muh', 8.2, 2.1], ['kar', 12.7, 2], ['pal', 9.25, 2.25]]) K.actor(n, x, z, 'n', { shake: hit(t, B, 3) * .08, seed: x }); K.bb('scarf5', 9.56, 2.3, { y: .3, s: .6 });
    return { amb: [.17, .17, .27], set: 'liman', flash: hit(t, B, 6) * .8, shake: hit(t, B, 3) * 1.2, punch: hit(t, B) }; } },

  { t: [42, 48], cam: [[0, 5.4, .8, 2.7, 6.4, 31, 4], [1.2, 5.4, .8, 2.7, 5.8, 30, 0], [2.7, 6.7, .8, 2.5, 5, 29, 0], [6, 7, .8, 2.4, 4.3, 28, -2]], draw(K, t) {   // telsiz ve kapı
    const op = ss(2.75, 3, t) * .72, q = hit(t, .1, 1.6), jx = 5.6 + ss(3.3, 3.8, t) * 1.2; K.door = op; room(K, t, { pod: 'B', scarves: 1, lamp: q > .3 && hash(Math.floor(t * 14), 3) > .5 ? .1 : .5, desk: .7, podI: .5, door: op, doorCol: [.32, .33, .38] }); wallScarves(K, 9); K.bb('intercom', 6.5, 1.03, { y: .5 }); K.light(6.5, .8, 1.7, 2.2, [.3, 1, .5], t > .8 && t < 2.4 ? .8 : .2);
    for (let i = 0; i < 26; i++) { const u = t * 1.1 - hash(i, 4) * .5; if (u > 0 && u < 1) K.bit(1.5 + hash(i, 5) * 8, 1.6 - u * 1.55, 1.4 + hash(i, 6) * 3, .018, [.6, .56, .5], .8); }
    if (op > .3) { K.light(8.5, 1, 1.6, 3, DOORLIT, op); K.actor('pal', 8.5, 1.02, 's', { shake: .03, noShadow: 1 }); if (t < 4.95) K.bb('scarf5', 8.5, 1.5, { y: .3, s: .75, e: .2 }); }
    K.actor('joe', jx, 2.6, t < 2.6 ? 'n' : 'e', { sc: 0, shake: .06 + q * .06, seed: 4 });
    K.tell('Bizi Joseph Warton kurtardı!', 6.5, 1.1, .8, 2.4, t, SAY.tel, 1.15); K.tell('B-ben değildim...', jx, 2.6, 3.35, 4.55, t, COL.joe, 1.45); K.tell('K-koltuğuna asın.', jx, 2.6, 4.7, 5.9, t, COL.joe, 1.45); return { amb: [.3, .27, .34], set: 'room', shake: q * .8, flash: hit(t, 0, 5) * .2 }; } },

  { t: [48, 50], cam: [[0, 3.4, .9, 2.1, 4.9, 26, 2], [2, 3.9, .95, 2, 4, 25, 0]], draw(K, t) {                                      // boş çivi, ekran
    room(K, t, { pod: 'B', scarves: 1, lamp: .3, desk: .4, podI: .3 }); wallScarves(K, 9); K.bb('nail', 4.7, 1.04, { y: .22, e: .35 }); K.light(4.7, 1.3, 2, 1.8, [1, .95, .9], .7); K.light(2.6, 1.3, 2.4, 3.4, [1, .86, .78], .6); K.prop('cam', 3.7, 2.1, { s: .9 }); K.light(3.7, .8, 2.7, 2.6, [.4, .8, 1], .45); K.actor('joe', 2.95, 2.7, 'n', { sc: 0, shake: .04 }); return { amb: [.22, .21, .3], set: 'room', fade: ss(0, .2, t) }; } },

  { t: [50, 54], cam: [[0, 8.5, .8, 2.9, 6.4, 30, 0], [3, 8.5, .85, 2.7, 4.2, 28, 0]], draw(K, t) {                                       // onuncu atkı köprüde
    bridge(K, t, 0); K.bb('sc4_s', 8.5, 2.52, { y: .06, s: 1.3, e: .2 }); K.bb('hatW', 8.5, 2.53, { y: -.02, s: 1.3, e: .2 }); diskIn(K, 8.5, 2.57, .36, { s: .6 }); K.light(8.5, 1.5, 3.4, 3.2, [1, .92, .82], 1.1);
    for (const [n, x, z, d] of [['dok', 6.4, 3.1, 'e'], ['muh', 5.7, 3.8, 'e'], ['kar', 11.3, 3.8, 'w'], ['pal', 10.6, 3.1, 'w']]) K.actor(n, x, z, d, {});
    for (let i = 0; i < 26; i++) K.face('white', 0, 15, i * .12 + (K.rt * .3) % .12, i * .12 + .03 + (K.rt * .3) % .12, 5.6, { tint: [.02, .03, .05], a: .22, e: 1 }, 1);
    if (t < 2.5) K.hud.push(['KAMERA: KÖPRÜ', '#8dd8ff']); return { amb: [.27, .29, .4], set: 'bridge', fade: ss(0, .12, t) * (1 - ss(2.3, 2.75, t)) }; } },
];
