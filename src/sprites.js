'use strict';
/* 32 px = 1 kare. Oyun sprite'ları assets.js'ten (PsychonautStation) gelir; burada yalnızca
   gölge, hâle, kaynak dikişi gibi oyunda karşılığı olmayan küçük efektler boyanır.
   Her sprite'ın iki katmanı var: renk (c) ve ışıma (g, 0-255). */
const SPR = {};
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function spr(name, w, h, paint) {
  const s = { w, h, c: new Uint8ClampedArray(w * h * 4), g: new Uint8ClampedArray(w * h) };
  const P = {
    w, h,
    px(x, y, col, glow = 0, a = 255) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const i = y * w + x, c = typeof col === 'string' ? hex(col) : col;
      s.c[i * 4] = c[0]; s.c[i * 4 + 1] = c[1]; s.c[i * 4 + 2] = c[2]; s.c[i * 4 + 3] = a;
      s.g[i] = glow * 255;
    },
    rect(x, y, rw, rh, col, glow, a) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) P.px(x + i, y + j, col, glow, a); },
    // açık üst-sol, koyu alt-sağ kenarlı panel
    bevel(x, y, rw, rh, base, hi, lo) {
      P.rect(x, y, rw, rh, base); P.rect(x, y, rw, 1, hi); P.rect(x, y, 1, rh, hi);
      P.rect(x, y + rh - 1, rw, 1, lo); P.rect(x + rw - 1, y, 1, rh, lo);
    },
    map(rows, pal, ox = 0, oy = 0) {
      rows.forEach((r, y) => [...r].forEach((ch, x) => { const p = pal[ch]; if (p) P.px(ox + x, oy + y, p[0], p[1] || 0); }));
    },
    poly(pts, col, glow = 0) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j], X = x + .5, Y = y + .5;
          if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) ins = !ins;
        }
        if (ins) P.px(x, y, col, glow);
      }
    },
    noise(amt, seed = 1) {
      for (let i = 0; i < w * h; i++) {
        if (!s.c[i * 4 + 3]) continue;
        const n = 1 + (hash(i, seed) - .5) * amt;
        for (let k = 0; k < 3; k++) s.c[i * 4 + k] *= n;
      }
    },
    // SS13 sprite'larındaki gibi siyah değil, kendi renginin koyusu kontur
    edge(f = .55) {
      const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && s.c[(y * w + x) * 4 + 3] > 0;
      const hit = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
        if (op(x, y) && !(op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1)) && s.g[y * w + x] < 90) hit.push(y * w + x);
      for (const i of hit) for (let k = 0; k < 3; k++) s.c[i * 4 + k] *= f;
    },
  };
  paint(P);
  SPR[name] = s;
}

spr('seam', 32, 40, (p) => {                          // kaynak dikişi: tamamı ışır, koda göre soğur
  for (const y of [13, 26]) for (let x = 0; x < 32; x++) p.px(x, y + (hash(x, y) > .6 ? 1 : 0), '#ffb14a', 1);
  for (let y = 0; y < 40; y++) { p.px(hash(y, 1) > .5 ? 0 : 1, y, '#ffb14a', 1); p.px(hash(y, 2) > .5 ? 31 : 30, y, '#ffb14a', 1); }
});
spr('stump', 32, 40, (p) => {
  for (let x = 0; x < 32; x++) {
    const h = 5 + hash(x >> 2, 3) * 8 + hash(x, 5) * 3;
    for (let y = 40 - h | 0; y < 40; y++) p.px(x, y, y > 34 ? '#22262c' : '#3b4049');
    p.px(x, 40 - h, '#ff8a3a', .7);
  }
});
spr('truss', 32, 8, (p) => { p.rect(0, 0, 32, 2, '#9aa4b0'); p.rect(0, 6, 32, 2, '#6b7480'); for (let i = 0; i < 32; i++) p.px(i, 2 + Math.abs((i % 8) - 4), '#828c98'); });
spr('white', 4, 4, (p) => p.rect(0, 0, 4, 4, '#ffffff'));
spr('blob', 32, 32, (p) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const d = Math.hypot(x - 15.5, y - 15.5) / 15; if (d < 1) p.px(x, y, '#000000', 0, d < .55 ? 130 : d < .8 ? 85 : 40); } });
spr('halo', 64, 64, (p) => { for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = Math.hypot(x - 31.5, y - 31.5) / 32; if (d < 1) { const v = Math.floor((1 - d) ** 2 * 14) / 14 * 255; p.px(x, y, [v, v, v]); } } });
for (let f = 0; f < 4; f++) spr('flame' + f, 32, 32, (p) => {
  for (let x = 2; x < 30; x++) {
    const m = 1 - Math.abs(x - 16) / 15, h = m * 16 + hash(x >> 1, f * 7 + 1) * 14 * m;
    for (let k = 0; k < h; k++) { const q = k / 24 + (1 - m) * .5; p.px(x, 31 - k, q < .25 ? '#fff3b0' : q < .5 ? '#ffb02e' : '#e0461a', .8); }
  }
});

