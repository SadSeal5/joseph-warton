"""tgstation haritasının Psychonaut'tan farklı karolarını tools/yama/<harita>.json içine yazar; extract_metastation.py onları kaynağın üstüne koyar.
Kullanım: python3 tools/tg_yama.py <PsychonautStationMy klasörü> <tgstation klasörü>   (iki depoya da hiçbir şey yazmaz)
Alınan: tg'nin yeniden kurduğu Mühendislik güvenli deposu ve ona bitişen supermatter odası karoları (kullanıcı kararı: tg hâli kullanılır)."""
import json, os, sys
import ss13_dm

BOLGE = (138, 82, 190, 113)   # x0, y0, x1, y1 (dmm dosyasındaki karolar): Mühendislik; dışındaki 5 karo yalnız uzaydaki rastgele ızgaralardır, alınmaz
HARITA = '_maps/map_files/MetaStation/MetaStation.dmm'
ps, tg = (ss13_dm.read_dmm(os.path.join(r, HARITA)) for r in sys.argv[1:3])
al = lambda m, k: [[p, dict(pr)] for p, pr in m[0].get(m[1].get(k), ())]
sira = lambda k: sorted(map(repr, k))   # yalnız yazılış sırası değişen karo fark sayılmaz
fark = {f'{x},{y}': al(tg, (x, y)) for x, y in sorted(tg[1]) if BOLGE[0] <= x <= BOLGE[2] and BOLGE[1] <= y <= BOLGE[3] and sira(al(ps, (x, y))) != sira(al(tg, (x, y)))}
yol = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yama', 'MetaStation.json')
os.makedirs(os.path.dirname(yol), exist_ok=True)
with open(yol, 'w', encoding='utf-8') as f:
    f.write('{"kaynak":"tgstation","karolar":{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in fark.items()) + '\n}}\n')
print(len(fark), 'karo →', yol)
