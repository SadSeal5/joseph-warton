'use strict';
/* Joseph Warton filmi. Tempo 120: bir vuruş .5 sn, her kesme ve ölüm bir vuruşa oturur.
   Her şey zamanın (t, saniye) saf fonksiyonudur; ileri geri sarmak ve sahne değiştirmek kolaydır.
   FILM: sahne listesi (başlangıç, bitiş, kamera, çizim). CAPS: alt yazılar. CARDS / ENDS: klon kartları ve ölüm damgaları. */
const DUR = 88, BEAT = .5, DROP = 28, OUTRO = 70;

/* ---- alt yazılar: [başlangıç, bitiş, yazı, (büyük)] ---- */
const CAPS = [
  [1, 2.9, 'Joseph Warton.'], [3, 5.9, 'Ölümden ödü kopan bir bilim adamı.'], [6.2, 7.6, 'Her şeyden korkardı.'], [8.5, 9.9, 'Her şeyden.'],
  [10.2, 13.8, 'Ölmemek için bir klonlama makinesi çaldı.'], [14.2, 16.4, 'Kendini kopyaladı.'], [17, 19.9, 'Kopyaları da onun kadar korkaktı.'],
  [20.3, 23.8, 'O da kara borsadan bir çip aldı.'], [24.2, 25.8, 'Korkuyu silen bir çip.'], [26, 27.5, 'Makine bozuldu.'],
  [28, 29.9, 'ARTIK KORKMUYORLAR', 1], [30, 31.9, 'Ama hepsinin boynu kanıyordu.'],
  [71.2, 73.4, 'Hiçbiri korkmadı.'], [73.8, 76.2, 'Hiçbiri geri dönmedi.'], [77, 79.6, 'Joseph Warton hâlâ hayatta.'], [81, 83.2, 'Ve hâlâ korkuyor.'],
];
const CARDS = [[32, 'KLON 1', 'BOTANİKÇİ'], [40, 'KLON 2', 'BİLİM ADAMI'], [49, 'KLON 3', 'GÜVENLİK'], [58, 'KLON 4', 'KAPTAN']];

/* ---- küçük yardımcılar ---- */
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, inR = (v, a, b) => v >= a && v <= b;
const ss = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const noise1 = (x, s = 0) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return lerp(hash(i, s), hash(i + 1, s), k); };
const hit = (t, t0, k = 7) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));          // vuruş: aniden 1, sonra söner
function at(p, t) {                                                          // [t, x, z, dururken yön] listesinden konum
  if (p.length < 2) return { x: p[0][1], z: p[0][2], dir: p[0][3] || 's' };
  let i = 0; while (i < p.length - 2 && p[i + 1][0] <= t) i++;
  const a = p[i], b = p[i + 1], k = clamp((t - a[0]) / (b[0] - a[0])), dx = b[1] - a[1], dz = b[2] - a[2], mv = Math.hypot(dx, dz) > .02 && t >= a[0] && t < b[0];
  return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), dir: mv ? (Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'e' : 'w') : dz > 0 ? 's' : 'n') : (k >= 1 ? b[3] : a[3]) || 's' };
}
function camAt(C, t) {
  if (C.length < 2) { const c = C[0]; return { x: c[1], y: c[2], z: c[3], dist: c[4], tilt: c[5], yaw: c[6] }; }
  let i = 0; while (i < C.length - 2 && C[i + 1][0] <= t) i++;
  const a = C[i], b = C[i + 1], p = C[i - 1] || a, n = C[i + 2] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h);
  const v = [1, 2, 3, 4, 5, 6].map((j) => {
    const sl = (P, Q) => (Q[0] === P[0] ? 0 : (Q[j] - P[j]) / (Q[0] - P[0])), lim = (l, r) => (l * r <= 0 ? 0 : 2 * l * r / (l + r));
    const m0 = (C[i - 1] ? lim(sl(p, a), sl(a, b)) : sl(a, b)) * h, m1 = (C[i + 2] ? lim(sl(a, b), sl(b, n)) : 0) * h;
    return (2 * u ** 3 - 3 * u ** 2 + 1) * a[j] + (u ** 3 - 2 * u ** 2 + u) * m0 + (-2 * u ** 3 + 3 * u ** 2) * b[j] + (u ** 3 - u ** 2) * m1;
  });
  return { x: v[0], y: v[1], z: v[2], dist: v[3], tilt: v[4], yaw: v[5] };
}

