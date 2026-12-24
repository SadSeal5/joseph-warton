"""PsychonautStationMy forkundan oyun içi sprite ve sesleri okuyup src/assets.js üretir.
Kullanım: python tools/extract.py "<PsychonautStation klasörü>"   (forka hiçbir şey yazmaz)"""
import sys, os, io, json, base64, random
sys.path.insert(0, os.path.dirname(__file__))
from dmi import dmi, DIRS
from PIL import Image, ImageChops, ImageEnhance
R = sys.argv[1]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
C = 'icons/mob/clothing/'; HU = 'icons/mob/human/'; O = 'icons/obj/'; T = 'icons/turf/'; M = C + 'modsuit/mod_clothing.dmi'
OUT = {}                                                    # ad -> (renk, ışıma)
rgb = lambda c: tuple(int(c[i:i+2], 16) for i in (1, 3, 5))
def G(f, s, d='s', fr=0): return dmi(os.path.join(R, f)).get(s, d, fr)
def n_frames(f, s): return dmi(os.path.join(R, f)).states[s]['frames']
def tint(im, c):
    r = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, rgb(c))).convert('RGBA'); r.putalpha(im.getchannel('A')); return r
def new(w=32, h=32): return Image.new('RGBA', (w, h))
def put(name, im, glow=None): OUT[name] = (im, glow or Image.new('L', im.size))
def mask(im, k=255): return im.getchannel('A').point(lambda a: k if a > 60 else 0)
def stack(*ls):
    o = new(*ls[0].size)
    for l in ls: o.alpha_composite(l)
    return o
def trim(name, *more):                                      # boş kenarları at: ayak hizası sprite'ın altı olsun
    im, g = OUT[name]; b = im.getbbox(); OUT[name] = (im.crop(b), g.crop(b))

# ---------------------------------------------------------------- insanlar
def bare(im, c):                                            # eller eldiven gibi pembe durmasın: yüzün ten tonuna çek
    o = im.copy(); px = o.load(); hi = rgb(c)
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a: k = .74 + .26 * min(1, max(0, (g - 120) / 110)); px[x, y] = (int(hi[0] * (k * .5 + .5)), int(hi[1] * k), int(hi[2] * k), a)
    return o
def body(d, skin, eye):
    o = new(); b = HU + 'bodyparts_greyscale.dmi'
    for p in ('chest_m', 'head_m', 'l_leg', 'r_leg', 'l_arm', 'r_arm'): o.alpha_composite((bare if 'arm' in p else tint)(G(b, 'human_' + p, d), skin))
    for e in ('eyes_l', 'eyes_r'): o.alpha_composite(tint(G(HU + 'human_eyes.dmi', e, d), eye))
    return o
def wear(o, d, layers, skin=None):                          # oyundaki katman sırası: tulum, eller, eldiven/ayakkabı, dış giysi, atkı
    if skin and layers and '/under/' in layers[0][0]: o = wear(o, d, layers[:1]); layers = layers[1:]
    if skin:
        for h in ('l_hand', 'r_hand'): o.alpha_composite(bare(G(HU + 'bodyparts_greyscale.dmi', 'human_' + h, d), skin))
    for l in layers: im = G(l[0], l[1], d); o.alpha_composite(tint(im, l[2]) if len(l) > 2 else im)
    return o
def person(name, make):
    for d in 'snew':
        im, g = make(d)
        put(f'{name}_{d}0', im, g)                          # oyundaki gibi tek kare: yürürken bacak oynamaz, karakter kayar

HAIR = '#9a9a9a'; SCARF = [(C+'neck.dmi', 'large_scarf_base', '#D91414'), (C+'neck.dmi', 'large_scarf_stripe', '#26181b')]
def hair(o, d):                                             # oyundaki "Bedhead"
    h = tint(G(HU + 'human_face.dmi', 'hair_bedhead', d), HAIR)
    if d == 'w': h.putpixel((13, 6), (0, 0, 0, 0))              # sola bakarken tek saç pikseli gözü kapatıyordu
    o.alpha_composite(h)
SKIN = '#ffe0d1'; LC = C + 'suits/labcoat.dmi'
COAT = [(LC, 'labcoat_job_t', '#EEEEEE'), (LC, 'sash_t', '#7E1980'), (LC, 'shoulder', '#7E1980'), (LC, 'back_t', '#B347A1')]   # oyundaki scientist labcoat
def hero(d):
    o = wear(body(d, SKIN, '#161616'), d, [(C+'under/color.dmi', 'jumpsuit', '#33363c'), (C+'feet.dmi', 'laceups')] + COAT + SCARF, SKIN)
    hair(o, d); return o, None
