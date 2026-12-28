// Otomatik kalite kontrol: node tools/kalite.mjs fener perde …   (önce filmler derlenir; NODE_PATH=$(npm root -g) ile playwright bulunur)
// Bakılan: sayfa hatası, eksik sprite ve ses, okunma süresi, kadraja sığmayan ya da üst üste binen yazı, yanmış beyaz, uzun karanlık, ses patlaması ve boşluğu.
// --adim=0.5: kare aralığı (varsayılan 0,25 sn; uzun filmde büyüt). --hizli: motor değişince eski filmler için; saniyede bir kare, ses ve okunma süresi bakılmaz.
// --dil=en: İngilizce hâline bakar; src/i18n/film25.json içinde karşılığı olmayan yazıları da bildirir. --hizli ile kullanılabilir.
// Göz ve kulak yerine geçmez: kompozisyonu kareye bakarak, miksi dinleyerek onaylamak gerekir.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const { chromium } = createRequire(process.env.NODE_PATH ? process.env.NODE_PATH + '/' : import.meta.url)('playwright');
const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SINIR = { okuma: 1.2, beyaz: 2, karanlik: 6.5, adim: 0.25, enUzun: 180 }, hizli = process.argv.includes('--hizli'); if (hizli) SINIR.adim = 1; for (const a of process.argv) if (/^--adim=/.test(a)) SINIR.adim = +a.slice(7);
const DIL = process.argv.find((a) => a.startsWith('--dil='))?.slice(6) || 'tr';
const aralik = (L, ad) => { const o = []; for (const t of L) { const s = o[o.length - 1]; if (s && t - s[1] <= SINIR.adim * 1.5) s[1] = t; else o.push([t, t]); } return o.map(([a, b]) => ({ a, b, ad })); };

