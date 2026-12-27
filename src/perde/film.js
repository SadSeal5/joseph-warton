'use strict';
/* Perde: buzlu camın arkasındaki gölge oyunu üç kez izlenir; lamba her seferinde başka yerdedir. Gölgeler çizim değil, motorun gerçek gölgeleridir:
   camın arkasında oyuncular durur, lamba onların gölgesini cama düşürür; lamba yer değiştirince aynı hareket başka okunur. Katil yoktur.
   Hareket (basma ritmi) üç gösterimde de aynıdır. Işıklar: src/film25/motor.js (isik: true) */
const FILM = async () => {
  const DUR = 84, PX = 26, HZ = 14.35, GZ_ = 13.7, CZ = 15.5;        // hasta, Galen (camın arkasında) ve cam
  const kur = (rows, o = {}) => ({ rgn: [14, 38, 0, 28], tavan: true, empty: true, kis: 1, hale: 0.5, table: [], boost: [], build: { x: 20, z: 4, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows }, ...o });
  const B = '#..........#', ON = ['############', ...Array(10).fill(B), '##........##', B, B, B, B, B, '############'];
  const SETS = { cam: kur(ON, { cut: 20 }), oda: kur(['############', ...Array(10).fill(B), B, B, B, '############'], { cut: 17 }) };
  const M = await MOTOR25({ assets: DV_ASSETS, SETS, ITEMS: { ...UC_ITEMS, fener: { n: 'fenerA', g: [16, 11], ax: 180, s: 0.6, e: 0.12 } }, dur: DUR, isik: true });
  if (!M) return null;
  const { hash, lerp, ss, vBB, vFlat, vGlow, vShadow, vYuzey, tell, person, glide } = M, C = { det: '#8fd0ff', mely: '#ffa040', gal: '#e8e4d8' };
  const cip = (x, z, y, k) => { vGlow(x, y + 0.02, z, 0.1, [1, 0.12, 0.08], 0.9 * k); vBB('px', x, z, { y, s: 0.2, tint: [1, 0.2, 0.16], e: 1.5 * k + 0.05 }); };

  // Cam: yüzü lambaya dönük perde; ışığı da gölgeyi de o taşır
  const CX0 = 22, CX1 = 30, UST = 1.72;
  const cam = () => { for (let x = CX0; x < CX1; x++) vYuzey('buzlu', [[x, UST, CZ], [x + 1, UST, CZ], [x + 1, 0.12, CZ], [x, 0.12, CZ]], { n: [0, 0, -1], e: 0.02 });
    for (let x = CX0; x < CX1; x++) { M.yuz('cerceve', x, x + 1, 0, 0.13, CZ + 0.02, { e: 0.05 }); M.yuz('cerceve', x, x + 1, UST - 0.02, UST + 0.06, CZ + 0.02, { e: 0.05 }); }
    for (const x of [CX0, 24.66, 27.34, CX1 - 0.07]) vYuzey('cerceve', [[x, UST + 0.02, CZ + 0.03], [x + 0.07, UST + 0.02, CZ + 0.03], [x + 0.07, 0.05, CZ + 0.03], [x, 0.05, CZ + 0.03]], { n: [0, 0, 1], e: 0.05 }); };
  const kol = (a, b, w = 0.05) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w, ny = dx / L * w; vYuzey('px', [[a[0] + nx, a[1] + ny, a[2]], [b[0] + nx, b[1] + ny, b[2]], [b[0] - nx, b[1] - ny, b[2]], [a[0] - nx, a[1] - ny, a[2]]], { n: [0, 0, -1], tint: [0.5, 0.5, 0.5] }); };
  // Gölge oyunu. u: oyunun saati. Bastırma ritmi dakikada 105; hasta 3.6'dan sonra titrer; 5'te iki güvenlik girer, 7'de Galen'i çeker, 9.8'de titreme durur
  const RITIM = 60 / 105, basma = (u) => { const f = (u / RITIM % 1 + 1) % 1; return Math.pow(Math.max(0, Math.sin(f * Math.PI * 2)), 1.4); };
  // Motor, sprite'ı gölge için ışığa çevirir; camdaki gölge bu yüzden aynalıdır, oyuncular flip ile konur
  const HY = 0.46, SY = 0.28, S = 1.0;                                // hastanın ve sedyenin yüksekliği, gölge oyuncularının ölçeği
  const titre = (u) => { const g = ss(3.6, 4.6, u) * (1 - ss(8.8, 9.9, u)), n = Math.floor(u * 22); return g * (0.45 + 0.55 * Math.max(0, Math.sin(u * 4.4))) * (hash(n, 7) - 0.5) * 2; };
  const oyun = (u, t, o = {}) => {
    const cek = ss(6.6, 9.4, u), b = u < 6.4 && (u % 5 < 4.2 || o.surekli) ? basma(u) : 0, gx = PX - 0.42 - cek * 3.6, k = titre(u);
    kol([PX - 0.74, SY, HZ], [PX + 0.74, SY, HZ], 0.03); for (const x of [-0.66, 0.66]) kol([PX + x, 0, HZ], [PX + x, SY, HZ], 0.03);   // sedye
    vBB('c4_e0', PX + k * 0.034, HZ, { s: S, y: HY - 0.6 + Math.abs(k) * 0.03 - b * 0.014, rot: Math.PI / 2 + k * 0.05, e: 0.1 });         // başı sağda, yüzü yukarıda
    vBB(u < 6.6 ? 'gol_bas' : 'gol_cek', gx, GZ_, { s: S, y: 0.385 - b * 0.085 - cek * 0.12, flip: true, e: 0.1 });
    for (const s of [0, 1]) if (u > 4.6 - s * 0.2) { const x = u < 6.6 ? lerp(20.6 - s * 0.7, PX - 1.02 - s * 0.5, ss(4.8 + s * 0.3, 6.3 + s * 0.2, u)) : gx - 0.6 - s * 0.5; vBB(u > 6.0 ? 'guv_tut' : 'guv_e0', x, GZ_ - 0.05 - s * 0.35, { s: S, y: 0.22, flip: true, e: 0.1 }); }
  };
  const LAMBA = (x, k = 1, o = {}) => ({ p: [x, 1.0, 6.4], hedef: [lerp(26, x, 0.4), 0.72, CZ], aci: 25, yum: 0.8, renk: '#ffdf9e', guc: 14 * k, r: 22, golge: 1, ...o });
  const ONDE = (k, x = 26) => ({ p: [x, 0.85, CZ + 0.35], hedef: [x, 0.7, 19], aci: 80, yum: 0.9, renk: '#ffdca6', guc: 0.55 * k, r: 5.5 });         // camdan öne sızan ışık
  const karanlik = (R, a = 1) => { R.amb = [0.03 * a, 0.036 * a, 0.055 * a]; R.harita = 0; R.oz = 0.12; };

  const SCENES = [
    { id: 'cam', dur: 9, sert: true, card: ['REVİR · 04.52', 'PERDE'], shots: [[0, 'cam', [[0, 26, 0.86, 16.4, 11, 5, 0], [9, 26, 0.84, 16.2, 8.4, 5, 0]]]],
      draw(lt, t, R) {
        karanlik(R); const k = lt < 1.6 ? 0 : lt < 2.2 ? (Math.floor(lt * 17) % 3 ? 1 : 0.15) : 1; cam();
        person({ who: 'det', x: 23.7, z: 17.2, dir: lt < 4 ? 'n' : 'e', t, e: 0.1 }); person({ who: 'mely', x: 28.2, z: 17.2, dir: lt < 4.6 ? 'n' : 'w', t, e: 0.1 }); if (lt >= 4) cip(23.72, 17.26, 0.86, t % 1.4 < 0.7 ? 1 : 0.08);
        R.isik.push(LAMBA(24, k), ONDE(k), { p: [22, 1.8, 20], hedef: [25, 0.7, 17], aci: 40, renk: '#5f82cc', guc: 1.5, r: 8 });
        tell('Ne gördüysen onu söyle.', 23.7, 17.2, 4.6, 7.2, lt, C.det, 1.56);
      } },
    { id: 'mely', dur: 14, sert: true, card: ['MELY\'NİN GÖRDÜĞÜ', 'LAMBA SOLDA'], shots: [
      [0, 'cam', [[0, 26.4, 0.9, CZ, 7.0, 3, 0], [7, 26.4, 0.9, CZ, 6.0, 3, 0]]],
      [7, 'cam', [[0, 28.1, 0.94, 16.9, 4.6, 3, 17], [7, 28, 0.96, 16.9, 3.7, 3, 13]]],
    ],
      draw(lt, t, R) {
        karanlik(R); cam(); const yakin = lt >= 7; oyun(lt < 7 ? lt * 0.6 : 4.2 + (lt - 7) * 0.8, t, { surekli: 1 });
        if (yakin) person({ who: 'mely', x: 28.2, z: 17.1, dir: 'w', t, e: 0.1, shake: 0.004 });
        R.isik.push(LAMBA(23.4), ONDE(1, 26.8)); if (yakin) R.isik.push({ p: [26.4, 1.1, 16], hedef: [28.2, 0.92, 17.1], aci: 40, renk: '#ffd79c', guc: 2.6, r: 4, golge: 1 }, { p: [30, 1.6, 17.6], hedef: [28.2, 0.9, 17.1], aci: 40, renk: '#4f74cc', guc: 1.8, r: 4 });
        tell('Üstüne çıkmıştı. Bastırıyordu.', 26.9, CZ, 2, 5, lt, C.mely, 1.84); tell('Güvenliği çağırdım. Onu çekip aldılar.', 28.2, 17.1, 8.6, 12.2, lt, C.mely, 1.52);
      } },
    { id: 'galen', dur: 15, sert: true, card: ['GALEN\'İN ANLATTIĞI', 'LAMBA SAĞDA'], shots: [
      [0, 'cam', [[0, 27, 0.96, 16.9, 4.4, 3, -14], [4.2, 27.1, 0.97, 16.9, 3.9, 3, -11]]],
      [4.2, 'cam', [[0, 25.7, 0.8, CZ, 7.2, 3, 0], [10.8, 25.4, 0.8, CZ, 6.6, 3, 0]]],
    ],
      draw(lt, t, R) {
        karanlik(R); cam(); const kay = ss(4.6, 8, lt), x = lerp(23.4, 28.6, kay); oyun(1 + (lt % 3.4) * 0.6, t, { surekli: 1 });
        if (lt < 4.2) { person({ who: 'galen', x: 27.1, z: 17.1, dir: 'w', t, e: 0.1 }); vBB('it_kelep', 26.98, 17.16, { y: 0.4, s: 0.5, e: 0.1 }); R.isik.push({ p: [25.4, 1.1, 16], hedef: [27.1, 0.95, 17.1], aci: 40, renk: '#ffd79c', guc: 2.6, r: 4, golge: 1 }, { p: [29, 1.6, 17.6], hedef: [27.1, 0.9, 17.1], aci: 40, renk: '#4f74cc', guc: 2.2, r: 4 }); }
        else { person({ who: 'det', x: 23.9, z: 16.7, dir: lt < 9 ? 'n' : 'e', t, e: 0.1 }); if (lt >= 9) cip(23.92, 16.76, 0.86, t % 1.4 < 0.7 ? 1 : 0.08); }
        R.isik.push(LAMBA(x), ONDE(1, lerp(26.6, 25.4, kay)));
        tell('Öldürmedim.', 27.1, 17.1, 1.4, 3.4, lt, C.gal, 1.52); tell('Herkes öyle der.', 23.9, 16.7, 10.4, 12.8, lt, C.det, 1.5);
      } },
    { id: 'iz', dur: 12, sert: true, card: ['', ''], shots: [
      [0, 'oda', [[0, 26.3, 0.2, 10, 4.6, 32, 0], [4.6, 26.1, 0.2, 10, 3.4, 34, 0]]],
      [4.6, 'oda', [[0, 26, 0.85, 10.4, 7.4, 8, 12], [7.4, 26, 0.85, 10.4, 5.8, 7, 6]]],
    ],
      draw(lt, t, R) {
        karanlik(R, 0.6); vFlat('yanik', 25.42, 9.44, 26.58, 10.6, 0.03, { alpha: true, a: 0.95 }); [['cam0', 26.75, 10.5, 0.5], ['cam1', 25.25, 10.55, 0.42], ['cam2', 27.05, 9.9, 0.4], ['cam2', 25.6, 10.9, 0.3], ['cam1', 26.5, 11, 0.3]].forEach(([n, x, z, s]) => { const [w, h] = M.boyut(n); vFlat(n, x - w / 64 * s * 1.6, z - h / 64 * s * 1.6, x + w / 64 * s * 1.6, z + h / 64 * s * 1.6, 0.036, { e: 0.08 }); });
        const it = ss(5.2, 8, lt), ax = lerp(28.6, 26, it), yan = lt > 8.4;
        if (lt >= 4.6) { vShadow(ax, 10.05, 0.4, 0.5); vBB(yan ? 'ayakA' : 'ayakB', ax, 10, { s: 1.12, e: 0.1 }); person({ who: 'det', x: ax + 0.72, z: 10.1, dir: 'w', t, e: 0.1 }); cip(ax + 0.7, 10.16, 0.86, t % 1.4 < 0.7 ? 1 : 0.08); }
        if (lt < 4.6) { const a = ss(0.3, 3.4, lt); R.isik.push({ p: [28.4, 1.5, 12.2], hedef: [lerp(27.4, 26, a), 0, lerp(10.9, 10.05, a)], aci: 13, yum: 0.45, renk: '#fff0d0', guc: 5, r: 8, golge: 1, huzme: 0.3 }); }
        else R.isik.push({ p: [23, 2, 13], hedef: [26.2, 0.6, 10.2], aci: 36, renk: '#7fa2ee', guc: 7, r: 10, golge: 1 }, { p: [ax, 1.1, 10.05], renk: '#ffe2ae', guc: yan ? 2.4 : 0, r: 6 }, { p: [ax - 0.05, 1.05, 10.1], hedef: [ax + 3, 0.7, 9.9], aci: 60, renk: '#ffe2ae', guc: yan ? 2 : 0, r: 6, golge: 1, huzme: 0.12 });
        tell('Lamba buradaymış.', ax + 0.72, 10.1, 9, 11.4, lt, C.det, 1.56);
      } },
    { id: 'gercek', dur: 18, sert: true, card: ['', ''], shots: [[0, 'cam', [[0, 25.9, 0.88, CZ, 6.2, 2, 0], [6, 25.4, 0.88, CZ, 6.7, 2, 0], [10, 25.5, 0.86, CZ, 6.5, 2, 0], [13, 26.05, 0.74, CZ, 4.6, 2, 0], [18, 26.05, 0.74, CZ, 4.2, 2, 0]]]],
      draw(lt, t, R) {
        karanlik(R); cam(); oyun(lt * 0.86, t, { surekli: 1 }); R.isik.push(LAMBA(26, 1.05), ONDE(1));
        tell('Dönüyordu.', 26.1, CZ, 12.3, 14, lt, C.gal, 1.3); tell('Bir dakika daha verseler dönecekti.', 26.1, CZ, 14.4, 17.6, lt, C.gal, 1.3);
      } },
    { id: 'soru', dur: 16, sert: true, card: ['', ''], shots: [
      [0, 'cam', [[0, 28.1, 0.96, 16.9, 3.5, 3, 15], [5.2, 28.1, 0.98, 16.9, 2.8, 3, 12]]],
      [5.2, 'cam', [[0, 24.3, 0.96, 17, 3.3, 3, -14], [6, 24.3, 0.98, 17, 2.7, 3, -11]]],
      [11.2, 'cam', [[0, 26, 0.84, 16.2, 8, 5, 0], [4.8, 26, 0.86, 16.2, 9.6, 5, 0]]],
    ],
      draw(lt, t, R) {
        karanlik(R); cam(); const k = lt < 13.4 ? 1 : lt < 13.6 ? 0.3 : 0; oyun(12, t);
        const c = lt > 7 && lt < 7.7 ? 1 : 0;                  // çip yalnız bir kez yanar
        if (lt < 5.2 || lt >= 11.2) person({ who: 'mely', x: 28.2, z: 17.1, dir: lt < 5.2 ? 'w' : 'n', t, e: 0.1 }); if (lt >= 5.2) { person({ who: 'det', x: 24.2, z: 17.1, dir: lt < 11.2 ? 'e' : 'n', t, e: 0.1 }); if (lt < 11.2) cip(24.22, 17.16, 0.86, c); }
        R.isik.push(LAMBA(26, k), ONDE(k));
        if (lt < 5.2) R.isik.push({ p: [26.4, 1.1, 16], hedef: [28.2, 0.92, 17.1], aci: 40, renk: '#ffd79c', guc: 2.4, r: 4, golge: 1 }, { p: [30, 1.6, 17.6], hedef: [28.2, 0.9, 17.1], aci: 40, renk: '#4f74cc', guc: 1.8, r: 4 });
        else if (lt < 11.2) R.isik.push({ p: [26, 1.1, 16], hedef: [24.2, 0.95, 17.1], aci: 40, renk: '#ffd79c', guc: 2.6, r: 4, golge: 1 }, { p: [22.4, 1.6, 17.6], hedef: [24.2, 0.9, 17.1], aci: 40, renk: '#4f74cc', guc: 2.4, r: 4 }, { p: [24.4, 0.85, 17.4], renk: '#ff2015', guc: 0.5 * c, r: 1.1 });
        R.kara = ss(13.8, 15.2, lt);
        tell('Ben... doğru mu yaptım?', 28.2, 17.1, 1.4, 4.6, lt, C.mely, 1.5); tell('Ne gördüysen onu söyledin.', 24.2, 17.1, 8.2, 11, lt, C.det, 1.52);
      } },
  ];
  return M.bitir(SCENES, { kapak: 17, nota: PR_SES });
};
