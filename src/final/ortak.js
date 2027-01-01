'use strict';
/* Final: Son Kopya. Perdelerin ortak mekan ve oyuncuları. Ortak takım: src/joseph/stage.js
   Her perde kendi dosyasında PERDE listesine eklenir; saniyeler perdenin kendi başından sayılır, birlestir.js hepsini tek filme dizer. */
const BEAT = .5, PERDE = [], ORT = {};                                       // ORT: bir perdenin ötekine açtığı mekanlar
SETS.tunel = mkSet(['BBBBBBDBBBBB', '#ppprpppppp#', '#pprpppprpp#', 'LLLLLLLLLLLL']);
const SAY = { kopya: '#d5dbe4', det: '#ffe2b0', hain: '#ff8f86', rd: '#e2b8ff', muh: '#ffd28a', mad: '#ffd84a', biz: '#ff5a4e', kap: '#a9c8ff', tem: '#efe0ff', grd: '#ff9a8c' };
const RED = [1, .14, .1], WARM = [1, .74, .42], COLD = [.62, .82, 1], DELIK = 3.5;   // DELIK: tünel duvarındaki deliğin x'i

/* ---- oyuncular ---- */
function smoke(K, x, y, z) { for (let i = 0; i < 7; i++) { const u = (K.rt * .45 + i / 7) % 1; K.bit(x + Math.sin(K.rt * 1.3 + i * 2) * .05 * u, y + u * .75, z + .01, .012 + u * .035, [.62, .62, .66], .34 * (1 - u)); } }
function det(K, x, z, dir, o = {}) { K.actor(o.ad || 'det', x, z, dir, { sc: .3, foot: 1, ...o }); if (dir !== 'n') smoke(K, x + (dir === 'e' ? .33 : dir === 'w' ? -.33 : -.2), .86 * (o.sy || 1) + (o.y || 0), z); }
function silah(K, x, z, dir, o = {}) {                                        // eldeki revolver; at: ateş anından beri geçen süre
  const g = dir === 'w' ? -1 : 1, r = hit(o.at ?? -1, 0, 9), X = x + g * (.37 - r * .1), y = (o.y ?? .46) + r * .1; K.bb('revolver', X, z + .04, { y, s: .62, flip: g < 0 ? 1 : 0, rot: g * (r * .5 + (o.rot || 0)), e: .3 });
  if (inR(o.at ?? -1, 0, .09)) { K.bb('muzzle', X + g * .44, z + .05, { y: y + .02, s: 1.2, e: 1, flip: g < 0 ? 1 : 0 }, 2); K.light(X + g * .5, .8, z + .6, 5, [1, .85, .5], 2.2); if (o.to) K.spark((X + g * .5 + o.to) / 2, y + .2, z + .03, Math.abs(o.to - X - g * .5) / 2, [1, .95, .7], .9, 1, .014); }
}
function zom(K, n, x, z, dir, i) { const sway = Math.sin(K.rt * 2.6 + i * 2) * .1; K.actor(n, x + sway * .5, z, dir, { foot: 1, rot: sway + (dir === 'e' ? -.1 : dir === 'w' ? .1 : 0), e: .24, hold: n === 'zrah' ? [dir === 'w' ? 'kol_l' : 'kol_r'] : null }); }   // Rahip bir changeling: kolu bıçak
function yatan(K, n, x, z, o = {}) { K.shadow(x, z, .5, .7); K.actor(n, x, z, 's', { rot: 1.57, pivot: .3, noShadow: 1, ...o }); }   // yerde yatan
const devril = (f) => ({ rot: f * 1.57, pivot: f ? lerp(.6, .3, f) : undefined, noShadow: f > .5 });

