"""Klon 9: Rahip bölümünün sprite ve seslerini forktan okur, src/rahip/assets.js üretir.
Kullanım: python tools/extract_rahip.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)"""
from extract_joseph import *

KEEP = r'(iw|rw)\d+|floor|dark|wall|wallR|winFrame|glass|door\d|locker|crate|plant\d|lamp\w+|joe_\w+|sc\d_\w|scarf\d|hang\d|podB\d|table|deskLamp|chair|bed|f_(wood|white|darkL)|carpet\d+|blood\d|drip\d|splat\d|boom\d|spark\d|chunk|muzzle'
for k in list(OUT):
    if not re.fullmatch(KEEP, k): del OUT[k]

# ---------------------------------------------------------------- insanlar: rahip (elleri çıplak), dört kişilik cemaat, hademe, güvenlik
CIV = C + 'under/civilian.dmi'; SU = C + 'suits/chaplain.dmi'
CAST9 = dict(rah=dress([(CIV, 'chaplain'), (FEET, 'laceups'), (SU, 'habit')]),
    asi=dress([(JUMP, 'jumpsuit', '#9a9aa2'), (FEET, 'laceups')], hr=cut('business', '#c9a24a'), skin='#f0c8a8'),
    dok=dress([(C + 'under/medical.dmi', 'medical'), (FEET, 'laceups'), (C + 'suits/labcoat.dmi', 'labcoat')], hr=cut('bob', '#2a2226'), skin='#d9a27c'),
    muh=dress([(C + 'under/engineering.dmi', 'engine'), (FEET, 'workboots'), (C + 'suits/utility.dmi', 'hazard')], hr=cut('business', '#5a3a22'), skin='#a86f4a'),
    kar=dress([(C + 'under/cargo.dmi', 'cargotech'), (FEET, 'laceups')], hr=cut('bob', '#a5432a'), skin='#f0c8a8'),
    jan=dress([(CIV, 'janitor'), (FEET, 'laceups')], hr=cut('business', '#30303a'), skin='#e2b795'),
    grd=dress([(C + 'under/security.dmi', 'rsecurity'), (FEET, BOOTS), (ARM, 'armor_sec')], [(HAT, 'secsoft')] if 'secsoft' in dmi(os.path.join(R, HAT)).states else [], hr=cut('business', '#1f1f26'), skin='#c98f68'))
for n, f in CAST9.items(): person(n, f)
for d in 'snew': im, g = OUT[f'rah_{d}0']; OUT[f'rah_{d}0'] = (Image.merge('RGBA', [c.point(lambda v: min(255, int(v + 14 * (1 - v / 255)))) for c in im.split()[:3]] + [im.getchannel('A')]), g)   # siyah cüppe karanlıkta kaybolmasın
for d in 'snew': put(f'husk_{d}0', G('icons/mob/human/human.dmi', 'husk', d))

# ---------------------------------------------------------------- changeling: et kılıcı, dokunaç
for d in 'snew':
    for h in ('left', 'right'):
        put(f'ab_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/antag/changeling_{h}hand.dmi', 'arm_blade', d)).enhance(1.35))
        put(f'tn_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/antag/changeling_{h}hand.dmi', 'tentacle', d)).enhance(1.3))
        put(f'gun_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/weapons/guns_{h}hand.dmi', 'gun', d)).enhance(1.9))
        put(f'bib_{h[0]}{d}', ImageEnhance.Brightness(G(f'icons/mob/inhands/items/books_{h}hand.dmi', 'bible', d)).enhance(1.6))
for i in range(4): put(f'tent{i}', ImageEnhance.Brightness(G('icons/effects/beam.dmi', 'tentacle', 's', i * 2)).enhance(1.25)); trim(f'tent{i}')
e = G(O + 'weapons/guns/projectiles.dmi', 'tentacle_end'); put('claw', ImageEnhance.Brightness(e).enhance(1.2)); trim('claw')
e = stack(OUT['rah_s0'][0], OUT['sc8_s'][0]); a = mask(e); o = new(); o.paste((0, 0, 0, 255), (0, 0), a); put('shad', o)   # son sahnedeki gölge: klonun silueti

