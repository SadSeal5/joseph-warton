'use strict';
/* Klon 8: Madenci. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. LOOT: ganimet sayacı. */
const DUR = 42, BEAT = .5, PULSE = [12, 22], TITLE = [40.6, 'MADENCİ', "Joseph Warton'ın klonları"];
const CAPS = [[.3, 1.9, 'Klon 8, madenci oldu.'], [29.3, 31.3, 'İlk kez bir klon eve döndü.'], [39.2, 40.5, 'Korksaydı, kapıyı çalmazdı.']];
const CARDS = [[12, 'KLON 8', 'MADENCİ']];
const LOOT = [[0, 3], [1.4, 3], [1.5, 4], [3.4, 4], [3.5, 5], [6, 8], [8, 20], [12, 30], [18, 80], [22, 98], [27.9, 98], [28, 99], [60, 99]];
const loot = (t) => { let i = 0; while (i < LOOT.length - 2 && LOOT[i + 1][0] <= t) i++; const [a, u] = LOOT[i], [b, v] = LOOT[i + 1]; return Math.floor(lerp(u, v, clamp((t - a) / (b - a)))); };

Object.assign(FLOORS, { b: 'ba0', j: 'ba1', i: 'ba2', u: 'ba3', v: '' });
const basalt = (rows) => mkSet(rows.map((r, z) => [...r].map((c, x) => (c === 'b' ? 'bbbbbbjiu'[Math.floor(hash(x, z + 70) * 9)] : c)).join('')));
const mine = (open) => basalt([...Array(3).fill('#'.repeat(16)), open ? '########bb######' : '#'.repeat(16), ...Array(4).fill('#' + 'b'.repeat(14) + '#'), 'L'.repeat(16)].map((r, z) => (open && z === 2 ? '########bb######' : r)));
Object.assign(SETS, {
  maden: mine(0), madenA: mine(1),
  magara: basalt([...Array(4).fill('#'.repeat(20)), '#bbbbbbbbbbbbbbbbbb#', '#bbbbbbbbbbbbbbbbbb#', '#vbbbbbbbbbbbbbbbv#', '#vvbbbbbbbbbbbbbvv#', '#vbbbbbbbbbbbbbbbv#', '#bbbbbbbbbbbbbbbvv#', '#bbbbvvvbbbbbbbvvv#', 'LLLLLLLLLLLLLLLLLLLL']),
});
const COL8 = '#ffd27a', RAD = '#8fe3ff', LAVA = [1, .42, .12], GOLDL = [1, .8, .35], CH = [13.2, 5.4];
const hud = (K, v) => K.hud.push(['GANİMET: ' + (v ?? loot(K.rt)), v === 0 ? '#ff5a4e' : '#ffd23f']);
const ROCK = { top: 'rockTop', tex: 'rockSide' };
const embers = (K, x0, x1, z, n = 40) => { for (let i = 0; i < n; i++) { const u = (K.rt * (.1 + hash(i, 1) * .16) + hash(i, 2)) % 1; K.spark(lerp(x0, x1, hash(i, 3)) + Math.sin(K.rt + i) * .3, .1 + u * 2.6, z + hash(i, 4) * 4, .016, [1, .55, .2], .8 * Math.sin(u * Math.PI)); } };
const lavaTile = (K, x, z, a = 1) => K.flat('lava' + Math.floor(K.rt * 3 + x + z) % 4, x, z, x + 1, z + 1, .006, { e: .75 * a, a }, a < 1 ? 1 : 0);
const flame = (K, x, z, s, i = 0, y = 0, a = 1) => K.bb('flame' + (Math.floor(K.rt * 10) + i) % 4, x, z, { y, s, e: .12, a: a * .5, tint: [1, .72, .5], flip: i % 2 }, 2);

