'use strict';
/* Klon 5: Hain. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. CARDS: klon kartı. */
const DUR = 40, BEAT = .5, PULSE = [12, 32], TITLE = [38.2, 'HAİN', "Joseph Warton'ın klonları"];
const CAPS = [[.7, 3.8, "Joseph Warton'ın bir klonu daha vardı."], [36.5, 38.1, 'Korksaydı, kaçardı.']];
const CARDS = [[12, 'KLON 5', 'HAİN']];

Object.assign(FLOORS, { b: 'f_secn', v: 'f_sec', j: 'f_secs' });
Object.assign(SETS, {
  hall: mkSet(['###NNN####D###NNN###', ...Array(4).fill('#vvvvvvvvvvvvvvvvvv#'), 'LLLLLLLLLLLLLLLLLLLL']),
  brig: mkSet(['RRDRRRRNNNRRRRDRR', 'RbbbbbbbbbbbbbbbR', 'RvvvvvvvvvvvvvvvR', 'RvvvvvvvvvvvvvvvR', 'RvvvvvvvvvvvvvvvR', 'RjjjjjjjjjjjjjjjR', 'LLLLLLLLLLLLLLLLL']),
});
const SAY = { hain: '#ffb3ab', asci: '#fff1d6', grd: '#ff8f86' }, RED = [1, .12, .08];

/* ---- mekanlar ---- */
function tunnel(K, lamp = .8) {
  const fl = hash(Math.floor(K.rt * 9), 4) > .14 ? 1 : .3; drawSet(K, SETS.maint, { lamps: [[5.5, lamp * fl, [1, .74, .42]]] });
  K.prop('canister', 1.7, 1.7, { s: 1.1 }); K.prop('crate', 9.2, 1.7); K.prop('crate', 2.8, 1.5, { s: .9 }); K.bb('posSyn', 7.4, 1.03, { y: .4 }); K.bb('paper', 3.4, 4.2, {});
}
function brig(K, o = {}) {
  const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU), a = o.alarm || 0;
  drawSet(K, SETS.brig, { doors: { 2: o.in || 0, 14: o.hos || 0 }, doorSprs: { 2: 'doorSec', 14: 'doorHos' }, lamps: [[4.9, .85 - a * .1], [11.6, .85 - a * .1]] });
  for (const x of [6.3, 10.7]) { K.prop('comSec', x, 1.5); K.light(x, .8, 2.1, 2.4, [.4, .6, 1], .5); }
  K.prop('lockSec', 12.2, 1.35, { s: 1.05 }); K.prop('lockSec', 13.1, 1.35, { s: 1.05 }); K.bb('posLogo', 3.8, 1.03, { y: .4 }); K.bb('posObey', 15.6, 1.03, { y: .4 });
  K.prop('desk', 8.5, 3.05, {}); K.prop('office', 8.5, 2.35, {}); K.prop('plant5', 1.5, 5.3); K.prop('plant1', 15.5, 5.3);
  if (o.box !== 0) K.bb('donuts', 8.45, 3.12, { y: .62, s: .7 });
  for (const x of [4.4, 9.95]) K.bb(a ? 'fireOn' : 'fireOff', x, 1.03, { y: .55 }); if (a) for (const x of [4.4, 9.95, 15]) K.light(x, .9, 1.9, 6.5, [1, .1, .06], a * (.2 + .45 * p));
}

