# SS13 2.5D Asset, Karakter, Vendor ve Set Düzenleme Rehberi (`prop.md`)

Bu belge, agentların **dış bir `PsychonautStationMy` klonuna ihtiyaç duymadan** doğrudan bu depodaki [`sprites/`](sprites/) klasörünü kullanarak karakter inşa etmesini, kıyafet/saç/aksesuar değiştirmesini, 2D/3D vendor varyasyonlarını seçmesini ve film çekerken geçici sahne düzenlemeleri yapmasını anlatır.

Diğer zorunlu kurallar için [AGENTS.md](AGENTS.md) ve [docs/ss13_25d_principles.md](docs/ss13_25d_principles.md) dosyalarına bak.


---
## 1. Repo İçi `sprites/` Dizini

```
sprites/
├── human/       bodyparts_greyscale.dmi, human_eyes.dmi, human_face.dmi (295 saç, 39 sakal/bıyık)
├── clothing/    hands.dmi, feet.dmi, eyes.dmi, ears.dmi, neck.dmi, mask.dmi, belt.dmi, back.dmi
│   ├── head/    hats.dmi, helmet.dmi, utility.dmi
│   ├── under/   captain, cargo, civilian, color, engineering, medical, rnd, security, suits, syndicate
│   └── suits/   jacket, labcoat, utility, armor, bio, chaplain, spacesuit, wintercoat
├── inhands/     items_{left,right}hand.dmi
│   ├── weapons/ guns, swords, melee, axes ({left,right}hand.dmi)
│   ├── items/   books, drinks ({left,right}hand.dmi)
│   └── equipment/ tools_{left,right}hand.dmi
├── vendors/     vending.dmi (287 state), smartfridge.dmi (49 state), donkvendor.dmi, vending_restock.dmi
└── mobs/        robots.dmi, ai.dmi, alien.dmi
```

Tüm `.dmi` dosyaları metadata içeren PNG sprite sayfalarıdır; `tools/dmi.py` doğrudan okuyabilir (`dmi('sprites/human/human_face.dmi').get('hair_quiff', 's', 0)`).


---
## 2. Karakter Nasıl İnşa Edilir?

İnsan karakterler `32×32` piksel üzerinde **aşağıdan yukarıya** şu sırayla birleştirilir (`tools/extract_vardiya.py` / `tools/extract_kurator.py` içindeki `make_char`):

1. **Vücut parçaları** (`sprites/human/bodyparts_greyscale.dmi`): `human_chest_m`, `human_head_m`, `human_l_leg`, `human_r_leg`, `human_l_arm`, `human_r_arm` → deri rengiyle `multiply`/tint edilir.
2. **Gözler** (`sprites/human/human_eyes.dmi`): `eyes_l`, `eyes_r` → göz rengiyle tint edilir.
3. **Alt giyim (`under`)** (`sprites/clothing/under/*.dmi`) + **Ayakkabı** (`sprites/clothing/feet.dmi`).
4. **Eller** (`bodyparts_greyscale.dmi`: `human_l_hand`, `human_r_hand`) → üstüne **eldiven** (`sprites/clothing/hands.dmi`).
5. **Üst/Dış giyim (`suits`)** (`sprites/clothing/suits/*.dmi`) — ceket, önlük, yelek, zırh, uzay giysisi.
6. **Boyun & Kulak** (`neck.dmi`, `ears.dmi`) — stetoskop, kravat, atkı, kulaklık.
7. **Gözlük/HUD** (`eyes.dmi`) — `d != 'n'` (arkaya bakarken gizlenir).
8. **Sakal/Bıyık (`facial_*`)** (`human_face.dmi`) — `d != 'n'`.
9. **Saç (`hair_*`)** (`human_face.dmi`) — seçilen hex rengiyle tint.
10. **Maske** (`mask.dmi`) — `d != 'n'` (palyaço maskesi, gaz maskesi vb.).
11. **Şapka / Kask** (`head/{hats,helmet,utility}.dmi`).
12. **Elindeki silah/eşya (`inhand`)** — ayrı katman olarak `HANDS_LAYER = 3` (bkz. [AGENTS.md §5](AGENTS.md)).

```python
from dmi import dmi
# Örnek: 4 yön ('s', 'n', 'e', 'w') sprite üretimi
D_FACE = dmi('sprites/human/human_face.dmi')
hair_img = tint(D_FACE.get('hair_quiff', 's', 0), '#5c402c')
```


---
> **Hazır kadro:** Kullanıcının karakterleri (Nova Starlight, Mahsul Paşa, Caprisun CB, Del Amination, Mely Canny ve üç adsız karakter) `tools/kadro.py` içinde hazırdır. Liste ve atkıların hikâyesi: AGENTS.md madde 8.

## 3. Deri Renkleri ve Göz Renkleri

### Deri Renkleri (`code/modules/surgery/bodyparts/helpers.dm:289` — `skintone2hex`)

| Oyun İçi Ad | Hex | Not |
|---|---|---|
| `caucasian1` | `#ffe0d1` | Çok açık |
| `caucasian2` | `#fcccb3` | Açık |
| `caucasian3` | `#e8b59b` | Buğday açık |
| `latino` | `#d9ae96` | Buğday |
| `mediterranean` | `#c79b8b` | Akdeniz |
| `asian1` | `#ffdeb3` | Sarı alt tonlu açık |
| `asian2` | `#e3ba84` | Sarı alt tonlu |
| `arab` | `#c4915e` | Esmer |
| `indian` | `#b87840` | Koyu esmer |
| `mixed1` | `#a57a66` | Orta koyu |
| `mixed2` | `#87563d` | Koyu |
| `mixed3` | `#725547` | Soğuk koyu |
| `mixed4` | `#866e63` | Gri-kahve alt ton |
| `african1` | `#754523` | Çok koyu |
| `african2` | `#471c18` | En koyu |
| `albino` | `#fff4e6` | Albino |
| `orange` | `#ffc905` | Stilize/turuncu |
| `green` | `#a8e61d` | Stilize/yeşil |


### Göz Renkleri (`code/__HELPERS/mobs.dm:38` — `random_eye_color`)

| Renk | Hex / Seçim | Ağırlık |
|---|---|---|
| `brown` | `#663300` (`COLOR_BROWNER_BROWN`) | 20 |
| `hazel` | `#554422` | 20 |
| `grey` | `#666666`..`#cccccc` | 20 |
| `blue` | `#3366cc` | 15 |
| `green` | `#006600` | 15 |
| `amber` | `#ffcc00` | 1 |
| `albino` | `#cc0000`..`#ff9999` (kırmızımsı/pembe) | 1 |

Film içi karakterlerde heterokromi de desteklenir (`eyes_l` ve `eyes_r` ayrı hex ile boyanabilir).


---
## 4. Saç (`hair_*`, 295 adet) ve Sakal/Bıyık (`facial_*`, 39 adet)

Kaynak: `sprites/human/human_face.dmi`

### Sakal / Bıyık

