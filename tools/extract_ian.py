"""Kaptan Ian: köpek, yönetim kadrosu ve aydınlık odaların eşyası. Ortak parçalar üçlemenin (src/tur/assets.js) ve Baba'nın (src/baba/assets.js) paketinden seçilir, src/ian/assets.js üretir.
Kullanım (önce extract_tur.py ve extract_baba.py): python3 tools/extract_ian.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
from hav import hav

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
TUR, BABA = paket('tur'), paket('baba')
KISI = ('hop', 'guv', 'nova', 'mahsul', 'galen', 'kar', 'mely', 'c4', 'c7')
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(TUR, lambda n: n in ('px', 'blob', 'halo', 'it_defter', 'it_kagit', 'comm', 'dugme') or n.startswith(('fx_smoke', 'fx_sparks', 'kapi')) or any(n in (f'{k}_{d}0', f'{k}h_{d}') for k in KISI for d in 'snew'))
al(BABA, lambda n: n.startswith(('bkapi', 'bcam')))

def yuzu(style, color, beard=None):
    def f(o, d):
        if d != 'n' and beard: o.alpha_composite(tint(G(HU + 'human_face.dmi', 'facial_' + beard, d), color))
        o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_' + style, d), color))
    return f
def who(name, fn):
    for d in 'snew': put(f'{name}_{d}0', fn(d)[0].copy())
def koy(n, f, s, tr=1, lit=None, d='s'):
    im = G(f, s, d); put(n, im, G(f, lit, d).getchannel('A') if lit else None)
    if tr: trim(n)
U = C + 'under/'; LC = C + 'suits/labcoat.dmi'; KAPT = [(U + 'captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')]; SAC = '#4a2f22'
who('kpt', dress(KAPT, [(HAT, 'captain')], hr=yuzu('business', SAC)))                       # giderken
who('kps', dress(KAPT, hr=yuzu('verybadlycut', SAC)))                                        # berberden dönünce
who('sef', dress([(U + 'engineering.dmi', 'chiefengineer'), (FEET, 'workboots')], [(C + 'head/utility.dmi', 'hardhat0_white')], hr=yuzu('business', '#8a4a22', 'fullbeard'), skin='#d8a07c'))
who('rd', dress([(U + 'rnd.dmi', 'director'), (FEET, 'laceups'), (LC, 'labcoat_rd')], hr=yuzu('tightbun', '#b9b4c4'), skin='#8a5a3c'))
who('cmo', dress([(U + 'medical.dmi', 'cmo'), (FEET, 'laceups'), (LC, 'labcoat_cmo')], hr=yuzu('bob', '#1f1a1e'), skin='#e6b896'))
who('hos', dress([(U + 'security.dmi', 'rhos'), (FEET, BOOTS), (ARM, 'hos')], [(EYE, 'sun'), (HAT, 'hoscap')], hr=yuzu('crewcut', '#6b6b70', 'selleck'), skin='#c98f68'))
who('qm', dress([(U + 'cargo.dmi', 'qm'), (FEET, 'laceups')], hr=yuzu('gelled', '#2a1d16'), skin='#a86f4a'))

# Ian: oyundaki köpek + mavi tasması. ianK başında kaptan şapkasıyla, ianU uyurken (gözü kapalı, bacakları altında). Kimlik kartı ayrı sprite'tır, tasmaya film asar
P = 'icons/mob/simple/pets.dmi'
def kopek(d, sapka=0):
    o = G(P, 'corgi', d).copy(); o.alpha_composite(G(P, 'corgicollar', d))
    if sapka: o.alpha_composite(G('icons/mob/simple/corgi_head.dmi', 'captain', d))
    return o
for d in 'snew': put(f'ian_{d}0', kopek(d)); put(f'ianK_{d}0', kopek(d, 1))
u = kopek('e', 1); q = u.load(); bb = u.getbbox()
q[24, 14] = q[23, 14] = (150, 84, 20, 255)
put('ianU', u.crop((0, 0, 32, bb[3] - 4))); trim('ianU')

O = 'icons/obj/'
for st, n in (('comfychair', 'koltuk'), ('chair', 'sand')):
    for d in 'snew': put(f'{n}_{d}', G(O + 'chairs.dmi', st, d))
for d in 'snew': put(f'kolcak_{d}', G(O + 'chairs.dmi', 'comfychair_armrest', d))
koy('kyatak', O + 'bed.dmi', 'dogbed'); b = OUT['kyatak'][0]; put('kyatakO', b.crop((0, b.height // 2, b.width, b.height)))      # yatağın ön kenarı oturanın önünde kalır
koy('top', O + 'toys/balls.dmi', 'dodgeball'); koy('afis1', O + 'poster.dmi', 'ian'); koy('afis2', O + 'poster.dmi', 'love_ian'); koy('heykel', O + 'art/statue.dmi', 'corgi')
kart = G(O + 'card.dmi', 'card_gold').copy(); kart.alpha_composite(G(O + 'card.dmi', 'trim_captain')); put('kimlik', kart); trim('kimlik')
for i in (1, 5, 10, 14, 21): koy(f'bitki{i}', O + 'fluff/flora/plants.dmi', f'plant-{i:02d}')
WM = O + 'machines/wallmounts.dmi'; koy('pano0', WM, 'apc0'); koy('pano1', WM, 'apcewires'); koy('kablo', O + 'pipes_n_cables/layer_cable.dmi', 'l2-1')
LI = O + 'lighting.dmi'
im, m, g = G(LI, 'tube', 'n').copy(), G(LI, 'tube2', 'n'), Image.new('L', (32, 32)); q, mq, gq = im.load(), m.load(), g.load()      # duvar lambası: 'tube' gövdesi + oyunun boyadığı ampul maskesi ('tube2')
for y in range(32):
    for x in range(32):
        r_, g_, b_, a_ = mq[x, y]
        if a_ and r_ > g_ + 60 and b_ > g_ + 60: q[x, y] = (255, 250, 232, 255); gq[x, y] = 255
put('tup', im, g); trim('tup'); koy('tupB', LI, 'tube-burned', d='n'); koy('ekran', O + 'machines/status_display.dmi', 'frame')
an, ka = G(LI, 'lampgreen-on'), G(LI, 'lampgreen'); g = Image.new('L', an.size); q, k, gq = an.load(), ka.load(), g.load()
for y in range(32):
    for x in range(32): gq[x, y] = 255 if q[x, y] != k[x, y] and q[x, y][1] > q[x, y][0] else 0
put('lamba', an, g); trim('lamba')
RED = G(O + 'doors/airlocks/multi_tile/public/overlays.dmi', 'lights_denied'); put('bret', RED, RED.getchannel('A')); koy('kase', O + 'food/soupsalad.dmi', next(s for s in dmi(os.path.join(R, O + 'food/soupsalad.dmi')).states if s == 'bowl')); koy('makas', O + 'tools.dmi', 'cutters')

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'ohh', 'pop', 'bonk', 'clang', 'hisirti', 'sparks', 'flicker', 'doorO', 'doorC', 'amb', 'cup', 'creak', 'beep', 'bip', 'red', 'buzz', 'chime', 'ding', 'tslam', 'click', 'lever', 'boing', 'kutla', 'fall', 'printer', 'buckle', 'megafon', 'viyk')
YENI = {'hirla': 'mobs/non-humanoids/dog/growl1.ogg', 'page1': 'effects/page_turn/pageturn1.ogg', 'page2': 'effects/page_turn/pageturn2.ogg', 'kalem': 'effects/writing_pen/writing_pen1.ogg', 'tik': 'effects/clock_tick.ogg', 'cogun': 'machines/high_tech_confirm.ogg', 'kartS': 'machines/card_slide.ogg', 'kok': 'mobs/humanoids/human/sniff/male_sniff.ogg', 'attn': 'announcer/default/attention.ogg'}
snd = {k: TUR['snd'][k] for k in SES if k in TUR['snd']}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)
snd['hav'] = hav(1, .22); snd['hav2'] = hav(1.1, .17, 5)

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'ian', 'assets.js')
open(f, 'w').write('const IAN_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 100000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.save(sys.argv[2])
