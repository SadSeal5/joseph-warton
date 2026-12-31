'use strict';
/* Vurgun: dört kişilik ekip, mühendisliğin güvenli deposundan bir İngiliz anahtarı çalar. Herkes bunun yüzyılın soygunu olduğunu düşünür; depo zaten Nova'nındır.
   Setler elle kurulmaz: bütün film yeni MetaStation haritasının gerçek odalarında geçer (Teknik Depo, Mühendislik holü, güvenli depo); plan sahnesi haritanın kendisinin üstünde uçar.
   Motor: src/film25/motor.js (isik + duz), sprite: tools/extract_vurgun.py, ses: src/vurgun/sound.js */
const FILM = async () => {
  const S_ = [['masa', 20.4], ['plan', 14.6], ['poz', 11.4], ['zemin', 5.4], ['kapi', 13.2], ['mabet', 12.2], ['sef', 24.2], ['tamir', 6.2], ['son', 8.4]], DUR = S_.reduce((a, s) => a + s[1], 0), SURE = Object.fromEntries(S_);
  const GX = [126, 49], EVK = ['129,48', '129,54'], BOS = [...EVK, '126,53:prop', '124,46:prop', '128,50:prop'];      // vitrin masası; kapılar ve camlı kapı filmde açılır
  const kaide = [[GX[0], GX[1], 'tb_iron_0']];
  const RAF = [118, 119, 120].flatMap((x) => [`${x},65`, `${x},65:prop`]), MASA = [[118, 65, 'tb_iron_4', 4], [119, 65, 'tb_iron_12', 12], [120, 65, 'tb_iron_8', 8]];   // Teknik Depo'nun orta rafları yerine planın serildiği masa
  const SETS = {
    tek: { rgn: [112, 126, 60, 71], ic: true, hide: RAF, table: MASA, tavan: true, kis: 0.86, hale: 0.4 },
    yol: { rgn: [114, 152, 42, 76], ic: true, hide: [...BOS, ...RAF, '121,68', '130,70', '132,67', '132,62'], table: [...kaide, ...MASA], tavan: true, kis: 0.9, hale: 0.4 },   // plan: kapılar açık
    hol: { rgn: [118, 140, 40, 70], ic: true, hide: BOS, table: kaide, tavan: true, kis: 0.9, hale: 0.4 },
    depo: { rgn: [118, 140, 40, 70], ic: true, hide: [...BOS, ...[124, 125, 126, 127, 128].map((x) => `${x},55:prop`)], table: kaide, tavan: true, kis: 0.9, hale: 0.4 },
  };
  const ITEMS = {
    anahtar: { n: 'it_anahtar', g: [23, 24], ax: -45, s: 0.55 }, muz: { n: 'it_muz', g: [15, 20], ax: 0, s: 0.6 }, paspas: { n: 'it_paspas', g: [21, 13], ax: -135, s: 1 }, kahve: { n: 'it_kahve', g: [15.5, 21], ax: 0, s: 0.6 },
    olcer: { n: 'it_olcer', g: [16, 20], ax: 0, s: 0.55 }, makas: { n: 'makas', g: [3, 5], ax: 90, s: 0.7 }, kamera: { n: 'it_kamera', g: [9, 8], ax: 0, s: 0.62 },
  };
  const M = await MOTOR25({ assets: VU_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.9 });
  if (!M) return null;
  const { clamp, lerp, ss, hash, vBB, vFlat, vShadow, vGlow, vYuzey, boyut, tell, glide, burst, SPARK, person, drawItem, beam, YS } = M;
  const C = { nova: '#ffb23a', del: '#e0d070', mely: '#d59aff', mah: '#6fd8ff', guv: '#ff6a5e', sef: '#f2f2f2' }, RAD = Math.PI / 180;
  // Kamera ve dünyadaki yönün o kameradan görünüşü
  let YAW = 0;
  const cam = (R, x, y, z, d, eg, yaw = 0, fov = 48, roll = 0) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d * 0.437, tilt: eg * RAD, yaw: yaw * RAD, fov, roll: roll * RAD }; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const kisi = (who, x, z, dir, t, o = {}) => person({ who, x, z, dir: gor(dir), t, e: 0.14, ...o });
  const masada = (n, x, z, s, alt, o = {}) => vBB(n, x, z, { s, y: 0.503 - alt / 32 * s * YS, e: 0.2, ...o });

  // Doğu-batı geçişli mühendislik kapısı (x düzleminde). k: 0 kapalı .. 1 açık
  const yanKapi = (x, z, k) => { const n = 'mkapi' + Math.round(clamp(k) * 7), a = x + 0.5; vYuzey(n, [[a + 0.01, 1.19, z + 1], [a + 0.01, 1.19, z], [a + 0.01, 0, z], [a + 0.01, 0, z + 1]], { n: [1, 0, 0], e: 0.1 }); vYuzey(n, [[a - 0.01, 1.19, z], [a - 0.01, 1.19, z + 1], [a - 0.01, 0, z + 1], [a - 0.01, 0, z]], { n: [-1, 0, 0], e: 0.1 }); };
  // Deponun camlı güvenlik kapısı: iki kanat yana kayar. dus: 0 yerinde .. 1 sağ kanat yere yatmış
  const camKapi = (k, dus = 0) => {
    const z = 53.94, x = 126, H = 1.3, kanat = (n, a, b, d) => { const c = Math.cos(d * Math.PI / 2), s = Math.sin(d * Math.PI / 2); vYuzey(n, [[a, H * c + 0.02, z + H * s], [b, H * c + 0.02, z + H * s], [b, 0.02, z], [a, 0.02, z]], { n: [0, 0, 1], e: 0.16, alpha: true, a: 0.92 }); };
    const g = 0.42 * k; kanat('camSol', x - g, x + 0.5 - g, 0); kanat('camSag', x + 0.5 + g * (1 - dus), x + 1 + g * (1 - dus), dus);
  };
  // Vitrindeki eşya: anahtar ya da yerine konan muz, tepeden tek ışık
  const vitrin = (R, t, ne, k = 1) => {
    const x = GX[0] + 0.5, z = GX[1] + 0.5;
    if (ne === 'anahtar') { vFlat('halo', x - 0.5, z - 0.4, x + 0.5, z + 0.4, 0.51, { alpha: true, a: 0.5, e: 1, tint: [1.2, 1, 0.6] }); drawItem('anahtar', x + 0.02, 0.6, z, 0, 1, { s: 1.15, e: 0.45 }); }
    if (ne === 'muz') masada('it_muz', x, z, 0.62, 9);
    if (k > 0) { R.isik.push({ p: [x, 3.6, z - 0.1], hedef: [x, 0.4, z], aci: 17, yum: 0.5, renk: '#ffe2a0', guc: 4.2 * k, r: 6, huzme: 0.55 * k }); for (let i = 0; i < 14; i++) { const u = (t * 0.06 + hash(i, 1)) % 1; vBB('px', x + (hash(i, 2) - 0.5) * 0.9, z + (hash(i, 3) - 0.5) * 0.7, { y: 2.2 - u * 2, s: 0.09, a: 0.7 * Math.sin(u * Math.PI) * k, alpha: true, tint: [1.4, 1.2, 0.7], e: 1 }); } }
  };
  // Işık düzeni: haritanın kendi lambaları + tek yönlü gölge
  const gun = (R, x, z, k = 1, r = 9) => { R.amb = [0.44 * k, 0.46 * k, 0.54 * k]; R.harita = 0.95 * k; R.oz = 0.7 * k; R.taban = 0.46 * k; R.isik.push({ p: [x - 1.5, 6, z + 1.4], hedef: [x, 0, z], yon: 1, renk: '#ffe8c4', guc: 0.95 * k, r, golge: 1 }); };
  const flas = (R, d, x, z) => { if (d >= 0 && d < 0.22) { R.flash = 0.42 * (1 - d / 0.22); vGlow(x, 0.75, z, 0.6 * (1 - d * 3), [1, 1, 1], 0.9); R.isik.push({ p: [x, 1, z], renk: '#ffffff', guc: 5 * (1 - d / 0.22), r: 7 }); } };
  // Gardiyan pozları: yön ve küçük eğim. Pozunu hiç bozmaz
  const kay = (z0, z1, a, b, t) => ({ x: 131.6 + Math.sin(t * 0.7) * 0.12, z: lerp(z0, z1, clamp((t - a) / (b - a))) });
  const izler = (z0, z1, k) => { for (let z = z0; z < z1; z++) for (let x = 130; x < 133; x++) { const u = clamp((k - (z - z0)) * 1.2); if (u > 0) vFlat('islak', x, z, x + 1, z + 1, 0.05, { alpha: true, a: 0.34 * u, e: 0.25 }); } };
  const levha = (x, z) => { vShadow(x, z, 0.3, 0.5); vBB('levha', x, z, { s: 1.15, e: 0.2 }); };

  // --- 1) Masa: Teknik Depo, tek lamba. on: masaya düşen resim (0..1), ne: resimdeki eşya, ekip: 5. kişi gardiyan
  const EK = { nova: [119.5, 64.35, 's'], del: [117.55, 65.55, 'e'], mely: [121.35, 65.5, 'w'], mah: [120.75, 66.75, 'n'] };
  const masa = (lt, t, R, o) => {
    const k = o.k, tit = 1 + Math.sin(t * 13) * 0.02 + Math.sin(t * 5.1) * 0.02;
    R.harita = 0.05 * k; R.amb = [0.1 * k, 0.11 * k, 0.17 * k]; R.oz = 0.14 + 0.14 * k; R.taban = 0.05 + 0.2 * k;
    R.isik.push({ p: [119.5 + Math.sin(t * 0.9) * 0.1, 3.0, 65.55], hedef: [119.5, 0, 65.6], aci: 62, yum: 0.7, renk: '#ffcf86', guc: 2.5 * k * tit, r: 7.5, golge: 1, huzme: 0.35 * k });
    R.isik.push({ p: [118.75, 0.95, 65.4], renk: '#7dffb0', guc: 1.1 * k, r: 2.6 });
    vFlat('plan', 118.95, 65.12, 120.35, 65.92, 0.51, { e: 0.04 + 0.05 * k, tint: [0.62, 0.72, 0.86] }); masada('lamba', 118.6, 65.4, 0.8, 0, { e: 0.06 + 0.2 * k }); masada('it_kahve', 120.75, 65.36, 0.55, 8); masada('it_olcer', 118.35, 65.78, 0.5, 9);
    if (o.foto !== undefined) { const u = ss(0, 0.45, o.foto), z = lerp(64.7, 65.52, u); vFlat('blob', 119.2, z - 0.2, 119.95, z + 0.4, 0.515, { alpha: true, a: 0.5 }); vFlat('foto', 119.24, z - 0.28, 119.86, z + 0.3, 0.52, { e: 0.1, tint: [0.72, 0.7, 0.66] }); vFlat('px', 119.3, z - 0.22, 119.8, z + 0.16, 0.523, { e: 0.1, tint: [0.1, 0.16, 0.26] }); const [gw, gh] = boyut(o.ne), gk = 0.17 / Math.max(gw, gh); vFlat(o.ne, 119.55 - gw * gk, z - 0.03 - gh * gk, 119.55 + gw * gk, z - 0.03 + gh * gk, 0.526, { e: 0.25, alpha: true, tint: [0.85, 0.85, 0.9] }); }
    kisi('nova', ...EK.nova, t, { lean: 0 }); kisi('del', ...EK.del, t, { e: 0.12 }); kisi('mely', ...EK.mely, t); if (!o.mahYok) kisi('mahsul', ...EK.mah, t); if (o.guv) kisi('guv', 120.45, 64.4, o.guv, t);
  };
  // Planın çizgisi: Teknik Depo'dan deponun vitrinine, haritadaki gerçek kapılardan
  const YOL = [[121.5, 65.9], [121.5, 70.5], [132.5, 70.5], [132.5, 54.6], [126.5, 54.6], [126.5, 51.3]], BAK = [180, 270, 360, 450, 360];
  const YB = YOL.slice(1).map((p, i) => Math.hypot(p[0] - YOL[i][0], p[1] - YOL[i][1])), YS_ = YB.reduce((a, d) => [...a, a[a.length - 1] + d], [0]), YL = YS_[YB.length];
  const yolda = (s) => { let i = 0; while (i < YB.length - 1 && s > YS_[i + 1]) i++; const k = clamp((s - YS_[i]) / YB[i]); return [lerp(YOL[i][0], YOL[i + 1][0], k), lerp(YOL[i][1], YOL[i + 1][1], k)]; };
  const bakis = (s) => { let y = BAK[0]; for (let i = 1; i < BAK.length; i++) y += (BAK[i] - BAK[i - 1]) * ss(YS_[i] - 1.5, YS_[i] + 0.7, s); return y; };

  const SH = (sets) => [].concat(sets).map((q) => { const [a, set] = Array.isArray(q) ? q : [0, q]; return [a, set, [[0, 126, 0.8, 52, 10, 20, 0], [1, 126, 0.8, 52, 10, 20, 0]]]; });
  const SC = {
    masa: { set: 'tek', card: ['TEKNİK DEPO · 03.12', 'VURGUN'], draw(lt, t, R) {
      const k = lt < 0.9 ? 0 : lt < 1.02 ? 1 : lt < 1.12 ? 0.2 : 1;
      if (lt < 3.0) cam(R, 119.6, 0.55, 65.5, lerp(3.0, 3.7, ss(0.9, 3, lt)), 34, lerp(-16, -8, ss(0.9, 3, lt)));
      else if (lt < 5.9) cam(R, 119.5, 1.0, 64.6, lerp(3.3, 2.7, ss(3, 5.9, lt)), 3, 0);
      else if (lt < 7.5) cam(R, 121.2, 0.86, 65.4, 3.4, 4, -32);
      else if (lt < 9.6) cam(R, 119.5, 1.0, 64.6, 2.9, 3, 14);
      else if (lt < 11.1) cam(R, 121.2, 0.86, 65.4, 3.0, 4, -28);
      else if (lt < 12.3) cam(R, 119.5, 1.0, 64.6, 2.6, 3, 8);
      else if (lt < 14.1) cam(R, 119.6, 0.7, 65.5, lerp(7.2, 6.6, ss(12.3, 14.1, lt)), 17, lerp(26, 20, ss(12.3, 14.1, lt)));
      else if (lt < 17) cam(R, 119.55, 0.55, 65.5, lerp(2.7, 2.1, ss(14.1, 17, lt)), 62, 0);
      else if (lt < 18.7) cam(R, 119.7, 0.7, 65.5, 6.4, 13, -24);
      else cam(R, 119.5, 1.0, 64.6, lerp(2.8, 2.3, ss(18.7, 20.4, lt)), 2, 0);
      masa(lt, t, R, { k, foto: lt > 14.1 ? lt - 14.1 : undefined, ne: 'it_anahtar', mahYok: lt < 12.3 || lt > 18.7 });
      const n = (s, a, b) => tell(s, EK.nova[0], EK.nova[1], a, b, lt, C.nova, 1.46), m = (s, a, b) => tell(s, EK.mely[0], EK.mely[1], a, b, lt, C.mely, 1.42);
      n('Üç kapı. Bir gardiyan. Tek şans.', 3.3, 5.8); m('Yakalanırsak?', 6.1, 7.45); n('Birbirimizi tanımıyoruz.', 7.7, 9.5); m('Sen kimsin?', 9.8, 11.05); n('Güzel.', 11.2, 12.25);
      tell('Peki ne çalıyoruz?', EK.mah[0], EK.mah[1], 12.5, 14.05, lt, C.mah, 1.46); tell('İngiliz anahtarı.', 119.55, 64.9, 14.9, 16.95, lt, C.nova, 0.5);
      tell('Onunla ne yapacağız?', EK.del[0], EK.del[1], 17.15, 18.65, lt, C.del, 1.46); n('Zamanı gelince.', 18.9, 20.3);
    } },
    plan: { set: 'yol', sert: true, card: ['', ''], draw(lt, t, R) {                // planın içinden göz kamerasıyla geçilir: Teknik Depo'dan vitrine gerçek kapılardan
      const K = [[0, 0], [1.0, 1.2], [3.5, 23.6], [5.7, 26.6], [8.0, 29.2], [9.3, 32.8], [10.8, 35.2], [12.6, YL - 0.6], [14.6, YL]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] <= lt) i++;
      const s = lerp(K[i][1], K[i + 1][1], ss(K[i][0], K[i + 1][0], lt)), hiz = i === 1 ? Math.sin(clamp((lt - 1) / 2.5) * Math.PI) : 0, [x, z] = yolda(s), y = bakis(s), a = y * RAD, eg = 7 + 10 * ss(12.2, 14, lt);
      YAW = y; const tl = eg * RAD, D = 1.2, ey = 1.12; R.cam = { goz: true, tx: x - Math.sin(a) * Math.cos(tl) * D, ty: ey - Math.sin(tl) * D, tz: z - Math.cos(a) * Math.cos(tl) * D, dist: D, tilt: tl, yaw: a, fov: 58 + 14 * hiz, roll: 0 };
      R.amb = [0.34, 0.4, 0.58]; R.harita = 0.8; R.oz = 0.6; R.taban = 0.4; R.isik.push({ p: [x - 1.5, 6, z + 1.4], hedef: [x, 0, z], yon: 1, renk: '#bcd4ff', guc: 0.6, r: 11, golge: 1 });
      for (let q = Math.floor(s / 0.7) * 0.7; q < Math.min(YL, s + 16); q += 0.7) { const u = q + (t * 1.6 % 0.7), [px, pz] = yolda(u), [nx, nz] = yolda(u + 0.36), g = 0.05; if (u > s + 0.3 && u < YL - 0.3) vFlat('px', Math.min(px, nx) - g, Math.min(pz, nz) - g, Math.max(px, nx) + g, Math.max(pz, nz) + g, 0.05, { e: 1, tint: [1.5, 0.28, 0.2] }); }
      const ac = (a, b) => clamp((Math.hypot(x - a, z - b) - 2.2) / 1.2); yanKapi(129, 48, 0); yanKapi(129, 54, 1 - ac(129.5, 54.6)); camKapi(1 - ac(126.5, 54)); vitrin(R, t, 'anahtar');
      kisi('guv', 131.6, 49.8, 's', t); const H = [['mahsul', 132.3, 51.8, 'n', 3.3, 'MAHSUL', C.mah], ['mely', 130.75, 55.3, 'n', 5.8, 'MELY', C.mely, { item: 'paspas', ang: 40 }], ['del', 127.1, 54.4, 'n', 8.3, 'DEL', C.del], ['nova', 125.3, 49.3, 'e', 10.8, 'NOVA', C.nova]];
      for (const [w, hx, hz, d, a0, ad, c, o] of H) { const k = ss(a0, a0 + 0.35, lt); if (k <= 0) continue; kisi(w, hx, hz, d, t, { tint: [0.75, 0.95, 1.6], e: 0.3, y: 0.25 * (1 - k), ...o }); vGlow(hx, 0.6, hz, 0.8 * (1 - k) + 0.01, [0.6, 0.85, 1.4], 0.8 * (1 - k)); tell(ad, hx, hz, a0, a0 + 2.6, lt, c, 1.4); }
    } },
    poz: { set: 'hol', card: ['', ''], draw(lt, t, R) {
      const G = [131.5, 49.7], P = glide(lt, [[0, 131.9, 58.4, 'n'], [2.4, 132.1, 52.3, 'n']]);
      if (lt < 2.6) cam(R, 131.6, 0.9, lerp(54.5, 51.6, ss(0, 2.6, lt)), 6.4, 9, 0); else if (lt < 4.9) cam(R, 131.8, 0.8, 51.2, 5.6, 7, -13); else if (lt < 7.8) cam(R, 131.5, 0.96, 49.8, lerp(3.1, 2.7, ss(4.9, 7.8, lt)), 3, 6); else if (lt < 9.7) cam(R, 131.5, 0.9, 49.8, 3.2, 4, -8); else cam(R, 131.6, 0.86, 50.4, 5.4, 8, -16);
      gun(R, 131, 51, 1); for (const z of [48, 54]) yanKapi(129, z, 0); camKapi(0); vitrin(R, t, 'anahtar', 0.6);
      const d = lt < 8.1 ? 's' : lt < 10.2 ? 'w' : lt < 10.8 ? 'e' : 'n'; kisi('guv', G[0], G[1], d, t, { lean: lt > 8.3 && lt < 10.8 ? 0.06 : 0 });
      const y = lt > 7.8 && lt < 9.7; if (!(lt >= 4.9 && lt < 9.7)) kisi('mahsul', P.x, P.z, 'n', t, {});
      for (const f of [7.55, 9.75, 10.3, 10.85]) flas(R, lt - f, P.x - 0.2, P.z - 0.2);
      tell('Işık harika. Bir poz?', P.x, P.z, 2.75, 4.8, lt, C.mah); tell('Görev başındayım.', G[0], G[1], 5.05, 6.45, lt, C.guv, 1.42); tell('...Sol profilim daha iyi.', G[0], G[1], 8.0, 9.75, lt, C.guv, 1.42);
    } },
    zemin: { set: 'hol', card: ['', ''], draw(lt, t, R) {
      const z = lerp(51.6, 55.4, ss(0, 3.1, lt)), sal = Math.sin(lt * 5.2);
      cam(R, 131.5, 0.78, 55.2, lerp(5.6, 5.0, ss(0, 5.4, lt)), 6, lerp(-6, 4, ss(0, 5.4, lt)));
      gun(R, 131, 53, 0.95); for (const q of [48, 54]) yanKapi(129, q, 0); camKapi(0); vitrin(R, t, 'anahtar', 0.6); izler(46, 56, z - 46);
      const tur = Math.floor(lt / 0.8) % 4; kisi('guv', 131.4, 48.6, ['w', 's', 'e', 's'][tur], t); kisi('mahsul', 130.5, 50.4, 'n', t); for (let i = 0; i < 7; i++) flas(R, lt - 0.3 - i * 0.8, 130.4, 50.1);
      const bit = lt > 3.1; if (bit) levha(130.6, 55.9); kisi('mely', 131.9 + (bit ? 0 : sal * 0.12), z + 0.4, bit ? 's' : 'n', t, { item: 'paspas', ang: bit ? 4 : 32 + sal * 16, lift: bit ? 0.05 : 0 });
      tell('Bundan geri dönüş yok.', 131.9, z + 0.4, 3.3, 5.2, lt, C.mely, 1.44);
    } },
    kapi: { set: 'depo', card: ['', ''], draw(lt, t, R) {
      const D = glide(lt, [[0.5, 130.2, 54.55, 'w'], [2.2, 126.62, 54.45, 'n'], [9.95, 126.62, 54.45, 'n'], [10.0, 127.5, 54.25, 'w']]), N = glide(lt, [[0.9, 131, 54.8, 'w'], [2.7, 125.4, 54.75, 'e']]), kes = 9.2, ac = 10.7;
      const yakin = lt > 3 && lt < 9.95;
      if (lt < 3) cam(R, 127.4, 0.7, 53.2, lerp(9.4, 8.6, ss(0, 3, lt)), 17, 0); else if (lt < 5.1) cam(R, 126.4, 0.86, 54.4, 3.8, 5, -14); else if (lt < 6.4) cam(R, 125.5, 0.95, 54.7, 3.3, 3, 10); else if (lt < 8.1) cam(R, 126.9, 0.62, 54, 1.9, 6, 0); else if (lt < 9) cam(R, 125.5, 0.95, 54.7, 3.0, 3, 6); else if (lt < 9.95) cam(R, 126.9, 0.62, 54, 1.7, 5, 0); else cam(R, 126.75, 0.75, 52.4, lerp(7.4, 6.8, ss(9.95, 13.2, lt)), 10, 5);
      gun(R, 127, 52, 0.62); vitrin(R, t, 'anahtar'); yanKapi(129, 48, 0); yanKapi(129, 54, ss(0.2, 0.6, lt) * (1 - ss(2.6, 3, lt)));
      camKapi(ss(ac, ac + 0.6, lt)); kisi('guv', 131.5, 47.6, 'w', t); for (const f of [1.6, 4.0, 11.8]) flas(R, lt - f, 131.2, 49);
      // Kilit kutusu ve iki tel (ikisi de aynı mavi)
      const X = 126.9, Z = 53.99; vYuzey('px', [[X - 0.17, 0.78, Z], [X + 0.17, 0.78, Z], [X + 0.17, 0.42, Z], [X - 0.17, 0.42, Z]], { n: [0, 0, 1], tint: [0.16, 0.17, 0.2], e: 0.25 });
      for (const [i, dx] of [[0, -0.07], [1, 0.07]]) { const kop = i === 0 && lt > kes, c = [0.25, 0.5, 1.35]; for (let j = 0; j < 6; j++) { if (kop && (j === 2 || j === 3)) continue; const y0 = 0.45 + j * 0.05, w = (y) => X + dx + Math.sin(y * 14 + i * 2) * 0.018; beam('px', w(y0), y0, Z + 0.012, w(y0 + 0.052), y0 + 0.052, Z + 0.012, 0.014, { tint: c, e: 0.7 }); } }
      vBB('px', X + 0.12, Z + 0.012, { y: 0.71, s: 0.5, e: 1.2, tint: lt < kes ? [1.6, 0.2, 0.15] : lt < ac ? (lt * 8 % 1 < 0.5 ? [1.6, 1.2, 0.2] : [0.2, 0.2, 0.2]) : [0.2, 1.6, 0.4] });
      if (lt > 6.4 && lt < 8.1 || lt > 9 && lt < 9.95) { const g = ss(9.05, kes, lt), tit = Math.sin(t * 23) * 0.008; drawItem('makas', X + 0.2 - g * 0.1 + tit, 0.5 + 0.05 * g, Z + 0.07, lt > 9 ? -76 : -62, 1, { s: 0.6, e: 0.3 }); }
      else kisi('del', D.x, D.z, D.dir, t, { shake: lt > 3 && lt < 9.95 ? 0.004 : 0, item: lt > 2.4 && lt < 10 ? 'makas' : null, ang: 30 }); if (!(lt > 6.4 && lt < 8.1 || lt > 9 && lt < 9.95)) kisi('nova', N.x, N.z, N.dir, t);
      burst(lt, kes, X, 0.6, Z + 0.05, 18, SPARK, { v: 2.4, size: 0.3 }); if (lt > kes && lt < kes + 0.6) vBB('fx_sparks' + Math.min(5, Math.floor((lt - kes) * 10)), X, Z + 0.06, { y: 0.35, s: 0.6, e: 1.2, alpha: true });
      for (let i = 0; i < 4; i++) { const d = lt - 10.2 - i * 0.35; if (d > 0 && d < 2) vBB('fx_smoke' + i, X + Math.sin(i * 2) * 0.12, Z + 0.05, { y: 0.6 + d * 0.4, s: 0.25 + d * 0.3, a: 0.45 * (1 - d / 2), alpha: true }); }
      const n = (s, a, b) => tell(s, N.x, N.z, a, b, lt, C.nova, 1.46);
      tell('Kırmızı mı, mavi mi?', D.x, D.z, 3.2, 5.0, lt, C.del, 1.44); n('Mavi.', 5.25, 6.35); tell('İkisi de mavi.', X, Z, 6.6, 8.05, lt, C.del, 0.86); n('...Mavi.', 8.15, 9.0); tell('Kolay iş.', D.x, D.z, 11.5, 13.0, lt, C.del, 1.44);
    } },
    mabet: { set: [[0, 'depo'], [3.4, 'hol'], [9.6, 'depo']], draw(lt, t, R) {
      const N = glide(lt, [[0.2, 126.5, 53.6, 'n'], [3.2, 126.5, 50.75, 'n']]), al = 7.0, ters = lt > 3.4 && lt < 9.6;
      if (lt < 3.4) cam(R, 126.75, 0.8, N.z - 0.5, 5.6, 9, 7); else if (lt < 5.4) cam(R, 126.35, 0.9, 50.2, lerp(4.4, 4.0, ss(3.4, 5.4, lt)), 5, 158); else if (lt < 8.1) cam(R, 126.5, 0.76, 49.5, lerp(2.7, 2.35, ss(5.4, 8.1, lt)), 9, 180); else if (lt < 9.6) cam(R, 126.5, 1.0, 50.4, 2.3, 3, 180); else cam(R, 127.4, 0.75, 49.8, 6.2, 11, -5);
      gun(R, 127, 50, 0.52); const ne = lt < al ? 'anahtar' : 'muz'; vitrin(R, t, ne); yanKapi(129, 48, ss(9.9, 10.4, lt)); yanKapi(129, 54, 0); camKapi(1);
      if (lt > 9.9) R.isik.push({ p: [131.4, 1.6, 48.5], hedef: [127, 0.2, 49], aci: 34, yum: 0.6, renk: '#ffe9c8', guc: 4.5 * ss(9.9, 10.4, lt), r: 8, huzme: 0.25 });
      const el = lt < 5.4 ? 0 : 1, git = ss(5.6, 6.6, lt);
      if (ters && el) { const yaklas = lt < al ? git : 1 - ss(al + 0.15, al + 0.8, lt); if (lt < al) drawItem('muz', 126.5 - lerp(0.62, 0.3, yaklas) + Math.sin(t * 17) * 0.006, lerp(0.86, 0.68, yaklas), 49.44, 0, 1, { s: 1, e: 0.3 }); else if (lt < al + 0.8) drawItem('anahtar', 126.5 + lerp(0.62, 0.22, yaklas), lerp(1.0, 0.7, yaklas), 49.42, 8, 1, { s: 1.15, e: 0.4 }); }
      const s = lt > 5.4 && lt < 8.1; kisi('nova', N.x, N.z, lt > 10.6 ? 'e' : 'n', t, { item: lt < 5.4 ? 'muz' : lt > 8.1 ? 'anahtar' : null, ang: 10, shake: s ? 0.003 : 0 }); kisi('del', 126.2, 54.75, 'n', t);
      if (lt > 10.3) { const c = glide(lt, [[10.4, 131, 48.55, 'w'], [11.8, 128.45, 48.6, 'w']]); kisi('sef', c.x, c.z, 'w', t, { item: 'kahve', ang: 0 }); }
      kisi('guv', 131.6, 45.9, 'e', t); tell('Temiz.', 126.5, 50.5, 8.4, 9.5, lt, C.nova, 1.4);
    } },
    sef: { set: 'depo', sert: true, draw(lt, t, R) {
      const S = lt < 20.3 ? { x: 128.45, z: 48.6, dir: 'w' } : glide(lt, [[20.3, 128.45, 48.6, 'w'], [21.1, 127.35, 49.1, 'w'], [22.9, 127.35, 49.1, 'w'], [24.2, 130.6, 48.5, 'e']]), dus = 14.9, yud = Math.max(...[1.9, 18.3].map((a) => ss(a, a + 0.3, lt) * (1 - ss(a + 1, a + 1.3, lt))));
      const NX = [126.5, 50.75], K = (a, b) => ss(a, b, lt);
      if (lt < 2.6) cam(R, 127.5, 0.8, 49.7, lerp(5.8, 5.2, K(0, 2.6)), 8, 0); else if (lt < 3.8) cam(R, 126.6, 1.0, 50.6, 2.7, 3, 12); else if (lt < 5.8) cam(R, 128.6, 0.9, 48.6, 3.6, 5, -10); else if (lt < 7.4) cam(R, 126.5, 1.0, 50.6, lerp(2.6, 2.2, K(5.8, 7.4)), 2, 8); else if (lt < 9.2) cam(R, 128.4, 0.98, 48.6, 2.7, 3, -14);
      else if (lt < 10.3) cam(R, 126.55, 0.72, 50.7, 1.7, 3, 6); else if (lt < 12.2) cam(R, 128.4, 0.98, 48.6, 2.5, 3, -14); else if (lt < 14.7) cam(R, 126.6, 0.95, 50.8, lerp(3.4, 3.0, K(12.2, 14.7)), 4, 9); else if (lt < 16.3) cam(R, 126.4, 0.6, 54.2, 3.7, 9, 0); else if (lt < 20.3) { cam(R, 129, 0.82, 48.9, lerp(6.2, 5.7, K(16.3, 20.3)), 6, -55); R.cam.goz = true; } else cam(R, 127.4, 0.76, 49.6, 4.9, 8, -4);
      gun(R, 127, 50.5, 0.68); vitrin(R, t, lt < 21.5 ? 'muz' : '', 0.8); yanKapi(129, 48, 1); yanKapi(129, 54, 0);
      const d = clamp((lt - dus) / 0.45); camKapi(1, d * d); if (lt > dus + 0.45) R.shake = 0.03 * Math.exp(-(lt - dus - 0.45) * 7);
      const yn = lt < 0.9 ? 'e' : lt < 14.7 ? (lt > 2.6 && lt < 3.8 || lt > 5.8 && lt < 10.3 || lt > 12.2 ? 's' : 'e') : lt < 16.3 ? 's' : 'e'; kisi('nova', NX[0], NX[1], yn, t, { item: lt < 9.2 || lt > 10.3 ? 'anahtar' : null, ang: 12 });
      if (lt > 9.2 && lt < 10.3) { const u = ss(9.25, 9.6, lt); vBB('kimlik', 126.62, 50.86, { y: 0.52 + 0.02 * u, s: 0.42, e: 0.55 }); vGlow(126.62, 0.64, 50.88, 0.22 * u, [0.6, 0.9, 1.4], 0.45); }
      kisi('del', 125.55, 54.75, lt > dus + 0.45 && lt < 16.3 ? 'e' : 'n', t, { shake: lt > dus && lt < dus + 0.8 ? 0.01 : 0 });
      kisi('sef', S.x, S.z, S.dir, t, { item: 'kahve', ang: -38 * yud, lift: 0.02 + 0.3 * yud, thrust: 0.02 * yud + 0.04 }); if (lt > 21.5) drawItem('muz', S.x + (S.dir === 'w' ? -0.32 : -0.12), 0.62, S.z + 0.06, 0, 1);
      izler(46, 56, 10); const g = kay(45.4, 49.6, 16.4, 20.3, lt); if (lt > 16.4 && lt < 20.3) kisi('guv', g.x, g.z, 'w', t, { lean: 0.07 }); else if (lt < 16.4) kisi('guv', 131.6, 45.4, 'n', t);
      const s = (m, a, b) => tell(m, S.x, S.z, a, b, lt, C.sef, 1.44), n = (m, a, b) => tell(m, NX[0], NX[1], a, b, lt, C.nova, 1.46);
      s('Nova.', 0.7, 1.8); n('Şefim.', 2.7, 3.75); s('Bu kapı açıktı.', 4.0, 5.75); s('Kartın da var.', 7.6, 9.15); s('Anahtarı ne yapacaktın?', 10.4, 12.15); n('Del\'in kıracağı kapıyı tamir edecektim.', 12.3, 14.65); s('...Mantıklı.', 16.8, 18.2); s('Muzumu arıyordum.', 21.4, 23.1);
    } },
    tamir: { set: 'depo', draw(lt, t, R) {
      cam(R, 126.65, 0.78, 53.7, lerp(5.6, 5.0, ss(0, 6.2, lt)), 7, lerp(-6, 0, ss(0, 6.2, lt))); gun(R, 127, 52, 0.8); vitrin(R, t, '', 0); yanKapi(129, 48, 0); yanKapi(129, 54, 0);
      const cal = lt < 2.4, a = cal ? 40 + Math.sin(lt * 9) * 26 : lerp(40, 100, ss(2.4, 2.8, lt)); camKapi(0); if (cal && lt * 1.43 % 1 < 0.2) vGlow(126.9, 0.6, 54.02, 0.16, [1, 0.8, 0.4], 0.5);
      kisi('nova', 127.35, 54.3, lt < 2.7 ? 'w' : 's', t, { item: 'anahtar', ang: a }); kisi('del', 128.25, 54.2, 'w', t); const g = kay(60, 45.4, 0.4, 6.6, lt); kisi('guv', g.x, g.z, 'e', t, { lean: 0.07 }); izler(46, 56, 10);
      tell('Bu vidalı.', 127.35, 54.3, 3.1, 4.7, lt, C.nova, 1.46);
    } },
    son: { set: 'tek', sert: true, draw(lt, t, R) {
      const k = lt < 0.5 ? 0 : lt < 0.62 ? 1 : lt < 0.7 ? 0.2 : lt > 7.4 ? 0 : 1;
      if (lt < 2.9) cam(R, 119.5, 1.0, 64.6, lerp(2.9, 2.6, ss(0.5, 2.9, lt)), 3, 0); else if (lt < 5.0) cam(R, 119.55, 0.55, 65.5, lerp(2.6, 2.1, ss(2.9, 5, lt)), 62, 0); else cam(R, 119.5, 0.72, 65.4, lerp(6.6, 6.0, ss(5, 8, lt)), 14, lerp(-16, -10, ss(5, 8, lt)));
      const b = lt > 5; masa(lt, t, R, { k, foto: lt > 2.9 ? lt - 2.9 : undefined, ne: 'it_tornavida', mahYok: lt < 5, guv: b ? 's' : 0 });
      const n = (s, a, c) => tell(s, EK.nova[0], EK.nova[1], a, c, lt, C.nova, 1.46); n('Üç kapı. Bir gardiyan.', 0.9, 2.8); tell('Tornavida.', 119.55, 64.9, 3.5, 4.95, lt, C.nova, 0.5); tell('O benim.', 120.45, 64.4, 5.7, 7.2, lt, C.guv, 1.42);
    } },
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: SC[id].sert || !['masa', 'tamir'].includes(id), card: SC[id].card || ['', ''], shots: SH(SC[id].set), draw: SC[id].draw, radio: id === 'plan' ? [[0.4, 3.0, 'NOVA', 'Hedef kırk kare ötede.', C.nova], [3.4, 5.6, 'NOVA', 'Mahsul gardiyanı oyalar.', C.nova], [5.9, 8.1, 'NOVA', 'Mely zemini hazırlar.', C.nova], [8.4, 10.6, 'NOVA', 'Del kapıyı açar.', C.nova], [10.9, 13.6, 'NOVA', 'İçeri tek başıma girerim.', C.nova]] : undefined }));
  const T0 = {}; { let a = 0; for (const [id, d] of S_) { T0[id] = a; a += d; } }
  return M.bitir(SCENES, { kapak: 4.9, nota: VU_SES, kart: ({ t, txt }) => {
    const e = t - T0.tamir; if (e > 0.5 && e < 6.0) { const a = (i) => ss(0.5 + i * 0.35, 0.8 + i * 0.35, e) * (1 - ss(5.7, 6, e)); txt('TUTANAK', 0.07, 0.25, 26, '#ffd86b', 900, 'left', a(0)); [['Çalınan: 1 İngiliz anahtarı', '#fff'], ['Kırılan: 1 kapı', '#fff'], ['Şüpheli: Deponun sahibi', '#ff8a7a']].forEach(([s, c], i) => txt(s, 0.07, 0.315 + i * 0.055, 19, c, 700, 'left', a(i + 1))); }
  } });
};
