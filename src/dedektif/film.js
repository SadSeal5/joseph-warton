'use strict';
/* Klon 12: Dedektif, serinin son bölümü. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. SHOTS: altı merminin film saniyeleri. */
const DUR = 64, BEAT = .5, PULSE = [12, 25], TITLE = [61.6, 'SON', "Joseph Warton'ın klonları"];
const CAPS = [[.3, 1.6, 'Klon 12, dedektif oldu.'], [57, 58.5, 'Kimseye güvenmedi.'], [58.7, 60.3, 'Haklıydı.']];
const CARDS = [[12, 'KLON 12', 'DEDEKTİF']];
const SHOTS = [13, 14.5, 19, 20.25, 24.25, 44.5];

SETS.buro = mkSet(['###########', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', 'LLLLLLLLLLL']);
SETS.morg = mkSet(['##D##########', '#kkkkkkkkkkk#', '#kkkkkkkkkkk#', '#kkkkkkkkkkk#', '#kkkkkkkkkkk#', 'LLLLLLLLLLLLL']);
const SAY = { det: '#ffe2b0', grd: '#ff9a8c' }, RED = [1, .14, .1], WARM = [1, .74, .42], COLD = [.62, .82, 1];
const ammo = (K) => { const n = 6 - SHOTS.filter((s) => K.rt >= s).length; K.hud.push(['MERMİ: ' + n, n > 1 ? '#ffd98f' : '#ff5a4e']); };

/* ---- oyuncular ---- */
function smoke(K, x, y, z) { for (let i = 0; i < 7; i++) { const u = (K.rt * .45 + i / 7) % 1; K.bit(x + Math.sin(K.rt * 1.3 + i * 2) * .05 * u, y + u * .75, z + .01, .012 + u * .035, [.62, .62, .66], .34 * (1 - u)); } }
function det(K, x, z, dir, o = {}) { K.actor('det', x, z, dir, { sc: .3, foot: 1, ...o }); if (dir !== 'n') smoke(K, x + (dir === 'e' ? .33 : dir === 'w' ? -.33 : -.2), .86 * (o.sy || 1) + (o.y || 0), z); }
function gun(K, x, z, dir, T, o = {}) {                                        // eldeki revolver; SHOTS anında teper ve parlar
  const g = dir === 'w' ? -1 : 1, s = SHOTS.find((v) => T >= v && T < v + 1.2), r = s ? hit(T, s, 9) : 0, X = x + g * (.37 - r * .1), y = (o.y ?? .46) + r * .1; K.bb('revolver', X, z + .04, { y, s: .62, flip: dir === 'w' ? 1 : 0, rot: g * (r * .5 + (o.rot || 0)), e: .3 });
  if (s && T < s + .09) { K.bb('muzzle', X + g * .44, z + .05, { y: y + .02, s: 1.2, e: 1, flip: g < 0 ? 1 : 0 }, 2); K.light(X + g * .5, .8, z + .6, 5, [1, .85, .5], 2.2); if (o.to) K.spark((X + g * .5 + o.to) / 2, y + .2, z + .03, Math.abs(o.to - X - g * .5) / 2, [1, .95, .7], .9, 1, .014); }
}
function zom(K, n, x, z, dir, i, o = {}) {                                     // zombi: sallanarak kayar; klonların atkısı duvarda kaldığı için boyunları boş. down 0..1: vurulup yere serilme
  const d = o.down || 0, sg = o.fall || -1, sway = Math.sin(K.rt * 2.6 + i * 2) * .1 * (1 - d); if (d > .5) K.shadow(x, z, .5, .7);
  K.actor(n, x + sway * .5, z, d > .5 ? 's' : dir, { foot: d ? 0 : 1, rot: d ? sg * 1.57 * d : sway + (dir === 'e' ? -.1 : dir === 'w' ? .1 : 0), pivot: d ? lerp(.6, .3, d) : undefined, noShadow: d > .5, e: .24, ...o.k });
}
const downAt = (T, a, up) => ss(a + .02, a + .4, T) * (1 - ss(up, up + .7, T));   // a anında vurulur, up anında yine kalkar
const gore = (K, x, z, T, a, n = 1) => { K.burst(x, .7, z + .05, T - a, 24, [.75, .04, .06], 2.5, Math.round(a * 7), .034, 1); if (T > a + .35) K.pool(x + .5, z + .1, ss(a + .35, a + .8, T) * .7, n); };

/* ---- mekanlar ---- */
const PX = (i) => 3.55 + (i % 6) * .72, PY = (i) => (i < 6 ? .76 : .2);
function buro(K, t, n) {                                                       // dedektifin odası: on bir fotoğraf, tek soru
  drawSet(K, SETS.buro, { lamps: [[2, .12]] }); K.rug('carpet', 3, 2, 8, 4); for (const x of [3.95, 5.35, 6.75]) K.bb('pano', x, 1.02, { y: .08, s: 1.88 });
  for (let i = 0; i < n; i++) K.bb('foto' + i % 6, PX(i), 1.05, { y: PY(i), s: 1.02, rot: (hash(i, 4) - .5) * .16, e: .22 }); const Q = [PX(5), PY(11) + .24];
  for (let i = 0; i < n; i++) { const a = [PX(i), PY(i) + .46], dx = Q[0] - a[0], dy = Q[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * .008, ny = dx / l * .008; K.q(0, 'white', [[a[0] + nx, a[1] + ny, 1.08], [Q[0] + nx, Q[1] + ny, 1.08], [Q[0] - nx, Q[1] - ny, 1.08], [a[0] - nx, a[1] - ny, 1.08]], { tint: [.85, .08, .08], e: .35 }); }
  K.bb('paper', Q[0], 1.09, { y: Q[1] - .24, s: .62, e: .2 }); K.prop('table', 2.6, 2.3, {}); K.bb('deskLamp', 2.55, 2.35, { y: .62, s: .8 }); K.prop('locker', 9.4, 1.4, { s: 1.1 }); K.prop('plant5', 1.5, 1.6); K.light(2.6, 1.1, 2.8, 4, WARM, .9); K.light(5.4, 1.2, 2.1, 4.2, WARM, .85);
}
const BAGS = [[4.3, 3], [6.3, 3], [8.3, 3]];
function morg(K, o = {}) {                                                     // morg: çekmeceler arkada, torbalar önde
  const lv = o.lv ?? .8; drawSet(K, SETS.morg, { door: o.door, doorCol: [.4, .05, .04], lamps: [[4, lv, COLD], [9, lv, COLD]] }); for (let i = 0; i < 7; i++) K.prop(i % 3 === 1 ? 'morg1' : 'morg2', 4.1 + i * 1.12, 1.42, { s: 1.08 });
  BAGS.forEach(([x, z], i) => { const op = o.open?.[i] || 0, w = o.wig?.[i] || 0; K.shadow(x, z + .02, .62, .8); K.bb(op ? 'torbaA' : 'torba', x + (K.calm ? 0 : Math.sin(K.rt * 38) * .02 * w), z, { s: 1.32, y: w * .03 * Math.abs(Math.sin(K.rt * 19)), sy: 1 + w * .12 }); });
}
function kizil(K, lv = 1) {                                                    // alarm ışığında koridor
  const p = K.calm ? .6 : .45 + .55 * Math.abs(Math.sin(K.rt * Math.PI)); drawSet(K, SETS.corr, { door: K.dor || 0, doorCol: DOORLIT, lamps: [[1.8, .1], [7.5, hash(Math.floor(K.rt * 9), 2) > .6 ? .5 : .08], [15.2, .1], [21, .1]] }); for (const x of [2.5, 9.5, 16, 21]) K.light(x, 1.3, 1.9, 6.5, RED, p * lv); for (const x of [6.6, 14.4]) { K.bb('fireOn', x, 1.03, { y: .55, s: 1, e: .4 }); }
  K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('exting', 8.6, 1.03, { y: .35 }); K.bb('posNT', 9.7, 1.03, { y: .42 }); for (const [x, z, n] of [[3, 3.6, 1], [9.2, 2.2, 3], [18.3, 3.8, 5]]) K.pool(x, z, .8, n);
}
function oda(K, t, o = {}) {                                                   // Joseph'in odası: on atkı, bir boş çivi
  room(K, t, { pod: o.pod ?? 'B', podI: o.podI ?? .5, scarves: 1, lamp: o.lamp ?? .4, desk: o.desk ?? .6, door: o.door || 0, doorCol: [.75, .08, .06] });
  for (let i = 0; i < 9; i++) K.bb('hang' + i, 1.23 + i * .335, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 }); K.bb('hangB', 4.68, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + 9) * .012 });
  if (o.son == null) K.bb('nail', 4.28, 1.04, { y: .22, e: .35 }); else K.bb('hangJ', 4.28, 1.05, { y: .22, rot: Math.sin(o.son * 6) * .16 * Math.exp(-o.son * .9) }); K.light(3, 1.3, 2.5, 4, [1, .86, .78], o.wall ?? .6);
}
function ceset(K, x, z, sc) { K.pool(x - .4, z + .1, 1.05, 3); K.shadow(x, z, .5, .7); K.actor('joe', x, z, 's', { sc, rot: 1.57, pivot: .3, noShadow: 1 }); }