/* ---- kapıdan girip çıkma: yandaki koridordan gelir, kapıdan geçer; kx: kapının ortası, yan: geldiği taraf, v: hız ---- */
const giris = (kx, t0, x, z, dir, v = 4.8, yan = -1) => { const a = t0 + .25, b = a + 2.1 / v, c = b + Math.hypot(x - kx, z - 1.85) / v; return [[t0, kx + yan * 1.05, -.24, 's'], [a, kx, -.24, 's'], [b, kx, 1.85, 's'], [c, x, z, dir], [9999, x, z, dir]]; };
const cikis = (kx, t0, x, z, dir, v = 4.8, yan = 1) => { const a = t0 + Math.hypot(x - kx, z - 1.85) / v, b = a + 2.1 / v; return [[t0, x, z, dir], [a, kx, 1.85, 'n'], [b, kx, -.24, 'n'], [b + .25, kx + yan * 1.05, -.24, 'n'], [9999, kx + yan * 1.05, -.24, 'n']]; };
const saklı = (p, kx) => p.z < -.2 && Math.abs(p.x - kx) > .9;                  // duvarın arkasında, görünmüyor

/* ---- Joseph'in odası ---- */
const ATKI = (i) => (i === 9 ? 4.68 : i === 10 ? 4.28 : 1.23 + i * .335);
function oda(K, t, o = {}) {                                                  // n: duvardaki atkı sayısı; yeni: en son asılanın sallanma süresi
  K.door = o.door || 0; room(K, t, { bed: o.bed, pod: o.pod ?? 'B', podI: o.podI ?? .5, pop: o.pop, scarves: o.n || o.bos, lamp: o.lamp ?? .5, lampK: o.lampK, desk: o.desk ?? .6, door: o.door || 0, doorCol: o.doorCol || DOORLIT });
  if (o.door && !o.doorCol) K.light(8.5, 1, 2, 4.5, DOORLIT, o.door);
  for (let i = 0; i < (o.n || 0); i++) K.bb(i === 9 ? 'hangB' : i === 10 ? 'hangJ' : 'hang' + i, ATKI(i), 1.04, { y: .22, rot: i === o.n - 1 && o.yeni != null ? Math.sin(o.yeni * 6) * .16 * Math.exp(-o.yeni * .9) : Math.sin(K.rt * 1.1 + i) * .012 });
  if (o.n) K.light(3, 1.3, 2.5, 4, [1, .86, .78], o.wall ?? .55);
}
/* duvarın arkasından görünen oda: kamera ön duvardan, göz hizasından bakar */
const GOZ = (x = 5.3, z = 2.7, d = 6.4, d2 = d - .5, T = 8) => [[0, x, .72, z, d * 1.12, 17, 0], [T, x, .74, z, d2 * 1.12, 16, 0]];
const nefes = (K, r = .47) => r + Math.sin(K.rt * 1.9) * .006;