`facial_3oclock`, `facial_5oclockmoustache`, `facial_7oclock`, `facial_7oclockmoustache`, `facial_abe`
`facial_brokenman`, `facial_chaplin`, `facial_chin`, `facial_chinlessbeard`, `facial_croppedfullbeard`
`facial_dorsalfnil`, `facial_dwarf`, `facial_elvis`, `facial_fiveoclock`, `facial_fullbeard`
`facial_fumanchu`, `facial_gt`, `facial_handlebar`, `facial_handlebar2`, `facial_hip`
`facial_hogan`, `facial_jensen`, `facial_longbeard`, `facial_longbeard_l`, `facial_martialartist`
`facial_moonshiner`, `facial_moustache`, `facial_mutton`, `facial_muttonmus`, `facial_neckbeard`
`facial_pencilstache`, `facial_selleck`, `facial_sideburn`, `facial_smallstache`, `facial_vandyke`
`facial_volaju`, `facial_walrus`, `facial_watson`, `facial_wise`


### Saç Modelleri

`hair_80s`, `hair_a`, `hair_afro`, `hair_afro2`, `hair_afro_over_eyes`
`hair_afro_three_quarters`, `hair_allthefuzz`, `hair_anime_protag`, `hair_antenna`, `hair_antenna_a1`
`hair_b`, `hair_baldfade`, `hair_bedhead`, `hair_bedheadv2`, `hair_bedheadv3`
`hair_bedheadv4`, `hair_beehive`, `hair_beehivev2`, `hair_bigafro`, `hair_bigflattop`
`hair_bigpompadour`, `hair_bob`, `hair_bob2`, `hair_bob4`, `hair_bobcurl`
`hair_bobcut`, `hair_boddicker`, `hair_bowlcut`, `hair_bowlcut2`, `hair_bowlcut_over_eyes`
`hair_braid`, `hair_braid2`, `hair_braid2_a1`, `hair_braid2_a1o`, `hair_braid_a1`
`hair_braid_a1o`, `hair_braided`, `hair_braidfront`, `hair_braidfront_a1`, `hair_braidfront_a1o`
`hair_braidtail`, `hair_braidtail_a1`, `hair_braidtail_a1o`, `hair_bun`, `hair_bun3`
`hair_bunhead2`, `hair_bunhead2_a1`, `hair_bunhead2_a1o`, `hair_business`, `hair_business2`
`hair_business3`, `hair_business4`, `hair_buzzcut`, `hair_c`, `hair_chinbob`
`hair_cia`, `hair_coffeehouse`, `hair_coily`, `hair_combover`, `hair_comet`
`hair_cornrowbraid`, `hair_cornrowbun`, `hair_cornrows`, `hair_cornrows2`, `hair_cornrowtail`
`hair_cornrowtail_a1`, `hair_cornrowtail_a1o`, `hair_country`, `hair_country_a1`, `hair_country_a1o`
`hair_crewcut`, `hair_curls`, `hair_curtains`, `hair_d`, `hair_dandypompadour`
`hair_devilock`, `hair_double_drills`, `hair_double_drills_a1`, `hair_double_drills_a1o`, `hair_doublebun`
`hair_doublebun_a1`, `hair_doublebun_a1o`, `hair_dreads`, `hair_drillhairextended`, `hair_drillhairextended_a1`
`hair_drillhairextended_a1o`, `hair_drillruru`, `hair_drillruru_a1`, `hair_drillruru_a1o`, `hair_e`
`hair_emo`, `hair_emo2`, `hair_emofringe`, `hair_f`, `hair_father`
`hair_feather`, `hair_flair`, `hair_floorlength_bedhead`, `hair_fluffy_mess`, `hair_fringetail`
`hair_frizzy_sidecut`, `hair_gelled`, `hair_gentle`, `hair_halfbang`, `hair_halfbang2`
`hair_halfshaved`, `hair_hbraid`, `hair_hedgehog`, `hair_highfade`, `hair_highponytail`
`hair_highponytail_a1`, `hair_highponytail_a1o`, `hair_hightop_slant`, `hair_himecut`, `hair_himecut2`
`hair_himeup`, `hair_hitop`, `hair_hugeafro`, `hair_jade`, `hair_jensen`
`hair_joestar`, `hair_kagami`, `hair_keanu`, `hair_killmonger`, `hair_kusanagi`
`hair_largebun`, `hair_lbangs`, `hair_long`, `hair_long2`, `hair_long2_a1`
`hair_long3`, `hair_long3_a1`, `hair_long_a1`, `hair_long_bedhead`, `hair_long_dreads`
`hair_long_dreads_up`, `hair_long_dreads_up_a1`, `hair_long_dreads_up_a1o`, `hair_long_sidecut`, `hair_long_wavy`
`hair_longemo`, `hair_longest`, `hair_longest2`, `hair_longfringe`, `hair_longovereye`
`hair_longsidepart`, `hair_longsidepart_a1`, `hair_longsidepart_a1o`, `hair_longstraightponytail`, `hair_longstraightponytail_a1`
`hair_longstraightponytail_a1o`, `hair_lowfade`, `hair_manbun`, `hair_manbun_a1`, `hair_manbun_a1o`
`hair_medfade`, `hair_megaeyebrows`, `hair_messy`, `hair_modern`, `hair_money_piece`
`hair_mulder`, `hair_mullet`, `hair_mullet_with_rat_tail`, `hair_nitori`, `hair_nofade`
`hair_odango`, `hair_ombre`, `hair_oneshoulder`, `hair_overeyetwo`, `hair_oxton`
`hair_part`, `hair_parted`, `hair_pigtails`, `hair_pigtails2`, `hair_pigtails2_a1`
`hair_pigtails2_a2`, `hair_pigtails_4`, `hair_pigtails_4_a1`, `hair_pigtails_4_a1o`, `hair_pigtails_5`
`hair_pigtails_antenna`, `hair_pigtails_antenna_a1`, `hair_pigtails_antenna_a1o`, `hair_pigtails_cupid`, `hair_pigtails_cupid_a1`
`hair_pigtails_cupid_a1o`, `hair_pixie`, `hair_pompadour`, `hair_ponytail`, `hair_ponytail2`
`hair_ponytail3`, `hair_ponytail4`, `hair_ponytail4_a1`, `hair_ponytail4_a1o`, `hair_ponytail5`
`hair_ponytail5_a1`, `hair_ponytail5_a1o`, `hair_ponytail6`, `hair_ponytail6_a1`, `hair_ponytail6_a1o`
`hair_ponytail7`, `hair_ponytail7_a1`, `hair_ponytail7_a1o`, `hair_ponytail_fro`, `hair_ponytail_fro_a1`
`hair_ponytail_wavy`, `hair_ponytail_wavy_a1`, `hair_ponytail_wavy_a1o`, `hair_poofy`, `hair_protagonist`
`hair_quiff`, `hair_reversemohawk`, `hair_ronin`, `hair_rosa`, `hair_sadako`
`hair_sargeant`, `hair_shaved`, `hair_shavedmohawk`, `hair_shavedpart`, `hair_short_wavy`
`hair_shortbangs`, `hair_shortbangs2`, `hair_shortbraid`, `hair_shortbraid_a1`, `hair_shortbraid_a1o`
`hair_shorter_bangs`, `hair_shorthair2`, `hair_shorthair3`, `hair_shorthairg`, `hair_shorthime`
`hair_shortovereye`, `hair_sidecut`, `hair_sidecut_bang`, `hair_sidetail`, `hair_sidetail2`
`hair_sidetail3`, `hair_sidetail3_a1`, `hair_sidetail3_a1o`, `hair_sidetail4`, `hair_sidetail4_a1`
`hair_sidetail4_a1o`, `hair_singed_blown_back`, `hair_singed_pigtails`, `hair_singed_pigtails_a1`, `hair_singed_pigtails_a1o`
`hair_skinhead`, `hair_spikey`, `hair_spiky`, `hair_spiky2`, `hair_spikyponytail`
`hair_spikyponytail_a1`, `hair_spikyponytail_a1o`, `hair_stail`, `hair_stail_a1`, `hair_stail_a1o`
`hair_swept`, `hair_swept2`, `hair_swirly_curls`, `hair_swirly_curls_alt`, `hair_tall_mohawk`
`hair_tall_mohawk_a1`, `hair_tayama`, `hair_thinning`, `hair_thinningfront`, `hair_thinningrear`
`hair_tightbun`, `hair_topknot`, `hair_tressshoulder`, `hair_tressshoulder_a1`, `hair_tressshoulder_a1o`
`hair_trimflat`, `hair_trimmed`, `hair_twintail`, `hair_twintails_wavy`, `hair_twintails_wavy_a1`
`hair_twintails_wavy_a1o`, `hair_undercut`, `hair_undercutleft`, `hair_undercutright`, `hair_unkept`
`hair_unshaven_mohawk`, `hair_updo`, `hair_updo_a1`, `hair_verybadlycut`, `hair_veryshortovereyealternate`
`hair_vlong`, `hair_vlongfringe`, `hair_volaju`, `hair_wisp`, `hair_wisp_a1`
`hair_wisp_a1o`, `hair_wolfcut`, `hair_ziegler`, `hair_ziegler_a1`, `hair_ziegler_a1o`