/* ---- mekanlar: # demir duvar, R güçlendirilmiş, B yanık, N pencere, D kapı, L alçak ön duvar, küçük harf zemin ---- */
const WH = 1.4, YS = 1.2;
const FLOORS = { w: 'f_wood', s: 'floor', h: 'f_white', p: 'plating', e: 'engine', d: 'dark', k: 'f_darkL', g: 'f_grass0', o: 'f_dirt', x: 'hazard', y: 'hazardN', c: 'f_cafe', q: 'scorch', r: 'broken' };
const mkSet = (rows) => {
  const cell = (x, z) => (rows[z] && rows[z][x]) || ' ', wall = (c) => '#RBNDL'.includes(c), top = {};
  rows.forEach((r, z) => [...r].forEach((c, x) => { if (wall(c)) top[x + ',' + z] = (wall(cell(x, z - 1)) ? 1 : 0) | (wall(cell(x, z + 1)) ? 2 : 0) | (wall(cell(x + 1, z)) ? 4 : 0) | (wall(cell(x - 1, z)) ? 8 : 0); }));
  return { rows, cell, wall, top };
};
const SETS = {
  room: mkSet(['########D##', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', '#wwwwwwwww#', 'LLLLLLLLLLL']),
  corr: mkSet(['###NNN###N#D#N###NNN###', '#sssssssssssssssssssss#', '#sssssssssssssssssssss#', '#sssssssssssssssssssss#', '#sssssssssssssssssssss#', 'LLLLLLLLLLLLLLLLLLLLLLL']),
  lab: mkSet(['######NNN#####', '#hhhhhhhhhhhh#', '#hhhhhhhhhhhh#', '#hhhhhhhhhhhh#', '#hhhhhhhhhhhh#', 'LLLLLLLLLLLLLL']),
  maint: mkSet(['B##B###B##B', '#ppprppppp#', '#ppppppprp#', '#prppppppp#', '#ppppppppp#', 'LLLLLLLLLLL']),
  garden: mkSet(['####NNNN#NNNN##', ...Array(6).fill('#ggggggggggggg#'), 'LLLLLLLLLLLLLLL']),
  core: mkSet(['RRRRRNNNRRRRR', 'ReeeeeeeeeeeR', 'ReeeexxxeqeeR', 'ReeeedddeeeeR', 'ReqeedddeeeeR', 'ReeeedddeeqeR', 'ReeeeyyyeeeeR', 'ReeeeeeeeeeeR', 'LLLLLLLLLLLLL']),
  bridge: mkSet(['R#D#NNNNNNNNN#R', 'RkkkkkkkkkkkkkR', 'RkkkkkkkkkkkkkR', 'RkkkkkkkkkkkkkR', 'RkkkkkkkkkkkkkR', 'RkkkkkkkkkkkkkR', 'LLLLLLLLLLLLLLL']),
};

/* ---- çizim takımı ---- */
function kit(E, rt, calm) {
  const q = E.quad, UP = [0, 1, 0], S = [0, 0, 1], K = { rt, calm, lights: [], say: [], hud: [], q };
  K.flat = (n, x0, z0, x1, z1, y, o = {}, m = 0) => q(m, n, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], { n: UP, ...o });
  K.face = (n, x0, x1, y0, y1, z, o = {}, m = 0) => q(m, n, [[x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z]], { n: S, ...o });
  K.bb = (n, x, z, o = {}, m = 0) => {                                      // dik kart; foot: ayaktan eğilir, yoksa ortasından döner
    const s = SPR[n]; if (!s) throw new Error('sprite yok: ' + n);
    const k = o.s || 1, w = s.w / 32 * k * (o.sx || 1), cut = o.cut || 0, h = (s.h - cut) / 32 * k * YS * (o.sy || 1), y = o.y || 0;   // cut: üstten kesilen piksel
    let p = [[-w / 2, h], [w / 2, h], [w / 2, 0], [-w / 2, 0]];
    if (o.rot) { const c = Math.cos(o.rot), i = Math.sin(o.rot), hh = o.foot ? 0 : h / 2; p = p.map(([a, b]) => { b -= hh; return [a * c - b * i, a * i + b * c + (o.foot ? 0 : o.pivot ?? h / 2)]; }); }
    q(m, n, p.map(([a, b]) => [x + a, y + b, z]), cut ? { ...o, crop: [0, cut, s.w, s.h] } : o);
  };
  K.shadow = (x, z, r = .42, a = .8) => K.flat('blob', x - r, z - r * .62, x + r, z + r * .62, .014, { a }, 1);
  K.spark = (x, y, z, r, c, a = 1, g = 1, ry = r) => q(2, 'white', [[x - r, y + ry, z], [x + r, y + ry, z], [x + r, y - ry, z], [x - r, y - ry, z]], { tint: c, a, e: g });
  K.bit = (x, y, z, r, c, a = 1) => q(1, 'white', [[x - r, y + r, z], [x + r, y + r, z], [x + r, y - r, z], [x - r, y - r, z]], { tint: c, a, e: .5 });
  K.light = (x, y, z, r, c, i, more) => { if (i > .01) K.lights.push({ x, y, z, r, c, i, ...more }); };
  K.glow = (x, y, z, r, c, a) => q(2, 'halo', [[x - r, y + r, z], [x + r, y + r, z], [x + r, y - r, z], [x - r, y - r, z]], { tint: c, a, e: .3 });
  K.prop = (n, x, z, o = {}) => { K.shadow(x, z - .02, (SPR[n].w / 32) * .55 * (o.s || 1), .7); K.bb(n, x, z, o); };
  K.tell = (s, x, z, a, b, t, col = '#ffffff', y = 1.35) => { if (t >= a && t <= b) K.say.push({ s, x, y, z, k: ss(a, a + .12, t), a: 1 - ss(b - .15, b, t), col }); };
  K.arc = (A, B, st, w, col) => { let p = A; for (let k = 1; k <= 7; k++) { const u = k / 7, j = k < 7 ? .24 : 0, n = A.map((v, i) => lerp(v, B[i], u) + (hash(st, k + i * 9) - .5) * j); q(2, 'white', [[p[0], p[1] + w, p[2]], [n[0], n[1] + w, n[2]], [n[0], n[1] - w, n[2]], [p[0], p[1] - w, p[2]]], { tint: col, a: 1, e: 1 }); p = n; } };
  K.burst = (x, y, z, dt, n, c, sp = 3, seed = 0, r = .035, blood) => { if (dt >= 0) for (let i = 0; i < n; i++) {
    const a = hash(i, seed + 1) * TAU, v = sp * (.3 + hash(i, seed + 2)), l = .35 + hash(i, seed + 3) * .6; if (dt > l) continue;
    const X = x + Math.cos(a) * v * dt, Y = Math.max(.02, y + (hash(i, seed + 4) * 1.6 - .2) * v * .5 * dt * 2 - 5 * dt * dt), Z = z + Math.sin(a) * v * dt * .6 + .02;
    blood ? K.bit(X, Y, Z, r, c) : K.spark(X, Y, Z, r, c, 1 - dt / l); } };
  K.rug = (nm, x0, z0, x1, z1) => { for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) { const n = z > z0, s = z < z1 - 1, e = x < x1 - 1, w = x > x0; let k = (n ? 1 : 0) | (s ? 2 : 0) | (e ? 4 : 0) | (w ? 8 : 0); if (n && e) k |= 16; if (s && e) k |= 32; if (s && w) k |= 64; if (n && w) k |= 128; K.flat(nm + k, x, z, x + 1, z + 1, .006); } };
  // klon: gövde + ayrı atkı katmanı. sc: atkının kana boyanma oranı (0 siyah, 1 kıpkırmızı)
  K.actor = (skin, x, z, dir, o = {}) => {
    const X = x + (o.shake ? (hash(Math.floor(rt * 24), o.seed || 1) - .5) * o.shake : 0), y = o.y || 0;
    if (!o.noShadow) K.shadow(x, z, .36);
    const c = { rot: o.rot || 0, foot: o.foot, pivot: o.pivot, y, e: o.e ?? .16, tint: o.tint, sy: o.sy };
    K.bb(`${skin}_${dir}0`, X, z, c);
    if (o.sc != null) K.bb(`sc${Math.round(clamp(o.sc) * 8)}_${dir}`, X, z + .004, c);
    if (o.hold) for (const h of o.hold) K.bb(h + dir, X, z + (dir === 'n' ? -.004 : .008), c);
  };
  // boyundan damlayan kan: önce düşer, sonra yerde leke olarak kalır
  K.drips = (path, a, t, every, seed = 0) => { for (let i = 0; a + i * every < t && i < 60; i++) {
    const t0 = a + i * every, p = at(path, t0), d = t - t0, dx = (hash(i, seed) - .5) * .3;
    if (d < .4) K.bit(p.x + dx, Math.max(.02, .72 - 5 * d * d), p.z + .03, .028, [.8, .05, .06]);
    else { const s = SPR['drip' + (1 + i % 5)]; K.flat('drip' + (1 + i % 5), p.x + dx - .5, p.z - .45, p.x + dx + .5, p.z + .55, .012, { crop: [0, 0, s.w, s.h] }, 1); } } };
  K.pool = (x, z, k, n = 1) => { if (k > 0) K.flat('blood' + n, x - .75 * k, z - .6 * k, x + .75 * k, z + .6 * k, .013, {}, 1); };
  return K;
}
function drawSet(K, set, o = {}) {
  const { rows, cell, wall, top } = set, door = o.door || 0;
  rows.forEach((r, z) => [...r].forEach((c, x) => {
    if (!wall(c)) { let f = FLOORS[c]; if (c === 'g') f = 'f_grass' + Math.floor(hash(x, z + 3) * 3); if (f) K.flat(f, x, z, x + 1, z + 1, 0); return; }
    const h = c === 'L' ? .3 : WH, crop = [0, 0, 32, 40 * h / WH], rein = c === 'R', tex = c === 'B' ? 'wallBurn' : rein ? 'wallR' : 'wall';
    K.flat((rein ? 'rw' : 'iw') + top[x + ',' + z], x, z, x + 1, z + 1, h, { tint: [1.2, 1.22, 1.28] });
    const open = (a, b) => { const k = cell(x + a, z + b); return !wall(k) || (k === 'L' && c !== 'L'); };
    if (open(0, 1)) {
      if (c === 'N') { K.face('winFrame', x, x + 1, 0, h, z + 1); K.face('glass', x, x + 1, 0, h, z + .98, {}, 1); }
      else if (c === 'D') {
        K.flat('dark', x, z, x + 1, z + 1, 0); K.face('white', x, x + 1, 0, h, z + .06, { tint: o.doorCol || [.03, .03, .05], e: 1 });
        K.face('wall', x, x + 1, h - .28, h, z + 1, { crop: [0, 0, 32, 8] }); K.face((o.doorSpr || 'door') + Math.round(door * 7), x, x + 1, 0, 1.12, z + .9);
      } else K.face(tex, x, x + 1, 0, h, z + 1, { crop });
    }
    if (open(1, 0)) K.q(0, tex, [[x + 1, h, z + 1], [x + 1, h, z], [x + 1, 0, z], [x + 1, 0, z + 1]], { n: [1, 0, 0], crop });
    if (open(-1, 0)) K.q(0, tex, [[x, h, z], [x, h, z + 1], [x, 0, z + 1], [x, 0, z]], { n: [-1, 0, 0], crop });
  }));
  for (const [x, v, col] of o.lamps || []) { const s = SPR.lampOn, w = s.w / 32; K.face(v > .3 ? 'lampOn' : 'lampOff', x - w / 2, x + w / 2, 1.16, 1.16 + s.h / 32 * YS, 1.02); K.light(x, 1.2, 1.8, 6.8, col || [1, .95, .86], v); }
}

