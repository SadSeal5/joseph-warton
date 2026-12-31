"""Harita çıkarıcısının (tools/extract_metastation.py) oyun koduna bağlı kuralları.

Oyunun derleyicide ya da vardiya başında yaptığı, `.dmm` dosyasında görünmeyen işler:
  * renk adları (`#define COLOR_X "#hex"`) ve tür üreten makrolar (trimline, renkli boru, `/directional/*`)
  * rastgele üreticilerin (`/obj/effect/spawner/random`) ganimet listeleri
  * atmos borularının gerçekten birbirine bağlanma kuralı
Hiçbir oyun dosyasına yazmaz.
"""
import os, re, random
from collections import defaultdict

DIRS4 = ((1, 0, -1), (2, 0, 1), (4, 1, 0), (8, -1, 0))
REV = {1: 2, 2: 1, 4: 8, 8: 4}


def _read(fp):
    return open(fp, encoding='utf-8', errors='ignore').read()


def dm_files(root):
    out = []
    for r, _, fs in os.walk(root):
        out += [os.path.join(r, f) for f in fs if f.endswith('.dm')]
    return sorted(out)


# ------------------------------------------------------------------ renkler
def color_defines(code_root):
    """`#define AD "#hex"`, `#define AD rgb(…)` ve `#define AD BAŞKA_AD` → {ad: '#rrggbb'}."""
    raw = {}
    for fp in dm_files(os.path.join(code_root, '__DEFINES')):
        for m in re.finditer(r'^[ \t]*#define\s+([A-Z][A-Z0-9_]+)\s+(.+?)\s*(?://.*)?$', _read(fp), re.M):
            raw.setdefault(m.group(1), m.group(2).strip())
    out = {}

    def val(k, depth=0):
        v = raw.get(k)
        if v is None or depth > 6:
            return None
        m = re.match(r'^"(#[0-9a-fA-F]{3,8})"$', v)
        if m:
            h = m.group(1)[1:]
            if len(h) in (3, 4):
                h = ''.join(c * 2 for c in h)
            return '#' + h[:6].lower() if len(h) >= 6 else None
        m = re.match(r'^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', v)
        if m:
            return '#%02x%02x%02x' % tuple(min(255, int(g)) for g in m.groups())
        return val(v, depth + 1) if re.fullmatch(r'[A-Z][A-Z0-9_]+', v) else None
    for k in raw:
        c = val(k)
        if c:
            out[k] = c
    return out


def blood_colors(code_root):
    """`color = /datum/blood_type/oil::color` yazan lekelerin rengi."""
    out = {}
    for fp in dm_files(os.path.join(code_root, 'modules')) + dm_files(os.path.join(code_root, 'datums')):
        t = _read(fp)
        if '/datum/blood_type/' in t:
            for m in re.finditer(r'^(/datum/blood_type/[\w/]+)[ \t]*\n((?:\t.*\n)+)', t, re.M):
                c = re.search(r'^\tcolor\s*=\s*"?([#\w]+)"?', m.group(2), re.M)
                if c:
                    out[m.group(1) + '::color'] = c.group(1)
    return out


# ------------------------------------------------------------------ makrolar
TRIMLINE = {
    'line': 'trimline', 'corner': 'trimline_corner', 'end': 'trimline_end',
    'arrow_cw': 'trimline_arrow_cw', 'arrow_ccw': 'trimline_arrow_ccw',
    'warning': 'trimline_warn', 'tram': 'trimline_tram', 'mid_joiner': 'trimline_mid',
    'corner_long': 'trimline_corner_long', 'corner_long_alt': 'trimline_corner_long_alt',
    'filled': 'trimline_box_fill', 'filled/line': 'trimline_fill', 'filled/corner': 'trimline_corner_fill',
    'filled/end': 'trimline_end_fill', 'filled/arrow_cw': 'trimline_arrow_cw_fill',
    'filled/arrow_ccw': 'trimline_arrow_ccw_fill', 'filled/warning': 'trimline_warn_fill',
    'filled/warning/corner': 'trimline_corner_warn_fill', 'filled/mid_joiner': 'trimline_mid_fill',
    'filled/shrink_cw': 'trimline_shrink_cw', 'filled/shrink_ccw': 'trimline_shrink_ccw',
}


