'use strict';
/* Klon 11: Temizlikçi. Tempo 120, bir vuruş .5 sn. Ortak takım: src/joseph/stage.js.
   FILM: sahneler (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. RUNES: çizilip silinen rünler. */
const DUR = 50, BEAT = .5, PULSE = [12, 23], TITLE = [48.8, 'TEMİZLİKÇİ', "Joseph Warton'ın klonları"];
const CAPS = [[.3, 1.5, 'Klon 11, temizlikçi oldu.'], [46.3, 48.4, 'Korksaydı, sallamazdı.']];
const CARDS = [[12, 'KLON 11', 'TEMİZLİKÇİ']];

SETS.tunel = mkSet(['B##BNNNNNNNB##B', '#ppppprppppppp#', '#ppppppppppprp#', '#prppppppppppp#', '#ppppppppprppp#', '#pppprpppppppp#', 'LLLLLLLLLLLLLLL']);
const SAY = { tem: '#efe0ff', kul: '#ff6a5c', lid: '#ffd98f' }, RED = [1, .12, .08], CANDLE = [1, .68, .3];
const viol = (K, n) => K.hud.push(['İHLAL: ' + n, n ? '#ff5a4e' : '#7de08a']);
const lie = (K, n, x, z, s = 1, o = {}) => K.actor(n, x, z, 's', { rot: -1.57 * s, pivot: .3, noShadow: 1, ...o });
const wetSpot = (K, x, z, r, a) => { if (a > 0) K.flat('wet', x - r, z - r * .8, x + r, z + r * .8, .011, { a: a * .5, tint: [.75, .9, 1.1] }, 1); };
const mop = (K, x, z, dir, on = 1, o = {}) => K.actor('tem', x, z, dir, { hold: ['mop_r'], foot: 1, rot: on * Math.sin(K.rt * TAU * 2) * .07, ...o });   // paspas vuruşla aynı tempoda
/* rün: a..b arası görünür (soldan sağa çizilir, soldan sağa silinir) */
function rune(K, n, x, z, r, a, b, g = 1) {
  if (b - a < .01) return; const s = SPR[n], X = (u) => x - r + 2 * r * u; K.flat(n, X(a), z - r * .82, X(b), z + r * .82, .015, { crop: [s.w * a, 0, s.w * b, s.h], e: .5 * g }, 1); K.light(x, .35, z + .3, r * 3, RED, .45 * (b - a) * g);
}

