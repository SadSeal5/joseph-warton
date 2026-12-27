"""Kadro: filmler arasında tekrar kullanılan oyuncu karakterleri (4 yön, tek kare).
Kullanıcının oyundaki ekran görüntülerinden piksel piksel eşleştirildi; giysiler oyunun kendi ikonlarıdır.
Bir çıkarıcıda:  from kadro import KADRO  ->  who('nova', KADRO['nova'])   (extract_kahve.py :: who)
Önizleme:        python3 tools/kadro.py <PsychonautStationMy klasörü> onizleme.png   (kaynağa hiçbir şey yazmaz)"""
import base64, io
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

# Beyaz üniforması bu depoda olmayan bir giysi: önden görünüş kullanıcının ekran görüntüsünden piksel piksel alındı,
# öbür yönler aynı parçalardan (yer boyu saç, omuzdan çapraz mor çanta, ters göz bandı, siyah bere) kurulur
_MOR_ON = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAE+ElEQVR42uWXf0zUZRzHX98vdxyK/DJUAoHuLlATUZeYpJY408lCbGlSZqZY5mZ/WMaU5ZZL7ddcbVmsllrgLxrNsZw1I00Th3jL44YLT+8ufp8Kgggdx/fu+/QH3QmthDhqaz3bs+/3+X7fz/N5P8/n836ezwP/9yINpZNerxe+d5fLBYDT6ZT+FQIGg0HodDoAhOjl4Xa76e7uprm5WfrHCERGRomxY8cQFBSEoih0dnaiqmo/TE9PD+3t7X+LhGawwJAQHYqioCgKLpeLBOcUvHg41/AJt1paWDLtDWQ0hDBSyEAZJYMiIg+WgNH5AC6XC5fLRa3pDBI9yChMmf84M5bk4MWF4FegG5keFpItho1AFtlCg8ok52TOH9rPwvEvIqNQ2fklVqsVRVEoOZmPQhdu2tEhOEGpNCwuWEaWUPEi40GHzJWKcqCHHxo+p66yCneDFafVxpod7zESLVpkdMMVA0+xSKi48aAwAhkPbt7OL2PbrgUAxCQbAbhSUU7ISQ+gQQKC8Q6awF+6IEmKF0F4KeGEFEUwQXgJjbyPrtARrMs/jdNq89d1+adpCw1iZfEWNKh00cFqFolhk+EyHhYAkdGptHpus3j3EqzVl9n3xR7Wrt5IcsoEpk+biFEfzzffVXB0xQ4ASjg34PhBAwFymCXqQ0NIiJgMwA7TNiQZwqKiuTd6PNNnzeDHl87i/MrOmMxYSp4+iE1qZ7SiUE3D9oCDcP7eTRgNsegT4yg7daF3K06Mw2a/wIpnsyl4pJAn5qRy9KyFi+Ya8ivzcNQ2YrM3cSR3xfDI0GfcYjLjqG0EYEFGWj/jK48txWIyU3bqAvrEuMCDEGDPx4XCaIj1GwWw2Ztw1DaSY9jM+PAwv3GbvcmPcdQ2YjTE8uneYhEQgeqLFr/RqtxdiILjAGzNeJ+UUD3fNvca9xVRcJyq3F1+MhaTOXAX2OxNWExmtKhIGzL5LLeYlFA91V0OZm6Y4MdZTGakDZloUbGYzP1WZMgyrDl+VOhTJ7Mz7RCjNiVQknfMb/ytU5uw2ZswGmL9RAHmRbjQjR5HTLIRp9VG4vzF0pBV4G67zs60KtJS9UQ8NJGa0EtUdzlIjR7L4eUHmflOBoeXHwSg1XObezRhGF6JJmnWOG61tOC+eS2wFXhyTrpYvvF1an6+zI3CUqTMDJ5fm83oqAgAiopKWbUqG4Cbbbew/9IEhUd48IUs2ltaeXffAYrPlEsB7YRnTp8XlY8+A8D3i9LZvGV9v/jwucDXbs3dihaJzdgCywdmS+FCJ2tFxflLgBctaj9f3y1YfdjDJA9dhuWiQ3pTjWFU3nZGIhB4MRri+5HwyawvKQ0qAi8fkCDacAcmwzzqJYEHgQctXtLnzcViMvtlNqmg0D9zi8lM+ry5aPH6q8DDR8SJIavgQ2KEhjuJZ/L9cSx+7DVsjnqKD5SShIq1+jKr1+Vg1Mdjc9TzUx/8egbOku9K4GXu5Pr7GSesV3u3ZN8z+Hdjfb8Ho7KGa4POjAc8DYsYIwCek2/yaoXpD53vzNZ6tZGLFSZ2y60Uqb19VnFDCmgf6FumJWUJgA5nHeExCXQ467DfrpIMYVOFrx0ekwCA+crX0rCchv7bUNhUoU/RoE/RcL2rjg5nHbOXpvbKdWkqHc46rnfV4cMYwqaKwRIYFNNRctSfDtiptkl3+/efuB3/BuMqNf57zNrNAAAAAElFTkSuQmCC'
def _mor(d):
    if d == 's': return Image.open(io.BytesIO(base64.b64decode(_MOR_ON))).convert('RGBA'), None
    ten = '#ffe0d1'; o = wear(body(d, ten, '#161616'), d, [(JUMP, 'jumpsuit', '#d2d4da'), (FEET, 'sneakers_back', '#33264e'), (FEET, 'sneakers_front', '#5a5a60')], ten)
    a = G(JUMP, 'jumpsuit', d).load()
    for x in range(32):                                     # beldeki ince mor kuşak
        if a[x, 19][3] > 200 and 11 <= x <= 20: o.putpixel((x, 19), (86, 14, 98, 255))
    wear(o, d, [(C + 'back/backpack.dmi', 'satchel-science')])
    if d != 'n': o.alpha_composite(G(EYE, 'eyepatch_flipped', d))
    h = _gecisli('floorlength_bedhead', d, '#3d0068', '#d00018', 'long_fade_up'); b = new(); b.alpha_composite(tint(G('icons/obj/clothing/head/beret.dmi', 'beret_worn', d), '#2c2c2c'), (0, 1)); m = b.load()
    for x in range(32):                                     # bere saçı bastırır: üstünden tel çıkmaz
        ust = next((y for y in range(32) if m[x, y][3]), 6)
        for y in range(ust): h.putpixel((x, y), (0, 0, 0, 0))
    o.alpha_composite(h); o.alpha_composite(b); return o, None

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
    'mor': _mor,                                            # adı henüz verilmedi: mor-kızıl yer boyu saçlı, siyah bereli, göz bantlı, beyaz üniformalı
    'bereli': _bereli,                                      # adı henüz verilmedi: bereli, askılı, üstü çıplak
}
KADRO_AD = {'nova': 'Nova Starlight', 'mahsul': 'Mahsul Paşa', 'caprisun': 'Caprisun CB', 'del': 'Del Amination', 'mely': 'Mely Canny', 'pembe': '?', 'sigara': '?', 'bereli': '?', 'mor': '?'}

if __name__ == '__main__' and len(sys.argv) > 2:
    from PIL import ImageDraw
    W = Image.new('RGB', (4 * 200 + 20, len(KADRO) * 216 + 10), (70, 74, 80)); dr = ImageDraw.Draw(W)
    for j, (k, f) in enumerate(KADRO.items()):
        dr.text((10, j * 216 + 4), f'{k}: {KADRO_AD[k]}', fill='white')
        for i, d in enumerate('sewn'):
            im = f(d)[0].resize((192, 192), 0); W.paste(im, (10 + i * 200, j * 216 + 18), im)
    W.save(sys.argv[2])
