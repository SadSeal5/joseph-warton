"""11454. Vardiya Günlük Raporu bölümünün gerçek PsychonautStationMy sprite ve seslerini okur,
src/vardiya/assets.js dosyasını üretir.
Kullanım: python3 tools/extract_vardiya.py <PsychonautStationMy klasörü>
(Kaynak klasöre hiçbir şey yazmaz.)"""
import sys, os, io, json, base64, math
from PIL import Image, ImageChops, ImageEnhance, ImageDraw

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dmi import dmi

R = sys.argv[1]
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
def glowing(im, min_sat=115, k=225):
    g = Image.new('L', im.size); gp = g.load(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = p[x, y]
            if a > 60 and (max(r, gr, b) - min(r, gr, b) > min_sat and max(r, gr, b) > 170):
                gp[x, y] = k
    return g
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

def make_char(skin, under, extras, hr=None, facial=None, eyes=(), mask=(), hats=(), eye_col='#181820'):
    def fn(d):
        o = wear(body(d, skin, eye_col), d, under + extras, skin)
        if eyes and d != 'n':
            wear(o, d, eyes)
        if facial:
            facial_layer(o, d, facial[0], facial[1])
        if hr:
            hair_layer(o, d, hr[0], hr[1])
        if mask and d != 'n':
            wear(o, d, mask)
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
MASK = C + 'mask.dmi'
NECK = C + 'neck.dmi'
EARS = C + 'ears.dmi'
HAT = C + 'head/hats.dmi'
H_UTIL = C + 'head/utility.dmi'
H_HELM = C + 'head/helmet.dmi'
U_CAP = C + 'under/captain.dmi'
U_CIV = C + 'under/civilian.dmi'
U_CARGO = C + 'under/cargo.dmi'
U_ENG = C + 'under/engineering.dmi'
U_MED = C + 'under/medical.dmi'
U_SUIT = C + 'under/suits.dmi'
U_COL = C + 'under/color.dmi'
S_LAB = C + 'suits/labcoat.dmi'
S_JAC = C + 'suits/jacket.dmi'
S_UTIL = C + 'suits/utility.dmi'
S_ARM = C + 'suits/armor.dmi'

# ---------------------------------------------------------------- karakterler
CAST = {
    'cap': make_char(
        skin='#ecc4a0',
        under=[(U_CAP, 'captain'), (FEET, 'laceups')],
        extras=[(HANDS, 'white'), (S_JAC, 'capjacket'), (EARS, 'com_headset')],
        facial=('beard_full', '#3a2b1f'),
        hr=('parted', '#3a2b1f'),
        hats=[(HAT, 'capcap')],
    ),
    'hop': make_char(
        skin='#f2d0b4',
        under=[(U_CIV, 'hop'), (FEET, 'laceups')],
        extras=[(EARS, 'com_headset')],
        eyes=[(EYE, 'glasses_thin')],
        hr=('quiff', '#604028'),
        hats=[(HAT, 'hopcap')],
    ),
    'chef': make_char(
        skin='#e6ba98',
        under=[(U_SUIT, 'waiter'), (FEET, 'laceups')],
        extras=[(S_JAC, 'chef'), (S_UTIL, 'apronchef'), (EARS, 'srv_headset')],
        facial=('handlebar', '#2b1e16'),
        hats=[(H_UTIL, 'chef')],
    ),
    'bot': make_char(
        skin='#d9a480',
        under=[(U_CIV, 'hydroponics'), (FEET, 'workboots')],
        extras=[(S_UTIL, 'apron'), (HANDS, 'leather'), (EARS, 'srv_headset')],
        hr=('spikey', '#3d5a2e'),
    ),
    'qm': make_char(
        skin='#e2b490',
        under=[(U_CARGO, 'qm'), (FEET, 'workboots_black')],
        extras=[(S_JAC, 'qm_coat'), (HANDS, 'leather'), (EARS, 'com_headset')],
        eyes=[(EYE, 'sun')],
        hr=('combover', '#422c1d'),
    ),
    'bart': make_char(
        skin='#eed0b6',
        under=[(U_SUIT, 'waiter'), (FEET, 'laceups')],
        extras=[(EARS, 'srv_headset')],
        facial=('selleck', '#2a221c'),
        hr=('parted', '#2a221c'),
    ),
    'crew1': make_char(
        skin='#f0cbb0',
        under=[(U_COL, 'grey') if has_state(U_COL, 'grey') else (U_CIV, 'curator'), (FEET, 'sneakers_front')],
        extras=[(EARS, 'srv_headset')],
        hr=('bobcut', '#a65038'),
    ),
    'crew2': make_char(
        skin='#d4a07e',
        under=[(U_COL, 'blue') if has_state(U_COL, 'blue') else (U_CIV, 'janitor'), (FEET, 'workboots_black')],
        extras=[],
        eyes=[(EYE, 'glasses_hipster')],
        hr=('ponytail', '#242024'),
    ),
    'crew3': make_char(
        skin='#f6d9c2',
        under=[(U_COL, 'red') if has_state(U_COL, 'red') else (U_CARGO, 'cargotech'), (FEET, 'laceups')],
        extras=[],
        hr=('quiff', '#d4a64a'),
    ),
    'kur': make_char(
        skin='#e9c4a6',
        under=[(U_CIV, 'curator'), (FEET, 'laceups')],
        extras=[(S_JAC, 'curator'), (EARS, 'srv_headset')],
        eyes=[(EYE, 'glasses_circle')],
        facial=('handlebar', '#5c402c'),
        hr=('combover', '#5c402c'),
        hats=[(HAT, 'curator')],
    ),
    'eng': make_char(
        skin='#e8be9c',
        under=[(U_ENG, 'engine'), (FEET, 'workboots')],
        extras=[(S_UTIL, 'hazard'), (HANDS, 'yellow'), (EARS, 'eng_headset')],
        hr=('spikey', '#5b3a22'),
        hats=[(H_UTIL, 'hardhat0_yellow')],
    ),
    'cmo': make_char(
        skin='#e6bea0',
        under=[(U_MED, 'cmo'), (FEET, 'laceups')],
        extras=[(HANDS, 'white'), (S_LAB, 'labcoat_cmo'), (NECK, 'stethoscope'), (EARS, 'com_headset')],
        eyes=[(EYE, 'healthhud')],
        facial=('selleck', '#686870'),
        hr=('parted', '#7f8088'),
    ),
    'clown': make_char(
        skin='#fae0d0',
        under=[(U_CIV, 'clown'), (FEET, 'clown')],
        extras=[(EARS, 'srv_headset')],
        mask=[(MASK, 'clown')],
        hr=('afro', '#ff4d2e') if has_state(HU + 'human_face.dmi', 'hair_afro') else ('spikey', '#ff4d2e'),
    ),
    'clown_cult': make_char(
        skin='#fae0d0',
        under=[(U_CIV, 'clown'), (FEET, 'clown')],
        extras=[(S_ARM, 'cult_armor'), (HANDS, 'black')],
        mask=[(MASK, 'clown')],
        hats=[(H_HELM, 'cult_helmet')],
    ),
    'miner': make_char(
        skin='#d8a886',
        under=[(U_CARGO, 'miner'), (FEET, 'workboots')],
        extras=[(S_UTIL, 'explorer'), (HANDS, 'leather')],
        hr=('quiff', '#382a20'),
    ),
}
for n, fn in CAST.items():
    person(n, fn)

# Gerçek uzaylılar (icons/mob/nonhuman-player/alien.dmi) ve borglar (robots.dmi)
ALIEN_DMI = 'icons/mob/nonhuman-player/alien.dmi'
for key, st in (('alien1', 'aliend'), ('alien2', 'alienh'), ('alien3', 'aliens')):
    for d in 'snew':
        im = G(ALIEN_DMI, st, d)
        put(f'{key}_{d}0', im, glowing(im, 110, 120))

ROBOT_DMI = 'icons/mob/silicon/robots.dmi'
for key, st, em in (('borg1', 'robot', 'robot_e'), ('borg2', 'engineer', 'engineer_e')):
    for d in 'snew':
        im = G(ROBOT_DMI, st, d).convert('RGBA')
        em_im = G(ROBOT_DMI, em, d).convert('RGBA') if has_state(ROBOT_DMI, em) else None
        if em_im:
            im.alpha_composite(em_im)
        put(f'{key}_{d}0', im, em_im.getchannel('A') if em_im else glowing(im, 120, 200))

# AI core ekranları (mavi normal -> malf kırmızı/hades/glitch!)
AI_DMI = 'icons/mob/silicon/ai.dmi'
for key, st in (('ai_blue', 'ai-blue'), ('ai_red', 'ai-red'), ('ai_hades', 'ai-hades'), ('ai_glitch', 'ai-glitchman'), ('ai_static', 'ai-static')):
    if has_state(AI_DMI, st):
        im = G(AI_DMI, st)
        put(key, im, glowing(im, 70, 220))

# ---------------------------------------------------------------- INHAND sprite'ları (AGENTS.md Kural 5)
INHANDS = [
    ('inhand_clip_r', 'icons/mob/inhands/items_righthand.dmi', 'clipboard'),
    ('inhand_blade_r', 'icons/mob/inhands/weapons/swords_righthand.dmi', 'shiv'),
    ('inhand_axe_r', 'icons/mob/inhands/weapons/axes_righthand.dmi', 'elder_axe0'),
    ('inhand_beer_r', 'icons/mob/inhands/items/drinks_righthand.dmi', 'beer'),
    ('inhand_wrench_r', 'icons/mob/inhands/equipment/tools_righthand.dmi', 'wrench'),
    ('inhand_welder_r', 'icons/mob/inhands/equipment/tools_righthand.dmi', 'welder1'),
    ('inhand_cultblade_r', 'icons/mob/inhands/weapons/swords_righthand.dmi', 'cultblade'),
    ('inhand_book_r', 'icons/mob/inhands/items/books_righthand.dmi', 'scrapbook'),
]
for key, f, st in INHANDS:
    if has_state(f, st):
        for d in 'snew':
            im = G(f, st, d)
            gl = glowing(im, 110, 220) if ('cult' in key or 'welder' in key) else None
            put(f'{key}_{d}', im, gl)
    else:
        print(f"MISSING INHAND: {f}:{st}")

# ---------------------------------------------------------------- dünya & hikâye prop'ları
SM_DMI = O + 'machines/engine/supermatter.dmi'
sm = G(SM_DMI, 'sm')
sm_g = G(SM_DMI, 'sm-glow').getchannel('A') if has_state(SM_DMI, 'sm-glow') else glowing(sm, 80, 240)
put('sm_crystal', sm, sm_g)
trim('sm_crystal')
if has_state(SM_DMI, 'pedestal'):
    put('sm_pedestal', G(SM_DMI, 'pedestal'))
    trim('sm_pedestal')

# Kült rünü (Lavaland)
RUNE_DMI = O + 'antags/cult/rune.dmi'
if has_state(RUNE_DMI, 'main1'):
    rn = G(RUNE_DMI, 'main1')                       # oyunda koddan boyanır; burada kan kırmızısına çevrilir
    rn_a = rn.getchannel('A'); rn = Image.new('RGBA', rn.size, (214, 24, 34, 255)); rn.putalpha(rn_a)
    put('cult_rune', rn, rn.getchannel('A').point(lambda a: int(a * 0.92)))

# Lavaland zemin, lav ve kaya
if has_state('icons/turf/floors.dmi', 'basalt0'):
    put('basalt0', G('icons/turf/floors.dmi', 'basalt0'))
    put('basalt1', G('icons/turf/floors.dmi', 'basalt1'))
if has_state('icons/turf/floors/lava.dmi', 'lava-255'):
    lv = G('icons/turf/floors/lava.dmi', 'lava-255')
    put('lava', lv, lv.getchannel('A').point(lambda a: 210 if a > 30 else 0))
if has_state('icons/turf/walls/rock_wall.dmi', 'rock_wall-255'):
    put('rock_top', G('icons/turf/walls/rock_wall.dmi', 'rock_wall-255'))
    put('rock_side', G('icons/turf/walls/rock_wall.dmi', 'rock_wall-255'))

# İçecekler (Irish beer!)
DRK = O + 'drinks/drinks.dmi'
for k, st in (('irishcarbomb', 'irishcarbomb'), ('beerglass', 'beerglass'), ('greenbeerglass', 'greenbeerglass')):
    if has_state(DRK, st):
        put(k, G(DRK, st))
        trim(k)

# Kitaplar (kütüphane yoğun ilgi gören özel baskılar!)
LIB = O + 'service/library.dmi'
for st in ('book1', 'book2', 'book4', 'book6', 'chuuni_manga'):
    if has_state(LIB, st):
        put(st, G(LIB, st))
        trim(st)
sp = G(LIB, 'book2').convert('RGBA').convert('L').convert('RGBA')
sp.putalpha(G(LIB, 'book2').getchannel('A'))
sp = ImageEnhance.Brightness(sp).enhance(1.32)
sp_pink = tint(sp, '#ff4d94')
px = sp_pink.load()
for y in range(sp_pink.height):
    for x in range(sp_pink.width):
        r, g, b, a = px[x, y]
        if a > 60 and 12 <= y <= 14 and 12 <= x <= 19:
            px[x, y] = (255, 224, 120, a)
        elif a > 60 and y == 16 and 13 <= x <= 18:
            px[x, y] = (255, 240, 220, a)
put('book_spicy', sp_pink, glowing(sp_pink, 110, 120))
trim('book_spicy')

# Kan lekesi decal (mutfak vs botanik kavgası + kurban rünü)
blood = new(32, 32); bd_ = ImageDraw.Draw(blood)
for (cx, cy, rx, ry, col) in [
    (16, 17, 10, 7, (132, 12, 18, 225)),
    (10, 13, 5, 4, (158, 16, 22, 215)),
    (23, 21, 5, 3, (120, 10, 16, 210)),
    (24, 12, 3, 2, (165, 20, 26, 200)),
    (8, 22, 2, 2, (145, 14, 20, 195)),
]:
    bd_.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col)
