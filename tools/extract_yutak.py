"""Yutak: bakım koridoru (maint) canlıdır. Duvar, et, kapı, dolap, tabela, eldiven, paspas ve fener oyunun kendi sprite'larıdır; eller Cemal ile Mely'nin oyundaki kollarından kesilir. src/yutak/assets.js
Kullanım (önce extract_metastation.py ve extract_tur.py): python3 tools/extract_yutak.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
import subprocess
from extract_kaptan import *
from kalp import kalp

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    a, b = ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
    def al(n): x, y, w, h = A['pos'][n][:4]; k = (x, y, x + w, y + h); return a.crop(k), b.crop(k)
    return A, al
T, tur = paket('tur'); _, meta = paket('metastation')
for n in ('blob', 'halo', 'px'): put(n, *tur(n))
put('duvar', *meta('wallR_front')); put('ampul', *meta('bulbOn')); put('ampulS', *meta('bulbOff')); trim('ampul'); trim('ampulS')
FL = 'icons/turf/floors.dmi'
put('zemin', G(FL, 'plating')); put('zeminP', G(FL, 'plating_rust')); put('etZ', G(FL, 'meat'))
for i, s in enumerate((255, 127, 223, 247)): put(f'et{i}', G('icons/turf/walls/meat_wall.dmi', f'meat_wall-{s}') if f'meat_wall-{s}' in dmi(os.path.join(R, 'icons/turf/walls/meat_wall.dmi')).states else G('icons/turf/walls/meat_wall.dmi', 'meat_wall-255'))
put('islak', G('icons/effects/water.dmi', 'wet_floor')); put('boru', dmi(os.path.join(R, 'icons/obj/pipes_n_cables/simple.dmi')).get('pipe11-3', 'e').crop((0, 13, 32, 18)))
AL = 'icons/obj/doors/airlocks/station/maintenance.dmi'; n = n_frames(AL, 'opening')
for i in range(8):
    f = min(n - 1, round(i / 7 * (n - 1))); im = G(AL, 'opening', 's', f)
    if i == 0: im = G(AL, 'closed')
    if i == 7: im = G(AL, 'open')
    fi = 'fill_closed' if i == 0 else 'fill_open' if i == 7 else 'fill_opening'; o = im.copy(); o.alpha_composite(G(AL, fi, 's', f if fi == 'fill_opening' else 0)); put(f'kapi{i}', o)
CL = 'icons/obj/storage/closet.dmi'
put('dolap', stack(G(CL, 'generic'), G(CL, 'generic_door'))); put('dolapA', stack(G(CL, 'generic'), G(CL, 'generic_open')))
b = OUT['dolapA'][0].getbbox(); b = (min(b[0], OUT['dolap'][0].getbbox()[0]), b[1], 32, b[3])
for k in ('dolap', 'dolapA'): im, g = OUT[k]; OUT[k] = (im.crop(b), g.crop(b))
for k, d in (('sag', 'w'), ('sol', 'e')): put('tab_' + k, G('icons/obj/signs.dmi', 'direction_evac', 'e' if k == 'sag' else 'w')); trim('tab_' + k)
put('eldiven', G('icons/obj/clothing/gloves.dmi', 'yellow')); trim('eldiven'); put('paspas', G('icons/obj/service/janitor.dmi', 'mop')); trim('paspas')
put('fener', G('icons/obj/lighting.dmi', 'flashlight-on')); trim('fener'); put('canta', G('icons/obj/storage/toolbox.dmi', 'blue')); trim('canta')
KAN = 'icons/effects/blood.dmi'
for i in range(1, 8): put(f'kan{i}', tint(G(KAN, f'floor{i}'), '#8c0c0e'))
# Eller: oyundaki kol (arkadan görünüş), parmak ucu yukarı bakacak biçimde çevrilir
for k in ('cem', 'mely'):
    im = tur(k + '_n0')[0]; w = im.width; kol = im.crop((w - 9 if w < 32 else 20, 10, w if w < 32 else 25, 23)); b = kol.getbbox(); kol = kol.crop(b).transpose(Image.ROTATE_180); put('kol_' + k, kol); print(k, im.size, kol.size)

def kucult(f, q=2, kes=None, hz=32000, tavan=None, guc=1):                                    # uzun ortam sesleri: tek kanal, küçük dosya
    p = os.path.join(R, 'sound', f); a = ['ffmpeg', '-v', 'error', '-i', p, *(['-t', str(kes)] if kes else []), *(['-af', ','.join(([f'afade=t=out:st={max(0, kes - 1)}:d={min(1, kes)}'] if kes else []) + ([f'lowpass=f={tavan}'] * 2 + [f'volume={guc}'] if tavan else []))] if kes or tavan else []), '-ac', '1', '-ar', str(hz), '-c:a', 'libvorbis', '-q:a', str(q), '-f', 'ogg', '-']
    return base64.b64encode(subprocess.run(a, check=True, capture_output=True).stdout).decode()
def bog(s, hz, guc=1):                                                            # ortak paketten gelen sesin tizini alır
    return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-af', f'highpass=f=90,lowpass=f={hz},lowpass=f={hz},volume={guc}', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '3', '-f', 'ogg', '-'], input=base64.b64decode(s.split(',')[-1]), check=True, capture_output=True).stdout).decode()
snd = {k: T['snd'][k] for k in ('doorO', 'doorC', 'click', 'flicker', 'hisirti', 'gasp', 'gasp2', 'clang') if k in T['snd']}
BR = 'mobs/humanoids/breathing/internals_breathing'; HL = 'effects/hallucinations/'; ET = '_psychonaut/impact_flesh_0'
for k, a in dict(ambM=('ambience/maintenance/maintambience.ogg', 1), ambK=('ambience/maintenance/ambimaint8.ogg', 2), nefes1=(BR + '6.ogg',), nefes2=(BR + '3.ogg',), nefes3=(BR + '8.ogg',), gicir1=('effects/creak/creak1.ogg',), gicir2=('effects/creak/creak3.ogg',), inle=('misc/metal_creak.ogg',),
                 hirla=(HL + 'growl2.ogg',), uzak=(HL + 'veryfar_noise.ogg',), et1=(ET + '1.ogg', 3), et2=(ET + '4.ogg', 3), et3=(ET + '8.ogg', 3), sap=('effects/meatslap.ogg', 3), kan=('effects/goresplat.ogg', 3),
                 damla=('effects/sweatdrop.ogg', 3), ad1=('effects/footstep/plating1.ogg', 3), ad2=('effects/footstep/plating2.ogg', 3), ad3=('effects/footstep/plating4.ogg', 3), zor=('machines/airlock/airlockforced.ogg', 3), civata=('machines/airlock/boltsdown.ogg', 3)).items(): snd[k] = kucult(*a)
snd['kalpS'] = kalp(R)
# Tizi alınanlar: cızırtı, et ve su kayıtlarının 2,5 kHz üstü kulağı tırmalar; koridor boğuk duyulur. paspasS: oyunda kovaya batan paspasın kendi sesi (slosh), bir sürüş boyunda
for k, f in dict(flicker='', splat='', slosh='effects/slosh.ogg', et1=ET + '1.ogg', et2=ET + '4.ogg', et3=ET + '8.ogg', sap='effects/meatslap.ogg', kan='effects/goresplat.ogg').items():
    if '/' in f: snd[k] = kucult(f, 3, tavan=2000 if k == 'kan' else 2600)
    else: snd[k] = bog(T['snd'][k], *((3400, 4) if k == 'flicker' else (2600, 1.6)))
snd['doorO'] = bog(T['snd']['doorO'], 3000); snd['paspasS'] = kucult('effects/slosh.ogg', 3, kes=1.5, tavan=2400, guc=3)

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'yutak', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const YT_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
