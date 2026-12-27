// Küratör ve Medbay 2.5D tek dosyalık HTML'ini üretir: node tools/build_kurator.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const js = ['metastation/assets', 'metastation/mapdata', 'kurator/assets', 'kurator/fizik', 'kurator/film'];
const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}\n</script>`).join('\n');
const page = r(new URL('kurator/page.html', src), 'utf8').replace('/*SCRIPTS*/', () => code);
w(new URL('../kurator.html', import.meta.url), page);
console.log('kurator.html', Math.round(page.length / 1024), 'KB');