/* ---- mekanlar ---- */
const CX = 16.6, CZ = 1.32, CW = .72, CH = 1.36, CD = .62;                    // içecek otomatı
function otomat(K, tilt = 0, sway = 0) {                                      // tilt: öne devrilme açısı (0 dik, 1.57 yerde)
  const c = Math.cos(tilt), s = Math.sin(tilt), P = (x, y, b) => [CX + x * CW + sway * y, .015 + y * c - b * s, CZ + y * s + b * c], F = (n, q, o) => K.q(0, n, q, o);
  K.shadow(CX, CZ + .1 + s * .7, .75, .8); const T = { tint: [1.05, 1.05, 1.1] };
  F('sac', [P(1, CH, -CD), P(-1, CH, -CD), P(-1, 0, -CD), P(1, 0, -CD)], { n: [0, s > .5 ? 1 : 0, s > .5 ? 0 : -1], tint: [1.5, 1.5, 1.6] });
  F('sac', [P(-1, CH, -CD), P(1, CH, -CD), P(1, CH, 0), P(-1, CH, 0)], { n: [0, c, s], ...T }); for (const k of [-1, 1]) F('sac', [P(k, CH, -CD), P(k, CH, 0), P(k, 0, 0), P(k, 0, -CD)], { n: [k, 0, 0], ...T });
  if (tilt < 1.5) F('cola', [P(-1, CH, .005), P(1, CH, .005), P(1, 0, .005), P(-1, 0, .005)], { n: [0, 0, 1] }); K.light(CX, .8, CZ + 1, 2.8, [.45, .5, 1], .6 * (1 - ss(.3, 1.2, tilt)));
}
function koridor(K, o = {}) {                                                  // ilk filmdeki koridor: Klon 3 burada öldü
  drawSet(K, SETS.corr, { door: 0, lamps: [[1.8, 1], [7.5, 1], [15.2, 1], [21, 1]].map(([x, v]) => [x, v * (o.lamp ?? .9)]) }); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5);
  otomat(K, o.tilt, o.sway); K.face('uyari', 17.55, 18.55, .48, 1.2, 1.03, { e: .25 }); K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('exting', 8.6, 1.03, { y: .35 }); K.bb('intercom', 14.5, 1.03, { y: .5 }); K.bb('posNT', 10.4, 1.03, { y: .42 });
  if (o.stain) { K.flat('blood3', 11.3 - .8 * o.stain, 3.1 - .65 * o.stain, 11.3 + .8 * o.stain, 3.1 + .65 * o.stain, .013, { a: o.fade ?? .8 }, 1); }
}
const CAND = [[3.6, 1.6, 2], [11.4, 1.6, 2], [5.2, 1.35, 1], [9.8, 1.35, 3], [2, 4.9, 1], [13, 4.9, 3]];
function tunel(K, o = {}) {                                                   // bakım tüneli, ayin yeri
  const lit = o.lit ?? 1, rd = o.red || 0; drawSet(K, SETS.tunel, { lamps: [] }); K.prop('crate', 1.7, 1.7); K.prop('canister', 13.2, 1.7, { s: 1.1 });
  if (!o.noAltar) K.prop('kalt', 7.5, 1.55, { s: 1.05 }); for (const x of [4.4, 10.6]) { K.prop('pylon', x, 1.65, { s: 1.05 }); K.light(x, .8, 2.3, 3.4, RED, .7 * lit); }
  CAND.forEach(([x, z, k], i) => { K.bb(`cnd${k}l${Math.floor(K.rt * 8 + i) % 3}`, x, z, { s: 1.5, e: .3 }); K.light(x, .8, z + .5, 4.6, CANDLE, lit * (.75 + (K.calm ? 0 : .15 * noise1(K.rt * 7, i)))); K.glow(x, .5, z + .02, .4, CANDLE, .2 * lit); });
  if (rd) { K.light(7.5, 1.6, 2.4, 11, RED, rd * .55); K.light(7.5, .8, 4.6, 6, RED, rd * .25); }
}
/* Nar'Sie: arka duvardaki camın dışında yükselir. k 0..1 */
function narsie(K, k, o = {}) {
  if (k <= .01) return; const s = .44, w = SPR.nar0.w / 32 * s * (.75 + .25 * k), h = SPR.nar0.h / 32 * s * YS, y = lerp(-h * .95, -1.72, k) + Math.sin(K.rt * 1.6) * .05, x = 7.5 + (o.dx || 0), z = .02;
  K.glow(7.5, 1.9, -.6, 5.5 * k, [1, .1, .06], .5 * k); K.glow(7.5, 1.9, -.55, 3.2 * k, [1, .35, .2], .35 * k); K.q(0, 'nar' + Math.floor(K.rt * 5) % 2, [[x - w / 2, y + h, z], [x + w / 2, y + h, z], [x + w / 2, y, z], [x - w / 2, y, z]], { n: [0, 0, 1], tint: [2.6, 2.1, 2.1], e: .8 });
  for (let i = 0; i < 22; i++) { const u = (K.rt * (.25 + hash(i, 2) * .3) + hash(i, 1)) % 1; K.spark(7.5 + (hash(i, 3) - .5) * 7, .2 + u * 3.4, 1.1 + hash(i, 4), .03, [1, .35, .2], (1 - u) * k, .8); }
}

