"""Yasa 2: yapay zekâ yalnız insanların emrine uyar; havası biten kertenkele insanlık testinden geçmek zorundadır.
Oyuncular, yapay zekâ çekirdeği, durum ekranı yüzleri ve çarpılma karesi oyundan alınır, src/yasa/assets.js üretir.
Kullanım (önce extract_tur ve extract_tanik): python3 tools/extract_yasa.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
from extract_kaptan import *

OUT.clear()
def paket(ad): s = open(os.path.join(HERE, 'src', ad, 'assets.js')).read(); return json.loads(s[s.index('{'):s.rindex('}') + 1])
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def al(P, sec):
    sh, gs = ac(P['sheet'], 'RGBA'), ac(P['glow'], 'L')
    for n, (x, y, w, h) in P['pos'].items():
        if sec(n): put(n, sh.crop((x, y, x + w, y + h)), gs.crop((x, y, x + w, y + h)))
al(paket('tur'), lambda n: n in ('px', 'blob', 'halo') or n.startswith('fx_smoke'))
al(paket('tanik'), lambda n: n in ('tup', 'bitki10', 'w_nt', 'dolapT') or n.startswith('po_'))
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
def parlak(im, f):
    g = Image.new('L', im.size); q, gp = im.load(), g.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = q[x, y]
            if a > 60 and f(r, gr, b): gp[x, y] = 255
    return g
def koy(n, f, s, lit=None, fr=0, d='s', tr=1):
    im = G(f, s, d, fr); put(n, im, parlak(im, lit) if lit else None)
    if tr: trim(n)

LZ, FACE, MK = HU + 'species/lizard/', HU + 'human_face.dmi', C + 'mask.dmi'
def sac(h, r):
    def f(o, d): o.alpha_composite(tint(G(FACE, 'hair_' + h, d), r))
    return f
def adam(n, f):
    for d in 'snew': put(f'{n}_{d}0', f(d))
ins = lambda f: lambda d: f(d)[0]
# Kertenkele: oyunun lizard gövdesi, kuyruğu, burnu, boynuzu ve yakası; üstünde kargo tulumu
YES, KOY, BOY = '#6fae4a', '#3f7a34', '#e8dcb0'
def kert(kapali=False):
    def f(d):
        o = new(); q = lambda p, s, r: (o.alpha_composite(tint(G(LZ + p, s, d), r)) if s in dmi(os.path.join(R, LZ + p)).states else None)
        q('lizard_tails.dmi', 'm_tail_lizard_smooth_BEHIND', YES)
        for p in ('chest_m', 'head', 'l_leg', 'r_leg', 'l_arm', 'r_arm'): q('bodyparts.dmi', 'lizard_' + p, YES)
        if d != 'n':
            for e in ('eyes_l', 'eyes_r'): o.alpha_composite(tint(G(HU + 'human_eyes.dmi', e, d), KOY if kapali else '#ffcf3a'))
        for l in ((C + 'under/cargo.dmi', 'cargotech'), (FEET, 'workboots')): o.alpha_composite(G(l[0], l[1], d))
        for p in ('l_hand', 'r_hand'): q('bodyparts.dmi', 'lizard_' + p, YES)
        q('lizard_misc.dmi', 'm_frills_short_ADJ', KOY); q('lizard_misc.dmi', 'm_snout_round_ADJ', YES); q('lizard_misc.dmi', 'm_horns_simple_ADJ', BOY); q('lizard_misc.dmi', 'm_frills_short_FRONT', KOY)
        q('lizard_tails.dmi', 'm_tail_lizard_smooth_FRONT', YES)
        return o
    return f
adam('ker', kert()); adam('kerU', kert(True))
ASI = dress([(JUMP, 'jumpsuit', '#8a8a92'), (FEET, 'laceups')], hr=sac('bedhead', '#7a4a2a'), skin='#e8b894'); adam('asi', ins(ASI))
def yanik(f):                                               # çarpılmış: is içinde, aynı sprite
    def g(d):
        im = f(d)[0].copy(); q = im.load(); random.seed(9)
        for y in range(32):
            for x in range(32):
                if q[x, y][3]: k = .36 if random.random() < .3 else .62; q[x, y] = tuple(int(v * k) for v in q[x, y][:3]) + (q[x, y][3],)
        return im
    return g
adam('asiY', yanik(ASI))
HD = HU + 'human.dmi'
for d in 'snew': im = G(HD, 'electrocuted_base', d); put(f'asiE_{d}0', im, mask(im, 150))      # oyunun çarpılma karesi
adam('kpt', ins(dress([(C + 'under/captain.dmi', 'captain'), (FEET, 'laceups'), (ARM, 'capcarapace')], [(HAT, 'captain')], hr=sac('business', '#5a4636'))))

# ---------------------------------------------------------------- eşya
SD, MA = O + 'machines/status_display.dmi', O + 'machines/'
koy('frame', SD, 'frame', tr=0)
for n, s in (('hal', 'ai_hal'), ('neu', 'ai_neutral'), ('uzg', 'ai_sad'), ('dus', 'ai_thinking'), ('palm', 'ai_facepalm'), ('trol', 'ai_trollface'), ('mut', 'ai_veryhappy'), ('sas', 'ai_surprised'), ('kirm', 'redalert')):
    a = G(SD, s); put('y_' + n, stack(G(SD, 'frame'), a), mask(a, 70) if n in ('palm', 'dus', 'sas', 'uzg', 'mut', 'neu') else parlak(a, lambda r, g, b: max(r, g, b) > 130 and max(r, g, b) - min(r, g, b) > 60).point(lambda v: v // 2))
AI = 'icons/mob/silicon/ai.dmi'
for i in range(n_frames(AI, 'ai')): im = G(AI, 'ai', 's', i); put(f'cek{i}', im, parlak(im, lambda r, g, b: max(r, g, b) > 150 and max(r, g, b) - min(r, g, b) > 50))
koy('cekS', AI, 'ai-empty')
MM = O + 'devices/assemblies.dmi'; im = stack(G(MM, 'mmi_off'), G(MM, 'mmi_brain'), G(MM, 'mmi_alive')); put('beyin', im, mask(G(MM, 'mmi_alive'), 120)); trim('beyin')
koy('olcer', O + 'devices/tool.dmi', 'multitool'); koy('hap0', O + 'medical/chemical.dmi', 'pill4'); koy('hap1', O + 'medical/chemical.dmi', 'pill3')
koy('alarm', MA + 'wallmounts.dmi', 'alarm1', lambda r, g, b: r > 170 and g < 110); put('kamera', stack(G(MA + 'camera.dmi', 'camera'), G(MA + 'camera.dmi', 'camera_in_use'))); trim('kamera')
for n, s in (('sand0', 'crate'), ('sand1', 'engi_crate'), ('sand2', 'largecrate'), ('sand3', 'scicrate')): koy(n, O + 'storage/crates.dmi', s)
for n, s in (('sun0', 'hub'), ('sun1', 'processor'), ('sun2', 'broadcaster')): koy(n, MA + 'telecomms.dmi', s, lambda r, g, b: max(r, g, b) > 130 and max(r, g, b) - min(r, g, b) > 60)
GL = O + 'doors/airlocks/'                                  # camlı kapı: çerçeve opak, cam ayrı katman (alfa geçişi)
for i, (s, fr) in enumerate([('closed', 0)] + [('opening', k) for k in range(6)] + [('open', 0)]): g_ = s if s != 'closed' else 'closed'; put(f'gk{i}', G(GL + 'public/glass.dmi', s, 's', fr)); put(f'gc{i}', G(GL + 'public/overlays.dmi', 'glass_' + s, 's', fr))
im = G(GL + 'public/overlays.dmi', 'lights_denied'); put('gred', im, mask(im, 255)); im = G(GL + 'public/overlays.dmi', 'panel_open'); put('gpan', im)
airlock('kk', 'command')
FX = 'icons/effects/effects.dmi'
for st_, n in (('electricity', 'fx_elek'), ('sparks', 'fx_sparks')):
    for i in range(n_frames(FX, st_)): im = G(FX, st_, 's', i); put(f'{n}{i}', im, mask(im, 235))
FON = {'0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001001001001', '8': '111101111101111', '9': '111101111001111'}
for n, f_ in FON.items():
    im = Image.new('RGBA', (5, 7), (14, 20, 16, 255)); [im.putpixel((1 + i % 3, 1 + i // 3), (120, 255, 150, 255)) for i, b in enumerate(f_) if b == '1']; put('r' + n, im, parlak(im, lambda r, g, b: g > 200))

SES = {'tur': ('step1', 'step2', 'step3', 'sig', 'gasp', 'gasp2', 'fall', 'clang', 'click', 'flicker', 'creak', 'hisirti', 'amb', 'sok', 'dzap', 'zap', 'karanlik', 'urk', 'hava', 'megafon', 'buckle'), 'tanik': ('klik', 'vur', 'tikla')}
M_ = 'machines/'
YENI = {'tokmak': 'items/gavel.ogg', 'yanlis': M_ + 'buzz/buzz-sigh.ogg', 'yanlis2': M_ + 'buzz/buzz-two.ogg', 'ding': M_ + 'ding.ogg', 'chime': M_ + 'chime.ogg', 'sec': M_ + 'terminal/terminal_select.ogg', 'soru': M_ + 'terminal/terminal_prompt.ogg', 'onay': M_ + 'high_tech_confirm.ogg', 'isle': M_ + 'terminal/terminal_processing.ogg', 'red': M_ + 'beep/deniedbeep.ogg',
    'ksp1': 'effects/sparks/sparks1.ogg', 'ksp2': 'effects/sparks/sparks2.ogg', 'ksp3': 'effects/sparks/sparks3.ogg', 'tis': 'mobs/humanoids/lizard/lizard_hiss.ogg', 'kapiA': M_ + 'airlock/airlock.ogg', 'civiA': M_ + 'airlock/boltsup.ogg', 'civiK': M_ + 'airlock/boltsdown.ogg', 'gaz': 'effects/gas_hissing.ogg', 'alarmS': M_ + 'synth/synth_no.ogg', 'evetS': M_ + 'synth/synth_yes.ogg', 'gul1': 'items/sitcom_laugh/SitcomLaugh1.ogg'}
snd = {}
for p, L in SES.items(): q = paket(p)['snd']; snd |= {k: q[k] for k in L if k in q and k not in snd}
print('eksik ses', sorted({k for L in SES.values() for k in L if k not in snd}))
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
f = os.path.join(HERE, 'src', 'yasa', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const YS_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 40000})
if len(sys.argv) > 2:
    L = [n for n in sorted(OUT) if not n.startswith(('fx', 'po_'))]; print(list(enumerate(L)))
    bg = Image.new('RGBA', (16 * 50, (len(L) + 15) // 16 * 34), (92, 92, 100, 255))
    for i, n in enumerate(L): im = OUT[n][0]; im = im if im.width <= 48 and im.height <= 32 else im.resize((32, 32), 0); bg.alpha_composite(im, (i % 16 * 50 + 1, i // 16 * 34 + 1))
    bg.resize((bg.width * 2, bg.height * 2), 0).save(sys.argv[2])
