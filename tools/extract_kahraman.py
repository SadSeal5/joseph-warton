"""Bizi Joseph Warton Kurtardı: sprite ve sesleri PsychonautStationMy'dan okur, src/kahraman/assets.js üretir.
Joseph, kaptan, palyaço, atkı, kapsül ve bomba Kaptan bölümünün tarifleriyle birebir aynıdır (extract_kaptan / extract_joseph).
Kullanım: python3 tools/extract_kahraman.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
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
def who(name, fn, hat=None, over=None):                     # şapka ayrı katman: törende çıkarılabilsin ({ad}h_{yön})
    for d in 'snew':
        im = fn(d)[0].copy()
        if over: im.alpha_composite(over(d))
        put(f'{name}_{d}0', im)
        if hat: put(f'{name}h_{d}', G(hat[0], hat[1], d))

# ---------------------------------------------------------------- aynı yüzün üç hâli + ana kadro
sc = lambda i: (lambda d: src[f'sc{i}_{d}'][0])
who('joe', CAST['joe'], over=sc(0))
who('kap', CAST10['kap'], over=sc(4)); who('kab', CAST10['kab'], over=sc(4))
who('det', dress([(SEC, 'detective'), (FEET, 'laceups'), (JAC, 'det_trenchcoat')], [(MASK, 'cigon')]), (HAT, 'detective'), over=sc(3))   # atkısı hafif kanlı (Dedektif bölümündeki gibi)
who('pal', CAST10['pal'], (HAT, 'bowler'))
who('kur', dress([(CIV, 'curator'), (FEET, 'laceups'), (JAC, 'curator'), (C + 'ears.dmi', 'srv_headset')], [(EYE, 'glasses_circle')], hr=face(0, 'combover', '#5c402c', 'handlebar'), skin='#e9c4a6'), (HAT, 'curator'))
who('bart', dress([(CIV, 'purplebartender'), (FEET, 'laceups'), (UTI, 'apronchef')], hr=face(0, 'gelled', '#241a16', 'selleck'), skin='#d9a27c'))

# ---------------------------------------------------------------- mürettebat: otuz kişi, otuz ayrı görünüş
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
who('as', CAST10['kar'])                                    # asistan rolleri: gri tulum
for i in range(3):
    who(f'as{i}', dress([(JUMP, 'jumpsuit', '#8d9096'), (FEET, 'laceups')], hr=face(0, HR[i * 2 + 1], HC[i * 2]), skin=SK[i * 2]), (HAT, 'captain'))

# ---------------------------------------------------------------- hikayenin eşyaları
keep(*[f'hang{i}' for i in range(9)], *[f'podB{i}' for i in range(4)], 'nuke0', 'nuke1x', 'kap0', 'kap1', 'hat', 'hatW', 'kabuk', 'cam', 'chip', 'scarf8', 'bed', 'bridgeChair', 'comm', 'deskLamp', 'intercom', *[f'doorCmd{i}' for i in range(8)])
for d in 'snew': put(f'sc8_{d}', src[f'sc8_{d}'][0])
airlock('kapi', 'public'); airlock('dkapi', 'security')
for i in range(5, 9): put(f'hang{i}', src[f'hang{i}'][0]) if f'hang{i}' in src else None
VM = O + 'machines/vending.dmi'; im = G(VM, 'coffee'); put('kahveM', im, ImageChops.multiply(mask(G(VM, 'coffee-light-mask'), 170), mask(im))); trim('kahveM')
DP = O + 'pipes_n_cables/disposal.dmi'; im = stack(G(DP, 'disposal'), G(DP, 'dispover-handle'), G(DP, 'dispover-ready')); put('cop', im, glowing(im)); trim('cop')
BU = O + 'service/bureaucracy.dmi'; CF = O + 'drinks/coffee.dmi'
for n, f, s in (('it_gazete', BU, 'newspaper'), ('it_kahve', CF, 'coffee_full'), ('it_kupa', CF, 'mug_nt'), ('it_kalem', BU, 'pen'), ('it_kokteyl', O + 'drinks/mixed_drinks.dmi', 'manhattanglass'), ('it_su', O + 'drinks/mixed_drinks.dmi', 'emptiest_glass')): put(n, G(f, s))
im = G(BU, 'clipboard').copy(); [im.alpha_composite(G(BU, s)) for s in ('paper', 'paper_words', 'clipboard_over')]; put('it_defter', im)
LIB = O + 'service/library.dmi'
for st in ('photocopier', 'photocopier1', 'photocopier2', 'binder'): im = G(LIB, st); put(st, im, glowing(im)); trim(st)
put('gazeteler', stack(G(BU, 'newspaper'))); g0 = OUT['gazeteler'][0]; g0 = g0.crop(g0.getbbox()); o = new(g0.width + 2, g0.height + 14)
for i in range(8): o.alpha_composite(g0, (i * 5 % 3, 14 - i * 2))
put('gazeteler', o)
# kırık çip: ikiye ayrılmış, aralarında kopuk bacak
c = src['chip'][0]; w = c.width; o = new(w + 5, c.height + 3); o.alpha_composite(c.crop((0, 0, w // 2, c.height)), (0, 0)); o.alpha_composite(c.crop((w // 2, 0, w, c.height)), (w // 2 + 4, 3)); q = o.load(); q[w // 2 + 1, c.height // 2] = (255, 90, 70, 255); put('kirik', o, glowing(o)); 

def bust(name, k=2):                                        # yakın plan yüz: afiş ve gazete fotoğrafı için
    im = OUT[f'{name}_s0'][0].crop((8, 2, 24, 18)); return im.resize((16 * k, 16 * k), 0)
def afis(bg, bar, seed):                                    # Joseph afişi: 26x34, yüz + iki satır "yazı"
    o = Image.new('RGBA', (26, 34), bg); d = ImageDraw.Draw(o); random.seed(seed)
    for a in range(0, 360, 30): d.polygon([(13, 14), (13 + 30 * math.cos(math.radians(a)), 14 + 30 * math.sin(math.radians(a))), (13 + 30 * math.cos(math.radians(a + 14)), 14 + 30 * math.sin(math.radians(a + 14)))], fill=bar)
    f = OUT['joe_s0'][0].crop((7, 3, 25, 24)); o.alpha_composite(f, (4, 4)); d.rectangle([0, 25, 25, 33], fill='#1a1218')
    for y, x0, x1 in ((27, 3, 22), (30, 6, 19)):
        for x in range(x0, x1):
            if random.random() < .74: d.line([x, y, x, y + 1], fill='#ffe066')
    d.rectangle([0, 0, 25, 33], outline='#f4ead2'); return o
put('afis0', afis('#b0141c', '#d8402e', 1)); put('afis1', afis('#12527c', '#2f82b0', 2)); put('afis2', afis('#c9861c', '#ffcf3a', 3))

def ortu(k):                                                # örtü: koltuğun üstüne serilmiş beyaz bez; k 0 dik, 1 yere yığılmış
    w, h = 40, 46; o = new(w, h); q = o.load(); top = int(3 + k * 34)
    for x in range(w):
        u = (x - 19.5) / 19.5; e = top + abs(u) ** 2.6 * (h - top) * (.92 if k < .6 else .7) + (2 * math.sin(x * .9) if abs(u) > .5 else 0)
        for y in range(h):
            if y < e or abs(u) > (.62 + .38 * min(1, (y - top) / 16)) + k * .2: continue
            f = .5 + .5 * math.sin(x * .75 + math.sin(y * .16) * 1.2); v = .72 + .22 * f - .12 * max(0, u) + (.06 if y < e + 2 else 0) - (.14 if y > h - 3 else 0)
            q[x, y] = (int(236 * v), int(232 * v), int(226 * v), 255)
    return o
for i in range(6): put(f'ortu{i}', ortu(i / 5))
def kursu():                                                # kürsü: ahşap gövde, önünde NT mavisi levha, mikrofon
    o = new(26, 34); d = ImageDraw.Draw(o)
    d.rectangle([3, 12, 22, 33], fill='#7a4a28', outline='#3e2414'); d.rectangle([1, 8, 24, 12], fill='#99622f', outline='#3e2414'); d.line([2, 9, 23, 9], fill='#c98a4c')
    d.rectangle([8, 17, 17, 26], fill='#1d3f73', outline='#d9b24a'); d.line([10, 24, 10, 19], fill='#f2f2f2'); d.line([10, 19, 15, 24], fill='#f2f2f2'); d.line([15, 24, 15, 19], fill='#f2f2f2')
    d.line([13, 8, 13, 3], fill='#2a2a30'); d.rectangle([12, 1, 14, 3], fill='#55555e'); return o
put('kursu', kursu())
def ekran(b):                                               # kayıt duvarı: koyu çerçeveli büyük ekran
    o = Image.new('RGBA', (64, 34), '#1a1d24'); d = ImageDraw.Draw(o); d.rectangle([0, 0, 63, 33], outline='#4a505e'); d.rectangle([3, 3, 60, 30], fill='#0c2a22' if b else '#0a0f12')
    if b:
        f = OUT['kap_s0'][0]; g_ = tint(f, '#7dffc0'); o.alpha_composite(g_.resize((26, 26), 0) if False else g_.crop((0, 4, 32, 31)), (16, 4))
        for y in range(3, 31, 2): d.line([3, y, 60, y], fill=(6, 40, 30, 90))
    return o
for b in (0, 1):
    im = ekran(b); g_ = Image.new('L', im.size); ImageDraw.Draw(g_).rectangle([3, 3, 60, 30], fill=150 if b else 20); put(f'ekran{b}', im, g_)

FXD = 'icons/effects/effects.dmi'
for st, n in (('sparks', 8), ('smoke', 4)):
    for i in range(n):
        im = G(FXD, st, 's', i); put(f'fx_{st}{i}', im, im.getchannel('A').point(lambda a: int(a * .8)) if st != 'smoke' else None)
for i in range(9):
    try: im = G('icons/effects/96x96.dmi', 'explosion', 's', i); put(f'fx_explosion{i}', im, im.getchannel('A'))
    except Exception: pass
put('px', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))
page = Image.new('RGBA', (10, 13), '#efe6cf'); d = ImageDraw.Draw(page); d.rectangle([1, 1, 8, 2], fill='#2a2226'); d.rectangle([1, 4, 4, 8], fill='#8a8078')
for y in (4, 6, 8, 10): d.line([6 if y < 9 else 1, y, 8, y], fill='#a89a88')
put('pg', page)
blob, halo = new(), new(); b, h = blob.load(), halo.load()
for y in range(32):
    for x in range(32):
        r = math.hypot((x - 15.5) / 14, (y - 15.5) / 14); r2 = math.hypot((x - 15.5) / 15.5, (y - 15.5) / 15.5)
        if r < 1: b[x, y] = (10, 10, 18, int((1 - r * r) * 180))
        if r2 < 1: h[x, y] = (255, 255, 255, int((1 - r2) ** 2 * 255))
put('blob', blob); put('halo', halo, halo.getchannel('A'))

SND = {**{f'step{i}': f'effects/footstep/floor{i}.ogg' for i in range(1, 6)},
    'laugh': 'mobs/humanoids/human/laugh/manlaugh1.ogg', 'laugh2': 'mobs/humanoids/human/laugh/manlaugh2.ogg', 'islik': 'mobs/humanoids/human/whistle/whistle1.ogg', 'parti': 'items/party_horn.ogg', 'gasp': 'mobs/humanoids/human/gasp/gasp_male1.ogg', 'gasp2': 'mobs/humanoids/human/gasp/gasp_male2.ogg', 'ohh': 'mobs/humanoids/human/sigh/male_sigh2.ogg',
    'honk': 'items/bikehorn.ogg', 'pop': 'effects/pop.ogg', 'kalem': 'effects/writing_pen/writing_pen1.ogg', 'isir': 'items/weapons/bite.ogg', 'bonk': 'effects/bonk.ogg', 'clang': 'effects/clang.ogg', 'hisirti': 'effects/rustle/rustle1.ogg',
    'page1': 'effects/page_turn/pageturn1.ogg', 'page2': 'effects/page_turn/pageturn2.ogg', 'duvar': 'effects/stonedoor_openclose.ogg', 'dokS': 'effects/liquid_pour/liquid_pour1.ogg', 'cam': 'items/handling/materials/glass_drop.ogg', 'ic': 'items/drink.ogg', 'insert': 'machines/terminal/terminal_insert_disc.ogg',
    'vend': 'machines/machine_vend.ogg', 'ding': 'machines/ding.ogg', 'slip': 'misc/slip.ogg', 'fall': 'effects/bodyfall/bodyfall2.ogg', 'slosh': 'effects/slosh.ogg', 'sparks': 'effects/sparks/sparks2.ogg', 'defterK': 'items/handling/book_drop.ogg',
    'flicker': 'effects/light_flicker.ogg', 'doorO': 'machines/airlock/airlock.ogg', 'doorC': 'machines/airlock/airlockclose.ogg', 'play': 'items/taperecorder/taperecorder_play.ogg', 'stop': 'items/taperecorder/taperecorder_stop.ogg', 'rew': 'items/modsuit/rewinder.ogg', 'hiss': 'items/taperecorder/taperecorder_hiss_mid.ogg',
    'blood': 'effects/wounds/blood2.ogg', 'pod': 'effects/podwoosh.ogg', 'zippo': 'items/lighter/zippo_on.ogg', 'mik': 'machines/terminal/terminal_alert.ogg', 'perde': 'effects/curtain.ogg', 'sapka1': 'items/handling/cloth/cloth_drop1.ogg',
    'sapka2': 'items/handling/cloth/cloth_drop2.ogg', 'sapka3': 'items/handling/cloth/cloth_drop3.ogg', 'copier': 'machines/copier.ogg', 'amb': 'ambience/general/shipambience.ogg', 'cup': 'items/handling/tape_drop.ogg'}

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
sys.path.insert(0, os.path.join(HERE, 'tools')); from alkis import alkis; snd['alkis'] = base64.b64encode(alkis(os.path.join(R, 'sound'))).decode()   # kalabalık alkışı
from bez import bez; snd['kumas'] = bez(R)
os.makedirs(os.path.join(HERE, 'src', 'kahraman'), exist_ok=True); f = os.path.join(HERE, 'src', 'kahraman', 'assets.js')
open(f, 'w').write('const KAH_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB')
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 2, sh.height * 2), 0).save(sys.argv[2])
