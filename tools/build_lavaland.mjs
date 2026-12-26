// Lavaland 2.5D tek dosyalık HTML'ini üretir: node tools/build_lavaland.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const js = ['sprites', 'lavaland/assets', 'lavaland/mapdata', 'lavaland/viewer'];
const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}\n</script>`).join('\n');
const page = r(new URL('lavaland/page.html', src), 'utf8').replace('/*SCRIPTS*/', () => code);
w(new URL('../lavaland.html', import.meta.url), page);
console.log('lavaland.html', Math.round(page.length / 1024), 'KB');
