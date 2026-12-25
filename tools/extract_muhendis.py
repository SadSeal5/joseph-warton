"""Klon 7: Mühendis bölümünün sprite ve seslerini forktan okur, src/muhendis/assets.js üretir.
Kullanım: python tools/extract_muhendis.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|engine|plating|scorch|broken|hazardN?|wall|wallR|wallBurn|winFrame|glass|door\d|cola|vend|locker|crate|canister|plant\d|lamp\w+|paper|toolbox|joe_\w+|sc\d_\w|scarf\d|hang\d|podB\d|table|deskLamp|chair|posHelp|posSafe|posWork|posNT|f_(wood|white|darkL)|carpet\d+|blood\d|drip\d|fireO\w+|intercom|exting|sm\d|rod|console(Red)?|boom\d|spark\d|chunk|bed'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: turuncu yelekli mühendis (eldivensiz) ve habersiz mürettebat
ENG = C + 'under/engineering.dmi'; CIV = C + 'under/civilian.dmi'; SUI = C + 'suits/utility.dmi'
CAST7 = dict(muh=dress([(ENG, 'engine'), (FEET, 'workboots'), (C + 'belt.dmi', 'utility'), (SUI, 'hazard')]),
    jan=dress([(CIV, 'janitor'), (FEET, 'laceups')], hr=cut('bob', '#7a3b1e'), skin='#f0c8a8'),
    grd=dress([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], hr=cut('business', '#1f1f26'), skin='#a86f4a'),
    asi=dress([(JUMP, 'jumpsuit', '#9a9aa2'), (FEET, 'laceups')], hr=cut('business', '#c9a24a'), skin='#f0c8a8'))
for n, f in CAST7.items(): person(n, f)

# ---------------------------------------------------------------- yapay zekânın duvar ekranı: oyundaki yüzler
SD = O + 'machines/status_display.dmi'
for m in ('happy', 'neutral', 'sad', 'unsure', 'surprised', 'bsod'):
    n = n_frames(SD, 'ai_' + m)
    for i in range(3): fr = G(SD, 'frame'); a = G(SD, 'ai_' + m, 's', i % n); put(f'ai_{m}{i}', stack(fr, a), mask(a, 215))

# ---------------------------------------------------------------- motor odası ve dinlenme odası
airlock('doorEng', 'engineering')
E7 = O + 'machines/engine/'
for d in 'ew': a = G(E7 + 'singularity.dmi', 'emitter', d); b = G(E7 + 'singularity.dmi', 'emitter_overlay', d); put('emit_' + d, stack(a, b), mask(b, 230)); trim('emit_' + d)
TH = O + 'machines/atmospherics/thermomachine.dmi'; put('thermo', stack(G(TH, 'thermo_base'), G(TH, 'temp_meter'))); trim('thermo')
DN = O + 'food/donuts.dmi'; put('donut', G(DN, 'donut_pink')); trim('donut')
im = stack(G(DN, 'donutbox_inner'), *(G(DN, 'donut_pink_inbox'),), G(DN, 'donutbox_open')) if 'donutbox_inner' in dmi(os.path.join(R, DN)).states else G(DN, 'donutbox_open'); put('box', im); trim('box')
put('bed7', G(O + 'bed.dmi', 'bed')); put('sheet7', G(O + 'bedsheets.dmi', 'sheetce')); put('pillow', G(O + 'bed.dmi', 'pillow_1'))
for n, s in (('posEng', 'engineering_logo'), ('posEngS', 'engineering_slogan'), ('posRep', 'safety_report')): put(n, G(O + 'poster.dmi', s)); trim(n)
# ARIZALI kâğıdı: 3x5 piksel harfler
F35 = dict(A='010101111101101', R='110101110101101', I='111010010010111', Z='111001010100111', L='100100100100111')
im = Image.new('RGBA', (31, 9), (236, 232, 218, 255)); q = im.load()
for i, ch in enumerate('ARIZALI'):
    for j, v in enumerate(F35[ch]):
        if v == '1': q[2 + i * 4 + j % 3, 2 + j // 3] = (190, 20, 20, 255)
put('ariza', im)
for i in range(4, 7): put(f'hang{i}', hang(i * 3 - 1))

SOUNDS7 = {**{k: SOUNDS[k] for k in ('doorO', 'doorC', 'boom', 'siren', 'flicker', 'clang', 'urk', 'scream1', 'scream5', 'blood', 'fall', 'insert', 'error', 'sparks', 'ding', 'beep', 'bite', 'delam', 'dust', 'eng', *(f'step{i}' for i in range(1, 6)))},
    'emit': 'items/weapons/emitter2.ogg', 'calm': 'machines/sm/loops/calm.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'fire': 'effects/magic/fireball.ogg', 'wind': 'effects/space_wind.ogg', 'glass': 'effects/glass/glassbr1.ogg', 'far': 'effects/explosion/explosionfar.ogg',
    'acc1': 'machines/sm/accent/delam/1.ogg', 'acc2': 'machines/sm/accent/delam/7.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 6), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a, (0, 32 - a.height) if a.height < 32 else (0, 0))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in ('muh', 'jan', 'grd', 'asi'):
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc0_{d}'][0]] if n == 'muh' else []))
        for n in ('ai_happy0', 'ai_neutral0', 'ai_sad0', 'ai_unsure0', 'ai_surprised0', 'ai_bsod0', 'emit_e', 'emit_w', 'thermo', 'donut', 'box', 'bed', 'bed7', 'sheet7', 'pillow', 'posEng', 'posEngS', 'posRep', 'ariza', 'doorEng0', 'doorEng4', 'console', 'rod'): show(OUT[n][0])
        for r in (90, -90): show(OUT['bed7'][0], OUT['pillow'][0], stack(OUT['muh_s0'][0], OUT['sc0_s'][0]).rotate(r), OUT['sheet7'][0])
        im.save(sys.argv[2])
    save('muhendis/assets.js', SOUNDS7)
