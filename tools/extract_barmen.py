"""Spin-off 2: Barmen bölümünün sprite ve seslerini forktan okur, src/barmen/assets.js üretir.
Kullanım: python tools/extract_barmen.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_dedektif import *

KEEP = r'(iw|rw)\d+|floor|dark|wall|wallR|winFrame|glass|door\d|locker|plant\d|exting|intercom|lamp\w+|sc\d_\w|table|deskLamp|chair|paper|f_(wood|darkL)|carpet\d+|blood\d|drip\d|det_\w+|skan|revolver|foto\d|pano|nail'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: barmen (oyundaki kıyafeti: beyaz gömlek, siyah pantolon, kurşun geçirmez yelek) ve palyaço
SPS = C + 'under/shorts_pants_shirts.dmi'; SHIRT = [('buttondown', '#EEEEEE'), ('buckle', '#CBDBFC'), ('belt', '#17171B'), ('slacks', '#222227')]
def barman(d):                                              # papyon yok: boyun yuvasında atkı var
    o = wear(body(d, SKIN, '#161616'), d, [(SPS, s, c) for s, c in SHIRT]); o = wear(o, d, [(FEET, 'laceups'), (ARM, 'armoralt')], SKIN); hair(o, d); return o, None
CASTB = dict(bar=barman, bibo=bibo)
for n, f in CASTB.items(): person(n, f)

# ---------------------------------------------------------------- barın mobilyası
WT = O + 'smooth_structures/wood_table.dmi'
for i in (1, 2, 3): put(f'tz{i}', G(WT, f'wood_table-{i}'))
o = Image.new('RGBA', (32, 32)); m = G(WT, 'wood_table-12'); o.paste(m.crop((0, 4, 32, 20)), (0, 0)); o.paste(m.crop((0, 4, 32, 20)), (0, 16)); put('tzOn', ImageEnhance.Brightness(o).enhance(.72))
st12 = m.crop((0, 20, 32, 28)); put('tzKenar', st12)
MU = O + 'machines/music.dmi'; put('muzik', G(MU, 'jukebox')); trim('muzik'); bx = G(MU, 'jukebox').getbbox()
for i in range(n_frames(MU, 'jukebox-active')):
    e = G(MU, 'jukebox-active', 's', i); s = stack(G(MU, 'jukebox'), e); put(f'muzikA{i}', s.crop(bx), ImageChops.multiply(glowing(s), mask(s, 170)).crop(bx))
BS = O + 'machines/barsigns.dmi'; lm = G(BS, 'maltesefalcon-light-mask'); im = G(BS, 'maltesefalcon'); bx = im.getbbox()
put('tabela', im.crop(bx), mask(lm, 210).crop(bx)); put('tabela0', ImageEnhance.Brightness(im.crop(bx)).enhance(.42))
VM = O + 'machines/vending.dmi'; im = G(VM, 'boozeomat'); put('icki', im, ImageChops.multiply(mask(G(VM, 'boozeomat-light-mask'), 120), mask(im))); trim('icki')
put('tabure', G(O + 'chairs.dmi', 'bar')); trim('tabure')
DB = O + 'drinks/bottles.dmi'; DD = O + 'drinks/drinks.dmi'
for n, f, s in (('viski', DB, 'whiskeybottle'), ('votka', DB, 'vodkabottle'), ('rom', DB, 'rumbottle'), ('bViski', DD, 'whiskeyglass'), ('bBos', DD, 'glass_empty'), ('bKan', DD, 'bloodglass'), ('bBira', DD, 'beerglass'),
    ('bez', O + 'toys/toy.dmi', 'rag'), ('zippo0', O + 'cigarettes.dmi', 'zippo'), ('zippo1', O + 'cigarettes.dmi', 'zippo-on')):
    im = G(f, s); put(n, im, glowing(im) if n == 'zippo1' else None); trim(n)
put('cifte', ImageEnhance.Brightness(G(O + 'weapons/guns/ballistic.dmi', 'dshotgun')).enhance(1.35)); trim('cifte')
for i in range(n_frames(X + 'fire.dmi', 'fire')): e = G(X + 'fire.dmi', 'fire', 's', i); put(f'ates{i}', e, mask(e)); trim(f'ates{i}')

HG = 'mobs/humanoids/human/'
SOUNDSB = {**{k: SOUNDS12[k] for k in ('doorO', 'doorC', 'flicker', 'bonk', 'blood', 'fall', 'beep', 'zippo', 'page', 'powd', 'spin', 'load', *(f'step{i}' for i in range(1, 6)))},
    'agla': HG + 'cry/male_cry2.ogg', 'horn': 'items/bikehorn.ogg', 'dok': 'effects/liquid_pour/liquid_pour1.ogg', 'cam': 'items/handling/materials/glass_drop.ogg', 'ic': 'items/drink.ogg', 'cifte': 'items/weapons/gun/shotgun/insert_shell.ogg', 'zip0': 'items/lighter/zippo_off.ogg'}
for k in list(SOUNDSB):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDSB[k])): print('SES YOK', k, SOUNDSB.pop(k))
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 5), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a.crop((0, 0, min(32, a.width), min(32, a.height))), (0, max(0, 32 - a.height)))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in ('bar', 'bibo', 'det'):
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n != 'bibo' else []))
        for n in ('tz1', 'tz2', 'tz3', 'tzOn', 'tzKenar', 'muzik', 'muzikA0', 'muzikA3', 'tabela', 'tabela0', 'icki', 'tabure', 'viski', 'votka', 'rom', 'bViski', 'bBos', 'bKan', 'bBira', 'bez', 'zippo0', 'zippo1', 'cifte', 'ates0', 'ates1', 'revolver', 'foto0', 'nail', 'skan'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('barmen/assets.js', SOUNDSB)