def suit(d):                                                # tıbbi MOD giysisi: kask kapalı ve opak, eldivenler takılı
    return wear(body(d, SKIN, '#161616'), d, [(M, f'medical-{p}-sealed') for p in ('chestplate', 'gauntlets', 'boots', 'control')] + SCARF + [(M, 'medical-helmet-sealed')], SKIN), None
def can(d):
    o = wear(body(d, '#e8b896', '#2a4a8a'), d, [(C+'under/color.dmi', 'jumpsuit', '#b3b3b3'), (C+'feet.dmi', 'sneakers_back', '#545454'), (C+'feet.dmi', 'sneakers_front', '#ffffff')], '#e8b896')
    o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_a', d) if 'hair_a' in dmi(os.path.join(R, HU + 'human_face.dmi')).states else G(HU + 'human_face.dmi', 'hair_bedhead', d), '#8a4a28')); return o, None
def bibo(d): return wear(body(d, SKIN, '#000000'), d, [(C+'under/civilian.dmi', 'clown'), (C+'feet.dmi', 'clown'), (C+'mask.dmi', 'clown')], SKIN), None
for n, f in (('hero', hero), ('suit', suit), ('can', can), ('bibo', bibo)): person(n, f)

# ---------------------------------------------------------------- zemin ve duvar
F = T + 'floors.dmi'
put('floor', G(F, 'floor')); put('dark', G(F, 'darkfull')); put('engine', G(F, 'engine')); put('plating', G(F, 'plating'))
D = T + 'damaged.dmi'
put('scorch', stack(G(F, 'engine'), G(D, 'floorscorched1'))); put('broken', stack(G(F, 'plating'), G(D, 'damaged3')))
put('hazard', stack(G(F, 'engine'), G(T + 'decals.dmi', 'warningline')))
put('hazardN', stack(G(F, 'engine'), G(T + 'decals.dmi', 'warningline', 'n')))
put('trimS', stack(G(F, 'floor'), tint(G(T + 'decals.dmi', 'trimline_fill'), '#EFB341')))
put('trimN', stack(G(F, 'floor'), tint(G(T + 'decals.dmi', 'trimline_fill', 'n'), '#EFB341')))
for nm, f in (('iw', 'iron_wall'), ('rw', 'reinforced_wall')):
    for s in dmi(os.path.join(R, T + f'walls/{f}.dmi')).states:
        k = int(s.split('-')[1])
        if k < 16 or k in (46, 47, 78, 79, 110, 111, 21, 23, 29, 31, 38, 39, 55, 63, 74, 75, 95, 127, 137, 139, 141, 143, 157, 159, 175, 191, 203, 207, 223, 239, 255): put(f'{nm}{k}', G(T + f'walls/{f}.dmi', s))
def front(f, base=(24, 25, 28, 255)):                       # duvar yüzü: üst görünüş sprite'ının parçalarından 40 px'lik ön yüz
    w = G(T + f'walls/{f}.dmi', f + '-12'); o = Image.new('RGBA', (32, 40), base)
    if f == 'iron_wall': o.paste(w.crop((0, 21, 32, 32)), (0, 0)); o.paste(w.crop((0, 8, 32, 24)), (0, 11)); o.paste(w.crop((0, 21, 32, 32)), (0, 25))
    else: o.paste(w, (0, 2)); o.paste(w.crop((0, 0, 32, 2)), (0, 0))
    o.paste((58, 60, 65, 255), (0, 35, 32, 36)); return ImageEnhance.Brightness(o).enhance(1.35)
put('wall', front('iron_wall')); put('wallR', front('reinforced_wall'))
b = front('reinforced_wall'); random.seed(3); bp = b.load()
for _ in range(330):
    x, y = random.randrange(32), random.randrange(40)
    for i in range(random.randrange(1, 5)):
        if x + i < 32: bp[x + i, y] = tuple(int(v * .38) for v in bp[x + i, y][:3]) + (255,)
put('wallBurn', b)
w = G(O + 'smooth_structures/reinforced_window.dmi', 'reinforced_window-12'); fr = front('iron_wall'); gl = new(32, 40)
fr.paste((0, 0, 0, 0), (0, 4, 32, 30)); fr.paste(w.crop((0, 0, 32, 6)), (0, 4)); fr.paste(w.crop((0, 26, 32, 32)), (0, 24))
fr2 = fr.load()
for y in range(10, 24):
    for x in (0, 1): fr2[x, y] = (62, 84, 96, 255); fr2[31 - x, y] = (62, 84, 96, 255)
put('winFrame', fr)
gp = gl.load()
for y in range(10, 24):
    for x in range(2, 30): s = (x + y) % 27; gp[x, y] = (205, 235, 250, 84) if s < 4 or s == 6 else (90, 165, 200, 40)
