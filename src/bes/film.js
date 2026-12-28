'use strict';
/* Aynı Beş Dakika: üç tanık aynı beş dakikaya kendi filmini çeker. Güvenlik polisiye, doktor korku, yapay zekâ soğuk kameralar görür; palyaço ise pastayı hazırlıyordur.
   Replikler aynıdır (Çilek; Kaç kişilik? Kırk.), değişen yalnız ışık ve kameradır. Sonra üçü birden partiyi basar. Üçlemenin ikinci filmi; eldiven hediyesi üçüncü filme taşınır.
   Buzlu camdaki gölgeler çizim değil, motorun gerçek gölgeleridir (isik + duz). Motor: src/film25/motor.js, ortak parçalar: src/film25/ucleme.js, ses: src/bes/sound.js */
const FILM = async () => {
  const DUR = 124.6, CZ = 15.5, PZ = 13.7;                     // buzlu camın yeri, arkasındaki oyuncuların hizası
  const DUVAR = '############', ACIK = '............', ODA = Array(5).fill('#..........#');
  const kur = (z, rows, o = {}) => ({ rgn: [12, 44, 2, 28], tavan: true, empty: true, kis: 1, hale: 0.45, table: [], boost: [], build: { x: 20, z, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows }, ...o });
  const MASA = [[24, 15, 'tb_wood_4'], [25, 15, 'tb_wood_8']];
  const SETS = { ...UC_SEC('kopru', 'bar'),
    ofis: kur(8, [DUVAR, ACIK, ACIK, ACIK, '###....#D###', ...ODA, DUVAR], { cut: 18, saydam: 0.35 }),
    cam: kur(4, [DUVAR, ...Array(10).fill(ODA[0]), '##........##', ...ODA, DUVAR], { cut: 20 }),
    hol: { ...kur(9, []), cut: 16, build: { x: 18, z: 9, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: ['####################', '#..................#', '#..................#', '##D##D##D##D########', '....................', '....................', '....................', '####################'] } },
    salon: kur(8, [DUVAR, ACIK, ACIK, ACIK, '########D###', ...ODA, DUVAR], { cut: 18, table: MASA }) };
  const M = await MOTOR25({ assets: TUR_ASSETS, SETS, ITEMS: { ...UC_ITEMS, bicak: { ...UC_ITEMS.bicak, s: 0.62 }, eldiven: { ...UC_ITEMS.eldiven, s: 0.55 } }, dur: DUR, isik: true, duz: 0.9 });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, glide, burst, SPARK, person, airlock, yuz, esya, hud } = M;
  const { C, gozler, masada } = UCLEME(M);
  const SOS = [[0.8, 0.08, 0.1], [0.6, 0.04, 0.08], [0.95, 0.2, 0.2]], RENK = [[1, 0.36, 0.32], [1, 0.85, 0.42], [0.5, 0.88, 0.5], [0.44, 0.85, 1], [1, 0.48, 0.82]], GOLGE = '#e4dcd0';
  const los = (R, amb, o = {}) => { R.amb = amb; R.harita = o.harita ?? 0; R.oz = o.oz ?? 0.3; R.taban = o.taban ?? 0.16; };
  const siyah = (x, z) => yuz('px', x + 0.03, x + 0.97, 0, 1.36, z + 0.1, { tint: [0.02, 0.02, 0.04], e: 0 });

  // --- OFİS: jaluzi. Işık koridorda, camın arkasındadır; camın önünden geçen herkes odanın zeminine düşer
  const jaluzi = () => { for (let i = 0; i < 9; i++) { const y = 0.3 + i * 0.125; vYuzey('px', [[23, y + 0.05, 12.93], [27, y + 0.05, 12.93], [27, y, 12.99], [23, y, 12.99]], { n: [0, 0.3, 1], tint: [0.16, 0.14, 0.13], e: 0.05 }); }
    for (const [x0, x1, y0, y1] of [[23, 27, 0, 0.3], [23, 27, 1.36, 1.5], [23, 23.06, 0.3, 1.36], [24.97, 25.03, 0.3, 1.36], [26.94, 27, 0.3, 1.36]]) vYuzey('px', [[x0, y1, 13], [x1, y1, 13], [x1, y0, 13], [x0, y0, 13]], { n: [0, 0, 1], tint: [0.2, 0.2, 0.22], e: 0.08 }); };
  const ofisIsik = (R, kapi = 0) => {
    los(R, [0.06, 0.06, 0.085], { taban: 0.3 }); R.isik.push({ p: [25, 1.3, 11.8], hedef: [25, 0.75, 9], aci: 62, yum: 0.8, renk: '#ffb060', guc: 5, r: 6 }, { p: [24.6, 1.5, 9.3], hedef: [25.2, 0.35, 15.5], aci: 38, yum: 0.4, renk: '#ffc27a', guc: 15, r: 17, golge: 1, huzme: 0.1 }, { p: [22.4, 1.9, 17], hedef: [25.4, 0.6, 14.4], aci: 46, renk: '#5f82cc', guc: 3.0, r: 7 });
    if (kapi > 0) R.isik.push({ p: [28.5, 1.7, 9.6], hedef: [28.2, 0.2, 14.6], aci: 24, yum: 0.5, renk: '#ffc27a', guc: 9 * kapi, r: 12, golge: 1, huzme: 0.2 });
  };

  // --- BUZLU CAM: lamba arkada, normali lambaya dönük opak yüzey
  const cam = () => {
    for (let x = 22; x < 30; x++) vYuzey('px', [[x, 1.72, CZ], [x + 1, 1.72, CZ], [x + 1, 0.12, CZ], [x, 0.12, CZ]], { n: [0, 0, -1], tint: [0.72, 0.8, 0.8], e: 0.02 });
    const cita = (x0, x1, y0, y1) => vYuzey('px', [[x0, y1, CZ + 0.02], [x1, y1, CZ + 0.02], [x1, y0, CZ + 0.02], [x0, y0, CZ + 0.02]], { n: [0, 0, 1], tint: [0.2, 0.22, 0.25], e: 0.1 }); cita(22, 30, 0, 0.13); cita(22, 30, 1.7, 1.78); for (const x of [22, 24.66, 27.34, 29.93]) cita(x, x + 0.07, 0.1, 1.72);
  };
  // Gölge oyunu: sağda bıçaklı palyaço, solda Galen; masada pasta. b: bıçağın kalkışı
  const golge = (t, b, yakin = 0) => {
    for (const [x0, x1, y0, y1] of [[25.1, 26.7, 0.42, 0.48], [25.2, 25.28, 0, 0.42], [26.52, 26.6, 0, 0.42]]) vYuzey('px', [[x0, y1, PZ], [x1, y1, PZ], [x1, y0, PZ], [x0, y0, PZ]], { n: [0, 0, -1], tint: [0.4, 0.4, 0.4] });
    vBB('it_pasta', 25.9, PZ, { y: 0.255, s: 0.8, e: 0.1 }); person({ who: 'pal', x: 26.95 - yakin * 0.5, z: PZ - 0.05 - yakin * 1.6, dir: 'e', t, noShadow: true }); vBB('it_bicakK', 26.5 - yakin * 0.5, PZ - 0.1 - yakin * 1.6, { y: 0.5 + 0.3 * b, s: 0.85, rot: 0.5 - 0.9 * b, e: 0.1 }); person({ who: 'galen', x: 24.75 + yakin * 0.3, z: PZ - 0.05 - yakin * 1.2, dir: 'w', t, noShadow: true });
  };
  const camIsik = (R, k) => { los(R, [0.03, 0.036, 0.05], { taban: 0.08 }); R.isik.push({ p: [26, 0.95, 6.4], hedef: [26, 0.76, CZ], aci: 25, yum: 0.8, renk: '#cfe8d8', guc: 13 * k, r: 22, golge: 1 }, { p: [26, 0.85, CZ + 0.35], hedef: [26, 0.7, 19], aci: 80, yum: 0.9, renk: '#bfe0d0', guc: 0.9 * k, r: 5.5 }, { p: [21.6, 1.8, 20], hedef: [26.4, 0.7, 17], aci: 40, renk: '#4f78c0', guc: 1.5, r: 8 }); };

  // --- SALON: bayrak, balonlar, kırk mumlu pasta
  const DAVET = [['pembe', 22.2, 14.0, 'e'], ['bereli', 23.0, 13.6, 's'], ['hop', 26.9, 14.3, 'w'], ['mely', 21.8, 15.3, 'e'], ['c4', 27.45, 13.5, 'w'], ['c6', 25.6, 13.6, 's'], ['c7', 24.6, 13.45, 's']], PX = 24.2, PASTA = [25, 15.45];
  const sapka = (who, i, x, z, d) => { if (who !== 'bereli') vBB('parti_' + d, x, z + 0.03, { y: 0.02, s: 1.12, tint: RENK[i % 5].map((v) => v * 1.5), e: 0.2 }); };
  const davetli = (t, dir) => DAVET.forEach(([who, x, z, d], i) => { const D = dir || d; person({ who, x, z, dir: D, t, hat: 0 }); sapka(who, i, x, z, D); });
  const sus = (t) => { yuz('flama', 21.4, 26.4, 0.55, 1.36, 13.04, { alpha: true, e: 0, tint: [0.62, 0.6, 0.58] }); [[21.4, 13.4], [21.9, 13.25], [27.0, 13.25], [27.5, 13.5], [30.2, 13.4], [30.6, 13.8]].forEach(([x, z], i) => vBB('balon' + i, x + Math.sin(t * 0.9 + i) * 0.05, z, { y: 0.36 + Math.sin(t * 1.3 + i * 2) * 0.05, s: 1.1, e: 0.12 })); };
  const pasta = (t, n = 40, yanik = 1) => {
    masada('it_pasta', PASTA[0], PASTA[1], 0.95, { e: 0.12 });
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 10), x = PASTA[0] + (i % 10 - 4.5) * 0.05 + (r % 2) * 0.025, y = 0.93 + (3 - r) * 0.035, z = PASTA[1] + 0.02 + r * 0.012; for (const h of [0, 0.03, 0.06]) vBB('px', x, z, { y: y + h, s: 0.22, tint: RENK[i % 5], e: 0.2 }); if (yanik) vBB('px', x, z + 0.004, { y: y + 0.1 + 0.006 * Math.sin(t * 11 + i * 2), s: 0.26, tint: [1, 0.78, 0.3], e: 1.3 }); }
    if (yanik) vGlow(PASTA[0], 1.05, PASTA[1] + 0.1, 0.75 + Math.sin(t * 9) * 0.03, [1, 0.62, 0.25], 0.3 * n / 40);
  };
  const mumIsik = (R, t, k = 1, oda = 1) => {
    const f = 1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3); los(R, [0.1 * oda + 0.03, 0.075 * oda + 0.03, 0.06 * oda + 0.045], { taban: 0.08 + 0.26 * oda * k, oz: 0.35 });
    R.isik.push({ p: [PASTA[0], 1.15, PASTA[1]], hedef: [PASTA[0], 1.0, 12], aci: 85, yum: 0.9, renk: '#ffb060', guc: 3.0 * k * f, r: 6.5, golge: 1 }, { p: [PASTA[0], 1.5, PASTA[1] + 0.2], hedef: [PASTA[0], 0, PASTA[1]], aci: 78, yum: 0.9, renk: '#ffb060', guc: 1.6 * k * f, r: 5 });
    if (oda > 0) R.isik.push({ p: [22.4, 2.5, 15], hedef: [23, 0, 14.6], aci: 44, yum: 0.9, renk: '#ffcf96', guc: 1.8 * oda, r: 6 }, { p: [28.2, 2.5, 15], hedef: [27.6, 0, 14.6], aci: 44, yum: 0.9, renk: '#ffcf96', guc: 1.8 * oda, r: 6 });
  };

  // --- BAR: çilek sosu (patlama u = 3)
  const PATLA = 3.0;
  const bar = (u, t, R) => {
    const kir = u > PATLA; masada('it_pasta', 104.35, 82.45, 0.78, { e: 0.25 });
    person({ who: kir ? 'palK' : 'pal', x: 103.5, z: 81.35, dir: 's', t, item: u < PATLA + 0.4 ? 'sos' : 'bicak', ang: u < PATLA + 0.4 ? -150 * ss(1.2, 1.8, u) : 8, lift: 0.22, shake: u > 2.0 && u < PATLA + 1.2 ? 0.02 : 0 });
    burst(u, PATLA, 103.3, 0.95, 81.6, 60, SOS, { v: 4.2, up: 2.6, size: 0.7, life: 1.2 }); R.punch = Math.max(R.punch, hit(u, PATLA, 5) * 0.08);
    if (kir) { const k = ss(PATLA, PATLA + 0.2, u); [[103.5, 82.32, 0.36, 0.504], [103.8, 82.74, 0.28, 0.507], [102.25, 82.35, 0.55, 0.034], [105.6, 82.15, 0.42, 0.034]].forEach(([x, z, r, y]) => vFlat('leke0', x - r * k, z - r * 0.7 * k, x + r * k, z + r * 0.7 * k, y, { alpha: true, a: 0.95, tint: [1, 0.8, 0.85] })); }
  };
  const barIsik = (R, soguk) => { los(R, soguk ? [0.13, 0.17, 0.17] : [0.16, 0.12, 0.09], { taban: 0.32, harita: 0.35, oz: 0.5 }); R.isik.push({ p: [103.6, 2.5, 81.2], hedef: [103.6, 0, 82.2], aci: 52, yum: 0.8, renk: soguk ? '#bfe8dc' : '#ffcf92', guc: 2.6, r: 6, golge: 1 }); };

  // --- HOL: AI kapıları birer birer kilitler, biri açık kalır
  const KAPI = [20, 23, 26, 29], KIL = [2.0, 2.45, 2.9], ACILIS = 3.7;
  const hol = (u, t, R) => {
    los(R, [0.08, 0.1, 0.11], { taban: 0.28, oz: 0.4 }); const ac = ss(ACILIS, ACILIS + 0.4, u);
    KAPI.forEach((x, i) => { const son = i === 3, k = son ? ac : u > KIL[i] ? 1 : 0, r = son ? [0.3, 1, 0.4] : [1, 0.16, 0.12]; siyah(x, 12); airlock('kapi', x, 12, son ? ac : 0); yuz('px', x + 0.3, x + 0.7, 1.42, 1.48, 12.98 + 0.03, { tint: k ? r : [0.2, 0.2, 0.2], e: k ? 1.1 : 0.1 }); if (k) { vGlow(x + 0.5, 1.45, 13.1, 0.5, r, 0.4 * k); R.isik.push({ p: [x + 0.5, 1.75, 13.3], hedef: [x + 0.5, 0, 14.2], aci: 48, yum: 0.8, renk: son ? '#7dffa0' : '#ff4030', guc: 3.0 * k, r: 5, golge: son ? 1 : 0 }); } });
    R.isik.push({ p: [26, 2.8, 14.6], hedef: [26, 0, 14.6], aci: 70, yum: 0.9, renk: '#a8d8d0', guc: 1.6, r: 9, golge: 1 });
    const k = glide(u, [[0, 18.6, 14.5, 'e'], [1.7, 23.5, 14.5, 'e'], [2.5, 23.5, 13.6, 'n'], [4.2, 23.5, 13.6, 'n'], [4.7, 23.9, 14.4, 'e'], [7.0, 29.5, 14.4, 'e'], [8.0, 29.5, 13.3, 'n'], [8.6, 29.5, 12.4, 'n']]); if (u < 8.5) person({ who: 'kpt', x: k.x, z: k.z, dir: u > 2.5 && u < 4.2 ? 'n' : k.dir, t }); return k;
  };

  // Yere yatan: başı sağa (1) ya da sola (-1)
  const yatan = (who, x, z, y, t) => { vShadow(x, z, 0.6, 0.5); vBB(`${who}_s0`, x, z, { s: 1.12, y: -0.24, rot: 1.5 * y, e: 0.14 }); };
  const konfeti = (u, omur = 7) => { for (let i = 0; i < 70; i++) { const d = u - hash(i, 1) * 0.5; if (d > 0 && d < omur) vBB('px', 21.2 + hash(i, 2) * 9 + Math.sin(d * 3 + i) * 0.15, 13.4 + hash(i, 3) * 3.6, { y: Math.max(0.04, 1.8 + hash(i, 5) * 0.5 - d * (0.45 + hash(i, 4) * 0.35)), s: 0.55, tint: RENK[i % 5], e: 0.15 }); } };

  const SCENES = [
    // 1 — GÜVENLİK: polisiye
    { id: 'guv', dur: 19, sert: true, card: ['GÜVENLİK OFİSİ · 08.01', 'BİRİNCİ TANIK: GÜVENLİK'], shots: [
      [0, 'ofis', [[0, 25.6, 0.78, 14.3, 9.4, 13, -16], [5.4, 25.5, 0.82, 14.2, 7.4, 11, -8]]],
      [5.4, 'ofis', [[0, 27.75, 0.86, 13.7, 5.6, 7, -12], [8.8, 27.75, 0.9, 13.7, 4.5, 6, -6]]],
      [14.2, 'ofis', [[0, 26.6, 0.98, 14.6, 3.6, 4, 14], [4.8, 26.6, 0.98, 14.6, 2.9, 4, 9]]],
    ],
      draw(lt, t, R) {
        const ac = ss(5.5, 5.9, lt) - ss(13.4, 13.8, lt); ofisIsik(R, ac); jaluzi(); siyah(28, 12); airlock('kapi', 28, 12, ac); esya('sandalye', 22.0, 13.9, 1);
        const p = glide(lt, [[2.6, 20.6, 11.0, 'e'], [5.2, 28.5, 11.0, 'e'], [6.0, 28.5, 13.05, 's'], [12.9, 28.5, 13.05, 's'], [13.4, 28.5, 11.8, 'n']]); if (lt > 2.6 && lt < 13.5) person({ who: 'palK', x: p.x, z: p.z, dir: lt > 6 && lt < 12.9 ? 'w' : p.dir, t, item: 'bicak', ang: 12, lift: 0.05 });
        const g = glide(lt, [[4.4, 25.0, 15.0, 'e'], [5.4, 26.7, 14.0, 'e'], [13.9, 26.6, 14.4, 's']]); person({ who: 'guv', x: g.x, z: g.z, dir: lt < 2.9 ? 's' : lt < 4.4 ? 'n' : lt < 14.0 ? 'e' : 's', t, item: lt > 14 ? 'defter' : null, ang: 4, lift: 0.04 });
        tell('Sessiz bir vardiya.', g.x, g.z, 0.9, 2.6, lt, C.guv, 1.5); tell('Fazla sessiz.', g.x, g.z, 3.4, 4.8, lt, C.guv, 1.5);
        tell('O ne?', g.x, g.z, 6.5, 7.7, lt, C.guv, 1.5); tell('Çilek.', 28.5, 13.05, 8.1, 9.3, lt, C.pal, 1.6); tell('...Çilek kim?', g.x, g.z, 9.9, 11.3, lt, C.guv, 1.5); tell('Kaptana söyleme.', 28.5, 13.05, 11.5, 13.1, lt, C.pal, 1.6);
        tell('Maktulün adı Çilek.', g.x, g.z, 15.2, 17.2, lt, C.guv, 1.42); 
      } },

    // 2 — DOKTOR: korku
    { id: 'dok', dur: 18, sert: true, card: ['REVİR · 08.02', 'İKİNCİ TANIK: DOKTOR'], shots: [
      [0, 'cam', [[0, 26.2, 0.86, 16.4, 11, 5, 8], [5.6, 26.1, 0.86, 16.2, 8.2, 5, 3]]],
      [5.6, 'cam', [[0, 25.9, 0.9, 16, 6.6, 4, 0], [8.0, 25.9, 0.92, 16, 5.0, 4, 0]]],
      [13.6, 'cam', [[0, 26.3, 0.9, 16.4, 6.8, 5, 6], [4.4, 26.4, 0.9, 16.4, 6.0, 5, 3]]],
    ],
      draw(lt, t, R) {
        const k = lt < 1.2 ? 0.25 : lt > 16.9 ? 0 : (Math.sin(t * 31) > 0.86 || (lt < 1.7 && Math.floor(lt * 17) % 3)) ? 0.45 : 1; camIsik(R, k); cam();
        const b = lt < 5.6 ? 0 : lt < 13.4 ? Math.pow(Math.max(0, Math.sin((lt - 5.6) * 1.9)), 2) : 1; golge(t, b, ss(14.6, 16.2, lt));
        const m = glide(lt, [[0.6, 31.0, 17.4, 'w'], [3.2, 28.1, 17.3, 'w'], [14.9, 28.1, 17.3, 'w'], [16.6, 28.7, 17.7, 'e']]); person({ who: 'mahsul', x: m.x, z: m.z, dir: lt < 3.4 ? 'w' : lt < 13.8 ? 'n' : lt < 14.8 ? 's' : 'n', t, item: 'olcer', ang: 0, lift: 0.05, shake: lt > 14.6 && lt < 17 ? 0.02 : 0 });
        tell('Kaç kişilik?', 24.9, CZ, 6.1, 7.5, lt, GOLGE, 1.5); tell('Kırk.', 26.9, CZ, 8.0, 9.2, lt, GOLGE, 1.5); tell('...Sığmaz.', 24.9, CZ, 9.9, 11.2, lt, GOLGE, 1.5); tell('Sıkıştırırız.', 26.9, CZ, 11.7, 13.3, lt, GOLGE, 1.5);
        tell('...Kırk mı?', m.x, m.z, 13.7, 15.0, lt, C.mah, 1.42); tell('Kim var orada?', 26.4, CZ, 15.4, 16.8, lt, GOLGE, 1.6);
      } },

    // 3 — YAPAY ZEKÂ: soğuk kameralar
    { id: 'ai', dur: 20, sert: true, kamera: [[0, 'KAMERA 1 · KÖPRÜ'], [5.6, 'KAMERA 2 · BAR'], [9.8, 'KAMERA 3 · KORİDOR']], card: ['BÜTÜN KAMERALAR · 08.03', 'ÜÇÜNCÜ TANIK: YAPAY ZEKÂ'],
      radio: [[3.7, 5.5, 'YAPAY ZEKÂ', 'Nedenini araştırıyorum.', C.ai], [7.5, 9.7, 'YAPAY ZEKÂ', 'Kırmızı sıvı. Bıçak. Palyaço.', C.ai], [10.2, 12.8, 'YAPAY ZEKÂ', 'Suikast ihtimali: %94. Kapılar kilitleniyor.', C.ai], [14.6, 17.2, 'YAPAY ZEKÂ', 'Tek güvenli oda açık. Rica ederim.', C.ai]], shots: [
      [0, 'kopru', [[0, 79.0, 0.6, 72.4, 9.4, 38, 10], [5.6, 79.0, 0.6, 72.4, 8.8, 38, 8]]],
      [5.6, 'bar', [[0, 103.6, 0.6, 82.0, 7.6, 36, -10], [4.2, 103.6, 0.6, 82.0, 7.0, 36, -8]]],
      [9.8, 'hol', [[0, 24.9, 0.4, 13.9, 14.5, 30, 6], [4.6, 25.1, 0.4, 13.9, 13.4, 30, 3], [7.4, 28.6, 0.5, 13.7, 9.4, 28, 0], [10.2, 29.0, 0.5, 13.7, 8.4, 28, 0]]],
    ],
      draw(lt, t, R) {
        R.tint = [0.8, 1.02, 0.99]; hud('TEHDİT  %' + (lt < 5.6 ? 2 : lt < 7.4 ? 31 : lt < 10 ? 78 : 94), lt < 5.6 ? '#7fe07f' : '#ff5a50');
        if (lt < 5.6) {
          los(R, [0.14, 0.18, 0.19], { taban: 0.32, harita: 0.4, oz: 0.5 }); R.isik.push({ p: [79.4, 2.7, 71.6], hedef: [79.4, 0, 72.8], aci: 60, yum: 0.8, renk: '#c8f0e4', guc: 2.4, r: 7, golge: 1 });
          person({ who: 'kpt', x: 79.4, z: 72.6, dir: lt < 1.4 ? 'w' : lt < 2.4 ? 'e' : 's', t }); const a = glide(lt, [[0.7, 77.9, 72.7, 'w'], [2.0, 73.4, 72.9, 'w']]), b = glide(lt, [[1.6, 81.0, 72.9, 'e'], [2.9, 86.2, 73.2, 'e']]); if (lt < 2) person({ who: 'hop', x: a.x, z: a.z, dir: lt < 0.7 ? 'e' : 'w', t }); if (lt < 2.9) person({ who: 'c4', x: b.x, z: b.z, dir: lt < 1.6 ? 'w' : 'e', t });
          tell('Bugün herkes benden kaçıyor.', 79.4, 72.6, 1.7, 3.6, lt, C.kpt, 1.5);
        } else if (lt < 9.8) { barIsik(R, 1); bar(lt - 5.6 + 1.9, t, R); } else { const u = lt - 9.8, k = hol(u, t, R); tell('...Kilitli.', k.x, k.z, 3.1, 4.4, u, C.kpt, 1.5); }
      } },

    // 4 — PALYAÇO: sıcak ışık
    { id: 'pal', dur: 25, sert: true, card: ['BAR · 08.01', 'DÖRDÜNCÜ TANIK: PALYAÇO'], shots: [
      [0, 'bar', [[0, 103.7, 0.9, 81.8, 5.4, 16, 6], [6.4, 103.6, 0.95, 81.8, 4.2, 14, 0]]],
      [6.4, 'salon', [[0, 24.7, 0.92, 14.9, 5.4, 11, -12], [8.2, 24.7, 0.96, 14.9, 4.2, 9, -6]]],
      [14.6, 'salon', [[0, 25.0, 0.84, 14.5, 9.0, 14, 8], [2.2, 25.0, 0.84, 14.5, 8.4, 13, 6]]], [16.8, 'salon', [[0, 25.1, 0.94, 14.7, 5.6, 9, 10], [8.2, 24.9, 0.96, 14.8, 4.3, 8, 3]]],
    ],
      draw(lt, t, R) {
        if (lt < 6.4) { barIsik(R, 0); bar(lt, t, R); tell('Azıcık çilek...', 103.5, 81.35, 0.7, 2.3, lt, C.pal, 1.6); tell('Yeni yıkatmıştım.', 103.5, 81.35, 4.4, 6.1, lt, C.pal, 1.6); return; }
        const n = lt < 14.6 ? Math.floor(lerp(14, 40, ss(11.6, 14.0, lt))) : 40; mumIsik(R, t, 0.45 + 0.55 * n / 40); siyah(28, 12); airlock('kapi', 28, 12, 0); sus(t); pasta(t, n);
        const u = lt - 6.4; if (u > 8.2) davetli(t); else person({ who: 'hop', x: 26.9, z: 14.3, dir: 'w', t, hat: 0 });
        person({ who: 'palK', x: PX, z: 14.7, dir: u < 8.2 ? 'e' : 's', t, item: u < 8.2 ? 'bicak' : null, ang: -20 - 70 * Math.pow(Math.max(0, Math.sin(u * 1.9)), 2), lift: 0.12 }); person({ who: 'galen', x: 25.85, z: 14.7, dir: u < 8.2 ? 'w' : 's', t });
        tell('Kaç kişilik?', 25.85, 14.7, 0.5, 1.8, u, C.gal || '#e8e4d8', 1.5); tell('Kırk.', PX, 14.7, 2.0, 3.2, u, C.pal, 1.6); tell('...Sığmaz.', 25.85, 14.7, 3.5, 4.8, u, '#e8e4d8', 1.5); tell('Sıkıştırırız.', PX, 14.7, 5.0, 6.5, u, C.pal, 1.6);
        tell('Kaptan gelmezse?', 26.9, 14.3, 9.0, 10.8, u, C.hop, 1.5); tell('Gelir.', PX, 14.7, 11.6, 12.9, u, C.pal, 1.6); tell('Kimse doğum gününde yalnız kalmaz.', PX, 14.7, 13.6, 16.4, u, C.pal, 1.6);
      } },

    // 5 — BASKIN: üç film aynı kapıdan girer
    { id: 'baskin', dur: 12.4, sert: true, card: ['TOPLANTI ODASI · 08.05', 'HEP BERABER'], shots: [
      [0, 'salon', [[0, 25.4, 0.86, 14.6, 7.2, 11, 8], [4.6, 26.2, 0.86, 14.4, 6.6, 10, 4]]], [4.6, 'salon', [[0, 27.2, 0.88, 13.8, 6.4, 7, -14], [2.7, 27.3, 0.9, 13.8, 5.4, 7, -10]]], [7.3, 'salon', [[0, 26.2, 0.86, 14.4, 8.8, 12, 0], [5, 26.2, 0.86, 14.4, 8.0, 12, 0]]],
    ],
      draw(lt, t, R) {
        const mum = 1 - ss(1.7, 1.9, lt), ac = ss(4.7, 5.1, lt), SUR = 7.3, u = lt - SUR, kaos = u > 0 && u < 3.4, cak = kaos ? Math.pow(Math.max(0, Math.sin(u * 13) * Math.sin(u * 5.1 + 1)), 0.6) : 0;
        mumIsik(R, t, mum, mum); if (mum < 0.5) { R.amb = [0.028, 0.034, 0.06]; R.taban = 0.05 + 0.3 * cak; } if (ac < 0.05) siyah(28, 12); airlock('kapi', 28, 12, ac);
        if (ac > 0) R.isik.push({ p: [28.5, 1.5, 8.8], hedef: [28.0, 0.1, 15.0], aci: 26, yum: 0.4, renk: '#dfeaff', guc: 13 * ac * (u > 3.5 ? 0 : 1), r: 15, golge: 1, huzme: 0.35 });
        if (kaos) { R.isik.push({ p: [27.2, 1.0, 14.4], hedef: [25, 0.6, 14.2], aci: 85, yum: 0.9, renk: '#8fc8ff', guc: 7 * cak, r: 8, golge: 1 }, { p: [24.4, 1.4, 15.4], hedef: [26, 0.6, 14], aci: 85, yum: 0.9, renk: '#ff5040', guc: 5 * Math.max(0, Math.sin(u * 9)), r: 8 }); R.shake = 0.03 * (1 - u / 3.4); }
        sus(t); if (u < 1.6) pasta(t, 40, mum > 0.5); const dev = (i) => kaos && u > 0.8 + i * 0.22;
        DAVET.forEach(([who, x, z, d], i) => { if (dev(i)) return yatan(who, x, z + 0.3, i % 2 ? 1 : -1, t); const D = lt < 2.2 ? d : u > 0 ? 'e' : 's'; if (u < 3.4) { person({ who, x, z, dir: D, t, hat: 0, shake: kaos ? 0.04 : 0 }); sapka(who, i, x, z, D); } if (mum < 0.5 && u < 0 && Math.sin(t * 1.7 + i * 2.3) > -0.93) gozler(who, x, z); });
        person({ who: 'palK', x: PX, z: 14.7, dir: lt < 2 ? 's' : 'e', t, item: 'bicak', ang: 8, shake: kaos ? 0.05 : 0 }); if (mum < 0.5 && u < 0) gozler('palK', PX, 14.7);
        const k = glide(lt, [[4.4, 28.5, 10.4, 's'], [6.2, 28.5, 12.75, 's'], [7.3, 28.3, 13.7, 's']]); if (lt > 4.7) person({ who: 'kpt', x: k.x, z: k.z, dir: 's', t, shake: kaos ? 0.03 : 0 });
        if (u > 0.2) { const g = glide(u, [[0.2, 28.5, 11.6, 's'], [0.7, 27.4, 13.6, 'w'], [1.6, 26.0, 14.6, 'w']]), m = glide(u, [[0.5, 28.6, 11.4, 's'], [1.1, 29.3, 13.9, 's'], [2.0, 28.4, 14.8, 'w']]); person({ who: 'guv', x: g.x, z: g.z, dir: g.dir, t, item: 'cop', ang: 40 + 50 * Math.sin(u * 14), lift: 0.12 }); person({ who: 'mahsul', x: m.x, z: m.z, dir: m.dir, t, item: 'kasik', ang: 0, lift: 0.12 }); }
        for (const [a, x, z] of [[0.7, 26.4, 14.4], [1.2, 25.6, 14.8], [1.9, 24.6, 14.9], [2.6, 23.4, 14.8]]) { if (u > a && u < a + 0.4) vBB('fx_sparks' + Math.floor(t * 14) % 8, x, z, { y: 0.4, s: 1.1, e: 1, alpha: true }); burst(u, a, x, 0.7, z, 18, SPARK, { v: 3.4, life: 0.8 }); }
        if (u > 0) konfeti(u); R.flash = hit(lt, SUR, 6) * 0.2; R.punch = hit(lt, SUR, 4) * 0.1; if (u > 3.4) { R.kara = 1; R.isik.length = 0; }
        tell('Işığı kapat.', PX, 14.7, 0.5, 1.7, lt, C.pal, 1.6); tell('Kaptan girince, hep beraber.', PX, 14.7, 2.2, 4.1, lt, C.pal, 1.6); tell('...Burada da kimse yok.', 28.4, 13.2, 5.6, 7.2, lt, C.kpt, 1.5);
        tell('SÜRPRİZ!', 24.4, 14.0, 0.05, 1.6, u, '#ffffff', 1.75); tell('KIMILDAMA!', 27.4, 13.6, 0.5, 1.9, u, C.guv, 1.6); tell('HAZIR!', 29.0, 14.6, 1.2, 2.5, u, C.mah, 1.6);
      } },

    // 6 — IŞIK YANAR: ayakta yalnız kaptan var
    { id: 'isik', dur: 15.6, sert: true, card: ['', ''], shots: [
      [0, 'salon', [[0, 25.8, 0.5, 14.7, 9.0, 27, 0], [4.0, 25.8, 0.55, 14.7, 7.8, 24, 0]]], [4.0, 'salon', [[0, 25.7, 0.66, 14.8, 6.4, 14, -8], [5.0, 25.7, 0.68, 14.8, 5.6, 13, -5]]], [9.0, 'salon', [[0, 26.2, 0.94, 14.6, 3.6, 7, 8], [3.6, 26.2, 0.94, 14.6, 3.2, 7, 5]]], [12.6, 'salon', [[0, 25.6, 0.62, 14.8, 5.8, 14, -6], [3, 25.6, 0.62, 14.8, 5.4, 14, -4]]],
    ],
      draw(lt, t, R) {
        const k = lt < 0.5 ? (Math.floor(lt * 14) % 2 ? 0.9 : 0.06) : 1; los(R, [0.18 * k, 0.16 * k, 0.145 * k], { taban: 0.05 + 0.45 * k, oz: 0.55 });
        R.isik.push({ p: [26.2, 2.7, 14.6], hedef: [26.2, 0, 14.6], aci: 30, yum: 0.7, renk: '#fff0d4', guc: 3.8 * k, r: 6, golge: 1, huzme: 0.12 }, { p: [22.6, 2.6, 14.8], hedef: [22.6, 0, 14.8], aci: 50, yum: 0.9, renk: '#ffdcb0', guc: 2.8 * k, r: 6.5 }, { p: [29.0, 2.6, 14.8], hedef: [29, 0, 14.8], aci: 50, yum: 0.9, renk: '#ffdcb0', guc: 2.8 * k, r: 6.5 });
        siyah(28, 12); airlock('kapi', 28, 12, 1); sus(t); konfeti(lt + 2.6, 60); serili(t); yatan('palK', PX + 0.3, 16.3, 1, t); yatan('guv', 27.9, 16.2, -1, t); yatan('mahsul', 29.1, 14.9, 1, t); vFlat('leke0', 24.6, 15.1, 25.5, 15.8, 0.506, { alpha: true, a: 0.95 }); ezik();
        person({ who: 'kpt', x: 26.2, z: 14.9, dir: lt < 1.6 ? 's' : lt < 2.4 ? 'w' : lt < 3.2 ? 'e' : lt > 9 && lt < 13 ? 's' : 'w', t, item: lt > 9.2 ? 'eldiven' : null, ang: 0, lift: 0.16 });
        tell('...İyi ki doğdunuz.', PX + 0.3, 16.3, 2.6, 4.4, lt, C.pal, 0.7); tell('Doğum günüm yarın.', 26.2, 14.9, 4.9, 6.6, lt, C.kpt, 1.5); tell('O zaman sürpriz oldu.', PX + 0.3, 16.3, 7.1, 8.9, lt, C.pal, 0.7);
        tell('Yalıtkan eldiven.', 26.2, 14.9, 9.4, 10.8, lt, C.kpt, 1.46); tell('Ne işime yarayacak?', 26.2, 14.9, 11.0, 12.5, lt, C.kpt, 1.46); tell('Belli olmaz.', PX + 0.3, 16.3, 13.1, 14.6, lt, C.pal, 0.7);
      } },

    // 7 — ÇİLEK
    { id: 'cilek', dur: 7.6, sert: true, card: ['', ''], shots: [[0, 'salon', [[0, 25, 0.84, 14.9, 5.2, 9, 10], [3.6, 25, 0.9, 14.9, 4.2, 8, 6], [7.6, 25, 0.92, 14.9, 3.7, 8, 4]]]],
      draw(lt, t, R) {
        los(R, [0.1, 0.09, 0.09], { taban: 0.34, oz: 0.4 }); R.isik.push({ p: [25, 2.6, 15.6], hedef: [25, 0, 14.9], aci: 36, yum: 0.6, renk: '#ffdca8', guc: 3.4, r: 6, golge: 1, huzme: 0.3 }, { p: [21.6, 1.6, 16.6], hedef: [24, 0.8, 14.6], aci: 46, renk: '#5f82cc', guc: 1.6, r: 6 });
        siyah(28, 12); airlock('kapi', 28, 12, 1); sus(t); konfeti(20, 60); vFlat('leke0', 24.6, 15.1, 25.5, 15.8, 0.506, { alpha: true, a: 0.95 }); ezik();
        person({ who: 'guv', x: 25.85, z: 14.72, dir: lt < 1.4 || lt > 4.2 ? 'w' : 's', t }); person({ who: 'palK', x: 24.05, z: 14.72, dir: lt < 1.0 ? 's' : 'e', t });
        tell('Çilek.', 25.85, 14.72, 1.8, 3.1, lt, C.guv, 1.5); tell('...Tutuklusun.', 25.85, 14.72, 5.0, 6.8, lt, C.guv, 1.5);
      } },
    { id: 'son', dur: 0, card: ['', ''], shots: [[0, 'salon', [[0, 25, 0.8, 14.8, 7, 14, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  function serili(t) { DAVET.forEach(([who, x, z], i) => yatan(who, x, z + 0.3, i % 2 ? 1 : -1, t)); }
  function ezik() { masada('it_pasta', PASTA[0] - 0.05, PASTA[1], 0.85, { rot: 0.45, e: 0.12 }); }
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  const film = M.bitir(SCENES, { kapak: 27.5, nota: BES_SES, kart: ({ t, g, u, W, H, txt }) => {
    const s = SCENES.findLast((q) => t >= q.t0) || SCENES[0], lt = t - s.t0;
    if (s.kamera) {                                           // güvenlik kamerası çerçevesi
      const ad = s.kamera.findLast(([a]) => lt >= a), kes = lt - ad[0]; g.globalAlpha = 0.16; g.fillStyle = '#041412'; for (let y = 0; y < H; y += 4 * u) g.fillRect(0, y, W, 1.6 * u);
      g.globalAlpha = 0.85; g.strokeStyle = '#c8fff0'; g.lineWidth = 2 * u; for (const [x, y, a, b] of [[40, 122, 1, 1], [1240, 122, -1, 1], [40, 644, 1, -1], [1240, 644, -1, -1]]) { const X = x > 600 ? W - (1280 - x) * u : x * u; g.beginPath(); g.moveTo(X + 34 * u * a, y * u); g.lineTo(X, y * u); g.lineTo(X, (y + 34 * b) * u); g.stroke(); }
      g.globalAlpha = 1; const ust = lt < 3 && kes === lt ? 0.27 : 0.15; txt(ad[1], 0.05, ust, 18, '#c8fff0', 700, 'left'); if (Math.floor(t * 2) % 2) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(W * 0.04, H * ust, 6 * u, 0, 7); g.fill(); }
      if (kes < 0.16) { for (let i = 0; i < 60; i++) { g.globalAlpha = 0.6; g.fillStyle = i % 2 ? '#c8fff0' : '#0a1816'; g.fillRect(hash(i, t) * W, hash(i, t + 1) * H, hash(i, 3) * 260 * u, 5 * u); } g.globalAlpha = 1; }
    }
    if (s.id === 'son') {
      g.fillStyle = '#07070d'; g.globalAlpha = 1; g.fillRect(0, 0, W, H); const e = 1 - ss(s.dur - 0.9, s.dur - 0.2, lt);
      txt('AYNI BEŞ DAKİKA', 0.5, 0.22, 52, '#ffffff', 900, 'center', ss(0.1, 0.5, lt) * e); txt('OLAY TUTANAĞI', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(0.5, 0.9, lt) * e);
      [['Tanık', '3'], ['Ölü', 'Yok'], ['Kırk kişi', 'Davetli'], ['Kaptanın yaşı', 'Otuz dokuz'], ['Çilek', 'Gözaltında']].forEach(([a, b], i) => { const k = ss(0.9 + i * 0.6, 1.2 + i * 0.6, lt) * e, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#ffd86b' : '#ffffff', 700, 'left', k); });
    }
  } });
  return { ...film, SCENES };
};
