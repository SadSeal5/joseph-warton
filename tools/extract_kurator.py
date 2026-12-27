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
for n, fn in CAST.items():
    person(n, fn)

# ---------------------------------------------------------------- kütüphane makineleri & eşyalar
LIB = O + 'service/library.dmi'
for st in ('binder', 'binder1', 'binder2', 'photocopier', 'photocopier1', 'photocopier2', 'scanner', 'bigscanner', 'bigscanner1', 'bigscanner2'):
    if has_state(LIB, st):
        im = G(LIB, st)
        put(st, im, glowing(im, 100, 210))
        trim(st)

# kitap sprite'ları (oyunun gerçek renkli kitapları)
for st in ('book1', 'book2', 'book3', 'book4', 'book5', 'book6', 'book7', 'book8', 'chuuni_manga', 'book_pirate', 'chemistrybook', 'bookSpaceLaw'):
    if has_state(LIB, st):
        im = G(LIB, st)
        put(st, im)
        trim(st)

# Özel "Cuckold Hikayesi" (CH) koleksiyon baskısı: kırmızı kapak + altın şerit + parlak baskı!
ch_norm = G(LIB, 'book2').convert('RGBA').convert('L').convert('RGBA')
ch_norm.putalpha(G(LIB, 'book2').getchannel('A'))
ch_norm = ImageEnhance.Brightness(ch_norm).enhance(1.35)
ch_cover = tint(ch_norm, '#e62e3d')
px = ch_cover.load()
for y in range(ch_cover.height):
    for x in range(ch_cover.width):
        r, g, b, a = px[x, y]
        if a > 60 and 11 <= y <= 14 and 11 <= x <= 20:
            px[x, y] = (255, 224, 102, a)
        elif a > 60 and y == 16 and 12 <= x <= 19:
            px[x, y] = (255, 240, 175, a)
        elif a > 60 and y == 19 and 12 <= x <= 18:
            px[x, y] = (255, 200, 90, a)
put('book_ch', ch_cover, glowing(ch_cover, 120, 100))
trim('book_ch')

# Altın imzalı özel baskı (dağın zirvesi için!)
ch_gold = tint(ch_norm, '#ffd94a')
gpx = ch_gold.load()
for y in range(ch_gold.height):
    for x in range(ch_gold.width):
        r, g, b, a = gpx[x, y]
        if a > 60 and 12 <= y <= 15 and 11 <= x <= 20:
            gpx[x, y] = (196, 22, 32, a)
        elif a > 60 and y == 17 and 12 <= x <= 19:
            gpx[x, y] = (196, 22, 32, a)
put('book_ch_gold', ch_gold, glowing(ch_gold, 80, 170))
trim('book_ch_gold')

# ---------------------------------------------------------------- kutular ve kasalar
BOX = O + 'storage/box.dmi'
CRT = O + 'storage/crates.dmi'
for n, f, st in [
    ('box', BOX, 'box'),
    ('hugbox', BOX, 'hugbox'),
    ('hugbox_large', BOX, 'hugbox_large'),
    ('plasticbox', BOX, 'plasticbox'),
    ('cardboard', CRT, 'cardboard'),
    ('cardboardopen', CRT, 'cardboardopen'),
    ('wooden', CRT, 'wooden'),
]:
    if has_state(f, st):
        put(n, G(f, st))
        trim(n)

# "CH" etiketli açık/kapalı kitap kutusu (oyunun gerçek box & cardboard sprite'ları üzerine kitap taşmaları + CH etiketi!)
def make_ch_box(open_top=False):
    b = G(CRT, 'cardboardopen' if open_top else 'cardboard').convert('RGBA')
    o = new(36, 48)
    o.alpha_composite(b, (2, 0))
    if open_top:
        # Kutu ağzından taşan renkli kitaplar
        for i, (bn, ox, oy) in enumerate([('book_ch', 4, 4), ('book2', 12, 3), ('book_ch', 8, 1), ('book4', 15, 6), ('book_ch_gold', 9, -2)]):
            bk = OUT[bn][0]
            o.alpha_composite(bk, (ox, max(0, 16 + oy)))
    # Ön yüze kırmızı-beyaz "CH" etiketi
    d = ImageDraw.Draw(o)
    d.rectangle([10, 29, 25, 38], fill=(248, 240, 226, 255), outline=(170, 24, 34, 255))
    # Tiny crisp pixel C H
    C_px = [(12,31),(13,31),(14,31),(12,32),(12,33),(12,34),(12,35),(13,35),(14,35)]
    H_px = [(17,31),(17,32),(17,33),(17,34),(17,35),(18,33),(19,33),(20,31),(20,32),(20,33),(20,34),(20,35)]
    for (px_, py_) in C_px + H_px:
        o.putpixel((px_, py_), (185, 22, 30, 255))
    # Küçük altın çizgi
    for px_ in range(12, 23):
        o.putpixel((px_, 37), (218, 165, 32, 255))
    return o

