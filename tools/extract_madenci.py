"""Klon 8: Madenci bölümünün sprite ve seslerini forktan okur, src/madenci/assets.js üretir.
Kullanım: python tools/extract_madenci.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|wall|wallR|winFrame|glass|door\d|vend|cola|locker|crate|plant\d|lamp\w+|joe_\w+|sc\d_\w|scarf\d|hang\d|podB\d|table|deskLamp|chair|bed|posHelp|posSafe|posWork|posNT|f_(wood|white|darkL)|carpet\d+|blood\d|drip\d|fireO\w+|intercom|exting|boom\d|spark\d|chunk|muzzle'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- madenci: kaşif tulumu, çanta, çizme; eller çıplak
person('mad', dress([(C + 'under/cargo.dmi', 'explorer'), (FEET, 'workboots'), (C + 'back/backpack.dmi', 'satchel-explorer'), (C + 'belt.dmi', 'explorer1')]))
for d in 'snew': put(f'pick_{d}', ImageEnhance.Brightness(G('icons/mob/inhands/equipment/mining_righthand.dmi', 'pickaxe', d)).enhance(1.4))

# ---------------------------------------------------------------- ejderha ve lav gezegeni
MF = 'icons/mob/simple/lavaland/96x96megafauna.dmi'
def eyes(im):                                               # göz ve ağız koru: parlak sıcak pikseller ışır
    g = Image.new('L', im.size); a = g.load(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, al = p[x, y]
            if al > 60 and r > 200 and r - b > 110: a[x, y] = 200
    return g
for d in 'snew': e = G(MF, 'dragon', d); put('drake_' + d, e, eyes(e))
e = G(MF, 'dragon_swoop'); put('drakeUp', e, eyes(e)); put('drakeSh', G(MF, 'dragon_shadow'))
FLT = T + 'floors.dmi'
for i, s in enumerate(('basalt0', 'basalt2', 'basalt5', 'basalt9')): put(f'ba{i}', ImageEnhance.Brightness(G(FLT, s)).enhance(1.25))
for i in range(4): e = G(FLT, 'lava', 's', i * 8); put(f'lava{i}', e, Image.new('L', e.size, 170))
def rock(states, k):
    sr = dmi(os.path.join(R, T + 'smoothrocks.dmi')).states; s = next(x for x in states if x in sr)
    im = G(T + 'smoothrocks.dmi', s).crop((4, 4, 36, 36)); return ImageEnhance.Brightness(im).enhance(k)
top = rock(('smoothrocks-255', 'smoothrocks-15'), 1.1); put('rockTop', top)
sd = rock(('smoothrocks-255', 'smoothrocks-15'), 1.9); im = new(32, 40); im.paste(sd, (0, 0)); im.paste(sd.crop((0, 0, 32, 8)), (0, 32)); random.seed(4); q = im.load()
for y in range(40):                                         # yüzeye kaya katmanları: üst kenar aydınlık, çatlaklar koyu
    for x in range(32):
        v = (1.35 if y < 2 else 1.0 - y / 40 * .35) * (.62 if (y + int(2.2 * ((x * 7 + 3) % 11 > 5)) ) % 9 == 0 else 1) * (.9 + random.random() * .2); c = q[x, y]; q[x, y] = tuple(min(255, int(a * v)) for a in c[:3]) + (255,)
put('rockSide', im)
put('pickaxe', ImageEnhance.Brightness(G(O + 'mining.dmi', 'pickaxe')).enhance(1.3)); trim('pickaxe')
OV = X + 'ore_visuals.dmi'; put('oreDia', G(OV, 'rock_diamond')); put('oreGold', G(OV, 'rock_gold'))
for n, s in (('dia', 'diamond'), ('gold', 'gold')): e = G(O + 'ore.dmi', s); put(n, e, mask(e, 60)); trim(n)
for n, s in (('bar', 'sheet-gold_3'), ('gem', 'sheet-diamond_3')): e = G(O + 'stack_objects.dmi', s); put(n, e, mask(e, 50)); trim(n)
put('bones', G('icons/effects/blood.dmi', 'remains')); trim('bones')
for n, s in (('chest', 'necrocrate'), ('chestOpen', 'necrocrateopen')): put(n, G(O + 'storage/crates.dmi', s)); trim(n)
put('revolver', ImageEnhance.Brightness(G(O + 'weapons/guns/ballistic.dmi', 'revolver')).enhance(1.35)); trim('revolver')
for i in range(4, 8): put(f'hang{i}', hang(i * 3 - 1))

SOUNDS8 = {**{k: SOUNDS[k] for k in ('doorO', 'boom', 'flicker', 'clang', 'urk', 'urk2', 'scream5', 'blood', 'fall', 'cash', 'beep', 'knock', 'dust', *(f'step{i}' for i in range(1, 6)))},
    **{f'pick{i}': f'effects/pickaxe/picaxe{i}.ogg' for i in (1, 2, 3)}, 'stone': 'effects/break_stone.ogg', 'land': 'effects/meteorimpact.ogg', 'lid': 'effects/stonedoor_openclose.ogg', 'coin': 'items/coinflip.ogg',
    'roar': 'effects/magic/demon_attack1.ogg', 'fire': 'effects/magic/fireball.ogg', 'wind': 'effects/space_wind.ogg', 'amb': 'ambience/lavaland/ambilava3.ogg', 'rev': 'items/weapons/gun/revolver/shot_alt.ogg', 'spin': 'items/weapons/gun/revolver/spin1.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 9), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a.crop((0, 0, min(32, a.width), min(32, a.height))), (0, 32 - a.height) if a.height < 32 else (0, 0))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for d in 'snew': show(OUT[f'mad_{d}0'][0], OUT[f'sc0_{d}'][0], OUT[f'pick_{d}'][0])
        for n in ('ba0', 'ba1', 'ba2', 'ba3', 'lava0', 'lava2', 'rockTop', 'rockSide', 'oreDia', 'oreGold', 'dia', 'gold', 'bar', 'gem', 'bones', 'chest', 'chestOpen', 'revolver', 'muzzle'): show(OUT[n][0])
        for j, n in enumerate(('drake_s', 'drake_e', 'drakeUp', 'drakeSh')): im.alpha_composite(OUT[n][0].resize((96 * S, 96 * S), 0), (j * 96 * S, 3 * 32 * S))
        print('ejderha', OUT['drake_e'][0].size, 'sandık', OUT['chest'][0].size, OUT['chestOpen'][0].size); im.save(sys.argv[2])
    save('madenci/assets.js', SOUNDS8)
