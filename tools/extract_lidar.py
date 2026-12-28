"""Lidar: kamerası bozulan mühendis borgun lidarla gördükleri. Bütün parçalar oyunun kendi sprite'larıdır; src/lidar/assets.js
Kullanım (önce extract_tur.py ve extract_yutak.py): python3 tools/extract_lidar.py <PsychonautStationMy klasörü> [onizleme.png]   (kaynağa hiçbir şey yazmaz)"""
import subprocess
from extract_kaptan import *

OUT.clear()
ac = lambda u, m: Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))).convert(m)
def paket(film):
    A = json.loads(open(os.path.join(HERE, 'src', film, 'assets.js')).read().split('=', 1)[1].rstrip().rstrip(';'))
    a, b = ac(A['sheet'], 'RGBA'), ac(A['glow'], 'L')
    def al(n): x, y, w, h = A['pos'][n][:4]; k = (x, y, x + w, y + h); return a.crop(k), b.crop(k)
    return A, al
T, tur = paket('tur'); Y, yut = paket('yutak')
for n in ('blob', 'halo', 'px', 'cem_s0'): put(n, *tur(n))
for n in ('duvar', 'zemin', 'zeminP', 'dolap', 'dolapA', 'boru', 'ampul', 'canta', 'eldiven', *(f'kapi{i}' for i in range(8))): put(n, *yut(n))
trim('dolap')
BD = 'icons/mob/silicon/robots.dmi'
for d in 'snew':                                                            # mühendis borg: gövde + göz; gözün ışıyan yeri parlar
    b, e = G(BD, 'engineer', d), G(BD, 'engineer_e', d); o = b.copy(); o.alpha_composite(e); put(f'borg_{d}0', o, mask(e, 230)); put(f'borgK_{d}0', b)
OB = 'icons/obj/'
put('raf', G(OB + 'structures.dmi', 'rack')); put('kasa', G(OB + 'storage/crates.dmi', 'engi_crate')); put('kasaB', G(OB + 'storage/crates.dmi', 'largecrate')); put('sunucu', G(OB + 'machines/research.dmi', 'server'))
C = OB + 'pipes_n_cables/canisters.dmi'
def tup(renk):                                                              # gaz tüpü: taban + gölge + dış çizgi
    return tint(stack(G(C, 'base'), G(C, 'multi_shader')), renk)
put('tup', tup('#c6c0b5')); put('tupK', tup('#df5a4a'))
W = OB + 'machines/wallmounts.dmi'; put('apcA', G(W, 'apcewires')); put('apc', G(W, 'apc0')); put('kaynak', G(OB + 'tools.dmi', 'welder'))
for i in range(4): put(f'kivil{i}', G('icons/effects/effects.dmi', 'sparks', 's', i % n_frames('icons/effects/effects.dmi', 'sparks')))
for i in range(4): put(f'kar{i}', G('icons/effects/effects.dmi', 'static_base', 's', i % n_frames('icons/effects/effects.dmi', 'static_base')))
put('cam', G('icons/turf/floors/glass.dmi', 'glass-255')) if 'glass-255' in dmi(os.path.join(R, 'icons/turf/floors/glass.dmi')).states else None
put('tupL', G(OB + 'lighting.dmi', 'tube')); trim('tupL')
for n in ('raf', 'kasa', 'kasaB', 'sunucu', 'tup', 'tupK', 'apcA', 'apc', 'kaynak'): trim(n)

def kucult(f, q=2, kes=None, hz=32000):
    p = os.path.join(R, 'sound', f); a = ['ffmpeg', '-v', 'error', '-i', p, *(['-t', str(kes), '-af', f'afade=t=out:st={kes - 1}:d=1'] if kes else []), '-ac', '1', '-ar', str(hz), '-c:a', 'libvorbis', '-q:a', str(q), '-f', 'ogg', '-']
    return base64.b64encode(subprocess.run(a, check=True, capture_output=True).stdout).decode()
snd = {k: Y['snd'][k] for k in ('flicker', 'click', 'clang', 'doorO', 'doorC', 'gicir2', 'inle', 'damla', 'ad1', 'ad2', 'ad3', 'nefes2', 'kalpS')}
MB, TR = 'machines/beep/', 'machines/terminal/terminal_'
for k, a in dict(amb=('ambience/maintenance/maintambience.ogg', 1, 26), servo=('effects/servostep.ogg', 3), sonar=('machines/sonar-ping.ogg', 3), radar=('machines/radar-ping.ogg', 3), tara=('machines/scanner/scanbuzz.ogg', 3), bip=(MB + 'twobeep_high.ogg', 3), bip2=(MB + 'twobeep.ogg', 3), ret=(MB + 'deniedbeep.ogg', 3), uclu=(MB + 'triple_beep.ogg', 3),
                 hata=(TR + 'error.ogg', 3), ac=(TR + 'on.ogg', 3), kapan=(TR + 'off.ogg', 3), islem=(TR + 'processing.ogg', 3), tamam=(TR + 'success.ogg', 3), camV=('effects/glass/glassknock.ogg', 3), camB=('effects/glass/glassbash.ogg', 3), emp=('effects/empulse.ogg', 3), kiv=('effects/sparks/sparks2.ogg', 3), kay=('items/tools/welder.ogg', 3), agir=('effects/bang.ogg', 3), uzak=('effects/hallucinations/veryfar_noise.ogg', 2)).items(): snd[k] = kucult(*a)

PAD, AWID = 2, 512; x = y = rh = 0; pos = {}
for k, (im, _) in sorted(OUT.items(), key=lambda t: (-t[1][0].height, t[0])):
    if x + im.width + PAD > AWID: x = 0; y += rh + PAD; rh = 0
    pos[k] = [x, y, im.width, im.height]; x += im.width + PAD; rh = max(rh, im.height)
sh = Image.new('RGBA', (AWID, (y + rh + 17) // 16 * 16)); gs = Image.new('L', sh.size)
for k, (im, q) in OUT.items(): sh.paste(im.convert('RGBA'), pos[k][:2]); gs.paste(q.convert('L'), pos[k][:2])
def url(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
f = os.path.join(HERE, 'src', 'lidar', 'assets.js'); os.makedirs(os.path.dirname(f), exist_ok=True)
open(f, 'w').write('const LD_ASSETS = ' + json.dumps(dict(sheet=url(sh), glow=url(gs), pos=pos, w=sh.width, h=sh.height, snd=snd), separators=(',', ':')) + ';\n')
print(len(pos), 'sprite', sh.size, len(snd), 'ses', os.path.getsize(f) // 1024, 'KB', {k: len(v) // 1365 for k, v in snd.items() if len(v) > 60000})
if len(sys.argv) > 2: bg = Image.new('RGBA', sh.size, (92, 92, 100, 255)); bg.alpha_composite(sh); bg.resize((sh.width * 3, sh.height * 3), 0).save(sys.argv[2])
