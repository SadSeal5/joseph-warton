"""Son Raunt: palyaço ile mim tek kadro için on iki raunt boks yapar. Palyaço sağır olmuştur, bunu yalnız mim anlar.
Oyuncular, boks eldivenleri, çan, hakem forması ve mutfak kancası oyundan alınır, src/raunt/assets.js üretir.
Kullanım (önce extract_tur, extract_nanites ve extract_tanik): python3 tools/extract_raunt.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo') or n.startswith('fx_smoke'))
al(paket('tanik'), lambda n: n in ('pano', 'tup', 'bitki10', 'w_nt', 'dolapT') or n.startswith('po_'))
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

HN, MK, CO, FACE, HT, SV = C + 'hands.dmi', C + 'mask.dmi', C + 'under/costume.dmi', HU + 'human_face.dmi', C + 'head/hats.dmi', C + 'under/suits.dmi'
def sac(h, r, sk=None):
    def f(o, d):
        if sk and d != 'n': o.alpha_composite(tint(G(FACE, 'facial_' + sk, d), r))
        if h: o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
def ud(f, d, sp=None):
    im = f(d)[0].copy()
    if sp: im.alpha_composite(G(sp[0], sp[1], d))
    return im
PAL = lambda ft=1: dress([(CIV, 'clown')] + ([(FEET, 'clown')] if ft else []), [(MK, 'clown')], hr=False)
MIMF = lambda m='mime', e='#101010': dress([(CIV, 'mime'), (FEET, 'laceups')], [(MK, m)], hr=False, skin='#f0d8c8', eye=e)
ELD = {'pal': 'boxingyellow', 'mim': 'boxingblue'}
def goz(im, d, kac):                                        # kac: kapanan göz sayısı (2 kapalı, 1 kırpık)
    im = im.copy(); q = im.load(); L = sorted((x, y) for y in range(14) for x in range(32) if q[x, y][3] and q[x, y][1] > q[x, y][0] * 1.4 and q[x, y][1] > q[x, y][2] * 1.3)
    if kac == 1 and L: m = (L[0][0] + L[-1][0]) / 2; L = [p for p in L if p[0] > m]
    for p in L: im.putpixel(p, (96, 90, 96, 255))
    return im

# Karakterlere çizilmiş kol ya da el eklenmez (kullanıcı kararı): herkes oyundaki sprite'ıdır, eldiven giyilen eldiven katmanıdır. Yumruk, filmde gövdenin atılmasıyla verilir
def adam(n, f):
    for d in 'snew': put(f'{n}_{d}0', ud(f, d))
for n, f in (('pal', PAL()), ('mim', MIMF()), ('mimS', MIMF('sadmime'))):
    for d in 'snew': put(f'{n}_{d}0', ud(f, d, (HN, ELD[n[:3]])))
for d in 'sew':
    for a, k in (('mimU', 2), ('mimK', 1)): im = goz(ud(MIMF(), d), d, k); im.alpha_composite(G(HN, ELD['mim'], d)); put(f'{a}_{d}0', im)
def kemerli(n, f, e, ds='snew', kac=0):                       # şampiyonluk kemeri oyunun giyilen kemer katmanıdır
    for d in ds: im = ud(f, d); im = goz(im, d, kac) if kac else im; im.alpha_composite(G(C + 'belt.dmi', 'championbelt', d)); im.alpha_composite(G(HN, e, d)); put(f'{n}_{d}0', im)
kemerli('palB', PAL(), ELD['pal']); kemerli('mimB', MIMF(), ELD['mim']); kemerli('mimKB', MIMF(), ELD['mim'], 'sew', 1)
adam('palE', PAL()); adam('palY', PAL(0)); adam('mimE', MIMF())
adam('hak', dress([(CO, 'referee'), (FEET, 'laceups')], [(MK, 'whistle')], hr=sac('business', '#4a3a30'), skin='#e0b492'))
adam('ant', dress([(CIV, 'janitor'), (FEET, 'laceups')], [], hr=sac('business', '#9a9690', 'selleck'), skin='#c98f6c'))
adam('asc', dress([(C + 'under/suits.dmi', 'waiter'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'chef')], [(C + 'head/utility.dmi', 'chef')], hr=sac('bob', '#2a2226', 'selleck'), skin='#e8bc98'))
SEY = [([(C + 'under/engineering.dmi', 'engine'), (FEET, 'workboots'), (C + 'suits/utility.dmi', 'hazard')], ('bob', '#7a4428'), '#d9a27c'), ([(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], ('business', '#2a2226'), '#8a5a3c'),
       ([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], ('bedhead', '#a5432a'), '#f0c8a8'), ([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], ('business', '#c9a050'), '#e6b894'),
       ([(JUMP, 'jumpsuit', '#8a8a92'), (FEET, 'laceups')], ('bob', '#3a2a50'), '#f0d0b8'), ([(CIV, 'hydroponics'), (FEET, 'laceups'), (C + 'suits/utility.dmi', 'apron')], ('bedhead', '#3c5a2c'), '#b07850'),
       ([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups')], ('business', '#d8d4cc'), '#e8c0a0')]
for i, (k, (h, r), sk) in enumerate(SEY): adam(f'sey{i}', dress(k, hr=sac(h, r), skin=sk))

# ---------------------------------------------------------------- eşya
koy('can', O + 'structures.dmi', 'boxingbell', lambda r, g, b: g > 180 and r < 120); koy('kanca', O + 'service/kitchen.dmi', 'spikebloodymonkey'); koy('kancaB', O + 'service/kitchen.dmi', 'spike'); koy('torba', O + 'fluff/gym_equipment.dmi', 'punchingbag')
koy('kemer', O + 'clothing/belts.dmi', 'championbelt'); koy('korna', O + 'art/horn.dmi', 'bike_horn'); koy('kova', O + 'service/janitor.dmi', 'bucket'); koy('lapa', O + 'clothing/gloves.dmi', 'punch_mitts'); koy('pabuc', O + 'clothing/shoes.dmi', 'clown')
for i, s in enumerate(('boxing', 'boxingblue')): koy(f'eldK{i}', O + 'clothing/gloves.dmi', s)
LT = O + 'lighting.dmi'                                    # ışık çubukları: oyunun glowstick'i, yanan kısmı kendi renginde
for i, c in enumerate(('#ff6a6a', '#6fb0ff', '#7dff9a', '#ffd45a', '#ff8ae0')):
    a = tint(G(LT, 'glowstick-glow'), c); im = stack(G(LT, 'glowstick-on'), a); put(f'cub{i}', im, mask(a, 235)); trim(f'cub{i}')
airlock('kapi', 'public'); koy('tabela', O + 'machines/status_display.dmi', 'frame', tr=0)
for i in range(n_frames('icons/effects/effects.dmi', 'punch')): put(f'fx_punch{i}', G('icons/effects/effects.dmi', 'punch', 's', i), mask(G('icons/effects/effects.dmi', 'punch', 's', i)))
FON = {'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111'}
for n, f_ in FON.items():
    im = Image.new('RGBA', (5, 7), (14, 20, 16, 255)); [im.putpixel((1 + i % 3, 1 + i // 3), (120, 255, 150, 255)) for i, b in enumerate(f_) if b == '1']; put('r' + n, im, parlak(im, lambda r, g, b: g > 200))
random.seed(4); im = Image.new('RGBA', (32, 32), (196, 186, 168, 255))                                      # ring bezi: dokuma ve eski lekeler
for y in range(32):
    for x in range(32): k = 1 - .05 * ((x + y) % 2) - .05 * random.random(); im.putpixel((x, y), tuple(int(v * k) for v in (196, 186, 168)) + (255,))
put('bez', im)

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'fall', 'clang', 'click', 'flicker', 'creak', 'hisirti', 'amb'), 'tanik': ('klik', 'vur', 'kagitA', 'birakS')}
Q, W = 'effects/', 'items/weapons/'
YENI = {'honk': 'items/bikehorn.ogg', 'yum1': W + 'punch1.ogg', 'yum2': W + 'punch2.ogg', 'yum3': W + 'punch3.ogg', 'yum4': W + 'punch4.ogg', 'iska': W + 'punchmiss.ogg', 'gul1': 'items/sitcom_laugh/SitcomLaugh1.ogg', 'gul2': 'items/sitcom_laugh/SitcomLaugh2.ogg', 'dudukH': 'items/whistle/whistle.ogg', 'etS': Q + 'hit_punch.ogg', 'kapiA': 'machines/airlock/airlock.ogg'}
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
f = os.path.join(HERE, 'src', 'raunt', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const RN_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_', 'sey')) or n.startswith('sey0') or n.startswith('sey3')]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (16 * 50, (len(L) + 15) // 16 * 34), (92, 92, 100, 255))
    for i, n in enumerate(L): im = OUT[n][0]; im = im if im.width <= 48 and im.height <= 32 else im.resize((32, 32), 0); bg.alpha_composite(im, (i % 16 * 50 + 1, i // 16 * 34 + 1))
    bg.resize((bg.width * 2, bg.height * 2), 0).save(sys.argv[2])