/* ---- 12-18: tarikat çizer, klon siler (film saniyesiyle) ---- */
const RUNES = [['rune1', 3.6, 2.8, 12, 13.1, 13.5, 14], ['rune2', 7.2, 4.1, 12.5, 13.8, 14.25, 14.75], ['rune3', 10.9, 2.8, 13.1, 14.6, 15, 15.5], ['rune4', 4.4, 4.4, 14.1, 15.4, 15.9, 16.35], ['rune5', 7.8, 2.6, 14.8, 16.2, 16.7, 17.1], ['rune6', 11.2, 4.3, 15.5, 16.9, 17.35, 17.75]];
const TEM = [[12, 1.9, 3.4, 'e'], [13.1, 1.9, 3.4, 'e'], [13.45, 3.2, 3.2, 'e'], [14, 3.8, 3.2, 'e'], [14.2, 6.6, 4.4, 'e'], [14.75, 7.4, 4.4, 'e'], [14.95, 10.4, 3.2, 'e'], [15.5, 11, 3.2, 'w'], [15.85, 5, 4.75, 'w'], [16.35, 4.2, 4.75, 'e'], [16.65, 7.3, 3, 'e'], [17.1, 7.9, 3, 'e'], [17.3, 10.7, 4.7, 'e'], [18, 11.3, 4.7, 'w']];
const KULA = [[12, 4.4, 2.6, 'w'], [13.5, 4.4, 2.6, 'w'], [14, 5.2, 4.2, 'w'], [15.8, 5.2, 4.2, 'w'], [16.6, 3.2, 2.6, 'e'], [18, 3.2, 2.6, 'e']], KULB = [[12, 8.1, 3.9, 'w'], [14.2, 8.1, 3.9, 'w'], [14.7, 8.7, 2.4, 'w'], [16.6, 8.7, 2.4, 'w'], [17.3, 6.2, 3.2, 'w'], [18, 6.2, 3.2, 'e']], LID = [[12, 11.8, 2.6, 'w'], [15, 11.8, 2.6, 'w'], [15.5, 12.1, 4.1, 'w'], [18, 12.1, 4.1, 'w']];
function kovala(K, T) {
  tunel(K); let n = 1; for (const [s, x, z, a, b, c, d] of RUNES) { const er = ss(c, d, T); rune(K, s, x, z, .85, er, ss(a, b, T)); wetSpot(K, x, z, .85, er); if (T >= c) n++; }
  const w = (P, i) => { const p = at(P, T), busy = RUNES.some(([, x, z, a, b]) => T >= a && T <= b && Math.hypot(x - p.x, z - p.z) < 1.4); K.actor(i === 2 ? 'lid' : 'kul', p.x, p.z, p.dir, { hold: i === 2 ? null : ['dag_r'], sy: busy ? .84 : 1, foot: 1, rot: busy ? Math.sin(T * 14 + i) * .05 + (p.dir === 'w' ? .1 : -.1) : 0, shake: busy ? 0 : .02 }); return p; };
  const a = w(KULA, 0), b = w(KULB, 1), l = w(LID, 2), t = at(TEM, T), on = RUNES.some((r) => T >= r[5] - .05 && T <= r[6] + .05); mop(K, t.x, t.z, t.dir, on ? 1.6 : 0, { sc: .2 + (T - 12) * .02 });
  if (on) K.burst(t.x + .2, .1, t.z + .12, T % .25, 7, [.7, .88, 1], 1.4, Math.floor(T * 4), .022); K.light(t.x, 1.2, t.z + 1, 3, [1, .94, .88], .55); viol(K, n); return { a, b, l, t };
}

