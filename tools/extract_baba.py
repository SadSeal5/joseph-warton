"""Baba: morg filmi. Ortak sprite ve sesleri Greenshift, üçleme ve Sorgu paketlerinden seçer; güvenlik şefini, morgu ve parçalanmış Beepsky'yi oyundan alır, src/baba/assets.js yazar.
Kullanım (önce extract_tur.py, extract_greenshift.py, extract_sorgu.py): python3 tools/extract_baba.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
yon = lambda *k: tuple(f'{n}_{d}0' for n in k for d in 'snew')
SEC = dict(greenshift=('blob', 'halo', 'px', *(f'fx_smoke{i}' for i in range(4)), *(f'fx_sparks{i}' for i in range(8)), *(f'kapi{i}' for i in range(8)), *yon('galen', 'pal', 'riot')), tur=('torba', 'torbaA'))
SND = {}
for film, S in dict(**SEC, sorgu=()).items():
    A, TS, TG = paket(film); SND |= {k: v for k, v in A['snd'].items() if k not in SND}
    for n in S: x, y, w, h = A['pos'][n]; put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))

# Güvenlik şefi: geriye taranmış kır saç, bıyık, siyah uzun palto, yakada karanfil
FACE = HU + 'human_face.dmi'; KIR = '#a9a59c'
def baba(d):
    o = dress([(C + 'under/security.dmi', 'hosalt'), (FEET, 'laceups'), (C + 'suits/armor.dmi', 'hos')], skin='#d8a888')(d)[0]
    if d != 'n': o.alpha_composite(tint(G(FACE, 'facial_selleck', d), '#8d8a84'))
    o.alpha_composite(tint(G(FACE, 'hair_' + SAC, d), KIR))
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
for d in 'snew': put(f'baba_{d}0', baba(d))

# Beepsky'nin parçaları: ezik miğfer (gözü sönük / yanık), kopuk kol, yerinden çıkmış algılayıcı, cop
BOT = 'icons/mob/silicon/aibots.dmi'
def migfer(goz):
    o = G(BOT, 'secbot0').copy(); q = o.load()
    return o
kol = G(BOT, 'hs_arm'); bas = G(BOT, 'helmet_signaler').copy(); bas.alpha_composite(G(BOT, 'hs_hole')); goz = G(BOT, 'hs_eye')
def is_(im, sd):                                             # is ve çizik: oyunun kendi pikselleri koyulaşır, birkaç çentik açılır
    q = im.load(); rnd = __import__('random').Random(sd)
    for y in range(32):
        for x in range(32):
            r, g, b, a = q[x, y]
            if a and rnd.random() < .28: k = rnd.uniform(.35, .7); q[x, y] = (int(r * k), int(g * k), int(b * k), a)
    return im
is_(bas, 4)
for yan in (0, 1):
    o = bas.copy(); e = goz.copy()
    if not yan: e = Image.eval(e.convert('RGB'), lambda v: int(v * .3)).convert('RGBA'); e.putalpha(goz.getchannel('A'))
    o.alpha_composite(e); put('bee' + 'SY'[yan], o, mask(goz, 40) if yan else None); trim('bee' + 'SY'[yan])
put('beeKol', is_(kol.copy(), 7), None); trim('beeKol')
for n, f, s in (('beeAlg', 'icons/obj/devices/new_assemblies.dmi', 'prox'), ('beeCop', 'icons/obj/weapons/baton.dmi', 'stunbaton')): put(n, G(f, s), None); trim(n)
ST = 'icons/obj/structures.dmi'
for i in (1, 2, 4):
    im = G(ST, f'morgue{i}'); r = G(ST, 'morgue1'); m = Image.new('L', im.size)
    for y in range(32):
        for x in range(32):
            p = im.getpixel((x, y))
            if p[3] and max(p[:3]) - min(p[:3]) > 40: m.putpixel((x, y), 255)
    put(f'cekmece{i}', im, m); trim(f'cekmece{i}')
KM = 'icons/obj/machines/camera.dmi'
for n, s in (('kam0', None), ('kam1', 'camera_in_use')):
    o = G(KM, 'camera').copy(); a = G(KM, s) if s else None
    if a: o.alpha_composite(a)
    put(n, o, mask(a, 20) if a else None)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'sig', 'honk', 'hisirti', 'fall', 'flicker', 'amb', 'beep', 'bip', 'buzz', 'tslam', 'click', 'dsarj', 'unzip', 'doorO', 'lever', 'creak', 'gic1', 'gic2', 'gasp2', 'sparks', 'buckle', 'karanlik', 'korku', 'ic')
YENI = {'surgu': 'machines/airlock/boltsdown.ogg', 'aiSes': 'announcer/notice/notice2.ogg'}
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
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: pos[k] for k in ('torba', 'torbaA', 'beeY', 'beeKol', 'beeAlg', 'beeCop', 'cekmece1', 'kam1')}, {k: len(v) // 1365 for k, v in snd.items() if len(v) > 90000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
