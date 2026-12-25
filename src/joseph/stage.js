'use strict';
/* Joseph Warton bölümlerinin ortak sahne takımı: yardımcılar, mekanlar, çizim takımı, üst katman.
   Her bölüm kendi dosyasında DUR, BEAT, PULSE, TITLE, CAPS, CARDS ve FILM'i tanımlar. */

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
/* açık kapının arkası: yandaki koridorun bir parçası (zemin, arka duvar, yan duvarlar) ve kapı boşluğunun iki yanı. renk: oranın ışığı.
   Derinlik ve yükseklik, ön duvarın üstünden görünmeyecek kadar tutulur. */
function gecit(K, x, z, h, tex, renk) {
  const L = Math.max(...renk, .001), t = renk.map((v) => v / L * (.5 + 1.1 * L)), o = { tint: t, e: .06 + .7 * L }, z0 = z - .5, H = .9, yer = SPR.floor ? 'floor' : 'dark';
  for (let i = -1; i < 2; i++) { K.flat(yer, x + i, z0, x + i + 1, z, 0, { ...o, crop: [0, 0, 32, 16] }); K.face(tex, x + i, x + i + 1, 0, H, z0, { ...o, crop: [0, 14, 32, 40] }); } K.flat(yer, x, z, x + 1, z + 1, 0, { tint: t, e: .04 + .4 * L });
  for (const [X, n] of [[x - 1, 1], [x + 2, -1]]) K.q(0, tex, [[X, H, z0], [X, H, z], [X, 0, z], [X, 0, z0]], { ...o, ...((K.camX - X) * n < 0 ? { tint: [.012, .012, .022], e: 1 } : {}), n: [n, 0, 0], crop: [0, 14, 16, 40] });   // yandaki pencereden bakınca karanlıkta kalsın
  for (const [X, n] of [[x, 1], [x + 1, -1]]) K.q(0, tex, [[X, h, z], [X, h, z + 1], [X, 0, z + 1], [X, 0, z]], { tint: t.map((v) => v * .75), e: .03 + .35 * L, n: [n, 0, 0], crop: [0, 0, 32, 40] });
}
function drawSet(K, set, o = {}) {
  const { rows, cell, wall, top } = set;
  rows.forEach((r, z) => [...r].forEach((c, x) => {
    if (!wall(c)) { let f = FLOORS[c]; if (c === 'g') f = 'f_grass' + Math.floor(hash(x, z + 3) * 3); if (f) K.flat(f, x, z, x + 1, z + 1, 0); return; }
    const h = c === 'L' ? .3 : WH, crop = [0, 0, 32, 40 * h / WH], rein = c === 'R', tex = o.tex || (c === 'B' ? 'wallBurn' : rein ? 'wallR' : 'wall');
    K.flat(o.top || (o.topSet || (rein ? 'rw' : 'iw')) + top[x + ',' + z], x, z, x + 1, z + 1, h, { tint: [1.2, 1.22, 1.28] });
    const open = (a, b) => { const k = cell(x + a, z + b); return !wall(k) || (k === 'L' && c !== 'L'); };
    if (open(0, 1)) {
      if (c === 'N') { K.face(o.win || 'winFrame', x, x + 1, 0, h, z + 1); K.face('glass', x, x + 1, 0, h, z + .98, {}, 1); }
      else if (c === 'D') {
        if (o.slide) {                                                        // oyundaki sahte duvar: açılırken sola kayıp komşu duvarın içine girer
          const k = clamp(o.slide[x] || 0) * .9; K.flat('plating', x, z, x + 1, z + 1, 0); K.face('white', x, x + 1, 0, h, z + .06, { tint: o.doorCol || [.03, .03, .05], e: 1 }); K.face(tex, x, x + 1 - k, 0, h, z + 1, { crop: [32 * k, 0, 32, 40] });
          for (const X of [x, x + 1]) K.q(0, tex, [[X, h, z + .06], [X, h, z + 1], [X, 0, z + 1], [X, 0, z + .06]], { n: [X > x ? -1 : 1, 0, 0], crop: [0, 0, 32, 40] }); return;
        }
        const door = o.doors?.[x] ?? o.door ?? 0, spr = o.doorSprs?.[x] || o.doorSpr || 'door';
        if (door > .02) gecit(K, x, z, h, tex, o.doorCols?.[x] || o.doorCol || [.05, .05, .08]); else { K.flat('dark', x, z, x + 1, z + 1, 0); K.face('white', x, x + 1, 0, h, z + .06, { tint: [.03, .03, .05], e: 1 }); }
        K.face('wall', x, x + 1, h - .28, h, z + 1, { crop: [0, 0, 32, 8] }); K.face(spr + Math.round(door * 7), x, x + 1, 0, 1.12, z + .9);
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
  K.prop(o.bed || 'bed', 1.75, 2.75, { s: 1.15 }); K.prop('table', 7.35, 1.55, {}); K.bb('deskLamp', 7.4, 1.6, { y: .62, s: .8 }); K.light(7.4, 1, 2.1, 3.4, [1, .75, .42], o.desk ?? .8);
  K.prop('locker', 9.4, 1.35, { s: 1.1 }); K.prop('chair', 8.7, 4.3, { flip: 1 }); K.prop('plant1', 1.4, 5.3, {});
  if (!o.scarves) { K.bb('posHelp', 2.4, 1.02, { y: .42 }); K.bb('posSafe', 3.7, 1.02, { y: .45 }); }
  if (o.pod) {
    const pop = o.pop || 0, bad = o.pod === 'B';
    K.prop(o.pod === '0' ? 'pod0' : `pod${o.pod}${on}`, 5.55, 1.75, { s: 1.45, sx: 1 + pop * .12, sy: 1 + pop * .08 });
    if (o.pod !== '0') { K.light(5.55, .9, 2.35, 4.6, bad ? [1, .16, .1] : [.65, 1, .25], (o.podI ?? 1) * (.85 + .15 * Math.sin(K.rt * 5)) + pop * 1.4); K.glow(5.55, 1, 1.9, 1.1 + pop, bad ? [1, .15, .1] : [.6, 1, .3], .16 + pop * .5); }
  }
}
function core(K, t, stress, o = {}) {                                               // reaktör odası
  const lc = mix3([1, .78, .28], [1, .2, .08], stress), smC = mix3([.92, .9, .85], [1, .42, .3], stress), rt = K.rt, beat = .85 + .15 * Math.sin(rt * (3 + stress * 6));
  drawSet(K, o.set || SETS.core, o); K.prop('console' + (stress > .5 ? 'Red' : ''), 9.6, 1.5); K.prop('canister', 11.4, 2.2, { s: 1.1 }); K.prop('canister', 11.3, 6.6, { s: 1.1 });
  const rods = [[4.7, 3], [8.3, 3], [3.7, 6.5], [9.3, 6.5]]; for (const [x, z] of rods) K.prop('rod', x, z);
  K.shadow(6.5, 4.45, 1.1, .9); K.bb('sm' + Math.floor(rt * 9) % 3, 6.5, 4.5, { s: 1.6 + stress * .06 * Math.sin(rt * 22), tint: smC });
  K.light(6.5, 1.1, 4.9, 8, lc, (.7 + stress) * beat); K.light(6.5, 1.1, 3.9, 5, lc, .6 * beat); K.glow(6.5, 1, 4.52, 1.8 + stress * .8, lc, (.1 + stress * .2) * beat);
  for (let i = 0; i < 16; i++) { const k = (rt * (.25 + hash(i, 1) * .3 + stress * .4) + hash(i, 2)) % 1, a = hash(i, 3) * TAU + rt * .6; K.spark(6.5 + Math.cos(a) * (.5 + k * .6), .2 + k * 2, 4.5 + Math.sin(a) * .5, .024, lc, 1 - k); }
  if (stress > .4) for (let i = 0; i < 3; i++) { const st = Math.floor(rt * 9) + i * 31; if (hash(st, 5) > stress * .7) continue; const e = rods[Math.floor(hash(st, 6) * 4)]; K.arc([6.5, 1.1, 4.55], [e[0], 1.1, e[1] + .05], st, .026, [1, .85, .6]); }
  if (stress > .3) for (const [x, z, i, s] of [[2.5, 4.4, 0, .9], [9.4, 2.4, 1, 1], [10.6, 5.3, 2, .8], [3, 1.8, 3, .7], [8.9, 6.8, 4, .75]]) { K.bb('flame' + (Math.floor(rt * 9) + i) % 4, x, z, { s: s * (.7 + stress * .4), e: .5, flip: i % 2, tint: [.8, .72, .7] }, 2); K.light(x, .45, z + .2, 2.6, [1, .5, .12], .5 * stress); }
  for (const x of [o.set ? 1.6 : 1.8, 11.2]) { K.bb(stress > .5 ? 'fireOn' : 'fireOff', x, 1.02, { y: .55 }); K.light(x, .9, 1.7, 5, [1, .1, .06], stress * (.3 + .7 * (K.calm ? .5 : .5 + .5 * Math.sin(rt * TAU)))); }
}
function corridor(K, o = {}) {
  drawSet(K, o.set || SETS.corr, { doors: o.doors, door: o.door, doorCol: o.doorCol, lamps: [[1.8, 1], [7.5, 1], [15.5, 1], [21, 1]].map(([x, v]) => [x, v * (o.lamp ?? 1), o.lampCol]) });
  K.prop('vend', 7.6, 1.35, { s: 1.12 }); K.light(7.6, .7, 1.9, 2.6, [1, .35, .35], .5); K.prop('cola', 16.6, 1.35, { s: 1.12 }); K.light(16.6, .7, 1.9, 2.6, [.4, .45, 1], .5);
  if (!o.set) { K.prop('plant5', 1.6, 1.5); K.prop('plant1', 21.4, 1.5); K.bb('posWork', 1.5, 1.03, { y: .4 }); } K.bb('exting', 8.6, 1.03, { y: .35 }); K.bb('intercom', 14.5, 1.03, { y: .5 }); K.bb('posNT', 10.5, 1.03, { y: .42 });
}
function garden(K, o = {}) {
  drawSet(K, o.set || SETS.garden, { ...o, lamps: [[2, .75, [.85, 1, .75]], [8.5, .55, [.85, 1, .75]], [13.4, .6, [.85, 1, .75]]] });
  for (let i = 0; i < 40; i++) { const x = 1 + Math.floor(hash(i, 60) * 13), z = 1 + Math.floor(hash(i, 61) * 6); if (x > 4 && x < 8 && z > 2 && z < 6 && i % 3) continue; K.flat((x > 7 ? 'vineM' : 'vineL') + (1 + i % 3), x, z, x + 1, z + 1, .008, {}, 1); }
  for (const x of o.set ? [8, 9, 10] : [8, 9, 10, 12, 13]) K.face('vineL' + (1 + x % 3), x, x + 1, .1, 1.3, 1.03, {}, 1);
  for (const [n, x, z] of o.set ? [['sunf', 1.55, 3.1], ['toma', 3.75, 1.7], ['wheat', 1.55, 5.9]] : [['sunf', 1.7, 1.9], ['toma', 3, 1.9], ['wheat', 1.7, 3.4]]) { K.prop('tray', x, z, { s: 1.05 }); K.bb(n, x, z + .02, { y: .38 }); }
  K.prop('hydrobe', 4.6, 1.4, { s: 1.12 }); K.light(4.6, .7, 2, 2.8, [.3, 1, .4], .6); K.prop('bud', 12.6, 5.4, { s: 1.1 }); K.prop('bud', 9.4, 2.2, {}); K.prop('bud', 5.4, 6.4, { s: .8 });
}
function bridge(K, t, alarm) {
  drawSet(K, SETS.bridge, { door: K.door || 0, doorSpr: 'doorCmd', lamps: [[3.6, .5], [13.6, .5]] }); K.rug('carpet_royalblue', 5, 2, 12, 6);
  for (const [n, x] of [['command', 5.2], ['commRed', 6.6], ['comm', 8.5], ['commRed', 10.4], ['command', 11.8]]) { K.prop(n, x, 1.55); K.light(x, .8, 2.1, 2.6, n === 'commRed' ? [1, .3, .2] : [.35, .6, 1], .55); }
  K.prop('bridgeChair', 8.5, 2.5, { s: 1.15 }); K.prop('plant5', 1.6, 5.2); K.prop('plant5', 13.4, 5.2);
  const p = K.calm ? .5 : .5 + .5 * Math.sin(K.rt * TAU); for (const x of [1.5, 13.3]) { K.bb('fireOn', x, 1.02, { y: .55 }); K.light(x, .9, 1.8, 6.5, [1, .1, .06], alarm * (.35 + .75 * p)); }
}
const COL = { joe: '#ffb3ab', op: '#ff4a3f', dealer: '#d8d2c4' }, DOORLIT = [1, .97, .9];

/* kare dondurma: ölüm anında sahne saati neredeyse durur, müzik saati akmaya devam eder */
const shotAt = (t) => FILM.find((s) => t < s.t[1]) || FILM[FILM.length - 1];
function localTime(s, t) { const l = t - s.t[0]; if (!s.freeze) return l; const [f, n] = s.freeze; return l < f ? l : l < f + n ? f + (l - f) * .035 : l - n * .965; }
const frozen = (s, t) => { if (!s.freeze) return 0; const l = t - s.t[0], [f, n] = s.freeze; return ss(f + .1, f + .2, l) * (l < f + n ? 1 : 0); };

function buildScene(E, t, calm) {
  const s = shotAt(t), lt = localTime(s, t), fr = frozen(s, t), K = kit(E, s.t[0] + lt, calm), cam = camAt(s.cam, lt), r = (K.camX = cam.x, s.draw(K, lt)), rt = t;
  const drop = t >= PULSE[0] && t < PULSE[1] ? 1 : 0, bp = (t / BEAT) % 1 * BEAT, pulse = drop * hit(bp, 0, 9) * (1 - fr), cut = hit(t - s.t[0], 0, 9) * drop;
  const sh = (calm ? 0 : 1) * (r.shake || 0) * (1 - fr * .8), pun = (calm ? .3 : 1) * ((r.punch || 0) * .07 + pulse * .02);
  cam.dist *= 1 - Math.min(.2, pun) + (calm ? 0 : cut * .09) - fr * .04 * ss(0, 1.5, t - s.t[0] - (s.freeze || [0])[0]);
  cam.x += (noise1(rt * 22, 1) - .5) * sh * .35 + (noise1(rt * .7, 5) - .5) * .05; cam.y += (noise1(rt * 22, 2) - .5) * sh * .28 + (noise1(rt * .6, 6) - .5) * .04; cam.roll = (noise1(rt * 16, 3) - .5) * sh * .04 + fr * .025;
  const set = SETS[r.set];
  return {
    t: rt, lights: K.lights, amb: r.amb, vp: E.camera(cam, E.w / E.h), spaceOff: [cam.x * .5 + cam.yaw * 1.1 + rt * (.25 + (r.fly || 0)), -cam.z * .5 + cam.tilt * .5], shot: s, say: K.say, hud: K.hud, fr,
    solid: (x, z) => { const c = set.cell(x, z); return set.wall(c) && c !== 'L' && c !== 'N' && !(c === 'D' && r.set !== 'x' && (K.door || 0) > .5); },
    flash: Math.min(.8, (r.flash || 0) * (1 - fr) * (calm ? .25 : 1) + (calm ? 0 : cut * .16)), ab: (sh * .004 + pun * .05 + cut * .006) * (calm ? 0 : 1) + fr * .003, fade: (r.fade ?? 1) * ss(0, .8, t),
    peep: r.peep, sat: 1 - fr * .5, red: Math.max(s.red || 0, fr * .78),
  };
}

/* ---- üst katman ---- */
/* duvardaki delikten bakış: ortası açık, kenarı pürüzlü maske. peep: deliğin yarıçapı (ekran yüksekliğine oranı) */
let peepCv;
function peepMask() {
  if (peepCv) return peepCv; const N = 256, R = 84, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), d = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - N / 2, dy = y - N / 2, a = Math.atan2(dy, dx) + Math.PI, r = Math.hypot(dx, dy), e = R + (noise1(a * 5, 41) - .5) * 13 * Math.min(1, a, TAU - a) + (noise1(a * 19, 42) - .5) * 6 * Math.min(1, a, TAU - a), i = (y * N + x) * 4, k = r - e; if (k < 0) { d.data[i + 3] = k > -5 ? 60 : 0; continue; }
    const v = Math.max(0, 1 - k / 15) * (.55 + .45 * hash(x >> 1, y >> 1)); d.data[i] = 7 + 74 * v; d.data[i + 1] = 6 + 66 * v; d.data[i + 2] = 10 + 62 * v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0); return (peepCv = c);
}
function drawPeep(g, W, H, k) {
  g.fillStyle = '#07060a'; if (k < .01) return g.fillRect(0, 0, W, H);
  const D = 256 * k * H / 84, B = D * 1.5, x = W / 2 - B / 2, y = H / 2 - D / 2; if (x > 0) { g.fillRect(0, 0, x + 1, H); g.fillRect(x + B - 1, 0, x + 1, H); } if (y > 0) { g.fillRect(0, 0, W, y + 1); g.fillRect(0, y + D - 1, W, y + 1); } g.drawImage(peepMask(), x, y, B, D);
}
const LANG_CODES = ['tr', 'en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'ja', 'zh', 'ko', 'ar'];
let LANG_EXPLICIT = false;
let LANG = (() => {
  const norm = (c) => { if (!c) return null; const l = String(c).toLowerCase().split(/[-_]/)[0]; return LANG_CODES.includes(l) ? l : null; };
  try {
    const q = norm(new URLSearchParams(location.search).get('lang'));
    if (q) { LANG_EXPLICIT = true; return q; }
    const s = norm(localStorage.getItem('jw_lang'));
    if (s) { LANG_EXPLICIT = true; return s; }
  } catch {}
  try {
    const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    for (const item of list) { const m = norm(item); if (m) return m; }
  } catch {}
  return 'en';
})();
const TR_PCT = new Set(['KAN: %', 'KRİSTAL %', 'BÜTÜNLÜK: %']);
function tr(s) {
  if (LANG === 'tr' || typeof s !== 'string' || typeof I18N_DATA === 'undefined') return s;
  const D = I18N_DATA[LANG]; if (!D) return s;
  if (D.str && Object.prototype.hasOwnProperty.call(D.str, s)) return D.str[s];
  if (D.pfx) for (const p in D.pfx) if (s.startsWith(p)) {
    const rest = s.slice(p.length), trRest = D.str && Object.prototype.hasOwnProperty.call(D.str, rest) ? D.str[rest] : rest;
    return D.pfx[p] + trRest + (TR_PCT.has(p) ? '%' : '');
  }
  return s;
}
let textCache = {}, measureCtx = null;
const isBitmap = (s) => { for (const ch of s) if (!FONT[ch]) return false; return true; };
const U_RES = 2, U_FONT = '700 18px "Noto Sans CJK SC", "PingFang SC", "Noto Sans JP", "Hiragino Sans", "Noto Sans KR", "Malgun Gothic", "Noto Sans Arabic", "DejaVu Sans", system-ui, sans-serif';
function clearTextCache() { textCache = {}; }
function textCanvas(s, color) {
  const key = (LANG === 'ar' ? 'r' : 'l') + '|' + color + '|' + s;
  if (textCache[key]) return textCache[key];
  if (isBitmap(s)) {
    const w = Math.max(2, textW(s) + 2), c = document.createElement('canvas'); c.width = w; c.height = 14; const g = c.getContext('2d');
    const put = (dx, dy, col) => { g.fillStyle = col; let x = 1; for (const ch of s) { const f = FONT[ch] || FONT['?']; f.rows.forEach((v, y) => { for (let b = 0; b < 5; b++) if (v & (16 >> b)) g.fillRect(x + b - f.l + dx, y + 1 + dy, 1, 1); }); x += f.w + 1; } };
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) put(a, b, '#0b0b12'); put(0, 0, color);
    return (textCache[key] = { c, w, h: 14, uni: false });
  }
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  measureCtx.font = U_FONT;
  const tw = Math.ceil(measureCtx.measureText(s).width), w = Math.max(8, tw + 10), h = 14 * U_RES;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const fg = document.createElement('canvas'); fg.width = w; fg.height = h; const f = fg.getContext('2d');
  if (LANG === 'ar') f.direction = 'rtl';
  f.font = U_FONT; f.textAlign = 'center'; f.textBaseline = 'middle';
  f.fillStyle = '#ffffff'; f.fillText(s, w / 2, h / 2 + 1);
  // Crisp alpha threshold so CJK/Arabic match the game's hard-edged pixel aesthetic
  const im = f.getImageData(0, 0, w, h), d = im.data, r = parseInt(color.slice(1, 3), 16), gr = parseInt(color.slice(3, 5), 16), bl = parseInt(color.slice(5, 7), 16);
  const mask = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] >= 96) mask[i] = 1;
  const out = g.createImageData(w, h), o = out.data;
  const offs = [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [2, 0], [-2, 0], [0, 2], [0, -2]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, p = i * 4;
    if (mask[i]) { o[p] = r; o[p + 1] = gr; o[p + 2] = bl; o[p + 3] = 255; continue; }
    for (const [dx, dy] of offs) { const nx = x - dx, ny = y - dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h && mask[ny * w + nx]) { o[p] = 11; o[p + 1] = 11; o[p + 2] = 18; o[p + 3] = 255; break; } }
  }
  g.putImageData(out, 0, 0);
  return (textCache[key] = { c, w: w / U_RES, h: 14, uni: false });
}
const measureW = (s) => (isBitmap(s) ? Math.max(2, textW(s) + 2) : textCanvas(s, '#ffffff').w);
function drawOverlay(g, W, H, t, S) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false;
  const u = H / 720, bar = Math.round(H * .075), fit = (s, k) => Math.max(1, Math.min(Math.round(k), Math.floor((W - 16) / Math.max(1, measureW(s)))));
  const blit = (tc, x, y, k) => { g.imageSmoothingEnabled = tc.uni; g.drawImage(tc.c, x, y, tc.w * k, tc.h * k); g.imageSmoothingEnabled = false; };
  const put = (s, col, x, y, k, a = 1, al = .5) => { const tc = textCanvas(s, col); g.globalAlpha = clamp(a); blit(tc, Math.round(clamp(x - tc.w * k * al, 4, Math.max(4, W - tc.w * k - 4))), Math.round(y), k); g.globalAlpha = 1; };
  if (S.peep != null) drawPeep(g, W, H, S.peep);
  const hudT = S.hud.map(([s, col]) => [tr(s), col]);
  if (!S.fr) for (const m of S.say) {                                        // kafa üstü konuşma
    const ms = tr(m.s), P = [m.x, m.y, m.z, 1], q = [0, 1, 3].map((r) => P.reduce((sum, v, i) => sum + v * S.vp[i * 4 + r], 0)), k = fit(ms, ms === '!' ? 7 * u : 4 * u), X = (q[0] / q[2] * .5 + .5) * W;
    const Y = clamp((.5 - q[1] / q[2] * .5) * H - 14 * k - (1 - m.k) * -8 * u, bar + 4, H * .74), sag = Math.min(W - 4, X + measureW(ms) * k / 2), sayac = hudT.length && Y < bar + 66 * u && sag > W - 34 * u - Math.max(...hudT.map(([s]) => measureW(s) * fit(s, 4 * u)));   // sağ üstteki sayaca binmesin
    put(ms, m.col, X, sayac ? bar + 68 * u : Y, k, m.k * m.a);
  }
  g.fillStyle = '#07070d'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar);
  if (!S.fr) for (const [s, col] of hudT) put(s, col, W - 22 * u, bar + 16 * u, fit(s, 4 * u), 1, 1);
  for (const [a, b, s, big] of CAPS) {
    if (t < a || t > b) continue;
    const cs = tr(s), k = fit(cs, (big ? 8 : 5) * u), pop = 1 - ss(a, a + .12, t), al = 1 - ss(b - .2, b, t); put(cs, '#ffffff', W / 2, H - bar - (big ? 150 : 74) * u + pop * 14 * u, k, (1 - pop) * al);
  }
  for (const [a, n, nm] of CARDS) {                                          // klon kartı: soldan girer, soldan çıkar
    const d = t - a; if (d < 0 || d > 1.95) continue; const tn = tr(n), tnm = tr(nm), x = lerp(-W * .6, 0, ss(0, .22, d) - ss(1.7, 1.95, d)), y = bar + 34 * u, k1 = fit(tn, 4 * u), k2 = fit(tnm, 8 * u), w = Math.max(measureW(tn) * k1, measureW(tnm) * k2) + 70 * u;
    g.fillStyle = '#0b0b12e0'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w + 30 * u, y); g.lineTo(x + w, y + 14 * k1 + 13 * k2); g.lineTo(x, y + 14 * k1 + 13 * k2); g.fill(); g.fillStyle = '#d91414'; g.fillRect(x, y, 12 * u, 14 * k1 + 13 * k2);
    if (x > -W * .5) { g.save(); g.translate(x, 0); for (const [s, c, yy, k] of [[tn, '#ff8f86', y + 4 * u, k1], [tnm, '#ffffff', y + 12 * k1, k2]]) blit(textCanvas(s, c), Math.round(30 * u), Math.round(yy), k); g.restore(); }
  }
  if (S.fr > 0) {                                                            // ölüm damgası
    const [a, b] = S.shot.end, ta = tr(a), tb = tr(b), d = t - S.shot.t[0] - S.shot.freeze[0], z = 1 + (1 - ss(.3, .42, d)) * .7, tc = textCanvas(ta, '#ffffff'), k = fit(ta, 11 * u), k2 = fit(tb, 5 * u);
    g.save(); g.translate(W / 2, H * .7); g.rotate(-.045); g.scale(z, z); g.globalAlpha = ss(.3, .36, d); g.fillStyle = '#c01218'; g.fillRect(-W, -7 * k, W * 2, 13.5 * k); blit(tc, Math.round(-tc.w * k / 2), Math.round(-6 * k), k); g.restore();
    put(tb, '#ffffff', W / 2, H - bar - 84 * u, k2, ss(.5, .6, d));
  }
  const [T0, T, sub] = TITLE, tt = tr(T), tsub = tr(sub), en = ss(T0, T0 + 1, t); if (en) { const k = fit(tt, 9 * u); put(tt, '#ffffff', W / 2, H * .5 - 7 * k, k, en); put(tsub, '#ff8f86', W / 2, H * .5 + 8 * k, fit(tsub, 3 * u), en); }
}
