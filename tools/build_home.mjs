// Ana Menü (3 sekmeli hub) HTML'ini üretir: node tools/build_home.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
const page = r(new URL('../src/home/page.html', import.meta.url), 'utf8').replace('/*EN*/', () => r(new URL('../src/home/en.json', import.meta.url), 'utf8'));   // İngilizcesi: src/home/en.json
w(new URL('../index.html', import.meta.url), page);
console.log('index.html', Math.round(page.length / 1024), 'KB');