/* ---- tekrar kullanılan mekan donanımları ---- */
function room(K, t, o) {                                                     // Joseph'in odası
  const lv = o.lamp ?? .55, on = Math.floor(K.rt * 5) % 4;
  drawSet(K, SETS.room, { door: o.door, doorCol: o.doorCol, lamps: [[6.6, lv * (o.lampK ?? 1)]] });
  K.rug('carpet', 4, 3, 8, 5);
  K.prop('bed', 1.75, 2.75, { s: 1.15 }); K.prop('table', 7.35, 1.55, {}); K.bb('deskLamp', 7.4, 1.6, { y: .62, s: .8 }); K.light(7.4, 1, 2.1, 3.4, [1, .75, .42], o.desk ?? .8);
  K.prop('locker', 9.4, 1.35, { s: 1.1 }); K.prop('chair', 8.7, 4.3, { flip: 1 }); K.prop('plant1', 1.4, 5.3, {});
  if (!o.scarves) { K.bb('posHelp', 2.4, 1.02, { y: .42 }); K.bb('posSafe', 3.7, 1.02, { y: .45 }); }
  if (o.pod) {
    const pop = o.pop || 0, bad = o.pod === 'B';
    K.prop(o.pod === '0' ? 'pod0' : `pod${o.pod}${on}`, 5.55, 1.75, { s: 1.45, sx: 1 + pop * .12, sy: 1 + pop * .08 });
    if (o.pod !== '0') { K.light(5.55, .9, 2.35, 4.6, bad ? [1, .16, .1] : [.65, 1, .25], (o.podI ?? 1) * (.85 + .15 * Math.sin(K.rt * 5)) + pop * 1.4); K.glow(5.55, 1, 1.9, 1.1 + pop, bad ? [1, .15, .1] : [.6, 1, .3], .16 + pop * .5); }
  }
}
function core(K, t, stress) {                                               // reaktör odası
  const lc = mix3([1, .78, .28], [1, .2, .08], stress), smC = mix3([.92, .9, .85], [1, .42, .3], stress), rt = K.rt, beat = .85 + .15 * Math.sin(rt * (3 + stress * 6));
  drawSet(K, SETS.core, {}); K.prop('console' + (stress > .5 ? 'Red' : ''), 9.6, 1.5); K.prop('canister', 11.4, 2.2, { s: 1.1 }); K.prop('canister', 11.3, 6.6, { s: 1.1 });
  const rods = [[4.7, 3], [8.3, 3], [3.7, 6.5], [9.3, 6.5]]; for (const [x, z] of rods) K.prop('rod', x, z);
  K.shadow(6.5, 4.45, 1.1, .9); K.bb('sm' + Math.floor(rt * 9) % 3, 6.5, 4.5, { s: 1.6 + stress * .06 * Math.sin(rt * 22), tint: smC });
  K.light(6.5, 1.1, 4.9, 8, lc, (.7 + stress) * beat); K.light(6.5, 1.1, 3.9, 5, lc, .6 * beat); K.glow(6.5, 1, 4.52, 1.8 + stress * .8, lc, (.1 + stress * .2) * beat);
  for (let i = 0; i < 16; i++) { const k = (rt * (.25 + hash(i, 1) * .3 + stress * .4) + hash(i, 2)) % 1, a = hash(i, 3) * TAU + rt * .6; K.spark(6.5 + Math.cos(a) * (.5 + k * .6), .2 + k * 2, 4.5 + Math.sin(a) * .5, .024, lc, 1 - k); }
  if (stress > .4) for (let i = 0; i < 3; i++) { const st = Math.floor(rt * 9) + i * 31; if (hash(st, 5) > stress * .7) continue; const e = rods[Math.floor(hash(st, 6) * 4)]; K.arc([6.5, 1.1, 4.55], [e[0], 1.1, e[1] + .05], st, .026, [1, .85, .6]); }
  if (stress > .3) for (const [x, z, i, s] of [[2.5, 4.4, 0, .9], [9.4, 2.4, 1, 1], [10.6, 5.3, 2, .8], [3, 1.8, 3, .7], [8.9, 6.8, 4, .75]]) { K.bb('flame' + (Math.floor(rt * 9) + i) % 4, x, z, { s: s * (.7 + stress * .4), e: .5, flip: i % 2, tint: [.8, .72, .7] }, 2); K.light(x, .45, z + .2, 2.6, [1, .5, .12], .5 * stress); }
  for (const x of [1.8, 11.2]) { K.bb(stress > .5 ? 'fireOn' : 'fireOff', x, 1.02, { y: .55 }); K.light(x, .9, 1.7, 5, [1, .1, .06], stress * (.3 + .7 * (K.calm ? .5 : .5 + .5 * Math.sin(rt * TAU)))); }
}
function corridor(K, o = {}) {
  drawSet(K, SETS.corr, { door: o.door, doorCol: o.doorCol, lamps: [[1.8, 1], [7.5, 1], [15.5, 1], [21, 1]].map(([x, v]) => [x, v * (o.lamp ?? 1), o.lampCol]) });
  K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5);
  K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('posWork', 1.5, 1.03, { y: .4 }); K.bb('exting', 8.6, 1.03, { y: .35 }); K.bb('intercom', 14.5, 1.03, { y: .5 }); K.bb('posNT', 10.5, 1.03, { y: .42 });
}
function garden(K) {
  drawSet(K, SETS.garden, { lamps: [[2, .75, [.85, 1, .75]], [8.5, .55, [.85, 1, .75]], [13.4, .6, [.85, 1, .75]]] });
  for (let i = 0; i < 40; i++) { const x = 1 + Math.floor(hash(i, 60) * 13), z = 1 + Math.floor(hash(i, 61) * 6); if (x > 4 && x < 8 && z > 2 && z < 6 && i % 3) continue; K.flat((x > 7 ? 'vineM' : 'vineL') + (1 + i % 3), x, z, x + 1, z + 1, .008, {}, 1); }
  for (const x of [8, 9, 10, 12, 13]) K.face('vineL' + (1 + x % 3), x, x + 1, .1, 1.3, 1.03, {}, 1);
  for (const [n, x, z] of [['sunf', 1.7, 1.9], ['toma', 3, 1.9], ['wheat', 1.7, 3.4]]) { K.prop('tray', x, z, { s: 1.05 }); K.bb(n, x, z + .02, { y: .38 }); }
  K.prop('hydrobe', 4.6, 1.4, { s: 1.12 }); K.light(4.6, .7, 2, 2.8, [.3, 1, .4], .6); K.prop('bud', 12.6, 5.4, { s: 1.1 }); K.prop('bud', 9.4, 2.2, {}); K.prop('bud', 5.4, 6.4, { s: .8 });
}
function bridge(K, t, alarm) {
  drawSet(K, SETS.bridge, { door: K.door || 0, doorSpr: 'doorCmd', lamps: [[3.6, .5], [13.6, .5]] }); K.rug('carpet_royalblue', 5, 2, 12, 6);
  for (const [n, x] of [['command', 5.2], ['commRed', 6.6], ['comm', 8.5], ['commRed', 10.4], ['command', 11.8]]) { K.prop(n, x, 1.55); K.light(x, .8, 2.1, 2.6, n === 'commRed' ? [1, .3, .2] : [.35, .6, 1], .55); }
  K.prop('bridgeChair', 8.5, 2.5, { s: 1.15 }); K.prop('plant5', 1.6, 5.2); K.prop('plant5', 13.4, 5.2);
  const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); for (const x of [1.5, 13.3]) { K.bb('fireOn', x, 1.02, { y: .55 }); K.light(x, .9, 1.8, 6.5, [1, .1, .06], alarm * (.35 + .75 * p)); }
}
const COL = { joe: '#ffb3ab', op: '#ff4a3f', dealer: '#d8d2c4' }, DOORLIT = [1, .97, .9];