/* ---- dövüş takımı ---- */
const sum = (F, f) => F.reduce((a, v) => a + f(v), 0);
function fall(K, skin, x, z, b, s = 1, o = {}) {                              // vurulan karakter yana devrilir; b: vuruştan beri geçen süre
  const f = clamp(b / .5), g = f * f; K.pool(x + s * 1, z + .1 + (o.dz || 0), ss(.35, 1.1, b), o.pool || 1);
  K.actor(skin, x + s * .85 * f, z + (o.dz || 0) * f, 's', { rot: -1.57 * s * g, pivot: lerp(.6, .3, g), noShadow: g > .9, y: Math.sin(f * Math.PI) * .12, sc: o.sc });
}
function gunshot(K, x, y, z, s, d, X) {                                      // namlu alevi, mermi izi, kovan. s: yön (+1 sağ), d: ateşten beri, X: hedef
  if (d < 0) return;
  if (d < .08) { K.bb('muzzle', x + s * .12, z + .06, { y: y - .1, s: .9, e: 1 }, 2); K.light(x + s * .3, y, z + .4, 5, [1, .8, .45], 1.8); const u = lerp(x + s * .2, X, clamp(d / .05)); K.spark(u, y + .06, z + .02, .24, [1, .85, .4], 1, 1, .02); }
  const u = Math.min(d, .5); K.bb('white', x - s * (.1 + u), z + .12 + u * .4, { y: Math.max(.01, y + u * 1.6 - 5 * u * u), s: .28, tint: [.95, .7, .25], rot: u * 14 });
}
function bolt(K, x, y, z, rot = 0, a = 1) { K.bb('laser', x, z, { y: y - .3, rot: Math.PI / 2 + rot, s: .9, e: 1, a }, 2); K.light(x, y, z + .4, 2.6, RED, 1 * a); }
function slash(K, x, y, z, d) {                                               // kılıç yayı: d vuruştan beri
  if (d < -.12 || d > .4) return; const k = clamp((d + .12) / .16), a = d < .04 ? 1 : 1 - ss(.04, .4, d), A = 2.5, B = -.7, n = 14, r = .82; let p;
  for (let i = 0; i <= n * k; i++) { const u = i / n, an = lerp(A, B, u), w = .2 * Math.sin(u * Math.PI) + .02, c = Math.cos(an), s = Math.sin(an), q = [[x + c * r, y + s * r, z], [x + c * (r - w), y + s * (r - w), z]]; if (p) { K.q(2, 'white', [p[0], q[0], q[1], p[1]], { tint: [1, .25, .2], a: a * (.3 + u * .7), e: 1 }); } p = q; }
  K.light(x, y, z + .8, 5, RED, 1.6 * a);
}
const saber = (K, x, z, i = 1) => { K.light(x, .75, z + .6, 3.4, RED, 1.1 * i * (K.calm ? 1 : .9 + .1 * Math.sin(K.rt * 50))); K.glow(x, .72, z + .02, .75, RED, .22 * i); };
const guards = (n) => ['GÜVENLİK: ' + n, n ? '#ff8f86' : '#7de08a'];

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 5.5, .6, 2.9, 7.4, 35, -6], [4, 5.5, .72, 3.1, 3.7, 29, 0]], draw(K, t) {                                    // görev
    tunnel(K, .7); K.drips([[0, 5.5, 3.2]], -3, t, .8, 3); K.actor('hain', 5.5, 3.2, 's', { sc: .08 });
    K.bb('pda', 5.76, 3.24, { y: .34, s: .3, e: .45 }); K.light(5.65, .7, 3.7, 1.8, t > 2 ? [1, .3, .25] : [.55, .8, 1], .9 + hit(t, 2, 5));
    if (t > 2) K.hud.push([tr('GÖREV: GÜVENLİĞİ YOK ET').slice(0, Math.ceil((t - 2) * 26)), '#ff5a4e']); return { amb: [.2, .17, .22], set: 'maint', punch: hit(t, 2) * .5 }; } },

  { t: [4, 8], cam: [[0, 5.5, .6, 3, 8, 35, 6], [4, 5.5, .65, 3.2, 5.6, 32, 0]], draw(K, t) {                                         // ekip toplanıyor
    tunnel(K); K.prop('syn', 5.5, 4.35); const a = at([[0, 9.8, 3.4, 'w'], [1.1, 7.2, 3.3, 'w'], [9, 7.2, 3.3, 'w']], t), m = at([[.4, 1.2, 3.5, 'e'], [1.6, 3.8, 3.3, 'e'], [9, 3.8, 3.3, 'e']], t);
    K.drips([[0, 5.5, 3.2]], -7, t, .8, 3); K.actor('hain', 5.5, 3.2, t < 1 ? 's' : t < 2.9 ? 'e' : 'w', { sc: .14 }); K.actor('asci', a.x, a.z, a.dir); K.actor('mim', m.x, m.z, m.dir);
    K.tell('Çorba nasıl?', 5.5, 3.2, 1, 1.95, t, SAY.hain, 1.45); K.tell('Kanlı.', a.x, a.z, 2, 2.95, t, SAY.asci, 1.45); K.tell('...', m.x, m.z, 3, 3.9, t, '#ffffff', 1.45);
    K.light(5.5, 1.2, 4.6, 4.5, [1, .85, .7], .7); return { amb: [.24, .2, .25], set: 'maint' }; } },

  { t: [8, 10], cam: [[0, 5.5, .75, 3.9, 5.4, 30, 0], [2, 5.5, .85, 3.9, 4.6, 28, 0]], draw(K, t) {                                     // silah sandığı
    tunnel(K, .5); K.prop('synOpen', 5.5, 4.3, { s: 1.1, sy: 1 + hit(t, 0, 9) * .12 }); K.light(5.5, .8, 4.8, 3, [1, .35, .3], .9); K.glow(5.5, .6, 4.28, 1, [1, .25, .2], .25);
    K.actor('hain', 5.5, 3.1, 's', { sc: .2 }); K.actor('asci', 7.5, 3.5, 'w'); K.actor('mim', 3.5, 3.5, 'e');
    [['revolver', 1, 0], ['c20r', -1, .5], ['pistol', .52, 1], ['esOff', -.5, 1.5]].forEach(([n, dx, t0]) => { if (t < t0) return; const k = ss(t0, t0 + .22, t), x = 5.5 + dx * k, y = lerp(.35, dx * dx > .3 ? .75 : 1.32, k) + Math.sin(t * 4 + dx) * .02; K.bb(n, x, 4.4, { y, s: 1 + hit(t, t0, 8) * .5, e: .4 }); K.glow(x, y + .1, 4.38, .45, [1, .8, .7], .15 + hit(t, t0, 6) * .5); });
    return { amb: [.2, .16, .2], set: 'maint', punch: [0, .5, 1, 1.5].reduce((s, v) => s + hit(t, v, 9), 0) * .8 }; } },

  { t: [10, 12], cam: [[0, 5.5, .72, 3.2, 3.1, 25, 0], [2, 5.5, .8, 3.2, 2.5, 24, 0]], draw(K, t) {                                   // kılıç yanıyor
    const on = t >= 1, f = ss(1, 1.12, t); tunnel(K, on ? .04 : .12);
    K.actor('asci', 6.55, 2.75, 's', { hold: ['gun_r'], e: .05 + f * .1 }); K.actor('mim', 4.45, 2.75, 's', { hold: ['c20_r', 'c20_l'], e: .05 + f * .1 });
    K.actor('hain', 5.5, 3.2, 's', { sc: .28, e: .08 + f * .2, hold: on ? ['es_r'] : null }); if (on) { saber(K, 5.15, 3.2, 1.2 + hit(t, 1, 5) * 1.6); K.burst(5.2, .8, 3.25, t - 1, 16, [1, .4, .3], 1.8, 3, .02); }
    K.tell('Korkan var mı?', 5.5, 3.2, .1, .95, t, SAY.hain, 1.2); return { amb: mix3([.12, .11, .16], [.14, .06, .08], f), set: 'maint', punch: hit(t, 1) * 1.4, shake: ss(1.2, 2, t) * .3, flash: hit(t, 1, 9) * .25 }; } },

  { t: [12, 16], cam: [[0, 3.2, .7, 2.9, 6.6, 29, -6], [2.4, 8.4, .7, 2.8, 6, 29, 2], [3, 10, .75, 2.4, 5, 28, 0], [4, 10.4, .8, 2, 3.8, 27, 0]], draw(K, t) {   // koridor yürüyüşü
    const op = ss(3, 3.25, t); drawSet(K, SETS.hall, { doors: { 10: op }, doorSprs: { 10: 'doorSec' }, doorCol: DOORLIT, lamps: [[2.4, .45], [8.2, .5], [12.8, .5], [17.6, .45]] });
    K.bb('posObey', 8.9, 1.03, { y: .4 }); K.bb('posDonut', 12.1, 1.03, { y: .4 }); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 7.2, 1.45); if (op) K.light(10.5, 1, 1.8, 5, DOORLIT, op);
    const go = (dx, z, x1) => at([[0, 2.9 - dx, z, 'e'], [2.5 + dx * .08, x1, z, 'n'], [9, x1, z, 'n']], t), h = go(0, 2.8, 10.35), a = go(1.3, 3.25, 9.1), m = go(2.5, 2.9, 7.9), sw = sum([3], (v) => hit(t, v, 7));
    K.drips([[0, 2.9, 2.8], [2.5, 10.35, 2.8], [9, 10.35, 2.8]], .1, t, .3, 5);
    K.actor('mim', m.x, m.z, t > 2.7 ? 'e' : m.dir, { hold: ['c20_r', 'c20_l'] }); K.actor('hain', h.x, h.z - ss(2.6, 3, t) * .7, h.dir, { sc: .36, hold: ['es_r'] }); K.actor('asci', a.x, a.z, t > 2.8 ? 'e' : a.dir, { hold: ['gun_r'] });
    saber(K, h.x + .2, h.z, 1); slash(K, 10.5, .75, 1.35, t - 3); K.burst(10.5, .7, 1.2, t - 3, 34, [1, .75, .4], 3, 8);
    K.tell('Servis başlıyor.', a.x, a.z, 3.1, 3.95, t, SAY.asci, 1.45); return { amb: [.33, .29, .34], set: 'hall', punch: hit(t, 0) * 1.4 + hit(t, 3), shake: sw * .6, flash: hit(t, 0, 8) * .3 }; } },

  { t: [16, 20], cam: [[0, 5.4, .7, 3.2, 8.8, 33, 4], [1, 5.8, .7, 3.3, 7.6, 31, 2], [1.8, 7.4, .7, 3.5, 9.4, 32, 0], [3, 7.9, .7, 3.5, 9, 31, -2], [4, 8, .7, 3.5, 8.6, 31, -2]], draw(K, t) {   // baskın
    const M = [2, 2.25, 2.5, 2.75, 3], al = ss(1.2, 1.5, t); brig(K, { in: ss(0, .2, t), alarm: al });
    const a = at([[0, 2.5, 1.3, 's'], [.7, 4.2, 3.4, 'e'], [9, 4.2, 3.4, 'e']], t), h = at([[.25, 2.5, 1.2, 's'], [1.1, 3, 2.5, 'e'], [2, 3, 2.5, 'e'], [3.6, 6, 3.5, 'e'], [9, 6, 3.5, 'e']], t), m = at([[.5, 2.5, 1.2, 's'], [1.6, 5, 4.7, 'e'], [9, 5, 4.7, 'e']], t);
    const g2 = at([[0, 9.7, 3.5, 'w'], [1.4, 9.7, 3.5, 'w'], [2.9, 10.35, 4.85, 'w'], [9, 10.35, 4.85, 'w']], t), k2 = sum(M, (v) => hit(t, v, 12));
    if (t < 1.03) K.actor('grd1', 7.2, 3.45, t < .35 ? 'e' : 'w'); else fall(K, 'grd1', 7.3, 3.5, t - 1.03, 1, { pool: 1 });
    if (t < 3.03) K.actor('grd2', g2.x + k2 * .06, g2.z, t < 1 ? 'w' : g2.dir, { shake: t > 1.1 ? .05 : 0, rot: -k2 * .12, foot: 1 }); else fall(K, 'grd2', 10.35, 4.9, t - 3.03, 1, { pool: 3 });
    if (t > .5) K.actor('mim', m.x - k2 * .04, m.z, m.dir, { hold: ['c20_r', 'c20_l'], rot: k2 * .05, foot: 1 }); if (t > .25) { K.actor('hain', h.x, h.z, h.dir, { sc: .45, hold: ['es_r'] }); saber(K, h.x + .2, h.z); }
    K.actor('asci', a.x - hit(t, 1, 10) * .1, a.z, a.dir, { hold: ['gun_r'], rot: hit(t, 1, 10) * .12, foot: 1 });
    gunshot(K, a.x + .5, .55, a.z, 1, t - 1, 7); K.burst(7.3, .8, 3.5, t - 1.02, 30, [.8, .04, .06], 3, 11, .035, 1);
    M.forEach((v, i) => { const T = at([[0, 9.7, 3.5], [1.4, 9.7, 3.5], [2.9, 10.35, 4.85], [9, 10.35, 4.85]], v).x; gunshot(K, m.x + .55, .5, m.z, 1, t - v, T); K.burst(T, .7, 4.9, t - v - .04, 11, [.8, .04, .06], 2.3, 30 + i, .033, 1); });
    K.tell('Yemek mi geldi?', 7.2, 3.45, .1, .95, t, SAY.grd, 1.45); K.tell('Afiyet olsun.', a.x, a.z, 1.15, 2.3, t, SAY.asci, 1.45); K.tell('KOD KIRMIZI!', g2.x, g2.z, 1.35, 2.7, t, SAY.grd, 1.45); K.tell('...', m.x, m.z, 3.2, 3.95, t, '#ffffff', 1.45);
    K.hud.push(guards(t < 1 ? 4 : t < 3 ? 3 : 2)); return { amb: mix3([.42, .4, .44], [.42, .38, .44], al), set: 'brig', punch: hit(t, 1) * 1.5 + k2 * .4 + hit(t, 3) * .8, shake: hit(t, 1, 6) * .6 + k2 * .4, flash: hit(t, 1, 12) * .14 }; } },

  { t: [20, 26], freeze: [4.05, 1.15], end: ['TEMİZ KESİM', 'Lazer işe yaramadı'], cam: [[0, 9.3, .7, 3.6, 8.8, 31, 4], [2, 10.4, .72, 3.6, 6.8, 29, 0], [3.4, 11.6, .75, 3.6, 4.8, 27, -2], [4, 11.9, .8, 3.6, 3.6, 26, -3], [4.2, 11.9, .8, 3.6, 3.5, 26, -3], [4.9, 11.7, .7, 3.6, 4.6, 29, 0]], draw(K, t) {   // kılıç lazere karşı
    const F = [.5, 1, 1.5, 2, 2.5, 3], P = [[0, 6, 3.7, 'e'], [3.4, 10.6, 3.7, 'e'], [3.86, 10.6, 3.7, 'e'], [4, 11.5, 3.7, 'e'], [9, 11.5, 3.7, 'e']], h = at(P, t), gx = lerp(12.2, 12.7, ss(2, 3.6, t)), b = t - 4, kd = sum(F, (v) => hit(t, v + .1, 11)), kf = sum(F, (v) => hit(t, v, 12));
    brig(K, { alarm: 1, box: t < 1.62 ? 1 : 0 }); K.pool(8.3, 3.55, 1, 1); K.actor('grd1', 8.15, 3.5, 's', { rot: -1.57, pivot: .3, noShadow: 1 });
    K.actor('grd2', 11.2, 4.9, 's', { rot: -1.57, pivot: .3, noShadow: 1 }); K.pool(11.3, 5, 1, 3); K.drips(P, .1, Math.min(t, 4), .24, 9);
    if (b < .04) K.actor('grd3', gx + kf * .04, 3.7, 'w', { hold: ['las_r', 'las_l'], shake: .03 + ss(2, 3.5, t) * .05, rot: kf * -.04, foot: 1 }); else fall(K, 'grd3', gx, 3.7, b - .04, 1, { pool: 5, dz: -.7 });
    K.actor('hain', h.x - kd * .04, h.z, 'e', { sc: lerp(.5, .7, ss(0, 4, t)), hold: ['es_r'], rot: kd * .08 + (ss(3.7, 3.92, t) * .22 - ss(3.92, 4.02, t) * .5) * (1 - ss(4.2, 4.5, t)), foot: 1 }); saber(K, h.x + .3, h.z, 1 + kd * .8);
    F.forEach((v, i) => { const d = t - v, X = at(P, v + .1).x + .5; if (d < 0) return; if (d < .08) K.light(gx - .5, .6, 4, 4, RED, 1.4);
      if (d < .1) bolt(K, lerp(gx - .6, X, d / .1), .62, 3.72); else if (d < .5) { const u = d - .1, an = [2.2, .9, 2.75, 1.5, .7, 2.4][i]; bolt(K, X + Math.cos(an) * u * 9, .62 + Math.sin(an) * u * 6, 3.72, an, 1 - ss(.25, .4, u)); }
      K.burst(X, .65, 3.76, d - .1, 14, [1, .5, .35], 2.8, 50 + i, .022); if (d > .1 && d < .22) K.bb('lasHit', X, 3.78, { y: .35, s: .8, e: 1, rot: i }, 2); });
    K.burst(8.45, .8, 3.2, t - 1.62, 26, [1, .5, .72], 2.6, 77, .04, 1); slash(K, gx - .5, .62, 3.82, b); K.burst(gx, .7, 3.8, b, 46, [.8, .04, .06], 3.4, 81, .038, 1);
    K.tell('Teslim ol!', gx, 3.7, .1, 1.1, t, SAY.grd, 1.45); K.tell('Neden durmuyor?!', gx, 3.7, 1.75, 2.95, t, SAY.grd, 1.45); K.tell('Korkmuyorum.', h.x, 3.7, 2.95, 3.85, t, SAY.hain, 1.45);
    K.hud.push(guards(t < 4 ? 2 : 1)); K.light(h.x, 1.3, 5, 4, [1, .9, .85], .55); return { amb: [.42, .38, .44], set: 'brig', punch: kd * .35 + hit(t, 4) * 1.7, shake: kd * .25 + hit(t, 4, 5) * .8, flash: hit(t, 4, 10) * .24 }; } },

  { t: [26, 32], freeze: [4.55, .95], end: ['GÖREV TAMAM', 'Güvenlik kalmadı'], cam: [[0, 13.6, .7, 2.6, 5, 29, -4], [1, 12.6, .7, 3.4, 7, 31, -2], [2, 11.8, .7, 3.6, 9.6, 32, 2], [3.8, 12.2, .72, 3.6, 8, 30, 3], [4.5, 13.7, .8, 3.7, 3.9, 27, -3], [4.7, 13.7, .8, 3.7, 3.8, 27, -3], [5.2, 13.5, .7, 3.7, 4.6, 29, 0]], draw(K, t) {   // güvenlik şefi
    const S = [1, 1.5], A = [2, 2.5, 3, 3.5], M = [2, 2.125, 2.25, 2.625, 2.75, 2.875, 3.125, 3.25, 3.375, 3.625], C = [2.25, 2.75, 3.25], b = t - 4.5, all = [...A, ...M, ...C];
    const P = [[0, 11.5, 3.7, 'e'], [4, 11.5, 3.7, 'e'], [4.45, 13.8, 3.8, 'e'], [9, 13.8, 3.8, 'e']], h = at(P, t), o = at([[.1, 14.5, 1.2, 's'], [.9, 14.7, 3.8, 'w'], [9, 14.7, 3.8, 'w']], t), kh = sum(all, (v) => hit(t, v + .03, 16)), ko = sum(S, (v) => hit(t, v, 11)), kc = sum(S, (v) => hit(t, v + .08, 8)), jump = Math.sin(clamp((t - 4) / .45) * Math.PI);
    brig(K, { alarm: 1, box: 0, hos: ss(0, .2, t) - ss(1.2, 1.4, t) }); for (const [n, x, z, p] of [['grd1', 8.15, 3.5, 1], ['grd2', 11.2, 4.9, 3], ['grd3', 13.55, 3, 5]]) { K.pool(x + .12, z + .06, 1, p); K.actor(n, x, z, 's', { rot: -1.57, pivot: .3, noShadow: 1 }); }
    K.drips(P, .1, Math.min(t, 4), .16, 15); K.actor('asci', 8.7 - sum(A, (v) => hit(t, v, 10)) * .08, 3.9, 'e', { hold: ['gun_r'], rot: sum(A, (v) => hit(t, v, 10)) * .1, foot: 1 }); K.actor('mim', 9.6 - sum(M, (v) => hit(t, v, 16)) * .03, 4.7, 'e', { hold: ['c20_r', 'c20_l'] });
    if (b < .04) K.actor('hos', o.x + kh * .05, o.z, o.dir, { hold: ['hosg_r', 'hosg_l'], rot: -clamp(kh, 0, 1.4) * .08, foot: 1 }); else fall(K, 'hos', 14.7, 3.8, b - .04, 1, { pool: 1 });
    K.actor('hain', h.x - kc * .12, h.z, 'e', { sc: lerp(.7, .95, ss(1, 4, t)), y: jump * .75, hold: t > 1.9 ? ['es_r', 'gun_l'] : ['es_r'], rot: kc * .12 + (ss(4, 4.18, t) * .2 - ss(4.28, 4.5, t) * .5) * (1 - ss(4.7, 5, t)), foot: 1 }); saber(K, h.x + .3, h.z, 1 + jump * .6);
    S.forEach((v, i) => { const d = t - v; if (d >= 0 && d < .08) bolt(K, lerp(14.1, 11.8, d / .08), .62, 3.82); K.burst(11.6, .68, 3.76, d - .08, 14, [.8, .04, .06], 2.2, 90 + i, .035, 1); if (d > .08 && d < .2) K.bb('lasHit', 11.7, 3.78, { y: .35, s: .8, e: 1 }, 2); });
    A.forEach((v) => gunshot(K, 9.2, .55, 3.9, 1, t - v, 14.4)); M.forEach((v) => gunshot(K, 10.15, .5, 4.7, 1, t - v, 14.4)); C.forEach((v) => gunshot(K, 12, .55, 3.74, 1, t - v, 14.4));
    all.forEach((v, i) => { K.burst(14.45, .65 + hash(i, 5) * .3, 3.86, t - v - .04, 6, [1, .8, .45], 2.6, 110 + i, .02); K.burst(14.5, .7, 3.86, t - v - .04, 4, [.8, .04, .06], 2, 140 + i, .032, 1); });
    slash(K, 14.25, .65, 3.92, b); K.burst(14.6, .75, 3.9, b, 50, [.8, .04, .06], 3.6, 171, .04, 1);
    K.tell('Ekibim nerede?!', o.x, o.z, .7, 1.7, t, SAY.grd, 1.5); K.tell('Gıdıkladı.', h.x, h.z, 1.6, 2.6, t, SAY.hain, 1.45); K.tell('Bu ne inat?!', o.x, o.z, 2.8, 3.9, t, SAY.grd, 1.5);
    K.hud.push(guards(t < 4.5 ? 1 : 0)); K.light(12.5, 1.3, 5, 5, [1, .9, .85], .55); return { amb: [.42, .38, .44], set: 'brig', punch: ko * .5 + kh * .15 + hit(t, 4.5) * 1.8, shake: clamp(kh * .3 + ko * .4) + hit(t, 4.5, 5), flash: hit(t, 4.5, 10) * .28 }; } },

  { t: [32, 36], cam: [[0, 12.4, .7, 3.6, 7.2, 32, 3], [3.5, 12.4, .8, 3.8, 3.9, 27, 0], [4, 12.4, .8, 3.8, 3.8, 27, 0]], draw(K, t) {   // hainin haini
    brig(K, { alarm: .7, box: 0 }); for (const [n, x, z, p] of [['grd1', 8.15, 3.5, 1], ['grd2', 11.2, 4.9, 3], ['grd3', 13.55, 3, 5], ['hos', 15.55, 3.8, 1]]) { K.pool(x + .12, z + .06, 1, p); K.actor(n, x, z, 's', { rot: -1.57, pivot: .3, noShadow: 1 }); }
    const a = lerp(9.4, 11.1, ss(0, 1, t)), m = lerp(15.4, 13.7, ss(.1, 1.3, t)), mz = lerp(5, 3.85, ss(.1, 1.3, t)), off = t > 1.2; K.drips([[0, 12.4, 3.8]], -2, t, .12, 21); K.pool(12.4, 3.95, .6 + t * .1, 5);
    K.actor('asci', a, 3.8, 'e', { hold: ['gun_r'] }); K.actor('mim', m, mz, 'w', { hold: ['c20_r', 'c20_l'] }); K.actor('hain', 12.4, 3.8, inR(t, 1.1, 1.9) ? 'w' : inR(t, 1.9, 2.5) ? 'e' : 's', { sc: 1, hold: off ? null : ['es_r'] }); if (!off) saber(K, 12.2, 3.8, 1 - ss(1, 1.2, t));
    if (t > .5) K.hud.push([tr('YENİ GÖREV: TEK SAĞ KALAN OL').slice(0, Math.ceil((t - .5) * 30)), '#ff5a4e']); K.light(12.4, 1.4, 5, 4.2, [1, .88, .82], .9);
    K.tell('Kişisel değil.', a, 3.8, 1.1, 2, t, SAY.asci, 1.45); K.tell('...', m, mz, 1.9, 2.6, t, '#ffffff', 1.45); K.tell('Biliyorum.', 12.4, 3.8, 2.6, 3.45, t, SAY.hain, 1.45);
    return { amb: [.34, .3, .36], set: 'brig', punch: hit(t, .5) * .4, fade: t < 3.5 ? 1 : 0 }; } },

  { t: [36, 40], cam: [[0, 3.6, .8, 1.9, 4.6, 26, 0], [4, 3.2, .72, 2.1, 5.8, 28, 2]], draw(K, t) {                                    // beşinci atkı
    room(K, t, { pod: 'B', scarves: 1, lamp: .42, desk: .55, podI: .5 }); K.light(3.2, 1.3, 2.7, 3.8, [1, .86, .78], .85);
    [1.2, 1.95, 2.7, 3.45, 4.25].forEach((x, i) => { K.bb('hang' + i, x, 1.04, { y: .22, s: 1.05, rot: i < 4 ? Math.sin(K.rt * 1.1 + i) * .012 : Math.sin(t * 6) * .16 * Math.exp(-t * .9) });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x - .07, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i % 5), x - .55, .65, x + .45, 1.65, .012, {}, 1); });
    K.actor('joe', 4.75 - ss(1.1, 1.5, t) * .1, 1.75 + ss(.7, 1.1, t) * .25, t < .8 ? 'n' : 's', { sc: 0, shake: .035 }); return { amb: [.2, .18, .26], set: 'room', fade: ss(0, .4, t) * (1 - ss(1.9, 2.8, t)) }; } },
];
