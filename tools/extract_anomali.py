"""Klon 6: Anomali bölümünün sprite ve seslerini forktan okur, src/anomali/assets.js üretir.
Kullanım: python tools/extract_anomali.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|hazardN?|scorch|wall|wallR|winFrame|glass|crate|canister|plant\d|lamp\w+|paper|toolbox|joe_\w+|sc\d_\w|scarf\d|hang\d|podB\d|bed|table|deskLamp|chair|posHelp|posSafe|posWork|posNT|locker|f_(wood|white|darkL)|carpet\d+|blood\d|drip\d|fireO\w+|intercom|exting|spark\d|boom\d|chunk'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar
RND = C + 'under/rnd.dmi'
CAST6 = dict(rd=dress([(RND, 'director'), (FEET, 'laceups'), (LC, 'labcoat_rd')]),
    sci1=dress([(RND, 'science'), (FEET, 'laceups')] + COAT, hr=cut('bob', '#7a3b1e'), skin='#f0c8a8'),
    sci2=dress([(RND, 'science'), (FEET, 'laceups')] + COAT, hr=cut('business', '#1f1f26'), skin='#a86f4a'))
for n, f in CAST6.items(): person(n, f)
for d in 'snew':
    for h in ('left', 'right'): put(f'ana_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/equipment/tools_{h}hand.dmi', 'analyzer', d)).enhance(1.5))
    for i in range(6): e = G('icons/mob/effects/onfire.dmi', 'human_small_fire', d, i * 3); put(f'fire{i}_{d}', e, mask(e))

# ---------------------------------------------------------------- anomaliler: oyundaki kareler, kendinden ışıklı
A6 = X + 'anomalies.dmi'; FXD = X + 'effects.dmi'
def round_off(im):
    """Kare kenarları yumuşakça siler: büyütülüp döndürülünce köşeler görünmesin."""
    im = im.copy(); q = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            d = ((x + .5 - w / 2) ** 2 + (y + .5 - h / 2) ** 2) ** .5 / (w / 2); c = q[x, y]; q[x, y] = (*c[:3], int(c[3] * max(0, min(1, (1 - d) / .35))))
    return im
def anim(name, f, s, n, k=230, soft=False):
    m = n_frames(f, s)
    for i in range(n): e = G(f, s, 's', i * m // n); e = round_off(e) if soft else e; put(f'{name}{i}', e, mask(e, k))
    print(name, s, m)
anim('flux', A6, 'flux', 6); anim('vort', A6, 'vortex', 4, 120, True); anim('pyro', A6, 'pyroclastic', 4, soft=True); anim('blue', O + 'weapons/guns/projectiles.dmi', 'bluespace', n_frames(O + 'weapons/guns/projectiles.dmi', 'bluespace'))
anim('elec', FXD, 'electricity', 6); anim('pin', FXD, 'phasein', 8); anim('pout', FXD, 'phaseout', 8)
anim('core', O + 'devices/new_assemblies.dmi', 'anomaly_core', 3, 170)
for i in range(3): trim(f'core{i}')

# ---------------------------------------------------------------- laboratuvar
airlock('door', 'public'); airlock('doorSci', 'science' if 'opening' in dmi(os.path.join(R, O + 'doors/airlocks/station/science.dmi')).states else 'research')
f = G(FL, 'white')
for d in 'ns': put(f'f_sci{d}', stack(f, tint(G(T + 'decals.dmi', 'trimline_fill', d), '#9C53B3')))
RS = O + 'machines/research.dmi'
for i in range(3): im = G(RS, 'RD-server-on', 's', i * 3); put(f'serv{i}', im, glowing(im))
for i in range(3): trim(f'serv{i}')
put('proto', G(RS, 'protolathe')); trim('proto'); put('destr', G(RS, 'd_analyzer')); trim('destr')
e = G(K, 'rdcomp'); q = G(K, 'rd_key'); put('comRd', stack(G(K, 'computer'), e, q), ImageChops.lighter(mask(e, 230), mask(q, 90))); trim('comRd')
for n, f, s in (('neut', 'devices/tool.dmi', 'neutralyzer'), ('clip', 'service/bureaucracy.dmi', 'clipboard'), ('office', 'chairs.dmi', 'officechair_white'), ('posSci', 'poster.dmi', 'science'), ('posSciL', 'poster.dmi', 'science_logo'), ('posAsk', 'poster.dmi', 'do_not_question'), ('posEye', 'poster.dmi', 'safety_eye_protection')): put(n, G(O + f, s)); trim(n)
im = stack(OUT['clip'][0], *([G(O + 'service/bureaucracy.dmi', 'clipboard_over').crop(G(O + 'service/bureaucracy.dmi', 'clipboard').getbbox())])); put('clip', im)
for i in (4, 5): put(f'hang{i}', hang(i * 3 - 1))

SOUNDS6 = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'boom', 'siren', 'flicker', 'clang', 'urk', 'scream1', 'scream5', 'blood', 'fall', 'insert', 'error', 'sparks', 'ding', 'beep', 'weld', 'dust', *(f'step{i}' for i in range(1, 6)))},
    'zap': 'items/weapons/zapbang.ogg', 'phase': 'effects/phasein.ogg', 'bamf': 'effects/bamf.ogg', 'portal': 'effects/portal/portal_travel.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'fire': 'effects/magic/fireball.ogg', 'wind': 'effects/space_wind.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 7), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a, (0, 32 - a.height) if a.height < 32 else (0, 0))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in CAST6:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc3_{d}'][0], OUT['ana_r' + d][0]] if n == 'rd' else []))
        for n in sorted(k for k in OUT if re.fullmatch(r'(flux|vort|pyro|blue|elec|pin|pout|core|serv)\d', k)): show(OUT[n][0])
        for n in ('fire0_s', 'fire2_e', 'proto', 'destr', 'comRd', 'neut', 'clip', 'office', 'posSci', 'posSciL', 'posAsk', 'posEye', 'f_scin', 'doorSci0', 'doorSci4', 'doorSci7'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('anomali/assets.js', SOUNDS6)
