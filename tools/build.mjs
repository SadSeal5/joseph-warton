// Parçaları tek dosyalık HTML'lere birleştirir: node tools/build.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url), FILMS = {
  'son-vardiya.html': ['page.html', 'assets', 'sprites', 'engine', 'scene', 'main'],
  'index.html': ['joseph/page.html', 'joseph/assets', 'sprites', 'engine', 'joseph/film', 'joseph/sound', 'joseph/player'],
};
for (const [name, [page, ...parts]] of Object.entries(FILMS)) {
  if (!existsSync(new URL(page, src))) continue;
  const js = parts.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}</script>`).join('\n');
  const out = r(new URL(page, src), 'utf8').replace('/*SCRIPTS*/', () => js); w(new URL('../' + name, import.meta.url), out); console.log(name, Math.round(out.length / 1024), 'KB');
}
