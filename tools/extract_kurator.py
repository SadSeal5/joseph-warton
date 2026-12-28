"""Küratör ve Medbay bölümünün oyun içi sprite ve seslerini PsychonautStationMy'dan okur,
src/kurator/assets.js dosyasını üretir.
Kullanım: python3 tools/extract_kurator.py <PsychonautStationMy klasörü> [onizleme.png]
(Kaynak klasöre hiçbir şey yazmaz.)"""
import sys, os, io, json, base64, math
from PIL import Image, ImageChops, ImageEnhance, ImageDraw

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dmi import dmi

R = sys.argv[1]
PREVIEW = sys.argv[2] if len(sys.argv) > 2 else None

C = 'icons/mob/clothing/'
HU = 'icons/mob/human/'
O = 'icons/obj/'
OUT = {}  # name -> (RGBA image, L glow mask)

rgb = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5))
def has_state(f, s):
    p = os.path.join(R, f)
    return os.path.exists(p) and s in dmi(p).states
def G(f, s, d='s', fr=0):
    D = dmi(os.path.join(R, f))
    if s not in D.states:
        raise KeyError(f"State '{s}' missing in {f}")
    return D.get(s, d, fr)
def tint(im, c):
    r = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, rgb(c))).convert('RGBA')
    r.putalpha(im.getchannel('A'))
    return r
