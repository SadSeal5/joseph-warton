"""Spin-off 1: Asistan bölümünün sprite ve seslerini forktan okur, src/asistan/assets.js üretir.
Kullanım: python tools/extract_asistan.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|plating|broken|wall|wallR|wallBurn|winFrame|glass|door\d|vend|locker|crate|canister|plant\d|exting|intercom|lamp\w+|joe_\w+|sc\d_\w|scarf0|hang\d|podB\d|bed|table|deskLamp|chair|posNT|posWork|f_(wood|darkL)|carpet\d+|blood\d|splat\d|drip\d|chunk|paper|spark\d'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: kaçan klon (makineden çıktığı gibi, gri tulumlu, sarı eldivenli), arkadaşı, güvenlikçi
GREY = [(JUMP, 'jumpsuit', '#b3b3b3'), (FEET, 'sneakers_back', '#545454'), (FEET, 'sneakers_front', '#ffffff')]
CASTA = dict(uyu=dress(BASE + COAT, eye='#d2a893'), kac=dress(BASE), asi=dress(GREY), asg=dress(GREY + [(C + 'hands.dmi', 'yellow')]),
    ark=dress(GREY, hr=cut('spiky', '#b5602c'), skin='#c98f68', eye='#2c4a2a'),
    guv=dress([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], [(HAT, 'secsoft')], hr=cut('crewcut', '#3a2a1c'), skin='#e2b795'))
for n, f in CASTA.items(): person(n, f)
for i in range(3):                                          # oyundaki çarpılma: gövde simsiyah olur, üstünde iskelet yanar
    b = CASTA['asi']('s')[0]; b = Image.composite(Image.new('RGBA', b.size, (8, 8, 12, 255)), new(), mask(b)); e = G(HU + 'human.dmi', 'electrocuted_base', 's', i); put(f'sok{i}_s0', stack(b, e), mask(e, 50))
IH = 'icons/mob/inhands/equipment/toolbox_{}hand.dmi'
for d in 'snew':
    for h in ('left', 'right'): put(f'tbox_{h[0]}{d}', G(IH.format(h), 'toolbox_blue', d))

# ---------------------------------------------------------------- kapılar: reddeden üç kapı ve bakım kapısı
for n, k in (('doorSec', 'security'), ('doorMed', 'medical'), ('doorCmd', 'command'), ('doorMnt', 'maintenance')): airlock(n, k)
OV = O + 'doors/airlocks/station/overlays.dmi'
e = G(OV, 'lights_denied'); put('ret', e, mask(e, 255))

# ---------------------------------------------------------------- dolaplar: açık hâl, gövdenin üstüne binen katmandır
CLO = O + 'storage/closet.dmi'
for n, s, dr in (('dolap', 'generic', 'grey_door'), ('mdolap', 'eng', 'eng_elec_door')):
    im = G(CLO, s); bx = stack(im, G(CLO, s + '_open'), G(CLO, dr)).getbbox()
    put(n, stack(im, G(CLO, dr)).crop(bx)); put(n + 'A', stack(im, G(CLO, s + '_open')).crop(bx))


# ---------------------------------------------------------------- eşyalar
put('eldiven', G(O + 'clothing/gloves.dmi', 'yellow')); trim('eldiven')
put('alet', G(O + 'storage/toolbox.dmi', 'blue')); trim('alet')
VM = O + 'machines/vending.dmi'; e = G(VM, 'red_cola-light-mask'); im = G(VM, 'red_cola'); put('kola', im, ImageChops.multiply(mask(e, 130), mask(im))); trim('kola')
put('kutu', G(O + 'drinks/soda.dmi', 'cola')); trim('kutu'); put('fener', G(O + 'lighting.dmi', 'lantern-on')); trim('fener')
JA = O + 'service/janitor.dmi'; put('kova', stack(G(JA, 'mopbucket'), G(JA, 'mopbucket_water'))); trim('kova'); put('paspas', G(JA, 'mop')); trim('paspas'); put('copt', G(JA, 'trashbag3')); trim('copt')
put('minder', G(O + 'bed.dmi', 'dirty_mattress')); trim('minder')
o = Image.new('RGBA', (32, 32), (46, 47, 54, 255)); q = o.load()   # otomatın arkası: düz sac, havalandırma ızgarası
for y in range(32):
    for x in range(32):
        if x in (0, 31) or y in (0, 31): q[x, y] = (24, 24, 29, 255)
        elif 6 <= x <= 25 and 5 <= y <= 14 and y % 2: q[x, y] = (22, 22, 27, 255)
        elif 20 <= y <= 27 and 9 <= x <= 22: q[x, y] = (62, 60, 58, 255) if (x + y) % 5 else (190, 160, 40, 255)
put('sac', o)
for i in range(4, 9): put(f'hang{i}', hang(i * 3 - 1))

SOUNDSA = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'flicker', 'clang', 'bonk', 'urk', 'blood', 'fall', 'beep', 'ratchet', *(f'step{i}' for i in range(1, 6)))},
    'spark1': 'effects/sparks/sparks1.ogg', 'spark3': 'effects/sparks/sparks3.ogg', 'ret': 'machines/beep/deniedbeep.ogg', 'dolO': 'machines/closet/closet_open.ogg', 'dolC': 'machines/closet/closet_close.ogg', 'horla': 'mobs/humanoids/human/snore/snore_male2.ogg',
    'hapsu': 'mobs/humanoids/human/sneeze/male_sneeze1.ogg', 'coin': 'machines/coindrop.ogg', 'bang': 'effects/bang.ogg', 'telk': 'items/tools/wirecutter.ogg', 'slip': 'misc/slip.ogg', 'creak': 'effects/creak/creak3.ogg'}
for k in list(SOUNDSA):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDSA[k])): print('SES YOK', k, SOUNDSA.pop(k))
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 6), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a.crop((0, 0, min(32, a.width), min(32, a.height))), (0, max(0, 32 - a.height)))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in CASTA:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n not in ('ark', 'guv', 'uyu') else []), *([OUT['tbox_r' + d][0]] if n == 'asi' else []))
        for n in ('sok0_s0', 'sok1_s0', 'sok2_s0', 'doorSec0', 'doorMed0', 'doorCmd0', 'doorMnt0', 'doorMnt4', 'ret', 'dolap', 'dolapA', 'mdolap', 'mdolapA', 'eldiven', 'alet', 'kola', 'kutu', 'fener', 'kova', 'paspas', 'copt', 'minder', 'scarf0', 'podB0'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('asistan/assets.js', SOUNDSA)