/* ---- sahneler ---- */
const AMB = [.28, .2, .27], HALL = [.36, .34, .4];
const FILM = [
  { t: [0, 4], cam: [[0, 11.6, .7, 3.4, 6.6, 33, 4], [1.6, 11.4, .7, 3.2, 5, 30, 0], [4, 11.8, .75, 3.1, 4.4, 29, -2]], draw(K, t) {   // eski leke
    koridor(K, { stain: 1, fade: lerp(.85, .7, ss(0, 3, t)) }); wetSpot(K, 11.3, 3.1, .9, .8); K.prop('kova', 9.6, 2.7, { s: 1.05 }); const pl = ss(3, 3.3, t), x = 11.9 + Math.sin(t * TAU) * .12 * (1 - pl); mop(K, x, 3.35, t < 1.55 ? 'w' : 's', 1 - pl, { sc: .02 }); K.light(11.8, 1.3, 4.4, 3.8, [1, .95, .9], .5);
    if (t > 1 && t < 3) K.burst(11.6, .08, 3.4, t % .5, 6, [.7, .85, 1], 1.1, Math.floor(t * 2), .02); if (pl > 0) { K.shadow(12.7, 3.55, .3, pl); K.bb('tabela', 12.7, 3.6, { y: (1 - pl) * .35, s: 1.25, e: .25 }); }
    K.tell("Klon 3'ün lekesi.", x, 3.3, 1.6, 2.5, t, SAY.tem, 1.5); K.tell('Hâlâ çıkmıyor.', x, 3.3, 2.55, 3.8, t, SAY.tem, 1.5); return { amb: HALL, set: 'corr' }; } },

  { t: [4, 8], cam: [[0, 15.6, .75, 2.6, 5.4, 30, 4], [1.2, 16.3, .8, 1.9, 4.1, 27, 0], [2.6, 16.4, .8, 1.9, 3.7, 27, 0], [3.2, 17.6, .6, 2.7, 5, 31, 0], [4, 19, .6, 2.9, 5.2, 32, -4]], draw(K, t) {   // uyarı
    koridor(K, { stain: 1, fade: .7 }); const p = at([[0, 13.4, 3, 'e'], [1, 16.3, 2.7, 'n'], [2.6, 16.3, 2.7, 'n'], [2.75, 16.35, 2.7, 's'], [3.15, 16.35, 2.7, 's'], [4, 19.6, 3, 'e']], t); const nod = Math.sin(clamp((t - 1.5) / .6) * TAU * 2) * .03;
    for (let i = 0; i < 6; i++) { const x = 17.4 + i * .62, s = SPR['drip' + (1 + i % 5)]; K.flat('drip' + (1 + i % 5), x - .6, 2.75 + (i % 2) * .25, x + .6, 3.75 + (i % 2) * .25, .012, { crop: [0, 0, s.w, s.h] }, 1); } K.pool(20.6, 3.2, .7, 1);
    mop(K, p.x, p.z, p.dir, 0, { sc: .05, y: nod > 0 ? nod : 0 }); K.light(p.x, 1.2, p.z + 1.1, 3.4, [1, .95, .9], .5); K.tell('Kural kuraldır.', 15.25, p.z, 1.45, 2.65, t, SAY.tem, 1.45); K.tell('!', p.x, p.z, 2.75, 3.2, t, '#ffffff', 1.4); K.tell('Taze leke.', p.x + .3, p.z, 3.2, 3.95, t, SAY.tem, 1.05); return { amb: HALL, set: 'corr' }; } },

  { t: [8, 12], cam: [[0, 7.5, .9, 2.4, 4.6, 27, 0], [1.8, 7.5, .85, 2.9, 6.6, 31, 0], [2.1, 7.5, .5, 3.6, 5, 33, 0], [4, 7.4, .6, 3.5, 4.2, 31, 0]], draw(K, t) {   // ayin
    const er = ss(1.7, 3.3, t) * .55; tunel(K, { red: .25 + .1 * Math.sin(t * 6) }); wetSpot(K, 6.6, 3.4, 1, er * 1.6); rune(K, 'runeB', 7.5, 3.4, 1.7, er, 1, 1.4 - er); const look = t > 2.5, sw = Math.sin(t * Math.PI * 2) * .05 * (look ? 0 : 1);
    K.actor('lid', 7.5, 2.2, 's', { y: look ? 0 : .04 + .03 * Math.sin(t * 6), rot: sw }); K.actor('kul', 5, 3, look ? 'e' : 's', { rot: sw, hold: ['dag_r'] }); K.actor('kul', 10, 3, look ? 'w' : 's', { rot: -sw, hold: ['dag_r'] });
    if (t > 1.5) { const p = at([[1.5, 5.6, 5.4, 'n'], [1.8, 6.2, 3.9, 'e'], [3.4, 7.3, 3.9, 'e'], [9, 7.3, 3.9, 's']], t); mop(K, p.x, p.z, p.dir, t < 3.3 ? 1.3 : 0, { sc: .14 }); if (t < 3.3) K.burst(p.x + .25, .1, p.z + .1, t % .25, 7, [.75, .85, 1], 1.4, Math.floor(t * 4), .022); K.light(p.x, 1.2, p.z + 1, 3, [1, .94, .88], .7); }
    K.tell("Nar'Sie uyanıyor!", 7.5, 2.2, .4, 1.7, t, SAY.lid, 1.5); K.tell('...', 7.5, 2.2, 2.6, 3.4, t, SAY.lid, 1.5); K.tell('İyi akşamlar.', 7.3, 3.9, 3.1, 3.95, t, SAY.tem, 1.4); return { amb: AMB, set: 'tunel' }; } },

  { t: [12, 14], cam: [[0, 4.6, .8, 3.2, 5.8, 32, 3], [1, 5, .8, 3.3, 6.6, 33, 0], [2, 4.6, .7, 3.4, 5, 31, -2]], draw(K, t) { const { t: p } = kovala(K, K.rt); K.tell('Zemine yazı yazılmaz.', p.x + .5, p.z, .95, 1.98, t, SAY.tem, 1.45); return { amb: AMB, set: 'tunel', punch: hit(t, 0) * 1.2, flash: hit(t, 0, 9) * .2 }; } },
  { t: [14, 16], cam: [[0, 6, .75, 3.8, 5.8, 32, 3], [.7, 7.2, .75, 3.6, 5.6, 31, 0], [1.4, 10, .75, 3.3, 5.8, 32, 0], [2, 7.8, .75, 3.7, 7, 33, -2]], draw(K, t) { const { t: p, b } = kovala(K, K.rt); K.tell('Madde 4.', p.x, p.z, .25, .95, t, SAY.tem, 1.45); K.tell('Ama o benim...', 10.7, 2.6, 1.02, 1.7, t, SAY.lid, 1.5); return { amb: AMB, set: 'tunel' }; } },
  { t: [16, 18], cam: [[0, 5.4, .75, 3.8, 6, 32, 3], [.8, 8, .75, 3, 5.8, 31, 0], [2, 10.6, .75, 3.9, 5.4, 32, -3]], draw(K, t) { const { b, t: p } = kovala(K, K.rt); K.tell('Yine mi?!', b.x, b.z, .75, 1.3, t, SAY.kul, 1.5); K.tell('Madde 4!', p.x, p.z, 1.35, 1.95, t, SAY.tem, 1.45); return { amb: AMB, set: 'tunel' }; } },

  { t: [18, 23], cam: [[0, 6.6, .8, 3.3, 7.4, 32, 4], [1.2, 6.9, .7, 3.4, 6.2, 30, 0], [3, 7.2, .65, 3.5, 5.4, 30, 0], [5, 7.6, .7, 3.5, 4.4, 29, -2]], draw(K, t) {   // ıslak zemin
    tunel(K); for (const [, x, z] of RUNES) wetSpot(K, x, z, .85, 1); wetSpot(K, 6.7, 3.6, 1.1, 1.3); mop(K, 8.9, 3.75, t < 3.1 ? 'e' : 'w', t < 2.9 ? 1 : 0, { sc: .34 }); K.light(8.8, 1.2, 4.8, 3.2, [1, .94, .88], .6); K.actor('lid', 12.1, 2.7, 'w', {});
    K.shadow(7.75, 4.15, .3, .8); K.bb('tabela', 7.75, 4.2, { s: 1.25, e: .25 }); let n = 7;
    [[.3, 1.35, 1.9, 6.9, 3.5, 0], [1.1, 2.3, 1.6, 6.6, 3.42, .24]].forEach(([a, b, x0, x1, z, hh], i) => {                           // koşan kayar: ayak öne, baş geriye
      const f = clamp((t - b) / .55), run = clamp((t - a) / (b - a)), x = lerp(x0, x1 - .5, run); if (t >= b) n++; if (t < b) K.actor('kul', x, z, 'e', { hold: ['dag_r'], rot: -.12 * ss(0, .1, run), foot: 1, y: run > 0 ? Math.abs(Math.sin(t * 14)) * .03 : 0 });
      else { const g = f * f * (3 - 2 * f), y = Math.sin(f * Math.PI) * (.55 - hh * .4) + hh * g; K.actor('kul', lerp(x1 - .5, x1 - .1, f), z + i * .02, f < 1 ? 'e' : 's', { rot: 1.57 * g, pivot: lerp(.6, .3, g), y, noShadow: 1, shake: f >= 1 && t - b < 1 ? .03 : 0 }); K.shadow(x1 - .3, z, .5, .7); } K.burst(x1 - .2, .06, z + .1, t - b, 22, [.7, .88, 1], 2.4, 5 + i, .024); if (t > b && t < b + 2) for (let j = 0; j < 4; j++) { const an = K.rt * 5 + j * TAU / 4; if (f >= 1) K.spark(x1 - .75 + Math.cos(an) * .22, .62 + hh + Math.sin(an) * .05, z + .05 + Math.sin(an) * .1, .03, [1, .9, .3], 1, .8); } });
    K.tell('Durdurun şunu!', 10.4, 2.7, .05, 1, t, SAY.lid, 1.5); K.tell('Tabela vardı.', 8.9, 3.75, 3.2, 4.8, t, SAY.tem, 1.45); viol(K, n); return { amb: AMB, set: 'tunel', shake: (hit(t, 1.8, 6) + hit(t, 2.8, 6)) * .5, punch: (hit(t, 1.8) + hit(t, 2.8)) * .6 }; } },

  { t: [23, 28], cam: [[0, 7.5, .9, 2.9, 5.6, 28, 0], [1.2, 7.5, 1.15, 2.4, 6, 9, 0], [2.4, 7.6, 1.15, 2.4, 5.6, 8, 0], [3.4, 7.7, 1.1, 2.4, 5.2, 7, 0], [5, 7.95, 1, 2.4, 3.9, 6, 0]], draw(K, t) {   // Nar'Sie ve form
    const up = ss(.7, 1.9, t); tunel(K, { red: up, noAltar: 1 }); narsie(K, up); rune(K, 'runeB', 7.5, 3.4, 1.7, 0, ss(-.2, .7, t), 1.6); K.actor('lid', 5.8, 2.9, t < 2.6 ? 'n' : 'e', { y: up * .05 }); const p = at([[0, 11.4, 3.7, 'w'], [1.7, 11.4, 3.7, 'w'], [2.4, 8.7, 2.9, 'n'], [9, 8.7, 2.9, 'n']], t);
    K.actor('tem', p.x, p.z, p.dir, { sc: .4, hold: t < 2.3 ? ['mop_r'] : null }); if (t > 2.4) K.bb('form', p.x - .34, p.z - .04, { y: .42 + ss(2.4, 2.7, t) * .2, s: .75, e: .4 }); K.light(p.x, 1.1, p.z + 1.2, 2.8, [.8, .95, 1], .8);
    K.tell('GEL!', 5.8, 2.9, .55, 1.5, t, SAY.lid, 1.4); K.tell('Ziyaretçi formu?', p.x + .1, p.z, 2.55, 3.7, t, SAY.tem, 1.36); K.tell('...', 7.5, .2, 3.8, 4.9, t, '#ffffff', 1.15); viol(K, 9 + (t > 1.9 ? 1 : 0)); return { amb: mix3(AMB, [.34, .1, .12], up), set: 'tunel', shake: (up * (1 - ss(2.3, 2.6, t)) + hit(t, 1.4, 2)) * .5, flash: hit(t, .7, 6) * .25, red: 0 }; } },

  { t: [28, 31], cam: [[0, 7.5, 1.1, 2.5, 5.6, 10, 0], [.6, 7.5, 1.1, 2.6, 5.8, 12, 0], [1, 7.4, .8, 3, 6, 27, 0], [1.4, 6.6, .75, 3.1, 4.8, 29, 0], [3, 6.4, .7, 3.1, 4, 28, 2]], draw(K, t) {   // son çizgi silinir
    const er = ss(.1, .7, t), dn = 1 - ss(.6, 1, t); tunel(K, { red: dn, noAltar: 1 }); narsie(K, dn, { dx: (K.calm ? 0 : (hash(Math.floor(K.rt * 24), 2) - .5) * .25) * (1 - dn) }); rune(K, 'runeB', 7.5, 3.4, 1.7, er, 1, 1.5); wetSpot(K, 7.5, 3.4, 1.6, er);
    const p = at([[0, 6.6, 3.6, 'e'], [.1, 6.6, 3.6, 'e'], [.75, 8.4, 3.6, 'e'], [1.1, 7.2, 3.3, 'w'], [9, 7.2, 3.3, 'w']], t), gv = ss(2.05, 2.35, t), kn = ss(.95, 1.25, t); K.actor('tem', p.x, p.z, p.dir, { sc: .44, foot: 1, rot: t < .8 ? Math.sin(t * TAU * 3) * .1 : 0, hold: gv <= 0 ? ['mop_r'] : null });
    K.actor('lid', 5.6, 3.2, 'e', { sy: 1 - kn * .24 * (1 - ss(2.4, 2.8, t) * .6), rot: -kn * .08, foot: 1, hold: gv >= 1 ? ['mop_l'] : null }); if (gv > 0 && gv < 1) K.bb('paspas', lerp(6.9, 5.9, gv), 3.34, { y: .12, s: .68 }); K.light(6.4, 1.2, 4.4, 3.8, [1, .92, .85], .7 * (1 - dn));
    K.burst(7.5, 1.4, 1.2, t - .95, 40, [1, .3, .2], 3.4, 17, .035); K.tell('Bin yıl bekledik...', 5.6, 3.2, 1.1, 2, t, SAY.lid, 1.35); K.tell('Köşeleri unutma.', p.x, p.z, 2.05, 2.95, t, SAY.tem, 1.5); return { amb: mix3([.32, .27, .32], [.34, .1, .12], dn), set: 'tunel', shake: hit(t, .7, 3) * .8 * (t > .7 ? 1 : 0), flash: hit(t, .98, 7) * .35 }; } },

  { t: [31, 34], cam: [[0, 15.8, .8, 2.7, 6.4, 31, 4], [1.2, 16.1, .8, 2.3, 4.8, 29, 0], [3, 16.1, .85, 2.2, 4.1, 28, 0]], draw(K, t) {   // kutu takılır
    koridor(K, { lamp: 1.1 }); for (let i = 0; i < 12; i++) { const u = (K.rt * .6 + hash(i, 3)) % 1, x = 13 + hash(i, 1) * 8, z = 2.2 + hash(i, 2) * 2.4, r = .1 * Math.sin(u * Math.PI); K.spark(x, .04, z, r * .18, [1, 1, 1], .8, 1, r); K.spark(x, .04, z, r, [1, 1, 1], .8, 1, r * .18); }
    const p = at([[0, 14.2, 3, 'e'], [.7, 15.55, 2.3, 'n'], [1.25, 15.55, 2.3, 'n'], [1.27, 15.55, 2.3, 'e'], [1.75, 15.55, 2.3, 'e'], [1.77, 15.55, 2.3, 'w'], [2.2, 15.55, 2.3, 'w'], [2.22, 15.55, 2.3, 'e'], [9, 15.55, 2.3, 'e']], t); K.actor('tem', p.x, p.z, p.dir, { sc: .5 }); K.light(p.x, 1.2, p.z + 1.2, 3.2, [1, .96, .9], .5);
    K.bb('kutu', 16.5, CZ + .03, { y: .1 + .06 * (1 - ss(1.15, 1.25, t)), s: .5, rot: .6, e: .4 }); K.tell('Tık.', 16.5, 1.5, 1.2, 1.75, t, '#ffffff', .55); K.tell('Takıldı.', 15.1, p.z, 1.8, 2.9, t, SAY.tem, 1.5); viol(K, 0); return { amb: [.42, .41, .46], set: 'corr' }; } },

  { t: [34, 38], freeze: [2.36, 1.5], end: ['ÖLDÜ', 'Kuralı bir kez çiğnedi'], cam: [[0, 16, .85, 2.2, 4.3, 28, 0], [1.4, 16.2, .8, 2.3, 4.6, 29, 0], [2, 16.7, .7, 2.4, 5.2, 31, 0], [2.4, 16.7, .6, 2.5, 4.6, 31, 3]], draw(K, t) {   // bir kereden bir şey olmaz
    const sh = (a) => (t > a ? Math.sin((t - a) * 26) * Math.exp(-(t - a) * 5) * .1 : 0), F = 2.36, u = clamp((t - 1.95) / (F - 1.95)), tilt = .06 * ss(1.6, 1.95, t) + 1.51 * u * u * u; koridor(K, { lamp: 1.1, tilt, sway: sh(1.25) + sh(1.5) }); const cx = lerp(15.55, 16.45, ss(.35, .8, t)), cz = lerp(2.3, 2.45, ss(.35, .8, t)), pr = hit(t, 1.25, 6) + hit(t, 1.5, 6);
    if (t < F + .03) { if (u > 0) K.shadow(16.5, 2.5, .5 + u * .4, u); K.bb('kutu', 16.5 + (sh(1.25) + sh(1.5)) * .2, CZ + .03, { y: .1, s: .5, rot: .6, e: .4 }); K.actor('tem', cx, cz, t > 1.72 ? 's' : t < .8 ? 'e' : 'n', { sc: .5 + .3 * u, foot: 1, sy: 1 - ss(.75, 1, u) * .5, shake: pr * .05 }); } else { K.pool(16.6, 2.95, 1.05, 3); K.shadow(17.45, 3.3, .3, .6); K.bb('scarf8', 17.45, 3.32, { s: .85 }); }
    K.burst(16.6, .1, 2.6, t - F, 60, [.7, .68, .66], 4, 9, .05, 1); K.burst(16.6, .15, 2.7, t - F, 30, [.8, .04, .06], 3.4, 11, .04, 1); for (let i = 0; i < 14; i++) if (t > F) { const d = t - F, an = i / 14 * TAU; K.bit(16.6 + Math.cos(an) * (.8 + d * 3), .08 + d * .5, 2.4 + Math.sin(an) * (.6 + d * 1.8), .1 + d * .3, [.55, .53, .52], .5 * (1 - ss(.1, 1, d))); }
    K.light(16.5, 1.2, 3.6, 3.2, [1, .96, .9], .5); K.tell('Bir kereden bir şey olmaz.', 14.95, 2.45, .1, 1.35, t, SAY.tem, 1.5); K.tell('!', 16.45, 2.45, 1.74, 2.25, t, '#ffffff', 1.5); viol(K, t > 1.25 ? 1 : 0); return { amb: [.42, .41, .46], set: 'corr', shake: pr * .12 + hit(t, F, 5) * 1.5, punch: hit(t, F) * 1.8, flash: hit(t, F, 9) * .25 }; } },

  { t: [38, 42], cam: [[0, 16.8, .4, 2.7, 4.4, 33, 0], [1, 17, .45, 2.8, 5.2, 33, 0], [4, 16.6, .55, 2.8, 5.4, 32, 0]], draw(K, t) {      // yeni temizlikçi
    koridor(K, { lamp: 1.1, tilt: 1.57 }); K.pool(16.6, 2.95, 1.1, 3); K.shadow(17.45, 3.3, .3, .6); K.bb('scarf8', 17.45, 3.32, { s: .85 }); const r = 1 - (1 - clamp(t / 1.5)) ** 2; K.shadow(17.5 + r * 1.2, 3.1, .16, .6); K.bb('kutu', 17.4 + r * 1.2, 3.12, { y: .02, s: .6, rot: -1.57 - r * 9.42, e: .3 });
    const p = at([[1, 12.8, 3.4, 'e'], [1.9, 15.2, 3.5, 'e'], [9, 15.2, 3.5, 'e']], t), pl = ss(2.2, 2.5, t); if (t > 1) K.actor('lid', p.x, p.z, t > 3 ? 's' : p.dir, { hold: ['mop_r'], foot: 1, rot: t > 3 ? Math.sin(K.rt * TAU * 2) * .05 : 0 }); if (pl > 0) { K.shadow(16, 3.75, .3, pl); K.bb('tabela', 16, 3.8, { y: (1 - pl) * .35, s: 1.25, e: .25 }); }
    K.light(15.6, 1.2, 4.6, 3.4, [1, .95, .9], .5); K.tell('Tabela vardı.', p.x, p.z, 2.6, 3.9, t, SAY.lid, 1.5); viol(K, 1); return { amb: [.4, .38, .43], set: 'corr', fade: ss(0, .1, t) }; } },

  { t: [42, 45], cam: [[0, 7.2, .8, 2.3, 4.6, 29, 3], [3, 7.1, .75, 2.4, 4.2, 29, 0]], draw(K, t) {   // Joseph'in kutusu da takılır
    koridor(K, { tilt: 1.57 }); const bk = ss(.95, 1.5, t), jx = 6.75 - bk * .75, dr = clamp((t - 2) / .18), ro = 1 - (1 - clamp((t - 2.18) / .6)) ** 2, cx = lerp(7.55, jx + .55, ro), cz = lerp(1.42, 2.6, ro);
    K.actor('joe', jx, 2.5, t < .4 ? 'n' : 'e', { sc: 0, shake: .05 + bk * .03, rot: hit(t, .95, 4) * .1, foot: 1 }); K.shadow(cx, cz, .14, ro * .6); K.bb('kutu', cx, cz, { y: .32 * (1 - dr * dr) + .02, s: .5, rot: .6 - ro * 7.9, e: .4 }); K.light(jx, 1.2, 3.7, 3, [1, .95, .9], .5);
    K.tell('Tık.', 7.6, 1.5, .4, .95, t, '#ffffff', .75); K.tell('S-sallamam.', jx - .1, 2.5, 1.05, 2, t, COL.joe, 1.45); K.tell('!', jx, 2.5, 2.05, 2.7, t, '#ffffff', 1.4); return { amb: [.33, .31, .37], set: 'corr', fade: ss(0, .15, t) }; } },

  { t: [45, 50], cam: [[0, 3.4, .85, 2.2, 5.2, 28, 2], [2, 4, .85, 2.3, 5, 28, 0], [5, 4.6, .8, 2.5, 4.6, 28, -2]], draw(K, t) {   // on birinci atkı
    room(K, t, { pod: 'B', podI: .35, scarves: 1, lamp: .5, desk: .5 }); for (let i = 0; i < 9; i++) K.bb('hang' + i, 1.23 + i * .335, 1.04, { y: .22, rot: Math.sin(K.rt * 1.1 + i) * .012 }); K.bb('nail', 4.28, 1.04, { y: .22, e: .35 }); K.bb('hangB', 4.68, 1.04, { y: .22, rot: Math.sin(t * 6) * .14 * Math.exp(-t * .9) });
    K.light(3, 1.3, 2.5, 4, [1, .86, .78], .7); K.face('uyari', 6.45, 7.2, .72, 1.27, 1.03, { e: .25 }); const jd = t < 2.6 ? 'n' : 's'; K.actor('joe', 4.1, 2.9, jd, { sc: 0, shake: .05, foot: 1 }); if (jd === 's') K.bb('kutu', 3.86, 2.94, { y: .3, s: .4, e: .3 });
    return { amb: [.3, .27, .34], set: 'room', fade: ss(0, .25, t) * (1 - ss(4.3, 4.7, t)) }; } },
];
