# SS13 2.5D Harita Modelleme Prensipleri & Düzeltme Kuralları

Bu belge, `SadSeal5/joseph-warton` WebGL2 2.5D sanat tarzıyla `SadSeal5/PsychonautStationMy` haritalarını (MetaStation, Lavaland ve sonraki haritalar) **birebir ve hatasız** inşa etmek için uygulanan tüm kalıcı prensipleri içerir.

## 1. DMM ve DM Ayrıştırma Kuralları
- **Satır satır durum makinesi kullan:** 2+ MB TGM `.dmm` dosyalarında çok satırlı `re.S` regex (`(.*?)\n\)`) kilitlenir; her zaman satır bazlı durum makinesi kullan.
- **Parantez derinliği kontrolü (`depth == 0`):** Bir tile tanımı ancak **`depth == 0 and s.endswith(')')`** olduğunda kapanır; aksi halde `list(...)` gibi özellik değerleri tile'ı erken keser ve `/turf/`, `/area/`, kapı, masa, duvar montajı ve zeminlerin kaybolmasına yol açar. (Doğrulama hedefi: `0` kapıda eksik zemin, `0` boş turf.)
- **DMI hata durumuna (`''`) sessiz geri dönüş yasak:** `get_dmi_frame` içinde istenen `state` dosyada yoksa **asla** `''` state'ine düşme (`lighting.dmi` içindeki `FUCK` gibi meme/error placeholder sprite'larını engeller); `None` döndür.
- **Map-editor placeholder filtreleri:**
  - `icons/map_icons/` yollarını doğrudan sprite olarak kullanma; gerçek oyun DMI'larına eşle.
  - `conveyor_map` → `conveyor0`, `conveyor_map_inverted` → `conveyor0-flipped`, `conveyor_switch` → `switch-off`.
  - `icons/obj/lighting.dmi`: var olmayan `floor1` yerine gerçek **`floor`** state'i.
  - `icons/obj/pipes_n_cables/canisters.dmi` & `stationary_canisters.dmi`: prosedürel şekil yerine gerçek oyun içi GAGS katmanlarını (`base` + `add_shader` + `multi_shader` + `stripe`/`double_stripe`/`hazard_stripes` + `outline` + `lights` + `window-base` + `can-2`) `canister.dm` `greyscale_colors` renkleriyle birleştir.
  - `/obj/machinery/navbeacon` gibi oyuncuya görünmeyen (`INVISIBILITY_MAXIMUM`) editör/AI tracker objelerini `SKIP_PREFIXES` ile ele.
  - `/turf/open/genturf` (Lavaland vb. haritalardaki yeşil harita editörü ızgarası) gerçek koyu volkanik bazalt varyantlarıyla (`basalt`, `basalt0`, `basalt4`, `basalt6..8`, `basalt10..12`) değiştirilir.

## 2. Zemin, Yer Altı Altyapı ve Otomatik Bağlantı
- **Gizli altyapı kuralı:** `turf` sağlam bir zemin tile'ı ise (yalnızca `plating`, `catwalk_floor`, `space`, `chasm`, `lava`, `asteroid`/`basalt` açık zeminler hariç) şunları **gizle**:
  - `/obj/structure/cable`
  - `/hidden` atmosferik borular ve `layer_manifold/.../hidden`
  - `/obj/machinery/duct`
  - `/obj/structure/disposalpipe/` (`segment`, `junction`, **`trunk`** dahil!)
