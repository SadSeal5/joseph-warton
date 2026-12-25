"""Spin-off 4: Doktor bölümünün sprite ve seslerini forktan okur, src/doktor/assets.js üretir.
Kullanım: python tools/extract_doktor.py "<PsychonautStation klasörü>" [onizleme.png]   (forka hiçbir şey yazmaz)
Anı sahneleri önceki üç spin-off'un kendi sprite'larını kullanır; her bölüm ortak havuzu kendine göre süzdüğü için havuz arada tazelenir."""
import extract_joseph as J
TEMEL = dict(J.OUT); ANI = {}
import extract_asistan; ANI.update(J.OUT); ANI['dost_s0'] = J.OUT['ark_s0']; J.OUT.update(TEMEL)
import extract_mahkum; ANI.update(J.OUT); J.OUT.update(TEMEL)
import extract_barmen; ANI.update(J.OUT)
from extract_joseph import *

KEEP = (r'(iw|rw)\d+|mw\d+|wall|wallR|winFrame|white|dark|plating|glass|door[07]|door\d|doorMed\d|plant\d|exting|intercom|vend|cola|lamp\w+|paper|posNT|posWork|posSafe|table|deskLamp|f_(white|darkL|wood|mek)|floor|sc\d_\w|blood\d|drip\d|joe_\w+|blob|halo|broken|wallBurn|'
        r'mCam|mDuvar|koltuk|yol_\w+|mah_\w+|mahU_\w+|asg_\w+|dost_s0|minder|fener|kutu|bar_\w+|det_\w+|tz\w+|tabela|tabure|bViski|ilacD|nail')
OUT.clear(); OUT.update({k: v for k, v in {**TEMEL, **ANI}.items() if re.fullmatch(KEEP, k)})

# ---------------------------------------------------------------- insanlar: mavi doktor kıyafetli klon (maskeli, maskesiz), uyuyan hasta, baygın Joseph, gözleri kapalı klonlar
KAPALI = '#d2a893'; MED = [(C + 'under/medical.dmi', 'scrubsblue'), (FEET, 'laceups')]; MSK = [(C + 'mask.dmi', 'sterile')]
GREY = [(JUMP, 'jumpsuit', '#b3b3b3'), (FEET, 'sneakers_back', '#545454'), (FEET, 'sneakers_front', '#ffffff'), (C + 'hands.dmi', 'yellow')]
def barU(d): o = wear(body(d, SKIN, KAPALI), d, [(extract_barmen.SPS, s, c) for s, c in extract_barmen.SHIRT]); o = wear(o, d, [(FEET, 'laceups'), (ARM, 'armoralt')], SKIN); hair(o, d); return o, None
HASTA = dict(hr=cut('bob', '#7a4a2a'), skin='#f0c8a8'); HK = [(JUMP, 'jumpsuit', '#9fc4c9'), (FEET, 'laceups')]
CASTK = dict(dok=dress(MED, MSK), dokA=dress(MED), dokU=dress(MED, eye=KAPALI), uyu=dress(BASE + COAT, eye=KAPALI), asgU=dress(GREY, eye=KAPALI), barU=barU, hasta=dress(HK, **HASTA), hastaU=dress(HK, eye='#d6ad8c', **HASTA))
for n, f in CASTK.items(): person(n, f)
IHM = 'icons/mob/inhands/equipment/medical_{}hand.dmi'
for d in 'snew':
    for h in ('left', 'right'):
        put(f'tar_{h[0]}{d}', G(IHM.format(h), 'healthanalyzer', d)); put(f'igne_{h[0]}{d}', ImageEnhance.Brightness(G(IHM.format(h), 'syringe_0', d)).enhance(1.3))

# ---------------------------------------------------------------- morg: açık kapaklı, boş (mavi ışık), içinde ölü var (kırmızı ışık); tepsi ayrı parçadır
ST = O + 'structures.dmi'
for n, s in (('morgA', 'morgue0'), ('morgB', 'morgue1'), ('morgO', 'morgue2')): im = G(ST, s, 's'); put(n, im, glowing(im)); trim(n)
put('tepsi', G(ST, 'morguet', 's')); trim('tepsi'); put('etiket', G(O + 'signs.dmi', 'morgue')); trim('etiket'); put('goz', G(O + 'signs.dmi', 'eyechart')); trim('goz')
for i, s in enumerate((3, 14, 20, 11)): put(f'hang{i}', hang(s))