put('crate_ch', make_ch_box(False))
trim('crate_ch')
put('crate_ch_open', make_ch_box(True))
trim('crate_ch_open')

# Küçük taşınabilir kitap kolisi (doktorların elinde!)
def make_hand_box():
    b = G(BOX, 'box').convert('RGBA').resize((20, 20), 0)
    o = new(24, 24)
    o.alpha_composite(b, (2, 4))
    # Üstünden taşan kitaplar
    bk1 = OUT['book_ch'][0].resize((10, 12), 0)
    bk2 = OUT['book4'][0].resize((10, 12), 0)
    o.alpha_composite(bk2, (3, 0))
    o.alpha_composite(bk1, (10, 1))
    d = ImageDraw.Draw(o)
    d.rectangle([5, 11, 18, 18], fill=(250, 242, 228, 255), outline=(170, 24, 34, 255))
    for (px_, py_) in [(7,13),(8,13),(9,13),(7,14),(7,15),(7,16),(8,16),(9,16),(12,13),(12,14),(12,15),(12,16),(13,14),(14,14),(15,13),(15,14),(15,15),(15,16)]:
        o.putpixel((px_, py_), (185, 22, 30, 255))
    return o
put('hand_box', make_hand_box())
trim('hand_box')

# Dağ için küçük kitap yığını (3 katlı + 5 katlı)
def make_book_stack(layers):
    o = new(34, 12 + layers * 6)
    colors = ['book_ch', 'book2', 'book_ch', 'book6', 'book_ch_gold', 'book4', 'book_ch']
    for i in range(layers):
        bn = colors[i % len(colors)]
        bk = OUT[bn][0]
        ox = 4 + ((i * 5) % 9)
        oy = o.height - bk.height - i * 5
        o.alpha_composite(bk, (ox, max(0, oy)))
        # Yanına ikinci kitap
        if i < layers - 1:
            bn2 = colors[(i + 2) % len(colors)]
            bk2 = OUT[bn2][0]
            o.alpha_composite(bk2, (min(o.width - bk2.width, ox + 9), max(0, oy + 1)))
    return o
put('book_pile_s', make_book_stack(3)); trim('book_pile_s')
put('book_pile_l', make_book_stack(6)); trim('book_pile_l')

# Kağıt ve pano (yer/masa + gerçek inhand sprite'ları — AGENTS.md Kural 5)
BUR = O + 'service/bureaucracy.dmi'
for st in ('paper', 'paper_words', 'clipboard', 'folder_red'):
    if has_state(BUR, st):
        put(st, G(BUR, st))
        trim(st)
INH_R = 'icons/mob/inhands/items_righthand.dmi'
for key, st in (('inhand_paper_r', 'paper'), ('inhand_clip_r', 'clipboard')):
    if has_state(INH_R, st):
        for d in 'snew':
            put(f'{key}_{d}', G(INH_R, st, d))

