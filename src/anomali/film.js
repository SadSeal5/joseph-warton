'use strict';
/* Klon 6: Araştırma Direktörü. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar ve direktörün notları. */
const DUR = 40, BEAT = .5, PULSE = [12, 30], TITLE = [38.3, 'ARAŞTIRMA DİREKTÖRÜ', "Joseph Warton'ın klonları"];
const CAPS = [[.5, 2, 'Klon 6, Araştırma Direktörü oldu.'], [14, 15.8, 'Not 1: Çarpıyor.'], [18, 19.8, 'Not 2: Işınlıyor.'], [22, 23.8, 'Not 3: Yakıyor.'], [25.5, 27.3, 'Not 4: Çekiyor.'], [35, 36.4, 'Not 5: Güzel.'], [36.9, 38.2, 'Korksaydı, bakmazdı.']];
const CARDS = [[12, 'KLON 6', 'DİREKTÖR']];

Object.assign(FLOORS, { b: 'f_scin', j: 'f_scis' });
Object.assign(SETS, {
  ofis: mkSet(['####NNN#D###', '#bbbbbbbbbb#', ...Array(3).fill('#hhhhhhhhhh#'), '#jjjjjjjjjj#', 'LLLLLLLLLLLL']),
  kori: mkSet(['###NNN####D###NNN###', ...Array(4).fill('#ssssssssssssssssss#'), 'LLLLLLLLLLLLLLLLLLLL']),
  oda: mkSet(['RRDRRRRNNNRRRRR', 'RbbbbbbbbbbbbbR', ...Array(5).fill('RhhhhhhhhhhhhhR'), 'RjjjjjjjjjjjjjR', 'LLLLLLLLLLLLLLL']),
});
const SAY = { rd: '#ffb3ab', sci: '#d9c4ff' }, BLUE = [.3, .7, 1], GOLD = [1, .85, .3], FIRE = [1, .5, .15], VOID = [.62, .3, 1];
const A = [9, 4.1];                                                          // anomalinin yeri
const sum = (F, f) => F.reduce((a, v) => a + f(v), 0);

