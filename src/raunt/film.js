'use strict';
/* Son Raunt: merkez tek eğlence kadrosu bıraktı; yirmi yıllık ikili, palyaço ile mim, kadro için on iki raunt boks yapar. Boks filmi kadar ciddidir, kimse şaka yapmaz.
   Palyaço sağır olmuştur: gongdan sonra vurur, antrenörün dudaklarına bakar. Seyirci bunu 12. rauntta sesle birlikte öğrenir. Mim anlar, değmeyen yumrukta uçup yenilir; salon alkışlamaz, ışık çubuğu sallar.
   Karakterlere çizilmiş kol ya da el eklenmez (kullanıcı kararı): yumruk, gövdenin atılması + oyunun vuruş efektidir. Mim hiç konuşmaz (kullanıcı kararı), hareketi eğik yazıdır.
   Motor: src/film25/motor.js, sprite: tools/extract_raunt.py, ses ve ortak süreler: src/raunt/sound.js (RN_S, RN_VUR) */
const FILM = async () => {
  const S_ = RN_S, T0 = RN_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  // Salon: x 21..35, z 10..22; ring ortada 5,2×5,2, yerden 0,2 yüksek. Koridor ve soğuk depo ayrı setler
  const kur = (x, z, floor, rows, o = {}) => ({ rgn: [x - 8, x + rows[0].length + 8, z - 8, z + rows.length + 8], ic: true, empty: true, tavan: true, kis: 0.95, hale: 0.5, table: [], boost: [], build: { x, z, floor, core: [0, 0, 0, 0, floor], alan: [], props: [], rows }, ...o });
  const oda = (w, h) => ['#'.repeat(w + 2), ...Array(h).fill('#' + '.'.repeat(w) + '#'), '#'.repeat(w + 2)], gun = (r) => [...r.slice(0, -1), ' '.repeat(r[0].length)];
  const SETS = { ring: kur(20, 9, 's88', gun(oda(14, 13))), kor: kur(17, 9, 's12', gun(oda(20, 3))), buz: kur(24, 9, 's72', gun(oda(6, 4))) };
  const CUB = Object.fromEntries([0, 1, 2, 3, 4].map((i) => ['cub' + i, { n: 'cub' + i, g: [11, 12], ax: -45, s: 0.95, e: 1 }]));
  const ITEMS = { ...CUB, pano: { n: 'pano', g: [6, 15], ax: 0, s: 0.56, e: 0.2 }, korna: { n: 'korna', g: [10, 10], ax: -45, s: 1.15, e: 0.5 }, lapa: { n: 'lapa', g: [13, 6], ax: 0, s: 0.62, e: 0.2 } };
  const M = await MOTOR25({ assets: RN_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide } = M;
  const RAD = Math.PI / 180, C = { hak: '#ffe08a', ant: '#c9a6ff', asc: '#ffb38a', mim: '#eef0f6', pal: '#ff9ccf', sey: '#a8d8ff' }, CUBR = [[1, 0.42, 0.42], [0.44, 0.69, 1], [0.49, 1, 0.6], [1, 0.83, 0.35], [1, 0.54, 0.88]];
  const X = 28, Z = 16, Y = 0.2, TER = [[0.75, 0.88, 1], [0.9, 0.96, 1]];

  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 3, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 46, roll: (o.roll || 0) * RAD, goz: o.goz }; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];
  const golge = (x, z, y, r = 0.36, a = 0.6) => vFlat('blob', x - r, z - r * 0.65, x + r, z + r * 0.65, y + 0.012, { alpha: true, a });
  const kisi = (who, x, z, dir, t, o = {}) => { if (!o.golgesiz) golge(x, z, o.zem ?? o.y ?? 0.03); person({ t, e: 0.16, hat: null, noShadow: true, ...o, who, x, z, dir: gor(dir) }); };
  const levha = (a, b, y0, y1, n, o) => vYuzey(n, [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], o);
  const asili = (n, x, z, yon, y, w, h, o = {}) => { const [dx, dz] = { s: [-1, 0], e: [0, 1], w: [0, -1], n: [1, 0] }[yon], nn = { s: [0, 0, -1], e: [-1, 0, 0], w: [1, 0, 0], n: [0, 0, 1] }[yon]; levha([x - dx * w / 2, z - dz * w / 2], [x + dx * w / 2, z + dz * w / 2], y, y + h, n, { n: nn, ...o }); };
  const kutu = (x, y, z, w, h, d, c, e = 0.05) => { const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, u = y + h, Q = (p, n, m) => vYuzey('px', p, { n, tint: c.map((v) => v * m), e });
    Q([[a, u, k], [b, u, k], [b, u, f], [a, u, f]], [0, 1, 0], 1.25); Q([[a, u, f], [b, u, f], [b, y, f], [a, y, f]], [0, 0, 1], 1); Q([[b, u, k], [a, u, k], [a, y, k], [b, y, k]], [0, 0, -1], 0.8); Q([[b, u, f], [b, u, k], [b, y, k], [b, y, f]], [1, 0, 0], 0.72); Q([[a, u, k], [a, u, f], [a, y, f], [a, y, k]], [-1, 0, 0], 0.72); };
  // Yerde yatan: tek kat, düz 2B sprite zemine yatırılır (kullanıcı kararı: kalınlığı olan 3B gövde yok). YAT: düşüşün sonunda dönen sprite'ı zemine indiren kayma
  const YAT = -0.38, yatan = (n, x, z, y, { bas = 1, e = 0.2 } = {}) => { const L = 0.56, q = (l, w) => [x + bas * l, y + 0.015, z + w * bas]; vYuzey(n, [q(L, -L), q(L, L), q(-L, L), q(-L, -L)], { e, n: [0, 1, 0] }); };
  const parla = (x, z, y, u, r = 0.12) => { if (u > 0 && u < 0.5) vGlow(x, y, z, r + u * 0.5, [0.75, 0.88, 1], 0.85 * (1 - u / 0.5)); };

  // --- Salon: ring, ipler, direkler, köşeler, duvarlar, seyirci
  const RH = 2.6, IP = [[0.42, [0.85, 0.12, 0.12]], [0.68, [0.9, 0.9, 0.92]], [0.94, [0.16, 0.34, 0.85]]];
  const ring = (es = 0) => {                                                   // es: batı ipinin esnemesi (mim çarpınca)
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const s = RH * 2 / 5, a = X - RH + i * s, b = Z - RH + j * s; vYuzey('bez', [[a, Y, b], [a + s, Y, b], [a + s, Y, b + s], [a, Y, b + s]], { n: [0, 1, 0], e: 0.03 }); }
    const E = (p, n) => vYuzey('px', p, { n, tint: [0.14, 0.17, 0.36], e: 0.05 }), a = X - RH, b = X + RH, c = Z - RH, d = Z + RH; E([[a, Y, d], [b, Y, d], [b, 0, d], [a, 0, d]], [0, 0, 1]); E([[b, Y, c], [a, Y, c], [a, 0, c], [b, 0, c]], [0, 0, -1]); E([[b, Y, d], [b, Y, c], [b, 0, c], [b, 0, d]], [1, 0, 0]); E([[a, Y, c], [a, Y, d], [a, 0, d], [a, 0, c]], [-1, 0, 0]);
    for (const [x, z, k] of [[a, c, 0], [b, c, 1], [a, d, 1], [b, d, 2]]) kutu(x, Y, z, 0.12, 0.86, 0.12, [[0.8, 0.14, 0.14], [0.75, 0.75, 0.78], [0.16, 0.34, 0.85]][k]);
    for (const [h, tint] of IP) { const o = (n) => ({ n, tint, e: 0.12 }), y0 = Y + h * 0.9 - 0.016, y1 = y0 + 0.032; levha([a, c], [b, c], y0, y1, 'px', o([0, 0, 1])); levha([a, d], [b, d], y0, y1, 'px', o([0, 0, 1])); levha([b, c], [b, d], y0, y1, 'px', o([-1, 0, 0])); levha([a, c], [a - 0, Z - 0.6], y0, y1, 'px', o([1, 0, 0])); levha([a, Z - 0.6], [a, Z + 0.6], y0, y1, 'px', o([1, 0, 0])); levha([a, Z + 0.6], [a, d], y0, y1, 'px', o([1, 0, 0]));
      if (es > 0) { levha([b, c], [b + es, Z], y0, y1, 'px', o([0, 0, 1])); levha([b + es, Z], [b, d], y0, y1, 'px', o([0, 0, 1])); } }
  };
  const SEYIRCI = []; for (let i = 0; i < 8; i++) SEYIRCI.push([24.5 + i, 12.35, 's'], [25 + i * 0.95, 11.45, 's']); for (let i = 0; i < 4; i++) SEYIRCI.push([23.9, 14.3 + i * 1.1, 'e'], [32.1, 14.3 + i * 1.1, 'w'], [22.9, 13.8 + i * 1.1, 'e'], [33.1, 13.8 + i * 1.1, 'w']); for (const i of [0, 1, 2, 5, 6, 7]) SEYIRCI.push([24.4 + i * 1.05, 20.3, 'n']);
  const salon = (t, o = {}) => {                                              // cub: ışık çubuklarının yandığı an (film saniyesi); cos: coşku 0..1; on: kamera önündeki sıra
    SEYIRCI.forEach(([x, z, d], i) => { if (d === 'n' && !o.on) return; const k = o.cub === undefined ? -1 : t - o.cub - hash(i, 3) * 3.4 - Math.abs(x - 24) * 0.12, yan = k > 0, c = i % 5, sw = Math.sin(t * 2.3 + x * 0.35) * 26, sh = (o.cos || 0) * 0.012;
      kisi('sey' + (i * 3 + (i >> 3)) % 7, x, z, d, t, { shake: sh, ph: i, golgesiz: d === 'n', ...(yan ? { item: 'cub' + c, ang: sw, lift: 0.34 * ss(0, 0.5, k), thrust: 0.02, ie: 1.1 } : {}) });
      if (yan && !o.sade) { const [a, b] = one(x, z, 0.08); vGlow(a + Math.sin(sw * RAD) * 0.3 * (d === 'n' ? 1 : -1) + (d === 'n' ? 0.27 : -0.27), 1.05, b, 0.32, CUBR[c], 0.4 * ss(0, 0.5, k)); } });
    asili('can', 28, 10.02, 'n', 1.05, 0.5, 0.58, { e: 0.14 }); asili('w_nt', 25.2, 10.02, 'n', 0.95, 0.7, 0.62, { e: 0.1 }); asili('po_help_others', 31, 10.02, 'n', 0.95, 0.6, 0.66, { e: 0.1 }); asili('kapi0', 22.6, 10.02, 'n', 0, 1, 1.25, { e: 0.06 }); asili('kapi0', 33.6, 10.02, 'n', 0, 1, 1.25, { e: 0.06 });
    asili('po_here_for_your_safety', 21.02, 13, 'w', 0.9, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 34.98, 13, 'e', 0.9, 0.7, 0.62, { e: 0.1 }); asili('po_help_others', 21.02, 18, 'w', 0.9, 0.6, 0.66, { e: 0.1 }); asili('tup', 21.02, 15.5, 'w', 1.6, 0.9, 0.14, { e: 0.5 }); asili('tup', 34.98, 15.5, 'e', 1.6, 0.9, 0.14, { e: 0.5 });
    for (const q of [-1, 1]) { const x = X + q * 1.2; vYuzey('px', [[x - 0.5, 1.94, Z - 0.2], [x + 0.5, 1.94, Z - 0.2], [x + 0.5, 1.94, Z + 0.2], [x - 0.5, 1.94, Z + 0.2]], { n: [0, -1, 0], tint: [1, 0.95, 0.82], e: 1.2 * (o.lamba ?? 1) }); }
  };
  // --- Işık: ringin üstünde sert tepe lambası, kameradan yumuşak dolgu, arkadan soğuk kenar; salon karanlık
  const isik = (R, k = 1, o = {}) => {
    R.harita = 0.03; R.oz = o.oz ?? 0.34; R.taban = 0.3; const s = o.salon ?? 1; R.amb = [0.15 * s, 0.155 * s, 0.215 * s]; const a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)], p = o.p || [X, 0.95, Z];
    R.isik.push({ p: [X, 1.92, Z], hedef: [X, 0, Z], aci: 68, yum: 0.45, renk: o.renk || '#ffe6bc', guc: (o.tepe ?? 2) * k, r: 6.5, golge: 1, huzme: 0.5 * k }, { p: [p[0] + yn[0] * 2.2 + yn[1] * 0.9, 1.6, p[2] + yn[1] * 2.2 - yn[0] * 0.9], hedef: p, aci: 46, yum: 0.7, renk: '#ffe0bc', guc: (o.on ?? 1.9) * (o.kose ? 2.3 : lerp(0.66, 1, ss(0.9, 2, R.cam.dist))) * k, r: 5.5 },
      { p: [p[0] - yn[0] * 1.5, 1.8, p[2] - yn[1] * 1.5], hedef: p, aci: 60, yum: 0.6, renk: '#6f98f0', guc: 1.8 * k, r: 4.5 });
  };
  const FLAS = (t, k = 1) => { for (let i = 0; i < 3; i++) { const q = Math.floor(t * 2.3 + i * 0.37), u = (t * 2.3 + i * 0.37 - q) / 2.3, s = SEYIRCI[Math.floor(hash(q, i) * 30)]; if (u < 0.1 && s[2] !== 'n') vGlow(s[0], 1.0, s[1] + 0.1, 0.34, [0.85, 0.92, 1], 0.7 * k * (1 - u / 0.1)); } };

  // --- Dövüş: gövde atılır, rakip sarsılır, oyunun vuruş efekti çıkar
  const ATIL = (L, lt, k) => { let a = 0, h = 0, g = 0; for (const [t, w, , s] of L) { const d = lt - t; if (w === k) { a += d < 0 ? -0.35 * ss(-0.3, -0.1, d) * (1 - ss(-0.1, 0, d)) + ss(-0.09, 0, d) : 1 - ss(0.05, 0.28, d); if (d < -0.3 || d > 0.3) a += 0; } else if (d >= 0 && d < 0.5) { h = Math.max(h, (1 - ss(0.08, 0.5, d)) * Math.min(1.5, s + 0.2)); g = s; } } return [a, h, g]; };
  const dovusen = (ad, x, z, yon, L, lt, t, o = {}) => {                       // yon: +1 doğuya bakar
    const k = ad.startsWith('pal') ? 'p' : 'm', V = L.filter((v) => v[4] !== 'd' || v[1] === k), [a, h] = ATIL(V.filter((v) => Math.abs(lt - v[0]) < 0.6), lt, k), dx = yon * (a * 0.24 - h * 0.2), d = gor(yon > 0 ? 'e' : 'w'), sg = d === 'e' ? 1 : d === 'w' ? -1 : 0;
    kisi(h > 0.25 && ad === 'mim' ? 'mimU' : ad, x + dx, z, yon > 0 ? 'e' : 'w', t, { y: Y, rot: sg * (-a * 0.2 + h * 0.26) + (o.rot || 0), shake: o.yorgun ? 0.004 : 0, ...o.ek });
  };
  const vurus = (L, lt, xp, xm, z) => { for (const [t, w, p, g, tur] of L) { const d = lt - t; if (d < 0 || d > 0.34 || tur === 'b') continue; const yn = w === 'p' ? 1 : -1, x = tur === 'd' ? (xp + xm) / 2 : w === 'p' ? xm - 0.04 : xp + 0.04, y = Y + (p === 'b' ? 0.55 : p === 'u' ? 0.85 : 0.78), [a, b] = one(x, z, 0.16);
      if (tur === 'd') { parla(a, b, y - 0.1, d, 0.16); parla(a, b, y - 0.1, d * 0.7, 0.05); continue; } const i = Math.min(M.VPOS.fx_punch3 ? 3 : 0, Math.floor(d * 16)); if (M.VPOS['fx_punch' + i]) vBB('fx_punch' + i, a, b, { y: y - 0.3, s: 0.5 + g * 0.2, a: 0.65 * (1 - d / 0.34), alpha: true, e: 0.5 }); burst(lt, t, a, y, b, Math.round(4 + g * 4), TER, { dir: yn * 0.8, v: 1.6 + g, size: 0.11, life: 0.6 }); } };
  const sars = (R, L, lt) => { for (const [t, , , g, tur] of L) { const d = lt - t; if (d >= 0 && d < 0.4 && tur !== 'b') R.shake = Math.max(R.shake, 0.05 * g * Math.exp(-d * 9)); } };

  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const K = (set, x, y, z, d0, d1, eg = 4, y0 = 0, y1 = y0, o) => [set, (u, R) => cam(R, x, y, z, lerp(d0, d1, u), eg, lerp(y0, y1, u), o)];
  const KARA = ['ring', (u, R) => { cam(R, X, 0.9, Z, 3); R.kara = 1; }];
  const de = (w, s, x, z, a, b, lt, y = 1.66) => tell(s, x, z, a, b, lt, C[w], y);
  const PX = 27.53, MX = 28.47, V = RN_VUR;
  const sayi = (n, x, y, z, w) => String(n).split('').forEach((c, i) => levha([x + (i - 1) * w, z], [x + i * w, z], y, y + w * 1.4, 'r' + c, { n: [0, 0, 1], e: 1 }));
  const terazi = (x, z, kg, ez) => { golge(x, z, Y, 0.5); kutu(x, Y, z, 0.62, 0.09 - ez, 0.5, [0.34, 0.35, 0.38]); kutu(x + 0.44, Y, z - 0.1, 0.07, 1.05, 0.07, [0.5, 0.5, 0.54]); kutu(x + 0.44, Y + 0.98, z - 0.08, 0.36, 0.24, 0.09, [0.12, 0.13, 0.14]); sayi(kg, x + 0.44, Y + 1.01, z - 0.03, 0.125); };

  const SC = {
    /* 1 — Tartı: iki sporcu, bir görünmez ağırlık */
    tarti: { card: ['HOLODECK · 21.00', 'SON RAUNT'], K: KES(20.8, [
      [0, ...K('ring', X, 0.86, Z, 6.0, 4.4, 7, -14, 0)], [4.2, ...K('ring', X, 1.14, Z - 0.5, 1.9, 1.7, 1, 14)], [8.6, ...K('ring', X + 0.1, 0.9, Z + 0.3, 2.5, 2.3, 5, -8, -4)], [13.1, ...K('ring', X + 0.1, 0.9, Z + 0.3, 2.5, 2.1, 4, 8, 2)], [17.0, ...K('ring', X + 1.0, 1.1, Z - 0.2, 2.5, 2.3, 1, -4)], [18.9, ...K('ring', X - 0.9, 1.14, Z - 0.5, 1.6, 1.4, 0, -6)],
    ]), ciz(lt, t, R) {
      const yan = lt < 0.5 ? 0.06 : lt < 0.95 ? (Math.floor(lt * 22) % 2 ? 1 : 0.15) : 1, tx = X, tz = Z + 0.3, P = lt > 8.6 && lt < 13.1, Mi = lt > 13.1, yuk = ss(13.6, 15.4, lt); ring(); salon(t, { on: lt < 4.2, lamba: yan }); isik(R, yan, { p: lt > 8.6 && lt < 17 ? [tx, 0.95, tz] : [X, 1, Z - 0.5] });
      const kg = P ? (lt < 10.9 ? 72 : Math.round(lerp(72, 60, ss(10.9, 11.3, lt)))) : Mi ? Math.round(lerp(61, 84, yuk)) : 0; terazi(tx, tz, kg || '00', P || Mi ? 0.02 : 0);
      kisi('hak', X - 0.95, Z - 0.5, lt > 8.6 && lt < 18.9 ? 'e' : 's', t, { y: Y, item: 'pano', ang: 4 + (lt > 11.6 && lt < 12.6 || lt > 16 && lt < 16.8 ? Math.sin(t * 24) * 3 : 0) });
      kisi(P && lt > 10.7 ? 'palY' : 'palE', P ? tx : X - 1.9, P ? tz + 0.02 : Z + 0.4, P ? 's' : 'e', t, { y: Y + (P ? 0.07 : 0), zem: P ? Y + 0.09 : Y }); if (P && lt > 10.75) { const [a, b] = one(tx - 0.55, tz + 0.35, 0); vBB('pabuc', a, b, { y: Y + 0.01 + 0.12 * (1 - ss(10.75, 10.95, lt)), s: 1.1, e: 0.15 }); }
      kisi('mimE', Mi ? tx : X + 1.75, Mi ? tz + 0.02 : Z + 0.4, Mi ? 's' : 'w', t, { y: Y + (Mi ? 0.07 : 0), zem: Mi ? Y + 0.09 : Y, shake: yuk > 0 && lt < 16.6 ? 0.007 : 0 }); kisi('ant', X + 1.5, Z - 0.7, 'w', t, { y: Y });
      de('hak', 'Merkez bütçeyi kıstı.', X - 0.95, Z - 0.5, 1.7, 3.9, lt); de('hak', 'Tek eğlence kadrosu kaldı.', X - 0.95, Z - 0.5, 4.4, 6.3, lt); de('hak', 'On iki raunt. Ayakta kalan kalır.', X - 0.95, Z - 0.5, 6.5, 8.5, lt);
      de('hak', 'Yetmiş iki.', X - 0.95, Z - 0.5, 9.2, 10.6, lt); de('hak', 'Altmış.', X - 0.95, Z - 0.5, 11.5, 12.9, lt); tell('*Mim görünmez bir ağırlık kaldırır.', tx, tz, 13.5, 15.5, lt, C.mim, 1.74); de('hak', 'Seksen dört.', X - 0.95, Z - 0.5, 15.7, 16.95, lt);
      de('ant', 'Kaldırdığı bir şey yok!', X + 1.5, Z - 0.7, 17.15, 18.8, lt); de('hak', 'Tartı yalan söylemez.', X - 0.95, Z - 0.5, 19.0, 20.7, lt);
    } },
    /* 2 — Antrenman: borular, et, görünmez torba, görünmez merdiven */
    antr: { card: ['', ''], K: KES(27.2, [
      [0, ...K('buz', 27.9, 0.72, 11.9, 2.5, 2.2, 3, -10, 6)], [5.1, ...K('kor', 27, 0.78, 11.4, 2.5, 2.2, 3, 10, 0)], [8.05, ...K('kor', 26.4, 0.45, 11.4, 2.5, 2.2, 27, -6, 0)], [9.5, ...K('ring', X, 0.95, Z, 2.8, 2.5, 4, -12, 6)], [14.7, 'kor', (u, R) => cam(R, lerp(21.5, 26, u), 0.55, 11.4, 2.2, -2, 24)],
      [16.5, 'kor', (u, R) => cam(R, lerp(24.2, 27.3, ss(0, 0.85, u)), lerp(0.7, 1.08, u), 11.4, lerp(2.7, 2.2, u), lerp(2, -7, u), lerp(-22, 6, u))], [20.7, 'kor', (u, R) => cam(R, 27.6, 1.1, 11.4, lerp(1.9, 2.3, u), -8, lerp(6, -6, u))], [22.7, ...K('kor', 25.1, 0.55, 11.5, 2.8, 2.5, 26, 0)],
    ]), ciz(lt, t, R, set) {
      if (set === 'buz') {
        for (const [i, x] of [26.1, 28.25, 29.6].entries()) { const d = Math.max(-1, ...RN_KOR.filter((q) => i === 1 && q <= lt)), s = d > 0 ? Math.exp(-(lt - d) * 4) * Math.sin((lt - d) * 14) : 0; vBB(i === 2 ? 'kancaB' : 'kanca', x, i === 1 ? 11.9 : 10.6, { s: 1.15, rot: s * 0.07, e: 0.1 }); golge(x, i === 1 ? 11.9 : 10.6, 0.03, 0.4); if (d > 0 && lt - d < 0.3) burst(lt, d, 28.1, 0.75, 12.0, 8, [[0.6, 0.05, 0.05], [0.8, 0.2, 0.15]], { dir: 0.7, v: 1.5, size: 0.24, seed: d }); }
        asili('tup', 27.9, 10.02, 'n', 1.55, 0.9, 0.14, { e: 0.9 }); vBB('dolapT', 25.5, 10.5, { s: 1.15, e: 0.1 });
        const L = RN_KOR.map((q) => [q, 'p', 'j', 0.6, 'i']), [a] = ATIL(L.filter((v) => Math.abs(lt - v[0]) < 0.35), lt, 'p'), ag = glide(lt, [[2.2, 31.2, 11.5, 'w'], [3.0, 29.35, 11.7, 'w']]); kisi('pal', 27.45 + a * 0.2, 12, 'e', t, { rot: gor('e') === 'e' ? -a * 0.2 : 0 }); if (lt > 2.2) kisi('asc', ag.x, ag.z, 'w', t);
        for (let i = 0; i < 6; i++) { const u = (t * 0.16 + i / 6) % 1; vBB('fx_smoke' + i % 4, 25.6 + i * 0.9 + Math.sin(u * 5 + i) * 0.2, 12.1 + (i % 2) * 0.3, { y: 0.05 + u * 0.3, s: 0.5 + u * 0.5, a: 0.16 * Math.sin(u * Math.PI), alpha: true, tint: [0.7, 0.85, 1] }); }
        R.harita = 0.03; R.oz = 0.36; R.taban = 0.3; R.amb = [0.15, 0.19, 0.26]; R.isik.push({ p: [27.9, 1.85, 11.2], hedef: [27.9, 0, 12], aci: 62, yum: 0.5, renk: '#cfe4ff', guc: 2.2, r: 5, golge: 1, huzme: 0.45 }, { p: [26.6, 1.5, 14.2], hedef: [27.9, 0.8, 12], aci: 46, yum: 0.7, renk: '#ffe2c0', guc: 1.9, r: 5 });
        de('asc', 'O akşam yemeğiydi.', 29.35, 11.7, 3.2, 5.0, lt, 1.5); return;
      }
      if (set === 'ring') {
        ring(); salon(t, { on: 0 }); isik(R, 1); const arka = lt > 11.5 && lt < 13.3, L = RN_LAP.map((q) => [q, 'p', 'j', 0.6, 'i']), [a] = ATIL(L.filter((v) => Math.abs(lt - v[0]) < 0.3), lt, 'p'), h = L.some((v) => lt >= v[0] && lt < v[0] + 0.14);
        kisi('pal', 27.5 + a * 0.24, Z, 'e', t, { y: Y, rot: gor('e') === 'e' ? -a * 0.2 : 0 }); kisi('ant', 28.5 + (h ? 0.05 : 0), Z, arka ? 'e' : 'w', t, { y: Y, ...(arka ? {} : { item: 'lapa', lift: 0.25, thrust: 0.05, ang: 0 }) }); for (const v of L) { const d = lt - v[0]; if (d >= 0 && d < 0.25) { const [x, z] = one(28.2, Z, 0.15); vBB('fx_punch' + Math.min(3, Math.floor(d * 16)), x, z, { y: Y + 0.55, s: 0.5, a: 0.55, alpha: true, e: 0.4 }); } }
        de('ant', 'Tamam. Dur.', 28.5, Z, 10.6, 12.0, lt); de('ant', 'Dur dedim!', 28.5, Z, 13.1, 14.6, lt); return;
      }
      // Koridor
      for (const x of [20.2, 24.4, 28.6, 32.8]) asili('tup', x, 10.02, 'n', 1.55, 0.9, 0.14, { e: 0.9 }); asili('kapi0', 22.3, 10.02, 'n', 0, 1, 1.25, { e: 0.06 }); asili('kapi0', 30.8, 10.02, 'n', 0, 1, 1.25, { e: 0.06 }); asili('po_help_others', 25.9, 10.02, 'n', 0.7, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 28.0, 10.02, 'n', 0.72, 0.7, 0.62, { e: 0.1 }); asili('po_here_for_your_safety', 33, 10.02, 'n', 0.7, 0.6, 0.66, { e: 0.1 }); vBB('bitki10', 20.4, 10.5, { s: 1.1, e: 0.1 }); vBB('bitki10', 29.5, 10.5, { s: 1.1, e: 0.1 });
      const [cx] = [R.cam.tx]; R.harita = 0.03; R.oz = 0.38; R.taban = 0.34; R.amb = [0.2, 0.2, 0.24]; R.isik.push({ p: [cx - 0.4, 1.9, 11.2], hedef: [cx, 0, 11.5], aci: 64, yum: 0.5, renk: '#ffe8c8', guc: 2, r: 5, golge: 1, huzme: 0.35 }, { p: [cx + 1.2, 1.5, 13.6], hedef: [cx, 0.9, 11.4], aci: 46, yum: 0.7, renk: '#ffe0bc', guc: 1.8, r: 5 }, { p: [cx - 1.4, 1.7, 10.4], hedef: [cx, 0.9, 11.4], aci: 60, renk: '#6f98f0', guc: 1.5, r: 4 });
      if (lt < 9.5) { const L = RN_TOR.map((q) => [q, 'm', 'j', 0.6, 'i']), [a] = ATIL(L.filter((v) => Math.abs(lt - v[0]) < 0.3), lt, 'm'), d = lt - 7.85, f = ss(0, 0.5, d); for (const q of RN_TOR) parla(...one(27.75, 11.4, 0.1), 0.85, lt - q, 0.1); if (f < 1) kisi(d > 0 ? 'mimU' : 'mim', 27 + a * 0.2 - f * 0.7, 11.4, 'e', t, { y: Math.sin(Math.min(1, f) * Math.PI) * 0.22 + YAT * f * f, zem: 0.03, rot: -a * 0.2 + f * Math.PI / 2 }); else yatan('mimU_s0', 26.1, 11.55, 0.03, { bas: -1 }); parla(...one(27.3, 11.4, 0.1), 0.95, d, 0.2);
        tell('*Görünmez kum torbasına vurur.', 27, 11.4, 5.4, 7.4, lt, C.mim, 1.5); tell('*Torba geri gelir.', 27, 11.4, 7.7, 9.3, lt, C.mim, 1.5); return; }
      if (lt < 16.5) { const x = lerp(20.6, 27.4, (lt - 14.7) / 1.8); kisi('pal', x, 11.4, 'e', t); for (let i = 0; i < 4; i++) vGlow(x - 0.3 - i * 0.22, 0.4 + (i % 2) * 0.35, 11.42, 0.1, [1, 0.8, 0.6], 0.12); return; }
      const BAS = 24.6, n = 8, ad = clamp((lt - 16.8) / 3.7) * n, i = Math.floor(ad), f = ss(0.35, 1, ad - i), x = 24.1 + Math.min(n, i + f) * 0.42, y = Math.min(n, i + f) * 0.062; kisi('mim', x, 11.4, lt > 20.7 && lt < 22.7 ? 's' : 'e', t, { y, zem: 0.03 }); if (lt < 20.6) parla(...one(x, 11.4, 0.1), y + 0.02, (ad - i) * 0.45, 0.08);
      if (lt > 20.7 && lt < 22.9) { R.isik.push({ p: [27.5, 1.9, 12.6], hedef: [27.5, 0.9, 11.4], aci: 30, yum: 0.6, renk: '#fff2d0', guc: 1.1, r: 3.5, huzme: 0.7 }); }
      if (lt > 22.7) { const u = lt - 23.35, k = ss(0, 0.45, u), gx = Math.min(BAS - 0.25, lerp(21.6, BAS - 0.25, (lt - 22.4) / 0.95)); if (k < 1) kisi('sey2', gx + k * 0.6, 11.55, 'e', t, { rot: -k * Math.PI / 2, y: Math.sin(k * Math.PI) * 0.12 + YAT * k * k, zem: 0.03 }); else yatan('sey2_s0', BAS + 0.35, 11.55, 0.03, { bas: 1 }); if (u > 0) parla(...one(BAS, 11.5, 0.15), 0.12, u, 0.14); }
      de('sey', 'Kim koydu bunu buraya?', BAS + 0.5, 11.7, 24.6, 27.0, lt, 0.7);
    } },
    /* 3 — Dövüş: korna, duvar, gong */
    dovus: { card: ['', ''], K: KES(44.6, [
      [0, 'ring', (u, R) => cam(R, X, lerp(1.25, 0.95, u), Z, lerp(6.4, 4.0, ss(0, 1, u)), lerp(3, 6, u), lerp(-30, -6, u))], [3.1, ...K('ring', X, 0.98, Z, 2.5, 2.3, 3, -10, 4)], [6.3, 'ring', (u, R) => cam(R, 28.3, 1.1, Z, lerp(1.7, 1.45, u), -5, lerp(16, 26, u))], [8.2, ...K('ring', 28.45, 1.05, Z, 1.9, 1.7, 2, -34, -26)], [10.5, ...K('ring', X, 1.0, Z, 2.3, 2.1, 3, 6, 0)], [12.5, ...K('ring', X, 1.02, Z - 0.1, 2.7, 2.3, 4, -8)],
      [16.2, ...K('ring', X, 0.98, Z, 2.9, 2.5, 4, 14, 4)], [18.6, ...K('ring', 28.0, 1.02, Z, 2.2, 2.0, 1, 4, 0)], [21.0, ...K('ring', X, 1.0, Z, 3.0, 2.8, 5, 0)], [23.2, ...K('ring', 26.2, 1.1, 14.35, 1.8, 1.6, 2, 24, 16)], [25.5, ...K('ring', 26.3, 1.18, 14.3, 1.15, 1.0, 0, 4)], [27.7, ...K('ring', 26.3, 1.12, 14.35, 1.6, 1.45, 1, 10)], [29.9, ...K('ring', 30.0, 1.0, 14.4, 2.2, 2.0, 4, -16)],
      [32.2, ...K('ring', X, 0.98, Z, 2.6, 2.3, 3, -20, -6)], [34.1, ...K('ring', X, 1.06, Z, 1.9, 1.7, 0, 22, 10)], [35.9, ...K('ring', X, 0.9, Z, 2.0, 1.8, -4, -16, 0)], [37.7, ...K('ring', X, 0.98, Z, 2.8, 2.4, 5, 10, -4)], [40.3, 'ring', (u, R) => cam(R, X, 1.08, Z, lerp(1.75, 1.5, u), -3, lerp(-8, 10, u))], [42.7, ...K('ring', X, 0.95, Z, 2.3, 2.5, 5, 0, 0, { fov: 54 })],
    ]), ciz(lt, t, R) {
      ring(); const kose = lt > 23.2 && lt < 32.2, yor = lt > 32.2, L = V.dovus; salon(t, { on: lt < 3.1 || lt > 42.7, cos: lt > 18.9 && lt < 22.5 || lt > 6.7 && lt < 8.2 || lt > 41.4 ? 1 : 0.35 }); FLAS(t, kose ? 0.4 : 1); isik(R, 1, { kose, p: kose ? [lt < 29.9 ? 26.1 : 30, 1, 14.4] : undefined });
      const giris = ss(0.4, 2.6, lt), ay = lt > 21.3 && lt < 23.2 ? ss(21.3, 21.7, lt) * 0.45 : lt > 42.0 ? ss(42, 43.4, lt) * 0.5 : 0;
      if (!kose) { const xp = lerp(lerp(26.3, PX, giris), PX - 0.1, ay > 0 ? 1 : 0) - ay, xm = lerp(29.7, MX, giris) + ay; dovusen('pal', xp, Z, 1, L, lt, t, { yorgun: yor }); dovusen('mim', xm, Z, -1, L, lt, t, { yorgun: yor }); vurus(L, lt, xp, xm, Z); sars(R, L, lt); }
      if (lt > 8.2 && lt < 12.6) for (const [i, a] of [8.6, 9.0, 9.4, 9.8].entries()) parla(...one(28.02, Z + (i % 2 ? 0.2 : -0.1), 0.1), Y + 0.5 + (i % 3) * 0.28, lt - a, 0.1);
      if (lt > 6.65 && lt < 7.6) R.flash = Math.max(R.flash, 0.25 * (1 - ss(6.7, 6.85, lt)));
      const hk = lt < 12.4 ? [X, Z - 1.25, 's'] : lt < 16.2 ? [lerp(X, 27.98, ss(12.5, 13.1, lt)), lerp(Z - 1.25, Z - 0.36, ss(12.5, 13.1, lt)), 's'] : lt > 21.0 && lt < 23.2 ? [X, lerp(Z - 1.25, Z - 0.1, ss(21, 21.4, lt)), 'w'] : [X + (kose ? 0 : 0.0), Z - 1.25, 's']; kisi('hak', hk[0], hk[1], hk[2], t, { y: Y }); for (const q of [13.3, 13.7]) parla(...one(27.98, Z - 0.1, 0.25), Y + 0.75, lt - q, 0.12);
      if (kose) { kisi('pal', 26.0, 14.3, 'e', t, { y: Y, shake: 0.004 }); kisi('ant', 26.72, 14.3, 'w', t, { y: Y }); vBB('kova', 25.75, 14.9, { y: Y, s: 0.9, e: 0.12 }); const ot = ss(30.5, 31.0, lt); kisi('mim', 30.0, 14.4, 's', t, { y: Y + 0.15 * ot, zem: Y }); if (ot > 0) { parla(...one(30, 14.5, 0.1), Y + 0.35, lt - 30.9, 0.16); } } else kisi('ant', 25.0, 14.6, 'e', t);
      if (lt > 19.9 && lt < 23) tell('Yuuuh!', 30.5, 12.35, 19.9, 21.0, lt, C.sey, 1.6);
      de('hak', 'Dövüş!', X, Z - 1.25, 1.7, 3.0, lt); tell('*Mim bir duvar örer.', 28.47, Z, 8.4, 10.3, lt, C.mim, 1.66); de('hak', 'Kurallara uygun.', 27.98, Z - 0.36, 14.1, 16.0, lt); de('hak', 'Gong çaldı!', X, Z - 1.25, 19.0, 20.5, lt); de('hak', 'Gong çaldı dedim!', X, Z - 0.1, 21.5, 23.1, lt);
      de('ant', 'Solunu koru. Solunu!', 26.72, 14.3, 23.5, 25.4, lt); tell('*Palyaço, antrenörün dudaklarına bakar.', 26.0, 14.3, 25.6, 27.6, lt, C.pal, 1.62); de('ant', 'Duyuyor musun beni?', 26.72, 14.3, 27.9, 29.8, lt); tell('*Mim görünmez taburesine oturur.', 30, 14.4, 30.1, 32.1, lt, C.mim, 1.78);
    } },
    /* 4 — On ikinci raunt: ses ölür. Palyaço sağır, mim anlar */
    sessiz: { card: ['', ''], K: KES(24.6, [
      [0, ...K('ring', X, 0.98, Z, 2.9, 2.6, 4, 6)], [2.7, 'ring', (u, R) => cam(R, PX, 1.18, Z, lerp(1.7, 0.75, ss(0, 1, u)), 0, 62)], [5.3, 'ring', (u, R) => cam(R, 29.2, lerp(1.22, 1.27, u), 13.4, 2.8, 2, lerp(-34, -12, u), { goz: 1 })], [8.0, ...K('ring', X, 1.0, Z, 2.5, 2.2, 5, 0, 0, { fov: 52 })], [10.6, ...K('ring', X - 0.35, 1.12, Z + 0.2, 1.5, 1.2, 0, 8)], [15.2, ...K('ring', X + 0.05, 1.0, Z, 2.1, 1.9, 2, 0, 8)], [18.0, ...K('ring', MX, 1.16, Z, 1.3, 1.0, 0, -56)], [21.2, ...K('ring', X, 1.0, Z, 2.3, 2.7, 4, -6, 0)],
    ]), ciz(lt, t, R) {
      const gec = lt > 8.0 && lt < 15.2, L = V.sessiz; ring(); salon(t, { on: gec && lt < 10.6, cos: gec ? 1.4 : lt > 5.3 ? 0.9 : 0.5 }); isik(R, 1, gec ? { renk: '#ffd08a', tepe: 2.5, salon: 1.5, p: [X - 0.35, 1, Z + 0.2] } : { tepe: lt > 2.7 && lt < 5.3 ? 1.1 : 2, on: lt > 2.7 && lt < 5.3 ? 1.5 : 1.9, salon: lerp(1, 0.6, ss(2.7, 5, lt)), p: lt > 18 && lt < 21.2 ? [MX, 1, Z] : lt > 2.7 && lt < 5.3 ? [PX, 1, Z] : undefined });
      if (gec) {
        R.kara = Math.max(R.kara, 1 - ss(8.0, 8.5, lt), ss(14.7, 15.2, lt)); const cal = [8.9, 13.3].some((q) => lt > q && lt < q + 0.35), kul = ss(11.0, 11.4, lt) * (1 - ss(12.7, 13.0, lt));
        kisi('palE', X - 0.35, Z + 0.2, 's', t, { y: Y, item: 'korna', ang: lerp(cal ? 40 : 15, -10, kul), lift: lerp(0.12, 0.36, kul), thrust: -0.06 * kul }); if (lt < 10.6) kisi('mimE', X + 0.75, Z + 0.1, 's', t, { y: Y }); else kisi('mimE', X + 0.75, Z - 0.1, 's', t, { y: Y });
        tell('Altı ay önce', X, Z - 1.4, 8.3, 10.3, lt, '#ffffff', 1.75); tell('*Palyaço kornasını çalar.', X - 0.35, Z + 0.2, 8.9, 10.5, lt, C.pal, 1.6); tell('*Kornasını kulağına dayar.', X - 0.35, Z + 0.2, 10.9, 12.8, lt, C.pal, 1.62); tell('*Bir daha çalar.', X - 0.35, Z + 0.2, 13.2, 14.8, lt, C.pal, 1.62); return;
      }
      const ark = lt > 15.2, d = ark ? ss(15.5, 15.8, lt) * 0 : 0, vr = [15.9, 16.4, 16.9], ck = vr.some((q) => lt > q && lt < q + 0.16);
      if (!ark) { dovusen('pal', PX, Z, 1, L, lt, t, { yorgun: 1 }); if (lt < 3.0 || lt > 5.3) dovusen('mim', MX, Z, -1, L, lt, t, { yorgun: 1 }); vurus(L, lt, PX, MX, Z); sars(R, L, lt); }
      else { const uz = ss(18.8, 19.3, lt); if (lt < 18 || lt > 21.2) kisi('pal', PX + d, Z, lt < 21.2 ? 'w' : 'e', t, { y: Y }); kisi(uz > 0.5 ? 'mimS' : 'mim', MX - (ck ? 0.08 : 0) - 0.15 * (lt < 18 ? 1 : 0), Z, 'w', t, { y: Y, shake: ck ? 0.01 : 0 }); for (const q of vr) parla(...one(28.05, Z, 0.15), Y + 0.72, lt - q, 0.12); }
      kisi('hak', X + 0.1, Z - 1.25, 's', t, { y: Y, shake: lt > 5.3 && lt < 8 ? 0.01 : 0 }); kisi('ant', 25.0, 14.6, 'e', t);
      if (lt > 5.3 && lt < 8) { tell('. . .', X + 0.1, Z - 1.25, 5.6, 7.8, lt, C.hak, 1.66); tell('. . .', 30.5, 12.35, 6.0, 7.8, lt, C.sey, 1.5); tell('. . .', 32, 12.35, 6.4, 7.8, lt, C.sey, 1.5); }
      tell('*Mim, palyaçonun arkasında eldivenlerini çarpar.', MX, Z, 15.6, 17.8, lt, C.mim, 1.66); tell('*Palyaço dönmez.', MX, Z, 18.2, 19.8, lt, C.mim, 1.6); tell('*Mim gardını indirir.', MX, Z, 21.5, 23.6, lt, C.mim, 1.66); R.kara = Math.max(R.kara, ss(24.0, 24.5, lt) * 0.7);
    } },
    /* 5 — Nakavt: bir metre ıskalayan yumruk, yirmi yılın en iyi gösterisi */
    nakavt: { card: ['', ''], K: KES(20.4, [
      [0, ...K('ring', X, 1.0, Z, 2.9, 2.5, 3, -6, 0)], [2.45, 'ring', (u, R) => cam(R, lerp(28.9, 30.0, u), 1.05, Z, lerp(2.3, 2.0, u), -4, lerp(-6, 10, u))], [4.5, 'ring', (u, R) => cam(R, lerp(30.1, 29.6, u), 0.95, Z, 2.2, 2, lerp(-30, -14, u))], [6.0, 'ring', (u, R) => cam(R, 29.5, lerp(0.75, 0.3, u), Z, lerp(2.7, 2.0, u), lerp(20, 40, ss(0, 0.6, u)), lerp(0, 10, u))], [7.7, ...K('ring', 26.1, 1.12, 14.5, 2.2, 1.9, 1, 12)], [9.9, ...K('ring', X, 1.16, Z - 0.9, 1.7, 1.15, 0, 0)], [12.9, 'ring', (u, R) => cam(R, 29.45, 0.3, Z, lerp(1.4, 1.25, u), 46, 0)], [14.9, ...K('ring', X, 1.14, Z - 0.9, 1.5, 1.4, 0, 8)], [17.4, ...K('ring', X, 0.85, Z, 2.9, 3.2, 17, -8, 6, { fov: 52 })],
    ]), ciz(lt, t, R) {
      const L = V.nakavt, UC = 2.5, u = (lt - UC) / 2.2, don = (lt - 4.7) / 1.7, yat = lt > 6.4, es = lt > 4.3 && lt < 5.5 ? 0.35 * Math.sin(ss(4.3, 5.5, lt) * Math.PI) : 0; ring(es); salon(t, { on: lt > 17.4, cos: lt > 17.5 ? 1 : lt > 2.5 && lt < 7 ? 0.7 : 0.1 }); if (lt > 2.5 && lt < 7 || lt > 17.4) FLAS(t); isik(R, 1, { kose: lt > 7.7 && lt < 9.9, p: lt > 2.45 && lt < 7.7 ? [R.cam.tx, 0.9, Z] : lt > 7.7 && lt < 9.9 ? [26.1, 1, 14.5] : lt > 9.9 && lt < 17.4 ? (lt > 12.9 && lt < 14.9 ? [29.45, 0.5, Z] : [X, 1, Z - 0.9]) : undefined });
      const sal = lt < 1.7 ? -0.35 * ss(0.5, 1.4, lt) + 1.35 * ss(1.55, 1.7, lt) : 1 - ss(2.1, 2.8, lt); kisi(lt > 17.4 ? 'palB' : 'pal', 27.0 + sal * 0.3, Z, 'e', t, { y: Y, rot: gor('e') === 'e' ? -sal * 0.24 : 0 });
      const MXX = 28.95;                                                       // arada tam bir karo boşluk var
      if (!yat) { let x = MXX, y = Y, rot = 0, dir = 'w', who = 'mimS'; if (u > 0 && u < 1) { x = lerp(MXX, 30.45, ss(0, 1, u) * 0.5 + u * 0.5); y = Y + 0.3 * Math.sin(u * Math.PI); dir = 'wnes'[Math.floor(u * 9) % 4]; rot = u * 0.5; who = gor(dir) === 'n' ? 'mim' : 'mimU'; } else if (don >= 0 || u >= 1) { const k = clamp(don); x = lerp(30.45, 29.45, k); dir = 'swne'[Math.floor(k * 6) % 4] || 's'; rot = lerp(0.5, Math.PI / 2, ss(0.45, 1, k)); y = Y + 0.2 * Math.sin(k * Math.PI) + YAT * ss(0.45, 1, k); who = gor(dir) === 'n' ? 'mim' : 'mimU'; } const sg = YAW > -50 ? -1 : 1; kisi(who, x, Z, dir, t, { y, zem: Y, rot: rot * sg }); if (u > 0 && u < 1.1) burst(lt, UC, MXX, 1.1, Z + 0.1, 16, TER, { dir: 0.8, v: 2, size: 0.22, life: 1.1, g: 3 }); }
      else { const ac_ = lt > 13.5 && lt < 14.3; golge(29.45, Z, Y, 0.6, 0.6); yatan((ac_ ? 'mimK' : 'mimU') + '_s0', 29.45, Z, Y + 0.01, { bas: 1 }); const q = lt - 6.4; if (q < 0.9) for (let i = 0; i < 8; i++) { const a = i * 0.785, r = 0.3 + ss(0, 0.9, q) * 0.7; vBB('fx_smoke' + i % 4, 29.45 + Math.cos(a) * r, Z + Math.sin(a) * r * 0.7, { y: Y + 0.03, s: 0.25 + q * 0.3, a: 0.3 * (1 - q / 0.9), alpha: true, tint: [0.9, 0.86, 0.78] }); } R.shake = Math.max(R.shake, 0.09 * Math.exp(-q * 7) * (q >= 0)); }
      const hx = lt < 9.9 ? X : X; kisi('hak', hx, Z - 0.9, lt > 10.0 && lt < 11.9 ? (lt < 11.0 ? 'e' : 'w') : lt > 12.9 && lt < 17.4 ? 'e' : 's', t, { y: Y }); kisi('ant', 26.05, 14.5, 'e', t, { y: Y });
      de('ant', 'Değmedi bile.', 26.05, 14.5, 8.0, 9.8, lt); de('hak', '...Bir.', X, Z - 0.9, 11.6, 12.8, lt); tell('İki.', 29.45, Z, 12.95, 14.2, lt, C.hak, 1.0); de('hak', 'Dokuz.', X, Z - 0.9, 15.0, 16.1, lt); de('hak', 'On!', X, Z - 0.9, 16.2, 17.35, lt); de('hak', 'Kazanan: palyaço!', X, Z - 0.9, 17.7, 20.1, lt);
    } },
    /* 6 — Sessiz alkış */
    son: { card: ['', ''], K: KES(27.2, [
      [0, ...K('ring', 27.3, 1.1, Z, 1.6, 1.35, 1, 10)], [2.9, 'ring', (u, R) => cam(R, 29.4, 0.4, Z, lerp(1.8, 1.5, u), 40, -8)], [5.3, ...K('ring', 26.05, 1.08, 14.5, 1.9, 1.7, 1, 14)], [7.0, 'ring', (u, R) => cam(R, 27.3, lerp(1.1, 1.05, u), Z, lerp(1.7, 2.5, u), 3, lerp(-10, 6, u))], [10.0, 'ring', (u, R) => cam(R, X, 0.95, Z, lerp(3.4, 5.0, ss(0, 1, u)), lerp(13, 17, u), lerp(-16, 10, u))], [14.2, ...K('ring', X, 1.06, Z, 2.0, 1.55, 1, -8, 0)], [20.9, ...K('kor', 30.8, 1.12, 10.3, 1.9, 1.55, -2, 0)], [27.0, ...KARA],
    ]), ciz(lt, t, R, set) {
      if (set === 'kor') {
        asili('kapi0', 30.8, 10.02, 'n', 0, 1.05, 1.25, { e: 0.08 }); asili('tabela', 30.8, 10.04, 'n', 1.16, 1.5, 0.62, { e: 0.1 }); asili('po_help_others', 29.6, 10.02, 'n', 0.6, 0.6, 0.66, { e: 0.1 }); asili('w_nt', 32, 10.02, 'n', 0.6, 0.7, 0.62, { e: 0.1 }); R.harita = 0.03; R.oz = 0.36; R.taban = 0.32; R.amb = [0.17, 0.17, 0.22]; R.isik.push({ p: [30.8, 1.9, 11.3], hedef: [30.8, 0.9, 10], aci: 52, yum: 0.6, renk: '#ffdfb0', guc: 1.9, r: 4, huzme: 0.4 });
        for (let i = 0; i < 7; i++) { const c = i % 5, p = 0.35 + 0.3 * Math.sin(t * 2.3 + i); vGlow(30.35 + i * 0.15, 0.04, 10.12, 0.13, CUBR[c], p * 0.5); } R.kara = Math.max(1 - ss(20.9, 21.4, lt), ss(26.5, 27.0, lt)); return;
      }
      const sol = ss(0, 1, lt), cub = T0.son + 5.9, hep = ss(7, 11, lt); ring(); salon(t, { cub, on: lt > 10 && lt < 14.2, sade: 0 }); isik(R, 1, { kose: lt > 5.3 && lt < 7, tepe: lerp(1.7, 0.95, hep), on: lerp(1.9, 1.75, hep), salon: lerp(0.8, 0.55, hep), p: lt > 2.9 && lt < 5.3 ? [29.4, 0.5, Z] : lt > 5.3 && lt < 7 ? [26.05, 1, 14.5] : lt > 14.2 ? [X, 1, Z] : [27.3, 1, Z] });
      if (hep > 0) { R.isik.push({ p: [X, 1.5, 12.4], renk: ['#ff9a9a', '#9ac4ff', '#a8ffb8'][Math.floor(t * 0.7) % 3], guc: 0.9 * hep, r: 5 }); }
      const kalk = ss(15.0, 15.8, lt), ayakta = lt > 14.2, dok = ss(17.3, 17.9, lt), cal = lt > 0.9 && lt < 1.3 || lt > 1.7 && lt < 2.1;
      const pd = lt < 2.9 ? 's' : lt < 7 ? 'e' : lt < 8.2 ? 'w' : lt < 9.2 ? 's' : lt < 10 ? 'n' : lt < 14.2 ? 's' : 'e'; kisi(kalk < 0.5 ? 'palB' : 'pal', ayakta ? 27.5 + dok * 0.2 : 27.3, Z, pd, t, { y: Y, rot: ayakta && gor('e') === 'e' ? -0.1 * dok : 0, ...(lt < 2.9 ? { item: 'korna', ang: cal ? 40 : 15, lift: 0.14 } : {}) });
      if (ayakta) { kisi(kalk < 0.5 ? 'mim' : lt > 19.2 && lt < 20.0 ? 'mimKB' : 'mimB', 28.35 - dok * 0.1, Z, 'w', t, { y: Y }); parla(...one(28.3, Z, 0.15), Y + 0.5, lt - 15.4, 0.12); if (dok > 0) vGlow(...[28.1, Y + 0.62], Z + 0.15, 0.3, [1, 0.75, 0.6], 0.4 * dok); }
      else { golge(29.45, Z, Y, 0.6, 0.6); yatan((lt > 4.5 && lt < 5.1 || lt > 11.5 ? 'mimK' : 'mim') + '_s0', 29.45, Z, Y + 0.01, { bas: 1 }); const k = ss(3.2, 3.6, lt); if (k > 0) { const sw = Math.sin(t * 2.3) * 0.5, [a, b] = one(29.55 + Math.sin(sw) * 0.05, Z + 0.3, 0); vBB('cub3', a, b, { y: Y + 0.14 + 0.08 * k, s: 0.72, rot: -0.78 + sw, e: 1 }); vGlow(a, Y + 0.4, b + 0.05, 0.34, CUBR[3], 0.5 * k); R.isik.push({ p: [29.5, 0.8, Z + 0.4], renk: '#ffe070', guc: 0.8 * k, r: 2 }); } }
      const ak = lt > 6.0; kisi('ant', 26.05, 14.5, 'e', t, { y: Y, ...(ak ? { item: 'cub4', ang: Math.sin(t * 2.3) * 26, lift: 0.34 * ss(6, 6.5, lt) } : {}) }); if (ak) vGlow(...[26.3, 1.25], 14.6, 0.32, CUBR[4], 0.4); const hk = lt > 8.4; kisi('hak', X + 0.1, Z - 1.25, 's', t, { y: Y, ...(hk ? { item: 'cub1', ang: Math.sin(t * 2.3 + 1) * 26, lift: 0.34 * ss(8.4, 8.9, lt) } : {}) });
      tell('*Palyaço kornasını çalar.', 27.3, Z, 0.7, 2.7, lt, C.pal, 1.62); tell('*Mim ışık çubuğunu sallar.', 29.45, Z, 3.3, 5.2, lt, C.mim, 0.95); tell('...Duymuyor.', 26.05, 14.5, 5.35, 6.95, lt, C.ant, 1.66); tell('*Salon sessizce alkışlar.', X, Z - 1.25, 10.6, 13.6, lt, '#ffffff', 1.8); tell('*Palyaço kemeri mime takar.', X, Z, 14.9, 16.9, lt, C.pal, 1.66); tell('*Eldivenini kalbine koyar.', X, Z, 17.7, 20.3, lt, C.pal, 1.66); R.kara = Math.max(R.kara, 1 - sol, ss(20.4, 20.9, lt));
    } },
    bit: { card: ['', ''], K: KES(3.4, [[0, ...KARA]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const RAUNT = [[T0.dovus + 0.3, '1. RAUNT'], [T0.dovus + 16.3, '6. RAUNT'], [T0.dovus + 32.3, '9. RAUNT'], [T0.dovus + 37.7, '11. RAUNT'], [T0.sessiz + 0.2, '12. RAUNT']];
  const kart = ({ t, W, H, txt, yer, g }) => {
    for (const [a, s] of RAUNT) { const d = t - a; if (d > 0 && d < 1.7) txt(s, 0.5, 0.86, 34, '#ffe08a', 900, 'center', ss(0, 0.15, d) * (1 - ss(1.4, 1.7, d))); }
    const l = t - T0.son - 20.9; if (l > 0.3 && l < 6) { const p = yer(30.8, 1.5, 10.1), a = ss(0.3, 0.7, l) * (1 - ss(5.5, 6, l)); if (p) { const x = p[0] / W, y = p[1] / H, c = ss(0, 0.1, a); txt('TEK', x, y - 0.05, 46, '#8a8f98', 900, 'center', a); txt('KİŞİLİK GÖSTERİ', x, y + 0.05, 34, '#ffe08a', 900, 'center', a); const u = ss(1.2, 1.5, l); if (u > 0) { g.save(); g.globalAlpha = a * c; g.strokeStyle = '#ff4a40'; g.lineWidth = H * 0.011; g.beginPath(); g.moveTo(p[0] - H * 0.09, p[1] - H * 0.046); g.lineTo(p[0] - H * 0.09 + H * 0.18 * u, p[1] - H * 0.054); g.stroke(); g.restore(); } const v = ss(1.9, 2.1, l); if (v > 0) txt('İKİ', x + 0.1, y - 0.06, 50, '#ff9ccf', 900, 'center', a * v); } }
    const s = t - T0.bit; if (s > 0) txt('SON RAUNT', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.7, 3.2, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'tarti', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 28, 0.8, 16, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.son + 12.5, kart, nota: RN_SES });
};