---
## 5. Meslek Kıyafetleri ve Hazır Tarifler

| Meslek | `under` | `suits` | `head` / `mask` | `hands` / `feet` | `ears` / `neck` / `eyes` |
|---|---|---|---|---|---|
| Kaptan | `captain:captain` | `jacket:capjacket` | `hats:capcap` | `white` / `laceups` | `com_headset` |
| HoP | `civilian:hop` | — | `hats:hopcap` | — / `laceups` | `com_headset`, `glasses_thin` |
| HoS | `security:hos` | `armor:hos` | `hats:hoscap` | `black` / `jackboots_sec` | `sec_headset`, `sun` |
| CMO | `medical:cmo` | `labcoat:labcoat_cmo` | — | `white` / `laceups` | `com_headset`, `stethoscope`, `healthhud` |
| Doktor | `medical:medical` / `scrubsgreen` / `scrubsblue` / `scrubswine` | `labcoat:labcoat` | — | `latex` / `nitrile` / `laceups` | `med_headset`, `stethoscope` |
| Mühendis | `engineering:engine` | `utility:hazard` | `utility:hardhat0_yellow` | `yellow` / `workboots` | `eng_headset` |
| Bilim / RD | `rnd:rd` / `rnd:science` | `labcoat:labcoat_tox` | — | `latex` / `laceups` | `sci_headset` |
| QM | `cargo:qm` | `jacket:qm_coat` | — | `leather` / `workboots_black` | `com_headset`, `sun` |
| Madenci | `cargo:miner` | `utility:explorer` | `utility:explorer` | `leather` / `workboots` | `srv_headset` |
| Şef | `suits:waiter` | `jacket:chef` + `utility:apronchef` | `utility:chef` | — / `laceups` | `srv_headset` |
| Botanik | `civilian:hydroponics` | `utility:apron` | — | `leather` / `workboots` | `srv_headset` |
| Barmen | `suits:waiter` | — | — | — / `laceups` | `srv_headset` |
| Küratör | `civilian:curator` | `jacket:curator` | `hats:curator` | — / `laceups` | `srv_headset`, `glasses_circle` |
| Palyaço | `civilian:clown` | — (kült: `armor:cult_armor`) | `mask:clown` (kült: `helmet:cult_helmet`) | — / `clown` | `srv_headset` |
| Temizlikçi | `civilian:janitor` | — | — | `black` / `galoshes` | `srv_headset` |
| Rahip | `civilian:chaplain` | `chaplain:*` | — | — / `laceups` | `srv_headset` |
| Güvenlik | `security:security` | `armor:armor` | `helmet:helmet` | `black` / `jackboots_sec` | `sec_headset` |
| Asistan / Mürettebat | `color:grey` / `blue` / `red` | — | — | — / `sneakers_front` | `srv_headset` |


### Tüm `under/*.dmi` ve `suits/*.dmi` State Özetleri

- **`clothing/under/captain.dmi`** (6): `caproyal`, `captain`, `captain_d`, `captain_parade`, `captain_skirt`, `captain_skirt_d`

- **`clothing/under/cargo.dmi`** (18): `bitrunner`, `bitrunner_d`, `cargo_skirt`, `cargo_skirt_alt`, `cargo_skirt_alt_d`, `cargo_skirt_d`, `cargotech`, `cargotech_alt`, `cargotech_alt_d`, `cargotech_d`, `explorer`, `explorer_d`, `miner`, `miner_d`, `qm`, `qm_d`, `qm_skirt`, `qm_skirt_d`

- **`clothing/under/civilian.dmi`** (40): `archergarb`, `archergarb_d`, `blueclown`, `chapblack_skirt`, `chaplain`, `clown`, `cookjorts`, `curator`, `greenclown`, `hop`, `hop_d`, `hop_skirt`, `hop_skirt_d`, `hydroponics`, `hydroponics_d`, `hydroponics_skirt`, `hydroponics_skirt_d`, `janimaid`, `janitor`, `janitor_d`, `janitor_skirt`, `janitor_skirt_d`, `jester_a`, `jester_alt` …

- **`clothing/under/color.dmi`** (14): `grey_ancient`, `jumpskirt`, `jumpskirt_accessories`, `jumpskirt_d`, `jumpskirt_d_prison`, `jumpskirt_prison`, `jumpsuit`, `jumpsuit_accessories`, `jumpsuit_d`, `jumpsuit_d_prison`, `jumpsuit_prison`, `rainbow`, `rainbow_skirt`, `random_jumpsuit`

- **`clothing/under/engineering.dmi`** (18): `atmos`, `atmos_d`, `atmos_skirt`, `atmos_skirt_d`, `ceturtle`, `ceturtle_d`, `ceturtle_skirt`, `ceturtle_skirt_d`, `chief_skirt`, `chief_skirt_d`, `chiefengineer`, `chiefengineer_d`, `engine`, `engine_d`, `engine_skirt`, `engine_skirt_d`, `hazard`, `hazard_d`