/* ---- duvarın arkası: bakım tüneli ---- */
function cizikler(K, n, son) {                                                // tebeşir çizikleri; her beşincisi öbürlerini çizer
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), j = i % 5, x = 1.45 + g * .56, k = i === n - 1 && son != null ? ss(0, .16, son) : 1; if (!k) continue;
    j < 4 ? K.bb('cizik', x + j * .1, 1.03, { y: .62, s: .62, sy: k, e: .22 }) : K.bb('cizikE', x + .15, 1.035, { y: .56, s: .62 * k, rot: .95, e: .22 }); }
}
function tunel(K, t, o = {}) {                                                // delik: ışığın gücü, renk; kay: sahte duvarın açıklığı; n: çizik; cop: erişte kabı
  const c = o.renk || [1, .84, .6], v = (o.delik ?? 1) * (1 + (K.calm ? 0 : Math.sin(K.rt * 7) * .03));
  drawSet(K, SETS.tunel, { slide: { 6: o.kay || 0 }, doorCol: (o.kayRenk || [1, .86, .62]).map((q) => q * .62) }); if (o.kay) { K.light(6.5, .9, 1.9, 4.6, o.kayRenk || [1, .86, .62], o.kay * 1.6); K.glow(6.5, .7, 1.05, .9, o.kayRenk || [1, .86, .62], o.kay * .14); }
  if (o.delik !== 0) {
    K.bb('delik', DELIK, 1.03, { y: .68, s: 1.5, tint: v > .05 ? c.map((q) => q * 2) : [1, 1, 1], e: Math.min(1, v) }); K.glow(DELIK, .77, 1.05, .34, c, .55 * v); K.light(DELIK, .85, 1.75, 3.2, c, 1.25 * v);
    for (const w of [.16, .3]) K.q(2, 'white', [[DELIK - .02, .8, 1.06], [DELIK + .02, .8, 1.06], [DELIK + .25 + w * 1.6, .02, 2.9], [DELIK + .25 - w * 1.6, .02, 2.9]], { tint: c, a: .07 * v, e: .2 });
    for (let i = 0; i < 14; i++) { const u = hash(i, 70) + K.rt * .02 * (hash(i, 71) - .4), k = u - Math.floor(u); K.spark(DELIK + k * .3 + (hash(i, 72) - .5) * k * .6, .8 - k * .7, 1.1 + k * 1.7, .008, c, .7 * v * Math.sin(k * Math.PI)); }
  }
  cizikler(K, o.n || 0, o.son);
  K.shadow(8.7, 2.1, .7, .7); K.bb('dosek', 8.7, 2.1, { s: 1.5 }); K.prop('crate', 10.4, 1.6); K.prop('canister', 1.7, 2.3, { s: .95 }); K.bb('paper', 7.4, 2.5, {});
  for (let i = 0; i < Math.min(9, o.cop ?? Math.ceil((o.n || 0) * .8)); i++) K.prop('eriste', 7.5 + (i * .37) % 2.5 + hash(i, 9) * .1, i % 2 ? 2.55 : 1.42, { s: .62, rot: hash(i, 8) > .6 ? 1.5 : 0 });
  if (o.fener !== 0) { K.bb('fener', 5.1, 1.5, { s: .5, e: .3 }); K.light(5.1, .5, 2, 3, [1, .95, .8], o.fener ?? .5); }
}

/* ---- 2. perdeden beri ortak: gerçek Joseph, yeni kopyalar, revir ---- */
SETS.revir2 = mkSet(['#D####NNN####D#', ...Array(4).fill('#hhhhhhhhhhhhh#'), 'L'.repeat(15)]);
const joe = (K, x, z, dir, o = {}) => K.actor('joe', x, z, dir, { sc: 0, shake: .04, seed: 9, ...o });
const kop = (K, i, x, z, dir, o = {}) => K.actor(i % 4 === 1 ? 'joe' : 'kac', x, z, dir, { sc: .7 + hash(i, 6) * .3, shake: .045, seed: i + 20, ...o });   // yeni kopya: aynı yüz, kırmızı atkı
const yat = (K, i, x, z, s = 1, o = {}) => { K.shadow(x, z, .5, .7); K.actor(i % 3 === 1 ? 'uyu' : 'kac', x, z, 's', { sc: 1, rot: 1.57 * s, pivot: .3, noShadow: 1, ...o }); };
const dt = (K, x, z, dir, o = {}) => det(K, x, z, dir, { sc: .4, ...o });
/* makineden yeni çıkan kopya: k çıkışından beri geçen süre; hoplar, şaşırır, kapıdan kaçar */
const cikan = (K, i, k, z = 2.35) => { if (k < 0) return; const p = at([[0, 5.55, 2.1, 's'], [.4, 5.75, z, 's'], [1.1, 5.75, z, 'e'], [2.3, 8.35, z, 'e'], [2.9, 8.5, .6, 'n'], [99, 8.5, .6, 'n']], k); if (p.z > .75) kop(K, i, p.x, p.z, k < .8 ? 's' : p.dir, { y: Math.sin(clamp(k / .4) * Math.PI) * .25, noShadow: p.z < 1.1, shake: .07 }); };
function revir(K, o = {}) {                                                  // revir: solda koridor kapısı, sağda morg kapısı
  const lv = o.lv ?? .7; K.door = Math.max(o.morg || 0, o.giris || 0); drawSet(K, SETS.revir2, { doors: { 1: o.giris || 0, 13: o.morg || 0 }, doorSpr: 'doorMed', doorCol: [.02, .02, .05], lamps: [[3.4, lv, [.8, .92, 1]], [10.4, lv * .8, [.8, .92, 1]]] });
  K.prop('ilacD', 3, 1.38, { s: 1.12 }); K.light(3, .7, 1.9, 2.2, [.7, .9, 1], .35); K.prop('dosya', 4.4, 1.35, { s: 1.15 }); K.bb('goz', 5.4, 1.03, { y: .45 }); K.prop('ekran', 10.6, 1.45, { s: 1.1 }); K.light(10.6, .8, 2.1, 2.6, [.4, 1, .5], .6); K.bb('etiket', 12.4, 1.03, { y: .5, s: .9, e: .25 }); K.prop('plant5', 11.6, 1.5); K.prop('sedye', 9.4, 2.2, { s: 1.2 });
}
function masa(K, x0, x1, z0, z1, h = .5) {                                   // oyunun masası: uç, orta ve son parça yan yana
  K.flat('blob', x0 - .2, z0 - .1, x1 + .2, z1 + .25, .013, { a: .85 }, 1); const n = Math.round(x1 - x0), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const s = i ? (i === n - 1 ? 'masaD' : 'masaO') : 'masaS', a = x0 + i * w; K.flat(s, a, z0, a + w, z1, h, { crop: [0, 3, 32, 22], e: .05 }); K.face(s, a, a + w, 0, h, z1, { crop: [0, 22, 32, 32], e: .05 }, 1); }
}