async function bak(b, film) {
  const p = await b.newPage({ viewport: { width: 1100, height: 760 } }), hata = [], uyari = new Set();
  p.on('pageerror', (e) => hata.push('sayfa hatası: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error') hata.push('konsol: ' + m.text()); else if (/^sprite yok/.test(m.text())) uyari.add(m.text()); });
  await p.addInitScript(() => {                                      // ekrana yazılan her metnin kutusu kaydedilir
    window.__yazi = []; const F = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (s, x, y, ...k) {
      if (this.globalAlpha > 0.15) { const w = this.measureText(s).width, h = parseFloat(this.font.match(/([\d.]+)px/)?.[1] || 14), x0 = this.textAlign === 'center' ? x - w / 2 : this.textAlign === 'right' ? x - w : x, m = this.getTransform(); window.__yazi.push([String(s), x0 * m.a + m.e, y * m.d + m.f - h / 2, w * m.a, h * m.d, this.canvas.width, this.canvas.height]); }
      return F.call(this, s, x, y, ...k);
    };
  });
  await p.goto('file://' + path.join(kok, film + '.html') + '?lang=' + DIL);
  await p.waitForFunction(() => window.seek && !document.getElementById('start').disabled, null, { timeout: 60000 });
  const r = await p.evaluate(async ([adim, hizli]) => {
    const cv = [...document.querySelectorAll('#stage canvas')].find((c) => c.getContext('webgl2')) || document.querySelector('#stage canvas'), k = document.createElement('canvas'); k.width = 160; k.height = 90;
    const q = k.getContext('2d', { willReadFrequently: true }), bar = +document.getElementById('bar').max, dur = bar > 1000 ? bar / 10 : bar, kare = [];
    for (let t = 0; t < dur; t += adim) {
      window.__yazi.length = 0; seek(t); const yazi = window.__yazi.slice();
      q.drawImage(cv, 0, 0, 160, 90); const d = q.getImageData(0, 0, 160, 90).data; let top = 0, by = 0, par = 0;
      for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; top += l; if (Math.min(d[i], d[i + 1], d[i + 2]) > 247) by++; if (l > 40) par++; }
      kare.push({ t, ort: top / 14400, by: by / 144, par: par / 144, yazi });
    }
    let ses = null;
    if (!hizli && typeof PARTS !== 'undefined' && typeof yapimci === 'function') {
      const o = await yapimci(PARTS[0]).isle(), L = o.getChannelData(0), R = o.getChannelData(1), sr = o.sampleRate, sn = [];
      for (let s = 0; s < dur; s++) { let e = 0, tepe = 0; for (let i = s * sr; i < Math.min(L.length, (s + 1) * sr); i++) { e += L[i] * L[i] + R[i] * R[i]; tepe = Math.max(tepe, Math.abs(L[i]), Math.abs(R[i])); } sn.push([Math.sqrt(e / 2 / sr), tepe]); }
      ses = { eksik: [...(o.missing || [])], sn };
    }
    return { dur, kare, ses };
  }, [SINIR.adim, hizli]);
  const kusur = [...new Set(hata), ...uyari], bilgi = [];
  if (!hizli && r.dur > SINIR.enUzun) kusur.push(`film ${r.dur} sn, sınır ${SINIR.enUzun}`);
  // yazılar: ekranda kalma süresi, kadraj, çakışma
  const gor = new Map(), disi = new Map();
  for (const f of r.kare) f.yazi.forEach(([s, x, y, w, h, W, H], i) => {
    if (s.trim().length < 3) return;
    if (!gor.has(s)) gor.set(s, []); gor.get(s).push(f.t);
    if (x < -1 || x + w > W + 1 || y < -1 || y + h > H + 1) { if (!disi.has(s)) disi.set(s, []); disi.get(s).push(f.t); }
    f.yazi.slice(i + 1).forEach(([s2, x2, y2, w2, h2]) => { if (s2 !== s && s2.trim().length > 2 && x < x2 + w2 && x2 < x + w && y < y2 + h2 * 0.8 && y2 < y + h * 0.8) kusur.push(`${f.t.toFixed(1)} sn yazılar üst üste: "${s}" / "${s2}"`); });
  });
  if (DIL !== 'tr') for (const s of gor.keys()) if (/[ğışçĞİŞÇ]/.test(s) && !/█/.test(s)) kusur.push(`çevrilmemiş: "${s}"`);
  for (const [s, L] of disi) for (const { a, b } of aralik(L)) if (b - a >= 0.7) kusur.push(`${a.toFixed(1)} sn yazı kadraj dışında: "${s}"`);      // başlık kartının kayarak girişi sayılmaz
  // okunma süresi: şüpheli yazının başı ve sonu 0,05 sn adımla yeniden aranır; sayaçlar (sonu rakam ya da birim) ve tek ünlemler sayılmaz
  if (!hizli) {
    const aday = []; for (const [s, L] of gor) if (!/\d\s*\S?$/.test(s)) for (const { a, b } of aralik(L)) if (b - a < SINIR.okuma && a > 0) aday.push([s, a, b]);
    const sn = await p.evaluate(([L, adim]) => L.map(([s, a, b]) => { const var_ = (t) => { window.__yazi.length = 0; seek(t); return window.__yazi.some((y) => y[0] === s); }; let x = a, y = b; while (x - 0.05 > a - adim && var_(x - 0.05)) x -= 0.05; while (y + 0.05 < b + adim && var_(y + 0.05)) y += 0.05; return y - x + 0.05; }), [aday, SINIR.adim]);
    aday.forEach(([s, a], i) => { if (sn[i] < (s.replace(/[^\p{L}]/gu, '').length <= 12 ? 0.8 : SINIR.okuma - 0.15)) kusur.push(`"${s}" yalnız ${sn[i].toFixed(2)} sn (${a.toFixed(1)})`); });
  }
  await p.close();
  // ışık
  for (const x of aralik(r.kare.filter((f) => f.by > SINIR.beyaz).map((f) => f.t))) kusur.push(`yanmış beyaz ${x.a.toFixed(1)}-${x.b.toFixed(1)} sn`);
  for (const x of aralik(r.kare.filter((f) => f.par < 0.25 && f.t > 0.5 && !f.yazi.some((y) => y[0].trim().length > 2)).map((f) => f.t))) (x.b - x.a > SINIR.karanlik && x.b < r.dur - 0.5 ? kusur : bilgi).push(`karanlık ${x.a.toFixed(1)}-${x.b.toFixed(1)} sn`);
  bilgi.push(`en beyaz kare %${Math.max(...r.kare.map((f) => f.by)).toFixed(2)}`, `ortalama parlaklık ${(r.kare.reduce((a, f) => a + f.ort, 0) / r.kare.length).toFixed(1)}/255`, `${gor.size} yazı`);
  if (r.ses) {
    if (r.ses.eksik.length) kusur.push('eksik ses: ' + r.ses.eksik.join(', '));
    const s = r.ses.sn, tepe = Math.max(...s.map((x) => x[1])); if (tepe > 1.001) kusur.push(`ses tepesi ${tepe.toFixed(2)} (kırpılır)`);
    const sus = s.map((x, i) => x[0] < 0.0006 ? i : -1).filter((i) => i > 0 && i < s.length - 3); let u = 0, en = 0, son = -9; for (const i of sus) { u = i === son + 1 ? u + 1 : 1; son = i; en = Math.max(en, u); } if (en > 3) kusur.push(`${en} sn tam sessizlik (${son}. saniyede biter)`);
    bilgi.push(`ses tepe ${tepe.toFixed(2)}`, `en gürültülü saniye ${s.reduce((m, x, i) => x[0] > s[m][0] ? i : m, 0)}`);
  }
  console.log(`${kusur.length ? 'KUSURLU' : 'TEMİZ  '} ${film}  ${r.dur} sn, ${r.kare.length} kare · ${bilgi.join(' · ')}${[...new Set(kusur)].slice(0, 20).map((x) => '\n    - ' + x).join('')}`);
  return kusur.length;
}
const L = process.argv.slice(2).filter((x) => x[0] !== '-'), is = [...L]; let toplam = 0;
await Promise.all(Array.from({ length: Math.min(4, L.length) }, async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  while (is.length) { const f = is.shift(); try { toplam += await bak(b, f); } catch (e) { toplam++; console.log('KUSURLU ' + f + '\n    - açılmadı: ' + e.message.split('\n')[0]); } }
  await b.close();
}));
process.exitCode = toplam ? 1 : 0;