- **`clothing/under/medical.dmi`** (39): `chemistry`, `chemistry_d`, `chemistrywhite_skirt`, `chemistrywhite_skirt_d`, `cmo`, `cmo_d`, `cmo_skirt`, `cmo_skirt_d`, `cmoturtle`, `cmoturtle_d`, `cmoturtle_skirt`, `cmoturtle_skirt_d`, `coroner`, `coroner_d`, `coroner_skirt`, `coroner_skirt_d`, `medical`, `medical_d`, `medical_skirt`, `medical_skirt_d`, `nursesuit`, `paramedic`, `paramedic_d`, `paramedic_skirt` …

- **`clothing/under/rnd.dmi`** (18): `director`, `director_skirt`, `genetics`, `genetics_d`, `genetics_skirt`, `genetics_skirt_d`, `rdturtle`, `rdturtle_d`, `rdturtle_skirt`, `rdturtle_skirt_d`, `robotics`, `robotics_d`, `robotics_skirt`, `robotics_skirt_d`, `science`, `science_d`, `science_skirt`, `science_skirt_d`

- **`clothing/under/security.dmi`** (50): `aerostatic_suit`, `blueshift`, `constable`, `detective`, `detective_d`, `detective_skirt`, `detective_skirt_d`, `hos`, `hos_d`, `hos_parade_fem`, `hos_parade_male`, `hosalt`, `hosalt_d`, `hosalt_skirt`, `hosalt_skirt_d`, `hosblueclothes`, `hosblueclothes_d`, `hostanclothes`, `hostanclothes_d`, `jamrock_suit`, `noirdet`, `noirdet_d`, `noirdet_skirt`, `noirdet_skirt_d` …

- **`clothing/under/suits.dmi`** (29): `beige_suit`, `black_suit`, `black_suit_skirt`, `burgundy_suit`, `carpskin_suit`, `charcoal_suit`, `checkered_suit`, `good_suit`, `good_suit_skirt`, `lawyer_black`, `lawyer_black_skirt`, `lawyer_blue`, `lawyer_blue_skirt`, `lawyer_purp`, `lawyer_purp_d`, `lawyer_purp_skirt`, `lawyer_purp_skirt_d`, `lawyer_red`, `lawyer_red_skirt`, `navy_suit`, `really_black_suit`, `really_black_suit_skirt`, `red_suit`, `red_suit_skirt` …

- **`clothing/under/syndicate.dmi`** (19): `abductor`, `bloodred_pajamas`, `camofloortile`, `camogreen`, `cybersun_suit`, `henchmen`, `ninja_suit`, `rus_under`, `syndicate`, `syndicate_combat`, `syndicate_d`, `syndicate_skirt`, `syndicate_skirt_d`, `tactical_suit`, `tactifool`, `tactifool_d`, `tactifool_skirt`, `tactifool_skirt_d`, `trackpants`

- **`clothing/suits/armor.dmi`** (102): `ablativecoat`, `ablativecoat_t`, `adamsuit`, `armor`, `armor_press`, `armor_press-emissive`, `armor_reflec`, `armor_sec`, `armoralt`, `ash_armor`, `ash_armor_t`, `balloon-vest`, `barrelmelon`, `berserker`, `berserker_t`, `blade_armor`, `blade_armor_t`, `blueshift`, `bonearmor`, `bulletproof`, `capcarapace`, `capformal`, `capformal_t`, `centcom_formal` …

- **`clothing/suits/bio.dmi`** (7): `bio`, `bio_cmo`, `bio_janitor`, `bio_scientist`, `bio_security`, `bio_virology`, `plaguedoctor`

- **`clothing/suits/chaplain.dmi`** (24): `archercoat`, `bishoprobe`, `chaplain_hoodie`, `chaplain_hoodie_leader`, `chaplain_hoodie_leader_t`, `chaplain_hoodie_t`, `clockwork_cuirass`, `clownpriest`, `crusader`, `crusader-blue`, `crusader-red`, `habit`, `hereticrobe`, `holidaypriest`, `knight_ancient`, `knight_templar`, `monkfrock`, `monkfrock_t`, `monkrobeeast`, `nun`, `shrinehand`, `studentuni`, `whiterobe`, `witchhunter`

- **`clothing/suits/jacket.dmi`** (51): `aerostatic_bomber_jacket`, `blazer`, `bomberjacket`, `capjacket`, `cargo_jacket`, `cargo_jacket_t`, `centcom_coat`, `chef`, `chef_t`, `curator`, `det_blazer`, `det_trenchcoat`, `det_trenchcoat_t`, `fancy_coat`, `fancy_fur`, `hosbluejacket`, `hostanjacket`, `jacket_oversized`, `jamrock_blazer`, `leather_trenchcoat`, `leatherjacket`, `leatherjacket_biker`, `leatherjacket_p`, `letterman` …

- **`clothing/suits/labcoat.dmi`** (18): `back`, `back_t`, `labcoat`, `labcoat_cmo`, `labcoat_cmo_t`, `labcoat_job`, `labcoat_job_t`, `labcoat_paramedic`, `labcoat_paramedic_t`, `labcoat_rd`, `labcoat_rd_t`, `labcoat_t`, `labgreen`, `labgreen_t`, `sash`, `sash_t`, `shoulder`, `shoulder_t`

- **`clothing/suits/spacesuit.dmi`** (21): `freedom`, `hunter`, `plasmaman_suit`, `space`, `spaceold`, `spacepirate`, `syndicate`, `syndicate-black`, `syndicate-black-blue`, `syndicate-black-engie`, `syndicate-black-green`, `syndicate-black-med`, `syndicate-black-orange`, `syndicate-black-red`, `syndicate-black-white`, `syndicate-blue`, `syndicate-contract`, `syndicate-green`, `syndicate-green-dark`, `syndicate-orange`, `void`

- **`clothing/suits/utility.dmi`** (30): `apron`, `apronchef`, `atmos_firesuit`, `atmos_firesuit-emissive`, `atmos_overalls`, `atmos_overalls-emissive`, `beekeeper`, `bombsuit`, `bombsuit_sec`, `bombsuit_white`, `caution`, `explorer`, `explorer_syndicate`, `explorer_syndicate_t`, `explorer_t`, `fire`, `fire-emissive`, `firesuit`, `firesuit-emissive`, `hazard`, `hazard-emissive`, `hazard_press`, `hazard_press-emissive`, `hort_waders` …

- **`clothing/suits/wintercoat.dmi`** (94): `arms_worn`, `bodybottom_worn`, `bodybottom_worn_t`, `bodymiddle_worn`, `bodymiddle_worn_t`, `bodytop_worn`, `bodytop_worn_t`, `coatatmos`, `coatatmos-emissive`, `coatatmos_hood`, `coatatmos_t`, `coatatmos_t-emissive`, `coatcaptain`, `coatcaptain_hood`, `coatcaptain_t`, `coatcargo`, `coatcargo_hood`, `coatcargo_t`, `coatce`, `coatce-emissive`, `coatce_hood`, `coatce_t`, `coatce_t-emissive`, `coatcentcom` …


---
## 6. Karakter Süslemeleri ve Aksesuarlar

### Gözlük / HUD (`eyes.dmi`) — 79 state

