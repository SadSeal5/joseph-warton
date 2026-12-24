"""BYOND .dmi okuyucu: PNG + zTXt içindeki durum (icon_state) listesi. Sadece okur."""
from PIL import Image
DIRS = {1: ['s'], 4: ['s', 'n', 'e', 'w'], 8: ['s', 'n', 'e', 'w', 'se', 'sw', 'ne', 'nw']}
_cache = {}
class DMI:
    def __init__(self, path):
        im = Image.open(path); d = im.info.get('Description', ''); self.img = im.convert('RGBA')
        self.w = self.h = 32; self.states = {}; idx = 0; cur = None; first = True
        def flush():
            nonlocal idx
            if cur:
                cur['at'] = idx; idx += cur['dirs'] * cur['frames']; self.states.setdefault(cur['name'], cur)
        for line in d.splitlines():
            if '=' not in line or line.startswith('#'): continue
            k, v = [x.strip() for x in line.split('=', 1)]
            if k == 'width': self.w = int(v)
            elif k == 'height': self.h = int(v)
            elif k == 'state': flush(); cur = dict(name=v[1:-1], dirs=1, frames=1, delay=[])
            elif cur and k in ('dirs', 'frames'): cur[k] = int(v)
            elif cur and k == 'delay': cur['delay'] = [float(x) for x in v.split(',')]
        flush()
    def get(self, state, dir='s', frame=0):
        s = self.states[state]; ds = DIRS[s['dirs']]; di = ds.index(dir) if dir in ds else 0
        i = s['at'] + frame * s['dirs'] + di; n = self.img.width // self.w
        x, y = i % n * self.w, i // n * self.h
        return self.img.crop((x, y, x + self.w, y + self.h))
def dmi(path):
    if path not in _cache: _cache[path] = DMI(path)
    return _cache[path]
