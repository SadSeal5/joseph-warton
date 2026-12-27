"""Son Pizza: üçlemenin, Greenshift'in ve Tokyo Kargo'nun paketlerinden kullanılan sprite ve sesleri seçer; pizza, kutu, zippo, levye, serum askısı, testere ve zemin levhasını oyundan alır, src/pizza/assets.js yazar.
Kullanım (önce extract_tur.py, extract_greenshift.py, extract_tokyo.py): python3 tools/extract_pizza.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
KISI = dict(greenshift=('guv', 'mahsul', 'nova', 'galen', 'kar', 'riot', 'bart'), tur=('del', 'mely'), tokyo=())
ESYA = dict(greenshift=('blob', 'halo', 'px', 'it_cop', 'it_defter', 'it_kalkan', 'tabela', 'tabure', 'ickiM', 'si0', 'si1', 'si2', 'si3', 'ic_galen', 'ic_kar', 'ic_guv'),
            tur=('krs0', 'krs1', 'krs2', 'it_paspas', 'it_anahtar', 'kova', 'salter0', 'salter1', 'sandik', 'sandikT', 'it_kagit', 'kyUst', *(f'bant{a}_s{i}' for a in ('',) for i in range(4))), tokyo=('kum',))
ONEK = dict(greenshift=('fx_smoke', 'fx_sparks'), tur=('fx_punch', 'fx_slash', 'fx_splash'), tokyo=())
SND = {}
for film in KISI:
    A, TS, TG = paket(film); SND |= {k: v for k, v in A['snd'].items() if k not in SND}
    for n, (x, y, w, h) in A['pos'].items():
        if n in ESYA[film] or (ONEK[film] and n.startswith(ONEK[film])) or any(n in (f'{k}_{d}0', f'{k}h_{d}') for k in KISI[film] for d in 'snew'):
            put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))

O = 'icons/obj/'
def koy(n, f, s, tr=1):
    im = G(O + f, s); put(n, im, None)
    if tr: trim(n)
koy('kutuK', 'food/containers.dmi', 'pizzabox'); koy('kutuA', 'food/containers.dmi', 'pizzabox_open')
koy('pizza', 'food/pizza.dmi', 'vegetablepizza'); koy('dilim', 'food/pizza.dmi', 'vegetablepizzaslice'); koy('it_dilim', 'food/pizza.dmi', 'vegetablepizzaslice', 0)
koy('it_levye', 'tools.dmi', 'crowbar', 0); koy('it_testere', 'medical/surgery_tools.dmi', 'saw', 0); koy('it_askiS', 'medical/iv_drip.dmi', 'iv_drip', 0)
koy('it_zippo', 'cigarettes.dmi', 'zippo', 0); koy('levha', 'clothing/suits/utility.dmi', 'caution'); koy('zarf', 'service/bureaucracy.dmi', 'paper_words')
z = G(O + 'cigarettes.dmi', 'zippo-on'); al = z.copy(); al.paste((0, 0, 0, 0), (0, 7, 32, 32)); put('it_zippoY', z, al.getchannel('A'))
# Dilimi alınmış pizza ve ters düşünce görünen altı: oyunun pizzasından türetilir
pz = G(O + 'food/pizza.dmi', 'vegetablepizza'); ek = pz.copy(); from PIL import ImageDraw as ID
q = Image.new('L', (32, 32), 255); ID.Draw(q).polygon(((16, 19), (29, 14), (29, 25)), fill=0); ek.putalpha(Image.composite(ek.getchannel('A'), Image.new('L', (32, 32)), q)); put('pizzaE', ek, None); trim('pizzaE')
def ters(im):                                               # hamurun altı: kenarı koyu, içi benekli kahverengi
    o = im.copy(); w, h = o.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = im.getpixel((x, y))
            if a > 128: ic = all(0 <= x + i < w and 0 <= y + j < h and im.getpixel((x + i, y + j))[3] > 128 for i, j in ((2, 0), (-2, 0), (0, 2), (0, -2))); k = 1 + .1 * ((x * 7 + y * 13) % 5 - 2) * .5; c = (214, 152, 84) if ic else (168, 104, 52); o.putpixel((x, y), tuple(int(min(255, v * k)) for v in c) + (255,))
    return o
for a, b in (('pizzaT', 'pizzaE'), ('dilimT', 'dilim')): put(b if 0 else a, ters(OUT[b][0]), None)
# Domates sosu lekesi: oyunun yer lekesi, sos renginde
A, TS, TG = paket('greenshift')
for i in range(4):
    x, y, w, h = A['pos'][f'kan{i}']; im = TS.crop((x, y, x + w, y + h)); L = im.convert('L'); o = Image.merge('RGBA', (L.point(lambda v: min(255, 120 + v * 2)), L.point(lambda v: min(255, 26 + v)), L.point(lambda v: min(255, 6 + v // 3)), im.getchannel('A'))); put(f'sos{i}', o, None)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'ohh', 'urk', 'clang', 'hisirti', 'cam', 'cam1', 'fall', 'slosh', 'splat', 'flicker', 'doorO', 'amb', 'cup', 'bip', 'buzz', 'tslam', 'click', 'cop', 'yumruk', 'vur', 'duvar', 'buckle', 'mum', 'mum0', 'lever', 'slip', 'viyk', 'viyk2', 'tik', 'silah', 'bonk', 'sicrat', 'bant', 'kilit', 'pop', 'ding', 'creak', 'ic')
YENI = {'zipA': 'items/lighter/zippo_on.ogg', 'zipK': 'items/lighter/zippo_off.ogg', 'karA': 'items/handling/cardboard_box/cardboard_box_open.ogg', 'karD': 'items/handling/cardboard_box/cardboardbox_drop.ogg', 'karP': 'items/handling/cardboard_box/cardboardbox_pickup.ogg', 'karR': 'items/handling/cardboard_box/cardboard_box_rustle.ogg',
        'levA': 'items/handling/tools/crowbar_pickup.ogg', 'levD': 'items/handling/tools/crowbar_drop.ogg', 'boru': 'items/lead_pipe_hit.ogg', 'sopa': 'items/baseballhit.ogg', 'bilem': 'items/unsheath.ogg', 'kagitK': 'items/paper_flip.ogg', 'su1': 'effects/footstep/water/water1.ogg', 'su2': 'effects/footstep/water/water3.ogg', 'tikla': 'effects/glass/glassknock.ogg'}
snd = {k: SND[k] for k in SES if k in SND}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items(): snd[k] = base64.b64encode(open(os.path.join(R, 'sound', f), 'rb').read()).decode()

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
os.makedirs(os.path.join(HERE, 'src', 'pizza'), exist_ok=True); f = os.path.join(HERE, 'src', 'pizza', 'assets.js')
open(f, 'w').write('const PZ_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000}, {k: pos.get(k) for k in ('kutuK', 'kutuA', 'pizza', 'dilim', 'levha', 'kova', 'it_paspas', 'it_kagit')})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.crop((0, 0, 1024, sh.height)).resize((2048, sh.height * 2), 0).save(sys.argv[2])
