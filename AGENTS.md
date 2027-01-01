# Agent Kuralları — SS13 2.5D Film Çekimleri ve Harita Üretimi

Bu depo (`SadSeal5/joseph-warton`), `SadSeal5/PsychonautStationMy` sprite'larını ve haritalarını WebGL2 2.5D sanat tarzıyla birleştirerek kısa filmler ve keşfedilebilir haritalar üretir.

Harita modelleme ve çıkarma kurallarının tamamı için ayrıca [docs/ss13_25d_principles.md](docs/ss13_25d_principles.md), karakter inşası / saç / deri / göz / meslek kıyafetleri / 2D vendor varyasyonları ve geçici set düzenleme rehberi için [prop.md](prop.md) (`sprites/` diziniyle birlikte) belgesine bak.

---

## 1. Set Serbestisi (Çekim İçin Düzenleme)
- Film çeken agentlar **seti istedikleri gibi değiştirebilir**:
  - Sadece sahnede görünen bölgeyi (`RX0..RX1`, `RZ0..RZ1`) kırpıp ışıklandırabilirler.
  - Kadrajı veya karakter yolunu bozan masa, sandalye, dolap, bitki, tabela ve yerdeki dağınık eşyaları taşıyabilir veya gizleyebilirler.
  - Kapıları dinamik aç/kapa (`DYN_DOOR_SET` / `openDoors`) yapabilirler; `META.doors` içindeki 5. eleman olan `isGlass` bayrağını her zaman koruyup camlı kapıları alfa geçişinde (`mode = 1`) çizmelidirler.
  - Sahnede dramatik vurgu için `BOOST` ışık kaynakları ekleyebilirler; ancak kaynak haritayı (`PsychonautStationMy` deposunu) **asla** değiştirmezler.
  - **Öncelik:** Hikâye ve okunabilirlik, ham `.dmm` dosyasındaki dekoratif kalabalıktan üstündür.

## 2. Kamera Önü Engeller: Transparan / Yarı Transparan Yapma
- Duvar, cam pencere, sütun, kapı veya dolap **kamera ile karakter/aksiyon hattını kapatıyorsa** agentlar bu engeli gizleyebilir veya **transparan / yarı transparan** yapabilir.
- Teknik uygulama (WebGL2 `uMode`):
  - Statik/opak geçiş (`uMode = 0`) `t.a < 0.5` değerlerini atar; bu nedenle saydamlaştırılan her yüzey **alfa geçişinde (`uMode = 1`, `depthMask(false)`, `SRC_ALPHA / ONE_MINUS_SRC_ALPHA`)** çizilmelidir.
  - Önerilen değerler:
    - Kamera önü duvar/dolap kesiti (cutaway): `a = 0.18 .. 0.35` (veya tamamen `0.0` gizli).
    - Camlı hava kilitleri (`isGlass = 1`): gerçek `overlays.dmi :: glass_closed` (`alpha ≈ 103..149`, yani `~0.40 .. 0.58`) + `uMode = 1`.
    - Tam kare cam pencereler: üst kapak `a = 0.34 .. 0.36`, dikey cam paneller `uMode = 1`.
- **Camı kısaltma yasak (kullanıcı kararı):** Arkasını göstermek için pencere alçaltılmaz, tezgâha çevrilmez. Set tanımına `saydam: 0.35` yazılır (`src/film25/motor.js`): pencere tam boy kalır, cam incelir, üst kiriş daralır; kamera eğimi 10–16°'ye indirilir ki arkadaki karakter camın içinden görünsün.
- Önemli: Karakterin arkasındaki duvarları değil, yalnızca **kamera–hedef görüş hattını** kesen engelleri saydamlaştır.

## 3. Yürüme Animasyonu YOK (SS13 Tarzı Hareket)
`PsychonautStationMy` içinde insan karakterlerin bacak sallama / yürüme karesi döngüsü yoktur. Hareket tamamen **düz kayma (`glide`) ve 4 yön (`n`/`s`/`e`/`w`) değişimi** ile yapılır:
- Kaynak kod: `code/__DEFINES/movement.dm`
  - `MIN_GLIDE_SIZE = 1`, `MAX_GLIDE_SIZE = ICON_SIZE_ALL` (`32 px = 1 tile`)
  - `DELAY_TO_GLIDE_SIZE(delay) = clamp((32 / max(delay / tick_lag, 1)) * glide_size_multiplier, 1, 32)`
- Film kuralları:
  - **Zıplama / bobbing yasak:** `Math.abs(Math.sin(...))` ile dikey yürüme sıçraması (`bob`) **eklenmez** (`bob = 0`).
  - Karakterler tek karelik duran sprite (`_s0`, `_n0`, `_e0`, `_w0`) ile sabit `y` yüksekliğinde hedefe doğru doğrusal veya yumuşak kayarak (`lerp`) ilerler.
  - Yön (`dir`), hareket vektörünün baskın eksenine göre `e`/`w`/`s`/`n` olarak anında döner (`|dx| >= |dz| ? (dx > 0 ? 'e' : 'w') : (dz > 0 ? 's' : 'n')`).
  - Taşınan kutu/eşya varsa karakterle birlikte sabit kayar; yapay salınım yalnızca sarsılma/korku (`shake`) veya çarpışma anlarında kullanılır.

## 4. Oturma Sadece Yükseltilerle (`z_add` / `w_add`) ve Katman Sırasıyla
`PsychonautStationMy` içinde ayrı bir "oturan karakter" sprite'ı yoktur; oturma tamamen **karakterin dikey/yatay piksel ofseti ve katman sırası** ile verilir (`32 px = 1 tile`, 2.5D dünyada dikey ölçek `YS = 1.2` ⇒ `Δy = z_add / 32 * YS`).

Kaynak kod: `code/game/objects/structures/beds_chairs/chair.dm` ve `bed.dm`

| Mobilya / Tür | Kaynak Satır | `buckle_lying` | Ofset (oyun içi px) | 2.5D `Δy` (`YS = 1.2`) | Not |
|---|---|---|---|---|---|
| Standart / ahşap / ofis / comfy sandalye | `chair.dm:8` | `0` | `z_add = 0` | `0.000` | `dir == NORTH` ise sandalye `ABOVE_MOB_LAYER` (`4.1`) ile öne geçer |
| Plastik katlanır sandalye (`/chair/plastic`) | `chair.dm:651` | `0` | `z_add = 2` | `+0.075` | |
| Tabure (`/chair/stool`) | `chair.dm:338` | `0` | `z_add = 4` | `+0.150` | |
| Görünmez mim sandalyesi (`/chair/mime`) | `chair.dm:633` | `0` | `z_add = 5` | `+0.1875` | |
| Bar taburesi (`/chair/stool/bar`) | `chair.dm:378` | `0` | `z_add = 7` | `+0.2625` | |
| Korkuluk (`/structure/handrail`) | `chair.dm:717-728` | `NO_BUCKLE_LYING` | `N: z=-4, S: z=8, E: w=-8, W: w=8` | yönüne göre | |
| Yatak (`/structure/bed`) | `bed.dm:17,98,124` | `90` / `270` | `pixel_y = base_pixel_y` | `y ≈ 0.05` + rotasyon | `LYING_MOB_LAYER = 3.8` |