# ---------------------------------------------------------------- şapel
for i, d in enumerate(('n', 'e', 'w', 's', 'nw', 'ne', 'sw', 'se')): put(f'ch{i}', ImageEnhance.Brightness(G(FL, 'chapel', d)).enhance(1.15))
CW = O + 'chairs_wide.dmi'
for n, s in (('pewL', 'pewend_left'), ('pewM', 'pewmiddle'), ('pewR', 'pewend_right')): put(n, ImageEnhance.Brightness(G(CW, s, 'n')).enhance(1.35))
HG = O + 'service/hand_of_god_structures.dmi'; put('altar', G(HG, 'convertaltar-white')); trim('altar')
for i in range(5): e = G(HG, 'convertaltarcandle', 's', i * 2); put(f'altC{i}', e, mask(e, 255)); trim(f'altC{i}')
for j in (1, 2, 3):
    e = G(O + 'candle.dmi', f'candle{j}'); put(f'cnd{j}', e); trim(f'cnd{j}')
    for i in range(3): l = G(O + 'candle.dmi', f'candle{j}_lit', 's', i * 3); g = Image.new('L', l.size); gp = g.load(); p = l.load(); [gp.__setitem__((x, y), 255) for y in range(32) for x in range(32) if p[x, y][3] > 60 and p[x, y][1] > 90]; put(f'cnd{j}l{i}', l, g); trim(f'cnd{j}l{i}')
for c in ('red', 'blue', 'yellow', 'purple'): e = G(T + f'floors/glass_stained_{c}.dmi', f'glass_stained_{c}-0'); put('st_' + c, e, Image.new('L', e.size, 150))
put('woodW', ImageEnhance.Brightness(G(T + 'walls/wood_wall.dmi', 'wood_wall-0')).enhance(1.6))
e = OUT['woodW'][0]; o = new(32, 40); o.paste(e, (0, 0)); o.paste(e.crop((0, 24, 32, 32)), (0, 32)); put('woodS', o)
put('signH', G(O + 'signs.dmi', 'holy')); trim('signH'); put('bible', G(O + 'storage/book.dmi', 'bible')); trim('bible')
put('sheet', G(O + 'bedsheets.dmi', 'sheetchap')); trim('sheet')
put('revolver', ImageEnhance.Brightness(G(O + 'weapons/guns/ballistic.dmi', 'revolver')).enhance(1.35)); trim('revolver')
for i in range(4, 9): put(f'hang{i}', hang(i * 3 - 1))

AB = 'effects/changeling_absorb/changeling_absorb'
SOUNDS9 = {**{k: SOUNDS[k] for k in ('doorO', 'flicker', 'clang', 'urk', 'urk2', 'scream1', 'scream5', 'blood', 'fall', 'knock', *(f'step{i}' for i in range(1, 6)))},
    **{f'abs{i}': f'{AB}{i}.ogg' for i in (1, 3, 5, 7)}, 'slice': 'items/weapons/bladeslice.ogg', 'gore': 'effects/goresplat.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'match': 'items/match_strike.ogg', 'ghost': 'effects/ghost2.ogg',
    'creak': 'effects/creak/creak3.ogg', 'bang': 'effects/bang.ogg', 'wind': 'effects/space_wind.ogg', 'cha': 'ambience/holy/ambicha1.ogg', 'cock': 'items/weapons/gun/revolver/spin1.ogg'}
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 32 * S * 8), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new()
            for a in l: o.alpha_composite(a.crop((0, 0, min(32, a.width), min(32, a.height))), (0, 32 - a.height) if a.height < 32 else (0, 0))
            im.alpha_composite(o.resize((32 * S, 32 * S), 0), (i % 12 * 32 * S, i // 12 * 32 * S)); i += 1
        for n in CAST9:
            for d in 'snew': show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc0_{d}'][0], OUT[f'bib_r{d}'][0]] if n == 'rah' else [OUT[f'ab_r{d}'][0], OUT[f'ab_l{d}'][0]] if n == 'jan' else [OUT[f'gun_r{d}'][0]] if n == 'grd' else []))
        for s in ('nun', 'habit', 'bishoprobe', 'monkfrock', 'whiterobe', 'monkrobeeast', 'studentuni', 'chaplain_hoodie', 'holidaypriest'):
            f = dress([(CIV, 'chaplain'), (FEET, 'laceups'), (SU, s)]); show(f('s')[0], OUT['sc0_s'][0])
        show(dress([(CIV, 'chaplain'), (FEET, 'laceups')])('s')[0], OUT['sc0_s'][0])
        for n in ('altar', 'altC0', 'cnd1l0', 'cnd2l1', 'cnd3l2', 'cnd1', 'pewL', 'pewM', 'pewR', 'st_red', 'woodW', 'signH', 'sheet', 'tent0', 'tent2', 'claw', 'husk_e0'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('rahip/assets.js', SOUNDS9)
