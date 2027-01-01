"""Tek Tanık: bombanın yerini yalnız mim biliyor, yaşlı dedektif her hareketini yanlış anlıyor. Bomba masanın altında.
Mim, dedektif, bomba, kayıt cihazı, masa lambası ve sorgu odası eşyası oyundan alınır, src/tanik/assets.js üretir.
Kullanım (önce extract_tur, extract_standoff, extract_seans ve extract_nanites): python3 tools/extract_tanik.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo', 'cam', 'enkaz0', 'enkaz1', 'enkaz2', 'enkaz3') or n.startswith(('fx_smoke', 'fx_sparks')))
al(paket('standoff'), lambda n: n in ('bitki10', 'w_saat', 'w_nt'))
al(paket('ian'), lambda n: n in ('tup', 'tupB'))
al(paket('nanites'), lambda n: n.startswith('fx_patlama'))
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


from kadro import bere
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
# ---------------------------------------------------------------- mim: beyaz maske, siyah bere, çizgili kazak. ded: yıllanmış dedektif; gri bıyık, bej pardösü, fötr. U: gözü kapalı, I: patlamadan çıkmış
JK, FACE, SE, HT = C + 'suits/jacket.dmi', HU + 'human_face.dmi', C + 'under/security.dmi', C + 'head/hats.dmi'
def sac(h, r, sk=None):
    def f(o, d):
        if sk and d != 'n': o.alpha_composite(tint(G(FACE, 'facial_' + sk, d), r))
        if h: o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
MIM = dress([(CIV, 'mime'), (FEET, 'laceups')], [(C + 'mask.dmi', 'mime')], hr=sac(None, '#1c1a1e'), skin='#f0d8c8', eye='#101010')
DED = dress([(SE, 'detective'), (FEET, 'laceups'), (JK, 'det_trenchcoat')], hr=sac('business', '#8d8a86', 'selleck'), skin='#d9a888', eye='#1a1a1a')
def isli(im, koru):                                         # kurum: renk ölür, gözün akı kalır
    im = im.copy(); q = im.load(); random.seed(9)
    for y in range(32):
        for x in range(32):
            r, g, b, a = q[x, y]
            if a and (x, y) not in koru: v = (r + g + b) / 3 * .3 + random.randint(14, 32); q[x, y] = (int(v * 1.08), int(v), int(v * .96), a)
    return im
GZM = dress([(CIV, 'mime'), (FEET, 'laceups')], [(C + 'mask.dmi', 'mime')], hr=sac(None, '#1c1a1e'), skin='#f0d8c8', eye='#ff00ff'); GZD = dress([(SE, 'detective'), (FEET, 'laceups'), (JK, 'det_trenchcoat')], hr=sac('business', '#8d8a86', 'selleck'), skin='#d9a888', eye='#ff00ff')
def fark(a, b): p, q = a.load(), b.load(); return [(x, y) for y in range(32) for x in range(32) if p[x, y] != q[x, y]]
def boya(im, L, c): im = im.copy(); [im.putpixel(k, c) for k in L]; return im
for d in 'snew':
    m = MIM(d)[0]; q = m.load(); yes = [(x, y) for y in range(14) for x in range(32) if q[x, y][3] and q[x, y][1] > q[x, y][0] * 1.4 and q[x, y][1] > q[x, y][2] * 1.3]; L = fark(DED(d)[0], GZD(d)[0]); print(d, 'göz', yes, L)
    m = boya(m, yes, (150, 146, 150, 255)); m.alpha_composite(bere(d, '#26242c')); put(f'mimU_{d}0', m)
    m = MIM(d)[0].copy(); m.alpha_composite(bere(d, '#26242c')); put(f'mim_{d}0', m); k = DED(d)[0].copy(); k.alpha_composite(G(HT, 'detective', d)); put(f'ded_{d}0', k); put(f'dedI_{d}0', boya(isli(k, ()), L, (244, 240, 232, 255)))
# ---------------------------------------------------------------- bomba ve masa üstü
AS, VO, BU, CH = O + 'devices/assemblies.dmi', O + 'devices/voice.dmi', O + 'service/bureaucracy.dmi', O + 'chairs.dmi'
KIR = lambda r, g, b: r > 130 and r > g * 1.6 and r > b * 1.6
print('bomba', n_frames(AS, 'syndicate-bomb-active'), 'kayıt', n_frames(VO, 'taperecorder_recording'))
koy('bombaK', AS, 'syndicate-bomb-inactive')
for i in range(n_frames(AS, 'syndicate-bomb-active')): put(f'bomba{i}', G(AS, 'syndicate-bomb-active', 's', i), parlak(G(AS, 'syndicate-bomb-active', 's', i), KIR)); trim(f'bomba{i}')
for i in range(n_frames(VO, 'taperecorder_recording')): put(f'kayit{i}', G(VO, 'taperecorder_recording', 's', i), parlak(G(VO, 'taperecorder_recording', 's', i), KIR)); trim(f'kayit{i}')
koy('lambaY', O + 'lighting.dmi', 'lamp-on'); koy('kagit', BU, 'paper_words'); koy('bosk', BU, 'paper'); koy('kalem', BU, 'pen'); koy('dolapF', BU, 'filingcabinet'); koy('dolapT', BU, 'tallcabinet'); koy('dosya', BU, 'folder_red')
koy('su', O + 'drinks/drinks.dmi', 'glass_clear')
put('pano', stack(G(BU, 'clipboard'), G(BU, 'paper_words'), G(BU, 'clipboard_over'))); trim('pano')
for d in 'snew': put(f'isk_{d}', G(CH, 'chair', d)); put(f'iskI_{d}', isli(G(CH, 'chair', d), ()))
airlock('gkapi', 'security')
PO = O + 'poster.dmi'
for s in ('here_for_your_safety', 'help_others'): koy('po_' + s, PO, s)
put('kurum', G('icons/effects/effects.dmi', 'scorch'))
# sayaç: bombanın kırmızı rakamları, 3×5 piksel
FON = {'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111', ':': '000010000010000'}
for n in range(10):
    im = Image.new('RGBA', (23, 9), (18, 6, 8, 255)); X = 2
    for c in f'00:0{n}':
        for i, b in enumerate(FON[c]):
            if b == '1': im.putpixel((X + i % 3, 2 + i // 3), (255, 54, 40, 255))
        X += 4
    put(f'sayac{n}', im, parlak(im, lambda r, g, b: r > 200))

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'fall', 'sparks', 'amb', 'hisirti', 'clang', 'click', 'kilit', 'flicker', 'creak', 'buckle', 'karanlik'), 'seans': ('kagitA', 'kagitB', 'kagitY', 'kalemT', 'panoD', 'klik', 'tikla', 'birakS')}
Q, TR = 'effects/', 'items/taperecorder/'
YENI = {'bomb': 'items/timer.ogg', 'kayO': TR + 'taperecorder_play.ogg', 'kayD': TR + 'taperecorder_stop.ogg', 'hiss': TR + 'taperecorder_hiss_mid.ogg', 'cam1': '_psychonaut/impact_glass_01.ogg', 'cam2': '_psychonaut/impact_glass_04.ogg', 'vur': Q + 'magic/knock.ogg', 'pat': Q + 'explosion/explosion1.ogg', 'pat2': Q + 'explosion/explosion3.ogg', 'patU': Q + 'explosion/explosionfar.ogg', 'enk': Q + 'explosion/explosioncreak1.ogg'}
snd = {}
for p, L in SES.items():
    q = paket(p)['snd']; snd |= {k: q[k] for k in L if k in q and k not in snd}
print('eksik ses', sorted({k for L in SES.values() for k in L if k not in snd} - set(YENI)))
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
f = os.path.join(HERE, 'src', 'tanik', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const TN_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:                                       # önizleme: büyük, adlı değil; sıra çıktıda yazar
    L = [n for n in sorted(OUT)]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (14 * 36, (len(L) + 13) // 14 * 36), (92, 92, 100, 255))
    for i, n in enumerate(L):
        if n not in OUT: print('önizlemede yok', n); continue
        im = OUT[n][0]; im = im if im.width <= 36 and im.height <= 36 else im.resize((34, 34), 0); bg.alpha_composite(im, (i % 14 * 36 + 2, i // 14 * 36 + 2))
    bg.resize((bg.width * 3, bg.height * 3), 0).save(sys.argv[2])
