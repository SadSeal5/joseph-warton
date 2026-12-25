"""Final: Son Kopya. Bütün bölümlerin karakterlerini bir araya toplar, src/final/assets.js üretir.
Kullanım: python tools/extract_final.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)
Her bölüm ortak havuzu kendine göre süzüyor ve bazı adlar çakışıyor (iki ayrı 'muh', 'grd' gibi); bu yüzden havuz arada tazelenir ve gerekenler tek tek alınır."""
import importlib, re
import extract_joseph as J
TEMEL = dict(J.OUT); AL = {}
def al(mod, desen, **ad):                                   # bölümden adları desene uyanları al; ad: eski önek -> yeni önek
    J.OUT.clear(); J.OUT.update(TEMEL); m = importlib.import_module('extract_' + mod)
    for k, v in J.OUT.items():
        if re.fullmatch(desen, k):
            p = k.split('_')[0]; AL[ad.get(p, p) + k[len(p):]] = v
    return m
al('hain', r'hain_\w+|es_\w+|grd2_\w+', grd2='grd')
al('anomali', r'rd_\w+'); al('muhendis', r'muh_\w+'); al('madenci', r'mad_\w+|chest\w*|sandik\w*'); al('rahip', r'rah_\w+|shad')
al('kaptan', r'kap_\w+|pal_\w+|horn_\w+|kabuk|muz'); al('mahkum', r'guv2?_\w+|mahU?_\w+|dok_\w+|bip\w*|ilan|izgara|ilacD|doorSec\d|doorMed\d|f_sec|cop\w*'); al('temizlikci', r'tem_\w+|mop_\w+|kova|tabela'); al('asistan', r'uyu_\w+|kac_\w+|asi_\w+|asg_\w+')
al('dedektif', r'det_\w+|z(mad|ztem|tem|hain|kar|dok|grd)_\w+|revolver|nail|hang[4-8BJ]|scarf\d')
al('barmen', r'bar_\w+|bViski')                                  # dedektiften sonra: o modülü kendisi de yüklüyor
from extract_joseph import *

KEEP = (r'(iw|rw)\d+|floor|dark|plating|broken|wall|wallR|wallBurn|winFrame|glass|white|blob|halo|door\d|vend|cola|locker|crate|canister|plant\d|exting|intercom|fireO\w+|lamp\w+|paper|toolbox|joe_\w+|bot_\w+|sci_\w+|sec_\w+|cap_\w+|sc\d_\w|scarf\d|hang\d|'
        r'pod0|podA\d|podB\d|bed|table|deskLamp|chair|chip|comm|command|posHelp|posSafe|posWork|posNT|f_(wood|white|darkL)|carpet\d+|blood\d|splat\d|drip\d|muzzle')
OUT.clear(); OUT.update({k: v for k, v in TEMEL.items() if re.fullmatch(KEEP, k)}); OUT.update(AL)

# ---------------------------------------------------------------- sığınak: kirli yatak, erişte kabı, el feneri, tebeşir çizikleri, duvardaki delik
put('dosek', G(O + 'bed.dmi', 'dirty_mattress')); trim('dosek'); put('eriste', G(O + 'drinks/drinks.dmi', 'ramen')); trim('eriste')
im = G(O + 'lighting.dmi', 'flashlight-on'); g = Image.new('L', im.size); q = im.load(); p = g.load()
for y in range(32):
    for x in range(32):
        r, gr, b, a = q[x, y]
        if a and r > 200 and gr > 190: p[x, y] = 255
put('fener', im, g); trim('fener')
CD = 'icons/effects/crayondecal.dmi'
for n, s in (('cizik', 'shortline'), ('cizikE', '/')): put(n, tint(G(CD, s), '#e8e2d4')); trim(n)
put('delik', G('icons/effects/effects.dmi', 'bullet_hole')); trim('delik'); put('ortu', G(O + 'bedsheets.dmi', 'sheetwhite')); trim('ortu'); put('yatak', G(O + 'bed.dmi', 'bed')); trim('yatak')   # örtüsüz yatak: örtü, uyuyanın üstüne ayrı binsin
for d in 'snew':
    for h in ('left', 'right'): im = G(f'icons/mob/inhands/items/devices_{h}hand.dmi', 'flashlight-on', d); put(f'fen_{h[0]}{d}', im); im = G(f'icons/mob/inhands/equipment/tools_{h}hand.dmi', 'drill', d) if 'drill' in dmi(os.path.join(R, f'icons/mob/inhands/equipment/tools_{h}hand.dmi')).states else None; im and put(f'mat_{h[0]}{d}', ImageEnhance.Brightness(im).enhance(1.4))

