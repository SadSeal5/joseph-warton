"""Korku: Joseph Warton'ın karanlık oda sahnesi (kullanıcının resminden, oyun içi görünüşüyle). Oda eşyaları oyundan, asılı atkılar extract_joseph.py :: hang kalıbından; src/korku/assets.js
Kullanım (önce extract_kahraman.py, extract_tur.py, extract_greenshift.py, extract_dava.py): python3 tools/extract_korku.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
from dmi import dmi

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
A, s_, g_ = paket('dava')
for n in ('blob', 'halo', 'px', 'kahve'):
    x, y, w, h = A['pos'][n][:4]; put(n, s_.crop((x, y, x + w, y + h)), g_.crop((x, y, x + w, y + h)))
_, k_, _ = B = paket('kahraman'); kes = lambda n: k_.crop((lambda p: (p[0], p[1], p[0] + p[2], p[1] + p[3]))(B[0]['pos'][n][:4]))
m = kes('joe_s0').copy(); m.alpha_composite(kes('sc8_s')); put('olu', m)   # atkısı boynunda bir Joseph
rnd = __import__('random').Random(13)

# ---- Asılı atkılar: serideki kırmızı atkı; eskiler solmuş, uçları kanlı
def kanla(o, k, alt=12):
    q = o.load(); w, h = o.size; m = {}
    for _ in range(k):
        x, y, r = rnd.randrange(2, w - 2), rnd.randrange(alt, h - 4), rnd.uniform(1.2, 3.2)
        for yy in range(h):
            for xx in range(w):
                if (xx - x) ** 2 + ((yy - y) / 1.5) ** 2 < r * r or (abs(xx - x) < .7 and y < yy < y + r * 3): m[xx, yy] = 1
    for (x, y) in m:
        if q[x, y][3]: v = .75 + rnd.random() * .4; q[x, y] = (int(118 * v), int(8 * v), int(10 * v), 255)
    return o
def solmus(o):
    q = o.load()
    for y in range(3, o.height):
        for x in range(o.width):
            r, g, b, a = q[x, y]
            if a: v = (r * .5 + g * .3 + b * .3) * .62 + 26; q[x, y] = (int(v * .94), int(v * .97), int(v * 1.06), a)
    return o
for i in range(8):
    o = hang(i * 5 + 2)
    if i in (0, 3, 5): o = solmus(o)
    put(f'atki{i}', kanla(o, (2, 1, 3, 2, 4, 2, 1, 3)[i]))
# ---- Oda: kitaplık, televizyon, demlik, kupalar, kâğıt, boru
LB = 'icons/obj/service/library.dmi'; CM = 'icons/obj/machines/computer.dmi'; CF = 'icons/obj/drinks/coffee.dmi'
for i in (3, 4, 5): put(f'kitaplik{i}', G(LB, f'book-{i}'))
tv = G(CM, 'television').copy(); put('tvK', tv); ek = tv.copy(); q = ek.load(); gl = Image.new('L', (32, 32))
for y in range(10, 23):
    for x in range(6, 21):
        if max(q[x, y][:3]) < 90 and max(q[x, y][:3]) - min(q[x, y][:3]) < 14 and q[x, y][3]: v = 214 + rnd.randrange(-26, 34); q[x, y] = (min(255, v), min(255, v + 10), 255, 255); gl.putpixel((x, y), 255)
put('tvA', ek, gl); [trim(n) for n in ('tvK', 'tvA')]
def ara(st):
    import glob, re
    for f in sorted(glob.glob(os.path.join(R, 'icons/obj/**/*.dmi'), recursive=True)):
        if f'state = "{st}"' in Image.open(f).info.get('Description', ''): return os.path.relpath(f, R)
put('demlik', G(ara('coffeepot'), 'coffeepot')); trim('demlik'); put('kupa', G(CF, 'tea_empty')); trim('kupa'); put('kupaB', G(CF, 'britcup_empty')); trim('kupaB')
put('kagit', G('icons/obj/service/bureaucracy.dmi', 'paper_words')); trim('kagit')
m = dmi(os.path.join(R, 'icons/obj/pipes_n_cables/simple.dmi')).get('pipe11-3', 'e'); put('boru', m.crop((0, 13, 32, 18)))

# ---- Joseph: elle hiçbir şey çizilmez; oyundaki hâli + serideki atkısı + oyunun numaralı gözlüğü. Camın parlaması yalnız ışık maskesidir
def joseph(yanan):
    m = kes('joe_s0').copy(); m.alpha_composite(kes('sc8_s')); goz = m.copy(); m.alpha_composite(G('icons/mob/clothing/eyes.dmi', 'glasses_regular')); g = Image.new('L', (32, 32))
    for x, k in ((13, 0), (14, 0), (16, 1), (17, 1)):
        for y in (6, 7):
            if yanan > k: g.putpixel((x, y), 255)
            elif yanan == 1: m.putpixel((x, y), goz.getpixel((x, y)))        # yansıma kayınca camın ardında kendi gözü
    if yanan == 1: m.putpixel((15, 6), goz.getpixel((15, 6)))                # göz, gözlüğün köprüsüne yapışıp çizgiye dönmesin
    return m, g
for i in range(3): put(f'jos{i}', *joseph(i))

snd = {k: A['snd'][k] for k in ('amb', 'bip', 'click', 'flicker', 'hisirti', 'kalpS', 'gasp', 'gasp2', 'ic', 'kumas', 'salter', 'step2') if k in A['snd']}
for k, f in {'gicir': 'effects/doorcreaky.ogg'}.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('yok', f)

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'korku', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const KR_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
