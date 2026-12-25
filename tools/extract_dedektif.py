"""Klon 12: Dedektif (final) bölümünün sprite ve seslerini forktan okur, src/dedektif/assets.js üretir.
Kullanım: python tools/extract_dedektif.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|wall|wallR|winFrame|glass|door\d|vend|cola|locker|plant\d|exting|intercom|fireO\w+|lamp\w+|joe_\w+|sc\d_\w|scarf\d|hang\d|pod0|podB\d|table|deskLamp|chair|bed|chip|paper|posNT|posWork|f_(wood|white|darkL)|carpet\d+|blood\d|splat\d|drip\d|chunk|muzzle|spark\d'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: dedektif (trençkot, fötr, sigara) ve zombiler
MASK = C + 'mask.dmi'; SEC = C + 'under/security.dmi'; ZS = '#8aa06a'                    # çürümüş ten
def bitten(f, seed, n=26, dirs='snew', eyes=True):          # ısırık kanı; zombide göz kırmızı yanar
    def g(d):
        im = f(d)[0].copy(); q = im.load(); random.seed(seed + ord(d)); gl = Image.new('L', im.size); gp = gl.load()
        if d in dirs:
            for _ in range(n):
                x, y = 9 + random.randrange(14), 11 + int(random.random() ** 1.3 * 16)
                for a, b in ((0, 0), (1, 0), (0, 1)):
                    if x + a < 32 and y + b < 32 and q[x + a, y + b][3] > 60: q[x + a, y + b] = (random.randrange(110, 165), 8, 12, 255)
        if eyes:
            for y in range(6, 13):
                for x in range(32):
                    r, gr, b, a = q[x, y]
                    if a and (r, gr, b) == (255, 40, 30): gp[x, y] = 220
        return im, gl
    return g
ZE = dict(eye='#ff281e', skin=ZS)
CAST12 = dict(det=dress([(SEC, 'detective'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'det_trenchcoat')], [(MASK, 'cigon'), (HAT, 'detective')]),
    zmad=bitten(dress([(C + 'under/cargo.dmi', 'explorer'), (FEET, 'workboots'), (C + 'belt.dmi', 'explorer1')], **ZE), 3),
    ztem=bitten(dress([(C + 'under/civilian.dmi', 'janitor'), (FEET, 'galoshes')], **ZE), 7),
    zhain=bitten(dress([(C + 'under/syndicate.dmi', 'syndicate'), (FEET, BOOTS)], **ZE), 11),
    zkar=bitten(dress([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], hr=cut('bob', '#a5432a'), **ZE), 15),
    zdok=bitten(dress([(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], hr=cut('bob', '#2a2226'), **ZE), 19),
    grd=bitten(dress([(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], [(HAT, 'secsoft')], hr=cut('crewcut', '#3a2a1c'), skin='#c98f68'), 23, 44, 'n', False),
    zgrd=bitten(dress([(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], [(HAT, 'secsoft')], hr=cut('crewcut', '#3a2a1c'), **ZE), 23, 44))
for n, f in CAST12.items(): person(n, f)

# ---------------------------------------------------------------- morg ve dosya
ST = O + 'structures.dmi'; BG = O + 'medical/bodybag.dmi'
for n, s in (('morg1', 'morgue1'), ('morg2', 'morgue2'), ('tabla', 'morguet')): put(n, G(ST, s)); trim(n)
bag = G(BG, 'bodybag')                                      # oyunda açık torba tek başına bir resim değil: kapalı torbanın üstüne binen katman
for n, im in (('torba', bag), ('torbaA', stack(bag, G(BG, 'bodybag_open')))): put(n, im.crop((0, 13, 32, 31)))
WM = O + 'wallmounts.dmi'; put('pano', G(WM, 'noticeboard')); trim('pano')
e = G(O + 'devices/scanner.dmi', 'forensicnew'); put('skan', e, glowing(e)); trim('skan')
put('merm', G(O + 'weapons/guns/ammo.dmi', '38')); trim('merm')
put('revolver', ImageEnhance.Brightness(G(O + 'weapons/guns/ballistic.dmi', 'revolver')).enhance(1.35)); trim('revolver')
ph = G(O + 'art/camera.dmi', 'photo'); BGS = ('#6b7f9a', '#7a6a58', '#5f7a62', '#86605f', '#6f6a86', '#8a7a4e')
for i in range(6):                                          # oyundaki fotoğraf eşyası; oyun da çekilen resmin 8x8 küçüğünü aynı yere basar
    o = ph.copy(); m = Image.new('RGBA', (8, 8), rgb(BGS[i]) + (255,)); m.alpha_composite(dress(BASE)('s')[0].crop((12, 3, 20, 11))); o.paste(m, (12, 12)); put(f'foto{i}', o); trim(f'foto{i}')
for i in range(4, 9): put(f'hang{i}', hang(i * 3 - 1))
put('hangB', hang(31)); put('hangJ', hang(40)); o = new(14, 32); q = o.load()       # boş çivi
for y in range(3, 27):
    for x in range(2, 12): q[x, y] = (196, 200, 206, 34)
for x, c in ((5, 120), (6, 236), (7, 210), (8, 120)):
    for y in range(0, 4): q[x, y] = (c, c, min(255, c + 8), 255)
put('nail', o)

GR = 'effects/hallucinations/'; RV = 'items/weapons/gun/revolver/'
SOUNDS12 = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'flicker', 'clang', 'bonk', 'urk', 'blood', 'fall', 'beep', 'insert', *(f'step{i}' for i in range(1, 6)))},
    **{f'growl{i}': GR + f'growl{i}.ogg' for i in (1, 2, 3)}, 'wail': GR + 'wail.ogg', 'rev': RV + 'shot_alt.ogg', 'load': RV + 'load_bullet.ogg', 'spin': RV + 'spin1.ogg', 'dry': RV + 'dry_fire.ogg',
    'zipper': 'items/zip/zip.ogg', 'zippo': 'items/lighter/zippo_on.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'powd': 'machines/terminal/terminal_off.ogg', 'creak': 'effects/creak/creak3.ogg'}
for k in list(SOUNDS12):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDS12[k])): print('SES YOK', k, SOUNDS12.pop(k))
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 6), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a.crop((0, 0, min(32, a.width), min(32, a.height))), (0, max(0, 32 - a.height)))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in CAST12:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n == 'det' else []))
        for n in ('morg1', 'morg2', 'tabla', 'torba', 'torbaA', 'pano', 'skan', 'merm', 'revolver', 'foto0', 'foto3', 'nail', 'hangJ', 'pod0', 'chip', 'scarf0', 'chair'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('dedektif/assets.js', SOUNDS12)
