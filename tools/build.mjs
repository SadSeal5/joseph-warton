// Parçaları tek dosyalık HTML'lere birleştirir: node tools/build.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url), KIT = ['sprites', 'engine', 'joseph/stage'];
const FILMS = {
  'son-vardiya.html': { page: 'page.html', js: ['assets', 'sprites', 'engine', 'scene', 'main'] },
  'index.html': { page: 'joseph/page.html', js: ['joseph/assets', ...KIT, 'joseph/film', 'joseph/synth', 'joseph/sound', 'joseph/player'], text: {
    title: 'Joseph Warton', role: 'Introduction', path: '', image: 'onizleme.png', desc: 'Korkak bir bilim adamı, çalıntı bir klonlama makinesi ve dört atkı. Bir Space Station 13 hikayesi.',
    intro: 'Korkak bir bilim adamı, çalıntı bir klonlama makinesi ve dört atkı. Kan ve yanıp sönen ışık içerir.',
    search: "Space Station 13 sprite'larıyla yapılmış 88 saniyelik 2.5D kısa film. Korkak bilim adamı Joseph Warton kendini klonlar, korkuyu silen bir çip takar ve dört korkusuz klonunun sonunu gösterir. Tarayıcıda oynar." } },
  'hain.html': { page: 'joseph/page.html', js: ['hain/assets', ...KIT, 'hain/film', 'joseph/synth', 'hain/sound', 'joseph/player'], text: {
    title: 'Klon 5: Hain', role: 'Hain', path: 'hain.html', image: 'onizleme-hain.png', desc: "Joseph Warton'ın beşinci klonu bir hain. Işın kılıcı, iki ortak ve tek görev: güvenliği yok et.",
    intro: "Joseph Warton'ın beşinci klonu bir hain. Işın kılıcı, iki ortak, tek görev. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın hain klonu, aşçı ve pandomimciyle birlikte güvenlik ekibine saldırır. Tarayıcıda oynar." } },
  'anomali.html': { page: 'joseph/page.html', js: ['anomali/assets', ...KIT, 'anomali/film', 'joseph/synth', 'anomali/sound', 'joseph/player'], text: {
    title: 'Klon 6: Araştırma Direktörü', role: 'Araştırma Direktörü', path: 'anomali.html', image: 'onizleme-anomali.png', desc: "Joseph Warton'ın altıncı klonu Araştırma Direktörü. Herkes anomaliden kaçarken o not alıyor.",
    intro: "Joseph Warton'ın altıncı klonu Araştırma Direktörü. Herkes kaçarken o not alıyor. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın korkusuz Araştırma Direktörü klonu, kontrolden çıkan bir anomaliye fazla yaklaşır. Tarayıcıda oynar." } },
  'muhendis.html': { page: 'joseph/page.html', js: ['muhendis/assets', ...KIT, 'muhendis/film', 'joseph/synth', 'muhendis/sound', 'joseph/player'], text: {
    title: 'Klon 7: Mühendis', role: 'Mühendis', path: 'muhendis.html', image: 'onizleme-muhendis.png', desc: "Joseph Warton'ın yedinci klonu mühendis. Motor eriyor, o beş dakika daha uyumak istiyor.",
    intro: "Joseph Warton'ın yedinci klonu mühendis. Motor eriyor, o uyuyor. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 40 saniyelik 2.5D kısa film. Joseph Warton'ın tembel mühendis klonu, istasyonun motoru erirken alarmı susturur. Tarayıcıda oynar." } },
  'madenci.html': { page: 'joseph/page.html', js: ['madenci/assets', ...KIT, 'madenci/film', 'joseph/synth', 'madenci/sound', 'joseph/player'], text: {
    title: 'Klon 8: Madenci', role: 'Madenci', path: 'madenci.html', image: 'onizleme-madenci.png', desc: "Joseph Warton'ın sekizinci klonu madenci. Karşısında bir ejderha var, o hâlâ altın topluyor.",
    intro: "Joseph Warton'ın sekizinci klonu madenci. Ejderha ateş püskürtüyor, o altın topluyor. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 42 saniyelik 2.5D kısa film. Joseph Warton'ın açgözlü madenci klonu, lav gezegeninde bir ejderhanın hazinesini kaçırmaya çalışır. Tarayıcıda oynar." } },
  'rahip.html': { page: 'joseph/page.html', js: ['rahip/assets', ...KIT, 'rahip/film', 'joseph/synth', 'rahip/sound', 'joseph/player'], text: {
    title: 'Klon 9: Rahip', role: 'Rahip', path: 'rahip.html', image: 'onizleme-rahip.png', desc: "Joseph Warton'ın dokuzuncu klonu rahip. Şapele canavar giriyor, o canavarı bile affediyor.",
    intro: "Joseph Warton'ın dokuzuncu klonu rahip. Herkesi affediyor, canavarı bile. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 44 saniyelik 2.5D kısa film. Joseph Warton'ın iyi niyetli rahip klonu, şapelde şekil değiştiren bir canavarı affetmeye çalışır. Tarayıcıda oynar." } },
  'kaptan.html': { page: 'joseph/page.html', js: ['kaptan/assets', ...KIT, 'kaptan/film', 'joseph/synth', 'kaptan/sound', 'joseph/player'], text: {
    title: 'Klon 10: Kaptan', role: 'Kaptan', path: 'kaptan.html', image: 'onizleme-kaptan.png', desc: "Joseph Warton'ın onuncu klonu kaptan. Klon olduğunu biliyor, dokuzunun öldüğünü de. Yine de gidiyor.",
    intro: "Joseph Warton'ın onuncu klonu kaptan. Kaçıncı olduğunu biliyor. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 54 saniyelik 2.5D kısa film. Joseph Warton'ın kaptan klonu nükleer ajanlara, bir muz kabuğuna ve durmayan bir bombaya karşı. Tarayıcıda oynar." } },
  'temizlikci.html': { page: 'joseph/page.html', js: ['temizlikci/assets', ...KIT, 'temizlikci/film', 'joseph/synth', 'temizlikci/sound', 'joseph/player'], text: {
    title: 'Klon 11: Temizlikçi', role: 'Temizlikçi', path: 'temizlikci.html', image: 'onizleme-temizlikci.png', desc: "Joseph Warton'ın on birinci klonu temizlikçi. Tarikat kanla rün çiziyor, o arkalarından siliyor.",
    intro: "Joseph Warton'ın on birinci klonu temizlikçi. Kurallar kuraldır. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 50 saniyelik 2.5D kısa film. Joseph Warton'ın kuralcı temizlikçi klonu, bir kan tarikatının ayinini paspasla bozar. Tarayıcıda oynar." } },
  'dedektif.html': { page: 'joseph/page.html', js: ['dedektif/assets', ...KIT, 'dedektif/film', 'joseph/synth', 'dedektif/sound', 'joseph/player'], text: {
    title: 'Klon 12: Dedektif', role: 'Dedektif', path: 'dedektif.html', image: 'onizleme-dedektif.png', desc: "Son bölüm. Joseph Warton'ın on ikinci klonu dedektif: on bir ölüm, hep aynı yüz, tek şüpheli.",
    intro: "Son bölüm. Joseph Warton'ın on ikinci klonu dedektif ve kimseye güvenmiyor. Kan, silah ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 64 saniyelik 2.5D kısa film. Zombi salgınında paranoyak dedektif klon, on bir klonun ölümünü soruşturur ve Joseph Warton'ın kapısına varır. Tarayıcıda oynar." } },
  'asistan.html': { page: 'joseph/page.html', js: ['asistan/assets', ...KIT, 'asistan/film', 'joseph/synth', 'asistan/sound', 'joseph/player'], text: {
    title: 'Kaçan Klon: Asistan', role: 'Asistan', path: 'asistan.html', image: 'onizleme-asistan.png', desc: "Joseph Warton uyurken bir klon kaçtı. İşi yok, yetkisi yok, bir günü var.",
    intro: "Joseph uyurken bir klon kaçtı. İşi yok, yetkisi yok, bir günü var. Kan ve yanıp sönen ışık içerir.",
    credit: ' Hapşırma sesi: InspectorJ, <a href="https://freesound.org/s/352177/">CC BY 4.0</a>.',
    search: "Space Station 13 sprite'larıyla yapılmış 60 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan bir klon, istasyonda asistan olarak kısacık bir hayat kurar. Tarayıcıda oynar." } },
  'barmen.html': { page: 'joseph/page.html', js: ['barmen/assets', ...KIT, 'barmen/film', 'joseph/synth', 'barmen/sound', 'joseph/player'], text: {
    title: 'Kaçan Klon: Barmen', role: 'Barmen', path: 'barmen.html', image: 'onizleme-barmen.png', desc: "Kaçan bir klon barda herkesi dinliyor. Bu gece karşısına kendi yüzü oturdu.",
    intro: "Kaçan bir klon barda herkesi dinliyor. Bu gece karşısına kendi yüzü oturdu. Kan, silah ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 63 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan barmen klon, bir gece kendisiyle aynı yüzü taşıyan dedektifle karşılaşır. Tarayıcıda oynar." } },
  'mahkum.html': { page: 'joseph/page.html', js: ['mahkum/assets', ...KIT, 'mahkum/film', 'joseph/synth', 'mahkum/sound', 'joseph/player'], text: {
    title: 'Kaçan Klon: Mahkum', role: 'Mahkum', path: 'mahkum.html', image: 'onizleme-mahkum.png', desc: "Kaçan bir klon, başka bir klonun suçundan hapse düştü. Ömrü bitmeden kaçması gerekiyor.",
    intro: "Kaçan bir klon, başka bir klonun suçundan hapse düştü. Ömrü bitmeden kaçması gerekiyor. Kan ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 64 saniyelik 2.5D kısa film. Joseph Warton'ın makinesinden kaçan bir klon, yanlış yüz yüzünden hapse düşer, Beepsky'den kaçar ve ömrünü durdurmanın yolunu arar. Tarayıcıda oynar." } },
  'doktor.html': { page: 'joseph/page.html', js: ['doktor/assets', ...KIT, 'doktor/film', 'joseph/synth', 'doktor/sound', 'joseph/player'], text: {
    title: 'Kaçan Klon: Doktor', role: 'Doktor', path: 'doktor.html', image: 'onizleme-doktor.png', desc: "Kaçan bir klon geceleri hastalarından kan çalıyor. Neden kanadığını öğrenmeden ölmek istemiyor.",
    intro: "Kaçan bir klon geceleri hastalarından kan çalıyor. Neden kanadığını öğrenmeden ölmek istemiyor. Korku ve kan içerir, ışıklar yanıp söner.",
    search: "Space Station 13 sprite'larıyla yapılmış 75 saniyelik 2.5D korku filmi. Joseph Warton'ın makinesinden kaçan bir klon doktor olur, hastalığının nedenini ararken morgda kendi yüzünü bulur. Tarayıcıda oynar." } },
  'final.html': { page: 'joseph/page.html', js: ['final/assets', ...KIT, 'final/ortak', 'final/perde1', 'final/perde2', 'final/perde3', 'joseph/synth', 'final/birlestir', 'joseph/player'], text: {
    title: 'Son Kopya', role: 'Final', path: 'final.html', image: 'onizleme-final.png', desc: "Joseph Warton serisinin finali, ilk üç perde. Bildiğiniz hikâye, bu kez duvarın arkasından.",
    intro: "Finalin ilk üç perdesi, son ikisi çekiliyor. Bildiğiniz hikâye, bu kez duvarın arkasından. Kan, silah ve yanıp sönen ışık içerir.",
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D film, ilk üç perdesiyle 12 dakika. Joseph Warton serisinin finali: gerçek Joseph bunca zaman duvarın arkasındaymış. Tarayıcıda oynar." } },
};
// taslak: henüz yayınlanmadı, bölüm seçicide görünmez
const EPS = Object.entries(FILMS).filter(([, f]) => f.text && !f.taslak);                  // bölüm seçici: tanıtım ve klonların meslekleri, yayın sırasıyla
const nav = (name) => EPS.map(([n, { text: e }]) => `<a href="${n}" title="${e.title}"${n === name ? ' aria-current="page"' : ''}>${e.role}</a>`).join('');
const next = (name) => { const i = EPS.findIndex(([k]) => k === name), n = i < 0 ? null : EPS[i + 1]; return n ? `<a id="next" href="${n[0]}">Sonraki bölüm</a>` : ''; };
for (const [name, { page, js, text = {} }] of Object.entries(FILMS)) {
  if (![page, ...js.map((n) => n + '.js')].every((f) => existsSync(new URL(f, src)))) continue;
  const code = js.map((n) => `<script>\n${r(new URL(n + '.js', src), 'utf8')}</script>`).join('\n');
  const out = r(new URL(page, src), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => ({ credit: '', ...text, nav: nav(name), next: next(name) })[k]).replace('/*SCRIPTS*/', () => code); w(new URL('../' + name, import.meta.url), out); console.log(name, Math.round(out.length / 1024), 'KB');
}