put('blood_pool', blood)

# ---------------------------------------------------------------- elde tutulan gerçek eşya ikonları (film.js ITEMS)
for key, f, st in [
    ('it_hatchet', O + 'service/hydroponics/equipment.dmi', 'hatchet'),
    ('it_knife', O + 'service/kitchen.dmi', 'knife'),
    ('it_tomato', O + 'service/hydroponics/harvest.dmi', 'tomato'),
    ('it_bottle', O + 'drinks/bottles.dmi', 'beer'),
    ('it_stool', O + 'chairs.dmi', 'bar'),
    ('it_wrench', O + 'tools.dmi', 'wrench'),
    ('it_ext', O + 'tools.dmi', 'fire_extinguisher0'),
    ('it_pickaxe', O + 'mining.dmi', 'pickaxe'),
    ('it_cultblade', O + 'weapons/sword.dmi', 'cultblade'),
    ('it_sabre', O + 'weapons/sword.dmi', 'sabre'),
    ('it_clip', O + 'service/bureaucracy.dmi', 'clipboard'),
    ('barrel', O + 'structures.dmi', 'barrel'),
]:
    im = G(f, st)
    put(key, im, glowing(im, 110, 200) if 'cult' in key else None)

clip = G(O + 'service/bureaucracy.dmi', 'clipboard').copy()
for st in ('paper', 'paper_words', 'clipboard_over'):
    clip.alpha_composite(G(O + 'service/bureaucracy.dmi', st))
