'use strict';
/* 3. Perde: Boş Çivi (korku, 4 dakika). Joseph kaçan klonlarını morgda tanır; ışıklar söner, Rahip gelir, makinenin kabloları çekmecelere ulaşır.
   asg/bar/mah/dr: kaçan dört klon; 'U' ekli hâlleri gözleri kapalı. Atkıları duvarda asılı olduğundan çekmecede atkısızlar. */
{
  SETS.morg3 = mkSet(['#############D#', ...Array(4).fill('#kkkkkkkkkkkkk#'), 'L'.repeat(15)]);
  SETS.bar3 = mkSet(['##########', ...Array(4).fill('#wwwwwwww#'), 'L'.repeat(10)]);
  const MAMB = [.17, .2, .27], KAR = [.095, .108, .155], ANI = [.36, .3, .26], S3 = { asi: '#ffd9a0', bar: '#d9c2ff', mah: '#ffb27a', dok: '#dfe6f2', rah: '#e8d9a8' }, MX = [2.2, 4, 5.8, 7.6], KIM = ['asgU', 'barU', 'mahU', 'drU'], DIRI = ['asg', 'bar', 'mah', 'dr'], ZL = 1.22, YR = [5.75, 6.6, 9.3, 10.2];
  const kirp = (K, h, s) => (hash(Math.floor(K.rt * h), s) > .35 ? 1 : .25);      // titreyen lamba
  const sars = (t, L, k = 9) => L.reduce((a, v) => a + hit(t, v, k), 0);

  /* ---- morg ---- */
  const cx = (i) => 9.35 + i * .42;                                              // çivilerin yeri
  function cekmece(K, i, u, o) {                                                // u: açıklık; ışık oyundaki gibi: dolu kırmızı, boş mavi; o.yes: makine uyandırıyor
    const x = MX[i], dolu = !o.bos, n = u > .02 ? 'morgA' : dolu ? 'morgO' : 'morgB', z1 = 1.5 + u * ZL, y = .3, v = sars(K.rt - (o.t0 || 0), (o.vur && o.vur[i]) || [], 10), dx = v * .05 * Math.sin(K.rt * 60);
    K.prop(n, x + dx, 1.5, { s: 1.15, e: .2, sy: 1 + v * .03 }); K.light(x, .8, 2, 1.7, o.yes ? [.3, 1, .4] : dolu && u < .02 ? RED : [.4, .7, 1], (o.yes || .5) * (.7 + v)); if (u <= .02) return;
    K.flat('blob', x - .5, z1 - ZL, x + .5, z1 + .12, .015, { a: .85 }, 1); K.flat('tepsi', x - .42, z1 - ZL, x + .42, z1, y, { e: .06 }); K.face('dark', x - .42, x + .42, y - .08, y, z1, { tint: [.7, .7, .75] });
    if (dolu) K.flat(KIM[i] + '_s0', x - .58, z1 - ZL, x + .58, z1 - .04, y + .03, { e: .16 });
  }
  function morg(K, o = {}) {                                                    // u: çekmeceler; atki: hangi çiviler dolu; kapi, kapiRenk; dosya: açık mı
    const lv = o.lv ?? .5, u = o.u || [0, 0, 0, 0], A = o.atki || [1, 1, 1, 1, 0]; K.door = o.kapi || 0; drawSet(K, SETS.morg3, { doors: { 13: o.kapi || 0 }, doorSpr: 'doorMed', doorCol: o.kapiRenk || [.1, .13, .17], lamps: [[3.1, lv, COLD], [9.9, lv * .85, COLD]] });
    K.bb('etiket', 1.35, 1.03, { y: .5, s: .8 }); for (let i = 0; i < 4; i++) cekmece(K, i, u[i], { bos: o.bos && o.bos[i], yes: o.yes && o.yes[i], vur: o.vur, t0: o.t0 }); K.prop(o.dosya ? 'dosyaA' : 'dosya', 12.1, 1.36, { s: 1.15 });
    for (let i = 0; i < 5; i++) { K.bb('nail', cx(i), 1.035, { y: .1, s: .95, e: .35 }); if (A[i]) K.bb('hang' + i, cx(i), 1.04, { y: .1, s: .95, rot: Math.sin(K.rt * 1.1 + i) * .014, e: .14 }); }
  }
  /* el feneri: huni gibi ışık ve düştüğü yer */
  function isin(K, x, z, dir, k = 1, L = 3.2) {
    if (k <= 0) return; const C = [1, .95, .8], g = dir === 'w' ? -1 : 1; K.light(x, .8, z + .9, 1.8, C, .35 * k);
    if (dir === 'n') { K.light(x, .8, Math.max(1.9, z - 1), 2.7, C, 1.5 * k); K.glow(x, .7, 1.75, .9, C, .16 * k); return; }
    for (const w of [1, .6, .3]) for (let i = 0; i < 9; i++) { const u = i / 9, v = (i + 1) / 9, X = (q) => x + g * (.3 + q * L), h = (q) => .03 + q * .5 * w, m = (q) => .46 + q * .06; K.q(2, 'white', [[X(u), m(u) + h(u), z + .03], [X(v), m(v) + h(v), z + .03], [X(v), m(v) - h(v), z + .03], [X(u), m(u) - h(u), z + .03]], { tint: C, a: .1 * (1 - u) ** 1.6 * k, e: .2 }); }
    K.light(x + g * 1.5, .7, z + .5, 2.4, C, .8 * k); K.light(x + g * L, .7, z + .4, 3, C, 1.2 * k);
  }
  const DTF = (K, x, z, dir, k = 1, o = {}) => { dt(K, x, z, dir, { hold: [dir === 'w' ? 'fen_l' : 'fen_r'], ...o }); isin(K, x, z, dir, k); };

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
  /* morg: kapının altından girer, her çekmecenin iki yanındaki prizlere takılır; uzaktaki çekmecenin kablosu dıştan dolaşır */
  const MH = [3, 2, 1, 0].flatMap((c, j) => [1, -1].map((y, m) => { const k = j * 2 + m, X = MX[c] + y * .5, Z = 3 + k * .085; return hat(k % 3, [[13.2 + k * .08, 0, .07], [13.2 + k * .08, 0, Z], [X, 0, Z], [X, 0, 1.53], [X, .8, 1.53], [MX[c] + y * .39, .8, 1.53]]); }));
  const MHIZ = 2.9, varis = (i) => MH[(3 - i) * 2 + 1].L / MHIZ, morgKablo = (K, g) => MH.forEach((H, k) => kablo(K, H, g, { fis: 1, isik: k > 5 ? .8 : 0 }));
  /* oda: üçü kapıdan çıkar, kalanı duvarlara tırmanıp üstünden aşar */
  const OH = [0, 1, 2].map((k) => hat(k, [[5.7 - k * .1, 0, 1.8], [5.7 - k * .1, 0, 3.05 + k * .1], [8.4 + k * .1, 0, 3.05 + k * .1], [8.4 + k * .1, 0, .07]])).concat([0, 1].map((k) => hat(k + 1, [[5.2 - k * .1, 0, 1.8], [5.2 - k * .1, 0, 4.1 - k * .12], [1.03, 0, 4.1 - k * .12], [1.03, 1.41, 4.1 - k * .12], [.1, 1.41, 4.1 - k * .12]])),
    [0, 1].map((k) => hat(2 - k, [[5.95 + k * .1, 0, 1.8], [5.95 + k * .1, 0, 2.4 - k * .1], [6.3 + k * .12, 0, 2.4 - k * .1], [6.3 + k * .12, 0, 1.03], [6.3 + k * .12, 1.41, 1.03], [6.3 + k * .12, 1.41, .1]])), [hat(0, [[5.1, 0, 1.8], [4.95, 0, 1.8], [4.95, 0, 1.03], [4.95, 1.41, 1.03], [4.95, 1.41, .1]])]);
  /* koridor: üçü doğuya akar, biri duvardaki telsize, biri lambaya çıkıp ışığı yutar */
  const KH = [0, 1, 2].map((k) => hat(k, [[11.5 - k * .1, 0, .07], [11.5 - k * .1, 0, 3 + k * .1], [23, 0, 3 + k * .1]])), KL = [[14.1, .72, 14.28], [14.88, 1.2, 15.14]].map(([x, y, s], i) => hat(i + 1, [[11.7 - i * .1, 0, .07], [11.7 - i * .1, 0, 2.15 + i * .25], [x, 0, 2.15 + i * .25], [x, 0, 1.03], [x, y, 1.03], [s, y, 1.03]]));
  /* revir: koridor kapısından morg kapısının altına; biri ekrana girer */
  const RH = [0, 1, 2].map((k) => hat(k, [[1.6 - k * .1, 0, .07], [1.6 - k * .1, 0, 3 + k * .1], [13.4 + k * .1, 0, 3 + k * .1], [13.4 + k * .1, 0, .07]])), RE = hat(1, [[1.7, 0, .07], [1.7, 0, 2.85], [10, 0, 2.85], [10, 0, 1.48], [10, .45, 1.48], [10.2, .45, 1.48]]);

  const ZS3 = [['zrah', 0], ['zmad', 1], ['zhain', 2], ['ztem', 3], ['zgrd', 4], ['zkar', 5]];
  const say = (K, n) => K.hud.push(['KOPYA ' + n, '#ff5a4e']);
  const yerde = (K, L) => { for (const [i, x, z, s] of L) yat(K, i, x, z, s); };
  const YATAN = [[2, 2.4, 2.2, 1], [1, 4, 4, -1], [5, 7.6, 2.1, -1], [3, 8.7, 4.4, 1], [6, 11.2, 4.4, 1], [4, 5.8, 4.4, 1]];
  const ani = (t, L) => ({ amb: ANI, flash: hit(t, 0, 6) * .45, fade: 1 - ss(L - .25, L, t) });

  const film = [
    /* ---- 0-80: dört çekmece ---- */
    { t: [0, 9], cam: [[0, 12.4, .75, 2.4, 4.4, 26, -3], [3.5, 12, .75, 2.6, 4.4, 26, 0], [6.4, 11.8, .75, 2.6, 4.6, 26, 0], [9, 8.8, .7, 2.6, 6, 28, 2]], draw(K, t) {   // soğuk
      const ac = ss(.3, 1, t) * (1 - ss(4.6, 5.3, t)), p = at([[.9, 13.5, .8, 's'], [1.7, 13.4, 2.1, 's'], [2.9, 11.4, 2.7, 'w'], [5.9, 11.4, 2.7, 'e'], [7.6, 9, 2.8, 'w'], [99, 9, 2.8, 'w']], t), q = at([[1.9, 13.5, .8, 's'], [2.7, 13.4, 2.2, 's'], [3.6, 12.6, 2.9, 'w'], [6.6, 12.6, 2.9, 'w'], [8.4, 10, 3, 'w'], [99, 10, 3, 'w']], t); morg(K, { kapi: ac, kapiRenk: [.5, .62, .7], lv: .5 * (t < 1.2 ? .2 : t < 1.7 ? kirp(K, 12, 4) : 1) });
      if (t > .9) dt(K, p.x, p.z, inR(t, 3, 5.8) ? 'e' : p.dir, { noShadow: p.z < 1.1 }); if (t > 1.9) { joe(K, q.x, q.z, q.dir, { shake: .07, noShadow: q.z < 1.1 }); for (let i = 0; i < 4; i++) { const u = (K.rt * .7 + i / 4) % 1; K.bit(q.x - .2 - u * .25, .95 + u * .2, q.z + .02, .015 + u * .03, [.8, .88, 1], .3 * (1 - u)); } } K.light(p.x + .4, 1.2, 4, 3, [.92, .95, 1], .7);
      K.tell('S-soğuk burası.', q.x, q.z, 3, 4.2, t, COL.joe, 1.4); K.tell('Morg.', p.x, p.z, 4.4, 5.3, t, SAY.det, 1.4); K.tell('B-ben kapıda beklesem?', q.x - .3, q.z, 5.4, 6.8, t, COL.joe, 1.4); K.tell('Dördü seni bekliyor.', p.x, p.z, 7.1, 8.8, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3', fade: ss(0, .6, t) }; } },

    { t: [9, 18], cam: [[0, 5.2, .6, 2.4, 6.6, 31, 0], [9, 5.4, .65, 2.6, 5.6, 29, 0]], draw(K, t) {   // senden kaçanlar
      morg(K); dt(K, 4.7, 3.3, t < 2 ? 'n' : 'e'); joe(K, 6.6, 3.4, 'w', { shake: .06 }); K.light(5.6, 1.3, 4.6, 3.6, [.92, .95, 1], .75);
      K.tell('Bunlar senden kaçanlar.', 4.8, 3.3, .5, 2.4, t, SAY.det, 1.4); K.tell('K-kaçmışlar mı?', 6.5, 3.4, 2.7, 4.1, t, COL.joe, 1.4); K.tell('Sen uyurken.', 4.7, 3.3, 4.3, 5.5, t, SAY.det, 1.4); K.tell('A-ama kapı kilitliydi.', 6.4, 3.4, 5.7, 7.2, t, COL.joe, 1.4); K.tell('İçeriden.', 4.7, 3.3, 7.5, 8.8, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3' }; } },

    { t: [18, 26], cam: [[0, 2.7, .55, 2.4, 4, 36, 0], [8, 2.6, .5, 2.4, 3.5, 38, 0]], draw(K, t) {   // asistan
      morg(K, { u: [ss(.6, 1.4, t), 0, 0, 0] }); dt(K, 1.35, 3, 'e'); joe(K, 3.35, 3, 'w', { shake: .05, y: hit(t, .7, 8) * .12 }); K.light(2.6, 1.4, 4, 2.9, COLD, .85); K.tell('ASİSTAN', 2.2, 1.5, 1.5, 3.4, t, '#ffffff', 1.2);
      K.tell('Bir gün yaşamış.', 1.75, 3, 2.2, 3.7, t, SAY.det, 1.4); K.tell('B-bir gün mü?', 3.3, 3, 4, 5.2, t, COL.joe, 1.4); K.tell('Dolu dolu.', 1.6, 3, 5.6, 7.4, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3', shake: hit(t, 1.4, 8) * .15 }; } },
    { t: [26, 29], cam: [[0, 9, .75, 2.6, 4.4, 27, 0], [3, 12.4, .75, 2.6, 4.4, 27, 0]], draw(K, t) {   // anı: kovalamaca
      corridor(K, { lamp: .7, lampCol: WARM }); const x = 8.6 + t * 1.55; K.actor('asg', x + .9, 2.8, 'e', { sc: .4, rot: .1, foot: 1 }); K.actor('guv', x - 1.1, 3, 'e', { rot: .14, foot: 1, hold: ['cop_r'] }); K.light(x, 1.3, 4.4, 4, WARM, .8); K.tell('Ha ha!', x + .9, 2.8, .4, 1.6, t, S3.asi, 1.4); K.tell('Dur!', x - 1.1, 3, 1.2, 2.5, t, SAY.grd, 1.4); return { ...ani(t, 3), set: 'corr' }; } },

    { t: [29, 36], cam: [[0, 4.4, .55, 2.4, 4, 36, 0], [7, 4.4, .5, 2.4, 3.5, 38, 0]], draw(K, t) {   // barmen
      morg(K, { u: [1, ss(.4, 1.2, t), 0, 0] }); dt(K, 3.1, 3.05, 'e'); joe(K, 5.15, 3, 'w', { shake: .045 }); K.light(4.4, 1.4, 4, 2.9, COLD, .85); K.tell('BARMEN', 4, 1.5, 1.3, 3, t, '#ffffff', 1.2);
      K.tell('Herkesin derdini dinlemiş.', 3.6, 3.05, 1.6, 3.3, t, SAY.det, 1.4); K.tell('B-benimkini kimse dinlemedi.', 4.9, 3, 3.5, 5.2, t, COL.joe, 1.4); K.tell('O dinlerdi.', 3.3, 3.05, 5.4, 6.8, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3', shake: hit(t, 1.2, 8) * .15 }; } },
    { t: [36, 39], cam: [[0, 5.1, .75, 2.6, 4.4, 24, 0], [3, 5.1, .78, 2.6, 4, 23, 0]], draw(K, t) {   // anı: bar
      drawSet(K, SETS.bar3, { lamps: [[2.4, .4, WARM], [7.6, .4, WARM]] }); K.prop('plant5', 1.6, 1.5); K.actor('bar', 4.7, 2.1, 's', { sc: .6 }); masa(K, 3.4, 5.9, 2.6, 3.2); K.bb('bViski', 5.55, 3, { y: .5, s: .34, e: .1 }); dt(K, 6.4, 3, 'w'); K.light(5, 1.3, 4.3, 3.8, WARM, 1); K.tell('Anlat.', 4.7, 2.1, .5, 2.4, t, S3.bar, 1.4); return { ...ani(t, 3), set: 'bar3' }; } },

    { t: [39, 46], cam: [[0, 6.2, .55, 2.4, 4, 36, 0], [7, 6.2, .5, 2.4, 3.5, 38, 0]], draw(K, t) {   // mahkum
      morg(K, { u: [1, 1, ss(.4, 1.2, t), 0] }); dt(K, 4.95, 3.05, 'e'); joe(K, 6.95, 3, 'w', { shake: .035 }); K.light(6.2, 1.4, 4, 2.9, COLD, .85); K.tell('MAHKUM', 5.8, 1.5, 1.3, 3, t, '#ffffff', 1.2);
      K.tell('Hapisten kaçmış.', 5.3, 3.05, 1.6, 3, t, SAY.det, 1.4); K.tell('N-nereye?', 6.9, 3, 3.3, 4.4, t, COL.joe, 1.4); K.tell('Yıldızlara.', 5.1, 3.05, 4.7, 6.7, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3', shake: hit(t, 1.2, 8) * .15 }; } },
    { t: [46, 49], cam: [[0, 4.5, .85, 1.8, 3.8, 20, 0], [3, 4.5, .9, 1.8, 3.2, 18, 0]], draw(K, t) {   // anı: yıldızlar
      corridor(K, { lamp: .35 }); K.actor('mah', 4.5, 1.9, 'n', { sc: .8 }); K.light(4.5, 1.1, 2.9, 3, [.8, .88, 1], .8); return { amb: [.24, .27, .38], set: 'corr', fly: 1.5, flash: hit(t, 0, 6) * .45, fade: 1 - ss(2.75, 3, t) }; } },

    { t: [49, 57], cam: [[0, 8, .55, 2.4, 4, 36, 0], [8, 8, .5, 2.4, 3.4, 38, 0]], draw(K, t) {   // doktor
      morg(K, { u: [1, 1, 1, ss(.4, 1.2, t)] }); dt(K, 6.75, 3.05, 'e'); joe(K, 8.75, 3, 'w', { shake: .03 }); K.light(8, 1.4, 4, 2.9, COLD, .85); K.tell('DOKTOR', 7.6, 1.5, 1.3, 2.8, t, '#ffffff', 1.2);
      K.tell('B-bunu rüyamda gördüm.', 8.5, 3, 1.6, 3.3, t, COL.joe, 1.4); K.tell('Rüya değildi. Kanını alacakmış.', 7.3, 3.05, 3.5, 5.5, t, SAY.det, 1.4); K.tell('Vazgeçmiş.', 6.9, 3.05, 5.8, 7.6, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3', shake: hit(t, 1.2, 8) * .15 }; } },
    { t: [57, 61], cam: [[0, 8.8, .75, 2.8, 3.8, 26, 0], [4, 8.8, .78, 2.8, 3.2, 25, 0]], draw(K, t) {   // anı: "Sen de yaşa."
      revir(K, { lv: .4 }); K.bb('uyu_s0', 9.4, 2.26, { y: .5, rot: 1.57, pivot: .2, e: .16 }); K.bb('sc0_s', 9.4, 2.265, { y: .5, rot: 1.57, pivot: .2, e: .16 }); K.actor('dr', 8, 2.6, 'e', { sc: .9 }); K.light(8.8, 1.3, 4, 3.2, [1, .92, .82], .9); K.tell('Sen de yaşa.', 8.1, 2.6, .8, 3.2, t, S3.dok, 1.4); return { ...ani(t, 4), set: 'revir2' }; } },

    { t: [61, 72], cam: [[0, 9.6, .7, 2, 4.2, 26, 0], [3.4, 10, .72, 1.8, 3.4, 24, 0], [7.2, 10.2, .7, 1.6, 3, 21, 0], [8.4, 10.85, 1.02, 1.3, 1.9, 12, 0], [11, 10.95, 1.05, 1.3, 1.6, 10, 0]], draw(K, t) {   // dört atkı, beş çivi
      morg(K, { u: [1, 1, 1, 1] }); joe(K, 9.6, 2.5, t < 6.6 ? 'n' : 'e', { shake: .03 }); dt(K, 11.7, 2.7, 'w'); K.light(10.2, 1.2, 2.6, 3, [1, .88, .82], .85);
      K.tell('D-dört atkı.', 9.7, 2.5, .8, 2.3, t, COL.joe, 1.4); K.tell('B-beş çivi.', 9.7, 2.5, 2.9, 4.4, t, COL.joe, 1.4); K.tell('B-beşincisi kimin?', 9.8, 2.5, 5, 6.6, t, COL.joe, 1.4); return { amb: MAMB, set: 'morg3' }; } },
    { t: [72, 80], cam: [[0, 10.6, .8, 2.6, 3.2, 23, 0], [8, 10.5, .85, 2.6, 2.6, 21, 0]], draw(K, t) {   // hepsi sendin
      morg(K, { u: [1, 1, 1, 1], lv: .42 }); joe(K, 9.9, 2.7, t < 2.8 ? 's' : 'e', { shake: .02 }); dt(K, 11.4, 2.75, 'w'); K.light(10.6, 1.2, 4, 2.8, [1, .93, .86], .85);
      K.tell('H-hepsi benden cesurdu.', 10, 2.7, .6, 2.6, t, COL.joe, 1.4); K.tell('Hepsi sendin.', 11.2, 2.75, 3.2, 5, t, SAY.det, 1.4); K.tell('...', 9.9, 2.7, 5.6, 7.4, t, COL.joe, 1.4); return { amb: MAMB, set: 'morg3' }; } },

    /* ---- 80-114: doktorun dosyası ---- */
    { t: [80, 88], cam: [[0, 11.2, .75, 2.3, 4, 26, 0], [8, 11.7, .8, 2.2, 3, 24, 0]], draw(K, t) {   // dosya
      const ac = t > 1.4; morg(K, { u: [1, 1, 1, 1], dosya: ac }); dt(K, 12.1, 2.15, t < 3.6 ? 'n' : 's'); if (t > 2.8) K.bb('paper', 12.28, 2.2, { y: .42, s: .75, e: .35 }); joe(K, 10.6, 2.8, 'e', { shake: .035 }); K.light(11.7, 1.2, 3.5, 2.8, [1, .95, .88], .85);
      K.tell('Doktor not tutmuş.', 12, 2.15, 3.8, 5.3, t, SAY.det, 1.4); K.tell('Ç-çaresini bulmuş mu?', 10.9, 2.8, 5.6, 7.4, t, COL.joe, 1.4); return { amb: MAMB, set: 'morg3' }; } },
    { t: [88, 96], cam: [[0, 12, .8, 3, 2.7, 6, 0], [8, 12, .8, 3, 2.4, 6, 0]], draw(K, t) {   // kâğıt
      morg(K, { u: [1, 1, 1, 1], dosya: 1, lv: .25 }); K.bb('paper', 12, 3, { y: .12, s: 2.5, e: .3, tint: [.74, .72, .66] }); K.light(12, 1, 4, 2.4, [1, .95, .85], .5); K.tell('TEŞHİS: KOPYA', 12, 3.02, .8, 7.7, t, '#ff5a4e', .98); K.tell('TEDAVİ: ASLI', 12, 3.02, 3.4, 7.7, t, '#9dffb0', .66); return { amb: [.12, .13, .18], set: 'morg3', punch: (hit(t, .8) + hit(t, 3.4)) * .5 }; } },
    { t: [96, 105], cam: [[0, 11.4, .8, 2.7, 3.4, 24, 0], [9, 11.4, .82, 2.7, 2.9, 23, 0]], draw(K, t) {   // aslı kim
      morg(K, { u: [1, 1, 1, 1], dosya: 1, lv: .45 }); dt(K, 12.1, 2.7, 'w'); K.bb('paper', 11.8, 2.75, { y: .45, s: .75, e: .35 }); joe(K, 10.7, 2.75, inR(t, 4.2, 5.6) ? 's' : 'e', { shake: .05 }); K.light(11.4, 1.2, 4, 2.8, [1, .95, .88], .85);
      K.tell('Makineyi yalnızca aslı durdurur.', 11.7, 2.7, .4, 2.5, t, SAY.det, 1.4); K.tell('A-aslı kim?', 10.8, 2.75, 2.8, 4, t, COL.joe, 1.4); K.tell('...', 12, 2.7, 4.2, 5.2, t, SAY.det, 1.4); K.tell('...Ah.', 10.7, 2.75, 5.5, 6.6, t, COL.joe, 1.4); K.tell('İçine girip kapatacak.', 11.8, 2.7, 6.9, 8.7, t, SAY.det, 1.4); return { amb: MAMB, set: 'morg3' }; } },
    { t: [105, 114], cam: [[0, 11.4, .82, 2.7, 2.9, 23, 0], [9, 11.2, .84, 2.7, 2.6, 22, 0]], draw(K, t) {   // sayfa bitti
      morg(K, { u: [1, 1, 1, 1], dosya: 1, lv: .45 * (t > 7.4 ? kirp(K, 10, 6) : 1) }); dt(K, 12.1, 2.7, 'w'); K.bb('paper', 11.8, 2.75, { y: .45, s: .75, e: .35, flip: t > 2.6 ? 1 : 0, sy: 1 - hit(t, 2.6, 6) * .7 }); joe(K, 10.7, 2.75, t > 7.6 ? 's' : 'e', { shake: .06 }); K.light(11.4, 1.2, 4, 2.8, [1, .95, .88], .8 * (t > 7.4 ? kirp(K, 10, 6) : 1));
      K.tell('G-giren çıkabiliyor mu?', 10.9, 2.75, .4, 2.3, t, COL.joe, 1.4); K.tell('Sayfa burada bitiyor.', 11.9, 2.7, 3.2, 5, t, SAY.det, 1.4); K.tell('S-sevmedim o sayfayı.', 10.9, 2.75, 5.4, 7.2, t, COL.joe, 1.4); return { amb: MAMB, set: 'morg3' }; } },

    /* ---- 114-153: ışıklar söner, Rahip gelir ---- */
    { t: [114, 122], cam: [[0, 10.6, .7, 2.6, 5.4, 28, 0], [8, 10.9, .75, 2.7, 4.2, 26, 0]], draw(K, t) {   // karanlık
      const sn = t < 1 ? 1 : t < 2 ? .45 : 0, f = t > 3.6 ? (t < 4 ? kirp(K, 14, 2) : 1) : 0; morg(K, { u: [1, 1, 1, 1], dosya: 1, lv: .45 * sn, kapi: 0 }); DTF(K, 11.7, 2.8, 'e', f, f ? {} : { hold: null }); const g = ss(5, 5.6, t); joe(K, lerp(10.7, 10.95, g), 2.75, 'e', { shake: .09 }); K.light(11.2, 1.2, 4, 2.8, [.8, .88, 1], .34 + .4 * sn);
      K.tell('I-ışık?', 10.7, 2.75, 2.3, 3.3, t, COL.joe, 1.4); K.tell('Arkama geç.', 11.8, 2.8, 4.2, 5.4, t, SAY.det, 1.4); K.tell('Z-zaten arkandayım.', 10.9, 2.75, 5.7, 7.5, t, COL.joe, 1.4); return { amb: mix3(KAR, MAMB, sn), set: 'morg3', shake: (hit(t, 1) + hit(t, 2)) * .15 }; } },
    { t: [122, 131], cam: [[0, 3.2, .7, 2.6, 5.4, 27, -3], [4, 4.2, .7, 2.8, 5.2, 27, 0], [9, 5.2, .7, 3, 4.8, 27, 0]], draw(K, t) {   // Rahip revirde
      const ac = .22 * ss(.35, .5, t) + .78 * ss(1, 1.5, t); revir(K, { lv: 0, giris: ac }); K.light(1.5, .9, 2, 2.6, [.5, .62, 1], .7 * ac); if (t < 1.25) K.bb('kol_rs', 1.62 + .05 * Math.sin(K.rt * 30) * ss(.5, .6, t), 1.0, { y: .1, s: .9, rot: 1.2, sx: ss(.1, .25, t) + .01, e: .3 }); yerde(K, YATAN); ZS3.forEach(([n, i]) => { const u = t - 1.25 - i * .45; if (u < 0) return; const p = at([[0, 1.5, .9, 's'], [.8, 1.6, 2, 's'], [3.5, [4.6, 3, 2.2, 3.4, 1.7, 2.6][i], [3, 3, 3.7, 2.2, 2.7, 4.3][i], 'e'], [99, [5.4, 3.6, 2.8, 4, 2.2, 3.2][i], [3, 3, 3.7, 2.2, 2.7, 4.3][i], 'e']], u); zom(K, n, p.x, p.z, i === 0 && inR(t, 4.6, 8.6) ? 's' : p.dir, i); }); K.light(3.4, 1.2, 4.6, 4.6, [.5, .62, 1], .55); K.light(4.6, 1, 3.8, 2, [1, .3, .2], .35);
      K.tell('Kardeşlerim...', 4, 3, 2, 3.8, t, S3.rah, 1.4); K.tell('Ne kadar yorulmuşsunuz.', 4.6, 3, 4.6, 6.4, t, S3.rah, 1.4); K.tell('Hepiniz affedildiniz.', 4.7, 3, 6.7, 8.7, t, S3.rah, 1.4); return { amb: [.1, .115, .17], set: 'revir2', fade: ss(0, .3, t) }; } },
    { t: [131, 139], cam: [[0, 10.6, .75, 2.8, 5, 27, 0], [3.2, 9.8, .78, 2.9, 4.6, 26, 0], [4.2, 8.6, .85, 3, 3.4, 23, 0], [8, 8.8, .85, 3, 3.2, 22, 0]], draw(K, t) {   // seni de
      const f = t < 1.6 ? 0 : 1, yak = ss(4, 8, t); revir(K, { lv: 0, morg: 1 }); yerde(K, YATAN.slice(0, 5)); const X = [8.3, 7.1, 6.8, 7.7, 6.2, 6.5], Z = [3, 3.6, 2.4, 2.2, 3.1, 4.2]; ZS3.forEach(([n, i]) => zom(K, n, X[i] + yak * .7, Z[i], !i && t < 2.6 ? 's' : 'e', i)); DTF(K, 12.4, 2.9, 'w', f * .9, { hold: ['fen_l'] }); joe(K, 13.2, 2.5, 'w', { shake: .1 }); if (f) K.light(8.8, .9, 3.6, 3, [1, .94, .8], 1);
      K.tell('Ş-şu kim?', 13, 2.5, .3, 1.4, t, COL.joe, 1.4); K.tell('Sen...', 8.4 + yak * .7, 3, 2.8, 3.9, t, S3.rah, 1.4); K.tell('Seni de affediyoruz.', 8.4 + yak * .7, 3, 4.4, 6.6, t, S3.rah, 1.4); if (t > 6.8) { K.tell('Affediyoruz...', 7.5, 2.2, 6.8, 7.9, t, '#a9d8a0', 1.5); K.tell('Affediyoruz...', 7.6, 3.6, 7, 7.9, t, '#a9d8a0', 1.2); } return { amb: [.09, .1, .15], set: 'revir2', punch: hit(t, 1.6) * .7 + hit(t, 2.6) * .4 }; } },
    { t: [139, 147], cam: [[0, 12.6, .75, 2.2, 4, 25, 0], [8, 12.5, .8, 2.1, 3.2, 23, 0]], draw(K, t) {   // kapıyı tut
      const V = [1.2, 1.7, 2.9, 3.4, 5.9, 6.3], v = sars(t, V); morg(K, { u: [1, 1, 1, 1], dosya: 1, lv: 0, kapi: t < .5 ? 1 - ss(.1, .5, t) : 0 }); DTF(K, 13.75, 1.75 + v * .06, 'n', .3, {}); joe(K, 13.05, 1.8 + v * .1, 'n', { shake: .1 }); K.light(13.2, 1.2, 3.3, 2.8, [1, .94, .84], .75); for (const a of V) K.burst(13.5, 1.1, 1.05, t - a, 8, [.6, .58, .55], 1.3, a * 10, .016, 1);
      K.tell('Tut şunu!', 13.8, 1.7, .5, 1.6, t, SAY.det, 1.45); K.tell('T-tutuyorum! Gözüm k-kapalı!', 12.7, 1.8, 1.9, 3.7, t, COL.joe, 1.4); K.tell('Tak tak.', 13.5, 1.05, 4, 5.1, t, S3.rah, 1.3); K.tell('K-kimse yok!', 12.8, 1.8, 5.3, 6.4, t, COL.joe, 1.4); K.tell('Bunu hep yapıyor musun?', 13.3, 1.7, 6.5, 7.9, t, SAY.det, 1.45); return { amb: [.1, .11, .16], set: 'morg3', shake: v * .3 }; } },
    { t: [147, 156], cam: [[0, 12.4, .8, 2.3, 3.6, 24, 0], [4.8, 12.2, .8, 2.3, 3.4, 24, 0], [6.4, 8.2, .7, 2.4, 5, 27, 3], [9, 6, .65, 2.2, 5, 27, 3]], draw(K, t) {   // ses arkadan geliyor
      const V = [[], [3.2, 5, 7.4], [4, 6.6, 8], [5.4, 7, 8.4]], kpn = 1 - ss(-1, -.5, t); morg(K, { dosya: 1, lv: 0, vur: V, t0: K.rt - t }); const dn = t > 5.6; if (dn) DTF(K, 13.6, 2.1, 'w', 1); else DTF(K, 13.6, 1.9, 'n', .3); joe(K, 12.7, 2, t < 1 ? 'n' : dn ? 'w' : 's', { shake: .08 }); K.light(13, 1.2, 3.4, 2.8, [1, .94, .84], .6); K.light(5.8, 1, 3.4, 4.5, [.5, .62, 1], .35 + kpn * 0);
      K.tell('...G-gittiler mi?', 12.7, 2, .9, 2.4, t, COL.joe, 1.4); K.tell('Tak.', 4, 1.5, 3.2, 3.8, t, '#ffffff', 1.2); K.tell('H-hâlâ çalıyorlar.', 12.6, 2, 3.5, 4.7, t, COL.joe, 1.4); K.tell('Kapı değil.', 13.4, 1.9, 4.9, 6, t, SAY.det, 1.45); K.tell('Tak.', 5.8, 1.5, 6.6, 7.3, t, '#ffffff', 1.2); K.tell('Tak.', 4, 1.5, 7.4, 8, t, '#ffffff', 1.2); K.tell('Tak tak.', 7.6, 1.5, 8.4, 9, t, '#ffffff', 1.2); return { amb: KAR, set: 'morg3', shake: sars(t, V.flat()) * .08 }; } },

    /* ---- 156-190: makine uzanır ---- */
    { t: [156, 164], cam: [[0, 5.6, .75, 2.4, 4.4, 28, 0], [3, 5.8, .75, 2.8, 6, 32, 0], [8, 6.6, .7, 2.8, 6.4, 33, -3]], draw(K, t) {   // büyüyen makine
      const g = t * 1.45, bas = 1 + .06 * Math.sin(K.rt * 4); oda(K, t, { n: 11, pod: 'B', podI: 1.3 * bas, pop: .25 + .2 * Math.sin(K.rt * 4), lamp: .15 * kirp(K, 8, 3), desk: .15, door: 1, doorCol: [.03, .03, .05], wall: .3 }); say(K, 163 + Math.floor(t));
      OH.forEach((H, k) => kablo(K, H, g - (k > 2 ? .3 : 0), { isik: k === 1 || k === 3 ? .7 : 0 })); for (let i = 0; i < 4; i++) cikan(K, i * 3, t - .6 - i * 1.9, 2.5); if (hash(Math.floor(K.rt * 8), 7) > .5) K.arc([5.5, 1.4, 1.9], [4 + hash(Math.floor(K.rt * 8), 8) * 3, 1.3, 1.1], Math.floor(K.rt * 16), .018, [1, .5, .4]);
      K.light(5.6, 1.2, 4.5, 4.4, RED, .5); return { amb: [.16, .1, .13], set: 'room', punch: hit(t % 1, 0, 6) * .25, shake: .12 }; } },
    { t: [164, 172], cam: [[0, 11.6, .65, 2.4, 5, 30, 3], [8, 15.6, .65, 2.4, 5, 30, 3]], draw(K, t) {   // koridorda
      const g = 1.5 + t * 1.12, sn = (i) => (g < KL[i].L - .6 ? 1 : g < KL[i].L ? kirp(K, 14, i + 2) : 0); K.door = 1; drawSet(K, SETS.corr, { doors: { 11: 1 }, doorCol: [.3, .05, .05], lamps: [[7.5, .6], [15.5, .6 * sn(1)], [21, .6]] }); K.light(11.5, .8, 1.9, 2.4, RED, .7); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5); K.bb('posNT', 10.5, 1.03, { y: .42 }); K.bb('intercom', 14.5, 1.03, { y: .5 });
      KH.forEach((H, k) => kablo(K, H, g + [.3, .6, 0][k], { isik: k === 1 ? .8 : 0 })); KL.forEach((H, i) => { kablo(K, H, g, { fis: 1, isik: .4 }); K.burst([14.4, 15.3][i], [.72, 1.2][i], 1.06, (g - H.L) / 1.12, 14, [1, .8, .5], 1.6, i * 7 + 3, .016); }); const k = t - 4.4, x = 15.6 + Math.max(0, k - 1) ** 1.6 * 1.5; kop(K, 4, x, 3.1, k < 1 ? 'w' : 'e', { shake: .08, y: hit(k, 0, 6) * .15 }); K.light(x, 1.2, 4.3, 2.6, [1, .94, .86], .6); K.light(10.6 + t * .6, 1.3, 4.6, 3.6, [.7, .76, 1], .4);
      K.tell('B-bu ne?', 15.6, 3.1, 3, 4.2, t, SAY.kopya, 1.4); K.tell('İİİK!', x, 3.1, 4.7, 5.6, t, SAY.kopya, 1.4); return { amb: mix3([.24, .24, .3], [.12, .11, .16], ss(2, 7, t)), set: 'corr' }; } },
    { t: [172, 180], cam: [[0, 4.6, .65, 2.6, 5.2, 30, 3], [4, 9, .6, 2.8, 5, 30, 0], [8, 11.8, .65, 2.4, 4, 28, 0]], draw(K, t) {   // zombilerin arasından
      revir(K, { lv: 0, giris: 1 }); yerde(K, YATAN); RH.forEach((H, k) => kablo(K, H, 4.4 + t * 1.75 + [.2, .5, 0][k], { isik: k === 1 ? .8 : 0 })); kablo(K, RE, 4 + t * 1.75, { fis: 1 }); const X = [12.1, 11, 10.2, 13.1, 9.4, 11.5], Z = [2.5, 3.9, 2.5, 2.2, 3.6, 2.1]; ZS3.forEach(([n, i]) => { const s = i % 2 ? .35 : -.35, k = ss(3.2 + i * .1, 4.4 + i * .1, t); zom(K, n, X[i] + s * k, Z[i] + (Z[i] > 3 ? .35 : -.1) * k, !i ? (t > 4 ? 's' : 'n') : t > 3.4 ? 's' : 'n', i); });
      K.light(11, 1.2, 4.6, 4.2, [.5, .62, 1], .5); K.light(12.2, 1, 3.6, 2.2, [1, .4, .3], .5); K.tell('O da çağırıyor.', 12, 2.5, 4.8, 6.8, t, S3.rah, 1.4); return { amb: [.1, .11, .165], set: 'revir2' }; } },
    { t: [180, 190], cam: [[0, 11.8, .65, 2.6, 4.6, 29, -3], [4, 7.4, .6, 2.6, 5.6, 31, 0], [10, 5.3, .65, 2.6, 5.8, 30, 0]], draw(K, t) {   // çekmecelere tırmanır
      const g = t * MHIZ, yes = [0, 1, 2, 3].map((i) => ss(varis(i), varis(i) + .5, t) * (.7 + .3 * Math.sin(K.rt * 9 + i))), V = [[7, 8.2, 9.1], [6.4, 7.6, 8.8], [7.3, 8.5, 9.3], [6.8, 7.9, 9]]; morg(K, { dosya: 1, lv: 0, yes, vur: V, t0: K.rt - t }); morgKablo(K, g); const x = at([[2.4, 11.4, 3.9, 'w'], [5.4, 6.8, 4, 'w'], [99, 6.8, 4, 'w']], t); DTF(K, x.x - .6, 3.95, 'w', .8); joe(K, x.x + .3, 4, 'w', { shake: .1 }); K.light(5, 1.2, 4, 4.2, [.55, .65, 1], .3);
      K.tell('Ç-çekmeceler k-kilitli, değil mi?', x.x, 4, 5, 6.8, t, COL.joe, 1.4); K.tell('Ölüler için kilit yapmazlar.', x.x - 1, 3.95, 7.1, 9.2, t, SAY.det, 1.4); return { amb: KAR, set: 'morg3', shake: sars(t, V.flat()) * .12, fade: 1 - ss(9.55, 9.7, t) }; } },

    /* ---- 190-240: dördü uyanır ---- */
    { t: [190, 200], cam: [[0, 2.6, .6, 2.4, 3.6, 32, 0], [1.6, 2.8, .6, 2.4, 3.6, 32, 0], [2.3, 4.6, .6, 2.4, 3.6, 32, 0], [3.4, 4.6, .6, 2.4, 3.6, 32, 0], [4.1, 6.4, .6, 2.4, 3.6, 32, 0], [5.2, 6.4, .6, 2.4, 3.6, 32, 0], [5.9, 8.2, .6, 2.5, 3.6, 31, 0], [10, 8.3, .7, 2.9, 3.4, 27, 0]], draw(K, t) {   // hepsi boş
      const x = lerp(lerp(lerp(MX[0], MX[1], ss(1.7, 2.3, t)), MX[2], ss(3.5, 4.1, t)), MX[3], ss(5.3, 5.9, t)), f = t < .5 ? 0 : t > 7.6 && t < 8.6 ? kirp(K, 16, 5) : t >= 8.6 ? 0 : 1; morg(K, { u: [1, 1, 1, 1], bos: [1, 1, 1, 1], dosya: 1, lv: 0, atki: [1, 1, 1, 1, 0] }); morgKablo(K, 99); dt(K, x + .55, 3.1, 'n', {}); if (f) { K.light(x, .9, 2.4, 2.4, [1, .95, .8], 1.3 * f); K.light(x + .5, 1.1, 4, 2, [1, .95, .85], .4 * f); } joe(K, x + 1.25, 3.2, t > 7 ? 's' : 'w', { shake: .1 });
      K.tell('B-boş.', x + 1.1, 3.2, .8, 1.7, t, COL.joe, 1.4); K.tell('B-boş.', x + 1.1, 3.2, 2.5, 3.4, t, COL.joe, 1.4); K.tell('B-boş.', x + 1.1, 3.2, 4.3, 5.1, t, COL.joe, 1.4); K.tell('...', x + 1.1, 3.2, 6.1, 6.9, t, COL.joe, 1.4); K.tell('Arkana bakma.', x + .5, 3.1, 7.2, 8.6, t, SAY.det, 1.4); return { amb: t > 8.6 ? [.02, .02, .035] : KAR, set: 'morg3', fade: ss(0, .1, t) }; } },
    { t: [200, 206], cam: [[0, 7.95, .8, 2.9, 5.6, 25, 0], [6, 7.95, .82, 2.9, 5.1, 24, 0]], draw(K, t) {   // günaydın
      const r = t < .5 ? 0 : 1; morg(K, { u: [1, 1, 1, 1], bos: [1, 1, 1, 1], dosya: 1, lv: 0 }); morgKablo(K, 99); YR.forEach((x, i) => K.actor(DIRI[i], x, 2.65 + (i % 3 ? 0 : .2), x < 8 ? 'e' : 'w', {})); joe(K, 7.95, 3.5, t < 2.6 ? 's' : 'n', { shake: t > 2.6 ? .16 : .1, y: hit(t, 2.7, 5) * .3 }); dt(K, 7.15, 3.6, t < 2.6 ? 's' : 'n'); if (r) { K.light(7.9, 1.3, 4.4, 5, RED, 1.1 + .3 * Math.sin(K.rt * 6)); K.light(8, 1.2, 4.6, 3, [1, .8, .74], .5); }
      K.tell('Günaydın.', 6, 2.85, 1, 2.6, t, S3.asi, 1.45); K.tell('AAAAAA!', 7.95, 3.5, 2.8, 5, t, COL.joe, 1.4); return { amb: r ? [.13, .07, .09] : [.02, .02, .035], set: 'morg3', punch: hit(t, .5) * .8 + hit(t, 2.7) * .7, shake: hit(t, 2.7, 3) * .5, flash: hit(t, .5, 9) * .25 }; } },
    { t: [206, 215], cam: [[0, 7.95, .8, 3, 5.4, 26, 0], [9, 7.95, .82, 3, 5, 25, 0]], draw(K, t) {   // selamlaşma
      dizi(K, t); joe(K, 7.95, 3.6, t < 3 ? 'w' : t < 6 ? 'e' : 'n', { shake: .1, sy: .92 }); dt(K, 7.15, 3.75, 'n');
      K.tell('Rengin solmuş. Ne içersin?', 6.7, 2.65, .5, 2.5, t, S3.bar, 1.42); K.tell('Cezam bitmemiş.', 9.1, 2.65, 2.8, 4.4, t, S3.mah, 1.42); K.tell('Ölüm saati hatalı. Düzeltiyorum.', 9.6, 2.85, 4.7, 6.7, t, S3.dok, 1.42); K.tell('S-siz öldünüz!', 7.95, 3.6, 7, 8.7, t, COL.joe, 1.3); return { amb: [.17, .11, .13], set: 'morg3' }; } },
    { t: [215, 225], cam: [[0, 8.7, .82, 3, 4.5, 24, 0], [10, 8.9, .84, 3, 3.9, 23, 0]], draw(K, t) {   // emir dinlemeyiz
      dizi(K, t); joe(K, 7.95, 3.4, 'e', { shake: .08 }); dt(K, 7.2, 3.7, 'e');
      K.tell('Makine bizi geri çağırdı.', 9.7, 2.85, .4, 2.2, t, S3.dok, 1.42); K.tell('N-neden?', 7.95, 3.4, 2.4, 3.4, t, COL.joe, 1.4); K.tell('Seni ona götürelim diye.', 9.7, 2.85, 3.7, 5.6, t, S3.dok, 1.42); K.tell('...', 7.95, 3.4, 5.8, 6.8, t, COL.joe, 1.4); K.tell('Ama biz emir dinlemeyiz.', 9.1, 2.65, 7.2, 9.6, t, S3.mah, 1.42); return { amb: [.17, .11, .13], set: 'morg3' }; } },
    { t: [225, 232], cam: [[0, 9.6, .75, 2.2, 4.8, 26, 0], [7, 9.6, .75, 2.1, 4.4, 25, 0]], draw(K, t) {   // atkılarını alırlar
      const al = [0, 1, 2, 3].map((i) => t > 1 + i * .8), V = [5.2, 5.7, 6.3, 6.7]; morg(K, { u: [1, 1, 1, 1], bos: [1, 1, 1, 1], dosya: 1, lv: 0, atki: [...al.map((v) => !v), 0] }); morgKablo(K, 99); DIRI.forEach((n, i) => K.actor(n, 8.6 + i * .82, 2.1 + (i % 2) * .15, t < 1 + i * .8 ? 'n' : t > 5.3 ? 'e' : 's', { sc: al[i] ? 1 : null, y: hit(t, 1 + i * .8, 8) * .06 })); joe(K, 7.9, 2.6, 'e', { shake: .06 }); K.light(10, 1.2, 3.6, 4, [1, .8, .72], .85); K.light(10.4, 1.2, 3, 4, RED, .4); for (const a of V) K.burst(13.5, 1.1, 1.05, t - a, 8, [.6, .58, .55], 1.3, a * 10, .016, 1);
      K.tell('Bu benim.', 8.6, 2.1, 1.1, 2.4, t, S3.asi, 1.42); K.tell('Bir çivi hâlâ boş.', 11, 2.2, 3.7, 5.1, t, S3.dok, 1.42); K.tell('!', 7.9, 2.6, 5.3, 6.4, t, COL.joe, 1.4); return { amb: [.17, .11, .13], set: 'morg3', shake: sars(t, V) * .3 }; } },
    { t: [232, 240], cam: [[0, 11.6, .75, 2.8, 5.4, 27, 0], [2, 10.6, .75, 2.9, 6.4, 28, 0], [8, 10.3, .8, 3, 5.9, 26, 0]], draw(K, t) {   // arkamıza geç
      morg(K, { u: [1, 1, 1, 1], bos: [1, 1, 1, 1], dosya: 1, lv: 0, atki: [0, 0, 0, 0, 0], kapi: ss(.1, .4, t), kapiRenk: [.1, .13, .22] }); morgKablo(K, 99); ZS3.forEach(([n, i]) => { const u = t - .3 - i * .42; if (u < 0) return; const p = at([[0, 13.5, .9, 's'], [.7, 13.4, 1.9, 's'], [2.6, [12.5, 13, 13.3, 12.8, 13.5, 13.4][i], [3, 2.4, 3.6, 4, 2.6, 4.3][i], 'w'], [99, [12, 12.6, 12.8, 12.4, 13.1, 12.9][i], [3, 2.4, 3.6, 4, 2.6, 4.3][i], 'w']], u); zom(K, n, p.x, p.z, p.dir, i); });
      DIRI.forEach((n, i) => K.actor(n, lerp(8.6 + i * .6, [10.5, 9.7, 10.7, 9.9][i], ss(.6, 1.6, t)), lerp(2.2, 2 + i * .66, ss(.6, 1.6, t)), 'e', { sc: 1 })); joe(K, 8.8, 3.2, 'e', { shake: .1 }); dt(K, 8, 3, 'e'); silah(K, 8, 3, 'e'); K.light(10, 1.3, 4.6, 4.6, [1, .82, .74], .85); K.light(12.6, 1.1, 4, 3.4, [.5, .62, 1], .6);
      K.tell('Arkamıza geç.', 10, 2.6, 2, 3.6, t, S3.mah, 1.5); K.tell('Z-zaten oradayım.', 8.9, 3.2, 3.9, 5.6, t, COL.joe, 1.4); return { amb: [.16, .11, .14], set: 'morg3', shake: hit(t, .3, 5) * .5, punch: hit(t, .3) * .5, fade: 1 - ss(7.4, 7.9, t) }; } },
  ];
  /* dördü yarım çember: ortada Joseph */
  function dizi(K) { morg(K, { u: [1, 1, 1, 1], bos: [1, 1, 1, 1], dosya: 1, lv: 0 }); morgKablo(K, 99); YR.forEach((x, i) => K.actor(DIRI[i], x, 2.65 + (i % 3 ? 0 : .2), x < 8 ? 'e' : 'w', { sy: 1 + Math.sin(K.rt * 2 + i) * .008 })); K.light(8, 1.3, 4.6, 4.6, [1, .84, .78], .9); K.light(8, 1.2, 3.6, 5, RED, .45 + .12 * Math.sin(K.rt * 5)); }

  const caps = [[156.4, 159, 'Makine kopyalarını geri istiyor.'], [138.2, 138.9, '']].filter((c) => c[2]);
  const cards = [[69, '3. PERDE', 'BOŞ ÇİVİ']];
  const fx = (add, steps) => {
    add(.3, 'doorO', .6, .8); steps(1, 2.8, .4, .25); steps(2, 4, .28, .22); add(4.7, 'doorC', .5, .8); steps(6, 8.4, .4, .2); add(1.1, 'flicker', .35);
    for (const t of [18.6, 29.4, 39.4, 49.4]) { add(t - .1, 'kilit', .3, .8); add(t, 'tepsiS', .55); add(t + .8, 'clang', .22, .6); } add(18.75, 'urk', .3, 1.3);
    steps(26, 29, .19, .3); add(26.5, 'laugh', .3, 1.1); add(27, 'bip', .1, .8); add(36.4, 'ding', .1, 1.3); add(46, 'ruh', .18, .8); for (const t of [57.4, 58.5, 59.6]) add(t, 'bip', .1, .8); steps(61, 62.4, .4, .16);
    add(81.4, 'dosyaS', .5); add(82.7, 'page', .5); add(88.1, 'page', .45, .9); add(88.8, 'kalem', .35); add(91.4, 'kalem', .35, .9); add(107.6, 'page', .55, 1.1); for (const t of [112.4, 113, 113.6]) add(t, 'flicker', .35);
    add(115, 'flicker', .5); add(115, 'powd', .5, 1.1); add(116, 'flicker', .5, .8); add(116, 'powd', .7, .7); add(117.6, 'insert', .35, 1.7); add(118, 'insert', .3, 1.8); steps(119, 119.7, .25, .25);
    add(122.15, 'clang', .4, .7); add(122.4, 'creak', .4, .9); add(123, 'doorO', .6, .7); steps(123.3, 130.6, .62, .2); add(125, 'growl1', .3, .8); add(128, 'growl2', .3, .8); add(130.4, 'growl1', .25, .7); add(132.6, 'insert', .4, 1.7); add(133.6, 'growl2', .5, .9); steps(135, 139, .42, .25); add(137.8, 'growl1', .5, .75); add(138.1, 'growl2', .45, 1.1);
    add(139.1, 'doorC', .7, .9); for (const [t, v] of [[140.2, .9], [140.7, .8], [141.9, .9], [142.4, .8], [144.9, .6], [145.3, .6]]) { add(t, 'bonk', .6 * v, .6); add(t, 'clang', .25 * v, .5); }
    for (const [t, v, q] of [[150.2, .5, .75], [151, .5, .75], [152, .55, .7], [152.4, .5, .8], [153.6, .55, .75], [154, .6, .7], [154.4, .6, .75], [155, .6, .8], [155.4, .65, .7]]) { add(t, 'bonk', v, q); add(t, 'clang', .12, .7); }
    for (const t of [156.6, 158.5, 160.4, 162.3]) { add(t, 'insert', .4, 1.1); add(t, 'ding', .12, 1.4); } for (const t of [157, 159.4, 161.2, 163]) add(t, 'sparks', .35); add(156.2, 'spin', .5, .7);
    for (const t of [168.9, 170.5]) { add(t, 'flicker', .4); add(t + .2, 'cam', .16, 1.3); } add(165, 'sparks', .3); add(167.4, 'sparks', .3, 1.1); add(168.7, 'scream5', .28, 1.3); steps(169.3, 171.4, .13, .3); add(173, 'sparks', .25, .9); steps(175.2, 176.6, .5, .2); add(176.4, 'growl1', .3, .75);
    for (let t = 180.5; t < 185; t += .75) add(t, 'sparks', .16 + (t - 180) * .02, .8 + (t % 1) * .3); for (const t of [186.4, 186.8, 187, 187.3, 187.6, 187.9, 188.2, 188.5, 188.8, 189, 189.1, 189.3]) { add(t, 'bonk', .3 + (t - 186) * .12, .65 + (t * 3 % 1) * .2); add(t, 'clang', .08 + (t - 186) * .04, .7); }
    for (const [t, q] of [[189.75, 1], [189.9, 1.1], [190.05, .92], [190.2, 1.05]]) add(t, 'tepsiS', .5, q); add(190.6, 'clang', .4, .55); add(190.5, 'insert', .3, 1.7); steps(191.7, 192.3, .28, .18); steps(193.5, 194.1, .28, .18); steps(195.3, 195.9, .28, .18); add(197.7, 'flicker', .4); add(198.6, 'insert', .4, 1.3); steps(198.9, 199.9, .32, .2);
    add(200.5, 'powd', .6, .8); add(200.5, 'spin', .5, .8); add(202.7, 'scream1', .55); add(202.8, 'scream5', .3, 1.2); for (const [i, t] of [226, 226.8, 227.6, 228.4].entries()) add(t, 'zippo', .2, .8 + i * .08);
    for (const [t, v] of [[230.2, .6], [230.7, .7], [231.3, .85], [231.7, 1]]) { add(t, 'bonk', .6 * v, .6); add(t, 'clang', .3 * v, .5); } add(232.1, 'doorO', .7, .8); add(232.2, 'clang', .5, .45); add(232.6, 'growl1', .5, .8); add(233.6, 'growl2', .5, .9); add(235.2, 'growl1', .4, 1.1); steps(232.6, 235.6, .28, .28); steps(232.6, 233.6, .16, .3);
  };
  const loops = [['islem', .12, 156, 163.9, 164], ['islem', .05, 180, 199, 200]];

  const score = (I) => {
    const { kick, clap, hat, sub, heart, drop, riser } = I, box = (t, m, v = .16, l) => I.box(t, m, v * 1.8, l), pad = (t, n, l, v = .035) => I.pad(t, n, l, v * 1.8), pluck = (t, m, v = .22, l) => I.pluck(t, m, v * 1.8, l);
    const nabiz = (a, b, d, v, w = v) => { for (let t = a; t < b - .01; t += d) heart(t, lerp(v, w, (t - a) / (b - a))); }, soguk = (a, b, k = 0, v = .03) => { for (let t = a, i = 0; t < b; t += 4.5, i++) pad(t, [[33, 45, 52], [32, 44, 51], [29, 41, 53], [28, 40, 52]][i % 4].map((m) => m + k), Math.min(5.4, b - t + .8), v); };
    const EZ = [69, 76, 72, 76, 65, 72, 69, 72], cinla = (a, ns, d = .5, v = .13, l = 2) => ns.forEach((n, i) => n && box(a + i * d, n, v, l));      // Joseph'in müzik kutusu ezgisi
    /* 0-80 morg: ezginin yarısı, hep yarım kalır */
    soguk(0, 18); nabiz(1.5, 8.5, 1.5, .4); cinla(9.5, [69, 0, 76, 0, 72], .5, .1, 3); cinla(14, [65, 0, 72, 0, 69], .5, .1, 3); soguk(18, 26, 0, .026);
    /* anılar: herkesin kendi sesi */
    for (let i = 0; i < 6; i++) { pluck(26 + i * .5, [45, 52, 48, 52, 45, 52][i], .24, .25); hat(26.25 + i * .5, .1, .05); } cinla(26, [81, 76, 72, 76, 81, 84], .5, .1, .5);
    soguk(29, 36, 0, .026); pad(36, [45, 52, 57, 60, 64], 3.4, .032); for (const [i, n] of [45, 48, 52, 50, 48, 45].entries()) pluck(36 + i * .5, n, .2, .6); soguk(39, 46, 0, .026); pad(46, [41, 53, 60, 64, 67], 3.6, .036); cinla(46.2, [76, 79, 84, 88], .6, .11, 2.6); soguk(49, 57, 0, .026); pad(57, [38, 50, 57, 60, 65], 4.6, .036); cinla(57.4, [69, 0, 65, 0, 62], .5, .13, 3);
    pad(61, [33, 45, 52], 5.4, .032); cinla(61.8, [69, 76, 72, 76], .52, .15, 2.2); pad(66, [29, 41, 52], 6.4, .036); cinla(68.6, [57], .5, .2, 4); drop(69, .5, 2);
    for (let b = 0; b < 2; b++) { pad(72 + b * 4, [[45, 52, 57, 60], [41, 48, 57, 60]][b], 4.6, .03); EZ.slice(b * 4, b * 4 + 4).forEach((m, i) => { box(72.4 + b * 4 + i, m, .16, 2.6); box(72.9 + b * 4 + i, m - 12, .08, 2); }); }
    /* 80-114 dosya */
    for (let i = 0; i < 16; i++) pluck(80 + i * .5, [33, 40, 36, 40, 32, 39, 36, 39][i % 8], .15, .4); pad(80, [45, 48, 52], 8.4, .018); pad(88, [32, 44, 50], 4, .036); drop(88.8, .4, 1); drop(91.4, .6, 1.6); pad(91.4, [29, 41, 48, 56], 5, .042); nabiz(92, 96, 1, .5);
    soguk(96, 105, 0, .032); nabiz(100.2, 105, 1, .5, .7); box(101.6, 56, .16, 3); pad(105, [33, 45, 51], 4.6, .036); pad(109, [32, 44, 50], 5.2, .042); nabiz(105, 114, .75, .5, .9); cinla(108.4, [64, 0, 63, 0, 0, 62], .5, .12, 2.6);
    /* 114-147 karanlık ve Rahip: alçak bir ilahi */
    drop(115, .5, 1); drop(116, .8, 2.4); pad(116.4, [25, 37], 6, .03); nabiz(117, 122, 1, .5);
    const ILAHI = [[45, 52, 57], [43, 50, 55], [41, 48, 53], [40, 47, 56]]; ILAHI.forEach((n, i) => pad(122 + i * 2.25, n, 2.7, .044)); cinla(122.2, [57, 0, 60, 0, 59, 0, 55, 0, 53, 0, 57, 0, 56], .62, .1, 2.4); pad(131, [28, 40, 46], 3, .04); nabiz(131, 135, .5, .5, .9); drop(133.6, .6, 1.4); pad(133.6, [27, 39, 45, 51], 6, .05); ILAHI.slice(2).forEach((n, i) => pad(135.4 + i * 1.8, n.map((m) => m + 1), 2.2, .035));
    for (let t = 139; t < 143.5; t += .25) { sub(t, t % 1 < .5 ? 33 : 32, .16, .5); if (t % .5 === 0) kick(t, .5); } pluck(145.4, 45, .2, .3); pluck(145.7, 44, .2, .3); pluck(146, 43, .2, .5);
    /* 147-156 neredeyse sessizlik */
    pad(150.8, [25, 37], 5.4, .026); nabiz(152.6, 156, .5, .4, 1); riser(154.6, 1.3);
    /* 156-190 kablolar: makinenin nabzı */
    const makineN = (a, b, v = 1, k = 0) => { for (let t = a, i = 0; t < b - .01; t += .5, i++) { kick(t, (i % 2 ? .35 : .75) * v); sub(t, [33, 33, 36, 32][Math.floor(i / 4) % 4] + k, .2, .5 * v); sub(t + .25, [33, 33, 36, 32][Math.floor(i / 4) % 4] + 12 + k, .1, .26 * v); hat(t + .25, .09 * v, .05); } };
    drop(156, .8, 2); makineN(156, 164, 1); pad(156, [33, 45, 51], 4.4, .034); pad(160, [32, 44, 50], 4.4, .036); makineN(164, 172, .8); pad(164, [31, 43, 50], 4.4, .032); pad(168, [30, 42, 49], 4.4, .034); makineN(172, 180, .62); pad(172, [29, 41, 48], 4.4, .034); pad(176, [28, 40, 46], 4.4, .038);
    makineN(180, 186, .7, 1); pad(180, [33, 45, 51], 5, .036); pad(185, [34, 46, 52], 4.8, .044); nabiz(186, 189.5, .25, .4, 1); for (let t = 187; t < 189.5; t += .125) hat(t, .04 + (t - 187) * .05, .04); riser(187.6, 2);
    /* 190-206 boş çekmeceler */
    pad(190.8, [25, 37, 44], 5, .03); nabiz(191, 198.4, 1, .5, .9); for (const [i, n] of [64, 63, 62, 61].entries()) box(190.9 + i * 1.8, n, .14, 2.2); pad(195.6, [24, 36, 43], 3, .034); drop(200.5, .7, 1.4); pad(200.5, [26, 38, 44, 50], 3, .05); box(201, 81, .1, 1.5); drop(202.7, .8, .8); for (let t = 202.7; t < 205; t += .125) sub(t, 45 + Math.floor((t - 202.7) * 4) % 3, .1, .3);
    /* 206-240 dördü: ezgi ilk kez tamamlanır */
    for (let i = 0; i < 18; i++) pluck(206 + i * .5, [33, 40, 36, 40, 29, 36, 33, 36, 26, 33, 29, 33, 28, 35, 32, 35, 28, 28][i], .2, .36); pad(206, [45, 48, 52], 4.4, .02); pad(210.4, [44, 47, 52], 4.6, .024); pad(215, [32, 44, 50], 4, .036); nabiz(215, 221, 1, .5, .8); pad(218.7, [31, 43, 49], 3.6, .042); pad(222.2, [41, 48, 57, 60], 3.4, .044); drop(222.2, .4, 1.2);
    for (let b = 0; b < 4; b++) { const t = 225 + b * 1.75; pad(t, [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]][b], 2.1, .034); [[69, 76, 72], [65, 72, 69], [62, 69, 65], [64, 71, 68]][b].forEach((m, i) => box(t + i * .5, m, .16, 1.6)); } nabiz(228, 232, .5, .5, 1); riser(230.4, 1.6);
    drop(232.2, .9, 1.6); for (let t = 232.5; t < 238.5; t += .5) { const i = Math.round((t - 232.5) * 2); kick(t, .65); if (i % 2) clap(t, .3); for (const d of [0, .25]) { sub(t + d, [33, 33, 29, 29, 26, 26, 28, 28][i % 8], .18, .42); hat(t + d, .1, .05); } box(t, [69, 76, 72, 76, 65, 72, 69, 72, 64, 71, 68, 71][i % 12], .15, 1); } pad(232.5, [33, 45, 52, 57], 3, .036); pad(235.5, [28, 40, 47, 56], 3, .04); drop(237.6, .8, 2); pad(237.6, [33, 45, 52], 2.4, .04);
  };
  PERDE.push({ dur: 240, film, caps, cards, pulse: [0, 0], title: [237.6, '3. PERDENİN SONU', 'Son Kopya'], fx, loops, score });
}