def expand_macros(code_root, props, tile_decal_states):
    """Makroların derlemede ürettiği alt türleri `props` sözlüğüne yazar."""
    offs = {}
    for fp in dm_files(os.path.join(code_root, '__DEFINES')):
        for m in re.finditer(r'^#define\s+([A-Z_]*OFFSET)\s+\(?(-?\d+)\)?', _read(fp), re.M):
            offs[m.group(1)] = int(m.group(2))

    def put(path, **kw):
        d = props.setdefault(path, {})
        for k, v in kw.items():
            d.setdefault(k, v)

    for fp in dm_files(code_root):
        raw = _read(fp)
        if '_HELPER' not in raw and 'HELPER(' not in raw:
            continue
        for m in re.finditer(r'^TRIMLINE_SUBTYPE_HELPER\(\s*(/[\w/]+)\s*\)', raw, re.M):
            for suf, st in TRIMLINE.items():
                props.setdefault(f'{m.group(1)}/{suf}', {})['icon_state'] = f'"{st}"'
        for m in re.finditer(r'^TILE_DECAL_SUBTYPE_HELPER\(\s*(/[\w/]+)\s*\)', raw, re.M):
            for suf, st in tile_decal_states.items():
                props.setdefault(m.group(1) + suf, {})['icon_state'] = st
        for m in re.finditer(r'^MAPPING_DIRECTIONAL_HELPERS\(\s*(/[\w/]+)\s*,\s*\(?([^)\n]+?)\)?\s*\)', raw, re.M):
            path, o = m.group(1), m.group(2).strip()
            sub = re.match(r'^(/[\w/]+)::(\w+)$', o)
            if sub:
                mm = re.search(r'^' + re.escape(sub.group(1)) + r'\n(?:\t.*\n)*?\t' + sub.group(2) + r'\s*=\s*(-?\d+)', raw, re.M)
                o = mm.group(1) if mm else '32'
            n = offs.get(o)
            if n is None:
                n = int(o) if re.fullmatch(r'-?\d+', o) else 32
            put(path + '/directional/north', dir='NORTH', pixel_y=str(n))
            put(path + '/directional/south', dir='SOUTH', pixel_y=str(-n))
            put(path + '/directional/east', dir='EAST', pixel_x=str(n))
            put(path + '/directional/west', dir='WEST', pixel_x=str(-n))
        # Renkli borular: HELPER(yellow, COLOR_YELLOW) / HELPER_NAMED(supply, "…", COLOR_BLUE)
        if '#define HELPER_PIPING_LAYER' in raw:
            for m in re.finditer(r'^HELPER(?:_NAMED)?\(\s*(\w+)\s*,(?:\s*"[^"]*"\s*,)?\s*(\w+)\s*\)', raw, re.M):
                for b in ('pipe/smart/simple', 'pipe/smart/manifold', 'pipe/smart/manifold4w', 'pipe/bridge_pipe',
                          'pipe/layer_manifold', 'components/binary/pump/off', 'components/binary/pump/on', 'pipe/multiz'):
                    props.setdefault(f'/obj/machinery/atmospherics/{b}/{m.group(1)}', {})['color'] = m.group(2)


# ------------------------------------------------------------------ rastgele üreticiler
def _no_comments(t):
    t = re.sub(r'/\*.*?\*/', '', t, flags=re.S)
    return re.sub(r'(?m)//.*$', '', t)


def _split(body):
    out, dep, cur, q = [], 0, '', False
    for ch in body:
        if ch == '"':
            q = not q
        if not q:
            if ch == '(':
                dep += 1
            elif ch == ')':
                dep -= 1
            elif ch == ',' and dep == 0:
                out.append(cur.strip()); cur = ''
                continue
        cur += ch
    out.append(cur.strip())
    return [c for c in out if c]


def _balanced(t, i):
    dep = 0
    for j in range(i, len(t)):
        if t[j] == '(':
            dep += 1
        elif t[j] == ')':
            dep -= 1
            if dep == 0:
                return t[i + 1:j]
    return ''


