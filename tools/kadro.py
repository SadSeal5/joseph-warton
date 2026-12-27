"""Kadro: filmler arasında tekrar kullanılan oyuncu karakterleri (4 yön, tek kare).
Kullanıcının oyundaki ekran görüntülerinden piksel piksel eşleştirildi; giysiler oyunun kendi ikonlarıdır.
Bir çıkarıcıda:  from kadro import KADRO  ->  who('nova', KADRO['nova'])   (extract_kahve.py :: who)
Önizleme:        python3 tools/kadro.py <PsychonautStationMy klasörü> onizleme.png   (kaynağa hiçbir şey yazmaz)"""
from extract_joseph import *

_ENG = C + 'under/engineering.dmi'; _CAT = HU + 'cat_features.dmi'; _HUT = C + 'head/utility.dmi'; _FACE = HU + 'human_face.dmi'
_HAND = C + 'hands.dmi'; _BELT = C + 'belt.dmi'; _EAR = C + 'ears.dmi'; _NECK = C + 'neck.dmi'; _ETH = HU + 'species/ethereal/bodyparts.dmi'

def kulak(o, d, tur, renk):                                 # kedi kulağı: dışı saç renginde, içi oyunun pembesi
    if d == 'n': o.alpha_composite(tint(G(_CAT, f'm_ears_{tur}_BEHIND', d), renk) if f'm_ears_{tur}_BEHIND' in dmi(os.path.join(R, _CAT)).states else new())
    o.alpha_composite(tint(G(_CAT, f'm_ears_{tur}_FRONT', d), renk)); o.alpha_composite(G(_CAT, f'm_earsinner_{tur}_FRONT', d))
def giyin(ten, goz, kat, sac=None, sakal=None, gozluk=None, sapka=None, kulaklar=None):
    def f(d):
        o = wear(body(d, ten, goz), d, kat, ten)
        if gozluk and d != 'n': o.alpha_composite(G(EYE, gozluk, d))
        if sakal and d != 'n': o.alpha_composite(tint(G(_FACE, 'facial_' + sakal[0], d), sakal[1]))
        if sac: o.alpha_composite(tint(G(_FACE, 'hair_' + sac[0], d), sac[1]))
        if sapka: o.alpha_composite(G(*sapka, d))
        if kulaklar: kulak(o, d, *kulaklar)
        return o, None
    return f
def _nova(d):
    o = giyin('#ffe0d1', '#abff30', [(_ENG, 'engine_skirt'), (FEET, 'magboots0'), (_HAND, 'yellow'), (_BELT, 'utility'), (C + 'back/backpack.dmi', 'satchel-engineering'), (_EAR, 'eng_headset')],
              sac=('spikyponytail', '#ff0000'), gozluk='trayson-meson', sapka=(_HUT, 'hardhat1_yellow'), kulaklar=('fold', '#ff0000'))(d)[0]
    if d == 's':                                            # gözlüğün üstünden parlayan yeşil gözler
        for x in NOVA_GOZ: o.putpixel(x, (171, 255, 48, 255))
    return o, None
