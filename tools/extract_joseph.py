"""Joseph Warton filminin sprite ve seslerini forktan okur, src/joseph/assets.js üretir.
Kullanım: python tools/extract_joseph.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
import re
from extract import *

KEEP = r'(iw|rw)\d+|floor|dark|engine|plating|scorch|broken|hazardN?|wall|wallR|wallBurn|winFrame|glass|door\d|vend|cola|locker|crate|canister|plant\d|exting|intercom|fireO\w+|apc|lamp\w+|paper|toolbox|sm\d|rod|boom\d|spark\d|console(Red)?|chunk'
for k in list(OUT):
    if not re.fullmatch(KEEP, k) or re.fullmatch(r'(iw|rw)(\d\d\d|[2-9]\d|1[6-9])', k): del OUT[k]
airlock('door', 'public'); airlock('doorCmd', 'command')      # oyunun varsayılan kapısı ve köprünün mavi kapısı

# ---------------------------------------------------------------- insanlar (atkı ayrı katman: siyahtan kırmızıya boyanıyor)
def cut(style, color):                                      # oyundan başka bir saç, istenen renkte
    return lambda o, d: o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_' + style, d), color))
def glowing(im):                                     # parlak kırmızı/yeşil pikseller ışır
    g = Image.new('L', im.size); gp = g.load(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = p[x, y]
            if a > 60 and (max(r, gr, b) - min(r, gr, b) > 150 or min(r, gr, b) > 235): gp[x, y] = 255
    return g
FEET = C + 'feet.dmi'; HAT = C + 'head/hats.dmi'; ARM = C + 'suits/armor.dmi'; EYE = C + 'eyes.dmi'; JUMP = C + 'under/color.dmi'
def dress(layers, top=(), hr=True, eye='#161616', skin=SKIN):
    def f(d):
        o = wear(body(d, skin, eye), d, layers, skin)
        wear(o, d, [l for l in top if l[0] == EYE and d != 'n'])                # oyunda gözlük saçın altında, şapka üstünde
        if hr: (hr if callable(hr) else hair)(o, d)
        return wear(o, d, [l for l in top if l[0] != EYE]), None
    return f
BASE = [(JUMP, 'jumpsuit', '#33363c'), (FEET, 'laceups')]; BOOTS = 'jackboots_sec' if 'jackboots_sec' in dmi(os.path.join(R, FEET)).states else 'jackboots'
CAST = dict(joe=dress(BASE + COAT), sci=dress(BASE + COAT, [(EYE, 'sun')]),
    bot=dress([(C + 'under/civilian.dmi', 'hydroponics'), (FEET, 'laceups'), (C + 'suits/utility.dmi', 'apron')]),
    sec=dress([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')]),
    cap=dress([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], [(HAT, 'captain')]),
    op=dress([(M, f'syndicate-{p}-sealed') for p in ('chestplate', 'gauntlets', 'boots', 'control', 'helmet')], hr=False),
    dealer=dress([(JUMP, 'jumpsuit', '#26262b'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'noir_trenchcoat')], [(EYE, 'sun'), (HAT, 'fedora')], hr=False, skin='#c99a7c'))
for n, f in CAST.items(): person(n, f)

def scarf(base, stripe, k, seed=5):                         # k 0..1: kan boyundan (üstten) aşağı, leke leke yayılır
    out = new(*base.size); random.seed(seed); q = out.load()
    b, s = base.load(), stripe.load(); box = stack(base, stripe).getbbox(); top, bot = box[1], box[3]
    for y in range(base.height):
        for x in range(base.width):
            n = random.random(); c = s[x, y] if s[x, y][3] > 60 else b[x, y]
            if c[3] < 60: continue
            wet = (y - top) / max(1, bot - top) * .62 + n * .36 < k * 1.02; edge = not wet and (y - top) / max(1, bot - top) * .62 + n * .36 < k * 1.02 + .1 and k > 0
            t = (('#26181b' if wet else '#1b1a1f') if s[x, y][3] > 60 else ('#D91414' if wet else '#6d0d10' if edge else '#3d3b44'))
            q[x, y] = tuple(int(v * w / 255) for v, w in zip(c[:3], rgb(t))) + (255,)
    return out
for d in 'snew':
    hm = G(HU + 'human_face.dmi', 'hair_bedhead', d).getchannel('A')
    for i in range(9):
        o = scarf(G(C + 'neck.dmi', 'large_scarf_base', d), G(C + 'neck.dmi', 'large_scarf_stripe', d), i / 8)
        o.paste((0, 0, 0, 0), (0, 0), hm.point(lambda a: 255 if a > 60 else 0)); put(f'sc{i}_{d}', o)
IT = O + 'clothing/neck.dmi'
for i in (0, 8): put(f'scarf{i}', scarf(G(IT, 'large_scarf_base'), G(IT, 'large_scarf_stripe'), i / 8)); trim(f'scarf{i}')
def hang(seed):                                             # duvarda asılı atkı: giyilenin aynı renk bloklarıyla iki uç
    random.seed(seed); o = new(14, 32); q = o.load(); la, lb = 24 + random.randrange(4), 19 + random.randrange(4)
    for x0, ln, off in ((2, la, 0), (7, lb, 2)):
        for y in range(3, 3 + ln):
            for x in range(x0, x0 + 5):
                r = ((y + off) // 4) % 2 == 0; v = (.72 if x == x0 + 4 else 1.08 if x == x0 + 1 else .92) * (.9 + random.random() * .2)
                c = (206, 20, 20) if r else (40, 25, 29); q[x, y] = tuple(min(255, int(k * v)) for k in c) + (255,)
        for x in range(x0, x0 + 5, 2): q[x, 3 + ln] = (120, 12, 14, 255)
    for x in range(3, 11): q[x, 2] = (150, 14, 16, 255)
    for x in (6, 7): q[x, 0] = q[x, 1] = (170, 176, 184, 255)
    return o
for i in range(4): put(f'hang{i}', hang(i + 2))
im = CAST['sci']('s')[0]; im.alpha_composite(OUT['sc8_s'][0]); random.seed(9); order = {(x, y): random.random() * .55 + y / 32 * .45 for y in range(32) for x in range(32)}
for i in range(7):                                          # kristale değen klon: önce akkor, sonra kül
    k = i / 6; o = new(); q = o.load(); p = im.load(); g = Image.new('L', (32, 32)); gp = g.load()
    for (x, y), v in order.items():
        if p[x, y][3] and v > k * 1.05:
            h = max(0, 1 - (v - k) * 7); q[x, y] = tuple(int(a * (1 - h) + b * h) for a, b in zip(p[x, y][:3], (255, 196, 96))) + (255,); gp[x, y] = int(255 * h)
        elif p[x, y][3] and k > .3 and y > 27 - (1 - k) * 3 and (x + y) % 2: q[x, y] = (70, 66, 64, 255)
    put(f'ash{i}', o, g)

# ---------------------------------------------------------------- hikayenin eşyaları
CL = O + 'machines/cloning.dmi'
def pod(name, st, fr, k):
    im = G(CL, st, 's', fr); g = Image.new('L', im.size); gp = g.load(); p = im.load()
    for y in range(32):
        for x in range(32):
            r, gr, b, a = p[x, y]
            if a > 60 and max(r, gr, b) - min(r, gr, b) > 60: gp[x, y] = 220 if gr > 190 and r < 90 else k
    put(name, im, g); trim(name)
pod('pod0', 'pod_0', 0, 0)
for i in range(4): pod(f'podA{i}', 'pod_1', i, 95); pod(f'podB{i}', 'pod_g', i, 120)
put('chip', G(O + 'devices/circuitry_n_data.dmi', 'skillchip')); trim('chip'); put('disk', G(O + 'devices/floppy_disks.dmi', 'nucleardisk')); trim('disk'); put('cash', G(O + 'economy.dmi', 'spacecash100_4')); trim('cash')
put('bed', stack(G(O + 'bed.dmi', 'bed'), G(O + 'bedsheets.dmi', 'sheetgrey'))); trim('bed')
put('table', G(O + 'smooth_structures/wood_table.dmi', 'wood_table-0')); trim('table'); put('deskLamp', G(O + 'lighting.dmi', 'lamp-on')); trim('deskLamp')
put('chair', G(O + 'chairs.dmi', 'comfychair')); trim('chair'); put('bridgeChair', G(O + 'chairs.dmi', 'shuttle_chair')); trim('bridgeChair')
for n, s in (('posNT', 'nanotrasen_logo'), ('posHelp', 'help_others'), ('posSafe', 'here_for_your_safety'), ('posWork', 'work_for_a_future')): 
    if s in dmi(os.path.join(R, O + 'poster.dmi')).states: put(n, G(O + 'poster.dmi', s)); trim(n)
    else: print('poster yok', s)
for n, sc in (('comm', 'comm'), ('commRed', 'alert:2'), ('command', 'command')): e = G(K, sc); q = G(K, 'power_key'); put(n, stack(G(K, 'computer'), e, q), ImageChops.lighter(mask(e, 230), mask(q, 90))); trim(n)
V = 'icons/mob/spacevines.dmi'
for i in (1, 2, 3): put(f'vineL{i}', G(V, f'Light{i}')); put(f'vineM{i}', G(V, f'Med{i}')); put(f'vineH{i}', G(V, f'Hvy{i}'))
put('bud', G(V, 'bud0')); trim('bud')
for d in 'sew': put(f'trap_{d}', G(V, 'venus_human_trap', d))
put('tray', G(O + 'service/hydroponics/equipment.dmi', 'hydrotray3')); trim('tray')
for n, f, s in (('sunf', 'growing_flowers', 'sunflower-harvest'), ('toma', 'growing_fruits', 'tomato-harvest'), ('wheat', 'growing', 'wheat-harvest')): put(n, G(O + f'service/hydroponics/{f}.dmi', s)); trim(n)
im = G(O + 'machines/vending.dmi', 'hydrobe'); put('hydrobe', im); trim('hydrobe')
for d in 'ew': put(f'mouse_{d}', G('icons/mob/simple/animal.dmi', 'mouse_gray', d)); trim(f'mouse_{d}')
for d in 'snew':
    for h in ('left', 'right'):
        put(f'wrench_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/equipment/tools_{h}hand.dmi', 'wrench', d)).enhance(1.8))
        put(f'l6_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/weapons/guns_{h}hand.dmi', 'l6closedmag', d)).enhance(1.6))
FL = T + 'floors.dmi'
for n, s in (('wood', 'wood'), ('white', 'white'), ('cafe', 'cafeteria'), ('darkL', 'dark_large'), ('grass0', 'grass0'), ('grass1', 'grass1'), ('grass2', 'grass2'), ('dirt', 'dirt')): put('f_' + n, G(FL, s))
for c in ('carpet', 'carpet_royalblue'):
    for s in (38, 110, 74, 55, 255, 203, 21, 157, 137): put(f'{c}{s}', G(T + f'floors/{c}.dmi', f'{c}-{s}'))
B = 'icons/effects/blood.dmi'; BL = '#a80c0f'
for i in (1, 3, 5): put(f'blood{i}', tint(G(B, f'floor{i}'), BL))
for i in (1, 3): put(f'splat{i}', tint(G(B, f'splatter{i}'), BL))
for i in range(1, 6): put(f'drip{i}', tint(G(B, f'drip{i}'), BL))
mz = G(X + 'effects.dmi', 'firing_effect'); put('muzzle', mz, mask(mz)); trim('muzzle')
print(len(OUT), 'parça;', 'bot:', BOOTS)

SOUNDS = {k: v for k, v in dict(doorO='machines/airlock/airlock.ogg', doorC='machines/airlock/airlockclose.ogg', boom='effects/explosion/explosion1.ogg', weld='items/tools/welder.ogg', ratchet='items/tools/ratchet.ogg',
    delam='machines/sm/loops/delamming.ogg', siren='effects/siren.ogg', flicker='effects/light_flicker.ogg', clang='effects/clang.ogg', bonk='effects/bonk.ogg', squeak='mobs/non-humanoids/mouse/mousesqueek.ogg',
    scream1='mobs/humanoids/human/scream/malescream_1.ogg', scream5='mobs/humanoids/human/scream/malescream_5.ogg', urk='mobs/humanoids/human/scream/malescream_3.ogg', urk2='mobs/humanoids/human/scream/malescream_6.ogg',
    bite='items/weapons/bite.ogg', shot='items/weapons/gun/l6/shot.ogg', rack='items/weapons/gun/l6/l6_rack.ogg', dust='effects/supermatter.ogg', blood='effects/wounds/blood2.ogg', fall='effects/bodyfall/bodyfall2.ogg',
    insert='machines/terminal/terminal_insert_disc.ogg', error='machines/terminal/terminal_error.ogg', sparks='effects/sparks/sparks2.ogg', ding='machines/ding.ogg', cash='effects/kaching.ogg',
    knock='effects/glass/glassknock.ogg', beep='machines/terminal/terminal_prompt_confirm.ogg', punch='items/weapons/punch1.ogg', trap='mobs/non-humanoids/venus_trap/venus_trap_hurt.ogg', eng='machines/engine_alert/engine_alert1.ogg', laugh='mobs/humanoids/human/laugh/manlaugh1.ogg',
    **{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)}).items()}
if __name__ == '__main__':
  if len(sys.argv) > 2:                                       # önizleme
      names = [f'{c}_{d}0' for c in CAST for d in 'snew']; S = 5; im = Image.new('RGBA', (32 * S * 14, 32 * S * 5), (92, 92, 92, 255)); i = 0
      def show(*l):
          global i
          o = new()
          for a in l: o.alpha_composite(a, (0, 32 - a.height) if a.height < 32 else (0, 0))
          im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 14 * 32 * S, i // 14 * 32 * S)); i += 1
      for n in names: show(OUT[n][0], *([OUT[f'sc{0 if n[:3] == "joe" else 8}_{n.split("_")[1][0]}'][0]] if n[:2] not in ('op', 'de') else []))
      for l in range(9): show(OUT['joe_s0'][0], OUT[f'sc{l}_s'][0])
      for n in ('hang0', 'hang1', 'scarf0', 'scarf8', 'pod0', 'podA0', 'podB1', 'ash1', 'ash2', 'ash3', 'ash5', 'bed', 'chair', 'comm', 'command', 'blood1', 'drip3', 'chip', 'disk', 'mouse_e', 'trap_w', 'tray', 'sunf', 'toma', 'l6_ls', 'f_grass0', 'f_wood', 'muzzle'): show(OUT[n][0])
      im.save(sys.argv[2])
  save('joseph/assets.js', SOUNDS)
