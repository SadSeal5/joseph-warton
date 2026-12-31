"""Vurgun: soygun ekibi, gardiyan, Başmühendis ve depo eşyası. Ortak parçalar üçlemenin (src/tur/assets.js) ve Kaptan Ian'ın (src/ian/assets.js) paketinden seçilir, src/vurgun/assets.js üretir.
Kullanım (önce extract_tur.py ve extract_ian.py): python3 tools/extract_vurgun.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
TUR, IAN = paket('tur'), paket('ian')
KISI = ('nova', 'mahsul', 'del', 'mely', 'guv')
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(TUR, lambda n: n in ('px', 'blob', 'halo', 'kova', 'it_anahtar', 'it_muz', 'it_paspas', 'it_kahve', 'it_olcer') or n.startswith(('fx_smoke', 'fx_sparks', 'mkapi')) and 'kapit' not in n or any(n in (f'{k}_{d}0', f'{k}h_{d}') for k in KISI for d in 'snew'))
al(IAN, lambda n: n in ('lamba', 'kimlik', 'makas') or n.startswith('sef_'))

def koy(n, f, s, tr=1, lit=None, d='s', fr=0):
    im = G(f, s, d, fr); put(n, im, G(f, lit, d).getchannel('A') if lit else None)
    if tr: trim(n)
O = 'icons/obj/'
koy('plan', O + 'scrolls.dmi', 'blueprints'); koy('foto', O + 'art/camera.dmi', 'photo'); koy('it_kamera', O + 'art/camera.dmi', 'camera'); koy('levha', O + 'clothing/suits/utility.dmi', 'caution')
tv = tint(G(O + 'tools.dmi', 'screwdriver'), '#ff4a3a'); tv.alpha_composite(G(O + 'tools.dmi', 'screwdriver_screwybits')); put('it_tornavida', tv); trim('it_tornavida')
MS = paket('metastation'); x, y, w, h = MS['pos']['paneDS']; pn = ac(MS['sheet'], 'RGBA').crop((x, y, x + w, y + h))      # haritadaki güvenli camlı kapı: iki kanadı ayrı açılır
put('camSol', pn.crop((0, 0, w // 2, h))); put('camSag', pn.crop((w // 2, 0, w, h)))
koy('islak', 'icons/effects/water.dmi', 'wet_floor_static', 0)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'sig', 'sparks', 'amb', 'cup', 'creak', 'beep', 'bip', 'click', 'hisirti', 'clang', 'doorO', 'doorC', 'slip', 'slosh', 'dsarj', 'fall', 'pop', 'buzz')
YENI = {'pola1': 'items/polaroid/polaroid1.ogg', 'pola2': 'items/polaroid/polaroid2.ogg', 'kes': 'items/tools/wirecutter.ogg', 'ratchet': 'items/tools/ratchet.ogg', 'page1': 'effects/page_turn/pageturn1.ogg', 'tik': 'effects/clock_tick.ogg'}
snd = {k: TUR['snd'][k] for k in SES if k in TUR['snd']}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'vurgun', 'assets.js')
open(f, 'w').write('const VU_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 100000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.save(sys.argv[2])
