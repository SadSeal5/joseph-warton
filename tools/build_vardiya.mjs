// 11454. Vardiya Günlük Raporu 2.5D tek dosyalık HTML'ini üretir: node tools/build_vardiya.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const js = ['metastation/assets', 'metastation/mapdata', 'vardiya/assets', 'vardiya/film'];
const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}\n</script>`).join('\n');
const page = r(new URL('vardiya/page.html', src), 'utf8').replace('/*SCRIPTS*/', () => code);
w(new URL('../vardiya.html', import.meta.url), page);
console.log('vardiya.html', Math.round(page.length / 1024), 'KB');
