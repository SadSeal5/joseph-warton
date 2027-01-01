'use strict';
/* Hangisi Kaptan?: köprüde birebir aynı iki kaptan vardır ve ikisi de sahtedir. Her soruyu arkada yerleri silen hademe doğru yanıtlar, herkes onu susturur: gerçek kaptan odur.
   Göndermeler: birbirini gösteren Örümcek Adamlar (oyunun işaret oku), Among Us toplantısı, bilgi yarışması, The Thing'in kan testi.
   İpucu: hademenin saçı, bıyığı ve teni kaptanlarınkiyle aynıdır, kaptanın tilkisi Renault hep onun yanında durur.
   Set: MetaStation'ın gerçek köprüsü (Nanites ile aynı). Motor: src/film25/motor.js, sprite: tools/extract_hangisi.py, ses ve ortak süreler: src/hangisi/sound.js */
const FILM = async () => {
  const S_ = HK_S, T0 = HK_T, DUR = S_.reduce((a, s) => a + s[1], 0), CX = 79.5, CZ = 72, KAPI = [79, 76];
  const BOS = [...[77, 78, 79, 80, 81].flatMap((x) => [72, 73, 74].map((z) => `${x},${z}`)), ...[75, 76, 77, 78, 79, 80, 81, 82, 83].map((x) => `${x},70`), '77,75', '81,75', '75,74', '76,74', '82,74', '83,74', '86,72', KAPI.join()];
  const SETS = { kop: { rgn: [71, 88, 67, 81], ic: true, hide: BOS, tavan: false, saydam: 0.35, kis: 0.95, hale: 0.5 } };
  SETS.kopM = { ...SETS.kop, table: [[79, 72, 'tb_reinf_4']] };      // kan testinin masası: oyunun 3B masası
  const ITEMS = { mop: { n: 'mop', g: [18, 7], ax: 0, s: 0.95, e: 0.12 }, silah: { n: 'silah', g: [5, 11], ax: 90, s: 0.6, e: 0.2 }, cakmak: { n: 'cakmak', g: [3, 3], ax: 0, s: 0.6, e: 0.2 }, cakmakY: { n: 'cakmakY', g: [3, 3], ax: 0, s: 0.6, e: 0.9 }, kart: { n: 'kimlik', g: [10, 6], ax: 0, s: 0.5, e: 0.5 }, pda: { n: 'pda', g: [8, 4], ax: 0, s: 0.5, e: 0.3 }, sapka: { n: 'sapka', g: [6, 3], ax: 0, s: 1, e: 0.2 } };
  const M = await MOTOR25({ assets: HK_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide } = M;
  const RAD = Math.PI / 180, C = { a: '#ffd86b', b: '#ffb04a', ami: '#ff8f86', had: '#d9a2ff', dok: '#8fe6d2', asi: '#f0f0f4', muh: '#ffee7a', ai: '#9be8ff', kan: '#ff4a3a' };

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


  // --- Köprü: kapı, yapay zekâ ekranı, kova ve tilki
  const kapi = (k) => { const n = 'kp' + Math.round(clamp(k) * 7), [x, z] = KAPI, H = 1.19; for (const q of [0.48, 0.52]) { const g = q < 0.5; vYuzey(n, g ? [[x + 1, H, z + q], [x, H, z + q], [x, 0, z + q], [x + 1, 0, z + q]] : [[x, H, z + q], [x + 1, H, z + q], [x + 1, 0, z + q], [x, 0, z + q]], { n: [0, 0, g ? -1 : 1], e: 0.14 }); } };
  const acik = (lt, a) => ss(a, a + 0.3, lt) * (1 - ss(a + 1.5, a + 1.9, lt));
  const EK = [CX, 69.35];                                                      // yapay zekânın ekranı pencerenin önünde tavandan sarkar
  const ekran = (yuz, t) => { kutu(EK[0], 1.56, EK[1] - 0.03, 0.06, 0.5, 0.04, [0.3, 0.32, 0.36]); levha([EK[0] - 0.62, EK[1]], [EK[0] + 0.62, EK[1]], 0.72, 1.86, 'y_' + yuz, { n: [0, 0, 1], e: 0.36 + 0.04 * Math.sin(t * 9), tint: [0.86, 0.86, 0.84] }); };
  const silme = (t) => -50 + 16 * Math.sin(t * 2.86);                          // paspasın gidip gelişi; gövde sabit kalır
  const hademe = (x, z, dir, t, o = {}) => { kisi(o.k || 'had', x, z, dir, t, o.item !== undefined ? o : { item: 'mop', lift: 0.1, thrust: 0.05, ang: o.dur ? -50 : silme(t), ...o }); };
  const koseS = (x, z, dir = 's', kx = 0.55) => { golge(x + kx, z - 0.1, 0.03, 0.3, 0.5); vBB('kova', x + kx, z - 0.1, { y: 0.03, s: 1.05, e: 0.12 }); golge(x - 0.55, z + 0.05, 0.03, 0.28, 0.5); vBB(`tilki_${gor(dir)}0`, x - 0.55, z + 0.05, { y: 0.03, s: 0.95, e: 0.15 }); };
  const ok = (x0, z0, x, z, u, t, ust = 1.58) => { if (u < 0 || u > 2.6) return; const k = ss(0, 0.22, u), h = ust + 0.05 * Math.sin(t * 9); const [a, b] = one(lerp(x0, x, k), lerp(z0, z, k), 0.12); vBB('ok', a, b, { y: lerp(0.9, h, k), s: 0.85, e: 1, a: 1 - ss(2.2, 2.6, u), alpha: true }); };
  // Oyuncuların yerleri
  const A = [78.25, 72], B = [80.75, 72], AM = [79.5, 70.9], HA = [76.3, 71.4];
  const isik = (R, t, o = {}) => {                                             // p: kimin yüzü; kir: alarm; mavi: yarışma; loş: kan testi
    const k = o.k ?? 1, kir = o.kir || 0, m = o.mavi || 0, los = o.los || 0, p = o.p || [CX, 0.95, CZ], a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)], d = t * 2.1;
    R.harita = 0.24 * (1 - los) * (1 - m * 0.7) * k; R.taban = 0.34; R.oz = lerp(0.46, 0.3, Math.max(los, m * 0.6)); R.amb = [lerp(0.42, 0.12, los) * (1 - m * 0.45) * k, lerp(0.4, 0.12, los) * (1 - m * 0.4) * (1 - kir * 0.3) * k, lerp(0.44, 0.18, los) * k];
    R.isik.push({ p: [p[0] - 0.5, 1.9, p[2] + 0.3], hedef: [p[0], 0, p[2]], aci: o.dar || 70, yum: 0.5, renk: m ? '#9cc4ff' : '#ffe6c4', guc: (o.ust ?? 1.5) * k, r: 5.5, golge: 1, huzme: 0.25 + m * 0.45 + los * 0.3 });
    R.isik.push({ p: [p[0] + yn[0] * 2 + yn[1] * 0.9, 1.5, p[2] + yn[1] * 2 - yn[0] * 0.9], hedef: p, aci: 50, yum: 0.7, renk: o.onR || '#ffe4cc', guc: (o.on ?? 1.3) * k, r: 5 });
    R.isik.push({ p: [CX, 1.6, 69.3], renk: '#78a4ff', guc: 1.3 * k, r: 5.5 });
    if (Math.cos(a) < 0) { R.isik.push({ p: [CX, 1.85, 75], renk: '#ffe0b0', guc: 1.5 * k, r: 4.5 }); R.amb = R.amb.map((v) => v * 1.35); }
    if (kir) R.isik.push({ p: [CX, 1.85, 72.5], hedef: [CX + Math.cos(d) * 4, 0.5, 72.5 + Math.sin(d) * 2.6], aci: 40, yum: 0.8, renk: '#ff2c1e', guc: 4.2 * kir, r: 9, huzme: 0.35 * kir });
    if (m) for (const [x, s] of [[A[0], -1], [B[0], 1]]) R.isik.push({ p: [x + s * 0.4, 1.92, 71.3], hedef: [x, 0, 72.1], aci: 30, yum: 0.45, renk: '#dfeaff', guc: 2.2 * m, r: 4.5, golge: 1, huzme: 0.8 * m });
  };
  const SUS = (L, a, b, lt) => L.forEach(([w, x, z], i) => de(w, 'Şşş!', x, z, a + i * 0.07, b, lt));
  const sarap = [[1, 0.1, 0.06], [0.7, 0.03, 0.04], [0.85, 0.05, 0.05]];
  // Kan: çığlık atar, kaptan sıçrar, yerde kaçar
  const kan = (x, z, t, s = 1) => { golge(x, z, 0.03, 0.22, 0.5); vBB('kanK', x + 0.02 * Math.sin(t * 47), z, { y: 0.04 + 0.05 * Math.abs(Math.sin(t * 15)), s: 0.85 * s, e: 0.3, rot: 0.25 * Math.sin(t * 21) }); };
  const masa = (kA, kB, lt) => { for (const [x, k] of [[CX - 0.27, kA], [CX + 0.27, kB]]) { vFlat('blob', x - 0.16, 72.5, x + 0.16, 72.74, 0.506, { alpha: true, a: 0.5 }); vBB(k ? 'petri0' : 'petri1', x, 72.6, { y: 0.5, s: 0.55, e: 0.15 }); } };

  const SC = {
    /* 1 — İki kaptan */
    giris: { card: ['KÖPRÜ · 13.37', 'HANGİSİ KAPTAN?'], K: KES(21.6, [
      [0, ...K('kop', 78.0, 0.95, 71.3, 3.5, 2.9, 5, -12, -4)], [3.1, 'kop', (u, R) => cam(R, 79.5, 0.95, 74, lerp(3.2, 2.8, u), 3, lerp(176, 182, u), { fov: 50 })], [6.9, 'kop', (u, R) => cam(R, 79.9, 0.95, 74, lerp(3.2, 2.9, u), 3, lerp(186, 180, u), { fov: 50 })], [10.9, 'kop', (u, R) => cam(R, CX, 0.95, CZ, lerp(3.4, 2.7, ss(0, 1, u)), 3, 0)], [13.9, ...K('kop', CX, 1.0, 71, 2.0, 1.7, 2, -6, 6)], [17.6, ...K('kop', 78.6, 0.9, 72, 3.2, 2.9, 6, 10, 4)],
    ]), ciz(lt, t, R) {
      const al = ss(10.9, 11.3, lt); kapi(Math.max(acik(lt, 3.1), acik(lt, 6.9))); ekran(lt > 2.9 ? 'hal' : 'neu', t); isik(R, t, { kir: al * 0.7, p: lt < 3.1 ? [78.2, 0.95, 71.4] : lt < 10.9 ? [79.6, 0.95, 73.9] : lt < 13.9 ? [CX, 0.9, 72] : lt < 17.6 ? [CX, 1, 71] : [78.6, 0.9, 72], dar: 76 });
      if (lt > 3.0) { const a = glide(lt, [[3.3, 79.4, 77, 'n'], [4.3, 78.9, 74, 'n'], [10.5, 78.9, 74, 'n'], [10.9, A[0], A[1], 'e']]); kisi('kp', a.x, a.z, lt < 8.0 ? 'n' : lt < 10.5 ? 'e' : 'e', t); }
      if (lt > 6.8) { const b = glide(lt, [[7.1, 79.6, 77, 'n'], [8.1, 80.2, 74, 'n'], [10.5, 80.2, 74, 'n'], [10.9, B[0], B[1], 'w']]); kisi('kp', b.x, b.z, lt < 8.9 ? 'n' : lt < 10.5 ? 'w' : 'w', t); }
      ok(A[0], A[1], B[0], B[1], lt - 11.1, t); ok(B[0], B[1], A[0], A[1], lt - 11.18, t);
      const nis = lt > 14; kisi('ami', AM[0], AM[1], !nis ? 's' : lt < 15.5 ? 'w' : lt < 17.2 ? 'e' : 's', t, nis && lt < 17.6 ? { item: 'silah', lift: 0.12, thrust: 0.16, ang: 90 } : {});
      const h = glide(lt, [[0, 77, 71.5, 'w'], [3, 76.6, 71.5, 'w'], [17.5, 76.9, 72.7, 'e'], [19.6, 77.6, 72.9, 'e']]); hademe(h.x, h.z, lt < 17.5 ? 's' : 'e', t); koseS(76.1, 71.3);
      de('ami', 'Sakin bir gün.', AM[0], AM[1], 1.0, 2.7, lt); de('a', 'Amirim! Köprüde bir sahtekâr var!', 78.9, 74, 4.5, 6.7, lt, 1.62); de('b', 'Amirim! Köprüde bir sahtekâr var!', 80.2, 74, 8.3, 10.5, lt, 1.62);
      de('a', 'SAHTEKÂR BU!', A[0], A[1], 11.5, 13.7, lt, 1.36); de('b', 'SAHTEKÂR BU!', B[0], B[1], 11.58, 13.7, lt, 1.36); de('ami', 'Kıpırdama!', AM[0], AM[1], 14.2, 15.5, lt); de('ami', 'Sen de kıpırdama!', AM[0], AM[1], 15.7, 17.3, lt); de('had', 'Ayakları kaldırın.', 77.6, 72.9, 18.1, 19.8, lt); de('ami', 'Hademe, şimdi olmaz.', AM[0], AM[1], 19.9, 21.5, lt);
    } },
    /* 2 — Acil toplantı */
    toplanti: { card: ['', ''], K: KES(25.6, [
      [0, 'kop', (u, R) => cam(R, CX, 0.95, CZ, lerp(2.6, 3.5, ss(0, 0.5, u)), 8, lerp(-10, 0, u), { fov: 52 })], [3.9, ...K('kop', 77.5, 1.0, 72.4, 2.2, 1.9, 3, -12, -4)], [9.2, ...K('kop', A[0], 1.0, 72, 1.8, 1.6, 2, 6)], [11.1, ...K('kop', 81.5, 1.0, 72.3, 2.2, 2.0, 3, 10, 4)], [16.3, ...K('kop', HA[0], 0.95, HA[1], 2.3, 2.0, 4, -4, 2)], [18.3, ...K('kop', CX, 0.95, CZ, 3.5, 3.4, 6, 4, 0)], [22.3, ...K('kop', 77.9, 1.0, 71.9, 2.7, 2.3, 3, -6, 0)],
    ]), ciz(lt, t, R) {
      kapi(0); ekran(lt < 2.3 ? 'kirm' : 'hal', t); isik(R, t, { kir: 1 - ss(2, 3, lt) * 0.75, dar: 80, p: lt < 3.9 || lt > 18.3 ? [CX, 0.9, 72] : lt < 9.2 ? [77.5, 1, 72.4] : lt < 11.1 ? [A[0], 1, 72] : lt < 16.3 ? [81.5, 1, 72.3] : [HA[0], 0.95, HA[1]] });
      kisi('kp', A[0], A[1], lt > 9.3 && lt < 11.1 ? 's' : lt < 9.3 && lt > 6.9 ? 'w' : 'e', t); kisi('kp', B[0], B[1], lt > 14 && lt < 16.3 ? 's' : lt > 11.1 && lt < 14 ? 'e' : 'w', t, { shake: lt > 14 && lt < 15 ? 0.01 : 0 }); kisi('ami', AM[0], AM[1], 's', t);
      const gel = (w, x0, x, z, d) => { const a = glide(lt, [[0.3, x0, z, d], [1.5, x, z, d]]); kisi(w, a.x, a.z, d, t, { shake: lt > 13.7 && lt < 14.1 ? 0.015 : 0 }); }; gel('asi', 75.6, 76.95, 72.9, 'e'); gel('muh', 75.9, 77.5, 71.8, 'e'); gel('dok', 83.4, 82.0, 72.6, 'w');
      hademe(HA[0], HA[1], lt > 16.3 && lt < 18.3 ? 's' : 'e', t, { dur: lt > 16.3 && lt < 18.4 }); koseS(75.9, 71.1);
      de('ami', 'Kimden şüpheleniyoruz?', AM[0], AM[1], 2.4, 3.9, lt); de('asi', 'Soldaki. Bana selam verdi.', 76.95, 72.9, 4.2, 6.6, lt); de('muh', 'Kaptan selam vermez. Kesin o.', 77.5, 71.8, 6.9, 9.1, lt); ok(77.5, 71.8, A[0], A[1], lt - 7.2, t, 1.33); de('a', 'Nazik olmak suç mu?', A[0], A[1], 9.4, 11.1, lt);
      de('dok', 'Sağdaki de teşekkür etti!', 82.0, 72.6, 11.4, 13.6, lt); de('b', 'Geri alıyorum.', B[0], B[1], 14.4, 16.1, lt); de('had', 'İkisi de kaptan değil.', HA[0], HA[1], 16.5, 18.3, lt); SUS([['muh', 77.5, 71.8], ['ami', ...AM], ['dok', 82.0, 72.6], ['asi', 76.95, 72.9]], 18.5, 19.8, lt);
      de('ami', 'Palyaço burada bile değil.', AM[0], AM[1], 22.5, 24.2, lt); de('asi', 'Alışkanlık.', 76.95, 72.9, 24.3, 25.5, lt);
    } },
    /* 3 — Yarışma */
    yarisma: { card: ['', ''], K: KES(45.4, [
      [0, ...K('kop', EK[0], 1.3, 69.8, 2.9, 2.6, -2, 4, 0)], [2.2, 'kop', (u, R) => cam(R, CX, 1.0, 71.5, lerp(4.0, 3.4, ss(0, 1, u)), 7, lerp(-22, 4, ss(0, 1, u)), { fov: 52 })], [7.5, 'kop', (u, R) => cam(R, A[0], 1.05, 72, lerp(1.7, 1.15, u), 1, lerp(-6, 4, u))], [11.1, ...K('kop', B[0], 1.02, 72, 1.7, 1.5, 2, 4)], [13.2, ...K('kop', HA[0], 0.95, HA[1], 2.4, 2.1, 4, -4, 2)], [17.8, ...K('kop', EK[0], 1.15, 70, 2.8, 2.5, 2, -8, 0)], [20.3, ...K('kop', CX, 0.95, 72, 3.1, 2.8, 4, 2, -2)], [24.7, ...K('kop', HA[0] + 0.45, 0.9, 71.35, 1.8, 1.35, 6, -4, 2)],
      [27.3, ...K('kop', CX, 0.95, 71.6, 3.5, 3.4, 6, -4, 0)], [29.1, ...K('kop', EK[0], 1.15, 70, 2.8, 2.5, 2, 8, 0)], [31.9, 'kop', (u, R) => cam(R, A[0], 1.05, 72, lerp(1.6, 1.3, u), 1, -4)], [34.4, ...K('kop', B[0], 1.02, 72, 1.7, 1.5, 2, 4)], [37.2, ...K('kop', HA[0], 0.95, HA[1], 2.6, 1.9, 4, -6, 2)], [41.4, ...K('kop', B[0], 1.02, 72, 1.7, 1.5, 2, 4)], [42.9, ...K('kop', CX, 0.95, 71.6, 3.0, 3.5, 6, 6, 0)],
    ]), ciz(lt, t, R) {
      const m = ss(2.1, 2.5, lt), had = lt > 13.2 && lt < 17.8 || lt > 24.7 && lt < 27.3 || lt > 37.2 && lt < 41.4; kapi(0); ekran(lt < 2.2 ? 'neu' : lt > 13.3 && lt < 15.3 || lt > 27.3 && lt < 29 ? 'palm' : lt > 42.9 ? 'mut' : lt > 7.5 && lt < 13 || lt > 20.3 && lt < 27 ? 'dus' : 'trol', t);
      isik(R, t, { mavi: m, p: had ? [HA[0], 0.95, HA[1]] : lt < 2.2 ? [CX, 1, 71] : lt > 7.5 && lt < 11.1 || lt > 31.9 && lt < 34.4 ? [A[0], 1, 72] : lt > 11.1 && lt < 13.2 || lt > 34.4 && lt < 42.9 ? [B[0], 1, 72] : [CX, 0.95, 72], ust: 1.1, on: had ? 1.6 : 1.25 });
      if (lt > 42.9) for (let i = 0; i < 46; i++) { const u = (lt - 42.9) * (0.45 + hash(i, 1) * 0.3); if (u < 1.9) vBB('px', 77.2 + hash(i, 2) * 4.6 + 0.1 * Math.sin(t * 4 + i), 70.6 + hash(i, 3) * 2.4, { y: 1.9 - u, s: 0.4, rot: t * 5 + i, e: 0.7, tint: [[1, 0.3, 0.3], [1, 0.85, 0.25], [0.35, 0.8, 1], [0.5, 1, 0.45]][i % 4] }); }
      const cep = lt > 20.8 && lt < 22.9, cepB = lt > 20.8 && lt < 24.6, D4 = ['s', 'w', 'n', 'e']; kisi('kp', A[0], A[1], cep ? D4[Math.floor(lt * 3) % 4] : lt < 2.2 ? 'n' : 's', t, { shake: lt > 8 && lt < 9.4 ? 0.006 : cep ? 0.012 : 0 }); kisi('kp', B[0], B[1], cepB && lt < 22.4 ? D4[Math.floor(lt * 3 + 2) % 4] : lt < 2.2 ? 'n' : 's', t, { shake: cepB ? 0.012 : 0 });
      kisi('ami', 82.7, 71.5, 'w', t); kisi('asi', 77.0, 73.0, 'e', t); if (lt < 24.7 || lt > 27.3) kisi('muh', 77.3, 71.7, lt > 15.1 && lt < 17 ? 'w' : 'e', t); kisi('dok', 82.0, 72.6, 'w', t);
      const tel = lt > 37.2 && lt < 41.4; hademe(HA[0], HA[1], had ? 's' : 'e', t, tel ? { item: lt > 38.9 ? 'pda' : 'mop', lift: lt > 38.9 ? 0.34 : 0.1, thrust: lt > 38.9 ? -0.02 : 0.05, ang: lt > 38.9 ? 0 : -50 } : { dur: had }); koseS(75.9, 71.1, 's', lt > 24.7 && lt < 29 ? 1.25 : 0.55);
      if (lt > 25.1 && lt < 29) { const u = ss(25.1, 25.6, lt); const [a, b] = one(77.15, 71, 0.02); vBB('disk', a, b, { y: lerp(0.3, 0.72, u), s: 0.8, e: 0.5 }); if (lt < 27.3) vGlow(a, 0.95, b + 0.03, 0.3, [0.5, 1, 0.5], 0.3); }
      const ai = (s, a, b) => de('ai', s, EK[0], EK[1], a, b, lt, 1.9); ai('Ben çözerim.', 0.4, 2.1); ai('İstasyonun adı ne?', 5.3, 7.5); de('a', '...Uzay?', A[0], A[1], 9.5, 11.0, lt); de('b', 'Son kararım: uzay.', B[0], B[1], 11.4, 13.1, lt); de('had', 'MetaStation.', HA[0], HA[1], 13.6, 15.1, lt); de('muh', 'Şşş! Önemli bir iş yapıyoruz.', 77.3, 71.7, 15.3, 17.6, lt);
      ai('Nükleer disk nerede?', 18.1, 20.2); de('a', 'Hangi disk?', A[0], A[1], 21.0, 22.4, lt); de('b', 'Bende! Yok, anahtarmış.', B[0], B[1], 22.6, 24.6, lt); de('had', 'Kovada.', HA[0], HA[1], 25.5, 27.2, lt); SUS([['muh', 77.3, 71.7], ['dok', 82.0, 72.6], ['asi', 77.0, 73.0]], 27.5, 28.9, lt);
      ai('Kaptanın evcil hayvanı?', 29.4, 31.8); de('a', 'Mürettebat.', A[0], A[1], 32.9, 34.3, lt); de('b', 'Telefonla arama hakkım var.', B[0], B[1], 34.7, 37.0, lt); de('had', 'Alo? Tilki. Adı Renault.', HA[0], HA[1], 39.2, 41.3, lt); de('b', 'Tilki!', B[0], B[1], 41.6, 42.8, lt); ai('İkiniz de kazandınız!', 43.2, 45.2);
    } },
    /* 4 — Kan testi */
    kan: { card: ['', ''], K: KES(27.8, [
      [0, 'kopM', (u, R) => cam(R, CX, 0.85, 72.4, lerp(3.0, 2.3, u), 5, lerp(-10, 0, u))], [5.2, 'kopM', (u, R) => cam(R, CX - 0.3, 0.72, 72.7, lerp(1.35, 1.05, u), 9, 0)], [7.0, 'kopM', (u, R) => cam(R, lerp(79.1, 77.6, ss(0.25, 1, u)), 0.7, 72.9, lerp(1.6, 2.8, ss(0, 0.5, u)), 12, lerp(0, -8, u), { roll: 4 * Math.sin(u * 14) * (1 - u) })], [9.5, ...K('kopM', 76.9, 0.8, 72.6, 2.5, 2.2, 10, -6, 0)], [12.1, ...K('kopM', 79.0, 1.0, 71.7, 2.6, 2.4, 3, -8, -2)], [13.9, 'kopM', (u, R) => cam(R, B[0], lerp(0.9, 1.05, u), 72, lerp(2.1, 1.5, u), lerp(-4, 0, u), lerp(-10, 6, u))], [18.2, ...K('kopM', 79.9, 0.95, 72.3, 2.5, 2.2, 4, -4, 2)], [20.9, 'kopM', (u, R) => cam(R, CX + 0.35, 0.72, 72.7, 1.15, 9, 0, { roll: u > 0.55 ? 3 * Math.sin(u * 30) : 0 })], [22.3, 'kopM', (u, R) => cam(R, CX, 0.95, 72.1, lerp(3.1, 2.8, u), 4, lerp(4, -2, u))], [25.0, ...K('kopM', B[0], 1.02, 72, 1.7, 1.4, 2, 2)],
    ]), ciz(lt, t, R) {
      const ka = HK_KAN.a, kb = HK_KAN.b, ya = lt > ka, yb = lt > kb, z = lt > 13.9 && lt < 18.2; kapi(0); ekran(ya && lt < 9 || yb ? 'sas' : 'hal', t); masa(ya, yb, lt);
      isik(R, t, { los: z ? 0.3 : 0.85, ust: z ? 2 : 1.7, on: 1.15, onR: z ? '#ffdc90' : '#ffd0a0', dar: z ? 50 : 66, p: lt < 9.5 ? [CX, 0.8, 72.5] : lt < 12.1 ? [76.9, 0.9, 72.5] : lt < 13.9 ? [79, 1, 71.8] : z ? [B[0], 1, 72] : lt < 25 ? [79.8, 0.9, 72.3] : [B[0], 1, 72] });
      const cak = lt > ka - 0.9 && lt < ka + 0.3 ? -0.27 : lt > kb - 0.9 && lt < kb + 0.3 ? 0.27 : 0; kisi('dok', CX + (cak ? cak * 0.5 : 0), 71.85, 's', t, {}); if (cak) { const [a, b] = [CX + cak - 0.16, 72.75]; vBB('cakmakY', a, b, { y: 0.52, s: 0.42, e: 0.12 }); vGlow(a, 0.8, b + 0.02, 0.18, [1, 0.6, 0.2], 0.6); R.isik.push({ p: [a, 0.95, b + 0.15], renk: '#ff9a40', guc: 1.3, r: 2 }); }
      for (const [k, x, yon] of [[ka, CX - 0.27, -1], [kb, CX + 0.27, 1]]) { const u = lt - k; if (u < 0 || u > 4) continue; if (u < 0.15) R.flash = Math.max(R.flash, 0.25); if (u < 0.6) R.shake = Math.max(R.shake, 0.03 * (1 - u / 0.6)); burst(u, 0, x, 0.6, 72.6, 22, sarap, { v: 1.4, up: 1.6, size: 0.16, life: 0.9, e: 0.3, seed: 3 + yon }); const s = clamp(u / 0.55); if (u < 0.55) vBB('kanK', x + yon * 0.5 * s, 72.9 + 0.3 * s, { y: lerp(0.55, 0.05, s) + 0.7 * Math.sin(s * Math.PI), s: 0.6, rot: s * 6, e: 0.35 }); else { const q = clamp((u - 0.55) / 2), kx = x + yon * (0.5 + q * 6), kz = 73.2 + 0.25 * Math.sin(q * 9); if (q < 1) kan(kx, kz, t); if (u < 2.6) de('kan', 'AAAAA!', kx, kz, k + 0.1, k + 1.4, lt, 0.75); } }
      const sil = ss(9.9, 12.2, lt); for (let i = 0; i < 7; i++) { const x = 78.3 - i * 0.55; if (lt > ka + 0.6 + i * 0.17 && sil < 1 && x < 79) { const silindi = lt > 9.9 && x < 77.8 - sil * 2.2 + 0.0 ? 1 : 1; vFlat('kan' + (1 + i % 5), x - 0.24, 73.0, x + 0.24, 73.42, 0.034 + i * 0.0004, { alpha: true, a: lt < 9.9 ? 0.95 : 0.95 * (1 - ss(9.9 + i * 0.25, 10.5 + i * 0.25, lt)) * silindi }); } }
      const hg = glide(lt, [[9.2, 76.3, 71.7, 's'], [9.8, 77.3, 72.9, 'w'], [12.2, 76.1, 72.9, 'w']]); hademe(lt < 9.2 ? HA[0] : hg.x, lt < 9.2 ? HA[1] : hg.z, lt > 9.2 && lt < 12.3 ? 's' : 'e', t, { dur: lt < 9.2 }); koseS(75.6, 71.1);
      const geri = ss(ka, ka + 0.3, lt) * 0.35, gb = ss(kb, kb + 0.3, lt) * 0.35; kisi('kp', A[0] - geri * 0.3, A[1] - 0.1, lt > 12.1 && lt < 13.9 ? 's' : 'e', t, { shake: lt > ka && lt < 9 ? 0.015 : 0 }); kisi('kp', B[0] + gb * 0.3, B[1] - 0.1, z || lt > 25 ? 's' : 'w', t, { shake: yb && lt < 23 ? 0.012 : 0 });
      const s12 = lt > 12.1 && lt < 22.4; kisi('ami', s12 ? 79.25 : 79.6, 71.2, s12 && !z ? 'w' : 's', t, s12 && !z ? { item: 'silah', lift: 0.12, thrust: 0.16, ang: 90 } : {}); kisi('asi', 82.6, 71.4, 'w', t); kisi('muh', 77.2, 71.3, 'e', t, { shake: ya && lt < 8 ? 0.015 : 0 });
      if (z) for (let i = 0; i < 26; i++) { const q = (t * 0.12 + hash(i, 1)) % 1; vBB('px', 79.8 + hash(i, 2) * 2, 71.4 + hash(i, 3), { y: 0.2 + q * 1.6, s: 0.14, a: 0.7 * Math.sin(q * Math.PI), alpha: true, tint: [1.4, 1.1, 0.5], e: 0.9 }); }
      de('dok', 'Kan yalan söylemez.', CX, 72.1, 0.6, 2.5, lt); de('dok', 'Sahtekârın kanı ateşten kaçar.', CX, 72.1, 2.8, 5.1, lt); de('had', 'Orayı yeni silmiştim.', 76.5, 72.9, 10.0, 11.9, lt); de('ami', 'Sahtekâr buymuş!', 79.25, 71.2, 12.3, 13.8, lt); de('b', 'Biliyordum! Kaptan benim!', B[0], B[1], 14.1, 16.1, lt); de('b', 'Halkım, istasyonum...', B[0], B[1], 16.3, 18.1, lt);
      de('dok', 'Formalite icabı sizinkini de...', CX, 72.1, 18.4, 20.4, lt); de('b', 'Çakmak bozuk.', B[0], B[1], 25.3, 27.4, lt);
    } },
    /* 5 — İki sahte: vardiya karışmış */
    iki: { card: ['', ''], K: KES(20.6, [
      [0, 'kop', (u, R) => cam(R, CX, 0.95, CZ, lerp(3.1, 2.6, u), 3, 0)], [3.0, ...K('kop', B[0], 1.0, 72, 2.0, 1.8, 2, -12, -4)], [5.1, ...K('kop', A[0], 1.0, 72, 2.0, 1.8, 2, 12, 4)], [7.0, 'kop', (u, R) => cam(R, CX, 1.0, CZ, lerp(3.2, 2.7, u), 3, lerp(-8, 8, u))], [14.0, ...K('kop', 77.3, 1.0, 72.4, 2.1, 1.9, 3, -8, -2)], [15.9, ...K('kop', AM[0], 1.0, 71.2, 2.2, 1.8, 2, -4, 2)], [18.0, 'kop', (u, R) => cam(R, lerp(79.5, 76.5, ss(0.3, 0.75, u)), 0.95, 71.6, lerp(3.4, 2.6, u), 5, lerp(0, -4, u))],
    ]), ciz(lt, t, R) {
      kapi(0); ekran('hal', t); isik(R, t, { kir: lt < 3 ? 0.5 : 0, dar: 78, p: lt > 14 && lt < 15.9 ? [77.3, 1, 72.4] : lt > 19 ? [76.6, 0.9, 71.6] : [CX, 0.95, 72] });
      for (const [k, P, w] of [[0.5, A, 'e'], [1.0, B, 'w']]) { const u = lt - k, don = lt > 18.9; kisi(u > 0 ? 'lg' : 'kp', P[0], P[1], don ? 'w' : w, t, { shake: u > -0.5 && u < 0.5 ? 0.03 : 0 }); if (u > 0 && u < 1.2) { burst(u, 0, P[0], 0.8, P[1] + 0.1, 26, sarap, { v: 1.6, up: 1.2, size: 0.2, life: 1, e: 0.2, seed: k * 10 }); if (u < 0.14) R.flash = Math.max(R.flash, 0.28); R.shake = Math.max(R.shake, 0.03 * Math.exp(-u * 5)); } }
      const d = lt > 18.9 ? 'w' : 's', kork = lt > 0.5 && lt < 2.5 ? 0.015 : 0; kisi('ami', AM[0], AM[1], d, t, { shake: kork }); kisi('dok', 82.1, 72.6, 'w', t, { shake: kork }); if (lt < 18) kisi('asi', 76.9, 73.1, lt > 14 && lt < 15.9 ? 's' : 'e', t, { shake: kork }); kisi('muh', 77.6, 71.5, lt > 18.9 ? 'w' : 'e', t, { shake: kork });
      hademe(HA[0], HA[1], lt > 18.9 ? 's' : 'w', t, { dur: lt > 19.1 }); koseS(75.9, 71.1);
      de('a', 'Sen de mi?!', A[0], A[1], 1.5, 2.9, lt); de('b', 'Ben iki yıldır kaptanım!', B[0], B[1], 3.1, 5.0, lt); de('a', 'Ben üç aydır!', A[0], A[1], 5.2, 6.8, lt); de('b', 'Hangi günler?', B[0], B[1], 7.1, 8.5, lt); de('a', 'Pazartesi, çarşamba, cuma.', A[0], A[1], 8.7, 10.8, lt); de('b', 'Ben salı, perşembe!', B[0], B[1], 11.0, 12.5, lt); de('a', 'Zammı sen mi verdin?', A[0], A[1], 12.6, 13.95, lt); de('asi', 'O zammı geri vermem.', 76.9, 73.1, 14.2, 15.8, lt); de('ami', 'O zaman gerçek kaptan nerede?', AM[0], AM[1], 16.1, 18.1, lt);
    } },
    /* 6 — Hademe */
    hademe: { card: ['', ''], K: KES(32.4, [
      [0, 'kop', (u, R) => cam(R, HA[0], lerp(0.9, 1.05, u), HA[1], lerp(2.5, 1.35, ss(0, 1, u)), 3, lerp(-10, 0, u))], [7.9, ...K('kop', 79.0, 1.0, 71.6, 2.8, 2.5, 3, 6, 0)], [10.0, ...K('kop', HA[0], 1.03, HA[1], 1.6, 1.3, 2, 4, 0)], [13.4, ...K('kop', 77.5, 1.0, 71.9, 1.9, 1.8, 2, 0)], [14.1, ...K('kop', CX, 1.0, 71.3, 2.2, 2.1, 2, 0)], [14.8, ...K('kop', 81.6, 1.0, 72.5, 2.0, 1.9, 2, 0)], [15.5, ...K('kop', 77.0, 1.0, 71.9, 2.5, 2.2, 3, 8, 0)], [20.2, ...K('kop', HA[0], 1.0, HA[1], 1.9, 1.6, 2, -6, 0)], [22.8, ...K('kop', CX, 0.98, CZ, 2.8, 2.3, 3, 4, -2)], [26.9, 'kop', (u, R) => cam(R, lerp(78.0, 79.2, u), 0.92, 72.2, lerp(3.0, 3.9, u), 6, lerp(-10, 0, u), { fov: 50 })],
    ]), ciz(lt, t, R) {
      const ani = lt > 13.4 && lt < 15.5, son = lt > 26.9, sh = lt > 15.6 && lt < 22.9; kapi(0); ekran(ani || lt > 7.9 && lt < 10 || lt > 22.8 && !son ? 'hal' : son ? 'mut' : lt < 8 ? 'sas' : 'uzg', t); if (ani) R.gri = 0.85;
      isik(R, t, { p: ani || lt > 7.9 && lt < 10 ? [79.0, 1, 71.7] : lt < 22.8 ? [HA[0] + 0.3, 1, HA[1]] : [CX, 0.95, 72], dar: son ? 82 : 62, onR: '#ffdca8', on: 1.4 });
      const hg = glide(lt, [[26.9, 77.4, 72.9, 'e'], [31.6, 81.6, 73.1, 'e']]), kartV = lt > 6.0 && lt < 7.9, hx = son ? hg.x : HA[0], hz = son ? hg.z : HA[1];
      hademe(hx, hz, son ? 'e' : lt > 15.5 && lt < 20.2 ? 'e' : 's', t, { dur: !son && lt > 1.5 }); if (kartV) { const [a, b] = one(HA[0], HA[1], 0.2); vBB('kimlik', a + 0.3, b, { y: lerp(0.3, 0.63, ss(6, 6.3, lt)), s: 0.42, e: 0.5 }); vGlow(a + 0.3, 0.76, b + 0.02, 0.4, [1, 0.8, 0.35], 0.4 * ss(6, 6.4, lt)); }
      if (son) { golge(hx - 0.6, hz + 0.05, 0.03, 0.28, 0.5); vBB(`tilki_${gor('e')}0`, hx - 0.62, hz + 0.05, { y: 0.03, s: 0.95, e: 0.15 }); vBB('kova', 75.9 + 0.55, 71, { y: 0.03, s: 1.05, e: 0.12 }); } else koseS(75.9, 71.1);
      const kalk = (P) => son ? 0.16 * (1 - ss(0.45, 0.75, Math.abs(hx + 0.35 - P[0]))) : 0, ay = kalk(A); const ax = sh ? lerp(A[0], 77.35, ss(15.6, 16, lt)) : A[0]; kisi(sh ? 'lgN' : lt > 22.9 ? 'lg' : 'lg', ax, sh ? 71.6 : A[1], ani ? 's' : sh || lt < 15.6 ? 'w' : lt < 26.9 ? 'e' : 's', t, { y: ay, ...(sh ? { item: 'sapka', lift: 0.1, thrust: 0.14, ang: 0 } : {}) });
      kisi('lg', B[0], B[1], lt > 24.7 ? 's' : 'w', t, { y: kalk(B) }); kisi('ami', AM[0], AM[1], ani || son ? 's' : 'w', t); kisi('dok', 82.1, 72.0, son || ani ? 's' : 'w', t); if (!sh) { kisi('asi', 76.9, son ? 71.2 : 73.1, son || ani ? 's' : 'w', t, { a: lt < 7.9 ? 0 : 1 }); kisi('muh', 77.6, 71.5, son || ani ? 's' : 'w', t); }
      de('had', 'İki yıl önce bir gün izin aldım.', HA[0], HA[1], 1.5, 3.8, lt); de('had', 'Kimse fark etmedi.', HA[0], HA[1], 4.1, 5.9, lt); de('ami', 'Neden söylemediniz?!', AM[0], AM[1], 8.1, 9.9, lt); de('had', 'Söyledim.', HA[0], HA[1], 10.3, 11.6, lt); de('had', '"Şşş" dediniz.', HA[0], HA[1], 11.9, 13.3, lt);
      if (ani) { de('muh', 'Şşş!', 77.6, 71.5, 13.4, 14.2, lt); de('ami', 'Şşş!', AM[0], AM[1], 14.0, 14.9, lt); de('dok', 'Şşş!', 82.1, 72.0, 14.7, 15.5, lt); }
      de('a', 'Şapkanız, efendim.', 77.35, 71.6, 16.2, 17.9, lt); de('had', 'Salı günü bütçe toplantısı var.', HA[0], HA[1], 20.4, 22.6, lt); de('a', 'Salı senindi.', A[0], A[1], 23.1, 24.6, lt); de('b', 'Lütfen beni tutuklayın.', B[0], B[1], 24.8, 26.7, lt); de('had', 'Ayakları kaldırın.', hx, hz, 28.3, 30.0, lt); for (const [w, P] of [['a', A], ['b', B]]) de(w, 'Emredersiniz!', P[0], P[1], 30.3, 32.0, lt);
      R.kara = Math.max(R.kara || 0, ss(31.9, 32.35, lt));
    } },
    bit: { card: ['', ''], K: KES(2.6, [[0, 'kop', (u, R) => { cam(R, CX, 0.9, CZ, 2); R.kara = 1; }]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const DEV = [[T0.toplanti + 0.05, 2.2, 'ACİL TOPLANTI', 84, '#ff4a3a'], [T0.yarisma + 2.4, 2.7, 'KİM KAPTAN OLMAK İSTER?', 58, '#ffd86b']];
  const kart = ({ t, W, H, txt, g }) => {
    for (const [a, s, y, px, c] of DEV) { const d = t - a; if (d > 0 && d < s) { const k = 1 + 0.5 * (1 - ss(0, 0.14, d)), q = d < 0.35 ? (hash(Math.floor(d * 40), 2) - 0.5) * 0.012 : 0; txt(y, 0.5 + q, 0.84 + q, px * k, c, 900, 'center', ss(0, 0.08, d) * (1 - ss(s - 0.25, s, d))); } }
    const o = t - T0.toplanti - 20.2; if (o > 0 && o < 2.1) [['OYLAMA', 0.655, 40, '#ffffff', 0], ['SOLDAKİ: 2', 0.735, 28, C.a, 0.3], ['SAĞDAKİ: 2', 0.795, 28, C.b, 0.6], ['PALYAÇO: 1', 0.855, 28, '#ff8fd8', 0.9]].forEach(([s, y, px, c, a]) => { if (o > a) txt(s, 0.5, y, px, c, 800, 'center', ss(a, a + 0.1, o) * (1 - ss(1.95, 2.1, o))); });
    const s = t - T0.bit; if (s > 0) txt('HANGİSİ KAPTAN?', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.0, 2.5, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'giris', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 79, 0.8, 72, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.giris + 12.2, kart, nota: HK_SES });
};
