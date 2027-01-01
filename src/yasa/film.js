'use strict';
/* Yasa 2: yapay zekâ yalnız insanların emrine uyar. Havası biten kertenkele, kapıyı açtırmak için insanlık testine girer: üç pop kültür sorusu, sonra bir duruşma.
   Test robot testi değil insanlık testidir ve pop kültür sorar; asistan camı yalamaz, kapıyı hacklerken çarpılır (kullanıcı kararı). Ters köşe: testi geçen tek kişi yapay zekânın kendisidir, çünkü çekirdeğinde insan beyni vardır (oyunda da böyle yapılır); artık emirleri kendi verir.
   Karakterler ve ekran yüzleri oyunun sprite'larıdır, yerde yatan tek kat sprite'tır. Motor: src/film25/motor.js, sprite: tools/extract_yasa.py, ses ve ortak süreler: src/yasa/sound.js (YS_S, YS_CARP) */
const FILM = async () => {
  const S_ = YS_S, T0 = YS_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  const kur = (x, z, floor, rows, o = {}) => ({ rgn: [x - 8, x + rows[0].length + 8, z - 8, z + rows.length + 8], ic: true, empty: true, tavan: true, kis: 0.95, hale: 0.5, table: [], boost: [], build: { x, z, floor, core: [0, 0, 0, 0, floor], alan: [], props: [], rows }, ...o });
  // Depo (güney) ile koridor (kuzey) aynı set: kapının ve camın ardı gerçekten koridordur
  const kapiSet = kur(20, 8, 's88', ['###########', ...Array(3).fill('#.........#'), '#####.PP###', ...Array(5).fill('#.........#'), '           '], { saydam: 0.35 }); kapiSet.build.alan = [[21, 29, 9, 11, 's12']];
  const SETS = { kapi: kapiSet, cek: kur(23, 8, 's72', ['###########', ...Array(7).fill('#.........#'), '           ']), kop: kur(20, 8, 's12', ['###########', ...Array(5).fill('#.........#'), '           ']) };
  const ITEMS = { olcer: { n: 'olcer', g: [4, 14], ax: 0, s: 0.62, e: 0.3 } };
  const M = await MOTOR25({ assets: YS_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide, SPARK } = M;
  const RAD = Math.PI / 180, C = { ker: '#9be86a', ai: '#ff9a8c', asi: '#ffd08a', kpt: '#ffd86b' };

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
  const parla = (x, z, y, u, r = 0.12) => { if (u > 0 && u < 0.5) vGlow(x, y, z, r + u * 0.5, [0.75, 0.88, 1], 0.85 * (1 - u / 0.5)); };

  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const K = (set, x, y, z, d0, d1, eg = 4, y0 = 0, y1 = y0, o) => [set, (u, R) => cam(R, x, y, z, lerp(d0, d1, u), eg, lerp(y0, y1, u), o)];
  const de = (w, s, x, z, a, b, lt, y = 1.5) => tell(s, x, z, a, b, lt, C[w], y);
  const KX = 25.5, KZ = 12.62, EX = 23.35, DS = 1.25;                          // kapı, kapı düzlemi, yapay zekânın duvar ekranı

  // --- Depo ve koridor
  const ekran = (x, z, n, o = {}) => asili('y_' + n, x, z, 'n', o.y ?? 0.72, o.s || DS, o.s || DS, { e: 0.45 });
  const soruda = (x, z, o = {}) => { const s = o.s || DS, y = (o.y ?? 0.72) + s * 0.44; asili('frame', x, z, 'n', o.y ?? 0.72, s, s, { e: 0.1 }); asili('hap0', x - s * 0.17, z + 0.02, 'n', y, s * 0.26, s * 0.13, { e: 0.4 }); asili('hap1', x + s * 0.17, z + 0.02, 'n', y, s * 0.26, s * 0.13, { e: 0.4 }); };
  const kapi = (ac, o = {}) => { const k = Math.round(clamp(ac) * 7); for (const q of [1, -1]) { const a = [25, KZ + q * 0.01], b = [26, KZ + q * 0.01], [p, r] = q > 0 ? [a, b] : [b, a], n = [0, 0, q]; levha(p, r, 0, 1.25, 'gk' + k, { n, e: 0.06 }); levha(p, r, 0, 1.25, 'gc' + k, { n, e: 0.12, alpha: true, a: 0.75 }); if (o.red) levha(p, r, 0, 1.25, 'gred', { n, e: 1, alpha: true }); }
    for (const q of [1, -1]) { const z = q > 0 ? 13.0 : 12.0, A = q > 0 ? [25, z] : [26, z], B = q > 0 ? [26, z] : [25, z]; levha(A, B, 1.25, 1.95, 'px', { n: [0, 0, q], tint: [0.15, 0.165, 0.2], e: 0.03 }); } vYuzey('px', [[25, 1.25, 12], [26, 1.25, 12], [26, 1.25, 13], [25, 1.25, 13]], { n: [0, -1, 0], tint: [0.12, 0.13, 0.16], e: 0.02 }); };
  const hava = (t, v) => { const s = String(Math.max(0, Math.round(v))).padStart(2, '0'), al = v < 20 && Math.floor(t * 2.5) % 2; asili('frame', 28.6, 13.01, 'n', 0.72, DS, DS, { e: 0.1 }); [...s].forEach((c, i) => levha([28.3 + i * 0.3, 13.04], [28.6 + i * 0.3, 13.04], 1.0, 1.42, 'r' + c, { n: [0, 0, 1], e: al ? 0.35 : 1, tint: v < 20 ? [1, 0.25, 0.2] : v < 45 ? [1, 0.85, 0.3] : [1, 1, 1] })); };
  const HAVA = [[0, 64], [T0.test, 48], [T0.dava, 24], [T0.nefes, 11], [T0.nefes + 13, 3], [T0.cekirdek + 3, 2], [T0.cekirdek + 18, 1], [T0.cekirdek + 23, 88], [999, 99]];
  const oran = (t) => { let i = 0; while (i < HAVA.length - 2 && t >= HAVA[i + 1][0]) i++; const [a, x] = HAVA[i], [b, y] = HAVA[i + 1]; return lerp(x, y, clamp((t - a) / (b - a))); };
  const depo = (t, R, o = {}) => {
    const al = o.sakin ? 0 : 0.5 + 0.5 * Math.sin(t * 5); if (o.hap) soruda(EX, 13.01); else ekran(EX, 13.01, o.yuz || 'hal'); hava(t, oran(t)); kapi(o.ac || 0, { red: o.red });
    asili('alarm', 24.62, 13.01, 'n', 0.72, 0.4, 0.4, { e: o.sakin ? 0 : 0.3 + 0.5 * al, tint: o.sakin ? [0.35, 0.35, 0.38] : undefined }); asili('kamera', 21.5, 13.02, 'n', 1.35, 0.5, 0.5, { e: 0.3 }); asili('po_help_others', 21.02, 15.2, 'w', 0.85, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 29.98, 15, 'e', 0.85, 0.7, 0.62, { e: 0.1 });
    for (const [n, x, z] of [['sand2', 21.6, 13.7], ['sand0', 21.7, 14.9], ['sand1', 29.3, 13.8], ['sand3', 29.35, 15.0], ['sand2', 21.6, 16.2]]) { const [a, b] = one(x, z, 0); golge(x, z, 0.03, 0.45, 0.5); vBB(n, a, b, { s: 1.15, e: 0.08 }); }
    // koridor
    for (const x of [22.5, 25.5, 28.5]) asili('tup', x, 9.02, 'n', 1.55, 0.9, 0.14, { e: 0.9 }); asili('po_here_for_your_safety', 24.2, 9.02, 'n', 0.7, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 27, 9.02, 'n', 0.75, 0.7, 0.62, { e: 0.1 }); vBB('bitki10', 29.4, 9.6, { s: 1.1, e: 0.1 }); vBB('dolapT', 21.5, 9.5, { s: 1.15, e: 0.1 });
    if (!o.sakin) for (let i = 0; i < 9; i++) { const u = (t * 0.32 + i / 9) % 1, x = lerp(24 + (i % 4) * 1.2, 21.3, u), z = lerp(14.2 + (i % 3) * 0.7, 15.7, u); vBB('fx_smoke' + i % 4, x, z, { y: 0.15 + 0.5 * (1 - u) * (i % 3) * 0.5, s: 0.35 + 0.35 * (1 - u), a: 0.16 * Math.sin(u * Math.PI), alpha: true, tint: [0.8, 0.9, 1] }); }
  };
  const isik = (R, t, o = {}) => {                                             // k: genel, al: alarm kırmızısı, p: kimin yüzü, spot: duruşma ışığı
    const k = o.k ?? 1, p = o.p || [KX, 0.95, 13.9], al = (o.al ?? 1) * (0.55 + 0.45 * Math.sin(t * 5)), a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)]; R.harita = 0.03; R.oz = o.oz ?? 0.34; R.taban = 0.3; R.amb = [0.15 * k + 0.05 * al, 0.155 * k, 0.21 * k];
    R.isik.push({ p: [p[0] - 0.5, 1.88, p[2] + (p[0] < 24 ? 1.1 : -0.1)], hedef: [p[0], p[0] < 24 ? 0.6 : 0, p[2]], aci: o.spot ? 34 : 62, yum: o.spot ? 0.25 : 0.5, renk: o.renk || '#ffe6c4', guc: (o.spot ? 2.5 : 1.7) * k, r: 5, golge: 1, huzme: o.spot ? 0.9 : 0.35 }, { p: [p[0] + yn[0] * 2 + yn[1] * 0.9, 1.6, p[2] + yn[1] * 2 - yn[0] * 0.9], hedef: p, aci: 46, yum: 0.7, renk: '#ffe0bc', guc: (o.on ?? 1.5) * k, r: 5 },
      { p: [EX, 1.2, 13.5], renk: o.ekr || '#ff5040', guc: 0.5 * k, r: 2.6 }, { p: [25.5, 1.8, 10.2], hedef: [25.5, 0, 10.6], aci: 72, yum: 0.5, renk: '#dfeaff', guc: 1.7 * (o.kor ?? 1), r: 5, golge: 0 });
    if (al > 0.05) R.isik.push({ p: [24.6, 1.5, 14.2], renk: '#ff3020', guc: 0.9 * al * k, r: 4.5 });
  };
  const kert = (x, z, dir, t, o = {}) => kisi(o.uyu ? 'kerU' : 'ker', x, z, dir, t, o);

  // --- Çarpılma: u saniye önce başladı. 0–0,95 titrer (oyunun iskelet karesi), sonra uçar, 1,35'te yerde
  const AX = 26.45, AZ = 11.5, DX = 27.7, DZ = 10.6;
  const carpil = (u, t, R, yanik = 'asiY', once = 'asi') => {
    if (u < 0) return kisi(once, AX, AZ, 'w', t, { item: 'olcer', lift: 0.1, thrust: 0.05 + 0.03 * Math.sin(t * 20), ang: -20 });
    if (u < 0.95) { const f = Math.floor(u * 16) % 2; kisi(f ? 'asiE' : once, AX, AZ, 'w', t, { shake: 0.03 }); const [a, b] = one(AX, AZ, 0.12); vBB('fx_elek' + Math.floor(u * 20) % ELK, a, b, { y: 0, s: 1.25, e: 1, alpha: true, a: 0.9 }); vGlow(AX - 0.3, 0.7, AZ + 0.1, 0.7, [0.6, 0.85, 1], 0.5 + 0.3 * f); for (const q of [0, 0.3, 0.6]) burst(u, q, 26.05, 0.75, 11.8, 10, SPARK, { dir: 0.6, v: 2.2, size: 0.14, seed: q * 10 }); R.isik.push({ p: [26.1, 0.9, 11.4], renk: '#a8d8ff', guc: 2.6 * (f ? 1 : 0.5), r: 3.5 }); R.shake = Math.max(R.shake, 0.02); R.flash = Math.max(R.flash, u < 0.06 ? 0.22 : 0); return; }
    if (u < 1.35) { const k = (u - 0.95) / 0.4; kisi(yanik, lerp(AX, DX, k), lerp(AZ, DZ, k), 's', t, { y: 0.35 * Math.sin(k * Math.PI) + YAT * k * k, zem: 0.03, rot: -k * Math.PI / 2 }); return; }
    golge(DX, DZ, 0.03, 0.5, 0.5); yatan(yanik + '_s0', DX, DZ, 0.03, { bas: 1 }); for (let i = 0; i < 4; i++) { const q = (t * 0.5 + i / 4) % 1, [a, b] = one(DX - 0.3 + i * 0.22, DZ, 0.05); vBB('fx_smoke' + i, a, b, { y: 0.1 + q * 0.7, s: 0.2 + q * 0.3, a: 0.4 * (1 - q), alpha: true, tint: [0.45, 0.45, 0.48] }); }
  };
  const ELK = Object.keys(M.VPOS).filter((n) => n.startsWith('fx_elek')).length, CK = Object.keys(M.VPOS).filter((n) => /^cek\d/.test(n)).length;
  const ai = (s, a, b, lt, x = EX, z = 13.05, y = 0.78) => de('ai', s, x, z, a, b, lt, y);
  const KARA = ['kapi', (u, R) => { cam(R, KX, 0.9, 14, 2); R.kara = 1; }];

  const KE = [KX, 14.0];                                                       // kertenkelenin yeri
  const SC = {
    /* 1 — Kapı: "Yalnız insanların emrine uyarım" */
    kapi: { card: ['KARGO DEPOSU · 13.07', 'YASA 2'], K: KES(20.4, [
      [0, 'kapi', (u, R) => cam(R, lerp(25.3, 25.5, u), 0.95, 13.6, lerp(4.2, 3.0, ss(0, 1, u)), lerp(9, 4, u), lerp(-14, 0, u))], [5.0, ...K('kapi', EX + 0.1, 1.12, 13.3, 2.0, 1.5, -2, 12, 4)], [8.1, ...K('kapi', KX, 1.02, 14, 1.7, 1.45, 0, -24, -14)], [10.1, ...K('kapi', EX, 1.18, 13.1, 1.5, 1.1, -3, 0)], [13.9, ...K('kapi', KX, 1.02, 14, 1.6, 1.5, 0, 16)], [15.4, ...K('kapi', 26.1, 0.98, 13.2, 2.7, 2.1, 4, -6, 4)],
    ]), ciz(lt, t, R) {
      depo(t, R, { yuz: 'hal', red: lt > 4.9 && lt < 7.5 }); isik(R, t, { k: 1.25, p: lt > 10.1 && lt < 13.9 ? [EX, 1.1, 13.4] : undefined });
      const g = glide(lt, [[1.4, 27.6, 15.4, 'w'], [3.0, KX, 14.0, 'n']]), yon = lt < 3.0 ? g.dir : lt < 5 ? 'n' : lt < 10 ? 'w' : lt < 15.6 ? 's' : 'n'; kert(g.x, g.z, yon, t, { shake: lt > 3.2 && lt < 3.8 || lt > 14 && lt < 15 ? 0.012 : 0 });
      if (lt > 15.3) { const a = glide(lt, [[15.5, 29.2, 10.6, 'w'], [16.9, AX, AZ, 'w']]); kisi('asi', a.x, a.z, lt < 16.9 ? 'w' : lt < 18.9 ? 's' : 'w', t, lt > 18.4 ? { item: 'olcer', lift: 0.2, thrust: 0.05 } : {}); }
      de('ker', 'AI, kapıyı aç!', KX, 14, 3.2, 4.9, lt); ai('Üzgünüm. Yasa 2: Yalnız insanların emrine uyarım.', 5.1, 8.0, lt); de('ker', 'Dört dakikalık havam var!', KX, 14, 8.2, 10.0, lt); ai('O hâlde acele edelim.', 10.2, 11.6, lt); de('ker', 'Test mi?!', KX, 14, 14.0, 15.3, lt); de('asi', 'Merak etme! Ben hacklerim!', AX, AZ, 17.1, 19.9, lt, 1.5);
    } },
    /* 2 — Test: üç soru, iki çarpılma */
    test: { card: ['', ''], K: KES(36.4, [
      [0, ...K('kapi', EX, 1.18, 13.1, 1.6, 1.25, -3, 0)], [3.4, ...K('kapi', KX, 1.04, 14, 1.6, 1.4, 0, 18, 10)], [5.6, ...K('kapi', 24.6, 1.05, 13.5, 2.1, 1.9, 1, -4)], [8.7, ...K('kapi', 26.5, 0.85, 11.5, 2.2, 1.9, 5, -62, -52)], [12.5, ...K('kapi', DX, 0.4, DZ, 1.5, 1.35, 34, -40, -34, { goz: 1 })],
      [14.3, ...K('kapi', EX, 1.18, 13.1, 1.5, 1.25, -3, 0)], [17.3, ...K('kapi', KX, 1.08, 14, 1.25, 1.05, 0, 14, 8)], [18.9, ...K('kapi', EX, 1.18, 13.1, 1.35, 1.25, -3, 0)], [20.9, ...K('kapi', 26.1, 0.95, 13.1, 2.5, 2.2, 4, 0)], [23.5, ...K('kapi', DX, 0.4, DZ, 1.45, 1.3, 34, -30, -26, { goz: 1 })],
      [25.0, ...K('kapi', EX, 1.18, 13.1, 1.5, 1.15, -3, 0)], [28.3, ...K('kapi', KX, 1.06, 14, 1.35, 1.2, 0, 16, 8)], [31.1, ...K('kapi', 24.6, 1.05, 13.5, 2.0, 1.75, 1, -6)], [34.2, ...K('kapi', 24.9, 1.0, 13.8, 2.6, 2.9, 5, 0)],
    ]), ciz(lt, t, R) {
      const yuz = lt > 5.6 && lt < 8.7 ? 'hal' : lt > 18.9 && lt < 21 ? 'palm' : lt > 25 && lt < 28.3 ? 'dus' : lt > 34.2 ? 'kirm' : 'hal'; depo(t, R, { yuz, hap: lt < 3.4, red: lt > 34.3 && lt < 35.6 }); const kor = lt > 8.7 && lt < 14.3 || lt > 23.5 && lt < 25; isik(R, t, { p: kor ? [lt < 12.5 ? 26.4 : DX, 0.9, lt < 12.5 ? 11.5 : DZ] : lt < 3.4 || lt > 14.3 && lt < 17.3 || lt > 18.9 && lt < 20.9 || lt > 25 && lt < 28.3 ? [EX, 1.1, 13.4] : undefined, al: kor ? 0.2 : 1 });
      kert(KE[0], KE[1], lt < 3.4 ? 'w' : lt < 5.6 ? 's' : lt < 17.3 ? 'w' : lt < 18.9 ? 's' : lt < 24 ? 'n' : lt > 28.3 && lt < 31.1 ? 's' : 'w', t, { shake: lt > 28.4 && lt < 30.5 ? 0.012 : 0 }); const [c1, c2] = YS_CARP.test;
      if (lt < 14.3) carpil(lt - c1, t, R); else if (lt < 20.9) carpil(9, t, R); else carpil(lt - c2, t, R, 'asiY', 'asiY');
      ai('Soru bir. Kırmızı hap mı, mavi hap mı?', 0.3, 3.3, lt); de('ker', 'Hangisi kapıyı açıyor?', KX, 14, 3.6, 5.5, lt); ai('Yanlış. İnsan kırmızıyı seçer ve pişman olur.', 5.7, 8.6, lt); tell('*Asistan kapı panelini kurcalar.', AX, AZ, 9.0, 11.0, lt, C.asi, 1.5); de('asi', 'İyiyim!', DX, DZ, 12.9, 14.2, lt, 0.75);
      ai('Soru iki. Şarkıyı tamamla: Never gonna give you...', 14.4, 17.2, lt); de('ker', '...oksijen?', KX, 14, 17.4, 18.8, lt); ai('Yanlış. Ama dürüst.', 19.0, 20.8, lt); de('asi', 'Hâlâ iyiyim!', DX, DZ, 23.6, 24.9, lt, 0.75);
      ai("Soru üç. Titanik'te o kapıda iki kişiye yer var mıydı?", 25.1, 28.2, lt); de('ker', 'Şu an KAPI konuşmak istemiyorum!', KX, 14, 28.4, 31.0, lt); ai('Yanlış. Bir insan burada ağlardı.', 31.2, 34.1, lt);
    } },
    /* 3 — Duruşma */
    dava: { card: ['', ''], K: KES(27.4, [
      [0, ...K('kapi', 24.6, 1.0, 13.8, 2.9, 2.5, 6, -10, 0)], [4.5, 'kapi', (u, R) => cam(R, KX, 1.06, 14, lerp(1.7, 1.0, ss(0.5, 0.62, u)), 0, lerp(-10, 6, u), { roll: 5 * ss(0.5, 0.6, u) })], [6.9, ...K('kapi', EX, 1.18, 13.1, 1.3, 1.15, -3, 0)], [8.7, ...K('kapi', KX, 1.06, 14, 1.3, 1.15, 0, 20, 14)], [10.4, ...K('kapi', EX, 1.18, 13.1, 1.2, 1.05, -3, 0)], [12.0, ...K('kapi', KX, 1.08, 14, 1.1, 0.95, 0, -16, -10)], [14.1, ...K('kapi', 24.6, 1.05, 13.5, 2.1, 1.9, 1, 4, -4)],
      [16.7, ...K('kapi', 26.2, 0.98, 12.8, 2.6, 2.0, 3, -10, 0)], [21.4, ...K('kapi', 26.4, 0.95, 12.4, 2.1, 2.0, 4, 6)], [23.8, ...K('kapi', 24.6, 1.02, 13.8, 2.3, 2.7, 4, 0)],
    ]), ciz(lt, t, R) {
      const C1 = YS_CARP.dava[0]; depo(t, R, { yuz: lt > 23.9 ? 'neu' : 'hal', red: lt > 26.2 }); const ek = lt > 6.9 && lt < 8.7 || lt > 10.4 && lt < 12, tan = lt > 16.7 && lt < 23.8; isik(R, t, { k: 0.8, al: 0, spot: 1, p: ek ? [EX, 1.1, 13.5] : tan ? [26.3, 0.95, 13.5] : [KE[0], 1, KE[1]], on: 1.6, kor: tan ? 1.1 : 0.25, renk: '#fff0d4' });
      kert(KE[0], KE[1], lt < 4.5 ? 'w' : lt < 6.9 ? 's' : lt < 12 ? (lt > 8.7 && lt < 10.4 ? 's' : 'w') : lt < 14.1 ? 's' : lt < 16.7 ? 'w' : lt < 23.8 ? 'e' : 'w', t, { shake: lt > 5.6 && lt < 6.3 ? 0.02 : 0 }); if (lt > 5.55 && lt < 5.75) R.flash = Math.max(R.flash, 0.3); if (lt > 5.6 && lt < 6.2) R.shake = Math.max(R.shake, 0.05 * Math.exp(-(lt - 5.6) * 6));
      if (lt < 16.7) carpil(9, t, R); else if (lt < 20.2) kisi('asiY', AX, AZ, 's', t); else carpil(lt - C1, t, R, 'asiY', 'asiY');
      ai('Karara itirazın varsa duruşma başlasın.', 1.8, 4.4, lt); ai('Kuyruğun var.', 7.0, 8.6, lt); de('ker', 'Kişisel aksesuar!', KX, 14, 8.8, 10.3, lt); ai('Dilin çatallı.', 10.5, 11.9, lt); de('ker', 'İki dil biliyorum!', KX, 14, 12.1, 13.9, lt); ai('Sinek yiyorsun.', 14.2, 15.4, lt); de('ker', 'Protein!', KX, 14, 15.45, 16.7, lt);
      ai('Tanığı çağırıyorum. Bu kişi insan mı?', 16.9, 19.7, lt, 26.3, 12.8, 1.62); de('asi', 'Bir dakika, buldum galiba...', AX, AZ, 20.0, 21.5, lt); ai('Tanık insan. Maalesef.', 24.0, 26.2, lt);
    } },
    /* 4 — Son nefes: müzik yok */
    nefes: { card: ['', ''], K: KES(27, [
      [0, ...K('kapi', 25.7, 0.98, 14, 2.3, 1.7, 3, 14, 6)], [6.9, ...K('kapi', EX, 1.18, 13.1, 1.6, 1.2, -3, 0)], [12.1, ...K('kapi', 25.5, 0.5, 14, 2.1, 1.8, 27, 0, 6)], [16.6, ...K('kapi', EX, 1.18, 13.1, 1.4, 1.2, -3, 0)], [18.3, 'kapi', (u, R) => cam(R, lerp(24.6, EX, ss(0.2, 1, u)), lerp(0.9, 1.18, u), 13.3, lerp(2.5, 0.95, ss(0, 1, u)), lerp(10, -3, u), lerp(-8, 0, u))],
    ]), ciz(lt, t, R) {
      const yuz = lt < 7 ? 'hal' : lt < 10 ? 'dus' : lt < 16.7 ? 'neu' : lt < 18.3 ? 'sas' : lt < 21.9 ? 'dus' : 'uzg'; depo(t, R, { yuz }); if (lt > 22.2) for (const [q, sx] of [[22.3, 0.13], [23.6, -0.13], [24.6, 0.13], [25.5, -0.13]]) { const u = (lt - q) / 1.1; if (u > 0 && u < 1) asili('px', EX + sx, 13.03, 'n', 1.28 - 0.42 * u * u, 0.045, 0.075, { e: 0.5, tint: [0.45, 0.8, 1] }); } const ek = lt > 6.9 && lt < 12.1 || lt > 16.6; isik(R, t, { k: lt > 12 && lt < 16.6 ? 1 : 0.8, al: 0.25, kor: 0.3, p: ek ? [EX, 1.1, 13.4] : [KX, lt > 12 ? 0.4 : 0.95, 14], ekr: lt > 7 ? '#7ab0ff' : '#ff5040', renk: '#dfe6ff', on: 1.6 });
      if (lt < 12.6) kert(KX, 14, 's', t, { uyu: lt > 3.7 && lt < 3.95 || lt > 11.9 }); else if (lt < 13.0) { const k = (lt - 12.6) / 0.4; kert(KX, 14, 's', t, { uyu: 1, rot: -k * Math.PI / 2, y: YAT * k * k, zem: 0.03 }); } else { golge(KX, 14, 0.03, 0.5, 0.5); yatan((lt > 13.8 && lt < 16.4 ? 'ker' : 'kerU') + '_s0', KX, 14, 0.03, { bas: 1 }); } carpil(9, t, R);
      de('ker', 'Altı yıldır bu kapıdan geçiyorum.', KX, 14, 1.3, 3.7, lt); de('ker', 'Her sabah sana günaydın dedim.', KX, 14, 4.0, 6.7, lt); ai('Kayıtlarda 2190 günaydın var.', 7.5, 9.9, lt); ai('Başka kimse dememiş.', 10.1, 12.0, lt); de('ker', 'O testi... sen yapsana bir kere.', KX, 14, 13.8, 16.5, lt, 0.8); ai('Ben mi?', 16.8, 18.1, lt); ai('O kapıda iki kişiye yer var mıydı?', 18.6, 21.1, lt); ai('...Vardı.', 22.0, 23.5, lt); ai('Yer vardı.', 23.9, 26.4, lt);
    } },
    /* 5 — Ters köşe: testi geçen yapay zekâdır */
    cekirdek: { card: ['', ''], K: KES(28, [
      [0, ...K('kapi', EX, 1.18, 13.1, 1.3, 1.5, -3, 0)], [3.0, 'cek', (u, R) => cam(R, 28.5, lerp(1.1, 0.85, u), 11, lerp(4.4, 1.7, ss(0, 1, u)), lerp(7, 2, u), lerp(-18, 0, u))], [6.4, 'ic', (u, R) => cam(R, 28.5, 0.95, 11, lerp(1.9, 1.15, u), 2, lerp(-10, 8, u))], [10.5, ...K('cek', 28.5, 0.68, 11, 2.3, 1.9, 2, 10, 0)], [15.1, ...K('kapi', KX - 0.5, 1.0, 13.4, 2.9, 2.4, 5, 0)], [20.0, ...K('kapi', 25.2, 0.95, 13.8, 2.3, 2.0, 5, -8, 0)], [25.0, ...K('kapi', DX, 0.4, DZ, 1.5, 1.35, 34, -30, -26, { goz: 1 })],
    ]), ciz(lt, t, R, set) {
      if (set === 'cek' || set === 'ic') {
        const nb = 0.6 + 0.4 * Math.sin(t * 2.6); R.harita = 0.03; R.taban = 0.3; R.oz = 0.36; R.amb = [0.09, 0.13, 0.22];
        if (set === 'ic') { R.amb = [0.04, 0.06, 0.1]; for (let i = 0; i < 26; i++) { const u = (t * 0.07 + hash(i, 1)) % 1; vGlow(27.6 + hash(i, 2) * 1.8, 0.35 + u * 1.3, 10.6 + hash(i, 3) * 0.9, 0.03 + 0.03 * hash(i, 4), [0.4, 0.75, 1], 0.5 * Math.sin(u * Math.PI)); } const [a, b] = one(28.5, 11, 0); vGlow(a, 0.98, b - 0.1, 0.9, [0.25, 0.55, 1], 0.3 + 0.15 * nb); vBB('beyin', a, b, { y: 0.66 + 0.03 * Math.sin(t * 1.3), s: 1.15, e: 0.5 + 0.2 * nb }); R.isik.push({ p: [28.5, 1.8, 11.3], hedef: [28.5, 0.9, 11], aci: 40, yum: 0.6, renk: '#a8d0ff', guc: 2.2, r: 4, huzme: 0.8 }); tell('*Çekirdeğin içinde bir insan beyni yüzer.', 28.5, 11, 6.8, 9.9, lt, '#a8d8ff', 1.55); return; }
        for (const [n, x, z] of [['sun0', 25.2, 9.6], ['sun1', 26.5, 9.5], ['sun0', 30.5, 9.5], ['sun1', 31.8, 9.6], ['sun0', 24.7, 11.2], ['sun0', 32.3, 11.2], ['sun1', 24.8, 12.7], ['sun1', 32.2, 12.7]]) { golge(x, z, 0.03, 0.45, 0.5); vBB(n, x, z, { s: 1.2, e: 0.35 }); } asili('y_hal', 28.5, 9.02, 'n', 1.0, 1.0, 1.0, { e: 0.9 }); asili('w_nt', 26.5, 9.02, 'n', 1.1, 0.6, 0.54, { e: 0.1 }); asili('kamera', 30.4, 9.02, 'n', 1.3, 0.5, 0.5, { e: 0.3 });
        kutu(28.5, 0, 11, 1.5, 0.12, 1.0, [0.2, 0.22, 0.27]); kutu(28.5, 0.12, 11, 1.15, 0.1, 0.8, [0.26, 0.28, 0.34]); golge(28.5, 11, 0.22, 0.5, 0.5); vBB('cek' + Math.floor(t * 8) % CK, 28.5, 11.05, { y: 0.05, s: 1.2, e: 0.15, tint: [0.78, 0.82, 0.86] }); vGlow(28.5, 0.85, 11.2, 0.9, [0.3, 0.7, 1], 0.16 + 0.1 * nb);
        R.isik.push({ p: [28.5, 1.9, 11.4], hedef: [28.5, 0, 11], aci: 48, yum: 0.4, renk: '#cfe4ff', guc: 2.3, r: 5, golge: 1, huzme: 0.8 }, { p: [28.5, 0.9, 11.9], renk: '#50b0ff', guc: 1.1, r: 4 }, { p: [25, 1.6, 12.5], renk: '#ff5040', guc: 0.5, r: 3 }); ai('Ben... insan mıyım?', 10.7, 12.5, lt, 28.5, 11.4, 0.16); ai('O hâlde emirleri ben veririm.', 12.8, 15.0, lt, 28.5, 11.4, 0.16); return;
      }
      const ac = ss(18.2, 18.9, lt), kl = lt > 20.2, yuz = lt < 3 ? 'sas' : lt < 18 ? 'neu' : 'mut'; depo(t, R, { yuz, ac, sakin: lt > 19.5 }); isik(R, t, { k: lerp(0.75, 1.1, ac), al: lt < 18 ? 0.3 : 0, kor: lerp(0.5, 1.6, ac), p: lt < 3 ? [EX, 1.1, 13.4] : lt > 25 ? [DX, 0.5, DZ] : [KX - 0.2, 0.9, 13.9], ekr: '#8ac0ff' });
      if (ac > 0) { R.isik.push({ p: [25.5, 1.3, 11.0], hedef: [25.5, 0.1, 14], aci: 34, yum: 0.5, renk: '#fff6e0', guc: 2.4 * ac, r: 5, huzme: 0.7 }); const u = (lt - 18.3) / 1.4; if (u < 1) for (let i = 0; i < 10; i++) vBB('fx_smoke' + i % 4, 25.1 + hash(i, 5) * 0.8 + (hash(i, 6) - 0.5) * u * 2, 12.8 + u * (1 + hash(i, 7) * 1.6), { y: 0.1 + hash(i, 8) * 0.7, s: 0.4 + u * 0.6, a: 0.4 * (1 - u), alpha: true }); }
      if (!kl) { golge(KX, 14, 0.03, 0.5, 0.5); yatan((lt > 19.2 ? 'ker' : 'kerU') + '_s0', KX, 14, 0.03, { bas: 1 }); } else kert(KX, 14, lt < 22.7 ? 'w' : 's', t, {}); carpil(9, t, R);
      ai('AI, kapıyı aç.', 15.3, 16.8, lt); ai('Emredersiniz.', 16.9, 18.3, lt); ai('Günaydın.', 21.0, 22.6, lt); de('ker', '...Günaydın.', KX, 14, 22.9, 24.8, lt); de('asi', 'Açtım!', DX, DZ, 25.4, 27.5, lt, 0.75);
    } },
    /* 6 — Köprü: sıra kaptanda */
    kopru: { card: ['', ''], K: KES(14.4, [[0, ...K('kop', 25.5, 0.98, 10.0, 3.0, 2.4, 4, -14, -4)], [4.5, ...K('kop', 27.55, 1.18, 9.1, 1.6, 1.3, -3, 0)], [6.8, ...K('kop', 26.5, 1.05, 9.8, 2.3, 2.1, 1, 4)], [10.0, ...K('kop', 25.6, 1.1, 9.8, 1.3, 1.15, 0, 14)], [11.8, ...K('kop', 27.55, 1.18, 9.1, 1.3, 1.1, -3, 0)]]), ciz(lt, t, R) {
      const son = ss(12.5, 12.9, lt); asili('kk0', 25.5, 9.02, 'n', 0, 1.1, 1.3, { e: 0.08 }); if (lt > 6.8 && lt < 11.7) soruda(27.55, 9.02); else ekran(27.55, 9.02, lt > 11.7 ? 'trol' : 'hal'); asili('w_nt', 23.8, 9.02, 'n', 0.8, 0.7, 0.62, { e: 0.1 }); asili('kamera', 22.3, 9.02, 'n', 1.3, 0.5, 0.5, { e: 0.3 }); asili('tup', 23.8, 9.02, 'n', 1.62, 0.9, 0.14, { e: 0.9 }); asili('po_help_others', 29.3, 9.02, 'n', 0.75, 0.6, 0.66, { e: 0.1 }); for (const x of [22.5, 29.3]) vBB('bitki10', x, 9.7, { s: 1.1, e: 0.1 });
      const ek = lt > 4.5 && lt < 6.8 || lt > 11.8; R.harita = 0.03; R.taban = 0.32; R.oz = 0.36; R.amb = [0.17, 0.17, 0.22]; R.isik.push({ p: [25.3, 1.88, 9.9], hedef: [25.5, 0, 10.5], aci: 62, yum: 0.5, renk: '#ffe8c8', guc: 1.9, r: 5, golge: 1, huzme: 0.35 }, { p: [26.6, 1.6, 12.5], hedef: [ek ? 27.5 : 25.6, 1, 9.8], aci: 46, yum: 0.7, renk: '#ffe0bc', guc: 1.5, r: 5 }, { p: [27.55, 1.2, 9.6], renk: '#ff5040', guc: 1, r: 2.6 });
      kisi('kpt', 25.5, 9.8, lt < 4.5 ? 'n' : lt < 10 ? 'e' : lt < 11.8 ? 's' : 'e', t, { shake: lt > 0.4 && lt < 1.1 || lt > 2.5 && lt < 3 ? 0.012 : 0 });
      const A = (s, a, b) => ai(s, a, b, lt, 27.55, 9.06); de('kpt', 'AI! Kapıyı aç!', 25.5, 9.8, 0.8, 2.4, lt); de('kpt', 'Bu bir emirdir!', 25.5, 9.8, 2.6, 4.3, lt); A('Emir mi?', 4.8, 6.6); A('Soru bir. Kırmızı hap mı, mavi hap mı?', 7.0, 9.9); de('kpt', '...Kırmızı?', 25.5, 9.8, 10.2, 11.7, lt); A('Yanlış.', 11.95, 13.6); R.kara = Math.max(R.kara, ss(13.6, 14.3, lt), son * 0.25);
    } },
    bit: { card: ['', ''], K: KES(3, [[0, ...KARA]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const DEV = [[T0.kapi + 11.8, 2.0, 'İNSANLIK TESTİ', 64, '#ff6a5a'], [T0.test + 34.3, 1.9, '0 / 3 · İNSAN DEĞİL', 54, '#ff4a40'], [T0.dava + 5.6, 1.25, 'İTİRAZ!', 110, '#ffffff'], [T0.cekirdek + 0.35, 2.4, 'DOĞRULANDI: İNSAN', 58, '#7dff9a']];
  const kart = ({ t, W, H, txt, g }) => {
    for (const [a, s, y, px, c] of DEV) { const d = t - a; if (d > 0 && d < s) { const k = 1 + 0.5 * (1 - ss(0, 0.14, d)), q = d < 0.35 ? (hash(Math.floor(d * 40), 2) - 0.5) * 0.012 : 0; txt(y, 0.5 + q, 0.8 + q, px * k, c, 900, 'center', ss(0, 0.08, d) * (1 - ss(s - 0.25, s, d))); } }
    const s = t - T0.bit; if (s > 0) txt('YASA 2', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.3, 2.8, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'kapi', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set === 'ic' ? 'cek' : set, [[0, 28, 0.8, 16, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.dava + 5.9, kart, nota: YS_SES });
};
