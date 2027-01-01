"""Hangisi Kaptan?: köprüde birebir aynı iki kaptan, yerleri silen bir hademe. Changeling zırhı, mürekkep oku, kan ve paspas oyundandır; src/hangisi/assets.js üretir.
Kullanım (önce extract_tur, extract_nanites, extract_yasa): python3 tools/extract_hangisi.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from kadro import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo') or n.startswith('fx_smoke'))
al(paket('tanik'), lambda n: n in ('tup', 'bitki10', 'w_nt', 'dolapT') or n.startswith('po_'))
al(paket('nanites'), lambda n: n == 'kimlik' or (n.startswith('kp') and n[2:] in [*'01234567', 'R']))
al(paket('yasa'), lambda n: n.startswith('y_'))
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
# Kaptan ve hademe aynı yüzdür: aynı saç, bıyık, ten (filmin ipucu)
YUZ, TEN = sac('business', '#b9b4aa', 'moustache'), '#f0cbb0'
CU, UC, AR = C + 'under/captain.dmi', C + 'under/civilian.dmi', C + 'suits/armor.dmi'
KP = [(CU, 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')]
kisi('kp', KP, [(HAT, 'captain')], YUZ, TEN); kisi('kpN', KP, (), YUZ, TEN)
LING = [(CU, 'captain'), (FEET, 'laceups'), (AR, 'lingarmor')]
kisi('lg', LING, [(C + 'head/helmet.dmi', 'lingarmorhelmet'), (HAT, 'captain')], None, TEN); kisi('lgN', LING, [(C + 'head/helmet.dmi', 'lingarmorhelmet')], None, TEN)
HD_ = [(UC, 'janitor'), (FEET, 'galoshes')]
kisi('had', HD_, [(HAT, 'purplesoft')], YUZ, TEN); kisi('hadK', HD_, [(HAT, 'captain')], YUZ, TEN)
kisi('ami', [(C + 'under/security.dmi', 'rhos'), (FEET, 'jackboots'), (AR, 'hos')], [(HAT, 'hoscap')], sac('bob', '#2c2024'), '#c48a66')
kisi('dok', [(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], (), sac('business', '#2a2a34'), '#8a5a3e')
kisi('asi', [(JUMP, 'jumpsuit', '#8a8a92'), (FEET, 'laceups')], (), sac('bedhead', '#a8502a'), '#f0c8a8')
kisi('muh', [(C + 'under/engineering.dmi', 'engine'), (FEET, 'workboots'), (C + 'suits/utility.dmi', 'hazard')], [(C + 'head/utility.dmi', 'hardhat0_yellow')], sac('bob', '#e0c068'), '#e2b08e')

# ---------------------------------------------------------------- eşya
JN, GN, PT = O + 'service/janitor.dmi', O + 'weapons/guns/energy.dmi', O + 'science/vatgrowing.dmi'
koy('mop', JN, 'mop'); im = G(JN, 'mopbucket'); put('kova', stack(im, G(JN, 'mopbucket_water'))); trim('kova')
koy('petri0', PT, 'petri_dish'); koy('cakmak', O + 'cigarettes.dmi', 'zippo'); koy('cakmakY', O + 'cigarettes.dmi', 'zippo-on', lambda r, g, b: r > 200 and g > 110)
koy('disk', O + 'devices/floppy_disks.dmi', 'nucleardisk')
x01 = stack(G(GN, 'hoslaser'), G(GN, 'hoslaser_kill'))           # oyunda kip ve şarj ayrı katmandır: dolu bataryada dört çubuk, 4'er piksel arayla (energy.dm :: update_overlays)
for i in range(4): x01.alpha_composite(G(GN, 'hoslaser_charge_kill'), (4 * i, 0))
put('silah', x01, parlak(x01, lambda r, g, b: r > 200 and g < 60)); trim('silah')
koy('pda', O + 'devices/modular_pda.dmi', 'pda'); koy('sapka', O + 'clothing/head/hats.dmi', 'captain')
im = G('icons/hud/screen_gen.dmi', 'arrow'); put('ok', im, mask(im, 220)); trim('ok')
BL = 'icons/effects/blood.dmi'; kz = lambda im: tint(im, '#ff2018') if sum(im.convert('RGB').resize((1, 1)).getpixel((0, 0))) and im.getextrema()[0][1] - im.getextrema()[1][1] < 30 else im
for i in range(1, 7): im = kz(G(BL, f'splatter{i}')); put(f'kan{i}', im); trim(f'kan{i}')
im = kz(G(BL, 'gibmid1')); put('kanK', im); trim('kanK')
im = G(PT, 'petri_dish'); k = kz(G(BL, 'floor1')).resize((10, 6), 0); w = im.getbbox(); o = im.copy(); o.alpha_composite(k, ((w[0] + w[2]) // 2 - 5, (w[1] + w[3]) // 2 - 3)); put('petri1', o); trim('petri1')
koy('islak', 'icons/effects/water.dmi', 'wet_floor_static', tr=0)
for d in 'snew': put(f'tilki_{d}0', G('icons/mob/simple/pets.dmi', 'fox', d))

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'gasp2', 'fall', 'clang', 'click', 'flicker', 'creak', 'hisirti', 'amb', 'karanlik', 'urk', 'megafon', 'buckle', 'bip', 'doorO', 'doorC', 'pop', 'slosh', 'scream1', 'scream5', 'ohh', 'splat'), 'tanik': ('klik', 'vur', 'tikla', 'tik'), 'seans': ('tik', 'ping'), 'yasa': ('ding', 'chime', 'yanlis', 'yanlis2', 'soru', 'onay', 'gul1'), 'sergi': ('sap', 'bez1', 'bez2')}
YENI = {**{f'abs{i}': f'effects/changeling_absorb/changeling_absorb{i}.ogg' for i in (1, 3, 5)}, 'zil': 'machines/beep/twobeep.ogg', 'saat': 'effects/clock_tick.ogg', 'cigS': 'effects/screech.ogg', 'silahC': 'items/weapons/gun/general/bolt_rack.ogg', 'damla': 'effects/droplet.ogg', 'zippoA': 'items/lighter/zippo_on.ogg', 'sirenK': 'announcer/alarm/bloblarm.ogg', 'zafer': 'effects/node_victory.ogg', 'para': 'effects/cashregister.ogg'}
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
f = os.path.join(HERE, 'src', 'hangisi', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const HK_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_'))]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (16 * 50, (len(L) + 15) // 16 * 34), (92, 92, 100, 255))
    for i, n in enumerate(L): im = OUT[n][0]; im = im if im.width <= 48 and im.height <= 32 else im.resize((32, 32), 0); bg.alpha_composite(im, (i % 16 * 50 + 1, i // 16 * 34 + 1))
    bg.resize((bg.width * 2, bg.height * 2), 0).save(sys.argv[2])
