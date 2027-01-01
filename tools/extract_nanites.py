"""Nanites: ninja ile nanites'li kaptanın köprüdeki dövüşü. Ortak parçalar üçlemenin (src/tur), Kaptan Ian'ın (src/ian), Tokyo Kargo'nun ve Kimse Kıpırdamasın'ın (src/standoff) paketinden seçilir; kaptan, kılıçlar, kalp, ateş ve vuruş kareleri oyundan alınır, src/nanites/assets.js üretir.
Kaptanın nanites'li gövdesi oyunun kendi insan gövdesidir: kollar ve göğüs metal rengine çevrilir, aradan kızıl damarlar ışır.
Kullanım (önce extract_tur.py, extract_ian.py, extract_tokyo.py ve extract_standoff.py): python3 tools/extract_nanites.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
TUR, IAN, TK, ST = paket('tur'), paket('ian'), paket('tokyo'), paket('standoff')
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(TUR, lambda n: n in ('px', 'blob', 'halo') or n.startswith(('fx_smoke', 'fx_sparks')))
al(TK, lambda n: n.startswith('kan')); al(IAN, lambda n: n.startswith('ian_') or n == 'kimlik')
al(ST, lambda n: n.startswith(('ninja_', 'el_ninja', 'fx_girdi', 'fx_cikti')) or n == 'it_kat')

E = 'icons/effects/effects.dmi'; hep = lambda *a: True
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

# ---------------------------------------------------------------- Kaptan: ceketli (kptA), gömleksiz (kptB), nanites uyanmış (kptC), göğsü açılmış (kptY)
TEN, SPS, FACE = '#e6b48f', C + 'under/shorts_pants_shirts.dmi', HU + 'human_face.dmi'
def yuz(o, d):
    if d != 'n': o.alpha_composite(G(EYE, 'glasses_regular', d))
    o.alpha_composite(tint(G(FACE, 'hair_business2', d), '#8f8a84')); return o
def ceket(d): return yuz(wear(body(d, TEN, '#33261c'), d, [(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], TEN), d)
def metal(o, d, k):                                         # k: nanites'in gövdeye yayılışı 0..1; kollar önce kararır
    b = HU + 'bodyparts_greyscale.dmi'; g = Image.new('L', o.size); q, gp = o.load(), g.load(); random.seed(11 + 'snew'.index(d)); kol = new(); met = set()
    for p in ('l_arm', 'r_arm'): kol.alpha_composite(G(b, 'human_' + p, d))
    for p in ('l_hand', 'r_hand'): kol.alpha_composite(G(b, 'human_' + p, d))
    gov = G(b, 'human_chest_m', d); ka, ga = kol.load(), gov.load(); bb = gov.getbbox()
    for y in range(32):
        for x in range(32):
            kolda = ka[x, y][3] > 60; govde = ga[x, y][3] > 60 and y < 21
            if not (kolda or govde) or not q[x, y][3]: continue
            uz = 0 if kolda else .25 + .75 * (1 - abs(x - (bb[0] + bb[2] - 1) / 2) / ((bb[2] - bb[0]) / 2))      # göğsün ortası en son
            if uz + random.random() * .22 > k: continue
            r, gr, bl, a = q[x, y]; v = (r + gr + bl) / 765; n = random.random(); c = 26 + v * 62 + n * 12; q[x, y] = (int(c), int(c * 1.0), int(c * 1.12), 255)
            met.add((x, y))
    for j in range(4):                                       # kızıl damarlar: metalin içinde yürüyen kısa çizgiler
        if not met: break
        x, y = random.choice(sorted(met))
        for _ in range(5):
            if (x, y) in met: q[x, y] = (226, 58, 26, 255) if _ % 4 else (255, 120, 50, 255); gp[x, y] = 90
            x += random.choice((-1, 0, 1)); y += random.choice((0, 1, 1))
    return o, g
def ciplak(d, k=0, yara=0):
    o = wear(body(d, TEN, '#33261c'), d, [(SPS, 'slacks', '#3b4668'), (FEET, 'laceups')], TEN); o.alpha_composite(G(SPS, 'belt', d)); o, g = metal(o, d, k) if k else (o, Image.new('L', o.size)); yuz(o, d)
    if yara and d != 'n':
        x0 = {'s': 15, 'e': 16, 'w': 14}[d]
        for x, y, c in ((0, 0, '#1c0508'), (1, 0, '#1c0508'), (0, 1, '#1c0508'), (1, 1, '#2c070b'), (-1, 0, '#7a1016'), (2, 1, '#7a1016'), (0, -1, '#8c141b'), (1, 2, '#8c141b'), (0, 3, '#7a1016'), (1, 4, '#6d0d12')): o.putpixel((x0 + x, 15 + y), rgb(c) + (255,)); g.putpixel((x0 + x, 15 + y), 0)
    return o, g
def sapka(d): return G(HAT, 'captain', d)
for d in 'snew':
    put(f'kptA_{d}0', ceket(d)); put(f'kptB_{d}0', ciplak(d)[0]); put(f'kptK_{d}0', *ciplak(d, .55)); put(f'kptC_{d}0', *ciplak(d, 1.02)); put(f'kptY_{d}0', *ciplak(d, .8, 1)); put(f'kptAh_{d}', sapka(d))
put('it_sapka', G(O + 'clothing/head/hats.dmi', 'captain')); trim('it_sapka')
put('it_ceket', G(O + 'clothing/suits/armor.dmi', 'capcarapace')); trim('it_ceket')

# ---------------------------------------------------------------- kılıçlar: ninjanın katanası (bütün ve kırık), kaptanın kendi kılıcı
def kir(n, im, sap):                                        # kılıcı namlunun ortasından ikiye böler; sap: kabza parçası mı
    o = im.copy(); q = o.load(); bb = im.getbbox()
    for y in range(o.height):
        for x in range(o.width):
            u = ((x - bb[0]) / (bb[2] - bb[0]) + (y - bb[1]) / (bb[3] - bb[1])) / 2 + (x % 2) * .03
            if (u > .52) == bool(sap): q[x, y] = (0, 0, 0, 0)
    put(n, o, parlak(o, lambda r, g, b: g > 120 and g > r + 40))
KT = G(O + 'weapons/sword.dmi', 'energy_katana'); kir('it_katS', KT, 1); kir('it_katU', KT, 0); trim('it_katU')
koy('it_hf1', O + 'weapons/sword.dmi', 'hfrequency1', 0, lambda r, g, b: r > 130 and r > g + 50)   # büyücünün kılıcı (Kişisel Değil'de Ian'a kalır)
CAN = 'icons/obj/medical/organs/organs.dmi'
for i in range(n_frames(CAN, 'heart-on')):                  # oyunun atan kalbi; üstüne nanites: kararmış kas, kızıl damar
    im = G(CAN, 'heart-on', 's', i).copy(); g = Image.new('L', im.size); q, gp = im.load(), g.load(); random.seed(3)
    for y in range(32):
        for x in range(32):
            r, gr, b, a = q[x, y]; n = random.random()
            if a < 60: continue
            if n > .78: q[x, y] = (255, 84, 36, 255); gp[x, y] = 230
            elif n > .42: v = int(30 + r * .22); q[x, y] = (v, v, int(v * 1.1), 255)
    put(f'kalp{i}', im, g); trim(f'kalp{i}')
print('kalp', n_frames(CAN, 'heart-on'))

# ---------------------------------------------------------------- oyunun vuruş kareleri, ateş, patlama
say = {}
for n, s in (('punch', 'punch'), ('kick', 'kick'), ('slash', 'slash'), ('smash', 'smash'), ('yuksek', 'highfreq_slash'), ('kalkan', 'shield-flash'), ('patlama', 'explosion'), ('elek', 'electricity')):
    say[n] = n_frames(E, s)
    for i in range(say[n]): koy(f'fx_{n}{i}', E, s, 0, hep, i)
for i in range(n_frames('icons/effects/fire.dmi', 'fire')): koy(f'ates{i}', 'icons/effects/fire.dmi', 'fire', 1, hep, i)
say['ates'] = n_frames('icons/effects/fire.dmi', 'fire'); koy('yanik', E, 'scorch', 0); koy('cokuk', E, 'dent', 0)
print(say)
KN = O + 'machines/computer.dmi'; im = stack(G(KN, 'computer'), G(KN, 'computer_broken')); put('konsolK', im); trim('konsolK')

# ---------------------------------------------------------------- köprünün güney kapısı: kapalı, sekiz kare açılış, reddeden ışık
DK, OV = O + 'doors/airlocks/station/command.dmi', O + 'doors/airlocks/station/overlays.dmi'
def kapi(n, st, dolgu, fr=0, isik=None):
    im = stack(G(DK, st, 's', fr), G(DK, dolgu, 's', fr)); g = None
    if isik: l = G(OV, isik[0], 's', isik[1]); im.alpha_composite(l); g = mask(l, 255)
    put(n, im, g)
kapi('kp0', 'closed', 'fill_closed'); N = n_frames(DK, 'opening')
for i in range(1, 7): kapi(f'kp{i}', 'opening', 'fill_opening', min(N - 1, i * N // 7), ('lights_opening', min(n_frames(OV, 'lights_opening') - 1, i - 1)))
kapi('kp7', 'open', 'fill_open'); kapi('kpR', 'closed', 'fill_closed', 0, ('lights_denied', 0))
ALR = O + 'machines/status_display.dmi'; im = stack(G(ALR, 'frame'), G(ALR, 'redalert')); put('d_kirmizi', im, G(ALR, 'redalert').getchannel('A').point(lambda a: 200 if a > 60 else 0)); trim('d_kirmizi')

SES = {'tur': ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'sig', 'urk', 'fall', 'splat', 'sparks', 'amb', 'bip', 'buzz', 'hisirti', 'clang', 'cam', 'dsarj', 'doorO', 'expl', 'megafon', 'creak', 'dzap', 'agir'), 'ian': ('hav',), 'standoff': ('kin', 'isin', 'kes')}
YENI = {'knock': 'effects/magic/knock.ogg', 'parry': 'items/weapons/parry.ogg', 'parry2': 'effects/parry.ogg', 'blok': 'items/weapons/block_blade.ogg', 'rapier': 'items/weapons/rapierhit.ogg', 'sav': 'items/weapons/slashmiss.ogg', 'yum1': 'items/weapons/punch1.ogg', 'yum2': 'items/weapons/punch3.ogg', 'yum3': 'items/weapons/punch4.ogg', 'iska': 'items/weapons/punchmiss.ogg',
        'homerun': 'items/weapons/homerun.ogg', 'meteor': 'effects/meteorimpact.ogg', 'smash': 'items/weapons/smash.ogg', 'gong': 'effects/gong.ogg', 'kopar': 'effects/dismember.ogg', 'kan1': 'effects/wounds/blood2.ogg', 'del': 'effects/wounds/pierce2.ogg', 'firla': 'items/weapons/throwhard.ogg', 'ates': 'effects/comfyfire.ogg', 'slam': 'items/weapons/slam.ogg', 'cam2': 'effects/glass/glassbr2.ogg'}
snd = {k: paket(p)['snd'][k] for p, L in SES.items() for k in L if k in paket(p)['snd']}; print('eksik ses', [k for L in SES.values() for k in L if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)
snd['kalpS'] = __import__('kalp').kalp(R)                   # küçük hoparlörde de duyulan kalp atışı

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'nanites', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const NN_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:                                       # önizleme: büyük, adlı değil; sıra (kptA, kptB, kptK, kptC, kptY, silahlar)
    L = [f'{n}_{d}0' for n in ('kptA', 'kptB', 'kptK', 'kptC', 'kptY', 'ninja') for d in 'snew'] + ['it_sapka', 'it_ceket', 'it_katS', 'it_katU', 'it_kat', 'it_hf1', 'kalp0', 'konsolK', 'kp0', 'kp4', 'kp7', 'kpR', 'fx_yuksek0', 'fx_yuksek2', 'fx_kalkan0', 'fx_kalkan3', 'fx_patlama2', 'ates0', 'fx_punch1', 'fx_smash2', 'kimlik', 'ian_e0', 'd_kirmizi', 'fx_slash2']
    bg = Image.new('RGBA', (8 * 36, (len(L) + 7) // 8 * 36), (92, 92, 100, 255))
    for i, n in enumerate(L):
        if n not in OUT: print('önizlemede yok', n); continue
        im = OUT[n][0]; im = im if im.width <= 36 and im.height <= 36 else im.resize((34, 34), 0); bg.alpha_composite(im, (i % 8 * 36 + 2, i // 8 * 36 + 2))
    bg.resize((bg.width * 4, bg.height * 4), 0).save(sys.argv[2])
