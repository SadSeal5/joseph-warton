'use strict';
/* Yutak: bakım koridoru insan yutuyor. Film baştan sona yutulanların gözünden çekilir; canavar yoktur, koridorun kendisi canlıdır.
   Koridor her karede yeniden kurulur: duvar paneli yerinde durur, et onun arkasından gürültüyle dışarı taşar (kabuk), nefes alır ve kapanır.
   Yerel eksen: u koridor boyunca (0 kapı, UZ köşe), s enine (- sol, + sağ), y yükseklik. Köşeyi dönünce aynı koridor yeniden başlar. Işıklar: src/film25/motor.js (isik: true) */
const FILM = async () => {
  const DUR = 108.5, UZ = 11, G = 0.9, TAV = 1.5, GOZ = 0.98, X0 = 30, Z0 = 40, K8 = Math.PI / 180;
  const T = { cem: 0, mely: 50, sen: 90.5 };
  const SETS = { bos: { rgn: [4, 8, 4, 8], tavan: true, empty: true, kis: 1.15, hale: 0.6, boost: [], build: { x: 5, z: 5, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: ['#'] } } };
  const M = await MOTOR25({ assets: YT_ASSETS, SETS, ITEMS: {}, dur: DUR, isik: true });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vYuzey, vGlow, vBB, tell, boyut } = M;
  const CEM = '#e8e4d8', MELY = '#ffa040';
  let OV = [];
  const soz = (lt, a, b, s, col, y = 0.835) => { if (lt >= a && lt <= b) OV.push(({ txt }) => txt(s, 0.5, y, 25, col, 700, 'center', ss(a, a + 0.14, lt) * (1 - ss(b - 0.2, b, lt)))); };

  // ---------------------------------------------------------------- koridor
  const duz = (u, s, y) => [X0 + s, y, Z0 - u], don = (u, s, y) => duz(UZ + G - s, G + u, y);           // don: köşeden sonraki koridor
  const nrm = (P, ic) => { const a = [0, 1, 2].map((i) => P[1][i] - P[0][i]), b = [0, 1, 2].map((i) => P[3][i] - P[0][i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1, k = (n[0] * ic[0] + n[1] * ic[1] + n[2] * ic[2] < 0 ? -1 : 1) / l; return n.map((v) => v * k); };
  const yon = (F, u, s, y) => { const a = F(u, s, y), b = F(0, 0, 0); return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; };
  // Düz levhalar. yan: -1 sol duvar, 1 sağ duvar; ic: duvardan içeri uzaklık. Bakan kişi sprite'ı doğru yönde görür
  const yanL = (F, n, yan, u0, u1, y0, y1, ic, o = {}) => { const [a, b] = yan < 0 ? [u0, u1] : [u1, u0], s = yan * (G - ic); vYuzey(n, [F(a, s, y1), F(b, s, y1), F(b, s, y0), F(a, s, y0)], { n: yon(F, 0, -yan, 0), e: 0.05, ...o }); };
  const karsi = (F, n, s0, s1, y0, y1, u, geri, o = {}) => { const [a, b] = geri ? [s1, s0] : [s0, s1]; vYuzey(n, [F(u, a, y1), F(u, b, y1), F(u, b, y0), F(u, a, y0)], { n: yon(F, geri ? 1 : -1, 0, 0), e: 0.05, ...o }); };
  const yatay = (F, n, u0, u1, s0, s1, y, ust, o = {}) => vYuzey(n, [F(u1, s0, y), F(u1, s1, y), F(u0, s1, y), F(u0, s0, y)], { n: [0, ust ? -1 : 1, 0], e: 0.04, ...o });
  // Yerde duran eşya: yat 0 dik, 1 yere serili; tabanı bakana yakındır
  const yerde = (F, n, u, s, sc, yat = 0.35, o = {}) => { const [w, h] = boyut(n).map((v) => v / 32 * sc), Q = o.ters ? [2, 3, 0, 1] : [0, 1, 2, 3], a = yat * 80 * K8, d = o.geri ? -1 : 1, U = h * Math.sin(a) * d, Y = h * Math.cos(a) + 0.02, x = w / 2 * d, p = [F(u + U, s - x, Y), F(u + U, s + x, Y), F(u, s + x, 0.02), F(u, s - x, 0.02)]; vYuzey(n, Q.map((i) => p[i]), { e: 0.1, ...o }); };

  const vn = (a, b, c) => { const i = Math.floor(a), j = Math.floor(b), x = ss(0, 1, a - i), y = ss(0, 1, b - j), q = (p, r) => hash(p + c * 17, r + c * 5); return lerp(lerp(q(i, j), q(i + 1, j), x), lerp(q(i, j + 1), q(i + 1, j + 1), x), y); };
  const gur = (u, v, c) => vn(u * 1.3, v * 2.1, c) * 0.72 + vn(u * 3.1, v * 4.3, c + 9) * 0.28;
  // Etin panelden içeri taşma miktarı. st.et(u): 0 yok, 1 her yer; st.kapan: bu u'da bogaz tamamen kapalı (st.kyon yönünde açılır)
  const bogaz = (st, u) => (st.kapan == null ? 0 : st.kyon > 0 ? 1 - ss(st.kapan, st.kapan + 3.2, u) : ss(st.kapan - 3.2, st.kapan, u));
  const tasma = (st, u, v, c, t) => {
    const e = st.et ? st.et(u) : 0, q = bogaz(st, u); if (e <= 0.02 && q <= 0) return -1;
    const n = gur(u, v, c), hav = Math.sin(t * (st.hiz || 1.5) - u * 0.55 + c) * 0.035 * (st.nefes ?? 1) * clamp(e * 1.4);
    return Math.min(G + 0.02, Math.min(0.3, (Math.max(e, q) * 1.3 - n) * 0.27) + hav + q * 0.86 * (0.9 + 0.2 * n) + (st.titre ? Math.sin(t * 34 + u * 4) * 0.012 * st.titre : 0));
  };
  const ET_TON = [1.0, 0.86, 0.86], BOL = 4;
  const kabuk = (F, st, t, c, yer, ic, sprite, i) => {                          // bir karoluk et örtüsü, 4x4 parça
    const V = [], B = BOL; let mx = -1;
    for (let a = 0; a <= B; a++) for (let b = 0; b <= B; b++) { const u = i + a / B, d = tasma(st, u, b / B * 1.5, c, t); mx = Math.max(mx, d); V.push([u, b / B, d]); }
    if (mx < 0.004) return;
    const P = V.map(([u, v, d]) => F(...yer(u, v, Math.max(-0.05, d))));
    for (let a = 0; a < B; a++) for (let b = 0; b < B; b++) {
      const q = [a * (B + 1) + b, (a + 1) * (B + 1) + b, (a + 1) * (B + 1) + b + 1, a * (B + 1) + b + 1]; if (Math.max(...q.map((k) => V[k][2])) < 0.01) continue;
      const p = q.map((k) => P[k]), s = 32 / B, k = 0.72 + 0.28 * clamp((V[q[0]][2] + V[q[2]][2]) * 4);
      vYuzey(sprite, p, { crop: [a * s, b * s, (a + 1) * s, (b + 1) * s], n: nrm(p, yon(F, ...ic)), e: 0.05, tint: ET_TON.map((x) => x * k) });
    }
  };
  const dolap = (F, u, acik) => {
    const n = acik ? 'dolapA' : 'dolap', [w, h] = boyut(n).map((v) => v / 32), H = Math.min(1.36, h * 1.2); yanL(F, n, -1, u, u + w, 0, H, 0.36);
    for (const [x, g] of [[u + 8 / 32, 0], [u + 23 / 32, 1]]) karsi(F, 'dolap', -G, -G + 0.35, 0, H * 0.96, x, g, { crop: [14, 6, 17, 24], tint: [0.62, 0.64, 0.68] });
  };
  const kapi = (F, k, u = 0, o = {}) => {                                     // kapı duvarı: iki yüzü de çizilir
    for (const g of [0, 1]) { const x = u + (g ? 0.02 : -0.02); karsi(F, 'kapi' + Math.round(clamp(k) * 7), -0.62, 0.62, 0, 1.42, x, g, { e: 0.06 }); for (const s of [-1, 1]) karsi(F, 'duvar', Math.min(s * G, s * 0.62), Math.max(s * G, s * 0.62), 0, TAV, x, g, { crop: [0, 0, 9, 40] }); karsi(F, 'duvar', -0.62, 0.62, 1.42, TAV, x, g, { crop: [0, 0, 32, 3] }); if (o.tek) break; }
  };
  /* st: { et(u), nefes, hiz, kapan, kyon, titre, tabela: 'sag'|'sol', dolap: 0|1, islak, eldiven: u, ampul: 0..1, kapi: 0..1 | null, son: başta kapı yerine duvar, tabelalar, leke } */
  const koridor = (F, st, t, u0 = 0, u1 = UZ) => {
    const a0 = Math.floor(u0), a1 = Math.ceil(u1) + (u1 >= UZ ? 2 : 0);
    for (let i = a0; i < a1; i++) {
      const h = hash(i, 5);
      for (const yan of [-1, 1]) if (i < UZ || yan < 0) yanL(F, 'duvar', yan, i, i + 1, 0, TAV, 0, { tint: [0.92 + h * 0.16, 0.92 + h * 0.14, 0.95 + h * 0.1] });
      if (i < UZ) for (const [y, k] of [[1.16, 1], [1.02, 0.6]]) yanL(F, 'boru', 1, i, i + 1, y, y + 0.13 * (k === 1 ? 1.2 : 0.9), 0.05, { tint: [k * 0.95, k * 0.85, k * 0.75] });
      for (const s of [-1, 0]) {
        const pas = hash(i + 3, s + 2) > 0.62; yatay(F, pas ? 'zeminP' : 'zemin', i, i + 1, s, s + 1, 0, 0); yatay(F, 'zemin', i, i + 1, s, s + 1, TAV, 1, { tint: [0.8, 0.8, 0.86] });
        if (st.islak) yatay(F, 'islak', i, i + 1, s, s + 1, 0.012, 0, { alpha: true, a: 1, tint: [1.1, 1.3, 1.5] });
      }
      if (st.et || st.kapan != null) {
        kabuk(F, st, t, 1, (u, v, d) => [u, -G + d, TAV - v * TAV], [0, 1, 0], 'et' + (i & 3), i); if (i < UZ) kabuk(F, st, t, 2, (u, v, d) => [u, G - d, TAV - v * TAV], [0, -1, 0], 'et' + ((i + 1) & 3), i);
        kabuk(F, st, t, 3, (u, v, d) => [u, lerp(-1, 1, v), Math.max(-0.02, d * 0.75 - 0.02)], [0, 0, 1], 'et' + ((i + 2) & 3), i); kabuk(F, st, t, 4, (u, v, d) => [u, lerp(-1, 1, v), TAV - d * 0.8], [0, 0, -1], 'et' + ((i + 3) & 3), i);
      }
    }
    if (u1 >= UZ) {                                                            // köşe: karşı duvar, tabela, tek ampul
      const E = UZ + 2 * G; for (const s of [-1, 0]) karsi(F, 'duvar', Math.max(-G, s), Math.min(G, s + 1), 0, TAV, E, 0, { crop: s < 0 ? [3, 0, 32, 40] : [0, 0, 29, 40] });
      for (const s of [-1, 0]) { yatay(F, 'zemin', UZ + 1, E, s, s + 1, 0, 0); yatay(F, 'zemin', UZ + 1, E, s, s + 1, TAV, 1); } yanL(F, 'duvar', -1, UZ + 1, E, 0, TAV, 0, { crop: [0, 0, 26, 40] });
      if (st.tabela) karsi(F, 'tab_' + st.tabela, -0.36, 0.36, 0.8, 1.0, E - 0.03, 0, { e: 0.1 + 0.25 * (st.ampul ?? 1) });
      karsi(F, (st.ampul ?? 1) > 0.3 ? 'ampul' : 'ampulS', -0.11, 0.11, 1.1, 1.36, E - 0.04, 0, { e: 0.5 * (st.ampul ?? 1) + 0.03 }); if ((st.ampul ?? 1) > 0.05) vGlow(...F(E - 0.1, 0, 1.2), 0.34, [1, 0.74, 0.4], 0.5 * (st.ampul ?? 1));
      if (st.et) { const e = st.et(UZ + 1); if (e > 0.05) etDuvar(F, E, 0, t, e, st.nefes ?? 1); }
    }
    if (st.dolap != null) dolap(F, 3.2, st.dolap);
    if (st.eldiven != null) yerde(F, 'eldiven', st.eldiven, 0, 0.62, st.eyat ?? 0.35, { geri: st.geri, e: 0.06 });
    if (st.kapi != null) kapi(F, st.kapi);
    if (st.son) { for (const s of [-1, 0]) karsi(F, 'duvar', Math.max(-G, s), Math.min(G, s + 1), 0, TAV, 0, 1); if (st.son > 0.02) etDuvar(F, 0, 1, t, st.son, 1.4); }
  };
  // Koridoru kapatan et yüzeyi (geri: +u yönüne bakar)
  const etDuvar = (F, u, geri, t, e, nef = 1, sg = G, it = 0) => {
    const B = 8, d = (s, y) => Math.min(0.42, (e * 1.35 - gur(s * 0.9 + 4, y, 6)) * 0.34) * Math.cos(clamp(Math.abs(s) / (sg + 0.2)) * 1.2) + Math.sin(t * 1.9 + s * 2 + y) * 0.03 * nef * e + it * Math.cos(clamp(Math.hypot(s, y - 0.75) / 1.1) * 1.57), k = geri ? 1 : -1;
    for (let a = 0; a < B; a++) for (let b = 0; b < B; b++) {
      const S = [a, a + 1].map((q) => lerp(-sg, sg, q / B)), Y = [b, b + 1].map((q) => q / B * TAV), c = (s, y) => F(u + k * (0.03 + Math.max(-0.05, d(s, y))), s, y), p = [c(S[0], Y[1]), c(S[1], Y[1]), c(S[1], Y[0]), c(S[0], Y[0])]; if (Math.max(d(S[0], Y[0]), d(S[1], Y[1]), d(S[0], Y[1])) < 0) continue;
      vYuzey('et' + ((a >> 2) + 2 * (b >> 2)), p, { crop: [(a % 4) * 8, 24 - (b % 4) * 8, (a % 4) * 8 + 8, 32 - (b % 4) * 8], n: nrm(p, yon(F, k, 0, 0)), e: 0.05, tint: ET_TON });
    }
  };

  // ---------------------------------------------------------------- göz: anahtar kareler [t, u, s, h, p] (h sağa derece, p aşağı derece); köşeler yumuşar
  const yolu = (K, t) => { const f = (q) => { let i = 0; while (i < K.length - 2 && K[i + 1][0] <= q) i++; const a = K[i], b = K[i + 1] || a, k = b === a ? 0 : clamp((q - a[0]) / (b[0] - a[0])); return a.map((v, j) => lerp(v, b[j], k)); }, o = [0, 0, 0, 0, 0], N = 8; for (let j = -N; j <= N; j++) { const v = f(t + j * 0.045); for (let i = 0; i < 5; i++) o[i] += v[i] / (2 * N + 1); } return { u: o[1], s: o[2], h: o[3], p: o[4] }; };
  let E = null;                                                                // karenin gözü: elde tutulanlar ve fener buna göre çizilir
  const goz = (R, k, o = {}) => {
    const h = k.h * K8, p = k.p * K8, e = duz(k.u, k.s, o.y ?? GOZ), f = [Math.sin(h) * Math.cos(p), -Math.sin(p), -Math.cos(h) * Math.cos(p)], sg = [Math.cos(h), 0, Math.sin(h)], fov = o.fov || 62;
    const ust = [sg[1] * f[2] - sg[2] * f[1], sg[2] * f[0] - sg[0] * f[2], sg[0] * f[1] - sg[1] * f[0]];
    E = { e, f, sg, ust, yar: Math.tan(fov / 2 * K8) }; R.cam = { tx: e[0] + f[0], ty: e[1] + f[1], tz: e[2] + f[2], dist: 1, tilt: p, yaw: -h, fov, roll: (o.roll || 0) * K8 };
  };
  // Ekranın önünde tutulan sprite. x, y: kare yüksekliğinin yarısı cinsinden (alt kenar -1); k: piksel boyu; rot: derece
  const elde = (n, x, y, k, rot = 0, o = {}) => {
    const [w, h] = boyut(n), c = Math.cos(rot * K8), s = Math.sin(rot * K8), D = o.D || 0.42, Y = E.yar * D, fl = o.ayna ? -1 : 1;
    vYuzey(n, [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => { const px = a * w / 2 * k * fl, py = b * h / 2 * k, X = (x + px * c - py * s) * Y, V = (y + px * s + py * c) * Y; return E.e.map((q, i) => q + E.f[i] * D + E.sg[i] * X + E.ust[i] * V); }), { n: E.f.map((v) => -v), alpha: o.a != null, a: o.a ?? 1, e: o.e ?? 1, tint: o.ton || [0.3, 0.29, 0.28] });
  };
  const fener = (R, t, k, o = {}) => {                                        // eldeki fenerin ışığı; el biraz geriden gelir
    if (k <= 0.01) return; const q = o.gec ? yolu(o.gec, t - 0.16) : null, h = ((q ? q.h : 0) + Math.sin(t * 0.9) * 1.6 + (o.h || 0)) * K8, p = ((q ? q.p : 0) + 3 + Math.sin(t * 1.3) * 1.1 + (o.p || 0)) * K8, e = E.e.map((v, i) => v + E.f[i] * 0.55 + E.sg[i] * 0.2 - (i === 1 ? 0.14 : 0));   // elin önünden çıkar: kendi elini aydınlatmaz
    R.isik.push({ p: e, hedef: [e[0] + Math.sin(h) * Math.cos(p) * 4, e[1] - Math.sin(p) * 4, e[2] - Math.cos(h) * Math.cos(p) * 4], aci: 33, yum: 0.95, renk: '#fff0d2', guc: 3.4 * k, r: 14, golge: 1, huzme: 0.2 }, { p: E.e.map((v, i) => v + E.f[i] * 0.9), renk: '#e8d8c0', guc: 0.16 * k, r: 3.2 });
  };
  const elFener = (t, kol, o = {}) => { const x = 0.86 + Math.sin(t * 0.9) * 0.015 + (o.x || 0), y = -0.6 + Math.sin(t * 1.3) * 0.014 + (o.y || 0); elde('fener', x, y, 0.03, 194, { ton: [0.34, 0.34, 0.4] }); elde(kol, x + 0.12, y - 0.3, 0.062, 12, { D: 0.41, ton: [0.36, 0.34, 0.32] }); };
  const ampul = (R, F, k) => { if (k > 0.03) R.isik.push({ p: F(UZ + 1.45, 0, 1.26), hedef: F(UZ + 0.5, 0, 0), aci: 72, yum: 0.7, renk: '#ffb566', guc: 1.9 * k, r: 5.5, golge: 0, huzme: 0.1 }); };
  const nefes = (t, d, g = 1) => { const u = (t % d) / 1.5; if (u < 1) { const a = 0.05 * Math.sin(u * 3.14) * g; for (let i = 0; i < 3; i++) elde('halo', -0.05 + i * 0.13 + u * 0.1, -0.52 + u * 0.3 + (i & 1) * 0.07, 0.02 + u * 0.02, 0, { a, ton: [0.7, 0.75, 0.85] }); } };
  const karan = (R) => { R.amb = [0.012, 0.012, 0.016]; R.harita = 0; R.oz = 0.09; };
  const titrek = (t, a, b) => (t < a || t > b ? 1 : hash(Math.floor(t * 17), 3) > 0.5 ? 1 : 0.06);

  // ---------------------------------------------------------------- 1. Asistan
  const C1 = [[0, -1.7, 0, 0, 2], [3, -1.7, 0, 0, 2], [4.6, 0.6, 0, 0, 3], [5.3, 1.1, 0, -4, 4], [7.2, 3.2, 0.12, -16, 2], [8, 4, 0.1, 6, 3], [11, 9.6, 0, 0, 7], [11.7, 10.2, 0, 0, 12], [12.4, 10.4, 0, 0, 9], [13.1, 11.7, 0, 60, 3], [13.6, 11.9, 0, 90, 2], [14.4, 11.9, 0, 90, 2]];
  const C2 = [[14, -0.9, 0, 0, 2], [15, -0.9, 0, 0, 2], [16.6, 1.1, 0.05, 0, 6], [17.8, 2.6, 0.25, -34, 4], [18.9, 2.9, 0.3, -48, 5], [19.7, 3.7, 0.1, 4, 5], [22.2, 9.6, 0, 0, 3], [22.7, 10.2, 0, 0, 2], [23.2, 11.6, 0, 60, 3], [23.7, 11.9, 0, 90, 2], [24.6, 11.9, 0, 90, 2]];
  const C3 = [[24, -0.9, 0, 0, 2], [25.4, -0.9, 0, 0, 2], [28, 2.2, 0, 22, 4], [29.4, 3.4, 0, -20, 3], [33.6, 9.4, 0, 0, 8], [34.6, 10.6, 0, 0, 30], [35.2, 10.75, 0, 0, 34], [38.4, 10.75, 0, 0, 34], [38.9, 10.7, 0, 30, 14], [39.5, 10.3, 0, 180, 2], [40, 9.8, 0, 180, 2], [41.4, 3.9, 0, 180, 2], [42.1, 3.6, 0, 180, 1], [43, 3.7, 0, 180, 2], [45.8, 8.6, 0, 180, 1], [47, 9.8, 0, 184, -2], [48.4, 9.9, 0, 176, -8]];
  const cemal = (lt, t, R) => {
    karan(R); const yak = lt > 1.1 ? titrek(lt, 1.1, 1.35) : 0;
    if (lt < 14.2) {
      const k = yolu(C1, lt), a = titrek(lt, 11.55, 12.35) * (lt > 11.7 && lt < 12.2 ? 0 : 1); goz(R, k);
      koridor(duz, { tabela: 'sag', dolap: 0, eldiven: lt < 11.95 ? UZ + 0.95 : null, ampul: a, kapi: ss(2.1, 3, lt) * (1 - ss(6, 6.7, lt)) }, t, -3); if (lt > 8.5) koridor(don, S2(t), t);
      ampul(R, lt > 12.6 ? don : duz, a); fener(R, lt, yak, { gec: C1 }); if (lt < 4) R.isik.push({ p: duz(-2.2, 0, 1.4), renk: '#7f93b8', guc: 0.32 * ss(0.2, 1, lt), r: 3 });
      soz(lt, 3.6, 5.6, 'Eldiven alıp çıkacağım.', CEM);
    } else if (lt < 24.2) {
      const a = titrek(lt, 21.6, 22.5), k = yolu(C2, lt); goz(R, k); koridor(duz, { ...S2(t), eldiven: lt < 22 ? UZ + 0.95 : null, ampul: a }, t); if (lt > 19.5) koridor(don, S3(t, 0.32), t);
      ampul(R, lt > 23 ? don : duz, a * (lt > 23 ? 0.6 : 1)); fener(R, lt, titrek(lt, 21.2, 21.6), { gec: C2 }); soz(lt, 16.9, 18.7, 'Buradan geçmiştim.', CEM);
    } else {
      const kc = lt < 41.9 ? null : lerp(-3.2, 9.4, Math.pow(clamp((lt - 41.9) / 5.6), 1.35)), e = lerp(0.32, 0.78, ss(26, 38, lt)), dus = ss(45.9, 46.5, lt), k = yolu(C3, lt); goz(R, k, { y: lerp(GOZ, 0.55, ss(46.2, 47.2, lt)), roll: 9 * ss(46.2, 47.4, lt), fov: 62 + 10 * ss(42, 46, lt) });
      const al = ss(35.1, 36, lt) * (1 - ss(38.2, 38.6, lt));
      koridor(duz, { ...S3(t, e), hiz: lerp(1.4, 3.2, ss(38, 44, lt)), nefes: lerp(1, 1.8, ss(30, 42, lt)), eldiven: lt < 37.5 ? UZ + 0.55 : null, eyat: lerp(0.35, 0.8, ss(33, 35, lt)), ampul: 0.6 * (1 - ss(38.4, 38.7, lt)), son: lt > 38.6 ? 0.04 + ss(41.4, 42.4, lt) : 0, kapan: kc, kyon: 1, tabela: lt < 38 ? 'sol' : null }, t);
      if (lt > 30 && lt < 39.4) koridor(don, { et: () => e, nefes: 1.4, kapan: 3.4, kyon: -1 }, t, 0, 5);
      if (lt > 39 && lt < 43) karsi(duz, 'tab_sag', -0.36, 0.36, 0.8, 1.0, 0.06, 1, { e: 0.12 });
      ampul(R, duz, 0.6 * (1 - ss(38.4, 38.7, lt)));
      if (al > 0) { elde('kol_cem', 0.16, lerp(-1.9, -0.66, al), 0.082, 6, { ton: [0.42, 0.38, 0.34] }); }
      if (dus < 0.5) fener(R, lt, (lt > 42 ? titrek(lt, 42, 46) * 0.9 + 0.1 : 1), { gec: C3 });
      else { const y = 0.12, d = clamp((lt - 45.9) * 2); R.isik.push({ p: duz(k.u - 0.9, 0.3, y), hedef: duz(k.u - 4, lerp(1.4, -0.2, d), 0.5), aci: 48, yum: 0.8, renk: '#fff0d2', guc: 3 * titrek(lt, 46.9, 48), r: 9, golge: 1, huzme: 0.3 }, { p: duz(k.u - 0.7, 0, 1.0), renk: '#c04436', guc: 1.5, r: 4 }); }
      R.shake = 0.012 * ss(41.8, 45, lt); R.kara = kc == null ? 0 : Math.max(ss(2.5, 1.75, k.u - kc), ss(47.6, 48, lt)); soz(lt, 36.3, 38, 'İçi sıcak.', CEM);
    }
    if (lt < 45.9 && lt > 0.6) elFener(lt, 'kol_cem', { y: lt < 1.1 ? -0.3 : 0 });
    if (lt < 45.4) { const g = lt > 33 ? ss(33.6, 34.6, lt) * 0.9 : 0; elde('canta', -0.98, -0.98 - g + Math.sin(lt * 1.1) * 0.012, 0.042, 5, { ton: [0.26, 0.27, 0.32] }); }
    if (lt < 46) nefes(lt, lt < 24 ? 3.4 : lt < 38 ? 2.6 : 1.6);
  };
  const S2 = () => ({ tabela: 'sol', dolap: 1, islak: 1, eldiven: UZ + 0.95, ampul: 1 });
  const S3 = (t, e) => ({ tabela: 'sol', dolap: 1, islak: 1, eldiven: UZ + 0.55, ampul: 0.6, et: (u) => e * clamp(0.55 + u * 0.06) });

  // ---------------------------------------------------------------- 2. Mely
  const L1 = [[0, 0.7, 0, 0, 4], [2.6, 0.7, 0, 0, 4], [5, 3.7, 0, 0, 18], [5.6, 3.9, 0, 0, 34], [11.6, 3.9, 0, 0, 36], [12.4, 3.9, 0, 0, 12], [13.2, 4, 0, 0, 10], [16.6, 9.6, 0, 0, 10], [17.4, 10, 0, 0, 22], [18.6, 10, 0, 0, 20], [19.3, 10, -0.1, 58, 0], [22, 10, -0.2, 78, -1], [22.9, 10, -0.1, -40, 0], [23.4, 10, 0, -76, 0], [25.6, 10, 0.15, -82, 0], [26.6, 10, 0, -170, 2], [27.2, 9.6, 0, -180, 2], [31.6, 2.2, 0, -180, 1], [32.6, 1.75, 0, -180, 1], [36, 1.8, 0, -180, 1], [38.6, 3.6, 0, -180, 0], [39.6, 3.7, 0, -180, -3]];
  const SILME = [6.4, 7.8, 9.2, 10.6];
  const mely = (lt, t, R) => {
    karan(R); const k = yolu(L1, lt), kacis = lt > 25.8, sil = SILME.reduce((a, s) => Math.max(a, 1 - Math.abs(lt - s - 0.45) / 0.6), 0);
    goz(R, k, { y: GOZ - 0.06, fov: 62 + 8 * ss(26, 29, lt), roll: 4 * ss(37.6, 39.4, lt) }); const titre = SILME.reduce((a, s) => a + (lt > s + 0.25 && lt < s + 1 ? 1 - (lt - s - 0.25) / 0.75 : 0), 0), ic = ss(18, 26, lt);
    const patla = ss(35.6, 38.8, lt);
    koridor(duz, { tabela: 'sag', dolap: 0, eldiven: lt < 26 ? UZ + 0.95 : null, ampul: lt < 26.4 ? titrek(lt, 25.6, 26.4) : 0, kapi: lt < 32.9 ? 0 : ss(32.9, 33.8, lt), titre: titre + (lt > 19.6 && lt < 21.6 ? 0.8 : 0) + (lt > 23.4 && lt < 25.2 ? 1 : 0), et: ic > 0 ? (u) => ic * 0.34 + ss(26.5, 31, lt) * 0.42 + titre * 0.05 : null, nefes: 1 + ss(26, 30, lt), hiz: 1.5 + ss(26, 30, lt) * 2, kapan: patla > 0 ? lerp(-3, 3.2, patla) : null, kyon: 1 }, t);
    if (lt > 13 && lt < 27) koridor(don, { dolap: 0 }, t, 0, 7);
    // Yerdeki leke her silişte solar ve geri gelir; iz ampule doğru uzar
    const solma = SILME.reduce((a, s) => a * (1 - 0.8 * ss(s + 0.1, s + 0.8, lt) * (1 - ss(s + 1, s + 1.35, lt))), 1), kan = (n, u, s, r, a) => yatay(duz, n, u - r, u + r, s - r, s + r, 0.02, 0, { alpha: true, a, e: 0.05, tint: [0.68, 0.6, 0.6] });
    kan('kan5', 5.05, -0.05, 0.42, 0.95 * solma); kan('kan2', 5.1, 0, 0.3 + 0.12 * ss(6, 11, lt), 0.9 * solma * ss(6, 11, lt));
    for (let i = 0; i < 6; i++) kan('kan' + [3, 6, 4, 7, 3, 1][i], 6 + i * 0.95, (hash(i, 8) - 0.5) * 0.5, 0.36, 0.9 * ss(11.6 + i * 0.25, 12 + i * 0.25, lt));
    if (lt < 26.2) { yerde(duz, 'fener', 5.5, 0.42, 0.55, 0.95, { ters: 1 }); R.isik.push({ p: duz(5.62, 0.4, 0.13), hedef: duz(9, -0.7, 0.25), aci: 24, yum: 0.7, renk: '#fff0d2', guc: 2.2 * titrek(lt, 7, 7.3), r: 7, golge: 1, huzme: 0.3 }); }
    if (kacis) {                                                               // tabelaların hepsi içeriyi gösterir
      for (let i = 0; i < 5; i++) for (const y of [-1, 1]) yanL(duz, y < 0 ? 'tab_sag' : 'tab_sol', y, 1.1 + i * 1.75, 1.85 + i * 1.75, 0.74, 0.95, 0.3, { e: 0.3 });
      fener(R, lt, titrek(lt, 31, 31.5) * (lt > 38 ? titrek(lt, 38, 40) : 1), { gec: L1 });
    } else if (lt < 26.4) { ampul(R, duz, titrek(lt, 25.6, 26.4)); for (const u of [1.4, 5.4]) R.isik.push({ p: duz(u, 0, 1.38), hedef: duz(u, 0, 0), aci: 74, yum: 0.8, renk: '#ffd9a8', guc: 2.6 * (1 - ss(18, 25, lt) * 0.85) * (titre > 0.4 ? 0.6 + 0.4 * hash(Math.floor(lt * 20)) : 1), r: 4.2 }); if (E && lt > 12) R.isik.push({ p: duz(k.u, 0, 1.3), renk: '#ffe0b8', guc: 0.3 + 0.35 * ss(18, 20, lt), r: 3.6 }); }
    if (lt > 34.5) R.isik.push({ p: duz(k.u - 0.8, 0, 1), renk: '#c04436', guc: 1.3 * ss(34.6, 36.6, lt), r: 4 });
    if (lt > 33 && lt < 38.9) { const a = ss(32.9, 34, lt); etDuvar(duz, -0.32, 1, t, 0.9 * a + 0.2, 2.2, 0.8, 0.5 * ss(34.6, 36.2, lt)); }
    R.shake = 0.01 * (ss(34, 36, lt) + titre * 0.5); R.kara = Math.max(ss(39, 39.4, lt), patla > 0 ? ss(2.35, 1.65, k.u - lerp(-3, 3.2, patla)) : 0, lt < 0.3 ? 1 - lt / 0.3 : 0);
    if (!kacis) { const g = ss(5.2, 5.8, lt) * (1 - ss(11.6, 12.2, lt)), sw = Math.sin((lt - 6.4) * 4.49) * 0.24 * (lt > 6.3 && lt < 11.9 ? 1 : 0); elde('paspas', lerp(0.86, 0.36, g) + sw * 1.3, lerp(-0.86, -0.42, g) + Math.sin(lt * 1.1) * 0.012, 0.046, -86 - sw * 50, { ton: [0.34, 0.33, 0.35] }); elde('kol_mely', lerp(1.24, 0.82, g) + sw * 0.9, lerp(-1.24, -0.92, g), 0.06, 14, { D: 0.41, ton: [0.4, 0.36, 0.34] }); }
    else if (lt < 38.6) elFener(lt, 'kol_mely', { y: -0.5 * (1 - ss(26.2, 26.9, lt)) });
    if (lt < 38.8) nefes(lt, lt < 18 ? 3.6 : lt < 26 ? 2.6 : 1.5);
    soz(lt, 3.4, 5.1, 'Yine mi ya.', MELY); soz(lt, 11.5, 13.2, 'Bu boya değil.', MELY); soz(lt, 21.6, 22.9, 'Kim var orada?', MELY);
    tell('Eldiven alıp çıkacağım.', ...duz(10.35, G - 0.05, 0).filter((_, i) => i !== 1), 19.5, 21.4, lt, CEM, 0.86);
    tell('Kim var orada?', ...duz(10.2, -G + 0.05, 0).filter((_, i) => i !== 1), 23.7, 25.6, lt, MELY, 0.86);
  };

  // ---------------------------------------------------------------- 3. Sen
  const N1 = [[0, 9.4, 0, 180, 3], [6, 7.6, 0, 180, 2]], N2 = [[5.8, -1.75, 0, 0, 3], [11.4, -1.6, 0, 0, 3], [13.4, 0.8, 0, 0, 3], [17, 9.4, 0, 0, 5], [18, 10.6, 0, 0, 8]];
  const sen = (lt, t, R) => {
    karan(R); const b = Math.sin(lt * 1.9);
    if (lt < 5.8) {                                                            // koridorun gözü: kapı kendi kendine açılır, eşikte kimse yoktur
      goz(R, yolu(N1, lt), { y: 0.72 + 0.05 * b, fov: 74 + 5 * b }); const a = ss(2, 3.4, lt); R.tint = [1.15, 0.72, 0.7];
      koridor(duz, { dolap: 1, et: () => 0.62, nefes: 1.8, hiz: 1.9, kapi: a, ampul: 0 }, t, -3, UZ); karsi(duz, 'duvar', -G, G, 0, TAV, -3, 1);
      if (a > 0) R.isik.push({ p: duz(-2.6, 0, 1.1), hedef: duz(4, 0, 0.3), aci: 34, yum: 0.5, renk: '#dfeaff', guc: 4.2 * a, r: 13, golge: 1, huzme: 0.5 }, { p: duz(-1.6, 0, 1.3), renk: '#dfeaff', guc: 0.9 * a, r: 3 });
      R.isik.push({ p: duz(7.4, 0, 0.8), renk: '#a03028', guc: 1.05 + 0.3 * b, r: 5.5 }); R.kara = Math.max(1 - ss(0, 0.7, lt), ss(5.6, 5.8, lt)); return;
    }
    const k = yolu(N2, lt), e = ss(13.6, 17.4, lt), kc = lt < 15.6 ? null : lerp(UZ + 4.5, 10.2, ss(15.6, 17.6, lt)); goz(R, k, { fov: 62 + 6 * ss(12, 17, lt) });
    koridor(duz, { tabela: 'sag', dolap: 0, eldiven: UZ + 0.95, ampul: 1 - ss(16.6, 17.2, lt), kapi: lt < 13.2 ? 1 : 1 - ss(13.2, 14, lt), et: e > 0 ? () => e * 0.9 : null, nefes: 1 + e, hiz: 1.9, kapan: kc, kyon: -1 }, t, -3);
    if (lt > 12) koridor(don, { et: e > 0 ? () => e * 0.9 : null }, t, 0, 5);
    yerde(duz, 'fener', UZ + 0.9, 0.5, 0.5, 0.6, { ters: 1 }); const [w, h] = boyut('paspas').map((v) => v / 32); karsi(duz, 'paspas', -0.82, -0.82 + w * 0.95, 0.02, h * 1.15, UZ + 1.66, 0, { e: 0.06 });
    ampul(R, duz, 1.7 * (1 - ss(16.6, 17.2, lt))); R.isik.push({ p: duz(-2.8, 0, 1.3), hedef: duz(3, 0, 0.2), aci: 40, yum: 0.6, renk: '#cfdcf2', guc: 1.5 * (1 - ss(13.1, 14, lt)), r: 8, golge: 1 }); if (lt > 12) R.isik.push({ p: E.e, renk: '#b05046', guc: 1.3 * e, r: 4 }); R.isik.push({ p: duz(clamp(k.u - 0.2, 0.8, 9), 0, 1.3), renk: '#ffcf98', guc: 1.25 * (1 - ss(14.4, 16.6, lt)), r: 7 });
    soz(lt, 8.4, 11.2, 'Çıkış bu tarafta.', CEM, 0.79); soz(lt, 8.75, 11.4, 'Çıkış bu tarafta.', MELY, 0.85);
    R.shake = 0.008 * e; R.kara = Math.max(1 - ss(5.8, 6, lt), kc == null ? 0 : ss(2, 1.3, kc - k.u), ss(17.3, 17.6, lt));
  };

  const cek = [[0, 'bos', [[0, X0, 1, Z0, 1, 0, 0]]]];
  const SCENES = [
    { id: 'cemal', dur: T.mely, sert: true, card: ['SAAT 04.10', 'YUTAK'], shots: cek, draw: cemal },
    { id: 'mely', dur: T.sen - T.mely, sert: true, card: ['SAAT 04.40', 'TEMİZLİK'], shots: cek, draw: mely },
    { id: 'sen', dur: DUR - T.sen, sert: true, card: ['', ''], shots: cek, draw: sen },
  ];
  const film = M.bitir(SCENES, { kapak: 29.4, nota: YT_SES, kart: (c) => { OV.forEach((f) => f(c)); } }), cizim = film.render;
  film.render = (t) => { OV = []; cizim(t); };
  return film;
};
