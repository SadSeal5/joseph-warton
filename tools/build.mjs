// Parçaları tek dosyalık HTML'lere birleştirir: node tools/build.mjs
import { existsSync, readFileSync as r, writeFileSync as w } from 'node:fs';
const src = new URL('../src/', import.meta.url), KIT = ['sprites', 'engine', 'joseph/stage'];
const LANG_ORDER = ['tr', 'en', 'es', 'fr', 'de', 'pt', 'it', 'ru', 'ja', 'zh', 'ko', 'ar'];

const HARITA = ['metastation/assets', 'metastation/mapdata'], OYNAT25 = ['film25/kopru', 'joseph/player'];
const SES25 = { ic: 'SES25', js: ['film25/ses', 'joseph/synth'], ver: 'bagla, yapimci, cues, calgi, kayFx, kayNota' };   // serinin ses motoru, kendi kapsamında
const FOOT25 = 'Harita ve sprite\'lar: <a href="https://github.com/SadSeal5/PsychonautStationMy">PsychonautStationMy</a> (CC BY-SA 3.0). MetaStation 2.5D motoru üzerinde koşar. Müzik bu hikâye için kodla üretildi.', FOOT25_EN = 'Map and sprites: <a href="https://github.com/SadSeal5/PsychonautStationMy">PsychonautStationMy</a> (CC BY-SA 3.0). Runs on the MetaStation 2.5D engine. Music generated in code for this story.';
/* İnternetten ses alan film (net: '<film>'): künye src/<film>/sesler.json'dan yazılır (CC BY bunu şart koşar) */
const kunye = (film, dil) => {
  const tr = dil === 'tr', L = Object.values(JSON.parse(r(new URL(`../src/${film}/sesler.json`, import.meta.url), 'utf8')).sesler), BAG = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/' };
  const liste = [...new Map(L.filter((s) => s.lisans !== 'CC0').map((s) => [s.eser, `“${s.eser}” ${s.yazar}, <a href="${s.sayfa}">${tr ? 'kaynak' : 'source'}</a>, ${BAG[s.lisans] ? `<a href="${BAG[s.lisans]}">${s.lisans}</a>` : tr ? 'kamu malı' : 'public domain'}`])).values()], cc0 = [...new Set(L.filter((s) => s.lisans === 'CC0').map((s) => s.yazar))];
  return (tr ? FOOT25.replace(/ Müzik bu hikâye.*/, '') + ' Müzik: ' : FOOT25_EN.replace(/ Music generated.*/, '') + ' Music: ') + liste.join('; ') + (tr ? '. Kayıtlar kesildi ve miksi değiştirildi.' : '. Recordings were cut and remixed.') + (cc0.length ? (tr ? ' Efektler (Freesound, CC0): ' : ' Effects (Freesound, CC0): ') + cc0.join(', ') + '.' : '');
};
const KAPTAN = { ic: 'KAPTAN', js: ['kaptan/assets', ...KIT, 'kaptan/film'], ver: 'Engine, loadAssets, buildScene' };   // Kaptan bölümü, kendi kapsamında ve sessiz: Kahraman'daki güvenlik kayıtları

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
  // 2.5D harita filmleri: aynı sayfa ve oynatıcı. Türkçe yazılır, çevirisi src/i18n/film25.json
  'korku.html': { page: 'joseph/page.html', ep: 'korku', path: 'korku.html', image: 'onizleme-korku.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'korku/assets', SES25, 'korku/sound', 'film25/motor', 'film25/ucleme', 'korku/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D gerilim sahnesi. Karanlık bir oda, asılı atkılar ve Joseph Warton. Tarayıcıda oynar." },
  'kahraman.html': { page: 'joseph/page.html', ep: 'kahraman', path: 'kahraman.html', image: 'onizleme-kahraman.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'kahraman/assets', KAPTAN, SES25, 'kahraman/sound', 'film25/kurgu', 'kahraman/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D kısa film. Kaptan'ın bombasından sonra küratör Selim gerçek kahramanı arar. Tarayıcıda oynar." },
  'kahve.html': { page: 'joseph/page.html', ep: 'kahve', path: 'kahve.html', image: 'onizleme-kahve.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'kahve/assets', SES25, 'kahve/sound', 'film25/kurgu', 'kahve/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D komedi. Klonlama makinesi çalınan genetikçi, istasyondaki bütün kahve makinelerini söker. Tarayıcıda oynar." },
  'tur.html': { page: 'joseph/page.html', ep: 'tur', gunluk: true, path: 'tur.html', image: 'onizleme-tur.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'tur/assets', SES25, 'tur/sound', 'film25/motor', 'film25/ucleme', 'film25/kurgu', 'tur/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D komedi. Bir asistan ampul değiştirmek için eldiven arar, arkasında bütün istasyon çöker. Tarayıcıda oynar." },
  'bes.html': { page: 'joseph/page.html', ep: 'bes', gunluk: true, path: 'bes.html', image: 'onizleme-bes.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'tur/assets', SES25, 'bes/sound', 'film25/motor', 'film25/ucleme', 'bes/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D komedi. Aynı beş dakika dört tanığın gözünden: bir cinayet mi, bir doğum günü mü? Tarayıcıda oynar." },
  'mekik.html': { page: 'joseph/page.html', ep: 'mekik', gunluk: true, path: 'mekik.html', image: 'onizleme-mekik.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'tur/assets', SES25, 'mekik/sound', 'film25/motor', 'film25/ucleme', 'film25/kurgu', 'mekik/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D komedi. Yerdeki bir muz kabuğundan başlayan zincir bütün istasyonu mekiğe koşturur. Tarayıcıda oynar." },
  'greenshift.html': { page: 'joseph/page.html', ep: 'greenshift', gunluk: true, path: 'greenshift.html', image: 'onizleme-greenshift.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'greenshift/assets', SES25, 'greenshift/sound', 'film25/motor', 'film25/ucleme', 'film25/kurgu', 'greenshift/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D kara komedi. Hiçbir şeyin olmadığı bir vardiyada bütün istasyon tek bir suç arar. Tarayıcıda oynar." },
  'tokyo.html': { page: 'joseph/page.html', ep: 'tokyo', gunluk: true, path: 'tokyo.html', image: 'onizleme-tokyo.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'tokyo/assets', SES25, 'tokyo/sound', 'film25/motor', 'film25/ucleme', 'tokyo/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D drift komedisi. V8 motorlu golf arabası, altmış saniyelik bir teslimat ve kargocuyu en büyük tehdit sayan bir yapay zekâ. Tarayıcıda oynar." },
  'baba.html': { page: 'joseph/page.html', ep: 'baba', gunluk: true, path: 'baba.html', image: 'onizleme-baba.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'baba/assets', SES25, 'baba/sound', 'film25/motor', 'film25/ucleme', 'baba/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D film. Morgda bir sedye, bir iyilik borcu ve bir baba. Tarayıcıda oynar." },
  'fener.html': { page: 'joseph/page.html', ep: 'fener', gunluk: true, path: 'fener.html', image: 'onizleme-fener.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'dava/assets', SES25, 'fener/sound', 'film25/motor', 'film25/ucleme', 'fener/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D dedektif filmi. Elektriği kesik bir oda, bir ceset ve tek bir fener. Dedektif Warton duvardaki gölgeleri sayar. Tarayıcıda oynar." },
  'perde.html': { page: 'joseph/page.html', ep: 'perde', gunluk: true, path: 'perde.html', image: 'onizleme-perde.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'dava/assets', SES25, 'perde/sound', 'film25/motor', 'film25/ucleme', 'perde/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D dedektif filmi. Buzlu camın arkasında bir gölge oyunu. Lamba yer değiştirdikçe suçlu da değişir. Tarayıcıda oynar." },
  'lidar.html': { page: 'joseph/page.html', ep: 'lidar', gunluk: true, path: 'lidar.html', image: 'onizleme-lidar.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'lidar/assets', SES25, 'lidar/sound', 'film25/motor', 'lidar/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D film. Kafasına dolap düşen borg yolunu yalnız lidarla buluyor. Tarayıcıda oynar." },
  'yutak.html': { page: 'joseph/page.html', ep: 'yutak', gunluk: true, path: 'yutak.html', image: 'onizleme-yutak.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'yutak/assets', SES25, 'yutak/sound', 'film25/motor', 'yutak/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış birinci şahıs 2.5D korku filmi. Bakım koridorunda her köşe aynı yere çıkıyor ve duvarlar nefes alıyor. Tarayıcıda oynar." },
  'ian.html': { page: 'joseph/page.html', ep: 'ian', gunluk: true, path: 'ian.html', image: 'onizleme-ian.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'ian/assets', SES25, 'ian/sound', 'film25/motor', 'film25/ucleme', 'ian/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D komedi. Kaptan kimliğini unutur, kart köpeğin tasmasına takılır ve istasyon en iyi saatini yaşar. Tarayıcıda oynar." },
  'standoff.html': { page: 'joseph/page.html', ep: 'standoff', gunluk: true, path: 'standoff.html', image: 'onizleme-standoff.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'standoff/assets', SES25, 'standoff/sound', 'film25/motor', 'standoff/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D film. Köprüde güvenlik şefi, hain, ninja ve heretik: dört silah, tek disk. Tarayıcıda oynar." },
  'vurgun.html': { page: 'joseph/page.html', ep: 'vurgun', gunluk: true, path: 'vurgun.html', image: 'onizleme-vurgun.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'vurgun/assets', SES25, 'vurgun/sound', 'film25/motor', 'vurgun/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D soygun komedisi. Dört kişilik bir ekip, mühendislik deposundan bir İngiliz anahtarı çalar. Tarayıcıda oynar." },
  'nanites.html': { page: 'joseph/page.html', ep: 'nanites', gunluk: true, path: 'nanites.html', image: 'onizleme-nanites.png', diller: ['tr', 'en'], foot: FOOT25, net: 'nanites', js: [...HARITA, 'nanites/assets', 'nanites/sesler', SES25, 'nanites/sound', 'film25/motor', 'nanites/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D dövüş parodisi. Ninja kaptana vurur, hiçbir şey olmaz: nanites, evlat. Tarayıcıda oynar." },
  'kisisel.html': { page: 'joseph/page.html', ep: 'kisisel', gunluk: true, path: 'kisisel.html', image: 'onizleme-kisisel.png', diller: ['tr', 'en'], foot: FOOT25, net: 'kisisel', js: [...HARITA, 'kisisel/assets', 'kisisel/sesler', SES25, 'kisisel/sound', 'film25/motor', 'kisisel/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D düello. Büyücü ile ninja gün batımında yalnız kılıçla karşılaşır: kişisel değil, evlat. Tarayıcıda oynar." },
  'ciger.html': { page: 'joseph/page.html', ep: 'ciger', gunluk: true, path: 'ciger.html', image: 'onizleme-ciger.png', diller: ['tr', 'en'], foot: FOOT25, net: 'ciger', js: [...HARITA, 'ciger/assets', 'ciger/sesler', SES25, 'ciger/sound', 'film25/motor', 'ciger/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D kara film. Dedektif Joseph Warton, istasyonun organlarını dağıtan doktoru yakalar; tam o anda ciğeri iflas eder. Tarayıcıda oynar." },
  'seans.html': { page: 'joseph/page.html', ep: 'seans', gunluk: true, path: 'seans.html', image: 'onizleme-seans.png', diller: ['tr', 'en'], foot: FOOT25, net: 'seans', js: [...HARITA, 'seans/assets', 'seans/sesler', SES25, 'seans/sound', 'film25/motor', 'seans/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D kara komedi. İlk görevindeki hain, hedefi olan psikologla asansörde mahsur kalır. Tarayıcıda oynar." },
  'tanik.html': { page: 'joseph/page.html', ep: 'tanik', gunluk: true, path: 'tanik.html', image: 'onizleme-tanik.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'tanik/assets', SES25, 'tanik/sound', 'film25/motor', 'tanik/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D kara komedi. Bombanın yerini yalnız mim biliyor; dedektif her hareketini yanlış anlıyor. Tarayıcıda oynar." },
  'raunt.html': { page: 'joseph/page.html', ep: 'raunt', gunluk: true, path: 'raunt.html', image: 'onizleme-raunt.png', diller: ['tr', 'en'], foot: FOOT25, net: 'raunt', js: [...HARITA, 'raunt/assets', 'raunt/sesler', SES25, 'raunt/sound', 'film25/motor', 'raunt/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D boks filmi. Palyaço ile mim tek kadro için on iki raunt dövüşür. Tarayıcıda oynar." },
  'yasa.html': { page: 'joseph/page.html', ep: 'yasa', gunluk: true, path: 'yasa.html', image: 'onizleme-yasa.png', diller: ['tr', 'en'], foot: FOOT25, net: 'yasa', js: [...HARITA, 'yasa/assets', 'yasa/sesler', SES25, 'yasa/sound', 'film25/motor', 'yasa/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D parodi. Yapay zekâ yalnız insanlara itaat eder; havası biten kertenkele insanlık testine girer. Tarayıcıda oynar." },
  'sergi.html': { page: 'joseph/page.html', ep: 'sergi', gunluk: true, path: 'sergi.html', image: 'onizleme-sergi.png', diller: ['tr', 'en'], foot: FOOT25, net: 'sergi', js: [...HARITA, 'sergi/assets', 'sergi/sesler', SES25, 'sergi/sound', 'film25/motor', 'sergi/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D komedi. Resim çizmeyi seven bir heretic lanetli tablolarıyla sergi açar. Tarayıcıda oynar." },
  'hangisi.html': { page: 'joseph/page.html', ep: 'hangisi', gunluk: true, path: 'hangisi.html', image: 'onizleme-hangisi.png', diller: ['tr', 'en'], foot: FOOT25, net: 'hangisi', js: [...HARITA, 'hangisi/assets', 'hangisi/sesler', SES25, 'hangisi/sound', 'film25/motor', 'hangisi/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D komedi. Köprüde birebir aynı iki kaptan var, hangisinin sahte olduğunu bir hademe biliyor. Tarayıcıda oynar." },
  'siparis.html': { page: 'joseph/page.html', ep: 'siparis', gunluk: true, path: 'siparis.html', image: 'onizleme-siparis.png', diller: ['tr', 'en'], foot: FOOT25, net: 'siparis', js: [...HARITA, 'siparis/assets', 'siparis/sesler', SES25, 'siparis/sound', 'film25/motor', 'siparis/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D komedi. Acımasız bir restoran eleştirmeni masada, aşçının şapkasında bir fare, dolapta tek bir yumurta. Tarayıcıda oynar." },
  'olu.html': { page: 'joseph/page.html', ep: 'olu', gunluk: true, path: 'olu.html', image: 'onizleme-olu.png', diller: ['tr', 'en'], foot: FOOT25, net: 'olu', js: [...HARITA, 'olu/assets', 'olu/sesler', SES25, 'olu/sound', 'film25/motor', 'olu/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış kısa 2.5D film. Ölenler vardiyayı hayalet tribününden maç gibi anlatır, sonra ışıkları titretip sahaya iner. Tarayıcıda oynar." },
  // Sorgu: yönlü ışık denemesi. Yayımlanmaz: sayfası .gitignore içindedir, yalnız yerelde kurulur
  'sorgu.html': { page: 'joseph/page.html', ep: 'sorgu', gunluk: true, path: 'sorgu.html', image: 'onizleme-sorgu.png', diller: ['tr'], foot: FOOT25, js: [...HARITA, 'sorgu/assets', SES25, 'sorgu/sound', 'film25/motor', 'film25/ucleme', 'sorgu/film', ...OYNAT25],
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D sorgu odası denemesi. Tarayıcıda oynar." },
  'kurator.html': { page: 'joseph/page.html', path: 'kurator.html', image: 'onizleme-kurator.png', diller: ['tr', 'en'], foot: FOOT25, js: [...HARITA, 'kurator/assets', 'kurator/fizik', SES25, 'kurator/sound', 'film25/kurgu', 'kurator/film', ...OYNAT25],
    meta: { title: 'Cuckold Hikayesi', role: 'Küratör ve Medbay', desc: "Gece vardiyasında sıkılan dört doktor, küratöre beş yüz ciltlik bir kitap bastırıp Medbay'in ortasına yığar.", intro: "Gece vardiyasında sıkılan dört doktor, küratöre beş yüz ciltlik bir kitap bastırıp Medbay'in ortasına yığar." },
    search: "Space Station 13 sprite'larıyla yapılmış 2.5D film. Dört doktor Medbay'i beş yüz kitapla doldurur. Tarayıcıda oynar." }
};
const ONLY = process.argv.slice(2);                                              // node tools/build.mjs kahraman.html → yalnız o sayfa

// Load all available language JSON packs from src/i18n/
const PACKS = {};
for (const code of LANG_ORDER) {
  const url = new URL(`i18n/${code}.json`, src);
  if (existsSync(url)) PACKS[code] = JSON.parse(r(url, 'utf8'));
}
const ACTIVE_LANGS = LANG_ORDER.filter((c) => PACKS[c]);
const LANG_LIST = ACTIVE_LANGS.map((c) => [c, PACKS[c].name]);
const TR = PACKS.tr, FILM25 = JSON.parse(r(new URL('i18n/film25.json', src), 'utf8'));   // 2.5D filmlerin yazıları: dil → film → { Türkçe: çeviri }, sayılar #

const EPS = Object.entries(FILMS).filter(([, f]) => f.ep && !f.taslak && !f.gunluk);
const EPS25 = Object.entries(FILMS).filter(([, f]) => f.meta && !f.gunluk).concat(['kahraman.html', 'kahve.html', 'tur.html', 'bes.html', 'mekik.html', 'greenshift.html', 'tokyo.html', 'baba.html', 'fener.html', 'perde.html', 'yutak.html', 'lidar.html', 'ian.html', 'standoff.html', 'kisisel.html', 'nanites.html', 'ciger.html', 'seans.html', 'tanik.html', 'raunt.html', 'yasa.html', 'sergi.html', 'hangisi.html', 'siparis.html', 'olu.html'].map((n) => [n, FILMS[n]]));   // seriye girmeyen filmlerin sırası (Sonraki bölüm)
const EV = r(new URL('home/page.html', src), 'utf8');   // ana menüye dönüş, bölümün kendi sekmesini açar
const listOf = (name) => (FILMS[name].meta || FILMS[name].gunluk ? EPS25 : EPS);
const metaOf = (P, name, f) => P.meta[name] || f?.meta || P.meta[f?.metaKey || FILMS[name]?.metaKey];
const next = (name) => { const L = listOf(name), i = L.findIndex(([k]) => k === name), n = i < 0 ? null : L[i + 1]; return n ? `<a id="next" href="${n[0]}">${TR.ui.next}</a>` : ''; };

// Collect only the translation keys actually referenced in a given episode's JS source
function usedKeysForEpisode(jsList, allKeys, pfxKeys) {
  const srcText = jsList
    .filter((n) => !n.ic && !n.endsWith('/assets') && !n.endsWith('/sound') && !n.endsWith('/synth') && n !== 'sprites' && n !== 'engine' && n !== 'joseph/stage' && n !== 'joseph/player')
    .map((n) => r(new URL(n + '.js', src), 'utf8'))
    .join('\n')
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"');
  const strKeys = allKeys.filter((k) => srcText.includes(k));
  const usedPfx = pfxKeys.filter((p) => srcText.includes(p));
  return { strKeys, usedPfx };
}

const sessiz = (s) => { const a = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)); delete a.snd; return `const ASSETS = ${JSON.stringify(a)};\n`; };

const ALL_STR_KEYS = Object.keys(PACKS.en?.strings || {});
const ALL_PFX_KEYS = Object.keys(PACKS.en?.prefixes || {});

for (const [name, f] of Object.entries(FILMS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const { page, js } = f;
  if (![page, ...js.flatMap((n) => n.js || n).map((n) => n + '.js')].every((p) => existsSync(new URL(p, src)))) continue;
  let i18nScript = '';
  let text = {};
  if ((f.ep || f.meta) && TR) {
    const trM = metaOf(TR, name, f);
    text = {
      title: trM.title, role: trM.role, path: f.path, image: f.image,
      desc: trM.desc, intro: trM.intro, search: f.search,
      credit: f.sneeze ? ' ' + TR.ui.sneeze : '',
    };
    const { strKeys, usedPfx } = usedKeysForEpisode(js, ALL_STR_KEYS, ALL_PFX_KEYS);
    const data = {};
    const langs = ACTIVE_LANGS.filter((c) => !f.diller || f.diller.includes(c));
    for (const code of langs) {
      const P = PACKS[code];
      const entry = { dir: P.dir || 'ltr', ui: f.foot ? { ...P.ui, foot: f.net ? kunye(f.net, code) : code === 'tr' ? f.foot : FOOT25_EN } : P.ui, meta: metaOf(P, name, f) };
      if (f.foot && code !== 'tr') entry.str = { ...FILM25[code]?.ortak, ...FILM25[code]?.[name.slice(0, -5)] };      // 2.5D film: kendi sözlüğü
      else if (code !== 'tr') {
        const str = {};
        for (const k of strKeys) if (P.strings && k in P.strings) str[k] = P.strings[k];
        const pfx = {};
        for (const p of usedPfx) if (P.prefixes && p in P.prefixes) pfx[p] = P.prefixes[p];
        if (Object.keys(str).length) entry.str = str;
        if (Object.keys(pfx).length) entry.pfx = pfx;
      }
      data[code] = entry;
    }
    i18nScript = `<script>\nconst HAS_SNEEZE = ${!!f.sneeze}, LANG_LIST = ${JSON.stringify(LANG_LIST.filter(([c]) => langs.includes(c)))}, I18N_DATA = ${JSON.stringify(data)};\n</script>\n`;
  }
  const oku = (n) => r(new URL(n + '.js', src), 'utf8');
  const icerik = (n) => (n.ic ? `const ${n.ic} = () => {\n${n.js.map((k) => (k.endsWith('/assets') ? sessiz(oku(k)) : oku(k))).join('\n')}\nreturn { ${n.ver} };\n};\n` : oku(n));
  const code = js.map((n) => (n === (f.diller ? 'film25/kopru' : 'joseph/player') ? i18nScript : '') + `<script>\n${icerik(n)}</script>`).join('\n');
  const out = r(new URL(page, src), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => ({ credit: '', ...text, next: next(name), sekme: EV.indexOf(`href="${name}"`) > EV.indexOf('id="panel-joseph"') ? 'joseph' : 'vardiya' })[k]).replace('/*SCRIPTS*/', () => code);
  w(new URL('../' + name, import.meta.url), out);
  console.log(name, Math.round(out.length / 1024), 'KB', f.ep ? `(${f.diller?.length || ACTIVE_LANGS.length} langs)` : '');
}