`bigsunglasses`, `blindfold`, `blindfoldwhite`, `cold`, `diagnostichud`, `diagnostichudnight`
`eyepatch`, `eyepatch_flipped`, `eyepatch_medical`, `eyepatch_medical_flipped`, `gar`, `gar_black`
`gar_meson`, `gar_sec`, `geist_gazers`, `gglasses_thin`, `gigagar_black`, `gigagar_red`
`gigagar_sec`, `glasses_binoclard`, `glasses_circle`, `glasses_hipster`, `glasses_jamjar`, `glasses_regular`
`glasses_thin`, `godeye`, `healthhud`, `healthhudnight`, `heat`, `hudpatch`
`hudpatch_flipped`, `jensenshades`, `judicial_visor_0`, `judicial_visor_1`, `laforge`, `material`
`medsechud`, `meson`, `monocle`, `monocle_old`, `night`, `night_off`
`nightmare`, `nvgmeson`, `nvgmeson_off`
*(+ 34 diğer state doğrudan `clothing/eyes.dmi` içinde)*


### Kulaklık (`ears.dmi`) — 27 state

`abductor_headset`, `cargo_headset`, `cent_headset`, `cent_headset_alt`, `com_headset`, `com_headset_alt`
`earmuffs`, `earset`, `eng_headset`, `headphones`, `headphones_on`, `headset`
`med_headset`, `med_headset_alt`, `medsci_headset`, `mine_headset`, `oresensor`, `pen`
`rob_headset`, `sci_headset`, `sec_headset`, `sec_headset_alt`, `spacepods`, `spacepods_on`
`srv_headset`, `srvsec_headset`, `syndie_headset`


### Boyun (`neck.dmi`) — 95 state

`admincloak`, `beads`, `binoculars`, `bling`, `bluetie`, `bowtie_greyscale`
`bowtie_rainbow`, `camera`, `capcloak`, `cecloak`, `cleanercloak`, `cmocloak`
`collar_bomb`, `crimson_medallion`, `detective`, `eldritch_necklace`, `eldritch_tie`, `eye_medalion`
`gamercloak`, `healercloak`, `herald_cloak`, `hopcloak`, `horribletie`, `hoscloak`
`icecloak`, `icewing_wreath`, `infinity_scarf`, `large_scarf_base`, `large_scarf_stripe`, `magmawing_wreath`
`memento`, `minercloak`, `modlink`, `modlink_active`, `moon_amulette`, `petcollar`
`petcollar_cyber`, `pillow_tag`, `playercloak`, `qmcloak`, `rdcloak`, `rebar_quiver`
`robe_cape`, `scarf_base`, `scarf_stripe`
*(+ 50 diğer state doğrudan `clothing/neck.dmi` içinde)*


### Maske (`mask.dmi`) — 139 state

`angry`, `balaclava`, `balaclava_up`, `bandana_cloth`, `bandana_cloth_up`, `bandana_skull`
`bandana_skull_up`, `bandana_stripe`, `bandana_stripe_up`, `bat`, `bear`, `bee`
`bigoff`, `bigon`, `bone_dagger`, `breath`, `breath_up`, `breathmuzzle`
`bubblegum`, `buckknife`, `bumba`, `candyoff`, `candyon`, `cards`
`carp_mask`, `chaos`, `cigar2off`, `cigar2on`, `cigar3off`, `cigar3on`
`cigaroff`, `cigaron`, `cigoff`, `cigon`, `clown`, `cobpipeoff`
`cowmask`, `crackpipe`, `crackpipeon`, `cybersun`, `death`, `driscoll_mask`
`facehugger`, `facehugger_corgi`, `facehugger_corgipuppy`
*(+ 94 diğer state doğrudan `clothing/mask.dmi` içinde)*


### Eldiven (`hands.dmi`) — 73 state

`aerostatic_gloves`, `archerbracers`, `atmos`, `atmosplasma`, `black`, `blackplasma`
`blue`, `botanyplasma`, `boxing`, `boxingblue`, `boxinggold`, `boxinggreen`
`boxingyellow`, `bracers`, `brown`, `captain`, `cargoplasma`, `ce_insuls`
`ceplasma`, `clockwork_gauntlets`, `clownplasma`, `commanderplasma`, `concussive_gauntlets`, `crusader`
`crusader-blue`, `crusader-red`, `engieplasma`, `explorerplasma`, `fightgloves`, `fingerless`
`fishing_gloves`, `ftc_gloves`, `gorilla`, `gray`, `green`, `guerrilla`
`haul_gauntlet`, `hopplasma`, `infiltrator`, `internplasma`, `jannyplasma`, `knuckles`
`latex`, `latex_black`, `leather`
*(+ 28 diğer state doğrudan `clothing/hands.dmi` içinde)*


### Ayakkabı (`feet.dmi`) — 76 state

`JackFrostShoes`, `SwagShoes`, `advmag0`, `advmag1`, `aerostatic_boots`, `archerboots`
`blacksandals`, `bling`, `bsing`, `clockwork_treads`, `clown`, `clown_prototype_off`
`clown_prototype_on`, `cookflops`, `cowboy_black`, `cowboy_brown`, `cowboy_fancy`, `cowboy_white`
`crusader`, `crusader-blue`, `crusader-red`, `cult`, `cultalt`, `ducky_shoes`
`explorer`, `ftc_boots`, `galoshes`, `galoshes_dry`, `glow_shoes_back`, `glow_shoes_emissive`
`glow_shoes_front`, `green_jester_shoes`, `griffinboots`, `hereticgreaves`, `iceboots`, `iceboots_eva`
`jackboots`, `jackboots_sec`, `jester_a`, `jester_b`, `jester_bells`, `jester_map`
`jester_shoes`, `jetboots`, `jetboots_active`
*(+ 31 diğer state doğrudan `clothing/feet.dmi` içinde)*


### Şapka (`head/hats.dmi`) — 58 state

`balloon_tophat`, `blacksoft`, `blacksoft_flipped`, `bluesoft`, `bluesoft_flipped`, `bowler`
`capbicorne`, `capcap`, `captain`, `cargosoft`, `cargosoft_flipped`, `centcom`
`centcom_cap`, `curator`, `detective`, `fedora`, `fedora_base`, `fedora_beige`
`fedora_carpskin`, `fedora_press`, `fedora_sash`, `fedora_white`, `fishing_hat`, `fishing_hat_flipped`
`greensoft`, `greensoft_flipped`, `greysoft`, `greysoft_flipped`, `hopcap`, `hoscap`
`human_leather`, `intern_hat`, `mimesoft`, `mimesoft_flipped`, `orangesoft`, `orangesoft_flipped`
`paramedicsoft`, `paramedicsoft_flipped`, `policehelm`, `propeller_hat`, `propeller_hat_flipped`, `propeller_hat_flipped_on`
`propeller_hat_on`, `purplesoft`, `purplesoft_flipped`
*(+ 13 diğer state doğrudan `clothing/head/hats.dmi` içinde)*


### Kask (`head/helmet.dmi`) — 104 state

