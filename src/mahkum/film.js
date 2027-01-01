'use strict';
/* Spin-off 3: Mahkum. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. LEVELS: atkının kızardığı film saniyeleri (kalan ömür); buz tüpünde (30-41) hiç kızarmaz. */
const DUR = 64, BEAT = .5, PULSE = [12, 28], TITLE = [61.7, 'MAHKUM', "Joseph Warton'ın kaçan klonları"];
const CAPS = [[.4, 2.2, 'Kaçan klon, mahkum oldu.']];
const CARDS = [[12, 'KLON ?', 'MAHKUM']];
const LEVELS = [9, 18.6, 22.3, 24.6, 27, 42.4, 44.5, 51.3];

Object.assign(FLOORS, { j: 'f_sec', t: 'f_mek' });
SETS.hucre = mkSet(['#############', ...Array(4).fill('#kkkkkksssss#'), 'LLLLLLLLLLLLL']);
SETS.tunel = mkSet(['B###B####B###', ...Array(3).fill('#ppppppppppp#'), 'LLLLLLLLLLLLL']);
SETS.kacis = mkSet(['###NNN###N###NNN###D###', ...Array(4).fill('#sssssssssssssssssssss#'), 'LLLLLLLLLLLLLLLLLLLLLLL']);
SETS.revir = mkSet(['##D##########', ...Array(4).fill('#hhhhhhhhhhh#'), 'LLLLLLLLLLLLL']);
SETS.iskele = mkSet(['###NNN##NNN##NN##D###', ...Array(4).fill('#kkkkkkkkkkkkkkkkkkk#'), 'LLLLLLLLLLLLLLLLLLLLL']);
SETS.mekik = mkSet(['#NNNNNNNN#', ...Array(3).fill('#tttttttt#'), 'LLLLLLLLLL']);
const SAY = { mah: '#dfe6f2', ark: '#ffd9a0', guv: '#ff9a8c', bip: '#9dffb0', yol: '#b8f0c8', hop: '#ffffff' }, RED = [1, .14, .1], ICE = [.35, .9, 1], VOLT = [1, .9, .35];

/* ---- oyuncular ---- */
const life = (T) => LEVELS.filter((a) => T >= a).length / 8;                  // atkının kızıl payı
function klon(K, x, z, dir, o = {}) {
  const T = K.rt; K.actor(o.skin || 'mah', x, z, dir, { sc: life(T), foot: 1, ...o });
  for (const a of LEVELS) if (!o.dry) K.burst(x, (o.y || 0) + (o.neck ?? .72), z + .05, T - a, 9, [.8, .05, .06], 1.1, Math.round(a), .026, 1);
}
const cop = (K, on) => [on ? 'copA' + (K.calm ? 0 : Math.floor(K.rt * 10) % 4) + '_r' : 'cop_r'];   // elektrikli cop, oyundaki eldeki hâliyle
const lie = (K, n, x, z, k = 1, o = {}) => { if (k > .5) K.shadow(x, z, .5, .7 * k); K.actor(n, x, z, 's', { rot: 1.57 * k, pivot: lerp(.6, .3, k), noShadow: k > .5, ...o }); };
function bip(K, x, z, o = {}) {                                                // Beepsky: süzülür; öfkeliyken copu kıvılcım saçar, ışığı kırmızı yanar
  const T = K.rt, n = o.bozuk ? 'bipX' : o.sinir ? 'bipA' + (K.calm ? 0 : Math.floor(T * 9) % 2) : 'bip', y = (o.y || 0) + (o.bozuk || K.calm ? 0 : .03 + .03 * Math.sin(T * 14)); K.shadow(x, z, .3, .7);
  K.bb(n, x, z, { s: 1.12, y, flip: o.flip ? 1 : 0, rot: o.rot || 0, e: .2 }); if (!o.bozuk) K.light(x, .7, z + .6, 2.4, o.sinir ? RED : [.3, 1, .45], o.sinir ? .5 + .5 * Math.abs(Math.sin(T * 9)) : .45);
}
function sok(K, x0, x1, z, a, o = {}) {                                        // şok tabancası mermisi: a film saniyesinde çıkar, x1'de patlar
  const d = K.rt - a, v = 13 * Math.sign(x1 - x0), son = (x1 - x0) / v, y = o.y ?? .5; if (d < 0) return; if (d < son) { K.bb('sok', x0 + v * d, z + .05, { y, s: .8, rot: d * 20, e: 1 }, 2); K.light(x0 + v * d, .7, z + .4, 2.4, VOLT, 1); K.spark(x0 + v * d - Math.sign(v) * .25, y + .2, z + .04, .22, VOLT, .7, 1, .012); }
  else { K.burst(x1, y + .2, z + .06, d - son, 14, VOLT, 2.2, Math.round(a * 9), .022); if (d < son + .25) K.light(x1, .8, z + .5, 3, VOLT, 1.4 * (1 - (d - son) / .25)); }
}
const aranan = (K) => { if (K.calm || Math.floor(K.rt * 3) % 3) K.hud.push(['ARANIYOR', '#ff5a4e']); };
const duman = (K, x, z, k = 1) => { for (let i = 0; i < 8; i++) { const u = (K.rt * .6 + i / 8) % 1; K.bit(x + Math.sin(i * 4 + K.rt) * .12 * (1 + u), .35 + u * .9, z + .03, .03 + u * .06, [.3, .3, .32], .5 * k * (1 - u)); } };