put('glass', gl)
put('girder', G(O + 'structures.dmi', 'girder')); put('lattice', G(O + 'smooth_structures/lattice.dmi', 'lattice-0'))
def airlock(name, kind):                                    # name0 kapalı … name7 açık
    A = O + f'doors/airlocks/station/{kind}.dmi'
    put(name + '0', stack(G(A, 'closed'), G(A, 'fill_closed')))
    for i in range(6): put(f'{name}{i+1}', stack(G(A, 'opening', 's', i), G(A, 'fill_opening', 's', i)))
    put(name + '7', stack(G(A, 'open'), G(A, 'fill_open')))
airlock('door', 'engineering')

# ---------------------------------------------------------------- eşyalar
im = G(O + 'machines/vending.dmi', 'snack'); put('vend', im, ImageChops.multiply(mask(G(O + 'machines/vending.dmi', 'snack-light-mask'), 150), mask(im))); trim('vend')
im = G(O + 'machines/vending.dmi', 'Cola_Machine'); put('cola', im); trim('cola')
S = O + 'machines/suit_storage.dmi'
L = G(S, 'industrial_lights_closed'); put('ssu1', stack(G(S, 'industrial'), L), mask(L))
L = G(S, 'industrial_lights_open'); put('ssu0', stack(G(S, 'industrial'), G(S, 'industrial_open'), L), mask(L))
K = O + 'machines/computer.dmi'
for nm, sc, k, st in (('console', 'power', 'power_key', 0), ('consoleRed', 'alert:2', 'power_key', 0)):
    e = G(K, sc); q = G(K, k); put(nm, stack(G(K, 'computer'), e, q), ImageChops.lighter(mask(e, 230), mask(q, 90)))
put('locker', stack(G(O + 'storage/closet.dmi', 'eng'), G(O + 'storage/closet.dmi', 'eng_door') if 'eng_door' in dmi(os.path.join(R, O + 'storage/closet.dmi')).states else new()))
put('crate', G(O + 'storage/crates.dmi', 'engi_crate')); cn = G(O + 'pipes_n_cables/canisters.dmi', '#mapme'); cg = cn.convert('L').convert('RGBA'); cg.putalpha(cn.getchannel('A')); put('canister', ImageEnhance.Brightness(tint(cg, '#ff8a3c')).enhance(1.5))
for i in (1, 5): put(f'plant{i}', G(O + 'fluff/flora/plants.dmi', f'plant-0{i}')); trim(f'plant{i}')
put('exting', G(O + 'wallmounts.dmi', 'extinguisher')); put('intercom', G(O + 'machines/wallmounts.dmi', 'intercom'))
WM = O + 'machines/wallmounts.dmi'
a = G(WM, 'fire0', 'n')                                     # arka duvardaki alarm oyunda kuzeye bakan sprite'tır
put('fireOff', stack(a, G(WM, 'fire_0', 'n')), mask(G(WM, 'fire_level_e', 'n')))
put('fireOn', tint(stack(a, G(WM, 'fire_alerting', 'n')), '#ff8a80'), mask(a, 200))
ap = G(WM, 'apc0' if 'apc0' in dmi(os.path.join(R, WM)).states else 'apc'); put('apc', ap)
po = O + 'poster.dmi'; ps = list(dmi(os.path.join(R, po)).states); put('poster', G(po, ps[5])); put('poster2', G(po, 'aspev_delam'))
for n in ('exting', 'intercom', 'fireOff', 'fireOn', 'apc', 'poster', 'poster2', 'locker', 'crate', 'canister', 'ssu1', 'ssu0', 'console', 'consoleRed'): trim(n)
tb = G(O + 'lighting.dmi', 'tube'); bb = tb.getbbox(); tb = tb.crop(bb); put('lampOff', tb)
on = tb.copy(); gm = Image.new('L', tb.size); q = on.load(); z = gm.load()
for x in range(4, tb.width - 4):
    for y in range(tb.height):
        if q[x, y][3]: q[x, y] = (255, 248, 230, 255); z[x, y] = 255
put('lampOn', on, gm)
put('peel', G(O + 'service/hydroponics/harvest.dmi', 'banana_peel')); trim('peel')
put('paper', G(O + 'service/bureaucracy.dmi', 'paper_words')); trim('paper')
put('toolbox', tint(G(O + 'storage/toolbox.dmi', 'toolbox_default'), '#d0312d')); trim('toolbox')
mt = tint(G(O + 'meteor.dmi', 'large'), '#ffc9a0'); put('meteor', ImageEnhance.Brightness(mt).enhance(2.1)); trim('meteor')
ch = G(O + 'meteor.dmi', 'small'); put('chunk', ImageEnhance.Brightness(ch).enhance(1.7)); trim('chunk')
for d in 'snew':
    for hnd in ('left', 'right'):
        f = f'icons/mob/inhands/equipment/tools_{hnd}hand.dmi'; put(f'weld_{hnd[0]}{d}', G(f, 'welder1', d))