put('it_clip', clip)
CAN = O + 'pipes_n_cables/canisters.dmi'
can = tint(G(CAN, 'multi_shader'), '#58c8f0')
for st in ('double_stripe_shader', 'outline'):
    can.alpha_composite(G(CAN, st))
put('canister', can)

# ---------------------------------------------------------------- oyunun kendi vuruş/patlama efektleri (kare kare)
FXD = 'icons/effects/effects.dmi'
for st, n in (('slash', 6), ('smash', 3), ('punch', 5), ('kick', 4), ('sparks', 8), ('smoke', 4), ('electricity', 8), ('explosion', 9), ('impact_laser', 4), ('shield-flash', 8)):
    for i in range(n):
        im = G(FXD, st, 's', i)
        put(f"fx_{st.replace('-', '_')}{i}", im, im.getchannel('A').point(lambda a: int(a * .8)) if st != 'smoke' else None)
for i in range(6):
    im = G('icons/effects/cult.dmi', 'bloodsparkles', 's', i)
    put(f'fx_bloodsparkles{i}', im, im.getchannel('A'))
for st in ('lightning1', 'lightning5', 'lightning9'):
    im = G('icons/effects/beam.dmi', st)
    put('fx_' + st, im, im.getchannel('A'))
for st in ('floor1', 'floor2', 'floor3', 'splatter1', 'splatter4'):
    put('bl_' + st, tint(G('icons/effects/blood.dmi', st), '#a3141c'))