/* ---- sahneler ---- */
const FILM = [
  { t: [0, 6], cam: [[0, 4.6, .4, 3.2, 13, 42, 9], [3, 3.4, .5, 3.7, 7.6, 36, 4], [6, 3.1, .55, 4, 4.6, 31, 0]], draw(K, t) {     // odasında, köşede
    const fl = inR(t, 4.4, 4.75) ? (hash(Math.floor(t * 20), 1) > .5 ? 1 : .15) : 1, j = hit(t, 4.45, 9);
    room(K, t, { lamp: .5, lampK: fl, desk: .75 }); K.actor('joe', 3.1 - ss(4.45, 4.7, t) * .3, 4.1, t < 1.6 ? 'w' : t < 2.6 ? 'e' : 's', { sc: 0, shake: .05 + j * .08, y: j * .14, sy: .96 });
    K.tell('!', 2.8, 4.1, 4.45, 5.1, t, '#ff5a4e'); return { amb: [.2, .21, .3], set: 'room' }; } },
  { t: [6, 10], cam: [[0, 5.4, .5, 2.6, 7.6, 36, -4], [1.4, 7, .5, 2.7, 6, 33, 0], [4, 7.6, .4, 2.7, 5, 30, 0]], draw(K, t) {        // koridorda fare
    corridor(K); const P = [[0, 3.6, 2.9, 'e'], [1.5, 6.7, 2.9, 'e'], [2.15, 6.7, 2.9, 'e'], [3.2, -1, 2.9, 'w']], p = at(P, t), M = at([[0, 11.5, 3.1, 'w'], [1.5, 8.5, 3.1, 'w'], [4, 8.5, 3.1, 'w']], t), j = Math.sin(ss(1.62, 2.1, t) * Math.PI);
    if (p.x > .9) K.actor('joe', p.x, p.z, p.dir, { sc: 0, shake: .04, y: j * .45, rot: t > 2.15 ? .22 : 0, foot: 1 });
    K.shadow(M.x, M.z, .16); K.bb('mouse_w', M.x, M.z, {}); K.tell('!', 6.7, 2.9, 1.6, 2.2, t, '#ff5a4e', 1.75); K.tell('Cik?', 8.5, 3.1, 2.7, 3.7, t, '#c9d2dc', .6);
    if (t > 2.15) for (let i = 0; i < 5; i++) { const d = t - 2.15 - i * .12; if (d > 0 && d < .4) K.bit(6.7 - i * .7, .08 + d * .4, 2.95, .06 + d * .12, [.7, .7, .72], .5 - d); }
    return { amb: [.4, .42, .48], set: 'corr' }; } },
  { t: [10, 14], cam: [[0, 9.4, .6, 2.6, 7, 34, 7], [4, 4.8, .6, 2.8, 7.2, 34, -3]], draw(K, t) {                                      // makineyi çalıyor
    const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); drawSet(K, SETS.lab, { lamps: [[4.4, .12], [11, .12]] });
    for (const x of [3.5, 10.4]) { K.bb('fireOn', x, 1.02, { y: .55 }); K.light(x, .9, 1.8, 7.5, [1, .1, .06], .35 + 1.1 * p); }
    K.prop('pod0', 12, 1.7, { s: 1.35 }); K.prop('pod0', 1.7, 1.7, { s: 1.35 }); K.prop('comm', 5.4, 1.5); K.prop('command', 9.2, 1.5); K.light(5.4, .8, 2, 2.6, [.35, .6, 1], .6); K.light(9.2, .8, 2, 2.6, [.35, .6, 1], .6);
    const step = Math.floor(t * 4) + ss(0, .7, (t * 4) % 1), x = 9.6 - step * .42; for (let i = 0; i < 20; i++) { const X = 10.6 - i * .42; if (X > x + 1.5) K.flat('white', X - .16, 3.42, X + .16, 3.45, .01, { tint: [.25, .25, .28] }); }
    K.actor('joe', x - .75, 3.35, 'e', { sc: 0, rot: .2, foot: 1, shake: .03 }); K.prop('podA' + Math.floor(K.rt * 5) % 4, x + .5, 3.3, { s: 1.35, rot: Math.sin(t * TAU * 2) * .03, foot: 1 }); K.light(x + .5, .8, 3.9, 3.4, [.65, 1, .25], .9);
    K.tell('Özür dilerim, özür dilerim...', x - .75, 3.35, .8, 3.4, t, COL.joe); return { amb: [.17, .15, .22], set: 'lab', shake: hit((t * 4) % 1 / 4, 0, 9) * .12 }; } },
  { t: [14, 20], cam: [[0, 5.6, .7, 2.8, 5.6, 33, 0], [2.3, 5.2, .6, 3, 7, 36, 0], [3, 5.4, .5, 3, 8.4, 38, 4], [6, 3.4, .55, 3.7, 6, 34, 2]], draw(K, t) {   // korkak kopyalar
    const door = ss(3, 3.25, t) - ss(5.2, 5.5, t), pop = [.5, 1, 1.5, 2].reduce((a, v) => a + hit(t, v, 8), 0), fear = ss(3.2, 3.8, t);
    room(K, t, { pod: 'A', pop, door, doorCol: DOORLIT, lamp: .6 }); K.light(8.5, .9, 1.7, 7, [1, .97, .9], door * 1.6);
    const spots = [[4.2, 2.9, 1.9, 4], [6.9, 2.9, 2.5, 4.7], [4.9, 3.7, 3.1, 3.9], [6.4, 3.9, 3.7, 4.6]];
    spots.forEach(([a, b, c, d], i) => { const t0 = .5 + i * .5; if (t < t0) return; const o = ss(t0, t0 + .3, t), x = lerp(lerp(5.55, a, o), c, fear), z = lerp(lerp(2.1, b, o), d, fear), mv = inR(t, 3.2, 3.8);
      K.actor('joe', x, z, mv ? 'w' : t > 3.8 ? 'e' : 's', { sc: 0, shake: .05, seed: i + 3, y: Math.sin(o * Math.PI) * .3 }); });
    const m = inR(t, 3.25, 3.9); K.actor('joe', lerp(7.6, 1.35, ss(3.25, 3.9, t)), lerp(4.2, 4.55, fear), m ? 'w' : t > 3.9 ? 'e' : t < 3 ? 'w' : 'n', { sc: 0, shake: .05});
    K.tell('Sen git.', 3.7, 4.6, 4, 5, t, COL.joe); K.tell('Hayır sen git.', 1.9, 4, 4.5, 5.9, t, COL.joe, 1.6); return { amb: [.24, .25, .33], set: 'room', punch: pop }; } },
  { t: [20, 24], cam: [[0, 5.6, .6, 3, 7.4, 35, -7], [2, 5.4, .65, 3, 5.2, 31, 0], [4, 5.4, .7, 3, 4.4, 30, 3]], draw(K, t) {            // kara borsa
    const fl = hash(Math.floor(K.rt * 9), 4) > .16 ? 1 : .25; drawSet(K, SETS.maint, { lamps: [[5.5, .85 * fl, [1, .74, .42]]] });
    K.prop('crate', 9.2, 1.7); K.prop('canister', 1.7, 1.7, { s: 1.1 }); K.prop('crate', 8.8, 3.9, { s: .9 }); K.bb('paper', 3.2, 3.9, {}); K.prop('toolbox', 7.6, 1.5);
    const p = at([[0, 1.6, 3.1, 'e'], [1.1, 4.7, 3.1, 'e'], [9, 4.7, 3.1, 'e']], t), g = ss(1.9, 2.4, t), c = ss(2.5, 3, t);
    K.actor('joe', p.x, p.z, p.dir, { sc: 0, shake: .05 }); K.actor('dealer', 6.3, 3.05, 'w', {});
    if (inR(t, 1.7, 2.45)) K.bb('cash', lerp(5, 6, g), 3.15, { y: .5 + Math.sin(g * Math.PI) * .12, e: .3 });
    if (t > 2.4) { K.bb('chip', lerp(6, 5.05, c), 3.16, { y: .5 + Math.sin(c * Math.PI) * .18, e: .7, s: 1.1 }); K.glow(lerp(6, 5.05, c), .62, 3.14, .4, [1, .35, .3], .5); K.light(lerp(6, 5.05, c), .6, 3.5, 1.8, [1, .3, .3], .6); }
    K.tell('İade yok.', 6.3, 3.05, 2.6, 3.9, t, COL.dealer); return { amb: [.13, .12, .17], set: 'maint' }; } },
  { t: [24, 28], cam: [[0, 5.6, .7, 2.2, 5, 30, -4], [2, 5.55, .75, 2, 3.6, 27, 0], [4, 5.55, .8, 1.9, 2.9, 25, 0]], draw(K, t) {       // çip takılıyor
    const bad = t > 1.5, sh = ss(1.5, 3.4, t); room(K, t, { pod: bad ? 'B' : 'A', lamp: bad ? .25 : .6, lampK: bad && hash(Math.floor(K.rt * 11), 2) > .5 ? .3 : 1, pop: hit(t, 1.5, 5), podI: 1 + sh, desk: bad ? .2 : .7 });
    if (t < 1.5) { const k = ss(.2, 1.4, t); K.bb('chip', lerp(6.7, 5.75, k), lerp(2.7, 2, k), { y: lerp(.75, .28, k), s: 1.1, e: .8 }); K.glow(lerp(6.7, 5.75, k), lerp(.85, .38, k), lerp(2.7, 2, k) + .01, .4, [1, .4, .3], .4); K.actor('joe', 7.1, 2.8, 'w', { sc: 0, shake: .06 }); }
    else { K.actor('joe', 7.1 + ss(1.5, 1.8, t) * .5, 2.8, 'w', { sc: 0, shake: .09 }); K.burst(5.7, .5, 1.95, t - 1.5, 40, [1, .7, .3], 3, 4); for (let i = 0; i < 2; i++) { const st = Math.floor(K.rt * 10) + i * 17; if (hash(st, 5) < .3 + sh * .4) K.arc([5.2 + hash(st, 1) * .7, .3, 1.9], [5.1 + hash(st, 2) * .9, 1.5, 1.9], st, .012, [1, .7, .6]); } }
    for (let i = 0; i < 9; i++) { const d = t - 1.8 - i * .22; if (d > 0) { const x = 5.2 + hash(i, 8) * .7; d < .35 ? K.bit(x, Math.max(.02, .55 - 5 * d * d), 2.05, .025, [.8, .05, .06]) : K.flat('drip' + (1 + i % 5), x - .5, 1.65, x + .5, 2.65, .012, {}, 1); } }
    return { amb: mix3([.24, .25, .33], [.22, .1, .13], sh), set: 'room', shake: sh * .25, flash: hit(t, 1.5, 8) * .4, fade: 1 - ss(3.45, 3.5, t) }; } },

  { t: [28, 32], cam: [[0, 11.5, .6, 2.6, 7.4, 26, 0], [1.95, 11.5, .65, 3.2, 5.2, 24, 0], [2, 11.5, .82, 3.2, 2.9, 20, 0], [4, 11.5, .82, 3.2, 2.5, 20, 0]], draw(K, t) {   // kapıdan çıkış, kanayan boyunlar
    corridor(K, { door: 1, doorCol: DOORLIT, lamp: .22 }); K.light(11.5, 1, 1.5, 9, DOORLIT, 1.7); K.light(11.5, 1.4, 5, 7, [1, .3, .25], .7); K.glow(11.5, .7, 1.05, 1.7, DOORLIT, .35);
    [['bot', -1.2, .25], ['sci', -.4, .1], ['cap', .4, 0], ['sec', 1.2, .18]].forEach(([n, dx, d], i) => { const k = ss(d, 1.6 + d, t), P = [[0, 11.5 + dx * .55, 1.3], [1.8, 11.5 + dx, 3.2 + (i % 3 ? .16 : 0), 's'], [9, 11.5 + dx, 3.2 + (i % 3 ? .16 : 0), 's']], p = at(P, t);
      K.actor(n, p.x, p.z, 's', { sc: ss(1.6, 4.4, t) * .5}); K.drips([[0, p.x, p.z]], 1.9 + i * .13, t, .42, i); });
    return { amb: [.2, .18, .24], set: 'corr', punch: hit(t, 0) + hit(t, 2) }; } },

  { t: [32, 40], freeze: [5.05, 1.45], end: ['ÖLDÜ', 'Bitkiyi sevmek istedi'], cam: [[0, 3.6, .6, 4.4, 8.6, 36, -8], [2, 6, .6, 4, 6.6, 34, 0], [3.5, 7, .7, 3.9, 5, 30, 3], [5, 7.4, .75, 3.9, 3.9, 28, 5], [5.1, 7.4, .75, 3.9, 3.6, 28, 5], [6.6, 7, .5, 4.2, 4.8, 33, 0]], draw(K, t) {   // botanikçi
    garden(K); const P = [[0, 2.2, 4.5, 'e'], [2, 7, 4, 'e'], [9, 7, 4, 'e']], p = at(P, t), b = t - 5, sc = lerp(.35, 1, ss(.3, 4.9, t)), lun = ss(4.82, 5, t) - ss(5.5, 6, t), chew = t > 5 ? Math.abs(Math.sin((t - 5) * 9)) * .12 * (1 - ss(6.2, 6.6, t)) : 0, sw = Math.sin(K.rt * 3) * .04;
    for (const [x, z, s, d, i] of [[11, 3, 1.2, 'w', 1], [10.4, 5.4, 1.1, 'w', 2], [12.4, 2.2, 1, 's', 3]]) K.prop('trap_' + d, x, z, { s, rot: Math.sin(K.rt * 2.4 + i) * .06, foot: 1 });
    K.prop('trap_w', lerp(8.75, 7.65, lun), 4 + .05, { s: 1.75 * (1 + ss(4.4, 5, t) * .12), rot: sw + lun * .28, foot: 1, sx: 1 + chew, sy: 1 - chew });
    K.drips(P, .4, Math.min(t, 5), .3, 2);
    if (t < 5) K.actor('bot', p.x, p.z, p.dir, { sc, rot: -.12 * ss(4, 4.6, t), foot: 1 });
    else { const g = ss(.3, .65, b), cut = Math.round(lerp(13, 31, g)); if (g < 1) K.bb('bot_e0', lerp(6.55, 6.95, g), 4.16, { cut, rot: -2.25 + Math.sin(t * 34) * .16, pivot: lerp(1.4, 1.15, g), e: .3 }); K.burst(7.2, .9, 4.2, b, 46, [.8, .04, .06], 3.4, 7, .04, 1); K.pool(7, 4.35, ss(.05, .6, b), 1); const k = ss(.7, 1.2, b); if (k) K.bb('scarf8', lerp(6.95, 6.2, k), lerp(4.2, 4.7, k), { y: .8 * (1 - k) + Math.sin(k * Math.PI) * .7, rot: (1 - k) * 6, s: 1 }); }
    K.tell('Ne tatlı şeysin sen.', 7, 4, 2.2, 3.4, t); K.tell('Isırmaz bu.', 7, 4, 3.6, 4.7, t); K.light(p.x + .6, 1.3, 5.4, 4.5, [1, .96, .85], .8); return { amb: [.4, .46, .42], set: 'garden', punch: hit(t, 5) * 1.6, flash: hit(t, 5, 9) * .5, shake: hit(t, 5, 4) }; } },

  { t: [40, 49], freeze: [7.05, 1.45], end: ['ÖLDÜ', 'Bot giymedi'], cam: [[0, 3.4, .7, 5, 9.4, 37, -9], [1.6, 4.9, .7, 4.8, 6, 32, -3], [2.9, 5.3, .7, 4.8, 4.6, 29, 0], [4.9, 5.4, .75, 4.9, 4, 28, 2], [6.2, 5.8, .75, 4.9, 4.8, 30, 0], [7, 6.2, .8, 4.8, 4, 28, -2], [7.6, 6, .6, 5, 6, 34, 0]], draw(K, t) {   // bilim adamı
    const fix = ss(2.9, 5, t), stress = 1 - fix * .85, b = t - 7, P = [[0, 1.3, 5.9, 'e'], [1.6, 5, 4.95, 'e'], [9, 5, 4.95, 'e']], p = at(P, t), sl = clamp((t - 6) / 1), x = p.x + sl * sl * 1.35, sc = lerp(.35, 1, ss(.3, 6.8, t));
    core(K, t, stress); K.drips(P, .4, Math.min(t, 6.6), .3, 5);
    for (let i = 0; i < 46; i++) { const k = (K.rt * (.8 + hash(i, 21)) + hash(i, 22)) % 1, a = hash(i, 23) * TAU, r = (1 - k * k) * 4.4 + .5, d = [Math.cos(a), Math.sin(a) * .7]; K.spark(6.5 + d[0] * r, .15 + hash(i, 24) * 1.3 * (1 - k * .3), clamp(4.5 + d[1] * r, 1.1, 7.8), .02, [1, .8, .6], .6 * Math.sin(k * Math.PI)); }
    if (inR(t, 2.9, 5)) { const f = K.calm ? .7 : .6 + .4 * noise1(t * 14, 3); K.light(5.6, .7, 5.3, 4, [.62, .82, 1], 1.3 * f); K.glow(5.55, .6, 5, .3, [.75, .9, 1], f); for (let i = 0; i < 22; i++) { const l = .35 + hash(i, 31) * .4, u = t / l + hash(i, 32), k = u % 1, c = Math.floor(u), a = hash(c, i) * TAU, d = k * l, s = .5 + hash(i, c) * 1.6; K.spark(5.55 + Math.cos(a) * s * d, Math.max(.02, .6 + Math.sin(a) * s * d - 3.2 * d * d), 5.02 + d, .02, [1, .8 - k * .4, .4], 1 - k * .7); } }
    const dir = t < 1.6 ? 'e' : t < 2.8 ? 's' : t < 5.1 ? 'e' : 's';
    if (t < 7) K.actor('sci', x, 4.95, dir, { sc, rot: sl * .5 + (inR(t, 2.9, 5) ? -.08 - .05 * Math.sin(t * 25) : 0), foot: 1, hold: t < 5.6 ? ['wrench_r'] : null, y: 0 });
    else { const k = ss(0, 1.2, b), i = Math.min(6, Math.floor(b * 7)); K.bb('ash' + i, 6.35, 4.95, { e: .3 }); for (let j = 0; j < 40; j++) { const u = b * (.5 + hash(j, 71)), y = .2 + hash(j, 72) + u * 1.2; if (u < 1) K.spark(6.35 + (hash(j, 73) - .5) * (.6 + u), y, 5, .025, [1, .6, .25], 1 - u); } if (b > .14) K.bb('scarf8', 6.35 - k * .75 + Math.sin(b * 6) * .12 * (1 - k), 4.98 + k * .8, { y: Math.max(0, .75 * (1 - ss(.1, 1, b))), rot: Math.sin(b * 6) * .3 * (1 - k), s: 1 }); K.glow(6.35, .7, 5.02, 1 + b * 2, [1, .8, .5], hit(b, 0, 4) * .4); }
    if (t > .3) K.hud.push(['KRİSTAL %' + Math.round(lerp(3, 86, fix)), fix > .5 ? '#7de08a' : '#ff5a4e']);
    K.tell('Manyetik bot mu? Bana mı?', 5, 4.95, 1.7, 2.85, t); K.tell('Ben hesapladım.', 5, 4.95, 3.3, 4.8, t); K.tell('Demiştim.', x, 4.95, 5.15, 6.1, t); K.tell('Hm.', x, 4.95, 6.3, 6.95, t);
    if (inR(t, 5.3, 5.7)) K.glow(5.08, .97, 5, .13, [1, 1, 1], 1 - Math.abs(t - 5.5) * 5);
    return { amb: mix3([.32, .3, .34], [.26, .14, .16], stress), set: 'core', shake: stress * .3 + hit(t, 7, 4), flash: hit(t, 7, 7) * .7, punch: hit(t, 7) * 1.5 }; } },

  { t: [49, 58], freeze: [6.05, 1.45], end: ['ÖLDÜ', 'Zırha kafa attı. Dört kez.'], cam: [[0, 8.6, .6, 2.8, 8.4, 32, 6], [1.5, 11.4, .7, 2.8, 5.6, 29, 0], [2.2, 12.6, .75, 2.8, 4.2, 27, -2], [4.6, 12.5, .75, 2.8, 4, 27, 2], [5.2, 11.6, .7, 2.8, 6, 30, 3], [6, 12.8, .8, 2.8, 3.6, 26, -3], [6.2, 12.8, .8, 2.8, 3.5, 26, -3], [7.6, 12.6, .5, 2.9, 6, 33, 0]], draw(K, t) {   // güvenlik
    const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); corridor(K, { lamp: .55, lampCol: [1, .82, .76] }); for (const x of [9.6, 14.6]) K.light(x, .9, 1.8, 6, [1, .1, .06], .3 + .6 * p);
    const H = [2, 3, 4, 6], P = [[0, 5, 2.9, 'e'], [1.5, 12.1, 2.9, 'e'], [4.4, 12.1, 2.9, 'e'], [5, 9.4, 2.9, 'e'], [5.35, 9.4, 2.9, 'e'], [5.95, 12.2, 2.9, 'e'], [9, 12.2, 2.9, 'e']], q = at(P, t), b = t - 6, sc = lerp(.35, 1, ss(.3, 5.8, t));
    const lean = H.reduce((a, h) => a + (ss(h - .32, h - .16, t) - ss(h - .16, h - .1, t)) * .3 - (ss(h - .1, h, t) - ss(h + .06, h + .3, t)) * .5, 0), n = H.filter((h) => t >= h).length, last = H[n - 1] ?? -9, k = hit(t, last, 10), go = ss(7, 7.6, t);
    K.drips(P, .3, Math.min(t, 6), .28, 9); if (b > .3) K.pool(11.3, 3.1, ss(.3, .9, b), 3);
    const ox = 13.05 + k * .05 + ss(6.9, 8, t) * 1.6; K.actor('op', ox, 2.85, t > 6.9 ? 'e' : 'w', { rot: -k * .05, foot: 1, e: .3 }); K.light(ox - .3, .9, 3.6, 2.4, [1, .5, .45], .5);
    if (b < .06) K.actor('sec', q.x + lean * -.35, q.z, q.move && t > 4.4 && t < 5 ? 'e' : q.dir, { sc, rot: lean, foot: 1 });
    else { const f = clamp((b - .06) / .45), g = f * f; K.actor('sec', lerp(12.2, 11.2, f), 2.95, 's', { sc: 1, rot: 1.57 * g, pivot: lerp(.6, .3, g), noShadow: g > .9, y: Math.sin(f * Math.PI) * .12 }); }
    H.forEach((h, i) => { K.burst(12.62, 1.02, 3, t - h, 14 + i * 5, [1, .85, .5], 3, 20 + i, .025); K.burst(12.55, 1, 3.02, t - h, 6 + i * 8, [.8, .04, .06], 2.4, 40 + i, .035, 1); });
    K.tell('Bir daha.', 12.1, 2.9, 2.35, 2.95, t); K.tell('...', ox, 2.85, 3.3, 3.95, t, COL.op, 1.5); K.tell('Kaskın sertmiş. Güzel.', 11.3, 2.9, 4.2, 5.35, t); K.tell('...', ox, 2.85, 6.7, 7.6, t, COL.op, 1.5);
    return { amb: [.34, .28, .33], set: 'corr', shake: k * (n === 4 ? 1 : .5), punch: k * (n === 4 ? 1.8 : 1), flash: n === 4 ? hit(t, 6, 8) * .6 : k * .12 }; } },

  { t: [58, 68], freeze: [7.55, 1.45], end: ['ÖLDÜ', 'Geri adım atmadı'], cam: [[0, 8.8, .8, 3, 9.6, 34, 10], [1.7, 6.1, .75, 3.2, 9.9, 33, 0], [3.4, 6.2, .72, 3.4, 9.2, 32, 0], [5.8, 5.6, .7, 3.7, 5.2, 29, 0], [7.2, 5.1, .75, 3.8, 4, 26, 2], [7.6, 5.1, .75, 3.8, 3.8, 26, 2], [8.6, 5.7, .5, 3.9, 5.6, 32, 0]], draw(K, t) {   // kaptan
    K.door = ss(.7, .95, t) - ss(2, 2.3, t); bridge(K, t, 1); K.light(2.6, 1, 2.3, 3.2, [.8, .88, 1], .9); const P = [[0, 9.4, 3.9, 'w'], [3.9, 9.4, 3.9, 'w'], [6.2, 5.9, 3.9, 'w'], [12, 5.9, 3.9, 'w']], p = at(P, t), O = [[.9, 2.5, 1.2, 's'], [1.9, 3, 3.1, 'e'], [2.3, 4, 3.85, 'e'], [7.95, 4, 3.85, 'e'], [8.5, 5, 4.2, 'e'], [12, 5, 4.2, 'e']], o = at(O, t), b = t - 7.5;
    const F = [4, 4.25, 4.5, 4.75, 5, 5.25, 5.5, 5.75, 6, 7.5], n = F.filter((f) => t >= f).length, last = F[n - 1] ?? -9, k = hit(t, last, 12), sc = lerp(.35, 1, ss(.3, 6.3, t)), gx = o.x + .55, gy = .52;
    K.drips(P, .4, Math.min(t, 7.5), .22, 12);
    if (t > .8) K.actor('op', o.x - k * .05, o.z, o.dir, { e: .3, hold: ['l6_l', 'l6_r'], rot: k * .05, foot: 1 }); K.light(o.x + .3, .9, o.z + .8, 2.4, [1, .5, .45], .5);
    if (n && t - last < .09) { K.bb('muzzle', gx + .12, o.z + .06, { y: gy - .1, s: 1.1, e: 1 }, 2); K.light(gx + .3, gy, o.z + .4, 6, [1, .8, .45], 2); }
    F.forEach((f, i) => { const d = t - f, T = at(P, f).x - .2; if (d >= 0 && d < .07) { const x = lerp(gx + .2, T, clamp(d / .05)); K.spark(x, gy + .1, 3.95, .22, [1, .85, .4], 1, 1, .02); } K.burst(T + .1, .66, 3.98, d - .04, 9, [.8, .04, .06], 2.2, 60 + i, .035, 1);
      const c = d; if (c >= 0) { const u = Math.min(c, .5); K.bb('white', gx - .1 - u * (.8 + hash(i, 3)), o.z + .15 + u * hash(i, 4), { y: Math.max(.01, .5 + u * 1.6 - 5 * u * u), s: .28, tint: [.95, .7, .25], rot: u * 14 }); } });
    if (b < .06) K.actor('cap', p.x + k * (n < 10 ? .07 : .15), p.z, p.dir, { sc, rot: -k * .16, foot: 1 });
    else { const f = clamp((b - .06) / .5), g = f * f; K.pool(6.6, 4.05, ss(.4, 1, b) * 1.1, 5); K.actor('cap', lerp(5.9, 6.7, f), 3.95, 's', { sc: 1, rot: -1.57 * g, pivot: lerp(.6, .3, g), noShadow: g > .9 }); }
    const dk = ss(0, .4, b); if (t < 7.5) { if (t > 1.9) K.bb('disk', p.x - .3, p.z + .02, { y: .4, s: .7, e: .4 }); } else if (t < 8.45) K.bb('disk', lerp(5.6, 5.45, dk), 4.25, { y: Math.max(0, .4 + Math.sin(dk * Math.PI) * .4 - dk * .4), s: .7, e: .4, rot: (1 - dk) * 5 }); else K.bb('disk', 5.35, 4.23, { y: .45, s: .7, e: .4 });
    K.tell('Diski ver.', o.x, o.z, 2.2, 3.2, t, COL.op, 1.5); K.tell('Gel de al.', p.x, p.z, 3, 3.9, t); K.tell('Bu kadar mı?', p.x, p.z, 6.4, 7.45, t);
    K.light(p.x, 1.2, p.z + 1.2, 3.6, [1, .93, .85], .75); return { amb: [.36, .32, .4], set: 'bridge', shake: k * (n === 10 ? 1 : .35), punch: k * (n === 10 ? 1.8 : .35), flash: n === 10 ? hit(t, 7.5, 8) * .6 : 0 }; } },

  // geriye kalan dört atkı, vuruş başına bir tane
  { t: [68, 68.5], red: .85, cam: [[0, 6.2, .5, 4.7, 3.5, 32, 4], [.5, 6.2, .5, 4.7, 3.1, 32, 4]], draw(K) { garden(K); K.pool(6.4, 4.6, .8, 1); K.bb('scarf8', 6.2, 4.7); K.prop('trap_w', 8.7, 4, { s: 1.8 }); return { amb: [.4, .4, .4], set: 'garden', punch: 0 }; } },
  { t: [68.5, 69], red: .85, cam: [[0, 5.6, .5, 5.8, 3.5, 32, -4], [.5, 5.6, .5, 5.8, 3.1, 32, -4]], draw(K, t) { core(K, t, .1); K.bb('scarf8', 5.6, 5.78); K.bb('ash6', 6.35, 5.2); return { amb: [.4, .4, .4], set: 'core' }; } },
  { t: [69, 69.5], red: .85, cam: [[0, 11.6, .5, 3.3, 3.5, 32, 4], [.5, 11.6, .5, 3.3, 3.1, 32, 4]], draw(K) { corridor(K); K.pool(11.4, 3.1, .9, 3); K.bb('scarf8', 11.6, 3.3); return { amb: [.4, .4, .4], set: 'corr' }; } },
  { t: [69.5, 70], red: .85, cam: [[0, 6.4, .5, 4.2, 3.5, 32, -4], [.5, 6.4, .5, 4.2, 3.1, 32, -4]], draw(K, t) { bridge(K, t, .3); K.pool(6.6, 4, 1, 5); K.bb('scarf8', 6.4, 4.2); return { amb: [.4, .4, .4], set: 'bridge' }; } },

  { t: [70, 88], cam: [[0, 3, .85, 2, 2.6, 22, 0], [3.4, 3, .85, 2, 3, 23, 0], [6.4, 3, .72, 2.1, 5.2, 27, 0], [11, 3.3, .65, 2.3, 6.2, 30, 2], [18, 4.6, .5, 3, 10.5, 38, 7]], draw(K, t) {   // gerçek Joseph ve dört atkı
    const kn = hit(t, 10, 6) + hit(t, 10.35, 6), fl = inR(t, 10, 10.6) ? (hash(Math.floor(t * 18), 1) > .5 ? 1 : .2) : 1, j = hit(t, 10.05, 8);
    room(K, t, { pod: 'B', scarves: 1, lamp: .42, lampK: fl, desk: .55, podI: .55 }); K.light(3, 1.3, 2.7, 3.6, [1, .86, .78], .85);
    [1.45, 2.3, 3.7, 4.55].forEach((x, i) => { K.bb('hang' + i, x, 1.03 + .01, { y: .22, s: 1.05, rot: Math.sin(K.rt * 1.1 + i) * .012 });
      const u = (t * .45 + i * .37) % 1, d = u / .45 * .5; if (u < .3) K.bit(x - .07, Math.max(.02, .3 - 5 * d * d), 1.1, .02, [.8, .05, .06]); K.flat('drip' + (1 + i), x - .55, .65, x + .45, 1.65, .012, {}, 1); K.flat('drip' + (2 + i % 3), x - .5, .72, x + .5, 1.72, .012, {}, 1); });
    K.actor('joe', 3 - ss(10.05, 10.3, t) * .12, 2.15, inR(t, 4.6, 5.4) ? 'w' : inR(t, 5.6, 6.6) ? 'e' : t > 10.1 && t < 12.4 ? 'e' : 's', { sc: 0, shake: .035 + j * .07, y: j * .16 });
    K.tell('!', 2.9, 2.15, 10.05, 10.9, t, '#ff5a4e'); return { amb: [.2, .18, .26], set: 'room', fade: 1 - ss(14.6, 17.4, t) }; } },
];

