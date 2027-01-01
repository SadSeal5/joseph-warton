'use strict';
/* Mekik Çağrıldı: yerdeki muz kabuğundan mekiğe uzanan zincir. Kamera hep bir sonraki kurbana gider; mekiği kimin çağırdığını yalnız seyirci bilir.
   Üçlemenin son filmi: ilk iki filmde sebebi görünmeyen her şeyin sebebi burada. Motor: src/film25/motor.js, setler: src/film25/ucleme.js, ses: src/mekik/sound.js */
const FILM = async () => {
  const SETS = UC_SEC('yatak', 'yatakAcik', 'koridor', 'revir', 'kopru', 'liman', 'mekik'), DUR = 167;
  const M = await MOTOR25({ assets: TUR_ASSETS, SETS, ITEMS: UC_ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, tell, glide, beam, burst, SPARK, person, sip, cup, airlock, yuz, esya, hud } = M;
  const { C, balik, amip, kabuk, masada, yatan, duman, oda, parca, YDUY, uz } = UCLEME(M);
  const YESIL = [[0.65, 1, 0.25], [0.45, 0.75, 0.15], [0.85, 1, 0.4]];
  // Zincir sayacı: her çarpma bir halka
  const HALKA = { yatak: [5.6], koridor: [2.6, 4.0, 6.2, 8.6], revir: [6.6, 9.8, 10.0], kopru: [3.6, 13.4], liman: [9.6, 11.0, 16.4] };
  const sayac = (id, lt, sa) => { let n = 1; for (const k in HALKA) { if (k === id) { n += HALKA[k].filter((a) => lt >= a).length; break; } n += HALKA[k].length; } hud('SAAT  ' + sa, '#ffd86b'); hud('ZİNCİR  ' + n, '#ffffff'); };
  const kova = (x, z, o = {}) => { vShadow(x, z, 0.45); vBB('kova', x, z, { s: 1, e: 0.16, ...o }); };
  const kovada = (x, z, dir, t, ang = 60) => { person({ who: 'guv', x, z, dir, t, y: 0.22, item: 'cop', ang, shake: 0.02 }); kova(x, z + 0.05, { rot: Math.sin(t * 14) * 0.03 }); };
  // Mekik koltuğu (chair.dm): öne bakarken koltuk arkada, emniyet kolu önde; pencereye dönükken koltuğun sırtı oturanın önünde
  const otur = (x, f, arka) => { const o = { s: 1.12, e: 0.14 }; vShadow(x, 13.25, 0.5); if (!arka) vBB('mkoltukS', x, 13.2, o); f(x, 13.24); vBB(arka ? 'mkoltukN' : 'mkoltukO', x, 13.3, o); };

  const SCENES = [
    // 1 — YATAKHANE: ilk halka
    { id: 'yatak', dur: 12.4, card: ['YATAKHANE · 08.26', 'MEKİK ÇAĞRILDI'], shots: [
      [0, 'yatak', [[0, 27.75, 0.18, 15.4, 2.6, 22, 0], [1.2, 27.8, 0.3, 15.3, 3.0, 22, 0], [3.2, 28.1, 0.74, 14.8, 5.8, 25, 0], [12.4, 28.0, 0.74, 14.8, 5.6, 25, 0]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.3, 0.32, 0.42]; sayac('yatak', lt, '08.26'); oda('duyY'); airlock('kapi', 28, 13, ss(0.9, 1.3, lt));
        const K = 5.6, m = glide(lt, [[1.2, 28.5, 12.5, 's'], [2.4, 28.5, 14.5, 's'], [5.0, 28.5, 14.5, 'w'], [K, 27.95, 15.3, 'w']]), d = lt - K;
        if (lt < K) kabuk(27.7, 15.5); else if (d < 1.5) { const k = d / 1.5; vBB('it_kabuk', 27.7 + Math.sin(k * 6.28) * 0.5, 15.5, { s: 0.62, y: -0.16 + Math.sin(k * 3.1416) * 1.25, rot: d * 14, e: 0.2 }); } else kabuk(27.7, 15.5);
        const kk = clamp(d / 1.1); if (lt > 1.2 && d < 1.5) { const kx = lt < K ? 29.35 : lerp(29.35, 28.6, kk), kz = lt < K ? Math.min(14.75, m.z + 0.25) : lerp(14.75, 11.8, kk * kk); kova(lt < K ? lerp(28.75, 29.35, ss(1.9, 2.5, lt)) : kx, kz, { rot: d > 0 ? Math.sin(d * 16) * 0.12 : 0 }); }
        if (lt > 1.1) { if (d < 0) person({ who: 'mely', x: m.x, z: m.z, dir: m.dir, t, item: 'paspas', ang: 6 }); else if (d > 0.6 && d < 3.4) yatan('mely_s0', 27.3, 14.85, -1); else if (d < 3.4) person({ who: 'mely', x: 28.0 - 0.7 * ss(0, 0.5, d), z: 15.3 - 0.45 * ss(0, 0.6, d), dir: 's', t, rot: 1.5 * ss(0, 0.3, d), y: Math.sin(clamp(d / 0.6) * 3.14) * 0.55 - 0.24 * ss(0.3, 0.6, d) }); else { const q = glide(lt, [[K + 3.4, 27.3, 15.0, 'n'], [K + 3.9, 28.5, 14.6, 'e'], [K + 4.7, 28.5, 12.3, 'n']]); if (lt < K + 4.8) person({ who: 'mely', x: q.x, z: q.z, dir: q.dir, t }); } }
        if (d > 0 && d < 1.2) vBB('it_paspas', 27.1, 15.2, { y: 0.3 + Math.sin(d * 2.6) * 0.6, rot: d * 9, s: 0.9 }); else if (d >= 1.2) vBB('it_paspas', 26.4, 15.4, { y: -0.2, s: 0.9, rot: 0.8 });
        tell('Kim attı bunu?', m.x, m.z, 2.5, 3.8, lt, C.mely); tell('Biri basıp düşecek.', m.x, m.z, 3.9, 5.4, lt, C.mely); tell('AAA!', 27.6, 15.3, K + 0.05, K + 1.2, lt, C.mely); tell('...KOVAM!', 27.4, 15.0, K + 2.4, K + 4.2, lt, C.mely, d < 3.4 ? 0.8 : 1.44); R.shake = hit(lt, K + 0.55, 4) * 0.06; R.punch = hit(lt, K, 5) * 0.08;
      } },

    // 2 — KORİDOR: kova, cop, otomat, tank
    { id: 'koridor', dur: 17.6, card: ['KORİDOR · 08.27', 'DOLU TANK'], shots: [
      [0, 'koridor', [[0, 74.2, 0.8, 93.7, 8.4, 28, 0], [2.4, 74.2, 0.82, 93.7, 8.0, 27, 0], [6.2, 73.2, 0.82, 93.7, 6.4, 26, 0]]],
      [6.2, 'koridor', [[0, 72.9, 0.76, 93.5, 5.2, 24, -2], [5.8, 72.9, 0.7, 93.6, 4.6, 24, 0]]],
      [12.0, 'koridor', [[0, 76.2, 1.4, 93.8, 9.2, 20, 0], [1.8, 77.8, 1.3, 93.8, 8.4, 20, 0], [5.6, 78.1, 0.9, 93.8, 5.2, 23, 0]]],
    ],
      draw(lt, t, R) {
        sayac('koridor', lt, '08.27'); const ZAP = 4.0, VUR = 6.2, DEV = 8.6, UC = 11.6, kizgin = lt > ZAP, ox = 74.6 + (kizgin ? Math.sin(t * 46) * 0.018 : 0);
        vShadow(74.6, 92.42, 0.5); vBB('otomat', ox, 92.36, { s: 1.06, e: kizgin ? 0.4 : 0.16, tint: kizgin ? [1.45, 0.6, 0.55] : undefined }); if (kizgin && lt < 12) vGlow(74.6, 0.8, 92.5, 0.9 + Math.sin(t * 14) * 0.08, [1, 0.2, 0.12], 0.34);
        const kx = lt < 2.6 ? 84 - (lt - 0.6) * 3.6 : 76.8 - (lt - 2.6) * 3.4;
        if (lt < 2.6) { person({ who: 'guv', x: 76.6, z: 93.9, dir: 'w', t, item: 'cop', ang: 60 }); if (lt > 0.6) kova(kx, 93.95, { rot: Math.sin(t * 16) * 0.06 }); } else if (kx > 64) kovada(kx, 94.15, 'w', t, 62);
        if (lt > ZAP - 0.4 && lt < ZAP + 0.5) { for (let i = 0; i < 3; i++) { const a = hash(Math.floor(t * 20), i); beam('px', clamp(kx - 0.4, 73.4, 75), 0.72, 93.6, 74.5, 0.6 + a * 0.6, 92.6, 0.02, { tint: [0.8, 0.9, 1.4] }); } burst(lt, ZAP, 74.5, 0.8, 92.7, 22, SPARK, { v: 3.4 }); }
        // şeker yağmuru
        for (let i = 0; i < 9; i++) { const u = lt - VUR + 0.35 - i * 0.24; if (u > 0 && u < 0.4) vBB('it_seker', lerp(74.3, 72.95, u / 0.4), lerp(92.6, 93.55, u / 0.4), { y: 0.42 + Math.sin(u / 0.4 * 3.14) * 0.22, s: 0.5, rot: u * 20, e: 0.35 }); else if (u >= 0.4 && u < 6) vBB('it_seker', 73.0 + (hash(i, 2) - 0.2) * 0.9, 93.9 + hash(i, 3) * 0.6, { y: -0.18 + Math.max(0, 0.6 - (u - 0.4) * 2.4), s: 0.5, rot: hash(i, 4) * 6 }); }
        const yat = ss(DEV, DEV + 0.35, lt), tx = 71.9;
        if (lt < UC) { const s = lt > DEV + 0.4 ? Math.sin(t * 60) * 0.02 : 0; vShadow(tx, 94.05, 0.34); vBB('it_tank', tx + s, 94.0, { s: 1.12, rot: -1.57 * yat, y: -0.14 * yat, e: 0.2 }); if (yat > 0.9) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1; vBB('fx_smoke' + i % 4, tx - 0.35 - u * 0.9, 94.05, { y: 0.16 + u * 0.14, s: 0.14 + u * 0.3, a: 0.6 * (1 - u), alpha: true }); } }
        else { const u = lt - UC, X = tx + u * 3.6 + u * u * 0.9, Y = 0.2 + Math.min(1.42, u * 1.9) + Math.sin(u * 5) * 0.07; if (X < 88) { vBB('it_tank', X, 93.95, { s: 1.3, rot: -1.57 + Math.sin(u * 9) * 0.12, y: Y, e: 0.25 }); for (let i = 1; i < 9; i++) vBB('fx_smoke' + i % 4, X - i * 0.34, 93.9, { y: Y + 0.12, s: 0.2 + i * 0.07, a: 0.6 * (1 - i / 9), alpha: true }); } }
        const iri = lt > VUR && lt < DEV; person({ who: 'delI', x: 72.75, z: 93.55, dir: lt < 1.6 ? 's' : lt < DEV + 0.2 ? 'e' : lt < UC + 0.2 ? 'w' : 'e', t, shake: iri ? 0.035 : 0 });
        if (lt > 11.4) { const j = glide(lt, [[11.4, 82.2, 94.0, 'w'], [13.6, 78.2, 94.0, 'w']]); cup({ who: 'joe', x: j.x, z: j.z, dir: lt > 13.8 && lt < 15.2 ? 'e' : 'w', shake: 0.01 }, 'kahve', t, sip(lt, [15.0])); tell('...Ö-özür dilerim.', j.x, j.z, 14.4, 16.6, lt, C.joe); }
        tell('Tank dolu. Sakın çarpma.', 72.75, 93.55, 0.5, 2.3, lt, C.del); tell('Kim çarpar?', 76.6, 93.9, 1.4, 2.7, lt, C.guv); tell('DURAMIYORUM!', kx, 94.15, 2.9, 5.2, lt, C.guv, 1.7);
        tell('YENİ HEDEF: MÜŞTERİ', 74.6, 92.4, 4.6, 6.6, lt, '#ff5a50', 1.42); tell('PARAM YOKTU Kİ!', 72.75, 93.55, 6.9, 8.6, lt, C.del); tell('...Vanası açık.', 72.75, 93.55, 9.4, 11.2, lt, C.del); R.shake = hit(lt, UC, 3) * 0.07; R.punch = hit(lt, 2.6, 6) * 0.06;
      } },

    // 3 — REVİR: derin nefes
    { id: 'revir', dur: 17.6, card: ['REVİR · 08.28', 'ŞİŞKİNLİK'], shots: [
      [0, 'revir', [[0, 54.4, 0.76, 109.8, 6.8, 27, -2], [6.0, 54.6, 0.8, 109.9, 5.8, 25, 0]]],
      [6.2, 'revir', [[0, 54.9, 0.86, 109.8, 6.4, 25, 0], [3.4, 54.9, 0.92, 109.8, 6.8, 25, 0]]],
      [9.8, 'revir', [[0, 54.4, 0.76, 110.1, 7.8, 28, 0], [2.8, 54.4, 0.76, 110.0, 7.0, 27, 0], [7.8, 54.9, 0.66, 110.1, 4.8, 25, 0]]],
    ],
      draw(lt, t, R) {
        sayac('revir', lt, '08.28'); const G = 6.6, P = 9.8, pat = lt > P; hud('SIRA  84', '#ff5a50');
        for (const x of [51.5, 52.6]) esya('sandalye', x, 109.85, 1);
        const cx = lt < P ? 53.35 : 53.35 + (lt - P) * 3.6, cz = lt < P ? 110.55 : 110.55 + (lt - P) * 0.9; if (cx < 62) { esya('ofis', cx, cz, 1); person({ who: pat ? 'capB' : 'caprisun', x: cx, z: cz + 0.04, dir: pat ? ['s', 'e', 'n', 'w'][Math.floor((lt - P) * 7) % 4] : 'e', t, e: 0.34, noShadow: true }); }
        const buyu = ss(G + 0.2, P - 0.1, lt), s = 1.25 + buyu * 1.25; if (!pat) { amip(lt > G + 0.6 ? 'amipK' : 'amip', 56.15, 109.75, t, s, 0); if (lt > G) vBB('it_tank', 56.15 + Math.sin(t * 30) * 0.03, 109.85, { y: 0.3 + buyu * 0.6, s: 0.9, rot: -1.57 + (lt - G) * 1.5, a: 0.55, alpha: true }); }
        if (lt > G - 0.75 && lt < G) { const k = (lt - G + 0.75) / 0.75; vBB('it_tank', lerp(60.5, 56.3, k), 110.3, { y: lerp(1.3, 0.55, k), s: 1.3, rot: 1.57, e: 0.25 }); for (let i = 1; i < 6; i++) vBB('fx_smoke' + i % 4, lerp(60.5, 56.3, k) + i * 0.32, 110.25, { y: lerp(1.3, 0.55, k) + 0.1, s: 0.24 + i * 0.06, a: 0.6 * (1 - i / 6), alpha: true }); }
        burst(lt, P, 56.1, 1.0, 109.9, 120, YESIL, { v: 7, up: 4.2, size: 0.95, life: 1.5 }); R.flash = hit(lt, P, 5) * 0.4; R.shake = hit(lt, P, 2.4) * 0.12 + buyu * (pat ? 0 : 0.02); R.punch = hit(lt, P, 4) * 0.1;
        if (pat) for (let i = 0; i < 9; i++) amip('amip', 53.0 + hash(i, 1) * 5.4, 109.3 + hash(i, 2) * 1.9 + (Math.abs(53 + hash(i, 1) * 5.4 - 54.9) < 0.7 ? 1.1 : 0), t, 0.16 + hash(i, 3) * 0.12, i);
        person({ who: pat ? 'mahB' : 'mahsul', x: 54.75, z: 110.35, dir: lt < 3.4 || lt > 4.8 && lt < P + 2.8 ? 'e' : lt < 4.8 ? 'w' : 's', t, item: 'olcer', ang: 0, lift: 0.06, shake: pat && lt < P + 0.6 ? 0.05 : 0 });
        if (pat) { amip('amip', 55.75, 110.65, t, 0.34 * ss(P + 3.2, P + 3.8, lt), 2); if (lt > P + 3.6) vBB('it_fis', 55.97, 110.72, { s: 0.3, y: 0.12, e: 0.4 }); }
        tell('Sizi taburcu edemem.', 54.75, 110.35, 0.4, 2.1, lt, C.mah, 1.36); tell('BLUP.', 56.15, 109.75, 2.2, 3.3, lt, C.amip); tell('Sıram geldi mi?', cx, cz, 3.4, 4.7, lt, C.cap); tell('Gelmedi.', 54.75, 110.35, 4.8, 6.0, lt, C.mah, 1.36);
        tell('...BLU?', 56.15, 109.75, G + 0.2, G + 1.4, lt, C.amip, 1.7); tell('Derin nefes alın.', 54.75, 110.35, G + 1.3, G + 2.9, lt, C.mah, 1.36); tell('SIRAM GELDİ!', Math.min(cx, 56.6), cz, P + 0.2, P + 1.7, lt, C.cap); tell('...Taburcu.', 54.75, 110.35, P + 2.6, P + 4.2, lt, C.mah, 1.36); tell('blup.', 55.75, 110.65, P + 4.6, P + 6.2, lt, C.amip, 0.55);
      } },

    // 4 — KÖPRÜ: mekiği kim çağırdı
    { id: 'kopru', dur: 28.4, card: ['KÖPRÜ · 08.30', 'KIRMIZI DÜĞME'], radio: [[13.8, 17.0, 'HOPARLÖR', 'Acil durum mekiği çağrıldı. Varış: 10 dakika.', '#ffb23a']], shots: [
      [0, 'kopru', [[0, 80.4, 0.8, 71.8, 7.8, 28, -2], [3.0, 80.9, 0.82, 71.9, 6.8, 27, 0]]],
      [3.6, 'kopru', [[0, 82.0, 0.62, 71.9, 4.2, 26, 0], [1.6, 81.8, 0.58, 71.8, 3.4, 26, 0], [4.4, 81.9, 0.72, 71.9, 4.9, 26, 0]]],
      [8.0, 'kopru', [[0, 81.6, 0.84, 71.9, 5.8, 26, 0], [5.2, 82.1, 0.76, 71.8, 4.2, 25, 0]]],
      [13.1, 'kopru', [[0, 81.85, 0.5, 71.6, 2.3, 26, 0], [3.2, 81.95, 0.6, 71.7, 3.2, 26, 0]]],
      [16.6, 'kopru', [[0, 81.6, 0.84, 71.9, 5.6, 26, 0], [4.6, 81.0, 0.84, 71.9, 6.6, 27, 0]]],
      [21.4, 'kopru', [[0, 79.9, 0.9, 72.0, 4.8, 24, 0], [7.0, 79.2, 0.88, 72.0, 5.8, 25, 0]]],
    ],
      draw(lt, t, R) {
        sayac('kopru', lt, '08.30'); const BAS = 13.4, AL = 17.2, kz = 72.5; esya(`ai${Math.floor(t * 5) % 5}`, 77.4, 71.4, 1.15, { e: 0.5, y: 0.1 }); vGlow(77.4, 0.7, 71.5, 0.9, [0.4, 0.85, 1], 0.24);
        if (lt > BAS) R.red = 0.2 * Math.max(0, Math.sin(t * 5)); const bas = lt > BAS && lt < AL;
        masada('it_eldiven', 81.29, 71.46, 0.5, { e: 0.4 }); yuz('px', 81.51, 81.95, 0.5, 0.545, 71.8, { tint: [0.1, 0.1, 0.13] }); vFlat('dugme', 81.51, 71.48, 81.95, 71.8, 0.545, { e: bas ? 0.9 : 0.35 }); vGlow(81.73, 0.56, 71.7, bas ? 0.5 : 0.28, [1, 0.15, 0.1], bas ? 0.55 : 0.22);
        if (bas) { masada('it_kahve', 81.73, 71.68, 0.5, { h: 0.045, e: 0.3 }); M.steam(81.73, 0.8, 71.7, t, 0.8); }
        const c = glide(lt, [[1.4, 86.8, 73.6, 'w'], [3.6, 82.62, 72.35, 'w'], [8.0, 82.62, 72.35, 'w'], [9.8, 85.9, 73.4, 'e'], [11.2, 88.6, 73.6, 'e']]); if (lt > 1.4 && lt < 11.2) { esya('ofis', c.x, c.z, 1); person({ who: 'capB', x: c.x, z: c.z + 0.04, dir: lt < 3.4 ? ['w', 's', 'e', 'n'][Math.floor(lt * 7) % 4] : c.dir, t, e: 0.34, noShadow: true }); }
        const j = glide(lt, [[9.0, 87.4, 73.6, 'w'], [11.4, 82.55, 72.2, 'w'], [18.0, 82.55, 72.2, 'w'], [20.8, 87.6, 73.6, 'e']]), el = lt > BAS - 0.5 && lt < BAS + 0.3 || lt > AL - 0.3 && lt < AL + 0.1; if (lt > 9 && lt < 20.9) { if (bas || lt > AL && lt < AL) person({ who: 'joe', x: j.x, z: j.z, dir: lt > BAS + 1 && lt < AL - 0.4 ? 's' : 'w', t, shake: 0.016 }); else cup({ who: 'joe', x: j.x - (el ? 0.12 : 0), z: j.z, dir: j.dir, shake: 0.012 }, 'kahve', t, 0); }
        const bak = lt < 3.4 ? 0 : lt < 8.6 ? 1 : lt < 18.4 ? 2 : 3; person({ who: 'kpt', x: 79.45, z: kz, dir: bak === 1 || bak === 3 ? 'e' : bak === 2 ? 'w' : lt > 1.6 ? 'e' : 's', t, shake: bak === 3 ? 0.02 : 0 }); person({ who: 'hop', x: 80.55, z: kz + 0.05, dir: bak === 1 ? 'e' : bak === 2 ? 'w' : lt > 20.6 ? 'w' : lt > 1.8 ? 'w' : 's', t, ph: 2 });
        tell('Bugün bana hiçbir şey çarpmadı.', 79.45, kz, 0.15, 2.05, lt, C.kpt); tell('Daha erken.', 80.55, kz, 2.1, 3.4, lt, C.hop); tell('...Frenledim.', c.x, c.z, 4.4, 5.9, lt, C.cap); tell('Oh be.', 80.55, kz, 6.4, 7.8, lt, C.hop);
        tell('Düğmeye kimse basmadı.', 79.45, kz, 8.8, 10.7, lt, C.kpt); tell('E-elim yandı.', j.x, j.z, 11.5, 13.0, lt, C.joe); tell('...', j.x, j.z, 15.4, 16.6, lt, C.joe); tell('B-ben başka yerde içeyim.', j.x, j.z, 17.4, 19.4, lt, C.joe);
        tell('MEKİĞİ KİM ÇAĞIRDI?!', 79.45, kz, 21.5, 23.5, lt, C.kpt); tell('Ben değil!', 80.55, kz, 23.7, 25.1, lt, C.hop); tell('Ben de değil.', 77.9, 71.4, 25.3, 26.7, lt, C.ai); if (lt > 26.8) tell('...', 79.45, kz, 26.9, 28.2, lt, C.kpt); R.punch = hit(lt, BAS, 4) * 0.08 + hit(lt, 3.6, 5) * 0.05;
      } },

    // 5 — LİMAN: son çağrı
    { id: 'liman', dur: 23.0, card: ['KALKIŞ LİMANI · 08.40', 'SON ÇAĞRI'], radio: [[6.8, 9.4, 'HOPARLÖR', 'Mekik kalkıyor. Son çağrı. Gelen gelsin.', '#ffb23a']], shots: [
      [0, 'liman', [[0, 73.4, 0.76, 143.4, 9.0, 27, -3], [3.6, 73.0, 0.8, 143.6, 7.0, 25, 0], [6.8, 74.2, 0.84, 143.8, 6.0, 24, 0]]],
      [6.8, 'liman', [[0, 73.6, 0.76, 143.6, 8.6, 27, 0], [5.8, 73.3, 0.8, 143.6, 7.8, 26, 0]]],
      [12.6, 'yatak', [[0, 27.0, 0.98, 14.6, 4.6, 22, 0], [3.8, 27.0, 1.02, 14.5, 3.4, 21, 0]]],
      [16.4, 'liman', [[0, 73.0, 0.9, 143.4, 8.4, 25, 0], [6.6, 73.0, 1.1, 143.0, 9.4, 22, 0]]],
    ],
      draw(lt, t, R) {
        sayac('liman', lt, lt < 12.6 ? '08.40' : '08.41'); const B = 16.4;
        if (lt >= 12.6 && lt < B) { R.amb = [0.22, 0.23, 0.32]; R.tint = [0.72, 0.78, 1]; oda('duyK'); kabuk(27.7, 15.5); airlock('kapi', 28, 13, 0); const el = uz(lt, 15.4, 0.8); person({ who: 'cemE', x: 26.6 + el * 0.18, z: 14.75, dir: lt < 13.2 ? 's' : 'e', t, ph: 1, y: el * 0.06 }); tell('Eldiven tamam.', 26.6, 14.75, 13.2, 15.0, lt, C.cem); if (lt > 16.15) { vGlow(YDUY, 1.1, 14.12, 1.4, [1, 0.9, 0.6], 0.9); R.flash = ss(16.15, 16.4, lt); } return; }
        const kos = 9.0, k = (lt - kos) * 3.5, SON = B;                       // kuyruk: hepsi aynı anda koşar
        if (lt < SON) {
          const Q = [['novaI', 73.7], ['delI', 74.8], ['tar1', 75.9], ['tar2', 77.0], ['mahB', 78.1], ['capB', 79.2], ['mely', 80.3]]; Q.forEach(([who, x], i) => { const X = lt < kos + i * 0.07 ? x : x - (lt - kos - i * 0.07) * 3.9; if (X > 65) person({ who, x: X, z: 144.0 + (i % 3) * 0.32 * ss(kos, kos + 0.5, lt), dir: who === 'novaI' && lt < 5.2 ? 'e' : 'w', t, ph: i, e: who === 'capB' ? 0.34 : undefined }); });
          const x0 = 72.2, kx = lt < 9.6 ? x0 : x0 + 0.0, don = lt > 9.6 && lt < 11.6; person({ who: 'kar', x: kx, z: 143.4, dir: don ? ['e', 's', 'w', 'n'][Math.floor(lt * 8) % 4] : lt < 9.6 ? 'e' : 's', t, item: don ? null : 'defter', ang: 4 }); if (lt > 9.6) for (let i = 0; i < 14; i++) { const u = lt - 9.6 - hash(i, 1) * 0.5; if (u > 0) vBB('it_kagit', 72.2 + (hash(i, 2) - 0.5) * 3, 143.5 + hash(i, 3) * 1.0, { y: Math.max(-0.16, 0.9 + hash(i, 4) * 0.5 - u * 0.7), s: 0.5, rot: u * 2 * (0.5 - hash(i, 5)) + i }); }
          const gx = 83.5 - (lt - 9.6) * 3.8; if (lt > 9.6 && gx > 65) kovada(gx, 144.9, 'w', t, 60); tell('HÂLÂ DURAMIYORUM!', gx, 144.9, 10.0, 12.4, lt, C.guv, 1.7);
          const p = glide(lt, [[10.4, 81.0, 144.3, 'w'], [12.4, 74.4, 144.3, 'w']]); if (lt > 10.4) { person({ who: 'palK', x: p.x, z: p.z, dir: 'w', t, item: 'pasta', ang: 0, lift: 0.1 }); }
          tell('Formu olmayan binemez.', kx, 143.4, 0.4, 2.2, lt, C.kar); tell('Şebeke sınırda. Bir ampul daha kaldırmaz.', 73.9, 144.0, 2.4, 4.8, lt, C.nova); tell('Bu saatte kim ampul takar?', 74.8, 144.0, 5.0, 6.8, lt, C.del); tell('SIRA BOZULDU!', kx, 143.4, 9.7, 11.4, lt, C.kar); return;
        }
        const u = lt - B; R.flash = hit(lt, B, 3) * 0.9; R.shake = 0.03 + hit(lt, B, 1.2) * 0.14; R.amb = [0.42, 0.3, 0.28]; R.red = 0.25 + 0.2 * Math.max(0, Math.sin(t * 6));
        for (const [i, x, z] of [[0, 69.6, 141], [1, 78.8, 140.4], [2, 74, 138.6], [3, 81, 142.6]]) { vGlow(x, 0.7, z, 1.2 + Math.sin(t * 9 + i) * 0.15, [1, 0.5, 0.18], 0.45); duman(lt, B + i * 0.2, x, 0.5, z, 6, 1.0, 5, i); burst(lt, B + i * 0.12, x, 0.8, z, 40, SPARK, { v: 7, up: 3.6, life: 1.3, seed: i }); }
        // patlamayla boşluğa: döne döne yükselirler
        const uc = (who, x, z, vx, vy, r, d) => { const q = Math.max(0, u - d); person({ who, x: x + vx * q, z: who === 'palK' ? z : z - q * 0.5, dir: 's', t, y: q * vy, rot: q > 0 ? r * q : 0, noShadow: q > 0.2, hat: q > 0 ? null : 0 }); };
        uc('kar', 72.2, 143.4, -0.25, 0.42, 1.3, 0.5); uc('palK', 74.6, 144.0, 0.3, 0.36, -1.5, 0.8); uc('guv', 70.4, 144.2, 0.05, 0.4, 1.8, 0.3); { const q = Math.max(0, u - 0.8); vBB('it_pasta', 75.4 + q * 0.42, 144.0, { y: 0.4 + q * 0.4, s: 0.8, rot: q * 1.2, e: 0.2 }); }
        for (let i = 0; i < 18; i++) vBB('it_kagit', 72 + (hash(i, 2) - 0.5) * 6 + Math.sin(u + i) * 0.2, 143 + hash(i, 3), { y: 0.1 + u * (0.25 + hash(i, 4) * 0.4), s: 0.5, rot: u * 3 * (0.5 - hash(i, 5)) + i, e: 0.3 });
        tell('FORMLAR!', 72.2 - u * 0.25, 142.6, B + 1.4, B + 3.4, lt, C.kar, 1.5 + Math.max(0, u - 0.5) * 0.42); tell('Pasta isteyen?', 74.6 + u * 0.3, 142.6, B + 3.6, B + 5.6, lt, C.pal, 1.5 + Math.max(0, u - 0.8) * 0.36);
      } },

    // 6 — MEKİK: hain aramızda
    { id: 'mekik', dur: 51.0, card: ['ACİL DURUM MEKİĞİ · 08.44', 'HAİN ARAMIZDA'], shots: [
      [0, 'mekik', [[0, 26.2, 0.8, 13.9, 11.4, 14, -3], [3.6, 26.2, 0.86, 14.0, 9.0, 13, 0]]],
      [4.6, 'mekik', [[0, 25.6, 0.9, 13.8, 5.2, 13, 0], [2.6, 25.6, 0.9, 13.8, 5.0, 13, 0]]],
      [7.4, 'mekik', [[0, 28.2, 0.9, 13.8, 5.2, 13, 0], [4.0, 28.2, 0.9, 13.8, 4.8, 13, 0]]],
      [11.4, 'mekik', [[0, 22.8, 0.9, 13.8, 5.6, 13, 0], [8.6, 22.5, 0.92, 13.7, 4.8, 12, 0]]],
      [20.2, 'mekik', [[0, 28.8, 0.88, 13.9, 6.4, 13, 0], [4.4, 29.2, 0.9, 13.8, 5.2, 13, 0]]],
      [24.8, 'mekik', [[0, 26.2, 0.84, 14.0, 8.2, 14, 0], [2.8, 26.2, 0.84, 14.0, 9.4, 14, 0]]],
      [27.6, 'mekik', [[0, 27.2, 0.88, 13.8, 7.0, 13, 0], [5.6, 27.2, 0.88, 13.8, 6.4, 13, 0]]],
      [33.4, 'mekik', [[0, 26.8, 1.35, 13.6, 8.0, 9, 0], [8.6, 26.8, 1.35, 13.4, 7.8, 9, 0]]],
      [42.2, 'mekik', [[0, 27.2, 1.4, 13.4, 7.8, 9, 0], [8.6, 27.2, 1.45, 13.2, 7.0, 9, 0]]],
      [45.7, 'mekik', [[0, 26.9, 1.02, 2.0, 13.4, 8, -5], [2.3, 26.8, 1.05, 2.0, 11.0, 9, 2]]],
      [48.0, 'mekik', [[0, 27.2, 1.44, 13.3, 7.3, 9, 0], [3.0, 27.2, 1.45, 13.2, 7.0, 9, 0]]],
    ],
      draw(lt, t, R) {
        if (lt < 33.4) { hud('SAAT  08.44', '#ffd86b'); hud('İSTASYON  %3', '#ff5a50'); } const KAV = 24.8, SUS = 27.6, UCU = 33.4, ODA = 41.6, POP = 47.2, YAK = 45.7, DON = 48.0, kavga = lt > KAV && lt < SUS, cam = lt > UCU; R.shake = kavga ? 0.03 : 0.005;
        const X = (i) => 21.4 + i * 1.05, KIM = ['tar1', 'tar2', null, 'novaI', 'delI', 'capB', 'mely', 'mahB', 'hop', 'carp'];
        KIM.forEach((who, i) => otur(X(i), (x, z) => { const y = kavga ? Math.abs(Math.sin(t * 11 + i)) * 0.05 : 0; if (who === null) { vBB('amip' + Math.floor(t * 7 + 2) % 6, x, z, { y: 0.34, s: 0.55, e: 0.3 }); vBB('it_fis', x + 0.24, z + 0.03, { s: 0.34, y: 0.6, e: 0.4 }); } else if (who === 'carp') balik(x, z, lt > 20 && lt < SUS ? 'w' : 's', t, { y: 0.36, s: 0.95 }); else person({ who, x, z, y, dir: cam && i !== 8 ? 'n' : kavga ? (i % 2 ? 'w' : 'e') : lt > 12 && lt < 20.2 && i < 2 ? 'e' : 's', t, ph: i, noShadow: true, e: who === 'capB' ? 0.34 : undefined, hat: cam ? 0 : 0 }); }, cam && who && who !== 'hop' && who !== 'carp'));
        const k = glide(lt, [[0, 25.6, 15.0, 's'], [4.4, 25.6, 15.0, 's'], [5.0, 23.5, 15.0, 'e'], [7.39, 23.5, 15.0, 'e'], [7.4, 30.1, 15.0, 'w'], [11.39, 30.1, 15.0, 'w'], [11.4, 26.0, 14.8, 'w'], [12.4, 24.2, 14.8, 'w'], [20.19, 24.2, 14.8, 'w'], [20.2, 26.9, 14.9, 'e'], [KAV, 26.9, 14.9, 'e'], [SUS, 25.1, 15.0, 's'], [UCU, 25.1, 15.0, 's'], [UCU + 0.8, 28.75, 14.7, 'n']]);
        person({ who: 'kpt', x: k.x, z: k.z, dir: lt < 4.4 || lt > KAV && lt < UCU ? 's' : cam ? (lt > 38.6 && lt < 41 ? 'e' : 'n') : k.dir, t, shake: kavga || lt < 3 ? 0.02 : 0 });
        // pencerenin dışı: ilk filmin sonu, öbür taraftan
        const dis = (who, a, x0, v, y, r) => { const u = lt - a, x = x0 + u * v; if (u > 0 && x < 35 && x > 17) person({ who, x, z: 10.2, dir: 's', t, y: y + Math.sin(t * 0.8 + a) * 0.1, rot: 0.3 + u * r, noShadow: true }); };
        dis('palK', UCU + 0.5, 21.0, 1.4, 0.95, -0.7); dis('guv', UCU + 1.5, 21.0, 1.4, 1.15, 0.6); dis('kar', UCU + 2.6, 21.0, 1.45, 0.95, 0.5); if (lt > UCU + 0.2) vBB('it_pasta', 21.9 + (lt - UCU) * 1.5, 10.3, { y: 1.3 + Math.sin(t) * 0.1, s: 0.8, rot: (lt - UCU) * 0.5, e: 0.25 });
        if (lt > 24) for (let i = 0; i < 3; i++) balik(33 - (lt - 24) * 0.6 + i * 1.6, 9.6, 'w', t, { y: 0.9 + i * 0.25, ph: i, uzay: 1, s: 0.8 });
        // Kopan oda: önce pencereden, lamba patlarken yakından
        if (lt > ODA) { const u = lt - ODA, yakin = lt > YAK && lt < DON, tt = lt > POP - 1.2 && lt < POP && Math.sin(lt * 47) + Math.sin(lt * 31) > 0.7, yan = lt > POP || tt ? 0 : 1, d = lt - POP;
          parca(...(yakin ? [26.6, 0.75, 2.0] : [30.0 - u * 0.42, 1.5 + Math.sin(u * 0.5) * 0.08, 6.4]), t, ({ koy, yer, kisi }) => {
            koy('bed', 0.75, 0.55, { s: 1.05 }); kisi('cemE', 2.0, 1.25, d > 0.5 ? 'e' : 's'); kisi('joe', 2.95, 1.35, d > 0.9 ? 'w' : 's'); koy('it_kabuk', 3.45, 2.0, { s: 0.55, y: -0.14 });
            if (d > 0 && d < 0.6) { const q = yer([2.15, 1.15, 0.3]); vGlow(q[0], q[1], q[2], 1.1, [1, 0.9, 0.7], 0.8 * (1 - d / 0.25 > 0 ? 1 - d / 0.25 : 0)); burst(lt, POP, q[0], q[1], q[2], 16, SPARK, { v: 1.6, life: 0.6, up: 0.6, g: 0.6, size: 0.5 }); }
          }, { s: yakin ? 0.92 : 0.6, yaw: -0.34 + u * 0.035, pitch: 0.2 + Math.sin(u * 0.4) * 0.05, roll: -0.09 + Math.sin(u * 0.33) * 0.05, yan }); }
        tell('HİÇ KİMSE KIPIRDAMASIN!', 25.6, 15.0, 0.6, 2.6, lt, C.kpt); tell('HAİN ARAMIZDA!', 25.6, 15.0, 2.8, 4.5, lt, C.kpt);
        tell('Soğutma kendi kendine durdu!', X(3), 13.3, 4.65, 6.35, lt, C.nova, 1.55); tell('BEN DURDURMADIM!', X(4), 13.3, 6.4, 7.6, lt, C.del, 1.62); tell('KOVAMI KİM ÇALDI?!', X(6), 13.3, 7.6, 8.9, lt, C.mely, 1.6); tell('Hastam patladı!', X(7), 13.3, 9.0, 10.3, lt, C.mah, 1.5); tell('Blup.', X(2), 13.3, 10.3, 11.4, lt, C.amip, 0.9); tell('Dün geldim ben.', X(5), 13.3, 10.0, 11.4, lt, C.cap, 1.6);
        tell('Siz kimsiniz?', k.x, k.z, 12.5, 13.8, lt, C.kpt); tell('Kitap kulübü.', X(0), 13.3, 14.0, 15.2, lt, C.tar, 1.6); tell('Ne okuyorsunuz?', k.x, k.z, 15.4, 16.7, lt, C.kpt); tell('Kıyamet.', X(0), 13.3, 16.9, 18.0, lt, C.tar, 1.6); tell('Dört dakikamız kalmıştı.', X(1), 13.3, 18.2, 20.0, lt, C.tar, 1.6);
        tell('Bence asıl balık şüpheli.', X(8), 13.3, 21.0, 22.8, lt, C.hop, 1.6); tell('Glub.', X(9), 13.3, 23.1, 24.5, lt, '#b48cff', 1.3);
        if (kavga) { tell('SEN YAPTIN!', X(3), 13.3, KAV, SUS, lt, C.nova, 1.8); tell('BALIK!', X(8), 13.3, KAV + 0.3, SUS, lt, C.hop, 1.75); tell('KOVAM!', X(6), 13.3, KAV + 0.6, SUS, lt, C.mely, 1.55); tell('KIYAMET!', X(1), 13.3, KAV + 0.4, SUS, lt, C.tar, 1.6); tell('SUSUN!', k.x, 15, KAV + 0.8, SUS, lt, C.kpt, 1.3); }
        tell('Ya hain hiç yoksa?', X(5), 13.3, 28.6, 30.2, lt, C.cap, 1.6); tell('O zaman bunların hepsini kim yaptı?', X(8), 13.3, 30.5, 32.8, lt, C.hop, 1.6);
        tell('Şunları alalım mı?', k.x, k.z, 37.0, 38.6, lt, C.kpt); tell('Yer yok.', X(8), 13.3, 38.8, 40.2, lt, C.hop, 1.6); tell('Glub.', X(9), 13.3, 40.3, 41.5, lt, '#b48cff', 1.3);
        tell('Biri ışığı açık unutmuş.', X(6), 13.3, 43.6, 45.6, lt, C.mely, 1.6); tell('Hah. Söndürdü.', k.x, k.z, 48.0, 50.0, lt, C.kpt);
      } },

    // 7 — KARANLIK: kabuk hâlâ yerinde
    { id: 'kabuk', dur: 7.0, card: ['YATAKHANE · 08.45', 'YERDEKİ ŞEY'], shots: [[0, 'yatakAcik', [[0, 27.6, 0.7, 14.9, 5.6, 25, 0], [4.0, 27.8, 0.6, 15.0, 5.0, 25, 0]]]],
      draw(lt, t, R) {
        R.amb = [0.24, 0.25, 0.34]; R.tint = [0.72, 0.78, 1]; hud('SAAT  08.45', '#ffd86b'); const K = 3.6, d = lt - K; oda('duyY'); airlock('kapi', 28, 13, 1);
        if (d < 0) kabuk(27.7, 15.5); else if (d < 1.2) vBB('it_kabuk', 27.7 + Math.sin(d / 1.2 * 6.28) * 0.4, 15.5, { s: 0.62, y: -0.16 + Math.sin(d / 1.2 * 3.1416) * 1.1, rot: d * 14, e: 0.3 }); else kabuk(27.7, 15.5);
        person({ who: 'cemK', x: 26.3, z: 14.75, dir: lt > 1 ? 'e' : 's', t, ph: 1 }); const j = glide(lt, [[0, 28.6, 14.9, 'w'], [2.6, 28.6, 14.9, 'w'], [K, 27.95, 15.3, 'w']]); if (d < 0) person({ who: 'joe', x: j.x, z: j.z, dir: 'w', t, shake: 0.01 }); else if (d > 0.6) yatan('joe_s0', 28.5, 15.3, 1); else person({ who: 'joe', x: 28.0 + 0.5 * ss(0, 0.5, d), z: 15.3, dir: 's', t, rot: -1.5 * ss(0, 0.3, d), y: Math.sin(clamp(d / 0.6) * 3.14) * 0.5 - 0.24 * ss(0.3, 0.6, d) });
        tell('B-ben bunu çöpe atayım.', j.x, j.z, 0.8, 2.9, lt, C.joe); tell('Kalsın. Yerini buldu.', 26.3, 14.75, 4.9, 6.6, lt, C.cem); R.shake = hit(lt, K + 0.55, 4) * 0.06;
      } },
    { id: 'son', dur: 0, card: ['', ''], shots: [[0, 'yatak', [[0, 28, 0.8, 14.8, 5, 25, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  const film = M.bitir(SCENES, { kapak: 0, nota: MEKIK_SES, kart: ({ t, g, W, H, txt }) => {
    const s = SCENES.at(-1), d = t - s.t0; if (d < 0) return; const e = 1 - ss(s.dur - 1.0, s.dur - 0.2, d); g.fillStyle = '#07070d'; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
    txt('MEKİK ÇAĞRILDI', 0.5, 0.22, 52, '#ffffff', 900, 'center', ss(0.3, 0.9, d) * e); txt('TUR RAPORU', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(1.2, 1.6, d) * e);
    [['Hain', 'Yoktu'], ['Mekiği çağıran', 'Bir fincan kahve'], ['İstasyonu patlatan', 'Bir ampul'], ['Kaçan balık', '1, cam kenarı'], ['Muz kabuğu', 'Yerinde']].forEach(([a, b], i) => { const k = ss(1.9 + i * 0.8, 2.2 + i * 0.8, d) * e, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#ffd86b' : '#ffffff', 700, 'left', k); });
  } });
  // Kurgu: tutulan aralıklar (sahne saati)
  return KURGU({ ...film, kapak: SCENES[3].t0 + 16.2, SCENES }, SCENES, {
    kopru: [[0, 8.0], [8.6, 20.0], [21.4, 28.3]],
    mekik: [[0, 4.6], [4.6, 8.95, 1], [12.4, 18.05], [20.9, 22.9], [24.8, 27.6], [28.4, 32.9], [33.4, 35.6, 1.4], [36.4, 41.6], [42.9, 50.4]],
    son: [[0, 10, 1]],
  }, 1.1);
};