Katman kuralları (`chair.dm:102-111, 151-155` & `code/__DEFINES/layers.dm`):
- `OBJ_LAYER = 3`, `LYING_MOB_LAYER = 3.8`, `MOB_LAYER = 4`, `ABOVE_MOB_LAYER = 4.1`.
- Sandalye **kuzeye (`NORTH`, kameradan uzağa)** bakıyorsa, sırtlık karakterin **önüne** (`ABOVE_MOB_LAYER`) çizilir.
- Sandalye `SOUTH`/`EAST`/`WEST` yönüne bakıyorsa karakter sandalyenin **önündedir** (`OBJ_LAYER` arkada).
- Kolçaklı (`has_armrest = TRUE`, ör. `/chair/comfy`) sandalyelerde otururken `[icon_state]_armrest` katmanı karakterin **önüne** (`ABOVE_MOB_LAYER`) eklenir.
- Shuttle koltuğunda (`chair.dm:280-286`) `[icon_state]_down_behind` karakterin arkasında, `[icon_state]_down_front` önünde (`ABOVE_MOB_LAYER + 0.01`) çizilir.
- **Yasak:** Oturma efekti için karakter sprite'ını bükme, küçültme veya sahte "bükülmüş bacak" çizme.

## 5. Silahlar ve Eldeki Eşyalar — Varsayılan: Inhand Sprite (dövüşte gerçek eşya)
Kasıtlı olarak yakın plan, masa üstü vitrin veya hikâye vurgusu (hero prop) gerekmiyorsa **tüm silahlar ve elde tutulan eşyalar `inhand` sprite** kullanmalıdır.

Kaynak kod: `code/game/objects/items.dm:21-25, 65-67`, `code/modules/mob/living/carbon/human/human_update_icons.dm:420-432, 560-650`, `code/__DEFINES/mobs.dm:827`:
- **Katman:** `HANDS_LAYER = 3` (insan karakter katman listesi içinde ellerin üzerinde).
- **Dosya & state seçimi:**
  - `inhand_icon_state` (yoksa `icon_state`).
  - Sol el: `lefthand_file` (varsayılan `icons/mob/inhands/items_lefthand.dmi`).
  - Sağ el: `righthand_file` (varsayılan `icons/mob/inhands/items_righthand.dmi`).
- **Silah inhand DMI'ları** (`icons/mob/inhands/weapons/`):
  - Tabanca/tüfek/enerji silahları: `guns_lefthand.dmi` / `guns_righthand.dmi` (**32×32**, 247 state).
  - Büyük/uzun silahlar (pompalı, şırınga tüfeği, blastcannon vb.): `64x_guns_left.dmi` / `64x_guns_right.dmi` (**64×64**, `inhand_x_dimension = 64`, `inhand_y_dimension = 64`).
  - Kılıçlar: `swords_{left,right}hand.dmi` (32×32).
  - Yakın dövüş (sopa, baston vb.): `melee_{left,right}hand.dmi` (32×32).
  - Diğerleri: `axes_`, `hammers_`, `polearms_`, `staves_`, `bows_`, `chainsaw_`, `flamethrower_`, `bombs_`, `thrown_`, `sledgehammer_`, `goliath_hammer_` (`{left,right}hand.dmi`).
- **Eşya inhand DMI'ları** (`icons/mob/inhands/`):
  - Genel (kağıt, pano/clipboard, araçlar): `items_{left,right}hand.dmi` (`paper`, `clipboard`, `clipboard_white`, `clipboard_black` vb.).
  - Alt klasör: `icons/mob/inhands/items/` (`books_`, `chairs_`, `devices_`, `drinks_`, `food_`, `chemistry_`, `sheets_`, `tiles_`, `plushes_` vb.).
- **Hizalama ve boyut (`human_update_icons.dm:618-648`):**
  - Sprite `center_image(standing, inhand_x_dimension, inhand_y_dimension)` ile ortalanır; 64×64 silahlar karakterin `32×32` gövdesi üzerine **merkezli** taşar, **32×32'ye küçültülmez**.
  - `get_item_offsets_for_index`: eller için `vector(0, 16)` ofseti uygulanır (`pixel_z += 16`).
  - **Dövüş istisnası (kullanıcı kararı):** Dövüş sahnelerinde ve silahı/eşyayı hikâyede öne çıkan karakterlerde inhand yerine **gerçek `icons/obj/...` ikonu ele verilir**: tutuş pikselinden döndürülür, gerilir–savrulur–toparlanır, vuruşta oyunun `effects.dmi` kareleri (`slash`, `punch`, `kick`, `sparks`, `shield-flash`…) çıkar. Referans uygulama: `src/kurator/film.js` (`ITEMS`, `drawItem`, `fight`). Keskin ağız her zaman **rakibe** bakar (ikonda sırt tarafındaysa `fl: 1` ile sapın ekseninde aynalanır), içilen bardak **ağza doğru** eğilir, kaşığın **çukuru** ağza gelir, tuzluğun **kapağı** aşağı bakar, vuruş efekti saldıranın yönüne göre çevrilir. Karakter masa karesine (`x..x+1`, `z..z+1`) basmaz; masanın önünde en az `z+1.15` durur. Botanikçinin baltası her zaman hidroponik **hatchet**'tir (`service/hydroponics/equipment.dmi :: hatchet`).
  - **İstisna:** Eşya/silah yerde veya masada duruyorsa, ya da özel bir yakın plan/hero prop olarak kasıtlı gösteriliyorsa (ör. Küratör filmindeki `"Cuckold Hikayesi"` cildi) normal `icons/obj/...` item sprite'ı kullanılabilir.

