// MetaStation 2.5D tek dosyalık HTML'ini üretir: node tools/build_metastation.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const js = ['sprites', 'metastation/assets', 'metastation/mapdata', 'metastation/viewer'];
const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}\n</script>`).join('\n');
const page = r(new URL('metastation/page.html', src), 'utf8').replace('/*SCRIPTS*/', () => code);
w(new URL('../metastation.html', import.meta.url), page);
console.log('metastation.html', Math.round(page.length / 1024), 'KB');
