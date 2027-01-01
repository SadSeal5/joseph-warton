'use strict';
/* Seans: ilk görevine çıkan hain asistan, hedefi olan psikologla aynı asansörde mahsur kalır. Öldürmeye gelir, seansa girer; psikolog da ilk görevindedir ve hedefi odur.
   Espri ciddiyetten gelir: kimse şaka yapmaz. Asansör müziği hiç susmaz; yalnız bir kez, panodaki kâğıt okununca kesilir ve "ne hissettiriyor?" sorusuyla kaldığı yerden döner.
   İkinci izleyişte: psikoloğun eli hep çantadadır, panosuna yazdığı seans notu değildir, "Zamanımız var" dediği kendisidir.
   Uzanma: oyunda yatan karakter yatık sprite'tır; terapi koltuğu asansörün halısıdır. Son sahnede yerler değişir.
   Set: elle kurulan üç karoluk kabin ve koridoru (ic: true); kapı, pano, gösterge, poster ve lamba oyundan. Motor: src/film25/motor.js, sprite: tools/extract_seans.py, ses: src/seans/sound.js (süreler ortaktır: SE_S) */
const FILM = async () => {
  const S_ = SE_S, DUR = S_.reduce((a, s) => a + s[1], 0), T0 = {}; { let a = 0; for (const [id, d] of S_) { T0[id] = a; a += d; } }
  // Kabin: x 24..26, z 11..13. Kapı kuzeyde (25, 10), koridor z 5..9. Kameranın durduğu yanın duvarı kaldırılmış kopyalar: kuz, gun, bati, dogu
  const KOR = ['#################', ...Array(5).fill('#...............#'), '########.########'], KAB = ['      #...#      ', '      #...#      ', '      #...#      '], DIP = ['      #####      '], BOS = ' '.repeat(17);
  const kur = (rows) => ({ rgn: [15, 35, 2, 16], ic: true, empty: true, tavan: true, kis: 0.95, hale: 0.5, table: [], boost: [], build: { x: 17, z: 4, floor: 's12', core: [24, 26, 11, 13, 'halı'], alan: [], props: [], rows } });
  const SETS = { tam: kur([...KOR, ...KAB, ...DIP]), kuz: kur([...KOR.map(() => BOS), ...KAB, ...DIP]), gun: kur([...KOR, ...KAB, BOS]) };
  const ITEMS = { silah: { n: 'silah', g: [4, 12], ax: 90, s: 0.56, e: 0.2 }, silahB: { n: 'silahB', g: [4, 12], ax: 90, s: 0.56, e: 0.2 }, kagit: { n: 'kagit', g: [6, 11], ax: 0, s: 0.5, e: 0.3 }, pano: { n: 'pano', g: [6, 15], ax: 0, s: 0.56, e: 0.2 }, mendil: { n: 'mendil', g: [4, 7], ax: 0, s: 0.5, e: 0.3 }, cop: { n: 'it_cop', g: [4, 27], ax: 45, s: 0.48 } };
  const M = await MOTOR25({ assets: SE_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, vBB, vShadow, vGlow, vYuzey, tell, glide, person } = M;
  const RAD = Math.PI / 180, C = { asi: '#ffd27a', psi: '#8fd0ff', guv: '#ff9a8a' };

  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 3, yaw = 180, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 46, roll: (o.roll || 0) * RAD, goz: o.goz }; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d], yana = (x, z, d) => [x + Math.cos(YAW * RAD) * d, z - Math.sin(YAW * RAD) * d];
  const kisi = (who, x, z, dir, t, o = {}) => person({ who, x, z, dir: gor(dir), t, e: 0.16, hat: null, ...o });
  const yatan = (n, x, z, y, { s = 1.12, bas = 1, eg = 40, e = 0.16, tit = 0 } = {}) => {        // sırtüstü: gövde ekran boyunca, kameraya hafif eğik yüzey
    const a = YAW * RAD, k = s / 32, L = 17.6 * k, sx = Math.cos(a) * bas, sz = -Math.sin(a) * bas, ce = Math.cos(eg * RAD), ux = -Math.sin(a) * ce, uz = -Math.cos(a) * ce, uy = Math.sin(eg * RAD);
    const q = (l, px) => { const h = (px - 7) * k; return [x + tit + sx * l + ux * h, y + uy * h, z + sz * l + uz * h]; };
    vShadow(x, z, 0.75, 0.5); vYuzey(n, [q(L, 0), q(L, 32), q(-L, 32), q(-L, 0)], { e });
  };
  const sars = (R, d, k, h = 7) => { if (d >= 0) R.shake = Math.max(R.shake, k * Math.exp(-d * h)); };

  // --- Kabin: ahşap lambri, pirinç çıta, tutamak, posterler, pano ve kapı
  const levha = (a, b, y0, y1, n, o) => vYuzey(n, [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], o);
  const duvar = (a, b, nn) => {                                                // a → b: içeriden bakınca soldan sağa
    const N = 3; for (let i = 0; i < N; i++) { const p = [lerp(a[0], b[0], i / N), lerp(a[1], b[1], i / N)], q = [lerp(a[0], b[0], (i + 1) / N), lerp(a[1], b[1], (i + 1) / N)];
      levha(p, q, 0.05, 0.72, 'ahsap', { n: nn, tint: [0.95, 0.9, 0.86] }); levha([lerp(p[0], q[0], 0.04), lerp(p[1], q[1], 0.04)], [lerp(p[0], q[0], 0.96), lerp(p[1], q[1], 0.96)], 0.82, 1.84, 'px', { n: nn, tint: [0.46, 0.41, 0.35] }); }
    levha(a, b, 0.72, 0.77, 'px', { n: nn, tint: [0.85, 0.64, 0.28], e: 0.08 }); levha(a, b, 0, 0.05, 'px', { n: nn, tint: [0.16, 0.12, 0.1] }); levha(a, b, 1.88, 1.95, 'px', { n: nn, tint: [0.7, 0.52, 0.24] });
  };
  const asili = (n, p, yon, y, w, h, o = {}) => { const [dx, dz] = { s: [-1, 0], e: [0, 1], w: [0, -1], n: [1, 0] }[yon], nn = { s: [0, 0, -1], e: [-1, 0, 0], w: [1, 0, 0], n: [0, 0, 1] }[yon]; levha([p[0] - dx * -w / -2, p[1] - dz * -w / -2], [p[0] + dx * w / 2, p[1] + dz * w / 2], y, y + h, n, { n: nn, ...o }); };
  const KAPI_Z = 10.62, e_ = 0.012;
  const kabin = (set, t, { ac = 0, isik = 1, ok = 1, acil = 0 } = {}) => {
    if (set !== 'gun') duvar([27 - e_, 14 - e_], [24 + e_, 14 - e_], [0, 0, -1]); duvar([24 + e_, 14 - e_], [24 + e_, 11], [1, 0, 0]); duvar([27 - e_, 11], [27 - e_, 14 - e_], [-1, 0, 0]);
    if (set !== 'gun') { asili('po_hang_in_there', [25.5, 13.97], 's', 0.92, 0.62, 0.66, { e: 0.1 }); asili('acil', [25.5, 13.94], 's', 1.68, 0.74, 0.14, { e: acil ? 0.9 : 0, tint: acil ? [1, 1, 1] : [0.35, 0.32, 0.32] }); }
    asili('po_help_others', [24.03, 12.6], 'w', 0.92, 0.6, 0.64, { e: 0.08 }); asili('po_here_for_your_safety', [26.97, 12.6], 'e', 0.92, 0.6, 0.64, { e: 0.08 });
    const L = isik ? 1.5 : 0.04; vYuzey('px', [[25.0, 1.935, 12.2], [26.0, 1.935, 12.2], [26.0, 1.935, 12.8], [25.0, 1.935, 12.8]], { n: [0, -1, 0], tint: isik ? [1, 0.92, 0.72] : [0.2, 0.19, 0.18], e: L });
    if (set !== 'kuz') {
      for (const [x0, x1] of [[24 + e_, 25], [26, 27 - e_]]) { levha([x0, 11 + e_], [x1, 11 + e_], 0.05, 0.72, 'ahsap', { n: [0, 0, 1], tint: [0.95, 0.9, 0.86] }); levha([x0, 11 + e_], [x1, 11 + e_], 0.72, 0.77, 'px', { n: [0, 0, 1], tint: [0.85, 0.64, 0.28] }); levha([x0, 11 + e_], [x1, 11 + e_], 0.82, 1.84, 'px', { n: [0, 0, 1], tint: [0.46, 0.41, 0.35] }); }
      for (const [z, n] of [[11 + e_ / 2, 1], [10 - e_, -1]]) levha(n > 0 ? [25, z] : [26, z], n > 0 ? [26, z] : [25, z], 1.2, 1.95, 'px', { n: [0, 0, n], tint: [0.4, 0.36, 0.32] });
      const k = ac <= 0 ? 0 : ac >= 1 ? 9 : 1 + Math.min(5, Math.floor(ac * 6)); levha([25, KAPI_Z], [26, KAPI_Z], 0, 1.2, 'akapi' + k, { n: [0, 0, 1], e: 0.05 }); levha([26, KAPI_Z - 0.03], [25, KAPI_Z - 0.03], 0, 1.2, 'akapi' + k, { n: [0, 0, -1], e: 0.05 });
      asili('gosterge', [25.5, 11.03], 'n', 1.36, 0.52, 0.36, { e: 0.1 }); if (ok) asili(ok > 0 ? 'okY' : 'okA', [25.5, 11.045], 'n', 1.47, 0.16, 0.18, { e: 1.2 });
      asili('panel', [26.5, 11.03], 'n', 0.86, 0.34, 0.5, { e: isik ? 0.4 : 0.1 });
      // Koridor: kapının ardı boş kalmaz
      vBB('bitki16', 23.4, 5.7, { s: 1.1, e: 0.08 }); vBB('otomat', 27.6, 5.75, { s: 1.15, e: 0.4 }); vShadow(27.6, 5.8, 0.45, 0.5); vShadow(23.4, 5.8, 0.4, 0.5); asili('w_nt', [25.5, 5.03], 'n', 0.72, 0.8, 0.66, { e: 0.15 }); asili('tup', [25.5, 5.04], 'n', 1.56, 0.8, 0.14, { e: 1.3 }); asili('w_saat', [24.45, 5.03], 'n', 1.02, 0.34, 0.36, { e: 0.1 });
    }
  };
  // --- Işık: sakin (sarı lamba), karanlık, kirmizi (acil lamba), seans (kısık kehribar), kapıdan koridor ışığı
  const taban = (R, amb, oz = 0.32, hr = 0.04) => { R.harita = hr; R.oz = oz; R.taban = 0.3; R.amb = amb; };
  const on = (x = 25.5, y = 1.0) => ({ p: [x, 1.25, 9.6], hedef: [x, y, 12.6], aci: 46, yum: 0.7, r: 6 });
  const sakin = (R, k = 1) => { taban(R, [0.3, 0.27, 0.23].map((v) => v * (0.3 + 0.7 * k)), 0.38); R.isik.push({ p: [25.5, 1.9, 12.4], hedef: [25.5, 0, 12.45], aci: 66, yum: 0.6, renk: '#ffe0ae', guc: 2.5 * k, r: 5, golge: 1, huzme: 0.16 * k }, { ...on(), renk: '#ffe8cc', guc: 1.9 * k }); };
  const kirmizi = (R, t, k = 1) => { const v = 0.86 + 0.14 * Math.sin(t * 2.4); taban(R, [0.14, 0.055, 0.06], 0.34); R.isik.push({ p: [25.5, 1.72, 13.6], hedef: [25.5, 0.2, 11.9], aci: 64, yum: 0.6, renk: '#ff3626', guc: 2.6 * v * k, r: 5, golge: 1, huzme: 0.34 * v }, { ...on(), renk: '#ff9f86', guc: 1.8 * k }, { p: [26.8, 1.1, 11.4], renk: '#4a66ff', guc: 0.35, r: 2.6 }); };
  const seans = (R, t, k = 1) => { taban(R, [0.17, 0.135, 0.125], 0.38); R.isik.push({ p: [25.8, 1.88, 12.6], hedef: [25.5, 0.2, 12.1], aci: 50, yum: 0.6, renk: '#ffb468', guc: 2.5 * k, r: 4.6, golge: 1, huzme: 0.36 }, { ...on(25.5, 0.6), renk: '#ffd0a8', guc: 1.5 * k }, { p: [24.1, 1.35, 11.7], hedef: [24.75, 0.95, 13.3], aci: 40, yum: 0.7, renk: '#ffd9b0', guc: 1.7 * k, r: 3.2 }, { p: [25.5, 1.7, 13.7], renk: '#ff4030', guc: 0.5, r: 2.4 }); };
  const koridor = (R, k, ic = 0) => { if (k > 0) R.isik.push({ p: [25.5, 1.55, 6.4], hedef: [25.5, 0.5, 12.4], aci: 30, yum: 0.4, renk: '#e4eeff', guc: (ic ? 1.6 : 5) * k, r: 9, golge: 1, huzme: (ic ? 0.1 : 0.4) * k }, { p: [25.5, 1.8, 7.2], renk: '#dfeaff', guc: ic ? 0.35 : 1.5, r: 5 }); };
  const CANTA = (x, z, y = 0.02, o = {}) => { if (!y || y < 0.1) vShadow(x, z, 0.28, 0.45); vBB('canta', x, z, { y, s: 0.66, e: 0.14, ...o }); };
  // Yere yatık eşya: w × h karo, a radyan döner
  const yerde = (n, x, z, w, h, a = 0, o = {}) => { const c = Math.cos(a), d = Math.sin(a), q = (i, j) => [x + (i * w * c - j * h * d) / 2, 0.025, z + (i * w * d + j * h * c) / 2]; vYuzey(n, [q(1, 1), q(-1, 1), q(-1, -1), q(1, -1)], { e: 0.2, n: [0, 1, 0], ...o }); };
  const elde = (x, z, dir, y = 0.2, sal = 0) => { const d = gor(dir), [a, b] = one(...yana(x, z, d === 'e' ? 0.06 : d === 'w' ? -0.06 : d === 's' ? -0.25 : 0.25), 0.05); CANTA(a + sal, b, y); };
  const yas = (x, z, y, t, k, yn = 0) => { if (k > 0) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, [a, b] = one(...yana(x, z, yn ? yn * (0.13 + (i % 2) * 0.03) : i % 2 ? 0.07 : -0.06), 0.07); vBB('px', a, b, { y: y - u * u * 0.5, s: 0.16, tint: [0.55, 0.8, 1], e: 0.7, a: 0.9 * k * (1 - u), alpha: true }); } };
  const ter = (x, z, y, t, k) => { if (k > 0) { const u = (t * 0.55) % 1, [a, b] = one(...yana(x, z, 0.13), 0.07); vBB('px', a, b, { y: y - u * u * 0.3, s: 0.15, tint: [0.7, 0.9, 1], e: 0.6, a: 0.8 * k * (1 - u), alpha: true }); } };

  const A = [24.85, 12.5], P = [26.15, 12.5];                                  // kuzeyden bakışta asistan sağda, psikolog solda
  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const iki = (d0, d1, y = 0.8, eg = 3) => (u, R) => cam(R, 25.5, y, 12.5, lerp(d0, d1, u), eg, 180);
  const tekA = (d0, d1, yw = 218, dy = 0) => (u, R) => cam(R, A[0], 0.96 + dy, A[1], lerp(d0, d1, u), 0, yw), tekP = (d0, d1, yw = 142, dy = 0) => (u, R) => cam(R, P[0], 0.96 + dy, P[1], lerp(d0, d1, u), 0, yw);
  const KART = (u, R) => { cam(R, 25.5, 0.9, 12.5, 2, 0, 180, { goz: 1 }); R.kara = 1; };

  const SC = {
    /* 1 — Kapı: bir hedef, bir kabin, hiç susmayan müzik */
    kapi: { card: ['ASANSÖR · 11.52', 'SEANS'], K: KES(18, [
      [0, 'kuz', iki(3.3, 3.0, 0.84)],
      [3.4, 'kuz', KART],
      [7.0, 'gun', (u, R) => cam(R, 25.5, 0.86, 11.9, lerp(3.2, 3.0, u), 4, 0)],
      [11.4, 'kuz', iki(3.1, 2.85, 0.84)],
    ]), ciz(lt, t, R, s, set) {
      const ac = ss(7.9, 8.5, lt) * (1 - ss(11.0, 11.6, lt)), g = lt > 16.5; kabin(set, t, { ac, isik: !g, ok: lt < 7.6 || (lt > 11.6 && !g) ? 1 : 0, acil: lt > 17.3 });
      if (!g) sakin(R, lt > 16.0 ? (Math.floor(lt * 20) % 2 ? 1 : 0.35) : 1); else if (lt < 17.3) taban(R, [0.03, 0.03, 0.045], 0.12); else kirmizi(R, t, ss(17.3, 17.6, lt));
      if (set === 'gun') koridor(R, ac);
      const ps = glide(lt, [[7.0, 25.5, 8.9, 's'], [8.5, 25.5, 8.9, 's'], [10.1, 25.5, 11.5, 's'], [11.0, P[0], P[1], 's'], [11.4, P[0], P[1], 'n']]), A0 = lt < 7.9 ? 'n' : lt < 9.4 ? 'n' : lt < 11.4 ? 'e' : 'n';
      const k = lt < 7.4; kisi('asi', A[0], A[1], A0, t, { shake: k ? 0.004 : lt > 14.2 && !g ? 0.006 : 0, ...(k ? { item: 'kagit', ang: 6, lift: 0.14, thrust: 0.05 } : lt > 14.9 && !g ? { lift: 0 } : {}) });
      if (lt > 7.5) { kisi('psi', ps.x, ps.z, ps.dir, t, { item: 'pano', ang: 4 }); elde(ps.x, ps.z, ps.dir); }
      if (set === 'gun' && lt < 10.5) kisi('mely', lerp(20, 31, (lt - 7) / 3.6), 7.3, 'e', t);
      ter(A[0], A[1], 1.1, t, lt > 13.5 && !g ? 1 : 0);
      sars(R, lt - 16.5, 0.16, 5);
      tell('Kaçıncı kat?', P[0], P[1], 11.9, 13.2, lt, C.psi, 1.48); tell('Fark etmez.', A[0], A[1], 13.9, 15.2, lt, C.asi, 1.48);
    } },

    /* 2 — Silah: ilk mi? */
    silah: { card: ['', ''], K: KES(24.6, [
      [0, 'kuz', iki(2.9, 2.7, 0.84)],
      [2.0, 'kuz', tekA(1.7, 1.5)],
      [4.3, 'kuz', tekP(1.9, 1.7)],
      [7.4, 'kuz', tekA(1.5, 1.35)],
      [9.5, 'kuz', tekP(1.55, 1.4)],
      [11.9, 'kuz', (u, R) => cam(R, A[0] + 0.36, 0.64, A[1], lerp(0.95, 0.82, u), 4, 192)],
      [15.3, 'kuz', (u, R) => cam(R, 25.5, 0.62, 12.4, lerp(2.7, 2.5, u), 7, 180)],
      [19.9, 'kuz', tekP(1.7, 1.5)],
      [22.5, 'kuz', tekA(1.5, 1.4)],
    ]), ciz(lt, t, R, s, set) {
      kabin(set, t, { isik: 0, acil: 1, ok: 0 }); kirmizi(R, t);
      const cek = ss(1.2, 1.55, lt), ind = ss(13.6, 14.6, lt), dus = lt - 14.55, tr = lt < 11.9 ? 0.008 : 0.016, bos = dus > 0;
      const gun = lt > 1.2 ? { item: bos ? 'silahB' : 'silah', ang: lerp(lerp(150, 92, cek), 128, ind) + Math.sin(t * 31) * (1.5 + 2.5 * (lt > 11.9)), thrust: 0.1 * cek * (1 - 0.6 * ind), lift: 0.1 * cek * (1 - ind) } : {};
      kisi('asi', A[0], A[1], lt < 0.9 ? 'n' : 'e', t, { shake: tr, ...gun }); ter(A[0], A[1], 1.1, t, 1);
      const yaz = lt > 4.5 && lt < 6.0; kisi('psi', P[0], P[1], lt < 1.7 ? 'n' : 'w', t, { item: 'pano', ang: yaz ? 4 + Math.sin(t * 22) * 3 : 4, lift: yaz ? 0.05 : 0 }); elde(P[0], P[1], lt < 1.7 ? 'n' : 'w', 0.2, lt > 4.3 && lt < 7.4 ? Math.sin(t * 40) * 0.006 : 0);
      if (bos) { const y = Math.max(0.03, 0.5 - dus * dus * 3.2), x = lerp(25.22, 25.5, clamp(dus / 0.5)); if (y > 0.04) vBB('sarjor', x, 12.15, { y, s: 0.3, rot: dus * 9, e: 0.3 }); else { vShadow(x, 12.15, 0.12, 0.5); yerde('sarjor', x, 12.15, 0.17, 0.28, 1.2, { e: 0.8 }); } }
      if (lt > 11.9 && lt < 15.3) R.isik.push({ p: [25.3, 1.1, 11.6], hedef: [25.2, 0.6, 12.5], aci: 40, renk: '#ffd0b8', guc: 0.9, r: 2 });
      tell('Kıpırdama.', A[0], A[1], 2.3, 3.9, lt, C.asi, 1.44); tell('İlk mi?', P[0], P[1], 6.0, 7.3, lt, C.psi, 1.44); tell('...Ne ilk mi?', A[0], A[1], 7.8, 9.3, lt, C.asi, 1.42); tell('Emniyeti takılı.', P[0], P[1], 10.0, 11.8, lt, C.psi, 1.42);
      tell('Acele etme.', P[0], P[1], 16.5, 17.9, lt, C.psi, 1.46); tell('Zamanımız var.', P[0], P[1], 18.1, 19.7, lt, C.psi, 1.46); tell('Uzanmak ister misin?', P[0], P[1], 20.3, 22.3, lt, C.psi, 1.42); tell('...', A[0], A[1], 23.0, 24.4, lt, C.asi, 1.42);
    } },

    /* 3 — Seans: halıda uzanan katil, başında not tutan doktor */
    seans: { card: ['', ''], K: KES(28.6, [
      [0, 'kuz', (u, R) => cam(R, 25.5, 0.66, 12.4, lerp(2.75, 2.55, u), 9, 180)],
      [3.5, 'kuz', (u, R) => cam(R, 24.75, 1.0, 13.3, lerp(1.65, 1.5, u), -1, 198)],
      [5.6, 'kuz', (u, R) => cam(R, 25.95, 0.36, 12.1, lerp(1.4, 1.25, u), 24, 180)],
      [8.6, 'kuz', (u, R) => cam(R, 24.75, 1.0, 13.3, lerp(1.45, 1.3, u), -1, 198)],
      [11.3, 'kuz', (u, R) => cam(R, 26.0, 0.36, 12.1, lerp(1.35, 0.8, u), 26, 180)],
      [17.5, 'kuz', (u, R) => cam(R, 25.4, 0.66, 12.5, lerp(2.5, 2.3, u), 8, 180)],
      [23.4, 'kuz', (u, R) => cam(R, 25.95, 0.36, 12.1, lerp(1.4, 1.3, u), 24, 180)],
      [25.7, 'kuz', (u, R) => cam(R, 24.75, 1.0, 13.3, lerp(1.35, 1.1, u), -1, 198)],
    ]), ciz(lt, t, R, s, set) {
      kabin(set, t, { isik: 0, acil: 1, ok: 0 }); seans(R, t);
      const YX = 25.72, YZ = 12.05, D = [24.75, 13.3], al = ss(17.9, 18.7, lt) * (1 - ss(21.0, 21.3, lt)), men = lt > 21.4 && lt < 23.6;
      yatan('asi_s0', YX, YZ, 0.03, { bas: -1 }); vBB('silahB', YX - 0.02, YZ - 0.12, { y: 0.26, s: 0.42, e: 0.2, rot: 0.12, alpha: true });
      const yaz = (lt > 2.4 && lt < 3.5) || (lt > 7.2 && lt < 8.6) || (lt > 13 && lt < 15);
      const tit = lt > 18.6 && lt < 21 ? Math.sin(t * 46) * 0.012 : 0;
      kisi('psi', D[0], D[1], men ? 'e' : 'n', t, { shake: lt > 18.6 && lt < 21 ? 0.008 : 0, ...(men ? { item: 'mendil', ang: 80, thrust: 0.16 * ss(21.4, 21.8, lt), lift: 0.05 } : al < 0.2 ? { item: 'pano', ang: 4 + (yaz ? Math.sin(t * 22) * 3 : 0), lift: 0.05 } : {}) });
      const B = [24.3, 12.85]; if (al > 0.02) CANTA(lerp(B[0], 24.76, al) + tit, lerp(B[1], 13.2, al), 0.03 + 0.42 * al); else CANTA(B[0], B[1]);
      if (al > 0.2 || men) yerde('pano', 24.3, 13.1, 0.26, 0.34, 0.3);
      ter(D[0], D[1], 1.1, t, lt > 18.4 && lt < 21.2 ? 1 : lt > 25.7 ? 0.8 : 0);
      tell('Herkes ilk seferinde yapıyormuş.', YX, YZ, 0.9, 3.2, lt, C.asi, 0.86); tell('Herkes kim?', D[0], D[1], 3.9, 5.3, lt, C.psi, 1.42); tell('...Broşürde yazıyordu.', YX + 0.3, YZ, 6.1, 8.2, lt, C.asi, 0.68); tell('Peki sen ne istiyorsun?', D[0], D[1], 9.0, 11.0, lt, C.psi, 1.42);
      tell('Bunu bana hiç sormadılar.', YX + 0.36, YZ, 15.0, 17.2, lt, C.asi, 0.6); tell('Mendil?', D[0], D[1], 21.9, 23.2, lt, C.psi, 1.46); tell('Sen hep böyle sakin misin?', YX + 0.3, YZ, 23.7, 25.5, lt, C.asi, 0.68); tell('...Mesleğim.', D[0], D[1], 26.6, 28.3, lt, C.psi, 1.42);
    } },

    /* 4 — Kâğıt: müzik ilk kez susar */
    kagit: { card: ['', ''], K: KES(28.4, [
      [0, 'kuz', iki(2.6, 2.45, 0.8, 4)],
      [3.9, 'kuz', tekA(1.5, 1.3)],
      [6.8, 'kuz', tekP(1.5, 1.2)],
      [9.6, 'kuz', (u, R) => cam(R, 25.75, 0.16, 12.1, lerp(1.35, 1.1, u), 30, 180)],
      [11.6, 'kuz', KART],
      [17.6, 'kuz', iki(3.3, 3.2, 0.72, 4)],
      [20.0, 'kuz', tekA(1.5, 1.4)],
      [22.6, 'kuz', tekP(1.45, 1.15)],
    ]), ciz(lt, t, R, s, set) {
      kabin(set, t, { isik: 0, acil: 1, ok: 0 }); seans(R, t, lt > 11.6 ? 0.9 : 1);
      const yr = lt > 2.5, dus = lt - 8.6;
      kisi('asi', A[0], A[1], 'e', t, yr ? {} : { item: 'kagit', ang: 8, lift: 0.14, thrust: 0.05 });
      if (yr) for (let i = 0; i < 2; i++) { const d = lt - 2.5 - i * 0.12, y = Math.max(0.03, 0.66 - d * 0.34), x = A[0] + 0.2 + (i ? 0.18 : -0.08) + Math.sin(d * 4 + i * 2) * 0.09 * (y > 0.04 ? 1 : 0); if (y > 0.04) vBB('yarim' + i, x, A[1] - 0.3, { y, s: 0.5, rot: Math.sin(d * 4 + i) * 0.7, e: 0.3 }); else yerde('yarim' + i, x, A[1] - 0.3, 0.1, 0.24, i ? 0.9 : -0.5); }
      const tut = dus < 0, tk = lt > 7.6 ? 0.008 : 0; kisi('psi', P[0], P[1], 'w', t, { shake: lt > 22.6 ? 0.012 : tk, ...(tut ? { item: 'pano', ang: 4 + Math.sin(t * 34) * (tk ? 2.5 : 0) } : {}) }); CANTA(P[0] + 0.35, P[1] + 0.35);
      if (!tut) { const y = Math.max(0.03, 0.55 - dus * dus * 3); if (y > 0.04) vBB('pano', lerp(25.95, 25.75, clamp(dus / 0.4)), 12.1, { y, s: 0.6, rot: dus * 5, e: 0.25 }); else { vShadow(25.75, 12.1, 0.24, 0.5); yerde('pano', 25.75, 12.1, 0.3, 0.4, 0.3); } }
      yerde('silahB', 25.3, 13.1, 0.36, 0.28, 0.4);
      ter(P[0], P[1], 1.1, t, lt > 7 && lt < 18 ? 1 : 0); yas(P[0], P[1], 0.96, t, ss(22.8, 24, lt), 1); sars(R, dus - 0.4, 0.05);
      tell('Yapamam.', A[0], A[1], 0.9, 2.3, lt, C.asi, 1.46); tell('Sen beni dinleyen ilk insansın.', A[0], A[1], 4.3, 6.6, lt, C.asi, 1.42);
      tell('...Senin de mi ilk?', A[0], A[1], 20.4, 22.4, lt, C.asi, 1.42); tell('Çantayı açamadım.', P[0], P[1], 24.4, 26.8, lt, C.psi, 1.42);
    } },

    /* 5 — Yerler değişir; kapı açılır */
    son: { card: ['', ''], K: KES(31.4, [
      [0, 'kuz', (u, R) => cam(R, 25.5, 0.66, 12.4, lerp(2.8, 2.5, u), 9, 180)],
      [4.6, 'kuz', (u, R) => cam(R, 25.08, 0.1, 11.85, lerp(1.45, 1.2, u), 32, 180)],
      [8.0, 'kuz', (u, R) => cam(R, 24.75, 1.0, 13.3, lerp(1.5, 1.35, u), -1, 198)],
      [10.4, 'kuz', (u, R) => cam(R, 25.5, 0.7, 12.4, lerp(2.5, 2.6, u), 8, 180)],
      [12.6, 'gun', (u, R) => cam(R, 25.5, 0.8, 11.6, lerp(3.0, 2.7, u), 5, 0)],
      [15.6, 'tam', (u, R) => cam(R, 25.62, 0.66, 10.9, lerp(3.3, 2.9, u), 5, 180)],
      [22.9, 'tam', (u, R) => cam(R, 25.5, 0.86, 9.0, lerp(2.5, 2.1, u), 2, 148)],
    ]), ciz(lt, t, R, s, set) {
      const ac = ss(12.9, 13.6, lt) * (1 - ss(20.2, 21.6, lt)), isik = lt > 10.9, yan = lt > 10.9 && lt < 11.5 ? (Math.floor(lt * 22) % 2 ? 1 : 0.3) : 1;
      kabin(set, t, { ac, isik, acil: !isik, ok: isik ? 1 : 0 }); if (isik) sakin(R, yan); else seans(R, t); koridor(R, set === 'kuz' ? 0 : Math.max(ac, set === 'tam' ? 0.25 : 0), set === 'tam');
      const YX = 25.72, YZ = 12.05, D = set === 'tam' ? [25.28, 13.15] : [24.75, 13.3];
      yatan('psi_s0', YX, YZ, 0.03, { bas: -1, tit: lt < 3.5 ? Math.sin(t * 40) * 0.006 : 0 });
      const yaz = lt > 3.9 && lt < 4.6 || lt > 9.9 && lt < 10.9; kisi('asi', D[0], D[1], 'n', t, { item: 'pano', ang: 4 + (yaz ? Math.sin(t * 22) * 3 : 0), lift: 0.05 });
      const a = lt - 5.5, acik = a > 0; if (a < 0.12) CANTA(24.72, 11.95, 0.02, { rot: 0.5 * ss(0, 0.12, a) }); else { vShadow(24.72, 11.9, 0.4, 0.5); yerde('canta', 24.72, 11.9, 0.5, 0.42, 0.25); } if (acik) { const u = ss(0.15, 0.55, a); const gx = lerp(24.8, 25.2, u); if (u < 1) vBB('silah', gx, 11.7, { y: 0.03 + 0.16 * Math.sin(u * Math.PI), s: 0.5, rot: 0.2 - u * 0.5, e: 0.25 }); else { vShadow(gx, 11.6, 0.2, 0.4); yerde('silah', gx, 11.62, 0.44, 0.34, 0.25, { e: 0.35 }); } }
      yerde('silahB', 26.35, 11.6, 0.36, 0.28, 0.4); yerde('yarim0', 26.0, 11.45, 0.1, 0.24, -0.5); yerde('yarim1', 25.8, 11.5, 0.1, 0.24, 0.9);
      if (set !== 'kuz') { const el = ss(19.5, 19.9, lt) * (1 - ss(20.8, 21.2, lt)); kisi('guv', set === 'tam' && lt < 22.9 ? 26.3 : 25.5, set === 'tam' && lt > 22.9 ? 9.0 : 8.9, lt > 24.2 && lt < 26.4 ? 'n' : 's', t, { hat: 0, item: 'cop', ang: lerp(60, 20, ss(16.6, 17.6, lt)), lift: 0.05 * el }); }
      if (set === 'tam') R.isik.push({ p: [25.5, 1.8, 7.2], hedef: [25.5, 0, 7.6], aci: 60, renk: '#e8f0ff', guc: 0.9, r: 4 }, { p: [26.9, 1.3, 7.3], hedef: [25.5, 0.95, 9], aci: 40, renk: '#ffe6cc', guc: lt > 22.9 ? 1.6 : 0.3, r: 4 });
      tell('Peki bu sana ne hissettiriyor?', D[0], D[1], 1.2, 3.6, lt, C.asi, 1.46); tell('Seninki de takılı.', D[0], D[1], 8.3, 10.1, lt, C.asi, 1.42);
      if (lt > 15.6 && lt < 22) { tell('Seanstayız.', 25.28, 13.15, 17.6, 19.3, lt, C.asi, 1.36); tell('Seanstayız.', 25.95, 12.05, 17.6, 19.3, lt, C.psi, 0.5); }
      tell('...Perşembe boş mu?', 25.5, 9, 27.2, 29.6, lt, C.guv, 1.48);
    } },
    bit: { card: ['', ''], K: KES(3.6, [[0, 'kuz', KART]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [i, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, i, set); }; }

  const kart = ({ t, g, u, W, H, txt }) => {
    const kagit = (w, h, pano) => { g.save(); g.translate(0.5 * W, 0.5 * H); if (pano) { g.fillStyle = '#5a3d26'; g.fillRect(-(w / 2 + 26) * u, -(h / 2 + 34) * u, (w + 52) * u, (h + 60) * u); g.fillStyle = '#b9bec8'; g.fillRect(-70 * u, -(h / 2 + 46) * u, 140 * u, 34 * u); } g.fillStyle = '#e9e6da'; g.fillRect(-w * u / 2, -h * u / 2, w * u, h * u); g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(-w * u / 2, h * u / 2 - 8 * u, w * u, 8 * u); g.restore(); };
    const mur = (s, x, y, sz, r, al = 'left', f = "700 @ 'Courier New',monospace") => { g.save(); g.font = f.replace('@', sz * u + 'px'); g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = r; g.fillText(s, x * W, y * H); g.restore(); };
    const gorev = (n, hedef) => { mur('SENDİKA · İLK GÖREV', 0.5, 0.27, 24, '#a01c1c', 'center'); mur(hedef, 0.5, 0.4, 30, '#23262e', 'center'); mur('YER: ASANSÖR', 0.5, 0.48, 22, '#23262e', 'center'); mur('Not: Heyecanlanma.', 0.5, 0.56, 22, '#1f3f8a', 'center'); };
    const a = t - T0.kapi - 3.4; if (a > 0 && a < 3.6) { kagit(560, 420); gorev(a, 'HEDEF: PSİKOLOG'); }
    const b = t - T0.kagit - 11.6; if (b > 0 && b < 6) { kagit(600, 470, 1); gorev(b, 'HEDEF: ASİSTAN'); for (let i = 0; i < 4; i++) { const q = cev('yapabilirim yapabilirim yapabilirim'); mur(q, 0.5 + (i % 2) * 0.006, 0.645 + i * 0.05, 19, '#4a4f5c', 'center', "italic 700 @ Georgia,serif"); } }
    const s = t - T0.bit; if (s > 0) txt('SEANS', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.9, 3.4, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'kapi', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 25.5, 0.8, 12.5, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.silah + 3.1, kart, nota: SE_SES });
};
