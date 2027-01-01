'use strict';
/* Açılış Gecesi: resim çizmeyi çok seven bir heretic, on yıldır kimsenin bakmadığı tablolarını asar ve sergi açar. Bakan herkes "midem ağrıyor" deyip kusar, başı döner, hayali yaratıklar görür; şaheser ise bütün salonu lanetler (kullanıcının fikri).
   Ressam kusmayı övgü sanır. Ters köşe: ayakta kalan tek kişi görme engelli eleştirmendir, tek kötü yorumda bu kez ressamın midesi ağrır.
   Tablolar, göz, yaratıklar, kusmuk ve sarmaşık oyunundur. Motor: src/film25/motor.js, sprite: tools/extract_sergi.py, ses ve ortak süreler: src/sergi/sound.js (SG_S, SG_KUS, SG_CEKIC, SG_VALS, SG_BASTON) */
const FILM = async () => {
  const S_ = SG_S, T0 = SG_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  const kur = (x, z, floor, rows, o = {}, alan = []) => ({ rgn: [x - 8, x + rows[0].length + 8, z - 8, z + rows.length + 8], ic: true, empty: true, tavan: true, kis: 0.95, hale: 0.5, table: [], boost: [], build: { x, z, floor, core: [0, 0, 0, 0, floor], alan, props: [], rows }, ...o });
  const oda = (w, d) => ['#'.repeat(w), ...Array(d).fill('#' + '.'.repeat(w - 2) + '#'), '#'.repeat(w)];
  const SETS = { ato: kur(20, 8, 's88', oda(9, 6)), gal: kur(20, 8, 's12', oda(13, 6), {}, [[21, 31, 9, 14, 'halı']]), rev: kur(20, 8, 's12', oda(13, 6)) };
  const ITEMS = { cekic: { n: 'cekic', g: [4, 14], ax: -45, s: 0.6, e: 0.15 }, baston: { n: 'baston', g: [5, 5], ax: 45, s: 0.85, e: 0.15 }, mop: { n: 'mop', g: [18, 7], ax: 0, s: 0.95, e: 0.12 }, palet: { n: 'palet', g: [8, 8], ax: 0, s: 0.55, e: 0.15 } };
  const M = await MOTOR25({ assets: SG_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide } = M;
  const RAD = Math.PI / 180, C = { res: '#ff8f86', asi: '#f2d27a', avk: '#d9a2ff', sef: '#ffb27a', sec: '#8fb8ff', mely: '#ffa552', ele: '#ffffff', dok: '#8fe6d2', tel: '#9be8ff', yar: '#ff9be0' };

  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 3, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 46, roll: (o.roll || 0) * RAD, goz: o.goz }; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];
  const golge = (x, z, y, r = 0.36, a = 0.6) => vFlat('blob', x - r, z - r * 0.65, x + r, z + r * 0.65, y + 0.012, { alpha: true, a });
  const kisi = (who, x, z, dir, t, o = {}) => { if (!o.golgesiz) golge(x, z, o.zem ?? o.y ?? 0.03); person({ t, e: 0.16, hat: null, noShadow: true, ...o, who, x, z, dir: gor(dir) }); };
  const levha = (a, b, y0, y1, n, o) => vYuzey(n, [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], o);
  const asili = (n, x, z, yon, y, w, h, o = {}) => { const [dx, dz] = { s: [-1, 0], e: [0, 1], w: [0, -1], n: [1, 0] }[yon], nn = { s: [0, 0, -1], e: [-1, 0, 0], w: [1, 0, 0], n: [0, 0, 1] }[yon]; levha([x - dx * w / 2, z - dz * w / 2], [x + dx * w / 2, z + dz * w / 2], y, y + h, n, { n: nn, ...o }); };
  const kutu = (x, y, z, w, h, d, c, e = 0.05) => { const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, u = y + h, Q = (p, n, m) => vYuzey('px', p, { n, tint: c.map((v) => v * m), e });
    Q([[a, u, k], [b, u, k], [b, u, f], [a, u, f]], [0, 1, 0], 1.25); Q([[a, u, f], [b, u, f], [b, y, f], [a, y, f]], [0, 0, 1], 1); Q([[b, u, k], [a, u, k], [a, y, k], [b, y, k]], [0, 0, -1], 0.8); Q([[b, u, f], [b, u, k], [b, y, k], [b, y, f]], [1, 0, 0], 0.72); Q([[a, u, k], [a, u, f], [a, y, f], [a, y, k]], [-1, 0, 0], 0.72); };
  // Yerde yatan: tek kat, düz 2B sprite zemine yatırılır (kullanıcı kararı: kalınlığı olan 3B gövde yok). YAT: düşüşün sonunda dönen sprite'ı zemine indiren kayma
  const YAT = -0.38, yatan = (n, x, z, y, { bas = 1, e = 0.2 } = {}) => { const L = 0.56, q = (l, w) => [x + bas * l, y + 0.015, z + w * bas]; vYuzey(n, [q(L, -L), q(L, L), q(-L, L), q(-L, -L)], { e, n: [0, 1, 0] }); };
  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const K = (set, x, y, z, d0, d1, eg = 4, y0 = 0, y1 = y0, o) => [set, (u, R) => cam(R, x, y, z, lerp(d0, d1, u), eg, lerp(y0, y1, u), o)];
  const de = (w, s, x, z, a, b, lt, y = 1.5) => tell(s, x, z, a, b, lt, C[w], y);

  const KN = (on, n) => Object.keys(M.VPOS).filter((k) => k.startsWith(on) && /\d$/.test(k)).length, NA = KN('g_ac'), NK = KN('g_kap'), NB = KN('g_bak');
  // --- Tablolar: duvardaki yeri. Şaheser ortada, gözü kare kare açılıp kapanır
  const TAB = { ziyafet: 22.5, pas: 24.25, calilik: 28.75, kiz: 30.5 }, SX = 26.5, AD = { ziyafet: 'Arzu Ziyafeti', pas: 'Paslı Dağın Efendisi', calilik: 'Ulu Çalılık', kiz: 'Ağlayan ile Kız Kardeş' };
  const tablo = (n, x, o = {}) => asili('t_' + n, x, 9.02, 'n', o.y ?? 0.78, o.w || 1.1, (o.w || 1.1) * 0.66, { e: o.e ?? 0.32 });
  const goz = (ac, t) => ac <= 0 ? 'g_bos' : ac < 1 ? 'g_ac' + Math.min(NA - 1, Math.floor(ac * NA)) : 'g_bak' + Math.floor(t * 7) % NB;
  const saheser = (n, x = SX, w = 1.3, y = 0.62) => asili(n, x, 9.03, 'n', y, w, w, { e: 0.35 });
  // --- Kusma: u saniye önce. Yeşeren yüz 'Y' sprite'ıdır; yerdeki leke oyunundur
  const KUSR = [[1.15, 1.25, 0.45], [0.8, 1.05, 0.35], [1.3, 1.1, 0.7]], YON = { e: 1, w: -1, n: 0, s: 0 };
  const leke = (x, z, i, k = 1) => { const r = 0.42 * k; vFlat('kus' + (1 + i % 4), x - r, z - r * 0.9, x + r, z + r * 0.9, 0.045 + i * 0.001, { a: 1 }); };
  const kusma = (u, x, z, dir, i = 0) => { if (u < 0) return; const g = gor(dir), d = g === 'e' ? 1 : g === 'w' ? -1 : 0, [vx, vz] = VEK[dir]; for (const q of [0, 0.1, 0.2, 0.32]) burst(u, q, ...[one(x + vx * 0.16, z + vz * 0.16, 0.12)].flatMap(([a, b]) => [a, 0.9, b]), 12, KUSR, { dir: d * 0.9, v: 1.5, up: 0.7, size: 0.24, life: 0.75, e: 0.3, seed: i * 7 + q * 20 }); leke(x + vx * 0.55, z + vz * 0.45, i, ss(0.25, 0.7, u)); };
  // Konuk: L kusma anları; ilkinden 2,3 sn önce rengi kaçar
  const konuk = (w, x, z, dir, t, lt, L = [], o = {}) => { const ilk = L[0] ?? 1e9, k = L.find((a) => lt > a - 0.6 && lt < a + 0.55); kisi(lt > ilk - 2.3 || o.yesil ? w + 'Y' : w, x, z, dir, t, { shake: k ? 0.02 : 0, lean: k && lt > k - 0.1 ? 0.1 : 0, ...o }); L.forEach((a, i) => kusma(lt - a, x, z, dir, (w.charCodeAt(1) + i) % 9)); };
  const DON = ['s', 'w', 'n', 'e'], don = (u, hiz = 8) => DON[((Math.floor(u * hiz) % 4) + 4) % 4];   // oyundaki dönme: dört yön sırayla
  const dusen = (w, x, z, u, t, bas = 1) => { if (u < 0.4) { const k = clamp(u / 0.4); kisi(w, x, z, 's', t, { rot: -k * Math.PI / 2 * bas, y: YAT * k * k, zem: 0.03 }); } else { golge(x, z, 0.03, 0.5, 0.5); yatan(w + '_s0', x, z, 0.04, { bas }); } };

  const galeri = (t, R, o = {}) => {                                           // acik: şaheser açık mı (0..1 göz, null örtülü, undefined yok)
    for (const n of Object.keys(TAB)) if (!o.as || o.as[n]) tablo(n, TAB[n]);
    if (o.acik !== undefined) { saheser(o.acik === null ? 'g_bos' : o.goz || goz(o.acik, t)); if (o.ortu !== undefined && o.ortu < 1) { const d = o.ortu; levha([SX - 0.72, 9.07], [SX + 0.72, 9.07], 0.56 - d * 0.5, 2.0 - d * 1.7, 'ortu', { n: [0, 0, 1], e: 0.1 }); } }
    asili('yangin', 25.42, 9.02, 'n', 0.86, 0.3, 0.38, { e: 0.35 }); for (const x of [23.4, 29.6]) asili('tup', x, 9.02, 'n', 1.66, 0.8, 0.13, { e: 0.9 });
    for (const [x, z] of [[21.5, 9.6], [31.5, 9.6], [21.5, 13.6], [31.5, 13.6]]) { golge(x, z, 0.03, 0.4, 0.5); vBB('bitki10', x, z, { s: 1.1, e: 0.1 }); }
    kutu(23.3, 0, 13.4, 1.5, 0.5, 0.7, [0.62, 0.16, 0.16]); for (const [n, x, s] of [['sarap', 22.8, 0.8], ['peynir', 23.25, 0.75], ['kadeh', 23.6, 0.6], ['kadeh', 23.85, 0.6]]) vBB(n, x, 13.4, { y: 0.5, s, e: 0.15 });
    const a = [27.1, 14.97], b = [25.9, 14.97]; for (const n of ['gk0', 'gc0']) levha(a, b, 0, 1.4, n, { n: [0, 0, -1], e: 0.06 }); asili('w_nt', 24.4, 14.98, 's', 0.85, 0.7, 0.62, { e: 0.1 }); asili('po_help_others', 28.6, 14.98, 's', 0.8, 0.6, 0.66, { e: 0.1 }); asili('tup', 26.5, 14.98, 's', 1.62, 0.9, 0.14, { e: 0.9 }); asili('w_nt', 20.02, 11.5, 'w', 0.85, 0.7, 0.62, { e: 0.1 }); asili('po_here_for_your_safety', 31.98, 10.6, 'e', 0.8, 0.6, 0.66, { e: 0.1 });
  };
  const galIsik = (R, t, o = {}) => {                                          // p: kimin yüzü; k: genel; kir: göz açıldıktan sonra kırmızı
    const k = o.k ?? 1, p = o.p || [SX, 0.9, 11], kir = o.kir || 0, a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)]; R.harita = 0.03; R.taban = 0.34; R.oz = 0.36; R.amb = [lerp(0.33, 0.31, kir) * k, lerp(0.28, 0.15, kir) * k, lerp(0.28, 0.2, kir) * k];
    R.isik.push({ p: [p[0] - 0.5, 1.88, p[2] + 0.2], hedef: [p[0], 0, p[2]], aci: o.dar || 64, yum: 0.5, renk: kir > 0.5 ? '#ff9a80' : '#ffe8c4', guc: 1.7 * k, r: 5, golge: 1, huzme: 0.35 }, { p: [p[0] + yn[0] * 2 + yn[1] * 0.9, 1.6, p[2] + yn[1] * 2 - yn[0] * 0.9], hedef: p, aci: 48, yum: 0.7, renk: '#ffe4c8', guc: (o.on ?? 1.4) * k, r: 5 });
    for (const x of [23.3, 29.6]) R.isik.push({ p: [x, 1.9, 10.6], hedef: [x, 0.9, 9], aci: 56, yum: 0.6, renk: '#ffd9a0', guc: (o.tab ?? 1.3) * k, r: 4.5 }); R.isik.push({ p: [SX, 1.9, 10.5], hedef: [SX, 0.9, 9], aci: 40, yum: 0.5, renk: kir ? '#ff4030' : '#ffe8b8', guc: (o.orta ?? 1.2) * (kir ? 1.4 + 0.5 * Math.sin(t * 7) : 1), r: 4, huzme: 0.5 });
  };

  // --- Sanrı: salon aynı, konuklar yaratık
  const arka = () => Math.cos(YAW * RAD) < 0, YAR = [['yStal', 24.6, 10.7, 'e', 1.35], ['yProf', 28.9, 10.9, 'w', 1.35], ['ySalya', 29.9, 12.2, 'w', 1.35], ['yGolge', 23.2, 12.0, 'e', 1.2]];
  const yaratiklar = (t, a) => { for (const [n, x, z, d, s] of YAR) { if (arka() && z < 11.5) continue; const g = gor(d), y = n === 'yProf' ? 0.25 + 0.1 * Math.sin(t * 2.2) : 0.03; golge(x, z, 0.03, 0.45, 0.5 * a); vBB(`${n}_${g}0`, x + 0.03 * Math.sin(t * 9 + x), z, { y, s, e: 0.35, a, alpha: a < 1, rot: 0.06 * Math.sin(t * 3 + x) }); }
    for (let i = 0; i < 5; i++) { const q = t * 0.9 + i * 1.26, x = 26.5 + Math.cos(q) * (2 + i % 2), z = 11.3 + Math.sin(q) * 1.1; if (arka() ? z < 11.7 : z > 10.9 || Math.abs(x - 24.6) < 1.1 && YAW > 7) continue; vBB(`yBalik_${gor(Math.sin(q) > 0 ? 'w' : 'e')}0`, x, z, { y: 0.85 + 0.25 * Math.sin(t * 2 + i * 2), s: 0.85, e: 0.5, a, alpha: a < 1 }); } const [gx, gz] = [26.5, 9.9]; if (!arka()) vBB('yGoz_' + gor('s') + '0', gx, gz, { y: 0.5 + 0.08 * Math.sin(t * 1.7), s: 1.7, e: 0.35, a, alpha: a < 1 }); };

  // --- Vals: herkes şaheserin önünde halka olur, her ölçüde bir adım, her yarım ölçüde bir çeyrek dönüş
  const DANS = ['asi', 'avk', 'sef', 'sec', 'mely'], DX = (w, lt) => { const { ilk, olcu, son } = SG_VALS, i = DANS.indexOf(w), u = Math.min(lt, son) - ilk, b = Math.max(0, u) / olcu, hz = 1 + ss(10, 14, u) * 0.6, a = i * 1.257 + 0.45 + (Math.floor(b) + ss(0, 0.7, b % 1)) * 0.5 * hz; return [26.5 + Math.cos(a) * 2.1, 12.15 + Math.sin(a) * 0.95, b]; };
  const yerde = (t, kim = DANS) => kim.forEach((w, i) => { const [x, z] = DX(w, 99); golge(x, z, 0.03, 0.5, 0.5); yatan((w === 'mely' ? w : w + 'Y') + '_s0', x, z, 0.04, { bas: i % 2 ? -1 : 1 }); });
  const yay = (t, k) => {                                                      // sarmaşık çerçeveden taşar, pas dağdan iner
    if (k <= 0) return; for (let i = 0; i < 9; i++) { const q = clamp(k * 2.2 - i * 0.13); if (q <= 0) continue; const x = 28.25 + (i % 3) * 0.9 - 0.9, y = [0.95, 0.15, 1.3][Math.floor(i / 3)], n = 'sar' + Math.min(2, Math.floor(q * 3)); asili(n, x + 0.45, 9.05 + i * 0.002, 'n', y, 0.95 * q, 0.9 * q, { e: 0.12 }); }
    for (let i = 0; i < 8; i++) { const q = clamp(k * 2 - 0.35 - i * 0.12), x = 27.6 + (i % 4), z = 9 + Math.floor(i / 4); if (q > 0) vFlat('sar' + Math.min(2, Math.floor(q * 2.5)), x, z, x + 1, z + 1, 0.035 + i * 0.0005, { a: 1 }); } if (k > 0.55) for (const [x, z] of [[28.1, 9.8], [30.2, 10.3]]) { const q = ss(0.55, 0.8, k); vBB(x > 30 ? 'kapan' : 'tomurcuk', x, z, { s: 1.1 * q, e: 0.15, rot: 0.08 * Math.sin(t * 3 + x) }); }
    for (let i = 0; i < 12; i++) { const q = clamp(k * 2 - Math.hypot(i % 4 - 1.5, Math.floor(i / 4)) * 0.3), x = 22.2 + i % 4, z = 9 + Math.floor(i / 4); if (q > 0) vFlat('pasli', x, z, x + 1, z + 1, 0.034 + i * 0.0003, { a: 0.9 * q, alpha: true, tint: [1.5, 0.95, 0.7] }); } asili('pasli', 23.1, 9.015, 'n', 0, 1.9 * ss(0, 0.5, k), 1.9 * ss(0, 0.7, k), { e: 0.1, alpha: true, a: 0.75 * k, tint: [1.5, 0.95, 0.7] });
  };
  const LEKE0 = [[30.5, 10.2, 1], [24.4, 10.3, 3], [22.7, 10.3, 0]];

  const SC = {
    /* 1 — Atölye */
    atolye: { card: ['BAKIM TÜNELİ · 03.12', 'AÇILIŞ GECESİ'], K: KES(18.4, [
      [0, ...K('ato', 24.5, 0.92, 11, 3.0, 2.3, 6, -26, -14)], [6.3, ...K('ato', 24.5, 0.92, 10.5, 1.5, 1.15, 0, 0)], [12.4, ...K('ato', 24.5, 1.02, 11.35, 1.7, 1.35, 1, 166, 176)],
    ]), ciz(lt, t, R) {
      const on = lt > 12.4, mum = 1 - ss(17.25, 17.5, lt), ac = lt < 9.6 ? 0 : lt < 12 ? ss(9.6, 10.3, lt) : 0, kap = lt > 12 ? Math.floor(clamp((lt - 12) / 0.5) * NK) : -1, tit = 0.9 + 0.1 * Math.sin(t * 13) * Math.sin(t * 7.3);
      if (!on) { golge(24.5, 10.3, 0.03, 0.5, 0.5); vBB('sehpa', 24.5, 10.25, { s: 1.35, e: 0.08 }); vBB(kap >= 0 && kap < NK ? 'g_kap' + kap : goz(ac, t), 24.5, 10.32, { y: 0.52, s: 0.95, e: 0.25 }); }
      for (const [x, z, n] of [[21.6, 9.6, 'sand2'], [27.3, 9.6, 'sand0'], [21.5, 12.6, 'sand0'], [27.4, 12.8, 'sand2']]) { golge(x, z, 0.03, 0.45, 0.5); vBB(n, x, z, { s: 1.1, e: 0.08 }); }
      const MU = [[23.1, 0.03, 10.2, 1], [25.9, 0.03, 10.1, 2], [27.3, 0.62, 9.65, 3], [21.5, 0.62, 12.65, 1], [23.3, 0.03, 12.5, 2], [25.8, 0.03, 12.6, 3]]; for (const [x, y, z, i] of MU) if (mum > 0) { vBB('mum' + i, x, z, { y, s: 1, e: 0.5 * mum }); vGlow(x, y + 0.3, z + 0.02, 0.22, [1, 0.65, 0.3], 0.4 * mum * tit); }
      asili('t_kiz', 22.2, 9.02, 'n', 0.9, 0.85, 0.56, { e: 0.15 }); asili('t_ziyafet', 26.9, 9.02, 'n', 1.0, 0.85, 0.56, { e: 0.15 }); asili('t_calilik', 28 - 0.02, 11, 'e', 0.8, 0.85, 0.56, { e: 0.12 }); asili('t_pas', 20.02 + 1, 11.2, 'w', 0.8, 0.85, 0.56, { e: 0.12 }); for (const [x, n] of [[22.3, 't_pas'], [26.6, 't_kiz']]) asili(n, x, 13.98, 's', 0.8, 0.85, 0.56, { e: 0.12 });
      vBB('tuval', 23.3, 9.5, { s: 0.85, e: 0.05, tint: [0.75, 0.7, 0.62] }); if (lt < 6.3 || on) kisi('res', 24.5 + (lt < 6.3 ? 0.03 * Math.sin(t * 3) : 0), 11.35, 'n', t, lt < 6.3 ? { item: 'palet', lift: 0.05, thrust: 0.02 } : {}), 0; if (on) { YAW = 170; kisi('res', 24.5, 11.35, 'n', t, { golgesiz: 1 }); }
      if (lt > 6.3 && lt < 9.2) { const u = lt * 1.7, x = 24.5 + 0.18 * Math.sin(u * 2), y = 0.92 + 0.13 * Math.sin(u * 3.1); vBB('boya', x + 0.08, 10.45, { y, s: 0.5, rot: 0.5 + 0.2 * Math.sin(u * 4), e: 0.2 }); }
      R.harita = 0.03; R.taban = 0.3; R.oz = 0.34; R.amb = [0.25 * mum + 0.02, 0.17 * mum + 0.02, 0.16 * mum + 0.03]; const p = on ? [24.5, 1, 11.35] : [24.5, 0.95, 10.5];
      R.isik.push({ p: [23.3, 0.5, on ? 10.5 : 11.6], hedef: p, aci: 60, yum: 0.6, renk: '#ffb060', guc: 1.9 * mum * tit, r: 4.5, golge: 1 }, { p: [25.8, 0.5, on ? 10.4 : 11.9], hedef: p, aci: 60, yum: 0.6, renk: '#ff9a48', guc: 1.3 * mum * tit, r: 4 }, { p: [24.5, 1.85, 10.9], hedef: [24.5, 0, 10.9], aci: 50, yum: 0.6, renk: '#ffe0b0', guc: 0.9 * mum, r: 4, huzme: 0.35 }); if (ac > 0) R.isik.push({ p: [24.5, 1, 10.9], renk: '#ff3a2c', guc: 0.9 * ac, r: 2.4 }); R.kara = Math.max(R.kara || 0, ss(17.5, 18.1, lt));
      de('res', 'On yıldır resim çiziyorum.', 24.5, 11.35, 1.5, 3.7, lt); de('res', 'Kimse dönüp bakmadı.', 24.5, 11.35, 4.0, 6.1, lt); de('res', 'Ama bu başka...', 24.5, 10.4, 6.9, 9.0, lt, 1.48); de('res', 'Şşş. Daha değil.', 24.5, 10.4, 10.4, 12.2, lt, 1.48); de('res', 'Yarın herkes bakacak.', 24.5, 11.35, 13.2, 15.9, lt);
    } },
    /* 2 — Tablolar asılır: çekiçler müziğin vuruşunda */
    asma: { card: ['', ''], K: KES(13, [
      ...['ziyafet', 'pas', 'calilik', 'kiz'].map((n, i) => [i * 1.814, 'gal', (u, R) => cam(R, TAB[n], 1.1, 9.3, lerp(1.75, 1.45, u), 1, i % 2 ? 9 : -9, { roll: i % 2 ? 1.5 : -1.5 })]), [7.26, ...K('gal', SX, 0.98, 10, 4.3, 3.4, 5, -8, 0)],
    ]), ciz(lt, t, R) {
      const i = Math.min(4, Math.floor(lt / 1.814)), L = Object.keys(TAB), as = Object.fromEntries(L.map((n, j) => [n, j <= i])), v = SG_CEKIC.find((a) => lt > a - 0.2 && lt < a + 0.2), q = v === undefined ? 0 : lt < v ? (v - lt) / 0.2 : (lt - v) / 0.2;
      galeri(t, R, { as, acik: lt > 7.26 ? null : undefined, ortu: 0 }); galIsik(R, t, { p: i < 4 ? [TAB[L[i]] + 0.3, 0.95, 9.9] : [SX, 0.95, 10.8], on: i < 4 ? 1 : 1.4 });
      if (i < 4) kisi('res', TAB[L[i]] + 0.78, 9.75, 'w', t, { item: 'cekic', lift: 0.28, thrust: 0.04, ang: lerp(-5, -75, q) }); else { const a = glide(lt, [[7.5, 29.8, 11.2, 'w'], [9.0, SX, 10.8, 's']]); kisi('res', a.x, a.z, lt > 8.9 ? 's' : 'w', t); } if (v !== undefined && lt > v && lt < v + 0.12) R.shake = Math.max(R.shake, 0.006);
      de('res', 'Giriş ücretsiz!', SX, 10.8, 9.3, 11.1, lt); de('res', 'Çıkış garanti değil.', SX, 10.8, 11.4, 12.95, lt);
    } },
    /* 3 — Açılış: konuklar bakar, müzikle kusar */
    acilis: { card: ['', ''], K: KES(36.2, [
      [0, ...K('gal', SX, 1.0, 11.2, 3.5, 3.0, 6, 14, 4)], [3.3, ...K('gal', 30.3, 1.05, 9.9, 2.3, 2.0, 2, -16, -8)], [5.3, ...K('gal', TAB.kiz, 1.1, 9.1, 1.3, 0.85, 0, 0)], [6.6, 'gal', (u, R) => cam(R, 30.5, 1.0, 11, lerp(1.7, 1.5, u), 2, lerp(150, 158, u))], [9.9, ...K('gal', 29.3, 1.02, 11, 2.0, 1.7, 3, -14, -6)],
      [12.5, ...K('gal', 24.4, 1.05, 10.6, 2.4, 2.1, 2, 14, 6)], [15.2, ...K('gal', TAB.pas, 1.1, 9.1, 1.2, 0.85, 0, 0)], [16.5, 'gal', (u, R) => cam(R, 24.3, 1.0, 11, lerp(1.7, 1.45, u), 2, lerp(206, 200, u))], [20.0, ...K('gal', 25.3, 1.02, 11, 2.0, 1.7, 3, 10, 4)],
      [22.5, ...K('gal', 22.9, 0.98, 10.3, 2.4, 2.0, 5, -4, 0)], [26.9, ...K('gal', 24.1, 1.02, 11, 2.0, 1.8, 2, -10, -4)], [28.8, 'gal', (u, R) => cam(R, 23.4, 0.98, 10.9, lerp(1.7, 1.45, u), 2, lerp(158, 164, u))], [32.1, ...K('gal', 26.3, 0.9, 10.9, 3.7, 3.5, 9, -4, 2)],
    ]), ciz(lt, t, R) {
      const gs = lt > 32.1; galeri(t, R, { acik: null, ortu: 0 }); const KK = SG_KUS.acilis, L = (w) => KK.filter((k) => k[1] === w).map((k) => k[0]); const odak = lt < 3.3 ? [SX, 0.95, 11.2] : lt < 9.9 ? [30.4, 1, 11] : lt < 12.5 ? [29, 1, 11] : lt < 20 ? [24.3, 1, 11] : lt < 22.5 ? [25.4, 1, 11] : lt < 32.1 ? [22.8, 1, 10.9] : [SX, 0.9, 11.2]; galIsik(R, t, { p: odak, dar: gs || lt < 3.3 ? 74 : 60 });
      const g = (w, P, d) => { const a = glide(lt, P); return [a.x, a.z, lt < P[P.length - 1][0] ? a.dir : d]; }, GX = { asi: [28, 11.2], avk: [24.7, 10.9], sef: [23.2, 11.5] }, gp = (w, v) => gs ? [...GX[w], 'e'] : v, A = gp('asi', g('asi', [[0.2, 26.9, 14.2, 'n'], [1.6, 28.6, 12.2, 'e'], [3.2, 30.5, 11, 'n']], 'n')), V = gp('avk', g('avk', [[0.6, 26.2, 14.3, 'n'], [2.2, 25, 12.3, 'w'], [3.3, 24.3, 11, 'n']], 'n')), F = gp('sef', g('sef', [[1.0, 26.5, 14.3, 'n'], [3.0, 23.6, 12.6, 'w'], [4.5, 23.4, 10.9, 'n']], 'n'));
      konuk('asi', A[0], A[1], gs || lt > 9.0 && lt < 12.5 ? 'w' : A[2], t, lt, L('asi')); konuk('avk', V[0], V[1], gs || lt > 18.9 ? 'e' : lt > 12.6 && lt < 15 ? 's' : V[2], t, lt, L('avk')); konuk('sef', F[0], F[1], gs || lt > 30.8 ? 'e' : F[2], t, lt, L('sef'));
      const P = glide(lt, [[3.4, SX, 10.8, 's'], [5, 28.6, 11, 'e'], [12.8, 28.6, 11, 'w'], [15, 25.8, 11, 'w'], [22.4, 25.8, 11, 'w'], [24, 24.7, 11, 'w']]); kisi('res', gs ? 26.4 : P.x, gs ? 10.9 : P.z, lt < 3.4 ? 's' : lt > 10.4 && lt < 12.5 ? 's' : lt > 20.6 && lt < 22.4 ? 's' : lt > 27 && lt < 28.8 ? 's' : gs ? 's' : lt < 12.8 ? 'e' : 'w', t, { shake: lt > 10 && lt < 12.3 || lt > 20 && lt < 22.3 ? 0.006 : 0 });
      if (lt > 24.3) { const u = clamp((lt - 24.3) / 0.35), [a, b] = [22.5, lerp(9.15, 9.9, u)]; vBB('ciger', a, b, { y: lerp(0.9, 0.05, u * u), s: 0.9, e: 0.15, rot: u * 2 }); }
      if (gs) { const a = glide(lt, [[32.6, 31.2, 11.6, 'w'], [33.9, 27.3, 12, 'w']]); kisi('mely', a.x, a.z, lt < 33.9 ? 'w' : 's', t, { item: 'mop', lift: 0.1, thrust: 0.05, ang: -50 }); }
      de('res', 'Hoş geldiniz! Bakın, bakın!', SX, 10.8, 0.9, 3.1, lt); de('asi', 'Ne güzel ağlıyor...', 30.5, 11, 3.6, 5.3, lt); de('asi', 'Midem ağrıyor.', 30.5, 11, 6.9, 8.7, lt); de('res', 'İçini döktü!', 28.6, 11, 10.1, 12.3, lt);
      de('avk', 'Amatörler. Ben sanattan anlarım.', 24.3, 11, 12.7, 15.1, lt); de('avk', 'Bu fırça darbesi... midemi...', 24.3, 11, 16.7, 18.7, lt); de('res', 'Kelimeler yetmedi!', 25.8, 11, 20.2, 22.3, lt); de('sef', 'Bu beni acıktırdı.', 23.4, 10.9, 22.7, 24.3, lt); de('sef', 'Pişmiş mi bu?', 23.4, 10.9, 25.1, 26.7, lt); de('res', 'Tamamen çiğ duygu!', 24.7, 11, 27.1, 28.7, lt); de('sef', 'Tuzu az.', 23.4, 10.9, 29.0, 30.4, lt); de('mely', 'Sergi kaça kadar açık?', 27.3, 12, 34.0, 36.1, lt, 1.38);
    } },
    /* 4 — Baş dönmesi ve hayali yaratıklar */
    hayal: { card: ['', ''], K: KES(25.4, [
      [0, ...K('gal', 28.6, 1.02, 10.7, 2.5, 2.1, 3, -14, -6)], [3.7, 'gal', (u, R) => cam(R, 28.5, 1.0, 11, lerp(1.9, 1.4, u), 3, lerp(-10, 14, u), { roll: 14 * Math.sin(u * 9) })], [6.2, 'gal', (u, R) => cam(R, lerp(26.6, 27.2, u), 0.98, 10.8, 3.6, 6, lerp(-10, 6, u), { roll: 5 * Math.sin(u * 7), fov: 58 })], [9.6, 'gal', (u, R) => cam(R, 28.3, 1.05, 11.6, 1.6, 2, lerp(150, 160, u), { roll: 4 * Math.sin(u * 6) })], [11.8, 'gal', (u, R) => cam(R, 24.7, 1.0, 10.7, lerp(1.9, 1.5, u), 2, 8, { roll: -4 + 8 * u })], [14.3, 'gal', (u, R) => cam(R, 28.2, 1.0, 11.6, lerp(1.7, 1.4, u), 2, 164, { roll: 6 - 10 * u })], [16.0, 'gal', (u, R) => cam(R, lerp(28, 30.3, u), 0.9, 12, 2.5, 6, -12, { roll: 4, fov: 56 })],
      [17.9, ...K('gal', 30.3, 0.72, 12.9, 2.3, 2.1, 14, -18, -12)], [20.7, ...K('gal', 28.9, 1.0, 12.4, 2.0, 1.9, 3, -6)], [22.5, ...K('gal', 30.5, 0.75, 13.0, 1.9, 1.6, 13, -14, -8)],
    ]), ciz(lt, t, R) {
      const s = lt > 6.2 && lt < 17.9, ger = lt >= 17.9; galeri(t, R, { acik: null, ortu: 0 }); for (const [x, z, i] of LEKE0) leke(x, z, i); const SXX = 28.3, SZ = 11.6, bx = 31.5, bz = 13.6;
      if (!s) { galIsik(R, t, { p: ger ? [lt > 20.7 && lt < 22.5 ? 28.9 : 30.4, 0.8, 12.9] : [28.6, 1, 10.8] }); } else { const a = (i) => `hsl(${Math.round((t * 70 + i * 120) % 360)},90%,65%)`, hex = (i) => { const h = ((t * 0.19 + i / 3) % 1) * 6, f = (n) => Math.round(255 * (0.35 + 0.65 * clamp(Math.abs(((h + n) % 6) - 3) - 1))).toString(16).padStart(2, '0'); return '#' + f(0) + f(4) + f(2); }; R.harita = 0.05; R.taban = 0.36; R.oz = 0.42; R.amb = [0.34 + 0.08 * Math.sin(t * 2), 0.22, 0.4 + 0.08 * Math.sin(t * 2.7)];
        [[24.5, 11.5], [28.4, 11.8], [26.5, 9.9]].forEach(([x, z], i) => R.isik.push({ p: [x, 1.85, z], hedef: [x, 0, z], aci: 70, yum: 0.6, renk: hex(i), guc: 2, r: 5, golge: i < 2 ? 1 : 0, huzme: 0.5 })); R.isik.push({ p: [27, 1.6, 13.4], hedef: [27, 0.9, 11], aci: 60, yum: 0.7, renk: hex(1.5), guc: 1.3, r: 5 }); yaratiklar(t, ss(6.2, 6.8, lt)); }
      if (lt < 3.8) kisi('sec', 28.75, 10.9, lt > 1.8 && lt < 3.6 ? 's' : 'n', t); else if (lt < 6.2) { kisi('secY', 28.7 + 0.1 * Math.sin(lt * 6), 11, don(lt - 3.8, 7 + (lt - 3.8) * 4), t); for (let i = 0; i < 5; i++) { const q = t * 5 + i * 1.257; vGlow(28.7 + 0.32 * Math.cos(q), 1.3, 11 + 0.2 * Math.sin(q), 0.07, [1, 0.95, 0.5], 0.9); } }
      else if (lt < 17.9) { const k = ss(16.2, 17.5, lt); kisi('secY', lerp(SXX, bx - 0.5, k), lerp(SZ, bz - 0.25, k), lt > 16 ? 'e' : lt < 9.6 ? don(lt * 0.6, 1) : 'n', t, { shake: lt < 16 ? 0.01 : 0, lean: k * (1 - k) * 0.8 }); }
      else { kisi('secY', 30.75, 13.35 - 0.05, lt > 18.6 && lt < 20.7 ? 's' : lt > 22.5 ? 's' : 'w', t); vBB('kelepce', bx - 0.06, bz + 0.15, { y: 0.28, s: 0.9, e: 0.2 }); kisi('mely', 28.9, 12.4, 'e', t, { item: 'mop', lift: 0.1, thrust: 0.05, ang: -50 }); }
      if (!s) { if (lt < 6.2) kisi('mely', 30.4, 11.6, 'w', t, { item: 'mop', lift: 0.1, thrust: 0.05, ang: -50 }); if (ger) { kisi('res', 27.3, 11.2, 'e', t); kisi('asiY', 26.2, 11.5, 'e', t); kisi('avkY', 25.2, 11.2, 'e', t); kisi('sefY', 24.2, 11.5, 'e', t); } else { kisi('res', 27.2, 10.9, 'e', t); kisi('avkY', 24.3, 11, 'e', t); kisi('sefY', 22.6, 11.2, 'e', t); } }
      de('sec', 'Millet neden kusuyor? Tablo işte.', 28.75, 10.9, 0.3, 2.5, lt); de('sec', 'Bana etki etme', 28.75, 10.9, 2.7, 3.85, lt); de('sec', 'Başım dönüyor!', 28.7, 11, 4.3, 6.1, lt); de('sec', 'Merkez! Sergide canavarlar var!', SXX, SZ, 7.0, 9.5, lt); de('tel', 'Bilet almışlar mı?', SXX, SZ, 9.8, 11.7, lt, 1.5); de('yar', 'Bu fırçada bir hüzün var.', 24.6, 10.7, 12.0, 14.2, lt, 1.62); de('sec', 'Sanattan anlıyorlar!', SXX, SZ, 14.4, 15.9, lt);
      de('sec', 'Yakaladım!', 30.75, 13.3, 18.9, 20.5, lt); de('mely', 'O saksı.', 28.9, 12.4, 21.0, 22.4, lt); de('sec', 'Hepsi öyle der.', 30.75, 13.3, 22.9, 25.2, lt);
    } },
    /* 5 — Şaheser: göz açılır, salon lanetlenir */
    lanet: { card: ['', ''], K: KES(29, [
      [0, ...K('gal', 26.9, 1.0, 9.7, 2.25, 1.95, 3, -6, 0)], [4.9, 'gal', (u, R) => cam(R, 26.4, 1.0, 12.2, 2.6, 4, lerp(174, 178, u), { fov: 60 })], [8.3, ...K('gal', SX, 1.27, 9.1, 1.9, 1.25, 0, 0)], [9.9, 'gal', (u, R) => cam(R, SX, 1.27, 9.1, lerp(1.05, 1.3, ss(0, 0.3, u)), 0, 0, { roll: 2 * Math.sin(u * 20) })], [11.4, ...K('gal', 28.6, 0.9, 9.3, 2.1, 2.0, 4, -14, -4, { fov: 62 })], [13.3, 'gal', (u, R) => cam(R, SX, 0.9, 11.6, 4.0, 15, lerp(-16, 16, u), { fov: 52 })], [19.3, 'gal', (u, R) => cam(R, SX, 1.0, 10.2, lerp(1.2, 1.0, u), 2, lerp(-6, 5, u), { fov: 64 })], [24.0, 'gal', (u, R) => cam(R, SX, 0.7, 11.8, lerp(4.0, 3.5, u), 24, lerp(14, -12, u), { fov: 54, roll: 3 * Math.sin(u * 12) * (1 - ss(0.6, 0.8, u)) })],
    ]), ciz(lt, t, R) {
      const ort = ss(4.1, 4.6, lt), ac = ss(9.85, 10.25, lt), kir = ss(9.9, 10.2, lt), k = 0.5 * ss(10.7, 13.3, lt) + 0.5 * ss(13.3, 24, lt); galeri(t, R, { acik: lt < 4.1 ? null : ac, ortu: lt < 4.7 ? ort : undefined }); yay(t, k); for (const [x, z, i] of LEKE0) leke(x, z, i); galIsik(R, t, { kir, k: lt < 4 ? 0.75 : 1, p: lt < 4.9 ? [SX, 0.95, 10.2] : lt < 8.3 ? [26.4, 1, 12.2] : lt < 13.3 ? [SX, 1, 10] : lt > 19.3 && lt < 24 ? [SX, 1, 10.2] : [SX, 0.8, 12], dar: lt > 13.3 || lt > 4.9 && lt < 8.3 ? 78 : 58, orta: 1.5 });
      if (lt > 9.9) { const u = lt - 9.9; R.flash = Math.max(R.flash, 0.3 * Math.exp(-u * 7)); R.shake = Math.max(R.shake, 0.05 * Math.exp(-u * 3)); for (const q of [0, 0.25, 0.5]) { const v = (u - q) / 1.1; if (v > 0 && v < 1) vGlow(SX, 1.27, 9.2 + v, 0.5 + v * 2, [1, 0.2, 0.15], 0.35 * (1 - v)); } }
      if (lt < 8.3 || lt > 11.4) kisi('res', lt < 4.9 ? 27.45 : SX, lt < 4.9 ? 10.2 : lt < 11.4 ? 9.7 : 10.0, lt > 4.9 && lt < 8.3 ? 's' : lt < 4.9 ? (lt > 2.1 ? 's' : 'w') : 's', t, { shake: lt > 19.3 && lt < 27 ? 0.006 : 0 });
      const { ilk, son } = SG_VALS, KU = { avk: 16.9, sef: 20.3, asi: 23.8 };
      if (lt < 13.3) { [['asi', 25.2], ['avk', 25.9], ['sef', 26.9], ['sec', 27.7], ['mely', 28.5]].forEach(([w, x], i) => kisi(w === 'mely' ? w : w + 'Y', x, 12.1 + (i % 2) * 0.25, 'n', t, { shake: lt > 9.9 ? 0.015 : 0 })); } else DANS.forEach((w, i) => { const [x, z, b] = DX(w, lt), n = w === 'mely' ? w : w + 'Y'; if (lt < son) { kisi(n, x, z, don(b * 2 + i, 1), t); if (KU[w]) kusma(lt - KU[w], x, z, 's', i + 4); } else dusen(n, x, z, lt - son - i * 0.05, t, i % 2 ? -1 : 1); });
      de('res', 'Ve şimdi...', 27.45, 10.2, 0.5, 2.0, lt); de('res', 'Şaheserim.', 27.45, 10.2, 2.3, 4.0, lt); de('avk', 'Gözü kapalı mı çizmiş?', 25.9, 12.35, 5.1, 6.6, lt); de('mely', 'Uyandırmayın.', 28.5, 12.1, 6.8, 8.2, lt); const D = (w, s, a, b) => { const [x, z] = DX(w, lt); de(w, s, x, z, a, b, lt); }; D('sec', 'Ayaklarım!', 13.6, 15.0); D('sef', 'Duramıyorum!', 15.3, 16.8); D('asi', 'Midem!', 17.3, 18.9); de('res', 'Dans ediyorlar...', SX, 10.0, 19.6, 21.5, lt); de('res', 'Resmim için!', SX, 10.0, 21.8, 23.8, lt);
    } },
    /* 6 — Eleştirmen: ayakta kalan tek kişi */
    elestiri: { card: ['', ''], K: KES(30.6, [
      [0, 'gal', (u, R) => cam(R, lerp(27.2, 26.8, u), 0.7, 11.6, lerp(3.9, 3.4, u), 20, lerp(-14, -6, u))], [5.9, ...K('gal', 27.4, 1.02, 10.5, 1.9, 1.6, 2, 8, 2)], [10.1, ...K('gal', 25.45, 1.0, 10.1, 2.4, 1.7, 3, 0, 4)], [14.3, 'gal', (u, R) => cam(R, 25.9, 1.02, 10.5, lerp(2.0, 1.8, u), 2, lerp(28, 20, u))], [18.3, ...K('gal', SX, 1.24, 9.1, 1.35, 1.15, 0, 0)], [19.5, 'gal', (u, R) => cam(R, 26.3, 1.02, 10.5, lerp(1.8, 1.45, u), 2, lerp(-24, -14, u))], [25.3, 'gal', (u, R) => cam(R, 27.4, 1.0, 10.5, lerp(1.9, 1.35, u), 3, lerp(8, -4, u))],
    ]), ciz(lt, t, R) {
      const yorum = lt > 19.6, n = yorum ? (lt < 21.6 ? 'g_bak' + Math.floor(t * 7) % NB : 'g_kap' + Math.min(NK - 1, Math.floor(clamp((lt - 21.6) / 2.2) * NK))) : undefined; galeri(t, R, { acik: 1, goz: n }); yay(t, 1); yerde(t); for (const [x, z, i] of LEKE0) leke(x, z, i);
      const E = glide(lt, [[0.9, 31.2, 11.2, 'w'], [3.5, 28.1, 10.6, 'w'], [10.1, 28.1, 10.6, 'w'], [11.6, 25.45, 10.1, 'w'], [18.2, 25.45, 10.1, 'e'], [19.3, 26.0, 10.3, 'n'], [25.3, 26.0, 10.3, 'w'], [27.3, 22.3, 10.6, 'w']]), yur = lt > 0.9 && lt < 3.5 || lt > 25.3, u = lt * 3.2; kisi('ele', E.x, E.z, lt < 11.6 ? 'w' : lt < 16.6 ? 'n' : lt < 18.2 ? 'e' : lt < 20.9 ? 'n' : lt < 25.3 ? 'e' : 'w', t, { item: 'baston', lift: -0.02, thrust: 0.1, ang: 48 + (yur ? 9 * Math.sin(u * 3) : 0) });
      const kl = SG_KUS.elestiri[0][0]; konuk('res', 26.95 + 0.1, 10.55, lt > 25.5 ? 's' : lt < 9.9 ? 'e' : 'w', t, lt, [kl], { shake: lt > 12 && lt < 14.2 || lt > 24 && lt < 26 ? 0.008 : 0 });
      galIsik(R, t, { kir: lt < 21.6 ? 0.6 : 0.6 * (1 - ss(21.6, 24, lt)) , k: 0.92, tab: 1, p: lt < 5.9 ? [27, 0.8, 11.4] : lt < 10.1 ? [27.5, 1, 10.6] : lt < 18.3 ? [25.8, 1, 10.4] : lt < 25.3 ? [26.4, 1, 10.4] : [27.1, 1, 10.5], dar: lt < 5.9 ? 78 : 60, orta: 1 });
      de('res', 'Siz... hasta olmadınız mı?', 27.05, 10.55, 3.8, 5.8, lt); de('ele', 'Ben eleştirmenim.', 28.1, 10.6, 6.2, 7.9, lt); de('res', 'Dürüst olun. Dayanırım.', 27.05, 10.55, 8.1, 10.0, lt); de('ele', 'Hmm.', 25.45, 10.1, 12.0, 13.2, lt); de('ele', 'Çok sade.', 25.45, 10.1, 14.5, 16.0, lt); de('res', 'Tablo bu tarafta.', 27.05, 10.55, 16.3, 18.1, lt); de('ele', 'Renkler soluk.', 26.0, 10.3, 19.7, 21.4, lt); de('ele', 'Ama çerçeve güzel.', 26.0, 10.3, 21.8, 23.5, lt); de('ele', 'İki yıldız.', 26.0, 10.3, 23.8, 25.2, lt); de('res', 'Midem... ağrıyor.', 27.05, 10.55, 26.2, 27.9, lt);
    } },
    /* 7 — Revir: geçmiş olsun hediyesi */
    revir: { card: ['', ''], K: KES(17, [
      [0, ...K('rev', 25.6, 0.85, 10.3, 3.6, 3.2, 8, -12, -4)], [5.0, ...K('rev', 27.6, 0.98, 10.8, 2.5, 2.1, 6, 12, 4)], [7.6, 'rev', (u, R) => cam(R, 28.6, 1.0, 11.5, lerp(1.6, 1.35, u), 2, lerp(152, 160, u))], [10.9, ...K('rev', 25.3, 1.24, 9.1, 2.0, 1.2, 0, 0)],
    ]), ciz(lt, t, R) {
      const son = lt > 10.9; if (!son) asili('t_kiz', 25.3, 9.02, 'n', 0.95, 1.1, 0.73, { e: 0.32 }); else asili('elestiri', 25.3, 9.03, 'n', 0.67, 1.15, 1.15, { e: 0.05, tint: [0.72, 0.68, 0.6] }); for (const x of [22.6, 28.2]) asili('tup', x, 9.02, 'n', 1.66, 0.9, 0.14, { e: 0.9 }); asili('w_nt', 30.6, 9.02, 'n', 0.9, 0.7, 0.62, { e: 0.1 }); asili('po_help_others', 31.98, 11.5, 'e', 0.8, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 26, 14.98, 's', 0.85, 0.7, 0.62, { e: 0.1 }); asili('po_here_for_your_safety', 29.4, 14.98, 's', 0.8, 0.6, 0.66, { e: 0.1 }); asili('tup', 28, 14.98, 's', 1.66, 0.9, 0.14, { e: 0.9 }); vBB('dolapT', 31.3, 9.5, { s: 1.15, e: 0.1 }); for (const [x, z] of [[21.5, 13.6], [31.4, 13.6]]) vBB('bitki10', x, z, { s: 1.1, e: 0.1 });
      [['asiY', 22], ['avkY', 23.6], ['sefY', 25.2], ['secY', 26.8], [null, 28.4]].forEach(([w, x], i) => { if (!w && lt > 7.6 && !son) return; const z = 10.4; golge(x, z, 0.03, 0.75, 0.5); vBB('yatak', x, z, { s: 1.2, y: 0.03, e: 0.08 }); if (w) vBB(w + '_s0', x, z + 0.03, { y: 0.1, rot: Math.PI / 2, e: 0.12 }); else { vBB('bitki10', x + 0.05, z + 0.03, { y: 0.17, s: 0.8, rot: Math.PI / 2, e: 0.1 }); vBB('kelepce', x + 0.2, z + 0.06, { y: 0.5, s: 0.7, e: 0.2 }); } });
      if (!son) { const v = [0.75, 1.2].find((a) => lt > a - 0.2 && lt < a + 0.2), q = v === undefined ? 0 : Math.abs(lt - v) / 0.2; kisi('res', lt < 5 ? 26.02 : lt < 7.6 ? 27.6 : 27.4, lt < 5 ? 9.62 : lt < 7.6 ? 9.9 : 11.5, lt < 1.7 ? 'w' : 's', t, lt < 1.7 ? { item: 'cekic', lift: 0.28, thrust: 0.04, ang: lerp(-5, -75, q) } : {}); const d = glide(lt, [[5.0, 31, 11.8, 'w'], [6.6, 28.6, 11.5, 'n']]); if (lt > 5) konuk('dok', d.x, d.z, lt < 6.4 ? 'w' : 'n', t, lt, [SG_KUS.revir[0][0]]); }
      R.harita = 0.03; R.taban = 0.4; R.oz = 0.38; R.amb = [0.36, 0.4, 0.44]; const p = son ? [25.3, 1, 9.6] : lt > 7.6 ? [28.6, 1, 11.5] : lt > 5 ? [27.6, 0.95, 11] : [25.4, 0.7, 10.4], a = YAW * RAD; R.isik.push({ p: [p[0] - 0.4, 1.88, p[2] + 0.4], hedef: [p[0], 0, p[2]], aci: 74, yum: 0.5, renk: '#eef6ff', guc: 1.5, r: 5.5, golge: 1, huzme: 0.25 }, { p: [p[0] + Math.sin(a) * 2, 1.6, p[2] + Math.cos(a) * 2], hedef: p, aci: 50, yum: 0.7, renk: '#fff0e0', guc: son ? 0.35 : 1.3, r: 5 }, { p: [22.6, 1.8, 10.4], hedef: [22.6, 0, 10.4], aci: 70, yum: 0.5, renk: '#e4f0ff', guc: 1.1, r: 4.5 });
      de('res', 'Geçmiş olsun hediyesi!', 26.15, 9.62, 1.7, 3.7, lt); de('asi', 'Hayır...', 22, 10.4, 3.9, 5.0, lt, 0.85); de('dok', 'Ne ince bir davranış.', 28.6, 11.5, 5.9, 7.6, lt); de('dok', '...midem.', 28.6, 11.5, 8.3, 9.7, lt); R.kara = Math.max(R.kara || 0, ss(16.4, 16.9, lt));
    } },
    bit: { card: ['', ''], K: KES(3, [[0, 'gal', (u, R) => { cam(R, SX, 0.9, 11, 2); R.kara = 1; }]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const kart = ({ t, W, H, txt, g }) => {
    Object.keys(TAB).forEach((n, i) => { const d = t - T0.asma - i * 1.814; if (d > 0.3 && d < 1.81) txt('“' + AD[n] + '”', 0.5, 0.84, 30, '#ffe2a6', 700, 'center', ss(0.3, 0.5, d)); });
    const L = t - T0.lanet - 9.95; if (L > 0 && L < 1.4) { const q = (hash(Math.floor(L * 40), 2) - 0.5) * 0.012; txt('LANET', 0.5 + q, 0.84 + q, 92 * (1 + 0.4 * (1 - ss(0, 0.14, L))), '#ff4a3a', 900, 'center', ss(0, 0.08, L) * (1 - ss(1.1, 1.4, L))); }
    const r = t - T0.revir - 11.9; if (r > 0 && r < 4.9) { const a = ss(0, 0.3, r) * (1 - ss(4.4, 4.8, r)); txt('“Ama çerçeve güzel.”', 0.5, 0.79, 34, '#ffe2a6', 700, 'center', a); txt('★★☆☆☆', 0.5, 0.88, 38, '#ffd23c', 700, 'center', ss(0.9, 1.2, r) * (1 - ss(4.4, 4.8, r))); }
    const s = t - T0.bit; if (s > 0) txt('AÇILIŞ GECESİ', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.3, 2.8, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'atolye', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 28, 0.8, 16, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.acilis + 32.9, kart, nota: SG_SES });
};
