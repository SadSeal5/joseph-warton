'use strict';
/* Aynı Beş Dakika: 08.00–08.05 arası dört tanığın gözünden. İlk üçü bir cinayet görür, dördüncüsü kaptanın doğum gününü hazırlıyordur.
   Ortak olaylar (doktor, bar, torba, kapı) tek yerde yazılıdır; her tanık aynı anları kendi yerinden görür, replikler hiç değişmez.
   Üçlemenin ikinci filmi. Motor: src/film25/motor.js, ortak setler: src/film25/ucleme.js, ses: src/bes/sound.js */
const FILM = async () => {
  const SETS = UC_SEC('yatak', 'koridor', 'revir', 'kopru', 'bar', 'disKapi', 'parti', 'partiKor');
  for (const k of ['parti', 'partiKor']) SETS[k] = { ...SETS[k], table: [[26, 13, 'tb_wood_0']] };
  const GERI = 1.3, DUR = 172.5;                              // GERI: her tanığın sonundaki geri sarma
  const M = await MOTOR25({ assets: TUR_ASSETS, SETS, ITEMS: UC_ITEMS, dur: DUR });
  if (!M) return null;
  const { clamp, lerp, ss, hit, hash, vBB, vFlat, vShadow, vGlow, tell, glide, drawItem, beam, burst, SPARK, person, sip, airlock, yuz, esya, hud } = M;
  const { C, kabuk, gozler, masada, vurus, duman, oda, balik } = UCLEME(M);
  const SOS = [[0.8, 0.08, 0.1], [0.6, 0.04, 0.08], [0.95, 0.2, 0.2]], RENK = [[1, 0.36, 0.32], [1, 0.85, 0.42], [0.5, 0.88, 0.5], [0.44, 0.85, 1], [1, 0.48, 0.82]];
  const saat = (dk, tanik) => { hud('SAAT  08.0' + clamp(Math.floor(dk), 0, 5), '#ffd86b'); if (tanik) hud('TANIK  ' + tanik, '#ffffff'); };
  const pal = (kirli, p, t, o = {}) => person({ who: kirli ? 'palK' : 'pal', ...p, t, ...o });

  // --- 08.00 REVİR: kırk kişilik torba
  const doktor = (u, t) => {
    const p = glide(u, [[0, 55.5, 113.4, 'n'], [1.4, 54.45, 110.55, 'e'], [16.4, 54.45, 110.55, 'e'], [17.0, 55.5, 111.2, 's'], [18.2, 55.5, 113.6, 's']]);
    if (u < 18.2) pal(0, p, t, u > 16.2 ? { item: 'fis', ang: 0 } : {});
    person({ who: 'mahsul', x: 55.75, z: 110.5, dir: u < 17.6 ? 'w' : 's', t, item: u < 17.8 ? 'olcer' : 'kasik', ang: 0, lift: 0.05 });
    tell('Bir ceset torbası lazım.', p.x, p.z, 1.5, 3.3, u, C.pal); tell('Kim öldü?', 55.75, 110.5, 3.5, 4.7, u, C.mah, 1.36); tell('Daha kimse.', p.x, p.z, 4.9, 6.3, u, C.pal); tell('Kaç kişilik?', 55.75, 110.5, 6.5, 7.8, u, C.mah, 1.36);
    tell('Kırk.', p.x, p.z, 8.0, 9.1, u, C.pal); tell('...Kırk mı?', 55.75, 110.5, 9.3, 10.6, u, C.mah, 1.36); tell('Sıkıştırırız.', p.x, p.z, 10.8, 12.2, u, C.pal);
    tell('Helyum da var mı?', p.x, p.z, 12.5, 14.0, u, C.pal); tell('Acı çekmesinler diye mi?', 55.75, 110.5, 14.2, 15.9, u, C.mah, 1.36); tell('Uçsunlar diye.', p.x, p.z, 16.1, 17.6, u, C.pal);
  };
  // --- 08.01 BAR: çilek sosu (patlama u = 3)
  const PATLA = 3.0;
  const bar = (u, t, R) => {
    const kir = u > PATLA; masada('it_pasta', 104.35, 82.45, 0.78, { e: 0.25 });
    person({ who: kir ? 'palK' : 'pal', x: 103.5, z: 81.35, dir: 's', t, item: u < PATLA + 0.4 ? 'sos' : 'bicak', ang: u < PATLA + 0.4 ? -150 * ss(1.2, 1.8, u) : 8, lift: 0.22, shake: u > 2.0 && u < PATLA + 1.2 ? 0.02 : 0 });
    burst(u, PATLA, 103.3, 0.95, 81.6, 60, SOS, { v: 4.2, up: 2.6, size: 0.7, life: 1.2 }); R.punch = Math.max(R.punch, hit(u, PATLA, 5) * 0.08);
    if (kir) { const k = ss(PATLA, PATLA + 0.2, u); [[103.5, 82.32, 0.36, 0.504], [103.8, 82.74, 0.28, 0.507], [102.25, 82.35, 0.55, 0.034], [105.6, 82.15, 0.42, 0.034]].forEach(([x, z, r, y]) => vFlat('leke0', x - r * k, z - r * 0.7 * k, x + r * k, z + r * 0.7 * k, y, { alpha: true, a: 0.95, tint: [1, 0.8, 0.85] })); }   // ikisi masada, ikisi yerde
    tell('AAAH!', 103.5, 81.35, PATLA + 0.2, PATLA + 1.5, u, C.pal, 1.55);
  };
  // --- 08.03 KORİDOR: torba (sağdan sola)
  const torba = (u, t) => {
    const x = 81.6 - u * 2.05; if (u < -0.2 || x < 62) return;
    pal(1, { x: x - 1.05, z: 94.35, dir: 'w' }, t); person({ who: 'galen', x: x + 1.05, z: 94.35, dir: 'w', t, ph: 2 }); vShadow(x, 94.45, 0.7, 0.45); vBB('torba', x, 94.45, { y: 0.34 + Math.sin(t * 9) * 0.015, s: 1.55, e: 0.2 });
    tell('Çok şişirmişiz.', x - 1.05, 94.35, 1.6, 3.4, u, C.pal); tell('VİYK.', x, 94.45, 3.9, 4.9, u, '#d8d8e4', 1.2);
  };
  // --- 08.05 KAPI: kaptan girer (çığlık u = 8.2)
  const GIR = 8.2;
  const kapiOnu = (u, t, R, soz = 1) => {
    airlock('kapi', 25, 16, ss(6.2, 6.6, u) - ss(7.7, 8.0, u)); if (u > 6.1 && u < 8.05) yuz('px', 25.03, 25.97, 0, 1.36, 16.12, { tint: [0.02, 0.02, 0.04], e: 0 });
    const k = glide(u, [[0, 20.4, 17.9, 'e'], [2.0, 25.5, 17.9, 'e'], [6.5, 25.5, 17.9, 'n'], [7.4, 25.5, 15.7, 'n']]); if (u < 7.4) person({ who: 'kpt', x: k.x, z: k.z, dir: u > 2 && u < 6 ? 'e' : k.dir, t });
    person({ who: 'mahsul', x: 27.0, z: 17.85, dir: u < 8.2 ? 'w' : 'n', t, item: 'kasik', ang: 0, lift: 0.08 }); esya('sok', 27.75, 17.6, 0.62);
    const g = glide(u, [[6.0, 32.6, 18.6, 'w'], [7.7, 28.6, 18.3, 'w'], [8.3, 26.1, 18.1, 'w']]); if (u > 6.0) person({ who: 'guv', x: g.x, z: g.z, dir: u > 8.3 ? 'n' : 'w', t, item: 'cop', ang: 40, shake: u > 8.3 ? 0.03 : 0 });
    if (soz) { tell('Toplantı burada mı?', k.x, k.z, 2.1, 3.6, u, C.kpt); tell('Sizin için buradayım.', 27.0, 17.85, 3.7, 5.2, u, C.mah, 1.36); tell('...Sağ olun.', k.x, k.z, 5.3, 6.4, u, C.kpt); }
    tell('KAPTAN! GİRMEYİN!', g.x, g.z, 6.4, 8.0, u, C.guv, 1.5); tell('AAAAAH!', 25.5, 16.9, GIR, GIR + 1.4, u, C.kpt, 1.35); R.shake = Math.max(R.shake, hit(u, GIR, 3) * 0.04);
  };
  // Parti odası: davetliler, pasta, balonlar
  const DAVET = [['pembe', 22.8, 14.2, 'e'], ['bereli', 23.35, 13.1, 's'], ['hop', 28.0, 13.55, 'w'], ['mely', 23.2, 15.2, 'e'], ['c4', 28.45, 14.5, 'w'], ['c6', 24.35, 12.8, 's'], ['c7', 25.4, 12.7, 's'], ['galen', 27.5, 12.85, 's']];
  const SAPKA = (who, i, x, z, d) => { if (who !== 'bereli' && who !== 'galen') vBB('parti_' + d, x, z + 0.03, { y: 0.02, s: 1.12, tint: RENK[i % 5].map((v) => v * 1.5), e: 0.2 }); };
  const davetliler = (t, o = {}) => DAVET.forEach(([who, x, z, d], i) => { const zip = o.zip ? Math.abs(Math.sin(t * 9 + i)) * 0.1 : 0, D = o.dir || d; person({ who, x, z, dir: D, t, y: zip, hat: who === 'galen' ? null : 0, ...(who === 'pembe' && o.korna ? { item: 'duduk', ang: 90, lift: 0.3, thrust: -0.05 } : {}) }); SAPKA(who, i, x, z, D); });
  const suslu = (t, k = 1) => { yuz('flama', 23.1, 28.1, 0.55, 1.36, 12.04, { alpha: true, e: 0, tint: [0.62, 0.6, 0.58] }); [[21.9, 12.5], [22.6, 12.35], [23.0, 12.9], [28.2, 12.6], [28.7, 12.35], [29.3, 12.6]].forEach(([x, z], i) => vBB('balon' + i, x + Math.sin(t * 0.9 + i) * 0.05, z, { y: 0.36 + Math.sin(t * 1.3 + i * 2) * 0.05, s: 1.1 * k, e: 0.2 })); vBB('hediye1', 28.9, 13.2, { s: 0.9 }); vBB('hediye2', 27.35, 13.55, { s: 0.8 }); };
  const masa = () => masada('it_pasta', 26.5, 13.5, 0.8, { e: 0.2 });

  const SCENES = [
    // 1 — GÜVENLİK: bir cinayetin izinde
    { id: 'guv', dur: 34.2 + GERI, geri: 1, card: ['KORİDOR · 08.01', 'BİRİNCİ TANIK: GÜVENLİK'], shots: [
      [0, 'koridor', [[0, 74.6, 0.8, 93.4, 7.4, 29, -3], [3.0, 74.9, 0.84, 93.5, 6.4, 27, 0]]],
      [4.6, 'koridor', [[0, 75.0, 0.88, 93.5, 5.7, 25, 2], [9.0, 74.8, 0.88, 93.5, 5.3, 25, 0]]],
      [12.6, 'koridor', [[0, 74.2, 0.8, 93.7, 7.8, 28, 0], [7.4, 73.2, 0.84, 93.7, 7.0, 27, 0]]],
      [19.4, 'disKapi', [[0, 25.7, 0.84, 17.3, 6.2, 22, -3], [7.0, 25.7, 0.86, 17.3, 5.2, 20, 0]]],
      [28.6, 'disKapi', [[0, 26.2, 0.8, 17.5, 7.6, 24, 0], [5.6, 25.9, 0.84, 17.4, 6.4, 23, 0]]],
    ],
      draw(lt, t, R) {
        saat(lt < 12.6 ? 1 : lt < 19.4 ? 3 : lt < 28.6 ? 4 : 5, 'GÜVENLİK');
        if (lt < 19.4) {
          const g = { x: 74, z: 93.35 }; person({ who: 'guv', ...g, dir: lt < 2.6 ? 's' : lt < 11.2 ? 'e' : lt < 14 ? 'w' : lt < 18.4 ? 'e' : 's', t, item: lt > 13.6 && lt < 19 ? 'defter' : 'cop', ang: lt > 13.6 ? 4 : 30, lift: 0.03 });
          const p = glide(lt, [[4.7, 82.2, 93.5, 'w'], [6.5, 75.7, 93.45, 'w'], [10.2, 75.7, 93.45, 'w'], [10.8, 75.4, 94.5, 'w'], [13.4, 65.2, 94.5, 'w']]); if (lt > 4.6 && lt < 13.5) pal(1, p, t, { item: 'bicak', ang: 12, lift: 0.05 });
          torba(lt - 13.4, t);
          tell('Sessiz bir vardiya.', g.x, g.z, 0.6, 2.3, lt, C.guv); if (lt > 2.4 && lt < 4.2) { const k = ss(2.5, 2.6, lt); tell('AAAH!', 82, 93.4, 2.7, 4.0, lt, C.pal, 1.3); }
          tell('O ne?', g.x, g.z, 6.6, 7.7, lt, C.guv); tell('Çilek.', p.x, p.z, 7.9, 9.0, lt, C.pal); tell('...Çilek kim?', g.x, g.z, 9.2, 10.7, lt, C.guv, 1.44); tell('Kaptana söyleme.', p.x, p.z, 10.9, 12.5, lt, C.pal);
          tell('...Viyk mi dedi?', g.x, g.z, 18.0, 19.3, lt, C.guv);
        } else if (lt < 28.6) {
          airlock('kapi', 25, 16, 0); const kos = lt > 27.6, x = kos ? 26.35 + (lt - 27.6) * 5 : 26.35; person({ who: 'guv', x, z: 17.35, dir: kos ? 'e' : lt > 25.9 ? 's' : 'w', t, item: 'cop', ang: 26, shake: lt > 25.9 ? 0.02 : 0 });
          tell('Işığı kapat.', 25.5, 16.9, 19.8, 21.1, lt, C.pal, 1.3); tell('Kaptan girince, hep beraber.', 25.5, 16.9, 21.4, 23.3, lt, C.pal, 1.3); tell('Ne olduğunu anlamayacak.', 25.5, 16.9, 23.6, 25.5, lt, C.pal, 1.3);
          tell('KAPTANI ÖLDÜRECEKLER!', x, 17.35, 26.0, 28.2, lt, C.guv, 1.5);
        } else kapiOnu(lt - 28.6 + 4.1, t, R);
      } },

    // 2 — DOKTOR: erken gelmiş
    { id: 'dok', dur: 30.6 + GERI, geri: 1, card: ['REVİR · 08.00', 'İKİNCİ TANIK: DOKTOR'], shots: [
      [0, 'revir', [[0, 54.8, 0.78, 109.9, 7.4, 28, -3], [3.4, 55.0, 0.86, 110.1, 5.7, 25, 0]]],
      [7.9, 'revir', [[0, 55.1, 0.92, 110.2, 4.6, 23, 2], [4.4, 55.1, 0.92, 110.2, 4.2, 22, 0]]],
      [12.4, 'revir', [[0, 55.0, 0.86, 110.1, 5.6, 25, 0], [8.0, 55.2, 0.86, 110.1, 5.0, 24, 0]]],
      [20.6, 'disKapi', [[0, 25.6, 0.82, 17.4, 7.2, 24, 3], [6.0, 26.1, 0.86, 17.4, 5.8, 22, 0], [10.0, 26.0, 0.86, 17.4, 5.6, 22, 0]]],
    ],
      draw(lt, t, R) {
        saat(lt < 20.6 ? 0 : lt < 26.5 ? 4 : 5, 'DOKTOR');
        if (lt < 20.6) { doktor(lt, t); for (const x of [51.5, 52.6, 53.7]) esya('sandalye', x, 109.85, 1); tell('Erken gideyim. Yer tutarım.', 55.75, 110.5, 18.3, 20.3, lt, C.mah, 1.36); } else kapiOnu(lt - 20.6 + 0.4, t, R);
      } },

    // 3 — YAPAY ZEKÂ: kameralar
    { id: 'ai', dur: 27.4 + GERI, geri: 1, kamera: [[0, 'KAMERA 1 · KÖPRÜ'], [5.2, 'KAMERA 2 · BAR'], [9.8, 'KAMERA 3 · REVİR'], [14.6, 'KAMERA 4 · KORİDOR'], [18.4, 'KAMERA 5 · TOPLANTI ODASI'], [22.2, 'KAMERA 6 · KAPI']], card: ['BÜTÜN KAMERALAR · 08.00', 'ÜÇÜNCÜ TANIK: YAPAY ZEKÂ'],
      radio: [[2.9, 4.9, 'YAPAY ZEKÂ', 'Nedenini araştırıyorum.', C.ai], [7.4, 9.6, 'YAPAY ZEKÂ', 'Kırmızı sıvı. Bıçak. Palyaço.', C.ai], [12.6, 14.5, 'YAPAY ZEKÂ', 'Kurban sayısı: kırk.', C.ai], [16.4, 18.2, 'YAPAY ZEKÂ', 'Torba hâlâ canlı.', C.ai], [19.0, 22.0, 'YAPAY ZEKÂ', 'Karanlık. Kimse kıpırdamıyor. En güvenli oda.', C.ai], [22.5, 24.6, 'YAPAY ZEKÂ', 'Kaptanı oraya yönlendirdim.', C.ai]], shots: [
      [0, 'kopru', [[0, 79.0, 0.7, 72.2, 9.4, 38, 10], [5.2, 79.0, 0.7, 72.2, 8.8, 38, 8]]],
      [5.2, 'bar', [[0, 103.6, 0.6, 82.2, 8.2, 38, -10], [4.6, 103.6, 0.6, 82.2, 7.6, 38, -8]]],
      [9.8, 'revir', [[0, 54.9, 0.6, 110.4, 7.6, 38, 10], [4.8, 54.9, 0.6, 110.4, 7.0, 38, 8]]],
      [14.6, 'koridor', [[0, 74.6, 0.5, 94.0, 9.0, 36, -10], [4, 72.4, 0.5, 94.0, 8.6, 36, -8]]],
      [18.4, 'partiKor', [[0, 25.6, 0.5, 13.9, 9.6, 40, 8], [3.8, 25.6, 0.5, 13.9, 8.8, 40, 6]]],
      [22.2, 'disKapi', [[0, 26.4, 0.5, 17.8, 8.6, 32, -8], [5.4, 26.2, 0.6, 17.6, 7.6, 30, -6]]],
    ],
      draw(lt, t, R) {
        R.tint = [0.78, 1.02, 0.98]; const dk = lt < 5.2 ? 0 : lt < 9.8 ? 1 : lt < 14.6 ? 0 : lt < 18.4 ? 3 : lt < 22.2 ? 4 : 5; saat(dk); hud('TEHDİT  %' + [2, 31, 64, 78, 0, 0][[0, 5.2, 9.8, 14.6, 18.4, 22.2].findLastIndex((a) => lt >= a)], lt >= 18.4 ? '#7fe07f' : lt > 5.2 ? '#ff5a50' : '#7fe07f');
        if (lt < 5.2) { esya(`ai${Math.floor(t * 5) % 5}`, 77.4, 71.4, 1.15, { e: 0.5, y: 0.1 }); person({ who: 'kpt', x: 79.5, z: 72.55, dir: lt > 1 ? 'w' : 's', t }); tell('Bugün herkes benden kaçıyor.', 79.5, 72.55, 0.7, 2.8, lt, C.kpt); }
        else if (lt < 9.8) bar(lt - 5.2 + 1.6, t, R);
        else if (lt < 14.6) doktor(Math.min(12.45, lt - 9.8 + 7.8), t);   // sonraki replik kesimden hemen önce parlamasın
        else if (lt < 18.4) { person({ who: 'guv', x: 74, z: 93.35, dir: 'e', t, item: 'defter', ang: 4 }); torba(lt - 14.6 + 1.4, t); }
        else if (lt < 22.2) { R.amb = [0.12, 0.14, 0.2]; davetliler(t, { dir: 's' }); pal(1, { x: 25.1, z: 13.3, dir: 's' }, t, { item: 'bicak', ang: 6 }); masa(); DAVET.concat([['palK', 25.1, 13.3]]).forEach(([who, x, z], i) => { if (Math.sin(t * 1.7 + i * 2.3) > -0.93) gozler(who, x, z); }); }
        else kapiOnu(lt - 22.2 + 4.4, t, R, 0);
      } },

    // 4 — PALYAÇO: kırk yaş, kırk balon
    { id: 'pal', dur: 57.0, card: ['KORİDOR · 08.00', 'DÖRDÜNCÜ TANIK: PALYAÇO'], shots: [
      [0, 'yatak', [[0, 25.2, 0.8, 13.6, 6.6, 12, -3], [4.4, 26.4, 0.84, 13.4, 5.8, 11, 0]]],
      [4.4, 'bar', [[0, 103.7, 0.86, 81.9, 5.6, 25, 0], [2.2, 103.6, 0.95, 81.8, 4.4, 23, 0], [6.4, 103.6, 0.95, 81.8, 4.1, 23, 0]]],
      [10.8, 'parti', [[0, 25.6, 0.78, 13.8, 8.8, 31, -3], [6.8, 25.4, 0.84, 13.8, 6.6, 28, 0]]],
      [17.6, 'partiKor', [[0, 25.6, 0.8, 14.2, 7.4, 28, 0], [6.2, 25.6, 0.84, 14.6, 5.8, 25, 0]]],
      [24.4, 'parti', [[0, 25.5, 0.82, 14.0, 6.2, 27, 0], [0.6, 25.5, 0.76, 13.7, 8.8, 31, 0], [4.0, 25.6, 0.76, 13.8, 8.4, 30, 0]]],
      [30.6, 'parti', [[0, 25.4, 0.66, 14.3, 6.4, 30, 0], [9.0, 25.4, 0.7, 14.4, 5.4, 28, 0]]],
      [40.4, 'parti', [[0, 25.4, 0.88, 14.2, 5.6, 25, 0], [8.4, 25.4, 0.88, 14.2, 4.9, 24, 0]]],
      [49.4, 'parti', [[0, 25.7, 0.8, 13.8, 8.6, 30, 0], [7, 25.7, 0.82, 13.8, 7.8, 29, 0]]],
    ],
      draw(lt, t, R) {
        saat(lt < 4.4 ? 0 : lt < 10.8 ? 1 : lt < 17.6 ? 3 : lt < 22 ? 4 : 5, 'PALYAÇO');
        if (lt < 4.4) { R.amb = [0.3, 0.32, 0.42]; oda('duyY'); const x = lerp(23.6, 28.2, lt / 4.4); pal(0, { x, z: 12.8, dir: 'e' }, t, { item: 'pasta', ang: 0, lift: 0.1 }); tell('Kırk yaş. Kırk balon.', x, 12.8, 1.0, 3.2, lt, C.pal); return; }
        if (lt < 10.8) { const u = lt - 4.4; bar(u, t, R); tell('Azıcık çilek...', 103.5, 81.35, 0.5, 2.3, u, C.pal); tell('Yeni yıkatmıştım.', 103.5, 81.35, 4.7, 6.3, u, C.pal); return; }
        const isik = lt < 17.6 || lt >= 24.4, SUR = 24.4; suslu(t); masa(); if (!isik) R.amb = lt < 18.2 ? [0.2, 0.21, 0.28] : [0.15, 0.16, 0.23];
        const kz = 28.0, dz = 29.0, yatK = lt > dz + 0.1 && lt < 40.6, yatP = lt > kz + 0.1 && lt < 40.6;
        if (lt < 17.6) {                                      // hazırlık: torbadan balonlar çıkar
          davetliler(t, {}); esya('torbaA', 24.6, 15.0, 1.2); for (let i = 0; i < 9; i++) { const u = lt - 11.3 - i * 0.55; if (u > 0 && u < 4) vBB('balon' + i % 6, 24.75 + Math.sin(u * 2 + i) * 0.25 + (i % 3 - 1) * u * 0.35, 14.9 - u * 0.1, { y: 0.2 + u * 0.55, s: 1, e: 0.2 }); }
          pal(1, { x: 25.5, z: 14.75, dir: lt > 13.4 ? 'e' : 'w' }, t); tell('Kaptan gelmezse?', 28.0, 13.55, 11.6, 13.1, lt, C.hop); tell('Gelir. Kimse doğum gününde yalnız kalmaz.', 25.5, 14.75, 13.4, 16.6, lt, C.pal); return;
        }
        davetliler(t, { dir: isik && lt < 30 ? undefined : 's', zip: lt > SUR && lt < kz, korna: lt > SUR && lt < kz });
        const k = glide(lt, [[21.0, 25.5, 17.9, 'n'], [22.4, 25.5, 15.2, 'n'], [40.6, 25.5, 15.2, 's'], [41, 25.8, 14.9, 'w']]);
        airlock('kapi', 25, 16, ss(20.9, 21.3, lt) - ss(22.6, 22.9, lt) + ss(27.0, 27.3, lt));
        if (lt > 21.1) person({ who: 'kpt', x: k.x, z: yatK ? 15.25 : k.z, dir: lt < SUR + 0.4 ? 'n' : yatK ? 's' : lt < 40.8 ? 'n' : 'w', t, rot: yatK ? 1.5 : 0, y: yatK ? -0.26 : lt > SUR && lt < SUR + 1.6 ? Math.abs(Math.sin((lt - SUR) * 9)) * 0.12 : 0, item: lt > 42.6 && lt < 49.4 ? 'eldiven' : null, ang: 0, lift: 0.14, shake: lt > dz && lt < dz + 0.8 ? 0.06 : 0, white: lt > dz && lt < dz + 0.5 && Math.sin(t * 60) > 0 });
        if (lt > 23.0) hud('TEHDİT  YOK', '#7fe07f');
        const px = 24.2, pz = 14.6; pal(1, { x: px, z: pz, dir: lt < 24.4 ? 's' : lt < kz ? 'e' : yatP ? 's' : 'e' }, t, { rot: yatP ? -1.5 : 0, y: yatP ? -0.24 : 0, shake: lt > kz && lt < kz + 0.9 ? 0.07 : 0, item: lt > 41 && lt < 42.6 ? 'eldiven' : lt > 52.8 ? 'sos' : null, ang: 0, lift: 0.14, white: lt > kz && lt < kz + 0.6 && Math.sin(t * 50) > 0 });
        if (lt > SUR) for (let i = 0; i < 70; i++) { const u = lt - SUR - hash(i, 1) * 0.4; if (u > 0 && u < 6) vBB('px', 21.2 + hash(i, 2) * 8.8 + Math.sin(u * 3 + i) * 0.15, 12.6 + hash(i, 3) * 3.0, { y: Math.max(0.04, 1.9 + hash(i, 5) - u * (0.45 + hash(i, 4) * 0.35)), s: 0.55, tint: RENK[i % 5], e: 0.5, a: 1 - ss(5, 6, u), alpha: true }); }
        R.flash = hit(lt, SUR, 4) * 0.35 + hit(lt, dz, 7) * 0.3; R.punch = hit(lt, SUR, 4) * 0.08;
        if (lt > 27.1) { const g = glide(lt, [[27.1, 25.5, 17.6, 'n'], [27.5, 25.4, 15.6, 'n'], [27.95, 23.5, 15.3, 'w'], [50.4, 23.5, 15.3, 'e']]); person({ who: 'guv', x: g.x, z: g.z, dir: lt < 27.9 ? 'n' : 'e', t, item: lt > 49.4 ? 'defter' : 'cop', ang: lt > 49.4 ? 4 : 66 }); tell('KIMILDAMA!', g.x, g.z, 27.2, 28.6, lt, C.guv);
          const m = glide(lt, [[27.5, 25.5, 17.9, 'n'], [28.2, 25.6, 15.6, 'n'], [28.7, 26.9, 15.35, 'w']]); if (lt > 27.5) person({ who: 'mahsul', x: m.x, z: m.z, dir: lt > 28.6 ? 'w' : 'n', t, item: 'kasik', ang: 0, lift: 0.08, thrust: 0.2 * hit(lt, dz, 3) }); tell('HAZIR!', m.x, m.z, 28.7, 29.7, lt, C.mah);
          tell('Peki Çilek kim?', g.x, g.z, 50.4, 52.6, lt, C.guv, 1.5); }
        for (const [a, x, z] of [[kz, 24.0, 14.75], [dz, 25.9, 15.2]]) { if (lt > a && lt < a + 0.7) vBB('fx_sparks' + Math.floor(t * 14) % 8, x, z, { y: 0.4, s: 0.9, e: 1, alpha: true }); burst(lt, a, x, 0.6, z, 18, SPARK, { v: 3.2, life: 0.8 }); }
        // sessizlikte sönen tek balon
        if (lt > 31.2 && lt < 34.4) { const u = lt - 31.2; vBB('balon0', 27.2 + Math.sin(u * 7) * 1.1 - u * 0.4, 14.3, { y: 0.8 + Math.abs(Math.sin(u * 5)) * 0.7, s: 0.9 * (1 - u / 3.6), rot: u * 9, e: 0.3 }); }
        tell('Işığı kapat.', px, pz, 16.8, 17.9, lt, C.pal); tell('Kaptan girince, hep beraber.', px, pz, 17.95, 19.65, lt, C.pal); tell('Ne olduğunu anlamayacak.', px, pz, 19.7, 21.3, lt, C.pal);
        tell('...Burada da kimse yok.', k.x, k.z, 22.3, 24.2, lt, C.kpt); tell('SÜRPRİZ!', 25.5, 13.2, SUR + 0.1, SUR + 1.9, lt, '#ffffff', 1.7); tell('AAAAAH!', k.x, k.z, SUR + 0.3, SUR + 1.8, lt, C.kpt, 1.36);
        tell('...İyi ki doğdunuz.', 24.2, 14.9, 34.6, 36.3, lt, C.pal, 0.85); tell('Doğum günüm yarın.', 25.9, 15.3, 36.6, 38.4, lt, C.kpt, 0.85); tell('O zaman sürpriz oldu.', 24.2, 14.9, 38.7, 40.6, lt, C.pal, 0.85);
        tell('Yalıtkan eldiven.', k.x, k.z, 42.8, 44.4, lt, C.kpt); tell('Ne işime yarayacak?', k.x, k.z, 44.7, 46.4, lt, C.kpt); tell('Belli olmaz.', px, pz, 46.8, 48.6, lt, C.pal);
        tell('Çilek.', px, pz, 53.0, 54.3, lt, C.pal); tell('...Tutuklusun.', 23.5, 15.3, 54.7, 56.5, lt, C.guv, 1.5);
      } },

    // 5 — YATAKHANE: ilk filmdeki an
    { id: 'kabuk', dur: 11.6, card: ['YATAKHANE · 08.09', 'KİMSENİN GÖRMEDİĞİ'], radio: [[9.2, 11.4, 'HOPARLÖR', 'Kargoda balık var. Tekrar ediyorum. Balık.', '#ffb23a']], shots: [
      [0, 'yatak', [[0, 28.1, 0.7, 14.9, 6.8, 27, 0], [3.6, 28.1, 0.66, 14.9, 5.8, 26, 0], [11.6, 28.05, 0.66, 14.9, 5.3, 26, 0]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.3, 0.32, 0.42]; hud('SAAT  08.09', '#ffd86b'); oda('duyY'); kabuk(27.7, 15.5); airlock('kapi', 28, 13, 1);
        const q = glide(lt, [[0, 28.5, 12.6, 's'], [1.4, 28.5, 14.35, 's']]); pal(1, { x: q.x, z: q.z, dir: lt > 3.4 ? 'w' : 's' }, t, { shake: lt > 6.8 ? 0.012 : 0 });
        if (lt > 5.6) for (let i = 0; i < 2; i++) { const u = ((lt - 5.6) * 0.8 + i * 0.5) % 1; vBB('px', 28.36 - u * 0.05, 14.45, { y: 0.98 - u * 0.5, s: 0.3, tint: [0.6, 0.85, 1.3], e: 0.4, a: 1 - u, alpha: true }); }
        tell('Pastadan kimse yemedi.', 28.5, 14.35, 1.0, 3.1, lt, C.pal); tell('Ne güzel bırakmış.', 28.5, 14.35, 4.4, 6.4, lt, C.pal); tell('Usta işi.', 28.5, 14.35, 7.0, 8.8, lt, C.pal);
        R.shake = hit(lt, 9.0, 2) * 0.05;
      } },
    { id: 'son', dur: 9.9 - 2 * 0.05, card: ['', ''], shots: [[0, 'yatak', [[0, 28, 0.8, 14.8, 5, 25, 0]]]], draw(lt, t, R) { R.kara = 1; } },
  ];
  { const k = SCENES.at(-1); k.dur = DUR - SCENES.slice(0, -1).reduce((a, s) => a + s.dur, 0); }
  let sar = 0;                                                // 0: normal, >0: geri sarma ilerlemesi
  const film = M.bitir(SCENES, { kapak: 0, nota: BES_SES, kart: ({ t, g, u, W, H, txt }) => {
    const s = SCENES.findLast((q) => t >= q.t0) || SCENES[0], lt = t - s.t0;
    if (s.kamera) {                                           // güvenlik kamerası çerçevesi
      const ad = s.kamera.findLast(([a]) => lt >= a), kes = lt - ad[0]; g.globalAlpha = 0.16; g.fillStyle = '#041412'; for (let y = 0; y < H; y += 4 * u) g.fillRect(0, y, W, 1.6 * u);
      g.globalAlpha = 0.85; g.strokeStyle = '#c8fff0'; g.lineWidth = 2 * u; for (const [x, y, a, b] of [[40, 76, 1, 1], [1240, 76, -1, 1], [40, 644, 1, -1], [1240, 644, -1, -1]]) { const X = x > 600 ? W - (1280 - x) * u : x * u; g.beginPath(); g.moveTo(X + 34 * u * a, y * u); g.lineTo(X, y * u); g.lineTo(X, (y + 34 * b) * u); g.stroke(); }
      g.globalAlpha = 1; const ust = lt < 3 && kes === lt ? 0.27 : 0.15; txt(ad[1], 0.05, ust, 18, '#c8fff0', 700, 'left'); if (Math.floor(t * 2) % 2) { g.fillStyle = '#ff4a3a'; g.beginPath(); g.arc(W * 0.04, H * ust, 6 * u, 0, 7); g.fill(); }
      if (kes < 0.16) { for (let i = 0; i < 60; i++) { g.globalAlpha = 0.6; g.fillStyle = i % 2 ? '#c8fff0' : '#0a1816'; g.fillRect(hash(i, t) * W, hash(i, t + 1) * H, hash(i, 3) * 260 * u, 5 * u); } g.globalAlpha = 1; }
    }
    if (sar > 0) {                                            // geri sarma
      g.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const y = ((hash(i, Math.floor(sar * 40)) * 1.2) % 1) * H; g.fillStyle = i % 2 ? '#e8f4ff' : '#0a0a14'; g.fillRect(0, y, W, (2 + hash(i, 2) * 7) * u); } g.globalAlpha = 1; txt('◄◄', 0.5, 0.47, 84, '#ffffff', 900); txt('08.00', 0.5, 0.6, 32, '#ffd86b', 900);
    }
    if (s.id === 'son') {
      g.fillStyle = '#07070d'; g.globalAlpha = 1; g.fillRect(0, 0, W, H); const d = lt, e = 1 - ss(s.dur - 1.0, s.dur - 0.2, d);
      txt('AYNI BEŞ DAKİKA', 0.5, 0.22, 52, '#ffffff', 900, 'center', ss(0.3, 0.9, d) * e); txt('OLAY TUTANAĞI', 0.5, 0.36, 18, '#ffd86b', 700, 'center', ss(1.2, 1.6, d) * e);
      [['Ölü', 'Yok'], ['Kırk kurban', 'Balon'], ['Kaptanın yaşı', 'Otuz dokuz'], ['Pasta', 'Yenmedi'], ['Çilek', 'Gözaltında']].forEach(([a, b], i) => { const k = ss(1.9 + i * 0.8, 2.2 + i * 0.8, d) * e, y = 0.45 + i * 0.075; txt(a, 0.485, y, 20, '#a8acb8', 700, 'right', k); txt(b, 0.515, y, 20, i === 4 ? '#ffd86b' : '#ffffff', 700, 'left', k); });
    }
  } });
  // Geri sarma: tanığın sahnesi 1,3 saniyede sondan başa oynar
  const kaynak = (t) => { const s = SCENES.findLast((q) => t >= q.t0) || SCENES[0], son = s.t0 + s.dur - GERI; if (!s.geri || t < son) { sar = 0; return t; } sar = clamp((t - son) / GERI, 0.001, 1); return s.t0 + 0.4 + (s.dur - GERI - 0.5) * (1 - sar); };
  return { ...film, kapak: SCENES[3].t0 + 25.6, render: (t) => film.render(kaynak(t)), overlay: (t) => film.overlay(kaynak(t)), SCENES };
};
