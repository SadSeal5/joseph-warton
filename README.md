# Joseph Warton

**[Filmi izle](https://sadseal5.github.io/joseph-warton/)** (88 saniye, sesli, tarayıcıda oynar)

[![Joseph Warton, odasında dört atkının önünde](onizleme.png)](https://sadseal5.github.io/joseph-warton/)

Joseph Warton ölümden ödü kopan bir bilim adamı. Ölmemek için bir klonlama makinesi çalar, ama kopyaları da onun kadar korkaktır. Kara borsadan aldığı çip korkuyu siler, makineyi de bozar: bütün klonların boynu kanar ve siyah atkıları yavaş yavaş kırmızıya boyanır.

Space Station 13 sprite'larıyla yapılmış 2.5D kısa film. Kan ve yanıp sönen ışık içerir.

## Bölümler

| Bölüm | Konu | Süre |
|---|---|---|
| [Giriş](https://sadseal5.github.io/joseph-warton/) | Joseph Warton ve ilk dört klon | 88 sn |
| [Hain](https://sadseal5.github.io/joseph-warton/hain.html) | Klon 5: ışın kılıcı, iki ortak, tek görev | 40 sn |
| [Araştırma Direktörü](https://sadseal5.github.io/joseph-warton/anomali.html) | Klon 6: herkes anomaliden kaçarken not alıyor | 40 sn |
| [Mühendis](https://sadseal5.github.io/joseph-warton/muhendis.html) | Klon 7: motor eriyor, o uyumak istiyor | 40 sn |
| [Madenci](https://sadseal5.github.io/joseph-warton/madenci.html) | Klon 8: ejderhanın altınını bırakmıyor | 42 sn |
| [Rahip](https://sadseal5.github.io/joseph-warton/rahip.html) | Klon 9: canavarı bile affediyor | 44 sn |
| [Kaptan](https://sadseal5.github.io/joseph-warton/kaptan.html) | Klon 10: kaçıncı klon olduğunu biliyor | 54 sn |
| [Temizlikçi](https://sadseal5.github.io/joseph-warton/temizlikci.html) | Klon 11: kan tarikatının rünlerini paspaslıyor | 50 sn |
| [Dedektif](https://sadseal5.github.io/joseph-warton/dedektif.html) | Klon 12, son bölüm: on bir ölüm, tek şüpheli | 64 sn |
| [Asistan](https://sadseal5.github.io/joseph-warton/asistan.html) | Spin-off: Joseph uyurken kaçan klonun tek günü | 60 sn |
| [Barmen](https://sadseal5.github.io/joseph-warton/barmen.html) | Spin-off: kaçan klonun barına bir gece kendi yüzü oturuyor | 63 sn |
| [Mahkum](https://sadseal5.github.io/joseph-warton/mahkum.html) | Spin-off: kaçan klon başkasının suçundan hapiste, ömrü bitmeden kaçmalı | 64 sn |
| [Doktor](https://sadseal5.github.io/joseph-warton/doktor.html) | Spin-off, korku: kaçan klon hastalarından kan çalıyor, morgda kendi yüzünü buluyor | 75 sn |
| [Final: Son Kopya](https://sadseal5.github.io/joseph-warton/final.html) | Gerçek Joseph bunca zaman duvarın arkasındaymış. Beş perde, bütün klonlar | 21 dk |

Bölümler arasında sayfanın üstündeki seçiciyle geçebilirsin.

## Çalıştırmak

Her bölüm tek dosyadır (`index.html`, `hain.html`, ...). İndirip tarayıcıda açman yeterli, internet gerekmez. WebGL2 destekleyen güncel bir tarayıcı gerekir.

## Değiştirmek

| Dosya | İçinde ne var |
|---|---|
| `src/joseph/film.js` | Sahneler, kamera, alt yazılar, klon kartları |
| `src/joseph/sound.js` | Müzik ve efekt zamanları (tempo 120, bir vuruş yarım saniye) |
| `src/hain/` | Klon 5: Hain bölümünün sahneleri ve sesi |
| `src/anomali/` | Klon 6: Araştırma Direktörü bölümünün sahneleri ve sesi |
| `src/muhendis/` | Klon 7: Mühendis bölümünün sahneleri ve sesi |
| `src/madenci/` | Klon 8: Madenci bölümünün sahneleri ve sesi |
| `src/rahip/` | Klon 9: Rahip bölümünün sahneleri ve sesi |
| `src/kaptan/` | Klon 10: Kaptan bölümünün sahneleri ve sesi |
| `src/temizlikci/` | Klon 11: Temizlikçi bölümünün sahneleri ve sesi |
| `src/dedektif/` | Klon 12: Dedektif (son bölüm) sahneleri ve sesi |
| `src/asistan/` | Spin-off, kaçan klon: Asistan bölümünün sahneleri ve sesi |
| `src/barmen/` | Spin-off, kaçan klon: Barmen bölümünün sahneleri ve sesi |
| `src/mahkum/` | Spin-off, kaçan klon: Mahkum bölümünün sahneleri ve sesi |
| `src/doktor/` | Spin-off, kaçan klon: Doktor bölümünün sahneleri ve sesi |
| `src/final/` | Final: Son Kopya. Her perde kendi dosyasında (`perde1.js`, `perde2.js`, `perde3.js`, `perde4.js`, `perde5.js`), `birlestir.js` hepsini uç uca ekler |
| `src/joseph/stage.js`, `synth.js` | Bölümlerin ortak sahne takımı ve ses motoru |
| `src/engine.js` | WebGL2 motoru: ışık, gölge, parlama |
| `tools/extract_joseph.py` | Karakter kıyafetleri; sprite ve sesleri oyun deposundan okur |
| `tools/extract_<bölüm>.py` | Her bölümün kendi kıyafetleri, eşyaları ve sesleri |

```sh
python tools/extract_joseph.py <PsychonautStation klasörü>   # isteğe bağlı: varlıkları yeniden üretir (Pillow gerekir)
node tools/build.mjs                                          # bütün bölümlerin HTML dosyalarını üretir
```

Film çekimi, karakter/asset inşası ve harita modelleme kuralları için [AGENTS.md](AGENTS.md), [prop.md](prop.md) (`sprites/`) ve [docs/ss13_25d_principles.md](docs/ss13_25d_principles.md) belgelerine bak.

Yeni film ve ses araçları:
- [tur.html](tur.html) — *Asistanın Turu*: Cemal bir ampul değiştirmek için eldiven ararken arkasında istasyon çöküyor, komedi, üçlemenin ilki (168 sn) (`python3 tools/extract_tur.py <PsychonautStationMy>` + `node tools/build_tur.mjs`)
- [bes.html](bes.html) — *Aynı Beş Dakika*: aynı beş dakika dört tanığın gözünden: polisiye, korku, güvenlik kamerası ve aslında olan; üçlemenin ikincisi (125 sn) (`node tools/build_bes.mjs`)
- [mekik.html](mekik.html) — *Mekik Çağrıldı*: muz kabuğundan mekiğe uzanan zincir, üçlemenin sonu (140 sn) (`node tools/build_mekik.mjs`)
- [olu.html](olu.html) — *Ölüler Kanalı*: ölenler vardiyayı hayalet tribününden maç gibi anlatır, sonra ışıkları yakıp sahaya iner (174 sn) (`python3 tools/extract_olu.py <PsychonautStationMy>` + `python3 tools/internet_ses.py olu` + `node tools/build_olu.mjs`)
- [siparis.html](siparis.html) — *Son Sipariş*: aşçı, şapkasındaki farenin yemekleri pişirdiğini sanır; fare ünlü bir eleştirmendir (171 sn) (`python3 tools/extract_siparis.py <PsychonautStationMy>` + `python3 tools/internet_ses.py siparis` + `node tools/build_siparis.mjs`)
- [hangisi.html](hangisi.html) — *Hangisi Kaptan?*: köprüde birebir aynı iki kaptan vardır, ikisi de sahtedir; gerçek kaptan iki yıldır yerleri silen hademedir (175 sn) (`python3 tools/extract_hangisi.py <PsychonautStationMy>` + `python3 tools/internet_ses.py hangisi` + `node tools/build_hangisi.mjs`)
- [sergi.html](sergi.html) — *Açılış Gecesi*: resim çizmeyi seven heretic lanetli tablolarıyla sergi açar; gören herkes kusar, yalnız görme engelli eleştirmen ayakta kalır (173 sn) (`python3 tools/extract_sergi.py <PsychonautStationMy>` + `python3 tools/internet_ses.py sergi` + `node tools/build_sergi.mjs`)
- [yasa.html](yasa.html) — *Yasa 2*: yapay zekâ yalnız insanlara itaat eder; havası biten kertenkele kapıyı açtırmak için insanlık testine girer (157 sn) (`python3 tools/extract_yasa.py <PsychonautStationMy>` + `python3 tools/internet_ses.py yasa` + `node tools/build_yasa.mjs`)
- [raunt.html](raunt.html) — *Son Raunt*: palyaço ile mim tek kadro için on iki raunt boks yapar; palyaço sağırdır, bunu yalnız mim anlar (168 sn) (`python3 tools/extract_raunt.py <PsychonautStationMy>` + `python3 tools/internet_ses.py raunt` + `node tools/build_raunt.mjs`)
- [tanik.html](tanik.html) — *Tek Tanık*: bombanın yerini yalnız mim biliyor, yaşlı dedektif her hareketini yanlış anlıyor; bomba masanın altında (129 sn) (`python3 tools/extract_tanik.py <PsychonautStationMy>` + `node tools/build_tanik.mjs`)
- [seans.html](seans.html) — *Seans*: ilk görevindeki hain asistan, hedefi olan psikologla asansörde mahsur kalır ve seansa girer; psikolog da ilk görevindedir. Asansör müziği yalnız bir kez susar (135 sn) (`python3 tools/extract_seans.py <PsychonautStationMy>` + `python3 tools/internet_ses.py seans` + `node tools/build_seans.mjs`). Müzik kaynağı: [src/seans/sesler.json](src/seans/sesler.json)
- [ciger.html](ciger.html) — *Kaçak Ciğer*: sağ kalan son kopya, Dedektif Joseph Warton, istasyonun organlarını dağıtan doktoru yakalar; kelepçeyi takarken kendi ciğeri iflas eder. Gerçek morg ve ameliyathanede tavanlı 3D kara film (174 sn) (`python3 tools/extract_ciger.py <PsychonautStationMy>` + `python3 tools/internet_ses.py ciger` + `node tools/build_ciger.mjs`). Müzik ve efekt kaynakları: [src/ciger/sesler.json](src/ciger/sesler.json)
- [kisisel.html](kisisel.html) — *Kişisel Değil*: büyücü ile ninja Lavaland'da gün batımında yalnız kılıçla dövüşür; Metal Gear Rising'in Sam düellosunun parodisi, Nanites'ten önce geçer (176 sn) (`python3 tools/extract_kisisel.py <PsychonautStationMy>` + `python3 tools/internet_ses.py kisisel` + `node tools/build_kisisel.mjs`). Müzik ve efekt kaynakları: [src/kisisel/sesler.json](src/kisisel/sesler.json)
- [nanites.html](nanites.html) — *Nanites*: ninja kaptana vurur, hiçbir şey olmaz; yanan köprüde Metal Gear Rising'in son dövüşünün parodisi (118 sn) (`python3 tools/extract_nanites.py <PsychonautStationMy>` + `python3 tools/internet_ses.py nanites` + `node tools/build_nanites.mjs`). Müzik ve efekt kaynakları: [src/nanites/sesler.json](src/nanites/sesler.json)
- [standoff.html](standoff.html) — *Kimse Kıpırdamasın*: köprüde güvenlik şefi, hain, ninja ve heretik; dört silah, tek disk, kalkmak üzere olan bir mekik (73 sn) (`python3 tools/extract_standoff.py <PsychonautStationMy>` + `node tools/build_standoff.mjs`)
- [ian.html](ian.html) — *Kaptan Ian*: kaptan kimliğini unutur, kart köpeğin tasmasına takılır ve istasyon yeni kaptanını hiç sorgulamaz (116 sn) (`node tools/build_ian.mjs`)
- [tokyo.html](tokyo.html) — *Tokyo Kargo*: V8 takılmış golf arabası, altmış saniyelik teslimat, kargocunun ve AI'ın gözünden aynı sürüş (158 sn) (`node tools/build_tokyo.mjs`)
- [greenshift.html](greenshift.html) — *Greenshift*: hiçbir şeyin olmadığı bir vardiya; güvenliğin suça, kaptanın gerekçeye ihtiyacı var (108 sn) (`node tools/build_greenshift.mjs`)
- [kahve.html](kahve.html) — *Kahve Makinesi*: klonlama makinesi çalınan genetikçi bütün kahve makinelerini söküyor, komedi (161 sn) (`python3 tools/extract_kahve.py <PsychonautStationMy>` + `node tools/build_kahve.mjs`)
- [kahraman.html](kahraman.html) — *Bizi Joseph Warton Kurtardı*: Kaptan bölümünden sonra, küratör Selim gerçek kahramanı arıyor (180 sn) (`python3 tools/extract_kahraman.py <PsychonautStationMy>` + `node tools/build_kahraman.mjs`)
- [ses-test.html](ses-test.html) — Ses Dinleme ve Denetim İstasyonu (`node tools/build_ses_test.mjs`)
- [tools/audio_audit.py](tools/audio_audit.py) — CLI ses/WAV/dB/clip denetim aracı (`python3 tools/audio_audit.py <film.html>`)

## Kaynak ve lisans

- Sprite'lar, uzay arka planı ve ses efektleri: [PsychonautStation](https://github.com/psychonaut-station/PsychonautStation) ve [tgstation](https://github.com/tgstation/tgstation) katkıcıları, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Birleştirildi, renklendirildi ve canlandırıldı.
- Siren sesi: [IFartInUrGeneralDirection](https://freesound.org/s/46092/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Hapşırma sesi (Asistan bölümü): [InspectorJ](https://freesound.org/s/352177/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Müzik bu film için kodla üretildi.

Film ve içindeki görseller aynı lisansla, CC BY-SA 3.0 ile paylaşılıyor.