- **Otomatik bağlantı (auto-connect):**
  - **Kablolar:** 4 komşu bitmask (`N=1, S=2, E=4, W=8`) ile komşu kablo ve güç düğümlerine (`apc`, `smes`, `terminal`, `solar`, `port_gen`, `rtg`, `emitter`, `supermatter_crystal`) `layer_cable.dmi` (`l1`/`l2`/`l3`) ile bağla.
  - **Lattice & Catwalk:** 8-bit komşuluk bitmask ile `lattice.dmi` / `catwalk.dmi`.
  - **Atmosferik borular:** Katman başına (`1..5`, `he`) 4-bit bitmask ile `!pipes_bitmask.dmi` (`<mask>_<layer>`) ve standart SS13 ağ renkleri.
  - **Disposal boruları:** 4-bit bitmask ile `disposal.dmi` (`conpipe`, `conpipe-j1`, `conpipe-t`, `conpipe-y`).
  - **Plumbing duct:** Açık zeminde `fluid_ducts.dmi` (`nduct_*`).

## 3. Kapılar, Pencereler ve Duvar Montajları
- **Duvar DMI ayrımı:** `/turf/closed/wall` ve pencere çerçeveleri **`wall.dmi`** kullanır (`iron_wall.dmi` yalnızca `/turf/closed/wall/mineral/iron` içindir!). `wall_kind_of` içinde `plastitanium`, `titanium`, `gold`, `silver`, `wood`, `sandstone`, `plasma`, `/mineral/iron` kontrolleri `/turf/closed/mineral/` (volkanik kaya `rock_wall.dmi`) geri dönüşünden **önce** gelmelidir.
- **Kapı rotasyonu (`door_grid`):** `is_ew` hesabı yalnızca duvar/cam komşuluğuna değil, **komşu kapılara (`door_grid`)** da bakmalıdır; böylece çiftli/üçlü kapılar ve tek duvarlı kapılar 90° yanlış dönmez.
- **Tam kare camlar ve ince paneller:** `winFrame*`, `glass*`, `pane*`, `blob` ve `whitepx` her zaman `FORCE_PACK` listesinde olmalı. Cam üst kapağı opak çizgili değil, yarı saydam (`a: 0.36`, `WH + 0.005`) olmalı. Yinelenen yönlü cam panelleri tekilleştir.
- **Duvar montajı (`wallm`) kapsamı:** Yalnızca `sign`/`apc`/`alarm`/`light`/`intercom`/`poster`/`camera` değil; şunların tümü `wallm` katmanında olmalıdır:
  - `/structure/mirror`, `/structure/secure_safe`, `/structure/noticeboard`, `/structure/fireaxecabinet`, `/structure/urinal`
  - `/machinery/wall_healer`, `/machinery/defibrillator_mount`, `/machinery/vitals_reader`, `/machinery/digital_clock`
  - `/machinery/flasher`, `/machinery/keycard_auth`, `/machinery/incident_display`, `/machinery/mining_weather_monitor`, `/machinery/sparker`, `/machinery/shower`
- **2.5D duvar montaj yönü:** `faceX` zaten E/W duvarlarını dikey döndürdüğünden, kameralar hariç tüm duvar montajlarında `spr_d = 2` kullan — **istisna:** `firealarm` ve `telescreen` düz ön görünümünü **`dir = 1` (`n`)** içinde tuttuğundan onlarda **`spr_d = 1`** kullan! `/structure/extinguisher_cabinet` için boş `extinguisher` yerine dolu **`extinguisher_default`** kullan.
- **Zemin aydınlatmaları:** `lighting.dmi :: floor` cam merkezi `r+g+b ≈ 275` olduğundan `glow_mode = 'floor_lamp'` ile iç cam dairesi (`d2 <= 23`, `>= 220`) sıcak beyaz + `glow` ile parlatılır.
- **Çift yüzlü & aynalamasız kapılar:** `E/W` kapılarda `faceX(z+1, z, EAST)` + `faceX(z, z+1, WEST)`, `N/S` kapılarda `faceZ(x, x+1, SOUTH)` + karşı yüz `NORTH` kullanarak tüm yazıların (`AIRLOCK`, `S`, `C`) her açıdan düz okunmasını sağla.
- **Duvar karosu üzerindeki montajlar (`onWall = 1`):** Duvarın içine gömülmemesi için komşu boşluğa doğru dış yüzeye (`±0.045`) yerleştir.
- **Kameralar (`kind = 3`):** APC, alarm ve posterlerle çakışmaması için duvarın üst köşesine (`y0 = 1.10`, yan kaydırma `±0.30`, ölçek `0.56`) ve odaya dönük diyagonal açıyla (`camAng = 0.11`) yerleştir.
- **Küçük duvar lambaları (`kind = 4`):** `lighting.dmi` `bulb` `dir=n` (üstten montajlı braketli aplik) kullan; `/broken` ve `/burned` için sönük `bulbOff` (nokta ışıksız) üret.
- **Posterler ve kitaplıklar:** `/poster/official/random`, `/poster/contraband/random`, `/poster/random` havuzlarını doğrudan `official.dm` ve `contraband.dm` dosyalarından çek; boş `/obj/structure/bookcase` raflarını `library.dmi` `book-2..book-5` sprite'larıyla doldur.
- **Entertainment spawner'ları:** `SKIP_PREFIXES` öncesinde `/entertainment/arcade`, `/entertainment/slot_machine` ve `/entertainment/gambling` spawner'larını gerçek oyun makinelerine ve poker çiplerine dönüştür.

