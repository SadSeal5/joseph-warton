"""Kaçak Ciğer: hayatta kalan Dedektif Joseph Warton, istasyonun organlarını yeniden dağıtan doktorun peşinde. Ortak parçalar üçlemenin (src/tur), dedektif dosyalarının (src/dava) ve Nanites'in paketinden seçilir;
doktor, paltosuz Joseph, organlar, soğutucu kutular, ameliyat aletleri ve morg çekmecesi oyundan alınır, src/ciger/assets.js üretir.
Kullanım (önce extract_tur, extract_dava ve extract_nanites): python3 tools/extract_ciger.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
KISI = tuple(f'{k}{h}_' for k in ('mely', 'pal', 'kar') for h in ('', 'h'))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo', 'it_kagit') or n.startswith(('fx_smoke', 'fx_sparks') + KISI))
al(paket('dava'), lambda n: n.startswith(('det_', 'deth_', 'olu_')))

MASK = C + 'mask.dmi'; SEC = C + 'under/security.dmi'; MED = C + 'under/medical.dmi'; FACE = HU + 'human_face.dmi'; EL = C + 'hands.dmi'
hep = lambda *a: True
def parlak(im, f):                                          # f(r, g, b): ışıyan pikseller
    g = Image.new('L', im.size); q, gp = im.load(), g.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = q[x, y]
            if a > 60 and f(r, gr, b): gp[x, y] = 255
    return g
def koy(n, f, s, tr=1, lit=None, fr=0, d='s'):
    im = G(f, s, d, fr); put(n, im, parlak(im, lit) if lit else None)
    if tr: trim(n)

# ---------------------------------------------------------------- doktor: geriye taranmış kır saç, altın zincirli tek gözlük, önlük. dok: eldivensiz, dokE: siyah eldivenli, dokB: bilekten kelepçeli (eldivensiz)
KIR = '#c9ccd2'
def sac(o, d): o.alpha_composite(tint(G(FACE, 'hair_business2', d), KIR))
def sakal(o, d):
    if d != 'n': o.alpha_composite(tint(G(FACE, 'facial_vandyke', d), KIR))
def doktor(el=None, maske=0):
    L = [(MED, 'scrubsblack'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')] + ([(EL, el)] if el else [])
    return dress(L, [(EYE, 'monocle')] + ([(MASK, 'sterile')] if maske else []), hr=lambda o, d: (None if maske else sakal(o, d), sac(o, d)), skin='#e6c3a6')
for n, a in (('dok', ()), ('dokE', ('latex_black',)), ('dokM', ('latex_black', 1))):
    for d in 'snew': put(f'{n}_{d}0', doktor(*a)(d)[0])
# Joseph'in paltosuz, şapkasız hâli: siyah atkısı boynunda, sigarası yok. detU: gözü kapalı (masada)
ATKI = {d: OUT[f'det_{d}0'][0] for d in 'snew'}
def joseph(ust, sig=0):
    def f(d): return dress([(SEC, 'detective'), (FEET, 'laceups')] + ust, [(MASK, 'cigon')] if sig else [])(d)[0]
    return f
PAL = [(C + 'suits/jacket.dmi', 'det_trenchcoat')]
import importlib
def atkili(fn, d):                                          # atkı pikselleri: paketteki dedektifle atkısız hâlinin farkı
    a, b, o = ATKI[d], joseph(PAL, 1)(d), fn(d).copy(); p, q, r = a.load(), b.load(), o.load()
    for y in range(32):
        for x in range(32):
            if p[x, y] != q[x, y] and p[x, y][3]: r[x, y] = p[x, y]
    return o
for d in 'snew': put(f'detN_{d}0', atkili(joseph(PAL), d)); put(f'detG_{d}0', atkili(joseph([]), d))
u = OUT['detG_s0'][0].copy(); q = u.load()
for y in range(4, 10):
    for x in range(12, 20):
        if sum(q[x, y][:3]) < 110 and y > 5: q[x, y] = (196, 150, 124, 255)
put('detU_s0', u)

# ---------------------------------------------------------------- organlar, kutular, aletler
OG, AL, TH = O + 'medical/organs/organs.dmi', O + 'medical/surgery_tools.dmi', 'icons/obj/storage/case.dmi'
for s in ('liver', 'liver-x', 'kidneys', 'stomach', 'lungs', 'eyes', 'heart-off'): koy('o_' + s.replace('-', '_'), OG, s)
for i in range(n_frames(OG, 'heart-on')): koy(f'kalp{i}', OG, 'heart-on', 1, None, i)
print('kalp', n_frames(OG, 'heart-on'))
yesil = lambda r, g, b: g > 150 and g > r + 30
koy('kutu', TH, 'organbox'); koy('kutuA', TH, 'organbox-working', 1, yesil)
for s in ('scalpel', 'retractor', 'hemostat', 'saw', 'cautery', 'optable', 'surgical_drapes'): koy('a_' + s, AL, s, s != 'optable')
ST = O + 'structures.dmi'
for s in ('morgue1', 'morgue3', 'morguet'): koy(s, ST, s, 0)
koy('sise', O + 'drinks/bottles.dmi', 'detflask'); koy('kelep', O + 'weapons/restraints.dmi', 'cuff'); koy('eldiven', O + 'clothing/gloves.dmi', 'latex_black')
SG = O + 'cigarettes.dmi'; koy('zippo', SG, 'zippo'); koy('zippoA', SG, 'zippo-on', 1, lambda r, g, b: r > 200 and g > 120)
koy('defter', O + 'service/bureaucracy.dmi', 'clipboard_black'); koy('kagit', O + 'service/bureaucracy.dmi', 'paper_words'); koy('fener', O + 'lighting.dmi', 'seclite'); koy('silah', O + 'weapons/guns/ballistic.dmi', 'c38')
VM = O + 'machines/vitals_monitor.dmi'
for s in ('ekg', 'ekg_fast', 'ekg_flat'): print(s, n_frames(VM, s))
def monitor(n, yol, fr): im = stack(G(VM, 'frame'), G(VM, 'buttons'), G(VM, 'mob') if 'mob' in dmi(os.path.join(R, VM)).states else new(), G(VM, yol, 's', fr)); put(n, im, parlak(im, lambda r, g, b: max(r, g, b) > 170)); trim(n)
for i in range(8): monitor(f'mon{i}', 'ekg', i * n_frames(VM, 'ekg') // 8); monitor(f'monH{i}', 'ekg_fast', i * n_frames(VM, 'ekg_fast') // 8)
monitor('monD', 'ekg_flat', 0)

SES = {'tur': ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'urk', 'fall', 'splat', 'sparks', 'amb', 'bip', 'buzz', 'hisirti', 'clang', 'click', 'doorO', 'zippo', 'ic', 'cuffs', 'pop', 'korna', 'cam', 'kilit', 'buckle', 'kumas'), 'dava': ('cuffs', 'zippo', 'ic', 'buckle', 'kumas', 'fenerS', 'duz', 'flicker', 'kilit', 'gasp', 'gasp2', 'teker')}
CR = 'items/handling/surgery/'
YENI = {'korna': 'items/bikehorn.ogg', 'nester': CR + 'scalpel1.ogg', 'nester2': CR + 'scalpel2.ogg', 'ekartor': CR + 'retractor1.ogg', 'pens': CR + 'hemostat1.ogg', 'dagla': CR + 'cautery1.ogg', 'organ1': CR + 'organ1.ogg', 'organ2': CR + 'organ2.ogg', 'eldivenS': 'items/equip/glove_equip.ogg', 'eldivenA': 'items/handling/glove_pick_up.ogg',
        'zippoA': 'items/lighter/zippo_on.ogg', 'zippoK': 'items/lighter/zippo_off.ogg', 'sigara': 'items/lighter/cig_light.ogg', 'teker': 'effects/roll.ogg', 'cekmece': 'items/deconstruct.ogg', 'sok': 'machines/defib/defib_zap.ogg', 'sokD': 'machines/defib/defib_charge.ogg', 'duz': 'effects/flatline3.ogg', 'salter': 'machines/lever/lever_start.ogg', 'sogut': 'machines/hiss.ogg'}
snd = {}
for p, L in SES.items():
    q = paket(p)['snd']; snd |= {k: q[k] for k in L if k in q and k not in snd}
print('eksik ses', sorted({k for L in SES.values() for k in L if k not in snd} - set(YENI)))
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)
snd['kalpS'] = __import__('kalp').kalp(R)

# Şapka başa giydirilmiş tek parça karakterler (kullanıcı kararı): şapka ayrı katman olarak başa oturtulmaz. Şapkanın üstünde kalan saç silinir
def giydir(n, yeni, sapka):
    for d in 'snew':
        im, g = (a.copy() for a in OUT[f'{n}_{d}0']); h = sapka(d); hp = h.load()
        for x in range(32):
            ys = [y for y in range(32) if hp[x, y][3] > 60]
            for y in range(ys[0] if ys else 0): im.putpixel((x, y), (0, 0, 0, 0)); g.putpixel((x, y), 0)
        bx = h.getbbox()
        for x in list(range(0, bx[0])) + list(range(bx[2], 32)):
            for y in range(0, bx[3] - 1): im.putpixel((x, y), (0, 0, 0, 0))
        im.alpha_composite(h); g.paste(0, (0, 0), h.getchannel('A').point(lambda v: 255 if v > 60 else 0)); put(f'{yeni}_{d}0', im, g)
FOTR = lambda d: G(C + 'head/hats.dmi', 'detective', d)
giydir('det', 'detS', FOTR); giydir('detN', 'detNS', FOTR); giydir('kar', 'karS', lambda d: OUT[f'karh_{d}'][0])
for d in 'snew': OUT.pop(f'deth_{d}'), OUT.pop(f'karh_{d}')
koy('sapka', O + 'clothing/head/hats.dmi', 'detective')

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'ciger', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const CG_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:                                       # önizleme: büyük, adlı değil; sıra çıktıda yazar
    L = [n for n in sorted(OUT)]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (14 * 36, (len(L) + 13) // 14 * 36), (92, 92, 100, 255))
    for i, n in enumerate(L):
        if n not in OUT: print('önizlemede yok', n); continue
        im = OUT[n][0]; im = im if im.width <= 36 and im.height <= 36 else im.resize((34, 34), 0); bg.alpha_composite(im, (i % 14 * 36 + 2, i // 14 * 36 + 2))
    bg.resize((bg.width * 3, bg.height * 3), 0).save(sys.argv[2])
