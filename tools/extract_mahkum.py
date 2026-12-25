"""Spin-off 3: Mahkum bölümünün sprite ve seslerini forktan okur, src/mahkum/assets.js üretir.
Kullanım: python tools/extract_mahkum.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|plating|wall|wallR|wallBurn|winFrame|glass|door\d|vend|cola|plant\d|exting|intercom|fireO\w+|lamp\w+|joe_\w+|sc\d_\w|bed|posNT|posWork|posSafe|crate|canister|f_(white|darkL)|blood\d|drip\d|spark\d|chunk'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: turuncu tulumlu mahkumlar, güvenlikçiler, revirin önünden geçenler, yolcu
SEC = C + 'under/security.dmi'; MED = C + 'under/medical.dmi'
PRIS = [(JUMP, 'jumpsuit', '#ff8300'), (JUMP, 'jumpsuit_prison'), (FEET, 'sneakers_back', '#c45a00'), (FEET, 'sneakers_front', '#ffffff')]
def prisoner(**k):                                          # tulumun çizgileri kumaşın üstünde, ellerin altında
    f = dress(PRIS[2:], **k)
    def g(d):
        o = wear(body(d, k.get('skin', SKIN), k.get('eye', '#161616')), d, PRIS[:2]); o = wear(o, d, PRIS[2:], k.get('skin', SKIN)); (k.get('hr') or hair)(o, d); return o, None
    return g
GUARD = [(SEC, 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')]
CASTM = dict(mah=prisoner(), mahU=prisoner(eye='#d2a893'), ark=prisoner(hr=cut('crewcut', '#d8d8d8'), skin='#8a5a3c', eye='#241510'),
    guv=dress(GUARD, [(HAT, 'secsoft')], hr=cut('crewcut', '#3a2a1c'), skin='#e2b795'), guv2=dress(GUARD, [(C + 'head/helmet.dmi', 'helmet')], hr=False, skin='#d9a27c'),
    dok=dress([(MED, 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], hr=cut('bob', '#2a2226'), skin='#c98f68'),
    kargo=dress([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], hr=cut('bob', '#a5432a'), skin='#ffd9c2'),
    asis=dress([(JUMP, 'jumpsuit', '#b3b3b3'), (FEET, 'sneakers_back', '#545454'), (FEET, 'sneakers_front', '#ffffff')], hr=cut('spiky', '#b5602c'), skin='#e8b896'),
    yol=dress([(JUMP, 'jumpsuit', '#3f7a5a'), (FEET, 'laceups')], hr=cut('bob', '#e0b050'), skin='#f0c8a8', eye='#2a4a8a'), bibo=bibo)
for n, f in CASTM.items(): person(n, f)

# ---------------------------------------------------------------- Beepsky, elektrikli cop, şok tabancası
AB = 'icons/mob/silicon/aibots.dmi'; bx = stack(G(AB, 'secbot1'), G(AB, 'secbot-c', 's', 0), G(AB, 'secbot-c', 's', 1)).getbbox()
for n, s, fr in (('bip', 'secbot1', 0), ('bipX', 'secbot0', 0), ('bipA0', 'secbot-c', 0), ('bipA1', 'secbot-c', 1)): im = G(AB, s, 's', fr); put(n, im.crop(bx), glowing(im).crop(bx))
IHS = 'icons/mob/inhands/equipment/security_{}hand.dmi'     # eldeki cop: turuncu uçlu; açıkken dokuz karelik ışıması var
for d in 'snew':
    for h in ('left', 'right'):
        put(f'cop_{h[0]}{d}', G(IHS.format(h), 'stunbaton', d))
        for i, fr in enumerate((0, 2, 4, 6)): im = G(IHS.format(h), 'stunbaton_active', d, fr); put(f'copA{i}_{h[0]}{d}', im, mask(im, 190))
        put(f'tas_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/weapons/guns_{h}hand.dmi', 'taser4', d)).enhance(1.5))
put('cop', G(O + 'weapons/baton.dmi', 'stunbaton')); trim('cop')
im = tint(G(O + 'weapons/guns/projectiles.dmi', 'spark'), '#ffe93b'); put('sok', im, mask(im)); trim('sok')

# ---------------------------------------------------------------- hapishane: parmaklık, çöp borusu; ARANIYOR ilanı oyundaki yöntemle kurulur
put('izgara', ImageEnhance.Brightness(G(O + 'structures.dmi', 'grille')).enhance(1.5))
DI = O + 'pipes_n_cables/disposal.dmi'; put('cop0', G(DI, 'disposal')); bx = OUT['cop0'][0].getbbox(); trim('cop0')
for i in range(3): put(f'copS{i}', G(DI, 'disposal-flush', 's', i * 3).crop(bx))
bx = G(DI, 'outlet').getbbox(); put('cikis', G(DI, 'outlet').crop(bx)); put('cikisA', G(DI, 'outlet-open', 's', 0).crop(bx)); put('cikisB', G(DI, 'outlet-open', 's', 3).crop(bx))
put('boru', G(DI, 'conpipe', 'e')); trim('boru')
def ilan(person):                                           # kod: kişi 7 piksel aşağı kayar, kenarları kırpılır, üstüne WANTED yazılır
    PW = O + 'poster_wanted.dmi'; o = G(PW, 'wanted_background').copy(); p = new(); p.paste(person, (0, 7)); q = new(); q.paste(p.crop((6, 2, 26, 29)), (6, 2)); o.alpha_composite(q); o.alpha_composite(G(PW, 'wanted_foreground')); return o
im = dress([(C + 'under/syndicate.dmi', 'syndicate'), (FEET, BOOTS)])('s')[0]; im.alpha_composite(OUT['sc3_s'][0]); put('ilan', ilan(im)); trim('ilan')
PH = O + 'art/camera.dmi'; o = G(PH, 'photo').copy(); m = Image.new('RGBA', (8, 8), rgb('#7a3a3a') + (255,)); m.alpha_composite(im.crop((12, 3, 20, 11))); o.paste(m, (12, 12)); put('foto', o); trim('foto')
f = G(FL, 'dark_large'); put('f_sec', f)
airlock('doorSec', 'security'); airlock('doorMed', 'medical')

# ---------------------------------------------------------------- revir: dondurma tüpü (oyunda içindeki kişi 22 piksel yukarıda durur, kapak onun önüne çizilir)
CR = O + 'medical/cryogenics.dmi'
for n, s in (('tup0', 'pod-off'), ('tup1', 'pod-on'), ('tupA', 'pod-open')): im = G(CR, s); put(n, im, mask(im, 45) if s == 'pod-on' else None)
for i in range(4): im = G(CR, 'cover-on', 's', i * 2); put(f'kapak{i}', im, mask(im, 40))
put('kapak', G(CR, 'cover-off')); put('ilacD', G(O + 'machines/vending.dmi', 'med')); trim('ilacD')

# ---------------------------------------------------------------- kaçış mekiği
SW = T + 'walls/shuttle_wall.dmi'; w = G(SW, 'shuttle_wall-12'); o = Image.new('RGBA', (32, 40), (52, 54, 62, 255)); o.paste(w.resize((32, 40), 0), (0, 0)); put('mDuvar', o)
for s in dmi(os.path.join(R, SW)).states:
    if re.fullmatch(r'shuttle_wall-(\d|1[0-5])', s): put('mw' + s.split('-')[1], G(SW, s))
w = G(O + 'smooth_structures/shuttle_window.dmi', 'shuttle_window-12'); o = new(32, 40); o.paste(OUT['mDuvar'][0].crop((0, 0, 32, 40)), (0, 0)); o.paste((0, 0, 0, 0), (0, 7, 32, 29)); o.paste(w.crop((0, 0, 32, 7)), (0, 0)); o.paste(w.crop((0, 25, 32, 32)), (0, 26)); put('mCam', o)
put('f_mek', G(FL, 'titanium_blue')); airlock('doorMek', 'shuttle') if os.path.exists(os.path.join(R, O + 'doors/airlocks/station/shuttle.dmi')) else None
A = O + 'doors/airlocks/shuttle/shuttle.dmi'; put('doorMek0', stack(G(A, 'closed'), G(A, 'fill_closed'))); put('doorMek7', stack(G(A, 'open'), G(A, 'fill_open')))
for i in range(6): put(f'doorMek{i+1}', stack(G(A, 'opening', 's', i), G(A, 'fill_opening', 's', i)))
CH = O + 'chairs.dmi'; put('koltuk', G(CH, 'shuttle_chair', 's')); trim('koltuk')

SOUNDSM = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'flicker', 'clang', 'bonk', 'blood', 'fall', 'beep', 'laugh', 'punch', *(f'step{i}' for i in range(1, 6)))},
    'flush': 'machines/disposalflush.ogg', 'hiss': 'machines/hiss.ogg', 'taser': 'items/weapons/taser.ogg', 'cop': 'items/weapons/egloves.ogg', 'spark1': 'effects/sparks/sparks1.ogg', 'spark3': 'effects/sparks/sparks3.ogg', 'kirik': 'effects/glass/glassbr1.ogg', 'cat': 'effects/glass/glassknock.ogg',
    'siren': SOUNDS['siren'], 'bip': 'machines/beep/twobeep_high.ogg', 'mekik': 'runtime/hyperspace/hyperspace_begin.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'telk': 'items/tools/wirecutter.ogg'}
for k in list(SOUNDSM):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDSM[k])): print('SES YOK', k, SOUNDSM.pop(k))
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 40 * S * 7), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new(32, 40)
            for a in l: a = a.crop((0, 0, min(32, a.width), min(40, a.height))); o.alpha_composite(a, (0, 40 - a.height))
            im.alpha_composite(o.resize((32 * S, 40 * S), 0), (i % 12 * 32 * S, i // 12 * 40 * S)); i += 1
        for n in CASTM:
            for d in ('snew' if n in ('mah', 'ark', 'guv') else 'se'): show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n[:3] == 'mah' else []), *([OUT['copA0_r' + d][0]] if n == 'mah' else [OUT['tas_r' + d][0]] if n == 'guv' else []))
        for n in ('bip', 'bipX', 'bipA0', 'bipA1', 'cop', 'sok', 'izgara', 'cop0', 'copS1', 'cikis', 'cikisA', 'cikisB', 'boru', 'ilan', 'foto', 'tup0', 'tup1', 'tupA', 'kapak1', 'kapak', 'ilacD', 'mDuvar', 'mCam', 'f_mek', 'doorMek0', 'doorMek4', 'doorMek7', 'koltuk', 'doorMed0', 'mw12'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('mahkum/assets.js', SOUNDSM)
