'use strict';
/* Asistanın Turu: Cemal'in tek işi yatakhanedeki ampulü değiştirmek. Eldiven ararken yaptığı her küçük, kibar hareket istasyonda bir felaketi başlatır; o hiç fark etmez.
   Üçlemenin ilk filmi (sonra: Aynı Beş Dakika, Mekik Çağrıldı). Ortak motor: src/film25/motor.js, ses: src/tur/sound.js */
const FILM = async () => {
  const SETS = {
    // yatakhane: arkada camlı koridor. yatakAcik aynı odanın son hâli: kuzey duvarın soluyla koridorun yarısı yok
    yatak: { rgn: [16, 36, 7, 24], cut: 18, saydam: 0.35, empty: true, build: { x: 20, z: 11, floor: 's12', core: [21, 30, 14, 17, 's358'], props: [],
      rows: ['############', '............', '###PPP##D###', '#..........#', '#..........#', '#..........#', '#..........#', '############'] }, boost: [[24.6, 12.6, 6, '#cfe0ff', 0.9], [29.4, 13.6, 4, '#cfe0ff', 0.6], [25.5, 16.4, 5, '#ffdcb0', 0.28]] },
    yatakAcik: { rgn: [16, 36, 7, 24], cut: 18, empty: true, build: { x: 20, z: 11, floor: 's12', core: [21, 30, 14, 17, 's358'], props: [],
      rows: ['         ###', '        ....', '#      #D###', '#  .  .....#', '# .........#', '#..........#', '#..........#', '############'] }, boost: [[26.4, 15.4, 7.5, '#ffe2b4', 1.25], [29.4, 13, 4, '#cfe0ff', 0.7]] },
    kargo: { rgn: [33, 53, 47, 66], cut: 62, hide: ['39,56', '46,60', '46,61', '46,60:prop', '46,61:prop'], boost: [[43.6, 56.8, 7.5, '#ffe9c4', 0.8]] },
    koridor: { rgn: [54, 84, 82, 99], cut: 95, boost: [[67, 93.2, 7, '#dfe8ff', 0.85], [74, 93.2, 7, '#dfe8ff', 0.95]] },
    // kristal odası: camın arkası çekirdek, önü kumanda; doğu ucu açık (oradan girilir)
    muh: { rgn: [16, 38, 6, 24], cut: 18, saydam: 0.3, empty: true, build: { x: 20, z: 10, floor: 's373', core: [21, 32, 11, 12, 's88'], props: [],
      rows: ['################', '#............###', '#............###', '###PPPPPPPP#####', '#...............', '#...............', '#...............', '#...............', '################'] }, boost: [[26.5, 15.6, 7, '#ffe9c4', 0.95], [27, 12.4, 6, '#ffe07a', 0.9]] },
    sapel: { rgn: [57, 71, 136, 149], cut: 146, hide: [60, 61, 62, 63, 64, 65, 66, 67].flatMap((x) => [141, 142, 143, 144, 145, 146].flatMap((z) => [`${x},${z}`, `${x},${z}:prop`])).concat('68,139', '68,140'), boost: [[64.2, 141.8, 5.5, '#ff8a5a', 0.95]] },
    revir: { rgn: [48, 62, 100, 114], cut: 111, hide: ['50,110', '50,111', '58,110', '58,111'].flatMap((k) => [k, k + ':prop']), wall: [[50, 109]], boost: [[54.4, 109.8, 7.5, '#e8f4ff', 0.6]] },
    kopru: { rgn: [66, 92, 62, 84], cut: 75, hide: [73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83].flatMap((x) => [72, 73, 74].map((z) => `${x},${z}`)).concat('85,71'), table: [[81, 71, 'tb_wood_0']], boost: [[79.5, 71.9, 8.5, '#d8ebff', 0.95]] },
  };
  SETS.sapelKor = { ...SETS.sapel, boost: [] }; SETS.kopruKor = { ...SETS.kopru, boost: [[79.5, 71, 5, '#ff3a30', 0.22]] };
  const ITEMS = {
    ampul: { n: 'it_ampul', g: [15, 17], ax: 0, s: 0.85, e: 0.5 }, yanik: { n: 'it_ampulY', g: [15, 17], ax: 0, s: 0.85 }, muz: { n: 'it_muz', g: [15, 20], ax: 0, s: 0.6 }, kabuk: { n: 'it_kabuk', g: [16, 18], ax: 0, s: 0.62 }, pasta: { n: 'it_pasta', g: [16, 20], ax: 0, s: 0.85 },
    defter: { n: 'it_defter', g: [16, 22], ax: 0, s: 0.62 }, seker: { n: 'it_seker', g: [16, 18], ax: 0, s: 0.56 }, pda: { n: 'it_pda', g: [16, 22], ax: 0, s: 0.6 }, paspas: { n: 'it_paspas', g: [21, 13], ax: -135, s: 1.0 }, cop: { n: 'it_cop', g: [10, 24], ax: 45, s: 0.85, e: 0.6 },
    anahtar: { n: 'it_anahtar', g: [23, 24], ax: -45, s: 0.52 }, fis: { n: 'it_fis', g: [16, 18], ax: 0, s: 0.36 }, olcer: { n: 'it_olcer', g: [16, 20], ax: 0, s: 0.55 }, eldiven: { n: 'it_eldiven', g: [16, 16], ax: 0, s: 0.7 }, kahve: { n: 'it_kahve', g: [15.5, 21], ax: 0, s: 0.6 },
  };
  const DUR = 390;
  const M = await MOTOR25({ assets: TUR_ASSETS, SETS, ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, tell, glide, drawItem, beam, burst, SPARK, person, sip, steam, cup, airlock, yuz, esya, hud } = M;

  const C = { cem: '#e8e4d8', joe: '#ff9a8a', nova: '#ffb23a', del: '#e0d070', mah: '#6fd8ff', cap: '#ffb3b3', mely: '#ffa040', kar: '#d8a060', guv: '#ff5a50', kpt: '#ffd86b', hop: '#7fa8ff', ai: '#6fe0ff', tar: '#ff4a3a', amip: '#b8f050', pal: '#ff7ad0' };
  const GOREV = '#ffd86b';
  // Sağ üstteki iki satır: görev hep aynı, istasyon hep daha az
  const ist = (v) => { hud('GÖREV  AMPULÜ DEĞİŞTİR', GOREV); hud('İSTASYON  %' + Math.round(v), v > 70 ? '#7fe07f' : v > 35 ? '#ffb23a' : '#ff5a50'); };
  const uz = (t, a, v) => ss(a, a + 0.25, t) * (1 - ss(a + v, a + v + 0.3, t));   // uzan ve geri çek
  const cem = (who, p, t, o = {}) => person({ who, ...p, t, ph: 1, ...o });
  const balik = (x, z, dir, t, o = {}) => { const y = (o.y ?? 0.32) + Math.sin(t * 5 + (o.ph || 0)) * 0.06; if (!o.uzay) vShadow(x, z, 0.4, 0.4); vBB(`carp_${dir}${Math.floor(t * 7 + (o.ph || 0)) % 3}`, x, z, { y, s: o.s || 1, e: 0.22, rot: o.rot }); };
  const amip = (n, x, z, t, s = 1, ph = 0) => { if (s <= 0.02) return; vShadow(x, z, 0.5 * s, 0.5); vBB(`${n}${Math.floor(t * 7 + ph) % 6}`, x, z, { s: s * (1 + Math.sin(t * 3 + ph) * 0.03), e: 0.3 }); };
  const kabuk = (x, z) => vBB('it_kabuk', x, z, { s: 0.62, y: -0.16, e: 0.2 });
  const vurus = (lt, t0, x, y, z, s = 1, tint) => { const d = lt - t0; if (d >= 0 && d < 0.4) vBB('fx_punch' + Math.min(4, Math.floor(d * 12)), x, z, { y, s, tint, e: 0.9, alpha: true }); };
  const duman = (lt, t0, x, y, z, n, s, L = 3, sd = 0) => { const d = lt - t0; if (d < 0 || d > L) return; for (let i = 0; i < n; i++) { const a = hash(i, 5 + sd) * 6.28, r = hash(i, 6 + sd) * (0.4 + d * 0.5) * s; vBB('fx_smoke' + i % 4, x + Math.cos(a) * r, z + 0.05 + Math.sin(a) * r * 0.35, { y: y + hash(i, 7 + sd) * 0.8 + d * 0.22, s: s * (0.7 + d * 0.35), a: 0.62 * (1 - d / L), tint: [0.42, 0.4, 0.42], alpha: true }); } };
  const govde = (o) => { esya('bed', o.x, o.z, 1.1); };

  // Yatakhane eşyaları (iki hâlde de aynı yerde)
  const YDUY = 27.42;
  const oda = (duy) => { govde({ x: 21.9, z: 15.2 }); esya('tabure', 23.3, 14.8, 0.9); esya('sandikT', 21.9, 17.1, 0.9); if (duy) yuz(duy, YDUY - 0.46, YDUY + 0.46, 1.02, 1.21, 14.03, { e: duy === 'duyA' ? 1.2 : 0.2 }); };

  const kristal = (t, k, R) => {                             // k: 0 sakin, 1 patladı patlayacak
    const x = 27, z = 12.35, col = [1, lerp(0.85, 0.16, k), lerp(0.4, 0.06, k)], n = `krs${Math.floor(t * (3 + k * 14)) % 3}`;
    vShadow(x, z, 0.7); vBB(n, x + Math.sin(t * 60) * 0.03 * k, z, { s: 1.08, e: 0.5 + k * 0.5, tint: k > 0.02 ? [1.1 + k * 0.7, lerp(1, 0.42, k), lerp(1, 0.4, k)] : undefined });
    vGlow(x, 1.0, z + 0.1, 1.3 + k * 1.1 + Math.sin(t * (3 + k * 12)) * 0.12, col, 0.34 + k * 0.3);
    if (k > 0.35) for (let i = 0; i < 4; i++) { const s = Math.floor(t * 9) + i * 7, a = hash(s, 3) * 6.28; if (hash(s, 9) < k * 0.8) { const ex = x + Math.cos(a) * 1.5, ey = 0.9 + Math.sin(a) * 0.7, mx = x + Math.cos(a) * 0.7 + (hash(s, 4) - 0.5) * 0.5, my = 0.9 + Math.sin(a) * 0.35 + (hash(s, 5) - 0.5) * 0.4; beam('px', x, 0.9, z + 0.1, mx, my, z + 0.12, 0.018, { tint: [1, 0.7, 0.5] }); beam('px', mx, my, z + 0.12, ex, ey, z + 0.12, 0.014, { tint: [1, 0.8, 0.6] }); } }
    R.red = Math.max(R.red, k * (0.35 + 0.35 * Math.max(0, Math.sin(t * 6))));
  };
  const mumlar = (t, son) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.5, x = 64.2 + Math.cos(a) * 1.75, z = 141.95 + Math.sin(a) * 1.0; if (son(i)) vBB('mumS', x, z, { s: 1 }); else { vBB(`mum${Math.floor(t * 8 + i * 2) % 6}`, x, z, { s: 1, e: 0.9 }); vGlow(x, 0.34, z + 0.02, 0.34 + Math.sin(t * 11 + i * 3) * 0.03, [1, 0.6, 0.25], 0.42); } } };

  const SCENES = [
    // 1 — YATAKHANE: ampul gitmiş
    { id: 'ampul', dur: 38, card: ['YATAKHANE · 08.00', 'ASİSTANIN TURU'], shots: [
      [0, 'yatak', [[0, 25.2, 0.74, 14.2, 8.6, 12, -5], [5.6, 25.8, 0.76, 14.2, 7.0, 11, 0]]],
      [5.8, 'yatak', [[0, 26.3, 0.84, 14.6, 5.8, 11, 2], [6.8, 26.6, 0.86, 14.6, 5.2, 12, 0]]],
      [13.0, 'yatak', [[0, 26.6, 0.8, 15.6, 5.8, 25, -2], [8.6, 26.8, 0.78, 15.6, 5.2, 25, 0]]],
      [22.0, 'yatak', [[0, 27.6, 0.8, 14.8, 6.8, 27, 0], [4.4, 28.0, 0.78, 14.8, 6.2, 27, 0]]],
      [27.4, 'yatak', [[0, 28.1, 0.7, 14.9, 6.6, 27, 0], [10.6, 28.15, 0.72, 14.9, 6.0, 26, 0]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.3, 0.32, 0.42]; ist(100); oda('duyY');
        if (Math.sin(lt * 9) > 0.93 && lt < 9) vGlow(YDUY, 1.1, 14.1, 0.3, [1, 0.8, 0.5], 0.3);
        // Palyaço, koridorda, camın arkasında: kaptanın pastasıyla (üçüncü film burada başlar)
        const px = lt < 4.4 ? lerp(20.4, 24.2, Math.min(1, lt / 4.4)) : lt < 6 ? 24.2 : lerp(24.2, 32.5, (lt - 6) / 6.4);
        if (lt < 12.4) person({ who: 'pal', x: px, z: 12.8, dir: lt > 4.5 && lt < 5.1 ? 'w' : lt >= 5.1 && lt < 5.9 ? 's' : 'e', t, item: 'pasta', ang: 0, lift: 0.1 });
        const p = glide(lt, [[0, 26.6, 14.75, 'e'], [12.4, 26.6, 14.75, 'e'], [13.2, 26.6, 15.75, 's'], [22.2, 26.6, 15.75, 's'], [23.6, 28.5, 15.1, 'e'], [24.2, 28.5, 14.5, 'n'], [25.0, 28.5, 12.6, 'n'], [26.2, 32.6, 12.6, 'e']]);
        const el = Math.max(uz(lt, 4.2, 0.12), uz(lt, 9.4, 0.12)), yan = hit(lt, 4.45, 4) + hit(lt, 9.65, 4), ye = lt > 14.0 && lt < 20.6;
        if (lt < 26.3) cem('cem', { x: p.x - yan * 0.2 + el * 0.18, z: p.z, dir: p.dir }, t, ye ? { item: 'muz', ang: lerp(20, -34, sip(lt, [14.6, 16.4, 18.2])), lift: 0.04 + 0.28 * sip(lt, [14.6, 16.4, 18.2]), thrust: -0.12 * sip(lt, [14.6, 16.4, 18.2]) } : { y: el * 0.12, shake: yan > 0.3 ? 0.02 : 0 });
        vurus(lt, 4.35, YDUY - 0.3, 0.85, 14.16, 0.5, [1, 0.8, 0.4]); vurus(lt, 9.55, YDUY - 0.3, 0.85, 14.16, 0.5, [1, 0.8, 0.4]);
        if (lt > 20.6) { const k = clamp((lt - 20.6) / 0.6); if (k < 1) drawItem('kabuk', lerp(26.35, 27.7, k), 0.55 + Math.sin(k * Math.PI) * 0.3 - 0.45 * k, 15.8 - 0.3 * k, k * 300); else kabuk(27.7, 15.5); }
        const ka = ss(23.8, 24.2, lt) - ss(25.4, 25.8, lt) + ss(28.4, 28.8, lt) - ss(36.6, 37.0, lt); airlock('kapi', 28, 13, ka);
        if (lt > 28.2) { const q = glide(lt, [[28.2, 28.5, 12.4, 's'], [28.8, 28.5, 12.4, 's'], [30.0, 28.5, 14.35, 's'], [35.6, 28.5, 14.35, 's'], [36.6, 28.5, 12.4, 'n']]); person({ who: 'pal', x: q.x, z: q.z, dir: lt > 30.4 && lt < 35.4 ? 'w' : q.dir, t, shake: lt > 33.6 && lt < 35.4 ? 0.012 : 0 }); }
        if (lt > 33 && lt < 35.4) for (let i = 0; i < 2; i++) { const u = ((lt - 33) * 0.8 + i * 0.5) % 1; vBB('px', 28.36 - u * 0.05, 14.45, { y: 0.98 - u * 0.5, s: 0.3, tint: [0.6, 0.85, 1.3], e: 0.4, a: 1 - u, alpha: true }); }
        tell('Ampul gitmiş.', p.x, p.z, 2.4, 4.1, lt, C.cem); tell('Ah.', p.x, p.z, 4.5, 5.7, lt, C.cem); tell('Sıcak.', p.x, p.z, 6.3, 8.0, lt, C.cem); tell('Ah.', p.x, p.z, 9.7, 10.8, lt, C.cem); tell('Hâlâ sıcak.', p.x, p.z, 11.1, 12.9, lt, C.cem);
        tell('Eldiven lazım.', p.x, p.z, 19.6, 22.0, lt, C.cem);
        tell('...', 28.5, 14.35, 30.6, 31.8, lt, C.pal); tell('Ne güzel bırakmış.', 28.5, 14.35, 32.0, 34.0, lt, C.pal); tell('Usta işi.', 28.5, 14.35, 34.2, 35.9, lt, C.pal);
      } },

    // 2 — KARGO: form formu
    { id: 'kargo', dur: 43, card: ['KARGO', 'FORM FORMU'], shots: [
      [0, 'kargo', [[0, 45.0, 0.75, 57.0, 8.6, 31, -4], [4.6, 44.9, 0.82, 57.1, 6.6, 27, 0]]],
      [5.0, 'kargo', [[0, 44.4, 0.9, 57.2, 5.6, 24, 2], [10.6, 44.4, 0.9, 57.2, 5.1, 24, 0]]],
      [15.8, 'kargo', [[0, 41.9, 0.78, 56.8, 7.8, 29, 0], [9.4, 41.2, 0.74, 56.7, 8.4, 30, 0]]],
      [25.4, 'kargo', [[0, 41.7, 0.76, 57.2, 7.9, 29, 3], [7.0, 41.5, 0.8, 57.4, 7.2, 27, 0]]],
      [32.6, 'kargo', [[0, 42.2, 0.86, 57.3, 6.5, 25, 0], [10.4, 42.4, 0.88, 57.3, 5.8, 25, 0]]],
    ],
      draw(lt, t, R) {
        ist(lt < 19.4 ? 100 : lerp(100, 88, ss(28, 34, lt)));
        const on = lt > 18.6, bx = 39.5;
        for (let z = 50; z < 62; z++) vFlat(on ? `bant_s${Math.floor(t * 10) % 4}` : 'bantD_s', 39, z, 40, z + 1, 0.05);
        esya(on ? 'salter1' : 'salter0', 41.1, 56.6, 1);
        // sandıklar: bandı kimse durdurmayınca sona yığılır
        const SAN = [['sandik', 19.6, 60.6, 0], ['sandikT', 20.9, 59.6, 0], ['sandik', 22.2, 58.6, 0], ['sandikT', 23.5, 57.7, 1], ['sandik', 24.8, 56.7, 0], ['sandikT', 26.1, 55.7, 0], ['sandik', 27.4, 54.7, 0]];
        SAN.forEach(([n, a, son, canli], i) => { if (lt < a) return; const z = Math.min(son, 49.6 + (lt - a) * 1.75), can = canli && z > 52, pat = canli && lt > 31.0; esya(pat ? n + 'A' : n, bx + (can && !pat ? Math.sin(t * 42) * 0.045 : 0), z, 0.92, { rot: can && !pat ? Math.sin(t * 31) * 0.05 : 0 }); });
        burst(lt, 31.0, bx, 0.7, 57.8, 16, [[0.75, 0.5, 0.26], [0.55, 0.36, 0.2]], { v: 3.2, up: 2.6, size: 0.6, life: 1.1 }); vurus(lt, 31.0, bx, 0.4, 57.9, 1.3); R.punch = hit(lt, 31.0, 5) * 0.09;
        const p = glide(lt, [[0, 49.4, 57.4, 'w'], [0.6, 49.4, 57.4, 'w'], [2.4, 45.05, 57.3, 'w'], [15.6, 45.05, 57.3, 'w'], [17.8, 41.55, 57.3, 'w'], [24.8, 41.55, 57.3, 's'], [28.6, 49.6, 58.9, 'e']]);
        const yas = lt > 18.4 && lt < 24.9; if (lt < 28.7) cem('cem', { x: p.x, z: p.z, dir: yas ? 's' : lt >= 17.8 && lt <= 18.4 ? 'w' : p.dir }, t, { lean: 0, y: 0 });
        const kd = lt < 15.8 ? 'e' : lt < 28.6 ? (lt > 24.8 ? 'w' : 'e') : lt < 32.8 ? 'w' : 's', kz = 57.3, kx = 43.6;
        const ver = lt > 33.6 ? 1 : 0; person({ who: 'kar', x: kx, z: kz, dir: lt > 32.8 ? 'w' : kd, t, item: 'defter', ang: 6, lift: 0.03, thrust: ver * 0.16 * (lt < 39.4 ? 1 : 0), shake: lt > 31 && lt < 32.8 ? 0.02 : 0 });
        // balıklar
        if (lt > 31.0) [[42.3, 57.5, 0], [41.3, 56.2, 2], [42.2, 58.9, 4], [40.6, 58.6, 1]].forEach(([x, z, ph], i) => { const k = ss(31.0 + i * 0.12, 32.4 + i * 0.2, lt), a = t * 0.9 + ph; balik(lerp(bx, x + (i ? Math.cos(a) * 0.35 : 0), k), lerp(57.8, z + (i ? Math.sin(a) * 0.2 : 0), k), i && Math.cos(a + 1.57) < 0 ? 'w' : 'e', t, { ph, s: 0.95, y: 0.3 + Math.sin(k * Math.PI) * 0.6 }); });
        if (lt > 39.4) { vurus(lt, 39.4, 43.0, 0.45, 57.5, 0.7); burst(lt, 39.4, 43.1, 0.6, 57.5, 12, [[1, 1, 0.94], [0.8, 0.78, 0.7]], { up: 1.6, g: 3 }); }
        tell('Sarı eldiven var mı?', p.x, p.z, 3.0, 4.9, lt, C.cem); tell('Form doldur.', kx, kz, 5.1, 6.6, lt, C.kar); tell('Hangi form?', p.x, p.z, 6.8, 8.2, lt, C.cem); tell('Form formu.', kx, kz, 8.4, 10.0, lt, C.kar); tell('Kalem yok.', p.x, p.z, 10.2, 11.6, lt, C.cem); tell('Kalem için ayrı form var.', kx, kz, 11.8, 14.0, lt, C.kar); tell('Boş ver.', p.x, p.z, 14.3, 15.7, lt, C.cem);
        tell('Dinleneyim biraz.', p.x, p.z, 19.0, 21.2, lt, C.cem); tell('Oh.', p.x, p.z, 22.4, 23.8, lt, C.cem); tell('Kolay gelsin.', p.x, p.z, 25.4, 27.2, lt, C.cem);
        tell('Ben bunları istemedim.', kx, kz, 28.4, 30.4, lt, C.kar); tell('...', kx, kz, 31.8, 32.9, lt, C.kar); tell('Form doldurdunuz mu?', kx, kz, 33.8, 36.2, lt, C.kar); tell('Defteri isteme. O bende kalıyor.', kx, kz, 36.5, 39.2, lt, C.kar); tell('AAH! BU FORM DEĞİL!', kx, kz, 40.0, 42.6, lt, C.kar);
      } },

    // 3 — KORİDOR: arkasında kovalamaca
    { id: 'koridor', dur: 42, card: ['KORİDOR', 'ÜÇ KREDİ'], shots: [
      [0, 'koridor', [[0, 73.2, 0.75, 93.2, 8.6, 30, -4], [5.0, 74.2, 0.84, 93.3, 6.4, 26, 0]]],
      [5.4, 'koridor', [[0, 74.2, 0.9, 93.4, 5.8, 25, 0], [2.4, 74.2, 0.84, 93.8, 7.4, 28, 0], [7.4, 74.2, 0.84, 93.8, 7.0, 28, 0]]],
      [13.0, 'koridor', [[0, 74.3, 0.84, 93.8, 7.2, 28, 0], [9.6, 74.3, 0.84, 93.8, 6.8, 28, 0]]],
      [22.8, 'koridor', [[0, 74.4, 0.9, 93.5, 5.2, 24, 2], [5.0, 74.4, 0.9, 93.6, 5.8, 25, 0]]],
      [28.0, 'koridor', [[0, 74.4, 0.82, 93.9, 7.4, 28, 0], [13.6, 74.4, 0.86, 93.8, 5.8, 26, 0]]],
    ],
      draw(lt, t, R) {
        ist(lerp(88, 81, ss(6, 34, lt)));
        const tit = lt > 8.0 && lt < 12.4; vShadow(74.6, 92.42, 0.5); vBB('otomat', 74.6 + (tit ? Math.sin(t * 40) * 0.012 : 0), 92.36, { s: 1.06, e: 0.16 });
        const p = glide(lt, [[0, 68.6, 93.4, 'e'], [2.8, 73.7, 93.15, 'e'], [35.4, 73.7, 93.15, 'n'], [36.4, 73.7, 93.15, 's'], [38.6, 73.7, 93.4, 's'], [41.6, 81.8, 93.5, 'e']]);
        const dir = lt < 22.9 ? 'e' : lt < 28 ? 's' : lt < 35.4 ? 'e' : p.dir, sk = lt > 22.8 && lt < 34.0;
        cem('cem', { x: p.x, z: p.z, dir }, t, sk ? { item: 'seker', ang: 0, lift: 0.1 + 0.2 * sip(lt, [31.0, 32.4]) } : {});
        if (lt > 5.9 && lt < 6.9) { const k = (lt - 5.9); vBB('px', lerp(73.95, 74.6, k), lerp(93.1, 92.6, k), { y: 0.72, s: 0.7, tint: [1.2, 0.95, 0.3], e: 0.5 }); }
        if (lt > 21.6 && lt < 22.8) { const k = clamp((lt - 21.6) / 0.3); vBB('it_seker', 74.52, 92.5, { y: lerp(0.55, 0.0, k * k) - 0.1, s: 0.56, e: 0.3 }); }
        // Kovalamaca (kameranın önünden): önce balıklar memuru, sonra memur balıkları, sonra Mely hepsini
        const gec = (a, v, x0 = 66.5) => x0 + (lt - a) * v, geri = (a, v) => 83 - (lt - a) * v, gor = (x) => x > 65 && x < 84;
        { const x = gec(8.0, 4.2); if (lt > 8 && gor(x)) person({ who: 'guv', x, z: 94.55, dir: 'e', t, item: 'cop', ang: 60 }); [1.5, 2.3, 3.0, 3.9].forEach((d, i) => { const X = x - d; if (lt > 8 && gor(X)) balik(X, 94.35 + (i % 2) * 0.35, 'e', t, { ph: i }); }); }
        { const x = geri(14.2, 4.0); [0, 0.8, 1.7, 2.4].forEach((d, i) => { const X = x + d; if (lt > 14.2 && gor(X)) balik(X, 94.3 + (i % 2) * 0.35, 'w', t, { ph: i, y: 0.4 }); }); if (lt > 14.2 && gor(x + 4.0)) { person({ who: 'guv', x: x + 4.0, z: 94.5, dir: 'w', t, item: 'cop', ang: 78 + Math.sin(t * 16) * 30 }); if (Math.sin(t * 16) > 0.7) vBB('fx_sparks' + Math.floor(t * 14) % 8, x + 3.2, 94.6, { y: 0.4, s: 0.7, e: 1, alpha: true }); } }
        { const x = gec(27.6, 3.9); if (lt > 27.6) { [0, 0.9, 1.6, 2.5].forEach((d, i) => { if (gor(x - d - 1)) balik(x - d - 1, 94.3 + (i % 2) * 0.35, 'e', t, { ph: i, y: 0.42 }); }); if (gor(x)) person({ who: 'guv', x, z: 94.5, dir: 'e', t, item: 'cop', ang: 60, hat: 0 }); if (gor(x - 5.0)) person({ who: 'mely', x: x - 5.0, z: 94.5, dir: 'e', t, item: 'paspas', ang: 62 + Math.sin(t * 13) * 34 }); } }
        tell('Eldiven. Üç kredi.', p.x, p.z, 3.4, 5.3, lt, C.cem); tell('YARDIM!', gec(8, 4.2), 94.55, 8.5, 10.8, lt, C.guv); tell('...Düşünüyor.', p.x, p.z, 10.9, 12.9, lt, C.cem);
        tell('GELİN BURAYA!', geri(14.2, 4) + 4, 94.5, 15.0, 17.6, lt, C.guv); tell('Kapıyı kapatın, cereyan yapıyor.', p.x, p.z, 17.9, 20.6, lt, C.cem);
        tell('Bu eldiven değil.', p.x, p.z, 23.8, 25.9, lt, C.cem); tell('Şeker.', p.x, p.z, 26.2, 27.5, lt, C.cem);
        tell('ORAYI YENİ SİLDİM!', gec(27.6, 3.9) - 5, 94.5, 29.0, 32.0, lt, C.mely); tell('Koridor bugün kalabalık.', p.x, p.z, 36.4, 38.8, lt, C.cem);
      } },

    // 4 — MÜHENDİSLİK: yavaş şarj
    { id: 'muh', dur: 51, card: ['MÜHENDİSLİK', 'YAVAŞ ŞARJ'], shots: [
      [0, 'muh', [[0, 27.0, 0.86, 14.6, 8.6, 17, -3], [4.8, 27.5, 0.92, 15.2, 7.2, 15, 0]]],
      [5.2, 'muh', [[0, 27.6, 0.92, 15.5, 6.8, 15, 0], [11.4, 27.6, 0.92, 15.5, 6.3, 15, 0]]],
      [16.8, 'muh', [[0, 23.0, 0.7, 14.8, 5.2, 25, 2], [6.6, 22.8, 0.7, 14.8, 4.6, 24, 0]]],
      [23.6, 'muh', [[0, 26.4, 0.94, 14.6, 8.0, 15, 0], [12.4, 26.4, 0.96, 14.6, 7.4, 15, 0]]],
      [36.2, 'muh', [[0, 23.0, 0.75, 14.9, 5.4, 25, 0], [3.4, 23.0, 0.75, 14.9, 5.0, 25, 0], [4.6, 25.2, 0.92, 14.9, 7.6, 16, 0], [14.8, 25.9, 0.92, 14.9, 7.2, 16, 0]]],
    ],
      draw(lt, t, R) {
        const bitti = 35.4, k = lt < 19.4 ? 0 : lt < bitti ? ss(20.4, 34.6, lt) : lt < 40.4 ? 0.7 : 0.7 * (1 - ss(40.4, 42.6, lt)), sog = lt < 19.3 || lt > 40.2;
        ist(lt < bitti ? 81 : 58); hud('KRİSTAL  ' + Math.round(lerp(293, 4870, k * k)) + ' K', k > 0.4 ? '#ff5a50' : '#6fe0ff');
        if (lt > 20.6 && lt < 42) hud('ŞARJ  %' + (lt < 24 ? 2 : lt < 29 ? 3 : lt < 36 ? 4 : 5), '#7fe07f');
        R.amb = [0.42, 0.44, 0.5]; kristal(t, k, R); esya(sog ? 'sogut1' : 'sogut0', 23.6, 12.5, 1.05); esya(sog ? 'sogut1' : 'sogut0', 30.6, 12.5, 1.05);
        if (sog) for (const x of [23.6, 30.6]) steam(x, 0.9, 12.6, t, 1.6);
        esya('comm', 30.3, 14.35, 1); yuz('priz', 22.02, 22.42, 0.42, 0.9, 14.03);
        if (sog) yuz('fis', 22.05, 22.39, 0.36, 0.72, 14.06); else { vBB('fis', 22.62, 14.5, { s: 0.42, rot: 1.4 }); } beam('px', sog ? 22.22 : 22.62, sog ? 0.4 : 0.06, 14.07, 22.95, 0.05, 14.1, 0.022, { tint: [0.12, 0.12, 0.15], e: 0 }); 
        R.shake = lt < bitti ? k * k * 0.05 : hit(lt, bitti, 1.6) * 0.16; R.flash = hit(lt, bitti, 1.7) * 1.1; if (lt > bitti) R.punch = hit(lt, bitti, 3) * 0.1;
        const p = glide(lt, [[0, 34.6, 16.1, 'w'], [1.2, 34.6, 16.1, 'w'], [3.6, 29.1, 16.0, 'w'], [16.2, 29.1, 16.0, 'w'], [18.6, 22.95, 14.75, 'w'], [42.6, 22.95, 14.75, 'w'], [46.0, 32.6, 16.6, 'e']]);
        const sarj = lt > 20.2 && lt < 41.2, is = lt > bitti; cem(is ? 'cemI' : 'cem', { x: p.x, z: p.z, dir: lt < 16.2 ? 'w' : lt < 18.6 ? 'w' : lt < 42.6 ? (lt > 22.4 && lt < 40 ? 's' : 'w') : p.dir }, t, sarj ? { item: 'pda', lift: 0.08, ang: 0 } : {});
        if (sarj) beam('px', 22.24, 0.6, 14.1, p.x - (lt > 22.4 && lt < 40 ? 0.27 : 0.17), 0.52, 14.8, 0.014, { tint: [0.9, 0.9, 0.95], e: 0.1 });
        duman(lt, bitti, 25.8, 0.1, 14.8, 26, 1.5, 5.5); burst(lt, bitti, 26, 0.9, 13.9, 30, [[1, 0.6, 0.2], [1, 0.85, 0.4], [0.3, 0.3, 0.32]], { v: 5, up: 2.8, life: 1.4 }); if (is) duman(lt, bitti + 0.8, p.x, 0.7, p.z, 3, 0.4, 7, 3);
        // Nova ile Del: önce sakin, sonra birbirlerine çarparak koşturur
        const pan = lt > 24.6 && lt < bitti, kos = (o) => { const u = (lt - 24.6) * 0.62 + o, s = u % 2; return s < 1 ? s : 2 - s; }, son = lt > 40.8;
        const nx = pan ? 24.9 + kos(0) * 4.2 : son ? 26.35 : lt > bitti ? 25.2 : 25.9, dx = pan ? 29.2 - kos(0.12) * 4.2 : son ? 27.0 : lt > bitti ? 27.9 : 27.3, zip = son && lt < 44 ? Math.abs(Math.sin((lt - 40.8) * 7)) * 0.12 : 0;
        const nd = pan ? ((lt - 24.6) * 0.62 % 2 < 1 ? 'e' : 'w') : lt < 3.8 ? 'n' : lt < 16.6 ? 'e' : son ? 'e' : lt > bitti ? 's' : 'n', dd = pan ? (((lt - 24.6) * 0.62 + 0.12) % 2 < 1 ? 'w' : 'e') : lt < 4.0 ? 'n' : lt < 16.6 ? (lt > 10.6 && lt < 12 ? 's' : 'e') : son ? 'w' : lt > bitti ? 's' : 'n';
        const yat = lt > bitti && lt < 39.6; person({ who: 'nova', x: nx, z: 15.0, dir: nd, t, y: zip, item: pan ? 'anahtar' : null, ang: 40 + Math.sin(t * 14) * 40, rot: yat ? 1.5 : 0 }); person({ who: 'del', x: dx, z: 15.35, dir: dd, t, y: zip, ph: 2, item: pan ? 'defter' : null, ang: 10 + Math.sin(t * 17) * 30, rot: yat ? -1.5 : 0 });
        tell('Eldiveniniz var mı?', p.x, p.z, 4.2, 6.2, lt, C.cem); tell('Yok.', nx, 15.0, 6.5, 7.7, lt, C.nova); tell('Yok.', dx, 15.35, 7.9, 9.1, lt, C.del, 1.36); tell('Elinizdekiler?', p.x, p.z, 9.3, 10.7, lt, C.cem); tell('Bunlar elimiz.', dx, 15.35, 11.0, 12.7, lt, C.del); tell('Sakın bir şeye dokunma.', nx, 15.0, 13.0, 15.0, lt, C.nova); tell('Rahatsız etmeyeyim.', p.x, p.z, 15.2, 17.0, lt, C.cem);
        tell('Şarj da bitmiş.', p.x, p.z, 17.8, 19.3, lt, C.cem); tell('Yavaş şarj.', p.x, p.z, 21.4, 23.3, lt, C.cem);
        tell('SICAKLIK NEDEN ARTIYOR?!', nx, 15, 25.0, 27.0, lt, C.nova); tell('SOĞUTMA DURMUŞ!', dx, 15.35, 27.1, 28.8, lt, C.del); tell('SOĞUTMA DURMAZ!', nx, 15, 28.9, 30.5, lt, C.nova); tell('DUA ET!', dx, 15.35, 30.6, 31.9, lt, C.del); tell('HANGİ DİNE?!', nx, 15, 32.0, 33.4, lt, C.nova); tell('HEPSİNE!', dx, 15.35, 33.5, 35.2, lt, C.del);
        tell('Yüzde beş. Yeter.', p.x, p.z, 37.6, 39.8, lt, C.cem); tell('BAŞARDIK!', nx, 15, 41.2, 43.0, lt, C.nova); tell('NE YAPTIK?!', dx, 15.35, 43.1, 44.7, lt, C.del); tell('BİLMİYORUM!', nx, 15, 44.8, 46.6, lt, C.nova); tell('Kolay gelsin.', p.x, p.z, 44.3, 46.0, lt, C.cem, 1.2); tell('...Üstü yanıyordu.', dx, 15.35, 47.2, 49.6, lt, C.del);
      } },

    // 5 — ŞAPEL: dört dakika kalmıştı
    { id: 'sapel', dur: 43, card: ['ŞAPEL', 'ON İKİ YIL'], shots: [
      [0, 'sapel', [[0, 64.2, 0.7, 142.0, 9.4, 33, -4], [6.0, 64.6, 0.76, 142.2, 8.0, 30, 0]]],
      [6.4, 'sapel', [[0, 65.0, 0.82, 142.2, 7.4, 28, 0], [11.6, 65.2, 0.84, 142.2, 6.8, 27, 0]]],
      [18.2, 'sapel', [[0, 66.2, 0.8, 142.4, 5.2, 25, 0], [4.4, 66.2, 0.8, 142.4, 4.8, 25, 0]]],
      [22.8, 'sapel', [[0, 65.9, 0.82, 141.8, 7.6, 27, 0], [4.0, 65.9, 0.82, 141.8, 7.2, 27, 0], [6.6, 65.3, 0.82, 142.0, 7.2, 27, 0]]],
      [29.6, 'sapelKor', [[0, 64.2, 0.82, 142.2, 7.4, 27, 0], [13.4, 64.2, 0.84, 142.2, 6.4, 26, 0]]],
    ],
      draw(lt, t, R) {
        const son = 21.6, bit = 24.0, g = lt < son ? 1 : lt < bit ? 0.6 + 0.4 * Math.sin(t * 40) : 0;
        ist(lt < bit ? 58 : 52); R.amb = lt < bit ? [0.26, 0.2, 0.26] : lt < 29.6 ? [0.2, 0.2, 0.28] : [0.27, 0.27, 0.36];
        vFlat('run', 62.55, 140.4, 65.85, 143.5, 0.06, { alpha: true, a: 0.35 + g * 0.65, e: g * (0.7 + Math.sin(t * 5) * 0.2) }); if (g > 0) vGlow(64.2, 0.35, 142.0, 1.5 + Math.sin(t * 5) * 0.12, [1, 0.12, 0.08], 0.4 * g);
        esya('sunak', 64.2, 140.15, 1.1);
        for (const x of [62.75, 65.65]) esya('direk', x, 140.05, 0.9);
        mumlar(t, (i) => (i === 0 ? lt > son : lt > bit + i * 0.07));
        const zil = lt < 6.2 ? Math.max(0, Math.sin(lt * 4)) * 0.05 : 0, bak = lt > 7.2 && lt < 20.8;
        const TA = [[62.3, 141.5, 'e'], [66.0, 141.0, 'w'], [62.6, 143.0, 'e'], [64.2, 143.6, 'n']];
        if (lt > bit) { R.punch = hit(lt, bit, 4) * 0.08; } R.flash = hit(lt, bit, 4) * 0.35; burst(lt, bit, 64.2, 0.2, 142, 26, [[1, 0.2, 0.12], [0.5, 0.05, 0.05]], { v: 4, up: 2.6, life: 1.1, e: 0.9 }); duman(lt, bit, 64.2, 0, 142, 8, 0.8, 3);
        // tarikatın kukuletaları patlamayla uçar; reisinki Cemal'in başına konar
        const p = glide(lt, [[0, 69.6, 140.5, 'w'], [5.4, 69.6, 140.5, 'w'], [6.5, 67.5, 140.5, 'w'], [7.4, 67.2, 142.0, 'w'], [17.6, 67.2, 142.0, 'w'], [18.8, 66.75, 142.62, 'w'], [23.0, 66.75, 142.62, 'w'], [24.8, 67.35, 141.0, 'e'], [25.6, 67.5, 140.6, 'e'], [27.2, 70.2, 140.5, 'e']]);
        const kon = 24.85; TA.forEach(([x, z, d], i) => { const kafa = i === 1 && lt > bit + 0.05; person({ who: `tar${i}`, x, z, dir: lt > 30 ? (i === 3 ? 'n' : lt > 33.4 && i === 1 ? 'w' : d) : bak ? 'e' : d, t, y: zil, hat: kafa ? null : 0, shake: lt > bit && lt < bit + 1.2 ? 0.03 : 0 }); });
        if (lt > bit + 0.05 && lt < kon) { const k = (lt - bit - 0.05) / (kon - bit - 0.05), q = { x: 67.35, z: 141.0 }; vBB('cemKh_e', lerp(66.0, q.x, k), lerp(141.0, q.z, k), { y: 0.05 + Math.sin(k * Math.PI) * 0.75, s: 1.12, e: 0.2, tint: [0.9, 0.9, 0.92] }); }
        const uf = lt > 21.0 && lt < 21.8 ? 0.08 : 0; if (lt < 27.3) cem(lt > kon ? 'cemK' : 'cemI', { x: p.x - uf, z: p.z, dir: p.dir }, t);
        if (lt > 21.1 && lt < 22.6) steam(65.75, 0.34, 142.46, t, 0.8);
        for (const [a, b] of [[1.0, 2.6], [3.0, 4.6]]) { tell("NAR'SIE!", 62.3, 141.5, a, b, lt, C.tar, 1.4); tell("NAR'SIE!", 64.2, 143.6, a + 0.2, b, lt, C.tar, 1.1); } tell('DÖRT DAKİKA!', 66.0, 141.0, 4.8, 6.6, lt, C.tar);
        tell('Pardon.', p.x, p.z, 7.6, 9.0, lt, C.cem); tell('...', 62.3, 141.5, 9.2, 10.4, lt, C.tar); tell('Eldiven?', p.x, p.z, 10.6, 12.0, lt, C.cem); tell('...Yok.', 66.0, 141.0, 13.0, 14.4, lt, C.tar); tell('Kolay gelsin.', p.x, p.z, 14.7, 16.2, lt, C.cem); tell('...Sağ ol.', 66.0, 141.0, 16.5, 18.0, lt, C.tar);
        tell('Yangın çıkar.', p.x, p.z, 19.2, 20.9, lt, C.cem);
        tell('On iki yıl.', 62.3, 141.5, 30.6, 32.6, lt, C.tar); tell('Dört dakika kalmıştı.', 64.2, 143.6, 33.0, 35.3, lt, C.tar, 1.2); tell('...', 62.6, 143.0, 35.5, 36.6, lt, C.tar); tell('Kibar çocuktu.', 66.0, 141.0, 36.9, 39.2, lt, C.tar); tell('Kapüşonum nerede?', 66.0, 141.0, 39.6, 42.2, lt, C.tar);
      } },

    // 6 — REVİR: numara 84
    { id: 'revir', dur: 56, card: ['REVİR', 'NUMARA SEKSEN DÖRT'], shots: [
      [0, 'revir', [[0, 53.2, 0.75, 109.2, 8.4, 31, -4], [2.4, 51.6, 0.84, 109.7, 6.0, 26, 0], [5.4, 51.7, 0.84, 109.7, 5.8, 26, 0]]],
      [5.8, 'revir', [[0, 51.75, 0.9, 109.8, 5.5, 24, 0], [8.0, 51.75, 0.9, 109.8, 5.3, 24, 0]]],
      [14.0, 'revir', [[0, 52.8, 0.9, 109.9, 6.4, 25, 0], [18.6, 52.8, 0.9, 109.9, 5.9, 24, 0]]],
      [33.2, 'revir', [[0, 55.8, 0.78, 109.4, 6.8, 27, 2], [11.0, 55.6, 0.82, 109.5, 5.8, 26, 0]]],
      [44.4, 'revir', [[0, 54.1, 0.8, 109.7, 9.6, 29, 0], [11.6, 54.2, 0.84, 109.6, 8.8, 27, 0]]],
    ],
      draw(lt, t, R) {
        ist(lerp(52, 41, ss(33, 54, lt))); const cagri = lt > 47.8; hud('SIRA  ' + (cagri ? 84 : lt > 30 ? 13 : 12), '#ff5a50'); if (lt > 3.4 && lt < 46.6) hud('BİLETİN  84', '#ffffff');
        for (const x of [51.5, 52.6, 53.7]) esya('sandalye', x, 109.85, 1); yuz('biletM', 50.02, 50.98, 0.42, 1.17, 110.03, { e: 0.35 });
        const p = glide(lt, [[0, 53.5, 112.8, 'n'], [0.5, 53.5, 112.8, 'n'], [1.3, 53.4, 111.3, 'n'], [2.4, 50.42, 110.7, 'w'], [2.7, 50.42, 110.6, 'e'], [3.7, 50.42, 110.6, 'e'], [4.8, 52.6, 110.35, 'e'], [5.2, 52.6, 109.92, 's'], [44.6, 52.6, 109.92, 's'], [45.0, 52.6, 110.5, 's'], [46.4, 53.5, 111.0, 'e'], [48.6, 53.5, 113.6, 's']]);
        const leke = lt > 46.0; if (lt < 48.7) cem(leke ? 'cemB' : 'cemK', { x: p.x, z: p.z, dir: lt > 6 && lt < 13.6 && lt % 4 > 1 ? 'w' : lt > 40.4 && lt < 44.6 ? 'e' : p.dir }, t, lt > 3.4 && lt < 45.6 ? { item: 'fis', ang: 0, lift: 0.05 } : {});
        person({ who: 'caprisun', x: 51.5, z: 109.92, dir: lt > 6.6 && lt < 13.8 ? 'e' : lt > 17.4 && lt < 33 ? 'e' : 's', t, e: 0.34, item: 'fis', ang: 0 }); vGlow(51.5, 0.7, 110.0, 0.7, [1, 0.6, 0.62], 0.16);
        // Joseph: elinde kahvesiyle geçerken kendi atkısını görür
        if (lt > 14.2 && lt < 33.4) { const j = glide(lt, [[14.2, 55.5, 113.0, 'n'], [15.6, 55.5, 111.0, 'n'], [16.9, 54.0, 110.45, 'w'], [30.4, 54.0, 110.45, 'w'], [31.2, 53.5, 111.1, 's'], [33.2, 53.5, 113.6, 's']]), y = sip(lt, [29.0]); cup({ who: 'joe', x: j.x, z: j.z, dir: j.dir, shake: lt > 17 && lt < 30 ? 0.016 : 0.01 }, 'kahve', t, y);
          tell('O... o benim atkım.', j.x, j.z, 17.4, 19.4, lt, C.joe); tell('N-nerede?', j.x, j.z, 21.2, 22.5, lt, C.joe); tell('B-ben miydim?', j.x, j.z, 24.8, 26.4, lt, C.joe); tell('...Y-yakışmış.', j.x, j.z, 28.6, 30.4, lt, C.joe); }
        // amip: duvardan çıkar, kayıt yaptırır, sıra alır
        const b0 = 32.6, b = (d, L = 3) => ss(b0 + d, b0 + d + L, lt); amip('amipK', 57.35, 109.35, t, 1.25 * b(0, 2)); [[56.5, 109.1, 5.5], [58.0, 109.9, 4], [57.4, 110.15, 7], [56.6, 109.75, 12], [55.8, 109.2, 15], [55.9, 109.8, 19]].forEach(([x, z, d], i) => amip(i % 3 === 1 ? 'amipD' : 'amip', x, z, t, 1.05 * b(d, 1.6), i * 2));
        const m = glide(lt, [[31.4, 55.5, 113.2, 'n'], [34.4, 55.55, 110.5, 'n'], [35.0, 55.55, 110.45, 'e'], [47.0, 55.55, 110.45, 'e'], [48.6, 54.9, 110.45, 'e']]); if (lt > 31.4) person({ who: 'mahsul', x: m.x, z: m.z, dir: lt > 48.6 ? 'e' : m.dir, t, item: 'olcer', ang: 0, lift: 0.08 });
        if (lt > 45.2 && lt < 46.1) { const k = (lt - 45.2) / 0.85; vBB('px', lerp(56.6, p.x, k), 110.6, { y: 0.6 + Math.sin(k * 3.14) * 0.5, s: 1.6, tint: [0.65, 1, 0.25], e: 0.5 }); } burst(lt, 46.05, p.x, 0.6, 110.6, 12, [[0.65, 1, 0.25], [0.45, 0.75, 0.15]], { size: 0.5 });
        if (lt > 45.6) { const k = clamp((lt - 45.6) / 1.5); drawItem('fis', lerp(52.4, 56.5, k), lerp(0.5, 0.6, k) + Math.sin(k * 3.14) * 0.5, 110.25, k * 340 + 10); }
        tell('Kaç numarasın?', p.x, p.z, 6.4, 7.9, lt, C.cem); tell('Otuz yedi.', 51.5, 109.92, 8.1, 9.5, lt, C.cap); tell('Ne zaman geldin?', p.x, p.z, 9.7, 11.3, lt, C.cem); tell('Dün.', 51.5, 109.92, 11.6, 13.3, lt, C.cap);
        tell('Buldum.', 51.5, 109.92, 19.7, 20.9, lt, C.cap); tell('Üstündeydin.', 51.5, 109.92, 22.8, 24.4, lt, C.cap); tell('Biriniz.', 51.5, 109.92, 26.8, 28.2, lt, C.cap);
        tell('Yeni hasta mı?', m.x, m.z, 35.2, 36.7, lt, C.mah); tell('Adınız?', m.x, m.z, 36.9, 38.0, lt, C.mah); tell('BLUP.', 57.35, 109.35, 38.1, 39.2, lt, C.amip); tell('Şikâyetiniz?', m.x, m.z, 39.4, 40.8, lt, C.mah); tell('BLUUUP.', 57.35, 109.35, 40.9, 42.3, lt, C.amip); tell('Şişkinlik.', m.x, m.z, 42.5, 44.0, lt, C.mah);
        tell('Ben sonra gelirim.', p.x, p.z, 44.6, 46.8, lt, C.cem); tell('Seksen dört!', m.x, m.z, 48.2, 49.7, lt, C.mah); tell('BLUP!', 57.35, 109.35, 49.9, 51.1, lt, C.amip); tell('...Dün geldim ben.', 51.5, 109.92, 51.6, 54.6, lt, C.cap);
      } },

    // 7 — KÖPRÜ: boşa yanmasın
    { id: 'kopru', dur: 41, card: ['KÖPRÜ', 'KİM ÇAĞIRDI'], radio: [[1.2, 4.2, 'HOPARLÖR', 'Acil durum mekiği çağrıldı. Varış: 10 dakika.', '#ffb23a']], shots: [
      [0, 'kopru', [[0, 79.4, 0.8, 71.6, 9.0, 31, -3], [4.4, 79.4, 0.84, 71.9, 6.8, 27, 0]]],
      [4.8, 'kopru', [[0, 79.4, 0.9, 72.0, 5.8, 25, 0], [10.4, 79.6, 0.9, 72.0, 6.6, 26, 0]]],
      [15.4, 'kopru', [[0, 81.7, 0.82, 72.0, 5.2, 25, 0], [10.4, 81.9, 0.84, 72.0, 5.0, 25, 0]]],
      [26.0, 'kopru', [[0, 84.7, 0.86, 71.7, 5.6, 26, 0], [2.4, 85.1, 0.88, 71.6, 4.6, 24, 0], [4.7, 85.2, 0.88, 71.6, 4.3, 24, 0]]],
      [30.8, 'kopruKor', [[0, 79.6, 0.9, 72.0, 6.4, 26, 0], [10.2, 79.6, 0.9, 72.0, 5.4, 25, 0]]],
    ],
      draw(lt, t, R) {
        const kap = 30.8, kor = lt > kap; ist(lt < kap ? 41 : 19); if (kor) { R.amb = [0.13, 0.14, 0.22]; R.tint = [0.8, 0.85, 1.05]; R.red = 0.16 * Math.max(0, Math.sin(t * 3)); } else R.red = 0.14 * Math.max(0, Math.sin(t * 4));
        const kap3 = lt > kap + 0.9; esya(kap3 ? 'aiO' : `ai${Math.floor(t * 5) % 5}`, 77.4, 71.4, 1.15, { e: kap3 ? 0.1 : 0.5, y: 0.1 }); if (!kap3) vGlow(77.4, 0.7, 71.5, 0.9, [0.4, 0.85, 1], kor ? 0.5 * (1 - (lt - kap) / 0.9) : 0.24);
        if (lt < 23.6) vBB('it_eldiven', 81.5, 71.5, { y: 0.24, s: 0.72, e: 0.4 });
        yuz(kor ? 'anh0' : 'anh1', 85.64, 85.88, 0.64, 1.0, 71.03, { e: kor ? 0.15 : 0.6 });
        const p = glide(lt, [[0, 85.5, 76.2, 'n'], [8.8, 85.5, 76.2, 'n'], [10.2, 85.4, 73.2, 'n'], [11.6, 82.55, 72.7, 'w'], [24.8, 82.55, 72.7, 'w'], [26.0, 85.3, 72.7, 'e'], [26.8, 85.3, 71.75, 'n'], [27.2, 85.32, 71.7, 'e'], [31.4, 85.32, 71.7, 'e'], [32.4, 85.4, 73.3, 's'], [34, 85.5, 76.2, 's']]);
        const al = lt > 22.8 && lt < 23.8; if (lt < kap + 3) cem('cemB', { x: p.x, z: p.z, dir: p.dir }, t, lt >= 23.6 ? { item: 'eldiven', ang: 0, lift: 0.14 } : { lean: al ? 0.1 : 0 });
        const b = lt * 1.2, bag = Math.floor(b) % 3, kz = 72.55; person({ who: 'kpt', x: 79.5, z: kz, dir: lt < 4.8 ? 's' : kor ? 's' : bag === 2 ? 'w' : 'e', t, shake: kor ? 0 : 0.018 }); person({ who: 'hop', x: 80.75, z: kz + 0.05, dir: kor ? 's' : 'w', t, ph: 2, shake: kor ? 0 : 0.014 });
        tell('MEKİĞİ KİM ÇAĞIRDI?!', 79.5, kz, 4.6, 6.4, lt, C.kpt); tell('Ben değil!', 80.75, kz, 6.6, 7.9, lt, C.hop); tell('Ben de değil.', 77.4, 71.4, 8.1, 9.6, lt, C.ai); tell('ÜÇÜMÜZDEN BİRİ!', 79.5, kz, 9.8, 11.6, lt, C.kpt);
        tell('Pardon.', p.x, p.z, 11.8, 13.0, lt, C.cem); tell('PARDON DEDİN! SENSİN!', 79.5, kz, 13.2, 15.2, lt, C.kpt); tell('BEN DEMEDİM!', 80.75, kz, 15.5, 17.0, lt, C.hop, 1.6); tell('Bu eldivenler birinin mi?', p.x, p.z, 17.2, 19.2, lt, C.cem); tell('SENİN YÜZÜNDEN!', 79.5, kz, 19.3, 20.8, lt, C.kpt, 1.6); tell('...', p.x, p.z, 21.0, 22.0, lt, C.cem); tell('Alıyorum o zaman.', p.x, p.z, 23.4, 25.6, lt, C.cem);
        tell('Boşa yanmasın.', p.x, p.z, 28.4, 30.6, lt, C.cem); tell('Hoşça kal, Kapt—', 77.4, 71.4, 30.9, 31.8, lt, C.ai);
        tell('...', 80.75, kz, 33.2, 34.4, lt, C.hop); tell('Kim kapattı?', 79.5, kz, 34.8, 36.6, lt, C.kpt); tell('SEN KAPATTIN!', 80.75, kz, 37.0, 38.6, lt, C.hop); tell('BEN Mİ?!', 79.5, kz, 38.8, 40.4, lt, C.kpt);
      } },

    // 8 — YATAKHANE: ışık
    { id: 'isik', dur: 40, card: ['YATAKHANE · 08.41', 'AMPUL'], shots: [], draw() {} },
  ];
  // Son sahne: önce karanlıkta ampul, sonra ışık odanın gerçekten ne hâlde olduğunu gösterir
  {
    const YAK = 15.6, POP = 57.4, S = SCENES[7]; S.dur = DUR - SCENES.slice(0, 7).reduce((a, s) => a + s.dur, 0);
    S.radio = [[45.6, 49.2, 'HOPARLÖR', 'Mekik kalkıyor. Son çağrı. Gelen gelsin.', '#ffb23a']];
    S.shots = [
      [0, 'yatak', [[0, 28.2, 0.85, 14.8, 4.8, 24, 0], [4.2, 27.0, 0.95, 14.6, 4.7, 23, 0], [15.4, 27.0, 1.0, 14.5, 4.0, 22, 0]]],
      [YAK, 'yatakAcik', [[0, 27.0, 1.0, 14.5, 4.1, 22, 0], [1.4, 27.0, 1.0, 14.5, 4.1, 22, 0], [6.0, 25.8, 0.9, 13.9, 11.4, 23, 0], [12, 25.6, 0.95, 13.8, 12.4, 23, 0]]],
      [28.0, 'yatakAcik', [[0, 26.6, 0.8, 14.6, 7.8, 25, 0], [12, 26.8, 0.8, 14.7, 7.0, 24, 0]]],
      [40.4, 'yatakAcik', [[0, 27.0, 0.8, 14.8, 6.0, 23, 0], [17.0, 27.0, 0.82, 14.8, 5.2, 22, 0]]],
    ];
    S.draw = (lt, t, R) => {
      const kor = lt < YAK || lt > POP; if (lt < POP) ist(lt < YAK ? 19 : lt < 45 ? 7 : 4);
      if (lt < YAK) { R.amb = [0.22, 0.23, 0.32]; R.tint = [0.72, 0.78, 1]; } else { R.amb = [0.4, 0.4, 0.46]; R.shake = 0.012 + hit(lt, 24.6, 2) * 0.08 + hit(lt, 51.6, 2) * 0.1; }
      if (lt > POP) R.kara = 1;
      const titr = lt > 54.6 && lt < POP && Math.sin(lt * 47) + Math.sin(lt * 31) > 0.7; if (titr) { R.amb = [0.16, 0.17, 0.24]; R.tint = [0.7, 0.75, 1]; }
      oda(lt < 6.6 ? 'duyY' : lt < 12.2 ? 'duyB' : lt < YAK || titr ? 'duyK' : 'duyA');
      if (lt >= YAK && !titr) vGlow(YDUY, 1.1, 14.12, 0.95, [1, 0.86, 0.55], 0.5 + hit(lt, YAK, 3) * 0.5);
      if (lt >= YAK) {
        kabuk(27.7, 15.5);
        // dışarısı: istasyonun geri kalanı
        [['enkaz2', 24.0, 3.2, -4.6, 1.15, 0.12, 0], ['enkaz0', 29.6, 1.0, -4.6, 1.2, -0.1, 2], ['enkaz1', 18.6, 5.0, -2.8, 1.1, 0.3, 4], ['enkaz3', 21.6, 7.0, -1.9, 0.7, -0.4, 1]].forEach(([n, x, z, y, s, r, ph]) => { const X = x + Math.sin(t * 0.16 + ph) * 0.5, Y = y + Math.sin(t * 0.23 + ph) * 0.15; vBB(n, X, z, { y: Y, s, rot: r + Math.sin(t * 0.12 + ph) * 0.06, e: 0.5, tint: [0.74, 0.74, 0.86] }); vBB(`yangin${n[5]}_${Math.floor(t * 8 + ph) % 4}`, X, z + 0.05, { y: Y, s, rot: r + Math.sin(t * 0.12 + ph) * 0.06, e: 1 }); vGlow(X + 0.3, Y + 1.6 * s, z + 0.06, 1.7 * s + Math.sin(t * 9 + ph) * 0.1, [1, 0.5, 0.18], 0.4); });
        for (let i = 0; i < 5; i++) { const T0 = 18 + i * 7.3, d = lt - T0; if (d > 0 && d < 1.1) { vGlow(18.5 + hash(i, 3) * 10, -1.6 + hash(i, 4) * 1.6, 3.5, 0.4 + d * 2.6, [1, 0.7, 0.35], 0.9 * (1 - d / 1.1)); burst(lt, T0, 18.5 + hash(i, 3) * 10, -1.4 + hash(i, 4) * 1.6, 3.6, 22, SPARK, { v: 5, g: 0, up: 1, life: 1.1, seed: i }); } }
        const sur = (a, v, x0) => x0 + (lt - a) * v;
        [[17.0, 1.1, 18.5, 10.2, 0.9, 0], [19.4, 1.3, 18.0, 8.6, 1.5, 2], [30, 1.0, 19, 9.6, 1.1, 1], [44, 1.2, 18.5, 10.4, 0.7, 3]].forEach(([a, v, x0, z, y, ph]) => { const x = sur(a, v, x0); if (lt > a && x < 33) balik(x, z, 'e', t, { y, ph, uzay: 1 }); });
        if (lt > 19.6) person({ who: 'guv', x: 27.4 - (lt - 19.6) * 0.3, z: 9.4, dir: 's', t, y: 0.2 + Math.sin(t * 0.7) * 0.2, rot: (lt - 19.6) * 0.45, noShadow: true });
        if (lt > 22.6) person({ who: 'pal', x: 19.6 + (lt - 22.6) * 0.32, z: 10.0, dir: 's', t, y: -0.1 + Math.sin(t * 0.8) * 0.15, rot: -(lt - 22.6) * 0.5, noShadow: true });
        if (lt > 21) vBB('it_pasta', 20.6 + (lt - 21) * 0.36, 10.1, { y: 0.9 + Math.sin(t * 0.9) * 0.12, s: 0.8, rot: (lt - 21) * 0.4 });
        if (lt > 34) person({ who: 'kar', x: 18.6 + (lt - 34) * 0.4, z: 8.4, dir: 's', t, y: 0.5, rot: (lt - 34) * 0.35, noShadow: true });
        [[21.6, 14.35, 0.95], [22.5, 14.2, 0.7]].forEach(([x, z, s], i) => amip('amip', x, z + 0.0, t, s * ss(20 + i * 8, 26 + i * 8, lt), i * 3));
      }
      const D = ss(0.4, 0.8, lt) - ss(2.2, 2.6, lt) + ss(31.4, 31.8, lt); airlock('kapi', 28, 13, D);
      const p = glide(lt, [[0, 28.5, 12.5, 's'], [0.8, 28.5, 12.5, 's'], [2.0, 28.5, 14.8, 's'], [3.6, 26.6, 14.75, 'w'], [YAK + 6.4, 26.6, 14.75, 'e'], [YAK + 7.4, 26.72, 15.6, 's']]);
      const el = Math.max(uz(lt, 6.0, 0.6), uz(lt, 11.6, 0.7), uz(lt, YAK - 0.5, 0.3)), dir = lt < 3.6 ? p.dir : lt < 7.4 ? 'e' : lt < 10.8 ? 's' : lt < YAK + 6.4 ? 'e' : lt < 33.6 ? 's' : lt < 44 ? 'e' : 's';
      if (lt < POP) cem('cemE', { x: p.x + el * 0.18, z: p.z, dir }, t, { y: el * 0.06, item: lt < 6.0 ? 'ampul' : lt < 11.4 ? 'yanik' : null, ang: 0, lift: 0.05 });
      if (lt > 31.6 && lt < POP) { const j = glide(lt, [[31.6, 28.5, 12.6, 's'], [32.0, 28.5, 12.6, 's'], [33.4, 28.5, 14.7, 's'], [40.0, 28.5, 14.7, 's'], [41.2, 27.75, 15.62, 'w']]), y = sip(lt, [37.4, 50.6, 53.6]); cup({ who: 'joe', x: j.x, z: j.z, dir: lt < 33.4 ? 's' : lt < 41.2 ? 'w' : 's', shake: 0.01 }, 'kahve', t, y);
        tell('E-eldiven bulmuşsun.', j.x, j.z, 33.8, 35.8, lt, C.joe); tell('Kalın bir... b-bez de olurdu.', j.x, j.z, 41.6, 44.0, lt, C.joe); tell('Y-yok. Güzel ışık.', j.x, j.z, 52.0, 54.2, lt, C.joe); }
      tell('Eldiven tamam.', p.x, p.z, 3.8, 5.6, lt, C.cem); tell('...', p.x, p.z, 7.6, 8.6, lt, C.cem); tell('Soğumuş.', p.x, p.z, 8.8, 10.8, lt, C.cem);
      tell('Oh be.', p.x, p.z, YAK + 1.6, YAK + 3.6, lt, C.cem); tell('Sakin bir gündü.', p.x, p.z, 25.0, 27.6, lt, C.cem); tell('Kaptanındı. Kimse istemedi.', p.x, p.z, 36.2, 38.8, lt, C.cem); tell('...', p.x, p.z, 44.2, 45.4, lt, C.cem); tell('Mekiğe mi gidecektin?', p.x, p.z, 49.6, 51.8, lt, C.cem);
    };
    S.POP = POP;
  }
  const SON = SCENES.slice(0, 7).reduce((a, s) => a + s.dur, 0) + SCENES[7].POP;
  const film = M.bitir(SCENES, { kapak: SON - 36, nota: TUR_SES, kart: ({ t, g, u, W, H, txt }) => {
    const d = t - SON; if (d < 0) return; g.fillStyle = '#07070d'; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
    const s = 1 - ss(17.6, 18.6, d);
    if (d < 4.4) { txt('...', 0.5, 0.44, 24, C.cem, 700, 'center', ss(0.8, 1.0, d) * (1 - ss(1.7, 1.9, d))); txt('Ah.', 0.5, 0.44, 24, C.cem, 700, 'center', ss(2.0, 2.1, d) * (1 - ss(3.0, 3.2, d))); txt('S-sıcak mı?', 0.5, 0.52, 24, C.joe, 700, 'center', ss(3.0, 3.2, d) * (1 - ss(4.1, 4.3, d))); return; }
    txt('ASİSTANIN TURU', 0.5, 0.22, 52, '#ffffff', 900, 'center', ss(4.5, 5.2, d) * s); txt('TUR RAPORU', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(5.8, 6.2, d) * s);
    [['İstasyon bütünlüğü', '%3'], ['Mekiği çağıran', 'Bilinmiyor'], ['Hain', 'Yoktu'], ['Tarikat', 'Dört dakika kalmıştı'], ['Asistan', 'Görevini tamamladı']].forEach(([a, b], i) => { const k = ss(6.6 + i * 0.9, 6.9 + i * 0.9, d) * s, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#7fe07f' : '#ffffff', 700, 'left', k); });
  } });
  // Kurgu: tutulan aralıklar (sahne saati)
  return KURGU(film, SCENES, {
    ampul: [[0, 7.7], [17.4, 22.1], [23.6, 26.0, 1.6], [31.8, 36.0]],
    kargo: [[0, 10.05], [14.2, 15.6], [17.4, 21.2], [25.4, 27.2], [28.3, 32.4], [33.6, 36.1], [39.2, 42.7]],
    koridor: [[0, 3.0, 1.4], [3.0, 6.9], [8.0, 12.7], [14.4, 17.6], [21.3, 25.9], [28.4, 32.1], [36.2, 38.8]],
    muh: [[0, 3.8, 1.4], [4.1, 12.75], [17.6, 19.9], [21.3, 23.3], [25.0, 28.8], [30.6, 37.0], [37.5, 39.8], [40.1, 46.6]],
    sapel: [[0, 2.6], [4.7, 9.0], [10.5, 12.0], [12.9, 18.0], [19.0, 26.2], [32.9, 35.3], [36.8, 39.3]],
    revir: [[0, 5.2, 1.4], [9.6, 13.3], [16.2, 24.4], [28.5, 30.4], [33.2, 36.7], [39.3, 46.9], [48.1, 49.7], [51.5, 54.2]],
    kopru: [[0, 4.2], [4.5, 15.2], [17.1, 19.2], [23.2, 25.6], [27.2, 30.8], [30.8, 32.2, 1], [34.7, 40.5]],
    isik: [[0, 5.6, 1.35], [5.9, 6.9], [8.7, 10.7], [11.3, 12.6], [14.9, 22.0], [24.9, 27.6], [33.6, 38.8], [41.5, 44.0], [45.5, 49.0], [49.5, 54.3], [55.2, 57.9], [59.3, 61.8, 1], [61.8, 71.4, 1], [74.4, 76, 1]],
  });
};
