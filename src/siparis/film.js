'use strict';
/* Son Sipariş: aşçı, şapkasındaki farenin yemekleri pişirdiğini sanır. Fare ise ünlü eleştirmendir: her saç çekişi kırılan bir yıldızdır, yemekleri üç yıldır aşçı tek başına yapmıştır.
   Göndermeler: Ratatouille, öfkeli şef yarışmaları, tuz serpme videosu, mutfaktaki kuzey ışıkları.
   İpucu: her çekişte kalem sesi duyulur (SP_CEK), şapkanın kenarından defterin ucu görünür.
   Set: MetaStation'ın gerçek mutfağı ve salonu, arada servis tezgâhı. Motor: src/film25/motor.js, sprite: tools/extract_siparis.py, ses ve ortak süreler: src/siparis/sound.js */
const FILM = async () => {
  const S_ = SP_S, T0 = SP_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  const TEZ = [[110, 84, 'tb_iron_6', 6], [111, 84, 'tb_iron_14', 14], [112, 84, 'tb_iron_10', 10], [110, 85, 'tb_iron_5', 5], [111, 85, 'tb_iron_13', 13], [112, 85, 'tb_iron_9', 9], [112, 82, 'tb_iron_0', 0], [110, 82, 'tb_iron_0', 0], [107, 75, 'tb_wood_6', 6], [108, 75, 'tb_wood_10', 10], [107, 76, 'tb_wood_5', 5], [108, 76, 'tb_wood_9', 9]];   // tezgâhların üstü boşaltılır
  const SALON = ['107,74', '108,74', '109,74', '109,75', '109,76', '109,77', '110,75', '110,76', '110,77', '111,75', '111,76', '111,77', '111,74', '112,75', '112,76', '107,77', '108,77', '106,75', '106,76', '106,77', '107,78', '108,78', ...[107, 108, 109, 110, 111, 112, 113].map((x) => `${x},79`)];   // yol ve kadraj için sandalyeler kaldırılır
  const SETS = { mut: { rgn: [99, 121, 71, 91], ic: true, tavan: false, hide: [...TEZ.map((a) => a[0] + ',' + a[1]), ...SALON, '108,80'], table: TEZ, saydam: 0.35, kis: 0.95, hale: 0.5 } };
  const ITEMS = { bicak: { n: 'bicak', g: [3, 27], ax: 0, fl: 1, s: 0.7, e: 0.2 }, catal: { n: 'catal', g: [3, 24], ax: 0, s: 0.5, e: 0.2 }, tuz: { n: 'tuz', g: [3, 10], ax: 0, s: 0.7, e: 0.25 }, tava: { n: 'tava', g: [8, 3], ax: 0, s: 0.8, e: 0.15 }, tabak: { n: 'tabak', g: [13, 9], ax: 0, s: 0.6, e: 0.15 } };
  const M = await MOTOR25({ assets: SP_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, tell, person, burst, glide } = M;
  const RAD = Math.PI / 180, C = { sef: '#ffd86b', gar: '#9be8ff', ele: '#d9a2ff', bot: '#a6ec7c', dom: '#ff6a52' };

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



  // --- Oyuncular ve yerleri
  const SF = [112.4, 83.35], GR = [110.1, 83.3], MA = [108, 76.1], EL = [108, 74.55], PL = [108, 75.25], KP = [108.5, 79.5];
  const cekT = []; for (const [id, L] of Object.entries(SP_CEK)) for (const t of L) cekT.push(T0[id] + t);
  const cek = (t) => cekT.some((a) => t > a && t < a + 0.55) && Math.floor(t * 11) % 2 === 0;       // fare çekince şapka kıpırdar
  const sef = (x, z, dir, t, o = {}) => { kisi(o.k || (cek(t) ? 'sefK' : 'sef'), x, z, dir, t, { shake: o.shake || (cekT.some((a) => t > a && t < a + 0.5) ? 0.008 : 0), ...o }); };
  const ust = (n, x, z, s, o = {}) => { vFlat('blob', x - 0.18 * s, z - 0.1, x + 0.18 * s, z + 0.12, 0.507, { alpha: true, a: 0.45 }); vBB(n, x, z, { y: 0.5, s, e: 0.16, ...o }); };          // tezgâh ve masa üstü
  const yatik = (n, x, z, w, h, y = 0.512, o = {}) => vFlat(n, x - w / 2, z - h / 2, x + w / 2, z + h / 2, y, { alpha: true, ...o });
  const domates = (x, z, t, o = {}) => { const y = o.y ?? 0.5; golge(x, z, (o.zem ?? 0.5), 0.26, 0.5); vBB(`dom_${gor(o.dir || 's')}0`, x, z, { y: y + 0.02 * Math.abs(Math.sin(t * 7)) * (o.sakin ? 0 : 1), s: o.s || 1, e: 0.18, rot: o.rot || 0 }); };
  const fare = (n, x, z, dir, y, s = 1, o = {}) => vBB(`${n}_${gor(dir)}0`, x, z, { y: y - (gor(dir) === 's' || gor(dir) === 'n' ? 2.6 : 4) / 32 * 1.2 * s, s, e: 0.22, ...o });
  const alev = (x, z, y, s, t, i = 0) => { vBB('ates' + Math.floor(t * 9 + i * 1.7) % 3, x, z, { y: y - 0.14 * s, s, e: 1 }); vGlow(x, y + 0.3 * s, z + 0.05, 0.5 * s, [1, 0.5, 0.15], 0.35); };
  const yangin = (t, k) => { if (k <= 0) return; alev(111.5, 82.95, 0.72, 1.3 * k, t); alev(113.5, 82.95, 0.72, 1.3 * k, t, 1); alev(112.5, 82.5, 0.5, 1.5 * k, t, 2); if (k > 0.7) { alev(110.5, 82.5, 0.5, 1.2 * k, t, 3); for (let i = 0; i < 6; i++) { const q = (t * 0.35 + hash(i, 4)) % 1; vBB('fx_smoke' + (1 + i % 3), 111 + hash(i, 5) * 3, 82.3, { y: 1 + q * 0.9, s: 1 + q, a: 0.35 * (1 - q), alpha: true, tint: [0.3, 0.3, 0.32] }); } } };
  const duman = (x, z, y, t, k = 0.3) => { for (let i = 0; i < 4; i++) { const q = (t * 0.4 + i / 4) % 1; vGlow(x + 0.05 * Math.sin(t * 2 + i * 2), y + q * 0.45, z + 0.02, 0.1 + q * 0.12, [0.9, 0.9, 0.95], 0.16 * k * 3 * (1 - q)); } };
  // p: aydınlanan yüz; salon: sıcak restoran; gerilim: kısık; ates: yangın; gun: son yemek
  const isik = (R, t, o = {}) => {
    const k = o.k ?? 1, g = o.gerilim || 0, at = o.ates || 0, p = o.p || [112, 0.95, 83.4], a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)];
    R.harita = 0.3 * (1 - g * 0.75) * k; R.taban = 0.34; R.oz = lerp(0.46, 0.28, g); R.amb = [lerp(0.52, 0.11, g) * k, lerp(0.49, 0.1, g) * k, lerp(0.47, 0.13, g) * k];
    R.isik.push({ p: [p[0] - 0.5, 1.9, p[2] + 0.3], hedef: [p[0], 0, p[2]], aci: o.dar || 70, yum: 0.5, renk: o.ustR || '#ffe2b8', guc: (o.ust ?? 1.5) * k, r: 5.5, golge: 1, huzme: 0.2 + g * 0.5 });
    R.isik.push({ p: [p[0] + yn[0] * 2 + yn[1] * 0.9, 1.5, p[2] + yn[1] * 2 - yn[0] * 0.9], hedef: p, aci: 50, yum: 0.7, renk: o.onR || '#ffe4cc', guc: (o.on ?? 1.25) * k, r: 5 });
    R.isik.push({ p: [110, 1.7, 75], renk: '#ffb870', guc: 1.5 * (1 - g * 0.7) * k, r: 6 });
    if (at) R.isik.push({ p: [112.4, 1.2, 82.2], renk: '#ff7a24', guc: at * (1.9 + 0.5 * Math.sin(t * 17) * Math.sin(t * 7.3)), r: 8 });
    if (o.arka) R.isik.push({ p: [p[0] + 0.9, 1.6, p[2] - 1.3], hedef: p, aci: 45, yum: 0.6, renk: o.arka, guc: 2.2 * k, r: 4 });
  };
  const masaO = (t, o = {}) => { if (!o.bos) yatik('tabak', PL[0], PL[1] + 0.05, 0.5, 0.36, 0.512, { tint: [0.75, 0.75, 0.75] }); yatik('catal', PL[0] - 0.4, PL[1] + 0.08, -0.1, -0.4, 0.512); if (!o.kasiksiz) yatik('kasik', PL[0] + 0.4, PL[1] + 0.08, -0.09, -0.4, 0.512); };
  const ele = (t, o = {}) => kisi('ele', o.x ?? EL[0], o.z ?? EL[1], o.dir || 's', t, o);

  const YANLIS = [['seker', 'Şeker mi? Tamam!', 5.0], ['aci', 'Acı sos mu? Tamam!', 7.3], ['gazete', 'Gazete mi? Peki!', 9.6]];
  const KIR = [['seker', 'ŞEKER', 14.5], ['aci', 'ACI SOS', 16.0], ['gazete', 'GAZETE', 17.5]];
  const SC = {
    /* 1 — Yıldızlı müşteri */
    giris: { card: ['MUTFAK · 19.30', 'SON SİPARİŞ'], K: KES(21.4, [
      [0, ...K('mut', 112.0, 0.95, 83.3, 3.1, 2.6, 7, -14, -4)], [2.7, ...K('mut', 111.3, 0.95, 83.3, 3.1, 2.8, 6, -4, 4)], [9.45, ...K('mut', GR[0], 1.02, 83.3, 1.9, 1.5, 2, -6, 0)], [10.8, 'mut', (u, R) => cam(R, EL[0], 1.0, 74.7, lerp(3.3, 1.9, ss(0, 1, u)), lerp(7, 3, u), lerp(10, 0, u))], [14.0, ...K('mut', SF[0], 1.2, 83.3, 2.5, 2.15, 2, 8, 0)], [19.0, ...K('mut', SF[0], 1.2, 83.3, 2.1, 2.4, 2, -4, 2)],
    ]), ciz(lt, t, R) {
      const kar = lt > 10.8 && lt < 14; isik(R, t, { gerilim: kar ? 0.8 : 0, p: kar ? [EL[0], 1, EL[1]] : lt > 9.45 && lt < 10.8 ? [GR[0], 1, 83.3] : [lt < 2.7 || lt > 14 ? SF[0] : 111.3, 0.95, 83.3], dar: kar ? 50 : 78, arka: kar ? '#8fa8ff' : null, ust: kar ? 1.8 : 1.5 });
      const ac = lt > 14.9 && lt < 20.4, u = ss(14.9, 15.3, lt) * (1 - ss(20.1, 20.4, lt)); const kes = lt < 2.6;
      sef(SF[0], SF[1], lt > 3.4 && lt < 10.8 ? 'w' : 's', t, { k: ac ? 'sefF' : null, ...(kes ? { item: 'bicak', lift: 0.1 + 0.07 * Math.abs(Math.sin(lt * 10)), thrust: 0.1, ang: 95 } : {}) });
      if (ac) { const [a, b] = one(SF[0], SF[1], 0.05); vBB('sapka', a + 0.03, b, { y: 1.2 + 0.28 * u, s: 1, e: 0.2 }); }
      if (!kar) { yatik('tabak', 111.9, 84.25, 0.5, 0.36, 0.512, { tint: [0.7, 0.7, 0.7] }); ust('tuz', 110.6, 84.2, 0.5); ust('biber', 110.45, 84.2, 0.5); ust('tava', 111.25, 84.2, 0.6); }
      if (lt > 2.7 && lt < 10.9) { const g = glide(lt, [[2.7, 108.5, 80.3, 's'], [3.1, 108.6, 81.6, 's'], [3.6, GR[0], GR[1], 'e']]); kisi('gar', g.x, g.z, g.m ? g.dir || 'e' : lt > 9.45 ? 's' : 'e', t, { shake: lt > 3.6 && lt < 5 ? 0.008 : 0 }); } else if (lt > 14 && lt < 15.2) { const g = glide(lt, [[14, GR[0], GR[1], 'n'], [15.1, 108.5, 81, 'n']]); kisi('gar', g.x, g.z, 'w', t); }
      ele(t); masaO(t);
      if (kar) yatik('gazete', 108.75, 75.6, 0.5, 0.4, 0.512, {});
      de('gar', 'Eleştirmen geldi.', GR[0], GR[1], 3.7, 5.2, lt); de('gar', 'Son restoranı kapattı.', GR[0], GR[1], 5.5, 7.3, lt); de('sef', 'Eleştiriyle mi?', SF[0], SF[1], 7.5, 9.2, lt, 1.62); de('gar', 'Kaynakla.', GR[0], GR[1], 9.5, 10.75, lt);
      de('ele', 'Menü istemem. Beni şaşırtın.', EL[0], EL[1], 11.7, 13.9, lt); de('sef', 'Hazır mısın ortak?', SF[0], SF[1], 15.4, 17.1, lt, 1.98); de('sef', '"Evet" dedi.', SF[0], SF[1], 18.5, 20.1, lt, 1.98);
    } },
    /* 2 — Malzeme yok, domates organik */
    malzeme: { card: ['', ''], K: KES(20.4, [
      [0, ...K('mut', 111.3, 0.95, 83.3, 3.0, 2.8, 6, 6, 0)], [2.0, 'mut', (u, R) => cam(R, 111.3, 0.52, 84.42, lerp(1.35, 1.1, u), lerp(38, 42, u), 0)], [4.8, ...K('mut', GR[0], 1.0, 83.3, 1.9, 1.7, 2, 0)], [6.3, ...K('mut', 110.9, 0.95, 83.2, 3.2, 2.9, 5, -8, 0)], [9.5, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.7, 2, 6)], [11.5, ...K('mut', 110.1, 1.0, 83.3, 1.9, 1.7, 2, -4)], [13.4, ...K('mut', 111.3, 0.9, 83.6, 3.0, 2.7, 6, 0, 4)], [16.3, 'mut', (u, R) => cam(R, 111.2, 0.72, 84.4, lerp(1.7, 1.2, u), 4, lerp(-4, 4, u))], [18.0, 'mut', (u, R) => cam(R, SF[0], 1.12, 83.3, lerp(1.5, 1.15, u), 1, lerp(4, -2, u))],
    ]), ciz(lt, t, R) {
      const ger = lt > 15.7 ? 0.65 : 0; isik(R, t, { gerilim: ger, dar: 80, arka: ger ? '#ffb070' : null, p: lt > 9.5 && lt < 11.5 || lt > 18 ? [SF[0], 1, 83.3] : lt > 11.5 && lt < 13.4 || lt > 4.8 && lt < 6.3 ? [110.1, 1, 83.3] : lt > 2 && lt < 4.8 ? [111.3, 0.5, 84.6] : [111.3, 0.9, 83.6] });
      sef(SF[0], SF[1], lt > 15.9 ? 's' : lt < 2 ? 'w' : lt > 9.5 && lt < 11.5 ? 's' : 'w', t, {}); ele(t); masaO(t);
      if (lt < 6.4) { const g = glide(lt, [[0, 109.4, 83.1, 'e'], [0.5, GR[0], GR[1], 'e']]); kisi('gar', g.x, g.z, lt > 4.8 ? 's' : 'e', t); } else kisi('gar', 109.2, 82.1, 's', t);
      if (lt > 1.8 || lt < 1.8) { ust('yumurta', 111.0, 84.45, 0.5); yatik('not', 111.5, 84.45, 0.42, 0.46, 0.512, { tint: [0.5, 0.5, 0.48], e: 0.02 }); }
      if (lt > 6.2) { const g = glide(lt, [[6.2, 108.5, 80.4, 's'], [6.9, 108.7, 82.2, 's'], [7.6, 110.1, 83.3, 'e'], [15.2, 110.1, 83.3, 'w'], [16.2, 108.5, 81, 'w']]); if (lt < 16.3) { kisi('bot', g.x, g.z, lt < 7 ? 's' : lt > 11.5 && lt < 13.4 ? 's' : lt > 15.2 ? 'w' : 'e', t); if (lt < 13.6) { const [a, b] = one(g.x + 0.2, g.z, 0.12); vBB(`dom_${lt > 11.5 && lt < 13.4 ? 's' : 'e'}0`, a, b, { y: 0.38 + 0.01 * Math.sin(t * 20), s: 0.75, e: 0.18 }); } } }
      if (lt > 13.6) { const u = ss(13.6, 13.9, lt); domates(lerp(110.4, 111.2, u), lerp(83.5, 84.45, u), t, { y: lt < 13.9 ? 0.5 + 0.3 * Math.sin(u * Math.PI) : 0.5, dir: lt > 16.3 && lt < 18 ? 's' : 'e', s: 0.8 }); }
      de('gar', 'Dolapta bunlar kalmış.', GR[0], GR[1], 0.4, 1.95, lt); de('gar', 'Çok acıkmıştım.', GR[0], GR[1], 4.9, 6.25, lt); de('bot', 'Organik.', 110.1, 83.3, 7.9, 9.3, lt); de('sef', 'Bana bakıyor.', SF[0], SF[1], 9.8, 11.35, lt, 1.62); de('bot', 'Çok organik.', 110.1, 83.3, 11.8, 13.3, lt); de('bot', 'İadesi yok.', 110.1, 83.3, 14.1, 15.5, lt); de('sef', 'Ortak?', SF[0], SF[1], 18.7, 20.1, lt, 1.62);
    } },
    /* 3 — Cehennem mutfağı */
    savas: { card: ['', ''], K: KES(37, [
      [0, 'mut', (u, R) => cam(R, 111.7, 0.85, 83.9, lerp(2.9, 2.3, u), 6, lerp(-16, 12, u), { roll: 4 * Math.sin(u * 9) })], [2.3, 'mut', (u, R) => cam(R, 111.4, 0.75, 84.2, lerp(2.0, 1.7, u), 4, lerp(18, 2, u), { roll: -4 * Math.sin(u * 8) })], [5.0, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.6, 3, 4)], [7.3, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.6, 3, -6)], [9.6, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.6, 3, 2)], [12.0, ...K('mut', 111.2, 0.72, 84.4, 1.6, 1.2, 5, -4, 2)],
      [13, 'mut', (u, R) => cam(R, 112.1, lerp(0.85, 1.0, u), 83.6, lerp(2.3, 1.75, ss(0, 1, u)), lerp(-1, 4, u), lerp(-14, 6, u))], [19.0, ...K('mut', 111.9, 0.95, 83.3, 3.1, 2.7, 6, 4, 0)], [23.6, 'mut', (u, R) => cam(R, EL[0], 1.0, 74.7, lerp(2.3, 1.9, u), 3, lerp(8, 2, u))], [25.6, ...K('mut', 111.5, 1.05, 81.3, 2.6, 2.4, 2, 180)], [27.5, ...K('mut', EL[0], 1.02, 74.7, 1.8, 1.6, 2, 0)], [29.1, ...K('mut', 111.5, 1.05, 81.3, 2.4, 2.3, 2, 182)], [30.5, ...K('mut', EL[0], 1.02, 74.7, 1.6, 1.35, 2, 0)], [32.3, ...K('mut', 111.5, 1.05, 81.3, 2.3, 2.9, 3, 178)],
    ]), ciz(lt, t, R) {
      const tz = lt > 13 && lt < 19, at = ss(20.5, 21.2, lt), yn = lt > 25.6 && lt < 27.5 || lt > 29.1 && lt < 30.5 || lt > 32.3, sal = lt > 23.6 && !yn;
      isik(R, t, { gerilim: tz ? 0.7 : sal ? 0.35 : 0, ates: at * (sal ? 1.3 : 1), dar: tz ? 60 : 78, arka: tz ? '#ffc070' : lt < 5 ? '#ff6a40' : sal ? '#ff8a3a' : null, p: sal ? [EL[0], 1, EL[1]] : yn ? [111.5, 1, 81.3] : lt < 5 || lt > 12 && lt < 13 ? [111.6, 0.85, 84] : [SF[0], 1, 83.4] });
      yangin(t, at);
      if (lt < 5) { const v = SP_BIC.find((a) => lt > a - 0.25 && lt < a + 0.35), q = v ? ss(v, v + 0.14, lt) : 0; sef(SF[0] - 0.25 * q, SF[1], 'w', t, { item: 'bicak', lift: 0.14 - 0.06 * q, thrust: 0.1 + 0.16 * q, ang: lerp(-20, 110, q) }); let x = 111.3, y = 0.5; for (const a of SP_BIC) { const u = clamp((lt - a) / 0.5); if (u > 0 && u < 1) y = 0.5 + 0.6 * Math.sin(u * Math.PI); } x += 0.35 * Math.sin(lt * 2.4); domates(x, 84.3, t, { y, dir: 'e', s: 0.82, rot: 0.2 * Math.sin(lt * 8) }); SP_BIC.forEach((a, i) => { const u = (lt - a - 0.08) / 0.3; if (u > 0 && u < 1) { vBB('slash' + Math.min(5, Math.floor(u * 6)), 111.5, 84.45, { y: 0.35, s: 1, e: 0.7, a: 0.65, alpha: true }); R.shake = Math.max(R.shake, 0.015); } }); }
      else if (lt < 23.6 || yn) {
        const y = YANLIS.find(([, , a]) => lt > a && lt < a + 2.3);
        if (lt < 20.4 && !tz) ust('tava', 111.7, 84.3, 0.9);
        if (y) { const u = (lt - y[2] - 1.05) / 0.5, k = clamp(u); if (lt > y[2] + 0.55 && u < 1) { const [a, b] = one(lerp(SF[0] - 0.3, 111.7, k), lerp(83.4, 84.3, k), 0.15); vBB(y[0], a, b, { y: lerp(0.5, 0.72, k) + 0.3 * Math.sin(k * Math.PI), s: 0.6, rot: k * 5, e: 0.25 }); } if (u > 0.9 && u < 2.2) burst(u - 0.9, 0, 111.7, 0.85, 84.5, 12, [[1, 0.9, 0.7], [1, 0.4, 0.2], [0.8, 0.8, 0.8]], { v: 0.6, up: 0.8, size: 0.09, life: 0.7, e: 0.3, seed: y[2] }); }
        if (yn) sef(111.5, 81.35, 'n', t, { shake: lt > 32.3 ? 0.004 : 0 }); else sef(SF[0], SF[1], tz ? 'w' : 's', t, tz ? { item: 'tuz', lift: 0.54, thrust: 0.16, ang: 125 + 8 * Math.sin(lt * 20) } : {});
        if (lt > 9 && lt < 13 || tz) domates(tz ? 111.72 : 111.0, 84.2, t, { dir: lt > 12 && !tz ? 's' : 'e', s: tz ? 0.55 : 0.8, sakin: lt > 15.5, rot: tz ? 0.1 * Math.sin(lt * 3) : 0 });
        if (tz) { for (let i = 0; i < 70; i++) { const q = ((lt - 13.7) * 0.55 - hash(i, 1)) ; if (q < 0 || lt > SP_TUZ[1] + 0.3) continue; const f = q % 1, [a, b] = one(112.02 - 0.28 * f + (hash(i, 2) - 0.5) * 0.14 * (1 + f), 83.45 + f * 0.9, 0.1); vBB('px', a, b, { y: lerp(0.9, 0.56, f * f), s: 0.12, e: 0.8, tint: [1.1, 1.1, 1.15] }); } }
        if (lt > 19 && lt < 20.5) { const u = ss(19.2, 19.55, lt); domates(lerp(111.1, 111.7, u), 84.45, t, { y: 0.5 + 0.45 * Math.sin(u * Math.PI) + (u >= 1 ? 0.16 : 0), dir: 's', s: 0.7, rot: u * 6.28 }); }
        if (lt > 20.4) { const q = lt - 20.4; if (!yn) { domates(111.7, 84.25, t, { y: 0.72, s: 0.55, dir: 's' }); ust('tava', 111.7, 84.3, 0.9); } if (q < 0.15) R.flash = Math.max(R.flash, 0.28); if (q < 0.7) R.shake = Math.max(R.shake, 0.025 * (1 - q / 0.7)); }
      }
      if (lt > 23.6) { const kos = lt > 34.3; if (kos) { const g = glide(lt, [[34.3, 115.6, 81.8, 'w'], [36.9, 109.2, 81.8, 'w']]); kisi('gar', g.x, g.z, 'w', t); alev(g.x + 0.05, g.z + 0.05, 0.95, 0.7, t); } }
      ele(t); masaO(t);
      YANLIS.forEach(([, s, a]) => de('sef', s, SF[0], SF[1], a + 0.65, a + 2.25, lt, 1.62)); de('sef', 'Bir tutam.', SF[0], SF[1], 16.6, 18.6, lt, 1.62); de('sef', 'Bu normal.', SF[0], SF[1], 21.7, 23.4, lt, 1.62);
      de('ele', 'O ışık ne?', EL[0], EL[1], 23.9, 25.5, lt); de('sef', 'Kuzey ışıkları.', 111.5, 81.35, 25.8, 27.4, lt, 1.62); de('ele', 'Mutfakta mı?', EL[0], EL[1], 27.7, 29.0, lt); de('sef', 'Evet.', 111.5, 81.35, 29.2, 30.45, lt, 1.62); de('ele', 'Görebilir miyim?', EL[0], EL[1], 30.7, 32.2, lt); de('sef', 'Hayır.', 111.5, 81.35, 32.7, 34.1, lt, 1.62); de('gar', 'Yanıyorum!', 112.6, 81.8, 34.6, 36.0, lt, 1.85);
    } },
    /* 4 — İlk tabak */
    tabak: { card: ['', ''], K: KES(17, [
      [0, ...K('mut', 108.5, 0.95, 75.2, 3.3, 2.9, 7, 10, 2)], [2.5, 'mut', (u, R) => cam(R, EL[0], 0.95, 74.9, lerp(2.3, 1.6, ss(0, 1, u)), 4, 0)], [5.0, ...K('mut', 111.6, 1.05, 81.3, 2.9, 2.6, 2, 180)], [6.4, ...K('mut', EL[0], 0.95, 74.9, 1.75, 1.5, 3, 2)], [8.7, 'mut', (u, R) => cam(R, 108, 0.82, 75.1, lerp(1.7, 2.1, u), 6, lerp(-8, 4, u))], [11.8, 'mut', (u, R) => cam(R, 109, 0.9, 75.4, lerp(3.4, 2.9, u), 6, lerp(8, 2, u))], [14.0, 'mut', (u, R) => cam(R, 109.6, lerp(1.3, 1.0, u), 75.6, lerp(2.6, 2.9, u), 2, 0)],
    ]), ciz(lt, t, R) {
      const arka = lt > 5 && lt < 6.4, ger = lt > 2.5 && lt < 8.7 ? 0.6 : 0; isik(R, t, { gerilim: ger, p: arka ? [111.6, 1, 81.3] : lt > 11.8 ? [109.3, 0.95, 75.4] : [EL[0], 1, EL[1]], dar: 72, arka: ger ? '#ffb070' : null });
      const kal = lt > 8.9, ucus = clamp((lt - 10.7) / 0.5), don = lt > 13.3; ele(t, { dir: lt > 11.8 ? 'e' : 's', z: EL[1], x: EL[0] - 0.35 * ss(10.7, 11, lt), shake: lt > 8.9 && lt < 11.1 ? 0.015 : 0 });
      const g = glide(lt, [[0, 110.6, 75.6, 'w'], [1.0, 109.4, 75.2, 'w'], [2.0, 109.4, 75.2, 'e'], [2.5, 110.4, 74.6, 'e']]); kisi('gar', g.x, g.z, lt < 2 ? 'w' : 'w', t, lt < 1.2 ? { item: 'tabak', lift: 0.25, thrust: 0.14, ang: 0 } : {});
      if (lt > 1.2 && lt < 10.75) { yatik('blob', PL[0], PL[1], 0.7, 0.5, 0.505, { a: 0.5 }); vBB('dom_s0', PL[0], PL[1], { y: kal ? 0.6 : 0.47, s: kal ? 0.72 : 0.42, e: 0.18, rot: kal ? 0.1 * Math.sin(t * 20) : 0 }); ust('corba', PL[0], PL[1] + 0.06, 0.62); duman(PL[0], PL[1] + 0.08, 0.75, t); yatik('catal', PL[0] - 0.4, PL[1] + 0.08, -0.1, -0.4, 0.512); if (lt < 3.2) yatik('kasik', PL[0] + 0.4, PL[1] + 0.08, -0.09, -0.4, 0.512); } else if (lt < 1.2) masaO(t, { bos: 1 });
      if (lt > 3.2 && lt < 4.9) { const u = ss(3.3, 4.0, lt); const [a, b] = one(lerp(108.35, 108.13, u), lerp(75.2, 74.65, u), 0.06); vBB('kasik', a, b, { y: lerp(0.55, 0.66, u), s: 0.45, rot: 1.15 * u, e: 0.25 }); }
      if (arka) { sef(111.6, 81.35, 'n', t); kisi('bot', 112.5, 81.35, 'n', t); } 
      if (lt > 10.7) { const X = don ? lerp(109.1, 109.9, ss(13.3, 13.8, lt)) : lerp(108, 109.0, ucus), Y = don ? 0.03 + 0.5 * Math.sin(ss(13.3, 13.8, lt) * Math.PI) : 0.5 * Math.sin(ucus * Math.PI) + lerp(0.6, 0.03, ucus); if (lt < 13.75) { golge(X, 75.3, 0.03, 0.3, 0.5); vBB(`dom_${gor(lt > 11.8 ? 'e' : 's')}0`, X, 75.3, { y: Y, s: 1, e: 0.18, rot: don ? (lt - 13.3) * 9 : 0 }); } burst(lt, 10.75, 108, 0.6, 75.3, 20, [[0.9, 0.15, 0.08], [1, 0.4, 0.2], [0.95, 0.95, 0.9]], { v: 1.3, up: 1.2, size: 0.13, life: 0.9, e: 0.2, seed: 4 }); if (lt < 11.3) R.shake = Math.max(R.shake, 0.03 * (1 - (lt - 10.7) / 0.6)); yatik('leke1', 108, 75.7, 0.7, 0.6, 0.513); }
      if (lt > 13.75) { vBB('domO', 109.95, 75.0, { y: 0.03, s: 1, e: 0.15 }); yatik('leke2', 109.95, 75.1, 1.1, 1.0, 0.035); burst(lt, 13.75, 109.9, 0.3, 75.1, 24, [[0.9, 0.15, 0.08], [0.6, 0.08, 0.05]], { v: 1.4, up: 1.3, size: 0.15, life: 0.9, e: 0.15, seed: 7 }); }
      if (lt > 11.8) { const q = glide(lt, [[11.8, 112.6, 76.2, 'w'], [13.0, 110.7, 76, 'w']]); const v = ss(13.1, 13.3, lt) * (1 - ss(13.7, 14, lt)), dus = lt > 14.2; sef(q.x - 0.2 * v, q.z, 'w', t, { k: dus ? 'sefF' : null, ...(dus ? {} : { item: 'tava', lift: 0.3 + 0.1 * v, thrust: 0.14 + 0.1 * v, ang: lerp(-30, 90, v) }) }); if (dus) { const u = clamp((lt - 14.2) / 2.2), [a, b] = one(110.7 + 0.45 * Math.sin(u * 2.4), 76.1 + 0.25 * u, 0.1); vBB('sapka', a, b, { y: lerp(1.35, 0.03, u * u) + 0.25 * Math.sin(u * Math.PI), s: 1, rot: 0.6 * Math.sin(u * 5), e: 0.2 }); } }
      de('gar', 'Siparişiniz.', 109.4, 75.2, 0.9, 2.4, lt); de('ele', 'Bu çiğ.', EL[0], EL[1], 7.2, 8.6, lt); de('ele', 'HÂLÂ BAĞIRIYOR!', 107.65, EL[1], 9.5, 11.4, lt); de('sef', 'Ben hallederim!', 111.2, 76, 11.9, 13.2, lt, 1.62);
    } },
    /* 5 — Şapka düşer */
    sapka: { card: ['', ''], K: KES(16, [
      [0, 'mut', (u, R) => cam(R, 110.95, lerp(0.55, 0.45, u), 76.1, lerp(2.2, 1.9, u), 10, lerp(-6, 0, u))], [2.3, 'mut', (u, R) => cam(R, 110.7, 1.2, 76, lerp(1.6, 1.35, u), 1, lerp(6, 0, u))], [4.2, ...K('mut', 110.7, 1.12, 76, 2.45, 2.15, 2, -4, 2)], [8.9, 'mut', (u, R) => cam(R, 109.8, 1.0, 75.7, lerp(3.1, 2.4, u), 3, lerp(10, 2, u))], [13.7, ...K('mut', 110.7, 1.12, 76, 2.3, 2.15, 2, 4)],
    ]), ciz(lt, t, R) {
      const gr = lt > 8.9 && lt < 11.4; isik(R, t, { gerilim: gr ? 0.6 : 0.2, p: lt < 8.9 || lt > 13.7 ? [110.7, 1.05, 76] : [109.9, 1, 75.7], dar: 62, arka: '#ffb478' });
      kisi('sefF', 110.7, 76, lt > 8.9 && lt < 13.7 ? 'w' : 's', t, { shake: lt < 4.2 ? 0.004 : 0 }); if (lt > 1.6 || lt < 1.6) { golge(111.25, 76.3, 0.03, 0.2, 0.4); vBB('sapka', 111.25, 76.3, { y: lt < 2.05 ? lerp(0.5, 0.03, ss(0, 2.05, lt)) : 0.03, s: 0.8, rot: lt < 2.05 ? 0.4 * Math.sin(lt * 3) : 0, e: 0.2 }); }
      const e = glide(lt, [[0, 107.65, EL[1], 'e'], [8.9, 108.3, 74.6, 'e'], [10.4, 109.6, 75.6, 'e']]); ele(t, { x: e.x, z: e.z, dir: 'e' }); kisi('gar', 111.9, 74.6, 'w', t); kisi('bot', 112.7, 75.2, 'w', t); vBB('domO', 109.95, 75.0, { y: 0.03, s: 1, e: 0.15 }); yatik('leke2', 109.95, 75.1, 1.1, 1.0, 0.035); yatik('leke1', 108, 75.7, 0.7, 0.6, 0.513);
      de('gar', 'FARE!', 111.9, 74.6, 2.5, 4.0, lt, 1.5); de('sef', 'Üç yıldır yemekleri o yapıyor.', 110.7, 76, 4.5, 6.7, lt, 1.78); de('sef', 'Ben sadece ellerim.', 110.7, 76, 6.9, 8.7, lt, 1.78); de('ele', 'Üstat.', 109.6, 75.6, 11.5, 13.5, lt); de('sef', 'Yemeklerini biliyor musunuz?', 110.7, 76, 13.9, 15.8, lt, 1.78);
    } },
    /* 6 — Ters köşe: fare eleştirmendir */
    ters: { card: ['', ''], K: KES(28.4, [
      [0, ...K('mut', 109.5, 1.02, 75.6, 1.9, 1.7, 2, 14, 10)], [6.9, 'mut', (u, R) => cam(R, 110.75, 1.28, 76, lerp(1.35, 1.1, u), 1, lerp(-4, 2, u))], [9.9, ...K('mut', 111.6, 1.0, 75.3, 2.2, 2.0, 2, 4)], [12.4, ...K('mut', 110.7, 1.12, 76, 2.3, 2.1, 2, 0)], [14.5, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.75, 3, 4)], [16.0, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.75, 3, -6)], [17.5, ...K('mut', SF[0], 1.05, 83.3, 1.9, 1.75, 3, 2)], [19.0, ...K('mut', 109.6, 1.02, 75.6, 1.7, 1.5, 2, 4)], [21.5, 'mut', (u, R) => cam(R, 110.7, 1.05, 76, lerp(2.2, 1.8, u), 2, 0)], [23.5, ...K('mut', 110.7, 1.14, 76, 2.3, 2.05, 2, 0)], [25.9, ...K('mut', 110.1, 1.0, 75.8, 2.6, 2.4, 3, 2)],
    ]), ciz(lt, t, R) {
      const geri = lt > 14.5 && lt < 19, toplam = lt > 21.5 && lt < 23.5; 
      isik(R, t, { gerilim: toplam ? 0.75 : geri ? 0 : 0.15, p: geri ? [SF[0], 1, 83.4] : lt < 6.9 || lt > 19 && lt < 21.5 ? [109.6, 1, 75.6] : lt > 9.9 && lt < 12.4 ? [111.7, 1, 75.2] : [110.7, 1.1, 76], dar: 62, arka: geri ? null : '#ffb478' });
      if (geri) { R.gri = 0.8; const k = KIR.find(([, , a]) => lt > a && lt < a + 1.5) || KIR[0], u = lt - k[2]; kisi(u > 0.1 && u < 0.65 && Math.floor(t * 11) % 2 ? 'sefK' : 'sef', SF[0], SF[1], 's', t); ust('tava', 111.7, 84.5, 1.05); if (u > 0.3) { const [a, b] = one(SF[0] - 0.42, 83.4, 0.15); vBB(k[0], a, b, { y: 0.6, s: 0.6, e: 0.25 }); }
        const [a, b] = one(SF[0] + 0.1, SF[1], 0.12); if (u > 0.15 && u < 0.7) vBB('yil', a + 0.3, b, { y: 1.15, s: 1.1 * ss(0.15, 0.3, u), e: 1 }); else if (u >= 0.7) for (const [n, s] of [['yilA', -1], ['yilB', 1]]) { const q = u - 0.7; vBB(n, a + 0.28 + s * (0.04 + q * 0.35), b, { y: 1.15 + q * 0.5 - q * q * 2.4, s: 1.1, rot: s * q * 4, e: 0.9 }); } return; }
      const c = lt > 6.9 && lt < 9.9; kisi('sefF', 110.7, 76, lt < 6.9 ? 'w' : lt > 25.9 ? 'w' : 's', t, { shake: toplam ? 0.006 : 0 }); ele(t, { x: 109.6, z: 75.6, dir: lt < 6.9 ? 's' : lt > 19 && lt < 21.5 ? 's' : 'e' }); kisi('gar', 111.7, 75.2, lt > 9.9 && lt < 12.4 ? 's' : 'w', t); kisi('bot', 112.7, 75.0, 'w', t); vBB('sapka', 111.25, 76.3, { y: 0.03, s: 0.8, e: 0.2 }); yatik('leke2', 109.95, 75.1, 1.1, 1.0, 0.035); vBB('domO', 109.95, 75.0, { y: 0.03, s: 1, e: 0.15 });
      if (lt > 7.0 && lt < 9.9) { const u = ss(7.1, 7.5, lt), [a, b] = one(111.06, 76, 0.1); vBB('sayfa', a, b, { y: lerp(1.0, 1.2, u), s: 0.5 * u, e: 0.05, tint: [0.8, 0.8, 0.75] }); vBB('kalem', a - 0.02 + 0.015 * Math.sin(t * 22), b + 0.02, { y: 1.3 + 0.012 * Math.sin(t * 31), s: 0.4 * u, e: 0.25, tint: [1.6, 1.4, 1.2] }); }
      if (lt > 9.9 && lt < 12.4) { const [a, b] = one(111.62, 75.2, 0.2); vBB('sayfa', a, b, { y: 0.4, s: 0.5, e: 0.05, tint: [0.8, 0.8, 0.75] }); }
      de('ele', 'Yemek mi? Ben yazılarını okudum.', 109.6, 75.6, 0.2, 2.4, lt); de('ele', 'Her gün bir eleştiri gönderir.', 109.6, 75.6, 2.6, 4.7, lt); de('ele', 'Yüzünü hiç görmemiştim.', 109.6, 75.6, 4.9, 6.8, lt); de('gar', '"Tuz değildi o. Bir yıldız daha gitti."', 111.7, 75.2, 10.0, 12.3, lt); de('sef', 'Ama saçımı çekiyordun...', 110.7, 76, 12.5, 14.4, lt, 1.78); de('ele', 'Her çekiş, kırılan bir yıldızdı.', 109.6, 75.6, 19.2, 21.4, lt);
      de('sef', 'Yani hepsini ben mi pişirdim?', 110.7, 76, 23.7, 25.8, lt, 1.78); de('ele', 'Maalesef.', 109.6, 75.6, 26.1, 27.9, lt);
    } },
    /* 7 — Son yumurta */
    yumurta: { card: ['', ''], K: KES(28, [
      [0, ...K('mut', 111.9, 0.95, 83.3, 3.2, 2.5, 7, -10, 0)], [4.6, ...K('mut', 111.8, 0.85, 83.8, 2.5, 2.2, 9, 4, 0)], [7.0, 'mut', (u, R) => cam(R, 111.2, 0.66, 84.3, lerp(1.6, 1.25, ss(0, 1, u)), 8, lerp(6, 0, u))], [8.8, 'mut', (u, R) => cam(R, 110.4, 0.22, 76.9, lerp(1.35, 1.0, u), 9, lerp(-8, 6, u))], [13.6, 'mut', (u, R) => cam(R, 111.15, 0.7, 84.3, lerp(1.2, 1.35, u), 8, 0)], [16.6, ...K('mut', SF[0], 1.05, 83.3, 1.8, 1.5, 2, 4, 0)], [18.7, ...K('mut', 110.2, 1.02, 83.3, 1.9, 1.5, 2, -4, 0)], [22.4, 'mut', (u, R) => cam(R, SF[0], 1.05, 83.3, lerp(1.4, 2.3, ss(0.3, 0.5, u)), 3, 0)], [25.2, ...K('mut', 111.7, 0.9, 83.7, 3.2, 2.6, 7, 0, 4)],
    ]), ciz(lt, t, R) {
      const ani = lt > 8.8 && lt < 13.6, sv = lt > 23.3;
      if (ani) { R.harita = 0.05; R.taban = 0.3; R.oz = 0.35; R.amb = [0.16, 0.11, 0.07]; R.isik.push({ p: [110.0, 1.0, 77.3], hedef: [110.4, 0, 76.85], aci: 50, yum: 0.8, renk: '#ffb45a', guc: 2.6, r: 3, golge: 1, huzme: 0.6 }); R.isik.push({ p: [111, 0.5, 77.4], renk: '#ff9a50', guc: 0.8, r: 2 });
        const u = ss(9.6, 11.2, lt); kutu(110.4, 0, 76.35, 1.5, 0.62, 0.3, [0.42, 0.3, 0.18]); kutu(109.55, 0, 76.7, 0.28, 0.4, 0.6, [0.36, 0.25, 0.15]); kutu(111.3, 0, 76.7, 0.3, 0.45, 0.6, [0.36, 0.25, 0.15]); fare('anne', 110.72 - 0.1 * u, 76.85, 'w', 0.03, 0.95); fare('yavru', 110.12, 76.9, 'e', 0.03 + 0.03 * Math.abs(Math.sin(lt * 9)) * (lt > 11.4 ? 1 : 0), 0.65, { tint: [1.25, 0.95, 0.7] }); vBB('peynir', lerp(110.56, 110.26, u), 76.95, { y: 0.03 + 0.04 * Math.sin(u * Math.PI), s: 0.34, e: 0.3 }); for (let i = 0; i < 16; i++) { const q = (t * 0.1 + hash(i, 1)) % 1; vBB('px', 109.8 + hash(i, 2) * 1.3, 76.7 + hash(i, 3) * 0.4, { y: 0.05 + q * 0.6, s: 0.1, a: 0.6 * Math.sin(q * Math.PI), alpha: true, tint: [1.5, 1.05, 0.5], e: 0.9 }); } return; }
      isik(R, t, { gerilim: lt < 2.5 ? 0.25 : 0, p: lt > 18.7 && lt < 22.4 ? [110.2, 1, 83.3] : lt > 7 && lt < 16.6 ? [111.2, 0.6, 84.4] : [SF[0] - 0.2, 0.95, 83.4], dar: 72, ustR: '#ffd49a', onR: '#ffdcb0', arka: '#ffb060' });
      const zip = sv && lt < 25 ? 0.14 * Math.abs(Math.sin((lt - 23.3) * 7)) : 0; kisi('sefN', SF[0], SF[1], lt > 4.6 && lt < 16.6 ? 'w' : lt > 18.7 && lt < 22.4 ? 'w' : 's', t, { y: 0.03 + zip });
      const ge = lt > 16; kisi('ele', 110.2, 83.3, lt > 18.7 && lt < 22.4 ? 's' : 'e', t); if (lt > 22.4 || lt < 4.6) { kisi('gar', 109.3, 82.4, 's', t); kisi('bot', 109.4, 83.5, 'e', t); }
      golge(111.0, 84.3, 0.5, 0.16, 0.5); fare('fare', 111.0, 84.3, lt > 4.6 && lt < 7.2 ? 'e' : lt < 2 ? 'e' : lt > 7.2 && lt < 8.8 ? 'e' : lt > 16.6 ? 'e' : 's', 0.49, 0.62);
      const kr = ss(2.1, 2.3, lt); if (lt < 4.6) { ust('tava', 111.9, 84.2, 0.62); if (kr < 1) vBB('yumurta', 111.9, 84.22, { y: 0.98 - 0.12 * kr, s: 0.45, e: 0.2 }); else { burst(lt, 2.3, 111.9, 0.95, 84.25, 8, [[1, 1, 0.95], [1, 0.8, 0.2]], { v: 0.4, up: 0.4, size: 0.08, life: 0.5, e: 0.3, seed: 2 }); duman(111.9, 84.3, 0.9, t, 0.4); } } else { yatik('tabak', 111.5, 84.35, 0.46, 0.36, 0.51, { tint: [0.42, 0.42, 0.44], e: 0.02 }); yatik('sahanda', 111.5, 84.35, 0.3, 0.24, 0.518, { tint: [0.6, 0.58, 0.55], e: 0.05 }); duman(111.5, 84.4, 0.56, t, 0.2); }
      if (lt > 14 && lt < 17) { const u = ss(14, 14.4, lt); vBB('sayfa', 110.76, 84.36, { y: 0.52, s: 0.38 * u, e: 0.05, tint: [0.7, 0.7, 0.66] }); if (lt < 15.7) vBB('kalem', 110.83 + 0.015 * Math.sin(t * 14), 84.38, { y: 0.6 + 0.015 * Math.sin(t * 23), s: 0.32 * u, e: 0.25, tint: [1.6, 1.4, 1.2] }); }
      if (lt > 15.7) { const u = ss(15.7, 16.0, lt), h = lt < 16.6 ? 0.82 : 0.9; vBB('yil', 111.0, 84.36, { y: lerp(0.62, h, u) + 0.015 * Math.sin(t * 3), s: 0.8 * u, e: 1 }); vGlow(111.0, h + 0.07, 84.4, 0.25 * u, [1, 0.8, 0.3], 0.5); }
      if (sv) for (let i = 0; i < 40; i++) { const u = (lt - 23.4) * (0.45 + hash(i, 1) * 0.3); if (u > 0 && u < 1.9) vBB('px', 110.2 + hash(i, 2) * 3.4 + 0.1 * Math.sin(t * 4 + i), 82.9 + hash(i, 3) * 1.4, { y: 1.9 - u, s: 0.4, rot: t * 5 + i, e: 0.7, tint: [[1, 0.85, 0.25], [1, 0.95, 0.8], [1, 0.5, 0.35]][i % 3] }); }
      if (lt > 25.2) { const u = ss(25.6, 26.1, lt); domates(111.95, 84.4, t, { y: lerp(0.1, 0.5, u), s: 0.62, dir: 's' }); vBB('sapka', 111.95, 84.43, { y: lerp(0.1, 0.5, u) + 0.34 + 0.02 * Math.abs(Math.sin(t * 7)), s: 0.62, e: 0.2 }); }
      de('sef', 'Bu sefer kimse çekmesin.', SF[0], SF[1], 0.3, 2.1, lt); de('sef', 'Annemin tarifi.', SF[0], SF[1], 4.9, 6.8, lt, 1.25); de('sef', 'Bir yıldız!', SF[0], SF[1], 16.9, 18.5, lt); de('ele', 'Beş üzerinden değil.', 110.2, 83.3, 18.9, 20.6, lt); de('ele', 'Yüz üzerinden.', 110.2, 83.3, 20.8, 22.3, lt); de('sef', 'BİR YILDIZ!', SF[0], SF[1], 23.4, 25.1, lt); de('sef', 'Yeni yardımcımız.', SF[0], SF[1], 26.0, 27.6, lt);
      R.kara = Math.max(R.kara || 0, ss(27.5, 27.95, lt));
    } },
    bit: { card: ['', ''], K: KES(2.6, [[0, 'mut', (u, R) => { cam(R, 112, 0.9, 83.3, 2); R.kara = 1; }]]), ciz() {} },
  };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const DEV = [[T0.savas + 0.15, 2.0, 'CEHENNEM MUTFAĞI', 72, '#ff5a34'], [T0.ters + 21.6, 1.85, '−4.127 YILDIZ', 84, '#ffd23a']];
  const kart = ({ t, W, H, txt, g }) => {
    for (const [a, s, y, px, c] of DEV) { const d = t - a; if (d > 0 && d < s) { const k = 1 + 0.5 * (1 - ss(0, 0.14, d)), q = d < 0.35 ? (hash(Math.floor(d * 40), 2) - 0.5) * 0.012 : 0; txt(y, 0.5 + q, 0.84 + q, px * k, c, 900, 'center', ss(0, 0.08, d) * (1 - ss(s - 0.25, s, d))); } }
    const n = t - T0.malzeme - 2.3; if (n > 0 && n < 2.5) txt('"Özür dilerim. Acıkmıştım."', 0.5, 0.88, 30, '#ffffff', 700, 'center', ss(0, 0.2, n) * (1 - ss(2.3, 2.5, n)));
    for (const [, s, a] of KIR) { const d = t - T0.ters - a; if (d > 0.2 && d < 1.48) txt(s + ': −1', 0.5, 0.86, 44, '#ffd23a', 900, 'center', ss(0.2, 0.28, d)); }
    const s = t - T0.bit; if (s > 0) txt('SON SİPARİŞ', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.0, 2.5, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'giris', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 112, 0.8, 83.3, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.sapka + 3, kart, nota: SP_SES });
};