class Spawners:
    """`/obj/effect/spawner/random` ağacını oyunun `spawn_loot()` kuralıyla, karo konumuna bağlı sabit tohumla açar."""

    VARS = ('spawn_loot_count', 'spawn_loot_chance', 'spawn_all_loot', 'spawn_loot_double', 'spawn_random_offset',
            'spawn_scatter_radius', 'spawn_loot_split', 'loot_type_path', 'loot_subtype_path')

    def __init__(self, code_root, props):
        self.props, self.types, self.globs, self.nums = props, {}, {}, {'TRUE': 1, 'FALSE': 0, 'INFINITY': 999}
        files = dm_files(os.path.join(code_root, 'game/objects/effects/spawners'))
        files += dm_files(os.path.join(code_root, '_globalvars/lists'))
        files += [f for f in dm_files(os.path.join(code_root, 'modules')) if '/obj/effect/spawner/' in _read(f)]
        for fp in files:
            t = _no_comments(_read(fp))
            for m in re.finditer(r'^#define\s+(\w+)\s+(\d+)\s*$', t, re.M):
                self.nums[m.group(1)] = int(m.group(2))
            for m in re.finditer(r'^GLOBAL_LIST_INIT\(\s*(\w+)\s*,\s*list\(', t, re.M):
                self.globs[m.group(1)] = _balanced(t, m.end() - 1)
            for m in re.finditer(r'^(/obj/effect/spawner/[\w/]+)[ \t]*\n((?:[ \t]+.*\n|[ \t]*\n|\)[ \t]*\n)*)', t, re.M):
                path, body, d = m.group(1), m.group(2), self.types.setdefault(m.group(1), {})
                for k in self.VARS:
                    v = re.search(r'^\t' + k + r'\s*=\s*(\S+)', body, re.M)
                    if v:
                        d[k] = v.group(1)
                for k in ('loot', 'items'):
                    v = re.search(r'^\t(?:var/list/)?' + k + r'\s*=\s*list\(', body, re.M)
                    if v:
                        d[k] = _balanced(body, v.end() - 1)
        mt = self.types.setdefault('/obj/effect/spawner/random/maintenance', {})
        mt['loot'] = 'GLOB.maintenance_loot'
        self.types.setdefault('/obj/effect/spawner/random/trash/garbage', {})
        self._subs = {}

    def get(self, path):
        out, cur = {}, ''
        for p in path.strip('/').split('/'):
            cur += '/' + p
            out.update(self.types.get(cur, {}))
        return out

    def subtypes(self, path, incl):
        k = (path, incl)
        if k not in self._subs:
            a = set(self.props) | set(self.types)
            self._subs[k] = sorted(p for p in a if p.startswith(path + '/') or (incl and p == path))
        return self._subs[k]

    def entries(self, body, depth=0):
        """list(...) gövdesi → [(yol | alt liste, ağırlık)]; pick_weight gibi ağırlıksız öğe 1 sayılır."""
        out = []
        if depth > 6:
            return out
        for e in _split(body):
            m = re.match(r'^(.*?)(?:\s*=\s*([\w.]+))?$', e, re.S)
            key, w = m.group(1).strip(), m.group(2)
            w = 1 if w is None else (int(float(w)) if re.fullmatch(r'[\d.]+', w) else self.nums.get(w, 1))
            if key.startswith('list('):
                out.append((self.entries(_balanced(key, 4), depth + 1), w))
            elif key.startswith('GLOB.'):
                g = self.globs.get(key[5:].split('.')[0])
                if g:
                    sub = self.entries(g, depth + 1)
                    out.append((sub, w))
            elif key.startswith('/'):
                out.append((key.split('{')[0].strip(), w))
            elif key == 'null':
                out.append((None, w))
        return out

    @staticmethod
    def pick(rng, ents):
        while True:
            tot = sum(max(0, w) for _, w in ents)
            if tot <= 0:
                return None, None
            r = rng.uniform(0, tot)
            for e in ents:
                r -= max(0, e[1])
                if r <= 0:
                    break
            if isinstance(e[0], list):
                ents = e[0]
                continue
            return e

    def expand(self, path, pr, rng, depth=0):
        """→ [(yol, özellikler, saçılma yarıçapı)]"""
        if depth > 6:
            return []
        d = self.get(path)
        num = lambda k, df: self.nums.get(d.get(k), int(float(d[k])) if re.fullmatch(r'-?[\d.]+', d.get(k, '')) else df)
        if 'items' in d and '/random' not in path:            # kostüm: hepsi birden
            res = []
            for k, _ in self.entries(d['items']):
                if isinstance(k, str):
                    res += self._made(k, dict(pr), rng, depth, 0)
            return res
        if rng.uniform(0, 100) >= num('spawn_loot_chance', 100):
            return []
        loot = self.entries(d.get('loot', ''))
        while len(loot) == 1 and isinstance(loot[0][0], list):
            loot = loot[0][0]
        for k, incl in (('loot_type_path', True), ('loot_subtype_path', False)):
            if d.get(k, '').startswith('/'):
                loot = loot + [(p, 1) for p in self.subtypes(d[k], incl)]
        count, double = num('spawn_loot_count', 1), num('spawn_loot_double', 1)
        if num('spawn_all_loot', 0):
            count, double = 999, 0
        res, n, loot = [], 0, list(loot)
        while n < count and loot:
            e = self.pick(rng, loot)
            if e[0] is None and e[1] is None:
                break
            if not double and e in loot:
                loot.remove(e)
            elif not double and count == 999:
                break
            np = {k: v for k, v in pr.items() if k in ('dir', 'pixel_x', 'pixel_y')}
            if num('spawn_random_offset', 0):
                np['pixel_x'], np['pixel_y'] = str(rng.randint(-14, 14)), str(rng.randint(-14, 14))
            elif num('spawn_loot_split', 0) and n:
                np['pixel_x'] = np['pixel_y'] = str(2 * (n % 8))
            if e[0]:
                res += self._made(e[0], np, rng, depth, num('spawn_scatter_radius', 0))
            n += 1
        return res

    def _made(self, k, np, rng, depth, rad):
        if k.startswith('/obj/effect/spawner/'):
            return [(p, q, r or rad) for p, q, r in self.expand(k, np, rng, depth + 1)]
        return [(k, np, rad)]


