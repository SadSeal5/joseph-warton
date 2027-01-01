"""Kişisel Değil: büyücü ile ninjanın Lavaland'da gün batımındaki kılıç düellosu. Ortak parçalar üçlemenin (src/tur), Kaptan Ian'ın, Kimse Kıpırdamasın'ın ve Nanites'in paketinden seçilir;
büyücü, yüksek frekanslı kılıcı, yere bırakılan asalar, bazalt zemin, lav, kaya ve kemikler oyundan alınır, src/kisisel/assets.js üretir.
Kullanım (önce extract_tur, extract_ian, extract_standoff, extract_nanites ve extract_lavaland): python3 tools/extract_kisisel.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo', 'it_kagit') or n.startswith(('fx_smoke', 'fx_sparks')))
al(paket('ian'), lambda n: n.startswith('ian_'))
al(paket('standoff'), lambda n: n.startswith(('ninja_', 'fx_girdi', 'fx_cikti')) or n == 'it_kat')
al(paket('nanites'), lambda n: n.startswith(('fx_slash', 'fx_yuksek', 'fx_kalkan', 'fx_patlama', 'fx_elek', 'ates', 'yanik')))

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

# ---------------------------------------------------------------- büyücü: şapkasız gövde (buy) + ayrı şapka (buyh); ikiye ayrılan şapka
FACE = HU + 'human_face.dmi'; TEN, KIR = '#e8c4a4', '#d9d6cf'
def buyucu(d, renk='wizard', sac=KIR, sakal='facial_wise'):
    o = wear(body(d, TEN, '#2a4a7a'), d, [(C + 'under/color.dmi', 'jumpsuit', '#33406e'), (FEET, 'sandals' if 'sandals' in dmi(os.path.join(R, FEET)).states else 'laceups'), (C + 'suits/wizard.dmi', renk)], TEN)
    if d != 'n': o.alpha_composite(tint(G(FACE, sakal, d), sac))
    o.alpha_composite(tint(G(FACE, 'hair_long', d), sac)); return o
for d in 'snew': put(f'buy_{d}0', buyucu(d)); put(f'buyh_{d}', G(C + 'head/wizard.dmi', 'wizard', d))
for a, r, c, k in (('bk', 'redwizard', '#8a4a22', 'facial_fullbeard'), ('bs', 'yellowwizard', '#3a2a20', 'facial_wise')):       # okul arkadaşları: kırmızı ve sarı cüppeli
    for d in 'snew': o = buyucu(d, r, c, k); o.alpha_composite(G(C + 'head/wizard.dmi', r, d)); put(f'{a}_{d}0', o)
SP = G(O + 'clothing/head/wizard.dmi', 'wizard'); put('it_sapka', SP); trim('it_sapka'); SP = OUT['it_sapka'][0]
for n, sol in (('it_sap1', 1), ('it_sap2', 0)):             # şapkanın iki yarısı: kesik hafif eğridir
    o = SP.copy(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            k = o.width * .54 + (o.height / 2 - y) * .12
            if (x < k) != bool(sol): q[x, y] = (0, 0, 0, 0)
            elif abs(x - k) <= 1 and q[x, y][3]: q[x, y] = (232, 226, 250, 255)
    put(n, o)
SW = O + 'weapons/sword.dmi'; kizil = lambda r, g, b: r > 130 and r > g + 50
koy('it_hf', SW, 'hfrequency0', 0, kizil); koy('it_hf1', SW, 'hfrequency1', 0, kizil)

# ---------------------------------------------------------------- "büyü yok, hile yok": yere bırakılanlar
MG = O + 'weapons/guns/magic.dmi'; LB = O + 'service/library.dmi'; GR = O + 'weapons/grenade.dmi'
for s in ('staffofchange', 'staffofanimation', 'staffofhealing', 'staffofchaos', 'staffofdoor', 'broom', 'firewand', 'polywand', 'deathwand', 'telewand', 'pizzawand', 'bananawand', 'staffofwipe'): koy('b_' + s, MG, s)
for s in ('bookfireball', 'bookknock', 'booksmoke', 'bookhorses', 'bookcheese', 'chuuni_manga', 'stealthmanual'): koy('b_' + s, LB, s)
SP = OUT['b_bookknock'][0]
for n, sol in (('it_kn1', 1), ('it_kn2', 0)):                # Ian'ın parçaladığı Knock kitabı: iki yarı, dişli kenar
    o = SP.copy(); q = o.load()
    for y in range(o.height):
        for x in range(o.width):
            k = o.width * .5 + (0, 1, 2, 1, -1, -2, 0, 1)[y % 8]
            if (x < k) != bool(sol): q[x, y] = (0, 0, 0, 0)
            elif abs(x - k) <= 1 and q[x, y][3]: q[x, y] = (236, 230, 214, 255)
    put(n, o)
koy('b_rulo', O + 'scrolls.dmi', 'scroll'); koy('n_yildiz', O + 'weapons/thrown.dmi', 'throwingstar'); koy('n_eyildiz', O + 'weapons/thrown.dmi', 'eshuriken', 1, hep)
koy('n_ordek', O + 'watercloset.dmi', 'rubberducky'); koy('n_c4', GR, 'plastic-explosive0'); koy('n_ninjac4', GR, 'ninja-explosive0'); koy('n_duman', GR, 'smokewhite'); koy('n_emp', GR, 'emp'); koy('n_mayin', GR, 'landmine')

AN = 'icons/mob/simple/animal.dmi'
for d in 'snew': koy(f'tavuk_{d}', AN, 'chicken_white', 1, None, 0, d)
for i in range(n_frames('icons/mob/simple/bees.dmi', 'bee_wings')): im = stack(G('icons/mob/simple/bees.dmi', 'bee_base', 'e', 0), tint(G('icons/mob/simple/bees.dmi', 'bee_grey', 'e', 0), '#ffc81e'), G('icons/mob/simple/bees.dmi', 'bee_wings', 'e', i)); put(f'ari{i}', im); trim(f'ari{i}')
PRJ = O + 'weapons/guns/projectiles.dmi'
for i in range(n_frames(PRJ, 'fireball')): koy(f'top{i}', PRJ, 'fireball', 0, hep, i, 'e')
# ---------------------------------------------------------------- Lavaland: bazalt, lav, kaya, kemik, bitki
FL = 'icons/turf/floors.dmi'
for i in range(13): koy(f'bz{i}', FL, f'basalt{i}', 0)
for s in (255, 110, 157): koy(f'lav{s}', 'icons/turf/floors/lava.dmi', f'lava-{s}', 0, lambda r, g, b: r > 150)
RK = O + 'fluff/flora/rocks.dmi'
for s in ('lavarocks1', 'lavarocks2', 'lavarocks3', 'basalt1', 'basalt2', 'basalt3', 'basalt4', 'volcano_1', 'volcano_3'): koy('ky_' + s, RK, s)
ST = O + 'art/statuelarge.dmi'
for d in 'sew': koy('rib_' + d, ST, 'rib', 1, None, 0, d)
koy('kafatasi', ST, 'skull'); AF = O + 'mining_zones/ash_flora.dmi'
for s in ('cactus1', 'cactus3', 's_mushroom2', 'l_mushroom2', 'fireblossom1', 'shrub1', 'shrub3', 'flower2'): koy('bt_' + s, AF, s)
def lavaland():                                             # kaya duvarının üstü ve ön yüzü, Lavaland haritasının paketinden
    P = paket('lavaland'); sh = ac(P['sheet'] if 'sheet' in P else P['atlas'], 'RGBA')
    for n in LV:
        if n not in P['pos']: print('lavaland yok', n); continue
        x, y, w, h = P['pos'][n]; put('lv_' + n, sh.crop((x, y, x + w, y + h)))
LV = ('wallRock_front',)
lavaland()
def kaya():                                                 # büyücünün çıktığı kaya: oyunun kayalarından yığılır, eğik bir hatla ikiye kesilir
    W, H_ = 100, 52; o = new(W, H_); random.seed(7); ad = [G(RK, f'basalt{i}') for i in (1, 2, 3, 4)]; ad = [a.crop(a.getbbox()) for a in ad]
    for _ in range(420):
        y = random.randint(0, H_ - 6); k = (y / H_) ** .5; x = random.randint(int(13 - 13 * k), int(W - 20 - 8 * (1 - k))); a = random.choice(ad); a = a.transpose(Image.FLIP_LEFT_RIGHT) if random.random() < .5 else a
        v = .62 + .5 * (1 - y / H_) + random.random() * .12; a = ImageEnhance.Brightness(a).enhance(v); o.alpha_composite(a, (max(0, min(W - a.width, x)), max(0, min(H_ - a.height, y)))) if a.width <= W else None
    q = o.load()
    for x in range(W):                                      # üstü düzleşir: üstünde durulur
        for y in range(5): q[x, y] = (0, 0, 0, 0)
    ust = [next((y for y in range(H_) if q[x, y][3] > 60), H_) for x in range(W)]
    for x in range(14, W - 12):
        for y in range(5, 16): 
            if q[x, y][3] < 60: q[x, y] = (88, 84, 84, 255)
    for x in range(W):
        for y in range(5, H_):
            if q[x, y][3] > 60 and q[x, y - 1][3] < 60: r, g, b, a = q[x, y]; q[x, y] = (min(255, r + 50), min(255, g + 42), min(255, b + 38), 255)
    a, b = o.copy(), o.copy(); qa, qb = a.load(), b.load()
    for x in range(W):
        c = 18 + x * 16 / W
        for y in range(H_):
            if y < c: qa[x, y] = (0, 0, 0, 0)
            else: qb[x, y] = (0, 0, 0, 0)
            if 0 <= y - c < 1 and qa[x, y][3]: qa[x, y] = (196, 178, 170, 255)
    put('kaya_tam', o); put('kaya_alt', a); put('kaya_ust', b)
kaya()

SES = {'tur': ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'sig', 'ohh', 'fall', 'sparks', 'bip', 'click', 'hisirti', 'clang', 'doorO', 'megafon', 'agir', 'kutla', 'cup', 'ic', 'laugh', 'pop', 'bonk', 'zip', 'mantar', 'ates', 'scream1'), 'ian': ('hav',), 'standoff': ('kin', 'isin', 'kes', 'ruzgar'), 'nanites': ('parry', 'parry2', 'blok', 'rapier', 'sav', 'iska', 'meteor', 'firla')}
YENI = {'knock': 'effects/magic/knock.ogg', 'tavuk': 'mobs/non-humanoids/chicken/bagawk.ogg', 'ari': 'mobs/non-humanoids/bee/bee.ogg', 'asaT': 'effects/magic/fireball.ogg', 'isinA': 'effects/magic/teleport_app.ogg', 'isinD': 'effects/magic/teleport_diss.ogg', 'asa': 'effects/magic/staff_change.ogg', 'kaya': 'effects/rock/rocktap1.ogg', 'kaya2': 'effects/break_stone.ogg', 'kaydir': 'effects/stonedoor_openclose.ogg', 'viyk': 'items/toy_squeak/toysqueak1.ogg', 'kitap': 'effects/page_turn/pageturn1.ogg', 'tahta': 'items/weapons/genhit1.ogg'}
snd = {k: paket(p)['snd'][k] for p, L in SES.items() for k in L if k in paket(p)['snd']}; print('eksik ses', [k for L in SES.values() for k in L if k not in snd])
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
f = os.path.join(HERE, 'src', 'kisisel', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const KD_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:                                       # önizleme: büyük, adlı değil; sıra çıktıda yazar
    L = [n for n in sorted(OUT) if not n.startswith(('fx_', 'c', 'bz', 'galen', 'nova', 'mely', 'pembe', 'mahsul', 'bart'))] + ['bz0', 'bz5']; print(list(enumerate(L)))
    bg = Image.new('RGBA', (14 * 36, (len(L) + 13) // 14 * 36), (92, 92, 100, 255))
    for i, n in enumerate(L):
        if n not in OUT: print('önizlemede yok', n); continue
        im = OUT[n][0]; im = im if im.width <= 36 and im.height <= 36 else im.resize((34, 34), 0); bg.alpha_composite(im, (i % 14 * 36 + 2, i // 14 * 36 + 2))
    bg.resize((bg.width * 3, bg.height * 3), 0).save(sys.argv[2])
