'use strict';
/* 2.5D filmlerin sesi, serinin kendi motorunda (src/joseph/synth.js) işlenir; çalgılar ve miks Final bölümüyle aynıdır.
   Harita motorunun adlarıyla çakışmasın diye build.mjs bunu ayrı bir kapsamda (SES25) kurar. */
const ASSETS = { snd: {} }, bagla = (snd) => { ASSETS.snd = snd; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* Sahne saatiyle yazmak için: verilen başlangıca kaydırılmış efekt ve çalgı listeleri */
const GUC = { pop: 2.6, sapka1: 1.6, sapka2: 2.6, sapka3: 2.8, ohh: 4.5, sig: 4, sparks: 2.4, step1: 1.8, step2: 2.2, step3: 1.8, step4: 2, step5: 2.4, dokS: 1.7, cam: 1.8, flicker: 1.7, hisirti: 2, laugh: 1.9, gasp: 1.7, page1: 1.5, duvar: 1.4, perde: 1.5, slosh: 2, ding: 1.4, islik: 1.4, honk: 1.3, ic: 1.4, sok: 1.9, pat: 1.6, clang: 1.3, gazS: 1.7, radio: 1.6, ratchetF: 1.5, steam: 1.6, cam1: 1.7, urk: 1.4, scream1: 1.3, baloncuk: 1.4, far: .8 };   // kısık kayıtlar müziğin altında kaybolmasın; ek: filme özel ayar
const kayFx = (o, add, steps, ek = {}) => [(t, k, v = .5, ...a) => add(t + o, k, v * (ek[k] || GUC[k] || 1), ...a), (a, b, d, v = .3) => steps(a + o, b + o, d, v * 2)];
const kayNota = (o, I) => Object.fromEntries(Object.entries(I).map(([k, g]) => [k, (t, ...a) => g(t + o, ...a)]));

/* Final bölümünün müzik dili: Joseph'in müzik kutusu, kalabalığın polkası, sinsi yürüyüş, kalp, caz */
function calgi(I) {
  const { kick, clap, hat, sub, heart, drop, riser, bell } = I, box = (t, m, v = .16, l) => I.box(t, m, v * 1.8, l), pad = (t, n, l, v = .035) => I.pad(t, n, l, v * 1.8), pluck = (t, m, v = .22, l) => I.pluck(t, m, v * 1.8, l);
  const EZ = [[69, 76, 72, 76], [65, 72, 69, 72], [62, 69, 65, 69], [64, 71, 68, 71]], EZM = [[72, 79, 76, 79], [69, 76, 72, 76], [65, 72, 69, 72], [67, 74, 71, 74]];
  const AK = [[45, 52, 57, 60], [41, 48, 57, 60], [38, 50, 57, 62], [40, 47, 56, 59]], AKM = [[48, 55, 60, 64], [45, 52, 60, 64], [41, 48, 57, 60], [43, 50, 59, 62]];
  const kutu = (a, n, v, o = 0, k = .5, p = .024, maj = 0) => { for (let b = 0; b < n; b++) { const t = a + b * k * 4, c = b % 4; if (p) pad(t, (maj ? AKM : AK)[c], k * 4 + .4, p); (maj ? EZM : EZ)[c].forEach((m, i) => box(t + i * k, m + o, v, 1 + k * 1.6)); } };
  const nabiz = (a, b, d, v, w = v) => { for (let t = a; t < b - .01; t += d) heart(t, lerp(v, w, (t - a) / (b - a))); };
  const cinla = (a, ns, d = .5, v = .13, l = 2) => ns.forEach((n, i) => n && box(a + i * d, n, v, l));
  const yuru = (a, ns, v = .18) => ns.forEach((n, i) => { if (n) pluck(a + i * .5, n, v, .42); if (i % 2) hat(a + i * .5, .08, .05); });
  const sinsi = (a, b, k = 0, v = .3) => { for (let t = a, i = 0; t < b - .01; t += .5, i++) { pluck(t, [33, 40, 36, 40, 32, 39, 36, 39][i % 8] + k, v, .3); if (i % 2) hat(t, .07, .04); } };
  const PK = [45, 41, 38, 40], PB = [52, 48, 45, 47], PU = [[57, 60, 64], [57, 60, 65], [57, 62, 65], [56, 59, 64]], PE = [[69, 76, 72, 76, 81, 76, 72, 71], [69, 72, 77, 72, 81, 77, 72, 69], [74, 69, 77, 74, 81, 77, 74, 72], [71, 76, 80, 76, 83, 80, 76, 71]];
  const polka = (a, n, w = 1, ezgi = 1, davul = 1, k = 0) => { const v = w * .83; for (let b = 0; b < n; b++) { const t = a + b * .5, c = Math.floor(b / 4) % 4; pluck(t, (b % 2 ? PB : PK)[c] + k, .26 * v, .3); PU[c].forEach((m) => pluck(t + .25, m + k, .07 * v, .13)); if (davul) { kick(t, .6 * v * davul); hat(t + .25, .16 * v, .05); if (b % 2) clap(t, .2 * v * davul); } if (ezgi) for (const j of [0, 1]) box(t + j * .25, PE[c][(b % 4) * 2 + j] + k, .12 * v * ezgi, .45); } };
  const BAS = [33, 33, 29, 29, 26, 26, 28, 28];
  const vur = (a, b, g = 1, o = {}) => { for (let t = a, i = 0; t < b - .01; t += .5, i++) { const k = o.k || 0; kick(t, .62 * g); if (i % 2 && !o.sessiz) clap(t, .3 * g); for (const d of [0, .25]) { sub(t + d, BAS[(i >> 1) % 8] + k, .17, .42 * g); hat(t + d, .1 * g, .045); } if (o.ez) box(t, EZ[(i >> 2) % 4][i % 4] + k, .13 * g, .9); if (o.pl) pluck(t + .25, BAS[(i >> 1) % 8] + 24 + (i % 4 === 3 ? 3 : 0) + k, .13 * g, .18); if (i % 4 === 0) pad(t, AK[(i >> 2) % 4].map((m) => m + k), 2.2, .022 * g); } };
  const CAZ = [[33, 40, 43, 45], [38, 45, 48, 50], [35, 41, 44, 47], [28, 35, 38, 40]], CE = [[72, 0, 69, 67], [74, 72, 0, 69], [71, 0, 68, 65], [64, 0, 68, 71]];
  const caz = (a, n, v = 1, ezgi = 1, k = 0) => { for (let b = 0; b < n; b++) { const t = a + b * 4, c = CAZ[b % 4]; for (let i = 0; i < 8; i++) { pluck(t + i * .5, c[[0, 1, 2, 3, 2, 1, 2, 1][i]] + k, .27 * v, .4); if (i % 2) { hat(t + i * .5, .08 * v, .06); hat(t + i * .5 + .33, .045 * v, .05); } } pad(t, c.map((m) => m + 12 + k), 4.4, .018 * v); if (ezgi) cinla(t + 1, CE[b % 4].map((m) => m && m + k), .5, .08 * ezgi * v, 1.2); } };
  const mars = (a, n, v = 1, k = 0) => { for (let b = 0; b < n; b++) { const t = a + b * .5, R = [33, 33, 36, 35][Math.floor(b / 4) % 4]; kick(t, .7 * v); if (b % 2) clap(t, .3 * v); for (const d of [0, .25]) sub(t + d, R + k, .16, .5 * v); hat(t + .25, .11 * v, .05); pluck(t, R + 24 + k + [0, 7, 3, 7][b % 4], .13 * v, .16); } };
  const badum = (t, v = 1) => { kick(t, .8 * v); kick(t + .16, .7 * v); clap(t + .36, .45 * v); hat(t + .36, .35 * v, .4); };
  const dus = (t, ns = [57, 56, 55], d = .3, v = .18) => ns.forEach((n, i) => pluck(t + i * d, n, v, .4));             // müzik "eyvah" der
  return { kick, clap, hat, sub, heart, drop, riser, bell, box, pad, pluck, kutu, nabiz, cinla, yuru, sinsi, polka, vur, caz, mars, badum, dus, EZ, EZM, AK, AKM };
}