# ------------------------------------------------------------------ atmos boruları
OMNI = '#eeeeee'


def pipe_layer(path, pr):
    v = str(pr.get('piping_layer', '')).strip()
    if v.isdigit():
        return int(v)
    m = re.search(r'/layer([1-5])(?:/|$)', path)
    return int(m.group(1)) if m else 3


def _axis(d):
    return 3 if d in (1, 2) else 12 if d in (4, 8) else d


def init_dirs(path, d):
    """`set_init_directions()` – parçanın uç verdiği yönler (bit maskesi)."""
    # Akıllı borular (simple/manifold/manifold4w fark etmez) oyunda dört yöne de uç verir
    if '/pipe/smart/' in path or '/heat_exchanging/manifold4w' in path or '/components/tank' in path:
        return 15
    if '/heat_exchanging/manifold' in path:
        return 15 & ~d
    if '/pipe/' in path or '/components/binary/' in path:
        return _axis(d)
    if '/components/trinary/' in path:
        return {1: 7, 2: 11, 4: 14, 8: 13}.get(d, 7)
    return d


class Atmos:
    """Karo başına boru/parça listesi; `links` oyunun `is_connectable()` kuralını uygular."""

    def __init__(self):
        self.g = defaultdict(list)

    def add(self, x, y, path, pr, d, color):
        layer = pipe_layer(path, pr)
        if '/airlock_pump' in path or '/components/tank' in path:
            layer = 4 if '/airlock_pump' in path else 3
        n = dict(path=path, dir=d, dirs=init_dirs(path, d), layer=layer, color=color or OMNI,
                 all='/layer_manifold' in path, anycol='/color_adapter' in path,
                 he='/heat_exchanging/' in path, junc='/heat_exchanging/junction' in path)
        self.g[(x, y)].append(n)
        return n

    @staticmethod
    def _he_ok(a, b, bit):
        # Isı borusu yalnız ısı borusuna; bağlantı parçası arkasıyla normal boruya, önüyle ısı borusuna bağlanır
        if not a['he']:
            return True, not b['he'] or (b['junc'] and bit == b['dir'])
        want_he = not (a['junc'] and bit == REV.get(a['dir']))
        return True, b['he'] == want_he and (not b['junc'] or not want_he or REV[bit] == b['dir'])

    def links(self, x, y, n):
        out = {}
        for bit, dx, dy in DIRS4:
            if not n['dirs'] & bit:
                continue
            for o in self.g.get((x + dx, y + dy), ()):
                if not o['dirs'] & REV[bit]:
                    continue
                if o['layer'] != n['layer'] and not (o['all'] or n['all']):
                    continue
                if o['color'] != n['color'] and OMNI not in (o['color'], n['color']) and not (o['anycol'] or n['anycol']):
                    continue
                if not self._he_ok(n, o, bit)[1]:
                    continue
                out.setdefault(bit, []).append(o)
        return out

    @staticmethod
    def smart_state(n, con):
        """`/pipe/smart/update_pipe_icon()`: bağlı kollar + tek uçta kısa kütük."""
        c = 0
        for b in con:
            c |= b
        field, stub = c, lambda v: v in (0, 1, 2, 4, 8)
        if stub(c):
            add = (REV[c] & n['dirs']) if c else 0
            for sh in range(4):
                if not stub(c | add):
                    break
                cand = n['dirs'] & (1 << sh)
                if not cand & c:
                    add |= cand
            field |= add << 4
        return f"{field}_{n['layer']}"


