'use strict';
/* Greenshift: tehdidi olmayan bir vardiya, suç dramı gibi çekilir. Kimse şaka yapmaz; komik olan, herkesin tek bir suça muhtaç olmasıdır.
   Sorgu odası → bar → kırmızı düğme → tünelde gizli anlaşma → koridorda koşu → yine sorgu odası. Karakterler düz piksel kalır, ışık odayı kurar (isik + duz).
   Motor: src/film25/motor.js, koridor: src/film25/ucleme.js, sorgu, bar, makam ve tünel bu filmin setleridir, ses: src/greenshift/sound.js */
const FILM = async () => {
  const DUR = 108.4, TZ = 14, OZ = 13.78, MX = 25.5, PZ = 13.45, GZ = 15.75;      // tezgâhın karesi, oturanların hizası; sorgu masası, sanık, memur
  const ODA = ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '###########'], BOS = (r, i) => (i ? r : ' '.repeat(r.length));
  const kur = (rows, o = {}) => ({ rgn: [12, 44, 4, 26], tavan: true, empty: true, kis: 1, hale: 0.4, build: { x: 20, z: 10, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows }, table: [], boost: [], ...o });
  const SM = { table: [[25, 14, 'tb_reinf_0']] }, KM = { table: [[25, 14, 'tb_reinf_4'], [26, 14, 'tb_reinf_8']] };
  const bar = { ...kur([]), rgn: [15, 43, 6, 24], cut: 17, saydam: 0.35, build: { x: 19, z: 11, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [],
    rows: ['###########PPPP#####', '#..................#', '#..................#', '#..................#', '#..................#', '#..................#', '####################'] },
    table: [22, 23, 24, 25, 26, 27, 28, 29].map((x) => [x, TZ, `tb_reinf_${x === 22 ? 4 : x === 29 ? 8 : 12}`]) };
  const SETS = { ...UC_SEC('koridor'), bar, on: kur(ODA, { cut: 17, ...SM }), arka: kur(ODA.map(BOS), SM), makam: kur(['#############', ...Array(7).fill('#...........#'), '#############'], { cut: 17, ...KM }),
    tunel: kur(['####################', '....................', '....................', '####################'], { cut: 13, build: { x: 16, z: 10, floor: 's88', core: [0, 0, 0, 0, 's88'], props: [], rows: ['####################', '....................', '....................', '####################'] } }) };
  const ITEMS = { ...UC_ITEMS, korna: { n: 'it_korna', g: [25, 25], ax: -45, s: 0.8 }, kutu: { n: 'it_kutu', g: [15.5, 12], ax: 0, s: 0.62 }, fener: { n: 'fenerA', g: [16, 11], ax: 180, s: 0.6, e: 0.12 } };
  const M = await MOTOR25({ assets: GS_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.9 });
  if (!M) return null;
  const { clamp, lerp, ss, hit, vBB, vFlat, vShadow, vGlow, tell, glide, person, yuz, esya, hud } = M;
  const { C: C0 } = UCLEME(M), C = { ...C0, vek: '#c890ff', gal: '#e8e4d8', bart: '#c8a8ff', asi: '#b8c4d8', atm: '#ffd86b', c4: '#c8e0ff' };
  const N = [23.2, 24.28, 25.36, 26.44, 27.52, 28.6];                                // altı tabure
  const los = (R, amb, o = {}) => { R.amb = amb; R.harita = o.harita ?? 0; R.oz = o.oz ?? 0.3; R.taban = o.taban ?? 0.16; };
  const takip = (R, x, z, o = {}) => { const r = Math.PI / 180; R.cam = { tx: x, ty: o.y ?? 0.8, tz: z, dist: o.d ?? 7, tilt: (o.eg ?? 10) * r, yaw: (o.yaw ?? 0) * r, fov: o.fov ?? 22, roll: (o.roll ?? 0) * r }; };

  // --- SORGU ODASI: tek lamba, iki kişi
  const TEPE = (k, t, o = {}) => ({ p: [MX + Math.sin(t * 1.3) * 0.16, 2.75, 13.95], hedef: [MX + Math.sin(t * 1.3) * 0.34, 0, 14.1], aci: 36, yum: 0.5, renk: '#ffd9a0', guc: 3.2 * k, r: 7, golge: 1, huzme: 0.7 * k, ...o });
  const sorgu = (arka, t, o = {}) => {
    vShadow(MX, PZ, 0.4, 0.5); if (!arka) vBB('sandalye', MX, PZ - 0.06, { s: 1.02, e: 0.1 });
    if (!o.sanikYok) person({ who: 'cem', x: MX, z: PZ, dir: arka ? 'n' : 's', t, noShadow: true });
    if (!o.memurYok) person({ who: 'guv', x: MX + (o.gx || 0), z: GZ, dir: arka ? 's' : 'n', t, item: arka ? 'defter' : null, ang: 4, lift: 0.04 });
    if (!arka && !o.lambaYok) vBB('lamba', MX - 0.36, 14.35, { y: 0.503, s: 0.62, e: 0.12 }); vFlat('it_kagit', MX - 0.05, 14.35, MX + 0.45, 14.85, 0.506, { e: 0.06 });
  };
  const sorguIsik = (R, k, t, arka) => {
    los(R, [0.045, 0.052, 0.08], { taban: 0.05 + 0.13 * k }); R.isik.push(TEPE(k, t));
    if (arka) R.isik.push({ p: [MX - 0.4, 0.95, 15.1], hedef: [MX, 0.9, GZ], aci: 70, renk: '#ffc080', guc: 1.5 * k, r: 4 }, { p: [MX - 2.2, 2.1, 17], hedef: [MX, 0.9, GZ], aci: 45, renk: '#5f86d8', guc: 1.6, r: 5 });
    else R.isik.push({ p: [MX - 2.6, 1.6, 12.2], hedef: [MX, 0.8, 15.2], aci: 50, renk: '#5f86d8', guc: 1.8 * (0.3 + 0.7 * k), r: 7 });
  };

  // --- BAR: herkes kendi ışığının altında yalnız
  const OTUR = ['vekelma', 'galen', 'pal', 'nova', 'c4', 'c7'], BARDAK = ['ic_vek', 'ic_galen', 'ic_pal', 'ic_kpt', 'ic_c4', 'ic_c7'];
  const barDekor = (R, t, sonuk = 1, bos = 1) => {
    los(R, [0.05, 0.05, 0.075], { taban: 0.13, oz: 0.35 }); yuz('tabela', 22.5, 24.9, 0.3, 1.36, 12.02, { e: 0.35 }); yuz('saat1402', 25.55, 26.23, 0.96, 1.32, 12.02, { e: 0.3 }); yuz('ekranY', 27.68, 28.38, 0.76, 1.32, 12.02, { e: 0.3 });
    esya('ickiM', 21.2, 12.6, 1.25); N.forEach((x) => { vShadow(x, 13.72, 0.34, 0.5); vBB('tabure', x, 13.7, { s: 1, e: 0.16 }); });
    ['si0', 'si1', 'si2', 'si3'].forEach((n, i) => vBB(n, 29.16 + i * 0.22, TZ + 0.3, { s: 0.55, y: 0.503, e: 0.2 }));
    N.forEach((x, i) => { const k = i === 3 ? sonuk : i === 5 ? bos : 1; R.isik.push({ p: [x, 2.5, 14.0], hedef: [x, 0, 13.95], aci: 17, yum: 0.55, renk: '#ffc48a', guc: 5.2 * k, r: 6, golge: i > 1 ? 1 : 0, huzme: 0.34 * k }); });
  };

  // --- MAKAM: kaptan, kırmızı düğme, itiraz eden yapay zekâ
  const makam = (R, lt, t, o = {}) => {
    const k = o.dugme ?? (0.7 + 0.3 * Math.sin(t * 3.4)), al = o.alarm || 0; los(R, [0.04, 0.045, 0.075], { taban: 0.12 });
    vFlat('dugme', 25.62, 14.24, 26.38, 14.7, 0.512, { e: 0.15 + 0.75 * k }); vGlow(26, 0.6, 14.5, 0.5, [1, 0.15, 0.1], 0.4 * k);
    esya('ai' + Math.floor(t * 5) % 5, 23.5, 13.2, 1.15, { e: 0.45, y: 0.22 }); person({ who: 'kpt', x: 26, z: o.z ?? 13.42, dir: o.dir || 's', t });
    R.isik.push({ p: [26, 0.66, 14.55], hedef: [26, 1.1, 12], aci: 78, yum: 0.8, renk: '#ff3424', guc: 3.8 * k, r: 5.5, golge: 1 }, { p: [23.5, 0.95, 13.6], hedef: [25.6, 0.5, 14.2], aci: 78, yum: 0.8, renk: '#58c4ff', guc: 2.6, r: 5.5, golge: 1 }, { p: [28.6, 2.2, 12], hedef: [26.6, 0.4, 14], aci: 40, renk: '#8a9ad0', guc: 1.6, r: 6 });
    if (al) { const a = t * 6; R.isik.push({ p: [26, 2.2, 14.2], hedef: [26 + Math.cos(a) * 4, 0.6, 14 + Math.sin(a) * 3], aci: 44, yum: 0.8, renk: '#ff2418', guc: 6 * al, r: 9, huzme: 0.3 }); }
  };

  // --- KORİDOR: lamba lamba ilerleyen ışık. renk(i): i numaralı lambanın rengi
  const lambalar = (R, x, renk, guc = 2.6) => { const i0 = Math.round(x / 4.4); for (const i of [i0, i0 - 1, i0 + 1, i0 - 2, i0 + 2, i0]) { const X = i * 4.4; R.isik.push({ p: [X, 2.1, 93.2], hedef: [X, 0, 93.7], aci: 50, yum: 0.8, renk: renk(X), guc, r: 6, huzme: 0.1 }); }
    R.isik.pop(); R.isik.push({ p: [x - 3, 4, 92.9], hedef: [x, 0, 93.5], yon: 1, renk: renk(x), guc: 2.1, r: 9, golge: 1 }); };   // bütün gölgeler tek ışıktan düşer: hepsi aynı yöne uzanır
  const BEYAZ = '#ffe8c4', KIR = '#ff3020', YES = '#58e078';
  const GRUP = [['guv', 'defter', 4], ['pal', 'korna', -10], ['vekelma'], ['galen'], ['nova', 'kutu', 0], ['c4'], ['riot', 'cop', 60], ['hop', 'defter', 4], ['mahsul'], ['bart'], ['kar']];
  const kosu = (x, t, dir, ara = 0.92) => { person({ who: 'cem', x, z: 93.45, dir, t }); GRUP.forEach(([who, item, ang], i) => person({ who, x: x + 1.5 + i * ara, z: 93.3 + [0, 0.62, 0.2][i % 3], dir, t, ph: i, item, ang: ang ?? 0, lift: who === 'nova' ? -0.02 : 0.05 })); };

  const SCENES = [
    // 1 — SORGU: günün tek suçu
    { id: 'itiraf', dur: 15.2, sert: true, card: ['SORGU ODASI · 14.00', 'GREENSHIFT'], radio: [[0.5, 2.9, 'HOPARLÖR', 'Kod Yeşil. Bilinen tehdit yok.', '#7fe07f']], shots: [
      [0, 'on', [[0, MX, 1.0, 13.9, 9.6, 9, 0], [4.4, MX, 0.94, 13.9, 7.6, 8, 0]]],
      [4.4, 'on', [[0, MX + 0.2, 0.92, 14, 5.4, 6, 13], [3.2, MX + 0.14, 0.94, 14, 4.8, 6, 10]]],
      [7.6, 'on', [[0, MX, 0.92, PZ, 2.9, 4, -12], [2.6, MX, 0.94, PZ, 2.4, 4, -9]]],
      [10.2, 'arka', [[0, MX - 0.05, 0.86, GZ, 3.1, -5, 172], [5, MX - 0.05, 0.92, GZ, 2.3, -6, 177]]],
    ],
      draw(lt, t, R) {
        const k = lt < 1.7 ? (lt < 1.0 ? 0 : Math.floor(lt * 16) % 3 ? 1 : 0.15) : 1, arka = lt >= 10.2; sorguIsik(R, k, t, arka);
        sorgu(arka, t, { gx: lt >= 4.4 && lt < 7.6 ? -0.34 : 0, memurYok: lt >= 7.6 && lt < 10.2, lambaYok: lt >= 7.6, sanikYok: arka });
        tell('Koştun.', MX, GZ, 3.1, 4.3, lt, C.guv, 1.5); tell('Yürüdüm.', MX, PZ, 4.7, 5.9, lt, C.asi, 1.42); tell('Hızlı yürüdün.', MX - 0.34, GZ, 6.1, 7.5, lt, C.guv, 1.5);
        tell('...İtiraf et.', MX, GZ, 10.9, 12.3, lt, C.guv, 1.42); tell('Ne olur.', MX, GZ, 13.3, 14.7, lt, C.guv, 1.42);
      } },

    // 2 — BAR: ampul titredi
    { id: 'bar', dur: 27.2, sert: true, card: ['BAR · 14.02', 'MUTLU SAATLER'], shots: [
      [0, 'bar', [[0, 25.9, 0.86, 13.8, 11.4, 9, -20], [7.4, 25.9, 0.9, 13.8, 9.2, 8, -9]]],
      [7.4, 'bar', [[0, 26.44, 1.08, 13.8, 4.2, 7, 8], [2.0, 26.44, 1.1, 13.8, 3.8, 7, 6]]],
      [9.4, 'bar', [[0, 25.9, 0.96, 13.8, 8.6, 8, 0], [4.4, 25.9, 0.96, 13.8, 8.2, 8, 0]]],
      [13.8, 'bar', [[0, 28.95, 1.02, 13.9, 4.8, 8, -14], [4.6, 28.95, 1.02, 13.9, 4.3, 8, -10]]],
      [18.4, 'bar', [[0, 29.3, 0.86, 13.7, 7.2, 7, 12], [8.8, 28.3, 0.88, 13.7, 5.0, 7, 3]]],
    ],
      draw(lt, t, R) {
        const tit = lt > 8.2 && lt < 9.2, kalk = ss(9.4, 9.55, lt) * (1 - ss(11.3, 11.9, lt)), git = 18.6, SES = 22.4; barDekor(R, t, tit && Math.sin(t * 47) > -0.3 ? 0.04 : 1, lt > SES + 1.0 ? 0.05 : 1);   // SES: kadrajın dışından gelen tek el silah; kimse kımıldamaz, boş taburenin lambası söner
        OTUR.forEach((who, i) => { if (i === 5 && lt > git) return; person({ who, x: N[i], z: OZ - 0.1 * kalk, dir: kalk > 0.3 || (tit && lt > 8.6) ? (i < 3 ? 'e' : i > 3 ? 'w' : 'n') : i === 5 && lt > 13.8 && lt < git ? 'e' : 's', t, y: 0.2625 + 0.2 * kalk, noShadow: true }); });
        BARDAK.forEach((n, i) => vBB(n, N[i] + 0.26, TZ + 0.42, { s: 0.62, y: 0.503, e: 0.6 }));
        const g = glide(lt, [[git, N[5] + 0.2, 13.2, 'e'], [git + 2.4, 37.4, 13.2, 'e']]); if (lt > git && lt < git + 2.4) person({ who: 'c7', x: g.x, z: g.z, dir: 'e', t });
        person({ who: 'bart', x: 30.35, z: 14.55, dir: lt > git && lt < git + 5.0 ? 'e' : 'w', t });
        R.shake = Math.max(R.shake, hit(lt, SES, 9) * 0.02);
        tell('Saat kaç?', N[1], OZ, 2.8, 4.0, lt, C.gal, 1.75); tell('14.02.', N[0], OZ, 4.2, 5.4, lt, C.vek, 1.75); tell("Az önce de 14.02'ydi.", N[1], OZ, 5.6, 7.3, lt, C.gal, 1.75);
        tell('...Güzeldi.', N[1], OZ, 12.1, 13.6, lt, C.gal, 1.75);
        tell('Ben biraz hava alayım.', N[5], OZ, 14.2, 15.8, lt, C.atm, 1.75); tell('Uzaydayız.', 30.35, 14.5, 16.0, 17.1, lt, C.bart, 1.5); tell('Biliyorum.', N[5], OZ, 17.2, 18.4, lt, C.atm, 1.75);
        tell('Hesabı ödemiş miydi?', N[4], OZ, 24.8, 26.6, lt, C.c4, 1.75);
      } },

    // 3 — MAKAM: gerekçe yok
    { id: 'makam', dur: 10.8, sert: true, card: ['KAPTAN ODASI · 14.20', 'KIRMIZI DÜĞME'], shots: [
      [0, 'makam', [[0, 25.9, 0.72, 14, 4.6, 14, -16], [3.2, 25.95, 0.8, 14, 3.9, 11, -10]]],
      [3.2, 'makam', [[0, 25, 0.86, 13.7, 6.4, 7, 10], [4.2, 25, 0.86, 13.7, 5.8, 7, 7]]],
      [7.4, 'makam', [[0, 25.95, 0.96, 13.45, 3.4, 4, 12], [3.4, 25.95, 0.96, 13.45, 2.8, 4, 8]]],
    ],
      draw(lt, t, R) {
        makam(R, lt, t, { dugme: lt > 9.3 ? 0.03 : undefined, dir: lt > 4.9 && lt < 9.0 ? 'w' : 's' });
        tell('Basıyorum.', 26, 13.42, 1.4, 2.8, lt, C.kpt, 1.46); tell('Gerekçe?', 23.5, 13.2, 3.5, 4.7, lt, C.ai, 1.5); tell('...Sıkıldım.', 26, 13.42, 5.4, 6.9, lt, C.kpt, 1.46); tell('Gerekçe değil.', 24.6, 13.42, 7.6, 9.1, lt, C.ai, 1.36);
      } },

    // 4 — BAKIM TÜNELİ: gizli anlaşma
    { id: 'tunel', dur: 14.2, sert: true, card: ['BAKIM TÜNELİ · 14.31', 'GİZLİ GÖRÜŞME'], shots: [
      [0, 'tunel', [[0, 25.4, 0.74, 12, 8.4, 5, -52], [5.2, 25.8, 0.8, 12, 6.2, 5, -34]]],
      [5.2, 'tunel', [[0, 26.1, 0.94, 12, 4.6, 4, 9], [6.6, 26.1, 0.96, 12, 3.9, 4, 5]]],
      [11.8, 'tunel', [[0, 26.4, 0.98, 12, 3.1, 4, 14], [2.4, 26.4, 0.98, 12, 2.8, 4, 12]]],
    ],
      draw(lt, t, R) {
        const son = lt > 13.1 ? 0 : 1, a = glide(lt, [[0, 20.2, 12.05, 'e'], [2.2, 25.55, 12.05, 'e']]), fis = lt > 5.6;
        los(R, [0.03, 0.036, 0.055], { taban: 0.04 + 0.12 * son, oz: 0.2 });
        person({ who: 'cem', ...a, dir: lt < 2.4 ? 'e' : lt > 7.0 && lt < 11 ? 'e' : 's', t }); person({ who: 'guv', x: 26.65, z: 12.0, dir: lt < 4 ? 'w' : 's', t, item: 'fener', ang: 14, lift: 0.02 });
        const el = [26.4, 0.62, 12.35]; R.isik.push({ p: el, hedef: lt < 4 ? [22, 0.5, 11.9] : [26.1, 1.5, 11], aci: lt < 4 ? 20 : 66, yum: 0.6, renk: '#fff0d0', guc: (lt < 4 ? 4.5 : 1.6) * son, r: 8, golge: 1, huzme: lt < 4 ? 0.4 * son : 0 },
          { p: [26.0, 0.12, 13.1], hedef: [26.1, 0.9, 11.2], aci: 56, yum: 0.8, renk: '#ffcf96', guc: (fis ? 2.4 : 1.2) * son, r: 5.5, golge: 1 }, { p: [18.5, 1.9, 12], hedef: [22, 0, 12], aci: 50, renk: '#4f78d8', guc: 3.4, r: 8, golge: 1, huzme: 0.2 }, { p: [33.5, 1.6, 12], hedef: [29, 0, 12], aci: 50, renk: '#ff7a30', guc: 1.8, r: 7 });
        tell('Takip edildin mi?', 26.65, 12, 2.2, 3.7, lt, C.guv); tell('Kim edecek?', 25.55, 12, 3.8, 5.1, lt, C.asi);
        tell('...Koşsana.', 26.65, 12, 5.9, 7.1, lt, C.guv, 1.5); tell('Ne?', 25.55, 12, 7.2, 8.25, lt, C.asi); tell('Koridorda. Azıcık.', 26.65, 12, 8.3, 9.9, lt, C.guv, 1.5); tell('Ceza yazarsın.', 25.55, 12, 10.1, 11.6, lt, C.asi); tell('Yazarım.', 26.65, 12, 11.9, 13.1, lt, C.guv, 1.42);
      } },

    // 5 — KORİDOR: günün ilk suçu
    { id: 'kos', dur: 23.2, sert: true, card: ['KORİDOR · 14.40', 'SUÇ MAHALLİ'], radio: [[16.4, 20.6, 'MERKEZ KOMUTA', 'Vardiyanız örnek gösterildi. Dört saat uzatıldı.', '#7fe07f']], shots: [
      [0, 'koridor', [[0, 77.4, 0.6, 93.5, 6.4, 5, 56], [2.4, 77.6, 0.7, 93.5, 4.8, 5, 50]]], [2.4, 'koridor', [[0, 72, 0.8, 93.5, 7, 12, 0]]], [6.6, 'koridor', [[0, 71.6, 0.84, 93.3, 6.4, 10, -10], [2.8, 71.2, 0.84, 93.3, 5.8, 10, -6]]],
      [9.4, 'makam', [[0, 25.95, 0.9, 13.6, 4.6, 6, -10], [2.6, 25.95, 0.86, 13.7, 3.4, 8, -6]]], [12.0, 'koridor', [[0, 72, 0.8, 93.5, 9, 12, 0]]], [16.2, 'koridor', [[0, 71.5, 0.84, 93.5, 10.6, 14, 6], [7, 71.5, 0.84, 93.5, 9.2, 13, 2]]],
    ],
      draw(lt, t, R) {
        if (lt < 9.4) {
          los(R, [0.15, 0.155, 0.19], { taban: 0.36, harita: 0.3, oz: 0.5 });
          if (lt < 2.4) { lambalar(R, 78, () => BEYAZ, 2.2); person({ who: 'cem', x: 78, z: 93.5, dir: 'w', t }); person({ who: 'guv', x: 80.2, z: 93.4, dir: 'w', t, item: 'defter', ang: 4, lift: 0.05 }); }
          else if (lt < 6.6) {
            const x = 78 - (lt - 2.4) * 3.7, g = x + 2 + Math.sin(lt * 2) * 0.2; lambalar(R, x, () => BEYAZ); takip(R, x + 0.6, 93.5, { d: 6.6, y: 0.78, eg: 8, yaw: lerp(-16, 12, (lt - 2.4) / 4.2), roll: Math.sin(lt * 5) * 0.8 });
            person({ who: 'cem', x, z: 93.5, dir: 'w', t }); person({ who: 'guv', x: g, z: 93.4, dir: 'w', t, item: 'defter', ang: 4, lift: 0.14 });
            tell('DUR! KOŞMAK YASAK!', g, 93.4, 2.7, 4.5, lt, C.guv); tell('BİLİYORUM!', x, 93.5, 4.7, 6.3, lt, C.asi);
          } else {
            const u = lt - 6.6, x = 76.6 - u * 5.4; lambalar(R, 71.4, () => BEYAZ);
            [['galen', 69.7, 92.75, 'e'], ['vekelma', 70.8, 92.7, 'e'], ['pal', 72.3, 92.75, 'e'], ['nova', 73.3, 92.7, 'e']].forEach(([w, X, z], i) => { const gec = x < X, k = Math.max(0, u - 2.25 - i * 0.1) * 5; person({ who: w, x: X - k, z, dir: gec ? 'w' : 'e', t, y: 0.14 * hit(u, 0.95 + i * 0.05, 7), item: w === 'pal' ? 'korna' : null, ang: -10, lift: 0.05 }); });
            person({ who: 'cem', x, z: 93.8, dir: 'w', t }); person({ who: 'guv', x: x + 1.9, z: 93.75, dir: 'w', t, item: 'defter', ang: 4, lift: 0.14 });
            tell('BİR SUÇ!', 70.8, 92.7, 1.0, 2.2, u, C.vek, 1.55);
          }
        } else if (lt < 12.0) {
          const u = lt - 9.4, B = 1.5; makam(R, u, t, { dugme: u > B ? 1.3 : 0.7, alarm: ss(B, B + 0.15, u), z: 13.42 + 0.1 * hit(u, B, 6) }); R.punch = hit(u, B, 6) * 0.1; R.shake = hit(u, B, 6) * 0.03; R.red = u > B ? 0.2 + 0.14 * Math.sin((u - B) * 9) : 0;
          tell('GEREKÇE BULDUM!', 26, 13.42, 0.3, 2.4, u, C.kpt, 1.46);
        } else if (lt < 16.2) {
          const u = lt - 12, x = 79.6 - u * 4.1, a = t * 6; los(R, [0.17, 0.08, 0.1], { taban: 0.36, harita: 0.16, oz: 0.45 }); lambalar(R, x + 2.2, () => KIR, 2.8); R.red = 0.1 + 0.08 * Math.sin(t * 9); takip(R, x + 2.6, 93.5, { d: 9.4, y: 0.8, eg: 9, yaw: lerp(14, -12, u / 4.2), roll: Math.sin(lt * 5) * 0.8 });
          kosu(x, t, 'w'); tell('HONK!', x + 2.42, 93.9, 0.8, 2.0, u, C.pal, 1.55); tell('YAKALAYIN! YAVAŞÇA!', x + 1.5, 93.3, 2.2, 4.0, u, C.guv, 1.55);
        } else {
          const u = lt - 16.2, yan = (X) => (u > 1.7 + (X - 62) * 0.09 ? YES : KIR), y = ss(1.7, 3.4, u); los(R, [lerp(0.12, 0.07, y), lerp(0.06, 0.12, y), 0.09], { taban: 0.34, harita: 0.16, oz: 0.45 }); lambalar(R, 71.5, yan, 2.6);
          person({ who: 'cem', x: 66.2, z: 93.45, dir: 's', t }); GRUP.forEach(([who, item, ang], i) => { const git = who === 'c4' ? Math.max(0, u - 3.2) : 0, X = 67.4 + i * 0.86 + git * 3.6; if (git < 1.7) person({ who, x: X, z: git ? 92.95 : 93.3 + [0, 0.62, 0.2][i % 3], dir: git ? 'e' : 's', t, ph: i, item, ang: item === 'cop' ? 100 : ang ?? 0 }); }); R.shake = hit(u, 5.7, 9) * 0.02;   // biri daha hava almaya çıkar; ses kadrajın dışından gelir, kimse dönüp bakmaz
          tell('...honk.', 68.26, 93.9, 3.4, 4.7, u, C.pal, 1.5);
        }
      } },

    // 6 — SORGU: yarın
    { id: 'yarin', dur: 10.6, sert: true, card: ['', ''], shots: [
      [0, 'on', [[0, MX + 0.2, 0.92, 14, 5.0, 6, 13], [5, MX + 0.14, 0.94, 14, 4.4, 6, 10]]],
      [5.0, 'arka', [[0, MX - 0.05, 0.88, GZ, 2.9, -5, 174], [4.2, MX - 0.05, 0.92, GZ, 2.2, -6, 178]]],
      [9.2, 'on', [[0, MX, 0.96, 13.9, 8.4, 9, 0], [1.4, MX, 0.96, 13.9, 8.6, 9, 0]]],
    ],
      draw(lt, t, R) {
        const arka = lt >= 5 && lt < 9.2, k = lt > 9.9 ? 0 : 1; sorguIsik(R, k, t, arka); if (!k) { R.taban = 0.02; R.amb = [0.012, 0.014, 0.024]; }
        sorgu(arka, t, { gx: lt < 5 ? -0.34 : 0, sanikYok: arka });
        tell('Yarın yine koşar mıyız?', MX, PZ, 1.0, 2.8, lt, C.asi, 1.42); tell('Yasak.', MX - 0.34, GZ, 3.3, 4.6, lt, C.guv, 1.5); tell('...Dokuzda.', MX, GZ, 7.5, 9.0, lt, C.guv, 1.42);
      } },
    { id: 'son', dur: 0, card: ['', ''], shots: [[0, 'bar', [[0, 26, 0.8, 13.8, 9, 13, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  const film = M.bitir(SCENES, { kapak: 20.4, nota: GS_SES, kart: ({ t, g, W, H, txt }) => {
    const s = SCENES.at(-1), d = t - s.t0; if (d < 0) return; const e = 1 - ss(s.dur - 0.9, s.dur - 0.2, d); g.fillStyle = '#060c08'; g.globalAlpha = 1; g.fillRect(0, 0, W, H);
    txt('GREENSHIFT', 0.5, 0.22, 52, '#7fe07f', 900, 'center', ss(0.1, 0.5, d) * e); txt('TUR RAPORU', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(0.5, 0.9, d) * e);
    [['Tehdit', 'Yoktu'], ['Suç', '1'], ['Suç ortağı', 'Herkes'], ['Hava almaya çıkan', '2, hesapları açık'], ['Merkezin notu', 'Böyle devam']].forEach(([a, b], i) => { const k = ss(0.9 + i * 0.6, 1.2 + i * 0.6, d) * e, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#7fe07f' : '#ffffff', 700, 'left', k); });
  } });
  return { ...film, SCENES };
};