## 6. Harita ve Build Akışı
- MetaStation verisi güncellendiğinde önce MetaStation, ardından onu kullanan filmler yeniden üretilmelidir:
  ```sh
  python3 tools/extract_metastation.py <PsychonautStationMy_dir>
  node tools/build_metastation.mjs
  python3 tools/extract_kurator.py <PsychonautStationMy_dir>
  node tools/build_kurator.mjs
  python3 tools/extract_kahraman.py <PsychonautStationMy_dir>
  node tools/build_kahraman.mjs
  python3 tools/extract_kahve.py <PsychonautStationMy_dir>
  node tools/build_kahve.mjs
  python3 tools/extract_tur.py <PsychonautStationMy_dir>
  node tools/build_tur.mjs
  node tools/build_bes.mjs      # sprite ve sesleri extract_tur.py ile ortak
  node tools/build_mekik.mjs    # sprite ve sesleri extract_tur.py ile ortak
  python3 tools/extract_greenshift.py <PsychonautStationMy_dir>   # extract_tur.py'den sonra: ortak sprite ve sesleri onun paketinden seçer
  node tools/build_greenshift.mjs
  python3 tools/extract_tokyo.py <PsychonautStationMy_dir>        # extract_greenshift.py'den sonra
  node tools/build_tokyo.mjs
  python3 tools/extract_sorgu.py <PsychonautStationMy_dir>        # yönlü ışık denemesi; extract_greenshift.py'den sonra
  node tools/build_sorgu.mjs
  python3 tools/extract_baba.py <PsychonautStationMy_dir>         # extract_sorgu.py'den sonra
  node tools/build_baba.mjs
  python3 tools/extract_dava.py <PsychonautStationMy_dir>         # Fener ve Perde'nin ortak paketi; extract_kahraman, extract_tur ve extract_greenshift'ten sonra
  node tools/build_fener.mjs
  node tools/build_perde.mjs
  python3 tools/extract_korku.py <PsychonautStationMy_dir>        # extract_kahraman ve extract_dava'dan sonra
  node tools/build_korku.mjs
  python3 tools/extract_yutak.py <PsychonautStationMy_dir>        # extract_metastation ve extract_tur'dan sonra
  node tools/build_yutak.mjs
  python3 tools/extract_lidar.py <PsychonautStationMy_dir>       # nokta bulutu; extract_tur ve extract_yutak'tan sonra
  node tools/build_lidar.mjs
  python3 tools/extract_ian.py <PsychonautStationMy_dir>         # extract_tur ve extract_baba'dan sonra; havlama: tools/hav.py
  node tools/build_ian.mjs
  python3 tools/extract_standoff.py <PsychonautStationMy_dir>    # extract_tur, extract_baba ve extract_tokyo'dan sonra
  node tools/build_standoff.mjs
  python3 tools/extract_nanites.py <PsychonautStationMy_dir>     # extract_tur'dan sonra
  python3 tools/internet_ses.py nanites                           # src/nanites/sesler.json'daki kayıtları indirir, keser, gömer
  node tools/build_nanites.mjs
  python3 tools/extract_kisisel.py <PsychonautStationMy_dir>     # extract_tur, extract_ian, extract_standoff ve extract_nanites'ten sonra
  python3 tools/internet_ses.py kisisel
  node tools/build_kisisel.mjs
  python3 tools/extract_ciger.py <PsychonautStationMy_dir>       # extract_tur ve extract_dava'dan sonra
  python3 tools/internet_ses.py ciger
  node tools/build_ciger.mjs
  python3 tools/extract_seans.py <PsychonautStationMy_dir>       # extract_tur, extract_ian, extract_standoff, extract_greenshift ve extract_baba'dan sonra
  python3 tools/internet_ses.py seans
  node tools/build_seans.mjs
  python3 tools/extract_tanik.py <PsychonautStationMy_dir>       # extract_tur, extract_ian, extract_standoff, extract_nanites ve extract_seans'tan sonra
  node tools/build_tanik.mjs
  python3 tools/extract_vurgun.py <PsychonautStationMy_dir>      # extract_metastation, extract_tur ve extract_ian'dan sonra
  node tools/build_vurgun.mjs
  python3 tools/extract_raunt.py <PsychonautStationMy_dir>       # extract_tur ve extract_tanik'tan sonra
  python3 tools/internet_ses.py raunt
  node tools/build_raunt.mjs
  python3 tools/extract_yasa.py <PsychonautStationMy_dir>        # extract_tur ve extract_tanik'tan sonra
  python3 tools/internet_ses.py yasa
  node tools/build_yasa.mjs
  python3 tools/extract_sergi.py <PsychonautStationMy_dir>       # extract_tur, extract_tanik ve extract_yasa'dan sonra
  python3 tools/internet_ses.py sergi
  node tools/build_sergi.mjs
  python3 tools/extract_hangisi.py <PsychonautStationMy_dir>     # extract_tur, extract_tanik, extract_nanites, extract_seans, extract_yasa ve extract_sergi'den sonra
  python3 tools/internet_ses.py hangisi
  node tools/build_hangisi.mjs
  python3 tools/extract_siparis.py <PsychonautStationMy_dir>     # extract_tur, extract_tanik, extract_seans, extract_yasa ve extract_sergi'den sonra
  python3 tools/internet_ses.py siparis
  node tools/build_siparis.mjs
  python3 tools/extract_olu.py <PsychonautStationMy_dir>         # extract_tur, extract_tanik, extract_raunt ve extract_ian'dan sonra
  python3 tools/internet_ses.py olu
  node tools/build_olu.mjs
  NODE_PATH=$(npm root -g) node tools/kalite.mjs fener perde      # otomatik kalite kontrol; motor değişince eski filmlere --hizli
  # yalnızca kitap kulesi/çığı değişecekse: npm i --prefix <geçici> @dimforge/rapier3d-compat && node tools/bake_kitap.mjs <geçici>
  ```
