'use strict';
/* Kaptan Ian: kaptan berbere giderken kimliğini unutur, kart köpeğin tasmasına takılır. Kimlik kimdeyse kaptan odur; kimse bunun komik olduğunu düşünmez.
   Aydınlık film: oda ışığı yüksektir, bütün gölgeler tek paralel ışıktan düşer (gun). Ian'layken kamera onun göz hizasında, toplantıda bir devlet töreni gibi simetrik durur.
   Motor: src/film25/motor.js (isik + duz), sprite: tools/extract_ian.py, ses: src/ian/sound.js, havlama: tools/hav.py */
const FILM = async () => {
  const DUR = 116, KX0 = 8, PX = 46.5;                           // koridorun başı, panelin yeri
  const kur = (x, z, floor, core, rows, o = {}) => ({ rgn: [x - 6, x + rows[0].length + 6, z - 6, z + rows.length + 5], tavan: false, empty: true, kis: 0.92, hale: 0.35, table: [], boost: [], build: { x, z, floor, core, props: [], rows }, ...o });
  const ODA = ['        ############', ...Array(3).fill('        #..........#'), '#PPPPPPP##D#########', ...Array(6).fill('#............#      '), '##############      '];   // kapının arkasında gerçek koridor var
  const oda = (table) => { const s = kur(20, 8, 's358', [22, 29, 14, 16, 'halı'], ODA, { cut: 19, table }); s.build.alan = [[29, 38, 9, 11, 's58']]; return s; };
  const TOP = ['##PPP####PPP##', ...Array(10).fill('#............#'), '##############'], MASA = [12, 13, 14, 15].flatMap((z) => [[25, z, 'tb_wood_4'], [26, z, 'tb_wood_8']]);
  const DUVAR = [...Array(50)].map((_, i) => (i && i % 10 > 5 && i < 36 ? 'P' : '#')).join(''), YOL = Array(4).fill('#' + '.'.repeat(49));
  const SETS = {
    oda: oda([[23, 14, 'tb_wood_4'], [24, 14, 'tb_wood_12'], [25, 14, 'tb_wood_8']]), odaS: oda([[21, 13, 'tb_wood_0']]),
    top: kur(19, 8, 's58', [23, 28, 10, 17, 'halı'], TOP, { cut: 19, table: MASA }), topA: kur(19, 8, 's58', [23, 28, 10, 17, 'halı'], TOP.map((r, i) => (i ? r : ' '.repeat(14))), { table: MASA, tavan: true }),
    kor: kur(KX0, 10, 's58', [KX0, 57, 12, 13, 'halı'], [DUVAR, ...YOL]), korT: kur(KX0, 10, 's58', [KX0, 57, 12, 13, 'halı'], [DUVAR, ...YOL, '#'.repeat(50)], { tavan: true }),
    kapi: kur(19, 8, 's58', [23, 28, 9, 12, 'halı'], ['###############', '#.............#', '#.............#', '#.............#', '#.............#', '##PPP#DD#PPP###', ...Array(4).fill('...............')], { saydam: 0.35 }) };
  const ITEMS = { ...UC_ITEMS, kase: { n: 'kase', g: [12, 8], ax: 0, s: 0.62 }, kagit: { n: 'it_kagit', g: [16, 20], ax: 0, s: 0.6 } };
  const M = await MOTOR25({ assets: IAN_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.9 });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, glide, burst, SPARK, person, airlock, yuz, esya } = M;
  const C = { kpt: '#ffd86b', hop: '#8fb4ff', sef: '#ffa04a', rd: '#d0a0ff', hos: '#ff6a5e', ian: '#ffc88a', cmo: '#6fe0d0' }, LAC = [0.42, 0.52, 0.92], KIR = [0.95, 0.34, 0.3];
  const RAD = Math.PI / 180, cam = (R, x, y, z, d, eg, yaw = 0, roll = 0, fov = 22) => { R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov, roll: roll * RAD }; };
  // Gündüz: tek paralel ışık (gölge) + sıcak dolgu. k: genel parlaklık
  const gun = (R, x, z, k = 1, o = {}) => { R.amb = [0.68 * k, 0.7 * k, 0.73 * k]; R.harita = 0.74 * k; R.oz = 0.7 * k; R.taban = 0.5 * k; R.isik.push({ p: [x + (o.ters ? 3 : -3), 4.4, z + (o.ters ? -3 : 3.2)], hedef: [x, 0, z], yon: 1, renk: o.renk || '#fff0d2', guc: 1.5 * k, r: o.r || 9, golge: 1 }); };
  // Ian. o: { sapka, kart, y, rot, s }. Kart tasmadan sarkar
  const ian = (x, z, dir, o = {}) => {
    const y = o.y || 0, s = o.s || 1; if (!o.golgesiz) vShadow(x, z, 0.34 * s, 0.5); vBB(`${o.sapka === 0 ? 'ian' : 'ianK'}_${dir}0`, x, z, { y, s, rot: o.rot || 0, e: 0.16 });
    if (o.kart !== 0 && !o.rot && dir !== 'n') vBB('kimlik', x + (dir === 'e' ? 0.13 : dir === 'w' ? -0.13 : 0) * s, z + 0.07 * (o.ters ? -1 : 1), { y: y + 0.26 * s, s: 0.24 * s, e: 0.3 });
  };
  const koltuk = (x, z, dir = 's', renk = KIR) => { vShadow(x, z, 0.45); vBB('koltuk_' + dir, x, z, { s: 1.15, e: 0.1, tint: renk }); };
  const LED = [];                                               // { x, y, z, txt, col }: kapı ekranları, kart çizer
  const led = (L, x, z, col) => L.forEach((txt, i) => LED.push({ txt, x, y: 0.86 + ((L.length - 1) / 2 - i) * 0.15, z, col })), ekran = (x, z) => yuz('ekran', x - 0.49, x + 0.49, 0.46, 1.22, z, { e: 0.14 });   // oyunun durum ekranı (status_display)
  const tup = (x, z, k = 1) => { yuz(k > 0.5 ? 'tup' : 'tupB', x - 0.42, x + 0.42, 1.18, 1.32, z, { e: k > 0.5 ? 0.5 : 0.1 }); if (k > 0.5) vGlow(x, 1.25, z + 0.03, 0.42, [1, 0.95, 0.8], 0.3); };   // oyunun duvar lambası
  const kisi = (who, x, z, dir, t, o = {}) => person({ who, x, z, dir, t, ...o });

  // --- KAPTAN ODASI
  const odaDekor = (t, kapi, o = {}) => {
    ekran(29.42, 13.02); tup(26, 13.02); tup(32.6, 13.02); for (const x of [30.4, 33.4]) tup(x, 9.02); yuz('afis2', 31.4, 32.16, 0.42, 1.22, 9.02, { e: 0.12 }); esya('bitki10', 34.4, 9.5, 1.0); airlock('kapi', 30, 12, kapi); yuz('afis1', 28.1, 28.86, 0.42, 1.22, 13.02, { e: 0.12 }); yuz('afis2', 31.4, 32.16, 0.42, 1.22, 13.02, { e: 0.12 });
    esya('bitki10', 21.6, 13.4, 1.0); esya('bitki5', 32.3, 14.0, 0.8); if (!o.son) { koltuk(24.5, 13.12); esya('kyatak', 28.3, 13.7, 1.0); vBB('lamba', 23.42, 14.4, { y: 0.503, s: 0.62, e: 0.2 }); vFlat('it_kagit', 24.3, 14.3, 24.8, 14.8, 0.506, { e: 0.1 }); }
  };

  // --- KORİDOR: dekor ve duvardaki panel
  const korDekor = (t, k = 1) => {
    for (let i = 0; i < 5; i++) { const x = KX0 + 2 + i * 10; yuz(i % 2 ? 'afis1' : 'afis2', x + 0.6, x + 1.36, 0.42, 1.22, 11.02, { e: 0.12 }); esya(['bitki1', 'bitki10', 'bitki21', 'bitki5', 'bitki14'][i], x + 3.3, 11.45, 0.95); }
    for (let i = 0; i < 12; i++) tup(KX0 + 2 + i * 4, 11.03, k > 0.9 || (k > 0.7 && i % 2) ? 1 : 0);
    vYuzey('bkapi0', [[KX0 + 1.02, 1.38, 14], [KX0 + 1.02, 1.38, 12], [KX0 + 1.02, 0, 12], [KX0 + 1.02, 0, 14]], { n: [1, 0, 0], e: 0.12 }); vYuzey('bcam0', [[KX0 + 1.03, 1.38, 14], [KX0 + 1.03, 1.38, 12], [KX0 + 1.03, 0, 12], [KX0 + 1.03, 0, 14]], { n: [1, 0, 0], e: 0.2, alpha: true });
  };
  const YON = [['hos', 1.6, 12.4], ['hop', 2.3, 13.0], ['sef', 3.0, 12.2], ['rd', 3.8, 12.9], ['cmo', 4.5, 12.3], ['qm', 5.2, 13.0]];

  // --- TOPLANTI: uzun masa, başta Ian. ters: kamera Ian'ın arkasında
  const SOL = [['sef', 12.7], ['cmo', 13.95], ['qm', 15.2]], SAG = [['hos', 12.7], ['rd', 13.95], ['mahsul', 15.2]];
  const toplanti = (t, o = {}) => {
    const yn = (d) => (o.ters ? { e: 'w', w: 'e', n: 's', s: 'n' }[d] : d);
    if (!o.ters) { yuz('afis1', 25.55, 26.45, 0.36, 1.32, 9.02, { e: 0.14 }); tup(24.6, 9.02); tup(27.4, 9.02); esya('bitki21', 21.0, 9.7, 1.1); esya('bitki21', 31.0, 9.7, 1.1); koltuk(26, 11.5); } else { koltuk(26, 11.5, 'n'); esya('bitki1', 21.2, 18.4, 1); esya('bitki1', 30.8, 18.4, 1); }
    for (const [who, z] of SOL) { vBB('sand_' + yn('e'), 24.28, z - 0.02, { s: 1.05, e: 0.1 }); kisi(who, 24.34, z, yn((o.yon || {})[who] || 'e'), t, { ...(o.ek || {})[who] }); }
    for (const [who, z] of SAG) { vBB('sand_' + yn('w'), 27.72, z - 0.02, { s: 1.05, e: 0.1 }); kisi(who, 27.66, z, yn((o.yon || {})[who] || 'w'), t, { ...(o.ek || {})[who] }); }
    if (!o.hopYok) kisi('hop', 27.25, 11.3, yn(o.hop || 's'), t, { item: 'defter', ang: 4, lift: 0.04 });
    for (const [x, z] of [[25.3, 12.9], [25.3, 14.15], [26.35, 13.1], [26.35, 14.4]]) vFlat('it_kagit', x, z, x + 0.42, z + 0.42, 0.506, { e: 0.08 });
  };

  const SCENES = [
    // 1 — KAPTAN ODASI: kart masada kalır
    { id: 'kart', dur: 18.6, sert: true, card: ['KAPTAN ODASI · 09.00', 'SIRADAN BİR SABAH'], shots: [
      [0, 'oda', [[0, 26.6, 0.8, 13.6, 10.8, 13, 0], [2.6, 26.8, 0.8, 13.6, 10.2, 12, 0], [4.6, 28.1, 0.8, 13.6, 9.0, 11, 0], [6.6, 28.1, 0.8, 13.6, 8.8, 11, 0]]],
      [6.6, 'oda', [[0, 25.1, 0.62, 14.3, 2.9, 18, -8], [2.0, 25.1, 0.62, 14.3, 2.5, 18, -8]]], [8.6, 'oda', [[0, 27.9, 0.78, 13.9, 4.8, 6, -14], [2.8, 27.95, 0.74, 13.9, 4.0, 6, -10]]],
      [11.4, 'oda', [[0, 29.1, 0.84, 13.6, 6.0, 6, -8], [7.2, 28.95, 0.86, 13.6, 5.2, 5, -3]]],
    ],
      draw(lt, t, R) {
        const ac = ss(4.6, 5.0, lt) * (1 - ss(6.3, 6.6, lt)), ac2 = ss(12.7, 13.15, lt), hopta = lt > 8.0; gun(R, 27, 14); odaDekor(t, Math.max(ac, ac2)); if (ac2 > 0.4) led(['HOŞ GELDİNİZ', 'KAPTAN'], 29.42, 13.03, '#7fe07f');
        if (lt < 6.4) { const k = glide(lt, [[0, 24.5, 13.3, 's'], [2.7, 24.5, 13.3, 's'], [3.0, 26.2, 13.3, 'e'], [4.7, 30.5, 13.5, 'e'], [5.0, 30.5, 13.5, 'n'], [5.9, 30.5, 11.2, 'n'], [6.6, 32.6, 10.9, 'e']]); kisi('kpt', k.x, k.z, k.dir, t); }
        const h = lt < 8.6 ? glide(lt, [[0, 27.0, 14.3, 'w'], [4.4, 27.0, 14.3, 'e'], [6.6, 27.0, 14.3, 'w'], [7.4, 26.6, 13.9, 'w']]) : glide(lt, [[8.6, 27.35, 13.95, 'e'], [13.7, 27.35, 13.95, 'e'], [14.5, 28.35, 14.35, 'e'], [18.6, 28.35, 14.35, 'e']]);
        if (!(lt > 6.6 && lt < 8.6 && lt < 7.0)) kisi('hop', h.x, h.z, h.dir, t);
        if (lt < 8.0) vBB('kimlik', 25.18, 14.62, { y: 0.503, s: 0.3 + (lt > 6.6 ? 0.06 : 0), e: 0.35 });
        const i = lt < 11.6 ? { x: 28.3, z: 13.82, dir: lt < 2 ? 's' : lt < 5 ? 'e' : lt < 8.6 ? 'w' : 's' } : glide(lt, [[11.6, 28.3, 14.0, 'e'], [12.6, 29.9, 13.7, 'e'], [13.4, 30.1, 13.6, 'n'], [14.6, 30.1, 13.6, 'w'], [18.6, 30.1, 13.6, 'w']]); if (lt > 13.4 && lt < 14.6) i.dir = 'n';
        ian(i.x, i.z, i.dir, { sapka: 0, kart: lt > 9.7 ? 1 : 0, y: lt < 11.6 ? 0.06 : 0 }); if (lt < 11.6) vBB('kyatakO', 28.3, 13.98, { s: 1.0, y: -0.02, e: 0.14 });
        if (lt > 8.6 && lt < 9.7) vBB('kimlik', lerp(27.62, 28.3, ss(9.1, 9.7, lt)), 14.1, { y: lerp(0.62, 0.32, ss(9.1, 9.7, lt)), s: 0.26, e: 0.35 });
        if (lt > 14.4) { const g = glide(lt, [[14.4, 29.6, 10.4, 'e'], [18, 34.5, 10.4, 'e']]); kisi('mely', g.x, g.z, g.dir, t); }
        tell('Saçımı kestirip geliyorum.', 24.5, 13.3, 0.9, 2.6, lt, C.kpt, 1.5); tell('Bir saat hiçbir şeye dokunmayın.', 26.6, 13.4, 2.9, 4.7, lt, C.kpt, 1.55);
        tell('Kaybolmasın.', 27.35, 13.95, 9.9, 11.2, lt, C.hop, 1.38); tell('...Kaptan.', 28.35, 14.35, 16.4, 18.2, lt, C.hop, 1.5);
      } },

    // 2 — KORİDOR: Ian'ın göz hizası, yalnız botlar
    { id: 'tur', dur: 9.4, sert: true, card: ['ANA KORİDOR · 09.04', 'TEFTİŞ'], shots: [[0, 'kor', [[0, 20, 0.5, 12.6, 3, 4, 0]]]],
      draw(lt, t, R) {
        const x = 15 + lt * 1.55; gun(R, x, 12.5, 0.94); korDekor(t, 0.8); if (lt < 6.6) cam(R, x + 0.35, 0.37, 12.7, 2.65, 3, lerp(-20, -4, lt / 6.6)); else cam(R, x - 1.4, 0.72, 12.3, lerp(6.4, 7.2, (lt - 6.6) / 2.8), 6, 16);
        ['nova', 'c4', 'guv', 'mely', 'galen', 'kar', 'mahsul', 'c7', 'nova', 'qm', 'cmo', 'c4', 'guv', 'mely', 'galen', 'kar', 'c7'].forEach((who, i) => { const X = 13.2 + i * 1.15, k = ss(X - 1.0, X - 0.62, x); kisi(who, X + (1 - k) * (hash(i, 3) - 0.5) * 0.5, 11.75 - (1 - k) * 0.22 * hash(i, 5), k > 0.4 ? 's' : 'ew'[i % 2], t); });
        ian(x, 12.75, 'e');
      } },

    // 3 — TOPLANTI
    { id: 'toplanti', dur: 28.4, sert: true, card: ['TOPLANTI ODASI · 09.10', 'BÜTÇE GÖRÜŞMESİ'], shots: [
      [0, 'top', [[0, 26, 0.86, 13.2, 13.0, 15, 0], [5.0, 26, 0.86, 12.9, 9.8, 13, 0]]], [5.0, 'top', [[0, 24.7, 0.96, 12.8, 4.4, 6, 40], [4.0, 24.6, 1.0, 12.7, 3.6, 6, 36]]],
      [9.0, 'top', [[0, 26, 0.92, 11.6, 4.0, 7, 0], [4.2, 26, 0.92, 11.6, 3.0, 6, 0]]], [13.2, 'topA', [[0, 26, 0.98, 12.4, 6.0, 12, 180], [2.8, 26, 0.98, 12.4, 5.4, 11, 180]]], [16.0, 'top', [[0, 24.5, 0.98, 12.8, 3.6, 5, 34], [2.4, 24.5, 0.98, 12.8, 3.2, 5, 32]]],
      [18.4, 'top', [[0, 27.5, 0.96, 13.3, 4.6, 6, -36], [3.4, 27.5, 0.98, 13.3, 4.0, 6, -32]]], [21.8, 'top', [[0, 26, 0.8, 12.6, 7.4, 17, 0], [6.6, 26, 0.8, 12.5, 5.6, 15, 0]]],
    ],
      draw(lt, t, R) {
        const ters = lt >= 13.2 && lt < 16, yat = lt > 21.8, bak = lt > 10.6 && lt < 13.2; gun(R, 26, 13.4, 0.94, { ters }); 
        const HEP = (d1, d2) => ({ sef: d1, cmo: d1, qm: d1, hos: d2, rd: d2, mahsul: d2 });
        toplanti(t, { ters, hop: ters ? 's' : lt > 23.8 ? 's' : lt > 9 && lt < 13.2 ? 'w' : 's', yon: lt < 5 ? HEP('e', 'w') : ters || (lt > 9 && lt < 13.2) ? HEP('n', 'n') : { rd: lt > 18.8 && lt < 21.8 ? 's' : 'w', mahsul: 'n', cmo: 'e' }, ek: { sef: lt < 16.9 ? { item: 'kagit', ang: 0, lift: 0.08 } : {} } });
        if (!yat) ian(26, 11.62, ters ? 'n' : bak && lt < 11.4 ? 'e' : bak && lt < 11.9 ? 'w' : 's', { y: 0.34, golgesiz: 1, ters });
        else { const k = ss(22.3, 23.0, lt), sal = Math.sin(t * 7) * 0.05 * ss(23, 23.4, lt); if (k < 0.5) ian(26, lerp(11.62, 12.5, ss(21.8, 22.3, lt)), 's', { y: lerp(0.34, 0.5, ss(21.8, 22.2, lt)), golgesiz: 1 }); else ian(26 + sal, 12.9, 'e', { y: 0.06, rot: Math.PI - 0.85 + sal * 2, golgesiz: 1 }); }
        vShadow(26.6, 14.8, 0.14, 0.5); vBB('top', 26.6, 14.8, { y: 0.503, s: 0.5, e: 0.14 });
        tell('Kaptan hazır.', 27.25, 11.3, 2.6, 4.4, lt, C.hop, 1.52); tell('Motor bütçesinin iki katına çıkması şart efendim.', 24.6, 12.7, 5.5, 8.5, lt, C.sef, 1.52);
        tell('Hav.', 26, 11.62, 12.0, 13.1, lt, C.ian, 1.62); tell('...Abartmış olabilirim.', 24.5, 12.7, 16.5, 18.2, lt, C.sef, 1.52);
        tell('On yıldır ilk kez biri itiraz etti.', 27.5, 13.95, 19.0, 21.5, lt, C.rd, 1.5); tell('...Onaylandı.', 27.25, 11.3, 24.2, 25.7, lt, C.hop, 1.52); tell('Cesur bir karar.', 27.6, 12.7, 26.2, 28.0, lt, C.hos, 1.55);
      } },

    // 4 — TOP
    { id: 'top', dur: 24.0, sert: true, card: ['', ''], shots: [[0, 'top', [[0, 26.3, 0.6, 14.4, 5.0, 6, -8], [2.4, 26.3, 0.6, 14.6, 4.2, 5, -4]]], [2.4, 'top', [[0, 26.6, 0.92, 13.4, 6.4, 8, -14], [1.6, 26.6, 0.92, 13.4, 6.0, 8, -12]]], [4.0, 'kor', [[0, 20, 0.6, 12.6, 5, 4, 0]]], [8.4, 'korT', [[0, 34, 0.6, 12.6, 4, 5, 90]]], [11.0, 'kor', [[0, 45.9, 0.72, 12.2, 7.4, 8, 0]]]],
      draw(lt, t, R) {
        if (lt < 4) {
          gun(R, 26, 13.4, 0.94); const d = 1.1, z = lt < d ? lerp(14.8, 16.05, ss(0.1, d, lt)) : 16.05 + (lt - d) * 1.6, y = lt < d ? 0.503 : Math.abs(Math.cos((lt - d) * 5)) * 0.5 * Math.exp(-(lt - d) * 0.8);
          toplanti(t, { hopYok: 0, yon: lt > 1.4 ? { sef: 's', cmo: 's', qm: 's', hos: 's', rd: 's', mahsul: 's' } : {} }); vShadow(26.6, z, 0.14, 0.5); vBB('top', 26.6, z, { y, s: 0.5, e: 0.14, rot: z * 5 });
          const a = ss(1.5, 2.3, lt); if (lt < 2.4) ian(26, lerp(12.6, 14.4, a), 's', { y: 0.5, golgesiz: 1 }); else { const f = ss(2.4, 3.2, lt); ian(26, lerp(14.4, 18.6, f), 's', { y: lerp(0.5, 0, ss(0, 0.6, f)) }); }
          tell('KAPTANI KORUYUN!', 27.4, 12.7, 2.5, 3.95, lt, C.hos, 1.55);
        } else if (lt < 11) {
          const x = 13 + (lt - 4) * 4.55, on = lt >= 8.4, z0 = 12.5; gun(R, x, 12.5, 0.72, { renk: '#e4ecff' }); korDekor(t, 0.6);
          if (on) cam(R, x + 0.4, 0.62, 12.6, 4.4, 5, 82, Math.sin(lt * 6) * 1.2); else cam(R, x - 1.5, 0.66, 12.5, lerp(7.0, 8.0, (lt - 4) / 4.4), 5, lerp(-20, 12, (lt - 4) / 4.4), Math.sin(lt * 5) * 1.0);
          const bx = x + 1.5; vShadow(bx, z0, 0.14, 0.5); vBB('top', bx, z0, { y: Math.abs(Math.sin(lt * 5.2)) * 0.42, s: 0.5, rot: -lt * 9, e: 0.14 }); ian(x, z0, on ? 's' : 'e', { rot: 0, y: Math.abs(Math.sin(lt * 9)) * 0.07 });
          YON.forEach(([who, dx, z], i) => kisi(who, x - dx, z, on ? 's' : 'e', t, { ph: i })); R.shake = 0.006;
        } else {
          const u = lt - 11, AC = 3.0, TAK = 7.6, k = lerp(0.66, 1.04, ss(TAK, TAK + 0.7, u)) - (u > TAK - 0.1 && u < TAK + 0.4 && Math.floor(u * 20) % 2 ? 0.2 : 0); gun(R, PX - 0.5, 12.5, k, { renk: u < TAK ? '#dfe8ff' : '#fff0d2' }); korDekor(t, u > TAK ? 1 : 0.6);
          if (u < 4.2) cam(R, PX - lerp(0.5, 0.1, u / 4.2), 0.5, 11.9, lerp(5.4, 3.6, u / 4.2), 7, lerp(12, 4, u / 4.2)); else if (u < 7.2) cam(R, PX - 0.3, 0.84, 12.0, lerp(5.0, 4.5, (u - 4.2) / 3), 7, -8); else if (u < 9.4) cam(R, PX - 1.2, 0.86, 12.3, lerp(8.8, 9.8, (u - 7.2) / 2.2), 9, 0); else cam(R, PX + 0.05, 0.84, 12.0, lerp(5.0, 4.4, (u - 9.4) / 3.6), 6, 6);
          const bx = glide(u, [[0, PX - 3.4, 12.4, 'e'], [0.9, PX + 0.55, 11.35, 'e']]); vShadow(bx.x, bx.z, 0.14, 0.5); vBB('top', bx.x, bx.z, { y: 0.16 * Math.abs(Math.sin(u * 6)) * (1 - ss(0.6, 1.2, u)), s: 0.5, e: 0.14, rot: -bx.x * 4 });
          const acik = u > AC; yuz(acik ? 'pano1' : 'pano0', PX - 0.42, PX + 0.42, acik ? 0.02 : 0.12, 0.86, 11.03, { e: 0.16 }); if (acik && u < TAK) { const kb = ss(AC, AC + 0.25, u); vFlat('kablo', PX - 0.18, 11.04, PX - 0.02, 11.1 + kb * 0.85, 0.02, { e: 0.3, tint: [1, 0.35, 0.28] }); if (Math.floor(u * 3) % 2) vBB('fx_sparks' + Math.floor(u * 14) % 8, PX - 0.1, 11.98, { y: -0.2, s: 0.55, e: 0.9, alpha: true }); }
          burst(u, AC, PX, 0.4, 11.2, 18, SPARK, { v: 2.4, life: 0.6, size: 0.3 }); burst(u, TAK, PX, 0.4, 11.2, 18, SPARK, { v: 2, life: 0.6, size: 0.3 });
          const g = glide(u, [[0, PX - 5.0, 12.4, 'e'], [1.3, PX - 0.05, 11.75, 'n']]), kz = u > 1.4 && u < AC ? Math.sin(u * 34) * 0.05 : 0; ian(g.x + kz + (u > 4.2 ? -0.75 * ss(4.2, 4.6, u) : 0), g.z + (u > 4.2 ? 0.45 * ss(4.2, 4.6, u) : 0), u < 1.1 ? 'e' : u < 3.3 ? 'n' : u < 4.4 ? 's' : u < 9.4 ? 'e' : u < 11 ? 'e' : 's');
          const s = glide(u, [[0.6, PX - 7, 12.3, 'e'], [2.4, PX - 1.9, 12.2, 'e'], [4.3, PX - 1.9, 12.2, 'e'], [4.9, PX + 0.35, 11.8, 'n'], [9.2, PX + 0.35, 11.8, 'n'], [9.4, PX + 0.5, 11.95, 'w']]); kisi('sef', s.x, s.z, u > 2.4 && u < 4.3 ? 'e' : u > 4.9 && u < 9.2 ? (u > 5.4 && u < 7 ? 's' : 'n') : u > 9.3 ? 'w' : s.dir, t, { item: u > 7.0 && u < 7.7 ? null : null });
          [['hos', -2.7, 12.9], ['hop', -3.5, 12.2], ['rd', -4.3, 12.9], ['cmo', 2.0, 12.3], ['qm', 2.8, 12.8]].forEach(([w, dx, z], i) => { if (dx > 0 && u < 4.2) return; const q = ss(0.4 + i * 0.12, 2.0 + i * 0.15, u); kisi(w, PX + dx - (1 - q) * 6, z, q < 0.98 ? 'e' : dx > 0 ? 'w' : 'e', t); });
          tell('Bu kablo...', s.x, s.z, 5.4, 6.4, u, C.sef, 1.55); tell('Üç aydır bunu arıyorduk.', PX - 0.6, 12.1, 7.9, 9.3, u, C.sef, 1.62); tell('Nereden bildiniz efendim?', PX + 0.3, 11.95, 9.7, 11.3, u, C.sef, 1.58); tell('Hav.', PX - 0.8, 12.2, 11.7, 12.9, u, C.ian, 0.98);
        }
      } },

    // 5 — KAPI: eski kaptan
    { id: 'kapi', dur: 21.6, sert: true, card: ['TOPLANTI ODASI · 10.00', 'BİR SAAT SONRA'], shots: [
      [0, 'kapi', [[0, 26, 0.84, 13.9, 8.4, 3, 0], [4.2, 26, 0.84, 13.9, 7.0, 3, 0]]], [4.2, 'kapi', [[0, 24.95, 0.9, 14.4, 5.4, 3, 4], [5.2, 24.95, 0.92, 14.4, 4.9, 3, 3]]], [9.4, 'kapi', [[0, 26, 0.84, 14.0, 9.4, 3, 0], [3.4, 26, 0.84, 14.0, 8.8, 3, 0]]],
      [12.8, 'top', [[0, 26, 0.84, 13.4, 11.4, 15, 0], [5.0, 26, 0.84, 13.2, 10.2, 14, 0]]], [17.8, 'top', [[0, 26, 0.92, 11.7, 3.6, 6, 0], [1.7, 26, 0.92, 11.7, 3.2, 6, 0]]], [19.5, 'top', [[0, 26, 0.96, 16.7, 3.4, 5, 0], [2.1, 26, 0.98, 16.7, 2.9, 5, 0]]],
    ],
      draw(lt, t, R) {
        if (lt < 12.8) {
          gun(R, 26, 14, 0.94); const red = (lt > 2.2 && lt < 3.3) || (lt > 3.6 && lt < 5.2); yuz('bkapi0', 25, 27, 0, 1.38, 13.86); yuz('bcam0', 25, 27, 0, 1.38, 13.87, { alpha: true }); ekran(24.5, 14.02); tup(27.5, 14.02); for (const x of [23, 29]) tup(x, 9.02); if (red) { led(['YETKİ', 'YOK'], 24.5, 14.03, '#ff5a50'); yuz('bret', 25, 27, 0, 1.38, 13.89, { alpha: true, e: 1 }); }
          koltuk(26, 10.6); ian(26, 10.72, 's', { y: 0.34, golgesiz: 1 }); kisi('hop', 27.2, 10.5, 's', t); kisi('hos', 23.5, 14.45, lt > 4.6 && lt < 12.4 ? 'e' : 's', t); kisi('guv', 27.75, 14.45, lt > 4.6 ? 'w' : 's', t);
          const k = glide(lt, [[0, 32.4, 15.0, 'w'], [1.9, 26.3, 14.7, 'w'], [2.1, 26.2, 14.6, 'n']]), don = lt > 9.0; kisi('kps', k.x, k.z, lt < 1.9 ? 'w' : lt < 4.4 ? 'n' : lt < 7.4 ? 'w' : lt < 8.0 ? 'n' : 'w', t);
          const m = glide(lt, [[4.5, 18.5, 15.4, 'e'], [8.9, 22.7, 15.4, 'e']]), c = glide(lt, [[5, 34, 15.5, 'w'], [8.9, 29.6, 15.5, 'w']]); if (lt > 4.5) { kisi('mely', m.x, m.z, 'e', t); kisi('c4', c.x, c.z, 'w', t); }
          tell('Kaptan benim!', 26.2, 14.6, 4.6, 5.9, lt, C.kpt, 1.5); tell('Kaptan toplantıda.', 23.9, 14.45, 6.0, 7.5, lt, C.hos, 1.6); tell('O bir köpek!', 26.2, 14.6, 7.9, 9.3, lt, C.kpt, 1.5); tell('Sözlerinize dikkat edin.', 23.7, 14.45, 10.8, 12.6, lt, C.hos, 1.55);
        } else {
          const bas = lt > 18.6; gun(R, 26, 13.8, 0.94); toplanti(t, { hop: 's', yon: lt < 17.8 ? { sef: 's', cmo: 's', qm: 's', hos: 's', rd: 's', mahsul: 's' } : {} }); ian(26, 11.62 + (lt > 18.3 && lt < 19.5 ? 0.12 : 0), 's', { y: 0.34 + 0.06 * hit(lt, 18.5, 5), golgesiz: 1 }); kisi('kps', 26, 16.9, lt > 19.4 ? 's' : 'n', t);
        }
      } },

    // 6 — SON
    { id: 'son', dur: 11.0, sert: true, card: ['KAPTAN ODASI · 22.00', 'SIRADAN BİR GECE'], shots: [[0, 'odaS', [[0, 27.3, 0.74, 13.9, 10.0, 10, 0], [2.4, 27.3, 0.74, 13.9, 9.6, 10, 0], [4.6, 26.7, 0.72, 13.9, 8.0, 9, 0]]], [4.6, 'odaS', [[0, 27.25, 0.72, 14.0, 4.6, 6, -4], [6.4, 27.1, 0.66, 14.0, 3.6, 5, -2]]]],
      draw(lt, t, R) {
        const kap = ss(1.3, 1.7, lt) * (1 - ss(3.4, 3.8, lt)); gun(R, 26, 14, 0.82, { renk: '#ffdca8' }); odaDekor(t, kap, { son: 1 }); const nf = Math.sin(t * 1.7) * 0.012; vBB('lamba', 21.5, 13.5, { y: 0.503, s: 0.7, e: 0.2 });
        koltuk(24.6, 13.7); vBB('ianU', 24.6, 13.78, { y: 0.4 + nf, s: 0.92, e: 0.16 }); vBB('kimlik', 24.86, 13.82, { y: 0.45 + nf, s: 0.2, e: 0.3 });
        vShadow(26.8, 14.0, 0.5); vBB('kyatak', 26.8, 13.9, { s: 1.35, e: 0.14 }); kisi('kps', 26.8, 13.98, 's', t, { y: -0.17, rot: Math.PI / 2, noShadow: true }); vBB('kyatakO', 26.8, 14.12, { s: 1.35, y: -0.02, e: 0.14 });
        const h = glide(lt, [[0.8, 33.4, 10.9, 'w'], [1.8, 30.5, 11.0, 's'], [2.7, 30.5, 13.9, 's'], [4.2, 28.15, 14.1, 'w']]); if (lt > 0.8) kisi('hop', h.x, h.z, h.dir, t, { item: 'kase', ang: 0, lift: -0.06 });
        tell('Mama ister misiniz efendim?', 27.9, 14.1, 4.8, 6.8, lt, C.hop, 1.45); tell('...Neli?', 26.55, 13.95, 9.0, 10.7, lt, C.kpt, 0.92);
      } },
    { id: 'defter', dur: 0, sert: true, card: ['', ''], shots: [[0, 'oda', [[0, 26, 0.8, 13.6, 9, 12, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  const film = M.bitir(SCENES, { kapak: 40, nota: IAN_SES, kart: ({ t, g, u, W, H, txt, yer }) => {
    const s = SCENES.findLast((q) => t >= q.t0) || SCENES[0], lt = t - s.t0;
    for (const l of LED.splice(0)) { const p = yer(l.x, l.y, l.z); if (p) txt(l.txt, p[0] / W, p[1] / H, 19, l.col, 900); }
    if (s.id === 'kapi' && lt > 13.3) {                          // oyunun oylama penceresi
      const a = ss(13.3, 13.5, lt), n = Math.min(9, Math.max(0, Math.floor((lt - 14.1) / 0.2))), m = lt > 18.6 ? 1 : 0, w = 420 * u, h = 168 * u, x = W - w - 26 * u, y = H * 0.17; g.save(); g.globalAlpha = a; g.fillStyle = '#1b2430f2'; g.fillRect(x, y, w, h); g.fillStyle = '#3a5a86'; g.fillRect(x, y, w, 34 * u); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `700 ${17 * u}px Verdana,Geneva,sans-serif`; g.fillText('OYLAMA: KAPTAN KİM OLSUN?', x + 14 * u, y + 18 * u);
      [['Ian', n, '#ffc060'], ['Eski kaptan', m, '#9fb4d0']].forEach(([ad, v, c], i) => { const yy = y + (64 + i * 54) * u; g.font = `700 ${17 * u}px Verdana,Geneva,sans-serif`; g.textAlign = 'left'; g.fillStyle = '#e8eef6'; g.fillText(ad, x + 14 * u, yy); g.textAlign = 'right'; g.fillText(String(v), x + w - 14 * u, yy); g.fillStyle = '#0d131b'; g.fillRect(x + 14 * u, yy + 14 * u, w - 28 * u, 12 * u); g.fillStyle = c; g.fillRect(x + 14 * u, yy + 14 * u, (w - 28 * u) * v / 10, 12 * u); }); g.restore();
    }
    if (s.id === 'defter') { g.save(); g.fillStyle = '#0a0a10'; g.fillRect(0, 0, W, H); g.restore(); txt('KAPTANIN SEYİR DEFTERİ', 0.5, 0.42, 22, '#ffd86b', 700, 'center', ss(0.1, 0.4, lt)); txt('"Hav."', 0.5, 0.53, 40, '#ffffff', 900, 'center', ss(0.9, 1.0, lt)); }
  } });
  return { ...film, SCENES };
};
