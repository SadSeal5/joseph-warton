"""Sorgu: Greenshift ve üçleme paketlerinden kullanılan sprite ve sesleri seçer, masa lambasını oyundan alır, src/sorgu/assets.js yazar.
Kullanım (önce extract_tur.py ve extract_greenshift.py): python3 tools/extract_sorgu.py <PsychonautStationMy klasörü>   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
SEC = dict(greenshift=('blob', 'halo', 'px', 'it_defter', 'fx_smoke0', 'fx_smoke1', 'fx_smoke2', 'fx_smoke3', *(f'{k}_{d}0' for k in ('pal', 'guv') for d in 'snew'), *(f'guvh_{d}' for d in 'snew')), tur=('sandalye', 'it_kagit'))
SND = {}
for film, S in SEC.items():
    A, TS, TG = paket(film); SND |= {k: v for k, v in A['snd'].items() if k not in SND}
    for n in S: x, y, w, h = A['pos'][n]; put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))
ac_, on = G('icons/obj/lighting.dmi', 'lamp'), G('icons/obj/lighting.dmi', 'lamp-on'); g_ = Image.new('L', on.size)
for y in range(32):
    for x in range(32):
        if x > 19 and on.getpixel((x, y)) != ac_.getpixel((x, y)): g_.putpixel((x, y), 255)
put('lamba', on, g_); trim('lamba'); put('kalem', G('icons/obj/service/bureaucracy.dmi', 'pen'), None); trim('kalem')

SES = ('step2', 'step4', 'gasp2', 'sig', 'click', 'lever', 'flicker', 'amb', 'creak', 'tslam', 'balarm', 'buckle')
YENI = {'gic1': 'items/toy_squeak/toysqueak1.ogg', 'gic2': 'items/toy_squeak/toysqueak2.ogg', 'kalemK': 'items/pen_click.ogg', 'kagitK': 'items/paper_flip.ogg'}
snd = {k: SND[k] for k in SES if k in SND}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items(): snd[k] = base64.b64encode(open(os.path.join(R, 'sound', f), 'rb').read()).decode()

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'sorgu', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const SR_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: pos[k] for k in ('lamba', 'kalem', 'sandalye')})
