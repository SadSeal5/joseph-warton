"""Baba: morg filmi. Ortak sprite ve sesleri Greenshift, üçleme ve Sorgu paketlerinden seçer; güvenlik şefini, morgu ve parçalanmış Beepsky'yi oyundan alır, src/baba/assets.js yazar.
Kullanım (önce extract_tur.py, extract_greenshift.py, extract_sorgu.py): python3 tools/extract_baba.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
yon = lambda *k: tuple(f'{n}_{d}0' for n in k for d in 'snew')
SEC = dict(greenshift=('blob', 'halo', 'px', *(f'fx_smoke{i}' for i in range(4)), *(f'fx_sparks{i}' for i in range(8)), *yon('galen')), tur=('torba',))
SND = {}
for film, S in dict(**SEC, sorgu=()).items():
    A, TS, TG = paket(film); SND |= {k: v for k, v in A['snd'].items() if k not in SND}
    for n in S: x, y, w, h = A['pos'][n]; put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))

# Güvenlik şefi: geriye taranmış kır saç, bıyık, siyah uzun palto, yakada karanfil. Yanında iki güvenlik memuru: biri kepli, biri kasklı
FACE = HU + 'human_face.dmi'
def yuzu(sac, renk, biyik, brenk):
    def f(o, d):
        if d != 'n' and biyik: o.alpha_composite(tint(G(FACE, 'facial_' + biyik, d), brenk))
        o.alpha_composite(tint(G(FACE, 'hair_' + sac, d), renk))
    return f
def baba(d):
    o = dress([(C + 'under/security.dmi', 'hosalt'), (FEET, 'laceups'), (C + 'hands.dmi', 'black'), (C + 'suits/armor.dmi', 'hos')], hr=yuzu(SAC, '#8f8b84', 'selleck', '#c2bcb0'), skin='#d8a888')(d)[0]
    y0 = o.getbbox()[1]                                      # saçın tepesindeki teller silinir: geriye yapışık
    for x in range(32): o.putpixel((x, y0), (0, 0, 0, 0))
    if d in 'se':
        x = 18 if d == 's' else 17
        for a, b, c in ((x, 12, (214, 24, 34)), (x + 1, 12, (160, 10, 22)), (x, 13, (150, 8, 20))): o.putpixel((a, b), c + (255,))
    return o
if '--sac' in sys.argv:
    W = Image.new('RGBA', (8 * 200, 400), (90, 94, 100, 255))
    for i, SAC in enumerate(('gelled', 'cia', 'business', 'business2', 'business3', 'business4', 'swept', 'combover')):
        for j, d in enumerate('se'): im = baba(d).resize((192, 192), 0); W.paste(im, (i * 200, j * 200), im)
    W.save(sys.argv[2]); sys.exit()
SAC = 'gelled'
memur = lambda sapka, sac, renk, skin: dress([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec'), (C + 'ears.dmi', 'sec_headset' if 'sec_headset' in dmi(os.path.join(R, C + 'ears.dmi')).states else 'srv_headset')], [sapka], hr=yuzu(sac, renk, None, None), skin=skin)
M1 = memur((HAT, 'secsoft'), 'buzzcut', '#3a2a1c', '#c98f68'); M2 = memur((C + 'head/helmet.dmi', 'helmet'), 'business', '#1c1512', '#d9a27c')
for d in 'snew': put(f'baba_{d}0', baba(d)); put(f'memur1_{d}0', M1(d)[0]); put(f'memur2_{d}0', M2(d)[0])

# Sedye ve torba. Açık torbada Beepsky: isli, ezik miğfer (gözü sönük / yanık) ve kopuk kolu; torbanın ön kenarı üstlerinden geçer
put('sedye', G('icons/obj/medical/medical_bed.dmi', 'emerg_up'), None); trim('sedye')
BOT = 'icons/mob/silicon/aibots.dmi'; rnd = __import__('random').Random(4)
bot = G(BOT, 'secbot0'); hs = G(BOT, 'helmet_signaler'); goz = G(BOT, 'hs_eye'); mig = new(); kol = new()
for y in range(32):
    for x in range(32):
        p = bot.getpixel((x, y))
        if not p[3]: continue
        if hs.getpixel((x, y))[3]:                           # is ve çentik: oyunun kendi pikselleri koyulaşır
            k = rnd.uniform(.4, .75) if rnd.random() < .22 else 1; mig.putpixel((x, y), tuple(int(v * k) for v in p[:3]) + (255,))
        elif x < 14: kol.putpixel((x, y), p)
mig.alpha_composite(G(BOT, 'hs_hole')); print('bot', mig.getbbox(), kol.getbbox(), goz.getbbox())
TB = 'icons/obj/medical/bodybag.dmi'; torba = G(TB, 'bodybag').copy(); torba.alpha_composite(G(TB, 'bodybag_open'))
for n, yan in (('acikS', 0), ('acikY', 1)):
    m = mig.copy(); e = goz.copy(); ea = goz.getchannel('A')
    if not yan: e = Image.eval(e.convert('RGB'), lambda v: int(v * .28)).convert('RGBA'); e.putalpha(ea)
    m.alpha_composite(e); q = m.getbbox(); m = m.crop(q); eg = ea.crop(q).point(lambda v: 255 if v > 60 else 0)
    o = torba.copy(); g_ = Image.new('L', (32, 32)); X, Y = MIG = (11, 5); o.alpha_composite(m, (X, Y)); g_.paste(eg, (X, Y))
    k = kol.crop(kol.getbbox()); o.alpha_composite(k, (1, 12))
    for y in range(22, 32):                                  # ön kenar
        for x in range(32):
            p = torba.getpixel((x, y))
            if p[3] and sum(p[:3]) > 60: o.putpixel((x, y), p); g_.putpixel((x, y), 0)
    put(n, o, g_ if yan else None); trim(n)
ST = 'icons/obj/structures.dmi'
for i in (1, 2, 4):
    im = G(ST, f'morgue{i}'); r = G(ST, 'morgue1'); m = Image.new('L', im.size)
    for y in range(32):
        for x in range(32):
            p = im.getpixel((x, y))
            if p[3] and max(p[:3]) - min(p[:3]) > 40: m.putpixel((x, y), 255)
    put(f'cekmece{i}', im, m); trim(f'cekmece{i}')

# İki karoluk camlı kapı (0 kapalı .. 7 açık): çerçeve ve cam ayrı durur, cam alfa geçişinde çizilir; açılırken yeşil ışıkları yanar
BK = 'icons/obj/doors/airlocks/multi_tile/public/'
for i in range(8):
    a, f = ('closed', 0) if i == 0 else ('open', 0) if i == 7 else ('opening', i - 1); alt = lambda im: im.crop((0, 32, 64, 64))
    o = alt(G(BK + 'glass.dmi', a, 's', f)).copy(); m = Image.new('L', o.size)
    if 0 < i < 7:
        l = alt(G(BK + 'overlays.dmi', 'lights_opening', 's', f))
        for y in range(32):
            for x in range(64):
                p = l.getpixel((x, y))
                if p[3] > 200 and o.getpixel((x, y))[3]: o.putpixel((x, y), p); m.putpixel((x, y), 255)
    if i > 5: o.paste((0, 0, 0, 0), (12, 0, 52, 8)); m.paste(0, (12, 0, 52, 8))      # orta kanat lentonun içine çekildi: açık kapıda havada asılı kalmasın
    put(f'bkapi{i}', o, m)
    if i < 6: put(f'bcam{i}', alt(G(BK + 'overlays.dmi', 'glass_' + a, 's', f)), None)

SES = ('step1', 'step2', 'step3', 'step4', 'sig', 'hisirti', 'flicker', 'amb', 'bip', 'click', 'dsarj', 'unzip', 'doorO', 'lever', 'creak', 'sparks', 'buckle')
YENI = {'asansor': 'machines/ding.ogg', 'teker': 'effects/roll.ogg'}
snd = {k: SND[k] for k in SES if k in SND}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('yok', f)

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'baba', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const BB_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: pos[k] for k in ('torba', 'sedye', 'acikY', 'cekmece1')}, {k: len(v) // 1365 for k, v in snd.items() if len(v) > 90000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
