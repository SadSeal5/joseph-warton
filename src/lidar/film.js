'use strict';
/* Lidar: rutin onarım yapan mühendis borgun kafasına dolap düşer; kamerası, termali ve mezonu gider, yalnız lidarı çalışır.
   Lidar gerçekten ölçer: oda bir kez kurulur (kamera da lidar da aynı listeyi görür), her taramada borgun gözünden ışınlar atılır, değdiği yere nokta konur (tara).
   Kurallar gerçeğidir: renk yok, cam görünmez, gölge vardır ve nokta tarandığı andaki yerde kalır. Kameranın görmediğini lidar, lidarın görmediğini kamera görür.
   Yerel eksen: u doğuya (koridor -3..9, oda 9..15), s güneye, y yukarı. Nokta bulutu: src/film25/motor.js (nokta: true) */
const FILM = async () => {
  const DUR = 67.4, X0 = 30, Z0 = 30, TAV = 1.5, GOZ = 0.8, K8 = Math.PI / 180, YK = 1.2;
  const SETS = { bos: { rgn: [4, 8, 4, 8], tavan: true, empty: true, kis: 1.05, hale: 0.7, boost: [], build: { x: 5, z: 5, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: ['#'] } } };
  const M = await MOTOR25({ assets: LD_ASSETS, SETS, ITEMS: { kaynak: { n: 'kaynak', g: [8, 16], ax: 90, s: 0.8 } }, dur: DUR, isik: true, nokta: true });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vYuzey, vBB, vGlow, vShadow, person, tell, boyut, bulut } = M;
  const P3 = (u, y, s) => [X0 + u, y, Z0 + s], BORG = '#6fe0ff', CEM = '#e8e4d8', DOLAP2 = [13.05, -0.95];

  // ---------------------------------------------------------------- oda: L = lidarın gördüğü büyük levhalar, C = kameranın çizdiği karolar
  const L = [], C = [];
  const levha = (n, a, b, y0, y1, nr, o = {}) => {                             // dikey levha: a = bakanın solu [u, s], b = sağı
    const uz = Math.hypot(b[0] - a[0], b[1] - a[1]), N = o.tek ? 1 : Math.max(1, Math.round(uz));
    if (!o.cam) L.push({ n, o: P3(a[0], y1, a[1]), U: [b[0] - a[0], 0, b[1] - a[1]], V: [0, y0 - y1, 0], rep: N, crop: o.crop });
    for (let i = 0; i < N; i++) { const q = (k) => [lerp(a[0], b[0], k / N), lerp(a[1], b[1], k / N)], c = q(i), d = q(i + 1); C.push({ n, p: [P3(c[0], y1, c[1]), P3(d[0], y1, d[1]), P3(d[0], y0, d[1]), P3(c[0], y0, c[1])], o: { n: nr, e: 0.05, crop: o.crop, ...(o.cam ? { alpha: true, a: 0.5 } : {}) }, yer: o.yer }); }
  };
  const taban = (n, u0, u1, s0, s1, y, ust) => {
    L.push({ n, o: P3(u0, y, s0), U: [u1 - u0, 0, 0], V: [0, 0, s1 - s0], rep: u1 - u0, repV: s1 - s0 });
    for (let u = u0; u < u1; u++) for (let s = s0; s < s1; s++) C.push({ n: !ust && hash(u, s + 9) > 0.7 ? 'zeminP' : n, p: [P3(u, y, s), P3(u + 1, y, s), P3(u + 1, y, s + 1), P3(u, y, s + 1)], o: { n: [0, ust ? -1 : 1, 0], e: 0.04, tint: ust ? [0.8, 0.8, 0.86] : undefined }, yer: ust ? 'tavan' : 0 });
  };
  const KUZ = [0, 0, 1], GUN = [0, 0, -1], BAT = [-1, 0, 0], DOG = [1, 0, 0];
  taban('zemin', -3, 9, -1, 1, 0); taban('zemin', 9, 15, -3, 3, 0); taban('zemin', -3, 9, -1, 1, TAV, 1); taban('zemin', 9, 15, -3, 3, TAV, 1);
  levha('duvar', [-3, -1], [9, -1], 0, TAV, KUZ); levha('duvar', [9, 1], [-3, 1], 0, TAV, GUN, { yer: 'guney' }); levha('duvar', [-3, 1], [-3, -1], 0, TAV, DOG);
  levha('duvar', [9, -3], [15, -3], 0, TAV, KUZ); levha('duvar', [15, 3], [9, 3], 0, TAV, GUN); levha('duvar', [9, -1], [9, -3], 0, TAV, DOG); levha('duvar', [9, 3], [9, 1], 0, TAV, DOG);
  levha('duvar', [15, -3], [15, -0.62], 0, TAV, BAT); levha('duvar', [15, 0.62], [15, 3], 0, TAV, BAT); levha('kapi0', [14.98, -0.62], [14.98, 0.62], 0, 1.42, BAT, { tek: 1 });
  for (const [y, d] of [[1.2, 0.09], [1.05, 0.06]]) { levha('boru', [9, 1 - d], [-3, 1 - d], y, y + 0.12, GUN, { yer: 'guney' }); levha('boru', [15, 3 - d], [9, 3 - d], y, y + 0.12, GUN); }
  // Cam bölme: lidar yalnız alttaki eşiği görür
  levha('cam', [7, -1], [7, 0], 0.1, TAV, BAT, { cam: 1, tek: 1 }); levha('duvar', [6.98, -1], [6.98, 0], 0, 0.1, BAT, { tek: 1, crop: [0, 34, 32, 40] });
  // Eşya: [sprite, u, s, ölçek, derinlik]. Kameraya ve tarayıcıya döner; derinlik siluetten şişer
  const ESYA = [['raf', 10.2, -2.55, 1, 0.1], ['raf', 11.3, -2.55, 1, 0.1], ['kasa', 12.4, -2.4, 1, 0.12], ['sunucu', 9.6, 2.3, 1.05, 0.1], ['tup', 13.9, 2.4, 1, 0.24], ['tupK', 14.45, 1.85, 1, 0.24], ['kasaB', 12.4, 2.35, 1, 0.14], ['kasa', 11.3, 2.45, 1, 0.12], ['dolap', 14.5, -2.5, 1.1, 0.12]];
  const DOLAP = ['dolap', DOLAP2[0], DOLAP2[1], 1.1, 0.12], YERDE = { u: 0.5, s: -0.3 };

  // ---------------------------------------------------------------- lidar
  const pic = await new Promise((r) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); r({ w: im.width, d: x.getImageData(0, 0, im.width, im.height).data }); }; im.src = LD_ASSETS.sheet; });
  const PX = {};                                                               // sprite başına [saydamlık, parlaklık, şişkinlik]
  const piks = (n) => PX[n] || (PX[n] = (() => {
    const [X, Y, w, h] = LD_ASSETS.pos[n], A = new Float32Array(w * h), I = new Float32Array(w * h), D = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((Y + y) * pic.w + X + x) * 4, q = y * w + x; A[q] = pic.d[i + 3] > 110 ? 1 : 0; I[q] = (pic.d[i] * 0.3 + pic.d[i + 1] * 0.59 + pic.d[i + 2] * 0.11) / 255; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = y * w + x; if (!A[q]) continue; let m = 6; for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const r = Math.hypot(a, b); if (r < m && !(x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && A[q + b * w + a])) m = r; } D[q] = Math.sqrt(1 - (1 - m / 6) ** 2); }
    let en = 1, cok = 0; for (let q = 0; q < w * h; q++) if (A[q]) { en = Math.min(en, I[q]); cok = Math.max(cok, I[q]); } for (let q = 0; q < w * h; q++) I[q] = (I[q] - en) / Math.max(0.12, cok - en);   // yansıma: her yüzeyin kendi açık ve koyusu
    return { w, h, A, I, D };
  })());
  const nokta3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* Tek tarama. an: başlama anı, göz [u, s], canli: [[sprite, u, s, ölçek], …], ek: fazladan eşya. Dalga yakından uzağa yayılır */
  const HIZ = 0.17, tara = (an, u, s, canli = [], ek = []) => {
    const o = P3(u, GOZ, s), cikti = [], kart = [...ESYA, ...ek].map((e) => [...e, 0]).concat(canli.map(([n, a, b, k]) => [n, a, b, k, 0.2, 1])).map(([n, a, b, k, der, tur]) => {
      const c = P3(a, 0, b), dx = o[0] - c[0], dz = o[2] - c[2], l = Math.hypot(dx, dz) || 1, r = [dz / l, 0, -dx / l], q = piks(n), w = q.w / 32 * k, h = q.h / 32 * k * YK;
      return { n, der, tur, o: [c[0] - r[0] * w / 2, h, c[2] - r[2] * w / 2], U: [r[0] * w, 0, r[2] * w], V: [0, -h, 0], rep: 1 };
    });
    const T = [...L, ...kart].map((q) => { const N = [q.U[1] * q.V[2] - q.U[2] * q.V[1], q.U[2] * q.V[0] - q.U[0] * q.V[2], q.U[0] * q.V[1] - q.U[1] * q.V[0]], f = [q.o[0] - o[0], q.o[1] - o[1], q.o[2] - o[2]]; return { ...q, N, f, ust: nokta3(f, N), uu: nokta3(q.U, q.U), vv: nokta3(q.V, q.V), px: piks(q.n) }; });
    const isin = (h, e, sik) => {
      const d = [Math.cos(h) * Math.cos(e), Math.sin(e), Math.sin(h) * Math.cos(e)]; let en = 40, son = null;
      for (const q of T) {
        const p = d[0] * q.N[0] + d[1] * q.N[1] + d[2] * q.N[2]; if (Math.abs(p) < 1e-7) continue; const t = q.ust / p; if (t < 0.12 || t >= en) continue;
        const v = [d[0] * t - q.f[0], d[1] * t - q.f[1], d[2] * t - q.f[2]], a = nokta3(v, q.U) / q.uu, b = nokta3(v, q.V) / q.vv; if (a < 0 || b < 0 || a >= 1 || b >= 1) continue;
        const X = q.px, [cx0, cy0, cx1, cy1] = q.crop || [0, 0, X.w, X.h], i = Math.floor(cy0 + (b * (q.repV || 1)) % 1 * (cy1 - cy0)) * X.w + Math.floor(cx0 + (a * q.rep) % 1 * (cx1 - cx0)); if (!X.A[i]) continue;
        en = t; son = [t - (q.der ? X.D[i] * q.der : 0), X.I[i], q.tur || 0];
      }
      if (son && (!sik || son[2])) { const t = son[0]; cikti.push(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t, an + t * HIZ, 0.22 + son[1] ** 1.3 * 1.25, son[2], t); }
    };
    const K = 118, A = 1150; for (let k = 0; k < K; k++) { const e = lerp(-58, 52, k / (K - 1)) * K8; for (let a = 0; a < A; a++) isin((a + (k % 2) / 2 + hash(a, k) * 0.35) / A * Math.PI * 2, e + (hash(k, a) - 0.5) * 0.004); }
    for (const [n, a, b, k] of canli) {                                          // canlıya sık tarama
      const m = Math.hypot(a - u, b - s), h0 = Math.atan2(b - s, a - u), w = Math.atan2(0.62 * k, m), H = piks(n).h / 32 * k * YK, e0 = Math.atan2(-GOZ, m), e1 = Math.atan2(H - GOZ, m), N = Math.round(clamp(48 + m * 11, 58, 90)); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) isin(h0 + lerp(-w, w, (i + hash(i, j) * 0.6) / N), lerp(e0, e1, (j + hash(j, i) * 0.6) / N), 1);
    }
    return { an, b: bulut(cikti) };
  };
  const YD = ['dolap', YERDE.u, YERDE.s, 0.9, 0.12], Sv = 'cem_s0';
  const TARAMA = [tara(17, 2.2, -0.4, [], [YD, DOLAP]), tara(22, 4.6, -0.4, [], [YD, DOLAP]), tara(29.6, 6.9, 0.5, [[Sv, 13.6, 0.4, 1.12]], [DOLAP]), tara(35.6, 9.2, 0.3, [[Sv, 11.9, 0.75, 1.12]], [DOLAP]), tara(40.8, 10, 0.1, [], [DOLAP]), tara(45.8, 13.9, 0, [], [DOLAP]),
    tara(50.7, 13.9, 0, [[Sv, 12.95, 0.05, 1.12]], [DOLAP]), tara(58, 13.9, 0, [[Sv, 12.7, 0.05, 1.12]], [DOLAP]), tara(61.9, 13.9, 0, [[Sv, 12.62, -0.62, 1.12]], [DOLAP])];

  // ---------------------------------------------------------------- göz ve ekran yazısı
  let OV = [];
  const yolu = (K, t) => { const f = (q) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= q) i++; const a = K[i], b = K[i + 1], k = clamp((q - a[0]) / (b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], k)); }, o = [0, 0, 0, 0, 0], N = 6; for (let j = -N; j <= N; j++) { const v = f(t + j * 0.04); for (let i = 0; i < 5; i++) o[i] += v[i] / (2 * N + 1); } return { u: o[1], s: o[2], h: o[3], p: o[4] }; };
  const goz = (R, k, fov = 68, roll = 0) => { const h = k.h * K8, p = k.p * K8, e = P3(k.u, GOZ, k.s); R.cam = { tx: e[0] + Math.cos(h) * Math.cos(p), ty: e[1] - Math.sin(p), tz: e[2] + Math.sin(h) * Math.cos(p), dist: 1, tilt: p, yaw: Math.atan2(-Math.cos(h), -Math.sin(h)), fov, roll: roll * K8 }; };
  // Borgun terminal yazısı: zeminsiz, harf harf
  const YZ = '#8ff5d8', KIR = '#ff5a3c', yaz = (lt, a, b, tr, x, y, col = YZ, px = 21) => { if (lt < a || lt > b) return; const s = cev(tr); OV.push(({ g, u, W, H }) => { const n = Math.floor((lt - a) * 34); g.save(); g.globalAlpha = 1 - ss(b - 0.2, b, lt); g.font = `700 ${Math.max(11, Math.round(px * u))}px "DejaVu Sans Mono",Consolas,monospace`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 4 * u; g.strokeStyle = '#04080cee'; const q = s.slice(0, n) + (n < s.length ? '█' : ''); g.strokeText(q, x * W, y * H); g.fillStyle = col; g.fillText(q, x * W, y * H); g.restore(); }); };
  const ALT = 0.964, satir = (lt, a, b, s, col) => yaz(lt, a, b, '> ' + s, 0.05, ALT, col, 25);
  const cizOda = (yok = []) => { for (const c of C) if (!yok.includes(c.yer)) vYuzey(c.n, c.p, c.o); };
  const lamba = (u, s) => { const e = 0.85; vYuzey('tupL', [P3(u - 0.4, TAV - 0.02, s - 0.07), P3(u + 0.4, TAV - 0.02, s - 0.07), P3(u + 0.4, TAV - 0.02, s + 0.07), P3(u - 0.4, TAV - 0.02, s + 0.07)], { n: [0, -1, 0], e, tint: [1.6, 1.6, 1.5] }); };

  // ---------------------------------------------------------------- 1. onarım (dışarıdan)
  const onarim = (lt, t, R) => {
    R.amb = [0.1, 0.11, 0.14]; R.harita = 0; R.oz = 0.4; const D = 8.55, dus = clamp((lt - D) / 0.36), ka = dus * dus, tt = (lt > 5 && lt < 5.7 || lt > 8.1 && lt < D) ? Math.sin(lt * 70) * 0.03 : 0, calis = lt < 4.9 || lt > 7.2 && lt < 8.2;
    cizOda(['guney', 'tavan']); const [aw, ah] = boyut('apcA').map((v) => v / 32); vYuzey('apcA', [P3(1.7 - aw / 2, 0.78 + ah * YK, -0.96), P3(1.7 + aw / 2, 0.78 + ah * YK, -0.96), P3(1.7 + aw / 2, 0.78, -0.96), P3(1.7 - aw / 2, 0.78, -0.96)], { n: KUZ, e: 0.12 });
    const kv = calis ? hash(Math.floor(lt * 22)) : 0, bak = lt > 5.8 && lt < 7.1 ? 'w' : 'n';
    vShadow(X0 + 1.7, Z0 - 0.42, 0.42); vBB(`borg_${bak}0`, X0 + 1.7 + (dus > 0.9 ? 0.05 : 0), Z0 - 0.45, { s: 1.12, e: 0.12, y: dus > 0.85 ? -0.06 : 0 });
    if (calis) { vBB('kivil' + (Math.floor(lt * 14) & 3), X0 + 1.72, Z0 - 0.7, { y: 0.62, s: 0.55, e: 0.5, alpha: true, a: 0.9 }); vGlow(X0 + 1.7, 0.95, Z0 - 0.9, 0.3, [0.6, 0.8, 1], 0.5 * kv); R.isik.push({ p: P3(1.7, 0.95, -0.7), renk: '#a8ccff', guc: 1.8 * kv, r: 3.2 }); }
    // Dolap: tabanının sağ köşesinden borgun üstüne devrilir
    const [w, h] = boyut('dolap').map((v) => v / 32 * 1.1), H = h * YK, a = -ka * 66 * K8, kx = 0.78 + w / 2 + tt, c = Math.cos(a), sn = Math.sin(a), n = (x, y) => { const dx = x - w / 2; return P3(kx + dx * c - y * sn, Math.max(0.01, dx * sn + y * c), -0.34); };
    vYuzey('dolap', [n(0, H), n(w, H), n(w, 0), n(0, 0)], { n: KUZ, e: 0.06 }); vShadow(X0 + 0.78, Z0 - 0.35, 0.36);
    lamba(3.4, 0); R.isik.push({ p: P3(3.6, 1.45, 0.5), hedef: P3(1.4, 0.3, -0.7), aci: 60, yum: 0.8, renk: '#ffe2b4', guc: 2.6, r: 8, golge: 1, huzme: 0.12 }, { p: P3(-1.5, 1.3, 0.3), renk: '#7fa0d8', guc: 0.8, r: 4 });
    R.shake = 0.05 * hit(lt, D + 0.33, 9); R.flash = 0.35 * hit(lt, D + 0.33, 12); R.kara = lt > D + 0.52 ? 1 : 0;
    const Bx = X0 + 1.7, Bz = Z0 - 0.45; tell('Rutin onarım. Adım 2 / 4.', Bx, Bz, 1.3, 3.6, lt, BORG, 1.36); tell('Titreşim algılandı.', Bx, Bz, 5.7, 7, lt, BORG, 1.36); tell('Önemsiz.', Bx, Bz, 7.2, 8.4, lt, BORG, 1.36);
  };

  // ---------------------------------------------------------------- 2. lidar
  const Y = [[9, 2.2, -0.4, 0, 2], [18.6, 2.2, -0.4, 0, 2], [21.6, 4.6, -0.4, 0, 2], [23.2, 4.6, -0.4, 0, 2], [24.6, 6.72, -0.4, 0, 1], [24.75, 6.3, -0.4, 0, 1], [26.5, 6.3, -0.4, 0, 1], [27, 6.72, -0.4, 0, 1], [27.15, 6.35, -0.4, 0, 1], [28.2, 6.35, -0.4, 0, 1], [28.9, 6.45, 0.5, 0, 1], [29.4, 6.9, 0.5, 0, 1], [33.6, 6.9, 0.5, 0, 1], [35.4, 9.2, 0.3, 2, 1], [39.6, 9.2, 0.3, 4, 1], [40.6, 10, 0.1, 0, 1], [43.2, 10, 0.1, 0, 1], [45.6, 13.9, 0, 0, 1], [49.6, 13.9, 0, 0, 1], [50.7, 13.9, 0, 180, 0], [68, 13.9, 0, 180, 0]];
  const karlan = (g, W, H, a, t) => { g.save(); g.globalAlpha = a; for (let i = 0; i < 26; i++) { const y = (0.075 + hash(i, Math.floor(t * 24)) * 0.835) * H, h = 1 + hash(i, 7) * H * 0.012; g.fillStyle = hash(i, Math.floor(t * 24) + 3) > 0.5 ? '#cfe8ff' : '#0a1420'; g.fillRect(0, y, W, h); } g.restore(); };
  const lidar = (lt, t, R) => {
    R.amb = [0, 0, 0]; R.harita = 0; R.oz = 0; const k = yolu(Y, t), dur = hit(t, 24.6, 9) + hit(t, 27, 9); goz(R, k, 68, 1.6 * dur); R.shake = 0.02 * dur; R.bulut = TARAMA.filter((q) => t >= q.an && q.an < 57).map((q) => q.b);
    R.bulutGuc = 1 - 0.85 * ss(53.1, 54.9, t);
    if (t < 17) {
      const l = [[10, 'KAFA DARBESİ: 1 DOLAP', KIR], [11.2, 'KAMERA .......... YOK', KIR], [12, 'TERMAL .......... YOK', KIR], [12.8, 'MEZON ........... YOK', KIR], [13.6, 'LIDAR ........... ÇALIŞIYOR', YZ], [14.7, 'GÖREV: ROBOTİĞE GİT', '#ffffff']]; l.forEach(([a, s, c], i) => yaz(t, a, 16.95, s, 0.3, 0.32 + i * 0.075, c, 25)); return;
    }
    for (const q of TARAMA) if (q.an < 57) { const a = hit(t, q.an, 5); if (a > 0.02) OV.push(({ g, W, H }) => { g.save(); g.globalAlpha = a * 0.35; g.strokeStyle = '#8ff5d8'; g.lineWidth = 2; g.beginPath(); g.rect(0, H * 0.072, W, H * 0.856); g.clip(); g.beginPath(); g.arc(W / 2, H / 2, (t - q.an) * W * 0.9, 0, 7); g.stroke(); g.restore(); }); }
    satir(t, 19, 21.4, 'YOL AÇIK.'); satir(t, 23, 24.6, 'YOL AÇIK.'); satir(t, 24.7, 25.8, 'ÇARPMA.', KIR); satir(t, 25.85, 27, 'YOL AÇIK.'); satir(t, 27.05, 28.15, 'ÇARPMA.', KIR); satir(t, 28.2, 29.9, 'CAM OLABİLİR.');
    satir(t, 31, 32.5, 'MÜRETTEBAT: 1'); satir(t, 32.6, 34.6, 'MERHABA.', BORG); satir(t, 36.9, 39.8, 'KİMLİK: CEMAL. DURUM: 04.10\'DAN BERİ KAYIP.'); satir(t, 41.9, 43.8, 'MÜRETTEBAT: 0'); satir(t, 46.2, 48.5, 'ROBOTİK. KAPI KİLİTLİ.'); satir(t, 48.6, 50.65, 'ARKANDA: 1 KİŞİ. 0,9 METRE.', KIR);
    satir(t, 53.1, 54.9, 'KAMERA YENİDEN BAŞLATILIYOR...', '#ffffff');
    if (t > 53.6) OV.push(({ g, W, H }) => karlan(g, W, H, 0.5 * ss(53.6, 54.8, t), t)); R.kara = lt < 0 ? 1 : 0;
  };

  // ---------------------------------------------------------------- 3. kamera geri gelir
  const kamera = (lt, t, R) => {
    R.amb = [0.05, 0.055, 0.07]; R.harita = 0; R.oz = 0.3; goz(R, yolu(Y, t), 68); const D = 63.4, d = clamp((t - D) / 0.5), ka = d * d, tt = t > 62.7 && t < D ? Math.sin(t * 66) * 0.02 : 0;
    cizOda(); for (const [n, u, s, k] of ESYA) { vShadow(X0 + u, Z0 + s, 0.4); vBB(n, X0 + u, Z0 + s, { s: k, e: 0.1 }); } lamba(12, 0); lamba(4, 0); lamba(9.8, 1.6);
    const [w, h] = boyut('dolap').map((v) => v / 32 * 1.1), H = h * YK, [du, ds] = DOLAP2, a = ka * 1.1, q = (x, y) => P3(du + Math.sin(a) * y * 1.1 + tt, y * Math.cos(a) + 0.01, ds + x + ka * y * 0.62 + tt); vShadow(X0 + du, Z0 + ds, 0.42);   // borga bakar; devrilince üstüne gelir
    vYuzey('dolap', [q(w / 2, H), q(-w / 2, H), q(-w / 2, 0), q(w / 2, 0)], { n: DOG, e: 0.08 });
    R.isik.push({ p: P3(12, 1.46, 0), hedef: P3(12, 0, 0.05), aci: 78, yum: 0.8, renk: '#ffeccd', guc: 2.6, r: 7, golge: 1, huzme: 0.08 }, { p: P3(4, 1.4, 0), renk: '#ffd9a0', guc: 1.8, r: 5 }, { p: P3(9.8, 1.35, 1.6), renk: '#cfe0ff', guc: 0.9, r: 4 }, { p: P3(14.2, 1.3, 0.3), renk: '#dfe8ff', guc: 0.8, r: 4 });
    R.bulut = TARAMA.filter((z) => z.an > 57 && t >= z.an && !(z.an < 60 && t > 61.9)).map((z) => z.b); R.bulutGuc = 1.15; const kar = 1 - ss(55, 55.6, t); if (kar > 0) OV.push(({ g, W, H }) => karlan(g, W, H, 0.7 * kar, t));
    satir(t, 55.7, 57.7, 'KAMERA: KİMSE YOK.', '#ffffff'); satir(t, 58.7, 60.4, 'LIDAR: 1 KİŞİ.', KIR); tell('Eldiven alıp çıkacağım.', X0 + 12.7, Z0 + 0.05, 60.2, 62, t, CEM, 1.42); satir(t, 62.7, 63.7, 'TİTREŞİM ALGILANDI.', BORG);
    R.shake = 0.05 * hit(t, 63.88, 8); R.kara = t > 63.92 ? 1 : 0; yaz(t, 64.5, 67.4, 'UNIT OFFLINE', 0.4, 0.48, KIR, 27);
  };

  const cek = [[0, 'bos', [[0, X0, 1, Z0, 1, 0, 0]]]], dis = [[0, 'bos', [[0, X0 + 1.5, 0.72, Z0 - 0.4, 6.4, 13, -10], [4.7, X0 + 1.5, 0.72, Z0 - 0.4, 5.4, 13, -4]]], [4.7, 'bos', [[0, X0 + 1.25, 0.78, Z0 - 0.4, 4.3, 9, 10], [4.4, X0 + 1.35, 0.78, Z0 - 0.4, 3.9, 9, 6]]]];
  const SCENES = [
    { id: 'onarim', dur: 9.3, sert: true, card: ['SAAT 05.20', 'LIDAR'], shots: dis, draw: onarim },
    { id: 'lidar', dur: 45.7, sert: true, card: ['', ''], shots: cek, draw: lidar },
    { id: 'kamera', dur: DUR - 55, sert: true, card: ['', ''], shots: cek, draw: kamera },
  ];
  const film = M.bitir(SCENES, { kapak: 52, nota: LD_SES, kart: (c) => { c.g.fillStyle = '#07070d'; const b = Math.round(c.H * 0.072); c.g.fillRect(0, 0, c.W, b); c.g.fillRect(0, c.H - b, c.W, b); OV.forEach((f) => f(c)); } }), cizim = film.render;
  film.render = (t) => { OV = []; cizim(t); };
  return film;
};
