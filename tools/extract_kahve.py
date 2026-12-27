"""Kahve Makinesi: sprite ve sesleri PsychonautStationMy'dan okur, src/kahve/assets.js üretir.
Joseph, klonlama makinesi, oda ve atkılar giriş bölümünün tarifleriyle birebir aynıdır (extract_kaptan / extract_joseph).
Kullanım: python3 tools/extract_kahve.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
import math
from PIL import ImageDraw

src, OLD = dict(OUT), OUT
OUT.clear()                                                 # extract.put aynı sözlüğe yazar: yalnız bu filmin kullandıkları kalsın
keep = lambda *ns: [OUT.__setitem__(n, src[n]) for n in ns]
MASK = C + 'mask.dmi'; SEC = C + 'under/security.dmi'; MED = C + 'under/medical.dmi'; ENG = C + 'under/engineering.dmi'; RND = C + 'under/rnd.dmi'
CAR = C + 'under/cargo.dmi'; SUIT = C + 'under/suits.dmi'; LAB = C + 'suits/labcoat.dmi'; UTI = C + 'suits/utility.dmi'; JAC = C + 'suits/jacket.dmi'; HUT = C + 'head/utility.dmi'

def face(d, style=None, color='#3a2a1c', beard=None):
    def f(o, d):
        if beard and d != 'n': o.alpha_composite(tint(G(HU + 'human_face.dmi', 'facial_' + beard, d), color))
        if style: o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_' + style, d), color))
    return f
def who(name, fn, hat=None, over=None):                     # şapka ayrı katman ({ad}h_{yön})
    for d in 'snew':
        im = fn(d)[0].copy()
        if over: im.alpha_composite(over(d))
        put(f'{name}_{d}0', im)
        if hat: put(f'{name}h_{d}', G(hat[0], hat[1], d))

# ---------------------------------------------------------------- kadro
sc = lambda i: (lambda d: src[f'sc{i}_{d}'][0])
who('joe', CAST['joe'], over=sc(0))
who('gen', dress([(RND, 'genetics'), (FEET, 'laceups'), (LAB, 'labcoat')], [(EYE, 'glasses_circle')], hr=face(0, 'spikey', '#8b8b90', 'selleck'), skin='#e6bea0'))
who('tem', dress([(CIV, 'janitor'), (FEET, 'galoshes')], hr=face(0, 'crewcut', '#2b201a', 'selleck'), skin='#a86f4a'), (HAT, 'mimesoft'))
who('bart', dress([(CIV, 'purplebartender'), (FEET, 'laceups'), (UTI, 'apronchef')], hr=face(0, 'gelled', '#241a16', 'selleck'), skin='#d9a27c'))
who('guv', dress([(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec'), (C + 'ears.dmi', 'srv_headset')], hr=face(0, 'buzzcut', '#3a2a1c'), skin='#c98f68'), (HAT, 'secsoft'))
who('cer', dress([(MED, 'scrubsblue'), (FEET, 'laceups')], [(MASK, 'sterile')], hr=face(0, 'parted', '#7d3420'), skin='#f5d6be'))
who('kpt', dress([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], hr=face(0, 'gelled', '#8b8b90', 'fullbeard'), skin='#dfa985'), (HAT, 'captain'))
maymun = lambda d: (G(HU + 'human.dmi', 'monkey', d), None)      # Muzo: genetikçinin maymunu
who('muz', maymun)

# ---------------------------------------------------------------- mürettebat: otuz ayrı görünüş (Kahraman ile aynı kişiler)
UN = [((MED, 'medical'), (LAB, 'labcoat')), ((ENG, 'engine'), (UTI, 'hazard')), ((CAR, 'cargotech'),), ((SEC, 'rsecurity'), (ARM, 'armor_sec')), ((RND, 'science'), (LAB, 'labcoat')), ((JUMP, 'jumpsuit', '#8d9096'),),
      ((CIV, 'hydroponics'), (UTI, 'apron')), ((ENG, 'atmos'),), ((CIV, 'janitor'),), ((MED, 'scrubsgreen'),), ((CAR, 'miner'),), ((RND, 'robotics'), (LAB, 'labcoat')), ((MED, 'paramedic'),), ((SUIT, 'waiter'),), ((CIV, 'chaplain'),)]
HA = [(HAT, 'bluesoft'), (HUT, 'hardhat0_yellow'), (HAT, 'cargosoft'), (HAT, 'secsoft'), (HAT, 'purplesoft'), (HAT, 'greysoft'), (HAT, 'greensoft'), (HUT, 'hardhat0_orange'), (HAT, 'mimesoft'), (HAT, 'paramedicsoft'),
      (HUT, 'hardhat0_white'), (HAT, 'blacksoft'), (HAT, 'paramedicsoft_flipped'), (HAT, 'bowler'), (HAT, 'fedora')]
SK = ['#f2ccb0', '#a86f4a', '#e6bea0', '#7d4f35', '#f5d6be', '#c98f68', '#dfa985']
HR = ['quiff', 'crewcut', 'bobcut', 'ponytail', 'parted', 'buzzcut', 'curls', 'spikey', 'halfbang', 'bowlcut', 'longfringe', 'braid', 'gelled']
HC = ['#2b201a', '#7d3420', '#d2a655', '#3a2a1c', '#8a5a2c', '#8b8b90', '#a5432a']
FACE = dmi(os.path.join(R, HU + 'human_face.dmi')).states
HR = [h for h in HR if 'hair_' + h in FACE]
for i in range(30):
    u = UN[i % 15]; bd = ('selleck' if i % 5 == 3 else 'fullbeard' if i % 7 == 4 else None)
    if bd and 'facial_' + bd not in FACE: bd = None
    who(f'c{i}', dress([u[0], (FEET, 'workboots' if i % 15 in (1, 7, 10) else 'laceups'), *u[1:]], hr=face(0, HR[(i * 5 + i // 15) % len(HR)], HC[(i * 3 + i // 15) % 7], bd), skin=SK[(i * 2 + i // 15) % 7]), HA[i % 15])

# ---------------------------------------------------------------- hikayenin eşyaları
keep(*[f'hang{i}' for i in range(9)], 'cam', 'bed', 'bridgeChair', 'comm')
pod('pod0', 'pod_0', 0, 0)
for i in range(4): pod(f'podA{i}', 'pod_1', i, 95)           # Joseph'in çaldığı makine: giriş bölümündeki yeşil hâli
airlock('kapi', 'public'); airlock('gkapi', 'research')
VM = O + 'machines/vending.dmi'; im = G(VM, 'coffee'); put('kahveM', im, ImageChops.multiply(mask(G(VM, 'coffee-light-mask'), 170), mask(im))); trim('kahveM')
for i in range(n_frames(VM, 'coffee-vend')): im = G(VM, 'coffee-vend', 's', i); put(f'kahveV{i}', im, ImageChops.multiply(mask(G(VM, 'coffee-light-mask'), 170), mask(im))); trim(f'kahveV{i}')
put('kahveB', G(VM, 'coffee-broken')); trim('kahveB'); put('kahveO', G(VM, 'coffee-off')); trim('kahveO')
SP_ = O + 'devices/stock_parts.dmi'
for i in range(3): put(f'kasa{i}', G(SP_, f'box_{i}')); trim(f'kasa{i}')
CF = O + 'drinks/coffee.dmi'; TO = O + 'tools.dmi'; BU = O + 'service/bureaucracy.dmi'
for n, f, s in (('it_kahve', CF, 'coffee_full'), ('it_bos', CF, 'coffee_empty'), ('it_sutlu', CF, 'cafe_latte'), ('it_kupa', CF, 'mug_nt'), ('it_kupaB', CF, 'mug_nt_empty'), ('it_cay', CF, 'tea'), ('it_anahtar', TO, 'wrench'), ('it_levye', TO, 'crowbar'), ('it_torna', TO, 'screwdriver'), ('it_paspas', O + 'service/janitor.dmi', 'mop'), ('it_nester', O + 'medical/surgery_tools.dmi', 'scalpel'), ('it_kutu', O + 'storage/toolbox.dmi', 'red'), ('it_tokmak', O + 'weapons/hammer.dmi', 'gavelhammer')):
    try: put(n, G(f, s))
    except Exception as e: print('YOK', n, f, s, e)
im = G(BU, 'clipboard').copy(); [im.alpha_composite(G(BU, s)) for s in ('paper', 'paper_words', 'clipboard_over')]; put('it_defter', im)
def pankart(i):                                             # oyunun grev pankartı, ortasında kahve fincanı ya da ünlem
    o = G(O + 'signs.dmi', 'picket').copy()
    if i < 2: c = OUT['it_kahve' if i == 0 else 'it_kupa'][0]; c = c.crop(c.getbbox()); o.alpha_composite(c, (16 - c.width // 2, 2 + (11 - c.height) // 2 if c.height < 11 else 1))
    return o
for i in range(3): put(f'it_pankart{i}', pankart(i))
AM = O + 'medical/surgery_table.dmi'; put('masaA', G(AM, 'surgery_table')); trim('masaA')
JA = O + 'service/janitor.dmi'; put('kova', stack(G(JA, 'mopbucket'), G(JA, 'mopbucket_water'))); trim('kova')
put('tabure', G(O + 'chairs.dmi', 'stool')); trim('tabure')
im = G(O + 'machines/research.dmi', 'server-on'); put('sunucu', im, glowing(im)); trim('sunucu')
im = G(O + 'machines/cloning.dmi', 'scanner'); put('tarayici', im, glowing(im)); trim('tarayici')
def iz():                                                   # makinenin yerde bıraktığı temiz kare: çevresi tozlu, köşelerde dört vida deliği
    o = new(40, 40); q = o.load(); random.seed(4)
    for y in range(40):
        for x in range(40):
            e = max(abs(x - 19.5), abs(y - 19.5))
            if e < 14: q[x, y] = (205, 214, 226, 70)
            elif e < 19.5 and random.random() < 1 - (e - 14) / 6: q[x, y] = (18, 16, 20, 150)
    for a in (8, 31):
        for b in (8, 31): [q.__setitem__((a + i, b + j), (10, 10, 14, 255)) for i in (0, 1) for j in (0, 1)]
    return o
put('iz', iz())
def leke(sd):                                               # yere dökülen kahve
    o = new(); q = o.load(); random.seed(sd); C_ = [(16 + random.uniform(-7, 7), 16 + random.uniform(-6, 6), random.uniform(2, 6.5)) for _ in range(9)]
    for y in range(32):
        for x in range(32):
            if any(math.hypot(x - a, y - b) < r for a, b, r in C_): q[x, y] = (74, 42, 22, 225) if random.random() < .9 else (98, 60, 34, 225)
    return o
for i in range(3): put(f'leke{i}', leke(i))
def disli(k):                                               # sökülen parçalar: vida, dişli, boru, süzgeç
    o = new(14, 14); d = ImageDraw.Draw(o)
    if k == 0: d.ellipse([2, 2, 11, 11], fill='#8d9294', outline='#3c4146'); d.ellipse([5, 5, 8, 8], fill='#2a2c30'); [d.rectangle([6 + int(5.5 * math.cos(a)), 6 + int(5.5 * math.sin(a)), 7 + int(5.5 * math.cos(a)), 7 + int(5.5 * math.sin(a))], fill='#8d9294') for a in (0, 1.05, 2.1, 3.14, 4.2, 5.25)]
    elif k == 1: d.rectangle([5, 1, 8, 12], fill='#b0793c', outline='#5a3818'); d.rectangle([3, 1, 10, 3], fill='#d09a55', outline='#5a3818')
    elif k == 2: d.rectangle([1, 5, 12, 8], fill='#6d747a', outline='#30343a'); d.rectangle([5, 3, 8, 5], fill='#c0282c')
    else: d.polygon([(2, 3), (11, 3), (8, 11), (5, 11)], fill='#efe6cf', outline='#8a7a5a'); d.rectangle([4, 4, 9, 6], fill='#4a2a16')
    return o
for i in range(4): put(f'parca{i}', disli(i))

FXD = 'icons/effects/effects.dmi'
for st, n in (('sparks', 8), ('splash', n_frames(FXD, 'splash')), ('smoke', 4), ('punch', n_frames(FXD, 'punch')), ('slash', n_frames(FXD, 'slash'))):
    for i in range(n):
        im = G(FXD, st, 's', i); put(f'fx_{st}{i}', im, im.getchannel('A').point(lambda a: int(a * .8)) if st != 'smoke' else None)
put('px', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))
blob, halo = new(), new(); b, h = blob.load(), halo.load()
for y in range(32):
    for x in range(32):
        r = math.hypot((x - 15.5) / 14, (y - 15.5) / 14); r2 = math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5)
        if r < 1: b[x, y] = (10, 10, 18, int((1 - r * r) * 180))
        if r2 < 1: h[x, y] = (255, 255, 255, int((1 - r2) ** 2 * 255))
put('blob', blob); put('halo', halo, halo.getchannel('A'))

SND = {**{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)},
    'laugh': 'mobs/humanoids/human/laugh/manlaugh1.ogg', 'laugh2': 'mobs/humanoids/human/laugh/manlaugh2.ogg', 'islik': 'mobs/humanoids/human/whistle/whistle1.ogg', 'gasp': 'mobs/humanoids/human/gasp/gasp_male1.ogg', 'gasp2': 'mobs/humanoids/human/gasp/gasp_male2.ogg', 'sig': 'mobs/humanoids/human/sigh/male_sigh1.ogg', 'ohh': 'mobs/humanoids/human/sigh/male_sigh2.ogg',
    'honk': 'items/bikehorn.ogg', 'pop': 'effects/pop.ogg', 'bonk': 'effects/bonk.ogg', 'clang': 'effects/clang.ogg', 'hisirti': 'effects/rustle/rustle1.ogg', 'duvar': 'effects/stonedoor_openclose.ogg', 'cam': 'items/handling/materials/glass_drop.ogg',
    'ic': 'items/drink.ogg', 'ding': 'machines/ding.ogg', 'slip': 'misc/slip.ogg', 'fall': 'effects/bodyfall/bodyfall2.ogg', 'slosh': 'effects/slosh.ogg', 'sparks': 'effects/sparks/sparks2.ogg', 'defterK': 'items/handling/book_drop.ogg',
    'flicker': 'effects/light_flicker.ogg', 'doorO': 'machines/airlock/airlock.ogg', 'doorC': 'machines/airlock/airlockclose.ogg', 'amb': 'ambience/general/shipambience.ogg', 'cup': 'items/handling/tape_drop.ogg', 'suru': 'effects/roll.ogg', 'creak': 'effects/creak/creak3.ogg',
    'baloncuk': 'effects/bubbles/bubbles.ogg', 'beep': 'machines/terminal/terminal_prompt_confirm.ogg', 'bip': 'machines/beep/twobeep_high.ogg', 'tslam': 'effects/tableslam.ogg', 'ratchet': 'items/tools/ratchet.ogg', 'ratchetF': 'items/tools/ratchet_fast.ogg', 'sok': 'items/tools/crowbar_prying.ogg',
    'steam': 'machines/steam_hiss.ogg', 'horul1': 'mobs/humanoids/human/snore/snore_male1.ogg', 'horul3': 'mobs/humanoids/human/snore/snore_male3.ogg', 'mimi': 'mobs/humanoids/human/snore/snore_mimimi1.ogg', 'radio': 'items/radiostatic.ogg', 'far': 'effects/explosion/explosionfar.ogg', 'tokmak': 'items/gavel.ogg',
    'cam1': 'effects/glass/glassbr1.ogg', 'splash': 'effects/splash.ogg', 'woodhit': 'effects/woodhit.ogg', 'scream1': 'mobs/humanoids/human/scream/malescream_1.ogg', 'scream5': 'mobs/humanoids/human/scream/malescream_5.ogg', 'urk': 'mobs/humanoids/human/scream/malescream_3.ogg', 'yumruk': 'items/weapons/punch1.ogg',
    'tekme': 'effects/hit_kick.ogg', 'gazS': 'effects/gas_hissing.ogg', 'bigs': 'effects/bigsplash.ogg', 'damla': 'effects/droplet.ogg', 'pat': 'mobs/humanoids/human/clap/clap1.ogg', 'brew': 'machines/coffeemaker_brew.ogg', 'kapsul': 'machines/generator/generator_mid1.ogg',
    'nalarm': 'announcer/alarm/nuke_alarm.ogg', 'may1': 'mobs/non-humanoids/monkey/monkey_screech_1.ogg', 'may2': 'mobs/non-humanoids/monkey/monkey_screech_2.ogg', 'may3': 'mobs/non-humanoids/monkey/monkey_screech_3.ogg'}

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
snd = {}
for k, f in SND.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('SES YOK', k, f)
os.makedirs(os.path.join(HERE, 'src', 'kahve'), exist_ok=True); f = os.path.join(HERE, 'src', 'kahve', 'assets.js')
open(f, 'w').write('const KHV_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB')
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 2, sh.height * 2), 0).save(sys.argv[2])