for i in (1, 2):
    put(f'tomato_splat{i}', G('icons/effects/tomatodecal.dmi', f'tomato_floor{i}'))
put('px', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))

# Gölge, halo ve kıvılcım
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

# ---------------------------------------------------------------- sesler (clean + normalize edilecek)
SOUNDS = {**{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)},
    'punch1': 'items/weapons/punch1.ogg', 'punch2': 'items/weapons/punch2.ogg', 'punch3': 'items/weapons/punch3.ogg', 'miss': 'items/weapons/punchmiss.ogg', 'slashM': 'items/weapons/slashmiss.ogg', 'parry': 'items/weapons/parry.ogg',
    'slice': 'items/weapons/bladeslice.ogg', 'smash': 'items/weapons/smash.ogg', 'throw': 'items/weapons/throw.ogg', 'kinS': 'items/unsheath.ogg', 'laser': 'items/weapons/laser.ogg', 'sear': 'items/weapons/sear.ogg',
    'blood': 'effects/wounds/blood2.ogg', 'clang': 'effects/clang.ogg', 'sparks': 'effects/sparks/sparks2.ogg', 'bonk': 'effects/bonk.ogg', 'hisirti': 'effects/rustle/rustle1.ogg', 'tekme': 'effects/hit_kick.ogg',
    'fall': 'effects/bodyfall/bodyfall2.ogg', 'woodhit': 'effects/woodhit.ogg', 'tableslam': 'effects/tableslam.ogg', 'splat': 'effects/splat.ogg', 'slosh': 'effects/slosh.ogg', 'splash': 'effects/splash.ogg',
    'spray': 'effects/spray.ogg', 'ext': 'effects/extinguish.ogg', 'glass': 'effects/glass/glassbr1.ogg', 'cam': 'items/handling/materials/glass_drop.ogg', 'dokS': 'effects/liquid_pour/liquid_pour1.ogg', 'drink': 'items/drink.ogg',
    'cup': 'items/handling/tape_drop.ogg', 'pop': 'effects/pop.ogg', 'creak': 'effects/creak/creak3.ogg', 'kumas': 'effects/cloth_rip.ogg', 'bip': 'machines/beep/twobeep_high.ogg', 'denied': 'machines/beep/deniedbeep.ogg',
    'dugme1': 'machines/terminal/terminal_button01.ogg', 'dugme2': 'machines/terminal/terminal_button05.ogg', 'kalem': 'effects/writing_pen/writing_pen1.ogg', 'radio': 'items/radiostatic.ogg', 'page1': 'effects/page_turn/pageturn1.ogg', 'page2': 'effects/page_turn/pageturn2.ogg',
    'defterK': 'items/handling/book_drop.ogg', 'kapakS': 'items/handling/book_pickup.ogg', 'gasp': 'mobs/humanoids/human/gasp/gasp_male1.ogg', 'gasp2': 'mobs/humanoids/human/gasp/gasp_male2.ogg', 'sig': 'mobs/humanoids/human/sigh/male_sigh1.ogg', 'scream': 'mobs/humanoids/human/scream/malescream_1.ogg',
    'urk': 'mobs/humanoids/human/scream/malescream_3.ogg', 'engalert': 'machines/engine_alert/engine_alert1.ogg', 'sm': 'effects/supermatter.ogg', 'bolt': 'effects/magic/lightningbolt.ogg', 'boom': 'effects/explosion/explosion1.ogg', 'flicker': 'effects/light_flicker.ogg',
    'ping': 'effects/ping_hit.ogg', 'steam': 'machines/steam_hiss.ogg', 'gazS': 'effects/gas_hissing.ogg', 'hiss1': 'mobs/non-humanoids/hiss/hiss1.ogg', 'hiss2': 'mobs/non-humanoids/hiss/lowHiss2.ogg', 'curse': 'effects/curse/curse1.ogg',
    'tas': 'effects/break_stone.ogg', 'honk': 'items/bikehorn.ogg', 'aimalf': 'announcer/default/aimalf.ogg', 'bolts': 'machines/airlock/boltsdown.ogg', 'doorO': 'machines/airlock/airlock.ogg', 'doorC': 'machines/airlock/airlockclose.ogg',
    'siren': 'effects/siren.ogg', 'amb': 'ambience/general/shipambience.ogg', 'fan': 'machines/fan/fan_loop.ogg', 'delam': 'machines/sm/loops/delamming.ogg', 'smC': 'machines/sm/loops/calm.ogg', 'magma': 'ambience/lavaland/magma.ogg'}

# ---------------------------------------------------------------- atlas paketle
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
atlas_h = ((y + row_h + PAD + 15) // 16) * 16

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

out_dir = os.path.join(HERE, 'src', 'vardiya')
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
    f.write('const VARDIYA_ASSETS = ' + json.dumps(payload, separators=(',', ':')) + ';\n')
print(f"Wrote {out_js}: {len(OUT)} sprites ({atlas_w}x{atlas_h}), {len(snd_out)} sounds, {os.path.getsize(out_js)//1024} KB")
