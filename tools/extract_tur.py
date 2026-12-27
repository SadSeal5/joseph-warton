"""Üçleme (Asistanın Turu, Aynı Beş Dakika, Mekik Çağrıldı): sprite ve sesleri PsychonautStationMy'dan okur, src/tur/assets.js üretir. Kadro: tools/kadro.py
Kullanım: python3 tools/extract_tur.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
from kadro import KADRO
import math
from PIL import ImageDraw

src = dict(OUT); OUT.clear()                                # extract.put aynı sözlüğe yazar: yalnız bu filmin kullandıkları kalsın
keep = lambda *ns: [OUT.__setitem__(n, src[n]) for n in ns]
MASK = C + 'mask.dmi'; SEC = C + 'under/security.dmi'; MED = C + 'under/medical.dmi'; ENG = C + 'under/engineering.dmi'; RND = C + 'under/rnd.dmi'
CAR = C + 'under/cargo.dmi'; SUIT = C + 'under/suits.dmi'; LAB = C + 'suits/labcoat.dmi'; UTI = C + 'suits/utility.dmi'; HUT = C + 'head/utility.dmi'; ELH = C + 'hands.dmi'

def face(d, style=None, color='#3a2a1c', beard=None):
    def f(o, d):
        if beard and d != 'n': o.alpha_composite(tint(G(HU + 'human_face.dmi', 'facial_' + beard, d), color))
        if style: o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_' + style, d), color))
    return f
def who(name, fn, hat=None, over=None):                     # şapka ayrı katman ({ad}h_{yön})
    for d in 'snew':
        im = fn(d)[0].copy()
        if over: im.alpha_composite(over(d))
        put(f'{name}_{d}0', im)
        if hat: put(f'{name}h_{d}', G(hat[0], hat[1], d))

# ---------------------------------------------------------------- Cemal: tur ilerledikçe üstü başı değişir, kendisi fark etmez
CEM = lambda ek=(): dress([(JUMP, 'jumpsuit', '#9a9ea6'), (FEET, 'sneakers_back', '#3a3c44'), (FEET, 'sneakers_front'), *ek], hr=face(0, 'bedheadv2', '#4a3020'), skin='#e6bea0')
def leke(d, renk, n, sd, y0=6, y1=30):                      # yalnız gövdenin üstüne düşen leke
    m = CEM()(d)[0].getchannel('A'); o = new(); random.seed(sd)
    for _ in range(n):
        x, y, r = random.randint(8, 23), random.randint(y0, y1), random.choice((1, 1, 2)); k = random.choice(renk)
        for a in range(-r, r + 1):
            for b in range(-r, r + 1):
                if (a * a + b * b <= r * r if r > 1 else a >= 0 and b >= 0) and 0 <= x + a < 32 and 0 <= y + b < 32 and m.getpixel((x + a, y + b)) > 200: o.putpixel((x + a, y + b), k)
    return o
IS_ = [(34, 30, 32, 205), (52, 46, 46, 180)]; BL = [(150, 205, 60, 255), (108, 160, 38, 255), (196, 232, 110, 255)]
def ust(*k): return lambda d: stack(*[leke(d, *a) for a in k])
is_, bl = (IS_, 22, 3), (BL, 5, 8, 14, 28)
who('cem', CEM()); who('cemI', CEM(), over=ust(is_)); who('cemB', CEM(), over=ust(is_, bl)); who('cemE', CEM([(ELH, 'yellow')]), over=ust(is_, bl))
who('cemK', CEM(), over=ust(is_))
KUK = (C + 'head/helmet.dmi', 'culthood')
for d in 'snew':
    im = G(*KUK, d).copy(); q = im.load()                    # geriye kaymış kukuleta: yüzün karanlığı silinir, yüz görünür
    for y in range(32):
        for x in range(32):
            if d != 'n' and q[x, y][3] and max(q[x, y][:3]) < 46 and 7 < y < 14: q[x, y] = (0, 0, 0, 0)
    [put(f'{n}h_{d}', im) for n in ('cemK', 'cemB', 'cemE')]

# ---------------------------------------------------------------- kadro
sc = lambda i: (lambda d: src[f'sc{i}_{d}'][0])
who('joe', CAST['joe'], over=sc(0))
for k in ('nova', 'mahsul', 'caprisun', 'del', 'mely'): who(k, KADRO[k])
who('pal', dress([(CIV, 'clown'), (FEET, 'clown')], [(MASK, 'clown')], skin='#f2ccb0'))
who('kar', dress([(CAR, 'cargotech'), (FEET, 'laceups')], hr=face(0, 'crewcut', '#2b201a', 'selleck'), skin='#c98f68'), (HAT, 'cargosoft'))
who('guv', dress([(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec'), (C + 'ears.dmi', 'srv_headset')], hr=face(0, 'buzzcut', '#3a2a1c'), skin='#c98f68'), (HAT, 'secsoft'))
who('kpt', dress([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], hr=face(0, 'gelled', '#8b8b90', 'fullbeard'), skin='#dfa985'), (HAT, 'captain'))
who('hop', dress([(CIV, 'hop'), (FEET, 'laceups')], hr=face(0, 'parted', '#7d3420'), skin='#f5d6be'), (HAT, 'hopcap'))
for i, (sk, hc) in enumerate((('#f2ccb0', '#2b201a'), ('#a86f4a', '#3a2a1c'), ('#e6bea0', '#8a5a2c'), ('#7d4f35', '#2b201a'))):
    who(f'tar{i}', dress([(CIV, 'chaplain'), (FEET, 'laceups'), (C + 'suits/armor.dmi', 'cultrobes')], hr=face(0, 'buzzcut', hc, 'fullbeard' if i == 0 else None), skin=sk), KUK)

UN = [((MED, 'medical'), (LAB, 'labcoat')), ((ENG, 'engine'), (UTI, 'hazard')), ((CAR, 'cargotech'),), ((SEC, 'rsecurity'), (ARM, 'armor_sec')), ((RND, 'science'), (LAB, 'labcoat')), ((JUMP, 'jumpsuit', '#8d9096'),),
      ((CIV, 'hydroponics'), (UTI, 'apron')), ((ENG, 'atmos'),), ((CIV, 'janitor'),), ((MED, 'scrubsgreen'),)]
HA = [(HAT, 'bluesoft'), (HUT, 'hardhat0_yellow'), (HAT, 'cargosoft'), (HAT, 'secsoft'), (HAT, 'purplesoft'), (HAT, 'greysoft'), (HAT, 'greensoft'), (HUT, 'hardhat0_orange'), (HAT, 'mimesoft'), (HAT, 'paramedicsoft')]
SK = ['#f2ccb0', '#a86f4a', '#e6bea0', '#7d4f35', '#f5d6be', '#c98f68', '#dfa985']; HR = ['quiff', 'crewcut', 'bobcut', 'ponytail', 'parted', 'buzzcut', 'curls', 'spikey']; HC = ['#2b201a', '#7d3420', '#d2a655', '#3a2a1c', '#8a5a2c', '#8b8b90', '#a5432a']
FACE = dmi(os.path.join(R, HU + 'human_face.dmi')).states; HR = [h for h in HR if 'hair_' + h in FACE]
for i in range(10): u = UN[i]; who(f'c{i}', dress([u[0], (FEET, 'workboots' if i in (1, 7) else 'laceups'), *u[1:]], hr=face(0, HR[(i * 5) % len(HR)], HC[(i * 3) % 7]), skin=SK[(i * 2) % 7]), HA[i])

# ---------------------------------------------------------------- yaratıklar
CP = 'icons/mob/simple/carp.dmi'; BB = 'icons/mob/nonhuman-player/blob.dmi'
for d in 'snew':
    for i in range(n_frames(CP, 'carp')): put(f'carp_{d}{i}', G(CP, 'carp', d, i))
YES = '#a6d83c'
for i in range(0, 12, 2):
    for n, s in (('amip', 'blob'), ('amipD', 'blob_node'), ('amipK', 'blob_core')):
        im = tint(G(BB, s, 's', i), YES); o = im.copy()
        if s != 'blob': o.alpha_composite(G(BB, s + '_overlay', 's', i))
        put(f'{n}{i // 2}', o)

# ---------------------------------------------------------------- eşyalar ve makineler
keep('bed', 'cam', 'comm', 'bridgeChair'); airlock('kapi', 'public'); airlock('mkapi', 'engineering'); airlock('kkapi', 'command')
def koy(n, f, s, d='s', fr=0, g=None, tr=1):
    try: im = G(f, s, d, fr)
    except Exception as e: print('YOK', n, f, s, repr(e)[:60]); return
    put(n, im, glowing(im) if g else None)
    if tr: trim(n)
VM = O + 'machines/vending.dmi'; im = G(VM, 'tool'); put('otomat', im, ImageChops.multiply(mask(G(VM, 'tool-light-mask'), 170), mask(im))); trim('otomat')
CR = O + 'storage/crates.dmi'
for n, s in (('sandik', 'crate'), ('sandikA', 'crateopen'), ('sandikT', 'wooden'), ('sandikTA', 'woodenopen')): koy(n, CR, s)
RC = O + 'machines/recycling.dmi'
for d in 'snew':
    for i in range(4): koy(f'bant_{d}{i}', RC, 'conveyor1', d, i, tr=0)
    koy(f'bantD_{d}', RC, 'conveyor0', d, tr=0)
koy('salter0', RC, 'switch-off'); koy('salter1', RC, 'switch-fwd')
SMF = O + 'machines/engine/supermatter.dmi'
for i in range(n_frames(SMF, 'sm')): im = G(SMF, 'sm', 's', i); put(f'krs{i}', im, mask(im, 150)); trim(f'krs{i}')
TH = O + 'machines/atmospherics/thermomachine.dmi'
for k in (0, 1): im = tint(G(TH, 'thermo_base' + ('_1' if k else '')), '#7fb8e8'); im.alpha_composite(G(TH, 'temp_meter' + ('_1' if k else ''))); put(f'sogut{k}', im, glowing(im) if k else None); trim(f'sogut{k}')
AN = O + 'antags/cult/structures.dmi'; koy('sunak', AN, 'altar'); koy('direk', AN, 'pylon', g=1)
RU = O + 'antags/cult/rune.dmi'; o = new(96, 96)
for i in range(8): r = tint(G(RU, str(1 + i % 7)), '#ff2a2a'); o.alpha_composite(r, (32 + int(30 * math.sin(i * .785)), 32 - int(30 * math.cos(i * .785))))
r = tint(G(RU, 'main1'), '#ff3a2a').resize((64, 64), 0); o.alpha_composite(r, (16, 16)); put('run', o, o.getchannel('A').point(lambda a: a * 2 // 3))
CN = O + 'candle.dmi'
for i in range(0, 11, 2): im = G(CN, 'candle1_lit', 's', i); put(f'mum{i // 2}', im, glowing(im)); trim(f'mum{i // 2}')
koy('mumS', CN, 'candle1')
LT = O + 'lighting.dmi'
koy('it_ampul', LT, 'ltube', tr=0); koy('it_ampulY', LT, 'ltube-burned', tr=0)
KT = G(LT, 'tube').getbbox()                                # duvardaki uzun lamba: bütün hâller aynı kutudan kesilir
for n, s in (('duyB', 'tube-empty'), ('duyY', 'tube-burned'), ('duyK', 'tube')): put(n, G(LT, s).crop(KT))
im = G(LT, 'tube').crop(KT); bos = G(LT, 'tube-empty').crop(KT); q = im.load(); cam = Image.new('L', im.size, 0)
for x in range(im.width):
    for y in range(im.height):
        if q[x, y][3] and not bos.getpixel((x, y))[3]: k = max(q[x, y][:3]); q[x, y] = (255, min(255, 150 + k), min(255, 105 + k), 255); cam.putpixel((x, y), 255)
put('duyA', im, cam)
koy('it_eldiven', O + 'clothing/gloves.dmi', 'yellow', tr=0)
HV = O + 'service/hydroponics/harvest.dmi'; koy('it_muz', HV, 'banana', tr=0); koy('it_kabuk', HV, 'banana_peel', tr=0); koy('it_pasta', O + 'food/piecake.dmi', 'clowncake', tr=0)
koy('it_seker', O + 'food/food.dmi', 'candy', tr=0); BU = O + 'service/bureaucracy.dmi'; koy('it_kagit', BU, 'paper_words', tr=0); koy('it_fis', BU, 'ticket', tr=0)
im = G(BU, 'clipboard').copy(); [im.alpha_composite(G(BU, s)) for s in ('paper', 'paper_words', 'clipboard_over')]; put('it_defter', im)
koy('it_kahve', O + 'drinks/coffee.dmi', 'coffee_full', tr=0); koy('it_paspas', O + 'service/janitor.dmi', 'mop', tr=0); koy('it_cop', O + 'weapons/baton.dmi', 'stunbaton_active', g=1, tr=0)
koy('it_anahtar', O + 'tools.dmi', 'wrench', tr=0); koy('it_olcer', O + 'devices/scanner.dmi', 'health', tr=0)
PD = O + 'devices/modular_pda.dmi'; im = G(PD, 'pda').copy(); q = im.load(); [q.__setitem__((x, y), (92, 214, 120, 255) if (x + y) % 5 else (180, 255, 190, 255)) for x in range(32) for y in range(32) if not q[x, y][3] and any(q[a, y][3] for a in range(x)) and any(q[a, y][3] for a in range(x, 32)) and any(q[x, b][3] for b in range(y)) and any(q[x, b][3] for b in range(y, 32))]; put('it_pda', im, glowing(im))
koy('tabure', O + 'chairs.dmi', 'stool'); koy('sandalye', O + 'chairs.dmi', 'chair')
AI = 'icons/mob/silicon/ai.dmi'
for i in range(0, 15, 3): im = G(AI, 'ai', 's', i); put(f'ai{i // 3}', im, glowing(im)); trim(f'ai{i // 3}')
koy('aiO', AI, 'ai_dead' if 'ai_dead' in dmi(os.path.join(R, AI)).states else 'ai-empty')
def ciz(w, h, f): o = new(w, h); f(ImageDraw.Draw(o)); return o
def priz(d): d.rectangle([1, 1, 14, 12], fill='#c9ccd2', outline='#3a3c44'); d.rectangle([4, 4, 5, 8], fill='#22242a'); d.rectangle([9, 4, 10, 8], fill='#22242a'); d.rectangle([2, 14, 13, 17], fill='#d8b020', outline='#3a3c44'); d.line([4, 14, 6, 17], fill='#22242a'); d.line([9, 14, 11, 17], fill='#22242a')
put('priz', ciz(16, 19, priz))
def fis(d): d.rectangle([3, 0, 4, 3], fill='#d8dade'); d.rectangle([8, 0, 9, 3], fill='#d8dade'); d.rectangle([1, 4, 11, 9], fill='#22242a', outline='#0c0c10'); d.rectangle([4, 10, 8, 13], fill='#22242a')
put('fis', ciz(13, 14, fis))
WMF = O + 'machines/wallmounts.dmi'
for n, a in (('anh1', 'on'), ('anh0', 'off')): im = G(WMF, 'light-' + a); put(n, im, G(WMF, 'light-emissive-' + a).getchannel('A')); trim(n)
im = G(BU, 'ticketmachine'); put('biletM', im, glowing(im)); trim('biletM')   # HoP kuyruğundaki bilet makinesi
# son sahnede uzayda sürüklenen istasyon parçaları: oyunun duvar, zemin ve ateş kareleri
FI = 'icons/effects/fire.dmi'                              # nesne ateşi (onfire.dmi insanlar içindir)
WL = 'icons/turf/walls/reinforced_wall.dmi'; FL = 'icons/turf/floors.dmi'
wst = [s for s in dmi(os.path.join(R, WL)).states if s.endswith('-0')] if os.path.exists(os.path.join(R, WL)) else []
for k, (w, h, sd) in enumerate(((4, 3, 2), (3, 2, 5), (5, 3, 9), (2, 2, 4))):
    o = new(w * 32, h * 32); random.seed(sd)
    for y in range(h):
        for x in range(w):
            if random.random() < .16: continue
            o.paste(G(FL, random.choice(('floor', 'darkfull', 'plating')) if y else 'floor'), (x * 32, y * 32))
            if y == 0 and wst: o.alpha_composite(G(WL, wst[0]), (x * 32, 0))
    q = o.load()                                            # kenarlar kopuk
    for y in range(h * 32):
        for x in range(w * 32):
            e = min(x, y, w * 32 - 1 - x, h * 32 - 1 - y)
            if e < 9 and hash((x // 3, y // 3, sd)) % 10 > e: q[x, y] = (0, 0, 0, 0)
    put(f'enkaz{k}', o)
    # ateş enkazın dolu karelerinin üstünde yanar; aynı boyda ayrı katman olduğu için parçayla birlikte döner
    yer = [(x * 32 + random.randint(1, 15), y * 32 + random.randint(8, 24)) for y in range(h) for x in range(w) if o.getpixel((x * 32 + 16, y * 32 + 20))[3]]; random.shuffle(yer); nf = n_frames(FI, 'fire')
    for i in range(4):
        a = new(w * 32, h * 32 + 16)
        for j, (x, y) in enumerate(sorted(yer[:max(2, len(yer) * 2 // 3)], key=lambda q: q[1])):
            f = G(FI, 'fire', 's', (i * max(1, nf // 4) + j) % nf); f = f.crop(f.getbbox()); a.alpha_composite(f, (x, max(0, y + 16 - f.height)))
        put(f'yangin{k}_{i}', a, a.getchannel('A'))
DB = O + 'debris.dmi'; [koy(f'kirik{i}', DB, s) for i, s in enumerate(('medium', 'small', 'large', 'rubble'))]
FXD = 'icons/effects/effects.dmi'
for st, n in (('sparks', 8), ('splash', n_frames(FXD, 'splash')), ('smoke', 4), ('punch', n_frames(FXD, 'punch')), ('slash', n_frames(FXD, 'slash'))):
    for i in range(n): im = G(FXD, st, 's', i); put(f'fx_{st}{i}', im, im.getchannel('A').point(lambda a: int(a * .8)) if st != 'smoke' else None)
# ================================================================ üçlemenin devamı: Aynı Beş Dakika, Mekik Çağrıldı
for k_ in ('pembe', 'sigara', 'bereli'): who(k_, KADRO[k_])
def sicra(baz, renk, n, sd, y0=6, y1=30):                   # verilen karakterin gövdesine sıçrayan sos / amip
    def f(d):
        m = baz(d)[0].getchannel('A'); o = new(); random.seed(sd + 'snew'.index(d))
        for _ in range(n):
            x, y, r = random.randint(8, 23), random.randint(y0, y1), random.choice((1, 1, 2)); c = random.choice(renk)
            for a in range(-r, r + 1):
                for b in range(-r, r + 1):
                    if a * a + b * b <= r * r and 0 <= x + a < 32 and 0 <= y + b < 32 and m.getpixel((x + a, y + b)) > 200: o.putpixel((x + a, y + b), c)
        return o
    return f
PAL = dress([(CIV, 'clown'), (FEET, 'clown')], [(MASK, 'clown')], skin='#f2ccb0')
CIL = [(168, 14, 26, 255), (204, 30, 38, 255), (120, 8, 18, 255)]
who('palK', PAL, over=sicra(PAL, CIL, 34, 4, 3)); who('mahB', KADRO['mahsul'], over=sicra(KADRO['mahsul'], BL, 16, 7)); who('capB', KADRO['caprisun'], over=sicra(KADRO['caprisun'], BL, 12, 11))
who('novaI', KADRO['nova'], over=sicra(KADRO['nova'], IS_, 14, 3)); who('delI', KADRO['del'], over=sicra(KADRO['del'], IS_, 14, 5))
[put(f'parti_{d}', G(C + 'head/costume.dmi', 'party_hat', d)) for d in 'snew']
koy('torba', O + 'medical/bodybag.dmi', 'bodybag'); BB = O + 'medical/bodybag.dmi'; tb = G(BB, 'bodybag').copy(); tb.alpha_composite(G(BB, 'bodybag_open')); put('torbaA', tb); trim('torbaA');   # açık ağız bir kaplamadır, kapalı torbanın üstüne biner
koy('it_torba', O + 'medical/bodybag.dmi', 'bodybag_folded', tr=0)
KT_ = O + 'service/kitchen.dmi'; koy('it_bicak', KT_, 'knife', tr=0)
im = G(KT_, 'knife').copy(); kn = im.load()
for x in range(32):
    for y in range(32):
        r, g, b, a = kn[x, y]
        if a and min(r, g, b) > 120 and (x * 3 + y * 5) % 7 < 5: kn[x, y] = (178 + (x + y) % 3 * 14, 20, 30, a)
put('it_bicakK', im)
koy('it_sos', O + 'food/containers.dmi', 'ketchup', tr=0); koy('it_kasik', O + 'medical/defib.dmi', 'defibpaddles1', tr=0); koy('sok', O + 'medical/defib.dmi', 'defibunit'); koy('it_kelep', O + 'weapons/restraints.dmi', 'handcuff', tr=0)
BLN = O + 'toys/balloons.dmi'; [koy(f'balon{i}', BLN, 'balloon_' + c) for i, c in enumerate(('red', 'green', 'blue', 'yellow', 'purple', 'orange'))]
[koy(f'hediye{i}', O + 'holiday/christmas.dmi', f'gift{i}') for i in (1, 2, 3)]; koy('it_duduk', O + 'clothing/masks.dmi', 'party_horn', tr=0)
JN = O + 'service/janitor.dmi'; kv = G(JN, 'mopbucket').copy(); kv.alpha_composite(G(JN, 'mopbucket_water')); put('kova', kv); trim('kova'); koy('levha', O + 'clothing/suits/utility.dmi', 'caution')
CN = O + 'pipes_n_cables/canisters.dmi'
tk = ImageChops.multiply(tint(G(CN, 'base'), '#3f8ff0'), G(CN, 'multi_shader')); tk.putalpha(G(CN, 'base').getchannel('A'))
for k in ('outline', 'double_stripe', 'can-3', 'lights'): tk.alpha_composite(G(CN, k))
put('it_tank', tk); koy('mkoltukS', O + 'chairs.dmi', 'shuttle_chair', tr=0); koy('mkoltukN', O + 'chairs.dmi', 'shuttle_chair', 'n', tr=0); koy('mkoltukO', O + 'chairs.dmi', 'shuttle_chair_down_front', tr=0); koy('ofis', O + 'chairs.dmi', 'officechair_white')
def flama(d):                                               # doğum günü yazısı: ip, flamalar ve pano
    R5 = ['#ff5a50', '#ffd86b', '#7fe07f', '#6fd8ff', '#ff7ad0']
    d.line([0, 2, 191, 2], fill='#e8e4d8')
    for i in range(24): d.polygon([(i * 8 + 1, 3), (i * 8 + 7, 3), (i * 8 + 4, 9)], fill=R5[i % 5])
    d.rectangle([4, 11, 187, 31], fill='#f4ecd8', outline='#8a5a2c')
from PIL import ImageFont
fl = ciz(192, 33, flama); dr_ = ImageDraw.Draw(fl); dr_.fontmode = '1'
FNT = next(f for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', '/usr/share/fonts/truetype/freefont/FreeSansBold.ttf') if os.path.exists(f))
dr_.text((96, 21), 'İYİ Kİ DOĞDUN KAPTAN', font=ImageFont.truetype(FNT, 13), fill='#c0202c', anchor='mm'); put('flama', fl)
def dugme(d): d.rectangle([0, 0, 25, 13], fill='#3a3c44', outline='#15161c'); d.rectangle([2, 2, 23, 11], fill='#c8a020'); d.rectangle([5, 3, 20, 10], fill='#b01820', outline='#5a0810'); d.rectangle([7, 4, 18, 6], fill='#ff5a50')
im = ciz(26, 14, dugme); put('dugme', im, mask(im, 90))
for n, yan in (('odaA', 1), ('odaK', 0)):                   # Cemal'in odası, mekiğin penceresinden: uzayda tek başına
    o = new(160, 112)
    for x in range(5):
        for y in range(2):
            if (x, y) in ((0, 1),): continue
            o.paste(G(FL, 'wood' if y else 'floor'), (x * 32, 48 + y * 32))
        o.paste(Image.new('RGBA', (32, 40), (96, 100, 112, 255) if x % 2 else (90, 94, 106, 255)), (x * 32, 8)); ImageDraw.Draw(o).rectangle([x * 32, 8, x * 32 + 31, 13], fill='#6c7080')
    L_ = OUT['duyA' if yan else 'duyK'][0]; o.alpha_composite(L_, (66, 24)); o.alpha_composite(OUT['bed'][0], (4, 52))
    o.alpha_composite(OUT['cemE_s0'][0], (62, 50)); o.alpha_composite(OUT['cemEh_s'][0], (62, 50)); o.alpha_composite(OUT['joe_s0'][0], (94, 52)); o.alpha_composite(OUT['it_kabuk'][0].resize((20, 20), 0), (118, 88))
    if not yan: o = tint(o, '#4a4e66') if False else Image.blend(o, Image.composite(Image.new('RGBA', o.size, (10, 12, 22, 255)), o, o.getchannel('A')), .74); 
    put(n, o, mask(o, 120) if yan else None)

put('px', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))
blob, halo = new(), new(); b, h = blob.load(), halo.load()
for y in range(32):
    for x in range(32):
        r = math.hypot((x - 15.5) / 14, (y - 15.5) / 14); r2 = math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5)
        if r < 1: b[x, y] = (10, 10, 18, int((1 - r * r) * 180))
        if r2 < 1: h[x, y] = (255, 255, 255, int((1 - r2) ** 2 * 255))
put('blob', blob); put('halo', halo, halo.getchannel('A'))

HM = 'mobs/humanoids/human/'
SND = {**{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)},
    'islik': HM + 'whistle/whistle1.ogg', 'gasp': HM + 'gasp/gasp_male1.ogg', 'gasp2': HM + 'gasp/gasp_male2.ogg', 'sig': HM + 'sigh/male_sigh1.ogg', 'ohh': HM + 'sigh/male_sigh2.ogg', 'scream1': HM + 'scream/malescream_1.ogg', 'scream5': HM + 'scream/malescream_5.ogg', 'urk': HM + 'scream/malescream_3.ogg', 'laugh2': HM + 'laugh/manlaugh2.ogg', 'kscream': HM + 'scream/femalescream_1.ogg', 'horul1': HM + 'snore/snore_male1.ogg',
    'honk': 'items/bikehorn.ogg', 'pop': 'effects/pop.ogg', 'bonk': 'effects/bonk.ogg', 'clang': 'effects/clang.ogg', 'hisirti': 'effects/rustle/rustle1.ogg', 'duvar': 'effects/stonedoor_openclose.ogg', 'cam': 'items/handling/materials/glass_drop.ogg', 'cam1': 'effects/glass/glassbr1.ogg', 'cam2': 'effects/glass/glassbr2.ogg',
    'ye': 'items/eatfood.ogg', 'slip': 'misc/slip.ogg', 'fall': 'effects/bodyfall/bodyfall2.ogg', 'slosh': 'effects/slosh.ogg', 'splat': 'effects/splat.ogg', 'sparks': 'effects/sparks/sparks2.ogg', 'flicker': 'effects/light_flicker.ogg', 'doorO': 'machines/airlock/airlock.ogg', 'doorC': 'machines/airlock/airlockclose.ogg', 'amb': 'ambience/general/shipambience.ogg',
    'cup': 'items/handling/tape_drop.ogg', 'creak': 'effects/creak/creak3.ogg', 'beep': 'machines/terminal/terminal_prompt_confirm.ogg', 'bip': 'machines/beep/twobeep_high.ogg', 'red': 'machines/beep/deniedbeep.ogg', 'buzz': 'machines/buzz/buzz-sigh.ogg', 'chime': 'machines/chime.ogg', 'ding': 'machines/ding.ogg', 'para': 'machines/coindrop.ogg', 'vend': 'machines/machine_vend.ogg', 'tslam': 'effects/tableslam.ogg', 'far': 'effects/explosion/explosionfar.ogg', 'expl': 'effects/explosion/explosion1.ogg', 'expl2': 'effects/explosion/explosion_distant.ogg',
    'click': 'machines/click.ogg', 'lever': 'machines/lever/lever_start.ogg', 'radio': 'items/radiostatic.ogg', 'isir': 'items/weapons/bite.ogg', 'cop': 'items/weapons/egloves.ogg', 'yumruk': 'items/weapons/punch1.ogg', 'vur': 'items/weapons/genhit1.ogg', 'sok': 'items/tools/crowbar_prying.ogg', 'sicrat': 'effects/meteorimpact.ogg',
    'nalarm': 'announcer/alarm/nuke_alarm.ogg', 'balarm': 'announcer/alarm/bloblarm.ogg', 'fisN': 'effects/fire_puff.ogg', 'mum': 'items/lighter/cig_snuff.ogg', 'blobA': 'effects/blob/attackblob.ogg', 'blobB': 'effects/blob/blobattack.ogg', 'sm': 'machines/sm/loops/calm.ogg', 'sm2': 'machines/sm/loops/delamming.ogg', 'karanlik': 'announcer/default/poweroff.ogg', 'mekik': 'announcer/default/shuttledock.ogg', 'cagri': 'announcer/default/shuttlecalled.ogg',
    'zip': 'items/zip/zip.ogg', 'unzip': 'items/zip/un_zip.ogg', 'viyk': 'items/toy_squeak/toysqueak1.ogg', 'viyk2': 'items/toy_squeak/toysqueak2.ogg', 'korna': 'items/party_horn.ogg', 'mantar': 'items/champagne_pop.ogg', 'balon': 'items/balloon_pop.ogg', 'jingle': 'effects/jingle.ogg', 'boing': 'effects/boing.ogg', 'kutla': HM + 'laugh/womanlaugh.ogg', 'laugh': HM + 'laugh/manlaugh1.ogg',
    'bicak': 'items/knife/knife_pickup1.ogg', 'cuffs': 'items/handcuff_finish.ogg', 'dsarj': 'machines/defib/defib_charge.ogg', 'dhazir': 'machines/defib/defib_ready.ogg', 'dzap': 'machines/defib/defib_zap.ogg', 'suru': 'effects/tank_treads.ogg', 'gaz': 'effects/gas_hissing.ogg', 'vana': 'effects/valve_opening.ogg', 'jet': 'items/jet_active.ogg', 'hava': 'effects/compressed_air/air_shoot.ogg', 'megafon': 'items/megaphone.ogg',
    'kilit': 'machines/locktoggle.ogg', 'sonar': 'machines/sonar-ping.ogg', 'printer': 'machines/printer.ogg', 'buckle': 'machines/buckle/buckle1.ogg', 'motor': 'machines/engine_alert/engine_alert1.ogg', 'hiper': 'runtime/hyperspace/hyperspace_begin.ogg', 'bigs': 'effects/bigsplash.ogg', 'kahk': 'items/sitcom_laugh/SitcomLaugh1.ogg',
    'korku': 'ambience/holy/ambicha2.ogg', 'uzay': 'ambience/space/ambispace2.ogg', 'ates': 'effects/fireclip3.ogg', 'ic': 'items/drink.ogg', 'agir': 'machines/crate/crate_open.ogg', 'bant': 'machines/piston/piston_raise.ogg', 'phas': 'effects/magic/exit_blood.ogg', 'dagil': 'effects/magic/disintegrate.ogg', 'zap': 'effects/magic/lightningshock.ogg'}

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
snd = {}
for k, f in SND.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('SES YOK', k, f)
os.makedirs(os.path.join(HERE, 'src', 'tur'), exist_ok=True); f = os.path.join(HERE, 'src', 'tur', 'assets.js')
open(f, 'w').write('const TUR_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 130000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.save(sys.argv[2])