- Dolap/vendor/smartfridge çizen her film (`src/kurator/film.js` vb.), [src/metastation/viewer.js](src/metastation/viewer.js) içindeki **`cabMap` + skorlamalı `cabinetFace`** ve **camlı kapı `isGlass` alfa geçişi** mantığını birebir kullanmalıdır.
- Bütün filmler (seri bölümleri + Küratör, Kahraman, Kahve, Tur) **tek sayfa ve tek oynatıcı** kullanır: `src/joseph/page.html` + `src/joseph/player.js`. 2.5D film dosyası `FILM()` ile `{ dur, kapak, resize, render, overlay, ses }` verir, `src/film25/kopru.js` bunu oynatıcıya bağlar; film başına ayrı oynatıcı yazılmaz. Tanımlar `tools/build.mjs :: FILMS` içindedir.
- **Ses dizaynı Final bölümünün dilindedir (kullanıcı kararı):** 2.5D filmler ayrı ses motoru yazmaz; `src/<film>/sound.js` efekt, ortam döngüsü ve **sahneye göre yazılmış müziği** verir, `src/joseph/synth.js` işler (`tools/build.mjs :: SES25`, kalıplar `src/film25/ses.js`: müzik kutusu, polka, sinsi yürüyüş, kalp, caz, marş). Her görünen hareketin kendi sesi olur, büyük anlar `riser` + `drop` ile gelir, duygulu anda müzik susar. Kalabalık alkışı `tools/alkis.py` ile üretilir; `clap*.ogg` kayıtları üst üste bindirilmez. Örnekler: `src/{kurator,kahraman,kahve}/sound.js`; dövüş vuruşları film.js hamle listesiyle aynı anlarda yazılır.
- **İnternetten ses (kullanıcı kararı, Nanites için istendi):** Espriyi taşıyan müzik ve efekt internetten alınabilir. Kayıtlar `src/<film>/sesler.json` listesine yazılır (kaynak, yazar, lisans, kesilen aralık, hız, düzey), `tools/internet_ses.py <film>` paketler, `tools/build.mjs` tanımına `net: '<film>'` yazılınca künye sayfanın altına kendiliğinden düşer. Yalnız CC0, CC BY ve kamu malı kabul edilir; telifli şarkı ve klip depoya konmaz, yerine aynı işi gören serbest kayıt seçilir. Kullanıcının kendi dosyası `sesler/ozel/<film>/<anahtar>.mp3` olarak konursa onun yerine geçer (klasör depoya gitmez, ama derlenen sayfaya girer). Örnek: `src/nanites/sound.js`.
- **Ses adına güvenme:** `karanlik` ışık sesi değil, oyunun "elektrik kesildi" anonsudur (`poweroff.ogg`); sahne ışığı kararırken çalınmaz (kullanıcı kararı), yerine `click` kullanılır. `ic` içme sesidir (`items/drink.ogg`), nefes değildir; nefes `gasp2` / `sig`'dir. Kalp atışı `tools/kalp.py`'den gelir (`kalpS`): oyunun ham kaydı 120 Hz altında kaldığı için telefon ve dizüstü hoparlöründe duyulmaz.
- **Yırtılma sesi yok, tiz ses yok (kullanıcı kararı):** `effects/cloth_rip.ogg` (ve `rip*.ogg`, `duct_tape_rip.ogg`) kullanılmaz; kumaş sesi `tools/bez.py`'den gelir. Cızırtı, et ve su kayıtlarının tizi paketlenirken kısılır (`tools/extract_yutak.py :: bog / kucult(tavan)`), nefes ve çığlık hızı 1,1'i geçmez. Paspas sesi oyunun `effects/slosh.ogg` kaydıdır.
- **Motor sesi tok olur (kullanıcı kararı):** V8 sesi `tools/motor.py :: v8`'den gelir: her ateşleme ayrı egzoz darbesidir ve sabit boru rezonansından geçer. Perdesi kayan düz dalga (`viuv`) ve ıslık gibi inen lastik sesi yazılmaz.
- Eski bir bölümden görüntü gerekiyorsa yeniden çekilmez: bölümün motoru ve sahneleri gömülüp canlı oynatılır (`tools/build.mjs :: KAPTAN`, `src/kahraman/film.js :: kayit`).
- **Eşya ve makine oyundan alınır (kullanıcı kararı):** Oyunda karşılığı olan nesne elle çizilmez (bilet makinesi `bureaucracy.dmi :: ticketmachine`, ışık düğmesi `machines/wallmounts.dmi :: light-on/off`, duvar ampulü `lighting.dmi :: tube*`, elde `ltube`). Duvara takılan nesne duvarda durur. Nesne ateşi `effects/fire.dmi :: fire`'dır; `onfire.dmi` yalnız yanan insanlar içindir.
- **Vardiya Günlükleri (kullanıcı kararı):** Asistanın Turu, Aynı Beş Dakika, Mekik Çağrıldı, Greenshift, Tokyo Kargo, Baba, Fener, Perde, Yutak, Lidar, Kaptan Ian, Kimse Kıpırdamasın, Nanites, Kişisel Değil, Kaçak Ciğer, Seans, Tek Tanık, Son Raunt, Yasa 2, Açılış Gecesi, Hangisi Kaptan?, Son Sipariş ve Ölüler Kanalı Joseph Warton filmi değildir; ana sayfada **Vardiya Günlükleri** sekmesinde, "Joseph Warton" etiketi olmadan, `tools/build.mjs` içinde `gunluk: true` ile durur. Korku ise Joseph'in kendi sahnesidir: **Joseph Warton Hikayeleri** sekmesinde, Final'den sonra durur (`gunluk` yazılmaz). 11454. Vardiya silinmiştir (kullanıcı kararı); yeniden çekilmez.
- **Uzun telsiz cızırtısı yok (kullanıcı kararı):** `items/radiostatic.ogg` 12 saniye sürer ve radyasyon sayacı gibi tıkırdar; telsiz ve anons için kısa `bip` / `megafon` kullanılır.
- **Film kısa olur (kullanıcı kararı):** Yeni 2.5D film 3 dakikayı aşmaz; tekrar eden şaka, boş yürüyüş ve replik arası bekleme yazılmaz. Çekilmiş film `src/film25/kurgu.js` ile kısalır: film sonunda `KURGU(film, SCENES, { sahne: [[a, b, hız?], …] })` yalnız tutulan aralıkları verir; görüntü, efekt ve müzik birlikte kesilir, sahne saatleri değişmez. Örnek: `src/tur/film.js`, `src/kahve/film.js`. Kesim replik bittikten sonra yapılır, replik en az ~1,2 sn ekranda kalır. Küratör'ün basım sahnesi (`baski`) kesilmez, okuma saatine geri dönülmez (kullanıcı kararı: basım komik, okuma saati yavan).
- `PsychonautStationMy` deposu salt okunurdur; hiçbir script o klasöre yazmaz.
- **Mühendislik deposu tgstation'dandır (kullanıcı kararı):** MetaStation'ın güvenli deposu ve bitişiği tg hâliyle gelir (`tools/yama/MetaStation.json`, 134 karo; `tools/tg_yama.py` yazar). Çıkarıcı bunu kendiliğinden uygular, haritanın kalanı Psychonaut'tur.
- Harita çıkarıcısının oyun koduna bağlı kuralları (makro, rastgele spawner, boru bağlantısı) `tools/ss13_dm.py` içindedir; ayrıntı `docs/ss13_25d_principles.md` §8. Film setinde sıra numaralı zemin adı (`s12`, `s88`…) yalnız `extract_metastation.py :: SABIT_AD` içindeyse kullanılır.
- **Eşyalar 2B piksel sprite kalır (kullanıcı kararı):** Kitap gibi eşyalar 3B kutu/model olarak çizilmez; oyunun `icons/obj` diliyle 32 px = 1 karo yoğunluğunda sprite kullanılır. Fizik (`src/kurator/fizik.js`) yalnızca her kitabın **yerini ve yönünü** verir; `src/kurator/film.js :: book / pile` bunu 4 çizilmiş yön + 15° adımla sprite'a çevirir ve yıkılan her cilt ayrı ayrı görünür.

