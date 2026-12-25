'use strict';
/* Klon 7: Mühendis. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. FACES ve LEVEL: yapay zekânın yüzü ve motorun bütünlüğü. */
const DUR = 40, BEAT = .5, PULSE = [12, 30], TITLE = [38.3, 'MÜHENDİS', "Joseph Warton'ın klonları"];
const CAPS = [[.4, 1.9, 'Klon 7, mühendis oldu.'], [27, 27.9, '3', 1], [28, 28.9, '2', 1], [29, 29.9, '1', 1], [36.9, 38.2, 'Korksaydı, kalkardı.']];
const CARDS = [[12, 'KLON 7', 'MÜHENDİS']];
const FACES = [[0, 'happy'], [4, 'neutral'], [7, 'happy'], [8, 'neutral'], [10.25, 'unsure'], [12, 'surprised'], [16, 'sad'], [18, 'surprised'], [20.2, 'unsure'], [22, 'sad'], [26.8, 'neutral']];
const LEVEL = [[0, 100], [2, 100], [5, 80], [8, 78], [12, 40], [14, 20], [16, 10], [17, 5], [18, 4], [22, 0]];
const integ = (t) => { let i = 0; while (i < LEVEL.length - 2 && LEVEL[i + 1][0] <= t) i++; const [a, u] = LEVEL[i], [b, v] = LEVEL[i + 1]; return Math.ceil(lerp(u, v, clamp((t - a) / (b - a)))); };

Object.assign(SETS, {
  motor: mkSet(['RRDRRRNNNRRRR', 'ReeeeeeeeeeeR', 'ReeeexxxeeeeR', 'ReeeedddeeeeR', 'ReeeedddeeeeR', 'ReeeedddeeeeR', 'ReeeeyyyeeeeR', 'ReeeeeeeeeeeR', 'LLLLLLLLLLLLL']),
  dinl: mkSet(['#######NNN#D##', ...Array(5).fill('#kkkkkkkkkkkk#'), 'LLLLLLLLLLLLLL']),
  kori7: mkSet(['###NNN#######NNN####', ...Array(4).fill('#ssssssssssssssssss#'), 'LLLLLLLLLLLLLLLLLLLL']),
  ist: mkSet(['####NNN###NNNN##RRNNNNRR', '#wwwww#ssssssss#ReeeeeeR', '#wwwww#ssssssss#ReeeeeeR', '#wwwwwsssssssssseeeeeeeR', '#wwwww#ssssssss#ReeeeeeR', '#######ssssssss#LLLLLLLL', '#hhhhhsssssssss#', '#hhhhh#ssssssss#', 'LLLLLLLLLLLLLLLL']),
  bos: mkSet([' ']),
});
SETS.kalan = mkSet(SETS.ist.rows.map((r, z) => { const n = [11, 12, 10, 12, 11, 13, 10, 11, 9][z], s = r.slice(0, n); return s.slice(0, -2) + s.slice(-2).replace(/s/g, (_, i) => 'qrp'[(i + z) % 3]); }));   // patlamadan kalan yarı
const YZ = '#8fe3ff', COL7 = '#ffd27a', CREW = '#e8e4d8', GOLD = [1, .8, .32], HOT = [1, .22, .1], SCR = [.35, .7, 1];
const face = (T) => FACES.filter((f) => T >= f[0]).pop()[1];
const hudInt = (K) => { const v = integ(K.rt); K.hud.push(['BÜTÜNLÜK: %' + v, v > 60 ? '#7de08a' : v > 25 ? '#ffd27a' : '#ff5a4e']); };
const hudBoom = (K) => K.hud.push(['PATLAMA: ' + Math.max(1, Math.ceil(30 - K.rt)), Math.floor(K.rt * 4) % 2 && !K.calm ? '#ffffff' : '#ff5a4e']);
const screen = (K, x, o = {}) => { const s = o.s || 1.05; K.bb(`ai_${o.mood || face(K.rt)}${Math.floor(K.rt * 5) % 3}`, x, 1.04, { y: .34, s, e: .95 }); K.light(x, .8, 1.9, 3, SCR, .55); };