/* oyun sprite sayfasını SPR tablosuna aç */
async function loadAssets() {
  const pixels = async (src) => {
    const im = new Image(); im.src = src; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    return x.getImageData(0, 0, im.width, im.height);
  };
  const [a, b] = await Promise.all([pixels(ASSETS.sheet), pixels(ASSETS.glow)]);
  for (const [name, [x, y, w, h]] of Object.entries(ASSETS.pos)) {
    const s = { w, h, c: new Uint8ClampedArray(w * h * 4), g: new Uint8ClampedArray(w * h) };
    for (let j = 0; j < h; j++) {
      const o = ((y + j) * a.width + x) * 4;
      s.c.set(a.data.subarray(o, o + w * 4), j * w * 4);
      for (let i = 0; i < w; i++) s.g[j * w + i] = b.data[o + i * 4];
    }
    SPR[name] = s;
  }
  const par = {};
  for (const k in ASSETS.par) { const im = new Image(); im.src = ASSETS.par[k]; await im.decode(); par[k] = im; }
  return par;
}

/* ---------------------------------------------------------------- piksel yazı tipi (Türkçe) */
const FONT = (() => {
  const src = {
    A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F', F: '1F10101E101010', G: '0E11101711110F',
    H: '1111111F111111', I: '1C08080808081C', J: '0702020202120C', K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11191513111111',
    O: '0E11111111110E', P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E',
    V: '11111111110A04', W: '111111151 51B11'.replace(' ', ''), X: '11110A040A1111', Y: '11110A04040404', Z: '1F01020408101F',
    a: '00000E010F110F', b: '10101E1111111E', c: '00000E1010100E', d: '01010F1111110F', e: '00000E111F100E', f: '06081C08080808', g: '00000F1111110F010E',
    h: '10101E11111111', i: '10001010101010', 'ı': '00001010101010', j: '040004040404040418', k: '10101214181412', l: '10101010101010', m: '00001A15151515',
    n: '00001E11111111', o: '00000E1111110E', p: '00001E1111111E1010', q: '00000F1111110F0101', r: '00001618101010', s: '00000F100E011E', t: '08081C08080806',
    u: '0000111111110F', v: '00001111110A04', w: '0000111515150A', x: '0000110A040A11', y: '0000111111110F010E', z: '00001F0204081F',
    0: '0E11131519110E', 1: '04 0C04040404 0E'.replace(/ /g, ''), 2: '0E11010204081F', 3: '1E01010E01011E', 4: '02060A121F0202', 5: '1F101E0101110E', 6: '0E10101E11110E',
    7: '1F010204040404', 8: '0E11110E11110E', 9: '0E11110F01010E', '.': '00000000000010', ',': '000000000000080810', '!': '10101010100010', '?': '0E110102040004',
    ':': '00001000001000', "'": '10100000000000', '"': '14140000000000', '-': '0000001C000000', '%': '19190204081313', '/': '01010204081010', '·': '00000010000000', '#': '0A0A1F0A1F0A0A',
  };
  const F = {};
  const add = (ch, rows) => {
    let l = 5, r = 0;
    rows.forEach((v) => { for (let b = 0; b < 5; b++) if (v & (16 >> b)) { l = Math.min(l, b); r = Math.max(r, b); } });
    F[ch] = { rows, l, w: r - l + 1 };
  };
  const parse = (h) => { const o = [0, 0]; for (let i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16)); while (o.length < 12) o.push(0); return o; };
  for (const k in src) add(k, parse(src[k]));
  const mark = (ch, base, m) => { const r = parse(src[base]); for (const y in m) r[y] |= m[y]; add(ch, r); };
  mark('Ğ', 'G', { 0: 0x0E }); mark('Ü', 'U', { 0: 0x0A }); mark('Ö', 'O', { 0: 0x0A }); mark('İ', 'I', { 0: 0x08 });
  mark('Ş', 'S', { 9: 0x04, 10: 0x0C }); mark('Ç', 'C', { 9: 0x04, 10: 0x0C });
  mark('ğ', 'g', { 1: 0x11, 2: 0x0E }); mark('ü', 'u', { 2: 0x0A }); mark('ö', 'o', { 2: 0x0A });
  mark('ş', 's', { 9: 0x04, 10: 0x0C }); mark('ç', 'c', { 9: 0x04, 10: 0x0C }); mark('â', 'a', { 2: 0x04, 3: 0x0A });
  /* Latin ek (ES, FR, DE, PT, IT) ve noktalama */
  const raw = (ch, rows) => add(ch, rows);
  const acute = { 0: 0x04, 1: 0x08 }, grave = { 0: 0x08, 1: 0x04 }, circ = { 0: 0x04, 1: 0x0A }, tilde = { 0: 0x0A, 1: 0x14 };
  const lac = { 1: 0x02, 2: 0x04 }, lgr = { 1: 0x08, 2: 0x04 }, lci = { 1: 0x04, 2: 0x0A }, lti = { 1: 0x0A, 2: 0x14 };
  mark('Á', 'A', acute); mark('À', 'A', grave); mark('Â', 'A', circ); mark('Ã', 'A', tilde); mark('Ä', 'A', { 0: 0x0A });
  mark('É', 'E', acute); mark('È', 'E', grave); mark('Ê', 'E', circ); mark('Ë', 'E', { 0: 0x0A });
  mark('Í', 'I', { 0: 0x04, 1: 0x08 }); mark('Ì', 'I', { 0: 0x10, 1: 0x08 }); mark('Î', 'I', { 0: 0x08, 1: 0x14 }); mark('Ï', 'I', { 0: 0x14 });
  mark('Ñ', 'N', tilde);
  mark('Ó', 'O', acute); mark('Ò', 'O', grave); mark('Ô', 'O', circ); mark('Õ', 'O', tilde);
  mark('Ú', 'U', acute); mark('Ù', 'U', grave); mark('Û', 'U', circ);
  mark('á', 'a', lac); mark('à', 'a', lgr); mark('ã', 'a', lti); mark('ä', 'a', { 2: 0x0A });
  mark('é', 'e', lac); mark('è', 'e', lgr); mark('ê', 'e', lci); mark('ë', 'e', { 2: 0x0A });
  mark('ñ', 'n', lti);
  mark('ó', 'o', lac); mark('ò', 'o', lgr); mark('ô', 'o', lci); mark('õ', 'o', lti);
  mark('ú', 'u', lac); mark('ù', 'u', lgr); mark('û', 'u', lci);
  raw('í', [0, 0x04, 0x08, 0, 0x08, 0x08, 0x08, 0x08, 0x08, 0, 0, 0]);
  raw('ì', [0, 0x10, 0x08, 0, 0x08, 0x08, 0x08, 0x08, 0x08, 0, 0, 0]);
  raw('î', [0, 0x08, 0x14, 0, 0x08, 0x08, 0x08, 0x08, 0x08, 0, 0, 0]);
  raw('ï', [0, 0, 0x14, 0, 0x08, 0x08, 0x08, 0x08, 0x08, 0, 0, 0]);
  add('ß', parse('0C12121412121C'));
  add('¡', parse('08000808080808'));
  add('¿', parse('0400040810110E'));
  add('—', parse('0000001F000000'));
  add(';', parse('00000800080810'));
  add('(', parse('04081010100804'));
  add(')', parse('10080404040810'));
  add('&', parse('0C12140815120D'));
  /* Kiril (RU) — tam büyük ve küçük alfabe */
  const markT = (tbl, ch, base, m) => { const r = parse(tbl[base]); for (const y in m) r[y] |= m[y]; add(ch, r); };
  const cyrU = {
    'А': '0E11111F111111', 'Б': '1F10101E11111E', 'В': '1E11111E11111E', 'Г': '1F101010101010',
    'Д': '060A0A0A0A1F11', 'Е': '1F10101E10101F', 'Ж': '1515150E151515', 'З': '0E11010601110E',
    'И': '11111315191111', 'Й': '11111315191111', 'К': '11121418141211', 'Л': '07090909090911',
    'М': '111B1515111111', 'Н': '1111111F111111', 'О': '0E11111111110E', 'П': '1F111111111111',
    'Р': '1E11111E101010', 'С': '0E11101010110E', 'Т': '1F040404040404', 'У': '1111110F01110E',
    'Ф': '040E1515150E04', 'Х': '11110A040A1111', 'Ц': '12121212121F01', 'Ч': '1111110F010101',
    'Ш': '1515151515151F', 'Щ': '15151515151F01', 'Ъ': '1808080E09090E', 'Ы': '11111119151519',
    'Ь': '1010101E11111E', 'Э': '0E11010701110E', 'Ю': '1215151D151512', 'Я': '0F11110F050911',
  };
  for (const k in cyrU) add(k, parse(cyrU[k]));
  markT(cyrU, 'Ё', 'Е', { 0: 0x0A }); markT(cyrU, 'Й', 'И', { 0: 0x0E });
  raw('Д', [0, 0, 0x06, 0x0A, 0x0A, 0x0A, 0x0A, 0x1F, 0x11, 0x11, 0, 0]);
  raw('Ц', [0, 0, 0x12, 0x12, 0x12, 0x12, 0x12, 0x12, 0x1F, 0x01, 0, 0]);
  raw('Щ', [0, 0, 0x15, 0x15, 0x15, 0x15, 0x15, 0x15, 0x1F, 0x01, 0, 0]);
  const cyrL = {
    'а': '00000E010F110F', 'б': '06081E1111110E', 'в': '00001E111E111E', 'г': '00001E10101010',
    'д': '0000060A0A0A1F', 'е': '00000E111F100E', 'ж': '000015150E1515', 'з': '00000E0106010E',
    'и': '00001113151911', 'й': '00001113151911', 'к': '00001214181412', 'л': '00000709090911',
    'м': '0000111B151111', 'н': '000011111F1111', 'о': '00000E1111110E', 'п': '00001F11111111',
    'р': '00001E11111E101010', 'с': '00000E1010100E', 'т': '00001F04040404', 'у': '000011110F010E',
    'ф': '00000E1515150E0404', 'х': '0000110A040A11', 'ц': '0000121212121F', 'ч': '000011110F0101',
    'ш': '0000151515151F', 'щ': '0000151515151F', 'ъ': '000018080E090E', 'ы': '00001111191519',
    'ь': '000010101E111E', 'э': '00000E0107010E', 'ю': '000012151D1512', 'я': '00000F110F0511',
  };
  for (const k in cyrL) add(k, parse(cyrL[k]));
  markT(cyrL, 'ё', 'е', { 2: 0x0A }); markT(cyrL, 'й', 'и', { 1: 0x0E });
  raw('д', [0, 0, 0, 0, 0x06, 0x0A, 0x0A, 0x0A, 0x1F, 0x11, 0, 0]);
  raw('ц', [0, 0, 0, 0, 0x12, 0x12, 0x12, 0x12, 0x1F, 0x01, 0, 0]);
  raw('щ', [0, 0, 0, 0, 0x15, 0x15, 0x15, 0x15, 0x1F, 0x01, 0, 0]);
  raw('ф', [0, 0, 0x04, 0x04, 0x0E, 0x15, 0x15, 0x0E, 0x04, 0x04, 0, 0]);
  F[' '] = { rows: [], l: 0, w: 3 };
  return F;
})();
const textW = (s) => [...s].reduce((a, c) => a + (FONT[c] || FONT['?']).w + 1, -1);
