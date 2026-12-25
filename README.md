# Joseph Warton

**[Filmi izle](https://sadseal5.github.io/joseph-warton/)** (88 saniye, sesli, tarayıcıda oynar)

[![Joseph Warton, odasında dört atkının önünde](onizleme.png)](https://sadseal5.github.io/joseph-warton/)

Joseph Warton ölümden ödü kopan bir bilim adamı. Ölmemek için bir klonlama makinesi çalar, ama kopyaları da onun kadar korkaktır. Kara borsadan aldığı çip korkuyu siler, makineyi de bozar: bütün klonların boynu kanar ve siyah atkıları yavaş yavaş kırmızıya boyanır.

Space Station 13 sprite'larıyla yapılmış 2.5D kısa film. Kan ve yanıp sönen ışık içerir.

## Çalıştırmak

`index.html` tek dosyadır. İndirip tarayıcıda açman yeterli, internet gerekmez. WebGL2 destekleyen güncel bir tarayıcı gerekir.

## Değiştirmek

| Dosya | İçinde ne var |
|---|---|
| `src/joseph/film.js` | Sahneler, kamera, alt yazılar, klon kartları |
| `src/joseph/sound.js` | Müzik ve efekt zamanları (tempo 120, bir vuruş yarım saniye) |
| `src/joseph/stage.js`, `synth.js` | Ortak sahne takımı ve ses motoru |
| `src/engine.js` | WebGL2 motoru: ışık, gölge, parlama |
| `tools/extract_joseph.py` | Karakter kıyafetleri; sprite ve sesleri oyun deposundan okur |

```sh
python tools/extract_joseph.py <PsychonautStation klasörü>   # isteğe bağlı: varlıkları yeniden üretir (Pillow gerekir)
node tools/build.mjs                                          # index.html dosyasını üretir
```

## Kaynak ve lisans

- Sprite'lar, uzay arka planı ve ses efektleri: [PsychonautStation](https://github.com/psychonaut-station/PsychonautStation) ve [tgstation](https://github.com/tgstation/tgstation) katkıcıları, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Birleştirildi, renklendirildi ve canlandırıldı.
- Siren sesi: [IFartInUrGeneralDirection](https://freesound.org/s/46092/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Müzik bu film için kodla üretildi.

Film ve içindeki görseller aynı lisansla, CC BY-SA 3.0 ile paylaşılıyor.