/* kare dondurma: ölüm anında sahne saati neredeyse durur, müzik saati akmaya devam eder */
const shotAt = (t) => FILM.find((s) => t < s.t[1]) || FILM[FILM.length - 1];
function localTime(s, t) { const l = t - s.t[0]; if (!s.freeze) return l; const [f, n] = s.freeze; return l < f ? l : l < f + n ? f + (l - f) * .035 : l - n * .965; }
const frozen = (s, t) => { if (!s.freeze) return 0; const l = t - s.t[0], [f, n] = s.freeze; return ss(f + .1, f + .2, l) * (l < f + n ? 1 : 0); };

function buildScene(E, t, calm) {
  const s = shotAt(t), lt = localTime(s, t), fr = frozen(s, t), K = kit(E, s.t[0] + lt, calm), cam = camAt(s.cam, lt), r = s.draw(K, lt), rt = t;
  const drop = t >= DROP && t < 68 ? 1 : 0, bp = (t / BEAT) % 1 * BEAT, pulse = drop * hit(bp, 0, 9) * (1 - fr), cut = hit(t - s.t[0], 0, 9) * drop;
  const sh = (calm ? 0 : 1) * (r.shake || 0) * (1 - fr * .8), pun = (calm ? .3 : 1) * ((r.punch || 0) * .07 + pulse * .02);
  cam.dist *= 1 - Math.min(.2, pun) + (calm ? 0 : cut * .09) - fr * .04 * ss(0, 1.5, t - s.t[0] - (s.freeze || [0])[0]);
  cam.x += (noise1(rt * 22, 1) - .5) * sh * .35 + (noise1(rt * .7, 5) - .5) * .05; cam.y += (noise1(rt * 22, 2) - .5) * sh * .28 + (noise1(rt * .6, 6) - .5) * .04; cam.roll = (noise1(rt * 16, 3) - .5) * sh * .04 + fr * .025;
  const set = SETS[r.set];
  return {
    t: rt, lights: K.lights, amb: r.amb, vp: E.camera(cam, E.w / E.h), spaceOff: [cam.x * .5 + cam.yaw * 1.1 + rt * .25, -cam.z * .5 + cam.tilt * .5], shot: s, say: K.say, hud: K.hud, fr,
    solid: (x, z) => { const c = set.cell(x, z); return set.wall(c) && c !== 'L' && c !== 'N' && !(c === 'D' && r.set !== 'x' && (K.door || 0) > .5); },
    flash: Math.min(.8, (r.flash || 0) * (1 - fr) * (calm ? .25 : 1) + (calm ? 0 : cut * .16)), ab: (sh * .004 + pun * .05 + cut * .006) * (calm ? 0 : 1) + fr * .003, fade: (r.fade ?? 1) * ss(0, .8, t),
    sat: 1 - fr * .5, red: Math.max(s.red || 0, fr * .78),
  };
}

