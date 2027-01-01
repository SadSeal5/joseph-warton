'use strict';
/* Nanites: ninja kaptana vurur, hiçbir şey olmaz. Metal Gear Rising'in Armstrong-Raiden dövüşünün SS13 parodisi; araya JoJo yürüyüşü, Giga Chad karesi ve "yöneten" jeneriği girer.
   Espri ağırlıktan gelir: kimse şaka yaptığını bilmez, kamera ve ışık dövüşü ciddiye alır.
   Set: yeni MetaStation haritasının gerçek köprüsü (tavanlı 3B iç mekân, ic: true); ortadaki cam bölme ve tabureler dövüş için kaldırılır. Kamera hep dışarıdadır, göz kamerası yoktur.
   Motor: src/film25/motor.js (isik + duz + gri), sprite: tools/extract_nanites.py, ses: src/nanites/sound.js (sahne süreleri iki dosyada aynıdır: NN_S) */
const FILM = async () => {
  const S_ = NN_S, DUR = S_.reduce((a, s) => a + s[1], 0), SURE = Object.fromEntries(S_), T0 = {}; { let a = 0; for (const [id, d] of S_) { T0[id] = a; a += d; } }
  const CX = 79.5, CZ = 71.7, KAPI = [79, 76];
  const BOS = [...[77, 78, 79, 80, 81].flatMap((x) => [72, 73, 74].map((z) => `${x},${z}`)), ...[75, 76, 77, 78, 79, 80, 81, 82, 83].map((x) => `${x},70`), ...[77, 78, 79, 80, 81, 82].map((x) => `${x},69`), '76,69', '77,75', '81,75', '75,74', '76,74', '82,74', '83,74', '86,72', KAPI.join()];
  const SETS = { kop: { rgn: [71, 88, 67, 81], ic: true, hide: BOS, tavan: false, saydam: 0.35, kis: 0.95, hale: 0.5 } };
  const ITEMS = {
    kat: { n: 'it_kat', g: [4, 13], ax: 118, s: 0.95, e: 0.35 }, katS: { n: 'it_katS', g: [4, 13], ax: 118, s: 0.95, e: 0.35 }, sabre: { n: 'it_sabre', g: [5, 27], ax: 45, s: 0.95, e: 0.35 },
    sap: { n: 'it_sapka', g: [6, 3], ax: 0, s: 1.1 }, kart: { n: 'kimlik', g: [10, 6], ax: 0, s: 0.5, e: 0.5 },
  };
  const M = await MOTOR25({ assets: NN_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.86 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, glide, burst, SPARK, drawItem } = M;
  const RAD = Math.PI / 180, C = { k: '#ffd86b', n: '#7dff8a' }, KAN = [[0.62, 0.04, 0.06], [0.45, 0.02, 0.04]], KOZ = [[1, 0.5, 0.15], [1, 0.75, 0.3]], METAL = [[0.25, 0.26, 0.3], [0.14, 0.14, 0.17], [1, 0.4, 0.15]];

  // --- Kamera: hep dışarıdan. d: gerçek uzaklık (karo), fov 50 (kadrajın boyu ≈ 0,93·d)
  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 4, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 50, roll: (o.roll || 0) * RAD }; };
  const kes = (lt, L) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? a + 5; L[i][1](clamp((lt - a) / (b - a)), lt - a); return i; };      // [[başlangıç, (u, saniye) => cam(…)], …]
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];      // kameraya doğru kaydırır
  const ek = (x) => Math.cos(YAW * RAD) * x;                                                         // dünyada +x, ekranda hangi yana

  // --- Oyuncular. rot: derece (ekranda saat yönünün tersi), yat: -1..1 yere serilme
  const NS = 1.12, KS = 1.44, LX = { e: 0.16, w: -0.16, s: -0.27, n: 0.27 };
  const gov = (ad, x, z, dir, s, o = {}) => {
    const d = gor(dir), yat = o.yat || 0, sal = o.shake ? Math.sin((o.t || 0) * 52) * o.shake : 0, y = (o.y || 0) + (yat ? -0.36 * s * Math.abs(yat) : 0);
    if (!o.golgesiz) vShadow(x, z, 0.34 * s / 1.12 * (yat ? 1.35 : 1), 0.62 * clamp(1 - (o.y || 0) * 0.6));
    vBB(`${ad}_${yat && d === 'n' ? 's' : d}0`, x + sal, z, { s, y, rot: (o.rot || 0) * RAD + yat * Math.PI / 2, e: o.beyaz ? 1.1 : o.e ?? 0.16, tint: o.beyaz ? [1.9, 1.8, 1.7] : o.tint, a: o.a, alpha: o.a !== undefined });
    return d;
  };
  const kap = (x, z, dir, o = {}) => { const s = o.s || KS, d = gov(o.k || 'kptC', x, z, dir, s, o); if (o.sapka) { const [a, b] = one(x, z, 0.015); vBB('kptAh_' + d, a, b, { s, y: o.y || 0, e: 0.1 }); } return d; };
  // Ninja. el: 'kat' | 'katS' | 'sabre' | null, ang: namlunun açısı (0 yukarı, + öne)
  const nin = (x, z, dir, o = {}) => {
    const d = gov('ninja', x, z, dir, NS, { e: 0.3, tint: [1.55, 1.6, 1.7], ...o }); if (!o.el || o.yat) return;
    const [a, b] = one(x, z, d === 'n' ? -0.03 : 0.05), m = d === 'w' || d === 's' ? -1 : 1;
    if (o.iz) for (let i = 4; i > 0; i--) drawItem(o.el, a, (o.y || 0) + 0.52 + (o.kal || 0), b, lerp(o.iz, o.ang, 1 - i * 0.17), m, { dx: LX[d] + m * (o.it || 0), a: 0.36 - i * 0.07, e: 0.9 });
    drawItem(o.el, a, (o.y || 0) + 0.52 + (o.kal || 0), b, o.ang ?? 130, m, { dx: LX[d] + m * (o.it || 0), s: o.es });
  };
  const serbest = (n, x, y, z, rot, s = 0.95, o = {}) => vBB(n, x, z, { y, s, rot: rot * RAD, e: 0.35, ...o });      // havada uçan eşya
  const fx = (ad, N, d, sure, x, z, o = {}) => { if (d < 0 || d >= sure) return; const [a, b] = one(x, z, o.on ?? 0.16); vBB(`fx_${ad}${Math.min(N - 1, Math.floor(d / sure * N))}`, a, b, { y: 0.1, s: 1.2, e: 0.9, a: 0.85, alpha: true, ...o }); };
  const FR = { punch: 5, kick: 4, slash: 6, smash: 3, yuksek: 1, kalkan: 9, patlama: 9, elek: 12, sparks: 6 };
  const halka = (d, x, y, z, r, renk, sure = 0.4) => { if (d >= 0 && d < sure) { const u = d / sure; vGlow(x, y, z, 0.3 + r * u, renk, 0.9 * (1 - u)); } };
  const duman = (x, y, z, d, n = 6, o = {}) => { const L = o.sure || 2.2; if (d < 0 || d > L) return; for (let i = 0; i < n; i++) { const a = hash(i, 5) * 6.28, v = (o.v || 0.7) * (0.4 + hash(i, 6)); vBB('fx_smoke' + i % 4, x + Math.cos(a) * v * Math.sqrt(d), z + Math.sin(a) * v * 0.5 * Math.sqrt(d), { y: y + d * 0.18 * hash(i, 7), s: (o.s || 0.5) + d * 0.35, a: 0.5 * (1 - d / L), alpha: true, tint: o.tint || [0.62, 0.55, 0.52] }); } };
  const sars = (R, d, k, h = 7) => { if (d >= 0) R.shake = Math.max(R.shake, k * Math.exp(-d * h)); };
  const vur = (R, d, k) => { if (d >= 0 && d < 0.2) { R.flash = Math.max(R.flash, k * 0.38 * (1 - d / 0.2)); R.punch = Math.max(R.punch, k * 0.18 * (1 - d / 0.2)); } };

  // --- Köprünün yaşayan kısmı: yangın, kırık konsollar, köz, kapı
  const ATES = [[76.1, 69.75, 1.25], [83.3, 69.7, 1.3], [73.3, 74.6, 1.1], [85.9, 74.5, 1.4], [75.2, 69.9, 0.8], [84.6, 69.9, 0.9], [72.6, 73.8, 0.9]];
  const ates = (x, z, s, t, i = 0) => { const k = s * (0.95 + 0.08 * Math.sin(t * 9 + i * 2)); vBB('ates' + (Math.floor(t * 9 + i) % 3), x, z, { s: k * 1.35, e: 1, y: 0.01 }); vBB('ates' + (Math.floor(t * 9 + i + 1) % 3), x + 0.2 * s, z + 0.05, { s: k * 0.85, e: 1, y: 0.01 }); vFlat('halo', x - 1.1 * s, z - 0.9 * s, x + 1.1 * s, z + 0.9 * s, 0.045, { alpha: true, a: 0.42, e: 1, tint: [1.3, 0.5, 0.14] }); for (let j = 0; j < 3; j++) { const u = (t * 0.4 + j / 3 + hash(i, j)) % 1; vBB('fx_smoke' + j, x + Math.sin(u * 4 + i + j) * 0.14, z - 0.02, { y: 0.4 * s + u * 1.2, s: 0.3 + u * 0.7, a: 0.34 * (1 - u), alpha: true, tint: [0.25, 0.22, 0.22] }); } };
  const koz = (t, n = 34, x = CX, z = CZ) => { for (let i = 0; i < n; i++) { const u = (t * (0.16 + hash(i, 1) * 0.16) + hash(i, 2)) % 1; vBB('px', x - 5 + hash(i, 3) * 10 + Math.sin(t * 0.8 + i) * 0.3, z - 2.3 + hash(i, 4) * 4.8, { y: 0.05 + u * 1.8, s: 0.1 + 0.1 * hash(i, 5), a: Math.sin(u * Math.PI), alpha: true, tint: KOZ[i % 2], e: 1.4 }); } };
  const kapi = (k, ret = 0) => { const n = ret ? 'kpR' : 'kp' + Math.round(clamp(k) * 7), [x, z] = KAPI, H = 1.19; for (const q of [0.48, 0.52]) { const g = q < 0.5; vYuzey(n, g ? [[x + 1, H, z + q], [x, H, z + q], [x, 0, z + q], [x + 1, 0, z + q]] : [[x, H, z + q], [x + 1, H, z + q], [x + 1, 0, z + q], [x, 0, z + q]], { n: [0, 0, g ? -1 : 1], e: 0.14 }); } };
  const kopru = (t, o = {}) => {
    ATES.forEach(([x, z, s], i) => { if (!o.az || i < o.az) ates(x, z, s, t, i); });
    for (const [x, z, r] of [[78.1, 73.2, 0.8], [81.6, 70.6, 0.7], [76.1, 71.2, 0.6]]) vFlat('yanik', x - r, z - r, x + r, z + r, 0.03, { alpha: true, a: 0.7 });
    for (const [x, z] of [[76.7, 69.55], [82.5, 69.55]]) { vShadow(x, z, 0.5); vBB('konsolK', x, z, { s: 1.1, rot: (x < 80 ? 14 : -12) * RAD, y: -0.06, e: 0.08 }); if (hash(Math.floor(t * 7), x) > 0.55) vBB('fx_sparks' + Math.floor(t * 14) % 6, x, z + 0.05, { y: 0.35, s: 0.9, e: 1.3, alpha: true }); }
    koz(t); kapi(o.kapi || 0, o.ret);
  };
  // Işık: kırmızı alarm döner, yangın iki yandan titrer, pencereden soğuk kenar ışığı girer. Gölgeyi tek alçak paralel ışık düşürür
  const isik = (R, t, k = 1, o = {}) => {
    const a = t * 2.1, tit = 0.85 + 0.1 * Math.sin(t * 11) + 0.08 * Math.sin(t * 17.3), yan = o.yan ?? -1;
    R.amb = (o.amb || [0.25, 0.2, 0.27]).map((v) => v * k); R.harita = 0.3 * k; R.oz = 0.5; R.taban = 0.36 * (0.55 + 0.45 * k); R.gok = o.gok || 0;
    R.isik.push({ p: [CX + yan * 6, 3.4, CZ + 2.4], hedef: [CX, 0, CZ], yon: 1, renk: o.ana || '#ffb070', guc: (o.guc ?? 1.25) * k, r: 9, golge: 1 });
    R.isik.push({ p: [CX, 1.85, CZ], hedef: [CX + Math.cos(a) * 4, 0.5, CZ + Math.sin(a) * 2.6], aci: 38, yum: 0.8, renk: '#ff2c1e', guc: 5 * k * (o.alarm ?? 1), r: 9, huzme: 0.35 * (o.alarm ?? 1) });
    R.isik.push({ p: [83.6, 0.9, 70.2], renk: '#ff8a34', guc: 2.6 * tit * k, r: 6 }, { p: [75.6, 0.9, 70.2], renk: '#ff8a34', guc: 2.4 * (1.8 - tit) * k, r: 6 });
    R.isik.push({ p: [CX, 1.7, 68.3], renk: '#78a4ff', guc: 1.7 * k, r: 6 });
  };
  const ani = (R, x, y, z, renk, guc, d, h = 6) => { if (d >= 0 && guc * Math.exp(-d * h) > 0.1 && R.isik.length < 6) R.isik.push({ p: [x, y, z], renk, guc: guc * Math.exp(-d * h), r: 7 }); };
  const kpt = (s, x, z, a, b, lt, y = 1.8) => tell(s, x, z, a, b, lt, C.k, y), nnj = (s, x, z, a, b, lt, y = 1.5) => tell(s, x, z, a, b, lt, C.n, y);

  const SC = {
    /* 1 — Ninja vurur, hiçbir şey olmaz */
    vurus: { card: ['KÖPRÜ · KIRMIZI ALARM', 'NANITES'], draw(lt, t, R) {
      const K = [79.5, 71.1], H = [6.9, 7.2, 7.5, 7.76, 8.0, 8.5], ilk = H[0] - 0.25, son = H[5];
      const P = [[78.45, 70.9, 'e'], [80.55, 70.9, 'w'], [79.1, 71.5, 'n'], [80.5, 70.7, 'w'], [78.5, 70.7, 'e'], [78.55, 70.85, 'e']];
      kes(lt, [
        [0, (u) => cam(R, 79.5, 0.72, 72, lerp(3.9, 3.3, u), 5, lerp(13, 8, u))],
        [3.6, (u) => cam(R, 79.35, 1.0, 71.15, lerp(1.75, 1.55, u), -3, 166, { roll: -2 })],
        [6.3, (u) => cam(R, 79.5, 0.78, 71.2, 3.5, 3, -6)],
        [H[1] - 0.06, () => cam(R, 79.5, 0.95, 70.8, 2.2, -4, 26, { roll: 6 })],
        [H[2] - 0.06, () => cam(R, 79.4, 0.9, 71.1, 2.5, 20, -30, { roll: -7 })],
        [H[3] - 0.06, () => cam(R, 79.5, 0.95, 70.8, 1.9, -6, -24, { roll: 8 })],
        [H[4] - 0.06, () => cam(R, 79.4, 0.7, 70.8, 2.3, -9, 14, { roll: -9 })],
        [H[5] - 0.25, (u) => cam(R, 78.9, 0.72, 71.3, lerp(3.2, 3.5, u), -2, -9)],
        [10.9, (u) => cam(R, 79.9, 0.62, 71.4, lerp(2.5, 2.15, u), 1, 26, { roll: 1.5 })],
      ]);
      isik(R, t, 1, { alarm: lt > 9 ? 0.5 : 1 }); kopru(t, { az: 5 });
      const d5 = lt - son, sd = lt - 10.0;                                       // şapka en sonda, yavaşça düşer
      kap(K[0], K[1], 'n', { k: 'kptA', s: 1.2, sapka: sd < 0, t }); if (sd >= 0) { const u = clamp(sd / 0.55); serbest('it_sapka', K[0] + 0.42 * u, lerp(1.28, 0.04, u * u), K[1] + 0.3 * u, 70 * u * (1 - u) * 2, 1.1, { e: 0.15 }); }
      // Ninja belirir
      const gel = lt - 0.9; if (gel > 0 && gel < 0.5) fx('girdi', 11, gel, 0.5, 79.1, 73.4, { s: 1.5, tint: [0.5, 1.5, 0.7] });
      if (gel > 0.18 && lt < ilk) { const u = ss(6.35, ilk, lt); nin(79.1 - 0.5 * u, 73.3 - 2.1 * u, 'n', { el: 'kat', ang: lerp(150, 95, ss(5.4, 6.2, lt)), t }); }
      for (let i = 0; i < 6; i++) {
        const d = lt - H[i], son_ = i === 5; if (lt < H[i] - 0.14 || (!son_ && lt >= H[i + 1] - 0.14)) continue;
        const [x, z, yon] = P[i], it = ss(-0.12, 0.02, d) * 0.12;
        if (!son_) nin(x, z, yon, { el: 'kat', ang: lerp(-50, 128, ss(-0.1, 0.05, d)), iz: d > -0.06 && d < 0.12 ? -50 : 0, it, kal: 0.16, rot: gor(yon) === 'w' ? 8 : -8 });
        else { const g = ss(0.02, 0.24, d), kay = lerp(x, 77.35, g); nin(d < 0.02 ? x : kay, z + 0.5 * g, d < 0.1 ? 'e' : lt > 11.1 ? 'e' : 'w', { el: 'kat', ang: d < 0.1 ? 128 : lt > 11.1 ? 118 : 150, iz: d < 0.16 ? -60 : 0, kal: 0.1, rot: d < 0.1 ? -8 : 0, t, shake: lt > 11.3 ? 0.006 : 0 }); }
      }
      H.forEach((h, i) => { const d = lt - h; fx('slash', 6, d, 0.24, K[0] + 0.05, K[1], { y: 0.35, s: 1.05, a: 0.65, rot: [0, 2.3, 1.1, -0.7, 2.9, 0.2][i], tint: [0.7, 1.5, 0.8] }); burst(lt, h, K[0], 0.85, one(K[0], K[1], 0.15)[1], 16, SPARK, { v: 4, up: 2, life: 0.45, e: 1.4, size: 0.34, seed: i }); fx('kalkan', 9, d, 0.3, K[0], K[1], { y: 0.02, s: 1.35, a: 0.7, on: 0.1 }); ani(R, K[0], 1, K[1] + 0.6, '#c8ffd0', 5, d, 14); sars(R, d, 0.05 + 0.03 * (i === 5), 12); vur(R, d, i === 5 ? 0.5 : 0.12); });
      nnj('Disk nerede, Kaptan?', 79.1, 73.3, 1.7, 3.5, lt, 1.45); kpt('Cebimde. Gel, al.', K[0], K[1], 4.1, 6.15, lt, 1.58); nnj('Neden ölmüyorsun?!', 77.35, 71.35, 11.3, 13.1, lt);
    } },

    /* 2 — NANITES, EVLAT */
    nanites: { card: ['', ''], draw(lt, t, R) {
      const K = [79.5, 70.9], A = 2.3, V = 9.1, d = lt - A, buy = ss(A, A + 0.35, lt), s = lerp(1.2, KS, buy);
      kes(lt, [
        [0, (u) => cam(R, 79.5, 1.12, 70.9, lerp(1.9, 1.45, u), -5, -7)],
        [A, (u, q) => cam(R, 79.5, 0.95, 70.9, lerp(1.7, 3.0, ss(0, 0.5, q)) - 0.25 * u, -9, lerp(-7, 7, u), { roll: lerp(-4, 2, u) })],
        [5.1, (u) => cam(R, 79.3, 1.18, 71, lerp(1.9, 1.7, u), -4, 34, { roll: 2 })],
        [7.2, (u) => cam(R, 78.95, 0.86, 71.1, lerp(3.1, 2.8, u), -3, -5)],
        [V + 0.05, (u, q) => cam(R, lerp(78.2, 75.6, ss(0, 0.3, q)), 0.8, 71.4, 3.3, 2, -14, { roll: -3 })],
      ]);
      isik(R, t, lerp(1, lt > A ? 1 : 0.62, ss(0, 1, lt)), { alarm: lt < A ? 0.4 : 1 }); kopru(t, { az: 5 });
      if (lt > A) R.isik[4] = { p: [79.5, 0.4, 69.3], hedef: [79.5, 1.2, 71.4], aci: 60, yum: 0.9, renk: '#ff7a30', guc: 2.6, r: 6, huzme: 0.35 };
      const k = lt < A ? 'kptA' : d < 0.5 ? 'kptB' : d < 0.85 ? 'kptK' : 'kptC', vd = lt - V, at = ss(-0.3, -0.1, vd) * (1 - ss(-0.1, 0.04, vd));
      kap(K[0] - (lt > 7.2 ? 0.12 : 0) + at * 0.25 - ss(-0.1, 0.04, vd) * 0.35 * (1 - ss(0.3, 0.7, vd)), K[1], lt < 0.9 ? 'n' : lt < 5.1 ? 's' : lt < 7.2 ? 's' : 'w', { k, s, t, shake: d > -0.7 && d < 0.5 ? 0.012 : 0, rot: lt > 7.2 ? -7 * at + 10 * ss(-0.1, 0.04, vd) * (1 - ss(0.3, 0.7, vd)) : 0 });
      if (lt > 1.15 && lt < 1.75) { const u = (lt - 1.15) / 0.6, [a, b] = one(79.5 - 0.08, 70.9, 0.06); vGlow(a + 0.16 * u, 1.19, b, 0.16 * Math.sin(u * Math.PI), [1.6, 1.7, 2], 1); vGlow(a + 0.16 * u, 1.19, b, 0.4 * Math.sin(u * Math.PI), [0.6, 0.8, 1.2], 0.5); }        // gözlük parlar
      if (d > 0 && d < 1.3) { serbest('it_ceket', K[0] + 1.9 * d, 0.6 + 2.0 * d - 2.0 * d * d, K[1] + 0.25, d * 420, 1.15, { e: 0.2 }); }
      burst(lt, A, K[0], 0.8, K[1] + 0.1, 30, METAL, { v: 5, up: 3, life: 0.9, e: 0.7, size: 0.5 }); halka(d, K[0], 0.8, K[1] - 0.05, 2.6, [1.4, 0.6, 0.2], 0.5); duman(K[0], 0.05, K[1], d, 10, { v: 1.4 }); sars(R, d, 0.11, 4); vur(R, d, 1); if (d > 0 && d < 2.6) fx('elek', 12, d % 0.7, 0.7, K[0], K[1], { y: 0.02, s: 1.6, tint: [1.5, 0.7, 0.3], a: 0.75 });
      const g = ss(0, 0.42, vd), nx = vd < 0 ? 78.05 : lerp(78.05, 74.3, g), yere = ss(0.42, 0.62, vd); if (!(lt > 5.1 && lt < 7.2)) nin(lt < 7.2 ? 77.5 : nx, 71.4, 'e', { el: vd < 0 ? 'kat' : null, ang: 118, y: vd > 0 ? Math.sin(g * Math.PI) * 0.35 : 0, rot: vd > 0 ? 50 * g : 0, yat: vd > 0.42 ? lerp(0.55, 1, yere) : 0, t, shake: lt > A && lt < A + 1.5 ? 0.01 : 0 });
      if (vd > 0) { serbest('it_kat', lerp(77.9, 75.9, g), 0.03 + Math.sin(g * Math.PI) * 0.9, 72.1, 500 * g, 0.95); fx('punch', 5, vd, 0.3, 78.2, 71.3, { y: 0.45, s: 1.1 }); fx('smash', 3, vd - 0.4, 0.3, 74.3, 71.4, { y: 0, s: 0.9, a: 0.5 }); burst(lt, V + 0.42, 74.4, 0.5, 71.5, 26, SPARK, { v: 4.5, up: 2.6, life: 0.7, e: 1.3 }); duman(74.3, 0.1, 71.4, vd - 0.42, 8); ani(R, 78, 1, 72, '#ffd0a0', 6, vd); }
      sars(R, vd, 0.09, 6); sars(R, vd - 0.42, 0.12, 5); vur(R, vd, 0.7); vur(R, vd - 0.42, 0.5);
      kpt('Fiziksel darbeye karşı sertleşirler.', 79.5, 70.9, 5.25, 7.1, lt, 1.82); kpt('Bana zarar veremezsin.', 79.4, 70.9, 7.35, 9.0, lt, 1.82);
    } },

    /* 3 — "Top oynardım": kaptan ninjayı kaleye gönderir */
    top: { card: ['', ''], draw(lt, t, R) {
      const V = 9.55, vd = lt - V, yn = [75.15, 72.1], kx = lt < 2.6 ? lerp(79, 76.9, ss(0, 2.5, lt)) : lt < 8.5 ? 76.9 : lt < 9.0 ? lerp(76.9, 74.2, 0) : 76.9;
      const geri = ss(8.0, 8.7, lt), kos = ss(8.95, V, lt), X = lt < 8 ? kx : lerp(lerp(76.9, 78.6, geri), 75.75, kos);
      const uc = clamp(vd / 0.85), nx = vd < 0 ? yn[0] : lerp(yn[0], 85.2, 0), dusus = ss(1.25, 1.6, vd);
      // Vuruşun yönü: ninja batıdaki enkazdan doğuya, bütün köprü boyunca uçar; kaptan onun batısına geçer
      const KX = lt < 8 ? kx : lerp(lerp(76.9, 73.2, geri), 74.55, kos), ux = vd < 0 ? yn[0] : lerp(yn[0], 85.0, uc), uy = vd < 0 ? 0 : vd < 0.85 ? 0.15 + Math.sin(uc * Math.PI * 0.72) * 0.85 : lerp(0.72, 0, dusus * dusus);
      kes(lt, [
        [0, (u) => cam(R, lerp(77.6, 76.5, u), 0.66, 72, 3.1, 1, lerp(-24, -12, u), { roll: -2 })],
        [2.7, (u) => cam(R, 76.75, 1.2, 72.1, lerp(1.9, 1.7, u), -7, -16, { roll: 3 })],
        [4.75, (u) => cam(R, 75.3, 0.4, 72.1, lerp(1.75, 1.6, u), 12, 18, { roll: -4 })],
        [6.25, (u) => cam(R, 76.6, 1.05, 72.1, lerp(2.3, 2.0, u), -9, -6, { roll: -3 })],
        [8.0, (u) => cam(R, 74.8, 0.72, 72.1, lerp(3.3, 2.9, u), -5, 10)],
        [V + 0.08, (u, q) => cam(R, q < 0.85 ? ux - 0.25 : 84.4, q < 0.85 ? 0.95 : 0.72, 72, 3.1, -2, lerp(8, -10, clamp(q / 0.9)), { roll: q < 0.85 ? 7 : -3 })],
      ]);
      isik(R, t, 1, { yan: 1 }); kopru(t);
      kap(KX, 72.05, lt < 8.05 ? 'w' : 'e', { t, rot: vd > -0.12 && vd < 0.35 ? 16 : kos > 0.05 && kos < 1 ? -8 : 0, y: kos > 0 && kos < 1 ? 0 : 0 });
      const kalk = ss(4.0, 4.7, lt);
      if (vd < 0) nin(yn[0], yn[1], 'e', { yat: lerp(1, 0.42, kalk), t, shake: 0.004 }); else nin(ux, 72.1, 'w', { y: uy, rot: vd < 0.85 ? -vd * 900 : 0, yat: vd > 0.85 ? lerp(0.25, 1, dusus) : 0, t });
      fx('kick', 4, vd, 0.3, 75.1, 72.1, { y: 0.2, s: 1.2 }); burst(lt, V, 75.2, 0.4, 72.25, 22, SPARK, { v: 5, dir: 0.8, up: 2.6, e: 1.3 }); halka(vd, 75.1, 0.5, 72.1, 1.6, [1.4, 1.1, 0.7], 0.3);
      if (vd > 0 && vd < 0.85) for (let i = 1; i < 7; i++) { const q = clamp((vd - i * 0.035) / 0.85); vBB('ninja_w0', lerp(yn[0], 85, q), 72.06, { s: NS, y: 0.15 + Math.sin(q * Math.PI * 0.72) * 0.85, rot: -(vd - i * 0.035) * 900 * RAD, a: 0.3 - i * 0.04, alpha: true, e: 0.6 }); }
      const c = vd - 0.85; fx('smash', 3, c, 0.34, 85.1, 72.1, { y: 0.3, s: 0.9, a: 0.5 }); burst(lt, V + 0.85, 85, 0.9, 72.2, 30, [...SPARK, [0.6, 0.8, 1]], { v: 5, dir: -0.6, up: 2.4, e: 1.2 }); duman(85, 0.4, 72, c, 9); sars(R, vd, 0.08, 7); sars(R, c, 0.15, 4.5); vur(R, vd, 0.6); vur(R, c, 0.9); ani(R, 84, 1, 72.4, '#ffd8a0', 7, c);
      kpt('Akademide top oynardım, biliyor musun?', 76.9, 72.05, 2.85, 4.7, lt, 1.84); nnj('Torpilli çocuk takımında mı?', 75.2, 72.1, 4.85, 6.2, lt, 0.95); kpt('Lavaland liginde! Kaptan olmasam profesyoneldim!', 76.9, 72.05, 6.35, 8.3, lt, 1.84);
    } },

    /* 4 — "Üstüme mi geliyorsun?": iki dev gölge, ağır adımlar */
    jojo: { card: ['', ''], draw(lt, t, R) {
      const z = 72.2, adim = (a, b) => { const u = clamp((lt - a) / (b - a)), n = Math.round((b - a) / 0.62), q = u * n, i = Math.floor(q); return Math.min(1, (i + ss(0, 0.62, q - i)) / n); };
      const nx = lerp(83.6, 80.15, adim(5.2, 12.6)), kx = lerp(75.5, 78.65, adim(8.6, 12.6));
      kes(lt, [
        [0, (u) => cam(R, 83.5, 0.62, 72.1, lerp(2.3, 1.9, u), -2, 20, { roll: 3 })],
        [1.9, (u) => cam(R, 75.6, 1.2, 72.2, lerp(2.0, 1.75, u), -8, -24, { roll: -5 })],
        [5.1, (u) => cam(R, lerp(79.5, 79.5, u), 0.92, 73, lerp(4.2, 4.0, u), 2, 180)],
        [7.1, (u) => cam(R, nx, 1.02, 72.2, lerp(1.6, 1.4, u), -4, 24, { roll: 5 })],
        [9.0, (u) => cam(R, kx, 1.24, 72.2, lerp(1.8, 1.6, u), -7, -22, { roll: -5 })],
        [11.0, (u) => cam(R, 79.5, 0.85, 72.9, lerp(3.9, 2.9, u), 0, 180, { roll: lerp(0, -3, u) })],
      ]);
      const gen = lt > 5.1 && lt < 7.1 || lt > 11;
      R.amb = [0.3, 0.16, 0.4]; R.harita = 0.12; R.oz = 0.5; R.taban = 0.34;
      if (gen) R.isik.push({ p: [79.5, 0.12, 68.9], hedef: [79.5, 0.95, 75], aci: 72, yum: 0.5, renk: '#ffc23a', guc: 24, r: 16, golge: 1 }, { p: [79.5, 1.7, 73.8], renk: '#9a3cff', guc: 2.2, r: 6 });      // ışık yerde, iki oyuncunun önünde: gölgeler duvarda devleşir
      else R.isik.push({ p: [79.5, 2.6, 76], hedef: [79.5, 0.3, 71.5], yon: 1, renk: '#ffcf4a', guc: 1.6, r: 9, golge: 1 }, { p: [CX, 1.2, 69], renk: '#a040ff', guc: 4.4, r: 8, huzme: 0.3 });
      R.isik.push({ p: [85.3, 0.8, 72.6], renk: '#ff5aa0', guc: 2, r: 5 }, { p: [73.8, 0.8, 73], renk: '#7a50ff', guc: 2.4, r: 5 });
      kopru(t, { az: gen ? 2 : 7 });
      if (!(lt > 1.9 && lt < 5.1)) nin(nx, z, 'w', { el: 'kat', ang: 142, yat: lt < 0.9 ? 1 - ss(0.25, 0.85, lt) : 0, t });
      if (lt > 1.9 && !(lt > 7.1 && lt < 9.0)) kap(kx, z - 0.02, 'e', { t });
      kpt('Oo? Üstüme mi geliyorsun?', kx, z, 2.1, 3.55, lt, 1.84); kpt('Kaçmak yerine bana mı yürüyorsun?', kx, z, 3.65, 5.05, lt, 1.84);
      nnj('Yaklaşmadan seni kesemem.', nx, z, 7.2, 8.95, lt, 1.46); kpt('O zaman istediğin kadar yaklaş.', kx, z, 9.15, 10.95, lt, 1.84);
    } },

    /* 5 — Yağmur gibi darbe, kırılan kılıç, Giga Chad */
    kirik: { card: ['', ''], draw(lt, t, R) {
      const N = 11, B = 2.55, G = 4.3, CH = 6.3, d = lt - B, agir = lt < B - 0.35 ? lt : 0, K = [78.75, 71.9], n0 = [80.05, 72];
      const i = Math.floor(lt / 0.2), v = (lt % 0.2) / 0.2, chad = lt >= CH;
      kes(lt, [
        [0, (u, q) => cam(R, 79.35, 0.92, 71.95, 2.5, 1, [-8, 20, -28, 12][Math.floor(q / 0.55) % 4], { roll: [3, -6, 7, -4][Math.floor(q / 0.55) % 4] })],
        [B - 0.4, (u) => cam(R, 79.3, 1.1, 71.95, lerp(1.9, 1.35, u), -6, lerp(-12, 10, u), { roll: lerp(-3, 4, u) })],
        [G, (u) => cam(R, 80.2, 1.02, 72, lerp(1.65, 1.4, u), 2, 22, { roll: -3 })],
        [CH, (u) => cam(R, 78.72, 1.28, 71.9, lerp(1.75, 1.18, ss(0, 1, u)), -9, lerp(-5, 7, u), { roll: 2 })],
      ]);
      isik(R, t, 1); if (!chad) kopru(t);
      if (lt < B - 0.4) {
        nin(n0[0] + (i % 2 ? 0.1 : -0.12), 72 + 0.16 * (i % 3 - 1), 'w', { el: 'kat', ang: lerp([-50, 140][i % 2], [135, -20][i % 2], ss(0, 0.5, v)), iz: v < 0.6 ? [-50, 140][i % 2] : 0, kal: 0.14, it: 0.1, rot: 8 });
        kap(K[0] + 0.05 * (i % 2), K[1], 'e', { t, rot: (i % 2 ? 4 : -4) });
        for (let j = 0; j < N; j++) { const q = lt - j * 0.2 - 0.06; fx('slash', 6, q, 0.2, 79.3, 71.95, { y: 0.1 + 0.3 * hash(j, 1), s: 1.5, rot: hash(j, 2) * 6.28, tint: [0.7, 1.5, 0.8] }); burst(lt, j * 0.2 + 0.06, 79.3, 0.6 + 0.5 * hash(j, 3), 72.1, 9, SPARK, { v: 4, life: 0.4, e: 1.4, size: 0.32, seed: j }); sars(R, q, 0.035, 14); ani(R, 79.3, 1, 72.5, '#e8ffd0', 3.5, q, 16); }
      } else {
        const hav = clamp((lt - B + 0.4) / 0.4), kir = d >= 0;
        kap(K[0], K[1], 'e', { t, rot: kir ? 0 : 3 * hav, beyaz: d >= 0 && d < 0.05 }); if (!chad) nin(n0[0] - 0.1 * hav, 72, 'w', { el: kir ? 'katS' : 'kat', ang: lerp(-75, 62, kir ? 1 : ss(0.55, 1, hav)), iz: !kir && hav > 0.55 ? -75 : 0, kal: 0.2, it: 0.08, t, shake: kir ? 0.006 : 0, rot: kir ? 0 : 10 });
        if (kir) { const u = d * 0.42, uy = d < 1.75; if (uy) serbest('it_katU', 79.25 + 0.5 * u, 1.1 + 1.25 * u - 1.3 * u * u, 72.2, 900 * u, 0.95, { e: 0.6 }); burst(lt, B, 79.25, 1.1, 72.15, 34, [...SPARK, [0.5, 1.5, 0.6]], { v: 3.2, up: 1.9, g: 2.2, life: 1.5, e: 1.5, size: 0.4 }); halka(d, 79.25, 1.1, 72.1, 1.7, [1.3, 1.6, 1.1], 0.35); }
        sars(R, d, 0.12, 6); vur(R, d, 1); ani(R, 79.3, 1.2, 72.6, '#f0ffd8', 8, d, 3);
      }
      if (chad) { const q = lt - CH; R.gri = 1; R.isik.length = 0; R.amb = [0.1, 0.1, 0.1]; R.harita = 0; R.taban = 0.2; R.oz = 0.2; R.isik.push({ p: [81.4, 2.3, 73.2], hedef: [78.7, 1.1, 71.9], aci: 40, yum: 0.7, renk: '#ffffff', guc: 5, r: 8, huzme: 0.4 }, { p: [77.9, 1.9, 69.6], renk: '#ffffff', guc: 2, r: 4 }); for (let p = 0; p < 4.9; p += 0.5) { R.punch = Math.max(R.punch, (p % 2 ? 0.03 : 0.05) * Math.exp(-Math.max(0, q - p) * 11) * (q >= p)); } const u = clamp((q - 1.5) / 0.55); if (u > 0 && u < 1) { const [a, b] = one(78.88, 71.9, 0.08); vGlow(a, 1.17, b, 0.13 * Math.sin(u * Math.PI), [2, 2, 2], 1); vGlow(a, 1.17, b, 0.34 * Math.sin(u * Math.PI), [1, 1, 1], 0.4); } }
      else if (lt > G) { R.tint = [1.05, 1, 0.95]; }
    } },

    /* 6 — Nutuk: boğazından tutup kaldırır, bayrak gibi aydınlatılır */
    nutuk: { card: ['', ''], draw(lt, t, R) {
      const K = [80.15, 71.5], h = ss(0.2, 0.7, lt), YY = 0.44 * h, cosku = ss(2, 11, lt);
      kes(lt, [
        [0, (u) => cam(R, 79.7, 0.9, 71.5, lerp(2.9, 2.6, u), -2, -12)],
        [2.0, (u) => cam(R, 80.15, 1.28, 71.5, lerp(1.75, 1.5, u), -8, -30, { roll: 2 })],
        [4.0, (u) => cam(R, 79.85, 0.86, 71.5, lerp(3.5, 2.7, u), -10, lerp(-38, -4, u), { roll: -2 })],
        [7.1, (u) => cam(R, 80.05, 1.2, 71.5, lerp(2.2, 1.8, u), -10, lerp(34, 16, u), { roll: 4 })],
        [9.9, (u, q) => cam(R, 80.15, 1.24, 71.5, [2.3, 1.8, 1.35][Math.min(2, Math.floor(q / 0.95))], -9, [-16, 14, -4][Math.min(2, Math.floor(q / 0.95))], { roll: [-3, 4, 0][Math.min(2, Math.floor(q / 0.95))] })],
        [12.9, (u) => cam(R, 79.45, 1.16, 71.5, lerp(1.6, 1.5, u), 2, 20)],
        [14.6, (u) => cam(R, 80.15, 1.34, 71.5, lerp(1.2, 1.02, u), -6, -14)],
        [16.7, (u) => cam(R, 79.7, 1.02, 71.5, lerp(2.3, 1.9, u), -3, lerp(10, -4, u))],
      ]);
      isik(R, t, 1, { alarm: 0.35, guc: 0.9, amb: [0.24, 0.19, 0.22] });
      R.isik[4] = { p: [79.9, 0.5, 68.6], hedef: [79.9, 1.25, 72], aci: 58, yum: 0.9, renk: '#ffc050', guc: lerp(2.2, 4, cosku) * (lt > 12.9 ? 0.6 : 1), r: 8, huzme: lerp(0.25, 0.5, cosku) * (lt > 12.9 ? 0.4 : 1) };
      kopru(t); if (lt > 4 && lt < 12.9) koz(t * 1.6, 40);
      const jest = lt > 4 && lt < 12.9 ? Math.sin(t * 5.2) * 2.2 : 0;
      kap(K[0], K[1], 'w', { t, rot: jest }); if (!(lt > 2 && lt < 4) && !(lt > 14.6 && lt < 16.7)) nin(K[0] - 0.62, K[1] + 0.06, 'e', { y: YY, rot: 6 + Math.sin(t * 7) * 2.5, t, shake: 0.006 });
      sars(R, lt - 0.45, 0.04, 8);
      kpt('Bir hayalim var.', K[0], K[1], 2.15, 3.85, lt, 1.84); kpt('Herkesin kendi all access kartı olduğu bir istasyon!', K[0], K[1], 4.2, 7.0, lt, 1.84);
      kpt('Kapının insana açıldığı, insanın kapıya yalvarmadığı!', K[0], K[1], 7.25, 9.8, lt, 1.84);
      kpt('Form yok!', K[0], K[1], 9.95, 10.83, lt, 1.84); kpt('Sıra yok!', K[0], K[1], 10.9, 11.78, lt, 1.84); kpt('Personel Müdürü yok!', K[0], K[1], 11.85, 12.85, lt, 1.84);
      nnj('Ne... saçmalıyorsun sen?', K[0] - 0.62, K[1], 13.05, 14.55, lt, 1.9); kpt('Yedek. Kimlik. Evlat.', K[0], K[1], 14.8, 16.6, lt, 1.84);
      nnj('Yanılmışım. Açgözlü değilsin.', K[0] - 0.62, K[1], 16.85, 18.15, lt, 1.94); nnj('Kafayı yemişsin!', K[0] - 0.62, K[1], 18.25, 19.55, lt, 1.94);
    } },

    /* 7 — Yumruk inerken film biter; kaptan jeneriği yumruklar */
    jenerik: { card: ['', ''], draw(lt, t, R) {
      const D = 1.25, BT = 7.1, don = lt >= D && lt < BT, zt = T0.jenerik + (lt < D ? lt : lt < BT ? D : lt - BT + D), g = lt < BT ? 0 : lt - BT, V = BT + 0.12, vd = lt - V, K = [80.15, 71.5];
      kes(lt, [
        [0, (u) => cam(R, 79.8, 1.0, 71.5, lerp(2.5, 2.05, ss(0, 1, clamp(lt / D))), -7, lerp(-20, -10, clamp(lt / D)), { roll: -4 })],
        [D, () => cam(R, 79.8, 1.0, 71.5, 2.05, -7, -10, { roll: -4 })],
        [4.55, (u, q) => cam(R, 79.8, lerp(1.0, 1.06, ss(0, 0.5, q)), 71.5, 2.05, lerp(-7, -4, ss(0, 0.5, q)), -10, { roll: lerp(-4, 0, ss(0, 0.5, q)) })],
        [BT, (u, q) => cam(R, 79.5, lerp(1, 0.55, ss(0.1, 0.4, q)), 71.7, lerp(2.1, 2.9, ss(0.1, 0.5, q)), lerp(-6, 12, ss(0.1, 0.4, q)), 8, { roll: 5 })],
        [BT + 1.3, (u) => cam(R, 79.9, 1.15, 71.8, lerp(2.2, 1.9, u), -13, -18, { roll: -3 })],
      ]);
      isik(R, zt, 1, { guc: 1.1, alarm: 0.6 }); R.isik[4] = { p: [79.9, 0.5, 68.6], hedef: [79.9, 1.25, 72], aci: 58, yum: 0.9, renk: '#ffc050', guc: 5, r: 8, huzme: 0.45 }; kopru(zt);
      const uyan = lt > 4.5 && lt < BT, yum = ss(5.95, 6.1, lt) * (1 - ss(6.35, 6.7, lt)), hz = ss(0.15, 1.1, lt);
      // Donmuş karede yalnız kaptan kıpırdar: önce gözü jeneriğe kayar, sonra bütün gövdesi döner
      const yon = lt > 4.75 && lt < 6.85 ? 's' : 'w', [ka, kb] = one(K[0], K[1], yum * 0.75);
      if (vd < 0) kap(lt < BT && !uyan ? K[0] + 0.1 * hz : ka, kb, yon, { t: zt, rot: yon === 'w' ? -9 * hz : 0, s: KS * (1 + 0.1 * yum), golgesiz: yum > 0 }); else kap(K[0] - 0.1 - 0.1 * ss(0, 0.1, vd) * (1 - ss(0.5, 0.9, vd)), K[1] + 0.1, 'w', { t, rot: 14 * (1 - ss(0.4, 0.9, vd)) });
      if (vd < 0) nin(K[0] - 0.62, K[1] + 0.06, 'e', { y: 0.44, rot: 6, t: zt }); else { const u = clamp(vd / 0.16); nin(lerp(K[0] - 0.62, 79.15, u), 71.9, 'e', { y: lerp(0.44, 0, u), yat: lerp(0.3, 1, u), t, shake: vd > 1 ? 0.004 : 0 }); }
      if (don) { R.gri = 0.35 * (1 - ss(4.5, 4.8, lt)); R.tint = [1, 0.96, 0.86]; }
      if (vd > 0.1) { const r = 1.15 * ss(0.14, 0.3, vd); vFlat('cokuk', 79.15 - r, 71.95 - r, 79.15 + r, 71.95 + r, 0.05, { alpha: true, a: 0.9 }); }
      const c = vd - 0.16; fx('smash', 3, c, 0.35, 79.15, 71.9, { y: 0, s: 1, a: 0.5 });  burst(lt, V + 0.16, 79.15, 0.2, 72.1, 40, [[0.5, 0.48, 0.5], [0.3, 0.3, 0.34], ...SPARK], { v: 5.5, up: 3.6, life: 1.1, e: 0.7, size: 0.6 }); duman(79.15, 0.05, 72, c, 12, { v: 1.6 }); sars(R, c, 0.16, 3.5); vur(R, c, 1); ani(R, 79.2, 0.8, 72.5, '#ffb060', 4, c, 4); sars(R, lt - 6.08, 0.14, 5); vur(R, lt - 6.08, 0.9);
      kpt('Daha bitmedi!', K[0], K[1], 5.0, 5.95, lt, 1.9); kpt('Koca bir omlet yapıyorum evlat!', K[0], K[1], BT + 1.35, BT + 2.95, lt, 1.84); kpt('Her yumurtaya üzülemem!', K[0], K[1], BT + 3.05, BT + 4.45, lt, 1.84);
    } },

    /* 8 — Ian: kapıda bir köpek, ağzında kaptanın kendi kılıcı */
    ian: { card: ['', ''], draw(lt, t, R) {
      const AC = 0.5, at = 5.25, ya = 6.55, d = lt - at, u = clamp(d / (ya - at)), K = [80.6, 71.4], kapk = ss(AC, AC + 0.45, lt) * (1 - ss(3.2, 3.6, lt));
      const ix = 79.5, iz = lerp(77.5, 73.9, ss(1.3, 2.9, lt)), yakala = lt > ya;
      kes(lt, [
        [0, (u) => cam(R, 79.5, 0.5, 75, lerp(3.2, 1.9, ss(0.2, 1, u)), 2, 180)],
        [2.9, (u) => cam(R, 80.4, 1.2, 71.6, lerp(2.0, 1.8, u), -5, 10, { roll: 2 })],
        [4.9, (u, q) => cam(R, lerp(79.5, 78.6, ss(0.3, 1.6, q)), lerp(0.4, 1.0, ss(0.2, 0.8, q)), lerp(73.8, 72, ss(0.3, 1.6, q)), 2.1, 0, lerp(200, 155, ss(0, 1.6, q)), { roll: 3 })],
        [ya + 0.05, (u) => cam(R, 78.5, 0.95, 71.9, lerp(1.75, 2.15, u), -8, lerp(-26, -8, u), { roll: -3 })],
      ]);
      isik(R, t, 1, { alarm: 0.5, amb: [0.3, 0.27, 0.36] }); if (lt < 2.9 || (lt > 4.9 && !yakala)) R.isik[5] = { p: [79.5, 1.8, 73.6], hedef: [79.5, 0.3, 75.4], aci: 62, yum: 0.9, renk: '#a8c0ff', guc: 1.8, r: 5 }; R.isik[4] = lt < 4.9 ? { p: [79.5, 1.0, 79.3], hedef: [79.5, 0.25, 73.5], aci: 30, yum: 0.6, renk: '#dfeaff', guc: 9 * kapk, r: 9, golge: 1, huzme: 0.8 * kapk } : { p: [78.5, 1.9, 70.4], hedef: [78.5, 0.6, 72], aci: 40, yum: 0.8, renk: '#cfe0ff', guc: yakala ? 3 : 1.6, r: 6, huzme: yakala ? 0.35 : 0.2 };
      kopru(t, { kapi: kapk });
      const [ia, ib] = one(ix, iz, 0.06), yd = lt > 4.9 ? 'w' : 'n'; vShadow(ix, iz, 0.3, 0.55); vBB('ian_' + gor(yd) + '0', ix, iz, { s: 1, y: Math.abs(Math.sin(clamp(d / 0.2) * Math.PI)) * 0.06, e: 0.2 });
      if (d < 0) { const yan = gor(yd); if (yan === 'e' || yan === 'w') drawItem('sabre', ia + 0.02, 0.36, ib, 90, yan === 'e' ? 1 : -1, { dx: yan === 'e' ? 0.1 : -0.1 }); else serbest('it_sabre', ia, -0.12, ib, -45, 0.95); }
      else if (!yakala) { serbest('it_sabre', lerp(ix, 78.45, u), 0.35 + 1.35 * Math.sin(u * Math.PI * 0.82), lerp(iz, 72, u), 1080 * u, 1, { e: 0.6 }); }
      kap(K[0], K[1], lt < 3.6 ? 'w' : 's', { t });
      const yk = ss(5.5, 6.2, lt); nin(78.5, 72, lt > 4.9 && !yakala ? 's' : yakala ? 'e' : 'e', { yat: 1 - yk, el: yakala ? 'sabre' : null, ang: yakala ? lerp(-30, 52, ss(ya + 0.15, ya + 0.6, lt)) : 0, kal: yakala ? 0.14 : 0, t });
      const q = lt - ya; burst(lt, ya, 78.7, 0.9, 72.1, 14, SPARK, { v: 2.6, e: 1.3 }); halka(q, 78.7, 0.9, 71.95, 1.3, [1.1, 1.3, 1.8], 0.4); vur(R, q, 0.5); sars(R, q, 0.03, 9);
      if (lt > 0.9 && lt < 1.5) R.flash = Math.max(R.flash, 0.05);
      tell('Hav.', ix, iz, 2.0, 2.85, lt, '#ffc88a', 0.75); kpt('Ian?', K[0], K[1], 2.95, 3.6, lt, 1.84); kpt('...O benim kılıcım.', K[0], K[1], 3.65, 4.9, lt, 1.84); nnj('İyi çocuk.', 78.5, 72, 7.15, 8.5, lt, 1.5);
    } },

    /* 9 — Son hamle: zaman durur, nanites kesilir, kalp sökülür */
    kalp: { card: ['', ''], draw(lt, t, R) {
      const C0 = 1.5, BL = 3.9, KS_ = [1.7, 1.95, 2.2, 2.42, 2.62, 2.8, 2.96, 3.1, 3.24, 3.38], EL = 5.0, CK = 6.3, EZ = 9.0, K = [80.1, 71.6], n0 = [79.25, 71.72];
      const mod = ss(C0 - 0.2, C0, lt) * (1 - ss(BL - 0.1, BL, lt)), ck = lt - CK, el = lt - EL, kay = ss(0.35, C0 - 0.15, lt), ez = lt - EZ, dus = ss(10.0, 10.55, lt), olu = lt > 10.5;
      kes(lt, [
        [0, (u) => cam(R, 79.5, 0.75, 71.7, lerp(3.4, 2.6, u), 0, lerp(-4, 4, u))],
        [C0 - 0.1, (u) => cam(R, 79.75, 0.95, 71.65, lerp(2.3, 2.0, u), -3, lerp(-14, 16, u), { roll: lerp(-5, 6, u) })],
        [BL, (u) => cam(R, 79.85, 0.9, 71.65, lerp(2.6, 2.4, u), -2, -8, { roll: -2 })],
        [EL - 0.1, (u) => cam(R, 79.75, 0.95, 71.65, lerp(1.45, 1.25, u), -2, 14, { roll: 3 })],
        [CK, (u, q) => cam(R, 79.55, lerp(1.0, 1.22, ss(0, 0.4, q)), 71.65, lerp(1.9, 2.75, ss(0, 0.7, q)) - 0.25 * u, -11, lerp(-16, -4, u), { roll: -3 })],
        [EZ - 0.35, (u) => cam(R, 79.25, 1.5, 71.72, lerp(1.25, 1.1, u), -5, 6)],
        [9.9, (u) => cam(R, 79.7, 0.6, 71.8, lerp(2.7, 2.5, u), 4, -6)],
        [11.0, (u) => cam(R, 80.35, 0.36, 71.75, lerp(1.7, 1.45, u), 20, -20, { roll: 4 })],
      ]);
      isik(R, t, lerp(1, 0.25, mod) * (ck > 0 ? 0.7 : 1), { alarm: mod > 0.1 ? 0.1 : 0.6, yan: 1 });
      if (ck > 0) R.isik[4] = { p: [79.3, 1.9, 69.6], hedef: [79.3, 1.0, 71.8], aci: 44, yum: 0.8, renk: '#ff6a40', guc: 6 * (1 - ss(EZ, EZ + 0.6, lt) * 0.8), r: 6, huzme: 0.8 };
      if (mod > 0) { R.tint = [lerp(1, 0.45, mod), lerp(1, 0.85, mod), lerp(1, 1.7, mod)]; R.isik[0].renk = '#8fc4ff'; }
      kopru(mod > 0.5 ? T0.kalp + C0 : t, { az: 6 });
      // Nanites dökülür: her kesikte gövdeden metal kırıkları ağır çekimde ayrılır
      const kk = lt < BL ? 'kptC' : lt < EL + 0.1 ? 'kptK' : 'kptY', X = lt < C0 - 0.15 ? lerp(81.5, K[0], kay) : K[0];
      kap(X, K[1], 'w', { k: kk, t, rot: lt < C0 ? 7 * kay : dus && !olu ? 0 : 0, yat: dus ? -dus : 0, shake: lt > BL && lt < 10 ? 0.008 : 0, s: lerp(KS, 1.24, ss(9.1, 9.8, lt)) });
      const NX = lt < C0 - 0.15 ? lerp(77.6, n0[0], kay) : lt < BL ? n0[0] + 0.25 * Math.sin(lt * 9) : n0[0] + (el > 0 && ck < 0 ? 0.16 : 0), sonK = KS_.findLast((k) => lt >= k - 0.05), kd = sonK ? lt - sonK : 1, ki = KS_.indexOf(sonK);
      nin(NX, n0[1], 'e', { el: 'sabre', ang: lt < C0 ? 110 : lt < BL ? lerp([-60, 150][ki & 1] ?? -60, [140, -30][ki & 1] ?? 140, ss(0, 0.12, kd)) : 150, iz: lt > C0 && lt < BL && kd < 0.14 ? [-60, 150][ki & 1] : 0, kal: lt > C0 && lt < BL ? 0.16 : 0, rot: lt > BL && ck < 0 ? 0 : 0, t });
      KS_.forEach((k, i) => { const q = lt - k; if (q > 0 && q < 0.2) { const [a, b] = one(K[0] - 0.1, K[1], 0.2); vBB('fx_yuksek0', a, b, { y: 0.1 + 0.9 * hash(i, 4), s: 2.6, rot: (hash(i, 9) - 0.5) * 3, e: 1.8, alpha: true, a: 1 - q / 0.2, tint: [0.9, 1.3, 1.9] }); } burst(lt, k, K[0], 0.5 + 0.7 * hash(i, 3), K[1] + 0.15, 7, METAL, { v: 1.6, up: 0.7, g: 0.5, life: 1.7, e: 0.8, size: 0.5, seed: i }); sars(R, q, 0.02, 14); });
      vur(R, lt - BL, 1); sars(R, lt - BL, 0.1, 5); burst(lt, BL, K[0], 0.8, K[1] + 0.15, 50, METAL, { v: 5.5, up: 2.8, life: 1.1, e: 0.8, size: 0.6 });
      // El göğsün içinde, sonra kalp havada
      fx('punch', 5, el, 0.25, K[0] - 0.2, K[1], { y: 0.45, s: 1.2, tint: [1.4, 0.3, 0.3] }); burst(lt, EL, K[0] - 0.1, 0.85, K[1] + 0.15, 16, KAN, { v: 2.4, dir: -0.6, life: 0.8, e: 0.25, size: 0.45 }); vur(R, el, 0.4); sars(R, el, 0.05, 8);
      if (ck > 0) { const k = ss(0, 0.35, ck), hy = lerp(0.78, 1.5, k) + 0.012 * Math.sin(t * 9), hx = lerp(K[0] - 0.25, NX + 0.06, k), [a, b] = one(hx, n0[1], 0.1), at = (t * 1.5) % 1 < 0.25 ? 1.12 : 1; burst(lt, CK, K[0] - 0.2, 0.85, K[1] + 0.15, 34, KAN, { v: 3.6, dir: -0.5, up: 2.6, life: 1.0, e: 0.25, size: 0.55 }); vur(R, ck, 0.7); sars(R, ck, 0.08, 6);
        if (ez < 0) { vGlow(a, hy + 0.14, b - 0.01, 0.5 * at, [1.6, 0.4, 0.15], 0.75); vBB('kalp' + Math.floor(t * 6) % 3, a, b, { y: hy, s: 1.05 * at, e: 0.6 }); for (let i = 0; i < 5; i++) { const u = (ck * 0.9 + i / 5) % 1; vBB('px', a + (hash(i, 2) - 0.5) * 0.16, b, { y: hy - u * u * 1.1, s: 0.16, tint: KAN[i % 2], e: 0.2 }); } }
        burst(lt, EZ, a, 1.62, b, 46, [...KAN, ...METAL], { v: 4, up: 2.2, life: 1.1, e: 0.7, size: 0.5 }); halka(ez, a, 1.6, b, 1.6, [1.6, 0.5, 0.2], 0.4); vur(R, ez, 0.8); sars(R, ez, 0.09, 6); }
      const yr = ss(10.4, 12.8, lt); if (yr > 0) vFlat('kan1', 80.2 - 0.7 * yr, 71.75 - 0.55 * yr, 80.2 + 0.7 * yr, 71.75 + 0.55 * yr, 0.05, { alpha: true, a: 0.85 }); sars(R, lt - 10.5, 0.08, 6); duman(80.2, 0.05, 71.8, lt - 10.5, 6);
      kpt('Nanites...', K[0], K[1], 7.0, 8.5, lt, 1.84); kpt('Evlat... kart...', 80.3, 71.75, 11.2, 12.3, lt, 0.72); kpt('...sol cebimde.', 80.3, 71.75, 12.4, 13.7, lt, 0.72);
    } },

    /* 10 — Kapı açılmaz. Kaptan haklıydı */
    kapi: { card: ['', ''], draw(lt, t, R) {
      const P = glide(lt, [[0, 79.3, 72.2, 's'], [1.5, 79.45, 75.35, 's'], [5.0, 79.45, 75.35, 's'], [5.05, 79.45, 75.35, 'n'], [6.3, 79.9, 72.5, 'n'], [7.7, 79.9, 72.5, 'n'], [7.75, 79.9, 72.5, 's'], [8.9, 79.45, 75.35, 's'], [10.7, 79.45, 75.35, 's'], [12.2, 79.5, 78.0, 's']]);
      const R1 = 1.9, R2 = 3.0, ret = (lt > R1 && lt < R1 + 0.55) || (lt > R2 && lt < R2 + 0.55), AC = 9.35, ka = ss(AC, AC + 0.45, lt), al = 6.9;
      kes(lt, [
        [0, (u) => cam(R, 79.5, 0.72, lerp(73.8, 75, ss(0, 0.6, u)), 2.4, 3, 180)],
        [3.75, (u) => cam(R, 79.45, 1.0, 75.2, lerp(1.5, 1.35, u), 0, 8)],
        [5.15, (u) => cam(R, 79.9, 0.6, 72.2, lerp(2.9, 2.6, u), 6, -10)],
        [7.75, (u, q) => cam(R, 79.5, 0.78, 75, lerp(2.7, 2.3, ss(0, 4, q)), 3, 180)],
      ]);
      const sak = ss(0, 1.5, lt); isik(R, t, lerp(1, 0.9, sak), { alarm: 0.5, ana: '#9fb6e0', guc: 1.1, amb: [0.32, 0.33, 0.44] }); R.isik[5] = { p: [79.5, 1.8, 74.2], hedef: [79.5, 0.4, 75.6], aci: 62, yum: 0.9, renk: ret ? '#ff3a2a' : '#a8c0ff', guc: 2.2, r: 5 }; if (ret) R.isik[4] = { p: [79.5, 1.2, 75.4], renk: '#ff2a1c', guc: 4, r: 4 }; else if (ka > 0) R.isik[4] = { p: [79.5, 1.1, 79.2], hedef: [79.5, 0.2, 73.5], aci: 32, yum: 0.6, renk: '#eaf2ff', guc: 9 * ka, r: 9, golge: 1, huzme: 0.9 * ka };
      kopru(t, { az: 5, kapi: ka, ret });
      kap(80.2, 71.75, 'w', { k: 'kptY', s: 1.24, yat: -1, t }); vFlat('kan1', 79.5, 71.2, 80.9, 72.3, 0.05, { alpha: true, a: 0.85 });
      nin(P.x, P.z, P.dir, { t, y: 0, rot: lt > 6.55 && lt < 7.3 ? 0 : 0, e: 0.26 });
      const ic_ = lt > al && lt < AC + 0.3; if (ic_) { const d = gor(P.dir), [a, b] = one(P.x, P.z, d === 'n' ? -0.03 : 0.07); if (d !== 'n') drawItem('kart', a + (d === 's' ? -0.27 : 0.2), 0.62, b, 0, 1, { s: 0.62 }); else drawItem('kart', a + 0.3, 0.62, one(P.x, P.z, 0.07)[1], 0, 1, { s: 0.62 }); }
      if (lt > al && lt < al + 0.6) { const u = (lt - al) / 0.6, [a, b] = one(P.x + 0.3, P.z, 0.1); vGlow(a, 0.66, b, 0.35 * Math.sin(u * Math.PI), [1.6, 1.3, 0.6], 0.9); }
      vShadow(81.3, 72.2, 0.3, 0.5); vBB('ian_' + gor('w') + '0', 81.3, 72.2, { e: 0.2 });
      nnj('...', P.x, P.z, 3.9, 5.0, lt, 1.48); nnj('...Haklıymış.', P.x, P.z, 10.0, 11.5, lt, 1.48);
    } },
  };

  // --- Ekrana çizilenler: büyük replik, menacing yazıları, Giga Chad başlıkları, jenerik ve kırıkları, kesik çizgileri
  const harf = (g, x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'miter'; for (const [w, c] of [[0.3, '#12061c'], [0.16, '#c77dff']]) { g.lineWidth = s * w; g.strokeStyle = c; g.beginPath(); g.moveTo(-0.45 * s, -0.4 * s); g.lineTo(0.4 * s, -0.4 * s); g.lineTo(0.4 * s, 0.42 * s); g.moveTo(-0.5 * s, 0.34 * s); g.lineTo(0.44 * s, 0.34 * s); g.moveTo(0.56 * s, -0.74 * s); g.lineTo(0.68 * s, -0.5 * s); g.moveTo(0.8 * s, -0.8 * s); g.lineTo(0.92 * s, -0.56 * s); g.stroke(); } g.restore(); };
  const kart = ({ t, g, u, W, H, txt }) => {
    const sc = S_.findLast(([id]) => t >= T0[id])[0], lt = t - T0[sc];
    if (sc === 'nanites') { const d = lt - 2.42, k = ss(0, 0.08, d) * (1 - ss(2.3, 2.5, d)); if (k > 0) { const s = 1 + 0.9 * (1 - ss(0, 0.16, d)), j = 0.004 * Math.exp(-d * 2.5); txt('NANITES, EVLAT!', 0.5 + Math.sin(t * 71) * j, 0.79 + Math.cos(t * 63) * j, 78 * s, '#ffd86b', 900, 'center', k); } }
    if (sc === 'jojo') { const a = ss(1.9, 2.3, lt) * (1 - ss(12.9, 13.2, lt)); if (a > 0) { g.save(); g.globalAlpha = a * 0.9; [[0.12, 0.3], [0.19, 0.44], [0.1, 0.58], [0.88, 0.28], [0.81, 0.43], [0.9, 0.58]].forEach(([x, y], i) => harf(g, (x + Math.sin(t * 2.1 + i) * 0.006) * W, (y + Math.sin(t * 9 + i * 2) * 0.006) * H, (46 + 9 * (i % 3)) * u * (1 + 0.06 * Math.sin(t * 7 + i)), 0.12 * Math.sin(i * 2 + t))); g.restore(); } }
    if (sc === 'kirik') {
      if (lt > 4.45 && lt < 6.25) txt('ORTALAMA KATANA HAYRANI', 0.5, 0.8, 38, '#ffffff', 900, 'center', ss(4.45, 4.6, lt));
      if (lt > 6.9) txt('ORTALAMA NANITES KULLANICISI', 0.5, 0.8, 42, '#ffffff', 900, 'center', ss(6.9, 7.05, lt) * (1 - ss(10.9, 11.1, lt)));
    }
    if (sc === 'jenerik' && lt > 1.5) {
      const KR = 6.08, yaz = [['YÖNETEN', 0.44, 30, 1.6], ['JOSEPH WARTON', 0.53, 58, 1.6]], d = lt - KR;
      if (d < 0) for (const [s, y, px, a] of yaz) txt(s, 0.5, y, px, '#ffffff', 700, 'center', lt > a ? 1 : 0);
      else if (d < 1.3) for (const [s0, y, px] of yaz) { const s = cev(s0); g.font = `700 ${Math.round(px * u)}px Verdana,Geneva,sans-serif`; const top = g.measureText(s).width; let x = -top / 2; [...s].forEach((c, i) => { const w = g.measureText(c).width, a = (x + w / 2) / (W / 2), h = hash(i, px), X = W / 2 + x + w / 2 + (a * 1.5 + (h - 0.5) * 0.8) * W * 0.7 * d, Y = y * H + ((hash(i, px + 1) - 0.72) * 1.3 * d + 1.5 * d * d) * H; x += w; g.save(); g.translate(X, Y); g.rotate((h - 0.5) * 16 * d); g.scale(1 + d * 1.6, 1 + d * 1.6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(px * u)}px Verdana,Geneva,sans-serif`; g.lineWidth = px * 0.11 * u; g.strokeStyle = '#07070df2'; g.strokeText(c, 0, 0); g.fillStyle = '#ffffff'; g.fillText(c, 0, 0); g.restore(); }); }
      if (d >= 0 && d < 0.5) { g.save(); g.globalAlpha = 1 - d / 0.5; g.strokeStyle = '#ffffff'; g.lineWidth = 2.2 * u; for (let i = 0; i < 15; i++) { let x = W / 2, y = H / 2; const a = i / 15 * 6.28; g.beginPath(); g.moveTo(x, y); for (let j = 1; j < 6; j++) { const q = a + (hash(i, j) - 0.5) * 0.7; x += Math.cos(q) * H * 0.13; y += Math.sin(q) * H * 0.13; g.lineTo(x, y); } g.stroke(); } g.restore(); }
    }
    if (sc === 'kalp' && lt > 1.5 && lt < 3.95) { const k = ss(1.5, 1.7, lt) * (1 - ss(3.8, 3.95, lt)); g.save(); g.lineCap = 'round'; [1.7, 1.95, 2.2, 2.42, 2.62, 2.8, 2.96, 3.1, 3.24, 3.38].forEach((b, i) => { const q = lt - b; if (q < -0.18) return; const a = (hash(i, 9) - 0.5) * 2.6, cx = W * (0.53 + (hash(i, 2) - 0.5) * 0.1), cy = H * (0.38 + hash(i, 3) * 0.3), r = H * 0.62 * ss(-0.18, 0, q); g.globalAlpha = k * (q < 0 ? 0.5 : 0.75 * Math.exp(-q * 1.1)); g.strokeStyle = q < 0 ? '#7fd0ff' : '#e8fbff'; g.lineWidth = (q < 0 ? 1.2 : 2.6 * Math.exp(-q * 2) + 0.8) * u; g.beginPath(); g.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); }); g.restore(); }
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: true, card: SC[id].card, draw: SC[id].draw, shots: [[0, 'kop', [[0, CX, 0.8, CZ, 3, 4, 0], [1, CX, 0.8, CZ, 3, 4, 0]]]] }));
  return M.bitir(SCENES, { kapak: T0.nanites + 3.6, nota: NN_SES, kart });
};
