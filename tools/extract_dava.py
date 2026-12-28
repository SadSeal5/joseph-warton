"""Dedektif Warton dosyaları (Fener, Perde): iki filmin ortak sprite ve ses paketi. Ortak olanları Kahraman, Greenshift ve üçleme paketlerinden seçer, gerisini oyundan alır; src/dava/assets.js yazar.
Kullanım (önce extract_kahraman.py, extract_tur.py, extract_greenshift.py): python3 tools/extract_dava.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from PIL import ImageDraw
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
yon = lambda *k: tuple(f'{n}_{d}0' for n in k for d in 'snew'); sap = lambda *k: tuple(f'{n}h_{d}' for n in k for d in 'snew')
SEC = dict(kahraman=('blob', 'halo', 'px', *(f'fx_smoke{i}' for i in range(4)), *(f'kapi{i}' for i in range(8)), *yon('det'), *sap('det'), 'sc8_s', 'scarf8'), greenshift=('it_kelep', 'bed', *yon('galen', 'guv', 'c4'), *sap('guv')), tur=yon('mely'))
SND = {}
for film, S in SEC.items():
    A, TS, TG = paket(film); SND |= {k: v for k, v in A['snd'].items() if k not in SND}
    for n in S: x, y, w, h = A['pos'][n]; put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))

# Ölü Joseph: atkısız. A: yüzüstü, yakası kalkık. M: sırtüstü, boynunda örgü desenli iz
a = CAST['joe']('n')[0].copy()
for x in range(12, 20):
    for y in (9, 10): a.putpixel((x, y), (206, 210, 216, 255) if y == 9 else (178, 184, 194, 255))
put('olu_n0', a); m = CAST['joe']('s')[0].copy()
for x in range(13, 19): m.putpixel((x, 10), (92, 18, 28, 255) if x % 2 else (150, 70, 72, 255)); m.putpixel((x, 11), (150, 70, 72, 255) if x % 2 else (92, 18, 28, 255))
put('olu_s0', m); m = CAST['joe']('s')[0].copy(); m.alpha_composite(OUT.pop('sc8_s')[0]); put('oluA_s0', m)   # A: atkısı geri örtülmüş

LI = 'icons/obj/lighting.dmi'
def yak(n, s, f):
    im = G(LI, s); g_ = Image.new('L', im.size)
    for y in range(32):
        for x in range(32):
            p = im.getpixel((x, y))
            if p[3] and f(p): g_.putpixel((x, y), 255)
    put(n, im, g_)
yak('fenerA', 'seclite-on', lambda p: sum(p[:3]) > 480); [im_.paste(0, (0, 27, 32, 32)) for im_ in OUT['fenerA']]   # saçılan ışık pikselleri silinir: ışığı motor verir
put('fenerK', G(LI, 'seclite'), None)
yak('ayakA', 'floodlight_on', lambda p: min(p[:3]) > 200); trim('ayakA'); put('ayakB', G(LI, 'Floodlight Broken'), None); trim('ayakB')
yak('acil', 'tube_emergency', lambda p: p[0] > 150); trim('acil'); put('acilK', G(LI, 'tube-empty'), None); trim('acilK')
for n, s in (('cam0', 'large'), ('cam1', 'medium'), ('cam2', 'small')): put(n, G('icons/obj/debris.dmi', s), None); trim(n)
put('sandD', G('icons/obj/chairs.dmi', 'wooden_chair_toppled'), None); trim('sandD'); put('kahve', G('icons/obj/drinks/coffee.dmi', 'coffee_full'), None); trim('kahve')
# Camın arkasındaki gölge oyuncusu: Galen'in sırt çantasız, sigarasız hâli
for d in 'ew': put(f'gol_{d}0', dress([(C + 'under/suits.dmi', 'waiter'), (FEET, 'laceups'), (LC, 'labcoat')], [(HAT, 'mimesoft')], skin='#f5d6be')(d)[0])
# Gölge oyunu pozları: kollar ve eller piksel piksel eklenir; gol_bas öne eğilmiş, iki eli üst üste göğse basar; gol_cek geri çekilirken uzanır; guv_tut kavrar
def poz(kaynak, egim, bel, kol, eller):                     # egim: satır başına öne kayma, bel: eğilmenin başladığı satır; kol: [(x, y), …] eklem noktaları
    s = OUT[kaynak][0]; m = Image.new('RGBA', (48, 32))
    for y in range(32): m.alpha_composite(s.crop((0, y, 32, y + 1)), (8 + round(max(0, bel - y) * egim), y))
    d = ImageDraw.Draw(m)
    for (x0, y0), (x1, y1) in zip(kol, kol[1:]):
        for w, c in ((4, (150, 156, 170, 255)), (2, (226, 230, 238, 255))): d.line((x0, y0, x1, y1), fill=c, width=w)
    for x, y in eller: d.point((x, y), fill=(245, 214, 190, 255))
    return m
put('gol_bas', poz('gol_e0', .5, 21, [(30, 13), (34, 18), (36, 23)], [(x, y) for y, r in ((23, (34, 39)), (24, (34, 41)), (25, (35, 42))) for x in range(*r)]))
put('gol_cek', poz('gol_e0', .2, 22, [(26, 14), (31, 14), (36, 12)], [(37, 10), (38, 10), (37, 11), (38, 11), (39, 11), (37, 12), (38, 12), (39, 12), (40, 12), (37, 13), (38, 13), (39, 14), (40, 9), (39, 10)]))
put('guv_tut', poz('guv_e0', .18, 22, [(26, 14), (31, 15), (36, 14)], [(x, y) for y in range(12, 17) for x in range(37, 40)] + [(40, 12), (40, 16)]))
# Atkı: oyunun kırmızı atkısının renkleri. atkiG iki el arasında gerili, atki yerde duran eşya
OUT['atki'] = OUT.pop('scarf8'); print('atkı renkleri', sorted(OUT['atki'][0].getcolors(), reverse=True)[:6])
g = Image.new('RGBA', (22, 4))
for x in range(22):
    for y in range(4):
        c = (178, 20, 20) if x % 6 < 3 else (44, 28, 32); s = (1.1, 1, .85, .6)[y]; g.putpixel((x, y), tuple(int(v * s) for v in c) + (255,))
put('atkiG', g)
# Yanık izi: ayaklı lambanın tabanı biçiminde. Buzlu cam ve çerçevesi
rnd = __import__('random').Random(3); y_ = new()
for y in range(32):
    for x in range(32):
        r = ((x - 16) / 11) ** 2 + ((y - 16) / 7) ** 2; r2 = ((x - 16) / 14) ** 2 + ((y - 16) / 9) ** 2
        if .45 < r < 1.05: y_.putpixel((x, y), (16, 12, 10, 235))
        elif r2 < 1.1 and rnd.random() < .55: y_.putpixel((x, y), (30, 24, 20, 120))
put('yanik', y_); b = Image.new('RGBA', (32, 32))
for y in range(32):
    for x in range(32): v = 226 + rnd.choice((-8, -3, 0, 0, 3, 6)); b.putpixel((x, y), (v - 8, v, v + 4, 255))
put('buzlu', b); c = Image.new('RGBA', (32, 4))
for x in range(32):
    for y in range(4): v = (104, 84, 66, 40)[y]; c.putpixel((x, y), (v, v + 4, v + 12, 255))
put('cerceve', c)

SES = ('step1', 'step2', 'step3', 'step4', 'sig', 'hisirti', 'flicker', 'amb', 'bip', 'click', 'cuffs', 'doorO', 'buckle', 'kumas', 'fall', 'gasp', 'gasp2', 'cam', 'kilit', 'tslam', 'cup', 'zippo', 'ic')
YENI = {'fenerS': 'items/click.ogg', 'duz': 'effects/flatline3.ogg', 'yumruk': 'effects/hit_punch.ogg', 'camK': 'effects/hit_on_shattered_glass.ogg', 'teker': 'effects/roll.ogg', 'atkiS': 'effects/noose_idle.ogg', 'salter': 'machines/lever/lever_start.ogg'}
snd = {k: SND[k] for k in SES if k in SND}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('yok', f)
snd['kalpS'] = __import__('kalp').kalp(R)          # küçük hoparlörde de duyulan kalp atışı

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'dava', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const DV_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