# ---------------------------------------------------------------- 2. perde: kantin
person('asc', dress([(JUMP, 'jumpsuit', '#e4e4e4'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'chef')], [(C + 'head/utility.dmi', 'chef')], hr=cut('bob', '#a5432a'), skin='#c98f68', eye='#241510'))
TB = O + 'smooth_structures/table.dmi'
for n, s in (('masaS', 'table-4'), ('masaO', 'table-12'), ('masaD', 'table-8')): put(n, G(TB, s))
SK = O + 'service/kitchen.dmi'; put('tencere', stack(G(SK, 'pot'), tint(G(SK, 'pot_filling_overlay'), '#d8321e'))); trim('tencere'); put('ocak', G(O + 'machines/kitchen_stove.dmi', 'stove')); trim('ocak')
SS = O + 'food/soupsalad.dmi'; put('corba', G(SS, 'tomatosoup')); trim('corba'); put('kase', G(SS, 'bowl')); trim('kase'); put('tabure', G(O + 'chairs.dmi', 'stool')); trim('tabure')
f_ = T + 'floors.dmi'; put('f_cafe', G(f_, 'cafeteria'))

# ---------------------------------------------------------------- revir
ME = O + 'medical/'; put('sedye', G(ME + 'medical_bed.dmi', 'med_up', 'e')); trim('sedye'); put('goz', G(O + 'signs.dmi', 'eyechart')); trim('goz'); put('etiket', G(O + 'signs.dmi', 'morgue')); trim('etiket')
BU = O + 'service/bureaucracy.dmi'; put('dosya', G(BU, 'filingcabinet')); trim('dosya')
CM = O + 'machines/computer.dmi'; e = G(CM, 'medcomp'); put('ekran', stack(G(CM, 'computer'), e, G(CM, 'med_key')), mask(e, 230)); trim('ekran')

# ---------------------------------------------------------------- 3. perde: morg, kaçan klonların çekmecedeki (gözleri kapalı) hâlleri, büyüyen kablolar
KAPALI = '#d2a893'; GRI = [(JUMP, 'jumpsuit', '#b3b3b3'), (FEET, 'sneakers_back', '#545454'), (FEET, 'sneakers_front', '#ffffff'), (C + 'hands.dmi', 'yellow')]; ONLUK = [(C + 'under/medical.dmi', 'scrubsblue'), (FEET, 'laceups')]
SPS = C + 'under/shorts_pants_shirts.dmi'
def barU(d): o = wear(body(d, SKIN, KAPALI), d, [(SPS, s, c) for s, c in (('buttondown', '#EEEEEE'), ('buckle', '#CBDBFC'), ('belt', '#17171B'), ('slacks', '#222227'))]); o = wear(o, d, [(FEET, 'laceups'), (ARM, 'armoralt')], SKIN); hair(o, d); return o, None
for n, f in dict(asgU=dress(GRI, eye=KAPALI), barU=barU, dr=dress(ONLUK), drU=dress(ONLUK, eye=KAPALI)).items(): person(n, f)
from extract_dedektif import bitten, ZE                      # yüklü modül; yalnız işlevleri alınıyor
for h in ('left', 'right'):                              # changelingin kolu
    for d in 'snew': put(f'kol_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/antag/changeling_{h}hand.dmi', 'arm_blade', d)).enhance(1.25))
person('zrah', bitten(dress([(C + 'under/civilian.dmi', 'chaplain'), (FEET, 'laceups'), (C + 'suits/chaplain.dmi', 'habit')], **ZE), 31, 13))
for d in 'snew': im, g = OUT[f'zrah_{d}0']; OUT[f'zrah_{d}0'] = (Image.merge('RGBA', [c.point(lambda v: min(255, int(v + 14 * (1 - v / 255)))) for c in im.split()[:3]] + [im.getchannel('A')]), g)
ST = O + 'structures.dmi'
for n, s in (('morgA', 'morgue0'), ('morgB', 'morgue1'), ('morgO', 'morgue2')): im = G(ST, s, 's'); put(n, im, glowing(im)); trim(n)
put('tepsi', G(ST, 'morguet', 's')); trim('tepsi'); put('dosyaA', G(BU, 'filingcabinet-open').crop(G(BU, 'filingcabinet').getbbox()))
KB = O + 'pipes_n_cables/layer_cable.dmi'                   # düz kablo ve ucu; perde3 bunları yol boyunca uzatır
for v in ((2,), (4, 8)): im = G(KB, 'l2-' + '-'.join(map(str, v))); put(f'kb{sum(v)}', im, mask(im, 150))

