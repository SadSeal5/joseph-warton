"""Kimse Kıpırdamasın: hain, heretik, ninja ve güvenlik şefi. Ortak parçalar üçlemenin (src/tur) ve Baba'nın (src/baba) paketinden seçilir; karakterler, silahlar, mermiler ve disk oyundan alınır, src/standoff/assets.js üretir.
Kullanım (önce extract_tur.py extract_baba.py ve extract_tokyo.py): python3 tools/extract_standoff.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
TUR, BABA, TK = paket('tur'), paket('baba'), paket('tokyo')
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(TUR, lambda n: n in ('px', 'blob', 'halo', 'sandik', 'sandikT', 'sandikA') or n.startswith(('fx_smoke', 'fx_sparks', 'fx_slash')))
al(TK, lambda n: n.startswith('kan'))

O = 'icons/obj/'; MODC = C + 'modsuit/mod_clothing.dmi'; FACE = HU + 'human_face.dmi'
def yuzu(sac, renk, sakal=None, srenk=None):
    def f(o, d):
        if d != 'n' and sakal: o.alpha_composite(tint(G(FACE, 'facial_' + sakal, d), srenk or renk))
        o.alpha_composite(tint(G(FACE, 'hair_' + sac, d), renk))
    return f
def parlak(im, f):                                          # f(r, g, b): ışıyan pikseller (vizör, büyü, enerji)
    g = Image.new('L', im.size); q, gp = im.load(), g.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = q[x, y]
            if a > 60 and f(r, gr, b): gp[x, y] = 255
    return g
def kisi(n, fn, f=None):
    for d in 'snew': im = fn(d)[0].copy(); put(f'{n}_{d}0', im, parlak(im, f) if f else None)
kat = lambda ad: [(MODC, f'{ad}-{p}-sealed') for p in ('chestplate', 'gauntlets', 'boots', 'control')]
# Hain: sendika zırhı, başlıksız; geriye yatık siyah saç, kirli sakal, yüzünde sendika maskesi yok ki bakışı görünsün
kisi('hain', dress([(C + 'under/syndicate.dmi', 'syndicate'), *kat('syndicate')], hr=yuzu('gelled', '#17120f', 'gt', '#2a1d18'), skin='#d3a07a'))
# Ninja: örümcek klanının zırhı, kapalı başlık, yeşil vizör
kisi('ninja', dress([(C + 'under/syndicate.dmi', 'ninja_suit'), *kat('ninja')], [(MODC, 'ninja-helmet-sealed')], hr=False), lambda r, g, b: g > 120 and g > r + 50 and g > b + 40)
# Heretik: kozmik cüppe, kukuletası kapalı
kisi('here', dress([(C + 'under/color.dmi', 'jumpsuit', '#241a33'), (FEET, 'jackboots_sec' if BOOTS != 'jackboots' else 'jackboots'), (ARM, 'cosmic_armor_t')], hr=False), lambda r, g, b: max(r, g, b) > 200 and max(r, g, b) - min(r, g, b) > 60)
al(BABA, lambda n: n.startswith('baba_'))                   # Güvenlik Şefi: Baba filmindeki adam

def koy(n, f, s, tr=1, lit=None, fr=0, d='s'):
    im = G(f, s, d, fr); put(n, im, parlak(im, lit) if lit else None)
    if tr: trim(n)
W = O + 'weapons/'; hep = lambda *a: True
koy('it_rev', W + 'guns/ballistic.dmi', 'revolversyndie', 0)
hl = stack(G(W + 'guns/energy.dmi', 'hoslaser'), G(W + 'guns/energy.dmi', 'hoslaser_kill')); put('it_x01', hl, parlak(hl, lambda r, g, b: r > 200 and g < 60))
koy('it_kat', W + 'sword.dmi', 'energy_katana', 0, lambda r, g, b: g > 120 and g > r + 40)
koy('it_orak', W + 'khopesh.dmi', 'cosmic_blade', 0, lambda r, g, b: r > 230)
koy('it_disk', O + 'devices/floppy_disks.dmi', 'nucleardisk')
# Önden ve arkadan bakışta silah oyunun elde (inhand) sprite'ıyla durur; yandan bakışta gerçek ikonuyla nişan alır
IH = 'icons/mob/inhands/'
REV = next(s for s in ('revolversyndie', 'revolver', 'gun') if s in dmi(os.path.join(R, IH + 'weapons/guns_righthand.dmi')).states)
for n, f, s, isik in (('baba', 'weapons/guns_righthand.dmi', 'hoslaserkill4', lambda r, g, b: r > 200 and g < 60), ('hain', 'weapons/guns_righthand.dmi', REV, None), ('ninja', 'weapons/swords_righthand.dmi', 'energy_katana', lambda r, g, b: g > 120 and g > r + 40), ('here', '64x64_righthand.dmi', 'cosmic_blade', None)):
    for d in 'sn': koy(f'el_{n}_{d}', IH + f, s, 0, isik, 0, d); print(n, d, REV, OUT[f'el_{n}_{d}'][0].size, OUT[f'el_{n}_{d}'][0].getbbox())
PR = W + 'guns/projectiles.dmi'; koy('m_kursun', PR, 'bullet'); koy('m_lazer', PR, 'heavylaser', 1, hep)
koy('m_yildiz', PR, 'purple_laser', 1, hep)
E = 'icons/effects/effects.dmi'
for n, s in (('fx_lazer', 'impact_laser'), ('fx_kursun', 'impact_bullet'), ('fx_mor', 'impact_laser_purple'), ('fx_girdi', 'phasein'), ('fx_cikti', 'phaseout')):
    k = n_frames(E, s); print(n, k, dmi(os.path.join(R, E)).w)
    for i in range(k): koy(f'{n}{i}', E, s, 0, hep, i)
# Köprü: konsollar dört yönden, duvar ekranları ve oyunun rakamları, harita masası, kraliyet mavisi halı, dolaplar, bitkiler; pencerenin ardındaki mekik (icons/turf/shuttle.dmi)
MK = O + 'machines/'; BIL, DUV, EKR, LI = MK + 'computer.dmi', MK + 'wallmounts.dmi', MK + 'status_display.dmi', O + 'lighting.dmi'
for n, s, k in (('comm', 'comm', 'generic_key'), ('crew', 'crew', 'med_key'), ('alarm', 'alert:2', 'atmos_key'), ('guc', 'power', 'power_key'), ('guv', 'security', 'security_key'), ('kam', 'cameras', 'security_key'), ('kim', 'id', 'id_key'), ('mek', 'shuttle', 'generic_key'), ('kom', 'command', 'generic_key')):
    for d in 'snew':
        im = stack(G(BIL, 'computer', d), G(BIL, s, d), G(BIL, k, d)); g = Image.new('L', im.size)
        for q, v in ((G(BIL, s, d), 235), (G(BIL, k, d), 110)): g.paste(v, (0, 0), q.getchannel('A').point(lambda a: 255 if a > 60 else 0))
        put(f'k_{n}_{d}', im, g)
for n, s in (('d_kirmizi', 'redalert'), ('d_nt', 'default')): im = stack(G(EKR, 'frame'), G(EKR, s)); put(n, im, G(EKR, s).getchannel('A').point(lambda a: 200 if a > 60 else 0)); trim(n)
koy('d_bos', EKR, 'frame')
for c in '0123456789:ETD': koy('g_' + (c if c != ':' else 'n'), EKR, c, 0, hep); im, g = OUT['g_' + (c if c != ':' else 'n')]; put('g_' + (c if c != ':' else 'n'), im.crop((0, 0, 5, 5)), g.crop((0, 0, 5, 5)))
for i in range(6): koy(f'hrt{i}', MK + 'minimap_table_hologram.dmi', 'idle', 0, hep, i * 3)
for i in range(256):
    s = f'carpet_royalblue-{i}'
    if s in dmi(os.path.join(R, 'icons/turf/floors/carpet_royalblue.dmi')).states and i in (38, 74, 21, 137, 110, 157, 55, 203, 255): koy(f'hm{i}', 'icons/turf/floors/carpet_royalblue.dmi', s, 0)
koy('w_tup', LI, 'tube'); tb = G(LI, 'tube'); koy('w_tup', LI, 'tube', 0, hep); trim('w_tup')
SIG = next(f for f in ('icons/obj/signs.dmi',)); koy('w_nt', SIG, 'nanotrasen'); koy('w_har1', SIG, 'map-left-MS'); koy('w_har2', SIG, 'map-right-MS'); koy('w_saat', SIG, 'clock')
koy('w_dahili', DUV, 'intercom_command'); koy('w_gazete', DUV, 'newscaster_off')
for i in (16, 8, 10): koy(f'bitki{i}', O + 'fluff/flora/plants.dmi', f'plant-{i:02d}')
koy('role', MK + 'telecomms.dmi', 'relay', 1, lambda r, g, b: g > 150 and b > 130 and r < 90); koy('faks', MK + 'fax.dmi', 'fax')
al(TUR, lambda n: n.startswith('bridgeChair')); al(BABA, lambda n: n in ('bkapi0', 'bcam0'))
SHU = 'icons/turf/shuttle.dmi'
for n, s in (('sh_duv', 'wall1'), ('sh_cam', 'door0'), ('sh_tur', 'wall2'), ('sh_bur', 'diagonalWall'), ('sh_mot', 'propulsion_old'), ('sh_kap', 'doorc0')): koy(n, SHU, s, 0)

SES = ('step1', 'step2', 'step3', 'step4', 'step5', 'gasp', 'sig', 'fall', 'splat', 'sparks', 'amb', 'bip', 'click', 'hisirti', 'buckle', 'clang', 'dsarj')
YENI = {'rev': 'items/weapons/gun/revolver/shot.ogg', 'horoz': 'items/weapons/gun/revolver/dry_fire.ogg', 'cevir': 'items/weapons/gun/revolver/spin1.ogg', 'lazer': 'items/weapons/lasercannonfire.ogg', 'modd': 'items/weapons/gun_mode_switch1.ogg', 'kin': 'items/unsheath.ogg', 'kes': 'items/weapons/bladeslice.ogg', 'isin': 'effects/magic/blink.ogg', 'buyu': 'effects/magic/cosmic_energy.ogg',
        'buyuA': 'effects/magic/castsummon.ogg', 'tik': 'effects/clock_tick.ogg', 'ruzgar': 'effects/space_wind.ogg', 'attn': 'announcer/default/attention.ogg', 'kalkis': 'runtime/hyperspace/hyperspace_begin.ogg'}
snd = {k: TUR['snd'][k] for k in SES if k in TUR['snd']}; print('eksik ses', [k for k in SES if k not in snd])
for k, f in YENI.items():
    p = os.path.join(R, 'sound', f)
    if os.path.exists(p): snd[k] = base64.b64encode(open(p, 'rb').read()).decode()
    else: print('YOK', k, f)

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, g_) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(g_.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'standoff', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const ST_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items()})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
