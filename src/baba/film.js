'use strict';
/* Baba: morg sahnesi. Don (Güvenlik Şefi) oğlunun naaşını bir iyilik borcu olan Galen'e getirir; torbada Beepsky vardır ve kimse buna gülmez.
   Aslına uygun kurulur: asansör ışığı, sedye, tepeden vuran lamba (gözler gölgede), kısık konuşma, son replik ve karanlık.
   Işıklar: src/film25/motor.js (isik: true). Tek set; sedye her zaman kamerayla Don'un arasındadır. */
const FILM = async () => {
  const DUR = 38.5, CX = 26, SZ = 16.1, DZ = 15.35, GX = 27.35;      // odanın ekseni, sedye, Don, Galen
  const SETS = { morg: { rgn: [14, 38, 3, 27], tavan: true, empty: true, kis: 1, hale: 0.6, cut: 20, table: [], boost: [],
    build: { x: 20, z: 7, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows: ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#####DD#####', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'] } } };
  const M = await MOTOR25({ assets: BB_ASSETS, SETS, ITEMS: UC_ITEMS, dur: DUR, isik: true });
  if (!M) return null;
  const { lerp, ss, hash, vBB, vGlow, vShadow, tell, person, glide, yuz, esya } = M, C = { don: '#f0c27a', gal: '#e8e4d8' };

  const sedye = (x, z, n) => { vShadow(x, z, 0.62, 0.6); vBB('sedye', x, z, { s: 1.02, e: 0.1 }); vBB(n, x + 0.06, z + 0.03, { s: 0.86, y: n === 'torba' ? 0.31 : 0.29, e: 0.1 }); };
  const sigara = (x, z, t, yan) => { for (let i = 0; i < 6; i++) { const u = (t * 0.16 + i / 6) % 1; vBB('fx_smoke' + i % 4, x + yan * 0.2 + Math.sin(u * 5 + i * 1.7) * 0.08, z + 0.04, { y: 0.92 + u * 0.95, s: 0.1 + u * 0.42, a: 0.26 * Math.sin(u * Math.PI), alpha: true, tint: [0.8, 0.82, 0.9] }); } };
  const dekor = (k) => {
    [[21.6, 1], [22.55, 2], [23.5, 1], [28.5, 4], [29.45, 1], [30.4, 2]].forEach(([x, i]) => esya('cekmece' + i, x, 13.12, 1.12));
    // İki karoluk camlı kapı: çerçeve opak (gölgesi düşer), cam alfa geçişinde
    const i = Math.round(k * 7); yuz('bkapi' + i, 25, 27, 0, 1.38, 12.85); if (i < 6) yuz('bcam' + i, 25, 27, 0, 1.38, 12.84, { alpha: true });
  };
  const LAMBA = (guc, o = {}) => ({ p: [CX, 2.9, 15.75], hedef: [CX, 0, 15.95], aci: 34, yum: 0.55, renk: '#ffcf8c', guc, r: 7.5, golge: 1, huzme: 0.42 * guc, ...o });
  const KORIDOR = (k) => ({ p: [CX, 1.75, 7.6], hedef: [CX, 0.35, 15], aci: 34, yum: 0.3, renk: '#a9c4f2', guc: 6 * k, r: 14, golge: 1, huzme: 0.42 * k });

  const SCENES = [
    { id: 'morg', dur: DUR, sert: true, card: ['MORG · 23.40', 'BABA'], shots: [
      [0, 'morg', [[0, CX, 1.0, 14.6, 10.6, 8, 0], [9.6, CX, 0.92, 15.2, 7.4, 6, 0]]],
      [9.6, 'morg', [[0, CX + 0.62, 0.92, 15.6, 5.2, 5, -20], [5.4, CX + 0.62, 0.94, 15.6, 4.6, 5, -15]]],
      [15, 'morg', [[0, CX, 0.98, DZ, 3.1, 3, 9], [7.2, CX, 1.02, DZ, 2.35, 3, 6]]],
      [22.2, 'morg', [[0, CX + 0.42, 0.8, SZ, 4, 9, 14], [3.4, CX + 0.36, 0.78, SZ, 3.5, 9, 10]]],
      [25.6, 'morg', [[0, CX, 0.98, DZ, 2.8, -11, 0], [2.6, CX, 1, DZ, 2.6, -11, 0]]],
      [28.2, 'morg', [[0, CX + 0.12, 0.6, SZ, 3.1, 17, 0], [3.4, CX + 0.18, 0.66, SZ, 2.2, 17, 0]]],
      [31.6, 'morg', [[0, CX, 1, DZ, 2.5, -11, 0], [6.9, CX, 1.06, DZ, 1.8, -11, 0]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.03, 0.034, 0.05]; R.harita = 0; R.oz = 0.14; const I = R.isik;
        const cek = lt < 9.6 ? 0 : lt < 15 ? 1 : lt < 22.2 ? 2 : lt < 25.6 ? 3 : lt < 28.2 ? 4 : lt < 31.6 ? 5 : 6;
        const kapi = ss(2.3, 3.1, lt) * (1 - ss(12.2, 13, lt)), son = 1 - ss(36.4, 38, lt);
        const yol = (dx, dz, g = 0) => glide(lt, [[3.7 + g, CX + dx, 10.4 + dz, 's'], [8.1 + g, CX + dx, SZ + dz, 's']]);
        // Beepsky'nin gözü: görüldüğünde zayıfça yanar, son replikte söner
        const nabiz = lt > 29.4 && lt < 35.3 ? Math.pow(Math.max(0, Math.sin((lt - 29.4) * 2.66)), 2) * (1 - ss(33.5, 35.3, lt) * 0.55) : 0;
        dekor(kapi);
        // Önce iki güvenlik memuru sedyeyi getirir, Don arkalarından yürür; sonra memurlar kapıya çekilir
        const s = yol(0, 0), acik = lt > 25.2;
        if (cek !== 2 && cek !== 4 && cek !== 6) sedye(s.x, s.z, acik ? (nabiz > 0.35 ? 'acikY' : 'acikS') : 'torba');
        const don = glide(lt, [[4.2, CX, 9.1, 's'], [9, CX, DZ, 's']]);
        if (cek !== 5) person({ who: 'baba', x: don.x + (lt > 34 ? Math.sin(t * 37) * 0.004 : 0), z: don.z, dir: 's', t, e: 0.1 });
        for (const y of [-1, 1]) { const a = lt < 8.6 ? { x: s.x + y * 0.86, z: s.z - 0.1, dir: 's' } : glide(lt, [[8.6, CX + y * 0.86, SZ - 0.1, 's'], [9.5, CX + y * 1.75, 13.75, 's']]); if (cek < 2) person({ who: y < 0 ? 'memur1' : 'memur2', ...a, dir: 's', t, e: 0.1 }); }
        const g = glide(lt, [[8.4, 28.6, 15.6, 'w'], [9.4, GX, 15.7, 'w']]), uzan = ss(22.7, 23.3, lt) * (1 - ss(25, 25.6, lt));
        if (cek !== 2 && cek !== 4 && cek !== 6) { person({ who: 'galen', x: g.x - 0.14 * uzan, z: g.z, dir: 'w', t, e: 0.1 }); if (cek !== 5) sigara(g.x, g.z, t, -1); }

        const yan = lt < 0.7 ? 0 : lt < 1.3 ? (Math.floor(lt * 18) % 3 ? 1 : 0.2) : 1;
        if (cek === 0) I.push(LAMBA(2.3 * yan), KORIDOR(ss(2.3, 3.2, lt)), { p: [29.8, 1.7, 18], hedef: [28.4, 0.8, 15.6], aci: 40, renk: '#6f8fd0', guc: 1.3, r: 5 });
        else if (cek === 1) I.push(LAMBA(2.3, { p: [CX + 0.3, 2.9, 15.7], hedef: [CX + 0.3, 0, 15.8], aci: 36 }), KORIDOR(0.8 * kapi), { p: [CX + 3.4, 1.7, 13.8], hedef: [CX + 1, 0.9, 15.7], aci: 40, renk: '#7fa0e8', guc: 3.6, r: 6 });
        // Yakın planlar: ışık tepeden ve biraz arkadan; alın, burun ve omuzlar aydınlık, gözler karanlık. Bir yandan soğuk kenar ışığı
        else if (cek === 2) I.push({ p: [CX - 0.7, 2.35, 16.15], hedef: [CX, 0.9, DZ], aci: 40, yum: 0.6, renk: '#ffc27a', guc: 2.6, r: 6, golge: 1, huzme: 0.4 }, { p: [CX + 1.7, 1.6, 14.3], hedef: [CX, 1, DZ], aci: 40, renk: '#5f80c8', guc: 2.6, r: 5 });
        else if (cek === 3) I.push(LAMBA(2.6), { p: [CX + 3, 1.6, 14], hedef: [CX + 1, 0.9, 15.7], aci: 40, renk: '#7fa0e8', guc: 3, r: 6 });
        else if (cek === 5) I.push(LAMBA(2.7, { huzme: 0.3 }), { p: [CX - 0.9, 1.9, SZ + 1.3], hedef: [CX + 0.1, 0.6, SZ], aci: 26, yum: 0.7, renk: '#ffd29a', guc: 2.3, r: 5, golge: 1 }, { p: [CX + 0.2, 0.75, SZ + 0.4], renk: '#ff2a1a', guc: 0.45 * nabiz, r: 1.4 });
        else {                                                 // torbanın gözünden Don; torbadan yüzüne vuran kırmızı, sözüyle birlikte söner
          const k = cek === 4 ? 1 : son;
          I.push({ p: [CX - 0.7, 2.45, 16.1], hedef: [CX, 0.95, DZ], aci: 38, yum: 0.6, renk: '#ffc27a', guc: 2.5 * k, r: 6, golge: 1, huzme: 0.45 * k }, { p: [CX + 1.7, 1.7, 14.3], hedef: [CX, 1.05, DZ], aci: 40, renk: '#5f80c8', guc: 2.6 * k, r: 5 }, { p: [CX + 0.15, 0.55, SZ - 0.05], hedef: [CX, 1.1, DZ], aci: 60, renk: '#ff2a1a', guc: 1.5 * nabiz, r: 3 });
          R.kara = 1 - (cek === 4 ? 1 : 1 - ss(37.2, 38.1, lt));
        }
        if (lt > 29.9 && lt < 30.4) vBB('fx_sparks' + Math.min(7, Math.floor((lt - 29.9) * 16)), CX + 0.22, SZ + 0.08, { y: 0.62, s: 0.42, e: 0.9, alpha: true });

        const DY = 1.52;
        tell('Dostum... Bana o iyiliği yapmaya hazır mısın?', CX, DZ, 10, 12.4, lt, C.don, DY); tell('Evet. Ne yapmamı istersiniz?', GX, 15.7, 12.8, 14.7, lt, C.gal, DY);
        tell('Bütün gücünü, bütün hünerini kullan.', CX, DZ, 15.7, 18.2, lt, C.don, DY); tell('Annesinin onu böyle görmesini istemiyorum.', CX, DZ, 19, 21.8, lt, C.don, DY);
        tell('Bak...', CX, DZ, 32.2, 33.4, lt, C.don, DY); tell('Oğluma ne yapmışlar.', CX, DZ, 34, 37, lt, C.don, DY);
      } },
  ];
  return M.bitir(SCENES, { kapak: 20.4, nota: BB_SES });
};
