'use strict';
/* Tek Tanık: istasyonda bomba var, yerini yalnız mim biliyor; yaşlı dedektif her hareketini ciddiyetle yanlış anlıyor. Bomba masanın altında.
   Espri ciddiyetten gelir, kimse şaka yapmaz. Seyirci ilk saniyeden beri görebilir: her bipte masanın altı kırmızı yanar. Görünmez duvar gerçektir: su bardağı ona çarpar, patlama onda durur.
   Mim'in hareketleri oyundaki emote'lar gibi eğik yazıdır ('*' ile başlayan tell). Sonda yanlış anlama sürer: ikinci bomba sandalyenin altındadır.
   Set: elle kurulan 7×6 oda (ic: true) ve aynı odanın görünmez duvardan kesilmiş enkazı. Motor: src/film25/motor.js, sprite: tools/extract_tanik.py, ses: src/tanik/sound.js (TN_S, TN_BIP ortaktır) */
const FILM = async () => {
  const S_ = TN_S, T0 = TN_T, DUR = S_.reduce((a, s) => a + s[1], 0);
  // Oda: x 22..28, z 11..16. Masa 25..27 × 13..14; mim batıda, dedektif doğuda. Görünmez duvar x = DX
  const UST = '#########', ORTA = '#.......#', MASA = [[25, 13, 'tb_reinf_4', 4], [26, 13, 'tb_reinf_8', 8]], DX = 25.02;
  const kur = (rows, o = {}) => ({ rgn: [10, 42, 2, 26], ic: true, empty: true, tavan: true, kis: 0.95, hale: 0.5, table: MASA, boost: [], build: { x: 21, z: 10, floor: 's12', core: [0, 0, 0, 0, 's12'], alan: [], props: [], rows }, ...o });
  const SETS = { tam: kur([UST, ...Array(6).fill(ORTA), UST]), gun: kur([UST, ...Array(6).fill(ORTA), ' '.repeat(9)]),
    yik: kur(['####     ', '#...     ', '#...     ', '#...     ', '#...     ', '#...     ', '#...     ', '         '], { table: [], tavan: false }) };
  const ITEMS = { pano: { n: 'pano', g: [6, 15], ax: 0, s: 0.56, e: 0.2 }, bosk: { n: 'bosk', g: [6, 12], ax: 0, s: 0.56, e: 0.2 } };
  const M = await MOTOR25({ assets: TN_ASSETS, SETS, ITEMS, dur: DUR, isik: true, duz: 0.88 });
  if (!M) return null;
  const { clamp, lerp, ss, vBB, vShadow, vGlow, vYuzey, tell, person } = M;
  const RAD = Math.PI / 180, C = { mim: '#eef0f6', ded: '#ffcf8a' };

  let YAW = 0;
  const cam = (R, x, y, z, d, eg = 3, yaw = 0, o = {}) => { YAW = yaw; R.cam = { tx: x, ty: y, tz: z, dist: d, tilt: eg * RAD, yaw: yaw * RAD, fov: o.fov || 46, roll: (o.roll || 0) * RAD, goz: o.goz }; };
  const VEK = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const gor = (dir) => { const a = YAW * RAD, [x, z] = VEK[dir], sag = x * Math.cos(a) - z * Math.sin(a), on = x * Math.sin(a) + z * Math.cos(a); return Math.abs(on) > Math.abs(sag) + 0.05 ? (on > 0 ? 's' : 'n') : sag > 0 ? 'e' : 'w'; };
  const one = (x, z, d = 0.1) => [x + Math.sin(YAW * RAD) * d, z + Math.cos(YAW * RAD) * d];
  const A = [24.42, 13.5], D = [27.58, 13.5];                                  // mim, dedektif
  const otur = (who, [x, z], dir, t, o = {}) => {                              // oyundaki gibi: sandalye arkada, yalnız sırtı dönükken önde
    const d = gor(dir), [sx, sz] = one(x, z, d === 'n' ? 0.07 : -0.07); vBB((o.isk || 'isk_') + d, sx, sz, { s: 1.06, e: 0.1 }); vShadow(x, z, 0.4, 0.5);
    person({ t, e: 0.16, hat: null, noShadow: true, ...o, who, x, z, dir: d });
  };
  const mim = (t, o = {}) => otur(o.who || 'mim', A, o.dir || 'e', t, o), ded = (t, o = {}) => otur(o.who || 'ded', D, o.dir || 'w', t, { item: 'pano', ang: 4 + (o.yaz ? Math.sin(t * 22) * 3 : 0), ...o });
  const levha = (a, b, y0, y1, n, o) => vYuzey(n, [[a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y0, b[1]], [a[0], y0, a[1]]], o);
  const asili = (n, x, z, yon, y, w, h, o = {}) => { const [dx, dz] = { s: [-1, 0], e: [0, 1], w: [0, -1], n: [1, 0] }[yon], nn = { s: [0, 0, -1], e: [-1, 0, 0], w: [1, 0, 0], n: [0, 0, 1] }[yon]; levha([x - dx * w / 2, z - dz * w / 2], [x + dx * w / 2, z + dz * w / 2], y, y + h, n, { n: nn, ...o }); };
  const yerde = (n, x, y, z, w, h, a = 0, o = {}) => { const c = Math.cos(a), d = Math.sin(a), q = (i, j) => [x + (i * w * c - j * h * d) / 2, y, z + (i * w * d + j * h * c) / 2]; vYuzey(n, [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], { e: 0.2, n: [0, 1, 0], ...o }); };
  const nabiz = (L, t) => { const b = L.findLast((x) => x <= t); return b === undefined ? 0 : Math.exp(-(t - b) * 5); };

  // --- Eşya: kameranın arkada bıraktığı duvarda da bir şey durur
  const esya = (n, x, z, s) => { vBB(n, x, z, { s, e: 0.1 }); vShadow(x, z + 0.03, 0.42 * s, 0.5); };
  const dekor = (set, t) => {
    asili('po_here_for_your_safety', 23.6, 11.02, 'n', 0.78, 0.62, 0.66, { e: 0.1 }); asili('tup', 22.03, 13.5, 'w', 1.5, 0.8, 0.14, { e: 0.9 }); asili('w_nt', 22.03, 12.15, 'w', 0.72, 0.72, 0.62, { e: 0.1 });
    asili('po_help_others', 22.03, 15.1, 'w', 0.74, 0.62, 0.66, { e: 0.1 }); esya('dolapT', 22.6, 11.4, 1.15);
    if (set === 'yik') return;
    asili('w_saat', 25.5, 11.02, 'n', 1.1, 0.42, 0.44, { e: 0.14 }); levha([26.6, 11.02], [27.6, 11.02], 0, 1.2, 'gkapi0', { n: [0, 0, 1], e: 0.06 }); esya('dolapF', 28.5, 11.45, 1.15); esya('dolapF', 28.5, 12.0, 1.15); esya('bitki10', 28.45, 15.7, 1.1);
    asili('w_nt', 28.97, 14.6, 'e', 0.75, 0.72, 0.62, { e: 0.1 }); asili('tup', 28.97, 13.4, 'e', 1.5, 0.8, 0.14, { e: 0.5 });
    vYuzey('px', [[25.5, 1.93, 13.3], [26.5, 1.93, 13.3], [26.5, 1.93, 13.7], [25.5, 1.93, 13.7]], { n: [0, -1, 0], tint: [1, 0.9, 0.68], e: 1.3 });
  };
  const masa = (t, o = {}) => {
    const [kx, kz] = one(26.3, 13.16, 0); vBB('kayit' + (o.kayit ? Math.floor(t * 8) % 4 : 0), kx, kz, { y: 0.505, s: 0.42, e: 0.16 }); yerde('dosya', 26.72, 0.508, 13.74, 0.24, 0.26, 1.5);
    if (o.kagit) yerde('bosk', o.kagit, 0.51, 13.6, 0.26, 0.3, 1.45, { e: 0.1 }); if (o.kalem) yerde('kalem', o.kalem, 0.512, 13.38, 0.2, 0.2, 0.7);
    if (o.su) vBB('su', o.su, 13.42, { y: 0.505, s: 0.4, e: 0.12, rot: o.egik || 0 });
  };
  // Bomba 3B modeldir ve yerde durur (kullanıcı kararı): gövde, yana açılıp zemine basan bacaklar, önde sayaç, üstte kırmızı lamba. Boyu 0,26: masa altına sığar
  const kutu = (x, y, z, w, h, d, c, e = 0.05) => { const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, u = y + h, Y = (p, n, m) => vYuzey('px', p, { n, tint: c.map((v) => v * m), e });
    Y([[a, u, k], [b, u, k], [b, u, f], [a, u, f]], [0, 1, 0], 1.25); Y([[a, u, f], [b, u, f], [b, y, f], [a, y, f]], [0, 0, 1], 1); Y([[b, u, k], [a, u, k], [a, y, k], [b, y, k]], [0, 0, -1], 0.8); Y([[b, u, f], [b, u, k], [b, y, k], [b, y, f]], [1, 0, 0], 0.72); Y([[a, u, k], [a, u, f], [a, y, f], [a, y, k]], [-1, 0, 0], 0.72); };
  const bomba = (x, z, t, L, sayi, s = 1) => {
    const n = nabiz(L, t), K = (a, y, b, w, h, d, c, e) => kutu(x + a * s, y * s, z + b * s, w * s, h * s, d * s, c, e), MET = [0.62, 0.6, 0.58], GOV = [0.2, 0.19, 0.21]; vShadow(x, z, 0.42 * s, 0.6);
    K(0, 0.05, 0, 0.46, 0.15, 0.34, GOV); K(0, 0.2, -0.01, 0.34, 0.025, 0.25, [0.34, 0.33, 0.35]); K(0, 0.225, -0.01, 0.1, 0.035, 0.1, [0.5 + 0.5 * n, 0.08 + 0.2 * n, 0.06 + 0.12 * n], 0.15 + 1.1 * n);
    for (const q of [-1, 1]) { for (const b of [-0.11, 0, 0.11]) { K(q * 0.255, 0.1, b, 0.05, 0.035, 0.05, MET); K(q * 0.29, 0, b, 0.03, 0.135, 0.05, MET); } }
    for (const a of [-0.15, -0.05, 0.05, 0.15]) { K(a, 0.1, -0.19, 0.045, 0.035, 0.05, MET); K(a, 0, -0.22, 0.045, 0.135, 0.03, MET); }
    K(0.13, 0.225, 0.04, 0.02, 0.012, 0.2, [0.85, 0.12, 0.1]); K(-0.13, 0.225, 0.04, 0.02, 0.012, 0.2, [0.95, 0.72, 0.12]); K(0.13, 0.16, 0.18, 0.02, 0.07, 0.016, [0.85, 0.12, 0.1]); K(-0.13, 0.16, 0.18, 0.02, 0.07, 0.016, [0.95, 0.72, 0.12]);
    K(0, 0.06, 0.18, 0.36, 0.125, 0.02, [0.08, 0.07, 0.08]); if (sayi !== undefined) levha([x - 0.165 * s, z + 0.192 * s], [x + 0.165 * s, z + 0.192 * s], 0.07 * s, 0.175 * s, 'sayac' + sayi, { n: [0, 0, 1], e: 1 });
    vGlow(x, 0.25 * s, z + 0.1, 0.24, [1, 0.2, 0.12], 0.55 * n);
  };

  // --- Işık: masanın üstünde tek lamba; yüze karşıdan yumuşak, arkadan soğuk kenar; masanın altında kırmızı nabız
  const lamba = (R, t, k = 1, o = {}) => {
    R.harita = 0.03; R.oz = 0.34; R.taban = 0.3; R.amb = [0.19 * k, 0.185 * k, 0.215 * k]; const a = YAW * RAD, yn = [Math.sin(a), Math.cos(a)], p = o.p || [26, 0.9, 13.5];
    R.isik.push({ p: [26, 1.9, 13.5], hedef: [26, 0, 13.5], aci: 58, yum: 0.55, renk: '#ffd9a0', guc: (o.tepe ?? 1.55) * k, r: 5.4, golge: 1, huzme: 0.55 * k }, { p: [p[0] + yn[0] * 2 + yn[1] * 0.8, 1.55, p[2] + yn[1] * 2 - yn[0] * 0.8], hedef: p, aci: 48, yum: 0.7, renk: '#ffdcb4', guc: (o.on ?? 2.3) * k, r: 5 },
      { p: [p[0] - yn[0] * 1.3, 1.75, p[2] - yn[1] * 1.3], hedef: p, aci: 60, yum: 0.6, renk: '#6f98f0', guc: 1.7 * k, r: 4 });
    const n = nabiz(TN_BIP, t); if (n > 0.02) R.isik.push({ p: [26, 0.24, 13.7], renk: '#ff2a1c', guc: (o.kir ?? 1.5) * n, r: 2.6 });
  };
  const kes = (L) => (lt, R) => { let i = 0; while (i < L.length - 1 && lt >= L[i + 1][0]) i++; const a = L[i][0], b = L[i + 1]?.[0] ?? L.son; L[i][2](clamp((lt - a) / (b - a)), R); return [i, L[i][1]]; };
  const KES = (son, L) => Object.assign(L, { son });
  const genis = (d0, d1, y = 0.8, eg = 5, yw = 0) => ['gun', (u, R) => cam(R, 26, y, 13.5, lerp(d0, d1, u), eg, yw)];
  const yuzM = (d0, d1, yw = 76, eg = 2, dy = 0) => ['tam', (u, R) => cam(R, A[0], 0.94 + dy, A[1], lerp(d0, d1, u), eg, yw)], yuzD = (d0, d1, yw = 284, eg = 2, dy = 0) => ['tam', (u, R) => cam(R, D[0], 0.94 + dy, D[1], lerp(d0, d1, u), eg, yw)];
  const KARA = ['tam', (u, R) => { cam(R, 26, 0.9, 13.5, 3); R.kara = 1; }];
  const m = (s, a, b, lt, y = 1.44) => tell('*' + s, A[0], A[1], a, b, lt, C.mim, y), d = (s, a, b, lt, y = 1.46) => tell(s, D[0], D[1], a, b, lt, C.ded, y);

  const SC = {
    /* 1 — Oda: bir soru, bir yemin, bir bip */
    oda: { card: ['SORGU ODASI · 23.51', 'TEK TANIK'], K: KES(23.6, [
      [0, ...genis(4.9, 3.9, 0.84, 7)], [4.4, ...yuzD(1.75, 1.55)], [9.3, ...yuzM(1.6, 1.45)], [11.9, ...yuzD(1.55, 1.45)], [14.7, ...genis(3.5, 3.1, 0.74, 3)], [18.4, ...yuzD(1.5, 1.35)], [21.3, ...yuzM(1.45, 1.25)],
    ]), ciz(lt, t, R, set) {
      const k = lt < 0.5 ? 0.12 : lt < 1.0 ? (Math.floor(lt * 20) % 2 ? 1 : 0.2) : 1; dekor(set, t); masa(t, { kayit: lt > 12.3 }); bomba(26, 13.6, t, TN_BIP); lamba(R, t, k, { p: kim() });
      mim(t, { shake: lt > 15 && lt < 18 ? 0.003 : 0 }); ded(t, { yaz: lt > 17 && lt < 18 });
      d('İstasyonda bomba var.', 4.8, 6.7, lt); d('Yerini bir tek sen biliyorsun.', 6.9, 9.2, lt); m('Mim başını sallar.', 9.7, 11.7, lt); d('Güzel. Kayıt başladı. Anlat.', 12.5, 14.6, lt);
      d('Dosyana göre yirmi yıldır konuşmamışsın.', 18.6, 21.2, lt); m('Mim gururla başını sallar.', 21.6, 23.4, lt);
    } },
    /* 2 — İfade: her hareket tutanağa geçer */
    ifade: { card: ['', ''], K: KES(20.6, [
      [0, ...yuzM(1.55, 1.4)], [2.4, ...yuzD(1.55, 1.35)], [6.8, ...yuzM(1.45, 1.35)], [8.9, 'tam', (u, R) => cam(R, 24.9, lerp(0.86, 0.6, u), 13.5, 1.75, lerp(4, -2, u), 62)], [11.3, ...yuzD(1.45, 0.95, 288, -2)], [18.3, ...yuzM(1.35, 1.2, 84, 0)],
    ]), ciz(lt, t, R, set) {
      dekor(set, t); masa(t, { kayit: 1 }); bomba(26, 13.6, t, TN_BIP); lamba(R, t, 1, { p: kim(), kir: lt > 8.9 && lt < 11.3 ? 3.2 : 1.5 }); mim(t, { dir: lt > 7.0 && lt < 8.6 ? (Math.floor(lt * 4) % 2 ? 'n' : 's') : 'e' }); ded(t, { yaz: lt > 4.4 && lt < 6.6 || lt > 13.6 && lt < 15.2 });
      m('Mim masayı gösterir.', 0.3, 2.3, lt); d('Masa...', 2.7, 3.9, lt); d('Yani bir büro. Kaptanın bürosu!', 4.2, 6.6, lt); m('Mim başını iki yana sallar.', 7.0, 8.7, lt); m('Mim masanın altını gösterir.', 9.2, 11.2, lt, 1.3);
      d('Aşağısı...', 11.7, 13.0, lt); d('Yeraltı dünyası.', 13.4, 15.2, lt); d('Ne kadar derine gidiyor bu iş?', 15.7, 18.1, lt); m('Mim tavana bakar.', 18.6, 20.4, lt);
    } },
    /* 3 — Kalem: yirmi yılın ilk yazılı ifadesi, görünmez kalemle */
    kalem: { card: ['', ''], K: KES(20.2, [
      [0, ...genis(2.9, 2.7, 0.74, 9)], [4.8, ...yuzM(1.45, 1.35)], [6.9, 'tam', (u, R) => cam(R, 25.45, 0.5, 13.55, lerp(1.25, 1.0, u), 52, 90)], [10.7, 'tam', (u, R) => cam(R, 27.5, lerp(0.98, 1.0, u), 13.5, lerp(1.6, 1.2, u), -4, 284)], [18.2, ...yuzM(1.3, 1.05)],
    ]), ciz(lt, t, R, set) {
      const git = ss(0.9, 1.6, lt), it = ss(3.1, 3.5, lt), yaz = lt > 7 && lt < 10.5, al = lt > 10.7; dekor(set, t); masa(t, { kayit: 1, kagit: al ? 0 : lerp(26.5, 25.4, git) + (yaz ? Math.sin(t * 17) * 0.006 : 0), kalem: lerp(lerp(26.4, 25.45, git), 26.2, it) }); bomba(26, 13.6, t, TN_BIP); lamba(R, t, 1, { p: kim(), on: lt > 6.9 && lt < 10.7 ? 0.25 : 2.3, tepe: lt > 6.9 && lt < 10.7 ? 1 : 1.55 });
      mim(t, { shake: yaz ? 0.006 : 0 }); ded(t, al ? { item: 'bosk', ang: 0, lift: 0.34 + 0.02 * Math.sin(t * 1.5), thrust: 0.06, yaz: 0 } : {});
      if (al && lt < 18.2) R.isik.push({ p: [26.9, 1.6, 13.5], hedef: [27.4, 1.1, 13.5], aci: 36, renk: '#fff0cc', guc: 1.3, r: 2.4, huzme: 0.4 });
      d('Yaz o zaman.', 0.5, 2.2, lt); m('Mim kalemi geri iter.', 2.8, 4.6, lt); m('Görünmez kalemini çıkarır.', 5.0, 6.8, lt); if (lt > 6.9 && lt < 10.7) tell('*Uzun uzun yazar.', 25.45, 13.5, 7.5, 10.2, lt, C.mim, 1.0);
      d('...Boş.', 13.4, 15.0, lt); d('Demek hiçbir şey bilmiyorsun.', 15.5, 18.0, lt); m('...', 18.7, 20.0, lt);
    } },
    /* 4 — Duvar: seyirci ile bomba yüz yüze gelir */
    duvar: { card: ['', ''], K: KES(20, [
      [0, ...yuzM(1.5, 1.4)], [2.9, ...genis(2.5, 2.3, 0.72, 5)], [7.3, ...yuzD(1.45, 1.25)], [12.0, ...genis(3.0, 2.9, 0.78, 4)], [14.9, 'gun', (u, R) => { const k = ss(0, 0.5, u); cam(R, 26, lerp(0.8, 0.17, k), 13.6, lerp(2.9, lerp(1.25, 0.95, u), k), lerp(5, 9, k), lerp(0, 8, u)); }],
    ]), ciz(lt, t, R, set) {
      const g = ss(4.4, 5.45, lt), c = lt - 5.45, su = lt > 3.2 ? lerp(26.5, DX + 0.2, g * g) + (c > 0 ? 0.05 * Math.exp(-c * 5) * Math.abs(Math.sin(c * 14)) : 0) : 0; dekor(set, t); masa(t, { kayit: 1, su, egik: c > 0 ? 0.25 * Math.exp(-c * 4) * Math.sin(c * 16) : 0 });
      bomba(26, 13.6, t, TN_BIP, lt > 14.9 ? Math.max(6, 9 - Math.floor(Math.max(0, lt - 17) / 0.95)) : undefined); lamba(R, t, 1, { p: kim(), kir: lt > 14.9 ? 2.4 : 1.8 }); mim(t); ded(t, { yaz: lt > 9.7 && lt < 11.4, shake: lt > 12.4 && lt < 14.5 ? 0.008 : 0, dir: lt > 13.1 && lt < 14.9 ? 'n' : 'w' });
      if (lt < 2.9) for (const [i, a] of [.7, 1.2, 1.7, 2.2].entries()) { const u = lt - a; if (u > 0 && u < 0.5) vGlow(DX, 0.78 + (i % 2) * 0.3, 13.5 + (i % 2 ? 0.28 : -0.28), 0.1 + u * 0.3, [0.75, 0.88, 1], 0.7 * (1 - u / 0.5)); } if (c > 0 && c < 0.5) vGlow(DX, 0.66, 13.45, 0.12 + c * 0.5, [0.75, 0.88, 1], 0.8 * (1 - c / 0.5));
      m('Mim görünmez bir duvar örer.', 0.4, 2.7, lt); d('Su?', 3.2, 4.4, lt); d('Duvar örüyorsun.', 7.6, 9.3, lt); d('Seni anlıyorum.', 9.8, 11.5, lt); d('Biri şu saati sustursun!', 12.4, 14.7, lt);
    } },
    /* 5 — Yemin: yirmi yıl, bir cümle */
    yemin: { card: ['', ''], K: KES(11.6, [
      [0, ...yuzM(1.15, 0.85, 86, 0)], [4.7, ...yuzD(1.2, 0.95, 276, 0)], [8.4, 'gun', (u, R) => cam(R, 26, 0.17, 13.6, 0.85, 8, 4)], [9.3, ...yuzM(0.95, 0.9, 90, 0)], [10.2, ...genis(3.4, 3.6, 0.8, 5)],
    ]), ciz(lt, t, R, set) {
      dekor(set, t); masa(t, { kayit: 1, su: DX + 0.2 }); bomba(26, 13.6, t, TN_BIP, lt < 9.0 ? 1 : 0); lamba(R, t, 1, { p: kim(), kir: 2 }); mim(t, { who: (lt > 1.5 && lt < 2.6) || lt > 9.7 ? 'mimU' : 'mim', shake: lt < 2.6 ? 0.003 : 0 }); ded(t);
      const p = lt - 10.2; if (p > 0) { R.shake = 0.15; for (const [x, z, g] of [[26, 13.7, 0], [25.6, 13.9, 0.05], [26.7, 14, 0.08]]) { const i = Math.floor((p - g) * 16); if (i >= 0 && i < 8) vBB('fx_patlama' + i, x, z, { y: 0, s: 1.5 + p * 2, e: 0.25, alpha: true, tint: [0.9, 0.6, 0.34] }); } R.isik.push({ p: [26, 0.6, 13.6], renk: '#ff8a40', guc: 2, r: 7 }); }
      tell('Bomba masanın altında.', A[0], A[1], 2.7, 4.6, lt, C.mim, 1.42); d('...Sen konuşabiliyor musun?', 6.2, 8.3, lt, 1.42);
    } },
    /* 6 — Felaket: patlama görünmez duvarda durmuştur */
    son: { card: ['', ''], K: KES(29.4, [
      [0, 'yik', (u, R) => cam(R, 25.8, 0.8, 13.5, lerp(5.2, 4.3, ss(0, 1, u)), 9, lerp(-10, 2, u))], [7.4, 'yik', (u, R) => cam(R, D[0], 0.94, D[1], lerp(1.9, 1.5, u), 2, 298)], [12.4, 'yik', (u, R) => cam(R, A[0], 0.92, A[1], lerp(1.75, 1.55, u), 3, 62)], [17.6, 'yik', (u, R) => cam(R, D[0], 0.24, D[1], lerp(1.35, 1.05, u), 14, 8)], [20.4, 'yik', (u, R) => cam(R, D[0], 0.92, D[1], lerp(1.6, 1.15, u), 2, 300)], [25.3, 'yik', (u, R) => cam(R, 25.9, 0.8, 13.5, lerp(3.9, 4.3, u), 6, 0)], [28.6, ...KARA],
    ]), ciz(lt, t, R, set) {
      R.kara = Math.max(R.kara, 1 - ss(1.3, 3.0, lt)); dekor('yik', t);
      // Kurum görünmez duvarda cetvelle çizilmiş gibi biter
      for (const [x0, x1, z0, z1, a] of [[DX - 0.16, DX, 11, 17, 0.9]]) yerde('px', (x0 + x1) / 2, 0.03, (z0 + z1) / 2, x1 - x0, z1 - z0, 0, { tint: [0.03, 0.028, 0.03], a, alpha: true, e: 0 });
      { const x0 = 27, x1 = 28.1, z0 = 12.95, z1 = 14.05, y0 = -0.16, c = [0.2, 0.19, 0.2], Q = (p, n, k) => vYuzey('px', p, { n, tint: c.map((v) => v * k), e: 0.04 });   // dedektifin altında kalan tek karo
        for (let i = 0; i < 4; i++) { const a = x0 + (i % 2) * 0.55, b = z0 + (i >> 1) * 0.55; Q([[a + 0.02, 0.02, b + 0.02], [a + 0.53, 0.02, b + 0.02], [a + 0.53, 0.02, b + 0.53], [a + 0.02, 0.02, b + 0.53]], [0, 1, 0], 1 + (i % 3) * 0.12); } Q([[x0, 0.015, z0], [x1, 0.015, z0], [x1, 0.015, z1], [x0, 0.015, z1]], [0, 1, 0], 0.3);
        Q([[x0, 0.015, z1], [x1, 0.015, z1], [x1, y0, z1], [x0, y0, z1]], [0, 0, 1], 0.7); Q([[x0, 0.015, z0], [x0, 0.015, z1], [x0, y0, z1], [x0, y0, z0]], [-1, 0, 0], 0.5); Q([[x1, 0.015, z1], [x1, 0.015, z0], [x1, y0, z0], [x1, y0, z1]], [1, 0, 0], 0.5); }
      for (let i = 0; i < 26; i++) { const r = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }, s = 0.04 + r(1) * 0.09, x = 25.5 + r(2) * 5 + lt * 0.03 * (0.4 + r(3)), y = -0.5 + r(4) * 2.4, z = 10.4 + r(5) * 5, a = lt * (0.3 + r(6)) + i, c = Math.cos(a) * s, d_ = Math.sin(a) * s, g = 0.16 + r(7) * 0.3, K = (u, v, w) => [x + u * c - v * d_, y + w * s, z + u * d_ + v * c];
        const Y = (p, n, k) => vYuzey('px', p, { n, tint: [g * k, g * k, g * k * 1.1], e: 0.05 }); Y([K(-1, 1, 1), K(1, 1, 1), K(1, 1, -1), K(-1, 1, -1)], [0, 0, 1], 1); Y([K(1, 1, 1), K(1, -1, 1), K(1, -1, -1), K(1, 1, -1)], [1, 0, 0], 0.7); Y([K(-1, -1, 1), K(1, -1, 1), K(1, 1, 1), K(-1, 1, 1)], [0, 1, 0], 1.3); Y([K(-1, -1, 1), K(-1, 1, 1), K(-1, 1, -1), K(-1, -1, -1)], [-1, 0, 0], 0.6); }
      R.harita = 0.03; R.oz = 0.36; R.taban = 0.3; R.amb = [0.16, 0.17, 0.23]; if (YAW > 225 || YAW < 20) R.isik.push({ p: [25.7, 1.5, 14.7], hedef: [27.5, 0.9, 13.5], aci: 30, yum: 0.7, renk: '#ffe2c4', guc: YAW > 225 ? 3.4 : 1.6, r: 5 });
      R.isik.push({ p: [23.3, 1.85, 13.5], hedef: [23.8, 0, 13.5], aci: 66, yum: 0.6, renk: '#ffdca8', guc: 2.3, r: 4, golge: 1, huzme: 0.25 }, { p: [31, 4.6, 18], hedef: [26, 0.3, 13.5], aci: 40, renk: '#dbe6ff', guc: 3.4, r: 12 }, { p: [30.2, 1.4, 11.6], hedef: [27.5, 0.9, 13.5], aci: 50, renk: '#7fa4ff', guc: 2.6, r: 5 });
      const n = nabiz(TN_BIP2, t); if (n > 0.02) R.isik.push({ p: [27.5, 0.2, 13.8], renk: '#ff2a1c', guc: 2.2 * n, r: 2 });
      const vr = lt > 26 && lt < 27.8; mim(t, { dir: lt > 13.2 && lt < 14.2 ? 's' : 'e', shake: vr ? 0.006 : 0 }); ded(t, { who: 'dedI', isk: 'iskI_', yaz: lt > 10.4 && lt < 12 || lt > 23.2 && lt < 25 });
      if (lt > 17.6) { const [bx, bz] = one(D[0], D[1], 0.22); bomba(bx, bz, t, TN_BIP2, clamp(9 - Math.floor(lt - 18.3), 1, 9), 0.85); } for (let i = 0; i < 4; i++) { const u = (t * 0.22 + i / 4) % 1; vBB('fx_smoke' + i, D[0] + Math.sin(u * 4 + i) * 0.1, D[1] - 0.04, { y: 1.05 + u * 0.7, s: 0.2 + u * 0.5, a: 0.3 * Math.sin(u * Math.PI), alpha: true, tint: [0.5, 0.5, 0.55] }); }
      if (vr) for (const [i, a] of [26.2, 26.75, 27.3].entries()) { const u = lt - a; if (u > 0 && u < 0.5) vGlow(DX, 0.78 + (i % 2) * 0.3, 13.55, 0.1 + u * 0.3, [0.75, 0.88, 1], 0.8 * (1 - u / 0.5)); }
      d('Tutanağa geçsin.', 7.9, 9.6, lt, 1.42); d('Tanık iş birliği yaptı.', 10.0, 12.2, lt, 1.42); m('Mim dedektifin sandalyesini gösterir.', 14.6, 17.3, lt, 1.38); d('Sandalye...', 20.9, 22.3, lt, 1.42); d('Koltuk! Demek iktidar savaşı.', 22.8, 25.2, lt, 1.42); m('Mim duvarını kontrol eder.', 25.9, 28.3, lt);
    } },
    bit: { card: ['', ''], K: KES(3.4, [[0, ...KARA]]), ciz() {} },
  };
  const kim = () => { const [x, z] = YAW > 30 && YAW < 135 ? A : YAW > 225 ? D : [26, 13.5]; return [x, 0.92, z]; };
  for (const s of Object.values(SC)) { const k = kes(s.K); s.draw = (lt, t, R) => { const [, set] = k(lt, R); if (R.kara >= 1) return; s.ciz(lt, t, R, set); }; }
  const kart = ({ t, g, W, H, txt }) => {
    const p = t - TN_PAT; if (p > 0.12 && p < 1.4) { g.save(); const b = ss(0.5, 1.15, p); g.globalAlpha = ss(0.12, 0.34, p); g.fillStyle = `rgb(${lerp(255, 0, b)},${lerp(150, 0, b)},${lerp(58, 0, b)})`; g.fillRect(0, 0, W, H); g.restore(); }
    const s = t - T0.bit; if (s > 0) txt('TEK TANIK', 0.5, 0.5, 40, '#ffffff', 700, 'center', ss(0.3, 0.4, s) * (1 - ss(2.7, 3.2, s)));
  };
  const SCENES = S_.map(([id, dur]) => ({ id, dur, sert: id !== 'oda', ...SC[id], shots: SC[id].K.map(([a, set]) => [a, set, [[0, 26, 0.8, 13.5, 4, 4, 0]]]) }));
  return M.bitir(SCENES, { kapak: T0.duvar + 18, kart, nota: TN_SES });
};