/* ---- makinenin kabloları: oyunun kablo parçası bir yol boyunca kesintisiz uzar; yerden duvara, duvardan prize ----
   hat(renk, noktalar): [x, y, z]; aynı düzlemdeki köşeler oyundaki gibi pahlanır. g: kaç birim uzadı */
const KR = [[1.25, .2, .16], [1.1, .42, .14], [1.2, .12, .3]];
function hat(renk, N) {
  const P = [N[0]]; for (let i = 1; i < N.length - 1; i++) { const [a, b, c] = [N[i - 1], N[i], N[i + 1]], d1 = b.map((v, k) => v - a[k]), d2 = c.map((v, k) => v - b[k]), l1 = Math.hypot(...d1), l2 = Math.hypot(...d2), yer = !d1[1] && !d2[1], q = Math.min(.15, l1 * .45, l2 * .45);
    if (yer || (!d1[2] && !d2[2])) P.push(b.map((v, k) => v - d1[k] / l1 * q), b.map((v, k) => v + d2[k] / l2 * q)); else P.push(b); }
  P.push(N[N.length - 1]); const S = []; let L = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(...P[i].map((v, k) => v - P[i - 1][k])); if (l > .001) { S.push([P[i - 1], P[i], L, l]); L += l; } }
  S.forEach((s, i) => { const [a, b] = s, dikey = Math.abs(a[1] - b[1]) > .001, on = S[i - 1]; s.yan = dikey && ((on && Math.abs(on[0][0] - on[1][0]) > .01 && Math.abs(on[0][1] - on[1][1]) < .001 && Math.abs(a[0] - b[0]) < .001 && Math.abs(on[0][2] - on[1][2]) < .001 && on[0][1] < .05)); s.duvar = dikey || (a[1] === b[1] && a[1] > .05 && a[1] < 1.35); }); return { S, L, renk };
}
function kablo(K, H, g, o = {}) {
  if (g <= 0) return; const w = .05, C = KR[H.renk]; let uc = null;
  for (const s of H.S) { const [a, b, l0, l] = s; if (g <= l0) break; const son = Math.min(l, g - l0), u = b.map((v, k) => (v - a[k]) / l), n = s.yan ? [0, 0, w] : s.duvar ? [-u[1] * w, u[0] * w, 0] : [u[2] * w, 0, -u[0] * w], nr = s.yan ? [a[0] < 5 ? 1 : -1, 0, 0] : s.duvar ? [0, 0, 1] : [0, 1, 0], y = s.duvar || a[1] > .05 ? 0 : .017 + H.renk * .002;
    for (let p = 0; p < son - .001; p += .5) { const e1 = Math.min(son, p + .5), pt = (d, k) => [a[0] + u[0] * d + n[0] * k, a[1] + u[1] * d + n[1] * k + y, a[2] + u[2] * d + n[2] * k], q = (((l0 + p) - K.rt * 5 + H.renk * 1.3) % 5 + 5) % 5, e = .32 + .68 * Math.exp(-(5 - q) * 1.4);
      K.q(1, 'kb12', [pt(p, 1), pt(e1, 1), pt(e1, -1), pt(p, -1)], { crop: [0, 14, 32 * (e1 - p), 17], n: nr, tint: C.map((v) => v * (.75 + e * .6)), e }); }
    uc = [a[0] + u[0] * son, a[1] + u[1] * son + y, a[2] + u[2] * son]; }
  if (g < H.L) { K.spark(uc[0], uc[1] + .02, uc[2] + .02, .035, [1, .7, .5], .9); if (o.isik) K.light(uc[0], uc[1] + .3, uc[2] + .5, 1.8, RED, o.isik * (.7 + .3 * Math.sin(K.rt * 11))); K.spark(uc[0] + (hash(Math.floor(K.rt * 14), H.renk) - .5) * .3, uc[1] + .05 + hash(Math.floor(K.rt * 14), 2) * .2, uc[2] + .02, .012, [1, .6, .4], .9); }
  else if (o.fis) K.face('kb2', uc[0] - .09, uc[0] + .09, uc[1] - .09, uc[1] + .09, uc[2] + .004, { crop: [12, 12, 19, 19], tint: C, e: .7 }, 1);   // prize giren uç
}
/* oda: üçü kapıdan çıkar, kalanı duvarlara tırmanıp üstünden aşar */
const OH = [0, 1, 2].map((k) => hat(k, [[5.7 - k * .1, 0, 1.8], [5.7 - k * .1, 0, 3.05 + k * .1], [8.4 + k * .1, 0, 3.05 + k * .1], [8.4 + k * .1, 0, .07]])).concat([0, 1].map((k) => hat(k + 1, [[5.2 - k * .1, 0, 1.8], [5.2 - k * .1, 0, 4.1 - k * .12], [1.03, 0, 4.1 - k * .12], [1.03, 1.41, 4.1 - k * .12], [.1, 1.41, 4.1 - k * .12]])),
  [0, 1].map((k) => hat(2 - k, [[5.95 + k * .1, 0, 1.8], [5.95 + k * .1, 0, 2.4 - k * .1], [6.3 + k * .12, 0, 2.4 - k * .1], [6.3 + k * .12, 0, 1.03], [6.3 + k * .12, 1.41, 1.03], [6.3 + k * .12, 1.41, .1]])), [hat(0, [[5.1, 0, 1.8], [4.95, 0, 1.8], [4.95, 0, 1.03], [4.95, 1.41, 1.03], [4.95, 1.41, .1]])]);
/* koridor: üçü doğuya akar, biri duvardaki telsize, biri lambaya çıkıp ışığı yutar */
const KH = [0, 1, 2].map((k) => hat(k, [[11.5 - k * .1, 0, .07], [11.5 - k * .1, 0, 3 + k * .1], [23, 0, 3 + k * .1]])), KL = [[14.1, .72, 14.28], [14.88, 1.2, 15.14]].map(([x, y, s], i) => hat(i + 1, [[11.7 - i * .1, 0, .07], [11.7 - i * .1, 0, 2.15 + i * .25], [x, 0, 2.15 + i * .25], [x, 0, 1.03], [x, y, 1.03], [s, y, 1.03]]));
