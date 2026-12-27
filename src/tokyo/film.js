'use strict';
/* Tokyo Kargo: V8 takılmış golf arabasıyla altmış saniyelik teslimat. Aynı sürüş iki gözden: kargocuda neon, ağır çekim ve stil puanı; AI'da güvenlik kamerası ve büyüyen tehdit dosyası.
   Araba oyunun kendi golf arabasıdır; V8 yalnız takılan parçadır, takılınca dışarıdan görünmez; yanlama, gittiği yönle baktığı yönün ayrı olmasıdır (dört yön). Ezilenler yere yapışır, yara gösterilmez; lastik izi kanlıdır.
   Kesmeler müziğin vuruşundadır (150 bpm: vuruş 0,4 sn). Motor: src/film25/motor.js, ses: src/tokyo/sound.js */
const FILM = async () => {
  const DUR = 166.4;
  const bar = { rgn: [12, 44, 6, 24], cut: 17, saydam: 0.35, empty: true, kis: 0.9, hale: 0.45, build: { x: 14, z: 11, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [],
    rows: ['##########PPP######PPPP#######', '#............................#', '#............................#', '#............................#', '..............................', '..............................', '##############################'] },
    table: [21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((x) => [x, 13, `tb_reinf_${x === 21 ? 4 : x === 30 ? 8 : 12}`]), boost: [[24, 14, 6, '#ffc48c', 0.8], [30, 14, 6, '#ffc48c', 0.8], [18, 15, 5, '#cfe0ff', 0.4], [36, 15, 6, '#cfe0ff', 0.4]] };
  const cekirdek = { rgn: [14, 38, 6, 24], cut: 17, empty: true, kis: 0.85, hale: 0.55, build: { x: 19, z: 10, floor: 's12', core: [22, 30, 11, 16, 's72'], props: [], rows: ['###############', '#.............#', '#.............#', '#.............#', '#.............#', '#.............#', '#.............#', '###############'] }, boost: [[26.5, 12.6, 6, '#7fd0ff', 0.9], [26.5, 15.5, 5, '#cfe0ff', 0.45]] };
  const isik = (z, r, k) => [62, 68, 74, 80, 86, 92, 98].map((x) => [x, z, r, '#dfe8ff', k]);
  const pist = { rgn: [55, 101, 82, 99], cut: 95, kis: 0.8, hale: 0.5, boost: isik(93.2, 6, 0.7) }, kuzey = { rgn: [58, 101, 54, 70], cut: 66, kis: 0.8, hale: 0.5, boost: isik(64.2, 6, 0.7) };
  const SETS = { ...UC_SEC('kargo', 'kopru'), bar, cekirdek, pist, pistG: { ...pist, cut: 98 }, kuzey, kuzeyG: { ...kuzey, cut: 69 }, uzay: { rgn: [16, 36, 7, 24], empty: true, hale: 0.6 } };
  const ITEMS = { ...UC_ITEMS, v8: { n: 'it_v8', g: [16, 22], ax: 0, s: 0.95 }, kontak: { n: 'it_kontak', g: [14, 12], ax: 0, s: 0.8 }, kalkan: { n: 'it_kalkan', g: [16, 16], ax: 0, s: 1.15 }, paket: { n: 'it_paket', g: [16, 20], ax: 0, s: 0.9 } };
  const M = await MOTOR25({ assets: TK_ASSETS, SETS, ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, glide, burst, SPARK, person, yuz, esya, hud, YS } = M;
  const { C: C0 } = UCLEME(M), C = { ...C0, gal: '#e8e4d8', c0: '#cfe0ff', riot: '#ff9a7a' };
  const SAC = new Image(); SAC.src = TK_ASSETS.sheet; await SAC.decode();

  // --- Zaman ve yol ---
  const V = 0.4, rad = Math.PI / 180;
  const dogru = (t, P) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] <= t) i++; const a = P[i], b = P[i + 1] || a, k = b === a ? 0 : clamp((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => typeof v === 'number' ? lerp(v, b[j + 1], k) : v); };   // köşeli: sahne saatini olay saatine çevirir (ağır çekim) ya da yolu verir
  const vurus = (t) => hit(t % (V * 2), 0, 9);
  let OV = [];                                                  // o karenin ekran yazıları

  // --- Araba ---
  const NEON = [1, 0.25, 0.85], MAVI = [0.25, 0.8, 1];
  const araba = (x, z, dir, t, o = {}) => {
    const v = o.v || 'ah', m = dir === 'w' ? -1 : 1, yan = dir === 'e' || dir === 'w', y = o.y || 0, tr = o.dur ? 0 : Math.sin(t * 71) * 0.012, s = 1.16;
    if (!y) { vFlat('blob', x - (yan ? 1.25 : 0.62), z - 0.36, x + (yan ? 1.25 : 0.62), z + 0.36, 0.04, { alpha: true, a: 0.75 }); if (o.neon) vFlat('halo', x - 1.9, z - 0.95, x + 1.9, z + 0.95, 0.046, { alpha: true, a: 0.5 * o.neon, tint: NEON, e: 1 }); }
    vBB(`${v}${o.bos ? '' : 'D'}_${dir}${o.dur ? 0 : Math.floor(t * 16) % 2}`, x + tr, z, { y, s, rot: o.rot, e: o.e ?? 0.2, tint: o.tint });
    if (o.rot) return;
    if (yan && o.paket !== 0) vBB('paket', x - 0.72 * m + tr, z + 0.02, { y: y + 0.49, s: 0.78, e: 0.15 });
    if (o.far) { const fx = x + (yan ? 1.18 * m : 0); vGlow(fx, y + 0.42, z + 0.05, 0.5, [1, 0.9, 0.6], 0.5); }
  };
  // Duman ve lastik izi: yer(u) arabanın u anındaki [x, z]'si
  const duman = (yer, u, a, b, t, o = {}) => { for (let i = 0; i < 22; i++) { const q = Math.floor(u / 0.05 - i) * 0.05, d = u - q; if (q < a || q > b || d < 0) continue; const [x, z] = yer(q), k = d / 1.1; if (k > 1) continue; const h = hash(Math.round(q * 20), 3); vBB('fx_smoke' + Math.floor(h * 4), x + (h - 0.5) * 0.7 + (o.dx || 0), z + (hash(Math.round(q * 20), 5) - 0.5) * 0.4 - 0.05, { y: 0.02 + k * 0.5, s: 0.45 + k * 1.3, a: 0.42 * (1 - k), alpha: true, tint: (o.renk || [[1, 0.55, 0.95], [0.6, 0.75, 1]])[i % 2], e: 0.35 }); } };
  const iz = (P, o = {}) => { for (let i = 1; i < P.length; i++) { const [x0, z0] = P[i - 1], [x1, z1] = P[i], L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L, w = 0.07; for (const s of [-0.3, 0.3]) vYuzey('px', [[x0 + nx * (s - w), 0.034, z0 + nz * (s - w)], [x1 + nx * (s - w), 0.034, z1 + nz * (s - w)], [x1 + nx * (s + w), 0.034, z1 + nz * (s + w)], [x0 + nx * (s + w), 0.034, z0 + nz * (s + w)]], { alpha: true, a: o.a ?? 0.55, tint: o.kan ? [0.42, 0.02, 0.04] : [0.03, 0.03, 0.05], e: 0.1, n: [0, 1, 0] }); } };
  const izYol = (yer, a, b, n = 14, o) => { if (b - a < 0.02) return; iz(Array.from({ length: n + 1 }, (_, i) => yer(lerp(a, b, i / n))), o); };
  const leke = (x, z, k, s = 1) => { if (k > 0) [['kan0', 0, 0, 0.62], ['kan2', 0.6, 0.15, 0.32]].forEach(([n, dx, dz, r], i) => { const q = r * s * (0.5 + 0.5 * k); vFlat(n, x + dx - q, z + dz - q * 0.8, x + dx + q, z + dz + q * 0.8, 0.026 + i * 0.002, { alpha: true, a: 0.85, e: 0.05 }); }); };

  // --- Ezilen: vurulana kadar durur, sonra uçar (uc) ya da olduğu yerde dümdüz olur; yere yapışır. o: { dir, dx, uc, item, kan, tint }
  const yassi = (who, x, z, o = {}) => { const w = 0.62, h = 0.7; if (o.kan !== 0) leke(x + 0.1, z + 0.1, o.kan ?? 1); for (const n of [`${who}_s0`, `${who}h_s`]) if (M.VPOS[n]) vFlat(n, x - w, z - h, x + w, z + h, n.endsWith('0') ? 0.05 : 0.056, { e: 0.22 }); if (o.iz !== 0) iz([[x - 0.75, z + 0.05], [x + 0.75, z + 0.05]], { kan: 1, a: 0.6 }); };
  const ezilen = (who, x, z, u, t0, t, o = {}) => {
    const d = u - t0, L = o.uc || 0, s = o.yon || 1;
    if (d < 0) { person({ who, x, z, dir: o.dir || 's', t, item: o.item, ang: o.ang ?? 0, shake: o.shake }); return; }
    if (L && d < L) { const k = d / L, X = x + s * (o.dx || 2) * k, y = 0.25 + Math.sin(k * Math.PI) * (o.h || 1.1); vShadow(X, z, 0.3, 0.4); vBB(`${who}_${o.uDir || 's'}0`, X, z, { y, s: 1.12, rot: -s * k * (o.don || 7), e: 0.25 }); return; }
    if (!L && d < 0.1) { vBB(`${who}_s0`, x, z, { s: 1.12, e: 0.3 }); return; }
    yassi(who, x + (L ? s * (o.dx || 2) : 0), z, o);
  };
  const carpma = (lt, a, R, g = 1) => { R.shake = Math.max(R.shake, hit(lt, a, 7) * 0.09 * g); R.punch = Math.max(R.punch, hit(lt, a, 6) * 0.12 * g); R.flash = Math.max(R.flash, hit(lt, a, 12) * 0.35 * g); };
  const vur = (lt, a, x, y, z) => { const d = lt - a; if (d >= 0 && d < 0.35) vBB('fx_punch' + Math.min(4, Math.floor(d * 14)), x, z + 0.1, { y, s: 1.3, e: 0.12, a: 0.85, tint: [1, 0.82, 0.55], alpha: true }); };

  // --- İki göz ---
  const neon = (R, t, k = 1) => { R.amb = [lerp(0.46, 0.4, k), lerp(0.48, 0.3, k), lerp(0.56, 0.62, k)]; R.tint = [lerp(1, 1.12, k), lerp(1, 0.8, k), lerp(1, 1.22, k)]; R.punch = Math.max(R.punch, vurus(t) * 0.03 * k); OV.push((c) => hizCiz(c, k)); };
  const hizCiz = ({ g, u, W, H, t }, k) => {                     // hız çizgileri ve pembe-mavi kenar
    g.save(); const s0 = Math.floor(t * 20); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) { const a = hash(i, s0) * 6.283, r0 = 0.62 + hash(i, s0 + 1) * 0.2, c = Math.cos(a), s = Math.sin(a), w = (1 + hash(i, s0 + 2) * 3) * u; g.strokeStyle = i % 2 ? '#ff5ad8' : '#6fe0ff'; g.globalAlpha = 0.28 * k; g.lineWidth = w; g.beginPath(); g.moveTo(W / 2 + c * W * r0 * 0.8, H / 2 + s * H * r0); g.lineTo(W / 2 + c * W * 1.1, H / 2 + s * H * 1.3); g.stroke(); }
    g.restore(); };
  const egik = ({ g, u, W, H }, s, x, y, px, col, o = {}) => { g.save(); g.translate(x * W, y * H); g.rotate(o.rot || 0); g.transform(1, 0, -0.2, 1, 0, 0); g.scale(o.k || 1, o.k || 1); g.globalAlpha = o.a ?? 1; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `900 italic ${Math.round(px * u)}px Verdana,Geneva,sans-serif`; g.fillStyle = '#20c8ff'; g.fillText(s, -3 * u, 2 * u); g.lineWidth = px * 0.16 * u; g.strokeStyle = '#12061c'; g.strokeText(s, 0, 0); g.fillStyle = col; g.fillText(s, 0, 0); g.restore(); };
  const stil = (lt, a, s, alt, L = 1.8) => { const d = lt - a; if (d < 0 || d > L) return; OV.push((c) => { const k = 1 + hit(d, 0, 12) * 0.9, al = 1 - ss(L - 0.25, L, d); egik(c, s, 0.24, 0.2, 56, '#ffe14a', { k, a: al, rot: -0.05 }); if (alt) egik(c, alt, 0.24, 0.295, 26, '#ff7ae0', { a: al * ss(0.1, 0.25, d), rot: -0.05 }); }); };
  const sayac = (puan, kombo, sn) => OV.push((c) => { const { u, H, W } = c, px = 26, x = 24 * u / W; egik(c, 'STİL ' + puan, x + 0.012, 0.865 - 0.045, px, '#ffffff', { al: 'left' }); if (kombo > 1) egik(c, 'x' + kombo, x + 0.012, 0.76, 44, '#ffe14a', { al: 'left', k: 1 + vurus(c.t) * 0.12 }); if (sn != null) egik(c, '0:' + String(sn).padStart(2, '0'), 0.94, 0.85, 40, sn < 11 ? '#ff5a50' : '#6fe0ff', {}); });
  const kamera = (R, ad, ezik, tehdit, hedef) => {              // AI'ın gözü: güvenlik kamerası
    R.amb = [0.42, 0.5, 0.5]; R.tint = [0.72, 1.02, 0.95];
    OV.push(({ g, u, W, H, t, yer }) => {
      const b = Math.round(H * 0.072); g.save(); g.fillStyle = '#00140c'; g.globalAlpha = 0.16; for (let y = b; y < H - b; y += 4 * u) g.fillRect(0, y, W, 1.6 * u); g.globalAlpha = 1;
      g.strokeStyle = '#d8ffe8'; g.lineWidth = 2.5 * u; const m = 26 * u, L = 34 * u; for (const [x, y, sx, sy] of [[m, b + m, 1, 1], [m, H - b - m, 1, -1], [W - m, H - b - m, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * L, y); g.lineTo(x, y); g.lineTo(x, y + sy * L); g.stroke(); }
      g.font = `700 ${Math.round(16 * u)}px monospace`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#d8ffe8'; g.fillText('KAMERA · ' + ad, m + 14 * u, b + m + 18 * u); if (t % 1 < 0.6) { g.fillStyle = '#ff4b4b'; g.beginPath(); g.arc(m + 21 * u, b + m + 42 * u, 6 * u, 0, 7); g.fill(); } g.fillStyle = '#d8ffe8'; g.fillText('KAYIT', m + 34 * u, b + m + 43 * u);
      if (hedef) { const p = yer(...hedef), q = p && yer(hedef[0], hedef[1] + 0.7, hedef[2]); if (p && q && p[0] > 0 && p[0] < W) { const h = Math.abs(p[1] - q[1]) * 1.3, w = h * 1.9; g.strokeStyle = g.fillStyle = '#ff4b4b'; g.lineWidth = 3 * u; g.strokeRect(p[0] - w, p[1] - h, w * 2, h * 2); const s = 'TEHDİT %' + tehdit; g.fillText(s, Math.max(m, Math.min(W - m - g.measureText(s).width, p[0] - w)), p[1] - h - 14 * u); } }
      g.restore(); });
    hud('EZİLEN  ' + ezik, '#ff8a7a'); hud('TEHDİT  ' + (tehdit > 99 ? 'EN YÜKSEK' : tehdit > 50 ? 'YÜKSEK' : tehdit > 20 ? 'ORTA' : 'DÜŞÜK'), tehdit > 50 ? '#ff4b4b' : '#ffd86b'); };
  const parca = (g, n, x, y, w, h, o = {}) => { const p = TK_ASSETS.pos[n], [sx, sy, sw, sh] = p; g.save(); g.imageSmoothingEnabled = false; g.translate(x, y); g.rotate(o.rot || 0); g.drawImage(SAC, sx, sy, sw, sh, -w * (o.ox ?? 0.5), -h * (o.oy ?? 0.5), w, h); g.restore(); };
  // Kargocunun gözü: ön cam direkleri, gösterge paneli, direksiyon ve elleri (kaput görünmez)
  const gozden = (R, t, x, z, o = {}) => {
    const s = Math.sin(t * 37) * 0.012 * (o.tr ?? 1), don = o.don || 0; R.cam = { tx: x + 6, ty: 0.66 + s, tz: z + don * 0.6, dist: 6, tilt: 3.4 * rad, yaw: (-90 + don * 5) * rad, fov: o.fov || 58, roll: don * 0.05 };
    OV.push(({ g, u, W, H }) => {
      const k = W / 160, y = H - 40 * k + s * 200 * u, b = Math.round(H * 0.072); g.save(); g.fillStyle = '#1a1a20'; for (const m of [0, 1]) { g.beginPath(); const X = (v) => m ? W - v * k : v * k; g.moveTo(X(0), 0); g.lineTo(X(7), 0); g.lineTo(X(15), H); g.lineTo(X(8), H); g.fill(); } g.fillRect(0, b, W, 3.2 * k);
      parca(g, 'pov', W / 2, y + 3 * k, 160 * k, 46 * k, { oy: 0 });
      const dx = W * 0.36, dy = H - 5 * k, a = don * 0.9; for (const q of [-1, 1]) { const r = 21 * k, hx = dx + Math.cos(a) * r * q, hy = dy + Math.sin(a) * r * q; parca(g, 'kol', hx, hy, 11 * k, 30 * k, { oy: 0, rot: -q * 0.3 }); }
      parca(g, 'direksiyon', dx, dy, 58 * k, 58 * k, { rot: a }); g.fillStyle = '#07070d'; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b); g.restore(); });
  };
  const altSoz = (lt, a, b, s, col) => { if (lt >= a && lt <= b) OV.push(({ txt }) => txt(s, 0.5, 0.2, 24, col, 700, 'center', ss(a, a + 0.14, lt) * (1 - ss(b - 0.18, b, lt)))); };
  const takip = (R, x, z, o = {}) => { R.cam = { tx: x + (o.dx || 0), ty: o.y ?? 0.62, tz: z, dist: o.d || 8.4, tilt: (o.eg ?? 17) * rad, yaw: (o.yaw || 0) * rad, roll: (o.roll || 0) * rad, ...(o.fov ? { fov: o.fov } : {}) }; };
  const holo = (x, z, t) => { esya(`ai${Math.floor(t * 5) % 5}`, x, z, 1.15, { e: 0.5, y: 0.1 }); vGlow(x, 0.7, z + 0.1, 0.9, [0.4, 0.85, 1], 0.24); };

  const SCENES = [
    // 1 — KARGO: bu buna sığmaz
    { id: 'kargo', dur: 19.2, sert: true, card: ['KARGO · 12.00', 'SIKICI ARABA'], radio: [[1.6, 5.0, 'TELSİZ', 'Acil paket. Köprüye. Altmış saniyen var.', '#6fe0ff']], shots: [
      [0, 'kargo', [[0, 43.6, 0.7, 57.4, 9.4, 27, -3], [5.2, 43.2, 0.72, 57.4, 7.8, 24, 0]]],
      [5.2, 'kargo', [[0, 43.9, 0.74, 57.5, 5.8, 20, 0], [6.8, 43.9, 0.76, 57.5, 5.2, 19, 0]]],
      [12.0, 'kargo', [[0, 44.0, 0.45, 57.6, 3.4, 18, 6], [1.6, 44.0, 0.45, 57.6, 3.0, 18, 3]]],
      [13.6, 'kargo', [[0, 44.3, 0.8, 57.6, 4.6, 16, -6], [1.6, 44.3, 0.7, 57.6, 3.8, 16, -3]]],
      [15.2, 'kargo', [[0, 43.5, 0.6, 57.6, 5.4, 18, 8], [1.6, 43.5, 0.6, 57.6, 4.6, 18, 4]]],
      [16.8, 'kargo', [[0, 43.4, 0.86, 57.6, 2.6, 12, 0], [1.2, 43.4, 0.9, 57.6, 2.2, 12, 0]]],
      [18.0, 'kargo', [[0, 43.5, 0.6, 57.6, 6.2, 17, 0], [1.2, 43.5, 0.6, 57.6, 5.0, 17, 0]]],
    ],
      draw(lt, t, R) {
        const X = 43.4, Z = 57.6, ax = lt < 4.6 ? lerp(48.6, X, clamp(lt / 4.6)) : X;
        if (lt < 12) {
          araba(ax, Z, 'w', t, { v: 'ab', dur: lt > 4.6 }); const del = glide(lt, [[0, 47.8, 57.5, 'w'], [5.0, 47.8, 57.5, 'w'], [6.2, 45.35, 57.7, 'w']]);
          if (lt > 4.6) person({ who: 'del', x: del.x, z: del.z, dir: 'w', t, item: 'v8', ang: 0, lift: 0.02 });
          tell('Bununla on beş dakika.', X, Z, 5.4, 7.0, lt, C.kar, 1.6); tell('V8. Mekikten söktüm.', del.x - 0.5, del.z, 7.2, 8.8, lt, C.del, 1.5); tell('...Bu buna sığmaz.', del.x - 0.5, del.z, 9.0, 10.4, lt, C.del, 1.5); tell('Sığdır.', X, Z, 10.6, 11.9, lt, C.kar, 1.6);
        } else {
          const k = Math.floor((lt - 12) / 1.6), hot = lt > 16.0; neon(R, t, 0.25 + 0.15 * k); if (lt < 16) R.punch = Math.max(R.punch, hit((lt - 12) % 0.8, 0, 8) * 0.06);
          const dus = clamp((lt - 13.6) / 0.8); araba(X, Z, 'e', t, { v: hot ? 'ah' : 'ab', bos: lt < 16.8, dur: lt < 18, neon: lt > 18 ? 1 : 0 });
          if (lt < 13.6) { person({ who: 'del', x: 45.1, z: 57.85, dir: 'w', t, item: 'anahtar', ang: 40 + Math.sin(t * 26) * 34 }); burst(lt, 12.0 + Math.floor((lt - 12) / 0.4) * 0.4, 44.6, 0.42, 57.7, 16, SPARK, { v: 3.4, up: 2.4, life: 0.4, e: 1, size: 0.3 }); }
          else if (lt < 15.2) { if (dus < 1) vBB('v8', X + 0.8, Z - 0.04, { y: lerp(1.9, 0.12, dus * dus), s: 0.62, e: 0.3 }); carpma(lt, 14.4, R); burst(lt, 14.4, X + 0.86, 0.5, Z + 0.1, 24, SPARK, { v: 4, up: 2.2, life: 0.7, e: 1, size: 0.3 }); }
          else if (lt < 16.8) { carpma(lt, 16.0, R, 1.2); burst(lt, 16.0, X, 0.5, Z + 0.1, 40, [[1, 0.8, 0.1], [1, 0.4, 0.1], [1, 0.1, 0.05]], { v: 4.4, up: 2, life: 0.8, e: 1 }); }
          else if (lt < 18) { const s = ss(17.0, 17.3, lt); vBB('it_kontak', X + 0.75, Z + 0.4, { y: lerp(-0.2, 0.72, s), s: 0.8, e: 0.4, rot: Math.sin(t * 9) * 0.2 }); }
          else { R.shake = 0.03; duman(() => [X - 1.2, Z], lt, 18, 20, t, { dx: -0.3 }); }
        }
      } },

    // 2 — KONTAK
    { id: 'kontak', dur: 12.8, sert: true, card: ['', ''], shots: [[0, 'kargo', [[0, 47, 0.7, 57.5, 6, 4, -90]]], [6.4, 'pist', [[0, 72, 0.6, 93.3, 8, 16, 0]]], [9.6, 'pistG', [[0, 72, 0.6, 93.3, 8, 16, 0]]]],
      draw(lt, t, R) {
        if (lt < 6.4) {
          const on = lt > 1.2; neon(R, t, on ? 0.35 + 0.65 * ss(1.2, 6.2, lt) : 0.1); gozden(R, t, 42.4, 57.7, { tr: on ? 1 + lt * 0.5 : 0, don: Math.sin(lt * 1.6) * 0.12 }); R.shake = on ? 0.004 + 0.01 * ss(4.8, 6.4, lt) : 0;
          person({ who: 'del', x: 45.6, z: lerp(57.3, 55.4, ss(5.5, 6.0, lt)), dir: lt > 5.5 ? 'n' : 'w', t, item: 'anahtar', ang: 30, shake: lt > 3 ? 0.02 : 0 });
          altSoz(lt, 2.6, 4.2, 'Freni takmadım!', C.del); altSoz(lt, 4.3, 5.8, '(motor sesi)', '#ffffff');
        } else {
          const d = lt - 6.4; neon(R, t); carpma(lt, 6.4, R, 1.2); R.flash = Math.max(R.flash, hit(lt, 6.4, 4) * 0.6);
          if (lt < 9.6) { const [q] = dogru(d, [[0, 0], [0.8, 0.8], [2.4, 1.2], [3.2, 2.0]]), yer = (u) => [58 + u * 10, 93.3], [x, z] = yer(q); takip(R, x, z, { d: 7.4, dx: 0.8, eg: 13, roll: -4 }); duman(yer, q, 0, 9, t, { dx: -1.1 }); izYol(yer, 0, q); araba(x, z, 'e', t, { neon: 1, far: 1, rot: 0 });
            OV.push((c) => { const k = 1 + hit(d, 0, 7) * 1.6, a = 1 - ss(2.9, 3.2, d); egik(c, 'TOKYO', 0.5, 0.25, 104, '#ff4ad0', { k, a, rot: -0.05 }); if (d > 0.4) egik(c, 'KARGO', 0.52, 0.42, 104, '#ffe14a', { k: 1 + hit(d, 0.4, 7) * 1.6, a, rot: -0.05 }); }); }
          else { const u = lt - 9.6, x = 58 + u * 9; gozden(R, t, x, 93.4, { don: Math.sin(u * 3.2) * 0.6 }); [['c0', 71, 92.45], ['nova', 79, 94.5], ['hop', 86, 92.5]].forEach(([w, X, z]) => person({ who: w, x: X, z, dir: 'w', t, shake: 0.02 })); sayac(100, 1, 59); }
        }
      } },

    // 3 — KORİDOR: palyaço beğendi
    { id: 'koridor', dur: 25.6, sert: true, card: ['', ''], radio: [[15.6, 19.6, 'AI', 'Palyaço ezildi. Kaza olarak kaydedildi.', '#6fe0ff']], shots: [
      [0, 'pist', [[0, 70, 0.6, 93.3, 8, 17, 0]]], [4.8, 'pist', [[0, 84.7, 0.8, 93.3, 5.8, 19, 0], [3.2, 84.7, 0.84, 93.3, 5.0, 18, 0]]], [8.0, 'pistG', [[0, 84, 0.8, 93.3, 6, 18, 0]]], [10.4, 'pist', [[0, 85.6, 0.9, 93.3, 6.4, 13, 0], [4, 86.6, 1.0, 93.3, 5.6, 13, 0]]],
      [14.4, 'pist', [[0, 87.4, 0.3, 93.3, 11.5, 46, 14], [5.6, 87.8, 0.3, 93.3, 10.6, 46, 14]]], [20.0, 'pist', [[0, 72, 0.7, 93.3, 7, 16, 0]]], [21.6, 'pist', [[0, 80, 0.7, 93.3, 7, 16, 0]]], [23.2, 'pist', [[0, 92, 0.7, 93.3, 7, 16, 0]]]],
      draw(lt, t, R) {
        const kabuk = (x, z) => vBB('it_kabuk', x, z, { s: 0.62, y: -0.16, e: 0.2 });
        if (lt < 4.8) {                                         // ilk yanlama: e yönüne kayarken güneye bakar
          const [q] = dogru(lt, [[0, 0], [1.6, 1.6], [4.0, 2.44], [4.8, 3.24]]), yer = (u) => [60 + u * 7, 93.0 + 0.8 * ss(1.5, 2.0, u) - 0.5 * ss(2.3, 2.9, u)], [x, z] = yer(q), dr = q > 1.6 && q < 2.44; neon(R, t);
          takip(R, x, z, { d: dr ? 5.8 : 8, eg: dr ? 14 : 18, roll: dr ? 6 : 0, dx: dr ? 0 : 0.8 }); izYol(yer, 1.2, q, 18); duman(yer, q, 1.4, 2.7, t); araba(x, z, dr ? 's' : 'e', t, { neon: 1, far: 1 }); carpma(lt, 1.6, R, 0.5);
          stil(lt, 1.7, 'YANLAMA', '+100 STİL', 2.4); sayac(lt < 1.7 ? 100 : 200, 1, 54);
        } else if (lt < 8) {
          const p = glide(lt, [[4.8, 84.0, 93.4, 'w'], [5.6, 84.0, 93.4, 'w'], [6.4, 85.2, 93.3, 'e']]), koy = lt > 5.5; person({ who: 'pal', x: p.x, z: p.z, dir: lt < 6.5 ? p.dir : 'w', t, item: koy ? null : 'kabuk', ang: 0, shake: lt > 7 ? 0.02 : 0 }); if (koy) kabuk(83.6, 93.6);
          tell('Hihihi.', p.x, p.z, 5.6, 6.8, lt, C.pal); tell('...hm?', p.x, p.z, 7.0, 8.0, lt, C.pal); R.shake = 0.03 * ss(6.6, 8, lt);
        } else if (lt < 10.4) {
          const u = lt - 8, x = 66 + u * 7.4; neon(R, t); gozden(R, t, x, 93.8, { don: Math.sin(u * 2.6) * 0.3 * (1 - u / 2.4) }); kabuk(83.6, 93.6); person({ who: 'pal', x: 84.6, z: 93.1, dir: 'w', t, shake: 0.03 }); altSoz(lt, 9.2, 10.4, 'HONK?!', C.pal); sayac(200, 1, 49);
        } else if (lt < 14.4) {                                 // ağır çekim: kargocunun gözünde palyaço kutluyor
          const u = (lt - 10.4) * 0.28, x = 84.1 + u * 3.2; neon(R, t, 1); R.tint = [1.25, 0.98, 0.95]; carpma(lt, 10.4, R, 1.3); vur(lt, 10.4, 85.1, 0.5, 93.4); araba(x, 93.35, 'e', t, { neon: 1 });
          const k = clamp(u / 1.2), px = 85.4 + k * 2.4, py = 0.4 + Math.sin(k * Math.PI) * 1.0; vBB('pal_s0', px, 93.3, { y: py, s: 1.12, rot: -k * 6.6, e: 0.3 }); burst(u, 0, 85.4, 0.7, 93.4, 60, [[1, 0.3, 0.8], [1, 0.9, 0.2], [0.3, 0.9, 1], [0.4, 1, 0.4]], { v: 3.4, up: 3.0, g: 1.9, life: 1.2, e: 0.8, size: 0.5 });
          stil(lt, 10.5, 'STİL +500', 'PALYAÇO ALKIŞLIYOR', 3.7); tell('Beğendi.', x, 93.35, 12.6, 14.2, lt, C.kar, 1.75); sayac(700, 2, 48);
        } else if (lt < 20) {
          const u = lt - 14.4, x = 90 + u * 2.2; kamera(R, 'KORİDOR 3', 1, 12, x < 99 ? [x, 0.6, 93.3] : null); kabuk(83.6, 93.6); iz([[83, 93.3], [87.2, 93.35]], {}); iz([[87.2, 93.35], [Math.min(99, x - 1), 93.3]], { kan: 1 }); yassi('pal', 87.6, 93.45, { iz: 1 }); if (x < 99) araba(x, 93.3, 'e', t, {}); tell('...honk.', 87.6, 93.45, 17.0, 18.6, lt, C.pal, 0.4);
        } else {                                                // üç vuruşta üç kişi
          const i = Math.min(2, Math.floor((lt - 20) / 1.6)), u = lt - 20 - i * 1.6, [who, X, item, s] = [['c0', 72, 'defter', 1], ['c7', 80, 'kahve', -1], ['c5', 92, null, 1]][i], x = X + s * (u - 0.6) * 10 - s * 1.1; neon(R, t); takip(R, X + s * 0.5, 93.3, { d: 6.4, eg: 14, roll: s * 3 });
          izYol((q) => [X + s * (q - 0.6) * 10 - s * 1.1, 93.3], 0, u, 4); araba(x, 93.3, s > 0 ? 'e' : 'w', t, { neon: 1, far: 1 }); ezilen(who, X, 93.45, u, 0.6, t, { dir: s > 0 ? 'w' : 'e', uc: 0.6, dx: 2.2, yon: s, item }); carpma(u, 0.6, R); vur(u, 0.6, X, 0.5, 93.5); stil(u, 0.62, ['+500', '+500', '+500'][i], ['MEMUR SELAM VERDİ', 'KAHVE ISMARLADILAR', 'TRİBÜN AYAKTA'][i], 1); sayac(700 + 500 * (i + (u > 0.6 ? 1 : 0)), 2 + i + (u > 0.6 ? 1 : 0), 41 - i * 3);
        }
      } },

    // 4 — BAR: geri geldi, kaza değil
    { id: 'bar', dur: 22.4, sert: true, card: ['BAR · 12.01', 'ARABAYA SERVİS'], radio: [[15.2, 17.9, 'AI', 'Geri geldi. Bu kaza değil.', '#ff6a5a']], shots: [
      [0, 'bar', [[0, 25.9, 0.8, 14.8, 11.4, 17, 0], [3.2, 25.9, 0.8, 14.8, 10.6, 17, 0]]], [3.2, 'bar', [[0, 25.4, 0.75, 15.2, 9.6, 15, 0], [4, 26.4, 0.75, 15.2, 8.8, 15, 0]]], [7.2, 'bar', [[0, 27.4, 0.76, 15.2, 7.0, 21, 0], [3.2, 27.8, 0.8, 15.2, 6.0, 20, 0]]],
      [10.4, 'bar', [[0, 29.2, 0.72, 15.2, 8.2, 18, 0], [4.4, 28.0, 0.72, 15.2, 6.8, 18, 0]]], [14.8, 'bar', [[0, 27.4, 0.3, 15.0, 11.5, 45, -14]]], [18.0, 'bar', [[0, 28.1, 0.2, 15.6, 5.2, 30, 0], [4.4, 28.1, 0.2, 15.6, 4.6, 30, 0]]]],
      draw(lt, t, R) {
        const N = [['vekelma', 23.2, 'b_vek'], ['c4', 24.4, null], ['c2', 25.6, null], ['nova', 26.8, 'kahve']], LZ = 15.75, gal = 28.1;
        yuz('tabela', 20.4, 23.0, 0.3, 1.36, 12.02, { e: 0.35 }); esya('ickiM', 19.4, 12.6, 1.25); esya('otomat', 33.4, 12.6, 1.2); ['si0', 'si1', 'si2', 'si3'].forEach((n, i) => vBB(n, 29.3 + i * 0.26, 13.4, { s: 0.55, y: 0.503, e: 0.2 })); person({ who: 'bart', x: lt > 6 ? 25.2 : 26.0, z: 12.75, dir: 's', t, shake: lt > 2.4 && lt < 7 ? 0.02 : 0 });
        const [q] = lt < 3.2 ? [-1] : dogru(lt, [[3.2, 0], [3.8, 0.9], [6.4, 1.55], [7.2, 2.35]]), X = 12 + q * 10; N.forEach(([w, x], i) => ezilen(w, x, 15.2 + (i % 2) * 0.25, q, (x - 13.2) / 10, t, { dir: lt > 2.4 ? 'w' : i % 2 ? 'e' : 's', uc: 0.42, dx: 1.0 + i * 0.35, h: 0.9 + (i % 3) * 0.25, don: 5 + i, shake: lt > 2.4 ? 0.015 : 0 }));
        if (lt < 3.2) { person({ who: 'galen', x: gal, z: 15.3, dir: 's', t }); tell('Bugün sakin.', gal, 15.3, 0.9, 2.4, lt, C.gal); R.shake = 0.03 * ss(2.2, 3.2, lt); }
        else if (lt < 7.2) { neon(R, t); if (q > 0 && X < 44) { izYol((u) => [12 + u * 10, LZ], 0.3, q, 6); duman((u) => [12 + u * 10, LZ], q, 0, 3, t, { dx: -1 }); araba(X, LZ, 'e', t, { neon: 1, far: 1 }); } person({ who: 'galen', x: gal, z: lerp(15.3, 14.25, ss(1.15, 1.35, q)), dir: 's', t }); N.forEach(([, x]) => { const a = 3.8 + ((x - 13.2) / 10 - 0.9) / 0.25; carpma(lt, a, R, 0.6); vur(lt, a, x, 0.5, 15.8); }); stil(lt, 4.3, 'KOMBO x8', 'BAR AYAĞA KALKTI', 2.8); sayac(2200 + 500 * N.filter(([, x]) => q > (x - 13.2) / 10).length, 4 + N.filter(([, x]) => q > (x - 13.2) / 10).length, 33); }
        else {
          const ger = 13.6, ez = lt > ger; let ax = null, gi = 'e'; if (lt >= 10.4 && lt < 14.8) ax = 36 - (lt - 10.4) * 2.15; else if (lt >= 14.8 && lt < 18) ax = 26.4 + ss(15.2, 18, lt) * 9; else if (lt >= 18) ax = null;
          if (lt < 10.4) iz([[15, LZ], [42, LZ]], { kan: 1, a: 0.4 }); else iz([[15, LZ], [42, LZ]], { kan: 1, a: 0.55 });
          if (!ez) { person({ who: 'galen', x: gal, z: lerp(14.25, 15.6, ss(7.6, 8.4, lt)), dir: lt > 11.6 ? 'e' : 's', t }); } else if (lt < ger + 0.12) vBB('galen_s0', gal, 15.6, { s: 1.12, e: 0.3 }); else yassi('galen', gal, 15.6, { kan: 0.8 });
          tell('Iskaladı.', gal, 15.5, 8.6, 10.2, lt, C.gal); tell('...', gal, 15.5, 11.9, 13.2, lt, C.gal); if (ax) araba(ax, LZ + 0.1, gi, t, {}); carpma(lt, ger, R, 0.5);
          if (lt >= 14.8 && lt < 18) { kamera(R, 'BAR', lt > 16.2 ? 10 : 9, 48, [ax, 0.6, LZ]); carpma(lt, 16.2, R, 0.3); }
          if (lt >= 18) { tell('Sigaram duruyor.', gal, 15.6, 18.8, 21.4, lt, C.gal, 0.5); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; vBB('fx_smoke' + i, gal + 0.1 + Math.sin(u * 5) * 0.05, 15.35, { y: 0.06 + u * 0.7, s: 0.12 + u * 0.22, a: 0.4 * (1 - u), alpha: true }); } }
        }
      } },

    // 5 — AI ÇEKİRDEĞİ: tehdit listesi
    { id: 'cek', dur: 19.2, sert: true, card: ['AI ÇEKİRDEĞİ · 12.01', 'TEHDİT LİSTESİ'], shots: [[0, 'cekirdek', [[0, 26.5, 0.85, 13.6, 9.6, 19, 0], [3.2, 26.5, 0.85, 13.6, 8.2, 18, 0]]], [3.2, 'cekirdek', [[0, 28.5, 0.8, 13.7, 7.8, 17, 0], [10.4, 28.5, 0.8, 13.7, 7.2, 17, 0]]], [13.6, 'cekirdek', [[0, 26.5, 0.95, 13.0, 5.4, 14, 0], [2.4, 26.5, 1.0, 12.8, 3.8, 12, 0]]], [16.0, 'cekirdek', [[0, 27.2, 0.86, 14.4, 5.4, 16, 0], [3.2, 27.2, 0.88, 14.4, 5.0, 16, 0]]]],
      draw(lt, t, R) {
        const kiz = lt > 14.4; R.amb = kiz ? [0.4, 0.2, 0.24] : [0.26, 0.32, 0.42]; R.red = kiz ? 0.25 + 0.2 * Math.sin(t * 7) : 0; vShadow(26.5, 12.5, 0.8); vBB(lt > 2.8 ? 'cekR' : 'cek', 26.5, 12.4, { s: 1.75, y: 0.05, e: 0.9 }); vGlow(26.5, 0.95, 12.6, 1.7, lt > 2.8 ? [1, 0.2, 0.2] : [0.4, 0.85, 1], 0.28);
        person({ who: 'kpt', x: 27.7, z: 15.0, dir: lt < 16 ? 'n' : 's', t }); const ai = (s, a, b) => tell(s, 26.5, 12.5, a, b, lt, C.ai, 1.95), kp = (s, a, b) => tell(s, 27.7, 15.0, a, b, lt, C.kpt);
        ai('Kaptan. Tehdit listesini güncelledim.', 0.6, 3.0); kp('Golf arabası bu.', 5.0, 6.6); ai('Zenomorflar en azından fren yapıyor.', 6.9, 9.3); kp('Ya nükleer ajanlar?', 9.6, 11.0); ai('Onları da ezdi.', 11.3, 13.2); ai('Kapıları kapatıyorum.', 14.2, 15.9); kp('...Freni olan yok mu?', 16.6, 18.8);
        if (lt > 3.2 && lt < 13.6) OV.push(({ g, u, W, H }) => {
          const x = W * 0.6, y = H * 0.23, w = W * 0.37, h = 92 * u, k = ss(3.2, 3.5, lt) * (1 - ss(13.3, 13.6, lt)); g.save(); g.globalAlpha = k;
          [['1', 'KARGOCU', 'Golf arabası', 'kar_s0', '#ff4b4b'], ['2', 'ZENOMORF SÜRÜSÜ', 'Fren yapıyor', 'zeno', '#ffb23a'], ['3', 'NÜKLEER AJANLAR', lt > 11.5 ? 'Ezildi' : 'Beş kişi', 'nuk', '#ffd86b']].forEach(([n, a, b, sp, c], i) => {
            const d = ss(3.3 + (2 - i) * 0.4, 3.6 + (2 - i) * 0.4, lt), Y = y + i * (h + 9 * u), X = x + (1 - d) * W * 0.5; g.fillStyle = '#0b0b12e8'; g.fillRect(X, Y, w, h); g.fillStyle = c; g.fillRect(X, Y, 6 * u, h); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `900 ${Math.round(38 * u)}px Verdana,Geneva,sans-serif`; g.fillText(n, X + 20 * u, Y + h / 2);
            const [, , sw, sh] = TK_ASSETS.pos[sp], q = Math.min(70 * u / sh, 70 * u / sw); parca(g, sp, X + 98 * u, Y + h / 2, sw * q, sh * q); if (i === 0) parca(g, 'karh_s', X + 98 * u, Y + h / 2, TK_ASSETS.pos.karh_s[2] * q, TK_ASSETS.pos.karh_s[3] * q);
            g.fillStyle = '#fff'; g.font = `700 ${Math.round(23 * u)}px Verdana,Geneva,sans-serif`; g.fillText(a, X + 148 * u, Y + h * 0.36); g.fillStyle = c; g.font = `700 ${Math.round(17 * u)}px monospace`; g.fillText(b, X + 148 * u, Y + h * 0.7); if (i === 2 && lt > 11.5) { g.fillStyle = '#ff4b4b'; g.fillRect(X + 60 * u, Y + h / 2 - 2 * u, (w - 80 * u) * ss(11.5, 11.8, lt), 5 * u); } }); g.restore(); });
      } },

    // 6 — TUZAK: bana pist hazırlamışlar
    { id: 'tuzak', dur: 27.2, sert: true, card: ['KUZEY KORİDORU · 12.02', 'BARİKAT'], radio: [[23.0, 26.8, 'AI', 'Yeni tehdit sınıfı açıldı: KARGO.', '#ff6a5a']], shots: [
      [0, 'kuzey', [[0, 88.6, 0.74, 64.2, 9.0, 21, 0], [4.8, 88.4, 0.76, 64.2, 7.6, 20, 0]]], [4.8, 'kuzeyG', [[0, 80, 0.7, 64.2, 7, 18, 0]]], [8.0, 'kuzeyG', [[0, 72, 0.7, 64.2, 7, 18, 0]]], [11.2, 'kuzey', [[0, 88, 0.8, 64.2, 8, 14, 0]]], [16.0, 'pist', [[0, 72.6, 0.7, 93.3, 7.4, 22, 0], [3.0, 72.6, 0.74, 93.3, 6.4, 21, 0], [6.4, 72.8, 0.6, 93.4, 5.6, 26, 0]]], [22.4, 'pist', [[0, 80, 0.3, 93.3, 11.5, 45, 12]]]],
      draw(lt, t, R) {
        const EK = [['guv', 88.4, 64.2, 'cop'], ['riot', 89.3, 63.6, 'kalkan'], ['riot', 89.3, 64.9, 'kalkan'], ['riot', 90.2, 64.2, 'kalkan'], ['riot', 90.2, 65.3, 'kalkan']], kum = (o = 1) => [[87.4, 63.5], [87.5, 64.4], [87.4, 65.3]].forEach(([x, z]) => esya('kum', x, z, 0.8, { e: 0.12 }));
        const huni = [[76, 63.6], [79, 64.9], [82, 63.6], [85, 64.9]];
        if (lt < 4.8) { kum(); EK.forEach(([w, x, z, it], i) => person({ who: w, x, z, dir: 'w', t, ph: i, item: it, ang: it === 'cop' ? 30 : 0, shake: lt > 3 ? 0.015 : 0 })); esya('huni', 86.3, 65.2, 0.9); tell('Buradan kimse geçemez!', 88.4, 64.2, 0.9, 2.8, lt, C.guv); tell('Ses... büyüyor.', 89.3, 63.6, 3.0, 4.6, lt, C.riot); R.shake = 0.03 * ss(2.8, 4.8, lt); }
        else if (lt < 8) { const u = lt - 4.8, x = 62 + u * 7.2; neon(R, t); gozden(R, t, x, 64.25 + Math.sin(u * 2.9) * 0.35, { don: Math.cos(u * 2.9) * 0.7 }); huni.forEach(([X, z]) => esya('huni', X, z, 0.9)); kum(); EK.forEach(([w, X, z, it], i) => person({ who: w, x: X, z, dir: 'w', t, ph: i, item: it, ang: 0 })); altSoz(lt, 5.4, 7.6, 'Bana pist hazırlamışlar.', C.kar); sayac(4200, 9, 24); }
        else if (lt < 11.2) {                                   // kapılar arkasından kapanır
          const u = lt - 8, yer = (q) => [63 + q * 7, 64.3 + Math.sin(q * 2.4) * 0.45], [x, z] = yer(u); neon(R, t); takip(R, x + 1.2, 64.3, { d: 8.6, eg: 19, yaw: -58, y: 0.6, roll: Math.sin(u * 2.4) * 4 }); izYol(yer, 0, u, 16); duman(yer, u, 0, 9, t); araba(x, z, 'e', t, { neon: 1, far: 1 });
          [69, 75, 81].forEach((X, i) => { const g = (X + 1.7 - 63) / 7, k = ss(g - 0.95, g + 0.05, u), w = 0.35 + 1.15 * k; for (const s of [0, 1]) { const a = s ? 66 : 63, b = s ? 66 - w : 63 + w; vYuzey('kyUst', [[X, 1.38, a], [X, 1.38, b], [X, 0, b], [X, 0, a]], { e: 0.18, n: [-1, 0, 0], tint: [0.75, 0.75, 0.82] }); vYuzey('kasis', [[X - 0.02, 1.38, b + (s ? 0.18 : -0.18)], [X - 0.02, 1.38, b], [X - 0.02, 0, b], [X - 0.02, 0, b + (s ? 0.18 : -0.18)]], { e: 0.5, n: [-1, 0, 0] }); } carpma(u, g + 0.05, R, 0.35); }); sayac(4700, 9, 21); stil(lt, 8.4, 'SIFIR ÇİZİK', '+300 STİL', 2.4);
        } else if (lt < 16) {                                   // bowling
          const [q] = dogru(lt, [[11.2, 0], [12.2, 1.0], [15.0, 1.7], [16, 2.7]]), yer = (u) => [77.6 + u * 9, 64.25], [x, z] = yer(q), T0 = (X) => (X - 78.8) / 9; neon(R, t); takip(R, lerp(86.2, 89.4, ss(0.8, 1.8, q)), 64.2, { d: 7.6, eg: 15, roll: -3, y: 0.85 }); izYol(yer, 0, q, 5); duman(yer, q, 0, 9, t, { dx: -1.1 });
          if (q < T0(87.4)) kum(); else burst(q, T0(87.4), 87.5, 0.3, 64.4, 60, [[0.8, 0.66, 0.42], [0.6, 0.48, 0.3]], { v: 5, up: 2.6, life: 1.1, size: 0.6, dir: 0.4 }); EK.forEach(([w, X, Z, it], i) => { ezilen(w, X, Z, q, T0(X), t, { dir: 'w', item: it, uc: 0.7 + i * 0.08, dx: 1.4 + i * 0.5, h: 1.0 + (i % 3) * 0.4, don: 6 + i * 2 }); const d = q - T0(X); if (it === 'kalkan' && d > 0 && d < 1.2) vBB('it_kalkan', X + d * (2 + i), Z - 0.1, { y: 0.5 + d * (3 - i * 0.3) - d * d * 2.6, s: 1.1, rot: d * (9 + i), e: 0.3 }); });
          araba(x, z, 'e', t, { neon: 1, far: 1 }); carpma(lt, 12.16, R, 1.3); vur(lt, 12.47, 88.4, 0.5, 64.4); vur(lt, 12.87, 89.3, 0.7, 64.6); stil(lt, 12.5, 'STRIKE!', '+2500 STİL', 3); sayac(lt < 12.4 ? 4700 : 7200, lt < 12.4 ? 9 : 14, 17);
        } else if (lt < 22.4) {                                 // paramedik sayıyor
          const v = 19.2, u = lt - v; yassi('c0', 70.4, 92.75, {}); yassi('riot', 74.6, 92.7, {}); yassi('c5', 71.0, 94.4, { kan: 0.6 }); if (lt < v + 0.5 && lt > v - 1.2) araba(73.0 + u * 11 - 1.1, 93.5, 'e', t, { far: 1 }); iz([[62, 93.5], [lt < v ? 62.1 : Math.min(98, 73 + u * 11), 93.5]], { kan: 1, a: 0.45 });
          ezilen('mahsul', 73.0, 93.55, lt, v, t, { dir: lt < 18.7 ? 's' : 'w', item: 'olcer', kan: 0.7 }); carpma(lt, v, R, 1); vur(lt, v, 73, 0.5, 93.6); tell('Yirmi iki.', 73, 93.5, 17.0, 18.6, lt, C.mah); tell('...Yirmi üç.', 73, 93.5, 20.4, 22.1, lt, C.mah, 0.5); R.shake = Math.max(R.shake, 0.02 * ss(18.2, 19.2, lt));
        } else {
          const u = lt - 22.4, yer = (q) => [77 + q * 1.5 + Math.cos(q * 5) * 0.7, 93.3 + Math.sin(q * 5) * 0.45], [x, z] = yer(u); kamera(R, 'KORİDOR 1', 23, 100, [x, 0.6, z]); izYol(yer, 0, u, 40); duman(yer, u, 0, 9, t, { renk: [[0.8, 0.85, 0.85], [0.7, 0.75, 0.75]] }); araba(x, z, 'senw'[Math.floor(u * 3.2) % 4], t, { paket: 0 });
        }
      } },

    // 7 — KÖPRÜ: elli dokuz saniye
    { id: 'kopru', dur: 22.4, sert: true, card: ['KÖPRÜ · 12.02', 'TESLİMAT'], shots: [[0, 'kopru', [[0, 79.4, 0.72, 72.4, 9.4, 24, -3], [3.2, 79.4, 0.74, 72.4, 8.6, 23, 0]]], [3.2, 'kopru', [[0, 76, 0.7, 72.6, 8, 18, 0]]], [8.8, 'kopru', [[0, 81.0, 0.72, 72.9, 7.8, 19, 0], [6.4, 81.0, 0.72, 72.9, 7.2, 18, 0]]], [15.2, 'kopru', [[0, 80.4, 0.34, 73.1, 4.6, 26, 0], [1.6, 80.4, 0.3, 73.2, 4.0, 26, 0]]], [16.8, 'kopru', [[0, 81.0, 0.72, 72.9, 7.6, 19, 0], [5.6, 81.0, 0.72, 72.9, 7.0, 19, 0]]]],
      draw(lt, t, R) {
        const KX = 81.3, HX = 77.0, a = 3.2, b = 7.6, yer = (q) => { const k = clamp((q - a) / (b - a)); return [71.0 + 8.55 * (1 - (1 - k) ** 2.2), 73.0 - 0.25 * Math.sin(k * 3.1)]; }, [x, z] = yer(lt), hE = 4.45; holo(83.0, 71.9, t);
        person({ who: 'kpt', x: KX, z: 72.75, dir: lt < 2.0 ? 's' : 'w', t, shake: lt > 1.6 && lt < 7.4 ? 0.015 : 0, hat: 0 }); ezilen('hop', HX, 72.95, lt, hE, t, { dir: lt < 1.4 ? 'e' : 'w', item: 'defter', kan: 0.8 });
        tell('Bu ses ne?', HX, 72.95, 1.2, 2.8, lt, C.hop); if (lt < 3.2) R.shake = 0.035 * ss(0.6, 3.2, lt);
        if (lt >= a) { const k = clamp((lt - a) / (b - a)), akt = lt < b + 0.05; izYol(yer, a, Math.min(lt, b), 18); duman(yer, lt, a, b, t); araba(x, z, k > 0.18 ? 's' : 'e', t, { neon: akt ? 1 : 0, far: akt, dur: lt > b + 1.2, paket: 0 }); if (lt < 8.8) { neon(R, t, 1 - ss(7.4, 7.9, lt)); takip(R, lerp(x + 0.8, 80.2, ss(6, 7.6, lt)), 72.6, { d: lerp(8, 5.0, ss(5, 7.6, lt)), eg: 16, roll: 7 * (1 - ss(6.6, 7.6, lt)) }); sayac(lt < hE ? 7200 : 7700, lt < hE ? 15 : 16, Math.max(1, Math.round(lerp(8, 1, k)))); carpma(lt, hE, R); vur(lt, hE, HX, 0.5, 73.1); stil(lt, 5.2, 'SON VİRAJ', null, 1.8); } }
        if (lt > 9.0 && lt < 15.9) esya('paket', 80.35, 73.35, 0.95); if (lt > 15.9) { kasis(80.35, 73.4); burst(lt, 15.9, 80.35, 0.3, 73.4, 26, [[0.7, 0.5, 0.3], [0.5, 0.34, 0.2]], { v: 3, up: 2.2, life: 0.8 }); }
        tell('Elli dokuz saniye.', x, z, 9.2, 10.9, lt, C.kar, 1.7); tell('Ben bir şey istemedim.', KX, 72.75, 11.2, 12.9, lt, C.kpt); tell('Ben istedim.', 83.0, 71.9, 13.3, 14.9, lt, C.ai); tell('Kasis mi?', KX, 72.75, 16.9, 18.3, lt, C.kpt); tell('İstasyonda hız sorunu var.', 83.0, 71.9, 18.7, 21.4, lt, C.ai);
      } },

    // 8 — SON: beş yıldız
    { id: 'son', dur: 17.6, sert: true, card: ['', ''], shots: [[0, 'kopru', [[0, 81.0, 0.7, 73.4, 8.6, 22, 0], [4.4, 81.0, 0.7, 73.4, 8.0, 22, 0]]], [4.4, 'kopru', [[0, 79.6, 0.7, 73.2, 9.8, 24, 0], [1.6, 79.6, 0.8, 72.6, 9.6, 23, 0], [3.6, 79.6, 1.1, 71.0, 10.4, 21, 0]]], [8.0, 'uzay', [[0, 26, 0.9, 14, 9.6, 6, 0], [5.6, 26, 0.9, 14, 8.0, 4, 0], [9.6, 26, 0.9, 14, 11, 4, 0]]]],
      draw(lt, t, R) {
        if (lt < 8) {
          const [q] = dogru(lt, [[5.6, 0], [6.3, 0.35], [7.6, 1.0], [8, 1.5]]), git = lt > 5.6, z = 75.2 - Math.max(0, q) * 6.7, y = z < 72.3 ? Math.sin(clamp((72.3 - z) / 7) * Math.PI) * 1.6 : 0, KX = 81.5; holo(83.0, 71.9, t); person({ who: 'kpt', x: KX, z: 72.75, dir: lt < 4.4 ? 'e' : lt < 6.3 ? 'w' : 'n', t }); if (lt < 5.4) yassi('hop', 77.0, 72.95, { kan: 0.8 }); else { leke(77.1, 73.05, 0.8); person({ who: 'hop', x: 77.0, z: 72.95, dir: 'e', t, y: Math.sin(clamp((lt - 5.4) / 0.25) * Math.PI) * 0.25 }); } tell('Bunun formu var.', 77.4, 72.95, 5.6, 7.3, lt, C.hop); kasis(79.55, 72.0);
          araba(79.55, z, 'n', t, { dur: !git, y, neon: git ? 1 : 0 }); if (git) { neon(R, t, 0.6); duman(() => [79.55, 75.4], lt, 5.5, 6.2, t); carpma(lt, 6.45, R, 0.7); }
          tell('Teslimat zamanında.', 83.0, 71.9, 0.3, 1.8, lt, C.ai); tell('Tehdit kaldırıldı.', 83.0, 71.9, 2.6, 4.3, lt, C.ai); tell('Kolay gelsin.', 79.55, 75.2, 4.5, 5.6, lt, C.kar, 1.9);
          if (lt > 1.8 && lt < 4.4) OV.push((c) => { for (let i = 0; i < 5; i++) { const d = lt - 1.8 - i * 0.2; if (d > 0) egik(c, '★', 0.36 + i * 0.07, 0.24, 58, '#ffe14a', { k: 1 + hit(d, 0, 10) * 1.2, a: 1 - ss(4.1, 4.4, lt) }); } });
          burst(lt, 7.62, 79.55, 1.2, 68.4, 70, [[0.7, 0.9, 1], [0.9, 1, 1], [0.4, 0.7, 0.9]], { v: 4.4, up: 2, life: 0.6, e: 0.8, size: 0.5 }); carpma(lt, 7.6, R, 1.2); R.flash = Math.max(R.flash, ss(7.7, 8, lt));
        } else {
          const u = lt - 8, x = 23.4 + u * 0.62; R.amb = [0.5, 0.36, 0.6]; R.lava = 0; R.flash = hit(lt, 8, 5) * 0.8; araba(x, 14, 'e', t, { y: 0.45 + Math.sin(u * 0.7) * 0.25, rot: 0.25 - u * 0.24, tint: [1.15, 0.95, 1.15] }); vBB('paket', x - 1.5 - u * 0.1, 13.9, { y: 1.4 + u * 0.05, s: 0.01 });
          for (let i = 0; i < 26; i++) { const a = hash(i, 2) * 6.28, r = 0.6 + hash(i, 3) * 2.4 + u * 0.22; vBB('px', 23.4 + u * 0.3 + Math.cos(a) * r, 13.8, { y: 0.9 + Math.sin(a) * r * 0.7, s: 0.3 + hash(i, 5) * 0.4, tint: [0.7, 0.9, 1], e: 0.5, rot: u + i }); }
          for (let i = 0; i < 9; i++) { const k = (u * 0.25 + i / 9) % 1; vBB('fx_smoke' + i % 4, x - 1.1 - k * 2.6, 13.95, { y: 0.55 + Math.sin(i * 2 + u) * 0.2, s: 0.4 + k, a: 0.35 * (1 - k), alpha: true, tint: i % 2 ? NEON : MAVI, e: 0.5 }); }
          tell('...Stil.', x, 14, 10.6, 12.8, lt, C.kar, 2.0); OV.push(({ txt, g, W, H }) => { const k = ss(13.0, 13.5, lt) * (1 - ss(16.9, 17.5, lt)); if (k <= 0) return; g.fillStyle = `rgba(7,7,13,${0.62 * k})`; g.fillRect(0, 0, W, H); txt('TESLİMAT FİŞİ', 0.5, 0.24, 22, '#ffd86b', 700, 'center', k); [['Teslim edilen', '1', '#7fe07f'], ['Ezilen', '24', '#ff5a50'], ['Hasarlı paket', '0', '#7fe07f'], ['Müşteri puanı', '★★★★★', '#ffe14a']].forEach(([a, b, c], i) => { const q = ss(13.4 + i * 0.4, 13.6 + i * 0.4, lt) * k; txt(a, 0.33, 0.37 + i * 0.1, 27, '#ffffff', 700, 'left', q); txt(b, 0.67, 0.37 + i * 0.1, 27, c, 700, 'right', q); }); });
        }
      } },
  ];
  // Hız kesici: sarı-siyah şeritli alçak tümsek (doğu-batı uzanır)
  function kasis(x, z) { const w = 0.75, h = 0.11, d = 0.17; vFlat('blob', x - w - 0.1, z - 0.3, x + w + 0.1, z + 0.3, 0.03, { alpha: true, a: 0.6 }); vYuzey('kasis', [[x - w, h, z], [x + w, h, z], [x + w, 0, z + d], [x - w, 0, z + d]], { n: [0, 0.6, 0.8], e: 0.35 }); vYuzey('kasis', [[x - w, 0, z - d], [x + w, 0, z - d], [x + w, h, z], [x - w, h, z]], { n: [0, 1, 0], e: 0.3 }); }

  const film = M.bitir(SCENES, { kapak: 32 + 1.9, nota: TK_SES, kart: (c) => { OV.forEach((f) => f(c)); } }), cizim = film.render;
  film.render = (t) => { OV = []; cizim(t); };
  return film;
};