/* ---- 12-18: morgda çatışma (film saniyesiyle) ---- */
const DET1 = [[12, 5.3, 3.9, 'e'], [13.4, 5.1, 3.9, 'e'], [14.4, 4.4, 3.8, 'e'], [15.4, 4.2, 3.8, 'e'], [16.3, 3.1, 2.8, 'e'], [16.9, 2.6, 2.1, 'e'], [17.2, 2.5, 1.9, 'n'], [17.7, 2.5, .8, 'n'], [18, 2.5, .8, 'n']];
function morgda(K, T) {
  const dr = ss(16.8, 17.1, T); morg(K, { open: [1, 1, 1], lv: hash(Math.floor(T * 8), 5) > .72 ? .15 : .6, door: dr }); if (dr) K.light(2.5, .9, 2, 3.6, RED, dr);
  const A = downAt(T, 13, 14.9), B = downAt(T, 14.5, 16.4), ax = T < 13 ? lerp(8.3, 7.1, (T - 12)) : T < 15.6 ? 7.1 : lerp(7.1, 4.3, (T - 15.6) / 2.4), bx = T < 14.5 ? lerp(9.8, 6.9, (T - 12) / 2.5) : T < 17.1 ? 6.9 : lerp(6.9, 5.8, T - 17.1), cx = lerp(10.6, 5, (T - 12.6) / 5.4);
  gore(K, 7.1, 3.8, T, 13); gore(K, 6.9, 3.4, T, 14.5, 3); zom(K, 'ztem', ax + A * .45, 3.8, 'w', 1, { down: A }); zom(K, 'zhain', bx + B * .45, 3.4, 'w', 2, { down: B }); if (T > 12.6) zom(K, 'zmad', cx, 4.25, 'w', 3);
  const p = at(DET1, T); if (T < 16.2) p.dir = 'e'; if (T < 17.6) { det(K, p.x, p.z, p.dir, { shake: .02 }); if (p.dir === 'e') gun(K, p.x, p.z, 'e', T, { to: T < 14 ? 6.9 : 6.7 }); K.light(p.x, 1.2, p.z + 1, 3, [1, .92, .82], .6); } ammo(K); return p;
}

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 5.6, .75, 2.2, 6.6, 26, 3], [1.4, 6.2, .78, 1.8, 5.2, 21, 0], [4, 6.6, .78, 1.7, 4.4, 18, -2]], draw(K, t) {   // pano
    buro(K, t, t < 1.75 ? 10 : 11); const dx = 8.05 - ss(1.3, 1.6, t) * .35 + ss(1.9, 2.2, t) * .35; det(K, dx, 1.75, t < 2.1 ? 'n' : 'w'); K.tell('On bir ölüm.', 7.6, 1.8, 2.15, 2.95, t, SAY.det, 1.3); K.tell('Hep aynı yüz.', 7.6, 1.8, 3, 3.95, t, SAY.det, 1.3); return { amb: [.2, .17, .19], set: 'buro', fade: ss(0, .3, t) }; } },

  { t: [4, 8], cam: [[0, 6.6, .75, 2.9, 7, 31, 4], [1.2, 6.2, .75, 2.8, 5, 29, 0], [2.9, 6.2, .7, 2.9, 4.3, 28, 0], [4, 6.4, .75, 2.9, 4.6, 28, -2]], draw(K, t) {   // morg, sekizinci klonun mermisi
    morg(K, {}); const dir = t < 2.95 ? 'n' : t < 3.4 ? 'w' : 'e'; det(K, 6.1, 3.65, dir); const sc = inR(t, .5, 2.6); if (t < 2.95) { K.bb('skan', 6.5, 3.6, { y: .42, s: .5, e: .3 }); if (sc) { K.light(6.4, .5, 3.1, 1.8, [.3, .8, 1], .9); const u = (t * 1.4) % 1; K.face('white', 5.7, 6.9, .15 + .3 * u, .165 + .3 * u, 3.02, { tint: [.3, .9, 1], a: .8, e: 1 }, 2); K.hud.push(['KLON 8: REVOLVER MERMİSİ', '#8dd8ff']); } }
    K.light(6.2, 1.3, 4.6, 3, [1, .92, .82], .4); K.tell('Ejderha değil, kurşun.', 6.1, 3.65, 1, 2.05, t, SAY.det, 1.45); K.tell('Bizden birinin değil.', 6.1, 3.65, 2.1, 2.95, t, SAY.det, 1.45); K.tell('Biri bizi öldürtüyor.', 6.1, 3.65, 3.02, 3.98, t, SAY.det, 1.45); return { amb: [.3, .34, .42], set: 'morg' }; } },

  { t: [8, 12], cam: [[0, 6.7, .7, 3, 5, 27, 2], [1.4, 7.2, .6, 3.1, 4.6, 25, 0], [2.6, 7.1, .7, 3.2, 4.6, 25, 0], [4, 6.9, .75, 3.3, 4.2, 24, 0]], draw(K, t) {   // torba kıpırdar
    const fl = t < 1.2 && hash(Math.floor(t * 14), 3) > .45 ? .05 : .38, op = t > 2, up = ss(2.1, 2.9, t); morg(K, { lv: fl, wig: [0, 0, t > .9 && t < 2 ? 1 : 0], open: [0, 0, op] });
    if (op) { zom(K, 'ztem', 8.35, 3.1, 's', 1, { down: 1 - up, k: { y: .12 * (1 - up), e: .3 } }); K.light(8.3, .8, 3.7, 2, RED, up * .7); } det(K, 5.9, 3.75, 's', {}); if (t > 2.75) gun(K, 5.9, 3.75, 'e', K.rt); K.light(5.9, 1.2, 4.9, 2.6, [1, .92, .82], .55);
    K.tell('Biliyordum.', 5.9, 3.75, 2.9, 3.95, t, SAY.det, 1.45); return { amb: [.2, .22, .3], set: 'morg' }; } },

  { t: [12, 14], cam: [[0, 6.2, .75, 3.4, 4.6, 29, 3], [1, 6.2, .75, 3.4, 5.2, 29, 0], [2, 6.4, .7, 3.4, 4.8, 28, -2]], draw(K, t) { morgda(K, K.rt); return { amb: [.27, .29, .38], set: 'morg', punch: hit(t, 0) * 1.2 + hit(t, 1), flash: hit(t, 0, 9) * .2 + hit(t, 1, 9) * .15, shake: hit(t, 1, 5) * .4 }; } },
  { t: [14, 16], cam: [[0, 5.5, .75, 3.4, 5.6, 30, 2], [1, 5.7, .7, 3.4, 5.4, 29, 0], [2, 5.3, .7, 3.4, 5.6, 29, 0]], draw(K, t) { const p = morgda(K, K.rt); K.tell('Ölüler kalkıyor.', p.x, p.z, 1, 1.95, t, SAY.det, 1.45); return { amb: [.27, .29, .38], set: 'morg', punch: hit(t, .5), flash: hit(t, .5, 9) * .15, shake: hit(t, .5, 5) * .4 }; } },
  { t: [16, 18], cam: [[0, 4.4, .75, 3.2, 5.4, 31, 3], [1, 3.6, .75, 2.8, 5.2, 30, 0], [2, 3.4, .75, 2.6, 5.8, 31, 0]], draw(K, t) { morgda(K, K.rt); return { amb: [.27, .27, .35], set: 'morg' }; } },

  { t: [18, 21], cam: [[0, 4.6, .75, 3, 5.8, 30, 4], [1.5, 7, .75, 3, 6, 30, 0], [3, 9.4, .75, 3, 5.6, 30, -3]], draw(K, t) {   // kızıl koridor: arkada üç, önde bir
    kizil(K); const T = K.rt, dn = ss(2.27, 2.65, t), p = at([[0, 3.2, 3, 'e'], [.8, 5.1, 3, 'w'], [1.4, 5.1, 3, 'w'], [2.1, 7.4, 3, 'e'], [2.5, 7.5, 3, 'e'], [3, 9.2, 3.5, 'e']], t), kd = ss(1.02, 1.4, t);
    gore(K, 3.1, 3.2, T, 19); gore(K, 9.8, 2.8, T, 20.25, 3); zom(K, 'zkar', t < 1 ? lerp(1.4, 3.1, t) : 3.1 - kd * .4, 3.2, 'e', 5, { down: kd, fall: 1 }); zom(K, 'zhain', lerp(.2, 4.4, t / 3), 3.9, 'e', 2); if (t > .6) zom(K, 'zmad', lerp(-.8, 3.4, (t - .6) / 2.4), 2.5, 'e', 3); zom(K, 'zdok', (t < 2.25 ? lerp(12, 9.8, t / 2.25) : 9.8) + dn * .4, 2.8, 'w', 6, { down: dn });
    det(K, p.x, p.z, p.dir, {}); gun(K, p.x, p.z, p.dir, T, { to: p.dir === 'w' ? 3.3 : 9.5 }); K.light(p.x, 1.2, p.z + 1, 3, [1, .92, .82], .6); ammo(K); return { amb: [.22, .17, .22], set: 'corr', punch: hit(t, 1) + hit(t, 2.25), flash: (hit(t, 1, 9) + hit(t, 2.25, 9)) * .15, shake: (hit(t, 1, 5) + hit(t, 2.25, 5)) * .4 }; } },

  { t: [21, 25], cam: [[0, 15, .75, 2.8, 5.6, 29, 3], [1.1, 15, .8, 2.7, 4.8, 27, 0], [2.4, 15.3, .8, 2.7, 4.2, 26, 0], [3.2, 15.2, .8, 2.7, 4.2, 27, 0], [4, 15, .7, 2.8, 4.8, 28, -2]], draw(K, t) {   // güvenlikçi
    kizil(K); const T = K.rt, z = t > 2.75, dn = ss(3.27, 3.65, t), p = at([[0, 12.2, 3, 'e'], [.7, 13.9, 2.9, 'e'], [9, 13.9, 2.9, 'e']], t), gx = 16.2 - ss(2.75, 3.25, t) * .7 + dn * .5; gore(K, 15.5, 2.8, T, 24.25);
    if (z) zom(K, 'zgrd', gx, 2.8, 'w', 4, { down: dn }); else K.actor('grd', 16.2, 2.8, t < 2 ? 'w' : 'n', { shake: t > 2.2 ? .05 : 0 }); if (inR(t, 2, 2.75)) K.light(16.2, .8, 3.6, 1.8, [1, .95, .9], 1);
    det(K, p.x, p.z, 'e'); gun(K, p.x, p.z, 'e', T, { to: 15.4, rot: t < 1 ? -.7 * (1 - ss(.8, 1, t)) : 0 }); K.light(15, 1.2, 4, 3.6, [1, .92, .82], .6); ammo(K);
    K.tell('Bu taraftan!', 16.2, 2.8, .2, 1.05, t, SAY.grd, 1.45); K.tell('Arkanı dön.', p.x + .3, 2.9, 1.1, 1.95, t, SAY.det, 1.45); K.tell('Tahmin ettim.', p.x, 2.9, 3.3, 3.98, t, SAY.det, 1.45); return { amb: [.24, .19, .24], set: 'corr', punch: hit(t, 2) * .5 + hit(t, 3.25), flash: hit(t, 3.25, 9) * .15, shake: hit(t, 3.25, 5) * .4 }; } },

  { t: [25, 30], cam: [[0, 7.4, .55, 3, 5, 34, 3], [1.6, 9.2, .5, 2.9, 4.4, 34, 0], [2.8, 11.3, .75, 2.4, 4.6, 29, 0], [5, 11.4, .8, 2.2, 4, 27, 0]], draw(K, t) {   // kan izi
    K.dor = ss(4.1, 4.4, t); kizil(K, .75); for (let i = 0; i < 16; i++) { const x = 4.6 + i * .45, s = SPR['drip' + (1 + i % 5)], z = 3 - ss(9.8, 11.4, x) * 1.5 + (i % 2) * .16; K.flat('drip' + (1 + i % 5), x - .5, z - .5, x + .5, z + .5, .012, { crop: [0, 0, s.w, s.h], tint: [1.25, 1, 1], e: .15 }, 1); } if (K.dor) K.light(11.5, .9, 1.8, 3, DOORLIT, K.dor);
    const p = at([[0, 5.8, 3.2, 'e'], [1.1, 8.6, 3.2, 'e'], [2, 8.9, 3.2, 'e'], [2.8, 11.5, 2.3, 'n'], [4.35, 11.5, 2.1, 'n'], [4.8, 11.5, .9, 'n'], [9, 11.5, .9, 'n']], t); if (t < 4.75) det(K, p.x, p.z, inR(t, 3, 4.1) ? 's' : p.dir); if (inR(t, 3, 4.1)) K.bb('revolver', p.x + .3, p.z + .04, { y: .5, s: .62, rot: .9, e: .3 });
    if (t > 2.6) ['zhain', 'zkar', 'zmad'].forEach((n, i) => zom(K, n, lerp(4.8, 9.6 - i * 1.1, (t - 2.6) / 2.4), 2.8 + i * .55, 'e', i + 2)); K.light(p.x, 1.2, p.z + 1.1, 3, [1, .92, .82], .65); ammo(K);
    K.tell('Hep aynı kapı.', p.x, p.z, 1.2, 2.6, t, SAY.det, 1.4); K.tell('Son mermi katile.', p.x, p.z, 3.05, 4.1, t, SAY.det, 1.4); return { amb: [.23, .18, .23], set: 'corr' }; } },

  { t: [30, 37], cam: [[0, 7.6, .8, 2.5, 5.6, 29, 3], [1.6, 6, .8, 2.4, 5.4, 28, 0], [3, 3.6, .9, 1.9, 4, 23, 0], [4.6, 3.6, .9, 1.9, 3.8, 23, 0], [5.6, 4, .75, 2.9, 5.2, 28, 0], [7, 4, .75, 2.9, 4.8, 28, 0]], draw(K, t) {   // atkılar
    const op = 1 - ss(.7, 1, t); oda(K, t, { door: op, wall: lerp(.5, .95, ss(2, 3, t)) }); if (op) K.light(8.5, 1, 1.9, 3.6, RED, op); const p = at([[0, 8.5, 1.3, 's'], [.5, 8.3, 2.2, 's'], [1.1, 7.6, 2.8, 'w'], [2.6, 5.3, 2.5, 'w'], [2.8, 5.2, 2.4, 'n'], [5.1, 5.2, 2.4, 'n'], [5.15, 5.2, 2.45, 'w'], [9, 5.2, 2.6, 'w']], t); det(K, p.x, p.z, p.dir);
    if (t > 5.15) gun(K, p.x, p.z, 'w', K.rt); K.actor('joe', 2.5, 3.9, 'e', { sc: 0, shake: .07, seed: 4, sy: .86, foot: 1 }); K.light(2.6, 1, 4.6, 2.4, [1, .9, .85], ss(4.8, 5.4, t) * .6); ammo(K);
    K.tell('On bir cinayet.', 4.4, 2.4, 3, 4.5, t, SAY.det, 1.35); K.tell('Tek şüpheli.', 4.3, p.z, 5.3, 6.9, t, SAY.det, 1.45); return { amb: [.25, .22, .29], set: 'room' }; } },

  { t: [37, 44], cam: [[0, 4.4, .8, 3.1, 4.8, 26, 3], [3.4, 4.4, .85, 3.1, 4.1, 22, 0], [7, 4.5, .85, 3.1, 3.5, 19, 0]], draw(K, t) {   // iki aynı yüz
    oda(K, t, { lamp: .25, desk: .35, wall: .45, podI: .75 }); K.light(4.4, .9, 4.6, 3.2, [1, .9, .84], .75); const b = hit(t % 1, 0, 5); K.actor('joe', 3.35, 3.3, 'e', { sc: 0, shake: .05, seed: 4 }); det(K, 5.35, 3.3, 'w'); gun(K, 5.35, 3.3, 'w', K.rt); ammo(K);
    K.tell('B-ben sadece...', 3.35, 3.3, .8, 2.1, t, COL.joe, 1.4); K.tell('...yaşamak istedim.', 3.35, 3.3, 2.2, 3.9, t, COL.joe, 1.4); K.tell('Biz de.', 5.15, 3.3, 4.8, 6.6, t, SAY.det, 1.28); return { amb: [.22, .19, .26], set: 'room', punch: t > 4 ? b * .25 : 0 }; } },

  { t: [44, 48], freeze: [1.25, 2.6], end: ['ÖLDÜ', 'Bunca zaman bundan korkuyordu'], cam: [[0, 4.5, .85, 3.1, 3.5, 19, 0], [.6, 4.3, .75, 3.1, 4.4, 24, 0], [1.25, 3.7, .15, 3.3, 4.4, 30, 0], [3, 3.6, .2, 3.3, 4.6, 31, 0]], draw(K, t) {   // son mermi
    const B = .5, f = ss(B + .05, B + .5, t); oda(K, t, { lamp: .25, desk: .35, wall: .45, podI: .75 }); K.light(4.1, .9, 4.6, 3.4, [1, .9, .84], .8); K.pool(2.6, 3.4, ss(B + .35, B + .75, t) * 1.05, 3); K.burst(3.3, .75, 3.35, t - B, 28, [.8, .04, .06], 2.6, 12, .034, 1);
    K.actor('joe', 3.35 - f * .35, 3.3, f > .5 ? 's' : 'e', { sc: ss(B, B + .7, t), rot: f * 1.57, pivot: f ? lerp(.6, .3, f) : undefined, noShadow: f > .5, shake: t < B ? .05 : 0, seed: 4 }); if (f > .5) K.shadow(3, 3.3, .5, .7); det(K, 5.35, 3.3, 'w'); gun(K, 5.35, 3.3, 'w', K.rt, { to: 3.5 }); ammo(K);
    return { amb: [.22, .19, .26], set: 'room', punch: hit(t, B) * 1.3, shake: hit(t, B, 5) * .5, flash: hit(t, B, 9) * .3 }; } },

  { t: [48, 54], cam: [[0, 4.3, .9, 2, 4.4, 25, 2], [2, 4.4, .9, 1.9, 3.8, 23, 0], [3, 5.3, .8, 2.2, 3.8, 25, 0], [6, 5.2, .8, 2.4, 4.6, 27, -2]], draw(K, t) {   // boş çivi dolar, makine susar
    const off = t > 3.4; oda(K, t, { son: t > .75 ? t - .75 : null, pod: off ? '0' : 'B', podI: .6, lamp: .4, desk: .45, wall: .85 }); ceset(K, 2.6, 4.2, null); const p = at([[0, 4.75, 2.1, 'n'], [1.9, 4.75, 2.1, 'n'], [2.5, 6.35, 2.5, 'w'], [3.8, 6.35, 2.5, 'w'], [3.85, 6.35, 2.5, 's'], [9, 6.35, 2.5, 's']], t); if (t < .75) K.bb('scarf8', 4.5, 2.05, { y: .34, s: .6 }); det(K, p.x, p.z, p.dir);
    const c = ss(3.3, 3.7, t); if (t > 3.3) K.bb('chip', lerp(5.75, 6.05, c), 2.56, { y: .5 - c * .06, s: .48, e: .4 }); K.burst(5.6, .75, 2, t - 3.4, 26, [1, .75, .4], 2.6, 33, .022); K.light(p.x, 1.2, p.z + 1.1, 2.8, [1, .92, .82], .6); K.tell('Dava kapandı.', 6.35, 2.5, 4.1, 5.8, t, SAY.det, 1.45); ammo(K); return { amb: mix3([.27, .24, .31], [.24, .24, .32], off ? 1 : 0), set: 'room', punch: hit(t, 3.4) * .6 }; } },

  { t: [54, 64], cam: [[0, 6.6, .8, 2.7, 6, 29, 3], [2, 6.7, .8, 2.7, 5.4, 28, 0], [6.2, 6.9, .8, 2.6, 4.9, 26, 0], [10, 7, .8, 2.5, 4.6, 25, 0]], draw(K, t) {   // kapı
    const kn = [.7, 1.1, 1.5, 4, 4.5, 5].reduce((a, v) => a + hit(t, v, 12), 0), op = ss(6.1, 6.9, t) * .42; oda(K, t, { son: t + 5, pod: '0', lamp: .3 - op * .3, desk: .5, wall: .4, door: op }); ceset(K, 2.6, 4.2, null);
    K.prop('chair', 5.4, 3.12, { s: 1.12 }); K.actor('det', 5.45, 3.2, 'e', { sc: .4, y: .13, sy: .86, noShadow: 1 }); smoke(K, 5.8, .9, 3.2); gun(K, 5.45, 3.2, 'e', K.rt, { y: .52 }); K.light(5.6, 1.2, 4.3, 3, [1, .92, .82], .7);
    if (op) { K.light(8.5, .8, 1.9, 4.5, RED, op * 3); K.actor('zmad', 8.52, .72, 's', { noShadow: 1, e: .34, foot: 1, rot: Math.sin(K.rt * 2.6) * .07 }); } K.tell('Tak. Tak. Tak.', 8, 1.1, .7, 2, t, '#ffffff', 1.05); K.tell('TAK. TAK. TAK.', 8, 1.1, 4, 5.4, t, '#ffffff', 1.05); if (t < 7) ammo(K);
    return { amb: [.24, .23, .3], set: 'room', shake: kn * .12, fade: 1 - ss(6.9, 7.5, t) }; } },
];