# ---------------------------------------------------------------- revir: sedye, ameliyat masası, serum askısı (kan seviyesi oyundaki gibi ayrı katman), kan torbası, tarayıcı, şırınga, dosya dolabı
ME = O + 'medical/'; put('sedye', G(ME + 'medical_bed.dmi', 'med_up', 'e')); trim('sedye'); put('masa', stack(G(ME + 'surgery_table.dmi', 'surgery_table'), G(ME + 'surgery_table.dmi', 'surgery_table_linked'))); trim('masa')
IV = ME + 'iv_drip.dmi'; a = stack(G(IV, 'iv_drip_donating'), G(IV, 'beakeridle')); bx = a.getbbox()
for i, s in enumerate(('reagent0', 'reagent25', 'reagent50', 'reagent75', 'reagent90')): put(f'aski{i}', stack(G(IV, 'iv_drip_donating' if i % 2 else 'iv_drip_injecting'), G(IV, 'beakeridle'), tint(G(IV, s), '#c01218')).crop(bx))
BP = ME + 'bloodpack.dmi'; bx = G(BP, 'bloodpack').getbbox()
for i, s in enumerate((None, 'bloodpack50', 'bloodpack100')): put(f'torba{i}', stack(G(BP, 'bloodpack'), *([tint(G(ME + 'reagent_fillings.dmi', s), '#c01218')] if s else [])).crop(bx))
im = G(O + 'devices/scanner.dmi', 'health'); put('tarayici', im, glowing(im)); trim('tarayici'); put('sirinti', G(ME + 'syringe.dmi', 'syringe_0')); trim('sirinti')
BU = O + 'service/bureaucracy.dmi'; bx = G(BU, 'filingcabinet').getbbox(); put('dosya', G(BU, 'filingcabinet').crop(bx)); put('dosyaA', G(BU, 'filingcabinet-open').crop(bx))
CM = O + 'machines/computer.dmi'; e = G(CM, 'medcomp'); put('ekran', stack(G(CM, 'computer'), e, G(CM, 'med_key')), mask(e, 230)); trim('ekran')
put('ortu', G(O + 'bedsheets.dmi', 'sheetwhite')); trim('ortu')

SOUNDSK = {**{k: SOUNDS[k] for k in ('flicker', 'clang', 'bonk', 'blood', 'fall', 'beep', *(f'step{i}' for i in range(1, 6)))},
    'tepsi': 'effects/roll.ogg', 'kilit': 'items/deconstruct.ogg', 'tara': 'items/healthanalyzer.ogg', 'page': 'effects/page_turn/pageturn1.ogg', 'dosyaS': 'machines/closet/closet_open.ogg', 'creak': 'effects/creak/creak3.ogg', 'ruh': 'effects/ghost2.ogg', 'saat': 'ambience/misc/ticking_clock.ogg', 'cam': 'effects/glass/glassknock.ogg', 'bip': 'machines/beep/twobeep_high.ogg', 'duz': 'machines/defib/defib_failed.ogg'}
for k in list(SOUNDSK):
    if not os.path.exists(os.path.join(R, 'sound', SOUNDSK[k])): print('SES YOK', k, SOUNDSK.pop(k))
if __name__ == '__main__':
    if len(sys.argv) > 2:
        S = 4; im = Image.new('RGBA', (32 * S * 12, 40 * S * 5), (92, 92, 92, 255)); i = 0
        def show(*l):
            global i
            o = new(32, 40)
            for a in l: a = a.crop((0, 0, min(32, a.width), min(40, a.height))); o.alpha_composite(a, (0, 40 - a.height))
            im.alpha_composite(o.resize((32 * S, 40 * S), 0), (i % 12 * 32 * S, i // 12 * 40 * S)); i += 1
        for n in ('dok', 'dokA', 'dokU', 'uyu', 'asgU', 'barU', 'hasta', 'hastaU', 'mah', 'yol', 'dost', 'det'):
            for d in ('snew' if n == 'dok' else 's'): show(OUT[f'{n}_{d}0'][0], *([OUT[f'sc4_{d}'][0]] if n[:3] in ('dok', 'asg', 'bar') else []), *([OUT['tar_r' + d][0], OUT['igne_l' + d][0]] if n == 'dok' else []))
        for n in ('morgA', 'morgB', 'morgO', 'tepsi', 'etiket', 'goz', 'hang0', 'sedye', 'masa', 'aski0', 'aski2', 'aski4', 'torba0', 'torba1', 'torba2', 'tarayici', 'sirinti', 'dosya', 'dosyaA', 'ekran', 'ortu', 'koltuk', 'mCam', 'minder', 'fener', 'tz1', 'tabela', 'tabure', 'doorMed0', 'yol_s0'): show(OUT[n][0])
        im.save(sys.argv[2])
    save('doktor/assets.js', SOUNDSK)