/* ---- üst katman ---- */
const textCache = {};
function textCanvas(s, color) {
  const key = color + s; if (textCache[key]) return textCache[key];
  const w = textW(s) + 2, c = document.createElement('canvas'); c.width = w; c.height = 14; const g = c.getContext('2d');
  const put = (dx, dy, col) => { g.fillStyle = col; let x = 1; for (const ch of s) { const f = FONT[ch] || FONT['?']; f.rows.forEach((v, y) => { for (let b = 0; b < 5; b++) if (v & (16 >> b)) g.fillRect(x + b - f.l + dx, y + 1 + dy, 1, 1); }); x += f.w + 1; } };
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) put(a, b, '#0b0b12'); put(0, 0, color);
  return (textCache[key] = c);
}
function drawOverlay(g, W, H, t, S) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
  const u = H / 720, bar = Math.round(H * .075), fit = (s, k) => Math.max(1, Math.min(Math.round(k), Math.floor((W - 16) / (textW(s) + 2))));
  const put = (s, col, x, y, k, a = 1, al = .5) => { const c = textCanvas(s, col); g.globalAlpha = clamp(a); g.drawImage(c, Math.round(clamp(x - c.width * k * al, 4, Math.max(4, W - c.width * k - 4))), Math.round(y), c.width * k, c.height * k); g.globalAlpha = 1; };
  if (!S.fr) for (const m of S.say) {                                        // kafa üstü konuşma
    const P = [m.x, m.y, m.z, 1], q = [0, 1, 3].map((r) => P.reduce((sum, v, i) => sum + v * S.vp[i * 4 + r], 0)), k = fit(m.s, m.s === '!' ? 7 * u : 4 * u);
    put(m.s, m.col, (q[0] / q[2] * .5 + .5) * W, clamp((.5 - q[1] / q[2] * .5) * H - 14 * k - (1 - m.k) * -8 * u, bar + 4, H * .74), k, m.k * m.a);
  }
  g.fillStyle = '#07070d'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
  if (!S.fr) for (const [s, col] of S.hud) put(s, col, W - 22 * u, bar + 16 * u, fit(s, 4 * u), 1, 1);
  for (const [a, b, s, big] of CAPS) {
    if (t < a || t > b) continue;
    const k = fit(s, (big ? 8 : 5) * u), pop = 1 - ss(a, a + .12, t), al = 1 - ss(b - .2, b, t); put(s, '#ffffff', W / 2, H - bar - (big ? 150 : 74) * u + pop * 14 * u, k, (1 - pop) * al);
  }
  for (const [a, n, nm] of CARDS) {                                          // klon kartı: soldan girer, soldan çıkar
    const d = t - a; if (d < 0 || d > 1.95) continue; const x = lerp(-W * .6, 0, ss(0, .22, d) - ss(1.7, 1.95, d)), y = bar + 34 * u, k1 = fit(n, 4 * u), k2 = fit(nm, 8 * u), w = Math.max(textW(n) * k1, textW(nm) * k2) + 70 * u;
    g.fillStyle = '#0b0b12e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w + 30 * u, y); g.lineTo(x + w, y + 14 * k1 + 13 * k2); g.lineTo(x, y + 14 * k1 + 13 * k2); g.fill(); g.fillStyle = '#d91414'; g.fillRect(x, y, 12 * u, 14 * k1 + 13 * k2);
    if (x > -W * .5) { g.save(); g.translate(x, 0); for (const [s, c, yy, k] of [[n, '#ff8f86', y + 4 * u, k1], [nm, '#ffffff', y + 12 * k1, k2]]) { const cv = textCanvas(s, c); g.drawImage(cv, Math.round(30 * u), Math.round(yy), cv.width * k, cv.height * k); } g.restore(); }
  }
  if (S.fr > 0) {                                                            // ölüm damgası
    const [a, b] = S.shot.end, d = t - S.shot.t[0] - S.shot.freeze[0], z = 1 + (1 - ss(.3, .42, d)) * .7, c = textCanvas(a, '#ffffff'), k = fit(a, 11 * u), k2 = fit(b, 5 * u);
    g.save(); g.translate(W / 2, H * .7); g.rotate(-.045); g.scale(z, z); g.globalAlpha = ss(.3, .36, d); g.fillStyle = '#c01218'; g.fillRect(-W, -7 * k, W * 2, 13.5 * k); g.drawImage(c, Math.round(-c.width * k / 2), Math.round(-6 * k), c.width * k, c.height * k); g.restore();
    put(b, '#ffffff', W / 2, H - bar - 84 * u, k2, ss(.5, .6, d));
  }
  const en = ss(84.4, 85.4, t); if (en) { const T = 'JOSEPH WARTON', k = fit(T, 9 * u); put(T, '#ffffff', W / 2, H * .5 - 7 * k, k, en); put('Bir Space Station 13 hikayesi', '#ff8f86', W / 2, H * .5 + 8 * k, fit('Bir Space Station 13 hikayesi', 3 * u), en); }
}