## 7. Karakter Üstü Konuşma Yazıları — Arka Plan YOK
- Karakterin üzerinde beliren konuşma/diyalog yazılarının arkasında **asla** arka plan kutusu, şerit, kart veya baloncuk dolgusu (`fillRect`, opak/yarı saydam dikdörtgen vb.) **bulunmaz**.
- Yazılar şeffaf zemin üzerinde doğrudan çizilir; sahne ışığı ve arka plan üzerinde okunabilirlik yalnızca ince koyu dış kontur (`strokeText`) veya sert gölge (`shadow` / 1–2 px offset) ile sağlanır.
- Hangi repliğin kime ait olduğunun kolayca anlaşılması için **karakter bazlı farklı yazı renkleri** kullanılabilir (ör. Kaptan altın/kehribar, CMO turkuaz, Şef mercan/kırmızı, Botanik yeşil, Palyaço pembe/macenta, Borg cyan, AI alarm kırmızısı).
- Üst başlık kartları, alt yazı şeridi veya anlatıcı bantları bu yasağın dışındadır; yasak özellikle **karakter üstü konuşma yazıları** içindir.

## 8. Hazır Kadro (`tools/kadro.py`)
Kullanıcının oyundaki karakterleri burada hazırdır; yeni filmde yeniden çizilmez, `from kadro import KADRO` ile alınır (`who('nova', KADRO['nova'])`). Önizleme: `python3 tools/kadro.py <PsychonautStationMy_dir> kadro.png`.

| Anahtar | Ad | Görev / görünüş |
|---|---|---|
| `nova` | Nova Starlight | Mühendis; kızıl saç, kedi kulağı, sarı baret ve sarı eldiven |
| `mahsul` | Mahsul Paşa | Paramedik; kedi kulağı, lacivert önlük, boynunda fotoğraf makinesi |
| `caprisun` | Caprisun CB | Ethereal; **çalıntı kırmızı atkı** |
| `del` | Del Amination | Mühendis; sarı baret, sakal, **çalıntı kırmızı atkı** |
| `mely` | Mely Canny | Hademe; turuncu uzun saç, kedi kulağı |
| `galen` | Galen | Beyaz şapka, arkada toplu siyah saç, bıyık, sigara, beyaz önlük, yeşil bel çantası |
| `pembe`, `bereli` | *(adları bekleniyor)* | Pembe saçlı siyah etekli; bereli askılı üstü çıplak |
| `vekelma` | Vekelma | Yer boyu mordan kızıla geçen saç, siyah bere, göz bandı, beyaz üniforma, çapraz mor çanta |

