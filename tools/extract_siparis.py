"""Son Sipariş: aşçının şapkasında bir fare, masada bir restoran eleştirmeni, kucakta hırlayan bir domates. Katil domates, fare, aşçı şapkası ve mutfak eşyası oyundandır; src/siparis/assets.js üretir.
Kullanım (önce extract_tur, extract_tanik, extract_yasa, extract_sergi): python3 tools/extract_siparis.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from kadro import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo') or n.startswith('fx_smoke'))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def parlak(im, f):
    g = Image.new('L', im.size); q, gp = im.load(), g.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = q[x, y]
            if a > 60 and f(r, gr, b): gp[x, y] = 255
    return g
def koy(n, f, s, lit=None, fr=0, d='s', tr=1):
    im = G(f, s, d, fr); put(n, im, parlak(im, lit) if lit else None)
    if tr: trim(n)

MA = O + 'machines/'
FACE, SU = HU + 'human_face.dmi', C + 'under/suits.dmi'
def sac(h, r, sakal=None):
    def f(o, d):
        if sakal and d != 'n': o.alpha_composite(tint(G(FACE, 'facial_' + sakal, d), r))
        if h: o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
def adam(n, f):
    for d in 'snew': r = f(d); put(f'{n}_{d}0', r[0] if isinstance(r, tuple) else r)
def kisi(n, kat, top=(), hr=None, ten='#f0c8a8'): adam(n, dress(kat, top, hr=hr, skin=ten))
AN, UC, UT = 'icons/mob/simple/animal.dmi', C + 'under/civilian.dmi', C + 'suits/utility.dmi'
# Aşçı: şapkanın kenarından fare defterinin ucu görünür (filmin ipucu). sef: şapkalı, sefK: şapka kıpırdar, sefF: şapkasız ve tepesinde fare, sefN: şapkasız
SEF, SAC, TEN = [(SU, 'waiter'), (FEET, 'laceups'), (UT, 'apronchef')], sac('bedhead', '#8a4a22', 'moustache'), '#f2c4a4'
CS = G(C + 'head/utility.dmi', 'chef', 's').getbbox()
def sefi(dx, dy, sapka=1, fare=0):
    g = dress(SEF, (), hr=SAC, skin=TEN)
    def f(d):
        o = g(d); o = (o[0] if isinstance(o, tuple) else o).copy(); u = Image.new('RGBA', (32, 40)); u.alpha_composite(o, (0, 8))
        if sapka:
            h = G(C + 'head/utility.dmi', 'chef', d); u.alpha_composite(h, (dx, 8 - dy)) if dx >= 0 else u.alpha_composite(h.crop((-dx, 0, 32, 32)), (0, 8 - dy)); b = h.getbbox()
            if d != 'n':
                x = b[2] - 3 if d != 'w' else b[0] + 1
                for q in range(2):
                    for w in range(2): u.putpixel((x + q + dx, b[3] + 6 - dy + w), (250, 244, 214, 255) if w == 0 else (170, 60, 50, 255))
        if fare:
            m = G(AN, 'mouse_brown', d); b = m.getbbox(); m = m.crop(b); t = o.getbbox()[1]; u.alpha_composite(m, (16 - m.width // 2, 8 + t - m.height + 2))
        return u
    return f
adam('sef', sefi(0, 0)); adam('sefK', sefi(1, 1)); adam('sefF', sefi(0, 0, 0, 1)); adam('sefN', sefi(0, 0, 0))
kisi('gar', [(SU, 'waiter'), (FEET, 'laceups')], (), sac('business', '#2a2024'), '#e8c8b4')
kisi('ele', [(SU, 'really_black_suit'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'noir_trenchcoat')], [(C + 'eyes.dmi', 'monocle')], sac('business', '#3a3a44'), '#dccac0')
kisi('bot', [(UC, 'hydroponics'), (FEET, 'workboots'), (UT, 'apron')], (), sac('bob', '#3a6a2c'), '#c48a66')
for d in 'snew':
    for n, st in (('fare', 'mouse_brown'), ('anne', 'mouse_white'), ('yavru', 'mouse_gray'), ('dom', 'tomato')): put(f'{n}_{d}0', G(AN, st, d))
koy('domO', AN, 'tomato_dead')

# ---------------------------------------------------------------- eşya
KT, FC, EG = O + 'service/kitchen.dmi', O + 'food/containers.dmi', O + 'food/egg.dmi'
for n, f, st in [('bicak', KT, 'knife'), ('satir', KT, 'cleaver'), ('tava', KT, 'pot'), ('tabak', KT, 'plate_large'), ('tabakK', KT, 'plate_small'), ('catal', KT, 'fork'), ('kasik', KT, 'spoon'), ('merdane', KT, 'rolling_pin'), ('tuz', FC, 'saltshakersmall'), ('biber', FC, 'peppermillsmall'), ('un', FC, 'flour'), ('seker', FC, 'sugar'), ('ketcap', FC, 'ketchup'), ('aci', FC, 'hotsauce'), ('yumurta', EG, 'egg'), ('omlet', EG, 'omelette'), ('sahanda', EG, 'friedegg'), ('corba', O + 'food/soupsalad.dmi', 'tomatosoup'), ('peynir', O + 'food/food.dmi', 'cheesewedge'), ('kalem', O + 'service/bureaucracy.dmi', 'feather'), ('not', O + 'service/bureaucracy.dmi', 'paper_words'), ('sayfa', O + 'service/bureaucracy.dmi', 'paperslip_words'), ('gazete', O + 'service/bureaucracy.dmi', 'newspaper'), ('sapka', O + 'clothing/head/utility.dmi', 'chef')]:
    if st in dmi(os.path.join(R, f)).states: koy(n, f, st)
    else: print('YOK', n, st)
im = G(O + 'toys/stickers.dmi', 'star'); b = im.getbbox(); put('yil', im, mask(im, 200)); trim('yil')
for n, q in (('yilA', 0), ('yilB', 1)):
    o = im.copy(); m = (b[0] + b[2]) // 2
    for y in range(32):
        for x in range(32):
            if (x + (y // 2) % 2 < m) == bool(q): o.putpixel((x, y), (0, 0, 0, 0))
    put(n, o, mask(o, 150)); trim(n)
ST = O + 'machines/kitchen_stove.dmi'
for n, L in (('ocak0', ['stove']), ('ocak1', ['stove', 'stove_on_overlay', 'stove_on_flame'])):
    o = G(ST, L[0]).copy()
    for q in L[1:]: o.alpha_composite(G(ST, q))
    put(n, o, parlak(o, lambda r, g, b: n == 'ocak1' and (r > 210 or b > 210) and max(r, g, b) - min(r, g, b) > 80))
FI = 'icons/effects/fire.dmi'
for i in range(dmi(os.path.join(R, FI)).states['fire']['frames'] if 'fire' in dmi(os.path.join(R, FI)).states else 0): im = G(FI, 'fire', 's', i); put(f'ates{i}', im, mask(im, 235))
DF = 'icons/effects/tomatodecal.dmi'
for i in (1, 2, 3): koy(f'leke{i}', DF, f'tomato_floor{i}')
EF = 'icons/effects/effects.dmi'
for n in ('slash', 'punch'):
    for i in range(dmi(os.path.join(R, EF)).states[n]['frames'] if n in dmi(os.path.join(R, EF)).states else 0): im = G(EF, n, 's', i); put(f'{n}{i}', im, mask(im, 160))

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'gasp2', 'fall', 'clang', 'click', 'creak', 'hisirti', 'amb', 'karanlik', 'urk', 'buckle', 'bip', 'pop', 'slosh', 'scream1', 'ohh', 'splat'), 'tanik': ('klik', 'vur', 'tikla', 'tik'), 'seans': ('ping',), 'yasa': ('ding', 'chime', 'yanlis', 'gul1'), 'sergi': ('sap', 'bez1', 'bez2')}
Z, E_ = 'mobs/non-humanoids/', 'effects/'
YENI = {'cik': Z + 'mouse/mousesqueek.ogg', 'hir1': Z + 'dog/growl1.ogg', 'hir2': Z + 'dog/growl2.ogg', 'yaz1': E_ + 'writing_pen/writing_pen1.ogg', 'yaz2': E_ + 'writing_pen/writing_pen4.ogg', 'yaz3': E_ + 'writing_pen/writing_pen6.ogg', 'cizir': 'machines/grill/grillsizzle.ogg', 'kizart': 'machines/fryer/deep_fryer_immerse.ogg', 'puf': E_ + 'fire_puff.ogg', 'atesD': E_ + 'comfyfire.ogg', 'cat1': E_ + 'wounds/crack1.ogg', 'tak1': E_ + 'treechop/treechop1.ogg', 'tak2': E_ + 'treechop/treechop3.ogg', 'sap2': E_ + 'meatslap.ogg', 'cam': E_ + 'glass/glassbr1.ogg', 'camT': E_ + 'glass/glassknock.ogg', 'kilic': 'items/weapons/bladeslice.ogg', 'savur': 'items/weapons/punchmiss.ogg', 'para': E_ + 'cashregister.ogg', 'alarm': 'machines/fire_alarm/fire_alarm1.ogg'}
snd = {}
for p, L in SES.items(): q = paket(p)['snd']; snd |= {k: q[k] for k in L if k in q and k not in snd}
print('eksik ses', sorted({k for L in SES.values() for k in L if k not in snd}))
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)
snd['kalpS'] = __import__('kalp').kalp(R)

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'siparis', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const SP_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_'))]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (16 * 50, (len(L) + 15) // 16 * 34), (92, 92, 100, 255))
    for i, n in enumerate(L): im = OUT[n][0]; im = im if im.width <= 48 and im.height <= 33 else im.resize((32, 32), 0); bg.alpha_composite(im, (i % 16 * 50 + 1, i // 16 * 34 + 1))
    bg.resize((bg.width * 2, bg.height * 2), 0).save(sys.argv[2])
