'use strict';
/* Greenshift: tehdidi olmayan bir vardiya. Güvenlik her şeyi yasaklar, mürettebat barda bardağına bakar; sıkıntıdan ölen bile aynı vardiyaya uyandırılır.
   Bardaki silah sesleri kadrajın dışından gelir, kimse kımıldamaz; revirde kargocu silahı çantasından çıkarır, patlama anında kamera paramediğe geçer (yara gösterilmez; kan oyunun yer lekeleri ve sıçrayan damlalardır). Son patlama şampanyadır.
   Motor: src/film25/motor.js, koridor/revir/köprü: src/film25/ucleme.js, bar bu filmin setidir, ses: src/greenshift/sound.js */
const FILM = async () => {
  const DUR = 193.1, TZ = 14, OZ = 13.78;                       // tezgâhın karesi ve oturanların hizası
  const bar = { rgn: [15, 43, 6, 24], cut: 17, saydam: 0.35, empty: true, build: { x: 19, z: 11, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [],
    rows: ['###########PPPP#####', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '####################'] },
    table: [22, 23, 24, 25, 26, 27, 28, 29].map((x) => [x, TZ, `tb_reinf_${x === 22 ? 4 : x === 29 ? 8 : 12}`]), boost: [[23.6, 13.4, 5.5, '#ffc48c', 0.75], [28.2, 13.4, 5.5, '#ffc48c', 0.75], [34.2, 14, 5.5, '#ffd9b0', 0.7], [26, 16, 5, '#cfe0ff', 0.3]] };
  const SETS = { ...UC_SEC('koridor', 'revir', 'kopru'), bar };
  for (const [k, kis, hale] of [['koridor', 0.78, 0.45], ['revir', 0.66, 0.4], ['kopru', 0.8, 0.5], ['bar', 0.93, 0.45]]) SETS[k] = { ...SETS[k], kis, hale };   // beyazlamasın
  const ITEMS = { ...UC_ITEMS, korna: { n: 'it_korna', g: [25, 25], ax: -45, s: 0.8 }, kutu: { n: 'it_kutu', g: [15.5, 12], ax: 0, s: 0.62 }, sam: { n: 'it_sam', g: [16.5, 14], ax: 0, s: 0.72 }, tab: { n: 'it_tab', g: [9.5, 20], ax: 90, fl: 1, s: 0.62 }, samA: { n: 'it_samA', g: [16.5, 14], ax: 0, s: 0.72 }, kalkan: { n: 'it_kalkan', g: [16, 16], ax: 0, s: 1.15 } };
  for (const k of ['vek', 'galen', 'pal', 'c7', 'c4', 'kar', 'sam', 'kpt']) ITEMS['b_' + k] = { n: 'ic_' + k, g: [5, 9], ax: 0, s: 0.62 };
  const M = await MOTOR25({ assets: GS_ASSETS, SETS, ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, vBB, vShadow, tell, glide, burst, SPARK, person, yuz, esya, hud } = M;
  const { C: C0 } = UCLEME(M), C = { ...C0, vek: '#c890ff', gal: '#e8e4d8', bart: '#c8a8ff', c7: '#7fd0a0', riot: '#ff9a7a' };
  const pano = (saat, ceza, kod = 1) => { if (saat) hud('SAAT  ' + saat, '#ffd86b'); hud(kod ? 'KOD  YEŞİL' : 'KOD  ...YEŞİL', '#7fe07f'); if (ceza != null) hud('KESİLEN CEZA  ' + ceza, '#ff8a7a'); };
  const N = [23.2, 24.28, 25.36, 26.44, 27.52, 28.6];              // altı tabure
  const PATLAMA = (lt, a, R, g = 1) => { R.flash = Math.max(R.flash, hit(lt, a, 9) * 0.5 * g); R.shake = Math.max(R.shake, hit(lt, a, 8) * 0.03 * g); };

  // Kan: oyunun yer lekesi başın altında yayılır (k: 0..1), çevresinde küçük sıçramalar. x, z: başın yeri
  const KAN = [[0.42, 0.01, 0.02], [0.3, 0.01, 0.02], [0.52, 0.02, 0.04]];
  const kan = (x, z, k) => { if (k <= 0) return; [['kan2', 0.42, 0.1, 0.3, 1], ['kan1', -0.5, -0.22, 0.34, 1], ['kan3', -0.15, 0.42, 0.34, 1], ['kan0', 0, 0, 0.62, 0]].forEach(([n, dx, dz, r, sabit], i) => { const q = r * (sabit ? 1 : 0.45 + 0.55 * k); M.vFlat(n, x + dx - q, z + dz - q * 0.8, x + dx + q, z + dz + q * 0.8, 0.034 + i * 0.002, { alpha: true, a: 0.92, e: 0.05 }); }); };
  // --- BAR: oturanlar hep aynı yüze sahiptir; ofset oyundaki bar taburesinindir (z_add 7)
  const oturan = (i, who, t, o = {}) => { person({ who, x: N[i] + (o.dx || 0), z: OZ, dir: o.dir || 's', t, y: 0.2625, noShadow: true, item: o.item, lift: o.lift, ang: o.ang ?? 0, thrust: o.thrust }); };
  const bardak = (i, n, o = {}) => vBB(n, N[i] + 0.26 + (o.dx || 0), TZ + 0.42, { s: o.s || 0.62, y: 0.503, e: 0.3 });
  const dekor = (saat, t, kirmizi) => {
    yuz('tabela', 22.5, 24.9, 0.3, 1.36, 12.02, { e: 0.35 }); yuz('saat' + saat, 25.55, 26.23, 0.96, 1.32, 12.02, { e: 0.3 }); yuz(kirmizi ? 'ekranK' : 'ekranY', 27.68, 28.38, 0.76, 1.32, 12.02, { e: 0.3 });
    esya('ickiM', 21.2, 12.6, 1.25); N.forEach((x) => { vShadow(x, 13.72, 0.34, 0.5); vBB('tabure', x, 13.7, { s: 1.0, e: 0.16 }); });
    ['si0', 'si1', 'si2', 'si3'].forEach((n, i) => vBB(n, 29.16 + i * 0.22, TZ + 0.3, { s: 0.55, y: 0.503, e: 0.2 }));
  };
  const barmen = (x, t, o = {}) => person({ who: 'bart', x, z: o.z || 14.35, dir: o.dir || 'w', t, ...o });

  // --- KORİDOR: dört kişilik kask ordusu
  const manga = (x, z, dir, t, n = 4, item = 'cop') => { for (let i = 0; i < n; i++) person({ who: i ? 'riot' : 'guv', x: x + (dir === 'e' ? -1 : 1) * i * 1.05, z: z + (i % 2) * 0.55, dir, t, ph: i, item, ang: 18 }); };

  const SCENES = [
    // 1 — KORİDOR: her şey yasak
    { id: 'kor', dur: 28.4, card: ['KORİDOR · 09.00', 'GREENSHIFT'], radio: [[0.7, 3.9, 'HOPARLÖR', 'Kod Yeşil. Bilinen tehdit yok. Huzurlu vardiyalar.', '#7fe07f']], shots: [
      [0, 'koridor', [[0, 72.4, 0.72, 93.4, 9.6, 27, -5], [5.0, 73.6, 0.76, 93.4, 8.6, 26, 0]]],
      [5.0, 'koridor', [[0, 74.4, 0.86, 93.5, 5.6, 24, 3], [7.6, 74.4, 0.88, 93.5, 5.0, 23, 0]]],
      [12.6, 'koridor', [[0, 68.6, 0.84, 93.5, 6.4, 25, -3], [7.6, 68.6, 0.86, 93.6, 5.6, 24, 0]]],
      [20.2, 'koridor', [[0, 77.4, 0.86, 93.5, 5.6, 24, 2], [8.2, 77.4, 0.88, 93.5, 4.8, 23, 0]]],
    ],
      draw(lt, t, R) {
        pano('09.0' + clamp(Math.floor(lt / 7), 0, 4), lt < 10.8 ? 0 : lt < 18.6 ? 1 : lt < 26.2 ? 58 : 119);
        if (lt < 5) manga(66.5 + lt * 2.6, 93.3, 'e', t, 5);
        else if (lt < 12.6) {
          const u = lt - 5, p = glide(u, [[0, 79.6, 93.5, 'w'], [1.3, 75.1, 93.5, 'w']]); person({ who: 'kar', x: p.x, z: p.z, dir: 'w', t, item: 'kahve', ang: 0 });
          const yaz = u > 4.4; person({ who: 'guv', x: 73.7, z: 93.45, dir: 'e', t, item: yaz ? 'defter' : 'cop', ang: yaz ? 4 : 60, lift: yaz ? 0.05 : 0 }); person({ who: 'riot', x: 72.7, z: 93.95, dir: 'e', t, item: 'cop', ang: 40 });
          tell('DUR!', 73.7, 93.45, 0.7, 1.9, u, C.guv); tell('Koştun.', 73.7, 93.45, 2.0, 3.1, u, C.guv); tell('Yürüdüm.', 75.1, 93.5, 3.2, 4.4, u, C.kar); tell('Hızlı yürüdün.', 73.7, 93.45, 4.5, 5.9, u, C.guv); tell('...İşe yetişecektim.', 75.1, 93.5, 6.0, 7.5, u, C.kar);
        } else if (lt < 20.2) {
          const u = lt - 12.6, al = u > 1.7, yer = u > 5.0;
          person({ who: 'pal', x: 68.6, z: 93.45, dir: u < 5 ? 's' : 'e', t, item: yer ? null : 'korna', ang: -10, lift: 0.05 + 0.12 * hit(u, 0.8, 5) });
          if (yer) vBB('it_korna', 68.95, 94.05, { s: 0.8, y: -0.34, e: 0.25 });
          for (const [dx, dz, d, i] of [[-1.35, 0, 'e', 0], [1.4, 0, 'w', 1], [-0.85, 0.75, 'e', 2], [1.1, 0.8, 'w', 3]]) { const k = ss(1.3, 1.9, u + (i % 2) * 0.12); if (u > 1.2) person({ who: i ? 'riot' : 'guv', x: 68.6 + dx + (dx > 0 ? 5 : -5) * (1 - k), z: 93.45 + dz, dir: d, t, ph: i, item: 'cop', ang: 62, shake: al && !yer ? 0.012 : 0 }); }
          tell('Honk.', 68.6, 93.45, 0.8, 1.7, u, C.pal, 1.55); tell('SİLAHI BIRAK!', 67.25, 93.45, 1.9, 3.3, u, C.guv, 1.5); tell('...Korna bu.', 68.6, 93.45, 3.4, 4.7, u, C.pal, 1.55); tell('BIRAK DEDİM!', 67.25, 93.45, 4.75, 5.95, u, C.guv, 1.5); tell('...honk.', 68.6, 93.45, 6.2, 7.5, u, C.pal, 1.5);
        } else {
          const u = lt - 20.2, al = u > 6.1; person({ who: 'nova', x: 76.9, z: 93.45, dir: 'e', t, item: al ? null : 'kutu', ang: 0, lift: -0.02 }); person({ who: 'guv', x: 78.25, z: 93.45, dir: 'w', t, item: al ? 'kutu' : 'cop', ang: al ? 0 : 35, lift: al ? -0.02 : 0 }); person({ who: 'riot', x: 79.2, z: 94.0, dir: 'w', t, item: 'kalkan', ang: 0 });
          tell('Bu ne?', 78.25, 93.45, 0.4, 1.5, u, C.guv); tell('Alet çantası.', 76.9, 93.45, 1.6, 2.8, u, C.nova); tell('Ne bozuldu?', 78.25, 93.45, 2.9, 4.1, u, C.guv); tell('Hiçbir şey.', 76.9, 93.45, 4.2, 5.4, u, C.nova); tell('Demek bozacaksın.', 78.25, 93.45, 5.6, 7.4, u, C.guv);
        }
      } },

    // 2 — BAR: altı bardak, sıfır yudum
    { id: 'bar', dur: 38.2, card: ['BAR · 14.02', 'MUTLU SAATLER'], shots: [
      [0, 'bar', [[0, 25.9, 0.86, 13.8, 11.2, 13, 0], [10.6, 25.9, 0.88, 13.8, 10.0, 13, 0]]],
      [10.6, 'bar', [[0, 25.4, 1.02, 13.8, 4.4, 11, 0], [4.0, 25.4, 1.04, 13.8, 3.9, 11, 0]]],
      [14.6, 'bar', [[0, 25.9, 0.88, 13.8, 10.0, 13, 0], [6.4, 25.9, 0.88, 13.8, 9.8, 13, 0]]],
      [21.0, 'bar', [[0, 28.65, 1.02, 13.8, 3.7, 11, 0], [2.6, 29.3, 1.0, 13.8, 4.6, 11, 0], [7.4, 29.6, 0.94, 13.9, 5.6, 13, 0]]],
      [28.4, 'bar', [[0, 25.95, 0.88, 13.8, 10.4, 13, 0], [4.8, 25.95, 0.88, 13.8, 10.4, 13, 0], [10.2, 26.4, 0.88, 13.8, 10.6, 13, 0]]],
    ],
      draw(lt, t, R) {
        const B = 31.0, tit = lt > 15.2 && lt < 15.9 && Math.sin(t * 47) > -0.2, bak = lt > 15.7 && lt < 18.9; pano(lt < 28.4 ? '14.02' : '14.03'); dekor(lt < 28.4 ? '1402' : '1403', t);
        R.amb = tit ? [0.1, 0.1, 0.15] : [0.4, 0.4, 0.46]; const d = bak ? 'n' : 's';
        [['vekelma', 'ic_vek'], ['galen', 'ic_galen'], ['pal', 'ic_pal'], ['c7', 'ic_c7'], ['c4', 'ic_c4']].forEach(([w, b], i) => { oturan(i, w, t, { dir: d }); bardak(i, b); });
        const kalk = 26.2, k = glide(lt, [[kalk, N[5], OZ, 's'], [kalk + 0.5, N[5] + 0.3, 13.2, 'e'], [kalk + 3.2, 36.6, 13.2, 'e']]);
        if (lt < kalk) oturan(5, 'kar', t, { dir: d }); else if (lt < kalk + 3.2) person({ who: 'kar', x: k.x, z: k.z, dir: 'e', t, y: 0.2625 * (1 - ss(kalk, kalk + 0.4, lt)) });
        const bx = lerp(30.45, 28.75, ss(33.2, 34.6, lt)), al = lt > 36.0; if (!al) bardak(5, 'ic_kar'); barmen(bx, t, { z: lerp(14.6, 15.25, ss(33.0, 33.6, lt)), dir: lt < 21 ? 'w' : lt < 33.2 ? 'w' : 'n', item: al ? 'b_kar' : null, ang: 0, lift: 0.1 });
        PATLAMA(lt, B, R);
        tell('Saat kaç?', N[1], OZ, 4.0, 5.2, lt, C.gal, 1.75); tell('Az önce sordun.', N[0], OZ, 5.5, 6.9, lt, C.vek, 1.75); tell('Kaç?', N[1], OZ, 7.2, 8.2, lt, C.gal, 1.75); tell('14.02.', N[0], OZ, 8.5, 10.0, lt, C.vek, 1.75);
        tell('Bugün bir şey oldu mu?', N[2], OZ, 11.2, 12.8, lt, C.pal, 1.72); tell('Hayır.', N[3] - 0.3, OZ, 13.1, 14.4, lt, C.c7, 1.55);
        tell('NE OLDU?!', N[3], OZ, 15.9, 17.1, lt, C.c7, 1.75); tell('...Ampul.', N[4], OZ, 17.5, 18.8, lt, '#c8e0ff', 1.75); tell('Güzeldi.', N[1], OZ, 19.3, 20.8, lt, C.gal, 1.75);
        tell('Ben biraz hava alayım.', N[5], OZ, 22.4, 24.0, lt, C.kar, 1.75); tell('Uzaydayız.', bx, 15.25, 24.2, 25.4, lt, C.bart); tell('Biliyorum.', kalk > lt ? N[5] : k.x, 13.5, 25.6, 27.1, lt, C.kar, 1.75);
        tell('Hesabı ödemiş miydi?', N[4], OZ, 33.6, 35.1, lt, '#c8e0ff', 1.75); tell('Hayır.', bx, 15.25, 35.4, 36.7, lt, C.bart);
        if (lt > 37.0) R.red = 0.2 * Math.max(0, Math.sin((lt - 37) * 8));
      } },

    // 3 — OLAY YERİ: güvenliğin en mutlu dakikası
    { id: 'olay', dur: 17.6, card: ['BAR · 14.03', 'SONUNDA'], shots: [
      [0, 'bar', [[0, 33.9, 0.66, 13.8, 7.2, 20, 0], [4.2, 33.8, 0.66, 13.8, 6.4, 19, 0]]],
      [4.2, 'bar', [[0, 25.9, 0.88, 13.8, 9.8, 13, 0], [1.7, 25.9, 0.88, 13.8, 9.7, 13, 0]]],
      [5.9, 'bar', [[0, 33.7, 0.68, 13.8, 6.4, 19, 0], [11.7, 33.7, 0.68, 13.8, 5.7, 18, 0]]],
    ],
      draw(lt, t, R) {
        const son = lt > 14.0; pano('14.03'); if (!son) R.red = 0.16 * Math.max(0, Math.sin(lt * 8)); dekor('1403', t, !son); R.amb = [0.42, 0.42, 0.48];
        [['vekelma', 'ic_vek'], ['galen', 'ic_galen'], ['pal', 'ic_pal'], ['c7', 'ic_c7'], ['c4', 'ic_c4']].forEach(([w, b], i) => { oturan(i, w, t); bardak(i, b); }); barmen(lerp(30.45, 32.1, ss(4.4, 5.6, lt)), t, { z: 14.4, dir: 'e' });
        kan(33.0, 14.1, 1); person({ who: 'kar', x: 33.6, z: 14.55, dir: 's', t, rot: 1.5, y: -0.3 }); esya('holo', 35.15, 14.2, 0.62, { e: 0.1, tint: [0.75, 0.75, 0.75] });
        const g = glide(lt, [[0, 36.9, 13.5, 'w'], [0.7, 34.1, 13.6, 'w']]); person({ who: 'guv', x: g.x, z: g.z, dir: lt < 5.9 ? 'w' : lt < 8.4 ? 'w' : 's', t, item: lt > 11.6 ? 'defter' : 'cop', ang: lt > 11.6 ? 4 : 40, lift: lt > 11.6 ? 0.06 : 0 });
        [[33.0, 13.0, 's'], [35.5, 13.3, 'w'], [32.2, 13.4, 'e'], [36.5, 13.9, 'w']].forEach(([x, z, d], i) => { const k = ss(0.4 + i * 0.25, 1.1 + i * 0.25, lt); if (k > 0) person({ who: 'riot', x: lerp(37.2, x, k), z, dir: k < 1 ? 'w' : d, t, ph: i, item: i === 1 ? 'kalkan' : i === 2 && lt > 9.0 ? 'kelep' : 'cop', ang: i === 1 ? 0 : i === 2 && lt > 9 ? 0 : 30 }); });
        tell('SONUNDA BİR OLAY!', g.x, g.z, 0.6, 2.1, lt, C.guv, 1.5); tell('KİMSE KIMILDAMASIN!', g.x, g.z, 2.3, 4.1, lt, C.guv, 1.5);
        tell('Katil kim?', g.x, g.z, 6.1, 7.2, lt, C.guv, 1.5); tell('Kendisi.', 32.1, 14.4, 7.3, 8.5, lt, C.bart, 1.5); tell('...Kelepçeleyin.', g.x, g.z, 8.7, 10.1, lt, C.guv, 1.5);
        tell('Sebep?', g.x, g.z, 10.3, 11.3, lt, C.guv, 1.5); tell('Sıkıntı.', 32.1, 14.4, 11.4, 12.5, lt, C.bart, 1.5); tell('Kitapta yok.', g.x, g.z, 12.7, 14.0, lt, C.guv, 1.5);
        tell('Bu kadar mı?', 35.5, 13.3, 14.5, 15.8, lt, C.riot, 1.5); tell('...Bu kadar.', g.x, g.z, 16.0, 17.4, lt, C.guv, 1.5);
      } },

    // 4 — REVİR: aynı vardiya
    { id: 'revir', dur: 21.2, card: ['REVİR · 14.11', 'GERİ DÖNÜŞ'], shots: [
      [0, 'revir', [[0, 54.7, 0.76, 110.3, 6.4, 25, -2], [3.0, 54.5, 0.68, 110.5, 6.1, 23, 0], [13.8, 54.4, 0.7, 110.5, 5.8, 23, 0]]],
      [13.8, 'revir', [[0, 53.85, 0.86, 110.8, 4.4, 20, 0], [2.8, 53.95, 0.9, 110.8, 3.8, 19, 0]]],
      [16.6, 'revir', [[0, 55.75, 0.98, 110.9, 3.2, 18, 0], [2.4, 55.75, 0.98, 110.9, 3.0, 18, 0]]],
      [19.0, 'revir', [[0, 54.3, 0.6, 110.7, 6.0, 25, 0], [2.2, 54.3, 0.6, 110.7, 5.7, 25, 0]]],
    ],
      draw(lt, t, R) {
        const Z = 1.3, B = 16.6, kal = ss(2.0, 2.5, lt), ol = lt > B, cik = ss(14.6, 14.9, lt), kaf = ss(15.6, 16.2, lt); pano('14.11', lt > 20.0 ? 185 : lt > 13.0 ? 184 : 183); vShadow(54.2, 110.55, 0.6); vBB('bed', 54.2, 110.3, { s: 1.15, y: 0.0 });
        if (ol) person({ who: 'kar', x: 54.35, z: 111.35, dir: 's', t, rot: 1.5, y: -0.3 }); else person({ item: cik > 0 ? 'tab' : null, ang: lerp(lerp(150, 20, cik), -90, kaf), lift: lerp(lerp(-0.22, 0.05, cik), 0.52, kaf), thrust: 0.14 * kaf, who: 'kar', x: 54.3, z: lerp(110.45, 110.95, kal), dir: lt < 10.2 ? kal < 1 ? 's' : 'e' : lt < 14.0 ? 'w' : 's', t, rot: kal < 1 ? 1.5 * (1 - kal) : 0, y: lerp(-0.02, 0, kal) + 0.12 * hit(lt, Z, 5), white: lt > Z && lt < Z + 0.4 && Math.sin(t * 60) > 0, noShadow: kal < 1 });
        person({ who: 'mahsul', x: 55.5, z: 110.95, dir: 'w', t, item: lt < 2.2 ? 'kasik' : 'olcer', ang: 0, lift: 0.08, thrust: 0.25 * hit(lt, Z, 3) }); esya('sok', 56.4, 110.4, 0.62); burst(lt, Z, 54.5, 0.6, 110.6, 18, SPARK, { v: 3, life: 0.7 }); R.flash = hit(lt, Z, 7) * 0.25;
        const g = glide(lt, [[9.6, 50.2, 111.0, 'e'], [10.6, 53.1, 111.0, 'e']]); if (lt > 9.6) person({ who: 'guv', x: g.x, z: g.z, dir: 'e', t, item: lt > 12.9 && lt < 19 ? 'fis' : 'defter', ang: 0, lift: 0.06 });
        tell('HAZIR!', 55.55, 110.6, 0.4, 1.6, lt, C.mah); tell('Neredeyim?', 54.2, 110.55, 2.6, 3.8, lt, C.kar); tell('Aynı vardiyadasın.', 55.55, 110.6, 4.0, 5.5, lt, C.mah); tell('Saat?', 54.2, 110.55, 5.7, 6.7, lt, C.kar); tell('14.11.', 55.55, 110.6, 6.9, 8.1, lt, C.mah); tell('...Hayır.', 54.2, 110.55, 8.6, 10.0, lt, C.kar);
        tell('İzinsiz ölmüşsün.', g.x, g.z, 10.6, 12.1, lt, C.guv); tell('Beş yüz kredi.', g.x, g.z, 12.3, 13.6, lt, C.guv); PATLAMA(lt, B, R, 0.9); kan(53.75, 110.88, ss(B, B + 4.0, lt) * (ol ? 1 : 0)); burst(lt, B, 54.45, 1.25, 110.95, 70, KAN, { v: 3.6, up: 1.8, dir: 0.7, size: 0.24, life: 1.0, e: 0 }); burst(lt, B, 54.2, 1.2, 111.0, 20, KAN, { v: 2.6, up: 1.6, dir: -0.5, size: 0.2, life: 1.0, e: 0, seed: 3 });
        tell('Ruhsatı var mı?', g.x, g.z, 14.9, 16.4, lt, C.guv, 1.42); tell('Daha yeni uyandırmıştım.', 55.5, 110.95, 17.3, 18.9, lt, C.mah, 1.45); tell('...Bin kredi.', g.x, g.z, 19.3, 20.8, lt, C.guv);
      } },

    // 5 — KÖPRÜ: gerekçe yok
    { id: 'kopru', dur: 13.9, card: ['KÖPRÜ · 14.20', 'KIRMIZI DÜĞME'], shots: [
      [0, 'kopru', [[0, 81.1, 0.74, 72.1, 7.2, 26, -3], [4.6, 81.2, 0.76, 72.2, 6.4, 24, 0], [13.9, 81.3, 0.78, 72.2, 5.7, 23, 0]]],
    ],
      draw(lt, t, R) {
        const kz = 72.5, uzat = ss(6.0, 7.2, lt) * (1 - ss(12.4, 12.9, lt)); pano('14.20'); M.vFlat('dugme', 81.2, 71.35, 81.8, 71.72, 0.51, { e: 0.25 + 0.25 * uzat });
        person({ who: 'kpt', x: lerp(79.6, 81.3, ss(5.4, 6.2, lt)), z: kz, dir: lt < 5.2 ? 'e' : lt < 6.1 ? 'e' : lt < 12.8 ? 'n' : 's', t }); person({ who: 'hop', x: 82.75, z: kz + 0.05, dir: 'w', t, ph: 2, item: 'defter', ang: 4, lift: 0.05 });
        const g = glide(lt, [[6.4, 77.2, 73.2, 'e'], [7.4, 80.1, 72.9, 'e']]); if (lt > 6.4) person({ who: 'guv', x: g.x, z: g.z, dir: 'e', t, item: 'cop', ang: 20, shake: lt > 7.4 && lt < 12.4 ? 0.02 : 0 });
        const kx = lerp(79.6, 81.3, ss(5.4, 6.2, lt)); tell('Tehdit?', kx, kz, 0.6, 1.7, lt, C.kpt); tell('Yok.', 82.75, kz, 1.8, 2.8, lt, C.hop); tell('Yarın?', kx, kz, 3.0, 4.0, lt, C.kpt); tell('Beklenmiyor.', 82.75, kz, 4.1, 5.4, lt, C.hop);
        tell('Basın. Ne olur.', g.x, g.z, 7.5, 9.0, lt, C.guv); tell('Gerekçe?', 82.75, kz, 9.2, 10.3, lt, C.hop); tell('...Sıkıldım.', kx, kz, 10.5, 11.8, lt, C.kpt); tell('Gerekçe değil.', 82.75, kz, 12.0, 13.4, lt, C.hop);
      } },

    // 6 — BAR: güvenlik de sıkılır
    { id: 'bar2', dur: 25.6, card: ['BAR · 14.31', 'BOŞ TABURE'], shots: [
      [0, 'bar', [[0, 25.9, 0.88, 13.8, 10.4, 13, 0], [8.8, 25.9, 0.88, 13.8, 9.8, 13, 0]]],
      [8.8, 'bar', [[0, 28.8, 0.94, 13.9, 6.4, 13, 0], [6.2, 28.7, 0.96, 13.9, 5.6, 12, 0]]],
      [15.0, 'bar', [[0, 28.06, 1.02, 13.8, 4.8, 11, 0], [10.6, 28.06, 1.06, 13.8, 4.2, 11, 0]]],
    ],
      draw(lt, t, R) {
        pano(lt < 8.8 ? '14.31' : '14.32', 213); dekor(lt < 8.8 ? '1431' : '1432', t); R.amb = [0.38, 0.38, 0.45];
        oturan(0, 'vekelma', t); bardak(0, 'ic_vek'); oturan(1, 'galen', t); bardak(1, 'ic_galen'); oturan(2, 'pal', t); bardak(2, 'ic_pal'); if (lt < 4.6) bardak(3, 'ic_c7');
        PATLAMA(lt, 2.6, R, 0.8);
        const bx = lt < 9 ? lerp(29.8, 26.6, ss(3.4, 4.5, lt)) : 30.35; barmen(bx, t, { z: lt < 9 ? 15.25 : 14.5, dir: lt < 3.4 ? 'w' : lt < 9 ? 'n' : 'w', item: lt > 4.6 && lt < 8.8 ? 'b_c7' : null, ang: 0, lift: 0.1 });
        const g = glide(lt, [[8.8, 34.2, 13.2, 'w'], [10.6, N[5] + 0.3, 13.2, 'w'], [11.0, N[5], OZ, 's']]); if (lt > 8.8) { if (lt < 11) person({ who: 'guv', x: g.x, z: g.z, dir: 'w', t, item: 'cop', ang: 100 }); else oturan(5, 'guv', t, { dir: lt > 18.6 && lt < 20.8 ? 'w' : 's' }); }
        if (lt > 11.4) M.drawItem('cop', N[5] + 0.45, 0.56, TZ + 0.62, 90); if (lt > 13.6) bardak(5, 'ic_guv', { dx: -0.6 });
        const k = glide(lt, [[15.0, 33.6, 13.2, 'w'], [16.5, N[4] + 0.2, 13.2, 'w'], [16.9, N[4], OZ, 's']]); if (lt > 15 && lt < 24.4) { if (lt < 16.9) person({ who: 'kar', x: k.x, z: k.z, dir: 'w', t }); else oturan(4, 'kar', t, { dir: lt > 19.6 && lt < 23.8 ? 'e' : 's' }); } else if (lt > 24.4) person({ who: 'kar', x: N[4], z: 13.3, dir: 'e', t });
        tell('Kimdi?', N[1], OZ, 4.8, 5.9, lt, C.gal, 1.75); tell('Atmosferci.', N[0], OZ, 6.0, 7.2, lt, C.vek, 1.75); tell('Dönünce öder.', bx, 15.25, 7.3, 8.6, lt, C.bart);
        tell('Ne alırsın?', bx, 15.25, 11.4, 12.5, lt, C.bart); tell('Ceza yazacak kimse kalmadı.', N[5], OZ, 12.7, 14.7, lt, C.guv, 1.75);
        tell('...Koşsana.', N[5], OZ, 18.6, 19.8, lt, C.guv, 1.75); tell('Ne?', N[4], OZ, 19.9, 20.8, lt, C.kar, 1.75); tell('Koridorda. Azıcık.', N[5], OZ, 20.9, 22.3, lt, C.guv, 1.75); tell('Ceza yazarsın.', N[4], OZ, 22.4, 23.7, lt, C.kar, 1.75); tell('Yazarım.', N[5], OZ, 23.9, 25.3, lt, C.guv, 1.75);
      } },

    // 7 — KORİDOR: günün ilk suçu
    { id: 'kos', dur: 20.6, card: ['KORİDOR · 14.40', 'SUÇ ORANI'], radio: [[14.2, 18.6, 'MERKEZ KOMUTA', 'Vardiyanız örnek gösterildi. Dört saat uzatıldı.', '#7fe07f']], shots: [
      [0, 'koridor', [[0, 77.6, 0.8, 93.5, 6.8, 25, 0], [4.6, 67.0, 0.8, 93.5, 6.8, 25, 0]]],
      [4.6, 'koridor', [[0, 76.6, 0.86, 93.5, 5.4, 24, 0], [3.8, 76.6, 0.86, 93.5, 4.9, 24, 0]]],
      [8.4, 'koridor', [[0, 77.4, 0.72, 93.6, 10.6, 26, 0], [5.6, 69.4, 0.72, 93.6, 10.6, 26, 0], [12.2, 69.4, 0.74, 93.6, 10.6, 25, 0]]],
    ],
      draw(lt, t, R) {
        pano('14.4' + (lt < 8.4 ? 0 : 1), 213 + Math.floor(clamp(lt - 2, 0, 12) * 7)); const kos = (who, x, z, dir, o = {}) => { if (x > 56 && x < 83) person({ who, x, z, dir, t, ...o }); };
        if (lt < 4.6) {
          const x = lerp(76.6, 66, ss(0, 4.6, lt)); kos('kar', x, 93.5, 'w'); kos('guv', x + 2.1 + Math.sin(lt * 2) * 0.2, 93.45, 'w', { item: 'defter', ang: 4, lift: 0.1 });
          tell('DUR! KOŞMAK YASAK!', x + 2.1, 93.45, 0.6, 2.6, lt, C.guv); tell('BİLİYORUM!', x, 93.5, 2.7, 4.2, lt, C.kar);
        } else if (lt < 8.4) {
          const u = lt - 4.6, ver = u > 1.2; person({ who: 'riot', x: 77.35, z: 93.45, dir: 'w', t, item: ver ? 'cop' : 'korna', ang: ver ? 20 : 0 }); person({ who: 'pal', x: 75.95, z: 93.5, dir: 'e', t, item: ver ? 'korna' : null, ang: -10, lift: 0.05 + 0.16 * hit(u, 2.2, 4) });
          tell('Çal.', 77.35, 93.45, 0.3, 1.5, u, C.riot); tell('HONK!', 75.95, 93.5, 2.2, 3.7, u, C.pal, 1.6); tell('SİLAH VAR!', 77.35, 93.45, 2.5, 3.8, u, C.riot, 1.42); R.punch = hit(u, 2.2, 5) * 0.06;
        } else {
          const u = lt - 8.4, D = 5.6, dur = u > D, Q = [['kar', 0], ['guv', 1, 'defter'], ['pal', 2, 'korna'], ['riot', 3, 'cop'], ['nova', 4, 'kutu'], ['riot', 5, 'cop'], ['kpt', 6], ['hop', 7, 'defter']], x0 = lerp(74, 66, ss(0, D, u));
          Q.forEach(([w, i, it]) => kos(w, x0 + i * 0.97, 93.3 + (i % 2) * 0.75, dur ? 's' : 'w', { item: it, ang: it === 'cop' ? (dur ? 100 : 60) : it === 'korna' ? -10 : it === 'defter' ? 4 : 0, lift: it === 'kutu' ? -0.02 : 0.05, ph: i }));
          tell('YAKALAYIN!', x0 + 2.91, 94.05, 1.6, 3.0, u, C.riot); tell('GEREKÇE BULDUM!', x0 + 6.79, 94.05, 3.3, 5.0, u, C.hop); tell('...honk.', x0 + 1.94, 93.3, 10.4, 11.9, u, C.pal);
        }
      } },
    // 8 — BAR: aynı kadraj, herkes
    { id: 'bar3', dur: 19.8, card: ['BAR · 18.02', 'FAZLA MESAİ'], shots: [
      [0, 'bar', [[0, 25.9, 0.88, 13.8, 10.4, 13, 0], [9.6, 25.9, 0.88, 13.8, 10.0, 13, 0], [12.2, 26.95, 0.8, 13.8, 12.8, 13, 0], [19.8, 26.95, 0.82, 13.8, 12.3, 13, 0]]],
    ],
      draw(lt, t, R) {
        const B = 12.6, kad = ss(16.2, 16.7, lt), S = lt > 15.4; pano('18.02'); dekor('1802', t); R.amb = [0.38, 0.38, 0.45]; if (lt > B) R.amb = [0.42, 0.41, 0.45];
        [['vekelma', 'vek'], ['galen', 'galen'], ['pal', 'pal'], ['kpt', 'kpt'], ['kar', 'kar'], ['guv', 'guv']].forEach(([w, b], i) => { const don = lt > B + 0.25 && lt < 15.2, el = kad > 0.02; oturan(i, w, t, { dir: don ? 'e' : 's', item: el ? 'b_' + (i === 5 ? 'sam' : b) : null, lift: 0.16 * kad, thrust: -0.06, ang: 0 }); if (!el) { if (i < 5) bardak(i, 'ic_' + b); else bardak(5, S ? 'ic_sam' : 'ic_guv'); } });
        barmen(30.4, t, { z: 14.5, dir: lt < B ? 'e' : 'w', item: lt < B ? 'sam' : 'samA', ang: lt < B ? 10 : 24, lift: 0.1, shake: lt > 11.4 && lt < B ? 0.02 : 0 });
        PATLAMA(lt, B, R, 0.7); burst(lt, B, 30.15, 1.2, 14.6, 34, [[1, 0.95, 0.7], [1, 1, 0.9], [0.95, 0.85, 0.5]], { v: 3.4, up: 3, size: 0.36, life: 1.3 }); { const d = lt - B; if (d > 0 && d < 1.1) vBB('px', 30.1 - d * 6.5, 14.5, { y: 1.3 + d * 1.5 - d * d * 2.2, s: 0.8, tint: [0.75, 0.55, 0.35], rot: d * 12, e: 0.2 }); }
        tell('Saat kaç?', N[1], OZ, 3.2, 4.4, lt, C.gal, 1.75); tell('18.02.', N[0], OZ, 4.6, 5.8, lt, C.vek, 1.75); tell('Yarın yine koşar mıyız?', N[4], OZ, 6.8, 8.4, lt, C.kar, 1.75); tell('Yasak.', N[5], OZ, 8.6, 9.7, lt, C.guv, 1.75); tell('...Dokuzda.', N[5], OZ, 10.3, 11.7, lt, C.guv, 1.75);
        tell('...Şampanya.', 30.0, 14.5, 13.7, 15.3, lt, C.bart, 1.5); tell('Şerefe.', N[1], OZ, 17.0, 18.9, lt, C.gal, 1.85);
      } },
    { id: 'son', dur: 0, card: ['', ''], shots: [[0, 'bar', [[0, 26, 0.8, 13.8, 9, 13, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  const film = M.bitir(SCENES, { kapak: 0, nota: GS_SES, kart: ({ t, g, W, H, txt }) => {
    const s = SCENES.at(-1), d = t - s.t0; if (d < 0) return; const e = 1 - ss(s.dur - 1.0, s.dur - 0.2, d); g.fillStyle = '#060c08'; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
    txt('GREENSHIFT', 0.5, 0.22, 52, '#7fe07f', 900, 'center', ss(0.3, 0.8, d) * e); txt('TUR RAPORU', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(1.0, 1.4, d) * e);
    [['Hain', 'Yoktu'], ['Tehdit', 'Yoktu'], ['Kesilen ceza', '297'], ['Can sıkıntısından ölen', '3, hepsi geri çağrıldı'], ['Merkezin notu', 'Böyle devam']].forEach(([a, b], i) => { const k = ss(1.6 + i * 0.7, 1.9 + i * 0.7, d) * e, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#7fe07f' : '#ffffff', 700, 'left', k); });
  } });
  return { ...KURGU({ ...film, kapak: SCENES[1].t0 + 9.2 }, SCENES, { kor: [[0, 4.3], [5, 28.4]] }, 1.075), SCENES };
};