GR = 'effects/hallucinations/'; RV = 'items/weapons/gun/revolver/'
SOUNDSF = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'flicker', 'clang', 'bonk', 'squeak', 'urk', 'urk2', 'blood', 'fall', 'insert', 'error', 'sparks', 'ding', 'beep', 'siren', *(f'step{i}' for i in range(1, 6)))},
    'growl1': GR + 'growl1.ogg', 'growl2': GR + 'growl2.ogg', 'wail': GR + 'wail.ogg', 'rev': RV + 'shot_alt.ogg', 'spin': RV + 'spin1.ogg', 'dry': RV + 'dry_fire.ogg', 'saber': 'items/weapons/saberon.ogg', 'zippo': 'items/lighter/zippo_on.ogg',
    'duvar': 'effects/stonedoor_openclose.ogg', 'matkap': 'items/tools/drill_use.ogg', 'kalem': 'effects/writing_pen/writing_pen1.ogg', 'horul1': 'mobs/humanoids/human/snore/snore_male1.ogg', 'horul2': 'mobs/humanoids/human/snore/snore_male3.ogg', 'creak': 'effects/creak/creak3.ogg', 'powd': 'machines/terminal/terminal_off.ogg', 'acil': 'machines/terminal/terminal_on.ogg', 'islem': 'machines/terminal/terminal_processing.ogg',
    'tepsiS': 'effects/roll.ogg', 'kilit': 'items/deconstruct.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'dosyaS': 'machines/closet/closet_open.ogg', 'ruh': 'effects/ghost2.ogg',
    'honk': 'items/bikehorn.ogg', 'slip': 'misc/slip.ogg', 'laugh': 'mobs/humanoids/human/laugh/manlaugh1.ogg', 'laugh2': 'mobs/humanoids/human/laugh/manlaugh2.ogg', 'scream1': SOUNDS['scream1'], 'scream5': SOUNDS['scream5'], 'bip': 'machines/beep/twobeep_high.ogg', 'coin': 'machines/coindrop.ogg', 'slosh': 'effects/slosh.ogg', 'ic': 'items/drink.ogg', 'agla': 'mobs/humanoids/human/cry/male_cry2.ogg', 'cam': 'items/handling/materials/glass_drop.ogg'}
for k in list(SOUNDSF):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDSF[k])): print('SES YOK', k, SOUNDSF.pop(k))
if __name__ == '__main__':
    print(sorted({k.split('_')[0] for k in AL}))
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 40 * S * 5), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new(32, 40)
            for a in l: a = a.crop((0, 0, min(32, a.width), min(40, a.height))); o.alpha_composite(a, (0, 40 - a.height))
            im.alpha_composite(o.resize((32 * S, 40 * S), 0), (i % 12 * 32 * S, i // 12 * 40 * S)); i += 1
        for n in ('hain', 'rd', 'muh', 'mad', 'rah', 'kap', 'tem', 'det', 'uyu', 'kac', 'asi', 'grd', 'zmad', 'ztem', 'zhain', 'zkar', 'zdok', 'zgrd'):
            if n + '_s0' in OUT: show(OUT[n + '_s0'][0])
            else: print('YOK', n)
        for n in ('joe', 'joe'): show(OUT[n + '_w0'][0], *([OUT['fen_lw'][0]] if 'fen_lw' in OUT else []), *([OUT['mat_rw'][0]] if 'mat_rw' in OUT else []))
        for n in ('dosek', 'eriste', 'fener', 'cizik', 'cizikE', 'delik', 'ortu', 'nail', 'revolver', 'hang8', 'hangB', 'hangJ', 'shad', *(k for k in AL if re.match('chest|sandik', k))): show(OUT[n][0])
        im.save(sys.argv[2])
    save('final/assets.js', SOUNDSF)