sm = O + 'machines/engine/supermatter.dmi'
for i in range(n_frames(sm, 'sm')):
    s = G(sm, 'sm', 's', i); e = G(sm, 'sm-emissive', 's', min(i, n_frames(sm, 'sm-emissive') - 1)); put(f'sm{i}', s, mask(e, 105))
print('sm kareleri', n_frames(sm, 'sm'), dmi(os.path.join(R, sm)).states['sm']['delay'][:6])
put('rod', G(O + 'machines/engine/tesla_coil.dmi', 'grounding_rod1')); trim('rod')
put('solar', G(O + 'machines/solar.dmi', 'solar_panel_glass')); trim('solar')
PB = O + 'pipes_n_cables/!pipes_bitmask.dmi'
ns, ew = '3_3', '12_3'
st = dmi(os.path.join(R, PB)).states
if ew in st: put('pipeEW', tint(G(PB, ew), '#4aa3d8')); trim('pipeEW'); put('pipeEW2', tint(G(PB, ew), '#d8564a')); trim('pipeEW2')
else: print('boru durumları', list(st)[:60])

# ---------------------------------------------------------------- efektler
X = 'icons/effects/'
for i in range(7): e = G(X + '96x96.dmi', 'explosion', 's', i); put(f'boom{i}', e, mask(e))
for i in range(min(6, n_frames(X + 'effects.dmi', 'sparks'))): e = G(X + 'effects.dmi', 'sparks', 's', i); put(f'spark{i}', e, mask(e))
tk = G('icons/mob/effects/talk.dmi', 'default0'); put('talk', tk, mask(tk, 160)); trim('talk')

# ---------------------------------------------------------------- tek sayfada topla
def save(file, SND):
    W = 1024; x = y = rh = 0; pos = {}
    for n, (im, g) in sorted(OUT.items(), key=lambda t: -t[1][0].height):
        if x + im.width > W: x = 0; y += rh; rh = 0
        pos[n] = [x, y, im.width, im.height]; x += im.width; rh = max(rh, im.height)
    sh = Image.new('RGBA', (W, y + rh)); gs = Image.new('L', (W, y + rh))
    for n, (im, g) in OUT.items(): sh.paste(im, pos[n][:2]); gs.paste(g, pos[n][:2])
    def url(im, **k): b = io.BytesIO(); im.save(b, 'PNG', optimize=True, **k); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
    par = {n: url(G(X + 'parallax.dmi', n).quantize(64, method=Image.Quantize.FASTOCTREE)) for n in ('layer1', 'layer2', 'layer3', 'planet')}
    snd = {}; tot = 0
    for k, f in SND.items():
        p = os.path.join(R, 'sound', f)
        if not os.path.exists(p): print('ses yok:', f); continue
        d = open(p, 'rb').read(); tot += len(d); snd[k] = base64.b64encode(d).decode()
    f = os.path.join(HERE, 'src', file); open(f, 'w').write('const ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, par=par, snd=snd)) + ';\n')
    print(len(pos), 'sprite', sh.size, 'ses KB', tot // 1024, 'dosya KB', os.path.getsize(f) // 1024)

if __name__ == '__main__':
    SND = dict(horn='items/bikehorn.ogg', slip='misc/slip.ogg', doorO='machines/airlock/airlock.ogg', doorC='machines/airlock/airlockclose.ogg', boom='effects/explosion/explosion1.ogg', creak='effects/explosion/explosioncreak2.ogg',
      meteor='effects/meteorimpact.ogg', meteors='announcer/default/meteors.ogg', weld1='items/tools/welder.ogg', weld2='items/tools/welder2.ogg', weldOn='items/tools/welderactivate.ogg', weldOff='items/tools/welderdeactivate.ogg',
      calm='machines/sm/loops/calm.ogg', delam='machines/sm/loops/delamming.ogg', wind='effects/space_wind.ogg', alert='machines/fire_alarm/fire_alarm1.ogg', eng='machines/engine_alert/engine_alert1.ogg', att='announcer/default/attention.ogg', siren='effects/siren.ogg', amb='ambience/general/shipambience.ogg', flicker='effects/light_flicker.ogg', clang='effects/clang.ogg', power='announcer/default/poweron.ogg',
      **{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)})
    save('assets.js', SND)
