"""Greenshift: üçlemenin paketinden (src/tur/assets.js) kullanılan sprite ve sesleri seçer, bara ve güvenliğe ait yenileri PsychonautStationMy'dan ekler, src/greenshift/assets.js üretir.
Kullanım (önce extract_tur.py): python3 tools/extract_greenshift.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *
from kadro import KADRO

OUT.clear()
TUR = json.loads(open(os.path.join(HERE, 'src', 'tur', 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
TS, TG = ac(TUR['sheet'], 'RGBA'), ac(TUR['glow'], 'L')
KISI = ('guv', 'kpt', 'hop', 'mahsul', 'nova', 'pal', 'galen', 'kar', 'c4', 'cem', 'c7')
ESYA = ('px', 'blob', 'halo', 'bed', 'dugme', 'sok', 'it_cop', 'it_defter', 'it_fis', 'it_kelep', 'it_kasik', 'it_olcer', 'it_kahve', 'sandalye', 'it_kagit', 'ai0', 'ai1', 'ai2', 'ai3', 'ai4')
for n, (x, y, w, h) in TUR['pos'].items():
    if n in ESYA or n.startswith(('fx_smoke', 'fx_sparks', 'kapi')) or any(n in (f'{k}_{d}0', f'{k}h_{d}') for k in KISI for d in 'snew'):
        put(n, TS.crop((x, y, x + w, y + h)), TG.crop((x, y, x + w, y + h)))

def yuzu(style, color, beard):
    def f(o, d):
        if d != 'n': o.alpha_composite(tint(G(HU + 'human_face.dmi', 'facial_' + beard, d), color))
        o.alpha_composite(tint(G(HU + 'human_face.dmi', 'hair_' + style, d), color))
    return f
def who(name, fn):
    for d in 'snew': put(f'{name}_{d}0', fn(d)[0].copy())
def koy(n, f, s, tr=1, lit=None):
    im = G(f, s); put(n, im, G(f, lit).getchannel('A') if lit else None)
    if tr: trim(n)
    else: print(n, im.getbbox(), end='  ')

CIV = C + 'under/civilian.dmi'; SEC = C + 'under/security.dmi'
who('bart', dress([(CIV, 'purplebartender'), (FEET, 'laceups'), (C + 'suits/utility.dmi', 'apronchef')], hr=yuzu('gelled', '#241a16', 'selleck'), skin='#d9a27c'))
who('riot', dress([(SEC, 'rsecurity'), (FEET, BOOTS), (C + 'suits/armor.dmi', 'riot')], [(C + 'head/helmet.dmi', 'riot')], skin='#c98f68'))
who('vekelma', KADRO['vekelma'])

for d in 'snew': OUT[f'kar_{d}0'][0].alpha_composite(G(C + 'back/backpack.dmi', 'satchel-leather', d))   # kargocunun çantası
O = 'icons/obj/'; DR = O + 'drinks/drinks.dmi'; MX = O + 'drinks/mixed_drinks.dmi'; BO = O + 'drinks/bottles.dmi'
koy('tabure', O + 'chairs.dmi', 'bar')
for n, f, s in (('ic_vek', DR, 'wineglass'), ('ic_galen', DR, 'whiskeyglass'), ('ic_pal', MX, 'bananahonkglass'), ('ic_c7', MX, 'screwdriverglass'), ('ic_c4', DR, 'martiniglass'), ('ic_kar', DR, 'beerglass'), ('ic_guv', DR, 'glass_empty'), ('ic_kpt', DR, 'cognacglass'), ('ic_sam', DR, 'champagne_glass'),
                ('si0', BO, 'whiskeybottle'), ('si1', BO, 'vodkabottle'), ('si2', BO, 'rumbottle'), ('si3', BO, 'ginbottle')): koy(n, f, s)
koy('it_tab', O + 'weapons/guns/ballistic.dmi', 'c38', 0); koy('it_sam', BO, 'champagne_bottle', 0); koy('it_samA', BO, 'champagne_bottle_popped', 0); koy('it_korna', O + 'art/horn.dmi', 'bike_horn', 0); koy('it_kutu', O + 'storage/toolbox.dmi', 'yellow', 0); koy('it_kalkan', O + 'weapons/shields.dmi', 'riot', 0); print()
for n, s in (('kan0', 'floor5'), ('kan1', 'splatter2'), ('kan2', 'floor7'), ('kan3', 'gibbl1')): put(n, tint(G('icons/effects/blood.dmi', s), '#7a0810'))   # oyunun kan lekeleri renksizdir, tür rengiyle boyanır
# sorgu lambası ve el feneri: ışık pikselleri ayrıca parlar, saçılan ışığı motor verir
LI = O + 'lighting.dmi'; sn, on, fe = G(LI, 'lamp'), G(LI, 'lamp-on'), G(LI, 'seclite-on').copy(); fe.paste(0, (0, 27, 32, 32)); g1, g2 = Image.new('L', on.size), Image.new('L', fe.size)
for y in range(32):
    for x in range(32):
        if x > 19 and on.getpixel((x, y)) != sn.getpixel((x, y)): g1.putpixel((x, y), 255)
        if fe.getpixel((x, y))[3] and sum(fe.getpixel((x, y))[:3]) > 480: g2.putpixel((x, y), 255)
put('lamba', on, g1); trim('lamba'); put('fenerA', fe, g2)
koy('ickiM', O + 'machines/vending.dmi', 'boozeomat')
BS = O + 'machines/barsigns.dmi'; koy('tabela', BS, 'theharmbaton', 1, 'theharmbaton-light-mask')
HS = 'icons/effects/holosigns.dmi'; hs = next(s for s in dmi(os.path.join(R, HS)).states if 'sec' in s); im = G(HS, hs); put('holo', im, mask(im, 40)); trim('holo')
SD = O + 'machines/status_display.dmi'
for n, s in (('ekranY', 'greenalert'), ('ekranK', 'redalert')): im = G(SD, 'frame').copy(); a = G(SD, s); im.alpha_composite(a); put(n, im, mask(a, 200)); trim(n)
# duvar saati: digital_clock.dmi tabanı + dört rakam
CK = O + 'digital_clock.dmi'; base = G(CK, 'digital_clock_base'); bx = base.getbbox()
def rakam(s): im = G(CK, '+' + s); return im.crop(im.getbbox())
for z in ('1402', '1403', '1411', '1431', '1432', '1802'):
    im = base.copy(); a = new(); w = sum(rakam(c).width for c in z) + 3 + 2; X = (bx[0] + bx[2] - w) // 2; Y = (bx[1] + bx[3]) // 2 - rakam('0').height // 2
    for i, c in enumerate(z):
        r = rakam(c); a.alpha_composite(r, (X + (rakam('0').width - r.width if c == '1' else 0), Y)); X += rakam('0').width + 1
        if i == 1: [a.putpixel((X, Y + k), (90, 190, 255, 255)) for k in (1, 3)]; X += 2
    im.alpha_composite(a); put('saat' + z, im, mask(a, 230)); trim('saat' + z)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'gasp2', 'sig', 'ohh', 'honk', 'hisirti', 'cam', 'slosh', 'fall', 'splat', 'flicker', 'amb', 'cup', 'beep', 'bip', 'red', 'buzz', 'chime', 'ding', 'tslam', 'click', 'cop', 'mantar', 'cuffs', 'dsarj', 'dhazir', 'dzap', 'megafon', 'printer', 'buckle', 'korna', 'laugh', 'laugh2', 'kutla', 'kilit', 'uzay', 'islik', 'ic', 'doorO', 'doorC', 'balarm', 'creak', 'bonk', 'urk')
YENI = {'fenerS': 'items/click.ogg', 'kalemK': 'items/pen_click.ogg', 'unzip': 'items/zip/un_zip.ogg', 'kur': 'items/weapons/gun/revolver/spin1.ogg', 'silah': 'items/weapons/gun/revolver/shot.ogg', 'tik': 'effects/clock_tick.ogg', 'para2': 'effects/kaching.ogg', 'polis': 'effects/families_police.ogg', 'kod': 'announcer/default/commandreport.ogg', 'attn': 'announcer/default/attention.ogg', 'piyano': 'effects/piano_hit.ogg'}
snd = {k: TUR['snd'][k] for k in SES if k in TUR['snd']}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items(): snd[k] = base64.b64encode(open(os.path.join(R, 'sound', f), 'rb').read()).decode()

PAD, AWID = 2, 1024; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'greenshift', 'assets.js')
open(f, 'w').write('const GS_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 100000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.save(sys.argv[2])