/* ---- motor odası: stres 0 sakin, 1 erime ---- */
const EMIT = [[2.1, 4.45, 'e'], [10.9, 4.45, 'w']];
function motor(K, o = {}) {
  const s = o.stress || 0, on = o.on ?? 1, lc = mix3(GOLD, HOT, ss(0, .8, s)), rt = K.rt, beat = K.calm ? .9 : .84 + .16 * Math.sin(rt * (3 + s * 7)), lamp = (o.lamp ?? .7) * (s > .5 && !K.calm && hash(Math.floor(rt * 9), 4) < s * .4 ? .2 : 1);
  drawSet(K, SETS.motor, { doors: { 2: o.door || 0 }, doorSpr: 'doorEng', doorCol: DOORLIT, lamps: [[3.5, lamp], [10.8, lamp]] });
  screen(K, 4.8); K.bb('posEngS', 9.4, 1.03, { y: .55 }); K.bb('posEng', 1.45, 1.03, { y: .4 }); K.prop('console' + (s > .5 ? 'Red' : ''), 9.2, 1.55); K.prop('thermo', 10.4, 1.6, { s: 1.05 }); K.prop('thermo', 11.5, 1.6, { s: 1.05 }); K.prop('canister', 11.4, 6.6, { s: 1.1 }); K.prop('toolbox', 3, 6.7);
  for (const [x, z] of [[4.6, 3], [8.4, 3], [3.8, 6.4], [9.2, 6.4]]) K.prop('rod', x, z);
  const cy = 1.05, up = s * .16 * (1 + Math.sin(rt * 3)); K.shadow(6.5, 4.45, 1.1, .9); K.bb('sm' + Math.floor(rt * (4 + s * 9)) % 3, 6.5 + (K.calm ? 0 : (hash(Math.floor(rt * 24), 8) - .5) * s * .07), 4.5, { s: 1.6 + s * .12 + up * .2, tint: mix3([.35, .34, .36], mix3([.95, .92, .85], [1.1, .42, .3], s), on) });
  K.light(6.5, 1.1, 4.95, 7.5 + s * 2, lc, (.55 + s * .75) * beat * on); K.light(6.5, 1.1, 3.8, 5, lc, .5 * beat * on); K.glow(6.5, cy, 4.52, 1.5 + s * 1.3, lc, (.1 + s * .24) * beat * on);
  for (const [x, z, d] of EMIT) { K.prop('emit_' + d, x, z, { s: 1.05 }); if (on > .02 && on < .999 || (on >= .999 && Math.floor(rt * 2 + x) % 2 === 0)) { const a = d === 'e' ? x + .45 : x - .45, b = d === 'e' ? 5.85 : 7.15, m = (a + b) / 2; K.spark(m, .74, z + .05, Math.abs(b - a) / 2, [.35, 1, .4], .9, 1, .035); K.glow(b, .74, z + .1, .35, [.4, 1, .5], .5); } }
  for (let i = 0; i < 14 + s * 26; i++) { const k = (rt * (.25 + hash(i, 1) * .3 + s * .5) + hash(i, 2)) % 1, a = hash(i, 3) * TAU + rt * .6; K.spark(6.5 + Math.cos(a) * (.5 + k * (.6 + s)), .2 + k * 2, 4.5 + Math.sin(a) * .5, .022, lc, (1 - k) * on); }
  if (s > .35) for (let i = 0; i < 4; i++) { const st = Math.floor(rt * 10) + i * 31; if (hash(st, 5) > s) continue; const e = [[4.6, 1, 3.05], [8.4, 1, 3.05], [3.8, 1, 6.45], [9.2, 1, 6.45], [6.5 + (hash(st, 7) - .5) * 6, .02, 5 + hash(st, 8) * 2]][Math.floor(hash(st, 6) * (o.back ? 2 : 5))]; K.arc([6.5, 1.2, 4.55], e, st, .022, [1, .86, .6]); }
}