/* ---- mekanlar ---- */
function hucre(K, o = {}) {
  drawSet(K, SETS.hucre, { lamps: [[3.4, .55, [.85, .92, 1]], [9.4, .7]] }); K.prop('bed', 1.75, 1.85, { s: 1.1 }); K.prop('bed', 1.75, 3.95, { s: 1.1 });
  for (let z = 1; z < 5; z++) if (!(z === 3 && o.acik)) K.q(0, 'izgara', [[7, 1.3, z], [7, 1.3, z + 1], [7, 0, z + 1], [7, 0, z]], { n: [1, 0, 0], e: .12 }); K.bb('posSafe', 4.8, 1.03, { y: .45 }); K.bb('posNT', 8.3, 1.03, { y: .42 });
  const f = o.flush; K.prop(f != null && f > 0 && f < 1.2 ? 'copS' + Math.floor(f * 12) % 3 : 'cop0', 10.6, 1.5, { s: 1.25 }); K.bb(o.alarm ? 'fireOn' : 'fireOff', 11.6, 1.03, { y: .55, e: o.alarm ? .5 : .1 }); if (o.alarm) { const p = K.calm ? .6 : .45 + .55 * Math.abs(Math.sin(K.rt * Math.PI)); for (const x of [3, 9.5]) K.light(x, 1.3, 2.2, 6, RED, p); }
}
function kacis(K, o = {}) {
  const dr = o.door || 0; K.door = dr; drawSet(K, SETS.kacis, { door: dr, doorSpr: 'doorMed', doorCol: [.8, 1, 1], lamps: [[1.8, .6], [7.5, .6], [11.5, .55], [17.5, .6]] }); const p = K.calm ? .6 : .4 + .6 * Math.abs(Math.sin(K.rt * Math.PI)); for (const x of [2.5, 9.5, 16.5, 21]) K.light(x, 1.3, 2, 5.6, RED, p * .75);
  K.prop(o.cikis || 'cikis', 4.6, 1.42, { s: 1.35 }); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.prop('cola', 11.6, 1.35, { s: 1.12 }); K.light(11.6, .7, 1.9, 2.4, [.4, .45, 1], .45); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('exting', 8.6, 1.03, { y: .35 }); K.bb('fireOn', 17.1, 1.03, { y: .55, e: .4 }); K.bb('posNT', 10.5, 1.03, { y: .42 }); if (dr) K.light(19.5, .9, 1.9, 3.2, [.8, 1, 1], dr);
}
const TX = 6.5, TZ = 2.1, TP = { s: .85, sy: .86 }, TY = .6;                    // dondurma tüpü: içindeki kişi yerden yüksekte durur
function tup(K, o = {}) {                                                      // sıra oyundaki gibi: tüp, içindeki kişi, en önde buğulu kapak
  K.shadow(TX, TZ, .62, .85); const on = o.on; K.bb(o.acik || o.kirik ? 'tupA' : on ? 'tup1' : 'tup0', TX, TZ - .02, { ...TP, e: on ? .25 : .1 }); if (o.kim) klon(K, TX + (o.sars || 0), TZ, 's', { y: TY + (on && !K.calm ? .012 * Math.sin(K.rt * 1.2) : 0), sy: .88, noShadow: 1, dry: 1, ...o.kim });
  if (!o.acik && !o.kirik) K.bb(on ? 'kapak' + (K.calm ? 0 : Math.floor(K.rt * 5) % 4) : 'kapak', TX, TZ + .03, { ...TP, e: on ? .2 : .08 }, 1); if (on) { K.light(TX, 1.1, TZ + .8, 4.6, ICE, 1); K.glow(TX, 1.15, TZ - .05, 1.1, ICE, .12); }
}
function revir(K, o = {}) {
  const lv = o.lv ?? .8; K.door = o.door || 0; drawSet(K, SETS.revir, { door: K.door, doorSpr: 'doorMed', doorCol: DOORLIT, lamps: [[4.4, lv, [.86, .96, 1]], [9.4, lv, [.86, .96, 1]]] });
  K.prop('ilacD', 9.3, 1.38, { s: 1.12 }); K.light(9.3, .7, 1.9, 2.2, [.7, .9, 1], .35 * lv); K.prop('bed', 11, 2.6, { s: 1.1 }); K.bb('intercom', 4.3, 1.03, { y: .5 }); K.prop('plant5', 1.5, 1.6);
}
const KAL = 45.6;                                                              // mekiğin kapısının kapandığı an
const sayac = (K) => K.hud.push(['MEKİK: ' + Math.max(0, Math.ceil(KAL - K.rt)), '#ffd98f']);
function iskele(K, o = {}) {
  K.door = o.door; drawSet(K, SETS.iskele, { door: o.door, doorSpr: 'doorMek', doorCol: [.8, .9, 1], lamps: [[2, .6], [7, .6], [11.6, .6], [15.8, .7]] }); const p = K.calm ? .6 : .4 + .6 * Math.abs(Math.sin(K.rt * TAU)); for (const x of [16.2, 18.8]) { K.bb('fireOn', x, 1.03, { y: .55, e: .4 }); K.light(x, 1.2, 1.9, 3.6, [1, .7, .2], p); }
  K.prop('crate', 6.9, 1.5); K.prop('crate', 12.2, 1.5); K.prop('canister', 19.4, 1.7, { s: 1.1 }); K.bb('posWork', 11.6, 1.03, { y: .4 }); K.light(17.5, .9, 2, 3.4, [.8, .9, 1], .3 + o.door);
}
function mekik(K, uz) {                                                        // kaçış mekiği; uz: istasyonun ne kadar geride kaldığı (0-1)
  const z = lerp(-4, -34, uz), y = .92 + (z - 1) * .28, x = 5.3 + uz * 2; for (let i = -3; i < 4; i++) { const h = i === 0 ? 2.2 : i % 2 ? 1.2 : 1.5; K.face(i % 2 ? 'winFrame' : 'wallR', x + i - .5, x + i + .5, y - h / 2, y + h / 2, z, { e: .55, tint: [.9, .95, 1.1] }); if (i % 2) K.face('white', x + i - .45, x + i + .45, y - .2, y + .2, z - .02, { tint: [1, .85, .5], e: 1 }); }
  for (let i = 0; i < 16; i++) { const u = (K.rt * (.35 + hash(i, 2) * .4) + hash(i, 1)) % 1, sz = -3 - hash(i, 3) * 6; K.spark(12 - u * 15, .92 + (sz - 1) * .28 + (hash(i, 4) - .5) * 2.4, sz, .12 + hash(i, 5) * .3, [.8, .88, 1], .75, 1, .012); }
  drawSet(K, SETS.mekik, { tex: 'mDuvar', topSet: 'mw', win: 'mCam' }); for (const x of [2.45, 3.55, 4.65, 5.75, 6.85, 7.95]) K.prop('koltuk', x, 1.9, { s: 1.15 }); for (const x of [2.6, 7.4]) K.light(x, 1.3, 2.6, 4.4, [.86, .94, 1], .6);
}
const KX = 4.65, YX = 5.75, OT = { y: .16, sy: .88, noShadow: 1 };             // klonun ve yolcunun koltuğu

