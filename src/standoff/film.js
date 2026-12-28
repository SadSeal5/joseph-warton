'use strict';
/* Kimse Kıpırdamasın: köprüde dört kişilik düello. Güvenlik Şefi, hain, ninja ve heretik bir karenin köşelerindedir; herkes bir sonrakine nişan alır (halka kapanır).
   Kamera kuralı: nişan sahnelerinde kamera her seferinde 90° döner ve hep aynı kadraja oturur: nişan alan sağda, hedefi solda sırtı dönük. Böylece "Önce o." halkası görüntüyle kapanır.
   Işık: batıdan gelen alçak tek güneş (yon: 1); bütün gölgeler aynı yöne uzanır. Karakterler düz piksel (duz). Sprite ve sesler: tools/extract_standoff.py */
const FILM = async () => {
  const DUR = 73, CX = 26, CZ = 14, H = 2;
  // Köprü: kuzeyde uzaya ve bekleyen mekiğe bakan cam, batıda ve kuzeyde konsollar, güneyde çift kapı, doğuda telsiz rölesi ve dolaplar; ortada istasyon haritalı masa
  const X0 = 20, X1 = 32, Z0 = 8, Z1 = 20;                                      // odanın iç sınırları
  const ODA = ['##PPPPPPPPPP##', ...Array(12).fill('#............#'), '##############'];
  const oda = (rows) => ({ rgn: [11, 41, 1, 27], empty: true, kis: 0.95, hale: 0.55, saydam: 0.35, build: { x: 19, z: 7, floor: 's88', core: [21, 30, 9, 18, 's12'], alan: [], props: [], rows }, table: [[25, 13, 'tb_reinf_6', 6], [26, 13, 'tb_reinf_10', 10], [25, 14, 'tb_reinf_5', 5], [26, 14, 'tb_reinf_9', 9]], boost: [] });
  // Kameranın durduğu yandaki duvar kaldırılmış dört set
  const SETS = { gun: oda(ODA.map((r, i) => (i === ODA.length - 1 ? ' '.repeat(14) : r))), bati: oda(ODA.map((r) => ' ' + r.slice(1))), kuz: oda(ODA.map((r, i) => (i ? r : ' '.repeat(14)))), dogu: oda(ODA.map((r) => r.slice(0, 13) + ' ')) };
  const ITEMS = { x01: { n: 'it_x01', g: [10, 20], ax: 90, s: 0.66, e: 0.3 }, rev: { n: 'it_rev', g: [4, 20], ax: 90, s: 0.62 }, kat: { n: 'it_kat', g: [4, 13], ax: 118, s: 0.92, e: 0.3 }, orak: { n: 'it_orak', g: [5, 27], ax: 45, s: 0.8, e: 0.3 }, disk: { n: 'it_disk', g: [6, 11], ax: 0, s: 0.8, e: 0.3 } };
  const M = await MOTOR25({ assets: ST_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, drawItem, burst, SPARK, hud } = M;

  // Halka sırası: her biri bir sonrakine nişan alır. dir: dünyadaki bakışı, yaw: onu yandan gören kamera, on: yüzünü gören kamera
  const K = [
    { who: 'baba', x: CX + H, z: CZ + H, dir: 'w', yaw: 0, on: -90, item: 'x01', ang: 90, col: '#f0c27a', ad: 'GÜVENLİK ŞEFİ', alt: 'Diski geri istiyor.' },
    { who: 'hain', x: CX - H, z: CZ + H, dir: 'n', yaw: -90, on: -180, item: 'rev', ang: 90, col: '#ff5a4a', ad: 'HAİN', alt: 'Diski patlatmak istiyor.' },
    { who: 'ninja', x: CX - H, z: CZ - H, dir: 'e', yaw: -180, on: 90, item: 'kat', ang: 72, col: '#6fe07a', ad: 'NİNJA', alt: 'Diski çalmak istiyor.' },
    { who: 'here', x: CX + H, z: CZ - H, dir: 's', yaw: 90, on: 0, item: 'orak', ang: 38, col: '#b98cff', ad: 'HERETİK', alt: 'Diskin ne olduğunu bilmiyor.' },
  ];
  const SETI = (yaw) => ({ 0: 'gun', 270: 'bati', 180: 'kuz', 90: 'dogu' }[((Math.round(yaw / 90) * 90) % 360 + 360) % 360]);
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  // Dünyadaki yön, kameradan nasıl görünür
  const gor = (dir, yaw) => { const a = yaw * Math.PI / 180, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };

  // Oyuncu. nis: 0 silah aşağıda .. 1 nişanda. Yandan gerçek ikon, önden/arkadan oyunun elde sprite'ı
  const oyuncu = (i, yaw, t, o = {}) => {
    const k = K[i], x = o.x ?? k.x, z = o.z ?? k.z, dir = gor(o.dir || k.dir, yaw), n = o.nis ?? 1, y = o.y || 0;
    if (o.yat) { const r = o.yat; vShadow(x, z, 0.5, 0.5); vBB(`${k.who}_${dir === 'n' ? 's' : dir}0`, x, z, { s: 1.12, y: lerp(0, -0.5, Math.abs(r)), rot: r * Math.PI / 2, e: 0.12 }); return; }
    const side = dir === 'e' || dir === 'w', el = o.item !== 0;
    person({ who: k.who, x, z, dir, t, e: 0.12, y, lean: o.lean, item: el && side ? o.item || k.item : null, ang: o.ang ?? lerp(158, k.ang, n) - (o.tep || 0) * 30, lift: lerp(-0.12, 0.1, n) + (o.tep || 0) * 0.05, thrust: lerp(-0.02, 0.1, n) - (o.tep || 0) * 0.08 });
    if (el && !side && !o.lean) { const a = yaw * Math.PI / 180, s = dir === 's' ? 1 : -1, b = k.who === 'here' ? -0.5 * 1.12 * M.YS : 0; vBB(`el_${k.who}_${dir}`, x + Math.sin(a) * 0.02 * s, z + Math.cos(a) * 0.02 * s, { s: 1.12, y: y + b, e: 0.2 }); }
  };
  // Harita masası: istasyonun ışıklı haritası masanın yüzeyinde, disk tam ortasında
  const masa = (t, disk) => { vFlat('hrt' + Math.floor(t * 5) % 6, CX - 0.94, CZ - 0.8, CX + 0.94, CZ + 0.8, 0.512, { e: 0.75, alpha: true, a: 0.9 }); if (disk) { vFlat('blob', CX - 0.2, CZ - 0.14, CX + 0.2, CZ + 0.18, 0.516, { alpha: true, a: 0.6 }); vBB('it_disk', CX, CZ, { s: 0.62, y: 0.52, e: 0.35 }); } };
  // Duvara asılan sprite. yan: n/s/e/w duvarı, u: duvar boyunca orta nokta
  const as = (n, yan, u, w, y0, y1, o = {}) => { const h = w / 2, d = o.d || 0.02, P = { n: [[u - h, Z0 + d], [u + h, Z0 + d], [0, 0, 1]], s: [[u + h, Z1 - d], [u - h, Z1 - d], [0, 0, -1]], w: [[X0 + d, u + h], [X0 + d, u - h], [1, 0, 0]], e: [[X1 - d, u - h], [X1 - d, u + h], [-1, 0, 0]] }[yan], [a, b, nn] = P; vYuzey(n, [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], { n: nn, e: 0.14, ...o }); };
  const yazi = (s, yan, u, y, h, tint) => { const sg = yan === 'n' || yan === 'e' ? 1 : -1, w = h; [...s].forEach((c, i) => as('g_' + (c === ':' ? 'n' : c), yan, u + sg * (i - (s.length - 1) / 2) * w * 1.02, w, y, y + h * 1.2, { d: 0.03, e: 1, tint })); };
  const KONSOL = [...[['guc', 20.7], ['alarm', 21.75], ['crew', 22.8], ['kom', 29.2], ['mek', 30.25], ['kim', 31.3]].map(([n, x]) => [n, x, Z0 + 0.62, 's', 'n']), ...[['guv', 10.6], ['kam', 11.65], ['comm', 13.4], ['kom', 14.6], ['alarm', 16.35], ['guc', 17.4]].map(([n, z]) => [n, X0 + 0.55, z, 'e', 'w'])];
  const kopru = (lt, t, yaw) => {
    const on = { gun: 's', bati: 'w', kuz: 'n', dogu: 'e' }[SETI(yaw)];           // kameranın durduğu yan: duvarı da eşyası da yoktur
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) vFlat('hm' + (i === 0 ? (j === 0 ? 38 : j === 5 ? 21 : 55) : i === 5 ? (j === 0 ? 74 : j === 5 ? 137 : 203) : j === 0 ? 110 : j === 5 ? 157 : 255), CX - 3 + i, CZ - 3 + j, CX - 2 + i, CZ - 2 + j, 0.012, { e: 0.02 });
    for (const [n, x, z, d, yan] of KONSOL) if (yan !== on) { const [a, b] = VEK[d]; vShadow(x, z, 0.5, 0.6); vBB(`k_${n}_${gor(d, yaw)}`, x, z, { s: 1.12, e: 0.12 }); vFlat('halo', x - 0.8 + a * 0.7, z - 0.8 + b * 0.7, x + 0.8 + a * 0.7, z + 0.8 + b * 0.7, 0.02, { alpha: true, a: 0.16, e: 1, tint: [0.35, 0.7, 1.2] }); }
    const esya = (n, x, z, s, o) => { vShadow(x, z, 0.44 * s, 0.6); vBB(n, x, z, { s, e: 0.12, ...o }); }, kalan = Math.max(0, Math.min(40, Math.ceil(T.sifir - lt))), sayi = lt < T.sifir ? '00:' + String(kalan).padStart(2, '0') : lt % 1 < 0.6 ? '00:00' : '', sr = kalan <= 10 ? [2.2, 0.5, 0.35] : [1, 1.1, 1.2];
    const ekran = (yan, u, n) => { as(n || 'd_bos', yan, u, 1.05, 0.5, 1.28); if (!n) { yazi('ETD', yan, u, 0.95, 0.17, sr); yazi(sayi, yan, u, 0.67, 0.17, sr); } };
    if (on !== 'w') { ekran('w', 12.55); ekran('w', 15.5); as('d_kirmizi', 'w', 9.6, 1.05, 0.5, 1.28, { e: 0.14 }); as('w_nt', 'w', 14.02, 0.8, 0.46, 1.3); as('d_kirmizi', 'w', 18.5, 1.05, 0.5, 1.28); for (const z of [11.1, 16.9]) as('w_tup', 'w', z, 0.86, 1.2, 1.34, { e: 0.6 }); esya('bitki8', X0 + 0.5, 19.4, 1); esya('bitki16', X0 + 0.5, 9.4, 0.95); }
    if (on !== 'e') { ekran('e', 14); as('d_kirmizi', 'e', 11.4, 1.05, 0.5, 1.28); as('d_nt', 'e', 16.6, 1.05, 0.5, 1.28); as('w_dahili', 'e', 12.75, 0.66, 0.6, 1.02); as('w_gazete', 'e', 15.3, 0.72, 0.5, 1.26); for (const z of [10.1, 17.9]) as('w_tup', 'e', z, 0.86, 1.2, 1.34, { e: 0.6 }); esya('role', X1 - 0.6, 9.4, 1.15, { e: 0.2 }); esya('role', X1 - 0.6, 10.5, 1.15, { e: 0.2 }); esya('faks', X1 - 0.55, 12.4, 1); esya('bitki16', X1 - 0.55, 15.4, 0.95); esya('bitki10', X1 - 0.55, 17.4, 1.05); esya('role', X1 - 0.6, 18.9, 1.15, { e: 0.2 }); }
    if (on !== 's') { as('bkapi0', 's', 26, 2, 0, 1.32, { e: 0.12 }); as('bcam0', 's', 26, 2, 0, 1.32, { alpha: true, d: 0.03, e: 0.2 }); as('w_har1', 's', 29.0, 1, 0.34, 1.3); as('w_har2', 's', 28.0, 1, 0.34, 1.3); ekran('s', 23.7); as('w_nt', 's', 22.3, 0.8, 0.46, 1.3); as('d_kirmizi', 's', 30.4, 1.05, 0.5, 1.28); as('w_dahili', 's', 21.2, 0.66, 0.6, 1.02); for (const x of [22.9, 29.6]) as('w_tup', 's', x, 0.86, 1.32, 1.4, { e: 0.6 }); esya('bitki10', 24.4, Z1 - 0.5, 1.05); esya('bitki8', 27.7, Z1 - 0.5, 1); esya('role', 20.7, Z1 - 0.6, 1.15, { e: 0.2 }); esya('role', 31.3, Z1 - 0.6, 1.15, { e: 0.2 }); }
    if (on !== 'n') { for (const [x, d] of [[21.75, 'n'], [30.25, 'n']]) if (yaw === 0) esya('bridgeChair', x, Z0 + 1.55, 1); }
    if (SETI(yaw) === 'gun') mekik(lt);
  };
  // Pencerenin ardında bekleyen acil durum mekiği: 3B gövde, ışıklı pencereler, itki. Sıfırda kalkar ve bir daha görünmez
  const mekik = (lt) => {
    const d = lt - T.sifir, N = 10, L = 1.15, ox = CX - 7 + (d > 0 ? 3.2 * d * d : 0), oy = -1.7 + (d > 0 ? 0.2 * d : 0), zo = -3.4; if (d > 3.8) return;
    const q = (n, p, tint, o = {}) => vYuzey(n, p, { n: [0, 0, 1], e: 0.55, tint, ...o }), ISI = [[1.05, 0.95, 0.9], [0.86, 0.93, 1.1], [1, 1.08, 1.25]];
    const kare = (x, y, ters) => (ters ? [[x, y, zo], [x + L, y, zo], [x + L, y + L, zo], [x, y + L, zo]] : [[x, y + L, zo], [x + L, y + L, zo], [x + L, y, zo], [x, y, zo]]);
    for (let j = 0; j < 3; j++) {
      const y = oy + j * L;
      for (let i = 0; i < N; i++) { const x = ox + i * L, cam = j === 1 && i > 0 && i % 2 === 0; if (cam) q('px', kare(x, y).map(([a, b]) => [a, b, zo - 0.05]), [0.95, 0.74, 0.42], { e: 0.9 }); q(cam ? 'sh_cam' : j === 1 && i === 5 ? 'sh_kap' : j ? 'sh_duv' : 'sh_tur', kare(x, y), ISI[j]); }
      q(j === 1 ? 'sh_duv' : 'sh_bur', kare(ox + N * L, y, j === 0), ISI[j]);
      if (j === 1) q('sh_bur', kare(ox + N * L + L, y), ISI[j]);
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 2; k++) { const x = ox + i * L, z = zo - 3.4 + k * 1.7; q('sh_duv', [[x, oy + 3 * L, z], [x + L, oy + 3 * L, z], [x + L, oy + 3 * L, z + 1.7], [x, oy + 3 * L, z + 1.7]], [1.1, 1.18, 1.35], { n: [0, 1, 0] }); }
    const g = ss(-3, 0.2, d); for (const y of [oy + 0.1, oy + 2 * L]) { q('sh_mot', [[ox, y + 1, zo - 0.1], [ox, y, zo - 0.1], [ox - 1.05, y, zo - 0.1], [ox - 1.05, y + 1, zo - 0.1]], [0.9, 0.95, 1.05]); if (g > 0) vGlow(ox - 1.2 - g * 0.5, y + 0.5, zo, 1.3 + g * 1.8, [0.5, 0.75, 1.4], 0.9 * g); }
  };
  const toz = (t) => { for (let i = 0; i < 26; i++) { const u = (t * 0.03 + hash(i, 1)) % 1; vBB('px', CX - 5.5 + ((hash(i, 2) * 11 + t * 0.12) % 11), CZ - 4 + hash(i, 3) * 9, { y: 0.2 + hash(i, 4) * 1.7 + Math.sin(t * 0.5 + i) * 0.08, s: 0.13, a: 0.6 * Math.sin(u * Math.PI), alpha: true, tint: [1.3, 0.95, 0.55], e: 0.8 }); } };
  const duman = (x, y, z, d, n = 4) => { if (d < 0 || d > 3) return; for (let i = 0; i < n; i++) vBB('fx_smoke' + i % 4, x + (hash(i, 5) - 0.3) * 0.5 * d, z, { y: y + d * 0.16 + hash(i, 6) * 0.2, s: 0.25 + d * 0.4, a: 0.4 * (1 - d / 3), alpha: true, tint: [0.8, 0.74, 0.7] }); };

  // --- Kurgu: [başlangıç, set, anahtarlar] ---
  const onden = (i, a, b, o = {}) => { const k = K[i], y = o.y ?? 0.86, dx = o.dx ?? 0; const r = k.on * Math.PI / 180, X = k.x + Math.cos(r) * dx, Z = k.z - Math.sin(r) * dx; return [SETI(k.on), [[0, X, y, Z, a, o.tilt ?? 3, k.on + (o.y0 ?? 0)], [o.d || 3, X, y + (o.dy || 0), Z, b, o.tilt ?? 3, k.on + (o.y1 ?? 0)]]]; };
  const yandan = (i, a, b, o = {}) => { const k = K[i], h = K[(i + 1) % 4], q = o.q ?? 0.46, yw = k.yaw + (o.yo ?? -7), X = lerp(k.x, h.x, q), Z = lerp(k.z, h.z, q); return [SETI(k.yaw), [[0, X, o.y ?? 0.86, Z, a, o.tilt ?? 5, yw], [o.d || 3, X, o.y ?? 0.86, Z, b, o.tilt ?? 5, yw]]]; };
  const genis = (a, b, o = {}) => ['gun', [[0, CX, o.y ?? 0.7, CZ + 0.3, a, o.t0 ?? 15, o.y0 ?? 0], [o.d || 4, CX, o.yb ?? o.y ?? 0.7, CZ + 0.3, b, o.t1 ?? o.t0 ?? 15, o.y1 ?? o.y0 ?? 0]]];
  const goz = (i, d = 1.5) => onden(i, d, d - 0.12, { y: i === 3 ? 1.0 : 1.02, tilt: 0, d: 2 });
  const T = { isim: 7, halka: 18.2, soz: 30.8, say: 36.2, sifir: 46.2, ates: 48.7, donuk: 51.1, yur: 56.9, disk: 60.6, dus: 65.2 };
  // Geri sayım: gözler, silahlar, disk; kesmeler gittikçe hızlanır. [süre, tür, kişi]
  const SAY = [[1.5, 'g', 0], [1.35, 'g', 1], [1.2, 'g', 2], [1.05, 'g', 3], [0.8, 's', 0], [0.7, 's', 1], [0.6, 's', 2], [0.55, 's', 3], [0.65, 'd'], [0.32, 'g', 0], [0.3, 'g', 1], [0.28, 'g', 2], [0.26, 'g', 3], [0.22, 'd'], [0.22, 'g', 0]];
  const disk = (a, b) => ['gun', [[0, CX, 0.66, CZ, a, 7, 0], [1.4, CX, 0.66, CZ, b, 7, 0]]];
  const silah = (i) => yandan(i, [2.5, 2.2, 2.6, 3.3][i], [2.3, 2.05, 2.4, 3.1][i], { q: [0.13, 0.12, 0.17, 0.1][i], y: [0.62, 0.62, 0.72, 0.88][i], tilt: 1 });
  let sa = T.say; const SAYIM = SAY.map(([d, tur, i]) => { const r = [sa, ...(tur === 'g' ? goz(i) : tur === 's' ? silah(i) : disk(2.1, 1.9))]; sa += d; return r; });
  const SHOTS = [
    [0, 'gun', [[0, CX, 0.66, CZ, 2.0, 5, 0], [2.4, CX, 0.66, CZ, 2.3, 5, 0], [7, CX, 0.72, CZ + 0.3, 12.6, 14, 0]]],
    ...[0, 1, 2, 3].map((i) => [T.isim + i * 2.8, ...onden(i, 4.3, 3.7, { dx: -0.66, y: 0.8, tilt: 1, d: 2.8, y0: 9, y1: 4 })]),
    ...[0, 1, 2, 3].map((i) => [T.halka + [0, 3.4, 6.4, 9.4][i] + 0, ...yandan(i, 7.9, 7.3)]),
    [T.soz, ...onden(0, 2.7, 2.35, { y: 0.98, tilt: 2, d: 2.6 })],
    [T.soz + 2.6, ...genis(13.6, 12.4, { t0: 26, t1: 21, y0: -16, y1: 4, d: 2.9 })],
    ...SAYIM,
    [sa, ...genis(12.2, 12, { t0: 13, d: 2.4 })],
    [T.ates, ...yandan(0, 6.6, 6.4, { q: 0.5 })], [T.ates + 0.6, ...yandan(1, 6.6, 6.4, { q: 0.5 })], [T.ates + 1.2, ...yandan(2, 6.6, 6.4, { q: 0.5 })], [T.ates + 1.8, ...yandan(3, 6.6, 6.4, { q: 0.5 })],
    [T.donuk, ...genis(12.6, 11.4, { t0: 15, t1: 13, y0: -15, y1: -11, d: 5.8 })],
    [T.yur, 'gun', [[0, CX + 0.9, 0.78, CZ + 1, 6.6, 7, 0], [3.7, CX + 0.4, 0.8, CZ + 0.6, 5, 6, 0]]],
    [T.disk, 'gun', [[0, CX + 0.45, 0.9, CZ + 1.3, 3.2, 1, 0], [4.6, CX + 0.45, 0.92, CZ + 1.3, 2.5, 1, 0]]],
    [T.dus, 'gun', [[0, CX + 0.35, 0.26, CZ + 1.7, 3.4, 9, 0], [1.5, CX + 0.25, 0.26, CZ + 1.7, 2.8, 9, 0]]],
    [T.dus + 1.5, 'gun', [[0, CX, 0.5, CZ + 0.3, 9.6, 24, 0], [6.3, CX, 0.5, CZ + 0.3, 14.6, 36, 6]]],
  ];

  const SCENES = [{ id: 'dort', dur: DUR, sert: true, card: ['KÖPRÜ · 23.47', 'KİMSE KIPIRDAMASIN'], shots: SHOTS,
    radio: [[3.6, 6.4, 'AI', 'Acil mekik kırk saniye içinde kalkacak.', '#6fe0ff'], [T.soz + 3, T.soz + 5.2, 'AI', 'Mekik on saniye içinde kalkacak.', '#6fe0ff'], [T.sifir + 0.35, T.sifir + 1.75, 'AI', 'Mekik kalktı.', '#6fe0ff']],
    draw(lt, t, R) {
      const sh = SHOTS.findLast((s) => lt >= s[0]), ys = sh[2][0][6], yaw = Math.round(ys / 90) * 90, ist = sh[0];
      const A = T.ates, son = ss(DUR - 3.2, DUR - 0.6, lt);
      R.gok = [0, -170, -260, -350][((Math.round(yaw / 90) % 4) + 4) % 4]; R.amb = [0.26, 0.28, 0.36]; R.harita = 0; R.oz = 0.32; R.taban = 0.4;
      R.isik.push({ p: [CX - 9, 5.6, CZ - 4], hedef: [CX, 0, CZ], renk: '#dfe9ff', guc: lerp(1.9, 0.8, son), r: 11, golge: 1, yon: 1 });
      const nab = 0.75 + 0.25 * Math.sin(t * 2.6);                               // kırmızı alarm: yavaş soluyan tepe ışığı, son on saniyede hızlanmadan güçlenir
      R.isik.push({ p: [CX + 7, 3, CZ + 5], hedef: [CX, 0.2, CZ], aci: 65, yum: 0.8, renk: '#ff4432', guc: (lt < T.sifir ? 2.4 + 2 * ss(T.say, T.sifir, lt) : 1.6) * nab, r: 16 });
      R.isik.push({ p: [CX, 1.1, CZ], renk: '#5fb0ff', guc: 1.1, r: 4.2 });
      if (SETI(yaw) === 'gun' && lt < T.sifir + 2.5) R.isik.push({ p: [CX, 1.6, Z0 - 1], renk: '#ffd9a0', guc: 1.2, r: 7 });
      if (!(lt >= T.say && lt < sa)) toz(t);

      const P = [{}, {}, {}, {}];
      // Tanıtım: silahlar sırayla çekilir. Nişan: her halka sahnesinde silah kalkar
      const kalk = (i) => { const a = T.halka + [0, 3.4, 6.4, 9.4][i]; return ss(a + 0.35, a + 0.8, lt); };
      for (let i = 0; i < 4; i++) { P[i].nis = kalk(i); if (lt < T.isim + i * 2.8 + 0.5) P[i].item = 0; }
      const nefes = lt > T.say && lt < A ? Math.sin(t * 2.1) * 0.006 : 0; for (const p of P) p.y = nefes;

      // Ateş: dördü aynı anda; dört kesme aynı anı dört yandan verir
      const at = [A + 0.18, A + 0.78, A + 1.38, A + 1.98], bitti = lt >= T.donuk;
      if (lt >= A) for (let i = 0; i < 4; i++) { const d = lt - at[i]; P[i].tep = d > 0 ? Math.exp(-d * 6) : 0; }
      const nd = lt - at[2];                                                  // ninja: kaybolur, heretiğin arkasında belirir
      if (nd > 0 || bitti) { P[2].x = nd > 0.14 || bitti ? CX + H - 0.95 : CX - H; P[2].gizli = !bitti && nd > 0 && nd < 0.14; P[2].ang = bitti ? 128 : lerp(20, 128, ss(0.14, 0.3, nd)); }
      if (bitti) for (let i = 0; i < 4; i++) { P[i].tep = 0; P[i].nis = i === 2 ? 1 : lerp(1, 0.15, ss(T.donuk + 1.2, T.donuk + 2, lt)); }
      // Düşüşler: heretik, ninja, hain; Şef ayakta kalır
      const dus = [T.dus + 0.75, T.donuk + 3.9, T.donuk + 3.1, T.donuk + 2.2];
      for (let i = 0; i < 4; i++) { const d = lt - dus[i]; if (d > 0) { P[i].yat = (i === 1 || i === 3 ? 1 : -1) * Math.min(1, (d / 0.34) ** 2); P[i].item = 0; } }
      // Şef sandığa yürür, diski alır
      const yv = ss(T.yur + 0.5, T.yur + 3, lt); let elde = lt > T.yur + 3.35;
      if (lt > T.yur) { P[0].x = lerp(K[0].x, CX + 0.45, yv) + (yv > 0 && yv < 1 ? Math.sin(t * 5) * 0.03 : 0); P[0].z = lerp(K[0].z, CZ + 1.3, yv); P[0].item = 0; if (lt > T.disk) P[0].dir = 's'; }

      kopru(lt, t, yaw); masa(t, !elde);
      // Kan: yalnız yerde, düşenlerin altında
      [[0, 'kan3'], [1, 'kan0'], [2, 'kan1'], [3, 'kan2']].forEach(([i, n]) => { const k = ss(dus[i] + 0.2, dus[i] + 1.6, lt); if (k > 0) { const x = (P[i].x ?? K[i].x), z = P[i].z ?? K[i].z, r = 0.62 * k; vFlat(n, x - r, z - r * 0.8, x + r, z + r * 0.8, 0.03, { alpha: true, a: 0.85 }); } });

      const yakin = lt >= T.say && lt < sa;                                   // göz yakın planında yalnız o kişi: önünden kimse geçmez
      const yalniz = lt >= T.isim && lt < T.halka ? Math.floor((lt - T.isim) / 2.8) : lt >= T.soz && lt < T.soz + 2.6 ? 0 : yakin ? (SAY[SAYIM.findIndex((s) => s === sh)] || [])[2] ?? -1 : -2;
      const uzak = (i) => { const a = ys * Math.PI / 180; return (K[i].x - K[yalniz].x) * Math.sin(a) + (K[i].z - K[yalniz].z) * Math.cos(a); };   // kameraya, çekilen kişiden ne kadar yakın
      for (let i = 0; i < 4; i++) { if (P[i].gizli || (yalniz >= 0 && i !== yalniz && uzak(i) > 0.5) || (lt > T.disk && lt < T.dus && i !== 0)) continue; oyuncu(i, yaw, t, P[i]); }

      // Ter damlası
      if (lt > T.say && lt < T.say + 1.5) { const d = lt - T.say; vBB('px', K[0].x - 0.03, K[0].z + 0.1, { y: 1.12 - ss(0.35, 1.4, d) * 0.2, s: 0.2, e: 0.3, tint: [0.62, 0.86, 1.1] }); }

      // Mermiler: nişan alan sağda, hedef solda; hepsi kendi karesinde sağdan sola uçar
      for (let i = 0; i < 4; i++) {
        const d = lt - at[i], k = K[i], h = K[(i + 1) % 4], a = k.yaw * Math.PI / 180, sag = [Math.cos(a), -Math.sin(a)], bak = [Math.sin(a) * 0.12, Math.cos(a) * 0.12]; if (d < 0 || d > 0.6 || bitti || sh[0] !== A + i * 0.6) continue;
        const nx = k.x - sag[0] * 0.75 + bak[0], nz = k.z - sag[1] * 0.75 + bak[1], hx = h.x + bak[0], hz = h.z + bak[1], u = clamp(d / 0.16), mx = lerp(nx, hx, u), mz = lerp(nz, hz, u), y = 0.72;
        const renk = [[1, 0.25, 0.1], [1, 0.75, 0.35], [0.4, 1, 0.5], [0.75, 0.35, 1]][i];
        if (i !== 2) {
          if (d < 0.1) { vGlow(nx, y, nz, 0.62, renk, 0.9); R.flash = 0.1; R.isik.push({ p: [nx, 1, nz], renk: ['#ff5a2a', '#ffc070', '#fff', '#a060ff'][i], guc: 3, r: 5 }); }
          if (u < 1) vBB(['m_lazer', 'm_kursun', '', 'm_yildiz'][i], mx, mz, { y: y - 0.3, s: [1.1, 0.9, 1, 0.95][i], rot: Math.PI / 2, e: 1.1 });
          if (u < 1 && i !== 1) vGlow(mx, y, mz, 0.5, renk, 0.7);
          if (u >= 1) { const f = Math.floor((d - 0.16) * 14); vBB(['fx_lazer', 'fx_kursun', '', 'fx_mor'][i] + Math.min([3, 4, 0, 3][i], f), hx, hz, { y: 0.2, s: 1.1, e: 1.2, alpha: true, a: 1 - ss(0.35, 0.5, d) }); burst(lt, at[i] + 0.16, hx, 0.8, hz, 14, i === 1 ? SPARK : [renk], { v: 3, up: 1.6, life: 0.4, e: 1, size: 0.34 }); }
          if (i === 1) duman(nx, y - 0.1, nz, d);
        } else {
          if (d < 0.3) vBB('fx_cikti' + Math.min(10, Math.floor(d * 36)), k.x + bak[0], k.z + bak[1], { y: 0.1, s: 1.3, e: 1, alpha: true, tint: [0.5, 1.4, 0.7] });
          if (d > 0.12) { vBB('fx_girdi' + Math.min(10, Math.floor((d - 0.12) * 30)), CX + H - 0.95, k.z + bak[1], { y: 0.1, s: 1.3, e: 1, alpha: true, tint: [0.5, 1.4, 0.7] }); vBB('fx_slash' + Math.min(5, Math.floor((d - 0.12) * 16)), hx, hz, { y: 0.1, s: 1.7, e: 1.2, alpha: true, flip: true }); R.punch = 0.05 * (1 - d / 0.6); }
        }
        R.shake = 0.05 * Math.exp(-d * 8);
      }
      if (bitti) { duman(K[1].x + 0.1, 0.75, K[1].z - 0.5, lt - T.donuk, 6); duman(K[0].x - 0.7, 0.7, K[0].z, lt - T.donuk, 4); }
      for (const d of dus) { const u = lt - d - 0.3; if (u > 0) R.shake = Math.max(R.shake, 0.03 * Math.exp(-u * 9)); }

      // Şefin elindeki disk; sonra yere düşer
      if (elde && lt < T.disk) drawItem('disk', P[0].x - 0.3, 0.62, P[0].z + 0.05, 0, 1, {});
      if (lt >= T.disk && lt < T.dus) { const k = ss(T.disk + 0.2, T.disk + 1, lt); drawItem('disk', P[0].x - 0.02, lerp(0.36, 0.5, k), P[0].z + 0.2, Math.sin(t * 1.4) * 4, 1, { s: 0.95 }); }
      if (lt >= T.dus) { const d = lt - T.dus, X = CX + 0.05, zy = CZ + 1.75, y = d < 0.4 ? lerp(0.75, 0, (d / 0.4) ** 2) : d < 0.7 ? 0.14 * Math.sin((d - 0.4) / 0.3 * Math.PI) : 0; vShadow(X, zy, 0.16, 0.5); vBB('it_disk', X, zy, { s: 0.62, y, rot: d < 0.7 ? d * 7 : 0, e: 0.3 }); }

      if (lt >= T.say && lt < T.sifir) hud('MEKİK  ' + String(Math.ceil(T.sifir - lt)).padStart(2, '0'), T.sifir - lt < 4 ? '#ff5a50' : '#ffd86b');
      const s = (i, m, a, b, y = 1.5) => tell(m, K[i].x, K[i].z, T.halka + a, T.halka + b, lt, K[i].col, y);
      s(0, 'Silahını indir.', 1.1, 3.1); s(1, 'Önce o.', 4.5, 6.2); s(2, 'Önce o.', 7.5, 9.2); s(3, 'Önce o.', 10.5, 12.3, 1.6);
      tell('...Anlaşıldı.', K[0].x, K[0].z, T.soz + 0.9, T.soz + 2.5, lt, K[0].col, 1.42);
      tell('...Plastik bu.', CX + 0.45, CZ + 1.3, T.disk + 2.3, T.disk + 4.4, lt, K[0].col, 1.44);
    } }];
  return M.bitir(SCENES, { kapak: 5.6, nota: ST_SES, kart: ({ t, txt }) => {
    for (let i = 0; i < 4; i++) { const a = T.isim + i * 2.8, k = ss(a + 0.5, a + 0.62, t) * (1 - ss(a + 2.66, a + 2.8, t)); if (k > 0) { txt(K[i].ad, 0.07, 0.72, 46, K[i].col, 900, 'left', k); txt(K[i].alt, 0.072, 0.8, 21, '#ffffff', 700, 'left', ss(a + 0.95, a + 1.15, t) * k); } }
  } });
};