# Dağın zirvesine dikilen ufak tabela
def make_peak_sign():
    o = new(36, 30)
    d = ImageDraw.Draw(o)
    # Direk
    d.rectangle([16, 16, 19, 29], fill=(120, 82, 48, 255))
    # Tabela gövdesi
    d.rectangle([1, 2, 34, 18], fill=(168, 24, 34, 255), outline=(255, 222, 110, 255))
    d.rectangle([3, 4, 32, 16], fill=(248, 238, 220, 255))
    # "C.H." + "500"
    glyphs = {
        'C': ["111","100","100","100","111"],
        'H': ["101","101","111","101","101"],
        '5': ["111","100","111","001","111"],
        '0': ["111","101","101","101","111"],
        '!': ["1","1","1","0","1"],
    }
    def draw_str(txt, sx, sy, col):
        x = sx
        for ch in txt:
            if ch == ' ': x += 2; continue
            g_ = glyphs[ch]
            for ry, row in enumerate(g_):
                for rx, v in enumerate(row):
                    if v == '1': o.putpixel((x + rx, sy + ry), col)
            x += len(g_[0]) + 1
    draw_str('CH 500!', 5, 8, (175, 20, 30, 255))
    return o
put('peak_sign', make_peak_sign(), glowing(make_peak_sign(), 120, 60))
trim('peak_sign')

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
SOUNDS = {
    'page1': 'effects/page_turn/pageturn1.ogg',
    'page2': 'effects/page_turn/pageturn2.ogg',
    'page3': 'effects/page_turn/pageturn3.ogg',
    'drop1': 'effects/heavy_drop1.ogg',
    'drop2': 'effects/heavy_drop2.ogg',
    'bonk': 'effects/bonk.ogg',
    'ping': 'effects/ping_hit.ogg',
    'piano': 'effects/piano_hit.ogg',
    'kaching': 'effects/kaching.ogg',
    'boing': 'effects/boing.ogg',
    'pop': 'effects/pop.ogg',
    'beep': 'items/barcodebeep.ogg',
    'boxcut': 'items/box_cut.ogg',
    'tableslam': 'effects/tableslam.ogg',
    'woodhit': 'effects/woodhit.ogg',
    'hitkick': 'effects/hit_kick.ogg',
    'honk': 'items/bikehorn.ogg',
    'doorO': 'machines/airlock/airlock.ogg',
    'doorC': 'machines/airlock/airlockclose.ogg',
    'twobeep': 'machines/beep/twobeep_high.ogg',
    'step1': 'effects/footstep/floor1.ogg',
    'step2': 'effects/footstep/floor2.ogg',
    'step3': 'effects/footstep/floor3.ogg',
    'step4': 'effects/footstep/wood1.ogg',
    'step5': 'effects/footstep/wood2.ogg',
}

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
    S = 4
    cols = 10
    keys = list(CAST.keys())
    props = [k for k in ('binder','binder1','photocopier','photocopier1','book_ch','book_ch_gold','book1','book2','book4','chuuni_manga','crate_ch','crate_ch_open','hand_box','book_pile_s','book_pile_l','peak_sign','paper_words','clipboard','cardboard','box') if k in OUT]
    rows = len(keys) + (len(props) + cols - 1) // cols
    pw_ = 40 * S * cols
    ph_ = 48 * S * rows
    pv = Image.new('RGBA', (pw_, ph_), (52, 54, 66, 255))
    pd = ImageDraw.Draw(pv)
    for ri, cn in enumerate(keys):
        for ci, d in enumerate('snew'):
            im = OUT[f'{cn}_{d}0'][0]
            pv.alpha_composite(im.resize((im.width * S, im.height * S), 0), (ci * 40 * S + 16, ri * 48 * S + 20))
        pd.text((4 * 40 * S + 16, ri * 48 * S + 44), cn, fill=(255, 220, 180, 255))
    base_r = len(keys)
    for idx, pn in enumerate(props):
        im = OUT[pn][0]
        cx = (idx % cols) * 40 * S + (40 * S - im.width * S) // 2
        cy = (base_r + idx // cols) * 48 * S + (48 * S - im.height * S) // 2
        if im.width * S <= 40 * S and im.height * S <= 48 * S:
            pv.alpha_composite(im.resize((im.width * S, im.height * S), 0), (cx, cy))
        else:
            sc_ = min((38 * S) / im.width, (44 * S) / im.height)
            ni = im.resize((int(im.width * sc_), int(im.height * sc_)), 0)
            pv.alpha_composite(ni, ((idx % cols) * 40 * S + (40 * S - ni.width) // 2, (base_r + idx // cols) * 48 * S + 4))
    pv.save(PREVIEW)
    print("Wrote preview:", PREVIEW)
