// "Bizi Joseph Warton Kurtardı"daki güvenlik kamerası kayıtlarını Kaptan bölümünün (kaptan.html) kendi karelerinden üretir:
// node tools/bake_kayit.mjs   (playwright gerekir) → src/kahraman/kayit.js
import { writeFileSync as w } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const CLIPS = { muz: [21.02, 22.8, 12], cip: [30.4, 33.95, 12], kapsul: [37.1, 38.95, 24] };   // [başlangıç, bitiş, kare/sn] — kaptan.html saniyesi
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const out = {};
await Promise.all(Object.entries(CLIPS).map(async ([id, [a, z, fps]]) => {
  const p = await b.newPage({ viewport: { width: 640, height: 480 } });
  await p.goto(new URL('../kaptan.html', import.meta.url).href); await p.waitForFunction(() => window.seek && !document.getElementById('start')?.disabled);
  await p.addStyleTag({ content: '#ui,#eps,footer{display:none!important}#stage{width:640px!important;height:360px!important}' }); await p.waitForTimeout(300);
  out[id] = { fps, f: await p.evaluate(([a, z, fps]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), gl = document.getElementById('gl'), r = []; c.width = 640; c.height = 360;
    for (let t = a; t <= z; t += 1 / fps) {
      seek(t); g.globalCompositeOperation = 'copy'; g.filter = 'saturate(.5) brightness(1.25)'; g.drawImage(gl, 0, 0, 640, 360);
      g.filter = 'none'; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9cffcb'; g.fillRect(0, 0, 640, 360); r.push(c.toDataURL('image/webp', 0.68).split(',')[1]);
    }
    return r;
  }, [a, z, fps]) };
}));
await b.close();
const js = 'const KAYIT = ' + JSON.stringify(out) + ';\n'; w(new URL('../src/kahraman/kayit.js', import.meta.url), js);
console.log('src/kahraman/kayit.js', Object.entries(out).map(([k, v]) => k + ' ' + v.f.length).join(', '), Math.round(js.length / 1024), 'KB');