/* ---- maden tüneli ---- */
function shaft(K, open) {
  drawSet(K, open ? SETS.madenA : SETS.maden, ROCK); for (const [n, x] of [['oreGold', 4], ['oreDia', 6], ['oreDia', 7], ['oreGold', 11], ...(open ? [] : [['oreDia', 8], ['oreDia', 9]])]) K.face(n, x, x + 1, .12, 1.3, 4.012, { e: .35 }, 1);
  K.prop('deskLamp', 5.6, 4.7, { s: .9 }); K.light(5.6, 1, 5.3, 6, [1, .8, .5], 1.1); K.prop('crate', 11.6, 4.8); K.bb('gem', 11.6, 4.85, { y: .55, s: .6, e: .3 }); K.prop('chunk', 3.4, 5.2, { s: 1.2 }); K.light(9, 1.5, 7, 7, LAVA, .35);
}
/* ---- ejderhanın mağarası: altınlar toplandıkça eksilir ---- */
const PILES = [['bar', 7.4, 6.3, 7], ['gold', 8, 7.6, 8.6], ['bar', 9.2, 7.5, 9.6], ['gem', 7.6, 8, 10.6], ['gold', 5.4, 8.5, 12.45], ['bar', 4, 6.3, 13.4], ['gem', 6.8, 9.3, 14.4], ['gold', 8.2, 9.4, 14.8], ['bar', 10, 9.4, 15.4], ['gold', 13, 8.8, 16.4], ['gem', 11.4, 7.4, 17.4], ['bar', 14.8, 5, 99], ['gem', 16.8, 4.9, 99], ['gold', 15.4, 6.1, 99], ['bar', 5, 4.8, 99], ['gold', 10.6, 4.8, 99]];
const POOLS = [[9, 6], [10, 7], [7, 8], [11, 8], [8, 9], [5, 6], [12, 9], [6, 5], [10, 9], [9, 8], [14, 7], [7, 6], [4, 8]];
function cave(K, o = {}) {
  const T = K.rt; drawSet(K, SETS.magara, ROCK); SETS.magara.rows.forEach((r, z) => [...r].forEach((c, x) => { if (c === 'v') lavaTile(K, x, z); }));
  POOLS.forEach(([x, z], i) => { const t0 = 19 + i * .2; if (T > t0 - .6 && T < t0) K.flat('white', x + .06, z + .06, x + .94, z + .94, .007, { tint: [1, .2, .08], a: .25 + .3 * hit((T - t0 + .6) % .2, 0, 9), e: .6 }, 1); if (T >= t0) { lavaTile(K, x, z); K.burst(x + .5, .1, z + .5, T - t0, 14, [1, .6, .2], 2.4, i * 7, .03); } });
  K.light(1.6, .5, 8, 7, LAVA, 1); K.light(17.4, .5, 8.6, 7, LAVA, 1.1); K.light(6.5, .4, 10.6, 5, LAVA, .7); if (T > 19.4) K.light(9.5, .5, 8, 8, LAVA, 1.2 * ss(19.4, 21.5, T));
  for (const [n, x, z] of [['oreGold', 5], ['oreGold', 9], ['oreDia', 12], ['oreGold', 15]].map(([n, x]) => [n, x, 5.012])) K.face(n, x, x + 1, .12, 1.3, 4.012, { e: .35 }, 1);
  for (const [x, z, f] of [[3.2, 4.9, 0], [12.1, 6.4, 1], [6.3, 7.2, 1], [14.6, 9, 0], [2.6, 9.4, 0]]) K.bb('bones', x, z, { flip: f, s: 1.05 }); K.prop('chunk', 16.4, 5, { s: 1.6 }); K.prop('chunk', 2.2, 5.2, { s: 1.9 });
  PILES.forEach(([n, x, z, t0]) => { if (T < t0 && !(T > 19 && t0 === 99 && x < 11)) { K.prop(n, x, z, { s: .95, e: .25 }); if ((T * 1.7 + x) % 1 < .12) K.glow(x + .1, .4, z + .05, .28, [1, 1, .8], .7); } else if (T >= t0 && T < t0 + .5) K.burst(x, .3, z, T - t0, 8, [1, .85, .35], 1.4, x * 9, .022); });
  K.light(8, .7, 7.6, 5, GOLDL, T < 12 ? .75 : .3); if (!o.noChest) { K.prop('chest', CH[0], CH[1], { s: 1.35 }); K.light(CH[0], .7, CH[1] + .8, 3, [1, .25, .2], .5); } embers(K, 1, 18, 4.5);
}
const drake = (K, x, z, d, o = {}) => { K.shadow(x, z, 1.5, .85); K.bb('drake_' + d, x + (o.shake && !K.calm ? (hash(Math.floor(K.rt * 24), 5) - .5) * o.shake : 0), z, { s: 1.15, y: (o.y || 0) + (K.calm ? 0 : Math.sin(K.rt * 2.4) * .02), sy: 1 + (o.sq || 0), e: .2 }); };
/* ateş nefesi: ağızdan hedefe akan alev, ardından yerde yanan iz */
function breath(K, x, z, d, to, dt, len = .55) {
  if (dt < 0 || dt > 1.5) return; const m = [x + (d === 'w' ? -1.4 : d === 'e' ? 1.4 : 0), d === 's' ? .75 : .7, z + .1];
  if (dt < len) { for (let i = 0; i < 20; i++) { const u = (i / 20 + dt * 3.2) % 1; if (u > dt * 5) continue; K.bb('flame' + (i + Math.floor(K.rt * 12)) % 4, lerp(m[0], to[0], u) + (hash(i, 8) - .5) * u * .9, lerp(m[2], to[1], u) + (hash(i, 9) - .5) * u * .5, { y: lerp(m[1], .05, u), s: .4 + u * 1.1, e: .1, a: .42, tint: [1, .7, .45], rot: (hash(i, 7) - .5) * .8 }, 2); } K.glow(m[0], m[1], m[2] + .1, .8, [1, .7, .3], .7); K.light((m[0] + to[0]) / 2, 1, (m[2] + to[1]) / 2 + .6, 7, [1, .55, .2], 1.3); }
  if (dt > .15) { const k = 1 - ss(.7, 1.5, dt); for (let i = 0; i < 7; i++) flame(K, to[0] + (hash(i, 11) - .5) * 1.9, to[1] + (hash(i, 12) - .5) * 1.1, (.6 + hash(i, 13) * .7) * k, i); K.light(to[0], .6, to[1] + .3, 4, [1, .5, .15], k * .7); }
}
/* klonun mağaradaki yolu, film saniyesiyle: her vuruşta yeni bir yığına kayar */
const RUN = [[12, 8.4, 7.4, 's'], [12.35, 5.4, 8.6, 's'], [13, 5.4, 8.6, 's'], [13.35, 4, 6.4, 'e'], [14, 4, 6.4, 'e'], [14.35, 6.8, 9.4, 's'], [15, 8.2, 9.5, 's'], [15.35, 10, 9.5, 's'], [16, 10, 9.5, 's'], [16.35, 13, 8.9, 's'], [17, 13, 8.9, 'w'], [17.35, 11.4, 7.5, 's'], [20.9, 11.4, 7.5, 's'], [21.7, 12.5, 6.2, 'e'], [30, 12.5, 6.2, 'e']];
const D8 = [8.8, 5.6];
function fight(K, T) {                                                       // 12-18: altı vuruş, altı nefes
  const p = at(RUN, T), n = Math.floor(T) - 12, prev = at(RUN, 12 + n + .01), d = Math.abs(prev.x - D8[0]) < 1.6 ? 's' : prev.x < D8[0] ? 'w' : 'e';
  drake(K, ...D8, d, { shake: .05, sq: hit(T % 1, 0, 6) * .06 }); for (let i = Math.max(0, n - 1); i <= n; i++) { const q = at(RUN, 12 + i + .01); breath(K, ...D8, Math.abs(q.x - D8[0]) < 1.6 ? 's' : q.x < D8[0] ? 'w' : 'e', [q.x, q.z], T - 12 - i); }
  K.actor('mad', p.x, p.z, p.dir, { sc: .2 + (T - 12) * .035, rot: (p.dir === 'w' ? .16 : p.dir === 'e' ? -.16 : 0) * (T % 1 < .35 ? 1 : 0), foot: 1, shake: .03 }); return p;
}
const inChest = (K, x, z, o = {}) => {                                       // açık sandık; içindeki klon ön yüzün arkasında kalır
  K.prop('chestOpen', x, z, { s: 1.35 }); if (o.who) K.actor('mad', x, z + .01, o.dir || 's', { y: o.y ?? .12, sc: o.sc, noShadow: 1, tint: o.tint });
  K.bb('chestOpen', x, z + .03, { s: 1.35, cut: 16 }); K.bb('bar', x - .3, z + .025, { y: .42, s: .55, e: .4 }); K.bb('gem', x + .32, z + .025, { y: .44, s: .6, e: .4 }); K.light(x, .9, z + .8, 3.5, GOLDL, o.gl ?? .9); };

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 6.6, .7, 5.4, 8, 32, 5], [2, 7.2, .75, 5, 5.8, 30, 0], [4, 7.5, .75, 4.9, 5, 29, -2]], draw(K, t) {              // bir elmas daha
    const B = [.5, 1, 1.5, 2, 2.5, 3, 3.5], k = B.reduce((a, v) => a + hit(t, v, 9), 0); shaft(K); B.forEach((v, i) => { K.burst(7.5, .75, 4.15, t - v, 12, [.8, .9, 1], 1.6, i * 5, .022); K.burst(7.5, .6, 4.15, t - v, 8, [.35, .34, .36], 1.5, 40 + i, .04, 1); });
    for (const [t0, x] of [[1.5, 7.9], [3.5, 7.2]]) if (t > t0) { const u = clamp((t - t0) / .4); K.bb('dia', x, 4.3 + u * .35, { y: .6 * (1 - u * u), s: .9, e: .4 }); K.glow(x, .3 + .5 * (1 - u), 4.7 + u * .1, .35, [.7, .9, 1], .5 * (1 - u * .5)); }
    K.actor('mad', 7.5, 4.95 - k * .06, 'n', { sc: 0, rot: k * .1, foot: 1 }); K.bb('pickaxe', 7.98, 4.9, { y: .42 + (1 - k) * .16, s: 1, rot: .5 - (1 - k) * 1.1 }); K.tell('Telsiz: Fırtına geliyor, üsse dön.', 7.5, 4.95, .7, 2.4, t, RAD, 1.75); K.tell('Bir elmas daha.', 7.5, 4.95, 2.5, 3.8, t, COL8, 1.45); hud(K);
    return { amb: [.27, .25, .28], set: 'maden', punch: k * .25, shake: k * .05 }; } },

  { t: [4, 5], cam: [[0, 8.2, .75, 4.9, 5.4, 30, -2], [1, 8.8, .75, 4.4, 4.2, 29, 0]], draw(K, t) {                                       // duvar yıkılır
    const op = t > .5; shaft(K, op); if (op) { K.light(9, .8, 3.6, 6, GOLDL, 1.4); K.glow(9, .7, 3.4, 1.4, GOLDL, .5); K.burst(9, .7, 4.1, t - .5, 40, [.4, .38, .4], 3.4, 7, .06, 1); K.burst(9, .7, 4.1, t - .5, 20, GOLDL, 2.4, 9, .03); for (let i = 0; i < 5; i++) K.bb('chunk', 8.3 + i * .35 + (hash(i, 3) - .5) * (t - .5), 4.4 + hash(i, 4) * .7, { s: .5 + hash(i, 5) * .5, rot: i }); }
    K.actor('mad', 8.9, 5.05, 'n', { sc: .03, rot: hit(t, .5, 7) * .14 + (t < .5 ? -.12 * ss(0, .4, t) : 0), foot: 1 }); K.bb('pickaxe', 9.4, 5, { y: .5, s: 1, rot: t < .5 ? -.6 - ss(0, .4, t) * .7 : .5 }); hud(K); return { amb: [.27, .25, .28], set: op ? 'madenA' : 'maden', punch: hit(t, .5) * 1.4, shake: hit(t, .5, 4) * .8, flash: hit(t, .5, 8) * .15 }; } },

  { t: [5, 8], cam: [[0, 9.6, .7, 6.4, 6, 33, 5], [1.6, 9, .8, 6.6, 10.5, 34, 0], [3, 8.4, .8, 6.8, 7.6, 32, -2]], draw(K, t) {           // hazine
    cave(K); const p = at([[0, 3.6, 7.6, 'e'], [1.7, 7, 7.2, 's'], [9, 7, 7.2, 's']], t); K.drips([[0, 3.6, 7.6], [1.7, 7, 7.2]], .4, t, .6, 3); K.actor('mad', p.x, p.z, t > 1.75 ? 's' : 'e', { sc: .08, hold: ['pick_'] }); K.tell('Hepsi benim.', p.x, p.z, 1.8, 2.9, t, COL8, 1.45); hud(K); return { amb: [.34, .29, .3], set: 'magara' }; } },

  { t: [8, 12], cam: [[0, 8, .75, 7.2, 5.6, 31, -2], [2, 8.3, .8, 6.9, 7.2, 32, 0], [2.6, 8.6, 1.1, 6.4, 8, 30, 0], [4, 8.6, 1, 6.6, 6.8, 29, 0]], draw(K, t) {   // gölge ve iniş
    cave(K); const g = ss(.5, 2.3, t), dn = t > 2.5, sz = 1.2 + g * 1.4; if (!dn && g > 0) K.flat('drakeSh', D8[0] - sz, D8[1] + .9 - sz * .8, D8[0] + sz, D8[1] + .9 + sz * .8, .016, { a: .2 + g * .5 }, 1); if (inR(t, 2.2, 2.5)) K.bb('drakeUp', D8[0], D8[1], { s: 1.15, y: 7 * (1 - (t - 2.2) / .3) });
    if (dn) { drake(K, ...D8, 's', { sq: -hit(t, 2.5, 8) * .22 }); K.burst(D8[0], .15, D8[1] + .3, t - 2.5, 50, [.35, .32, .33], 4.6, 21, .05, 1); K.light(D8[0], 1, D8[1] + 1, 5, [1, .5, .25], .7); }
    const c = [.6, 1.6, 2.6].reduce((a, v) => a + hit(t, v, 7), 0); K.actor('mad', t < 1.2 ? 7.9 : 8.4, 7.4 + c * .08, 's', { sc: .13, sy: 1 - c * .1, shake: dn ? .02 : 0 }); K.bb('bar', 8.75, 7.46, { y: .32 + c * .08, s: .5, e: .35 }); K.tell('On sekiz, on dokuz...', 7.9, 7.4, .3, 1.8, t, COL8, 1.45); K.tell('Önce ben buldum.', 10.7, 7.4, 2.8, 3.85, t, COL8, 1.45); hud(K);
    return { amb: mix3([.34, .29, .3], [.24, .2, .22], g * (dn ? .4 : 1)), set: 'magara', shake: hit(t, 2.5, 3) * 1.2, punch: hit(t, 2.5) * 1.3 }; } },

  { t: [12, 14], cam: [[0, 7.8, .9, 7, 6.4, 31, 4], [.6, 7.2, .9, 7, 9.4, 33, 2], [2, 6.8, .9, 7, 9, 33, -3]], draw(K, t) { cave(K); fight(K, K.rt); hud(K);   // iki nefes
    return { amb: [.44, .35, .35], set: 'magara', punch: hit(t, 0) * 1.4 + hit(t, 1) * .7, shake: .25 + hit(t % 1, 0, 4) * .5, flash: hit(t, 0, 9) * .2 }; } },

  { t: [14, 16], cam: [[0, 5.6, .7, 8, 6.4, 31, -3], [1, 7.6, .7, 8.4, 5.4, 30, 0], [2, 9.4, .7, 8.5, 5.4, 30, 2]], draw(K, t) { cave(K); const p = fight(K, K.rt); hud(K);   // yakın plan: toplamaya devam
    K.tell('Bu da benim.', p.x, p.z, .4, 1.2, t, COL8, 1.45); K.tell('Bu da.', p.x, p.z, 1.35, 1.95, t, COL8, 1.45); return { amb: [.44, .35, .35], set: 'magara', punch: hit(t % 1, 0) * .7, shake: .25 + hit(t % 1, 0, 4) * .4 }; } },

  { t: [16, 18], cam: [[0, 10.4, .9, 7, 9.2, 33, 3], [2, 10.4, .9, 6.9, 8.2, 32, -2]], draw(K, t) { cave(K); fight(K, K.rt); hud(K);                                       // sağa süpürür
    return { amb: [.44, .35, .35], set: 'magara', punch: hit(t % 1, 0) * .7, shake: .25 + hit(t % 1, 0, 4) * .5 }; } },

  { t: [18, 22], cam: [[0, 10, 1.1, 6.6, 8.6, 31, 0], [1.4, 10.4, .8, 7.2, 8, 33, 2], [3, 11.6, .8, 6.8, 5.6, 31, 0], [4, 12.4, .8, 6.4, 5.8, 30, -2]], draw(K, t) {      // yer lav olur
    cave(K); const p = at(RUN, K.rt), up = ss(.15, .75, t); if (t < .15) drake(K, ...D8, 's', { sq: -.12 }); else if (t < .8) K.bb('drakeUp', D8[0], D8[1], { s: 1.15, y: up * 7 });
    if (t > .8) { const x = lerp(D8[0], p.x, ss(.8, 3.6, t)), z = lerp(D8[1] + .8, p.z, ss(.8, 3.6, t)) + .1; K.flat('drakeSh', x - 1.7, z - 1.3, x + 1.7, z + 1.3, .016, { a: .5 }, 1); }
    K.drips([[0, 11.4, 7.5], [2.9, 11.4, 7.5], [3.7, 12.5, 6.2]], 0, t, .5, 8); K.actor('mad', p.x, p.z, t < 1.9 ? 's' : t < 2.9 ? 's' : p.dir, { sc: .42, shake: .02, foot: 1, rot: inR(t, 2.9, 3.7) ? -.14 : 0 }); if (t < 2.9) K.bb('bar', p.x + .34, p.z + .03, { y: .3, s: .6, e: .35 }); K.tell('Telsiz: Çantayı bırak, kaç!', p.x, p.z, .5, 1.9, t, RAD, 1.45); K.tell('Asla.', p.x, p.z, 2, 2.85, t, COL8, 1.45); hud(K);
    return { amb: [.36, .27, .27], set: 'magara', punch: hit(t, 0) * .6 + hit(t % .5, 0, 8) * .25, shake: .35 }; } },

  { t: [22, 26], freeze: [1.5, 1.3], end: ['ÖLDÜ', 'Çantayı bırakmadı'], cam: [[0, 12.8, .8, 5.9, 5, 30, -2], [1, 12, 1, 5.9, 8, 31, 0], [1.6, 12.2, .8, 6, 7, 30, 2], [2.8, 13, .7, 5.7, 4.4, 28, 0]], draw(K, t) {   // sandığa atlar, her yer alev
    const inn = t > .5, shut = t > .65; cave(K, { noChest: 1 }); if (!shut) inChest(K, ...CH, { who: inn, sc: .48, gl: .8 }); else { K.prop('chest', CH[0] + (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 2) - .5) * .05 * (1 - ss(2, 2.6, t))), CH[1], { s: 1.35 }); K.burst(CH[0], .8, CH[1] + .1, t - .65, 14, [.5, .46, .44], 1.6, 3, .03, 1); }
    if (!inn) { const u = ss(.12, .5, t); K.actor('mad', lerp(12.5, CH[0], u), lerp(6.2, CH[1] + .05, u), 'e', { y: Math.sin(u * Math.PI) * .75 + u * .12, sc: .45, rot: -u * .3, noShadow: u > .1 }); }
    if (t > .6) { const x = 9.6, d = clamp((t - .6) / .25); if (d < 1) K.bb('drakeUp', x, 5.5, { s: 1.15, y: 7 * (1 - d) }); else { drake(K, x, 5.5, 'e', { sq: -hit(t, .85, 8) * .2, shake: .05 }); breath(K, x, 5.5, 'e', [CH[0], CH[1] + .15], Math.min(t - 1, .5 + Math.max(0, t - 2.1)), .56); } }
    const f = ss(1, 1.4, t) * (1 - ss(1.9, 2.8, t) * .85); if (f > 0) for (let i = 0; i < 46; i++) flame(K, 6.5 + hash(i, 61) * 9.5, 4.7 + hash(i, 62) * 4.4, (.7 + hash(i, 63) * 1.1) * f, i); K.light(12.5, 1.4, 7, 12, [1, .5, .15], f * .9); hud(K);
    return { amb: [.36, .27, .26], set: 'magara', punch: hit(t, .85) + hit(t, 1) * .8, shake: .3 + f * .7, flash: hit(t, 1, 5) * .3 }; } },

  { t: [26, 29], freeze: [.75, 1.1], end: ['ÖLMEDİ', 'Sandık ateşe dayanıklıymış'], cam: [[0, 12.9, .75, 5.7, 4.2, 28, 0], [.8, 12.7, .8, 5.7, 5.2, 28, 0], [2, 11.9, 1, 5.7, 6.8, 29, 0]], draw(K, t) {   // kapak açılır
    cave(K, { noChest: 1 }); const op = t > .5; drake(K, 9.6, 5.5, 'e', { y: hit(t, .5, 6) * .12 }); if (op) inChest(K, ...CH, { who: 1, y: .12 - .3 * (1 - ss(.5, .7, t)), sc: .5, tint: [.72, .68, .68] }); else K.prop('chest', CH[0] + (inR(t, .2, .5) ? Math.sin(t * 70) * .02 : 0), CH[1], { s: 1.35 });
    K.burst(CH[0], .9, CH[1] + .1, t - .5, 24, GOLDL, 2, 31, .025); for (let i = 0; i < 9; i++) flame(K, 7 + hash(i, 61) * 8.6, 6.6 + hash(i, 62) * 2.6, .5 + hash(i, 63) * .4, i); for (let i = 0; i < 16; i++) { const u = (K.rt * .4 + hash(i, 5)) % 1; K.bit(CH[0] + (hash(i, 6) - .5) * 1.6, .5 + u * 1.6, CH[1] + .2, .04 + u * .04, [.25, .23, .24], .5 * (1 - u)); }
    K.tell('?', 11.2, 5.5, .6, 1.95, t, '#ffffff', 1.5); K.tell('Sandık da benim.', ...CH, .85, 1.93, t, COL8, 1.55); hud(K); return { amb: [.4, .33, .33], set: 'magara', punch: hit(t, .5) * .8 }; } },

  { t: [29, 32], cam: [[0, 8.4, .7, 2.6, 7.6, 31, 4], [1.6, 11, .7, 2.6, 6.4, 31, 0], [3, 11.5, .75, 2.2, 4.8, 29, 0]], draw(K, t) {     // eve dönüş
    corridor(K); const p = at([[0, 6.4, 2.9, 'e'], [1.6, 11.5, 2.6, 'n'], [1.9, 11.5, 1.75, 'n'], [9, 11.5, 1.75, 'n']], t), k = [2, 2.25, 2.5].reduce((a, v) => a + hit(t, v, 14), 0), cx = Math.min(p.x - 1.15, 10.35); inChest(K, cx, 3, { gl: .7 }); if (t < 1.6) K.burst(cx - .4, .05, 3.05, t % .25, 6, [1, .8, .4], 1.2, Math.floor(t * 4), .02);
    K.actor('mad', p.x, p.z - k * .05, p.dir, { sc: .5, tint: [.85, .8, .8] }); K.tell('Tak tak.', 11.5, 1.75, 2, 2.95, t, '#ffffff', 1.5); hud(K); return { amb: [.42, .41, .45], set: 'corr', punch: k * .2 }; } },

  { t: [32, 39], freeze: [3.05, 2.4], end: ['ÖLDÜ', 'Ejderhadan kurtulmuştu'], cam: [[0, 5.2, .75, 2.9, 5, 29, 4], [1, 6.3, .8, 2.7, 6.4, 30, 0], [2.2, 6.3, .8, 2.7, 5.9, 29, 0], [3.05, 6.3, .8, 2.8, 5.6, 28, 0], [3.7, 6.7, .6, 2.9, 5.4, 30, 0]], draw(K, t) {   // Joseph ateş eder
    const op = ss(1, 1.2, t), B = 3; K.door = op; room(K, t, { pod: 'B', scarves: 1, lamp: .5, desk: .7, podI: .5, door: op, doorCol: DOORLIT }); if (op) K.light(8.5, 1, 2, 5, DOORLIT, op * .9); for (let i = 0; i < 7; i++) K.bb('hang' + i, 1.2 + i * .5, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 });
    const c = at([[1.15, 8.5, 1.15, 's'], [1.6, 8.1, 2.5, 'w'], [2.3, 7.5, 2.95, 'w'], [9, 7.5, 2.95, 'w']], t), jx = 5.4 - ss(1.2, 2.6, t) * .5, away = t > 2.75, sh = .05 + ss(1, 3, t) * .05, fall = ss(B + .06, B + .5, t);
    if (t > 1.15) { inChest(K, 8.75, t < 1.7 ? lerp(1.15, 2.2, ss(1.3, 1.7, t)) : 2.2, { gl: .8 }); K.actor('mad', c.x + fall * .35, c.z, fall > .5 ? 's' : c.dir, { sc: t > B ? lerp(.55, 1, ss(B, B + .5, t)) : .52, rot: -fall * Math.PI / 2, y: -.2 * fall, noShadow: fall > .5, tint: [.92, .88, .88] }); K.pool(7.95, 2.75, ss(B + .35, B + .7, t) * .9, 3); K.burst(7.4, .75, 3.05, t - B, 26, [.8, .04, .06], 2.4, 12, .034, 1); }
    K.actor('joe', jx, 3.1, away ? 's' : 'e', { sc: 0, shake: sh, seed: 4 }); const gy = .46 + (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 14) - .5) * sh * .8), rec = hit(t, B, 9); K.bb('revolver', jx + .36 - rec * .1, 3.14, { y: gy + rec * .1, s: .62, rot: rec * .5, e: .3 });
    if (inR(t, B, B + .09)) { K.bb('muzzle', jx + .8, 3.18, { y: gy + .02, s: 1.2, e: 1 }, 2); K.spark((jx + 8.1) / 2, gy + .2, 3.15, (7.3 - jx) / 2 - .4, [1, .95, .7], .9, 1, .014); K.light(jx + .8, .8, 3.6, 5, [1, .85, .5], 2.2); }
    K.tell('Tak tak.', 8.5, 1.1, .05, .85, t, '#ffffff', 1.3); K.tell('!', jx, 3.1, .15, .8, t, '#ffffff', 1.4); K.tell('Kardeşim, zengin olduk!', 7.2, 2.95, 1.25, 2.2, t, COL8, 1.5); K.tell('Y-yaklaşma!', jx, 3.1, 2.22, 2.98, t, COL.joe, 1.5); hud(K, t > B ? 0 : undefined);
    return { amb: [.3, .27, .34], set: 'room', punch: hit(t, B) * 1.3, shake: .06 + hit(t, B, 5) * .5, flash: hit(t, B, 9) * .25 }; } },

  { t: [39, 42], cam: [[0, 3.7, .8, 2.1, 5, 27, 0], [3, 3.5, .72, 2.3, 6, 29, 2]], draw(K, t) {                                          // sekizinci atkı
    room(K, t, { pod: 'B', scarves: 1, lamp: .42, desk: .55, podI: .5 }); K.light(3.2, 1.3, 2.7, 3.8, [1, .86, .78], .85);
    for (let i = 0; i < 8; i++) { const x = .92 + i * .5; K.bb('hang' + i, x + .25, 1.04, { y: .22, s: 1, rot: i < 7 ? Math.sin(K.rt * 1.1 + i) * .012 : Math.sin(t * 6) * .16 * Math.exp(-t * .9) });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x + .18, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i % 5), x - .3, .65, x + .7, 1.65, .012, {}, 1); }
    inChest(K, 3.2, 3.1, { gl: 1 }); K.actor('joe', 4.75, 2.6, t < .7 ? 'n' : 'w', { sc: 0, shake: .06 }); K.bb('revolver', 4.4, 2.64, { y: .4 + (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 14) - .5) * .05), s: .55, flip: 1, rot: .5 }); return { amb: [.2, .18, .26], set: 'room', fade: ss(0, .25, t) * (1 - ss(1.4, 2, t)) }; } },
];