def new(w=32, h=32): return Image.new('RGBA', (w, h))
def put(name, im, glow=None): OUT[name] = (im.convert('RGBA'), (glow or Image.new('L', im.size)).convert('L'))
def mask(im, k=255): return im.getchannel('A').point(lambda a: k if a > 60 else 0)
def glowing(im, min_sat=125, k=230):
    g = Image.new('L', im.size); gp = g.load(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = p[x, y]
            if a > 60 and (max(r, gr, b) - min(r, gr, b) > min_sat and max(r, gr, b) > 180):
                gp[x, y] = k
    return g
def stack(*ls):
    w = max(l.width for l in ls); h = max(l.height for l in ls)
    o = new(w, h)
    for l in ls:
        o.alpha_composite(l, ((w - l.width) // 2, h - l.height))
    return o
def trim(name):
    im, g = OUT[name]; b = im.getbbox()
    if b:
        OUT[name] = (im.crop(b), g.crop(b))

def bare(im, c):
    o = im.copy(); px = o.load(); hi = rgb(c)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a:
                k = .74 + .26 * min(1, max(0, (g - 120) / 110))
                px[x, y] = (int(hi[0] * (k * .5 + .5)), int(hi[1] * k), int(hi[2] * k), a)
    return o

def body(d, skin, eye='#1b1b22'):
    o = new(); b = HU + 'bodyparts_greyscale.dmi'
    for p in ('chest_m', 'head_m', 'l_leg', 'r_leg', 'l_arm', 'r_arm'):
        o.alpha_composite((bare if 'arm' in p else tint)(G(b, 'human_' + p, d), skin))
    for e in ('eyes_l', 'eyes_r'):
        o.alpha_composite(tint(G(HU + 'human_eyes.dmi', e, d), eye))
    return o

def wear(o, d, layers, skin=None):
    if skin and layers and '/under/' in layers[0][0]:
        o = wear(o, d, layers[:1])
        layers = layers[1:]
    if skin:
        for h in ('l_hand', 'r_hand'):
            o.alpha_composite(bare(G(HU + 'bodyparts_greyscale.dmi', 'human_' + h, d), skin))
    for l in layers:
        f, s = l[0], l[1]
        if not has_state(f, s):
            print(f"SKIP missing layer {f}:{s}")
            continue
        im = G(f, s, d)
        o.alpha_composite(tint(im, l[2]) if len(l) > 2 else im)
    return o

def hair_layer(o, d, style, color):
    s = 'hair_' + style
    if has_state(HU + 'human_face.dmi', s):
        o.alpha_composite(tint(G(HU + 'human_face.dmi', s, d), color))

def facial_layer(o, d, style, color):
    s = 'facial_' + style
    if d != 'n' and has_state(HU + 'human_face.dmi', s):
        o.alpha_composite(tint(G(HU + 'human_face.dmi', s, d), color))

def make_char(skin, under, extras, hr=None, facial=None, eyes=(), hats=(), eye_col='#181820'):
    def fn(d):
        o = wear(body(d, skin, eye_col), d, under + extras, skin)
        if eyes and d != 'n':
            wear(o, d, eyes)
        if facial:
            facial_layer(o, d, facial[0], facial[1])
        if hr:
            hair_layer(o, d, hr[0], hr[1])
        if hats:
            wear(o, d, hats)
        return o, None
    return fn

def person(name, fn):
    for d in 'snew':
        im, g = fn(d)
        put(f'{name}_{d}0', im, g)

FEET = C + 'feet.dmi'
HANDS = C + 'hands.dmi'
EYE = C + 'eyes.dmi'
NECK = C + 'neck.dmi'
EARS = C + 'ears.dmi'
HAT = C + 'head/hats.dmi'
U_CIV = C + 'under/civilian.dmi'
U_MED = C + 'under/medical.dmi'
S_LAB = C + 'suits/labcoat.dmi'
S_JAC = C + 'suits/jacket.dmi'

# ---------------------------------------------------------------- karakterler (PsychonautStationMy birebir)
CAST = {
    # Küratör Selim: klasik küratör tulum + tweed ceket + küratör şapkası + yuvarlak gözlük + bıyık
    'kur': make_char(
        skin='#e9c4a6',
        under=[(U_CIV, 'curator'), (FEET, 'laceups')],
        extras=[(S_JAC, 'curator'), (EARS, 'srv_headset')],
        eyes=[(EYE, 'glasses_circle')],
        facial=('handlebar', '#5c402c'),
        hr=('combover', '#5c402c'),
        hats=[(HAT, 'curator')],
    ),
    # Dr. Bora: fikri ortaya atan şakacı doktor (beyaz önlük + stetoskop + hipster gözlük)
    'dok1': make_char(
        skin='#f2ccb0',
        under=[(U_MED, 'medical'), (FEET, 'laceups')],
        extras=[(HANDS, 'latex'), (S_LAB, 'labcoat'), (NECK, 'stethoscope'), (EARS, 'med_headset')],
        eyes=[(EYE, 'glasses_hipster')],
        hr=('quiff', '#2b201a'),
    ),
    # Dr. Defne: "edebiyatçı" doktor (yeşil scrubs + açık önlük + healthhud + at kuyruğu)
    'dok2': make_char(
        skin='#f5d6be',
        under=[(U_MED, 'scrubsgreen'), (FEET, 'laceups')],
        extras=[(HANDS, 'nitrile'), (S_LAB, 'labcoat_t'), (EARS, 'med_headset')],
        eyes=[(EYE, 'healthhud')],
        hr=('ponytail', '#7d3420'),
    ),
    # Dr. Mert: kutu taşıyıcısı (bordo scrubs + stetoskop + bıyık + diken saç)
    'dok3': make_char(
        skin='#dfa985',
        under=[(U_MED, 'scrubswine'), (FEET, 'laceups')],
        extras=[(HANDS, 'latex'), (NECK, 'stethoscope'), (EARS, 'med_headset')],
        facial=('5oclockmoustache', '#3a2a1c'),
        hr=('spikey', '#3a2a1c'),
    ),
    # Dr. Ece: dağ mimarı (mavi scrubs + önlük + ince gözlük + sarı bob kesim)
    'dok4': make_char(
        skin='#fae0cd',
        under=[(U_MED, 'scrubsblue'), (FEET, 'laceups')],
        extras=[(HANDS, 'nitrile'), (S_LAB, 'labcoat'), (EARS, 'med_headset')],
        eyes=[(EYE, 'glasses_thin')],
        hr=('bobcut', '#d2a655'),
    ),
    # Başhekim (CMO): olay yerine girip dağla yüzleşen şef
    'cmo': make_char(
        skin='#e6bea0',
        under=[(U_MED, 'cmo'), (FEET, 'laceups')],
        extras=[(HANDS, 'white'), (S_LAB, 'labcoat_cmo'), (NECK, 'stethoscope'), (EARS, 'com_headset')],
        eyes=[(EYE, 'healthhud')],
        facial=('selleck', '#686870'),
        hr=('parted', '#7f8088'),
    ),
}
U_SEC = C + 'under/security.dmi'
CAST['sec'] = make_char(   # Güvenlik memuru: konvoyu durdurur, "delile" el koyar
    skin='#d9a47e', under=[(U_SEC, 'rsecurity'), (FEET, 'jackboots')],
    extras=[(HANDS, 'black'), (C + 'suits/armor.dmi', 'armor_sec'), (EARS, 'sec_headset')],
    eyes=[(EYE, 'sun')], facial=('selleck', '#2b1c14'), hats=[(HAT, 'secsoft')])
CAST['hasta'] = make_char(  # Kolu kırık hasta
    skin='#f0c8a8', under=[(U_CIV, 'curator'), (FEET, 'laceups')], extras=[], hr=('bedhead', '#8a5a2c'))
for n, fn in CAST.items():
    person(n, fn)

# ---------------------------------------------------------------- kütüphane makineleri & eşyalar
LIB = O + 'service/library.dmi'
for st in ('binder', 'binder1', 'binder2', 'photocopier', 'photocopier1', 'photocopier2', 'scanner', 'bigscanner', 'bigscanner1', 'bigscanner2'):
    if has_state(LIB, st):
        im = G(LIB, st)
        put(st, im, glowing(im, 100, 210))
        trim(st)

# ---------------------------------------------------------------- "Cuckold Hikayesi": sıfırdan çizilmiş 2B piksel kitap
# Oyunun library.dmi kitaplarıyla aynı dil: 12x17 piksel, solda sırt, altta krem sayfa bandı, koyu alt çizgi.
# {k}f0..3 ön kapak, {k}b0..3 arka kapak; sayı kitabın üst kenarının baktığı yön (0 yukarı, 1 sağ, 2 aşağı, 3 sol).
HEART = ['Y.....Y', '.Y...Y.', 'YYY.YYY', 'YYYrYYY', 'YYrYYYY', '.YYrYY.', '..YrY..', '...Y...']   # boynuzlu kırık kalp
AXE = ['YY..Y..', 'YYYYYY.', 'YYYYYY.', 'YYYYY..', 'YY..Y..', '....Y..', '....Y..', '....Y..']       # Suç ve Ceza
BAR = ['YYYYYYY', '.......', 'YYYYY..', '.......', '.......', '...CCCC', '...CrCr', '...CCCC']       # arka kapak yazısı + barkod
CREAM, CREAM2 = '#f0deb4', '#c9a878'
def emblem(rows, ink, dark, quad):
    im = new(7, 8)
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != '.': im.putpixel((x, y), rgb({'Y': ink, 'r': dark, 'C': CREAM}[c]) + (255,))
    return im.rotate(-90 * quad, expand=True)
def book2d(base, light, dark, ink, rows, quad, back=False):
    w, h = (12, 14) if quad % 2 == 0 else (16, 11)
    im = new(w, h + 3); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, w - 1, h - 1], fill=base, outline=dark); d.line([1, 0, w - 2, 0], fill=light); d.line([2, 1, w - 2, 1], fill=light)
    side = (quad + (2 if back else 0)) % 4                                     # sırt: 0 sol, 1 üst, 2 sağ, 3 alt
    if side == 3:                                                              # sırt bize bakıyor
        d.rectangle([0, h, w - 1, h + 1], fill=base); d.line([0, h, w - 1, h], fill=light)
        for x in (2, 3, w - 4, w - 3): d.line([x, h, x, h + 1], fill=ink)
        d.line([6, h + 1, w - 7, h + 1], fill=ink)
    else:
        d.line([0, h, w - 1, h], fill=CREAM); d.line([0, h + 1, w - 1, h + 1], fill=CREAM2)
        if side in (0, 2):
            x = 0 if side == 0 else w - 1; d.line([x, h, x, h + 1], fill=dark); m = 1 if side == 0 else w - 2; d.line([m, 1, m, h - 2], fill=light)
    d.line([0, h + 2, w - 1, h + 2], fill=dark)
    e = emblem(rows, ink, dark, quad); im.alpha_composite(e, ((w - e.width + (1 if quad % 2 == 0 and not back else 0)) // 2, 2 + (h - 3 - e.height) // 2))
    return im
def opened(k, base, light, dark, front):                                        # okuyanın elinde açık kitap: dıştan iki kapak
    im = new(24, 15); d = ImageDraw.Draw(im)
    d.line([2, 0, 10, 0], fill=CREAM); d.line([13, 0, 21, 0], fill=CREAM); d.line([1, 1, 22, 1], fill=CREAM2)
    for x, sp in ((0, BAR), (13, front)):
        d.rectangle([x, 2, x + 10, 14], fill=base, outline=dark); d.line([x + 1, 3, x + 9, 3], fill=light)
        im.alpha_composite(emblem(sp, INK[k], dark, 0), (x + 2, 5))
    d.rectangle([11, 2, 12, 14], fill=dark); d.line([11, 3, 11, 13], fill=light)
    return im
def opened_side(k, base, light, dark):                                          # yandan: sayfalar okuyana bakar
    im = new(8, 15); d = ImageDraw.Draw(im)
    d.rectangle([0, 1, 2, 13], fill=CREAM); d.line([2, 1, 2, 13], fill=CREAM2); d.rectangle([3, 0, 7, 14], fill=base, outline=dark); d.line([4, 1, 6, 1], fill=light)
    d.line([5, 4, 5, 10], fill=INK[k]); return im
INK = {'ck': '#ffcf3a', 'cg': '#a3101a', 'cd': '#e4edf5'}
for k, base, light, dark in (('ck', '#b0141c', '#dc3428', '#560810'), ('cg', '#e2a91c', '#ffe26a', '#7a4806'), ('cd', '#12527c', '#2f82b0', '#072a44')):
    fr = AXE if k == 'cd' else HEART
    for q in range(4):
        for side, im in (('f', book2d(base, light, dark, INK[k], fr, q)), ('b', book2d(base, light, dark, INK[k], BAR, q, True))):
            put(f'{k}{side}{q}', im, glowing(im, 80, 70) if k == 'cg' else None)
    put(f'{k}_open', opened(k, base, light, dark, fr)); put(f'{k}_side', opened_side(k, base, light, dark))
# Testerenin ikiye böldüğü cilt
for n, y0, y1 in (('ck_h0', 0, 8), ('ck_h1', 8, 17)):
    im = OUT['ckf0'][0].crop((0, y0, 12, y1))
    for x in range(12):
        if x % 3 != 1: im.putpixel((x, im.height - 1 if y0 == 0 else 0), rgb(CREAM) + (255,))
    put(n, im)
page = Image.new('RGBA', (8, 10), '#fbf5e4'); d = ImageDraw.Draw(page)
for y in (2, 4, 6, 8): d.line([1, y, 6 - (y * 3) % 4, y], fill='#a89a88')
put('pg', page)

# ---------------------------------------------------------------- gerçek eşya ikonları (ITEMS)
def clipb():
    f = O + 'service/bureaucracy.dmi'; im = G(f, 'clipboard').copy()
    for st in ('paper', 'paper_words', 'clipboard_over'): im.alpha_composite(G(f, st))
    return im
put('it_clip', clipb())
put('it_saw', G(O + 'medical/surgery_tools.dmi', 'saw'))
MD = O + 'medical/'
bag = G(MD + 'bloodpack.dmi', 'bloodpack').copy(); bag.alpha_composite(tint(G(MD + 'reagent_fillings.dmi', 'bloodpack100'), '#c0141c'))
put('it_blood', bag)
for f, st, k in ((O + 'economy.dmi', 'spacecash1000', 'it_cash'),):
    if has_state(f, st): put(k, G(f, st))
    else: print('EŞYA YOK', f, st, [x for x in dmi(os.path.join(R, f)).states][:30] if os.path.exists(os.path.join(R, f)) else 'dosya yok')
put('paper', G(O + 'service/bureaucracy.dmi', 'paper_words')); trim('paper')

# ---------------------------------------------------------------- oyunun kendi vuruş efektleri
FXD = 'icons/effects/effects.dmi'
for st, n in (('slash', 6), ('smash', 3), ('punch', 5), ('kick', 4), ('sparks', 8), ('smoke', 4), ('shield-flash', 8)):
    for i in range(n):
        im = G(FXD, st, 's', i)
        put(f"fx_{st.replace('-', '_')}{i}", im, im.getchannel('A').point(lambda a: int(a * .8)) if st != 'smoke' else None)
put('px', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))

# Gölge ve ışık halkası
blob = new(32, 32); bd = blob.load()
for y in range(32):
    for x in range(32):
        r_ = math.hypot((x - 15.5) / 14, (y - 15.5) / 14)
        if r_ < 1: bd[x, y] = (10, 10, 18, int((1 - r_ * r_) * 180))
put('blob', blob)

halo = new(32, 32); hd = halo.load()
for y in range(32):
    for x in range(32):
        r_ = math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5)
        if r_ < 1:
            v = int((1 - r_) ** 2 * 255)
            hd[x, y] = (255, 255, 255, v)
put('halo', halo, halo.getchannel('A'))

# ---------------------------------------------------------------- sesler
SOUNDS = {**{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)},
    'yumruk': 'items/weapons/punch1.ogg', 'miss': 'items/weapons/punchmiss.ogg', 'slashM': 'items/weapons/slashmiss.ogg', 'parry': 'items/weapons/parry.ogg', 'slice': 'items/weapons/bladeslice.ogg', 'throw': 'items/weapons/throw.ogg',
    'kinS': 'items/unsheath.ogg', 'saw': 'items/weapons/circsawhit.ogg', 'sparks': 'effects/sparks/sparks2.ogg', 'bonk': 'effects/bonk.ogg', 'hisirti': 'effects/rustle/rustle1.ogg', 'tekme': 'effects/hit_kick.ogg',
    'fall': 'effects/bodyfall/bodyfall2.ogg', 'woodhit': 'effects/woodhit.ogg', 'tableslam': 'effects/tableslam.ogg', 'splat': 'effects/splat.ogg', 'dokS': 'effects/liquid_pour/liquid_pour1.ogg', 'pop': 'effects/pop.ogg',
    'creak': 'effects/creak/creak3.ogg', 'bip': 'machines/beep/twobeep_high.ogg', 'beep': 'items/barcodebeep.ogg', 'denied': 'machines/beep/deniedbeep.ogg', 'kalem': 'effects/writing_pen/writing_pen1.ogg',
    'page1': 'effects/page_turn/pageturn1.ogg', 'page2': 'effects/page_turn/pageturn2.ogg', 'defterK': 'items/handling/book_drop.ogg', 'kapakS': 'items/handling/book_pickup.ogg', 'kitap': 'items/handling/book_drop.ogg',
    'kitap2': 'items/handling/book_pickup.ogg', 'gasp': 'mobs/humanoids/human/gasp/gasp_male1.ogg', 'gasp2': 'mobs/humanoids/human/gasp/gasp_male2.ogg', 'sig': 'mobs/humanoids/human/sigh/male_sigh1.ogg', 'scream': 'mobs/humanoids/human/scream/malescream_1.ogg', 'urk': 'mobs/humanoids/human/scream/malescream_3.ogg',
    'laugh': 'mobs/humanoids/human/laugh/manlaugh1.ogg', 'islik': 'mobs/humanoids/human/whistle/whistle1.ogg', 'agla': 'mobs/humanoids/human/cry/male_cry2.ogg', 'parmak': 'mobs/humanoids/human/snap/fingersnap1.ogg', 'duduk': 'items/whistle/whistle.ogg', 'ping': 'effects/ping_hit.ogg',
    'steam': 'machines/steam_hiss.ogg', 'tisla': 'machines/hiss.ogg', 'kaya': 'effects/break_stone.ogg', 'doorO': 'machines/airlock/airlock.ogg', 'doorC': 'machines/airlock/airlockclose.ogg', 'amb': 'ambience/general/shipambience.ogg',
    'copier': 'machines/copier.ogg', 'islemB': 'machines/terminal/terminal_insert_disc.ogg', 'kaching': 'effects/kaching.ogg', 'ding': 'machines/ding.ogg', 'treads': 'effects/tank_treads.ogg'}

