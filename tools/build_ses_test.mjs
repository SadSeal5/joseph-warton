// Ses Dinleme ve Denetim İstasyonu tek dosyalık HTML'ini üretir: node tools/build_ses_test.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url);
const candidates = ['tur/assets', 'kahve/assets', 'kahraman/assets', 'kurator/assets', 'vardiya/assets'];
const js = candidates.filter((n) => existsSync(new URL(n + '.js', src)));
const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}\n</script>`).join('\n');
const page = r(new URL('ses-test/page.html', src), 'utf8').replace('/*SCRIPTS*/', () => code);
w(new URL('../ses-test.html', import.meta.url), page);
console.log('ses-test.html', Math.round(page.length / 1024), 'KB', '(' + js.join(', ') + ')');