/* ---- dinlenme odası: alarm, lambalar tek tek patlar ---- */
const LAMPS7 = [[2.2, 14], [6.4, 16.5]];
function lounge(K, o = {}) {
  const T = K.rt, a = o.alarm || 0, p = K.calm ? .5 : .5 + .5 * Math.sin(T * TAU), low = T > 25 ? 1 : 0;
  drawSet(K, SETS.dinl, { doors: { 11: o.door || 0 }, doorCol: o.doorCol || DOORLIT, lamps: LAMPS7.map(([x, b]) => [x, T > b ? 0 : .72 * (T > 12 && !K.calm && hash(Math.floor(T * 11), x) < .3 ? .4 : 1)]) });
  K.rug('carpet', 5, 3, 9, 5); screen(K, 3.5); K.bb('posWork', 1.45, 1.03, { y: .4 }); K.bb('posRep', 5.5, 1.03, { y: .4 }); K.bb(a ? 'fireOn' : 'fireOff', 4.55, 1.03, { y: .55 }); if (a) K.light(4.55, .9, 1.9, 7, [1, .1, .06], a * (.25 + .6 * p));
  K.prop('cola', 9.9, 1.4, { s: 1.1 }); K.light(9.9, .7, 2, 2.8, [.4, .45, 1], low ? .3 : .55); K.prop('plant5', 12.4, 1.5); K.prop('table', 4.75, 2.6); if (!o.noBox) K.bb('box', 4.75, 2.65, { y: .6, s: .72 }); K.prop('chair', 6.3, 3.5, { s: 1.05 });
  for (const [x, b] of LAMPS7) if (T >= b && T < b + 1) K.burst(x, 1.2, 1.2, T - b, 26, [1, .9, .6], 2.4, x * 3, .028);
}
/* yatak: çıplak yatak, üstünde yan yatan klon, en önde yorgan */
function bed(K, o = {}) {
  const x = 2.7, z = 2.9, h = o.hop || 0; K.prop('bed7', x, z, { s: 1.15 }); K.bb('pillow', x, z + .004, { s: 1.15 });
  if (o.who) K.actor('muh', x + .02, z + .012, o.dir || 's', { sc: o.sc, rot: -Math.PI / 2 + (o.wig || 0), y: -.2 + h * .22, noShadow: 1, shake: o.shake, e: .22 });
  K.bb('sheet7', x - .01, z + .03, { s: 1.15, y: h * .07, sy: 1 + (o.who ? .1 : 0) });
}
const dust7 = (K, x0, x1, z, k, seed = 0) => { for (let i = 0; i < 22 * k; i++) { const u = (K.rt * (.6 + hash(i, seed + 1) * .5) + hash(i, seed + 2)) % 1; K.bit(lerp(x0, x1, hash(i, seed + 3)), 1.5 - 1.5 * u * u, z + hash(i, seed + 4) * 2.5, .018, [.5, .48, .45], .7 * (1 - u)); } };
/* koridor: aynı mürettebat önce habersiz gezer, sonra kaçar */
function hall(K, o = {}) {
  const T = K.rt, f = o.bad ? (K.calm ? .6 : hash(Math.floor(T * 9), 3) > .4 ? .8 : .15) : 1; drawSet(K, SETS.kori7, { lamps: [[2, .8 * f], [8.6, .85 * (o.bad ? hash(Math.floor(T * 7), 5) : 1)], [15, .8 * f]] });
  screen(K, 10, {}); K.bb('fireOff', 7.2, 1.03, { y: .55 }); K.bb('posHelp', 11.9, 1.03, { y: .4 }); K.prop('vend', 17.6, 1.4, { s: 1.1 }); K.light(17.6, .7, 2, 2.8, [1, .35, .35], .5); K.prop('plant1', 1.6, 1.5);
}
const say = (K, s, a, b, t, x = 3.5, y = .16) => K.tell(s, x, 1.1, a, b, t, YZ, y);
const floatBit = (K, n, x, y, z, s, sp, i) => K.bb(n, x + Math.sin(K.rt * .5 + i) * .08, z, { y: y + Math.cos(K.rt * .6 + i * 2) * .06, s, rot: K.rt * sp + i });

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 4], cam: [[0, 7, .8, 3.4, 9.4, 33, -4], [1.6, 6.9, .8, 3.2, 8.2, 31, 0], [4, 6.9, .85, 3.1, 7.4, 30, 2]], draw(K, t) {          // motoru açar, arkasını döner
    const on = ss(1, 1.25, t); motor(K, { on: on + hit(t, 1, 5) * .4 }); const r = at([[0, 9.2, 2.5, 'n'], [1.7, 9.2, 2.5, 's'], [3.1, 9.2, 2.5, 'w'], [4.5, 4, 2.4, 'w']], t);
    K.actor('muh', r.x, r.z, t < 1.45 ? 'n' : t < 3.1 ? 's' : 'w', { sc: 0 }); say(K, 'Soğutma bağlı değil.', 1.5, 2.65, t, 4.8); K.tell('Sonra bakarım.', r.x, r.z, 2.7, 3.9, t, COL7, 1.45); hudInt(K);
    return { amb: [.3, .29, .34], set: 'motor', punch: hit(t, 1), flash: hit(t, 1, 8) * .12 }; } },

  { t: [4, 8], cam: [[0, 4.6, .75, 3, 7.4, 32, 4], [1.6, 3.8, .85, 2.5, 5.8, 30, 0], [4, 3.7, .85, 2.4, 5.2, 29, -1]], draw(K, t) {         // alarmı susturur
    const lie = t >= .75, al = t < 3 ? 1 : 0, r = at([[0, 6.6, 3.3, 'w'], [.7, 3.2, 3.2, 'w']], t); lounge(K, { alarm: al }); bed(K, { who: lie, sc: .12, hop: hit(t, .75, 5), wig: hit(t, .75, 5) * .1 }); if (!lie) K.actor('muh', r.x, r.z, 'w', { sc: .1 });
    say(K, 'Bütünlük %80.', .95, 1.9, t); K.tell('Alarmı sustur.', 3, 2.9, 2, 2.95, t, COL7, 1.15); say(K, 'Susturuldu.', 3.1, 3.95, t); hudInt(K); return { amb: al ? [.3, .26, .3] : [.34, .33, .4], set: 'dinl' }; } },

  { t: [8, 9], cam: [[0, 6.5, .85, 4, 6.4, 30, -3], [1, 6.5, .95, 4.1, 5.2, 28, -1]], draw(K, t) {                                          // boş motor odası kızarır
    motor(K, { stress: .2 + .35 * ss(0, 1, t) }); hudInt(K); return { amb: [.25, .22, .28], set: 'motor', shake: .1 }; } },

  { t: [9, 10.25], cam: [[0, 8.2, .7, 2.9, 7.4, 31, 2], [1.25, 9, .7, 2.9, 6.8, 31, 0]], draw(K, t) {                                       // kimsenin haberi yok
    hall(K); K.actor('jan', 6.4 + t * .9, 2.5, 'e'); K.actor('asi', 11.2 - t * .8, 3.4, 'w'); K.actor('grd', 9.9, 2.1, 's'); K.tell('Ne sakin bir gün.', 9.9, 2.1, .15, 1.2, t, CREW, 1.45); hudInt(K); return { amb: [.42, .41, .44], set: 'kori7' }; } },

  { t: [10.25, 12], cam: [[0, 3.6, .9, 2.4, 5.2, 29, 0], [1, 3.4, .9, 2.4, 4.9, 29, 0], [1.75, 3.1, .75, 2.6, 4, 29, 0]], draw(K, t) {                                     // "Yarın."
    lounge(K); bed(K, { who: 1, sc: .25, dir: t > 1.05 ? 'n' : 's', hop: hit(t, 1.05, 7) }); say(K, 'Mürettebata haber vereyim mi?', .08, 1.05, t); K.tell('Yarın.', 3.1, 2.9, 1.1, 1.72, t, COL7, 1.15); hudInt(K);
    return { amb: [.32, .31, .38], set: 'dinl', shake: ss(1, 1.7, t) * .25 }; } },

  { t: [12, 14], cam: [[0, 6.5, .9, 4.2, 5.4, 29, -5], [1, 6.5, .9, 4, 7.4, 31, 0], [2, 6.6, .9, 4, 8, 32, 4]], draw(K, t) {                // düşüş: kristal coşar
    const k = [0, .5, 1, 1.5].reduce((a, v) => a + hit(t, v, 6), 0); motor(K, { stress: .62 + k * .16 }); [0, .5, 1, 1.5].forEach((v, i) => K.burst(6.5, 1.1, 4.55, t - v, 26, [1, .7, .3], 4, 10 + i, .032)); hudInt(K);
    return { amb: [.24, .19, .24], set: 'motor', punch: hit(t, 0) * 1.5 + k * .3, shake: .3 + k * .3, flash: hit(t, 0, 8) * .3 }; } },

  { t: [14, 15], cam: [[0, 3.6, .88, 2.4, 5.5, 29, 3], [1, 3.4, .88, 2.4, 5, 29, 0]], draw(K, t) {                                         // birinci lamba, öbür yana döner
    lounge(K); bed(K, { who: 1, sc: .4, dir: t > .5 ? 's' : 'n', hop: hit(t, .5, 7) + hit(t, 0, 9) * .5 }); dust7(K, .8, 6, 1.6, 1); say(K, '%20.', .05, .9, t); hudInt(K); return { amb: [.38, .35, .42], set: 'dinl', punch: hit(t, 0) + hit(t, .5) * .4, shake: .3, flash: hit(t, 0, 10) * .14 }; } },

  { t: [15, 16], cam: [[0, 9.2, .7, 2.9, 7.2, 31, -2], [1, 9.2, .7, 2.9, 6.6, 31, 1]], draw(K, t) {                                         // koridorda ışıklar gider gelir
    hall(K, { bad: 1 }); K.actor('jan', 7.6, 2.6, t > .4 ? 'n' : 'e', { shake: .04 }); K.actor('asi', 11.3, 3.2, t > .4 ? 'n' : 'w', { shake: .04, seed: 3 }); K.actor('grd', 9.7, 2.2, t > .3 ? 'n' : 's', { shake: .04, seed: 5 }); dust7(K, 5, 14, 1.6, 1, 9); K.tell('Bu ses ne?', 11.3, 3.2, .1, .95, t, CREW, 1.45); hudInt(K);
    return { amb: [.27, .25, .3], set: 'kori7', punch: hit(t, 0) * .6 + hit(t, .5) * .5, shake: .35 }; } },

  { t: [16, 18], cam: [[0, 3.6, .88, 2.4, 5.3, 29, -2], [1, 3.4, .88, 2.45, 4.8, 29, 0], [2, 3.1, .75, 2.7, 3.7, 29, 1]], draw(K, t) {                                         // ikinci lamba, "Beş dakika daha."
    const h = hit(t, .5, 7) + hit(t, 1, 8) * .6; lounge(K); bed(K, { who: 1, sc: .5, dir: t > .5 && t < 1 ? 'n' : 's', hop: h, shake: .02 }); dust7(K, .8, 6, 1.6, 1); say(K, '%10.', .05, .85, t); say(K, '%5.', .9, 1.12, t); K.tell('Beş dakika daha.', 3, 2.9, 1.12, 1.98, t, COL7, 1.15); hudInt(K);
    return { amb: [.36, .32, .39], set: 'dinl', punch: hit(t, 0) * .6 + hit(t, .5) + hit(t, 1) * .5, shake: .4, flash: hit(t, .5, 10) * .14 }; } },

  { t: [18, 22], cam: [[0, 5, .8, 3.6, 8.6, 32, 4], [1.5, 6.1, .85, 4.3, 6.2, 30, 0], [2.4, 6.1, .85, 4.5, 5.2, 29, 0], [4, 5.4, .8, 4, 7, 31, -2]], draw(K, t) {   // ARIZALI kâğıdı
    const k = [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].reduce((a, v) => a + hit(t, v, 7), 0), put = 1.5, sh = K.calm ? 0 : .05; motor(K, { back: 1, stress: .85 + k * .1, door: ss(0, .2, t) * (1 - ss(.8, 1, t)) + ss(3.5, 3.7, t) });
    const r = at([[.15, 2.5, 1.2, 's'], [.45, 3, 3, 's'], [1.3, 5.7, 5, 'e'], [2.9, 5.7, 5, 's'], [3.7, 2.6, 2.2, 'n'], [3.95, 2.5, 1.2, 'n']], t), dir = t > 1.3 && t < 1.95 ? 'e' : t >= 1.95 && t < 2.9 ? 's' : r.dir;
    if (t > put) { K.bb('ariza', 6.5 + (hash(Math.floor(K.rt * 24), 6) - .5) * sh, 4.72, { y: .72, s: .95, rot: -.07, e: .5 }); if (t > 3) K.bb('spark' + Math.floor(K.rt * 12) % 3, 6.7, 4.75, { y: .7, s: .7, e: 1 }, 2); } else if (t > .15) K.bb('ariza', r.x + .15, r.z + .03, { y: .42, s: .5, e: .3 });
    if (t > .15) K.actor('muh', r.x, r.z, dir, { sc: .65, shake: .03 }); K.burst(6.2, .8, 4.8, t - put, 10, [1, 1, .9], 1.4, 70, .02); K.drips([[.45, 3, 3], [1.3, 5.7, 5], [2.9, 5.7, 5], [3.7, 2.6, 2.2]], .4, t, .35, 5); K.tell('Hallettim.', r.x, r.z, 2, 3, t, COL7, 1.5); hudInt(K);
    return { amb: [.25, .18, .22], set: 'motor', punch: hit(t, 0) + hit(t, put) * .6 + k * .15, shake: .45, flash: hit(t, 0, 9) * .16 }; } },

  { t: [22, 25], cam: [[0, 5.8, .7, 2.9, 7.6, 31, -4], [3, 10.8, .7, 2.9, 7.4, 31, 3]], draw(K, t) {                                         // alarm çalmadığı için geç kaçarlar
    hall(K, { bad: 1 }); const run = [['grd', 0, 2.3, 5.2], ['asi', .35, 3.4, 5.6], ['jan', 1, 2.7, 4.9]]; for (const [n, d, z, v] of run) { const x = 3.6 + (t - d) * v * .72; if (t > d && x < 18.6) { K.actor(n, x, z, 'e', { rot: -.14, foot: 1, shake: .05, seed: z * 3 }); if (n === 'grd') K.tell('Kaçın!', x, z, .15, 1.1, t, CREW, 1.45); if (n === 'jan') K.tell('Alarm neden çalmadı?!', x, z, 1.3, 2.8, t, CREW, 1.45); } }
    dust7(K, 4, 16, 1.6, 2, 9); K.light(2, 1, 2.6, 8, HOT, .5 + t * .25); for (let i = 0; i < 6; i++) K.burst(3 + i * 2.6, 1.3, 1.3, t - i * .5, 16, [1, .85, .5], 2.2, 40 + i, .026); hudBoom(K); return { amb: [.27, .22, .26], set: 'kori7', punch: hit(t % .5, 0, 8) * .4, shake: .6 }; } },

  { t: [25, 30], cam: [[0, 5.6, .8, 2.9, 7, 31, -3], [2, 5.8, .8, 3, 5.6, 29, 0], [5, 6.25, .8, 3.2, 3.3, 26, 0]], draw(K, t) {        // oturur, donutunu yer
    const r = at([[0, 10.2, 3, 'w'], [.8, 6.5, 3.6, 's']], t), sit = t > .8, w = ss(2.8, 5, t), b = t > 4.4 ? 2 : t > 3.4 ? 1 : 0, glow = mix3(HOT, [1, .95, .85], w); lounge(K, { door: 1, doorCol: glow, noBox: 0 }); bed(K);
    K.light(11.4, 1, 2, 7 + w * 5, glow, .8 + w * 1.5); K.light(8.6, 1.2, 5, 6, glow, w * .9); K.actor('muh', sit ? 6.3 : r.x, sit ? 3.62 : r.z, sit ? 's' : 'w', { sc: .8, y: sit ? .1 : 0, shake: .015 });
    if (sit && b < 2) { const up = hit(t, 3.25, 5) + hit(t, 4.25, 5); K.bb('donut', 6.52 - up * .18, 3.68, { y: .46 + up * .2, s: .62 - b * .2, e: .3 }); } [3.4, 4.4].forEach((v, i) => K.burst(6.35, .85, 3.7, t - v, 9, [1, .6, .75], .9, 30 + i, .018, 1));
    dust7(K, 4, 11, 2, 2); K.drips([[.8, 6.3, 3.7]], .8, t, .5, 9); say(K, 'Kaçacak süre kalmadı.', .3, 1.75, t, 3.7); K.tell('İyi. Yorulmam.', 6.3, 3.6, 1.9, 3.2, t, COL7, 1.5); hudBoom(K);
    return { amb: mix3([.4, .33, .37], [.75, .7, .62], w * w), set: 'dinl', punch: hit(t % 1, 0, 6) * .4, shake: .35 + w * .5, flash: ss(4.4, 5, t) * .8 }; } },

  { t: [30, 33], freeze: [.75, 1.5], end: ['ÖLDÜ', 'Yarın bakacaktı'], cam: [[0, 13.4, .5, 4.2, 19, 46, -5], [.75, 13, .5, 4.2, 20.5, 47, -3], [3, 9.6, .5, 4.2, 18.5, 46, 3]], draw(K, t) {                    // dışarıdan: istasyonun yarısı gider
    const B = .3, d = t - B, gone = d > .42; drawSet(K, gone ? SETS.kalan : SETS.ist, {}); for (const [x, z, c] of [[3.5, 2.5, [1, .9, .75]], [9.5, 3, [.9, .95, 1]], [3.5, 7, [.9, .95, 1]], [9, 7, [1, .9, .8]]]) K.light(x, 1.4, z, 5, c, gone && !K.calm && hash(Math.floor(K.rt * 8), x) < .5 ? .15 : .7);
    if (!gone) { K.bb('sm0', 19.6, 3.2, { s: 1.7, tint: [1.2, .6, .45] }); K.light(19.6, 1.4, 3.6, 8, [1, .6, .35], 1.6); K.glow(19.6, 1, 3.3, 2 + t * 5, [1, .8, .6], .5); }
    if (d > 0) { const g = Math.min(1, d / .45), f = Math.min(6, Math.floor(d * 7)), a = 1 - ss(.7, 1.15, d); K.light(18, 2.5, 4, 26, [1, .7, .4], 1.9 * hit(d, 0, 1.6)); if (a > 0) { K.glow(18, 1.2, 4, 4 + g * 7, [1, .62, .3], .3 * a); [[18.5, 3.6, 7], [15.6, 5, 5], [21, 4.6, 5.4], [17, 2, 5]].forEach(([x, z, s], i) => { const n = 'boom' + clamp(f + (i % 2), 0, 6); if (SPR[n]) K.bb(n, x, z + .5 + i * .05, { y: -.8, s: s * (.4 + g * .8) * .34 * 3 * 32 / SPR[n].w, e: .85, a }, 1); }); }
      for (let i = 0; i < 46; i++) { const q = hash(i, 51) * TAU, v = 2.5 + hash(i, 52) * 9, X = 18 + Math.cos(q) * v * d, Z = 4 + Math.sin(q) * v * d * .7; K.bb(i % 5 ? 'chunk' : 'rod', X, Z, { y: .4 + hash(i, 53) * 2.5 * d, s: .5 + hash(i, 54) * .8, rot: d * (hash(i, 55) - .5) * 12, e: .3 * hit(d, 0, 2) }); } K.burst(18, .8, 4, d, 80, [1, .75, .4], 13, 77, .09); }
    return { amb: [.42, .42, .5], set: gone ? 'kalan' : 'ist', shake: hit(t, B, 2) * 1.6, punch: hit(t, B) * 1.4, flash: Math.max(hit(t, 0, 7) * .8, hit(t, B, 4) * .55) }; } },

  { t: [33, 36], cam: [[0, .2, .7, 0, 7.4, 14, -4], [3, -.1, .7, 0, 6.2, 12, 3]], draw(K, t) {                                              // uzayda enkaz ve hâlâ çalışan ekran
    const bl = t > 1 && Math.floor((t - 1) * 2) % 2 === 0 && t < 2.9 ? 1 : 0, y = .5 + Math.sin(K.rt * .8) * .05; [[-2.6, 1.7, -1.4, 1.2], [2.5, .2, -1, 1.4], [2.9, 1.9, -2, .9], [-1.9, -.3, .4, .8], [1.5, 2.1, -.6, .6], [-3.3, .5, -2.4, 1.6], [.8, -.5, .3, .5]].forEach(([x, Y, z, s], i) => floatBit(K, 'chunk', x + t * .05 * (i % 2 ? 1 : -1), Y, z, s, (i % 2 ? .5 : -.4), i));
    floatBit(K, 'toolbox', 2.1, 1.7, -.4, .9, .4, 2); floatBit(K, 'donut', 1.35, .35, .3, .6, -.7, 1); floatBit(K, 'scarf8', -1.9 + t * .06, .75, -.2, 1.05, .22, 6); floatBit(K, 'ariza', -1.5, 0, .5, .8, .12, 0);
    const q = Math.floor(K.rt * 5) % 3, dead = t > 2.75; K.bb(`ai_${dead ? 'bsod' : 'sad'}${q}`, 0, 0, { y, s: 1.5, rot: Math.sin(K.rt * .7) * .12 - .06, e: .95 }); K.light(0, 1, 1.4, 4, SCR, .9); K.glow(0, y + 1, -.05, 1.5, SCR, .14);
    K.bb(bl ? 'fireOn' : 'fireOff', 1, .05, { y: y - .15, s: .9, rot: .3 + Math.sin(K.rt * .6) * .1, e: .3 }); if (bl) { K.light(1, .8, .9, 5, [1, .1, .06], 1.1); K.glow(1, .75, .1, .9, [1, .15, .1], .4); }
    K.tell('Alarm yeniden açıldı.', 0, 0, .9, 2.65, t, YZ, .05); return { amb: [.5, .5, .58], set: 'bos', fade: ss(0, .2, t) }; } },

  { t: [36, 40], cam: [[0, 3.6, .8, 1.9, 4.9, 26, 0], [4, 3.3, .72, 2.1, 5.9, 28, 2]], draw(K, t) {                                          // yedinci atkı
    const q = hit(t, .1, 1.6); room(K, t, { pod: 'B', scarves: 1, lamp: .42 * (t < 1 && !K.calm && hash(Math.floor(K.rt * 10), 3) < .4 ? .3 : 1), desk: .55, podI: .5 }); K.light(3.2, 1.3, 2.7, 3.8, [1, .86, .78], .85);
    for (let i = 0; i < 7; i++) { const x = .98 + i * .56; K.bb('hang' + i, x + .25, 1.04, { y: .22, s: 1, rot: (i < 6 ? Math.sin(K.rt * 1.1 + i) * .012 : 0) + Math.sin(t * 7 + i) * (i < 6 ? .07 : .18) * Math.exp(-t * .9) });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x + .18, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i % 5), x - .3, .65, x + .7, 1.65, .012, {}, 1); }
    if (t < 2) dust7(K, 1, 7, 1.3, 1.6 * (1 - t / 2), 3); K.actor('joe', 5 - ss(1, 1.4, t) * .1, 1.75 + ss(.6, 1, t) * .25, t < .7 ? 'n' : 's', { sc: 0, shake: .035 }); return { amb: [.2, .18, .26], set: 'room', shake: q * .7, fade: ss(0, .25, t) * (1 - ss(2.1, 2.8, t)) }; } },
];
