// Parçaları tek dosyalık HTML'lere birleştirir: node tools/build.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url), KIT = ['sprites', 'engine', 'joseph/stage'];
const FILMS = {
  'son-vardiya.html': { page: 'page.html', js: ['assets', 'sprites', 'engine', 'scene', 'main'] },
  'index.html': { page: 'joseph/page.html', js: ['joseph/assets', ...KIT, 'joseph/film', 'joseph/synth', 'joseph/sound', 'joseph/player'], text: {
    title: 'Joseph Warton', path: '', image: 'onizleme.png', desc: 'Korkak bir bilim adamı, çalıntı bir klonlama makinesi ve dört atkı. Bir Space Station 13 hikayesi.',
    intro: 'Korkak bir bilim adamı, çalıntı bir klonlama makinesi ve dört atkı. Kan ve yanıp sönen ışık içerir.',
    search: "Space Station 13 sprite'larıyla yapılmış 88 saniyelik 2.5D kısa film. Korkak bilim adamı Joseph Warton kendini klonlar, korkuyu silen bir çip takar ve dört korkusuz klonunun sonunu gösterir. Tarayıcıda oynar." } },
};
for (const [name, { page, js, text = {} }] of Object.entries(FILMS)) {
  if (![page, ...js.map((n) => n + '.js')].every((f) => existsSync(new URL(f, src)))) continue;
  const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}</script>`).join('\n');
  const out = r(new URL(page, src), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => text[k]).replace('/*SCRIPTS*/', () => code); w(new URL('../' + name, import.meta.url), out); console.log(name, Math.round(out.length / 1024), 'KB');
}
