"""Tokyo Kargo: üçlemenin ve Greenshift'in paketlerinden kullanılan sprite ve sesleri seçer; golf arabasını (icons/obj/toys/golfcart*_split.dmi) parçalarından birleştirir, V8 sesini üretir, src/tokyo/assets.js yazar.
Kullanım (önce extract_tur.py ve extract_greenshift.py): python3 tools/extract_tokyo.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
import subprocess, tempfile, numpy as np

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    return A, ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
KISI = dict(greenshift=('guv', 'kpt', 'hop', 'mahsul', 'nova', 'pal', 'galen', 'kar', 'c4', 'c7', 'riot', 'bart', 'vekelma'), tur=('del', 'mely', 'caprisun', 'c0', 'c2', 'c5'))
ESYA = dict(greenshift=('blob', 'halo', 'px', 'it_cop', 'it_defter', 'it_kahve', 'it_kalkan', 'it_korna', 'it_olcer', 'tabela', 'tabure', 'ickiM', 'si0', 'si1', 'si2', 'si3', 'kan0', 'kan1', 'kan2', 'kan3', 'ic_vek', 'ic_galen', 'ic_c4', 'bed'),
            tur=('it_kabuk', 'it_anahtar', 'it_fis', 'sandik', 'sandikT', 'otomat', 'kirik0', 'ai0', 'ai1', 'ai2', 'ai3', 'ai4', 'kyUst'))
SND = {}
for film in KISI:
    A, TS, TG = paket(film); SND |= A['snd']
    for n, (x, y, w, h) in A['pos'].items():
        if n in ESYA[film] or (film == 'greenshift' and n.startswith(('fx_smoke', 'fx_sparks'))) or (film == 'tur' and n.startswith(('fx_punch', 'balon'))) or any(n in (f'{k}_{d}0', f'{k}h_{d}') for k in KISI[film] for d in 'snew'):
            put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))
kisi = {d: OUT[f'kar_{d}0'][0].copy() for d in 'snew'}
for d in 'snew':
    if f'karh_{d}' in OUT: kisi[d].alpha_composite(OUT[f'karh_{d}'][0])

def koy(n, f, s, tr=1, lit=None, d='s'):
    im = G(f, s, d); put(n, im, G(f, lit, d).getchannel('A') if lit else None)
    if tr: trim(n)
    else: print(n, im.getbbox(), end='  ')

# --- GOLF ARABASI: oyunda ön ve arka iki ayrı karedir; burada tek sprite'ta birleşir. b: beyaz, h: alevli (V8). Sonda sürücü varsa D
O = 'icons/obj/'
def fr(f, s, d, k): m = dmi(os.path.join(R, f)); q = m.states[s]; return m.get(s, d, k % q['frames'])
def hareket(f):                                             # 'front' ve 'rear' iki kez geçer; ikincisi (movement) teker dönen karedir: dört yönün ikinci karesi elle okunur
    im = Image.open(os.path.join(R, f)).convert('RGBA'); return lambda i: im.crop((i % 8 * 32, i // 8 * 32, i % 8 * 32 + 32, i // 8 * 32 + 32))
def araba(ad, f):
    kare = hareket(f); DI = 'snew'
    for d in DI:
        for k in (0, 1):
            on, arka = (kare(21 + k * 4 + DI.index(d)), kare(29 + k * 4 + DI.index(d))); cati = G(f, 'roof', d if d != 'n' else 's'); kap = G(f, 'hood', d)
            for sur in (0, 1):
                a = kisi[d]
                if d in 'ew':
                    s = 1 if d == 'e' else -1; X = 32 if d == 'e' else 0; im = new(64, 48); im.alpha_composite(arka, (32 - X, 16)); 
                    if sur: im.alpha_composite(a.crop((0, 0, 32, 23)), (X - 8 * s, 15))
                    im.alpha_composite(on, (X, 16))
                    if sur:                                    # koltuk arkalığının önünde gövde, direksiyona uzanan kol
                        g = a.crop((0, 0, 32, 20)); im.alpha_composite(g, (X - 8 * s, 15))
                        for q in range(5): im.putpixel(((X + 10 + q) if d == 'e' else (X + 21 - q), 32 - q // 2), (201, 143, 104, 255) if q > 2 else (92, 48, 40, 255))
                    c = cati.crop(cati.getbbox()); im.alpha_composite(c, (28 if d == 'e' else 64 - 28 - c.width, 17 - c.height))
                elif d == 's':
                    im = new(32, 64); im.alpha_composite(on, (0, 24))
                    for x in (7, 24):                           # tavanı taşıyan iki direk
                        for y in range(9, 32): im.putpixel((x, y), (74, 74, 78, 255))
                    if sur: im.alpha_composite(a.crop((0, 0, 32, 20)), (0, 11)); alt = on.copy(); alt.paste((0, 0, 0, 0), (0, 0, 32, 6)); im.alpha_composite(alt, (0, 24))
                    c = cati.crop(cati.getbbox()); im.alpha_composite(c, ((32 - c.width) // 2, 1))
                else:
                    im = new(32, 64); im.alpha_composite(on, (0, 0)); im.alpha_composite(arka, (0, 32))
                    if sur: im.alpha_composite(a.crop((0, 0, 32, 22)), (0, 5)); 
                put(f'{ad}{"D" if sur else ""}_{d}{k}', im); trim(f'{ad}{"D" if sur else ""}_{d}{k}')
araba('ab', O + 'toys/golfcart_split.dmi'); araba('ah', O + 'toys/golfcart_hotrod_split.dmi')
koy('it_kontak', O + 'toys/golfcart_split.dmi', 'key', 0); koy('utv', O + 'toys/golfcart_split.dmi', 'parts_kit'); koy('it_v8', O + 'weapons/sword.dmi', 'v8_engine', 0); put('v8', OUT['it_v8'][0].copy()); trim('v8')
koy('paket', O + 'storage/wrapping.dmi', 'deliverypackage3'); koy('it_paket', O + 'storage/wrapping.dmi', 'deliverypackage3', 0)
koy('bariyer', O + 'structures.dmi', 'barrier1'); koy('huni', O + 'service/janitor.dmi', 'cone'); koy('kum', O + 'smooth_structures/sandbags.dmi', 'sandbags-0')
A_ = 'icons/mob/silicon/ai.dmi'
for n, s in (('cek', 'ai'), ('cekR', 'ai-red')): im = G(A_, s); put(n, im, mask(im, 120)); trim(n)
koy('zeno', 'icons/mob/nonhuman-player/alien.dmi', 'alienh'); koy('nuk', O + 'toys/balloons.dmi', 'balloon_nukie')
SD = O + 'machines/status_display.dmi'; im = G(SD, 'frame').copy(); al = G(SD, 'redalert'); im.alpha_composite(al); put('ekranK', im, mask(al, 200)); trim('ekranK')

# Kargocunun gözü: göğüs, direksiyon (32 px = 1 karo yoğunluğunda, arabanın kendi renkleriyle)
KOYU, GRI, ACIK, TEN, KOL, KOL2 = (38, 38, 44, 255), (74, 76, 84, 255), (120, 124, 134, 255), (201, 143, 104, 255), (92, 48, 40, 255), (150, 96, 48, 255)
from PIL import ImageDraw as ID
def gogus():
    im = new(160, 46); q = ID.Draw(im)
    q.rectangle((0, 20, 159, 45), fill=KOYU); q.rectangle((0, 20, 159, 21), fill=ACIK); q.rectangle((0, 22, 159, 23), fill=GRI)
    for x in (62, 88): q.ellipse((x, 26, x + 10, 36), fill=(18, 18, 22, 255), outline=ACIK)
    return im
put('pov', gogus())
im = new(64, 64); q = ID.Draw(im); q.ellipse((8, 8, 55, 55), outline=(24, 24, 28, 255), width=6); q.ellipse((9, 9, 54, 54), outline=GRI, width=2)
for p in (((13, 30), (50, 34)), ((30, 32), (34, 52))): q.rectangle(p, fill=GRI)
q.ellipse((24, 24, 39, 39), fill=KOYU, outline=ACIK)
for x in (3, 49): q.rectangle((x, 24, x + 11, 37), fill=TEN); [q.line((x + 1, y, x + 10, y), fill=(168, 112, 80, 255)) for y in (27, 31, 35)]
put('direksiyon', im)
im = new(24, 40); q = ID.Draw(im); q.rectangle((4, 0, 17, 39), fill=KOL); [q.rectangle((x, 0, x + 1, 39), fill=KOL2) for x in (7, 13)]; put('kol', im)
for i in range(8): put(f'bd{i}', G('icons/obj/doors/blastdoor.dmi', 'closing', 's', i) if i else G('icons/obj/doors/blastdoor.dmi', 'open'))   # AI'ın kapattığı patlama kapısı: oyunun kapanma kareleri
put('bdK', G('icons/obj/doors/blastdoor.dmi', 'closed'), G('icons/obj/doors/blastdoor.dmi', 'closed').getchannel('A').point(lambda v: 0))
im = new(32, 8); [im.putpixel((x, y), (232, 180, 30, 255) if (x + y) // 4 % 2 else (28, 28, 32, 255)) for x in range(32) for y in range(8)]; put('kasis', im)

# --- SES: V8 (dört zamanlı, düzensiz sekiz ateşleme), golf arabasının elektrikli vızıltısı ve lastik çığlığı burada üretilir
SR = 32000; rng = np.random.default_rng(8)
def yaz(x):
    x = np.tanh(x / np.abs(x).max() * 1.4) * .82; p = tempfile.mktemp('.ogg')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '2', p], input=(x * 32000).astype('<i2').tobytes(), check=True); b = open(p, 'rb').read(); os.remove(p); return base64.b64encode(b).decode()
def suz(x, f):                                              # iki kutuplu alçak geçiren (döngüde ek yeri kalmasın diye frekansta)
    X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (w / f) ** 4) ** .5, len(x))
VUR = [1, .62, .86, .55, .95, .7, .58, .9]
def v8(frek, sn, tiz=1500, hisir=.28):                                 # frek: saniyedeki ateşleme (sabit ya da eğri)
    n = int(SR * sn); f = np.full(n, float(frek)) if np.isscalar(frek) else np.interp(np.arange(n) / n, np.linspace(0, 1, len(frek)), frek)
    ph = np.cumsum(f) / SR; k = np.floor(ph).astype(int); u = ph - k; g = np.array(VUR)[k % 8]
    x = g * np.exp(-u * 5) * np.sin(2 * np.pi * u * 2.2) + .5 * np.sin(2 * np.pi * ph / 2) * .5 + hisir * g * np.exp(-u * 9) * (1 - np.exp(-u * 30)) * rng.standard_normal(n); return suz(x, tiz)
def env(x, a=.02, z=.2): n = len(x); e = np.ones(n); i, j = int(a * SR), int(z * SR); e[:i] = np.linspace(0, 1, i); e[-j:] = np.linspace(1, 0, j) ** 1.5; return x * e
T = np.arange(int(SR * 2)) / SR
URET = dict(v8d=v8(56, 2, 520, .04), v8y=v8(148, 2, 2200), v8g=env(v8([60, 95, 150, 210, 170, 215, 240, 150, 90], 2.4, 2400)), v8k=env(v8([70, 190, 235, 120, 60], .9, 2400)),
            viz=suz(np.sin(2 * np.pi * 310 * T) * .5 + np.sin(2 * np.pi * 620 * T) * .3 + np.sin(2 * np.pi * 155 * T + np.sin(2 * np.pi * 12 * T)) * .5, 1800))
n = int(SR * 1.7); t = np.arange(n) / SR; wob = 1 + .03 * np.sin(2 * np.pi * 5.5 * t) - .12 * t; ph = 2 * np.pi * np.cumsum(980 * wob) / SR
cig = np.sin(ph + 1.8 * np.sin(ph * .5)) + .5 * np.sin(ph * 1.52) + .7 * (lambda w: suz(w, 3200) - suz(w, 900))(rng.standard_normal(n)); URET['lastik'] = env(suz(cig, 4200), .05, .5)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'ohh', 'scream1', 'scream5', 'urk', 'honk', 'pop', 'clang', 'hisirti', 'cam', 'cam1', 'cam2', 'fall', 'splat', 'sparks', 'flicker', 'doorO', 'amb', 'cup', 'beep', 'bip', 'buzz', 'ding', 'chime', 'tslam', 'click', 'cop', 'yumruk', 'balarm', 'zip', 'unzip', 'balon', 'boing', 'kutla', 'laugh', 'laugh2', 'megafon', 'kilit', 'printer', 'buckle', 'uzay', 'islik', 'slosh', 'ratchetF', 'para2', 'attn', 'tik', 'mekik', 'jet')
YENI = {'kontak': 'items/car_engine_start.ogg', 'rev': 'vehicles/carrev.ogg', 'carp': 'vehicles/car_crash.ogg', 'ez1': 'vehicles/clown_car/clowncar_ram1.ogg', 'ez2': 'vehicles/clown_car/clowncar_ram2.ogg', 'ez3': 'vehicles/clown_car/clowncar_ram3.ogg', 'lobut': 'vehicles/clown_car/clowncar_crashpins.ogg', 'kornaA': 'items/carhorn.ogg', 'blast': 'machines/blastdoor.ogg', 'matkap': 'items/weapons/drill.ogg', 'bipT': 'machines/beep/twobeep_high.ogg', 'red': 'machines/beep/deniedbeep.ogg'}
snd = {k: SND[k] for k in SES if k in SND}; print('\neksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items(): snd[k] = base64.b64encode(open(os.path.join(R, 'sound', f), 'rb').read()).decode()
for k, x in URET.items(): snd[k] = yaz(x)

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
os.makedirs(os.path.join(HERE, 'src', 'tokyo'), exist_ok=True); f = os.path.join(HERE, 'src', 'tokyo', 'assets.js')
open(f, 'w').write('const TK_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.save(sys.argv[2])