def seeded(*k):
    return random.Random('|'.join(map(str, k)))

def read_dmm(path):
    """.dmm dosyasını okur: (anahtar → [(tip, özellikler)], (x, y) → anahtar). Yalnız z = 1."""
    defs = {}
    full_grid = {}
    cur_key = cur_items = cur_item = None
    depth = 0
    in_grid = False
    bx = 0
    rows = []

    with open(path, 'r', encoding='utf-8') as f:
        for raw in f:
            line = raw.rstrip('\n')
            if line.startswith('//'): continue
            if in_grid:
                if line == '"}':
                    for ri, k in enumerate(rows):
                        full_grid[(bx, ri)] = k
                    in_grid = False
                    rows = []
                else:
                    rows.append(line)
                continue
            if cur_key is not None:
                s = line.strip()
                if depth == 0 and s == ')':
                    if cur_item is not None: cur_items.append(cur_item)
                    defs[cur_key] = cur_items
                    cur_key = cur_items = cur_item = None
                    continue
                if depth == 0 and s.startswith('/'):
                    if cur_item is not None: cur_items.append(cur_item)
                    end_i = len(s)
                    for ch in ('{', ',', ')'):
                        i = s.find(ch)
                        if 0 <= i < end_i: end_i = i
                    cur_item = [s[:end_i].strip(), {}]
                opens = s.count('{')
                closes = s.count('}')
                if opens:
                    depth += opens
                if depth > 0 and '=' in s and opens == 0 and closes == 0:
                    k, v = s.split('=', 1)
                    if cur_item is not None:
                        cur_item[1][k.strip()] = v.strip().rstrip(';')
                if closes:
                    depth = max(0, depth - closes)
                if depth == 0 and s.endswith(')'):
                    if cur_item is not None: cur_items.append(cur_item)
                    defs[cur_key] = cur_items
                    cur_key = cur_items = cur_item = None
                    depth = 0
                continue
            if line.startswith('"') and '" = (' in line:
                cur_key = line.split('"', 2)[1]
                cur_items = []
                cur_item = None
                depth = 0
            elif line.startswith('(') and '= {"' in line:
                coords = line[1:line.index(')')].split(',')
                bx = int(coords[0])
                if int(coords[2]) == 1:
                    in_grid = True
                    rows = []
    return defs, full_grid
