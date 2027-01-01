'use strict';
/* Fener: hayatta kalan Dedektif Warton, elektriği kesik bir odada yalnız fenerinin gösterdiğini görür. Katili gölgesi ele verir.
   İpucu ilk replikte: görevli "boğmuşlar" der, oysa ceset karanlıkta, yüzüstü ve yakası kapalıdır.
   Oda üç set olarak kurulur (ön, arka: kuzey duvarı kalkmış, kor: kapının önündeki koridor). Işıklar: src/film25/motor.js (isik: true) */
const FILM = async () => {
  const DUR = 80, BX = 26.4, BZ = 14.3, DX = 25.4, DZ = 15.4;        // cesedin ve dedektifin yeri
  const kur = (rows, o = {}) => ({ rgn: [14, 38, 4, 28], tavan: true, empty: true, kis: 1, hale: 0.55, table: [], boost: [], build: { x: 20, z: 10, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows }, ...o });
  const DOLU = ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'], masa = [[23, 12, 'tb_reinf_0']];
  const SETS = {
    on: kur(DOLU, { cut: 18, table: masa }), arka: kur(DOLU.map((r, i) => i ? r : ' '.repeat(12)), { table: masa }), son: kur(DOLU, { cut: 18, table: masa, kis: 0.95, boost: [[25.6, 13.6, 8, '#e4ecff', 1.05]] }),
    kor: { ...kur(['############', '............', '######D#####', '............', '............', '............', '............', '############'], { cut: 17 }) },
  };
  const ITEMS = { ...UC_ITEMS, fener: { n: 'fenerA', g: [16, 11], ax: 180, s: 0.6, e: 0.12 }, fenerK: { n: 'fenerK', g: [16, 11], ax: 180, s: 0.6, e: 0.1 } };
  const M = await MOTOR25({ assets: DV_ASSETS, SETS, ITEMS, dur: DUR, isik: true });
  if (!M) return null;
  const { lerp, ss, clamp, vBB, vFlat, vGlow, vShadow, tell, person, glide, airlock, yuz, drawItem } = M, C = { det: '#8fd0ff', guv: '#ff7a66' };

  // Boynundaki çip: 1,4 saniyede bir yanan kırmızı ışık
  const cip = (x, z, y, t, k = 1) => { const v = (t % 1.4 < 0.7 ? 1 : 0.08) * k; vGlow(x, y + 0.02, z, 0.1, [1, 0.12, 0.08], 0.9 * v); vBB('px', x, z, { y, s: 0.2, tint: [1, 0.2, 0.16], e: 1.5 * v + 0.05 }); return v; };
  const acil = (lt, t0 = 0.4) => { const u = ((lt - t0) % 3 + 3) % 3; return u < 0.12 ? u / 0.12 : u < 0.9 ? 1 : u < 1.25 ? 1 - (u - 0.9) / 0.35 : 0; };   // acil durum lambası: üç saniyede bir
  const yatan = (n, x, z, y = -0.36) => { vShadow(x, z + 0.06, 0.66, 0.6); vBB(n, x, z, { s: 1.12, y, rot: Math.PI / 2 * -1, e: 0.1 }); };
  const kahve = (t, buhar = 1) => { vBB('kahve', 23.62, 12.62, { y: 0.503, s: 0.8, e: 0.08 }); if (buhar) for (let i = 0; i < 5; i++) { const u = (t * 0.28 + i / 5) % 1; vBB('fx_smoke' + i % 4, 23.62 + Math.sin(u * 6 + i) * 0.04, 12.64, { y: 0.76 + u * 0.55, s: 0.07 + u * 0.24, a: 0.3 * Math.sin(u * Math.PI), alpha: true, tint: [0.9, 0.9, 0.95] }); } };
  const esyalar = (t) => { kahve(t); vShadow(24.7, 13.3, 0.5, 0.5); vBB('sandD', 24.7, 13.25, { s: 1.1, y: 0.02, e: 0.08 }); };
  // El feneri: elden hedefe giden dar ışık
  const HUZME = (p, h, o = {}) => ({ p, hedef: h, aci: 13, yum: 0.45, renk: '#fff0d0', guc: 5, r: 9, golge: 1, huzme: 0.55, ...o });
  const KIRMIZI = (k, o = {}) => ({ p: [24.6, 1.55, 23], hedef: [25.5, 0.75, 12], aci: 40, yum: 0.3, renk: '#ff2a1c', guc: 6.5 * k, r: 17, golge: 1, huzme: 0.16 * k, ...o });
  const yol = (lt, P) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] <= lt) i++; const a = P[i], b = P[i + 1], k = ss(a[0], b[0], lt); return [1, 2, 3].map((j) => lerp(a[j], b[j], k)); };

  // Katil: iki elinin arasında gerili atkıyla görevli
  const katil = (x, z, dir, t) => { person({ who: 'guv', x, z, dir, t, e: 0.1 }); vBB('atkiG', x, z + (dir === 'n' ? -0.05 : 0.05), { y: 0.58, s: 0.95, e: 0.12 }); };

  const SCENES = [
    { id: 'kapi', dur: 10, sert: true, card: ['ELEKTRİK KESİK · 02.17', 'FENER'], shots: [
      [0, 'kor', [[0, 26.4, 0.95, 14, 9.4, 8, -10], [4, 26.4, 0.92, 14, 7.8, 7, -6]]],
      [4, 'kor', [[0, 26.6, 0.9, 13.9, 4.9, 5, 14], [6, 26.5, 0.9, 13.6, 4.4, 5, 9]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.035, 0.042, 0.07]; R.harita = 0; R.oz = 0.14; const k = acil(lt, 0.3);
        airlock('kapi', 26, 12, 1); yuz('acil', 27.5, 28.3, 1.1, 1.24, 13.02, { e: 0.25 * k });
        const d = glide(lt, [[1, 22.2, 14.5, 'e'], [3.7, 25.75, 14.3, 'e'], [7.6, 25.75, 14.3, 'n'], [7.9, 26.5, 13.9, 'e'], [9.7, 26.5, 11.6, 'n']]); if (lt > 7.6 && lt <= 7.9) d.dir = 'n';
        const f = lt > 8;
        person({ who: 'det', ...d, t, e: 0.1, item: f ? 'fener' : 'fenerK', ang: f ? (d.dir === 'n' ? -8 : 104) : 160 }); cip(d.x + (d.dir === 'e' ? 0.02 : 0.05), d.z + 0.06, 0.86, t, d.dir === 'n' ? 0 : 1);
        person({ who: 'guv', x: 27.7, z: 14, dir: lt < 1.6 ? 's' : 'w', t, e: 0.1 });
        R.isik.push({ p: [27.9, 1.32, 13.5], hedef: [26.6, 0.4, 15], aci: 74, yum: 0.6, renk: '#ff2a1c', guc: 3.6 * k, r: 6.5, golge: 1, huzme: 0.14 * k }, { p: [21.5, 2.3, 16.5], hedef: [26.4, 0.6, 14], aci: 34, renk: '#7fa2ee', guc: 6.5, r: 11, golge: 1 }, { p: [30.4, 1.6, 12.9], hedef: [27, 0.8, 14.2], aci: 40, renk: '#6888d8', guc: 3.6, r: 6 });
        if (f) R.isik.push(HUZME([d.x, 0.62, d.z - 0.2], [26.6, 0.2, 9.5], { guc: 4 }));
        tell('Elektrik gidince buldum. Boğmuşlar.', 27.7, 14, 3.9, 6.2, lt, C.guv, 1.52); tell('Burada kal.', d.x, d.z, 6.6, 8, lt, C.det, 1.56);
      } },
    { id: 'oda', dur: 27.4, sert: true, card: ['', ''], shots: [
      [0, 'on', [[0, 25.2, 0.9, 14, 9.6, 9, 0], [5.6, 24.9, 0.85, 13.8, 7.6, 8, 0]]],
      [5.6, 'on', [[0, 24, 0.62, 12.7, 3.4, 11, -10], [5, 23.85, 0.68, 12.7, 2.6, 11, -5]]],
      [10.6, 'on', [[0, 24.6, 0.5, 13.8, 5.4, 15, 0], [4.8, 26.2, 0.45, 14.2, 4.3, 17, 0]]],
      [15.4, 'on', [[0, 26.1, 0.75, 14.5, 4.6, 7, 10], [4.4, 26.1, 0.72, 14.5, 4.1, 7, 6]]],
      [19.8, 'on', [[0, BX + 0.42, 0.4, BZ, 1.95, 13, 0], [2.6, BX + 0.45, 0.4, BZ, 1.6, 13, 0]]],
      [22.4, 'on', [[0, DX, 0.95, DZ, 2.9, 4, -8], [5, DX, 0.97, DZ, 2.4, 4, -4]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.012, 0.014, 0.024]; R.harita = 0; R.oz = 0.1; const donuk = lt > 18.1, son = lt >= 22.4;
        esyalar(t); yatan(donuk ? 'olu_s0' : 'olu_n0', BX, BZ);
        const d = glide(lt, [[0, 24.4, 17, 'n'], [2, 24.4, 17, 'n'], [4.8, 24.5, 15.7, 'n'], [13, 24.5, 15.7, 'n'], [15.2, DX, DZ, 'e']]); if (lt > 15.2) d.dir = 'e'; if (son) d.dir = 's';
        const h = yol(lt, [[0.7, 22.4, 0.1, 13.6], [2.2, 24.7, 0.35, 13.2], [3.2, 24.8, 0.3, 13.2], [4.8, 23.7, 0.6, 12.6], [10.6, 23.75, 0.55, 12.6], [12.6, 25.6, 0.05, 14.2], [14.4, BX + 0.1, 0.25, BZ], [17.4, BX + 0.35, 0.3, BZ], [19, BX + 0.5, 0.35, BZ], [27, BX + 0.5, 0.35, BZ]]);
        const el = [d.x + (d.dir === 'e' ? 0.2 : 0.25), 0.66, d.z - 0.15], yakin = lt >= 5.6 && lt < 10.6 || lt >= 19.8 && lt < 22.4;
        if (!yakin) { person({ who: 'det', ...d, t, e: 0.1, item: 'fener', ang: d.dir === 'n' ? -8 : d.dir === 's' ? 118 : 104 }); if (d.dir !== 'n') cip(d.x + 0.05, d.z + 0.06, 0.86, t); }
        const isin = lt < 0.7 ? 0 : 1;
        if (son) R.isik.push({ p: [DX + 0.85, 0.35, DZ + 0.75], hedef: [DX, 0.98, DZ], aci: 50, yum: 0.7, renk: '#ffe6c0', guc: 1.7, r: 3.4, golge: 1 }, { p: [DX - 1.4, 1.6, 14.2], hedef: [DX, 0.95, DZ], aci: 40, renk: '#4f74cc', guc: 2.6, r: 4 });   // ışık cesetten yüzüne döner
        else R.isik.push(HUZME(el, h, { guc: (lt >= 19.8 ? 1.25 : lt > 13.6 ? lerp(5, 2.1, ss(13.6, 15, lt)) : 5.2) * isin, huzme: yakin ? 0.12 : 0.6 * isin, aci: yakin ? 17 : 13 }), { p: [h[0], h[1] + 0.35, h[2] + 0.5], renk: '#ffe2b8', guc: (lt >= 19.8 ? 0.25 : 0.55) * isin, r: 2.6 });      // düştüğü yerden saçılan ışık
        const k = acil(lt, 1.4); if (!yakin && !son) R.isik.push(KIRMIZI(k * 0.32));
        if (lt >= 15.4 && lt < 19.8) R.isik.push({ p: [23.2, 1.7, 13], hedef: [DX, 0.9, DZ], aci: 40, renk: '#4f74cc', guc: 2.6, r: 5 });
        tell('Kahve sıcak.', 23.9, 12.6, 6.5, 8.1, lt, C.det, 1.28); tell('Yeni olmuş.', 23.9, 12.6, 8.6, 10.3, lt, C.det, 1.28);
        tell('Atkısı yok.', DX, DZ, 22.8, 24.4, lt, C.det, 1.5); tell('Onunla boğmuşlar.', DX, DZ, 24.9, 27, lt, C.det, 1.5);
      } },
    { id: 'duvar', dur: 21.4, sert: true, card: ['', ''], shots: [
      [0, 'on', [[0, 25.6, 0.86, 13.2, 7.4, 4, 0], [9.6, 25.4, 0.88, 13.2, 6.2, 4, 0]]],
      [9.6, 'arka', [[0, DX, 1.0, DZ, 3.5, 3, 172], [11.8, DX, 1.02, DZ, 2.5, 3, 178]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.01, 0.012, 0.02]; R.harita = 0; R.oz = 0.1; const arka = lt >= 9.6, k = acil(lt, 1), fen = lt < 13.8 ? 1 : 0, ort = ss(15.6, 16.3, lt), kara = lt > 16.4;
        esyalar(t); yatan('olu_s0', BX, BZ);
        if (!arka) {
          person({ who: 'det', x: DX, z: DZ, dir: 'e', t, e: 0.1, item: 'fener', ang: 104 }); cip(DX + 0.02, DZ + 0.06, 0.86, t);
          // Lamba her yandığında bir gölge daha: önce yalnız o, sonra elinde atkıyla biri; her seferinde daha yakın
          const n = Math.floor((lt - 1) / 3); if (n >= 1) katil([0, 23.2, 22.85][Math.min(2, n)], [0, 20.4, 23][Math.min(2, n)], 'n', t);
          R.isik.push(HUZME([DX + 0.3, 0.55, DZ - 0.1], [BX + 0.3, 0.1, BZ], { guc: 1.5, huzme: 0.35, aci: 17 }), KIRMIZI(k, { p: [22, 0.9, 30], hedef: [25, 0.8, 11], aci: 22, yum: 0.15, guc: 84 * k, r: 42, huzme: 0 }));
        } else if (!kara) {
          person({ who: 'det', x: DX, z: DZ, dir: 's', t, e: 0.1 }); const c = cip(DX - 0.05, DZ - 0.06, 0.86, t + 0.5, 1 - ort);
          katil(DX + 0.62, lerp(17.6, 16.4, ss(10, 15, lt)), 's', t);
          // Yüzünde fenerin yerden dönen ışığı; arkasında lamba yandıkça beliren adam
          R.isik.push({ p: [DX + 0.7, 0.3, DZ - 1.1], hedef: [DX, 1, DZ], aci: 50, yum: 0.7, renk: '#ffe6c0', guc: 1.6 * fen, r: 3.4 }, { p: [DX - 1.2, 1.7, 21.5], hedef: [DX + 0.4, 0.9, 16], aci: 32, renk: '#ff2a1c', guc: 6 * k * (lt < 15 ? 1 : 0), r: 10, golge: 1, huzme: 0.3 * k }, { p: [DX + 2.2, 1.7, 14.6], hedef: [DX + 0.6, 0.95, 16.8], aci: 34, renk: '#ff3a28', guc: 2.4 * k * (lt < 15 ? 1 : 0), r: 5 }, { p: [DX - 0.1, 0.8, DZ - 0.35], renk: '#ff2015', guc: 1.5 * c, r: 1.1 });
        }
        if (kara) R.kara = 1;
        tell('Karanlıktı. Yüzüstüydü. Yakası kapalıydı.', DX, DZ, 5, 8.6, lt, C.det, 1.52); tell('Boğulduğunu nereden bildin?', DX, DZ, 10.4, 13.2, lt, C.det, 1.5);
      } },
    { id: 'yuz', dur: 8.4, sert: true, card: ['', ''], shots: [[0, 'on', [[0, 25.7, 0.98, 14.6, 4.4, 1, 0], [8.4, 25.7, 1.0, 14.6, 3.5, 1, 0]]]],
      draw(lt, t, R) {
        R.amb = [0.01, 0.012, 0.02]; R.harita = 0; R.oz = 0.1; const y = lt < 0.25 ? (Math.floor(lt * 24) % 2) : 1;
        katil(25.95, 14.7, 's', t); person({ who: 'det', x: 25.3, z: 14.25, dir: 's', t, e: 0.1 }); cip(25.35, 14.31, 0.86, t);
        // Fener yerde, yüzlere aşağıdan vurur; ikisinin gölgesi duvarı kaplar
        R.isik.push({ p: [26.5, 0.12, 16.6], hedef: [25.75, 0.95, 14.6], aci: 30, yum: 0.5, renk: '#fff0d0', guc: 3.4 * y, r: 8, golge: 1, huzme: 0.35 * y }, { p: [23.4, 1.7, 13.2], hedef: [25.4, 0.95, 14.4], aci: 36, renk: '#5f86d8', guc: 3 * y, r: 5 });
        tell('Korkmadın mı?', 26.1, 14.7, 1.6, 3.4, lt, C.guv, 1.5); tell('Beceremiyorum.', 25.3, 14.25, 4.4, 6.8, lt, C.det, 1.6);
      } },
    { id: 'son', dur: 12.8, sert: true, card: ['', ''], shots: [
      [0, 'son', [[0, 25.4, 0.7, 14, 9.4, 22, 0], [5, 25.6, 0.62, 14.1, 8, 24, 0]]],
      [5, 'son', [[0, 25.95, 0.66, 14.7, 5.4, 22, 0], [7.8, 25.95, 0.7, 14.7, 4.7, 21, 0]]],
    ],
      draw(lt, t, R) {
        const y = lt < 0.7 ? (Math.floor(lt * 14) % 3 ? 0.9 : 0.15) : 1, sonuk = 1 - ss(10.4, 12.2, lt); R.amb = [0.34 * y, 0.36 * y, 0.42 * y]; R.harita = y; R.oz = 0.6;
        kahve(t); vBB('sandD', 24.7, 13.25, { s: 1.1, y: 0.02, e: 0.08 });
        const o = ss(6.3, 6.9, lt); { const L = 0.56, q = (l, w) => [BX + l, 0.05, BZ + w]; vShadow(BX, BZ, 0.55, 0.5); M.vYuzey(o > 0.5 ? 'oluA_s0' : 'olu_s0', [q(L, -L), q(L, L), q(-L, L), q(-L, -L)], { e: 0.1, n: [0, 1, 0] }); } if (lt > 1 && o <= 0.5) vBB('atki', lerp(DX + 0.35, BX + 0.4, o), DZ - 0.3 - o * 0.6, { y: 0.5 - o * 0.2, s: 0.5, e: 0.1 });
        person({ who: 'det', x: DX, z: DZ, dir: lt < 8.4 ? 'e' : 's', t, e: 0.12, hat: ss(8.8, 9.5, lt) }); if (lt < 8.4) cip(DX + 0.02, DZ + 0.06, 0.86, t); else cip(DX + 0.05, DZ + 0.06, 0.86, t);
        if (lt < 5) { person({ who: 'guv', x: 28, z: 12.6, dir: 's', t, e: 0.12, hat: 0 }); vBB('it_kelep', 28, 12.66, { y: 0.3, s: 0.62, e: 0.1 }); }
        R.isik.push({ p: [25.8, 3, 14.4], hedef: [25.9, 0, 14.2], aci: 58, yum: 0.8, renk: '#e6eeff', guc: 1.5 * y, r: 7, golge: 1 }); R.kara = 1 - sonuk;
        tell('Dava kapandı.', DX, DZ, 7.4, 9.6, lt, C.det, 1.56);
      } },
  ];
  return M.bitir(SCENES, { kapak: 41.9, nota: FN_SES });
};
