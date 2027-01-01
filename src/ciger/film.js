'use strict';
/* Kaçak Ciğer: istasyonda herkesin bir organı eksiktir, kimse şikâyetçi değildir. Ana serinin tek sağ kalan kopyası, Dedektif Joseph Warton, kaçakçı doktoru bulur; kelepçeyi takarken kendi ciğeri iflas eder.
   Kara film sonuna kadar ciddi oynanır, espriyi yalnız son cümle bozar (oyunda palyaço ciğeri sıkılınca gerçekten korna gibi öter: _liver.dm, TRAIT_COMEDY_METABOLISM). Kan gösterilmez.
   Bağlar: morg çekmecesindeki Joseph ana seriden, kutuda atan kalp personel müdürünündür (kaptanınkini Nanites'te ninja ezdi).
   Set: yeni MetaStation haritasının gerçek morgu ve ameliyathanesi (tavanlı 3B iç mekân, ic: true). Motor: src/film25/motor.js, sprite: tools/extract_ciger.py, ses: src/ciger/sound.js (sahne süreleri ortaktır: CG_S) */
const FILM = async () => {
  const S_ = CG_S, DUR = S_.reduce((a, s) => a + s[1], 0), T0 = {}; { let a = 0; for (const [id, d] of S_) { T0[id] = a; a += d; } }
  const MORG = [62, 82, 119, 137], AME = [38, 55, 99, 115], OX = 47, OZ = 107.5;                       // ameliyat masası odanın ortasında (gerçek 3B masa: 46..48 × 107)
  const ORTA = ['44,105', '44,109', '47,110', '48,107', '47,107', '48,109:prop', '48,110:prop', '44,104:prop', '45,104:prop', '46,104:prop', '44,110:prop', '45,110:prop', '46,110:prop', '44,107', '43,104'];
  const MASA = [[46, 107, 'tb_reinf_4', 4], [47, 107, 'tb_reinf_8', 8]];
  const SETS = {
    morg: { rgn: MORG, ic: true, hide: ['67,128', '72,127', '72,128', '70,128', '69,128'], tavan: true, kis: 0.95, hale: 0.5 },
    ame: { rgn: AME, ic: true, hide: ORTA, table: MASA, tavan: true, kis: 0.95, hale: 0.5 },
    ameA: { rgn: AME, ic: true, hide: [...ORTA, '49,106'], table: MASA, tavan: true, kis: 0.95, hale: 0.5 },          // koridor kapısı açık
  };
  const ITEMS = {
    fener: { n: 'fener', g: [3, 8], ax: 180, s: 0.62, e: 0.12 }, silah: { n: 'silah', g: [3, 10], ax: 90, s: 0.6 }, sise: { n: 'sise', g: [5, 9], ax: 0, s: 0.6, e: 0.22 }, kelep: { n: 'kelep', g: [10, 3], ax: 180, s: 0.5, e: 0.3 },
    defter: { n: 'defter', g: [7, 14], ax: 0, s: 0.6, e: 0.2 }, zippo: { n: 'zippo', g: [3, 9], ax: 0, s: 0.5, e: 0.3 }, zippoA: { n: 'zippoA', g: [3, 13], ax: 0, s: 0.5, e: 0.8 }, nester: { n: 'a_scalpel', g: [26, 4], ax: 90, s: 0.5, e: 0.4 }, pens: { n: 'a_hemostat', g: [14, 4], ax: 40, s: 0.55, e: 0.4 },
  };
  const M = await MOTOR25({ assets: CG_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, boyut, tell, glide, person, drawItem, sip } = M;
  const RAD = Math.PI / 180, C = { det: '#8fd0ff', dok: '#ffe3a0', mely: '#d59aff', kar: '#e0a860', pal: '#ff8fd0' };

  // --- Kamera: odanın içinde, göz hizasında. d: gerçek uzaklık (karo)
  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 4, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 46, roll: (o.roll || 0) * RAD, goz: o.goz }; };
  const kes = (lt, L) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son ?? a + 5; L[i][1](clamp((lt - a) / (b - a)), lt - a); return i; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];
  const yana = (x, z, d) => [x + Math.cos(YAW * RAD) * d, z - Math.sin(YAW * RAD) * d];                  // ekranda sağa kaydırır

  // --- Oyuncular
  const cip = (x, z, t, d, k = 1, y = 0.86) => { if (d === 'n' || k <= 0) return; const v = (t % 1.4 < 0.7 ? 1 : 0.08) * k, [a, b] = one(...yana(x, z, d === 'e' ? 0.03 : d === 'w' ? -0.03 : 0.05), 0.06); vGlow(a, y + 0.02, b, 0.09, [1, 0.12, 0.08], 0.85 * v); vBB('px', a, b, { y, s: 0.18, tint: [1, 0.2, 0.16], e: 1.5 * v + 0.05 }); };
  const det = (x, z, dir, t, o = {}) => { const d = gor(dir); person({ x, z, t, e: 0.14, ...o, who: (o.k || 'det') + 'S', dir: d, hat: null }); cip(x, z, t, d, o.cip ?? 1, 0.86 + (o.y || 0)); if (!o.k && o.duman) tutun(x, z, t, d, o.duman); return d; };
  const dok = (x, z, dir, t, o = {}) => { const d = gor(dir); person({ who: o.k || 'dok', x, z, dir: d, t, e: 0.16, ...o }); return d; };
  const kisi = (who, x, z, dir, t, o = {}) => person({ who, x, z, dir: gor(dir), t, e: 0.16, ...o });
  const tutun = (x, z, t, d, k = 1, h = 0.95) => { const [a, b] = one(...yana(x, z, d === 'e' ? 0.27 : d === 'w' ? -0.27 : 0.1), 0.05); for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1; vBB('fx_smoke' + i % 4, a + Math.sin(u * 7 + i * 2) * 0.05 * (1 + u), b, { y: h + u * 0.75, s: 0.06 + u * 0.3, a: 0.34 * k * Math.sin(u * Math.PI), alpha: true, tint: [0.8, 0.84, 0.95] }); } };
  const sis = (x, z, t, n, w, k = 1, tint = [0.6, 0.72, 0.95]) => { for (let i = 0; i < n; i++) { const u = (t * 0.05 + hash(i, 3)) % 1; vBB('fx_smoke' + i % 4, x - w / 2 + ((hash(i, 1) * w + t * 0.12) % w), z - 1 + hash(i, 2) * 2, { y: -0.3 + hash(i, 4) * 0.25, s: 1.1 + hash(i, 5) * 0.8, a: 0.13 * k * Math.sin(u * Math.PI), alpha: true, tint }); } };

  // Dümdüz yatan (kullanıcı kararı: masada eğik durmaz): sprite yere paralel, kalınlığı üst üste dilimlerden. Kamera yukarıdan (tilt ≥ 20) bakmalı. Gövde x boyunca, bas: başın yanı
  const duzYatan = (n, x, z, y, { s = 1.12, bas = 1, tint = [1, 1, 1], e = 0.2, kal = 0.15 } = {}) => {
    const k = s / 32, L = 16 * k, N = 7; for (let i = 0; i <= N; i++) { const v = i / N, c = 1 - 0.03 * (i === N ? 0 : 1), q = (l, px) => [x + bas * l, y + kal * v, z - (px - 16) * k * c], m = i === N ? 1 : 0.5 + 0.3 * v; vYuzey(n, [q(L, 0), q(L, 32), q(-L, 32), q(-L, 0)], { e, n: [0, 1, 0], tint: tint.map((w) => w * m) }); }
  };
  // Yere düşmüş şapka ve mataradan içiş: matara yandan kalkar, ağzı dudağa değer, dibi yukarı döner
  const sapka = (x, z) => { const w = 0.24, h = 0.17; vShadow(x, z, 0.24, 0.5); vYuzey('sapka', [[x - w, 0.03, z - h], [x + w, 0.03, z - h], [x + w, 0.03, z + h], [x - w, 0.03, z + h]], { n: [0, 1, 0], e: 0.14 }); };
  // Dudak detNS_e0'ın 9. satırında, yüzün ön kenarındadır: gövde ortasına göre (0.15, 0.285). Gövde geriye yaslanınca (r) dudak da döner; matara boynunun ucu hep dudağa oturur.
  const YASLAN = 0.13;
  const icis = (x, z, k, t) => {
    const Hh = boyut('sise')[1] / 64 * 0.46 * 1.2, r = YASLAN * k, mx = 0.125 * Math.cos(r) - 0.295 * Math.sin(r), my = 0.672 + 0.15 * Math.sin(r) + 0.295 * Math.cos(r);
    const a = lerp(0, 1.9, ss(0.25, 1, k)) + (k > 0.95 ? Math.sin(t * 9) * 0.04 : 0), h = ss(0, 0.75, k), nx = lerp(0.24, mx, h), ny = lerp(0.62, my, h);
    const [p, q] = one(...yana(x, z, nx + Math.sin(a) * Hh), 0.05); vBB('sise', p, q, { y: ny - Math.cos(a) * Hh - Hh, s: 0.46, rot: a, e: 0.22 });
  };
  // --- Eşya: masa, kutular, kalp
  // Sırtüstü yatan: gövde ekran boyunca uzanır, kameraya doğru hafif eğik bir yüzeydir. bas: başın ekrandaki yanı (1 sağ, -1 sol), eg: eğim
  const yatan = (n, x, z, y, { s = 1.12, bas = 1, eg = 42, tint, e = 0.2 } = {}) => {
    const a = YAW * RAD, k = s / 32, L = 17.6 * k, sx = Math.cos(a) * bas, sz = -Math.sin(a) * bas, ce = Math.cos(eg * RAD), ux = -Math.sin(a) * ce, uz = -Math.cos(a) * ce, uy = Math.sin(eg * RAD);
    const q = (l, px) => { const h = (px - 7) * k; return [x + sx * l + ux * h, y + uy * h, z + sz * l + uz * h]; };
    vYuzey(n, [q(L, 0), q(L, 32), q(-L, 32), q(-L, 0)], { e, tint });
  };
  const KUTU = (x, z, y, t, o = {}) => { const s = o.s || 0.62; vBB(o.acik ? 'kutuA' : 'kutu', x, z, { y, s, e: 0.16 + (o.parla || 0), tint: o.tint }); };
  const buhar = (x, y, z, d, k = 1) => { if (d < 0 || d > 2.4) return; for (let i = 0; i < 7; i++) { const a = hash(i, 8) * 6.28, v = 0.3 * (0.4 + hash(i, 9)); vBB('fx_smoke' + i % 4, x + Math.cos(a) * v * Math.sqrt(d), z + 0.02, { y: y + d * 0.1 * hash(i, 7), s: 0.16 + d * 0.16, a: 0.5 * k * (1 - d / 2.4), alpha: true, tint: [0.75, 0.9, 1] }); } };
  const kalp = (x, y, z, t, s = 0.9) => { const u = (t % 0.9) / 0.9, v = u < 0.12 ? u / 0.12 : Math.max(0, 1 - (u - 0.12) / 0.35); vBB('kalp' + (u < 0.15 ? 1 : u < 0.35 ? 2 : 0), x, z, { y: y - 0.05 * v, s: s * (1 + 0.1 * v), e: 0.35 }); return v; };
  const sars = (R, d, k, h = 7) => { if (d >= 0) R.shake = Math.max(R.shake, k * Math.exp(-d * h)); };

  // --- Işık: karanlık oda; yalnız yazılan lambalar
  const gece = (R, o = {}) => { R.harita = o.harita ?? 0.04; R.oz = o.oz ?? 0.3; R.taban = o.taban ?? 0.3; R.amb = o.amb || [0.055, 0.065, 0.1]; };
  const LAMBA = (R, k = 1, o = {}) => R.isik.push({ p: [OX, 1.9, OZ], hedef: [OX, 0, OZ + 0.02], aci: 52, yum: 0.55, renk: '#fff0d4', guc: 1.55 * k, r: 5, golge: 1, huzme: 0.8 * k, ...o });
  const yesil = (R, k = 1) => R.isik.push({ p: [44.9, 0.9, 107.5], renk: '#9dff4a', guc: 0.55 * k, r: 3.2 });

  const SC = {
    /* 1 — Morg: üç gece, dokuz organ, sıfır şikâyet */
    morg: { card: ['MORG · 03.40', 'KAÇAK CİĞER'], draw(lt, t, R) {
      const D = [70.5, 129.3], acl = ss(9.5, 10.6, lt);
      kes(lt, Object.assign([
        [0, (u) => cam(R, 70.4, lerp(0.62, 0.72, u), 129.2, lerp(5.6, 5.0, u), 3, 82)],
        [5.2, (u) => cam(R, D[0], 0.95, D[1], lerp(2.5, 2.2, u), 2, 52)],
        [9.3, (u) => cam(R, 71.3, 0.62, 129.9, lerp(3.0, 2.7, u), 15, 66)],
        [13.4, (u) => cam(R, D[0], 0.98, D[1], lerp(1.7, 1.4, u), 2, 48)],
      ], { son: 18 }));
      gece(R, { amb: [0.05, 0.062, 0.1] });
      const d = glide(lt, [[0.4, 67.6, 128.6, 'e'], [4.2, D[0], D[1], 'e'], [5.0, D[0], D[1], 'e'], [5.2, D[0], D[1], 'e']]), yon = lt > 8.6 ? 's' : 'e';
      det(d.x, d.z, lt < 5 ? d.dir : yon, t, { duman: 1 });
      if (lt > 9.3) {                                                         // çekmece güneydeki dolaptan odaya doğru kayar; başı dedektiften yana
        const z = lerp(131.5, 130.35, acl), Y = 0.34; vShadow(71.5, z, 0.55, 0.5 * acl); vFlat('morguet', 71.02, z - 0.72, 71.98, z + 0.9, Y, { e: 0.12 });
        vYuzey('px', [[71.02, Y, z - 0.72], [71.02, Y, z + 0.9], [71.02, Y - 0.09, z + 0.9], [71.02, Y - 0.09, z - 0.72]], { tint: [0.2, 0.21, 0.23], n: [-1, 0, 0] }); vYuzey('px', [[71.98, Y, z + 0.9], [71.98, Y, z - 0.72], [71.98, Y - 0.09, z - 0.72], [71.98, Y - 0.09, z + 0.9]], { tint: [0.2, 0.21, 0.23], n: [1, 0, 0] }); vYuzey('px', [[71.98, Y, z - 0.72], [71.02, Y, z - 0.72], [71.02, Y - 0.09, z - 0.72], [71.98, Y - 0.09, z - 0.72]], { tint: [0.28, 0.29, 0.32], n: [0, 0, -1] });
        if (acl > 0.05) yatan('olu_s0', 71.5 + 0.2 * Math.sin(YAW * RAD), z + 0.05, Y + 0.01, { bas: Math.sin(YAW * RAD) < 0 ? -1 : 1, s: 1.05 }); buhar(71.5, 0.45, z - 0.4, lt - 9.7);
      }
      sis(71, 129.5, t, 16, 9);
      R.isik.push({ p: [66.2, 1.7, 128.5], hedef: [71.5, 0.3, 129.6], aci: 34, yum: 0.5, renk: '#a8c6ff', guc: 9 * (lt < 5.2 ? 1 : 0.55), r: 11, golge: 1, huzme: 0.4 });   // kapıdan giren koridor ışığı
      R.isik.push({ p: [71.5, 1.9, 130.1], hedef: [71.5, 0, 130.1], aci: 40, yum: 0.6, renk: '#d6e6ff', guc: 1.2 + 1.6 * acl, r: 3.6, huzme: 0.16 + 0.2 * acl });
      if (lt > 5.2) R.isik.push({ p: [73.4, 1.1, 128.4], hedef: [D[0], 0.9, D[1]], aci: 44, renk: '#ffb070', guc: 1.5, r: 4 });
      tell('Üç gece. Dokuz organ.', d.x, d.z, 5.5, 7.2, lt, C.det, 1.5); tell('Sıfır şikâyet.', d.x, d.z, 7.5, 9.1, lt, C.det, 1.5);
      tell('Bunu tanıyorum.', D[0], D[1], 11.2, 12.9, lt, C.det, 1.5); tell('Benim.', D[0], D[1], 14.1, 15.4, lt, C.det, 1.42); tell('Ciğerini almışlar.', D[0], D[1], 15.9, 17.7, lt, C.det, 1.42);
    } },

    /* 2 — Tanıklar: aynı ışık, aynı kadraj, üç kişi */
    tanik: { card: ['', ''], draw(lt, t, R) {
      const X = 72.2, Z = 129.3, K = [['mely', 0], ['karS', 6.2], ['pal', 11.6]], i = lt < 6.2 ? 0 : lt < 11.6 ? 1 : 2, a = lt - K[i][1], not = lt >= 17.4;
      if (not) { cam(R, X, 0.9, Z, 2, 0, 0, { goz: 1 }); R.kara = 1; return; }
      const yakin = i === 2 && a > 2.9;
      cam(R, X - 0.1, yakin ? 0.86 : 0.84, yakin ? Z : Z + 0.25, yakin ? lerp(1.9, 1.6, ss(2.9, 5.8, a)) : lerp(3.0, 2.85, a / 6), 2, yakin ? 90 : 97);
      gece(R, { amb: [0.04, 0.05, 0.08] });
      kisi(K[i][0], X, Z, 'e', t, { hat: 0, shake: 0 });
      if (!yakin) { const [x, z] = [73.55, 130.3]; det(x, z, 'w', t, { item: 'defter', ang: 10, duman: 0.8 }); }
      sis(71, 129.5, t, 12, 8, 0.8);
      R.isik.push({ p: [X + 0.1, 1.9, Z], hedef: [X, 0, Z], aci: 42, yum: 0.45, renk: '#fff0d4', guc: 3.6, r: 4.4, golge: 1, huzme: 0.42 }, { p: [X + 1.6, 0.9, Z - 0.3], renk: '#ffe2b8', guc: 0.9, r: 2.6 }, { p: [66.2, 1.7, 128.5], hedef: [72, 0.3, 129.6], aci: 30, renk: '#88aaff', guc: 4, r: 10 });
      if (i === 0) { tell('Neyin eksik?', 73.5, 130.3, 0.5, 1.9, lt, C.det, 1.52); tell('Böbreğim.', X, Z, 2.2, 3.5, lt, C.mely, 1.5); tell('İki tane vardı zaten.', X, Z, 3.9, 5.8, lt, C.mely, 1.5); }
      if (i === 1) { tell('Midem.', X, Z, 7.0, 8.3, lt, C.kar, 1.5); tell('Dört kilo verdim.', X, Z, 9.0, 11.0, lt, C.kar, 1.5); }
      if (i === 2) { tell('Artık ötmüyorum.', X, Z, 14.9, 17.1, lt, C.pal, 1.42); }
    } },

    /* 3 — Baskın: karanlık ameliyathane, etiketli kutular, atan kalp */
    baskin: { card: ['', ''], draw(lt, t, R) {
      const MZ = 104.62, KX = [44.55, 45.2, 45.85, 46.5], isik = lt > 16.9, AC = [5.6, 7.7, 9.8];
      kes(lt, Object.assign([
        [0, (u) => cam(R, 47.6, 0.78, 106.6, lerp(3.3, 2.9, u), 2, -84)],
        [4.4, (u) => cam(R, KX[0] + 0.1, 0.72, MZ, 1.55, 9, 8)],
        [6.6, (u) => cam(R, KX[1] + 0.05, 0.72, MZ, 1.55, 9, 2)],
        [8.7, (u) => cam(R, KX[2], lerp(0.72, 0.8, u), MZ, lerp(1.5, 1.05, u), 7, -6)],
        [12.3, (u) => cam(R, 45.9, 0.96, 105.5, lerp(1.9, 1.75, u), 1, 172)],
        [16.9, (u) => cam(R, 47.9, 0.92, 107.0, lerp(2.5, 2.1, u), 3, -30)],
      ], { son: 22.6 }));
      gece(R, { amb: isik ? [0.06, 0.065, 0.085] : [0.03, 0.038, 0.062], harita: isik ? 0.06 : 0.02 });
      const d = lt < 4.4 ? glide(lt, [[0.9, 50.6, 106.5, 'w'], [3.4, 47.9, 106.5, 'w']]) : { x: 45.9, z: 105.5, dir: lt < 15.4 ? 'n' : 's' }, k = [0, 1, 2].findLast((i) => lt >= AC[i] - 1) ?? -1;
      const h = lt < 4.4 ? [lerp(48.5, 45.2, ss(1.6, 4.2, lt)), 0.55, lerp(107.5, 104.6, ss(1.6, 4.2, lt))] : [KX[Math.max(0, k)], 0.6, MZ], yakin = lt >= 4.4 && lt < 12.3;
      if (!yakin) det(d.x, d.z, d.dir, t, { item: 'fener', ang: 100 });
      KX.forEach((x, i) => { const a = i < 3 ? lt - AC[i] : -1; KUTU(x, MZ, 0.49, t, { acik: a >= 0, parla: a >= 0 ? 0.2 : 0 }); if (a >= 0) { const y = 0.66 + 0.1 * ss(0, 0.5, a), [p, q] = one(x, MZ, 0.05); if (i === 2 && lt > 12.3 && lt < 16.9) return; if (i === 2) { const v = kalp(p, y - 0.13, q, t, 1.0); if (yakin) R.isik.push({ p: [x, 0.95, MZ + 0.3], renk: '#ff5a50', guc: 0.5 + 1.3 * v, r: 1.6 }); } else vBB(i ? 'o_stomach' : 'o_kidneys', p, q, { y, s: 0.5, e: 0.3 }); buhar(x, 0.66, MZ + 0.08, a); } });
      if (isik) { dok(48.35, 107.1, 'w', t); R.isik.push({ p: [47.2, 1.2, 108.9], hedef: [48.3, 0.95, 107.1], aci: 40, renk: '#ffe0bc', guc: 3.2, r: 4 }); LAMBA(R, lt < 17.25 ? (Math.floor(lt * 22) % 2 ? 1 : 0.25) : 1); yesil(R); }
      R.isik.push({ p: [d.x, 0.75, d.z + (lt < 4.4 ? 0 : 0.35)], hedef: h, aci: yakin ? 24 : 17, yum: 0.5, renk: '#fff2d8', guc: isik ? 0.6 : yakin ? 2.4 : lt > 12.3 ? 1.6 : 5.5, r: 8, golge: 1, huzme: yakin ? 0.1 : 0.6 });
      if (!isik) R.isik.push({ p: [52, 1.6, 106.5], hedef: [47, 0.2, 106.5], aci: 30, yum: 0.5, renk: '#9dbcff', guc: lt < 12.3 ? 7 : 3, r: 8, golge: 1, huzme: 0.3 }, { p: [h[0], 1.05, h[2] + 0.5], renk: '#ffe2b8', guc: lt > 12.3 && !isik ? 1.1 : 0.45, r: 2.4 });
      sis(47, 106.5, t, 12, 7, 0.7);
      tell('Hâlâ atıyor.', KX[2], MZ, 10.4, 12.1, lt, C.det, 1.12); 
      tell('Personel müdürünün.', 46.3, 105.8, 12.8, 14.6, lt, C.dok, 1.5); tell('Yokluğunu kimse fark etmedi.', 46.3, 105.8, 14.9, 16.7, lt, C.dok, 1.5);
      tell('Hoş geldin, dedektif.', 48.35, 107.1, 18.2, 20.0, lt, C.dok, 1.52); tell('Geç kaldın.', 48.35, 107.1, 20.4, 22.0, lt, C.dok, 1.52);
    } },

    /* 4 — Yüzleşme: masanın iki yanında iki adam, tek lamba */
    yuz: { card: ['', ''], draw(lt, t, R) {
      const A = [45.55, 107.45], B = [48.45, 107.45];
      kes(lt, Object.assign([
        [0, (u) => cam(R, OX, 0.86, OZ, lerp(3.6, 3.2, u), 3, 0)],
        [5.0, (u) => cam(R, B[0] - 0.05, 0.98, B[1], lerp(1.85, 1.7, u), 1, -52)],
        [7.4, (u) => cam(R, A[0] + 0.05, 0.98, A[1], lerp(1.85, 1.7, u), 1, 52)],
        [9.9, (u) => cam(R, B[0] - 0.05, 1.0, B[1], lerp(1.6, 1.3, u), -2, -40)],
        [14.9, (u) => cam(R, A[0] + 0.35, 0.95, A[1], lerp(2.3, 2.2, u), 2, 62)],
        [17.0, (u) => cam(R, B[0] - 0.3, 0.95, B[1], lerp(2.2, 2.05, u), 2, -62)],
        [20.9, (u) => cam(R, A[0], 0.98, A[1], lerp(1.7, 1.5, u), 0, 30)],
        [24.9, (u) => cam(R, B[0], 1.0, B[1], lerp(1.5, 1.3, u), -2, -34)],
        [28.5, (u) => cam(R, OX, 0.9, OZ, lerp(3.1, 2.4, u), 3, 0)],
      ], { son: 33.4 }));
      gece(R); LAMBA(R); yesil(R); sis(46.5, 107, t, 10, 6, 0.6);
      const yud = ss(21.5, 21.95, lt) * (1 - ss(23.0, 23.45, lt)), uz = ss(29.8, 30.4, lt), tak = lt > 31.3;
      const X = lerp(A[0], A[0] + 0.1, ss(28.6, 29.5, lt)), Y = lerp(B[0], B[0] - 0.1, uz);
      const it = lt > 20.9 && lt < 24.9 ? {} : lt > 28.7 && !tak ? { item: 'kelep', ang: 95, thrust: 0.06 + 0.2 * uz } : {};
      det(X, A[1], 'e', t, { ...it, ...(yud > 0.02 ? { k: 'detN', lean: -YASLAN * yud } : { duman: 1 }) });
      if (lt > 20.9 && lt < 24.9) icis(X, A[1], yud, t);
      dok(Y, B[1], 'w', t, tak ? { item: 'kelep', ang: 110 } : {});
      // Yüzlere vuran karşı ışık: dedektife soğuk, doktora sıcak kenar
      R.isik.push({ p: [44.6, 1.3, 109.2], hedef: [A[0], 0.95, A[1]], aci: 40, renk: '#a8c0ff', guc: 3.4, r: 4 }, { p: [47.9, 1.3, 109.3], hedef: [B[0], 0.95, B[1]], aci: 40, renk: '#ffe0bc', guc: 3.4, r: 4 });
      tell('Bitti, doktor.', X, A[1], 2.6, 4.5, lt, C.det, 1.52); tell('Şikâyet eden var mı?', Y, B[1], 5.3, 7.1, lt, C.dok, 1.5); tell('...Yok.', X, A[1], 8.1, 9.6, lt, C.det, 1.5);
      tell('Ben çalmıyorum.', Y, B[1], 10.4, 12.1, lt, C.dok, 1.46); tell('Yeniden dağıtıyorum.', Y, B[1], 12.5, 14.6, lt, C.dok, 1.46);
      tell('Hademenin böbreği?', X, A[1], 15.1, 16.8, lt, C.det, 1.52); tell('Şefte. Artık üç tane var.', Y, B[1], 17.3, 19.1, lt, C.dok, 1.5); tell('Çok mutlu.', Y, B[1], 19.3, 20.7, lt, C.dok, 1.5);
      tell('Günde kaç tane?', B[0] - 1.9, B[1], 23.1, 24.7, lt, C.dok, 1.5); tell('Saymıyorum.', A[0] + 1.9, A[1], 25.0, 26.4, lt, C.det, 1.46); tell('Ciğerin sayıyor.', Y, B[1], 26.8, 28.4, lt, C.dok, 1.46);
      tell('Ellerini uzat.', X, A[1], 29.0, 30.6, lt, C.det, 1.5);
    } },

    /* 5 — Çöküş: kelepçe yarım, kapı açık */
    cokus: { card: ['', ''], draw(lt, t, R) {
      const A = [45.65, 107.45], B = [48.35, 107.45], dus = ss(3.2, 3.75, lt), yer = lt >= 3.75, sen = lt < 3.2 ? Math.sin(lt * 3.1) * 3.4 * ss(0.3, 2.6, lt) : 0;
      const yol = glide(lt, [[6.6, B[0], B[1], 'w'], [7.0, B[0], B[1], 'e'], [7.9, 48.35, 106.6, 'n'], [9.8, 48.9, 106.5, 'e']]), don = lt > 12.0;
      kes(lt, Object.assign([
        [0, (u) => cam(R, A[0], 0.98, A[1], lerp(1.6, 1.15, u), 0, 24, { roll: -9 * u + sen })],
        [3.1, (u) => cam(R, 46.95, 0.5, 107.9, 3.1, 24, 4)],
        [6.3, (u) => cam(R, 47.8, 0.66, 106.5, lerp(3.2, 3.4, u), 2, -90)],
        [10.6, (u) => cam(R, 48.85, 1.0, 106.5, lerp(1.9, 1.35, u), 0, don ? -62 : -62)],
        [15.5, (u) => cam(R, 48.7, 0.78, 106.5, lerp(1.25, 1.05, u), 2, -50)],
      ], { son: 18 }));
      gece(R); LAMBA(R, 1); sis(46.5, 107, t, 10, 6, 0.6);
      if (!yer) det(A[0], A[1] + 0.45 * dus, 'e', t, { k: lt > 1.6 ? 'detN' : 'det', shake: lt > 0.6 ? 0.012 : 0, rot: -1.5 * dus, y: -0.3 * dus });
      else { vShadow(45.7, 108.55, 0.8, 0.6); duzYatan('detN_s0', 45.7, 108.55, 0.03); sapka(46.75, 108.75); }
      const s = lt - 2.5; if (s > 0) { const [a, b] = [lerp(45.4, 44.75, ss(0, 0.5, s)), 108.5]; vBB('sise', a, b, { y: Math.max(0.0, 0.5 - s * s * 2.4), s: 0.55, rot: clamp(s * 3, 0, 1.57), e: 0.2 }); }
      const eld = lt > 16.4;
      dok(yol.x, yol.z, lt < 6.8 ? 'w' : don ? 'w' : yol.dir, t, { k: eld ? 'dokE' : 'dok', item: eld ? undefined : 'kelep', ang: 165 + 8 * Math.sin(t * 3) * Math.exp(-Math.max(0, lt - 9.6)), lift: eld && lt < 17 ? 0.1 : 0 });
      R.isik.push({ p: [52, 1.6, 106.5], hedef: [47, 0.2, 106.6], aci: 32, yum: 0.5, renk: '#c4d6ff', guc: lt > 6.2 ? 6 : 2.4, r: 9, golge: 1, huzme: lt > 6.2 ? 0.5 : 0.15 });
      R.isik.push({ p: [45.9, 1.6, 110], hedef: [45.7, 0.1, 108.6], aci: 34, renk: '#c8d6ff', guc: lt > 3.1 && lt < 6.3 ? 2.2 : 0, r: 4 }); if (lt < 3.2) R.isik.push({ p: [44.6, 1.3, 109.2], hedef: [A[0], 0.95, A[1]], aci: 40, renk: '#a8c0ff', guc: 3.4, r: 4 }); if (lt > 10.6) R.isik.push({ p: [47.2, 1.2, 107.6], hedef: [48.5, 1, 106.5], aci: 46, renk: '#ffe2b8', guc: 1.5, r: 3.5 });
      R.kara = lt < 3.2 ? 0.55 * Math.pow(Math.max(0, Math.sin(lt * 3.3)), 3) * ss(0.8, 2.4, lt) : 0; sars(R, lt - 3.75, 0.1);
      tell('Dok...', A[0], A[1], 1.7, 2.9, lt, C.det, 1.48); tell('Mesaim bitmişti.', 48.9, 106.5, 13.3, 15.2, lt, C.dok, 1.44);
    } },

    /* 6 — Ameliyat: on bir kara ciğer, bir kutu */
    amel: { card: ['', ''], draw(lt, t, R) {
      const DZ = 106.72, duz = lt > 9.1 && lt < 18.3, MZ = 104.62, K = lt - 14.0;
      const s = kes(lt, Object.assign([
        [0, (u) => cam(R, OX, 0.74, OZ, lerp(2.7, 2.3, u), 22, 0)],
        [2.6, (u) => cam(R, OX, 1.05, DZ, 1.15, -2, 10)],
        [3.5, (u) => cam(R, OX + 0.05, 0.78, OZ - 0.05, lerp(1.7, 1.55, u), 36, -12)],
        [4.4, (u) => cam(R, OX, 0.78, OZ - 0.05, lerp(1.65, 1.5, u), 36, 14)],
        [5.3, (u) => cam(R, OX, 1.05, DZ, lerp(1.5, 1.35, u), -2, -12)],
        [7.5, (u) => cam(R, lerp(44.3, 46.7, u), 0.68, MZ, 1.25, 11, 0)],
        [10.2, (u) => cam(R, OX, 0.8, OZ - 0.05, lerp(2.0, 1.75, u), 32, 8)],
        [12.4, (u) => cam(R, 47.0, 0.72, MZ, lerp(2.0, 0.95, u), 8, -4)],
        [15.4, (u) => cam(R, OX, 1.02, DZ, lerp(1.55, 1.35, u), -3, 0)],
        [18.3, (u) => cam(R, OX, 0.78, OZ, lerp(1.8, 2.5, u), 30, 0)],
      ], { son: 21.4 }));
      gece(R, { amb: [0.05, 0.056, 0.08] }); sis(46.5, 107, t, 8, 6, 0.5);
      const raf = s === 5 || s === 7, al = ss(13.9, 14.9, lt);
      if (raf) { for (let i = 0; i < 11; i++) vBB('o_liver_x', 44.3 + i * 0.215, MZ + (i % 2) * 0.09, { y: 0.505, s: 0.5, e: 0.2 });
        KUTU(47.0, MZ, 0.49, t, { acik: lt > 13.6, parla: 0.05 }); vShadow(47, MZ, 0.3, 0.3);
        if (lt > 13.6) { const [a, b] = one(47.0, MZ, 0.05); vGlow(a, 0.86 + 0.1 * al, b - 0.02, 0.5 * al, [1, 0.85, 0.5], 0.55 * al); vBB('o_liver', a, b, { y: 0.66 + 0.14 * al, s: 0.6, e: 0.35 + 0.3 * al }); buhar(47, 0.66, MZ + 0.08, lt - 13.6); }
        R.isik.push({ p: [45.5, 1.7, 105.6], hedef: [45.6, 0.5, MZ], aci: 62, renk: '#cfe0ff', guc: s === 7 ? 1.1 : 2.4, r: 4 }, { p: [47, 1.75, 104.9], hedef: [47, 0.5, MZ], aci: 26, yum: 0.5, renk: '#ffe0a0', guc: s === 7 ? 1.2 + 1.3 * al : 0.4, r: 3, huzme: s === 7 ? 0.5 * al : 0, golge: 1 });
        if (s === 7) { tell('Bir tane kaldı.', 47, MZ, 12.7, 14.0, lt, C.dok, 1.22); }
      } else {
        LAMBA(R, 1, { guc: 1.5 }); yesil(R, 1.2);
        // Doktor her işte yerini değiştirir, gövdeye eğilir; alet kesinin üstünde çalışır
        const KX = OX - 0.02, KZ = OZ + 0.02, UY = 0.67, el = s === 2 ? 0.14 : s === 3 ? -0.14 : s === 6 ? 0.1 * Math.sin((lt - 10.2) * 2.4) : s === 9 ? -0.1 : 0, ig = s === 2 || s === 3 || s === 9 ? 0.04 + 0.03 * Math.sin(lt * 7) : 0;
        dok(KX + el, DZ + 0.06 + ig, 's', t, { k: 'dokM', ...(s === 0 ? { item: 'nester', ang: 20, lift: 0.14 + 0.1 * ss(1.6, 2.2, lt) } : s === 1 ? { item: 'nester', ang: 10, lift: 0.3 } : {}) });
        duzYatan('detU_s0', OX, OZ, 0.51, { tint: [0.9, 0.9, 0.92] });
        const kesi = lt < 3.5 ? 0 : lt < 4.3 ? (lt - 3.5) / 0.8 : lt > 18.9 ? 1 - ss(18.9, 20.2, lt) : 1, acik = ss(4.5, 5.0, lt) * (1 - ss(18.5, 19.0, lt)), yy = UY + 0.008;
        const ser = (x0, x1, h, y, c) => vYuzey('px', [[x0, y, KZ - h], [x1, y, KZ - h], [x1, y, KZ + h], [x0, y, KZ + h]], { n: [0, 1, 0], tint: c, e: 0.16 });
        if (kesi > 0) { const a = KX - 0.17, b = a + 0.34 * kesi; ser(a, b, 0.014 + 0.045 * acik, yy, [0.62, 0.06, 0.06]); if (acik > 0.1) ser(a + 0.03, b - 0.03, 0.036 * acik, yy + 0.004, [0.2, 0.02, 0.03]); }
        const alet = (n, x, z, y, rot, s_ = 0.32) => { vShadow(x, z, 0.06, 0.35); vBB(n, x, z, { y, s: s_, rot, e: 0.3 }); };
        if (s === 2) alet('a_scalpel', KX - 0.15 + 0.34 * kesi, KZ, UY + 0.01 + 0.012 * Math.abs(Math.sin(lt * 18)), -0.15 + 0.12 * Math.sin(lt * 18));
        if (s === 3) { alet('a_retractor', KX - 0.14, KZ - 0.05 - 0.04 * acik, UY + 0.01, 0.5); alet('a_hemostat', KX + 0.08 + 0.05 * Math.sin(lt * 9), KZ, UY + 0.03 + 0.03 * Math.sin(lt * 13), -0.5 + 0.2 * Math.sin(lt * 9)); }
        if (s === 6) { const c = ss(10.5, 11.3, lt), g = ss(11.3, 12.1, lt), x = lerp(KX, KX + 0.62, g), y = UY - 0.02 + 0.3 * c - 0.38 * g, z = lerp(KZ, OZ + 0.12, g); alet('a_hemostat', x + 0.04, z, y + 0.1, -0.3); vBB('o_liver_x', x, z + 0.01, { y, s: 0.36, e: 0.25, rot: 0.12 * Math.sin(lt * 6) * c * (1 - g) }); alet('a_retractor', KX - 0.14, KZ - 0.09, UY + 0.01, 0.5); }
        if (s === 9) { const k = ss(18.9, 20.2, lt); vBB('o_liver_x', KX + 0.62, OZ + 0.12, { y: 0.51, s: 0.36, e: 0.2 }); if (lt > 18.7) { const x = KX + 0.17 - 0.34 * k; alet('a_cautery', x, KZ, UY + 0.01, 0.3 + 0.1 * Math.sin(lt * 14)); vBB('fx_sparks' + Math.floor(t * 18) % 8, x, KZ + 0.02, { y: UY - 0.08, s: 0.24, e: 1.1 }); R.isik.push({ p: [x, UY + 0.2, KZ + 0.1], renk: '#ffc070', guc: 0.7 + 0.4 * Math.sin(t * 40), r: 1.2 }); } }
        sapka(45.4, 108.5);
        vBB(duz ? 'monD' : lt > 18.3 ? 'mon' + Math.floor(t * 8) % 8 : 'monH' + Math.floor(t * 12) % 8, OX - 1.2, 106.2, { y: 0.72, s: 0.95, e: 0.35, tint: [0.8, 0.84, 0.86] }); vGlow(OX - 1.2, 1.05, 106.25, 0.5, duz ? [1, 0.25, 0.2] : [0.4, 1, 0.6], 0.16);
        if (s >= 8) { const k = ss(15.4, 17.6, lt); if (k < 1) { vGlow(OX, lerp(0.9, 0.7, k), lerp(DZ + 0.2, OZ + 0.3, k), 0.26, [1, 0.85, 0.5], 0.35 * (1 - k)); vBB('o_liver', KX, lerp(DZ + 0.22, KZ, k), { y: lerp(0.84, 0.66, k), s: 0.36, e: 0.3, a: 1 - ss(0.85, 1, k), alpha: true }); } }
        R.isik.push({ p: [OX, 1.3, 109.4], hedef: [OX, 0.95, DZ], aci: 30, renk: '#ffe8c8', guc: 1.5, r: 3.4 }, { p: [44.4, 1.3, 106], renk: duz ? '#ff5040' : '#70ffa0', guc: duz ? 0.9 * (Math.floor(t * 3) % 2) : 0.35, r: 3 });
      }
      tell('Sana uyan bir ciğer lazım.', OX, DZ, 5.5, 7.3, lt, C.dok, 1.5); if (s === 5) tell('On bir Joseph\'e baktım. On biri de içmiş.', lerp(44.3, 46.7, ss(7.5, 10.2, lt)), MZ, 7.7, 10.0, lt, C.dok, 1.12);
      tell('...Kusura bakma, dedektif.', OX, DZ, 15.9, 17.9, lt, C.dok, 1.48); R.kara = ss(20.2, 21.2, lt);
    } },

    /* 7 — Sabah: fatura, sigara, son söz */
    son: { card: ['', ''], draw(lt, t, R) {
      const fat = lt >= 5.6 && lt < 10.6, G = [47.9, 106.5], KORNA = 23.1, d = lt - KORNA, yuru = lt > 26.6;
      if (fat) { cam(R, OX, 0.9, OZ, 2, 0, 0, { goz: 1 }); R.kara = 1; return; }
      const W = glide(lt, [[10.6, 46.6, 106.45, 'e'], [12.4, G[0], G[1], 'e'], [26.6, G[0], G[1], 'e'], [31.4, 50.9, 106.5, 'e']]);
      kes(lt, Object.assign([
        [0, (u) => cam(R, OX, 0.68, OZ, lerp(1.9, 2.3, u), 28, 10)],
        [10.6, (u) => cam(R, 47.5, 0.8, 106.5, lerp(3.2, 2.9, u), 2, -90)],
        [13.4, (u) => cam(R, G[0] + 0.1, 1.0, G[1], lerp(1.4, 1.25, u), 0, -14)],
        [17.0, (u) => cam(R, G[0] + 0.1, 0.98, G[1], lerp(2.0, 1.3, u), -2, 26)],
        [23.1 + 1.2, (u) => cam(R, G[0], 0.98, G[1], 1.5, 0, 0)],
        [26.4, (u) => cam(R, 47.9, 0.74, 106.5, lerp(3.3, 3.6, u), 2, -90)],
      ], { son: 31.2 }));
      // Sabah ışığı: camlı cepheden alçak ve sıcak girer
      gece(R, { amb: [0.2, 0.18, 0.18], harita: 0.22, oz: 0.42, taban: 0.36 });
      R.isik.push({ p: [56, 1.75, 106.3], hedef: [46.6, 0.25, 106.9], aci: 30, yum: 0.5, renk: '#ffc98a', guc: lt > 27.5 ? 9 : 12, r: 15, golge: 1, huzme: 0.55 }, { p: [44.6, 1.3, 109], hedef: [47.4, 0.8, 106.7], aci: 50, renk: '#88a8ff', guc: 1.5, r: 6 }); sis(47.5, 106.6, t, 12, 7, 0.9, [1, 0.8, 0.6]);
      if (lt < 5.6) { const uy = lt > 2.3; duzYatan(uy ? 'detG_s0' : 'detU_s0', OX, OZ, 0.51); { const c = Math.cos(0.2), q = Math.sin(0.2), K = (a, b) => [OX - 0.04 + a * c - b * q, 0.68, OZ + a * q + b * c]; vYuzey('kagit', [K(-0.13, -0.16), K(0.13, -0.16), K(0.13, 0.16), K(-0.13, 0.16)], { n: [0, 1, 0], e: 0.3 }); } R.isik.push({ p: [OX + 0.6, 1.5, 108.4], hedef: [OX, 0.8, OZ], aci: 40, renk: '#ffe4c0', guc: 1.3, r: 3.5 }); R.kara = 1 - ss(0.5, 2.0, lt); tell('...', OX + 0.5, OZ, 3.0, 4.4, lt, C.det, 1.25); }
      else {
        const yak = lt > 14.1 && lt < 15.9, icti = lt > 15.1, bak = lt > KORNA + 1.2 && lt < 26.4, yn = bak ? (lt < 25.3 ? 's' : 's') : 'e';
        det(W.x, W.z, yn, t, { k: icti ? undefined : 'detN', item: yak ? (lt > 14.35 ? 'zippoA' : 'zippo') : undefined, ang: 8, lift: 0.3 * ss(14.4, 14.8, lt) * (1 - ss(15.4, 15.8, lt)), thrust: 0.05, duman: icti ? 1 : 0 });
        if (yak && lt > 14.35) { const k = 0.85 + 0.15 * Math.sin(t * 31); const [a, b] = one(...yana(W.x, W.z, 0.25), 0.3); R.isik.push({ p: [a, 1.0, b], renk: '#ffa040', guc: 1.9 * k, r: 2.2 }); vGlow(a, 1.0, b - 0.25, 0.2, [1, 0.6, 0.2], 0.3 * k); }
        else if (lt > 13.4 && lt < 26.4) R.isik.push({ p: [W.x + 0.9, 1.1, W.z + 1.3], hedef: [W.x, 0.95, W.z], aci: 42, renk: '#ffd8a8', guc: 1.5, r: 3.5 });
        if (d > 0 && d < 1.6) { const [a, b] = one(...yana(W.x, W.z, 0.3), 0.06); for (let i = 0; i < 5; i++) vBB('fx_smoke' + i % 4, a + d * 0.3 * (0.4 + hash(i, 2)), b, { y: 0.85 + hash(i, 3) * 0.14, s: 0.12 + d * 0.24, a: 0.5 * (1 - d / 1.6), alpha: true }); }
      }
      tell('Kaç bakalım, doktor.', G[0], G[1], 17.5, 19.3, lt, C.det, 1.48); tell('Ciğerim yettiği sürece...', G[0], G[1], 19.7, 21.5, lt, C.det, 1.48); tell('...peşindeyim.', G[0], G[1], 21.8, 23.15, lt, C.det, 1.48);
    } },

    /* 8 — Uzaktan gelen ses */
    pal: { card: ['', ''], draw(lt, t, R) {
      const X = 72.2, Z = 129.3; cam(R, X - 0.1, 0.84, Z, lerp(2.6, 1.9, ss(0, 5, lt)), 2, 78); gece(R, { amb: [0.05, 0.06, 0.09] });
      kisi('pal', X, Z, lt < 1.5 ? 's' : 'e', t, { hat: 0 }); sis(71, 129.5, t, 12, 8, 0.8);
      R.isik.push({ p: [X + 0.1, 1.9, Z], hedef: [X, 0, Z], aci: 42, yum: 0.45, renk: '#fff0d4', guc: 3.6, r: 4.4, golge: 1, huzme: 0.42 }, { p: [X + 1.6, 0.9, Z - 0.3], renk: '#ffe2b8', guc: 0.9, r: 2.6 }, { p: [66.2, 1.7, 128.5], hedef: [72, 0.3, 129.6], aci: 30, renk: '#88aaff', guc: 4, r: 10 });
      tell('O benim.', X, Z, 2.6, 4.2, lt, C.pal, 1.46); R.kara = lt > 4.5 ? 1 : 0;
    } },
  };

  const kart = ({ t, g, u, W, H, txt }) => {
    const ET = (a, b, s) => { const k = t - T0.baskin - a; if (k > 0 && k < b) txt(s, 0.5, 0.8, 30, '#ffffff', 700, 'center', ss(0, 0.12, k) * (1 - ss(b - 0.12, b, k))); };
    ET(5.65, 0.94, 'BÖBREK · HADEME'); ET(7.75, 0.94, 'MİDE · KARGO'); ET(9.85, 2.4, 'KALP · PERSONEL MÜDÜRÜ');
    const kagit = (x, y, w, h, rot) => { g.save(); g.translate(x * W, y * H); g.rotate(rot); g.fillStyle = '#e9e6da'; g.fillRect(-w * u / 2, -h * u / 2, w * u, h * u); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(-w * u / 2, h * u / 2 - 8 * u, w * u, 8 * u); g.restore(); };
    const mur = (s, x, y, sz, r, al = 'left') => { g.save(); g.font = `700 ${sz * u}px 'Courier New',monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = r; g.fillText(s, x * W, y * H); g.restore(); };
    const n = t - T0.tanik - 17.4; if (n > 0 && n < 4.1) { kagit(0.5, 0.5, 560, 360, 0); const yaz = (s, x, y, sz, a, r = '#23262e') => { const q = cev(s); if (n > a) mur(q.slice(0, Math.ceil((n - a) * 26)), x, y, sz, r); };
      yaz('HADEME: BÖBREK', 0.31, 0.36, 24, -2); yaz('KARGO: MİDE', 0.31, 0.44, 24, -2); yaz('PALYAÇO: ÖTMÜYOR', 0.31, 0.52, 24, 0.3); yaz('(ÖNEMSİZ)', 0.31, 0.62, 30, 1.7, '#a01c1c'); }
    const f = t - T0.son - 5.6; if (f > 0 && f < 5) { kagit(0.5, 0.5, 620, 430, 0); const S = (s, v, y, a, r = '#23262e', z = 23) => { if (f > a) { mur(s, 0.285, y, z, r); if (v) mur(v, 0.715, y, z, r, 'right'); } };
      S('FATURA', '', 0.3, 0, '#a01c1c', 34); S('1 ciğer, az kullanılmış', '0 kr', 0.42, 0.25); S('1 hayat', '0 kr', 0.49, 0.5); S('1 kelepçe', 'bende kaldı', 0.56, 0.75); S('Not: Sert öksürme.', '', 0.69, 1.6, '#1f3f8a', 26); }
    const s = t - T0.pal; if (s > 4.5) txt('KAÇAK CİĞER', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(4.9, 5.0, s) * (1 - ss(6.9, 7.4, s)));
  };
  const SET = { morg: 'morg', tanik: 'morg', pal: 'morg', baskin: 'ameA', yuz: 'ame', amel: 'ame', cokus: 'ameA', son: 'ameA' };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'morg', ...SC[id], shots: [[0, SET[id], [[0, OX, 0.8, OZ, 6, 4, 0]]]] }));
  return M.bitir(SCENES, { kapak: T0.yuz + 2.3, kart, nota: CG_SES });
};
