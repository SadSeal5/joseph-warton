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
Object.assign(UC_ITEMS, {
  bicak: { n: 'it_bicakK', g: [16, 26], ax: 0, s: 0.8 }, bicakT: { n: 'it_bicak', g: [16, 26], ax: 0, s: 0.8 }, sos: { n: 'it_sos', g: [16, 20], ax: 0, s: 0.7 }, kasik: { n: 'it_kasik', g: [15, 21], ax: 0, s: 0.6 }, duduk: { n: 'it_duduk', g: [18, 17], ax: 90, s: 0.8 }, kelep: { n: 'it_kelep', g: [16, 16], ax: 0, s: 0.6 }, tank: { n: 'it_tank', g: [16, 16], ax: 0, s: 0.8 },
});
const UCLEME = (M) => {
  const { clamp, lerp, ss, hash, vBB, vShadow, vGlow, beam, person, yuz, esya, hud } = M;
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
  const masada = (n, x, z, s, o = {}) => vBB(n, x, z, { ...o, s, y: 0.503 + (o.h || 0) - ALT[n] / 32 * s * M.YS });
  // Karanlıkta parlayan gözler: sprite'ın kendi göz piksellerinin üstüne, piksel boyunda. [sütun, satır]; listede olmayan herkes 14 ve 16. sütun, 6. satır
  const GOZ = { pembe: [[16, 6]], sigara: [[13, 7], [14, 7], [16, 7], [17, 7]] };
  const gozler = (who, x, z, y = 0) => { const k = 1.12 / 32; for (const [c, r] of GOZ[who] || [[14, 6], [16, 6]]) vBB('px', x + (c - 15.5) * k, z + 0.05, { y: y + (31 - r) * k * M.YS + 0.042, s: 0.28, e: 1.2, tint: [0.8, 1.2, 1.1] }); };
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
  return { C, GOREV, ist, uz, cem, balik, amip, kabuk, gozler, masada, vurus, duman, govde, YDUY, oda, kristal, mumlar };
};