/* ---- revirin önünden geçen günler: [kim, başlangıç, bitiş, nereden, nereye, z] ---- */
const GUNLER = [['kargo', 0, .7, 0, 5.2, 3.5], ['asis', 0, .7, 13, 7.9, 3.5], ['kargo', 1.5, 2, 5.2, 0, 3.5], ['asis', 1.6, 2.1, 7.9, 0, 3.7], ['bibo', 1.9, 2.7, 13, 0, 3.4], ['dok', 2.3, 2.8, 13, 7.6, 3.1], ['dok', 3.3, 3.7, 7.6, 13, 3.1], ['guv', 2.9, 3.5, 0, 13, 3.7], ['asis', 3.7, 4.2, 13, 0, 3.3], ['kargo', 4, 4.5, 0, 13, 3.6], ['bibo', 4.5, 4.9, 0, 13, 3.4], ['guv2', 4.8, 5.2, 13, 0, 3.7], ['dok', 5.1, 5.5, 0, 13, 3.3]];
const GEN = [.27, .27, .34], ALR = [.24, .19, .25], BUZ = [.12, .2, .28];

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 7, .8, 2.7, 7.4, 30, -6], [1.8, 5.2, .8, 2.7, 5.6, 28, -5], [4, 4.3, .8, 2.7, 4.4, 27, -4]], draw(K, t) {   // hücre
    hucre(K); klon(K, 4.3, 2.7, t < 2.6 ? 's' : 'e', {}); K.actor('ark', 2.6, 2.1, 's', { y: .1, sy: .88, noShadow: 1 }); const g = at([[0, 9.8, 2.6, 'w'], [2.2, 7.7, 2.7, 'w'], [9, 7.7, 2.7, 'w']], t); K.actor('guv', g.x, g.z, g.dir, { foot: 1 }); K.light(4.3, 1.2, 3.9, 3, [1, .95, .9], .6); return { amb: GEN, set: 'hucre', fade: ss(0, .5, t) }; } },
  { t: [4, 8], cam: [[0, 6.9, .8, 2.8, 4.1, 25, 0], [1.2, 6.95, .8, 2.8, 3.6, 24, 0], [4, 6.95, .8, 2.8, 3.3, 23, 0]], draw(K, t) {   // yanlış yüz
    hucre(K); klon(K, 6.1, 2.75, 'e'); const u = ss(.15, .45, t); K.actor('guv', 7.95, 2.7, 'w'); K.bb('foto', lerp(7.7, 7.42, u), 2.78, { y: lerp(.3, .52, u), s: .95, e: .3 }); K.light(7, 1.2, 3.9, 3.4, [1, .95, .9], .75);
    K.tell('Güvenlikçileri öldürdün.', 7.6, 2.7, .4, 1.75, t, SAY.guv, 1.3); K.tell('O ben değilim.', 6.2, 2.75, 1.8, 2.75, t, SAY.mah, 1.3); K.tell('Yüz senin yüzün.', 7.7, 2.7, 2.8, 3.96, t, SAY.guv, 1.3); return { amb: GEN, set: 'hucre' }; } },
  { t: [8, 12], cam: [[0, 3.7, .8, 2.6, 3.8, 27, 2], [1.5, 3.7, .8, 2.6, 3.3, 25, 0], [4, 3.8, .82, 2.6, 3, 24, 0]], draw(K, t) {   // hücre arkadaşı
    hucre(K); klon(K, 4.5, 2.7, t < .3 ? 'e' : 'w'); K.actor('ark', 2.95, 2.7, 'e'); if (t > 1.2) K.pool(4.42, 2.85, .3, 1); K.light(3.7, 1.2, 3.8, 3, [1, .95, .9], .75);
    K.tell('Kan bitince sen de bitersin.', 3.2, 2.7, .3, 1.7, t, SAY.ark, 1.42); K.tell('Nasıl durur?', 4.4, 2.7, 1.75, 2.5, t, SAY.mah, 1.42); K.tell('Revirde buz makinesi var.', 3.2, 2.7, 2.55, 3.97, t, SAY.ark, 1.42); return { amb: GEN, set: 'hucre' }; } },

  { t: [12, 14.5], cam: [[0, 7.4, .8, 2.7, 5, 29, -3], [.9, 7.6, .8, 2.7, 4.8, 28, -2], [1.7, 9.8, .75, 2.3, 4.4, 28, 0], [2.5, 10.4, .7, 2.1, 3.6, 27, 0]], draw(K, t) {   // çöp borusu
    const f = t - 1.75, d = ss(.95, 1.25, t), p = at([[0, 5.6, 3.2, 'e'], [.75, 5.9, 3.4, 'e'], [1.45, 10.2, 2.6, 'e'], [1.75, 10.6, 1.9, 'n'], [9, 10.6, 1.9, 'n']], t); hucre(K, { acik: t > .3, alarm: t > 1.1, flush: f }); lie(K, 'guv', 7.9 + d * .7, 3.3 - d * .5, d, { dir: 'w' });
    if (t < 1.75) klon(K, p.x, p.z, p.dir, { y: t > 1.45 ? Math.sin((t - 1.45) / .3 * 2) * .5 : 0, rot: t > .75 && t < 1.45 ? -.14 : 0 }); K.light(8.4, 1.2, 4, 3.6, [1, .95, .9], .5); K.tell('Mahkeme vakti.', 7.8, 3.3, .1, .85, t, SAY.guv, 1.42); if (t > 1.1) aranan(K); if (f > 0) K.burst(10.6, .9, 1.6, f, 10, [.8, .85, .9], 1.4, 3, .025);
    return { amb: t > 1.1 ? ALR : GEN, set: 'hucre', punch: hit(t, .95) * .8 + hit(t, 1.75) * .5, shake: hit(t, .95, 5) * .3 }; } },
  { t: [14.5, 17], cam: [[0, 2.6, .85, 2.3, 3.8, 22, 4], [2.5, 10, .85, 2.3, 3.6, 22, -4]], draw(K, t) {   // borunun içinde
    drawSet(K, SETS.tunel, { lamps: [[3.4, .4], [8.6, .4]] }); const X = lerp(1.2, 11.6, t / 2.5); for (let i = 0; i < 14; i++) { const x = .8 + i * .86, k = Math.exp(-((x - X) ** 2) * 2.4); K.bb('boru', x, 1.12 + k * .05, { y: .5 - k * .16, s: 1, sy: 1 + k * .9, rot: (K.calm ? 0 : Math.sin(K.rt * 50 + i)) * .03 * k, e: .16 }); }
    K.prop('crate', 3.6, 2.2); K.prop('canister', 7.8, 2.2, { s: 1.1 }); K.light(X, 1, 2.6, 3, [1, .9, .75], 1); K.tell('AAAAAA!', X, 1.3, .1, 2.4, t, SAY.mah, 1.25); aranan(K); return { amb: [.27, .25, .3], set: 'tunel', shake: .14 }; } },

  { t: [17, 21], cam: [[0, 4.8, .7, 2.3, 4.4, 27, 2], [.8, 6, .7, 2.6, 4.6, 28, 0], [1.9, 5.2, .7, 2.8, 5.4, 28, 0], [4, 5, .75, 2.8, 5, 28, 0]], draw(K, t) {   // karşısında Beepsky
    const u = clamp((t - .35) / .55), th = ss(1.25, 1.5, t), k = t < .35 ? null : 1; kacis(K, { cikis: t < .3 ? 'cikis' : t < .7 ? 'cikisA' : 'cikisB' }); if (k) klon(K, lerp(4.6, 7.1, u), lerp(1.7, 3, u), t > 1.9 ? 'w' : 's', { y: Math.sin(u * Math.PI) * .6, rot: u < 1 ? u * 6.28 + 1.57 * u : 1.57 * (1 - th), pivot: u < 1 ? .5 : lerp(.3, .6, th), foot: 0, noShadow: u < 1, neck: th > .5 ? .72 : .35 });
    const s = t > 2.3; bip(K, lerp(1.2, 3.6, ss(1.3, 2.1, t)), 2.9, { sinir: s, flip: 1 }); K.tell('DUR, SUÇLU.', 3.8, 2.9, 2.35, 3.6, t, SAY.bip, 1.05); K.tell('!', 7.1, 3, 2.4, 3.2, t, '#ffffff', 1.45); K.light(6, 1.2, 4, 3.6, [1, .95, .9], .6); if (t > .35) aranan(K);
    return { amb: ALR, set: 'kacis', punch: hit(t, .35) + hit(t, 2.3) * .5, shake: hit(t, .9, 5) * .4 }; } },
  { t: [21, 24.5], cam: [[0, 5.6, .75, 2.8, 5.8, 29, 3], [1.5, 9.4, .75, 2.8, 6.2, 29, 0], [2.4, 13.6, .75, 2.8, 5.6, 28, 0], [3, 15.4, .75, 2.8, 4.8, 28, 0], [3.5, 15.8, .7, 2.8, 4.4, 28, 0]], draw(K, t) {   // kovalamaca
    kacis(K); const x = lerp(7.1, 15.4, ss(-.25, 3.1, t)), z = 3 - ss(.55, .8, t) * .8 + ss(1.25, 1.5, t) * 1.3 - ss(2.35, 2.6, t) * .7, T = K.rt, d = ss(2.92, 3.25, t); klon(K, x, z, 'e', { rot: -.12 });
    bip(K, lerp(4.4, 12.9, ss(-.25, 3.4, t)), 2.7, { sinir: 1, flip: 1 }); const gx = lerp(2.9, 11.6, ss(-.25, 3.4, t)); K.actor('guv', gx, 3.4, 'e', { hold: ['tas_l'], rot: -.06, foot: 1 }); sok(K, 4.6, 10.4, 3.05, 21.5); sok(K, 7.6, 13, 2.2, 22.5); sok(K, 11.3, 17.1, 2.75, 23.35);
    const hx = lerp(20.5, 17.2, ss(1.9, 2.8, t)); if (d < .5) K.actor('guv2', hx, 2.75, 'w', { hold: cop(K, 1), shake: hit(t, 2.92, 3) * .1 }); else lie(K, 'guv2', 17.4, 2.75, d); K.tell('Yakaladım!', hx, 2.75, 2.05, 2.85, t, SAY.guv, 1.42); K.tell('Dur!', gx, 3.4, .1, .9, t, SAY.guv, 1.42);
    if (d > .2) K.bb('cop', lerp(17, 16.3, d), 3.1, { y: .02 + Math.sin(d * Math.PI) * .3, s: .48, rot: d * 5, e: .3 }); K.light(x, 1.2, 4, 3.4, [1, .95, .9], .6); aranan(K); return { amb: ALR, set: 'kacis', punch: hit(t, 2.95) * .8, shake: hit(t, 2.95, 5) * .35 }; } },
  { t: [24.5, 28], cam: [[0, 15.8, .7, 2.9, 4.2, 27, 0], [1, 15.1, .7, 2.9, 3.7, 26, 0], [1.9, 14.9, .7, 2.9, 4, 27, 0], [2.6, 17.4, .8, 2.6, 4.8, 28, 0], [3.5, 19, .8, 2.3, 4.6, 28, 0]], draw(K, t) {   // cop
    const dr = ss(2.55, 2.85, t) * (1 - ss(3.25, 3.5, t)), h1 = hit(t, 1.2, 6), h2 = hit(t, 1.65, 6), olu = t > 1.65, fl = ss(1.65, 2.05, t); kacis(K, { door: dr }); lie(K, 'guv2', 17.4, 2.75, 1);
    const p = at([[0, 15.4, 3.05, 'e'], [.35, 16, 3.05, 'e'], [.6, 16, 3.05, 'w'], [2, 15.6, 3.05, 'w'], [2.75, 19.5, 2.3, 'n'], [2.9, 19.5, 2, 'n'], [3.25, 19.5, .8, 'n'], [9, 19.5, .8, 'n']], t); if (t > 2 && t < 2.75) p.dir = 'e'; if (t > .6 && t < 2) p.dir = 'w'; const el = t > .4 && t < 2.1;
    if (t < 3.4) klon(K, p.x - (h1 + h2) * .28, p.z, p.dir, { hold: el ? cop(K, 1) : null, rot: (h1 + h2) * .28 }); if (!el) K.bb('cop', t < 1 ? 16.3 : 15.5, 3.12, { y: .02, s: .48, rot: t < 1 ? 5 : 2.2, e: .3 });
    const bx = lerp(12.4, 14.75, ss(0, 1.15, t)) - h1 * .15; bip(K, bx - fl * 1.1, 3, { sinir: !olu, bozuk: olu, flip: 1, y: olu ? Math.sin(fl * Math.PI) * .5 : 0, rot: fl * 2.6 }); for (const a of [1.2, 1.65]) { K.burst(15, .5, 3.08, t - a, 30, [1, .85, .35], 3, a * 9, .026); K.light(15, .8, 3.6, 4, VOLT, hit(t, a, 8) * 2); } if (t < 1.95 && t > 1.2) K.arc([15.3, .6, 3.1], [bx, .35, 3.1], Math.floor(K.rt * 16), .02, [1, .9, .5]); if (olu) duman(K, 13.65, 3, fl);
    K.tell('BİİİP...', 13.7, 3, 1.9, 2.7, t, SAY.bip, 1); K.light(p.x, 1.2, 4, 3.4, [1, .95, .9], .6); aranan(K); return { amb: ALR, set: 'kacis', punch: h1 + h2 * 1.2, shake: hit(t, 1.2, 5) * .4 + hit(t, 1.65, 5) * .6, flash: (hit(t, 1.2, 9) + hit(t, 1.65, 9)) * .12 }; } },

  { t: [28, 33], cam: [[0, 4.2, .8, 2.6, 5.4, 29, 4], [1.1, 6, .85, 2.6, 4.8, 27, 0], [2.1, 6.5, 1, 2.3, 3.8, 20, 0], [3.2, 6.5, 1.2, 2.2, 2.5, 13, 0], [5, 6.5, 1.22, 2.2, 2.2, 12, 0]], draw(K, t) {   // buz
    const ic = t > 1.45, on = t > 2, dr = 1 - ss(.4, .7, t), k = ss(2, 2.6, t); revir(K, { lv: on ? lerp(.8, .22, k) : .8, door: dr }); const p = at([[0, 2.5, .9, 's'], [.35, 2.6, 2.3, 's'], [1, 6.3, 2.9, 'e'], [1.2, 6.5, 2.7, 'n'], [9, 6.5, 2.6, 'n']], t), y = ss(1.15, 1.45, t) * TY;
    tup(K, { acik: t < 1.7, on, kim: ic ? {} : null }); if (!ic) klon(K, p.x, p.z - ss(1.15, 1.45, t) * .5, p.dir, { y, noShadow: y > .1 }); K.light(p.x, 1.2, 3.8, 3, [1, .97, .94], .6 * (1 - k)); if (on) { K.bit(TX + .11, 1.12, TZ + .02, .019, [.95, .08, .08]); K.bit(TX - .09, .92, TZ + .02, .014, [.95, .08, .08]); } if (t > 2.4) K.hud.push(['ÖMÜR: DURDU', '#8ff0ff']); else aranan(K);
    return { amb: mix3([.36, .37, .42], BUZ, k), set: 'revir', punch: hit(t, 2) * .6, flash: hit(t, 2, 6) * .12 }; } },
  { t: [33, 39], cam: [[0, 6.5, .95, 2.6, 5, 21, 0], [2.6, 6.5, .95, 2.6, 4.7, 21, 0], [3.8, 6.5, 1.15, 2.3, 3, 15, 0], [6, 6.5, 1.2, 2.2, 2.3, 12, 0]], draw(K, t) {   // günler geçer
    const g = Math.floor(t / .5), gece = K.calm ? .5 : g % 2 ? .12 : .85; revir(K, { lv: gece }); tup(K, { on: 1, kim: {} }); K.bit(TX + .11, 1.12, TZ + .02, .019, [.95, .08, .08]); K.bit(TX - .09, .92, TZ + .02, .014, [.95, .08, .08]);
    for (const [n, a, b, x0, x1, z] of GUNLER) if (t >= a && t < b) K.actor(n, lerp(x0, x1, (t - a) / (b - a)), z, x1 > x0 ? 'e' : 'w', { rot: x1 > x0 ? -.06 : .06, foot: 1 }); if (inR(t, .7, 1.5)) K.actor('kargo', 5.2, 3.5, 'e', {}); if (inR(t, .7, 1.6)) K.actor('asis', 7.9, 3.5, 'w', { sy: 1 + Math.sin(t * 30) * .02 }); if (inR(t, 2.8, 3.3)) K.actor('dok', 7.6, 3.1, 'w', {});
    K.tell('Ha ha ha!', 7.5, 3.5, .75, 1.5, t, '#ffffff', 1.42); K.tell('Bu da hücre.', TX + .95, TZ, 4, 5.8, t, SAY.mah, 1.25); K.hud.push(['ÖMÜR: DURDU', '#8ff0ff']); K.hud.length = 1; if (t < 5.9) K.say.push({ s: 'GÜN ' + (g + 1), x: TX - .62, y: 1.25, z: TZ, k: 1, a: 1, col: '#ffffff' }); return { amb: mix3(BUZ, [.32, .35, .42], gece), set: 'revir' }; } },
  { t: [39, 42], cam: [[0, 6.5, 1.1, 2.3, 3, 15, 0], [1.4, 6.5, 1.05, 2.4, 3.4, 18, 0], [1.9, 6.4, .8, 2.8, 4.6, 26, 0], [3, 4.4, .8, 2.6, 5, 28, 0]], draw(K, t) {   // camı kırar
    const B = 1.7, kr = t > B, u = ss(B, B + .35, t), v = [.9, 1.3].reduce((a, b) => a + hit(t, b, 9), 0), dr = ss(2.4, 2.65, t); revir(K, { lv: kr ? .8 : .4, door: dr }); if (dr) K.light(2.5, 1, 1.9, 3.4, DOORLIT, dr); tup(K, { on: !kr, kirik: kr, kim: kr ? null : { }, sars: v * .05 });
    if (!kr) for (let i = 0; i < (t > 1.3 ? 6 : t > .9 ? 3 : 0); i++) { const a = i * 2.4 + .3, r = .14 + hash(i, 9) * .2; K.arc([TX + .04, 1.18, TZ + .06], [TX + .04 + Math.cos(a) * r * .8, 1.18 + Math.sin(a) * r, TZ + .06], i + 3, .005, [.35, .45, .5]); }
    if (kr) { K.burst(TX, 1.1, TZ + .1, t - B, 60, [.75, .97, 1], 3.4, 21, .032); K.burst(TX, .7, TZ + .1, t - B, 30, [.3, .85, .9], 2.2, 8, .04); const p = at([[B + .35, 6.3, 3.1, 'w'], [2.55, 2.9, 2.4, 'w'], [2.75, 2.5, 2, 'n'], [2.98, 2.5, .9, 'n']], t); klon(K, u < 1 ? lerp(TX, 6.3, u) : p.x, u < 1 ? lerp(TZ + .1, 3.1, u) : p.z, u < 1 ? 's' : p.dir, { y: TY * (1 - u) + Math.sin(u * Math.PI) * .25, rot: u < 1 ? 0 : .1 }); K.pool(6.5, 2.9, 0, 1); }
    K.tell('Mekik kalkıyor.', 4.6, 1.1, .1, 1.6, t, SAY.hop, 1.3); K.light(6, 1.2, 4, 3.4, [1, .97, .94], kr ? .6 : .2); sayac(K); return { amb: kr ? [.34, .35, .4] : [.2, .28, .36], set: 'revir', punch: v * .3 + hit(t, B) * 1.3, shake: v * .15 + hit(t, B, 5) * .6, flash: hit(t, B, 9) * .2 }; } },

  { t: [42, 46], cam: [[0, 2.9, .75, 2.8, 6, 29, 3], [1.4, 7.9, .75, 2.8, 6, 29, 0], [2.7, 14.7, .75, 2.6, 5.2, 28, 0], [3.4, 17.2, .75, 2.2, 4, 26, 0], [4, 17.3, .7, 2.2, 3.7, 25, 0]], draw(K, t) {   // son koşu
    const dr = t < 2.4 ? 1 : lerp(1, .3, ss(2.4, 3.45, t)) * (1 - ss(3.45, 3.6, t)); iskele(K, { door: dr }); const x = lerp(2, 17.5, clamp(t / 3.05)), z = t < 3.05 ? 3 - ss(.7, 1, t) * .8 + ss(1.7, 2, t) * 1.1 - ss(2.5, 3.05, t) * 1.2 : lerp(2.1, .6, (t - 3.05) / .4), sl = ss(3.05, 3.25, t); if (t < 3.5) klon(K, x, z, t < 3.05 ? 'e' : 'n', { rot: t < 3.05 ? -.14 : -.5 * sl });
    const gx = (o, v, m) => Math.min(m, o + v * t); K.actor('guv', gx(-.7, 5, 15.9), 3.5, 'e', { hold: ['tas_l'], rot: t < 3.4 ? -.1 : 0, foot: 1 }); K.actor('guv2', gx(-1.6, 5, 15.2), 2.5, 'e', { hold: cop(K, 1), rot: t < 3.4 ? -.1 : 0, foot: 1 }); const vur = hit(t, 3.62, 6); bip(K, gx(.5, 5, 17.3), 3.05 - ss(3.2, 3.6, t) * 1.05 + vur * .2, { sinir: 1, flip: 1, rot: vur * .4 });
    sok(K, 2.4, 8.4, 3, 42.5); sok(K, 7.6, 13.6, 2.1, 43.6); sok(K, 13.6, 16.2, 1.3, 45.1); K.tell('Durdurun onu!', gx(.6, 5, 15.9), 3.5, .5, 1.9, t, SAY.guv, 1.42); K.tell('Bip.', 15.9, 2, 3.66, 3.99, t, SAY.bip, 1); K.light(x, 1.2, 4, 3.4, [1, .95, .9], .6); sayac(K);
    return { amb: ALR, set: 'iskele', punch: hit(t, 3.6) * .6, shake: hit(t, 3.6, 5) * .4 }; } },

  { t: [46, 53], cam: [[0, 5.2, .8, 1.8, 5, 21, 3], [2, 5.2, .82, 1.8, 3.6, 19, 0], [4.4, 5.1, .82, 1.8, 3.1, 18, 0], [7, 4.9, .82, 1.8, 2.7, 17, 0]], draw(K, t) {   // mekik
    mekik(K, ss(-.6, 7, t)); const f = ss(5.2, 6, t), sw = Math.sin(t * 2.4) * .04 * ss(3.6, 4.2, t) * (1 - f); klon(K, KX, 1.98, 's', { ...OT, skin: t > 5.5 ? 'mahU' : 'mah', rot: sw - f * .13, sy: .88 - f * .03, neck: .6 }); K.actor('yol', YX, 1.98, t > .5 && t < 3.4 ? 'w' : 's', OT); K.light(5.2, 1.1, 3.4, 3.2, [1, .95, .9], .7);
    K.tell('Nereye?', YX, 1.98, .7, 1.8, t, SAY.yol, 1.45); K.tell('Fark etmez.', KX, 1.98, 2, 3.4, t, SAY.mah, 1.45); K.tell('Başım dönüyor.', KX, 1.98, 3.9, 5.3, t, SAY.mah, 1.45); return { amb: [.34, .36, .42], set: 'mekik', fly: 3 }; } },
  { t: [53, 57], freeze: [.5, 3.2], boom: .3, end: ['ÖLDÜ', 'Cezası bitmişti'], cam: [[0, 4.9, .7, 1.8, 2.8, 17, 0], [.5, 4.9, .52, 1.8, 2.8, 17, 0], [1.2, 4.9, .52, 1.8, 2.8, 17, 0]], draw(K, t) {
    mekik(K, 1); klon(K, KX, 1.98, 's', { ...OT, skin: 'mahU', rot: -.13, sy: .85, dry: 1 }); K.actor('yol', YX, 1.98, 's', OT); K.light(5, 1.1, 3.4, 3.2, [1, .95, .9], .8); return { amb: [.34, .36, .42], set: 'mekik', fly: 3 }; } },

  { t: [57, 64], cam: [[0, 12.7, .8, 1.9, 3.6, 21, 0], [1, 12.8, .8, 2.1, 3.9, 22, 0], [2, 13.2, .8, 2.3, 4, 23, 0], [3.7, 13.2, .8, 2.3, 3.7, 22, 0], [7, 14.4, .8, 2.4, 4.8, 24, 0]], draw(K, t) {   // ilan
    corridor(K, { lamp: .8 }); const as = t > .55; K.bb('ilan', 12.5, as ? 1.04 : 1.75, { y: as ? .4 : .36, s: .92, rot: as ? .02 : .1, e: .2 }); const git = ss(3.75, 4.9, t); const j = at([[0, 17.5, 2.7, 'w'], [.4, 17.5, 2.7, 'w'], [1.7, 13.7, 2.5, 'w'], [1.75, 13.7, 2.5, 'n'], [2.75, 13.7, 2.5, 'n'], [2.8, 13.7, 2.5, 'w'], [9, 13.7, 2.5, 'w']], t);
    K.actor('guv', lerp(lerp(12.5, 11.7, ss(.75, 1, t)), 16.4, git), lerp(1.9, 2.4, ss(.75, 1, t)), t < 1 ? 'n' : t < 2 ? 's' : 'e', { foot: 1, rot: git ? -.1 : 0 }); K.actor('joe', j.x + git * 5, j.z, t > 3.7 ? 'e' : j.dir, { sc: 0, foot: 1, rot: git ? -.12 : 0, shake: t > 2.7 ? .05 : 0 }); K.light(12.9, 1.2, 3.6, 3.6, [1, .95, .9], .7);
    K.tell('!', 11.8, 2.4, 1.95, 2.2, t, '#ffffff', 1.45); K.tell('Dur!', 11.8, 2.4, 2.25, 2.85, t, SAY.guv, 1.45); K.tell('B-ben mi?!', 13.7, 2.5, 2.88, 3.75, t, COL.joe, 1.45); K.tell('AAAA!', j.x + git * 5, 2.5, 3.8, 4.5, t, COL.joe, 1.45); return { amb: [.36, .34, .4], set: 'corr', fade: ss(0, .25, t) * (1 - ss(4.2, 4.6, t)) }; } },
];
