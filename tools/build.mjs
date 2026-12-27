// Parçaları tek dosyalık HTML'lere birleştirir: node tools/build.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url), KIT = ['sprites', 'engine', 'joseph/stage'];
const LANG_ORDER = ['tr', 'en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'ja', 'zh', 'ko', 'ar'];

const FILMS = {
  'son-vardiya.html': { page: 'page.html', js: ['assets', 'sprites', 'engine', 'scene', 'main'] },
  'joseph.html': { page: 'joseph/page.html', ep: 'joseph', path: 'joseph.html', metaKey: 'index.html', image: 'onizleme.png', js: ['joseph/assets', ...KIT, 'joseph/film', 'joseph/synth', 'joseph/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 88 saniyelik 2.5D kısa film. Korkak bilim adamı Joseph Warton kendini klonlar, korkuyu silen bir çip takar ve dört korkusuz klonunun sonunu gösterir. Tarayıcıda oynar." },
  'hain.html': { page: 'joseph/page.html', ep: 'hain', path: 'hain.html', image: 'onizleme-hain.png', js: ['hain/assets', ...KIT, 'hain/film', 'joseph/synth', 'hain/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın hain klonu, aşçı ve pandomimciyle birlikte güvenlik ekibine saldırır. Tarayıcıda oynar." },
  'anomali.html': { page: 'joseph/page.html', ep: 'anomali', path: 'anomali.html', image: 'onizleme-anomali.png', js: ['anomali/assets', ...KIT, 'anomali/film', 'joseph/synth', 'anomali/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın korkusuz Araştırma Direktörü klonu, kontrolden çıkan bir anomaliye fazla yaklaşır. Tarayıcıda oynar." },
  'muhendis.html': { page: 'joseph/page.html', ep: 'muhendis', path: 'muhendis.html', image: 'onizleme-muhendis.png', js: ['muhendis/assets', ...KIT, 'muhendis/film', 'joseph/synth', 'muhendis/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın tembel mühendis klonu, istasyonun motoru erirken alarmı susturur. Tarayıcıda oynar." },
  'madenci.html': { page: 'joseph/page.html', ep: 'madenci', path: 'madenci.html', image: 'onizleme-madenci.png', js: ['madenci/assets', ...KIT, 'madenci/film', 'joseph/synth', 'madenci/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 42 saniyelik 2.5D kısa film. Joseph Warton'ın açgözlü madenci klonu, lav gezegeninde bir ejderhanın hazinesini kaçırmaya çalışır. Tarayıcıda oynar." },
  'rahip.html': { page: 'joseph/page.html', ep: 'rahip', path: 'rahip.html', image: 'onizleme-rahip.png', js: ['rahip/assets', ...KIT, 'rahip/film', 'joseph/synth', 'rahip/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 44 saniyelik 2.5D kısa film. Joseph Warton'ın iyi niyetli rahip klonu, şapelde şekil değiştiren bir canavarı affetmeye çalışır. Tarayıcıda oynar." },
  'kaptan.html': { page: 'joseph/page.html', ep: 'kaptan', path: 'kaptan.html', image: 'onizleme-kaptan.png', js: ['kaptan/assets', ...KIT, 'kaptan/film', 'joseph/synth', 'kaptan/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 54 saniyelik 2.5D kısa film. Joseph Warton'ın kaptan klonu nükleer ajanlara, bir muz kabuğuna ve durmayan bir bombaya karşı. Tarayıcıda oynar." },
  'temizlikci.html': { page: 'joseph/page.html', ep: 'temizlikci', path: 'temizlikci.html', image: 'onizleme-temizlikci.png', js: ['temizlikci/assets', ...KIT, 'temizlikci/film', 'joseph/synth', 'temizlikci/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 50 saniyelik 2.5D kısa film. Joseph Warton'ın kuralcı temizlikçi klonu, bir kan tarikatının ayinini paspasla bozar. Tarayıcıda oynar." },
  'dedektif.html': { page: 'joseph/page.html', ep: 'dedektif', path: 'dedektif.html', image: 'onizleme-dedektif.png', js: ['dedektif/assets', ...KIT, 'dedektif/film', 'joseph/synth', 'dedektif/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 64 saniyelik 2.5D kısa film. Zombi salgınında paranoyak dedektif klon, on bir klonun ölümünü soruşturur ve Joseph Warton'ın kapısına varır. Tarayıcıda oynar." },
  'asistan.html': { page: 'joseph/page.html', ep: 'asistan', path: 'asistan.html', image: 'onizleme-asistan.png', sneeze: true, js: ['asistan/assets', ...KIT, 'asistan/film', 'joseph/synth', 'asistan/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 60 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan bir klon, istasyonda asistan olarak kısacık bir hayat kurar. Tarayıcıda oynar." },
  'barmen.html': { page: 'joseph/page.html', ep: 'barmen', path: 'barmen.html', image: 'onizleme-barmen.png', js: ['barmen/assets', ...KIT, 'barmen/film', 'joseph/synth', 'barmen/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 63 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan barmen klon, bir gece kendisiyle aynı yüzü taşıyan dedektifle karşılaşır. Tarayıcıda oynar." },
  'mahkum.html': { page: 'joseph/page.html', ep: 'mahkum', path: 'mahkum.html', image: 'onizleme-mahkum.png', js: ['mahkum/assets', ...KIT, 'mahkum/film', 'joseph/synth', 'mahkum/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 64 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan bir klon, yanlış yüz yüzünden hapse düşer, Beepsky'den kaçar ve ömrünü durdurmanın yolunu arar. Tarayıcıda oynar." },
  'doktor.html': { page: 'joseph/page.html', ep: 'doktor', path: 'doktor.html', image: 'onizleme-doktor.png', js: ['doktor/assets', ...KIT, 'doktor/film', 'joseph/synth', 'doktor/sound', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 75 saniyelik 2.5D korku filmi. Joseph Warton'ın makinesinden kaçan bir klon doktor olur, hastalığının nedenini ararken morgda kendi yüzünü bulur. Tarayıcıda oynar." },
  'final.html': { page: 'joseph/page.html', ep: 'final', path: 'final.html', image: 'onizleme-final.png', js: ['final/assets', ...KIT, 'final/ortak', 'final/perde1', 'final/perde2', 'final/perde3', 'final/perde4', 'final/perde5', 'joseph/synth', 'final/birlestir', 'joseph/player'],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D film, beş perde, 21 dakika. Joseph Warton serisinin finali: gerçek Joseph bunca zaman duvarın arkasındaymış. Tarayıcıda oynar." },
};

// Load all available language JSON packs from src/i18n/
const PACKS = {};
for (const code of LANG_ORDER) {
  const url = new URL(`i18n/${code}.json`, src);
  if (existsSync(url)) PACKS[code] = JSON.parse(r(url, 'utf8'));
}
const ACTIVE_LANGS = LANG_ORDER.filter((c) => PACKS[c]);
const LANG_LIST = ACTIVE_LANGS.map((c) => [c, PACKS[c].name]);
const TR = PACKS.tr;

const EPS = Object.entries(FILMS).filter(([, f]) => f.ep && !f.taslak);
const metaOf = (P, name, f) => P.meta[name] || P.meta[f?.metaKey || FILMS[name]?.metaKey];
const nav = (name) => EPS.map(([n, f]) => { const m = metaOf(TR, n, f); return `<a href="${n}" title="${m.title}"${n === name ? ' aria-current="page"' : ''}>${m.role}</a>`; }).join('');
const next = (name) => { const i = EPS.findIndex(([k]) => k === name), n = i < 0 ? null : EPS[i + 1]; return n ? `<a id="next" href="${n[0]}">${TR.ui.next}</a>` : ''; };

// Collect only the translation keys actually referenced in a given episode's JS source
function usedKeysForEpisode(jsList, allKeys, pfxKeys) {
  const srcText = jsList
    .filter((n) => !n.endsWith('/assets') && !n.endsWith('/sound') && !n.endsWith('/synth') && n !== 'sprites' && n !== 'engine' && n !== 'joseph/stage' && n !== 'joseph/player')
    .map((n) => r(new URL(n + '.js', src), 'utf8'))
    .join('\n')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"');
  const strKeys = allKeys.filter((k) => srcText.includes(k));
  const usedPfx = pfxKeys.filter((p) => srcText.includes(p));
  return { strKeys, usedPfx };
}

const ALL_STR_KEYS = Object.keys(PACKS.en?.strings || {});
const ALL_PFX_KEYS = Object.keys(PACKS.en?.prefixes || {});

for (const [name, f] of Object.entries(FILMS)) {
  const { page, js } = f;
  if (![page, ...js.map((n) => n + '.js')].every((p) => existsSync(new URL(p, src)))) continue;
  let i18nScript = '';
  let text = {};
  if (f.ep && TR) {
    const trM = metaOf(TR, name, f);
    text = {
      title: trM.title, role: trM.role, path: f.path, image: f.image,
      desc: trM.desc, intro: trM.intro, search: f.search,
      credit: f.sneeze ? ' ' + TR.ui.sneeze : '',
    };
    const { strKeys, usedPfx } = usedKeysForEpisode(js, ALL_STR_KEYS, ALL_PFX_KEYS);
    const data = {};
    for (const code of ACTIVE_LANGS) {
      const P = PACKS[code];
      const navMap = Object.fromEntries(EPS.map(([en, ef]) => { const m = metaOf(P, en, ef); return [en, [m.title, m.role]]; }));
      const entry = { dir: P.dir || 'ltr', ui: P.ui, meta: metaOf(P, name, f), nav: navMap };
      if (code !== 'tr') {
        const str = {};
        for (const k of strKeys) if (P.strings && k in P.strings) str[k] = P.strings[k];
        const pfx = {};
        for (const p of usedPfx) if (P.prefixes && p in P.prefixes) pfx[p] = P.prefixes[p];
        if (Object.keys(str).length) entry.str = str;
        if (Object.keys(pfx).length) entry.pfx = pfx;
      }
      data[code] = entry;
    }
    i18nScript = `<script>\nconst HAS_SNEEZE = ${!!f.sneeze}, LANG_LIST = ${JSON.stringify(LANG_LIST)}, I18N_DATA = ${JSON.stringify(data)};\n</script>\n`;
  }
  const code = js.map((n) => (n === 'joseph/player' ? i18nScript : '') + `<script>\n${r(new URL(n + '.js', src), 'utf8')}</script>`).join('\n');
  const out = r(new URL(page, src), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => ({ credit: '', ...text, nav: nav(name), next: next(name) })[k]).replace('/*SCRIPTS*/', () => code);
  w(new URL('../' + name, import.meta.url), out);
  console.log(name, Math.round(out.length / 1024), 'KB', f.ep ? `(${ACTIVE_LANGS.length} langs)` : '');
}
