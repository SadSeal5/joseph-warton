'use strict';
/* Klon 9: Rahip. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. FLOCK: cemaat sayacı. */
const DUR = 44, BEAT = .5, PULSE = [12, 22], TITLE = [42.7, 'RAHİP', "Joseph Warton'ın klonları"];
const CAPS = [[.3, 1.9, 'Klon 9, rahip oldu.'], [38.4, 40.1, 'Korksaydı, sarılmazdı.']];
const CARDS = [[12, 'KLON 9', 'RAHİP']];
const FLOCK = [[0, 4], [4.7, 3], [13, 2], [15, 1], [17, 0]];

/* şapel: ikişer karolu madalyonlar; tek numaralı köşeden başlar */
for (let i = 0; i < 8; i++) FLOORS[i] = 'ch' + i;
const tile = (x, z) => ((((x - 1) >> 1) + ((z - 1) >> 1)) % 2 ? 4 : 0) + ((z - 1) & 1) * 2 + ((x - 1) & 1);
SETS.sapel = mkSet(['############D#', ...[1, 2, 3, 4, 5, 6, 7, 8].map((z) => '#' + Array.from({ length: 12 }, (_, i) => tile(i + 1, z)).join('') + '#'), 'LLLLLLLLLLLLLL']);
const WOOD = { top: 'woodW', tex: 'woodS' }, CANDLE = [1, .68, .3], FLESH = [1, .2, .16];
const SAY = { rah: '#ffe9a8', jan: '#d7a8ff', grd: '#ff8f86', biz: '#ff9a8c' };
const CANDS = [[5.5, 1.75, 2, 1.7], [8.5, 1.75, 2, 1.7], [1.6, 2.6, 1, 1.9], [11.3, 1.6, 1, 1.9], [1.5, 6.3, 3, 1.9], [12.4, 6.3, 3, 1.9]];
const flock = (K) => { let n = 4; for (const [t, v] of FLOCK) if (K.rt >= t) n = v; K.hud.push(['CEMAAT: ' + n, n ? '#ffe9a8' : '#ff5a4e']); };
function chapel(K, o = {}) {                                                  // lit(i): i. mum ne kadar yanıyor
  const lit = o.lit || (() => 1), win = o.win ?? 1; drawSet(K, SETS.sapel, { ...WOOD, doors: { 12: o.door || 0 }, doorCol: DOORLIT }); K.rug('carpet', 6, 3, 8, 9);
  for (const [c, x] of [['red', 2], ['blue', 3.6], ['yellow', 9.4], ['red', 10.6]]) K.face('st_' + c, x, x + 1, .22, 1.26, 1.012, { e: .55 * win, tint: [.6 + .4 * win, .6 + .4 * win, .6 + .4 * win] });
  K.face('st_purple', 6.3, 7.7, .1, 1.38, 1.012, { e: .6 * win }); K.light(3.3, 1, 2, 4.4, [.75, .4, .9], .5 * win); K.light(10.6, 1, 2, 4.4, [1, .6, .35], .4 * win);
  K.prop('altar', 7, 1.6, { s: .95 }); const L = lit(0) > .4; if (L) K.bb('altC' + Math.floor(K.rt * 8) % 5, 7, 1.62, { y: 1.02, s: .95, e: 1 });
  CANDS.forEach(([x, z, k, s], i) => { const v = lit(i); K.bb(v > .4 ? `cnd${k}l${Math.floor(K.rt * 8 + i) % 3}` : 'cnd' + k, x, z, { s, e: .3 }); K.bb('cnd3' + (v > .4 ? 'l' + Math.floor(K.rt * 8 + i + 1) % 3 : ''), x + .3, z + .12, { s: s * .8, e: .3 }); if (v > .02) { K.light(x, .9, z + .5, 5.4, CANDLE, v * (.85 + (K.calm ? 0 : .12 * noise1(K.rt * 7, i)))); K.glow(x, .55, z + .02, .5, CANDLE, .22 * v); } });
  for (const z of [4.5, 6]) for (const x of [3, 9]) ['pewL', 'pewM', 'pewR'].forEach((n, i) => { K.shadow(x + i, z, .5, .5); K.bb(n, x + i, z, {}); });
  if (!o.noFlock) for (const [n, x, z] of [['asi', 3.6, 4.35], ['dok', 9.5, 4.35], ['muh', 10.8, 4.35], ['kar', 4.6, 5.85]]) { if (o.gone?.includes(n)) continue; K.actor(n, x, z, 'n', { y: .2 }); }
}
const lie = (K, n, x, z, s = 1, o = {}) => K.actor(n, x, z, 's', { rot: -1.57 * s, pivot: .3, noShadow: 1, ...o });
const covered = (K) => { K.shadow(9.6, 7.25, .6, .6); lie(K, 'husk', 9.6, 7.2); K.bb('sheet', 9.62, 7.24, { s: 1.15 }); };
function fall(K, skin, x, z, b, s = 1, o = {}) {                              // devrilir; b: vuruştan beri geçen süre
  const f = clamp(b / .5), g = f * f; K.pool(x + s, z + .1, ss(.35, 1.1, b), o.pool || 1);
  K.actor(skin, x + s * .85 * f, z, 's', { rot: -1.57 * s * g, pivot: lerp(.6, .3, g), noShadow: g > .9, y: Math.sin(f * Math.PI) * .12 });
}
function slash(K, x, y, z, d, s = 1) {                                        // et kılıcının yayı; s: yön
  if (d < -.12 || d > .35) return; const k = clamp((d + .12) / .16), a = d < .04 ? 1 : 1 - ss(.04, .35, d), n = 14, r = .85; let p;
  for (let i = 0; i <= n * k; i++) { const u = i / n, an = lerp(2.5, -.7, u), w = .2 * Math.sin(u * Math.PI) + .02, c = Math.cos(an) * s, q = Math.sin(an), v = [[x + c * r, y + q * r, z], [x + c * (r - w), y + q * (r - w), z]]; if (p) K.q(2, 'white', [p[0], v[0], v[1], p[1]], { tint: [1, .72, .68], a: a * (.2 + u * .5), e: .8 }); p = v; }
}
/* dokunaç: verilen eğri boyunca oyundaki dokunaç parçaları. grow: 0..1 uzama */
function tentacle(K, f, n, z, grow = 1, w = 1) {
  let a = f(0); for (let i = 1; i <= n * grow; i++) { const b = f(i / n), dx = b[0] - a[0], dy = b[1] - a[1], s = Math.hypot(dx, dy) / 1.2 * 1.25; K.bb('tent' + (i + Math.floor(K.rt * 6)) % 4, (a[0] + b[0]) / 2, z + i * .0005, { y: (a[1] + b[1]) / 2 - .6 * s, s, sx: w / Math.max(.25, s) * .5, rot: Math.atan2(dy, dx) - Math.PI / 2, e: .25 }); a = b; }
  return a;
}
/* hademenin gölgesi: ışık arkasından geliyor, yerde insana benzemeyen kollar kıvranıyor */
function monster(K, x, z, k) {
  if (k <= 0) return; const rib = (P, w) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], u = w((i - 1) / (P.length - 1)), v = w(i / (P.length - 1)); K.q(1, 'white', [[a[0] - u, .017, a[1]], [a[0] + u, .017, a[1]], [b[0] + v, .017, b[1]], [b[0] - v, .017, b[1]]], { tint: [0, 0, 0], a: .72 * k, n: [0, 1, 0] }); } };
  rib(Array.from({ length: 11 }, (_, i) => [x + i * .006, z + i * .17 * k]), (u) => (u < .5 ? .1 + .34 * Math.sin(u * Math.PI) : .16 + .22 * Math.sin((u - .5) * TAU) * (u < .98 ? 1 : 0)) * (u > .98 ? .3 : 1));
  for (let i = 0; i < 6; i++) { const s = i - 2.5, P = [[x + s * .05, z + (.45 + (i % 3) * .2) * k]]; for (let j = 1; j < 8; j++) { const u = j / 7; P.push([x + s * .05 + s * .62 * u * k + Math.sin(K.rt * 3 + i * 1.7 + u * 5) * .13 * u, P[0][1] + (.25 + .9 * Math.sin(u * 2.2)) * u * k * (1 + (i % 2) * .4)]); } rib(P, (u) => .11 * (1 - u) + .015); }
}
/* katliamda canavarın ve rahibin yolu, film saniyesiyle */
const JAN = [[12, 7.9, 3.2, 'e'], [12.6, 8, 3.2, 'e'], [12.95, 8.75, 3.2, 'e'], [14, 8.75, 3.2, 'e'], [14.9, 5.95, 3.2, 'w'], [16, 5.95, 3.2, 'w'], [16.9, 6.05, 7.4, 'e'], [18, 6.05, 7.4, 'e']];
const RAH = [[12, 6.3, 3.2, 'e'], [13.1, 6.3, 3.3, 'e'], [13.7, 9.5, 3.75, 's'], [14.4, 9.5, 3.75, 's'], [15.7, 5, 3.75, 's'], [16.3, 5, 3.75, 's'], [17.65, 7.1, 7.9, 'n'], [18, 7.1, 7.9, 'n']];
const KILLS = [[13, 'dok', 9.85, 3.2, 1, 1], [15, 'kar', 4.85, 3.2, -1, 3], [17, 'muh', 7.2, 7.4, 1, 5]];
function massacre(K, T) {
  chapel(K, { gone: ['asi', 'dok', 'muh', 'kar'], lit: (i) => .75 + .25 * hit(T % 1, 0, 5) }); covered(K); const j = at(JAN, T), r = at(RAH, T), sw = KILLS.reduce((a, [v]) => a + (ss(v - .25, v - .06, T) * .24 - ss(v - .06, v + .04, T) * .5) * (1 - ss(v + .25, v + .5, T)), 0), sd = j.dir === 'w' ? -1 : 1;
  for (const [v, n, x, z, s, pool] of KILLS) {
    if (T < v + .03) { const run = n === 'muh' ? at([[12, 9.4, 4.0, 's'], [16, 7, 4.2, 's'], [16.8, 7.2, 7.4, 'w'], [18, 7.2, 7.4, 'w']], T) : { x, z, dir: s > 0 ? 'w' : 'e' }; K.actor(n, run.x, run.z, run.dir, { shake: .05, seed: v }); } else fall(K, n, x, z, T - v - .03, s, { pool });
    slash(K, x - s * .45, .65, z + .1, T - v, s); K.burst(x, .75, z + .08, T - v, 40, [.8, .04, .06], 3.2, v * 3, .036, 1); if (T >= v && T < v + 1.2) K.pool(x - s * .2, z + .2, ss(0, .4, T - v) * .6, 3);
  }
  K.actor('jan', j.x, j.z, j.dir, { hold: ['ab_r', 'ab_l'], rot: sw * sd, foot: 1, e: .12 }); K.light(j.x, .8, j.z + .6, 3.2, FLESH, .7);
  K.drips(RAH, 12.4, T, .5, 5); K.actor('rah', r.x, r.z, r.dir, { sc: .05 + (T - 12) * .02, hold: ['bib_r'] }); flock(K); return { j, r };
}
const door9 = (K, op) => { if (op) K.light(12.5, 1, 1.9, 5, DOORLIT, op); };
const dead = (K) => { covered(K); for (const [, n, x, z, s, p] of KILLS) { K.pool(x + s, z + .1, 1, p); lie(K, n, x + s * .85, z, s); } };

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 7, .8, 5.4, 9, 33, 0], [2, 7, .8, 4.3, 7.2, 31, 0], [4, 7, .8, 3.2, 5, 28, 2]], draw(K, t) {                 // ayin
    chapel(K); K.actor('rah', 7, 2.75, 's', { sc: 0, hold: ['bib_r'], y: Math.max(0, Math.sin(t * Math.PI)) * .015 }); K.tell('Herkes affedilir.', 7, 2.75, 2, 3.7, t, SAY.rah, 1.45); flock(K); return { amb: [.33, .29, .34], set: 'sapel' }; } },

  { t: [4, 8], cam: [[0, 4.4, .7, 4.6, 5.4, 31, -3], [1, 5.2, .7, 5, 6, 32, 0], [2.2, 8.6, .6, 6.9, 5.4, 32, 2], [4, 9.1, .6, 7, 4.4, 30, 3]], draw(K, t) {   // eksilen biri
    const dark = t > .5 && t < .9, fl = t < 1.1 ? (dark ? 0 : t < .15 ? 1 : hash(Math.floor(t * 14), 8) > .5 ? .9 : .15) : 1, gone = t > .7;
    chapel(K, { lit: () => fl, win: dark ? .25 : 1, gone: gone ? ['asi'] : [] }); if (gone) { K.shadow(9.6, 7.25, .6, .6); lie(K, 'husk', 9.6, 7.2); }
    const p = at([[0, 7, 2.75, 's'], [1.1, 7, 2.75, 's'], [1.8, 7.4, 7.3, 'e'], [2.2, 8.6, 7.35, 'e'], [9, 8.6, 7.35, 'e']], t), u = clamp((t - 2.4) / .35); if (u > 0) K.bb('sheet', 9.62, 7.24, { s: 1.15, y: .9 * (1 - u * u) });
    K.actor('rah', p.x, p.z, p.dir, { sc: .02, hold: ['bib_r'], rot: -.18 * ss(2.2, 2.5, t) * (1 - ss(2.8, 3.1, t)), foot: 1 }); K.tell('Yorulmuş, uyusun.', 8.8, 7.2, 2.6, 3.85, t, SAY.rah, 1.45); flock(K); return { amb: mix3([.33, .29, .34], [.1, .09, .15], dark ? 1 : 0), set: 'sapel' }; } },

  { t: [8, 12], cam: [[0, 7.8, .75, 3.6, 6.4, 31, 4], [1.4, 7.2, .7, 3.6, 5, 31, 0], [2.4, 7.4, .55, 4, 5.8, 38, 0], [4, 7.4, .6, 3.9, 5, 35, -2]], draw(K, t) {   // günah çıkarma
    chapel(K, { gone: ['asi'], lit: (i) => .9 - .25 * ss(1.2, 3.5, t) }); covered(K); const p = at([[0, 11, 3.4, 'w'], [1.1, 8, 3.2, 'w'], [9, 8, 3.2, 'w']], t); K.light(p.x - .1, 1.1, 2.4, 3.6, [1, .8, .55], .7 * ss(1, 1.6, t)); monster(K, p.x, 3.25, ss(1.2, 2.6, t));
    K.actor('jan', p.x, p.z, 'w', { noShadow: t > 1.6, rot: .08 * ss(1.1, 1.5, t), foot: 1 }); K.actor('rah', 6.3, 3.2, 'e', { sc: .04, hold: ['bib_r'] }); K.tell('Peder, ben açım.', p.x, 3.2, 1.05, 2.3, t, SAY.jan, 1.45); K.tell('Karnını doyuralım evladım.', 6.5, 3.2, 2.45, 3.85, t, SAY.rah, 1.45); flock(K);
    return { amb: mix3([.33, .29, .34], [.24, .2, .27], ss(1, 3, t)), set: 'sapel' }; } },

  { t: [12, 14], cam: [[0, 7.4, .8, 3.5, 4.6, 30, 3], [.5, 7.8, .8, 3.6, 6.4, 31, 0], [2, 9, .75, 3.5, 5.4, 30, -3]], draw(K, t) {      // kollar kılıç olur
    massacre(K, K.rt); const j = at(JAN, K.rt); K.burst(j.x + .3, .6, j.z + .1, t, 30, [.8, .05, .08], 2.6, 4, .036, 1); K.burst(j.x - .3, .6, j.z + .1, t, 20, [.9, .3, .25], 2, 14, .03, 1);
    K.tell('Bu da affedildi.', 9.3, 3.7, 1.2, 1.98, t, SAY.rah, 1.45); return { amb: [.36, .25, .28], set: 'sapel', punch: hit(t, 0) * 1.4 + hit(t, 1), shake: .1 + hit(t, 0, 4) * .6 + hit(t, 1, 5) * .7, flash: hit(t, 0, 9) * .2 }; } },

  { t: [14, 16], cam: [[0, 7.6, .75, 3.5, 5.6, 31, 3], [1, 5.6, .75, 3.5, 5, 30, 0], [2, 5.2, .75, 3.6, 4.8, 30, -2]], draw(K, t) {
    const { r } = massacre(K, K.rt); K.tell('Bu da.', r.x, r.z, 1.35, 1.95, t, SAY.rah, 1.45); return { amb: [.36, .25, .28], set: 'sapel', punch: hit(t, 1), shake: .1 + hit(t, 1, 5) * .7 }; } },

  { t: [16, 18], cam: [[0, 6.4, .8, 4.8, 7, 34, 3], [1, 6.9, .75, 7.2, 5.4, 32, 0], [2, 7, .7, 7.5, 4.8, 31, -2]], draw(K, t) {
    const { r } = massacre(K, K.rt); K.tell('Bu da.', r.x, r.z, 1.4, 1.95, t, SAY.rah, 1.45); return { amb: [.36, .25, .28], set: 'sapel', punch: hit(t, 1), shake: .1 + hit(t, 1, 5) * .7 }; } },

  { t: [18, 22], cam: [[0, 11.4, .8, 2.6, 5, 30, -4], [1, 10.4, .8, 3.1, 6, 30, 0], [2.7, 9.9, .8, 3.1, 5.2, 29, 0], [4, 10.3, .8, 3.1, 5, 29, 3]], draw(K, t) {   // güvenlik
    const op = ss(.25, .4, t), B = 3; chapel(K, { door: op, gone: ['asi', 'dok', 'muh', 'kar'] }); dead(K); door9(K, op); K.burst(12.5, .7, 1.2, t - .25, 26, [1, .8, .5], 2.8, 6, .03);
    const r = at([[0, 6.8, 4.2, 'e'], [.7, 6.8, 4.2, 'e'], [1.6, 9.2, 2.75, 'e'], [9, 9.2, 2.75, 'e']], t), g = at([[.3, 12.5, 1.15, 's'], [.9, 11.7, 3.2, 'w'], [9, 11.7, 3.2, 'w']], t), j = { x: 7.9, z: 3.25 };
    if (t > .3) { if (t < B + .38) K.actor('grd', g.x + ss(B, B + .06, t) * .12, g.z, g.dir, { hold: t < B ? ['gun_r'] : null, shake: t > B ? .08 : .03, rot: -.2 * ss(B, B + .06, t), foot: 1 }); else fall(K, 'grd', 11.8, 3.2, t - B - .38, 1, { pool: 1 }); }
    K.actor('jan', j.x, j.z, 'e', { hold: ['tn_r', 'ab_l'], rot: (ss(2.6, 2.9, t) * .2 - ss(2.92, 3.02, t) * .45) * (1 - ss(3.4, 3.8, t)), foot: 1 }); K.light(j.x, .8, j.z + .6, 3, FLESH, .7); K.actor('rah', r.x, r.z, 'e', { sc: .2, hold: ['bib_r'], rot: hit(t, B - .06, 5) * .1, foot: 1, shake: hit(t, B - .06, 4) * .06 });
    const gr = ss(B - .13, B, t) * (1 - ss(B + .36, B + .62, t));                 // kıskaçlı dokunaç: dümdüz, klonun hemen yanından
    if (gr > .03) { const x0 = j.x + .28, tip = lerp(x0, 11.6, gr), n = Math.max(2, Math.round((tip - x0) * 3.4)); tentacle(K, (u) => [lerp(x0, tip - .5, u), .62 + u * .14 + Math.sin(u * 9 - K.rt * 22) * .035 * Math.sin(u * Math.PI)], n, 3.42, 1, 1.9); K.bb('claw', tip - .3, 3.44, { y: .3, s: .8, rot: -Math.PI / 2, e: .2 }); K.light(tip, .7, 3.9, 2.6, FLESH, .8); }
    K.burst(11.7, .75, 3.35, t - B, 50, [.8, .04, .06], 3.4, 21, .036, 1); K.tell('Çekil oradan!', g.x, g.z, .95, 1.95, t, SAY.grd, 1.45); K.tell('O sadece aç!', r.x, r.z, 2, 2.9, t, SAY.rah, 1.45); flock(K);
    return { amb: [.36, .27, .3], set: 'sapel', punch: hit(t, .25) * .8 + hit(t, B) * 1.3, shake: hit(t, .25, 5) * .6 + hit(t, B, 5) * .8, flash: hit(t, B, 10) * .12 }; } },

  { t: [22, 28], freeze: [4.05, 1.4], end: ['KATILDI', 'Artık yalnız değil'], cam: [[0, 8.6, .8, 3.2, 5.6, 30, -3], [2, 8.3, .75, 3.2, 4.6, 29, 0], [4, 7.9, .75, 3.2, 3.5, 27, 2], [4.6, 7.9, .75, 3.2, 3.3, 27, 2]], draw(K, t) {   // kucaklaşma
    const off = (i) => (t < .2 + i * .25 ? 1 : 0), dk = ss(.2, 1.6, t), hug = ss(2.9, 4, t); chapel(K, { door: 1, lit: off, win: 1 - dk * .55, gone: ['asi', 'dok', 'muh', 'kar'] }); dead(K); door9(K, 1 - dk * .7); K.pool(12.7, 3.2, 1, 1); lie(K, 'grd', 12.55, 3.1);
    const x = at([[0, 9.2, 2.75], [2.3, 9.2, 2.75], [2.9, 8.12, 3.2], [9, 8.12, 3.2]], t).x, rz = lerp(2.75, 3.2, ss(2.3, 2.9, t)); K.light(7.9, 1, 4.1, 4, FLESH, .55 + hug * .8); K.light(8.4, 1.5, 4.6, 3.6, [1, .9, .8], .55);
    K.actor('jan', 7.68, 3.15, 'e', { hold: t < 2.7 ? ['ab_r', 'ab_l'] : null, rot: -.14 * ss(2.7, 3, t), foot: 1 }); K.actor('rah', x, rz, 'w', { sc: lerp(.22, 1, ss(3, 4, t)), rot: .12 * ss(2.7, 3, t), foot: 1, shake: hug * .03 });
    for (let i = 0; i < 3; i++) { const g = clamp(hug * 1.7 - i * .25); if (g > 0) tentacle(K, (u) => [7.42 + u * 1.02, .3 + i * .19 - Math.sin(u * Math.PI) * .1 + (i % 2 ? -.08 : .1) * (u - .5) + Math.sin(u * 6 + i * 2 + K.rt * 3) * .015], 6, 3.26 + i * .01, g, 2); }
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, g = clamp(hug * 1.6 - i * .1), f = (u) => [7.9 + s * (.2 + u * (.55 + i * .1)) - s * Math.sin(u * 2.6) * u * .25, .55 + (i >> 1) * .12 + Math.sin(u * 2.2) * (.35 + (i >> 1) * .32) + Math.sin(u * 5 + K.rt * 3 + i) * .06 * u]; if (g > .1) { const e = tentacle(K, f, 8, 3.05, g, 1.7); K.bb('claw', e[0], 3.06, { y: e[1] - .12, s: .42, rot: -s * .9, e: .2 }); } }
    K.burst(8.05, .85, 3.3, t - 3.3, 24, [.8, .04, .06], 1.8, 41, .03, 1); K.tell('Seni de affediyorum.', x, 3.2, .8, 2.25, t, SAY.rah, 1.45); flock(K);
    return { amb: mix3([.36, .27, .3], [.2, .15, .21], dk), set: 'sapel', shake: hug * .25, punch: hit(t, 2.9) * .4, fade: 1 - ss(4.3, 4.6, t) }; } },

  { t: [28, 32], cam: [[0, 7.4, .8, 3.8, 7.4, 32, 0], [1.6, 7.2, .8, 3.4, 5.8, 31, 0], [4, 7, .85, 2.7, 3.7, 28, 0]], draw(K, t) {          // yeni cemaat
    const on = (i) => (t > .25 + i * .25 ? 1 : 0), a = ss(1.5, 2.6, t); chapel(K, { door: 0, lit: on, win: .5 + .5 * ss(0, 1.5, t), gone: ['asi', 'dok', 'muh', 'kar'] }); dead(K); K.pool(7.7, 4.3, 1, 3); lie(K, 'husk', 7.6, 4.2); K.pool(12.4, 3.2, 1, 1);
    [['asi', 5.3, 2.3], ['dok', 6.1, 2.1], ['muh', 7.9, 2.1], ['kar', 8.7, 2.3], ['grd', 4.5, 2.6]].forEach(([n, x, z], i) => { const v = a * (.34 + (K.calm ? 0 : .08 * Math.sin(K.rt * 4 + i * 2))); if (v > 0) K.bb(n + '_s0', x, z, { a: v, y: .06 + Math.sin(K.rt * 1.6 + i) * .04, tint: [1, .62, .6], e: .3 }, 1); });
    K.light(7, 1.3, 3.7, 3.6, [1, .85, .75], .6 * ss(.3, 1.2, t)); K.actor('rah', 7, 2.75, 's', { sc: 1, hold: ['bib_r'] }); K.tell('Biz de seni affettik.', 7, 2.75, 1.75, 3.6, t, SAY.biz, 1.5); K.hud.push(['BİZ: 6', '#ff5a4e']);
    return { amb: mix3([.12, .1, .16], [.33, .27, .32], ss(.2, 1.7, t)), set: 'sapel', fade: ss(0, .2, t) }; } },

  { t: [32, 38], cam: [[0, 5.9, .8, 2.8, 5.6, 30, 4], [1.4, 6, .8, 2.7, 6, 30, 0], [4.1, 6.3, .8, 2.7, 5.6, 29, 0], [5, 7.7, .6, 2.2, 4.2, 30, 2], [6, 8, .5, 2, 3.6, 31, 3]], draw(K, t) {   // kapıda kimse yok
    const op = ss(4.1, 4.4, t), sh = .05 + ss(1, 4, t) * .05, kn = [.5, .75, 1].reduce((a, v) => a + hit(t, v, 14), 0); K.door = op; room(K, t, { pod: 'B', scarves: 1, lamp: t > 4.9 && hash(Math.floor(t * 12), 3) > .5 ? .2 : .5, desk: .7, podI: .5, door: op, doorCol: [.05, .05, .08] });
    for (let i = 0; i < 8; i++) K.bb('hang' + i, 1.1 + i * .47, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 });
    if (op > .3) { K.shadow(8.5, 1.72, .32, .6); K.bb('scarf8', 8.5, 1.75, { s: 1.1 }); K.light(8.5, .9, 2.4, 2.6, [1, .8, .75], op * .8); }
    const jx = 5.4 - ss(1.2, 2.4, t) * .35; K.actor('joe', jx, 3.1, 'e', { sc: 0, shake: sh, seed: 4 }); K.bb('revolver', jx + .36, 3.14, { y: .46 + (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 14) - .5) * sh * .8), s: .62, e: .3 });
    K.tell('Tak tak.', 7.9, 1.1, .5, 1.25, t, '#ffffff', 1.3); K.tell('!', jx, 3.1, .55, 1.2, t, '#ffffff', 1.4); K.tell('Kardeşim, biz geldik.', 8, 1.3, 1.35, 2.65, t, SAY.biz, 1.25); K.tell('K-kaç kişisiniz?', jx, 3.1, 2.75, 3.95, t, COL.joe, 1.5);
    return { amb: [.3, .27, .34], set: 'room', shake: kn * .06 + .04 }; } },

  { t: [38, 44], cam: [[0, 3.6, .8, 2.1, 5.2, 27, 0], [2.1, 4, .8, 2.3, 5.4, 29, 0], [2.8, 3.9, .75, 2.7, 6.2, 32, 0], [6, 3.8, .75, 2.6, 5.2, 31, 0]], draw(K, t) {   // dokuzuncu atkı ve sahipsiz gölge
    const dark = inR(t, 2.2, 2.28) || inR(t, 2.38, 2.8), sd = t >= 2.8, w = ss(3, 4.3, t); room(K, t, { pod: 'B', scarves: 1, lamp: sd ? .25 : .4, desk: sd ? .3 : .5, podI: sd ? .35 : .5 }); K.light(3.2, 1.3, 2.7, 3.8, [1, .86, .78], sd ? .3 : .8); if (sd) K.light(3.3, 1.5, 5.4, 7.5, [1, .8, .72], 1);
    for (let i = 0; i < 9; i++) { const x = .92 + i * .47; K.bb('hang' + i, x + .2, 1.04, { y: .22, rot: i < 8 ? Math.sin(K.rt * 1.1 + i) * .012 : Math.sin(t * 6) * .16 * Math.exp(-t * .9) });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x + .15, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i % 5), x - .3, .65, x + .7, 1.65, .012, {}, 1); }
    if (sd) {                                                                 // gövde yerde uzar, baş duvara vurur; sahibi görünmez
      const X = 3.25, W = 1.75, H = 1.3, a = .84; K.q(1, 'shad', [[X - W, H, 1.09], [X + W, H, 1.09], [X + W, 0, 1.09], [X - W, 0, 1.09]], { crop: [0, 0, 32, 12], a, n: [0, 0, 1] }); K.q(1, 'shad', [[X - W, .02, 1.09], [X + W, .02, 1.09], [X + W * 1.25, .02, 5.6], [X - W * 1.25, .02, 5.6]], { crop: [0, 12, 32, 32], a, n: [0, 1, 0] });
      for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, k = i >> 1, P = Array.from({ length: 12 }, (_, j) => { const u = j / 11 * w; return [X + s * (.62 + u * (1.15 + k * .3)), .1 + k * .1 + Math.sin(u * (2.5 - k * .35)) * (.5 + k * .27) + Math.sin(u * 6 + K.rt * 2 + i) * .06 * u]; });
        for (let j = 1; j < 12; j++) { const [p, q] = [P[j - 1], P[j]], th = (v) => .085 * (1 - v / 11) + .012, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, A = th(j - 1), B = th(j); if (w > .02) K.q(1, 'white', [[p[0] + nx * A, p[1] + ny * A, 1.1], [q[0] + nx * B, q[1] + ny * B, 1.1], [q[0] - nx * B, q[1] - ny * B, 1.1], [p[0] - nx * A, p[1] - ny * A, 1.1]], { tint: [0, 0, 0], a, n: [0, 0, 1] }); } }
    }
    K.actor('joe', 4.75, 2.5, 'n', { sc: 0, shake: sd ? .09 : .05 }); K.bb('revolver', 5.07, 2.46, { y: .4 - ss(3.2, 3.6, t) * .12, s: .55, rot: -.5 - ss(3.2, 3.6, t) * .6 });
    return { amb: sd ? [.2, .16, .22] : [.2, .18, .26], set: 'room', fade: ss(0, .25, t) * (dark ? .015 : 1) * (1 - ss(4.35, 4.75, t)) }; } },
];