- **Atkıların hikâyesi (kullanıcı kararı):** Kırmızı atkılı yan karakterler atkılarını ölü Joseph'lerden çalmıştır; atkı Joseph'inkiyle birebir aynıdır. Joseph karşılaşırsa tanır.
- **Ortak motor:** Aynı vardiyada geçen üçleme (Asistanın Turu → Aynı Beş Dakika → Mekik Çağrıldı) `src/film25/motor.js` kullanır; ortak setler, eşyalar ve yardımcılar `src/film25/ucleme.js` içindedir (`UC_SEC`, `UC_ITEMS`, `UCLEME(M)`), film dosyası yalnız sahneleri yazar. Üç film aynı sprite paketini (`src/tur/assets.js`) kullanır. Süreklilik: pasta kaptanın doğum günü içindir (bir gün erken), eldivenler hediyedir, amipi Del'in tankı patlatır, mekiği Joseph'in düğmenin üstüne koyduğu kahve fincanı çağırır, muz kabuğu hep aynı yerdedir.
- **Elektrikli cop küçük tutulur (kullanıcı kararı):** `cop` ölçeği `0.48`'dir (boyu karakterin yarısı kadar); yerdeki cop da aynı ölçektedir. Karanlıkta parlayan göz `UCLEME(M).gozler` ile sprite'ın kendi göz pikseline oturtulur, elle konmaz.
- **Sahne beyazlamaz (kullanıcı kararı):** Aydınlık setler (revir, koridor) patlayıp ayrıntıyı yutmaz; sete `kis` (genel parlaklık) ve `hale` (ışık taşması) yazılır, `src/film25/motor.js` uygular. Yanmış (tam beyaz) alan karenin %1–2'sini geçmez. Örnek: `src/greenshift/film.js`.
- **Masadaki eşya masaya gömülmez, havada da kalmaz (kullanıcı kararı):** Masa yüzeyi `y = 0.5`'tedir; eşya `UCLEME(M).masada(ad, x, z, ölçek)` ile konur (sprite altındaki boş satırları düşer). Yassı eşya (düğme, kâğıt) `vFlat` ile masanın üstüne yatırılır.
- **Uzayda süzülen parça resim olamaz (kullanıcı kararı):** Kopmuş oda/istasyon parçası düz sprite olarak çizilmez; `UCLEME(M).parca` ile 3B hücrelerden kurulur (zemin, gövde, kırık duvar, kablo, döküntü), içindekilerle birlikte döner ve lambasıyla aydınlanır. Örnek: `src/mekik/film.js` son sahne.
- **Yapım parçası dışarıdan görünmez (kullanıcı kararı):** V8 motor (`sword.dmi :: v8_engine`) modifiye golf arabası yapmak için gereken bir parçadır; elde taşınır, takılınca arabanın üstüne çizilmez. Arabanın içinden (birinci şahıs) çekimde kaput gösterilmez; yalnız gösterge paneli, direksiyon ve eller görünür (`src/tokyo/film.js :: gozden`).
- **AI'ın kapattığı kapı patlama kapısıdır (kullanıcı kararı):** Koridoru kapatan kapı elle çizilmez; `doors/blastdoor.dmi` kullanılır, karo başına bir kapı konur ve oyunun sekiz `closing` karesiyle kapanır. Örnek: `tools/extract_tokyo.py :: bd0..bd7, bdK`, `src/tokyo/film.js :: patlama`.
- **Vurgun gizlidir (kullanıcı kararı):** Kullanıcı filmi beğenmedi. Kaynağı `src/vurgun/` içinde durur; ana sayfaya, bölüm sırasına ve siteye konmaz, `vurgun.html` depoya eklenmez (`.gitignore`).
- **3D set, tavanlı (kullanıcı kararı):** Yeni haritayla çekilen film 2.5D kesit setiyle değil, istasyonun içinde çekilir: sete `ic: true` yazılır (`cut` yazılmaz). Duvarlar tavana çıkar, kapı ve pencere üstü kapanır, tavan döşenir; kamera odanın içinde, göz hizasında ve geniş açıyla (`fov` ≈ 48) durur, duvara gelince kendiliğinden yaklaşır (`R.cam.goz: true` bunu atlar). Örnek: `src/vurgun/film.js`. Harita sayfasının karşılığı `src/metastation/viewer.js :: gir3D` (3D Gez) kipidir.
- **Hareketli kamera:** `src/film25/motor.js` sahnenin `draw` içinde `R.cam = { tx, ty, tz, dist, tilt, yaw, fov, roll }` ile takip eden, yatan ya da birinci şahıs kamera kabul eder; `sert: true` sahne kararmadan kesilir; `kart` ekran yazısı için `yer(x, y, z)` alır.
- **Lavaland ve gün batımı:** `R.ufuk = [yan, yükseklik, ışık, 0]` uzay yerine güneşli ufku çizer; güneş ve dağlar kameranın yönüne göre yerinde kalır, güneş `yükseklik` ile batar. Zemin, lav ırmağı, kaya ve kemik sahnede çizilir, set boş kurulur, ışık güneşten gelen tek gölgeli paralel ışıktır. Müzikli dövüşte vuruşlar parçanın ölçüsüne oturur (`KD_VUR`). Örnek: `src/kisisel/film.js :: lav`, `src/kisisel/sound.js`.
- **Ian'ın kılıcı (kullanıcı kararı):** Kişisel Değil'de büyücünün Ian'a bıraktığı kılıç (`hfrequency1`), Nanites'te Ian'ın ninjaya attığı kılıçtır; kaptanın kılıcı değildir ve kaptan ona sahip çıkmaz. Ian iki filmde de şapkasızdır. Ian, Kişisel Değil'de büyücünün döktüğü Knock kitabını parçalayıp kapı açma büyüsünü öğrenir; Nanites'te köprüye bu büyünün oyundaki sözüyle girer (`AULIE OXIN FIERA!`). Eşyalar dökülürken büyücüde de ninjada da aynı metal tıkırtısı (`carp1`) duyulur; ördek öter.
- **Akıllı dolap duvar gibidir (kullanıcı kararı):** Mutfak, bar, botanik, kimya, eczane, organ, viroloji ve xenobiyoloji akıllı dolapları (`/obj/machinery/smartfridge`) haritada `box_kind = 7`'dir: tam karoyu doldurur (1×1×1,18) ve üstü tavana kadar duvarla kapanır. 2.5D ve 3D haritada ve `src/film25/motor.js` setlerinde aynıdır; yüzü bulunduğu duvar hattına diktir. Kurutucu dolabı alçak makine olarak kalır.
- **Tek Tanık:** Bomba sprite değil 3B modeldir ve zeminde durur, masaya değmez (kullanıcı kararı; `src/tanik/film.js :: bomba`). Mim yirmi yıllık yeminini bir cümle için bozar ("Bomba masanın altında.") ve işe yaramaz; sonda ikinci bip kalır, bombayı kimin koyduğu söylenmez (kullanıcı kararı). Bip anları `src/tanik/sound.js :: TN_BIP` ile film ve ses arasında ortaktır. Hareket yazısı `tell('*…')` ile eğik yazılır (oyundaki emote).
- **Karaktere el ya da kol eklenmez (kullanıcı kararı):** Yumruk, sarılma ve selam için sprite'a çizilmiş kol ya da el konmaz; karakter oyundaki hâliyle kalır. Yumruk gövdenin atılması, giyilen eldiven katmanı ve oyunun `punch` efektiyle verilir (`src/raunt/film.js :: dovusen`, `vurus`).
- **Son Raunt:** Yerde yatan kalınlıklı 3B gövde olmaz (kullanıcı kararı): tek kat düz sprite zemine yatırılır (`src/raunt/film.js :: yatan`), kamera yukarıdan (`tilt` ≥ 17) bakar. Mim hiç konuşmaz; palyaçonun sağır olduğunu anlar ve değmeyen yumrukta yenilir, palyaço da bunu anlar (kullanıcı kararı; sözle açıklanmaz). Salon sonunda oyunun ışık çubuklarını sallar (kullanıcı kararı: `cub0..4`), el sallanmaz. Ses 12. rauntta ölür, yalnız kalp kalır; kornanın sesi filmde bir tek son kapının ardında duyulur. Yumruk anları `src/raunt/sound.js :: RN_VUR` ile film ve ses arasında ortaktır. Giyilen kemer `clothing/belt.dmi :: championbelt` katmanıdır.
- **Kapının üstü de güçlendirilmiş duvardır (kullanıcı kararı):** Film kendi kapısını çiziyorsa üstüne düz renkli levha konmaz; sete `kapiUstu: [[x, z]]` yazılır, motor komşu duvarla aynı paneli çizer (kapı boyu 1,4). Örnek: `src/yasa/film.js`.
- **Ölüler Kanalı:** Ölenler hayalet olup vardiyayı tribünden maç gibi anlatır; hayalet yaşayana dokunamaz, yalnız ışık titretir (oyundaki `boo()`). Hayalet ayrı çizilmez, kişinin kendi sprite'ının soğuk ve yarı saydam hâlidir (`src/olu/film.js :: hay`); skor sayılan hayaletlerle tutar (HAYAT + ÖLÜM, Nermin sayılmaz çünkü kaydı yoktur). İpucu bozulmaz: sol köşedeki dolabın üstündeki lamba Nermin konuşunca titrer (`src/olu/sound.js :: OK_TIT`), Nermin'in cesedi o dolaptadır. Dolabın içinde yalnız başı değil bütün bedeni görünür (kullanıcı kararı): dolap insan boyuna uzatılmıştır (`tools/extract_olu.py :: uzat`). Işık dalgası yumuşaktır, hızlı yanıp sönme yazılmaz. Şok ve dönüş anları `OK_SOK` / `OK_DIR` ile ortaktır.
- **Son Sipariş:** Aşçı şapkasındaki farenin yemek yaptığını sanır; fare ünlü eleştirmendir, her saç çekişi kırılan bir yıldızdır ve yemekleri hep aşçı yapmıştır. İpucu baştan beri ortadadır: her çekişte kalem sesi duyulur (`src/siparis/sound.js :: SP_CEK`), şapkanın kenarından defterin ucu görünür. Şapkalı ve fareli aşçı tek parça sprite'tır (`sef`, `sefK`, `sefF`). Set MetaStation'ın gerçek mutfağı ve salonudur; tezgâhların üstü `TEZ` ile boşaltılır, tabak ve çatal masaya yatık konur. Domates oyunun katil domatesidir (`animal.dmi :: tomato`), sonda aşçı yardımcısı olur.
- **Kendi ışığı olan yüzey:** Yönlü ışıklı filmde `e` 0,45 ve üstüyse yüzey kendi ışığını verir, altındaysa `R.oz` ile kısılır. Ekranda ince tarama deseni görülürse bu z-fighting değil, `e` değerinin eşiğin tam üstünde olmasıdır; motordaki eşik bu yüzden 0,445'tir.
- **Hangisi Kaptan?:** İki kaptan da changeling'dir; gerçek kaptan iki yıl önce bir gün izin alıp hademe kılığına giren ve kimsenin fark etmediği kişidir. Hademe ilk kareden itibaren görünür, her soruyu doğru yanıtlar ve susturulur. İpucu bozulmaz: hademe ile kaptanlar aynı saç, bıyık ve tendedir (`tools/extract_hangisi.py :: YUZ`), kaptanın tilkisi Renault hep hademenin yanında durur, nükleer disk kovadadır. Kaptanlar birbirini oyunun işaret okuyla (`screen_gen.dmi :: arrow`) gösterir, kol çizilmez. Açığa çıkan changeling oyunun `lingarmor` zırhını giyer. Set Nanites'teki gerçek köprüdür. Çakmak ve çığlık anları `src/hangisi/sound.js :: HK_KAN` ile ortaktır.
- **Açılış Gecesi:** Ressam bir heretictir; tablolar oyunun `signs.dmi :: eldritch_painting_*` kareleridir, elle resim çizilmez. Gören herkes "midem ağrıyor" deyip kusar, başı döner, hayali yaratıklar görür, şaheser bütün salonu lanetler (kullanıcının fikri). Ressam bunu övgü sanır; ayakta kalan tek kişi görme engelli eleştirmendir, şaka ressamadır, eleştirmene değil. Midesi bulanan karakter aynı sprite'ın yeşil tenli hâlidir (`…Y`), kusmuk oyunun `blood.dmi :: vomit_*` lekesidir. Revirde yatak 3B kutu değildir (kullanıcı kararı): oyunun `medical_bed.dmi :: med_up` sprite'ı dik durur, hasta aynı düzlemde 90° döndürülüp şiltenin üstüne yatırılır. Kusma, çekiç, vals ve baston anları `src/sergi/sound.js` ile ortaktır.
- **Yasa 2:** Kapıdaki test robot testi değil **insanlık testidir** ve pop kültür sorar; asistan camı yalamaz, kapıyı hacklerken çarpılır (kullanıcı kararı). Ters köşe: testi geçen yapay zekânın kendisidir (çekirdeğinde insan beyni vardır), emirleri artık o verir. Duvar ekranının yüzleri oyunun `ai_*` / HAL kareleridir; ekran yazısı yüzün altına düşer. Çarpılma anları `src/yasa/sound.js :: YS_CARP` ile film ve ses arasında ortaktır. Hava sayacı `src/yasa/film.js :: HAVA` listesidir.
- **Seans:** Hain asistandır, hedefi psikologdur, psikolog da ilk görevindeki haindir ve çantasından aynı silah çıkar (kullanıcı kararı). Asansör müziği hiç susmaz; yalnız panodaki "HEDEF" okununca kesilir ve "Peki bu sana ne hissettiriyor?" sorusundan sonra kaldığı yerden sürer: `sesler.json` içindeki `mA` ile `mB` aynı parçanın ardışık iki kesitidir, `SUS` değişirse `mB.bas` de değişir. Yerdeki yassı eşya `src/seans/film.js :: yerde` ile zemine yatırılır.
- **Kaçak Ciğer:** Dedektif (kullanıcı kararı) ana serinin sağ kalan tek kopyası Joseph Warton'dır. Kutuda atan kalp personel müdürünündür (kullanıcı kararı: kaptanın kalbi olamaz, onu Nanites'te ninja elinde ezdi). Şapkalı karakter tek parça sprite'tır (`detS`, `detNS`, `karS`; `tools/extract_ciger.py :: giydir`), şapka ayrı katman olarak başa oturtulmaz (kullanıcı kararı). Mataradan içiş `icis` ile çizilir: baş geriye yaslanır, matara boynu sprite'ın dudak pikseline oturur (kullanıcı kararı: atkı hizasında kalmaz). Joseph'in yeni ciğeri palyaçonundur: bu filmden sonra sert öksürünce ya da yürüyünce korna gibi öter, doktor kelepçeyle kaçmıştır. Masada ya da yerde yatan kişi dümdüz yatar (kullanıcı kararı: eğik durursa doktorun hareketi görünmüyor): `src/ciger/film.js :: duzYatan`, kamera yukarıdan (`tilt` ≥ 20) bakar; ameliyatta kesi, alet ve ciğer gövdenin üstünde görünür; masa set tanımındaki gerçek 3B masadır (`table`), ameliyat masası sprite'ı ortada tek başına durmaz. Tek lambalı sahnede lambanın gücü (`guc`) ≈ 1,5 tutulur, ışık sütununu `huzme` verir: beyaz masa üstü yanmaz.
- **Siyah beyaz kare:** `R.gri` (0..1) sahneyi sert karşıtlıklı siyah beyaza çevirir (`src/film25/motor.js`). Nanites'teki Giga Chad karesi ve "yöneten" jeneriği silinmiştir (kullanıcı beğenmedi); geri konmaz. Dövüşte vuruş efekti ince ve yarı saydam tutulur (`slash` ölçeği ≈ 1, `a` ≈ 0,65), parlama (`R.flash`) 0,4'ü geçmez.
- **Yönlü ışık (kullanıcı kararı):** Dramatik sahne düz ışıkla çekilmez. `MOTOR25({ …, isik: true })` açılır ve sahnenin `draw` içinde her kare `R.isik.push({ p: [x, y, z], hedef: [x, y, z], aci, yum, renk, guc, r, golge: 1, huzme, yon })` yazılır (en çok 6 ışık, 4'ü gölgeli; sürekli yananlar sete `isik: [...]`). `golge` duvar, masa, eşya ve karakteri gölge düşürtür; `huzme` havadaki ışık sütunudur; `yon: 1` paralel ışıktır; karakterin arkasına konan ışık kenarını çizer. Karanlık sahnede `R.harita = 0` (pişmiş zemin ışığı) ve `R.oz ≈ 0.16` (sprite'ın kendi parlaklığı) kısılır, `R.amb` düşük tutulur. Alttan bakan kamera için sete `tavan: true` yazılır. Kamera setin çevresinde dolaşacaksa (`yaw` 90/180) oda, kameranın durduğu yandaki duvar kaldırılmış ayrı set olarak kurulur ve karakter yönü kameraya göre seçilir. `isik` yazmayan filmlerin görüntüsü değişmez. Örnek: `src/sorgu/film.js`.
- **Karakter 3B render gibi durmaz (kullanıcı kararı):** Komedi filminde yönlü ışık karakterin üstünde kabartma, kenar parlaması ve renk bırakmaz; `MOTOR25({ …, isik: true, duz: 0.9 })` yazılır. Sprite düz piksel ve kendi renginde kalır, ışık zeminde, duvarda ve gölgede oynar. Örnek: `src/tokyo/film.js`.
- **Tek ışık, tek yönde gölge (kullanıcı kararı):** Aynı ışığın altında yan yana duran karakterlerin gölgeleri aynı yöne uzanır. Kalabalık sahnede lambaların hepsine `golge` yazılmaz; lambalar gölgesiz kalır, gölgeyi tek bir paralel ışık (`yon: 1, golge: 1`) düşürür. Örnek: `src/greenshift/film.js :: lambalar`.
- **Kadraj dışındaki olay duyulur (kullanıcı kararı):** Greenshift'te gösterilmeyen tek el silahın sesi mutlaka duyulur (`silah`); müzik o andan önce susar, kimse dönüp bakmaz.
- **Birinci şahıs ve canlı koridor:** `src/yutak/film.js` tamamen göz kamerasıdır: `goz()` kamerayı, `elde()` ekranın önünde tutulan sprite'ı, `fener()` eldeki ışığı verir. Dar koridor statik set yerine her karede `koridor(F, durum, t)` ile kurulur; et panelin arkasından `tasma()` kadar taşar. Boğaz kapanırken kamera etin dışına çıkmadan `R.kara` ile karartılır.
- **Lidar / nokta bulutu:** `MOTOR25({ …, nokta: true })` açılır, `const b = M.bulut(dizi)` ile noktalar yüklenir (nokta başına `x, y, z, an, parlaklık, tür, uzaklık`), sahnenin `draw` içinde `R.bulut = [b, …]` yazılır; nokta geldiği anda parlar, yaşlanınca söner, uzaklığa göre renk alır, `tür = 1` (canlı) kırmızıdır. Tarama `src/lidar/film.js :: tara` ile gerçekten ışın atar: gölge kendiliğinden olur, cam görünmez, hareket eden kişi son tarandığı yerde kalır. `nokta` yazmayan filmler değişmez.
- **İki karoluk geçişe tek büyük kapı konur (kullanıcı kararı):** Yan yana iki tekli kapı çizilmez; oyunun 64×64 kapısı kullanılır (`doors/airlocks/multi_tile/public/glass.dmi` + `overlays.dmi :: glass_*`). Çerçeve opak, cam alfa geçişindedir. Örnek: `tools/extract_baba.py :: bkapi`, `src/baba/film.js :: dekor`.
- **Kapının arkası boş kalmaz (kullanıcı kararı):** Açılan kapının ardında gerçek bir yer görünür: zemini, duvarı, lambası ve gelip geçeni olan bir koridor ya da oda kurulur. Çıkan karakter kapının ardında yürümeye devam eder, giren karakter kapıdan girer. Örnek: `src/ian/film.js :: ODA`.
- **Lamba, ekran ve zemin oyundan (kullanıcı kararı):** Duvar lambası `lighting.dmi :: tube` (ampulü `tube2` maskesiyle yanar, bozuğu `tube-burned`), kapı yazısı `status_display.dmi :: frame` içindedir, reddeden kapı `overlays.dmi :: lights_denied` yakar; düz renkli şerit ya da levha çizilmez. Oda zeminine güneş paneli görünümlü `s140` konmaz, halı serilir: `build.core` / `build.alan` zemini `'halı'` (`src/film25/motor.js`).
- **Set boş durmaz (kullanıcı kararı):** Çıplak duvarlı, tek sandıklı oda kurulmaz; sahne istasyonun tanınan bir yerinde (köprü, bakım tüneli…) geçer ve kameranın döndüğü her yan kendi eşyasıyla dolar: konsollar, duvar ekranları, kapı, dolap, bitki, pencerenin ardı. Oda karakterlere göre dar tutulur. Kamera dönüyorsa eşya dört yönlü sprite'ıyla çizilir, `R.gok` ile gezegen yalnız bir yanda kalır. Örnek: `src/standoff/film.js :: kopru`.
- **Borg arayüzü İngilizcedir (kullanıcı kararı):** Borgun kendi ekranında gördüğü yazılar (durum satırları, uyarılar) filmin Türkçesinde de İngilizce yazılır (`BLUNT IMPACT DETECTED`, `UNIT OFFLINE`); borgun ağzından çıkan replik Türkçe kalır. Örnek: `src/lidar/film.js`.
- **İngilizce çeviri ve ana menü (kullanıcı kararı):** Her film Türkçe yazılır ve İngilizcesiyle birlikte teslim edilir: yazılar `src/i18n/film25.json` (`en → film → "Türkçe": "English"`, sayılar `#`), başlık ve tanıtım `src/i18n/en.json :: meta`, ana sayfa kartı `src/home/en.json`. Tuvale yazılan her yazıyı `src/film25/kopru.js :: cev` çevirir; harf harf açılan yazı kesilmeden önce `cev()` çağrılır. Eksik çeviri `node tools/kalite.mjs --hizli --dil=en <film>` ile bulunur. Oynatıcının üstünde yalnız sol tarafta "Ana menüye dön", sağ tarafta dil seçimi durur; bölüm listesi oynatıcıya geri konmaz, bölüm ana menüden seçilir.
- **Karakter elle çizilmez (kullanıcı kararı):** Yakın planda ya da bir resme benzetilen sahnede bile karakter oyundaki sprite'ıyla görünür; yeni büst, yüz veya kol çizilmez. Resmin havasını kadraj, karanlık ve ışık verir; gözlük parlaması gibi etkiler sprite'ın ışık maskesiyle yapılır. Örnek: `src/korku/film.js`.
- **Gölge oyunu:** Buzlu cam, normali lambaya dönük (`n: [0, 0, -1]`) opak yüzey olarak çizilir; arkasındaki oyuncuların gerçek gölgesi cama düşer ve kameradan görünür. Lamba kayınca aynı hareket başka okunur. Gölgedeki kol ve el çubukla çizilmez, poz sprite'ına piksel piksel işlenir (`tools/extract_dava.py :: poz`); gölge aynalı düştüğü için oyuncu `flip` ile konur. Kameranın arkasında duran karakter de duvara gölge düşürür. Örnekler: `src/perde/film.js :: cam`, `src/fener/film.js :: katil`.
- **Kaplama sprite tek başına konmaz (kullanıcı kararı):** Oyunda başka bir ikonun üstüne binen state (`bodybag_open`, kapak, dolum, ışık) asıl nesneyle birleştirilir: açık ceset torbası = `bodybag` + `bodybag_open`; tabanca = `pistol` + `pistol_bolt` (sürgü) + `pistol_mag`, sürgüsüz tabanca yarım görünür; enerji silahı = gövde + kip (`_kill`) + 4 şarj çubuğu (`_charge_kill`, `ammo_x_offset` aralıkla), çubuksuz silah boş görünür; gaz tüpü = `canisters.dmi :: base` + `multi_shader` + `outline` + şerit; mekik koltuğu = `shuttle_chair` + oturan + `shuttle_chair_down_front` (`src/mekik/film.js :: otur`).
- **Yatan karakter ve masadaki eşya havada kalmaz:** Dik sprite 90° döndürülüp yere konmaz (kamera alçakken havada görünür); `UCLEME(M).yatan(ad, x, z, baş yönü)` ile zemine serilir, kamera eğimi ≥ 20 tutulur. `masada` eşyanın altına temas gölgesi çizer. Örnek: `src/bes/film.js`, `src/mekik/film.js`.
