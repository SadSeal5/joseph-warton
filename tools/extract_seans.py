"""Seans: ilk görevine çıkan hain asistan, hedefi olan psikologla asansörde mahsur kalır. Görevli, koridor eşyası ve efektler üçlemenin paketinden (src/tur) seçilir;
asistan, psikolog, asansör kapısı, paneli, kat göstergesi, tabanca, çanta ve panolar oyundan alınır, src/seans/assets.js üretir.
Kullanım (önce extract_tur, extract_ian, extract_standoff ve extract_greenshift): python3 tools/extract_seans.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo', 'otomat', 'cam') or n.startswith(('fx_smoke', 'fx_sparks', 'guv_', 'guvh_', 'mely_', 'kar_', 'karh_')))
al(paket('standoff'), lambda n: n in ('bitki10', 'bitki16', 'w_saat', 'w_nt', 'w_dahili'))
al(paket('ian'), lambda n: n in ('tup', 'tupB'))
al(paket('greenshift'), lambda n: n == 'it_cop')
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


# ---------------------------------------------------------------- asistan: gri tulum, dağınık saç. psi: beyaz gömlek, mavi kravat, yuvarlak gözlük, kısa sakal. *U: gözü kapalı
JU, SP, NK = C + 'under/color.dmi', C + 'under/shorts_pants_shirts.dmi', C + 'neck.dmi'; FACE = HU + 'human_face.dmi'
def sac(h, r, sk=None):
    def f(o, d):
        if sk and d != 'n': o.alpha_composite(tint(G(FACE, 'facial_' + sk, d), r))
        o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
ASI = dress([(JU, 'jumpsuit', '#b3b3b3'), (FEET, 'sneakers_back', '#545454'), (FEET, 'sneakers_front', '#ffffff')], hr=sac('messy', '#8a5a2c'), skin='#f0c8a8', eye='#241510')
PSI = dress([(SP, 'buttondown', '#EEEEEE'), (SP, 'slacks', '#2c3350'), (SP, 'belt', '#17171B'), (SP, 'buckle', '#CBDBFC'), (FEET, 'laceups'), (NK, 'tie_greyscale_tied', '#3d6fd0')], [(EYE, 'glasses_thin')], hr=sac('business', '#3a2c26', 'fullbeard'), skin='#dba98a', eye='#161616')
for d in 'snew': put(f'asi_{d}0', ASI(d)[0]); put(f'psi_{d}0', PSI(d)[0])
SYN = lambda r, g, b: b > 110 and b > r + 40
# ---------------------------------------------------------------- asansör
LD, IN, WM, LI = O + 'doors/liftdoor.dmi', O + 'machines/lift_indicator.dmi', O + 'wallmounts.dmi', O + 'lighting.dmi'
print('kapı', n_frames(LD, 'opening'))
put('akapi0', G(LD, 'closed'))
for i in range(n_frames(LD, 'opening')): put(f'akapi{i + 1}', G(LD, 'opening', 's', i))
put('akapi9', G(LD, 'open'))
koy('gosterge', IN, 'lift_indo-base'); koy('okY', IN, 'lift_indo-up', 1, hep); koy('okA', IN, 'lift_indo-down', 1, hep); koy('panel', WM, 'elevpanel0', 1, SYN)
koy('ray', O + 'handrail.dmi', 'handrail'); koy('acil', LI, 'tube_emergency', d='n', lit=hep) if 'tube_emergency' in dmi(os.path.join(R, LI)).states else None
PO = O + 'poster.dmi'
for s in ('hang_in_there', 'help_others', 'here_for_your_safety', 'medical_slogan'): koy('po_' + s, PO, s)
FL = 'icons/turf/floors.dmi'; put('ahsap', G(FL, 'wood_large').convert('RGB').convert('RGBA'))
# ---------------------------------------------------------------- eşya
BA, BU = O + 'weapons/guns/ballistic.dmi', O + 'service/bureaucracy.dmi'
t = stack(G(BA, 'pistol'), G(BA, 'pistol_bolt'), G(BA, 'pistol_mag')); put('silah', t); trim('silah'); t = stack(G(BA, 'pistol'), G(BA, 'pistol_bolt')); put('silahB', t); trim('silahB')
koy('sarjor', O + 'weapons/guns/ammo.dmi', '9x19p-full')
koy('canta', O + 'storage/case.dmi', 'briefcase'); koy('kagit', BU, 'paper_words'); koy('bosk', BU, 'paper'); koy('kalem', BU, 'pen')
put('pano', stack(G(BU, 'clipboard'), G(BU, 'paper_words'), G(BU, 'clipboard_over'))); trim('pano')
for i, im in enumerate((OUT['kagit'][0].crop((0, 0, OUT['kagit'][0].width // 2, 32)), OUT['kagit'][0].crop((OUT['kagit'][0].width // 2, 0, OUT['kagit'][0].width, 32)))): put(f'yarim{i}', im); trim(f'yarim{i}')
TIS = Image.new('RGBA', (9, 8)); [TIS.putpixel((x, y), (244, 246, 250, 255) if (x + y) % 5 else (206, 212, 224, 255)) for y in range(8) for x in range(9) if abs(x - 4) + abs(y - 4) < 6]; put('mendil', TIS)

SES = {'tur': ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'fall', 'sparks', 'amb', 'bip', 'buzz', 'hisirti', 'clang', 'click', 'kilit', 'flicker', 'ding', 'karanlik', 'creak', 'buckle'), 'baba': ('asansor', 'lever', 'flicker', 'buckle'), 'greenshift': ('kalemK', 'tik')}
W = 'items/'
YENI = {'ping': 'machines/ping.ogg', 'hidro': 'vehicles/mecha/hydraulic.ogg', 'kapiA': 'machines/door/airlock_open.ogg' if 0 else 'machines/windowdoor.ogg', 'kagitA': W + 'handling/paper_pickup.ogg', 'kagitB': W + 'handling/paper_drop.ogg', 'cevirK': W + 'paper_flip.ogg', 'kalemT': W + 'pen_click.ogg',
        'sarjC': W + 'weapons/magout.ogg', 'sarjT': W + 'weapons/magin.ogg', 'cekS': W + 'handling/gun/gun_pick_up.ogg', 'birakS': W + 'handling/gun/gun_drop.ogg', 'panoD': W + 'handling/book_drop.ogg', 'cantaD': W + 'handling/toolbox/toolbox_drop.ogg', 'klik': 'machines/locktoggle.ogg', 'titrek': W + 'handling/component_pickup.ogg', 'cantaK': W + 'handling/toolbox/toolbox_pickup.ogg', 'kagitY': W + 'paper_flip.ogg', 'tikla': 'effects/glass/glassknock.ogg'}
snd = {}
for p, L in SES.items():
    q = paket(p)['snd']; snd |= {k: q[k] for k in L if k in q and k not in snd}
print('eksik ses', sorted({k for L in SES.values() for k in L if k not in snd} - set(YENI)))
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
f = os.path.join(HERE, 'src', 'seans', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const SE_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:                                       # önizleme: büyük, adlı değil; sıra çıktıda yazar
    L = [n for n in sorted(OUT)]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (14 * 36, (len(L) + 13) // 14 * 36), (92, 92, 100, 255))
    for i, n in enumerate(L):
        if n not in OUT: print('önizlemede yok', n); continue
        im = OUT[n][0]; im = im if im.width <= 36 and im.height <= 36 else im.resize((34, 34), 0); bg.alpha_composite(im, (i % 14 * 36 + 2, i // 14 * 36 + 2))
    bg.resize((bg.width * 3, bg.height * 3), 0).save(sys.argv[2])
