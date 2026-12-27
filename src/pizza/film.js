'use strict';
/* Son Pizza: istasyona gelen tek pizza dört aileyi birbirine düşürür. Kamera kutudan ayrılmaz; herkes mafya filmi oynar, kimse gülmez.
   Mely her sahnenin arkasında yer siler, kimse ona bakmaz; ayakta kalan da pizzayı düşüren de odur (kendi sildiği zemin).
   Galen'in masasında herkes aynı yana oturur (Son Yemek düzeni). Kavga çizgi film gibidir: yara ve kan yok, yalnız domates sosu.
   Motor: src/film25/motor.js, kargo ve reaktör odası: src/film25/ucleme.js, bar bu filmin setidir, ses: src/pizza/sound.js */
const FILM = async () => {
  const DUR = 156, TZ = 14, OZ = 13.78, MX = 26.05;             // masanın karesi, oturanların hizası, kutunun yeri
  const bar = { rgn: [13, 40, 6, 26], cut: 19, saydam: 0.35, empty: true, kis: 0.95, hale: 0.5, build: { x: 17, z: 11, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [],
    rows: ['###################', '#.................#', '#.................#', '#.................#', '#.................#', '#.................#', '#.................#', '#.................#', '###################'] },
    table: [22, 23, 24, 25, 26, 27, 28, 29].map((x) => [x, TZ, `tb_wood_${x === 22 ? 4 : x === 29 ? 8 : 12}`]), boost: [[MX, 14.9, 5.6, '#ffb060', 1.15], [21.4, 13.2, 3, '#ff5a40', 0.35], [30.6, 13.4, 3, '#ff9a50', 0.3]] };
  const uc = UC_SEC('kargo', 'muh');
  const SETS = { bar, kargo: { ...uc.kargo, boost: [[40.4, 57.2, 4.6, '#ffc07a', 1.2]], kis: 0.8 }, muh: { ...uc.muh, table: [[22, 15, 'tb_reinf_4'], [23, 15, 'tb_reinf_12'], [24, 15, 'tb_reinf_8']], boost: [[23.5, 15.6, 5, '#ffc07a', 0.9], [27, 12.4, 6, '#ffe07a', 0.4]] } };
  const ITEMS = { ...UC_ITEMS, levye: { n: 'it_levye', g: [6, 24], ax: 45, s: 0.85 }, testere: { n: 'it_testere', g: [27, 19], ax: -90, s: 0.8 }, aski: { n: 'it_askiS', g: [17, 18], ax: 0, s: 1.25 }, kalkan: { n: 'it_kalkan', g: [16, 16], ax: 0, s: 1.15 },
    zippo: { n: 'it_zippo', g: [15.5, 17], ax: 0, s: 0.62 }, zippoY: { n: 'it_zippoY', g: [15.5, 17], ax: 0, s: 0.62, e: 0.5 }, dilim: { n: 'it_dilim', g: [10, 17], ax: 90, s: 0.72 }, zarf: { n: 'it_kagit', g: [16, 20], ax: 0, s: 0.7 } };
  const M = await MOTOR25({ assets: PZ_ASSETS, SETS, ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, glide, burst, SPARK, person, yuz, esya } = M;
  const { C: C0, kristal, vurus } = UCLEME(M), C = { ...C0, gal: '#f0e2c0', riot: '#ff9a7a' };
  const rad = Math.PI / 180, SOS = [[0.85, 0.25, 0.06], [0.95, 0.75, 0.3], [0.35, 0.6, 0.15]];
  let KART = null;

  // --- KUTU: tepsi eg açısıyla arkaya yükselir (oyunun 3/4 bakışı), açık kapak dik durur. rot: kendi düzleminde döner
  const kutu = (x, y, z, o = {}) => {
    const s = o.s || 0.86, eg = (o.eg ?? 46) * rad, r = o.rot || 0, cr = Math.cos(r), sr = Math.sin(r), hb = 21 / 64 * s, Y = y + hb * Math.sin(eg), n = [0, Math.cos(eg), Math.sin(eg)];
    const yer = (u, v, w = 0) => { const a = u * cr - v * sr, b = u * sr + v * cr; return [x + a, Y + b * Math.sin(eg) + w * n[1], z - b * Math.cos(eg) + w * n[2]]; };
    const levha = (ad, w, h, cy, up, q = {}) => vYuzey(ad, [yer(-w, cy + h, up), yer(w, cy + h, up), yer(w, cy - h, up), yer(-w, cy - h, up)], { e: 0.22, n, ...q });
    if (o.golge !== 0) vFlat('blob', x - 0.52 * s, z - 0.3 * s, x + 0.52 * s, z + 0.34 * s, y + 0.006, { alpha: true, a: 0.6 });
    if (o.acik) {
      levha('kutuA', 15 / 32 * s, hb, 0, 0, { crop: [0, 11, 30, 32], e: 0.12, tint: [0.78, 0.76, 0.72] });
      const A = yer(-15 / 32 * s, hb), B = yer(15 / 32 * s, hb), k = 11 / 32 * s * 1.2; vYuzey('kutuA', [[A[0], A[1] + k, A[2]], [B[0], B[1] + k, B[2]], B, A], { crop: [0, 0, 30, 11], e: 0.12, tint: [0.78, 0.76, 0.72], n: [0, 0, 1] });
      if (o.pizza) levha(o.pizza, 12 / 32 * s, 7.5 / 32 * s, 0, 0.02, { e: 0.2, tint: [0.88, 0.86, 0.84] });
    } else levha('kutuK', 15 / 32 * s, hb, 0, 0, { e: 0.12, tint: [0.8, 0.78, 0.76] });
    if (o.isi) vGlow(x, Y + 0.05, z + 0.08, 0.8 * s, [1, 0.8, 0.3], 0.2 * o.isi);
  };
  const tasi = (p, t, isi = 0) => kutu(p.x + (p.dir === 'w' ? -0.34 : p.dir === 'e' ? 0.34 : 0), 0.4, p.z + 0.07, { eg: 62, s: 0.72, golge: 0, isi });
  // Yerde yatan: a baş yönü (0 yukarı), k başını kaldırma
  const yatan = (who, x, z, a, k = 0) => {
    const c = Math.cos(a), s = Math.sin(a), w = 0.56, h = 0.62, q = (u, v) => [x + u * c + v * s, 0.05 + Math.max(0, v / h + 0.1) * 0.42 * k, z + u * s - v * c]; vFlat('blob', x - 0.62, z - 0.5, x + 0.62, z + 0.5, 0.03, { alpha: true, a: 0.5 });
    for (const [n, dy] of [[`${who}_s0`, 0], [`${who}h_s`, 0.006]]) if (M.VPOS[n]) vYuzey(n, [q(-w, h), q(w, h), q(w, -h), q(-w, -h)].map(([X, Y, Z]) => [X, Y + dy, Z]), { e: 0.2, n: [0, 1, 0.2] });
  };
  // Vurulan: t0'da havalanır, L sonra yere serilir
  const ucan = (who, a, b, u, t0, ac, o = {}) => { const L = o.L || 1.0, d = u - t0; if (d >= L) { yatan(who, b[0], b[1], ac, o.bas); return; } const k = d / L, x = lerp(a[0], b[0], k), z = lerp(a[1], b[1], k), y = Math.sin(k * Math.PI) * (o.h || 0.9) + 0.1; vShadow(x, z, 0.32, 0.4); vBB(`${who}_s0`, x, z, { y, s: 1.12, rot: (b[0] > a[0] ? -1 : 1) * k * (o.don || 5), e: 0.2 }); };
  const isikla = (lt, a, R, g = 1) => { R.shake = Math.max(R.shake, hit(lt, a, 7) * 0.06 * g); R.punch = Math.max(R.punch, hit(lt, a, 6) * 0.1 * g); };
  const duman = (x, y, z, t, k = 1) => { for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; vBB('fx_smoke' + i % 4, x + Math.sin(u * 4 + i) * 0.07 + u * 0.06, z, { y: y + u * 0.95, s: (0.1 + u * 0.42) * k, a: 0.3 * (1 - u), alpha: true, tint: [0.8, 0.8, 0.86] }); } };
  // Mely: paspas yerde sağa sola gider. Kimse bakmaz
  const siler = (x, z, dir, t, dur = 0) => { const k = dur ? 0 : Math.sin(t * 5.2); person({ who: 'mely', x, z, dir, t, item: 'paspas', ang: dur ? 176 : 162 + k * 16, lift: 0.02, thrust: 0.12 + (dur ? 0 : k * 0.07) }); };
  const islak = (x0, x1, z, a = 1) => { if (x1 - x0 < 0.1) return; vFlat('px', x0, z - 0.24, x1, z + 0.3, 0.028, { alpha: true, a: 0.07 * a, tint: [0.55, 0.75, 1], e: 0.5 }); for (let x = x0 + 0.3; x < x1; x += 0.6) vFlat('halo', x - 0.45, z - 0.16, x + 0.45, z + 0.22, 0.031, { alpha: true, a: 0.3 * a, tint: [0.8, 0.88, 1], e: 0.7 }); };
  const los = (R, k = 1) => { R.amb = [0.27 * k, 0.215 * k, 0.21 * k]; R.tint = [1.1, 0.98, 0.84]; };

  // --- MASA ---
  const YER = { kar: 22.95, nova: 23.98, del: 25.01, galen: MX, mahsul: 27.08, guv: 28.11, riot: 29.14 };
  const otur = (who, t, o = {}) => { const x = YER[who]; vShadow(x, 13.72, 0.34, 0.5); vBB('tabure', x, 13.7, { s: 1, e: 0.16 }); if (!o.bos) person({ who, x, z: OZ, dir: o.dir || 's', t, y: 0.2625, noShadow: true, item: o.item, ang: o.ang ?? 0, lift: o.lift, thrust: o.thrust, shake: o.shake }); };
  const dekor = (t, L = 1) => { yuz('tabela', 19.2, 21.9, 0.28, 1.36, 12.02, { e: 0.35 * L }); esya('ickiM', 31.6, 12.6, 1.25); ['si0', 'si1', 'si2', 'si3'].forEach((n, i) => vBB(n, 22.25 + i * 0.2, TZ + 0.24, { s: 0.5, y: 0.503, e: 0.15 })); if (L) vGlow(MX, 2.9, 14.4, 1.2, [1, 0.7, 0.35], 0.2 * L); };
  const bardak = () => [['ic_galen', YER.galen + 0.44], ['ic_kar', YER.kar + 0.4], ['ic_kar', YER.guv + 0.42]].forEach(([n, x]) => vBB(n, x, TZ + 0.3, { s: 0.55, y: 0.503, e: 0.25 }));
  const tut = (who, s, a, b, lt, col) => tell(s, YER[who], OZ, a, b, lt, col, 1.78);

  // Kavgadan sonra herkesin yattığı yer: [x, z, baş yönü]
  const YAT = { guv: [29.6, 16.6, 1.2], kar: [21.3, 16.9, -1.0], mahsul: [22.8, 17.4, -0.5], riot: [28.3, 17.45, 0.7], del: [24.35, 17.35, 0.25], nova: [26.6, 16.85, 1.45] };
  const yatanlar = (bas = 0) => { for (const k in YAT) yatan(k, ...YAT[k], bas * (0.8 + 0.2 * hash(YAT[k][0], 1))); };

  // Kutunun kavgadaki yolu: [an, x, y, z, dönüş]; yukarı çıkışlar kavislidir
  const YOL = [[0, 28.11, 0.503, 14.5, 0], [12.4, 28.11, 0.503, 14.5, 0], [14.0, 23.7, 0.503, 14.5, -6.283], [15.2, 23.7, 0.503, 14.5, -6.283], [17.2, 26.5, 0.75, 16.0, 0, 0.9], [19.2, 25.4, 0.8, 15.9, 6.283, 0.8], [23.0, MX, 0.503, 14.5, 18.85, 1.75], [40, MX, 0.503, 14.5, 18.85]];
  const kutuYeri = (f) => { let i = 0; while (i < YOL.length - 2 && YOL[i + 1][0] <= f) i++; const a = YOL[i], b = YOL[i + 1], k = clamp((f - a[0]) / (b[0] - a[0])), e = b[5] ? k : 1 - (1 - k) ** 2; return { x: lerp(a[1], b[1], e), y: lerp(a[2], b[2], e) + (b[5] ? Math.sin(k * Math.PI) * b[5] : 0), z: lerp(a[3], b[3], e), rot: lerp(a[4], b[4], e), hava: !!b[5] && k < 1 }; };
  const SIL = { nova: ['anahtar', 7.8], kar: ['testere', 8.4], mahsul: ['aski', 9.0], del: ['levye', 9.6], riot: ['kalkan', 9.6], guv: ['cop', 9.6] };

  const SCENES = [
    // 1 — KARGO: bu kutuyu görmedin
    { id: 'kargo', dur: 20, card: ['KARGO · 20.00', 'SON PİZZA'], shots: [
      [0, 'kargo', [[0, 40.0, 0.7, 53.0, 6.6, 24, 3], [4.6, 40.3, 0.74, 57.0, 5.8, 21, 0]]],
      [4.6, 'kargo', [[0, 40.5, 0.8, 57.2, 5.0, 17, 0], [3.2, 40.6, 0.8, 57.2, 4.6, 16, 0]]],
      [7.8, 'kargo', [[0, 41.3, 0.78, 57.3, 6.8, 18, 3], [7.4, 41.3, 0.8, 57.4, 6.1, 17, 0]]],
      [15.2, 'kargo', [[0, 41.6, 0.8, 57.4, 5.4, 16, -2], [2.5, 41.8, 0.8, 57.4, 5.4, 16, 0], [4.6, 44.6, 0.8, 57.4, 6.4, 17, 0]]],
    ],
      draw(lt, t, R) {
        los(R, 0.95); const z = Math.min(57.35, 50.4 + lt * 1.52), dur = z >= 57.35, KX = 40.95, KZ = 57.35;
        for (let q = 50; q < 62; q++) vFlat(`bant_s${dur ? 0 : Math.floor(t * 10) % 4}`, 39, q, 40, q + 1, 0.05); vGlow(39.7, 2.3, 57.2, 0.9, [1, 0.75, 0.4], 0.24);
        if (lt < 15.4) kutu(39.5, 0.06, z, {}); siler(lt < 15 ? 42.6 - lt * 0.05 : lerp(41.85, 44.9, ss(15, 18.5, lt)), 54.7, lt < 15 ? 'w' : 'e', t);
        person({ who: 'kar', x: KX, z: KZ, dir: lt < 7.8 ? 'w' : 'e', t, item: lt > 9.6 && lt < 14 ? 'defter' : null, ang: 4, thrust: 0.05, shake: lt > 12.4 && lt < 15 ? 0.012 : 0 });
        const al = lt > 15.4; if (al && lt < 16.0) tasi({ x: lerp(KX, 42.1, ss(15.4, 16.0, lt)), z: KZ, dir: lt < 15.7 ? 'e' : 'w' }, t);
        const n = glide(lt, [[7.4, 47.6, 57.4, 'w'], [9.0, 42.3, 57.4, 'w'], [17.6, 42.3, 57.4, 'w'], [20, 45.4, 57.4, 'e']]), d = glide(lt, [[7.8, 48.8, 58.1, 'w'], [9.6, 43.15, 58.0, 'w'], [17.7, 43.15, 58.0, 'w'], [20, 46.4, 58.0, 'e']]);
        if (lt > 7.4) { person({ who: 'nova', x: n.x, z: n.z, dir: n.dir, t }); if (lt >= 16.0) tasi(n, t); const v = Math.max(hit(lt, 12.3, 6), hit(lt, 12.9, 6)); person({ who: 'del', x: d.x, z: d.z, dir: d.dir, t, item: 'levye', ang: 22 + v * 46, lift: 0.04 }); }
        tell('Mutfak kapandı.', KX, KZ, 4.7, 6.1, lt, C.kar); tell('Bu sonuncusu.', KX, KZ, 6.3, 7.7, lt, C.kar); tell('Güzel kutu.', n.x, n.z, 9.1, 10.4, lt, C.nova); tell('İmza lazım.', KX, KZ, 10.6, 11.9, lt, C.kar); tell('...İmza lazım değil.', KX, KZ, 13.5, 15.2, lt, C.kar); tell('Bu kutuyu görmedin.', n.x, n.z, 16.1, 17.6, lt, C.nova); tell('Ne kutusu?', KX, KZ, 17.9, 19.6, lt, C.kar);
      } },

    // 2 — MÜHENDİSLİK: reaktörde ısıtılan pizza
    { id: 'muh', dur: 26, card: ['MÜHENDİSLİK · 20.40', 'SICAK TUTUN'], shots: [
      [0, 'muh', [[0, 25.6, 0.8, 15.3, 9.2, 21, -3], [3.6, 25.2, 0.8, 15.3, 7.8, 20, 0]]], [3.6, 'muh', [[0, 24.4, 0.8, 15.5, 5.4, 19, 0], [5.4, 24.8, 0.8, 15.4, 5.0, 18, 0]]], [9.0, 'muh', [[0, 26.2, 0.86, 14.4, 5.6, 14, -3], [6.6, 26.3, 0.9, 14.3, 4.4, 12, 0]]],
      [15.6, 'muh', [[0, 26.2, 0.8, 15.4, 7.0, 19, 0], [4.4, 26.9, 0.72, 15.6, 6.2, 20, 0]]], [20.0, 'muh', [[0, 26.4, 0.85, 15.6, 5.2, 16, 0], [6, 26.2, 0.86, 15.6, 4.7, 15, 0]]],
    ],
      draw(lt, t, R) {
        los(R, 1.1); const yak = ss(9.6, 15.0, lt) * (1 - ss(16.2, 17.2, lt)); kristal(t, 0.06 + 0.14 * yak, R); siler(lt < 9.6 ? 23.1 - lt * 0.06 : 24.6 + (lt - 9.6) * 0.03, 14.35, lt < 9.6 ? 'w' : 'e', t);
        [[28.7, 14.6], [28.75, 15.5], [28.7, 16.4], [28.75, 17.2]].forEach(([x, z], i) => esya('kum', x, z, 0.92, { e: 0.12 })); esya('sandikT', 29.6, 15.0, 0.9); esya('sandik', 29.6, 16.6, 0.9); esya('sandikT', 20.2, 14.6, 0.95);
        const n = glide(lt, [[0, 25.45, 15.7, 'w'], [8.9, 25.45, 15.7, 'w'], [9.8, 26.2, 14.5, 'n'], [15.9, 26.2, 14.5, 'n'], [17.0, 25.6, 15.7, 'w'], [17.7, 25.6, 15.7, 'e']]), d = glide(lt, [[0, 27.85, 15.7, 'e'], [5.2, 27.85, 15.7, 'w'], [17.4, 27.85, 15.7, 'w'], [17.5, 27.85, 15.7, 'e'], [19.6, 27.85, 15.7, 'e'], [20.4, 27.45, 15.7, 'w']]), el = lt > 8.9, isi = ss(10, 15, lt);
        if (!el) kutu(23.5, 0.503, 15.5, { isi }); else { const kz = n.dir === 'n' ? 14.3 : n.z + 0.07; kutu(n.x + (n.dir === 'n' ? 0.42 : n.dir === 'e' ? 0.34 : -0.34), 0.42, kz, { eg: 62, s: 0.72, golge: 0, isi }); }
        person({ who: 'nova', x: n.x, z: n.z, dir: n.dir, t, shake: lt > 17.4 && lt < 18.2 ? 0.012 : 0 }); const zarf = lt > 20.2; person({ who: 'del', x: d.x, z: d.z, dir: d.dir, t, item: zarf ? 'zarf' : 'levye', ang: zarf ? 0 : lt > 17.4 ? 62 : 24, lift: zarf ? 0.1 : 0.02 });
        if (lt > 18.0 && !zarf) { const x = lerp(30.2, 28.15, 1 - (1 - ss(18.0, 19.2, lt)) ** 2); vFlat('zarf', x - 0.2, 16.02, x + 0.2, 16.42, 0.046, { e: 0.3 }); }
        tell('Kimse gelmiyor.', d.x, d.z, 1.6, 3.2, lt, C.del); tell('Soğuyor.', n.x, n.z, 4.0, 5.3, lt, C.nova); tell('Reaktör sıcak.', d.x, d.z, 5.6, 7.1, lt, C.del); tell('...Dahiyane.', n.x, n.z, 7.3, 8.7, lt, C.nova); tell('Ne kadar kalsın?', d.x, d.z, 11.0, 12.5, lt, C.del); tell('Ötene kadar.', n.x, n.z, 12.8, 14.3, lt, C.nova);
        tell('"Galen konuşmak istiyor."', d.x, d.z, 20.8, 23.0, lt, C.del); tell('...Takımını giy.', n.x, n.z, 23.4, 25.4, lt, C.nova);
      } },

    // 3 — GALEN'İN MASASI: dört aile, sekiz dilim
    { id: 'masa', dur: 30, card: ['BAR · 21.00', 'DÖRT AİLE'], shots: [
      [0, 'bar', [[0, MX, 0.9, 14.2, 12.2, 13, 0], [5.4, MX, 0.92, 14.2, 9.6, 13, 0]]], [5.4, 'bar', [[0, MX, 1.0, 14.1, 4.8, 13, 0], [7.4, MX, 1.02, 14.1, 4.0, 12, 0]]], [12.8, 'bar', [[0, 27.4, 1.0, 14.1, 4.0, 13, 0], [2.6, 27.3, 1.02, 14.1, 3.7, 13, 0]]],
      [15.4, 'bar', [[0, 24.4, 1.08, 14.0, 3.4, 11, 0], [1.6, 24.4, 1.08, 14.0, 3.2, 11, 0]]], [17.0, 'bar', [[0, 28.6, 1.08, 14.0, 3.4, 11, 0], [1.6, 28.6, 1.08, 14.0, 3.2, 11, 0]]], [18.6, 'bar', [[0, 27.08, 1.1, 14.0, 2.7, 10, 0], [1.6, 27.08, 1.1, 14.0, 2.5, 10, 0]]],
      [20.2, 'bar', [[0, MX, 1.06, 14.1, 3.2, 11, 0], [4.2, MX, 1.08, 14.1, 2.7, 10, 0]]], [24.4, 'bar', [[0, MX, 0.9, 14.2, 6.0, 14, 0], [5.6, MX, 0.86, 14.2, 7.6, 15, 0]]],
    ],
      draw(lt, t, R) {
        los(R); dekor(t); siler(20.4 + lt * 0.34, 12.6, 'e', t); const bak = lt > 24.6, yon = (w) => (bak && w !== 'mahsul' && w !== 'galen' ? (YER[w] < YER.mahsul ? 'e' : 'w') : 's');
        for (const w in YER) otur(w, t, { dir: yon(w), shake: w === 'mahsul' && lt > 24.6 ? 0.01 : 0 }); bardak(); kutu(MX, 0.503, 14.5, { isi: 0.6 + 0.2 * Math.sin(t * 2) }); duman(MX + 0.14, 1.02, 13.9, t);
        tut('galen', 'Sekiz dilim.', 5.8, 7.2, lt, C.gal); tut('galen', 'Dört aile.', 7.5, 8.9, lt, C.gal); tut('galen', 'Matematik bizden yana.', 9.3, 11.5, lt, C.gal); tut('mahsul', 'Ben sebzeli istemiştim.', 13.1, 15.2, lt, C.mah); tut('galen', '...Kim söyledi', 20.8, 22.2, lt, C.gal); tut('galen', 'sebzeli olduğunu?', 22.3, 24.3, lt, C.gal); tut('mahsul', '...', 25.6, 27.0, lt, C.mah);
      } },

    // 4 — İHANET: caz hiç bozulmaz
    { id: 'kavga', dur: 32, sert: true, card: ['', ''], shots: [
      [0, 'bar', [[0, MX, 0.9, 14.2, 7.6, 15, 0], [3.4, MX, 0.95, 14.2, 5.2, 13, 0]]], [3.4, 'bar', [[0, MX, 1.06, 14.0, 3.0, 11, 0], [2.0, MX, 1.06, 14.0, 2.8, 11, 0]]], [5.4, 'bar', [[0, 26.6, 0.88, 14.2, 7.0, 15, 0], [2.4, 26.8, 0.88, 14.2, 6.2, 15, 0]]],
      [7.8, 'bar', [[0, 23.98, 0.98, 14.0, 2.9, 10, 0], [0.6, 23.98, 1.0, 14.0, 2.7, 10, 0]]], [8.4, 'bar', [[0, 22.95, 0.98, 14.0, 2.9, 10, 0], [0.6, 22.95, 1.0, 14.0, 2.7, 10, 0]]], [9.0, 'bar', [[0, 27.08, 1.04, 14.0, 3.1, 10, 0], [0.6, 27.08, 1.05, 14.0, 2.9, 10, 0]]], [9.6, 'bar', [[0, 28.6, 0.98, 14.0, 3.6, 10, 0], [0.8, 28.6, 1.0, 14.0, 3.4, 10, 0]]],
      [10.4, 'bar', [[0, MX, 1.04, 14.1, 3.4, 11, 0], [1.6, MX, 1.04, 14.1, 3.2, 11, 0]]], [12.0, 'bar', [[0, 27, 0.8, 15, 8, 17, 0]]], [25.8, 'bar', [[0, MX, 0.95, 14.3, 5.0, 13, 0], [2.4, MX, 1.0, 14.2, 4.0, 12, 0]]], [28.4, 'bar', [[0, MX, 0.8, 14.8, 6.4, 18, 0], [3.6, MX, 0.5, 15.9, 9.4, 30, 0]]],
    ],
      draw(lt, t, R) {
        const f = lt - 0.6, kor = lt > 1.0 && lt < 5.4, kirp = lt < 1 && lt > 0.45 && Math.floor(lt * 14) % 2; los(R); dekor(t, kor ? 0 : 1); if (kor) { R.amb = [0.05, 0.045, 0.06]; R.tint = [0.24, 0.2, 0.24]; } else if (kirp) R.tint = [0.5, 0.45, 0.42];
        const B = lt < 3 ? { x: MX, y: 0.503, z: 14.5, rot: 0 } : kutuYeri(f); kutu(B.x, B.y, B.z, { rot: B.rot, golge: B.hava ? 0 : 1, isi: kor ? 0.9 : 0.6 }); if (B.hava) vShadow(B.x, B.z, 0.4, 0.4); bardak();
        siler(clamp(30.6 - lt * 0.32, 20.6, 31), 12.6, 'w', t);   // kavga boyunca arkada, istifini bozmaz
        // Galen
        const TB = 27.6, dustu = f > TB, ate = lt > 3.3 && lt < 6.0; if (!dustu) otur('galen', t, { item: ate ? 'zippoY' : null, lift: 0.26, thrust: -0.12 }); else { vShadow(MX, 13.72, 0.34); const k = clamp((f - TB) / 0.75); if (k < 1) vBB('galen_s0', MX + k * 0.3, OZ - 0.1, { y: 0.26 - k * 0.9, s: 1.12, rot: -k * 1.4, e: 0.2 }); }
        duman(dustu ? MX + 0.3 : MX + 0.14, dustu ? 0.55 : 1.02, 13.9, t); if (ate) { vGlow(MX - 0.14, 1.12, 14.05, 0.6 + Math.sin(t * 23) * 0.03, [1, 0.65, 0.25], 0.5); vGlow(MX, 1.0, 14.1, 1.3, [1, 0.55, 0.2], 0.2); }
        // Oturanlar silaha davranır, sonra masanın üstünden atlar
        const cek = (w) => { const [it, a] = SIL[w]; return lt > a + 0.08 ? it : null; }, AT = { nova: 11.5, guv: 11.5, kar: 12.9, mahsul: 13.6, riot: 15.6, del: 17.3 }, IN = { nova: [27.2, 15.75], guv: [28.35, 15.7], kar: [23.2, 15.7], mahsul: [24.7, 15.7], riot: [26.75, 16.0], del: [25.2, 16.05] };
        const otu = (w) => otur(w, t, { bos: kor && 0, dir: lt > 5.4 && lt < 7.8 ? (YER[w] < YER.guv ? 'e' : 's') : 's', item: cek(w), ang: it2(w), lift: 0.12, thrust: 0.02 }), it2 = (w) => ({ kalkan: 0, aski: 0, testere: 24, cop: 30, levye: 24, anahtar: 24 })[SIL[w][0]];
        const atla = (w) => { const k = clamp((f - AT[w]) / 0.9), a = IN[w]; vShadow(YER[w], 13.72, 0.34, 0.5); vBB('tabure', YER[w], 13.7, { s: 1, e: 0.16 }); return { x: lerp(YER[w], a[0], k), z: lerp(OZ, a[1], k), y: k < 1 ? 0.26 * (1 - k) + Math.sin(k * Math.PI) * 1.15 : 0, k }; };
        const sav = (a, g = -50, v = 104) => (f < a - 0.7 ? 26 : f < a - 0.18 ? lerp(26, g, ss(a - 0.7, a - 0.18, f)) : f < a ? lerp(g, v, (f - a + 0.18) / 0.18) : lerp(v, 40, ss(a, a + 0.8, f)));
        const DUS = { guv: 12.4, kar: 15.2, mahsul: 17.4, riot: 19.2, del: 22.0, nova: 25.0 };
        for (const w of ['kar', 'nova', 'del', 'mahsul', 'guv', 'riot']) {
          if (f < AT[w]) { otu(w); continue; } const p = atla(w), a = IN[w]; let x = p.x, z = p.z, dir = a[0] > YER[w] ? 'e' : 'w', ang = 26, o = {};
          if (f >= DUS[w]) { ucan(w, w === 'nova' ? [MX, 15.35] : [x, z], YAT[w], f, DUS[w], YAT[w][2], { h: 0.8 + hash(DUS[w], 2) * 0.5, don: 4 + hash(DUS[w], 3) * 3 }); continue; }
          if (w === 'nova') { dir = f < 13.4 ? 'e' : 'w'; ang = f < 14 ? sav(12.4) : sav(22.0); if (f > 19.4) x = lerp(27.2, 26.3, ss(19.6, 20.6, f)); if (f > 23.4) { x = lerp(26.3, MX, ss(23.4, 24.2, f)); z = lerp(15.75, 15.35, ss(23.4, 24.2, f)); dir = 'n'; ang = 20; } }
          else if (w === 'guv') { dir = 'w'; ang = 60; } else if (w === 'kar') { dir = 'e'; ang = 60; o.lift = 0.1; } else if (w === 'mahsul') { dir = f < 15.9 ? 'w' : 'e'; ang = f < 15.9 ? sav(15.2, -40, 96) : 30; } else if (w === 'riot') { dir = f > 18.4 ? 'w' : 'w'; ang = 0; o.thrust = 0.05 + 0.22 * hit(f, 17.2, 4); x -= 0.75 * ss(17.0, 17.4, f) * (1 - ss(17.6, 18.2, f)); } else { dir = 'e'; ang = sav(19.2); }
          if (p.k < 1) person({ who: w, x, z, y: p.y, dir, t, item: SIL[w][0], ang: w === 'riot' ? 0 : -20, noShadow: true }); else person({ who: w, x, z, dir, t, item: SIL[w][0], ang, ...o, trail: null });
        }
        for (const [a, x, y] of [[12.4, 28.0, 0.7], [15.2, 23.6, 0.6], [17.2, 26.3, 0.8], [17.4, 25.0, 0.6], [19.2, 25.9, 0.7], [22.0, 25.6, 0.7], [25.0, MX, 1.15], [27.6, MX, 1.15]]) { vurus(f, a, x, y, a > 27 ? 14 : 16.1, 1.0); burst(f, a, x, y, 15.9, 14, SPARK, { v: 2.4, up: 1.7, g: 3, life: 0.9, e: 0.9, size: 0.3 }); isikla(f, a, R); }
        // Riot'un kalkanı ve bir tabure havaya savrulur, geç düşer
        const kal = (n, a, b, x0, x1, z0, z1, y1, h, s, son) => { if (f < a) return; const k = clamp((f - a) / (b - a)); if (k < 1) vBB(n, lerp(x0, x1, k), lerp(z0, z1, k), { y: lerp(0.6, y1, k) + Math.sin(k * Math.PI) * h, s, rot: k * 21, e: 0.2 }); else son(f - b); };
        kal('it_kalkan', 19.2, 25.0, 26.5, MX, 16, 15.4, 1.3, 3.4, 1.15, (d) => { const k = clamp(d / 0.8); vBB('it_kalkan', MX + 3.0 * k, 15.4 - 0.1 * k, { y: lerp(1.3, -0.42, k * k), s: 1.15, rot: 7.78 * k, e: 0.15 }); });
        kal('tabure', 22.0, 27.6, 25.4, MX, 16, 13.95, 1.25, 3.2, 1, (d) => { const k = clamp(d / 0.5); if (k < 1) vBB('tabure', MX + 0.5 * k, 13.7 - 0.6 * k, { y: lerp(1.25, 0, k * k), s: 1, rot: 2 * k, e: 0.15 }); else esya('tabure', MX + 0.5, 13.1, 1); });
        if (lt > 12.0 && lt < 25.8) { const kx = clamp(B.x, 24.4, 27.6); R.cam = { tx: lerp(kx, 26, 0.35), ty: 0.72 + Math.max(0, B.y - 0.5) * 0.52, tz: 15.2, dist: lerp(7.4, 6.2, ss(13, 24, lt)) + Math.max(0, B.y - 0.9) * 0.7, tilt: 15 * rad, yaw: Math.sin(lt * 0.5) * 5 * rad, roll: Math.sin(lt * 0.8) * 1.6 * rad }; }
        tut('galen', '...Işık.', 3.8, 5.2, lt, C.gal); tut('del', 'Kutu kımıldadı.', 5.7, 7.1, lt, C.del); tut('guv', 'Delil.', 6.6, 7.75, lt, C.guv); tut('galen', 'Masada silah olmaz.', 10.5, 12.0, lt, C.gal); tell('Nova... biz aileyiz.', IN.del[0], IN.del[1], 20.6, 22.5, lt, C.del); tell('Sekiz dilim. Tek kişi.', 26.2, 15.7, 23.0, 25.0, lt, C.nova); tut('galen', 'Amatörler.', 26.2, 27.9, lt, C.gal);
      } },

    // 5 — SESSİZLİK: kova sesi
    { id: 'sessiz', dur: 18, card: ['', ''], shots: [
      [0, 'bar', [[0, MX, 0.4, 16.3, 9.8, 32, 0], [4.4, MX, 0.4, 16.2, 9.0, 31, 0]]], [4.4, 'bar', [[0, 23.2, 0.5, 16.0, 7.0, 25, 0], [5.4, 24.4, 0.5, 16.0, 6.4, 24, 0]]], [9.8, 'bar', [[0, 24.9, 0.66, 15.6, 5.6, 18, 0], [3.4, 25.3, 0.76, 15.2, 4.6, 15, 0]]], [13.2, 'bar', [[0, 25.6, 0.86, 14.9, 3.6, 13, 0], [4.8, 25.6, 0.88, 14.9, 2.9, 12, 0]]],
    ],
      draw(lt, t, R) {
        los(R); dekor(t); taburler(); yatanlar(); kutu(MX, 0.503, 14.5, { isi: 0.6 + 0.25 * Math.sin(t * 2) }); duman(MX + 0.3, 0.55, 13.6, t); bardak();
        const x = lt < 4.4 ? 18.4 + ss(2.6, 4.4, lt) * 1.8 : lerp(20.2, 25.0, clamp((lt - 4.4) / 7.4)), dur = lt > 11.8; if (lt > 2.6) { esya('kova', Math.min(23.6, x - 0.95), 15.55, 0.9); siler(x, 15.5, 'e', t, dur); islak(19.4, x + 0.3, 15.75); } if (lt > 8.2) esya('levha', 22.3, 15.95, 1.35, { e: 0.3 });
        tell('...', 25.0, 15.5, 13.8, 15.4, lt, C.mely); if (lt > 15.2) vGlow(MX, 0.8, 14.7, 1.1, [1, 0.8, 0.4], 0.16 * ss(15.2, 17.4, lt));
      } },

    // 6 — SON DİLİM
    { id: 'son', dur: 30, sert: true, card: ['', ''], shots: [
      [0, 'bar', [[0, 25.7, 0.78, 14.9, 4.0, 19, 0], [3, 25.7, 0.8, 14.9, 3.5, 18, 0]]], [3.0, 'bar', [[0, 25.4, 1.0, 15.3, 2.8, 9, 0], [2.0, 25.42, 1.02, 15.3, 2.65, 9, 0]]], [5.0, 'bar', [[0, 25.4, 0.82, 15.2, 4.6, 15, 0], [3.2, 25.2, 0.84, 15.2, 4.0, 14, 0]]], [8.2, 'bar', [[0, 25.8, 0.9, 15.4, 6.6, 15, 0]]],
      [13.4, 'bar', [[0, 27.0, 0.4, 15.9, 4.6, 32, 0], [2.4, 27.1, 0.4, 15.9, 4.0, 32, 0]]], [15.8, 'bar', [[0, 26.0, 0.62, 15.8, 8.2, 25, 0], [5.0, 26.0, 0.62, 15.8, 7.4, 24, 0]]], [20.8, 'bar', [[0, 27.0, 0.62, 15.9, 5.4, 20, 0], [9.2, 27.0, 0.62, 15.9, 4.8, 20, 0]]],
    ],
      draw(lt, t, R) {
        const KAY = 8.2, INIS = 13.4, DIN = 12.0, PX = 27.75, PZ = 15.85, u = clamp((lt - KAY) / (INIS - KAY)), ac = lt > 1.6, ucar = lt > KAY + 0.1, bas = ss(9.0, 10.2, lt) * (1 - ss(18.8, 19.6, lt)); los(R, 1 + 0.12 * ss(1.6, 2.4, lt)); dekor(t); taburler(); yatanlar(bas); bardak(); duman(MX + 0.3, 0.55, 13.6, t);
        kutu(MX, 0.503 + (ucar ? hit(lt, KAY + 0.1, 3) * 0.12 : 0), 14.5, { acik: ac, pizza: ac && !ucar ? (lt > 5.4 ? 'pizzaE' : 'pizza') : null, isi: ucar ? 0 : ac ? 0.8 : 0.7, rot: ucar ? 0.16 : 0 }); esya('levha', 22.3, 15.95, 1.35, { e: 0.3 }); islak(19.4, 26.4, 15.75);
        const kov = lt < 21 ? 23.6 : 23.6; esya('kova', kov, 15.55, 0.9);
        // Mely
        const kalk = lt > 20.9, MD = 25.0, dl = lt > 5.4 && lt < KAY + 0.15;
        if (lt < KAY) { const g = lt < 6.6 ? 25.0 : lerp(25.0, 24.7, ss(6.6, 7.2, lt)); person({ who: 'mely', x: g, z: 15.5, dir: 'e', t, item: dl ? 'dilim' : null, ang: lerp(20, -70, ss(6.4, 7.6, lt)), lift: dl ? 0.1 + 0.2 * ss(7.0, 8.0, lt) : 0, thrust: dl ? 0.1 - 0.06 * ss(7.0, 8.0, lt) : 0 }); if (ac) { vGlow(g + 0.24, 0.92, 15.6, 0.62, [1, 0.8, 0.35], 0.24); } yaslan(23.95); }
        else if (!kalk) { const d = (lt - KAY) / 0.95; yaslan(23.95); if (d < 1) { vShadow(24.8, 15.6, 0.4); vBB('mely_e0', lerp(24.7, 24.95, d), 15.6, { y: Math.sin(d * Math.PI) * 0.85, s: 1.12, rot: d * 1.6, e: 0.25 }); } else yatan('mely', 24.95, 15.95, -1.5, bas); }
        else { const x = glide(lt, [[20.9, 24.95, 15.85, 'e'], [21.4, 24.95, 15.6, 'e'], [22.6, 26.95, 15.6, 'e'], [30, 26.95, 15.6, 'e']]), sil = lt > 23.2 && lt < 25.6; person({ who: 'mely', x: x.x, z: x.z, dir: 'e', t, item: 'paspas', ang: sil ? 160 + Math.sin(t * 9) * 20 : 172, lift: 0.02, thrust: 0.14 + (sil ? Math.sin(t * 9) * 0.1 : 0) }); }
        // Dilim ve pizza ağır ağır döner, ters düşer
        const duz = (n, x, z, s, a = 0, al = 1) => { const [w, h] = M.boyut(n), p = w / 64 * s, q = h / 64 * s * 1.35, c = Math.cos(a), v = Math.sin(a), k = (i, j) => [x + i * c - j * v, 0.062, z + i * v + j * c]; vYuzey(n, [k(-p, -q), k(p, -q), k(p, q), k(-p, q)], { e: 0.25, n: [0, 1, 0], a: al, alpha: al < 1 }); };
        const sos = (x, z, r, a0, k, sd = 0) => { if (lt < a0 || k <= 0) return; const g = 0.6 + 0.4 * ss(a0, a0 + 0.2, lt); vFlat('sos' + sd, x - r * g, z - r * g * 0.8, x + r * g, z + r * g * 0.8, 0.036, { alpha: true, a: 0.92 * k, e: 0.08, tint: [0.72, 0.62, 0.6] }); burst(lt, a0, x, 0.1, z, 26, SOS, { v: 2.4, up: 1.9, life: 0.8, size: 0.4 }); };
        if (ucar) {
          const e = clamp((lt - KAY - 0.1) / (DIN - KAY - 0.1)), sil = ss(23.2, 25.4, lt), P = [lerp(MX, PX, u), 0.65 * (1 - u) + 0.08 + Math.sin(u * Math.PI) * 1.5, lerp(14.7, PZ, u)];
          if (e < 1) vBB('dilim', lerp(25.0, 23.4, e), lerp(15.55, 15.8, e), { y: 0.85 * (1 - e) + Math.sin(e * Math.PI) * 1.5, s: 0.85, rot: e * 12.6, e: 0.4 }); else { sos(23.4, 15.85, 0.36, DIN, 1, 2); duz('dilimT', 23.4, 15.85, 0.85, 0.6); }
          if (u < 1) { const c = Math.abs(Math.cos(u * 11)) * 0.9 + 0.1, w = 0.42, b = u * 5, ust = Math.cos(u * 11) > 0, q = (i, j) => [P[0] + (i * Math.cos(b) - j * c * Math.sin(b)), P[1] + 0.2 + (i * Math.sin(b) + j * c * Math.cos(b)), P[2]]; vYuzey(ust ? 'pizzaE' : 'pizzaT', [q(-w, 0.34), q(w, 0.34), q(w, -0.34), q(-w, -0.34)], { e: 0.4, n: [0, 0, 1] }); vGlow(P[0], P[1] + 0.2, P[2] + 0.05, 0.8, [1, 0.8, 0.35], 0.28); vShadow(P[0], P[2], 0.4, 0.4); }
          else { sos(PX, PZ, 0.62, INIS, 1 - sil, 0); if (sil < 1) duz('pizzaT', PX + 0.05 * Math.sin(t * 9) * (sil > 0 ? 1 : 0), PZ, 1.0 * (1 - 0.5 * sil), 0.3 + sil * 2, 1 - ss(0.55, 1, sil)); vGlow(PX, 0.12, PZ, 0.6, [1, 0.85, 0.4], 0.22 * (1 - 0.6 * sil)); if (sil > 0) { islak(26.6, 26.6 + 1.7 * sil, PZ - 0.05); if (sil < 1) burst((lt * 2) % 1, 0, PX - 0.2, 0.08, PZ, 8, [[0.6, 0.8, 1], ...SOS], { v: 1.4, up: 1, life: 0.6, size: 0.3 }); } if (sil >= 1) for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; vBB('fx_sparks' + Math.floor(p * 7), PX - 0.4 + i * 0.4, PZ, { y: 0.05, s: 0.5, e: 1, a: 0.8, alpha: true }); } }
          isikla(lt, INIS, R, 1.2); isikla(lt, KAY + 0.95, R, 0.8);
          if (lt < INIS) R.cam = { tx: lerp(25.7, P[0], ss(KAY, KAY + 1.4, lt)), ty: lerp(0.86, 0.5 + P[1] * 0.62, ss(KAY, KAY + 1.2, lt)), tz: 15.4, dist: 6.6, tilt: 14 * rad, yaw: lerp(0, -5, u) * rad, roll: 0 };
        }
        tell('Sebzeli.', 25.1, 15.5, 3.3, 4.8, lt, C.mely); tell('...Üç saniye kuralı.', MX + 0.2, 13.7, 15.9, 17.7, lt, C.gal, 1.05); tell('Dört oldu.', YAT.nova[0] + 0.5, YAT.nova[1], 18.0, 19.5, lt, C.nova, 0.75);
        const kk = ss(25.8, 26.3, lt); if (kk > 0) KART = kk;
      } },
  ];
  function taburler() { for (const w in YER) if (w !== 'galen') { vShadow(YER[w], 13.72, 0.34, 0.5); vBB('tabure', YER[w], 13.7, { s: 1, e: 0.16 }); } esya('tabure', MX + 0.5, 13.1, 1); vBB('it_kalkan', MX + 3.0, 15.3, { y: -0.42, s: 1.15, rot: 1.5, e: 0.15 }); }
  // Paspas elden bırakılınca masaya yaslı durur
  function yaslan(x) { M.drawItem('paspas', x, 0.52, 15.12, 196, 1); }

  const film = M.bitir(SCENES, { kapak: 46 + 4.6, nota: PZ_SES, kart: ({ txt, g, W, H }) => {
    if (!KART) return; const k = KART; g.fillStyle = `rgba(7,7,13,${0.6 * k})`; g.fillRect(0, 0, W, H); txt('AKŞAM YEMEĞİ TUTANAĞI', 0.5, 0.25, 22, '#ffd86b', 700, 'center', k); [['Pizza', '1', '#ffffff'], ['Dilim', '8', '#ffffff'], ['Yiyen', '0', '#ff5a50'], ['Zemin', 'tertemiz', '#7fe07f']].forEach(([a, b, c], i) => { txt(a, 0.36, 0.38 + i * 0.1, 27, '#ffffff', 700, 'left', k); txt(b, 0.64, 0.38 + i * 0.1, 27, c, 700, 'right', k); });
  } }), cizim = film.render;
  film.render = (t) => { KART = null; cizim(t); };
  return film;
};
