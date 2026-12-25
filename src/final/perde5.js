'use strict';
/* 5. Perde: Son Kopya (veda, 3 dakika 50 saniye). Makine kopyaları reddeder; Joseph içeri girer, kopyalar dağılır, siyah atkı beşinci çiviye asılır.
   Işığın içinde Joseph kekelemez ve titremez. Sonu bilerek belirsiz: son kare yine duvardaki delikten görünür. */
{
  SETS.isik = mkSet(['']);
  const S5 = { asi: '#ffd9a0', bar: '#d9c2ff', mah: '#ffb27a', dok: '#dfe6f2', rah: '#e8d9a8' }, KIZIL = [.2, .1, .12], sum = (L, f) => L.reduce((a, v) => a + f(v), 0), A = (K, n, x, z, dir, o = {}) => K.actor(n, x, z, dir, { sc: 1, ...o });
  const say = (K, n) => K.hud.push(['KOPYA ' + n, '#ff5a4e']), makineDer = (K, s, a, b, t, col = '#ff5a4e') => K.tell(s, 5.55, 1.8, a, b, t, col, 2);
  const beyaz = (K, a, z = 4.6, c = [1, .985, .96]) => { if (a > 0) K.face('white', -30, 60, -8, 12, z, { tint: c.map((v) => v * 2.2), e: 1, a: clamp(a) }, 1); };   // kameranın önündeki ışık perdesi
  const cekirdek = (K, n, d, x, z, o = {}) => { K.bb(`${n}_${d}0`, x, z, { e: .16, ...o }, o.a != null ? 1 : 0); if (o.sc != null) K.bb(`sc${Math.round(clamp(o.sc) * 8)}_${d}`, x, z + .004, { e: .16, ...o }, o.a != null ? 1 : 0); };
  /* kum gibi dağılma: baştan aşağı silinir, taneler düşer, yerde oyunun kül yığını kalır. atki: 1 ise atkısı yere düşer */
  function kum(K, n, x, z, dir, d, o = {}) {                                   // d: dağılma başlayalı geçen süre
    const L = o.sure || 1.8, u = clamp(d / L), sd = Math.round(x * 7 + z * 3); if (d <= 0) { A(K, n, x, z, dir, o); return; }
    const cut = Math.min(31, Math.floor(3 + u * 29)); if (u < 1) { K.shadow(x, z, .36 * (1 - u * .4)); K.bb(`${n}_${dir}0`, x, z, { cut, e: .16 }); if (o.sc !== null && !(o.atki && u > .3)) K.bb(`sc${Math.round((o.sc ?? 1) * 8)}_${dir}`, x, z + .004, { cut, e: .16 }); }
    for (let i = 0; i < 34; i++) { const a = hash(i, sd) * .92 * L, k = d - a; if (k < 0 || k > .9) continue; const y0 = (1 - (3 + a / L * 29) / 32) * YS, X = x + (hash(i, sd + 1) - .5) * .5 + k * (.12 + hash(i, sd + 2) * .3), y = y0 - 1.7 * k * k + .06 * Math.sin(k * 9 + i); if (y > .02) K.bit(X, y, z + .03, .014 + hash(i, sd + 3) * .012, mix3([.86, .8, .7], [.6, .58, .56], hash(i, sd + 4)), .95); }
    const k = ss(.25, 1, u); if (k > 0) K.flat('kul', x - .55 * k, z - .62 * k, x + .55 * k, z + .42 * k, .016, { tint: [1.25, 1.15, 1] }, 1);
    if (o.atki && u > .3) { const w = clamp((d - L * .3) / .5); K.bb('scarf8', x + .12 * w, z + .1, { y: .6 * (1 - w * w), rot: (1 - w) * .4, s: .55 }); }
  }
  const kapla = (K, kls) => { for (const [x, z] of kls) K.flat('kul', x - .55, z - .62, x + .55, z + .42, .016, { tint: [1.25, 1.15, 1] }, 1); };

  /* ---- oda: 3. perdedeki gibi büyümüş makine ---- */
  const TRANS = [[1.5, 2.5], [2.5, 4.4], [3.4, 2.4], [1.6, 4.9], [4, 5.2]];                                     // makineye bakan kopyalar
  function kizilOda(K, t, o = {}) {
    const yes = o.yes || 0, C = mix3(RED, [.75, 1, .5], yes); oda(K, t, { n: 11, pod: yes > .5 ? 'A' : 'B', podI: 1.3 + .1 * Math.sin(K.rt * 4), pop: .22 + .14 * Math.sin(K.rt * 4) + (o.pop || 0), lamp: .12, desk: .2, door: o.kapi ?? 1, doorCol: [.1, .08, .1], wall: .35 });
    OH.forEach((H) => kablo(K, H, 99)); K.light(5.6, 1.2, 4.4, 4.4, C, .55); TRANS.forEach(([x, z], i) => { const d = x < 5.5 ? 'e' : 'w'; A(K, 'gkac', x, z, o.bak ? (Math.abs(o.bak - x) > .4 ? (o.bak > x ? 'e' : 'w') : 's') : d, { rot: Math.sin(K.rt * 1.4 + i) * .02, foot: 1 }); });
  }
  const it = (t, L, k = 5) => sum(L, (v) => hit(t, v, k));                       // makinenin itişi

  /* ---- ışığın içi ---- */
  /* her klon kendi hikâyesinden bir nasihat verir; sonuncusunu yerine yatırdığı ilk kopya söyler */
  const YUZ = [['bot', 'Isırsa da sev.'], ['sci', 'Her şeyi hesaplayamazsın.'], ['sec', 'Düşersen bir daha kalk.'], ['cap', 'Geri adım da bir ölümdür.'], ['hain', 'Korkusuzluk cesaret değil.'], ['rd', 'Yansan da merak et.'], ['muh', 'Yarına bırakma.'], ['mad', 'Yanında bir şey götüremezsin.'], ['rah', 'Önce kendini affet.'], ['kap', 'Korkmak ayıp değil.'], ['tem', 'Arkanda bir iz bırak.'], ['asg', 'Bir gün de bir ömürdür.'], ['bar', 'Bardağını sonuna kadar iç.'], ['mah', 'Kapıdan çık. Nereye olursa.'], ['dr', 'Sonu var diye değerli.']], ARA = 2.6, UZA = 10;   // UZA: yüzler sahnesinin uzaması, sonrası bu kadar kayar
  function isik(K, x, c, g = 1) {                                               // zemini ve ufku olmayan aydınlık
    K.door = 0; K.face('white', x - 30, x + 30, -6, 12, -5, { tint: c, e: 1 }); K.flat('white', x - 30, -5, x + 30, 12, 0, { tint: c.map((v) => v * .94), e: 1 }); K.light(x, 2, 5, 8, [1, 1, 1], .55 * g);
    for (let i = 0; i < 46; i++) { const X = x + ((hash(i, 81) * 16 - K.rt * (.4 + hash(i, 82) * .8)) % 16 + 16) % 16 - 8, y = hash(i, 83) * 2.6; K.bit(X, y, hash(i, 84) * 5 - 1.5, .014 + hash(i, 85) * .016, mix3([1, .5, .4], [1, 1, 1], g), .75); }
  }

  const film = [
    /* ---- 0-52: makinenin önü ---- */
    { t: [0, 10], cam: [[0, 7.9, .75, 2.7, 4.8, 27, 0], [4, 7, .75, 2.8, 5.2, 28, 0], [10, 6.6, .75, 2.8, 5.2, 28, 0]], draw(K, t) {   // evim
      const p = at(giris(8.5, 0, 7.4, 2.9, 'w', 3.2), t), q = at(giris(8.5, 1.1, 8.3, 3, 'w', 3.2, 1), t); kizilOda(K, t, { bak: t > 2.4 ? 7.4 : 0 }); if (!saklı(p, 8.5)) joe(K, p.x, p.z, p.dir, { shake: .08 }); if (!saklı(q, 8.5)) dt(K, q.x, q.z, q.dir, { sc: .85 }); K.light(7.8, 1.2, 4.3, 3.2, [1, .9, .82], .6); say(K, 330 + Math.floor(t * .8));
      K.tell('B-burası çok dağınık.', 7.4, 2.9, 3.4, 5, t, COL.joe, 1.4); K.tell('S-sonra toplarım.', 7.4, 2.9, 5.3, 6.8, t, COL.joe, 1.4); K.tell('Toplarsın.', 8.3, 3, 7.4, 9.2, t, SAY.det, 1.4); return { amb: KIZIL, set: 'room', shake: .1 }; } },
    { t: [10, 22], cam: [[0, 6.6, .8, 2.7, 4.4, 26, 0], [4.6, 6.2, .8, 2.6, 4, 25, 0], [6, 6.5, .8, 2.7, 4.6, 26, 0], [12, 6.7, .8, 2.7, 4, 25, 0]], draw(K, t) {   // kopya
      const V = [5.6], v = it(t, V), d = at([[2, 7.6, 2.9, 'w'], [3.2, 6.4, 2.6, 'w'], [4.8, 6.4, 2.6, 'w'], [5.5, 5.85, 2.4, 'w'], [5.6, 5.85, 2.4, 'w'], [6, 7.3, 2.8, 'w'], [99, 7.3, 2.8, 'w']], t); kizilOda(K, t, { pop: v * .8 }); joe(K, 8.3, 3.1, 'w', { shake: .07 + v * .1 }); dt(K, d.x, d.z, 'w', { sc: .85, y: Math.sin(clamp((t - 5.6) / .4) * Math.PI) * .3, rot: -hit(t, 5.7, 3) * .3 * (t > 5.6) }); K.light(7.2, 1.2, 4.3, 3.2, [1, .9, .82], .65); K.burst(5.9, .8, 2.45, t - 5.6, 26, [1, .4, .3], 3, 5, .02); say(K, 338 + Math.floor(t * .8));
      K.tell('Sen bekle. Ben girerim.', 7.5, 2.9, .5, 2.3, t, SAY.det, 1.4); K.tell('S-siz mi?', 8.3, 3.1, 2.6, 3.8, t, COL.joe, 1.4); makineDer(K, 'KOPYA', 5.6, 7.6, t); K.tell('Nazik değil.', 7.3, 2.8, 8, 9.6, t, SAY.det, 1.4); return { amb: KIZIL, set: 'room', shake: .1 + v * .6, punch: v * 1.1, flash: hit(t, 5.6, 7) * .35 }; } },
    { t: [22, 32], cam: [[0, 6.6, .8, 2.7, 4.2, 25, 0], [10, 7.2, .82, 2.8, 3.6, 24, 0]], draw(K, t) {   // artık değil
      const V = [2.2, 3.4], v = it(t, V), dx = 7.3 - ss(1.2, 2.1, t) * 1.1 + ss(2.2, 2.6, t) * .9 - ss(2.8, 3.3, t) * .7 + ss(3.4, 3.8, t) * 1.1; kizilOda(K, t, { pop: v * .7 }); joe(K, 8.4, 3.1, 'w', { shake: .06 + v * .08 }); dt(K, dx, 2.8, t > 6.4 ? 'e' : 'w', { sc: .85, rot: -v * .12, foot: 1 }); K.light(7.4, 1.2, 4.3, 3.2, [1, .9, .82], .7); for (const a of V) K.burst(6, .8, 2.7, t - a, 18, [1, .4, .3], 2.6, a * 9, .02); say(K, 348 + Math.floor(t * .8));
      makineDer(K, 'KOPYA', 2.2, 3.2, t); makineDer(K, 'KOPYA', 3.4, 4.6, t); K.tell('Ben asıl değilim.', 7.5, 2.8, 5, 6.5, t, SAY.det, 1.4); K.tell('K-kötü bir şey mi?', 8.4, 3.1, 6.7, 8, t, COL.joe, 1.4); K.tell('Eskiden öyleydi.', 7.5, 2.8, 8.2, 9.8, t, SAY.det, 1.4); return { amb: KIZIL, set: 'room', shake: .08 + v * .5, punch: v * .8, flash: v * .15 }; } },
    { t: [32, 52], cam: [[0, 7.9, .82, 2.9, 3.4, 23, 0], [8, 7.95, .85, 2.9, 2.8, 21, 0], [20, 7.95, .86, 2.9, 2.4, 20, 0]], draw(K, t) {   // sizin yerinize
      kizilOda(K, t); dt(K, 7.5, 2.9, 'e', { sc: .85 }); joe(K, 8.4, 2.95, inR(t, 1.6, 5.6) || inR(t, 9.6, 12.6) ? 's' : 'w', { shake: .07 - ss(12, 18, t) * .03 }); K.light(7.95, 1.2, 4.2, 2.8, [1, .92, .84], .95);
      K.tell('Geriye bir tek sen kaldın.', 7.6, 2.9, .5, 2.6, t, SAY.det, 1.42); K.tell('B-biliyorum.', 8.4, 2.95, 3, 4.4, t, COL.joe, 1.42); K.tell('Hâlâ korkuyor musun?', 7.6, 2.9, 5.6, 7.4, t, SAY.det, 1.42); K.tell('Ç-çok.', 8.4, 2.95, 7.9, 9.3, t, COL.joe, 1.42); K.tell('O zaman neden?', 7.6, 2.9, 10, 11.6, t, SAY.det, 1.42); K.tell('H-hep sizi yolladım.', 8.4, 2.95, 13, 15, t, COL.joe, 1.42); K.tell('Sizin yerinize bu kez ben.', 8.2, 2.95, 15.9, 19, t, COL.joe, 1.42); return { amb: KIZIL, set: 'room', shake: .05 }; } },
    { t: [52, 64], cam: [[0, 7.95, .86, 2.9, 2.6, 21, 0], [12, 7.8, .84, 2.9, 3.1, 22, 0]], draw(K, t) {   // söz
      kizilOda(K, t); dt(K, 7.5, 2.9, 'e', { sc: .85 }); joe(K, 8.4, 2.95, 'w', { shake: .05 }); K.light(7.95, 1.2, 4.2, 2.8, [1, .92, .84], .95);
      K.tell('Seni vurmuştum.', 7.6, 2.9, .5, 2.2, t, SAY.det, 1.42); K.tell('B-beni değil.', 8.4, 2.95, 2.6, 4, t, COL.joe, 1.42); K.tell('Yine de özür dilerim.', 7.6, 2.9, 4.4, 6.3, t, SAY.det, 1.42); K.tell('K-kapımı açık bırakın.', 8.3, 2.95, 7, 9, t, COL.joe, 1.42); K.tell('Söz.', 7.5, 2.9, 9.5, 11, t, SAY.det, 1.42); return { amb: KIZIL, set: 'room', shake: .05 }; } },
    { t: [64, 78], cam: [[0, 7.2, .8, 2.8, 4.2, 25, 0], [4, 6.4, .82, 2.6, 3.8, 24, 0], [9, 5.8, .9, 2.4, 3, 22, 0], [14, 5.6, .95, 2.2, 2.3, 20, 0]], draw(K, t) {   // aslı
      const yes = ss(4.2, 4.8, t), ge = ss(6.2, 6.5, t) * .5 - ss(8.6, 9.2, t) * .5, g = ss(11, 12.2, t), p = at([[.6, 8.4, 2.95, 'w'], [2.8, 6.3, 2.7, 'w'], [99, 6.3, 2.7, 'w']], t), x = lerp(p.x + ge, 5.55, g), z = lerp(p.z, 2.05, g); kizilOda(K, t, { yes, pop: hit(t, 4.2, 4) * .6 + g * .5 }); dt(K, 7.6, 3.1, 'w', { sc: .85 }); joe(K, x, z, g ? 'n' : p.dir, { shake: .07 + yes * .03, y: g * .16, noShadow: g > .3 }); K.light(6.6, 1.2, 4.2, 3, [1, .94, .86], .7);
      makineDer(K, '...', 3, 4.1, t); makineDer(K, 'ASLI', 4.3, 6.2, t, '#9dffb0'); K.tell('G-gözüm k-kapalı gireceğim.', 6.6, 2.7, 6.8, 8.6, t, COL.joe, 1.4); K.tell('Ben bakarım.', 7.6, 3.1, 9, 10.4, t, SAY.det, 1.4); beyaz(K, ss(12, 13.6, t), 3.4); return { amb: mix3(KIZIL, [.3, .32, .24], yes), set: 'room', shake: .08 + g * .1, punch: hit(t, 4.2) * .7 }; } },

    /* ---- 78-137: ışığın içi ---- */
    { t: [78, 86], cam: [[0, 2, .7, 2.8, 3.6, 18, 0], [8, 3, .72, 2.8, 3, 17, 0]], draw(K, t) {   // ilk adım
      const k = ss(0, 8, t), c = mix3([.62, .16, .13], [.78, .3, .22], k), dur = t < 2.6; isik(K, 2.4, c, .3); joe(K, 2 + Math.max(0, t - 2.6) * .22, 2.6, dur ? 'e' : inR(t, 3.4, 6.6) ? 's' : 'e', { shake: dur ? .11 : 0 }); K.tell('Geçti.', 2.5, 2.6, 4.2, 6.2, t, COL.joe, 1.4); beyaz(K, 1 - ss(0, 1.2, t), 5); return { amb: [.75, .6, .58], set: 'isik' }; } },
    { t: [86, 116 + UZA], cam: Array.from({ length: 22 }, (_, i) => [i * 2, 3.9 + i * 2 / ARA * 1.55, .72, 2.4, 4.3, 18, 0]), draw(K, t) {   // yüzler
      const X = 3 + t / ARA * 1.55, k = t / (30 + UZA); isik(K, X, mix3([.78, .3, .22], [.8, .77, .7], k ** .8), .3 + k * .5);
      YUZ.forEach(([n, s], i) => { const x = 4.75 + i * 1.55, a = i * ARA + .1, u = t - a, g = ss(-1.2, -.4, u); if (u < -1.3 || x < X - 4.5) return; cekirdek(K, n, u > -.2 && u < 1.6 ? 's' : u >= 1.6 ? 'e' : 's', x, 1.55, { a: .86 * g, sc: 1 - ss(.6, 1.7, u), e: .3 }); K.tell(s, x, 1.55, a, a + ARA - .15, t, '#ffc9a0', 1.42); }); joe(K, X, 2.7, 'e', { shake: 0 });
      return { amb: mix3([.75, .6, .58], [.95, .93, .9], k), set: 'isik' }; } },
    { t: [116, 130], cam: [[0, 30.2, .72, 2.5, 3.8, 18, 0], [14, 30.4, .78, 2.6, 2.7, 17, 0]], draw(K, t) {   // sabah oldu mu
      const x = lerp(28.4, 29.9, ss(0, 2, t)), g = ss(10.6, 14, t); isik(K, 30.2, mix3([.8, .77, .7], [1, .97, .92], ss(8, 13, t)), 1); joe(K, x + g * 3.4, 2.7, 'e'); cekirdek(K, 'joe', 'w', 30.9, 2.6, { a: .9 * (1 - ss(10.4, 12.4, t)), sc: 0, e: .3 });
      K.tell('S-sabah oldu mu?', 30.9, 2.6, 2.4, 4, t, '#ffc9a0', 1.42); K.tell('Oldu.', 29.9, 2.7, 4.3, 5.4, t, COL.joe, 1.42); K.tell('Yaşamak için ölüme hazır olmalısın.', 30.6, 2.6, 5.7, 8.6, t, '#ffc9a0', 1.42); K.tell('Hazırım.', 29.9, 2.7, 8.9, 10.5, t, COL.joe, 1.42); beyaz(K, ss(11.6, 13.8, t), 4.4); return { amb: [.95, .93, .9], set: 'isik' }; } },
    { t: [130, 138], cam: [[0, 30, .72, 2.5, 3.6, 18, 0]], draw(K, t) { K.door = 0; beyaz(K, 1, 2); K.tell('Joseph Warton korkuyordu.', 30, 2.6, 2, 4.6, t, '#ff3b30', .72); K.tell('Yine de yürüdü.', 30, 2.6, 5, 7.6, t, '#ff3b30', .72); return { amb: [1, 1, 1], set: 'isik' }; } },   // sessizlik

    /* ---- 138-180: kopyalar dağılır ---- */
    { t: [138, 149], cam: [[0, 4.6, .72, 2.9, 5.6, 28, 0], [11, 5, .74, 2.9, 5.1, 27, 0]], draw(K, t) {   // affedildik
      K.door = 1; corridor(K, { set: SETS.yan4, doors: { 1: 1, 20: 0 }, doorCol: [.4, .4, .45], lamp: .28 + ss(1, 4, t) * .3, lampCol: [.86, .9, 1] }); const uy = t > 1.8; for (let i = 0; i < 14; i++) { const r = Math.floor(i / 4), x = 4.1 - r * 1.05 - hash(i, 31) * .5, z = 1.55 + (i % 4) * .92 + (hash(i, 32) - .5) * .3; if (x < 1.8) continue; kum(K, uy ? 'kac' : 'gkac', x, z, uy && t > 2.4 + hash(i, 3) ? 's' : 'e', t - 4.4 - (4 - x) * .35 - hash(i, 5) * .4); }
      ORT.ZS3.forEach(([n, i]) => { const X = 5.3 + (i % 2) * .35 + (i ? 0 : .5), Z = [2.7, 3.6, 2.2, 1.55, 3.1, 4.3][i], d = t - 6.2 - i * .3; if (!i) kum(K, n, X, Z, t > 5 ? 's' : 'w', t - 9, { sc: null }); else kum(K, n, X, Z, 'w', d, { sc: null }); }); K.light(5, 1.2, 4.4, 5, [1, .94, .88], .55 + ss(1, 4, t) * .3);
      K.tell('B-ben neredeyim?', 3.4, 2.6, 2.4, 3.9, t, SAY.kopya, 1.42); K.tell('Kardeşlerim. Artık uyuyun.', 5.8, 2.7, 4.3, 6.2, t, S5.rah, 1.42); K.tell('Affedildik.', 5.8, 2.7, 7.3, 9, t, S5.rah, 1.42); beyaz(K, 1 - ss(0, 1.6, t), 7); return { amb: [.33, .32, .38], set: 'corr' }; } },
    { t: [149, 154], cam: [[0, 8.6, .85, 2.8, 3.4, 24, 0], [5, 8.6, .85, 2.8, 3, 23, 0]], draw(K, t) {   // koltuk boşalır
      K.door = 0; drawSet(K, SETS.kopru4, { doors: { 2: 0, 12: 0 }, doorSpr: 'doorCmd', lamps: [[3.4, .5], [11.4, .5]] }); K.rug('carpet_royalblue', 5, 2, 12, 6); for (const [n, x] of [['command', 5.2], ['comm', 6.6], ['comm', 8.5], ['comm', 10.4]]) { K.prop(n, x, 1.55); K.light(x, .8, 2.1, 2.6, [.35, .6, 1], .5); } K.prop('bridgeChair', 8.5, 2.5, { s: 1.15 }); kum(K, 'cap', 8.5, 2.56, 's', t - 2.2, { sure: 1.9 }); K.light(8.6, 1.3, 4.4, 3.6, [1, .95, .9], .7); K.tell('Nöbet bitti.', 8.5, 2.5, .5, 2.2, t, '#a9c8ff', 1.42); return { amb: [.36, .34, .42], set: 'kopru4' }; } },
    { t: [154, 160], cam: [[0, 9.4, .78, 2.2, 3.5, 25, 0], [6, 9.5, .78, 2.1, 2.9, 24, 0]], draw(K, t) {   // asistan
      K.door = 0; drawSet(K, SETS.gecit4, { lamps: [[2.9, .5, COLD], [8, .6, COLD], [16.2, .5, COLD]] }); K.prop('locker', 7.5, 1.35, { s: 1.05 }); K.bb('posWork', 11.6, 1.03, { y: .42 }); kapla(K, [[7.6, 2.4], [6.8, 3.4], [7.2, 1.8], [8.2, 3.2]]); kum(K, 'asg', 9.6, 1.6, t < 1.4 ? 'w' : 's', t - 3.6, { atki: 1 }); K.light(9.5, 1.2, 3.4, 3.4, [1, .95, .88], .8); K.tell('Sustular.', 9.6, 1.6, .4, 1.6, t, S5.asi, 1.42); K.tell('Mesai bitti.', 9.6, 1.6, 2, 3.6, t, S5.asi, 1.42); return { amb: [.3, .29, .35], set: 'gecit4' }; } },
    { t: [160, 166], cam: [[0, 3.6, .72, 3, 3.8, 25, 0], [6, 3.6, .6, 3, 3.4, 26, 0]], draw(K, t) {   // barmen
      K.door = 0; drawSet(K, SETS.bakim5, { lamps: [[5.5, .6, WARM]] }); K.prop('canister', 3.5, 1.5, { s: 1.1 }); K.prop('crate', 4.5, 2.5, { s: .9 }); K.bb('bKonyak', 4.45, 2.56, { y: .56, s: .4, e: .2 }, 1); kapla(K, [[1.9, 2.8], [2.3, 3.9]]); kum(K, 'bar', 3.3, 2.9, t < 1.8 ? 'e' : 's', t - 3.8, { atki: 1 }); K.light(3.6, 1.2, 4.2, 3.4, [1, .9, .78], .85); K.tell('Sayılmayanlara.', 3.3, 2.9, .6, 2.2, t, S5.bar, 1.42); K.tell('Kapandık.', 3.3, 2.9, 2.5, 3.8, t, S5.bar, 1.42); return { amb: [.24, .2, .25], set: 'maint' }; } },
    { t: [166, 172], cam: [[0, 16.8, .72, 2.9, 3.9, 26, 0], [6, 16.8, .62, 2.9, 3.4, 26, 0]], draw(K, t) {   // doktor
      drawSet(K, SETS.dok4, { lamps: [[7.5, .5], [15.5, 0], [19.6, .5]] }); K.door = 0; K.bb('intercom', 14.5, 1.03, { y: .5 }); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5); sonuk(K); kapla(K, [[14.3, 2.2], [18.7, 2.3], [18.4, 3.9], [15.2, 3.8]]); kum(K, 'dr', 17, 2.8, t < 1.8 ? 'e' : 's', t - 3.8, { atki: 1 }); K.light(16.9, 1.2, 4.2, 3.4, [1, .95, .9], .85); K.tell('Kanamalar durdu.', 17, 2.8, .5, 2, t, S5.dok, 1.42); K.tell('Taburcuyum.', 17, 2.8, 2.4, 3.8, t, S5.dok, 1.42); return { amb: [.29, .28, .35], set: 'corr' }; } },
    { t: [172, 180], cam: [[0, 13.6, .85, 1.9, 3.8, 22, 0], [8, 13.9, .95, 1.8, 3, 19, 0]], draw(K, t) {   // mahkum
      K.door = 0; drawSet(K, SETS.gecit4, { lamps: [[2.9, .3, COLD], [8, .3, COLD], [16.2, .25, COLD]] }); K.bb('exting', 12.5, 1.03, { y: .35 }); K.pool(11, 2.15, .8, 3); K.flat('cop', 11.7, 2.2, 12.3, 2.8, .02, { e: .1 }); const p = at([[0, 12.6, 2.3, 'e'], [1.6, 14.1, 1.75, 'n'], [99, 14.1, 1.75, 'n']], t); kum(K, 'mah', p.x, p.z, t < 1.6 ? p.dir : 'n', t - 5.4, { atki: 1, sure: 2 }); K.light(14, 1.2, 2.9, 3, [.8, .88, 1], .9); K.tell('Kalktım işte.', p.x, p.z, .5, 2, t, S5.mah, 1.42); K.tell('Yıldızlar yerinde.', 14.1, 1.75, 3, 5.2, t, S5.mah, 1.42); return { amb: [.26, .28, .38], set: 'gecit4', fly: 1, fade: 1 - ss(7.5, 7.95, t) }; } },

    /* ---- 180-196: boş makine ---- */
    { t: [180, 196], cam: [[0, 6.4, .75, 2.8, 5, 27, 0], [5, 6.2, .75, 2.7, 4.2, 26, 0], [9, 5.7, .7, 2.6, 3.2, 25, 0], [16, 5.8, .8, 2.7, 2.7, 23, 0]], draw(K, t) {   // yalnız bir atkı
      const al = t > 10.4, p = at([[1.6, 7.6, 3.1, 'w'], [3, 6.6, 2.9, 'w'], [8.6, 6.6, 2.9, 'w'], [9.4, 6.1, 2.75, 'w'], [99, 6.1, 2.75, 'w']], t); oda(K, t, { n: 11, pod: '0', lamp: .5, desk: .7, door: 1, doorCol: [.8, .76, .68], wall: .5 }); sonukOda(K); kapla(K, TRANS); if (!al) K.bb('scarf0', 5.6, 2.5, { e: .14, s: .62 }); else K.bb('scarf0', p.x - .16, 2.8, { y: .34, s: .5, e: .16 }); dt(K, p.x, p.z, inR(t, 11.6, 14) ? 's' : 'w', { sc: .85 });
      if (t < 1.1) K.bit(p.x, Math.max(.03, .72 - 5 * (t - .6) ** 2 * (t > .6)), 3.13, .026, [.8, .05, .06], t > .6 ? 1 : 0); K.flat('drip2', 7.1, 2.65, 8.1, 3.65, .012, {}, 1); K.light(6.4, 1.2, 4.2, 3.6, [1, .93, .84], .8);
      K.tell('Joseph?', p.x, p.z, 3.2, 4.6, t, SAY.det, 1.4); K.tell('...', 5.55, 1.8, 5.4, 7, t, '#ffffff', 1.9); K.tell('Kanamıyor artık.', 6.1, 2.75, 11.8, 13.8, t, SAY.det, 1.4); return { amb: [.27, .25, .31], set: 'room', fade: ss(0, .8, t) * (1 - ss(15.3, 15.9, t)) }; } },
    /* ---- 196-210: beşinci çivi ---- */
    { t: [196, 210], cam: [[0, 10.4, .75, 2, 3.8, 24, 0], [6, 10.6, .85, 1.7, 3, 20, 0], [8.4, 10.95, 1, 1.4, 2.3, 14, 0], [10, 11.3, .96, 1.6, 2.9, 16, 0], [14, 11.2, .94, 1.6, 3.1, 17, 0]], draw(K, t) {
      const as = t > 5.6; ORT.morg(K, { u: [0, 0, 0, 0], bos: [1, 1, 1, 1], dosya: 1, lv: .6, atki: [1, 1, 1, 1, 0] }); const x = 9.35 + 4 * .42, d = t - 5.6; if (as) K.bb('hangS', x, 1.04, { y: .1, s: .95, e: .16, rot: Math.sin(d * 6) * .16 * Math.exp(-d * .9) }); const p = at([[0, 8.9, 2.6, 'e'], [2.4, 10.95, 2, 'n'], [7, 10.95, 2, 'n'], [8.2, 12, 2.3, 'w'], [99, 12, 2.3, 'w']], t); if (!as) K.bb('scarf0', p.x + (p.dir === 'n' ? 0 : .16), p.z + (p.dir === 'n' ? -.02 : .03), { y: .36, s: .5, e: .14 }); dt(K, p.x, p.z, p.dir, { sc: .85 }); K.light(10.4, 1.2, 2.6, 3.2, [1, .92, .84], .95);
      K.tell('Beşincisi kimindi, demiştin.', 10.95, 2, 2.8, 5, t, SAY.det, 1.4); K.tell('Senin.', 12, 2.3, 9.2, 11, t, SAY.det, 1.25); return { amb: [.24, .26, .33], set: 'morg3', fade: ss(0, .6, t) * (1 - ss(13.2, 13.9, t)) }; } },
    /* ---- 210-232: açık kapı ---- */
    { t: [210, 218], cam: [[0, 12.2, .7, 2.6, 4.8, 27, 0], [8, 11.8, .74, 2.5, 4.2, 26, 0]], draw(K, t) {   // söz verdiği gibi
      K.door = 1; drawSet(K, SETS.corr, { doors: { 11: 1 }, doorCol: DOORLIT, lamps: [[7.5, .7], [15.5, .6], [21, .7]] }); K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5); K.bb('posNT', 10.5, 1.03, { y: .42 }); K.bb('intercom', 14.5, 1.03, { y: .5 }); K.light(11.5, 1, 1.9, 4.6, DOORLIT, 1.1); const p = at([[.6, 12.3, 2, 'w'], [4.6, 12.3, 2, 'w'], [8, 16.4, 2.8, 'e']], t); dt(K, p.x, p.z, p.dir, { sc: .85 }); K.tell('Açık kalsın.', 12.3, 2, 1.8, 3.8, t, SAY.det, 1.4); return { amb: [.36, .36, .42], set: 'corr', fade: ss(0, .6, t) }; } },
    { t: [218, 232], cam: GOZ(5.3, 2.7, 6.4, 5.8, 14), draw(K, t) {               // yine delikten: bakan kim?
      const m = at([[1.6, 8.5, .8, 's'], [2.4, 8.4, 2.4, 's'], [4.4, 5.7, 3.6, 'w'], [99, 5.7, 3.6, 'w']], t), goz = 1 - (ss(7.4, 7.55, t) - ss(7.62, 7.8, t)) - ss(9.6, 10.4, t); oda(K, t, { n: 11, pod: '0', lamp: .55, desk: .8, door: 1, wall: .55 }); if (t > 1.6) { K.shadow(m.x, m.z, .16); K.bb(m.dir === 'e' ? 'mouse_e' : 'mouse_w', m.x, m.z, {}); } K.light(5.6, 1.2, 4.3, 3.6, [1, .93, .84], .5);
      K.tell('Cik?', 5.7, 3.6, 5, 6.4, t, '#c9d2dc', .5); return { amb: [.26, .24, .3], set: 'room', peep: Math.max(0, nefes(K) * goz) }; } },
  ];
  /* makine durunca kablolar yerde kalır ama ışığı söner */
  const sondur = (K, H) => { for (const s of H.S) { const [a, b] = s; if (s.duvar || a[1] > .05 || b[1] > .05) continue; const u = b.map((v, k) => (v - a[k]) / s[3]), n = [u[2] * .05, 0, -u[0] * .05]; for (let p = 0; p < s[3] - .001; p += .5) { const e1 = Math.min(s[3], p + .5), pt = (d, k) => [a[0] + u[0] * d + n[0] * k, .018 + H.renk * .002, a[2] + u[2] * d + n[2] * k]; K.q(1, 'kb12', [pt(p, 1), pt(e1, 1), pt(e1, -1), pt(p, -1)], { crop: [0, 14, 32 * (e1 - p), 17], n: [0, 1, 0], tint: [.34, .3, .33], e: .05 }); } } };
  function sonuk(K) { KH.forEach((H) => sondur(K, H)); }
  function sonukOda(K) { OH.slice(0, 3).forEach((H) => sondur(K, H)); }

  const caps = [], cards = [[1, '5. PERDE', 'SON KOPYA']];
  const fx = (add, steps) => {
    steps(.4, 2.6, .24, .25); for (const t of [1.5, 5.8, 8.6]) add(t, 'sparks', .25); steps(12, 13.2, .3, .25); steps(14.8, 15.5, .3, .2); add(15.6, 'error', .7, .8); add(15.62, 'sparks', .6); add(15.7, 'clang', .3, .6); add(16, 'urk', .3, 1.2); for (const t of [24.2, 25.4]) { add(t, 'error', .6, .8); add(t + .02, 'sparks', .45, 1.1); }
    steps(64.6, 66.8, .35, .22); add(67.2, 'islem', .3); add(68.2, 'bip', .5); add(68.3, 'ding', .3, 1.2); steps(70.2, 70.6, .2, .22); steps(75, 76.2, .45, .22); add(76, 'acil', .5, .8); add(76.6, 'ruh', .5, .8);
    add(116.4, 'ruh', .16, .9); add(130, 'powd', .7, .6); const K_ = (t, v = .3) => { for (let i = 0; i < 5; i++) add(t + i * .28, 'kumS', v * (1 - i * .12), .8 + hash(i, t) * .5); };
    for (let i = 0; i < 6; i++) K_(142.4 + i * .8, .2); K_(147, .3); add(145.3, 'ayin', .3); K_(151.2); K_(157.6); K_(163.8); add(161, 'cam', .16, 1.2); K_(169.8); steps(172.2, 173.6, .3, .2); K_(177.4);
    add(180.7, 'blood', .1, 1.6); steps(181.7, 183, .35, .22); steps(188.6, 189.4, .35, .22); steps(196, 198.4, .35, .22); add(201.6, 'zippo', .2, .8); steps(203, 204.2, .3, .2); steps(210, 210.7, .3, .2); steps(214.6, 218, .35, .18); add(223, 'squeak', .3); for (const t of [221, 221.4, 221.8]) add(t, 'step3', .05, 1.8);
  };
  const loops = [['islem', .1, 0, 68, 68.3], ['islem', .05, 68.3, 77, 78]];

  const kay = (t) => (t >= 116 ? t + UZA : t), score = (H) => {
    const I = Object.fromEntries(Object.entries(H).map(([k, g]) => [k, (t, ...a) => g(kay(t), ...a)]));
    const { kick, clap, hat, sub, heart, drop, riser, bell } = I, box = (t, m, v = .16, l) => I.box(t, m, v * 1.8, l), pad = (t, n, l, v = .035) => I.pad(t, n, l, v * 1.8), pluck = (t, m, v = .22, l) => I.pluck(t, m, v * 1.8, l);
    const EZ = [69, 76, 72, 76, 65, 72, 69, 72], EZM = [72, 79, 76, 79, 69, 76, 72, 76], nabiz = (a, b, d, v, w = v) => { for (let t = a; t < b - .01; t += d) heart(t, lerp(v, w, (t - a) / (b - a))); }, cinla = (a, ns, d = .5, v = .13, l = 2) => ns.forEach((n, i) => n && box(a + i * d, n, v, l));   // EZM: Joseph'in ezgisi ilk kez majör
    /* 0-64: makinenin önü */
    pad(0, [33, 45, 51], 5.4, .034); pad(5, [32, 44, 50], 5.4, .034); nabiz(0, 15, 1, .5, .8); pad(10, [31, 43, 50], 5.8, .036); drop(15.6, 1, 1.6); pad(16, [30, 42, 49], 6.4, .034); nabiz(18, 24, 1.5, .5); drop(24.2, .8, 1); drop(25.4, .8, 1.4); pad(26.4, [33, 45, 52, 57], 6, .034); cinla(27, [69, 0, 76, 0, 72], .5, .11, 2.8);
    [[45, 52, 57], [41, 48, 57], [38, 50, 57], [40, 47, 56]].forEach((n, i) => pad(32 + i * 5, n, 5.8, .036)); nabiz(37.6, 45, 1, .4, .6); EZ.forEach((m, i) => box(33 + i * .75, m, .1, 2.6)); cinla(44.6, [69, 0, 72, 0, 76], .5, .13, 3); [69, 76, 72, 76, 65, 72, 69, 67].forEach((m, i) => { box(47.6 + i * .5, m, .16, 2.8); box(47.6 + i * .5, m - 12, .08, 2.4); });
    [[45, 52, 57, 60], [41, 48, 57, 60], [36, 48, 55, 60]].forEach((n, i) => pad(52 + i * 4, n, 4.8, .036)); cinla(59, [72, 0, 76, 0, 79], .5, .13, 3);
    /* 64-78: aslı */
    nabiz(64, 76, .75, .6, 1); pad(64, [33, 45, 52], 4.8, .034); drop(68.2, .7, 1.2); pad(68.4, [36, 48, 55, 64], 5, .042); pad(73, [38, 50, 57, 65], 5, .046); riser(73.8, 2.6); drop(76.4, 1, 2);
    /* 78-130: ışığın içi; her yüzle bir ses daha katılır */
    pad(78, [48, 55, 60], 5, .03); pad(82, [45, 52, 60], 5, .032); cinla(82.2, [72, 0, 79, 0, 76, 0, 79], .5, .11, 3);
    const AK = [[48, 55, 60, 64], [43, 50, 59, 62], [45, 52, 60, 64], [41, 48, 57, 60]];
    for (let i = 0; i < 60 + UZA * 2; i++) { const t = 86 + i * .5, u = i / (60 + UZA * 2); H.box(t, EZM[i % 8], (.1 + u * .06) * 1.8, 2); if (u > .13) H.pluck(t, AK[(i >> 2) % 4][i % 4], (.08 + u * .1) * 1.8, .5); if (i % 4 === 0) { H.pad(t, AK[(i >> 2) % 4], 2.5, (.02 + u * .024) * 1.8); H.sub(t, AK[(i >> 2) % 4][0] - 12, 1.4, .2 + u * .25); } if (u > .4 && i % 2 === 0) H.kick(t, .2 + u * .35); if (u > .53) { H.hat(t + .25, .05 + u * .05, .05); if (i % 4 === 2) H.clap(t, .1 + u * .14); } if (u > .67) H.bell(t + .25, EZM[(i + 2) % 8] + 12, .035, .5); }
    pad(116, [41, 48, 57, 60], 5, .04); pad(120.4, [43, 50, 59, 62], 5, .04); pad(124.6, [48, 55, 60, 64, 67], 6, .05); cinla(116.4, [72, 0, 0, 76], .5, .13, 3); cinla(124.4, [72, 79, 76, 79, 84], .5, .16, 3.4); riser(127.4, 2.4);
    /* 130-138: sessizlik, tek nota */
    box(132, 72, .16, 4); box(135, 64, .14, 4);
    /* 138-180: dağılış; ezgi seyrelir */
    [[48, 55, 60], [45, 52, 60], [41, 48, 57], [43, 50, 59], [48, 55, 60], [45, 52, 57], [41, 48, 57], [43, 50, 55], [36, 48, 55]].forEach((n, i) => pad(139 + i * 4.5, n, 5.4, .032)); for (let i = 0; i < 40; i++) if (i % 8 !== 7) box(140 + i, EZM[i % 8] - (i > 31 ? 12 : 0), .12, 3);
    /* 180-232: boş makine, beşinci çivi, açık kapı */
    pad(181, [45, 52, 57], 6, .03); cinla(184, [69, 0, 76], 1, .11, 3.4); pad(187, [41, 48, 57], 6, .032); pad(191.8, [43, 50, 59], 4.6, .032); cinla(190.6, [72, 0, 76, 0, 74], .5, .12, 3);
    pad(196.4, [45, 52, 60], 5.4, .032); [69, 76, 72, 76, 65, 72, 69, 72].forEach((m, i) => box(196.8 + i * .55, m, .13, 2.8)); drop(201.6, .3, 1); pad(201.6, [41, 48, 57, 60], 5, .04); box(201.7, 81, .16, 4); pad(205.4, [48, 55, 60, 64], 5, .04); cinla(205.6, [72, 79, 76, 79], .6, .14, 3);
    for (let b = 0; b < 3; b++) { pad(210 + b * 4, AK[b], 4.8, .034); EZM.forEach((m, i) => box(210 + b * 4 + i * .5, m, .12 - b * .01, 2.4)); } pad(222, [48, 55, 60, 64], 6, .034); cinla(222.4, [72, 0, 79, 0, 76], .6, .12, 3.6); nabiz(224, 228, 1, .3, .4); drop(228.6, .5, 2.4); pad(228.6, [36, 48, 55, 60], 3.4, .05); box(228.8, 72, .18, 3.2); box(229.8, 76, .12, 2.2);
  };
  PERDE.push({ kazanc: 1.0221, dur: 232 + UZA, film: film.map((s) => (s.t[0] >= 116 ? { ...s, t: s.t.map((v) => v + UZA) } : s)), caps, cards, pulse: [0, 0], title: [228.6 + UZA, 'SON KOPYA', "Joseph Warton'ın son hikâyesi"], loops, score,
    fx: (add, steps) => fx((t, ...a) => add(kay(t), ...a), (a, b, ...r) => steps(kay(a), kay(b), ...r)) });
}
