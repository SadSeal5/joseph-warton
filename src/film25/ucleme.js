'use strict';
/* Üçlemenin (Asistanın Turu, Aynı Beş Dakika, Mekik Çağrıldı) ortak setleri, eşyaları, renkleri ve küçük yardımcıları.
   Kullanım: const { balik, amip, ... } = UCLEME(M) (M: MOTOR25 dönüşü). Film yalnız kullandığı setleri seçer: UC_SEC('koridor', 'revir'). */
const UC_SEC = (...n) => Object.fromEntries(n.map((k) => [k, UC_SETS[k]]));
const UC_SETS = {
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
UC_SETS.sapelKor = { ...UC_SETS.sapel, boost: [] }; UC_SETS.kopruKor = { ...UC_SETS.kopru, boost: [[79.5, 71, 5, '#ff3a30', 0.22]] };
const UC_ITEMS = {
  ampul: { n: 'it_ampul', g: [15, 17], ax: 0, s: 0.85, e: 0.5 }, yanik: { n: 'it_ampulY', g: [15, 17], ax: 0, s: 0.85 }, muz: { n: 'it_muz', g: [15, 20], ax: 0, s: 0.6 }, kabuk: { n: 'it_kabuk', g: [16, 18], ax: 0, s: 0.62 }, pasta: { n: 'it_pasta', g: [16, 20], ax: 0, s: 0.85 },
  defter: { n: 'it_defter', g: [16, 22], ax: 0, s: 0.62 }, seker: { n: 'it_seker', g: [16, 18], ax: 0, s: 0.56 }, pda: { n: 'it_pda', g: [16, 22], ax: 0, s: 0.6 }, paspas: { n: 'it_paspas', g: [21, 13], ax: -135, s: 1.0 }, cop: { n: 'it_cop', g: [10, 24], ax: 45, s: 0.48, e: 0.6 },
  anahtar: { n: 'it_anahtar', g: [23, 24], ax: -45, s: 0.52 }, fis: { n: 'it_fis', g: [16, 18], ax: 0, s: 0.36 }, olcer: { n: 'it_olcer', g: [16, 20], ax: 0, s: 0.55 }, eldiven: { n: 'it_eldiven', g: [16, 16], ax: 0, s: 0.7 }, kahve: { n: 'it_kahve', g: [15.5, 21], ax: 0, s: 0.6 },
};
Object.assign(UC_SETS, {
  bar: { rgn: [96, 119, 72, 92], cut: 84, hide: ['107,81', '101,83', '102,83', '101,83:prop', '102,83:prop', '104,82:prop', '103,82:prop', '102,82:prop'], boost: [[103.5, 82.4, 6.2, '#ffc48c', 0.95]] },
  liman: { rgn: [66, 84, 133, 149], cut: 146, boost: [[75.5, 144, 8, '#ffe6c0', 0.95]] },
  // toplantı odası: kapısı güney duvarında. disKapi: koridor tarafı (oda görünmez), parti: duvar kesik, içerisi görünür
  disKapi: { rgn: [16, 36, 7, 24], cut: 21, empty: true, build: { x: 20, z: 11, floor: 's12', core: [21, 30, 12, 15, 's358'], props: [],
    rows: ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#####D######', '............', '............', '............', '############'] }, boost: [[25.5, 18.2, 6, '#dfe8ff', 1.0], [29.5, 18.4, 5, '#dfe8ff', 0.6]] },
  // mekik: kuzeyi boydan boya pencere, arkası uzay
  mekik: { rgn: [14, 42, 5, 24], cut: 17, saydam: 0.3, empty: true, build: { x: 19, z: 11, floor: 's88', core: [20, 33, 12, 16, 's12'], props: [],
    rows: ['#PPPPPPPPPPPPPP#', '#..............#', '#..............#', '#..............#', '#..............#', '#..............#', '################'] }, boost: [[26.5, 14.6, 8, '#e8f0ff', 1.05]] },
});
UC_SETS.parti = { ...UC_SETS.disKapi, cut: 16, boost: [[25.5, 13.8, 7, '#ffe2b4', 1.2], [25.5, 18.2, 5, '#dfe8ff', 0.5]] };
UC_SETS.partiKor = { ...UC_SETS.disKapi, cut: 16, boost: [[25.5, 18.6, 4, '#dfe8ff', 0.7]] };
// Pozlama [kis, hale]: aydınlık setler beyazlamasın. Karanlık çeşitler (…Kor) kısılmaz; film isterse kendi setinde ezer
Object.entries({ koridor: [0.78, 0.45], revir: [0.66, 0.4], kopru: [0.8, 0.5], yatak: [1, 0.6], yatakAcik: [1, 0.6], kargo: [0.8, 0.45], muh: [0.82, 0.45], sapel: [0.8, 0.45], bar: [0.76, 0.4], liman: [0.82, 0.45], disKapi: [0.94, 0.5], parti: [0.8, 0.45], mekik: [0.88, 0.5] })
  .forEach(([k, [kis, hale]]) => Object.assign(UC_SETS[k], { kis, hale }));
Object.assign(UC_ITEMS, {
  bicak: { n: 'it_bicakK', g: [16, 26], ax: 0, s: 0.8 }, bicakT: { n: 'it_bicak', g: [16, 26], ax: 0, s: 0.8 }, sos: { n: 'it_sos', g: [16, 20], ax: 0, s: 0.7 }, kasik: { n: 'it_kasik', g: [15, 21], ax: 0, s: 0.6 }, duduk: { n: 'it_duduk', g: [18, 17], ax: 90, s: 0.8 }, kelep: { n: 'it_kelep', g: [16, 16], ax: 0, s: 0.6 }, tank: { n: 'it_tank', g: [16, 16], ax: 0, s: 0.8 },
});
const UCLEME = (M) => {
  const { clamp, lerp, ss, hash, vBB, vShadow, vGlow, beam, person, yuz, esya, hud, vYuzey } = M;
  const C = { cem: '#e8e4d8', joe: '#ff9a8a', nova: '#ffb23a', del: '#e0d070', mah: '#6fd8ff', cap: '#ffb3b3', mely: '#ffa040', kar: '#d8a060', guv: '#ff5a50', kpt: '#ffd86b', hop: '#7fa8ff', ai: '#6fe0ff', tar: '#ff4a3a', amip: '#b8f050', pal: '#ff7ad0' };
  const GOREV = '#ffd86b';
  // Sağ üstteki iki satır: görev hep aynı, istasyon hep daha az
  const ist = (v) => { hud('GÖREV  AMPULÜ DEĞİŞTİR', GOREV); hud('İSTASYON  %' + Math.round(v), v > 70 ? '#7fe07f' : v > 35 ? '#ffb23a' : '#ff5a50'); };
  const uz = (t, a, v) => ss(a, a + 0.25, t) * (1 - ss(a + v, a + v + 0.3, t));   // uzan ve geri çek
  const cem = (who, p, t, o = {}) => person({ who, ...p, t, ph: 1, ...o });
  const balik = (x, z, dir, t, o = {}) => { const y = (o.y ?? 0.32) + Math.sin(t * 5 + (o.ph || 0)) * 0.06; if (!o.uzay) vShadow(x, z, 0.4, 0.4); vBB(`carp_${dir}${Math.floor(t * 7 + (o.ph || 0)) % 3}`, x, z, { y, s: o.s || 1, e: 0.22, rot: o.rot }); };
  const amip = (n, x, z, t, s = 1, ph = 0) => { if (s <= 0.02) return; vShadow(x, z, 0.5 * s, 0.5); vBB(`${n}${Math.floor(t * 7 + ph) % 6}`, x, z, { s: s * (1 + Math.sin(t * 3 + ph) * 0.03), e: 0.3 }); };
  const kabuk = (x, z) => vBB('it_kabuk', x, z, { s: 0.62, y: -0.16, e: 0.2 });
  // Masanın üstünde duran eşya: masa yüzeyi 0.5'tedir; sprite'ın altındaki boş satırlar düşülür ki eşya ne gömülsün ne havada kalsın. h: masadan yüksekliği
  const ALT = { it_eldiven: 9, it_pasta: 8, it_kahve: 8 };
  const masada = (n, x, z, s, o = {}) => { if (!o.h) M.vFlat('blob', x - 0.34 * s, z - 0.14 * s, x + 0.34 * s, z + 0.2 * s, 0.502, { alpha: true, a: 0.5 }); vBB(n, x, z, { ...o, s, y: 0.503 + (o.h || 0) - ALT[n] / 32 * s * M.YS }); };
  // Yerde yatan: tek kat sprite zemine serilir (havada dik durmaz). bas: başın yanı (1 doğu, -1 batı); kamera tilt'i 20 ve üstü olmalı
  const yatan = (n, x, z, bas = 1, e = 0.16) => { const L = 0.56, q = (l, w) => [x + bas * l, 0.05, z + w * bas]; M.vShadow(x, z, 0.55, 0.5); M.vYuzey(n, [q(L, -L), q(L, L), q(-L, L), q(-L, -L)], { e, n: [0, 1, 0] }); };
  // Karanlıkta parlayan gözler: sprite'ın kendi göz piksellerinin üstüne, piksel boyunda. [sütun, satır]; listede olmayan herkes 14 ve 16. sütun, 6. satır
  const GOZ = { pembe: [[16, 6]], galen: [[13, 7], [14, 7], [16, 7], [17, 7]] };
  const gozler = (who, x, z, y = 0) => { const k = 1.12 / 32; for (const [c, r] of GOZ[who] || [[14, 6], [16, 6]]) vBB('px', x + (c - 15.5) * k, z + 0.05, { y: y + (31 - r) * k * M.YS + 0.042, s: 0.28, e: 1.2, tint: [0.8, 1.2, 1.1] }); };
  // İstasyondan kopmuş oda: 8 piksellik dolu hücrelerden kurulu gerçek 3B parça. Zemin plakası, altındaki gövde ve iki duvar kırık kenarlıdır; hepsi (içindekilerle birlikte) uzayda döner.
  // Yerel eksenler: x 0..5, z 0..3 karo, y yukarı. o: { s, yaw, pitch, roll, yan: lamba açık mı }
  const PARCA = (() => {
    const c = 0.25, F = [], h = (a, b) => hash(a * 7 + 3, b * 13 + 5), sag = (k) => 16 + Math.floor(h(k >> 1, 1) * 5), on = (i) => 10 + Math.floor(h(i >> 1, 2) * 4);
    const zemin = (i, k) => i >= 0 && k >= 0 && i < sag(k) && k < on(i) && !(i < 3 && k > 9 + i), govde = (i, k) => i > 0 && k > 0 && i < sag(k) - 2 && k < on(i) - 2;
    const arka = (i) => i < 0 || i > 15 ? 0 : [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 4, 5, 4, 3, 1, 2][i], sol = (k) => k < 0 || k > 8 ? 0 : [5, 5, 5, 4, 4, 2, 3, 1, 1][k];
    const kutu = (x0, y0, z0, x1, y1, z1, ac, tex) => {      // ac: açık yüzler; tex(yüz) -> [sprite, kırpma]
      const Q = { u: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]], a: [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0], [0, -1, 0]], g: [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1], [0, 0, 1]], k: [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0], [0, 0, -1]], d: [[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [1, 0, 0]], b: [[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0], [-1, 0, 0]] };
      for (const y in Q) if (ac[y]) { const [n, crop, koyu] = tex(y); F.push({ p: Q[y].slice(0, 4), n: Q[y][4], tex: n, crop, k: koyu || 1 }); }
    };
    const px = (v, m = 32) => ((v * 8) % m + m) % m;
    for (let k = 0; k < 15; k++) for (let i = 0; i < 22; i++) {
      if (zemin(i, k)) { const kir = !zemin(i + 1, k) || !zemin(i, k + 1) || !zemin(i + 1, k + 1) || h(i + 40, k) > 0.95; kutu(i * c, -0.09, k * c, i * c + c, 0, k * c + c, { u: 1, a: !govde(i, k), g: !zemin(i, k + 1), k: k === 0, d: !zemin(i + 1, k), b: !zemin(i - 1, k) }, (y) => y === 'u' ? [kir ? 'kyPlaka' : 'kyAhsap', [px(i), px(k), px(i) + 8, px(k) + 8]] : ['kyPlaka', [px(i + k), 8, px(i + k) + 8, 11], 0.75]); }
      if (govde(i, k)) { const d = 0.34 + Math.floor(h(i >> 1, k >> 1) * 3) * 0.13; kutu(i * c, -0.09 - d, k * c, i * c + c, -0.09, k * c + c, { a: 1, g: 1, k: 1, d: 1, b: 1 }, (y) => ['kyPlaka', [px(i + k), 8, px(i + k) + 8, 8 + (y === 'a' ? 8 : 16)], 0.5]); }
    }
    const W = 0.3, H = 0.3;
    for (let r = 0; r < 5; r++) {
      const v = (4 - r) * 8;
      for (let i = -1; i < 16; i++) if (r < arka(Math.max(0, i))) { const x0 = i < 0 ? -W : i * c; kutu(x0, r * H - (r ? 0 : 0.09), -W, i * c + c, r * H + H, 0, { u: r + 1 >= arka(Math.max(0, i)), a: !r, g: i >= 0, k: 1, d: r >= arka(i + 1), b: i < 0 || i > 0 && r >= arka(i - 1) }, (y) => y === 'g' || y === 'k' ? ['kyDuvar', [px(i), v, px(i) + 8, v + 8]] : ['kyUst', [0, 0, 8, 8], y === 'u' ? 1 : 0.7]); }
      for (let k = 0; k < 9; k++) if (r < sol(k)) kutu(-W, r * H - (r ? 0 : 0.09), k * c, 0, r * H + H, k * c + c, { u: r + 1 >= sol(k), a: !r, g: r >= sol(k + 1), k: r >= sol(k - 1) && k > 0, d: 1, b: 1 }, (y) => y === 'd' || y === 'b' ? ['kyDuvar', [px(k), v, px(k) + 8, v + 8]] : ['kyUst', [0, 0, 8, 8], y === 'u' ? 1 : 0.7]);
    }
    for (const [x, z] of [[4, 0.4], [4.6, 1.3], [1.2, 2.6], [2.9, 2.75]]) F.push({ p: [[x, -0.1, z], [x + 1, -0.1, z], [x + 1, -0.1, z + 1], [x, -0.1, z + 1]], n: [0, 1, 0], tex: 'kyKafes', k: 0.8 });
    return F;
  })();
  const parca = (X, Y, Z, t, icerik, o = {}) => {
    const s = o.s || 1, cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), cp = Math.cos(o.pitch || 0), sp = Math.sin(o.pitch || 0), cr = Math.cos(o.roll || 0), sr = Math.sin(o.roll || 0), LAMBA = [2.15, 1.15, 0.2];
    const don = ([x, y, z]) => { const a = x * cr - y * sr, b = x * sr + y * cr, d = b * cp - z * sp, e = b * sp + z * cp; return [a * cy + e * sy, d, -a * sy + e * cy]; };
    const yer = ([x, y, z]) => { const q = don([(x - 2.3) * s, y * s, (z - 1.3) * s]); return [X + q[0], Y + q[1], Z + q[2]]; };
    const isik = (p, n, k = 1) => {                          // uzay soğuğu + sağdaki lav gezegeninin kızılı + duvardaki lamba
      const w = n ? don(n) : [0.25, 0.3, 0.6], g = (0.3 + 0.26 * Math.max(0, w[1]) + 0.16 * Math.max(0, w[2])) * k, r = Math.max(0, w[0] * 0.75 + 0.12) * 0.75 * k, c = [g * 0.85 + r, g * 0.92 + r * 0.28, g * 1.15 + r * 0.12];
      if (o.yan) { const d = LAMBA.map((v, i) => v - p[i]), L = Math.hypot(...d) || 1, a = n ? Math.max(0.06, (d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / L) : 0.6, b = o.yan * 1.9 * a / (0.55 + L * L * 0.42) * k; c[0] += b; c[1] += b * 0.88; c[2] += b * 0.62; }
      return c;
    };
    for (const f of PARCA) vYuzey(f.tex, f.p.map(yer), { crop: f.crop, e: 0.25, tint: isik([0, 1, 2].map((i) => (f.p[0][i] + f.p[2][i]) / 2), f.n, f.k) });
    // Parçanın içindeki sprite: parçayla birlikte yatar ve döner
    const koy = (n, x, z, q = {}) => { const [w, h] = M.boyut(n), k = q.s || 1, a = w / 64 * k, b = h / 32 * k * (q.duz ? 1 : M.YS), y = q.y || 0; vYuzey(n, [[x - a, y + b, z], [x + a, y + b, z], [x + a, y, z], [x - a, y, z]].map(yer), { e: q.e ?? 0.25, tint: q.e > 0.5 ? undefined : isik([x, y + b / 2, z]) }); };
    icerik({ koy, yer, kisi: (who, x, z, dir) => { koy(`${who}_${dir}0`, x, z, { s: 1.12 }); if (M.boyut(`${who}h_${dir}`)) koy(`${who}h_${dir}`, x, z + 0.012, { s: 1.12 }); } });
    const L = yer(LAMBA); koy(o.yan ? 'duyA' : 'duyK', 2.15, 0.015, { y: 1.12, e: o.yan ? 0.9 : 0.1, s: 1.2 }); if (o.yan) { vGlow(L[0], L[1], L[2] + 0.1 * s, 0.8 * s, [1, 0.88, 0.6], 0.5 * o.yan); vGlow(L[0], L[1] - 0.3 * s, L[2] + 0.3 * s, 2.2 * s, [1, 0.8, 0.5], 0.16 * o.yan); }
    // Kopuk kablolar ve çevrede dönen döküntü
    [[4.05, 0.05, 0.9, '#c8a020'], [4.3, 1.7, 0.7, '#d91414'], [1.7, 2.75, 0.8, '#d91414'], [-0.1, 2.3, 0.6, '#3a8ad8']].forEach(([x, z, L2, renk], i) => { const rk = [1, 3, 5].map((j) => parseInt(renk.slice(j, j + 2), 16) / 255 * 0.7); let a = [x, -0.12, z]; for (let j = 1; j < 7; j++) { const b = [x + Math.sin(t * 0.9 + i * 2 + j * 0.55) * 0.045 * j + (i < 2 ? 0.05 * j : 0), -0.12 - L2 * j / 6 * 0.8, z + 0.02 * j]; vYuzey('px', [[a[0] - 0.02, a[1], a[2]], [a[0] + 0.02, a[1], a[2]], [b[0] + 0.02, b[1], b[2]], [b[0] - 0.02, b[1], b[2]]].map(yer), { tint: rk, e: 0.4 }); a = b; } if (i < 2 && Math.sin(t * 3.1 + i * 2) > 0.75) { const q = yer(a); vBB('fx_sparks' + Math.floor(t * 14) % 6, q[0], q[2] + 0.05, { y: q[1] - 0.3 * s, s: 0.5 * s, e: 1 }); } });
    for (let i = 0; i < 16; i++) { const a = i * 2.4 + t * 0.03, R = 3 + hash(i, 4) * 2.2, q = [2.3 + Math.cos(a) * R, -0.5 + (hash(i, 5) - 0.4) * 3, 1.2 + Math.sin(a) * R * 0.6], b = 0.06 + hash(i, 6) * 0.13, u = t * (0.3 + hash(i, 7) * 0.7) + i, cu = Math.cos(u), su = Math.sin(u), c2 = Math.cos(u * 0.7), s2 = Math.sin(u * 0.7);
      const kos = (x, y, z) => { const x1 = x * cu - y * su, y1 = x * su + y * cu; return [q[0] + x1 * c2 + z * s2, q[1] + y1, q[2] - x1 * s2 + z * c2]; }, e = b * (0.5 + hash(i, 8)), y0 = 0.05, V = (x, y, z) => yer(kos(x * b, y * e, z * y0));
      [[[-1, 1, 1], [1, 1, 1], [1, -1, 1], [-1, -1, 1], 1], [[1, 1, -1], [-1, 1, -1], [-1, -1, -1], [1, -1, -1], 0.7], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1], 1.2], [[-1, -1, 1], [1, -1, 1], [1, -1, -1], [-1, -1, -1], 0.5], [[1, 1, 1], [1, 1, -1], [1, -1, -1], [1, -1, 1], 1.1], [[-1, 1, -1], [-1, 1, 1], [-1, -1, 1], [-1, -1, -1], 0.6]].forEach((f) => vYuzey(i % 3 ? 'kyPlaka' : 'kyAhsap', f.slice(0, 4).map((v) => V(...v)), { crop: [4, 4, 12, 12], e: 0.25, tint: [0.62 * f[4], 0.5 * f[4], 0.52 * f[4]] })); }
  };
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
  return { C, GOREV, ist, uz, cem, balik, amip, kabuk, gozler, masada, yatan, vurus, duman, govde, YDUY, oda, parca, kristal, mumlar };
};
