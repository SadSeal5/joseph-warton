"""Açılış Gecesi: resim çizmeyi çok seven bir heretic, oyunun lanetli tablolarıyla sergi açar.
Tablolar (signs.dmi :: eldritch_painting_*), hayali yaratıklar, kusmuk ve sarmaşık oyundan alınır, src/sergi/assets.js üretir.
Kullanım (önce extract_tur ve extract_tanik): python3 tools/extract_sergi.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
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
al(paket('yasa'), lambda n: n in ('gk0', 'gc0'))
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
HASTA = '#9cc07a'                                           # midesi bulanan: aynı sprite, teni yeşil
def cift(n, kat, top=(), hr=True, ten='#f0c8a8'): adam(n, dress(kat, top, hr=hr, skin=ten)); adam(n + 'Y', dress(kat, top, hr=hr, skin=HASTA))
cift('res', [(JUMP, 'jumpsuit', '#4a3a52'), (FEET, 'laceups'), (C + 'suits/chaplain.dmi', 'hereticrobe')], [(O + 'clothing/head/beret.dmi', 'beret_worn', '#b0262c')], sac('bobcurl', '#3a2622', 'vandyke'), '#f2d6c0')
cift('asi', [(JUMP, 'jumpsuit', '#8a8a92'), (FEET, 'laceups')], hr=sac('bedhead', '#c9a24a'), ten='#f0c8a8')
cift('avk', [(SU, 'lawyer_purp'), (FEET, 'laceups')], hr=sac('business', '#2a2226'), ten='#e2b08e')
cift('sef', [(SU, 'waiter'), (FEET, 'laceups'), (C + 'suits/jacket.dmi', 'chef')], [(C + 'head/utility.dmi', 'chef')], sac(None, '#5a3a22', 'moustache'), ten='#d9a27c')
cift('sec', [(C + 'under/security.dmi', 'rsecurity'), (FEET, 'jackboots'), (ARM, 'armor_sec')], [(C + 'head/helmet.dmi', 'helmet')], sac('business', '#5a3a22'), ten='#c48a66')
cift('dok', [(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], hr=sac('bob', '#7a3a2a'), ten='#e8b894')
adam('ele', dress([(SU, 'really_black_suit'), (FEET, 'laceups')], [(C + 'eyes.dmi', 'sun')], hr=sac('business', '#e6e6ea'), skin='#f2dcc8'))
adam('mely', KADRO['mely'])

# ---------------------------------------------------------------- tablolar
SG = O + 'signs.dmi'
for n, s in (('kiz', 'weeping'), ('hanim', 'beauty'), ('calilik', 'vines'), ('pas', 'rust'), ('ziyafet', 'desire')): put('t_' + n, G(SG, 'eldritch_painting_' + s)); trim('t_' + n)
ART, EF = O + 'art/artstuff.dmi', 'icons/effects/eldritch.dmi'
def saheser(goz):                                           # altın çerçeve (artstuff) + kara tuval + oyunun eldritch gözü; göz ayrı katman değil, kare kare tek resim
    o = new(); o.paste((20, 10, 22, 255), (5, 5, 27, 27)); random.seed(7)
    for _ in range(90): x, y = random.randrange(5, 27), random.randrange(5, 27); o.putpixel((x, y), random.choice([(44, 14, 36, 255), (62, 16, 30, 255), (30, 14, 44, 255)]))
    g = goz.crop((5, 0, 27, 32)); o.alpha_composite(g, (5, 0)); m = new(); m.alpha_composite(g, (5, 0)); o.alpha_composite(G(ART, '24x24frame_gold')); return o, parlak(m, lambda r, g, b: r > 120)
for n, s in (('ac', 'eye_open'), ('kap', 'eye_close'), ('bak', 'eye_pulse')):
    N = n_frames(EF, s); print(s, N)
    for i in range(N): im, g = saheser(G(EF, s, 's', i)); put(f'g_{n}{i}', im, g)
im, g = saheser(new()); put('g_bos', im)
q = G(O + 'bedsheets.dmi', 'sheetred'); bb = q.getbbox(); put('ortu', q.crop((bb[0] + 1, bb[1] + 1, bb[2] - 7, bb[3] - 1)))
o = Image.new('RGBA', (22, 22), (236, 230, 214, 255)); [o.putpixel((x, y), (120, 116, 108, 255)) for y in range(4, 18, 3) for x in range(3, 19) if (x * 7 + y) % 9]; f_ = new(); f_.paste(o, (5, 5)); f_.alpha_composite(G(ART, '24x24frame_gold')); put('elestiri', f_)
koy('sehpa', ART, 'easel'); koy('palet', ART, 'palette'); koy('boya', O + 'art/crayons.dmi', 'crayonred'); koy('tuval', ART, '24x24'); koy('cerceve', ART, '24x24frame_simple')
for i in (1, 2, 3): koy(f'mum{i}', O + 'candle.dmi', f'candle{i}_lit', lambda r, g, b: r > 200 and g > 120)
koy('cekic', O + 'weapons/hammer.dmi', 'clawhammer'); koy('baston', O + 'weapons/staff.dmi', 'cane_white_on'); koy('kelepce', O + 'weapons/restraints.dmi', 'handcuff')
JN = O + 'service/janitor.dmi'; koy('mop', JN, 'mop'); koy('kova', JN, 'bucket')
koy('sarap', O + 'drinks/bottles.dmi', 'winebottle'); koy('kadeh', O + 'drinks/drinks.dmi', 'wineglass'); koy('peynir', O + 'food/food.dmi', 'cheesewheel'); koy('ciger', O + 'medical/organs/organs.dmi', 'liver')
im = G(MA + 'wallmounts.dmi', 'fire_bitem'); put('yangin', im); trim('yangin')
for i in range(1, 5): koy(f'kus{i}', 'icons/effects/blood.dmi', f'vomit_{i}')
SV = 'icons/mob/spacevines.dmi'
for n, s in (('sar0', 'Light1'), ('sar1', 'Med1'), ('sar2', 'Hvy1'), ('tomurcuk', 'bud0'), ('kapan', 'venus_human_trap')): koy(n, SV, s, tr=n[0] != 's')
put('pasli', G('icons/effects/rust_overlay.dmi', 'rust_default'))
EM, AN = 'icons/mob/nonhuman-player/eldritch_mobs.dmi', 'icons/mob/simple/animal.dmi'
for n, f, s in (('yProf', EM, 'raw_prophet'), ('yStal', EM, 'stalker'), ('yBalik', 'icons/mob/simple/carp.dmi', 'magicarp'), ('yGoz', 'icons/mob/simple/carp.dmi', 'eyeball'), ('ySalya', AN, 'otherthing'), ('yGolge', AN, 'faithless')):
    for d in 'snew': put(f'{n}_{d}0', G(f, s, d))
koy('yatak', O + 'medical/medical_bed.dmi', 'med_up'); koy('sand0', O + 'storage/crates.dmi', 'crate'); koy('sand2', O + 'storage/crates.dmi', 'largecrate')

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'gasp2', 'fall', 'clang', 'click', 'flicker', 'creak', 'hisirti', 'amb', 'karanlik', 'urk', 'megafon', 'buckle', 'bip'), 'tanik': ('klik', 'vur', 'tikla'), 'yasa': ('ding', 'chime', 'yanlis', 'gul1')}
HL, HM = 'effects/hallucinations/', 'mobs/humanoids/human/gag_vomit/'
YENI = {'kusma': HM + 'crack_vomit.ogg', **{f'ogur{i}': HM + f'gag{i}.ogg' for i in (1, 2, 3, 4)}, 'sap': 'effects/splat.ogg', 'lanetS': 'effects/magic/curse.ogg', 'hirla1': HL + 'growl1.ogg', 'hirla2': HL + 'growl2.ogg', 'hirla3': HL + 'growl3.ogg', 'uzak': HL + 'far_noise.ogg', 'kelep': 'items/weapons/handcuffs.ogg', 'silS': 'effects/slosh.ogg',
    'sarmasik': 'effects/magic/fleshtostone.ogg', 'uflem': 'effects/hygienebot_happy.ogg', 'hali1': 'effects/footstep/carpet1.ogg', 'hali2': 'effects/footstep/carpet2.ogg', 'hali3': 'effects/footstep/carpet3.ogg', 'isirik': 'items/eatfood.ogg', 'balikS': 'mobs/non-humanoids/space_dragon/space_dragon_roar.ogg', 'bez1': 'items/handling/cloth/cloth_drop1.ogg', 'bez2': 'items/handling/cloth/cloth_pickup2.ogg', 'alkisT': 'effects/wounds/crackandbleed.ogg'}
del YENI['alkisT'], YENI['uflem'], YENI['balikS']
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
f = os.path.join(HERE, 'src', 'sergi', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const SG_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_'))]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (16 * 50, (len(L) + 15) // 16 * 34), (92, 92, 100, 255))
    for i, n in enumerate(L): im = OUT[n][0]; im = im if im.width <= 48 and im.height <= 32 else im.resize((32, 32), 0); bg.alpha_composite(im, (i % 16 * 50 + 1, i // 16 * 34 + 1))
    bg.resize((bg.width * 2, bg.height * 2), 0).save(sys.argv[2])