# ---------------------------------------------------------------- sprite atlası paketle
PAD = 2
items = sorted(OUT.items(), key=lambda kv: (-kv[1][0].height, kv[0]))
atlas_w = 512
x = y = row_h = 0
pos = {}
for k, (im, gl) in items:
    if x + im.width + PAD > atlas_w:
        x = 0; y += row_h + PAD; row_h = 0
    pos[k] = [x, y, im.width, im.height]
    x += im.width + PAD
    row_h = max(row_h, im.height)
atlas_h = y + row_h + PAD
# 2'nin katı/16 katı yükseklik
atlas_h = ((atlas_h + 15) // 16) * 16

sheet = new(atlas_w, atlas_h)
glow_sheet = Image.new('L', (atlas_w, atlas_h), 0)
for k, (px_, py_, pw, ph) in pos.items():
    im, gl = OUT[k]
    sheet.alpha_composite(im, (px_, py_))
    glow_sheet.paste(gl, (px_, py_))

def b64png(im):
    buf = io.BytesIO()
    im.save(buf, 'PNG', optimize=True)
    return 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()

snd_out = {}
for k, rel in SOUNDS.items():
    p = os.path.join(R, 'sound', rel)
    if os.path.exists(p):
        with open(p, 'rb') as f:
            snd_out[k] = base64.b64encode(f.read()).decode()
    else:
        print("SES YOK:", k, rel)
sys.path.insert(0, os.path.join(HERE, 'tools')); from bez import bez; snd_out['kumas'] = bez(R)

out_dir = os.path.join(HERE, 'src', 'kurator')
os.makedirs(out_dir, exist_ok=True)
out_js = os.path.join(out_dir, 'assets.js')
payload = {
    'sheet': b64png(sheet),
    'glow': b64png(glow_sheet),
    'pos': pos,
    'w': atlas_w,
    'h': atlas_h,
    'snd': snd_out,
}
with open(out_js, 'w', encoding='utf-8') as f:
    f.write('const KUR_ASSETS = ' + json.dumps(payload, separators=(',', ':')) + ';\n')
print(f"Wrote {out_js}: {len(OUT)} sprites ({atlas_w}x{atlas_h}), {len(snd_out)} sounds, {os.path.getsize(out_js)//1024} KB")

if PREVIEW:
    sheet.resize((sheet.width * 3, sheet.height * 3), 0).save(PREVIEW)