/* ---- laboratuvar: her eşya sırası gelince girdaba kapılabilir ---- */
const STUFF = [['proto', 4.3, 1.6, 1.05, 2.5], ['destr', 5.6, 1.6, 1.05, 2], ['comRd', 10.8, 1.5, 1, 1.5], ['serv', 12.3, 1.6, 1.05, 3], ['serv', 13.4, 1.6, 1.05, 3.5], ['office', 11, 2.6, 1, .5], ['table', 11.3, 5.2, 1, 2.75], ['deskLamp', 11.6, 5.25, .8, 1], ['crate', 3, 6.5, 1, 3.25], ['canister', 13.3, 7, 1.1, 2.25], ['plant1', 1.5, 6.9, 1, 1.75], ['toolbox', 10.8, 7, 1, .75], ['paper', 7, 6.6, 1, .25], ['paper', 11.6, 4.6, 1, .4], ['paper', 5, 2.9, 1, .6]];
function lab(K, o = {}) {
  const t = o.pull ?? -9, a = o.alarm || 0, p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU), lamp = (o.lamp ?? .8) * (t > 0 ? (hash(Math.floor(K.rt * 10), 3) > .3 ? 1 : .2) : 1);
  drawSet(K, SETS.oda, { doors: { 2: o.door || 0 }, doorSpr: 'doorSci', doorCol: DOORLIT, lamps: [[5, lamp], [11.4, lamp]] });
  if (!o.gone) K.bb('posSci', 3.8, 1.03, { y: .4 }); K.bb('posEye', 14.4, 1.03, { y: .4 }); K.bb(a ? 'fireOn' : 'fireOff', 6.5, 1.03, { y: .55 }); if (a) K.light(6.5, .9, 1.9, 7, [1, .1, .06], a * (.2 + .5 * p));
  K.flat('hazardN', A[0] - 1.5, A[1] + .9, A[0] - .5, A[1] + 1.9, .007); K.flat('hazardN', A[0] - .5, A[1] + .9, A[0] + .5, A[1] + 1.9, .007); K.flat('hazardN', A[0] + .5, A[1] + .9, A[0] + 1.5, A[1] + 1.9, .007);
  STUFF.forEach(([n, x, z, s, t0], i) => { const sp = n === 'serv' ? 'serv' + Math.floor(K.rt * 5 + i) % 3 : n, y0 = n === 'deskLamp' ? .62 : 0; if (o.gone) return;
    if (t < t0) { const j = t > t0 - .8 ? (hash(Math.floor(K.rt * 24), i) - .5) * .06 : 0; if (n === 'comRd') K.light(x, .8, 2.1, 2.4, [1, .5, .9], .5); return y0 ? K.bb(sp, x, z, { y: y0, s }) : K.prop(sp, x + j, z, { s }); }
    const u = clamp((t - t0) / 1.7), k = u * u, r = 1 - k, an = k * 6 * (i % 2 ? 1 : -1), dx = (x - A[0]) * r, dz = (z - A[1]) * r, c = Math.cos(an), q = Math.sin(an);
    if (u < 1) K.bb(sp, A[0] + dx * c - dz * q, A[1] + .1 + (dx * q + dz * c) * .8, { y: lerp(y0, .75, ss(0, .8, u)), s: s * lerp(1, .15, k), rot: k * 11 * (i % 2 ? 1 : -1) }); });
}
function anomaly(K, kind, s = 1.3, o = {}) {
  const [x, z] = A, fr = (n, f) => Math.floor(K.rt * f) % n, bob = Math.sin(K.rt * 2.2) * .05, y = (kind === 'vort' ? .3 + .42 * s : .72) + bob, put = (n, k, m = 1, e = {}) => K.bb(n, x, z + (e.dz || 0), { y: y - .6 * k, s: k, e: .9, ...e }, m), [col, i] = { flux: [GOLD, .62], blue: [BLUE, .7], pyro: [FIRE, .9], vort: [VOID, .75] }[kind], fl = K.calm ? .9 : .8 + .2 * noise1(K.rt * 12, 7);
  K.shadow(x, z, .5 * s, .6); K.light(x, .9, z + .7, 5 + s * 1.4, col, i * fl * (o.i ?? 1)); K.light(x, .9, z - .8, 4 + s, col, i * .6 * fl * (o.i ?? 1)); K.glow(x, y, z - .02, 1.2 * s, col, .28 * fl);
  if (kind === 'flux') put('flux' + fr(6, 12), s * 1.25); if (kind === 'blue') { put('blue' + fr(8, 10), s * 1.2); K.glow(x, y, z + .01, .5 * s, BLUE, .4); }
  if (kind === 'pyro') { for (let j = 0; j < 3; j++) put('pyro' + fr(4, 7 + j), s * (1.05 - j * .22), 1, { tint: [[1, .35, .12], [1, .6, .2], [1, .95, .6]][j], rot: K.rt * (j - 1) * .8, dz: j * .01 }); for (let j = 0; j < 14; j++) { const u = (K.rt * (.7 + hash(j, 2) * .6) + hash(j, 3)) % 1, a = hash(j, 4) * TAU; K.spark(x + Math.cos(a) * .5 * s, y - .3 + u * 1.4, z + .05 + Math.sin(a) * .2, .03, [1, .7, .3], 1 - u); } }
  if (kind === 'vort') { put('vort' + fr(4, 9), s * 1.2, 1, { rot: -K.rt * 2.2, e: .5 }); put('vort' + fr(4, 7), s * .85, 1, { rot: K.rt * 3, dz: .01, e: .25 }); K.bb('blob', x, z + .02, { y: y - .33 * s, s: .55 * s });
    for (let j = 0; j < 60; j++) { const u = (K.rt * (.45 + hash(j, 31) * .5) + hash(j, 32)) % 1, a = hash(j, 33) * TAU + u * u * 5, r = (1 - u * u) * (2 + s * 1.7) + .25 * s; K.spark(x + Math.cos(a) * r, Math.max(.04, y + Math.sin(a) * r * .55), z + .03 + Math.sin(a) * .2, .022, j % 3 ? [.75, .5, 1] : [1, .85, 1], .8 * Math.sin(u * Math.PI)); } }
}
const tool = (K, x, z, dir) => K.bb('neut', x + (dir === 'w' ? -.24 : .24), z + .03, { y: .36, s: .5, e: .3 });
const zone = (s, c) => ['ANOMALİ: ' + s, c];
const flames = (K, x, z, dir, a = 1) => { K.bb(`fire${Math.floor(K.rt * 11) % 6}_${dir}`, x, z + .02, { e: 1, s: a }, 1); K.light(x, .8, z + .6, 3, FIRE, 1.1 * a); };

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 5, .6, 2.8, 7.6, 34, -5], [1.8, 5.6, .7, 2.8, 6, 31, 0], [4, 6, .72, 2.9, 5, 30, 2]], draw(K, t) {          // direktörün odası
    const op = ss(2, 2.2, t), al = ss(2, 2.3, t), p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); drawSet(K, SETS.ofis, { door: op, doorSpr: 'doorSci', doorCol: DOORLIT, lamps: [[3.6, .8 - al * .3], [7.4, .8 - al * .3]] });
    K.prop('comRd', 5.2, 1.6); K.light(5.2, .8, 2.2, 2.6, [1, .5, .9], .7); K.prop('serv' + Math.floor(K.rt * 5) % 3, 2.2, 1.6); K.prop('table', 3.2, 3.6); K.bb('clip', 3.1, 3.66, { y: .62, s: .6 }); K.prop('plant1', 10.3, 1.5); K.bb('posAsk', 3.3, 1.03, { y: .4 }); K.bb('posSciL', 1.25, 1.03, { y: .3 }); K.bb(al ? 'fireOn' : 'fireOff', 10, 1.03, { y: .55 });
    if (al) { K.light(8.5, .9, 1.7, 5, DOORLIT, op); K.light(10, .9, 1.9, 7, [1, .1, .06], al * (.3 + .6 * p)); }
    K.actor('rd', 5.2, 2.7, t < 1 ? 'n' : t < 2.15 ? 's' : 'e', { sc: .05 }); const s = at([[2.1, 8.5, 1.2, 's'], [2.5, 7.4, 2.8, 'w'], [9, 7.4, 2.8, 'w']], t); if (t > 2.1) K.actor('sci1', s.x, s.z, s.dir, { shake: .08 });
    K.tell('Anomali büyüyor!', s.x, s.z, 2.3, 3.15, t, SAY.sci, 1.45); K.tell('Güzel.', 5.2, 2.7, 3.2, 3.95, t, SAY.rd, 1.45); return { amb: [.4, .39, .46], set: 'ofis', punch: hit(t, 2) * .5 }; } },

  { t: [4, 8], cam: [[0, 5.6, .7, 2.8, 7.4, 31, 5], [2.6, 8.4, .7, 2.6, 6.4, 30, 0], [4, 10.3, .8, 2, 4, 27, -2]], draw(K, t) {      // herkes kaçar, o gider
    const op = ss(3, 3.2, t), p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU), fl = hash(Math.floor(K.rt * 8), 9) > .25 ? 1 : .3; drawSet(K, SETS.kori, { door: op, doorSpr: 'doorSci', doorCol: GOLD, lamps: [[2.4, .6 * fl], [8.2, .6], [12.8, .6 * fl], [17.6, .5]] });
    for (const x of [6.6, 13.5]) { K.bb('fireOn', x, 1.03, { y: .55 }); K.light(x, .9, 1.9, 6, [1, .1, .06], .25 + .5 * p); } K.bb('posSci', 17.6, 1.03, { y: .4 }); K.bb('posEye', 12, 1.03, { y: .4 }); K.prop('plant5', 1.6, 1.5); if (op) K.light(10.5, 1, 1.8, 6, GOLD, op * 1.1);
    const r = at([[0, 2.6, 2.9, 'e'], [2.6, 10.4, 2.9, 'n'], [3.3, 10.4, 2.5, 'n'], [3.9, 10.5, 1.2, 'n'], [9, 10.5, 1.2, 'n']], t);
    for (const [n, t0, z, y] of [['sci1', 0, 3.5, 1.45], ['sci2', .45, 2.3, 1.45]]) { const x = 9.6 - (t - t0) * 5.2; if (t > t0 && x > 1) { K.actor(n, x, z, 'w', { shake: .05, rot: .14, foot: 1 }); K.tell(n === 'sci1' ? 'Kaçın!' : 'Patlayacak!', x, z, t0 + .1, t0 + 1.1, t, SAY.sci, y); } }
    K.drips([[0, 2.6, 2.9], [2.6, 10.4, 2.9], [9, 10.5, 1.2]], .2, t, .5, 4); K.actor('rd', r.x, r.z, r.dir, { sc: .12 }); K.tell('Notlarımı getirin.', r.x, r.z, 1.3, 2.7, t, SAY.rd, 1.45);
    return { amb: [.38, .36, .42], set: 'kori' }; } },

  { t: [8, 12], cam: [[0, 5.2, .7, 3.6, 9, 33, 5], [1.6, 7.6, .75, 3.7, 6.2, 30, 0], [3, 7.9, .8, 3.8, 4.4, 27, 0], [4, 8, .8, 3.8, 3.9, 27, 0]], draw(K, t) {   // yanlış frekans
    const bad = t >= 3, r = at([[.1, 2.5, 1.2, 's'], [.5, 2.9, 3.4, 'e'], [1.5, 7, 4.2, 'e'], [9, 7, 4.2, 'e']], t); lab(K, { door: ss(0, .2, t) - ss(.8, 1, t), alarm: bad ? 1 : 0 });
    anomaly(K, 'flux', 1 + (bad ? ss(3, 3.9, t) * .7 : 0) + hit(t, 3, 6) * .5, { i: bad ? 1.3 : .9 }); if (t > .1) { K.actor('rd', r.x, r.z, r.dir, { sc: .18, hold: t < 1.8 ? ['ana_r'] : null }); if (t > 1.8) tool(K, r.x, r.z, 'e'); }
    if (inR(t, 2.6, 3.1)) K.glow(7.3, .5, 4.26, .3 + hit(t, 3, 8) * .4, bad ? [1, .2, .15] : [.4, 1, .5], .7); if (bad) { K.burst(9, .75, 4.2, t - 3, 40, [1, .9, .45], 3.4, 6, .028); for (let i = 0; i < 2; i++) { const st = Math.floor(K.rt * 11) + i * 13; K.arc([9, .8, 4.15], [9 + (hash(st, 1) - .5) * 4, hash(st, 2) * 1.6, 4 + (hash(st, 3) - .5) * 2], st, .014, [1, .9, .5]); } }
    K.tell('Merhaba.', 7, 4.2, 1.2, 1.95, t, SAY.rd, 1.45); K.tell('Frekans... sanırım bu.', 7, 4.2, 2, 2.95, t, SAY.rd, 1.45); K.tell('Değilmiş.', 7, 4.2, 3.2, 3.95, t, SAY.rd, 1.45);
    if (t > .4) K.hud.push(bad ? zone('KARARSIZ', '#ff5a4e') : zone('KARARLI', '#7de08a')); return { amb: [.36, .36, .42], set: 'oda', punch: hit(t, 3) * 1.2, shake: bad ? .3 : 0, flash: hit(t, 3, 9) * .25 }; } },

  { t: [12, 16], cam: [[0, 8.2, .75, 3.8, 6.6, 30, -4], [2, 8, .8, 3.8, 4.8, 28, 0], [4, 7.8, .8, 3.8, 4.4, 27, 2]], draw(K, t) {     // 1: elektrik
    const H = [1, 1.5, 2.25, 2.5, 3], k = sum(H, (v) => hit(t, v, 6)), x = 7 + ss(2.6, 3.4, t) * .3 - Math.min(1, k) * .1; lab(K, { alarm: 1, lamp: .55 }); anomaly(K, 'flux', 1.6 + k * .2);
    K.drips([[0, 7, 4.2]], -1, t, .6, 7); K.actor('rd', x, 4.2, 'e', { sc: .26, shake: k * .12, tint: k > .3 && hash(Math.floor(K.rt * 24), 2) > .5 ? [2.1, 1.9, 1.3] : undefined, rot: k * .06, foot: 1 }); tool(K, x, 4.2, 'e');
    if (k > .12) K.bb('elec' + Math.floor(K.rt * 16) % 6, x, 4.24, { e: 1 }, 2);
    for (let i = 0; i < 3; i++) { const st = Math.floor(K.rt * 13) + i * 19; if (i || k > .15) K.arc([9, .8, 4.15], i ? [9 + (hash(st, 1) - .5) * 5, hash(st, 2) * 1.6, 4 + (hash(st, 3) - .5) * 3] : [x + .1, .5 + hash(st, 4) * .5, 4.22], st, i ? .012 : .024, [1, .92, .55]); }
    H.forEach((v, i) => K.burst(x, .7, 4.25, t - v, 14, [1, .9, .5], 2.4, 20 + i, .024)); K.tell('Statik elektrik.', x, 4.2, 3, 3.95, t, SAY.rd, 1.45); K.hud.push(zone('ELEKTRİK', '#ffe07a'));
    return { amb: [.3, .32, .42], set: 'oda', punch: hit(t, 0) * 1.4 + k * .3, shake: .15 + k * .4, flash: hit(t, 0, 8) * .25 }; } },

  { t: [16, 20], cam: [[0, 8.3, .7, 4.1, 9.2, 32, 3], [2.6, 8.1, .7, 4.1, 9, 32, -2], [3, 7.8, .8, 3.9, 6, 30, 0], [4, 7.8, .8, 3.9, 5, 29, 0]], draw(K, t) {   // 2: ışınlanma
    const J = [[-9, 7.3, 4.2, 0, 'e'], [.5, 12, 2.6, 0, 'w'], [1, 5, 5.5, 0, 'e'], [1.5, 11.1, 5.24, .62, 'w'], [2, 4.6, 2.7, 0, 's'], [2.5, 7.4, 6, 0, 'e'], [3, 7.2, 4.2, 0, 'e']], n = J.filter((j) => t >= j[0]).length - 1, [t0, x0, z0, y, dir] = J[n], g = n && n < 6 ? ss(.15, .5, t - t0) * .5 : 0, x = x0 + (dir === 'w' ? -1 : dir === 'e' ? 1 : 0) * g, k = n ? hit(t, t0, 8) : 0;
    lab(K, { alarm: 1, lamp: .6 }); anomaly(K, 'blue', 1.5 + k * .4); K.actor('rd', x, z0, dir, { sc: .33, y, sy: 1 + k * .5, noShadow: y > 0, tint: k > .35 ? [1.3, 1.8, 2.3] : undefined }); tool(K, x, z0 + (y ? .02 : 0), dir);
    J.slice(1).forEach(([v, a, b, h], i) => { const d = t - v, o = J[i]; if (d < 0 || d > .45) return; const f = Math.min(7, Math.floor(d * 18)); K.bb('pin' + f, a, b + .06, { y: h + .1, s: 1.5, e: 1 }, 2); K.bb('pout' + f, o[1], o[2] + .06, { y: o[3] + .1, s: 1.5, e: 1 }, 2); K.light(a, .8, b + .5, 3.5, BLUE, 1 - d * 2); K.burst(o[1], o[3] + .6, o[2] + .05, d, 12, [.5, .85, 1], 2, 60 + i, .025); });
    K.tell('Nerede kalmıştım?', 7.2, 4.2, 3.05, 3.95, t, SAY.rd, 1.45); K.hud.push(zone('IŞINLANMA', '#6fd0ff')); return { amb: [.36, .34, .36], set: 'oda', punch: k * .7, shake: k * .3, flash: k * .12 }; } },

  { t: [20, 24], cam: [[0, 8.2, .75, 3.9, 6.8, 31, -3], [1.4, 7.8, .8, 3.9, 4.8, 28, 0], [4, 7.6, .82, 3.9, 4, 27, 2]], draw(K, t) {   // 3: ateş
    const on = t > .75, B = [.5, 1.5, 2.5], k = sum(B, (v) => hit(t, v, 5)), x = 7.2 + ss(3, 3.6, t) * .3; lab(K, { alarm: 1, lamp: .4 }); anomaly(K, 'pyro', 1.7 + k * .35);
    for (const [i, fx, fz, t0] of [[0, 10.1, 5.9, .5], [1, 6, 5.6, .7], [2, 8, 2.7, .6], [3, 12, 3.6, 1.5], [4, 4.6, 3.8, 1.6], [5, 9.6, 6.4, 2.5], [6, 5.2, 6.3, 2.6]]) if (t > t0) { K.bb(`fire${(Math.floor(K.rt * 10) + i) % 6}_s`, fx, fz, { s: ss(t0, t0 + .3, t) * (1 + hash(i, 4) * .4), e: 1 }, 1); if (i < 4) K.light(fx, .5, fz + .3, 2.4, FIRE, .7); K.flat('blob', fx - .5, fz - .35, fx + .5, fz + .35, .008, { a: .8 }, 1); }
    B.forEach((v, i) => K.burst(9, .75, 4.2, t - v, 34, [1, .6, .2], 4.4, 80 + i, .035)); K.actor('rd', x, 4.2, t > 1.3 && t < 2.3 ? 's' : 'e', { sc: .42, tint: on ? [1, .82, .7] : undefined }); if (on && t < 3.7) flames(K, x, 4.2, t > 1.3 && t < 2.3 ? 's' : 'e', ss(.75, 1, t) * (1 - ss(3.4, 3.7, t) * .6)); tool(K, x, 4.24, 'e');
    K.tell('Sıcakmış.', x, 4.2, 1.35, 2.3, t, SAY.rd, 1.45); K.tell('Önlük yanmaz.', x, 4.2, 2.7, 3.7, t, SAY.rd, 1.45); K.hud.push(zone('ATEŞ', '#ffa04a')); return { amb: [.36, .3, .32], set: 'oda', punch: k * .7, shake: .12 + k * .4, flash: k * .12 }; } },

  { t: [24, 33], freeze: [6.05, 1.45], end: ['ÖLDÜ', 'Yakından bakmak istedi'], cam: [[0, 8, .75, 4, 6, 31, 0], [1.4, 8.2, .75, 4, 9, 33, 3], [3.6, 7.8, .8, 4, 7.4, 31, -2], [5, 7.8, .9, 4, 5.4, 28, 0], [6, 8.5, .85, 4, 5, 25, 3], [6.2, 8.5, .85, 4, 4.9, 25, 3], [7.6, 8.8, .6, 4.4, 5.2, 32, 0]], draw(K, t) {   // 4: girdap
    const b = t - 6, grow = 1.2 + ss(0, 5.5, t) * .9, col = ss(.55, .85, b), gone = b > .85, walk = ss(3.6, 5.1, t) * .7, sl = ss(5.2, 6, t), sc = lerp(.5, 1, ss(.5, 5.8, t)), x = lerp(6.2 + ss(0, .6, t) * .2 + walk, A[0] - .35, sl * sl);
    lab(K, { alarm: gone ? .5 : 1, lamp: gone ? .35 : .5, pull: t }); if (!gone) anomaly(K, 'vort', (grow + hit(t, 6, 4) * .4) * (1 - col), { i: 1 - col * .5 });
    if (b < 0) { const w = Math.sin(t * 21) * .03; K.actor('rd', x, 4.2, 'e', { sc, rot: .2 * (1 - ss(3.4, 3.9, t)) * ss(.3, .8, t) - .3 * ss(3.7, 5, t) - sl * 1 + w, foot: sl < .05 ? 1 : 0, y: sl * .78, sy: 1 + sl * .35, shake: .04 + sl * .06, noShadow: sl > .3 }); if (t < 5.2) tool(K, x, 4.24, 'e'); if (inR(t, 1.9, 5.2)) { const u = clamp((t - 1.9) / 1.2); if (u < 1) K.bb('clip', lerp(6.2, 9, u * u), 4.35, { y: .5 + Math.sin(u * 3) * .3, s: .7 * (1 - u * .6), rot: u * 9 }); } }
    else if (b < .5) { const u = ss(0, .45, b), o = { y: lerp(.78, .8, u), rot: -1.3 - u * 5, sx: lerp(.8, .15, u), sy: lerp(1.35, .5, u), e: .3, pivot: .5 }; K.bb('rd_e0', lerp(8.65, 9, u), 4.24, o); K.bb('sc8_e', lerp(8.65, 9, u), 4.245, o); }
    if (b > 0) K.burst(9, 1.15, 4.25, b, 30, [.8, .04, .06], 2.6, 91, .035, 1);
    if (gone) { const d = b - .85, u = clamp(d / .5); K.burst(9, 1.1, 4.2, d, 60, [.8, .6, 1], 4.6, 95, .03); K.glow(9, 1.1, 4.2, 1 + d * 5, VOID, hit(d, 0, 5)); K.light(9, .8, 4.8, 8, [.8, .7, 1], hit(d, 0, 4) * 2); K.bb('core' + Math.floor(K.rt * 6) % 3, 9.15, 4.3, { y: Math.max(.02, 1 - 3.9 * u * u), e: .6 }); K.light(9.15, .3, 4.7, 2.2, [.3, 1, .95], .8); K.bb('scarf8', 8.3 - .1 * u + Math.sin(d * 7) * .1, 4.6, { s: .75, y: Math.max(0, .9 - d * 1.4), rot: Math.sin(d * 7) * .4 * (1 - u) }); }
    K.drips([[0, 6.4, 4.2]], -1, Math.min(t, 4), .35, 11); K.tell('Biraz daha yakından.', x, 4.2, 3.5, 4.9, t, SAY.rd, 1.45); K.tell('Ooo.', x, 4.2, 5.2, 5.9, t, SAY.rd, 1.6); K.hud.push(gone ? zone('YOK', '#7de08a') : zone('GİRDAP', '#c79bff'));
    return { amb: mix3([.36, .32, .42], [.22, .18, .3], ss(0, 5, t) * (gone ? 0 : 1)), set: 'oda', shake: gone ? hit(b, .85, 4) * .8 : .15 + ss(0, 6, t) * .4, punch: hit(t, 0) + hit(t, 6) * 1.6 + hit(b, .85), flash: hit(b, .85, 6) * .4 }; } },

  { t: [33, 36.5], cam: [[0, 5.8, .7, 3.7, 8.4, 32, 3], [1.98, 6.8, .7, 4, 6, 31, 0], [2, 7.85, .3, 4.95, 3.3, 40, 0], [3.5, 7.85, .3, 4.95, 2.9, 40, 0]], draw(K, t) {   // geriye kalanlar
    lab(K, { gone: 1, door: ss(0, .2, t), alarm: .3, lamp: .5 }); K.light(2.5, 1, 1.8, 5, DOORLIT, .8); K.flat('blob', 7.9, 3.2, 10.1, 5, .008, { a: .9 }, 1);
    K.bb('core' + Math.floor(K.rt * 6) % 3, 9.15, 4.3, { e: .6 }); K.light(9.15, .3, 4.7, 2.4, [.3, 1, .95], .9); K.bb('scarf8', 8.2, 4.6, { s: .75 }); K.flat('clip', 7.1, 4.75, 7.6, 5.5, .012, {}, 1); K.pool(8.3, 4.75, .5, 3);
    const a = at([[.2, 2.5, 1.2, 's'], [.6, 3, 3, 'e'], [1.3, 5.9, 3.9, 'e'], [9, 5.9, 3.9, 'e']], t), c = at([[.4, 2.5, 1.2, 's'], [.8, 2.8, 3.2, 'e'], [1.5, 5, 4.6, 'e'], [9, 5, 4.6, 'e']], t);
    if (t > .2) K.actor('sci1', a.x, a.z, a.dir, { shake: .03 }); if (t > .4) K.actor('sci2', c.x, c.z, c.dir, { shake: .03 }); K.tell('Durdurmuş.', a.x, a.z, .7, 1.4, t, SAY.sci, 1.45); K.tell('Sayılır.', c.x, c.z, 1.35, 1.95, t, SAY.sci, 1.45);
    K.light(7.6, 1.2, 5.6, 3, [1, .95, .9], .7); return { amb: [.36, .35, .42], set: 'oda' }; } },

  { t: [36.5, 40], cam: [[0, 3.6, .8, 1.9, 4.8, 26, 0], [3.5, 3.3, .72, 2.1, 5.8, 28, 2]], draw(K, t) {                              // altıncı atkı
    room(K, t, { pod: 'B', scarves: 1, lamp: .42, desk: .55, podI: .5 }); K.light(3.2, 1.3, 2.7, 3.8, [1, .86, .78], .85);
    [.95, 1.62, 2.29, 2.96, 3.63, 4.3].forEach((x, i) => { K.bb('hang' + i, x + .25, 1.04, { y: .22, s: 1, rot: i < 5 ? Math.sin(K.rt * 1.1 + i) * .012 : Math.sin(t * 6) * .16 * Math.exp(-t * .9) });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x + .18, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i % 5), x - .3, .65, x + .7, 1.65, .012, {}, 1); });
    K.actor('joe', 4.85 - ss(.9, 1.3, t) * .1, 1.75 + ss(.5, .9, t) * .25, t < .6 ? 'n' : 's', { sc: 0, shake: .035 }); return { amb: [.2, .18, .26], set: 'room', fade: ss(0, .3, t) * (1 - ss(1.6, 2.3, t)) }; } },
];