NOVA_GOZ = ((14, 6), (15, 6), (16, 6))
def _caprisun(d):                                           # sönmüş bir ethereal: ten #ffb3b3, saç yarı saydam (hair_alpha 140)
    o = new()
    for p in ('chest', 'head', 'l_leg', 'r_leg', 'l_arm', 'r_arm', 'l_hand', 'r_hand'): o.alpha_composite(tint(G(_ETH, 'ethereal_' + p, d), '#ffb3b3'))
    if d != 'n':
        for e in ('eyes_l', 'eyes_r'): o.alpha_composite(tint(G(HU + 'human_eyes.dmi', e, d), '#ffffff'))
    wear(o, d, SCARF)
    s = tint(G(_FACE, 'hair_bedhead', d), '#ab9571'); s.putalpha(s.getchannel('A').point(lambda a: a * 140 // 255)); o.alpha_composite(s)
    if d != 'n':                                            # gözler saçın altından da parlar
        for e in ('eyes_l', 'eyes_r'): o.alpha_composite(tint(G(HU + 'human_eyes.dmi', e, d), '#ffffff'))
    return o, None
def _gecisli(sac, d, ust, alt, tur='fadeup'):               # oyundaki saç geçişi: üst renk + alttan yukarı ikinci renk
    h = G(_FACE, 'hair_' + sac, d); o = tint(h, ust); g = G(HU + 'species/hair_gradients.dmi', tur, d); k = tint(h, alt)
    k.putalpha(ImageChops.multiply(h.getchannel('A'), g.getchannel('A'))); o.alpha_composite(k); return o
def _pembe(d):
    o = wear(body(d, '#ffdeb3', '#6a0060'), d, [(C + 'under/suits.dmi', 'lawyer_black_skirt'), (C + 'underwear.dmi', 'fishnet_thigh'), (FEET, 'workboots_black')], '#ffdeb3')
    j = G(_JAK, 'letterman_n', d); q = j.load()             # kolej ceketi: gövdesi siyah, kolları gri-beyaz
    for y in range(32):
        for x in range(32):
            r, g, b, a = q[x, y]
            if a and max(r, g, b) - min(r, g, b) > 24: v = int(min(r, g, b) * .5 + 18); q[x, y] = (v, v, v + 3, a)
    o.alpha_composite(j); wear(o, d, [(C + 'back/backpack.dmi', 'backpack'), (_EAR, 'med_headset')])
    o.alpha_composite(_gecisli('long_bedhead', d, '#ffeefc', '#ff7cff')); return o, None
_JAK = C + 'suits/jacket.dmi'
def _sakalli(d):
    o = giyin('#f5d6be', '#161616', [(C + 'under/suits.dmi', 'waiter'), (FEET, 'sneakers_back', '#8a1022'), (FEET, 'sneakers_front', '#a81a2c'), (_HAND, 'red', '#a02030'), (LC, 'labcoat'), (_BELT, 'fannypack_green'), (C + 'back/backpack.dmi', 'backpack')],
              sac=('bedhead', '#1c1814'), sakal=('selleck', '#1c1814'), gozluk='sun', sapka=(HAT, 'mimesoft'))(d)[0]
    if d != 'n': o.alpha_composite(G(C + 'mask.dmi', 'cigon', d))
    return o, None
def bere(d, renk='#15404c'):                                # oyunda insan beresi yok (yalnız corgi'de var): aynı ölçüde çizilir
    o = new(); r = rgb(renk); x0 = {'s': 9, 'n': 9, 'e': 9, 'w': 9}[d]
    for y, (a, b) in enumerate(((5, 9), (3, 11), (2, 12), (1, 12), (2, 11))):
        for x in range(a, b + 1):
            X = x if d in 'sw' else 14 - x; v = 1.3 if y < 2 and 3 < x < 9 else .62 if y == 4 or x in (a, b) else .95
            o.putpixel((x0 + X, 1 + y), tuple(min(255, int(c * v)) for c in r) + (255,))
    o.putpixel((x0 + (6 if d in 'sw' else 8), 0), tuple(int(c * .7) for c in r) + (255,)); return o
def _bereli(d):
    o = giyin('#f2ccb0', '#161616', [(C + 'under/shorts_pants_shirts.dmi', 'jeans', '#d4e4de'), (FEET, 'sneakers_back', '#a01c2c'), (FEET, 'sneakers_front'), (_HAND, 'red', '#a02030'), (_BELT, 'fannypack_cyan'), (C + 'suits/utility.dmi', 'suspenders', '#24404e'), (_EAR, 'srv_headset')],
              sac=('buzzcut', '#1c1814'))(d)[0]
    if d != 'n': o.alpha_composite(tint(G(EYE, 'cold', d), '#8cf0c8'))
    o.alpha_composite(bere(d)); return o, None

KADRO = {
    'nova': _nova,                                          # Mühendis Nova Starlight
    'mahsul': giyin('#ffe0d1', '#00ccff', [(C + 'under/medical.dmi', 'paramedic_skirt'), (FEET, 'cowboy_brown'), (_EAR, 'med_headset'), (LC, 'labcoat_paramedic'), (_BELT, 'chembag'), (_NECK, 'camera')],
                    sac=('shortbangs2', '#3a2e22'), kulaklar=('cat', '#3a2e22')),      # Paramedik Mahsul Paşa
    'caprisun': _caprisun,                                  # Caprisun CB: atkısı ölü bir Joseph'ten çalıntı
    'del': giyin('#e7b59a', '#161616', [(_ENG, 'engine'), (FEET, 'workboots'), (_HAND, 'yellow'), (_BELT, 'utility'), (_EAR, 'eng_headset'), (C + 'back/backpack.dmi', 'satchel-leather'), *SCARF],
                 sac=('parted', '#c8c8b4'), sakal=('watson', '#7a7a22'), sapka=(_HUT, 'hardhat0_yellow')),   # Del Amination: atkısı ölü bir Joseph'ten çalıntı
    'mely': giyin('#ffe0d1', '#161616', [(C + 'under/civilian.dmi', 'janitor_skirt'), (C + 'underwear.dmi', 'white_thigh'), (FEET, 'sneakers_back', '#26282c'), (FEET, 'sneakers_front')],
                  sac=('drillhairextended', '#ff9900'), kulaklar=('cat', '#ff9900')),   # Hademe Mely Canny
    'pembe': _pembe,                                        # adı henüz verilmedi: pembe saçlı, siyah etekli
    'sigara': _sakalli,                                     # adı henüz verilmedi: beyaz şapkalı, sigaralı, önlüklü
    'bereli': _bereli,                                      # adı henüz verilmedi: bereli, askılı, üstü çıplak
}
KADRO_AD = {'nova': 'Nova Starlight', 'mahsul': 'Mahsul Paşa', 'caprisun': 'Caprisun CB', 'del': 'Del Amination', 'mely': 'Mely Canny', 'pembe': '?', 'sigara': '?', 'bereli': '?'}

if __name__ == '__main__' and len(sys.argv) > 2:
    from PIL import ImageDraw
    W = Image.new('RGB', (4 * 200 + 20, len(KADRO) * 216 + 10), (70, 74, 80)); dr = ImageDraw.Draw(W)
    for j, (k, f) in enumerate(KADRO.items()):
        dr.text((10, j * 216 + 4), f'{k}: {KADRO_AD[k]}', fill='white')
        for i, d in enumerate('sewn'):
            im = f(d)[0].resize((192, 192), 0); W.paste(im, (10 + i * 200, j * 216 + 18), im)
    W.save(sys.argv[2])
