"""Klon 10: Kaptan bölümünün sprite ve seslerini forktan okur, src/kaptan/assets.js üretir.
Kullanım: python tools/extract_kaptan.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|dark|floor|wall|wallR|winFrame|glass|door(Cmd)?\d|plant\d|lamp\w+|joe_\w+|op_\w+|sc\d_\w|scarf\d|hang\d|podB\d|bed|table|deskLamp|chair|bridgeChair|locker|comm|commRed|command|f_(wood|darkL)|carpet\w*\d+|blood\d|splat\d|drip\d|muzzle|fireO\w+|intercom|spark\d|boom\d|disk|chip|hazardN?|chunk|posNT|posWork|scorch'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: kaptan (şapkalı ve şapkasız), palyaço, mürettebat
CIV = C + 'under/civilian.dmi'; CAPT = [(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')]
CAST10 = dict(kap=dress(CAPT, [(HAT, 'captain')]), kab=dress(CAPT),
    pal=dress([(CIV, 'clown'), (FEET, 'clown')], [(C + 'mask.dmi', 'clown')], hr=False),
    dok=dress([(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], hr=cut('bob', '#2a2226'), skin='#d9a27c'),
    muh=dress([(C + 'under/engineering.dmi', 'engine'), (FEET, 'workboots'), (C + 'suits/utility.dmi', 'hazard')], hr=cut('business', '#5a3a22'), skin='#a86f4a'),
    kar=dress([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], hr=cut('bob', '#a5432a'), skin='#f0c8a8'))
for n, f in CAST10.items(): person(n, f)

# ---------------------------------------------------------------- eldeki eşyalar
IH = 'icons/mob/inhands/'
def held(n, f, s, k=1.0, lit=False):
    for d in 'snew':
        for h in ('left', 'right'):
            im = G(IH + f.format(h), s, d); put(f'{n}_{h[0]}{d}', ImageEnhance.Brightness(im).enhance(k), glowing(im) if lit else None)
held('las', 'weapons/guns_{}hand.dmi', 'caplaser4', 1.2, True); held('c20', 'weapons/guns_{}hand.dmi', 'c20r', 1.7)
held('horn', 'equipment/horns_{}hand.dmi', 'bike_horn', 1.1)

# ---------------------------------------------------------------- bomba, kapsül, küçük eşyalar
NU = O + 'machines/nuke.dmi'
def nuke(n, base, light=None):
    e = G(NU, base); l = [G(NU, light)] if light else []; im = stack(e, *l); put(n, ImageEnhance.Brightness(im).enhance(1.15), mask(l[0], 255) if l else None); trim(n)
nuke('nuke0', 'nuclearbomb_base', 'lights-safety'); nuke('nuke1', 'nuclearbomb_timing', 'lights-timing'); nuke('nuke2', 'nuclearbomb_exploding', 'lights-exploding')
def broken(im):                                             # dipçikle kırılmış panel: çatlaklar ve sökük kablolar
    im = im.copy(); q = im.load(); w, h = im.size; cx, cy = w // 2, h // 2; random.seed(4)
    for x in range(cx - 4, cx + 5):
        for y in range(cy - 2, cy + 4):
            if q[x, y][3] and random.random() < .62: q[x, y] = random.choice([(18, 16, 18, 255), (34, 30, 32, 255), (62, 56, 54, 255)])
    for x, c in ((cx - 3, (214, 40, 36, 255)), (cx, (240, 196, 60, 255)), (cx + 3, (70, 120, 230, 255))):
        for y in range(cy, cy + 4 + x % 3): q[x + (y % 2), y] = c
    return im
for n in ('nuke1', 'nuke2'): im, g = OUT[n]; put(n + 'x', broken(im), g)
SP = O + 'supplypods.dmi'
for n, s in (('kap0', 'pod'), ('kap1', 'advpod')): put(n, G(SP, s)); trim(n)
put('hat', G(O + 'clothing/head/hats.dmi', 'captain')); trim('hat'); HV = O + 'service/hydroponics/harvest.dmi'; put('kabuk', G(HV, 'banana_peel')); trim('kabuk'); put('muz', G(HV, 'banana')); trim('muz')
put('caplaser', G(O + 'weapons/guns/energy.dmi', 'caplaser')); trim('caplaser'); put('c20r', ImageEnhance.Brightness(stack(*(G(O + 'weapons/guns/ballistic.dmi', s) for s in ('c20r', 'c20r_mag')))).enhance(1.35)); trim('c20r')
im = G(O + 'weapons/guns/projectiles.dmi', 'laser'); put('laser', im, mask(im, 255)); trim('laser')
airlock('doorPod', '../external/external')
put('scarf5', scarf(G(IT, 'large_scarf_base'), G(IT, 'large_scarf_stripe'), .5)); trim('scarf5')
for i in range(4, 9): put(f'hang{i}', hang(i * 3 - 1))
o = new(14, 32); q = o.load()                               # boş çivi: duvarda atkı izi gibi açık bir leke
for y in range(3, 27):
    for x in range(2, 12): q[x, y] = (196, 200, 206, 34)
for x, c in ((5, 120), (6, 236), (7, 210), (8, 120)):
    for y in range(0, 4): q[x, y] = (c, c, min(255, c + 8), 255)
put('nail', o); put('hatW', G(HAT, 'captain', 's'))
e = G(K, 'cameras'); q = G(K, 'generic_key') if 'generic_key' in dmi(os.path.join(R, K)).states else G(K, 'power_key'); put('cam', stack(G(K, 'computer'), e, q), ImageChops.lighter(mask(e, 230), mask(q, 90))); trim('cam')

SOUNDS10 = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'boom', 'flicker', 'clang', 'bonk', 'urk', 'urk2', 'rack', 'blood', 'fall', 'insert', 'error', 'sparks', 'beep', 'knock', *(f'step{i}' for i in range(1, 6)))},
    'laser': 'items/weapons/laser.ogg', 'smg': 'items/weapons/gun/smg/shot.ogg', 'nalarm': 'announcer/alarm/nuke_alarm.ogg', 'nbeep': 'machines/nuke/general_beep.ogg', 'narm': 'machines/nuke/angry_beep.ogg', 'slip': 'misc/slip.ogg', 'honk': 'items/bikehorn.ogg',
    'pod': 'effects/podwoosh.ogg', 'far': 'effects/explosion/explosionfar.ogg', 'creakx': 'effects/explosion/explosioncreak1.ogg', 'radio': 'items/radiostatic.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 8), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l:
                if a.width > 32 or a.height > 32: a = a.resize((min(32, a.width // 2), min(32, a.height // 2)), 0)
                o.alpha_composite(a, (0, 32 - a.height))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        H = dict(kap=('las_r',), kab=(), pal=('horn_r',), op=('c20_r',))
        for n in (*CAST10, 'op'):
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n[:2] == 'ka' and n != 'kar' else []), *(OUT[h + d][0] for h in H.get(n, ())))
        for n in ('nuke0', 'nuke1', 'nuke2', 'nuke1x', 'nuke2x', 'kap0', 'kap1', 'hat', 'kabuk', 'muz', 'disk', 'chip', 'caplaser', 'c20r', 'laser', 'scarf5', 'nail', 'hatW', 'cam', 'hang8', 'doorPod0', 'doorPod4', 'doorPod7', 'doorCmd0', 'bridgeChair', 'comm', 'intercom'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('kaptan/assets.js', SOUNDS10)
