'use strict';
/* Sorgu (deneme): tek oda, tek lamba, iki kişi. Motorun yönlü ışıklarını (src/film25/motor.js, isik: true) gösterir:
   tepeden konik lamba ve havadaki sütunu, masa lambasının yüzün yarısına vuran ışığı, arkadan gelen kenar ışığı, duvara düşen gölge, siren.
   Kamera odanın çevresinde dolaşır; aynı oda, kameranın durduğu yandaki duvar kaldırılmış üç set olarak kurulur. Karakterin yönü kameraya göre seçilir. */
const FILM = async () => {
  const DUR = 17, MX = 25.5, PZ = 13.45, GZ = 15.75;            // masanın ortası, palyaço, güvenlik
  const TAM = ['###########', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '#.........#', '###########'];
  const oda = (rows, o = {}) => ({ rgn: [14, 38, 4, 26], tavan: true, empty: true, kis: 1, hale: 0.5, build: { x: 20, z: 10, floor: 's12', core: [0, 0, 0, 0, 's12'], props: [], rows }, table: [[25, 14, 'tb_reinf_0']], boost: [], ...o });
  const SETS = { on: oda(TAM, { cut: 17 }), arka: oda(TAM.map((r, i) => (i ? r : ' '.repeat(11)))), yan: oda(TAM.map((r, i) => r.slice(0, 10) + ' ')) };
  const ITEMS = { ...UC_ITEMS };
  const M = await MOTOR25({ assets: SR_ASSETS, SETS, ITEMS, dur: DUR, isik: true });
  if (!M) return null;
  const { lerp, ss, vBB, vFlat, vShadow, vGlow, tell, person } = M, C = { pal: '#ff9ad8', guv: '#ff6a5a' };

  // Kameranın durduğu yere göre kim nereye bakıyor görünür: on (güneyden), arka (kuzeyden), yan (doğudan)
  const YON = { on: ['s', 'n'], arka: ['n', 's'], yan: ['w', 'e'] };
  const sahne = (yer, lt, t, o = {}) => {
    const [pd, gd] = YON[yer]; vShadow(MX, PZ, 0.4, 0.55);
    if (yer === 'on') vBB('sandalye', MX, PZ - 0.06, { s: 1.02, e: 0.1 });
    if (!o.pyok) person({ who: 'pal', x: MX + (o.titre ? Math.sin(t * 41) * 0.006 : 0), z: PZ, dir: pd, t, e: 0.1, noShadow: true }); 
    if (!o.yalniz) person({ who: 'guv', x: MX + (o.gx || 0), z: GZ, dir: gd, t, e: 0.1, item: yer === 'on' ? null : 'defter', ang: 4 });
    if (!o.lyok) vBB('lamba', MX - 0.36, 14.35, { y: 0.503, s: 0.62, e: 0.12, tint: o.sonuk ? [0.12, 0.13, 0.16] : undefined, flip: yer === 'arka' }); vFlat('it_kagit', MX - 0.05, 14.35, MX + 0.45, 14.85, 0.506, { e: 0.06 });
  };
  const duman = (x, y, z, t) => { for (let i = 0; i < 4; i++) { const u = (t * 0.13 + i / 4) % 1; vBB('fx_smoke' + i, x + Math.sin(u * 5 + i * 2) * 0.12, z, { y: y + u * 0.9, s: 0.25 + u * 0.6, a: 0.16 * Math.sin(u * Math.PI), alpha: true, tint: [0.75, 0.78, 0.9] }); } };

  const TEPE = (k = 1, o = {}) => ({ p: [MX, 2.75, 13.95], hedef: [MX, 0, 13.85], aci: 33, yum: 0.5, renk: '#ffd9a0', guc: 2.7 * k, r: 7, golge: 1, huzme: 1.35 * k, ...o });
  const SCENES = [
    { id: 'sorgu', dur: 17, sert: true, card: ['GÜVENLİK · 03.10', 'SORGU'], shots: [
      [0, 'on', [[0, MX, 0.98, 13.9, 9.6, 9, 0], [3.4, MX, 0.94, 13.9, 7.8, 8, 0]]],
      [3.4, 'on', [[0, MX + 0.16, 0.92, 14.0, 5.4, 6, 13], [3.1, MX + 0.12, 0.94, 14.0, 4.9, 6, 11]]],
      [6.5, 'on', [[0, MX, 0.96, 13.45, 2.7, 4, -14], [4.0, MX, 0.98, 13.45, 2.15, 4, -10]]],
      [10.5, 'arka', [[0, MX - 0.05, 0.98, 15.75, 2.35, -9, 176], [2.7, MX - 0.05, 1.02, 15.75, 2.0, -10, 178]]],
      [13.2, 'yan', [[0, MX, 0.86, 14.6, 7.0, 5, 90], [3.8, MX, 0.86, 14.6, 5.9, 5, 90]]],
    ],
      draw(lt, t, R) {
        R.amb = [0.045, 0.054, 0.085]; R.harita = 0; R.oz = 0.16; const I = R.isik, titrek = lt < 1.5 ? (lt < 0.9 ? 0 : Math.floor(lt * 16) % 3 ? 1 : 0.15) : 1, yerler = lt < 6.5 || (lt >= 6.5 && lt < 10.5) ? 'on' : lt < 13.2 ? 'arka' : 'yan', gic = lt > 8.9 && lt < 10.4;
        const alarm = ss(14.6, 14.9, lt) * (0.62 + 0.38 * Math.sin((lt - 14.6) * 5.2));
        if (yerler === 'on' && lt < 3.4) { sahne('on', lt, t, { yalniz: true, sonuk: lt < 0.9 }); I.push(TEPE(titrek)); }
        else if (yerler === 'on' && lt < 6.5) {                  // omuz üstü: öndeki güvenlik yalnız siluet
          sahne('on', lt, t, { gx: -0.3 }); I.push(TEPE(1, { huzme: 1 }), { p: [MX - 2.4, 1.5, 12.6], hedef: [MX, 0.8, 15], aci: 50, renk: '#5f86d8', guc: 5, r: 7 });
        } else if (yerler === 'on') {                            // yakın plan: yüzün bir yanı masa lambası, öbür yanı soğuk karanlık
          sahne('on', lt, t, { yalniz: true, titre: true, lyok: true }); I.push({ p: [MX - 1.15, 1.25, 14.05], hedef: [MX, 0.95, PZ], aci: 48, renk: '#ffc98a', guc: 2.6, r: 5, golge: 1 }, { p: [MX + 1.5, 1.5, 12.5], hedef: [MX, 0.9, PZ], aci: 50, renk: '#4a78e0', guc: 2.0, r: 4 });
        } else if (yerler === 'arka') {                          // alttan bakan kamera: lambanın ışığı yüze aşağıdan vurur, gölgesi arka duvara büyür
          sahne('arka', lt, t, { pyok: true, lyok: true }); I.push({ p: [MX + 0.8, 0.5, 14.95], hedef: [MX, 1.05, GZ], aci: 58, renk: '#ffb870', guc: 2.6, r: 6, golge: 1 }, { p: [MX - 1.8, 2.2, 17], hedef: [MX, 1, GZ], aci: 45, renk: '#5f86d8', guc: 1.6, r: 5 }); duman(MX + 0.5, 0.9, 16.2, t);
        } else {                                                 // yandan: iki siluet, aralarında tek ışık; siren odayı kırmızıya boyar
          sahne('yan', lt, t); I.push(TEPE(1 - 0.55 * alarm, { aci: 30, huzme: 1.15 }), { p: [22.6, 1.9, 17.2], hedef: [MX, 0.8, GZ], aci: 40, renk: '#6f98f0', guc: 3.4, r: 7 }, { p: [21.4, 1.35, 12.2], hedef: [MX, 0.7, 15], aci: 60, renk: '#ff2a1c', guc: 5.2 * alarm, r: 9, golge: 1, huzme: 0.3 * alarm });
        }
        if (gic) R.punch = 0.012;
        tell('Baştan anlat.', MX - 0.3, GZ, 4.0, 5.9, lt, C.guv, 1.5); tell('Reaktör patlayacak.', MX, PZ, 7.0, 8.8, lt, C.pal, 1.34); tell('...Ayakkabım.', MX, PZ, 9.2, 10.4, lt, C.pal, 1.34); tell('Espri mi bu?', MX, GZ, 11.2, 12.9, lt, C.guv, 1.45); tell('Keşke.', MX, PZ, 14.9, 16.3, lt, C.pal, 1.5);
      } },
  ];
  return M.bitir(SCENES, { kapak: 8, nota: SR_SES });
};
