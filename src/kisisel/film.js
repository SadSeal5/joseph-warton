'use strict';
/* Kişisel Değil: büyücü ile ninja, gün batımında, yalnız kılıçla. Metal Gear Rising'in Sam-Raiden düellosunun duygusu, SS13 büyücüsünün saçmalığı; Nanites'ten önce geçer.
   Espri düellonun ciddiyetinden gelir: iki taraf da kurala uymaya çalışır, kılıç herkesin dediği kadar ciddidir. Sonunda şaka olan cümle ("kişisel değil") gerçek olur.
   Set: Lavaland tamamen burada kurulur (zemin, lav ırmağı, kaya, kemik), gökyüzü motorun ufkudur (R.ufuk). Kütüphane ve talim salonu MetaStation'ın kendi odalarıdır.
   Motor: src/film25/motor.js (isik + duz + ufuk), sprite: tools/extract_kisisel.py, ses: src/kisisel/sound.js (sahne süreleri KD_S iki dosyada ortaktır) */
const FILM = async () => {
  const S_ = KD_S, DUR = S_.reduce((a, s) => a + s[1], 0), SURE = Object.fromEntries(S_), T0 = {}; { let a = 0; for (const [id, d] of S_) { T0[id] = a; a += d; } }
  const CX = 30, CZ = 30, KX = 52.5, KZ = 82.4, TX = 125, TZ = 31.6;           // düello meydanı, kütüphane, talim salonu
  const BOS = []; for (let x = 49; x <= 56; x++) for (let z = 83; z <= 87; z++) BOS.push(`${x},${z}`, `${x},${z}:prop`);      // kütüphanenin ortası: kameranın önündeki raf ve masalar
  const SETS = {
    lav: { rgn: [29, 31, 29, 31], empty: true, kis: 0.97, hale: 0.5, table: [], boost: [], build: { x: 30, z: 30, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: [' '] } },
    kut: { rgn: [45, 60, 74, 90], ic: true, hide: BOS, tavan: true, kis: 0.95, hale: 0.5 },
    sal: { rgn: [118, 133, 25, 39], ic: true, tavan: true, kis: 0.95, hale: 0.5 },
  };
  const ITEMS = { kat: { n: 'it_kat', g: [4, 13], ax: 118, s: 0.95, e: 0.35 }, hf: { n: 'it_hf1', g: [5, 27], ax: 45, s: 0.95, e: 0.3 } };
  const M = await MOTOR25({ assets: KD_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.86 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, burst, SPARK, drawItem, YS } = M;
  const RAD = Math.PI / 180, C = { n: '#7dff8a', b: '#8fb4ff', k: '#ff8f7a', s: '#ffe27a', i: '#ffc27a' }, KIZIL = [1.9, 0.5, 0.42], YESIL = [0.7, 1.6, 0.8], BUYU = [0.55, 0.75, 1.7];

  // --- Kamera. d: gerçek uzaklık (karo), fov 50 (kadrajın boyu ≈ 0,93·d)
  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 4, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 50, roll: (o.roll || 0) * RAD }; };
  const kes = (lt, L) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son ?? a + 5; L[i][1](clamp((lt - a) / (b - a)), lt - a); return i; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];
  const yol = (t, L) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] <= t) i++; const a = L[i], b = L[i + 1] || a, k = a === b ? 0 : ss(a[0], b[0], t); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };      // [[t, x, z], …]

  // --- Oyuncular. rot: derece, yat: -1..1 yere serilme, el: elindeki kılıç, ang: namlunun açısı (0 yukarı, + öne)
  const NS = 1.12, LX = { e: 0.16, w: -0.16, s: -0.27, n: 0.27 };
  const gov = (ad, x, z, dir, s, o = {}) => {
    const d = gor(dir), yat = o.yat || 0, y = (o.y || 0) + (yat ? -0.36 * s * Math.abs(yat) : 0), sal = o.shake ? Math.sin((o.t || 0) * 52) * o.shake : 0;
    if (!o.golgesiz) vShadow(x, z, 0.34 * (yat ? 1.35 : 1), 0.6 * clamp(1 - (o.y || 0) * 0.6) * (o.a ?? 1));
    vBB(`${ad}_${yat && d === 'n' ? 's' : d}0`, x + sal, z, { s, y, rot: (o.rot || 0) * RAD + yat * Math.PI / 2, e: o.e ?? 0.16, tint: o.tint, a: o.a, alpha: o.a !== undefined }); return d;
  };
  const kilic = (d, x, z, o) => {
    if (!o.el || o.yat) return;
    const [a, b] = one(x, z, d === 'n' ? -0.03 : 0.05), m = d === 'w' || d === 's' ? -1 : 1, y = (o.y || 0) + 0.52 + (o.kal || 0), dx = LX[d] + m * (o.it || 0), izR = o.el === 'hf' ? KIZIL : YESIL;
    if (o.iz) for (let i = 5; i > 0; i--) drawItem(o.el, a, y, b, lerp(o.iz, o.ang, 1 - i * 0.15), m, { dx, a: 0.42 - i * 0.07, e: 1, tint: izR });
    drawItem(o.el, a, y, b, o.ang ?? 140, m, { dx, a: o.a });
  };
  const nin = (x, z, dir, o = {}) => kilic(gov('ninja', x, z, dir, NS, { e: 0.3, tint: [1.55, 1.6, 1.7], ...o }), x, z, o);
  const buy = (x, z, dir, o = {}) => {
    const d = gov('buy', x, z, dir, NS, o), yat = o.yat || 0;
    if (!o.sapkasiz && !yat) { const [a, b] = one(x, z, 0.015); vBB('buyh_' + d, a + (o.shake ? Math.sin((o.t || 0) * 52) * o.shake : 0), b, { s: NS, y: (o.y || 0) + (o.sy || 0), rot: (o.rot || 0) * RAD, e: o.e ?? 0.12, a: o.a, alpha: o.a !== undefined, tint: o.tint }); }
    kilic(d, x, z, o);
  };
  const ian = (x, z, dir, o = {}) => { const d = gov('ian', x, z, dir, o.s || 0.86, { ...o, e: 0.14 }); if (o.kilic) { const [a, b] = one(x, z, 0.06), m = d === 'w' ? -1 : 1; drawItem('hf', a, (o.y || 0) + 0.46, b, 94, m, { dx: m * 0.02 }); } };
  const esya = (n, x, y, z, rot = 0, s = 1, o = {}) => vBB(n, x, z, { y, s, rot: rot * RAD || 0.0001, e: 0.16, ...o });
  const yerKilic = (x, z) => { vShadow(x, z, 0.34, 0.4); vFlat('it_hf', x - 0.62, z - 0.5, x + 0.62, z + 0.5, 0.045, { e: 0.3, tint: [1.5, 1.4, 1.5] }); };
  const fx = (ad, N, d, sure, x, z, o = {}) => { if (d < 0 || d >= sure) return; const [a, b] = one(x, z, o.on ?? 0.16); vBB(`fx_${ad}${Math.min(N - 1, Math.floor(d / sure * N))}`, a, b, { y: 0.1, s: 1.2, e: 0.9, a: 0.85, alpha: true, ...o }); };
  const halka = (d, x, y, z, r, renk, sure = 0.4, k = 0.9) => { if (d >= 0 && d < sure) { const u = d / sure; vGlow(x, y, z, 0.3 + r * u, renk, k * (1 - u)); } };
  const duman = (x, y, z, d, n = 6, o = {}) => { const L = o.sure || 2.2; if (d < 0 || d > L) return; for (let i = 0; i < n; i++) { const a = hash(i, 5) * 6.28, v = (o.v || 0.7) * (0.4 + hash(i, 6)); vBB('fx_smoke' + i % 4, x + Math.cos(a) * v * Math.sqrt(d), z + Math.sin(a) * v * 0.5 * Math.sqrt(d), { y: y + d * 0.18 * hash(i, 7), s: (o.s || 0.5) + d * 0.35, a: (o.a || 0.5) * (1 - d / L), alpha: true, tint: o.tint, e: o.e ?? 0.1 }); } };
  const sars = (R, d, k, h = 7) => { if (d >= 0) R.shake = Math.max(R.shake, k * Math.exp(-d * h)); };
  const vur = (R, d, k) => { if (d >= 0 && d < 0.2) { R.flash = Math.max(R.flash, k * 0.36 * (1 - d / 0.2)); R.punch = Math.max(R.punch, k * 0.18 * (1 - d / 0.2)); } };
  const ani = (R, x, y, z, renk, guc, d, h = 6) => { if (d >= 0 && guc * Math.exp(-d * h) > 0.1 && R.isik.length < 6) R.isik.push({ p: [x, y, z], renk, guc: guc * Math.exp(-d * h), r: 7 }); };
  const puf = (lt, t0, x, z, renk = BUYU) => { const d = lt - t0; duman(x, 0.35, z, d, 7, { v: 0.5, s: 0.5, a: 0.6, sure: 0.9, tint: renk, e: 0.5 }); halka(d, x, 0.7, z, 1.2, renk, 0.3, 0.7); burst(lt, t0, x, 0.7, z + 0.1, 14, [renk, [1, 1, 1]], { v: 2.4, up: 1.6, g: 2, life: 0.7, e: 1.2, size: 0.26 }); };
  const isin = (d, x, z, cik) => fx(cik ? 'cikti' : 'girdi', 11, d, 0.42, x, z, { s: 1.5, tint: [0.5, 1.5, 0.7] });
  const nnj = (s, x, z, a, b, lt, y = 1.5) => tell(s, x, z, a, b, lt, C.n, y), byc = (s, x, z, a, b, lt, y = 1.72) => tell(s, x, z, a, b, lt, C.b, y);

  // --- Lavaland: bazalt meydan, kuzeyinde lav ırmağı, kayalar, kemikler; ufka doğru düzleşen ova
  const ZEM = []; for (let z = 14; z < 50; z++) for (let x = 10; x < 50; x++) { const h = hash(x * 1.7, z * 2.3); ZEM.push([x, z, z === 23 ? 'lav110' : z === 24 ? 'lav255' : z === 25 ? 'lav157' : 'bz' + (h < 0.7 ? 0 : 1 + Math.floor((h - 0.7) / 0.3 * 12))]); }
  const KAYA = [['ky_basalt4', 24.2, 27.4, 2.1], ['ky_basalt2', 36.6, 27.2, 1.9], ['ky_basalt1', 38.4, 28.4, 2.3], ['ky_basalt3', 21.2, 29.2, 2.4], ['ky_volcano_3', 27.4, 21.6, 1.8], ['ky_volcano_1', 33.9, 22.1, 1.4], ['ky_basalt2', 41.5, 22, 2.8], ['ky_basalt1', 18.6, 22.4, 2.9], ['ky_basalt4', 22.2, 38.2, 2.4], ['ky_basalt3', 30.6, 42.6, 2.8], ['ky_basalt2', 38.6, 38.6, 2.5], ['ky_lavarocks1', 27.1, 32.6, 1], ['ky_lavarocks2', 33.8, 29.1, 1], ['ky_lavarocks3', 25.4, 29.6, 1], ['ky_lavarocks2', 35.1, 33.6, 1], ['ky_lavarocks1', 31.6, 26.6, 1],
    ['bt_cactus1', 35.4, 26.7, 1], ['bt_s_mushroom2', 22.8, 27, 1], ['bt_shrub1', 25.9, 27, 1.1], ['bt_shrub3', 37.4, 31.8, 1.1], ['bt_fireblossom1', 33.1, 26.5, 1], ['bt_cactus3', 23.6, 32.8, 1], ['bt_l_mushroom2', 36.9, 35.6, 1], ['bt_flower2', 28.9, 26.5, 1]];
  const KEMIK = [['rib_w', 21.7, 25.9, 2.2], ['rib_e', 23.4, 25.9, 2.2], ['rib_w', 20, 26.3, 2.4], ['kafatasi', 39.6, 26.2, 2.1]];
  const OVA = [0.15, 0.115, 0.125];
  const UFUK = { yan: 0.1, el: 0.105 };
  const lav = (R, t, o = {}) => {
    const k = o.k ?? 1, px = (x0, z0, x1, z1, y, a) => vFlat('px', x0, z0, x1, z1, y, { tint: OVA, a, alpha: a < 1, e: 0 });
    for (const [x, z, n] of ZEM) { const l = n[0] === 'l'; vFlat(n, x, z, x + 1, z + 1, 0, { e: l ? 0.55 : 0.02, tint: l ? undefined : [1.5, 1.28, 1.25] }); }
    px(-170, -170, 230, 14, 0, 1); px(-170, 50, 230, 230, 0, 1); px(-170, 14, 10, 50, 0, 1); px(50, 14, 230, 50, 0, 1);      // uzak ova düz renktir: ince doku ufukta titremesin
    for (let i = 0; i < 5; i++) { const w = 2 + i * 1.5; px(10, 14, 50, 14 + w, 0.012 + i * 0.002, 0.3); px(10, 50 - w, 50, 50, 0.012 + i * 0.002, 0.3); px(10, 14, 10 + w, 50, 0.013 + i * 0.002, 0.3); px(50 - w, 14, 50, 50, 0.013 + i * 0.002, 0.3); }
    for (let i = 0; i < 7; i++) { const x = 15 + i * 5 + Math.sin(t * 0.3 + i) * 1.5; vGlow(x, 0.1, 24.5, 1.5 + 0.2 * Math.sin(t * 1.3 + i * 2), [1, 0.36, 0.1], 0.2); }
    for (const [n, x, z, s] of KAYA) { if (o.kayasiz && o.kayasiz(x, z)) continue; if (s > 1.2) vShadow(x, z + 0.05, 0.5 * s, 0.7); vBB(n, x, z, { s, y: -0.03 * s, e: 0.05, tint: n[0] === 'b' ? undefined : [1.15, 0.98, 0.95] }); }
    for (const [n, x, z, s] of KEMIK) { vShadow(x, z + 0.05, 0.4 * s, 0.6); vBB(n, x, z, { s, y: -0.05, e: 0.05 }); }
    // kül ve köz: rüzgâr batıdan eser
    for (let i = 0; i < 70; i++) { const h = hash(i, 1), u = (t * (0.05 + h * 0.07) + hash(i, 2)) % 1, koz = i % 4 === 0, x = CX - 9 + u * 18, z = 25.5 + hash(i, 3) * 9.5; vBB('px', x, z, { y: koz ? 0.1 + 2.6 * ((u * 1.5 + h) % 1) : 3.4 * (1 - ((u * 1.3 + h) % 1)) + Math.sin(t + i) * 0.1, s: koz ? 0.16 : 0.13 + 0.1 * h, a: Math.sin(u * Math.PI) * (koz ? 0.95 : 0.6), alpha: true, tint: koz ? [1, 0.5, 0.15] : [0.75, 0.62, 0.62], e: koz ? 1.4 : 0.3 }); }
    const el = o.el ?? UFUK.el, g = o.gunes ?? 1;
    R.ufuk = [UFUK.yan, el, k, 0]; R.harita = 0; R.oz = 0.5; R.taban = (o.taban ?? 0.3) * (0.5 + 0.5 * k); R.amb = [0.27 * k + 0.05, 0.2 * k + 0.05, 0.3 * k + 0.07];
    R.isik.push({ p: [CX + 1.4, 3.7, CZ - 13], hedef: [o.hx ?? CX, 0, o.hz ?? CZ], yon: 1, renk: '#ff9850', guc: 2.1 * k * g, r: 10, golge: 1 });
    R.isik.push({ p: [CX - 4, 6, CZ + 10], hedef: [CX, 0, CZ], yon: 1, renk: '#8a6ad0', guc: 0.42 * (0.4 + 0.6 * k), r: 10 });
    R.isik.push({ p: [28, 0.7, 24.6], renk: '#ff5a1c', guc: 2.2, r: 6 }, { p: [34, 0.7, 24.6], renk: '#ff5a1c', guc: 2.0, r: 6 });
  };
  // Büyücünün kayası: iki parça aynı tuvalde, eğik kesikten ayrılır
  const kayaCiz = (x0, x1, h, z, dx = 0, dy = 0) => { vShadow((x0 + x1) / 2, z - 0.1, 1.7, 0.8); for (const [n, a, b] of dx === null ? [['kaya_tam', 0, 0]] : [['kaya_alt', 0, 0], ['kaya_ust', dx, dy]]) vYuzey(n, [[x0 + a, h + b, z + (a ? 0.01 : 0)], [x1 + a, h + b, z + (a ? 0.01 : 0)], [x1 + a, b - 0.03, z + (a ? 0.01 : 0)], [x0 + a, b - 0.03, z + (a ? 0.01 : 0)]], { n: [0, 0, 1], e: 0.07, tint: [2.0, 1.3, 1.02] }); };

  // --- Dövüş: iki yol, vuruş listesi. Vuran savurur, öteki karşılar; kıvılcım ikisinin ortasında çıkar
  const dovus = (R, lt, t, PN, PB, V, o = {}) => {
    const n = yol(lt, PN), b = yol(lt, PB), yn = Math.abs(b[0] - n[0]) >= Math.abs(b[1] - n[1]) ? (b[0] > n[0] ? 'e' : 'w') : (b[1] > n[1] ? 's' : 'n'), ters = { e: 'w', w: 'e', n: 's', s: 'n' };
    let i = V.findIndex((v) => lt < v[0] + 0.24); if (i < 0) i = V.length - 1;
    const d = lt - V[i][0], kim = V[i][1], don = i % 2, bas = don ? 150 : -50, bit = don ? 12 : 126, S = { ang: lerp(bas, bit, ss(-0.11, 0.05, d)), iz: d > -0.08 && d < 0.13 ? bas : 0, it: ss(-0.14, 0.02, d) * 0.14, kal: 0.14, rot: 0 };
    const K = { ang: lerp(64, don ? 70 : 22, ss(-0.12, 0, d)) + (d > 0 && d < 0.15 ? Math.sin(d * 90) * 7 : 0), kal: 0.12, it: 0.06 }, uz = Math.hypot(n[0] - b[0], n[1] - b[1]) > 2.4 && !V[i][2];
    const el = (s, e) => (uz ? { el: e, ang: 118, kal: 0.02 } : { el: e, ...(kim === s ? S : K) });
    nin(n[0], n[1], o.yn || yn, { t, ...el('n', 'kat'), ...(o.n || {}) }); buy(b[0], b[1], o.yb || ters[yn], { t, ...el('b', 'hf'), ...(o.b || {}) });
    V.forEach(([a, k, guc = 1], j) => {
      const q = lt - a; if (q < 0 || q > 0.8) return; const A = yol(a, PN), B = yol(a, PB), mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, [sx, sz] = one(mx, mz, 0.2), y = 0.72 + 0.16 * (hash(j, 9) - 0.5) + (o.yy || 0);
      burst(lt, a, sx, y, sz, 14 + 8 * guc, SPARK, { v: 3.2 + guc, up: 1.9, life: 0.5, e: 1.5, size: 0.3, seed: j, dir: k === 'n' ? 0.3 : -0.3 }); halka(q, sx, y, sz, 0.7 * guc, [1.5, 1.2, 0.8], 0.16, 0.8);
      fx('slash', 6, q, 0.2, mx, mz, { y: y - 0.42, s: 0.95, a: 0.6, rot: hash(j, 3) * 6.28, tint: k === 'n' ? YESIL : KIZIL }); ani(R, sx, y, sz, '#ffe0a8', 3.4 * guc, q, 12); sars(R, q, 0.035 * guc, 9);
    });
    return { n, b };
  };

  // --- Kütüphane ve talim salonu
  const kutup = (R, t, yanik) => { R.harita = 0.7; R.amb = [0.42, 0.37, 0.35]; R.oz = 0.8; R.taban = 0.44; R.isik.push({ p: [KX - 2, 1.8, KZ + 1], hedef: [KX, 0, KZ], aci: 70, renk: '#ffd49a', guc: 2.4, r: 9, golge: 1 }); if (yanik) for (const [x, z, s] of [[50.6, 81.2, 1.1], [54.9, 81.6, 1.3], [56.1, 83.3, 0.9]]) { vBB('ates' + Math.floor(t * 9 + x) % 3, x, z, { s: s * 1.3, e: 1 }); } if (yanik) R.isik.push({ p: [54, 1, 82], renk: '#ff7a2a', guc: 3 + Math.sin(t * 13) * 0.4, r: 6 }); };
  const salon = (R, t, o = {}) => { R.harita = 0.05; R.amb = [0.035, 0.045, 0.07]; R.oz = 0.3; R.taban = 0.2; R.isik.push({ p: [TX, 1.9, TZ - 0.6], hedef: [TX, 0, TZ], aci: 52, yum: 0.9, renk: o.renk || '#9ec4ff', guc: 5, r: 7, golge: 1, huzme: 0.55 }); };
  const sapkaYerde = (x, z, n = 'it_sap2', rot = 0) => { vShadow(x, z, 0.2, 0.5); esya(n, x, 0.01, z, rot, 0.74); };

  const SC = {
    /* 1 — Bekleyiş: bir büyücü asla geç kalmaz */
    ufuk: { card: ['LAVALAND · GÜN BATIMI', 'KİŞİSEL DEĞİL'], draw(lt, t, R) {
      const N = [28.4, 30], B = [31.9, 30], G = 6.0;
      kes(lt, Object.assign([
        [0, (u) => cam(R, lerp(29.2, 30.2, u), lerp(1.7, 1.15, u), 29, lerp(10.5, 7.2, u), lerp(1.5, 1, u), lerp(5, 1, u))],
        [3.9, (u) => cam(R, 28.55, 0.98, 30, lerp(2.3, 2.0, u), -4, lerp(-24, -20, u), { roll: -2 })],
        [5.9, (u) => cam(R, 30.2, 0.95, 29.8, lerp(4.5, 4.2, u), 2, 8)],
        [8.5, (u) => cam(R, 31.75, 0.98, 30, lerp(2.5, 2.1, u), -3, 20, { roll: 2 })],
        [12.9, (u) => cam(R, 32.75, 0.5, 30.2, lerp(1.7, 1.6, u), 4, 6)],
      ], { son: 15 }));
      lav(R, t); nin(N[0], N[1], lt < 6.3 ? 'n' : 'e', { el: 'kat', ang: 158, t });
      if (lt > G + 0.12) { buy(B[0], B[1], lt > 11.1 && lt < 12.9 ? 'e' : 'w', { t, el: 'hf', ang: 156 }); ian(32.85, 30.25, lt > 13.4 ? 's' : 'w', { y: lt > 13.5 && lt < 13.7 ? 0.06 : 0 }); } puf(lt, G, B[0], B[1]); puf(lt, G + 0.1, 32.85, 30.25); ani(R, B[0], 1, 30.4, '#7aa0ff', 6, lt - G, 5);
      nnj('Geç kaldın.', N[0], N[1], 6.9, 8.4, lt); byc('Bir büyücü asla geç kalmaz, evlat.', B[0], B[1], 8.7, 11.0, lt); byc('...Köpeğin çişi geldi.', B[0], B[1], 11.3, 12.85, lt); tell('Hav.', 32.85, 30.25, 13.5, 14.8, lt, C.i, 0.95);
    } },

    /* 2 — İki kâğıt, iki isim */
    gorev: { card: ['', ''], draw(lt, t, R) {
      const N = [28.9, 30], B = [31.3, 30];
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30.1, 0.92, 30, lerp(3.4, 3.1, u), 1, lerp(-10, -5, u))],
        [4.0, (u) => cam(R, 31.2, 1.02, 30, lerp(1.9, 1.75, u), -3, 24)],
        [6.1, (u) => cam(R, 29.0, 1.0, 30, lerp(1.9, 1.75, u), -3, -24)],
        [7.8, (u) => cam(R, 30.1, 1.0, 30, lerp(4.2, 5.2, u), 1, 2)],
      ], { son: 9.6 }));
      lav(R, t); const k = ss(0.3, 0.6, lt), at = ss(7.9, 8.4, lt);
      nin(N[0], N[1], 'e', { el: 'kat', ang: 158, t }); buy(B[0], B[1], 'w', { el: 'hf', ang: 156, t }); ian(32.3, 30.4, lt % 4 < 2 ? 'w' : 's');
      for (const [x, m] of [[N[0] + 0.34, 1], [B[0] - 0.34, -1]]) { const u = at; if (k > 0 && u < 1) { const [a, b] = one(x, 30, 0.09); esya('it_kagit', a + m * 0.1 + u * 3.4, 0.5 + 0.12 * k + u * 1.5 * (1 + 0.3 * m), b + u * 0.4, m * 6 + u * 520, 0.72 * k, { e: 0.35 }); } }
      byc('Benim kâğıtta senin adın yazıyor.', B[0], B[1], 0.5, 2.3, lt); nnj('Benimkinde de seninki.', N[0], N[1], 2.5, 4.0, lt); byc('Kişisel bir derdin yok yani?', B[0], B[1], 4.2, 6.0, lt); nnj('Hayır. Kişisel değil.', N[0], N[1], 6.2, 7.75, lt); byc('İyi. Nezaketen sordum.', B[0], B[1], 8.0, 9.5, lt);
    } },

    /* 3 — "Büyü yok, hile yok": iki yığın */
    kusan: { card: ['', ''], draw(lt, t, R) {
      const N = [28.3, 30], B = [31.9, 30];
      const AT = [['b_staffofchange', 7.3], ['b_staffofchaos', 7.95], ['b_staffofhealing', 8.45], ['b_bookfireball', 8.8], ['b_staffofdoor', 9.1], ['b_broom', 9.35], ['b_rulo', 9.57], ['b_bookhorses', 9.76], ['b_polywand', 9.94], ['b_staffofanimation', 10.1], ['b_deathwand', 10.25], ['b_bookcheese', 10.4], ['b_staffofwipe', 10.54], ['b_bookknock', 10.67], ['b_bananawand', 10.8], ['b_telewand', 10.92], ['b_chuuni_manga', 11.04], ['b_firewand', 11.16]];
      const YD = 15.05, DK = 18.0, IK = 21.2;
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30.1, 0.95, 30, lerp(4.3, 4.0, u), 1, -4)],
        [1.75, (u) => cam(R, 31.8, 1.02, 30, lerp(2.1, 1.95, u), -3, 20)],
        [3.3, () => cam(R, 28.4, 1.02, 30, 1.75, -4, -20)],
        [4.35, (u) => cam(R, 31.8, 1.04, 30, lerp(1.9, 1.7, u), -3, 16)],
        [5.95, (u) => cam(R, 28.4, 1.06, 30, lerp(1.55, 1.3, u), -4, -16)],
        [7.1, (u) => cam(R, 32.0, 0.78, 30.3, lerp(2.9, 3.3, u), 7, lerp(12, 2, u))],
        [11.5, (u) => cam(R, 31.9, 1.02, 30, lerp(2.0, 1.85, u), -2, 16)],
        [13.15, (u) => cam(R, 28.4, 1.02, 30, lerp(1.8, 1.6, u), -4, -18)],
        [14.7, (u) => cam(R, 28.1, 0.72, 30.3, lerp(2.5, 3.3, u), 7, lerp(-14, -4, u))],
        [18.35, (u) => cam(R, 30.1, 0.95, 30.2, 4.0, 2, 0)],
        [19.75, (u) => cam(R, 28.4, 1.02, 30.1, lerp(1.7, 1.5, u), -4, -14)],
        [IK, (u, q) => cam(R, 33.05, 0.66, 30.5, lerp(2.5, 2.2, u), 4, lerp(6, -2, u), { roll: q > 0.9 && q < 1.5 ? Math.sin(q * 40) * 0.8 : 0 })],
      ], { son: 25.8 }));
      const iq = lt - IK, YR = 1.55, OG = 2.05, yrt = iq > 0 && iq < YR, IX = 33.75, IZ = 30.62;      // Ian: kitabı parçalar, büyüyü öğrenir
      lav(R, t); if (iq < 0) ian(33.9, 29.6, 'w'); else ian(IX + (yrt ? Math.sin(iq * 34) * 0.035 : 0), IZ, iq > 3.3 ? 's' : 'w', { y: iq > OG && iq < OG + 0.25 ? 0.08 : 0 });
      const at = AT.find(([, a]) => lt > a - 0.2 && lt < a + 0.1);
      nin(N[0], N[1], lt > 18.3 && lt < 18.9 ? 's' : 'e', { el: 'kat', ang: 158, t }); buy(B[0], B[1], iq > 0.25 ? 'e' : 'w', { el: 'hf', ang: 156, t, rot: at ? 5 : 0 });
      AT.forEach(([n, a], i) => { const d = lt - a + 0.24; if (d < 0 || (iq > 0 && n === 'b_bookknock')) return; const u = clamp(d / 0.34), h = hash(i, 4), px = 32.75 + (h - 0.5) * 1.0, pz = 30.45 + hash(i, 5) * 0.45, ust = Math.min(0.42, i * 0.024); esya(n, lerp(B[0] + 0.1, px, u), lerp(0.75, ust, u * u) + Math.sin(u * 3.14) * 0.35, pz, (1 - u) * 300 + (hash(i, 6) - 0.5) * 100, n[2] === 'b' ? 0.55 : 0.72, { e: 0.14 }); });
      // pizza değneği elde kalır
      if (lt > 11.5 && lt < 15) { const [a, b] = one(B[0] - 0.3, B[1], 0.08); esya('b_pizzawand', a, 0.62 + 0.03 * Math.sin(t * 5), b, 12, 0.9, { e: 0.35 }); }
      const yil = lt - YD; if (yil > 0) { const say = yil < 0.75 ? 1 : 1 + Math.floor((yil - 0.75) * 32); for (let i = 0; i < Math.min(64, say); i++) { const a = i ? YD + 0.75 + i / 32 : YD, u = clamp((lt - a) / 0.3), h = hash(i, 7), r = (hash(i, 8) - 0.5) * 1.15, ust = Math.max(0, 0.4 * (1 - Math.abs(r) * 1.7)) * Math.min(1, i / 50); esya(i % 11 === 7 ? ['n_c4', 'n_duman', 'n_emp', 'n_mayin', 'n_ninjac4', 'b_stealthmanual'][(i / 11 | 0) % 6] : i % 5 === 4 ? 'n_eyildiz' : 'n_yildiz', lerp(N[0] - 0.1, 27.3 + r, u), lerp(0.8, ust * h + 0.01, u * u), 30.45 + hash(i, 9) * 0.5, (1 - u) * 400 + h * 360, i % 11 === 7 ? 0.7 : 0.62, { e: 0.2, tint: i % 5 === 4 ? [0.8, 0.85, 0.8] : [1.5, 1.5, 1.6] }); } }
      const dk = lt - DK; if (dk > 0) { const u = clamp(dk / 0.4); esya('n_ordek', lerp(N[0], 28.75, u), lerp(0.8, 0.02, u * u) + (dk > 0.4 && dk < 0.6 ? Math.sin((dk - 0.4) * 15.7) * 0.07 : 0), 30.62, (1 - u) * 200, 0.95, { e: 0.3 }); }
      if (iq > 0) {
        const ax = IX - 0.42, sal = Math.sin(iq * 34), w = clamp((iq - YR) / 0.45);
        if (yrt) { const [a, b] = one(ax + sal * 0.07, IZ, 0.07); esya('b_bookknock', a, 0.2 + Math.abs(sal) * 0.05, b, sal * 22, 0.7, { e: 0.3 }); }
        else { esya('it_kn1', lerp(ax, ax - 0.5, w), lerp(0.24, 0.02, w * w) + Math.sin(w * 3.14) * 0.3, IZ + 0.2, w * 250, 0.7, { e: 0.25 }); esya('it_kn2', lerp(ax, ax + 0.2, w), lerp(0.24, 0.02, w * w) + Math.sin(w * 3.14) * 0.16, IZ + 0.28, w * -110, 0.7, { e: 0.25 }); }
        for (let i = 0; i < 13; i++) { const a = i < 7 ? 0.3 + i * 0.18 : YR + hash(i, 1) * 0.08, d = iq - a; if (d < 0) continue; const s = 1.1 + hash(i, 2) * 1.1, u = clamp(d / s), yon = hash(i, 3) - 0.8; esya('it_kagit', ax + yon * 2.0 * u + Math.sin(d * 5 + i) * 0.06 * (1 - u), 0.25 + Math.sin(u * 2.75) * (0.5 + 0.5 * hash(i, 5)) * (1 - u * 0.35) - 0.24 * u, IZ + 0.1 + 0.25 * hash(i, 4) * u, (1 - u) * 420 * yon + i * 47, 0.25, { e: 0.1, tint: [0.85, 0.82, 0.78] }); }
        const o = iq - OG; if (o > 0) { halka(o, IX, 0.45, IZ + 0.1, 1.5, [0.5, 0.9, 1.9], 0.7, 0.8); ani(R, IX - 0.2, 0.8, IZ + 0.5, '#7ab8ff', 2.4, o, 1.8); for (let i = 0; i < 16; i++) { const d = o - i * 0.05; if (d > 0 && d < 1.1) vBB('px', IX + Math.cos(i * 2.4) * (0.15 + 0.35 * d), IZ + 0.15, { y: 0.1 + d * 0.9 + hash(i, 6) * 0.3, s: 0.6, e: 1.4, tint: [0.6, 1.0, 1.9], alpha: true, a: 1 - d / 1.1 }); } }
      }
      byc('Ian! Kapı açma kitabını yeme!', B[0], B[1], 21.35, 23.0, lt); byc('...İyi. Patisi kola yetişmiyordu.', B[0], B[1], 23.8, 25.7, lt);
      nnj('Yalnız kılıç. Büyü yok.', N[0], N[1], 0.2, 1.7, lt); byc('Ateş topu da mı yok?', B[0], B[1], 1.9, 3.25, lt); nnj('Büyü yok.', N[0], N[1], 3.35, 4.3, lt); byc('Küçük bir ateş topu?', B[0], B[1], 4.5, 5.9, lt);
      byc('Bu sadece pizza yapıyor.', B[0], B[1], 11.6, 13.05, lt); nnj('...Onu sonra konuşuruz.', N[0], N[1], 13.25, 14.65, lt); byc('Ördek?', B[0], B[1], 18.5, 19.7, lt); nnj('O kişisel.', N[0], N[1], 19.85, 21.1, lt);
    } },

    /* 4 — "Siz büyü yaparken ben kılıç çalıştım" */
    okul: { card: ['', ''], draw(lt, t, R) {
      const N = [28.9, 30], B = [31.3, 30], A = [[2.6, 8.9], [11.2, 13.9], [16.0, 17.9]], kutuda = A.findIndex(([a, b]) => lt >= a && lt < b), salonda = (lt >= 8.9 && lt < 11.2) || (lt >= 13.9 && lt < 16) || (lt >= 17.9 && lt < 20.5);
      if (kutuda >= 0) {
        const q = lt - A[kutuda][0];
        if (kutuda === 0) {
          const P = 5.85; cam(R, KX + 0.1, 0.9, KZ, lerp(3.5, 2.7, ss(2.6, 5.4, q)), 5, lerp(10, 2, q / 6), { roll: q > 4 ? -3 : 0 }); kutup(R, t); buy(KX - 1.0, KZ, 'e', { t, rot: q > 4.2 ? -6 : 0 }); gov('bk', KX + 1.1, KZ - 0.1, 'w', NS, { t, shake: q > 4.6 ? 0.012 : 0 }); gov('bs', KX + 2.0, KZ + 0.25, 'w', NS, { t, shake: q > 4.6 ? 0.012 : 0 });
          if (q > 3.9) { const s = ss(3.9, P, q); vBB('top' + Math.floor(t * 12) % 5, KX - 0.55, KZ + 0.15, { y: 0.5 + 0.1 * s, s: 0.35 + 1.1 * s, e: 1.2, a: 0.95, alpha: true }); ani(R, KX - 0.5, 1, KZ + 0.4, '#ff8a30', 2 + 7 * s, 0); } sars(R, q - P, 0.16, 3); if (q > P - 0.05) { R.flash = 0.4; halka(q - P + 0.1, KX - 0.4, 0.9, KZ + 0.3, 4, [1.3, 0.7, 0.25], 0.6, 1); }
          byc('Ateş topu atıyorum!', KX - 1, KZ, 2.8, 4.1, lt); tell('Oda kaç metre?', KX + 1.5, KZ, 4.2, 5.35, lt, C.k, 1.8); byc('Kaç metre demedim. ATEŞ TOPU dedim!', KX - 0.7, KZ, 5.5, 8.5, lt);
        } else if (kutuda === 1) {
          cam(R, KX + 0.2, 0.85, KZ, lerp(3.3, 3.0, q / 2.7), 4, -8); kutup(R, t, 1); const zip = Math.abs(Math.sin(t * 9)) * 0.05;
          buy(KX - 1.0, KZ, 'e', { t, shake: 0.01 }); gov('bk', KX + 0.5, KZ - 0.1, 's', NS, { t, shake: 0.014 }); vShadow(KX + 1.5, KZ + 0.3, 0.25); vBB('tavuk_w', KX + 1.5, KZ + 0.3, { s: 1, e: 0.2 });
          for (let i = 0; i < 16; i++) { const a = t * (2.2 + hash(i, 1) * 2) + i, r = 0.5 + hash(i, 2) * 1.3; vBB('ari' + Math.floor(t * 18 + i) % 6, KX + Math.cos(a) * r, KZ + 0.2 + Math.sin(a * 1.3) * 0.4, { y: 0.8 + Math.sin(a * 1.7 + i) * 0.45, s: 0.9, e: 0.3 }); }
          tell('Arıları kim çağırdı?!', KX + 0.5, KZ, 11.3, 12.5, lt, C.k, 1.8); byc('Pizza söylemiştim!', KX - 1, KZ, 12.55, 13.85, lt);
        } else {
          cam(R, KX + 0.3, 0.42, KZ + 0.1, 2.1, 5, 0, { roll: Math.sin(q * 11) * 3 }); kutup(R, t, 1); for (let i = 0; i < 3; i++) { const x = KX - 0.5 + i * 0.75, j = Math.abs(Math.sin(t * 10.4 + i * 0.6)) * 0.14, d = Math.floor(t * 3.3 + i) % 2 ? 'e' : 'w'; vShadow(x, KZ + 0.2, 0.22); vBB('tavuk_' + d, x, KZ + 0.2, { s: 1, y: j, e: 0.2 }); if (i === 0) vBB('it_sapka', x + (d === 'e' ? 0.12 : -0.12), KZ + 0.23, { s: 0.55, y: 0.55 + j, e: 0.15 }); }
        }
      } else if (salonda) {
        const H = [9.75, 14.75, 18.75], i = lt < 11.2 ? 0 : lt < 16 ? 1 : 2, d = lt - H[i], sz = TZ;
        kes(i === 0 ? lt - 8.9 : i === 1 ? lt - 13.9 : lt - 17.9, Object.assign([[0, (u) => (i === 0 ? cam(R, TX, 0.85, sz, lerp(4.2, 3.9, u), 5, 6) : i === 1 ? cam(R, TX, 0.9, sz, 2.3, -2, -26, { roll: 2 }) : cam(R, TX, 0.8, sz, lerp(3.6, 4.5, u), 9, 0))]], { son: 2.5 }));
        salon(R, t); nin(TX, sz, i === 2 && lt > 19.6 ? 's' : 'e', { el: 'kat', ang: d < -0.1 ? -46 : lerp(-46, 126, ss(-0.1, 0.05, d)), iz: d > -0.08 && d < 0.14 ? -46 : 0, kal: 0.14, t });
        if (i === 0) nnj('...ben kılıç çalıştım.', TX, sz, 9.05, 11.1, lt); nnj('Dokuz yüz doksan dokuz.', TX, sz, 14.8, 15.95, lt); nnj('...Bin.', TX, sz, 18.95, 20.4, lt);
      } else {
        const son = lt >= 20.5; if (son) kes(lt - 20.5, Object.assign([[0, (u) => cam(R, 31.2, 1.02, 30, lerp(2.0, 1.85, u), -3, 22)], [2.0, (u) => cam(R, 28.95, 1.04, 30, lerp(1.6, 1.4, u), -4, -20)], [3.7, (u) => cam(R, 30.1, 0.95, 30, lerp(3.2, 3.6, u), 0, 0)]], { son: 6.3 })); else cam(R, 28.95, 1.04, 30, lerp(2.2, 1.1, ss(0, 2.6, lt)), -4, -22);
        lav(R, t); const c = ss(25.5, 25.8, lt); nin(N[0], N[1], 'e', { el: 'kat', ang: lerp(158, 72, c), t, kal: 0.08 * c }); buy(B[0], B[1], 'w', { el: 'hf', ang: lerp(156, 66, c), t, kal: 0.08 * c }); ian(32.6, 30.5, 'w');
        nnj('Siz büyü yaparken...', N[0], N[1], 0.3, 2.5, lt, 1.42); byc('Hep yalnız mı çalıştın?', B[0], B[1], 20.7, 22.4, lt); nnj('...Hep.', N[0], N[1], 22.8, 24.1, lt); byc('E bak. Artık iki kişiyiz.', B[0], B[1], 24.3, 26.6, lt);
      }
    } },

    /* 5 — Düello */
    dans: { card: ['', ''], draw(lt, t, R) {
      const q = KD_VUR, PN = [[0, 26.4, 30], [1.9, 26.4, 30], [2.64, 29.45, 30], [4.4, 30.4, 30.2], [5.4, 29.4, 29.5], [6.8, 30.2, 28.6], [8.1, 31.3, 29.2], [8.5, 31.3, 29.2], [9.15, 28.6, 29.8], [10.8, 29.4, 30], [14.4, 29.45, 30], [14.9, 28.9, 30], [16.6, 29.6, 29.6], [17.9, 30.3, 30.2], [18.64, 29.5, 30], [19.4, 26.4, 30], [20.2, 26.3, 30]],
        PB = [[0, 33.6, 30], [1.9, 33.6, 30], [2.64, 30.6, 30], [4.4, 31.5, 30.1], [5.4, 30.4, 30.1], [6.8, 30.6, 29.7], [8.1, 30.1, 29.5], [8.5, 30.1, 29.5], [9.15, 29.8, 29.7], [10.8, 30.55, 30], [14.4, 30.5, 30], [14.9, 31.1, 30], [16.6, 30.7, 30], [17.9, 31.4, 30], [18.64, 30.6, 30], [19.4, 33.7, 30], [20.2, 33.8, 30]];
      const n = yol(lt, PN), b = yol(lt, PB), mx = (n[0] + b[0]) / 2, mz = (n[1] + b[1]) / 2;
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30, 1.25, 29.5, lerp(7.6, 6.9, u), 0.5, 0)],
        [2.45, (u) => cam(R, mx, 0.85, mz, lerp(2.9, 2.6, u), 0, 12, { roll: -3 })],
        [4.0, (u) => cam(R, mx, 0.85, mz, 2.7, 1, lerp(-32, -12, u), { roll: 3 })],
        [5.333, (u) => cam(R, mx, 0.9, mz, lerp(3.2, 2.7, u), 6, lerp(-60, 40, u))],
        [8.0, (u) => cam(R, lerp(mx, 30, 0.4), 1.15, mz, 3.5, -1, lerp(4, -6, u))],
        [9.333, (u) => cam(R, mx, 0.86, mz, 2.6, 0, 26, { roll: 4 })],
        [10.667, (u) => cam(R, mx, 0.96, mz, lerp(2.3, 1.55, u), -2, lerp(-28, 24, u))],
        [14.333, (u) => cam(R, mx, 0.85, mz, 2.9, 0, -14, { roll: -5 })],
        [16.0, (u) => cam(R, mx, 0.9, mz, 2.5, 3, lerp(48, 16, u), { roll: 4 })],
        [17.333, (u) => cam(R, mx, 0.8, mz, lerp(2.7, 2.1, u), -2, lerp(-10, 6, u))],
        [18.667, (u) => cam(R, 30.05, 1.05, 29.8, lerp(4.4, 6.1, ss(0, 0.5, u)), 1, 0)],
      ], { son: 20.2 }));
      lav(R, t, { hx: mx }); ian(34.9, 28.4, 'w');
      const zip = clamp((lt - 8.3) / 0.85), kilit = lt > 10.8 && lt < 14.33, ty = zip > 0 && zip < 1 ? Math.sin(zip * Math.PI) * 1.15 : 0, kay = lt > 19.02 && lt < 19.9;
      const ek = { n: { y: ty, rot: ty ? -zip * 360 : lt > 2.0 && lt < 2.6 ? -12 : 0 }, b: { rot: lt > 2.0 && lt < 2.6 ? 12 : 0 } };
      if (kilit) { const tt = Math.sin(t * 31) * 2.5; Object.assign(ek.n, { ang: 58 + tt, kal: 0.16, it: 0.16, iz: 0, rot: -5 }); Object.assign(ek.b, { ang: 54 - tt, kal: 0.16, it: 0.14, iz: 0, rot: 5 }); const [sx, sz] = one(mx, 30, 0.22); if (hash(Math.floor(t * 16), 2) > 0.35) { burst(t % 0.25, 0, sx, 1.05, sz, 7, SPARK, { v: 2.2, up: 1.2, life: 0.25, e: 1.5, size: 0.24, seed: Math.floor(t * 4) }); } vGlow(sx, 1.05, sz, 0.3, [1.5, 1.1, 0.7], 0.55); ani(R, mx, 1.1, 30.3, '#ffd8a0', 2.4, 0); }
      if (ty) for (let i = 1; i < 6; i++) { const z2 = clamp(zip - i * 0.06), p = yol(8.3 + z2 * 0.85, PN); vBB('ninja_w0', p[0], p[1] - 0.02, { s: NS, y: Math.sin(z2 * Math.PI) * 1.15, rot: -z2 * 360 * RAD, a: 0.3 - i * 0.045, alpha: true, e: 0.5, tint: YESIL }); }
      dovus(R, lt, t, PN, PB, q, ek); vur(R, lt - 2.667, 0.8); vur(R, lt - 10.667, 0.5); vur(R, lt - 18.667, 1); halka(lt - 18.667, 30, 0.8, 30.2, 2.6, [1.5, 1.1, 0.7], 0.35); sars(R, lt - 18.667, 0.13, 4);
      for (const a of [2.1, 2.3, 18.75, 18.9, 19.05, 19.2]) { const pn = yol(a, PN), pb = yol(a, PB); duman(pn[0], 0.02, pn[1], lt - a, 4, { v: 0.35, s: 0.3, a: 0.4, sure: 0.9, tint: [0.8, 0.6, 0.5] }); duman(pb[0], 0.02, pb[1], lt - a, 4, { v: 0.35, s: 0.3, a: 0.4, sure: 0.9, tint: [0.8, 0.6, 0.5] }); }
      byc('Fena değil, evlat.', b[0], 30, 11.0, 12.5, lt); nnj('Sen de. Sakallı birine göre.', n[0], 30, 12.6, 14.3, lt);
    } },

    /* 6 — Arkana ışınlanırım */
    isin: { card: ['', ''], draw(lt, t, R) {
      const HZ = [8.3, 8.95, 9.45, 9.85, 10.15, 10.4, 10.6], sozler = 'Kişisel değil, evlat.';
      if (lt >= 10.8 && lt < 12.4) {                                            // gittikleri yerler
        const kut = lt < 11.65, d = lt - (kut ? 10.8 : 11.65), x = kut ? KX : TX, z = kut ? KZ : TZ;
        if (kut) { cam(R, x, 0.9, z, 3.1, 4, 6); kutup(R, t, 1); gov('bk', x + 1.9, z - 0.2, 'w', NS, { t, shake: 0.01 }); vBB('tavuk_e', x - 1.8, z + 0.3, { s: 1, e: 0.2 }); } else { cam(R, x, 0.9, z, 3.2, 4, -8); salon(R, t); }
        const s = kut ? 1 : -1, v = 0.34; if (lt > 10.8) { if (d < v) { nin(x - 0.1, z, 'e', { el: 'kat', ang: 90, t }); buy(x + 0.7, z, 'e', { el: 'hf', ang: 130, t }); } else { buy(x - 0.9, z, 'e', { el: 'hf', ang: 90, t }); nin(x - 0.1, z, 'e', { el: 'kat', ang: 130, t }); } } isin(d, x - 0.1, z); puf(lt, (kut ? 10.8 : 11.65) + v, x - 0.9, z);
        return;
      }
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30, 0.95, 30, lerp(4.4, 4.1, u), 1, 0)],
        [1.05, (u) => cam(R, 30.2, 1.0, 30, lerp(2.3, 2.1, u), -2, 14)],
        [3.05, (u) => cam(R, 30.35, 0.98, 30, 2.2, -2, -12)],
        [6.2, (u) => cam(R, 31.6, 0.98, 30, lerp(2.8, 2.5, u), -1, 8)],
        [8.2, (u) => cam(R, lerp(31.2, 30.7, u), 0.95, 30, lerp(4.0, 5.2, u), 1, 0, { roll: Math.sin(lt * 9) * 1.5 * u })],
        [12.4, (u) => cam(R, 30.2, 0.95, 30, lerp(3.3, 3.1, u), 1, 0)],
      ], { son: 15.6 }));
      lav(R, t); let n, b, yn = 'e', yb = 'w', an = 90, ab = 130;
      if (lt < 0.75) { n = [28.6, 30]; b = [30.6, 30]; an = 118; ab = 118; } else if (lt < 1.0) { b = [30.6, 30]; ab = 118; }
      else if (lt < 6.3) { n = [31.4, 30]; b = [30.6, 30]; yn = 'w'; yb = lt > 3.1 ? 'e' : 'w'; if (lt > 3.1) { an = 140; ab = 150; } }
      else if (lt < 6.55) { n = [31.4, 30]; yn = 'w'; }
      else if (lt < 8.3) { n = [31.4, 30]; b = [32.2, 30]; yn = 'w'; yb = 'w'; an = 130; ab = 90; }
      else if (lt < 10.8) { const i = HZ.findLastIndex((h) => lt >= h), x = (j) => 30 + [2.2, -1.0, 1.6, -2.1, 2.7, -0.4, 1.2][j] * 0.95, nn = i % 2 === 0; n = nn ? [x(i) + 0.8, 30] : [x(i), 30]; b = nn ? [x(i), 30] : [x(i) + 0.8, 30]; yn = yb = 'w'; an = nn ? 90 : 130; ab = nn ? 130 : 90; if (i >= 0) { if (nn) isin(lt - HZ[i], n[0], 30); else puf(lt, HZ[i], b[0], 30); } }
      else if (lt > 12.45) { n = [29.5, 30]; b = [30.5, 30]; yn = lt > 13.95 ? 's' : 'w'; yb = lt > 13.95 ? 's' : 'e'; an = ab = lt > 13.95 ? 150 : 90; }
      if (n) nin(n[0], n[1], yn, { el: 'kat', ang: an, t, kal: an === 90 ? 0.14 : 0 }); if (b) buy(b[0], b[1], yb, { el: 'hf', ang: ab, t, kal: ab === 90 ? 0.14 : 0 });
      isin(lt - 0.72, 28.6, 30, 1); isin(lt - 1.0, 31.4, 30); puf(lt, 6.3, 30.6, 30); puf(lt, 6.55, 32.2, 30); isin(lt - 12.42, 29.5, 30); puf(lt, 12.42, 30.5, 30);
      const ig = lt > 13.9; ian(ig ? 31.6 : 34.9, ig ? 30.1 : 28.4, 'w'); if (ig) puf(lt, 13.86, 31.6, 30.1, [1.3, 0.8, 0.4]);
      nnj(sozler, 31.4, 30, 1.2, 2.95, lt); byc('Hani hile yoktu?', 30.6, 30, 3.2, 4.6, lt); nnj('...Refleks.', 31.4, 30, 4.8, 6.1, lt); byc(sozler, 32.2, 30, 6.7, 8.2, lt);
      HZ.forEach((h, i) => { const son = HZ[i + 1] ?? 10.8; if (lt >= h && lt < son) (i % 2 ? byc : nnj)(i < 2 ? 'Kişisel değil.' : 'Kişisel—', i % 2 ? b[0] : n[0], 30, h - 0.14, son + 0.2, lt); });
      nnj('Kişisel değil.', 29.1, 30, 12.6, 13.8, lt, 1.5); byc('Kişisel değil.', 31.0, 30, 12.6, 13.8, lt, 1.78); tell('Hav.', 31.75, 30.1, 14.15, 15.5, lt, C.i, 0.95);
    } },

    /* 7 — Yüksek yer */
    kaya: { card: ['', ''], draw(lt, t, R) {
      const X0 = 30.2, X1 = 33.4, H = 1.62, HK = H * 52 / 47, K = 4.75, kay = Math.pow(clamp((lt - 6.5) / 3.0), 1.7), E = [HK * 34 / 52, HK * 18 / 52], dx = kay * 3.3, dy = -dx * (E[0] - E[1]) / (X1 - X0) - (dx > 2.6 ? (dx - 2.6) * 0.9 : 0), nx = 28.6;
      kes(lt, Object.assign([
        [0, (u) => cam(R, 31.6, 1.98, 29.6, lerp(4.3, 3.9, u), -5, lerp(9, 5, u), { roll: -2 })],
        [2.45, (u) => cam(R, 31.8, 2.5, 29.6, lerp(2.6, 2.3, u), -6, -8, { roll: 3 })],
        [4.1, (u) => cam(R, 30.4, 1.55, 29.8, lerp(4.5, 4.3, u), -2, 5)],
        [5.45, (u) => cam(R, 31.75, 2.42, 29.6, 2.4, -3, 6)],
        [6.5, (u) => cam(R, 31.7, 1.62, 29.8, lerp(4.9, 5.3, u), -1, 2)],
      ], { son: 10.4 }));
      lav(R, t, { kayasiz: (x, z) => x > 30 && x < 35 && z > 26 && z < 32 }); ian(28.0, 31.2, 'e');
      const bx = 31.8 + dx, by = H + dy; kayaCiz(X0, X1, HK, 30.3, lt < K ? null : dx, dy);
      const g = lt - 3.0, as = lt > 2.5 && lt < 4.2; buy(bx, 30.2, lt > 5.4 ? 'w' : 's', { t, y: Math.max(-0.4, by), el: 'hf', ang: as ? lerp(200, 172, ss(2.75, 3.0, lt)) : 150, kal: as ? lerp(0.34, 0.08, ss(2.75, 3.0, lt)) : 0, rot: kay > 0 ? -Math.sin(lt * 7) * 2 : 0 });
      if (g > 0) { halka(g, 31.7, H + 0.1, 30, 2.2, BUYU, 0.5); burst(lt, 3.0, 31.7, H, 30.1, 24, [BUYU, [1, 1, 1]], { v: 3.4, up: 2, e: 1.3 }); sars(R, g, 0.1, 5); ani(R, 31.7, H + 0.5, 30.4, '#7aa0ff', 5, g, 4); }
      const d = lt - K, sv = ss(-0.1, 0.05, d); nin(nx + 1.0 * ss(4.35, 4.7, lt) - 0.0, 30.9, lt > 5.6 && lt < 6.9 ? 's' : 'e', { t, el: 'kat', ang: lt < 4.35 ? 150 : d < 0.7 ? lerp(-30, 100, sv) : 158, iz: d > -0.08 && d < 0.16 ? -30 : 0, kal: d > -0.4 && d < 0.7 ? 0.16 : 0 });
      if (d >= 0 && d < 0.5) { const u = clamp(d / 0.07), a = 1 - d / 0.5, y = (i) => lerp(E[0], E[1], i) + 0.02; vYuzey('px', [[X0, y(0) + 0.035, 30.36], [lerp(X0, X1, u), y(u) + 0.035, 30.36], [lerp(X0, X1, u), y(u) - 0.02, 30.36], [X0, y(0) - 0.02, 30.36]], { alpha: true, a, e: 1.6, tint: [0.7, 1.5, 0.85] }); } vur(R, d, 0.5);
      for (let a = 6.6; a < 9.4; a += 0.28) { const kk = Math.pow(clamp((a - 6.5) / 3.0), 1.7) * 3.3; duman(X0 + kk + 0.1, 1.0, 30.6, lt - a, 2, { v: 0.25, s: 0.22, a: 0.4, sure: 0.8, tint: [0.75, 0.6, 0.55] }); } const c = lt - 9.15; duman(35.2, 0.05, 30.4, c, 9, { s: 0.7, a: 0.6, tint: [0.75, 0.58, 0.5] }); sars(R, c, 0.14, 4);
      byc('Bitti, ninja! Yüksek yer bende!', 31.8, 29.6, 0.3, 2.35, lt, H + 1.72); byc('GEÇEMEZSİN!', 31.8, 29.6, 2.6, 4.05, lt, H + 1.72); byc('...Kayayı mı kestin?', bx, 29.6, 5.5, 6.9, lt, by + 1.72); byc('Kaçın... sizi aptallar...', bx, 29.6, 7.1, 9.0, lt, by + 1.72);
    } },

    /* 8 — Son bir tane */
    son: { card: ['', ''], draw(lt, t, R) {
      const D = 8.5, gec = ss(D - 0.16, D + 0.1, lt), nx = lerp(27.2, 32.5, gec), bx = lerp(32.8, 27.5, gec), dz = lt - 9.0, S = 11.35, el = lerp(0.085, 0.07, lt / 16);
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30, 1.2, 29.5, lerp(6.8, 6.2, u), 0.5, 0)],
        [2.55, (u) => cam(R, 27.35, 1.02, 30, lerp(1.9, 1.7, u), -3, -18)],
        [4.3, (u) => cam(R, 27.35, 0.86, 30, lerp(1.55, 1.35, u), -3, -10)],
        [5.5, (u) => cam(R, 32.6, 0.92, 30, lerp(1.6, 1.4, u), -3, 10)],
        [6.7, (u) => cam(R, 30, 1.05, 29.5, lerp(6.4, 5.9, u), 0.3, 0)],
        [9.9, (u) => cam(R, 27.5, 1.05, 30, lerp(2.4, 2.1, u), -2, 14)],
        [12.5, (u) => cam(R, 27.6, 0.8, 30, lerp(2.5, 2.35, u), 2, 6)],
      ], { son: 15.4 }));
      lav(R, t, { el, taban: lt > 6.7 && lt < 9.9 ? lerp(0.3, 0.06, ss(6.7, 7.4, lt)) : 0.3 }); ian(34.9, 28.4, 'w'); R.punch = 0;
      const haz = ss(4.5, 5.3, lt), hazB = ss(5.7, 6.4, lt), once = lt < D, coks = ss(12.7, 13.2, lt);
      nin(nx, 30.05, 'e', { t, el: 'kat', ang: once ? lerp(158, -38, haz) : lerp(-38, 126, ss(D - 0.03, D + 0.05, lt)), iz: !once && lt < D + 0.2 ? -38 : 0, kal: 0.1 * haz, rot: -8 * haz * (once ? 1 : 1 - ss(11, 11.6, lt)) });
      buy(bx, 29.95, 'w', { t, sapkasiz: lt >= S, el: lt > 13.0 ? null : 'hf', ang: once ? lerp(156, -34, hazB) : lerp(-34, 126, ss(D - 0.03, D + 0.05, lt)), iz: !once && lt < D + 0.2 ? -34 : 0, kal: 0.1 * hazB, rot: 8 * hazB * (once ? 1 : 1 - ss(11, 11.6, lt)) + coks * 8, y: -0.12 * coks });
      const q = lt - D; vur(R, q, 1); if (q >= 0 && q < 0.45) { const a = 1 - q / 0.45; vYuzey('px', [[26.8, 0.99, 30.2], [33.2, 0.83, 30.2], [33.2, 0.8, 30.2], [26.8, 0.95, 30.2]], { alpha: true, a, e: 1.8, tint: [1.5, 1.35, 1.1] }); } burst(lt, D, 30, 0.9, 30.2, 40, SPARK, { v: 5, up: 2.2, e: 1.6, life: 0.8 });
      if (lt >= S) { const d = lt - S, u = clamp(d / 0.85); for (const [n, m] of [['it_sap1', -1], ['it_sap2', 1]]) { const y0 = 1.0, x = 27.47 + m * (0.03 + 0.38 * u); esya(n, x, lerp(y0, 0.02, u * u), one(x, 30.1, 0.05 + 0.25 * u)[1], -m * 75 * u, 0.74, { e: 0.2 }); } }
      if (lt > 13.0) { const u = clamp((lt - 13) / 0.3); if (u < 1) esya('it_hf', 27.05, lerp(0.5, -0.45, u), 30.35, lerp(0, -44, u), 0.95); else yerKilic(27.0, 30.6); }
      byc('Son bir tane?', 32.8, 30, 0.8, 2.5, lt); nnj('Son bir tane.', 27.2, 30, 2.7, 4.25, lt); byc('...Şapkam.', 27.5, 30, 13.5, 15.2, lt, 1.55);
    } },

    /* 9 — Artık öyle */
    veda: { card: ['', ''], draw(lt, t, R) {
      const gun = 1 - ss(14, 21, lt), B = [30.1, 30], N = [31.25, 30.1], git = ss(15.6, 17.4, lt), kal = lt < 17.5;
      kes(lt, Object.assign([
        [0, (u) => cam(R, 30.6, 0.72, 30, lerp(2.9, 2.6, u), 2, lerp(-8, -3, u))],
        [4.35, (u) => cam(R, 30.1, 0.42, 30, lerp(1.9, 1.7, u), 4, 14)],
        [6.4, (u) => cam(R, 31.25, 1.0, 30.1, lerp(1.9, 1.35, u), -2, -16)],
        [9.1, (u) => cam(R, 29.65, 0.5, 30.1, lerp(2.5, 2.3, u), 4, 6)],
        [13.2, (u) => cam(R, 29.95, 0.72, 30, lerp(3.0, 3.2, u), 2, 0)],
        [15.5, (u) => cam(R, 30.6, 1.05, 29.9, lerp(3.4, 6.2, u), 1, 0)],
      ], { son: 22.6 }));
      lav(R, t, { el: lerp(0.06, -0.05, ss(8, 21, lt)), k: lerp(1, 0.42, 1 - gun), gunes: 0.35 + 0.65 * gun });
      nin(N[0], N[1], 'w', { t, el: 'kat', ang: 164, y: -0.02, rot: lt > 19.3 ? 10 * ss(19.3, 19.8, lt) : 0 });
      if (kal) { buy(B[0], B[1], 'e', { t, yat: 1, y: -0.05, sapkasiz: 1, ...(git > 0 ? { a: 1 - git } : {}) }); }
      if (git > 0) for (let i = 0; i < 46; i++) { const a = 15.6 + hash(i, 1) * 1.7, d = lt - a; if (d < 0 || d > 3.2) continue; const u = d / 3.2; vBB('px', B[0] - 0.4 + hash(i, 2) * 0.9 + u * u * 1.6 + Math.sin(d * 3 + i) * 0.1, 30.1, { y: 0.15 + hash(i, 3) * 0.4 + u * 2.3, s: 0.2, a: 0.95 * (1 - u), alpha: true, e: 1.5, tint: i % 3 ? BUYU : [1.2, 1.2, 1.4] }); }
      if (git > 0 && git < 1) ani(R, B[0], 0.6, 30.4, '#86a8ff', 2.4 * Math.sin(git * Math.PI), 0);
      ian(lerp(28.72, 28.35, ss(12.95, 13.3, lt)), 30.25, 'e', { kilic: lt > 12.5, y: lt > 13.0 && lt < 13.2 ? 0.07 : 0 });
      sapkaYerde(29.3, 30.85, 'it_sap1', 12); if (lt < 20.4) sapkaYerde(30.95, 30.75, 'it_sap2', -20);
      if (lt < 12.5) yerKilic(30.15, 30.85);
      if (lt >= 20.4) { const [a, b] = one(N[0] - 0.32, N[1], 0.08); esya('it_sap2', a, 0.46, b, -6, 0.74); }
      nnj('Temiz kesik miydi?', N[0], N[1], 0.5, 2.1, lt); byc('Gördüğüm en temizi.', B[0], 30, 2.3, 4.2, lt, 0.66); byc('Kişisel değildi, değil mi?', B[0], 30, 4.5, 6.3, lt, 0.62); nnj('...Artık öyle.', N[0], N[1], 7.1, 9.0, lt);
      byc('Sen bir büyücüsün, Ian.', B[0], 30, 9.3, 11.0, lt, 0.66); byc('Kılıcı al. Lazım olana atarsın.', B[0], 30, 11.3, 12.95, lt, 0.66); tell('Hav.', 28.5, 30.25, 12.95, 14.25, lt, C.i, 1.05); byc('Talimi aksatma, evlat.', B[0], 30, 14.3, 15.8, lt, 0.66);
    } },

    /* 10 — İki kişiyiz */
    iki: { card: ['', ''], draw(lt, t, R) {
      const H = [3.05, 6.4], HX = TX + 1.15, D = H[1], hay = lt > 5.1 ? ss(5.1, 6.0, lt) * (1 - ss(7.2, 8.2, lt)) : 0;
      kes(lt, Object.assign([
        [0, (u) => cam(R, TX + 0.4, 0.8, TZ, lerp(4.6, 4.1, u), 6, 4)],
        [3.3, (u) => cam(R, TX + 0.45, 0.72, TZ, lerp(2.6, 2.3, u), 2, -6)],
        [8.2, (u) => cam(R, TX + 0.1, 0.92, TZ, lerp(2.2, 1.7, u), -2, -12)],
      ], { son: 13 }));
      salon(R, t, { renk: lt > 5 ? '#b4c4ff' : undefined });
      const i = lt < 4.5 ? 0 : 1, d = lt - H[i]; if (lt < 1.6) { const [a, b] = one(lerp(TX - 0.1, HX - 0.42, ss(0.4, 1.4, lt)) + 0.32, TZ, 0.08); nin(lerp(TX - 0.1, HX - 0.42, ss(0.4, 1.4, lt)), TZ, 'e', { t, el: 'kat', ang: 158 }); esya('it_sap2', a, lerp(0.46, 0.05, ss(1.3, 1.6, lt)), b, -6, 0.74); }
      else { sapkaYerde(HX, TZ + 0.05, 'it_sap2', Math.sin(Math.max(0, lt - H[1]) * 14) * 9 * Math.exp(-Math.max(0, lt - H[1]) * 2)); const nx = lerp(HX - 0.42, TX - 0.1, ss(1.7, 2.4, lt)); nin(nx, TZ, lt < 2.3 ? 'w' : lt > 10.6 ? 's' : 'e', { t, el: 'kat', ang: lt > 8.3 ? 158 : lt < 2.3 ? 158 : d > 1.2 && i === 0 ? 72 : lerp(-46, 84, ss(-0.1, 0.05, d)), iz: d > -0.08 && d < 0.14 ? -46 : 0, kal: 0.14, it: 0.1 }); }
      if (hay > 0) { buy(HX - 0.05, TZ - 0.02, 'w', { t, a: 0.5 * hay, e: 0.9, tint: [0.6, 0.8, 1.6], el: 'hf', ang: lerp(120, 48, ss(5.9, 6.3, lt)), kal: 0.14, golgesiz: 1, it: 0.08 }); R.isik.push({ p: [HX, 1, TZ + 0.4], renk: '#7a9cff', guc: 2.4 * hay, r: 4 }); }
      if (d >= 0 && i) { burst(lt, D, TX + 0.5, 0.85, TZ + 0.2, 22, SPARK, { v: 3.4, e: 1.5, life: 0.5, size: 0.3 }); halka(d, TX + 0.5, 0.85, TZ + 0.2, 0.9, [1.4, 1.2, 1], 0.2, 0.8); ani(R, TX + 0.5, 1, TZ + 0.3, '#ffe0a8', 4, d, 9); }
      nnj('...İki kişiyiz.', TX - 0.1, TZ, 3.5, 5.3, lt); nnj('Kaptan mı? Kolay iş.', TX - 0.1, TZ, 10.7, 12.3, lt);
    }, radio: [[8.5, 10.5, 'SPIDER KLANI · YENİ GÖREV', 'Nükleer diski Kaptan\'dan al.', '#7dff8a']] },
  };

  const kart = ({ t, g, u, W, H, txt }) => {
    const kn = t - T0.kusan - 23.25; if (kn > 0 && kn < 2.45) txt('IAN YENİ BİR BÜYÜ ÖĞRENDİ: KNOCK', 0.5, 0.85, 28, '#8fd0ff', 700, 'center', ss(0, 0.1, kn) * (1 - ss(2.2, 2.45, kn)));
    const v = t - T0.veda;
    if (v > 17.0 && v < 19.1) txt('GÖREV TAMAMLANDI', 0.5, 0.3, 40, '#3dff5a', 700, 'center', ss(17.0, 17.1, v) * (1 - ss(18.8, 19.1, v)));
    if (v > 18.7 && v < 20.9) { const a = ss(18.7, 19.0, v) * (1 - ss(20.6, 20.9, v)), bas = v > 19.3 && v < 19.55 ? 2 : 0; g.save(); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5 * u; g.strokeRect(0.5 * W - 104 * u, 0.79 * H - 17 * u + bas * u, 34 * u, 34 * u); g.restore(); txt('F', 0.5 - 87 / 1280, 0.79 + bas / 720 + 0.002, 21, bas ? '#7dff8a' : '#ffffff', 700, 'center', a); txt('Saygı göster', 0.5 - 56 / 1280, 0.79, 20, '#ffffff', 700, 'left', a); }
    [['Palyaço', '#ff8fd0'], ['Kargo', '#e0a860'], ['Hademe', '#c79bff'], ['AI', '#ff6a5a'], ['Kaptan', '#ffd86b']].forEach(([ad, r], i) => { const a = 19.5 + i * 0.36; if (v > a && v < 22.6) txt(ad + ':  F', 0.035, 0.6 + i * 0.045, 17, r, 700, 'left', ss(a, a + 0.12, v) * (1 - ss(22.2, 22.5, v))); });
    const e = t - T0.iki; if (e > 12.2) txt('DEVAMI: NANITES', 0.5, 0.5, 38, '#ffffff', 700, 'center', ss(12.2, 12.25, e) * (1 - ss(13.9, 14.3, e)));
  };
  const SET = { okul: [[0, 'lav'], [2.6, 'kut'], [8.9, 'sal'], [11.2, 'kut'], [13.9, 'sal'], [16.0, 'kut'], [17.9, 'sal'], [20.5, 'lav']], isin: [[0, 'lav'], [10.8, 'kut'], [11.65, 'sal'], [12.4, 'lav']], iki: [[0, 'sal']] };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: !['ufuk', 'veda', 'iki'].includes(id), radio: [], ...SC[id], shots: (SET[id] || [[0, 'lav']]).map(([a, s]) => [a, s, [[0, CX, 0.8, CZ, 6, 4, 0]]]), draw(lt, t, R) { R.punch = 0; SC[id].draw(lt, t, R); if (id === 'iki') R.kara = ss(12.0, 12.15, lt); } }));
  return M.bitir(SCENES, { kapak: T0.son + 7.6, kart, nota: KD_SES });
};
