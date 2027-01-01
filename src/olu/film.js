'use strict';
/* Ölüler Kanalı: ölenler hayalet olup vardiyayı bir tribünden maç gibi anlatır. Aşağıda acemi hain Tuna, stajyer doktor Ece'yi bir türlü öldüremez; kazara öldürünce tribün susar.
   Hayaletlerin tek gücü oyundaki gibi ışıkları titretmektir (observer.dm :: boo): bütün tribün ışıkları yakıp Tuna'ya yol gösterir, Ece döner ve herkesi diriltir.
   İpucu: dolabın üstündeki lamba Nermin konuştukça titrer (OK_TIT); cesedi üç vardiyadır o dolaptadır.
   Hayalet, kişinin kendi sprite'ının yarı saydam hâlidir (hay). Motor: src/film25/motor.js, sprite: tools/extract_olu.py, ses ve ortak süreler: src/olu/sound.js */
const FILM = async () => {
  const S_ = OK_S, T0 = OK_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  // trb: uzayda yüzen tribün (zemini sahnede çizilir); rev: revir, kapısının ardında lambalı koridor
  const kur = (x, z, floor, rows, o = {}) => ({ rgn: [x - 8, x + rows[0].length + 8, z - 8, z + rows.length + 8], ic: true, empty: true, kis: 0.95, hale: 0.5, table: [], boost: [], build: { x, z, floor, core: [0, 0, 0, 0, floor], alan: [], props: [], rows }, ...o });
  const SETS = {
    trb: kur(20, 6, 's12', Array(12).fill(' '.repeat(16)), { tavan: false, hale: 0.7 }),
    rev: kur(20, 6, 's88', ['###############', '#.............#', '#.............#', '####.##########', ...Array(6).fill('#.............#'), ' '.repeat(15)], { tavan: true, kapiUstu: [[24, 9]] }),
  };
  SETS.rev.build.alan = [[21, 33, 7, 8, 's12']];
  const ITEMS = { kahve: { n: 'kahve', g: [5, 9], ax: 0, s: 0.45, e: 0.2 }, pano: { n: 'pano', g: [6, 15], ax: 0, s: 0.56, e: 0.2 }, silah: { n: 'silah', g: [4, 9], ax: 90, s: 0.62, e: 0.35 }, silahT: { n: 'silah', g: [4, 9], ax: -90, s: 0.62, e: 0.35 }, sok: { n: 'sok', g: [15, 4], ax: 0, s: 0.48, e: 0.35 }, kasik: { n: 'kasik', g: [6, 14], ax: 0, s: 0.6, e: 0.3 }, mik: { n: 'mik', g: [5, 20], ax: 0, s: 0.6, e: 0.25 } };
  const M = await MOTOR25({ assets: OK_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide } = M;
  const RAD = Math.PI / 180, C = { riz: '#ffcf7a', ner: '#8ff0d8', ece: '#9fd0ff', tun: '#ff9c8a', kap: '#ffe08a', hep: '#ffffff' }, AD = { riz: 'RIZA', ner: 'NERMİN', ece: 'ECE' };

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
  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const K = (set, x, y, z, d0, d1, eg = 4, y0 = 0, y1 = y0, o) => [set, (u, R) => cam(R, x, y, z, lerp(d0, d1, u), eg, lerp(y0, y1, u), o)];
  const de = (w, s, x, z, a, b, lt, y = 1.5) => tell(s, x, z, a, b, lt, C[w], y);
  const yatan = (n, x, z, y = 0.03, bas = 1, e = 0.2) => { const L = 0.56, q = (l, w) => [x + bas * l, y + 0.015, z + w * bas]; golge(x, z, y, 0.6, 0.55); vYuzey(n, [q(L, -L), q(L, L), q(-L, L), q(-L, -L)], { e, n: [0, 1, 0] }); };
  const say = (L, t, s = 0.3) => L.reduce((a, q) => Math.max(a, t >= q && t < q + 2 * s ? Math.sin((t - q) / (2 * s) * Math.PI) : 0), 0);

  // --- Tribün: üç basamak, sandalyeler, spiker masası, skor tabelası
  const TX = 28, TY = 0.1, BAS = (j) => [12.3 - j * 1.15, TY + 0.38 * j], KOL = (i) => TX + (i - 2.5) * 1.1;
  const OTUR = [[0, 0], [0, 1], [0, 3], [0, 4], [1, 0], [1, 2], [1, 3], [1, 5], [2, 1], [2, 4]];        // olu0..9: [sıra, sütun]; kalan koltuklar boştur
  const RZ = [27.35, 14.1], NZ = [28.65, 14.1], EZ = [25.5, 14.0];
  const HT = [0.66, 0.8, 1.06];
  const hay = (who, x, z, dir, o = {}) => {                                     // hayalet: yarı saydam, soğuk ışıklı; u: çözülme 0..1
    const u = o.u || 0, a = (o.a ?? 0.74) * (1 - ss(0.3, 1, u)), y = (o.y ?? TY) + 0.5 * u * u; if (a <= 0.01) return; const pr = Math.sin(clamp(u) * Math.PI) + (o.par || 0) * 0.5;
    const [gx, gz] = one(x, z, -0.05); vGlow(gx, y + 0.62, gz, 0.62, [0.35, 0.62, 1], 0.2 * a + 0.15 * pr); vBB(`${who}_${gor(dir)}0`, x + (o.shake ? Math.sin((o.t || 0) * 40 + x) * o.shake : 0), z, { y, s: 1.12, a, alpha: true, e: 0.5, tint: HT.map((v) => v * (1 + pr * 0.25)), rot: o.rot });
    if (u > 0) for (let i = 0; i < 12; i++) { const q = clamp(u * 1.3 - hash(i, 2) * 0.3); if (q > 0 && q < 1) vGlow(x + (hash(i, 3) - 0.5) * 0.6, y + hash(i, 4) * 1.1 + q * 0.9, z + 0.05, 0.05, [0.75, 0.92, 1], 0.9 * (1 - q)); }
  };
  const tabela = (s, o) => String(s).padStart(2, '0').split('').forEach((c, i) => levha([o + i * 0.44, 9.36], [o + 0.42 + i * 0.44, 9.36], 2.97, 3.55, 'r' + c, { n: [0, 0, 1], e: 1 }));
  const MASA = (o = {}) => {
    kutu(TX, TY, 14.75, 2.9, 0.52, 0.42, [0.2, 0.27, 0.42]); if (!o.kap) levha([TX - 1.3, 14.97], [TX + 1.3, 14.97], TY + 0.1, TY + 0.14, 'px', { n: [0, 0, 1], tint: [0.45, 0.75, 1], e: 0.9 });
    for (const [x, k] of [[RZ[0], 'r'], [NZ[0], 'n']]) { const sw = k === 'n' && o.sal ? Math.sin((o.t || 0) * 5) * 0.3 * o.sal : 0, yat = k === 'n' ? o.yat || 0 : 0; vBB('mik', x + 0.42 + yat * 0.05, 14.76, { y: TY + 0.52 - yat * 0.1, s: 0.34, rot: sw + yat * 1.5, e: 0.25 }); }
  };
  const IST = [[0, 0, 3.2, 3.2, 1.3], [-3.3, 0, 3, 1.4, 0.8], [3.3, 0, 3, 1.4, 0.8], [0, -3, 1.4, 2.6, 0.8], [0, 3.2, 1.4, 3, 0.8], [-6, 0, 2.3, 3, 1.1], [6, 0, 2.3, 3, 1.1], [-6, -3, 1.8, 2.6, 0.7], [6, -3, 1.8, 2.6, 0.7], [-2.7, -3.4, 2.4, 1.7, 0.9], [2.7, -3.4, 2.4, 1.7, 0.9], [-3.1, 3.4, 2.5, 2, 0.9], [3.1, 3.4, 2.5, 2, 0.9]];
  const istasyon = (k) => IST.forEach(([x, z, w, d, h], i) => {                 // aşağıdaki istasyon: pencereleri k ile soldan sağa yanar
    const X = TX + x, Z = 27 + z, Y = -4.6; kutu(X, Y, Z, w, h, d, [0.2, 0.22, 0.28], 0.08); kutu(X, Y + h, Z, w * 0.55, 0.16, d * 0.55, [0.26, 0.29, 0.36], 0.08);
    const n = Math.round(w / 0.5); for (let j = 0; j < n; j++) for (const s of [0, 1]) { const a = X - w / 2 + (j + 0.3) * w / n, u = clamp(k * 1.35 - (6.9 - x - (j + 0.5) * w / n + w / 2) / 14 * 1.1, 0, 1), q = 0.13 + 0.87 * ss(0, 0.2, u), c = [1 * q, 0.84 * q, 0.55 * q]; if (s) vYuzey('px', [[a, Y + h + 0.01, Z - d / 2 + 0.12], [a + 0.24, Y + h + 0.01, Z - d / 2 + 0.12], [a + 0.24, Y + h + 0.01, Z - d / 2 + 0.3], [a, Y + h + 0.01, Z - d / 2 + 0.3]], { n: [0, 1, 0], tint: c, e: 1 }); else levha([a + 0.24, Z - d / 2 - 0.01], [a, Z - d / 2 - 0.01], Y + h * 0.4, Y + h * 0.72, 'px', { n: [0, 0, -1], tint: c, e: 1 }); }
    const u = ss(0.1, 0.5, k * 1.35 - (6.9 - x) / 14 * 1.1); if (u > 0) vGlow(X, Y + h + 0.1, Z, 1.5, [1, 0.72, 0.35], 0.28 * u);
  });
  // o.gitti(i): dönenler 0..1, riz/ner: null gizli; ayak: herkes ayakta; coş: sevinç titremesi
  const tribun = (t, o = {}) => {
    const ay = o.ayak || 0;
    for (let j = 2; j >= 0; j--) { const [z, y] = BAS(j); kutu(TX, -0.15, z - 0.05, 7.4, y + 0.15, 1.15, [0.2, 0.25, 0.36]); levha([TX - 3.7, z + 0.535], [TX + 3.7, z + 0.535], y - 0.07, y - 0.03, 'px', { n: [0, 0, 1], tint: [0.35, 0.6, 1], e: 0.7 }); }
    kutu(TX, -0.15, 14.2, 7.4, 0.24, 2.7, [0.17, 0.21, 0.31]); for (const s of [-1, 1]) { kutu(TX + s * 3.62, 0, 9.6, 0.14, 3.2, 0.14, [0.3, 0.34, 0.42]); vGlow(TX + s * 3.62, 3.25, 9.7, 0.5, [0.6, 0.8, 1], 0.7); kutu(TX + s * 3.62, 3.15, 9.66, 0.5, 0.2, 0.1, [0.9, 0.95, 1], 1); }
    kutu(TX, 2.6, 9.25, 4.6, 1.15, 0.18, [0.07, 0.09, 0.13]); tabela(o.hay ?? 0, TX - 1.55); tabela(o.olm ?? 11, TX + 0.69);
    for (let j = 2; j >= 0; j--) { const [z, y] = BAS(j); for (let i = 0; i < 6; i++) { const s = gor('s'); vBB('sand_' + (s === 'n' ? 'n' : 's'), KOL(i), z - 0.12, { y, s: 1.05, e: 0.14, tint: [0.75, 0.85, 1.1] }); } }
    for (const q of [RZ, NZ]) vBB('sand_' + (gor('s') === 'n' ? 'n' : 's'), q[0], q[1] - 0.12, { y: TY, s: 1.05, e: 0.14, tint: [0.75, 0.85, 1.1] });
    MASA({ t, ...o });
    const L = OTUR.map(([j, i], k) => { const [z, y] = BAS(j); return ['olu' + k, KOL(i), z + ay * 0.2, y, o.gitti ? o.gitti(k) : 0, 's']; }).filter((q) => q[4] < 1);
    if (o.riz !== null) L.push(['riz', RZ[0], RZ[1] + ay * 0.1, TY, o.riz || 0, o.rizD || 's']); if (o.ner !== null) L.push(['ner', NZ[0], NZ[1] + (o.nerO || 0), TY, o.ner || 0, o.nerD || 's']); if (o.ece !== undefined) L.push(['ece', o.eceX ?? EZ[0], o.eceZ ?? EZ[1], TY, o.ece, o.eceD || 'e', o.eceA]); if (o.kap) L.push(['kap', o.kap[0], o.kap[1], TY, o.kap[2] || 0, 's']);
    const a = YAW * RAD, dr = (q) => q[1] * Math.sin(a) + q[2] * Math.cos(a); L.sort((p, q) => dr(p) - dr(q)); for (const [w, x, z, y, u, d, al] of L) hay(w, x, z, d, { y, u, t, par: o.par, shake: (o.cos || 0) * 0.014, ...(al !== undefined ? { a: al } : {}) });
  };
  const trbIsik = (R, o = {}) => {
    R.harita = 0; R.taban = 0.4; R.oz = 0.5; const k = o.k ?? 1, sic = o.sic || 0; R.amb = [lerp(0.2, 0.34, sic) * k, lerp(0.25, 0.32, sic) * k, lerp(0.4, 0.34, sic) * k];
    R.isik.push({ p: [TX - 3.6, 3.4, 10.5], hedef: [TX, 0.4, 13], aci: 62, yum: 0.6, renk: '#9cc4ff', guc: 1.7 * k, r: 9, golge: 1, huzme: 0.25 }, { p: [TX + 3.6, 3.4, 10.5], hedef: [TX, 0.4, 13], aci: 62, yum: 0.6, renk: '#9cc4ff', guc: 1.4 * k, r: 9, huzme: 0.25 }, { p: [TX, 2.4, 17.4], hedef: [TX, 0.6, 13], aci: 60, yum: 0.7, renk: sic > 0.3 ? '#ffd9a0' : '#c4dcff', guc: (1.2 + sic) * k, r: 8 });
  };

  // --- Revir: dolap ve üstündeki lamba sol köşede, her geniş karede görünür
  const DX = 21.75, LAM = [[DX, 0], [26.55, 1], [30.4, 2]];
  const lamba = (x, z, k, y = 1.42) => { asili(k > 0.12 ? 'duyA' : 'duyK', x, z, 'n', y, 0.95, 0.15, { e: k > 0.12 ? 0.5 + 0.7 * k : 0.06, tint: k > 0.12 ? [0.45 + 0.6 * k, 0.45 + 0.6 * k, 0.45 + 0.6 * k] : [1, 1, 1] }); if (k > 0.12) vGlow(x, y + 0.07, z + 0.08, 0.34 + 0.3 * k, [1, 0.86, 0.6], 0.34 * k); };
  const yatakta = (w, x, z) => { golge(x, z, 0.03, 0.75, 0.5); vBB('yatak', x, z, { s: 1.2, y: 0.03, e: 0.1 }); if (w) vBB(w + '_s0', x, z + 0.03, { y: 0.1, rot: Math.PI / 2, e: 0.14 }); };
  // l: [dolap, askı, yatak] lambaları 0..1,3; yat: arka yataklardakiler; kor: koridor lambaları (x → 0..1); dolap: kapağın hâli
  const revir = (t, o = {}) => {
    const l = o.l || [0.8, 0.85, 0.85]; LAM.forEach(([x, i]) => lamba(x, 10.02, l[i]));
    golge(DX, 10.5, 0.03, 0.45); vBB(o.dolap || 'dolap0', DX + (o.dolap && o.dolap !== 'dolap0' ? -0.18 : 0), 10.45, { s: 0.88, y: 0.03, e: 0.14 });
    vBB('bitki10', 23.0, 10.5, { s: 1.05, e: 0.12 }); golge(23.0, 10.5, 0.03, 0.4); levha([24, 9.98], [25, 9.98], 0, 1.4, 'kapi7', { n: [0, 0, 1], e: 0.08 });
    asili('po_help_others', 25.6, 10.02, 'n', 0.7, 0.55, 0.66, { e: 0.1 }); asili(o.alindi ? 'askiB' : 'aski', 26.55, 10.02, 'n', 0.72, 0.62, 0.52, { e: o.alindi ? 0.1 : 0.3 }); asili('w_nt', 29.15, 10.02, 'n', 0.95, 0.6, 0.55, { e: 0.1 }); asili('po_here_for_your_safety', 31.7, 10.02, 'n', 0.95, 0.5, 0.6, { e: 0.1 });
    const Y = o.yat || ['riz', 'olu0', 'olu1']; [28.05, 29.85, 31.65].forEach((x, i) => yatakta(Y[i], x, 10.75)); vBB('serum', 28.95, 10.6, { s: 1.15, e: 0.14 }); vBB('serum', 30.75, 10.6, { s: 1.15, e: 0.14 });
    golge(33.1, 10.6, 0.03, 0.5); vBB('otomat', 33.1, 10.5, { s: 1.2, e: 0.14 }); golge(33.2, 12.3, 0.03, 0.5); vBB('kapsul', 33.25, 12.2, { s: 1.2, e: 0.14 }); golge(21.7, 14.4, 0.03, 0.45); vBB('konsol', 21.65, 14.4, { s: 1.1, e: 0.14 }); vBB('bitki10', 33.2, 14.3, { s: 1.05, e: 0.12 });
    for (let x = 22; x < 34; x += 2) lamba(x, 7.02, o.kor ? o.kor(x) : 0.8, 1.45); asili('w_nt', 25, 7.02, 'n', 0.8, 0.6, 0.55, { e: 0.1 }); asili('kapi0', 29, 7.02, 'n', 0, 1, 1.25, { e: 0.06 }); vBB('bitki10', 31.4, 7.5, { s: 1.05, e: 0.12 }); vBB('bitki10', 22.6, 7.5, { s: 1.05, e: 0.12 });
  };
  const revIsik = (R, t, o = {}) => {                                           // k: odanın ana ışığı; p: aydınlanan yüz
    const k = o.k ?? 1, l = o.l || [0.8, 0.85, 0.85], p = o.p || [27, 0.95, 12.5], a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)];
    R.harita = 0.1 * k; R.taban = 0.34; R.oz = lerp(0.3, 0.55, k); R.amb = [lerp(0.12, 0.56, k), lerp(0.13, 0.52, k), lerp(0.19, 0.48, k)];
    R.isik.push({ p: [p[0] - 0.4, 1.9, p[2] + 0.3], hedef: [p[0], 0, p[2]], aci: o.dar || 74, yum: 0.55, renk: o.ustR || '#ffe9c8', guc: (o.ust ?? 2) * k, r: 6, golge: 1, huzme: 0.2 }, { p: [p[0] + yn[0] * 2.1 + yn[1] * 0.9, 1.5, p[2] + yn[1] * 2.1 - yn[0] * 0.9], hedef: p, aci: 52, yum: 0.7, renk: '#ffe6d0', guc: o.on ?? lerp(0.45, 1.15, k), r: 5 });
    LAM.forEach(([x, i]) => { if (l[i] > 0.12) R.isik.push({ p: [x, 1.55, 10.5], hedef: [x, 0.2, 11.6], aci: 78, yum: 0.7, renk: '#ffdca0', guc: 1.5 * l[i], r: 4.2 }); });
  };
  const tit = (id, lt) => say(OK_TIT[id] || [], lt, 0.34);                      // dolabın lambası: yumuşak titreme
  const LD = (id, lt, b = 0.75) => [clamp(b - 0.65 * tit(id, lt), 0, 1.3), 0.85, 0.85];
  const sok_ = (lt, t, x, y, z) => { const d = lt - t; if (d < 0 || d > 0.5) return; vGlow(x, y, z + 0.1, 0.5 + d, [0.7, 0.9, 1], 0.55 * (1 - d / 0.5)); vBB('fx_sparks' + Math.min(7, Math.floor(d * 16)), x, z + 0.12, { y: y - 0.4, s: 0.9, a: 0.8, alpha: true, e: 1 }); };
  const hizli = (x, z, t) => vBB('kabuk', x, z, { y: 0.03, s: 0.55, e: 0.18 });
  const KAB = [25.8, 12.75];

  const SC = {
    /* 1 — Yayın başlıyor */
    yayin: { card: ['İSTASYONUN ÜSTÜ · 23.00', 'ÖLÜLER KANALI'], K: KES(24, [
      [0, 'trb', (u, R) => cam(R, TX, 1.3, 12.6, lerp(8.6, 5.6, ss(0, 1, u)), lerp(10, 5, u), lerp(-20, -2, u), { goz: true })], [5.0, ...K('trb', TX, 0.95, 14.1, 2.9, 2.6, 3, 5, 0, { goz: true })], [9.4, ...K('trb', NZ[0], 1.02, 14.1, 1.8, 1.55, 1, -6, -2, { goz: true })], [13.2, ...K('rev', 23.5, 0.92, 10.9, 3.0, 2.7, 5, 2, 4)], [16.6, ...K('rev', 27.2, 0.85, 12.4, 3.4, 2.9, 9, 6, 0)], [20.6, ...K('trb', TX, 2.6, 9.6, 5.2, 4.6, 0, -3, 3, { goz: true })],
    ]), ciz(lt, t, R, set) {
      if (set === 'trb') { trbIsik(R); tribun(t, { cos: lt < 2.4 || lt > 22.2 ? 1 : 0, rizD: lt > 9.4 && lt < 13.2 ? 'e' : 's', nerD: lt > 7.2 && lt < 8.2 ? 'w' : 's' });
        de('riz', 'İyi geceler, sevgili ölüler!', RZ[0], RZ[1], 1.5, 3.8, lt, 1.62); de('riz', 'Ben Rıza. İlk dakikada öldüm.', RZ[0], RZ[1], 5.2, 7.0, lt, 1.34); de('ner', 'Bar taburesinden düştü.', NZ[0], NZ[1], 7.2, 9.2, lt, 1.34); de('ner', 'Ben Nermin. Üç vardiyadır ölüyüm.', NZ[0], NZ[1], 9.6, 11.4, lt, 1.34); de('ner', 'Koltuk rahat.', NZ[0], NZ[1], 11.6, 13.1, lt, 1.34); return; }
      const l = LD('yayin', lt), T = lt < 16.6; revIsik(R, t, { l, p: T ? [24.55, 0.95, 10.9] : [27.2, 0.8, 12.5] }); revir(t, { l });
      if (T) { const g = glide(lt, [[13.2, 24.5, 8.6, 's'], [14.3, 24.55, 10.95, 's']]); kisi('tun', g.x, g.z, 's', t); de('tun', '...Hedef: Ece.', 24.55, 10.95, 15.0, 16.5, lt); kisi('ece', 27.6, 12.2, 'e', t); yatakta('olu7', 27.4, 13.05); }
      else { const s = lt - OK_SOK.yayin[0], h = s > 0 && s < 0.25 ? 0.05 : 0; kisi('ece', 26.15, 12.7, lt > 18.7 ? 's' : 'e', t, { item: lt > 18.7 ? null : 'kasik', ang: 80, lift: 0.02, thrust: 0.1 }); golge(27.4, 12.8, 0.03, 0.75, 0.5); vBB('yatak', 27.4, 12.8, { s: 1.2, y: 0.03, e: 0.1 }); vBB('olu7_s0', 27.4, 12.83, { y: 0.1 + h, rot: Math.PI / 2, e: 0.14 }); sok_(lt, OK_SOK.yayin[0], 27.1, 0.62, 12.85); de('ece', 'Özür dilerim.', 26.15, 12.7, 18.9, 20.5, lt); }
    } },
    /* 2 — Birinci yarı: kahve, muz kabuğu, ters silah */
    yari: { card: ['', ''], K: KES(40, [
      [0, ...K('rev', 27.3, 0.95, 12.6, 3.0, 2.5, 5, -8, -2)], [5.6, ...K('rev', 28.1, 1.02, 12.6, 1.9, 1.6, 2, 4, 0)], [9.6, ...K('rev', 24.9, 0.7, 12.5, 3.7, 3.4, 12, 6, 2)], [15.2, 'rev', (u, R) => cam(R, lerp(24.9, 25.5, u), 0.62, 12.7, lerp(2.8, 2.1, u), lerp(8, 14, u), lerp(14, 2, u), { roll: 3 })], [19.6, ...K('trb', TX, 1.1, 12.6, 5.4, 5.0, 5, 6, 2, { goz: true })], [21.6, ...K('rev', 26.0, 0.98, 12.6, 2.5, 2.1, 4, -4, 2)], [26.0, ...K('rev', 25.0, 0.82, 12.6, 2.2, 1.9, 2, -10, -4)], [29.6, ...K('trb', TX, 1.1, 12.9, 4.6, 4.2, 4, -8, -4, { goz: true })], [31.6, ...K('rev', 26.2, 0.95, 12.6, 2.9, 2.5, 5, 6, 0)], [36.1, ...K('rev', 26.0, 1.0, 12.6, 2.2, 1.7, 2, 0, 0)],
    ]), ciz(lt, t, R, set) {
      if (set === 'trb') { trbIsik(R); tribun(t, { cos: 1, ayak: 1 }); if (lt < 25) de('riz', 'KENDİ KALESİNE!', RZ[0], RZ[1], 19.7, 21.5, lt, 1.34); else { de('hep', 'TERS!', KOL(0), 12.3, 29.7, 31.5, lt, 1.5); de('hep', 'TERS!', KOL(4), 12.3, 30.0, 31.5, lt, 1.5); de('hep', 'TERS!', KOL(2), 11.15, 30.3, 31.5, lt, 1.9); } return; }
      const l = LD('yari', lt), P = lt < 5.6 ? 27.3 : lt < 9.6 ? 28.1 : lt < 19.6 ? 25.8 : lt < 26 ? 26 : lt < 31 ? 25 : 26.1; revIsik(R, t, { l, p: [P, 0.9, 12.6] }); revir(t, { l }); yatakta('olu7', 30.3, 12.6);
      if (lt < 9.6) {
        const v = ss(1.9, 2.3, lt), ic = ss(6.7, 7.0, lt) * (1 - ss(7.5, 7.8, lt)); kisi('ece', 26.75, 12.6, 'e', t, v > 0.5 ? { item: 'kahve', ang: 0 } : {}); kisi(lt > 7.85 ? 'tunY' : 'tun', 28.0, 12.6, lt > 5.8 && lt < 6.7 ? 's' : lt > 8 ? 's' : 'w', t, { item: 'kahve', ang: -50 * ic, lift: 0.35 * ic, thrust: (v < 0.5 ? 0.06 : 0) + 0.05 * ic, shake: lt > 7.85 ? 0.01 : 0 }); if (v <= 0.5 && v > 0) vBB('kahve', lerp(27.75, 27.0, v), 12.66, { y: 0.55, s: 0.45, e: 0.2 });
        de('tun', 'Kahve?', 28.0, 12.6, 0.4, 1.8, lt); de('ece', 'Ne kadar incesin.', 26.75, 12.6, 2.1, 3.6, lt); de('tun', '...Bu bardakta.', 28.0, 12.6, 8.1, 9.5, lt);
      } else if (lt < 19.6) {
        const tek = lt >= 15.2, s = tek ? 13.7 + (lt - 15.2) * 0.36 : lt, kayT = 14.05, d = s - kayT, k = ss(0, 0.55, d); if (k < 0.1) { golge(...KAB, 0.03, 0.2, 0.5); vBB('kabuk', KAB[0], KAB[1], { y: 0.03, s: 0.55, e: 0.18 }); } else vBB('kabuk', KAB[0] + 0.9 * k, KAB[1] + 0.02, { y: 0.03 + 0.5 * Math.sin(k * Math.PI), s: 0.55, rot: -k * 7, e: 0.18 });
        if (!tek) { const g = glide(lt, [[10.2, 28.8, 12.85, 'w'], [12.9, 22.9, 12.85, 'w'], [13.6, 22.9, 12.85, 'e']]); kisi('ece', g.x, g.z, g.dir, t, { item: 'pano', ang: 6 }); }
        const gx = s < 12.9 ? 24.5 : lerp(24.5, 25.72, ss(13.1, 14.05, s)); if (k < 0.97) { const z = lerp(12.25, 12.66, ss(13.1, 14.05, s)); golge(gx, z, 0.03); person({ t, e: 0.16, hat: null, noShadow: true, who: 'tun', x: gx - 0.25 * k, z, dir: 'e', rot: k * Math.PI / 2, y: 0.03 + 0.42 * Math.sin(k * Math.PI) - 0.3 * k * k }); } else yatan('tun_s0', gx - 0.3, 12.7, 0.03, -1);
        if (!tek) { de('tun', 'Nasıl ya?', 24.5, 12.25, 12.3, 13.7, lt); }
      } else if (lt < 26) {
        const b = ss(23.9, 24.5, lt); kisi('ece', 26.6, 12.6, 'w', t); kisi(b >= 1 ? 'tunB' : 'tun', 25.45, 12.6, lt > 24.7 ? 's' : 'e', t); if (lt > 23.4 && b < 1) vBB('bantE', lerp(26.35, 25.6, b), 12.72, { y: 0.72 + 0.12 * Math.sin(b * Math.PI), s: 0.5, e: 0.2 });
        de('ece', 'Başını çarpmışsın.', 26.6, 12.6, 21.8, 23.3, lt); de('ece', 'Al. Yara bandı.', 26.6, 12.6, 23.5, 25.3, lt);
      } else {
        const A = lt < 31, don = ss(31.9, 32.2, lt), in_ = ss(33.0, 33.3, lt); const yak = ss(36.2, 37.2, lt), ex = lerp(27.3, 26.25, yak);
        kisi('ece', ex, 12.6, lt > 32.9 ? 'w' : 'e', t, lt < 32.9 ? { item: 'pano', ang: 6 } : {}); kisi('tunB', A ? 25.0 : 25.3, 12.6, 'e', t, { item: don > 0.5 ? 'silah' : 'silahT', ang: 90, lift: lerp(0.16, 0.02, in_), thrust: 0.08, shake: 0.006 + 0.006 * in_ });
        de('ece', 'Elin titriyor.', 27.3, 12.6, 33.3, 34.7, lt); de('tun', '...Biliyorum.', 25.3, 12.6, 34.8, 36.1, lt); de('ece', 'Dur, bakayım.', 26.25, 12.6, 36.9, 38.6, lt);
      }
    } },
    /* 3 — Gol: kimse sevinmez */
    gol: { card: ['', ''], K: KES(20, [
      [0, 'rev', (u, R) => { cam(R, 26, 1, 12.6, 2); R.kara = 1; }], [1.0, ...K('trb', RZ[0], 1.05, 14.1, 2.2, 2.0, 0, -6, -4, { goz: true })], [2.7, ...K('trb', TX, 1.1, 12.8, 5.0, 5.6, 6, 4, 0, { goz: true })], [4.5, ...K('trb', TX, 2.6, 9.6, 4.8, 4.4, 0, 0, 0, { goz: true })], [6.5, ...K('trb', EZ[0] + 0.3, 1.0, 14.0, 2.7, 2.3, 3, 10, 4, { goz: true })], [9.7, 'trb', (u, R) => cam(R, lerp(26.2, 29.2, ss(0, 1, u)), 1.0, 12.5, 3.3, 4, -4, { goz: true })], [14.2, ...K('trb', EZ[0], 1.06, 14.0, 1.7, 1.5, 0, 4, 0, { goz: true })], [16.5, ...K('trb', TX, 0.98, 14.1, 2.6, 2.3, 2, -4, 0, { goz: true })],
    ]), ciz(lt, t, R) {
      const u = ss(5.1, 5.35, lt), e = ss(6.8, 7.5, lt); trbIsik(R, { k: lt > 2.7 ? 0.72 : 1 }); tribun(t, { olm: u > 0.5 ? 12 : 11, ...(lt > 6.5 ? { ece: 0, eceA: 0.74 * e, eceD: lt > 14.2 && lt < 16.5 ? 's' : 'e', rizD: lt < 9.7 ? 'w' : 's', nerD: lt < 9.7 || lt > 18.9 ? 'w' : 's' } : {}) });
      de('riz', 'GOOOL!', RZ[0], RZ[1], 1.05, 2.65, lt, 1.34); de('riz', '...Gol.', RZ[0], RZ[1], 2.9, 4.4, lt, 1.34); de('ece', 'Siz hepiniz burada mıydınız?', EZ[0] + 0.3, EZ[1], 7.6, 9.6, lt, 1.5);
      de('ece', 'Özür dilerim.', EZ[0], EZ[1], 14.5, 16.4, lt, 1.5); de('riz', '...Biz de puan tuttuk.', RZ[0], RZ[1], 16.9, 19.5, lt, 1.34);
    } },
    /* 4 — Tribün ayağa kalkar */
    ayaga: { card: ['', ''], K: KES(38, [
      [0, ...K('rev', 26.5, 0.5, 12.6, 3.4, 3.1, 24, -4, 0)], [4.4, ...K('rev', 25.6, 1.0, 12.5, 2.2, 1.9, 3, 6, 2)], [6.6, ...K('trb', 27.65, 0.98, 14.1, 3.3, 3.0, 3, 0, -2, { goz: true })], [12.0, ...K('rev', DX + 0.5, 1.15, 10.8, 2.6, 2.2, 0, 6, 0)], [14.6, ...K('trb', NZ[0], 1.02, 14.1, 1.8, 1.6, 1, -4, 0, { goz: true })], [16.4, 'trb', (u, R) => cam(R, RZ[0], lerp(1.0, 1.12, u), 14.1, lerp(2.4, 2.0, u), lerp(0, -5, u), lerp(-10, 0, u), { goz: true })], [20.0, 'trb', (u, R) => cam(R, TX, 1.25, 12.8, lerp(4.2, 5.6, ss(0, 1, u)), lerp(-4, 2, u), 0, { goz: true })], [21.8, 'trb', (u, R) => cam(R, TX, lerp(-0.9, -1.5, u), lerp(20.2, 21.2, u), 10, lerp(24, 27, u), 180, { goz: true })], [25.5, 'rev', (u, R) => cam(R, lerp(30.2, 26.8, u), 1.0, 7.75, 2.8, 2, 72, { goz: true })], [27.6, ...K('rev', 26.35, 0.95, 11.3, 3.0, 2.4, 4, -6, 0)], [30.0, ...K('rev', 26.7, 0.5, 12.6, 3.0, 2.3, 23, 0, 4)], [33.6, ...K('trb', EZ[0], 1.04, 14.0, 1.9, 1.7, 0, 4, 0, { goz: true })], [36.3, ...K('rev', 27.0, 0.3, 12.7, 2.2, 1.7, 26, 4, 0)],
    ]), ciz(lt, t, R, set) {
      if (set === 'trb') {
        const par = ss(20.2, 21.2, lt), dal = ss(22.2, 25.3, lt), ter = YAW === 180, e = ss(35.1, 36.2, lt); trbIsik(R, { k: lerp(0.72, 1.05, ss(18, 20.3, lt)), sic: ss(22.4, 24.5, lt) }); if (ter) { istasyon(dal); R.isik.push({ p: [TX, 1.2, 19], renk: '#ffc878', guc: 1.4 * dal, r: 8 }); }
        tribun(t, { olm: 12, ece: e, eceD: lt > 33 ? 's' : 'e', eceX: lt < 16 && lt > 6.5 ? 26.08 : EZ[0], eceZ: lt < 16 && lt > 6.5 ? 14.3 : EZ[1], rizD: lt > 8.6 && lt < 12 ? 'e' : 's', ayak: ss(18, 20.2, lt), par: par * 0.5 + (lt > 33 ? -0.35 : 0), yat: ss(6.8, 7.0, lt), nerD: lt > 8.6 && lt < 12 ? 'w' : 's' });
        if (lt > 20.2 && lt < 25.5) for (let i = 0; i < 46; i++) { const q = (lt - 20.2) * (0.3 + hash(i, 1) * 0.25) - hash(i, 2) * 0.5; if (q > 0 && q < 1.3) vGlow(TX + (hash(i, 3) - 0.5) * (6.5 + q * 5), 0.8 + hash(i, 4) * 1.3 - q * q * 3.2, 13 + q * 10, 0.06 + 0.05 * q, [0.8, 0.94, 1], 0.9 * (1 - q / 1.3)); }
        de('ner', 'Ben biliyorum.', NZ[0], NZ[1], 7.0, 8.5, lt, 1.34); de('ece', 'Bizi duyamaz.', 26.08, 14.3, 8.7, 10.1, lt, 1.38); de('ner', 'Ama ışığı görür.', NZ[0], NZ[1], 10.3, 11.9, lt, 1.34); de('ner', 'Tek başıma gücüm bu.', NZ[0], NZ[1], 14.8, 16.3, lt, 1.34);
        de('riz', 'Sayın seyirciler...', RZ[0], RZ[1], 16.6, 18.0, lt, 1.34); de('riz', 'Bu gece anlatmıyoruz.', RZ[0], RZ[1], 18.2, 19.9, lt, 1.34); de('riz', 'OYNUYORUZ!', RZ[0], RZ[1], 20.2, 21.75, lt, 1.5); de('ece', 'Bir dakika, bu...', EZ[0], EZ[1], 33.9, 35.3, lt, 1.5); return;
      }
      const ti = tit('ayaga', lt), hz = ss(27.7, 28.3, lt), sj = ss(30.2, 32.4, lt), kp = Math.max(say([36.6, 37.35], lt, 0.22)), vu = ss(25.6, 27.4, lt); const l = lt < 20 ? [0.25 + 0.95 * ti, 0, 0] : [0.55 * hz + 0.5 * sj, 1.1 * hz, 0.2 + 0.9 * sj].map((v) => v * (1 + 0.15 * kp)), kor = (x) => lt < 20 ? 0.12 : 1.1 * ss(0, 0.14, vu * 1.25 - (33 - x) / 13);
      const P = lt < 4.4 ? [26.5, 0.5, 12.6] : lt < 6.6 ? [25.6, 1, 12.5] : lt < 20 ? [DX + 0.6, 1, 11] : lt < 27.6 ? [29, 1, 8] : lt < 30 ? [26.3, 1, 11.4] : [26.8, 0.5, 12.6]; revIsik(R, t, { l, k: lt < 20 ? 0.4 : lt < 27.6 ? 0.1 : 0.28 + 0.6 * sj, p: P, on: lt < 20 ? 0.75 : 0.9 });
      if (lt > 25.4 && lt < 27.6) for (const x of [32, 30, 28]) { const k = kor(x); if (k > 0.1) R.isik.push({ p: [x, 1.5, 7.5], renk: '#ffdca0', guc: 1.3 * k, r: 3 }); }
      const al = lt > 29.2; revir(t, { l, kor, alindi: al }); yatan('ece_s0', 27.05, 12.7, 0.03, 1);
      if (lt < 27.6) { const g = glide(lt, [[3.0, 25.85, 12.55, 'e'], [3.9, 25.6, 12.5, 's']]); kisi('tunB', g.x, g.z, lt < 2.9 ? 'e' : lt > 4.4 ? (lt > 5.4 ? 's' : 'w') : 's', t, { shake: 0.008 }); if (lt < 6.6) { golge(25.0, 13.0, 0.03, 0.2, 0.4); vFlat('silah', 24.8, 12.9, 25.2, 13.1, 0.045, {}); } de('tun', 'Bana yara bandı verdi.', 25.85, 12.55, 0.5, 2.5, lt); de('tun', 'Ne yapacağım?', 25.6, 12.5, 4.7, 6.3, lt); }
      else if (lt < 30) { const g = glide(lt, [[28.7, 25.7, 12.1, 'n'], [29.2, 26.2, 10.95, 'n']]); kisi('tunB', g.x, g.z, lt < 28.1 || al ? 'e' : 'n', t, al ? { item: 'sok' } : {}); de('tun', '...Orada mı?', 25.7, 12.1, 27.9, 29.2, lt); }
      else { const s = OK_SOK.ayaga[0]; const v = ss(s - 0.15, s, lt) * (1 - ss(s + 0.2, s + 0.5, lt)); kisi('tunB', 25.95, 12.45, 'e', t, lt < 36 ? { item: 'kasik', ang: 100 + 20 * v, lift: -0.1 - 0.1 * v, thrust: 0.18 } : {}); golge(26.1, 13.3, 0.03, 0.3, 0.5); vBB('sok', 26.05, 13.25, { y: 0.03, s: 0.46, e: 0.35 }); sok_(lt, s, 26.95, 0.3, 12.7); if (kp > 0) vGlow(26.95, 0.15, 12.75, 0.3 + 0.35 * kp, [1, 0.5, 0.45], 0.55 * kp); de('hep', 'ŞİMDİ!', 26.8, 12.0, 32.15, 33.5, lt, 1.5); }
    } },
    /* 5 — Skor değişir */
    skor: { card: ['', ''], K: KES(20, [
      [0, ...K('rev', 26.6, 0.98, 12.6, 2.7, 2.3, 4, -6, 0)], [5.8, ...K('rev', 27.2, 0.8, 12.5, 3.0, 2.6, 9, 4, 0)], [7.7, 'trb', (u, R) => cam(R, TX, 1.15, 12.7, lerp(5.4, 4.9, u), 5, lerp(-5, 3, u), { goz: true })], [11.0, ...K('trb', TX, 2.6, 9.6, 4.8, 4.3, 0, 0, 0, { goz: true })], [12.9, ...K('trb', TX, 0.98, 14.1, 2.7, 2.5, 2, 4, 0, { goz: true })], [16.3, 'trb', (u, R) => cam(R, NZ[0] - 0.5 * u, lerp(1.0, 1.3, u), 13.6, lerp(2.3, 7.4, ss(0, 1, u)), lerp(2, 9, u), lerp(0, -8, u), { goz: true })],
    ]), ciz(lt, t, R, set) {
      if (set === 'trb') { const n = lt < 11 ? 1 : Math.min(12, 1 + Math.floor((lt - 11.1) / 0.13) + (lt > 11.1 ? 1 : 0)); trbIsik(R, { k: lerp(1, 0.75, ss(13, 17, lt)), sic: lt < 13 ? 0.35 : 0 }); tribun(t, { hay: clamp(n, 1, 12), olm: 12 - clamp(n, 1, 12), gitti: (i) => lt > 11 ? 1 : clamp((lt - OK_DIR[i]) / 0.8), cos: lt < 10 ? 0.6 : 0, riz: clamp((lt - 15.6) / 0.9) >= 1 ? null : clamp((lt - 15.6) / 0.9), rizD: lt > 14.9 ? 'e' : 's', nerD: lt > 13 && lt < 16.3 ? 'w' : 's' });
        de('riz', 'Sevgili ölüler... pardon, diriler.', RZ[0], RZ[1], 13.1, 15.3, lt, 1.34); de('ner', 'Yayın bitti.', NZ[0], NZ[1], 16.6, 17.9, lt, 1.34); de('ner', 'Koltuk hâlâ rahat.', NZ[0], NZ[1], 18.1, 19.9, lt, 1.34); return; }
      const l = LD('skor', lt, 0.9); revIsik(R, t, { l, p: [26.7, 0.95, 12.6] }); revir(t, { l, alindi: true });
      if (lt < 5.8) { kisi('ece', 27.2, 12.6, 'w', t); kisi('tunB', 26.0, 12.6, 'e', t); de('ece', 'Işıkları gördün mü?', 27.2, 12.6, 0.5, 2.2, lt); de('tun', 'Gördüm.', 26.0, 12.6, 2.4, 3.6, lt); de('ece', 'Yukarıda on bir kişi var.', 27.2, 12.6, 3.8, 5.7, lt); }
      else { const i = OK_SOK.skor[1] - 0.25 > lt ? 0 : 1, s = OK_SOK.skor[i], d = lt - s, w = ['olu7', 'olu5'][i]; kisi('ece', 26.05, 12.5, 'e', t, { item: 'kasik', ang: 80, lift: 0.02, thrust: 0.1 }); kisi('tunB', 28.7, 12.3, 'w', t, { item: 'sok' }); golge(27.3, 12.8, 0.03, 0.75, 0.5); vBB('yatak', 27.3, 12.8, { s: 1.2, y: 0.03, e: 0.1 }); if (d < 0.3) vBB(w + '_s0', 27.3, 12.83, { y: 0.1 + (d > 0 ? 0.06 : 0), rot: Math.PI / 2, e: 0.14 }); else kisi(w, 27.3, 13.2, 's', t); sok_(lt, s, 27.0, 0.62, 12.85); if (i === 1) kisi('olu7', 24.9, 12.9, 's', t); }
    } },
    /* 6 — Son lamba */
    lamba: { card: ['', ''], K: KES(21, [
      [0, ...K('rev', 26.4, 0.95, 12.4, 4.0, 3.4, 7, -6, 0)], [7.4, 'rev', (u, R) => cam(R, lerp(23.2, DX + 0.3, ss(0, 1, u)), 1.15, 10.9, lerp(3.2, 2.3, u), 0, 0)], [10.0, ...K('rev', 24.6, 1.04, 12.3, 2.0, 1.8, 1, -6, -2)], [11.8, ...K('rev', DX + 0.45, 0.9, 10.9, 2.7, 2.2, 3, 6, 0)], [14.2, 'trb', (u, R) => cam(R, lerp(NZ[0], NZ[0] - 0.2, u), 1.02, 14.1, lerp(1.9, 3.0, ss(0.5, 1, u)), 2, 0, { goz: true })], [17.0, ...K('rev', 23.9, 0.95, 12.2, 3.4, 2.9, 6, 4, 0)],
    ]), ciz(lt, t, R, set) {
      if (set === 'trb') { const u = clamp((lt - 15.9) / 0.9); trbIsik(R, { k: 0.8, sic: ss(14.6, 16, lt) }); tribun(t, { hay: lt > 16.4 ? 13 : 12, olm: 0, gitti: () => 1, riz: null, ner: u >= 1 ? null : u, par: ss(14.3, 15.9, lt), sal: ss(16, 16.3, lt) * (1 - ss(16.3, 17.4, lt) * 0.5) }); de('ner', '...Ah. Buldunuz.', NZ[0], NZ[1], 14.5, 16.2, lt, 1.34); return; }
      const acik = lt > 12.75, l = [lt > 12.8 ? 1.2 : clamp(0.85 - 0.75 * tit('lamba', lt), 0, 1.2), 0.9, 0.9], son = lt > 17; revIsik(R, t, { l, p: lt < 7.4 ? [26.3, 0.95, 12.4] : lt < 10 ? [22.6, 0.9, 11] : lt < 11.8 ? [24.6, 1, 12.3] : lt < 17 ? [22.4, 0.9, 11] : [23.9, 0.95, 12.2] }); revir(t, { l, alindi: true, yat: [null, null, null], dolap: son ? 'dolapB' : acik ? 'dolapN' : 'dolap0' });
      for (const [i, x, z] of [[0, 27.9, 12.2], [1, 28.8, 12.5], [2, 29.6, 12.2], [7, 27.3, 13.0], [5, 30.4, 12.7], [3, 31.3, 12.3], [4, 26.2, 11.5]]) kisi('olu' + i, x, z, son || lt > 7 ? 'w' : i % 2 ? 's' : 'e', t);
      const g = glide(lt, [[10.9, 24.8, 12.3, 'w'], [11.9, 22.55, 11.25, 'w']]), ex = lt < 7.4 ? 25.5 : g.x, ez = lt < 7.4 ? 12.5 : g.z; kisi('ece', son ? 24.4 : ex, son ? 12.3 : ez, son ? 'w' : lt < 7.4 ? 'e' : lt > 10 && lt < 10.9 ? 'w' : 'w', t); kisi('riz', son ? 25.3 : 26.6, 12.4, 'w', t); kisi('tunB', son ? 22.3 : lt < 7.4 ? 24.3 : 27.4, son ? 12.4 : lt < 7.4 ? 12.9 : 13.3, son ? 'e' : lt > 7 ? 'w' : 'e', t); if (son) kisi('ner', 23.3, 12.3, lt > 18.4 ? 's' : 'e', t); if (acik && lt < 14.2) vGlow(DX, 0.9, 10.6, 0.7, [1, 0.86, 0.55], 0.25 * ss(12.75, 13.3, lt));
      de('riz', 'Bir kişi eksik.', 26.6, 12.4, 0.5, 2.1, lt); de('ece', 'Kim?', 25.5, 12.5, 2.3, 3.6, lt); de('riz', 'Nermin. Üç vardiyadır bekliyor.', 26.6, 12.4, 3.8, 5.7, lt); de('ece', 'Kayıtta öyle biri yok.', 25.5, 12.5, 5.8, 7.35, lt); de('ece', 'O lamba...', 24.8, 12.3, 10.1, 11.6, lt); de('ner', 'Koltuk rahattı.', 23.3, 12.3, 17.3, 18.7, lt); de('ner', 'Ama burası daha iyi.', 23.3, 12.3, 18.9, 20.8, lt);
    } },
    /* 7 — Yeni seyirci */
    kaptan: { card: ['', ''], K: KES(8.4, [[0, ...K('rev', 25.6, 0.66, 12.6, 3.3, 3.0, 15, -6, 0)], [2.8, 'trb', (u, R) => cam(R, TX, 1.2, 13.2, lerp(3.6, 7.2, ss(0, 1, u)), lerp(3, 8, u), lerp(4, -4, u), { goz: true })]]), ciz(lt, t, R, set) {
      if (set === 'trb') { const k = ss(5.4, 6.2, lt); trbIsik(R, { k: 0.85, sic: k }); tribun(t, { hay: 13, olm: 1, gitti: () => 1, riz: null, ner: null, kap: [TX, 13.5, clamp((lt - 7.5) / 0.85)], par: k * 0.5 }); de('kap', 'Kimse yok mu?', TX, 13.5, 3.5, 5.2, lt, 1.5); R.kara = Math.max(R.kara || 0, ss(8.0, 8.35, lt)); return; }
      revIsik(R, t, { p: [25.6, 0.7, 12.6] }); revir(t, { alindi: true, yat: [null, null, null], dolap: 'dolapB' }); const d = lt - 1.55, k = ss(0, 0.55, d); if (k < 0.1) { golge(...KAB, 0.03, 0.2, 0.5); vBB('kabuk', KAB[0], KAB[1], { y: 0.03, s: 0.55, e: 0.18 }); } else vBB('kabuk', KAB[0] + 0.9 * k, KAB[1] + 0.02, { y: 0.03 + 0.5 * Math.sin(k * Math.PI), s: 0.55, rot: -k * 7, e: 0.18 });
      const gx = lerp(23.2, 25.72, ss(0, 1.55, lt)); if (k < 0.97) { golge(gx, 12.66, 0.03); person({ t, e: 0.16, hat: null, noShadow: true, who: 'kap', x: gx - 0.25 * k, z: 12.66, dir: 'e', rot: k * Math.PI / 2, y: 0.03 + 0.42 * Math.sin(k * Math.PI) - 0.3 * k * k }); } else yatan('kap_s0', gx - 0.3, 12.7, 0.03, -1); de('kap', 'Ne bu gürültü?', gx, 12.66, 0.1, 1.5, lt);
    } },
    bit: { card: ['', ''], K: KES(2.6, [[0, 'trb', (u, R) => { cam(R, TX, 1, 13, 3, 3, 0, { goz: true }); R.kara = 1; }]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }

  // --- Yayın grafikleri: isim bandı, yorumlar, tekrar çizimi, tabela yazıları
  const YORUM = [['yayin', 13.4, 15.0, 'riz', 'Sahada acemi hain Tuna!'], ['yayin', 16.8, 18.6, 'riz', 'Karşısında stajyer doktor Ece!'], ['yayin', 21.0, 23.6, 'ner', 'On bir deneme. On bir ölüm.'], ['yari', 3.8, 5.5, 'riz', 'Zehir hangi bardakta?'], ['yari', 5.8, 7.3, 'ner', 'O da bilmiyor.'], ['yari', 10.0, 11.8, 'riz', 'Klasik taktik: muz kabuğu!'], ['yari', 15.5, 17.3, 'ner', 'Topuk, kabuk, zemin.'], ['yari', 17.5, 19.5, 'ner', 'Kitap gibi düşüş.'], ['yari', 26.4, 28.0, 'riz', 'Silah çıktı!'], ['yari', 28.2, 29.55, 'ner', 'Ters tutuyor.'], ['gol', 9.9, 11.8, 'ece', 'Kadir. Feyza. Rıza.'], ['gol', 12.1, 14.1, 'ece', 'Hepinizi denedim.'], ['ayaga', 12.4, 14.5, 'ner', 'Üç vardiyadır hep aynı lamba.'], ['ayaga', 30.3, 31.9, 'ner', 'Bekle... dolsun...'], ['kaptan', 5.5, 7.3, 'ece', 'Geliyorum!']];
  const TABT = [['yayin', 20.6, 24], ['gol', 4.5, 6.5], ['skor', 11, 12.9]];
  const kart = ({ t, W, H, txt, yer, g }) => {
    for (const [id, a, b, w, s] of YORUM) { const d = t - T0[id]; if (d > a && d < b) { const k = ss(a, a + 0.12, d) * (1 - ss(b - 0.15, b, d)); txt(AD[w], 0.5, 0.845, 17, C[w], 900, 'center', k * 0.85); txt(s, 0.5, 0.9, 30, C[w], 800, 'center', k); } }
    const y = t - T0.yayin; if (y > 13.4 && y < 16.5) { const k = ss(13.4, 13.7, y) * (1 - ss(16.2, 16.5, y)); txt('HAİN · 0 GALİBİYET', 0.06, 0.16, 24, '#ff9c8a', 900, 'left', k); } if (y > 16.9 && y < 18.8) { const k = ss(16.9, 17.2, y) * (1 - ss(18.5, 18.8, y)); txt('STAJYER · 0 DİRİLTME', 0.06, 0.16, 24, '#9fd0ff', 900, 'left', k); }
    for (const [id, a, b] of TABT) { const d = t - T0[id]; if (d >= a && d < b) { const p = yer(TX - 1.13, 2.79, 9.4), q = yer(TX + 1.11, 2.79, 9.4); if (p && q) { const px = (q[0] - p[0]) / H * 720 * 0.115; txt('HAYAT', p[0] / W, p[1] / H, px, '#a8ffc4', 900, 'center', 1); txt('ÖLÜM', q[0] / W, q[1] / H, px, '#ffb0a4', 900, 'center', 1); } } }
    const r = t - T0.yari; if (r > 15.2 && r < 19.6) { txt('TEKRAR', 0.94, 0.16, 30, '#ffffff', 900, 'right', 0.6 + 0.4 * Math.cos((r - 15.2) * 4)); const p = yer(KAB[0], 0.1, KAB[1]), k = ss(15.5, 16.3, r); if (p && k > 0) { g.save(); g.strokeStyle = '#ffe34a'; g.lineWidth = H * 0.007; g.lineCap = 'round'; g.beginPath(); g.ellipse(p[0], p[1], H * 0.1, H * 0.055, -0.1, -1, -1 + Math.PI * 2 * k); g.stroke(); const m = ss(16.7, 17.3, r); if (m > 0) { const q = [p[0] - H * 0.13, p[1] - H * 0.04], e = [q[0] - H * 0.2 * m, q[1] - H * 0.13 * Math.sin(m * 2.4)]; g.beginPath(); g.moveTo(...q); g.quadraticCurveTo(q[0] - H * 0.1 * m, q[1] - H * 0.2 * m, ...e); g.stroke(); } g.restore(); } }
    const s = t - T0.bit; if (s > 0) txt('ÖLÜLER KANALI', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.0, 2.5, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'yayin', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 28, 0.8, 13, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.ayaga + 20.9, kart, nota: OK_SES });
};