`ablativehood`, `alienhelmet`, `ash_armor`, `barrelmelon`, `berserker`, `blade_armor`
`blueshift`, `bluetaghelm`, `cosmic_armor`, `cosmic_skull_charged`, `cosmic_skull_drained`, `cult_helmet`
`cult_hoodalt`, `culthood`, `dragon`, `dragoonhelm`, `durathread`, `flesh_armor`
`gladiator`, `godslayer`, `golhood`, `h2helmet`, `helmet`, `helmet-flight`
`helmet-flight-on`, `helmet-novisor`, `helmet-novisor-flight`, `helmet-novisor-flight-on`, `helmet_balloon`, `helmet_press`
`helmet_press-flight`, `helmet_press-flight-on`, `helmetalt`, `helmetalt-flight`, `helmetalt-flight-on`, `hivehead`
`hivehead_legion`, `holymelon`, `hostile_env_glass`, `hostile_env_head`, `hostile_env_jaw`, `hostile_env_visor`
`infiltrator`, `justice`, `justice2`
*(+ 59 diğer state doğrudan `clothing/head/helmet.dmi` içinde)*


### İş Başlığı (`head/utility.dmi`) — 47 state

`beekeeper`, `bomb_dirt`, `bombsuit`, `bombsuit_sec`, `bombsuit_white`, `bucket`
`chef`, `cone`, `cone-emissive`, `drone_maint_hat`, `drone_repair_hat`, `drone_scout_hat`
`explorer`, `explorer_syndicate`, `hardhat0_atmos`, `hardhat0_atmos-emissive`, `hardhat0_dblue`, `hardhat0_orange`
`hardhat0_purple`, `hardhat0_red`, `hardhat0_white`, `hardhat0_yellow`, `hardhat1_atmos`, `hardhat1_atmos-emissive`
`hardhat1_dblue`, `hardhat1_orange`, `hardhat1_purple`, `hardhat1_red`, `hardhat1_white`, `hardhat1_yellow`
`headmirror`, `rad`, `rad_dirt`, `rbt_ticking`, `reclaimer`, `reverse_bear_trap`
`surgicalcap`, `surgicalcapblack`, `surgicalcapcmo`, `surgicalcapgreen`, `surgicalcapwine`, `weldhelmet`
`welding`, `weldingup`, `weldvisor`
*(+ 2 diğer state doğrudan `clothing/head/utility.dmi` içinde)*


### Kemer (`belt.dmi`) — 250 state

`RCD`, `RPD`, `RPED`, `ammobox`, `analyzer`, `ash_blade`
`assault`, `autopsy_scanner`, `baguette`, `bandolier`, `baton`, `beaker`
`bible`, `binoculars`, `biobag`, `bluetrashbag`, `bone_blade`, `bone_dagger`
`book`, `bookbag`, `bottle`, `buckknife`, `bullet`, `c4`
`cargotagger`, `carrot_sword`, `chainswordon`, `championbelt`, `chembag`, `chisel`
`cigpack`, `classic_baton`, `clawhammer`, `claymore`, `claymore_gold`, `cleaving_saw`
`clipboard`, `clshotgun`, `coil`, `construction_bag`, `contractor_baton`, `cosmic_blade`
`crowbar`, `crowbar_caravan`, `crowbar_red`
*(+ 205 diğer state doğrudan `clothing/belt.dmi` içinde)*


### Sırt Çantası / Ekipman (`back.dmi`) — 231 state

`adamshield`, `advanced_eshield`, `advanced_eshield_on`, `air`, `anesthetic`, `anesthetic_warning`
`ashenbow`, `assault_laser`, `babelstaff`, `baguette`, `ballistic`, `bamboo_spear0`
`bambostaff0`, `bananaeshield`, `bananaeshield_on`, `bandolier`, `battle_rifle`, `boarding_axe0`
`bone_axe0`, `bone_spear0`, `bostaff0`, `buckler`, `bulldog`, `carrot_sword`
`chembackpack`, `claymore`, `claymore_gold`, `crusher`, `crusher_dagger`, `crusher_glaive`
`crusher_harpoon`, `crusher_skull`, `crusher_sword`, `cshotgun`, `cshotgunc`, `cultblade`
`cutlass`, `defibunit`, `donk_musket`, `dpickaxe`, `dragnet`, `dragoonpole0`
`dshotgun`, `dshotgun_d`, `dshotgun_f`
*(+ 186 diğer state doğrudan `clothing/back.dmi` içinde)*



---
## 7. Vendor ve Smartfridge 2D Varyasyonları

Vendorlar `sprites/vendors/vending.dmi` (287 state) ve `sprites/vendors/smartfridge.dmi` (49 state) içindedir.

### Varyasyon Ekleri (2D & 3D Kullanım)
| Ek | Anlamı | Kullanım |
|---|---|---|
| `<ad>` | Normal çalışır ön yüz (2D sprite) | 2D ön/arka kaplama veya 3D kutu ön yüzü |
| `<ad>-light-mask` | Sadece parlayan ekran/düğme maskesi | **Yalnız `glow` kanalına** beslenir; renk kanalına opak yapıştırılmaz! |
| `<ad>-off` | Elektrik kesik / kapalı | Karanlık / sabotaj / malf sahneleri |
| `<ad>-broken` | Kırık / hasarlı | Kavga / patlama / terk edilmiş sahne |
| `<ad>-deny` | Reddedildi (kırmızı ekran) | Komedi / erişim reddi anı |
| `<ad>-panel` | Açık bakım paneli | Mühendislik / hack sahneleri |

> **3D Kutu Kuralı:** `boxKind === 2` olan vendor/smartfridge'lerde ön yüz **2D sprite** olarak giydirilir, yan/üst yüzeyler `cabSide` / `cabTop` + `spriteTint` çelik tonuyla boyanır ve yönlendirme `cabMap` + skorlamalı `cabinetFace` ile yapılır. Aynı tile üzerinde birden çok prop koyuluyorsa `upPropStack` / `flatItemStack` kullanılır.

### `vending.dmi` Temel Makineleri ve Varyasyon Sayıları

