"""Klon 5: Hain bölümünün sprite ve seslerini forktan okur, src/hain/assets.js üretir.
Kullanım: python tools/extract_hain.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|dark|plating|broken|wall|wallR|wallBurn|winFrame|glass|crate|canister|plant\d|lamp\w+|paper|toolbox|joe_\w+|sc\d_\w|scarf\d|hang\d|podB\d|bed|table|deskLamp|chair|posHelp|posSafe|locker|f_(wood|darkL)|carpet\d+|blood\d|splat\d|drip\d|muzzle|fireO\w+|intercom|spark\d'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar
MASK = C + 'mask.dmi'; HELM = C + 'head/helmet.dmi'; SEC = C + 'under/security.dmi'
GUARD = [(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')]
CAST5 = dict(hain=dress([(C + 'under/syndicate.dmi', 'syndicate'), (FEET, BOOTS)]),
    asci=dress([(JUMP, 'jumpsuit', '#e4e4e4'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'chef')], [(C + 'head/utility.dmi', 'chef')], hr=cut('shorthair2', '#5a3a22'), skin='#e8b896'),
    mim=dress([(C + 'under/civilian.dmi', 'mime'), (FEET, 'laceups'), (C + 'suits/utility.dmi', 'suspenders')], [(MASK, 'mime')], hr=cut('business', '#2b2b30'), skin='#f3e6dd'),
    grd1=dress(GUARD, [(HELM, 'helmet')], hr=False, skin='#d9a27c'), grd2=dress(GUARD, [(HAT, 'secsoft')], hr=cut('crewcut', '#3a2a1c'), skin='#8a5a3c'),
    grd3=dress(GUARD, [(HELM, 'helmet')], hr=False, skin='#ffd9c2'),
    hos=dress([(SEC, 'rhos'), (FEET, BOOTS), (ARM, 'hostrench')], [(EYE, 'sun'), (HAT, 'hoscap')], hr=cut('crewcut', '#6b6b70'), skin='#e0b08e'))
for n, f in CAST5.items(): person(n, f)

# ---------------------------------------------------------------- silahlar
IH = 'icons/mob/inhands/weapons/'
for d in 'snew':
    for h in ('left', 'right'):
        im = G(IH + f'swords_{h}hand.dmi', 'e_sword_on_red', d); put(f'es_{h[0]}{d}', im, mask(im, 255))
        for n, s, k in (('gun', 'gun', 1.9), ('c20', 'c20r', 1.7), ('las', 'laser', 1), ('hosg', 'hoslaserkill4', 1.2)):
            im = G(IH + f'guns_{h}hand.dmi', s, d); put(f'{n}_{h[0]}{d}', ImageEnhance.Brightness(im).enhance(k), glowing(im) if n == 'hosg' else None)
WE = O + 'weapons/'; GU = WE + 'guns/'
im = G(WE + 'transforming_energy.dmi', 'e_sword_on_red'); put('esOn', im, mask(im, 255)); trim('esOn'); put('esOff', G(WE + 'transforming_energy.dmi', 'e_sword')); trim('esOff')
for n, l in (('revolver', ('revolver',)), ('c20r', ('c20r', 'c20r_mag')), ('pistol', ('pistol', 'pistol_bolt', 'pistol_mag'))):   # oyun sürgü ve şarjörü ayrı katman çizer
    put(n, ImageEnhance.Brightness(stack(*(G(GU + 'ballistic.dmi', s) for s in l))).enhance(1.35)); trim(n)
for n, f, s in (('laser', 'projectiles', 'laser'), ('lasHit', 'projectiles_impact', 'impact_laser')): im = G(GU + f + '.dmi', s); put(n, im, mask(im, 255)); trim(n)

# ---------------------------------------------------------------- güvenlik odası ve eşyalar
airlock('door', 'public'); airlock('doorSec', 'security'); airlock('doorHos', 'command')
f = G(FL, 'dark_large'); put('f_sec', f)
for d in 'ns': put(f'f_sec{d}', stack(f, tint(G(T + 'decals.dmi', 'trimline_fill', d), '#DE3A3A')))
e = G(K, 'security'); q = G(K, 'security_key'); put('comSec', stack(G(K, 'computer'), e, q), ImageChops.lighter(mask(e, 230), mask(q, 90))); trim('comSec')
CB = O + 'storage/closet.dmi'; put('lockSec', stack(G(CB, 'sec'), G(CB, 'sec_door'))); trim('lockSec')
put('office', G(O + 'chairs.dmi', 'officechair_dark', 's')); trim('office')
put('donuts', G(O + 'food/donuts.dmi', 'donutbox_open')); trim('donuts'); put('donut', G(O + 'food/donuts.dmi', 'donut_pink')); trim('donut')
put('desk', G(O + 'smooth_structures/reinforced_table.dmi', 'reinforced_table-0') if os.path.exists(os.path.join(R, O + 'smooth_structures/reinforced_table.dmi')) else OUT['table'][0]); trim('desk')
for n, s in (('posObey', 'obey'), ('posLogo', 'security_logo'), ('posDonut', 'donut_corp'), ('posSyn', 'syndicate_recruitment')): put(n, G(O + 'poster.dmi', s)); trim(n)
for n, s in (('syn', 'syndicrate'), ('synOpen', 'syndicrateopen')): put(n, G(O + 'storage/crates.dmi', s)); trim(n)
P = O + 'devices/modular_pda.dmi'; im = stack(G(P, 'pda_base'), G(P, 'pda_screen_borders'), G(P, 'pda_buttons')) if 'pda' not in dmi(os.path.join(R, P)).states else G(P, 'pda'); put('pda', im, mask(im, 60)); trim('pda')
put('hang4', hang(11))

SOUNDS5 = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'boom', 'siren', 'flicker', 'clang', 'urk', 'scream1', 'scream5', 'rack', 'blood', 'fall', 'insert', 'error', 'sparks', 'ding', 'beep', 'eng', *(f'step{i}' for i in range(1, 6)))},
    'saberOn': 'items/weapons/saberon.ogg', 'saberOff': 'items/weapons/saberoff.ogg', 'saber': 'items/weapons/blade1.ogg', 'block': 'items/weapons/block_blade.ogg', 'laser': 'items/weapons/laser.ogg',
    'rev': 'items/weapons/gun/revolver/shot_alt.ogg', 'smg': 'items/weapons/gun/smg/shot.ogg', 'pis': 'items/weapons/gun/pistol/shot.ogg', 'pisRack': 'items/weapons/gun/pistol/rack.ogg', 'spin': 'items/weapons/gun/revolver/spin1.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 9), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a, (0, 32 - a.height) if a.height < 32 else (0, 0))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        H = dict(hain=('es_r', 'gun_l'), asci=('gun_r',), mim=('c20_r',), grd1=(), grd2=(), grd3=('las_r',), hos=('hosg_r',))
        for n in CAST5:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc3_{d}'][0]] if n == 'hain' else []), *(OUT[h + d][0] for h in H[n]))
        i = 36
        for n in ('esOn', 'esOff', 'revolver', 'c20r', 'pistol', 'laser', 'lasHit', 'comSec', 'lockSec', 'office', 'donuts', 'donut', 'desk', 'posObey', 'posLogo', 'posDonut', 'posSyn', 'syn', 'synOpen', 'pda', 'hang4', 'f_sec', 'f_secn', 'f_secs', 'doorSec0', 'doorSec7', 'doorHos0', 'table'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('hain/assets.js', SOUNDS5)
