"""Ölüler Kanalı: ölenler hayalet tribününden vardiyayı maç gibi anlatır, sonunda ışıkları titretip bir doktoru geri getirirler.
Oyuncular, şok cihazı, ceset dolabı, mikrofon ve lambalar oyundandır; src/olu/assets.js üretir. Hayalet, oyundaki gibi kişinin kendi sprite'ının yarı saydam hâlidir (filmde verilir).
Kullanım (önce extract_tur, extract_tanik, extract_raunt, extract_ian): python3 tools/extract_olu.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from kadro import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo', 'duyA', 'duyK') or n.startswith(('fx_smoke', 'fx_sparks')))
al(paket('tanik'), lambda n: n in ('pano', 'bitki10', 'w_nt') or n.startswith('po_'))
al(paket('raunt'), lambda n: n.startswith('kapi') or n in tuple('r' + c for c in '0123456789'))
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

FACE, CIV, MED, LAB = HU + 'human_face.dmi', C + 'under/civilian.dmi', C + 'under/medical.dmi', C + 'suits/labcoat.dmi'
SU, HU_, UT = C + 'under/suits.dmi', C + 'head/utility.dmi', C + 'suits/utility.dmi'
def sac(h, r, sakal=None):
    def f(o, d):
        if sakal and d != 'n': o.alpha_composite(tint(G(FACE, 'facial_' + sakal, d), r))
        if h: o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
def adam(n, f, ust=None):
    for d in 'snew':
        r = f(d); im = (r[0] if isinstance(r, tuple) else r).copy()
        put(f'{n}_{d}0', ust(im, d) if ust else im)
def yesil(im, d):                                            # zehirlenmiş ten: yalnız açık ten pikselleri yeşile döner
    q = im.load()
    for y in range(32):
        for x in range(32):
            r, g, b, a = q[x, y]
            if a and r > 150 and r > g > b and r - b > 30: k = (r + g + b) / 3; q[x, y] = (int(k * .78), int(k * 1.06), int(k * .55), a)
    return im
def bant(im, d):                                             # yanaktaki yara bandı (stack_medical :: bandage'ın renkleri)
    if d == 'n': return im
    for x in {'s': (12, 13, 14), 'e': (17, 18), 'w': (13, 14)}[d]: im.putpixel((x, 9), (214, 120, 84, 255) if x != 13 else (255, 244, 226, 255))
    return im
TUN = dress([(JUMP, 'jumpsuit', '#8c3a34'), (FEET, 'sneakers_back', '#26282c'), (FEET, 'sneakers_front')], hr=sac('bedhead', '#2c2018'), skin='#eabf9e')
adam('tun', TUN); adam('tunY', TUN, yesil); adam('tunB', TUN, bant)
adam('ece', dress([(MED, 'scrubsblue'), (FEET, 'laceups'), (LAB, 'labcoat')], hr=sac('ponytail', '#a8482a'), skin='#f2ccb0'))
adam('riz', dress([(SU, 'waiter'), (FEET, 'laceups')], hr=sac('business', '#2a1e1a', 'selleck'), skin='#d8a078'))
adam('ner', dress([(MED, 'scrubsgreen'), (FEET, 'laceups'), (LAB, 'labcoat')], [(C + 'eyes.dmi', 'glasses_regular')], hr=sac('bun', '#d6d4d8'), skin='#e6c0a8'))
adam('kap', dress([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], [(HAT, 'captain')], hr=sac('business', '#8a7a68'), skin='#e0b090'))
OLU = [([(C + 'under/engineering.dmi', 'engine'), (FEET, 'workboots'), (UT, 'hazard')], ('bedhead', '#6a3c22'), '#d9a27c'), ([(C + 'under/rnd.dmi', 'science'), (FEET, 'laceups'), (LAB, 'labcoat')], ('bobcut', '#1e1a22'), '#f0d0b8'),
       ([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], ('buzzcut', '#2c2420'), '#7d4f35'), ([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], ('crewcut', '#c9a050'), '#e6b894'),
       ([(CIV, 'hydroponics'), (FEET, 'workboots'), (UT, 'apron')], ('braid', '#4a7a30'), '#b07850'), ([(CIV, 'janitor'), (FEET, 'laceups')], ('curls', '#8a5a2c'), '#f2ccb0'),
       ([(SU, 'waiter'), (FEET, 'laceups'), (UT, 'apronchef')], ('quiff', '#d2a655'), '#dfa985'), ([(JUMP, 'jumpsuit', '#9a9ea6'), (FEET, 'sneakers_back', '#3a3c44'), (FEET, 'sneakers_front')], ('spikey', '#b8583a'), '#f5d6be'),
       ([(CIV, 'mime'), (FEET, 'laceups')], ('bob', '#26222a'), '#f4ece8'), ([(MED, 'chemistry'), (FEET, 'laceups'), (LAB, 'labcoat')], ('ponytail2', '#7a4a9a'), '#c98f68')]
for i, (k, (h, r), sk) in enumerate(OLU): adam(f'olu{i}', dress([q for q in k], hr=sac(h, r), skin=sk))

# ---------------------------------------------------------------- eşya
DF, CL = O + 'medical/defib.dmi', O + 'storage/closet.dmi'
im = stack(G(DF, 'defibunit'), G(DF, 'defibunit-paddles'), G(DF, 'defibunit-powered'), G(DF, 'defibunit-charge100')); put('sok', im, parlak(im, lambda r, g, b: max(r, g, b) > 200 and max(r, g, b) - min(r, g, b) > 120)); trim('sok')
koy('kasik', DF, 'defibpaddles1', lambda r, g, b: g > 180 and r < 120)
DM = O + 'machines/defib_mount.dmi'
im = stack(G(DM, 'defibrillator_mount'), G(DM, 'defib'), G(DM, 'online'), G(DM, 'charge100')); put('aski', im, parlak(im, lambda r, g, b: max(r, g, b) > 200 and max(r, g, b) - min(r, g, b) > 120)); trim('aski'); koy('askiB', DM, 'defibrillator_mount')
B = G(CL, 'med_secure').getbbox()
def uzat(im, r, k=7):                                       # dolap insan boyuna uzatılır: düz bir piksel sırası k kez yinelenir
    r += B[1]; o = new(im.width, im.height + k); o.paste(im.crop((0, 0, im.width, r)), (0, 0)); o.paste(im.crop((0, r, im.width, im.height)), (0, r + k))
    for y in range(k): o.paste(im.crop((0, r, im.width, r + 1)), (0, r + y))
    return o
put('dolap0', uzat(stack(G(CL, 'med_secure'), G(CL, 'med_secure_door')), 17)); trim('dolap0')
ic, kol = uzat(G(CL, 'med_secure'), 25), uzat(G(CL, 'med_secure_open'), 19)
q = ic.load(); kara = [(x, y) for x in range(ic.width) for y in range(ic.height) if q[x, y][3] and max(q[x, y][:3]) < 110 and B[1] + 5 < y < B[1] + 38]; X0, X1 = min(p[0] for p in kara), max(p[0] for p in kara); Y0, Y1 = min(p[1] for p in kara), max(p[1] for p in kara)
ner = OUT['ner_e0'][0].convert('RGBA'); b = ner.getbbox(); ner = ner.crop(b); ic2 = ic.copy(); print('dolap içi', X1 - X0 + 1, Y1 - Y0 + 1, 'nermin', ner.size)
ic2.alpha_composite(ImageEnhance.Brightness(ner).enhance(.88), (X0 + (X1 - X0 + 1 - ner.width) // 2, Y1 + 1 - ner.height))   # bütün bedeniyle, yandan: karşıdan kolları sığmaz
for n, a in (('dolapB', ic), ('dolapN', ic2)): put(n, stack(a, kol)); trim(n)
koy('yatak', O + 'medical/medical_bed.dmi', 'med_up')
koy('mik', O + 'service/broadcast.dmi', 'microphone'); koy('sand_s', O + 'chairs.dmi', 'chair', tr=0); koy('sand_n', O + 'chairs.dmi', 'chair', d='n', tr=0)
put('silah', stack(*(G(O + 'weapons/guns/ballistic.dmi', q) for q in ('pistol', 'pistol_bolt', 'pistol_mag')))); trim('silah')   # sürgü ve şarjör oyunda ayrı katmandır
koy('kahve', O + 'drinks/coffee.dmi', 'coffee_cup'); koy('kabuk', O + 'service/hydroponics/harvest.dmi', 'banana_peel'); koy('bantE', O + 'medical/stack_medical.dmi', 'bandage')
koy('hap', O + 'medical/chemical.dmi', 'pill4'); koy('serum', O + 'medical/iv_drip.dmi', 'iv_drip'); koy('megafon', O + 'devices/voice.dmi', 'megaphone')
VM = O + 'machines/vending.dmi'; im = G(VM, 'med'); put('otomat', im, ImageChops.multiply(mask(G(VM, 'med-light-mask'), 170), mask(im))); trim('otomat')
SL = O + 'machines/sleeper.dmi'; koy('kapsul', SL, 'sleeper', lambda r, g, b: g > 190 and r < 140)
CM = O + 'machines/computer.dmi'; im = stack(G(CM, 'computer') if 'computer' in dmi(os.path.join(R, CM)).states else new(), G(CM, 'medcomp')); put('konsol', im, mask(G(CM, 'medcomp'), 170)); trim('konsol')

# ---------------------------------------------------------------- ses
SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'gasp2', 'fall', 'slip', 'clang', 'click', 'flicker', 'creak', 'hisirti', 'amb', 'karanlik', 'urk', 'bip', 'beep', 'ding', 'chime', 'pop', 'ohh', 'ic', 'megafon', 'doorO', 'sparks', 'uzay'), 'tanik': ('klik', 'vur', 'tikla', 'kagitA'), 'raunt': ('dudukH', 'gul1', 'gul2', 'iska')}
Q = 'machines/defib/'
YENI = {'sarj': Q + 'defib_charge.ogg', 'sokZ': Q + 'defib_zap.ogg', 'sokB': Q + 'defib_failed.ogg', 'sokO': Q + 'defib_success.ogg', 'hazir': Q + 'defib_ready.ogg', 'duz': 'effects/flatline3.ogg', 'titre': 'effects/light_flicker.ogg', 'hay1': 'effects/ghost.ogg', 'hay2': 'effects/ghost2.ogg', 'silahS': 'items/weapons/gun/pistol/shot.ogg', 'bosT': 'items/weapons/gun/general/dry_fire.ogg', 'dolapA': 'machines/closet/closet_open.ogg', 'bez': 'effects/rustle/rustle1.ogg'}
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
f = os.path.join(HERE, 'src', 'olu', 'assets.js')
open(f, 'w').write('const OK_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    from PIL import ImageDraw
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_', 'r')) and not n.endswith(('_n0', '_w0'))]
    bg = Image.new('RGBA', (12 * 110, (len(L) + 11) // 12 * 122), (92, 92, 100, 255)); dr = ImageDraw.Draw(bg)
    for i, n in enumerate(L): im = OUT[n][0].convert('RGBA'); k = min(3, 104 // max(im.size)) or 1; im = im.resize((im.width * k, im.height * k), 0); bg.alpha_composite(im, (i % 12 * 110 + 2, i // 12 * 122 + 2)); dr.text((i % 12 * 110 + 2, i // 12 * 122 + 106), n, fill='white')
    bg.save(sys.argv[2])