- **`Cola_Machine`**: `base`, `-broken`, `-off`
- **`MagiVend`**: `base`, `-broken`, `-off`
- **`RunicVendor`**: `base`, `-broken`, `-light-mask`, `-off`
- **`atmosdrobe`**: `base`, `-broken`, `-off`
- **`bardrobe`**: `base`, `-broken`, `-off`
- **`boozeomat`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`cargodrobe`**: `base`, `-broken`, `-off`
- **`cart`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`centdrobe`**: `base`, `-broken`, `-off`
- **`chapdrobe`**: `base`, `-broken`, `-off`
- **`chefdrobe`**: `base`, `-broken`, `-off`
- **`chemdrobe`**: `base`, `-broken`, `-off`
- **`cigs`**: `base`, `-broken`, `-light-mask`, `-off`
- **`clothes`**: `base`, `-broken`, `-deny`, `-off`
- **`coffee`**: `base`, `-broken`, `-light-mask`, `-off`
- **`coffee-vend`**: `base`
- **`cola`**: `-light-mask`
- **`cola_black`**: `base`, `-broken`, `-off`
- **`coroner_drobe`**: `base`, `-broken`, `-off`
- **`curadrobe`**: `base`, `-broken`, `-off`
- **`custom`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`cytopro`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`detdrobe`**: `base`, `-broken`, `-off`
- **`dinnerware`**: `base`, `-broken`, `-light-mask`, `-off`
- **`donksoft`**: `-light-mask`
- **`drug`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`engi`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`engidrobe`**: `base`, `-broken`, `-off`
- **`engivend`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`games`**: `base`, `-broken`, `-light-mask`, `-off`
- **`genedrobe`**: `base`, `-broken`, `-off`
- **`generic`**: `base`, `-broken`, `-light-mask`, `-off`
- **`greed`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`hotdog-vendor`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`hydrobe`**: `base`, `-broken`, `-off`
- **`janidrobe`**: `base`, `-broken`, `-off`
- **`lawdrobe`**: `base`, `-broken`, `-off`
- **`liberation`**: `-light-mask`
- **`liberationstation`**: `base`, `-broken`, `-off`
- **`magivend`**: `-light-mask`
- **`med`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`medidrobe`**: `base`, `-broken`, `-off`
- **`modular`**: `-light-mask`
- **`modularpc`**: `base`, `-broken`, `-deny`, `-off`
- **`nt-donk`**: `base`, `-broken`, `-deny`, `-off`
- **`nutri`**: `base`, `-broken`, `-light-mask`, `-off`
- **`nutri_deny`**: `base`
- **`panel-wall`**: `base`
- **`panel1`**: `base`
- **`panel10`**: `base`
- **`panel11`**: `base`
- **`panel12`**: `base`
- **`panel14`**: `base`
- **`panel15`**: `base`
- **`panel16`**: `base`
- **`panel17`**: `base`
- **`panel18`**: `base`
- **`panel19`**: `base`
- **`panel2`**: `base`
- **`panel20`**: `base`
- **`panel21`**: `base`
- **`panel22`**: `base`
- **`panel3`**: `base`
- **`panel4`**: `base`
- **`panel5`**: `base`
- **`panel6`**: `base`
- **`panel7`**: `base`
- **`panel8`**: `base`
- **`panel9`**: `base`
- **`parts`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`pwr_game`**: `base`, `-broken`, `-light-mask`, `-off`
- **`random_cola`**: `base`
- **`random_snack`**: `base`
- **`red_cola`**: `base`, `-broken`, `-light-mask`, `-off`
- **`robodrobe`**: `base`, `-broken`, `-off`
- **`robotics`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`scidrobe`**: `base`, `-broken`, `-off`
- **`sec`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`secdrobe`**: `base`, `-broken`, `-off`
- **`seeds`**: `base`, `-broken`, `-light-mask`, `-off`
- **`shamblers`**: `-light-mask`
- **`shamblers_juice`**: `base`, `-broken`, `-off`
- **`snack`**: `base`, `-broken`, `-light-mask`, `-off`
- **`snackblue`**: `base`, `-broken`, `-off`
- **`snackdonk`**: `base`, `-broken`, `-deny`, `-off`
- **`snackgreen`**: `base`, `-broken`, `-off`
- **`snackorange`**: `base`, `-broken`, `-off`
- **`snackteal`**: `base`, `-broken`, `-off`
- **`soda`**: `base`, `-broken`, `-light-mask`, `-off`
- **`soviet`**: `-light-mask`
- **`sovietsoda`**: `base`, `-broken`, `-off`
- **`space_up`**: `base`, `-broken`, `-light-mask`, `-off`
- **`starkist`**: `base`, `-broken`, `-light-mask`, `-off`
- **`sustenance`**: `base`, `-broken`, `-off`
- **`sustenance_labor`**: `base`, `-broken`, `-off`
- **`syndi`**: `base`, `-broken`, `-deny`, `-off`
- **`theater`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`tool`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`
- **`virodrobe`**: `base`, `-broken`, `-off`
- **`wallmed`**: `base`, `-broken`, `-deny`, `-light-mask`, `-off`, `-panel`
- **`wardrobe`**: `-light-mask`


### `smartfridge.dmi` Tüm Varyasyonları (49 state)

`dehydrator`, `dehydrator-broken`, `dehydrator-contents-1`, `dehydrator-glass`, `dehydrator-glass-broken`
`dehydrator-icon`, `dehydrator-off`, `dehydrator-on`, `dehydrator-panel`, `disktoaster`
`disktoaster-broken`, `disktoaster-light-mask`, `disktoaster-panel`, `disktoaster-powered`, `drying-rack`
`drying-rack-drying`, `drying-rack-filled`, `smartfridge`, `smartfridge-broken`, `smartfridge-chem-1`
`smartfridge-chem-2`, `smartfridge-chem-3`, `smartfridge-drink-1`, `smartfridge-drink-2`, `smartfridge-drink-3`
`smartfridge-food-1`, `smartfridge-food-2`, `smartfridge-food-3`, `smartfridge-glass`, `smartfridge-glass-broken`
`smartfridge-icon`, `smartfridge-light-mask`, `smartfridge-organ-1`, `smartfridge-organ-2`, `smartfridge-organ-3`
`smartfridge-panel`, `smartfridge-petri-1`, `smartfridge-petri-2`, `smartfridge-petri-3`, `smartfridge-plant-1`
`smartfridge-plant-2`, `smartfridge-plant-3`, `smartfridge-powered`, `smartfridge-slime-1`, `smartfridge-slime-2`
`smartfridge-slime-3`, `smartfridge-viro-1`, `smartfridge-viro-2`, `smartfridge-viro-3`


---
## 8. `inhand` Silah/Eşya ve Yaratık/Silicon Sprite'ları

- **`sprites/inhands/items_righthand.dmi`** (115): `Gibtonite ore`, `arrow`, `ashen_arrow`, `assistant`, `backing`, `balloon`, `balloon-empty`, `baseball`, `basketball`, `beachball`, `beaker`, `beaker_bluespace`, `beaker_cryo`, `beaker_gold`, `beaker_white`, `binoculars`, `binoculars_wielded`, `biopod`, `blackcube`, `blankplaque`, `blueprints`, `boombox` …

- **`sprites/inhands/weapons/swords_righthand.dmi`** (59): `blade`, `bone_dagger`, `carrot_sword`, `carrotshiv`, `chainswordoff`, `chainswordon`, `claymore`, `claymore_gold`, `crysknife`, `cultblade`, `cultdagger`, `cursed_katana`, `cutlass`, `dualsaber0`, `dualsaberblue1`, `dualsabergreen1`, `dualsaberpurple1`, `dualsaberrainbow1`, `dualsaberred1`, `e_cutlass`, `e_cutlass_on`, `e_sword` …

- **`sprites/inhands/weapons/axes_righthand.dmi`** (12): `axe`, `axe_on`, `boarding_axe0`, `boarding_axe1`, `bone_axe0`, `bone_axe1`, `elder_axe0`, `elder_axe1`, `fireaxe0`, `fireaxe1`, `metalh2_axe0`, `metalh2_axe1`

- **`sprites/inhands/weapons/melee_righthand.dmi`** (28): `baseball_bat`, `baseball_bat_brit`, `baseball_bat_home`, `baseball_bat_metal`, `cane_white`, `cane_white_on`, `catwhip`, `chain`, `contractor_baton_on`, `crutch_med`, `crutch_wood`, `extendohand`, `flyswatter`, `hook`, `lead_pipe`, `nullrod`, `nunchaku`, `powerfist`, `prod`, `shard-glass`, `shard-plasma`, `shard-plastitanium` …

- **`sprites/inhands/items/books_righthand.dmi`** (12): `album`, `bible`, `demonomicon`, `ithaqua`, `kingyellow`, `kojiki`, `koran`, `melted`, `necronomicon`, `newspaper`, `scientology`, `scrapbook`

- **`sprites/inhands/items/drinks_righthand.dmi`** (28): `atoxinbottle`, `beer`, `broken_beer`, `broken_holyflask`, `carton`, `coffee`, `cola`, `colocup`, `dr_gibb`, `ebisu`, `fish_feed`, `golden_cup`, `holyflask`, `lemon-lime`, `melon_soda`, `monkey_energy`, `moonlabor`, `purple_can`, `shimauma`, `sodawater`, `space-up`, `space_beer` …

- **`sprites/inhands/equipment/tools_righthand.dmi`** (77): `abductorwelder`, `abductorwelder1`, `analyzer`, `bolter_wrench`, `brasswelder`, `brasswelder1`, `cercd`, `coil_blue`, `coil_cyan`, `coil_green`, `coil_orange`, `coil_pink`, `coil_red`, `coil_white`, `coil_yellow`, `crowbar`, `crowbar_brass`, `crowbar_red`, `cutters`, `cutters_brass`, `cutters_cutty_thingy`, `cutters_yellow` …

- **`sprites/mobs/robots.dmi`** (117): `b1`, `b1+o`, `b2`, `b2+o`, `b3`, `b3+o`, `brobot`, `brobot_transform`, `clown`, `clown_e`, `clown_e_r`, `clown_l`, `d1`, `d1+o`, `d2`, `d2+o`, `d3`, `d3+o`, `emag`, `engineer`, `engineer_e`, `engineer_e_r` …

- **`sprites/mobs/alien.dmi`** (80): `Crawl`, `Drone Back Half`, `Drone Front Half`, `Hunter Back Half`, `Hunter Front Half`, `Hunter Stalking`, `Praetorian Back Half`, `Praetorian Front Half`, `Sentinel Back Half`, `Sentinel Front Half`, `Stand`, `acid`, `alien_medal`, `aliencuff`, `aliend`, `aliend_dead`, `aliend_husked`, `aliend_pounce`, `aliend_sleep`, `aliend_unconscious`, `alienh`, `alienh_dead` …

- **`sprites/mobs/ai.dmi`** (80): `ai`, `ai-:thinking:`, `ai-:thinking:_dead`, `ai-alien`, `ai-alien_dead`, `ai-angel`, `ai-angel_dead`, `ai-banned`, `ai-banned_dead`, `ai-bliss`, `ai-blue`, `ai-blue_dead`, `ai-clown`, `ai-clown_dead`, `ai-core`, `ai-database`, `ai-database_dead`, `ai-dorf`, `ai-empty`, `ai-firewall`, `ai-fuzzy`, `ai-gentoo` …


---
## 9. Film Çekerken Geçici Sahne Düzenleme Rehberi

Kaynak haritayı (`PsychonautStationMy`) ve `src/metastation/mapdata.js` dosyasını **asla** bozmadan tüm geçici değişiklikleri yalnızca `src/<film>/film.js` içinde yap:

1. **Bölge kırpma (`RX0..RX1, RZ0..RZ1`):** Yalnızca görünen odaları derle; hızlı açılış ve temiz ışık haritası sağlar.
2. **Film seti (`SETS` + `dress` + `buildStage`, örnek: `src/vardiya/film.js`):**
   - Her sahne, haritadan kopyalanan ayrı bir settir; `META` değişmez, her setin kendi geometrisi ve ışık haritası vardır.
   - `cut`: bu `z`'den güneydeki duvar ve pencereler **opak ama alçak** (`LOW = 0.3`) çizilir; oradaki eşya, kapı ve lambalar hiç çizilmez. Yarı saydam kesit yerine bunu tercih et: saydam cam ve mobilya karakterin önünde bulanık katman bırakır.
   - `hide`: aksiyonu bölen tek tek eşyaları gizler. `build`: dar odayı satır satır genişletip yeniden kurar (ör. 3 kare genişliğindeki Supermadde odası → 13 kare).
   - Değiştirilmemiş haritayı geniş planlarda kullan (açılış, takip, final vinç çıkışı).
3. **Kamera (Joseph Warton dili):**
   - Lens her zaman **22°** (`FOV = 22`, mesafe `* 1.378`). 38-42° gibi geniş açı kullanma: zemin eğilir, duvarlar yatar.
   - Anahtar kare: `[t, x, y, z, mesafe, eğim, yan dönüş]`. Yan dönüş en çok **±10°**, eğim yakın planda 24-28°, genel planda 30-35°.
   - Mesafe: yakın plan `3.6..4.8`, ikili `5..7`, genel plan `7..11`. Yakın planda bakış yüksekliği `y ≈ 0.76..0.82` (ayak alt yazının, konuşma üst şeridin dışında kalır).
   - Her sahne en az 2-3 plan olsun: genel plan → konuşana yakın plan → tepki/vuruş. Plan değişimini replik başlangıcına denk getir.
   - Vuruşta kısa `punch` (mesafe kısalması) + `shake`; büyük ekran yüzeyini saniyede 3'ten hızlı yakıp söndürme.
4. **Raf (`boxKind === 6`) ve masa üstü Z-fighting önleme:**
   - Raflar artık dikey billboard değil, **`y = 0.36` yüksekliğinde 3B yatay raf + 4 ayak** olarak çizilir; üzerindeki eşyalar `y = 0.385..0.395` yüksekliğinde oturur.
   - Aynı karede birden çok eşya varsa `flatItemStack` (`+0.008` yükseklik) ve `upPropStack` (`+0.06` derinlik ve yan ofset) çakışmayı sıfırlar.
5. **Eşya/mobilya gizleme veya geçici prop ekleme:**
   - `META.props` / `META.tables` / `META.flats` döngüsünde `if (hideSet.has(x + ',' + z)) continue;` ile sahneyi geçici temizle.
   - Sahne içi geçici kan, rün, kitap yığını, bira bardağı, AI ekranı veya parıltıyı dinamik `vFlat` / `vBB` / `vGlow` ile ekle.
6. **Dinamik kapılar:** `DYN_DOOR_SET` + `openDoors` kullan; `isGlass` bayrağını koruyup camlı kapıları `uMode = 1` alfa geçişinde çiz.
7. **Karakter kuralları:** Yürüme zıplaması (`bob`) **yasak** (`glide` + 4 yön); oturma yalnız `SEAT_Z`; silah/eşya varsayılan `inhand`; kafa üstü konuşma yazılarında **arka plan kutusu yok** (`strokeText` + kişiye özel renk).
8. **Ses denetimi:** Yeni veya güncellenen her film için `python3 tools/audio_audit.py <film.html>` çalıştırıp `clips=0` ve `peak <= -1 dBFS` doğrula; [ses-test.html](ses-test.html) ile efektleri dinle.