## 4. 3D Modeller, 2.5D Billboard ve Z-Fighting Önleme
- **Gerçek 3D modeller (`whitepx` tabanlı):**
  - **Dolap / Locker / Suit Storage (`boxKind = 1`)** ve **Vending / Smartfridge (`boxKind = 2`):** Gerçek ölçekle kompakt (`locker: 0.72..0.88`, `vendor/fridge: 0.80..0.94`, `dp: 0.28..0.40`, duvar `1.40` ve kapı `1.18` yüksekliğinin net altında), **arkalı önlü** (hem ön hem arka yüzde gerçek `sn` sprite'ı; dolaplarda `_door`/`secure_door`/`generic_door` kapak garantili), yan ve üst yüzlerde piksel sanat dokulu `cabSide`/`cabTop` metal panelleri (%55 nötr çelik tint) + koyu alt baza (`0..0.045`). Komşu duvar varsa duvara yaslanır; komşu kapı varsa kapı düzlemiyle (`isEW = 0` → `z + 0.85`, dik kapıyla çakışmadan `z + 0.99` sınırlı) hizalanır.
  - **Masalar:** Uzayan tek yönlü etek yerine kalın apron tabla (`0.435..0.495`) + tüm açık köşelerde sağlam 3D köşe bacaklar → her açıdan bacaklar görünür.
  - **Merdivenler (`fake_stairs`):** Sahte 3D basamak yerine **gerçek 2D oyun sprite'ı** `flats` katmanında (layer `3`) zemine sabit/düz olarak çizilir.
  - **Railingler (`railing`, `boxKind = 4/5`):** Kenar hizalı köşe dikmeleri + üst/orta metal barlar (`corner` dahil).
- **Tam 360° akıcı billboard dönüşü:** Serbest 2D obje, makine, sandalye, bitki ve eşyalar `±30°` sınırı olmadan `uCamRight` ile tam 360° döner; duvara komşu dikey objeler duvar içine girmemesi için `0.54`/`0.46` hafif içeri sabitlenir.
- **Soğutucu/ısıtıcı renkleri:** `thermomachine` gövdesine sabit mavi/kırmızı tint verme; gövde beyaz/gri kalır, yalnızca `thermo-emissive` ekranı renklendirilir.
- **Z-fighting önleme:**
  - `flats` katman sırasına göre dizilip aynı karede `0.005` `y` adımıyla ayrılır ve yinelenen `(x, z, si)` kayıtları atılır.
  - Gölge `blob`'ları (`0.036` masa / `0.040` obje) kare başına tekilleştirilir.
  - Aynı duvar kenarındaki montajlar `0.032` kaydırılır.
  - Çakışan dik objeler `Z` yönünde `+0.065` (gerekirse `X` yönünde hafifçe), yatay masa üstü eşyalar `+0.008` yükseklik ve açısal kaydırmayla ayrılır.
- **4 yönlü kamera-kadranlı objeler (`dirProps`):** Konsollar (laptop/telescreen hariç) ve sandalyeler için `S/N/E/W` sprite'larının 4'ü de paketlenir; `viewer.js` `camQuad` (90° adımlar) değiştikçe `QUAD_MAP` üzerinden göreli ön/arka/sağ/sol sprite'ı dinamik seçer.
- **Masa üstü eşyalar ve makineler:** Gerçek `pixel_x`/`pixel_y` ofsetlerini koru; düz eşyaları (kağıt, dosya, kitap, kelepçe, tabak, çatal/kaşık/kepçe, alet) `y = 0.516` yatay, dik eşyaları **ve masa üstü makineleri** (`fax`, `recharger`, `cell_charger`, `microwave`, `reagentgrinder`, `processor`, `laptop`, `modular_computer`) `y = 0.506` dik + küçük temas gölgeli (`0.503`) çiz.

## 5. Sanat Tarzı ve Işıklandırma (joseph-warton)
- `WH = 1.4`, `YS = 1.2`, `32px = 1 tile`, dar `22°` FOV (`dist *= 1.378`, `k = 1 / tan(11°)`), `fwidth` keskin piksel örnekleme, `16×16` parçalı statik VBO, çift geçişli bloom.
- Dengeli pozlama: `uAmb = (0.21, 0.22, 0.27)` (Lavaland gibi karanlık/atmosferik dış mekanlarda lav ve fener ışıklarını öne çıkaran sıcak/kızıl ambient), `lm * 0.88`, shoulder tonemap ve `0.96` blur eşiği.

## 6. Son Tur Özel Düzeltme Kuralları
- **Sondaki slash'siz `/hidden` boruları:** `MetaStation.dmm` bazı boru yollarını sondaki `/` olmadan yazar (`/pipe/smart/manifold4w/cyan/hidden`). Gizli boru kontrolü her zaman `'/hidden/' in p` yerine **`'/hidden' in p`** olmalıdır.
- **Düz SMES güç terminalleri:** `/obj/machinery/power/terminal`, dik obje yerine `flats` katman `4`'te (`structures.dmi :: term`) zeminin parçası olarak çizilir.
- **Dolu sabit gaz tankları:** `stationary_canisters.dmi` ve `stationary_canisters_misc.dmi` içindeki `window-bg` katmanı gaz rengiyle parlak boyanıp hafif glow maskesiyle (`135`/`95`) doldurulur.
- **Duvar/pencere sırasına paralel dolap itmesi (`isWallOrWin`):** `drawCabinet3D` dolapları duvara veya cama yaslarken yalnızca `faceDir` ekseninde dik itme uygular; böylece köşe duvar/pencere birleşimlerinde sıra hizası bozulmaz.
- **Suit storage unit:** `/obj/machinery/suit_storage_unit` dar 3D dolap kutusuna (`box_kind = 1`) sokulmaz; **`box_kind = 0`** ile temiz dikey 2.5D kapsül olarak çizilir.
- **Boru ısı ölçerleri (`meter.dmi`):** `meter_base` `32×32` kare içinde küçük (`13×14`) olduğu için **`trim = False`** tutulur; borudan yalnızca çok az geniş görünür.
- **Atmos katmanlı pompa/vana hizalaması:** `!pipes_bitmask.dmi` katman merkezleri (`layer1..5`: `+10, +5, 0, -5, -10 px`) ile örtüşmesi için boru üstü pompa, vana ve karıştırıcılara `(3 - int(pl)) * 5` piksel kaydırma uygulanır (`E/W` için `Y`, `N/S` için `-X`).
- **İkili istasyon harita tabelası (`/structure/sign/map`):** `trim = False`, `glow_mode = 'none'`, `wkind = 5` (`isMap`: `w = 1.00, h = 0.92, y0 = 0.30, em = 0.06`) ile sol/sağ yarılar (`map-left-MS` / `map-right-MS`) arada boşluk kalmadan bitişik çizilir.
- **Köprü `wooden_tv` ve `secure_safe/caps_spare`:** İkisi de `TABLETOP_MACH_KW` içindedir; `wooden_tv` `is_4dir` dışındadır ve `/structure/secure_safe` altında masa varsa (`has_table`) `wallm` yerine masa üstünde dik çizilir.

## 7. MetaStation Ek Düzeltme Kuralları (Vendor, Dolap Yönü, Masa, APC, Cam Kapı, Catwalk, Falsewall)
- **Otomat `light_mask` kuralı (`glow_overlays`):** `vending.dmi` ve `smartfridge.dmi` içindeki `*-light-mask` state'leri RGB sprite üzerine **asla** `alpha_composite` ile çizilmez (camı bembeyaz kapatır). Yalnızca **glow maskesine** (`glow_overlays`, ~`95..115`) eklenir.
- **Smartfridge gerçek katmanları:** `smartfridge-icon` editör ikonu yerine `smartfridge` + `smartfridge-{chem,viro,drink,food,organ,petri,slime,plant}-3` + `smartfridge-glass` + `smartfridge-powered` (+ glow-only `smartfridge-light-mask`); `/drying` için `dehydrator` + `dehydrator-contents-1` + `dehydrator-glass` + `dehydrator-on`.
- **Masa altı ekstra çubuk yok:** `mask === 1 || mask === 2` uçlarındaki havada duran yatay çapraz çubuk kaldırılmıştır; yalnızca gerçek köşe bacakları çizilir.
- **Skorlamalı dolap/vendor yönü (`cabinetFace` + `cabMap`):** 4 yön (`S/N/E/W`) duvar/pencere (`-1000`), başka dolap (`-500`), masa (`-120`), kapı (`-15`), arka duvar desteği (`+100`), sıradaki yan dolap devamlılığı (`+80` / `+35`) ve açık oda derinliği ile skorlanır. Köşe dolapları sıradaki komşusuna veya duvara/masaya dönmez.
- **Aktif yeşil APC'ler:** `apc_appearance.dm` gereği çalışan APC'ler `apc0` + `apcox-1` + `apco3-2` + `apco0-3` + `apco1-3` + `apco2-3` emissive katmanlarıyla birleştirilir.
- **Kapalı kutu & locker içi eşyalar gizlenir:** Aynı karede kapalı `/obj/structure/closet/` varsa duvar montajları (`intercom` vb.) ve bitkiler hariç `/obj/item/` eşyaları çizilmez.
- **Camlı kapılar şeffaf (`is_glass = 1`):** `airlock_sprite()` camlı hava kilitlerinde opak `fill_closed` yerine `overlays.dmi :: glass_closed` (`alpha ≈ 103..149`) kullanır ve WebGL2 alfa geçişinde (`uMode = 1`) çizilir; katı kapılarda `fill_closed` parlamasız (`ov_glow = 0`) tutulur.
- **`catwalk_floor` plating altlığı:** `catwalk_plating.dmi` içindeki `*_above` ızgaraları delikli olduğundan, opak `<tip>_below` plating `floors` (`y = 0`), `*_above` ızgarası `flats` (`layer 3`) katmanına çizilir; `catwalk_floor` `is_open_floor_for_pipes` kapsamındadır (borular ızgaranın altında görünür).
- **Sahte duvarlar, kırık zemin süslemeleri ve `mechpad`:**
  - `/obj/structure/falsewall` ilk geçişte `wall_grid`'e eklenip normal 2.5D duvar olarak çizilir.
  - `/obj/structure/broken_flooring` (`corner`, `pile`, `singular`) `flats` (`layer 4`) katmanında zemine düz çizilir.
  - `/obj/machinery/mechpad` ve `/obj/machinery/piratepad` `flats` (`layer 5`) katmanında zemine düz çizilir.

## 8. tgstation ile Karşılaştırmadan Çıkan Kurallar (`tools/ss13_dm.py`)
Harita dosyası editör görünümüdür; oyunda görünen, kodun çalışınca kurduğudur. Çıkarıcı bu yüzden yalnız `.dmm` + `icon_state` okumaz, aşağıdaki kuralları da uygular. Kaynak `PsychonautStationMy`'dir. İki `.dmm` arasında 65.025 karodan 139'u farklıdır: 134'ü tg'nin yeniden kurduğu Mühendislik güvenli deposu ve bitişiği, 5'i uzaydaki rastgele ızgaralar. **Mühendislik deposunun tg hâli kullanılır (kullanıcı kararı):** bu 134 karo `tools/yama/MetaStation.json` içindedir, `extract_metastation.py` onları kaynağın üstüne koyar. Kaynak harita değişirse `python3 tools/tg_yama.py <PsychonautStationMy_dir> <tgstation_dir>` ile yeniden yazılır.
- **Makrolar açılır:** `TRIMLINE_*`, `TILE_DECAL*`, `MAPPING_DIRECTIONAL_HELPERS` ve renkli boru `HELPER` tipleri `expand_macros` ile gerçek tipe çevrilir; renkler `code/__DEFINES` içindeki tanımdan ve `rgb()` çağrısından okunur, tahmin edilmez.
- **Rastgele spawner'lar doldurulur:** `/obj/effect/spawner/random/*` ve kostüm spawner'ları `Spawners` ile gerçek listeden bir eşyaya çözülür (tohum karo koordinatıdır, her çıkarımda aynı sonuç). Spawner'ın kendi editör ikonu çizilmez.
- **Borular gerçek bağlantıyla çizilir:** `Atmos`, komşuyu katman + yön + renk kuralıyla (`is_connectable`) bağlar; `manifold4w` yazan akıllı boru gerçekte bağlı olduğu kadar uç alır. Menfez, süzgeç ve pompalar `*_map*` ikonu yerine oyundaki hâliyle ve kendi katman kaymasıyla durur. Menfezin boru ucu yalnız karo açıkken görünür; pompa ve vananınki hep görünür.
- **Kablo:** Yalnız aynı katmandaki kabloya bağlanır, varsayılan rengi sarıdır; terminal/düğüm varsa `-node` state'i kullanılır.
- **Küçük cam kapı (windoor) kapı değil kenar camıdır:** `META.doors` içinde değil, `META.props` içinde `winDir` ile `paneD` / `paneDS` olarak durur; karonun ortasına değil baktığı kenara çizilir.
- **Duvar montajının yanı piksel kaymasından bulunur:** `pixel_x/pixel_y` hangi duvara itiyorsa oradadır (`duvar_yani`); `dir` yalnız sprite yönüdür. Duvar boyunca kalan kayma `META.wallm` 7. elemanındadır.
- **Füme cam ayrı türdür:** `META.wins` türü `4` (`winFrameR` + `glassT`).
- **Canlılar `META.mobs` içindedir** (`props` biçiminde; Ian, Runtime, maymunlar…). Yalnız harita görüntüleyicisi çizer; filmler kendi kadrosunu koyduğu için almaz.
- **Zemin adları sabittir:** Filmler zemini `s12`, `s58`, `s72`, `s88`, `s358`, `s373` adıyla çağırır. Bu adlar `SABIT_AD` ile gerçek `floors.dmi` state'ine kilitlidir; başka `sNNN` adı filmde kullanılmaz, gerekirse önce `SABIT_AD`'a eklenir.
