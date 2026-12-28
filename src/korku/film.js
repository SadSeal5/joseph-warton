'use strict';
/* Korku: Joseph Warton karanlık odasında, ölü Joseph'lerin atkılarının önünde. Kullanıcının resminden kuruldu; karakter oyundaki sprite'tır, elle çizilmiş yeri yoktur.
   Resmin dilini ışık ve kadraj verir: siluet, bembeyaz parlayan gözlük, arkada kanlı atkılar, demlik, televizyon, kitaplık. Işıklar: src/film25/motor.js (isik: true) */
const FILM = async () => {
  const DUR = 25, JX = 26, JZ = 14.6;
  const SETS = { oda: { rgn: [14, 38, 4, 27], tavan: true, empty: true, kis: 1, hale: 0.7, cut: 19, boost: [], table: [25, 26].map((x) => [x, 15, 'tb_reinf_0']).concat([23, 24, 25, 26].map((x) => [x, 13, 'tb_reinf_0'])),
    build: { x: 20, z: 11, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: ['############', ...Array(8).fill('#..........#'), '############'] } } };
  const M = await MOTOR25({ assets: KR_ASSETS, SETS, ITEMS: UC_ITEMS, dur: DUR, isik: true });
  if (!M) return null;
  const { lerp, ss, hash, vBB, vGlow, tell, yuz, boyut } = M, S = 1.12, YK = 1.2;
  const BY = 1.36, ATKI = [[23.5, 6, 1], [23.92, 0, 1], [24.3, 1, 1], [24.68, 3, 0.95], [25.02, 2, 1], [25.36, 5, 0.9], [26.64, 3, 0.62], [26.94, 4, 1]];
  const TVX = 26.6;
  // Atkılar boruda asılıdır; hafifçe sallanır. yok: 1 iken boru boştur
  const atkilar = (t, yok) => {
    for (let x = 22.9; x < 27.2; x++) vBB('boru', x, 13.3, { y: BY - 0.1, e: 0.05 });
    if (!yok) ATKI.forEach(([x, i, s]) => vBB('atki' + i, x, 13.36, { s, y: BY - boyut('atki' + i)[1] / 32 * s * YK, rot: Math.sin(t * 0.9 + x * 7) * 0.022 + 0.0001, e: 0.06 }));
  };
  const oda = (t, tv, yok, yakin) => {
    atkilar(t, yok); yuz('kagit', 24.42, 24.7, 0.72, 1.06, 13.03, { e: 0.05 });
    if (!yakin) { vBB('demlik', 24.72, 13.8, { y: 0.503, s: 0.8, e: 0.04 }); vBB('kupa', 25.06, 13.88, { y: 0.503, s: 0.7, e: 0.04 }); vBB('kupaB', 25.3, 13.72, { y: 0.503, s: 0.7, e: 0.04 }); }
    vBB(tv > 0.3 ? 'tvA' : 'tvK', TVX, 13.6, { y: 0.503, s: 0.6, e: 0.04 + 0.16 * tv, tint: [0.62, 0.68, 0.8] }); if (tv > 0.3) vGlow(TVX - 0.04, 0.68, 13.65, 0.42, [0.6, 0.76, 1], 0.3 * tv);
    vBB('kitaplik5', 27.66, 13.42, { s: S * 1.05, e: 0.05 }); vBB('kitaplik4', 28.84, 13.42, { s: S * 1.05, e: 0.05 });
  };
  // yanan: kaç cam yansımayla parlıyor (2: ikisi de, 1: yalnız soldaki, sağda gözü görünür)
  const joseph = (t, yanan, o = {}) => {
    const x = JX + Math.round((hash(Math.floor(t * 18), 3) - 0.5) * 2 * (o.tit || 0)) * 0.01, y = 0.02; vBB('jos' + yanan, x, JZ, { s: S, y, e: o.e ?? 0.06 });
    for (let i = 0; i < yanan; i++) vGlow(x + ((i ? 17 : 14) - 16) / 32 * S, y + 25 / 32 * S * YK, JZ + 0.03, 0.16, [0.86, 0.94, 1], 0.6 * (o.parla ?? 1));
  };
  const TV = (k) => [{ p: [TVX - 0.05, 0.82, 14.05], renk: '#b9d2ff', guc: 0.8 * k, r: 2.6 }, { p: [27.5, 1.2, 13.7], hedef: [JX, 0.95, JZ], aci: 34, yum: 0.6, renk: '#a8c6ff', guc: 1.5 * k, r: 4 }];   // sağ omzunu çizen soğuk ışık
  const EKRAN = (k) => ({ p: [JX, 0.62, 16.9], hedef: [JX, 1.1, JZ], aci: 8, yum: 1, renk: '#cfe0f6', guc: 1.0 * k, r: 5 });                                                                     // önündeki ekran: yalnız yüzü
  const ASKI = (k) => ({ p: [25.6, 1.75, 14.5], hedef: [25.6, 0.85, 13.2], aci: 75, yum: 0.9, renk: '#e6d6d2', guc: 1.25 * k, r: 5 });                                                               // arkadaki sıra; Joseph'e değmez

  const SCENES = [
    { id: 'oda', dur: DUR, sert: true, card: ['SAAT 03.33', 'KORKU'], shots: [
      [0, 'oda', [[0, JX, 0.95, JZ, 3.6, 2, 0], [4.4, JX, 0.97, JZ, 3.0, 2, 0]]],
      [4.4, 'oda', [[0, 23.8, 0.98, 13.3, 2.7, 0, -12], [4.4, 25, 0.96, 13.3, 2.0, 0, -5]]],
      [8.8, 'oda', [[0, JX + 0.14, 0.86, JZ, 3.2, 1, 0], [7.6, JX + 0.14, 0.88, JZ, 2.55, 1, 0]]],
      [16.4, 'oda', [[0, JX - 0.22, 1.06, JZ, 1.6, 0, 0], [3.6, JX - 0.2, 1.06, JZ, 1.35, 0, 0]]],
      [20, 'oda', [[0, JX + 0.05, 0.9, JZ, 2.9, 1, 0], [5, JX + 0.05, 0.92, JZ, 2.6, 1, 0]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.012, 0.013, 0.018]; R.harita = 0; R.oz = 0.07; const I = R.isik, cek = lt < 4.4 ? 0 : lt < 8.8 ? 1 : lt < 16.4 ? 2 : lt < 20 ? 3 : 4;
        const kr = 0.86 + 0.14 * Math.sin(t * 9.1) * Math.sin(t * 3.7), kes = lt > 20.9;
        if (cek === 0) { joseph(t, lt > 1 ? 2 : 0, { parla: ss(1, 1.5, lt), e: 0.03 }); I.push(EKRAN(0.5 * ss(1, 1.6, lt))); oda(t, 0); return; }        // karanlıkta yalnız iki cam
        if (cek === 1) { oda(t, kr, 0, 1); const u = ss(4.4, 8.8, lt); I.push(...TV(kr), { p: [lerp(23.4, 25, u), 1.2, 15.1], hedef: [lerp(23.6, 25.3, u), 0.95, 13.2], aci: 36, yum: 0.9, renk: '#dfe6f2', guc: 1.8 * ss(4.4, 5, lt), r: 4, golge: 1 }); return; }
        if (cek < 4) {
          oda(t, cek === 3 ? kr * 0.45 : kr); joseph(t, lt > 14.6 ? 1 : 2, { tit: 0.25 + ss(12, 19, lt) * 0.9 }); I.push(...TV(kr), EKRAN((cek === 3 ? 1.5 : 1) * kr), ASKI(1));
          tell('Hepsi benim.', JX, JZ, 17.2, 19.4, lt, '#e8eef6', 1.42); return;
        }
        // Televizyon söner; bir an için geri geldiğinde atkılar askıda değil, sahiplerinin boynundadır
        const an = lt > 21.7 && lt < 22.15 || lt > 22.3 && lt < 22.4;
        if (!kes) { oda(t, kr); joseph(t, 1, { tit: 1.2 }); I.push(...TV(kr), EKRAN(kr), ASKI(1)); }
        else if (an) { oda(t, 1, 1); [24.5, 25.12, 26.9, 27.52].forEach((x, i) => vBB('olu', x, 14.12 + (i % 3 ? 0.1 : 0), { s: S, y: 0.02, e: 0.04, tint: [0.62, 0.66, 0.74] })); joseph(t, 1); I.push(...TV(1), EKRAN(1), { p: [JX, 1.5, 17.4], hedef: [JX, 0.9, 14], aci: 42, yum: 0.6, renk: '#cfe0f6', guc: 1.5, r: 6 }); }
        else { oda(t, 0, 1); joseph(t, lt > 24 ? 0 : 2, { parla: 1 - ss(23.2, 24, lt), e: 0.02 }); I.push(EKRAN(0.3 * (1 - ss(23.2, 24, lt)))); R.kara = ss(23.4, 24.2, lt); }
      } },
  ];
  return M.bitir(SCENES, { kapak: 15.4, nota: KR_SES });
};
