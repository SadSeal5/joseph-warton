"""Klon 11: Temizlikçi bölümünün sprite ve seslerini forktan okur, src/temizlikci/assets.js üretir.
Kullanım: python tools/extract_temizlikci.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|plating|broken|wall|wallR|wallBurn|winFrame|glass|door\d|vend|cola|crate|canister|plant\d|exting|intercom|lamp\w+|joe_\w+|sc\d_\w|scarf8|hang\d|podB\d|bed|table|deskLamp|chair|locker|posNT|posWork|f_(wood|darkL)|carpet\d+|blood\d|splat\d|drip\d|chunk|paper'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: temizlikçi (lastik çizmeli, elleri çıplak), iki tarikatçı, lider
CIV = C + 'under/civilian.dmi'; HELM = C + 'head/helmet.dmi'
CAST11 = dict(tem=dress([(CIV, 'janitor'), (FEET, 'galoshes')]),
    kul=dress([(JUMP, 'jumpsuit', '#26262b'), (FEET, 'laceups'), (ARM, 'cultrobes')], [(HELM, 'culthood')], hr=False, skin='#e2b795'),
    lid=dress([(JUMP, 'jumpsuit', '#26262b'), (FEET, 'laceups'), (ARM, 'cultrobesalt')], [(HELM, 'cult_hoodalt')], hr=False, skin='#c98f68'))
for n, f in CAST11.items(): person(n, f)
IH = 'icons/mob/inhands/'
def held(n, f, s, k=1.0):
    for d in 'snew':
        for h in ('left', 'right'): put(f'{n}_{h[0]}{d}', ImageEnhance.Brightness(G(IH + f.format(h), s, d)).enhance(k))
held('mop', 'equipment/custodial_{}hand.dmi', 'mop', 1.2); held('dag', 'weapons/swords_{}hand.dmi', 'cultdagger', 1.4)

# ---------------------------------------------------------------- tarikat: rünler, yarıktaki Nar'Sie, mumlar
CU = O + 'antags/cult/'
for i in range(1, 7): e = tint(G(CU + 'rune.dmi', str(i)), '#ff1a14'); put(f'rune{i}', e, mask(e, 120))
e = tint(G('icons/effects/224x224.dmi', 'huge_rune'), '#ff1a14'); put('runeB', e, mask(e, 150))
def eye(fr):                                                # yarıktan görünen kısım: dev sprite'ın ortası, yarı boyda
    im = G(CU + 'narsie.dmi', 'narsie', 's', fr); im = im.crop(im.getbbox()); return im.resize((im.width // 2, im.height // 2), 0)
for i, fr in enumerate((0, 4)): e = eye(fr); put(f'nar{i}', e, mask(e, 110))
for n, s in (('pylon', 'pylon'), ('kalt', 'talismanaltar')): e = G(CU + 'structures.dmi', s); put(n, e, glowing(e)); trim(n)
for j in (1, 2, 3):
    for i in range(3): l = G(O + 'candle.dmi', f'candle{j}_lit', 's', i * 3); g = Image.new('L', l.size); gp = g.load(); p = l.load(); [gp.__setitem__((x, y), 255) for y in range(32) for x in range(32) if p[x, y][3] > 60 and p[x, y][1] > 90]; put(f'cnd{j}l{i}', l, g); trim(f'cnd{j}l{i}')

# ---------------------------------------------------------------- temizlik eşyaları, otomatın gövdesi ve uyarısı
JA = O + 'service/janitor.dmi'; put('kova', G(JA, 'mopbucket_water') if 0 else stack(G(JA, 'mopbucket'), G(JA, 'mopbucket_water'))); trim('kova'); put('paspas', G(JA, 'mop')); trim('paspas')
put('tabela', G(O + 'clothing/suits/utility.dmi', 'caution')); trim('tabela'); put('form', stack(G(O + 'service/bureaucracy.dmi', 'clipboard'), G(O + 'service/bureaucracy.dmi', 'paper_words'))); trim('form')
put('kutu', G(O + 'drinks/soda.dmi', 'cola')); trim('kutu'); put('dagger', G(CU + 'items.dmi', 'render') if 'render' in dmi(os.path.join(R, CU + 'items.dmi')).states else new()); trim('dagger') if OUT['dagger'][0].getbbox() else OUT.pop('dagger')
put('wet', ImageEnhance.Brightness(G('icons/effects/water.dmi', 'wet_floor_static')).enhance(1.4))
o = Image.new('RGBA', (32, 32), (46, 47, 54, 255)); q = o.load()   # otomatın arkası: düz sac, havalandırma ızgarası
for y in range(32):
    for x in range(32):
        if x in (0, 31) or y in (0, 31): q[x, y] = (24, 24, 29, 255)
        elif 6 <= x <= 25 and 5 <= y <= 14 and y % 2: q[x, y] = (22, 22, 27, 255)
        elif 20 <= y <= 27 and 9 <= x <= 22: q[x, y] = (62, 60, 58, 255) if (x + y) % 5 else (190, 160, 40, 255)
put('sac', o)
GL = dict(S='011100010001110', A='010101111101101', L='100100100100111', M='101111111101101', Y='101101010010010', I='111010010010111', N='110101101101101')
def sign():                                                 # SALLA / MAYIN
    o = Image.new('RGBA', (25, 21), (240, 238, 228, 255)); q = o.load()
    for y in range(21):
        for x in range(25):
            if x in (0, 24) or y in (0, 20): q[x, y] = (196, 22, 22, 255)
            elif x in (1, 23) or y in (1, 19): q[x, y] = (226, 60, 50, 255)
    for r, w in enumerate(('SALLA', 'MAYIN')):
        for i, c in enumerate(w):
            for k, b in enumerate(GL[c]):
                if b == '1': q[3 + i * 4 + k % 3, 4 + r * 8 + k // 3] = (30, 18, 20, 255)
    return o
put('uyari', sign())
for i in range(4, 9): put(f'hang{i}', hang(i * 3 - 1))
put('hangB', hang(31)); o = new(14, 32); q = o.load()       # boş çivi
for y in range(3, 27):
    for x in range(2, 12): q[x, y] = (196, 200, 206, 34)
for x, c in ((5, 120), (6, 236), (7, 210), (8, 120)):
    for y in range(0, 4): q[x, y] = (c, c, min(255, c + 8), 255)
put('nail', o)

SOUNDS11 = {**{k: SOUNDS[k] for k in ('doorO', 'flicker', 'clang', 'bonk', 'urk', 'urk2', 'blood', 'fall', 'error', 'ding', 'beep', *(f'step{i}' for i in range(1, 6)))},
    'slosh': 'effects/slosh.ogg', 'rend': 'effects/dimensional_rend.ogg', 'nars': 'effects/magic/clockwork/narsie_attack.ogg', 'eblood': 'effects/magic/enter_blood.ogg', 'xblood': 'effects/magic/exit_blood.ogg', 'bang': 'effects/bang.ogg', 'splat': 'effects/splat.ogg',
    'coin': 'machines/coindrop.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'slip': 'misc/slip.ogg', 'creak': 'effects/creak/creak3.ogg', 'gore': 'effects/goresplat.ogg', 'match': 'items/match_strike.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 8), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l:
                if a.width > 32 or a.height > 32: k = max(a.width, a.height) / 32; a = a.resize((max(1, int(a.width / k)), max(1, int(a.height / k))), 0)
                o.alpha_composite(a, (0, 32 - a.height))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        H = dict(tem=('mop_r',), kul=('dag_r',), lid=())
        for n in CAST11:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n == 'tem' else []), *(OUT[h + d][0] for h in H[n]))
        for n in (*(f'rune{k}' for k in range(1, 7)), 'runeB', 'nar0', 'nar1', 'pylon', 'kalt', 'cnd2l0', 'kova', 'paspas', 'tabela', 'form', 'kutu', 'wet', 'sac', 'uyari', 'nail', 'hangB', 'cola', 'vend', 'plating', 'wallBurn'): show(OUT[n][0])
        im.alpha_composite(OUT['nar0'][0], (900, 520)); im.save(sys.argv[2]); print(OUT['nar0'][0].size, OUT['cola'][0].size)
    save('temizlikci/assets.js', SOUNDS11)
